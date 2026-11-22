/**
 * Gunsemble shared contracts.
 *
 * Every workstream (3D platforms, catalog research, compatibility, discovery
 * agents, UI, API) builds against the schemas in this file. They are zod
 * schemas so the same definitions validate seeded data, shared links, API
 * payloads and the output of research agents.
 *
 * Ground rules encoded here:
 *  - Every factual claim carries a `SourceRef` (URL + date). No source, no claim.
 *  - Compatibility is three-state. Missing evidence is UNVERIFIED, never CONFIRMED.
 *  - 3D models are illustrative unless a licensed asset says otherwise.
 */
import { z } from "zod";

const slug = z
  .string()
  .regex(/^[a-z0-9][a-z0-9.-]*$/, "lowercase letters, digits, dots and dashes");
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "YYYY-MM-DD");

/* ------------------------------------------------------------------ */
/* provenance                                                          */
/* ------------------------------------------------------------------ */

export const SourceKind = z.enum([
  "manufacturer",
  "retailer",
  "government",
  "standards-body",
  "industry",
  "other",
]);

/** Where a fact came from. Required on anything presented as confirmed. */
export const SourceRef = z.object({
  url: z.string().url().startsWith("https://"),
  publisher: z.string().min(1),
  kind: SourceKind,
  title: z.string().optional(),
  retrievedAt: isoDate,
});
export type SourceRef = z.infer<typeof SourceRef>;

/* ------------------------------------------------------------------ */
/* taxonomy                                                            */
/* ------------------------------------------------------------------ */

/** The illustrative 3D platforms. One geometry set draws every firearm mapped to it. */
export const PLATFORM_IDS = [
  "ar15",
  "pistol",
  "ak",
  "bolt",
  "shotgun",
  "m1911",
  "revolver",
  "lever",
  "rimfire",
  "pcc",
] as const;
export const PlatformIdSchema = z.enum(PLATFORM_IDS);
export type PlatformId = z.infer<typeof PlatformIdSchema>;

/** How firearms are filed for browsing: class, then type. */
export const FIREARM_TAXONOMY = [
  {
    id: "handguns",
    label: "Handguns",
    types: [
      {
        id: "handgun.striker",
        label: "Striker-fired pistols",
        platform: "pistol",
      },
      { id: "handgun.1911", label: "1911 pistols", platform: "m1911" },
      { id: "handgun.revolver", label: "Revolvers", platform: "revolver" },
    ],
  },
  {
    id: "rifles",
    label: "Rifles",
    types: [
      { id: "rifle.ar", label: "AR-pattern rifles", platform: "ar15" },
      { id: "rifle.ak", label: "AK-pattern rifles", platform: "ak" },
      { id: "rifle.bolt", label: "Bolt-action rifles", platform: "bolt" },
      { id: "rifle.lever", label: "Lever-action rifles", platform: "lever" },
      { id: "rifle.rimfire", label: "Rimfire rifles", platform: "rimfire" },
      { id: "rifle.pcc", label: "Pistol-caliber carbines", platform: "pcc" },
    ],
  },
  {
    id: "shotguns",
    label: "Shotguns",
    types: [
      {
        id: "shotgun.pump",
        label: "Pump-action shotguns",
        platform: "shotgun",
      },
      {
        id: "shotgun.semi",
        label: "Semi-automatic shotguns",
        platform: "shotgun",
      },
    ],
  },
] as const satisfies readonly {
  id: string;
  label: string;
  types: readonly { id: string; label: string; platform: PlatformId }[];
}[];

export const FIREARM_TYPE_IDS = [
  "handgun.striker",
  "handgun.1911",
  "handgun.revolver",
  "rifle.ar",
  "rifle.ak",
  "rifle.bolt",
  "rifle.lever",
  "rifle.rimfire",
  "rifle.pcc",
  "shotgun.pump",
  "shotgun.semi",
] as const;
export const FirearmTypeId = z.enum(FIREARM_TYPE_IDS);
export type FirearmTypeId = z.infer<typeof FirearmTypeId>;

/**
 * Accessory and part categories. Platform slots map onto these, and
 * catalog-only items (ammunition, springs, slings) are filed under them too.
 */
