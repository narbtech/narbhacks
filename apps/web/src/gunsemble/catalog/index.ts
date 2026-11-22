/**
 * Catalog repository: the seeded, sourced data behind the configurator.
 *
 * Three layers meet here:
 *  - platforms define which products exist in 3D and how they are drawn;
 *  - `research/` attaches documented facts, sources and listings by product id;
 *  - `data/` holds firearms, catalog-only items, retailers and ship-to rules.
 *
 * Records that fail validation are dropped (and reported) rather than shown.
 */
import type { z } from "zod";
import {
  CatalogItem,
  FIREARM_TAXONOMY,
  Firearm,
  type FirearmTypeId,
  type PlatformId,
  ProductResearch,
  Retailer,
  ShipRule,
} from "../contracts";
import { FIREARMS_CZ_BERETTA_FN } from "./data/firearms-cz-beretta-fn";
import { FIREARMS_GLOCK_SW } from "./data/firearms-glock-sw";
import { FIREARMS_HANDGUNS } from "./data/firearms-handguns";
import { FIREARMS_RIFLE_MAKERS } from "./data/firearms-rifle-makers";
import { FIREARMS_RIFLES } from "./data/firearms-rifles";
import { FIREARMS_RIFLES_SEMI } from "./data/firearms-rifles-semi";
import { FIREARMS_SHOTGUN_AK_MAKERS } from "./data/firearms-shotgun-ak-makers";
import { FIREARMS_SHOTGUNS } from "./data/firearms-shotguns";
import { FIREARMS_SIG_HK_WALTHER } from "./data/firearms-sig-hk-walther";
import { FIREARMS_US_MAKERS } from "./data/firearms-us-makers";
import { CATALOG_ITEMS } from "./data/items";
import { MANUFACTURERS } from "./data/manufacturers";
import { RETAILERS } from "./data/retailers";
import { SHIP_RULES } from "./data/ship-rules";
import { RESEARCH_FURNITURE } from "./research/furniture";
import { RESEARCH_LIGHTS } from "./research/lights-lasers";
import { RESEARCH_OPTICS } from "./research/optics";
import { RESEARCH_PARTS } from "./research/parts";
import { RESEARCH_PLATFORMS } from "./research/platforms";

export interface DataIssue {
  set: string;
  id: string;
  problem: string;
}
/** Records rejected at load, for the catalog-quality audit and the tests. */
export const dataIssues: DataIssue[] = [];

function load<S extends z.ZodTypeAny>(
  set: string,
  schema: S,
  rows: unknown[],
  idOf: (row: z.output<S>) => string
): z.output<S>[] {
  const out: z.output<S>[] = [];
  const seen = new Set<string>();
  for (const row of rows) {
    const parsed = schema.safeParse(row);
    const rawId = String(
      (row as { id?: string; productId?: string })?.id ??
        (row as { productId?: string })?.productId ??
        "?"
    );
    if (!parsed.success) {
      const first = parsed.error.issues[0];
      dataIssues.push({
        set,
        id: rawId,
        problem: `${first?.path.join(".") || "record"}: ${first?.message}`,
      });
      continue;
    }
    const id = idOf(parsed.data);
    if (seen.has(id)) {
      dataIssues.push({ set, id, problem: "duplicate id" });
      continue;
    }
    seen.add(id);
    out.push(parsed.data);
  }
  return out;
}

export const firearms: Firearm[] = load(
  "firearms",
  Firearm,
  [
    ...FIREARMS_HANDGUNS,
    ...FIREARMS_RIFLES_SEMI,
    ...FIREARMS_RIFLES,
    ...FIREARMS_SHOTGUNS,
    ...FIREARMS_GLOCK_SW,
    ...FIREARMS_SIG_HK_WALTHER,
    ...FIREARMS_CZ_BERETTA_FN,
    ...FIREARMS_US_MAKERS,
    ...FIREARMS_RIFLE_MAKERS,
    ...FIREARMS_SHOTGUN_AK_MAKERS,
  ],
  (f) => f.id
);
export const catalogItems: CatalogItem[] = load(
  "items",
  CatalogItem,
  CATALOG_ITEMS,
  (i) => i.id
);
export const retailers: Retailer[] = load(
  "retailers",
  Retailer,
  [...RETAILERS, ...MANUFACTURERS],
  (r) => r.id
);
export const shipRules: ShipRule[] = load(
  "ship-rules",
  ShipRule,
  SHIP_RULES,
  (r) => r.id
);
const research: ProductResearch[] = load(
  "research",
  ProductResearch,
  [
    ...RESEARCH_OPTICS,
    ...RESEARCH_LIGHTS,
    ...RESEARCH_FURNITURE,
    ...RESEARCH_PARTS,
    ...RESEARCH_PLATFORMS,
  ],
  (r) => r.productId
);

