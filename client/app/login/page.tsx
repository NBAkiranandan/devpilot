"use client";
import React from 'react';
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";
import { AlertCircle, CheckCircle, FolderGit2, Sparkles, MessageSquareCode } from "lucide-react";

import { GitHubIcon } from "@/components/icons/github-icon";
import { DevPilotIcon } from "@/components/icons/devpilot-icon";
import { BrandMark } from "@/components/layout/app-shell";
import { ModeToggle } from "@/components/ui/mode-toggle";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { getGithubLoginUrl } from '@/lib/api';
import { useCurrentUser } from '@/hooks/use-auth';

function LoginLoading() {
  return (
    <div className="flex min-h-svh items-center justify-center">
      <Spinner className="size-8" />
    </div>
  )
}

const LoginContent = () => {
  const params = useSearchParams();
  const router = useRouter();
  const error = params.get("error");
  const next = params.get("next") || "/dashboard";
  const { data: user, isLoading } = useCurrentUser();

  useEffect(() => {
    if (!isLoading && user) {
      router.replace(next.startsWith("/") ? next : "/dashboard");
    }
  }, [user, isLoading, next, router]);

  return (
    <div className="relative flex min-h-svh flex-col overflow-hidden bg-background">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,oklch(from_var(--primary)_l_c_h/0.12),transparent_55%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,oklch(from_var(--chart-2)_l_c_h/0.06),transparent_50%)]" />

      <header className="relative z-10 flex h-16 items-center justify-between px-4 md:px-6">
        <Link href="/" className="flex items-center gap-2">
          <BrandMark />
        </Link>
        <ModeToggle />
      </header>

      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-10 md:py-16">
        <div className="w-full max-w-md space-y-6">
          {/* Brand Section */}
          <div className="text-center space-y-4">
            <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-primary/10">
              <DevPilotIcon className="size-10 text-primary" />
            </div>
            <div className="space-y-2">
              <h1 className="font-heading text-3xl font-semibold tracking-tight text-foreground">
                Welcome back
              </h1>
              <p className="text-base text-muted-foreground">
                Connect your GitHub account to start chatting with your repositories.
              </p>
            </div>
          </div>

          {/* Login Card */}
          <Card variant="elevated" className="border-border/50 bg-card/90 shadow-2xl shadow-primary/5 backdrop-blur-xl">
            <CardHeader className="space-y-4 text-center">
              <div className="mx-auto flex size-12 items-center justify-center rounded-xl bg-primary/10">
                <GitHubIcon className="size-6 text-primary" />
              </div>
              <div className="space-y-1">
                <CardTitle className="text-xl font-semibold">Sign in with GitHub</CardTitle>
                <CardDescription>
                  Secure OAuth authentication with repository access
                </CardDescription>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              {error && (
                <Alert variant="destructive" className="border-destructive/20 bg-destructive/5">
                  <AlertCircle className="text-destructive" />
                  <AlertTitle>Sign-in failed</AlertTitle>
                  <AlertDescription>Please try again or contact support if the issue persists.</AlertDescription>
                </Alert>
              )}

              <a
                href={getGithubLoginUrl()}
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "inline-flex w-full items-center justify-center gap-2 bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm hover:shadow-md transition-all duration-150"
                )}
              >
                <GitHubIcon className="size-5" />
                <span className="font-medium">Continue with GitHub</span>
              </a>

              <Separator className="my-2" />

              <div className="grid grid-cols-3 gap-3 text-center">
                {[
                  { icon: FolderGit2, label: "Repositories", desc: "Public & Private" },
                  { icon: Sparkles, label: "RAG Indexing", desc: "Code embeddings" },
                  { icon: MessageSquareCode, label: "AI Chat", desc: "With citations" },
                ].map((item) => (
                  <div key={item.label} className="rounded-xl border border-border/50 bg-muted/30 p-3">
                    <div className="mx-auto mb-2 flex size-8 items-center justify-center rounded-lg bg-primary/10">
                      <item.icon className="size-4 text-primary" />
                    </div>
                    <p className="text-xs font-medium text-foreground">{item.label}</p>
                    <p className="text-[10px] text-muted-foreground">{item.desc}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Footer */}
          <p className="text-center text-xs text-muted-foreground">
            By continuing, you agree to our{' '}
            <Link href="/terms" className="underline hover:text-foreground">Terms of Service</Link>{' '}
            and{' '}
            <Link href="/privacy" className="underline hover:text-foreground">Privacy Policy</Link>
          </p>
        </div>
      </main>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={<LoginLoading />}>
      <LoginContent />
    </Suspense>
  );
}