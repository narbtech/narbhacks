import { accessory } from "../geometry/accessories";
import * as ar from "../geometry/ar15";
import { type MatKey, memo, type PartGeo, type Vec3 } from "../geometry/kit";
import type {
  Assembly,
  Build,
  BuildNote,
  PartInstance,
  PlatformDef,
  Product,
  SlotDef,
} from "../types";
import { slotAnchors } from "./anchors";
import {
  BIPODS,
  FOREGRIPS,
  IRON_SIGHTS,
  LASERS,
  MAGNIFIERS,
  RIFLE_LIGHTS,
  RIFLE_OPTICS,
  tag,
} from "./shared";

/* ------------------------------------------------------------------ */
/* catalog                                                             */
/* ------------------------------------------------------------------ */

/** Gas port x for each gas system length (pistol 4", carbine 7", mid 9", intermediate 10", rifle 12"). */
const GAS_X = {
  pistol: 113,
  carbine: 190,
  mid: 240,
  intermediate: 266,
  rifle: 318,
} as const;
type Gas = keyof typeof GAS_X;
const GAS_NAME: Record<Gas, string> = {
  pistol: "pistol-length",
  carbine: "carbine-length",
  mid: "mid-length",
  intermediate: "intermediate-length",
  rifle: "rifle-length",
};

const SBR: Product["regulatory"] = ["nfa.short-barrel", "barrel.threaded"];
const THREADED: Product["regulatory"] = ["barrel.threaded"];

const barrels: Product[] = tag(
  [
    {
      id: "bbl-105",
      regulatory: SBR,
      brand: "Ballistic Advantage",
      name: '10.5" Modern Series',
      price: 125,
      blurb:
        "Short, handy barrel for close quarters. Under 16 inches, so the legal category of the build changes.",
      specs: [
        ["Length", '10.5"'],
        ["Gas system", "Carbine"],
        ["Twist", "1:7"],
        ["Finish", "QPQ nitride"],
      ],
      tags: ["short"],
      p: { len: 10.5, lengthIn: 10.5, gas: "carbine", mat: "steel" },
    },
    {
      id: "bbl-145",
      regulatory: SBR,
      brand: "BCM",
      name: '14.5" Mid-length BFH',
      price: 330,
      blurb: "M4-length barrel with a softer-shooting mid-length gas system.",
      specs: [
        ["Length", '14.5"'],
        ["Gas system", "Mid-length"],
        ["Twist", "1:7"],
        ["Finish", "Manganese phosphate"],
      ],
      tags: ["pinweld"],
      p: { len: 14.5, lengthIn: 14.5, gas: "mid", mat: "steel" },
    },
    {
      id: "bbl-16",
      regulatory: THREADED,
      brand: "Ballistic Advantage",
      name: '16" Modern Series',
      price: 140,
      blurb:
        "The do-everything length: no paperwork, full velocity, mid-length gas.",
      specs: [
        ["Length", '16"'],
        ["Gas system", "Mid-length"],
        ["Twist", "1:7"],
        ["Finish", "QPQ nitride"],
      ],
      p: { len: 16, lengthIn: 16, gas: "mid", mat: "steel" },
    },
    {
      id: "bbl-18",
      regulatory: THREADED,
      brand: "Criterion",
      name: '18" Hybrid SPR',
      price: 335,
      blurb:
        "Stainless match barrel with rifle-length gas for a precision build.",
      specs: [
        ["Length", '18"'],
        ["Gas system", "Rifle"],
        ["Twist", "1:8"],
        ["Finish", "Bead-blasted stainless"],
      ],
      p: {
        len: 18,
        lengthIn: 18,
        gas: "rifle",
        mat: "stainless",
        profile: "heavy",
      },
    },
    {
      id: "bbl-20",
      regulatory: THREADED,
      brand: "FN",
      name: '20" Government profile',
      price: 300,
      blurb: "Full rifle length, hammer forged and chrome lined.",
      specs: [
        ["Length", '20"'],
        ["Gas system", "Rifle"],
        ["Twist", "1:7"],
        ["Finish", "Manganese phosphate"],
      ],
      p: { len: 20, lengthIn: 20, gas: "rifle", mat: "steel", profile: "gov" },
    },
    {
      id: "ax-bbl-faxon-300blk-7-5-gunner",
      regulatory: SBR,
      brand: "Faxon Firearms",
      name: 'Faxon Duty Series 7.5" Gunner .300 BLK barrel',
      price: 160,
      blurb:
        "Stubby .300 Blackout barrel with pistol-length gas, made to run quietly behind a can.",
      tags: ["short"],
      p: {
        len: 7.5,
        lengthIn: 7.5,
        gas: "pistol",
        mat: "steel",
        profile: "gunner",
        cal: "300blk",
      },
    },
    {
      id: "ax-bbl-faxon-300blk-10-5-gunner",
      regulatory: SBR,
      brand: "Faxon Firearms",
      name: 'Faxon Duty Series 10.5" Gunner .300 BLK barrel',
      price: 165,
      blurb:
        "Short .300 Blackout barrel in Faxon's lightweight Gunner contour.",
      tags: ["short"],
      p: {
        len: 10.5,
        lengthIn: 10.5,
        gas: "pistol",
        mat: "steel",
        profile: "gunner",
        cal: "300blk",
      },
    },
    {
      id: "ax-bbl-faxon-300blk-16-gunner",
      regulatory: THREADED,
      brand: "Faxon Firearms",
      name: 'Faxon Duty Series 16" Gunner .300 BLK barrel',
      price: 180,
      blurb:
        "Rifle-length .300 Blackout barrel that needs no paperwork, in the slim Gunner contour.",
      p: {
        len: 16,
        lengthIn: 16,
        gas: "carbine",
        mat: "steel",
        profile: "gunner",
        cal: "300blk",
      },
    },
    {
      id: "ax-bbl-proof-14-5-223w-cf",
      regulatory: SBR,
      brand: "PROOF Research",
      name: 'PROOF Research 14.5" .223 Wylde carbon fiber barrel, mid-length',
      price: 900,
      blurb:
        "Carbon-wrapped barrel: the stiffness of a heavy contour at about the weight of a pencil one.",
      tags: ["pinweld"],
      p: {
        len: 14.5,
        lengthIn: 14.5,
        gas: "mid",
        mat: "steel",
        profile: "carbon",
      },
    },
    {
      id: "ax-bbl-proof-16-223w-cf",
      regulatory: THREADED,
      brand: "PROOF Research",
      name: 'PROOF Research 16" .223 Wylde carbon fiber barrel, intermediate',
      price: 900,
      blurb:
        "Light, stiff carbon-wrapped 16 inch barrel with a smooth intermediate gas system.",
      p: {
        len: 16,
        lengthIn: 16,
        gas: "intermediate",
        mat: "steel",
        profile: "carbon",
      },
    },
    {
      id: "ax-bbl-proof-20-223w-cf",
      regulatory: THREADED,
      brand: "PROOF Research",
      name: 'PROOF Research PR15 20" .223 Wylde carbon fiber barrel, rifle length',
      price: 950,
      blurb:
        "Full-length carbon barrel for a light precision rifle that stays accurate as it heats up.",
      p: {
        len: 20,
        lengthIn: 20,
        gas: "rifle",
        mat: "steel",
        profile: "carbon",
      },
    },
    {
      id: "ax-bbl-proof-16-300blk-cf",
      regulatory: THREADED,
      brand: "PROOF Research",
      name: 'PROOF Research 16" .300 BLK carbon fiber barrel',
      price: 900,
      blurb:
        "Carbon-wrapped .300 Blackout barrel at the length that needs no paperwork.",
      p: {
        len: 16,
        lengthIn: 16,
        gas: "carbine",
        mat: "steel",
        profile: "carbon",
        cal: "300blk",
      },
    },
    {
      id: "ax-bbl-proof-12-5-300blk-cf",
      regulatory: SBR,
      brand: "PROOF Research",
      name: 'PROOF Research 12.5" .300 BLK carbon fiber pistol barrel',
      price: 900,
      blurb:
        "Short carbon .300 Blackout barrel for compact, suppressor-friendly builds.",
      tags: ["short"],
      p: {
        len: 12.5,
        lengthIn: 12.5,
        gas: "pistol",
        mat: "steel",
        profile: "carbon",
        cal: "300blk",
      },
    },
    {
      id: "af-bbl-75",
      regulatory: SBR,
      brand: "Factory",
      name: '7.5" pistol-length 5.56 barrel',
      price: 130,
      blurb:
        "The shortest common 5.56 barrel, as fitted to AR pistols and compact SBRs.",
      tags: ["short"],
      p: { len: 7.5, lengthIn: 7.5, gas: "pistol", mat: "steel" },
    },
    {
      id: "af-bbl-103",
      regulatory: SBR,
      brand: "Factory",
      name: '10.3" carbine-length barrel, government profile',
      price: 220,
      blurb:
        "The MK18 length: as short as a carbine gas system will reliably go.",
      tags: ["short"],
      p: {
        len: 10.3,
        lengthIn: 10.3,
        gas: "carbine",
        mat: "steel",
        profile: "gov",
      },
    },
    {
      id: "af-bbl-115",
      regulatory: SBR,
      brand: "Factory",
      name: '11.5" carbine-length barrel',
      price: 180,
      blurb:
        "A popular compromise between the 10.5 and 14.5 inch lengths, with more velocity than the former.",
      tags: ["short"],
      p: { len: 11.5, lengthIn: 11.5, gas: "carbine", mat: "steel" },
    },
    {
      id: "af-bbl-125",
      regulatory: SBR,
      brand: "Factory",
      name: '12.5" carbine-length barrel',
      price: 180,
      blurb: "Short-barrel length that keeps most of a carbine's velocity.",
      tags: ["short"],
      p: { len: 12.5, lengthIn: 12.5, gas: "carbine", mat: "steel" },
    },
    {
      id: "af-bbl-137",
      regulatory: SBR,
      brand: "Factory",
      name: '13.7" mid-length barrel',
      price: 220,
      blurb:
        "Sold to have its muzzle device pinned and welded on, which brings it legally to 16 inches.",
      tags: ["pinweld"],
      p: { len: 13.7, lengthIn: 13.7, gas: "mid", mat: "steel" },
    },
    {
      id: "af-bbl-145-gov",
      regulatory: SBR,
      brand: "Factory",
      name: '14.5" M4 barrel, government profile',
      price: 200,
      blurb:
        "The military carbine barrel, with its step-down for an under-barrel launcher.",
      tags: ["pinweld"],
      p: {
        len: 14.5,
        lengthIn: 14.5,
        gas: "carbine",
        mat: "steel",
        profile: "gov",
      },
    },
    {
      id: "af-bbl-16-gov",
      regulatory: THREADED,
      brand: "Factory",
      name: '16" carbine-length barrel, government profile',
      price: 150,
      blurb:
        "What most entry-level rifles ship with: carbine gas and the familiar M4 contour.",
      p: {
        len: 16,
        lengthIn: 16,
        gas: "carbine",
        mat: "steel",
        profile: "gov",
      },
    },
    {
      id: "af-bbl-16-pencil",
      regulatory: THREADED,
      brand: "Factory",
      name: '16" pencil-profile barrel',
      price: 160,
      blurb:
        "Thin, light contour that makes the rifle point fast and carry easily.",
      p: {
        len: 16,
        lengthIn: 16,
        gas: "mid",
        mat: "steel",
        profile: "pencil",
      },
    },
    {
      id: "af-bbl-20-heavy",
      regulatory: THREADED,
      brand: "Factory",
      name: '20" heavy (HBAR) barrel',
      price: 220,
      blurb:
        "Thick, full-length barrel that stays accurate through long strings of fire.",
      p: {
        len: 20,
        lengthIn: 20,
        gas: "rifle",
        mat: "stainless",
        profile: "heavy",
      },
    },
  ],
  { category: "barrel", requires: ["ar15.upper"] }
);

