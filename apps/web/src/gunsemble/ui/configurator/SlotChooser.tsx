"use client";

import { ArrowLeft, Ban, Check, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { priceOf } from "../../catalog";
import { partTitle } from "../../catalog/title";
import { verdictForProduct } from "../../compat/verdicts";
import type { CompatState } from "../../contracts";
import { useStore } from "../../state/store";
import type { SlotDef } from "../../types";
import { CompatBadge } from "../kit/badge";
import { Button } from "../kit/button";
import { cn } from "../kit/cn";
import { Input, Select } from "../kit/input";
import { PART_SORTS, type PartSort, sortParts, usePartSort } from "../partSort";
import { pick } from "./actions";
import { Price, useHiddenIds } from "./shared";
import { usePageUi } from "./uiState";

/** One slot's products: search, filter by brand and fit, sort by price, fit one. */
export function SlotChooser({ slot }: { slot: SlotDef }) {
  const def = useStore((s) => s.def);
  const build = useStore((s) => s.build);
  const setOpenSlot = useStore((s) => s.setOpenSlot);
  const hidden = useHiddenIds();
  const [q, setQ] = useState("");
  const [brand, setBrand] = useState("");
  const [fit, setFit] = useState<"" | CompatState>("");
  const sort = usePartSort((s) => s.sort);
  const setSort = usePartSort((s) => s.setSort);
  const highlight = usePageUi((s) => s.highlight);

  // a product picked from search: clear the filters and bring it into view
  useEffect(() => {
    if (!highlight) return;
    setQ("");
    setBrand("");
    setFit("");
    const t = window.setTimeout(() => {
      document
        .querySelector(`[data-product="${CSS.escape(highlight)}"]`)
        ?.scrollIntoView({ block: "center" });
    }, 50);
    return () => window.clearTimeout(t);
  }, [highlight]);
  if (!def || !build) return null;

  const current = build.picks[slot.id];
  const all = slot.options
    .filter((p) => p.id === current || !hidden.products.has(p.id))
    .map((p) => ({ p, v: verdictForProduct(def, build, slot, p) }));
  const brands = [...new Set(all.map((x) => x.p.brand))].sort();
  const needle = q.trim().toLowerCase();
  const rows = all.filter(
    ({ p, v }) =>
      (!brand || p.brand === brand) &&
      (!fit || v.state === fit) &&
      (!needle || partTitle(p).toLowerCase().includes(needle))
  );
  const sorted = sortParts(rows, sort, ({ p }) => ({
    name: p.name,
    brand: p.brand,
    price: priceOf(p).amount,
  }));

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="space-y-2.5 border-b border-ink-600 p-3">
        <div className="flex items-start gap-2">
          <Button
            size="icon-sm"
            variant="ghost"
            aria-label="Back to all slots"
            onClick={() => setOpenSlot(null)}
            className="mt-0.5 h-10 w-10"
          >
            <ArrowLeft size={16} />
          </Button>
          <div className="min-w-0 flex-1">
            <p className="gs-eyebrow">{slot.section}</p>
            <h2 className="font-display text-lg font-semibold leading-tight text-fog-50">
              {slot.label}
            </h2>
            {slot.hint ? (
              <p className="mt-0.5 text-xs leading-relaxed text-fog-400">
                {slot.hint}
              </p>
            ) : null}
          </div>
        </div>
        <div className="relative block">
          <Search
            size={15}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-fog-500"
            aria-hidden="true"
          />
          <Input
            aria-label={`Search ${slot.label.toLowerCase()} options`}
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={`Search ${all.length} options`}
            className="pl-9"
          />
        </div>
        <div className="grid grid-cols-3 gap-2">
          <div>
            <Select
              aria-label="Brand"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              className="h-9 px-2 text-xs"
            >
              <option value="">All brands</option>
              {brands.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <Select
              aria-label="Fit status"
              value={fit}
              onChange={(e) => setFit(e.target.value as "" | CompatState)}
              className="h-9 px-2 text-xs"
            >
              <option value="">Any fit</option>
              <option value="CONFIRMED">Documented fit</option>
              <option value="UNVERIFIED">Not verified</option>
              <option value="INCOMPATIBLE">Does not fit</option>
            </Select>
          </div>
          <div>
            <Select
              aria-label="Sort attachments"
              value={sort}
              onChange={(e) => setSort(e.target.value as PartSort)}
              className="h-9 px-2 text-xs"
            >
              {PART_SORTS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </Select>
          </div>
        </div>
      </div>

      <ul className="gs-scroll min-h-0 flex-1 space-y-1 p-3">
        {slot.optional ? (
          <li>
            <button
              type="button"
              aria-pressed={current === null}
              onClick={() => pick(slot.id, null)}
              className={cn(
                "flex min-h-12 w-full items-center gap-3 rounded-md border px-3 py-2 text-left transition-colors",
                current === null
                  ? "border-accent/60 bg-accent/10"
                  : "border-ink-600/70 hover:border-ink-500 hover:bg-ink-700/60"
              )}
            >
              <span className="flex-1 text-sm text-fog-100">None</span>
              <span className="text-xs text-fog-500">
                Leave this slot empty
              </span>
              {current === null ? (
                <Check size={16} className="text-accent" aria-label="Fitted" />
              ) : null}
            </button>
          </li>
        ) : null}
        {rows.length === 0 ? (
          <li className="px-1 py-6 text-sm text-fog-400">
            Nothing matches these filters.
          </li>
        ) : null}
        {sorted.map(({ p, v }) => {
          const on = p.id === current;
          const blocked = v.state === "INCOMPATIBLE" && !on;
          return (
            <li key={p.id} data-product={p.id}>
              <button
                type="button"
                aria-pressed={on}
                disabled={blocked}
                onClick={() => pick(slot.id, p.id)}
                className={cn(
                  "w-full rounded-md border px-3 py-2.5 text-left transition-colors",
                  highlight === p.id &&
                    "ring-2 ring-accent ring-offset-2 ring-offset-ink-850",
                  on
                    ? "border-accent/60 bg-accent/10"
                    : "border-ink-600/70 hover:border-ink-500 hover:bg-ink-700/60",
                  blocked &&
                    "cursor-not-allowed border-dashed opacity-70 hover:border-ink-600/70 hover:bg-transparent"
                )}
              >
                <span className="flex items-start gap-3">
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-[11px] font-semibold uppercase tracking-[0.14em] text-fog-400">
                      {p.brand}
                    </span>
                    <span className="block text-sm leading-snug text-fog-50">
                      {p.name}
                    </span>
                  </span>
                  <Price product={p} className="pt-3" />
                </span>
                <span className="mt-1.5 flex flex-wrap items-center gap-2">
                  <CompatBadge state={v.state} short />
                  {on ? (
                    <span className="inline-flex items-center gap-1 font-display text-[11px] font-semibold uppercase tracking-[0.12em] text-accent">
                      <Check size={12} aria-hidden="true" /> Fitted
                    </span>
                  ) : null}
                </span>
                {blocked ? (
                  <span className="mt-1.5 flex gap-1.5 text-xs leading-snug text-bad">
                    <Ban
                      size={13}
                      className="mt-px shrink-0"
                      aria-hidden="true"
                    />
                    {v.reasons.find(
                      (r) =>
                        r.code === "rule.blocked" ||
                        r.code.endsWith("incompatible") ||
                        r.code.endsWith("mismatch")
                    )?.text ?? v.headline}
                  </span>
                ) : null}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
