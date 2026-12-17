"use client";
import { useState } from "react";
import { FileCode2, ExternalLink, ChevronDown } from "lucide-react";
import type { Citation, Repository } from "@/lib/api";
import { CopyButton } from "./copy-button";
export function citationHref(repo: Repository, citation: Citation) {
  const line =
    citation.startLine != null
      ? `#L${citation.startLine}${
          citation.endLine && citation.endLine !== citation.startLine
            ? `-L${citation.endLine}`
            : ""
        }`
      : "";
  return `https://github.com/${repo.fullName}/blob/${repo.defaultBranch.split("/").map(encodeURIComponent).join("/")}/${citation.filePath.split("/").map(encodeURIComponent).join("/")}${line}`;
}

export function CitationChips({
  repo,
  citations,
}: {
  repo: Repository;
  citations: Citation[];
}) {
  const [all, setAll] = useState(false);
  if (!citations.length) return <small>No source references returned</small>;
  return (
    <section className="sources" aria-label="Sources">
      <div className="source-head">
        Retrieved sources · {citations.length} · Partial context
        <CopyButton
          label="Copy all links"
          text={citations.map((c) => citationHref(repo, c)).join("\n")}
        />
      </div>
      {(all ? citations : citations.slice(0, 2)).map((c, i) => (
        <a
          key={i}
          href={citationHref(repo, c)}
          target="_blank"
          rel="noreferrer"
          title={c.filePath}
        >
          <FileCode2 />
          <span>
            <strong>{c.filePath.split("/").pop()}</strong>
            <small>{c.filePath}</small>
          </span>
          {c.startLine != null && (
            <code>
              L{c.startLine}
              {c.endLine != null && c.endLine !== c.startLine
                ? "–" + c.endLine
                : ""}
            </code>
          )}
          <ExternalLink />
        </a>
      ))}
      {citations.length > 2 && (
        <button
          className="quiet"
          aria-expanded={all}
          onClick={() => setAll(!all)}
        >
          <ChevronDown />
          {all
            ? "Show fewer"
            : citations.length -
              2 +
              " more source" +
              (citations.length > 3 ? "s" : "")}
        </button>
      )}
    </section>
  );
}
