import type { Build, PlatformDef, PlatformId } from "../types";
import { slotOption } from "./factory";
import {
  ballisticKey,
  barrelInches,
  cartridge,
  chamberOf,
  num2,
} from "./owner";
import type { AmmoLoad } from "./research/owner-data";
import { isPistolPlatform, topOpticFor } from "./topOptics";

/*
 * The zero and holdover card's starting point for a build: how high the
 * sight sits above the bore, which distances suit the cartridge, and whether
 * a card makes sense at all (a bead can't be adjusted).
 */

/**
 * Rail top above the bore in Gunsemble's 3D models (mm). Optics put their
 * centre 39 mm above the rail (lower-1/3 height) and rail iron sights sit at
 * 36 mm (OWNER_SOURCES.model3d).
 */
const RAIL_MM: Partial<Record<PlatformId, number>> = {
  ar15: 30,
  bolt: 30,
  rimfire: 30,
  pcc: 36,
  bullpup: 35,
  shotgun: 27,
  ak: 35,
  classic: 30,
  lever: 26,
};

/** Iron sights that clamp on the top rail (AR-style flip-ups); other platforms carry theirs on the barrel. */
const RAIL_IRONS = new Set<PlatformId>(["ar15", "bullpup", "pcc"]);

/** A bead (or a bead-type front sight with no rear sight) can't be adjusted, so there is no zero to set. */
export function beadOnly(def: PlatformDef, build: Build): boolean {
  if (slotOption(def, build, "optic")) return false;
  if (def.id === "breakaction") return true;
  if (def.id !== "shotgun") return false;
  const s = slotOption(def, build, "sights");
  const n = s ? s.name || "" : "";
  return !s || (/bead|big dot/i.test(n) && !/ghost|rifle|shotrail/i.test(n));
}

/** Sight height above the bore (in), and how it was found. */
export function sightHeight(
  def: PlatformDef,
  build: Build
): { h: number; how: string } {
  const o = slotOption(def, build, "optic");
  const od = o ? topOpticFor(o) : null;
  const irons = slotOption(def, build, "sights");
  // AK sights are part of the gun, not a separate part here
  const builtIn = def.id === "ak";
  const none =
    !o && !irons && !builtIn
      ? " This build has no optic or sights yet, so a typical optic height is used."
      : "";
  if (isPistolPlatform(def.id))
    return o || !irons
      ? {
          h: 0.95,
          how: `pistol optic centre about 24 mm above the bore in the 3D model.${none}`,
        }
      : {
          h: 0.6,
          how: "iron sights about 15 mm above the bore in the 3D model.",
        };
  const rail = RAIL_MM[def.id];
  if (o || (!irons && !builtIn)) {
    if (rail == null)
      return {
        h: 1.75,
        how: `no rail height on file for this model, so this is a typical figure.${none}`,
      };
    const abs = od?.cw === "abs";
    return {
      h: (rail + (abs ? 36 : 39)) / 25.4,
      how: `rail top ${num2(rail / 25.4)} in above the bore plus ${
        abs
          ? "1.42 in to an absolute co-witness optic's centre"
          : "1.54 in to the optic centre"
      } (3D model).${none}`,
    };
  }
  const nm = irons ? irons.name || "" : "";
  if (def.id === "classic")
    return {
      h: 34 / 25.4,
      how: "the 3D model's iron-sight line, 34 mm above the bore.",
    };
  if (def.id === "shotgun" && /ghost|shotrail/i.test(nm))
    return {
      h: 29.5 / 25.4,
      how: "ghost-ring front post 29.5 mm above the bore in the 3D model.",
    };
  if (def.id === "shotgun" && /rifle/i.test(nm))
    return {
      h: 25.6 / 25.4,
      how: "rifle-sight front post 25.6 mm above the bore in the 3D model.",
    };
  if (RAIL_IRONS.has(def.id) && rail != null)
    return {
      h: (rail + 36) / 25.4,
      how: `rail top ${num2(rail / 25.4)} in above the bore plus 1.42 in to the iron sights (3D model).`,
    };
  return {
    h: 0.9,
    how: "a typical height for iron sights on the barrel, not a measured one.",
  };
}

