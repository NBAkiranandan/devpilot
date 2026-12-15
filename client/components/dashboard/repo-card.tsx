"use client";
import Link from "next/link";
import { memo } from "react";
import { useRouter } from "next/navigation";
import {
  GitBranch,
  Globe,
  Lock,
  ArrowUpRight,
  MessageSquare,
  CodeXml,
  Layers,
  RotateCcw,
} from "lucide-react";
import { IndexStatusBadge } from "./repo-status";
import { useStartIndexing } from "@/hooks/use-repos";
import { IndexProgress } from "@/components/dashboard/index-progress";
import type { Repository } from "@/lib/api";
export const RepoCard = memo(function RepoCard({ repo }: { repo: Repository }) {
  const index = useStartIndexing(),
    router = useRouter();
  const active = repo.indexStatus === "INDEXING",
    ready = repo.indexStatus === "READY",
    failed = repo.indexStatus === "FAILED";
  const href = "/chat/" + repo.id;
  return (
    <article className="repo">
      <div className="repo-name">
        <span className="file-symbol">
          {repo.isPrivate ? (
            <Lock aria-label="Private" />
          ) : (
            <Globe aria-label="Public" />
          )}
        </span>
        <div className="min-w-0">
          <small>{repo.owner}</small>
          <h3 title={repo.name}>{repo.name}</h3>
        </div>
      </div>
      <IndexStatusBadge status={repo.indexStatus} />
      <div className="repo-copy">
        {failed ? (
          <details>
            <summary className="failure">Indexing failed</summary>
            {repo.errorMessage || "Retry indexing to continue."}
          </details>
        ) : active ? (
          <>
            <span role="status">
              {repo.filesTotal > 0
                ? repo.filesProcessed + " / " + repo.filesTotal + " files"
                : "Preparing files…"}
            </span>
            <IndexProgress repo={repo} />
          </>
        ) : (
          <p title={repo.description ?? undefined}>
            {repo.description || repo.fullName}
          </p>
        )}
      </div>
      <div className="repo-meta">
        <span>
          <CodeXml />
          {repo.language || "Unknown"}
        </span>
        <span title={repo.defaultBranch}>
          <GitBranch />
          {repo.defaultBranch}
        </span>
      </div>
      <small className="chunks">
        {repo.chunkCount.toLocaleString()} chunks
      </small>
      <div className="actions">
        {repo.htmlUrl && (
          <a
            className="tool"
            aria-label={"Open " + repo.name + " on GitHub"}
            title="View on GitHub"
            href={repo.htmlUrl}
            target="_blank"
            rel="noreferrer"
          >
            <ArrowUpRight />
          </a>
        )}
        {ready || active ? (
          <Link
            className={"btn " + (ready ? "primary" : "")}
            href={href}
            prefetch={false}
          >
            {ready ? (
              <>
                <MessageSquare />
                Chat
              </>
            ) : (
              "Progress"
            )}
          </Link>
        ) : (
          <button
            className="btn"
            disabled={index.isPending}
            onClick={() =>
              index.mutate(repo.id, { onSuccess: () => router.push(href) })
            }
          >
            {failed ? <RotateCcw /> : <Layers />}
            {index.isPending ? "Starting…" : failed ? "Retry" : "Index"}
          </button>
        )}
      </div>
    </article>
  );
});
