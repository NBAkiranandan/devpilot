"use client";

import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  FolderGit2,
  LoaderCircle,
  MessageSquareCode,
} from "lucide-react";

import { RepoCard } from "@/components/dashboard/repo-card";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useRepos } from "@/hooks/use-repos";
import { cn } from "@/lib/utils";

function StatCard({
  label,
  value,
  hint,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon: typeof FolderGit2;
}) {
  return (
    <Card size="sm" variant="bordered" className="group">
      <CardHeader className="pb-0">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 space-y-1">
            <CardDescription className="text-muted-foreground">{label}</CardDescription>
            <CardTitle className="mt-0 text-2xl font-semibold text-foreground">
              {value}
            </CardTitle>
            {hint && (
              <p className="text-xs text-muted-foreground">{hint}</p>
            )}
          </div>
          <div className="rounded-xl bg-primary/10 p-2 text-primary shadow-sm">
            <Icon className="size-5" />
          </div>
        </div>
      </CardHeader>
    </Card>
  );
}

export function OverviewDashboard() {
  const reposQuery = useRepos();
  const repos = reposQuery.data ?? [];

  const readyCount = repos.filter((repo) => repo.indexStatus === "READY").length;
  const indexingCount = repos.filter(
    (repo) => repo.indexStatus === "INDEXING"
  ).length;
  const failedCount = repos.filter((repo) => repo.indexStatus === "FAILED").length;
  const pendingCount = repos.filter((repo) => repo.indexStatus === "PENDING").length;
  const totalChunks = repos.reduce((sum, repo) => sum + repo.chunkCount, 0);

  const recentRepos = [...repos]
    .sort((a, b) => {
      const aTime = a.indexedAt ? new Date(a.indexedAt).getTime() : 0;
      const bTime = b.indexedAt ? new Date(b.indexedAt).getTime() : 0;
      return bTime - aTime;
    })
    .slice(0, 3);

  return (
    <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
      {/* Welcome Section */}
      <section className="rounded-2xl border border-border/50 bg-card/50 p-6 md:p-8">
        <div className="space-y-3">
          <h2 className="font-heading text-2xl font-semibold tracking-tight text-foreground">
            Welcome to DevPilot
          </h2>
          <p className="text-muted-foreground">
            Connect your GitHub repositories, index your codebase, and chat with your code using AI-powered answers with citations.
          </p>
        </div>
        <div className="mt-6">
          <Link
            href="/dashboard"
            className={cn(
              buttonVariants({ variant: "link", size: "lg" }),
              "rounded-xl px-6 py-3"
            )}
          >
            <FolderGit2 className="mr-2 size-4" />
            Connect a repository
          </Link>
        </div>
      </section>

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {reposQuery.isLoading ? (
          Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-28 rounded-2xl" />
          ))
        ) : (
          <>
            <StatCard
              label="Repositories"
              value={repos.length}
              hint="Connected from GitHub"
              icon={FolderGit2}
            />
            <StatCard
              label="Ready to chat"
              value={readyCount}
              hint={`${indexingCount} currently indexing`}
              icon={CheckCircle2}
            />
            <StatCard
              label="Indexed chunks"
              value={totalChunks.toLocaleString()}
              hint="Searchable code segments"
              icon={MessageSquareCode}
            />
            <StatCard
              label="Index status"
              value={failedCount}
              hint={failedCount > 0 ? "Review failed indexing jobs" : "All repos healthy"}
              icon={failedCount > 0 ? AlertCircle : LoaderCircle}
            />
          </>
        )}
      </div>

      {/* Recent Repositories */}
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-lg font-semibold text-foreground">
              Recent repositories
            </h2>
            <p className="text-sm text-muted-foreground">
              Jump back into a repo you have indexed recently.
            </p>
          </div>
          <Link
            href="/dashboard"
            className="text-sm font-medium text-primary hover:underline transition-colors"
          >
            View all
          </Link>
        </div>

        {reposQuery.isLoading ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
            {Array.from({ length: 2 }).map((__, index) => (
              <Skeleton key={index} className="h-44 rounded-2xl" />
            ))}
          </div>
        ) : recentRepos.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
            {recentRepos.map((repo) => (
              <RepoCard key={repo.id} repo={repo} />
            ))}
          </div>
        ) : (
          <Card variant="bordered" className="border-dashed">
            <CardHeader>
              <CardTitle>No repositories yet</CardTitle>
              <CardDescription>
                Connect your GitHub repositories to start chatting with your code.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link
                href="/dashboard"
                className="text-sm font-medium text-primary hover:underline"
              >
                Go to repositories
              </Link>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Workspace Status */}
      <div className="space-y-4">
        <div>
          <h2 className="font-heading text-lg font-semibold text-foreground">
            Workspace status
          </h2>
          <p className="text-sm text-muted-foreground">
            A quick snapshot of indexing across your connected repos.
          </p>
        </div>

        <Card variant="bordered">
          <CardContent className="space-y-3 pt-6">
            {reposQuery.isLoading ? (
              Array.from({ length: 4 }).map((__, index) => (
                <Skeleton key={index} className="h-8 rounded-lg" />
              ))
            ) : (
              <>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm text-muted-foreground">Ready</span>
                  <Badge variant="success">{readyCount}</Badge>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm text-muted-foreground">Indexing</span>
                  <Badge variant="secondary">{indexingCount}</Badge>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm text-muted-foreground">Pending</span>
                  <Badge variant="outline">
                    {pendingCount}
                  </Badge>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm text-muted-foreground">Failed</span>
                  <Badge variant={failedCount > 0 ? "destructive" : "secondary"}>
                    {failedCount}
                  </Badge>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}