export const PRODUCT_CATEGORIES = {
  "optic.reddot": "Red dot sights",
  "optic.holographic": "Holographic sights",
  "optic.prism": "Prism optics",
  "optic.lpvo": "Low-power variable optics",
  "optic.scope": "Rifle scopes",
  "optic.pistol": "Pistol red dots",
  "optic.magnifier": "Magnifiers",
  "optic.mount": "Optic mounts and plates",
  "sight.iron": "Iron sights",
  "light.rifle": "Rifle and shotgun lights",
  "light.pistol": "Pistol lights",
  laser: "Lasers",
  "grip.fore": "Foregrips and hand stops",
  "grip.rear": "Grips and grip panels",
  stock: "Stocks and braces",
  handguard: "Handguards and forends",
  barrel: "Barrels",
  "muzzle.device": "Muzzle devices",
  "muzzle.suppressor": "Suppressors",
  magazine: "Magazines",
  "magazine.accessory": "Magazine accessories",
  trigger: "Triggers",
  "action.part": "Bolts, slides and action parts",
  spring: "Springs and small parts",
  bipod: "Bipods and supports",
  sling: "Slings and mounts",
  ammunition: "Ammunition",
  "shell.carrier": "Shell carriers",
  other: "Other accessories",
} as const;
export type ProductCategoryId = keyof typeof PRODUCT_CATEGORIES;
export const ProductCategoryIdSchema = z.enum(
  Object.keys(PRODUCT_CATEGORIES) as [ProductCategoryId, ...ProductCategoryId[]]
);

/**
 * Mounting and fit standards the compatibility engine reasons about. A product
 * "requires" one; a firearm slot "offers" some. Use these exact ids.
 */
export const INTERFACE_STANDARDS = {
  picatinny: "MIL-STD-1913 Picatinny rail",
  mlok: "M-LOK slot",
  keymod: "KeyMod slot",
  "footprint.rmr": "Trijicon RMR optic footprint",
  "footprint.rmsc": "Shield RMSc optic footprint",
  "footprint.k": "Holosun K-series optic footprint",
  "footprint.acro": "Aimpoint ACRO optic footprint",
  "footprint.dpp": "Leupold DeltaPoint Pro optic footprint",
  "footprint.mos": "Glock MOS adapter-plate system",
  "footprint.micro-t2": "Aimpoint Micro (T-2) mount footprint",
  "rail.glock": "Glock universal accessory rail",
  "thread.1/2x28": "1/2x28 muzzle thread",
  "thread.5/8x24": "5/8x24 muzzle thread",
  "thread.14x1lh": "M14x1 LH muzzle thread",
  "thread.m24x1.5": "M24x1.5 RH muzzle thread",
  "thread.9/16x24": "9/16x24 muzzle thread",
  "thread.m13.5x1lh": "M13.5x1 LH muzzle thread",
  "ar15.receiver-extension.milspec":
    "AR-15 mil-spec carbine receiver extension",
  "ar15.grip": "AR-15 pistol grip mount",
  "ar15.magwell": "AR-15 / STANAG magazine well",
  "ar15.fire-control": "AR-15 mil-spec fire control pocket",
  "ar15.upper": "AR-15 upper receiver (barrel nut, carrier, charging handle)",
  "glock.g19": "Glock 19-pattern slide, barrel and frame parts",
  "glock.mag.9mm": "Glock 9 mm double-stack magazine",
  "ak.akm": "AKM-pattern furniture and parts (stamped receiver)",
  "ak.mag.762": "AK 7.62x39 magazine",
  "ak.side-rail": "AK side optic rail",
  "rem700.sa": "Remington 700 short-action footprint",
  "rem700.la": "Remington 700 long-action footprint",
  "aics.sa": "AICS-pattern short-action magazine",
  moss500: "Mossberg 500/590 furniture and parts",
  rem870: "Remington 870 furniture and parts",
  "choke.accu": "Mossberg Accu-Choke thread",
  "1911.govt": "1911 Government-size frame, slide and grips",
  "1911.mag.45": "1911 .45 ACP single-stack magazine",
  "novak.dovetail": "Novak-pattern sight dovetail",
  "sw.kl-frame": "Smith & Wesson K/L-frame grips",
  "ruger.gp100": "Ruger GP100 grips and parts",
  "marlin.1895": "Marlin 1895 furniture and parts",
  "henry.big-boy": "Henry Big Boy furniture and parts",
  "ruger.1022": "Ruger 10/22 stocks, barrels and magazines",
  "scope.ring.30mm": "30 mm scope tube",
  "scope.ring.1in": "1 inch scope tube",
  "scope.ring.34mm": "34 mm scope tube",
  "sling.qd": "Push-button QD sling socket",
  dovetail: "Sight dovetail (pattern varies by maker)",
} as const;
export type InterfaceStandard = keyof typeof INTERFACE_STANDARDS;
export const InterfaceStandardSchema = z.enum(
  Object.keys(INTERFACE_STANDARDS) as [
    InterfaceStandard,
    ...InterfaceStandard[],
  ]
);

