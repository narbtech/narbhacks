import { priceOf } from "../../catalog";
import { noPrice } from "../format";
import { type PartSort, sortParts } from "../partSort";

/** What the shop list needs to order a fitted part. */
export interface ShopLineInput {
  slot: { id: string };
  product: { id: string; brand: string; name: string; price: number };
}

/**
 * A fitted option with no price on file is not something to shop for: it
 * ships as part of the firearm ("Factory compact frame") or only changes
 * how the model is shown ("Action open"). Those are named, not offered.
 */
export function shoppable<T extends ShopLineInput>(
  lines: readonly T[]
): { toBuy: T[]; notListed: T[] } {
  const toBuy: T[] = [];
  const notListed: T[] = [];
  for (const l of lines)
    (noPrice(priceOf(l.product)) ? notListed : toBuy).push(l);
  return { toBuy, notListed };
}

/**
 * The fitted parts in the order the shop list shows them: build order by
 * default, otherwise the site-wide sort (price uses the price that is shown).
 */
export function orderShopLines<T extends ShopLineInput>(
  lines: readonly T[],
  sort: PartSort
): T[] {
  return sortParts(lines, sort, (l) => ({
    name: l.product.name,
    brand: l.product.brand,
    price: priceOf(l.product).amount,
  }));
}
