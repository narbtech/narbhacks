/**
 * Pure pieces of the live provider: model choice and pricing, the run
 * budget, rate limit, cache, and validation of model output. Kept free of the
 * SDK so they are unit-tested without a network or a key.
 */
import type { z } from "zod";
import type { DiscoveryRequest } from "../contracts";
import type { AgentTier } from "./agents";

/* ------------------------------------------------------------------ */
/* models and cost                                                     */
/* ------------------------------------------------------------------ */

export const MODEL_FOR_TIER: Record<AgentTier, string> = {
  fast: "claude-haiku-5-5",
  balanced: "claude-sonnet-5-5",
  deep: "claude-opus-5-5",
};

export const EFFORT_FOR_TIER: Record<AgentTier, "low" | "medium" | "high"> = {
  fast: "low",
  balanced: "medium",
  deep: "high",
};

/**
 * USD per million tokens, first-party list prices (Haiku at the up-to-100K
 * prompt rate). Re-check against the published pricing page before relying
 * on the estimate for billing.
 */
export const PRICING: Record<string, { input: number; output: number }> = {
  "claude-haiku-5-5": { input: 0.1, output: 0.5 },
  "claude-sonnet-5-5": { input: 2, output: 10 },
  "claude-opus-5-5": { input: 4, output: 20 },
};

/** Web search is billed per search on top of tokens. Assumed list price; re-check. */
export const USD_PER_WEB_SEARCH = 0.01;

export interface CallUsage {
  inputTokens: number;
  outputTokens: number;
  webSearches: number;
}

export function costOf(model: string, u: CallUsage): number {
  const p = PRICING[model] ?? PRICING["claude-opus-5-5"];
  if (!p) return 0;
  const usd =
    (u.inputTokens * p.input + u.outputTokens * p.output) / 1_000_000 +
    u.webSearches * USD_PER_WEB_SEARCH;
  return Math.round(usd * 1e6) / 1e6;
}

/* ------------------------------------------------------------------ */
/* budget                                                              */
/* ------------------------------------------------------------------ */

export interface BudgetLimits {
  maxInputTokens: number;
  maxOutputTokens: number;
  maxCostUsd: number;
}

export const DEFAULT_BUDGET: BudgetLimits = {
  maxInputTokens: 400_000,
  maxOutputTokens: 60_000,
  maxCostUsd: 1.5,
};

/** Per-run ceiling. Checked before each model call, charged after it. */
export class RunBudget {
  inputTokens = 0;
  outputTokens = 0;
  costUsd = 0;
  constructor(readonly limits: BudgetLimits = DEFAULT_BUDGET) {}

  /** Why another call may not start, or null if it may. */
  blocked(): string | null {
    if (this.inputTokens >= this.limits.maxInputTokens)
      return "input-token ceiling reached";
    if (this.outputTokens >= this.limits.maxOutputTokens)
      return "output-token ceiling reached";
    if (this.costUsd >= this.limits.maxCostUsd) return "cost ceiling reached";
    return null;
  }

  /** Output tokens the next call may use, never more than `cap`. */
  outputAllowance(cap: number): number {
    return Math.max(
      0,
      Math.min(cap, this.limits.maxOutputTokens - this.outputTokens)
    );
  }

  charge(model: string, u: CallUsage): number {
    const cost = costOf(model, u);
    this.inputTokens += u.inputTokens;
    this.outputTokens += u.outputTokens;
    this.costUsd = Math.round((this.costUsd + cost) * 1e6) / 1e6;
    return cost;
  }
}

/* ------------------------------------------------------------------ */
/* rate limit and cache                                                */
/* ------------------------------------------------------------------ */

/** Sliding-window limiter, in memory (per server instance). */
export class RateLimiter {
  private hits = new Map<string, number[]>();
  constructor(
    readonly limit: number,
    readonly windowMs: number,
    private now: () => number = Date.now
  ) {}

  tryTake(key = "global"): boolean {
    const t = this.now();
    const recent = (this.hits.get(key) ?? []).filter(
      (h) => t - h < this.windowMs
    );
    if (recent.length >= this.limit) {
      this.hits.set(key, recent);
      return false;
    }
    recent.push(t);
    this.hits.set(key, recent);
    return true;
  }
}

export class TtlCache<V> {
  private store = new Map<string, { at: number; value: V }>();
  constructor(
    readonly ttlMs: number,
    readonly maxEntries = 200,
    private now: () => number = Date.now
  ) {}

  get(key: string): V | undefined {
    const hit = this.store.get(key);
    if (!hit) return undefined;
    if (this.now() - hit.at > this.ttlMs) {
      this.store.delete(key);
      return undefined;
    }
    return hit.value;
  }

