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
  "hammer",
  "breakaction",
  "bullpup",
  "classic",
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
      {
        id: "handgun.hammer",
        label: "Hammer-fired pistols",
        platform: "hammer",
      },
      { id: "handgun.1911", label: "1911 pistols", platform: "m1911" },
      { id: "handgun.revolver", label: "Revolvers", platform: "revolver" },
      {
        id: "handgun.sa-revolver",
        label: "Single-action revolvers",
        platform: "revolver",
      },
      {
        id: "handgun.large",
        label: "Large-format pistols",
        platform: "pcc",
      },
    ],
  },
  {
    id: "rifles",
    label: "Rifles",
    types: [
      { id: "rifle.ar", label: "AR-pattern rifles", platform: "ar15" },
      { id: "rifle.ar10", label: "Large-frame AR rifles", platform: "ar15" },
      {
        id: "rifle.modern",
        label: "Modern semi-auto rifles",
        platform: "ar15",
      },
      { id: "rifle.ak", label: "AK-pattern rifles", platform: "ak" },
      { id: "rifle.bullpup", label: "Bullpup rifles", platform: "bullpup" },
      {
        id: "rifle.classic",
        label: "Classic semi-auto rifles",
        platform: "classic",
      },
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
      {
        id: "shotgun.break",
        label: "Over/under and side-by-side shotguns",
        platform: "breakaction",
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
  "handgun.hammer",
  "handgun.1911",
  "handgun.revolver",
  "handgun.sa-revolver",
  "handgun.large",
  "rifle.ar",
  "rifle.ar10",
  "rifle.modern",
  "rifle.ak",
  "rifle.bullpup",
  "rifle.classic",
  "rifle.bolt",
  "rifle.lever",
  "rifle.rimfire",
  "rifle.pcc",
  "shotgun.pump",
  "shotgun.semi",
  "shotgun.break",
] as const;
export const FirearmTypeId = z.enum(FIREARM_TYPE_IDS);
export type FirearmTypeId = z.infer<typeof FirearmTypeId>;

/** The illustrative platform that draws firearms of a type. */
export function platformOfType(type: FirearmTypeId): PlatformId {
  for (const cls of FIREARM_TAXONOMY)
    for (const t of cls.types) if (t.id === type) return t.platform;
  return "ar15";
}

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
  "footprint.eps": "Holosun EPS optic footprint",
  "footprint.509t": "Holosun 509T optic footprint",
  "footprint.docter": "Docter / Noblex optic footprint",
  "footprint.mos": "Glock MOS adapter-plate system",
  "footprint.micro-t2": "Aimpoint Micro (T-2) mount footprint",
  "rail.glock": "Glock universal accessory rail",
  "thread.1/2x28": "1/2x28 muzzle thread",
  "thread.5/8x24": "5/8x24 muzzle thread",
  "thread.14x1lh": "M14x1 LH muzzle thread",
  "thread.m24x1.5": "M24x1.5 RH muzzle thread",
  "thread.9/16x24": "9/16x24 muzzle thread",
  "thread.m13.5x1lh": "M13.5x1 LH muzzle thread",
  "thread.11/16x24": "11/16x24 muzzle thread",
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
  searchUrl: z
    .string()
    .refine(
      (u) => u.startsWith("https://") && u.split("{q}").length === 2,
      "searchUrl must be https and contain exactly one {q}"
    )
    .optional(),
  vetting: z.object({
    status: z.enum(["vetted", "unvetted"]),
    checks: z.array(VettingCheck),
    vettedAt: isoDate,
  }),
});
export type Retailer = z.infer<typeof Retailer>;

/** The maker's own listed price for one part, with the page it was read on. */
export const MakerPrice = z.object({
  /** The product's id in the platforms. */
  id: slug,
  msrpUsd: z.number().positive().max(20000),
  /** The price as the page prints it. */
  asStated: z.string().min(1).max(120),
  /** What on the page identifies this exact item. */
  variant: z.string().min(1).max(300),
  note: z.string().max(400).optional(),
  source: SourceRef,
});
export type MakerPrice = z.infer<typeof MakerPrice>;

/**
 * How a maker's own online shop takes an order, as its product pages show
 * it. Recorded so a Buy button says only what is true of that shop.
 */
