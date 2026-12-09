import * as THREE from "three";
import { getFirearm } from "../catalog";
import { dimensionsOf } from "../catalog/dimensions";
import type { Vec3 } from "../geometry/kit";
import { partBox } from "../scene/boxes";
import { stageAssembly } from "../scene/staging";
import type { Assembly, Build, PartInstance, PlatformDef } from "../types";
import { baseBuild } from "./share";

/**
 * Sizing the 3D model to the maker's published dimensions.
 *
 * Each platform draws a whole family of firearms with one set of parts, so on
 * its own a model is only roughly the size of the firearm it stands for. When
 * the catalog holds sourced dimensions for a firearm, its model is stretched
 * along each axis so that the firearm as it ships (its stock build) measures
 * exactly the stated overall length, height and width.
 *
 * Only the firearm's own parts are stretched. An accessory someone adds (an
 * optic, a light, a suppressor) keeps its real size and simply moves with the
 * spot it mounts to, so a red dot does not grow because a slide did.
 *
 * Nothing is invented: an axis with no published figure takes the average
 * factor of the axes that have one, so proportions hold; a firearm with no
 * dimensions on file is left exactly as the platform draws it.
 */

const MM_PER_IN = 25.4;
/** Outside this range the platform's shape is too far from the firearm to stretch honestly. */
const MIN_FACTOR = 0.6;
const MAX_FACTOR = 1.7;
/** Largest allowed ratio between the biggest and smallest axis factor. */
const MAX_SKEW = 1.45;
/** Height and width may differ by this much before round parts read as oval. */
const MIN_ROUND = 0.87;

/** Slots whose parts are accessories: true size, carried by their mounting point. */
const ACCESSORY_SLOTS = new Set([
  "optic",
  "magnifier",
  "opticMount",
  "opticPlate",
  "light",
  "laser",
  "foregrip",
  "bipod",
  "sling",
  "speedloader",
  "shellCarrier",
  "rings",
  "scopeBase",
  "rail",
  "railCovers",
  "cuff",
  "muzzle",
]);

export type LengthBasis = "overall" | "barrel";

export interface SizeFit {
  /** Stretch along the bore (length), up (height) and across (width). */
  fx: number;
  fy: number;
  fz: number;
  /** Which published figures the model was sized to. */
  length: LengthBasis | null;
  height: boolean;
  width: boolean;
  /** A width was published but not matched, because matching it would distort round parts. */
  widthSkipped: boolean;
  /** The stock build's picks: an accessory that ships on the gun is sized with it. */
  stock: Record<string, string | null>;
}

export interface SizeReport {
  /** True when the model on screen is sized to published figures. */
  applied: boolean;
  fit: SizeFit | null;
  /** Why not, when a dimensions record exists but the model was left alone. */
  reason?: string;
}

const NONE: SizeReport = { applied: false, fit: null };
const reports = new Map<string, SizeReport>();

function bounds(parts: PartInstance[]): THREE.Box3 {
  const all = new THREE.Box3();
  const one = new THREE.Box3();
  for (const p of parts) all.union(partBox(p, 0, one));
  return all;
}

/** Nominal length of the barrel fitted in a build, from the option's own parameters (inches). */
function barrelOf(def: PlatformDef, build: Build): number | null {
  for (const slotId of ["barrel", "barrels"]) {
    const slot = def.slots.find((s) => s.id === slotId);
    const pick = build.picks[slotId];
    const option = slot?.options.find((o) => o.id === pick);
    const p = option?.p;
    for (const key of ["lengthIn", "inches", "len"]) {
      const v = p?.[key];
      if (typeof v === "number" && v > 0) return v;
    }
  }
  return null;
}

/**
 * How the platform's model must be stretched to match a firearm's published
 * dimensions, or why it is left as drawn.
 */
export function sizeReport(
  def: PlatformDef,
  firearmId: string | null
): SizeReport {
  if (!firearmId) return NONE;
  const key = `${def.id}|${firearmId}`;
  const known = reports.get(key);
  if (known) return known;
  const report = compute(def, firearmId);
  reports.set(key, report);
  return report;
}

