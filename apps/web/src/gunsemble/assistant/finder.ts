/**
 * The guided finder behind the chat tab: "What are you looking for?".
 *
 * Deterministic and auditable: no language model is called. Given the
 * conversation so far, the next thing the person typed (or tapped) and the
 * screen they are on, `nextTurn` returns the next bot turn: text, quick
 * replies, result cards and actions.
 *
 * How a message is read, in order:
 *  1. A tapped command (see variants, start over) runs as given.
 *  2. Built-in help about using the site (zoom, researched vs listed, ...).
 *  3. Questions about fit, price or finishes go to the catalog assistant
 *     (`ask`) when a firearm is open, and ask for one otherwise.
 *  4. Everything else is read for facets (kind, caliber, maker, size, a part
 *     type). A message that names a model ("glock 19 gen 5 mos") goes straight
 *     to the catalog search. A broad one ("a pistol", "something in 9mm")
 *     narrows with one short question at a time and shows results as soon as
 *     a dozen or fewer model lines are left.
 *
 * Fit is never claimed here: it always comes from the compatibility engine
 * (`compat/verdicts.ts`). A firearm that is only listed (name on file, no
 * research) is never shown with specifications.
 */

import { catalogItems, firearms, getFirearm, priceOf } from "../catalog";
import {
  CARTRIDGE_ALIASES,
  familiesOfMaker,
  familyOf,
  MAKER_ALIASES,
  makers,
  popularSearches,
  type SearchHit,
  searchCatalog,
  searchParts,
  searchTokens,
  suggest,
  typeLabel,
  variantsOf,
} from "../catalog/search";
import { partTitle } from "../catalog/title";
import { verdictForProduct } from "../compat/verdicts";
import {
  type CompatState,
  FIREARM_TAXONOMY,
  type Firearm,
  type FirearmTypeId,
  type PlatformId,
} from "../contracts";
import type { LookupResult } from "../discovery/lookup";
import { isLoaded, platform } from "../platforms";
import { baseBuild } from "../state/share";
import { type AssistantContext, type AssistantReply, ask } from "./engine";

/* -------------------------------------------------------------------------- */
/* Public shapes                                                               */
/* -------------------------------------------------------------------------- */

export type Screen = "home" | "configurator" | "dashboard";

export interface FinderContext {
  screen: Screen;
  /** The firearm open in the configurator, if one is. */
  firearm?: Firearm;
  /** The catalog assistant's view of the open build. Only given when a build is open. */
  assistant?: () => AssistantContext;
  hiddenFirearmIds?: readonly string[];
  hiddenProductIds?: readonly string[];
}

export type Dimension = "class" | "type" | "caliber" | "maker" | "size";
type Size = "short" | "mid" | "long";

/** What has been narrowed down so far. Plain data: it is stored with the conversation. */
export interface Filter {
  cls?: string;
  types?: FirearmTypeId[];
  /** Kinds left out, e.g. revolvers for "pistol". */
  exclude?: FirearmTypeId[];
  /** Catalog caliber strings that count as a match. */
  calibers?: string[];
  caliberLabel?: string;
  maker?: string;
  size?: Size;
  /** Words about purpose the person used ("home", "hunting"): the catalog cannot filter on them. */
  use?: string;
  skipped: Dimension[];
}

export interface ChatState {
  filter?: Filter;
  /** The question the last bot turn asked. */
  asking?: Dimension | "model";
  /** A part the person wants, waiting for a firearm. */
  part?: string;
}

export interface QuickReply {
  label: string;
  /** What is sent when it is tapped. Defaults to the label. */
  text?: string;
  command?: Command;
  /** How many results it leads to, where known. */
  count?: number;
}

export type Command =
  | { kind: "variants"; firearmId: string }
  | { kind: "restart" };

export type Card =
  | {
      kind: "firearm";
      id: string;
      title: string;
      subtitle: string;
      researched: boolean;
    }
  | {
      kind: "family";
      /** Best variant of the line: opened by the card. */
      firearmId: string;
      title: string;
      subtitle: string;
      count: number;
      researched: boolean;
    }
  | {
      kind: "part";
      productId: string;
      platform: PlatformId;
      slotId: string;
      slotLabel: string;
      title: string;
      price: { amount: number; kind: "msrp" | "sample" };
      /** From the compatibility engine; absent when no firearm was named. */
      fit?: { state: CompatState; headline: string; reason?: string };
      /** The kind of firearm the part is drawn for. */
      forKind: string;
      /** The part is for the firearm that is open right now. */
      onOpenFirearm: boolean;
      /** Open this firearm first, then the slot. */
      firearmId?: string;
    }
  | {
      kind: "supply";
      itemId: string;
      title: string;
      subtitle: string;
      msrpUsd?: number;
      fit?: { state: CompatState; headline: string; reason?: string };
    };

type Fit = { state: CompatState; headline: string; reason?: string };

export interface TurnAction {
  kind: "lookup";
  query: string;
  label: string;
}

export interface BotTurn {
  text: string;
  /** Short notices shown under the text (unverified fit, ignored words, ...). */
  notices: string[];
  replies: QuickReply[];
  cards: Card[];
  actions: TurnAction[];
  state: ChatState;
}

export interface Message {
  from: "user" | "bot";
  text: string;
  turn?: BotTurn;
}

export interface UserInput {
  text: string;
  command?: Command;
}

/** Most model lines listed without asking another question. */
export const SHOW_AT_MOST = 12;
const CARD_LIMIT = 6;

/* -------------------------------------------------------------------------- */
/* Small helpers                                                               */
/* -------------------------------------------------------------------------- */

const OPENING = "What are you looking for?";

function turn(text: string, extra: Partial<BotTurn> = {}): BotTurn {
  return {
    text,
    notices: [],
    replies: [],
    cards: [],
    actions: [],
    state: {},
    ...extra,
  };
}

const reply = (label: string, extra: Partial<QuickReply> = {}): QuickReply => ({
  label,
  ...extra,
});

const classOf = (type: FirearmTypeId): string =>
  FIREARM_TAXONOMY.find((c) => c.types.some((t) => t.id === type))?.id ?? "";

const TYPE_LABELS = new Map<FirearmTypeId, string>(
  FIREARM_TAXONOMY.flatMap((c) =>
    c.types.map((t) => [t.id as FirearmTypeId, t.label as string] as const)
  )
);

const CLASS_LABEL = new Map<string, string>(
  FIREARM_TAXONOMY.map((c) => [c.id, c.label])
);

const PLATFORM_KIND: Partial<Record<PlatformId, string>> = {
  ar15: "AR-style rifles",
  pistol: "striker-fired pistols",
  ak: "AK-style rifles",
  bolt: "bolt-action rifles",
  shotgun: "pump and semi-automatic shotguns",
  m1911: "1911 pistols",
  revolver: "revolvers",
  lever: "lever-action rifles",
  rimfire: "rimfire rifles",
  pcc: "pistol-caliber carbines and large pistols",
  hammer: "hammer-fired pistols",
  breakaction: "over/under and side-by-side shotguns",
  bullpup: "bullpup rifles",
  classic: "classic semi-automatic rifles",
};
const kindOf = (id: PlatformId) => PLATFORM_KIND[id] ?? id;

const isListed = (f: Firearm) => f.status === "listed";

/** Never states anything about a listed firearm beyond its kind. */
function firearmSubtitle(f: Firearm): string {
  if (isListed(f)) return `${typeLabel(f)} · Not yet researched`;
  return f.caliber ? `${typeLabel(f)} · ${f.caliber}` : typeLabel(f);
}