export const MakerShop = z.object({
  /** The shop's host, as its product pages are served. */
  host: z.string().regex(/^[a-z0-9.-]+\.[a-z]{2,}$/),
  /** The maker's name, as its price records give it. */
  publisher: z.string().min(1),
  platform: z.enum([
    "shopify",
    "bigcommerce",
    "woocommerce",
    "magento",
    "salesforce",
    "other",
  ]),
  /** The product page itself offers the item for sale (an add-to-cart control). */
  sellsDirect: z.boolean(),
  /** What on the page showed the platform and the sale. */
  evidence: z.string().min(1).max(600),
  checkedAt: isoDate,
});
export type MakerShop = z.infer<typeof MakerShop>;

/**
 * What a shop's platform calls one exact item, read from its product page:
 * enough to build the platform's own documented add-to-cart link.
 */
export const CartRef = z.object({
  /** The product's id in the platforms. */
  id: slug,
  host: z.string().regex(/^[a-z0-9.-]+\.[a-z]{2,}$/),
  /** Shopify: the variant. WooCommerce: the product or variation. */
  variantId: z.string().regex(/^\d+$/).optional(),
  /** BigCommerce: the product. */
  productId: z.string().regex(/^\d+$/).optional(),
  sku: z
    .string()
    .regex(/^[A-Za-z0-9._\-/ ]+$/)
    .optional(),
  source: SourceRef,
});
export type CartRef = z.infer<typeof CartRef>;

/** A sourced shipping or possession restriction for a regulatory tag in some states. */
export const ShipRule = z.object({
  id: slug,
  /**
   * Set when the rule is one seller's own published shipping policy rather
   * than a statement of law: it then speaks for that seller's listings, and
   * its summary must say whose policy it is.
   */
  retailerId: slug.optional(),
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

/**
 * A real firearm model, drawn by one of the illustrative platforms.
 *
 * Two levels of record:
 *  - "researched": a source was seen for it; specifications come from that source.
 *  - "listed": the model is known to exist and is filed by maker and type so it
 *    can be found and previewed, but nothing about it has been researched yet.
 *    A listed record carries no specifications at all.
 */
const FirearmRecord = z.object({
  id: slug,
  brand: z.string(),
  model: z.string(),
  /** Model line that variants share, e.g. "Glock 19" or "Remington 700". */
  family: z.string().optional(),
  /** Generation or series within the line, e.g. "Gen5", "M2.0", "Mark IV". */
  generation: z.string().optional(),
  /** What sets this variant apart within the line, e.g. "MOS", "Compact", "20-inch barrel". */
  variant: z.string().optional(),
  type: FirearmTypeId,
  /** Leave out: it follows from the type. */
  platform: PlatformIdSchema.optional(),
  status: z.enum(["researched", "listed"]).default("researched"),
  caliber: z.string().default(""),
  action: z.string().default(""),
  capacity: z.string().optional(),
  barrelLengthIn: z.number().positive().optional(),
  weightOz: z.number().positive().optional(),
  msrpUsd: z.number().positive().optional(),
  /** One or two sentences in our own words. */
  summary: z.string().default(""),
  /** Slot id -> product id (or null to leave empty) applied over the platform's default build. */
  loadout: z.record(z.string().nullable()).default({}),
  /** Finish zone -> finish id. */
  finishes: z.record(z.string()).default({}),
  /** Mounting interfaces the manufacturer documents, keyed by platform slot id. */
  interfaces: z.record(z.array(InterfaceClaim)).default({}),
  regulatory: z.array(RegulatoryTag).default([]),
  specs: z.array(specRow).default([]),
  sources: z.array(SourceRef).default([]),
  listings: z.array(Listing).default([]),
  lastVerified: isoDate,
  /** "agent": researched at runtime by the firearm lookup agent, not part of the seeded catalog. */
  origin: z.enum(["catalog", "agent"]).default("catalog"),
});

export const Firearm = FirearmRecord.superRefine((f, ctx) => {
  const issue = (path: string, message: string) =>
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: [path], message });
  if (f.status === "researched") {
    if (f.sources.length === 0)
      issue("sources", "a researched firearm needs at least one source");
    if (!f.caliber) issue("caliber", "a researched firearm needs a caliber");
    if (!f.action) issue("action", "a researched firearm needs an action");
    if (!f.summary) issue("summary", "a researched firearm needs a summary");
    return;
  }
  // listed: nothing has been read about it, so it may not state anything
  const stated: [string, boolean][] = [
    ["caliber", f.caliber !== ""],
    ["capacity", f.capacity !== undefined],
    ["barrelLengthIn", f.barrelLengthIn !== undefined],
    ["weightOz", f.weightOz !== undefined],
    ["msrpUsd", f.msrpUsd !== undefined],
    ["specs", f.specs.length > 0],
    ["interfaces", Object.keys(f.interfaces).length > 0],
    ["listings", f.listings.length > 0],
  ];
  for (const [field, has] of stated)
    if (has) issue(field, "a listed firearm carries no specifications");
}).transform((f) => ({ ...f, platform: f.platform ?? platformOfType(f.type) }));
export type Firearm = z.infer<typeof Firearm>;

