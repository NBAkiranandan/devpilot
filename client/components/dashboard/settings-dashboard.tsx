"use client";
import { useTheme } from "next-themes";
import { useCurrentUser, useLogout } from "@/hooks/use-auth";
import { Monitor, Sun, Moon, LogOut, ArrowUpRight } from "lucide-react";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
const options = [
  ["light", Sun],
  ["dark", Moon],
  ["system", Monitor],
] as const;
export function SettingsDashboard() {
  const { data: user } = useCurrentUser(),
    logout = useLogout(),
    { theme, setTheme } = useTheme();
  return (
    <div className="settings">
      <h1>Settings</h1>
      <section>
        <h2>GitHub account</h2>
        <div className="row">
          <Avatar>
            <AvatarImage src={user?.avatarUrl ?? undefined} alt="" />
            <AvatarFallback>{user?.githubUsername.slice(0, 2)}</AvatarFallback>
          </Avatar>
          <div>
            <strong>{user?.displayName}</strong>
            <p>@{user?.githubUsername}</p>
          </div>
        </div>
        <a
          className="btn"
          href="https://github.com/settings/applications"
          target="_blank"
          rel="noreferrer"
        >
          Manage on GitHub <ArrowUpRight />
        </a>
      </section>
      <section>
        <h2>Appearance</h2>
        <p>Choose a theme for this browser.</p>
        <div className="row">
          {options.map(([name, Icon]) => (
            <button
              key={name}
              className="btn capitalize"
              aria-pressed={theme === name}
              onClick={() => setTheme(name)}
            >
              <Icon />
              {name}
            </button>
          ))}
        </div>
      </section>
      <section>
        <h2>Session</h2>
        <button
          className="btn failure"
          disabled={logout.isPending}
          onClick={() => logout.mutate()}
        >
          <LogOut />
          Sign out
        </button>
      </section>
    </div>
  );
}
