/**
 * Live discovery provider (server only): runs the specialists against the
 * Claude API with the web search tool.
 *
 * Model output is treated as untrusted. Every reply is parsed against the
 * agent's zod schema and dropped if it does not match, and any entry citing a
 * URL the search tool did not actually return is removed. Compatibility
 * verdicts and ship checks still come from the deterministic engine and the
 * stored rules; live findings are reported as evidence and candidates only.
 *
 * Never import this from client code: it reads ANTHROPIC_API_KEY.
 */
import Anthropic from "@anthropic-ai/sdk";
import type { AgentStep, DiscoveryRun, Listing } from "../contracts";
import { RegulatoryTag } from "../contracts";
import {
  type AgentDefinition,
  type AgentTier,
  CompatibilityEvidence,
  ProductFindings,
  ShippingFindings,
} from "./agents";
import {
  type DiscoveryCatalog,
  deterministicSteps,
  type PlatformLoader,
  seededCatalog,
} from "./demo-provider";
import {
  executePlan,
  type RunUsage,
  type StepContext,
  type StepResult,
} from "./execute";
import {
  type BudgetLimits,
  type CallUsage,
  costOf,
  DEFAULT_BUDGET,
  EFFORT_FOR_TIER,
  MODEL_FOR_TIER,
  normaliseRequest,
  RateLimiter,
  RunBudget,
  searchedUrls,
  TtlCache,
  textOf,
  validateOutput,
} from "./live-support";
import type { DiscoveryProvider } from "./orchestrator";

if (typeof window !== "undefined") {
  throw new Error(
    "live-provider.server is server-only; import it from route handlers."
  );
}

type CreateParams = Anthropic.Beta.Messages.MessageCreateParamsNonStreaming;
type ContentBlock = Anthropic.Beta.Messages.BetaContentBlock;

/** The slice of a Messages API reply this provider reads. */
export interface ModelReply {
  content: ContentBlock[];
  stop_reason: string | null;
  usage: {
    input_tokens: number;
    output_tokens: number;
    server_tool_use?: { web_search_requests: number } | null;
  };
}

/** The one SDK call this provider makes; tests pass a stub. */
export interface ModelClient {
  create(
    params: CreateParams,
    options?: { signal?: AbortSignal }
  ): Promise<ModelReply>;
}

export class LiveRateLimitError extends Error {
  constructor() {
    super("Too many live discovery runs right now. Try again in a minute.");
    this.name = "LiveRateLimitError";
  }
}

export interface LiveProviderOptions {
  client?: ModelClient;
  catalog?: DiscoveryCatalog;
  loadPlatform?: PlatformLoader;
  budget?: BudgetLimits;
  /** Specialists in flight at once, per run. */
  concurrency?: number;
  rateLimit?: { limit: number; windowMs: number };
  cacheTtlMs?: number;
  maxSearchesPerStep?: number;
  maxOutputTokensPerCall?: number;
  now?: () => number;
}

/** The SDK client; reads ANTHROPIC_API_KEY from the environment. */
export function sdkClient(): ModelClient {
  const anthropic = new Anthropic();
  return {
    create: (params, options) =>
      anthropic.beta.messages.create(params, options),
  };
}

function apiErrorText(e: unknown): string {
  if (e instanceof Anthropic.RateLimitError)
    return "the model API is rate limited";
  if (e instanceof Anthropic.AuthenticationError)
    return "the model API key was rejected";
  if (e instanceof Anthropic.APIError)
    return `the model API returned ${e.status ?? "an error"}`;
  return e instanceof Error ? e.message : String(e);
}

const MAX_CONTINUATIONS = 3;

export interface ModelCallSpec {
  tier: AgentTier;
  system: string;
  prompt: string;
  /** Ceiling for each call's output; the run budget may lower it. */
  maxOutputTokens: number;
  /** Server tools (web search, web fetch). Omit for a plain call. */
  tools?: CreateParams["tools"];
  signal?: AbortSignal;
  /** Continuations through pause_turn. Default 3. */
  maxContinuations?: number;
}

