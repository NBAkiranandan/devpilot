"use client";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { BrandMark, Core } from "@/components/icons/devpilot-icon";
import { GitHubIcon } from "@/components/icons/github-icon";
import { ModeToggle } from "@/components/ui/mode-toggle";
import { getGithubLoginUrl } from "@/lib/api";
import { useCurrentUser } from "@/hooks/use-auth";
import { RepositoryMap } from "@/components/showcase";
import Loading from "../loading";
import "../home.css";
function Login() {
  const params = useSearchParams(),
    router = useRouter();
  const next = params.get("next") || "/dashboard";
  const { data: user, isLoading } = useCurrentUser();
  const [leaving, setLeaving] = useState(false);
  useEffect(() => {
    if (user)
      router.replace(
        /^\/(dashboard|chat)(\/|\?|$)/.test(next) ? next : "/dashboard",
      );
  }, [user, next, router]);
  useEffect(() => {
    const reset = () => setLeaving(false);
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);
  return (
    <main className="auth">
      <nav className="wrap">
        <Link href="/">
          <BrandMark />
        </Link>
        <ModeToggle />
      </nav>
      <section className="auth-body wrap">
        <div className="arrive">
          <Core />
          <span className="tag">Repository intelligence</span>
          <h1>Open your workspace</h1>
          <p>
            Connect GitHub to explore your repositories and continue your
            conversations.
          </p>
          {params.has("error") && (
            <p className="failure" role="alert">
              {params.get("error") === "session"
                ? "Your session ended. Sign in again to continue."
                : "Sign-in failed. Try connecting GitHub again."}
            </p>
          )}
          <a
            className="btn primary"
            href={getGithubLoginUrl()}
            onClick={() => setLeaving(true)}
          >
            <GitHubIcon width={20} />
            {leaving
              ? "Opening GitHub…"
              : isLoading || user
                ? "Checking session…"
                : "Continue with GitHub"}
          </a>
          <small>You’ll continue to GitHub to authorize access.</small>
        </div>
        <RepositoryMap />
      </section>
    </main>
  );
}
export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <Login />
    </Suspense>
  );
}
