import type { SVGProps } from "react";
export function DevPilotIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg aria-hidden="true" viewBox="0 0 40 40" {...props}>
      <path fill="currentColor" d="M5 4h17l13 13v6L22 36H5l5-7h9l9-9-9-9H10z" />
      <path fill="currentColor" d="m4 12 8 8-8 8z" />
      <path fill="var(--signal)" d="m18 15 5 5-5 5-5-5z" />
    </svg>
  );
}
export function BrandMark() {
  return (
    <span className="brand">
      <DevPilotIcon />
      DevPilot
    </span>
  );
}
export function Core() {
  return (
    <div className="core" aria-hidden="true">
      <DevPilotIcon />
    </div>
  );
}
