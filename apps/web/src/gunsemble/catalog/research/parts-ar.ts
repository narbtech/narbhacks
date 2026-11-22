import type { z } from "zod";
import type { PartProposal, ProductResearch } from "../../contracts";

type Kind = "manufacturer" | "retailer" | "other";
type Category = z.input<typeof PartProposal>["category"];
type Visual = NonNullable<z.input<typeof PartProposal>["visual"]>;
type Research = z.input<typeof ProductResearch>;

const D = "2026-11-22";

const src = (url: string, publisher: string, kind: Kind, title: string) => ({
  url,
  publisher,
  kind,
  title,
  retrievedAt: D,
});

const lst = (
  retailerId: string,
  kind: "manufacturer-page" | "product-page",
  url: string,
  title: string
) => ({ retailerId, kind, url, title, foundBy: "parts", checkedAt: D });

const part = (
  id: string,
  slot: string,
  brand: string,
  name: string,
  category: Category,
  visual: Visual = {},
  madeFor: string[] = ["ar15"]
): z.input<typeof PartProposal> => ({
  id,
  platform: "ar15",
  slot,
  brand,
  name,
  category,
  visual,
  madeFor,
});

const res = (
  productId: string,
  sources: ReturnType<typeof src>[],
  extra: Partial<Research> = {}
): Research => ({
  productId,
  sources,
  lastVerified: D,
  ...extra,
});

/* ---------- shared sources ---------- */

const faxon7 = src(
  "https://faxonfirearms.com/15A38P7NGQ",
  "Faxon Firearms",
  "manufacturer",
  'Faxon Duty Series 7.5" Gunner 300 BLK Barrel'
);
const faxon10 = src(
  "https://faxonfirearms.com/15A38P10NGQ",
  "Faxon Firearms",
  "manufacturer",
  '10.5" 300 Blackout Barrel, Gunner, Duty Series'
);
const faxon16 = src(
  "https://faxonfirearms.com/15A38C16NGQ",
  "Faxon Firearms",
  "manufacturer",
  '16" 300 Blackout Barrel, Gunner, Carbine, Duty'
);

const proof145 = src(
  "https://ar15discounts.com/products/proof-research-14-5-223-wylde-carbon-fiber-17-mid-length-ar-15-barrel/",
  "AR15Discounts",
  "retailer",
  'Proof Research 14.5" .223 Wylde Carbon Fiber 1:7 Mid-Length AR-15 Barrel'
);
const proof16 = src(
  "https://ar15discounts.com/products/proof-research-16-223-wylde-carbon-fiber-18-intermediate-ar-15-barrel/",
  "AR15Discounts",
  "retailer",
  'Proof Research 16" .223 Wylde Carbon Fiber 1:8 Intermediate AR-15 Barrel'
);
const proof20 = src(
  "https://www.midwestgunworks.com/page/mgwi/prod/101681",
  "Midwest Gun Works",
  "retailer",
  'PROOF Research PR15 .223 Wylde 20" Carbon Fiber AR-15 Barrel, Rifle Length, 1:8 Twist'
);
const proof16blk = src(
  "https://ar15discounts.com/products/proof-research-16-300blk-carbon-fiber-18-carbine-ar-15-barrel/",
  "AR15Discounts",
  "retailer",
  'Proof Research 16" 300 BLK Carbon Fiber Carbine AR-15 Barrel'
);
const proof125blk = src(
  "https://ar15discounts.com/products/proof-research-12-5-300blk-carbon-fiber-17-pistol-ar-15-barrel/",
  "AR15Discounts",
  "retailer",
  'Proof Research 12.5" 300 BLK Carbon Fiber Pistol AR-15 Barrel'
);

const geisseleMk16_93 = src(
  "https://geissele.com/9-3-super-modular-rail-mk16-m-lokr.html",
  "Geissele Automatics",
  "manufacturer",
  '9.3" Super Modular Rail MK16 M-LOK'
);
const geisseleMk16_105 = src(
  "https://geissele.com/10-5-super-modular-rail-mk16-m-lokr.html",
  "Geissele Automatics",
  "manufacturer",
  '10.5" Super Modular Rail MK16 M-LOK'
);
const geisseleMk16_135 = src(
  "https://geissele.com/13-5-super-modular-rail-mk16-m-lokr.html",
  "Geissele Automatics",
  "manufacturer",
  '13.5" Super Modular Rail MK16 M-LOK'
);
const geisseleMk16_15 = src(
  "https://geissele.com/15-super-modular-rail-mk16-m-lokr.html",
  "Geissele Automatics",
  "manufacturer",
  '15" Super Modular Rail MK16 M-LOK'
);
const geisseleMk8_93 = src(
  "https://geissele.com/9-3-super-modular-rail-mk8-m-lokr.html",
  "Geissele Automatics",
  "manufacturer",
  '9.3" Super Modular Rail MK8 M-LOK'
);
const geisseleMk8_105 = src(
  "https://geissele.com/10-5-super-modular-rail-mk8-m-lokr.html",
  "Geissele Automatics",
  "manufacturer",
  '10.5" Super Modular Rail MK8 M-LOK'
);

const dd95 = src(
  "https://danieldefense.com/risiii-9-5-black-m-lok-rail.html",
  "Daniel Defense",
  "manufacturer",
  'Rail Interface System III, RIS III 9.5" (BLACK)'
);
const dd105 = src(
  "https://danieldefense.com/risiii-10-5-black-m-lok-rail.html",
  "Daniel Defense",
  "manufacturer",
  'Rail Interface System III, RIS III 10.5" (BLACK)'
);
const dd125 = src(
  "https://danieldefense.com/risiii-12-5-black-m-lok-rail.html",
  "Daniel Defense",
  "manufacturer",
  'Rail Interface System III, RIS III 12.5" (BLACK)'
);

const atlasS15 = src(
  "https://www.primaryarms.com/aero-precision-atlas-s-one-m-lok-handguard-black-15?page=2",
  "Primary Arms",
  "retailer",
  'Aero Precision ATLAS S-ONE M-LOK AR-15 Handguard Black - 15"'
);
const atlasS125 = src(
  "https://www.primaryarms.com/product/13357?page=2",
  "Primary Arms",
  "retailer",
  'Aero Precision ATLAS S-ONE M-LOK AR-15 Handguard Black - 12.5"'
);
const atlasR15 = src(
  "https://gunmagwarehouse.com/aero-precision-ar-15-atlas-r-one-m-lok-15-handguard.html",
  "Gun Mag Warehouse",
  "retailer",
  'Aero Precision AR-15 ATLAS R-ONE M-LOK 15" Handguard'
);
const miNight = src(
  "https://gunmagwarehouse.com/midwest-industries-night-fighter-m-lok-handguard.html",
  "Gun Mag Warehouse",
  "retailer",
  "Midwest Industries Night Fighter M-LOK Handguard"
);

