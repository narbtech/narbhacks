"use client";

import { ChevronDown } from "lucide-react";
import { useMemo } from "react";
import { firearms } from "../../catalog";
import { makers } from "../../catalog/search";
import { useTenant } from "../../state/tenant";
import { cn } from "../kit/cn";
import { useOpenFirearm } from "./HeroSearch";
import { Wrap } from "./parts";

const TOP = 12;

/** Makers on file, largest first. Each opens that maker's first researched firearm. */
export function MakersStrip() {
  const hidden = useTenant((s) => s.tenant.hiddenFirearmIds);
  const { open, opening } = useOpenFirearm();

  const list = useMemo(() => {
    const hide = new Set(hidden);
    return makers(hidden)
      .sort((a, b) => b.count - a.count || a.brand.localeCompare(b.brand))
      .map((m) => ({
        ...m,
        target: firearms.find(
          (f) =>
            f.brand === m.brand && f.status === "researched" && !hide.has(f.id)
        ),
      }));
  }, [hidden]);

  const total = firearms.length;
  const researched = firearms.filter((f) => f.status === "researched").length;

  const chip = (m: (typeof list)[number]) => {
    const inner = (
      <>
        <span className="truncate">{m.brand}</span>
        <span className="gs-num text-fog-500">{m.count}</span>
      </>
    );
    const base =
      "inline-flex min-h-9 max-w-full shrink-0 items-center gap-2 rounded border border-ink-600 px-2.5 text-[13px]";
    return m.target ? (
      <button
        type="button"
        disabled={!!opening}
        onClick={() => m.target && open(m.target.id)}
        aria-label={`${m.brand}, ${m.count} firearms on file. Open the ${m.target.brand} ${m.target.model} in the configurator`}
        className={cn(
          base,
          "text-fog-100 transition-colors hover:border-accent hover:text-fog-50",
          opening === m.target.id && "border-accent"
        )}
      >
        {inner}
      </button>
    ) : (
      <span
        className={cn(base, "text-fog-400")}
        title="Listed only: no researched firearm from this maker yet"
      >
        {inner}
      </span>
    );
  };

  return (
    <section
      aria-labelledby="makers-title"
      className="border-t border-ink-700 bg-ink-900 py-8"
    >
      <Wrap>
        <h2
          id="makers-title"
          className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-fog-300"
        >
          <span>
            <span className="gs-num font-semibold text-fog-50">{total}</span>{" "}
            firearms on file
          </span>
          <span>
            <span className="gs-num font-semibold text-fog-50">
              {researched}
            </span>{" "}
            researched, with sources
          </span>
          <span>
            <span className="gs-num font-semibold text-fog-50">
              {list.length}
            </span>{" "}
            makers
          </span>
        </h2>
        <ul className="gs-scroll mt-4 flex gap-1.5 overflow-x-auto overscroll-x-contain pb-1">
          {list.slice(0, TOP).map((m) => (
            <li key={m.brand} className="shrink-0">
              {chip(m)}
            </li>
          ))}
        </ul>
        {list.length > TOP ? (
          <details className="group mt-2">
            <summary className="inline-flex min-h-10 cursor-pointer list-none items-center gap-1 text-[13px] text-accent hover:underline [&::-webkit-details-marker]:hidden">
              All {list.length} makers
              <ChevronDown
                size={14}
                className="transition-transform group-open:rotate-180"
                aria-hidden="true"
              />
            </summary>
            <p className="mt-1 text-xs text-fog-500">
              Firearms on file per maker. Select one to open its first
              researched firearm in the configurator.
            </p>
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {list.slice(TOP).map((m) => (
                <li key={m.brand} className="max-w-full">
                  {chip(m)}
                </li>
              ))}
            </ul>
          </details>
        ) : null}
      </Wrap>
    </section>
  );
}
