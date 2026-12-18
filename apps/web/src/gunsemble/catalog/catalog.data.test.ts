import { describe, expect, it } from "vitest";
import {
  CatalogItem,
  FIREARM_TAXONOMY,
  Firearm,
  MakerPrice,
  ProductResearch,
  Retailer,
  ShipRule,
} from "../contracts";
import { FIREARMS_HANDGUNS } from "./data/firearms-handguns";
import { FIREARMS_RIFLES } from "./data/firearms-rifles";
import { FIREARMS_RIFLES_SEMI } from "./data/firearms-rifles-semi";
import { FIREARMS_SHOTGUNS } from "./data/firearms-shotguns";
import { CATALOG_ITEMS } from "./data/items";
import { MANUFACTURERS } from "./data/manufacturers";
import { RETAILERS } from "./data/retailers";
import { SHIP_RULES } from "./data/ship-rules";
import { RESEARCH_FURNITURE } from "./research/furniture";
import { RESEARCH_LIGHTS } from "./research/lights-lasers";
import { RESEARCH_OPTICS } from "./research/optics";
import { RESEARCH_PARTS } from "./research/parts";
import { RESEARCH_PLATFORMS } from "./research/platforms";
import { MAKER_PRICES } from "./research/prices";

/** Every seeded record must satisfy its contract, with a readable message when it does not. */
function check(
  name: string,
  schema: {
    safeParse(v: unknown): {
      success: boolean;
      error?: { issues: { path: (string | number)[]; message: string }[] };
    };
  },
  rows: unknown[],
  idKey: string
) {
  describe(name, () => {
    it("has only valid records", () => {
      const problems: string[] = [];
      for (const row of rows) {
        const r = schema.safeParse(row);
        if (!r.success) {
          const id = (row as Record<string, unknown>)[idKey];
          for (const issue of r.error?.issues ?? []) {
            problems.push(
              `${String(id)} -> ${issue.path.join(".")}: ${issue.message}`
            );
          }
        }
      }
      expect(problems).toEqual([]);
    });
    it("has unique ids", () => {
      const ids = rows.map((r) =>
        String((r as Record<string, unknown>)[idKey])
      );
      const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
      expect(dupes).toEqual([]);
    });
  });
}

const firearms = [
  ...FIREARMS_HANDGUNS,
  ...FIREARMS_RIFLES_SEMI,
  ...FIREARMS_RIFLES,
  ...FIREARMS_SHOTGUNS,
];
check("firearms", Firearm, firearms, "id");
check("catalog items", CatalogItem, CATALOG_ITEMS, "id");
check("retailers", Retailer, [...RETAILERS, ...MANUFACTURERS], "id");
check("ship rules", ShipRule, SHIP_RULES, "id");
check("maker prices", MakerPrice, MAKER_PRICES, "id");
check(
  "product research",
  ProductResearch,
  [
    ...RESEARCH_OPTICS,
    ...RESEARCH_LIGHTS,
    ...RESEARCH_FURNITURE,
    ...RESEARCH_PARTS,
    ...RESEARCH_PLATFORMS,
  ],
  "productId"
);

describe("cross references", () => {
  it("files every firearm under a type whose platform matches", () => {
    const platformOf = new Map<string, string>();
    for (const cls of FIREARM_TAXONOMY)
      for (const t of cls.types) platformOf.set(t.id, t.platform);
    const wrong = firearms
      .filter((f) => platformOf.get(f.type) !== f.platform)
      .map(
        (f) =>
          `${f.id}: type ${f.type} expects platform ${platformOf.get(f.type)}, got ${f.platform}`
      );
    expect(wrong).toEqual([]);
  });

  it("only links to retailers in the registry", () => {
    const known = new Set([...RETAILERS, ...MANUFACTURERS].map((r) => r.id));
    const rows: { id: string; listings?: { retailerId: string }[] }[] = [
      ...firearms.map((f) => ({ id: f.id, listings: f.listings })),
      ...CATALOG_ITEMS.map((i) => ({ id: i.id, listings: i.listings })),
      ...[
        ...RESEARCH_OPTICS,
        ...RESEARCH_LIGHTS,
        ...RESEARCH_FURNITURE,
        ...RESEARCH_PARTS,
        ...RESEARCH_PLATFORMS,
      ].map((r) => ({ id: r.productId, listings: r.listings })),
    ];
    const unknown = new Set<string>();
    for (const row of rows)
      for (const l of row.listings ?? [])
        if (!known.has(l.retailerId)) unknown.add(l.retailerId);
    expect([...unknown].sort()).toEqual([]);
  });
});
