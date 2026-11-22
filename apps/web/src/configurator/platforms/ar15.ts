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

/* ------------------------------------------------------------------ */
/* catalog                                                             */
/* ------------------------------------------------------------------ */

const GAS_X = { carbine: 190, mid: 240, rifle: 318 } as const;
type Gas = keyof typeof GAS_X;

const barrels: Product[] = [
  {
    id: "bbl-105",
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
    p: { len: 10.5, gas: "carbine", mat: "steel" },
  },
  {
    id: "bbl-145",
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
    p: { len: 14.5, gas: "mid", mat: "steel" },
  },
  {
    id: "bbl-16",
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
    p: { len: 16, gas: "mid", mat: "steel" },
  },
  {
    id: "bbl-18",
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
    p: { len: 18, gas: "rifle", mat: "stainless" },
  },
  {
    id: "bbl-20",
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
    p: { len: 20, gas: "rifle", mat: "steel" },
  },
];

const handguards: Product[] = [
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
    p: { style: "mlok", len: 9.25 },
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
    p: { style: "mlok", len: 13.4 },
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
    p: { style: "mlok", len: 15 },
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
];

const muzzles: Product[] = [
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
    brand: "SureFire",
    name: "SOCOM556-RC2 suppressor",
    price: 1100,
    blurb: "Duty-grade 5.56 suppressor.",
    specs: [
      ["Length", '6.4"'],
      ["Diameter", '1.5"'],
    ],
    tags: ["nfa"],
    p: { style: "suppressor" },
  },
];

const stocks: Product[] = [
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
    blurb: "Collapsible stock with a friction lock that takes out the wobble.",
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
];

const grips: Product[] = [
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
];

const magazines: Product[] = [
  {
    id: "mag-pmag30",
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
    brand: "Okay Industries",
    name: "SureFeed E2 aluminum",
    price: 13,
    blurb: "Classic GI-pattern aluminum magazine.",
    specs: [["Capacity", "30"]],
    tags: ["hicap"],
    p: { style: "usgi", rounds: 30 },
  },
];

const triggers: Product[] = [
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
];

const chargingHandles: Product[] = [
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
];

const bcgs: Product[] = [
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
];

const optics: Product[] = [
  {
    id: "op-510c",
    brand: "Holosun",
    name: "HS510C",
    price: 310,
    blurb:
      "Open reflex sight with a huge window, solar backup and a 2 MOA dot / 65 MOA ring.",
    specs: [
      ["Type", "Open reflex"],
      ["Reticle", "2 MOA dot + 65 MOA ring"],
      ["Battery", "CR2032, 50,000 h"],
    ],
    tags: ["dot"],
    p: { model: "holosun-510c", seat: -65 },
  },
  {
    id: "op-403b",
    brand: "Holosun",
    name: "HS403B micro dot",
    price: 180,
    blurb: "Budget micro red dot that punches above its price.",
    specs: [
      ["Type", "Tube red dot"],
      ["Reticle", "2 MOA dot"],
      ["Battery", "CR2032, 50,000 h"],
    ],
    tags: ["dot"],
    p: { model: "holosun-403b", seat: -65 },
  },
  {
    id: "op-exps3",
    brand: "EOTech",
    name: "EXPS3-0",
    price: 770,
    blurb:
      "Holographic sight with a 68 MOA ring and 1 MOA dot; night-vision compatible.",
    specs: [
      ["Type", "Holographic"],
      ["Reticle", "1 MOA dot + 68 MOA ring"],
      ["Battery", "CR123, 1,000 h"],
    ],
    tags: ["dot"],
    p: { model: "eotech-exps3", seat: -70 },
  },
  {
    id: "op-t2",
    brand: "Aimpoint",
    name: "Micro T-2",
    price: 880,
    blurb: "The benchmark micro red dot. Leave it on for five years.",
    specs: [
      ["Type", "Tube red dot"],
      ["Reticle", "2 MOA dot"],
      ["Battery", "CR2032, 50,000 h"],
    ],
    tags: ["dot"],
    p: { model: "aimpoint-t2", seat: -65 },
  },
  {
    id: "op-mro",
    brand: "Trijicon",
    name: "MRO",
    price: 480,
    blurb:
      "Large objective for a wide field of view; top-mounted brightness dial works with either hand.",
    specs: [
      ["Type", "Tube red dot"],
      ["Reticle", "2 MOA dot"],
      ["Battery", "CR2032, 5 years"],
    ],
    tags: ["dot"],
    p: { model: "trijicon-mro", seat: -65 },
  },
  {
    id: "op-acog",
    brand: "Trijicon",
    name: "ACOG TA31 4x32",
    price: 1300,
    blurb:
      "Fixed 4x combat optic lit by fibre optic and tritium. No battery, ever.",
    specs: [
      ["Type", "Prism scope"],
      ["Magnification", "4x"],
      ["Illumination", "Fibre optic + tritium"],
    ],
    tags: ["magnified"],
    p: { model: "trijicon-acog", seat: -105 },
  },
  {
    id: "op-razor",
    brand: "Vortex",
    name: "Razor HD Gen II-E 1-6x24",
    price: 1400,
    blurb:
      "Low-power variable: true 1x for close work, 6x to reach out. Shown in a cantilever mount.",
    specs: [
      ["Type", "LPVO"],
      ["Magnification", "1-6x"],
      ["Tube", "30 mm"],
      ["Focal plane", "Second"],
    ],
    tags: ["magnified"],
    p: { model: "vortex-razor-lpvo", seat: -78 },
  },
];

