"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandMark } from "@/components/icons/devpilot-icon";
import { ModeToggle } from "@/components/ui/mode-toggle";
import { dashboardNavGroups } from "@/lib/dashboard-nav";
import { useCurrentUser, useLogout } from "@/hooks/use-auth";
import { LogOut } from "lucide-react";
import "./workspace.css";
export function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname(),
    { data: user } = useCurrentUser(),
    logout = useLogout();
  return (
    <div className="workspace">
      <header>
        <div className="bar">
          <Link href="/dashboard">
            <BrandMark />
          </Link>
          <nav>
            {dashboardNavGroups
              .flatMap((group) => group.items)
              .map(({ href, title, icon: Icon }) => (
                <Link
                  key={href}
                  aria-current={path === href ? "page" : undefined}
                  href={href}
                >
                  <Icon />
                  {title}
                </Link>
              ))}
          </nav>
          <div className="row">
            <ModeToggle />
            <Link
              className="account"
              href="/dashboard/settings"
              aria-label="Account settings"
            >
              {user?.githubUsername.slice(0, 2).toUpperCase()}
            </Link>
            <button
              className="tool"
              aria-label="Sign out"
              title="Sign out"
              disabled={logout.isPending}
              onClick={() => logout.mutate()}
            >
              <LogOut />
            </button>
          </div>
        </div>
      </header>
      <main className="arrive">{children}</main>
    </div>
  );
}
