import type { Firearm, SavedBuild } from "../contracts";
import { factoryStock } from "../state/stock";
import type { Build, PlatformDef, Product } from "../types";
import { optionLength, slotOption } from "./factory";
import { getFirearm } from "./index";
import {
  type AmmoLoad,
  CALIBER_KEYS,
  CARTRIDGES,
  type Cartridge,
  MAKER_NOTICES,
  type MakerNotice,
  NOTICE_MAKERS,
  NOTICES_CHECKED,
  NOTICES_CHECKED_ISO,
  type RecoilRow,
} from "./research/owner-data";

/*
 * Owner tools: what Gunsemble can tell the owner of the exact build on screen.
 *  1. Ammo check: what the chamber is made to fire, SAAMI's look-alike
 *     warnings, and dangerous mixes across the owner's saved builds (a .300
 *     BLK next to a 5.56, a 20 gauge next to a 12).
 *  2. Speed, energy and recoil at this build's barrel length and weight.
 *  3. Zero and holdover card (catalog/zero.ts, catalog/ballistics.ts).
 *  4. Owner file (catalog/ownerFile.ts).
 *  5. Makers' own safety notices for the model.
 * Estimates are labelled as estimates. Nothing here calls a cartridge safe
 * beyond what SAAMI or the maker lists, and nothing gives gunsmithing steps.
 */

// ---------- numbers as the owner tools show them

/** Whole number with thousands separators, or "—". */
export function num0(x: number | null | undefined): string {
  return x == null || !Number.isFinite(x)
    ? "—"
    : Math.round(x).toLocaleString("en-US");
}

/** One decimal, or "—". */
export function num1(x: number | null | undefined): string {
  return x == null || !Number.isFinite(x)
    ? "—"
    : (Math.round(x * 10) / 10).toFixed(1);
}

/** Two decimals, or "—". */
export function num2(x: number | null | undefined): string {
  return x == null || !Number.isFinite(x)
    ? "—"
    : (Math.round(x * 100) / 100).toFixed(2);
}

/** One decimal with its sign ("+1.2", "−0.4", "0.0"), or "—". */
export function signed1(x: number | null | undefined): string {
  if (x == null || !Number.isFinite(x)) return "—";
  const r = Math.round(x * 10) / 10;
  return (r > 0 ? "+" : r < 0 ? "−" : "") + Math.abs(r).toFixed(1);
}

/** Inches without a trailing ".0": 16 -> "16", 10.5 -> "10.5". */
export const inches = (x: number) => num1(x).replace(/\.0$/, "");

/** Muzzle energy, ft-lb: bullet weight (gr) times speed squared over 450,437. */
export function muzzleEnergy(wGr: number | null | undefined, v: number) {
  return wGr && v ? (wGr * v * v) / 450437 : null;
}

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/** "2017-06" -> "June 2017", "2024-03-05" -> "5 March 2024". */
export function niceDate(d: string | null | undefined): string | null {
  if (!d) return null;
  const m = /^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?$/.exec(d);
  if (!m) return d;
  return (
    (m[3] ? `${Number.parseInt(m[3], 10)} ` : "") +
    (m[2] ? `${MONTHS[Number.parseInt(m[2], 10) - 1]} ` : "") +
    m[1]
  );
}

/**
 * Today on the owner's own calendar (yyyy-mm-dd). toISOString() gives the UTC
 * date, which is already tomorrow on a US evening.
 */
export function localDate(d: Date = new Date()): string {
  const two = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
}

/** Whole days from a yyyy-mm-dd date to today on the owner's calendar. */
export function daysSince(
  iso: string | null | undefined,
  now: Date = new Date()
): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
  if (!m) return null;
  return Math.round(
    (Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) -
      Date.UTC(+m[1], +m[2] - 1, +m[3])) /
      864e5
  );
}

/** How long ago, for a read that is over a month old. */
export function ago(days: number): string {
  if (days >= 365) return "over a year ago";
  if (days >= 60) return `about ${Math.round(days / 30.44)} months ago`;
  return "over a month ago";
}

// ---------- 1) the chamber of a build

/**
 * The AR-15, AK and PCC part sets are built around one cartridge each, so a
 * build with no firearm listing takes that cartridge unless a barrel names
 * another.
 */
const PLATFORM_CARTRIDGE: Record<string, string> = {
  ar15: "556nato",
  ak: "762x39",
  pcc: "9mm",
};

