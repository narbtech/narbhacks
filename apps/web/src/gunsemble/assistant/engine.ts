/**
 * Catalog assistant: answers questions from deterministic catalog retrieval.
 *
 * Every product it lists comes from the current platform's slots (minus the
 * store's hidden products) or from catalog items; every compatibility word
 * comes from `verdictFor`, which wraps the compatibility engine. It describes
 * and lists only; applying a product is the UI's job when the customer taps it.
 */

import { getResearch, itemsFor, priceOf } from "../catalog";
import { buildPrice } from "../catalog/buildPrice";
import { partTitle } from "../catalog/title";
import {
  type CatalogItem,
  type Firearm,
  type PlatformId,
  PRODUCT_CATEGORIES,
  type ProductCategoryId,
  type ProductResearch,
  type SourceRef,
  type Verdict,
} from "../contracts";
import { FINISHES } from "../materials";
import type { Build, PlatformDef, Product, SlotDef } from "../types";

export interface AssistantContext {
  platform: PlatformDef | null;
  build: Build | null;
  firearm?: Firearm;
  savedBuilds: {
    id: string;
    name: string;
    summary: string;
    totalUsd: number;
  }[];
  hiddenProductIds: string[];
  selected?: { slotId: string; productId: string };
  verdictFor(slotId: string, product: Product): Verdict;
}

export type AssistantIntent =
  | "search"
  | "compatibility"
  | "finishes"
  | "compare"
  | "explain"
  | "budget"
  | "firearm"
  | "supplies"
  | "help";

export interface ProductHit {
  slotId: string;
  slotLabel: string;
  product: Product;
  verdict: Verdict;
}

export interface FinishHit {
  zoneId: string;
  zoneLabel: string;
  finishId: string;
  label: string;
  color: string;
}

export interface AssistantReply {
  intent: AssistantIntent;
  text: string;
  products: ProductHit[];
  items: CatalogItem[];
  finishes: FinishHit[];
  sources: SourceRef[];
  suggestions: string[];
}

/** Catalog lookups the assistant reads; tests pass fixtures. */
export interface AssistantData {
  itemsFor(firearm: Firearm | undefined, platform: PlatformId): CatalogItem[];
  research(productId: string): ProductResearch | undefined;
}

export const catalogData: AssistantData = {
  itemsFor,
  research: (id) => getResearch(id),
};

const MAX_RESULTS = 12;
const MAX_SOURCES = 8;

/* ------------------------------------------------------------------ */
/* vocabulary                                                          */
/* ------------------------------------------------------------------ */

const ALL_OPTICS: ProductCategoryId[] = [
  "optic.reddot",
  "optic.holographic",
  "optic.prism",
  "optic.lpvo",
  "optic.scope",
  "optic.pistol",
  "optic.magnifier",
];

