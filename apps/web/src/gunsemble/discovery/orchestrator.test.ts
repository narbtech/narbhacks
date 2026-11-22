import { describe, expect, it } from "vitest";
import type { AgentStep, DiscoveryRun } from "../contracts";
import type { PlatformDef } from "../types";
import { AGENTS, agentForCategory } from "./agents";
import { auditCatalog, createDemoProvider } from "./demo-provider";
import { executePlan } from "./execute";
import { CATALOG, FIREARM, src } from "./fixtures.test-support";
import {
  DiscoveryInput,
  type DiscoveryProvider,
  planSteps,
  runDiscovery,
} from "./orchestrator";

const demo = (extra = {}) =>
  createDemoProvider({
    catalog: CATALOG,
    delayMs: () => 0,
    today: () => "2026-11-22",
    ...extra,
  });
const ids = (steps: AgentStep[]) => steps.map((s) => s.agentId);

describe("agents", () => {
  it("defines every specialist with the research rules in its prompt", () => {
    expect(Object.keys(AGENTS)).toHaveLength(13);
    for (const a of Object.values(AGENTS)) {
      expect(a.instructions).toMatch(/Manufacturer documentation first/);
      expect(a.instructions).toMatch(/Never invent specifications, prices/);
      expect(a.instructions).toMatch(/Never give installation/);
      expect(a.role.length).toBeGreaterThan(10);
    }
  });

  it("maps categories to specialists", () => {
    expect(agentForCategory("optic.reddot").id).toBe("optics");
    expect(agentForCategory("optic.mount").id).toBe("mounting");
    expect(agentForCategory("laser").id).toBe("lighting");
    expect(agentForCategory("stock").id).toBe("furniture");
    expect(agentForCategory("ammunition").id).toBe("ammunition");
    expect(agentForCategory("muzzle.suppressor").id).toBe("general");
    expect(agentForCategory(undefined).id).toBe("general");
  });
});

describe("planSteps", () => {
  it("find-product: specialist, vetting, then shipping and compatibility when asked", () => {
    expect(
      ids(
        planSteps({
          kind: "find-product",
          productId: "op-dot",
          category: "optic.reddot",
        })
      )
    ).toEqual(["optics", "retailer-vetting"]);
    expect(
      ids(
        planSteps({
          kind: "find-product",
          productId: "op-dot",
          category: "optic.reddot",
          shipToState: "CA",
          firearmId: "example-rifle",
        })
      )
    ).toEqual(["optics", "retailer-vetting", "ffl-shipping", "compatibility"]);
  });

  it("plans the other kinds", () => {
    expect(
      ids(
        planSteps({ kind: "find-firearm", firearmId: "x", shipToState: "TX" })
      )
    ).toEqual(["firearms", "retailer-vetting", "ffl-shipping"]);
    expect(
      ids(
        planSteps({
          kind: "verify-compatibility",
          productId: "a",
          firearmId: "b",
        })
      )
    ).toEqual(["compatibility"]);
    expect(ids(planSteps({ kind: "audit-catalog" }))).toEqual([
      "catalog-quality",
      "asset3d",
    ]);
    expect(
      planSteps({ kind: "audit-catalog" }).every((s) => s.status === "queued")
    ).toBe(true);
  });

  it("validates what each kind needs", () => {
    expect(DiscoveryInput.safeParse({ kind: "find-product" }).success).toBe(
      false
    );
    expect(
      DiscoveryInput.safeParse({ kind: "verify-compatibility", productId: "a" })
        .success
    ).toBe(false);
    expect(
      DiscoveryInput.safeParse({
        kind: "find-product",
        query: "x",
        shipToState: "ZZ",
      }).success
    ).toBe(false);
    expect(
      DiscoveryInput.safeParse({
        kind: "find-product",
        query: "x",
        shipToState: "DC",
      }).success
    ).toBe(true);
  });
});