const magnifiers: Product[] = [
  {
    id: "mg-hm3x",
    brand: "Holosun",
    name: "HM3X magnifier",
    price: 190,
    blurb: "3x magnifier on a flip-to-side mount. Sits behind a red dot.",
    specs: [["Magnification", "3x"]],
    p: { model: "holosun-hm3x", seat: -135 },
  },
  {
    id: "mg-g33",
    brand: "EOTech",
    name: "G33 magnifier",
    price: 590,
    blurb: "Compact 3x magnifier with a quick-detach switch-to-side mount.",
    specs: [["Magnification", "3x"]],
    p: { model: "eotech-g33", seat: -135 },
  },
];

const sights: Product[] = [
  {
    id: "si-mbus",
    brand: "Magpul",
    name: "MBUS Gen 2 flip-up set",
    price: 95,
    blurb: "Spring-loaded polymer backup sights, front and rear.",
    tags: ["flip"],
    p: { model: "mbus" },
  },
  {
    id: "si-mbuspro",
    brand: "Magpul",
    name: "MBUS Pro steel flip-up set",
    price: 190,
    blurb: "All-steel folding sights that sit very low when stowed.",
    tags: ["flip"],
    p: { model: "mbuspro" },
  },
  {
    id: "si-fixed",
    brand: "Daniel Defense",
    name: "Fixed front and rear sight set",
    price: 160,
    blurb: "Always-up iron sights with no moving parts to fail.",
    p: { model: "fixed" },
  },
];

const lights: Product[] = [
  {
    id: "li-m600",
    brand: "SureFire",
    name: "M600DF Scout Light",
    price: 330,
    blurb:
      "1,500-lumen weapon light, the one everyone else is measured against.",
    specs: [
      ["Output", "1,500 lm"],
      ["Battery", "18650 / 2x CR123"],
    ],
    p: { model: "surefire-m600", seat: -62 },
  },
  {
    id: "li-protac",
    brand: "Streamlight",
    name: "ProTac Rail Mount HL-X",
    price: 135,
    blurb:
      "1,000 lumens with a remote switch included, at a third of the price.",
    specs: [
      ["Output", "1,000 lm"],
      ["Battery", "2x CR123"],
    ],
    p: { model: "streamlight-protac", seat: -66 },
  },
];

const lasers: Product[] = [
  {
    id: "la-dbal",
    brand: "Steiner",
    name: "DBAL-A3 (civilian)",
    price: 1650,
    blurb:
      "Visible green laser plus eye-safe IR laser and illuminator for night vision.",
    specs: [
      ["Visible laser", "Green, class 3R"],
      ["IR", "Class 1 pointer + illuminator"],
    ],
    p: { model: "steiner-dbal", seat: -78 },
  },
  {
    id: "la-ls117",
    brand: "Holosun",
    name: "LS117G green laser",
    price: 230,
    blurb: "Compact visible green laser that clamps to any rail.",
    specs: [["Laser", "Green, class 3R"]],
    p: { model: "holosun-ls117", seat: -70 },
  },
];

