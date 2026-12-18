import { describe, expect, it } from "vitest";
import { RETAILERS as REAL_RETAILERS } from "../catalog/data/retailers";
import { Retailer } from "../contracts";
import { mapLimit, sleep } from "./concurrency";
import { listing, RETAILERS, rule } from "./fixtures.test-support";
import { FINAL_CALL, shipCheck, US_STATES } from "./shipping";
import {
  listingsFor,
  mergeListings,
  searchListingFor,
  vetListing,
} from "./vetting";

describe("mapLimit", () => {
  it("never runs more than the limit at once and keeps input order", async () => {
    let inFlight = 0;
    let peak = 0;
    const out = await mapLimit([5, 1, 4, 2, 3, 1, 2], 3, async (n) => {
      inFlight++;
      peak = Math.max(peak, inFlight);
      await sleep(n * 3);
      inFlight--;
      return n * 10;
    });
    expect(peak).toBe(3);
    expect(out.map((r) => (r.status === "fulfilled" ? r.value : null))).toEqual(
      [50, 10, 40, 20, 30, 10, 20]
    );
  });

  it("captures a rejection without stopping the others", async () => {
    const out = await mapLimit([1, 2, 3], 2, async (n) => {
      if (n === 2) throw new Error("boom");
      return n;
    });
    expect(out.map((r) => r.status)).toEqual([
      "fulfilled",
      "rejected",
      "fulfilled",
    ]);
  });

  it("sleep rejects when aborted", async () => {
    const ac = new AbortController();
    const p = sleep(1000, ac.signal);
    ac.abort();
    await expect(p).rejects.toThrow(/cancelled/);
  });
});

describe("shipCheck", () => {
  const rules = [
    rule({
      id: "all-ffl",
      tag: "firearm.handgun",
      states: ["*"],
      effect: "ships-to-ffl",
    }),
    rule({
      id: "ca-restricted",
      tag: "firearm.handgun",
      states: ["CA"],
      effect: "restricted",
    }),
    rule({
      id: "ca-can",
      tag: "nfa.suppressor",
      states: ["CA"],
      effect: "prohibited",
    }),
    rule({
      id: "tx-direct",
      tag: "ammunition",
      states: ["TX"],
      effect: "ships-direct",
    }),
  ];

  it("lists 50 states and DC", () => {
    expect(US_STATES).toHaveLength(51);
    expect(US_STATES.some((s) => s.code === "DC")).toBe(true);
  });

  it("most restrictive matching rule wins", () => {
    expect(shipCheck(["firearm.handgun"], "TX", rules).status).toBe(
      "ships-to-ffl"
    );
    expect(shipCheck(["firearm.handgun"], "CA", rules).status).toBe(
      "restricted"
    );
    const both = shipCheck(["firearm.handgun", "nfa.suppressor"], "CA", rules);
    expect(both.status).toBe("prohibited");
    expect(both.rules.map((r) => r.id)).toEqual([
      "ca-can",
      "ca-restricted",
      "all-ffl",
    ]);
    expect(shipCheck(["ammunition"], "TX", rules).status).toBe("ships-direct");
  });

  it("is unknown without a state, and says so", () => {
    const c = shipCheck(["firearm.handgun"], undefined, rules);
    expect(c.status).toBe("unknown");
    expect(c.summary).toMatch(/No ship-to state given/);
  });

  it("is unknown when no rule is on file, and never calls it legal", () => {
    const c = shipCheck(["firearm.rifle"], "NY", []);
    expect(c.status).toBe("unknown");
    expect(c.summary).toMatch(
      /No state-specific rule for New York is on file yet/
    );
    expect(c.summary).toMatch(/licensed dealer \(FFL\)/);
    expect(c.summary).not.toMatch(/\blegal\b/i);
    expect(shipCheck(["barrel.threaded"], "NY", []).summary).not.toMatch(/FFL/);
  });

  it("is unknown for an unrecognised state or no tags", () => {
    expect(shipCheck(["ammunition"], "ZZ", rules).status).toBe("unknown");
    expect(shipCheck([], "CA", rules).summary).toMatch(/No regulatory flags/);
  });

  it("every summary ends with the final-call line", () => {
    for (const c of [
      shipCheck(["firearm.handgun"], "CA", rules),
      shipCheck(["firearm.handgun"], undefined, rules),
      shipCheck(["ammunition"], "OH", rules),
    ]) {
      expect(c.summary.endsWith(FINAL_CALL)).toBe(true);
    }
  });
});

