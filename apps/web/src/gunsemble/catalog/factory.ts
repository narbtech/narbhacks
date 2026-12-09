import type { Firearm } from "../contracts";
import type {
  Build,
  PlatformDef,
  PlatformId,
  Product,
  SlotDef,
} from "../types";

/**
 * "Stock" means exactly how a firearm ships from its maker; anything changed
 * is aftermarket. A catalog firearm's build starts from its platform's demo
 * build plus the parts its record names, which can leave aftermarket parts
 * (another maker's trigger, an optic, a light) on a gun that ships without
 * them. applyFactoryParts swaps those for the closest factory part the
 * platform has, and takes off accessories the maker does not fit.
 *
 * Where the catalog has no model of the maker's own part, the closest part
 * stands in for it; the build summary labels it "Factory (stand-in)".
 */

/** The catalog firearm type a platform stands for, when a build has no firearm. */
const PLATFORM_TYPE: Record<PlatformId, string> = {
  ar15: "rifle.ar",
  pistol: "handgun.striker",
  ak: "rifle.ak",
  bolt: "rifle.bolt",
  shotgun: "shotgun.pump",
  m1911: "handgun.1911",
  revolver: "handgun.revolver",
  lever: "rifle.lever",
  rimfire: "rifle.rimfire",
  pcc: "rifle.pcc",
  hammer: "handgun.hammer",
  breakaction: "shotgun.break",
  bullpup: "rifle.bullpup",
  classic: "rifle.classic",
};

export function firearmType(def: PlatformDef, firearm: Firearm | null): string {
  return firearm?.type || PLATFORM_TYPE[def.id] || "rifle";
}

/** The product fitted in a slot, or null when the slot is empty or unknown. */
export function slotOption(
  def: PlatformDef,
  build: Build,
  slotId: string
): Product | null {
  const slot = def.slots.find((s) => s.id === slotId);
  if (!slot) return null;
  const id = build.picks[slotId];
  return id ? (slot.options.find((o) => o.id === id) ?? null) : null;
}

/** A numeric product parameter, or undefined. */
export function numParam(o: Product | null | undefined, key: string) {
  const v = o?.p?.[key];
  return typeof v === "number" ? v : undefined;
}

/** A text product parameter, or undefined. */
export function textParam(o: Product | null | undefined, key: string) {
  const v = o?.p?.[key];
  return typeof v === "string" ? v : undefined;
}

/** Length in inches of a barrel, handguard or slide option, when it has one. */
export function optionLength(o: Product | null | undefined): number | null {
  const lengthIn = numParam(o, "lengthIn");
  if (lengthIn !== undefined) return lengthIn;
  const len = numParam(o, "len");
  if (len !== undefined && len < 60) return len;
  return numParam(o, "inches") ?? null;
}

/** Brand names compared loosely: "S&W" = "Smith & Wesson", "Sig" = "SIG Sauer". */
export function sameBrand(a: string | undefined, b: string | undefined) {
  const n = (x: string | undefined) =>
    String(x || "")
      .toLowerCase()
      .replace(/&/g, "and")
      .replace(/[^a-z0-9]/g, "")
      .replace(/^sandw$/, "smithandwesson");
  const A = n(a);
  const B = n(b);
  return !!A && !!B && (A === B || A.startsWith(B) || B.startsWith(A));
}

/** A part the maker could ship: its own brand, or a generic factory part. */
export function isFactoryBrand(firearm: Firearm, brand: string) {
  return (
    brand === "Factory" ||
    brand === "Mil-spec" ||
    brand === "Gunsemble" ||
    sameBrand(brand, firearm.brand)
  );
}

/** Slots that hold accessories: left empty unless the maker fits one. */
const ACCESSORY_SLOTS = new Set([
  "optic",
  "magnifier",
  "light",
  "laser",
  "foregrip",
  "bipod",
  "sling",
  "magwell",
  "opticPlate",
  "opticMount",
  "speedloader",
  "shellCarrier",
  "cheek",
  "cheekPad",
  "cheekRiser",
  "railCovers",
  "endPlate",
  "stockAdapter",
  "chargingKnob",
  "cuff",
  "saddleRing",
  "baseplate",
  "backplate",
  "controls",
]);

/** More accessory slots, by platform. */
const ACCESSORY_SLOTS_BY_PLATFORM: Partial<Record<PlatformId, string[]>> = {
  ar15: ["sights"],
  pcc: ["sights", "muzzle"],
  bullpup: ["sights"],
  pistol: ["muzzle"],
  m1911: ["muzzle"],
  hammer: ["muzzle"],
  lever: ["muzzle"],
  bolt: ["muzzle"],
  rimfire: ["muzzle"],
};

/** Parameters that decide fit and function: a factory candidate must match these exactly. */
const STRUCTURAL = new Set([
  "lengthIn",
  "len",
  "inches",
  "size",
  "optic",
  "rounds",
  "fit",
  "ds",
  "railed",
  "gas",
  "kind",
  "threaded",
  "system",
  "cal",
  "caliber",
  "action",
  "gauge",
  "frame",
  "tall",
]);
const GENERIC_STYLES = new Set([
  "standard",
  "oem",
  "gi",
  "std",
  "plain",
  "factory",
  "milspec",
  "mil-spec",
]);
const LOOKS_ONLY = new Set(["model", "mat", "finish", "wood", "body", "color"]);
const LENGTH_KEYS = new Set(["lengthIn", "len", "inches"]);

