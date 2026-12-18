import { partTitle } from "../catalog/title";
import { accessory } from "../geometry/accessories";
import * as ba from "../geometry/bolt";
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
import { BIPODS, RIFLE_OPTICS, tag } from "./shared";

/* ------------------------------------------------------------------ */
/* catalog                                                             */
/* ------------------------------------------------------------------ */

const stocks: Product[] = tag(
  [
    {
      id: "ba-st-hogue",
      brand: "Hogue",
      name: "OverMolded stock, pillar bed",
      price: 120,
      blurb:
        "Rubber-skinned synthetic sporter stock with aluminium pillars; grippy in the wet and quiet against brush.",
      p: { style: "hogue", size: "full" },
    },
    {
      id: "ba-st-boyds",
      brand: "Boyds",
      name: "Classic walnut stock",
      price: 210,
      blurb:
        "Traditional straight-comb hunting stock in walnut, with a raised cheekpiece on the left.",
      tags: ["wood", "sporter-channel"],
      p: { style: "classic", size: "full", wood: "walnut" },
    },
    {
      id: "ba-st-hunter",
      brand: "Magpul",
      name: "Hunter 700 stock",
      price: 330,
      blurb:
        "Reinforced polymer stock with a near-vertical grip, spacer-adjustable length of pull and M-LOK slots under the forend.",
      tags: ["aics"],
      p: { style: "hunter", size: "full" },
    },
    {
      id: "ba-st-krg",
      brand: "KRG",
      name: "Bravo chassis",
      price: 480,
      blurb:
        "Precision chassis with an adjustable cheek riser, a vertical grip, length-of-pull spacers and an M-LOK forend.",
      tags: ["aics", "chassis"],
      p: { style: "chassis", size: "full" },
    },
    {
      id: "bx-mdt-acc-elite-sa",
      brand: "MDT",
      name: "MDT ACC Elite chassis system, Remington 700 short action",
      price: 1500,
      blurb:
        "Full-length aluminium competition chassis with a long ARCA forend and a tool-less adjustable skeleton buttstock.",
      tags: ["aics", "chassis"],
      p: { style: "acc", size: "full" },
    },
    {
      id: "bx-mdt-xrs-sa",
      brand: "MDT",
      name: "MDT XRS chassis system, Remington 700 short action",
      price: 600,
      blurb:
        "Aluminium core with polymer side panels, a fixed butt with spacers and a short, light forend.",
      tags: ["aics", "chassis"],
      p: { style: "xrs", size: "full" },
    },
    {
      id: "bx-mdt-lss-gen3-tactical-sa",
      brand: "MDT",
      name: "MDT LSS Gen 3 Tactical chassis, Remington 700 short action",
      price: 700,
      blurb:
        "Chassis with an M-LOK forend and a fully adjustable precision stock on a buffer-tube style extension.",
      tags: ["aics", "chassis"],
      p: { style: "lss", size: "full" },
    },
    {
      id: "bx-mdt-lss-gen3-competitor-sa",
      brand: "MDT",
      name: "MDT LSS Gen 3 Competitor chassis, Remington 700 short action",
      price: 800,
      blurb:
        "Competition version of the LSS with a long ARCA rail under the forend for barricades and tripods.",
      tags: ["aics", "chassis"],
      p: { style: "lsscomp", size: "full" },
    },
    {
      id: "bx-magpul-pro700-sa",
      brand: "Magpul",
      name: "Magpul Pro 700 chassis stock, Remington 700 short action",
      price: 900,
      blurb:
        "Billet aluminium skeleton clad in polymer, with an integrated magazine well and an adjustable butt.",
      tags: ["aics", "chassis"],
      p: { style: "pro700", size: "full" },
    },
    {
      id: "bx-grayboe-renegade-sa",
      brand: "Grayboe",
      name: "Grayboe Renegade stock, Remington 700 short action, M5 magwell",
      price: 400,
      blurb:
        "Tactical fibreglass-reinforced stock with a vertical grip, high comb and wide flat forend, inletted for M5 bottom metal.",
      tags: ["m5"],
      p: { style: "renegade", size: "full" },
    },
    {
      id: "bx-grayboe-eagle-pro-sa",
      brand: "Grayboe",
      name: "Grayboe Eagle Pro stock, Remington 700 short action, M5 magwell",
      price: 400,
      blurb:
        "Hunting forend married to a near-vertical grip and raised comb, inletted for M5 bottom metal.",
      tags: ["m5"],
      p: { style: "eaglepro", size: "full" },
    },
    {
      id: "bx-grayboe-outlander-sa",
      brand: "Grayboe",
      name: "Grayboe Outlander stock, Remington 700 short action, BDL",
      price: 350,
      blurb:
        "Squared-off synthetic hunting stock for the hinged-floorplate (BDL) pattern.",
      tags: ["sporter-channel"],
      p: { style: "outlander", size: "full" },
    },
    {
      id: "bx-manners-mcs-t-sa",
      brand: "Manners",
      name: "Manners MCS-T non-adjustable cheek stock, Remington 700 short action, DBM",
      price: 800,
      blurb:
        "Composite M24-style stock with a beavertail forend and a detachable-magazine mini chassis moulded in.",
      tags: ["aics"],
      p: { style: "mcst", size: "full" },
    },
    {
      id: "ba-st-carbon",
      brand: "Factory",
      name: "Carbon-fibre lightweight hunting stock",
      price: 600,
      blurb: "Featherweight mountain stock with a slim, shallow forend.",
      tags: ["sporter-channel"],
      p: { style: "carbon", size: "full" },
    },
    {
      id: "ba-st-montecarlo",
      brand: "Factory",
      name: "Walnut Monte Carlo stock",
      price: 350,
      blurb:
        "Traditional walnut with a raised Monte Carlo comb, cheekpiece, black forend tip and grip cap.",
      tags: ["wood", "sporter-channel"],
      p: { style: "montecarlo", size: "full", wood: "darkwalnut" },
    },
    {
      id: "ba-st-thumbhole",
      brand: "Factory",
      name: "Laminated thumbhole varmint stock",
      price: 300,
      blurb:
        "Heavy laminated stock with a thumbhole grip and a wide, vented flat forend for the bench.",
      tags: ["wood"],
      p: { style: "thumbhole", size: "full", wood: "greylam" },
    },
    {
      id: "ba-st-folding",
      brand: "Factory",
      name: "Folding precision chassis",
      price: 900,
      regulatory: ["stock.folding-or-telescoping"],
      blurb:
        "Precision chassis whose butt folds to the side on a hinge, for a shorter rifle in a pack or vehicle.",
      tags: ["aics", "chassis"],
      p: { style: "folding", size: "full" },
    },
    {
      id: "ba-st-youth",
      brand: "Factory",
      name: "Youth synthetic stock, short length of pull",
      price: 150,
      blurb: "About an inch shorter in the butt for smaller shooters.",
      tags: ["sporter-channel"],
      p: { style: "youth", size: "compact" },
    },
  ],
  { category: "stock", requires: ["rem700.sa"] }
);

type BarrelSpec = [ba.Contour, number, boolean];
const CONTOUR_NAME: Record<ba.Contour, string> = {
  sporter: "Sporter",
  medium: "Medium varmint",
  heavy: "Heavy",
};
const CONTOUR_BLURB: Record<ba.Contour, string> = {
  sporter: "Light hunting contour that tapers to a slim muzzle.",
  medium: "Middle-weight contour: stiffer than a sporter, still carryable.",
  heavy: "Thick, stiff contour that holds its zero as it heats up.",
};
const FACTORY_BARRELS: BarrelSpec[] = [
  ["sporter", 18, false],
  ["sporter", 20, false],
  ["sporter", 22, false],
  ["sporter", 24, false],
  ["sporter", 26, false],
  ["sporter", 16.5, true],
  ["sporter", 18, true],
  ["sporter", 20, true],
  ["sporter", 22, true],
  ["medium", 22, false],
  ["medium", 24, false],
  ["medium", 26, false],
  ["medium", 16.5, true],
  ["medium", 18, true],
  ["medium", 20, true],
  ["medium", 24, true],
  ["heavy", 24, false],
  ["heavy", 26, false],
  ["heavy", 18, true],
  ["heavy", 20, true],
  ["heavy", 22, true],
  ["heavy", 24, true],
  ["heavy", 26, true],
];