describe("runDiscovery (demo)", () => {
  it("replays stored research, vets listings and reports every step change", async () => {
    const updates: DiscoveryRun[] = [];
    const run = await runDiscovery(
      {
        kind: "find-product",
        productId: "op-dot",
        category: "optic.reddot",
        query: "Maker Dot",
        shipToState: "CA",
      },
      { provider: demo(), onUpdate: (r) => updates.push(r) }
    );
    expect(run.mode).toBe("demo");
    expect(run.steps.map((s) => s.status)).toEqual(["done", "done", "done"]);
    expect(run.steps[0]?.summary).toMatch(
      /^Replayed stored research from 2026-11-02/
    );
    expect(
      run.steps.some((s) => /searched the web/i.test(s.summary ?? ""))
    ).toBe(false);

    // lifecycle: queued first, then running, then done, each on its own update
    const optics = updates.map((u) => u.steps[0]?.status);
    expect(optics[0]).toBe("queued");
    expect(optics).toContain("running");
    expect(optics.at(-1)).toBe("done");
    // snapshots are copies, not the live object
    expect(updates[0]?.steps[0]?.status).toBe("queued");

    // stored first, manufacturer page kept, unvetted never linked
    expect(run.listings[0]?.url).toBe("https://alpha.example.com/dot");
    expect(
      run.listings.find((l) => l.retailerId === "maker")?.vettingNote
    ).toMatch(/Seller checks have not been run/);
    expect(run.listings.some((l) => l.retailerId === "shady")).toBe(false);
    expect(run.listings.filter((l) => l.retailerId === "alpha")).toHaveLength(
      1
    );

    expect(run.provenance).toHaveLength(1); // the duplicate source is collapsed
    expect(run.shipCheck?.status).toBe("unknown");
  });

  it("runs vetting after the specialist that found the listings", async () => {
    const order: string[] = [];
    const provider: DiscoveryProvider = {
      mode: "demo",
      run: (request, emit) =>
        executePlan(request, {
          mode: "demo",
          emit,
          runStep: async (step) => {
            order.push(`start:${step.agentId}`);
            await new Promise((r) =>
              setTimeout(r, step.agentId === "optics" ? 20 : 1)
            );
            order.push(`end:${step.agentId}`);
            return { summary: "ok" };
          },
        }),
    };
    await runDiscovery(
      {
        kind: "find-product",
        productId: "p",
        firearmId: "f",
        category: "optic.reddot",
        shipToState: "TX",
      },
      { provider }
    );
    // phase 0 steps start together; vetting only starts after all of them end
    expect(order.slice(0, 3).sort()).toEqual([
      "start:compatibility",
      "start:ffl-shipping",
      "start:optics",
    ]);
    expect(order.indexOf("start:retailer-vetting")).toBeGreaterThan(
      order.indexOf("end:optics")
    );
  });

  it("marks a throwing step failed and carries on", async () => {
    const run = await runDiscovery(
      {
        kind: "find-product",
        productId: "op-dot",
        firearmId: FIREARM.id,
        category: "optic.reddot",
      },
      {
        provider: demo({
          loadPlatform: async () => {
            throw new Error("platform unavailable");
          },
        }),
      }
    );
    const compat = run.steps.find((s) => s.agentId === "compatibility");
    expect(compat?.status).toBe("failed");
    expect(compat?.summary).toMatch(/platform unavailable/);
    expect(run.steps.find((s) => s.agentId === "optics")?.status).toBe("done");
  });

  it("asks the engine for the verdict when a firearm is given", async () => {
    const platform = {
      id: "ar15",
      name: "AR",
      slots: [
        {
          id: "optic",
          label: "Optic",
          section: "Optics",
          options: [
            {
              id: "op-dot",
              brand: "Maker",
              name: "Dot",
              price: 300,
              blurb: "",
            },
          ],
          defaultId: null,
          optional: true,
        },
      ],
    } as unknown as PlatformDef;
    const run = await runDiscovery(
      {
        kind: "verify-compatibility",
        productId: "op-dot",
        firearmId: FIREARM.id,
      },
      { provider: demo({ loadPlatform: async () => platform }) }
    );
    expect(run.verdict?.state).toBe("UNVERIFIED");
    expect(run.steps[0]?.summary).toMatch(
      /Compatibility engine, from stored records/
    );
  });

  it("matches ammunition by cartridge through the engine", async () => {
    const run = await runDiscovery(
      {
        kind: "verify-compatibility",
        productId: "ammo-556",
        firearmId: FIREARM.id,
      },
      { provider: demo() }
    );
    expect(run.verdict?.state).toBe("CONFIRMED");
    expect(run.verdict?.reasons[0]?.code).toBe("caliber.match");
  });

  it("applies stored ship rules", async () => {
    const run = await runDiscovery(
      {
        kind: "find-product",
        productId: "ammo-556",
        category: "ammunition",
        shipToState: "CA",
      },
      { provider: demo() }
    );
    expect(run.shipCheck?.status).toBe("restricted");
  });

  it("skips unstarted steps when cancelled", async () => {
    const ac = new AbortController();
    const p = runDiscovery(
      {
        kind: "find-product",
        productId: "op-dot",
        category: "optic.reddot",
        shipToState: "CA",
      },
      {
        provider: demo({ delayMs: () => 50, concurrency: 1 }),
        signal: ac.signal,
      }
    );
    setTimeout(() => ac.abort(), 5);
    const run = await p;
    expect(run.steps.every((s) => s.status === "skipped")).toBe(true);
  });

  it("rejects an invalid request", async () => {
    await expect(
      runDiscovery({ kind: "find-product" }, { provider: demo() })
    ).rejects.toThrow();
  });

  it("audits the catalog", async () => {
    const run = await runDiscovery(
      { kind: "audit-catalog" },
      { provider: demo() }
    );
    expect(run.steps.map((s) => s.status)).toEqual(["done", "done"]);
    expect(
      run.issues.some((i) => i.severity === "error" && /broken/.test(i.text))
    ).toBe(true);
    const issues = auditCatalog(CATALOG, "2026-11-22");
    expect(
      issues.some((i) => /mz-can: last verified 2025-01-01/.test(i.text))
    ).toBe(true);
    expect(
      issues.some((i) => /retailer nodomain: no domain/.test(i.text))
    ).toBe(true);
  });

  it("dedupes provenance across steps", async () => {
    const s = src("dup");
    const run = await executePlan(
      { kind: "find-product", query: "x", shipToState: "TX" },
      {
        mode: "demo",
        runStep: async () => ({ summary: "ok", provenance: [s, s, undefined] }),
      }
    );
    expect(run.provenance).toEqual([s]);
  });
});
