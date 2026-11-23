"use client";

import { CircleAlert, Info, Store } from "lucide-react";
import { getFirearm, priceOf } from "../../catalog";
import { verdictForProduct } from "../../compat/verdicts";
import type { CompatState } from "../../contracts";
import { useStore } from "../../state/store";
import type { Build, PlatformDef } from "../../types";
import { money } from "../format";
import { CompatBadge } from "../kit/badge";
import { cn } from "../kit/cn";
import { focusSlot } from "./actions";
import { ShopButton, ShopDialog } from "./ShopDialog";
import { FitDot, Price, SectionTitle } from "./shared";
import { usePageUi } from "./uiState";

/** What the build adds up to; shared by the build sheet and the simple view's summary pill. */
export function summarize(def: PlatformDef, build: Build) {
  const firearm = getFirearm(build.firearmId);
  const lines = def.slots.flatMap((slot) => {
    const product = slot.options.find((o) => o.id === build.picks[slot.id]);
    return product
      ? [
          {
            slot,
            product,
            verdict: verdictForProduct(def, build, slot, product),
          },
        ]
      : [];
  });
  // a real firearm without an MSRP on file gets no stand-in price
  const base: { amount: number; kind: "msrp" | "sample" } | null = firearm
    ? firearm.msrpUsd
      ? { amount: firearm.msrpUsd, kind: "msrp" }
      : null
    : { amount: def.base.price, kind: "sample" };
  const partsTotal = lines.reduce((n, l) => n + priceOf(l.product).amount, 0);
  const total = (base?.amount ?? 0) + partsTotal;
  const allSourced =
    (base === null || base.kind === "msrp") &&
    lines.every((l) => priceOf(l.product).kind === "msrp");
  const totalLabel = !base
    ? allSourced
      ? "Parts total at MSRP"
      : "Estimated parts total"
    : firearm
      ? allSourced
        ? "Firearm and parts at MSRP"
        : "Estimated total, firearm and parts"
      : allSourced
        ? "Total at MSRP"
        : "Estimated total";
  const counts: Record<CompatState, number> = {
    CONFIRMED: 0,
    UNVERIFIED: 0,
    INCOMPATIBLE: 0,
  };
  for (const l of lines) counts[l.verdict.state]++;
  return { firearm, lines, base, total, allSourced, totalLabel, counts };
}

