"use client";
import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  GitBranch,
  MessageSquare,
  Layers,
  Search,
  BookMarked,
  Activity,
} from "lucide-react";
import { useRepos } from "@/hooks/use-repos";
import { useChatSessions } from "@/hooks/use-chat";
import { useCurrentUser } from "@/hooks/use-auth";
import { Picker } from "@/components/ui/workspace-controls";
import { DevPilotIcon } from "@/components/icons/devpilot-icon";
import type { Repository, IndexStatus } from "@/lib/api";
import { IndexStatusBadge, labels } from "./repo-status";
import { Sync, RepoLoad } from "./repo-dashboard";
import { Language } from "./repo-card";
import "./overview.css";
export function Network() {
  return (
    <svg aria-hidden="true" viewBox="0 0 360 124" className="network">
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <g
          key={i}
          stroke={i === 2 || i === 5 ? "var(--signal)" : "var(--bronze)"}
          fill="none"
          transform={"translate(0 " + (i * 16 + 14) + ")"}
        >
          <path
            d={
              "M0 0h" +
              (i % 2 ? 90 : 66) +
              "L145 " +
              (48 - i * 16) +
              "H214L276 0H360"
            }
            opacity=".6"
          />
          <circle r="3" cx={i % 2 ? 90 : 66} fill="var(--surface)" />
          <circle r="3" cx="276" fill="var(--surface)" />
        </g>
      ))}
      <path
        d="M180 23 215 43V81L180 101 145 81V43Z"
        fill="var(--surface)"
        stroke="var(--bronze)"
      />
      <DevPilotIcon
        width="42"
        height="42"
        x="159"
        y="41"
        color="var(--primary)"
      />
    </svg>
  );
}
export function OverviewDashboard() {
  const { data: user } = useCurrentUser(),
    query = useRepos(),
    repos = query.data;
  if (!repos)
    return (
      <RepoLoad retry={query.isError ? () => query.refetch() : undefined} />
    );
  const counts = { READY: 0, FAILED: 0, PENDING: 0, INDEXING: 0 };
  let chunks = 0;
  for (const r of repos) {
    counts[r.indexStatus]++;
    chunks += r.chunkCount;
  }
  const recent = repos
    .filter((r) => r.indexedAt)
    .sort((a, b) => Date.parse(b.indexedAt!) - Date.parse(a.indexedAt!))
    .slice(0, 5);
  const pct = (n: number) => (n * 100) / (repos.length || 1);
  let offset = 0;
  const arcs = (
    ["READY", "INDEXING", "FAILED", "PENDING"] as IndexStatus[]
  ).map((status) => {
    const start = offset;
    offset += pct(counts[status]);
    return { status, start, share: pct(counts[status]) };
  });
  const failed = repos.filter((r) => r.indexStatus === "FAILED");
  return (
    <>
      <div className="intro">
        <div>
          <span className="tag">
            <Activity />{" "}
            {query.isError
              ? "Refresh failed"
              : query.isFetching
                ? "Updating workspace"
                : "GitHub connected"}
          </span>
          <h1>Welcome, {user?.displayName || user?.githubUsername}</h1>
          <div className="row">
            <Sync />
            <Link href="/dashboard" className="quiet">
              Repositories <ArrowRight />
            </Link>
          </div>
        </div>
        <Network />
      </div>
      <section className="health">
        <div className="measures">
          <h2>Repository intelligence</h2>
          {(
            [
              ["Connected repositories", repos.length, BookMarked],
              ["Ready for chat", counts.READY, MessageSquare],
              ["Indexed chunks", chunks, Layers],
            ] as const
          ).map(([label, n, Icon]) => (
            <div key={label}>
              <Icon />
              {label}
              <strong key={n}>{n.toLocaleString()}</strong>
            </div>
          ))}
        </div>
        <div>
          <h2>Indexing health</h2>
          <div className="distribution">
            <div className="coverage-ring">
              <svg viewBox="0 0 120 120" aria-hidden="true">
                <circle cx="60" cy="60" r="50" stroke="var(--border)" />
                {arcs.map(
                  ({ status, start, share }) =>
                    share > 0 && (
                      <circle
                        key={status}
                        data-status={status}
                        cx="60"
                        cy="60"
                        r="50"
                        pathLength="100"
                        strokeDasharray={
                          Math.max(share * 0.94, share - 0.8) + " 100"
                        }
                        strokeDashoffset={-start}
                        stroke="var(--state)"
                      >
                        <title>
                          {labels[status] +
                            " · " +
                            counts[status] +
                            " of " +
                            repos.length}
                        </title>
                      </circle>
                    ),
                )}
              </svg>
              <strong>
                {repos.length ? Math.round(pct(counts.READY)) + "%" : "—"}
              </strong>
              <small>Coverage</small>
            </div>
            <div>
              {arcs.map(({ status, share }) => (
                <div
                  className="legend"
                  key={status}
                  title={
                    counts[status] + " of " + repos.length + " repositories"
                  }
                >
                  <IndexStatusBadge status={status} />
                  <b>{counts[status]}</b>
                  <small>{+share.toFixed(1)}%</small>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
      {failed.length > 0 && (
        <RepositoryRows title="Needs attention" rows={failed} />
      )}
      <RepositoryRows
        title={recent.length ? "Recently indexed" : "Start indexing"}
        rows={recent.length ? recent : repos.slice(0, 3)}
      />
      <Recent repos={repos.filter((r) => r.indexStatus === "READY")} />
    </>
  );
}
function RepositoryRows({
  title,
  rows,
}: {
  title: string;
  rows: Repository[];
}) {
  return (
    <section className="recent">
      <div className="section-heading">
        <h2>{title}</h2>
        <Link className="quiet" href="/dashboard">
          View all <ArrowRight />
        </Link>
      </div>
      {!rows.length && <p>Sync GitHub to get started.</p>}
      {rows.map((r) => (
        <Link key={r.id} href={"/chat/" + r.id} prefetch={false}>
          <BookMarked />
          <strong className="truncate" title={r.fullName}>
            {r.name}
          </strong>
          <Language name={r.language} />
          <span className="branch">
            <GitBranch />
            <span className="truncate">{r.defaultBranch}</span>
          </span>
          <IndexStatusBadge status={r.indexStatus} />
          {r.indexStatus === "READY" ? (
            <MessageSquare aria-label="Open conversation" />
          ) : (
            <ArrowRight />
          )}
        </Link>
      ))}
    </section>
  );
}
export function Conversations() {
  const query = useRepos();
  return (
    <>
      <div className="section-heading">
        <div>
          <h1>Conversations</h1>
          <p>Choose an indexed repository to explore its history.</p>
        </div>
      </div>
      {query.data ? (
        <Recent
          full
          repos={query.data.filter((r) => r.indexStatus === "READY")}
        />
      ) : (
        <RepoLoad retry={query.isError ? () => query.refetch() : undefined} />
      )}
    </>
  );
}
function Recent({
  repos,
  full = false,
}: {
  repos: Repository[];
  full?: boolean;
}) {
  const [chosen, set] = useState(""),
    [search, find] = useState("");
  const repo = repos.find((r) => r.id === chosen) ?? repos[0];
  const sessions = useChatSessions(repo?.id ?? "");
  if (!repo)
    return (
      <section className="recent">
        <Link href="/dashboard">
          Index a repository to start a conversation <ArrowRight />
        </Link>
      </section>
    );
  const results = sessions.data
    ?.filter((s) => s.title.toLowerCase().includes(search.toLowerCase()))
    .slice(0, full ? undefined : 3);
  return (
    <section className="recent">
      <div className="section-heading">
        <h2>{full ? "History" : "Recent conversations"}</h2>
        <Picker
          label="Conversations for repository"
          value={repo.id}
          change={(id) => {
            set(id);
            find("");
          }}
          options={Object.fromEntries(repos.map((r) => [r.id, r.fullName]))}
        />
      </div>
      {full && (
        <label className="field">
          <Search />
          <input
            type="search"
            aria-label="Search history"
            placeholder="Search history"
            value={search}
            onChange={(e) => find(e.target.value)}
          />
        </label>
      )}
      {sessions.isLoading ? (
        <p>Loading conversations…</p>
      ) : sessions.isError ? (
        <button className="btn" onClick={() => sessions.refetch()}>
          Reload conversations
        </button>
      ) : !results?.length ? (
        <p>{search ? "No matches" : "No conversations yet"}</p>
      ) : (
        results.map((s) => (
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
      <Link className="new-link" href={"/chat/" + repo.id + "?session=new"}>
        New conversation <ArrowRight />
      </Link>
    </section>
  );
}