const factoryBarrel = ([contour, len, threaded]: BarrelSpec): Product => ({
  id: `ba-bbl-${contour.slice(0, 2)}-${String(len).replace(".", "")}${threaded ? "t" : ""}`,
  brand: "Factory",
  name: `${CONTOUR_NAME[contour]} contour, ${len}"${threaded ? ", threaded 5/8x24" : ""}`,
  price: contour === "heavy" ? 400 : 300,
  blurb: `${CONTOUR_BLURB[contour]}${threaded ? " Threaded for a brake or suppressor." : ""}`,
  ...(threaded
    ? { regulatory: ["barrel.threaded" as const], tags: ["threaded"] }
    : {}),
  p: { contour, len, lengthIn: len },
});

const barrels: Product[] = tag(
  [
    {
      id: "ba-bbl-22",
      brand: "Criterion",
      name: '22" sporter-contour prefit',
      price: 330,
      blurb:
        "Light hunting contour that tapers to a slim muzzle. The everyday carry barrel.",
      p: { contour: "sporter", len: 22, lengthIn: 22 },
    },
    {
      id: "ba-bbl-24hv",
      regulatory: ["barrel.threaded"],
      brand: "Shilen",
      name: '24" Select Match heavy varmint, threaded 5/8x24',
      price: 480,
      blurb:
        "Thick, stiff barrel that stays accurate as it heats up through long strings on the bench or a bipod. Threaded for a brake or suppressor.",
      tags: ["threaded"],
      p: { contour: "heavy", len: 24, lengthIn: 24 },
    },
    {
      id: "ba-bbl-20t",
      regulatory: ["barrel.threaded"],
      brand: "Criterion",
      name: '20" medium contour prefit, threaded 5/8x24',
      price: 380,
      blurb:
        "Shorter, handier barrel threaded at the muzzle for a brake or a suppressor. Ships with a thread protector.",
      tags: ["threaded"],
      p: { contour: "medium", len: 20, lengthIn: 20 },
    },
    {
      id: "bx-impact-737r-26-65prc",
      brand: "Proof Research",
      name: "Proof Research Impact Precision 737R short action 26 in 6.5 PRC stainless pre-fit barrel",
      price: 600,
      blurb: "Long, heavy stainless match pre-fit for long-range work.",
      p: { contour: "heavy", len: 26, lengthIn: 26, mat: "stainless" },
    },
    {
      id: "bx-eabco-accuracy-65cm",
      brand: "E. Arthur Brown",
      name: "EABCO Accuracy barrel for Remington 700, 6.5 Creedmoor 1:8, blued",
      price: 350,
      blurb:
        "Blued replacement barrel in a medium contour; drawn here at 24 inches.",
      p: { contour: "medium", len: 24, lengthIn: 24, mat: "blued" },
    },
    ...FACTORY_BARRELS.map(factoryBarrel),
    {
      id: "ba-bbl-cf24t",
      brand: "Factory",
      name: 'Carbon-fibre-wrapped barrel, 24", threaded 5/8x24',
      price: 900,
      regulatory: ["barrel.threaded"],
      blurb:
        "Thin steel liner wrapped in carbon fibre: the stiffness of a heavy barrel at sporter weight.",
      tags: ["threaded", "carbon"],
      p: { contour: "heavy", len: 24, lengthIn: 24, style: "carbon" },
    },
    {
      id: "ba-bbl-fl24",
      brand: "Factory",
      name: 'Fluted stainless barrel, 24"',
      price: 500,
      blurb:
        "Medium stainless contour with six straight flutes to save weight.",
      p: {
        contour: "medium",
        len: 24,
        lengthIn: 24,
        mat: "stainless",
        style: "fluted",
      },
    },
  ],
  { category: "barrel", requires: ["rem700.sa"] }
);

const muzzles: Product[] = tag(
  [
    {
      id: "ba-mz-hellfire",
      brand: "Area 419",
      name: "Hellfire Match muzzle brake",
      price: 200,
      blurb:
        "Rows of radial ports cut felt recoil and keep the muzzle flat so you can watch your hits.",
      p: { style: "hellfire" },
    },
    {
      id: "ba-mz-m11",
      brand: "Precision Armament",
      name: "M11 Severe-Duty muzzle brake",
      price: 110,
      blurb:
        "Big side baffles for the strongest recoil reduction; loud for anyone beside you.",
      p: { style: "m11" },
    },
    {
      id: "ba-mz-lb",
      brand: "American Precision Arms",
      name: "Little Bastard muzzle brake",
      price: 150,
      blurb:
        "Short, light brake with two big side ports, popular on hunting rifles.",
      p: { style: "lb" },
    },
    {
      id: "ba-mz-omega",
      category: "muzzle.suppressor",
      regulatory: ["nfa.suppressor"],
      brand: "SilencerCo",
      name: "Omega 300 suppressor",
      price: 1000,
      blurb:
        "Rifle suppressor rated for magnum calibres, shown threaded straight onto the barrel.",
      tags: ["nfa"],
      p: { style: "omega" },
    },
    {
      id: "ba-mz-harvester",
      category: "muzzle.suppressor",
      regulatory: ["nfa.suppressor"],
      brand: "SilencerCo",
      name: "Harvester 300 suppressor",
      price: 800,
      blurb:
        "Short hunting suppressor that keeps a bolt gun handy in the field.",
      tags: ["nfa"],
      p: { style: "harvester" },
    },
    {
      id: "bx-tbac-ultra-9",
      category: "muzzle.suppressor",
      regulatory: ["nfa.suppressor"],
      brand: "Thunder Beast Arms",
      name: "Thunder Beast Arms Ultra 9 suppressor (Gen2)",
      price: 1200,
      blurb:
        "Long, quiet precision-rifle suppressor built for heavy use from a bipod.",
      tags: ["nfa"],
      p: { style: "ultra9" },
    },
  ],
  { category: "muzzle.device", requires: ["thread.5/8x24"] }
);

const scopes: Product[] = tag(
  [
    {
      id: "ba-op-vxf",
      brand: "Leupold",
      name: "VX-Freedom 3-9x40",
      price: 300,
      blurb:
        "Classic one-inch hunting scope with capped turrets, shown in medium Picatinny rings.",
      tags: ["magnified", "scope"],
      p: { kind: "vxf" },
    },
    {
      id: "ba-op-pst",
      brand: "Vortex",
      name: "Viper PST Gen II 5-25x50 FFP",
      price: 1000,
      blurb:
        "Long-range scope with a 30 mm tube, tall exposed turrets and side focus, shown in high rings.",
      tags: ["magnified", "scope"],
      p: { kind: "pst" },
    },
    {
      id: "ba-op-strike",
      category: "optic.lpvo",
      brand: "Vortex",
      name: "Strike Eagle 1-6x24",
      price: 400,
      blurb:
        "Low-power variable for close cover and moving game, with an illuminated reticle; shown in low rings.",
      tags: ["magnified", "scope"],
      p: { kind: "lpvo" },
    },
    {
      id: "ba-op-vxf27",
      brand: "Leupold",
      name: "VX-Freedom 2-7x33",
      price: 280,
      blurb: "Short, light one-inch scope for brush and timber hunting.",
      tags: ["magnified", "scope"],
      p: { kind: "vxf27" },
    },
    {
      id: "ba-op-dbt",
      brand: "Vortex",
      name: "Diamondback Tactical 4-16x44 FFP",
      price: 450,
      blurb:
        "Mid-range first-focal-plane scope with exposed turrets and side focus.",
      tags: ["magnified", "scope"],
      p: { kind: "dbt" },
    },
    {
      id: "ba-op-razor56",
      brand: "Vortex",
      name: "Razor HD Gen III 6-36x56 FFP",
      price: 3600,
      blurb:
        "Big 34 mm long-range scope with a 56 mm objective and large locking turrets; needs tall rings.",
      tags: ["magnified", "scope"],
      p: { kind: "razor56" },
    },
  ],
  { category: "optic.scope", requires: ["picatinny"] }
);
const optics: Product[] = [...scopes, ...RIFLE_OPTICS];

