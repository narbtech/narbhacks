/**
 * Buying. Gunsemble takes no payment: a Buy button hands the customer to
 * the seller, who takes the order and the money. This module works out the
 * most direct real address on file for an item:
 *
 *  - "cart": the seller's own cart or checkout with the item already in it,
 *    built with the link format the shop's platform documents;
 *  - "shop-page": the exact product page on a shop that sells it there;
 *  - "maker-page": the exact product page of a maker not known to sell it
 *    direct (a place to see it; sellers are found separately).
 *
 * Nothing here guesses: no cart link without the shop's own identifier for
 * that exact item, and no "sells it here" without a shop record saying so.
 */
import { CartRef, MakerShop } from "../contracts";
import { makerPages, retailers } from "./index";
import { CART_REFS, MAKER_SHOPS } from "./research/maker-shops";

export type BuyKind = "cart" | "shop-page" | "maker-page";

export interface BuyOption {
  kind: BuyKind;
  sellerId: string;
  sellerName: string;
  /** Where the button goes. */
  url: string;
  /** The exact product page: the button's address, or the way back from a cart link. */
  pageUrl: string;
  /** The host the button opens, for the label under it. */
  host: string;
  /** The price listed on that page, and the day it was read. */
  priceUsd: number;
  asOf: string;
}

const hostOf = (url: string) => {
  try {
    return new URL(url).hostname;
  } catch {
    return "";
  }
};
const bare = (host: string) => host.replace(/^www\./, "");

export const makerShops: MakerShop[] = MAKER_SHOPS.flatMap((s) => {
  const p = MakerShop.safeParse(s);
  return p.success ? [p.data] : [];
});
export const cartRefs: CartRef[] = CART_REFS.flatMap((r) => {
  const p = CartRef.safeParse(r);
  return p.success ? [p.data] : [];
});
const shopByHost = new Map(makerShops.map((s) => [bare(s.host), s]));
const refById = new Map(cartRefs.map((r) => [r.id, r]));

export const makerShopFor = (url: string) => shopByHost.get(bare(hostOf(url)));

/**
 * The platform's own documented link that adds one item to the shop's cart.
 * Shopify: a cart permalink (lands on the checkout). BigCommerce: the
 * add-to-cart address (lands on the cart). WooCommerce: the add-to-cart
 * parameter on the cart page. Null for any other platform, or when the
 * identifier that platform needs is not on file.
 */
export function cartUrl(
  shop: Pick<MakerShop, "host" | "platform">,
  ref: Pick<CartRef, "variantId" | "productId" | "sku">,
  qty = 1
): string | null {
  const n = Math.max(1, Math.min(99, Math.floor(qty) || 1));
  const base = `https://${shop.host}`;
  switch (shop.platform) {
    case "shopify":
      return ref.variantId ? `${base}/cart/${ref.variantId}:${n}` : null;
    case "bigcommerce":
      if (ref.sku)
        return `${base}/cart.php?action=add&sku=${encodeURIComponent(ref.sku)}&qty=${n}`;
      return ref.productId
        ? `${base}/cart.php?action=add&product_id=${ref.productId}&qty=${n}`
        : null;
    case "woocommerce":
      return ref.variantId
        ? `${base}/cart/?add-to-cart=${ref.variantId}&quantity=${n}`
        : null;
    default:
      return null;
  }
}

/**
 * One link that loads several items into one shop's cart. Only Shopify's
 * permalink carries more than one item; every item must be on that shop.
 */
export function cartUrlForMany(
  shop: Pick<MakerShop, "host" | "platform">,
  refs: readonly Pick<CartRef, "variantId">[]
): string | null {
  if (shop.platform !== "shopify" || refs.length < 2) return null;
  const ids = refs.map((r) => r.variantId);
  if (ids.some((id) => !id)) return null;
  return `https://${shop.host}/cart/${ids.map((id) => `${id}:1`).join(",")}`;
}

/** The most direct real address on file for buying a part, or null when there is none. */
export function buyOptionFor(productId: string): BuyOption | null {
  const page = makerPages.get(productId);
  const priceUsd = page?.listing.priceUsd;
  if (!page || !priceUsd) return null;
  const { listing } = page;
  const seller = retailers.find((r) => r.id === listing.retailerId);
  const shop = makerShopFor(listing.url);
  const ref = refById.get(productId);
  const cart =
    shop?.sellsDirect && ref && bare(ref.host) === bare(shop.host)
      ? cartUrl(shop, ref)
      : null;
  const kind: BuyKind = cart
    ? "cart"
    : shop?.sellsDirect
      ? "shop-page"
      : "maker-page";
  return {
    kind,
    sellerId: listing.retailerId,
    sellerName: seller?.name ?? page.source.publisher,
    url: cart ?? listing.url,
    pageUrl: listing.url,
    host: bare(hostOf(cart ?? listing.url)),
    priceUsd,
    asOf: listing.checkedAt,
  };
}

export interface SellerGroup {
  sellerId: string;
  sellerName: string;
  host: string;
  /** Product ids, in the order given. */
  items: string[];
  /** The sum of the prices listed at that seller. */
  totalUsd: number;
  /** One link that loads every item into the seller's cart, where the platform has one. */
  cartUrl: string | null;
}

/**
 * The parts that can be bought direct, gathered by seller, so a build can
 * be bought in as few stops as possible. A part with no direct address is
 * left out: its sellers are found from its own row.
 */
export function sellerGroups(productIds: readonly string[]): SellerGroup[] {
  const groups = new Map<string, SellerGroup>();
  for (const id of productIds) {
    const o = buyOptionFor(id);
    if (!o || o.kind === "maker-page") continue;
    const g = groups.get(o.sellerId) ?? {
      sellerId: o.sellerId,
      sellerName: o.sellerName,
      host: bare(hostOf(o.pageUrl)),
      items: [],
      totalUsd: 0,
      cartUrl: null,
    };
    g.items.push(id);
    g.totalUsd += o.priceUsd;
    groups.set(o.sellerId, g);
  }
  for (const g of groups.values()) {
    const shop = shopByHost.get(g.host);
    const refs = g.items.map((id) => refById.get(id));
    g.cartUrl =
      shop && refs.every((r): r is CartRef => !!r)
        ? cartUrlForMany(shop, refs)
        : null;
  }
  return [...groups.values()].sort((a, b) => b.items.length - a.items.length);
}
