import type { z } from "zod";
import type { Firearm } from "../../contracts";

const D = "2026-11-22";
const src = (
  url: string,
  publisher: string,
  title: string,
  kind: "manufacturer" | "retailer" = "manufacturer"
) => ({
  url,
  publisher,
  kind,
  title,
  retrievedAt: D,
});
const page = (
  retailerId: string,
  url: string,
  title: string,
  kind: "manufacturer-page" | "product-page" = "manufacturer-page"
) => ({
  retailerId,
  kind,
  url,
  title,
  foundBy: "firearms",
  checkedAt: D,
});
const AR_NONE = { optic: null, light: null, foregrip: null, sights: null };
const GAS = "Gas-operated semi-automatic";
const NATO = "5.56x45mm NATO";
const RIFLE = ["firearm.rifle", "firearm.semi-auto-rifle"] as const;
const BIG_MAG = ["magazine.over-10", "magazine.over-15"] as const;

/** Semi-automatic AR, AK and pistol-caliber carbines. Written by the `firearms` agent. */
export const FIREARMS_RIFLES_SEMI: z.input<typeof Firearm>[] = [
  /* ------------------------------- AR-15 ------------------------------- */
  (() => {
    const s = src(
      "https://shop.bravocompanymfg.com/bcm-recce-16-mcmr-carbine/",
      "Bravo Company MFG",
      "BCM RECCE-16 MCMR Carbine AR15"
    );
    return {
      id: "bcm-recce-16-mcmr",
      brand: "BCM",
      model: "RECCE-16 MCMR Carbine",
      family: "BCM RECCE-16",
      variant: "MCMR carbine",
      type: "rifle.ar",
      platform: "ar15",
      caliber: NATO,
      action: GAS,
      barrelLengthIn: 16,
      weightOz: 97.6,
      summary:
        "A 16 inch mid-length-gas carbine from Bravo Company, built around the company's MCMR handguard and a mil-spec style fire control group.",
      loadout: { barrel: "bbl-16", handguard: "hg-mlok-15", ...AR_NONE },
      finishes: {},
      interfaces: {},
      regulatory: [...RIFLE],
      sources: [s],
      listings: [page("bcm", s.url, s.title)],
      lastVerified: D,
    };
  })(),
  (() => {
    const s = src(
      "https://danieldefense.com/ddm4-v7.html",
      "Daniel Defense",
      "Daniel Defense, M4, Carbine, V7, 5.56"
    );
    return {
      id: "daniel-defense-ddm4-v7",
      brand: "Daniel Defense",
      model: "DDM4 V7",
      family: "Daniel Defense DDM4",
      generation: "V7",
      type: "rifle.ar",
      platform: "ar15",
      caliber: NATO,
      action: GAS,
      capacity: "32",
      barrelLengthIn: 16,
      weightOz: 99.2,
      summary:
        "A 16 inch cold-hammer-forged mid-length carbine with a free-float M-LOK handguard and an ambidextrous charging handle, shipped with a 32-round magazine where state law permits.",
      loadout: {
        barrel: "bbl-16",
        handguard: "hg-mlok-15",
        magazine: "mag-pmag30",
        ...AR_NONE,
      },
      finishes: {},
      interfaces: { handguard: [{ standard: "mlok", source: s }] },
      regulatory: [...RIFLE, ...BIG_MAG],
      sources: [s],
      listings: [page("daniel-defense", s.url, s.title)],
      lastVerified: D,
    };
  })(),
  (() => {
    const s = src(
      "https://www.smith-wesson.com/product/mp-15-sport-iii",
      "Smith & Wesson",
      "M&P15 Sport III"
    );
    return {
      id: "smith-wesson-mp15-sport-iii",
      brand: "Smith & Wesson",
      model: "M&P15 Sport III",
      family: "S&W M&P15",
      generation: "Sport III",
      type: "rifle.ar",
      platform: "ar15",
      caliber: NATO,
      action: GAS,
      capacity: "30",
      barrelLengthIn: 16,
      msrpUsd: 799,
      summary:
        "An entry-priced 16 inch AR-15 with a threaded barrel, a free-float M-LOK handguard and an optic-ready top, sold without sights.",
      loadout: {
        barrel: "bbl-16",
        handguard: "hg-mlok-15",
        magazine: "mag-pmag30",
        ...AR_NONE,
      },
      finishes: {},
      interfaces: { handguard: [{ standard: "mlok", source: s }] },
      regulatory: [
        ...RIFLE,
        ...BIG_MAG,
        "barrel.threaded",
        "stock.folding-or-telescoping",
      ],
      sources: [s],
      listings: [page("smith-wesson", s.url, s.title)],
      lastVerified: D,
    };
  })(),
  (() => {
    const s = src(
      "https://www.ruger.com/products/ar556MPR/specSheets/8514.html",
      "Ruger",
      "Ruger AR-556 MPR Autoloading Rifle Model 8514"
    );
    return {
      id: "ruger-ar-556-mpr",
      brand: "Ruger",
      model: "AR-556 MPR (8514)",
      family: "Ruger AR-556",
      variant: "MPR",
      type: "rifle.ar",
      platform: "ar15",
      caliber: NATO,
      action: GAS,
      capacity: "30",
      barrelLengthIn: 18,
      weightOz: 108.8,
      msrpUsd: 1129,
      summary:
        "Ruger's Multi-Purpose Rifle with an 18 inch barrel, a radial-port muzzle brake and an M-LOK handguard, aimed at range and precision use.",
      loadout: {
        barrel: "bbl-18",
        handguard: "hg-mlok-15",
        muzzle: "mz-brake",
        magazine: "mag-pmag30",
        ...AR_NONE,
      },
      finishes: {},
      interfaces: { handguard: [{ standard: "mlok", source: s }] },
      regulatory: [...RIFLE, ...BIG_MAG],
      sources: [s],
      listings: [page("ruger", s.url, s.title)],
      lastVerified: D,
    };
  })(),
  (() => {
    const s = src(
      "https://palmettostatearmory.com/psa-pa15-16-nitride-m4-carbine-556-nato-classic-ar15-rifle-black.html",
      "Palmetto State Armory",
      'PSA AR-15 Rifle Classic PA-15 5.56 16" Nitride M4 Carbine'
    );
    return {
      id: "psa-pa-15-16-nitride-m4-classic",
      brand: "Palmetto State Armory",
      model: 'PA-15 16" Nitride M4 Classic',
      family: "PSA PA-15",
      variant: "16-inch Nitride M4 Classic",
      type: "rifle.ar",
      platform: "ar15",
      caliber: NATO,
      action: GAS,
      barrelLengthIn: 16,
      summary:
        "A budget M4-style carbine from PSA with a 16 inch nitrided chrome-moly-vanadium barrel and a carbine-length gas system.",
      loadout: { barrel: "bbl-16", ...AR_NONE },
      finishes: {},
      interfaces: {},
      regulatory: [...RIFLE],
      sources: [s],
      listings: [page("palmetto-state-armory", s.url, s.title)],
      lastVerified: D,
    };
  })(),
  (() => {
    const s = src(
      "https://www.springfield-armory.com/ar-series/saint-victor-ar-15-rifles/saint-victor-556-ar-15-rifle-v2/",
      "Springfield Armory",
      "SAINT Victor 5.56 AR-15 Rifle - STV916556B-V2-B5"
    );
    return {
      id: "springfield-saint-victor-556",
      brand: "Springfield Armory",
      model: "SAINT Victor 5.56 (STV916556B-V2-B5)",
      family: "Springfield SAINT Victor",
      variant: "5.56",
      type: "rifle.ar",
      platform: "ar15",
      caliber: NATO,
      action: GAS,
      barrelLengthIn: 16,
      weightOz: 108,
      msrpUsd: 1249,
      summary:
        "A forged-receiver 16 inch AR-15 with a nitride-finished barrel and B5 Systems furniture on the current V2 version.",
      loadout: { barrel: "bbl-16", handguard: "hg-mlok-15", ...AR_NONE },
      finishes: {},
      interfaces: {},
      regulatory: [...RIFLE],
      sources: [s],
      listings: [page("springfield-armory", s.url, s.title)],
      lastVerified: D,
    };
  })(),
  (() => {
    const s = src(
      "https://www.sigsauer.com/sigm400-tread.html",
      "SIG Sauer",
      "M400 TREAD 1.0 5.56 NATO Rifle"
    );
    return {
      id: "sig-sauer-m400-tread",
      brand: "SIG Sauer",
      model: "M400 TREAD",
      family: "SIG M400",
      variant: "TREAD",
      type: "rifle.ar",
      platform: "ar15",
      caliber: NATO,
      action: GAS,
      capacity: "30",
      barrelLengthIn: 16,
      weightOz: 112,
      summary:
        "SIG's AR-15 sold under its TREAD brand, with a 16 inch stainless barrel and a 30-round polymer magazine.",
      loadout: { barrel: "bbl-16", ...AR_NONE },
      finishes: {},
      interfaces: {},
      regulatory: [...RIFLE, ...BIG_MAG],
      sources: [s],
      listings: [page("sig-sauer", s.url, s.title)],
      lastVerified: D,
    };
  })(),
  (() => {
    const s = src(
      "https://www.colt.com/detail-page/msr/?attribute_pa_variant=carbine-cr6920",
      "Colt",
      "MSR - Carbine CR6920"
    );
    return {
      id: "colt-m4-carbine-cr6920",
      brand: "Colt",
      model: "M4 Carbine (CR6920)",
      family: "Colt M4 Carbine",
      variant: "CR6920",
      type: "rifle.ar",
      platform: "ar15",
      caliber: NATO,
      action: GAS,
      capacity: "30",
      barrelLengthIn: 16.1,
      msrpUsd: 1099,
      summary:
        "Colt's commercial M4-pattern carbine with a chrome-lined 16.1 inch barrel, collapsible stock, birdcage flash hider and a removable carry handle.",
      loadout: {
        barrel: "bbl-16",
        stock: "st-m4",
        muzzle: "mz-a2",
        ...AR_NONE,
      },
      finishes: {},
      interfaces: {},
      regulatory: [...RIFLE, ...BIG_MAG, "stock.folding-or-telescoping"],
      sources: [s],
      listings: [page("colt", s.url, s.title)],
      lastVerified: D,
    };
  })(),
  (() => {
    const s = src(
      "https://iwi.us/firearms/zion-15/rifle-5-56-nato/",
      "IWI US",
      '16" Zion-15 Rifle - 5.56 NATO'
    );
    return {
      id: "iwi-zion-15-16",
      brand: "IWI",
      model: 'Zion-15 16" Rifle (Z15TAC16)',
      family: "IWI Zion-15",
      variant: "16-inch rifle",
      type: "rifle.ar",
      platform: "ar15",
      caliber: NATO,
      action: GAS,
      capacity: "30",
      barrelLengthIn: 16,
      weightOz: 110.4,
      msrpUsd: 999.99,
      summary:
        "IWI's US-made AR-15 with a 16 inch mid-length barrel, a 15 inch free-float M-LOK handguard and B5 Systems stock and grip.",
      loadout: {
        barrel: "bbl-16",
        handguard: "hg-mlok-15",
        magazine: "mag-pmag30",
        ...AR_NONE,
      },
      finishes: {},
      interfaces: { handguard: [{ standard: "mlok", source: s }] },
      regulatory: [...RIFLE, ...BIG_MAG, "stock.folding-or-telescoping"],
      sources: [s],
      listings: [page("iwi", s.url, s.title)],
      lastVerified: D,
    };
  })(),
  (() => {
    const s = src(
      "https://fnamerica.com/products/rifles/fn-15-tac3/",
      "FN America",
      "FN 15 TAC3"
    );
    return {
      id: "fn-15-tac3",
      brand: "FN",
      model: "FN 15 TAC3",
      family: "FN 15",
      variant: "TAC3",
      type: "rifle.ar",
      platform: "ar15",
      caliber: NATO,
      action: GAS,
      barrelLengthIn: 16,
      weightOz: 112,
      summary:
        "A 16 inch FN 15 carbine from FN America's current rifle line, with an adjustable-length stock.",
      loadout: { barrel: "bbl-16", ...AR_NONE },
      finishes: {},
      interfaces: {},
      regulatory: [...RIFLE, "stock.folding-or-telescoping"],
      sources: [s],
      listings: [page("fn-america", s.url, s.title)],
      lastVerified: D,
    };
  })(),
  (() => {
    const s = src(
      "https://geissele.com/super-duty-mod1-rifle-16-5-56mm-black.html",
      "Geissele Automatics",
      'Super Duty MOD1 Rifle, 16", 5.56MM - Black'
    );
    return {
      id: "geissele-super-duty-mod1-16",
      brand: "Geissele",
      model: 'Super Duty MOD1 16"',
      family: "Geissele Super Duty",
      generation: "MOD1",
      variant: "16-inch",
      type: "rifle.ar",
      platform: "ar15",
      caliber: NATO,
      action: GAS,
      barrelLengthIn: 16,
      weightOz: 112,
      msrpUsd: 2125,
      summary:
        "A premium 16 inch duty rifle with a cold-hammer-forged chrome-lined barrel, a low-profile gas block and Geissele's SSA-E X trigger.",
      loadout: { barrel: "bbl-16", ...AR_NONE },
      finishes: {},
      interfaces: {},
      regulatory: [...RIFLE],
      sources: [s],
      listings: [page("geissele", s.url, s.title)],
      lastVerified: D,
    };
  })(),

  /* -------------------------------- AK --------------------------------- */
  (() => {
    const s = src(
      "https://palmettostatearmory.com/psak-47-gf3-forged-classic-red-wood-rifle-5165450297.html",
      "Palmetto State Armory",
      "PSAK-47 GF3 Forged Classic Rifle, Redwood"
    );
    return {
      id: "psa-psak-47-gf3-classic",
      brand: "Palmetto State Armory",
      model: "PSAK-47 GF3 Forged Classic (Redwood)",
      family: "PSA PSAK-47",
      variant: "GF3 Forged Classic, Redwood",
      type: "rifle.ak",
      platform: "ak",
      caliber: "7.62x39mm",
      action: GAS,
      capacity: "30",
      summary:
        "A US-built AK with a forged front trunnion, bolt and carrier, a nitrided 1:9.5 barrel and traditional wood furniture.",
      loadout: {},
      finishes: {},
      interfaces: {},
      regulatory: [...RIFLE, ...BIG_MAG],
      sources: [s],
      listings: [
        { ...page("palmetto-state-armory", s.url, s.title), priceUsd: 869.99 },
      ],
      lastVerified: D,
    };
  })(),
  (() => {
    const s = src(
      "https://www.centuryarms.com/wasr.html",
      "Century Arms",
      "WASR-10 Romanian AK Rifle"
    );
    return {
      id: "century-arms-wasr-10",
      brand: "Century Arms",
      model: "WASR-10",
      family: "Century Arms WASR-10",
      type: "rifle.ak",
      platform: "ak",
      caliber: "7.62x39mm",
      action: GAS,
      capacity: "30",
      barrelLengthIn: 16.25,
      weightOz: 120,
      msrpUsd: 1069.99,
      summary:
        "A Romanian-made AKM-pattern rifle imported by Century Arms, with a side optic mount and a 30-round magazine.",
      loadout: {},
      finishes: {},
      interfaces: { optic: [{ standard: "ak.side-rail", source: s }] },
      regulatory: [...RIFLE, ...BIG_MAG],
      sources: [s],
      listings: [page("century-arms", s.url, s.title)],
      lastVerified: D,
    };
  })(),
  (() => {
    const s = src(
      "https://zastavaarmsusa.com/product/zpapm70-zr7762csb-semi-automatic-sporting-rifle/",
      "Zastava Arms USA",
      "ZPAPM70 ZR7762CSB Semi-automatic Sporting Rifle"
    );
    return {
      id: "zastava-zpap-m70",
      brand: "Zastava Arms",
      model: "ZPAP M70",
      family: "Zastava ZPAP M70",
      type: "rifle.ak",
      platform: "ak",
      caliber: "7.62x39mm",
      action: GAS,
      capacity: "30",
      barrelLengthIn: 16.3,
      weightOz: 126.4,
      summary:
        "A Serbian AK-pattern rifle with a 1.5 mm stamped receiver, bulged trunnion and cold-hammer-forged chrome-lined barrel.",
      loadout: {},
      finishes: {},
      interfaces: {},
      regulatory: [...RIFLE, ...BIG_MAG],
      sources: [s],
      listings: [page("zastava-arms", s.url, s.title)],
      lastVerified: D,
    };
  })(),
  (() => {
    const s = src(
      "https://www.rainierarms.com/kalashnikov-usa-kr-103-7-62x39-ak-rifle-16-33-side-folding/",
      "Rainier Arms",
      'Kalashnikov USA KR-103 7.62x39 AK Rifle - 16.33" (Side Folding)',
      "retailer"
    );
    return {
      id: "kalashnikov-usa-kr-103",
      brand: "Kalashnikov USA",
      model: "KR-103",
      family: "Kalashnikov USA KR-103",
      type: "rifle.ak",
      platform: "ak",
      caliber: "7.62x39mm",
      action: GAS,
      capacity: "30",
      barrelLengthIn: 16.33,
      summary:
        "A US-made AK-103-pattern rifle with a forged trunnion, chrome-lined 16.33 inch barrel and a side optic rail.",
      loadout: {},
      finishes: {},
      interfaces: { optic: [{ standard: "ak.side-rail", source: s }] },
      regulatory: [...RIFLE, ...BIG_MAG],
      sources: [s],
      listings: [page("rainier-arms", s.url, s.title, "product-page")],
      lastVerified: D,
    };
  })(),
  (() => {
    const s = src(
      "https://www.arsenalinc.com/usa/product/sam7r-62/",
      "Arsenal Inc",
      "SAM7R 7.62x39mm Semi-Auto Rifle Muzzle Brake and Enhanced FCG"
    );
    return {
      id: "arsenal-sam7r",
      brand: "Arsenal",
      model: "SAM7R (SAM7R-62)",
      family: "Arsenal SAM7",
      variant: "SAM7R",
      type: "rifle.ak",
      platform: "ak",
      caliber: "7.62x39mm",
      action: GAS,
      barrelLengthIn: 16.3,
      msrpUsd: 1929.99,
      summary:
        "A Bulgarian-made AK with a milled receiver and a chrome-lined hammer-forged 16.3 inch barrel, here with a muzzle brake and enhanced fire control group.",
      loadout: {},
      finishes: {},
      interfaces: {},
      regulatory: [...RIFLE],
      sources: [s],
      listings: [page("arsenal", s.url, s.title)],
      lastVerified: D,
    };
  })(),
  (() => {
    const s = src(
      "https://rileydefense.com/product/model-rak-47-p-black-polymer/",
      "Riley Defense",
      "RAK47-P"
    );
    return {
      id: "riley-defense-rak-47-p",
      brand: "Riley Defense",
      model: "RAK-47 (RAK47-P)",
      family: "Riley Defense RAK-47",
      variant: "P",
      type: "rifle.ak",
      platform: "ak",
      caliber: "7.62x39mm",
      action: GAS,
      capacity: "30",
      barrelLengthIn: 16.25,
      msrpUsd: 869,
      summary:
        "A budget AK with a forged trunnion and 16.25 inch barrel, finished in black polymer furniture.",
      loadout: {},
      finishes: {},
      interfaces: {},
      regulatory: [...RIFLE, ...BIG_MAG],
      sources: [s],
      listings: [page("riley-defense", s.url, s.title)],
      lastVerified: D,
    };
  })(),

  /* ------------------------------- PCC --------------------------------- */
  (() => {
    const s = src(
      "https://ruger.com/products/pcCarbine/specSheets/19102.html",
      "Ruger",
      "Ruger PC Carbine Autoloading Rifle Model 19102"
    );
    return {
      id: "ruger-pc-carbine-19102",
      brand: "Ruger",
      model: "PC Carbine (19102)",
      family: "Ruger PC Carbine",
      type: "rifle.pcc",
      platform: "pcc",
      caliber: "9mm Luger",
      action: "Blowback-operated semi-automatic",
      capacity: "10",
      barrelLengthIn: 16.12,
      msrpUsd: 799,
      summary:
        "Ruger's takedown 9mm carbine with a hard-coat anodized aluminum receiver, shown here in the 10-round configuration.",
      loadout: {},
      finishes: {},
      interfaces: {},
      regulatory: [...RIFLE],
      sources: [s],
      listings: [page("ruger", s.url, s.title)],
      lastVerified: D,
    };
  })(),
  (() => {
    const s = src(
      "https://cz-usa.com/product/scorpion-3-carbine/",
      "CZ-USA",
      "CZ Scorpion 3+ Carbine"
    );
    return {
      id: "cz-scorpion-3-plus-carbine",
      brand: "CZ",
      model: "Scorpion 3+ Carbine",
      family: "CZ Scorpion 3+",
      variant: "Carbine",
      type: "rifle.pcc",
      platform: "pcc",
      caliber: "9mm Luger",
      action: "Blowback-operated semi-automatic",
      barrelLengthIn: 16.3,
      weightOz: 109.6,
      summary:
        "A polymer-framed 9mm carbine with a threaded 16.3 inch barrel and a three-position folding stock.",
      loadout: {},
      finishes: {},
      interfaces: { muzzle: [{ standard: "thread.1/2x28", source: s }] },
      regulatory: [...RIFLE, "barrel.threaded", "stock.folding-or-telescoping"],
      sources: [s],
      listings: [page("cz", s.url, s.title)],
      lastVerified: D,
    };
  })(),
  (() => {
    const s = src(
      "https://www.sigsauer.com/press-releases/sig-sauer-releases-enhanced-mpx-pistol-caliber-carbine-pcc-with-upgraded-features/",
      "SIG Sauer",
      "SIG SAUER Releases Enhanced MPX Pistol Caliber Carbine (PCC) with Upgraded Features"
    );
    return {
      id: "sig-sauer-mpx-pcc",
      brand: "SIG Sauer",
      model: "MPX PCC",
      family: "SIG MPX",
      variant: "PCC",
      type: "rifle.pcc",
      platform: "pcc",
      caliber: "9mm Luger",
      action: "Gas-operated semi-automatic",
      capacity: "30",
      barrelLengthIn: 16,
      weightOz: 105.6,
      summary:
        "SIG's AR-style 9mm carbine with a Timney trigger, slim M-LOK handguard, telescoping stock and compensator.",
      loadout: {},
      finishes: {},
      interfaces: { handguard: [{ standard: "mlok", source: s }] },
      regulatory: [...RIFLE, ...BIG_MAG, "stock.folding-or-telescoping"],
      sources: [s],
      listings: [page("sig-sauer", s.url, s.title)],
      lastVerified: D,
    };
  })(),
  (() => {
    const s = src(
      "https://www.keltecweapons.com/firearm/rifles/sub2000-series/",
      "KelTec",
      "Sub2000"
    );
    return {
      id: "keltec-sub2000-gen3",
      brand: "KelTec",
      model: "SUB2000 Gen 3",
      family: "Kel-Tec SUB2000",
      generation: "Gen3",
      type: "rifle.pcc",
      platform: "pcc",
      caliber: "9mm Luger",
      action: "Blowback-operated semi-automatic",
      capacity: "15",
      barrelLengthIn: 16.1,
      summary:
        "A folding 9mm carbine that takes common pistol magazines and folds to about 16 inches.",
      loadout: {},
      finishes: {},
      interfaces: {},
      regulatory: [...RIFLE, "magazine.over-10"],
      sources: [s],
      listings: [page("keltec", s.url, s.title)],
      lastVerified: D,
    };
  })(),
  (() => {
    const s = src(
      "https://www.henryusa.com/firearm/h27-homesteader-carbine/",
      "Henry Repeating Arms",
      "H27 Homesteader Carbine"
    );
    return {
      id: "henry-homesteader-9mm",
      brand: "Henry",
      model: "Homesteader 9mm (H27)",
      family: "Henry Homesteader",
      variant: "9mm",
      type: "rifle.pcc",
      platform: "pcc",
      caliber: "9mm Luger",
      action: "Blowback-operated semi-automatic",
      capacity: "10",
      barrelLengthIn: 16.37,
      weightOz: 105.6,
      msrpUsd: 928,
      summary:
        "Henry's first pistol-caliber carbine, a straight-blowback 9mm with a threaded barrel and a recoil-reducing mass in the forearm.",
      loadout: {},
      finishes: {},
      interfaces: { muzzle: [{ standard: "thread.1/2x28", source: s }] },
      regulatory: [...RIFLE, "barrel.threaded"],
      sources: [s],
      listings: [page("henry", s.url, s.title)],
      lastVerified: D,
    };
  })(),
  (() => {
    const s = src(
      "https://www.springfield-armory.com/ar-series/saint-victor-ar-15-rifles/saint-victor-9mm-carbine/",
      "Springfield Armory",
      "SAINT Victor 9mm Carbine - STV91609B"
    );
    return {
      id: "springfield-saint-victor-9mm",
      brand: "Springfield Armory",
      model: "SAINT Victor 9mm Carbine (STV91609B)",
      family: "Springfield SAINT Victor",
      variant: "9mm carbine",
      type: "rifle.pcc",
      platform: "pcc",
      caliber: "9mm Luger",
      action: "Direct-blowback semi-automatic",
      capacity: "32",
      barrelLengthIn: 16,
      weightOz: 111,
      msrpUsd: 1327,
      summary:
        "An AR-style 9mm carbine with a dedicated 9mm lower that feeds from Colt-pattern steel magazines.",
      loadout: {},
      finishes: {},
      interfaces: {},
      regulatory: [...RIFLE, ...BIG_MAG],
      sources: [s],
      listings: [page("springfield-armory", s.url, s.title)],
      lastVerified: D,
    };
  })(),
];