const magpulStockCat = src(
  "https://magpul.com/firearms-accessories/stocks/ar15-ar10.html",
  "Magpul",
  "manufacturer",
  "Stocks for AR15, M4, M16, SR25, M110, and AR10 Rifles"
);
const moeSl = src(
  "https://magpul.com/moe-sl-carbine-stock-mil-spec.html",
  "Magpul",
  "manufacturer",
  "MOE SL Carbine Stock"
);
const moeSlK = src(
  "https://magpul.com/moe-sl-k-stock-mil-spec.html",
  "Magpul",
  "manufacturer",
  "MOE SL-K Carbine Stock"
);
const acs = src(
  "https://magpul.com/acs-carbine-stock-mil-spec.html",
  "Magpul",
  "manufacturer",
  "Magpul ACS Carbine Stock"
);
const bcmMod0Sopmod = src(
  "https://www.brownells.com/gun-parts/rifle-parts/rifle-stocks-parts/ar-15-bcmgunfighter-stock-sopmod-mod-0",
  "Brownells",
  "retailer",
  "AR-15 BCMGUNFIGHTER Stock SOPMOD Mod 0"
);
const bcmMod0 = src(
  "https://gunmagwarehouse.com/bravo-company-bcmgunfighter-mod-0-adjustable-stock-for-mil-spec-buffer-tubes.html",
  "Gun Mag Warehouse",
  "retailer",
  "Bravo Company BCMGUNFIGHTER MOD 0 Adjustable Stock for Mil-Spec Buffer Tubes"
);

const magpulGripCat = src(
  "https://magpul.com/firearms-accessories/grips/ar15-m4-ar10-m110.html",
  "Magpul",
  "manufacturer",
  "Grips For AR15 / M4 and AR10 / M110 pattern rifles"
);
const k2 = src(
  "https://magpul.com/moe-k2-grip-ar15-m4.html",
  "Magpul",
  "manufacturer",
  "Magpul MOE-K2 Grip"
);
const moek = src(
  "https://magpul.com/moe-k-grip-ar15-m4.html",
  "Magpul",
  "manufacturer",
  "MOE-K Grip"
);
const miad = src(
  "https://magpul.com/miadgen1-1gripkit-type2.html",
  "Magpul",
  "manufacturer",
  "MIAD GEN 1.1 Grip Kit"
);
const bcmMod3 = src(
  "https://www.primaryarms.com/bravo-company-gunfighter-grip-mod-3-black-bcm-gfg-mod-3-black?page=3",
  "Primary Arms",
  "retailer",
  "Bravo Company Manufacturing BCMGUNFIGHTER Grip - Mod 3 - Black"
);

const pmagCat = src(
  "https://magpul.com/firearms-accessories/magazines/pmag-ar15-m4.html",
  "Magpul",
  "manufacturer",
  "PMAG Magazines for AR15 / M4 Rifles"
);
const lancer30clear = src(
  "https://www.sportsmans.com/shooting-gear-gun-supplies/gun-parts-accessories/gun-parts-magazines/magazines-clips/rifle-magazines/lancer-l5awm-translucent-clear-ar-15-556mm-nato-rifle-magazine-30-rounds/p/1698913",
  "Sportsman's Warehouse",
  "retailer",
  "Lancer L5AWM Translucent Clear AR15 5.56mm NATO Rifle Magazine - 30 Rounds"
);
const lancer10clear = src(
  "https://www.sportsmans.com/shooting-gear-gun-supplies/gun-parts-accessories/gun-parts-magazines/magazines-clips/rifle-magazines/lancer-l5awm-translucent-clear-ar-15-556mm-nato-rifle-magazine-10-rounds/p/1698915",
  "Sportsman's Warehouse",
  "retailer",
  "Lancer L5AWM Translucent Clear AR15 5.56mm NATO Rifle Magazine - 10 Rounds"
);
const lancer20smoke = src(
  "https://www.primaryarms.com/lancer-systems-l5awm-5-56nato-20-round-translucent-smoke-2320-02?page=4",
  "Primary Arms",
  "retailer",
  "Lancer Systems L5AWM 20-Round AR-15 Magazine - 5.56 NATO - Smoke"
);
const lancerGen2 = src(
  "https://palmettostatearmory.com/lancer-systems-l5awm-gen-2-30rds-223-remington-5-56x45mm-300-aac-blackout-translucent-smoke.html",
  "Palmetto State Armory",
  "retailer",
  "Lancer Systems L5AWM Gen 2 30rd Translucent Smoke"
);
const hex30 = src(
  "https://www.primaryarms.com/hexmag-30-round-magazine-series-2-blk-hx30-ar15s2-blk",
  "Primary Arms",
  "retailer",
  "Hexmag 30-Round Magazine Series 2 Black"
);
const hexShorty = src(
  "https://gunmagwarehouse.com/hexmag-series-2-shorty-ar-15-223-5-56-10-round-magazine.html",
  "Gun Mag Warehouse",
  "retailer",
  "Hexmag Series 2 Shorty AR-15 .223 / 5.56 10-Round Magazine"
);

const sd3g = src(
  "https://geissele.com/super-dynamic-3-gun-sd-3g-trigger.html",
  "Geissele Automatics",
  "manufacturer",
  "Super Dynamic 3 Gun (SD-3G) Trigger"
);
const g2s = src(
  "https://geissele.com/amfile/file/download/file/119b93053cfd905cfe79bd16383794fa/product/193/",
  "Geissele Automatics",
  "manufacturer",
  "Geissele 2 Stage G2S Trigger installation instructions"
);
const mbt2s = src(
  "https://www.primaryarms.com/larue-tactical-mbt-2s-ar-15-trigger-straight-bow?page=5",
  "Primary Arms",
  "retailer",
  "LaRue Tactical MBT-2S AR-15 Trigger, Straight Bow"
);

const cryptic = (url: string, title: string) =>
  src(url, "Primary Arms", "retailer", title);
