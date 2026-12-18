import { dimensionRows, dimensionsOf } from "../../catalog/dimensions";
import type { Firearm, SourceRef } from "../../contracts";

export type Units = "imperial" | "metric";

export const DIMENSION_KEYS = [
  "overall",
  "barrel",
  "height",
  "width",
  "weight",
] as const;

export const DIMENSION_LABELS: Record<string, string> = {
  overall: "Overall length",
  barrel: "Barrel length",
  height: "Height",
  width: "Width",
  weight: "Weight",
  pull: "Length of pull",
};

export interface DimensionLine {
  key: string;
  label: string;
  /** The figure in the unit system that leads, or null when not on file. */
  primary: string | null;
  /** The same figure in the other system. */
  secondary: string | null;
  source: SourceRef | null;
}

export interface DimensionsView {
  lines: DimensionLine[];
  /** Distinct sources of the figures shown, in order of first use. */
  sources: SourceRef[];
  conditions: string | null;
  /** True when at least one figure is on file. */
  any: boolean;
}

/** The five standard figures (and length of pull when present), ready to show. */
export function dimensionsView(
  firearm: Firearm,
  units: Units = "imperial"
): DimensionsView {
  const rows = dimensionRows(firearm);
  const byKey = new Map(rows.map((r) => [r.key, r]));
  const keys: string[] = [...DIMENSION_KEYS];
  if (byKey.has("pull")) keys.splice(4, 0, "pull");
  const lines = keys.map((key): DimensionLine => {
    const r = byKey.get(key as (typeof rows)[number]["key"]);
    if (!r)
      return {
        key,
        label: DIMENSION_LABELS[key] ?? key,
        primary: null,
        secondary: null,
        source: null,
      };
    return {
      key,
      label: r.label,
      primary: units === "metric" ? r.metric : r.value,
      secondary: units === "metric" ? r.value : r.metric,
      source: r.source,
    };
  });
  const sources: SourceRef[] = [];
  for (const l of lines)
    if (l.source && !sources.some((s) => s.url === l.source?.url))
      sources.push(l.source);
  // conditions belong to the dimensions record; show them when its source is in use
  const rec = dimensionsOf(firearm.id);
  const conditions =
    rec?.conditions && sources.some((s) => s.url === rec.source.url)
      ? rec.conditions
      : null;
  return { lines, sources, conditions, any: sources.length > 0 };
}

/** "7.28 in long · 4.02 in barrel · 21.5 oz": up to three figures on file; empty when none. */
export function dimensionSummary(
  firearm: Firearm,
  units: Units = "imperial"
): string {
  const v = dimensionsView(firearm, units);
  const get = (k: string) => v.lines.find((l) => l.key === k)?.primary;
  const parts = [
    get("overall") ? `${get("overall")} long` : null,
    get("barrel") ? `${get("barrel")} barrel` : null,
    get("weight") ?? null,
  ].filter((p): p is string => !!p);
  if (parts.length < 3) {
    for (const k of ["height", "width"]) {
      const f = get(k);
      if (f && parts.length < 3)
        parts.push(`${f} ${k === "height" ? "high" : "wide"}`);
    }
  }
  return parts.slice(0, 3).join(" · ");
}

/** "Maker, retailer" kinds in plain words. */
export function isRetailer(s: SourceRef): boolean {
  return s.kind === "retailer";
}
