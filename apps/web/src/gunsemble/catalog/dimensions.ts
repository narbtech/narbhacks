import {
  type Firearm,
  FirearmDimensions,
  type FirearmDimensionsInput,
  type SourceRef,
} from "../contracts";
import { firearms } from "./index";
import { DIMENSIONS_BERETTA_BENELLI } from "./research/dimensions/beretta-benelli";
import { DIMENSIONS_BOLT_RIFLE_MAKERS } from "./research/dimensions/bolt-rifle-makers";
import { DIMENSIONS_CZ_COLT } from "./research/dimensions/cz-colt";
import { DIMENSIONS_FN_HK } from "./research/dimensions/fn-hk";
import { DIMENSIONS_GLOCK } from "./research/dimensions/glock";
import { DIMENSIONS_IMPORT_RIFLE_MAKERS } from "./research/dimensions/import-rifle-makers";
import { DIMENSIONS_MODERN_RIFLE_MAKERS } from "./research/dimensions/modern-rifle-makers";
import { DIMENSIONS_REMINGTON_MOSSBERG_WINCHESTER } from "./research/dimensions/remington-mossberg-winchester";
import { DIMENSIONS_RUGER_MARLIN } from "./research/dimensions/ruger-marlin";
import { DIMENSIONS_SIG_STACCATO } from "./research/dimensions/sig-staccato";
import { DIMENSIONS_SMALL_MAKERS_A } from "./research/dimensions/small-makers-a";
import { DIMENSIONS_SMALL_MAKERS_B } from "./research/dimensions/small-makers-b";
import { DIMENSIONS_SMITH_WESSON } from "./research/dimensions/smith-wesson";
import { DIMENSIONS_SPRINGFIELD_KIMBER } from "./research/dimensions/springfield-kimber";
import { DIMENSIONS_TAURUS_WALTHER_CANIK } from "./research/dimensions/taurus-walther-canik";

/**
 * Outside dimensions of the catalog's firearms, each figure with the page it
 * was read from. A firearm with no record here shows "not on file": nothing is
 * estimated and nothing is measured from the illustrative 3D model.
 */

const FILES: Record<string, FirearmDimensionsInput[]> = {
  "smith-wesson": DIMENSIONS_SMITH_WESSON,
  "ruger-marlin": DIMENSIONS_RUGER_MARLIN,
  glock: DIMENSIONS_GLOCK,
  "sig-staccato": DIMENSIONS_SIG_STACCATO,
  "cz-colt": DIMENSIONS_CZ_COLT,
  "springfield-kimber": DIMENSIONS_SPRINGFIELD_KIMBER,
  "beretta-benelli": DIMENSIONS_BERETTA_BENELLI,
  "fn-hk": DIMENSIONS_FN_HK,
  "taurus-walther-canik": DIMENSIONS_TAURUS_WALTHER_CANIK,
  "remington-mossberg-winchester": DIMENSIONS_REMINGTON_MOSSBERG_WINCHESTER,
  "bolt-rifle-makers": DIMENSIONS_BOLT_RIFLE_MAKERS,
  "modern-rifle-makers": DIMENSIONS_MODERN_RIFLE_MAKERS,
  "import-rifle-makers": DIMENSIONS_IMPORT_RIFLE_MAKERS,
  "small-makers-a": DIMENSIONS_SMALL_MAKERS_A,
  "small-makers-b": DIMENSIONS_SMALL_MAKERS_B,
};

export interface DimensionIssue {
  file: string;
  id: string;
  problem: string;
}

/** Records that were dropped at load, and why. Empty when the data is clean. */
export const dimensionIssues: DimensionIssue[] = [];

const LONG_GUN = /^(rifle|shotgun)\./;

/** Figures that cannot be right for the kind of firearm: a likely unit or row mix-up. */
function implausible(d: FirearmDimensions, f: Firearm): string | null {
  const long = LONG_GUN.test(f.type) && f.type !== "rifle.pcc";
  const oal = d.overallLengthIn;
  const bbl = d.barrelLengthIn;
  if (oal !== undefined && bbl !== undefined && bbl >= oal)
    return "barrel is not shorter than the overall length";
  if (
    oal !== undefined &&
    d.overallLengthMaxIn !== undefined &&
    d.overallLengthMaxIn < oal
  )
    return "longest length is shorter than the shortest";
  if (oal !== undefined && long && oal < 16)
    return "overall length too short for a long gun";
  if (oal !== undefined && f.type.startsWith("handgun.") && oal > 30)
    return "overall length too long for a handgun";
  if (d.weightOz !== undefined && long && d.weightOz < 32)
    return "weight too low for a long gun (pounds entered as ounces?)";
  if (
    d.weightOz !== undefined &&
    f.type.startsWith("handgun.") &&
    f.type !== "handgun.large" &&
    d.weightOz > 100
  )
    return "weight too high for a handgun";
  return null;
}

const rank = (s: SourceRef) => (s.kind === "manufacturer" ? 0 : 1);

