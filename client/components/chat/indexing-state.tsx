"use client";
import { IndexProgress } from "@/components/dashboard/index-progress";
import type { Repository } from "@/lib/api";
import { Core } from "@/components/icons/devpilot-icon";
import { useStartIndexing } from "@/hooks/use-repos";
export function IndexingState({ repo }: { repo: Repository }) {
  const index = useStartIndexing(),
    failed = repo.indexStatus === "FAILED",
    active = repo.indexStatus === "INDEXING";
  return (
    <section className="chat-state">
      <Core />
      <h2>
        {active
          ? "Indexing repository"
          : failed
            ? "Indexing failed"
            : "Repository not indexed"}
      </h2>
      {active ? (
        <>
          <IndexProgress repo={repo} />
          <p role="status">
            {repo.filesTotal
              ? repo.filesProcessed +
                " / " +
                repo.filesTotal +
                " files · " +
                repo.chunkCount +
                " chunks"
              : "Preparing files…"}
          </p>
        </>
      ) : (
        <>
          {failed && <p className="failure">{repo.errorMessage}</p>}
          <button
            className="btn primary"
            disabled={index.isPending}
            onClick={() => index.mutate(repo.id)}
          >
            {failed ? "Retry indexing" : "Index repository"}
          </button>
        </>
      )}
      {repo.htmlUrl && (
        <a
          className="quiet"
          target="_blank"
          rel="noreferrer"
          href={repo.htmlUrl}
        >
          View on GitHub
        </a>
      )}
    </section>
  );
}
