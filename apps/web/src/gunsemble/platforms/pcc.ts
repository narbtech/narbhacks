import { accessory } from "../geometry/accessories";
import { type MatKey, memo, type PartGeo, type Vec3 } from "../geometry/kit";
import * as pc from "../geometry/pcc";
import type {
  Assembly,
  Build,
  BuildNote,
  PartInstance,
  PlatformDef,
  Product,
  SlotDef,
} from "../types";
import {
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

const barrels: Product[] = tag(
  [
    {
      id: "pc-bbl-16",
      brand: "Faxon",
      name: '16" 9mm carbine barrel',
      price: 190,
      blurb:
        "Full rifle-length barrel, so no paperwork, threaded 1/2x28 for a muzzle device.",
      tags: ["threaded"],
      p: { len: 16, lengthIn: 16, size: "long", shroud: false },
    },
    {
      id: "pc-bbl-16s",
      brand: "KAK Industry",
      name: '16" barrel with K-Can 9mm shroud',
      price: 260,
      blurb:
        "The same 16 inch barrel under a fixed cosmetic shroud that looks like a suppressor but does nothing to the sound.",
      tags: ["threaded", "shroud"],
      p: { len: 16, lengthIn: 16, size: "long", shroud: true },
    },
    {
      id: "pc-bbl-105",
      brand: "Factory",
      name: '10.5" 9mm barrel',
      price: 170,
      blurb:
        "The usual length on a large-format pistol: handy, and still long enough to burn most of the powder.",
      tags: ["threaded"],
      p: { lengthIn: 10.5, size: "full", shroud: false },
    },
    {
      id: "pc-bbl-8",
      brand: "Factory",
      name: '8" 9mm barrel',
      price: 160,
      blurb:
        "Short pistol barrel that keeps the whole gun about a forearm long.",
      tags: ["threaded"],
      p: { lengthIn: 8, size: "compact", shroud: false },
    },
    {
      id: "pc-bbl-55",
      brand: "Factory",
      name: '5.5" 9mm barrel',
      price: 150,
      blurb: "Very short barrel for the most compact pistol builds.",
      tags: ["threaded"],
      p: { lengthIn: 5.5, size: "compact", shroud: false },
    },
    {
      id: "pc-bbl-45",
      brand: "Factory",
      name: '4.5" 9mm barrel',
      price: 150,
      blurb:
        "The shortest option: the muzzle barely clears the front of the receiver.",
      tags: ["threaded"],
      p: { lengthIn: 4.5, size: "subcompact", shroud: false },
    },
  ],
  { category: "barrel", regulatory: ["barrel.threaded"] }
);

const handguards: Product[] = tag(
  [
    {
      id: "pc-hg-short",
      brand: "Midwest Industries",
      name: 'Slim M-LOK handguard 8"',
      price: 140,
      blurb: "Short, light rail that leaves the front of the barrel bare.",
      p: { len: 200, style: "mlok", mlok: true },
    },
    {
      id: "pc-hg-long",
      brand: "Midwest Industries",
      name: 'Slim M-LOK handguard 12.5"',
      price: 165,
      blurb:
        "Runs almost to the muzzle: more room for a light and a long support-hand reach.",
      p: { len: 320, style: "mlok", mlok: true },
    },
    {
      id: "cx-hg-hb-mlok",
      brand: "HB Industries",
      name: "M-LOK Handguard for CZ Scorpion EVO 3",
      price: 150,
      blurb:
        "Aluminium M-LOK tube sized for the 10.5 inch class of barrel, with a full top rail.",
      p: { len: 185, style: "mlok", mlok: true },
    },
    {
      id: "cx-hg-strike-s1",
      brand: "Strike Industries",
      name: "CZ EVO S1-3 Polymer Handguard",
      price: 60,
      blurb:
        "Light polymer handguard with vent windows down the sides and a rail on top.",
      requires: [],
      p: { len: 176, style: "polymer", mlok: true },
    },
    {
      id: "cx-hg-strike-6",
      brand: "Strike Industries",
      name: "Strike Polymer Handguard, 6 in, for CZ Scorpion EVO",
      price: 55,
      blurb: "Six-inch version of the vented polymer handguard.",
      requires: [],
      p: { len: 152, style: "polymer", mlok: true },
    },
    {
      id: "pc-hg-sp5",
      brand: "Factory",
      name: "Slim round handguard with cocking tube",
      price: 120,
      blurb:
        "Round, grooved lower tube with the cocking-tube housing running above the barrel, in the roller-delayed style.",
      requires: [],
      p: { len: 120, style: "slim", mlok: true },
    },
    {
      id: "pc-hg-45",
      brand: "Factory",
      name: 'Slim M-LOK handguard 4.5"',
      price: 110,
      blurb: "Short M-LOK tube for 8 inch barrels.",
      p: { len: 114, style: "mlok", mlok: true },
    },
    {
      id: "pc-hg-24",
      brand: "Factory",
      name: 'Slim M-LOK handguard 2.4"',
      price: 95,
      blurb: "Stub handguard for 5.5 inch barrels; just enough to hold.",
      p: { len: 60, style: "mlok", mlok: true },
    },
    {
      id: "pc-hg-cap",
      brand: "Factory",
      name: "Nose cap with rail stub",
      price: 60,
      blurb:
        "Covers the barrel nut on the shortest barrels and carries a short length of rail.",
      requires: [],
      p: { len: 34, style: "cap", mlok: false },
    },
  ],
  { category: "handguard", requires: ["mlok"] }
);

const stocks: Product[] = tag(
  [
    {
      id: "pc-st-fold",
      regulatory: ["stock.folding-or-telescoping"],
      brand: "Strike Industries",
      name: "Side-folding skeleton stock",
      price: 120,
      blurb:
        "Open-frame stock that swings flat along the right side of the receiver for storage.",
      tags: ["shoulder"],
      p: { style: "folder" },
    },
    {
      id: "pc-st-rod",
      regulatory: ["stock.folding-or-telescoping"],
      brand: "B&T",
      name: "Telescoping twin-rod stock",
      price: 290,
      blurb:
        "Two steel rods and a slim butt plate; slides in to shorten the gun or out to fit the shooter.",
      tags: ["shoulder"],
      p: { style: "twinrod" },
    },
    {
      id: "pc-st-fixed",
      brand: "Midwest Industries",
      name: "Fixed polymer stock",
      price: 90,
      blurb:
        "Solid polymer stock with a raised cheek comb. No moving parts, and legal where folders are not.",
      tags: ["shoulder"],
      p: { style: "fixed" },
    },
    {
      id: "pc-st-none",
      brand: "Factory",
      name: "Rear end cap with sling loop",
      price: 25,
      blurb:
        "No stock at all: a plate closes the back of the receiver and carries a sling loop, as on pistols.",
      p: { style: "none" },
    },
    {
      id: "pc-st-brace-fold",
      brand: "Factory",
      name: "Pistol stabilizing brace, folding",
      price: 150,
      blurb:
        "Two soft flaps and a strap that hold the gun against the forearm for one-handed firing; folds to the side.",
      p: { style: "braceFold" },
    },
    {
      id: "pc-st-brace-tele",
      brand: "Factory",
      name: "Pistol stabilizing brace, telescoping",
      price: 170,
      blurb:
        "Single-fin forearm brace on short adjustable rods, with a strap that wraps the arm.",
      p: { style: "braceTele" },
    },
  ],
  { category: "stock" }
);

const magazines: Product[] = tag(
  [
    {
      id: "pc-mag-10",
      brand: "Glock",
      name: "G19 10-round magazine",
      price: 30,
      blurb: "Short ten-round magazine for restricted states and the bench.",
      specs: [["Capacity", "10"]],
      p: { rounds: 10, clear: false, style: "glock" },
    },
    {
      id: "pc-mag-21",
      regulatory: ["magazine.over-10", "magazine.over-15"],
      brand: "Magpul",
      name: "PMAG 21 GL9",
      price: 20,
      blurb: "Polymer 21-rounder that sits only a hand's width below the well.",
      specs: [["Capacity", "21"]],
      tags: ["hicap"],
      p: { rounds: 21, clear: false, style: "glock" },
    },
    {
      id: "pc-mag-33",
      regulatory: ["magazine.over-10", "magazine.over-15"],
      brand: "Glock",
      name: "33-round magazine",
      price: 40,
      blurb: "The long factory stick magazine; the usual choice in a carbine.",
      specs: [["Capacity", "33"]],
      tags: ["hicap"],
      p: { rounds: 33, clear: false, style: "glock" },
    },
    {
      id: "pc-mag-31c",
      regulatory: ["magazine.over-10", "magazine.over-15"],
      brand: "Elite Tactical Systems",
      name: "31-round translucent magazine",
      price: 30,
      blurb:
        "Clear polymer body: you can see exactly how many rounds are left at a glance.",
      specs: [["Capacity", "31"]],
      tags: ["hicap"],
      p: { rounds: 31, clear: true, style: "glock" },
    },
    {
      id: "cx-mag-pmag27-gl9",
      regulatory: ["magazine.over-10", "magazine.over-15"],
      brand: "Magpul",
      name: "PMAG 27 GL9",
      price: 25,
      blurb: "All-polymer 27-rounder, a little shorter than the factory stick.",
      tags: ["hicap"],
      p: { rounds: 27, clear: false, style: "glock" },
    },
    {
      id: "cx-mag-d50-gl9",
      regulatory: ["magazine.over-10", "magazine.over-15"],
      brand: "Magpul",
      name: "PMAG D-50 GL9 PCC drum",
      price: 130,
      blurb:
        "Fifty rounds in a drum under a short neck that seats in the magazine well like any other magazine.",
      tags: ["hicap"],
      p: { rounds: 50, clear: false, style: "drum" },
    },
    {
      id: "pc-mag-st30",
      regulatory: ["magazine.over-10", "magazine.over-15"],
      brand: "Factory",
      name: "30-round stick magazine (non-Glock pattern)",
      price: 30,
      blurb:
        "Ribbed polymer stick for the carbines that use their own magazine pattern instead of Glock's.",
      requires: [],
      tags: ["hicap"],
      p: { rounds: 30, clear: false, style: "stick" },
    },
    {
      id: "pc-mag-st20",
      regulatory: ["magazine.over-10", "magazine.over-15"],
      brand: "Factory",
      name: "20-round stick magazine (non-Glock pattern)",
      price: 28,
      blurb: "Shorter version of the ribbed stick magazine.",
      requires: [],
      tags: ["hicap"],
      p: { rounds: 20, clear: false, style: "stick" },
    },
  ],
  { category: "magazine", requires: ["glock.mag.9mm"] }
);

const muzzles: Product[] = tag(
  [
    {
      id: "pc-mz-prong",
      brand: "SilencerCo",
      name: "ASR flash hider 1/2x28",
      price: 80,
      blurb:
        "Three-prong flash hider that also locks a quick-detach suppressor in place.",
      p: { style: "prong" },
    },
    {
      id: "pc-mz-comp",
      brand: "Strike Industries",
      name: "Cookie Cutter compensator",
      price: 60,
      blurb:
        "Top and side ports push the muzzle down and keep the dot on target between shots.",
      p: { style: "comp" },
    },
    {
      id: "pc-mz-can",
      category: "muzzle.suppressor",
      regulatory: ["nfa.suppressor"],
      brand: "Dead Air",
      name: "Wolfman 9 mm suppressor",
      price: 800,
      blurb:
        "Full-size 9 mm can. A blowback carbine with subsonic ammunition is about as quiet as firearms get.",
      tags: ["nfa"],
      p: { style: "suppressor" },
    },
    {
      id: "pc-mz-lug",
      brand: "Factory",
      name: "Three-lug adapter, 1/2x28",
      price: 70,
      blurb:
        "Short collar with three bayonet lugs, so lug-mount suppressors and accessories twist on and off.",
      p: { style: "lug" },
    },
    {
      id: "cx-mz-omega9k",
      category: "muzzle.suppressor",
      regulatory: ["nfa.suppressor"],
      brand: "SilencerCo",
      name: "Omega 9K suppressor",
      price: 700,
      blurb: "Very short 9 mm can that adds little length to a compact build.",
      tags: ["nfa"],
      p: { style: "can9k" },
    },
    {
      id: "pc-mz-obsidian9",
      category: "muzzle.suppressor",
      regulatory: ["nfa.suppressor"],
      brand: "Rugged Suppressors",
      name: "Obsidian 9",
      price: 750,
      blurb: "Long, modular 9 mm suppressor with a hex-flatted front cap.",
      tags: ["nfa"],
      p: { style: "canObs" },
    },
    {
      id: "pc-mz-omega36m",
      category: "muzzle.suppressor",
      regulatory: ["nfa.suppressor"],
      brand: "SilencerCo",
      name: "Omega 36M",
      price: 900,
      blurb:
        "Multi-calibre can with a slim mount section at the back; 9 mm is one of its many calibres.",
      tags: ["nfa"],
      p: { style: "can36" },
    },
  ],
  { category: "muzzle.device", requires: ["thread.1/2x28"] }
);

const chargingHandles: Product[] = tag(
  [
    {
      id: "pc-ch-std",
      brand: "Factory",
      name: "Standard side charging handle",
      price: 25,
      blurb: "Plain knob on the left. It stays still while the gun fires.",
      p: { extended: false, style: "std" },
    },
    {
      id: "pc-ch-ext",
      brand: "Strike Industries",
      name: "Extended ambidextrous charging handle",
      price: 45,
      blurb: "Bigger paddles on both sides, easy to grab with either hand.",
      p: { extended: true, style: "ext" },
    },
    {
      id: "pc-ch-fold",
      brand: "Factory",
      name: "Folding charging handle",
      price: 35,
      blurb:
        "Lever that lies flat along the receiver until you flick it out, so nothing snags.",
      p: { extended: false, style: "fold" },
    },
    {
      id: "pc-ch-ball",
      brand: "Factory",
      name: "Round-knob charging handle",
      price: 30,
      blurb: "Big round knob that is easy to find and hit with gloves on.",
      p: { extended: false, style: "ball" },
    },
  ],
  { category: "action.part" }
);

const triggers: Product[] = tag(
  [
    {
      id: "pc-tr-std",
      brand: "Factory",
      name: "Curved trigger",
      price: 30,
      blurb: "The standard curved blade with a long, smooth pull.",
      p: { flat: false, mat: "steel" },
    },
    {
      id: "pc-tr-flat",
      brand: "Factory",
      name: "Flat-face trigger",
      price: 90,
      blurb:
        "Straight blade that breaks at the same point wherever your finger lands.",
      p: { flat: true, mat: "steelBright" },
    },
    {
      id: "pc-tr-red",
      brand: "Factory",
      name: "Flat-face trigger, red",
      price: 95,
      blurb: "The flat blade in red anodised aluminium.",
      p: { flat: true, mat: "redAnodized" },
    },
  ],
  { category: "trigger" }
);

const slings: Product[] = tag(
  [
    {
      id: "pc-sl-ms4",
      brand: "Magpul",
      name: "MS4 Dual QD Sling GEN2",
      price: 70,
      blurb:
        "Two-point sling with push-button swivels at both ends that converts to single-point.",
      p: { style: "thin" },
    },
    {
      id: "pc-sl-vcas",
      brand: "Blue Force Gear",
      name: "Vickers Combat Applications Sling, padded",
      price: 60,
      blurb:
        "Two-point sling with a pull tab for fast length changes and a pad where it crosses the shoulder.",
      p: { style: "padded" },
    },
    {
      id: "pc-sl-single",
      brand: "Factory",
      name: "Single-point bungee sling",
      price: 30,
      blurb:
        "One attachment point behind the grip; the gun hangs in front of the chest and swaps shoulders easily.",
      p: { style: "single" },
    },
  ],
  { category: "sling", requires: ["sling.qd"] }
);

const CORE = "Core parts";
const SIGHTS = "Optics & sights";
const LIGHTS = "Lights & lasers";
const SUPPORT = "Grips & support";

const slots: SlotDef[] = [
  {
    id: "barrel",
    offers: ["thread.1/2x28"],
    label: "Barrel",
    section: CORE,
    options: barrels,
    defaultId: "pc-bbl-16",
    optional: false,
  },
  {
    id: "handguard",
    offers: ["mlok", "picatinny"],
    label: "Handguard",
    section: CORE,
    options: handguards,
    defaultId: "pc-hg-long",
    optional: false,
  },
  {
    id: "stock",
    label: "Stock",
    section: CORE,
    options: stocks,
    defaultId: "pc-st-fold",
    optional: false,
  },
  {
    id: "magazine",
    offers: ["glock.mag.9mm"],
    label: "Magazine",
    section: CORE,
    options: magazines,
    defaultId: "pc-mag-33",
    optional: true,
    hint: "Takes Glock-pattern 9 mm magazines; the stick magazines suit carbines built on the other common pattern.",
  },
  {
    id: "muzzle",
    offers: ["thread.1/2x28"],
    label: "Muzzle device",
    section: CORE,
    options: muzzles,
    defaultId: "pc-mz-prong",
    optional: true,
    hint: "Screws onto the 1/2x28 muzzle thread.",
  },
  {
    id: "chargingHandle",
    label: "Charging handle",
    section: CORE,
    options: chargingHandles,
    defaultId: "pc-ch-std",
    optional: false,
  },
  {
    id: "trigger",
    label: "Trigger",
    section: CORE,
    options: triggers,
    defaultId: "pc-tr-std",
    optional: false,
  },
  {
    id: "optic",
    offers: ["picatinny"],
    label: "Optic",
    section: SIGHTS,
    options: RIFLE_OPTICS,
    defaultId: "op-510c",
    optional: true,
  },
  {
    id: "magnifier",
    offers: ["picatinny"],
    label: "Magnifier",
    section: SIGHTS,
    options: MAGNIFIERS,
    defaultId: null,
    optional: true,
    hint: "Flips in behind a red dot or holographic sight.",
  },
  {
    id: "sights",
    offers: ["picatinny"],
    label: "Iron sights",
    section: SIGHTS,
    options: IRON_SIGHTS,
    defaultId: "si-mbus",
    optional: true,
  },
  {
    id: "light",
    offers: ["mlok"],
    label: "Weapon light",
    section: LIGHTS,
    options: RIFLE_LIGHTS,
    defaultId: "li-m600",
    optional: true,
  },
  {
    id: "laser",
    offers: ["picatinny"],
    label: "Laser",
    section: LIGHTS,
    options: LASERS,
    defaultId: null,
    optional: true,
  },
  {
    id: "foregrip",
    offers: ["mlok"],
    label: "Foregrip",
    section: SUPPORT,
    options: FOREGRIPS,
    defaultId: null,
    optional: true,
  },
  {
    id: "sling",
    offers: ["sling.qd"],
    label: "Sling",
    section: SUPPORT,
    options: slings,
    defaultId: null,
    optional: true,
    hint: "Clips into the push-button socket on the left of the receiver.",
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

const lengthIn = (barrel: Product | undefined) =>
  (barrel?.p?.lengthIn as number | undefined) ?? 16;
const hgEndX = (hg: Product) => pc.PCC.REC_FRONT + (hg.p?.len as number);
/** Where the shroud's rear collar sits on the barrel. */
const shroudRear = (len: number) => pc.muzzleX(len) + 12 - pc.SHROUD_LEN;

/** Why a handguard cannot go over this barrel, or null. */
function handguardFit(barrel: Product | undefined, hg: Product): string | null {
  const len = lengthIn(barrel);
  if (barrel?.p?.shroud) {
    return hgEndX(hg) > shroudRear(len)
      ? "Runs into the barrel shroud; use a shorter handguard"
      : null;
  }
  if (hgEndX(hg) > pc.muzzleShoulderX(len) - 2) {
    return `Too long for a ${len}" barrel`;
  }
  return null;
}

/** Shortest handguard each M-LOK accessory needs room on. */
const MLOK_ROOM: Record<string, number> = { light: 100, foregrip: 110 };

function blocked(
  build: Build,
  slotId: string,
  product: Product
): string | null {
  const barrel = pick(build, "barrel");
  if (slotId === "muzzle" && barrel?.p?.shroud) {
    return "The barrel shroud covers the muzzle threads";
  }
  if (slotId === "handguard") return handguardFit(barrel, product);
  const hg = pick(build, "handguard");
  if (hg && slotId in MLOK_ROOM) {
    if (!hg.p?.mlok) return "The nose cap has no M-LOK slots";
    if ((hg.p?.len as number) < MLOK_ROOM[slotId])
      return "Needs a longer handguard";
  }
  if (slotId === "laser" && hg && (hg.p?.len as number) < 100) {
    return "The handguard rail is too short for a laser";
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
  if (hg && handguardFit(barrel, hg)) {
    const fits = handguards
      .filter((h) => !handguardFit(barrel, h))
      .sort((a, b) => hgEndX(b) - hgEndX(a));
    // the longest of the same style first, then the longest of any style
    const best =
      fits.find((h) => h.p?.style === hg.p?.style) ?? fits[0] ?? undefined;
    if (best) {
      picks.handguard = best.id;
      changes.push(
        barrel?.p?.shroud
          ? `Handguard changed to the ${best.name} to clear the shroud.`
          : `Handguard changed to the ${best.name} to fit the ${lengthIn(barrel)}" barrel.`
      );
    }
  }
  const muzzle = pick(next, "muzzle");
  if (muzzle && blocked(next, "muzzle", muzzle)) {
    picks.muzzle = null;
    changes.push(
      `${muzzle.name} removed: the shroud covers the muzzle threads.`
    );
  }
  for (const slot of ["light", "foregrip", "laser"]) {
    const item = pick(next, slot);
    const why = item && blocked(next, slot, item);
    if (item && why) {
      picks[slot] = null;
      changes.push(`${item.name} removed: ${why.toLowerCase()}.`);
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

const UPPER = "Upper receiver";
const ACTION = "Bolt & recoil";
const BARREL = "Barrel & handguard";
const LOWER = "Lower receiver";
const FCG = "Fire control";
const STOCK = "Stock";
const ACC = "Accessories";

const P = pc.PCC;
/** Where the handguard goes in the exploded view; its accessories fan out from here. */
const HG_EXPLODE: Vec3 = [90, 75, 0];
const LOWER_EXPLODE: Vec3 = [0, -130, 0];
const RAIL_REAR = P.REC_REAR + 1;

function assemble(build: Build): Assembly {
  const parts: PartInstance[] = [];
  const notes: BuildNote[] = [];
  const anchors: Record<string, Vec3> = {};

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
  const low = (dx: number, dy: number, dz: number): Vec3 => [
    LOWER_EXPLODE[0] + dx,
    LOWER_EXPLODE[1] + dy,
    LOWER_EXPLODE[2] + dz,
  ];

  const barrel = pick(build, "barrel") ?? barrels[0];
  const hg = pick(build, "handguard") ?? handguards[1];
  const stock = pick(build, "stock") ?? stocks[0];
  const ch = pick(build, "chargingHandle") ?? chargingHandles[0];
  const mag = pick(build, "magazine");
  const shroud = !!barrel.p?.shroud;
  const muzzle = shroud ? undefined : pick(build, "muzzle");

  const len = lengthIn(barrel);
  const hgLen = hg.p?.len as number;
  const hgStyle = (hg.p?.style as string) ?? "mlok";
  const hgEnd = hgEndX(hg);
  const shoulder = pc.muzzleShoulderX(len);

  /* upper receiver */
  add(
    "upper-receiver",
    "Upper receiver",
    UPPER,
    "One-piece aluminium upper that holds the barrel, the bolt and the charging handle. The rail on top runs its whole length.",
    memo("pcc/upper", pc.upperReceiver),
    [0, 75, 0]
  );
  const chStyle = (ch.p?.style as pc.ChStyle) ?? "std";
  const extended = chStyle === "ext";
  add(
    "charging-handle",
    "Charging handle",
    UPPER,
    "Pull it back to cock the bolt. It is not attached to the bolt, so it sits still while the gun fires.",
    memo(`pcc/ch/${chStyle}`, () => pc.chargingHandle(chStyle)),
    [0, 75, -70],
    fromSlot("chargingHandle", ch)
  );
  anchors.chargingHandle = [
    P.CH_X,
    P.CH_Y,
    extended ? -40 : chStyle === "ball" ? -42 : -32,
  ];
  add(
    "stock-hinge",
    "Stock hinge",
    UPPER,
    stock.tags?.includes("shoulder") ||
      String(stock.p?.style).startsWith("brace")
      ? "Hinge block on the back of the receiver. Press the latch and the stock swings forward along the right side."
      : "Hinge block on the back of the receiver, closed off here by the end cap.",
    memo("pcc/hinge", pc.stockHinge),
    [-45, 75, 0]
  );

  /* bolt and recoil */
  add(
    "bolt",
    "Bolt",
    ACTION,
    "Heavy steel block. In a blowback gun its weight and the spring alone hold the breech shut until pressure drops.",
    memo("pcc/bolt", pc.bolt),
    [-30, 150, 0]
  );
  add(
    "recoil-spring",
    "Recoil spring and guide rod",
    ACTION,
    "Drives the bolt forward to strip and chamber the next round after each shot.",
    memo("pcc/spring", pc.recoilSpring),
    [-150, 150, 0]
  );
  add(
    "buffer",
    "Buffer",
    ACTION,
    "Polymer bumper at the back of the receiver that cushions the bolt at the end of its travel.",
    memo("pcc/buffer", pc.buffer),
    [-220, 150, 0]
  );

  /* barrel and handguard */
  add(
    "barrel",
    "Barrel",
    BARREL,
    `${len}-inch 9 mm barrel, threaded 1/2x28 at the muzzle. ${len >= 16 ? "At 16 inches the carbine is an ordinary rifle in law." : "Under 16 inches it is built as a pistol: no stock, or a brace."}`,
    memo(`pcc/barrel/${len}`, () => pc.barrel(len)),
    [150, 0, 0],
    fromSlot("barrel", barrel)
  );
  if (shroud) {
    add(
      "barrel-shroud",
      "Barrel shroud",
      BARREL,
      "Cosmetic tube fixed over the front of the barrel. It looks like a suppressor but does not reduce the report.",
      memo("pcc/shroud", pc.barrelShroud),
      [320, 0, 0],
      { at: [shroudRear(len), 0, 0] }
    );
  }
  add(
    "barrel-nut",
    "Barrel nut",
    BARREL,
    "Threads onto the front of the receiver and clamps the barrel in place. The handguard clamps over it.",
    memo("pcc/nut", pc.barrelNut),
    [80, 0, 0]
  );
  add(
    "handguard",
    "Handguard",
    BARREL,
    hgStyle === "cap"
      ? "Short collar over the barrel nut with a stub of top rail."
      : hgStyle === "slim"
        ? "Slim round handguard with the cocking-tube housing above the barrel and the top rail carried on from the receiver."
        : hgStyle === "polymer"
          ? "Polymer handguard with vent windows; the top rail carries on from the receiver."
          : "Slim free-float tube with M-LOK slots on seven sides and the top rail carried on from the receiver.",
    memo(`pcc/hg/${hgStyle}/${hgLen}`, () =>
      hgStyle === "cap"
        ? pc.handguardCap(hgLen)
        : hgStyle === "slim"
          ? pc.handguardSlim(hgLen)
          : hgStyle === "polymer"
            ? pc.handguardPolymer(hgLen)
            : pc.handguard(hgLen)
    ),
    HG_EXPLODE,
    fromSlot("handguard", hg)
  );
  anchors.handguard = [P.REC_FRONT + hgLen * 0.45, -6, P.MLOK_FACE + 3];
  anchors.barrel = shroud
    ? [shroudRear(len) + pc.SHROUD_LEN * 0.6, 0, 22]
    : [Math.min(hgEnd + 14, shoulder - 4), 0, 12];
  if (muzzle) {
    const style = muzzle.p?.style as pc.MuzzleStyle;
    add(
      "muzzle",
      "Muzzle device",
      BARREL,
      muzzle.blurb,
      memo(`pcc/mz/${style}`, () => pc.muzzleDevice(style)),
      [pc.MUZZLE_LEN[style] > 100 ? 230 : 210, 0, 0],
      { ...fromSlot("muzzle", muzzle), at: [shoulder, 0, 0] }
    );
  }
  anchors.muzzle = shroud
    ? [pc.muzzleX(len) + 16, 0, 0]
    : [
        shoulder +
          (muzzle ? pc.MUZZLE_LEN[muzzle.p?.style as pc.MuzzleStyle] * 0.5 : 8),
        muzzle ? pc.MUZZLE_R[muzzle.p?.style as pc.MuzzleStyle] + 5 : 14,
        0,
      ];

  /* lower receiver */
  add(
    "lower-receiver",
    "Lower receiver (trigger housing)",
    LOWER,
    "Polymer lower with the pistol grip, trigger guard and magazine well moulded in one piece. It carries the fire control parts.",
    memo("pcc/lower", pc.lowerReceiver),
    LOWER_EXPLODE
  );
  add(
    "takedown-pins",
    "Takedown pins",
    LOWER,
    "Two captive pins through the lugs of the upper. Push both out and the receivers come apart.",
    memo("pcc/pins", pc.takedownPins),
    [0, 0, 0]
  );
  add(
    "mag-release",
    "Magazine release",
    LOWER,
    "Paddle at the front of the trigger guard plus a cross button, so the magazine drops with either thumb or the trigger finger.",
    memo("pcc/magrel", pc.magRelease),
    [0, -12, 0]
  );
  add(
    "bolt-release",
    "Bolt release",
    LOWER,
    "Holds the bolt open on an empty magazine. Press it down to close the bolt on a fresh one.",
    memo("pcc/boltrel", pc.boltRelease),
    [0, 6, 0]
  );
  const magStyle = (mag?.p?.style as pc.MagStyle) ?? "glock";
  if (mag) {
    const rounds = mag.p?.rounds as number;
    const clear = !!mag.p?.clear;
    add(
      "magazine",
      "Magazine",
      LOWER,
      magStyle === "drum"
        ? "Drum magazine: a short neck seats in the well and a wound spring in the drum pushes the rounds up into it."
        : `Straight double-stack magazine that feeds up into the bolt.${clear ? " The clear body shows every round." : ""}`,
      memo(`pcc/mag/${magStyle}/${rounds}/${clear}`, () =>
        pc.magazine(rounds, clear, magStyle)
      ),
      low(0, -110, 0),
      fromSlot("magazine", mag)
    );
  }
  anchors.magazine = mag
    ? [-34, P.MAG_TOP - pc.magLength(magStyle, mag.p?.rounds as number) - 4, 0]
    : [-34, -100, 0];

  /* fire control */
  const trig = pick(build, "trigger") ?? triggers[0];
  const flat = !!trig.p?.flat;
  const trigMat = (trig.p?.mat as MatKey) ?? "steel";
  add(
    "trigger",
    "Trigger",
    FCG,
    "Pressing it trips the sear and lets the hammer fall.",
    memo(`pcc/trigger/${flat}/${trigMat}`, () => pc.trigger(flat, trigMat)),
    [0, -12, 0],
    fromSlot("trigger", trig)
  );
  anchors.trigger = [-92, -60, 12];
  add(
    "hammer",
    "Hammer",
    FCG,
    "Spring-driven; swings up through the receiver floor and hits the firing pin at the back of the bolt.",
    memo("pcc/hammer", pc.hammer),
    [0, 14, 0]
  );
  add(
    "safety-selector",
    "Safety selector",
    FCG,
    "Levers on both sides above the grip. On safe, the drum blocks the trigger from moving.",
    memo("pcc/safety", pc.safetySelector),
    [0, -48, 0]
  );

  /* stock */
  const stockStyle = stock.p?.style as pc.StockStyle;
  add(
    "stock",
    "Stock",
    STOCK,
    {
      fixed: "Fixed stock on the hinge mount. It does not fold.",
      twinrod:
        "Telescoping stock; the rods slide into the hinge block to shorten the carbine.",
      folder:
        "Skeleton stock, shown deployed. It folds to the right without blocking the action, so the carbine still fires folded.",
      none: "End plate with a sling loop where a stock would go: the pistol configuration.",
      braceFold:
        "Forearm brace on a folding arm. Its flaps and strap hold the gun to the arm for one-handed shooting.",
      braceTele:
        "Single-fin forearm brace on short telescoping rods, strapped to the arm.",
    }[stockStyle],
    memo(`pcc/stock/${stockStyle}`, () => pc.stock(stockStyle)),
    [-110, 75, 0],
    fromSlot("stock", stock)
  );
  anchors.stock =
    stockStyle === "none" ? [P.HINGE_REAR - 14, 24, 0] : [-340, 36, 0];

  /* accessories ------------------------------------------------------ */
  const snapDown = (x: number) => Math.floor((x - 5) / 10) * 10 + 5;
  const snapUp = (x: number) => Math.ceil((x - 5) / 10) * 10 + 5;
  const snap = (x: number) => Math.round((x - 5) / 10) * 10 + 5;
  /** Receiver x the shared catalog's optic `seat` values are measured from. */
  const SEAT_ORIGIN = -15;
  // the top rail is continuous, so optics may sit forward on the handguard
  const REC_RAIL_END = Math.max(P.REC_FRONT - 2, hgEnd - 2);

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
  const TOP = P.RAIL_TOP;

  const optic = pick(build, "optic");
  if (optic) {
    const m = accessory(optic.p?.model as string);
    const s = seatOn(
      "optic",
      snap(SEAT_ORIGIN + (optic.p?.seat as number)),
      m.span,
      RAIL_REAR,
      REC_RAIL_END
    );
    add("optic", "Optic", ACC, optic.blurb, m.geo, [0, 190, 0], {
      ...fromSlot("optic", optic),
      at: [s.x, TOP, 0],
      travel: s.travel,
      emitters: m.emitters,
    });
    anchors.optic = [s.x, TOP + 62, 0];
  } else {
    anchors.optic = [snap(SEAT_ORIGIN - 65), TOP + 4, 0];
  }

  const magnifier = pick(build, "magnifier");
  if (magnifier && optic?.tags?.includes("dot")) {
    const m = accessory(magnifier.p?.model as string);
    const s = seatOn(
      "magnifier",
      snap(SEAT_ORIGIN + (magnifier.p?.seat as number)),
      m.span,
      RAIL_REAR,
      REC_RAIL_END
    );
    add("magnifier", "Magnifier", ACC, magnifier.blurb, m.geo, [0, 190, 0], {
      ...fromSlot("magnifier", magnifier),
      at: [s.x, TOP, 0],
      travel: s.travel,
    });
    anchors.magnifier = [s.x, TOP + 60, 0];
  } else {
    anchors.magnifier = [snap(SEAT_ORIGIN - 135), TOP + 4, 0];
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
    const rearX = snapUp(RAIL_REAR - rear.span[0]);
    const frontX = snapDown(hgEnd - 3 - front.span[1]);
    frontSightRear = frontX + front.span[0];
    if (fold) frontSightReach = 9;
    add(
      "rear-sight",
      "Rear sight",
      ACC,
      `Rear aperture of the ${irons.name}.${fold ? " Folded flat under the optic." : ""}`,
      rear.geo,
      [-20, 190, 0],
      { ...fromSlot("sights", irons), at: [rearX, TOP, 0] }
    );
    add(
      "front-sight",
      "Front sight",
      ACC,
      `Front post of the ${irons.name}, at the front of the handguard for the longest sight radius.`,
      front.geo,
      [HG_EXPLODE[0], 165, 0],
      { at: [frontX, TOP, 0] }
    );
    anchors.sights = [rearX, TOP + 30, 0];
  } else {
    anchors.sights = [RAIL_REAR + 14, TOP + 4, 0];
  }

  const laser = pick(build, "laser");
  {
    const m = laser ? accessory(laser.p?.model as string) : null;
    const span: [number, number] = m ? m.span : [-30, 30];
    const seat = snapDown(frontSightRear - span[1] - frontSightReach - 4);
    const s = seatOn(
      "laser",
      seat,
      span,
      P.REC_FRONT + 4,
      frontSightRear - frontSightReach
    );
    if (laser && m) {
      add("laser", "Laser", ACC, laser.blurb, m.geo, [HG_EXPLODE[0], 165, 0], {
        ...fromSlot("laser", laser),
        at: [s.x, TOP, 0],
        travel: s.travel,
        emitters: m.emitters,
      });
    }
    anchors.laser = [s.x, TOP + (laser ? 34 : 4), 0];
  }

  /** Side and bottom accessories bolt to an M-LOK rail section first. */
  const place = (x: number, r: number, roll: number): Vec3 => {
    const rad = (roll * Math.PI) / 180;
    return [x, r * Math.cos(rad), r * Math.sin(rad)];
  };
  const mountOnHandguard = (
    slot: string,
    product: Product,
    name: string,
    roll: number,
    seat: number,
    explode: Vec3,
    railSlots: number,
    railExplode?: Vec3
  ) => {
    const m = accessory(product.p?.model as string);
    const s = seatOn(slot, seat, m.span, P.REC_FRONT + 32, hgEnd - 8);
    add(
      `${slot}-rail`,
      "M-LOK rail section",
      ACC,
      `Short Picatinny section bolted into the M-LOK slots so the ${name.toLowerCase()} has something to clamp to.`,
      memo(`pcc/mlokrail/${railSlots}`, () => pc.mlokRail(railSlots)),
      // halfway between the handguard and the accessory it carries, unless
      // that would land it on the barrel
      railExplode ?? [
        (HG_EXPLODE[0] + explode[0]) / 2,
        (HG_EXPLODE[1] + explode[1]) / 2,
        (HG_EXPLODE[2] + explode[2]) / 2,
      ],
      { at: place(s.x, P.MLOK_FACE, roll), roll }
    );
    add(slot, name, ACC, product.blurb, m.geo, explode, {
      ...fromSlot(slot, product),
      at: place(s.x, P.MLOK_FACE + pc.MLOK_RAIL_H, roll),
      roll,
      travel: s.travel,
      emitters: m.emitters,
    });
    return s.x;
  };

  const light = pick(build, "light");
  const lightSeat = snap(hgEnd - 62);
  const lx = light
    ? mountOnHandguard(
        "light",
        light,
        "Weapon light",
        90,
        snap(hgEnd + (light.p?.seat as number)),
        [HG_EXPLODE[0], HG_EXPLODE[1], 110],
        5
      )
    : lightSeat;
  anchors.light = place(lx, P.MLOK_FACE + (light ? 40 : 4), 90);

  const foregrip = pick(build, "foregrip");
  const fgSeat = snap(P.REC_FRONT + Math.min(hgLen * 0.5, hgLen - 70));
  const fx = foregrip
    ? mountOnHandguard(
        "foregrip",
        foregrip,
        "Foregrip",
        180,
        fgSeat,
        [HG_EXPLODE[0], -80, 0],
        7,
        [HG_EXPLODE[0], -34, 0]
      )
    : fgSeat;
  anchors.foregrip = place(fx, P.MLOK_FACE + (foregrip ? 50 : 4), 180);

  /* sling ------------------------------------------------------------ */
  const sl = pick(build, "sling");
  const slingFront = Math.max(hgEnd - 14, P.REC_FRONT + 10);
  if (sl) {
    const style = sl.p?.style as pc.SlingStyle;
    const frontX = Math.round(slingFront);
    add(
      "sling",
      "Sling",
      ACC,
      sl.blurb,
      memo(`pcc/sling/${style}/${frontX}`, () => pc.sling(style, frontX)),
      [250, -300, 0],
      fromSlot("sling", sl)
    );
    anchors.sling =
      style === "single"
        ? [pc.SLING_REAR[0], -150, -32]
        : [(pc.SLING_REAR[0] + slingFront) / 2, -120, -32];
  } else {
    anchors.sling = [pc.SLING_REAR[0], pc.SLING_REAR[1], -26];
  }

  /* notes ------------------------------------------------------------ */
  if (len < 16 && stock.tags?.includes("shoulder")) {
    notes.push({
      level: "info",
      text: `A ${len}" barrel with a shoulder stock makes a short-barreled rifle, an NFA item that needs an approved ATF registration before it is assembled. With no stock or a brace it is built as a pistol.`,
    });
  }
  if (muzzle?.tags?.includes("nfa")) {
    notes.push({
      level: "warn",
      text: "Suppressors are NFA items: they transfer through a licensed dealer with ATF approval, and are not legal in every state.",
    });
  }
  if (shroud) {
    notes.push({
      level: "info",
      text: "The shroud is cosmetic and is not a suppressor, but some states count a barrel shroud as a restricted feature on a semi-automatic rifle.",
    });
  }
  if (mag?.tags?.includes("hicap")) {
    notes.push({
      level: "info",
      text: `Some states cap magazine capacity at 10 or 15 rounds. Check local law before ordering the ${mag.name}.`,
    });
  }
  if (stock.regulatory?.includes("stock.folding-or-telescoping")) {
    notes.push({
      level: "info",
      text: "Some states restrict folding or telescoping stocks on semi-automatic rifles. The fixed stock is the usual choice there.",
    });
  }

  return { parts, notes, anchors };
}

export const PCC: PlatformDef = {
  id: "pcc",
  name: "Pistol-caliber carbine",
  short: "9mm carbine",
  blurb:
    "Blowback 9 mm carbine with a tall railed upper, Glock-pattern magazines and a folding stock.",
  slots,
  finishZones: [
    {
      id: "receiver",
      label: "Upper receiver",
      options: ["black", "fde", "odg", "tungsten", "bronze"],
      defaultId: "black",
    },
    {
      id: "handguard",
      label: "Handguard",
      options: ["black", "fde", "odg", "tungsten", "bronze"],
      defaultId: "black",
    },
    {
      id: "furniture",
      label: "Lower, stock and magazine",
      options: ["black", "fde", "odg", "wolf"],
      defaultId: "black",
    },
  ],
  groups: [UPPER, ACTION, BARREL, LOWER, FCG, STOCK, ACC],
  base: {
    label: "Receivers and small parts",
    detail:
      "Upper and polymer lower, bolt, recoil spring, buffer, fire control group, hinge and pins",
    price: 640,
  },
  blocked,
  reconcile,
  assemble,
};