function loadAll(): Map<string, FirearmDimensions> {
  const byId = new Map(firearms.map((f) => [f.id, f]));
  const out = new Map<string, FirearmDimensions>();
  for (const [file, rows] of Object.entries(FILES)) {
    for (const row of rows) {
      const id =
        typeof (row as { id?: unknown })?.id === "string"
          ? (row as { id: string }).id
          : "(unknown)";
      const parsed = FirearmDimensions.safeParse(row);
      if (!parsed.success) {
        dimensionIssues.push({
          file,
          id,
          problem: parsed.error.issues
            .map((i) => `${i.path.join(".") || "record"}: ${i.message}`)
            .join("; "),
        });
        continue;
      }
      const firearm = byId.get(parsed.data.id);
      if (!firearm) {
        dimensionIssues.push({ file, id, problem: "no such firearm" });
        continue;
      }
      const wrong = implausible(parsed.data, firearm);
      if (wrong) {
        dimensionIssues.push({ file, id, problem: wrong });
        continue;
      }
      const kept = out.get(parsed.data.id);
      // the maker's own page wins over a retailer's copy of it
      if (!kept || rank(parsed.data.source) < rank(kept.source))
        out.set(parsed.data.id, parsed.data);
    }
  }
  return out;
}

const records = loadAll();

/** Every dimensions record that passed validation. */
export const allDimensions: FirearmDimensions[] = [...records.values()];

/** The dimensions record for a firearm, if a source was read for it. */
export function dimensionsOf(firearmId: string): FirearmDimensions | undefined {
  return records.get(firearmId);
}

export interface DimensionRow {
  key: "overall" | "barrel" | "height" | "width" | "weight" | "pull";
  label: string;
  /** Imperial figure as the catalog holds it, e.g. `7.28 in` or `1 lb 7.6 oz`. */
  value: string;
  /** The same figure in metric, e.g. `185 mm` or `669 g`. */
  metric: string;
  source: SourceRef;
}

const trim = (n: number, digits = 2) =>
  Number(n.toFixed(digits)).toLocaleString("en-US", {
    maximumFractionDigits: digits,
  });
const inches = (n: number) => `${trim(n)} in`;
const mm = (n: number) => `${Math.round(n * 25.4).toLocaleString("en-US")} mm`;

function weight(oz: number): { value: string; metric: string } {
  const grams = oz * 28.349523125;
  const metric =
    grams >= 1000
      ? `${trim(grams / 1000, 2)} kg`
      : `${Math.round(grams).toLocaleString("en-US")} g`;
  if (oz < 48) return { value: `${trim(oz, 1)} oz`, metric };
  return { value: `${trim(oz / 16, 2)} lb`, metric };
}

/**
 * The dimension rows to show for a firearm, in a fixed order. Figures come
 * from the dimensions record; barrel length and weight fall back to the
 * firearm's own researched record, with that record's source.
 */
export function dimensionRows(f: Firearm): DimensionRow[] {
  const d = records.get(f.id);
  const own = f.status === "researched" ? f.sources[0] : undefined;
  const rows: DimensionRow[] = [];
  if (d?.overallLengthIn !== undefined) {
    const max = d.overallLengthMaxIn;
    rows.push({
      key: "overall",
      label: "Overall length",
      value:
        max !== undefined && max > d.overallLengthIn
          ? `${trim(d.overallLengthIn)} to ${inches(max)}`
          : inches(d.overallLengthIn),
      metric:
        max !== undefined && max > d.overallLengthIn
          ? `${Math.round(d.overallLengthIn * 25.4)} to ${mm(max)}`
          : mm(d.overallLengthIn),
      source: d.source,
    });
  }
  const barrel = d?.barrelLengthIn ?? f.barrelLengthIn;
  const barrelSource = d?.barrelLengthIn !== undefined ? d.source : own;
  if (barrel !== undefined && barrelSource)
    rows.push({
      key: "barrel",
      label: "Barrel length",
      value: inches(barrel),
      metric: mm(barrel),
      source: barrelSource,
    });
  if (d?.heightIn !== undefined)
    rows.push({
      key: "height",
      label: "Height",
      value: inches(d.heightIn),
      metric: mm(d.heightIn),
      source: d.source,
    });
  if (d?.widthIn !== undefined)
    rows.push({
      key: "width",
      label: "Width",
      value: inches(d.widthIn),
      metric: mm(d.widthIn),
      source: d.source,
    });
  if (d?.lengthOfPullIn !== undefined)
    rows.push({
      key: "pull",
      label: "Length of pull",
      value: inches(d.lengthOfPullIn),
      metric: mm(d.lengthOfPullIn),
      source: d.source,
    });
  const oz = d?.weightOz ?? f.weightOz;
  const weightSource = d?.weightOz !== undefined ? d.source : own;
  if (oz !== undefined && weightSource)
    rows.push({
      key: "weight",
      label: "Weight",
      ...weight(oz),
      source: weightSource,
    });
  return rows;
}

/** How much of the catalog has each figure on file. */
export function dimensionCoverage(): {
  firearms: number;
  withRecord: number;
  overall: number;
  barrel: number;
  height: number;
  width: number;
  weight: number;
  fromMaker: number;
} {
  let overall = 0;
  let barrel = 0;
  let height = 0;
  let width = 0;
  let weightCount = 0;
  for (const f of firearms) {
    const keys = new Set(dimensionRows(f).map((r) => r.key));
    if (keys.has("overall")) overall++;
    if (keys.has("barrel")) barrel++;
    if (keys.has("height")) height++;
    if (keys.has("width")) width++;
    if (keys.has("weight")) weightCount++;
  }
  return {
    firearms: firearms.length,
    withRecord: records.size,
    overall,
    barrel,
    height,
    width,
    weight: weightCount,
    fromMaker: allDimensions.filter((d) => d.source.kind === "manufacturer")
      .length,
  };
}