const crypBlack = cryptic(
  "https://www.primaryarms.com/cryptic-coatings-5.56-nato-ar-15-bolt-carrier-group-with-mystic-black-finish",
  "Cryptic Coatings 5.56 NATO M16 Bolt Carrier Group - Mystic Black"
);
const crypSilver = cryptic(
  "https://www.primaryarms.com/cryptic-coatings-5.56-nato-ar-15-bolt-carrier-group-with-mystic-silver-finish",
  "Cryptic Coatings 5.56 AR-15 Bolt Carrier Group - Mystic Silver PVD"
);
const crypGold = cryptic(
  "https://www.primaryarms.com/cryptic-coatings-ar-15-bolt-carrier-group-5-56-nato-mystic-gold",
  "Cryptic Coatings 5.56 AR-15 Bolt Carrier Group - Mystic Gold PVD"
);
const crypBronze = cryptic(
  "https://www.primaryarms.com/cryptic-coatings-ar-15-bolt-carrier-group-5-56-nato-mystic-bronze",
  "Cryptic Coatings 5.56 NATO AR-15 Bolt Carrier Group - Mystic Bronze"
);
const crypDragon = cryptic(
  "https://www.primaryarms.com/cryptic-coatings-5-56-nato-ar-15-bolt-carrier-group-dragons-breath",
  "Cryptic Coatings 5.56 NATO AR-15 Bolt Carrier Group - Dragon's Breath"
);
const solBcg = src(
  "https://www.primaryarms.com/ar-15/bolt-carrier-groups/brand/sons-of-liberty-gun-works",
  "Primary Arms",
  "retailer",
  "Sons of Liberty Gun Works bolt carrier groups"
);

const warcomp = src(
  "https://www.eurooptic.com/surefire-warcomp-223-556-3-prong-flash-hiding-compensator-1-2x28-threads-warcomp",
  "EuroOptic",
  "retailer",
  "SureFire WarComp .223/5.56 3-prong flash hiding compensator 1/2x28"
);
const deadAirKey = src(
  "https://www.opticsplanet.com/reviews/reviews-dead-air-armament-dead-air-key-brake-or-flash-hider-pyro-enhanced-muzzle-brake/106fefcc-dd5f-11e9-8ef2-022e921012ea.html",
  "OpticsPlanet",
  "retailer",
  "Dead Air Armament Key Brake or Flash Hider reviews"
);
const huxwrx = src(
  "https://palmettostatearmory.com/huxwrx-flow-556k-rifle-suppressor-black.html",
  "Palmetto State Armory",
  "retailer",
  "HUXWRX Flow 556K Rifle Suppressor, Black"
);

const talon = src(
  "https://www.brownells.com/gun-parts/rifle-parts/rifle-safeties-parts/ar-15-talon-safety-selector-ambidextrous",
  "Brownells",
  "retailer",
  "AR-15 Talon Safety Selector, Ambidextrous"
);
const talonGi = src(
  "https://www.tractorsupply.com/tsc/product/radian-weapons-talon-gi-safety-selector-for-ar-15-ar-10-sr25-mcx-mpx-radian-od",
  "Tractor Supply",
  "retailer",
  "Radian Weapons Talon GI Safety Selector"
);
const magpulGuards = src(
  "https://magpul.com/catalogsearch/result/?q=guard+k2moe+k2+%C2%AE+grip+arms+m4",
  "Magpul",
  "manufacturer",
  "Magpul search results: trigger guards for AR15/M4"
);

const mlok = (source: ReturnType<typeof src>) => ({
  standard: "mlok" as const,
  source,
  note: "Source describes M-LOK attachment slots.",
});
const magwell = (source: ReturnType<typeof src>) => ({
  standard: "ar15.magwell" as const,
  source,
  note: "Source describes AR-15 / M4 magazine compatibility.",
});

