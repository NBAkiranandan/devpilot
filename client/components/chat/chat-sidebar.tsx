"use client";
import { useState, useDeferredValue } from "react";
import {
  Plus,
  Search,
  RotateCcw,
  MessageSquare,
  Copy,
  Link2,
  Layers,
} from "lucide-react";
import { differenceInCalendarDays } from "date-fns";
import { Actions, Action } from "@/components/ui/workspace-controls";
import { toast } from "@/components/ui/toast";
import { useStartIndexing } from "@/hooks/use-repos";
import type { Repository, ChatSession } from "@/lib/api";
async function copy(value: string) {
  try {
    await navigator.clipboard.writeText(value);
    toast.add({ title: "Copied", type: "success" });
  } catch {
    toast.add({ title: "Clipboard unavailable", type: "error" });
  }
}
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
  const [search, set] = useState(""),
    index = useStartIndexing(),
    query = useDeferredValue(search.trim().toLowerCase());
  const groups: Record<string, ChatSession[]> = {
    Today: [],
    "Previous 7 days": [],
    Older: [],
  };
  for (const session of sessions) {
    if (!session.title.toLowerCase().includes(query)) continue;
    const days = differenceInCalendarDays(
      new Date(),
      new Date(session.createdAt),
    );
    groups[days <= 0 ? "Today" : days <= 7 ? "Previous 7 days" : "Older"].push(
      session,
    );
  }
  return (
    <>
      <button className="btn primary" disabled={disabled} onClick={onNew}>
        <Plus />
        New conversation
      </button>
      <label className="field">
        <Search />
        <input
          type="search"
          placeholder="Search conversations"
          aria-label="Search conversations"
          value={search}
          onChange={(e) => set(e.target.value)}
        />
      </label>
      <nav aria-label="Conversation history">
        {Object.entries(groups).map(
          ([name, items]) =>
            items.length > 0 && (
              <section key={name}>
                <h2>{name}</h2>
                {items.map((s) => (
                  <div
                    className="session"
                    key={s.id}
                    aria-current={s.id === sessionId ? "true" : undefined}
                  >
                    <button
                      disabled={disabled}
                      onClick={() => onSelect(s.id)}
                      title={
                        s.title + " · " + new Date(s.createdAt).toLocaleString()
                      }
                    >
                      <MessageSquare />
                      <span className="truncate">{s.title}</span>
                    </button>
                    <Actions label={"Conversation actions for " + s.title}>
                      <Action
                        onClick={() =>
                          copy(
                            location.origin +
                              "/chat/" +
                              repo.id +
                              "?session=" +
                              encodeURIComponent(s.id),
                          )
                        }
                      >
                        <Link2 />
                        Copy link
                      </Action>
                      <Action onClick={() => copy(s.id)}>
                        <Copy />
                        Copy session ID
                      </Action>
                    </Actions>
                  </div>
                ))}
              </section>
            ),
        )}
        {!Object.values(groups).some((items) => items.length > 0) && (
          <small>
            {query
              ? "No matches found"
              : "Your conversations will appear here."}
          </small>
        )}
      </nav>
      <div className="context">
        <strong className="truncate">{repo.name}</strong>
        <small className="row">
          <Layers />
          {repo.chunkCount.toLocaleString()} chunks · {repo.defaultBranch}
        </small>
        {repo.indexStatus === "READY" && (
          <button
            className="quiet"
            disabled={disabled || index.isPending}
            onClick={() => index.mutate(repo.id)}
          >
            <RotateCcw />
            Re-index repository
          </button>
        )}
      </div>
    </>
  );
}
