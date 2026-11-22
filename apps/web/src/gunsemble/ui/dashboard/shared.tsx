"use client";

import type { ReactNode } from "react";
import { cn } from "../kit/cn";

/** A titled block of the dashboard. */
export function Section({
  id,
  eyebrow,
  title,
  note,
  children,
  className,
}: {
  id?: string;
  eyebrow: string;
  title: string;
  note?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      id={id}
      aria-labelledby={id ? `${id}-title` : undefined}
      className={cn("scroll-mt-4", className)}
    >
      <header className="mb-4">
        <p className="gs-eyebrow">{eyebrow}</p>
        <h2
          id={id ? `${id}-title` : undefined}
          className="mt-1 font-display text-2xl font-semibold tracking-wide text-fog-50"
        >
          {title}
        </h2>
        {note ? (
          <p className="mt-1 max-w-3xl text-sm text-fog-400">{note}</p>
        ) : null}
      </header>
      {children}
    </section>
  );
}

/** One figure with its label. */
export function Stat({
  label,
  value,
  detail,
  tone = "default",
}: {
  label: string;
  value: ReactNode;
  detail?: ReactNode;
  tone?: "default" | "accent" | "warn" | "bad";
}) {
  return (
    <div className="min-w-0 rounded-lg border border-ink-600 bg-ink-850 p-4">
      <p className="gs-eyebrow">{label}</p>
      <p
        className={cn(
          "gs-num mt-1.5 font-display text-3xl font-semibold leading-none",
          tone === "accent" && "text-accent",
          tone === "warn" && "text-warn",
          tone === "bad" && "text-bad",
          tone === "default" && "text-fog-50"
        )}
      >
        {value}
      </p>
      {detail ? <p className="mt-2 text-xs text-fog-400">{detail}</p> : null}
    </div>
  );
}

/** Shown / hidden tally with a proportion bar, so state reads in form as well as numbers. */
export function VisibilityTally({
  shown,
  hidden,
  scope,
}: {
  shown: number;
  hidden: number;
  scope?: string;
}) {
  const total = shown + hidden;
  const pct = total === 0 ? 0 : Math.round((shown / total) * 100);
  return (
    <div className="min-w-0">
      <p className="gs-num font-display text-sm text-fog-300">
        <span className="font-semibold text-fog-50">{shown}</span> shown
        <span className="mx-2 text-ink-500" aria-hidden="true">
          /
        </span>
        <span className={cn("font-semibold", hidden > 0 && "text-warn")}>
          {hidden}
        </span>{" "}
        hidden
        {scope ? <span className="text-fog-500"> · {scope}</span> : null}
      </p>
      <div
        className="mt-1.5 h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-ink-600"
        role="img"
        aria-label={`${pct}% of entries shown to customers`}
      >
        <div
          className="h-full rounded-full bg-accent transition-[width]"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-lg border border-dashed border-ink-500 p-6 text-center text-sm text-fog-400">
      {children}
    </p>
  );
}

export const SOURCE_LINK =
  "text-accent underline-offset-2 hover:underline inline-flex items-center gap-1";