const rings: Product[] = tag(
  [
    {
      id: "ba-rg-auto",
      brand: "Factory",
      name: "Rings matched to the scope",
      price: 0,
      blurb: "The ring height each scope is shown in by default.",
      p: { saddle: -1 },
    },
    {
      id: "ba-rg-low",
      brand: "Factory",
      name: "Low Picatinny rings",
      price: 60,
      blurb: "Keeps the scope as close to the bore as its objective allows.",
      p: { saddle: 8 },
    },
    {
      id: "ba-rg-med",
      brand: "Factory",
      name: "Medium Picatinny rings",
      price: 60,
      blurb: "The usual height for 40 to 44 mm objectives.",
      p: { saddle: 12 },
    },
    {
      id: "ba-rg-high",
      brand: "Factory",
      name: "High Picatinny rings",
      price: 70,
      blurb: "Clears 50 mm objectives and big eyepieces.",
      p: { saddle: 17 },
    },
    {
      id: "ba-rg-xhigh",
      brand: "Factory",
      name: "Extra-high Picatinny rings",
      price: 80,
      blurb: "For 56 mm objectives, or a heads-up position over a tall comb.",
      p: { saddle: 23 },
    },
  ],
  { category: "optic.mount", requires: ["picatinny"] }
);

const bases: Product[] = tag(
  [
    {
      id: "ba-base-factory",
      brand: "Factory",
      name: "One-piece Picatinny base",
      price: 40,
      blurb:
        "Aluminium rail screwed to the receiver; flat, with no built-in elevation.",
      p: { style: "factory" },
    },
    {
      id: "bx-seekins-20moa-base-sa",
      brand: "Seekins Precision",
      name: "Seekins Precision 20 MOA scope base, Remington 700 short action, #8-40 screws",
      price: 90,
      blurb:
        "Machined base with saddles that hug the receiver and 20 MOA of built-in elevation for long range.",
      p: { style: "seekins" },
    },
    {
      id: "ba-base-egw",
      brand: "EGW",
      name: "20 MOA Picatinny base, Remington 700 short action",
      price: 80,
      blurb: "Steel one-piece base with 20 MOA of built-in elevation.",
      p: { style: "egw" },
    },
  ],
  { category: "optic.mount", requires: ["rem700.sa"] }
);

/** p.system: which magazine pattern; p.body: which builder draws it. */
const magazines: Product[] = [
  {
    id: "ba-mag-flush",
    category: "magazine",
    requires: ["rem700.sa"],
    brand: "Remington",
    name: "BDL internal magazine, hinged floorplate",
    price: 90,
    blurb:
      "Four rounds held inside the stock; the floorplate swings open to unload.",
    p: { kind: "flush", rounds: 4, system: "bdl", body: "flush" },
  },
  {
    id: "ba-mag-aics5",
    category: "magazine",
    requires: ["aics.sa"],
    brand: "Magpul",
    name: "PMAG 5 AC",
    price: 25,
    blurb:
      "Five-round detachable polymer magazine that sits almost flush with the stock.",
    tags: ["aics"],
    p: { kind: "aics5", rounds: 5, system: "aics", body: "pmag" },
  },
  {
    id: "ba-mag-aics10",
    category: "magazine",
    requires: ["aics.sa"],
    brand: "Magpul",
    name: "PMAG 10 AC",
    price: 30,
    blurb:
      "Ten-round detachable magazine for long strings from the bench or prone.",
    tags: ["aics"],
    p: { kind: "aics10", rounds: 10, system: "aics", body: "pmag" },
  },
  {
    id: "ba-mag-f3",
    category: "magazine",
    requires: ["rem700.sa"],
    brand: "Factory",
    name: "Internal magazine, 3 rounds (magnum)",
    price: 60,
    blurb: "Shallow internal box for fat magnum cases.",
    p: { rounds: 3, system: "bdl", body: "flush" },
  },
  {
    id: "ba-mag-f4",
    category: "magazine",
    requires: ["rem700.sa"],
    brand: "Factory",
    name: "Internal magazine, 4 rounds",
    price: 60,
    blurb: "Standard internal box under a hinged floorplate.",
    p: { rounds: 4, system: "bdl", body: "flush" },
  },
  {
    id: "ba-mag-f5",
    category: "magazine",
    requires: ["rem700.sa"],
    brand: "Factory",
    name: "Internal magazine, 5 rounds",
    price: 60,
    blurb:
      "Deeper internal box for small cartridges, with a deeper floorplate.",
    p: { rounds: 5, system: "bdl", body: "flush" },
  },
  {
    id: "ba-mag-fd5",
    category: "magazine",
    requires: ["aics.sa"],
    brand: "Factory",
    name: "Detachable steel magazine, 5 rounds (AICS pattern)",
    price: 60,
    blurb: "Short steel detachable box in the common AICS pattern.",
    tags: ["aics"],
    p: { rounds: 5, system: "aics", body: "steel" },
  },
  {
    id: "ba-mag-fd10",
    category: "magazine",
    requires: ["aics.sa"],
    brand: "Factory",
    name: "Detachable steel magazine, 10 rounds (AICS pattern)",
    price: 70,
    blurb: "Ten-round steel detachable box in the AICS pattern.",
    tags: ["aics"],
    p: { rounds: 10, system: "aics", body: "steel" },
  },
  {
    id: "ba-mag-m5-5",
    category: "magazine",
    requires: ["rem700.sa"],
    brand: "Factory",
    name: "M5-pattern detachable magazine, 5 rounds",
    price: 60,
    blurb: "Slim steel single-feed box for M5-pattern bottom metal.",
    tags: ["m5"],
    p: { rounds: 5, system: "m5", body: "m5" },
  },
  {
    id: "ba-mag-m5-10",
    category: "magazine",
    requires: ["rem700.sa"],
    brand: "Factory",
    name: "M5-pattern detachable magazine, 10 rounds",
    price: 70,
    blurb: "Longer M5-pattern box for ten rounds.",
    tags: ["m5"],
    p: { rounds: 10, system: "m5", body: "m5" },
  },
];

const bottomMetals: Product[] = tag(
  [
    {
      id: "ba-bm-factory",
      brand: "Factory",
      name: "Bottom metal matched to the magazine",
      price: 0,
      blurb:
        "Hinged floorplate for an internal magazine, or a detachable-magazine well for a box magazine.",
      p: { style: "auto" },
    },
    {
      id: "bx-hawkins-m5-sa",
      brand: "Hawkins Precision",
      name: "Hawkins Precision M5 Oberndorf bottom metal, Remington short action",
      price: 300,
      blurb:
        "M5-pattern detachable-magazine bottom metal with a squared guard and the release lever inside it.",
      tags: ["m5"],
      p: { style: "m5h" },
    },
    {
      id: "bx-mdt-badger-m5-sa",
      brand: "MDT",
      name: "MDT Badger M5 hunting bottom metal, Remington 700 short action",
      price: 250,
      blurb: "Slim, flush M5-pattern bottom metal with a small paddle release.",
      tags: ["m5"],
      p: { style: "m5m" },
    },
  ],
  { category: "magazine.accessory", requires: ["rem700.sa"] }
);