/** Cartridges named in a listing's model, family or variant text (used when the listing has no caliber). */
const NAME_CARTRIDGE: [RegExp, string][] = [
  [/\b300\s*(aac\s*)?(blk|blackout)\b/i, "300blk"],
  [/\b5\.56\b/i, "556nato"],
  [/\.223 wylde/i, "223wylde"],
  [/\.223\b/i, "223rem"],
  [/\b\.?308\b/i, "308win"],
  [/7\.62\s*x\s*39/i, "762x39"],
  [/7\.62\s*x\s*51/i, "762nato"],
  [/6\.5\s*(creedmoor|cm)\b/i, "65cm"],
  [/6\.5\s*prc/i, "65prc"],
  [/\b9\s*mm\b/i, "9mm"],
  [/\b10\s*mm\b/i, "10mm"],
  [/\.380\b/i, "380"],
  [/\.40 s&w|\.40\b/i, "40sw"],
  [/\.45 acp|\.45 auto/i, "45acp"],
  [/\.45 colt/i, "45colt"],
  [/\.45-70/i, "4570"],
  [/\.357\b/i, "357mag"],
  [/\.38 special|\.38 spl/i, "38spl"],
  [/\.44 mag/i, "44mag"],
  [/\.22 wmr|\.22 mag/i, "22wmr"],
  [/\.22 lr|\.22 long rifle/i, "22lr"],
  [/\b12[\s-]*(gauge|ga)\b/i, "12ga"],
  [/\b20[\s-]*(gauge|ga)\b/i, "20ga"],
  [/\.30-30/i, "3030"],
  [/5\.7\s*x\s*28/i, "57x28"],
];

/** A CARTRIDGES key from the catalog's caliber text. */
export function caliberKey(cal: string | null | undefined): string | null {
  return cal ? CALIBER_KEYS[String(cal).toLowerCase().trim()] || null : null;
}

/** The first cartridge a piece of text names. */
export function cartridgeInText(txt: string | null | undefined): string | null {
  let hit: string | null = null;
  if (txt)
    for (const [re, key] of NAME_CARTRIDGE) if (!hit && re.test(txt)) hit = key;
  return hit;
}

function cartridgeInName(fa: Firearm | null | undefined): string | null {
  if (!fa) return null;
  return cartridgeInText(
    [fa.model, fa.variant, fa.family].filter(Boolean).join(" ")
  );
}

/** .223 Wylde is a chamber design, not a SAAMI cartridge: it has no loads of its own. */
const CARTRIDGE_EXTRA: Record<string, Cartridge> = {
  "223wylde": {
    n: ".223 Wylde",
    aka: [],
    kind: "rifle",
    loads: [],
    wylde: true,
  },
};

export function cartridge(key: string | null | undefined): Cartridge | null {
  return key ? CARTRIDGES[key] || CARTRIDGE_EXTRA[key] || null : null;
}

/** The cartridge whose loads give speed and ballistics: .223 Wylde barrels use the 5.56 NATO loads. */
export const ballisticKey = (key: string) =>
  key === "223wylde" ? "556nato" : key;

/** Where the chamber was read from. */
export type ChamberFrom =
  | "barrel"
  | "listing"
  | "name"
  | "owner"
  | "platform"
  | "unknown";

export interface Chamber {
  key: string | null;
  from: ChamberFrom;
  /** The barrel that names the cartridge (from "barrel"). */
  part?: Product;
  fa: Firearm | null;
}

/**
 * The chamber of a build. A barrel that names its cartridge decides on a
 * platform build, or when the owner swapped the listed gun's barrel. A listed
 * gun's own barrel is never read: it may be a stand-in from another model.
 * picks: the cartridges owners chose for listings with no caliber, by
 * firearm (or platform) id.
 */
