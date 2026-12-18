"use client";

import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { type ReactNode, useEffect, useState } from "react";
import { Button } from "../kit/button";
import { cn } from "../kit/cn";
import { Input } from "../kit/input";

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
          className="h-full w-full origin-left rounded-full bg-accent transition-transform motion-reduce:transition-none"
          style={{ transform: `scaleX(${pct / 100})` }}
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

/** A labelled filter field with a search icon. */
export function FilterField({
  label,
  placeholder,
  value,
  onChange,
}: {
  label: string;
  placeholder: string;
  value: string;
  onChange(v: string): void;
}) {
  return (
    <div className="relative">
      <Search
        size={16}
        aria-hidden="true"
        className="pointer-events-none absolute left-3 top-3 text-fog-500"
      />
      <Input
        type="search"
        aria-label={label}
        placeholder={placeholder}
        className="pl-9"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

/** A disclosure button: chevron, label, and aria-expanded. */
export function Disclosure({
  open,
  onToggle,
  children,
  label,
  className,
}: {
  open: boolean;
  onToggle(): void;
  children: ReactNode;
  label: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      aria-label={label}
      className={cn(
        "flex min-h-10 min-w-0 items-center gap-2 rounded-md text-left outline-none focus-visible:ring-2 focus-visible:ring-accent",
        className
      )}
    >
      <ChevronRight
        size={16}
        aria-hidden="true"
        className={cn(
          "shrink-0 text-fog-400 transition-transform motion-reduce:transition-none",
          open && "rotate-90"
        )}
      />
      <span className="min-w-0 flex-1">{children}</span>
    </button>
  );
}

/** A switch with a 40 px touch area around it. */
export const HIT_AREA =
  "before:absolute before:-inset-2 before:content-[''] before:rounded-full";

export interface BulkChoice {
  id: string;
  label: string;
  /** Sentence shown while waiting for confirmation. */
  question: string;
  confirm: string;
  /** How many records the action would change. */
  count: number;
  run(): void;
}

/** Bulk buttons with an inline confirmation step (no confirm() dialog). */
export function BulkActions({ choices }: { choices: BulkChoice[] }) {
  const [pending, setPending] = useState<string | null>(null);
  const active = choices.find((c) => c.id === pending);
  if (active) {
    return (
      <div
        role="alertdialog"
        aria-label="Confirm bulk change"
        className="flex flex-wrap items-center gap-2 rounded-lg border border-warn/50 bg-warn/10 p-2 pl-3"
      >
        <p className="text-sm text-fog-50">{active.question}</p>
        <Button
          variant="primary"
          autoFocus
          onClick={() => {
            active.run();
            setPending(null);
          }}
        >
          {active.confirm}
        </Button>
        <Button variant="ghost" onClick={() => setPending(null)}>
          Cancel
        </Button>
      </div>
    );
  }
  return (
    <div className="flex flex-wrap gap-2">
      {choices.map((c) => (
        <Button
          key={c.id}
          disabled={c.count === 0}
          onClick={() => setPending(c.id)}
        >
          {c.label} ({c.count})
        </Button>
      ))}
    </div>
  );
}

/** "412 of 890 visible" with the proportion bar. */
export function VisibleFigure({
  shown,
  total,
  noun,
}: {
  shown: number;
  total: number;
  noun: string;
}) {
  const pct = total === 0 ? 0 : Math.round((shown / total) * 100);
  return (
    <div className="min-w-0">
      <p className="font-display text-fog-300">
        <span className="gs-num text-2xl font-semibold text-fog-50">
          {shown}
        </span>{" "}
        <span className="gs-num text-base">of {total}</span>{" "}
        <span className="text-sm">{noun} visible to customers</span>
      </p>
      <div
        className="mt-1.5 h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-ink-600"
        role="img"
        aria-label={`${pct}% of ${noun} shown to customers`}
      >
        <div
          className="h-full w-full origin-left rounded-full bg-accent transition-transform motion-reduce:transition-none"
          style={{ transform: `scaleX(${pct / 100})` }}
        />
      </div>
    </div>
  );
}

/** A Back control, at least 44 px tall. */
export function BackButton({
  onClick,
  children = "Back",
  className,
}: {
  onClick(): void;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex min-h-11 items-center gap-1 rounded-md pr-3 text-sm font-medium text-fog-100 outline-none hover:text-accent focus-visible:ring-2 focus-visible:ring-accent",
        className
      )}
    >
      <ChevronLeft size={20} aria-hidden="true" />
      {children}
    </button>
  );
}

/** Calls `onEscape` when Escape is pressed while `active`. */
export function useEscape(active: boolean, onEscape: () => void) {
  useEffect(() => {
    if (!active) return;
    const h = (e: KeyboardEvent) => {
      if (e.key === "Escape") onEscape();
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [active, onEscape]);
}

/** The row on a summary that opens a Manage view. */
export function ManageRow({
  title,
  hint,
  onClick,
}: {
  title: string;
  hint: string;
  onClick(): void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-14 w-full items-center gap-3 rounded-lg border border-ink-600 bg-ink-850 px-4 text-left outline-none hover:border-accent focus-visible:ring-2 focus-visible:ring-accent"
    >
      <span className="min-w-0 flex-1">
        <span className="block font-display font-semibold text-fog-50">
          {title}
        </span>
        <span className="gs-num block text-xs text-fog-400">{hint}</span>
      </span>
      <ChevronRight size={18} aria-hidden="true" className="text-fog-400" />
    </button>
  );
}
