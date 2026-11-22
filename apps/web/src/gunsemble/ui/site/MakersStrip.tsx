"use client";

import { useMemo, useState } from "react";
import { firearms } from "../../catalog";
import { makers } from "../../catalog/search";
import { useTenant } from "../../state/tenant";
import { cn } from "../kit/cn";
import { useOpenFirearm } from "./HeroSearch";
import { Wrap } from "./parts";

const CAP = 28;

/** Makers on file, largest first. Each opens that maker's first researched firearm. */
export function MakersStrip() {
  const hidden = useTenant((s) => s.tenant.hiddenFirearmIds);
  const [all, setAll] = useState(false);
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

  const shown = all ? list : list.slice(0, CAP);
  const rest = list.length - shown.length;

  return (
    <section
      aria-labelledby="makers-title"
      className="border-t border-ink-700 bg-ink-900 py-10"
    >
      <Wrap>
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <h2 id="makers-title" className="gs-eyebrow text-fog-300">
            {list.length} makers on file
          </h2>
          <p className="text-xs text-fog-500">
            Firearms on file per maker. Select one to open its first researched
            firearm in the configurator.
          </p>
        </div>
        <ul className="mt-4 flex flex-wrap gap-1.5">
          {shown.map((m) => {
            const inner = (
              <>
                <span className="truncate">{m.brand}</span>
                <span className="gs-num text-fog-500">{m.count}</span>
              </>
            );
            const base =
              "inline-flex min-h-9 max-w-full items-center gap-2 rounded border border-ink-600 px-2.5 text-[13px]";
            return (
              <li key={m.brand} className="max-w-full">
                {m.target ? (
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
                )}
              </li>
            );
          })}
          {rest > 0 || all ? (
            <li>
              <button
                type="button"
                onClick={() => setAll((v) => !v)}
                className="inline-flex min-h-9 items-center rounded px-2.5 text-[13px] text-accent hover:underline"
              >
                {all ? "Show fewer" : `and ${rest} more`}
              </button>
            </li>
          ) : null}
        </ul>
      </Wrap>
    </section>
  );
}
