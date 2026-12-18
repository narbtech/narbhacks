import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "./route";

const post = (body: unknown) =>
  POST(
    new Request("http://localhost/api/discovery/firearm", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: typeof body === "string" ? body : JSON.stringify(body),
    })
  );

let saved: string | undefined;
beforeEach(() => {
  saved = process.env.ANTHROPIC_API_KEY;
  delete process.env.ANTHROPIC_API_KEY;
});
afterEach(() => {
  if (saved === undefined) delete process.env.ANTHROPIC_API_KEY;
  else process.env.ANTHROPIC_API_KEY = saved;
  vi.restoreAllMocks();
});

describe("POST /api/discovery/firearm", () => {
  it("rejects bad input", async () => {
    expect((await post("not json")).status).toBe(400);
    expect((await post({})).status).toBe(400);
    expect((await post({ query: 12 })).status).toBe(400);
    expect((await post({ query: " " })).status).toBe(400);
    expect((await post({ query: "x".repeat(121) })).status).toBe(400);
    expect((await post({ query: "glock", forceLive: "yes" })).status).toBe(400);
  });

  it("without a key, answers unavailable in demo mode with stored matches", async () => {
    const res = await post({ query: "glock" });
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("no-store");
    const body = await res.json();
    expect(body.status).toBe("unavailable");
    expect(body.mode).toBe("demo");
    expect(body.firearm).toBeUndefined();
    expect(body.steps).toEqual([]);
    expect(body.message).toMatch(/not switched on/);
    expect(body.alternatives.length).toBeGreaterThan(0);
    expect(body.alternatives[0].kind).toBe("firearm");
  });
});
