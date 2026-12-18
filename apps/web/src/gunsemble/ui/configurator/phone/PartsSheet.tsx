"use client";

import { Check } from "lucide-react";
import { useEffect, useRef } from "react";
import { getFirearm, priceOf } from "../../../catalog";
import { verdictForProduct } from "../../../compat/verdicts";
import { FINISHES } from "../../../materials";
import { useStore } from "../../../state/store";
import type { SlotDef } from "../../../types";
import { cn } from "../../kit/cn";
import { sortParts, usePartSort } from "../../partSort";
import { StateFlagChip } from "../../ShipState";
import { SortControl } from "../../SortControl";
import { pick } from "../actions";
import { type GroupId, groupLabel, groupsFor } from "../categories";
import { GROUP_ICONS } from "../categoryIcons";
import { FinishSwatches } from "../FinishSwatches";
import { SlotOptions } from "../SlotOptions";
import { FitDot, Price, useHiddenIds } from "../shared";
import { type Snap, usePageUi } from "../uiState";

/** The chosen category's slots: a row of slot chips and the options to swipe through. */
export function PartsSheetBody({
  group,
  slotId,
  snap,
}: {
  group: GroupId;
  slotId: string | null;
  snap: Snap;
}) {
  const def = useStore((s) => s.def);
  const setDrawer = usePageUi((s) => s.setDrawer);
  if (!def) return null;
  if (group === "finish")
    return (
      <div className="px-4 pb-6 pt-2">
        <FinishSwatches />
      </div>
    );
  const slots = groupsFor(def).find((g) => g.id === group)?.slots ?? [];
  const active = slots.find((s) => s.id === slotId) ?? slots[0];
  if (!active)
    return (
      <p className="px-4 py-3 text-sm text-fog-400">
        Nothing to change here on this firearm.
      </p>
    );
  return (
    <div className="pb-6">
      {/* the slots of this category on the left, the order of the cards on the right */}
      <div className="flex items-center gap-2 pb-2 pl-4 pr-3 pt-1">
        {slots.length > 1 ? (
          <div className="flex min-w-0 flex-1 gap-1.5 overflow-x-auto [scrollbar-width:none]">
            {slots.map((s) => (
              <button
                key={s.id}
                type="button"
                aria-pressed={s.id === active.id}
                onClick={() => setDrawer({ kind: "group", group, slot: s.id })}
                className={cn(
                  "min-h-10 shrink-0 rounded-full border px-3.5 text-sm transition-colors active:bg-accent/30",
                  s.id === active.id
                    ? "border-accent bg-accent/15 text-fog-50"
                    : "border-ink-500 text-fog-300"
                )}
              >
                {s.label}
              </button>
            ))}
          </div>
        ) : (
          <p className="min-w-0 flex-1 truncate text-sm text-fog-400">
            {active.label}
          </p>
        )}
        <SortControl variant="pill" />
      </div>
      <OptionCarousel slot={active} />
      {snap !== "peek" ? (
        <div className="mt-3 space-y-1 border-t border-ink-600/70 px-2 pt-2">
          <p className="px-2 pb-1 text-xs text-fog-500">
            All choices, with fit details and where to buy
          </p>
          {slots.map((s) => (
            <SlotOptions
              key={s.id}
              slot={s}
              open={s.id === active.id}
              onToggle={() =>
                setDrawer({
                  kind: "group",
                  group,
                  slot: s.id === active.id ? null : s.id,
                })
              }
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}

/**
 * Show why an option does not fit: lift the sheet off peek so the full list
 * is on screen, unfold that option's details there and bring them into view.
 */
function explain(productId: string) {
  const ui = usePageUi.getState();
  usePageUi.setState({
    snap: ui.snap === "peek" ? "half" : ui.snap,
    optionDetails: productId,
  });
  window.setTimeout(() => {
    document
      .querySelector<HTMLElement>(`[data-product="${CSS.escape(productId)}"]`)
      ?.scrollIntoView({ block: "start", behavior: "smooth" });
  }, 120);
}

/** One slot's options as large cards in a row; swipe sideways, tap to fit. */
function OptionCarousel({ slot }: { slot: SlotDef }) {
  const def = useStore((s) => s.def);
  const build = useStore((s) => s.build);
  const hidden = useHiddenIds();
  const row = useRef<HTMLFieldSetElement>(null);
  const current = build?.picks[slot.id] ?? null;
  const sort = usePartSort((s) => s.sort);

  // bring the fitted option into view when the slot changes
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the slot changes
  useEffect(() => {
    row.current
      ?.querySelector<HTMLElement>('[aria-pressed="true"]')
      ?.scrollIntoView({ inline: "center", block: "nearest" });
  }, [slot.id]);

  // a new order starts from its first card
  const firstSort = useRef(sort);
  useEffect(() => {
    if (firstSort.current === sort) return;
    firstSort.current = sort;
    row.current?.scrollTo({ left: 0 });
  }, [sort]);

  if (!def || !build) return null;
  const options = sortParts(
    slot.options.filter((p) => p.id === current || !hidden.products.has(p.id)),
    sort,
    (p) => ({ name: p.name, brand: p.brand, price: priceOf(p).amount })
  );
  return (
    <fieldset
      ref={row}
      className="flex min-w-0 snap-x snap-mandatory gap-2 overflow-x-auto overscroll-x-contain px-4 pb-1 [scrollbar-width:none]"
      aria-label={`${slot.label} options`}
    >
      {slot.optional ? (
        <button
          type="button"
          aria-pressed={current === null}
          onClick={() => pick(slot.id, null)}
          className={cn(
            "flex h-[120px] w-[116px] shrink-0 snap-start flex-col justify-center rounded-xl border px-3 text-left transition-transform active:scale-[0.97]",
            current === null
              ? "border-accent bg-accent/15"
              : "border-ink-600 bg-ink-800"
          )}
        >
          <span className="text-sm text-fog-100">None</span>
          <span className="mt-1 text-xs text-fog-500">Leave empty</span>
        </button>
      ) : null}
      {options.map((p) => {
        const on = p.id === current;
        const v = verdictForProduct(def, build, slot, p);
        const blocked = v.state === "INCOMPATIBLE" && !on;
        return (
          <button
            key={p.id}
            type="button"
            aria-pressed={on}
            // a blocked option cannot be fitted; its card says so and a tap shows why
            data-blocked={blocked || undefined}
            aria-label={
              blocked
                ? `${p.name}, ${p.brand}. Does not fit. Show why.`
                : undefined
            }
            onClick={() => (blocked ? explain(p.id) : pick(slot.id, p.id))}
            className={cn(
              "relative flex h-[120px] w-[188px] shrink-0 snap-start flex-col rounded-xl border px-3 py-2.5 text-left transition-transform active:scale-[0.97]",
              on ? "border-accent bg-accent/15" : "border-ink-600 bg-ink-800",
              blocked && "opacity-60"
            )}
          >
            <span className="line-clamp-2 text-sm leading-snug text-fog-50">
              {p.name}
            </span>
            <span className="mt-0.5 flex items-center justify-between gap-2">
              <span className="truncate text-xs text-fog-400">{p.brand}</span>
              {blocked ? (
                <span className="shrink-0 text-xs text-fog-100 underline underline-offset-2">
                  Why?
                </span>
              ) : null}
            </span>
            <StateFlagChip product={p} compact className="mt-0.5 max-w-full" />
            <span className="mt-auto flex items-end justify-between gap-2">
              <FitDot state={v.state} />
              <Price product={p} stacked />
            </span>
            {on ? (
              <Check
                size={15}
                className="absolute right-2 top-2 text-accent"
                aria-label="Fitted"
              />
            ) : null}
          </button>
        );
      })}
    </fieldset>
  );
}

/** Large tiles, one per category: icon, name, and what is fitted now. */
export function CategoryTiles() {
  const def = useStore((s) => s.def);
  const build = useStore((s) => s.build);
  const ui = usePageUi.getState();
  const groups = groupsFor(def);
  const firearm = getFirearm(build?.firearmId);
  const describe = (id: GroupId, slots: SlotDef[]): string => {
    if (id === "firearm")
      return firearm ? `${firearm.brand} ${firearm.model}` : (def?.name ?? "");
    if (id === "finish") {
      const zone = def?.finishZones[0];
      return zone
        ? (FINISHES[build?.finishes[zone.id] ?? zone.defaultId]?.label ?? "")
        : "";
    }
    const fitted = slots.flatMap((s) => {
      const p = s.options.find((o) => o.id === build?.picks[s.id]);
      return p ? [p] : [];
    });
    if (slots.length === 1)
      return fitted[0] ? `${fitted[0].brand} ${fitted[0].name}` : "None fitted";
    return `${fitted.length} of ${slots.length} fitted`;
  };
  return (
    <div className="grid grid-cols-2 gap-2 px-3 pb-6 pt-1 min-[560px]:grid-cols-3">
      {groups.map((g) => {
        const Icon = GROUP_ICONS[g.id];
        return (
          <button
            key={g.id}
            type="button"
            onClick={() =>
              g.id === "firearm"
                ? ui.setBrowserOpen(true)
                : ui.setDrawer({ kind: "group", group: g.id, slot: null })
            }
            className="flex min-h-[104px] flex-col items-start gap-1.5 rounded-xl border border-ink-600 bg-ink-800 p-3 text-left transition-transform active:scale-[0.97] active:bg-ink-700"
          >
            <Icon size={22} className="text-accent" aria-hidden="true" />
            <span className="font-display text-base font-medium text-fog-50">
              {groupLabel(g.id)}
            </span>
            <span className="line-clamp-2 text-xs leading-snug text-fog-400">
              {describe(g.id, g.slots)}
            </span>
          </button>
        );
      })}
    </div>
  );
}
