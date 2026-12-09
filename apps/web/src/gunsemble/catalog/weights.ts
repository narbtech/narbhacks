import type { Firearm } from "../contracts";
import { factoryStock } from "../state/stock";
import type {
  Build,
  PlatformDef,
  PlatformId,
  Product,
  SlotDef,
} from "../types";
import { dimensionsOf } from "./dimensions";
import { numParam, optionLength, slotOption, textParam } from "./factory";
import { getResearch } from "./index";
import { topOpticFor } from "./topOptics";

/**
 * Weight of a build: the maker's published weight for the firearm plus what
 * each change adds or takes off, or (with no published weight) the sum of
 * the parts and a base for the receiver and small parts. A part's weight is
 * the maker's published figure where the catalog has one, and otherwise an
 * estimate from its type, length and material, labelled as one.
 */

export type WeightKind = "maker" | "est" | "none";

export interface PartWeight {
  oz: number;
  kind: WeightKind;
}

/** A published weight in a research record's or product's specs, in ounces. */
function publishedOz(o: Product): number | null {
  try {
    for (const s of getResearch(o.id)?.specs ?? []) {
      if (!/^weight/i.test(s.label || "")) continue;
      const v = String(s.value);
      let m = /([\d.]+)\s*oz/i.exec(v);
      if (m) return Number.parseFloat(m[1]);
      m = /([\d.]+)\s*lb/i.exec(v);
      if (m) return Number.parseFloat(m[1]) * 16;
      m = /([\d.]+)\s*g\b/i.exec(v);
      if (m) return Number.parseFloat(m[1]) / 28.35;
    }
    for (const row of o.specs ?? []) {
      if (!/weight/i.test(row[0])) continue;
      const m = /([\d.]+)\s*oz/i.exec(row[1]);
      if (m) return Number.parseFloat(m[1]);
    }
  } catch {
    // a record without readable specs has no published weight
  }
  return null;
}

/** Receiver and small parts that are not slots, in ounces. */
const BASE_OZ: Record<PlatformId, number> = {
  ar15: 28,
  pistol: 1.5,
  ak: 60,
  bolt: 40,
  shotgun: 48,
  m1911: 6,
  revolver: 10,
  lever: 40,
  rimfire: 20,
  pcc: 28,
  hammer: 4,
  breakaction: 40,
  bullpup: 70,
  classic: 50,
};

/** Barrel weight per inch of length, by platform. */
const BARREL_OZ_PER_IN: Partial<Record<PlatformId, number>> = {
  pistol: 0.7,
  m1911: 0.9,
  hammer: 0.75,
  revolver: 1.0,
  ar15: 1.7,
  ak: 1.9,
  bolt: 2.0,
  shotgun: 1.3,
  lever: 1.6,
  rimfire: 1.4,
  pcc: 1.1,
  classic: 1.9,
  bullpup: 1.7,
  breakaction: 2.6,
};

/** Stock weight by style, in ounces. */
const STOCK_OZ: Record<string, number> = {
  ctr: 8.8,
  m4: 7.2,
  sopmod: 9.9,
  prs: 31,
  a2: 13,
  hogue: 34,
  classic: 44,
  hunter: 40,
  chassis: 60,
  acc: 85,
  xrs: 52,
  lss: 50,
  lsscomp: 54,
  pro700: 64,
  renegade: 38,
  eaglepro: 40,
  outlander: 30,
  mcst: 44,
  carbon: 24,
  montecarlo: 44,
  thumbhole: 40,
  folding: 64,
  youth: 26,
  field: 18,
  sga: 26,
  leo: 22,
  walnut: 22,
  urbino: 30,
  m4tele: 16,
  cruiser: 6,
  sporting: 26,
  m4fixed: 18,
  pistol: 22,
  straight: 22,
  adjustable: 14,
  chisel: 20,
  crescent: 24,
  carbine: 24,
  synth: 18,
  lam: 28,
  synthetic: 24,
  takedown: 26,
  varmint: 36,
  folder: 11,
  twinrod: 9,
  fixed: 12,
  none: 2,
  braceFold: 10,
  braceTele: 9,
  english: 26,
  monte: 28,
  target: 44,
  moesl: 9.4,
  moeslk: 7.4,
  acs: 13,
  acsl: 10.5,
  str: 12,
  ubr: 22,
  mod0: 8.4,
  mod0sopmod: 10.2,
  precision: 32,
  backpacker: 18,
  adjcomb: 30,
};

