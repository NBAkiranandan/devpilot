"use client";
import { useState, type ReactNode } from "react";
import {
  BookMarked,
  PanelLeft,
  GitBranch,
  ExternalLink,
  History,
  SquarePen,
} from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { Drawer } from "@/components/ui/workspace-controls";
import { IndexStatusBadge } from "@/components/dashboard/repo-status";
import { AppShell, MobileNav } from "./app-shell";
import type { Repository } from "@/lib/api";
import "../dashboard/repositories.css";
import "./chat.css";
export function ChatShell({
  children,
  repo,
  panel,
  newChat,
}: {
  children: ReactNode;
  repo?: Repository;
  panel?: (close: () => void) => ReactNode;
  newChat?: () => void;
}) {
  const [folded, fold] = useState(false),
    mobile = useIsMobile(760),
    drawer = useIsMobile(960);
  const heading = (
    <div className="rail-head">
      <History />
      Conversations
      {!drawer && (
        <button
          className="tool"
          title="Collapse history"
          aria-label="Collapse history"
          onClick={() => fold(true)}
        >
          <PanelLeft />
        </button>
      )}
    </div>
  );
  return (
    <AppShell chat>
      <div className="chat-shell">
        {panel && !drawer && (
          <aside inert={folded} className={folded ? "folded" : ""}>
            <div className="rail">
              {heading}
              {panel(() => {})}
            </div>
          </aside>
        )}
        <main>
          <header>
            {mobile && <MobileNav />}
            {panel &&
              (drawer ? (
                <Drawer label="Open conversations" icon={<History />}>
                  {(close) => (
                    <div className="rail">
                      {heading}
                      {panel(close)}
                    </div>
                  )}
                </Drawer>
              ) : (
                folded && (
                  <button
                    className="tool"
                    title="Open conversations"
                    aria-label="Open conversations"
                    onClick={() => fold(false)}
                  >
                    <PanelLeft />
                  </button>
                )
              ))}
            {repo && (
              <>
                <BookMarked />
                <h1 title={repo.fullName}>
                  <span>{repo.owner} / </span>
                  {repo.name}
                </h1>
                <span className="branch">
                  <GitBranch />
                  <span className="truncate">{repo.defaultBranch}</span>
                </span>
                <IndexStatusBadge status={repo.indexStatus} />
                {repo.htmlUrl && (
                  <a
                    className="tool"
                    title="View on GitHub"
                    aria-label="View on GitHub"
                    href={repo.htmlUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <ExternalLink />
                  </a>
                )}
                {(drawer || folded) && newChat && (
                  <button
                    className="tool"
                    title="New conversation"
                    aria-label="New conversation"
                    onClick={newChat}
                  >
                    <SquarePen />
                  </button>
                )}
              </>
            )}
          </header>
          {children}
        </main>
      </div>
    </AppShell>
  );
}