/** Longer phrases first: a matched phrase is consumed so "red dot sights" is not also "sights". */
const CATEGORY_TERMS: { terms: string[]; categories: ProductCategoryId[] }[] = [
  {
    terms: [
      "red dot optics",
      "red dot optic",
      "red dot sights",
      "red dot sight",
      "red dots",
      "red dot",
      "reddot",
      "dot sight",
      "dot sights",
    ],
    categories: ["optic.reddot", "optic.holographic", "optic.pistol"],
  },
  { terms: ["holographic", "holo"], categories: ["optic.holographic"] },
  { terms: ["prism", "prisms"], categories: ["optic.prism"] },
  { terms: ["lpvo", "lpvos", "variable optic"], categories: ["optic.lpvo"] },
  {
    terms: ["scopes", "scope", "riflescope"],
    categories: ["optic.scope", "optic.lpvo"],
  },
  { terms: ["magnifiers", "magnifier"], categories: ["optic.magnifier"] },
  { terms: ["optics", "optic"], categories: ALL_OPTICS },
  {
    terms: ["optic mount", "mounts", "mount", "rings", "adapter plate"],
    categories: ["optic.mount"],
  },
  {
    terms: ["iron sights", "irons", "backup sights", "sights", "sight"],
    categories: ["sight.iron"],
  },
  {
    terms: ["weapon lights", "weapon light", "flashlight", "lights", "light"],
    categories: ["light.rifle", "light.pistol"],
  },
  { terms: ["lasers", "laser"], categories: ["laser"] },
  {
    terms: ["foregrips", "foregrip", "vertical grip", "hand stop", "handstop"],
    categories: ["grip.fore"],
  },
  { terms: ["grips", "grip"], categories: ["grip.rear", "grip.fore"] },
  { terms: ["stocks", "stock", "braces", "brace"], categories: ["stock"] },
  { terms: ["handguards", "handguard", "forend"], categories: ["handguard"] },
  {
    terms: ["suppressors", "suppressor", "silencer", "silencers"],
    categories: ["muzzle.suppressor"],
  },
  {
    terms: [
      "muzzle devices",
      "muzzle device",
      "brakes",
      "brake",
      "compensator",
      "flash hider",
    ],
    categories: ["muzzle.device"],
  },
  { terms: ["muzzle"], categories: ["muzzle.device", "muzzle.suppressor"] },
  { terms: ["barrels", "barrel"], categories: ["barrel"] },
  { terms: ["magazines", "magazine", "mags", "mag"], categories: ["magazine"] },
  { terms: ["triggers", "trigger"], categories: ["trigger"] },
  { terms: ["bipods", "bipod"], categories: ["bipod"] },
  { terms: ["slings", "sling"], categories: ["sling"] },
  { terms: ["springs", "spring"], categories: ["spring"] },
  {
    terms: ["ammunition", "ammo", "cartridges", "rounds"],
    categories: ["ammunition"],
  },
  {
    terms: ["shell carrier", "side saddle", "sidesaddle"],
    categories: ["shell.carrier"],
  },
];

/** Categories sold as catalog items rather than drawn on the model. */
const SUPPLY_CATEGORIES = new Set<ProductCategoryId>([
  "ammunition",
  "spring",
  "sling",
  "shell.carrier",
  "magazine.accessory",
]);

const DESCRIPTORS: Record<string, string[]> = {
  compact: ["compact", "micro", "mini", "subcompact"],
  lightweight: ["lightweight", "light weight"],
  magnified: ["magnified", "magnification", "magnifier"],
  folding: ["folding", "folder"],
  adjustable: ["adjustable"],
  threaded: ["threaded"],
  enclosed: ["enclosed"],
};

/* ------------------------------------------------------------------ */
/* parsing                                                             */
/* ------------------------------------------------------------------ */

function normalise(q: string): string {
  return ` ${q
    .toLowerCase()
    .replace(/[-_/]/g, " ")
    .replace(/[^a-z0-9$.,' ]/g, " ")
    .replace(/\s+/g, " ")
    .trim()} `;
}

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const wordRe = (w: string) =>
  new RegExp(`(^|[^a-z0-9])${escapeRe(w)}(?=$|[^a-z0-9])`);
const has = (q: string, w: string) => wordRe(w).test(q);

interface Parsed {
  q: string;
  categories: ProductCategoryId[];
  categoryWords: string[];
  descriptors: string[];
  brands: string[];
  maxPrice?: number;
}

function parseCategories(q: string) {
  let rest = q;
  const sets: ProductCategoryId[][] = [];
  const words: string[] = [];
  for (const { terms, categories } of CATEGORY_TERMS) {
    const hit = terms.find((t) => has(rest, t));
    if (!hit) continue;
    sets.push(categories);
    words.push(hit);
    rest = rest.replace(new RegExp(wordRe(hit).source, "g"), "$1 ");
  }
  // "optics" alongside "red dot" adds nothing: keep the narrower set
  const kept = sets.filter(
    (s) =>
      !sets.some(
        (o) => o !== s && o.length < s.length && o.every((c) => s.includes(c))
      )
  );
  return { categories: [...new Set(kept.flat())], words };
}