const handguards: Product[] = tag(
  [
    {
      id: "hg-mlok-9",
      brand: "Midwest Industries",
      name: 'Combat Rail M-LOK 9.25"',
      price: 150,
      blurb: "Slim free-float rail for short barrels.",
      specs: [
        ["Length", '9.25"'],
        ["Mounting", "M-LOK"],
        ["Top rail", "Full length"],
      ],
      p: { style: "mlok", len: 9.25, r: 19.5 },
    },
    {
      id: "hg-mlok-13",
      brand: "Midwest Industries",
      name: 'Combat Rail M-LOK 13.4"',
      price: 170,
      blurb: "Mid-length free-float rail, pairs with 14.5 inch barrels and up.",
      specs: [
        ["Length", '13.375"'],
        ["Mounting", "M-LOK"],
        ["Top rail", "Full length"],
      ],
      p: { style: "mlok", len: 13.4, r: 19.5 },
    },
    {
      id: "hg-mlok-15",
      brand: "Midwest Industries",
      name: 'Combat Rail M-LOK 15"',
      price: 180,
      blurb: "Full-length free-float rail with M-LOK on seven sides.",
      specs: [
        ["Length", '15"'],
        ["Mounting", "M-LOK"],
        ["Top rail", "Full length"],
      ],
      p: { style: "mlok", len: 15, r: 19.5 },
    },
    {
      id: "hg-quad-9",
      brand: "Daniel Defense",
      name: 'RIS II 9.5" quad rail',
      price: 520,
      blurb: "Bomb-proof quad Picatinny rail, the MK18 look.",
      specs: [
        ["Length", '9.55"'],
        ["Mounting", "Picatinny x4"],
      ],
      p: { style: "quad", len: 9.5 },
    },
    {
      id: "hg-quad-12",
      brand: "Daniel Defense",
      name: 'RIS II 12.25" quad rail',
      price: 540,
      blurb: "Longer quad rail with room for every accessory at once.",
      specs: [
        ["Length", '12.25"'],
        ["Mounting", "Picatinny x4"],
      ],
      p: { style: "quad", len: 12.25 },
    },
    ...(
      [
        ["9-3", 9.3],
        ["10-5", 10.5],
        ["13-5", 13.5],
        ["15", 15],
      ] as const
    ).map(
      ([key, len]): Product => ({
        id: `ax-hg-geissele-mk16-${key}`,
        brand: "Geissele Automatics",
        name: `Geissele Super Modular Rail MK16 M-LOK ${len}"`,
        price: 300,
        blurb:
          "Slim, rounded free-float rail with M-LOK slots and a full-length top rail.",
        p: { style: "round12", len, r: 20 },
      })
    ),
    ...(
      [
        ["9-3", 9.3],
        ["10-5", 10.5],
      ] as const
    ).map(
      ([key, len]): Product => ({
        id: `ax-hg-geissele-mk8-${key}`,
        brand: "Geissele Automatics",
        name: `Geissele Super Modular Rail MK8 M-LOK ${len}"`,
        price: 280,
        blurb:
          "Rounder, roomier rail than the MK16, with space for a larger gas block inside.",
        p: { style: "round16", len, r: 21.5 },
      })
    ),
    ...(
      [
        ["9-5", 9.5],
        ["10-5", 10.5],
        ["12-5", 12.5],
      ] as const
    ).map(
      ([key, len]): Product => ({
        id: `ax-hg-dd-ris3-${key}`,
        brand: "Daniel Defense",
        name: `Daniel Defense RIS III ${len}"`,
        price: 330,
        blurb:
          "Squared-off M-LOK rail with a continuous top rail and a heavier nose ring.",
        p: { style: "ris3", len, r: 21 },
      })
    ),
    {
      id: "ax-hg-aero-atlas-s-one-12-5",
      brand: "Aero Precision",
      name: 'Aero Precision ATLAS S-ONE M-LOK 12.5"',
      price: 200,
      blurb: "Light, near-round M-LOK handguard for everyday carbines.",
      p: { style: "round16", len: 12.5, r: 20.2 },
    },
    {
      id: "ax-hg-aero-atlas-s-one-15",
      brand: "Aero Precision",
      name: 'Aero Precision ATLAS S-ONE M-LOK 15"',
      price: 210,
      blurb: "The S-ONE at full length, out to the front of a 16 inch barrel.",
      p: { style: "round16", len: 15, r: 20.2 },
    },
    {
      id: "ax-hg-aero-atlas-r-one-15",
      brand: "Aero Precision",
      name: 'Aero Precision ATLAS R-ONE M-LOK 15"',
      price: 230,
      blurb:
        "Hybrid rail: M-LOK slots plus short Picatinny sections up front on the upper diagonals.",
      p: { style: "hybrid", len: 15, r: 20.5 },
    },
    {
      id: "ax-hg-mi-night-fighter-mlok",
      brand: "Midwest Industries",
      name: "Midwest Industries Night Fighter M-LOK handguard",
      price: 190,
      blurb:
        "Lightweight M-LOK handguard offered in several lengths; shown at 12 inches.",
      p: { style: "oct", len: 12, r: 20.5 },
    },
    {
      id: "af-hg-mlok-7",
      brand: "Factory",
      name: '7" M-LOK free-float handguard',
      price: 140,
      blurb: "Short free-float rail for 7.5 inch pistol and SBR builds.",
      p: { style: "oct", len: 7, r: 19.5 },
    },
    {
      id: "af-hg-m4",
      brand: "Factory",
      name: "M4 two-piece carbine handguard",
      price: 40,
      blurb:
        "The classic vented polymer handguard with heat shields, held by the delta ring and an A2 front sight base.",
      p: { style: "a2", kind: "m4", gas: "carbine", len: 6.8 },
    },
    {
      id: "af-hg-m4-rifle",
      brand: "Factory",
      name: "Rifle-length two-piece handguard",
      price: 45,
      blurb:
        "Full-length vented handguard for a 20 inch rifle with an A2 front sight base.",
      p: { style: "a2", kind: "m4", gas: "rifle", len: 11.85 },
    },
    {
      id: "af-hg-moe-carbine",
      brand: "Magpul",
      name: "MOE M-LOK Hand Guard, Carbine-Length",
      price: 35,
      blurb:
        "Drop-in polymer handguard with M-LOK slots, for rifles that keep their front sight base.",
      p: { style: "a2", kind: "moe", gas: "carbine", len: 6.8 },
    },
    {
      id: "af-hg-moe-mid",
      brand: "Magpul",
      name: "MOE M-LOK Hand Guard, Mid-Length",
      price: 35,
      blurb: "The same drop-in MOE handguard, sized for mid-length gas.",
      p: { style: "a2", kind: "moe", gas: "mid", len: 8.8 },
    },
  ],
  { category: "handguard", requires: ["ar15.upper"] }
);

const muzzles: Product[] = tag(
  [
    {
      id: "mz-a2",
      brand: "Mil-spec",
      name: "A2 flash hider",
      price: 10,
      blurb:
        "The standard birdcage. Closed bottom keeps dust down when shooting prone.",
      p: { style: "a2" },
    },
    {
      id: "mz-prong",
      brand: "SureFire",
      name: "SF3P three-prong flash hider",
      price: 150,
      blurb:
        "Open-prong design that all but removes muzzle flash; doubles as a suppressor mount.",
      p: { style: "prong" },
    },
    {
      id: "mz-brake",
      brand: "Precision Armament",
      name: "M4-72 Severe-Duty brake",
      price: 90,
      blurb:
        "Side-port brake that cuts recoil hard, at the cost of blast to either side.",
      p: { style: "brake" },
    },
    {
      id: "mz-can",
      category: "muzzle.suppressor",
      regulatory: ["nfa.suppressor"],
      brand: "SureFire",
      name: "SOCOM556-RC2 suppressor",
      price: 1100,
      blurb: "Duty-grade 5.56 suppressor.",
      specs: [
        ["Length", '6.4"'],
        ["Diameter", '1.5"'],
      ],
      tags: ["nfa", "556only"],
      p: { style: "suppressor" },
    },
    {
      id: "ax-mz-surefire-warcomp-556",
      brand: "SureFire",
      name: "SureFire WARCOMP 5.56 flash hider, 1/2x28",
      price: 200,
      blurb:
        "Three-prong flash hider with a ported compensator body that also mounts SureFire cans.",
      p: { style: "warcomp" },
    },
    {
      id: "ax-mz-deadair-key-brake",
      brand: "Dead Air Armament",
      name: "Dead Air Armament Key Brake",
      price: 140,
      blurb:
        "Side-port brake with a ratchet ring that locks a Dead Air suppressor on.",
      p: { style: "keybrake" },
    },
    {
      id: "af-mz-bcm-comp",
      brand: "BCM",
      name: "Gunfighter Compensator Mod 0",
      price: 90,
      blurb:
        "Compact comp that vents upward to keep the muzzle flat between shots.",
      p: { style: "procomp" },
    },
    {
      id: "af-mz-vg6-gamma",
      brand: "VG6 Precision",
      name: "Gamma 556 muzzle brake",
      price: 90,
      blurb:
        "Wide-port brake with a blast-deflecting front cone; stout recoil reduction.",
      p: { style: "gamma" },
    },
    {
      id: "ax-mz-huxwrx-flow-556k",
      category: "muzzle.suppressor",
      regulatory: ["nfa.suppressor"],
      brand: "HUXWRX",
      name: "HUXWRX Flow 556K suppressor",
      price: 1250,
      blurb:
        "Short flow-through suppressor that keeps gas out of the shooter's face.",
      tags: ["nfa", "556only"],
      p: { style: "flow" },
    },
    {
      id: "af-mz-saker-556",
      category: "muzzle.suppressor",
      regulatory: ["nfa.suppressor"],
      brand: "SilencerCo",
      name: "Saker ASR 556",
      price: 900,
      blurb:
        "Long, quiet 5.56 suppressor on SilencerCo's quick-attach ASR mount.",
      tags: ["nfa", "556only"],
      p: { style: "saker" },
    },
    {
      id: "af-mz-omega-36m",
      category: "muzzle.suppressor",
      regulatory: ["nfa.suppressor"],
      brand: "SilencerCo",
      name: "Omega 36M",
      price: 1100,
      blurb:
        "Multi-calibre suppressor that will run on both 5.56 and .300 Blackout rifles.",
      tags: ["nfa"],
      p: { style: "omega" },
    },
  ],
  { category: "muzzle.device", requires: ["thread.1/2x28"] }
);

