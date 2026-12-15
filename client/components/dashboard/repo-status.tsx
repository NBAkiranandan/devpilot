import type { IndexStatus } from "@/lib/api";
export const labels = {
  READY: "Ready",
  FAILED: "Failed",
  PENDING: "Not indexed",
  INDEXING: "Indexing",
};
export function IndexStatusBadge({ status }: { status: IndexStatus }) {
  return (
    <span className="status" data-status={status}>
      <i />
      {labels[status]}
    </span>
  );
}