describe("vetting", () => {
  it("marks an unknown retailer unvetted with a note", () => {
    const v = vetListing(listing({ retailerId: "nobody" }), RETAILERS);
    expect(v.vetted).toBe(false);
    expect(v.vettingNote).toMatch(/not in our retailer registry/);
  });

  it("keeps an unvetted manufacturer page with its own label", () => {
    const v = vetListing(
      listing({ retailerId: "maker", kind: "manufacturer-page" }),
      RETAILERS
    );
    expect(v.vetted).toBe(false);
    expect(v.vettingNote).toBe(
      "Manufacturer's own product page. Seller checks have not been run."
    );
  });

  it("never builds a link for an unvetted retailer or one without a domain", () => {
    const shady = RETAILERS.find((r) => r.id === "shady");
    const nodomain = RETAILERS.find((r) => r.id === "nodomain");
    expect(shady && searchListingFor(shady, "dot")).toBeNull();
    expect(nodomain && searchListingFor(nodomain, "dot")).toBeNull();
    const out = listingsFor({
      listings: [],
      query: "Example Dot",
      sells: "accessories",
      retailers: RETAILERS,
    });
    const ids = out.map((l) => l.retailerId);
    expect(ids).not.toContain("shady");
    expect(ids).not.toContain("nodomain");
    expect(ids).not.toContain("maker");
    expect(
      out.every(
        (l) => l.vetted && l.kind === "search" && l.foundBy === "orchestrator"
      )
    ).toBe(true);
  });

  it("uses a searchUrl template, else a site-restricted web search", () => {
    const out = listingsFor({
      listings: [],
      query: "A & B",
      sells: "accessories",
      retailers: RETAILERS,
    });
    const templated = out.find((l) => l.retailerId === "templated");
    const alpha = out.find((l) => l.retailerId === "alpha");
    expect(templated?.url).toBe(
      "https://templated.example.com/s?q=A%20%26%20B"
    );
    expect(alpha?.url).toBe(
      `https://www.google.com/search?q=${encodeURIComponent("site:alpha.example.com A & B")}`
    );
    expect(alpha?.title).toBe("Search ALPHA for this item");
  });

  it("filters by what a retailer sells", () => {
    const out = listingsFor({
      listings: [],
      query: "rifle",
      sells: "firearms",
      retailers: RETAILERS,
    });
    expect(out.map((l) => l.retailerId)).not.toContain("bravo");
  });

  it("returns stored listings first, vetted before unvetted, then one search per uncovered retailer", () => {
    const out = listingsFor({
      listings: [
        listing({
          retailerId: "maker",
          kind: "manufacturer-page",
          url: "https://maker.example.com/x",
        }),
        listing({ retailerId: "alpha", url: "https://alpha.example.com/x" }),
        listing({ retailerId: "alpha", url: "https://alpha.example.com/x" }),
      ],
      query: "x",
      sells: "accessories",
      retailers: RETAILERS,
    });
    expect(out.slice(0, 2).map((l) => [l.retailerId, l.kind])).toEqual([
      ["alpha", "product-page"],
      ["maker", "manufacturer-page"],
    ]);
    const searches = out.slice(2);
    expect(searches.every((l) => l.kind === "search")).toBe(true);
    expect(searches.map((l) => l.retailerId).sort()).toEqual([
      "bravo",
      "templated",
    ]);
  });

  it("generates nothing for an empty query", () => {
    expect(
      listingsFor({
        listings: [],
        query: "  ",
        sells: "accessories",
        retailers: RETAILERS,
      })
    ).toEqual([]);
  });

  it("mergeListings drops a search link when a stored listing for that retailer exists", () => {
    const stored = vetListing(listing({ retailerId: "alpha" }), RETAILERS);
    const search = vetListing(
      {
        ...listing({ retailerId: "alpha" }),
        kind: "search",
        url: "https://www.google.com/search?q=x",
      },
      RETAILERS
    );
    expect(mergeListings([search], [stored])).toEqual([stored]);
  });
});

describe("retailer search templates", () => {
  const real = REAL_RETAILERS.map((r) => Retailer.parse(r));

  it("every searchUrl is https, has exactly one {q} and stays on the store's domain", () => {
    for (const r of real) {
      if (!r.searchUrl) continue;
      expect(r.searchUrl.startsWith("https://"), r.id).toBe(true);
      expect(r.searchUrl.split("{q}").length - 1, r.id).toBe(1);
      const host = new URL(r.searchUrl.replace("{q}", "x")).hostname;
      expect(host === r.domain || host.endsWith(`.${r.domain}`), r.id).toBe(
        true
      );
    }
  });

  it("a retailer with a template links to its own host with the query encoded", () => {
    const r = real.find((x) => x.searchUrl);
    expect(r).toBeDefined();
    if (!r) return;
    const link = searchListingFor(r, "holosun 510c & more", "2026-11-23");
    const u = new URL(link?.url ?? "");
    expect(u.hostname.endsWith(r.domain)).toBe(true);
    expect(link?.url).toContain(encodeURIComponent("holosun 510c & more"));
    expect(link?.url).not.toContain("{q}");
  });

  it("a retailer without a template falls back to a web search on its domain", () => {
    const r = real.find((x) => !x.searchUrl && x.vetting.status === "vetted");
    expect(r).toBeDefined();
    if (!r) return;
    const link = searchListingFor(r, "holosun 510c", "2026-11-23");
    expect(link?.url.startsWith("https://www.google.com/search?q=")).toBe(true);
    expect(link?.url).toContain(encodeURIComponent(`site:${r.domain}`));
  });
});