function parsePrice(q: string): number | undefined {
  const m =
    q.match(
      /(?:under|below|less than|cheaper than|up to|at most|max(?:imum)?|within|budget(?: is| of)?)\s+(?:my budget of\s+|a budget of\s+)?\$?\s*([\d,]+(?:\.\d+)?)/
    ) ?? q.match(/\$\s*([\d,]+(?:\.\d+)?)\s+or (?:less|under)/);
  if (!m?.[1]) return undefined;
  const n = Number(m[1].replace(/,/g, ""));
  return Number.isFinite(n) && n > 0 ? n : undefined;
}

function parse(
  question: string,
  ctx: AssistantContext,
  data: AssistantData
): Parsed {
  const q = normalise(question);
  const { categories, words } = parseCategories(q);
  const descriptors = Object.keys(DESCRIPTORS).filter((d) =>
    (DESCRIPTORS[d] ?? []).some((w) => has(q, w))
  );
  const brandPool = new Set<string>();
  for (const s of ctx.platform?.slots ?? [])
    for (const p of s.options) brandPool.add(p.brand);
  for (const i of supplyItems(ctx, data)) brandPool.add(i.brand);
  const brands = [...brandPool].filter((b) => has(q, b.toLowerCase()));
  return {
    q,
    categories,
    categoryWords: words,
    descriptors,
    brands,
    maxPrice: parsePrice(q),
  };
}

/* ------------------------------------------------------------------ */
/* retrieval                                                           */
/* ------------------------------------------------------------------ */

const STATE_ORDER: Record<Verdict["state"], number> = {
  CONFIRMED: 0,
  UNVERIFIED: 1,
  INCOMPATIBLE: 2,
};

const categoryOf = (slot: SlotDef, p: Product) => p.category ?? slot.category;

function productText(p: Product): string {
  return normalise(
    [
      p.brand,
      p.name,
      p.blurb,
      ...(p.tags ?? []),
      ...(p.specs ?? []).flat(),
    ].join(" ")
  );
}

interface Filter {
  categories?: ProductCategoryId[];
  brands?: string[];
  descriptors?: string[];
  maxPrice?: number;
  slotId?: string;
}

function hits(ctx: AssistantContext, f: Filter = {}): ProductHit[] {
  const hidden = new Set(ctx.hiddenProductIds);
  const out: ProductHit[] = [];
  for (const slot of ctx.platform?.slots ?? []) {
    if (f.slotId && slot.id !== f.slotId) continue;
    for (const p of slot.options) {
      if (hidden.has(p.id)) continue;
      if (f.categories?.length) {
        const c = categoryOf(slot, p);
        if (!c || !f.categories.includes(c)) continue;
      }
      if (f.brands?.length && !f.brands.includes(p.brand)) continue;
      if (f.maxPrice !== undefined && priceOf(p).amount > f.maxPrice) continue;
      if (f.descriptors?.length) {
        const text = productText(p);
        const ok = f.descriptors.every((d) =>
          (DESCRIPTORS[d] ?? [d]).some((w) => has(text, w))
        );
        if (!ok) continue;
      }
      out.push({
        slotId: slot.id,
        slotLabel: slot.label,
        product: p,
        verdict: ctx.verdictFor(slot.id, p),
      });
    }
  }
  return out.sort(
    (a, b) =>
      STATE_ORDER[a.verdict.state] - STATE_ORDER[b.verdict.state] ||
      priceOf(a.product).amount - priceOf(b.product).amount
  );
}

function supplyItems(
  ctx: AssistantContext,
  data: AssistantData
): CatalogItem[] {
  const platformId = ctx.platform?.id ?? ctx.firearm?.platform;
  if (!platformId) return [];
  const hidden = new Set(ctx.hiddenProductIds);
  return data
    .itemsFor(ctx.firearm, platformId)
    .filter((i) => !hidden.has(i.id));
}

