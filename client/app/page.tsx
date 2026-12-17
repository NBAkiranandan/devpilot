import Link from "next/link";
import {
  ArrowDown,
  ArrowUpRight,
  GitBranch,
  Layers3,
  MessagesSquare,
} from "lucide-react";
import { BrandMark } from "@/components/icons/devpilot-icon";
import { GitHubIcon } from "@/components/icons/github-icon";
import { ModeToggle } from "@/components/ui/mode-toggle";
import { getGithubLoginUrl } from "@/lib/api";
import { RepositoryMap, Preview } from "@/components/showcase";
import "./home.css";
const stages = [
  [
    GitBranch,
    "Connect a repository",
    "Sign in with GitHub and select a public or private repository from your workspace.",
  ],
  [
    Layers3,
    "Index the codebase",
    "DevPilot splits code into searchable sections and retrieves the ones most relevant to your question.",
  ],
  [
    MessagesSquare,
    "Follow the evidence",
    "Explore architecture, trace a request across files, and open cited files directly on GitHub.",
  ],
] as const;
export default function Home() {
  return (
    <div className="landing">
      <header>
        <nav className="wrap">
          <Link href="/">
            <BrandMark />
          </Link>
          <div className="links">
            <a href="#workflow">How it works</a>
            <a href="#preview">Product preview</a>
          </div>
          <div className="row">
            <ModeToggle />
            <Link className="btn" href="/login">
              Sign in <ArrowUpRight />
            </Link>
          </div>
        </nav>
      </header>
      <main>
        <section className="hero wrap">
          <div className="pitch">
            <div className="tag">
              <i />
              DevPilot Intelligence
            </div>
            <h1>
              Ask your codebase.
              <br />
              <em>Follow the source.</em>
            </h1>
            <p>
              Trace a request, explore an unfamiliar module, or review a change.
              DevPilot answers questions with context from your indexed GitHub
              repository.
            </p>
            <div className="row">
              <a className="btn primary" href={getGithubLoginUrl()}>
                <GitHubIcon width={19} />
                Connect GitHub
              </a>
              <a className="btn" href="#preview">
                Try an example <ArrowDown />
              </a>
            </div>
          </div>
          <RepositoryMap />
        </section>
        <section id="workflow" className="wrap">
          <div className="tag">From GitHub to an answer</div>
          <div className="stages">
            {stages.map(([Icon, title, copy], i) => (
              <article key={title}>
                <div className="row">
                  <Icon />0{i + 1}
                </div>
                <h2>{title}</h2>
                <p>{copy}</p>
              </article>
            ))}
          </div>
        </section>
        <section className="wrap" id="preview">
          <div className="tag">Interactive example · Atlas</div>
          <h2>Ask a question. Trace the answer.</h2>
          <Preview />
        </section>
      </main>
      <footer className="wrap">
        <BrandMark />
        <span>Repository intelligence</span>
        <Link className="quiet" href="/login">
          Sign in <ArrowUpRight />
        </Link>
      </footer>
    </div>
  );
}