/** The build sheet: what is fitted, what it adds up to, and what to know about it. */
export function BuildPanel({ quiet }: { quiet?: boolean }) {
  const def = useStore((s) => s.def);
  const build = useStore((s) => s.build);
  const notes = useStore((s) => s.assembly.notes);
  if (!def || !build)
    return <p className="p-4 text-sm text-fog-400">No build is open.</p>;
  const { firearm, lines, base, total, allSourced, totalLabel, counts } =
    summarize(def, build);

  return (
    <div className="space-y-5 p-4">
      {quiet ? (
        <ShopDialog />
      ) : (
        <section aria-label="Shop this build">
          <ShopButton />
          <p className="mt-1.5 text-xs text-fog-500">
            Opens the seller&rsquo;s own site in a new tab. Nothing is bought
            here.
          </p>
          <ShopDialog />
        </section>
      )}

      <section>
        <SectionTitle>Fit across this build</SectionTitle>
        <div className="grid grid-cols-3 gap-2">
          {(["CONFIRMED", "UNVERIFIED", "INCOMPATIBLE"] as const).map(
            (state) => (
              <div
                key={state}
                className="rounded-md border border-ink-600 px-2.5 py-2"
              >
                <p
                  className={cn(
                    "gs-num text-2xl font-semibold",
                    state === "CONFIRMED"
                      ? "text-ok"
                      : state === "UNVERIFIED"
                        ? "text-warn"
                        : "text-bad"
                  )}
                >
                  {counts[state]}
                </p>
                <p className="mt-0.5 font-display text-[11px] font-semibold uppercase tracking-[0.1em] text-fog-400">
                  {state === "CONFIRMED"
                    ? "Documented"
                    : state === "UNVERIFIED"
                      ? "Unverified"
                      : "No fit"}
                </p>
              </div>
            )
          )}
        </div>
        {counts.UNVERIFIED > 0 ? (
          <p className="mt-2 text-xs leading-relaxed text-warn">
            {counts.UNVERIFIED === 1
              ? "One part has"
              : `${counts.UNVERIFIED} parts have`}{" "}
            no documented fit on this firearm. Ask the retailer or manufacturer
            to confirm before you buy.
          </p>
        ) : null}
      </section>

      <section>
        <SectionTitle>Configuration</SectionTitle>
        <ul className="divide-y divide-ink-600/70 rounded-md border border-ink-600">
          <li className="flex items-start gap-3 px-3 py-2.5">
            <div className="min-w-0 flex-1">
              <p className="gs-eyebrow text-[10px]">
                {firearm ? "Firearm" : def.base.label}
              </p>
              <p className="text-sm text-fog-50">
                {firearm
                  ? `${firearm.brand} ${firearm.model}`
                  : def.base.detail}
              </p>
            </div>
            {base ? (
              <span className="inline-flex items-baseline gap-1.5 whitespace-nowrap">
                <span className="gs-num text-sm font-semibold text-fog-50">
                  {money(base.amount)}
                </span>
                <span className="font-display text-[10px] font-semibold uppercase tracking-[0.12em] text-fog-500">
                  {base.kind === "msrp" ? "MSRP" : "sample"}
                </span>
              </span>
            ) : (
              <span className="whitespace-nowrap font-display text-xs font-medium text-fog-400">
                See retailer
              </span>
            )}
          </li>
          {lines.map(({ slot, product, verdict }) => (
            <li key={slot.id} className="flex items-stretch">
              <button
                type="button"
                onClick={() => focusSlot(slot.id)}
                className="flex min-h-12 min-w-0 flex-1 items-start gap-3 px-3 py-2.5 text-left hover:bg-ink-700/50"
              >
                <span className="min-w-0 flex-1">
                  <span className="gs-eyebrow block text-[10px]">
                    {slot.label}
                  </span>
                  <span className="block text-sm leading-snug text-fog-50">
                    {product.brand} {product.name}
                  </span>
                  {quiet ? (
                    <FitDot state={verdict.state} className="mt-1" />
                  ) : (
                    <CompatBadge state={verdict.state} short className="mt-1" />
                  )}
                </span>
                <Price product={product} />
              </button>
              {quiet ? (
                <button
                  type="button"
                  onClick={() => usePageUi.getState().openShop(slot.id)}
                  className="flex min-h-11 w-[4.5rem] shrink-0 flex-col items-center justify-center gap-0.5 border-l border-ink-600/70 px-1 text-center text-[11px] font-medium leading-tight text-accent hover:bg-ink-700/50 active:bg-ink-600"
                >
                  <Store size={16} aria-hidden="true" />
                  Where to buy
                  <span className="sr-only">
                    : {product.brand} {product.name}
                  </span>
                </button>
              ) : null}
            </li>
          ))}
        </ul>
        <div className="mt-3 flex items-end justify-between gap-3 rounded-md bg-ink-900/70 px-3 py-3">
          <div>
            <p className="gs-eyebrow">{totalLabel}</p>
            <p className="mt-0.5 text-xs text-fog-500">
              {allSourced
                ? "Every line is a manufacturer's suggested price."
                : "Built from sample prices; your retailer sets the real ones."}
            </p>
            {firearm && !base ? (
              <p className="mt-1 text-xs text-fog-400">
                The firearm&rsquo;s price is not on file, so it is not included.
              </p>
            ) : null}
          </div>
          <p className="gs-num text-3xl font-semibold text-accent">
            {money(total)}
          </p>
        </div>
      </section>

      {notes.length ? (
        <section>
          <SectionTitle>Legal and fit notes</SectionTitle>
          <ul className="space-y-2">
            {notes.map((n) => (
              <li
                key={n.text}
                className={cn(
                  "flex gap-2 rounded-md border px-3 py-2 text-sm leading-relaxed",
                  n.level === "warn"
                    ? "border-warn/40 text-fog-100"
                    : "border-ink-600 text-fog-300"
                )}
              >
                {n.level === "warn" ? (
                  <CircleAlert
                    size={15}
                    className="mt-0.5 shrink-0 text-warn"
                    aria-label="Warning"
                  />
                ) : (
                  <Info
                    size={15}
                    className="mt-0.5 shrink-0 text-fog-400"
                    aria-label="Note"
                  />
                )}
                <span>{n.text}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
