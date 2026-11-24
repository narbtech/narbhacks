import { describe, expect, it } from "vitest";
import type { BuyOption } from "../../catalog/buy";
import { buyWords, listedOn } from "./BuyControls";

const base: BuyOption = {
  kind: "shop-page",
  sellerId: "magpul",
  sellerName: "Magpul",
  url: "https://magpul.com/p",
  pageUrl: "https://magpul.com/p",
  host: "magpul.com",
  priceUsd: 69.95,
  asOf: "2026-11-23",
};

describe("buyWords", () => {
  it("cart: buys now and says the item is already in the cart there", () => {
    const w = buyWords({ ...base, kind: "cart" });
    expect(w.label).toBe("Buy now · $69.95");
    expect(w.note).toBe(
      "Opens magpul.com and puts it in your cart there, if they have it in stock."
    );
  });
  it("shop-page: names the seller and the day it was listed", () => {
    const w = buyWords(base);
    expect(w.label).toBe("Buy at Magpul · $69.95");
    expect(w.note).toBe(
      "Opens its page on magpul.com, where it is sold. Listed there on Nov 23, 2026."
    );
  });
  it("maker-page: a place to see it, then choose a seller", () => {
    const w = buyWords({
      ...base,
      kind: "maker-page",
      sellerName: "Trijicon",
      host: "trijicon.com",
      priceUsd: 779,
    });
    expect(w.label).toBe("See it at Trijicon · $779");
    expect(w.note).toBe(
      "Opens trijicon.com. Listed there on Nov 23, 2026. Choose a seller below."
    );
  });
  it("leaves the date out rather than guess when it cannot be read", () => {
    expect(listedOn("soon")).toBeNull();
    expect(buyWords({ ...base, asOf: "soon" }).note).not.toMatch(/Listed/);
    expect(listedOn("2026-11-23T10:00:00Z")).toBe("Nov 23, 2026");
  });
});
