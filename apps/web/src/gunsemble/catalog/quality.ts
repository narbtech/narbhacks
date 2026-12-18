/**
 * Catalog quality report: plain counts the retailer dashboard and the README
 * can show, plus the records that need a data fix.
 */
import { FIREARM_TAXONOMY, type Firearm } from "../contracts";
import { firearms } from "./index";
import { familyOf, searchTokens } from "./search";

export interface DuplicateModel {
  brand: string;
  model: string;
  ids: string[];
}
export interface TypeDisagreement {
  brand: string;
  family: string;
  /** Each type the line's variants are filed under, with the ids filed there. */
  types: Record<string, string[]>;
}

export interface CatalogQuality {
  firearms: number;
  researched: number;
  listed: number;
  makers: number;
  families: number;
  perClass: Record<string, number>;
  perType: Record<string, number>;
  /** Researched records that lack an optional specification. */
  researchedMissing: {
    barrelLengthIn: number;
    capacity: number;
    weightOz: number;
    msrpUsd: number;
  };
  /** Records with no `family`; they are filed under their model name. */
  withoutFamily: number;
  withoutFamilyIds: string[];
  /** Same brand and model written the same way (spacing and case ignored). */
  duplicates: DuplicateModel[];
  /** Model lines whose variants are filed under different types. */
  typeDisagreements: TypeDisagreement[];
}

const TYPE_TO_CLASS = new Map<string, string>(
  FIREARM_TAXONOMY.flatMap((c) => c.types.map((t) => [t.id, c.id] as const))
);

/** Count and audit the catalog (the live one unless a list is passed). */
export function catalogQuality(
  list: readonly Firearm[] = firearms
): CatalogQuality {
  const perClass: Record<string, number> = {};
  const perType: Record<string, number> = {};
  const brands = new Set<string>();
  const lines = new Map<
    string,
    { brand: string; family: string; by: Map<string, string[]> }
  >();
  const models = new Map<string, DuplicateModel>();
  const missing = { barrelLengthIn: 0, capacity: 0, weightOz: 0, msrpUsd: 0 };
  const withoutFamilyIds: string[] = [];
  let researched = 0;

  for (const f of list) {
    brands.add(f.brand);
    if (f.status === "researched") {
      researched += 1;
      if (f.barrelLengthIn === undefined) missing.barrelLengthIn += 1;
      if (f.capacity === undefined) missing.capacity += 1;
      if (f.weightOz === undefined) missing.weightOz += 1;
      if (f.msrpUsd === undefined) missing.msrpUsd += 1;
    }
    const cls = TYPE_TO_CLASS.get(f.type) ?? "other";
    perClass[cls] = (perClass[cls] ?? 0) + 1;
    perType[f.type] = (perType[f.type] ?? 0) + 1;
    if (!f.family) withoutFamilyIds.push(f.id);

    const family = familyOf(f);
    const key = `${f.brand}|${family}`;
    const line = lines.get(key) ?? {
      brand: f.brand,
      family,
      by: new Map<string, string[]>(),
    };
    const ids = line.by.get(f.type) ?? [];
    ids.push(f.id);
    line.by.set(f.type, ids);
    lines.set(key, line);

    const mk = `${searchTokens(f.brand).join(" ")}|${searchTokens(f.model).join(" ")}`;
    const dup = models.get(mk) ?? { brand: f.brand, model: f.model, ids: [] };
    dup.ids.push(f.id);
    models.set(mk, dup);
  }

  return {
    firearms: list.length,
    researched,
    listed: list.length - researched,
    makers: brands.size,
    families: lines.size,
    perClass,
    perType,
    researchedMissing: missing,
    withoutFamily: withoutFamilyIds.length,
    withoutFamilyIds,
    duplicates: [...models.values()].filter((d) => d.ids.length > 1),
    typeDisagreements: [...lines.values()]
      .filter((l) => l.by.size > 1)
      .map((l) => ({
        brand: l.brand,
        family: l.family,
        types: Object.fromEntries(l.by),
      })),
  };
}
