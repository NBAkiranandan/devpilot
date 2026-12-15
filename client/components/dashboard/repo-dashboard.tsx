"use client";
import { useState, useMemo, useDeferredValue } from "react";
import { Search, LayoutGrid, List, RefreshCw, FolderGit2 } from "lucide-react";
import { useRepos, useRefreshRepos } from "@/hooks/use-repos";
import { labels } from "./repo-status";
import { RepoCard } from "./repo-card";
export function RepoDashboard() {
  const repos = useRepos(),
    refresh = useRefreshRepos();
  const [search, setSearch] = useState(""),
    [status, setStatus] = useState(""),
    [visibility, setVisibility] = useState(""),
    [list, setList] = useState(false);
  const q = useDeferredValue(search.trim().toLowerCase());
  const filtered = useMemo(
    () =>
      repos.data?.filter(
        (r) =>
          (!status || status === r.indexStatus) &&
          (!visibility || r.isPrivate === (visibility === "private")) &&
          [r.fullName, r.description, r.language, r.defaultBranch]
            .join(" ")
            .toLowerCase()
            .includes(q),
      ) ?? [],
    [repos.data, q, status, visibility],
  );
  return (
    <>
      <div className="section-heading">
        <div>
          <h1>Repositories</h1>
          <p aria-live="polite">
            {repos.data
              ? filtered.length +
                " of " +
                repos.data.length +
                " repositories · " +
                repos.data.filter((r) => r.indexStatus === "READY").length +
                " ready to chat"
              : "GitHub workspace"}
          </p>
        </div>
        <button
          className="btn primary"
          onClick={() => refresh.mutate()}
          disabled={refresh.isPending || repos.isLoading}
        >
          <RefreshCw className={refresh.isPending ? "animate-spin" : ""} />
          Sync GitHub
        </button>
      </div>
      <div className="filters">
        <label className="search">
          <Search />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search repositories, branches, languages…"
            aria-label="Search repositories"
          />
        </label>
        <select
          aria-label="Index status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="">All statuses</option>
          {Object.entries(labels).map(([s, l]) => (
            <option key={s} value={s}>
              {l}
            </option>
          ))}
        </select>
        <select
          aria-label="Visibility"
          value={visibility}
          onChange={(e) => setVisibility(e.target.value)}
        >
          <option value="">All visibility</option>
          <option value="private">Private</option>
          <option value="public">Public</option>
        </select>
        <div className="switcher">
          <button
            className="tool"
            aria-label="Grid view"
            aria-pressed={!list}
            onClick={() => setList(false)}
          >
            <LayoutGrid />
          </button>
          <button
            className="tool"
            aria-label="List view"
            aria-pressed={list}
            onClick={() => setList(true)}
          >
            <List />
          </button>
        </div>
      </div>
      {repos.isLoading ? (
        <p role="status">Loading repositories…</p>
      ) : repos.isError ? (
        <button className="btn" onClick={() => repos.refetch()}>
          Unable to load repositories. Retry
        </button>
      ) : !filtered.length ? (
        <div className="blank">
          <FolderGit2 />
          <h2>
            {repos.data?.length
              ? "No matching repositories"
              : "No repositories connected"}
          </h2>
          {repos.data?.length ? (
            <button
              className="btn"
              onClick={() => {
                setSearch("");
                setStatus("");
                setVisibility("");
              }}
            >
              Clear filters
            </button>
          ) : (
            <p>Sync GitHub to check for available repositories.</p>
          )}
        </div>
      ) : (
        <div className={list ? "repo-list" : "repo-grid"}>
          {filtered.map((repo) => (
            <RepoCard key={repo.id} repo={repo} />
          ))}
        </div>
      )}
    </>
  );
}
