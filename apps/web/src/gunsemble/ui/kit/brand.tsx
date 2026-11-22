"use client";

import type { CSSProperties } from "react";
import { useTenant } from "../../state/tenant";
import { cn } from "./cn";

/** The Gunsemble mark: a bore seen end-on, with one segment swung out as if being fitted. */
export function Mark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={cn("h-7 w-7", className)}
      aria-hidden="true"
    >
      <path
        d="M16 4a12 12 0 1 0 12 12"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M20.5 4.9a12 12 0 0 1 6.6 6.6"
        fill="none"
        stroke="var(--color-accent)"
        strokeWidth="2.6"
        strokeLinecap="round"
        transform="translate(2.2 -2.2)"
      />
      <circle cx="16" cy="16" r="3.2" fill="var(--color-accent)" />
    </svg>
  );
}

/** Wordmark, or the retailer's own store name when the dashboard has set one. */
export function Wordmark({
  className,
  size = "md",
}: {
  className?: string;
  size?: "md" | "lg";
}) {
  const storeName = useTenant((s) => s.tenant.storeName);
  return (
    <span
      className={cn("inline-flex items-center gap-2.5 text-fog-50", className)}
    >
      <Mark className={size === "lg" ? "h-10 w-10" : undefined} />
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
