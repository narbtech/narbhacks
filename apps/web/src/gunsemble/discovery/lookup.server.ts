/**
 * Firearm lookup agent (server only): researches a firearm that is not in
 * the stored catalog, live, and returns a sourced catalog record.
 *
 *   identify  (fast model, no tools)   which exact make and model, which type
 *   research  (balanced model, search) the official product page, specs as stated
 *   verify    (code, not a model)      lookup-verify.ts: sources and specs checked
 *                                      against what the tools returned this run
 *
 * Model output is untrusted. The record is never registered in this server
 * process (it is shared by every visitor); the browser registers it.
 *
 * Never import this from client code: it reads ANTHROPIC_API_KEY through the SDK.
 */
import { retailers } from "../catalog";
import { type AgentStep, FIREARM_TYPE_IDS } from "../contracts";
import {
  AGENTS,
  FIREARM_LOOKUP_RESEARCHER,
  FirearmIdentification,
} from "./agents";
import {
  callModel,
  LiveRateLimitError,
  type ModelClient,
  sdkClient,
} from "./live-provider.server";
import {
  type BudgetLimits,
  extractJson,
  RateLimiter,
  RunBudget,
  TtlCache,
  textOf,
} from "./live-support";
import type { LookupResult } from "./lookup";
import {
  closestMatches,
  confidentMatch,
  isExcludedText,
  listedRecordFor,
  MAX_QUERY_LENGTH,
  normaliseQuery,
} from "./lookup-shared";
import {
  type CapturedEvidence,
  captureEvidence,
  verifyFindings,
} from "./lookup-verify";

if (typeof window !== "undefined") {
  throw new Error(
    "lookup.server is server-only; import it from route handlers."
  );
}

/* ------------------------------------------------------------------ */
/* limits                                                              */
/* ------------------------------------------------------------------ */

/** Research passes: the manufacturer's domain first, then the open web. */
export const MAX_RESEARCH_ATTEMPTS = 2;
/** Continuations through pause_turn per research pass. */
export const MAX_CONTINUATIONS = 2;
/** Hard ceiling on model API calls in one lookup: identify + research passes. */
export const MAX_MODEL_CALLS =
  1 + MAX_RESEARCH_ATTEMPTS * (1 + MAX_CONTINUATIONS);
/** Web searches allowed per research pass. */
export const MAX_SEARCHES_PER_ATTEMPT = 4;
/** Page fetches allowed per research pass (only pages the search returned are evidence). */
export const MAX_FETCHES_PER_ATTEMPT = 2;
export const IDENTIFY_MAX_TOKENS = 1_024;
export const RESEARCH_MAX_TOKENS = 6_000;
export const LOOKUP_BUDGET: BudgetLimits = {
  maxInputTokens: 250_000,
  maxOutputTokens: 20_000,
  maxCostUsd: 0.75,
};
/** Live lookups per caller, and across the process, per minute. */
export const RATE_PER_CALLER = 3;
export const RATE_GLOBAL = 12;
export const CACHE_TTL_MS = 6 * 60 * 60_000;

/* ------------------------------------------------------------------ */

export interface FirearmLookupOptions {
  client?: ModelClient;
  now?: () => number;
  budget?: BudgetLimits;
  rate?: { perCaller: number; global: number; windowMs: number };
  cacheTtlMs?: number;
}

export interface RunLookupOptions {
  signal?: AbortSignal;
  /** Called with every step as it changes. */
  onStep?: (steps: AgentStep[]) => void;
  /** Rate-limit key for the caller (for example the client address). */
  rateKey?: string;
  /** Research even when the stored catalog has a match (a "listed" record). */
  forceLive?: boolean;
}