const stocks: Product[] = tag(
  [
    {
      id: "st-m4",
      brand: "Mil-spec",
      name: "M4 waffle stock",
      price: 35,
      blurb: "Basic six-position collapsible stock.",
      p: { style: "m4" },
    },
    {
      id: "st-ctr",
      brand: "Magpul",
      name: "CTR carbine stock",
      price: 70,
      blurb:
        "Collapsible stock with a friction lock that takes out the wobble.",
      p: { style: "ctr" },
    },
    {
      id: "st-sopmod",
      brand: "B5 Systems",
      name: "Enhanced SOPMOD",
      price: 100,
      blurb: "Wide, sloped cheek weld with sealed storage tubes.",
      p: { style: "sopmod" },
    },
    {
      id: "st-prs",
      brand: "Magpul",
      name: "PRS Gen3 precision stock",
      price: 255,
      blurb:
        "Fixed stock with tool-less cheek height and length-of-pull adjustment.",
      p: { style: "prs" },
    },
    {
      id: "ax-st-magpul-moe-sl",
      brand: "Magpul",
      name: "Magpul MOE SL carbine stock",
      price: 70,
      blurb: "Slim, snag-free collapsible stock with a smooth cheek weld.",
      p: { style: "moesl" },
    },
    {
      id: "ax-st-magpul-moe-sl-k",
      brand: "Magpul",
      name: "Magpul MOE SL-K carbine stock",
      price: 70,
      blurb: "Shortened SL body for compact rifles and short lengths of pull.",
      p: { style: "moeslk" },
    },
    {
      id: "ax-st-magpul-acs",
      brand: "Magpul",
      name: "Magpul ACS carbine stock",
      price: 90,
      blurb:
        "Collapsible stock with sealed battery tubes moulded into each side.",
      p: { style: "acs" },
    },
    {
      id: "ax-st-magpul-acs-l",
      brand: "Magpul",
      name: "Magpul ACS-L carbine stock",
      price: 80,
      blurb: "Slimmer, lighter ACS without the side storage tubes.",
      p: { style: "acsl" },
    },
    {
      id: "ax-st-magpul-str",
      brand: "Magpul",
      name: "Magpul STR carbine stock",
      price: 85,
      blurb: "The CTR's friction lock with storage tubes added on both sides.",
      p: { style: "str" },
    },
    {
      id: "ax-st-magpul-ubr-gen2",
      brand: "Magpul",
      name: "Magpul UBR Gen2 collapsible stock",
      price: 230,
      blurb:
        "Heavy, enclosed collapsible stock with a cheek riser; as solid as a fixed stock.",
      p: { style: "ubr" },
    },
    {
      id: "ax-st-bcm-gunfighter-mod0",
      brand: "Bravo Company Manufacturing",
      name: "BCM Gunfighter Mod 0 stock",
      price: 60,
      blurb: "Minimal skeletonised carbine stock, about as light as they come.",
      p: { style: "mod0" },
    },
    {
      id: "ax-st-bcm-gunfighter-mod0-sopmod",
      brand: "Bravo Company Manufacturing",
      name: "BCM Gunfighter Mod 0 SOPMOD stock",
      price: 75,
      blurb: "Mod 0 with a broader cheek piece and side storage tubes.",
      p: { style: "mod0sopmod" },
    },
    {
      id: "af-st-a2",
      brand: "Factory",
      name: "A2 fixed rifle stock",
      price: 60,
      blurb:
        "The full-length fixed stock of a 20 inch rifle, over a rifle-length buffer tube.",
      // rides on a rifle receiver extension, which has no standard id yet
      requires: [],
      p: { style: "a2" },
    },
  ],
  { category: "stock", requires: ["ar15.receiver-extension.milspec"] }
);

const grips: Product[] = tag(
  [
    {
      id: "gr-a2",
      brand: "Mil-spec",
      name: "A2 pistol grip",
      price: 8,
      blurb: "The original, finger nub and all.",
      p: { style: "a2" },
    },
    {
      id: "gr-moe",
      brand: "Magpul",
      name: "MOE grip",
      price: 20,
      blurb: "Fuller grip with a beavertail and internal storage.",
      p: { style: "moe" },
    },
    {
      id: "gr-mod3",
      brand: "BCM",
      name: "Gunfighter Mod 3",
      price: 20,
      blurb: "Near-vertical angle that suits short, squared-up stances.",
      p: { style: "vertical" },
    },
    {
      id: "ax-gr-magpul-moe-k2",
      brand: "Magpul",
      name: "Magpul MOE-K2 grip",
      price: 22,
      blurb: "Steeper angle and a big beavertail for a high, squared-up hold.",
      p: { style: "k2" },
    },
    {
      id: "ax-gr-magpul-moe-k2-plus",
      brand: "Magpul",
      name: "Magpul MOE-K2+ grip",
      price: 28,
      blurb: "The K2 shape with soft rubber overmoulding on the sides.",
      p: { style: "k2plus" },
    },
    {
      id: "ax-gr-magpul-moe-k",
      brand: "Magpul",
      name: "Magpul MOE-K grip",
      price: 20,
      blurb: "Short, compact grip that leaves room for the pinky under it.",
      p: { style: "k" },
    },
    {
      id: "ax-gr-magpul-miad-gen1-1",
      brand: "Magpul",
      name: "Magpul MIAD Gen 1.1 grip kit",
      price: 35,
      blurb:
        "Modular grip with swappable front and back straps and a storage core.",
      p: { style: "miad" },
    },
    {
      id: "af-gr-hogue",
      brand: "Hogue",
      name: "OverMolded AR-15 grip with finger grooves",
      price: 20,
      blurb: "Soft rubber grip with finger grooves that stays put in the wet.",
      p: { style: "hogue" },
    },
  ],
  { category: "grip.rear", requires: ["ar15.grip"] }
);

const HICAP: Product["regulatory"] = ["magazine.over-10", "magazine.over-15"];

const magazines: Product[] = tag(
  [
    {
      id: "mag-pmag30",
      regulatory: HICAP,
      brand: "Magpul",
      name: "PMAG 30 Gen M3",
      price: 15,
      blurb: "The standard polymer 30-round magazine.",
      specs: [["Capacity", "30"]],
      tags: ["hicap"],
      p: { style: "pmag", rounds: 30 },
    },
    {
      id: "mag-pmag40",
      regulatory: HICAP,
      brand: "Magpul",
      name: "PMAG 40 Gen M3",
      price: 20,
      blurb: "Ten more rounds in a longer body.",
      specs: [["Capacity", "40"]],
      tags: ["hicap"],
      p: { style: "pmag", rounds: 40 },
    },
    {
      id: "mag-pmag20",
      regulatory: HICAP,
      brand: "Magpul",
      name: "PMAG 20 Gen M3",
      price: 14,
      blurb: "Short magazine that stays out of the way on a bench or bipod.",
      specs: [["Capacity", "20"]],
      tags: ["hicap"],
      p: { style: "pmag", rounds: 20 },
    },
    {
      id: "mag-pmag10",
      brand: "Magpul",
      name: "PMAG 10 Gen M3",
      price: 14,
      blurb: "Ten-round magazine for restricted states and hunting.",
      specs: [["Capacity", "10"]],
      p: { style: "pmag", rounds: 10 },
    },
    {
      id: "mag-usgi30",
      regulatory: HICAP,
      brand: "Okay Industries",
      name: "SureFeed E2 aluminum",
      price: 13,
      blurb: "Classic GI-pattern aluminum magazine.",
      specs: [["Capacity", "30"]],
      tags: ["hicap"],
      p: { style: "usgi", rounds: 30 },
    },
    {
      id: "ax-mag-lancer-l5awm-30-clear",
      regulatory: HICAP,
      brand: "Lancer Systems",
      name: "Lancer L5AWM 30-round translucent clear",
      price: 22,
      blurb:
        "Polymer body with steel feed lips; the clear body shows how many rounds are left.",
      tags: ["hicap"],
      p: { style: "lancer", rounds: 30, tint: "clear" },
    },
    {
      id: "ax-mag-lancer-l5awm-20-smoke",
      regulatory: HICAP,
      brand: "Lancer Systems",
      name: "Lancer L5AWM 20-round translucent smoke",
      price: 22,
      blurb: "Short Lancer in tinted smoke, for prone and bench shooting.",
      tags: ["hicap"],
      p: { style: "lancer", rounds: 20, tint: "smoke" },
    },
    {
      id: "ax-mag-lancer-l5awm-10-clear",
      brand: "Lancer Systems",
      name: "Lancer L5AWM 10-round translucent clear",
      price: 22,
      blurb: "Ten-round clear Lancer for capacity-limited states.",
      p: { style: "lancer", rounds: 10, tint: "clear" },
    },
    {
      id: "ax-mag-lancer-l5awm-gen2-30-smoke",
      regulatory: HICAP,
      brand: "Lancer Systems",
      name: "Lancer L5AWM Gen 2 30-round translucent smoke",
      price: 25,
      blurb: "Second-generation Lancer with grip ribs on the lower body.",
      tags: ["hicap"],
      p: { style: "lancer", rounds: 30, tint: "smoke-gen2" },
    },
    {
      id: "ax-mag-magpul-pmag30-window",
      regulatory: HICAP,
      brand: "Magpul",
      name: "Magpul PMAG 30 AR/M4 Gen M3 Window",
      price: 17,
      blurb: "The standard PMAG with a clear window down each side.",
      tags: ["hicap"],
      p: { style: "window", rounds: 30 },
    },
    {
      id: "ax-mag-magpul-d60",
      regulatory: HICAP,
      brand: "Magpul",
      name: "Magpul PMAG D-60 AR/M4 Gen M3 drum",
      price: 130,
      blurb: "Sixty-round polymer drum, for when reloading is the problem.",
      tags: ["hicap"],
      p: { style: "drum", rounds: 60 },
    },
    {
      id: "ax-mag-hexmag-s2-30",
      regulatory: HICAP,
      brand: "Hexmag",
      name: "Hexmag Series 2 30-round AR-15 magazine",
      price: 16,
      blurb: "Polymer magazine with a hexagon grip texture moulded in.",
      tags: ["hicap"],
      p: { style: "hex", rounds: 30 },
    },
    {
      id: "ax-mag-hexmag-s2-shorty-10",
      brand: "Hexmag",
      name: "Hexmag Series 2 Shorty 10-round AR-15 magazine",
      price: 15,
      blurb: "Short ten-round Hexmag that sits nearly flush with the magwell.",
      p: { style: "hex", rounds: 10 },
    },
  ],
  { category: "magazine", requires: ["ar15.magwell"] }
);

