"use client";

import { ChevronRight, Package, Repeat2 } from "lucide-react";
import { getFirearm, itemsFor } from "../../catalog";
import { partTitle } from "../../catalog/title";
import { verdictForItem, verdictForProduct } from "../../compat/verdicts";
import { PRODUCT_CATEGORIES } from "../../contracts";
import { useStore } from "../../state/store";
import type { SlotDef } from "../../types";
import { CompatBadge } from "../kit/badge";
import { Button } from "../kit/button";
import { cn } from "../kit/cn";
import { focusSlot } from "./actions";
import { FinishSwatches } from "./FinishSwatches";
import { SlotChooser } from "./SlotChooser";
import { useHiddenIds } from "./shared";
import { usePageUi } from "./uiState";
import { VariantPicker } from "./VariantPicker";

/** The current platform's slots as a loadout, plus supplies and finishes. */
export function LoadoutPanel() {
  const def = useStore((s) => s.def);
  const build = useStore((s) => s.build);
  const openSlot = useStore((s) => s.openSlot);
  const browse = usePageUi((s) => s.browse);

  if (!def || !build) {
    return (
      <div className="p-4 text-sm text-fog-400">
        <p>No firearm is open yet.</p>
        <Button className="mt-3" variant="outline" onClick={() => browse()}>
          Choose a firearm
        </Button>
      </div>
    );
  }
  const slot = openSlot ? def.slots.find((s) => s.id === openSlot) : undefined;
  if (slot) return <SlotChooser key={slot.id} slot={slot} />;

  const firearm = getFirearm(build.firearmId);
  const sections = [...new Set(def.slots.map((s) => s.section))];

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-start gap-3 border-b border-ink-600 px-3 py-2.5">
        <div className="min-w-0 flex-1">
          <p className="gs-eyebrow">Loadout</p>
          <p className="truncate font-display text-[15px] font-medium text-fog-50">
            {firearm ? `${firearm.brand} ${firearm.model}` : def.name}
          </p>
          {firearm ? (
            <VariantPicker firearm={firearm} className="mt-1.5" />
          ) : null}
          {firearm?.status === "listed" ? (
            <p className="mt-1.5 text-xs leading-relaxed text-fog-500">
              On file by name only. Fit results are unverified; see Details.
            </p>
          ) : null}
        </div>
        <Button size="sm" variant="outline" onClick={() => browse()}>
          <Repeat2 size={14} aria-hidden="true" />
          Change firearm
        </Button>
      </div>
      <div className="gs-scroll min-h-0 flex-1 px-3 pb-4">
        {sections.map((section) => (
          <section key={section} className="pt-3">
            <h3 className="gs-eyebrow mb-1.5">{section}</h3>
            <ul className="space-y-1">
              {def.slots
                .filter((s) => s.section === section)
                .map((s) => (
                  <SlotRow key={s.id} slot={s} />
                ))}
            </ul>
          </section>
        ))}
        <Supplies />
        <section className="pt-4">
          <h3 className="gs-eyebrow mb-1.5">Finish</h3>
          <FinishSwatches />
        </section>
      </div>
    </div>
  );
}

function SlotRow({ slot }: { slot: SlotDef }) {
  const def = useStore((s) => s.def);
  const build = useStore((s) => s.build);
  if (!def || !build) return null;
  const pick = build.picks[slot.id];
  const product = slot.options.find((o) => o.id === pick);
  const verdict = product ? verdictForProduct(def, build, slot, product) : null;
  return (
    <li>
      <button
        type="button"
        onClick={() => focusSlot(slot.id)}
        className="group flex min-h-12 w-full items-center gap-3 rounded-md border border-ink-600/70 bg-ink-900/40 px-3 py-2 text-left transition-colors hover:border-ink-500 hover:bg-ink-700/60"
      >
        <span
          className={cn(
            "grid h-7 w-7 shrink-0 place-items-center rounded-full border font-display text-sm",
            product
              ? "border-accent/60 text-accent"
              : "border-dashed border-ink-500 text-fog-500"
          )}
          aria-hidden="true"
        >
          {product ? <span className="h-2 w-2 rounded-full bg-accent" /> : "+"}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-display text-[11px] font-semibold uppercase tracking-[0.14em] text-fog-400">
            {slot.label}
          </span>
          <span
            className={cn(
              "block text-sm leading-snug",
              product ? "text-fog-50" : "text-fog-500"
            )}
          >
            {product ? partTitle(product) : "Empty"}
          </span>
          {verdict ? (
            <CompatBadge state={verdict.state} short className="mt-1" />
          ) : null}
        </span>
        <ChevronRight
          size={16}
          className="shrink-0 text-fog-500 group-hover:text-fog-100"
          aria-hidden="true"
        />
      </button>
    </li>
  );
}

export function Supplies() {
  const def = useStore((s) => s.def);
  const build = useStore((s) => s.build);
  const itemId = usePageUi((s) => s.itemId);
  const showItem = usePageUi((s) => s.showItem);
  const hidden = useHiddenIds();
  if (!def || !build) return null;
  const items = itemsFor(getFirearm(build.firearmId), def.id).filter(
    (i) => !hidden.products.has(i.id)
  );
  if (!items.length) return null;
  return (
    <section className="pt-4">
      <h3 className="gs-eyebrow mb-1">Supplies</h3>
      <p className="mb-2 text-xs text-fog-500">
        Catalog items for this firearm. They have no 3D model; choose one to
        read its details.
      </p>
      <ul className="space-y-1">
        {items.map((item) => {
          const v = verdictForItem(item, def, build);
          return (
            <li key={item.id}>
              <button
                type="button"
                aria-pressed={itemId === item.id}
                onClick={() => showItem(item.id)}
                className={cn(
                  "flex min-h-12 w-full items-center gap-3 rounded-md border border-transparent px-3 py-2 text-left transition-colors hover:border-ink-500 hover:bg-ink-700/60",
                  itemId === item.id && "border-accent/50 bg-accent/10"
                )}
              >
                <Package
                  size={16}
                  className="shrink-0 text-fog-500"
                  aria-hidden="true"
                />
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-[11px] font-semibold uppercase tracking-[0.14em] text-fog-400">
                    {PRODUCT_CATEGORIES[item.category]}
                  </span>
                  <span className="block text-sm leading-snug text-fog-50">
                    {partTitle(item)}
                  </span>
                </span>
                <CompatBadge state={v.state} short />
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
