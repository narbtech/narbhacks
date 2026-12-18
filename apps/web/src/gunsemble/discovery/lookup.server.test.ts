import { describe, expect, it } from "vitest";
import { firearms } from "../catalog";
import type { AgentStep } from "../contracts";
import {
  LiveRateLimitError,
  type ModelClient,
  type ModelReply,
} from "./live-provider.server";
import {
  createFirearmLookup,
  MAX_MODEL_CALLS,
  MAX_SEARCHES_PER_ATTEMPT,
} from "./lookup.server";

const MFR = "https://zeta.example.com/pistols/zx-9";
const INVENTED = "https://made-up.example.org/zx-9";
const PAGE =
  "Zeta ZX-9. Caliber: 9mm Luger. Action: Striker-fired semi-automatic. Barrel Length: 4.0 in.";

const usage = (searches = 0) => ({
  input_tokens: 800,
  output_tokens: 200,
  server_tool_use: { web_search_requests: searches },
});

function textReply(json: unknown, over: Partial<ModelReply> = {}): ModelReply {
  return {
    stop_reason: "end_turn",
    usage: usage(),
    content: [
      {
        type: "text",
        text: `\`\`\`json\n${JSON.stringify(json)}\n\`\`\``,
        citations: null,
      },
    ],
    ...over,
  } as ModelReply;
}

function researchReply(
  json: unknown,
  page = PAGE,
  url = MFR,
  over: Partial<ModelReply> = {}
): ModelReply {
  return {
    stop_reason: "end_turn",
    usage: usage(2),
    content: [
      {
        type: "web_search_tool_result",
        tool_use_id: "srv_1",
        content: [
          {
            type: "web_search_result",
            url,
            title: "ZX-9",
            encrypted_content: "",
            page_age: null,
          },
        ],
      },
      {
        type: "web_fetch_tool_result",
        tool_use_id: "srv_2",
        content: {
          type: "web_fetch_result",
          url,
          retrieved_at: null,
          content: {
            type: "document",
            citations: null,
            title: "ZX-9",
            source: { type: "text", media_type: "text/plain", data: page },
          },
        },
      },
      {
        type: "text",
        text: `\`\`\`json\n${JSON.stringify(json)}\n\`\`\``,
        citations: null,
      },
    ],
    ...over,
  } as ModelReply;
}

const identified = (over: Record<string, unknown> = {}) =>
  textReply({
    verdict: "firearm",
    brand: "Zeta Arms",
    model: "ZX-9",
    type: "handgun.striker",
    manufacturerDomain: "zeta.example.com",
    ...over,
  });

const findings = (over: Record<string, unknown> = {}) => ({
  found: true,
  brand: "Zeta Arms",
  model: "ZX-9",
  type: "handgun.striker",
  caliber: { value: "9mm Luger", evidence: "Caliber: 9mm Luger" },
  action: {
    value: "Striker-fired semi-automatic",
    evidence: "Action: Striker-fired semi-automatic",
  },
  barrelLengthIn: { value: 4, evidence: "Barrel Length: 4.0 in" },
  weightOz: { value: 21.2 },
  summary: "A full-size striker-fired 9mm pistol.",
  sources: [{ url: MFR, publisher: "Zeta Arms", kind: "manufacturer" }],
  ...over,
});

function stub(replies: (ModelReply | Error)[]) {
  const calls: Parameters<ModelClient["create"]>[0][] = [];
  const client: ModelClient = {
    async create(params) {
      calls.push(structuredClone(params));
      const next = replies.shift();
      if (!next) throw new Error("no reply scripted");
      if (next instanceof Error) throw next;
      return structuredClone(next);
    },
  };
  return { client, calls };
}

const lookup = (
  client: ModelClient,
  rate = { perCaller: 50, global: 50, windowMs: 60_000 }
) =>
  createFirearmLookup({
    client,
    now: () => Date.parse("2026-11-22T12:00:00Z"),
    rate,
  });