function compute(def: PlatformDef, firearmId: string): SizeReport {
  const firearm = getFirearm(firearmId);
  const dims = dimensionsOf(firearmId);
  if (!firearm || firearm.platform !== def.id || !dims) return NONE;

  const stock = baseBuild(def, firearmId);
  // the maker measures the firearm as it ships: no optic, light or other add-on
  const size = bounds(
    def.assemble(stock).parts.filter((p) => isMeasured(p, stock.picks))
  ).getSize(new THREE.Vector3());
  if (!(size.x > 1 && size.y > 1 && size.z > 1)) return NONE;

  // an adjustable or folding stock is drawn extended, so its longest figure applies
  const overall = dims.overallLengthMaxIn ?? dims.overallLengthIn;
  let fx: number | null = null;
  let length: LengthBasis | null = null;
  if (overall !== undefined) {
    fx = (overall * MM_PER_IN) / size.x;
    length = "overall";
  } else if (dims.barrelLengthIn !== undefined) {
    const drawn = barrelOf(def, stock);
    if (drawn) {
      fx = dims.barrelLengthIn / drawn;
      length = "barrel";
    }
  }
  const fy =
    dims.heightIn !== undefined ? (dims.heightIn * MM_PER_IN) / size.y : null;
  let fz =
    dims.widthIn !== undefined ? (dims.widthIn * MM_PER_IN) / size.z : null;

  if (fx === null && fy === null && fz === null) return NONE;
  // Height and width stretch the cross-section, where barrels, bores and
  // scopes are round. A published width counts every lever and grip panel
  // that sticks out, which the shared model may not have; when matching it
  // would turn round parts visibly oval, the width is left unmatched.
  const across = fy ?? fx;
  if (fz !== null && across !== null) {
    const oval = fz / across;
    if (oval < MIN_ROUND || oval > 1 / MIN_ROUND) fz = null;
  }
  // an axis nobody published follows its neighbour, so proportions hold
  const y = fy ?? fz ?? (fx as number);
  const z = fz ?? fy ?? (fx as number);
  const x = fx ?? Math.sqrt(y * z);
  const f = { x, y, z };
  const all = [f.x, f.y, f.z];
  if (!all.every(Number.isFinite))
    return { applied: false, fit: null, reason: "figures could not be used" };
  if (Math.min(...all) < MIN_FACTOR || Math.max(...all) > MAX_FACTOR)
    return {
      applied: false,
      fit: null,
      reason: "the shared model is too different in size from this firearm",
    };
  if (Math.max(...all) / Math.min(...all) > MAX_SKEW)
    return {
      applied: false,
      fit: null,
      reason:
        "the shared model's proportions are too different from this firearm",
    };
  return {
    applied: true,
    fit: {
      fx: f.x,
      fy: f.y,
      fz: f.z,
      length,
      height: fy !== null,
      width: fz !== null,
      widthSkipped: fz === null && dims.widthIn !== undefined,
      stock: { ...stock.picks },
    },
  };
}

/* ------------------------------------------------------------------ */
/* stretched geometry, cached                                          */
/* ------------------------------------------------------------------ */

const RECENT = 3;
const byFactor = new Map<string, Set<THREE.BufferGeometry>>();
const scaledOf = new WeakMap<
  THREE.BufferGeometry,
  Map<string, THREE.BufferGeometry>
>();

function scaled(
  geo: THREE.BufferGeometry,
  fx: number,
  fy: number,
  fz: number,
  bucket: string
): THREE.BufferGeometry {
  let mine = scaledOf.get(geo);
  if (!mine) {
    mine = new Map();
    scaledOf.set(geo, mine);
  }
  const key = `${fx.toFixed(5)},${fy.toFixed(5)},${fz.toFixed(5)}`;
  let g = mine.get(key);
  if (!g) {
    // `scale` also re-derives the normals for an uneven stretch
    g = geo.clone().scale(fx, fy, fz);
    g.computeBoundingBox();
    mine.set(key, g);
    let set = byFactor.get(bucket);
    if (!set) {
      set = new Set();
      byFactor.set(bucket, set);
    }
    set.add(g);
    g.userData.sizedFrom = geo;
    g.userData.sizedKey = key;
  }
  return g;
}

