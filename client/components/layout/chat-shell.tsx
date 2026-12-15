"use client";
import { useState } from "react";
import { useIsMobile } from "@/hooks/use-mobile";
import Link from "next/link";
import { PanelLeft, ArrowLeft, X } from "lucide-react";
import { ModeToggle } from "@/components/ui/mode-toggle";
import { BrandMark } from "@/components/icons/devpilot-icon";
import "./chat.css";
export function ChatShell({
  children,
  title,
  panel,
}: {
  children: React.ReactNode;
  title: string;
  panel?: (close: () => void) => React.ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const mobile = useIsMobile(800);
  const drawer = () =>
    document.querySelector<HTMLDialogElement>(".chat-shell dialog");
  const close = () => drawer()?.close();
  const sidebar = (
    <>
      <div className="rail-head">
        <Link href="/dashboard">
          <BrandMark />
        </Link>
        <button
          className="tool"
          aria-label="Close conversations"
          onClick={() => (mobile ? close() : setCollapsed(true))}
        >
          {mobile ? <X /> : <PanelLeft />}
        </button>
      </div>
      {panel?.(close)}
    </>
  );
  return (
    <div className="chat-shell">
      {panel &&
        (mobile ? (
          <dialog
            aria-label="Conversations"

            onClick={(e) => {
              if (e.target === e.currentTarget) close();
            }}
          >
            <div className="rail">{sidebar}</div>
          </dialog>
        ) : (
          <aside inert={collapsed} className={collapsed ? "folded" : ""}>
            <div className="rail">{sidebar}</div>
          </aside>
        ))}
      <main>
        <header>
          {panel && (mobile || collapsed) && (
            <button
              className="tool"
              aria-label="Open conversations"
              onClick={() =>
                mobile ? drawer()?.showModal() : setCollapsed(false)
              }
            >
              <PanelLeft />
            </button>
          )}
          <Link
            href="/dashboard"
            className="tool"
            title="Repositories"
            aria-label="Back to repositories"
          >
            <ArrowLeft />
          </Link>
          <h1 title={title}>{title}</h1>
          <ModeToggle />
        </header>
        {children}
      </main>
    </div>
  );
}