const triggers: Product[] = tag(
  [
    {
      id: "ba-tr-factory",
      brand: "Remington",
      name: "X-Mark Pro trigger",
      price: 90,
      blurb: "The factory trigger: curved blade, user-adjustable pull.",
      p: { kind: "factory" },
    },
    {
      id: "ba-tr-tt",
      brand: "TriggerTech",
      name: "Primary, flat blade",
      price: 190,
      blurb:
        "Drop-in replacement with a crisp, zero-creep break and a flat blade.",
      p: { kind: "triggertech" },
    },
    {
      id: "ba-tr-timney",
      brand: "Timney",
      name: "Calvin Elite",
      price: 250,
      blurb: "Match trigger with a wide shoe and a light, clean pull.",
      p: { kind: "timney" },
    },
    {
      id: "bx-timney-hit-700",
      brand: "Timney",
      name: "Timney HIT trigger for Remington 700",
      price: 300,
      blurb:
        "Black drop-in unit with a bladed shoe and a very light adjustable pull.",
      p: { kind: "hit" },
    },
    {
      id: "bx-geissele-super-700",
      brand: "Geissele",
      name: "Geissele Automatics Super 700 two-stage trigger",
      price: 300,
      blurb: "Two-stage precision trigger with a long, deeply curved blade.",
      p: { kind: "super700" },
    },
    {
      id: "bx-jewell-hvr",
      brand: "Jewell",
      name: "Jewell HVR single-stage trigger for Remington 700",
      price: 280,
      blurb:
        "Benchrest-style trigger with a slim blade and adjustment screws reachable from outside the stock.",
      p: { kind: "jewell" },
    },
  ],
  { category: "trigger", requires: ["rem700.sa"] }
);

const knobs: Product[] = tag(
  [
    {
      id: "ba-bk-std",
      brand: "Remington",
      name: "Factory round knob",
      price: 0,
      blurb: "The standard ball knob that comes on the bolt handle.",
      p: { style: "round" },
    },
    {
      id: "ba-bk-badger",
      brand: "Badger Ordnance",
      name: "Oversized tactical bolt knob",
      price: 55,
      blurb:
        "Bigger, ribbed knob that is easier to run fast, with gloves or from prone.",
      tags: ["aftermarket"],
      p: { style: "tactical" },
    },
  ],
  { category: "action.part", requires: ["rem700.sa"] }
);

const bolts: Product[] = tag(
  [
    {
      id: "ba-bolt-std",
      brand: "Factory",
      name: "Standard bolt, polished body",
      price: 0,
      blurb:
        "Bright polished bolt body with the shroud in the action's finish.",
      p: { style: "std" },
    },
    {
      id: "ba-bolt-fluted",
      brand: "Factory",
      name: "Fluted bolt with tactical shroud",
      price: 250,
      blurb:
        "Flutes along the body carry grit away; the faceted black shroud is easier to grip.",
      p: { style: "fluted" },
    },
    {
      id: "ba-bolt-nitride",
      brand: "Factory",
      name: "Black nitride bolt, shroud and handle",
      price: 150,
      blurb: "Dark, slick nitride finish over the whole bolt.",
      p: { style: "nitride" },
    },
  ],
  { category: "action.part", requires: ["rem700.sa"] }
);

const slings: Product[] = tag(
  [
    {
      id: "ba-sl-rls",
      brand: "Magpul",
      name: "RLS sling",
      price: 30,
      blurb:
        "Light, narrow nylon carry sling that cinches into a shooting loop.",
      p: { style: "rls" },
    },
    {
      id: "ba-sl-comfort",
      brand: "Butler Creek",
      name: "Comfort Stretch rifle sling",
      price: 30,
      blurb:
        "Wide neoprene shoulder pad that stretches to take the weight off a long walk.",
      p: { style: "comfort" },
    },
    {
      id: "ba-sl-vickers",
      brand: "Blue Force Gear",
      name: "Vickers Combat Applications Sling",
      price: 50,
      blurb:
        "Two-point sling with a pull tab to tighten or slacken it in a second.",
      p: { style: "vickers" },
    },
    {
      id: "ba-sl-leather",
      brand: "Factory",
      name: "Leather carry sling",
      price: 45,
      blurb: "Plain oiled-leather strap on steel swivels.",
      p: { style: "leather" },
    },
  ],
  { category: "sling" }
);

const cheeks: Product[] = tag(
  [
    {
      id: "ba-ck-beartooth",
      brand: "Beartooth Products",
      name: "Comb Raising Kit 2.0",
      price: 60,
      blurb:
        "Neoprene sleeve with foam inserts that raises the comb to line your eye up with a scope.",
      p: { style: "beartooth" },
    },
    {
      id: "ba-ck-carrier",
      brand: "Factory",
      name: "Buttstock cartridge carrier, 5 rounds",
      price: 25,
      blurb: "Elastic loops on the butt keep five spare rounds at hand.",
      p: { style: "carrier" },
    },
    {
      id: "ba-ck-leather",
      brand: "Factory",
      name: "Lace-up leather cheek pad",
      price: 50,
      blurb:
        "Leather cover with a padded comb, laced on so nothing is screwed into the stock.",
      p: { style: "leather" },
    },
  ],
  { category: "other" }
);

const sights: Product[] = tag(
  [
    {
      id: "ba-si-factory",
      brand: "Factory",
      name: "Hooded bead front and folding leaf rear",
      price: 60,
      blurb:
        "Traditional hunting irons banded to the barrel, for when the scope fogs or fails.",
      p: { style: "factory" },
    },
    {
      id: "ba-si-williams",
      brand: "Williams Gun Sight",
      name: "FireSight fibre-optic sight set",
      price: 50,
      blurb:
        "Red fibre front and green fibre rear that gather light for quick shots in timber.",
      p: { style: "firesight" },
    },
  ],
  { category: "sight.iron" }
);

const LOCAL_BIPODS: Product[] = tag(
  [
    {
      id: "bx-atlas-bt46-nc",
      brand: "B&T Industries (Atlas)",
      name: "Atlas BT46-NC PSR bipod, no clamp",
      price: 300,
      blurb:
        "Precision bipod with five leg positions, shown on a plain base plate.",
      p: { local: "atlas-nc" },
    },
    {
      id: "bx-atlas-bt46-lw17",
      brand: "B&T Industries (Atlas)",
      name: "Atlas BT46-LW17 PSR bipod with American Defense AD-170S lever",
      price: 380,
      blurb: "The same Atlas bipod on a quick-detach lever clamp.",
      p: { local: "atlas-lw17" },
    },
    {
      id: "bx-mdt-ckye-pod-gen2",
      brand: "MDT",
      name: "MDT Ckye-Pod Gen 2 single pull standard bipod",
      price: 600,
      blurb:
        "Wide-stance competition bipod with spiked feet and big pan and cant range.",
      p: { local: "ckye" },
    },
  ],
  { category: "bipod", requires: ["picatinny"] }
);

const ACTION = "Action";
const SIGHTS = "Optics";
const SUPPORT = "Support";

