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
  type Listing,
  MakerPrice,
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
import { fastFirearm, fastItem, fastPlain, fastResearch } from "./fast";
import { normalizeRecord } from "./normalize";
import { RESEARCH_FURNITURE } from "./research/furniture";
import { RESEARCH_LIGHTS } from "./research/lights-lasers";
import { RESEARCH_OPTICS } from "./research/optics";
import { RESEARCH_PARTS } from "./research/parts";
import { RESEARCH_PARTS_AR } from "./research/parts-ar";
import { RESEARCH_PARTS_LONGGUN } from "./research/parts-longgun";
import { RESEARCH_PARTS_OTHER } from "./research/parts-other";
import { RESEARCH_PARTS_PISTOL } from "./research/parts-pistol";
import { RESEARCH_PLATFORMS } from "./research/platforms";
import { MAKER_PRICES } from "./research/prices";

export interface DataIssue {
  set: string;
  id: string;
  problem: string;
}
/** Records rejected at load, for the catalog-quality audit and the tests. */
export const dataIssues: DataIssue[] = [];

/**
 * A production build trusts the seeded data: `catalog.data.test.ts` has
 * validated every record, and parsing them again here costs startup time on
 * a phone. Development and tests still validate every record.
 */
const TRUST_SEEDED = process.env.NODE_ENV === "production";

