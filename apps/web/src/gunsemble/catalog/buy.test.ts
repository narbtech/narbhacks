import { describe, expect, it } from "vitest";
import {
  buyOptionFor,
  cartRefs,
  cartUrl,
  cartUrlForMany,
  makerShopFor,
  makerShops,
  sellerGroups,
} from "./buy";
import { makerPages, makerPrices } from "./index";
import { CART_REFS, MAKER_SHOPS } from "./research/maker-shops";

describe("cart links", () => {
  it("uses each platform's own documented format", () => {
    expect(
      cartUrl(
        { host: "shop.example", platform: "shopify" },
        { variantId: "70881412" }
      )
    ).toBe("https://shop.example/cart/70881412:1");
    expect(
      cartUrl(
        { host: "shop.example", platform: "shopify" },
        { variantId: "70881412" },
        3
      )
    ).toBe("https://shop.example/cart/70881412:3");
    expect(
      cartUrl(
        { host: "shop.example", platform: "bigcommerce" },
        { productId: "112" }
      )
    ).toBe("https://shop.example/cart.php?action=add&product_id=112&qty=1");
    expect(
      cartUrl(
        { host: "shop.example", platform: "bigcommerce" },
        { sku: "AB 12/3" }
      )
    ).toBe("https://shop.example/cart.php?action=add&sku=AB%2012%2F3&qty=1");
    expect(
      cartUrl(
        { host: "shop.example", platform: "woocommerce" },
        { variantId: "4521" }
      )
    ).toBe("https://shop.example/cart/?add-to-cart=4521&quantity=1");
  });

  it("builds nothing for a platform with no documented link, or without the identifier", () => {
    expect(
      cartUrl(
        { host: "shop.example", platform: "magento" },
        { productId: "4783" }
      )
    ).toBeNull();
    expect(
      cartUrl(
        { host: "shop.example", platform: "shopify" },
        { productId: "4783" }
      )
    ).toBeNull();
    expect(cartUrl({ host: "shop.example", platform: "other" }, {})).toBeNull();
  });

  it("keeps a quantity sane", () => {
    const shop = { host: "shop.example", platform: "shopify" } as const;
    expect(cartUrl(shop, { variantId: "1" }, 0)).toBe(
      "https://shop.example/cart/1:1"
    );
    expect(cartUrl(shop, { variantId: "1" }, 1e6)).toBe(
      "https://shop.example/cart/1:99"
    );
  });

  it("loads several items into one cart only where the platform carries them", () => {
    expect(
      cartUrlForMany({ host: "shop.example", platform: "shopify" }, [
        { variantId: "70881412" },
        { variantId: "70881382" },
      ])
    ).toBe("https://shop.example/cart/70881412:1,70881382:1");
    expect(
      cartUrlForMany({ host: "shop.example", platform: "bigcommerce" }, [
        { variantId: "1" },
        { variantId: "2" },
      ])
    ).toBeNull();
    expect(
      cartUrlForMany({ host: "shop.example", platform: "shopify" }, [
        { variantId: "1" },
        { variantId: undefined },
      ])
    ).toBeNull();
  });
});

describe("shop records", () => {
  it("all parse, and no host is listed twice", () => {
    expect(makerShops).toHaveLength(MAKER_SHOPS.length);
    expect(cartRefs).toHaveLength(CART_REFS.length);
    const hosts = makerShops.map((s) => s.host.replace(/^www\./, ""));
    expect(new Set(hosts).size).toBe(hosts.length);
  });

  it("every cart identifier belongs to a part with a maker page on the same shop", () => {
    for (const r of cartRefs) {
      const page = makerPages.get(r.id);
      expect(page, r.id).toBeDefined();
      expect(
        makerShopFor(page?.listing.url ?? "")?.host.replace(/^www\./, "")
      ).toBe(r.host.replace(/^www\./, ""));
    }
  });
});

describe("the buy option for a part", () => {
  it("is the exact maker page and its price, and says who is paid", () => {
    for (const m of makerPrices) {
      const o = buyOptionFor(m.id);
      expect(o, m.id).not.toBeNull();
      if (!o) continue;
      expect(o.pageUrl).toBe(m.source.url);
      expect(o.priceUsd).toBe(m.msrpUsd);
      expect(o.url.startsWith("https://")).toBe(true);
      expect(o.sellerName.length).toBeGreaterThan(0);
      // a button never claims a sale the shop record does not show
      const shop = makerShopFor(m.source.url);
      if (!shop?.sellsDirect) expect(o.kind).toBe("maker-page");
      if (o.kind === "cart") expect(o.url).not.toBe(o.pageUrl);
      else expect(o.url).toBe(o.pageUrl);
    }
  });

  it("opens the seller's own cart only on that seller's own host, in its platform's format", () => {
    const carts = makerPrices
      .map((m) => buyOptionFor(m.id))
      .filter((o) => o?.kind === "cart");
    expect(carts.length).toBe(cartRefs.length);
    expect(carts.length).toBeGreaterThan(0);
    for (const o of carts) {
      if (!o) continue;
      const cart = new URL(o.url);
      const page = new URL(o.pageUrl);
      expect(cart.protocol).toBe("https:");
      expect(cart.hostname).toBe(page.hostname);
      const shop = makerShopFor(o.pageUrl);
      expect(shop?.sellsDirect).toBe(true);
      const tail = cart.pathname + cart.search;
      if (shop?.platform === "shopify") expect(tail).toMatch(/^\/cart\/\d+:1$/);
      else if (shop?.platform === "bigcommerce")
        expect(tail).toMatch(/^\/cart\.php\?action=add&product_id=\d+&qty=1$/);
      else if (shop?.platform === "woocommerce")
        expect(tail).toMatch(/^\/cart\/\?add-to-cart=\d+&quantity=1$/);
      else throw new Error(`cart link on a platform with none: ${o.url}`);
    }
  });

  it("does not exist for a part with no maker page", () => {
    expect(buyOptionFor("zz-no-such-part")).toBeNull();
  });

  it("gathers a build's direct buys by seller", () => {
    const direct = makerPrices
      .filter((m) => makerShopFor(m.source.url)?.sellsDirect)
      .slice(0, 3)
      .map((m) => m.id);
    if (direct.length < 2) return;
    const groups = sellerGroups([...direct, "zz-no-such-part"]);
    expect(groups.flatMap((g) => g.items).sort()).toEqual([...direct].sort());
    for (const g of groups) {
      const sum = g.items.reduce(
        (n, id) => n + (buyOptionFor(id)?.priceUsd ?? 0),
        0
      );
      expect(g.totalUsd).toBeCloseTo(sum, 6);
    }
  });
});
