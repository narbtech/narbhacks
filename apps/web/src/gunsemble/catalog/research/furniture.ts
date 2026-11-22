import type { z } from "zod";
import type { ProductResearch } from "../../contracts";

const D = "2026-11-22";
const src = (
  url: string,
  publisher: string,
  kind: "manufacturer" | "retailer" | "industry",
  title?: string
) => ({ url, publisher, kind, title, retrievedAt: D });
const mfr = (id: string, url: string, title?: string) => ({
  retailerId: id,
  kind: "manufacturer-page" as const,
  url,
  title,
  foundBy: "furniture",
  checkedAt: D,
});

const MI = src(
  "https://midwestindustriesinc.com/mi-combat-rail-one-piece-free-float-handguard-m-lok-tm/",
  "Midwest Industries",
  "manufacturer",
  "Combat Rail One Piece Free Float Handguard, M-LOK"
);
const MI_NOTE =
  "Configurator name 'Combat Rail M-LOK' is matched to Midwest's Combat Rail One Piece Free Float M-LOK line; the 13.4 in model is listed by the maker as 13.375 in.";
const MI_FIT = {
  target: "ar15",
  state: "confirmed" as const,
  statement:
    "The maker says it fits standard forged AR-15 upper receivers and is not for gas-piston ARs; billet uppers should be checked with the upper's maker.",
  source: MI,
};

const DD_MK18 = src(
  "https://danieldefense.com/mk18-risii-black.html",
  "Daniel Defense",
  "manufacturer",
  "MK18 Rail Interface System II, RIS II (Black)"
);
const DD_M4A1 = src(
  "https://danieldefense.com/m4a1-rail-interface-system-ris-ii.html",
  "Daniel Defense",
  "manufacturer",
  "M4A1 Rail Interface System (RIS) II"
);

const SF_3P = src(
  "https://www.surefire.com/socom-3-prong-flash-hider/",
  "SureFire",
  "manufacturer",
  "SOCOM 3-Prong Flash Hider"
);
const SF_RC2 = src(
  "https://www.surefire.com/socom556-rc2/",
  "SureFire",
  "manufacturer",
  "SOCOM556-RC2"
);
const PA = src(
  "https://precisionarmament.com/m4-72-severe-duty-compensator/",
  "Precision Armament",
  "manufacturer",
  "M4-72 Severe-Duty Compensator"
);
const CTR = src(
  "https://magpul.com/ctr-carbine-stock-mil-spec.html",
  "Magpul",
  "manufacturer",
  "Magpul CTR Carbine Stock"
);
const B5 = src(
  "https://b5systems.com/collection/ar/enhanced-sopmod-stock/",
  "B5 Systems",
  "manufacturer",
  "Enhanced SOPMOD Stock"
);
const PRS = src(
  "https://magpul.com/prs-gen3-precision-adjustable-stock.html?bvstate=pg:5/ct:q",
  "Magpul",
  "manufacturer",
  "PRS GEN3 Precision-Adjustable Stock, Model MAG672"
);
const MOE = src(
  "https://magpul.com/moe-grip-ar15-m4.html",
  "Magpul",
  "manufacturer",
  "Magpul MOE Grip: AR15/M4"
);
const MOD3 = src(
  "https://bravocompanyusa.com/bcm-grip-mod-3-black/",
  "Bravo Company USA",
  "manufacturer",
  "BCM AR15 Pistol Grip Mod 3, Black"
);
const AFG = src(
  "https://magpul.com/afg-2-angled-fore-grip.html",
  "Magpul",
  "manufacturer",
  "Magpul AFG-2 Angled Fore Grip"
);
const VG_MLOK = src(
  "https://bravocompanyusa.com/bcm-vertical-grip-mod-3-m-lok-compatible-black/",
  "Bravo Company USA",
  "manufacturer",
  "BCM Vertical Grip Mod 3 (M-LOK Compatible)"
);
const VG_PIC = src(
  "https://bravocompanyusa.com/bcm-vertical-grip-mod-3-picatinny-black/",
  "Bravo Company USA",
  "manufacturer",
  "Picatinny Vertical Grip Mod 3"
);
const STOP = src(
  "https://magpul.com/m-lok-handstop-kit.html",
  "Magpul",
  "manufacturer",
  "M-LOK Hand Stop Kit, Model MAG608"
);
const MP_BIPOD = src(
  "https://magpul.com/firearms-accessories/bipods.html",
  "Magpul",
  "manufacturer",
  "Magpul bipods"
);
const HARRIS = src(
  "https://www.harrisbipods.com/product/s-brm-bipod/",
  "Harris Bipods",
  "manufacturer",
  "S-BRM Bipod"
);
const ZEV_ART = src(
  "https://athlonoutdoors.com/article/zev-pro-compensator",
  "Athlon Outdoors",
  "industry",
  "New: The Zev Pro Compensator for 9mm Glock Pistols"
);
const ZEV_PA = src(
  "https://www.primaryarms.com/zev-technologies-9mm-pro-compensator-v2-1-2x28-black",
  "Primary Arms",
  "retailer",
  "ZEV Technologies 9mm PRO Compensator V2 1/2x28 Black"
);
const ZEV_SW = src(
  "https://www.sportsmans.com/shooting-gear-gun-supplies/gun-parts-magazines/rifle-parts/muzzle-brakes-devices/zev-technologies-pro-v2-12-x-28-threading-glock-9mm-luger-compensator-black/p/1626717",
  "Sportsman's Warehouse",
  "retailer",
  "Zev Technologies Pro V2 1/2x28 Glock 9mm Compensator"
);
const SCO = src(
  "https://silencerco.com/silencers/omega-k/",
  "SilencerCo",
  "manufacturer",
  "SilencerCo Omega K Series"
);

