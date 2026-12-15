import type { Repository } from "@/lib/api";
export function IndexProgress({ repo }: { repo: Repository }) {
  if (repo.filesTotal <= 0) return null;
  const done = Math.min(repo.filesTotal, Math.max(0, repo.filesProcessed));
  return (
    <div
      className="index-progress"
      role="progressbar"
      aria-label="Files indexed"
      aria-valuemax={repo.filesTotal}
      aria-valuenow={done}
    >
      <span style={{ width: (done / repo.filesTotal) * 100 + "%" }} />
    </div>
  );
}
