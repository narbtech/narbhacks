"use client";

import { ChevronRight, LoaderCircle, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { browseTree } from "../../catalog";
import { useStore } from "../../state/store";
import { cn } from "../kit/cn";
import { Input, Select } from "../kit/input";
import { chooseFirearm } from "./actions";
import { useHiddenIds } from "./shared";

/** Every catalog firearm, filed by class and type, with search and a brand filter. */
export function FirearmBrowser() {
  const hidden = useHiddenIds();
  const tree = useMemo(() => browseTree([...hidden.firearms]), [hidden]);
  const current = useStore((s) => s.build?.firearmId ?? null);
  const status = useStore((s) => s.status);
  const [cls, setCls] = useState<string>("all");
  const [q, setQ] = useState("");
  const [brand, setBrand] = useState("");
  const [pending, setPending] = useState<string | null>(null);

  const brands = useMemo(
    () =>
      [
        ...new Set(
          tree.flatMap((c) =>
            c.types.flatMap((t) => t.firearms.map((f) => f.brand))
          )
        ),
      ].sort(),
    [tree]
  );

  const needle = q.trim().toLowerCase();
  const shown = tree
    .filter((c) => cls === "all" || c.id === cls)
    .map((c) => ({
      ...c,
      types: c.types
        .map((t) => ({
          ...t,
          firearms: t.firearms.filter(
            (f) =>
              (!brand || f.brand === brand) &&
              (!needle ||
                `${f.brand} ${f.model} ${f.caliber} ${t.label}`
                  .toLowerCase()
                  .includes(needle))
          ),
        }))
        .filter((t) => t.firearms.length),
    }))
    .filter((c) => c.types.length);

  const count = (id: string) =>
    tree
      .filter((c) => id === "all" || c.id === id)
      .reduce(
        (n, c) => n + c.types.reduce((m, t) => m + t.firearms.length, 0),
        0
      );

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="space-y-2.5 border-b border-ink-600 p-3">
        <fieldset
          className="grid min-w-0 grid-cols-4 gap-1 rounded-md bg-ink-900 p-1"
          aria-label="Firearm class"
        >
          {[{ id: "all", label: "All" }, ...tree].map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={cls === c.id}
              onClick={() => setCls(c.id)}
              className={cn(
                "flex min-h-10 flex-col items-center justify-center rounded px-1 font-display text-[13px] font-medium tracking-wide text-fog-400 transition-colors hover:text-fog-100",
                cls === c.id && "bg-ink-700 text-fog-50"
              )}
            >
              {c.label}
              <span className="gs-num text-[10px] text-fog-500">
                {count(c.id)}
              </span>
            </button>
          ))}
        </fieldset>
        <div className="flex gap-2">
          <div className="relative min-w-0 flex-1">
            <Search
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-fog-500"
              aria-hidden="true"
            />
            <Input
              aria-label="Search firearms"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Model, brand or caliber"
              className="pl-9"
              type="search"
            />
          </div>
          <div className="w-[38%] shrink-0">
            <Select
              aria-label="Brand"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
            >
              <option value="">All brands</option>
              {brands.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </Select>
          </div>
        </div>
      </div>

      <div className="gs-scroll min-h-0 flex-1 px-3 pb-4">
        {shown.length === 0 ? (
          <p className="px-1 py-6 text-sm text-fog-400">
            No firearms match. Clear the search or choose another brand.
          </p>
        ) : null}
        {shown.map((c) => (
          <section key={c.id} className="pt-4">
            {cls === "all" ? (
              <h2 className="font-display text-lg font-semibold tracking-wide text-fog-50">
                {c.label}
              </h2>
            ) : null}
            {c.types.map((t) => (
              <div key={t.id} className="mt-2">
                <h3 className="gs-eyebrow sticky top-0 z-10 flex items-center justify-between bg-ink-850/95 py-1.5 backdrop-blur">
                  {t.label}
                  <span className="gs-num text-fog-500">
                    {t.firearms.length}
                  </span>
                </h3>
                <ul className="space-y-1">
                  {t.firearms.map((f) => {
                    const on = f.id === current;
                    const loading = pending === f.id && status === "loading";
                    return (
                      <li key={f.id}>
                        <button
                          type="button"
                          aria-current={on ? "true" : undefined}
                          onClick={async () => {
                            setPending(f.id);
                            await chooseFirearm(f.id);
                            setPending(null);
                          }}
                          className={cn(
                            "group relative flex min-h-12 w-full items-center gap-3 rounded-md border border-transparent px-3 py-2 text-left transition-colors hover:border-ink-500 hover:bg-ink-700/60",
                            on &&
                              "border-accent/50 bg-accent/10 hover:border-accent/70"
                          )}
                        >
                          <span
                            className={cn(
                              "absolute inset-y-2 left-0 w-0.5 rounded-full",
                              on ? "bg-accent" : "bg-transparent"
                            )}
                            aria-hidden="true"
                          />
                          <span className="min-w-0 flex-1">
                            <span className="block font-display text-[11px] font-semibold uppercase tracking-[0.14em] text-fog-400">
                              {f.brand}
                            </span>
                            <span className="block font-display text-[15px] font-medium leading-tight text-fog-50">
                              {f.model}
                            </span>
                            <span className="mt-0.5 block font-mono text-[11px] text-fog-400">
                              {f.caliber}
                              {f.capacity ? ` · ${f.capacity} rd` : ""}
                              {f.barrelLengthIn
                                ? ` · ${f.barrelLengthIn}" bbl`
                                : ""}
                            </span>
                          </span>
                          {loading ? (
                            <LoaderCircle
                              size={16}
                              className="animate-spin text-accent"
                              aria-label="Loading"
                            />
                          ) : on ? (
                            <span className="font-display text-[10px] font-semibold uppercase tracking-[0.14em] text-accent">
                              On screen
                            </span>
                          ) : (
                            <ChevronRight
                              size={16}
                              className="text-fog-500 group-hover:text-fog-100"
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}
