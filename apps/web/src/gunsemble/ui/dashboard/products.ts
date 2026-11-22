import { getResearch, priceOf } from "../../catalog";
import {
  type PlatformId,
  PRODUCT_CATEGORIES,
  type ProductCategoryId,
  type ProductResearch,
} from "../../contracts";
import type { PlatformDef } from "../../types";

export interface MergedProduct {
  id: string;
  brand: string;
  name: string;
  slotLabels: string[];
  category: ProductCategoryId | null;
  categoryLabel: string;
  platforms: { id: PlatformId; short: string }[];
  price: { amount: number; kind: "msrp" | "sample" };
  research: ProductResearch | undefined;
}

/** Each product once, with every platform that carries it. */
export function mergeProducts(defs: PlatformDef[]): MergedProduct[] {
  const map = new Map<string, MergedProduct>();
  for (const def of defs) {
    for (const slot of def.slots) {
      for (const p of slot.options) {
        const category = p.category ?? slot.category ?? null;
        let m = map.get(p.id);
        if (!m) {
          const price = priceOf(p);
          m = {
            id: p.id,
            brand: p.brand,
            name: p.name,
            slotLabels: [],
            category,
            categoryLabel: category
              ? PRODUCT_CATEGORIES[category]
              : "Uncategorised",
            platforms: [],
            price: { amount: price.amount, kind: price.kind },
            research: getResearch(p.id),
          };
          map.set(p.id, m);
        }
        if (!m.slotLabels.includes(slot.label)) m.slotLabels.push(slot.label);
        if (!m.platforms.some((x) => x.id === def.id))
          m.platforms.push({ id: def.id, short: def.short });
      }
    }
  }
  return [...map.values()].sort((a, b) =>
    `${a.brand} ${a.name}`.localeCompare(`${b.brand} ${b.name}`)
  );
}