const triggers: Product[] = tag(
  [
    {
      id: "tr-milspec",
      brand: "Mil-spec",
      name: "Single-stage trigger",
      price: 40,
      blurb: "Standard curved trigger, roughly a six-pound pull.",
      p: { flat: false, mat: "steel" },
    },
    {
      id: "tr-ssae",
      brand: "Geissele",
      name: "SSA-E two-stage",
      price: 240,
      blurb: "Light, crisp two-stage trigger for precision work.",
      specs: [["Pull", "3.5 lb total"]],
      p: { flat: false, mat: "steelBright" },
    },
    {
      id: "tr-flat",
      brand: "CMC",
      name: "Flat single-stage drop-in",
      price: 170,
      blurb:
        "Self-contained cassette with a flat blade and a short, clean break.",
      specs: [["Pull", "3.5 lb"]],
      p: { flat: true, mat: "steelBright" },
    },
    {
      id: "ax-tr-geissele-sd3g",
      brand: "Geissele Automatics",
      name: "Geissele Super Dynamic 3 Gun (SD-3G) trigger",
      price: 240,
      blurb: "Fast-resetting competition trigger with a flat, toed bow.",
      p: { style: "sd3g", mat: "steel" },
    },
    {
      id: "ax-tr-geissele-g2s",
      brand: "Geissele Automatics",
      name: "Geissele G2S two-stage trigger",
      price: 160,
      blurb:
        "Geissele's entry two-stage: a take-up, then a clean break, on a deep curved bow.",
      p: { style: "g2s", mat: "black" },
    },
    {
      id: "ax-tr-larue-mbt-2s",
      brand: "LaRue Tactical",
      name: "LaRue Tactical MBT-2S trigger, straight bow",
      price: 100,
      blurb: "Affordable two-stage trigger with a straight, forward-raked bow.",
      p: { style: "straight", mat: "steel" },
    },
  ],
  { category: "trigger", requires: ["ar15.fire-control"] }
);

const chargingHandles: Product[] = tag(
  [
    {
      id: "ch-milspec",
      brand: "Mil-spec",
      name: "Charging handle",
      price: 20,
      blurb: "Standard left-side latch.",
      p: { ambi: false },
    },
    {
      id: "ch-raptor",
      brand: "Radian",
      name: "Raptor ambidextrous",
      price: 100,
      blurb:
        "Oversized latches on both sides, easy to run with either hand or around an optic.",
      p: { ambi: true },
    },
    {
      id: "af-ch-bcm-mod4",
      brand: "BCM",
      name: "Gunfighter Charging Handle Mod 4",
      price: 50,
      blurb:
        "Mil-spec handle with one large left-side latch that spreads the pull across both rails.",
      p: { style: "mod4" },
    },
    {
      id: "af-ch-geissele-ach",
      brand: "Geissele Automatics",
      name: "Airborne Charging Handle",
      price: 100,
      blurb: "Ambidextrous handle with long, low latches swept slightly back.",
      p: { style: "ach" },
    },
    {
      id: "af-ch-aero-breach",
      brand: "Aero Precision",
      name: "BREACH Charging Handle",
      price: 90,
      blurb:
        "Ambidextrous handle with wide, swept-back pulls that are easy to find by feel.",
      p: { style: "breach" },
    },
    {
      id: "af-ch-radian-raptor-lt",
      brand: "Radian",
      name: "Raptor-LT ambidextrous",
      price: 90,
      blurb: "Lightened Raptor with cut-outs through both wings.",
      p: { style: "raptorlt" },
    },
  ],
  { category: "action.part", requires: ["ar15.upper"] }
);

const bcgs: Product[] = tag(
  [
    {
      id: "bcg-phos",
      brand: "Toolcraft",
      name: "Phosphate bolt carrier group",
      price: 110,
      blurb: "The mil-spec finish: dark, matte and proven.",
      p: { mat: "steel" },
    },
    {
      id: "bcg-nib",
      brand: "Toolcraft",
      name: "Nickel boron bolt carrier group",
      price: 150,
      blurb: "Slick silver coating that wipes clean.",
      p: { mat: "nickel" },
    },
    {
      id: "bcg-tin",
      brand: "Toolcraft",
      name: "Titanium nitride bolt carrier group",
      price: 170,
      blurb:
        "Gold TiN coating: hard, slick and hard to miss through the ejection port.",
      p: { mat: "gold" },
    },
    {
      id: "ax-bcg-cryptic-mystic-black",
      brand: "Cryptic Coatings",
      name: "Cryptic Coatings 5.56 BCG, Mystic Black",
      price: 230,
      blurb: "Deep gloss-black coating that sheds carbon with a wipe.",
      p: { mat: "lensDark" },
    },
    {
      id: "ax-bcg-cryptic-mystic-silver",
      brand: "Cryptic Coatings",
      name: "Cryptic Coatings 5.56 BCG, Mystic Silver PVD",
      price: 230,
      blurb: "Bright silver PVD coating over the whole group.",
      p: { mat: "stainless" },
    },
    {
      id: "ax-bcg-cryptic-mystic-gold",
      brand: "Cryptic Coatings",
      name: "Cryptic Coatings 5.56 BCG, Mystic Gold PVD",
      price: 230,
      blurb: "Warm yellow-gold PVD coating, a shade brighter than TiN.",
      p: { mat: "brass" },
    },
    {
      id: "ax-bcg-cryptic-mystic-bronze",
      brand: "Cryptic Coatings",
      name: "Cryptic Coatings 5.56 BCG, Mystic Bronze",
      price: 230,
      blurb: "Bronze-toned coating that pairs with burnt bronze receivers.",
      p: { mat: "copper" },
    },
    {
      id: "ax-bcg-cryptic-dragons-breath",
      brand: "Cryptic Coatings",
      name: "Cryptic Coatings 5.56 BCG, Dragon's Breath",
      price: 250,
      blurb: "Two-tone coating: gold carrier, copper-red bolt and cam pin.",
      p: { mat: "gold", boltMat: "copper" },
    },
    {
      id: "ax-bcg-sol-phosphate",
      brand: "Sons of Liberty Gun Works",
      name: "Sons of Liberty Gun Works 5.56 BCG, phosphate",
      price: 180,
      blurb: "Mil-spec phosphate group in a lighter grey, fully inspected.",
      p: { mat: "parkerized" },
    },
  ],
  { category: "action.part", requires: ["ar15.upper"] }
);

const safeties: Product[] = tag(
  [
    {
      id: "af-sf-milspec",
      brand: "Factory",
      name: "Mil-spec safety selector",
      price: 10,
      blurb: "Standard left-side lever with a 90-degree throw.",
      p: { style: "milspec" },
    },
    {
      id: "ax-sf-radian-talon-ambi",
      brand: "Radian Weapons",
      name: "Radian Talon ambidextrous safety selector",
      price: 70,
      blurb:
        "Short-throw selector with levers on both sides, set up for either hand.",
      p: { style: "talonAmbi" },
    },
    {
      id: "ax-sf-radian-talon-gi",
      brand: "Radian Weapons",
      name: "Radian Talon GI safety selector",
      price: 40,
      blurb: "The Talon's shaped lever on the left side only.",
      p: { style: "talonGi" },
    },
    {
      id: "af-sf-bad-ambi",
      brand: "Battle Arms Development",
      name: "BAD-ASS ambidextrous safety selector",
      price: 60,
      blurb: "Long left lever and a short right one on a modular drum.",
      p: { style: "badAmbi" },
    },
  ],
  { category: "action.part", requires: ["ar15.fire-control"] }
);

const guards: Product[] = tag(
  [
    {
      id: "af-tg-milspec",
      brand: "Factory",
      name: "Mil-spec trigger guard",
      price: 8,
      blurb: "Straight guard bar pinned across the front of the grip.",
      p: { style: "milspec" },
    },
    {
      id: "ax-tg-magpul-moe-polymer",
      brand: "Magpul",
      name: "Magpul MOE Enhanced trigger guard, polymer",
      price: 8,
      blurb: "Polymer guard that bows down to leave room for a gloved finger.",
      p: { style: "moe" },
    },
    {
      id: "ax-tg-magpul-aluminum",
      brand: "Magpul",
      name: "Magpul Enhanced trigger guard, aluminum",
      price: 18,
      blurb: "Slimmer anodised aluminium version of the enlarged guard.",
      p: { style: "alu" },
    },
  ],
  { category: "other", requires: ["ar15.fire-control"] }
);

const endPlates: Product[] = tag(
  [
    {
      id: "af-ep-asap",
      brand: "Magpul",
      name: "ASAP sling attachment point",
      price: 25,
      blurb:
        "End plate with a sling loop on the left, so the rifle hangs the same for either shoulder.",
      p: { style: "asap" },
    },
    {
      id: "af-ep-asap-qd",
      brand: "Magpul",
      name: "ASAP-QD sling attachment point",
      price: 30,
      blurb: "The ASAP with a push-button QD socket in place of the loop.",
      p: { style: "asapqd" },
    },
    {
      id: "af-ep-qd-ambi",
      brand: "Factory",
      name: "Ambidextrous QD end plate",
      price: 20,
      blurb: "End plate with a QD sling socket on each side.",
      p: { style: "qd" },
    },
  ],
  { category: "sling", requires: ["ar15.receiver-extension.milspec"] }
);

const slings: Product[] = tag(
  [
    {
      id: "af-sl-vcas",
      brand: "Blue Force Gear",
      name: "Vickers Combat Applications Sling",
      price: 50,
      blurb:
        "Two-point sling with a pull tab that tightens or loosens it in one motion.",
      p: { style: "vickers" },
    },
    {
      id: "af-sl-ms1-padded",
      brand: "Magpul",
      name: "MS1 Padded Sling",
      price: 60,
      blurb: "Two-point sling with a wide shoulder pad for long carries.",
      p: { style: "ms1" },
    },
  ],
  { category: "sling", requires: ["sling.qd"] }
);