export type ZeroClass = "hg" | "pcc" | "rim" | "shot" | "sub" | "int" | "full";

/** Handgun, pistol-caliber carbine, rimfire, shotgun slug, subsonic, intermediate or full-power rifle. */
export function zeroClass(
  key: string,
  def: PlatformDef,
  bbl: number | null,
  L: AmmoLoad | null | undefined
): ZeroClass {
  const kind = cartridge(ballisticKey(key))?.kind;
  if (kind === "shotgun") return "shot";
  if (
    isPistolPlatform(def.id) ||
    (kind === "pistol" && (bbl == null || bbl < 8))
  )
    return "hg";
  if (kind === "rimfire") return "rim";
  if (kind === "pistol") return "pcc";
  if (/^(556nato|223rem|223wylde|300blk|762x39)$/.test(key))
    return L && L.v < 1200 ? "sub" : "int";
  return "full";
}

export interface ZeroSet {
  /** Zero distances offered (yd). */
  zeros: number[];
  /** The one picked first. */
  z: number;
  /** Rows of the table (yd). */
  d: number[];
  /** How far the path is worked out (yd). */
  max: number;
}

export const ZERO_SETS: Record<ZeroClass, ZeroSet> = {
  hg: { zeros: [10, 15, 25], z: 15, d: [3, 5, 7, 10, 15, 25, 35, 50], max: 60 },
  pcc: {
    zeros: [25, 50],
    z: 50,
    d: [5, 10, 15, 25, 50, 75, 100, 150],
    max: 160,
  },
  rim: {
    zeros: [25, 50, 100],
    z: 50,
    d: [5, 10, 25, 50, 75, 100, 125, 150],
    max: 160,
  },
  shot: {
    zeros: [25, 50, 100],
    z: 50,
    d: [10, 25, 50, 75, 100, 125, 150],
    max: 160,
  },
  sub: {
    zeros: [25, 50, 100],
    z: 50,
    d: [5, 10, 25, 50, 75, 100, 150, 200],
    max: 210,
  },
  int: {
    zeros: [25, 36, 50, 100, 200],
    z: 50,
    d: [5, 10, 25, 50, 100, 150, 200, 250, 300, 400, 500],
    max: 520,
  },
  full: {
    zeros: [100, 200],
    z: 100,
    d: [25, 50, 100, 200, 300, 400, 500, 600, 700, 800, 1000],
    max: 1020,
  },
};

/** What the card is set to (kept in the extras store while it is open). */
export interface ZeroSettings {
  /** Load id. */
  load?: string;
  /** Zero distance, yd. */
  z?: number;
  /** Sight height, in. */
  h?: number | null;
  /** The owner's own speed (fps), or null for the estimate. */
  v?: number | null;
  unit?: "moa" | "mil" | "in";
  /** Altitude, ft. */
  alt?: number;
  /** Air temperature, F. */
  temp?: number;
  /** Crosswind for the drift column, mph. */
  wind?: number;
}

/**
 * The card's first settings for a build: the chosen load (or the first),
 * the class's usual zero and the build's sight height. Null when the build's
 * cartridge is not known.
 */
export function zeroStart(
  def: PlatformDef,
  build: Build,
  picks: Record<string, string | null> | null | undefined,
  loadId: string | null | undefined
): ZeroSettings | null {
  const ch = chamberOf(def, build, picks);
  if (!ch?.key) return null;
  const bc = cartridge(ballisticKey(ch.key));
  if (!bc) return null;
  const L = bc.loads.find((l) => l.id === loadId) || bc.loads[0];
  if (!L) return null;
  const bbl = barrelInches(def, build, ch.fa);
  const set = ZERO_SETS[zeroClass(ch.key, def, bbl, L)];
  const sh = sightHeight(def, build);
  return {
    load: L.id,
    z: set.z,
    h: Math.round(sh.h * 100) / 100,
    v: null,
    unit: "moa",
    alt: 0,
    temp: 59,
    wind: 10,
  };
}
