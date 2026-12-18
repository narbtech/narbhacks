"use client";

import { Check, ChevronDown, Search } from "lucide-react";
import { useState } from "react";
import { priceOf } from "../../catalog";
import { partTitle } from "../../catalog/title";
import { verdictForProduct } from "../../compat/verdicts";
import type { Verdict } from "../../contracts";
import { useStore } from "../../state/store";
import type { Product, SlotDef } from "../../types";
import { cn } from "../kit/cn";
import { Input } from "../kit/input";
import { sortParts, usePartSort } from "../partSort";
import { ShipStateSelect, StateFlagChip, tagsOf } from "../ShipState";
import { SortControl } from "../SortControl";
import { pick } from "./actions";
import { FindPanel } from "./FindPanel";
import { FitmentBlock } from "./FitmentBlock";
import { FitDot, nounFor, Price, productTarget, useHiddenIds } from "./shared";
import { usePageUi } from "./uiState";

const FIRST = 6;
const FILTER_OVER = 12;

/**
 * One slot as a single row showing what is fitted; opened, it lists the
 * options in place: the fitted one, six more, then the rest on request.
 */
export function SlotOptions({
  slot,
  open,
  onToggle,
}: {
  slot: SlotDef;
  open: boolean;
  onToggle(): void;
}) {
  const def = useStore((s) => s.def);
  const build = useStore((s) => s.build);
  const highlight = usePageUi((s) => s.highlight);
  const hidden = useHiddenIds();
  const [all, setAll] = useState(false);
  const [q, setQ] = useState("");
  const sort = usePartSort((s) => s.sort);
  if (!def || !build) return null;

  const current = build.picks[slot.id] ?? null;
  const fitted = slot.options.find((o) => o.id === current);
  const options = slot.options.filter(
    (p) => p.id === current || !hidden.products.has(p.id)
  );
  const regulated = options.some((p) => tagsOf(p).length > 0);
  const needle = q.trim().toLowerCase();
  // in the default order the fitted option leads; a chosen order is kept strictly
  const ordered = (
    sort === "default"
      ? [
          ...options.filter((p) => p.id === current),
          ...options.filter((p) => p.id === highlight && p.id !== current),
          ...options.filter((p) => p.id !== current && p.id !== highlight),
        ]
      : sortParts(options, sort, (p) => ({
          name: p.name,
          brand: p.brand,
          price: priceOf(p).amount,
        }))
  ).filter((p) => !needle || partTitle(p).toLowerCase().includes(needle));
  // a product pointed out from search must not sit under "Show all"
  const buried =
    !!highlight && ordered.findIndex((p) => p.id === highlight) > FIRST;
  const shown = all || needle || buried ? ordered : ordered.slice(0, FIRST + 1);
  const bodyId = `slot-${slot.id}-options`;

  return (
    <div className={cn("rounded-lg", open && "bg-ink-900/50")}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={bodyId}
        onClick={onToggle}
        className="flex min-h-14 w-full items-center gap-3 rounded-lg px-3 py-2 text-left hover:bg-ink-700/50"
      >
        <span className="min-w-0 flex-1">
          <span className="block text-xs text-fog-400">{slot.label}</span>
          <span
            className={cn(
              "block text-[15px] leading-snug",
              fitted ? "text-fog-50" : "text-fog-500"
            )}
          >
            {fitted ? partTitle(fitted) : "None"}
          </span>
        </span>
        <ChevronDown
          size={16}
          className={cn(
            "shrink-0 text-fog-500 transition-transform",
            open && "rotate-180"
          )}
          aria-hidden="true"
        />
      </button>
      {open ? (
        <div id={bodyId} className="space-y-1.5 px-2 pb-3">
          {slot.hint ? (
            <p className="px-1 pb-1 text-xs leading-relaxed text-fog-500">
              {slot.hint}
            </p>
          ) : null}
          {options.length > 1 ? (
            <div className="flex flex-wrap items-center justify-end gap-2 px-1 pb-1">
              {options.length > FILTER_OVER ? (
                <div className="relative min-w-[9rem] flex-1">
                  <Search
                    size={14}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-fog-500"
                    aria-hidden="true"
                  />
                  <Input
                    aria-label={`Filter ${slot.label.toLowerCase()} options`}
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder={`Filter ${options.length} options`}
                    className="h-9 pl-8"
                  />
                </div>
              ) : null}
              <SortControl />
            </div>
          ) : null}
          {regulated ? (
            <div className="flex flex-wrap items-center justify-between gap-2 px-1 pb-1">
              <ShipStateSelect />
              <p className="basis-full text-[11px] leading-snug text-fog-500">
                Some of these are restricted in some states. Choose yours to see
                what sellers on file say.
              </p>
            </div>
          ) : null}
          {shown.map((p) => (
            <OptionRow
              key={p.id}
              slot={slot}
              product={p}
              on={p.id === current}
              highlighted={p.id === highlight}
              verdict={verdictForProduct(def, build, slot, p)}
            />
          ))}
          {!needle && !buried && ordered.length > FIRST + 1 ? (
            <button
              type="button"
              onClick={() => setAll((a) => !a)}
              className="min-h-10 w-full rounded-md px-3 text-left text-sm text-accent hover:bg-ink-700/60"
            >
              {all ? "Show fewer" : `Show all ${ordered.length}`}
            </button>
          ) : null}
          {needle && !ordered.length ? (
            <p className="px-2 py-2 text-sm text-fog-400">Nothing matches.</p>
          ) : null}
          {slot.optional && current ? (
            <button
              type="button"
              onClick={() => pick(slot.id, null)}
              className="min-h-10 rounded-md px-3 text-sm text-fog-300 hover:bg-ink-700/60 hover:text-fog-50"
            >
              Remove
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function OptionRow({
  slot,
  product,
  on,
  highlighted,
  verdict,
}: {
  slot: SlotDef;
  product: Product;
  on: boolean;
  highlighted: boolean;
  verdict: Verdict;
}) {
  const details = usePageUi((s) => s.optionDetails === product.id);
  const build = useStore((s) => s.build);
  const blocked = verdict.state === "INCOMPATIBLE" && !on;
  return (
    <div
      data-product={product.id}
      className={cn(
        "rounded-md border",
        on ? "border-accent/60 bg-accent/10" : "border-transparent",
        highlighted && !on && "border-accent/40"
      )}
    >
      <div className="flex items-stretch">
        <button
          type="button"
          aria-pressed={on}
          disabled={blocked}
          onClick={() => pick(slot.id, product.id)}
          className={cn(
            "flex min-h-12 min-w-0 flex-1 items-start gap-2.5 rounded-md px-3 py-2 text-left",
            !on && "hover:bg-ink-700/60",
            blocked && "cursor-not-allowed opacity-60 hover:bg-transparent"
          )}
        >
          <span className="min-w-0 flex-1">
            <span className="block text-sm leading-snug text-fog-50">
              {product.name}
            </span>
            <span className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5">
              <span className="text-xs text-fog-400">{product.brand}</span>
              <FitDot state={verdict.state} />
            </span>
            <StateFlagChip product={product} className="mt-0.5" />
          </span>
          <span className="flex flex-col items-end gap-1">
            <Price product={product} />
            {on ? (
              <Check size={15} className="text-accent" aria-label="Fitted" />
            ) : null}
          </span>
        </button>
        <button
          type="button"
          aria-expanded={details}
          onClick={() =>
            usePageUi.getState().setOptionDetails(details ? null : product.id)
          }
          className="shrink-0 rounded-md px-2.5 text-xs text-fog-400 hover:bg-ink-700/60 hover:text-fog-100"
        >
          Details
        </button>
      </div>
      {details ? (
        <div className="space-y-4 border-t border-ink-600/70 px-3 py-3">
          {product.blurb ? (
            <p className="text-sm leading-relaxed text-fog-300">
              {product.blurb}
            </p>
          ) : null}
          <FitmentBlock verdict={verdict} />
          <section>
            <h4 className="gs-eyebrow mb-2">
              Take me to this {nounFor(product.category ?? slot.category)}
            </h4>
            <FindPanel
              target={productTarget(product, slot.category)}
              firearmId={build?.firearmId ?? null}
            />
          </section>
        </div>
      ) : null}
    </div>
  );
}