const HOSTNAME = /^(?=.{4,80}$)([a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/;

/** The maker's own domain, from the manufacturers on file, else the model's suggestion if well formed. */
function manufacturerDomain(
  brand: string,
  suggested?: string
): string | undefined {
  const b = normaliseQuery(brand);
  const known = retailers.find(
    (r) =>
      r.type === "manufacturer" &&
      r.domain &&
      (normaliseQuery(r.name) === b ||
        normaliseQuery(r.name).startsWith(`${b} `))
  );
  if (known?.domain) return known.domain.replace(/^www\./, "").toLowerCase();
  const s = suggested
    ?.trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/\/.*$/, "")
    .replace(/^www\./, "");
  return s && HOSTNAME.test(s) ? s : undefined;
}

export function createFirearmLookup(opts: FirearmLookupOptions = {}) {
  const now = opts.now ?? Date.now;
  const windowMs = opts.rate?.windowMs ?? 60_000;
  const perCaller = new RateLimiter(
    opts.rate?.perCaller ?? RATE_PER_CALLER,
    windowMs,
    now
  );
  const global = new RateLimiter(
    opts.rate?.global ?? RATE_GLOBAL,
    windowMs,
    now
  );
  const cache = new TtlCache<LookupResult>(
    opts.cacheTtlMs ?? CACHE_TTL_MS,
    300,
    now
  );
  let client = opts.client;
  const getClient = () => {
    client ??= sdkClient();
    return client;
  };

  return async function run(
    query: string,
    o: RunLookupOptions = {}
  ): Promise<LookupResult> {
    const q = query.trim();
    const alternatives = closestMatches(q);
    const base = { mode: "live" as const, query: q, alternatives };
    if (q.length < 2 || q.length > MAX_QUERY_LENGTH)
      return {
        ...base,
        status: "not-found",
        steps: [],
        message: `Search by make and model, in up to ${MAX_QUERY_LENGTH} characters.`,
      };

    if (!o.forceLive) {
      const local = confidentMatch(q);
      if (local)
        return {
          ...base,
          status: "found-local",
          firearm: local,
          steps: [],
          message: `${local.brand} ${local.model} is in the catalog.`,
        };
    }

    if (isExcludedText(q))
      return {
        ...base,
        status: "not-found",
        steps: [],
        message:
          "Gunsemble only catalogs firearms in ordinary retail sale, so it does not look that up.",
      };

    const key = `${normaliseQuery(q)}${o.forceLive ? "|live" : ""}`;
    const hit = cache.get(key);
    if (hit) return { ...structuredClone(hit), alternatives };

    if (!perCaller.tryTake(o.rateKey ?? "anonymous") || !global.tryTake())
      throw new LiveRateLimitError();

    const stamp = () => new Date(now()).toISOString();
    const today = stamp().slice(0, 10);
    const steps: AgentStep[] = [
      {
        agentId: "firearm-identify",
        title: "Identify the firearm",
        status: "queued",
      },
      {
        agentId: "firearms",
        title: "Find the manufacturer's page",
        status: "queued",
      },
      {
        agentId: "source-verify",
        title: "Check every source and specification",
        status: "queued",
      },
    ];
    const emit = () => o.onStep?.(structuredClone(steps));
    const setStep = (i: number, patch: Partial<AgentStep>) => {
      const s = steps[i];
      if (!s) return;
      if (patch.status === "running") patch.startedAt = stamp();
      if (
        patch.status &&
        patch.status !== "running" &&
        patch.status !== "queued"
      )
        patch.finishedAt = stamp();
      Object.assign(s, patch);
      emit();
    };
    const skipRest = (from: number, why: string) => {
      for (let i = from; i < steps.length; i++)
        if (steps[i]?.status === "queued")
          setStep(i, { status: "skipped", summary: why });
    };
    const finish = (
      r: Omit<LookupResult, "steps" | "mode" | "query" | "alternatives">,
      cacheIt: boolean
    ) => {
      const result: LookupResult = {
        ...base,
        ...r,
        steps: structuredClone(steps),
      };
      if (cacheIt) cache.set(key, structuredClone(result));
      return result;
    };
    const budget = new RunBudget(opts.budget ?? LOOKUP_BUDGET);
    let calls = 0;

    try {
      /* identify ------------------------------------------------------ */
      setStep(0, { status: "running" });
      const candidates = alternatives
        .filter((h) => h.firearm)
        .slice(0, 8)
        .map((h) => `- ${h.id}: ${h.title}`)
        .join("\n");
      const idOut = await callModel(getClient(), budget, {
        tier: AGENTS["firearm-identify"].tier,
        system: AGENTS["firearm-identify"].instructions,
        prompt: [
          `Customer's search: ${JSON.stringify(q)}`,
          candidates
            ? `Stored firearms that partly match:\n${candidates}`
            : "No stored firearm matches.",
          o.forceLive
            ? "The customer asked for live research: do not answer catalog-match."
            : "",
        ]
          .filter(Boolean)
          .join("\n\n"),
        maxOutputTokens: IDENTIFY_MAX_TOKENS,
        maxContinuations: 0,
        signal: o.signal,
      });
      if (idOut.kind === "budget") throw new Error("budget");
      calls += idOut.calls;
      const ident =
        idOut.last.stop_reason === "refusal"
          ? undefined
          : FirearmIdentification.safeParse(
              extractJson(textOf(idOut.last.content))
            ).data;
      if (!ident) {
        setStep(0, {
          status: "failed",
          summary: "Could not tell which firearm was meant.",
        });
        skipRest(1, "Not run: no firearm was identified.");
        return finish(
          {
            status: "not-found",
            message:
              "That search could not be matched to one firearm model. Try the maker and the model name.",
          },
          true
        );
      }
      if (ident.verdict === "catalog-match" && !o.forceLive) {
        const pick = alternatives.find(
          (h) => h.firearm && h.id === ident.catalogId
        )?.firearm;
        if (pick) {
          setStep(0, {
            status: "done",
            summary: `Matched ${pick.brand} ${pick.model} in the stored catalog.`,
          });
          skipRest(1, "Not needed: the firearm is in the stored catalog.");
          return finish(
            {
              status: "found-local",
              firearm: pick,
              message: `${pick.brand} ${pick.model} is in the catalog.`,
            },
            true
          );
        }
      }
      if (
        ident.verdict === "excluded" ||
        ident.verdict === "not-a-firearm" ||
        ident.verdict === "unclear" ||
        !ident.brand ||
        !ident.model
      ) {
        const message =
          ident.verdict === "excluded"
            ? "Gunsemble only catalogs firearms in ordinary retail sale, so it does not look that up."
            : ident.verdict === "unclear"
              ? "That search could mean more than one model. Add the model name or number."
              : "That search did not name a firearm model.";
        setStep(0, { status: "done", summary: message });
        skipRest(1, "Not run: no single firearm to research.");
        return finish({ status: "not-found", message }, true);
      }
      const type = ident.type ?? "";
      if (!(FIREARM_TYPE_IDS as readonly string[]).includes(type)) {
        setStep(0, {
          status: "failed",
          summary: "The firearm could not be filed under a catalog type.",
        });
        skipRest(1, "Not run: no catalog type.");
        return finish(
          {
            status: "not-found",
            message:
              "That firearm does not fit any type the configurator can show.",
          },
          true
        );
      }
      const name = `${ident.brand} ${ident.model}`;
      if (isExcludedText(`${name} ${ident.variant ?? ""}`)) {
        setStep(0, { status: "done", summary: "Excluded class." });
        skipRest(1, "Not run: excluded class.");
        return finish(
          {
            status: "not-found",
            message:
              "Gunsemble only catalogs firearms in ordinary retail sale, so it does not look that up.",
          },
          true
        );
      }
      const domain = manufacturerDomain(ident.brand, ident.manufacturerDomain);
      setStep(0, {
        status: "done",
        summary: `Looking for the ${name}${domain ? ` on ${domain}` : ""}.`,
      });

      /* research + verify -------------------------------------------- */
      const evidence: CapturedEvidence = { urls: new Set(), text: new Map() };
      const passes = domain ? [domain, undefined] : [undefined];
      let lastReason = "nothing was found";
      let searches = 0;
      for (const [i, onlyDomain] of passes
        .slice(0, MAX_RESEARCH_ATTEMPTS)
        .entries()) {
        if (calls >= MAX_MODEL_CALLS) break;
        setStep(1, {
          status: "running",
          summary: onlyDomain
            ? `Searching ${onlyDomain}.`
            : "Searching the web.",
        });
        const allowed = onlyDomain ? { allowed_domains: [onlyDomain] } : {};
        const out = await callModel(getClient(), budget, {
          tier: FIREARM_LOOKUP_RESEARCHER.tier,
          system: FIREARM_LOOKUP_RESEARCHER.instructions,
          prompt: [
            `Today is ${today}.`,
            `Firearm: ${name}${ident.generation ? `, ${ident.generation}` : ""}${ident.variant ? `, ${ident.variant}` : ""}.`,
            `Catalog type suggested: ${type}.`,
            onlyDomain
              ? `Search only the manufacturer's site, ${onlyDomain}.`
              : "Search the manufacturer's site first, then established retailers.",
          ].join("\n"),
          maxOutputTokens: RESEARCH_MAX_TOKENS,
          maxContinuations: Math.min(
            MAX_CONTINUATIONS,
            MAX_MODEL_CALLS - calls - 1
          ),
          tools: [
            {
              type: "web_search_20260209",
              name: "web_search",
              max_uses: MAX_SEARCHES_PER_ATTEMPT,
              ...allowed,
            },
            {
              type: "web_fetch_20260209",
              name: "web_fetch",
              max_uses: MAX_FETCHES_PER_ATTEMPT,
              max_content_tokens: 8_000,
              ...allowed,
            },
          ],
          signal: o.signal,
        });
        if (out.kind === "budget") {
          lastReason = `the lookup's ${out.reason}`;
          break;
        }
        calls += out.calls;
        searches += out.usage.webSearches;
        captureEvidence(out.content, evidence);
        if (out.last.stop_reason === "refusal") {
          lastReason = "the model declined this request";
          continue;
        }
        setStep(1, {
          status: "done",
          summary: `Searched ${searches} time${searches === 1 ? "" : "s"}; ${evidence.urls.size} page${evidence.urls.size === 1 ? "" : "s"} returned.`,
        });
        setStep(2, { status: "running" });
        const gate = verifyFindings(textOf(out.last.content), evidence, {
          today,
          manufacturerDomain: domain,
          query: q,
        });
        const notes = [
          gate.report.droppedSources
            ? `${gate.report.droppedSources} cited page${gate.report.droppedSources === 1 ? "" : "s"} dropped: the search never returned ${gate.report.droppedSources === 1 ? "it" : "them"}.`
            : "",
          gate.report.strippedSpecs.length
            ? `Removed as not stated by a source: ${gate.report.strippedSpecs.join(", ")}.`
            : "",
        ]
          .filter(Boolean)
          .join(" ");
        if (gate.ok) {
          const f = gate.firearm;
          setStep(2, {
            status: "done",
            summary:
              `Accepted with ${f.sources.length} source${f.sources.length === 1 ? "" : "s"}. ${notes}`.trim(),
          });
          const supersedes = listedRecordFor(f.brand, f.model)?.id;
          const publisher = f.sources[0]?.publisher ?? "the source";
          return finish(
            {
              status: "found-live",
              firearm: f,
              ...(supersedes ? { supersedes } : {}),
              message: `Researched just now from ${publisher}. Only specifications the source states are shown.`,
            },
            true
          );
        }
        lastReason = gate.reason;
        setStep(2, {
          status: i + 1 < passes.length ? "queued" : "done",
          summary: `Rejected: ${gate.reason}. ${notes}`.trim(),
        });
      }
      if (steps[1]?.status === "running")
        setStep(1, { status: "done", summary: `Stopped: ${lastReason}.` });
      if (steps[2]?.status === "queued" || steps[2]?.status === "running")
        setStep(2, { status: "done", summary: `Rejected: ${lastReason}.` });
      return finish(
        {
          status: "not-found",
          message: `No record for the ${name} could be confirmed from a source, so nothing was added.`,
        },
        true
      );
    } catch (e) {
      if (o.signal?.aborted) throw e;
      if (e instanceof LiveRateLimitError) throw e;
      // never pass the upstream error text to the customer
      for (let i = 0; i < steps.length; i++) {
        const s = steps[i];
        if (s?.status === "running")
          setStep(i, {
            status: "failed",
            summary: "Live research could not finish.",
          });
        else if (s?.status === "queued")
          setStep(i, { status: "skipped", summary: "Not run." });
      }
      console.error(
        "firearm lookup failed:",
        e instanceof Error ? e.message : "unknown error"
      );
      return finish(
        {
          status: "unavailable",
          message:
            "Live research could not finish just now. Try again in a minute.",
        },
        false
      );
    }
  };
}

let shared: ReturnType<typeof createFirearmLookup> | undefined;

/** The process-wide lookup (one cache and rate limiter per server instance). */
export function runFirearmLookup(
  query: string,
  options: RunLookupOptions = {}
): Promise<LookupResult> {
  shared ??= createFirearmLookup();
  return shared(query, options);
}