function dedupeSources(list: (SourceRef | undefined)[]): SourceRef[] {
  const seen = new Set<string>();
  const out: SourceRef[] = [];
  for (const s of list) {
    if (s && !seen.has(s.url)) {
      seen.add(s.url);
      out.push(s);
    }
  }
  return out.slice(0, MAX_SOURCES);
}

function sourcesFor(
  list: ProductHit[],
  data: AssistantData,
  items: CatalogItem[] = []
): SourceRef[] {
  return dedupeSources([
    ...list.flatMap((h) => data.research(h.product.id)?.sources ?? []),
    ...items.flatMap((i) => i.sources),
  ]);
}

/* ------------------------------------------------------------------ */
/* wording                                                             */
/* ------------------------------------------------------------------ */

const usd = (n: number) =>
  `$${n.toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: n % 1 ? 2 : 0 })}`;

const plural = (n: number, one: string, many = `${one}s`) =>
  `${n} ${n === 1 ? one : many}`;

function tally(list: ProductHit[]): string {
  const n = (s: Verdict["state"]) =>
    list.filter((h) => h.verdict.state === s).length;
  const parts = [
    n("CONFIRMED") && `${n("CONFIRMED")} documented to fit`,
    n("UNVERIFIED") && `${n("UNVERIFIED")} not verified`,
    n("INCOMPATIBLE") && `${n("INCOMPATIBLE")} documented not to fit`,
  ].filter(Boolean);
  return parts.length ? ` (${parts.join(", ")})` : "";
}

function describeCategories(p: Parsed): string {
  if (p.categories.length === 1 && p.categories[0]) {
    return PRODUCT_CATEGORIES[p.categories[0]].toLowerCase();
  }
  return p.categoryWords[0] ?? "options";
}

const platformName = (ctx: AssistantContext) =>
  ctx.firearm
    ? `${ctx.firearm.brand} ${ctx.firearm.model}`
    : (ctx.platform?.name ?? "this build");

const PRICE_NOTE =
  "Prices are approximate; the retailer's price is the one that counts.";

function reply(
  intent: AssistantIntent,
  text: string,
  extra: Partial<AssistantReply> = {}
): AssistantReply {
  return {
    intent,
    text,
    products: [],
    items: [],
    finishes: [],
    sources: [],
    suggestions: [],
    ...extra,
  };
}

const NO_PLATFORM = reply(
  "help",
  "Pick a firearm or platform first, then ask about its accessories, finishes or fit.",
  {
    suggestions: [
      "Show me compact red-dot optics",
      "Which accessories are under $300?",
    ],
  }
);

/* ------------------------------------------------------------------ */
/* intents                                                             */
/* ------------------------------------------------------------------ */

function findNamedProducts(ctx: AssistantContext, q: string): ProductHit[] {
  return hits(ctx).filter((h) => {
    const name = normalise(h.product.name).trim();
    return name.length > 2 && q.includes(` ${name} `);
  });
}