export type ModelCallOutcome =
  | { kind: "budget"; reason: string }
  | {
      kind: "reply";
      /** The final reply (check its stop_reason). */
      last: ModelReply;
      /** Every content block seen across continuations. */
      content: ContentBlock[];
      usage: CallUsage;
      runUsage: RunUsage;
      /** Model API calls made. */
      calls: number;
    };

/**
 * One model turn on the tier's model, continued through pause_turn, charged
 * to the run budget. The one way this codebase calls the Messages API.
 * Throws a plain-language Error on an API failure (never the raw upstream
 * error), or the abort error when `signal` aborted.
 */
export async function callModel(
  client: ModelClient,
  budget: RunBudget,
  spec: ModelCallSpec
): Promise<ModelCallOutcome> {
  const stop = budget.blocked();
  if (stop) return { kind: "budget", reason: stop };
  const model = MODEL_FOR_TIER[spec.tier];
  // refusals on Sonnet/Opus are retried server-side on a routed fallback model
  const fallback = spec.tier !== "fast";
  const messages: CreateParams["messages"] = [
    { role: "user", content: spec.prompt },
  ];
  const seen: ContentBlock[] = [];
  const usage: CallUsage = { inputTokens: 0, outputTokens: 0, webSearches: 0 };
  let last: ModelReply | undefined;
  let calls = 0;
  const maxTurns = spec.maxContinuations ?? MAX_CONTINUATIONS;
  for (let turn = 0; turn <= maxTurns; turn++) {
    const maxTokens = budget.outputAllowance(spec.maxOutputTokens);
    if (maxTokens < 512) break;
    const params: CreateParams = {
      model,
      max_tokens: maxTokens,
      system: spec.system,
      messages,
      ...(spec.tools?.length ? { tools: spec.tools } : {}),
      output_config: { effort: EFFORT_FOR_TIER[spec.tier] },
      ...(fallback
        ? {
            betas: ["server-side-fallback-2026-07-01"],
            fallbacks: "default" as const,
          }
        : {}),
    };
    let reply: ModelReply;
    try {
      calls++;
      reply = await client.create(params, { signal: spec.signal });
    } catch (e) {
      if (spec.signal?.aborted) throw e;
      throw new Error(apiErrorText(e));
    }
    const callUsage: CallUsage = {
      inputTokens: reply.usage.input_tokens,
      outputTokens: reply.usage.output_tokens,
      webSearches: reply.usage.server_tool_use?.web_search_requests ?? 0,
    };
    budget.charge(model, callUsage);
    usage.inputTokens += callUsage.inputTokens;
    usage.outputTokens += callUsage.outputTokens;
    usage.webSearches += callUsage.webSearches;
    seen.push(...reply.content);
    last = reply;
    if (reply.stop_reason !== "pause_turn") break;
    messages.push({ role: "assistant", content: reply.content });
  }
  if (!last) return { kind: "budget", reason: "output-token ceiling reached" };
  return {
    kind: "reply",
    last,
    content: seen,
    usage,
    calls,
    runUsage: {
      inputTokens: usage.inputTokens,
      outputTokens: usage.outputTokens,
      estCostUsd: costOf(model, usage),
    },
  };
}

