"use client";
import { useMemo, useState, useDeferredValue } from "react";
import {
  Search,
  List,
  LayoutGrid,
  ArrowDownWideNarrow,
  RefreshCw,
  X,
  FolderSearch,
} from "lucide-react";
import { useRepos, useRefreshRepos } from "@/hooks/use-repos";
import { Picker } from "@/components/ui/workspace-controls";
import { Core } from "@/components/icons/devpilot-icon";
import { labels } from "./repo-status";
import { RepoCard } from "./repo-card";
import "./repositories.css";
export function Sync({ busy = false }: { busy?: boolean }) {
  const sync = useRefreshRepos(),
    pending = sync.isPending || busy;
  return (
    <button
      className="btn primary"
      onClick={() => sync.mutate()}
      disabled={pending}
    >
      <RefreshCw className={pending ? "animate-spin" : ""} />
      {pending ? "Syncing…" : "Sync GitHub"}
    </button>
  );
}
export function RepoLoad({ retry }: { retry?: () => void }) {
  return (
    <div className="blank" role="status">
      <Core />
      {retry ? (
        <>
          <h2>Couldn’t load repositories</h2>
          <button className="btn" onClick={retry}>
            Try again
          </button>
        </>
      ) : (
        <>
          Loading repositories…
          <div className="skeleton-line" />
        </>
      )}
    </div>
  );
}
const sorts = { name: "Name", recent: "Last indexed", chunks: "Most chunks" };
const visibility = { "": "Visibility", private: "Private", public: "Public" };
const initial = { search: "", status: "", visibility: "", language: "" };
export function RepoDashboard() {
  const query = useRepos(),
    data = query.data;
  const [filters, set] = useState(initial),
    [sort, order] = useState("name"),
    [list, view] = useState(false);
  const update = (key: keyof typeof initial) => (value: string) =>
    set((prev) => ({ ...prev, [key]: value }));
  const { status, language, visibility: access } = filters;
  const q = useDeferredValue(filters.search.toLowerCase().trim());
  const languages = useMemo(
    () =>
      Object.fromEntries(
        [...new Set(data?.map((r) => r.language || "Unknown"))]
          .sort()
          .map((l) => [l, l]),
      ),
    [data],
  );
  const results = useMemo(
    () =>
      data
        ?.filter(
          (r) =>
            (!status || r.indexStatus === status) &&
            (!access || r.isPrivate === (access === "private")) &&
            (!language || (r.language || "Unknown") === language) &&
            [r.fullName, r.language, r.defaultBranch, r.description]
              .join(" ")
              .toLowerCase()
              .includes(q),
        )
        .sort(
          (a, b) =>
            (sort === "recent"
              ? Date.parse(b.indexedAt || "1970-01-01") -
                Date.parse(a.indexedAt || "1970-01-01")
              : sort === "chunks"
                ? b.chunkCount - a.chunkCount
                : 0) || a.name.localeCompare(b.name),
        ) ?? [],
    [data, q, status, language, access, sort],
  );
  const active = (Object.keys(filters) as (keyof typeof filters)[]).filter(
    (k) => filters[k],
  );
  return (
    <>
      <div className="section-heading">
        <div>
          <h1>Repositories</h1>
          <p aria-live="polite">
            {data
              ? results.length +
                " of " +
                data.length +
                " repositories · " +
                data.filter((r) => r.indexStatus === "READY").length +
                " ready for chat"
              : "GitHub workspace"}
          </p>
        </div>
        <Sync busy={query.isLoading} />
      </div>
      <div className="filters">
        <label className="field">
          <Search />
          <input
            type="search"
            value={filters.search}
            onChange={(e) => update("search")(e.target.value)}
            placeholder="Search repositories…"
            aria-label="Search repositories"
          />
        </label>
        <Picker
          label="Index status"
          value={status}
          change={update("status")}
          options={{ "": "All statuses", ...labels }}
        />
        <Picker
          label="Visibility"
          value={access}
          change={update("visibility")}
          options={visibility}
        />
        <Picker
          label="Language"
          value={language}
          change={update("language")}
          options={{ "": "Language", ...languages }}
        />
        <Picker
          label="Sort by"
          icon={<ArrowDownWideNarrow />}
          value={sort}
          change={order}
          options={sorts}
        />
        <div className="switcher">
          {[LayoutGrid, List].map((Icon, i) => (
            <button
              key={i}
              className="tool"
              aria-pressed={list === !!i}
              aria-label={i ? "List view" : "Grid view"}
              title={i ? "List view" : "Grid view"}
              onClick={() => view(!!i)}
            >
              <Icon />
            </button>
          ))}
        </div>
      </div>
      {!!active.length && (
        <div className="chips">
          {active.map((k) => (
            <button key={k} className="quiet" onClick={() => update(k)("")}>
              <span className="truncate">
                {k === "status"
                  ? labels[status as keyof typeof labels]
                  : filters[k]}
              </span>
              <X />
            </button>
          ))}
          <button className="quiet" onClick={() => set(initial)}>
            Clear filters
          </button>
        </div>
      )}
      {!data ? (
        <RepoLoad retry={query.isError ? () => query.refetch() : undefined} />
      ) : !results.length ? (
        <div className="blank">
          <FolderSearch />
          <h2>
            {data.length
              ? "No matching repositories"
              : "No connected repositories"}
          </h2>
          <p>
            {data.length
              ? "Try a different search or remove a filter."
              : "Sync GitHub to check for repositories."}
          </p>
        </div>
      ) : (
        <div className={list ? "repo-list" : "repo-grid"}>
          {list && (
            <div className="repo-labels">
              <span>Repository</span>
              <span>Language</span>
              <span>Branch</span>
              <span>Chunks</span>
              <span>Status</span>
            </div>
          )}
          {results.map((r) => (
            <RepoCard key={r.id} repo={r} />
          ))}
        </div>
      )}
    </>
  );
}