function explain(
  ctx: AssistantContext,
  p: Parsed,
  data: AssistantData
): AssistantReply {
  let target = findNamedProducts(ctx, p.q)[0];
  if (!target && ctx.selected && ctx.platform) {
    const slot = ctx.platform.slots.find((s) => s.id === ctx.selected?.slotId);
    const product = slot?.options.find((o) => o.id === ctx.selected?.productId);
    if (slot && product) {
      target = {
        slotId: slot.id,
        slotLabel: slot.label,
        product,
        verdict: ctx.verdictFor(slot.id, product),
      };
    }
  }
  if (!target) {
    return reply(
      "explain",
      "Each part carries one of three labels. Documented fit: a manufacturer source on file supports this combination. Does not fit: a source, or this build's own dimensions, rules it out. Not verified: nothing on file confirms it either way; that is a gap in documentation, not a finding that it does not fit. Select a part to see the reasons behind its label.",
      {
        suggestions: [
          "Which of these accessories is documented as compatible?",
        ],
      }
    );
  }
  const { product, verdict } = target;
  const reasons = verdict.reasons.map((r) => r.text).join(" ");
  const tail =
    verdict.state === "UNVERIFIED"
      ? " Not verified means no source on file confirms the fit; it is not a finding that it does not fit. The manufacturer or retailer can confirm."
      : "";
  return reply(
    "explain",
    `${partTitle(product)} (${target.slotLabel}): ${verdict.headline}. ${reasons}${tail}`
      .replace(/\s+/g, " ")
      .trim(),
    {
      products: [target],
      sources: dedupeSources([
        ...verdict.evidence,
        ...(data.research(product.id)?.sources ?? []),
      ]),
      suggestions: ["Which of these accessories is documented as compatible?"],
    }
  );
}

function compatibility(
  ctx: AssistantContext,
  p: Parsed,
  data: AssistantData
): AssistantReply {
  const scoped =
    / these | this slot /.test(p.q) && ctx.selected
      ? ctx.selected.slotId
      : undefined;
  const all = hits(ctx, {
    categories: p.categories,
    brands: p.brands,
    maxPrice: p.maxPrice,
    slotId: scoped,
  });
  const confirmed = all.filter((h) => h.verdict.state === "CONFIRMED");
  if (confirmed.length === 0) {
    return reply(
      "compatibility",
      `None of the ${plural(all.length, "option")} here has a documented fit on file for the ${platformName(ctx)} yet. That reflects missing documentation, not a finding that they do not fit.`,
      { suggestions: ["Why is this attachment marked unverified?"] }
    );
  }
  const shown = confirmed.slice(0, MAX_RESULTS);
  return reply(
    "compatibility",
    `${plural(confirmed.length, "option")} ${confirmed.length === 1 ? "has" : "have"} a documented fit on the ${platformName(ctx)}; ${all.length - confirmed.length} more ${all.length - confirmed.length === 1 ? "is" : "are"} not verified or documented not to fit.`,
    {
      products: shown,
      sources: dedupeSources([
        ...shown.flatMap((h) => h.verdict.evidence),
        ...sourcesFor(shown, data),
      ]),
      suggestions: [
        "Why is this attachment marked unverified?",
        "Which accessories are under $300?",
      ],
    }
  );
}

function finishes(ctx: AssistantContext, { q }: Parsed): AssistantReply {
  if (!ctx.platform) return NO_PLATFORM;
  const named = Object.values(FINISHES).filter((f) => {
    const words = [
      f.id,
      f.label.toLowerCase(),
      ...f.label
        .toLowerCase()
        .split(" ")
        .filter((w) => w.length > 3),
    ];
    return words.some((w) => has(q, w));
  });
  const wanted = new Set(named.map((f) => f.id));
  const list: FinishHit[] = [];
  for (const zone of ctx.platform.finishZones) {
    for (const id of zone.options) {
      const f = FINISHES[id];
      if (!f || (wanted.size && !wanted.has(id))) continue;
      list.push({
        zoneId: zone.id,
        zoneLabel: zone.label,
        finishId: id,
        label: f.label,
        color: f.color,
      });
    }
  }
  if (list.length === 0) {
    return reply(
      "finishes",
      `No ${named.map((f) => f.label).join(" or ")} finish is offered on the ${ctx.platform.name}.`,
      { suggestions: ["Show me the available finishes"] }
    );
  }
  const byZone = ctx.platform.finishZones
    .map((z) => {
      const labels = list.filter((h) => h.zoneId === z.id).map((h) => h.label);
      return labels.length ? `${z.label}: ${labels.join(", ")}` : "";
    })
    .filter(Boolean)
    .join("; ");
  const lead = wanted.size
    ? `${named.map((f) => f.label).join(" and ")} finishes`
    : "Finishes";
  return reply(
    "finishes",
    `${lead} available on the ${ctx.platform.name}: ${byZone}. Finishes preview colour on the illustrative model; they are not a coating specification.`,
    { finishes: list, suggestions: ["Show me the available black finishes"] }
  );
}

