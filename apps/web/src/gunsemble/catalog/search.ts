/**
 * Catalog search: one box that finds firearms, model lines, makers, parts and
 * supplies. Deterministic and local; no model is involved.
 *
 * The signatures in this file are a contract with the interface. Change the
 * ranking freely; do not change the exported shapes without the lead.
 *
 * How a query is read:
 *  1. Text is normalised (case, punctuation, "&", units) and cut into tokens
 *     that never mix letters and digits, so "P-320", "p 320" and "p320" are
 *     the same two tokens. Units stay whole: 9mm, 12ga, 16in, 5.56x45.
 *  2. Each token (or short phrase) becomes a group of alternatives from the
 *     alias tables below. A record must satisfy every group.
 *  3. Records are ranked by tier (exact model or line, then prefix, then
 *     contiguous, then all words in the name, then anywhere), then by which
 *     fields matched, then researched over listed, then shorter titles.
 */

import type { CatalogItem, Firearm, PlatformId } from "../contracts";
import { FIREARM_TAXONOMY, PRODUCT_CATEGORIES } from "../contracts";
import { loadAllPlatforms } from "../platforms";
import type { Product } from "../types";
import { catalogItems, firearms } from "./index";
import { partTitle } from "./title";

export type SearchKind = "firearm" | "family" | "maker" | "part" | "supply";

export interface SearchHit {
  kind: SearchKind;
  /** Firearm id, `brand|family`, brand name, product id or catalog item id. */
  id: string;
  title: string;
  subtitle: string;
  /** Higher is better. Hits come back sorted. */
  score: number;
  brand?: string;
  /** kind "firearm": the record. kind "family": its first (best) variant. */
  firearm?: Firearm;
  /** kind "family" or "maker": how many firearms it covers. */
  count?: number;
  /** kind "part": the product and where it fits. */
  product?: Product;
  platform?: PlatformId;
  slot?: string;
  /** kind "part": every platform that offers the product, first one first. */
  platforms?: PlatformId[];
  /** kind "firearm": whether the record is researched or only listed. */
  status?: Firearm["status"];
  /** kind "supply": the catalog item. */
  item?: CatalogItem;
}

export interface SearchOptions {
  /** Most hits to return in total. Default 24. */
  limit?: number;
  kinds?: SearchKind[];
  /** Ids a retailer has hidden. */
  hiddenFirearms?: readonly string[];
  hiddenProducts?: readonly string[];
}

/** The model line a firearm belongs to, falling back to the model name. */
export function familyOf(f: Firearm): string {
  return f.family ?? `${f.brand} ${f.model}`;
}

const TYPE_LABEL = new Map<string, string>(
  FIREARM_TAXONOMY.flatMap((c) => c.types.map((t) => [t.id, t.label] as const))
);
export const typeLabel = (f: Firearm) => TYPE_LABEL.get(f.type) ?? f.type;
const CLASS_LABEL = new Map<string, string>(
  FIREARM_TAXONOMY.flatMap((c) => c.types.map((t) => [t.id, c.label] as const))
);

/* -------------------------------------------------------------------------- */
/* Aliases. Keys and values are plain text; both go through the tokenizer.     */
/* A value is an alternative reading of the key; the typed text always stays   */
/* one of the readings. Add a row to teach the search a new nickname.          */
/* -------------------------------------------------------------------------- */

export type AliasTable = Readonly<Record<string, readonly string[]>>;

/** Maker nicknames and abbreviations, mapped to the brand names in the data. */
export const MAKER_ALIASES: AliasTable = {
  hk: ["heckler koch"],
  "heckler and koch": ["hk"],
  heckler: ["heckler koch"],
  sw: ["smith wesson"],
  smith: ["smith wesson"],
  "smith and wesson": ["sw"],
  sig: ["sig sauer"],
  sigsauer: ["sig sauer"],
  "sig sauer": ["sig"],
  dd: ["daniel defense"],
  daniel: ["daniel defense"],
  psa: ["palmetto state armory"],
  palmetto: ["palmetto state armory"],
  "palmetto state armory": ["psa"],
  bcm: ["bravo company"],
  "bravo company": ["bcm"],
  "bravo company manufacturing": ["bcm"],
  fn: ["fn herstal"],
  fnh: ["fn"],
  "fn herstal": ["fn"],
  cz: ["cz usa", "ceska zbrojovka"],
  "cz usa": ["cz"],
  "ceska zbrojovka": ["cz"],
  springfield: ["springfield armory"],
  "springfield armory": ["springfield"],
  ruger: ["sturm ruger"],
  "sturm ruger": ["ruger"],
  iwi: ["israel weapon industries"],
  "israel weapon industries": ["iwi"],
  keltec: ["kel tec"],
  "kel tec": ["keltec"],
  dw: ["dan wesson"],
  ria: ["rock island armory"],
  "rock island": ["rock island armory"],
  mri: ["magnum research"],
  kusa: ["kalashnikov usa"],
  kalashnikov: ["kalashnikov usa"],
  savage: ["savage arms"],
  steyr: ["steyr arms"],
  zastava: ["zastava arms"],
  century: ["century arms"],
  christensen: ["christensen arms"],
  aero: ["aero precision"],
  rem: ["remington"],
  mossy: ["mossberg"],
  nighthawk: ["nighthawk custom"],
  wilson: ["wilson combat"],
  rra: ["rock river arms"],
  "rock river": ["rock river arms"],
  naa: ["north american arms"],
};