const HANDGUN_PLATFORMS = new Set<PlatformId>(["pistol", "m1911", "hammer"]);

/** An estimate of a part's weight in ounces, from its slot, type, length and material. */
function estimateOz(plat: PlatformId, slot: string, o: Product): number {
  const name = `${o.name || ""} ${textParam(o, "style") ?? ""} ${
    textParam(o, "kind") ?? ""
  } ${textParam(o, "model") ?? ""}`.toLowerCase();
  const L = optionLength(o);
  const rounds = numParam(o, "rounds");
  const style = textParam(o, "style");
  switch (slot) {
    case "barrel":
    case "barrels": {
      let k = BARREL_OZ_PER_IN[plat] || 1.5;
      const c = `${textParam(o, "contour") || textParam(o, "profile") || ""} ${name}`;
      if (/heavy|bull|varmint|hbar/.test(c)) k *= 1.6;
      else if (/medium/.test(c)) k *= 1.3;
      else if (/pencil|light/.test(c)) k *= 0.8;
      if (/carbon/.test(c)) k *= 0.7;
      if (/flut/.test(c)) k *= 0.9;
      return (L || 16) * k + (o.p?.threaded ? 0.3 : 0);
    }
    case "slide": {
      let s =
        plat === "m1911"
          ? 1.9 * (L || 5) + 3
          : 1.8 * (L || 4) + (plat === "hammer" ? 2.5 : 1.6);
      if (/window|dragonfly|piranha|reptile/.test(name)) s -= 0.5;
      if (/comp/.test(name)) s += 1.0;
      return s;
    }
    case "frame": {
      const size = textParam(o, "size");
      if (plat === "pistol")
        return size === "full" ? 5.0 : size === "subcompact" ? 4.0 : 4.6;
      if (plat === "m1911") return /off/.test(o.id) ? 11 : o.p?.ds ? 18 : 15;
      if (plat === "hammer") return /steel/.test(name) ? 16 : 9;
      if (plat === "revolver")
        return /small/.test(name) ? 9 : /large/.test(name) ? 22 : 15;
      return 8;
    }
    case "handguard": {
      const len = numParam(o, "len");
      const gas = textParam(o, "gas");
      if (plat === "ak") return /wood/.test(name) ? 6 : 9;
      if (plat === "pcc") return ((len || 200) / 25.4) * 0.6 + 1.5;
      if (/quad|ris/.test(name)) return 1.15 * (len || 12) + 2;
      if (/moe/.test(name)) return gas === "mid" ? 8.5 : 6.5;
      if (textParam(o, "kind") === "m4" || /two-piece/.test(name))
        return gas === "rifle" ? 13 : 9;
      return 0.7 * (len || 13) + 2;
    }
    case "muzzle":
    case "choke":
    case "chokes":
      if (slot !== "muzzle") return /ext/.test(name) ? 1.5 : 1.0;
      if (/suppress|socom|saker|omega|wolfman|obsidian|can/.test(name))
        return plat === "pistol" ||
          plat === "pcc" ||
          plat === "m1911" ||
          plat === "hammer"
          ? 12
          : 15;
      if (/brake|gamma|m4-72/.test(name)) return 3.0;
      if (/comp/.test(name)) return plat === "pistol" ? 1.0 : 2.4;
      if (/prong|sf3p|asr/.test(name)) return 2.4;
      if (/lug|cap|protector/.test(name)) return 0.8;
      return plat === "classic" ? 3 : 1.6;
    case "stock": {
      if (plat === "ak")
        return /under/.test(name) ? 12 : /fold|tele|adj/.test(name) ? 14 : 18;
      const t = style === undefined ? undefined : STOCK_OZ[style];
      return t !== undefined
        ? t
        : plat === "bolt"
          ? 40
          : plat === "shotgun"
            ? 20
            : 16;
    }
    case "grip":
    case "grips":
      if (plat === "ar15" || plat === "ak" || plat === "bullpup")
        return /hogue/.test(name) ? 4 : 2.9;
      if (plat === "revolver")
        return /laser|crimson/.test(name)
          ? 6
          : /rubber|mono|hogue|boot|tamer|bantam/.test(name)
            ? 5
            : 4;
      return /aluminum|extreme/.test(name)
        ? 2.5
        : /wrap/.test(name)
          ? 2.5
          : 1.5;
    case "magazine": {
      const R = rounds || 10;
      if (/drum/.test(name)) return 0.42 * R;
      if (plat === "ak")
        return /steel/.test(name) ? 0.22 * R + 1.5 : 0.12 * R + 2.5;
      if (plat === "ar15" || plat === "bullpup")
        return /alum|usgi|steel/.test(name) ? 0.09 * R + 1.3 : 0.11 * R + 1.5;
      if (plat === "m1911") return 0.18 * R + 1.4;
      if (plat === "bolt")
        return textParam(o, "body") === "flush"
          ? 2.5
          : textParam(o, "system") === "aics"
            ? R > 5
              ? 7.5
              : 5.5
            : R > 5
              ? 6
              : 4;
      if (plat === "classic") return R > 10 ? 8.5 : 6;
      if (plat === "rimfire") return 0.1 * R + 1.2;
      return 0.11 * R + 0.9;
    }
    case "tube":
      return rounds && rounds > 5 ? (rounds - 5) * 1.5 : 0;
    case "forend":
      return /dsf|light/.test(name)
        ? 14
        : /alu|mlok/.test(name)
          ? 8
          : plat === "breakaction"
            ? 8
            : /semi|930|m4/.test(name)
              ? 8
              : 6;
    case "trigger":
      return plat === "ar15"
        ? /two-stage|ssa/.test(name)
          ? 2.4
          : 2.1
        : plat === "bolt"
          ? 3.5
          : plat === "pistol"
            ? 0.4
            : 1.0;
    case "bcg":
      return /light|titanium/.test(name) ? 8 : 11.5;
    case "chargingHandle":
      return plat === "ar15" || plat === "pcc" || plat === "bullpup"
        ? /mil/.test(name)
          ? 1.0
          : 1.3
        : 0.4;
    case "optic":
      return plat === "pistol" ||
        plat === "m1911" ||
        plat === "hammer" ||
        plat === "revolver" ||
        plat === "breakaction"
        ? 1.5
        : /acog/.test(name)
          ? 14
          : /x56|x50|5-25|6-36/.test(name)
            ? 30
            : /x40|x44|x32|x33/.test(name)
              ? 14
              : /1-6|1-8|lpvo/.test(name)
                ? 18
                : /exps|eotech|510/.test(name)
                  ? 10
                  : 4;
    case "magnifier":
      return 10;
    case "sights":
      return plat === "ar15" || plat === "pcc" || plat === "bullpup"
        ? /pro|steel/.test(name)
          ? 4.4
          : /fixed|rock/.test(name)
            ? 6
            : 2.7
        : HANDGUN_PLATFORMS.has(plat)
          ? 0.3
          : 0.6;
    case "light": {
      const n = name + o.id;
      return /tlr-?7|tlr7/.test(n)
        ? 2.4
        : /tlr-?1|tlr1/.test(n)
          ? 4.2
          : /m600|scout/.test(n)
            ? 4.4
            : HANDGUN_PLATFORMS.has(plat)
              ? 3
              : 5;
    }
    case "laser":
      return 5;
    case "foregrip":
      return /vertical|vfg/.test(name) ? 2.5 : /stop/.test(name) ? 0.8 : 1.6;
    case "bipod":
      return 12;
    case "sling":
      return 6;
    case "rings":
      return 4;
    case "scopeBase":
    case "rail":
      return 3;
    case "opticMount":
      return 3;
    case "opticPlate":
      return 0.5;
    case "railCovers":
      return 1.5;
    case "dustCover":
      return 0.6;
    case "endPlate":
      return 0.4;
    case "safety":
    case "thumbSafety":
    case "slideStop":
    case "cylinderRelease":
    case "boltRelease":
    case "follower":
    case "controls":
      return 0.3;
    case "triggerGuard":
      return 0.4;
    case "guideRod":
      return /tungsten/.test(name) ? 2.6 : /poly/.test(name) ? 0.3 : 0.9;
    case "backplate":
      return 0.1;
    case "baseplate":
      return /ext|\+/.test(name) ? 1.2 : 0.6;
    case "magwell":
      return plat === "m1911" ? 1.5 : 1.6;
    case "hammer":
      return 0.4;
    case "gripSafety":
      return 0.6;
    case "mainspringHousing":
      return /magwell/.test(name) ? 2.0 : 1.2;
    case "recoilSpring":
      return 0.4;
    case "cylinder": {
      const r = rounds ?? 0;
      return r >= 8 ? 9 : r === 7 ? 8.5 : r === 5 ? 6 : 8;
    }
    case "speedloader":
      return 1.0;
    case "lever":
      return /large|big/.test(name) ? 3.5 : 3;
    case "cuff":
      return 2;
    case "saddleRing":
      return 0.4;
    case "boltHandle":
    case "boltKnob":
      return /badger|tactical/.test(name) ? 1.5 : 0.6;
    case "bottomMetal":
      return 6;
    case "bolt":
      return /flut/.test(name) ? 12.5 : 14;
    case "cheek":
    case "cheekPad":
      return 3;
    case "cheekRiser":
      return 1.5;
    case "shellCarrier":
      return 2;
    case "buttPad":
    case "recoilPad":
      return 4;
    case "stockAdapter":
      return 4;
    case "chargingKnob":
      return 0.3;
    default:
      return 1.0;
  }
}

