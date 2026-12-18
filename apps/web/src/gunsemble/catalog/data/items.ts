import type { z } from "zod";
import type { CatalogItem } from "../../contracts";

/** Real products with no 3D preview: ammunition, springs, slings, magazine accessories. */

const D = "2026-11-22";

const src = (url: string, publisher: string, title?: string) => ({
  url,
  publisher,
  kind: "manufacturer" as const,
  title,
  retrievedAt: D,
});

type Item = z.input<typeof CatalogItem>;

/** One ammunition record: only specs the maker's page stated are passed in. */
function ammo(a: {
  id: string;
  brand: string;
  maker: string;
  name: string;
  caliber: string;
  sku?: string;
  summary: string;
  url: string;
  specs: [string, string][];
}): Item {
  const source = src(a.url, a.brand, a.name);
  return {
    id: a.id,
    brand: a.brand,
    name: a.name,
    category: "ammunition",
    sku: a.sku,
    summary: a.summary,
    caliber: a.caliber,
    regulatory: ["ammunition"],
    specs: a.specs.map(([label, value]) => ({ label, value })),
    sources: [source],
    listings: [
      {
        retailerId: a.maker,
        kind: "manufacturer-page",
        url: a.url,
        title: a.name,
        foundBy: "ammunition",
        checkedAt: D,
      },
    ],
    lastVerified: D,
  };
}