/** Cartridge spellings, mapped to the way the data writes the cartridge. */
export const CARTRIDGE_ALIASES: AliasTable = {
  "9x19": ["9mm", "9mm luger"],
  "9mm para": ["9mm luger"],
  "9mm parabellum": ["9mm luger"],
  "9mm luger": ["9mm"],
  "9 para": ["9mm luger"],
  "556": ["5.56x45"],
  "5.56": ["5.56x45"],
  "5.56 nato": ["5.56x45 nato"],
  "5.56x45": ["5.56"],
  "223": ["223 remington"],
  "308": ["308 winchester", "7.62x51"],
  "7.62x51": ["308", "7.62x51 nato"],
  "762x51": ["7.62x51"],
  "7.62": ["7.62x39", "7.62x51"],
  "762": ["7.62x39", "7.62x51"],
  "7.62x39": ["7.62x39"],
  "762x39": ["7.62x39"],
  "300 blk": ["300 blackout"],
  "300blk": ["300 blackout"],
  "300 aac": ["300 blackout"],
  "300 aac blackout": ["300 blackout"],
  "300 wm": ["300 winchester magnum"],
  "300 win mag": ["300 winchester magnum"],
  "12 gauge": ["12ga"],
  "20 gauge": ["20ga"],
  "410 bore": ["410"],
  "22 lr": ["22 long rifle"],
  "22lr": ["22 lr"],
  "22 long rifle": ["22 lr"],
  "22 wmr": ["22 magnum"],
  "22 mag": ["22 wmr"],
  "45 acp": ["45 auto"],
  "45 auto": ["45 acp"],
  "45acp": ["45 acp"],
  "40 sw": ["40"],
  "40 cal": ["40"],
  "10 mm": ["10mm"],
  "380 auto": ["380 acp"],
  "380 acp": ["380"],
  "357 mag": ["357 magnum"],
  "357 magnum": ["357"],
  "44 mag": ["44 magnum"],
  "44 magnum": ["44"],
  "45 colt": ["45 long colt"],
  "45 lc": ["45 colt"],
  "45 70": ["45 70 government"],
  "6.5 creedmoor": ["6.5 cm"],
  "6.5 cm": ["6.5 creedmoor"],
  "6.5cm": ["6.5 creedmoor"],
  "65cm": ["6.5 creedmoor"],
  "6.5 prc": ["6.5 prc"],
  "5.7": ["5.7x28"],
  "5.7x28": ["5.7"],
  "30 30": ["30 30 winchester"],
  "50 bmg": ["50 browning"],
  "38 spl": ["38 special"],
  "9 mm": ["9mm"],
};

/** Type and action words, mapped to the taxonomy and action wording. */
export const TYPE_ALIASES: AliasTable = {
  wheelgun: ["revolver"],
  scattergun: ["shotgun"],
  autoloader: ["semi automatic"],
  "semi auto": ["semi automatic"],
  semiauto: ["semi automatic"],
  semi: ["semi automatic"],
  auto: ["automatic"],
  "bolt gun": ["bolt action"],
  bolt: ["bolt action"],
  "lever gun": ["lever action"],
  lever: ["lever action"],
  "pump gun": ["pump action"],
  pump: ["pump action"],
  "black rifle": ["ar 15"],
  msr: ["ar 15"],
  "modern sporting rifle": ["ar 15"],
  ar: ["ar 15"],
  pcc: ["pistol caliber carbine"],
  ou: ["over under"],
  "o u": ["over under"],
  sxs: ["side by side"],
  "single action": ["single action"],
  sbr: ["short barreled rifle"],
};

/** Model-number spellings that are not just spacing: "10 22", "g19x". */
export const MODEL_ALIASES: AliasTable = {
  "10 22": ["1022"],
  "10 22 carbine": ["1022 carbine"],
};

/** Pattern shorthands, tried on up to three tokens of the query. */
export const MODEL_SHORTHANDS: readonly {
  /** Matched against the joined tokens, e.g. "g 19 x". */
  pattern: RegExp;
  /** Replacement text; $1 style groups allowed. */
  to: string;
}[] = [{ pattern: /^g (\d{2})( x)?$/, to: "glock $1$2" }];

