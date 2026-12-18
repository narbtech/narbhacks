"use client";

import { ArrowUpDown } from "lucide-react";
import { cn } from "./kit/cn";
import { PART_SORTS, type PartSort, usePartSort } from "./partSort";

const SHORT: Record<PartSort, string> = {
  default: "Sort",
  "price-asc": "Price: low",
  "price-desc": "Price: high",
  name: "A to Z",
};

/**
 * The order of attachment lists. There is one choice for the whole site:
 * changing it in any list changes every list, and it is remembered.
 *
 * `pill` is the phone's compact form: a chip that opens the system picker.
 */
export function SortControl({
  variant = "field",
  className,
}: {
  variant?: "field" | "pill";
  className?: string;
}) {
  const sort = usePartSort((s) => s.sort);
  const setSort = usePartSort((s) => s.setSort);
  const active = sort !== "default";
  const options = PART_SORTS.map((o) => (
    <option key={o.value} value={o.value}>
      {o.label}
    </option>
  ));

  if (variant === "pill")
    return (
      <label
        className={cn(
          "relative inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 text-sm transition-colors",
          // outlined, never filled: the filled chips beside it are the slots
          active ? "border-accent text-fog-50" : "border-ink-500 text-fog-300",
          className
        )}
      >
        <ArrowUpDown
          size={15}
          className={active ? "text-accent" : undefined}
          aria-hidden="true"
        />
        <span aria-hidden="true">{SHORT[sort]}</span>
        {/* 16px text: a smaller control makes iOS zoom the page when it opens */}
        <select
          aria-label="Sort attachments"
          value={sort}
          onChange={(e) => setSort(e.target.value as PartSort)}
          className="absolute inset-0 h-full w-full cursor-pointer appearance-none text-base opacity-0"
        >
          {options}
        </select>
      </label>
    );

  return (
    <label
      className={cn(
        "inline-flex h-9 min-w-0 items-center gap-1.5 rounded-md border bg-ink-900 pl-2.5 text-xs focus-within:border-accent",
        active
          ? "border-accent/70 text-fog-50"
          : "border-ink-500 text-fog-300 hover:border-fog-500",
        className
      )}
    >
      <ArrowUpDown size={14} className="shrink-0" aria-hidden="true" />
      <span className="shrink-0">Sort</span>
      <select
        aria-label="Sort attachments"
        value={sort}
        onChange={(e) => setSort(e.target.value as PartSort)}
        className="h-full min-w-0 flex-1 cursor-pointer rounded-md bg-ink-900 pl-1 pr-2 text-fog-50 outline-none"
      >
        {options}
      </select>
    </label>
  );
}
