"use client";
import dynamic from "next/dynamic";
import { memo, useLayoutEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import type { Repository, ChatMessage } from "@/lib/api";
import { Core, DevPilotIcon } from "@/components/icons/devpilot-icon";
import { CopyButton } from "./copy-button";

const Markdown = dynamic(
  () => import("./chat-markdown").then((m) => m.ChatMarkdown),
  { loading: () => <span role="status">Formatting response…</span> },
);
const suggestions = [
  "Explain this repository’s architecture.",
  "How does authentication work?",
  "Trace a request through the backend.",
  "Identify potential bugs using source evidence.",
  "Explain the database schema.",
  "Where should a new developer start?",
];
const History = memo(function History({
  messages,
  repo,
}: {
  messages: ChatMessage[];
  repo: Repository;
}) {
  return messages.map((message) => (
    <Turn key={message.id} message={message} repo={repo} />
  ));
});
const Turn = memo(function Turn({
  message,
  repo,
}: {
  message: ChatMessage;
  repo: Repository;
}) {
  if (message.role === "USER")
    return <div className="question">{message.content}</div>;
  return (
    <article className="answer">
      <div className="author">
        <DevPilotIcon />
        DevPilot
        <CopyButton label="Copy response" text={message.content} />
      </div>
      <Markdown
        content={message.content}
        repo={repo}
        citations={message.citations}
      />
    </article>
  );
});
export function ChatMessages({
  repo,
  messages,
  streaming,
  streamText,
  onSuggest,
}: {
  repo: Repository;
  messages: ChatMessage[];
  streaming: boolean;
  streamText: string;
  onSuggest: (text: string) => void;
}) {
  const viewport = useRef<HTMLDivElement>(null);
  const following = useRef(true);
  const [away, setAway] = useState(false);
  useLayoutEffect(() => {
    const el = viewport.current!;
    const observer = new ResizeObserver(() => {
      if (following.current) el.scrollTop = el.scrollHeight;
    });
    observer.observe(el);
    observer.observe(el.firstElementChild!);
    return () => observer.disconnect();
  }, []);
  const empty = !messages.length && !streaming;
  return (
    <div className="thread">
      <div
        className="scroll"
        ref={viewport}
        role="region"
        aria-label="Conversation"
        tabIndex={0}
        onScroll={(e) => {
          const el = e.currentTarget;
          following.current =
            el.scrollHeight - el.scrollTop - el.clientHeight < 70;
          setAway(!following.current);
        }}
      >
        <div className={"column " + (empty ? "welcome" : "turns")}>
          {empty ? (
            <>
              <Core />
              <h2>Explore {repo.name}</h2>
              <p>Ask a question or start with a suggestion.</p>
              <div className="prompts">
                {suggestions.map((q) => (
                  <button key={q} onClick={() => onSuggest(q)}>
                    {q}
                    <ArrowUpRight />
                  </button>
                ))}
              </div>
            </>
          ) : (
            <History repo={repo} messages={messages} />
          )}
          {streaming && (
            <article className="answer">
              <div className="author" role="status">
                <DevPilotIcon className="thinking" />
                Generating…
              </div>
              {streamText && <Markdown content={streamText} isStreaming />}
            </article>
          )}
        </div>
      </div>
      {away && (
        <button
          className="btn jump"
          onClick={() => {
            following.current = true;
            viewport.current!.scrollTop = viewport.current!.scrollHeight;
            setAway(false);
          }}
        >
          <ArrowDown />
          Latest
        </button>
      )}
    </div>
  );
}