const foregrips: Product[] = [
  {
    id: "fg-afg",
    brand: "Magpul",
    name: "AFG-2 angled fore grip",
    price: 35,
    blurb:
      "Angled grip that puts the support hand high and in line with the bore.",
    p: { model: "magpul-afg" },
  },
  {
    id: "fg-vert",
    brand: "BCM",
    name: "Vertical Grip Mod 3",
    price: 20,
    blurb: "Short vertical grip, used as much as a hand stop as a handle.",
    p: { model: "vertical-grip" },
  },
  {
    id: "fg-stop",
    brand: "Magpul",
    name: "Hand stop kit",
    price: 20,
    blurb: "Low-profile index point for a consistent support-hand position.",
    p: { model: "hand-stop" },
  },
];

const bipods: Product[] = [
  {
    id: "bp-magpul",
    brand: "Magpul",
    name: "Bipod",
    price: 110,
    blurb: "Polymer bipod with pan, tilt and seven leg positions.",
    p: { model: "magpul-bipod" },
  },
  {
    id: "bp-harris",
    brand: "Harris",
    name: 'S-BRM 6-9" bipod',
    price: 120,
    blurb: "Spring-loaded steel bipod with notched legs and swivel.",
    p: { model: "harris-bipod" },
  },
];

const CORE = "Core parts";
const SIGHTS = "Optics & sights";
const LIGHTS = "Lights & lasers";
const SUPPORT = "Grips & support";

