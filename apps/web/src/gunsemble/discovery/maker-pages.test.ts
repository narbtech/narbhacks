import { describe, expect, it } from "vitest";
import { makerPages, makerPrices, retailers } from "../catalog";
import {
  catalogView,
  deterministicSteps,
  seededCatalog,
} from "./demo-provider";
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

describe("the seller list for a part that carries its own regulatory flags", () => {
  // a platform magazine holds its capacity flags itself and has no research
  // record: the row's state flag reads them, and the seller list must agree
  const request = {
    kind: "find-product" as const,
    productId: "mag-pmag30",
    shipToState: "CA",
    query: "Magpul PMAG 30 Gen M3",
  };
  const own = ["magazine.over-10", "magazine.over-15"] as const;

  it("uses the flags sent with the request to pick the stored rules", () => {
    expect(view.tagsFor(request)).toEqual([]);
    expect(view.tagsFor({ ...request, regulatory: [...own] }).sort()).toEqual(
      [...own].sort()
    );
  });

  it("names a seller whose policy says it does not ship it there, listed or not", () => {
    const det = deterministicSteps(seededCatalog());
    const run = (regulatory?: (typeof own)[number][]) =>
      det.vetting({
        request: { ...request, regulatory },
        found: view.stored(request)?.listings ?? [],
        signal: new AbortController().signal,
      } as unknown as Parameters<typeof det.vetting>[0]);
    // without the part's own flags nothing can be matched
    expect(run().summary).toMatch(/no seller on file has published/);
    const withFlags = run([...own]);
    // the row's flag counts this seller: the list must not say there is none
    expect(withFlags.summary).not.toMatch(/no seller on file has published/);
    expect(withFlags.summary).toMatch(
      /Target Sports USA says it does not ship this there/
    );
    const blocked = (withFlags.listings ?? []).filter(
      (l) => l.shipNote?.blocked
    );
    if (blocked.length === 0)
      expect(withFlags.summary).toMatch(/not among the sellers listed/);
    expect(
      (withFlags.provenance ?? []).some((p) =>
        p?.url.includes("targetsportsusa.com")
      )
    ).toBe(true);
  });
});