function firearmCard(f: Firearm): Card {
  return {
    kind: "firearm",
    id: f.id,
    title: `${f.brand} ${f.model}`,
    subtitle: firearmSubtitle(f),
    researched: !isListed(f),
  };
}

const lineKey = (f: Firearm) => `${f.brand}|${familyOf(f)}`;

/** A model line with the variants of it that matched. */
interface Group {
  key: string;
  members: Firearm[];
}

function groupLines(list: readonly Firearm[]): Group[] {
  const by = new Map<string, Group>();
  for (const f of list) {
    const g = by.get(lineKey(f)) ?? { key: lineKey(f), members: [] };
    g.members.push(f);
    by.set(g.key, g);
  }
  const rank = (g: Group) =>
    g.members.filter((m) => m.status === "researched").length;
  const out = [...by.values()];
  for (const g of out)
    g.members.sort(
      (a, b) =>
        Number(b.status === "researched") - Number(a.status === "researched") ||
        a.model.localeCompare(b.model)
    );
  return out.sort(
    (a, b) =>
      Number(rank(b) > 0) - Number(rank(a) > 0) || a.key.localeCompare(b.key)
  );
}

function groupCard(g: Group): Card {
  const best = g.members[0] as Firearm;
  if (g.members.length === 1) return firearmCard(best);
  const researched = g.members.filter((m) => m.status === "researched").length;
  return {
    kind: "family",
    firearmId: best.id,
    title: familyOf(best),
    subtitle:
      researched === 0
        ? `${g.members.length} variants · Not yet researched`
        : researched < g.members.length
          ? `${g.members.length} variants · ${researched} researched`
          : `${g.members.length} variants`,
    count: g.members.length,
    researched: researched > 0,
  };
}

/* -------------------------------------------------------------------------- */
/* Vocabulary                                                                  */
/* -------------------------------------------------------------------------- */

const FILLER = new Set(
  (
    "a an the i me my we you your want need looking look for find show give get something some " +
    "anything please to buy in on with of that this like would are is am do does any good best nice " +
    "new one ones kind type thing things what whats which have has about around it its and or but " +
    "if so just really sort can could should recommend suggest help also too very gun guns " +
    "firearm firearms s there them these those at as be by from into out up i'm i'd id im ive"
  ).split(" ")
);

const USE_WORDS = new Set(
  (
    "home defense defence protection hunting hunt hunter target competition carry concealed ccw edc " +
    "plinking range duty beginner beginners clays skeet varmint deer hog"
  ).split(" ")
);

const SIZE_WORDS: Record<string, Size> = {
  compact: "short",
  subcompact: "short",
  short: "short",
  small: "short",
  mini: "short",
  micro: "short",
  long: "long",
  large: "long",
  big: "long",
  full: "long",
  mid: "mid",
};

const SKIP =
  /^(any|anything|either|skip|all|whatever|no preference|not sure|dont care|doesnt matter|any maker|any caliber|any size|any kind|any type|show me what you have|show what you have|show me everything|show everything)\b/;
const SHOW_ALL =
  /^(show me what you have|show what you have|show me everything|show everything|show them|show results)\b/;

interface TypePattern {
  words: string;
  types?: FirearmTypeId[];
  cls?: string;
  only?: string;
  exclude?: FirearmTypeId[];
}

const REVOLVERS: FirearmTypeId[] = ["handgun.revolver", "handgun.sa-revolver"];

/** Longest phrases first: a matched phrase is consumed. */
const TYPE_PATTERNS: TypePattern[] = [
  { words: "pistol caliber carbine", types: ["rifle.pcc"] },
  { words: "pistol caliber carbines", types: ["rifle.pcc"] },
  { words: "modern sporting rifle", types: ["rifle.ar"] },
  { words: "black rifle", types: ["rifle.ar"] },
  { words: "over under", types: ["shotgun.break"] },
  { words: "side by side", types: ["shotgun.break"] },
  { words: "break action", types: ["shotgun.break"] },
  { words: "double barrel", types: ["shotgun.break"] },
  { words: "striker fired", types: ["handgun.striker"] },
  { words: "hammer fired", types: ["handgun.hammer"] },
  { words: "single action revolver", types: ["handgun.sa-revolver"] },
  { words: "bolt action", types: ["rifle.bolt"] },
  { words: "lever action", types: ["rifle.lever"] },
  { words: "pump action", types: ["shotgun.pump"] },
  { words: "ar 10", types: ["rifle.ar10"] },
  { words: "ar 15", types: ["rifle.ar"] },
  { words: "ak 47", types: ["rifle.ak"] },
  { words: "ak 74", types: ["rifle.ak"] },
  { words: "semi automatic", only: "shotguns", types: ["shotgun.semi"] },
  { words: "semi auto", only: "shotguns", types: ["shotgun.semi"] },
  { words: "ar", types: ["rifle.ar"] },
  { words: "ak", types: ["rifle.ak"] },
  { words: "msr", types: ["rifle.ar"] },
  { words: "pcc", types: ["rifle.pcc"] },
  { words: "bullpup", types: ["rifle.bullpup"] },
  { words: "rimfire", types: ["rifle.rimfire"] },
  { words: "bolt", types: ["rifle.bolt"] },
  { words: "lever", types: ["rifle.lever"] },
  { words: "pump", types: ["shotgun.pump"] },
  { words: "1911", types: ["handgun.1911"] },
  { words: "m1911", types: ["handgun.1911"] },
  { words: "striker", types: ["handgun.striker"] },
  { words: "revolver", types: ["handgun.revolver", "handgun.sa-revolver"] },
  { words: "revolvers", types: ["handgun.revolver", "handgun.sa-revolver"] },
  { words: "wheelgun", types: ["handgun.revolver", "handgun.sa-revolver"] },
  { words: "pistol", cls: "handguns", exclude: REVOLVERS },
  { words: "pistols", cls: "handguns", exclude: REVOLVERS },
  { words: "handgun", cls: "handguns" },
  { words: "handguns", cls: "handguns" },
  { words: "sidearm", cls: "handguns" },
  { words: "rifle", cls: "rifles" },
  { words: "rifles", cls: "rifles" },
  { words: "carbine", cls: "rifles" },
  { words: "shotgun", cls: "shotguns" },
  { words: "shotguns", cls: "shotguns" },
  { words: "scattergun", cls: "shotguns" },
];

interface PartKind {
  id: string;
  label: string;
  words: string[];
  /** Search queries, run one after the other and merged. */
  queries: string[];
}

const PART_KINDS: PartKind[] = [
  {
    id: "optic",
    label: "optics",
    words: [
      "optic",
      "optics",
      "red dot",
      "red dots",
      "reddot",
      "scope",
      "scopes",
      "sight",
      "sights",
      "holographic",
      "prism",
      "lpvo",
      "magnifier",
      "reflex",
    ],
    queries: ["red dot", "scope", "prism", "holographic", "magnifier"],
  },
  {
    id: "light",
    label: "lights",
    words: ["light", "lights", "flashlight", "weaponlight"],
    queries: ["light"],
  },
  {
    id: "laser",
    label: "lasers",
    words: ["laser", "lasers"],
    queries: ["laser"],
  },
  {
    id: "magazine",
    label: "magazines",
    words: ["magazine", "magazines", "mag", "mags"],
    queries: ["magazine"],
  },
  {
    id: "stock",
    label: "stocks",
    words: ["stock", "stocks", "brace"],
    queries: ["stock"],
  },
  {
    id: "grip",
    label: "grips",
    words: ["grip", "grips", "foregrip"],
    queries: ["grip"],
  },
  {
    id: "handguard",
    label: "handguards",
    words: ["handguard", "handguards", "forend", "foregrip rail"],
    queries: ["handguard"],
  },
  {
    id: "trigger",
    label: "triggers",
    words: ["trigger", "triggers"],
    queries: ["trigger"],
  },
  {
    id: "muzzle",
    label: "muzzle devices",
    words: [
      "muzzle",
      "brake",
      "compensator",
      "suppressor",
      "silencer",
      "flash hider",
    ],
    queries: ["muzzle", "suppressor"],
  },
  {
    id: "sling",
    label: "slings",
    words: ["sling", "slings"],
    queries: ["sling"],
  },
  {
    id: "bipod",
    label: "bipods",
    words: ["bipod", "bipods"],
    queries: ["bipod"],
  },
];

