"use client";

import { ExternalLink, Copy, Check } from "lucide-react";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import type { Citation, Repository } from "@/lib/api";
import { cn } from "@/lib/utils";

export function citationHref(repo: Repository, citation: Citation) {
  const line =
    citation.startLine != null
      ? `#L${citation.startLine}${
          citation.endLine && citation.endLine !== citation.startLine
            ? `-L${citation.endLine}`
            : ""
        }`
      : "";
  return `https://github.com/${repo.fullName}/blob/${repo.defaultBranch}/${citation.filePath}${line}`;
}

export function CitationChips({
  repo,
  citations,
}: {
  repo: Repository;
  citations: Citation[];
}) {
  const [copied, setCopied] = useState(false);

  if (!citations.length) return null;

  const copyAll = async () => {
    const links = citations.map(c => citationHref(repo, c)).join("\n");
    await navigator.clipboard.writeText(links);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-3 pt-2">
      <div className="flex flex-wrap gap-2">
        {citations.map((citation, index) => (
          <Badge
            key={`${citation.filePath}-${index}`}
            variant="outline"
            className="max-w-full gap-2 font-normal text-xs hover:bg-muted transition-colors"
            render={
              <a
                href={citationHref(repo, citation)}
                target="_blank"
                rel="noreferrer noreferrer"
                className="flex items-center gap-2"
              />
            }
          >
            <span className="truncate max-w-[180px] sm:max-w-[200px] block">
              {citation.filePath}
              {citation.startLine != null ? `:${citation.startLine}${citation.endLine && citation.endLine !== citation.startLine ? `-${citation.endLine}` : ''}` : ''}
            </span>
            <ExternalLink className="size-3 opacity-60" />
          </Badge>
        ))}
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={copyAll}
          className="text-xs text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1"
        >
          {copied ? (
            <Check className="size-3" />
          ) : (
            <Copy className="size-3" />
          )}
          {copied ? "Copied!" : "Copy all links"}
        </button>
      </div>
    </div>
  );
}