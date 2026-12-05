package devPilot.backend.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import devPilot.backend.entity.RepositoryFileIndex;

public interface RepositoryFileIndexRepository
        extends JpaRepository<RepositoryFileIndex, UUID> {

    Optional<RepositoryFileIndex> findByRepositoryIdAndFilePath(
            UUID repositoryId,
            String filePath
    );

    List<RepositoryFileIndex> findByRepositoryId(UUID repositoryId);

    void deleteByRepositoryIdAndFilePath(
            UUID repositoryId,
            String filePath
    );

    void deleteByRepositoryId(UUID repositoryId);
}