const AMMO_WORDS = ["ammo", "ammunition", "rounds", "cartridges", "bullets"];

/* -------------------------------------------------------------------------- */
/* Reading a message                                                           */
/* -------------------------------------------------------------------------- */

interface Facets {
  calibers: string[];
  caliberLabel?: string;
  types: FirearmTypeId[];
  exclude: FirearmTypeId[];
  cls?: string;
  maker?: string;
  makerTokens: string[];
  size?: Size;
  use?: string;
  part?: PartKind;
  ammo: boolean;
  skip: boolean;
  showAll: boolean;
  /** Words that were not understood as anything above. */
  remainder: string[];
  /** Anything at all was recognised. */
  found: boolean;
}

const caliberTokens = new Map<string, string[]>();
function calibersOnFile(): Map<string, string[]> {
  const seen = new Set(firearms.filter((f) => f.caliber).map((f) => f.caliber));
  for (const i of catalogItems) if (i.caliber) seen.add(i.caliber);
  for (const c of seen)
    if (!caliberTokens.has(c)) caliberTokens.set(c, searchTokens(c));
  return caliberTokens;
}

const startsWith = (seq: string[], prefix: string[]) =>
  prefix.length > 0 &&
  prefix.length <= seq.length &&
  prefix.every((t, i) => seq[i] === t);

function findSeq(tokens: string[], used: boolean[], seq: string[]): number {
  if (seq.length === 0) return -1;
  for (let i = 0; i + seq.length <= tokens.length; i++) {
    let ok = true;
    for (let k = 0; k < seq.length; k++)
      if (used[i + k] || tokens[i + k] !== seq[k]) {
        ok = false;
        break;
      }
    if (ok) return i;
  }
  return -1;
}

function mark(used: boolean[], at: number, len: number) {
  for (let k = 0; k < len; k++) used[at + k] = true;
}

/** Brand name forms a person might type: full name, nicknames, a unique first word. */
function makerForms(hidden: readonly string[]): Map<string, string[][]> {
  const brands = makers(hidden).map((m) => m.brand);
  const firstWords = new Map<string, number>();
  for (const b of brands) {
    const first = searchTokens(b)[0] ?? "";
    firstWords.set(first, (firstWords.get(first) ?? 0) + 1);
  }
  const out = new Map<string, string[][]>();
  for (const b of brands) {
    const full = searchTokens(b);
    const forms: string[][] = [full];
    const first = full[0] ?? "";
    if (full.length > 1 && first.length >= 5 && firstWords.get(first) === 1)
      forms.push([first]);
    for (const [key, values] of Object.entries(MAKER_ALIASES))
      for (const v of values) {
        const vt = searchTokens(v);
        if (vt.join(" ") === full.join(" ")) forms.push(searchTokens(key));
      }
    out.set(b, forms);
  }
  return out;
}

/** Where a typed caliber may be bare digits ("in 45") without a unit. */
function readCalibers(
  tokens: string[],
  used: boolean[],
  allowBare: boolean
): { calibers: string[]; label?: string } {
  const on = calibersOnFile();
  const hit = new Set<string>();
  let label: string | undefined;
  for (let n = 3; n >= 1; n--) {
    for (let i = 0; i + n <= tokens.length; i++) {
      if (used.slice(i, i + n).some(Boolean)) continue;
      const span = tokens.slice(i, i + n);
      const key = span.join(" ");
      const alts: string[][] = [span];
      const viaAlias = CARTRIDGE_ALIASES[key];
      if (viaAlias) for (const a of viaAlias) alts.push(searchTokens(a));
      let matched = false;
      for (const alt of alts) {
        const bare = alt.length === 1 && /^\d+$/.test(alt[0] ?? "");
        const hasDigit = alt.some((t) => /\d/.test(t));
        if (!hasDigit) continue;
        if (bare && !allowBare) continue;
        if (alt.length === 1 && (alt[0] ?? "").length < 2) continue;
        for (const [cal, ct] of on)
          if (startsWith(ct, alt)) {
            hit.add(cal);
            matched = true;
          }
      }
      if (matched) {
        mark(used, i, n);
        label = label ?? span.join(" ");
      }
    }
  }
  return { calibers: [...hit], label };
}

function readFacets(
  text: string,
  opts: { allowBare: boolean; hidden: readonly string[] }
): Facets {
  const tokens = searchTokens(text);
  const joined = tokens.join(" ");
  const used = tokens.map(() => false);
  const out: Facets = {
    calibers: [],
    types: [],
    exclude: [],
    makerTokens: [],
    ammo: false,
    skip: SKIP.test(joined),
    showAll: SHOW_ALL.test(joined),
    remainder: [],
    found: false,
  };

  // 1. caliber (before makers: ".45 Colt" and "30-30 Winchester" contain maker names)
  const cal = readCalibers(
    tokens,
    used,
    opts.allowBare ||
      /(^|\s)(in|a|chambered)\s+\d{2,3}\b/.test(text.toLowerCase()) ||
      /\.\d/.test(text)
  );
  if (cal.calibers.length) {
    out.calibers = cal.calibers;
    out.caliberLabel =
      cal.calibers.length === 1 ? cal.calibers[0] : (cal.label ?? undefined);
  }

  // 2. kind of firearm; taxonomy labels first so a tapped reply is read exactly
  const labelled: { label: string[]; id: FirearmTypeId }[] =
    FIREARM_TAXONOMY.flatMap((c) =>
      c.types.map((t) => ({
        label: searchTokens(t.label),
        id: t.id as FirearmTypeId,
      }))
    ).sort((a, b) => b.label.length - a.label.length);
  for (const l of labelled) {
    const at = findSeq(tokens, used, l.label);
    if (at >= 0) {
      mark(used, at, l.label.length);
      out.types.push(l.id);
    }
  }
  for (const c of FIREARM_TAXONOMY) {
    const label = searchTokens(c.label);
    const at = findSeq(tokens, used, label);
    if (at >= 0) {
      mark(used, at, label.length);
      out.cls = c.id;
    }
  }
  const shotgunish =
    out.cls === "shotguns" ||
    tokens.some((t) => t === "shotgun" || t === "shotguns");
  for (const p of TYPE_PATTERNS) {
    if (p.only === "shotguns" && !shotgunish) continue;
    const seq = searchTokens(p.words);
    const at = findSeq(tokens, used, seq);
    if (at < 0) continue;
    mark(used, at, seq.length);
    if (p.types)
      for (const t of p.types) if (!out.types.includes(t)) out.types.push(t);
    if (p.cls && !out.cls) out.cls = p.cls;
    if (p.exclude) out.exclude = p.exclude;
  }
  if (out.types.length && !out.cls)
    out.cls = classOf(out.types[0] as FirearmTypeId);
  // "pistol" and "rifle" together mean the broader word is a type word only if no specific type won
  if (out.cls && out.types.length) {
    const inClass = out.types.filter((t) => classOf(t) === out.cls);
    out.types = inClass.length ? inClass : out.types;
  }

  // 3. maker
  const forms = makerForms(opts.hidden);
  let best: { brand: string; at: number; len: number } | undefined;
  for (const [brand, list] of forms)
    for (const form of list) {
      const at = findSeq(tokens, used, form);
      if (at >= 0 && (!best || form.length > best.len))
        best = { brand, at, len: form.length };
    }
  if (best) {
    out.maker = best.brand;
    out.makerTokens = tokens.slice(best.at, best.at + best.len);
    mark(used, best.at, best.len);
  }

  // 4. part and ammunition words
  for (const kind of PART_KINDS) {
    for (const w of kind.words) {
      const seq = searchTokens(w);
      const at = findSeq(tokens, used, seq);
      if (at >= 0) {
        mark(used, at, seq.length);
        out.part ??= kind;
      }
    }
  }
  for (const w of AMMO_WORDS) {
    const at = findSeq(tokens, used, [w]);
    if (at >= 0) {
      mark(used, at, 1);
      out.ammo = true;
    }
  }

  // 5. size, purpose, filler
  const useWords: string[] = [];
  tokens.forEach((t, i) => {
    if (used[i]) return;
    const size = SIZE_WORDS[t];
    if (size) {
      out.size ??= size;
      used[i] = true;
      if (t === "full" && tokens[i + 1] === "size") used[i + 1] = true;
    } else if (USE_WORDS.has(t)) {
      useWords.push(t);
      used[i] = true;
    } else if (
      FILLER.has(t) ||
      t === "size" ||
      t === "model" ||
      t === "models"
    ) {
      used[i] = true;
    }
  });
  if (useWords.length) out.use = useWords.join(" ");
  out.remainder = tokens.filter((_, i) => !used[i]);
  out.found =
    out.calibers.length > 0 ||
    out.types.length > 0 ||
    !!out.cls ||
    !!out.maker ||
    !!out.size ||
    !!out.use ||
    !!out.part ||
    out.ammo ||
    out.skip;
  return out;
}

