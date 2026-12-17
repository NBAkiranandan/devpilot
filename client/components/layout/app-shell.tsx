"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  Menu,
  LogOut,
  ChevronsUpDown,
  PanelLeft,
  PanelLeftOpen,
  Settings2,
  ChevronRight,
} from "lucide-react";
import { BrandMark, DevPilotIcon } from "@/components/icons/devpilot-icon";
import { GitHubIcon } from "@/components/icons/github-icon";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Action, Actions, Drawer } from "@/components/ui/workspace-controls";
import { ModeToggle } from "@/components/ui/mode-toggle";
import { navigation } from "@/lib/dashboard-nav";
import { useCurrentUser, useLogout } from "@/hooks/use-auth";
import { useIsMobile } from "@/hooks/use-mobile";
import "./workspace.css";
export function Identity() {
  const { data: user } = useCurrentUser();
  return (
    <>
      <Avatar>
        <AvatarImage src={user?.avatarUrl ?? undefined} alt="" />
        <AvatarFallback>
          {user?.githubUsername.slice(0, 2).toUpperCase()}
        </AvatarFallback>
      </Avatar>
      <span className="identity">
        <strong>{user?.displayName || user?.githubUsername}</strong>
        <small>@{user?.githubUsername}</small>
      </span>
    </>
  );
}
function Rail({
  compact,
  toggle,
  close,
}: {
  compact?: boolean;
  toggle?: () => void;
  close?: () => void;
}) {
  const path = usePathname(),
    logout = useLogout();
  return (
    <div className="global" data-compact={compact || undefined}>
      <div className="mast">
        <Link
          href="/dashboard/overview"
          title="DevPilot"
          onClick={close}
          aria-label="DevPilot overview"
        >
          {compact ? <DevPilotIcon width={32} /> : <BrandMark />}
        </Link>
        {toggle && !compact && (
          <button
            className="tool"
            onClick={toggle}
            title="Collapse navigation"
            aria-label="Collapse navigation"
          >
            <PanelLeft />
          </button>
        )}
      </div>
      {compact && (
        <button
          className="tool"
          aria-label="Expand navigation"
          title="Expand navigation"
          onClick={toggle}
        >
          <PanelLeftOpen />
        </button>
      )}
      <nav aria-label="Workspace">
        {navigation.map(({ title, href, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            title={title}
            aria-label={title}
            onClick={close}
            aria-current={
              path === href ||
              (path.startsWith("/chat/") && title === "Conversations")
                ? "page"
                : undefined
            }
          >
            <Icon />
            {!compact && title}
          </Link>
        ))}
      </nav>
      <div className="theme-row">
        {!compact && "Theme"}
        <ModeToggle />
      </div>
      <Actions
        label="Account menu"
        trigger={
          <>
            <Identity />
            {!compact && <ChevronsUpDown />}
          </>
        }
      >
        <Action render={<Link href="/dashboard/settings" />} onClick={close}>
          <Settings2 />
          Account settings
        </Action>
        <Action disabled={logout.isPending} onClick={() => logout.mutate()}>
          <LogOut />
          Sign out
        </Action>
      </Actions>
    </div>
  );
}
export function MobileNav() {
  return (
    <Drawer label="Open navigation" icon={<Menu />}>
      {(close) => <Rail close={close} />}
    </Drawer>
  );
}
export function AppShell({
  children,
  chat = false,
}: {
  children: ReactNode;
  chat?: boolean;
}) {
  const path = usePathname(),
    mobile = useIsMobile(760),
    narrow = useIsMobile(1100);
  const [override, set] = useState<boolean>();
  const compact = override ?? (chat || narrow);
  return (
    <div className="workspace">
      {!mobile && <Rail compact={compact} toggle={() => set(!compact)} />}
      {chat ? (
        children
      ) : (
        <div className="desk">
          <header className="bar">
            {mobile && <MobileNav />}
            <span>Workspace</span>
            <ChevronRight />
            {navigation.find((item) => item.href === path)?.title}
            <small className="row">
              <GitHubIcon width={16} />
              GitHub connected
            </small>
          </header>
          <main key={path} className="arrive">
            {children}
          </main>
        </div>
      )}
    </div>
  );
}