const slots: SlotDef[] = [
  {
    id: "stock",
    offers: ["rem700.sa"],
    label: "Stock or chassis",
    section: ACTION,
    options: stocks,
    defaultId: "ba-st-hogue",
    optional: false,
  },
  {
    id: "barrel",
    offers: ["rem700.sa"],
    label: "Barrel",
    section: ACTION,
    options: barrels,
    defaultId: "ba-bbl-22",
    optional: false,
  },
  {
    id: "muzzle",
    offers: ["thread.5/8x24"],
    label: "Muzzle device",
    section: ACTION,
    options: muzzles,
    defaultId: null,
    optional: true,
    hint: "Needs a threaded barrel.",
  },
  {
    id: "magazine",
    offers: ["rem700.sa", "aics.sa"],
    label: "Magazine",
    section: ACTION,
    options: magazines,
    defaultId: "ba-mag-flush",
    optional: false,
  },
  {
    id: "bottomMetal",
    offers: ["rem700.sa"],
    label: "Bottom metal",
    section: ACTION,
    options: bottomMetals,
    defaultId: "ba-bm-factory",
    optional: false,
    hint: "The trigger guard and magazine well. M5 bottom metal takes M5-pattern magazines.",
  },
  {
    id: "trigger",
    offers: ["rem700.sa"],
    label: "Trigger",
    section: ACTION,
    options: triggers,
    defaultId: "ba-tr-factory",
    optional: false,
  },
  {
    id: "bolt",
    offers: ["rem700.sa"],
    label: "Bolt",
    section: ACTION,
    options: bolts,
    defaultId: "ba-bolt-std",
    optional: false,
  },
  {
    id: "boltKnob",
    offers: ["rem700.sa"],
    label: "Bolt knob",
    section: ACTION,
    options: knobs,
    defaultId: "ba-bk-std",
    optional: false,
  },
  {
    id: "optic",
    offers: ["picatinny"],
    label: "Scope",
    section: SIGHTS,
    options: optics,
    defaultId: "ba-op-vxf",
    optional: true,
    hint: "Scopes come in a pair of rings on the Picatinny base; red dots clamp straight to it.",
  },
  {
    id: "rings",
    offers: ["picatinny"],
    label: "Scope rings",
    section: SIGHTS,
    options: rings,
    defaultId: "ba-rg-auto",
    optional: false,
  },
  {
    id: "scopeBase",
    offers: ["rem700.sa"],
    label: "Scope base",
    section: SIGHTS,
    options: bases,
    defaultId: "ba-base-factory",
    optional: false,
  },
  {
    id: "sights",
    label: "Iron sights",
    section: SIGHTS,
    options: sights,
    defaultId: null,
    optional: true,
  },
  {
    id: "bipod",
    offers: ["picatinny", "mlok"],
    label: "Bipod",
    section: SUPPORT,
    options: [...BIPODS, ...LOCAL_BIPODS],
    defaultId: null,
    optional: true,
    hint: "Mounts under the forend, on the front sling stud or in the M-LOK slots.",
  },
  {
    id: "sling",
    label: "Sling",
    section: SUPPORT,
    options: slings,
    defaultId: null,
    optional: true,
  },
  {
    id: "cheek",
    label: "Cheek riser or stock pack",
    section: SUPPORT,
    options: cheeks,
    defaultId: null,
    optional: true,
    hint: "Straps around the butt of a one-piece stock.",
  },
];

const bySlot = new Map(
  slots.map((s) => [s.id, new Map(s.options.map((o) => [o.id, o]))])
);

function pick(build: Build, slotId: string): Product | undefined {
  const id = build.picks[slotId];
  return id ? bySlot.get(slotId)?.get(id) : undefined;
}

const has = (p: Product | undefined, t: string) => !!p?.tags?.includes(t);
const lengthOf = (p: Product) =>
  (p.p?.lengthIn as number | undefined) ?? (p.p?.len as number);
const stockName = (s: Product) =>
  s.brand === "Factory" ? s.name.toLowerCase() : `${s.brand} stock`;

/* ------------------------------------------------------------------ */
/* fit rules                                                           */
/* ------------------------------------------------------------------ */

const WOOD = new Set(["walnut", "darkwalnut", "greylam"]);

/** Ring centre height above the rail for this scope and ring choice. */
function ringHeight(spec: ba.ScopeSpec, ringPick: Product | undefined) {
  const saddle = (ringPick?.p?.saddle as number | undefined) ?? -1;
  return saddle < 0 ? spec.h : saddle + spec.tubeR;
}

/** Where the scope's eyepiece face goes, rounded so both rings sit on slot centres. */
function scopeSeat(spec: ba.ScopeSpec, steps = 0) {
  const rr = Math.round((spec.ocular + spec.rings[0]) / 10) * 10;
  const gap = spec.rings[1] - spec.rings[0];
  const min = Math.min(0, Math.ceil((ba.BA.RAIL_X0 + 11 - rr) / 10));
  const max = Math.max(0, Math.floor((ba.BA.RAIL_X1 - 11 - (rr + gap)) / 10));
  const s = Math.max(min, Math.min(max, steps));
  const rear = rr + s * 10;
  return { rear, gap, xo: rear - spec.rings[0], min, max };
}

function ringFit(optic: Product | undefined, ringPick: Product): string | null {
  const saddle = ringPick.p?.saddle as number;
  if (saddle < 0) return null;
  const kind = optic?.p?.kind as ba.ScopeKind | undefined;
  if (!kind) return "Fit a scope first";
  const spec = ba.SCOPES[kind];
  const h = ringHeight(spec, ringPick);
  const { xo } = scopeSeat(spec);
  const bellOverRail = xo + spec.bellU < ba.BA.RAIL_X1;
  const clear = bellOverRail
    ? h - spec.objR
    : ba.BA.RAIL_TOP + h - spec.objR - 17;
  if (clear < 1) {
    return `Too low for the ${optic?.name}'s objective`;
  }
  return null;
}

function blocked(
  build: Build,
  slotId: string,
  product: Product
): string | null {
  const stock = pick(build, "stock");
  if (slotId === "muzzle") {
    const barrel = pick(build, "barrel");
    if (barrel && !has(barrel, "threaded")) return "Needs a threaded barrel";
  }
  if (slotId === "barrel" && stock && has(stock, "sporter-channel")) {
    if (product.p?.contour === "heavy" || product.p?.style === "carbon") {
      return `Too thick for the sporter barrel channel of the ${stockName(stock)}`;
    }
  }
  if (slotId === "magazine" && stock) {
    const sys = product.p?.system as string;
    const bm = pick(build, "bottomMetal");
    const m5bm = has(bm, "m5");
    if (has(stock, "chassis")) {
      if (sys !== "aics")
        return "The chassis takes AICS-pattern detachable magazines";
    } else if (has(stock, "m5")) {
      if (sys !== "m5")
        return "This stock is inletted for M5-pattern magazines";
    } else if (m5bm) {
      if (sys !== "m5") return "The M5 bottom metal takes M5-pattern magazines";
    } else if (sys === "m5") {
      return "Needs M5 bottom metal";
    } else if (has(stock, "wood") && sys !== "bdl") {
      return "The wood stock is inletted for a hinged floorplate";
    }
  }
  if (slotId === "bottomMetal" && stock && has(product, "m5")) {
    if (has(stock, "chassis")) return "The chassis has its own magazine well";
    if (has(stock, "wood"))
      return "The wood stock is inletted for a hinged floorplate";
  }
  if (slotId === "rings") return ringFit(pick(build, "optic"), product);
  if (slotId === "cheek" && stock && has(stock, "chassis")) {
    return "The chassis has its own adjustable cheek riser";
  }
  if (slotId === "sights") {
    const barrel = pick(build, "barrel");
    if (barrel?.p?.style === "carbon")
      return "Iron sights need a steel barrel to band to";
  }
  return null;
}

