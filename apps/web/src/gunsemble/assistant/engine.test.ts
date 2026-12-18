import { describe, expect, it } from "vitest";
import { priceOf } from "../catalog";
import { buildPrice } from "../catalog/buildPrice";
import type {
  CatalogItem,
  Firearm,
  ProductResearch,
  SourceRef,
  Verdict,
} from "../contracts";
import type { Build, PlatformDef, Product, SlotDef } from "../types";
import { money } from "../ui/format";
import { type AssistantContext, type AssistantData, ask } from "./engine";
import { createPhrasedProvider, localProvider } from "./provider";

const src = (p: string): SourceRef => ({
  url: `https://${p}.example.com/doc`,
  publisher: p,
  kind: "manufacturer",
  retrievedAt: "2026-11-20",
});

const prod = (
  id: string,
  brand: string,
  name: string,
  price: number,
  extra: Partial<Product> = {}
): Product => ({
  id,
  brand,
  name,
  price,
  blurb: `${brand} ${name}.`,
  ...extra,
});

const slot = (
  id: string,
  label: string,
  category: SlotDef["category"],
  options: Product[]
): SlotDef => ({
  id,
  label,
  section: label,
  category,
  options,
  defaultId: null,
  optional: true,
});

const PLATFORM = {
  id: "ar15",
  name: "AR-15 platform",
  short: "AR",
  blurb: "",
  groups: [],
  base: { label: "Lower", detail: "", price: 600 },
  slots: [
    slot("optic", "Optic", "optic.reddot", [
      prod("op-507", "Holosun", "507 Compact", 330, { tags: ["compact"] }),
      prod("op-t2", "Aimpoint", "Micro T-2", 850, {
        blurb: "A micro red dot.",
      }),
      prod("op-510", "Holosun", "HS510C", 290),
      prod("op-exps", "EOTech", "EXPS3", 700, {
        category: "optic.holographic",
      }),
      prod("op-razor", "Vortex", "Razor 1-10", 1500, {
        category: "optic.lpvo",
      }),
      prod("op-hidden", "Holosun", "Hidden Dot", 100),
    ]),
    slot("light", "Weapon light", "light.rifle", [
      prod("li-m600", "SureFire", "M600", 330),
      prod("li-protac", "Streamlight", "ProTac", 120),
    ]),
    slot("stock", "Stock", "stock", [prod("st-ctr", "Magpul", "CTR", 70)]),
    slot("grip", "Grip", "grip.rear", [
      prod("gr-moe", "Magpul", "MOE Grip", 25),
    ]),
    slot("muzzle", "Muzzle", "muzzle.device", [
      prod("mz-a2", "Colt", "A2 Flash Hider", 15),
      prod("mz-can", "SilencerCo", "Omega", 900, {
        category: "muzzle.suppressor",
      }),
    ]),
    slot("barrel", "Barrel", "barrel", [
      prod("bb-16", "BCM", "16 in barrel", 300),
    ]),
    slot("mag", "Magazine", "magazine", [
      prod("mag-30", "Magpul", "PMAG 30", 15),
    ]),
    slot("trigger", "Trigger", "trigger", [
      prod("tr-ssa", "Geissele", "SSA-E", 240),
    ]),
    slot("sights", "Iron sights", "sight.iron", [
      prod("si-mbus", "Magpul", "MBUS", 90),
    ]),
    slot("sling", "Sling", "sling", [
      prod("sl-ms1", "Magpul", "MS1 Sling", 50),
    ]),
  ],
  finishZones: [
    {
      id: "receiver",
      label: "Receivers",
      options: ["black", "fde", "nitride"],
      defaultId: "black",
    },
    {
      id: "furniture",
      label: "Furniture",
      options: ["black", "odg"],
      defaultId: "black",
    },
  ],
  blocked: () => null,
  reconcile: (b: Build) => ({ build: b, changes: [] }),
  assemble: () => ({ parts: [], notes: [] }),
} as unknown as PlatformDef;

