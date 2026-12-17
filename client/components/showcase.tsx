"use client";
import { useEffect, useRef, useState } from "react";
import { GitBranch, FileCode2, ArrowUpRight } from "lucide-react";
import { DevPilotIcon } from "./icons/devpilot-icon";
const routes = [
  ["src/api.ts", 98, 98, 222, 228],
  ["auth.ts", 80, 274, 205, 274],
  ["db/schema.sql", 126, 445, 250, 355],
  ["routes.ts", 553, 152, 418, 226],
  ["config.yml", 563, 386, 439, 327],
] as const;
export function RepositoryMap() {
  const scene = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = scene.current!;
    const observer = new IntersectionObserver(([entry]) =>
      el.classList.toggle("paused", !entry.isIntersecting),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return (
    <div
      className="map"
      ref={scene}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const el = e.currentTarget,
          box = el.getBoundingClientRect();
        el.style.setProperty(
          "--ry",
          ((e.clientX - box.left) / box.width - 0.5) * 12 + "deg",
        );
        el.style.setProperty(
          "--rx",
          (0.5 - (e.clientY - box.top) / box.height) * 10 + "deg",
        );
      }}
      onPointerLeave={(e) => {
        e.currentTarget.style.removeProperty("--ry");
        e.currentTarget.style.removeProperty("--rx");
      }}
    >
      <svg
        viewBox="0 0 660 560"
        role="img"
        aria-label="Example files routed through the DevPilot repository index"
      >
        <defs>
          <pattern
            id="dots"
            width="22"
            height="22"
            patternUnits="userSpaceOnUse"
          >
            <circle r="1" cx="1" cy="1" fill="var(--bronze)" />
          </pattern>
          <linearGradient id="plate" x2=".9" y2=".7">
            <stop stopColor="var(--accent)" />
            <stop offset=".6" stopColor="var(--surface)" />
            <stop offset="1" stopColor="var(--card)" />
          </linearGradient>
          <linearGradient id="rim">
            <stop stopColor="var(--bronze)" />
            <stop offset=".49" stopColor="var(--gold)" />
            <stop offset="1" stopColor="var(--bronze)" />
          </linearGradient>
        </defs>
        <rect width="660" height="560" fill="url(#dots)" opacity=".32" />
        <g fill="none" stroke="var(--bronze)" opacity=".5">
          {[214, 229, 282].map((r) => (
            <circle
              key={r}
              cx="330"
              cy="280"
              r={r}
              strokeDasharray={r === 229 ? "1 7" : "140 36 1 7"}
            />
          ))}
        </g>
        {routes.map(([name, x, y, tx, ty], i) => {
          const d =
            "M" +
            x +
            " " +
            y +
            "V" +
            (y + (ty - y) * 0.42) +
            "L" +
            tx +
            " " +
            ty;
          return (
            <g
              key={name}
              stroke={i % 2 ? "var(--signal)" : "var(--primary)"}
              fill="none"
            >
              <path d={d} />
              <path
                className="packet"
                d={d}
                strokeWidth="4"
                pathLength="100"
                style={{ animationDelay: -i * 0.8 + "s" }}
              />
              <circle cx={x} cy={y} r="5" fill="var(--surface)" />
            </g>
          );
        })}
        <g className="chip">
          {[82, 50, 18, 0].map((dy, i) => (
            <g
              key={dy}
              transform={"translate(0 " + dy + ")"}
              stroke={i === 1 ? "var(--signal)" : "url(#rim)"}
            >
              <path
                d="M181 233v13q0 5 6 9l132 76q11 6 22 0l132-76q6-4 6-9v-13"
                fill={i === 1 ? "var(--deep)" : "var(--background)"}
              />
              <path
                d="M187 225 319 149Q330 143 341 149L473 225Q485 233 473 241L341 317Q330 323 319 317L187 241Q175 233 187 225Z"
                fill="url(#plate)"
                strokeWidth="2"
              />
              <path
                d="M202 233 330 159 458 233 330 307Z"
                fill="none"
                strokeDasharray="2 5"
              />
            </g>
          ))}
          <g transform="translate(330 233) scale(1 .61) rotate(-30)">
            <circle
              r="82"
              fill="var(--wash)"
              stroke="url(#rim)"
              strokeWidth="2"
            />
            <DevPilotIcon
              x="-58"
              y="-58"
              width="116"
              height="116"
              color="var(--bright)"
            />
          </g>
        </g>
        {routes.map(([name, x, y]) => (
          <g
            key={name}
            transform={
              "translate(" + x + " " + (y + (y > 300 ? 36 : -36)) + ")"
            }
          >
            <rect
              x="-78"
              y="-20"
              width="156"
              height="40"
              rx="7"
              fill="var(--surface)"
              stroke="var(--line)"
            />
            <FileCode2 x="-66" y="-9" color="var(--primary)" />
            <text
              x="-40"
              y="5"
              fontSize="14"
              fontFamily="var(--mono)"
              fill="var(--foreground)"
            >
              {name}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
const examples = [
  [
    "Where does a request start?",
    "The API entry point registers routes and passes incoming requests to the matching handler.",
    "src/api.ts",
    "router.use('/api', routes)",
  ],
  [
    "How is access checked?",
    "The authentication middleware validates the session before calling the protected route.",
    "src/auth.ts",
    "const user = await verifySession(token)",
  ],
  [
    "Where is user data stored?",
    "The users table stores a unique email for each account. The schema defines that constraint.",
    "db/schema.sql",
    "email TEXT UNIQUE NOT NULL",
  ],
];
export function Preview() {
  const [index, setIndex] = useState(0);
  const [question, answer, file, line] = examples[index];
  return (
    <div className="demo">
      <div>
        <span className="row">
          <GitBranch /> example / atlas
        </span>
        {examples.map(([q], i) => (
          <button
            key={q}
            aria-pressed={i === index}
            onClick={() => setIndex(i)}
          >
            {q}
            <ArrowUpRight />
          </button>
        ))}
      </div>
      <article key={index} className="arrive" aria-live="polite">
        <div>{question}</div>
        <strong className="row">
          <DevPilotIcon width={24} />
          DevPilot
        </strong>
        <p>{answer}</p>
        <details>
          <summary>
            <FileCode2 />
            {file}
          </summary>
          <code>{line}</code>
        </details>
      </article>
    </div>
  );
}