/** AR-15 parts: barrels, handguards, bolt carrier groups, triggers, stocks, grips, magazines, muzzle devices. What each platform should add in 3D. */
export const PARTS_AR: z.input<typeof PartProposal>[] = [
  // barrels
  part(
    "ax-bbl-faxon-300blk-7-5-gunner",
    "barrel",
    "Faxon Firearms",
    'Faxon Duty Series 7.5" Gunner .300 BLK barrel',
    "barrel",
    { lengthIn: 7.5, note: "Short pistol-gas barrel, straight Gunner profile." }
  ),
  part(
    "ax-bbl-faxon-300blk-10-5-gunner",
    "barrel",
    "Faxon Firearms",
    'Faxon Duty Series 10.5" Gunner .300 BLK barrel',
    "barrel",
    { lengthIn: 10.5, note: "Short pistol-gas barrel, Gunner profile." }
  ),
  part(
    "ax-bbl-faxon-300blk-16-gunner",
    "barrel",
    "Faxon Firearms",
    'Faxon Duty Series 16" Gunner .300 BLK barrel',
    "barrel",
    { lengthIn: 16, note: "Carbine-gas 16 inch barrel, Gunner profile." }
  ),
  part(
    "ax-bbl-proof-14-5-223w-cf",
    "barrel",
    "PROOF Research",
    'PROOF Research 14.5" .223 Wylde carbon fiber barrel, mid-length',
    "barrel",
    { lengthIn: 14.5, note: "Slim steel liner wrapped in carbon fiber." }
  ),
  part(
    "ax-bbl-proof-16-223w-cf",
    "barrel",
    "PROOF Research",
    'PROOF Research 16" .223 Wylde carbon fiber barrel, intermediate',
    "barrel",
    { lengthIn: 16, note: "Slim steel liner wrapped in carbon fiber." }
  ),
  part(
    "ax-bbl-proof-20-223w-cf",
    "barrel",
    "PROOF Research",
    'PROOF Research PR15 20" .223 Wylde carbon fiber barrel, rifle length',
    "barrel",
    { lengthIn: 20, note: "Long carbon-wrapped rifle-length barrel." }
  ),
  part(
    "ax-bbl-proof-16-300blk-cf",
    "barrel",
    "PROOF Research",
    'PROOF Research 16" .300 BLK carbon fiber barrel',
    "barrel",
    { lengthIn: 16, note: "Slim steel liner wrapped in carbon fiber." }
  ),
  part(
    "ax-bbl-proof-12-5-300blk-cf",
    "barrel",
    "PROOF Research",
    'PROOF Research 12.5" .300 BLK carbon fiber pistol barrel',
    "barrel",
    {
      lengthIn: 12.5,
      note: "Short carbon-wrapped barrel for pistol or short-barreled builds.",
    }
  ),

  // handguards
  part(
    "ax-hg-geissele-mk16-9-3",
    "handguard",
    "Geissele Automatics",
    'Geissele Super Modular Rail MK16 M-LOK 9.3"',
    "handguard",
    {
      lengthIn: 9.3,
      color: "black",
      note: "Slim free-float M-LOK rail, rounded profile.",
    }
  ),
  part(
    "ax-hg-geissele-mk16-10-5",
    "handguard",
    "Geissele Automatics",
    'Geissele Super Modular Rail MK16 M-LOK 10.5"',
    "handguard",
    {
      lengthIn: 10.5,
      color: "black",
      note: "Slim free-float M-LOK rail, rounded profile.",
    }
  ),
  part(
    "ax-hg-geissele-mk16-13-5",
    "handguard",
    "Geissele Automatics",
    'Geissele Super Modular Rail MK16 M-LOK 13.5"',
    "handguard",
    {
      lengthIn: 13.5,
      color: "black",
      note: "Slim free-float M-LOK rail, rounded profile.",
    }
  ),
  part(
    "ax-hg-geissele-mk16-15",
    "handguard",
    "Geissele Automatics",
    'Geissele Super Modular Rail MK16 M-LOK 15"',
    "handguard",
    {
      lengthIn: 15,
      color: "black",
      note: "Slim free-float M-LOK rail, rounded profile.",
    }
  ),
  part(
    "ax-hg-geissele-mk8-9-3",
    "handguard",
    "Geissele Automatics",
    'Geissele Super Modular Rail MK8 M-LOK 9.3"',
    "handguard",
    {
      lengthIn: 9.3,
      color: "black",
      note: "Free-float M-LOK rail with a larger bore than the MK16.",
    }
  ),
  part(
    "ax-hg-geissele-mk8-10-5",
    "handguard",
    "Geissele Automatics",
    'Geissele Super Modular Rail MK8 M-LOK 10.5"',
    "handguard",
    {
      lengthIn: 10.5,
      color: "black",
      note: "Free-float M-LOK rail with a larger bore than the MK16.",
    }
  ),
  part(
    "ax-hg-dd-ris3-9-5",
    "handguard",
    "Daniel Defense",
    'Daniel Defense RIS III 9.5"',
    "handguard",
    {
      lengthIn: 9.5,
      color: "black",
      note: "Free-float M-LOK handguard with a continuous top rail.",
    }
  ),
  part(
    "ax-hg-dd-ris3-10-5",
    "handguard",
    "Daniel Defense",
    'Daniel Defense RIS III 10.5"',
    "handguard",
    {
      lengthIn: 10.5,
      color: "black",
      note: "Free-float M-LOK handguard with a continuous top rail.",
    }
  ),
  part(
    "ax-hg-dd-ris3-12-5",
    "handguard",
    "Daniel Defense",
    'Daniel Defense RIS III 12.5"',
    "handguard",
    {
      lengthIn: 12.5,
      color: "black",
      note: "Free-float M-LOK handguard with a continuous top rail.",
    }
  ),
  part(
    "ax-hg-aero-atlas-s-one-12-5",
    "handguard",
    "Aero Precision",
    'Aero Precision ATLAS S-ONE M-LOK 12.5"',
    "handguard",
    {
      lengthIn: 12.5,
      color: "black",
      note: "Lightweight free-float M-LOK handguard.",
    }
  ),
  part(
    "ax-hg-aero-atlas-s-one-15",
    "handguard",
    "Aero Precision",
    'Aero Precision ATLAS S-ONE M-LOK 15"',
    "handguard",
    {
      lengthIn: 15,
      color: "black",
      note: "Lightweight free-float M-LOK handguard.",
    }
  ),
  part(
    "ax-hg-aero-atlas-r-one-15",
    "handguard",
    "Aero Precision",
    'Aero Precision ATLAS R-ONE M-LOK 15"',
    "handguard",
    {
      lengthIn: 15,
      color: "black",
      note: "Free-float hybrid-rail M-LOK handguard with full-length top rail.",
    }
  ),
  part(
    "ax-hg-mi-night-fighter-mlok",
    "handguard",
    "Midwest Industries",
    "Midwest Industries Night Fighter M-LOK handguard",
    "handguard",
    {
      color: "black",
      note: "Free-float M-LOK handguard sold in several lengths.",
    }
  ),

  // stocks
  part(
    "ax-st-magpul-moe-sl",
    "stock",
    "Magpul",
    "Magpul MOE SL carbine stock",
    "stock",
    { color: "black", note: "Slim collapsible polymer carbine stock." }
  ),
  part(
    "ax-st-magpul-moe-sl-k",
    "stock",
    "Magpul",
    "Magpul MOE SL-K carbine stock",
    "stock",
    { color: "black", note: "Compact collapsible stock." }
  ),
  part(
    "ax-st-magpul-acs",
    "stock",
    "Magpul",
    "Magpul ACS carbine stock",
    "stock",
    { color: "black", note: "Storage stock with battery tubes in the body." }
  ),
  part(
    "ax-st-magpul-acs-l",
    "stock",
    "Magpul",
    "Magpul ACS-L carbine stock",
    "stock",
    { color: "black", note: "Streamlined version of the ACS stock." }
  ),
  part(
    "ax-st-magpul-str",
    "stock",
    "Magpul",
    "Magpul STR carbine stock",
    "stock",
    {
      color: "black",
      note: "Collapsible stock with a storage compartment, close to the CTR in shape.",
    }
  ),
  part(
    "ax-st-magpul-ubr-gen2",
    "stock",
    "Magpul",
    "Magpul UBR Gen2 collapsible stock",
    "stock",
    {
      color: "black",
      note: "Large collapsible stock with adjustable cheek riser and QD sling points.",
    }
  ),
  part(
    "ax-st-bcm-gunfighter-mod0",
    "stock",
    "Bravo Company Manufacturing",
    "BCM Gunfighter Mod 0 stock",
    "stock",
    { color: "black", note: "Minimal lightweight collapsible carbine stock." }
  ),
  part(
    "ax-st-bcm-gunfighter-mod0-sopmod",
    "stock",
    "Bravo Company Manufacturing",
    "BCM Gunfighter Mod 0 SOPMOD stock",
    "stock",
    { color: "black", note: "Wider cheek weld version of the Mod 0 stock." }
  ),

  // grips
  part(
    "ax-gr-magpul-moe-k2",
    "grip",
    "Magpul",
    "Magpul MOE-K2 grip",
    "grip.rear",
    { color: "black", note: "Textured polymer grip." }
  ),
  part(
    "ax-gr-magpul-moe-k2-plus",
    "grip",
    "Magpul",
    "Magpul MOE-K2+ grip",
    "grip.rear",
    { color: "black", note: "K2 shape with rubber overmolding." }
  ),
  part(
    "ax-gr-magpul-moe-k",
    "grip",
    "Magpul",
    "Magpul MOE-K grip",
    "grip.rear",
    { color: "black", note: "Polymer pistol grip." }
  ),
  part(
    "ax-gr-magpul-miad-gen1-1",
    "grip",
    "Magpul",
    "Magpul MIAD Gen 1.1 grip kit",
    "grip.rear",
    {
      color: "black",
      note: "Interchangeable backstrap and front strap grip with a small storage compartment.",
    }
  ),
  part(
    "ax-gr-bcm-gunfighter-mod3",
    "grip",
    "Bravo Company Manufacturing",
    "BCM Gunfighter Mod 3 grip",
    "grip.rear",
    { color: "black", note: "Polymer grip with a reduced angle." }
  ),

  // magazines
  part(
    "ax-mag-lancer-l5awm-30-clear",
    "magazine",
    "Lancer Systems",
    "Lancer L5AWM 30-round translucent clear",
    "magazine",
    { capacity: 30, color: "clear", note: "Translucent polymer body." }
  ),
  part(
    "ax-mag-lancer-l5awm-20-smoke",
    "magazine",
    "Lancer Systems",
    "Lancer L5AWM 20-round translucent smoke",
    "magazine",
    { capacity: 20, color: "smoke", note: "Translucent polymer body." }
  ),
  part(
    "ax-mag-lancer-l5awm-10-clear",
    "magazine",
    "Lancer Systems",
    "Lancer L5AWM 10-round translucent clear",
    "magazine",
    { capacity: 10, color: "clear", note: "Translucent polymer body, short." }
  ),
  part(
    "ax-mag-lancer-l5awm-gen2-30-smoke",
    "magazine",
    "Lancer Systems",
    "Lancer L5AWM Gen 2 30-round translucent smoke",
    "magazine",
    { capacity: 30, color: "smoke", note: "Translucent polymer body." }
  ),
  part(
    "ax-mag-magpul-pmag30-window",
    "magazine",
    "Magpul",
    "Magpul PMAG 30 AR/M4 Gen M3 Window",
    "magazine",
    {
      capacity: 30,
      color: "black",
      note: "Polymer magazine with a round-count window.",
    }
  ),
  part(
    "ax-mag-magpul-d60",
    "magazine",
    "Magpul",
    "Magpul PMAG D-60 AR/M4 Gen M3 drum",
    "magazine",
    { capacity: 60, color: "black", note: "Drum-style polymer magazine." }
  ),
  part(
    "ax-mag-hexmag-s2-30",
    "magazine",
    "Hexmag",
    "Hexmag Series 2 30-round AR-15 magazine",
    "magazine",
    {
      capacity: 30,
      color: "black",
      note: "Polymer body with an orange follower.",
    }
  ),
  part(
    "ax-mag-hexmag-s2-shorty-10",
    "magazine",
    "Hexmag",
    "Hexmag Series 2 Shorty 10-round AR-15 magazine",
    "magazine",
    { capacity: 10, note: "Short polymer magazine." }
  ),

  // triggers
  part(
    "ax-tr-geissele-sd3g",
    "trigger",
    "Geissele Automatics",
    "Geissele Super Dynamic 3 Gun (SD-3G) trigger",
    "trigger",
    { note: "Flat-bow single-stage style trigger." }
  ),
  part(
    "ax-tr-geissele-g2s",
    "trigger",
    "Geissele Automatics",
    "Geissele G2S two-stage trigger",
    "trigger",
    { note: "Curved-bow two-stage trigger." }
  ),
  part(
    "ax-tr-larue-mbt-2s",
    "trigger",
    "LaRue Tactical",
    "LaRue Tactical MBT-2S trigger, straight bow",
    "trigger",
    { note: "Two-stage trigger with a straight bow." }
  ),

  // bolt carrier groups
  part(
    "ax-bcg-cryptic-mystic-black",
    "bcg",
    "Cryptic Coatings",
    "Cryptic Coatings 5.56 BCG, Mystic Black",
    "action.part",
    { color: "black", note: "Coated carrier and bolt." }
  ),
  part(
    "ax-bcg-cryptic-mystic-silver",
    "bcg",
    "Cryptic Coatings",
    "Cryptic Coatings 5.56 BCG, Mystic Silver PVD",
    "action.part",
    { color: "silver", note: "Coated carrier and bolt." }
  ),
  part(
    "ax-bcg-cryptic-mystic-gold",
    "bcg",
    "Cryptic Coatings",
    "Cryptic Coatings 5.56 BCG, Mystic Gold PVD",
    "action.part",
    { color: "gold", note: "Coated carrier and bolt." }
  ),
  part(
    "ax-bcg-cryptic-mystic-bronze",
    "bcg",
    "Cryptic Coatings",
    "Cryptic Coatings 5.56 BCG, Mystic Bronze",
    "action.part",
    { color: "bronze", note: "Coated carrier and bolt." }
  ),
  part(
    "ax-bcg-cryptic-dragons-breath",
    "bcg",
    "Cryptic Coatings",
    "Cryptic Coatings 5.56 BCG, Dragon's Breath",
    "action.part",
    { note: "Multi-tone coated carrier and bolt." }
  ),
  part(
    "ax-bcg-sol-phosphate",
    "bcg",
    "Sons of Liberty Gun Works",
    "Sons of Liberty Gun Works 5.56 BCG, phosphate",
    "action.part",
    { color: "dark gray", note: "Manganese phosphate finish carrier." }
  ),

  // muzzle devices and suppressors
  part(
    "ax-mz-surefire-warcomp-556",
    "muzzle",
    "SureFire",
    "SureFire WARCOMP 5.56 flash hider, 1/2x28",
    "muzzle.device",
    {
      note: "Three-prong flash hider with ported compensator body; also a mount for SureFire SOCOM suppressors.",
    }
  ),
  part(
    "ax-mz-deadair-key-brake",
    "muzzle",
    "Dead Air Armament",
    "Dead Air Armament Key Brake",
    "muzzle.device",
    { note: "Muzzle brake that mounts Dead Air suppressors by quick detach." }
  ),
  part(
    "ax-mz-huxwrx-flow-556k",
    "muzzle",
    "HUXWRX",
    "HUXWRX Flow 556K suppressor",
    "muzzle.suppressor",
    { lengthIn: 5.5, note: "Short, narrow flow-through suppressor." }
  ),

  // small parts
  part(
    "ax-sf-radian-talon-ambi",
    "safety",
    "Radian Weapons",
    "Radian Talon ambidextrous safety selector",
    "action.part",
    { note: "Selector with levers on both sides." }
  ),
  part(
    "ax-sf-radian-talon-gi",
    "safety",
    "Radian Weapons",
    "Radian Talon GI safety selector",
    "action.part",
    { note: "Single-sided selector lever." }
  ),
  part(
    "ax-tg-magpul-moe-polymer",
    "triggerGuard",
    "Magpul",
    "Magpul MOE Enhanced trigger guard, polymer",
    "other",
    { color: "black", note: "Enlarged polymer trigger guard." }
  ),
  part(
    "ax-tg-magpul-aluminum",
    "triggerGuard",
    "Magpul",
    "Magpul Enhanced trigger guard, aluminum",
    "other",
    { color: "black", note: "Enlarged aluminum trigger guard." }
  ),
];

