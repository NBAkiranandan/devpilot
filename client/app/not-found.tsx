import Link from "next/link";
import { Core } from "@/components/icons/devpilot-icon";
export default function Missing() {
  return (
    <main className="center">
      <Core />
      <h1>Page not found</h1>
      <Link className="btn" href="/">
        Return to DevPilot
      </Link>
    </main>
  );
}