/** Every alias row, merged. Extend the tables above, not this constant. */
export const SEARCH_ALIASES: AliasTable = {
  ...TYPE_ALIASES,
  ...CARTRIDGE_ALIASES,
  ...MODEL_ALIASES,
  ...MAKER_ALIASES,
};

/* -------------------------------------------------------------------------- */
/* Tokenizer                                                                   */
/* -------------------------------------------------------------------------- */

const STOP_WORDS = new Set(["and"]);

/**
 * Cut text into search tokens: lower case, "&" folded, units glued
 * ("16 inch" -> "16in", "12 gauge" -> "12ga", "9 mm" -> "9mm",
 * "5.56 x 45" -> "5.56x45"), "10/22" -> "1022", letters and digits split
 * ("p320" -> "p", "320"), "gen5" -> "gen", "5".
 */
export function searchTokens(input: string): string[] {
  let s = input.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase();
  s = s.replace(/(\d+(?:\.\d+)?)\s*(?:["”″]|'')/g, "$1in ");
  s = s.replace(/['’`]/g, "");
  s = s.replace(/&/g, " and ");
  s = s.replace(/\b([a-z])\s+and\s+([a-z])(?![a-z])/g, "$1$2");
  s = s.replace(/(\d)\/(\d)/g, "$1$2");
  s = s.replace(
    /(\d+(?:\.\d+)?)(?:x|\s+x\s+)(\d+(?:\.\d+)?)(?:\s*mm\b)?/g,
    "$1x$2"
  );
  s = s.replace(/(\d+(?:\.\d+)?)[\s-]*(?:inches|inch|in)\b/g, "$1in");
  s = s.replace(/(\d+)[\s-]*(?:gauge|gage|ga)\b/g, "$1ga");
  s = s.replace(/(\d+(?:\.\d+)?)[\s-]*mm\b/g, "$1mm");
  s = s.replace(/\./g, (_m, at: number, whole: string) =>
    /\d/.test(whole[at - 1] ?? "") && /\d/.test(whole[at + 1] ?? "") ? "." : " "
  );
  const raw =
    s.match(
      /\d+(?:\.\d+)?x\d+(?:\.\d+)?|\d+(?:\.\d+)?(?:mm|ga|in)(?![a-z])|\d+(?:\.\d+)?|[a-z]+/g
    ) ?? [];
  return raw
    .map((t) => t.replace(/^(\d+)\.0$/, "$1"))
    .filter((t) => !STOP_WORDS.has(t));
}

/* -------------------------------------------------------------------------- */
/* Query model                                                                 */
/* -------------------------------------------------------------------------- */

interface Alt {
  tokens: string[];
  /** 1 for what was typed, less for aliases and typo repairs. */
  weight: number;
  fuzzy?: boolean;
}
interface Group {
  alts: Alt[];
}
interface Query {
  groups: Group[];
  /** Whole-query token sequences used for tiering (no typo repairs). */
  forms: string[][];
  raw: string[];
}

const ALIAS_MAP = new Map<string, string[][]>();
function aliasMap(): Map<string, string[][]> {
  if (ALIAS_MAP.size === 0)
    for (const [k, v] of Object.entries(SEARCH_ALIASES))
      ALIAS_MAP.set(searchTokens(k).join(" "), v.map(searchTokens));
  return ALIAS_MAP;
}

function within1(a: string, b: string): boolean {
  if (a === b) return true;
  const la = a.length;
  const lb = b.length;
  if (Math.abs(la - lb) > 1) return false;
  if (la === lb) {
    let i = 0;
    while (i < la && a[i] === b[i]) i++;
    if (a.slice(i + 1) === b.slice(i + 1)) return true;
    return (
      a[i] === b[i + 1] &&
      a[i + 1] === b[i] &&
      a.slice(i + 2) === b.slice(i + 2)
    );
  }
  const [s, l] = la < lb ? [a, b] : [b, a];
  let i = 0;
  while (i < s.length && s[i] === l[i]) i++;
  return s.slice(i) === l.slice(i + 1);
}

const isWord = (t: string) => /^[a-z]+$/.test(t);

interface Vocab {
  set: Set<string>;
  list: string[];
}

function buildQuery(text: string, vocab: Vocab): Query {
  const raw = searchTokens(text);
  const aliases = aliasMap();
  const groups: Group[] = [];
  let i = 0;
  while (i < raw.length) {
    let took = 0;
    for (let len = Math.min(3, raw.length - i); len >= 1 && !took; len--) {
      const span = raw.slice(i, i + len);
      const key = span.join(" ");
      const alts: Alt[] = [];
      const hit = aliases.get(key);
      if (hit)
        for (const a of hit)
          if (a.length > 0) alts.push({ tokens: a, weight: 0.9 });
      for (const sh of MODEL_SHORTHANDS)
        if (sh.pattern.test(key))
          alts.push({
            tokens: searchTokens(key.replace(sh.pattern, sh.to)),
            weight: 0.95,
          });
      if (alts.length > 0) {
        groups.push({ alts: [{ tokens: span, weight: 1 }, ...alts] });
        took = len;
      }
    }
    if (took) {
      i += took;
      continue;
    }
    const tok = raw[i] as string;
    const alts: Alt[] = [{ tokens: [tok], weight: 1 }];
    if (tok.length >= 5 && isWord(tok) && !vocab.set.has(tok)) {
      const prefixed = vocab.list.some((v) => v.startsWith(tok));
      if (!prefixed) {
        for (const v of vocab.list)
          if (within1(tok, v))
            alts.push({ tokens: [v], weight: 0.35, fuzzy: true });
      }
    }
    groups.push({ alts });
    i += 1;
  }
  // Whole-query readings for tiering: the typed text plus alias variants.
  let forms: string[][] = [[]];
  for (const g of groups) {
    const next: string[][] = [];
    for (const f of forms)
      for (const a of g.alts) {
        if (a.fuzzy) continue;
        next.push([...f, ...a.tokens]);
        if (next.length >= 24) break;
      }
    forms = next.length > 0 ? next : forms;
  }
  return { groups, forms, raw };
}

/* -------------------------------------------------------------------------- */
/* Index                                                                       */
/* -------------------------------------------------------------------------- */

interface Field {
  /** How much a match here is worth. */
  w: number;
  /** Part of the item's name (brand, model, line, generation, variant). */
  name: boolean;
  /** Free text: matches here count for little and never as a prefix. */
  prose: boolean;
  tokens: string[];
  set: Set<string>;
}
interface Entry {
  fields: Field[];
  /** Name sequences a query can equal, start, or sit inside. */
  cands: string[][];
  titleLen: number;
  researched: boolean;
}
interface FirearmEntry extends Entry {
  f: Firearm;
  title: string;
}
interface FamilyIdx extends Entry {
  key: string;
  brand: string;
  family: string;
  members: FirearmEntry[];
}
interface MakerIdx extends Entry {
  brand: string;
  members: FirearmEntry[];
}
interface SupplyEntry extends Entry {
  item: CatalogItem;
}
interface Index {
  signature: string;
  firearms: FirearmEntry[];
  families: FamilyIdx[];
  makers: MakerIdx[];
  supplies: SupplyEntry[];
  vocab: Vocab;
  suggestions: Suggestion[];
}
interface Suggestion {
  label: string;
  norm: string;
  squash: string;
  count: number;
  maker: boolean;
}

const W = {
  model: 10,
  family: 10,
  name: 10,
  brand: 8,
  variant: 6,
  generation: 6,
  caliber: 6,
  category: 6,
  type: 5,
  action: 3,
  barrel: 3,
  tags: 3,
  summary: 1,
};

function field(
  w: number,
  text: string | string[],
  opts: { name?: boolean; prose?: boolean } = {}
): Field {
  const tokens = Array.isArray(text) ? text : searchTokens(text);
  return {
    w,
    name: opts.name ?? false,
    prose: opts.prose ?? false,
    tokens,
    set: new Set(tokens),
  };
}

const TYPE_KEYWORDS: Record<string, string> = {
  "rifle.ar": "ar 15 msr black rifle",
  "rifle.ar10": "ar 10 msr black rifle",
  "rifle.modern": "modern sporting rifle",
};

const startsWithSeq = (a: string[], b: string[]) =>
  a.length >= b.length && b.every((t, i) => a[i] === t);

function firearmEntry(f: Firearm): FirearmEntry {
  const B = searchTokens(f.brand);
  const M = searchTokens(f.model);
  const family = familyOf(f);
  const F = searchTokens(family);
  const G = f.generation ? searchTokens(f.generation) : [];
  const V = f.variant ? searchTokens(f.variant) : [];
  const Fb = startsWithSeq(F, B) ? F : [...B, ...F];
  const Mb = startsWithSeq(M, B) ? M : [...B, ...M];
  const cands = [M, Mb, F, Fb, [...Fb, ...G]];
  if (F.length >= 2) cands.push(F.slice(1));
  if (V.length) cands.push([...Fb, ...V]);
  if (G.length && V.length) cands.push([...Fb, ...G, ...V]);
  const barrel: string[] = [];
  if (f.barrelLengthIn) {
    barrel.push(`${f.barrelLengthIn}in`);
    barrel.push(`${Math.round(f.barrelLengthIn)}in`, "barrel");
  }
  const fields = [
    field(W.brand, B, { name: true }),
    field(W.model, M, { name: true }),
    field(W.family, F, { name: true }),
    field(W.generation, G, { name: true }),
    field(W.variant, V, { name: true }),
    field(W.caliber, f.caliber),
    field(
      W.type,
      `${typeLabel(f)} ${CLASS_LABEL.get(f.type) ?? ""} ${TYPE_KEYWORDS[f.type] ?? ""}`
    ),
    field(W.action, f.action),
    field(W.barrel, barrel),
    field(W.summary, f.summary, { prose: true }),
  ];
  const title = f.model.toLowerCase().startsWith(f.brand.toLowerCase())
    ? f.model
    : `${f.brand} ${f.model}`;
  return {
    f,
    title,
    fields,
    cands,
    titleLen: title.length,
    researched: f.status === "researched",
  };
}

function groupBy<T>(rows: T[], key: (r: T) => string): Map<string, T[]> {
  const out = new Map<string, T[]>();
  for (const r of rows) {
    const k = key(r);
    const list = out.get(k);
    if (list) list.push(r);
    else out.set(k, [r]);
  }
  return out;
}

const bestFirst = (a: FirearmEntry, b: FirearmEntry) =>
  Number(b.researched) - Number(a.researched) ||
  a.f.model.localeCompare(b.f.model);

let index: Index | undefined;

function getIndex(): Index {
  const signature = `${firearms.length}:${firearms[firearms.length - 1]?.id}:${catalogItems.length}`;
  if (index && index.signature === signature) return index;

  const fe = firearms.map(firearmEntry);
  const families: FamilyIdx[] = [];
  for (const [key, members] of groupBy(
    fe,
    (e) => `${e.f.brand}|${familyOf(e.f)}`
  )) {
    members.sort(bestFirst);
    const first = members[0] as FirearmEntry;
    const B = searchTokens(first.f.brand);
    const F = searchTokens(familyOf(first.f));
    const Fb = startsWithSeq(F, B) ? F : [...B, ...F];
    families.push({
      key,
      brand: first.f.brand,
      family: familyOf(first.f),
      members,
      fields: [
        field(W.brand, B, { name: true }),
        field(W.family, F, { name: true }),
      ],
      cands: F.length >= 2 ? [F, Fb, F.slice(1)] : [F, Fb],
      titleLen: familyOf(first.f).length,
      researched: members.some((m) => m.researched),
    });
  }
  const makerRows: MakerIdx[] = [];
  for (const [brand, members] of groupBy(fe, (e) => e.f.brand)) {
    const B = searchTokens(brand);
    makerRows.push({
      brand,
      members,
      fields: [field(W.brand, B, { name: true })],
      cands: [B],
      titleLen: brand.length,
      researched: members.some((m) => m.researched),
    });
  }
  const supplies: SupplyEntry[] = catalogItems.map((item) => {
    const B = searchTokens(item.brand);
    const N = searchTokens(item.name);
    return {
      item,
      fields: [
        field(W.brand, B, { name: true }),
        field(W.name, N, { name: true }),
        field(W.caliber, item.caliber ?? ""),
        field(
          W.category,
          `${item.category} ${PRODUCT_CATEGORIES[item.category as keyof typeof PRODUCT_CATEGORIES] ?? ""}`
        ),
      ],
      cands: [N, [...B, ...N]],
      titleLen: item.brand.length + item.name.length + 1,
      researched: true,
    };
  });

  const vocabSet = new Set<string>();
  for (const e of [...fe, ...families, ...makerRows])
    for (const f of e.fields)
      if (f.name || f.w >= W.type)
        for (const t of f.tokens)
          if (t.length >= 4 && isWord(t)) vocabSet.add(t);

  const suggestions: Suggestion[] = [];
  const seen = new Set<string>();
  const addSuggestion = (label: string, count: number, maker: boolean) => {
    const norm = searchTokens(label).join(" ");
    if (!norm || seen.has(norm)) return;
    seen.add(norm);
    suggestions.push({
      label,
      norm,
      squash: norm.replace(/ /g, ""),
      count,
      maker,
    });
  };
  for (const m of makerRows) addSuggestion(m.brand, m.members.length, true);
  for (const f of families) addSuggestion(f.family, f.members.length, false);

  index = {
    signature,
    firearms: fe,
    families,
    makers: makerRows,
    supplies,
    vocab: { set: vocabSet, list: [...vocabSet] },
    suggestions,
  };
  return index;
}

/* -------------------------------------------------------------------------- */
/* Scoring                                                                     */
/* -------------------------------------------------------------------------- */

const T_EXACT = 1000;
const T_PREFIX = 600;
const T_CONTAINS = 300;
const T_NAME = 100;

const prefixOk = (t: string, last: boolean) =>
  t.length >= 3 ? true : last && /\d/.test(t);

interface TokenScore {
  s: number;
  name: boolean;
  prose: boolean;
}

function tokenScore(
  entry: Entry,
  tok: string,
  last: boolean,
  fuzzy: boolean
): TokenScore | null {
  let best = 0;
  let name = false;
  let prose = false;
  const canPrefix = !fuzzy && prefixOk(tok, last);
  for (const f of entry.fields) {
    let m = 0;
    if (f.set.has(tok)) m = f.w;
    else if (canPrefix && !f.prose) {
      for (const t of f.tokens)
        if (t.startsWith(tok)) {
          m = f.w * 0.6;
          break;
        }
    }
    if (m > best) {
      best = m;
      name = f.name;
      prose = f.prose;
    }
  }
  return best > 0 ? { s: best, name, prose } : null;
}

function relation(form: string[], cand: string[]): number {
  const n = form.length;
  if (n === 0 || n > cand.length) return 0;
  let headEqual = true;
  for (let i = 0; i < n - 1; i++)
    if (form[i] !== cand[i]) {
      headEqual = false;
      break;
    }
  if (headEqual) {
    const l = form[n - 1] as string;
    const c = cand[n - 1] as string;
    if (c === l) return n === cand.length ? T_EXACT : T_PREFIX;
    if (c.startsWith(l) && (l.length >= 3 || /\d/.test(l))) return T_PREFIX;
  }
  for (let off = 1; off + n <= cand.length; off++) {
    let ok = true;
    for (let i = 0; i < n; i++)
      if (cand[off + i] !== form[i]) {
        ok = false;
        break;
      }
    if (ok) return T_CONTAINS;
  }
  return 0;
}

interface Scored {
  /** Relevance before tie-breaks. */
  score: number;
  tier: number;
  weak: boolean;
  /** At least one token matched only through a typo repair. */
  fuzzy: boolean;
}

function evaluate(entry: Entry, q: Query): Scored | null {
  let base = 0;
  let allName = true;
  let weak = false;
  let fuzzy = false;
  const lastGroup = q.groups.length - 1;
  for (let gi = 0; gi <= lastGroup; gi++) {
    const g = q.groups[gi] as Group;
    let bestScore = 0;
    let bestName = false;
    let bestProse = false;
    let bestFuzzy = false;
    for (const alt of g.alts) {
      let sum = 0;
      let name = true;
      let prose = false;
      let ok = true;
      for (let ti = 0; ti < alt.tokens.length; ti++) {
        const last = gi === lastGroup && ti === alt.tokens.length - 1;
        const r = tokenScore(
          entry,
          alt.tokens[ti] as string,
          last,
          !!alt.fuzzy
        );
        if (!r) {
          ok = false;
          break;
        }
        sum += r.s;
        name = name && r.name;
        prose = prose || r.prose;
      }
      if (!ok) continue;
      sum *= alt.weight;
      if (sum > bestScore) {
        bestScore = sum;
        bestName = name;
        bestProse = prose;
        bestFuzzy = !!alt.fuzzy;
      }
    }
    if (bestScore === 0) return null;
    base += bestScore;
    allName = allName && bestName;
    weak = weak || bestProse;
    fuzzy = fuzzy || bestFuzzy;
  }
  if (weak) return { score: base * 0.3, tier: 0, weak: true, fuzzy };
  let tier = 0;
  for (const form of q.forms) {
    for (const cand of entry.cands) {
      const r = relation(form, cand);
      if (r > tier) tier = r;
      if (tier === T_EXACT) break;
    }
    if (tier === T_EXACT) break;
  }
  if (tier < T_NAME && allName) tier = T_NAME;
  return { score: tier + base, tier, weak: false, fuzzy };
}

const finish = (s: number, e: Entry) =>
  s + (e.researched ? 3 : 0) - e.titleLen * 0.04;

const byScore = (a: SearchHit, b: SearchHit) =>
  b.score - a.score || a.title.localeCompare(b.title);

/* -------------------------------------------------------------------------- */
/* Public: makers, families, variants                                          */
/* -------------------------------------------------------------------------- */

export interface MakerEntry {
  brand: string;
  count: number;
  researched: number;
}

/** Every maker with at least one firearm on file, alphabetical. */
export function makers(hidden: readonly string[] = []): MakerEntry[] {
  const hide = new Set(hidden);
  const by = new Map<string, MakerEntry>();
  for (const f of firearms) {
    if (hide.has(f.id)) continue;
    const e = by.get(f.brand) ?? { brand: f.brand, count: 0, researched: 0 };
    e.count += 1;
    if (f.status === "researched") e.researched += 1;
    by.set(f.brand, e);
  }
  return [...by.values()].sort((a, b) => a.brand.localeCompare(b.brand));
}

export interface FamilyEntry {
  brand: string;
  family: string;
  firearms: Firearm[];
}

/** A maker's model lines, each with its variants (researched first). */
export function familiesOfMaker(
  brand: string,
  hidden: readonly string[] = []
): FamilyEntry[] {
  const hide = new Set(hidden);
  const by = new Map<string, FamilyEntry>();
  for (const f of firearms) {
    if (f.brand !== brand || hide.has(f.id)) continue;
    const family = familyOf(f);
    const e = by.get(family) ?? { brand, family, firearms: [] };
    e.firearms.push(f);
    by.set(family, e);
  }
  const out = [...by.values()];
  for (const e of out)
    e.firearms.sort(
      (a, b) =>
        Number(b.status === "researched") - Number(a.status === "researched") ||
        a.model.localeCompare(b.model)
    );
  return out.sort((a, b) => a.family.localeCompare(b.family));
}

/** The other generations, sizes and barrel lengths of the same model line. */
export function variantsOf(firearm: Firearm): Firearm[] {
  const family = familyOf(firearm);
  return firearms.filter(
    (f) => f.brand === firearm.brand && familyOf(f) === family
  );
}

function firearmSubtitle(f: Firearm): string {
  const bits = [typeLabel(f)];
  if (f.caliber) bits.push(f.caliber);
  if (f.status === "listed") bits.push("not yet researched");
  return bits.join(" · ");
}

/* -------------------------------------------------------------------------- */
/* Public: searchCatalog                                                       */
/* -------------------------------------------------------------------------- */

/** Firearms, model lines, makers and supplies. Synchronous: safe to call on every keystroke. */
export function searchCatalog(
  query: string,
  options: SearchOptions = {}
): SearchHit[] {
  const idx = getIndex();
  const q = buildQuery(query, idx.vocab);
  if (q.groups.length === 0) return [];
  const kinds = new Set(
    options.kinds ?? (["firearm", "family", "maker", "supply"] as SearchKind[])
  );
  const hide = new Set(options.hiddenFirearms ?? []);
  const limit = options.limit ?? 24;
  const hits: SearchHit[] = [];

  const wantFirearms = kinds.has("firearm");
  if (wantFirearms) {
    const strong: SearchHit[] = [];
    const weak: SearchHit[] = [];
    for (const e of idx.firearms) {
      if (hide.has(e.f.id)) continue;
      const r = evaluate(e, q);
      if (!r) continue;
      (r.weak ? weak : strong).push({
        kind: "firearm",
        id: e.f.id,
        title: e.title,
        subtitle: firearmSubtitle(e.f),
        score: finish(r.score, e),
        brand: e.f.brand,
        firearm: e.f,
        status: e.f.status,
      });
    }
    hits.push(...strong);
    if (strong.length < 3) hits.push(...weak);
  }

  if (kinds.has("family")) {
    for (const fam of idx.families) {
      const members =
        hide.size > 0
          ? fam.members.filter((m) => !hide.has(m.f.id))
          : fam.members;
      if (members.length < 2) continue;
      const r = evaluate(fam, q);
      if (!r || r.weak) continue;
      const best = members[0] as FirearmEntry;
      hits.push({
        kind: "family",
        id: fam.key,
        title: fam.family,
        subtitle: `${members.length} variants`,
        score: r.fuzzy
          ? finish(r.score, fam) + 200
          : finish(Math.max(r.tier, T_PREFIX) + (r.score - r.tier), fam) + 500,
        brand: fam.brand,
        firearm: best.f,
        count: members.length,
      });
    }
  }

  if (kinds.has("maker")) {
    for (const m of idx.makers) {
      const r = evaluate(m, q);
      if (!r || r.weak) continue;
      const count =
        hide.size > 0
          ? m.members.filter((x) => !hide.has(x.f.id)).length
          : m.members.length;
      if (count === 0) continue;
      hits.push({
        kind: "maker",
        id: m.brand,
        title: m.brand,
        subtitle: `${count} firearms`,
        score: finish(r.score, m) + 300,
        brand: m.brand,
        count,
      });
    }
  }

  if (kinds.has("supply")) {
    for (const s of idx.supplies) {
      const r = evaluate(s, q);
      if (!r || r.weak) continue;
      hits.push({
        kind: "supply",
        id: s.item.id,
        title: partTitle(s.item),
        subtitle: s.item.caliber ?? s.item.category,
        score: finish(r.score, s),
        brand: s.item.brand,
        item: s.item,
      });
    }
  }

  return hits.sort(byScore).slice(0, limit);
}

/* -------------------------------------------------------------------------- */
/* Public: parts                                                               */
/* -------------------------------------------------------------------------- */

interface PartEntry extends Entry {
  product: Product;
  title: string;
  platform: PlatformId;
  platforms: PlatformId[];
  slot: string;
  subtitle: string;
}
interface PartIndex {
  parts: PartEntry[];
  vocab: Vocab;
}
let partIndex: Promise<PartIndex> | undefined;

function buildPartIndex(): Promise<PartIndex> {
  partIndex ??= (async () => {
    const byId = new Map<string, PartEntry>();
    for (const def of await loadAllPlatforms()) {
      for (const slot of def.slots) {
        for (const product of slot.options) {
          const known = byId.get(product.id);
          if (known) {
            if (!known.platforms.includes(def.id)) known.platforms.push(def.id);
            continue;
          }
          const category = product.category ?? slot.category;
          const categoryLabel = category ? PRODUCT_CATEGORIES[category] : "";
          const B = searchTokens(product.brand);
          const N = searchTokens(product.name);
          const title = partTitle(product);
          byId.set(product.id, {
            product,
            title,
            platform: def.id,
            platforms: [def.id],
            slot: slot.id,
            subtitle: `${slot.label} · ${def.name}`,
            fields: [
              field(W.brand, B, { name: true }),
              field(W.name, N, { name: true }),
              field(W.category, categoryLabel),
              field(W.type, slot.label),
              field(W.tags, (product.tags ?? []).join(" ")),
            ],
            cands: [N, [...B, ...N]],
            titleLen: title.length,
            researched: true,
          });
        }
      }
    }
    const parts = [...byId.values()];
    const set = new Set<string>();
    for (const p of parts)
      for (const f of p.fields)
        if (f.name || f.w >= W.category)
          for (const t of f.tokens) if (t.length >= 4 && isWord(t)) set.add(t);
    return { parts, vocab: { set, list: [...set] } };
  })();
  return partIndex;
}

/** Parts and accessories across every platform. Loads the platforms on first use. */
export async function searchParts(
  query: string,
  options: SearchOptions = {}
): Promise<SearchHit[]> {
  const idx = await buildPartIndex();
  const q = buildQuery(query, idx.vocab);
  if (q.groups.length === 0) return [];
  const hide = new Set(options.hiddenProducts ?? []);
  const hits: SearchHit[] = [];
  for (const p of idx.parts) {
    if (hide.has(p.product.id)) continue;
    const r = evaluate(p, q);
    if (!r) continue;
    const more = p.platforms.length - 1;
    hits.push({
      kind: "part",
      id: p.product.id,
      title: p.title,
      subtitle: more > 0 ? `${p.subtitle} +${more} more` : p.subtitle,
      score: finish(r.score, p),
      brand: p.product.brand,
      product: p.product,
      platform: p.platform,
      slot: p.slot,
      platforms: [...p.platforms],
    });
  }
  return hits.sort(byScore).slice(0, options.limit ?? 24);
}

/* -------------------------------------------------------------------------- */
/* Public: suggestions and examples                                            */
/* -------------------------------------------------------------------------- */

/** Up to `limit` completions for the search box: model lines and makers. */
export function suggest(query: string, limit = 6): string[] {
  const idx = getIndex();
  const q = buildQuery(query, idx.vocab);
  if (q.groups.length === 0 || limit <= 0) return [];
  const forms = q.forms.map((f) => ({
    tokens: f,
    norm: f.join(" "),
    squash: f.join(""),
  }));
  const inOrder = (label: string[], want: string[]) => {
    let at = 0;
    for (const w of want) {
      while (at < label.length && !(label[at] as string).startsWith(w)) at++;
      if (at >= label.length) return false;
      at++;
    }
    return true;
  };
  const ranked: { s: Suggestion; rank: number }[] = [];
  for (const s of idx.suggestions) {
    let rank = 9;
    for (const f of forms) {
      if (!f.squash) continue;
      let r = 9;
      if (s.norm.startsWith(f.norm) || s.squash.startsWith(f.squash)) r = 0;
      else if (inOrder(s.norm.split(" "), f.tokens)) r = 1;
      else if (` ${s.norm}`.includes(` ${f.norm}`)) r = 2;
      else if (s.squash.includes(f.squash)) r = 3;
      if (r < rank) rank = r;
    }
    if (rank < 9) ranked.push({ s, rank });
  }
  ranked.sort(
    (a, b) =>
      a.rank - b.rank ||
      Number(b.s.maker) - Number(a.s.maker) ||
      b.s.count - a.s.count ||
      a.s.label.localeCompare(b.s.label)
  );
  return ranked.slice(0, limit).map((r) => r.s.label);
}

const POPULAR_CANDIDATES = [
  "glock 19 gen 5",
  "hk vp9",
  "sig p320",
  "ar15 16 inch",
  "12 gauge pump",
  "benelli m4",
  "s&w 686",
  "ruger 10/22",
  "cz shadow 2",
  "9mm",
  "1911",
  "remington 870",
  "mossberg 590",
  "bolt action 6.5 creedmoor",
  "lever action",
  "revolver",
];

let popular: { signature: string; list: string[] } | undefined;

/** A short list of example searches, each checked to return hits right now. */
export function popularSearches(): string[] {
  const signature = `${firearms.length}:${firearms[firearms.length - 1]?.id}:${catalogItems.length}`;
  if (popular && popular.signature === signature) return [...popular.list];
  const list = POPULAR_CANDIDATES.filter(
    (q) => searchCatalog(q, { limit: 1 }).length > 0
  ).slice(0, 8);
  popular = { signature, list };
  return [...list];
}