const firearmById = new Map(firearms.map((f) => [f.id, f]));
const researchById = new Map(research.map((r) => [r.productId, r]));
const retailerById = new Map(retailers.map((r) => [r.id, r]));

export const getFirearm = (id: string | null | undefined) =>
  (id && firearmById.get(id)) || undefined;

/* ------------------------------------------------------------------ */
/* runtime registry: firearms the lookup agent found                   */
/* ------------------------------------------------------------------ */

const seededFirearmIds = new Set(firearms.map((f) => f.id));

/**
 * Add a firearm found at runtime (by the lookup agent) so the configurator
 * can open it like a seeded one. The record is validated like seeded data and
 * marked `origin: "agent"`. A seeded id is never replaced: the seeded record
 * comes back instead. Returns null when the record does not validate.
 *
 * `firearms` is updated in place, so every reader of it (search, browse,
 * firearmsOfType, firearmsOnPlatform) sees the change.
 */
export function registerFirearm(record: unknown): Firearm | null {
  if (typeof record !== "object" || record === null || Array.isArray(record))
    return null;
  const parsed = Firearm.safeParse({ ...record, origin: "agent" });
  if (!parsed.success) return null;
  const f = parsed.data;
  if (seededFirearmIds.has(f.id)) return firearmById.get(f.id) ?? null;
  const at = firearms.findIndex((x) => x.id === f.id);
  if (at >= 0) firearms[at] = f;
  else firearms.push(f);
  firearmById.set(f.id, f);
  return f;
}

/** Remove a firearm registered at runtime. Seeded firearms are never removed. */
export function unregisterFirearm(id: string): boolean {
  if (seededFirearmIds.has(id) || !firearmById.has(id)) return false;
  const at = firearms.findIndex((x) => x.id === id);
  if (at >= 0) firearms.splice(at, 1);
  firearmById.delete(id);
  return true;
}

/** True for a firearm the lookup agent found at runtime (not in the seeded catalog). */
export function isFoundFirearm(id: string): boolean {
  return !seededFirearmIds.has(id) && firearmById.has(id);
}
export const getResearch = (productId: string | null | undefined) =>
  (productId && researchById.get(productId)) || undefined;
export const getRetailer = (id: string) => retailerById.get(id);
export const allResearch = () => research;

export function firearmsOfType(type: FirearmTypeId): Firearm[] {
  return firearms.filter((f) => f.type === type);
}
export function firearmsOnPlatform(platform: PlatformId): Firearm[] {
  return firearms.filter((f) => f.platform === platform);
}

/** Taxonomy with the firearms filed under each type, empty types removed. */
export function browseTree(hidden: readonly string[] = []) {
  const hide = new Set(hidden);
  return FIREARM_TAXONOMY.map((cls) => ({
    id: cls.id,
    label: cls.label,
    types: cls.types
      .map((t) => ({
        id: t.id as FirearmTypeId,
        label: t.label,
        platform: t.platform as PlatformId,
        firearms: firearms.filter((f) => f.type === t.id && !hide.has(f.id)),
      }))
      .filter((t) => t.firearms.length > 0),
  })).filter((cls) => cls.types.length > 0);
}

/** Catalog-only items relevant to a firearm: matching cartridge, or documented for its platform. */
export function itemsFor(
  firearm: Firearm | undefined,
  platform: PlatformId
): CatalogItem[] {
  return catalogItems.filter((item) => {
    if (item.category === "ammunition") {
      return !!firearm && !!item.caliber && item.caliber === firearm.caliber;
    }
    return item.fitments.some(
      (f) =>
        f.state === "confirmed" &&
        (f.target === platform || f.target === firearm?.id)
    );
  });
}

/**
 * What to show as a product's price. Platform products carry a sample figure
 * typed into the demo catalog; only an MSRP that research found on the
 * maker's page counts as a real price.
 */
export function priceOf(product: { id: string; price: number }): {
  amount: number;
  kind: "msrp" | "sample";
  source?: ProductResearch["msrpSource"];
} {
  const r = researchById.get(product.id);
  if (r?.msrpUsd)
    return {
      amount: r.msrpUsd,
      kind: "msrp",
      source: r.msrpSource ?? r.sources[0],
    };
  return { amount: product.price, kind: "sample" };
}