type Params = Record<string, number | string | boolean>;

/**
 * How far option b is from option a in what matters for fit (lower is closer),
 * or -1 when it differs in something structural.
 */
function shapeDistance(
  a: Params | undefined,
  b: Params | undefined,
  lengthTolerance: number,
  styleOk: boolean
): number {
  const pa = a ?? {};
  const pb = b ?? {};
  let penalty = 0;
  for (const k of new Set([...Object.keys(pa), ...Object.keys(pb)])) {
    const x = pa[k];
    const y = pb[k];
    if (LOOKS_ONLY.has(k)) continue;
    if (LENGTH_KEYS.has(k)) {
      if (x == null && y == null) continue;
      if (x == null || y == null) return -1;
      const d = Math.abs(Number(x) - Number(y));
      if (d > lengthTolerance) return -1;
      penalty += d;
      continue;
    }
    const same =
      typeof x === "boolean" || typeof y === "boolean"
        ? !!x === !!y
        : JSON.stringify(x) === JSON.stringify(y);
    if (same) continue;
    if (STRUCTURAL.has(k)) return -1;
    if (k === "style") {
      if (!styleOk && !GENERIC_STYLES.has(String(y))) return -1;
      penalty += 0.5;
      continue;
    }
    penalty += 1;
  }
  return penalty;
}

const HANDGUNS = new Set<PlatformId>(["pistol", "m1911", "hammer", "revolver"]);

/** Plain sights a striker pistol ships with. */
function factoryPistolSightsId(firearm: Firearm) {
  return sameBrand(firearm.brand, "Glock") ? "pf-si-polymer" : "ps-oem";
}

/** The closest factory part for a slot that holds another maker's part. */
function factoryCandidate(
  def: PlatformDef,
  firearm: Firearm,
  slot: SlotDef,
  current: Product | undefined,
  build: Build
): Product | null {
  const tolerance = HANDGUNS.has(def.id) ? 0.35 : 1.01;
  const find = (id: string) => slot.options.find((o) => o.id === id) ?? null;
  let best: Product | null = null;
  let bestScore = Number.POSITIVE_INFINITY;
  if (def.id === "pistol") {
    // Factory pistols ship with a plain curved trigger and standard-height sights.
    if (slot.id === "trigger") return find("pt-oem");
    if (slot.id === "sights") return find(factoryPistolSightsId(firearm));
    if (slot.id === "barrel") {
      const threaded = firearm.regulatory.includes("barrel.threaded");
      const length = optionLength(current) ?? firearm.barrelLengthIn ?? null;
      for (const o of slot.options) {
        const ol = optionLength(o);
        if (
          !isFactoryBrand(firearm, o.brand) ||
          ol == null ||
          length == null ||
          !!o.p?.threaded !== threaded ||
          Math.abs(ol - length) > tolerance
        )
          continue;
        const score =
          Math.abs(ol - length) + (sameBrand(o.brand, firearm.brand) ? -1 : 0);
        if (score < bestScore) {
          best = o;
          bestScore = score;
        }
      }
      return best;
    }
  }
  for (const o of slot.options) {
    if (!isFactoryBrand(firearm, o.brand) || o.id === current?.id) continue;
    const own = sameBrand(o.brand, firearm.brand);
    const penalty = shapeDistance(current?.p, o.p, tolerance, own);
    if (penalty < 0) continue;
    try {
      if (def.blocked(build, slot.id, o)) continue;
    } catch {
      // an option the rules cannot judge is treated as fitting
    }
    const score = penalty + (own ? -1 : o.brand === "Factory" ? 0.3 : 0.6);
    if (score < bestScore) {
      best = o;
      bestScore = score;
    }
  }
  if (!best && def.id === "pistol" && slot.id === "trigger")
    best = find("pt-oem");
  if (!best && def.id === "pistol" && slot.id === "sights")
    best = find(factoryPistolSightsId(firearm));
  return best;
}

/**
 * Turn a catalog firearm's starting build into the build its maker ships:
 * accessories the firearm record does not name come off, and parts from
 * other makers become the closest factory part. Slots the firearm record
 * names are left as the record says.
 */
export function applyFactoryParts(
  def: PlatformDef,
  firearm: Firearm,
  build: Build
): void {
  try {
    const named = firearm.loadout;
    const accessories = new Set(ACCESSORY_SLOTS_BY_PLATFORM[def.id] ?? []);
    for (const slot of def.slots) {
      if (Object.hasOwn(named, slot.id)) continue;
      const currentId = build.picks[slot.id];
      if (!currentId) continue;
      if (
        (ACCESSORY_SLOTS.has(slot.id) || accessories.has(slot.id)) &&
        slot.optional
      ) {
        build.picks[slot.id] = null;
        continue;
      }
      const current = slot.options.find((o) => o.id === currentId);
      if (!current || isFactoryBrand(firearm, current.brand)) continue;
      const candidate = factoryCandidate(def, firearm, slot, current, build);
      if (candidate) build.picks[slot.id] = candidate.id;
    }
  } catch {
    // a firearm the rules cannot read keeps the build it started with
  }
}