/** A part's weight: the published figure where there is one, otherwise an estimate. */
export function partWeight(
  def: PlatformDef,
  slotId: string,
  o: Product | null
): PartWeight {
  if (!o) return { oz: 0, kind: "none" };
  if (slotId === "optic" || slotId === "magnifier") {
    const od = topOpticFor(o);
    if (od && od.oz != null) return { oz: od.oz, kind: "maker" };
  }
  const s = publishedOz(o);
  if (s != null) return { oz: s, kind: "maker" };
  return { oz: estimateOz(def.id, slotId, o), kind: "est" };
}

/** Weight of one cartridge by calibre, in ounces. */
const CARTRIDGE_OZ: [RegExp, number][] = [
  [/9mm|9x19|9 mm/i, 0.42],
  [/5\.56|\.223|223 rem/i, 0.43],
  [/\.45 acp|45 auto/i, 0.75],
  [/\.40 s&w/i, 0.55],
  [/10mm/i, 0.62],
  [/\.380/i, 0.33],
  [/\.308|7\.62x51/i, 0.88],
  [/7\.62x39/i, 0.58],
  [/5\.45/i, 0.36],
  [/6\.5 creed/i, 0.9],
  [/\.300 bl|300 aac/i, 0.55],
  [/12 g|12-g|12ga/i, 1.4],
  [/20 g|20-g|20ga/i, 1.0],
  [/\.22 lr|22 long/i, 0.12],
  [/\.22 wmr|\.17/i, 0.12],
  [/\.357/i, 0.53],
  [/\.38/i, 0.46],
  [/\.44/i, 0.83],
  [/\.45 colt/i, 0.8],
  [/45-70/i, 1.6],
  [/30-30/i, 0.93],
  [/5\.7x28/i, 0.22],
  [/\.30-06/i, 0.95],
  [/\.270/i, 0.9],
];

