import QueryProvider from "@/components/providers/query-provider";
import { RequireAuth } from "@/components/providers/require-auth";
import { AppShell } from "@/components/layout/app-shell";
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <QueryProvider>
      <RequireAuth>
        <AppShell>{children}</AppShell>
      </RequireAuth>
    </QueryProvider>
  );
}
