import type { Build, PlatformDef } from "../types";
import { getFirearm, priceOf } from "./index";

export interface BuildPrice {
  /** The firearm itself. Null when a real firearm has no MSRP on file. */
  base: { amount: number; kind: "msrp" | "sample" } | null;
  partsTotal: number;
  total: number;
  /** Every figure in the total is a maker's suggested price. */
  allSourced: boolean;
}

/**
 * What a build adds up to. One sum, used wherever a total is shown, so
 * the build sheet, the compare table and the chat never disagree.
 */
export function buildPrice(def: PlatformDef, build: Build): BuildPrice {
  const firearm = getFirearm(build.firearmId);
  // a real firearm without an MSRP on file gets no stand-in price
  const base: BuildPrice["base"] = firearm
    ? firearm.msrpUsd
      ? { amount: firearm.msrpUsd, kind: "msrp" }
      : null
    : { amount: def.base.price, kind: "sample" };
  let partsTotal = 0;
  let allSourced = base === null || base.kind === "msrp";
  for (const slot of def.slots) {
    const id = build.picks[slot.id];
    const product = id ? slot.options.find((o) => o.id === id) : undefined;
    if (!product) continue;
    const p = priceOf(product);
    partsTotal += p.amount;
    if (p.kind !== "msrp") allSourced = false;
  }
  return {
    base,
    partsTotal,
    total: (base?.amount ?? 0) + partsTotal,
    allSourced,
  };
}
