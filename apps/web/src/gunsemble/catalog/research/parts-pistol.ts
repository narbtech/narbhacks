import type { z } from "zod";
import type { PartProposal, ProductResearch } from "../../contracts";

const D = "2026-11-22";
type Prop = z.input<typeof PartProposal>;
type Res = z.input<typeof ProductResearch>;
type Src = NonNullable<Res["sources"]>[number];
type Reg = NonNullable<Res["regulatory"]>[number];
type Cat = Prop["category"];
type Std = NonNullable<Res["requires"]>[number]["standard"];

const src = (
  url: string,
  publisher: string,
  kind: Src["kind"],
  title: string
): Src => ({ url, publisher, kind, title, retrievedAt: D });

interface Def {
  id: string;
  slot: string;
  brand: string;
  name: string;
  category: Cat;
  visual?: Prop["visual"];
  madeFor?: string[];
  source: Src;
  /** retailer listing, when the source is an approved retailer's exact product page */
  retailer?: { id: string; title: string };
  /** manufacturer listing id when the source is the maker's own page */
  mfr?: string;
  statement?: string;
  fitTarget?: string;
  requires?: { standard: Std; note?: string }[];
  specs?: [string, string][];
  msrpUsd?: number;
  sku?: string;
  regulatory?: Reg[];
}

function build(defs: Def[]): { parts: Prop[]; research: Res[] } {
  const parts: Prop[] = [];
  const research: Res[] = [];
  for (const d of defs) {
    parts.push({
      id: d.id,
      platform: "pistol",
      slot: d.slot,
      brand: d.brand,
      name: d.name,
      category: d.category,
      visual: d.visual ?? {},
      madeFor: d.madeFor ?? [],
    });
    const listings: NonNullable<Res["listings"]> = [];
    if (d.mfr)
      listings.push({
        retailerId: d.mfr,
        kind: "manufacturer-page",
        url: d.source.url,
        title: d.source.title,
        foundBy: "parts",
        checkedAt: D,
      });
    if (d.retailer)
      listings.push({
        retailerId: d.retailer.id,
        kind: "product-page",
        url: d.source.url,
        title: d.retailer.title,
        foundBy: "parts",
        checkedAt: D,
      });
    research.push({
      productId: d.id,
      sku: d.sku,
      msrpUsd: d.msrpUsd,
      msrpSource: d.msrpUsd ? d.source : undefined,
      requires: (d.requires ?? []).map((r) => ({ ...r, source: d.source })),
      fitments:
        d.statement && d.fitTarget
          ? [
              {
                target: d.fitTarget,
                state: "confirmed",
                statement: d.statement,
                source: d.source,
              },
            ]
          : [],
      specs: (d.specs ?? []).map(([label, value]) => ({
        label,
        value,
        source: d.source,
      })),
      regulatory: d.regulatory ?? [],
      sources: [d.source],
      listings,
      lastVerified: D,
    });
  }
  return { parts, research };
}

const Z = "ZEV Technologies";
const zev = (path: string, title: string) =>
  src(`https://www.zevtechnologies.com/${path}`, Z, "manufacturer", title);
const fax = (path: string, title: string) =>
  src(
    `https://faxonfirearms.com/${path}`,
    "Faxon Firearms",
    "manufacturer",
    title
  );
const mag = (url: string, title: string) =>
  src(url, "Magpul", "manufacturer", title);
const pa = (path: string, title: string) =>
  src(`https://www.primaryarms.com/${path}`, "Primary Arms", "retailer", title);
const T = "1/2x28 threaded muzzle";
const G19 = "glock.g19";

