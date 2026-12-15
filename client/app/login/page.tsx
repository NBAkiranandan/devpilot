"use client";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { BrandMark, Core } from "@/components/icons/devpilot-icon";
import { GitHubIcon } from "@/components/icons/github-icon";
import { ModeToggle } from "@/components/ui/mode-toggle";
import { getGithubLoginUrl } from "@/lib/api";
import { useCurrentUser } from "@/hooks/use-auth";
import Loading from "../loading";
import "../home.css";
function Login() {
  const params = useSearchParams(),
    router = useRouter();
  const next = params.get("next") || "/dashboard";
  const { data: user, isLoading } = useCurrentUser();
  const [leaving, setLeaving] = useState(false);
  useEffect(() => {
    if (user) router.replace(next.startsWith("/") ? next : "/dashboard");
  }, [user, next, router]);
  useEffect(() => {
    const reset = () => setLeaving(false);
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);
  return (
    <main className="auth center">
      <nav className="wrap">
        <Link href="/">
          <BrandMark />
        </Link>
        <ModeToggle />
      </nav>
      <div className="arrive">
        <Core />
        <h1>Sign in to DevPilot</h1>
        <p>
          Connect GitHub to explore your repositories and continue your
          conversations.
        </p>
        {params.has("error") && (
          <p className="failure" role="alert">
            Sign-in failed. Try connecting GitHub again.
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
        <small>GitHub OAuth · Public and private repositories</small>
      </div>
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