/** A documented statement that something offers or needs an interface. */
export const InterfaceClaim = z.object({
  standard: InterfaceStandardSchema,
  /** null = asserted by us, not yet backed by a source (keeps the verdict UNVERIFIED). */
  source: SourceRef.nullable(),
  note: z.string().optional(),
});
export type InterfaceClaim = z.infer<typeof InterfaceClaim>;

/** Flags the ship-to rules key off. */
export const RegulatoryTag = z.enum([
  "firearm.handgun",
  "firearm.rifle",
  "firearm.shotgun",
  "firearm.semi-auto-rifle",
  "nfa.suppressor",
  "nfa.short-barrel",
  "magazine.over-10",
  "magazine.over-15",
  "barrel.threaded",
  "ammunition",
  "stock.folding-or-telescoping",
]);
export type RegulatoryTag = z.infer<typeof RegulatoryTag>;

/* ------------------------------------------------------------------ */
/* where to buy                                                        */
/* ------------------------------------------------------------------ */

/** One place an item was found for sale or documented. */
export const Listing = z.object({
  retailerId: slug,
  kind: z.enum(["manufacturer-page", "product-page", "search"]),
  url: z.string().url().startsWith("https://"),
  title: z.string().optional(),
  /** Price seen at `checkedAt`. Omit when not seen; never estimate. */
  priceUsd: z.number().positive().optional(),
  /** Runtime or build-time agent that found it. */
  foundBy: z.string(),
  checkedAt: isoDate,
});
export type Listing = z.infer<typeof Listing>;

export const VettingCheck = z.object({
  id: z.enum([
    "https",
    "established-business",
    "physical-address",
    "ffl-transfer-policy",
    "returns-policy",
    "manufacturer-authorized",
  ]),
  pass: z.boolean(),
  evidence: SourceRef.optional(),
  note: z.string().optional(),
});

/** A seller or manufacturer the platform will link out to. */
export const Retailer = z.object({
  id: slug,
  name: z.string(),
  domain: z.string(),
  type: z.enum(["manufacturer", "retailer"]),
  sells: z.array(z.enum(["firearms", "accessories", "ammunition"])).min(1),
  /** How this seller handles firearm transfers, in one sentence. */
  fflPolicy: z.string().optional(),
  fflPolicySource: SourceRef.optional(),
  /** URL template for a site search, with {q} for the encoded query. */
  searchUrl: z.string().optional(),
  vetting: z.object({
    status: z.enum(["vetted", "unvetted"]),
    checks: z.array(VettingCheck),
    vettedAt: isoDate,
  }),
});
export type Retailer = z.infer<typeof Retailer>;

/** A sourced shipping or possession restriction for a regulatory tag in some states. */
export const ShipRule = z.object({
  id: slug,
  tag: RegulatoryTag,
  /** Two-letter codes, or ["*"] for every state. */
  states: z.array(z.string().regex(/^([A-Z]{2}|\*)$/)).min(1),
  effect: z.enum(["ships-to-ffl", "ships-direct", "restricted", "prohibited"]),
  summary: z.string(),
  source: SourceRef,
  lastVerified: isoDate,
});
export type ShipRule = z.infer<typeof ShipRule>;