/* -------------------------------------------------------------------------- */
/* Built-in help about the site                                                */
/* -------------------------------------------------------------------------- */

interface HelpTopic {
  test: RegExp;
  text: string;
  replies?: string[];
}

const HELP_TOPICS: HelpTopic[] = [
  {
    test: /\b(researched|listed)\b.*\b(researched|listed|mean|difference)\b|\bnot yet researched\b|difference between researched/,
    text: "Researched means we read a source for that firearm and show its specifications with the source. Listed means the model is on file by name only: no specifications, and every fit is unverified. Either way the 3D model is the illustrative one for that kind of firearm.",
    replies: ["Show me researched pistols", "How do I zoom?"],
  },
  {
    test: /\b(zoom|rotate|spin|orbit|pan|look around|move around|turn the model|move the model)\b/,
    text: "In the 3D view, drag to turn the model and scroll or pinch to zoom. The view controls next to the model have zoom buttons and preset angles, and the model's parts can be tapped to select them.",
  },
  {
    test: /(what|explain|mean|difference).*(documented fit|fit not verified|unverified|does not fit|fit label|compatibility)|(documented fit|unverified).*(mean|label)/,
    text: "There are three fit states. Documented fit: a source says the part works on that firearm. Fit not verified: no source says either way, so check with the maker. Does not fit: a rule or a source says it will not work. We never guess.",
  },
  {
    test: /\b(accurate|accuracy|exact|to scale|real model|realistic|illustrative)\b/,
    text: "The 3D models are illustrative: drawn to plausible proportions for a kind of firearm, not exact copies of one product. Specifications on a researched firearm come from its listed sources, not from the model.",
  },
  {
    test: /\b(sample price|real price|price.*(real|accurate|true)|is the price|prices real)\b/,
    text: "A price marked MSRP comes with a source. A price marked sample is a placeholder so a build can be added up; it is not a quote.",
  },
  {
    test: /\b(save|share)\b.*\b(build|config\w*|loadout)\b|how (do|can) i (save|share)/,
    text: "In the configurator, Save build keeps your build in this browser, and Share gives you a link that reopens it. Nothing is sent anywhere until you share the link.",
  },
  {
    test: /\b(where|how)\b.*\b(buy|purchase|order)\b|\bcheckout\b|\bffl\b/,
    text: "Gunsemble is for building and viewing. Where a seller is on file, a firearm's or part's details link out to it, and any shipping rule shown there names its source. Check the seller for stock, price and transfer steps.",
  },
  {
    test: /^(hi|hello|hey|help|what can you do|what do you do|how does this work|how do i use this)\b/,
    text: "I can help you find a firearm, a model line or a part, and open it in 3D. Tell me what you want in a few words, or pick one below.",
  },
];

function helpAnswer(norm: string): BotTurn | undefined {
  for (const t of HELP_TOPICS)
    if (t.test.test(norm))
      return turn(t.text, {
        replies: (t.replies ?? starterLabels()).map((l) => reply(l)),
      });
  return undefined;
}

/* -------------------------------------------------------------------------- */
/* Opening turn and starters                                                   */
/* -------------------------------------------------------------------------- */

function starterLabels(): string[] {
  return ["A pistol", "A rifle", "A shotgun", "An optic for my firearm"];
}

export function openingTurn(ctx?: FinderContext): BotTurn {
  return turn(OPENING, {
    replies: [
      reply("A pistol"),
      reply("A rifle"),
      reply("A shotgun"),
      reply(ctx?.firearm ? "An optic for this" : "A red dot for my Glock"),
    ],
  });
}

/* -------------------------------------------------------------------------- */
/* Narrowing firearms                                                          */
/* -------------------------------------------------------------------------- */

const THRESHOLDS: Record<string, number[]> = {
  handguns: [4.25],
  rifles: [16, 20],
  shotguns: [20],
};

function sizeBin(f: Firearm): number | undefined {
  if (f.barrelLengthIn === undefined) return undefined;
  const t = THRESHOLDS[classOf(f.type)] ?? [];
  const i = t.findIndex((x) => (f.barrelLengthIn as number) <= x);
  return i < 0 ? t.length : i;
}

function wantedBin(cls: string, size: Size): number {
  const bins = (THRESHOLDS[cls]?.length ?? 1) + 1;
  return size === "short"
    ? 0
    : size === "long"
      ? bins - 1
      : Math.min(1, bins - 1);
}

function apply(filter: Filter, hidden: Set<string>): Firearm[] {
  return firearms.filter((f) => {
    if (hidden.has(f.id)) return false;
    if (filter.types?.length && !filter.types.includes(f.type)) return false;
    if (filter.exclude?.includes(f.type)) return false;
    if (filter.cls && classOf(f.type) !== filter.cls) return false;
    if (filter.calibers?.length && !filter.calibers.includes(f.caliber))
      return false;
    if (filter.maker && f.brand !== filter.maker) return false;
    if (filter.size) {
      const bin = sizeBin(f);
      if (bin === undefined || bin !== wantedBin(classOf(f.type), filter.size))
        return false;
    }
    return true;
  });
}

function describe(filter: Filter): string {
  const bits: string[] = [];
  if (filter.maker) bits.push(filter.maker);
  if (filter.size)
    bits.push(
      { short: "shorter-barrel", mid: "mid-length", long: "longer-barrel" }[
        filter.size
      ]
    );
  if (filter.caliberLabel) bits.push(filter.caliberLabel);
  if (filter.types?.length === 1)
    bits.push(
      (
        TYPE_LABELS.get(filter.types[0] as FirearmTypeId) ?? "firearms"
      ).toLowerCase()
    );
  else if (filter.cls === "handguns" && filter.exclude?.length)
    bits.push("pistols");
  else if (filter.cls)
    bits.push((CLASS_LABEL.get(filter.cls) ?? "firearms").toLowerCase());
  else bits.push("firearms");
  return bits.join(" ");
}

