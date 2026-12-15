"use client";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ChatShell } from "@/components/layout/chat-shell";
import { ChatSidebar } from "./chat-sidebar";
import { ChatComposer } from "./chat-composer";
import { ChatMessages } from "./chat-messages";
import { IndexingState } from "./indexing-state";
import {
  useChatMessages,
  useChatSessions,
  useCreateChatSession,
  useStreamChat,
} from "@/hooks/use-chat";
import { useRepository } from "@/hooks/use-repos";
import type { Repository } from "@/lib/api";
import { Core } from "@/components/icons/devpilot-icon";

export function ChatView({ repoId }: { repoId: string }) {
  const query = useRepository(repoId),
    repo = query.data;
  const ready = repo?.indexStatus === "READY";
  const sessions = useChatSessions(repoId, ready);
  const { mutate: create, isPending, isError } = useCreateChatSession(repoId);
  const [selected, select] = useState<string | null>(null);
  const requested = useSearchParams().get("session");
  const id =
    selected ??
    sessions.data?.find((s) => s.id === requested)?.id ??
    sessions.data?.[0]?.id ??
    null;
  const started = useRef(false);
  useEffect(() => {
    if (ready && sessions.data?.length === 0 && !started.current) {
      started.current = true;
      create(undefined, { onSuccess: (s) => select(s.id) });
    }
  }, [ready, sessions.data, create]);
  if (!repo)
    return (
      <ChatShell title="Repository" panel={() => null}>
        <div className="chat-state">
          <Core />
          {query.isError ? (
            <button className="btn" onClick={() => query.refetch()}>
              Repository unavailable. Retry
            </button>
          ) : (
            "Loading repository…"
          )}
        </div>
      </ChatShell>
    );
  return (
    <ChatShell
      title={repo.fullName}
      panel={(close) => (
        <ChatSidebar
          repo={repo}
          sessions={sessions.data ?? []}
          sessionId={id}
          disabled={!ready || isPending || sessions.isLoading}
          onSelect={(key) => {
            select(key);
            close();
          }}
          onNew={() =>
            create("New chat", {
              onSuccess: (s) => {
                select(s.id);
                close();
              },
            })
          }
        />
      )}
    >
      {!ready ? (
        <IndexingState repo={repo} />
      ) : id ? (
        <Conversation key={id} repo={repo} id={id} />
      ) : (
        <div className="chat-state">
          <Core />
          {sessions.isError ? (
            <button className="btn" onClick={() => sessions.refetch()}>
              Reload conversations
            </button>
          ) : isError ? (
            <button
              className="btn"
              onClick={() =>
                create(undefined, { onSuccess: (s) => select(s.id) })
              }
            >
              Retry creating chat
            </button>
          ) : (
            "Opening conversation…"
          )}
        </div>
      )}
    </ChatShell>
  );
}
function Conversation({ repo, id }: { repo: Repository; id: string }) {
  const { send, stop, streaming, streamText } = useStreamChat(id);
  const messages = useChatMessages(id);
  if (!messages.data)
    return (
      <div className="chat-state">
        <Core />
        {messages.isError ? (
          <button className="btn" onClick={() => messages.refetch()}>
            Reload history
          </button>
        ) : (
          "Loading conversation…"
        )}
      </div>
    );
  return (
    <>
      <ChatMessages
        repo={repo}
        messages={messages.data}
        streaming={streaming}
        streamText={streamText}
        onSuggest={send}
      />
      <ChatComposer streaming={streaming} onSend={send} onStop={stop} />
    </>
  );
}
