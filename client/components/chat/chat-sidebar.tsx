"use client";
import { useState } from "react";
import Link from "next/link";
import {
  Plus,
  Search,
  Settings,
  GitBranch,
  RotateCcw,
  ExternalLink,
  MessageSquare,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { useStartIndexing } from "@/hooks/use-repos";
import type { Repository, ChatSession } from "@/lib/api";
import { CopyButton } from "./copy-button";
export function ChatSidebar({
  repo,
  sessions,
  sessionId,
  onSelect,
  onNew,
  disabled,
}: {
  repo: Repository;
  sessions: ChatSession[];
  sessionId: string | null;
  onSelect: (id: string) => void;
  onNew: () => void;
  disabled: boolean;
}) {
  const [search, setSearch] = useState("");
  const index = useStartIndexing();
  const matches = sessions.filter((s) =>
    s.title.toLowerCase().includes(search.toLowerCase().trim()),
  );
  return (
    <>
      <section className="context">
        <div className="row">
          <strong className="truncate">{repo.name}</strong>
          {repo.htmlUrl && (
            <a
              className="tool"
              aria-label="View repository on GitHub"
              target="_blank"
              rel="noreferrer"
              href={repo.htmlUrl}
            >
              <ExternalLink />
            </a>
          )}
        </div>
        <div className="row">
          <GitBranch />
          <span className="truncate">{repo.defaultBranch}</span>
          <span>·</span>
          <span className="shrink-0">
            {repo.chunkCount.toLocaleString()} chunks
          </span>
        </div>
        {repo.indexStatus === "READY" && (
          <button
            className="quiet"
            disabled={index.isPending}
            onClick={() => index.mutate(repo.id)}
          >
            <RotateCcw />
            Re-index repository
          </button>
        )}
      </section>
      <button className="btn primary" onClick={onNew} disabled={disabled}>
        <Plus />
        New conversation
      </button>
      <label className="search">
        <Search />
        <input
          type="search"
          placeholder="Search conversations"
          aria-label="Search conversations"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </label>
      <nav aria-label="Conversations">
        {matches.map((s) => (
          <div
            key={s.id}
            className="session"
            aria-current={s.id === sessionId ? "true" : undefined}
          >
            <button onClick={() => onSelect(s.id)}>
              <MessageSquare />
              <span>
                <strong>{s.title}</strong>
                <small>
                  {formatDistanceToNow(new Date(s.createdAt), {
                    addSuffix: true,
                  })}
                </small>
              </span>
            </button>
            <CopyButton text={s.id} label="Copy session ID" />
          </div>
        ))}
        {search && !matches.length && <small>No matching conversations</small>}
      </nav>
      <Link className="quiet" href="/dashboard/settings">
        <Settings />
        Settings
      </Link>
    </>
  );
}