/* ------------------------------------------------------------------ */
/* catalog records                                                     */
/* ------------------------------------------------------------------ */

const specRow = z.object({
  label: z.string(),
  value: z.string(),
  source: SourceRef.optional(),
});

/** A real firearm model, drawn by one of the illustrative platforms. */
export const Firearm = z.object({
  id: slug,
  brand: z.string(),
  model: z.string(),
  type: FirearmTypeId,
  platform: PlatformIdSchema,
  caliber: z.string(),
  action: z.string(),
  capacity: z.string().optional(),
  barrelLengthIn: z.number().positive().optional(),
  weightOz: z.number().positive().optional(),
  msrpUsd: z.number().positive().optional(),
  /** One or two sentences in our own words. */
  summary: z.string(),
  /** Slot id -> product id (or null to leave empty) applied over the platform's default build. */
  loadout: z.record(z.string().nullable()).default({}),
  /** Finish zone -> finish id. */
  finishes: z.record(z.string()).default({}),
  /** Mounting interfaces the manufacturer documents, keyed by platform slot id. */
  interfaces: z.record(z.array(InterfaceClaim)).default({}),
  regulatory: z.array(RegulatoryTag).default([]),
  specs: z.array(specRow).default([]),
  sources: z.array(SourceRef).min(1),
  listings: z.array(Listing).default([]),
  lastVerified: isoDate,
});
export type Firearm = z.infer<typeof Firearm>;

/** Explicit statement about a product and a target, taken from a source. */
export const Fitment = z.object({
  /** What it was documented against: a firearm id, a platform id, or a family such as "glock.g19". */
  target: z.string(),
  state: z.enum(["confirmed", "incompatible"]),
  /** The claim in our own words. */
  statement: z.string(),
  source: SourceRef,
});
export type Fitment = z.infer<typeof Fitment>;

/**
 * Research attached to a product a platform defines (matched by product id).
 * The platform file says what exists and how it is drawn; this says what is
 * documented about the real thing.
 */
export const ProductResearch = z.object({
  productId: z.string(),
  sku: z.string().optional(),
  msrpUsd: z.number().positive().optional(),
  msrpSource: SourceRef.optional(),
  /** Interfaces the product mounts to, each with its source. */
  requires: z.array(InterfaceClaim).default([]),
  fitments: z.array(Fitment).default([]),
  specs: z.array(specRow).default([]),
  regulatory: z.array(RegulatoryTag).default([]),
  sources: z.array(SourceRef).min(1),
  listings: z.array(Listing).default([]),
  lastVerified: isoDate,
  /** Anything inferred rather than read from a source. Shown as such. */
  inferred: z.string().optional(),
});
export type ProductResearch = z.infer<typeof ProductResearch>;

/** A real product with no 3D preview: ammunition, springs, slings and the like. */
export const CatalogItem = z.object({
  id: slug,
  brand: z.string(),
  name: z.string(),
  category: ProductCategoryIdSchema,
  sku: z.string().optional(),
  summary: z.string(),
  msrpUsd: z.number().positive().optional(),
  /** Cartridge for ammunition, e.g. "9mm Luger". Must match Firearm.caliber spelling. */
  caliber: z.string().optional(),
  requires: z.array(InterfaceClaim).default([]),
  fitments: z.array(Fitment).default([]),
  specs: z.array(specRow).default([]),
  regulatory: z.array(RegulatoryTag).default([]),
  sources: z.array(SourceRef).min(1),
  listings: z.array(Listing).default([]),
  lastVerified: isoDate,
});
export type CatalogItem = z.infer<typeof CatalogItem>;

/* ------------------------------------------------------------------ */
/* compatibility                                                       */
/* ------------------------------------------------------------------ */

export const CompatState = z.enum(["CONFIRMED", "INCOMPATIBLE", "UNVERIFIED"]);
export type CompatState = z.infer<typeof CompatState>;

export const VerdictReason = z.object({
  code: z.enum([
    "fitment.confirmed",
    "fitment.incompatible",
    "interface.match",
    "interface.mismatch",
    "interface.undocumented",
    "rule.blocked",
    "caliber.match",
    "caliber.mismatch",
    "no-evidence",
  ]),
  text: z.string(),
  source: SourceRef.optional(),
});
export type VerdictReason = z.infer<typeof VerdictReason>;