const CONFIRMED_IDS = new Set(["op-507", "li-m600"]);

function verdictFor(_slotId: string, p: Product): Verdict {
  return CONFIRMED_IDS.has(p.id)
    ? {
        state: "CONFIRMED",
        headline: "Documented fit",
        reasons: [
          {
            code: "fitment.confirmed",
            text: `${p.brand} lists this for AR-15.`,
            source: src(p.brand.toLowerCase()),
          },
        ],
        evidence: [src(p.brand.toLowerCase())],
      }
    : {
        state: "UNVERIFIED",
        headline: "Fit not verified",
        reasons: [
          {
            code: "interface.undocumented",
            text: "No mounting interface is on file for this product yet.",
          },
        ],
        evidence: [],
      };
}

const FIREARM = {
  id: "example-rifle",
  brand: "Example",
  model: "Rifle 16",
  type: "rifle.ar",
  platform: "ar15",
  caliber: "5.56x45mm NATO",
  action: "Semi-automatic",
  capacity: "30",
  barrelLengthIn: 16,
  summary: "A test rifle.",
  sources: [src("example")],
  specs: [{ label: "Twist rate", value: "1:7", source: src("twist") }],
  lastVerified: "2026-11-20",
} as unknown as Firearm;

const item = (
  id: string,
  category: CatalogItem["category"],
  msrpUsd: number,
  extra: Partial<CatalogItem> = {}
): CatalogItem => ({
  id,
  brand: "Supply Co",
  name: id,
  category,
  summary: "",
  msrpUsd,
  requires: [],
  fitments: [],
  specs: [],
  regulatory: [],
  sources: [src(id)],
  listings: [],
  lastVerified: "2026-11-20",
  ...extra,
});

const ITEMS = [
  item("ammo-556", "ammunition", 20, { caliber: "5.56x45mm NATO" }),
  item("buffer-spring", "spring", 25),
];

const RESEARCH: Record<string, ProductResearch> = {
  "op-507": {
    productId: "op-507",
    requires: [],
    fitments: [],
    specs: [],
    regulatory: [],
    sources: [src("holosun")],
    listings: [],
    lastVerified: "2026-11-20",
  },
};

const data: AssistantData = {
  itemsFor: () => ITEMS,
  research: (id) => RESEARCH[id],
};

const BUILD: Build = {
  platform: "ar15",
  firearmId: null,
  picks: { optic: "op-510", stock: "st-ctr" },
  finishes: {},
  offsets: {},
};

const ctx = (over: Partial<AssistantContext> = {}): AssistantContext => ({
  platform: PLATFORM,
  build: structuredClone(BUILD),
  savedBuilds: [
    {
      id: "a",
      name: "Duty",
      summary: "M600 light and 507 optic",
      totalUsd: 1800,
    },
    { id: "b", name: "Range", summary: "LPVO and bipod", totalUsd: 2600 },
  ],
  hiddenProductIds: ["op-hidden"],
  verdictFor,
  ...over,
});

const ids = (r: ReturnType<typeof ask>) => r.products.map((p) => p.product.id);