/**
 * Outside dimensions of one firearm exactly as a source states them. Kept
 * apart from the firearm record, so a model that is otherwise only listed by
 * name can still show the figures its maker publishes, each with its source.
 * Nothing here is measured from the 3D model or estimated.
 */
export const FirearmDimensions = z
  .object({
    /** Firearm id in the catalog. */
    id: slug,
    overallLengthIn: z.number().positive().max(80).optional(),
    /** Longest setting when a stock adjusts or folds; `overallLengthIn` is then the shortest. */
    overallLengthMaxIn: z.number().positive().max(80).optional(),
    barrelLengthIn: z.number().positive().max(40).optional(),
    heightIn: z.number().positive().max(20).optional(),
    widthIn: z.number().positive().max(10).optional(),
    /** Unloaded weight, unless `conditions` says otherwise. */
    weightOz: z.number().positive().max(600).optional(),
    /** Butt to trigger, on long guns. */
    lengthOfPullIn: z.number().positive().max(20).optional(),
    /** What the source attaches to its figures: "weight with empty magazine", "stock collapsed". */
    conditions: z.string().max(240).optional(),
    /** The figures as the page prints them, units included, so each number can be audited. */
    asStated: z.string().min(3).max(500),
    source: SourceRef,
  })
  .refine(
    (d) =>
      d.overallLengthIn !== undefined ||
      d.barrelLengthIn !== undefined ||
      d.heightIn !== undefined ||
      d.widthIn !== undefined ||
      d.weightOz !== undefined,
    { message: "a dimensions record needs at least one figure" }
  );
export type FirearmDimensions = z.infer<typeof FirearmDimensions>;
/** What a research file holds before validation. */
export type FirearmDimensionsInput = z.input<typeof FirearmDimensions>;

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

/**
 * A real part a researcher found that a platform should offer in 3D. The
 * platform file adds a product with this id and draws it; the research
 * record with the same productId carries its sources.
 */
export const PartProposal = z.object({
  /** Product id to use on the platform. Lowercase, unique across all platforms. */
  id: slug,
  platform: PlatformIdSchema,
  /** Slot id on that platform. A new slot id is allowed where the platform has none for this kind of part. */
  slot: z.string(),
  brand: z.string(),
  name: z.string(),
  category: ProductCategoryIdSchema,
  /** What the 3D model needs to show, taken from the source: lengths in inches, round counts, colours, shape notes. */
  visual: z
    .object({
      lengthIn: z.number().positive().optional(),
      capacity: z.number().int().positive().optional(),
      color: z.string().optional(),
      note: z.string().optional(),
    })
    .default({}),
  /** Firearm families the source says it is made for, e.g. "glock.g19", "ar15". */
  madeFor: z.array(z.string()).default([]),
});
export type PartProposal = z.infer<typeof PartProposal>;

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
  "firearm-identify",
  "source-verify",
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
  /**
   * The regulatory flags the app already holds for the item itself (a
   * platform part can carry its own, with no research record). They only
   * select which stored rules apply; they are never shown as findings.
   */
  regulatory: z.array(RegulatoryTag).max(12).optional(),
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
  /**
   * What this seller's own published policy says about shipping the item to
   * the customer's state, when it has published one that is on file.
   */
  shipNote: z
    .object({
      effect: z.enum([
        "ships-to-ffl",
        "ships-direct",
        "restricted",
        "prohibited",
      ]),
      /** The seller says it does not ship the item to that state. */
      blocked: z.boolean(),
      state: z.string(),
      summary: z.string(),
      source: SourceRef,
      lastVerified: isoDate,
    })
    .optional(),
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
  /**
   * What the owner says about it: "dream" for a build they have put together
   * here but not bought, "owned" for one they have. Unset until they say.
   */
  status: z.enum(["dream", "owned"]).optional(),
});
export type SavedBuild = z.infer<typeof SavedBuild>;