function load<S extends z.ZodTypeAny>(
  set: string,
  schema: S,
  rows: unknown[],
  idOf: (row: z.output<S>) => string,
  /** When two records share an id: true if `next` should replace `kept` without complaint. */
  supersedes?: (next: z.output<S>, kept: z.output<S>) => boolean,
  /** Production route: what a successful parse would return, without parsing. */
  fast: (row: unknown) => unknown = fastPlain
): z.output<S>[] {
  const out: z.output<S>[] = [];
  const seen = new Map<string, number>();
  for (const raw of rows) {
    const row = normalizeRecord(raw);
    const parsed = TRUST_SEEDED
      ? { success: true as const, data: fast(row) as z.output<S> }
      : schema.safeParse(row);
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
    const at = seen.get(id);
    if (at !== undefined) {
      if (supersedes?.(parsed.data, out[at])) out[at] = parsed.data;
      else if (!supersedes?.(out[at], parsed.data))
        dataIssues.push({ set, id, problem: "duplicate id" });
      continue;
    }
    seen.set(id, out.length);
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
  (f) => f.id,
  // a model first filed by name and later researched: the researched record wins
  (next, kept) => next.status === "researched" && kept.status === "listed",
  fastFirearm
);
export const catalogItems: CatalogItem[] = load(
  "items",
  CatalogItem,
  CATALOG_ITEMS,
  (i) => i.id,
  undefined,
  fastItem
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
export const makerPrices: MakerPrice[] = load(
  "maker-prices",
  MakerPrice,
  MAKER_PRICES,
  (r) => r.id
);
const makerPriceById = new Map(makerPrices.map((r) => [r.id, r]));
/**
 * A researcher sometimes sourced a part the platforms already offered under
 * another id. Its research is attached to the existing product instead.
 */
const SAME_PRODUCT: Record<string, string> = {
  "ax-gr-bcm-gunfighter-mod3": "gr-mod3",
  "sx-mesa-leo-gen2-moss": "sg-st-leo",
  "kx-hg-mi-gen2": "ak-hg-mlok",
  "px-bbl-zev-pro-g19-threaded": "bb-threaded",
  "px-mw-zev-pro-gen14-compact": "mw-zev",
  "px-mz-zev-v2-pro-gen14": "pm-comp",
};

function partsResearch(first: { productId: string }[]) {
  const taken = new Set(first.map((r) => r.productId));
  const out: z.input<typeof ProductResearch>[] = [];
  for (const row of [
    ...RESEARCH_PARTS_PISTOL,
    ...RESEARCH_PARTS_AR,
    ...RESEARCH_PARTS_LONGGUN,
    ...RESEARCH_PARTS_OTHER,
  ]) {
    const productId = SAME_PRODUCT[row.productId] ?? row.productId;
    // research already on file for that product stays
    if (taken.has(productId)) continue;
    taken.add(productId);
    out.push({ ...row, productId });
  }
  return out;
}

const RESEARCH_FIRST = [
  ...RESEARCH_OPTICS,
  ...RESEARCH_LIGHTS,
  ...RESEARCH_FURNITURE,
  ...RESEARCH_PARTS,
  ...RESEARCH_PLATFORMS,
];
const research: ProductResearch[] = load(
  "research",
  ProductResearch,
  [...RESEARCH_FIRST, ...partsResearch(RESEARCH_FIRST)],
  (r) => r.productId,
  undefined,
  fastResearch
);

const firearmById = new Map(firearms.map((f) => [f.id, f]));
const researchById = new Map(research.map((r) => [r.productId, r]));
const retailerById = new Map(retailers.map((r) => [r.id, r]));

/**
 * A maker whose own product page a record links to, but who has no entry in
 * the retailer registry yet, is filed here as an unvetted manufacturer: the
 * only thing known about the site is that a researcher saw that page on it.
 */
function fileMakers(
  listings: readonly Listing[],
  brand: string,
  sells: Retailer["sells"][number]
) {
  for (const l of listings) {
    if (l.kind !== "manufacturer-page" || retailerById.has(l.retailerId))
      continue;
    let domain: string;
    try {
      domain = new URL(l.url).hostname.replace(/^www\./, "");
    } catch {
      continue;
    }
    const parsed = Retailer.safeParse({
      id: l.retailerId,
      name: brand,
      domain,
      type: "manufacturer",
      sells: [sells],
      vetting: {
        status: "unvetted",
        checks: [
          {
            id: "https",
            pass: true,
            evidence: {
              url: l.url,
              publisher: brand,
              kind: "manufacturer",
              retrievedAt: l.checkedAt,
            },
          },
        ],
        vettedAt: l.checkedAt,
      },
    });
    if (!parsed.success) continue;
    retailers.push(parsed.data);
    retailerById.set(parsed.data.id, parsed.data);
  }
}
for (const f of firearms) fileMakers(f.listings, f.brand, "firearms");
for (const i of catalogItems)
  fileMakers(
    i.listings,
    i.brand,
    i.category === "ammunition" ? "ammunition" : "accessories"
  );
for (const r of research)
  for (const l of r.listings)
    fileMakers(
      [l],
      // research records carry no brand of their own: name the maker from its id
      l.retailerId
        .split("-")
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" "),
      "accessories"
    );

/**
 * The maker's own product page for a part: the exact page its price was
 * read from, as a link a customer can follow. The maker is found in the
 * registry by id or name, and filed as an unvetted manufacturer if it is
 * not there.
 */
export interface MakerPage {
  listing: Listing;
  source: MakerPrice["source"];
}
const slugOf = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
export const makerPages: ReadonlyMap<string, MakerPage> = new Map(
  makerPrices.map((m) => {
    const slugged = slugOf(m.source.publisher);
    const named = retailers.find(
      (r) =>
        r.type === "manufacturer" &&
        r.name.toLowerCase() === m.source.publisher.toLowerCase()
    );
    const listing: Listing = {
      retailerId: retailerById.has(slugged) ? slugged : (named?.id ?? slugged),
      kind: "manufacturer-page",
      url: m.source.url,
      title: m.source.title ?? m.variant,
      priceUsd: m.msrpUsd,
      foundBy: "maker-price-pass",
      checkedAt: m.source.retrievedAt,
    };
    fileMakers([listing], m.source.publisher, "accessories");
    return [m.id, { listing, source: m.source }];
  })
);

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
  fileMakers(f.listings, f.brand, "firearms");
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
  // the maker's own listed price, read from its product page
  const m = makerPriceById.get(product.id);
  if (m) return { amount: m.msrpUsd, kind: "msrp", source: m.source };
  return { amount: product.price, kind: "sample" };
}
