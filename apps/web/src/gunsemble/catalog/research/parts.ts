import type { z } from "zod";
import type { ProductResearch } from "../../contracts";

const D = "2026-11-22";
const src = (url: string, publisher: string, title: string) => ({
  url,
  publisher,
  kind: "manufacturer" as const,
  title,
  retrievedAt: D,
});
const mfr = (id: string, url: string, title?: string) => ({
  retailerId: id,
  kind: "manufacturer-page" as const,
  url,
  title,
  foundBy: "general",
  checkedAt: D,
});

const BA105 = src(
  "https://www.ballisticadvantage.com/10-5-5-56-government-profile-carbine-length-ar-15-barrel-modern-series.html",
  "Ballistic Advantage",
  "10.5 in 5.56 Government Profile Carbine Length Barrel, Modern Series"
);
const BA_SERIES = src(
  "https://www.ballisticadvantage.com/ar-barrels/series/modern-series-barrels",
  "Ballistic Advantage",
  "Modern Series AR Barrels"
);
const BCM145 = src(
  "https://bravocompanyusa.com/bcm-bfh-14-5-mid-length-barrel-stripped/",
  "Bravo Company USA",
  "BCM 14.5 in AR15 Mid Length Barrel, Stripped, BFH"
);
const CRIT = src(
  "https://criterionbarrels.com/products/ar-platform/ar-15/ar-15-hybrid-barrel-rifle-gas-stainless/?v=781becdf4698",
  "Criterion Barrels",
  "AR-15 Hybrid Barrel, Rifle Gas, Stainless"
);
const FN20 = src(
  "https://fnamerica.com/products/accessories/fn-15-m16-upper-assembly/",
  "FN America",
  "FN 15 M16 Upper Assembly"
);

/** Documented facts for barrels, triggers, magazines, slides and action parts. */
export const RESEARCH_PARTS: z.input<typeof ProductResearch>[] = [
  {
    productId: "bbl-105",
    requires: [
      {
        standard: "ar15.upper",
        source: BA105,
        note: "AR-15 barrel, .750 gas block journal.",
      },
    ],
    specs: [
      { label: "Length", value: '10.5"', source: BA105 },
      { label: "Twist", value: "1:7", source: BA105 },
      { label: "Muzzle thread", value: "1/2x28", source: BA105 },
      { label: "Gas system", value: "Carbine length", source: BA105 },
      { label: "Material", value: "CrMoV steel, QPQ finish", source: BA105 },
    ],
    regulatory: ["nfa.short-barrel"],
    sources: [BA105],
    lastVerified: D,
    inferred: "Tagged as a short barrel because the length is under 16 inches.",
  },
  {
    productId: "bbl-145",
    msrpUsd: 463.5,
    msrpSource: BCM145,
    requires: [
      {
        standard: "ar15.upper",
        source: BCM145,
        note: "Stripped AR-15 mid-length barrel, .750 gas block location.",
      },
    ],
    specs: [
      { label: "Length", value: '14.5"', source: BCM145 },
      { label: "Gas system", value: "Mid-length", source: BCM145 },
      { label: "Approx. weight", value: "1 lb 9 oz", source: BCM145 },
    ],
    regulatory: ["nfa.short-barrel"],
    sources: [BCM145],
    lastVerified: D,
    inferred:
      "Tagged as a short barrel because the length is under 16 inches. BCM also sells a lighter ELW version with a .625 journal; the standard page was used.",
  },
  {
    productId: "bbl-16",
    sources: [BA_SERIES],
    lastVerified: D,
    inferred:
      "Only the Modern Series category page was seen, not the 16 in product page, so no specifications or interfaces are claimed.",
  },
  {
    productId: "bbl-18",
    requires: [
      {
        standard: "ar15.upper",
        source: CRIT,
        note: "AR-15 Hybrid barrel, .750 gas block journal.",
      },
    ],
    specs: [
      { label: "Length", value: '18"', source: CRIT },
      { label: "Chamber", value: ".223 Wylde", source: CRIT },
      { label: "Twist", value: "1:8", source: CRIT },
      { label: "Muzzle thread", value: "1/2x28", source: CRIT },
    ],
    sources: [CRIT],
    lastVerified: D,
    inferred:
      "Criterion's page is the 'AR-15 Hybrid Barrel, Rifle Gas' in 18 in stainless; the configurator's 'Hybrid SPR' name and nitride/chrome finish variants were not matched. The stainless page was used.",
  },
  {
    productId: "bbl-20",
    specs: [
      { label: "Length", value: '20"', source: FN20 },
      { label: "Twist", value: "1:7 RH", source: FN20 },
      { label: "Lining", value: "Chrome-lined", source: FN20 },
    ],
    sources: [FN20],
    lastVerified: D,
    inferred:
      "The page is FN's M16 upper assembly, not a standalone barrel, and does not use the term 'government profile'. No fitment or interface is claimed.",
  },
];
