"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useCallback } from "react";
import { ArrowLeft } from "lucide-react";

import { ChatComposer } from "@/components/chat/chat-composer";
import { ChatMessages } from "@/components/chat/chat-messages";
import { ChatSidebar } from "@/components/chat/chat-sidebar";
import { IndexingState } from "@/components/chat/indexing-state";
import { ChatShell } from "@/components/layout/chat-shell";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useChatMessages,
  useChatSessions,
  useCreateChatSession,
  useStreamChat,
} from "@/hooks/use-chat";
import { useIndexStatus, useRepository } from "@/hooks/use-repos";
import { cn } from "@/lib/utils";

export function ChatView({ repoId }: { repoId: string }) {
  const repoQuery = useRepository(repoId);
  const isIndexing = repoQuery.data?.indexStatus === "INDEXING";
  const statusQuery = useIndexStatus(repoId);

  const indexStatus =
    statusQuery.data?.indexStatus ?? repoQuery.data?.indexStatus;
  const ready = indexStatus === "READY";

  const sessionsQuery = useChatSessions(repoId, ready);
  const createSession = useCreateChatSession(repoId);
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(
    null
  );
  const autoCreateRef = useRef(false);

  const sessionId =
    selectedSessionId ?? sessionsQuery.data?.[0]?.id ?? null;

  const messagesQuery = useChatMessages(sessionId);
  const { send, stop, streaming, streamText } = useStreamChat(sessionId);

  // Auto-create session when ready
  useEffect(() => {
    if (!ready || sessionsQuery.isLoading) return;
    if (sessionsQuery.data && sessionsQuery.data.length > 0) return;
    if (
      !sessionsQuery.isSuccess ||
      (sessionsQuery.data?.length ?? 0) > 0 ||
      autoCreateRef.current
    ) {
      return;
    }

    autoCreateRef.current = true;
    createSession.mutate(undefined, {
      onSuccess: (session) => setSelectedSessionId(session.id),
      onError: () => {
        autoCreateRef.current = false;
      },
    });
  }, [
    ready,
    sessionsQuery.isLoading,
    sessionsQuery.isSuccess,
    sessionsQuery.data,
    createSession,
  ]);

  // Handle new chat creation
  const handleNewChat = useCallback(() => {
    if (!ready || createSession.isPending) return;
    autoCreateRef.current = true;
    createSession.mutate("New chat", {
      onSuccess: (session) => setSelectedSessionId(session.id),
      onError: () => {
        autoCreateRef.current = false;
      },
    });
  }, [ready, createSession]);

  if (repoQuery.isLoading) {
    return (
      <ChatShell title="Loading chat…">
        <div className="flex-1 flex items-center justify-center p-4">
          <Skeleton className="w-full max-w-3xl h-96 rounded-2xl" />
        </div>
      </ChatShell>
    );
  }

  if (repoQuery.isError || !repoQuery.data) {
    return (
      <ChatShell title="Repository unavailable">
        <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8">
          <p className="text-sm text-muted-foreground">
            {(repoQuery.error as Error)?.message ?? "Repository not found"}
          </p>
          <Link href="/dashboard" className={cn(buttonVariants({ variant: "ghost" }))}>
            Back to dashboard
          </Link>
        </div>
      </ChatShell>
    );
  }

  const repo = repoQuery.data;
  const enrichedRepo = {
    ...repo,
    indexStatus: indexStatus ?? repo.indexStatus,
    filesProcessed:
      statusQuery.data?.filesProcessed ?? repo.filesProcessed,
    filesTotal: statusQuery.data?.filesTotal ?? repo.filesTotal,
    chunkCount: statusQuery.data?.chunkCount ?? repo.chunkCount,
    errorMessage: statusQuery.data?.errorMessage ?? repo.errorMessage,
  };

  return (
    <ChatShell
      title={repo.fullName}
      description={
        ready
          ? "Ask questions grounded in this repository"
          : "Waiting for indexing to finish"
      }
      actions={
        <Link href="/dashboard" className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>
          <ArrowLeft className="size-4" />
          <span>Repos</span>
        </Link>
      }
      leftPanel={
        <ChatSidebar
          repo={enrichedRepo}
          sessionId={sessionId}
          onSelectSession={setSelectedSessionId}
          onNewChat={handleNewChat}
          disabled={!ready || createSession.isPending}
        />
      }
    >
      <div className="flex h-full w-full min-h-0 flex-col">
        {!ready ? (
          <IndexingState repo={repo} status={statusQuery.data} />
        ) : (
          <>
            <ChatMessages
              repo={repo}
              messages={messagesQuery.data ?? []}
              streamText={streamText}
              isLoading={messagesQuery.isLoading}
            />
            <ChatComposer
              disabled={!sessionId}
              streaming={streaming}
              onSend={send}
              onStop={stop}
            />
          </>
        )}
      </div>
    </ChatShell>
  );
}