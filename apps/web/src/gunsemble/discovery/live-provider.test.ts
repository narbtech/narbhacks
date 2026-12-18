import { describe, expect, it } from "vitest";
import type { PlatformDef } from "../types";
import { ProductFindings } from "./agents";
import { CATALOG } from "./fixtures.test-support";
import {
  createLiveProvider,
  LiveRateLimitError,
  type ModelClient,
  type ModelReply,
} from "./live-provider.server";
import {
  costOf,
  extractJson,
  keepReturnedUrls,
  normaliseRequest,
  RateLimiter,
  RunBudget,
  searchedUrls,
  TtlCache,
  validateOutput,
} from "./live-support";

const RETURNED = "https://alpha.example.com/dot";
const INVENTED = "https://invented.example.com/dot";

const source = (url: string) => ({
  url,
  publisher: "Maker",
  kind: "manufacturer" as const,
  retrievedAt: "2026-11-22",
});

function reply(json: unknown, over: Partial<ModelReply> = {}): ModelReply {
  return {
    stop_reason: "end_turn",
    usage: {
      input_tokens: 1000,
      output_tokens: 200,
      server_tool_use: { web_search_requests: 2 },
    },
    content: [
      {
        type: "web_search_tool_result",
        tool_use_id: "srv_1",
        content: [
          {
            type: "web_search_result",
            url: RETURNED,
            title: "Dot",
            encrypted_content: "",
            page_age: null,
          },
        ],
      },
      {
        type: "text",
        text: `Done.\n\`\`\`json\n${JSON.stringify(json)}\n\`\`\``,
        citations: null,
      },
    ],
    ...over,
  };
}

const findings = {
  summary: "Found it.",
  listings: [
    { retailerId: "alpha", kind: "product-page", url: RETURNED, priceUsd: 299 },
    { retailerId: "x", kind: "product-page", url: INVENTED, priceUsd: 199 },
  ],
  specs: [
    {
      label: "Dot",
      value: "2 MOA",
      certainty: "confirmed",
      source: source(RETURNED),
    },
  ],
  sources: [source(RETURNED), source(INVENTED)],
};

function stub(replies: (ModelReply | Error)[]) {
  const calls: Parameters<ModelClient["create"]>[0][] = [];
  const client: ModelClient = {
    async create(params) {
      calls.push(params);
      const next = replies.shift() ?? replies.at(-1);
      if (!next || next instanceof Error) throw next ?? new Error("no reply");
      return structuredClone(next);
    },
  };
  return { client, calls };
}

const request = {
  kind: "find-product" as const,
  productId: "op-dot",
  category: "optic.reddot" as const,
  query: "Maker Dot",
};

describe("live-support", () => {
  it("prices calls per model", () => {
    expect(
      costOf("claude-opus-5-5", {
        inputTokens: 1_000_000,
        outputTokens: 0,
        webSearches: 0,
      })
    ).toBe(4);
    expect(
      costOf("claude-haiku-5-5", {
        inputTokens: 0,
        outputTokens: 1_000_000,
        webSearches: 1,
      })
    ).toBe(0.51);
  });

  it("budget blocks once a ceiling is reached and caps output", () => {
    const b = new RunBudget({
      maxInputTokens: 1000,
      maxOutputTokens: 500,
      maxCostUsd: 1,
    });
    expect(b.blocked()).toBeNull();
    expect(b.outputAllowance(8000)).toBe(500);
    b.charge("claude-opus-5-5", {
      inputTokens: 1000,
      outputTokens: 100,
      webSearches: 0,
    });
    expect(b.blocked()).toMatch(/input-token/);
    expect(b.outputAllowance(8000)).toBe(400);
  });

  it("rate limiter allows `limit` per window", () => {
    let t = 0;
    const rl = new RateLimiter(2, 1000, () => t);
    expect([rl.tryTake(), rl.tryTake(), rl.tryTake()]).toEqual([
      true,
      true,
      false,
    ]);
    t = 1001;
    expect(rl.tryTake()).toBe(true);
  });

  it("cache expires entries and evicts the oldest", () => {
    let t = 0;
    const c = new TtlCache<number>(100, 2, () => t);
    c.set("a", 1);
    c.set("b", 2);
    c.set("c", 3);
    expect(c.get("a")).toBeUndefined();
    expect(c.get("c")).toBe(3);
    t = 101;
    expect(c.get("c")).toBeUndefined();
  });

  it("normalises requests for the cache key", () => {
    expect(normaliseRequest({ ...request, query: "  maker   DOT " })).toBe(
      normaliseRequest(request)
    );
    expect(normaliseRequest({ ...request, shipToState: "CA" })).not.toBe(
      normaliseRequest(request)
    );
  });

  it("extracts the JSON block and reads only returned URLs", () => {
    expect(extractJson('text ```json\n{"a":1}\n``` more')).toEqual({ a: 1 });
    expect(extractJson("no json")).toBeUndefined();
    const urls = searchedUrls(reply({}).content);
    expect([...urls]).toEqual([RETURNED]);
    // an error result is an object, not a list
    expect(
      searchedUrls([
        {
          type: "web_search_tool_result",
          content: { error_code: "unavailable" },
        },
      ]).size
    ).toBe(0);
  });

  it("drops entries that cite unreturned URLs, then validates", () => {
    const { value, dropped } = keepReturnedUrls(findings, new Set([RETURNED]));
    expect(dropped).toBe(2);
    expect(ProductFindings.parse(value).listings).toHaveLength(1);
    const ok = validateOutput(
      ProductFindings,
      `\`\`\`json\n${JSON.stringify(findings)}\n\`\`\``,
      new Set([RETURNED])
    );
    expect(ok.ok && ok.data.sources.map((s) => s.url)).toEqual([RETURNED]);
    const bad = validateOutput(
      ProductFindings,
      '```json\n{"summary": 4}\n```',
      new Set()
    );
    expect(bad.ok).toBe(false);
  });
});