const plural = (n: number, one: string, many = `${one}s`) =>
  `${n} ${n === 1 ? one : many}`;

function top<T>(counts: Map<T, number>, n: number): [T, number][] {
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0])))
    .slice(0, n);
}

/** The next question to ask, or undefined when nothing is left that would narrow it. */
function nextQuestion(
  filter: Filter,
  cand: Firearm[]
): { dim: Dimension; text: string; replies: QuickReply[] } | undefined {
  const lines = groupLines(cand).length;
  const open = (d: Dimension) => !filter.skipped.includes(d);
  const any = (label: string) => reply(label, { text: "Any" });

  // 1. kind
  const classes = new Map<string, number>();
  for (const f of cand)
    classes.set(classOf(f.type), (classes.get(classOf(f.type)) ?? 0) + 1);
  if (
    !filter.cls &&
    !filter.types?.length &&
    open("class") &&
    classes.size > 1
  ) {
    const rows = [...classes.entries()].map(([id]) => ({
      id,
      count: groupLines(cand.filter((f) => classOf(f.type) === id)).length,
    }));
    return {
      dim: "class",
      text: `${plural(lines, "model line")} so far. What kind of firearm?`,
      replies: [
        ...rows.map((r) =>
          reply(CLASS_LABEL.get(r.id) ?? r.id, { count: r.count })
        ),
        any("Any kind"),
      ],
    };
  }
  const types = new Map<FirearmTypeId, number>();
  for (const f of cand) types.set(f.type, (types.get(f.type) ?? 0) + 1);
  if (
    !filter.types?.length &&
    open("type") &&
    types.size > 1 &&
    classes.size === 1
  ) {
    const labels = TYPE_LABELS;
    return {
      dim: "type",
      text: `${plural(lines, "model line")} so far. Which kind?`,
      replies: [
        ...top(types, 6).map(([id]) =>
          reply(labels.get(id) ?? id, {
            count: groupLines(cand.filter((f) => f.type === id)).length,
          })
        ),
        any("Any kind"),
      ],
    };
  }
  // 2. caliber (only researched firearms state one)
  const cals = new Map<string, number>();
  for (const f of cand)
    if (f.caliber) cals.set(f.caliber, (cals.get(f.caliber) ?? 0) + 1);
  if (!filter.calibers?.length && open("caliber") && cals.size > 1) {
    return {
      dim: "caliber",
      text: `${plural(lines, "model line")} so far. Which caliber? (Models on file by name only list none.)`,
      replies: [
        ...top(cals, 6).map(([c]) =>
          reply(c, {
            count: groupLines(cand.filter((f) => f.caliber === c)).length,
          })
        ),
        any("Any caliber"),
      ],
    };
  }
  // 3. maker
  const brands = new Map<string, number>();
  for (const f of cand) brands.set(f.brand, (brands.get(f.brand) ?? 0) + 1);
  if (!filter.maker && open("maker") && brands.size > 1) {
    return {
      dim: "maker",
      text: `${plural(lines, "model line")} so far. Which maker?`,
      replies: [
        ...top(brands, 8).map(([b]) =>
          reply(b, {
            count: groupLines(cand.filter((f) => f.brand === b)).length,
          })
        ),
        any("Any maker"),
      ],
    };
  }
  // 4. size (barrel length, where the record has one)
  if (!filter.size && open("size") && classes.size === 1) {
    const cls = [...classes.keys()][0] as string;
    const cuts = THRESHOLDS[cls] ?? [];
    const bins = new Map<number, number>();
    for (const f of cand) {
      const b = sizeBin(f);
      if (b !== undefined) bins.set(b, (bins.get(b) ?? 0) + 1);
    }
    if (bins.size > 1) {
      const names: Size[] =
        cuts.length === 2 ? ["short", "mid", "long"] : ["short", "long"];
      const labelOf = (i: number) => {
        const lo = cuts[i - 1];
        const hi = cuts[i];
        if (i === 0) return `Barrel ${hi} in or less`;
        if (hi === undefined) return `Barrel over ${lo} in`;
        return `Barrel ${lo} to ${hi} in`;
      };
      const textOf: Record<Size, string> = {
        short: "Short barrel",
        mid: "Mid-length barrel",
        long: "Long barrel",
      };
      return {
        dim: "size",
        text: `${plural(lines, "model line")} so far. What barrel length? (Models with none on file are left out.)`,
        replies: [
          ...[...bins.keys()]
            .sort((a, b) => a - b)
            .map((i) => {
              const size = names[i] as Size;
              return reply(labelOf(i), {
                text: textOf[size],
                count: groupLines(cand.filter((f) => sizeBin(f) === i)).length,
              });
            }),
          any("Any length"),
        ],
      };
    }
  }
  return undefined;
}

function narrowTurn(
  filter: Filter,
  hidden: Set<string>,
  lead: string[] = [],
  force = false
): BotTurn {
  const cand = apply(filter, hidden);
  const notices = [...lead];
  if (filter.use)
    notices.push(
      "The catalog does not rate firearms by purpose, so I can narrow by kind, caliber, maker and barrel length instead."
    );
  const groups = groupLines(cand);

  if (groups.length === 0) {
    // drop the most recently added facets until something matches
    const order: (keyof Filter)[] = [
      "size",
      "maker",
      "calibers",
      "types",
      "cls",
    ];
    const relaxed: Filter = { ...filter };
    const dropped: string[] = [];
    for (const key of order) {
      if (relaxed[key] === undefined) continue;
      delete relaxed[key];
      if (key === "calibers") delete relaxed.caliberLabel;
      dropped.push(
        {
          size: "barrel length",
          maker: "maker",
          calibers: "caliber",
          types: "kind",
          cls: "kind",
        }[key as "size" | "maker" | "calibers" | "types" | "cls"]
      );
      if (apply(relaxed, hidden).length > 0) break;
    }
    const near = groupLines(apply(relaxed, hidden));
    if (near.length === 0)
      return turn(
        `I found nothing for ${describe(filter)}. Try another kind.`,
        {
          notices,
          replies: starterLabels().map((l) => reply(l)),
          state: {},
        }
      );
    return turn(
      `Nothing on file matches all of that. These are the closest, without ${[...new Set(dropped)].join(" and ")}.`,
      {
        notices,
        cards: near.slice(0, CARD_LIMIT).map(groupCard),
        replies: [reply("Start over", { command: { kind: "restart" } })],
        state: { filter: relaxed },
      }
    );
  }

  if (groups.length <= SHOW_AT_MOST || force) {
    const shown = groups.slice(0, SHOW_AT_MOST);
    const text =
      groups.length <= SHOW_AT_MOST
        ? `${plural(groups.length, "match", "matches")} for ${describe(filter)}.`
        : `${plural(groups.length, "model line")} for ${describe(filter)}. Here are the first ${SHOW_AT_MOST}; add a model name to narrow it down.`;
    if (cand.some(isListed))
      notices.push(
        "Models marked Not yet researched are on file by name only: no specifications, and fit is not verified."
      );
    return turn(text, {
      notices,
      cards: shown.map(groupCard),
      replies: [reply("Start over", { command: { kind: "restart" } })],
      state: { filter },
    });
  }

  const q = nextQuestion(filter, cand);
  if (!q) {
    const shown = groups.slice(0, SHOW_AT_MOST);
    if (cand.some(isListed))
      notices.push(
        "Models marked Not yet researched are on file by name only: no specifications, and fit is not verified."
      );
    return turn(
      `${plural(groups.length, "model line")} for ${describe(filter)}. Here are the first ${SHOW_AT_MOST}; add a model name to narrow it down.`,
      {
        notices,
        cards: shown.map(groupCard),
        replies: [reply("Start over", { command: { kind: "restart" } })],
        state: { filter },
      }
    );
  }
  return turn(q.text, {
    notices,
    replies: q.replies,
    state: { filter, asking: q.dim },
  });
}