export const Verdict = z.object({
  state: CompatState,
  headline: z.string(),
  reasons: z.array(VerdictReason),
  evidence: z.array(SourceRef),
});
export type Verdict = z.infer<typeof Verdict>;

/* ------------------------------------------------------------------ */
/* discovery agents (runtime)                                          */
/* ------------------------------------------------------------------ */

export const AGENT_IDS = [
  "orchestrator",
  "optics",
  "mounting",
  "lighting",
  "furniture",
  "general",
  "firearms",
  "ammunition",
  "asset3d",
  "compatibility",
  "catalog-quality",
  "retailer-vetting",
  "ffl-shipping",
] as const;
export const AgentId = z.enum(AGENT_IDS);
export type AgentId = z.infer<typeof AgentId>;

export const DiscoveryRequest = z.object({
  kind: z.enum([
    "find-product",
    "find-firearm",
    "verify-compatibility",
    "research-category",
    "audit-catalog",
  ]),
  productId: z.string().optional(),
  firearmId: z.string().optional(),
  category: ProductCategoryIdSchema.optional(),
  /** Two-letter state the buyer would ship to. */
  shipToState: z
    .string()
    .regex(/^[A-Z]{2}$/)
    .optional(),
  query: z.string().max(200).optional(),
});
export type DiscoveryRequest = z.infer<typeof DiscoveryRequest>;

export const ShipCheck = z.object({
  state: z.string(),
  status: z.enum([
    "ships-to-ffl",
    "ships-direct",
    "restricted",
    "prohibited",
    "unknown",
  ]),
  summary: z.string(),
  rules: z.array(ShipRule),
});
export type ShipCheck = z.infer<typeof ShipCheck>;

export const AgentStep = z.object({
  agentId: AgentId,
  title: z.string(),
  status: z.enum(["queued", "running", "done", "skipped", "failed"]),
  summary: z.string().optional(),
  startedAt: z.string().optional(),
  finishedAt: z.string().optional(),
});
export type AgentStep = z.infer<typeof AgentStep>;

export const VettedListing = Listing.extend({
  retailerName: z.string(),
  vetted: z.boolean(),
  vettingNote: z.string(),
});
export type VettedListing = z.infer<typeof VettedListing>;

export const DiscoveryRun = z.object({
  id: z.string(),
  request: DiscoveryRequest,
  /** "demo" replays research stored in the catalog; "live" called a model provider. */
  mode: z.enum(["demo", "live"]),
  steps: z.array(AgentStep),
  listings: z.array(VettedListing),
  shipCheck: ShipCheck.optional(),
  verdict: Verdict.optional(),
  /** Catalog problems found by an audit. */
  issues: z.array(
    z.object({ severity: z.enum(["info", "warn", "error"]), text: z.string() })
  ),
  provenance: z.array(SourceRef),
  usage: z
    .object({
      inputTokens: z.number(),
      outputTokens: z.number(),
      estCostUsd: z.number(),
    })
    .optional(),
});
export type DiscoveryRun = z.infer<typeof DiscoveryRun>;

/* ------------------------------------------------------------------ */
/* retailers using the platform, and saved builds                      */
/* ------------------------------------------------------------------ */

/** A store's configuration of its own Gunsemble instance. */
export const TenantConfig = z.object({
  id: slug,
  storeName: z.string().min(1).max(60),
  tagline: z.string().max(120).default(""),
  accent: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  hiddenProductIds: z.array(z.string()).default([]),
  hiddenFirearmIds: z.array(z.string()).default([]),
  updatedAt: z.string(),
});
export type TenantConfig = z.infer<typeof TenantConfig>;

export const SavedBuild = z.object({
  id: z.string(),
  name: z.string().min(1).max(60),
  /** Compact share code; the same string a share link carries. */
  code: z.string().max(2000),
  firearmId: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
  /** Small JPEG data URL captured when the build was saved. */
  thumbnail: z.string().optional(),
});
export type SavedBuild = z.infer<typeof SavedBuild>;
