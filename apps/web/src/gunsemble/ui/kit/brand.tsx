"use client";

import type { CSSProperties } from "react";
import { useTenant } from "../../state/tenant";
import { cn } from "./cn";

/** The dot in the Gunsemble logo. The brand's own red, whatever accent a store picks for the interface. */
export const BRAND_DOT = "#ff453a";
const DEFAULT_STORE = "Gunsemble";

/**
 * The red-dot G: an open ring, three hash marks and the dot of a reflex
 * sight. Drawn on a 120 unit square; the ring takes the text colour.
 */
export const RETICLE = {
  /** Ring and bar are one stroked path: the arc from 1 o'clock round to 3 o'clock, then the bar back in. */
  ring: "M88.3 17.9A50 50 0 1 0 100 50L68 50",
  hashes: ["M50 15L50 30", "M15 50L30 50", "M50 70L50 85"],
  dot: { cx: 50, cy: 50, r: 9 },
} as const;

function ReticleG({ dot }: { dot: string }) {
  return (
    <g transform="translate(10 10)">
      <path
        d={RETICLE.ring}
        fill="none"
        stroke="currentColor"
        strokeWidth="20"
        strokeLinejoin="miter"
      />
      <path
        d={RETICLE.hashes.join("")}
        fill="none"
        stroke="currentColor"
        strokeWidth="6"
      />
      <circle cx="50" cy="50" r="9" fill={dot} />
    </g>
  );
}

/** The Gunsemble mark on its own: the red-dot G. */
export function Mark({
  className,
  dot = BRAND_DOT,
}: {
  className?: string;
  dot?: string;
}) {
  return (
    <svg
      viewBox="0 0 120 120"
      className={cn("h-7 w-7", className)}
      aria-hidden="true"
    >
      <ReticleG dot={dot} />
    </svg>
  );
}

/** The other eight letters, in the logo's own lettering: x offset, then a stroked path or a filled polygon. */
export const LETTERS: { x: number; d?: string; points?: string }[] = [
  { x: 134, d: "M0 0L0 76A24 24 0 0 0 24 100L60 100A24 24 0 0 0 84 76L84 0" },
  {
    x: 252,
    points:
      "-10,110 -10,-10 16,-10 74,79.23 74,-10 94,-10 94,110 68,110 10,20.77 10,110",
  },
  {
    x: 370,
    d: "M80 22A22 22 0 0 0 58 0L22 0A22 22 0 0 0 0 22L0 28A22 22 0 0 0 22 50L58 50A22 22 0 0 1 80 72L80 78A22 22 0 0 1 58 100L22 100A22 22 0 0 1 0 78",
  },
  { x: 484, d: "M72 0L0 0L0 100L72 100M0 50L60 50" },
  {
    x: 590,
    points:
      "-10,110 -10,-10 16,-10 50,41 84,-10 110,-10 110,110 90,110 90,20 50,80 10,20 10,110",
  },
  {
    x: 724,
    d: "M0 100L0 0L52 0A25 25 0 0 1 52 50L0 50M52 50L54 50A25 25 0 0 1 54 100L0 100",
  },
  { x: 839, d: "M0 0L0 100L68 100" },
  { x: 941, d: "M72 0L0 0L0 100L72 100M0 50L60 50" },
];

/** The Gunsemble logo: the word in its own lettering, with the red-dot G. */
export function Logo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1033 120"
      className={cn("h-[17px] w-auto sm:h-[22px]", className)}
      role="img"
      aria-label="Gunsemble"
    >
      <ReticleG dot={BRAND_DOT} />
      {LETTERS.map((l) =>
        l.d ? (
          <path
            key={l.x}
            d={l.d}
            transform={`translate(${l.x + 10} 10)`}
            fill="none"
            stroke="currentColor"
            strokeWidth="20"
            strokeLinecap="square"
            strokeLinejoin="miter"
          />
        ) : (
          <polygon
            key={l.x}
            points={l.points}
            transform={`translate(${l.x + 10} 10)`}
            fill="currentColor"
          />
        )
      )}
    </svg>
  );
}

/** The retailer's store name, or null while the site carries its own brand. */
export function useStoreName(): string | null {
  const storeName = useTenant((s) => s.tenant.storeName);
  return storeName.trim().toLowerCase() === DEFAULT_STORE.toLowerCase()
    ? null
    : storeName;
}

/**
 * The logo, or the retailer's own store name when the dashboard has set one
 * (shown with the mark, its dot in the store's accent colour).
 */
export function Wordmark({
  className,
  size = "md",
}: {
  className?: string;
  size?: "md" | "lg";
}) {
  const storeName = useStoreName();
  if (!storeName)
    return (
      <span className={cn("inline-flex items-center text-fog-50", className)}>
        <Logo className={size === "lg" ? "h-9" : undefined} />
      </span>
    );
  return (
    <span
      className={cn("inline-flex items-center gap-2.5 text-fog-50", className)}
    >
      <Mark
        dot="var(--color-accent)"
        className={size === "lg" ? "h-10 w-10" : undefined}
      />
      <span
        className={cn(
          "font-display font-semibold uppercase tracking-[0.22em]",
          size === "lg" ? "text-3xl" : "text-base"
        )}
      >
        {storeName}
      </span>
    </span>
  );
}

/** Inline style that applies the retailer's accent colour to everything inside. */
export function useBrandStyle(): CSSProperties {
  const accent = useTenant((s) => s.tenant.accent);
  return { ["--gs-accent" as string]: accent };
}