const dustCovers: Product[] = tag(
  [
    {
      id: "af-dc-plain",
      brand: "Factory",
      name: "Smooth ejection port cover",
      price: 15,
      blurb:
        "Plain cover without the raised detent bump, in the receiver colour.",
      p: { style: "plain", mat: "receiver" },
    },
    {
      id: "af-dc-si-red",
      brand: "Strike Industries",
      name: "Ultimate Dust Cover, red",
      price: 25,
      blurb:
        "Ribbed aluminium cover in red: a splash of colour on the right side.",
      p: { style: "ribbed", mat: "redAnodized" },
    },
    {
      id: "af-dc-gold",
      brand: "Factory",
      name: "Gold-anodised ejection port cover",
      price: 20,
      blurb: "Smooth cover anodised gold to match a TiN bolt carrier.",
      p: { style: "plain", mat: "gold" },
    },
  ],
  { category: "action.part", requires: ["ar15.upper"] }
);

const railCoverList: Product[] = tag(
  [
    {
      id: "af-rc-magpul-t1",
      brand: "Magpul",
      name: "M-LOK Rail Cover, Type 1",
      price: 13,
      blurb: "Low-profile covers, one per slot, that smooth the handguard.",
      p: { kind: "type1" },
    },
    {
      id: "af-rc-magpul-t2",
      brand: "Magpul",
      name: "M-LOK Rail Cover, Type 2",
      price: 15,
      blurb:
        "Longer ridged panels that each span two slots, for a firmer grip.",
      p: { kind: "type2" },
    },
    {
      id: "af-rc-panels",
      brand: "Factory",
      name: "Full-length rubber M-LOK panels",
      price: 25,
      blurb:
        "Soft rubber strips down the diagonals: warmer to hold and quiet against barricades.",
      p: { kind: "panel" },
    },
  ],
  { category: "other", requires: ["mlok"] }
);

const optics = RIFLE_OPTICS;

const magnifiers = MAGNIFIERS;

const sights = IRON_SIGHTS;

const lights = RIFLE_LIGHTS;

const lasers = LASERS;

const foregrips = FOREGRIPS;

const bipods = BIPODS;

const CORE = "Core parts";
const SIGHTS = "Optics & sights";
const LIGHTS = "Lights & lasers";
const SUPPORT = "Grips & support";

const slots: SlotDef[] = [
  {
    id: "barrel",
    offers: ["ar15.upper"],
    label: "Barrel",
    section: CORE,
    options: barrels,
    defaultId: "bbl-16",
    optional: false,
  },
  {
    id: "handguard",
    offers: ["ar15.upper"],
    label: "Handguard",
    section: CORE,
    options: handguards,
    defaultId: "hg-mlok-15",
    optional: false,
  },
  {
    id: "muzzle",
    offers: ["thread.1/2x28"],
    label: "Muzzle device",
    section: CORE,
    options: muzzles,
    defaultId: "mz-a2",
    optional: false,
  },
  {
    id: "stock",
    offers: ["ar15.receiver-extension.milspec"],
    label: "Stock",
    section: CORE,
    options: stocks,
    defaultId: "st-ctr",
    optional: false,
  },
  {
    id: "grip",
    offers: ["ar15.grip"],
    label: "Pistol grip",
    section: CORE,
    options: grips,
    defaultId: "gr-moe",
    optional: false,
  },
  {
    id: "magazine",
    offers: ["ar15.magwell"],
    label: "Magazine",
    section: CORE,
    options: magazines,
    defaultId: "mag-pmag30",
    optional: true,
  },
  {
    id: "trigger",
    offers: ["ar15.fire-control"],
    label: "Trigger",
    section: CORE,
    options: triggers,
    defaultId: "tr-milspec",
    optional: false,
  },
  {
    id: "bcg",
    offers: ["ar15.upper"],
    label: "Bolt carrier group",
    section: CORE,
    options: bcgs,
    defaultId: "bcg-phos",
    optional: false,
  },
  {
    id: "chargingHandle",
    offers: ["ar15.upper"],
    label: "Charging handle",
    section: CORE,
    options: chargingHandles,
    defaultId: "ch-milspec",
    optional: false,
  },
  {
    id: "safety",
    offers: ["ar15.fire-control"],
    label: "Safety selector",
    section: CORE,
    options: safeties,
    defaultId: "af-sf-milspec",
    optional: false,
  },
  {
    id: "triggerGuard",
    offers: ["ar15.fire-control"],
    label: "Trigger guard",
    section: CORE,
    options: guards,
    defaultId: "af-tg-milspec",
    optional: false,
  },
  {
    id: "dustCover",
    offers: ["ar15.upper"],
    label: "Ejection port cover",
    section: CORE,
    options: dustCovers,
    defaultId: null,
    optional: true,
    hint: "Left empty, the rifle keeps its standard cover.",
  },
  {
    id: "endPlate",
    offers: ["ar15.receiver-extension.milspec"],
    label: "End plate / sling mount",
    section: SUPPORT,
    options: endPlates,
    defaultId: null,
    optional: true,
    hint: "Swaps the plain end plate for one with a rear sling point.",
  },
  {
    id: "sling",
    offers: ["sling.qd"],
    label: "Sling",
    section: SUPPORT,
    options: slings,
    defaultId: null,
    optional: true,
  },
  {
    id: "railCovers",
    offers: ["mlok"],
    label: "Rail covers",
    section: SUPPORT,
    options: railCoverList,
    defaultId: null,
    optional: true,
    hint: "Covers the open M-LOK slots on the handguard's diagonals.",
  },
  {
    id: "optic",
    offers: ["picatinny"],
    label: "Optic",
    section: SIGHTS,
    options: optics,
    defaultId: "op-510c",
    optional: true,
  },
  {
    id: "magnifier",
    offers: ["picatinny"],
    label: "Magnifier",
    section: SIGHTS,
    options: magnifiers,
    defaultId: null,
    optional: true,
    hint: "Flips in behind a red dot or holographic sight.",
  },
  {
    id: "sights",
    offers: ["picatinny"],
    label: "Iron sights",
    section: SIGHTS,
    options: sights,
    defaultId: "si-mbus",
    optional: true,
  },
  {
    id: "light",
    offers: ["picatinny", "mlok"],
    label: "Weapon light",
    section: LIGHTS,
    options: lights,
    defaultId: "li-m600",
    optional: true,
  },
  {
    id: "laser",
    offers: ["picatinny"],
    label: "Laser",
    section: LIGHTS,
    options: lasers,
    defaultId: null,
    optional: true,
  },
  {
    id: "foregrip",
    offers: ["picatinny", "mlok"],
    label: "Foregrip",
    section: SUPPORT,
    options: foregrips,
    defaultId: "fg-afg",
    optional: true,
  },
  {
    id: "bipod",
    offers: ["picatinny", "mlok"],
    label: "Bipod",
    section: SUPPORT,
    options: bipods,
    defaultId: null,
    optional: true,
  },
];

const bySlot = new Map(
  slots.map((s) => [s.id, new Map(s.options.map((o) => [o.id, o]))])
);

function pick(build: Build, slotId: string): Product | undefined {
  const id = build.picks[slotId];
  return id ? bySlot.get(slotId)?.get(id) : undefined;
}

/* ------------------------------------------------------------------ */
/* fit rules                                                           */
/* ------------------------------------------------------------------ */

const isA2 = (hg: Product) => hg.p?.style === "a2";

/** Where the handguard ends. Two-piece handguards stop at the front sight base's cap. */
const hgEndX = (hg: Product) =>
  isA2(hg)
    ? GAS_X[hg.p?.gas as Gas] - 16
    : ar.AR.HG_START + (hg.p?.len as number) * 25.4;

/** Distance of the handguard's 3, 6 and 9 o'clock faces from the bore. */
const hgFaceR = (hg: Product) =>
  hg.p?.style === "quad"
    ? 18.6
    : hg.p?.kind === "moe"
      ? 21.5
      : hg.p?.kind === "m4"
        ? 21
        : ((hg.p?.r as number | undefined) ?? MLOK_FACE);

/** Whether side and bottom accessories have anything to bolt to. */
const hgTakesAccessories = (hg: Product) => hg.p?.kind !== "m4";
/** Free-float M-LOK rails whose diagonal slots take covers. */
const hgTakesCovers = (hg: Product) => hg.p?.style !== "quad" && !isA2(hg);

const isCan = (m: Product) => ar.MUZZLE_R[m.p?.style as ar.MuzzleStyle] > 15;

function handguardFit(
  barrel: Product,
  hg: Product,
  muzzle?: Product
): string | null {
  const len = barrel.p?.len as number;
  const gas = barrel.p?.gas as Gas;
  if (isA2(hg)) {
    return hg.p?.gas === gas
      ? null
      : `Made for a ${GAS_NAME[hg.p?.gas as Gas]} gas system; this barrel is ${GAS_NAME[gas]}`;
  }
  const end = hgEndX(hg);
  // a rail may run over the muzzle threads (the flash hider sits inside it), not past the crown
  if (end > ar.muzzleX(len) - 1) return `Too long for a ${len}" barrel`;
  if (end < GAS_X[gas] + 18)
    return `Too short to cover the ${GAS_NAME[gas]} gas block`;
  if (muzzle && isCan(muzzle) && end > ar.muzzleShoulderX(len) + 2)
    return "Runs over the muzzle threads, where the suppressor needs room";
  return null;
}

function blocked(
  build: Build,
  slotId: string,
  product: Product
): string | null {
  const hg = pick(build, "handguard");
  if (slotId === "handguard") {
    const barrel = pick(build, "barrel");
    return barrel ? handguardFit(barrel, product, pick(build, "muzzle")) : null;
  }
  if (slotId === "muzzle" && isCan(product)) {
    const barrel = pick(build, "barrel");
    if (barrel?.p?.cal === "300blk" && product.tags?.includes("556only"))
      return "Rated for 5.56 only; this barrel is .300 BLK";
    if (
      barrel &&
      hg &&
      !isA2(hg) &&
      hgEndX(hg) > ar.muzzleShoulderX(barrel.p?.len as number) + 2
    )
      return "The handguard covers the muzzle threads; fit a shorter one first";
  }
  if (slotId === "magnifier") {
    const optic = pick(build, "optic");
    if (!optic) return "Needs a red dot in front of it";
    if (!optic.tags?.includes("dot")) return `Not used with the ${optic.name}`;
  }
  if (slotId === "laser" && hg && isA2(hg))
    return "No top rail on this handguard";
  if (
    (slotId === "light" || slotId === "foregrip" || slotId === "bipod") &&
    hg &&
    !hgTakesAccessories(hg)
  )
    return "This handguard has no rail or M-LOK slots";
  if (slotId === "railCovers" && hg && !hgTakesCovers(hg))
    return "Needs an M-LOK free-float handguard";
  if (slotId === "endPlate" && pick(build, "stock")?.p?.style === "a2")
    return "The A2 rifle stock has no end plate";
  return null;
}