function buildTotal(ctx: AssistantContext): number | undefined {
  if (!ctx.platform || !ctx.build) return undefined;
  return buildPrice(ctx.platform, ctx.build).total;
}

function compare(
  ctx: AssistantContext,
  p: Parsed,
  data: AssistantData
): AssistantReply {
  const named = findNamedProducts(ctx, p.q);
  if (named.length >= 2) {
    const [a, b] = named as [ProductHit, ProductHit];
    const pa = priceOf(a.product).amount;
    const pb = priceOf(b.product).amount;
    const diff = Math.abs(pa - pb);
    const cheaper = pa <= pb ? a : b;
    const line = (h: ProductHit) =>
      `${partTitle(h.product)}: about ${usd(priceOf(h.product).amount)},${h.verdict.headline.toLowerCase()}. ${h.product.blurb}`;
    return reply(
      "compare",
      `${line(a)} ${line(b)} The ${cheaper.product.name} is about ${usd(diff)} less. ${PRICE_NOTE}`,
      { products: [a, b], sources: sourcesFor([a, b], data) }
    );
  }
  const builds = [...ctx.savedBuilds];
  const total = buildTotal(ctx);
  if (builds.length < 2 && total !== undefined) {
    builds.unshift({
      id: "current",
      name: "Current build",
      summary: "the configuration on screen",
      totalUsd: total,
    });
  }
  const mentioned = builds.filter((s) =>
    p.q.includes(` ${normalise(s.name).trim()} `)
  );
  const pair = (mentioned.length >= 2 ? mentioned : builds).slice(0, 2);
  if (pair.length < 2) {
    return reply(
      "compare",
      "Save at least two configurations (or save one and keep building) and I can compare them side by side.",
      { suggestions: ["Which accessories are under $300?"] }
    );
  }
  const [a, b] = pair as [(typeof builds)[number], (typeof builds)[number]];
  const diff = Math.abs(a.totalUsd - b.totalUsd);
  const more = a.totalUsd >= b.totalUsd ? a : b;
  return reply(
    "compare",
    `"${a.name}" totals about ${usd(a.totalUsd)}: ${a.summary}. "${b.name}" totals about ${usd(b.totalUsd)}: ${b.summary}. ${diff === 0 ? "They cost about the same." : `"${more.name}" is about ${usd(diff)} more.`} ${PRICE_NOTE}`,
    { suggestions: ["Which of these accessories is documented as compatible?"] }
  );
}

function budget(
  ctx: AssistantContext,
  p: Parsed,
  data: AssistantData
): AssistantReply {
  const max = p.maxPrice as number;
  const found = hits(ctx, {
    categories: p.categories,
    brands: p.brands,
    maxPrice: max,
  });
  const items = supplyItems(ctx, data).filter(
    (i) =>
      i.msrpUsd !== undefined &&
      i.msrpUsd <= max &&
      (!p.categories.length || p.categories.includes(i.category))
  );
  const shown = found.slice(0, MAX_RESULTS);
  const total = buildTotal(ctx);
  const what = p.categories.length
    ? describeCategories(p)
    : "accessories and parts";
  const buildLine =
    total !== undefined
      ? ` Your current build totals about ${usd(total)}.`
      : "";
  return reply(
    "budget",
    found.length + items.length === 0
      ? `Nothing in ${what} for the ${platformName(ctx)} is listed at or under ${usd(max)}.${buildLine}`
      : `${plural(found.length + items.length, "item")} in ${what} at or under ${usd(max)}${tally(found)}.${buildLine} ${PRICE_NOTE}`,
    {
      products: shown,
      items,
      sources: sourcesFor(shown, data, items),
      suggestions: ["Which of these accessories is documented as compatible?"],
    }
  );
}