function filterFrom(f: Facets): Filter {
  return {
    cls: f.cls,
    types: f.types.length ? f.types : undefined,
    exclude: f.exclude.length && !f.types.length ? f.exclude : undefined,
    calibers: f.calibers.length ? f.calibers : undefined,
    caliberLabel: f.caliberLabel,
    maker: f.maker,
    size: f.size,
    use: f.use,
    skipped: [],
  };
}

function mergeFilter(
  prev: Filter,
  f: Facets,
  asking?: ChatState["asking"]
): Filter {
  const next: Filter = { ...prev, skipped: [...prev.skipped] };
  if (f.cls) {
    next.cls = f.cls;
    if (f.types.length) next.types = f.types;
    else if (next.types?.some((t) => classOf(t) !== f.cls))
      next.types = undefined;
  } else if (f.types.length) next.types = f.types;
  if (f.types.length) next.exclude = undefined;
  else if (f.exclude.length && !next.types?.length) next.exclude = f.exclude;
  if (f.calibers.length) {
    next.calibers = f.calibers;
    next.caliberLabel = f.caliberLabel;
  }
  if (f.maker) next.maker = f.maker;
  if (f.size) next.size = f.size;
  if (f.use) next.use = f.use;
  if (f.skip && asking && asking !== "model" && !next.skipped.includes(asking))
    next.skipped.push(asking);
  return next;
}

/* -------------------------------------------------------------------------- */
/* Name search                                                                 */
/* -------------------------------------------------------------------------- */

function supplyCard(
  itemId: string,
  fit?: { state: CompatState; headline: string }
): Card | undefined {
  const item = catalogItems.find((i) => i.id === itemId);
  if (!item) return undefined;
  return {
    kind: "supply",
    itemId,
    title: partTitle(item),
    subtitle: item.caliber ?? item.category,
    msrpUsd: item.msrpUsd,
    fit,
  };
}

function cardsFromHits(hits: SearchHit[]): Card[] {
  const out: Card[] = [];
  const seenLines = new Set<string>();
  for (const h of hits) {
    if (out.length >= CARD_LIMIT) break;
    if (h.kind === "family" && h.firearm) {
      const members = variantsOf(h.firearm);
      seenLines.add(lineKey(h.firearm));
      out.push(groupCard({ key: lineKey(h.firearm), members }));
    } else if (h.kind === "firearm" && h.firearm) {
      out.push(firearmCard(h.firearm));
    } else if (h.kind === "supply" && h.item) {
      const c = supplyCard(h.item.id);
      if (c) out.push(c);
    }
  }
  return out;
}

function notFound(text: string, hidden: Set<string>): BotTurn {
  const tokens = searchTokens(text);
  const near = suggest(text, 3);
  const looksLikeModel = tokens.length >= 2 || tokens.some((t) => /\d/.test(t));
  const actions: TurnAction[] = looksLikeModel
    ? [{ kind: "lookup", query: text, label: "Ask the lookup agent" }]
    : [];
  const closest = near.length
    ? searchCatalog(near[0] as string, {
        limit: 4,
        kinds: ["firearm", "family"],
        hiddenFirearms: [...hidden],
      })
    : [];
  return turn(
    near.length
      ? `I found nothing for "${text}". These may be what you meant.`
      : `I found nothing for "${text}". Check the spelling, or tell me a kind, a caliber or a maker.`,
    {
      cards: cardsFromHits(closest),
      replies: near.length
        ? near.map((s) => reply(s))
        : starterLabels().map((l) => reply(l)),
      actions,
    }
  );
}

function nameSearch(
  text: string,
  hidden: Set<string>,
  lead = ""
): BotTurn | undefined {
  const hits = searchCatalog(text, {
    limit: 12,
    hiddenFirearms: [...hidden],
  });
  if (hits.length === 0) return undefined;
  const first = hits[0] as SearchHit;
  // a lone maker name is a broad request, not a model
  if (first.kind === "maker" && first.brand)
    return narrowTurn({ maker: first.brand, skipped: [] }, hidden);
  const cards = cardsFromHits(hits);
  if (cards.length === 0) return undefined;
  const notices: string[] = [];
  if (hits.some((h) => h.status === "listed"))
    notices.push(
      "Models marked Not yet researched are on file by name only: no specifications, and fit is not verified."
    );
  const some =
    cards.length === 1
      ? "this is the closest match"
      : "these are the closest matches";
  return turn(`${lead}For "${text}", ${some}.`, {
    cards,
    notices,
    replies: [reply("Start over", { command: { kind: "restart" } })],
  });
}

/* -------------------------------------------------------------------------- */
/* Parts and supplies                                                          */
/* -------------------------------------------------------------------------- */

function fitFor(
  firearm: Firearm,
  platformId: PlatformId,
  slotId: string,
  productId: string
): Fit | undefined {
  try {
    if (!isLoaded(platformId)) return undefined;
    const def = platform(platformId);
    const slot = def.slots.find((s) => s.id === slotId);
    const product = slot?.options.find((p) => p.id === productId);
    if (!slot || !product) return undefined;
    const v = verdictForProduct(def, baseBuild(def, firearm.id), slot, product);
    return { state: v.state, headline: v.headline, reason: v.reasons[0]?.text };
  } catch {
    return undefined;
  }
}

async function findParts(
  kind: PartKind,
  hiddenProducts: readonly string[],
  onPlatform?: PlatformId
): Promise<SearchHit[]> {
  const seen = new Map<string, SearchHit>();
  for (const q of kind.queries) {
    const hits = await searchParts(q, {
      limit: 40,
      hiddenProducts: [...hiddenProducts],
    });
    for (const h of hits) {
      if (onPlatform && !(h.platforms ?? []).includes(onPlatform)) continue;
      const known = seen.get(h.id);
      if (!known || known.score < h.score) seen.set(h.id, h);
    }
  }
  return [...seen.values()].sort((a, b) => b.score - a.score);
}

function partCard(
  h: SearchHit,
  opts: {
    firearm?: Firearm;
    openPlatform?: PlatformId;
    platformId?: PlatformId;
  }
): Card | undefined {
  if (!h.product || !h.slot) return undefined;
  const platformId = opts.platformId ?? h.platform;
  if (!platformId) return undefined;
  const price = priceOf(h.product);
  const fit = opts.firearm
    ? fitFor(opts.firearm, platformId, h.slot, h.product.id)
    : undefined;
  return {
    kind: "part",
    productId: h.product.id,
    platform: platformId,
    slotId: h.slot,
    slotLabel: h.subtitle.split(" · ")[0] ?? h.slot,
    title: h.title,
    price: { amount: price.amount, kind: price.kind },
    fit,
    forKind: kindOf(platformId),
    onOpenFirearm: opts.openPlatform === platformId,
    firearmId: opts.firearm?.id,
  };
}

function askForFirearm(kind: PartKind): BotTurn {
  const picks = popularSearches().slice(0, 4);
  return turn(`Which firearm are the ${kind.label} for?`, {
    replies: [
      ...picks.map((p) => reply(p)),
      reply("Any firearm", { text: "Any" }),
    ],
    state: { part: kind.id, asking: "model" },
  });
}

