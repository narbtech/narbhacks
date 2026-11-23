import { describe, expect, it } from "vitest";
import type { SearchHit } from "../../catalog/search";
import { orderHits } from "./searchModel";

const hit = (
  id: string,
  title: string,
  score: number,
  msrpUsd?: number
): SearchHit => ({
  kind: "supply",
  id,
  title,
  subtitle: "",
  score,
  item: { msrpUsd } as SearchHit["item"],
});
const ids = (hits: SearchHit[]) => hits.map((h) => h.id).join("");

describe("orderHits", () => {
  const hits = [
    hit("a", "Sling, two point", 640, 60),
    hit("b", "Sling, single point", 620, 35),
    hit("c", "Sling swivel", 300, 12),
    // matched only through its description
    hit("w", "Cleaning kit", 9, 5),
    hit("x", "Bore snake", 7, 3),
  ];

  it("leaves relevance order alone by default", () => {
    expect(orderHits(hits, "default")).toBe(hits);
  });

  it("orders the matches by name and keeps loose matches after them", () => {
    expect(ids(orderHits(hits, "price-asc"))).toBe("cbawx");
    expect(ids(orderHits(hits, "price-desc"))).toBe("abcwx");
    expect(ids(orderHits(hits, "name"))).toBe("cbawx");
  });

  it("orders everything when nothing matched by name", () => {
    expect(ids(orderHits(hits.slice(3), "price-asc"))).toBe("xw");
  });
});
