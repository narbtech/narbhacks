/**
 * Pure pieces of the firearm lookup shared by the browser client and the
 * server agent: query limits, the "is this a confident local match" rule,
 * the excluded-class check and record ids. No network, no SDK, no state.
 */
import { z } from "zod";
import { firearms } from "../catalog";
import { type SearchHit, searchCatalog } from "../catalog/search";
import { AgentStep, type Firearm } from "../contracts";

/** Longest query the lookup accepts (the route rejects longer ones). */
export const MAX_QUERY_LENGTH = 120;
/** Closest stored matches returned with every result. */
export const ALTERNATIVES = 6;

const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9.]+/g, " ")
    .trim();
const tokensOf = (s: string) => norm(s).split(" ").filter(Boolean);

/** Cache key: same question whatever the spacing, case or punctuation. */
export function normaliseQuery(q: string): string {
  return norm(q).replace(/\s+/g, " ");
}

/** Closest firearms in the stored catalog, best first. */
export function closestMatches(query: string): SearchHit[] {
  return searchCatalog(query, { kinds: ["firearm"], limit: ALTERNATIVES });
}

/** Does query token `q` name identity token `t`? Prefix match, or the digits of a joined token ("gen 5" vs "gen5"). */
function covers(q: string, t: string): boolean {
  return t.startsWith(q) || (/^\d/.test(q) && t.endsWith(q));
}

/**
 * The stored firearm a query unambiguously names, or undefined.
 *
 * Confident means: every query token names part of the firearm (brand, model,
 * line, generation, variant or caliber), and that firearm is either the only
 * such hit or leaves clearly less of its own name unmatched than the
 * runner-up. "glock" or "glock 19" match many records equally and are not
 * confident for any one of them; "glock 19 gen5 mos" is.
 */
export function confidentMatch(query: string): Firearm | undefined {
  const q = tokensOf(query);
  if (q.length === 0) return undefined;
  const hits = searchCatalog(query, { kinds: ["firearm"], limit: 60 });
  const scored: { f: Firearm; extra: number; named: number }[] = [];
  for (const h of hits) {
    const f = h.firearm;
    if (!f || h.kind !== "firearm") continue;
    const brand = new Set(tokensOf(f.brand));
    // the model's own name, without the maker's name
    const name = new Set(
      tokensOf(`${f.model} ${f.generation ?? ""} ${f.variant ?? ""}`).filter(
        (t) => !brand.has(t)
      )
    );
    const all = new Set([
      ...name,
      ...brand,
      ...tokensOf(`${f.family ?? ""} ${f.caliber}`),
    ]);
    if (!q.every((t) => [...all].some((a) => covers(t, a)))) continue;
    const covered = [...name].filter((t) => q.some((x) => covers(x, t)));
    scored.push({
      f,
      extra: name.size - covered.length,
      named: covered.length,
    });
  }
  if (scored.length === 0) return undefined;
  scored.sort((a, b) => a.extra - b.extra);
  const [best, next] = scored;
  // the query has to name the model itself, not just the maker or the line
  if (!best || best.named === 0) return undefined;
  if (!next) return best.f;
  // several candidates: only a query that names all of one model, and not all of the next
  if (best.extra === 0 && next.extra > 0) return best.f;
  return undefined;
}

/**
 * Classes the catalog never carries: select-fire and machine guns,
 * destructive devices, unfinished receivers and frames, conversion devices.
 */
const EXCLUDED = new RegExp(
  `(?<![a-z0-9])(${[
    "select[- ]?fire",
    "selective[- ]fire",
    "full[- ]?auto(?:matic)?",
    "fully[- ]automatic",
    "machine[- ]?guns?",
    "sub[- ]?machine[- ]?guns?",
    "auto[- ]?sears?",
    "lightning[- ]links?",
    "conversion (?:kits?|devices?)",
    "(?:glock|auto|giggle) switch(?:es)?",
    "switch(?:es)? for (?:a )?glock",
    "forced[- ]reset(?: triggers?)?",
    "frt",
    "drop[- ]in auto",
    "80 ?%",
    "eighty[- ]percent",
    "unfinished (?:lowers?|receivers?|frames?)",
    "receiver blanks?",
    "ghost guns?",
    "destructive devices?",
    "grenades?",
    "(?:rocket|grenade) launchers?",
    "bump[- ]?stocks?",
  ].join("|")})(?![a-z0-9])`,
  "i"
);

/** True when the text names an excluded class. */
export function isExcludedText(text: string): boolean {
  return EXCLUDED.test(text.toLowerCase());
}

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9.]+/g, "-")
    .replace(/^[-.]+|[-.]+$/g, "")
    .replace(/-{2,}/g, "-");

/** Id for an agent-found record. Never collides with a seeded id. */
export function agentFirearmId(parts: {
  brand: string;
  model: string;
  variant?: string;
}): string {
  const base = slug(`${parts.brand} ${parts.model} ${parts.variant ?? ""}`);
  return `agent-${base || "firearm"}`.slice(0, 96).replace(/[-.]+$/, "");
}

/** The seeded "listed" record (name on file, no specifications) with this brand and model. */
export function listedRecordFor(
  brand: string,
  model: string
): Firearm | undefined {
  const b = normaliseQuery(brand);
  const m = normaliseQuery(model);
  if (!b || !m) return undefined;
  return firearms.find(
    (f) =>
      f.status === "listed" &&
      f.origin !== "agent" &&
      normaliseQuery(f.brand) === b &&
      normaliseQuery(f.model) === m
  );
}

/** Shape of the route's answer, as the browser re-checks it. The firearm is re-validated separately. */
export const LookupResponse = z.object({
  status: z.enum(["found-local", "found-live", "not-found", "unavailable"]),
  mode: z.enum(["demo", "live"]),
  query: z.string(),
  firearm: z.unknown().optional(),
  steps: z.array(AgentStep).default([]),
  message: z.string().max(500),
  supersedes: z.string().optional(),
});