describe("assistant", () => {
  it("finds compact red-dot optics", () => {
    const r = ask("Show me compact red-dot optics", ctx(), data);
    expect(r.intent).toBe("search");
    expect(ids(r).sort()).toEqual(["op-507", "op-t2"]);
    expect(r.text).toMatch(/1 documented to fit, 1 not verified/);
    expect(r.sources.map((s) => s.publisher)).toEqual(["holosun"]);
  });

  it("lists only documented-compatible accessories, with evidence", () => {
    const r = ask(
      "Which of these accessories is documented as compatible?",
      ctx(),
      data
    );
    expect(r.intent).toBe("compatibility");
    expect(ids(r).sort()).toEqual(["li-m600", "op-507"]);
    expect(r.products.every((p) => p.verdict.state === "CONFIRMED")).toBe(true);
    expect(r.sources.length).toBeGreaterThan(0);
  });

  it("says plainly when nothing is documented", () => {
    const r = ask(
      "Which accessories are documented as compatible?",
      ctx({ verdictFor: (s, p) => verdictFor(s, { ...p, id: "x" }) }),
      data
    );
    expect(r.products).toEqual([]);
    expect(r.text).toMatch(/not a finding that they do not fit/);
  });

  it("shows black finishes per zone", () => {
    const r = ask("Show me the available black finishes", ctx(), data);
    expect(r.intent).toBe("finishes");
    expect(r.finishes.map((f) => `${f.zoneId}:${f.finishId}`)).toEqual([
      "receiver:black",
      "receiver:nitride",
      "furniture:black",
    ]);
    expect(r.finishes[0]?.color).toMatch(/^#/);
  });

  it("compares two saved configurations", () => {
    const r = ask("Compare these two configurations", ctx(), data);
    expect(r.intent).toBe("compare");
    expect(r.text).toMatch(/"Duty" totals about \$1,800/);
    expect(r.text).toMatch(/"Range" is about \$800 more/);
  });

  it("compares the current build when only one is saved, or asks to save", () => {
    const one = ask(
      "compare configurations",
      ctx({
        savedBuilds: [{ id: "a", name: "Duty", summary: "x", totalUsd: 900 }],
      }),
      data
    );
    // the same sum the build sheet shows, makers' prices included
    expect(one.text).toContain(
      `"Current build" totals about ${money(buildPrice(PLATFORM, BUILD).total)}`
    );
    const none = ask(
      "compare configurations",
      ctx({ savedBuilds: [], build: null }),
      data
    );
    expect(none.text).toMatch(/Save at least two/);
  });

  it("explains an unverified label from the verdict only", () => {
    const r = ask(
      "Why is this attachment marked unverified?",
      ctx({ selected: { slotId: "optic", productId: "op-510" } }),
      data
    );
    expect(r.intent).toBe("explain");
    expect(r.text).toMatch(
      /Holosun HS510C \(Optic\): Fit not verified\. No mounting interface is on file/
    );
    expect(r.text).toMatch(/not a finding that it does not fit/);
    const general = ask(
      "Why is this attachment marked unverified?",
      ctx(),
      data
    );
    expect(general.text).toMatch(/three labels/);
  });

  it("filters by price, with or without the word budget", () => {
    const r = ask("Which accessories are under $300?", ctx(), data);
    expect(r.intent).toBe("budget");
    // filtered on the price a card shows, not the stand-in under it
    expect(r.products.every((p) => priceOf(p.product).amount <= 300)).toBe(
      true
    );
    expect(ids(r)).toContain("op-510");
    expect(ids(r)).not.toContain("op-507");
    expect(r.items.map((i) => i.id).sort()).toEqual([
      "ammo-556",
      "buffer-spring",
    ]);
    expect(r.text).toContain(
      `current build totals about ${money(buildPrice(PLATFORM, BUILD).total)}`
    );
    const b = ask("show me optics under my budget of 500", ctx(), data);
    expect(ids(b).sort()).toEqual(["op-507", "op-510"]);
    expect(ask("lights below 1,000", ctx(), data).products).toHaveLength(2);
  });

  it("filters by brand", () => {
    const r = ask("Holosun optics", ctx(), data);
    expect(ids(r).sort()).toEqual(["op-507", "op-510"]);
    expect(r.text).toMatch(/from Holosun/);
  });

  it.each([
    ["show me scopes", ["op-razor"]],
    ["any weapon lights?", ["li-m600", "li-protac"]],
    ["stocks", ["st-ctr"]],
    ["grips", ["gr-moe"]],
    ["muzzle options", ["mz-a2", "mz-can"]],
    ["suppressor", ["mz-can"]],
    ["barrels", ["bb-16"]],
    ["magazines", ["mag-30"]],
    ["triggers", ["tr-ssa"]],
    ["iron sights", ["si-mbus"]],
    ["holographic", ["op-exps"]],
  ])("maps category words: %s", (q, expected) => {
    expect(ids(ask(q, ctx(), data)).sort()).toEqual(expected);
  });

  it("says when a category has nothing", () => {
    const r = ask("lasers", ctx(), data);
    expect(r.products).toEqual([]);
    expect(r.text).toMatch(/^No lasers are offered/);
  });

  it("answers supplies from catalog items", () => {
    const ammo = ask("what ammo do you have", ctx({ firearm: FIREARM }), data);
    expect(ammo.intent).toBe("supplies");
    expect(ammo.items.map((i) => i.id)).toEqual(["ammo-556"]);
    expect(ammo.text).toMatch(/matched to 5\.56x45mm NATO/);
    expect(ask("ammo", ctx(), data).text).toMatch(/Pick a specific firearm/);
    const springs = ask("springs", ctx(), data);
    expect(springs.items.map((i) => i.id)).toEqual(["buffer-spring"]);
    const slings = ask("slings", ctx(), data);
    expect(ids(slings)).toEqual(["sl-ms1"]);
  });

  it("describes the selected firearm with its sources", () => {
    const r = ask(
      "What caliber is this rifle?",
      ctx({ firearm: FIREARM }),
      data
    );
    expect(r.intent).toBe("firearm");
    expect(r.text).toMatch(/chambered in 5\.56x45mm NATO/);
    expect(r.sources[0]?.publisher).toBe("example");
    expect(
      ask(
        "what is the twist rate of this rifle",
        ctx({ firearm: FIREARM }),
        data
      ).text
    ).toMatch(/Twist rate: 1:7/);
    expect(ask("tell me about this gun", ctx(), data).text).toMatch(
      /No catalog firearm is selected/
    );
  });

  it("falls back helpfully and needs a platform for parts", () => {
    const r = ask("what's the weather like", ctx(), data);
    expect(r.intent).toBe("help");
    expect(r.suggestions.length).toBeGreaterThan(2);
    expect(ask("help", ctx(), data).intent).toBe("help");
    expect(ask("show me optics", ctx({ platform: null }), data).text).toMatch(
      /Pick a firearm or platform first/
    );
  });

  it("never lists hidden products or invents any, and never changes the build", () => {
    const c = ctx();
    const before = structuredClone(c.build);
    const allIds = new Set(
      PLATFORM.slots.flatMap((s) => s.options.map((o) => o.id))
    );
    for (const q of [
      "Holosun",
      "red dots",
      "under 1000",
      "documented compatible",
      "compare",
      "optics",
    ]) {
      const r = ask(q, c, data);
      for (const id of ids(r)) {
        expect(allIds.has(id)).toBe(true);
        expect(id).not.toBe("op-hidden");
      }
    }
    expect(c.build).toEqual(before);
  });
});

describe("assistant providers", () => {
  it("local provider wraps ask", async () => {
    const r = await localProvider.ask("help", ctx());
    expect(r.intent).toBe("help");
  });

  it("phrased provider only replaces text and rejects invented prices", async () => {
    const good = createPhrasedProvider(
      async () => "Here are two compact dots.",
      data
    );
    const r = await good.ask("Show me compact red-dot optics", ctx());
    expect(r.text).toBe("Here are two compact dots.");
    expect(ids(r).sort()).toEqual(["op-507", "op-t2"]);

    const lying = createPhrasedProvider(
      async () => "The 507 is on sale for $99!",
      data
    );
    expect(
      (await lying.ask("Show me compact red-dot optics", ctx())).text
    ).toMatch(/^2 matches/);

    const broken = createPhrasedProvider(async () => {
      throw new Error("offline");
    }, data);
    expect((await broken.ask("help", ctx())).intent).toBe("help");
  });
});
