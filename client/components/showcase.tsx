"use client";
import { useEffect, useRef, useState } from "react";
import { GitBranch, FileCode2, ArrowUpRight } from "lucide-react";
import { DevPilotIcon } from "./icons/devpilot-icon";
const files = [
  ["src/api.ts", 116, 144, "M116 144l81 45v41l133 75"],
  ["auth.ts", 500, 107, "M500 107l-80 45v85l-90 68"],
  ["schema.sql", 565, 356, "M565 356l-85 46-150-97"],
  ["routes.ts", 392, 483, "M392 483l-62-35V305"],
  ["config.yml", 93, 371, "M93 371l70 41 167-107"],
] as const;
const diamond = "M330 190 483 274 330 358 177 274Z";
export function RepositoryMap() {
  const scene = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = scene.current!;
    const observer = new IntersectionObserver(([entry]) => {
      node.classList.toggle("paused", !entry.isIntersecting);
    });
    observer.observe(node);
    const visibility = () =>
      node.classList.toggle("hidden-tab", document.hidden);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);
  return (
    <div
      className="map"
      ref={scene}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const rect = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty(
          "--ry",
          ((e.clientX - rect.left) / rect.width - 0.5) * 14 + "deg",
        );
        e.currentTarget.style.setProperty(
          "--rx",
          (0.5 - (e.clientY - rect.top) / rect.height) * 12 + "deg",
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
        aria-label="Five example source files connected to a shared intelligence index"
      >
        <defs>
          <linearGradient id="metal" x2="1" y2=".4">
            {["--bronze", "--bright", "--bronze", "--gold", "--primary"].map(
              (color, i) => (
                <stop key={i} offset={i / 4} stopColor={"var(" + color + ")"} />
              ),
            )}
          </linearGradient>
          <linearGradient id="facet" x2=".8" y2="1">
            <stop stopColor="var(--accent)" />
            <stop offset="1" stopColor="var(--background)" />
          </linearGradient>
          <pattern
            id="mesh"
            width="68"
            height="38"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M0 19 34 0 68 19 34 38Z"
              fill="none"
              stroke="var(--bronze)"
              strokeWidth=".6"
            />
            <circle cx="34" r="1.3" fill="var(--bright)" />
          </pattern>
          <radialGradient id="fade">
            <stop offset=".4" stopColor="white" />
            <stop offset="1" />
          </radialGradient>
          <mask id="edge">
            <rect width="660" height="560" fill="url(#fade)" />
          </mask>
        </defs>
        <rect
          width="660"
          height="560"
          fill="url(#mesh)"
          mask="url(#edge)"
          opacity=".56"
        />
        <g fill="none" stroke="var(--bronze)" strokeWidth=".8">
          {[215, 238, 307].map((r) => (
            <ellipse
              key={r}
              cx="330"
              cy="290"
              rx={r}
              ry={r * 0.58}
              strokeDasharray={r === 238 ? "2 6" : "100 18 30 8"}
              opacity=".62"
            />
          ))}
          {files.map(([name, , , d], i) => (
            <g key={name} stroke={i % 2 ? "var(--signal)" : "var(--bright)"}>
              <path d={d} opacity=".65" />
              <path
                className="packet"
                d={d}
                pathLength="100"
                strokeWidth="3"
                style={{ animationDelay: -i * 0.86 + "s" }}
              />
            </g>
          ))}
        </g>
        {Array.from({ length: 65 }, (_, i) => (
          <circle
            key={i}
            className="speck"
            style={{ animationDelay: -i * 0.115 + "s" }}
            cx={42 + ((i * 139) % 577)}
            cy={65 + ((i * i * 19) % 425)}
            r={i % 4 === 0 ? 2 : 1}
            fill={i % 6 ? "var(--gold)" : "var(--signal)"}
          />
        ))}
        <g className="chip">
          {[68, 42, 16, 0].map((dy, i) => (
            <g key={dy} transform={"translate(0 " + dy + ")"}>
              <path
                d="M177 274v12l153 84 153-84v-12l-153 84Z"
                stroke={i === 1 ? "var(--signal)" : "url(#metal)"}
                fill="var(--surface)"
              />
              <path
                d={diamond}
                fill="url(#facet)"
                stroke={i === 1 ? "var(--signal)" : "url(#metal)"}
                strokeWidth="2"
              />
              <path
                d={diamond}
                transform="translate(33 27.4) scale(.9)"
                stroke="var(--bronze)"
                fill="none"
                strokeDasharray="3 4"
              />
            </g>
          ))}
          <g transform="translate(330 273) scale(1 .62) rotate(-30)">
            <circle r="85" fill="var(--wash)" stroke="url(#metal)" />
            <circle
              r="77"
              fill="none"
              stroke="var(--bronze)"
              strokeDasharray="1 5"
              strokeWidth="4"
            />
            <DevPilotIcon
              x="-62"
              y="-62"
              width="124"
              height="124"
              color="var(--bright)"
            />
          </g>
        </g>
        {files.map(([name, x, y], i) => (
          <g key={name} transform={"translate(" + x + " " + y + ")"}>
            <g className="node" style={{ animationDelay: -i * 1.3 + "s" }}>
              <path
                d="M-15 0 0-8 15 0 0 8Z"
                fill="var(--card)"
                stroke={i % 2 ? "var(--signal)" : "var(--primary)"}
              />
              <circle r="3" fill="var(--gold)" />
              <rect
                x="-69"
                y="-55"
                width="138"
                height="36"
                rx="7"
                stroke="var(--line)"
                fill="var(--card)"
              />
              <FileCode2
                x="-57"
                y="-46"
                width="18"
                height="18"
                color="var(--bright)"
              />
              <text
                x="-30"
                y="-32"
                fill="var(--foreground)"
                fontSize="15"
                fontFamily="var(--mono)"
              >
                {name}
              </text>
            </g>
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
