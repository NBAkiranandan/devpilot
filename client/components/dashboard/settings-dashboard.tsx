"use client";
import { useTheme } from "next-themes";
import { useState } from "react";
import {
  UserRound,
  Palette,
  BookMarked,
  ShieldCheck,
  ArrowUpRight,
  Check,
  Monitor,
  Sun,
  Moon,
  LogOut,
  Info,
} from "lucide-react";
import Link from "next/link";
import { Identity } from "@/components/layout/app-shell";
import { Picker } from "@/components/ui/workspace-controls";
import { useLogout } from "@/hooks/use-auth";
import { useRepos } from "@/hooks/use-repos";
import { Sync } from "./repo-dashboard";
import { DevPilotIcon } from "@/components/icons/devpilot-icon";
import "./settings.css";
const tabs = [
  ["Account", UserRound],
  ["Appearance", Palette],
  ["Repositories", BookMarked],
  ["Session & security", ShieldCheck],
  ["About DevPilot", Info],
] as const;
const themes = [
  ["light", Sun],
  ["dark", Moon],
  ["system", Monitor],
] as const;
function RepoSettings() {
  const query = useRepos();
  return (
    <>
      <h2>Repository management</h2>
      <div className="setting">
        <div>
          <h3>GitHub synchronization</h3>
          <p>
            {query.data
              ? query.data.length + " connected repositories"
              : query.isError
                ? "Could not load repositories"
                : "Connecting to GitHub…"}
          </p>
        </div>
        <Sync busy={query.isLoading} />
      </div>
      <div className="setting">
        <div>
          <h3>Incremental indexing</h3>
          <p>
            Re-index after a push to refresh changed files on the default
            branch. Syncing the repository list alone does not update the index.
          </p>
        </div>
        <Link className="btn" href="/dashboard">
          Manage repositories
        </Link>
      </div>
    </>
  );
}
export function SettingsDashboard() {
  const [tab, set] = useState<string>("Account"),
    { theme, setTheme } = useTheme(),
    logout = useLogout();
  return (
    <>
      <div className="section-heading">
        <div>
          <h1>Settings</h1>
          <p>Manage your GitHub connection and workspace preferences.</p>
        </div>
      </div>
      <div className="settings">
        <nav aria-label="Settings sections">
          {tabs.map(([name, Icon]) => (
            <button
              key={name}
              aria-pressed={tab === name}
              onClick={() => set(name)}
            >
              <Icon />
              {name}
            </button>
          ))}
        </nav>
        <Picker
          label="Settings section"
          options={Object.fromEntries(tabs.map(([name]) => [name, name]))}
          value={tab}
          change={set}
        />
        <section className="arrive" key={tab}>
          {tab === "Account" && (
            <>
              <h2>GitHub account</h2>
              <div className="setting">
                <div className="person">
                  <Identity />
                </div>
                <a
                  className="btn"
                  href="https://github.com/settings/applications"
                  target="_blank"
                  rel="noreferrer"
                >
                  Manage on GitHub <ArrowUpRight />
                </a>
              </div>
              <div className="setting">
                <div>
                  <h3>Connection status</h3>
                  <p>
                    You signed in with GitHub OAuth. Manage repository
                    permissions in your GitHub account.
                  </p>
                </div>
                <span className="row">
                  <Check />
                  Connected
                </span>
              </div>
            </>
          )}
          {tab === "Appearance" && (
            <>
              <h2>Appearance</h2>
              <p>
                Choose a theme for this browser. System follows your device.
              </p>
              <div className="themes">
                {themes.map(([name, Icon]) => (
                  <button
                    key={name}
                    aria-pressed={theme === name}
                    onClick={() => setTheme(name)}
                  >
                    <span className={"mini " + name + "-sample"}>
                      <span>
                        <DevPilotIcon />
                        <i />
                        <i />
                        <i />
                      </span>
                      <span>
                        <i />
                        <i />
                        <i />
                        <i />
                      </span>
                    </span>
                    <span className="row">
                      <Icon />
                      {name}
                      {theme === name && <Check />}
                    </span>
                  </button>
                ))}
              </div>
              <small role="status">Saved preference · {theme}</small>
            </>
          )}
          {tab === "Repositories" && <RepoSettings />}
          {tab === "Session & security" && (
            <>
              <h2>Session & security</h2>
              <div className="setting">
                <div>
                  <h3>Active session</h3>
                  <p>
                    DevPilot uses your GitHub sign-in to access this workspace.
                  </p>
                </div>
              </div>
              <div className="setting">
                <div>
                  <h3>Sign out of DevPilot</h3>
                  <p>
                    Ends this browser session. Your conversations and indexes
                    stay saved.
                  </p>
                </div>
                <button
                  className="btn failure"
                  disabled={logout.isPending}
                  onClick={() => logout.mutate()}
                >
                  <LogOut />
                  Sign out
                </button>
              </div>
            </>
          )}
          {tab === "About DevPilot" && (
            <>
              <h2>DevPilot Intelligence</h2>
              <div className="setting">
                <div>
                  <h3>How answers work</h3>
                  <p>
                    DevPilot retrieves relevant chunks of indexed code for each
                    question. An answer may only cover part of the repository.
                    Open its citations to verify the details on GitHub.
                  </p>
                </div>
              </div>
              <Link className="quiet" href="/#workflow">
                Explore the workflow <ArrowUpRight />
              </Link>
            </>
          )}
        </section>
      </div>
    </>
  );
}
