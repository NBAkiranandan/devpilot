"use client";
import { useState } from "react";
import { useChatSessions } from "@/hooks/use-chat";
import type { Repository } from "@/lib/api";
import Link from "next/link";
import {
  ArrowRight,
  FolderGit2,
  MessageSquare,
  Layers,
  Activity,
} from "lucide-react";
import { useRepos } from "@/hooks/use-repos";
import { useCurrentUser } from "@/hooks/use-auth";
import { RepoCard } from "./repo-card";
import { labels, IndexStatusBadge } from "./repo-status";
import type { IndexStatus } from "@/lib/api";
export function OverviewDashboard() {
  const { data: user } = useCurrentUser(),
    { data: repos, isError, refetch } = useRepos();
  if (!repos)
    return isError ? (
      <button className="btn" onClick={() => refetch()}>
        Reload overview
      </button>
    ) : (
      <p role="status">Loading overview…</p>
    );
  const counts = { READY: 0, INDEXING: 0, FAILED: 0, PENDING: 0 };
  let chunks = 0;
  for (const repo of repos) {
    counts[repo.indexStatus]++;
    chunks += repo.chunkCount;
  }
  const metrics = [
    ["Connected", repos.length, FolderGit2],
    ["Ready to chat", counts.READY, MessageSquare],
    ["Indexed chunks", chunks, Layers],
    ["Indexing now", counts.INDEXING, Activity],
  ] as const;
  const recent = repos
    .filter((r) => r.indexedAt)
    .sort((a, b) => Date.parse(b.indexedAt!) - Date.parse(a.indexedAt!))
    .slice(0, 3);
  return (
    <>
      <div className="section-heading">
        <div>
          <p className="tag">Workspace overview</p>
          <h1>Welcome, {user?.displayName || user?.githubUsername}</h1>
        </div>
        <Link className="btn primary" href="/dashboard">
          Repositories <ArrowRight />
        </Link>
      </div>
      <div className="metrics">
        {metrics.map(([label, value, Icon], i) => (
          <article key={label} style={{ animationDelay: i * 45 + "ms" }}>
            <div className="row">
              <Icon />
              {label}
            </div>
            <strong>{value.toLocaleString()}</strong>
          </article>
        ))}
      </div>
      <section className="health">
        <h2>Indexing health</h2>
        <div className="meter">
          {(Object.keys(labels) as IndexStatus[]).map((s) => (
            <i
              key={s}
              data-status={s}
              style={{ width: (counts[s] / (repos.length || 1)) * 100 + "%" }}
            />
          ))}
        </div>
        <div className="row">
          {(Object.keys(labels) as IndexStatus[]).map((s) => (
            <div key={s}>
              <IndexStatusBadge status={s} /> {counts[s]}
            </div>
          ))}
        </div>
      </section>
      <h2>{recent.length ? "Recently indexed" : "Start indexing"}</h2>
      <div className="repo-grid">
        {(recent.length ? recent : repos.slice(0, 3)).map((repo) => (
          <RepoCard key={repo.id} repo={repo} />
        ))}
      </div>
      {counts.READY > 0 && (
        <RecentChats repos={repos.filter((r) => r.indexStatus === "READY")} />
      )}
      {!repos.length && (
        <Link className="btn" href="/dashboard">
          Sync your repositories
        </Link>
      )}
    </>
  );
}

function RecentChats({ repos }: { repos: Repository[] }) {
  const [chosen, setChosen] = useState("");
  const repo = repos.find((r) => r.id === chosen) ?? repos[0];
  const sessions = useChatSessions(repo.id);
  return (
    <section className="recent">
      <div className="section-heading">
        <h2>Recent conversations</h2>
        <select
          aria-label="Conversations for repository"
          value={repo.id}
          onChange={(e) => setChosen(e.target.value)}
        >
          {repos.map((r) => (
            <option key={r.id} value={r.id}>
              {r.fullName}
            </option>
          ))}
        </select>
      </div>
      {sessions.isLoading ? (
        <p>Loading conversations…</p>
      ) : sessions.isError ? (
        <button className="btn" onClick={() => sessions.refetch()}>
          Retry loading chats
        </button>
      ) : !sessions.data?.length ? (
        <Link className="btn" prefetch={false} href={"/chat/" + repo.id}>
          Start a conversation
        </Link>
      ) : (
        sessions.data.slice(0, 3).map((s) => (
          <Link
            key={s.id}
            prefetch={false}
            href={"/chat/" + repo.id + "?session=" + encodeURIComponent(s.id)}
          >
            <MessageSquare />
            <strong className="truncate">{s.title}</strong>
            <small>{new Date(s.createdAt).toLocaleDateString()}</small>
            <ArrowRight />
          </Link>
        ))
      )}
    </section>
  );
}