function askWhichModel(
  kind: PartKind,
  brand: string,
  hidden: Set<string>
): BotTurn {
  const lines = familiesOfMaker(brand, [...hidden])
    .filter((l) => l.firearms.length > 0)
    .sort((a, b) => b.firearms.length - a.firearms.length)
    .slice(0, 6);
  return turn(`Which ${brand} are the ${kind.label} for?`, {
    replies: lines.map((l) => reply(l.family)),
    state: { part: kind.id, asking: "model" },
  });
}

const partKindById = (id: string) => PART_KINDS.find((k) => k.id === id);

async function partsTurn(
  kind: PartKind,
  firearm: Firearm | undefined,
  ctx: FinderContext
): Promise<BotTurn> {
  const hiddenProducts = ctx.hiddenProductIds ?? [];
  const openPlatform = ctx.firearm?.platform;
  const hits = await findParts(kind, hiddenProducts, firearm?.platform);
  if (firearm && hits.length === 0)
    return turn(
      `I found no ${kind.label} on file for the ${firearm.brand} ${firearm.model}.`,
      {
        cards: [firearmCard(firearm)],
        replies: [reply("Start over", { command: { kind: "restart" } })],
      }
    );
  const FIT_RANK: Record<CompatState, number> = {
    CONFIRMED: 0,
    UNVERIFIED: 1,
    INCOMPATIBLE: 2,
  };
  const cards = hits
    .slice(0, 30)
    .map((h) => partCard(h, { firearm, openPlatform }))
    .filter((c): c is Card => !!c)
    .sort(
      (x, y) =>
        (x.kind === "part" && x.fit ? FIT_RANK[x.fit.state] : 1) -
        (y.kind === "part" && y.fit ? FIT_RANK[y.fit.state] : 1)
    )
    .slice(0, CARD_LIMIT);
  const notices: string[] = [];
  if (firearm) {
    if (isListed(firearm))
      notices.push(
        "This firearm is on file by name only (Not yet researched), so every fit below is unverified."
      );
    else
      notices.push(
        "Fit comes from the compatibility check. Fit not verified means no source says either way."
      );
  } else {
    notices.push(
      "Each part is drawn for one kind of firearm. Tell me your firearm and I will check the fit."
    );
  }
  return turn(
    firearm
      ? `These are ${kind.label} for the ${firearm.brand} ${firearm.model}.`
      : `These are ${kind.label} on file. I have not checked them against a firearm yet.`,
    {
      cards: firearm ? [firearmCard(firearm), ...cards] : cards,
      notices,
      replies: firearm
        ? [reply("Start over", { command: { kind: "restart" } })]
        : popularSearches()
            .slice(0, 3)
            .map((p) => reply(p)),
      state: firearm ? {} : { part: kind.id, asking: "model" },
    }
  );
}

/** Reads the catalog assistant's reply for the open build into cards. */
function fromAssistant(r: AssistantReply, ctx: FinderContext): BotTurn {
  const cards: Card[] = [];
  const open = ctx.firearm?.platform;
  for (const h of r.products.slice(0, CARD_LIMIT)) {
    const platformId = ctx.assistant?.().platform?.id;
    if (!platformId) continue;
    const price = priceOf(h.product);
    cards.push({
      kind: "part",
      productId: h.product.id,
      platform: platformId,
      slotId: h.slotId,
      slotLabel: h.slotLabel,
      title: partTitle(h.product),
      price: { amount: price.amount, kind: price.kind },
      fit: {
        state: h.verdict.state,
        headline: h.verdict.headline,
        reason: h.verdict.reasons[0]?.text,
      },
      forKind: kindOf(platformId),
      onOpenFirearm: open === platformId || !ctx.firearm,
    });
  }
  for (const i of r.items.slice(0, 3)) {
    const c = supplyCard(i.id);
    if (c) cards.push(c);
  }
  const notices: string[] = [];
  if (cards.some((c) => c.kind === "part" && c.fit?.state === "UNVERIFIED"))
    notices.push(
      "Fit not verified: no source documents this part on your firearm."
    );
  return turn(r.text, {
    cards,
    notices,
    replies: r.suggestions.slice(0, 3).map((s) => reply(s)),
  });
}

const noPlatform = (): BotTurn =>
  turn(
    "Open a firearm in 3D first, then ask me again: fit is always checked against the firearm that is open. Or tell me which one you mean.",
    {
      replies: popularSearches()
        .slice(0, 3)
        .map((s) => reply(s)),
    }
  );

/* -------------------------------------------------------------------------- */
/* Questions for the catalog assistant                                         */
/* -------------------------------------------------------------------------- */

const ENGINE_QUESTION =
  /\b(compatib\w*|fit|fits|fitment|fitting|work with|works with|documented|verified|unverified|how much|price|prices|cost|finish|finishes|colou?r|colours|cerakote|compare|tell me about|barrel length|weigh\w*|msrp|saved builds?|cheaper|cheapest)\b/;