const slots: SlotDef[] = [
  {
    id: "barrel",
    label: "Barrel",
    section: CORE,
    options: barrels,
    defaultId: "bbl-16",
    optional: false,
  },
  {
    id: "handguard",
    label: "Handguard",
    section: CORE,
    options: handguards,
    defaultId: "hg-mlok-15",
    optional: false,
  },
  {
    id: "muzzle",
    label: "Muzzle device",
    section: CORE,
    options: muzzles,
    defaultId: "mz-a2",
    optional: false,
  },
  {
    id: "stock",
    label: "Stock",
    section: CORE,
    options: stocks,
    defaultId: "st-ctr",
    optional: false,
  },
  {
    id: "grip",
    label: "Pistol grip",
    section: CORE,
    options: grips,
    defaultId: "gr-moe",
    optional: false,
  },
  {
    id: "magazine",
    label: "Magazine",
    section: CORE,
    options: magazines,
    defaultId: "mag-pmag30",
    optional: true,
  },
  {
    id: "trigger",
    label: "Trigger",
    section: CORE,
    options: triggers,
    defaultId: "tr-milspec",
    optional: false,
  },
  {
    id: "bcg",
    label: "Bolt carrier group",
    section: CORE,
    options: bcgs,
    defaultId: "bcg-phos",
    optional: false,
  },
  {
    id: "chargingHandle",
    label: "Charging handle",
    section: CORE,
    options: chargingHandles,
    defaultId: "ch-milspec",
    optional: false,
  },
  {
    id: "optic",
    label: "Optic",
    section: SIGHTS,
    options: optics,
    defaultId: "op-510c",
    optional: true,
  },
  {
    id: "magnifier",
    label: "Magnifier",
    section: SIGHTS,
    options: magnifiers,
    defaultId: null,
    optional: true,
    hint: "Flips in behind a red dot or holographic sight.",
  },
  {
    id: "sights",
    label: "Iron sights",
    section: SIGHTS,
    options: sights,
    defaultId: "si-mbus",
    optional: true,
  },
  {
    id: "light",
    label: "Weapon light",
    section: LIGHTS,
    options: lights,
    defaultId: "li-m600",
    optional: true,
  },
  {
    id: "laser",
    label: "Laser",
    section: LIGHTS,
    options: lasers,
    defaultId: null,
    optional: true,
  },
  {
    id: "foregrip",
    label: "Foregrip",
    section: SUPPORT,
    options: foregrips,
    defaultId: "fg-afg",
    optional: true,
  },
  {
    id: "bipod",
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

const hgEndX = (hg: Product) => ar.AR.HG_START + (hg.p?.len as number) * 25.4;

function handguardFit(barrel: Product, hg: Product): string | null {
  const len = barrel.p?.len as number;
  const gasX = GAS_X[barrel.p?.gas as Gas];
  const end = hgEndX(hg);
  if (end > ar.muzzleShoulderX(len) + 2) {
    return `Too long for a ${len}" barrel`;
  }
  if (end < gasX + 18) {
    return `Too short to cover the ${barrel.p?.gas} gas block`;
  }
  return null;
}

function blocked(
  build: Build,
  slotId: string,
  product: Product
): string | null {
  if (slotId === "handguard") {
    const barrel = pick(build, "barrel");
    return barrel ? handguardFit(barrel, product) : null;
  }
  if (slotId === "magnifier") {
    const optic = pick(build, "optic");
    if (!optic) return "Needs a red dot in front of it";
    if (!optic.tags?.includes("dot")) return `Not used with the ${optic.name}`;
  }
  return null;
}

function reconcile(build: Build): { build: Build; changes: string[] } {
  const changes: string[] = [];
  const picks = { ...build.picks };
  const next = { ...build, picks };

  const barrel = pick(next, "barrel");
  const hg = pick(next, "handguard");
  if (barrel && hg && handguardFit(barrel, hg)) {
    const fits = handguards.filter((h) => !handguardFit(barrel, h));
    // longest rail of the same style first, then the longest of any style
    const best =
      fits
        .filter((h) => h.p?.style === hg.p?.style)
        .sort((a, b) => hgEndX(b) - hgEndX(a))[0] ??
      fits.sort((a, b) => hgEndX(b) - hgEndX(a))[0];
    if (best) {
      picks.handguard = best.id;
      changes.push(
        `Handguard changed to the ${best.name} to fit the ${barrel.p?.len}" barrel.`
      );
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

  const len = barrel.p?.len as number;
  const gas = barrel.p?.gas as Gas;
  const gasX = GAS_X[gas];
  const hgStyle = hg.p?.style as "mlok" | "quad";
  const hgLen = hg.p?.len as number;
  const hgEnd = hgEndX(hg);
  const shoulder = ar.muzzleShoulderX(len);
  const bcgMat = bcg.p?.mat as MatKey;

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
  add(
    "dust-cover",
    "Ejection port cover",
    UPPER,
    "Spring-loaded door that keeps dirt out of the action. Pops open on the first shot.",
    memo("ar/dust", ar.dustCover),
    [0, 40, 60]
  );
  add(
    "charging-handle",
    "Charging handle",
    UPPER,
    "Pulled to the rear to draw the bolt back by hand: loading, unloading, clearing stoppages.",
    memo(`ar/ch/${ch.p?.ambi}`, () => ar.chargingHandle(!!ch.p?.ambi)),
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
    memo(`ar/bolt/${bcgMat}`, () => ar.bolt(bcgMat)),
    [-215, 50, 0]
  );
  add(
    "cam-pin",
    "Cam pin",
    BCG,
    "Rides in a curved slot in the carrier and turns the bolt to lock and unlock it.",
    memo(`ar/cam/${bcgMat}`, () => ar.camPin(bcgMat)),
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
  add(
    "barrel",
    "Barrel",
    BARREL,
    "Rifled tube the bullet travels down. Length sets velocity and handling; the gas port bleeds off pressure to cycle the action.",
    memo(`ar/barrel/${len}/${gas}/${barrelMat}`, () =>
      ar.barrel(len, gasX, barrelMat)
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
  add(
    "gas-block",
    "Gas block",
    BARREL,
    "Sits over the gas port in the barrel and turns the gas up into the gas tube.",
    memo(`ar/gb/${gasX}`, () => ar.gasBlock(gasX)),
    [150, 50, 0]
  );
  add(
    "gas-tube",
    "Gas tube",
    BARREL,
    `Carries gas from the block back to the bolt carrier. This one is ${gas === "mid" ? "mid-length" : `${gas}-length`}.`,
    memo(`ar/gt/${gasX}`, () => ar.gasTube(gasX)),
    [60, 95, 0]
  );
  add(
    "handguard",
    "Handguard",
    BARREL,
    "Free-float tube around the barrel: somewhere to hold, and the mounting surface for lights, grips and sights.",
    memo(`ar/hg/${hgStyle}/${hgLen}`, () =>
      hgStyle === "quad" ? ar.handguardQuad(hgLen) : ar.handguardMlok(hgLen)
    ),
    HG_EXPLODE,
    fromSlot("handguard", hg)
  );
  const mzStyle = muzzle.p?.style as ar.MuzzleStyle;
  add(
    "muzzle",
    "Muzzle device",
    BARREL,
    "Threads onto the end of the barrel to tame flash, recoil or sound.",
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
  add(
    "trigger-guard",
    "Trigger guard",
    LOWER,
    "Bar under the trigger that keeps it from being bumped.",
    memo("ar/tguard", ar.triggerGuard),
    [0, -95, 0]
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
    add(
      "magazine",
      "Magazine",
      LOWER,
      "Spring-fed box that holds the cartridges and feeds them up into the action.",
      memo(`ar/mag/${style}/${rounds}`, () => ar.magazine(style, rounds)),
      [0, -200, 0],
      fromSlot("magazine", mag)
    );
  }

  /* fire control group */
  const flat = !!trig.p?.flat;
  const trigMat = trig.p?.mat as MatKey;
  add(
    "trigger",
    "Trigger",
    FCG,
    "Pressing it releases the hammer. The sear surface on top is what sets how the pull feels.",
    memo(`ar/trigger/${flat}/${trigMat}`, () => ar.trigger(flat, trigMat)),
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
  add(
    "safety-selector",
    "Safety selector",
    FCG,
    "Lever on the left side. On safe, it blocks the trigger from moving.",
    memo("ar/safety", ar.safetySelector),
    [0, -50, -55]
  );

  /* buffer system and stock */
  add(
    "end-plate",
    "Receiver end plate",
    BUFFER,
    "Keyed plate that stops the buffer tube from rotating.",
    memo("ar/endplate", ar.endPlate),
    [-22, -50, 0]
  );
  add(
    "castle-nut",
    "Castle nut",
    BUFFER,
    "Locks the buffer tube to the lower receiver.",
    memo("ar/castle", ar.castleNut),
    [-44, -50, 0]
  );
  add(
    "buffer-tube",
    "Buffer tube",
    BUFFER,
    "Receiver extension. The buffer and spring ride inside it and the stock slides over it.",
    memo("ar/tube", ar.bufferTube),
    [-70, -50, 0]
  );
  add(
    "buffer",
    "Buffer",
    BUFFER,
    "Weighted piston behind the bolt carrier that soaks up its rearward travel.",
    memo("ar/buffer", ar.buffer),
    [-10, 15, 0]
  );
  add(
    "buffer-spring",
    "Buffer spring",
    BUFFER,
    "Action spring: returns the bolt carrier forward to chamber the next round.",
    memo("ar/spring", ar.bufferSpring),
    [-115, 15, 0]
  );
  const stockStyle = stock.p?.style as ar.StockStyle;
  add(
    "stock",
    "Stock",
    BUFFER,
    "Shoulders the rifle. Collapsible stocks adjust length of pull to the shooter.",
    memo(`ar/stock/${stockStyle}`, () => ar.stock(stockStyle)),
    [-260, -50, 0],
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
    const front = accessory(`${base}-front${suffix}`);
    const rearX = snapUp(-194 - rear.span[0]);
    const frontX = snapDown(hgEnd - 3 - front.span[1]);
    frontSightRear = frontX + front.span[0];
    if (fold) frontSightReach = 9;
    add(
      "rear-sight",
      "Rear sight",
      ACC,
      `Rear aperture of the ${irons.name}.${fold ? " Folded flat under the optic." : ""}`,
      rear.geo,
      [0, 140, 0],
      { ...fromSlot("sights", irons), at: [rearX, ar.AR.RAIL_TOP, 0] }
    );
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

  const laser = pick(build, "laser");
  if (laser) {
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
    if (hgStyle === "mlok") {
      radius = MLOK_FACE + ar.MLOK_RAIL_H;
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
        { at: place(MLOK_FACE), roll }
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

  const light = pick(build, "light");
  if (light) {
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
  if (foregrip) {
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
  if (bipod) {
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
  if (laser?.id === "la-dbal") {
    notes.push({
      level: "info",
      text: "The civilian DBAL-A3 uses an eye-safe Class 1 IR laser; full-power units are restricted to government sales.",
    });
  }

  return { parts, notes };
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