function cartridgeOz(caliber: string): number | null {
  for (const [re, oz] of CARTRIDGE_OZ) if (re.test(caliber || "")) return oz;
  return null;
}

export interface WeightRow {
  slot: SlotDef;
  opt: Product | null;
  /** The part the maker ships in this slot. */
  stockOpt: Product | null;
  oz: number;
  kind: WeightKind;
  isStock: boolean;
  /** A factory part shown by a similar part (see state/stock.ts). */
  standIn: boolean;
  /** Ounces added (or taken off) compared with the factory part. */
  d: number;
}

export interface BuildWeight {
  rows: WeightRow[];
  /** Unloaded build weight, in ounces. */
  total: number;
  /** "factory": the maker's weight plus the changes; "parts": the parts added up. */
  basis: "factory" | "parts";
  factoryOz: number | null;
  fa: Firearm | null;
  /** What the changes add, compared with the factory build. */
  delta: number;
  anyEst: boolean;
  rounds: number | undefined;
  /** Ounces a cartridge. */
  cart: number | null;
  loaded: number | null;
  cal: string;
}

export function buildWeight(def: PlatformDef, build: Build): BuildWeight {
  const { firearm: fa, stock, standIn } = factoryStock(def, build);
  const rows: WeightRow[] = [];
  let partsSum = 0;
  let delta = 0;
  let anyEst = false;
  for (const s of def.slots) {
    const o = slotOption(def, build, s.id);
    const so = slotOption(def, stock, s.id);
    const w = partWeight(def, s.id, o);
    const sw = partWeight(def, s.id, so);
    const isStock = (build.picks[s.id] || null) === (stock.picks[s.id] || null);
    if (o) {
      partsSum += w.oz;
      if (w.kind === "est") anyEst = true;
    }
    if (!isStock) delta += (o ? w.oz : 0) - (so ? sw.oz : 0);
    if (o || (!isStock && so))
      rows.push({
        slot: s,
        opt: o,
        stockOpt: so,
        oz: o ? w.oz : 0,
        kind: w.kind,
        isStock,
        standIn: isStock && !!standIn[s.id],
        d: isStock ? 0 : (o ? w.oz : 0) - (so ? sw.oz : 0),
      });
  }
  let factoryOz = fa ? fa.weightOz || null : null;
  if (fa && !factoryOz) {
    try {
      const dim = dimensionsOf(fa.id);
      if (dim?.weightOz) factoryOz = dim.weightOz;
    } catch {
      // no dimensions on file
    }
  }
  let total: number;
  let basis: BuildWeight["basis"];
  if (factoryOz) {
    total = factoryOz + delta;
    basis = "factory";
  } else {
    total = (BASE_OZ[def.id] || 20) + partsSum;
    basis = "parts";
  }
  const mag =
    slotOption(def, build, "magazine") ||
    slotOption(def, build, "tube") ||
    slotOption(def, build, "cylinder");
  const rounds = numParam(mag, "rounds");
  const cal = fa?.caliber || "";
  const cart = cartridgeOz(
    cal ||
      (def.id === "ar15"
        ? "5.56"
        : def.id === "pistol" || def.id === "pcc"
          ? "9mm"
          : def.id === "ak"
            ? "7.62x39"
            : "")
  );
  const loaded = rounds && cart ? total + rounds * cart : null;
  return {
    rows,
    total,
    basis,
    factoryOz,
    fa,
    delta,
    anyEst,
    rounds,
    cart,
    loaded,
    cal,
  };
}