const SIZE_UNIT =
  /^("|in\b|inch|mm\b|cm\b|lbs?\b|oz\b|ounces?|pounds?|rounds?|rds?\b|shots?)/;

/** "under $300", "below 500", "my budget is 400": a price ceiling, not a size. */
export function asksBudget(raw: string): boolean {
  if (/\$\s?\d/.test(raw) || /\bbudget\b/.test(raw)) return true;
  const m = raw.match(
    /\b(?:under|below|less than|at most|up to)\s+[\d,]+(?:\.\d+)?\s*(\S*)/
  );
  return m ? !SIZE_UNIT.test(m[1] ?? "") : false;
}

/** The request with its price ceiling taken out: "$400" is not a model number. */
export function withoutPrice(text: string): string {
  return text
    .replace(
      /\b(?:under|below|less than|cheaper than|at most|up to|within)\s+(\$?)\s*[\d,]+(?:\.\d+)?\s*(\S*)/gi,
      (all, dollar: string, next: string) =>
        !dollar && SIZE_UNIT.test(next.toLowerCase()) ? all : ` ${next}`
    )
    .replace(/\b(?:my |a )?budget(?: is| of)?\s+\$?\s*[\d,]+(?:\.\d+)?/gi, " ")
    .replace(/\$\s*[\d,]+(?:\.\d+)?(?:\s+or (?:less|under))?/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const RESTART =
  /^(start over|reset|new search|begin again|never mind|nevermind|clear)\b/;

/* -------------------------------------------------------------------------- */
/* The turn function                                                           */
/* -------------------------------------------------------------------------- */

function lastState(history: readonly Message[]): ChatState {
  for (let i = history.length - 1; i >= 0; i--) {
    const m = history[i] as Message;
    if (m.from === "bot" && m.turn) return m.turn.state;
  }
  return {};
}

export async function nextTurn(
  history: readonly Message[],
  input: UserInput,
  ctx: FinderContext
): Promise<BotTurn> {
  const hidden = new Set(ctx.hiddenFirearmIds ?? []);
  const prev = lastState(history);

  /* commands */
  if (input.command?.kind === "restart") return openingTurn(ctx);
  if (input.command?.kind === "variants") {
    const f = getFirearm(input.command.firearmId);
    if (!f) return openingTurn(ctx);
    const list = variantsOf(f).filter((v) => !hidden.has(v.id));
    const sorted = groupLines(list)[0]?.members ?? list;
    const shown = sorted.slice(0, SHOW_AT_MOST);
    const notices: string[] = [];
    if (sorted.some(isListed))
      notices.push(
        "Models marked Not yet researched are on file by name only: no specifications, and fit is not verified."
      );
    return turn(
      sorted.length > SHOW_AT_MOST
        ? `The ${familyOf(f)} line has ${sorted.length} variants. Here are the first ${SHOW_AT_MOST}.`
        : `The ${familyOf(f)} line has ${plural(sorted.length, "variant")}.`,
      {
        cards: shown.map(firearmCard),
        notices,
        replies: [reply("Start over", { command: { kind: "restart" } })],
        state: prev,
      }
    );
  }

  const text = input.text.trim().slice(0, 300);
  if (!text) return openingTurn(ctx);
  const norm = searchTokens(text).join(" ");
  const raw = text.toLowerCase();
  if (RESTART.test(norm)) return openingTurn(ctx);

  const help = helpAnswer(raw.replace(/[?!.]+$/, "").replace(/\s+/g, " "));
  if (help) return help;

  // what was asked for, apart from what it may cost
  const plain = asksBudget(raw) ? withoutPrice(text) : text;
  const facets = readFacets(plain, {
    allowBare: prev.asking === "caliber",
    hidden: [...hidden],
  });
  const carriedPart =
    prev.part && prev.asking === "model" ? partKindById(prev.part) : undefined;
  const partKind = facets.part ?? carriedPart;

  /* a price ceiling for parts on the open firearm: the catalog assistant */
  if (asksBudget(raw) && !carriedPart && !facets.types.length) {
    const a = ctx.assistant?.();
    if (a?.platform) {
      const r = ask(text, a);
      if (r.intent === "budget") return fromAssistant(r, ctx);
    }
  }

  /* questions about fit, price or finishes: the catalog assistant */
  if (ENGINE_QUESTION.test(raw) && !carriedPart) {
    const a = ctx.assistant?.();
    if (a?.platform) {
      const r = ask(text, a);
      if (r.intent !== "help") return fromAssistant(r, ctx);
    } else {
      const named =
        facets.remainder.length || facets.maker
          ? nameSearch(
              [...facets.makerTokens, ...facets.remainder].join(" "),
              hidden,
              "Open it in 3D, then ask again and I will check the fit. "
            )
          : undefined;
      if (named) return named;
      return noPlatform();
    }
  }

  /* an answer to "which firearm?" for a part that is waiting */
  if (carriedPart && !facets.part) {
    if (facets.skip && !facets.remainder.length && !facets.maker)
      return partsTurn(carriedPart, undefined, ctx);
    const query =
      [...facets.makerTokens, ...facets.remainder].join(" ") || plain;
    const f = pickFirearm(query, hidden);
    if (f) return partsTurn(carriedPart, f, ctx);
    return askForFirearm(carriedPart);
  }

  /* a part, with or without a named firearm */
  if (partKind) {
    const nameQuery = [...facets.makerTokens, ...facets.remainder].join(" ");
    const a = ctx.assistant?.();
    const openBrand = ctx.firearm?.brand;
    const namesOther =
      nameQuery !== "" &&
      !(facets.maker && facets.maker === openBrand && !facets.remainder.length);
    if (a?.platform && !namesOther) {
      const r = ask(text, a);
      if (r.intent !== "help" && (r.products.length || r.items.length))
        return fromAssistant(r, ctx);
      return partsTurn(partKind, ctx.firearm, ctx);
    }
    if (namesOther) {
      if (facets.maker && !facets.remainder.length)
        return askWhichModel(partKind, facets.maker, hidden);
      const f = pickFirearm(nameQuery, hidden);
      if (f) return partsTurn(partKind, f, ctx);
      return notFound(nameQuery, hidden);
    }
    return askForFirearm(partKind);
  }

  /* ammunition */
  if (facets.ammo) {
    const f = ctx.firearm;
    const items = catalogItems.filter(
      (i) =>
        i.category === "ammunition" &&
        (facets.calibers.length
          ? facets.calibers.includes(i.caliber ?? "")
          : f?.caliber
            ? i.caliber === f.caliber
            : true)
    );
    const cards = items
      .slice(0, CARD_LIMIT)
      .map((i) => supplyCard(i.id))
      .filter((c): c is Card => !!c);
    if (cards.length === 0)
      return turn("I have no ammunition on file for that.", {
        replies: starterLabels().map((l) => reply(l)),
      });
    return turn(
      `Ammunition on file${facets.calibers.length || f?.caliber ? ` for ${facets.caliberLabel ?? f?.caliber}` : ""}. It has no 3D preview.`,
      {
        cards,
        replies: [reply("Start over", { command: { kind: "restart" } })],
      }
    );
  }

  /* answers to the last question, and facets of a new request */
  const mergeable =
    prev.filter &&
    (facets.found || facets.skip) &&
    facets.remainder.length === 0 &&
    !(facets.cls && prev.filter.cls && facets.cls !== prev.filter.cls);
  if (mergeable && prev.filter) {
    const next = mergeFilter(prev.filter, facets, prev.asking);
    return narrowTurn(next, hidden, [], facets.showAll);
  }

  const firearmFacets =
    facets.calibers.length > 0 ||
    facets.types.length > 0 ||
    !!facets.cls ||
    !!facets.size ||
    !!facets.use;

  // names a model: "glock 19 gen 5 mos"
  if (facets.remainder.length > 0 && (!firearmFacets || facets.maker)) {
    const found = nameSearch(plain, hidden);
    if (found) return found;
    if (!firearmFacets) return notFound(text, hidden);
  }

  if (facets.found) {
    const lead =
      facets.remainder.length > 0
        ? [
            `I could not use these words to filter: ${facets.remainder.join(" ")}.`,
          ]
        : [];
    return narrowTurn(filterFrom(facets), hidden, lead, facets.showAll);
  }

  if (facets.remainder.length === 0)
    return turn(
      `Tell me the kind of firearm, a caliber, a maker or a part. ${OPENING}`,
      {
        replies: starterLabels().map((l) => reply(l)),
      }
    );

  return notFound(text, hidden);
}

/** The firearm a person means by a short name, or undefined. */
function pickFirearm(query: string, hidden: Set<string>): Firearm | undefined {
  const hits = searchCatalog(query, {
    limit: 6,
    kinds: ["firearm", "family"],
    hiddenFirearms: [...hidden],
  });
  const first = hits[0];
  return first?.firearm;
}

/* -------------------------------------------------------------------------- */
/* The lookup agent's outcome                                                  */
/* -------------------------------------------------------------------------- */

/** Turns the lookup agent's outcome into a reply, stating exactly what happened. */
export function lookupTurn(result: LookupResult): BotTurn {
  if (
    result.firearm &&
    result.status !== "unavailable" &&
    result.status !== "not-found"
  ) {
    return turn(result.message, {
      cards: [firearmCard(result.firearm)],
      notices:
        result.status === "found-live"
          ? [
              "Researched just now: the sources are listed on the firearm's details.",
            ]
          : [],
    });
  }
  const cards = cardsFromHits(result.alternatives);
  return turn(
    result.status === "unavailable"
      ? `${result.message} Nothing was researched.`
      : result.message,
    {
      cards,
      replies: [reply("Start over", { command: { kind: "restart" } })],
      notices: cards.length
        ? ["These are the closest matches already in the catalog."]
        : [],
    }
  );
}

/** For tests: a context with nothing open. */
export const EMPTY_CONTEXT: FinderContext = { screen: "home" };

/** A plain bot message with optional quick replies, for the interface's own notes. */
export function noteTurn(text: string, replies: string[] = []): BotTurn {
  return turn(text, { replies: replies.map((l) => reply(l)) });
}
