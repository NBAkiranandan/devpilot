"use client";
import { memo } from "react";
import Link from "next/link";
import {
  Globe,
  Lock,
  ExternalLink,
  GitBranch,
  Layers,
  RotateCcw,
  MessagesSquare,
  BookMarked,
} from "lucide-react";
import { Actions, Action } from "@/components/ui/workspace-controls";
import type { Repository } from "@/lib/api";
import { useStartIndexing } from "@/hooks/use-repos";
import { IndexProgress } from "./index-progress";
import { IndexStatusBadge } from "./repo-status";
const colors: Record<string, string> = {
  TypeScript: "#5ba5ce",
  JavaScript: "#ebc956",
  Java: "#d98957",
  HTML: "#ee7752",
  Python: "#69b9a9",
  Go: "#54cbd1",
  Rust: "#c5977d",
  CSS: "#cf8097",
};
export function Language({ name }: { name: string | null }) {
  return (
    <span className="language">
      <i
        style={{ background: colors[name ?? ""] ?? "var(--muted-foreground)" }}
      />
      {name || "Unknown"}
    </span>
  );
}
export const RepoCard = memo(function RepoCard({
  repo: r,
}: {
  repo: Repository;
}) {
  const index = useStartIndexing(),
    start = () => index.mutate(r.id),
    ready = r.indexStatus === "READY",
    failed = r.indexStatus === "FAILED",
    active = r.indexStatus === "INDEXING",
    href = "/chat/" + r.id;
  return (
    <article className="repo">
      <div className="repo-name">
        <span className="book">
          <BookMarked />
        </span>
        <div>
          <h3 title={r.fullName}>{r.name}</h3>
          <small>{r.owner}</small>
        </div>
      </div>
      <span className="access">
        {r.isPrivate ? <Lock /> : <Globe />}
        {r.isPrivate ? "Private" : "Public"}
      </span>
      <Actions label={"Actions for " + r.name}>
        {r.htmlUrl && (
          <Action
            render={<a href={r.htmlUrl} target="_blank" rel="noreferrer" />}
          >
            <ExternalLink />
            Open on GitHub
          </Action>
        )}
        {ready || failed ? (
          <Action disabled={index.isPending} onClick={start}>
            <RotateCcw />
            Re-index repository
          </Action>
        ) : (
          <Action render={<Link href={href} />}>
            <Layers />
            Indexing details
          </Action>
        )}
      </Actions>
      <div className="repo-copy">
        {active ? (
          <>
            <span role="status">
              {r.filesTotal
                ? r.filesProcessed + " / " + r.filesTotal + " files"
                : "Preparing files…"}
            </span>
            <IndexProgress repo={r} />
          </>
        ) : failed ? (
          <details>
            <summary className="failure">View indexing error</summary>
            {r.errorMessage || "Unable to index repository."}
          </details>
        ) : (
          <p title={r.description ?? undefined}>
            {r.description || "No description provided."}
          </p>
        )}
      </div>
      <Language name={r.language} />
      <span className="branch" title={r.defaultBranch}>
        <GitBranch />
        <span className="truncate">{r.defaultBranch}</span>
      </span>
      <span className="chunks">
        <Layers />
        {r.chunkCount.toLocaleString()}
        <span>chunks</span>
      </span>
      <IndexStatusBadge status={r.indexStatus} />
      {ready || active ? (
        <Link className="btn" prefetch={false} href={href}>
          <MessagesSquare />
          {ready ? "Open chat" : "Progress"}
        </Link>
      ) : (
        <button className="btn" disabled={index.isPending} onClick={start}>
          {failed ? <RotateCcw /> : <Layers />}
          {index.isPending ? "Starting…" : failed ? "Retry" : "Index"}
        </button>
      )}
    </article>
  );
});