function reconcile(build: Build): { build: Build; changes: string[] } {
  const changes: string[] = [];
  const picks = { ...build.picks };
  const next = { ...build, picks };

  const barrel = pick(next, "barrel");
  const muzzle = pick(next, "muzzle");
  if (barrel && muzzle && blocked(next, "muzzle", muzzle)?.includes(".300")) {
    picks.muzzle = "af-mz-omega-36m";
    changes.push(
      `Suppressor changed to the SilencerCo Omega 36M: the ${muzzle.name} is not rated for .300 BLK.`
    );
  }
  const hg = pick(next, "handguard");
  const mz = pick(next, "muzzle");
  if (barrel && hg && handguardFit(barrel, hg, mz)) {
    const fits = handguards.filter((h) => !handguardFit(barrel, h, mz));
    const byLength = (list: Product[]) =>
      [...list].sort((a, b) => hgEndX(b) - hgEndX(a))[0];
    // longest rail of the same style first, then the longest of any style
    const best =
      byLength(
        fits.filter(
          (h) => h.p?.style === hg.p?.style && h.p?.kind === hg.p?.kind
        )
      ) ??
      byLength(fits.filter((h) => h.p?.style === hg.p?.style)) ??
      byLength(fits);
    if (best) {
      picks.handguard = best.id;
      changes.push(
        `Handguard changed to the ${best.name} to fit the ${barrel.p?.len}" barrel.`
      );
    }
  }

  for (const [slot, what] of [
    ["laser", "Laser"],
    ["light", "Weapon light"],
    ["foregrip", "Foregrip"],
    ["bipod", "Bipod"],
    ["railCovers", "Rail covers"],
    ["endPlate", "Sling end plate"],
  ] as const) {
    const p = pick(next, slot);
    const why = p && blocked(next, slot, p);
    if (why) {
      picks[slot] = null;
      changes.push(`${what} removed: ${why.toLowerCase()}.`);
    }
  }

  const mag = pick(next, "magnifier");
  if (mag && blocked(next, "magnifier", mag)) {
    picks.magnifier = null;
    changes.push("Magnifier removed: it only works behind a red dot.");
  }
  return { build: next, changes };
}

/* ------------------------------------------------------------------ */
/* assembly                                                            */
/* ------------------------------------------------------------------ */

const UPPER = "Upper receiver group";
const BCG = "Bolt carrier group";
const BARREL = "Barrel & gas system";
const LOWER = "Lower receiver group";
const FCG = "Fire control group";
const BUFFER = "Buffer & stock";
const ACC = "Accessories";

/** Rail-top radius of whatever the handguard offers at 3, 6 and 9 o'clock. */
const MLOK_FACE = 19.5;
/** Where the handguard goes in the exploded view; its accessories fan out from here. */
const HG_EXPLODE: Vec3 = [60, 250, 0];

