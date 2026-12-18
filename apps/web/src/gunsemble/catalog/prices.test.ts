import { describe, expect, it } from "vitest";
import { loadAllPlatforms } from "../platforms";
import { makerPrices, priceOf } from "./index";

describe("maker prices", () => {
  it("each belongs to a part the platforms offer, and is read from an https page", async () => {
    const defs = await loadAllPlatforms();
    const ids = new Set(
      defs.flatMap((d) => d.slots.flatMap((s) => s.options.map((p) => p.id)))
    );
    expect(makerPrices.length).toBeGreaterThan(100);
    for (const m of makerPrices) {
      expect(ids.has(m.id), `${m.id} is offered by a platform`).toBe(true);
      expect(m.source.url.startsWith("https://")).toBe(true);
      expect(m.source.kind).toBe("manufacturer");
    }
  });

  it("turns a part's placeholder into the maker's price, with its source", () => {
    const first = makerPrices[0];
    if (!first) throw new Error("no maker prices loaded");
    const p = priceOf({ id: first.id, price: 1 });
    expect(p.kind).toBe("msrp");
    expect(p.amount).toBe(first.msrpUsd);
    expect(p.source?.url).toBe(first.source.url);
  });

  it("leaves a part with nothing on file on its placeholder", () => {
    expect(priceOf({ id: "no-such-part", price: 42 })).toEqual({
      amount: 42,
      kind: "sample",
    });
  });
});