/** Sources and documented facts for the parts above, by the same ids. */
export const RESEARCH_PARTS_AR: z.input<typeof ProductResearch>[] = [
  // barrels
  res("ax-bbl-faxon-300blk-7-5-gunner", [faxon7], {
    msrpUsd: 160,
    msrpSource: faxon7,
    specs: [
      { label: "Caliber", value: ".300 BLK" },
      { label: "Length", value: "7.5 in" },
      { label: "Material", value: "4150 CMV steel" },
      { label: "Twist", value: "1:8" },
      { label: "Gas system", value: "Pistol length, .750 in gas block" },
    ],
    regulatory: ["nfa.short-barrel"],
    listings: [
      lst("faxon-firearms", "manufacturer-page", faxon7.url, faxon7.title),
    ],
  }),
  res("ax-bbl-faxon-300blk-10-5-gunner", [faxon10], {
    msrpUsd: 164,
    msrpSource: faxon10,
    specs: [
      { label: "Caliber", value: ".300 BLK" },
      { label: "Length", value: "10.5 in" },
      { label: "Material", value: "4150 CMV steel" },
      { label: "Twist", value: "1:8" },
      { label: "Gas system", value: "Pistol length, .750 in gas block" },
    ],
    regulatory: ["nfa.short-barrel"],
    listings: [
      lst("faxon-firearms", "manufacturer-page", faxon10.url, faxon10.title),
    ],
  }),
  res("ax-bbl-faxon-300blk-16-gunner", [faxon16], {
    msrpUsd: 173,
    msrpSource: faxon16,
    requires: [
      {
        standard: "thread.5/8x24",
        source: faxon16,
        note: "Listed muzzle thread.",
      },
    ],
    specs: [
      { label: "Caliber", value: ".300 BLK" },
      { label: "Length", value: "16 in" },
      { label: "Weight", value: "1.48 lb" },
      { label: "Gas system", value: "Carbine length" },
    ],
    regulatory: ["barrel.threaded"],
    listings: [
      lst("faxon-firearms", "manufacturer-page", faxon16.url, faxon16.title),
    ],
  }),
  res("ax-bbl-proof-14-5-223w-cf", [proof145], {
    specs: [
      { label: "Caliber", value: ".223 Wylde" },
      { label: "Length", value: "14.5 in" },
      { label: "Twist", value: "1:7" },
      { label: "Gas system", value: "Mid-length" },
      { label: "Construction", value: "Carbon fiber wrapped" },
    ],
    regulatory: ["nfa.short-barrel"],
  }),
  res("ax-bbl-proof-16-223w-cf", [proof16], {
    specs: [
      { label: "Caliber", value: ".223 Wylde" },
      { label: "Length", value: "16 in" },
      { label: "Twist", value: "1:8" },
      { label: "Gas system", value: "Intermediate" },
      { label: "Construction", value: "Carbon fiber wrapped" },
    ],
  }),
  res("ax-bbl-proof-20-223w-cf", [proof20], {
    specs: [
      { label: "Caliber", value: ".223 Wylde" },
      { label: "Length", value: "20 in" },
      { label: "Twist", value: "1:8" },
      { label: "Gas system", value: "Rifle length" },
      { label: "Construction", value: "Carbon fiber wrapped" },
    ],
  }),
  res("ax-bbl-proof-16-300blk-cf", [proof16blk], {
    specs: [
      { label: "Caliber", value: ".300 BLK" },
      { label: "Length", value: "16 in" },
      { label: "Construction", value: "Carbon fiber wrapped" },
    ],
  }),
  res("ax-bbl-proof-12-5-300blk-cf", [proof125blk], {
    specs: [
      { label: "Caliber", value: ".300 BLK" },
      { label: "Length", value: "12.5 in" },
      { label: "Construction", value: "Carbon fiber wrapped" },
    ],
    regulatory: ["nfa.short-barrel"],
  }),

  // handguards
  res("ax-hg-geissele-mk16-9-3", [geisseleMk16_93], {
    requires: [
      mlok(geisseleMk16_93),
      {
        standard: "ar15.upper",
        source: geisseleMk16_93,
        note: "Page says Geissele rails are designed for mil-spec M4 upper receivers.",
      },
    ],
    specs: [
      { label: "Length", value: "9.3 in" },
      {
        label: "Material",
        value: "7000 series aluminum, Type 3 hardcoat anodize",
      },
    ],
    listings: [
      lst(
        "geissele",
        "manufacturer-page",
        geisseleMk16_93.url,
        geisseleMk16_93.title
      ),
    ],
  }),
  res("ax-hg-geissele-mk16-10-5", [geisseleMk16_105], {
    requires: [
      mlok(geisseleMk16_105),
      {
        standard: "ar15.upper",
        source: geisseleMk16_105,
        note: "Page says Geissele rails are designed for mil-spec M4 upper receivers.",
      },
    ],
    specs: [
      { label: "Length", value: "10.5 in" },
      {
        label: "Material",
        value: "7000 series aluminum, Type 3 hardcoat anodize",
      },
    ],
    listings: [
      lst(
        "geissele",
        "manufacturer-page",
        geisseleMk16_105.url,
        geisseleMk16_105.title
      ),
    ],
  }),
  res("ax-hg-geissele-mk16-13-5", [geisseleMk16_135], {
    requires: [
      mlok(geisseleMk16_135),
      {
        standard: "ar15.upper",
        source: geisseleMk16_135,
        note: "Page says Geissele rails are designed for mil-spec M4 upper receivers.",
      },
    ],
    specs: [
      { label: "Length", value: "13.5 in" },
      {
        label: "Material",
        value: "7000 series aluminum, Type 3 hardcoat anodize",
      },
    ],
    listings: [
      lst(
        "geissele",
        "manufacturer-page",
        geisseleMk16_135.url,
        geisseleMk16_135.title
      ),
    ],
  }),
  res("ax-hg-geissele-mk16-15", [geisseleMk16_15], {
    requires: [
      mlok(geisseleMk16_15),
      {
        standard: "ar15.upper",
        source: geisseleMk16_15,
        note: "Page says Geissele rails are designed for mil-spec M4 upper receivers.",
      },
    ],
    specs: [
      { label: "Length", value: "15 in" },
      {
        label: "Material",
        value: "7000 series aluminum, Type 3 hardcoat anodize",
      },
    ],
    listings: [
      lst(
        "geissele",
        "manufacturer-page",
        geisseleMk16_15.url,
        geisseleMk16_15.title
      ),
    ],
  }),
  res("ax-hg-geissele-mk8-9-3", [geisseleMk8_93], {
    requires: [mlok(geisseleMk8_93)],
    specs: [
      { label: "Length", value: "9.3 in" },
      { label: "Height / inner diameter", value: "2.3 in / 1.35 in" },
    ],
    listings: [
      lst(
        "geissele",
        "manufacturer-page",
        geisseleMk8_93.url,
        geisseleMk8_93.title
      ),
    ],
  }),
  res("ax-hg-geissele-mk8-10-5", [geisseleMk8_105], {
    requires: [mlok(geisseleMk8_105)],
    specs: [
      { label: "Length", value: "10.5 in" },
      { label: "Height / inner diameter", value: "2.3 in / 1.35 in" },
    ],
    listings: [
      lst(
        "geissele",
        "manufacturer-page",
        geisseleMk8_105.url,
        geisseleMk8_105.title
      ),
    ],
  }),
  res("ax-hg-dd-ris3-9-5", [dd95], {
    specs: [
      { label: "Length", value: "9.5 in" },
      { label: "Inside diameter", value: "1.34 in" },
      { label: "Gas system listed", value: "Carbine" },
    ],
    listings: [
      lst("daniel-defense", "manufacturer-page", dd95.url, dd95.title),
    ],
  }),
  res("ax-hg-dd-ris3-10-5", [dd105], {
    specs: [
      { label: "Length", value: "10.5 in" },
      { label: "Inside diameter", value: "1.34 in" },
      { label: "Gas system listed", value: "Carbine" },
    ],
    listings: [
      lst("daniel-defense", "manufacturer-page", dd105.url, dd105.title),
    ],
  }),
  res("ax-hg-dd-ris3-12-5", [dd125], {
    requires: [mlok(dd125)],
    specs: [
      { label: "Length", value: "12.5 in" },
      { label: "Inside diameter", value: "1.34 in" },
    ],
    listings: [
      lst("daniel-defense", "manufacturer-page", dd125.url, dd125.title),
    ],
  }),
  res("ax-hg-aero-atlas-s-one-12-5", [atlasS125], {
    requires: [mlok(atlasS125)],
    specs: [{ label: "Length", value: "12.5 in" }],
    listings: [
      lst("primary-arms", "product-page", atlasS125.url, atlasS125.title),
    ],
  }),
  res("ax-hg-aero-atlas-s-one-15", [atlasS15], {
    requires: [mlok(atlasS15)],
    fitments: [
      {
        target: "ar15",
        state: "incompatible",
        statement:
          "A retailer notes the ATLAS S-ONE does not work with Aero's M4E1 Enhanced upper receiver.",
        source: atlasS15,
      },
    ],
    specs: [{ label: "Length", value: "15 in" }],
    listings: [
      lst("primary-arms", "product-page", atlasS15.url, atlasS15.title),
    ],
  }),
  res("ax-hg-aero-atlas-r-one-15", [atlasR15], {
    requires: [mlok(atlasR15)],
    specs: [{ label: "Length", value: "15 in" }],
  }),
  res("ax-hg-mi-night-fighter-mlok", [miNight], {
    requires: [mlok(miNight)],
    specs: [{ label: "Lengths offered", value: "9.25, 10.5 and 13.5 in" }],
  }),

  // stocks
  ...(
    [
      ["ax-st-magpul-moe-sl", moeSl, 69.95],
      ["ax-st-magpul-moe-sl-k", moeSlK, 49.95],
      ["ax-st-magpul-acs", acs, undefined],
      ["ax-st-magpul-acs-l", magpulStockCat, undefined],
      ["ax-st-magpul-str", magpulStockCat, undefined],
      ["ax-st-magpul-ubr-gen2", magpulStockCat, undefined],
    ] as const
  ).map(([id, source, price]) =>
    res(id, [source], {
      ...(price ? { msrpUsd: price, msrpSource: source } : {}),
      requires: [
        {
          standard: "ar15.receiver-extension.milspec" as const,
          source,
          note: "Listed as a mil-spec carbine stock for AR15/M4 buffer tubes.",
        },
      ],
      regulatory: ["stock.folding-or-telescoping"],
      listings: [lst("magpul", "manufacturer-page", source.url, source.title)],
    })
  ),
  res("ax-st-bcm-gunfighter-mod0", [bcmMod0], {
    requires: [
      {
        standard: "ar15.receiver-extension.milspec",
        source: bcmMod0,
        note: "Retailer title says it is for mil-spec buffer tubes.",
      },
    ],
    regulatory: ["stock.folding-or-telescoping"],
  }),
  res("ax-st-bcm-gunfighter-mod0-sopmod", [bcmMod0Sopmod], {
    regulatory: ["stock.folding-or-telescoping"],
    listings: [
      lst("brownells", "product-page", bcmMod0Sopmod.url, bcmMod0Sopmod.title),
    ],
  }),

  // grips
  res("ax-gr-magpul-moe-k2", [k2], {
    msrpUsd: 21.95,
    msrpSource: k2,
    fitments: [
      {
        target: "ar15",
        state: "confirmed",
        statement: "Magpul lists this grip for AR15/M4 rifles.",
        source: k2,
      },
    ],
    listings: [lst("magpul", "manufacturer-page", k2.url, k2.title)],
  }),
  res("ax-gr-magpul-moe-k2-plus", [magpulGripCat], {
    msrpUsd: 24.95,
    msrpSource: magpulGripCat,
    fitments: [
      {
        target: "ar15",
        state: "confirmed",
        statement: "Listed on Magpul's AR15/M4 grip page.",
        source: magpulGripCat,
      },
    ],
  }),
  res("ax-gr-magpul-moe-k", [moek], {
    fitments: [
      {
        target: "ar15",
        state: "confirmed",
        statement: "Magpul lists this grip for AR15/M4 rifles.",
        source: moek,
      },
    ],
    listings: [lst("magpul", "manufacturer-page", moek.url, moek.title)],
  }),
  res("ax-gr-magpul-miad-gen1-1", [miad], {
    listings: [lst("magpul", "manufacturer-page", miad.url, miad.title)],
  }),
  res("ax-gr-bcm-gunfighter-mod3", [bcmMod3], {
    fitments: [
      {
        target: "ar15",
        state: "confirmed",
        statement: "Retailer lists this grip as fitting AR-style rifles.",
        source: bcmMod3,
      },
    ],
    listings: [lst("primary-arms", "product-page", bcmMod3.url, bcmMod3.title)],
  }),

  // magazines
  res("ax-mag-lancer-l5awm-30-clear", [lancer30clear], {
    requires: [magwell(lancer30clear)],
    specs: [
      { label: "Capacity", value: "30 rounds" },
      { label: "Cartridge", value: "5.56x45mm NATO" },
    ],
    regulatory: ["magazine.over-10"],
    listings: [
      lst(
        "sportsmans-warehouse",
        "product-page",
        lancer30clear.url,
        lancer30clear.title
      ),
    ],
  }),
  res("ax-mag-lancer-l5awm-20-smoke", [lancer20smoke], {
    requires: [magwell(lancer20smoke)],
    specs: [
      { label: "Capacity", value: "20 rounds" },
      { label: "Cartridge", value: "5.56x45mm NATO" },
    ],
    regulatory: ["magazine.over-10"],
    listings: [
      lst(
        "primary-arms",
        "product-page",
        lancer20smoke.url,
        lancer20smoke.title
      ),
    ],
  }),
  res("ax-mag-lancer-l5awm-10-clear", [lancer10clear], {
    requires: [magwell(lancer10clear)],
    specs: [
      { label: "Capacity", value: "10 rounds" },
      { label: "Cartridge", value: "5.56x45mm NATO" },
    ],
    listings: [
      lst(
        "sportsmans-warehouse",
        "product-page",
        lancer10clear.url,
        lancer10clear.title
      ),
    ],
  }),
  res("ax-mag-lancer-l5awm-gen2-30-smoke", [lancerGen2], {
    requires: [magwell(lancerGen2)],
    specs: [{ label: "Capacity", value: "30 rounds" }],
    regulatory: ["magazine.over-10"],
    listings: [
      lst(
        "palmetto-state-armory",
        "product-page",
        lancerGen2.url,
        lancerGen2.title
      ),
    ],
  }),
  res("ax-mag-magpul-pmag30-window", [pmagCat], {
    msrpUsd: 18.95,
    msrpSource: pmagCat,
    requires: [magwell(pmagCat)],
    specs: [{ label: "Capacity", value: "30 rounds" }],
    regulatory: ["magazine.over-10"],
    listings: [lst("magpul", "manufacturer-page", pmagCat.url, pmagCat.title)],
  }),
  res("ax-mag-magpul-d60", [pmagCat], {
    msrpUsd: 139.95,
    msrpSource: pmagCat,
    requires: [magwell(pmagCat)],
    specs: [{ label: "Capacity", value: "60 rounds" }],
    regulatory: ["magazine.over-10"],
    listings: [lst("magpul", "manufacturer-page", pmagCat.url, pmagCat.title)],
  }),
  res("ax-mag-hexmag-s2-30", [hex30], {
    requires: [magwell(hex30)],
    specs: [{ label: "Capacity", value: "30 rounds" }],
    regulatory: ["magazine.over-10"],
    listings: [lst("primary-arms", "product-page", hex30.url, hex30.title)],
  }),
  res("ax-mag-hexmag-s2-shorty-10", [hexShorty], {
    requires: [magwell(hexShorty)],
    specs: [{ label: "Capacity", value: "10 rounds" }],
  }),

  // triggers
  res("ax-tr-geissele-sd3g", [sd3g], {
    requires: [],
    listings: [lst("geissele", "manufacturer-page", sd3g.url, sd3g.title)],
  }),
  res("ax-tr-geissele-g2s", [g2s], {
    specs: [
      { label: "Type", value: "Two-stage, non-adjustable, about 4.5 lb" },
    ],
  }),
  res("ax-tr-larue-mbt-2s", [mbt2s], {
    listings: [lst("primary-arms", "product-page", mbt2s.url, mbt2s.title)],
  }),

  // bolt carrier groups
  ...(
    [
      ["ax-bcg-cryptic-mystic-black", crypBlack],
      ["ax-bcg-cryptic-mystic-silver", crypSilver],
      ["ax-bcg-cryptic-mystic-gold", crypGold],
      ["ax-bcg-cryptic-mystic-bronze", crypBronze],
      ["ax-bcg-cryptic-dragons-breath", crypDragon],
    ] as const
  ).map(([id, source]) =>
    res(id, [source], {
      specs: [
        { label: "Carrier", value: "Mil-spec 8620 steel" },
        { label: "Bolt", value: "Carpenter 158 steel, shot peened" },
      ],
      listings: [lst("primary-arms", "product-page", source.url, source.title)],
    })
  ),
  res("ax-bcg-sol-phosphate", [solBcg], {
    specs: [{ label: "Finish", value: "158 steel with manganese phosphate" }],
  }),

  // muzzle devices
  res("ax-mz-surefire-warcomp-556", [warcomp], {
    requires: [
      {
        standard: "thread.1/2x28",
        source: warcomp,
        note: "Listed 1/2x28 threads.",
      },
    ],
    listings: [lst("euro-optic", "product-page", warcomp.url, warcomp.title)],
  }),
  res("ax-mz-deadair-key-brake", [deadAirKey], {}),
  res("ax-mz-huxwrx-flow-556k", [huxwrx], {
    specs: [
      { label: "Material", value: "17-4 stainless steel" },
      { label: "Overall length", value: "5.5 in" },
      { label: "Diameter", value: "1.6 in" },
      { label: "Weight", value: "12.9 oz" },
    ],
    regulatory: ["nfa.suppressor"],
    listings: [
      lst("palmetto-state-armory", "product-page", huxwrx.url, huxwrx.title),
    ],
  }),

  // small parts
  res("ax-sf-radian-talon-ambi", [talon], {
    specs: [
      {
        label: "Throw",
        value: "90 degree or 45 degree short throw, set by rotating the shaft",
      },
    ],
    listings: [lst("brownells", "product-page", talon.url, talon.title)],
  }),
  res("ax-sf-radian-talon-gi", [talonGi], {}),
  res("ax-tg-magpul-moe-polymer", [magpulGuards], {
    msrpUsd: 9.95,
    msrpSource: magpulGuards,
  }),
  res("ax-tg-magpul-aluminum", [magpulGuards], {
    msrpUsd: 24.95,
    msrpSource: magpulGuards,
  }),
];