export function chamberOf(
  def: PlatformDef,
  build: Build,
  picks: Record<string, string | null> | null | undefined
): Chamber {
  const fa = getFirearm(build.firearmId) ?? null;
  const bar =
    slotOption(def, build, "barrel") || slotOption(def, build, "barrels");
  const chosen = picks || {};
  if (bar?.p?.cal === "300blk")
    return { key: "300blk", from: "barrel", part: bar, fa };
  if (bar && /\.223 Wylde/i.test(bar.name || ""))
    return { key: "223wylde", from: "barrel", part: bar, fa };
  let k = caliberKey(fa?.caliber);
  const kb = bar ? cartridgeInText(bar.name) : null;
  if (kb && kb !== k) {
    const sid = slotOption(def, build, "barrel") ? "barrel" : "barrels";
    let stockPick: string | null | undefined;
    if (fa) {
      try {
        stockPick = factoryStock(def, build).stock.picks[sid];
      } catch {
        stockPick = build.picks[sid];
      }
    }
    if (!fa || build.picks[sid] !== stockPick)
      return { key: kb, from: "barrel", part: bar ?? undefined, fa };
  }
  if (k) return { key: k, from: "listing", fa };
  k = cartridgeInName(fa);
  if (k) return { key: k, from: "name", fa };
  k = chosen[fa?.id || def.id] ?? null;
  if (k) return { key: k, from: "owner", fa };
  if (!fa && PLATFORM_CARTRIDGE[def.id])
    return { key: PLATFORM_CARTRIDGE[def.id], from: "platform", fa: null };
  return { key: null, from: "unknown", fa };
}

