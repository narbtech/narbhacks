import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { firearms, getFirearm, unregisterFirearm } from "../catalog";
import { resetFoundHydration, useFound } from "../state/found";
import { LOOKUP_ENDPOINT, lookupFirearm } from "./lookup";
import { confidentMatch } from "./lookup-shared";

const found = (over: Record<string, unknown> = {}) => ({
  id: "agent-zeta-arms-zx-9",
  brand: "Zeta Arms",
  model: "ZX-9",
  type: "handgun.striker",
  status: "researched",
  caliber: "9mm Luger",
  action: "Striker-fired semi-automatic",
  summary: "A full-size striker-fired 9mm pistol.",
  sources: [
    {
      url: "https://zeta.example.com/pistols/zx-9",
      publisher: "Zeta Arms",
      kind: "manufacturer",
      retrievedAt: "2026-11-22",
    },
  ],
  lastVerified: "2026-11-22",
  origin: "agent",
  ...over,
});

const steps = [
  {
    agentId: "firearm-identify",
    title: "Identify the firearm",
    status: "done",
  },
  {
    agentId: "firearms",
    title: "Find the manufacturer's page",
    status: "done",
  },
  { agentId: "source-verify", title: "Check every source", status: "done" },
];

const liveBody = (over: Record<string, unknown> = {}) => ({
  status: "found-live",
  mode: "live",
  query: "zeta zx-9",
  firearm: found(),
  alternatives: [],
  steps,
  message: "Researched just now from Zeta Arms.",
  ...over,
});

function respond(body: unknown, status = 200) {
  return vi.fn(async () =>
    typeof body === "string"
      ? new Response(body, { status, headers: { "content-type": "text/html" } })
      : Response.json(body, { status })
  );
}

beforeEach(() => {
  const data = new Map<string, string>();
  vi.stubGlobal("window", {
    localStorage: {
      getItem: (k: string) => data.get(k) ?? null,
      setItem: (k: string, v: string) => void data.set(k, v),
    },
  });
  resetFoundHydration();
});

afterEach(() => {
  useFound.getState().clear();
  unregisterFirearm("agent-zeta-arms-zx-9");
  vi.unstubAllGlobals();
});

describe("confident local match", () => {
  it("needs every token to name the model and a clear winner", () => {
    expect(confidentMatch("glock 19 gen5")?.id).toBe("glock-19-gen5");
    expect(confidentMatch("glock")).toBeUndefined();
    expect(confidentMatch("glock 19")).toBeUndefined();
    expect(confidentMatch("9mm")).toBeUndefined();
    expect(confidentMatch("glock 19 gen5 banana")).toBeUndefined();
    expect(confidentMatch("")).toBeUndefined();
  });
});