describe("firearm lookup agent (server)", () => {
  it("researches, verifies and returns a sourced record", async () => {
    const { client, calls } = stub([identified(), researchReply(findings())]);
    const updates: AgentStep[][] = [];
    const r = await lookup(client)("Zeta ZX-9", {
      onStep: (s) => updates.push(s),
    });
    expect(r.status).toBe("found-live");
    expect(r.mode).toBe("live");
    expect(r.firearm?.id).toBe("agent-zeta-arms-zx-9");
    expect(r.firearm?.origin).toBe("agent");
    expect(r.firearm?.barrelLengthIn).toBe(4);
    // weight was never stated by the page: stripped, not guessed
    expect(r.firearm?.weightOz).toBeUndefined();
    expect(r.steps.map((s) => [s.agentId, s.status])).toEqual([
      ["firearm-identify", "done"],
      ["firearms", "done"],
      ["source-verify", "done"],
    ]);
    expect(r.steps[2]?.summary).toMatch(
      /Removed as not stated by a source: Weight/
    );
    expect(updates.length).toBeGreaterThan(3);

    expect(calls).toHaveLength(2);
    // identify: small model, no tools
    expect(calls[0]?.model).toBe("claude-haiku-5-5");
    expect(calls[0]?.tools).toBeUndefined();
    expect(calls[0]?.system).toMatch(/select-fire/);
    // research: stronger model, restricted to the maker's domain first
    expect(calls[1]?.model).toBe("claude-sonnet-5-5");
    const search = calls[1]?.tools?.find(
      (t) => "name" in t && t.name === "web_search"
    ) as { allowed_domains?: string[]; max_uses?: number } | undefined;
    expect(search?.allowed_domains).toEqual(["zeta.example.com"]);
    expect(search?.max_uses).toBe(MAX_SEARCHES_PER_ATTEMPT);
    expect(calls[1]?.system).toMatch(/Never invent specifications/);
    expect(calls[1]?.system).toMatch(/unfinished or "80%" receivers/);
  });

  it("answers a repeated query from the cache without calling the model", async () => {
    const { client, calls } = stub([identified(), researchReply(findings())]);
    const run = lookup(client);
    await run("Zeta ZX-9");
    const again = await run("  zeta   ZX-9 ");
    expect(again.status).toBe("found-live");
    expect(calls).toHaveLength(2);
  });

  it("drops a fabricated source and falls back to the open web, then accepts", async () => {
    const { client, calls } = stub([
      identified(),
      researchReply(findings({ sources: [{ url: INVENTED, publisher: "x" }] })),
      researchReply(findings()),
    ]);
    const r = await lookup(client)("Zeta ZX-9");
    expect(r.status).toBe("found-live");
    expect(r.firearm?.sources.map((s) => s.url)).toEqual([MFR]);
    expect(calls).toHaveLength(3);
    const second = calls[2]?.tools?.find(
      (t) => "name" in t && t.name === "web_search"
    ) as { allowed_domains?: string[] } | undefined;
    expect(second?.allowed_domains).toBeUndefined();
  });

  it("returns not-found, with no record, when nothing can be sourced", async () => {
    const bad = findings({ sources: [{ url: INVENTED, publisher: "x" }] });
    const { client } = stub([
      identified(),
      researchReply(bad),
      researchReply(bad),
    ]);
    const r = await lookup(client)("Zeta ZX-9");
    expect(r.status).toBe("not-found");
    expect(r.firearm).toBeUndefined();
    expect(r.steps[2]?.summary).toMatch(/Rejected: no cited source/);
  });

  it("refuses an excluded query without calling the model", async () => {
    const { client, calls } = stub([]);
    const r = await lookup(client)("glock auto sear");
    expect(r.status).toBe("not-found");
    expect(r.message).toMatch(/ordinary retail/);
    expect(calls).toHaveLength(0);
  });

  it("does not research when identification finds the query too vague", async () => {
    const { client, calls } = stub([
      textReply({ verdict: "unclear", reason: "maker only" }),
    ]);
    const r = await lookup(client)("zeta");
    expect(r.status).toBe("not-found");
    expect(r.steps[1]?.status).toBe("skipped");
    expect(calls).toHaveLength(1);
  });

  it("refuses a type outside the taxonomy at identification", async () => {
    const { client, calls } = stub([identified({ type: "rifle.minigun" })]);
    const r = await lookup(client)("Zeta ZX-9");
    expect(r.status).toBe("not-found");
    expect(calls).toHaveLength(1);
  });

  it("answers a confident stored match with no model call", async () => {
    const { client, calls } = stub([]);
    const r = await lookup(client)("glock 19 gen5");
    if (r.status === "found-local") expect(r.firearm?.brand).toBe("Glock");
    expect(calls).toHaveLength(0);
  });

  it("researches a listed record when forced, under its own id, and says which entry it stands in for", async () => {
    const listed = firearms.find((f) => f.status === "listed");
    expect(listed).toBeDefined();
    if (!listed) return;
    const { client } = stub([
      identified({
        brand: listed.brand,
        model: listed.model,
        type: listed.type,
        manufacturerDomain: undefined,
      }),
      researchReply(
        findings({
          brand: listed.brand,
          model: listed.model,
          type: listed.type,
        })
      ),
    ]);
    const r = await lookup(client)(`${listed.brand} ${listed.model}`, {
      forceLive: true,
    });
    expect(r.status).toBe("found-live");
    expect(r.firearm?.id.startsWith("agent-")).toBe(true);
    expect(r.firearm?.id).not.toBe(listed.id);
    expect(r.supersedes).toBe(listed.id);
  });

  it("bounds the number of model calls even when the model keeps pausing", async () => {
    const paused = researchReply(findings({ sources: [] }), PAGE, MFR, {
      stop_reason: "pause_turn",
    });
    const { client, calls } = stub([
      identified(),
      ...Array.from({ length: 20 }, () => paused),
    ]);
    const r = await lookup(client)("Zeta ZX-9");
    expect(calls.length).toBeLessThanOrEqual(MAX_MODEL_CALLS);
    expect(r.status).toBe("not-found");
  });

  it("rate limits live lookups per caller", async () => {
    const { client } = stub([
      textReply({ verdict: "unclear" }),
      textReply({ verdict: "unclear" }),
    ]);
    const run = lookup(client, { perCaller: 2, global: 10, windowMs: 60_000 });
    await run("zeta one", { rateKey: "a" });
    await run("zeta two", { rateKey: "a" });
    await expect(run("zeta three", { rateKey: "a" })).rejects.toBeInstanceOf(
      LiveRateLimitError
    );
  });

  it("reports an upstream failure plainly, without the upstream text, and does not cache it", async () => {
    const { client, calls } = stub([
      new Error("secret upstream detail sk-ant-xyz"),
      identified(),
      researchReply(findings()),
    ]);
    const run = lookup(client);
    const r = await run("Zeta ZX-9");
    expect(r.status).toBe("unavailable");
    expect(JSON.stringify(r)).not.toMatch(/secret|sk-ant/);
    expect(r.steps[0]?.status).toBe("failed");
    const retry = await run("Zeta ZX-9");
    expect(retry.status).toBe("found-live");
    expect(calls).toHaveLength(3);
  });

  it("rejects an over-long query", async () => {
    const { client, calls } = stub([]);
    const r = await lookup(client)("x".repeat(200));
    expect(r.status).toBe("not-found");
    expect(calls).toHaveLength(0);
  });
});
