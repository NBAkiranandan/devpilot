import Link from "next/link";
import { ArrowRight, FolderGit2, MessageSquareCode, Sparkles, CheckCircle, Shield, Zap } from "lucide-react";

import { DevPilotIcon } from "@/components/icons/devpilot-icon";
import { BrandMark } from "@/components/layout/app-shell";
import { ModeToggle } from "@/components/ui/mode-toggle";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { getGithubLoginUrl } from "@/lib/api";

export default function HomePage() {
  return (
    <div className="relative min-h-svh overflow-hidden bg-background">
      {/* Background gradients */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,oklch(from_var(--primary)_l_c_h/0.12),transparent_55%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,oklch(from_var(--chart-2)_l_c_h/0.06),transparent_50%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,oklch(from_var(--chart-3)_l_c_h/0.04),transparent_50%)]" />

      {/* Subtle grid pattern */}
      <div className="pointer-events-none absolute inset-0 opacity-[0.02] bg-[url('data:image/svg+xml,%3Csvg width=%2260%22 height=%2260%22 viewBox=%220 0 60 60%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cpath d=%22M60 0H0V60%22 fill=%22none%22 stroke=%22%23ffffff%22 stroke-width=%220.5%22/%3E%3C/svg%3E')]" />

      <header className="relative z-10 flex h-16 w-full max-w-7xl mx-auto items-center justify-between px-4 md:px-6">
        <BrandMark />
        <div className="flex items-center gap-2">
          <ModeToggle />
          <Link
            href="/login"
            className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
          >
            Sign in
          </Link>
          <a
            href={getGithubLoginUrl()}
            className={cn(
              buttonVariants({ size: "sm" }),
              "inline-flex items-center gap-1.5"
            )}
          >
            <FolderGit2 className="size-4" />
            Get Started
            <ArrowRight className="size-4" />
          </a>
        </div>
      </header>

      <main className="relative z-10 flex w-full max-w-7xl mx-auto flex-col px-4 py-16 md:py-24">
        {/* Hero Section */}
        <section className="mx-auto max-w-4xl space-y-8 text-center">
          <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-primary/10">
            <DevPilotIcon className="size-10 text-primary" />
          </div>
          <div className="space-y-5">
            <h1 className="font-heading text-5xl font-semibold tracking-tight sm:text-6xl md:text-7xl text-balance">
              DevPilot
              <br />
              <span className="text-gradient">Chat with your codebase</span>
            </h1>
            <p className="mx-auto max-w-2xl text-lg text-muted-foreground text-balance leading-relaxed">
              Connect GitHub, index any repository, and ask questions about your code
              using retrieval-augmented generation with clickable source citations.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a
              href={getGithubLoginUrl()}
              className={cn(
                buttonVariants({ size: "lg" }),
                "inline-flex items-center gap-2 w-full sm:w-auto"
              )}
            >
              <FolderGit2 className="size-4" />
              <span>Continue with GitHub</span>
              <ArrowRight className="size-4" />
            </a>
            <Link
              href="/login"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "w-full sm:w-auto"
              )}
            >
              See how it works
            </Link>
          </div>

          {/* Trust indicators */}
          <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-muted-foreground/80">
            <span className="flex items-center gap-1.5">
              <CheckCircle className="size-3.5 text-emerald-500" />
              OAuth with repo scope
            </span>
            <span className="flex items-center gap-1.5">
              <Shield className="size-3.5 text-emerald-500" />
              Private repos stay private
            </span>
            <span className="flex items-center gap-1.5">
              <Zap className="size-3.5 text-emerald-500" />
              Sub-second responses
            </span>
          </div>
        </section>

        {/* Features Section */}
        <section className="grid gap-6 md:grid-cols-3">
          {[
            {
              title: "Connect GitHub",
              body: "Secure OAuth with repository scope for public and private repositories. Sync in one click.",
              icon: FolderGit2,
              accent: "primary",
            },
            {
              title: "Index with RAG",
              body: "Chunk and embed your code into Postgres + pgvector. Semantic search across your entire codebase.",
              icon: Sparkles,
              accent: "chart-2",
            },
            {
              title: "Ask anything",
              body: "Get grounded answers with clickable source citations. Navigate directly to GitHub files and lines.",
              icon: MessageSquareCode,
              accent: "chart-3",
            },
          ].map((item) => (
            <Card
              key={item.title}
              variant="bordered"
              className="group relative overflow-hidden transition-all duration-300 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/5"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="relative p-6 space-y-4">
                <div className="flex size-12 items-center justify-center rounded-xl bg-primary/10 group-hover:bg-primary/20 transition-colors">
                  <item.icon className="size-6 text-primary" />
                </div>
                <h2 className="font-heading text-lg font-semibold text-foreground">{item.title}</h2>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.body}</p>
              </div>
            </Card>
          ))}
        </section>

        {/* How it works */}
        <section className="space-y-6 pt-8">
          <div className="text-center space-y-2">
            <h2 className="font-heading text-3xl font-semibold tracking-tight">How it works</h2>
            <p className="text-muted-foreground">From connection to conversation in three steps</p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                step: "01",
                title: "Connect",
                description: "Authenticate with GitHub OAuth. Grant access to the repositories you want to analyze.",
              },
              {
                step: "02",
                title: "Index",
                description: "Select repositories to index. DevPilot chunks, embeds, and stores your code in pgvector.",
              },
              {
                step: "03",
                title: "Chat",
                description: "Ask questions in natural language. Get answers with file citations you can click to explore.",
              },
            ].map((item, index) => (
              <Card key={item.title} variant="bordered" className="relative">
                <div className="p-6 space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="flex shrink-0 size-10 items-center justify-center rounded-xl bg-primary/10">
                      <span className="font-heading text-lg font-semibold text-primary">{item.step}</span>
                    </div>
                    <h3 className="font-heading text-lg font-semibold">{item.title}</h3>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">{item.description}</p>
                </div>
                {index < 2 && (
                  <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 hidden md:block">
                    <div className="size-8 rounded-full border-2 border-dashed border-primary/30 bg-background/50 rotate-45" />
                  </div>
                )}
              </Card>
            ))}
          </div>
        </section>

        {/* CTA Section */}
        <section className="pt-8">
          <Card variant="elevated" className="relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-transparent to-chart-2/10" />
            <div className="relative p-8 md:p-12 text-center">
              <h2 className="font-heading text-3xl font-semibold tracking-tight mb-4">
                Ready to understand your codebase?
              </h2>
              <p className="mx-auto max-w-xl text-muted-foreground mb-8">
                Join developers who use DevPilot to navigate, understand, and debug their repositories faster.
              </p>
              <a
                href={getGithubLoginUrl()}
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "inline-flex items-center gap-2"
                )}
              >
                <FolderGit2 className="size-4" />
                <span>Start free — Connect GitHub</span>
                <ArrowRight className="size-4" />
              </a>
            </div>
          </Card>
        </section>
      </main>

      <footer className="relative z-10 border-t border-border/50 py-8">
        <div className="max-w-7xl mx-auto px-4 md:px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            © 2025 DevPilot. Built for developers.
          </p>
          <div className="flex items-center gap-6 text-sm text-muted-foreground">
            <Link href="/privacy" className="hover:text-foreground transition-colors">Privacy</Link>
            <Link href="/terms" className="hover:text-foreground transition-colors">Terms</Link>
            <Link href="/docs" className="hover:text-foreground transition-colors">Documentation</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}