describe("lookupFirearm (client)", () => {
  it("answers a confident stored match with no network call", async () => {
    const fetch = respond(liveBody());
    vi.stubGlobal("fetch", fetch);
    const r = await lookupFirearm("Glock 19 Gen5");
    expect(r.status).toBe("found-local");
    expect(r.firearm?.id).toBe("glock-19-gen5");
    expect(fetch).not.toHaveBeenCalled();
  });

  it("returns found-local for a confident match on a listed record", async () => {
    const fetch = respond(liveBody());
    vi.stubGlobal("fetch", fetch);
    const listed = firearms.find(
      (f) =>
        f.status === "listed" &&
        confidentMatch(`${f.brand} ${f.model}`)?.id === f.id
    );
    expect(listed).toBeDefined();
    if (!listed) return;
    const r = await lookupFirearm(`${listed.brand} ${listed.model}`);
    expect(r.status).toBe("found-local");
    expect(r.firearm?.status).toBe("listed");
    expect(fetch).not.toHaveBeenCalled();
  });

  it("sends a vague query to the route rather than guessing a model", async () => {
    const fetch = respond(
      liveBody({
        status: "not-found",
        firearm: undefined,
        message: "Add the model.",
      })
    );
    vi.stubGlobal("fetch", fetch);
    const r = await lookupFirearm("glock");
    expect(fetch).toHaveBeenCalledOnce();
    const [url, init] = fetch.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe(LOOKUP_ENDPOINT);
    expect(JSON.parse(String(init.body))).toEqual({ query: "glock" });
    expect(r.status).toBe("not-found");
    expect(r.alternatives.length).toBeGreaterThan(0);
  });

  it("skips the stored answer with forceLive", async () => {
    const fetch = respond(liveBody());
    vi.stubGlobal("fetch", fetch);
    await lookupFirearm("Glock 19 Gen5", { forceLive: true });
    const [, init] = fetch.mock.calls[0] as unknown as [string, RequestInit];
    expect(JSON.parse(String(init.body)).forceLive).toBe(true);
  });

  it("is unavailable, not broken, when the route is missing (404)", async () => {
    vi.stubGlobal("fetch", respond("<html>Not found</html>", 404));
    const r = await lookupFirearm("Zeta ZX-9");
    expect(r.status).toBe("unavailable");
    expect(r.mode).toBe("demo");
    expect(r.message).toMatch(/not available in this build/);
    expect(r.firearm).toBeUndefined();
    expect(Array.isArray(r.alternatives)).toBe(true);
  });

  it("is unavailable on a network error, and never throws", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new TypeError("Failed to fetch");
      })
    );
    const r = await lookupFirearm("Zeta ZX-9");
    expect(r.status).toBe("unavailable");
    expect(r.message).toMatch(/not available in this build/);
  });

  it("is unavailable when a 200 answer is not a lookup result", async () => {
    vi.stubGlobal("fetch", respond("<html>preview</html>", 200));
    expect((await lookupFirearm("Zeta ZX-9")).status).toBe("unavailable");
    vi.stubGlobal("fetch", respond({ error: "Lookup failed." }, 500));
    expect((await lookupFirearm("Zeta ZX-9")).status).toBe("unavailable");
  });

  it("passes on the route's rate-limit message", async () => {
    vi.stubGlobal(
      "fetch",
      respond(
        liveBody({
          status: "unavailable",
          firearm: undefined,
          steps: [],
          message: "Too many live lookups right now. Try again in a minute.",
        }),
        429
      )
    );
    const r = await lookupFirearm("Zeta ZX-9");
    expect(r.status).toBe("unavailable");
    expect(r.message).toMatch(/Too many/);
  });

  it("on found-live, validates the record, remembers and registers it, and returns the registered record", async () => {
    vi.stubGlobal("fetch", respond(liveBody()));
    const updates: unknown[] = [];
    const r = await lookupFirearm("Zeta ZX-9", {
      onUpdate: (s) => updates.push(s),
    });
    expect(r.status).toBe("found-live");
    expect(r.firearm).toBe(getFirearm("agent-zeta-arms-zx-9"));
    expect(r.firearm?.origin).toBe("agent");
    expect(r.firearm?.platform).toBe("pistol");
    expect(useFound.getState().firearms.map((f) => f.id)).toEqual([
      "agent-zeta-arms-zx-9",
    ]);
    expect(updates).toEqual([steps]);
  });

  it("passes supersedes only for a seeded listed record", async () => {
    const listed = firearms.find((f) => f.status === "listed");
    vi.stubGlobal("fetch", respond(liveBody({ supersedes: listed?.id })));
    expect((await lookupFirearm("Zeta ZX-9")).supersedes).toBe(listed?.id);
    vi.stubGlobal("fetch", respond(liveBody({ supersedes: "glock-19-gen5" })));
    expect((await lookupFirearm("Zeta ZX-9")).supersedes).toBeUndefined();
  });

  it("refuses a found-live record that fails validation here", async () => {
    vi.stubGlobal(
      "fetch",
      respond(liveBody({ firearm: found({ sources: [] }) }))
    );
    const r = await lookupFirearm("Zeta ZX-9");
    expect(r.status).toBe("not-found");
    expect(r.firearm).toBeUndefined();
    expect(getFirearm("agent-zeta-arms-zx-9")).toBeUndefined();
    expect(useFound.getState().firearms).toHaveLength(0);
  });

  it("refuses a found-live record that reuses a seeded id", async () => {
    vi.stubGlobal(
      "fetch",
      respond(liveBody({ firearm: found({ id: "glock-19-gen5" }) }))
    );
    const r = await lookupFirearm("Zeta ZX-9");
    expect(r.status).toBe("not-found");
    expect(getFirearm("glock-19-gen5")?.origin).toBe("catalog");
  });

  it("resolves a cancelled lookup instead of throwing", async () => {
    const ctrl = new AbortController();
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        ctrl.abort();
        throw new DOMException("aborted", "AbortError");
      })
    );
    const r = await lookupFirearm("Zeta ZX-9", { signal: ctrl.signal });
    expect(r.status).toBe("unavailable");
    expect(r.message).toMatch(/cancelled/);
  });
});