export function createLiveProvider(
  opts: LiveProviderOptions = {}
): DiscoveryProvider {
  const limits = opts.budget ?? DEFAULT_BUDGET;
  const limiter = new RateLimiter(
    opts.rateLimit?.limit ?? 6,
    opts.rateLimit?.windowMs ?? 60_000,
    opts.now
  );
  const cache = new TtlCache<DiscoveryRun>(
    opts.cacheTtlMs ?? 15 * 60_000,
    200,
    opts.now
  );
  let client = opts.client;
  const getClient = () => {
    client ??= sdkClient();
    return client;
  };

  return {
    mode: "live",
    async run(request, emit, signal) {
      const key = normaliseRequest(request);
      const hit = cache.get(key);
      if (hit) {
        const copy = structuredClone(hit);
        emit(copy);
        return copy;
      }
      if (!limiter.tryTake()) throw new LiveRateLimitError();

      const cat = opts.catalog ?? seededCatalog();
      const det = deterministicSteps(cat, opts.loadPlatform);
      const budget = new RunBudget(limits);
      const today = new Date(opts.now?.() ?? Date.now())
        .toISOString()
        .slice(0, 10);

      /** One specialist call, continued through pause_turn, validated. */
      async function callAgent<A extends AgentDefinition>(
        agent: A,
        prompt: string,
        ctx: StepContext
      ) {
        const out = await callModel(getClient(), budget, {
          tier: agent.tier,
          system: agent.instructions,
          prompt,
          maxOutputTokens: opts.maxOutputTokensPerCall ?? 8_000,
          tools: [
            {
              type: "web_search_20260209",
              name: "web_search",
              max_uses: opts.maxSearchesPerStep ?? 5,
            },
          ],
          signal: ctx.signal,
        });
        if (out.kind === "budget") return out;
        const { last, content: seen, usage, runUsage } = out;
        if (last.stop_reason === "refusal") {
          return {
            kind: "invalid" as const,
            reason: "the model declined this request",
            usage: runUsage,
          };
        }
        const result = validateOutput(
          agent.outputSchema,
          textOf(last.content),
          searchedUrls(seen)
        );
        if (!result.ok)
          return {
            kind: "invalid" as const,
            reason: result.reason,
            usage: runUsage,
          };
        return {
          kind: "ok" as const,
          data: result.data as unknown,
          dropped: result.dropped,
          searches: usage.webSearches,
          usage: runUsage,
        };
      }

      const notOk = (
        r:
          | { kind: "budget"; reason: string }
          | { kind: "invalid"; reason: string; usage: RunUsage }
      ): StepResult =>
        r.kind === "budget"
          ? { status: "skipped", summary: `Not run: the run's ${r.reason}.` }
          : {
              status: "done",
              summary: `Live result discarded: ${r.reason}.`,
              usage: r.usage,
            };

      const retailerHint = cat.retailers
        .filter((r) => r.domain)
        .map((r) => `${r.id} (${r.domain})`)
        .join(", ");

      function promptFor(step: AgentStep, ctx: StepContext): string {
        const r = ctx.request;
        const firearm = det.view.firearm(r.firearmId);
        const stored = det.view.stored(r);
        return [
          `Today is ${today}.`,
          `Request: ${r.kind}.`,
          `Item: ${det.view.queryFor(r) || "(not named)"}.`,
          r.category ? `Category: ${r.category}.` : "",
          firearm
            ? `Firearm: ${firearm.brand} ${firearm.model}, ${firearm.caliber}, ${firearm.action}.`
            : "",
          r.shipToState ? `Buyer's state: ${r.shipToState}.` : "",
          stored?.regulatory.length
            ? `Regulatory tags on file: ${stored.regulatory.join(", ")}.`
            : "",
          retailerHint ? `Known retailer ids: ${retailerHint}.` : "",
          `Step: ${step.title}.`,
        ]
          .filter(Boolean)
          .join("\n");
      }

      function retailerIdFor(url: string): string {
        try {
          const host = new URL(url).hostname.replace(/^www\./, "");
          const known = cat.retailers.find(
            (r) =>
              r.domain && (host === r.domain || host.endsWith(`.${r.domain}`))
          );
          return known?.id ?? host.toLowerCase().replace(/[^a-z0-9.-]/g, "-");
        } catch {
          return "unknown";
        }
      }

      async function research(
        step: AgentStep,
        ctx: StepContext
      ): Promise<StepResult> {
        const r = await callAgent(ctx.agent, promptFor(step, ctx), ctx);
        if (r.kind !== "ok") return notOk(r);
        const parsed = ProductFindings.safeParse(r.data);
        if (!parsed.success)
          return {
            summary: "Live result discarded: unexpected shape.",
            usage: r.usage,
          };
        const f = parsed.data;
        const found: Listing[] = [];
        for (const l of f.listings) {
          const listing = {
            ...l,
            retailerId: retailerIdFor(l.url),
            foundBy: ctx.agent.id,
            checkedAt: today,
          };
          if (listing.kind !== "search") found.push(listing);
        }
        const dropped = r.dropped
          ? ` ${r.dropped} entr${r.dropped === 1 ? "y" : "ies"} dropped for citing pages the search did not return.`
          : "";
        const unknowns = f.unknowns.length
          ? ` Unconfirmed: ${f.unknowns.slice(0, 3).join("; ")}.`
          : "";
        return {
          summary: `Searched the web live (${r.searches} search${r.searches === 1 ? "" : "es"}): ${f.sources.length} sources, ${found.length} listings kept.${dropped}${unknowns}`,
          found,
          provenance: [
            ...f.sources,
            ...f.specs.map((s) => s.source),
            ...f.fitments.map((x) => x.source),
          ],
          usage: r.usage,
        };
      }

      async function compatibility(
        step: AgentStep,
        ctx: StepContext
      ): Promise<StepResult> {
        const base = await det.compatibility(ctx);
        const r = await callAgent(ctx.agent, promptFor(step, ctx), ctx);
        if (r.kind !== "ok")
          return {
            ...base,
            summary: `${base.summary} Live re-check: ${notOk(r).summary}`,
            usage: r.kind === "invalid" ? r.usage : undefined,
          };
        const ev = CompatibilityEvidence.parse(r.data);
        const count = (s: string) =>
          ev.evidence.filter((e) => e.stance === s).length;
        return {
          ...base,
          summary: `${base.summary} Live re-check found ${count("supports")} supporting and ${count("contradicts")} contradicting statements; they are evidence for review and do not change the verdict.`,
          provenance: [
            ...(base.provenance ?? []),
            ...ev.evidence.map((e) => e.source),
            ...ev.sources,
          ],
          usage: r.usage,
        };
      }

      async function shipping(
        step: AgentStep,
        ctx: StepContext
      ): Promise<StepResult> {
        const base = det.shipping(ctx);
        const r = await callAgent(ctx.agent, promptFor(step, ctx), ctx);
        if (r.kind !== "ok")
          return { ...base, usage: r.kind === "invalid" ? r.usage : undefined };
        const f = ShippingFindings.parse(r.data);
        const issues = f.candidateRules
          .filter((c) => RegulatoryTag.safeParse(c.tag).success)
          .map((c) => ({
            severity: "info" as const,
            text: `Candidate ${c.states.join("/")} rule for review, not applied: ${c.summary} (${c.source.url})`,
          }));
        return {
          ...base,
          issues,
          provenance: [...(base.provenance ?? []), ...f.sources],
          usage: r.usage,
        };
      }

      const run = await executePlan(request, {
        mode: "live",
        emit,
        signal,
        concurrency: opts.concurrency ?? 3,
        runStep: async (step, ctx) => {
          switch (step.agentId) {
            case "retailer-vetting":
              return det.vetting(ctx);
            case "catalog-quality":
              return det.audit();
            case "asset3d":
              return det.assets();
            case "compatibility":
              return compatibility(step, ctx);
            case "ffl-shipping":
              return shipping(step, ctx);
            default:
              return research(step, ctx);
          }
        },
      });
      if (!run.steps.some((s) => s.status === "failed"))
        cache.set(key, structuredClone(run));
      return run;
    },
  };
}