const { parts, research } = build([
  /* ---------------- barrels ---------------- */
  {
    id: "px-bbl-faxon-g19-match-threaded-nitride",
    slot: "barrel",
    brand: "Faxon Firearms",
    name: "Match Series Flame Fluted threaded barrel for Glock 19, black nitride",
    category: "barrel",
    visual: {
      color: "black nitride",
      note: "Fluted threaded 9mm barrel, thread protector included.",
    },
    madeFor: [G19],
    source: fax("handgun-barrels/glock/g19/", "Glock 19 Barrels"),
    mfr: "faxon",
    requires: [{ standard: "thread.1/2x28" }],
    specs: [
      ["Material", "416-R stainless"],
      ["Muzzle thread", T],
    ],
    regulatory: ["barrel.threaded"],
  },
  {
    id: "px-bbl-faxon-g19-match-threaded-tin",
    slot: "barrel",
    brand: "Faxon Firearms",
    name: "Match Series Flame Fluted threaded barrel for Glock 19, gold TiN",
    category: "barrel",
    visual: {
      color: "gold TiN",
      note: "Fluted threaded 9mm barrel, thread protector included.",
    },
    madeFor: [G19],
    source: fax(
      "GB910N19LGQ-T-TiN",
      "Threaded Glock 19 Barrel, Flame Fluted, TiN"
    ),
    mfr: "faxon",
    statement:
      "Listing says it fits Glock 19 Gen 2-6, Glock 45 and Glock 19X slides.",
    fitTarget: G19,
    requires: [{ standard: "thread.1/2x28" }],
    specs: [
      ["Material", "416-R stainless"],
      ["Muzzle thread", T],
    ],
    regulatory: ["barrel.threaded"],
  },
  {
    id: "px-bbl-faxon-g19-duty-threaded",
    slot: "barrel",
    brand: "Faxon Firearms",
    name: "Duty Series threaded barrel for Glock 19",
    category: "barrel",
    visual: {
      color: "black nitride",
      note: "Plain-profile threaded 9mm barrel.",
    },
    madeFor: [G19],
    source: fax("GA910N19NGQ-T", "Threaded Glock 19 Barrel, Duty Series"),
    mfr: "faxon",
    requires: [{ standard: "thread.1/2x28" }],
    regulatory: ["barrel.threaded"],
  },
  {
    id: "px-bbl-faxon-g34-match-threaded-nitride",
    slot: "barrel",
    brand: "Faxon Firearms",
    name: "Match Series Flame Fluted threaded barrel for Glock 34 Gen 2-4, black nitride",
    category: "barrel",
    visual: {
      color: "black nitride",
      note: "Long-slide G34 length fluted threaded barrel.",
    },
    madeFor: ["glock.g34"],
    source: fax(
      "GB910N34LGQ-T",
      "Faxon Match Series Flame Fluted Threaded Barrel for G34 Gen 2-4 9mm"
    ),
    mfr: "faxon",
    regulatory: ["barrel.threaded"],
  },
  {
    id: "px-bbl-faxon-g34-duty-threaded",
    slot: "barrel",
    brand: "Faxon Firearms",
    name: "Duty Series threaded 4150 nitride barrel for Glock 34",
    category: "barrel",
    visual: {
      color: "black nitride",
      note: "Long-slide G34 length threaded barrel.",
    },
    madeFor: ["glock.g34"],
    source: fax(
      "GA910N34NGQ-T",
      "Faxon Barrel, Threaded, 4150, Nitride For G34"
    ),
    mfr: "faxon",
    regulatory: ["barrel.threaded"],
  },
  {
    id: "px-bbl-zev-pro-g19-flush",
    slot: "barrel",
    brand: Z,
    name: "PRO Match barrel for Glock 19 Gen 1-5",
    category: "barrel",
    visual: { note: "Standard-length, non-threaded match barrel." },
    madeFor: [G19],
    source: zev(
      "shop/zev-pro-match-barrel-for-glock-19-gen-1-5/",
      "ZEV PRO Match Barrel for Glock 19 Gen 1-5"
    ),
    mfr: "zev-technologies",
    statement: "Product title names Glock 19 Gen 1-5.",
    fitTarget: G19,
  },
  {
    id: "px-bbl-zev-pro-g19-threaded",
    slot: "barrel",
    brand: Z,
    name: "PRO Match threaded barrel for Glock 19 Gen 1-5",
    category: "barrel",
    visual: {
      note: "Threaded match barrel; offered in black DLC and PVD bronze.",
    },
    madeFor: [G19],
    source: zev(
      "shop/zev-pro-match-threaded-barrel-for-glock-19-gen-1-5/",
      "ZEV PRO Match Threaded Barrel for Glock 19 Gen 1-5, 1/2x28"
    ),
    mfr: "zev-technologies",
    statement: "Product title names Glock 19 Gen 1-5.",
    fitTarget: G19,
    requires: [{ standard: "thread.1/2x28" }],
    specs: [
      ["Material", "416R stainless"],
      ["Muzzle thread", T],
    ],
    regulatory: ["barrel.threaded"],
  },
  {
    id: "px-bbl-zev-pro-g17-threaded",
    slot: "barrel",
    brand: Z,
    name: "PRO Match threaded barrel for Glock 17 Gen 1-4",
    category: "barrel",
    visual: {
      note: "Full-size G17 length threaded barrel; black DLC or PVD bronze.",
    },
    madeFor: ["glock.g17"],
    source: zev(
      "shop/zev-pro-match-threaded-barrel-for-glock-17-gen-1-4/",
      "ZEV PRO Match Threaded Barrel for Glock 17 Gen 1-4"
    ),
    mfr: "zev-technologies",
    requires: [{ standard: "thread.1/2x28" }],
    regulatory: ["barrel.threaded"],
  },
  {
    id: "px-bbl-zev-pro-g17-flush",
    slot: "barrel",
    brand: Z,
    name: "PRO Match barrel for Glock 17 Gen 1-4",
    category: "barrel",
    visual: { note: "Full-size G17 length, non-threaded match barrel." },
    madeFor: ["glock.g17"],
    source: zev(
      "shop/zev-pro-match-barrel-for-glock-17-gen-1-4/",
      "ZEV PRO Match Barrel for Glock 17 Gen 1-4"
    ),
    mfr: "zev-technologies",
  },
  {
    id: "px-bbl-zev-optimized-g17-threaded-gen5",
    slot: "barrel",
    brand: Z,
    name: "Optimized Match threaded barrel for Glock 17 Gen 5",
    category: "barrel",
    visual: { note: "Gen 5 G17 threaded barrel; black DLC or PVD bronze." },
    madeFor: ["glock.g17"],
    source: zev(
      "shop/zev-optimized-match-threaded-barrel-for-glock-17-gen-5/",
      "ZEV Optimized Match Threaded Barrel for Glock 17"
    ),
    mfr: "zev-technologies",
    regulatory: ["barrel.threaded"],
  },
  {
    id: "px-bbl-zev-optimized-g19-threaded",
    slot: "barrel",
    brand: Z,
    name: "Optimized Match threaded barrel for Glock 19, DLC",
    category: "barrel",
    visual: { color: "black DLC", note: "Threaded match barrel." },
    madeFor: [G19],
    source: zev(
      "ZEV-Optimized-Match-Barrel-G19-Gen1-5-1-2x28-Threading-DLC",
      "ZEV Optimized Match Threaded Barrel for Glock 19"
    ),
    mfr: "zev-technologies",
    requires: [{ standard: "thread.1/2x28" }],
    regulatory: ["barrel.threaded"],
  },
  {
    id: "px-bbl-zev-optimized-g19-flush",
    slot: "barrel",
    brand: Z,
    name: "Optimized Match barrel for Glock 19 Gen 1-5",
    category: "barrel",
    visual: { note: "Standard-length, non-threaded barrel." },
    madeFor: [G19],
    source: zev(
      "shop/zev-optimized-match-barrel-for-glock-19-gen-1-5/",
      "ZEV Optimized Match Barrel for Glock 19 Gen 1-5"
    ),
    mfr: "zev-technologies",
  },
  {
    id: "px-bbl-trueprecision-g19-threaded",
    slot: "barrel",
    brand: "True Precision",
    name: "Threaded barrel for Glock 19, 19X and 45 Gen 1-5",
    category: "barrel",
    visual: {
      note: "Threaded 9mm barrel offered in several finishes (stainless, gold TiN, black DLC, black nitride, copper and others).",
    },
    madeFor: [G19],
    source: src(
      "https://www.midwestgunworks.com/page/mgwi/prod/tp-g19b",
      "Midwest Gun Works",
      "retailer",
      "True Precision Threaded Barrel for Glock G19, G19X, & G45 Gen1-5, 9mm"
    ),
    regulatory: ["barrel.threaded"],
  },
  {
    id: "px-bbl-trueprecision-g19-threaded-copper",
    slot: "barrel",
    brand: "True Precision",
    name: "Threaded barrel for Glock 19, copper TiCN",
    category: "barrel",
    visual: {
      color: "copper TiCN",
      note: "Threaded 9mm barrel with thread protector.",
    },
    madeFor: [G19],
    source: src(
      "https://palmettostatearmory.com/true-precision-threaded-barrel-9mm-for-glock-19-copper-ticn-finish-includes-thread-protector.html",
      "Palmetto State Armory",
      "retailer",
      "True Precision Threaded Barrel 9mm for Glock 19, Copper TiCN"
    ),
    retailer: {
      id: "palmetto-state-armory",
      title: "True Precision threaded barrel, Glock 19, copper TiCN",
    },
    regulatory: ["barrel.threaded"],
  },
  {
    id: "px-bbl-agency-arms-g19-midline-tin",
    slot: "barrel",
    brand: "Agency Arms",
    name: "Mid Line fluted threaded barrel for Glock 19, titanium nitride",
    category: "barrel",
    visual: { color: "gold titanium nitride", note: "Fluted threaded barrel." },
    madeFor: [G19],
    source: pa(
      "agency-arms-glock-19-barrel-9mm-mid-line-fluted-threaded-titanium-nitride",
      "Agency Arms Mid Line Fluted Threaded Barrel for Glock 19 - 1/2x28 - Titanium Nitride"
    ),
    retailer: {
      id: "primary-arms",
      title: "Agency Arms Mid Line fluted threaded Glock 19 barrel, TiN",
    },
    requires: [{ standard: "thread.1/2x28" }],
    regulatory: ["barrel.threaded"],
  },
  {
    id: "px-bbl-strike-g19-spiral-tin",
    slot: "barrel",
    brand: "Strike Industries",
    name: "Threaded spiral-fluted barrel for Glock 19, TiN",
    category: "barrel",
    visual: { color: "gold TiN", note: "Spiral-fluted threaded barrel." },
    madeFor: [G19],
    source: src(
      "https://www.kygunco.com/product/strike-industries-threaded-barrel-glock-g19-tin",
      "KYGunCo",
      "retailer",
      "Strike Industries Threaded Barrel Glock G19 TiN"
    ),
    retailer: {
      id: "kygunco",
      title: "Strike Industries threaded barrel, Glock G19, TiN",
    },
    regulatory: ["barrel.threaded"],
  },
  {
    id: "px-bbl-lantac-g19-fluted-bronze",
    slot: "barrel",
    brand: "LANTAC",
    name: "9ine threaded fluted barrel for Glock 19, bronze",
    category: "barrel",
    visual: { color: "bronze", note: "Fluted threaded barrel." },
    madeFor: [G19],
    source: src(
      "https://gritrsports.com/lantac-usa-g19-threaded-bronze-barrel-01-gb-g19-th-brnz",
      "GritR Sports",
      "retailer",
      "LANTAC USA Threaded Bronze Barrel for Glock 19"
    ),
    requires: [{ standard: "thread.1/2x28" }],
    specs: [["Material", "416R stainless"]],
    regulatory: ["barrel.threaded"],
  },
  {
    id: "px-bbl-l2d-g19-match-bronze",
    slot: "barrel",
    brand: "L2D Combat",
    name: "Precision Match threaded barrel for Glock 19, bronze",
    category: "barrel",
    visual: { color: "bronze", note: "Threaded match barrel." },
    madeFor: [G19],
    source: pa(
      "l2d-combat-precision-match-threaded-barrel-for-glock-19-bronze",
      "L2D Combat Precision Match Threaded Barrel for GLOCK 19 - Bronze"
    ),
    retailer: {
      id: "primary-arms",
      title: "L2D Combat Precision Match threaded Glock 19 barrel, bronze",
    },
    regulatory: ["barrel.threaded"],
  },
  {
    id: "px-bbl-shadow-g19-threaded-fluted",
    slot: "barrel",
    brand: "Shadow Systems",
    name: "Threaded and fluted match barrel for Glock 19 Gen 1-5",
    category: "barrel",
    visual: {
      note: "Fluted threaded 9mm barrel, 4.5 in overall; bronze or gold finish.",
    },
    madeFor: [G19],
    source: src(
      "https://www.midwestgunworks.com/page/mgwi/prod/sg9c-01-03tf",
      "Midwest Gun Works",
      "retailer",
      "Shadow Systems 9mm Threaded & Fluted Match Barrel for Glock 19 (Gen 1-5)"
    ),
    regulatory: ["barrel.threaded"],
  },

  /* ---------------- slides ---------------- */
  {
    id: "px-sl-zev-z19-duty-stripped",
    slot: "slide",
    brand: Z,
    name: "Z19 Duty stripped slide for Glock 19 (RMR or ACRO cut)",
    category: "action.part",
    visual: {
      note: "Stripped aftermarket slide with optic cut; separate Gen 1-3 and Gen 5 versions.",
    },
    madeFor: [G19],
    source: zev(
      "category/glock-parts/glock-slides/",
      "Glock Slides - ZEV Technologies"
    ),
    mfr: "zev-technologies",
    requires: [{ standard: "footprint.rmr" }, { standard: "footprint.acro" }],
  },
  {
    id: "px-sl-zev-combat-hypercomp-kit",
    slot: "slide",
    brand: Z,
    name: "Combat Hypercomp slide kit for Gen 3 Glock 19 / OZ9c",
    category: "action.part",
    visual: {
      color: "DLC",
      note: "Complete slide with ported barrel and compensator.",
    },
    madeFor: [G19],
    source: zev(
      "shop/combat-hypercomp-slide-kit/",
      "Combat Hypercomp Slide Kit - ZEV Technologies"
    ),
    mfr: "zev-technologies",
    statement: "Listing says the kit fits a Gen 3 Glock 19 or OZ9c.",
    fitTarget: G19,
  },
  {
    id: "px-sl-zaffiri-zps4-g19",
    slot: "slide",
    brand: "Zaffiri Precision",
    name: "ZPS.4 stripped slide for Glock 19 Gen 3/4/5",
    category: "action.part",
    visual: { note: "Stripped optic-cut slide, no internals." },
    madeFor: [G19],
    source: src(
      "https://wingtactical.com/firearm-parts/glock-parts/slides/zaffiri-precision-zps-4-slide-for-glock-19",
      "Wing Tactical",
      "retailer",
      "Zaffiri Precision ZPS.4 Slide for Glock 19"
    ),
    requires: [
      {
        standard: "footprint.rmr",
        note: "Cut for RMR / SRO and Holosun 407c / 507c.",
      },
    ],
  },
  {
    id: "px-sl-zaffiri-zps1-g19-fde",
    slot: "slide",
    brand: "Zaffiri Precision",
    name: "ZPS.1 optic-ready slide for Glock 19 Gen 3, FDE",
    category: "action.part",
    visual: { color: "FDE", note: "Stripped optic-ready slide." },
    madeFor: [G19],
    source: src(
      "https://www.brownells.com/gun-parts/handgun-parts/handgun-slides-parts/zps.1-slide-glock-19-gen-3-9mm-luger-optic-ready-fde/",
      "Brownells",
      "retailer",
      "ZPS.1 Slide Glock 19 Gen 3 9mm Luger Optic Ready FDE"
    ),
    retailer: {
      id: "brownells",
      title: "Zaffiri ZPS.1 slide, Glock 19 Gen 3, optic ready, FDE",
    },
  },
  {
    id: "px-sl-zaffiri-zps5-g19-od",
    slot: "slide",
    brand: "Zaffiri Precision",
    name: "ZPS.5 optic-ready slide for Glock 19 Gen 3, OD green",
    category: "action.part",
    visual: { color: "OD green", note: "Stripped optic-ready slide." },
    madeFor: [G19],
    source: src(
      "https://www.brownells.com/gun-parts/handgun-parts/handgun-slides-parts/zps.5-slide-glock-19-gen-3-9mm-luger-optic-ready-od-green-d2ac35c3/",
      "Brownells",
      "retailer",
      "ZPS.5 Slide Glock 19 Gen 3 9mm Luger Optic Ready OD Green"
    ),
    retailer: {
      id: "brownells",
      title: "Zaffiri ZPS.5 slide, Glock 19 Gen 3, optic ready, OD green",
    },
  },
  {
    id: "px-sl-norsso-n19-piranha-gen34",
    slot: "slide",
    brand: "Norsso",
    name: "N19 Piranha TP stripped slide for Glock 19 Gen 3/4, RMR cut",
    category: "action.part",
    visual: {
      color: "black",
      note: "Stripped slide, RMR cut, channel liner installed.",
    },
    madeFor: [G19],
    source: pa(
      "norsso-n19-pirahna-tp-stripped-slide-glock-19-gen3-4-rmr-cut-black",
      "Norsso N19 Pirahna TP Stripped Slide Glock 19 Gen3-4 RMR Cut Black"
    ),
    retailer: {
      id: "primary-arms",
      title: "Norsso N19 Piranha TP stripped slide, Glock 19 Gen 3-4, RMR cut",
    },
    requires: [{ standard: "footprint.rmr" }],
  },
  {
    id: "px-sl-norsso-n19-reptile-gen5",
    slot: "slide",
    brand: "Norsso",
    name: "N19 Reptile C stripped slide for Glock 19 Gen 5, RMR cut",
    category: "action.part",
    visual: { color: "black", note: "Stripped slide with RMR cut." },
    madeFor: [G19],
    source: pa(
      "norsso-n19-reptile-c-stripped-slide-fits-glock-19-gen-5-rmr-cut-black",
      "Norsso N19 Reptile C Stripped Slide Fits GLOCK 19 Gen 5 - RMR Cut - Black"
    ),
    retailer: {
      id: "primary-arms",
      title: "Norsso N19 Reptile C stripped slide, Glock 19 Gen 5, RMR cut",
    },
    requires: [{ standard: "footprint.rmr" }],
  },
  {
    id: "px-sl-norsso-n19-special-order",
    slot: "slide",
    brand: "Norsso",
    name: "N19 special order slide for Glock 19 Gen 3-5",
    category: "action.part",
    visual: { note: "Stainless aftermarket slide, customer-specified cuts." },
    madeFor: [G19],
    source: src(
      "https://norsso.com/slides/glock-slides/g19/n19-special-order-slide-for-glock-19-gen-3-5/",
      "Norsso",
      "manufacturer",
      "N19 Special Order Slide for Glock 19 Gen 3-5"
    ),
    mfr: "norsso",
    msrpUsd: 269,
  },
  {
    id: "px-sl-greyghost-v5-g19-gen5",
    slot: "slide",
    brand: "Grey Ghost Precision",
    name: "Optic Ready V5 stripped slide for Glock 19 Gen 5",
    category: "action.part",
    visual: {
      color: "black nitride",
      note: "Stripped billet 17-4 stainless slide with milled optic cut.",
    },
    madeFor: [G19],
    source: src(
      "https://gunmagwarehouse.com/grey-ghost-precision-optic-ready-v5-stripped-slide-for-gen-5-glock-19-pistols.html",
      "Gunmag Warehouse",
      "retailer",
      "Grey Ghost Precision Optic Ready V5 Stripped Slide for Gen 5 Glock 19 Pistols"
    ),
  },
  {
    id: "px-sl-greyghost-v3-g19-gen4",
    slot: "slide",
    brand: "Grey Ghost Precision",
    name: "V3 stripped slide for Glock 19 Gen 4, DeltaPoint Pro / RMR dual cut",
    category: "action.part",
    visual: { note: "Stripped slide with dual optic cut." },
    madeFor: [G19],
    source: pa(
      "grey-ghost-precision-v3-glock-19-gen-4-stripped-slide-with-delta-point-pro-rmr-dual-optic-cut",
      "Grey Ghost Precision V3 Slide for GLOCK 19 Gen4 - Stripped - DeltaPoint Pro/RMR Dual Optic Cut"
    ),
    retailer: {
      id: "primary-arms",
      title:
        "Grey Ghost Precision V3 stripped slide, Glock 19 Gen 4, dual optic cut",
    },
    requires: [{ standard: "footprint.rmr" }, { standard: "footprint.dpp" }],
  },

  /* ---------------- magazines ---------------- */
  ...(
    [
      [
        "px-mag-magpul-gl9-10",
        "PMAG 10 GL9",
        10,
        "https://magpul.com/firearm-accessories/pmags/pmag-10-gl9-glock-g17.html",
        undefined,
      ],
      [
        "px-mag-magpul-gl9-15",
        "PMAG 15 GL9",
        15,
        "https://magpul.com/firearm-accessories/pmags/glock/pmag-15-gl9-glock-g19.html",
        "MAG550",
      ],
      [
        "px-mag-magpul-gl9-17",
        "PMAG 17 GL9",
        17,
        "https://magpul.com/pmag-17-gl9-glock-17.html",
        "MAG546",
      ],
      [
        "px-mag-magpul-gl9-21",
        "PMAG 21 GL9",
        21,
        "https://magpul.com/pmag21gl9-9x19-glock.html",
        "MAG661",
      ],
      [
        "px-mag-magpul-gl9-27",
        "PMAG 27 GL9",
        27,
        "https://magpul.com/pmag-27-gl9-glock.html",
        "MAG662",
      ],
    ] as const
  ).map(
    ([id, name, n, url, sku]): Def => ({
      id,
      slot: "magazine",
      brand: "Magpul",
      name: `${name} 9mm magazine for Glock`,
      category: "magazine",
      visual: {
        capacity: n,
        note: "Polymer double-stack Glock-pattern magazine.",
      },
      madeFor: [G19],
      source: mag(url, `Magpul ${name}`),
      mfr: "magpul",
      sku,
      requires: [{ standard: "glock.mag.9mm" }],
      regulatory:
        n > 15
          ? ["magazine.over-15", "magazine.over-10"]
          : n > 10
            ? ["magazine.over-10"]
            : [],
    })
  ),

  /* ---------------- base pads ---------------- */
  {
    id: "px-bp-taran-firepower-g19-23",
    slot: "baseplate",
    brand: "Taran Tactical",
    name: "Firepower magazine base pad extension +2/+3 for Glock 19/23",
    category: "magazine.accessory",
    visual: { color: "black", note: "Machined aluminum extended base pad." },
    madeFor: [G19],
    source: src(
      "https://blackstoneshooting.com/taran-tactical-firepower-magazine-base-pad-extension-2-3-for-glock-19-23-black/",
      "Blackstone Shooting",
      "retailer",
      "Taran Tactical Firepower, Magazine Base Pad Extension +2/+3 for Glock 19/23, Black"
    ),
  },
  {
    id: "px-bp-warne-g19-plus5",
    slot: "baseplate",
    brand: "Warne",
    name: "Extended base pad +5/+4 for Glock 19/23",
    category: "magazine.accessory",
    visual: { note: "Extended base pad." },
    madeFor: [G19],
    source: src(
      "https://gunmagwarehouse.com/warne-scope-mounts-extended-base-pad-for-glock-19-23-5-4.html",
      "Gunmag Warehouse",
      "retailer",
      "Warne Scope Mounts +5 / +4 Extended Base Pad for Glock 19 / 23"
    ),
  },
  {
    id: "px-bp-warne-g19-plus3",
    slot: "baseplate",
    brand: "Warne",
    name: "Extended base pad +3/+2 for Glock 19/23",
    category: "magazine.accessory",
    visual: { note: "Extended base pad." },
    madeFor: [G19],
    source: src(
      "https://gunmagwarehouse.com/warne-scope-mounts-extended-base-pad-for-glock-19-23-3-2.html",
      "Gunmag Warehouse",
      "retailer",
      "Warne Scope Mounts +3 / +2 Extended Base Pad for Glock 19 / 23"
    ),
  },
  {
    id: "px-bp-springer-g19-plus3",
    slot: "baseplate",
    brand: "Springer Precision",
    name: "9mm +3 magazine extension for Glock 19, black",
    category: "magazine.accessory",
    visual: { color: "black", note: "Extended base pad." },
    madeFor: [G19],
    source: src(
      "https://www.rainierarms.com/springer-precision-glock-19-9mm-3-magazine-extension-black/",
      "Rainier Arms",
      "retailer",
      "Springer Precision 9mm +3 Magazine Extension For Glock 19 - Black"
    ),
    retailer: {
      id: "rainier-arms",
      title: "Springer Precision +3 Glock 19 magazine extension, black",
    },
  },
  {
    id: "px-bp-tyrant-g19-plus45-red",
    slot: "baseplate",
    brand: "Tyrant Designs",
    name: "Magazine extension +4/5 for Glock 19, red",
    category: "magazine.accessory",
    visual: { color: "red", note: "Extended base pad." },
    madeFor: [G19],
    source: pa(
      "tyrant-designs-glock-19-magazine-extension-4-5-red",
      "Tyrant Designs Magazine Extension +4/5 For Glock 19 - Red"
    ),
    retailer: {
      id: "primary-arms",
      title: "Tyrant Designs +4/5 Glock 19 magazine extension, red",
    },
  },
  {
    id: "px-bp-hogue-g19-overmolded",
    slot: "baseplate",
    brand: "Hogue",
    name: "Overmolded rubber extension base pad for Glock 19 10/15-round magazines",
    category: "magazine.accessory",
    visual: {
      note: "Overmolded rubber grip-extension base pad; black and FDE.",
    },
    madeFor: [G19],
    source: src(
      "https://www.hogueinc.com/overmolded-rubber-grip-extension-base-pad-glock-19-10-15-round-magazines-black-glock-26-9mm",
      "Hogue",
      "manufacturer",
      "Overmolded Rubber Grip Extension Base Pad, Glock 19 10/15 round magazines, black"
    ),
    mfr: "hogue",
  },

  /* ---------------- magwells ---------------- */
  {
    id: "px-mw-zev-pro-gen14-compact",
    slot: "magwell",
    brand: Z,
    name: "Universal PRO magwell, Gen 1-4 compact",
    category: "other",
    visual: { note: "Flared aluminum magwell." },
    madeFor: [G19],
    source: zev(
      "shop/zev-universal-pro-magwell-gen-1-4-compact/",
      "ZEV Universal PRO Magwell Gen 1-4, Compact"
    ),
    mfr: "zev-technologies",
    statement: "Listing says it fits the G23, G32, G38 and Glock 19 Gen 1-4.",
    fitTarget: G19,
  },
  {
    id: "px-mw-zev-pro-gen5-compact",
    slot: "magwell",
    brand: Z,
    name: "PRO compact one-piece magwell, Gen 5",
    category: "other",
    visual: { note: "One-piece flared magwell for Gen 5 compact frames." },
    madeFor: [G19],
    source: zev(
      "shop/zev-pro-compact-one-piece-magwell-gen-5/",
      "ZEV PRO Compact One Piece Magwell Gen 5"
    ),
    mfr: "zev-technologies",
  },
  {
    id: "px-mw-agency-duty-gen5",
    slot: "magwell",
    brand: "Agency Arms",
    name: "Duty magwell for Glock Gen 5",
    category: "other",
    visual: {
      color: "black",
      note: "Two-piece anodized 6061 aluminum magwell and grip plug.",
    },
    madeFor: [G19],
    source: src(
      "https://www.agencyarms.com/agency-arms-duty-magwell-for-glock-gen-5-models",
      "Agency Arms",
      "manufacturer",
      "Agency Arms Duty Magwell (for Glock Gen 5 models)"
    ),
    mfr: "agency-arms",
    msrpUsd: 125,
  },
  {
    id: "px-mw-agency-edc-gen3",
    slot: "magwell",
    brand: "Agency Arms",
    name: "EDC magwell for Glock Gen 3",
    category: "other",
    visual: { color: "black", note: "Hard-anodized 6061 aluminum magwell." },
    madeFor: [G19],
    source: src(
      "https://www.agencyarms.com/product/agency-arms-edc-magwell-for-glock-gen-3-models/",
      "Agency Arms",
      "manufacturer",
      "Agency Arms EDC Magwell (for Glock Gen 3 models)"
    ),
    mfr: "agency-arms",
  },
  {
    id: "px-mw-strike-gen5",
    slot: "magwell",
    brand: "Strike Industries",
    name: "Gen 5 magwell for Glock",
    category: "other",
    visual: { note: "Low-profile flared magwell." },
    madeFor: [G19],
    source: src(
      "https://www.opticsplanet.com/strike-industries-gen5-magwell-for-glock.html",
      "OpticsPlanet",
      "retailer",
      "Strike Industries Gen5 Magwell for Glock"
    ),
    retailer: {
      id: "opticsplanet",
      title: "Strike Industries Gen 5 Glock magwell",
    },
  },
  {
    id: "px-mw-strike-gen3-g17",
    slot: "magwell",
    brand: "Strike Industries",
    name: "Gen 3 magwell for Glock 17, 22, 31, 34",
    category: "other",
    visual: { note: "Low-profile flared magwell." },
    madeFor: ["glock.g17"],
    source: src(
      "https://gunmagwarehouse.com/strike-industries-gen3-magwell-for-gen-3-glock-17-22-31-34-pistols.html",
      "Gunmag Warehouse",
      "retailer",
      "Strike Industries GEN3 Magwell for Gen 3 Glock 17, 22, 31, 34 Pistols"
    ),
  },
  {
    id: "px-mw-slr-glock",
    slot: "magwell",
    brand: "SLR Rifleworks",
    name: "Glock magwell adapter",
    category: "other",
    visual: { note: "Magwell offered in regular and short heights." },
    madeFor: [G19],
    source: src(
      "https://www.opticsplanet.com/slr-glock-magwell-adapter.html",
      "OpticsPlanet",
      "retailer",
      "SLR Glock Magwell Adapter"
    ),
    retailer: { id: "opticsplanet", title: "SLR Rifleworks Glock magwell" },
  },
  {
    id: "px-mw-taran-carry-gen5",
    slot: "magwell",
    brand: "Taran Tactical",
    name: "Carry magwell for Gen 5 Glock 17/22/34/35/45, titanium gray",
    category: "other",
    visual: { color: "titanium gray", note: "Compact carry-style magwell." },
    madeFor: ["glock.g17"],
    source: src(
      "https://www.evike.com/products/14588/Taran-Tactical-Innovations-Carry-Mag-Well-for-GLOCK-Pistols-Model-Gen-5-17-22-34-35-45-Titanium-Gray/",
      "Evike",
      "retailer",
      "Taran Tactical Innovations Carry Mag Well for GLOCK Pistols Gen 5 17/22/34/35/45, Titanium Gray"
    ),
  },

  /* ---------------- muzzle devices ---------------- */
  {
    id: "px-mz-zev-v2-pro-gen14",
    slot: "muzzle",
    brand: Z,
    name: "V2 PRO compensator, Gen 1-4",
    category: "muzzle.device",
    visual: {
      color: "black",
      note: "Ported aluminum slide-mounted compensator, hard anodized.",
    },
    madeFor: [G19],
    source: zev(
      "shop/zev-v2-pro-compensator/",
      "ZEV V2 PRO Compensator Gen 1-4"
    ),
    mfr: "zev-technologies",
    requires: [{ standard: "thread.1/2x28" }],
    specs: [["Construction", "Aluminum, black hard anodize"]],
  },
  {
    id: "px-mz-zev-v2-pro-gen5",
    slot: "muzzle",
    brand: Z,
    name: "V2 PRO compensator, Gen 5",
    category: "muzzle.device",
    visual: { note: "Ported slide-mounted compensator for Gen 5 pistols." },
    madeFor: [G19],
    source: zev(
      "shop/zev-v2-pro-compensator-gen-5/",
      "ZEV V2 PRO Compensator Gen 5"
    ),
    mfr: "zev-technologies",
  },
  {
    id: "px-mz-killer-velocity",
    slot: "muzzle",
    brand: "Killer Innovations",
    name: "Velocity compensator for Glock",
    category: "muzzle.device",
    visual: {
      note: "Slide-mounted compensator; generation-specific versions.",
    },
    madeFor: [G19],
    source: src(
      "https://killer-innovations.com/shop/glock-compensator/",
      "Killer Innovations",
      "manufacturer",
      "Glock compensator"
    ),
    mfr: "killer-innovations",
    requires: [{ standard: "thread.1/2x28" }],
  },
  {
    id: "px-mz-killer-velocity-gen5",
    slot: "muzzle",
    brand: "Killer Innovations",
    name: "Velocity compensator for Glock 17/19 Gen 5",
    category: "muzzle.device",
    visual: { note: "Gen 5 version of the Velocity compensator." },
    madeFor: [G19],
    source: src(
      "https://rainierarms.com/killer-innovations-velocity-glock-compensator-gen-5",
      "Rainier Arms",
      "retailer",
      "Killer Innovations Velocity Glock Compensator Gen 5"
    ),
    retailer: {
      id: "rainier-arms",
      title: "Killer Innovations Velocity compensator, Glock Gen 5",
    },
  },
  {
    id: "px-mz-radian-afterburner-ramjet",
    slot: "muzzle",
    brand: "Radian Weapons",
    name: "Afterburner + Ramjet barrel and compensator for Glock",
    category: "muzzle.device",
    visual: {
      note: "Ported barrel with micro-compensator; on a G19 the slide length reaches G17 length.",
    },
    madeFor: [G19],
    source: src(
      "https://radianweapons.com/product/afterburner-ramjet-for-glock",
      "Radian Weapons",
      "manufacturer",
      "Afterburner + Ramjet for Glock"
    ),
    mfr: "radian-weapons",
    msrpUsd: 389.95,
  },
  {
    id: "px-mz-strike-mass-driver-gen5",
    slot: "muzzle",
    brand: "Strike Industries",
    name: "G5 Mass Driver slide-mounted compensator for Glock Gen 5",
    category: "muzzle.device",
    visual: { note: "Slide-mounted compensator." },
    madeFor: [G19],
    source: src(
      "https://www.evike.com/products/97827/Strike-Industries-G5-Mass-Driver-Slide-Mounted-Compensator-for-Glock-Gen-5-Pistols/",
      "Evike",
      "retailer",
      "Strike Industries G5 Mass Driver Slide Mounted Compensator for Glock Gen 5 Pistols"
    ),
  },
  {
    id: "px-mz-strike-mass-driver-gen4",
    slot: "muzzle",
    brand: "Strike Industries",
    name: "Glock Gen 4 Mass Driver compensator",
    category: "muzzle.device",
    visual: { note: "Slide-mounted compensator." },
    madeFor: [G19],
    source: src(
      "https://ar15discounts.com/products/strike-industries-glock-gen-4-mass-driver-comp/",
      "AR15Discounts",
      "retailer",
      "Strike Industries Glock Gen 4 Mass Driver Comp"
    ),
  },
  {
    id: "px-mz-tyrant-tcomp-gen4",
    slot: "muzzle",
    brand: "Tyrant Designs",
    name: "T-Comp compensator for Gen 4 Glock 19",
    category: "muzzle.device",
    visual: { note: "CNC-machined two-piece compensator." },
    madeFor: [G19],
    source: src(
      "https://gunmagwarehouse.com/tyrant-designs-glock-19-gen-4-t-comp-compensator.html",
      "Gunmag Warehouse",
      "retailer",
      "Tyrant Designs T-Comp Compensator for Gen 4 Glock 19 Pistols"
    ),
  },
  {
    id: "px-mz-tyrant-comp-gen5-gold",
    slot: "muzzle",
    brand: "Tyrant Designs",
    name: "Compensator for Glock Gen 5, black and gold",
    category: "muzzle.device",
    visual: { color: "black and gold", note: "CNC-machined compensator." },
    madeFor: [G19],
    source: pa(
      "tyrant-designs-glock-compensator-gen-5-black-gold",
      "Tyrant Designs Compensator For Glock Gen5 - Black/Gold"
    ),
    retailer: {
      id: "primary-arms",
      title: "Tyrant Designs Gen 5 Glock compensator, black/gold",
    },
  },

  /* ---------------- triggers ---------------- */
  {
    id: "px-tr-timney-alpha-gen34",
    slot: "trigger",
    brand: "Timney",
    name: "Alpha Competition trigger for Glock Gen 3-4",
    category: "trigger",
    visual: { note: "Pivoting competition trigger shoe." },
    madeFor: [G19],
    source: pa(
      "timney-alpha-competition-trigger-fits-glock-gen-3-4",
      "Timney Alpha Competition Trigger Fits Glock Gen3-4"
    ),
    retailer: {
      id: "primary-arms",
      title: "Timney Alpha Competition trigger, Glock Gen 3-4",
    },
  },
  {
    id: "px-tr-timney-alpha-gen5",
    slot: "trigger",
    brand: "Timney",
    name: "Alpha Competition Series trigger for Glock Gen 5",
    category: "trigger",
    visual: { note: "Pivoting competition trigger shoe." },
    madeFor: [G19],
    source: pa(
      "timney-alpha-competition-series-trigger-glock-gen-5",
      "Timney Alpha Competition Series Trigger Glock Gen 5"
    ),
    retailer: {
      id: "primary-arms",
      title: "Timney Alpha Competition trigger, Glock Gen 5",
    },
  },
  {
    id: "px-tr-overwatch-tac-gen14",
    slot: "trigger",
    brand: "Overwatch Precision",
    name: "TAC trigger for Glock Gen 1-4, black and gold",
    category: "trigger",
    visual: {
      color: "black and gold",
      note: "Flat-faced aluminum trigger shoe on a plated trigger bar.",
    },
    madeFor: [G19],
    source: pa(
      "overwatch-precision-glock-gen-1-4-9-40-357-tac-trigger-black-gold",
      "Overwatch Precision Glock Gen1-4 9/40/357 TAC Trigger - Black/Gold"
    ),
    retailer: {
      id: "primary-arms",
      title: "Overwatch Precision TAC trigger, Glock Gen 1-4",
    },
  },
  {
    id: "px-tr-overwatch-tac-gen5",
    slot: "trigger",
    brand: "Overwatch Precision",
    name: "TAC trigger for Glock Gen 5 9mm, gun metal gray and black",
    category: "trigger",
    visual: {
      color: "gray and black",
      note: "Flat-faced aluminum trigger shoe.",
    },
    madeFor: [G19],
    source: pa(
      "overwatch-precision-tac-trigger-fits-glock-gen5-9mm-gun-metal-gray-black",
      "Overwatch Precision Tac Trigger Fits Glock Gen5 9mm - Gun Metal Gray/Black"
    ),
    retailer: {
      id: "primary-arms",
      title: "Overwatch Precision TAC trigger, Glock Gen 5",
    },
  },

  /* ---------------- sights ---------------- */
  {
    id: "px-si-trijicon-bt-glock",
    slot: "sights",
    brand: "Trijicon",
    name: "Bright & Tough night sight set for Glock",
    category: "sight.iron",
    visual: { note: "Three-dot tritium night sights." },
    madeFor: [G19],
    source: src(
      "https://www.bhphotovideo.com/c/product/550141-REG/Trijicon_GL01_Bright_Tough_Night.html",
      "B&H Photo",
      "retailer",
      "Trijicon Bright & Tough Night Sight Set - Glock Pistol"
    ),
    sku: "GL01",
  },
  {
    id: "px-si-trijicon-bt-supp-glock",
    slot: "sights",
    brand: "Trijicon",
    name: "Bright & Tough suppressor-height night sight set for Glock",
    category: "sight.iron",
    visual: {
      note: "Tall tritium night sights for use with an optic or suppressor.",
    },
    madeFor: [G19],
    source: pa(
      "trijicon-bright-tough-night-sight-suppressor-set-glock-white-green-front-black-green-rear",
      "Trijicon Bright & Tough Night Sight Suppressor Set For Glock"
    ),
    retailer: {
      id: "primary-arms",
      title: "Trijicon Bright & Tough suppressor-height night sights, Glock",
    },
  },
  {
    id: "px-si-xs-r3d-glock",
    slot: "sights",
    brand: "XS Sights",
    name: "R3D night sights for Glock",
    category: "sight.iron",
    visual: { note: "Tritium notch-and-post night sights." },
    madeFor: [G19],
    source: src(
      "https://xssights.com/r3d-night-sights-glock",
      "XS Sights",
      "manufacturer",
      "R3D Night Sights fits Glock"
    ),
    mfr: "xs-sights",
  },
  {
    id: "px-si-xs-r3d2-glock",
    slot: "sights",
    brand: "XS Sights",
    name: "R3D 2.0 tritium night sights for Glock",
    category: "sight.iron",
    visual: { note: "Tritium night sights with larger rear vials." },
    madeFor: [G19],
    source: src(
      "https://xssights.com/products/r3d-2-0-night-sights-fits-glock.html",
      "XS Sights",
      "manufacturer",
      "R3D 2.0 Tritium Night Sights fits Glock"
    ),
    mfr: "xs-sights",
  },
  {
    id: "px-si-nightfision-perfectdot-glock",
    slot: "sights",
    brand: "Night Fision",
    name: "Perfect Dot tritium night sights for Glock",
    category: "sight.iron",
    visual: { note: "Tritium dome-lens night sights." },
    madeFor: [G19],
    source: src(
      "https://www.nightfision.com/product/night-fision-perfect-dot-tritium-night-sights-for-glock",
      "Night Fision",
      "manufacturer",
      "Perfect Dot Tritium Night Sights for Glock"
    ),
    mfr: "night-fision",
  },
  {
    id: "px-si-nightfision-supp-glock",
    slot: "sights",
    brand: "Night Fision",
    name: "Perfect Dot suppressor-height tritium night sights for Glock",
    category: "sight.iron",
    visual: { note: "Tall tritium night sights, square notch rear." },
    madeFor: [G19],
    source: pa(
      "night-fision-perfect-dot-suppressor-height-night-sight-set-glock-square-notch-white-blank-tritium",
      "Night Fision Perfect Dot Suppressor Height Night Sight Set for Standard GLOCK"
    ),
    retailer: {
      id: "primary-arms",
      title: "Night Fision Perfect Dot suppressor-height sights, Glock",
    },
  },
]);

/** Striker-fired pistol parts: barrels, slides, magazines, magwells, triggers, sights, compensators. What each platform should add in 3D. */
export const PARTS_PISTOL: z.input<typeof PartProposal>[] = parts;

/** Sources and documented facts for the parts above, by the same ids. */
export const RESEARCH_PARTS_PISTOL: z.input<typeof ProductResearch>[] =
  research;
