import { describe, expect, it } from "vitest";
import type { Build, PlatformDef } from "../types";
import { buildPrice } from "./buildPrice";
import { firearms, makerPrices, priceOf } from "./index";

const priced = makerPrices[0];
if (!priced) throw new Error("no maker prices on file");

// one part with a maker's price on file, one with only a stand-in
const DEF = {
  id: "ar15",
  name: "Test platform",
  base: { label: "Lower", detail: "", price: 600 },
  slots: [
    {
      id: "a",
      label: "A",
      options: [
        { id: priced.id, brand: "Maker", name: "Priced", price: 1, blurb: "" },
      ],
    },
    {
      id: "b",
      label: "B",
      options: [
        {
          id: "zz-not-in-catalog",
          brand: "Demo",
          name: "Stand-in",
          price: 40,
          blurb: "",
        },
      ],
    },
  ],
} as unknown as PlatformDef;

const build = (
  picks: Record<string, string>,
  firearmId: string | null = null
): Build => ({
  platform: "ar15",
  firearmId,
  picks,
  finishes: {},
  offsets: {},
});

describe("build price", () => {
  it("uses the maker's price for a part, not the stand-in under it", () => {
    const r = buildPrice(DEF, build({ a: priced.id }));
    expect(priceOf({ id: priced.id, price: 1 }).amount).toBe(priced.msrpUsd);
    expect(r.partsTotal).toBe(priced.msrpUsd);
    expect(r.total).toBe(600 + priced.msrpUsd);
  });

  it("is not called fully sourced while any figure is a stand-in", () => {
    // the generic base is a stand-in
    expect(buildPrice(DEF, build({ a: priced.id })).allSourced).toBe(false);
    const withMsrp = firearms.find((f) => f.msrpUsd);
    if (!withMsrp) throw new Error("no firearm with an MSRP on file");
    const sourced = buildPrice(DEF, build({ a: priced.id }, withMsrp.id));
    expect(sourced.base).toEqual({ amount: withMsrp.msrpUsd, kind: "msrp" });
    expect(sourced.allSourced).toBe(true);
    const mixed = buildPrice(
      DEF,
      build({ a: priced.id, b: "zz-not-in-catalog" }, withMsrp.id)
    );
    expect(mixed.allSourced).toBe(false);
    expect(mixed.total).toBe((withMsrp.msrpUsd ?? 0) + priced.msrpUsd + 40);
  });

  it("leaves a firearm with no price on file out of the total", () => {
    const noMsrp = firearms.find((f) => !f.msrpUsd);
    if (!noMsrp) return;
    const r = buildPrice(DEF, build({ b: "zz-not-in-catalog" }, noMsrp.id));
    expect(r.base).toBeNull();
    expect(r.total).toBe(40);
  });
});
