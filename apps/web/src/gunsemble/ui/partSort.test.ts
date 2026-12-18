import { describe, expect, it } from "vitest";
import { PART_SORTS, type SortKey, sortParts } from "./partSort";

const items: (SortKey & { id: string })[] = [
  { id: "c", name: "RMR Type 2", brand: "Trijicon", price: 699 },
  { id: "a", name: "507C X2", brand: "Holosun", price: 310 },
  { id: "n", name: "Bare mount", brand: "Acme" },
  { id: "b", name: "407K", brand: "Holosun", price: 220 },
  { id: "d", name: "romeo zero", brand: "SIG Sauer", price: 220 },
  { id: "e", name: "10 round magazine", brand: "Acme", price: 30 },
  { id: "f", name: "2 round extension", brand: "Acme", price: 30 },
];
const ids = (list: { id: string }[]) => list.map((x) => x.id).join("");
const key = (x: SortKey) => x;

describe("sortParts", () => {
  it("offers the default order, both price orders and A to Z", () => {
    expect(PART_SORTS.map((s) => s.value)).toEqual([
      "default",
      "price-asc",
      "price-desc",
      "name",
    ]);
  });

  it("keeps the given order by default and never changes the input", () => {
    const before = ids(items);
    expect(ids(sortParts(items, "default", key))).toBe(before);
    sortParts(items, "price-asc", key);
    sortParts(items, "name", key);
    expect(ids(items)).toBe(before);
  });

  it("orders price low to high, ties by name, unpriced last", () => {
    expect(ids(sortParts(items, "price-asc", key))).toBe("febdacn");
  });

  it("orders price high to low, ties by name, unpriced still last", () => {
    expect(ids(sortParts(items, "price-desc", key))).toBe("cabdfen");
  });

  it("orders names A to Z without regard to case, numbers by value", () => {
    // "2 round" before "10 round"; "romeo zero" files under R whatever its case
    expect(ids(sortParts(items, "name", key))).toBe("febancd");
  });

  it("orders the same names by brand, then by the order given", () => {
    const same = [
      { id: "2", name: "Sling", brand: "Zeta" },
      { id: "1", name: "Sling", brand: "Alpha" },
      { id: "3", name: "Sling", brand: "Alpha" },
    ];
    expect(ids(sortParts(same, "name", key))).toBe("132");
  });

  it("every price order has each price no worse than the next", () => {
    const up = sortParts(items, "price-asc", key).flatMap((x) =>
      typeof x.price === "number" ? [x.price] : []
    );
    for (let i = 1; i < up.length; i++)
      expect(up[i]).toBeGreaterThanOrEqual(up[i - 1] as number);
    const down = sortParts(items, "price-desc", key).flatMap((x) =>
      typeof x.price === "number" ? [x.price] : []
    );
    for (let i = 1; i < down.length; i++)
      expect(down[i]).toBeLessThanOrEqual(down[i - 1] as number);
  });
});
