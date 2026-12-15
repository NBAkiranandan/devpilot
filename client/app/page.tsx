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
    "DevPilot splits files into searchable chunks. Retrieval-augmented generation (RAG) brings relevant code into each answer.",
  ],
  [
    MessagesSquare,
    "Follow the evidence",
    "Explore architecture, trace a request across files, and open cited lines directly on GitHub.",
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
              Repository intelligence
            </div>
            <h1>
              Understand your code.
              <br />
              <em>Beyond the lines.</em>
            </h1>
            <p>
              Connect your repositories, explore your architecture, and unlock
              contextual AI intelligence across your entire codebase.
            </p>
            <div className="row">
              <a className="btn primary" href={getGithubLoginUrl()}>
                <GitHubIcon width={19} />
                Connect GitHub
              </a>
              <a className="btn" href="#preview">
                Explore DevPilot <ArrowDown />
              </a>
            </div>
          </div>
          <RepositoryMap />
        </section>
        <section id="workflow" className="wrap">
          <div className="tag">How it works</div>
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
          <div className="tag">Interactive preview</div>
          <h2>Ask a question. Trace the answer.</h2>
          <Preview />
        </section>
      </main>
      <footer className="wrap">
        <BrandMark />
        <span>Intelligence for every line of code.</span>
        <Link className="quiet" href="/login">
          Sign in <ArrowUpRight />
        </Link>
      </footer>
    </div>
  );
}
