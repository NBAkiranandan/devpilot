"use client";

import { CitationChips } from "./citation-chips";
import type { Repository, Citation } from "@/lib/api";
import { code } from "@streamdown/code";
import { Streamdown } from "streamdown";

import { cn } from "@/lib/utils";

import "./chat-markdown.css";
import "streamdown/styles.css";

const streamdownPlugins = { code };

export function ChatMarkdown({
  content,
  isStreaming = false,
  className,
  repo,
  citations,
}: {
  content: string;
  isStreaming?: boolean;
  className?: string;
  repo?: Repository;
  citations?: Citation[];
}) {
  return (
    <>
      <Streamdown
        className={cn("chat-markdown max-w-none", className)}
        mode={isStreaming ? "streaming" : "static"}
        controls={{ code: { copy: true } }}
        plugins={isStreaming ? undefined : streamdownPlugins}
        shikiTheme={["github-light", "github-dark"]}
        isAnimating={isStreaming}
      >
        {content}
      </Streamdown>
      {repo && citations && <CitationChips repo={repo} citations={citations} />}
    </>
  );
}
