"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useCurrentUser, setAuthCookie } from "@/hooks/use-auth";
import { ApiError } from "@/lib/api";
import Loading from "@/app/loading";
import { Toaster } from "@/components/ui/toast";
export function RequireAuth({ children }: { children: React.ReactNode }) {
  const { data: user, error, refetch, isLoading } = useCurrentUser(),
    router = useRouter();
  const [expired, setExpired] = useState(false);
  const denied = error instanceof ApiError && error.status === 401;
  useEffect(() => {
    function expire() {
      setAuthCookie(false);
      setExpired(true);
    }
    window.addEventListener("devpilot:expired", expire);
    return () => window.removeEventListener("devpilot:expired", expire);
  }, []);
  useEffect(() => {
    if (expired || denied || (!isLoading && !user && !error))
      router.replace(expired || denied ? "/login?error=session" : "/login");
  }, [expired, denied, user, isLoading, error, router]);
  if (expired || denied) return <Loading />;
  if (error && !user)
    return (
      <main className="center">
        <h1>Can’t reach DevPilot</h1>
        <button className="btn" onClick={() => refetch()}>
          Retry connection
        </button>
      </main>
    );
  return user ? <Toaster>{children}</Toaster> : <Loading />;
}
