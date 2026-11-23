import { priceOf } from "../../catalog";
import { type PartSort, sortParts } from "../partSort";

/** What the shop list needs to order a fitted part. */
export interface ShopLineInput {
  slot: { id: string };
  product: { id: string; brand: string; name: string; price: number };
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
