import type { z } from "zod";
import type { CartRef, MakerShop } from "../../contracts";

/**
 * How each maker's own online shop sells the parts we link to, read from
 * the product pages already on file (2026-11-23). No cart, checkout or
 * account address was ever requested: only what a product page shows.
 *
 * `sellsDirect` is true only where the product page itself carries an
 * add-to-cart control. A maker with no entry here is treated as not known
 * to sell direct, and its page is offered as a place to see the item.
 */
export const MAKER_SHOPS: z.input<typeof MakerShop>[] = [
  {
    host: "magpul.com",
    publisher: "Magpul",
    platform: "magento",
    sellsDirect: true,
    evidence:
      "Product pages carry form#product_addtocart_form with a quantity box, 'In stock' and a price. Adding to the cart is a form post with a per-visit key, so there is no link that pre-loads the cart.",
    checkedAt: "2026-11-23",
  },
];

/**
 * The shop's own identifier for one exact item, for the platforms that
 * document an add-to-cart link (Shopify, BigCommerce, WooCommerce). An item
 * whose variant (colour, size) could not be told from the catalog's name has
 * no entry: nothing is picked for the customer.
 */
export const CART_REFS: z.input<typeof CartRef>[] = [];