function firearm(
  ctx: AssistantContext,
  p: Parsed,
  data: AssistantData
): AssistantReply {
  const f = ctx.firearm;
  if (!f) {
    return reply(
      "firearm",
      `No catalog firearm is selected; you are looking at the illustrative ${ctx.platform?.name ?? "platform"}, which stands in for a family of firearms. Pick a model to see its documented specifications.`,
      { suggestions: ["Show me compact red-dot optics"] }
    );
  }
  const facts = [
    `chambered in ${f.caliber}`,
    f.action.toLowerCase(),
    f.capacity && `capacity ${f.capacity}`,
    f.barrelLengthIn && `${f.barrelLengthIn} in barrel`,
    f.weightOz && `${f.weightOz} oz`,
    f.msrpUsd && `MSRP ${usd(f.msrpUsd)}`,
  ].filter(Boolean);
  const spec = f.specs.find((s) => has(p.q, s.label.toLowerCase()));
  const specLine = spec ? ` ${spec.label}: ${spec.value}.` : "";
  const items =
    has(p.q, "ammo") || has(p.q, "ammunition") ? supplyItems(ctx, data) : [];
  return reply(
    "firearm",
    `${f.brand} ${f.model}: ${f.summary} As listed by the manufacturer: ${facts.join(", ")}.${specLine} Last verified ${f.lastVerified}.`,
    {
      items,
      sources: dedupeSources([...f.sources, spec?.source]),
      suggestions: [
        "What ammunition matches this firearm?",
        "Which of these accessories is documented as compatible?",
      ],
    }
  );
}

function supplies(
  ctx: AssistantContext,
  p: Parsed,
  data: AssistantData
): AssistantReply {
  const all = supplyItems(ctx, data).filter(
    (i) => !p.categories.length || p.categories.includes(i.category)
  );
  const items = p.brands.length
    ? all.filter((i) => p.brands.includes(i.brand))
    : all;
  const drawn = hits(ctx, { categories: p.categories, brands: p.brands }).slice(
    0,
    MAX_RESULTS
  );
  const what = describeCategories(p);
  if (p.categories.includes("ammunition") && !ctx.firearm) {
    return reply(
      "supplies",
      "Pick a specific firearm so ammunition can be matched to the cartridge its maker lists.",
      { products: drawn, suggestions: ["Tell me about this firearm"] }
    );
  }
  const text =
    items.length + drawn.length === 0
      ? `No ${what} documented for the ${platformName(ctx)} are on file yet.`
      : `${plural(items.length + drawn.length, "match", "matches")} in ${what} for the ${platformName(ctx)}${p.categories.includes("ammunition") ? `, matched to ${ctx.firearm?.caliber}` : ""}.`;
  return reply("supplies", text, {
    products: drawn,
    items,
    sources: sourcesFor(drawn, data, items),
    suggestions: ["Which accessories are under $300?"],
  });
}

