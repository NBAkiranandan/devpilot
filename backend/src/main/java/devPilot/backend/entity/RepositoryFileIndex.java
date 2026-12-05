package devPilot.backend.entity;

import java.time.Instant;
import java.util.UUID;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(
    name = "repository_file_index",
    uniqueConstraints = @UniqueConstraint(
        columnNames = {"repository_id", "file_path"}
    )
)
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RepositoryFileIndex {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "repository_id", nullable = false)
    private UUID repositoryId;

    @Column(name = "file_path", nullable = false, length = 1000)
    private String filePath;

    @Column(name = "file_sha", nullable = false, length = 100)
    private String fileSha;

    @Column(name = "chunk_count", nullable = false)
    @Builder.Default
    private int chunkCount = 0;

    @Column(name = "indexed_at", nullable = false)
    private Instant indexedAt;

    @PrePersist
    void onCreate() {
        if (indexedAt == null) {
            indexedAt = Instant.now();
        }
    }
}