export const CATALOG_ITEMS: Item[] = [
  /* ---------------- 9mm Luger ---------------- */
  ammo({
    id: "federal-american-eagle-9mm-115-fmj",
    brand: "Federal",
    maker: "federal",
    name: "American Eagle Handgun 9mm Luger 115 gr FMJ",
    caliber: "9mm Luger",
    sku: "AE9DP",
    summary:
      "Full metal jacket range load for practice and training in 9mm pistols and carbines.",
    url: "https://www.federalpremium.com/handgun/american-eagle/american-eagle-handgun/11-AE9DP.html",
    specs: [
      ["Bullet weight", "115 gr"],
      ["Bullet type", "Full metal jacket"],
      ["Muzzle velocity", "1180 fps (4 in. test barrel)"],
      ["Rounds per box", "50"],
    ],
  }),
  ammo({
    id: "federal-hst-9mm-124-jhp",
    brand: "Federal",
    maker: "federal",
    name: "Personal Defense HST 9mm Luger 124 gr JHP",
    caliber: "9mm Luger",
    sku: "P9HST1S",
    summary:
      "Premium hollow point defensive load built to expand reliably through barriers while retaining weight.",
    url: "https://www.federalpremium.com/handgun/personal-defense-hst/11-P9HST1S.html",
    specs: [
      ["Bullet weight", "124 gr"],
      ["Bullet type", "HST jacketed hollow point"],
      ["Muzzle velocity", "1150 fps (4 in. test barrel)"],
      ["Rounds per box", "20"],
    ],
  }),
  /* ---------------- .45 ACP ---------------- */
  ammo({
    id: "winchester-usa-45-acp-230-fmj",
    brand: "Winchester",
    maker: "winchester",
    name: "USA 45 Auto 230 gr FMJ",
    caliber: ".45 ACP",
    summary:
      "Full metal jacket range ammunition aimed at high-volume practice sessions.",
    url: "https://winchester.com/Products/Ammunition/Handgun/USA",
    specs: [
      ["Bullet weight", "230 gr"],
      ["Bullet type", "Full metal jacket"],
      ["Muzzle velocity", "835 fps"],
      ["Muzzle energy", "356 ft-lbs"],
      ["Rounds per box", "50"],
    ],
  }),
  ammo({
    id: "speer-gold-dot-45-acp-230-hp",
    brand: "Speer",
    maker: "speer",
    name: "Gold Dot Handgun Personal Protection 45 Auto 230 gr",
    caliber: ".45 ACP",
    sku: "23966GD",
    summary:
      "Bonded-core hollow point defensive load in nickel-plated cases with sealed primers.",
    url: "https://www.speer.com/ammunition/gold-dot/gold-dot-handgun-personal-protection/19-23966GD.html",
    specs: [
      ["Bullet weight", "230 gr"],
      ["Bullet type", "Gold Dot bonded hollow point"],
      ["Muzzle velocity", "890 fps (5 in. test barrel)"],
      ["Rounds per box", "20"],
    ],
  }),
  /* ---------------- .357 Magnum ---------------- */
  ammo({
    id: "remington-umc-357-mag-125-jsp",
    brand: "Remington",
    maker: "remington",
    name: "UMC Handgun 357 Magnum 125 gr JSP",
    caliber: ".357 Magnum",
    sku: "23738",
    summary:
      "Jacketed soft point UMC load for target shooting and general revolver use.",
    url: "https://www.remington.com/handgun/umc-handgun/29-23738.html",
    specs: [
      ["Bullet weight", "125 gr"],
      ["Bullet type", "Jacketed soft point"],
      ["Muzzle velocity", "1450 fps"],
      ["Rounds per box", "50"],
    ],
  }),
  ammo({
    id: "hornady-critical-defense-357-mag-125-ftx",
    brand: "Hornady",
    maker: "hornady",
    name: "Critical Defense 357 Mag 125 gr FTX",
    caliber: ".357 Magnum",
    sku: "90500",
    summary:
      "Flex Tip personal-protection load meant to resist clogging in heavy clothing.",
    url: "https://www.hornady.com/ammunition/handgun/357-mag-125-gr-ftx-critical-defense",
    specs: [
      ["Bullet weight", "125 gr"],
      ["Bullet type", "FTX Flex Tip"],
      ["Rounds per box", "25"],
    ],
  }),
  /* ---------------- .38 Special ---------------- */
  ammo({
    id: "winchester-usa-38-special-130-fmj",
    brand: "Winchester",
    maker: "winchester",
    name: "USA 38 Special 130 gr FMJ Flat Nose",
    caliber: ".38 Special",
    sku: "Q4171",
    summary:
      "Flat-nose full metal jacket target load for range use in .38 Special revolvers.",
    url: "https://winchester.com/Products/Ammunition/Handgun/USA/Q4171",
    specs: [
      ["Bullet weight", "130 gr"],
      ["Bullet type", "Full metal jacket, flat nose"],
      ["Muzzle velocity", "800 fps"],
      ["Muzzle energy", "185 ft-lbs"],
      ["Rounds per box", "50"],
    ],
  }),
  ammo({
    id: "federal-hydra-shok-38-special-p-129-jhp",
    brand: "Federal",
    maker: "federal",
    name: "Personal Defense Hydra-Shok 38 Special +P 129 gr JHP",
    caliber: ".38 Special",
    sku: "P38HS1",
    summary:
      "+P hollow point defensive load for .38 Special revolvers rated for +P pressure.",
    url: "https://www.federalpremium.com/handgun/personal-defense-hydra-shok/11-P38HS1.html",
    specs: [
      ["Bullet weight", "129 gr"],
      ["Bullet type", "Hydra-Shok jacketed hollow point"],
      ["Muzzle velocity", "950 fps (4 in. vented test barrel)"],
      ["Rounds per box", "20"],
    ],
  }),
  /* ---------------- 5.56x45mm NATO ---------------- */
  ammo({
    id: "federal-american-eagle-556-55-fmjbt",
    brand: "Federal",
    maker: "federal",
    name: "American Eagle Rifle 5.56x45mm 55 gr FMJ Boat-Tail",
    caliber: "5.56x45mm NATO",
    summary: "Boat-tail full metal jacket training load for AR-pattern rifles.",
    url: "https://www.federalpremium.com/rifle/american-eagle/american-eagle-rifle/11-AE193C.html",
    specs: [
      ["Bullet weight", "55 gr"],
      ["Bullet type", "Full metal jacket boat-tail"],
      ["Muzzle velocity", "3165 fps"],
    ],
  }),
  ammo({
    id: "hornady-black-556-75-interlock-hd-sbr",
    brand: "Hornady",
    maker: "hornady",
    name: "BLACK 5.56 NATO 75 gr InterLock HD SBR",
    caliber: "5.56x45mm NATO",
    summary:
      "Load Hornady designs for 10.5 to 11.5 inch barrels, aimed at short-barreled rifles.",
    url: "https://www.hornady.com/ammunition/rifle/5.56-nato-75-gr-interlock-hd-sbr-black",
    specs: [
      ["Bullet weight", "75 gr"],
      ["Bullet type", "InterLock HD SBR"],
    ],
  }),
  /* ---------------- 7.62x39mm ---------------- */
  ammo({
    id: "winchester-7-62x39-123-fmj-range-pack",
    brand: "Winchester",
    maker: "winchester",
    name: "7.62x39mm 123 gr FMJ Range Pack",
    caliber: "7.62x39mm",
    summary:
      "Full metal jacket practice ammunition sold in large range packs for AK-pattern rifles and similar.",
    url: "https://winchester.com/Support/Media/In-The-News/2024/01/25/7-62x39mm-Range-Packs",
    specs: [
      ["Bullet weight", "123 gr"],
      ["Bullet type", "Full metal jacket"],
      ["Muzzle velocity", "2355 fps"],
      ["Rounds per box", "120 (range pack)"],
    ],
  }),
  ammo({
    id: "hornady-black-7-62x39-123-sst",
    brand: "Hornady",
    maker: "hornady",
    name: "BLACK 7.62x39 123 gr SST",
    caliber: "7.62x39mm",
    sku: "80784",
    summary:
      "Polymer-tipped hunting and defensive load in reloadable brass cases.",
    url: "https://www.hornady.com/ammunition/rifle/7.62x39-123-gr-sst-black",
    specs: [
      ["Bullet weight", "123 gr"],
      ["Bullet type", "SST polymer tip"],
      ["Rounds per box", "20"],
    ],
  }),
  /* ---------------- .308 Winchester ---------------- */
  ammo({
    id: "federal-american-eagle-308-150-fmjbt",
    brand: "Federal",
    maker: "federal",
    name: "American Eagle Rifle 308 Win 150 gr FMJ Boat-Tail",
    caliber: ".308 Winchester",
    sku: "AE308D",
    summary:
      "Boat-tail full metal jacket load for target and long-range practice.",
    url: "https://www.federalpremium.com/rifle/american-eagle/american-eagle-rifle/11-AE308D.html",
    specs: [
      ["Bullet weight", "150 gr"],
      ["Bullet type", "Full metal jacket boat-tail"],
      ["Muzzle velocity", "2820 fps"],
      ["Rounds per box", "20"],
    ],
  }),
  ammo({
    id: "winchester-power-point-308-150",
    brand: "Winchester",
    maker: "winchester",
    name: "Power-Point 308 Winchester 150 gr",
    caliber: ".308 Winchester",
    sku: "X3085",
    summary: "Soft point deer and big-game load.",
    url: "https://winchester.com/Products/Ammunition/Rifle/Power-Point/X3085",
    specs: [
      ["Bullet weight", "150 gr"],
      ["Bullet type", "Power-Point soft point"],
      ["Muzzle velocity", "2820 fps"],
      ["Muzzle energy", "2648 ft-lbs"],
      ["Rounds per box", "20"],
    ],
  }),
  /* ---------------- 6.5 Creedmoor ---------------- */
  ammo({
    id: "hornady-match-6-5-creedmoor-140-eld-match",
    brand: "Hornady",
    maker: "hornady",
    name: "6.5 Creedmoor 140 gr ELD Match",
    caliber: "6.5 Creedmoor",
    sku: "81500",
    summary:
      "Polymer-tipped match load for precision and long-range target shooting.",
    url: "https://www.hornady.com/ammunition/rifle/6-5-creedmoor-140-gr-eld-match",
    specs: [
      ["Bullet weight", "140 gr"],
      ["Bullet type", "ELD Match"],
      ["Muzzle velocity", "2710 fps (24 in. test barrel)"],
      ["Rounds per box", "20"],
    ],
  }),
  ammo({
    id: "federal-fusion-6-5-creedmoor-140",
    brand: "Federal",
    maker: "federal",
    name: "Fusion Rifle 6.5 Creedmoor 140 gr Soft Point",
    caliber: "6.5 Creedmoor",
    sku: "F65CRDFS1",
    summary:
      "Bonded-jacket soft point load for big game and long-range hunting.",
    url: "https://www.federalpremium.com/rifle/fusion/11-F65CRDFS1.html",
    specs: [
      ["Bullet weight", "140 gr"],
      ["Bullet type", "Fusion soft point"],
      ["Muzzle velocity", "2725 fps"],
      ["Rounds per box", "20"],
    ],
  }),
  /* ---------------- .30-30 Winchester ---------------- */
  ammo({
    id: "winchester-power-point-30-30-150",
    brand: "Winchester",
    maker: "winchester",
    name: "Power-Point 30-30 Winchester 150 gr",
    caliber: ".30-30 Winchester",
    sku: "X30306",
    summary: "Soft point deer load for lever-action rifles.",
    url: "https://winchester.com/Products/Ammunition/Rifle/Power-Point/X30306",
    specs: [
      ["Bullet weight", "150 gr"],
      ["Bullet type", "Power-Point soft point"],
      ["Muzzle velocity", "2390 fps"],
      ["Muzzle energy", "1902 ft-lbs"],
      ["Rounds per box", "20"],
    ],
  }),
  ammo({
    id: "hornady-leverevolution-30-30-140-monoflex",
    brand: "Hornady",
    maker: "hornady",
    name: "LEVERevolution 30-30 Win 140 gr MonoFlex",
    caliber: ".30-30 Winchester",
    sku: "82731",
    summary:
      "Copper-alloy, flex-tip hunting load Hornady states is safe in tubular magazines.",
    url: "https://www.hornady.com/ammunition/rifle/30-30-win-140-gr-monoflex-leverevolution",
    specs: [
      ["Bullet weight", "140 gr"],
      ["Bullet type", "MonoFlex"],
      ["Muzzle velocity", "2465 fps (24 in. test barrel)"],
      ["Rounds per box", "20"],
    ],
  }),
  /* ---------------- .45-70 Government ---------------- */
  ammo({
    id: "hornady-leverevolution-45-70-325-ftx",
    brand: "Hornady",
    maker: "hornady",
    name: "LEVERevolution 45-70 Government 325 gr FTX",
    caliber: ".45-70 Government",
    sku: "82747",
    summary:
      "Flex-tip hunting load for lever-action .45-70 rifles, stated as safe in tubular magazines.",
    url: "https://www.hornady.com/ammunition/rifle/45-70-government-325-gr-ftx-leverevolution",
    specs: [
      ["Bullet weight", "325 gr"],
      ["Bullet type", "FTX Flex Tip"],
      ["Muzzle velocity", "2000 fps (24 in. test barrel)"],
      ["Rounds per box", "20"],
    ],
  }),

  /* ---------------- magazine accessories ---------------- */
  {
    id: "magpul-original-magpul-556-3pack",
    brand: "Magpul",
    name: "Original Magpul 5.56 NATO (3-pack)",
    category: "magazine.accessory",
    sku: "MAG001",
    summary:
      "Rubber pull loop that attaches to the base of a magazine to help with grabbing and drawing it.",
    fitments: [
      {
        target: "ar15",
        state: "confirmed",
        statement:
          "Listed for AR15/M4/M16 platforms and most aluminum, steel and polymer 5.56x45 magazines.",
        source: src(
          "https://magpul.com/original-magpul-556nato-3pack.html",
          "Magpul",
          "Original Magpul 5.56 NATO"
        ),
      },
    ],
    sources: [
      src(
        "https://magpul.com/original-magpul-556nato-3pack.html",
        "Magpul",
        "Original Magpul 5.56 NATO"
      ),
    ],
    listings: [
      {
        retailerId: "magpul",
        kind: "manufacturer-page",
        url: "https://magpul.com/original-magpul-556nato-3pack.html",
        title: "Original Magpul 5.56 NATO",
        foundBy: "general",
        checkedAt: D,
      },
    ],
    lastVerified: D,
  },
  {
    id: "magpul-original-magpul-762-3pack",
    brand: "Magpul",
    name: "Original Magpul 7.62 NATO (3-pack)",
    category: "magazine.accessory",
    sku: "MAG002",
    summary: "Larger rubber magazine pull loop sized for 7.62 NATO magazines.",
    sources: [
      src(
        "https://magpul.com/original-magpul-762nato-3pack.html",
        "Magpul",
        "Original Magpul 7.62 NATO"
      ),
    ],
    listings: [
      {
        retailerId: "magpul",
        kind: "manufacturer-page",
        url: "https://magpul.com/original-magpul-762nato-3pack.html",
        title: "Original Magpul 7.62 NATO",
        foundBy: "general",
        checkedAt: D,
      },
    ],
    lastVerified: D,
  },
  {
    id: "magpul-original-magpul-9mm-subgun-3pack",
    brand: "Magpul",
    name: "Original Magpul 9mm Subgun (3-pack)",
    category: "magazine.accessory",
    sku: "MAG003",
    summary:
      "Rubber pull loop made for metal 9mm submachine-gun style magazines.",
    sources: [
      src(
        "https://magpul.com/originalmagpul-9mmsubgun-3pack.html",
        "Magpul",
        "Original Magpul 9mm Subgun"
      ),
    ],
    listings: [
      {
        retailerId: "magpul",
        kind: "manufacturer-page",
        url: "https://magpul.com/originalmagpul-9mmsubgun-3pack.html",
        title: "Original Magpul 9mm Subgun",
        foundBy: "general",
        checkedAt: D,
      },
    ],
    lastVerified: D,
  },
];