describe("live provider (stubbed client)", () => {
  it("keeps only returned URLs, vets them and records usage", async () => {
    const { client, calls } = stub([reply(findings)]);
    const live = createLiveProvider({ client, catalog: CATALOG });
    const run = await live.run(request, () => {});
    expect(run.mode).toBe("live");
    const optics = run.steps[0];
    expect(optics?.status).toBe("done");
    expect(optics?.summary).toMatch(/Searched the web live/);
    expect(run.listings.some((l) => l.url === INVENTED)).toBe(false);
    const kept = run.listings.find((l) => l.url === RETURNED);
    expect(kept?.vetted).toBe(true);
    expect(kept?.foundBy).toBe("optics");
    expect(run.provenance.map((s) => s.url)).toEqual([RETURNED]);
    expect(run.usage?.inputTokens).toBe(1000);
    expect(run.usage?.estCostUsd).toBeGreaterThan(0);
    // balanced tier, web search tool, server-side refusal fallback
    expect(calls[0]?.model).toBe("claude-sonnet-5-5");
    expect(calls[0]?.tools?.[0]).toMatchObject({ type: "web_search_20260209" });
    expect(calls[0]?.fallbacks).toBe("default");
  });

  it("discards output that does not match the schema", async () => {
    const { client } = stub([reply({ summary: 42 })]);
    const run = await createLiveProvider({ client, catalog: CATALOG }).run(
      request,
      () => {}
    );
    expect(run.steps[0]?.summary).toMatch(/Live result discarded/);
    expect(run.provenance).toEqual([]);
  });

  it("continues a paused turn", async () => {
    const paused = reply({}, { stop_reason: "pause_turn", content: [] });
    const { client, calls } = stub([paused, reply(findings)]);
    await createLiveProvider({ client, catalog: CATALOG }).run(
      request,
      () => {}
    );
    expect(calls).toHaveLength(2);
    expect(calls[1]?.messages.at(-1)?.role).toBe("assistant");
  });

  it("serves a repeated request from the cache", async () => {
    const { client, calls } = stub([reply(findings)]);
    const live = createLiveProvider({ client, catalog: CATALOG });
    await live.run(request, () => {});
    await live.run({ ...request, query: " maker dot " }, () => {});
    expect(calls).toHaveLength(1);
  });

  it("rate limits runs", async () => {
    const { client } = stub([reply(findings)]);
    const live = createLiveProvider({
      client,
      catalog: CATALOG,
      rateLimit: { limit: 1, windowMs: 60_000 },
    });
    await live.run(request, () => {});
    await expect(
      live.run({ ...request, productId: "other" }, () => {})
    ).rejects.toBeInstanceOf(LiveRateLimitError);
  });

  it("skips a model call once the run budget is spent", async () => {
    const { client, calls } = stub([reply(findings)]);
    const live = createLiveProvider({
      client,
      catalog: CATALOG,
      concurrency: 1,
      loadPlatform: async () =>
        ({ id: "ar15", slots: [] }) as unknown as PlatformDef,
      budget: { maxInputTokens: 500, maxOutputTokens: 10_000, maxCostUsd: 5 },
    });
    // the specialist spends the input budget; the shipping call is then refused
    const run = await live.run(
      { ...request, shipToState: "CA", firearmId: "example-rifle" },
      () => {}
    );
    expect(calls).toHaveLength(1);
    expect(
      run.steps.find((s) => s.agentId === "compatibility")?.summary
    ).toMatch(/input-token ceiling reached/);
  });

  it("reports an API failure as a failed step", async () => {
    const { client } = stub([new Error("socket hang up")]);
    const run = await createLiveProvider({ client, catalog: CATALOG }).run(
      request,
      () => {}
    );
    expect(run.steps[0]?.status).toBe("failed");
    expect(
      run.steps.find((s) => s.agentId === "retailer-vetting")?.status
    ).toBe("done");
  });
});
