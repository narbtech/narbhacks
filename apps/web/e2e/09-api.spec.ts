import { expect, test } from "@playwright/test";

/** Responses must be JSON and never leak a stack trace or a file path. */
function expectPlain(text: string) {
  expect(text).not.toMatch(
    /\bat [\w$.<>]+ \(|node_modules|\.next\/|\/home\/|webpack-internal|Error: .*\n\s+at /
  );
}

test.describe("api", () => {
  test("GET /api/health", async ({ request }) => {
    const r = await request.get("/api/health");
    expect(r.status()).toBe(200);
    expect(r.headers()["content-type"]).toContain("application/json");
    const j = await r.json();
    expect(j.ok).toBe(true);
    expect(["demo", "live"]).toContain(j.discovery);
    expect(j.catalog.firearms).toBeGreaterThan(800);
    expect(j.catalog.items).toBeGreaterThan(0);
    expect(j.catalog.retailers).toBeGreaterThan(0);
    expect(Number.isNaN(Date.parse(j.time))).toBe(false);
  });

  test("GET /api/catalog/firearms agrees with /api/health and every record has an id, a brand and a status", async ({
    request,
  }) => {
    const health = await (await request.get("/api/health")).json();
    const r = await request.get("/api/catalog/firearms");
    expect(r.status()).toBe(200);
    const { firearms } = await r.json();
    expect(firearms.length).toBe(health.catalog.firearms);
    const ids = new Set<string>();
    for (const f of firearms) {
      expect(f.id).toBeTruthy();
      expect(ids.has(f.id), `duplicate id ${f.id}`).toBe(false);
      ids.add(f.id);
      expect(["researched", "listed"]).toContain(f.status);
      expect(f.brand).toBeTruthy();
    }
  });

  test("GET /api/catalog/items and /api/catalog/retailers", async ({
    request,
  }) => {
    const health = await (await request.get("/api/health")).json();
    const items = await request.get("/api/catalog/items");
    expect(items.status()).toBe(200);
    expect((await items.json()).items.length).toBe(health.catalog.items);
    const ret = await request.get("/api/catalog/retailers");
    expect(ret.status()).toBe(200);
    const { retailers } = await ret.json();
    expect(retailers.length).toBe(health.catalog.retailers);
    for (const r of retailers) {
      expect(r.id).toBeTruthy();
      expect(r.domain).toBeTruthy();
    }
  });

  test("POST /api/ship-check answers for a valid request", async ({
    request,
  }) => {
    const r = await request.post("/api/ship-check", {
      data: { tags: ["firearm.handgun"], state: "CA" },
    });
    expect(r.status()).toBe(200);
    const j = await r.json();
    expect(typeof j).toBe("object");
    expectPlain(JSON.stringify(j));
    const none = await request.post("/api/ship-check", { data: { tags: [] } });
    expect(none.status()).toBe(200);
  });

  test("POST /api/ship-check rejects malformed input with a plain 4xx", async ({
    request,
  }) => {
    for (const data of [
      {},
      { tags: "nope" },
      { tags: ["not.a.tag"] },
      { tags: [], state: "california" },
      { tags: Array(50).fill("firearm.handgun") },
      null,
      [1, 2],
    ]) {
      const r = await request.post("/api/ship-check", { data: data as never });
      expect(r.status(), JSON.stringify(data)).toBeGreaterThanOrEqual(400);
      expect(r.status()).toBeLessThan(500);
      const t = await r.text();
      expectPlain(t);
      expect(JSON.parse(t).error).toBeTruthy();
    }
    const bad = await request.post("/api/ship-check", {
      headers: { "content-type": "application/json" },
      data: Buffer.from("{not json"),
    });
    expect(bad.status()).toBe(400);
    expect((await bad.json()).error).toMatch(/JSON/i);
    expectPlain(await bad.text());
  });

  test("POST /api/discovery/firearm with no key answers 200 unavailable, with stored matches", async ({
    request,
  }) => {
    const health = await (await request.get("/api/health")).json();
    test.skip(health.discovery === "live", "a live key is configured here");
    const r = await request.post("/api/discovery/firearm", {
      data: { query: "glock 19 gen9" },
    });
    expect(r.status()).toBe(200);
    const j = await r.json();
    expect(j.status).toBe("unavailable");
    expect(j.mode).toBe("demo");
    expect(j.message).toMatch(/not switched on|not available/i);
    expect(Array.isArray(j.alternatives)).toBe(true);
    expect(j.alternatives.length).toBeGreaterThan(0);
    expect(j.steps, "no invented progress").toEqual([]);
    const forced = await request.post("/api/discovery/firearm", {
      data: { query: "zzqqxx", forceLive: true },
    });
    expect(forced.status()).toBe(200);
    expect((await forced.json()).status).toBe("unavailable");
  });

  test("POST /api/discovery/firearm rejects malformed input with a plain 4xx", async ({
    request,
  }) => {
    for (const data of [
      {},
      { query: "" },
      { query: "a" },
      { query: 5 },
      { query: "x".repeat(5000) },
      { query: "glock", forceLive: "yes" },
      null,
    ]) {
      const r = await request.post("/api/discovery/firearm", {
        data: data as never,
      });
      expect(
        r.status(),
        JSON.stringify(data)?.slice(0, 60)
      ).toBeGreaterThanOrEqual(400);
      expect(r.status()).toBeLessThan(500);
      const t = await r.text();
      expectPlain(t);
      expect(JSON.parse(t).error).toBeTruthy();
    }
    const bad = await request.post("/api/discovery/firearm", {
      headers: { "content-type": "application/json" },
      data: Buffer.from("}{"),
    });
    expect(bad.status()).toBe(400);
    expectPlain(await bad.text());
    // a script in the query is returned as data, JSON-encoded
    const x = await request.post("/api/discovery/firearm", {
      data: { query: "<script>alert(1)</script>" },
    });
    expect(x.headers()["content-type"]).toContain("application/json");
  });

  test("POST /api/discovery runs the demo and rejects malformed input", async ({
    request,
  }) => {
    const bad = await request.post("/api/discovery", { data: { nope: true } });
    expect(bad.status()).toBeGreaterThanOrEqual(400);
    expect(bad.status()).toBeLessThan(500);
    expectPlain(await bad.text());
    const worse = await request.post("/api/discovery", {
      headers: { "content-type": "application/json" },
      data: Buffer.from("nope"),
    });
    expect(worse.status()).toBe(400);
    expectPlain(await worse.text());
    // a valid request: take the shape from the data the landing page replays
    const health = await (await request.get("/api/health")).json();
    test.skip(health.discovery === "live", "a live key is configured here");
    const firearms = (await (await request.get("/api/catalog/firearms")).json())
      .firearms;
    const f = firearms.find(
      (x: { status: string }) => x.status === "researched"
    );
    const r = await request.post("/api/discovery", {
      data: { kind: "find-firearm", firearmId: f.id, shipToState: "TX" },
    });
    expect(r.status()).toBe(200);
    const run = await r.json();
    expectPlain(JSON.stringify(run));
    expect(JSON.stringify(run)).not.toMatch(
      /purchased|order confirmed|shipped to you/i
    );
  });

  test("unknown API paths and wrong methods are refused (4xx), without a stack trace", async ({
    request,
  }) => {
    const nf = await request.get("/api/nope");
    expect(nf.status()).toBe(404);
    const body = await nf.text();
    expect(body).not.toMatch(/\bat [\w$.<>]+ \(/);
    const m = await request.get("/api/ship-check");
    expect([404, 405]).toContain(m.status());
    const d = await request.delete("/api/catalog/firearms");
    expect([404, 405]).toContain(d.status());
  });

  test("an unknown /api path answers in JSON like the other endpoints", async ({
    request,
  }) => {
    const nf = await request.get("/api/nope");
    expect(nf.headers()["content-type"]).toContain("application/json");
  });
});
