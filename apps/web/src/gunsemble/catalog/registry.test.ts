import { afterEach, describe, expect, it } from "vitest";
import {
  browseTree,
  firearms,
  firearmsOfType,
  firearmsOnPlatform,
  getFirearm,
  isFoundFirearm,
  registerFirearm,
  unregisterFirearm,
} from "./index";

const record = (over: Record<string, unknown> = {}) => ({
  id: "agent-zeta-zx-9",
  brand: "Zeta Arms",
  model: "ZX-9",
  type: "handgun.striker",
  status: "researched",
  caliber: "9mm Luger",
  action: "Striker-fired semi-automatic",
  summary: "A compact striker-fired pistol.",
  sources: [
    {
      url: "https://zeta.example.com/zx-9",
      publisher: "Zeta Arms",
      kind: "manufacturer",
      retrievedAt: "2026-11-22",
    },
  ],
  lastVerified: "2026-11-22",
  ...over,
});

afterEach(() => {
  unregisterFirearm("agent-zeta-zx-9");
});

describe("runtime firearm registry", () => {
  it("inserts a valid record, marks it as agent-found and keeps every view consistent", () => {
    const before = firearms.length;
    const f = registerFirearm(record());
    expect(f?.origin).toBe("agent");
    expect(f?.platform).toBe("pistol");
    expect(firearms).toHaveLength(before + 1);
    expect(getFirearm("agent-zeta-zx-9")).toBe(f);
    expect(isFoundFirearm("agent-zeta-zx-9")).toBe(true);
    expect(firearmsOfType("handgun.striker")).toContain(f);
    expect(firearmsOnPlatform("pistol")).toContain(f);
    const types = browseTree().flatMap((c) => c.types);
    expect(types.find((t) => t.id === "handgun.striker")?.firearms).toContain(
      f
    );
  });

  it("forces origin agent even when the record claims to be from the catalog", () => {
    expect(registerFirearm(record({ origin: "catalog" }))?.origin).toBe(
      "agent"
    );
  });

  it("replaces a previously registered record with the same id", () => {
    registerFirearm(record());
    const before = firearms.length;
    const next = registerFirearm(record({ summary: "Updated summary." }));
    expect(firearms).toHaveLength(before);
    expect(getFirearm("agent-zeta-zx-9")?.summary).toBe("Updated summary.");
    expect(firearms.filter((f) => f.id === "agent-zeta-zx-9")).toEqual([next]);
  });

  it("refuses a seeded id and returns the seeded record unchanged", () => {
    const seeded = firearms.find((f) => f.origin === "catalog");
    expect(seeded).toBeDefined();
    if (!seeded) return;
    const before = firearms.length;
    const back = registerFirearm(
      record({ id: seeded.id, summary: "Overwritten?" })
    );
    expect(back).toBe(seeded);
    expect(back?.origin).toBe("catalog");
    expect(getFirearm(seeded.id)?.summary).toBe(seeded.summary);
    expect(firearms).toHaveLength(before);
    expect(isFoundFirearm(seeded.id)).toBe(false);
    expect(unregisterFirearm(seeded.id)).toBe(false);
  });

  it("returns null for records that fail the schema", () => {
    const before = firearms.length;
    expect(registerFirearm(null)).toBeNull();
    expect(registerFirearm("agent-x")).toBeNull();
    expect(registerFirearm([record()])).toBeNull();
    expect(registerFirearm(record({ type: "rifle.minigun" }))).toBeNull();
    expect(registerFirearm(record({ sources: [] }))).toBeNull();
    expect(registerFirearm(record({ id: "Not A Slug" }))).toBeNull();
    expect(
      registerFirearm(
        record({
          sources: [
            {
              url: "http://insecure.example.com",
              publisher: "x",
              kind: "other",
              retrievedAt: "2026-11-22",
            },
          ],
        })
      )
    ).toBeNull();
    expect(firearms).toHaveLength(before);
  });

  it("unregisters a found firearm", () => {
    registerFirearm(record());
    expect(unregisterFirearm("agent-zeta-zx-9")).toBe(true);
    expect(getFirearm("agent-zeta-zx-9")).toBeUndefined();
    expect(firearms.some((f) => f.id === "agent-zeta-zx-9")).toBe(false);
  });
});