/** The chamber of a saved build, from its code (platform;fa=id;slot=option;...). */
export function savedBuildCartridge(b: SavedBuild): string | null {
  try {
    const parts = String(b?.code || "")
      .replace(/^#/, "")
      .split(";");
    const plat = parts[0];
    const picks: Record<string, string> = {};
    for (const p of parts.slice(1)) {
      const i = p.indexOf("=");
      if (i > 0) picks[p.slice(0, i)] = p.slice(i + 1);
    }
    const fa = getFirearm(b.firearmId || picks.fa) ?? null;
    const bar = picks.barrel || picks.barrels || "";
    if (/300blk/.test(bar)) return "300blk";
    if (/223w/.test(bar)) return "223wylde";
    const k = caliberKey(fa?.caliber) || cartridgeInName(fa);
    if (k) return k;
    if (!fa && PLATFORM_CARTRIDGE[plat]) return PLATFORM_CARTRIDGE[plat];
  } catch {
    // a code this cannot read names no chamber
  }
  return null;
}

// ---------- what SAAMI says about each chamber

/** [text, source key, detail] */
export type AmmoRule = [text: string, src: string, detail?: string];

/**
 * also: cartridges SAAMI lists as generally safe in this chamber; never:
 * combinations SAAMI calls unsafe; note: SAAMI cautions.
 */
export const AMMO_RULES: Record<
  string,
  { also?: AmmoRule[]; never?: AmmoRule[]; note?: AmmoRule[] }
> = {
  "556nato": {
    also: [
      [
        ".223 Remington",
        "saamiFaq",
        "SAAMI says .223 Remington is safe in a 5.56 military-specification chamber. Some 5.56 chambers are not built to that specification, so check the owner's manual.",
      ],
    ],
  },
  "223rem": {
    never: [
      [
        "5.56x45mm NATO",
        "saamiFaq",
        "SAAMI calls 5.56 NATO unsafe in a barrel marked .223 Remington: the shorter throat can raise pressure.",
      ],
    ],
  },
  "223wylde": {
    note: [
      [
        "Cartridges",
        "saamiNames",
        ".223 Wylde is a chamber design, not a SAAMI cartridge. Fire only what the barrel's maker lists for it.",
      ],
    ],
  },
  "357mag": {
    also: [[".38 Special, .38 Short Colt and .38 Long Colt", "saamiInter"]],
  },
  "38spl": {
    also: [[".38 Short Colt and .38 Long Colt", "saamiInter"]],
    note: [
      [
        "+P ammunition",
        "saamiInter",
        "SAAMI lists .38 Special +P as a chambering of its own. Use +P only if the maker lists it for this gun.",
      ],
    ],
  },
  "44mag": { also: [[".44 S&W Special", "saamiInter"]] },
  "454": { also: [[".45 Colt", "saamiInter"]] },
  "22lr": {
    also: [[".22 Short, .22 Long and .22 Long Rifle shot", "saamiInter"]],
  },
  "22wmr": {
    also: [[".22 Winchester Rimfire and .22 Remington Special", "saamiInter"]],
  },
  "300blk": { also: [[".300 Whisper", "saamiInter"]] },
  "308win": {
    never: [
      [
        "7.62x51mm NATO military ammunition, unless the maker lists it",
        "saamiInter",
        "SAAMI: fire ammunition made to military standards only in firearms marked for it. It can match .308 Winchester's size but run at higher pressure.",
      ],
    ],
  },
  "762nato": {
    note: [
      [
        ".308 Winchester",
        "saamiInter",
        "SAAMI warns that some military rifles have headspace too long for commercial .308 Winchester cartridges. Check the owner's manual.",
      ],
    ],
  },
  "12ga": {
    never: [
      [
        "16, 20 or 28 gauge shells",
        "saamiInter",
        'SAAMI: different gauges are never interchangeable. A 20 gauge shell can slide into a 12 gauge barrel and stick in the forcing cone, and a 12 gauge shell loaded behind it can burst the barrel (the "12/20 burst").',
      ],
    ],
    note: [
      [
        "Shell length",
        "saamiInter",
        "Shorter shells are fine in a longer chamber of the same gauge, never longer shells in a shorter chamber. The chamber length is marked on the barrel.",
      ],
    ],
  },
  "20ga": {
    never: [
      [
        "12, 16 or 28 gauge shells",
        "saamiInter",
        "SAAMI: different gauges are never interchangeable, and it names 28 gauge shells in a 20 gauge gun as a known hazard.",
      ],
    ],
    note: [
      [
        "Shell length",
        "saamiInter",
        "Shorter shells are fine in a longer chamber of the same gauge, never longer shells in a shorter chamber. The chamber length is marked on the barrel.",
      ],
    ],
  },
};

export interface AmmoMix {
  /** This build's chamber. */
  a: string[];
  /** A chamber elsewhere among the saved builds. */
  b: string[];
  lvl: "bad" | "warn";
  t: string;
  d: string;
  src: string[];
}

const BLK_556: Omit<AmmoMix, "a" | "b"> = {
  lvl: "bad",
  t: ".300 BLK and 5.56 rounds are easy to mix up",
  d: ".300 BLK uses the same magazines as 5.56, but its bullet is .30 caliber and a 5.56 bore is .22 caliber. SAAMI warns that a round that fits a chamber is not safe because it fits. Keep the two apart and mark the magazines.",
  src: ["saamiNames"],
};
const GA_12_20: Omit<AmmoMix, "a" | "b"> = {
  lvl: "bad",
  t: "12 and 20 gauge in the same house",
  d: "SAAMI's 12/20 burst: a 20 gauge shell can drop into a 12 gauge barrel and stick, and the next 12 gauge shell fired behind it can burst the barrel. Keep the shells in separate places.",
  src: ["saamiInter"],
};

/** Mixes across saved builds that SAAMI's documents warn about. */
export const AMMO_MIXES: AmmoMix[] = [
  { a: ["556nato", "223rem", "223wylde"], b: ["300blk"], ...BLK_556 },
  { a: ["300blk"], b: ["556nato", "223rem", "223wylde"], ...BLK_556 },
  { a: ["12ga"], b: ["20ga"], ...GA_12_20 },
  { a: ["20ga"], b: ["12ga"], ...GA_12_20 },
  {
    a: ["223rem"],
    b: ["556nato"],
    lvl: "warn",
    t: "5.56 NATO ammunition is not for this .223 Remington gun",
    d: "SAAMI calls 5.56 NATO unsafe in a barrel marked .223 Remington, so ammunition bought for your 5.56 gun should not go in this one.",
    src: ["saamiFaq"],
  },
  {
    a: ["556nato"],
    b: ["223rem"],
    lvl: "warn",
    t: "Your .223 Remington gun cannot share this gun's 5.56 ammunition",
    d: "SAAMI calls 5.56 NATO unsafe in a barrel marked .223 Remington. .223 Remington is fine in a 5.56 military-specification chamber.",
    src: ["saamiFaq"],
  },
  {
    a: ["38spl"],
    b: ["357mag"],
    lvl: "warn",
    t: ".357 Magnum ammunition is not for this .38 Special",
    d: "SAAMI lists .38 Special as generally safe in .357 Magnum guns, but not .357 Magnum in .38 Special guns.",
    src: ["saamiInter"],
  },
  {
    a: ["45colt"],
    b: ["454"],
    lvl: "warn",
    t: ".454 Casull ammunition is not for this .45 Colt",
    d: "SAAMI lists .45 Colt as generally safe in .454 Casull guns, but not the reverse.",
    src: ["saamiInter"],
  },
  {
    a: ["308win"],
    b: ["762nato"],
    lvl: "warn",
    t: "Military 7.62 NATO ammunition and this .308 Winchester",
    d: "SAAMI: fire ammunition made to military standards only in firearms marked for it.",
    src: ["saamiInter"],
  },
];

export interface Household {
  /** Chamber -> names of the saved builds with it (this build left out). */
  keys: Record<string, string[]>;
  /** How many builds are saved. */
  saved: number;
  /** How many of them have a known chamber. */
  counted: number;
  mixes: { m: AmmoMix; who: string[] }[];
}

/** The chambers across the saved builds, and the risky mixes with this one. */
export function household(
  curKey: string | null,
  curCode: string | null,
  saved: readonly SavedBuild[]
): Household {
  // a plain object, so chambers list in the same order as Object.keys gives
  const keys: Record<string, string[]> = {};
  let n = 0;
  for (const b of saved) {
    if (curCode && b.code === curCode) continue;
    const k = savedBuildCartridge(b);
    if (!k) continue;
    keys[k] = keys[k] || [];
    keys[k].push(b.name || "Saved build");
    n++;
  }
  const mixes: Household["mixes"] = [];
  if (curKey)
    for (const m of AMMO_MIXES) {
      if (!m.a.includes(curKey)) continue;
      const who: string[] = [];
      for (const k of m.b) for (const nm of keys[k] || []) who.push(nm);
      if (who.length) mixes.push({ m, who });
    }
  return { keys, saved: saved.length, counted: n, mixes };
}

// ---------- 2) speed, energy and recoil

/**
 * 5.56 NATO loses speed faster in short barrels than the 28 fps/in average:
 * offsets from the 20 in figure, from the SS109/M855 barrel-length table
 * cited by Wikipedia (10.6, 14.2, 16.5 and 20.0 in).
 */
const CURVE_556: [number, number][] = [
  [10.6, -414],
  [14.2, -186],
  [16.5, -98],
  [20, 0],
];

function curveOffset(c: [number, number][], x: number): number | null {
  let a = c[0];
  if (x <= a[0]) {
    const b = c[1];
    return a[1] + ((x - a[0]) * (b[1] - a[1])) / (b[0] - a[0]);
  }
  for (let i = 1; i < c.length; i++) {
    const b = c[i];
    if (x <= b[0]) return a[1] + ((x - a[0]) * (b[1] - a[1])) / (b[0] - a[0]);
    a = b;
  }
  return null;
}

/**
 * How a speed was worked out: same (a barrel this length), k (fps per inch),
 * curve (the 5.56 table), carbine (a published long-barrel gain), between
 * (between the handgun and carbine figures) or none (no sourced figure).
 */
export type VelocityHow =
  | "same"
  | "k"
  | "curve"
  | "carbine"
  | "between"
  | "none";

export interface Velocity {
  v: number;
  how: VelocityHow;
  /** Source keys (some may be missing). */
  src: (string | undefined)[];
}

/** Muzzle speed of load L of cartridge key from a bbl inch barrel. */
export function velocityAt(
  key: string,
  L: AmmoLoad | null | undefined,
  bbl: number | null | undefined
): Velocity | null {
  const c = cartridge(ballisticKey(key));
  if (!c || !L) return null;
  if (L.bbl == null || bbl == null || !Number.isFinite(bbl))
    return { v: L.v, how: "none", src: [L.vSrc] };
  const d = bbl - L.bbl;
  const src: (string | undefined)[] = [L.vSrc];
  if (Math.abs(d) < 0.05) return { v: L.v, how: "same", src };
  if (ballisticKey(key) === "556nato" && L.bbl === 20) {
    const off = curveOffset(CURVE_556, bbl);
    const v = off != null ? L.v + off : L.v + (c.k as number) * d;
    return {
      v,
      how: off != null ? "curve" : "k",
      src: src.concat([c.kSrc]),
    };
  }
  if (c.kind === "pistol") {
    // the fps-per-inch figure is for handgun lengths, so it is used up to 2 in past the test barrel
    const reach = 2;
    const vk = c.k ? L.v + c.k * Math.min(d, reach) : null;
    if (d < 0)
      return c.k
        ? { v: L.v + c.k * d, how: "k", src: src.concat([c.kSrc]) }
        : { v: L.v, how: "none", src };
    if (c.long && bbl >= c.long.len - 0.25)
      return {
        v: L.v + c.long.gain,
        how: "carbine",
        src: src.concat([c.long.src]),
      };
    if (d <= reach)
      return c.k
        ? { v: vk as number, how: "k", src: src.concat([c.kSrc]) }
        : { v: L.v, how: "none", src };
    if (c.long) {
      const x0 = L.bbl + (c.k ? reach : 0);
      const v0 = c.k ? (vk as number) : L.v;
      const v1 = L.v + c.long.gain;
      const u = Math.max(0, Math.min(1, (bbl - x0) / (c.long.len - x0)));
      return {
        v: v0 + (v1 - v0) * u,
        how: "between",
        src: src.concat([c.kSrc, c.long.src].filter(Boolean)),
      };
    }
    return c.k
      ? { v: vk as number, how: "k", src: src.concat([c.kSrc]) }
      : { v: L.v, how: "none", src };
  }
  if (c.k)
    return {
      v: Math.max(L.v * 0.5, L.v + c.k * d),
      how: "k",
      src: src.concat([c.kSrc]),
    };
  return { v: L.v, how: "none", src };
}

/**
 * Free recoil energy (ft-lb), scaled from a published row: energy goes with
 * momentum squared over gun weight (SAAMI's recoil formula). Bullet weight and
 * speed are scaled together, which is an approximation.
 */
export function freeRecoil(
  key: string,
  L: AmmoLoad | null | undefined,
  v: number | null | undefined,
  gunLb: number | null | undefined
): { e: number; ref: RecoilRow } | null {
  const c = cartridge(ballisticKey(key));
  if (!c || !c.rc || !L || !v || !gunLb) return null;
  const r = c.rc;
  const mom = (L.w * v) / (r.w * r.v);
  return { e: r.e * mom * mom * (r.lb / gunLb), ref: r };
}

/** Barrel length of the build (inches): the barrel part's, else the listing's. */
export function barrelInches(
  def: PlatformDef,
  build: Build,
  fa: Firearm | null | undefined
): number | null {
  const bar =
    slotOption(def, build, "barrel") || slotOption(def, build, "barrels");
  let l = bar ? optionLength(bar) : null;
  if (l == null && fa) l = fa.barrelLengthIn || null;
  return l;
}

// ---------- 5) makers' safety notices

export function noticesFor(fa: Firearm | null | undefined): MakerNotice[] {
  return fa ? MAKER_NOTICES.filter((n) => (n.ids || []).includes(fa.id)) : [];
}

/** One line for the ammo section and the owner file when no notice matches. */
export interface NoticeLine {
  lvl: "ok" | "bad" | "info";
  t: string;
  u?: string | null;
}

export function noticeLine(fa: Firearm | null | undefined): NoticeLine | null {
  if (!fa) return null;
  const list = noticesFor(fa);
  const mk = NOTICE_MAKERS[fa.brand] || null;
  if (list.length)
    return {
      lvl: "bad",
      t: `${list.length} maker safety notice${list.length > 1 ? "s" : ""} on file for the ${fa.model}. See the top of this summary.`,
    };
  if (mk && mk[0] === "read") {
    // a read over a month old is no longer shown as a green check
    const age = daysSince(NOTICES_CHECKED_ISO);
    if (age != null && age > 31)
      return {
        lvl: "info",
        t: `No maker safety notices were on file for the ${fa.model} when Gunsemble last read ${fa.brand}'s recall page, on ${NOTICES_CHECKED} (${ago(age)}). Check ${fa.brand}'s page for anything newer.`,
        u: mk[1],
      };
    return {
      lvl: "ok",
      t: `No maker safety notices on file for the ${fa.model}. ${fa.brand}'s recall page was read on ${NOTICES_CHECKED}.`,
      u: mk[1],
    };
  }
  if (mk)
    return {
      lvl: "info",
      t: `No notice on file for the ${fa.model}, but Gunsemble has read only some of ${fa.brand}'s notices. Check ${fa.brand}'s website too.`,
      u: mk[1],
    };
  return {
    lvl: "info",
    t: `Gunsemble has not read ${fa.brand}'s safety notices yet. Check ${fa.brand}'s website for recalls.`,
  };
}