/** Documented facts for stocks, grips, handguards, foregrips, bipods and muzzle devices. */
export const RESEARCH_FURNITURE: z.input<typeof ProductResearch>[] = [
  {
    productId: "hg-mlok-9",
    requires: [
      {
        standard: "ar15.upper",
        source: MI,
        note: "Includes a 4140 barrel nut; fits standard forged uppers.",
      },
    ],
    fitments: [MI_FIT],
    specs: [
      { label: "Length", value: '9.25"', source: MI },
      { label: "Installed weight", value: "8.0 oz", source: MI },
      {
        label: "Material",
        value: "6061 aluminum, hard-coat anodized",
        source: MI,
      },
    ],
    sources: [MI],
    lastVerified: D,
    inferred: MI_NOTE,
  },
  {
    productId: "hg-mlok-13",
    requires: [
      {
        standard: "ar15.upper",
        source: MI,
        note: "Includes a 4140 barrel nut; fits standard forged uppers.",
      },
    ],
    fitments: [MI_FIT],
    specs: [
      { label: "Length", value: '13.375"', source: MI },
      { label: "Installed weight", value: "10.5 oz", source: MI },
      {
        label: "Material",
        value: "6061 aluminum, hard-coat anodized",
        source: MI,
      },
    ],
    sources: [MI],
    lastVerified: D,
    inferred: MI_NOTE,
  },
  {
    productId: "hg-mlok-15",
    requires: [
      {
        standard: "ar15.upper",
        source: MI,
        note: "Includes a 4140 barrel nut; fits standard forged uppers.",
      },
    ],
    fitments: [MI_FIT],
    specs: [
      { label: "Length", value: '15"', source: MI },
      { label: "Installed weight", value: "11.4 oz", source: MI },
      {
        label: "Material",
        value: "6061 aluminum, hard-coat anodized",
        source: MI,
      },
    ],
    sources: [MI],
    lastVerified: D,
    inferred: MI_NOTE,
  },
  {
    productId: "hg-quad-9",
    requires: [
      {
        standard: "ar15.upper",
        source: DD_MK18,
        note: "Free-float, 6-bolt bolt-up design with a steel barrel nut.",
      },
    ],
    specs: [
      { label: "Rail length", value: '9.55"', source: DD_MK18 },
      { label: "Weight", value: "14.1 oz", source: DD_MK18 },
      { label: "Material", value: "6061-T6 aluminum", source: DD_MK18 },
    ],
    sources: [DD_MK18],
    listings: [mfr("daniel-defense", DD_MK18.url, DD_MK18.title)],
    lastVerified: D,
    inferred:
      "Configurator says 9.5 in; Daniel Defense lists the MK18 RIS II at 9.55 in.",
  },
  {
    productId: "hg-quad-12",
    requires: [
      {
        standard: "ar15.upper",
        source: DD_M4A1,
        note: "Free-float, 6-bolt bolt-up design; works with a carbine gas system.",
      },
    ],
    specs: [
      { label: "Rail length", value: '12.25"', source: DD_M4A1 },
      { label: "Weight", value: "17.7 oz", source: DD_M4A1 },
      { label: "Material", value: "6061-T6 aluminum", source: DD_M4A1 },
    ],
    sources: [DD_M4A1],
    listings: [mfr("daniel-defense", DD_M4A1.url, DD_M4A1.title)],
    lastVerified: D,
    inferred:
      "The black M4A1 RIS II page was marked out of stock and discontinued when checked; Daniel Defense's own name is 'M4A1 RIS II'.",
  },
  {
    productId: "mz-prong",
    sku: "SF3P-556-1/2-28",
    requires: [
      {
        standard: "thread.1/2x28",
        source: SF_3P,
        note: "The 5.56 part number SF3P-556-1/2-28 is the 1/2-28 variant.",
      },
    ],
    specs: [
      {
        label: "Material",
        value: "Stainless steel, DLC coated",
        source: SF_3P,
      },
    ],
    sources: [SF_3P],
    listings: [mfr("surefire", SF_3P.url, SF_3P.title)],
    lastVerified: D,
    inferred:
      "SureFire's page title is 'SOCOM 3-Prong Flash Hider'; SF3P is the model prefix. Also offered in 5/8-24 and MK46 versions.",
  },
  {
    productId: "mz-brake",
    specs: [
      { label: "Weight (.223/5.56)", value: "2.6 oz", source: PA },
      { label: "Material", value: "Heat-treated stainless steel", source: PA },
      {
        label: "Maker caution",
        value: "May cause excessive blast on barrels shorter than 14.5 in",
        source: PA,
      },
    ],
    sources: [PA],
    lastVerified: D,
    inferred:
      "The maker calls it a compensator / reverse-venting brake. Thread pitch was not read from the page, so no thread requirement is claimed.",
  },
  {
    productId: "mz-can",
    specs: [
      { label: "Length", value: '6.4"', source: SF_RC2 },
      { label: "Weight", value: "17.0 oz", source: SF_RC2 },
      { label: "Minimum barrel", value: '10"', source: SF_RC2 },
      { label: "Mount", value: "SureFire Fast-Attach", source: SF_RC2 },
    ],
    regulatory: ["nfa.suppressor"],
    sources: [SF_RC2],
    listings: [mfr("surefire", SF_RC2.url, SF_RC2.title)],
    lastVerified: D,
    inferred:
      "The page was marked out of stock when checked. Muzzle interface is SureFire's Fast-Attach system, which is not in the standard interface list, so no requirement is claimed.",
  },
  {
    productId: "st-ctr",
    sku: "MAG310",
    requires: [
      {
        standard: "ar15.receiver-extension.milspec",
        source: CTR,
        note: "Maker says it fits only the Mil-Spec tube; Commercial-Spec tubes are not compatible.",
      },
    ],
    fitments: [
      {
        target: "ar15",
        state: "confirmed",
        statement: "Fits AR-15/M4 carbines with a Mil-Spec buffer tube only.",
        source: CTR,
      },
    ],
    specs: [
      {
        label: "Weight",
        value: "8.9 oz (12.7 oz with receiver extension)",
        source: CTR,
      },
    ],
    regulatory: ["stock.folding-or-telescoping"],
    sources: [CTR],
    listings: [mfr("magpul", CTR.url, CTR.title)],
    lastVerified: D,
  },
  {
    productId: "st-sopmod",
    sources: [B5],
    specs: [
      {
        label: "Storage",
        value: "Dual water-resistant storage compartments",
        source: B5,
      },
    ],
    regulatory: ["stock.folding-or-telescoping"],
    lastVerified: D,
    inferred:
      "The page text seen did not state the buffer tube standard, so no interface is claimed. The collapsible-stock tag is inferred from the product being an adjustable carbine stock, not read from the page.",
  },
  {
    productId: "st-prs",
    sku: "MAG672",
    specs: [
      {
        label: "Adjustments",
        value: "Tool-less length of pull and cheek height",
        source: PRS,
      },
    ],
    regulatory: ["stock.folding-or-telescoping"],
    sources: [PRS],
    listings: [mfr("magpul", PRS.url, PRS.title)],
    lastVerified: D,
    inferred:
      "Maker says it is optimized for rifle-length receiver extensions and mounts to many Mil-Spec carbine and A5-length tubes with extra parts, so no single receiver-extension claim is made. The adjustable-stock tag is inferred.",
  },
  {
    productId: "gr-moe",
    sku: "MAG415",
    requires: [
      {
        standard: "ar15.grip",
        source: MOE,
        note: "Listed for AR15/M4 pattern rifles.",
      },
    ],
    specs: [
      { label: "Grip angle", value: "25 degrees", source: MOE },
      {
        label: "Material",
        value: "Polymer, with internal storage",
        source: MOE,
      },
    ],
    sources: [MOE],
    listings: [mfr("magpul", MOE.url, MOE.title)],
    lastVerified: D,
  },
  {
    productId: "gr-mod3",
    msrpUsd: 22,
    msrpSource: MOD3,
    requires: [
      {
        standard: "ar15.grip",
        source: MOD3,
        note: "Sold as an AR15 pistol grip.",
      },
    ],
    specs: [
      {
        label: "Material",
        value: "Polymer, water-resistant storage compartment",
        source: MOD3,
      },
    ],
    sources: [MOD3],
    lastVerified: D,
    inferred:
      "Configurator name 'Gunfighter Mod 3'; BCM's page is titled 'Pistol Grip Mod 3'.",
  },
  {
    productId: "fg-afg",
    sku: "MAG414",
    requires: [
      {
        standard: "picatinny",
        source: AFG,
        note: "Fits MIL-STD-1913 Picatinny and NATO STANAG 4694 rails.",
      },
    ],
    fitments: [
      {
        target: "ar15",
        state: "confirmed",
        statement:
          "Mounts on M-LOK handguards using the separate AFG-2 M-LOK Adapter Rail (MAG594).",
        source: AFG,
      },
    ],
    specs: [
      { label: "Length", value: '4.70"', source: AFG },
      { label: "Weight", value: "2.53 oz", source: AFG },
    ],
    sources: [AFG],
    listings: [mfr("magpul", AFG.url, AFG.title)],
    lastVerified: D,
  },
  {
    productId: "fg-vert",
    requires: [
      {
        standard: "mlok",
        source: VG_MLOK,
        note: "M-LOK version of the Mod 3 vertical grip.",
      },
      {
        standard: "picatinny",
        source: VG_PIC,
        note: "Separate Picatinny version of the same grip.",
      },
    ],
    specs: [
      { label: "Weight", value: "About 1.9 oz", source: VG_MLOK },
      { label: "Material", value: "Impact-resistant polymer", source: VG_MLOK },
    ],
    sources: [VG_MLOK, VG_PIC],
    lastVerified: D,
    inferred:
      "BCM sells M-LOK, Picatinny and KeyMod versions as separate products; the configurator does not say which is drawn.",
  },
  {
    productId: "fg-stop",
    sku: "MAG608",
    requires: [
      {
        standard: "mlok",
        source: STOP,
        note: "Installs on aluminum or polymer M-LOK handguards.",
      },
    ],
    specs: [
      {
        label: "Contents",
        value: "Hand stop, rail cover and reversible index panel",
        source: STOP,
      },
    ],
    sources: [STOP],
    listings: [mfr("magpul", STOP.url, STOP.title)],
    lastVerified: D,
  },
  {
    productId: "bp-magpul",
    requires: [
      {
        standard: "mlok",
        source: MP_BIPOD,
        note: "Magpul Bipod for M-LOK (MAG933).",
      },
      {
        standard: "picatinny",
        source: MP_BIPOD,
        note: "Magpul Bipod for 1913 Picatinny (MAG941).",
      },
    ],
    sources: [MP_BIPOD],
    listings: [mfr("magpul", MP_BIPOD.url, MP_BIPOD.title)],
    lastVerified: D,
    inferred:
      "Magpul sells the M-LOK and Picatinny bipods as separate models; the configurator draws one generic Magpul bipod. The category page was used, not a single product page.",
  },
  {
    productId: "bp-harris",
    specs: [
      { label: "Height", value: '6" to 9"', source: HARRIS },
      { label: "Weight", value: "14 oz", source: HARRIS },
      { label: "Attachment", value: "Sling swivel stud", source: HARRIS },
    ],
    sources: [HARRIS],
    lastVerified: D,
    inferred:
      "The standard S-BRM attaches to a sling stud; Harris also sells S-BRMP (Picatinny) and S-BRM-MLOK versions, which is likely how it is mounted on a rail in the configurator.",
  },
  {
    productId: "pm-comp",
    sku: "COMP-PRO-V2-B",
    requires: [
      {
        standard: "thread.1/2x28",
        source: ZEV_ART,
        note: "Mounts on any Glock with a 1/2x28 threaded barrel.",
      },
    ],
    fitments: [
      {
        target: "glock.g19",
        state: "confirmed",
        statement:
          "The V2 is designed specifically for the Glock 19 and fits 9 mm Glock models with a 1/2x28 threaded barrel.",
        source: ZEV_ART,
      },
    ],
    sources: [ZEV_ART, ZEV_PA, ZEV_SW],
    listings: [
      {
        retailerId: "primary-arms",
        kind: "product-page",
        url: ZEV_PA.url,
        title: ZEV_PA.title,
        foundBy: "furniture",
        checkedAt: D,
      },
      {
        retailerId: "sportsmans-warehouse",
        kind: "product-page",
        url: ZEV_SW.url,
        title: ZEV_SW.title,
        foundBy: "furniture",
        checkedAt: D,
      },
    ],
    lastVerified: D,
    inferred:
      "No ZEV manufacturer page was seen; sources are an industry article and two retailer pages. The SKU comes from search-result text. Gen5 slides have a separate version.",
  },
  {
    productId: "pm-can",
    specs: [
      { label: "Length", value: '4.54"', source: SCO },
      { label: "Weight", value: "7.3 oz", source: SCO },
      {
        label: "Calibers",
        value: "9mm; .300 BLK (7 in minimum barrel)",
        source: SCO,
      },
    ],
    regulatory: ["nfa.suppressor"],
    sources: [SCO],
    lastVerified: D,
    inferred:
      "Mounting uses SilencerCo's own Alpha / 3-lug mounts, so no standard thread is claimed. One shop listing showed Omega 45K figures under the 9K name, so check specs on the live page.",
  },
];
