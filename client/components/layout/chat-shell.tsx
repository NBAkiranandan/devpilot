"use client";

import Link from "next/link";
import { useState } from "react";
import { LogOut, Settings, ChevronLeft, Menu, BookOpen, Database, Users } from "lucide-react";

import { DevPilotIcon } from "@/components/icons/devpilot-icon";
import { ModeToggle } from "@/components/ui/mode-toggle";
import { useCurrentUser, useLogout } from "@/hooks/use-auth";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

interface ChatShellProps {
  children: React.ReactNode;
  title?: string;
  description?: string;
  actions?: React.ReactNode;
  leftPanel?: React.ReactNode;
  rightPanel?: React.ReactNode;
}

export function ChatShell({
  children,
  title,
  description,
  actions,
  leftPanel,
  rightPanel,
}: ChatShellProps) {
  const { data: user } = useCurrentUser();
  const logout = useLogout();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [rightPanelOpen, setRightPanelOpen] = useState(false);

  return (
    <div className="flex h-[calc(100vh)] overflow-hidden">
      {/* Mobile Menu Button */}
      <div className="fixed top-4 left-4 z-50 md:hidden">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          aria-label="Toggle sidebar"
        >
          <Menu className="size-5" />
        </Button>
      </div>

      {/* Left Sidebar Overlay (Mobile) */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Left Sidebar */}
      <aside
        className={cn(
          "fixed top-0 left-0 z-50 h-[calc(100vh)] w-[280px] flex-col border-r bg-background/95 transition-transform duration-300 ease-in-out md:relative md:z-auto md:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {leftPanel}
      </aside>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col overflow-hidden md:flex-row">
        <main className="flex flex-1 flex-col overflow-hidden">
          {/* Top Header */}
          <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center gap-2 border-b bg-background/80 px-4 md:px-6 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="flex min-w-0 flex-1 items-center justify-between gap-3">
              <div className="min-w-0">
                {title && (
                  <h1 className="truncate font-heading text-lg font-semibold text-foreground">
                    {title}
                  </h1>
                )}
                {description && (
                  <p className="truncate text-sm text-muted-foreground">
                    {description}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2">
                {actions}
                <ModeToggle />
              </div>
            </div>
          </header>

          {/* Content */}
          <div className="flex flex-1 min-h-0 overflow-hidden">
            {children}
          </div>
        </main>

        {/* Right Panel */}
        {rightPanel && (
          <aside
            className={cn(
              "fixed top-16 right-0 z-50 h-[calc(100vh-4rem)] w-[320px] border-l bg-background/95 transition-transform duration-300 ease-in-out md:relative md:top-0 md:z-auto md:h-[calc(100vh-4rem)] md:w-[320px] md:translate-x-0",
              rightPanelOpen ? "translate-x-0" : "translate-x-full"
            )}
          >
            {rightPanel}
          </aside>
        )}
      </div>
    </div>
  );
}

export function ChatSidebarHeader({
  repo,
}: {
  repo: { fullName: string; indexStatus: string; isPrivate?: boolean };
}) {
  return (
    <div className="flex-0 shrink-0 space-y-3 p-4 md:p-5">
      <div className="space-y-1">
        <p className="truncate text-sm font-medium text-foreground">{repo.fullName}</p>
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={cn(
              "rounded-full border px-2 py-0.5 text-xs",
              repo.indexStatus === "READY"
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-500"
                : repo.indexStatus === "INDEXING"
                  ? "border-amber-500/30 bg-amber-500/10 text-amber-500"
                  : "border-red-500/30 bg-red-500/10 text-red-500"
            )}
          >
            {repo.indexStatus === "READY"
              ? "Ready"
              : repo.indexStatus === "INDEXING"
                ? "Indexing"
                : repo.indexStatus === "FAILED"
                  ? "Failed"
                  : "Pending"}
          </span>
          {repo.isPrivate && (
            <span className="text-xs text-muted-foreground">Private</span>
          )}
        </div>
      </div>

      <div className="flex gap-2">
        <Button size="sm" className="flex-1" variant="outline">
          <span>New Chat</span>
        </Button>
      </div>
    </div>
  );
}

export function ChatSidebarNav() {
  return (
    <div className="flex-0 shrink-0 space-y-1 px-4 py-2">
      <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
        Navigation
      </div>
      <nav className="flex flex-col gap-1">
        <Link href="#" className="flex items-center gap-3 rounded-lg w-full px-3 py-2 text-sm transition-colors hover:bg-muted/50">
          <BookOpen className="size-4 text-muted-foreground" />
          <span>Current Chat</span>
        </Link>
        <Link href="#" className="flex items-center gap-3 rounded-lg w-full px-3 py-2 text-sm transition-colors hover:bg-muted/50">
          <Database className="size-4 text-muted-foreground" />
          <span>Files</span>
        </Link>
        <Link href="#" className="flex items-center gap-3 rounded-lg w-full px-3 py-2 text-sm transition-colors hover:bg-muted/50">
          <Users className="size-4 text-muted-foreground" />
          <span>Team</span>
        </Link>
      </nav>
    </div>
  );
}

export function ChatSidebarFooter() {
  return (
    <div className="flex-0 shrink-0 px-4 py-3 border-t">
      <Link
        href="/dashboard/settings"
        className="flex items-center gap-3 rounded-lg w-full px-3 py-2 text-sm transition-colors hover:bg-muted/50"
      >
        <Settings className="size-4" />
        <span>Settings</span>
      </Link>
    </div>
  );
}