function reconcile(build: Build): { build: Build; changes: string[] } {
  const changes: string[] = [];
  const picks = { ...build.picks };
  const finishes = { ...build.finishes };
  const next: Build = { ...build, picks, finishes };
  const stock = pick(next, "stock");

  const barrel = pick(next, "barrel");
  if (barrel && blocked(next, "barrel", barrel)) {
    const len = lengthOf(barrel);
    const threaded = has(barrel, "threaded");
    const fits = barrels.filter((b) => !blocked(next, "barrel", b));
    const best =
      fits.find(
        (b) =>
          b.brand === "Factory" &&
          lengthOf(b) === len &&
          has(b, "threaded") === threaded &&
          b.p?.contour === "medium"
      ) ??
      fits
        .filter((b) => has(b, "threaded") === threaded)
        .sort(
          (a, b) => Math.abs(lengthOf(a) - len) - Math.abs(lengthOf(b) - len)
        )[0];
    if (best) {
      picks.barrel = best.id;
      changes.push(
        `Barrel changed to the ${best.name} to fit the ${stockName(stock ?? stocks[0])}.`
      );
    }
  }

  const muzzle = pick(next, "muzzle");
  const nowBarrel = pick(next, "barrel");
  if (muzzle && nowBarrel && !has(nowBarrel, "threaded")) {
    picks.muzzle = null;
    changes.push(
      `${muzzle.name} removed: the ${nowBarrel.name} is not threaded.`
    );
  }

  const bm = pick(next, "bottomMetal");
  if (bm && blocked(next, "bottomMetal", bm)) {
    picks.bottomMetal = "ba-bm-factory";
    changes.push("Bottom metal changed to suit the stock.");
  }

  const mag = pick(next, "magazine");
  if (stock && mag && blocked(next, "magazine", mag)) {
    const rounds = mag.p?.rounds as number;
    const fit = magazines
      .filter((m) => !blocked(next, "magazine", m))
      .sort(
        (a, b) =>
          Math.abs((a.p?.rounds as number) - rounds) -
          Math.abs((b.p?.rounds as number) - rounds)
      )[0];
    if (fit) {
      picks.magazine = fit.id;
      changes.push(
        `Magazine changed to the ${partTitle(fit)} to suit the ${stock.name}.`
      );
    }
  }

  const ring = pick(next, "rings");
  if (ring && blocked(next, "rings", ring)) {
    picks.rings = "ba-rg-auto";
    if (pick(next, "optic"))
      changes.push("Rings set back to the scope's own height.");
  }

  const cheek = pick(next, "cheek");
  if (cheek && blocked(next, "cheek", cheek)) {
    picks.cheek = null;
    changes.push(`${cheek.name} removed: the chassis has its own cheek riser.`);
  }
  const irons = pick(next, "sights");
  if (irons && blocked(next, "sights", irons)) {
    picks.sights = null;
    changes.push("Iron sights removed: they cannot band to a carbon barrel.");
  }

  // wood finishes belong to the wood stocks, and a wood stock is always wood
  if (stock) {
    const fin = finishes.furniture ?? "black";
    const wood = has(stock, "wood");
    if (wood && !WOOD.has(fin)) {
      finishes.furniture = (stock.p?.wood as string) ?? "walnut";
      changes.push(`The ${stock.name} is shown in its wood finish.`);
    } else if (!wood && WOOD.has(fin)) {
      finishes.furniture = "black";
      changes.push(
        `Wood finishes are for the wood stocks; the ${stock.name} is shown in black.`
      );
    }
  }
  return { build: next, changes };
}

/* ------------------------------------------------------------------ */
/* assembly                                                            */
/* ------------------------------------------------------------------ */