function search(
  ctx: AssistantContext,
  p: Parsed,
  data: AssistantData
): AssistantReply {
  const base: Filter = { categories: p.categories, brands: p.brands };
  let found = hits(ctx, { ...base, descriptors: p.descriptors });
  let note = "";
  if (found.length === 0 && p.descriptors.length) {
    found = hits(ctx, base);
    if (found.length)
      note = ` None is described as ${p.descriptors.join(" or ")}, so here are all of them.`;
  }
  const items = supplyItems(ctx, data).filter(
    (i) =>
      (!p.categories.length || p.categories.includes(i.category)) &&
      (!p.brands.length || p.brands.includes(i.brand)) &&
      (p.categories.length > 0 || p.brands.length > 0)
  );
  const shown = found.slice(0, MAX_RESULTS);
  const what = describeCategories(p);
  const from = p.brands.length ? ` from ${p.brands.join(" or ")}` : "";
  const desc =
    p.descriptors.length && !note ? `${p.descriptors.join(", ")} ` : "";
  const text =
    found.length + items.length === 0
      ? `No ${desc}${what}${from} are offered for the ${platformName(ctx)} in this store.`
      : `${plural(found.length + items.length, "match", "matches")}: ${desc}${what}${from} for the ${platformName(ctx)}${tally(found)}.${note}${found.length > MAX_RESULTS ? ` Showing the first ${MAX_RESULTS}.` : ""}`;
  return reply("search", text, {
    products: shown,
    items,
    sources: sourcesFor(shown, data, items),
    suggestions: [
      "Which of these accessories is documented as compatible?",
      "Which accessories are under $300?",
      "Why is this attachment marked unverified?",
    ],
  });
}

function help(ctx: AssistantContext, unknown: boolean): AssistantReply {
  const lead = unknown
    ? "I can only answer from this store's catalog, and I did not find a match for that."
    : "I answer from this store's catalog.";
  return reply(
    "help",
    `${lead} Ask me to find parts by type or brand, filter by price, explain a fit label, show finishes, compare saved builds, or describe the selected firearm.${ctx.platform ? "" : " Pick a firearm or platform to start."}`,
    {
      suggestions: [
        "Show me compact red-dot optics",
        "Which of these accessories is documented as compatible?",
        "Show me the available black finishes",
        "Which accessories are under $300?",
        "Compare these two configurations",
      ],
    }
  );
}

/* ------------------------------------------------------------------ */
/* entry point                                                         */
/* ------------------------------------------------------------------ */

const RE = {
  help: /^\s*(help|hi|hello|hey|what can you (do|help with)|how do (i|you) use this)\b/,
  compare: /\b(compare|comparison|versus|vs)\b|difference between/,
  finishes: /\b(finish|finishes|colou?rs?|cerakote|anodi[sz]ed|coating)\b/,
  explain:
    /\b(why|unverified|explain|reason|reasons)\b|what does .+ mean|marked/,
  compatibility:
    /\b(compatib\w*|fit|fits|fitment|documented|confirmed|verified|works? with)\b/,
  firearm:
    /\b(this|my|the) (gun|firearm|rifle|pistol|shotgun|revolver|carbine|model)\b|\b(caliber|calibre|chambered|chambering|capacity|barrel length|weigh|weight|msrp)\b|tell me about/,
};

/** Answer a question from the catalog. Pure: never changes the build. */
export function ask(
  question: string,
  ctx: AssistantContext,
  data: AssistantData = catalogData
): AssistantReply {
  const p = parse(question, ctx, data);
  const q = p.q;
  if (!q.trim() || RE.help.test(q)) return help(ctx, false);

  const supplyOnly =
    p.categories.length > 0 &&
    p.categories.every((c) => SUPPLY_CATEGORIES.has(c));
  const needsPlatform = !supplyOnly && !RE.firearm.test(q);
  if (!ctx.platform && needsPlatform && !ctx.firearm) return NO_PLATFORM;

  if (RE.compare.test(q)) return compare(ctx, p, data);
  if (RE.finishes.test(q)) return finishes(ctx, p);
  if (RE.explain.test(q)) return explain(ctx, p, data);
  if (RE.compatibility.test(q)) return compatibility(ctx, p, data);
  if (p.maxPrice !== undefined) return budget(ctx, p, data);
  if (supplyOnly) return supplies(ctx, p, data);
  if (RE.firearm.test(q) && !p.categories.length && !p.brands.length)
    return firearm(ctx, p, data);
  if (p.categories.length || p.brands.length || p.descriptors.length)
    return search(ctx, p, data);
  return help(ctx, true);
}