function assemble(build: Build): Assembly {
  const parts: PartInstance[] = [];
  const notes: BuildNote[] = [];

  const add = (
    key: string,
    name: string,
    group: string,
    blurb: string,
    geo: PartGeo,
    explode: Vec3,
    extra: Partial<PartInstance> = {}
  ) => {
    parts.push({
      key,
      name,
      group,
      blurb,
      geo,
      explode,
      at: [0, 0, 0],
      ...extra,
    });
  };
  const fromSlot = (slot: string, product: Product) => ({ slot, product });

  const barrel = pick(build, "barrel") ?? barrels[2];
  const hg = pick(build, "handguard") ?? handguards[2];
  const muzzle = pick(build, "muzzle") ?? muzzles[0];
  const stock = pick(build, "stock") ?? stocks[0];
  const grip = pick(build, "grip") ?? grips[0];
  const mag = pick(build, "magazine");
  const trig = pick(build, "trigger") ?? triggers[0];
  const bcg = pick(build, "bcg") ?? bcgs[0];
  const ch = pick(build, "chargingHandle") ?? chargingHandles[0];
  const safety = pick(build, "safety") ?? safeties[0];
  const guard = pick(build, "triggerGuard") ?? guards[0];
  const dust = pick(build, "dustCover");
  const plate = pick(build, "endPlate");
  const slingPick = pick(build, "sling");
  const covers = pick(build, "railCovers");

  const len = barrel.p?.len as number;
  const gas = barrel.p?.gas as Gas;
  const gasX = GAS_X[gas];
  const hgStyle = hg.p?.style as string;
  const a2 = isA2(hg);
  const hgEnd = hgEndX(hg);
  const hgLen = (hgEnd - ar.AR.HG_START) / 25.4;
  const faceR = hgFaceR(hg);
  const shoulder = ar.muzzleShoulderX(len);
  const bcgMat = bcg.p?.mat as MatKey;
  const boltMat = (bcg.p?.boltMat as MatKey | undefined) ?? bcgMat;

  /* upper receiver group */
  add(
    "upper-receiver",
    "Upper receiver",
    UPPER,
    "Houses the bolt carrier group and holds the barrel. The flat-top rail is where optics mount.",
    memo("ar/upper", ar.upperReceiver),
    [0, 50, 0]
  );
  add(
    "forward-assist",
    "Forward assist",
    UPPER,
    "Plunger that pushes the bolt carrier fully closed if it stops short of locking.",
    memo("ar/fa", ar.forwardAssist),
    [-30, 50, 55]
  );
  if (dust) {
    const style = dust.p?.style as ar.DustStyle;
    const mat = dust.p?.mat as MatKey;
    add(
      "dust-cover",
      "Ejection port cover",
      UPPER,
      "Spring-loaded door that keeps dirt out of the action. Pops open on the first shot.",
      memo(`ar/dust/${style}/${mat}`, () => ar.dustCoverStyled(style, mat)),
      [0, 40, 60],
      fromSlot("dustCover", dust)
    );
  } else {
    add(
      "dust-cover",
      "Ejection port cover",
      UPPER,
      "Spring-loaded door that keeps dirt out of the action. Pops open on the first shot.",
      memo("ar/dust", ar.dustCover),
      [0, 40, 60]
    );
  }
  const chStyle = ch.p?.style as ar.ChStyle | undefined;
  add(
    "charging-handle",
    "Charging handle",
    UPPER,
    "Pulled to the rear to draw the bolt back by hand: loading, unloading, clearing stoppages.",
    chStyle
      ? memo(`ar/ch/${chStyle}`, () => ar.chargingHandleStyled(chStyle))
      : memo(`ar/ch/${ch.p?.ambi}`, () => ar.chargingHandle(!!ch.p?.ambi)),
    [-150, 100, 0],
    fromSlot("chargingHandle", ch)
  );

  /* bolt carrier group */
  add(
    "bolt-carrier",
    "Bolt carrier",
    BCG,
    "Rides back and forth in the upper receiver. Gas from the barrel enters through the key on top and drives it rearward.",
    memo(`ar/carrier/${bcgMat}`, () => ar.boltCarrier(bcgMat)),
    [-330, 50, 0],
    fromSlot("bcg", bcg)
  );
  add(
    "bolt",
    "Bolt",
    BCG,
    "Locks into the barrel extension with seven lugs, holds the cartridge, and carries the extractor and ejector.",
    memo(`ar/bolt/${boltMat}`, () => ar.bolt(boltMat)),
    [-215, 50, 0]
  );
  add(
    "cam-pin",
    "Cam pin",
    BCG,
    "Rides in a curved slot in the carrier and turns the bolt to lock and unlock it.",
    memo(`ar/cam/${boltMat}`, () => ar.camPin(boltMat)),
    [-330, 95, 0]
  );
  add(
    "firing-pin",
    "Firing pin",
    BCG,
    "Struck by the hammer; passes through the bolt to fire the cartridge.",
    memo("ar/fp", ar.firingPin),
    [-470, 50, 0]
  );
  add(
    "firing-pin-retainer",
    "Firing pin retaining pin",
    BCG,
    "Cotter pin that keeps the firing pin inside the carrier.",
    memo("ar/fpr", ar.firingPinRetainer),
    [-330, 50, -55]
  );

  /* barrel & gas system */
  const barrelMat = barrel.p?.mat as MatKey;
  const profile = (barrel.p?.profile as ar.BarrelProfile | undefined) ?? "std";
  const profileKey = profile === "std" ? "" : `/${profile}`;
  add(
    "barrel",
    "Barrel",
    BARREL,
    "Rifled tube the bullet travels down. Length sets velocity and handling; the gas port bleeds off pressure to cycle the action.",
    memo(`ar/barrel/${len}/${gas}/${barrelMat}${profileKey}`, () =>
      ar.barrel(len, gasX, barrelMat, profile)
    ),
    [110, 50, 0],
    fromSlot("barrel", barrel)
  );
  add(
    "barrel-nut",
    "Barrel nut",
    BARREL,
    "Threads onto the upper receiver to clamp the barrel in place. The handguard mounts over it.",
    memo("ar/nut", ar.barrelNut),
    [150, 50, 0]
  );
  if (a2) {
    add(
      "gas-block",
      "Front sight base",
      BARREL,
      "Pinned over the gas port: turns gas into the tube, carries the front sight post and caps the handguard.",
      memo(`ar/fsb/${gasX}`, () => ar.frontSightBase(gasX)),
      [150, 50, 0]
    );
    add(
      "delta-ring",
      "Delta ring",
      BARREL,
      "Spring-loaded ring at the receiver that clamps the rear of the two handguard halves.",
      memo("ar/delta", ar.deltaRing),
      [200, 50, 0]
    );
  } else {
    add(
      "gas-block",
      "Gas block",
      BARREL,
      "Sits over the gas port in the barrel and turns the gas up into the gas tube.",
      memo(`ar/gb/${gasX}`, () => ar.gasBlock(gasX)),
      [150, 50, 0]
    );
  }
  add(
    "gas-tube",
    "Gas tube",
    BARREL,
    `Carries gas from the block back to the bolt carrier. This one is ${GAS_NAME[gas]}.`,
    memo(`ar/gt/${gasX}`, () => ar.gasTube(gasX)),
    [60, 95, 0]
  );
  let hgGeo: PartGeo;
  if (hgStyle === "quad") {
    hgGeo = memo(`ar/hg/quad/${hg.p?.len}`, () =>
      ar.handguardQuad(hg.p?.len as number)
    );
  } else if (hgStyle === "mlok") {
    hgGeo = memo(`ar/hg/mlok/${hg.p?.len}`, () =>
      ar.handguardMlok(hg.p?.len as number)
    );
  } else if (a2) {
    const kind = hg.p?.kind as ar.A2Handguard;
    hgGeo = memo(`ar/hg/a2/${kind}/${hgEnd}`, () =>
      ar.handguardA2(kind, hgEnd)
    );
  } else {
    const shape = hgStyle as ar.HgShape;
    hgGeo = memo(`ar/hg/${shape}/${faceR}/${hg.p?.len}`, () =>
      ar.handguardShaped(shape, faceR, hg.p?.len as number)
    );
  }
  add(
    "handguard",
    "Handguard",
    BARREL,
    a2
      ? "Two-piece handguard around the barrel: somewhere to hold that keeps the hand off the hot barrel."
      : "Free-float tube around the barrel: somewhere to hold, and the mounting surface for lights, grips and sights.",
    hgGeo,
    HG_EXPLODE,
    fromSlot("handguard", hg)
  );
  if (covers) {
    const kind = covers.p?.kind as ar.CoverKind;
    const shape: ar.HgShape =
      hgStyle === "mlok" ? "oct" : (hgStyle as ar.HgShape);
    const hl = hg.p?.len as number;
    add(
      "rail-covers",
      "M-LOK rail covers",
      ACC,
      covers.blurb,
      memo(`ar/covers/${kind}/${shape}/${faceR}/${hl}`, () =>
        ar.railCovers(shape, faceR, hl, kind)
      ),
      [HG_EXPLODE[0], HG_EXPLODE[1], HG_EXPLODE[2] + 65],
      fromSlot("railCovers", covers)
    );
  }
  const mzStyle = muzzle.p?.style as ar.MuzzleStyle;
  add(
    "muzzle",
    isCan(muzzle) ? "Suppressor" : "Muzzle device",
    BARREL,
    isCan(muzzle)
      ? "Threads onto the barrel and traps the expanding gas behind baffles, taking the edge off the report."
      : "Threads onto the end of the barrel to tame flash, recoil or sound.",
    memo(`ar/mz/${mzStyle}`, () => ar.muzzleDevice(mzStyle)),
    [180, 50, 0],
    { ...fromSlot("muzzle", muzzle), at: [shoulder, 0, 0] }
  );

  /* lower receiver group */
  add(
    "lower-receiver",
    "Lower receiver",
    LOWER,
    "The serialised part: legally, this is the firearm. Holds the fire control group, magazine and buffer tube.",
    memo("ar/lower", ar.lowerReceiver),
    [0, -50, 0]
  );
  add(
    "pivot-pin",
    "Pivot pin",
    LOWER,
    "Front pin that hinges the upper receiver to the lower.",
    memo("ar/pin/pivot", () => ar.receiverPin(-14, 14)),
    [0, -50, 60]
  );
  add(
    "takedown-pin",
    "Takedown pin",
    LOWER,
    "Rear pin. Push it out and the rifle hinges open for cleaning.",
    memo("ar/pin/takedown", () => ar.receiverPin(-181, 11.5)),
    [0, -50, 60]
  );
  add(
    "bolt-catch",
    "Bolt catch",
    LOWER,
    "Holds the bolt open after the last round. Press the paddle to send it home.",
    memo("ar/boltcatch", ar.boltCatch),
    [0, -50, -55]
  );
  add(
    "mag-catch",
    "Magazine catch",
    LOWER,
    "Button on the right, catch on the left. Press to drop the magazine.",
    memo("ar/magcatch", ar.magCatch),
    [0, -50, 55]
  );
  const guardStyle = guard.p?.style as ar.GuardStyle | "milspec";
  add(
    "trigger-guard",
    "Trigger guard",
    LOWER,
    "Bar under the trigger that keeps it from being bumped.",
    guardStyle === "milspec"
      ? memo("ar/tguard", ar.triggerGuard)
      : memo(`ar/tguard/${guardStyle}`, () =>
          ar.triggerGuardStyled(guardStyle)
        ),
    [0, -95, 0],
    fromSlot("triggerGuard", guard)
  );
  const gripStyle = grip.p?.style as ar.GripStyle;
  add(
    "pistol-grip",
    "Pistol grip",
    LOWER,
    "Firing-hand grip. Angle and thickness are personal preference.",
    memo(`ar/grip/${gripStyle}`, () => ar.pistolGrip(gripStyle)),
    [-25, -115, 0],
    fromSlot("grip", grip)
  );
  if (mag) {
    const style = mag.p?.style as ar.MagStyle;
    const rounds = mag.p?.rounds as number;
    const tint = (mag.p?.tint as ar.MagTint | undefined) ?? "clear";
    add(
      "magazine",
      "Magazine",
      LOWER,
      "Spring-fed box that holds the cartridges and feeds them up into the action.",
      memo(
        `ar/mag/${style}/${rounds}${style === "lancer" ? `/${tint}` : ""}`,
        () => ar.magazine(style, rounds, tint)
      ),
      [0, -200, 0],
      fromSlot("magazine", mag)
    );
  }

  /* fire control group */
  const trigMat = trig.p?.mat as MatKey;
  const trigStyle = trig.p?.style as ar.TriggerStyle | undefined;
  const flat = !!trig.p?.flat;
  add(
    "trigger",
    "Trigger",
    FCG,
    "Pressing it releases the hammer. The sear surface on top is what sets how the pull feels.",
    trigStyle
      ? memo(`ar/trigger/${trigStyle}/${trigMat}`, () =>
          ar.triggerStyled(trigStyle, trigMat)
        )
      : memo(`ar/trigger/${flat}/${trigMat}`, () => ar.trigger(flat, trigMat)),
    [0, -40, 0],
    fromSlot("trigger", trig)
  );
  add(
    "disconnector",
    "Disconnector",
    FCG,
    "Catches the hammer after each shot so the rifle fires once per trigger press.",
    memo("ar/disco", ar.disconnector),
    [0, -34, 0]
  );
  add(
    "hammer",
    "Hammer",
    FCG,
    "Spring-driven; swings forward to strike the firing pin when the trigger releases it.",
    memo("ar/hammer", ar.hammer),
    [0, -20, 0]
  );
  add(
    "fire-control-pins",
    "Trigger and hammer pins",
    FCG,
    "Two pins through the receiver that the trigger and hammer pivot on.",
    memo("ar/fcpins", ar.firePins),
    [0, -50, 48]
  );
  const safetyStyle = safety.p?.style as ar.SafetyStyle | "milspec";
  add(
    "safety-selector",
    "Safety selector",
    FCG,
    safetyStyle === "talonAmbi" || safetyStyle === "badAmbi"
      ? "Levers on both sides. On safe, it blocks the trigger from moving."
      : "Lever on the left side. On safe, it blocks the trigger from moving.",
    safetyStyle === "milspec"
      ? memo("ar/safety", ar.safetySelector)
      : memo(`ar/safety/${safetyStyle}`, () => ar.safetyStyled(safetyStyle)),
    [0, -50, -55],
    fromSlot("safety", safety)
  );

  /* buffer system and stock */
  const stockStyle = stock.p?.style as ar.StockStyle;
  const rifleStock = stockStyle === "a2";
  if (!rifleStock) {
    const plateStyle = plate?.p?.style as ar.EndPlateStyle | undefined;
    add(
      "end-plate",
      plate ? "Sling end plate" : "Receiver end plate",
      BUFFER,
      plate
        ? "Keyed plate that stops the buffer tube from rotating, with a rear sling point built in."
        : "Keyed plate that stops the buffer tube from rotating.",
      plateStyle
        ? memo(`ar/endplate/${plateStyle}`, () => ar.endPlateStyled(plateStyle))
        : memo("ar/endplate", ar.endPlate),
      [-22, -50, 0],
      plate ? fromSlot("endPlate", plate) : {}
    );
    add(
      "castle-nut",
      "Castle nut",
      BUFFER,
      "Locks the buffer tube to the lower receiver.",
      memo("ar/castle", ar.castleNut),
      [-44, -50, 0]
    );
  }
  add(
    "buffer-tube",
    rifleStock ? "Rifle buffer tube" : "Buffer tube",
    BUFFER,
    rifleStock
      ? "Full-length rifle receiver extension; the fixed stock slides over it and is screwed to its end."
      : "Receiver extension. The buffer and spring ride inside it and the stock slides over it.",
    rifleStock
      ? memo("ar/tube/rifle", ar.rifleBufferTube)
      : memo("ar/tube", ar.bufferTube),
    [-70, -50, 0]
  );
  add(
    "buffer",
    "Buffer",
    BUFFER,
    "Weighted piston behind the bolt carrier that soaks up its rearward travel.",
    rifleStock
      ? memo("ar/buffer/rifle", ar.rifleBuffer)
      : memo("ar/buffer", ar.buffer),
    [-10, 15, 0]
  );
  add(
    "buffer-spring",
    "Buffer spring",
    BUFFER,
    "Action spring: returns the bolt carrier forward to chamber the next round.",
    rifleStock
      ? memo("ar/spring/rifle", ar.rifleBufferSpring)
      : memo("ar/spring", ar.bufferSpring),
    [rifleStock ? -165 : -115, 15, 0]
  );
  add(
    "stock",
    "Stock",
    BUFFER,
    rifleStock
      ? "Fixed rifle stock: one length of pull, solid as a rock."
      : "Shoulders the rifle. Collapsible stocks adjust length of pull to the shooter.",
    memo(`ar/stock/${stockStyle}`, () => ar.stock(stockStyle)),
    [rifleStock ? -300 : -260, -50, 0],
    fromSlot("stock", stock)
  );

  /* accessories ------------------------------------------------------ */
  /** Nearest rail slot centre at or behind / at or ahead of x (slots sit on 5 mod 10). */
  const snapDown = (x: number) => Math.floor((x - 5) / 10) * 10 + 5;
  const snapUp = (x: number) => Math.ceil((x - 5) / 10) * 10 + 5;
  const snap = (x: number) => Math.round((x - 5) / 10) * 10 + 5;

  /** Clamp a seat position so the mount footprint stays inside [x0, x1]. */
  const seatOn = (
    slot: string,
    seat: number,
    span: [number, number],
    x0: number,
    x1: number
  ) => {
    const lo = Math.ceil((x0 - span[0] - seat) / 10);
    const hi = Math.floor((x1 - span[1] - seat) / 10);
    const min = Math.min(lo, 0);
    const max = Math.max(hi, 0);
    const steps = Math.max(min, Math.min(max, build.offsets[slot] ?? 0));
    return { x: seat + steps * 10, travel: { min, max } };
  };

  const optic = pick(build, "optic");
  if (optic) {
    const m = accessory(optic.p?.model as string);
    const s = seatOn("optic", snap(optic.p?.seat as number), m.span, -194, -2);
    add("optic", "Optic", ACC, optic.blurb, m.geo, [0, 140, 0], {
      ...fromSlot("optic", optic),
      at: [s.x, ar.AR.RAIL_TOP, 0],
      travel: s.travel,
      emitters: m.emitters,
    });
  }

  const magnifier = pick(build, "magnifier");
  if (magnifier && optic?.tags?.includes("dot")) {
    const m = accessory(magnifier.p?.model as string);
    const s = seatOn(
      "magnifier",
      snap(magnifier.p?.seat as number),
      m.span,
      -194,
      -2
    );
    add("magnifier", "Magnifier", ACC, magnifier.blurb, m.geo, [0, 140, 0], {
      ...fromSlot("magnifier", magnifier),
      at: [s.x, ar.AR.RAIL_TOP, 0],
      travel: s.travel,
    });
  }

  const irons = pick(build, "sights");
  let frontSightRear = hgEnd;
  // a folded front sight lies back along the rail, past its own footprint
  let frontSightReach = 2;
  if (irons) {
    // folding sights stow when a magnified optic or magnifier would be looking through them
    const fold =
      !!irons.tags?.includes("flip") &&
      (!!optic?.tags?.includes("magnified") || !!magnifier);
    const base = irons.p?.model as string;
    const suffix = fold ? "-folded" : "";
    const rear = accessory(`${base}-rear${suffix}`);
    const rearX = snapUp(-194 - rear.span[0]);
    add(
      "rear-sight",
      "Rear sight",
      ACC,
      `Rear aperture of the ${irons.name}.${fold ? " Folded flat under the optic." : ""}${a2 ? " It sights over the front sight base's post." : ""}`,
      rear.geo,
      [0, 140, 0],
      { ...fromSlot("sights", irons), at: [rearX, ar.AR.RAIL_TOP, 0] }
    );
    // a two-piece handguard has no top rail; the front sight base is the front sight
    if (!a2) {
      const front = accessory(`${base}-front${suffix}`);
      const frontX = snapDown(hgEnd - 3 - front.span[1]);
      frontSightRear = frontX + front.span[0];
      if (fold) frontSightReach = 9;
      add(
        "front-sight",
        "Front sight",
        ACC,
        `Front post of the ${irons.name}. The further forward it sits, the longer the sight radius.`,
        front.geo,
        [60, 318, 0],
        { at: [frontX, ar.AR.RAIL_TOP, 0] }
      );
    }
  }

  const laser = pick(build, "laser");
  if (laser && !a2) {
    const m = accessory(laser.p?.model as string);
    const seat = snapDown(frontSightRear - m.span[1] - frontSightReach - 4);
    const s = seatOn(
      "laser",
      seat,
      m.span,
      ar.AR.HG_START + 4,
      frontSightRear - frontSightReach
    );
    add("laser", "Laser", ACC, laser.blurb, m.geo, [60, 318, 0], {
      ...fromSlot("laser", laser),
      at: [s.x, ar.AR.RAIL_TOP, 0],
      travel: s.travel,
      emitters: m.emitters,
    });
  }

  /** Side and bottom accessories need a Picatinny section on an M-LOK handguard. */
  const mountOnHandguard = (
    slot: string,
    product: Product,
    name: string,
    roll: number,
    seat: number,
    explode: Vec3,
    railSlots: number
  ) => {
    const m = accessory(product.p?.model as string);
    const s = seatOn(slot, seat, m.span, ar.AR.HG_START + 40, hgEnd - 2);
    const rad = (roll * Math.PI) / 180;
    const place = (r: number): Vec3 => [
      s.x,
      r * Math.cos(rad),
      r * Math.sin(rad),
    ];
    let radius = ar.QUAD_SIDE_TOP;
    if (hgStyle !== "quad") {
      radius = faceR + ar.MLOK_RAIL_H;
      add(
        `${slot}-rail`,
        "M-LOK rail section",
        ACC,
        `Short Picatinny section bolted into the M-LOK slots so the ${name.toLowerCase()} has something to clamp to.`,
        memo(`ar/mlokrail/${railSlots}`, () => ar.mlokRail(railSlots)),
        // halfway between the handguard and the accessory it carries
        [
          (HG_EXPLODE[0] + explode[0]) / 2,
          (HG_EXPLODE[1] + explode[1]) / 2,
          (HG_EXPLODE[2] + explode[2]) / 2,
        ],
        { at: place(faceR), roll }
      );
    }
    add(slot, name, ACC, product.blurb, m.geo, explode, {
      ...fromSlot(slot, product),
      at: place(radius),
      roll,
      travel: s.travel,
      emitters: m.emitters,
    });
  };

  const accessoriesFit = hgTakesAccessories(hg);
  const light = pick(build, "light");
  if (light && accessoriesFit) {
    mountOnHandguard(
      "light",
      light,
      "Weapon light",
      90,
      snap(hgEnd + (light.p?.seat as number)),
      [60, 250, 100],
      5
    );
  }
  const foregrip = pick(build, "foregrip");
  if (foregrip && accessoriesFit) {
    mountOnHandguard(
      "foregrip",
      foregrip,
      "Foregrip",
      180,
      snap(ar.AR.HG_START + Math.min(hgLen * 25.4 * 0.56, hgLen * 25.4 - 70)),
      [60, 205, 0],
      7
    );
  }
  const bipod = pick(build, "bipod");
  if (bipod && accessoriesFit) {
    mountOnHandguard(
      "bipod",
      bipod,
      "Bipod",
      180,
      snap(hgEnd - 32),
      [60, 215, -150],
      5
    );
  }

  /* sling: front swivel on the handguard's left face, rear on the end plate or the stock */
  const stockHalf = ar.stockHalf(stockStyle);
  const slingFront: Vec3 = [hgEnd - 30, -6, -(faceR + 6)];
  const slingRear: Vec3 =
    plate && !rifleStock
      ? [-226, -4, -28]
      : [rifleStock ? -420 : -330, rifleStock ? -40 : -34, -(stockHalf + 5)];
  if (slingPick) {
    const style = slingPick.p?.style as ar.SlingStyle;
    const key = [...slingFront, ...slingRear]
      .map((v) => v.toFixed(1))
      .join(",");
    add(
      "sling",
      "Sling",
      ACC,
      slingPick.blurb,
      memo(`ar/sling/${style}/${key}`, () =>
        ar.sling(slingFront, slingRear, style)
      ),
      [0, -40, -240],
      fromSlot("sling", slingPick)
    );
  }

  /* notes ------------------------------------------------------------ */
  if (len < 16) {
    notes.push(
      barrel.tags?.includes("pinweld")
        ? {
            level: "warn",
            text: `A ${len}" barrel is under the 16" federal minimum for a rifle unless the muzzle device is permanently pinned and welded to bring it to length.`,
          }
        : {
            level: "warn",
            text: `A ${len}" barrel with a stock is a short-barreled rifle under the National Firearms Act and needs an approved ATF registration before it is assembled.`,
          }
    );
  }
  if (muzzle.tags?.includes("nfa")) {
    notes.push({
      level: "warn",
      text: "Suppressors are NFA items: they transfer through a licensed dealer with ATF approval, and are not legal in every state.",
    });
  }
  if (mag?.tags?.includes("hicap")) {
    notes.push({
      level: "info",
      text: `Some states cap magazine capacity at 10 or 15 rounds. Check local law before ordering the ${mag.name}.`,
    });
  }
  if (barrel.p?.cal === "300blk") {
    notes.push({
      level: "info",
      text: ".300 BLK barrels use the standard bolt and magazines, but mark the magazines: a .300 BLK round chambered in a 5.56 rifle can destroy it.",
    });
  }

  /* anchors: every empty slot's marker sits on the face its part would mount to */
  // side and bottom accessories sit on the quad rail tops, or on the M-LOK face
  const out = (hgStyle === "quad" ? ar.QUAD_SIDE_TOP : faceR) + 10;
  const exposed = shoulder - hgEnd;
  const anchors = slotAnchors(slots, parts, {
    sides: {
      stock: "top",
      grip: "bottom",
      magazine: "bottom",
      muzzle: "top",
      foregrip: "top",
      bipod: "top",
      light: "top",
      safety: "left",
      triggerGuard: "bottom",
      endPlate: "left",
      sling: "bottom",
    },
    // the barrel, bolt carrier and small parts are mostly hidden, so their markers sit where they show
    fixed: {
      barrel:
        exposed > 40 ? [(hgEnd + shoulder) / 2, 18, 0] : [hgEnd - 25, 0, -out],
      handguard: [hgEnd * 0.42, 4, faceR + 11],
      bcg: [-80, -2, 24],
      // on the T-handle, clear of the rear sight and magnifier markers on the rail
      chargingHandle: [-205, 20, 30],
      trigger: [-100, -55, 14],
      dustCover: [-118, -24, 27],
      railCovers: [hgEnd * 0.3, -out * 0.72, out * 0.72],
    },
    empty: {
      magazine: [-25, -100, 0],
      optic: [-65, 44, 0],
      magnifier: [-140, 44, 0],
      sights: [-185, 44, 0],
      light: [hgEnd - 60, 0, out],
      laser: [hgEnd - 90, ar.AR.RAIL_TOP + 12, 0],
      foregrip: [hgEnd * 0.56, -out, 0],
      bipod: [hgEnd - 32, -out, 0],
      endPlate: [-216, 2, -30],
      sling: [rifleStock ? -420 : -330, -34, -(stockHalf + 12)],
    },
  });

  return { parts, notes, anchors };
}

export const AR15: PlatformDef = {
  id: "ar15",
  name: "AR-15 rifle",
  short: "AR-15",
  blurb: "Direct-impingement 5.56 rifle, the most modular platform there is.",
  slots,
  finishZones: [
    {
      id: "receiver",
      label: "Receivers",
      options: ["black", "fde", "odg", "bronze", "tungsten"],
      defaultId: "black",
    },
    {
      id: "handguard",
      label: "Handguard",
      options: ["black", "fde", "odg", "bronze", "tungsten"],
      defaultId: "black",
    },
    {
      id: "furniture",
      label: "Furniture",
      options: ["black", "fde", "odg", "wolf"],
      defaultId: "black",
    },
  ],
  groups: [UPPER, BCG, BARREL, LOWER, FCG, BUFFER, ACC],
  base: {
    label: "Receiver set and small parts",
    detail:
      "Stripped upper and lower, lower parts kit, buffer kit, gas block and tube",
    price: 330,
  },
  blocked,
  reconcile,
  assemble,
};
