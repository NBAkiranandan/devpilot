"use client";

import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { Plus, RotateCcw, Copy, Check, BookOpen, Database, Users, Settings, LogOut } from "lucide-react";
import { useState } from "react";

import { IndexStatusBadge } from "@/components/dashboard/repo-status";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useChatSessions, useCreateChatSession } from "@/hooks/use-chat";
import { useStartIndexing } from "@/hooks/use-repos";
import type { Repository } from "@/lib/api";
import { cn } from "@/lib/utils";

interface ChatSidebarProps {
  repo: Repository;
  sessionId: string | null;
  onSelectSession: (id: string) => void;
  onNewChat: () => void;
  disabled: boolean;
}

export function ChatSidebar({
  repo,
  sessionId,
  onSelectSession,
  onNewChat,
  disabled
}: ChatSidebarProps) {
  const ready = repo.indexStatus === "READY";
  const sessionsQuery = useChatSessions(repo.id, ready);
  const createSession = useCreateChatSession(repo.id);
  const reindex = useStartIndexing();
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copyToClipboard = async (id: string) => {
    await navigator.clipboard.writeText(id);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="flex h-full w-full min-w-[280px] max-w-[320px] flex-col border-r bg-background/95">
      {/* Fixed Header - Always Visible, NO SCROLL */}
      <div className="flex-0 shrink-0 space-y-3 p-4 md:p-5 border-b">
        <div className="space-y-1">
          <p className="truncate text-sm font-medium text-foreground">{repo.fullName}</p>
          <div className="flex flex-wrap items-center gap-2">
            <IndexStatusBadge status={repo.indexStatus} />
            {repo.isPrivate && (
              <span className="text-xs text-muted-foreground">Private</span>
            )}
          </div>
        </div>

        <div className="flex gap-2">
          <Button
            size="sm"
            className="flex-1"
            disabled={disabled}
            onClick={onNewChat}
          >
            <Plus className="size-4" />
            <span>New Chat</span>
          </Button>
          <Button
            size="sm"
            variant="outline"
            disabled={reindex.isPending || repo.indexStatus === "INDEXING"}
            onClick={() => reindex.mutate(repo.id)}
            aria-label="Re-index repository"
          >
            <RotateCcw className="size-4" />
          </Button>
        </div>
      </div>

      {/* Navigation Section - Fixed, NO SCROLL */}
      <div className="flex-0 shrink-0 space-y-1 px-4 py-2 border-b">
        <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
          Navigation
        </div>
        <nav className="flex flex-col gap-1">
          <Link
            href="#"
            className={cn(
              "flex items-center gap-3 rounded-lg w-full px-3 py-2 text-sm transition-colors",
              sessionId && "bg-muted text-foreground hover:bg-muted/50"
            )}
          >
            <BookOpen className="size-4 text-muted-foreground" />
            <span>Current Chat</span>
          </Link>
          <Link
            href="#"
            className="flex items-center gap-3 rounded-lg w-full px-3 py-2 text-sm transition-colors hover:bg-muted/50"
          >
            <Database className="size-4 text-muted-foreground" />
            <span>Files</span>
          </Link>
          <Link
            href="#"
            className="flex items-center gap-3 rounded-lg w-full px-3 py-2 text-sm transition-colors hover:bg-muted/50"
          >
            <Users className="size-4 text-muted-foreground" />
            <span>Team</span>
          </Link>
        </nav>
      </div>

      {/* Scrollable Sessions List - ONLY THIS SCROLLS */}
      <div className="flex-1 min-h-0 overflow-hidden">
        <div className="flex-0 shrink-0 px-4 py-2 border-b">
          <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Chats
          </div>
        </div>

        <ScrollArea
          className="flex h-full flex-col"
          // Hide scrollbar but keep scrolling functional
        >
          <div className="px-2 pb-4 flex-1 overflow-y-auto scrollbar-hide">
            {!ready && (
              <p className="px-2 text-xs text-muted-foreground">
                Sessions unlock after indexing completes.
              </p>
            )}

            {sessionsQuery.isLoading &&
              Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-10 rounded-xl" />
              ))}

            {sessionsQuery.data?.map((session) => (
              <div
                key={session.id}
                className={cn(
                  "flex items-center justify-between rounded-lg w-full px-3 py-2 text-sm transition-colors cursor-pointer",
                  sessionId === session.id
                    ? "bg-muted ring-1 ring-border"
                    : "hover:bg-muted/50"
                )}
                onClick={() => onSelectSession(session.id)}
              >
                <div className="flex-1 min-w-0">
                  <p className="truncate font-medium text-foreground">{session.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatDistanceToNow(new Date(session.createdAt), {
                      addSuffix: true,
                    })}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    copyToClipboard(session.id);
                  }}
                  className={cn(
                    "rounded-full p-1.5 text-muted-foreground hover:text-foreground transition-colors flex-shrink-0",
                    copiedId === session.id && "text-emerald-500"
                  )}
                  aria-label="Copy session ID"
                >
                  {copiedId === session.id ? (
                    <Check className="size-3.5" />
                  ) : (
                    <Copy className="size-3.5" />
                  )}
                </button>
              </div>
            ))}

            {ready && sessionsQuery.isSuccess && sessionsQuery.data.length === 0 && (
              <p className="px-2 text-xs text-muted-foreground">
                No chats yet. Start one to begin.
              </p>
            )}
          </div>
        </ScrollArea>
      </div>

      {/* Fixed Footer - Settings, NO SCROLL */}
      <div className="flex-0 shrink-0 px-4 py-3 border-t">
        <Link
          href="/dashboard/settings"
          className="flex items-center gap-3 rounded-lg w-full px-3 py-2 text-sm transition-colors hover:bg-muted/50"
        >
          <Settings className="size-4" />
          <span>Settings</span>
        </Link>
      </div>
    </div>
  );
}