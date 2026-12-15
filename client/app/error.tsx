"use client";
import { Core } from "@/components/icons/devpilot-icon";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="center" role="alert">
      <Core />
      <h1>Unable to load this page</h1>
      <button className="btn" onClick={reset}>
        Try again
      </button>
    </main>
  );
}