/** Keep the stretched copies of the last few firearms only; free the rest. */
function touch(bucket: string): void {
  const set = byFactor.get(bucket);
  if (set) {
    byFactor.delete(bucket);
    byFactor.set(bucket, set);
  } else {
    byFactor.set(bucket, new Set());
  }
  while (byFactor.size > RECENT) {
    const oldest = byFactor.keys().next().value as string;
    for (const g of byFactor.get(oldest) ?? []) {
      const u = g.userData as {
        sizedFrom?: THREE.BufferGeometry;
        sizedKey?: string;
      };
      if (u.sizedFrom && u.sizedKey)
        scaledOf.get(u.sizedFrom)?.delete(u.sizedKey);
      g.dispose();
    }
    byFactor.delete(oldest);
  }
}

/* ------------------------------------------------------------------ */
/* applying a fit                                                      */
/* ------------------------------------------------------------------ */

const mul = (v: Vec3, fit: SizeFit): Vec3 => [
  v[0] * fit.fx,
  v[1] * fit.fy,
  v[2] * fit.fz,
];

/**
 * Whether a part belongs to the firearm the maker measured. Accessories do
 * not, with one exception: the muzzle device a firearm ships with counts
 * towards its overall length.
 */
export function isMeasured(
  part: PartInstance,
  stock: Record<string, string | null>
): boolean {
  if (!part.slot || !ACCESSORY_SLOTS.has(part.slot)) return true;
  return part.slot === "muzzle" && part.product?.id === stock.muzzle;
}

/** An accessory someone added, as opposed to a part of the firearm as it ships. */
function isAddedAccessory(part: PartInstance, fit: SizeFit): boolean {
  return !isMeasured(part, fit.stock);
}

/** The same assembly with the firearm's own parts stretched to the fit. */
export function sizeAssembly(assembly: Assembly, fit: SizeFit): Assembly {
  if (
    Math.abs(fit.fx - 1) < 1e-4 &&
    Math.abs(fit.fy - 1) < 1e-4 &&
    Math.abs(fit.fz - 1) < 1e-4
  )
    return assembly;
  const bucket = `${fit.fx.toFixed(5)},${fit.fy.toFixed(5)},${fit.fz.toFixed(5)}`;
  touch(bucket);

  const own = assembly.parts.filter((p) => !isAddedAccessory(p, fit));
  const centre = bounds(own.length ? own : assembly.parts).getCenter(
    new THREE.Vector3()
  );
  const box = new THREE.Box3();
  const pivot = new THREE.Vector3();

  const parts = assembly.parts.map((part): PartInstance => {
    if (isAddedAccessory(part, fit)) {
      // true size: carried by the point of it nearest the firearm, its mount
      partBox(part, 0, box);
      pivot.copy(centre).clamp(box.min, box.max);
      return {
        ...part,
        at: [
          part.at[0] + pivot.x * (fit.fx - 1),
          part.at[1] + pivot.y * (fit.fy - 1),
          part.at[2] + pivot.z * (fit.fz - 1),
        ],
      };
    }
    // geometry is stretched in the part's own frame, which `roll` then turns
    // about the bore: a quarter turn swaps height and width
    const turn = (((part.roll ?? 0) % 180) + 180) % 180;
    let ly = fit.fy;
    let lz = fit.fz;
    if (Math.abs(turn - 90) < 1) {
      ly = fit.fz;
      lz = fit.fy;
    } else if (turn > 1 && turn < 179) {
      ly = lz = Math.sqrt(fit.fy * fit.fz);
    }
    return {
      ...part,
      geo: part.geo.map((piece) => ({
        ...piece,
        geo: scaled(piece.geo, fit.fx, ly, lz, bucket),
      })),
      at: mul(part.at, fit),
      explode: mul(part.explode, fit),
      emitters: part.emitters?.map((e) => ({
        ...e,
        at: [e.at[0] * fit.fx, e.at[1] * ly, e.at[2] * lz] as Vec3,
      })),
    };
  });

  const anchors = assembly.anchors
    ? Object.fromEntries(
        Object.entries(assembly.anchors).map(([slot, at]) => [
          slot,
          mul(at, fit),
        ])
      )
    : undefined;
  return { ...assembly, parts, anchors };
}

/**
 * Assemble a build at true size: the platform's assembly, stretched to the
 * published dimensions of the catalog firearm the build started from, and
 * staged for the studio explode (see scene/staging.ts).
 */
export function assembleSized(def: PlatformDef, build: Build): Assembly {
  const assembly = def.assemble(build);
  const { fit } = sizeReport(def, build.firearmId);
  return stageAssembly(fit ? sizeAssembly(assembly, fit) : assembly);
}
