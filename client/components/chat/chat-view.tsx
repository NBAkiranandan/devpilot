"use client";
import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { ChatShell } from "@/components/layout/chat-shell";
import { Core } from "@/components/icons/devpilot-icon";
import { ChatSidebar } from "./chat-sidebar";
import { ChatMessages } from "./chat-messages";
import { ChatComposer } from "./chat-composer";
import { IndexingState } from "./indexing-state";
import {
  useChatSessions,
  useChatMessages,
  useCreateChatSession,
  useStreamChat,
} from "@/hooks/use-chat";
import { useRepository } from "@/hooks/use-repos";
import type { Repository } from "@/lib/api";
export function ChatView({ repoId }: { repoId: string }) {
  const query = useRepository(repoId),
    repo = query.data,
    ready = repo?.indexStatus === "READY";
  const sessions = useChatSessions(repoId, ready),
    create = useCreateChatSession(repoId);
  const requested = useSearchParams().get("session");
  const id =
    requested === "new"
      ? null
      : (sessions.data?.find((s) => s.id === requested)?.id ??
        sessions.data?.[0]?.id ??
        null);
  const [queued, queue] = useState<{ id: string; text: string }>();
  function choose(value: string) {
    window.history.replaceState(
      null,
      "",
      "?session=" + encodeURIComponent(value),
    );
  }
  async function start(text: string) {
    if (create.isPending) return;
    try {
      const session = await create.mutateAsync(
        Array.from(text.trim().replace(/\s+/g, " ")).slice(0, 84).join(""),
      );
      queue({ id: session.id, text });
      choose(session.id);
    } catch {
      /* The mutation reports the error and the composer keeps its draft. */
    }
  }
  const newChat = () => choose("new");
  if (!repo)
    return (
      <ChatShell>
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
      repo={repo}
      newChat={ready && !create.isPending ? newChat : undefined}
      panel={(close) => (
        <ChatSidebar
          repo={repo}
          sessions={sessions.data ?? []}
          sessionId={id}
          disabled={!ready || create.isPending || !sessions.data}
          onSelect={(key) => {
            choose(key);
            close();
          }}
          onNew={() => {
            newChat();
            close();
          }}
        />
      )}
    >
      {!ready ? (
        <IndexingState repo={repo} />
      ) : !sessions.data ? (
        <div className="chat-state">
          <Core />
          {sessions.isError ? (
            <button className="btn" onClick={() => sessions.refetch()}>
              Reload conversations
            </button>
          ) : (
            "Loading history…"
          )}
        </div>
      ) : id ? (
        <Conversation
          key={id}
          repo={repo}
          id={id}
          first={queued?.id === id ? queued.text : undefined}
          clear={queue}
        />
      ) : (
        <>
          <ChatMessages
            repo={repo}
            messages={[]}
            streaming={false}
            streamText=""
            onSuggest={start}
            busy={create.isPending}
          />
          <ChatComposer
            preserveDraft
            streaming={false}
            busy={create.isPending}
            onSend={start}
            onStop={() => {}}
          />
        </>
      )}
    </ChatShell>
  );
}
function Conversation({
  repo,
  id,
  first,
  clear,
}: {
  repo: Repository;
  id: string;
  first?: string;
  clear: (next: undefined) => void;
}) {
  const { send, stop, streaming, streamText } = useStreamChat(id),
    messages = useChatMessages(id);
  useEffect(() => {
    if (!first) return;
    // Only the surviving mount should consume a queued first question.
    const timer = setTimeout(() => {
      clear(undefined);
      void send(first);
    }, 0);
    return () => clearTimeout(timer);
  }, [first, send, clear]);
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
        busy={!!first}
      />
      <ChatComposer
        streaming={streaming}
        busy={!!first}
        onSend={send}
        onStop={stop}
      />
    </>
  );
}
