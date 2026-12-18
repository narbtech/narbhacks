import { describe, expect, it } from "vitest";
import { orderShopLines, shoppable } from "./shopList";

const line = (slot: string, name: string, price: number) => ({
  slot: { id: slot },
  product: { id: `no-such-${slot}`, brand: "B", name, price },
});
const lines = [
  line("a", "Zeta", 300),
  line("b", "Alpha", 100),
  line("c", "Mid", 200),
];

describe("shoppable", () => {
  it("names, but does not offer, a fitted option with no price on file", () => {
    const mixed = [
      line("frame", "Factory compact frame", 0),
      line("optic", "Red dot", 300),
      line("action", "Action open", 0),
    ];
    const { toBuy, notListed } = shoppable(mixed);
    expect(toBuy.map((l) => l.slot.id)).toEqual(["optic"]);
    expect(notListed.map((l) => l.slot.id)).toEqual(["frame", "action"]);
  });
});

describe("orderShopLines", () => {
  it("keeps build order by default and does not change the input", () => {
    expect(orderShopLines(lines, "default").map((l) => l.slot.id)).toEqual([
      "a",
      "b",
      "c",
    ]);
    expect(lines.map((l) => l.slot.id)).toEqual(["a", "b", "c"]);
  });
  it("follows the shared sort", () => {
    expect(orderShopLines(lines, "price-asc").map((l) => l.slot.id)).toEqual([
      "b",
      "c",
      "a",
    ]);
    expect(orderShopLines(lines, "price-desc").map((l) => l.slot.id)).toEqual([
      "a",
      "c",
      "b",
    ]);
    expect(orderShopLines(lines, "name").map((l) => l.slot.id)).toEqual([
      "b",
      "c",
      "a",
    ]);
  });
});
