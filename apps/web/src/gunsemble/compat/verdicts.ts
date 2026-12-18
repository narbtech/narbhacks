/**
 * Verdicts for what the UI shows: glue between the catalog, a platform's own
 * rules and the engine. Everything that displays fit goes through here.
 */

import { getFirearm, getResearch } from "../catalog";
import { partTitle } from "../catalog/title";
import type { CatalogItem, Verdict } from "../contracts";
import type { Build, PlatformDef, Product, SlotDef } from "../types";
import { evaluate, familiesOf, subjectFor, targetFor } from "./engine";

/** Fit of one of a slot's products on the current build. */
export function verdictForProduct(
  def: PlatformDef,
  build: Build,
  slot: SlotDef,
  product: Product
): Verdict {
  const firearm = getFirearm(build.firearmId);
  // the part already fitted is not re-tested against the platform's swap rules
  const ruleBlock =
    build.picks[slot.id] === product.id
      ? null
      : def.blocked(build, slot.id, product);
  return evaluate(
    subjectFor(product, getResearch(product.id)),
    targetFor(def.id, slot, firearm),
    ruleBlock
  );
}

/** Fit of a catalog-only item (ammunition, springs, slings) with the current firearm. */
export function verdictForItem(
  item: CatalogItem,
  def: PlatformDef,
  build: Build
): Verdict {
  const firearm = getFirearm(build.firearmId);
  return evaluate(
    {
      id: item.id,
      name: partTitle(item),
      requires: item.requires,
      fitments: item.fitments,
      caliber: item.category === "ammunition" ? item.caliber : undefined,
    },
    {
      platform: def.id,
      slotId: item.category,
      slotLabel: "Accessory",
      offers: [],
      families: familiesOf(def.id, firearm),
      firearm,
    }
  );
}
