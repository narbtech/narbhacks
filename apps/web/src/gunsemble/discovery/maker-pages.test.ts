import { describe, expect, it } from "vitest";
import { makerPages, makerPrices, retailers } from "../catalog";
import { catalogView, seededCatalog } from "./demo-provider";
import { listingsFor } from "./vetting";

const view = catalogView(seededCatalog());

describe("the maker's own page for a part", () => {
  it("exists for every maker price on file, at the page the price was read from", () => {
    expect(makerPages.size).toBe(makerPrices.length);
    for (const m of makerPrices) {
      const page = makerPages.get(m.id);
      expect(page?.listing.url).toBe(m.source.url);
      expect(page?.listing.priceUsd).toBe(m.msrpUsd);
      expect(page?.listing.kind).toBe("manufacturer-page");
      expect(page?.listing.checkedAt).toBe(m.source.retrievedAt);
    }
  });

  it("names a maker that is in the seller registry", () => {
    const ids = new Set(retailers.map((r) => r.id));
    for (const page of makerPages.values())
      expect(ids.has(page.listing.retailerId)).toBe(true);
  });

  it("is the first place offered for that part, with the price listed there", () => {
    const m = makerPrices[0];
    if (!m) throw new Error("no maker prices on file");
    const rec = view.stored({ kind: "find-product", productId: m.id });
    expect(rec?.listings[0]?.url).toBe(m.source.url);
    expect(rec?.listings[0]?.priceUsd).toBe(m.msrpUsd);
    expect(rec?.sources.some((s) => s.url === m.source.url)).toBe(true);
    // no page is listed twice
    const urls = rec?.listings.map((l) => l.url) ?? [];
    expect(new Set(urls).size).toBe(urls.length);

    const shown = listingsFor({
      listings: rec?.listings ?? [],
      query: "anything",
      sells: "accessories",
      retailers,
      checkedAt: "2026-11-23",
    });
    const first = shown.find((l) => l.kind === "manufacturer-page");
    expect(first?.url).toBe(m.source.url);
    expect(first?.retailerName).toBe(
      retailers.find((r) => r.id === first?.retailerId)?.name
    );
    // the maker has not been through the seller checks, and the link says so
    expect(first?.vettingNote).toMatch(/Manufacturer/);
  });

  it("is not made up for a part with no maker page on file", () => {
    expect(
      view.stored({ kind: "find-product", productId: "zz-no-such-part" })
    ).toBeUndefined();
  });
});