  set(key: string, value: V): void {
    this.store.delete(key);
    this.store.set(key, { at: this.now(), value });
    while (this.store.size > this.maxEntries) {
      const oldest = this.store.keys().next().value;
      if (oldest === undefined) break;
      this.store.delete(oldest);
    }
  }
}

/** Cache key: same question, same answer, whatever the spacing or case. */
export function normaliseRequest(r: DiscoveryRequest): string {
  const q = r.query?.trim().toLowerCase().replace(/\s+/g, " ");
  return JSON.stringify([
    r.kind,
    r.productId ?? "",
    r.firearmId ?? "",
    r.category ?? "",
    r.shipToState ?? "",
    q ?? "",
  ]);
}

/* ------------------------------------------------------------------ */
/* model output                                                        */
/* ------------------------------------------------------------------ */

/** The last ```json block in the text, else the last top-level {...}. */
export function extractJson(text: string): unknown {
  const fenced = [...text.matchAll(/```(?:json)?\s*([\s\S]*?)```/g)];
  const candidates = fenced.map((m) => m[1] ?? "").reverse();
  const lastBrace = text.lastIndexOf("}");
  const firstBrace = text.indexOf("{");
  if (firstBrace >= 0 && lastBrace > firstBrace) {
    candidates.push(text.slice(firstBrace, lastBrace + 1));
  }
  for (const c of candidates) {
    try {
      return JSON.parse(c);
    } catch {
      // try the next candidate
    }
  }
  return undefined;
}

export function normaliseUrl(u: string): string | null {
  try {
    const url = new URL(u);
    url.hash = "";
    return url.href.replace(/\/$/, "");
  } catch {
    return null;
  }
}

/** URLs the web search tool returned, read from the response content. */
export function searchedUrls(content: readonly unknown[]): Set<string> {
  const out = new Set<string>();
  for (const block of content) {
    if (!isRecord(block) || block.type !== "web_search_tool_result") continue;
    // an error result carries an object, a successful one a list
    if (!Array.isArray(block.content)) continue;
    for (const r of block.content) {
      if (isRecord(r) && typeof r.url === "string") {
        const n = normaliseUrl(r.url);
        if (n) out.add(n);
      }
    }
  }
  return out;
}

export function textOf(content: readonly unknown[]): string {
  return content
    .filter(
      (b): b is { type: "text"; text: string } =>
        isRecord(b) && b.type === "text" && typeof b.text === "string"
    )
    .map((b) => b.text)
    .join("\n");
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function citesUnreturned(v: unknown, allowed: Set<string>): boolean {
  if (!isRecord(v)) return false;
  if (typeof v.url === "string") {
    const n = normaliseUrl(v.url);
    if (!n || !allowed.has(n)) return true;
  }
  for (const key of ["source", "evidence"]) {
    const nested = v[key];
    if (isRecord(nested) && citesUnreturned(nested, allowed)) return true;
  }
  return false;
}

/**
 * Drop every array entry that is, or cites, a URL the search tool did not
 * return. Stricter than stripping the citation: an entry whose source we
 * cannot show is not kept at all.
 */
export function keepReturnedUrls(
  value: unknown,
  allowed: Set<string>
): { value: unknown; dropped: number } {
  let dropped = 0;
  const walk = (v: unknown): unknown => {
    if (Array.isArray(v)) {
      const kept = v.filter((e) => {
        const bad = citesUnreturned(e, allowed);
        if (bad) dropped++;
        return !bad;
      });
      return kept.map(walk);
    }
    if (isRecord(v)) {
      return Object.fromEntries(
        Object.entries(v).map(([k, x]) => [k, walk(x)])
      );
    }
    return v;
  };
  return { value: walk(value), dropped };
}

export type Validated<T> =
  | { ok: true; data: T; dropped: number }
  | { ok: false; reason: string };

/** Parse, filter to returned URLs, then validate against the agent's schema. */
export function validateOutput<S extends z.ZodTypeAny>(
  schema: S,
  text: string,
  allowed: Set<string>
): Validated<z.output<S>> {
  const raw = extractJson(text);
  if (raw === undefined)
    return { ok: false, reason: "no JSON object in the reply" };
  const { value, dropped } = keepReturnedUrls(raw, allowed);
  const parsed = schema.safeParse(value);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return {
      ok: false,
      reason: `reply did not match the expected shape (${first?.path.join(".") || "root"}: ${first?.message})`,
    };
  }
  return { ok: true, data: parsed.data, dropped };
}
