import type { SVGProps } from "react";
export function DevPilotIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg aria-hidden="true" viewBox="0 0 40 40" {...props}>
      <path fill="currentColor" d="M2 4h19l17 16-17 16H2l6-8h10l9-8-9-8H8Z" />
      <path fill="currentColor" d="M2 16h13l4 4-4 4H2l4-4Z" />
      <circle cx="31" cy="8" r="4.5" fill="var(--signal,#C72C48)" />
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
