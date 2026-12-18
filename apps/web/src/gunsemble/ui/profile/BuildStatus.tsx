"use client";

import { Check, Sparkles } from "lucide-react";
import { create } from "zustand";
import type { SavedBuild } from "../../contracts";
import {
  type BuildFilter,
  type BuildStatus,
  countBuilds,
} from "../../state/library";
import { cn } from "../kit/cn";

export const STATUS_LABEL: Record<BuildStatus, string> = {
  dream: "Dream build",
  owned: "Owned",
};

/** Which saved builds the lists show. One choice for both lists; not stored. */
export const useBuildFilter = create<{
  filter: BuildFilter;
  setFilter(filter: BuildFilter): void;
}>((set) => ({ filter: "all", setFilter: (filter) => set({ filter }) }));

/** "Dream build" or "Owned" beside a saved build; nothing until the owner has said. */
export function BuildStatusBadge({
  status,
  className,
}: {
  status: SavedBuild["status"];
  className?: string;
}) {
  if (!status) return null;
  const Icon = status === "dream" ? Sparkles : Check;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded border px-1.5 py-0.5 font-display text-[11px] font-semibold uppercase tracking-[0.1em]",
        status === "dream"
          ? "border-accent/60 text-accent"
          : "border-ok/50 text-ok",
        className
      )}
    >
      <Icon size={11} aria-hidden="true" />
      {STATUS_LABEL[status]}
    </span>
  );
}

const pill =
  "inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 text-sm transition-colors";

/**
 * The owner's own word on a build: a dream build (put together here, not
 * bought) or one they have. Pressing the chosen one again clears it when
 * `clearable` is set.
 */
export function BuildStatusToggle({
  status,
  onChange,
  clearable = false,
  label,
  className,
}: {
  status: SavedBuild["status"];
  onChange(status: BuildStatus | null): void;
  clearable?: boolean;
  /** What is being described, for assistive technology: the build's name. */
  label: string;
  className?: string;
}) {
  const press = (s: BuildStatus) =>
    onChange(status === s && clearable ? null : s);
  return (
    <fieldset
      className={cn("flex min-w-0 flex-wrap gap-1.5", className)}
      aria-label={`Do you own ${label}?`}
    >
      <button
        type="button"
        aria-pressed={status === "dream"}
        onClick={() => press("dream")}
        className={cn(
          pill,
          status === "dream"
            ? "border-accent bg-accent/15 text-fog-50"
            : "border-ink-500 text-fog-300 hover:border-fog-500"
        )}
      >
        <Sparkles size={14} aria-hidden="true" />
        Dream build
      </button>
      <button
        type="button"
        aria-pressed={status === "owned"}
        onClick={() => press("owned")}
        className={cn(
          pill,
          status === "owned"
            ? "border-ok bg-ok/15 text-fog-50"
            : "border-ink-500 text-fog-300 hover:border-fog-500"
        )}
      >
        <Check size={14} aria-hidden="true" />I own it
      </button>
    </fieldset>
  );
}

const FILTERS: { value: BuildFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "dream", label: "Dream builds" },
  { value: "owned", label: "Owned" },
];

/** All, dream builds or owned, each with its count. Hidden until a build has a status. */
export function BuildFilterChips({
  builds,
  className,
}: {
  builds: readonly SavedBuild[];
  className?: string;
}) {
  const filter = useBuildFilter((s) => s.filter);
  const setFilter = useBuildFilter((s) => s.setFilter);
  const counts = countBuilds(builds);
  if (counts.dream + counts.owned === 0) return null;
  return (
    <fieldset
      className={cn("flex flex-wrap gap-1.5", className)}
      aria-label="Show which builds"
    >
      {FILTERS.map((f) => (
        <button
          key={f.value}
          type="button"
          aria-pressed={filter === f.value}
          onClick={() => setFilter(f.value)}
          className={cn(
            pill,
            filter === f.value
              ? "border-accent bg-accent/15 text-fog-50"
              : "border-ink-500 text-fog-300 hover:border-fog-500"
          )}
        >
          {f.label}
          <span className="gs-num text-xs text-fog-400">{counts[f.value]}</span>
        </button>
      ))}
    </fieldset>
  );
}
