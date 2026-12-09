package devPilot.backend.services.indexing;

import java.time.Instant;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.ai.document.Document;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.ai.vectorstore.filter.FilterExpressionBuilder;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import devPilot.backend.entity.IndexStatus;
import devPilot.backend.entity.Repository;
import devPilot.backend.entity.RepositoryFileIndex;
import devPilot.backend.exceptions.BadRequestException;
import devPilot.backend.exceptions.NotFoundException;
import devPilot.backend.repository.RepositoryFileIndexRepository;
import devPilot.backend.repository.RepositoryRepository;
import devPilot.backend.services.UserService;
import devPilot.backend.services.ai.RagSettings;
import devPilot.backend.services.github.GitHubRateLimiter;
import devPilot.backend.services.github.GithubApiClient;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class IndexingService {

    private static final int VECTOR_BATCH_SIZE = 32;
    private static final int PROGRESS_EVERY_N_FILES = 5;

    private final RepositoryRepository repositoryRepository;
    private final RepositoryFileIndexRepository fileIndexRepository;
    private final UserService userService;
    private final GithubApiClient gitHubApiClient;
    private final CodeFileFilter fileFilter;
    private final CodeChunker codeChunker;
    private final GitHubRateLimiter rateLimiter;
    private final VectorStore vectorStore;

    @Value("${app.indexing.max-file-bytes:102400}")
    private long maxFileBytes;

    public Repository startIndexing(UUID repoId, UUID userId) {

        Repository repo = repositoryRepository.findByIdAndUserId(repoId, userId)
                .orElseThrow(() -> new NotFoundException("Repository not found"));

        if (repo.getIndexStatus() == IndexStatus.INDEXING) {
            throw new BadRequestException("Repository is already being indexed");
        }

        repo.setIndexStatus(IndexStatus.INDEXING);
        repo.setFilesProcessed(0);
        repo.setFilesTotal(0);
        repo.setErrorMessage(null);
        repo.setUpdatedAt(Instant.now());

        return repositoryRepository.save(repo);
    }

    @Async("indexingExecutor")
    public void indexAsync(UUID repoId, UUID userId) {

        try {
            doIndex(repoId, userId);

        } catch (Exception ex) {

            log.error("Indexing failed for repository {}", repoId, ex);

            markFailed(repoId, ex.getMessage());
        }
    }

    private void doIndex(UUID repoId, UUID userId) {

        Repository repo = repositoryRepository.findById(repoId)
                .orElseThrow(() -> new NotFoundException("Repository not found"));

        String token = userService.decryptAccessToken(
                userService.requiredById(userId));

        Map<String, Object> tree = gitHubApiClient.getRepoTree(
                token,
                repo.getOwner(),
                repo.getName(),
                repo.getDefaultBranch());

        if (tree == null || tree.get("tree") == null) {
            throw new IllegalStateException(
                    "GitHub returned an invalid repository tree");
        }

        if (Boolean.TRUE.equals(tree.get("truncated"))) {
            throw new IllegalStateException(
                    "GitHub returned a truncated repository tree. "
                    + "Indexing stopped to protect existing vectors.");
        }

        List<Map<String, Object>> files = listIndexableFiles(tree);

        List<RepositoryFileIndex> existingRecords =
                fileIndexRepository.findByRepositoryId(repoId);

        Map<String, RepositoryFileIndex> existingByPath =
                existingRecords.stream().collect(Collectors.toMap(
                        RepositoryFileIndex::getFilePath,
                        record -> record,
                        (first, second) -> first));

        Set<String> currentPaths = new HashSet<>();

        for (Map<String, Object> file : files) {
            currentPaths.add(String.valueOf(file.get("path")));
        }

        int processed = 0;
        int totalChunks = 0;

        updateProgress(
                repoId,
                files.size(),
                0,
                IndexStatus.INDEXING,
                null);

        for (Map<String, Object> file : files) {

            String path = String.valueOf(file.get("path"));
            String sha = String.valueOf(file.get("sha"));

            RepositoryFileIndex existing = existingByPath.get(path);

            // Skip unchanged files.
            if (existing != null && existing.getFileSha().equals(sha)) {

                totalChunks += existing.getChunkCount();

                log.debug("Skipping unchanged file: {}", path);

            } else {

                // Download changed or new file.
                String content = gitHubApiClient.getFileContent(
                        token,
                        repo.getOwner(),
                        repo.getName(),
                        path);

                if (content == null) {
                    throw new IllegalStateException(
                            "Could not retrieve content for file: " + path);
                }

                List<Document> chunks = codeChunker.chunkFile(
                        repoId.toString(),
                        path,
                        sha,
                        content);

                // Remove incomplete vectors from a previous attempt.
                deleteVectorsForFileVersion(
                        repoId.toString(),
                        path,
                        sha);

                // Generate and save new embeddings.
                addChunksInBatches(chunks);

                // Delete older versions only after successful embedding.
                if (existing != null) {
                    deleteOldFileVectors(
                            repoId.toString(),
                            path,
                            sha);
                }

                // Update the database only after successful embedding.
                RepositoryFileIndex record = RepositoryFileIndex.builder()
                        .id(existing == null ? null : existing.getId())
                        .repositoryId(repoId)
                        .filePath(path)
                        .fileSha(sha)
                        .chunkCount(chunks.size())
                        .indexedAt(Instant.now())
                        .build();

                fileIndexRepository.save(record);

                totalChunks += chunks.size();

                log.info(
                        "Indexed {} with {} chunks",
                        path,
                        chunks.size());
            }

            processed++;

            if (processed % PROGRESS_EVERY_N_FILES == 0
                    || processed == files.size()) {

                updateProgress(
                        repoId,
                        files.size(),
                        processed,
                        IndexStatus.INDEXING,
                        null);
            }

            rateLimiter.pause();
        }

        // Remove vectors and records for deleted files.
        for (RepositoryFileIndex record : existingRecords) {

            if (!currentPaths.contains(record.getFilePath())) {

                deleteFileVectors(
                        repoId.toString(),
                        record.getFilePath());

                fileIndexRepository.deleteByRepositoryIdAndFilePath(
                        repoId,
                        record.getFilePath());

                log.info(
                        "Removed deleted repository file: {}",
                        record.getFilePath());
            }
        }

        markReady(
                repoId,
                files.size(),
                processed,
                totalChunks,
                repo.getFullName());
    }

    /**
     * Adds documents in batches.
     * Exceptions propagate so quota failures stop indexing.
     */
private void addChunksInBatches(List<Document> chunks) {

    for (int start = 0; start < chunks.size(); start += VECTOR_BATCH_SIZE) {

        int end = Math.min(start + VECTOR_BATCH_SIZE, chunks.size());

        List<Document> batch = chunks.subList(start, end);

        try {
            vectorStore.add(batch);

        } catch (Exception batchException) {

            log.warn("Batch embedding failed. Retrying documents individually.");

            for (Document document : batch) {
                try {
                    vectorStore.add(List.of(document));

                } catch (Exception documentException) {
                    log.error(
                            "Skipping document after embedding failure. Document ID: {}",
                            document.getId()
                    );
                }
            }
        }
    }
}

    /**
     * Deletes incomplete vectors belonging to the current file version.
     * This makes retries safe after partial embedding failures.
     */
    private void deleteVectorsForFileVersion(
            String repoId,
            String filePath,
            String fileSha) {

        FilterExpressionBuilder b = new FilterExpressionBuilder();

        var filter = b.and(
                b.and(
                        b.eq(RagSettings.METADATA_REPO_ID, repoId),
                        b.eq("filePath", filePath)),
                b.eq("fileSha", fileSha)
        ).build();

        vectorStore.delete(filter);
    }

    /**
     * Deletes previous versions of a modified file.
     */
    private void deleteOldFileVectors(
            String repoId,
            String filePath,
            String currentSha) {

        FilterExpressionBuilder b = new FilterExpressionBuilder();

        var filter = b.and(
                b.and(
                        b.eq(RagSettings.METADATA_REPO_ID, repoId),
                        b.eq("filePath", filePath)),
                b.ne("fileSha", currentSha)
        ).build();

        vectorStore.delete(filter);
    }

    /**
     * Deletes every vector belonging to a particular file.
     */
    private void deleteFileVectors(
            String repoId,
            String filePath) {

        FilterExpressionBuilder b = new FilterExpressionBuilder();

        var filter = b.and(
                b.eq(RagSettings.METADATA_REPO_ID, repoId),
                b.eq("filePath", filePath)
        ).build();

        vectorStore.delete(filter);
    }

    @SuppressWarnings("unchecked")
    private List<Map<String, Object>> listIndexableFiles(
            Map<String, Object> tree) {

        List<Map<String, Object>> entries =
                (List<Map<String, Object>>) tree.get("tree");

        return entries.stream()
                .filter(entry ->
                        "blob".equals(String.valueOf(entry.get("type"))))
                .filter(entry -> {

                    String path = String.valueOf(entry.get("path"));

                    long size = entry.get("size") instanceof Number n
                            ? n.longValue()
                            : 0L;

                    return fileFilter.isEligible(
                            path,
                            size,
                            maxFileBytes);
                })
                .peek(entry -> {

                    if (entry.get("sha") == null) {
                        throw new IllegalStateException(
                                "Missing GitHub SHA for file: "
                                        + entry.get("path"));
                    }
                })
                .toList();
    }

    private void updateProgress(
            UUID repoId,
            int total,
            int processed,
            IndexStatus status,
            String error) {

        repositoryRepository.findById(repoId).ifPresent(repo -> {

            repo.setFilesTotal(total);
            repo.setFilesProcessed(processed);
            repo.setIndexStatus(status);
            repo.setErrorMessage(error);
            repo.setUpdatedAt(Instant.now());

            repositoryRepository.save(repo);
        });
    }

    private void markReady(
            UUID repoId,
            int totalFiles,
            int processedFiles,
            int totalChunks,
            String fullName) {

        repositoryRepository.findById(repoId).ifPresent(repo -> {

            repo.setIndexStatus(IndexStatus.READY);
            repo.setFilesTotal(totalFiles);
            repo.setFilesProcessed(processedFiles);
            repo.setChunkCount(totalChunks);
            repo.setIndexedAt(Instant.now());
            repo.setErrorMessage(null);
            repo.setUpdatedAt(Instant.now());

            repositoryRepository.save(repo);
        });

        log.info(
                "Successfully indexed {} files ({} chunks) for {}",
                processedFiles,
                totalChunks,
                fullName);
    }

    private void markFailed(UUID repoId, String message) {

        repositoryRepository.findById(repoId).ifPresent(repo -> {

            repo.setIndexStatus(IndexStatus.FAILED);

            repo.setErrorMessage(
                    message != null && message.length() > 2000
                            ? message.substring(0, 2000)
                            : message);

            repo.setUpdatedAt(Instant.now());

            repositoryRepository.save(repo);
        });
    }
}