const BARRELED = "Barreled action";
const BOLT_GROUP = "Bolt";
const FCG = "Trigger & bottom metal";
const STOCK = "Stock";
const OPTIC = "Optic";
const ACC = "Accessories";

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

  const stock = pick(build, "stock") ?? stocks[0];
  const barrel = pick(build, "barrel") ?? barrels[0];
  const muzzle = pick(build, "muzzle");
  const mag = pick(build, "magazine") ?? magazines[0];
  const bmPick = pick(build, "bottomMetal") ?? bottomMetals[0];
  const trig = pick(build, "trigger") ?? triggers[0];
  const knob = pick(build, "boltKnob") ?? knobs[0];
  const boltPick = pick(build, "bolt") ?? bolts[0];
  const optic = pick(build, "optic");
  const ringPick = pick(build, "rings");
  const basePick = pick(build, "scopeBase") ?? bases[0];
  const irons = pick(build, "sights");
  const bipod = pick(build, "bipod");
  const slingPick = pick(build, "sling");
  const cheek = pick(build, "cheek");

  const style = stock.p?.style as ba.StockStyle;
  const contour = barrel.p?.contour as ba.Contour;
  const len = lengthOf(barrel);
  const threaded = has(barrel, "threaded");
  const barrelMat = (barrel.p?.mat as MatKey | undefined) ?? "metal";
  const barrelStyle =
    (barrel.p?.style as ba.BarrelStyle | undefined) ?? "plain";
  const magBody = mag.p?.body as ba.MagBody;
  const rounds = mag.p?.rounds as number;
  const magSys = mag.p?.system as string;
  const pts = ba.STOCK_POINTS[style];
  const boltStyle = boltPick.p?.style as ba.BoltStyle;
  const anchors: Record<string, Vec3> = {};

  /* barreled action */
  add(
    "receiver",
    "Receiver",
    BARRELED,
    "The serialised core of the rifle: a round steel tube that the barrel screws into and the bolt locks inside. The port on the right is where empty cases leave.",
    memo("bolt/receiver", ba.receiver),
    [0, 40, 0]
  );
  add(
    "recoil-lug",
    "Recoil lug",
    BARRELED,
    "Steel plate trapped between barrel and receiver. Its tab bears against the stock so the action cannot slam backwards under recoil.",
    memo("bolt/lug", ba.recoilLug),
    [48, 40, 0]
  );
  add(
    "barrel",
    "Barrel",
    BARRELED,
    barrelStyle === "carbon"
      ? `Free-floated ${len}-inch barrel: a thin steel liner wrapped in carbon fibre, steel only at the breech and muzzle.`
      : `Free-floated ${len}-inch barrel: it touches nothing ahead of the action, so the stock cannot push it off zero. The contour sets weight and how fast it heats up.`,
    memo(
      `bolt/barrel/${contour}/${len}/${threaded}/${barrelMat}/${barrelStyle}`,
      () => ba.barrel(contour, len, threaded, barrelMat, barrelStyle)
    ),
    [110, 40, 0],
    fromSlot("barrel", barrel)
  );
  const mzX = threaded ? ba.threadShoulderX(len) : ba.muzzleX(len);
  if (muzzle) {
    const s = muzzle.p?.style as ba.MuzzleStyle;
    add(
      "muzzle",
      "Muzzle device",
      BARRELED,
      has(muzzle, "nfa")
        ? "Threads onto the muzzle and traps the expanding gas so the shot is far quieter."
        : "Threads onto the muzzle and turns escaping gas sideways to cut recoil and muzzle rise.",
      memo(`bolt/mz/${s}`, () => ba.muzzleDevice(s)),
      [200, 40, 0],
      { ...fromSlot("muzzle", muzzle), at: [mzX, 0, 0] }
    );
  } else if (threaded) {
    add(
      "thread-protector",
      "Thread protector",
      BARRELED,
      "Cap that keeps the muzzle threads from being dinged when no brake or suppressor is fitted.",
      memo("bolt/protector", ba.threadProtector),
      [180, 40, 0],
      { at: [mzX, 0, 0] }
    );
  }
  const baseStyle = basePick.p?.style as ba.BaseStyle;
  add(
    "scope-base",
    "Picatinny scope base",
    BARRELED,
    baseStyle === "factory"
      ? "One-piece rail screwed to the top of the receiver. It gives the scope rings a solid, standard place to clamp."
      : "One-piece rail with 20 MOA of elevation built in, so a long-range scope keeps elevation travel in hand.",
    baseStyle === "factory"
      ? memo("bolt/base", ba.scopeBase)
      : memo(`bolt/base/${baseStyle}`, () => ba.scopeBase(baseStyle)),
    [0, 110, 0],
    fromSlot("scopeBase", basePick)
  );
  if (irons) {
    const s = irons.p?.style as ba.SightStyle;
    const fx = (threaded ? ba.threadShoulderX(len) : ba.muzzleX(len)) - 30;
    const rx = 200;
    const fr =
      Math.round(
        ba.barrelRadius(contour, len, fx, barrelStyle, threaded) * 10
      ) / 10;
    const rr =
      Math.round(
        ba.barrelRadius(contour, len, rx, barrelStyle, threaded) * 10
      ) / 10;
    add(
      "front-sight",
      "Front sight",
      BARRELED,
      "Banded to the barrel near the muzzle: the post or bead you put on the target.",
      memo(`bolt/fsight/${s}/${fr}`, () => ba.frontSight(s, fr)),
      [110, 80, 0],
      { ...fromSlot("sights", irons), at: [fx, 0, 0] }
    );
    add(
      "rear-sight",
      "Rear sight",
      BARRELED,
      "Notched leaf on the barrel ahead of the action; line the front sight up in its notch.",
      memo(`bolt/rsight/${s}/${rr}`, () => ba.rearSight(s, rr)),
      [110, 80, 0],
      { at: [rx, 0, 0] }
    );
    anchors.sights = [fx, fr + 26, 0];
  } else {
    anchors.sights = [ba.muzzleX(len) - 40, 22, 0];
  }

  /* bolt */
  add(
    "bolt-body",
    "Bolt body",
    BOLT_GROUP,
    "Slides forward to chamber a round, then turns so its two lugs lock into the receiver. The extractor claw pulls the empty case back out.",
    boltStyle === "std"
      ? memo("bolt/bolt", ba.boltBody)
      : memo(`bolt/bolt/${boltStyle}`, () => ba.boltBody(boltStyle)),
    [-290, 40, 0],
    fromSlot("bolt", boltPick)
  );
  const handleMat: MatKey = boltStyle === "nitride" ? "steel" : "metal";
  add(
    "bolt-handle",
    "Bolt handle",
    BOLT_GROUP,
    "Swept-back handle brazed to the rear of the bolt. Lift and pull to open, push and turn down to lock.",
    handleMat === "metal"
      ? memo("bolt/handle", ba.boltHandle)
      : memo("bolt/handle/steel", () => ba.boltHandle("steel")),
    [-290, 40, 40]
  );
  const knobStyle = knob.p?.style as ba.KnobStyle;
  const kd = ba.KNOB_DIR;
  add(
    "bolt-knob",
    "Bolt knob",
    BOLT_GROUP,
    "The grip at the end of the handle. A bigger knob is easier to find and run quickly.",
    memo(`bolt/knob/${knobStyle}`, () => ba.boltKnob(knobStyle)),
    // out along the handle into the gap between the receiver and the bolt
    [-40, 30, 120],
    fromSlot("boltKnob", knob)
  );
  add(
    "bolt-shroud",
    "Bolt shroud",
    BOLT_GROUP,
    "Screws into the back of the bolt and covers the firing mechanism, shielding the shooter's face from escaping gas.",
    boltStyle === "std"
      ? memo("bolt/shroud", ba.boltShroud)
      : memo(`bolt/shroud/${boltStyle}`, () => ba.boltShroud(boltStyle)),
    [-390, 40, 0]
  );
  add(
    "firing-pin",
    "Firing pin and cocking piece",
    BOLT_GROUP,
    "Held back by the trigger sear until the shot. The cocking piece under the shroud shows a red mark when the rifle is cocked.",
    memo("bolt/fp", ba.firingPin),
    [-290, 92, 0]
  );
  add(
    "firing-pin-spring",
    "Firing pin spring",
    BOLT_GROUP,
    "Powerful coil that drives the firing pin forward when the sear lets go.",
    memo("bolt/fpspring", ba.firingPinSpring),
    [-290, 122, 0]
  );
  anchors.bolt = [-90, 12, 22];

  /* trigger and bottom metal */
  const trigKind = trig.p?.kind as ba.TriggerKind;
  add(
    "trigger",
    "Trigger assembly",
    FCG,
    "Self-contained trigger unit pinned under the receiver, with the safety lever on the right and the bolt release in front of the blade.",
    memo(`bolt/trigger/${trigKind}`, () => ba.trigger(trigKind)),
    [0, -75, 0],
    fromSlot("trigger", trig)
  );
  const bmStyleP = bmPick.p?.style as string;
  const bm: ba.BottomMetal =
    bmStyleP !== "auto"
      ? (bmStyleP as ba.BottomMetal)
      : magSys === "bdl"
        ? "bdl"
        : magSys === "m5"
          ? "m5m"
          : "dbm";
  const floor = ba.floorplateDepth(rounds);
  add(
    "bottom-metal",
    bm === "bdl"
      ? "Trigger guard and floorplate"
      : "Detachable-magazine bottom metal",
    FCG,
    bm === "bdl"
      ? "Steel trigger guard with a hinged floorplate under the internal magazine. The action screws pass through it."
      : bm === "dbm"
        ? "Trigger guard with a magazine well and paddle release for AICS-pattern magazines. The action screws pass through it."
        : "Trigger guard with an M5-pattern magazine well and release. The action screws pass through it.",
    bm === "bdl" && floor === -52.5
      ? memo("bolt/bm/bdl", () => ba.bottomMetal("bdl"))
      : memo(`bolt/bm/${bm}/${floor}`, () => ba.bottomMetal(bm, floor)),
    [0, -285, 0],
    fromSlot("bottomMetal", bmPick)
  );
  add(
    "magazine",
    magBody === "flush" ? "Internal magazine box" : "Magazine",
    FCG,
    magBody === "flush"
      ? "Sheet-steel box, follower and spring that hold the rounds inside the stock."
      : "Detachable box that holds the rounds and pushes them up into the bolt's path.",
    memo(`bolt/mag/${magBody}/${rounds}`, () => ba.magazine(magBody, rounds)),
    [0, -430, 0],
    fromSlot("magazine", mag)
  );
  add(
    "front-action-screw",
    "Front action screw",
    FCG,
    "Pulls the receiver down into the stock just behind the recoil lug. Torqued to spec, it is what keeps the rifle holding zero.",
    memo("bolt/screw/front", () => ba.actionScrew(-22)),
    [0, -235, 0]
  );
  add(
    "rear-action-screw",
    "Rear action screw",
    FCG,
    "Clamps the receiver tang to the stock through the rear of the trigger guard.",
    memo("bolt/screw/rear", () => ba.actionScrew(-226)),
    [0, -235, 0]
  );

  /* stock */
  const chassis = has(stock, "chassis");
  add(
    "stock",
    chassis ? "Chassis" : "Stock",
    STOCK,
    chassis
      ? "Rigid chassis the action beds into, with a forend that never touches the barrel and a butt that adjusts to the shooter."
      : "Holds the barreled action and fits the rifle to the shooter. The barrel channel leaves a gap so the barrel floats free.",
    memo(`bolt/stock/${style}`, () => ba.stock(style)),
    [0, -170, 0],
    fromSlot("stock", stock)
  );
  add(
    "recoil-pad",
    "Recoil pad",
    STOCK,
    "Soft rubber pad that spreads the kick over the shoulder and keeps the butt from slipping.",
    memo(`bolt/pad/${style}`, () => ba.recoilPad(style)),
    [-70, -170, 0]
  );
  const stud = memo("bolt/stud", ba.slingStud);
  const frontY = ba.stockBottom(style, pts.frontStud) + 0.4;
  const rearY = ba.stockBottom(style, pts.rearStud) + 0.4;
  add(
    "front-stud",
    "Front sling stud",
    STOCK,
    "Anchor for the front of the sling. A Harris-style bipod can clamp straight onto it.",
    stud,
    [0, -215, 0],
    { at: [pts.frontStud, frontY, 0] }
  );
  add(
    "rear-stud",
    "Rear sling stud",
    STOCK,
    "Anchor for the rear of the sling, under the butt.",
    stud,
    [-30, -215, 0],
    { at: [pts.rearStud, rearY, 0] }
  );
  const buttX = ba.stockButtX(style);
  if (cheek) {
    const s = cheek.p?.style as ba.CheekStyle;
    add(
      "cheek",
      cheek.name,
      STOCK,
      cheek.blurb,
      memo(`bolt/cheek/${s}/${style}`, () => ba.cheekPiece(s, style)),
      [-260, -170, 0],
      fromSlot("cheek", cheek)
    );
  }
  const comb = ba.stockSection(style, buttX + 95);
  anchors.cheek = [buttX + 95, (comb?.top ?? 15) + 18, 0];

  /* optic */
  const kind = optic?.p?.kind as ba.ScopeKind | undefined;
  if (optic && kind) {
    const spec = ba.SCOPES[kind];
    const seat = scopeSeat(spec, build.offsets.optic ?? 0);
    const h = ringHeight(spec, ringPick);
    const cy = ba.BA.RAIL_TOP + h;
    add(
      "scope",
      "Scope",
      OPTIC,
      optic.blurb,
      memo(`bolt/scope/${kind}`, () => ba.scope(kind)),
      [0, 260, 0],
      {
        ...fromSlot("optic", optic),
        at: [seat.xo, cy, 0],
        travel: { min: seat.min, max: seat.max },
      }
    );
    const ring = memo(`bolt/ring/${spec.tubeR}/${h}`, () =>
      ba.scopeRing(spec.tubeR, h)
    );
    const tube =
      spec.tubeR > 16 ? "34 mm" : spec.tubeR > 13 ? "30 mm" : "one-inch";
    const ringBlurb = `Clamps the ${tube} scope tube to the base; the cross bolt sits in a rail slot so the scope cannot shift under recoil.`;
    const ringSlot = ringPick ? fromSlot("rings", ringPick) : {};
    add("rear-ring", "Rear scope ring", OPTIC, ringBlurb, ring, [0, 180, 0], {
      ...ringSlot,
      at: [seat.rear, ba.BA.RAIL_TOP, 0],
    });
    add("front-ring", "Front scope ring", OPTIC, ringBlurb, ring, [0, 180, 0], {
      at: [seat.rear + seat.gap, ba.BA.RAIL_TOP, 0],
    });
    anchors.optic = [seat.rear + seat.gap / 2, cy + spec.tubeR + 26, 0];
    anchors.rings = [seat.rear, cy + spec.tubeR + 12, 0];
  } else if (optic) {
    // red dots and prisms clamp straight to the base
    const m = accessory(optic.p?.model as string);
    const seat = -100;
    const lo = Math.ceil((ba.BA.RAIL_X0 + 4 - m.span[0] - seat) / 10);
    const hi = Math.floor((ba.BA.RAIL_X1 - 2 - m.span[1] - seat) / 10);
    const min = Math.min(0, lo);
    const max = Math.max(0, hi);
    const steps = Math.max(min, Math.min(max, build.offsets.optic ?? 0));
    const x = seat + steps * 10;
    add("optic", "Optic", OPTIC, optic.blurb, m.geo, [0, 200, 0], {
      ...fromSlot("optic", optic),
      at: [x, ba.BA.RAIL_TOP, 0],
      travel: { min, max },
      emitters: m.emitters,
    });
    anchors.optic = [x, ba.BA.RAIL_TOP + 70, 0];
    anchors.rings = [-170, ba.BA.RAIL_TOP + 12, 0];
  } else {
    anchors.optic = [-110, ba.BA.RAIL_TOP + 14, 0];
    anchors.rings = [-170, ba.BA.RAIL_TOP + 12, 0];
  }
  anchors.scopeBase = [-200, ba.BA.RAIL_TOP - 4, 16];

  /* bipod */
  const bx = pts.bipod;
  const by = ba.stockBottom(style, bx);
  if (bipod) {
    const depth = ba.bipodRailDepth(pts.mlok);
    add(
      "bipod-rail",
      pts.mlok ? "M-LOK rail section" : "Sling stud rail adapter",
      ACC,
      pts.mlok
        ? "Short Picatinny section bolted into the forend's M-LOK slots for the bipod to clamp to."
        : "Picatinny adapter that clamps onto the front sling stud so a rail-mount bipod can fit a sporter stock.",
      memo(`bolt/biprail/${pts.mlok}`, () => ba.bipodRail(pts.mlok)),
      [0, -265, 0],
      { at: [bx, by, 0] }
    );
    const local = bipod.p?.local as ba.BipodStyle | undefined;
    const geo = local
      ? memo(`bolt/bipod/${local}`, () => ba.bipod(local).geo)
      : accessory(bipod.p?.model as string).geo;
    add("bipod", "Bipod", ACC, bipod.blurb, geo, [0, -330, 0], {
      ...fromSlot("bipod", bipod),
      at: [bx, by - depth, 0],
      roll: 180,
    });
  }

  /* sling */
  if (slingPick) {
    const s = slingPick.p?.style as ba.SlingStyle;
    const front: Vec3 = [pts.frontStud, frontY - 10, 0];
    const rear: Vec3 = [pts.rearStud, rearY - 10, 0];
    add(
      "sling",
      "Sling",
      ACC,
      slingPick.blurb,
      memo(`bolt/sling/${s}/${style}`, () => ba.sling(s, front, rear)),
      [-60, -560, 0],
      fromSlot("sling", slingPick)
    );
  }
  anchors.sling = [
    (pts.frontStud + pts.rearStud) / 2,
    Math.min(frontY, rearY) - (slingPick ? 100 : 30),
    0,
  ];

  /* slot markers */
  const mzEnd =
    mzX +
    (muzzle
      ? ba.MUZZLE_LEN[muzzle.p?.style as ba.MuzzleStyle]
      : threaded
        ? 18
        : 0);
  anchors.stock = [buttX + 90, -45, 24];
  anchors.barrel = [260, 0, 18];
  anchors.muzzle = [mzEnd + 10, 0, 0];
  anchors.magazine = [-76, ba.magBottom(magBody, rounds) - 4, 16];
  anchors.bottomMetal = [-160, -88, 8];
  anchors.trigger = [-170, -80, 8];
  anchors.boltKnob = [
    ba.KNOB_AT[0] + kd[0] * 30,
    ba.KNOB_AT[1] + kd[1] * 30,
    ba.KNOB_AT[2] + kd[2] * 30,
  ];
  anchors.bipod = [bx, by - (bipod ? 60 : 14), 0];

  /* notes */
  if (has(muzzle, "nfa")) {
    notes.push({
      level: "warn",
      text: "Suppressors are NFA items: they transfer through a licensed dealer with ATF approval, and are not legal in every state.",
    });
  }
  if (threaded) {
    notes.push({
      level: "info",
      text: "A few states and countries restrict threaded barrels or muzzle brakes on hunting rifles. Check local law.",
    });
  }
  if (has(knob, "aftermarket")) {
    notes.push({
      level: "info",
      text: "Screw-on bolt knobs need the factory knob cut off and the handle threaded, usually by a gunsmith.",
    });
  }
  if (magSys === "aics" && !has(stock, "aics") && !chassis) {
    notes.push({
      level: "info",
      text: "Detachable magazines in a sporter stock need its detachable-magazine (DBM) inlet version and matching bottom metal.",
    });
  }
  if (stock.regulatory?.includes("stock.folding-or-telescoping")) {
    notes.push({
      level: "info",
      text: "A few states restrict folding stocks on some rifles. Check local law.",
    });
  }

  return { parts, notes, anchors };
}

export const BOLT: PlatformDef = {
  id: "bolt",
  name: "Bolt-action rifle",
  short: "Bolt action",
  blurb:
    "Remington 700-pattern short action: the push-feed bolt gun with the biggest aftermarket of stocks, triggers and barrels.",
  slots,
  finishZones: [
    {
      id: "metal",
      label: "Barreled action",
      options: [
        "matteblue",
        "blued",
        "stainless",
        "black",
        "bronze",
        "tungsten",
      ],
      defaultId: "matteblue",
    },
    {
      id: "furniture",
      label: "Stock",
      options: [
        "black",
        "fde",
        "odg",
        "wolf",
        "walnut",
        "darkwalnut",
        "greylam",
      ],
      defaultId: "black",
    },
  ],
  groups: [BARRELED, BOLT_GROUP, FCG, STOCK, OPTIC, ACC],
  base: {
    label: "Barreled action and small parts",
    detail:
      "Short-action receiver, recoil lug, bolt and shroud, scope base, action screws, sling studs",
    price: 650,
  },
  blocked,
  reconcile,
  assemble,
};
