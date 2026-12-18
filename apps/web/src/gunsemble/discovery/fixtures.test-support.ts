/** Fixture records for discovery tests; independent of the seeded catalog. */
import type {
  CatalogItem,
  Firearm,
  Listing,
  ProductResearch,
  Retailer,
  ShipRule,
  SourceRef,
} from "../contracts";
import type { DiscoveryCatalog } from "./demo-provider";

export const src = (publisher: string, path = "page"): SourceRef => ({
  url: `https://${publisher}.example.com/${path}`,
  publisher,
  kind: "manufacturer",
  retrievedAt: "2026-11-01",
});

export const retailer = (
  over: Partial<Retailer> & { id: string }
): Retailer => ({
  name: over.id.toUpperCase(),
  domain: `${over.id}.example.com`,
  type: "retailer",
  sells: ["firearms", "accessories", "ammunition"],
  vetting: {
    status: "vetted",
    checks: [{ id: "https", pass: true }],
    vettedAt: "2026-11-20",
  },
  ...over,
});

export const RETAILERS: Retailer[] = [
  retailer({ id: "alpha" }),
  retailer({ id: "bravo", sells: ["accessories"] }),
  retailer({
    id: "shady",
    vetting: { status: "unvetted", checks: [], vettedAt: "2026-11-20" },
  }),
  retailer({ id: "nodomain", domain: "" }),
  retailer({
    id: "maker",
    type: "manufacturer",
    sells: ["accessories"],
    vetting: {
      status: "unvetted",
      checks: [{ id: "https", pass: true }],
      vettedAt: "2026-11-20",
    },
  }),
  retailer({
    id: "templated",
    searchUrl: "https://templated.example.com/s?q={q}",
  }),
];

export const listing = (
  over: Partial<Listing> & { retailerId: string }
): Listing => ({
  kind: "product-page",
  url: `https://${over.retailerId}.example.com/item`,
  foundBy: "research",
  checkedAt: "2026-11-01",
  ...over,
});

export const RESEARCH: ProductResearch[] = [
  {
    productId: "op-dot",
    requires: [],
    fitments: [],
    specs: [{ label: "Dot", value: "2 MOA" }],
    regulatory: [],
    sources: [src("maker", "dot"), src("maker", "dot")],
    listings: [
      listing({
        retailerId: "maker",
        kind: "manufacturer-page",
        url: "https://maker.example.com/dot",
      }),
      listing({ retailerId: "alpha", url: "https://alpha.example.com/dot" }),
    ],
    lastVerified: "2026-11-02",
  },
  {
    productId: "mz-can",
    requires: [],
    fitments: [],
    specs: [],
    regulatory: ["nfa.suppressor"],
    sources: [src("maker", "can")],
    listings: [],
    lastVerified: "2025-01-01",
  },
];

export const FIREARM: Firearm = {
  id: "example-rifle",
  status: "researched",
  brand: "Example",
  model: "Rifle 16",
  type: "rifle.ar",
  platform: "ar15",
  caliber: "5.56x45mm NATO",
  action: "Semi-automatic",
  summary: "A test rifle.",
  loadout: {},
  finishes: {},
  interfaces: {},
  regulatory: ["firearm.rifle"],
  specs: [],
  sources: [src("example", "rifle")],
  listings: [
    listing({ retailerId: "alpha", url: "https://alpha.example.com/rifle" }),
  ],
  lastVerified: "2026-11-02",
  origin: "catalog",
};

export const ITEM: CatalogItem = {
  id: "ammo-556",
  brand: "Loads",
  name: "55 gr FMJ",
  category: "ammunition",
  summary: "Test ammunition.",
  caliber: "5.56x45mm NATO",
  requires: [],
  fitments: [],
  specs: [],
  regulatory: ["ammunition"],
  sources: [src("loads", "556")],
  listings: [],
  lastVerified: "2026-11-02",
};

export const rule = (
  over: Partial<ShipRule> & Pick<ShipRule, "id" | "tag" | "states" | "effect">
): ShipRule => ({
  summary: `Rule ${over.id}.`,
  source: { ...src("state", over.id), kind: "government" },
  lastVerified: "2026-11-01",
  ...over,
});

export const CATALOG: DiscoveryCatalog = {
  firearms: [FIREARM],
  catalogItems: [ITEM],
  research: RESEARCH,
  retailers: RETAILERS,
  shipRules: [
    rule({
      id: "ca-ammo",
      tag: "ammunition",
      states: ["CA"],
      effect: "restricted",
    }),
  ],
  dataIssues: [{ set: "items", id: "broken", problem: "sources: required" }],
};
