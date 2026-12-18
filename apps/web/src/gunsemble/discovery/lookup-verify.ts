/**
 * The firearm lookup's verification gate. Deterministic code, not a model.
 *
 * The research model's reply is untrusted. A record is accepted only when:
 *  (a) it parses against the `Firearm` schema as `status: "researched"`;
 *  (b) every source URL is one the web search tool returned in this run
 *      (others are fabricated and dropped; no surviving source, no record);
 *  (c) its type is a catalog type;
 *  (d) it is not in an excluded class.
 * Each specification must be supported by page text the tools returned in
 * this run (search result titles, cited passages, fetched pages): either the
 * value itself appears there in context, or the model's quoted `evidence`
 * appears there verbatim and states the value. Anything else is stripped.
 * Nothing is ever filled in from the model's own knowledge.
 */
import {
  FIREARM_TYPE_IDS,
  Firearm,
  type FirearmTypeId,
  type RegulatoryTag,
  type SourceRef,
} from "../contracts";
import { FirearmRecordFindings } from "./agents";
import { extractJson, normaliseUrl, searchedUrls } from "./live-support";
import { agentFirearmId, isExcludedText } from "./lookup-shared";

/** What the tools returned in this run: the only ground truth the gate accepts. */
export interface CapturedEvidence {
  /** Normalised URLs the web search tool returned. */
  urls: Set<string>;
  /** Normalised URL -> page text the tools returned for it. */
  text: Map<string, string[]>;
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

/**
 * Collect the URLs and text the tools returned from a run's content blocks.
 * Only tool result blocks and the server's own citations count; text the
 * model wrote never does.
 */
export function captureEvidence(
  content: readonly unknown[],
  into?: CapturedEvidence
): CapturedEvidence {
  const ev: CapturedEvidence = into ?? { urls: new Set(), text: new Map() };
  for (const u of searchedUrls(content)) ev.urls.add(u);
  const add = (url: unknown, text: unknown) => {
    if (typeof url !== "string" || typeof text !== "string" || !text) return;
    const n = normaliseUrl(url);
    if (!n) return;
    const list = ev.text.get(n) ?? [];
    list.push(text);
    ev.text.set(n, list);
  };
  for (const block of content) {
    if (!isRecord(block)) continue;
    if (block.type === "web_search_tool_result" && Array.isArray(block.content))
      for (const r of block.content)
        if (isRecord(r)) add(r.url, typeof r.title === "string" ? r.title : "");
    if (block.type === "web_fetch_tool_result" && isRecord(block.content)) {
      const doc = block.content.content;
      if (isRecord(doc) && isRecord(doc.source) && doc.source.type === "text")
        add(block.content.url, doc.source.data);
    }
    if (block.type === "text" && Array.isArray(block.citations))
      for (const c of block.citations)
        if (isRecord(c) && c.type === "web_search_result_location")
          add(c.url, c.cited_text);
  }
  return ev;
}

/* ------------------------------------------------------------------ */
/* matching                                                            */
/* ------------------------------------------------------------------ */

/** Lowercase, plain punctuation, no thousands separators, single spaces. */
export function normText(s: string): string {
  return s
    .toLowerCase()
    .replace(/[‘’“”]/g, "'")
    .replace(/[‐-―]/g, "-")
    .replace(/×/g, "x")
    .replace(/(\d),(?=\d{3}\b)/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

interface Page {
  url: string;
  text: string;
}

function pagesOf(ev: CapturedEvidence): Page[] {
  const out: Page[] = [];
  for (const [url, texts] of ev.text) {
    // text is only evidence when it belongs to a page the search returned
    if (!ev.urls.has(url)) continue;
    for (const t of texts) out.push({ url, text: normText(t) });
  }
  return out;
}

const NUM = /\d+(?:\.\d+)?/g;

/**
 * Does `text` state `value` as a number in the right context? Either the
 * label comes before it in the same clause ("Barrel length: 4.0") or the
 * unit follows it ("4.0-inch barrel", "24 oz").
 */
function statesNumber(
  text: string,
  value: number,
  label: RegExp,
  unit: RegExp | null,
  alt?: (n: number, after: string) => boolean
): boolean {
  for (const m of text.matchAll(NUM)) {
    const n = Number(m[0]);
    const at = m.index ?? 0;
    // the clause the number sits in: back to the last separator, at most 40 characters
    const before =
      text
        .slice(Math.max(0, at - 40), at)
        .split(/[;|\n]|\.\s|,\s/)
        .pop() ?? "";
    const after = text.slice(at + m[0].length, at + m[0].length + 20);
    if (!label.test(before) && !(unit?.test(after) ?? false)) continue;
    if (Math.abs(n - value) < 0.005) return true;
    if (alt?.(n, after)) return true;
  }
  return false;
}

function statesString(text: string, value: string): boolean {
  const v = normText(value);
  return v.length > 0 && text.includes(v);
}

type Check = (text: string) => boolean;

/**
 * The page that supports a value, or null. First the value in the captured
 * text; failing that, the model's quoted evidence found verbatim in the
 * captured text and itself stating the value.
 */
function supportingPage(
  pages: Page[],
  check: Check,
  evidence: string | undefined
): Page | null {
  for (const p of pages) if (check(p.text)) return p;
  const e = evidence ? normText(evidence) : "";
  if (e.length < 6 || !check(e)) return null;
  for (const p of pages) if (p.text.includes(e)) return p;
  return null;
}

const lbToOz = (n: number, after: string) =>
  /^\s*(lb|lbs|pound)/.test(after) ? n * 16 : Number.NaN;

const SPEC_CHECKS = {
  caliber:
    (v: string): Check =>
    (t) =>
      statesString(t, v),
  action:
    (v: string): Check =>
    (t) =>
      statesString(t, v),
  capacity: (v: string): Check => {
    const first = Number(v.match(/\d+/)?.[0] ?? Number.NaN);
    if (!Number.isFinite(first)) return (t) => statesString(t, v);
    return (t) =>
      statesNumber(
        t,
        first,
        /capacity|magazine|\bmag\b/,
        /^\s*(\+\s*1\s*)?(-?\s*)?(rounds?|rds?\b|shells?|shots?)/
      );
  },
  barrelLengthIn:
    (v: number): Check =>
    (t) =>
      statesNumber(
        t,
        v,
        /barrel/,
        /^\s*(?:"|''|in\.?|inch(?:es)?|-inch)\s*barrel/
      ),
  weightOz:
    (v: number): Check =>
    (t) =>
      statesNumber(
        t,
        v,
        /weigh/,
        /^\s*(oz\b|ounces?|lbs?\b|pounds?)/,
        (n, after) => Math.abs(lbToOz(n, after) - v) <= 0.6
      ),
  msrpUsd:
    (v: number): Check =>
    (t) =>
      statesNumber(t, v, /\$\s*$|msrp|price|retail/, /^\s*usd\b/),
} as const;

const SPEC_LABEL = {
  caliber: "Caliber",
  action: "Action",
  capacity: "Capacity",
  barrelLengthIn: "Barrel length",
  weightOz: "Weight",
  msrpUsd: "MSRP",
} as const;

/* ------------------------------------------------------------------ */
/* the gate                                                            */
/* ------------------------------------------------------------------ */

export interface GateContext {
  today: string;
  /** Inferred manufacturer domain; a source on it counts as the manufacturer's. */
  manufacturerDomain?: string;
  /** The customer's query, checked for excluded classes too. */
  query?: string;
}

export interface GateReport {
  droppedSources: number;
  strippedSpecs: string[];
}

export type GateResult =
  | { ok: true; firearm: Firearm; report: GateReport }
  | { ok: false; reason: string; report: GateReport };

function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return "";
  }
}

const onDomain = (host: string, domain?: string) => {
  const d = domain?.replace(/^www\./, "").toLowerCase();
  return !!d && (host === d || host.endsWith(`.${d}`));
};

function regulatoryFor(
  type: FirearmTypeId,
  capacity: string | undefined
): RegulatoryTag[] {
  const tags: RegulatoryTag[] = [];
  if (type.startsWith("handgun.")) tags.push("firearm.handgun");
  if (type.startsWith("shotgun.")) tags.push("firearm.shotgun");
  if (type.startsWith("rifle.")) tags.push("firearm.rifle");
  if (
    [
      "rifle.ar",
      "rifle.ar10",
      "rifle.modern",
      "rifle.ak",
      "rifle.bullpup",
      "rifle.classic",
      "rifle.pcc",
    ].includes(type)
  )
    tags.push("firearm.semi-auto-rifle");
  const n = Number(capacity?.match(/\d+/)?.[0] ?? 0);
  if (n > 10) tags.push("magazine.over-10");
  if (n > 15) tags.push("magazine.over-15");
  return tags;
}

/** Summaries that read as instructions are not summaries. */
const INSTRUCTIONAL =
  /\b(step \d|how to (install|convert|modify|build)|to convert it|you can (convert|modify))\b/i;

/** Run the gate over the research reply text and what the tools returned. */
export function verifyFindings(
  replyText: string,
  ev: CapturedEvidence,
  ctx: GateContext
): GateResult {
  const report: GateReport = { droppedSources: 0, strippedSpecs: [] };
  const fail = (reason: string): GateResult => ({ ok: false, reason, report });

  const raw = extractJson(replyText);
  if (raw === undefined) return fail("the reply held no record");
  const parsed = FirearmRecordFindings.safeParse(raw);
  if (!parsed.success) return fail("the reply did not match the record shape");
  const f = parsed.data;

  // (d) excluded classes: the model's own flag, and the words themselves
  const words = [
    ctx.query ?? "",
    f.brand,
    f.model,
    f.family ?? "",
    f.generation ?? "",
    f.variant ?? "",
    f.action?.value ?? "",
    f.summary,
  ].join(" ");
  if (f.excluded || isExcludedText(words))
    return fail("the item is in a class the catalog does not carry");
  if (!f.found) return fail("no page for this exact model was found");

  // (c) type
  if (!(FIREARM_TYPE_IDS as readonly string[]).includes(f.type))
    return fail(`"${f.type.slice(0, 40)}" is not a catalog type`);
  const type = f.type as FirearmTypeId;

  // (b) sources: only URLs the search tool returned
  const sources: SourceRef[] = [];
  const seen = new Set<string>();
  const sourceFor = (
    url: string,
    given?: (typeof f.sources)[number]
  ): SourceRef | null => {
    const n = normaliseUrl(url);
    if (!n || !ev.urls.has(n) || !n.startsWith("https://")) return null;
    const host = hostOf(n);
    const kind: SourceRef["kind"] = onDomain(host, ctx.manufacturerDomain)
      ? "manufacturer"
      : given?.kind === "retailer"
        ? "retailer"
        : given?.kind === "manufacturer" && !ctx.manufacturerDomain
          ? "manufacturer"
          : "other";
    return {
      url: n,
      publisher: given?.publisher?.trim() || host,
      kind,
      ...(given?.title ? { title: given.title } : {}),
      retrievedAt: ctx.today,
    };
  };
  for (const s of f.sources) {
    const ref = sourceFor(s.url, s);
    if (!ref) {
      report.droppedSources++;
      continue;
    }
    if (seen.has(ref.url)) continue;
    seen.add(ref.url);
    sources.push(ref);
  }
  if (sources.length === 0)
    return fail(
      "no cited source was a page the search returned in this lookup"
    );

  // specifications: keep only what the captured text supports
  const pages = pagesOf(ev);
  const specs: { label: string; value: string; source?: SourceRef }[] = [];
  const kept: Partial<{
    caliber: string;
    action: string;
    capacity: string;
    barrelLengthIn: number;
    weightOz: number;
    msrpUsd: number;
  }> = {};
  const keep = <K extends keyof typeof SPEC_CHECKS>(
    key: K,
    stated: { value: string | number; evidence?: string } | undefined,
    show: (v: never) => string
  ) => {
    if (!stated) return;
    const check = (SPEC_CHECKS[key] as (v: unknown) => Check)(stated.value);
    const page = supportingPage(pages, check, stated.evidence);
    if (!page) {
      report.strippedSpecs.push(SPEC_LABEL[key]);
      return;
    }
    (kept as Record<string, unknown>)[key] = stated.value;
    let source = sources.find((s) => s.url === page.url);
    if (!source) {
      const extra = sourceFor(page.url);
      if (extra) {
        sources.push(extra);
        source = extra;
      }
    }
    specs.push({
      label: SPEC_LABEL[key],
      value: show(stated.value as never),
      ...(source ? { source } : {}),
    });
  };
  keep("caliber", f.caliber, (v: string) => v);
  keep("action", f.action, (v: string) => v);
  keep("capacity", f.capacity, (v: string) => v);
  keep("barrelLengthIn", f.barrelLengthIn, (v: number) => `${v} in`);
  keep("weightOz", f.weightOz, (v: number) => `${v} oz`);
  keep("msrpUsd", f.msrpUsd, (v: number) => `$${v}`);

  const summary = f.summary.trim();
  if (INSTRUCTIONAL.test(summary))
    return fail(
      "the summary read as instructions, which the catalog never carries"
    );

  const listings = sources
    .filter((s) => s.kind === "manufacturer")
    .slice(0, 1)
    .map((s) => ({
      retailerId:
        hostOf(s.url)
          .replace(/[^a-z0-9.-]/g, "-")
          .replace(/^[-.]+/, "") || "manufacturer",
      kind: "manufacturer-page" as const,
      url: s.url,
      ...(s.title ? { title: s.title } : {}),
      foundBy: "firearms",
      checkedAt: ctx.today,
    }));

  // (a) the record must validate as researched (needs caliber, action, summary, a source)
  const record = Firearm.safeParse({
    id: agentFirearmId(f),
    brand: f.brand.trim(),
    model: f.model.trim(),
    ...(f.family ? { family: f.family } : {}),
    ...(f.generation ? { generation: f.generation } : {}),
    ...(f.variant ? { variant: f.variant } : {}),
    type,
    status: "researched",
    caliber: kept.caliber ?? "",
    action: kept.action ?? "",
    ...(kept.capacity ? { capacity: kept.capacity } : {}),
    ...(kept.barrelLengthIn ? { barrelLengthIn: kept.barrelLengthIn } : {}),
    ...(kept.weightOz ? { weightOz: kept.weightOz } : {}),
    ...(kept.msrpUsd ? { msrpUsd: kept.msrpUsd } : {}),
    summary,
    regulatory: regulatoryFor(type, kept.capacity),
    specs,
    sources,
    listings,
    lastVerified: ctx.today,
    origin: "agent",
  });
  if (!record.success) {
    const first = record.error.issues[0];
    const field = first?.path.join(".") || "record";
    return fail(
      field === "caliber" || field === "action"
        ? `the source did not state the ${field}`
        : `the record did not validate (${field}: ${first?.message})`
    );
  }
  return { ok: true, firearm: record.data, report };
}
