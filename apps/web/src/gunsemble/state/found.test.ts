import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getFirearm, isFoundFirearm } from "../catalog";
import { Firearm } from "../contracts";
import {
  hydrateFound,
  MAX_FOUND,
  resetFoundHydration,
  useFound,
} from "./found";

const KEY = "gunsemble:found";

function memoryStorage() {
  const data = new Map<string, string>();
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
    data,
  };
}

const raw = (n: number, over: Record<string, unknown> = {}) => ({
  id: `agent-test-${n}`,
  brand: "Test Arms",
  model: `T${n}`,
  type: "rifle.bolt",
  status: "researched",
  caliber: ".308 Winchester",
  action: "Bolt action",
  summary: "A test rifle.",
  sources: [
    {
      url: `https://test.example.com/t${n}`,
      publisher: "Test Arms",
      kind: "manufacturer",
      retrievedAt: "2026-11-22",
    },
  ],
  lastVerified: "2026-11-22",
  ...over,
});
const parsed = (n: number) => Firearm.parse(raw(n));

let storage: ReturnType<typeof memoryStorage>;

beforeEach(() => {
  storage = memoryStorage();
  vi.stubGlobal("window", { localStorage: storage });
  resetFoundHydration();
});

afterEach(() => {
  useFound.getState().clear();
  vi.unstubAllGlobals();
});

describe("found firearms store", () => {
  it("adds, registers and persists a found firearm", () => {
    useFound.getState().add(parsed(1));
    expect(useFound.getState().firearms.map((f) => f.id)).toEqual([
      "agent-test-1",
    ]);
    expect(getFirearm("agent-test-1")?.origin).toBe("agent");
    const stored = JSON.parse(storage.data.get(KEY) ?? "[]");
    expect(stored[0].id).toBe("agent-test-1");
  });

  it("puts the newest first, dedupes, and caps at the limit by dropping the oldest", () => {
    for (let i = 0; i < MAX_FOUND + 3; i++) useFound.getState().add(parsed(i));
    const ids = useFound.getState().firearms.map((f) => f.id);
    expect(ids).toHaveLength(MAX_FOUND);
    expect(ids[0]).toBe(`agent-test-${MAX_FOUND + 2}`);
    expect(ids).not.toContain("agent-test-0");
    expect(isFoundFirearm("agent-test-0")).toBe(false);
    useFound.getState().add(parsed(10));
    expect(useFound.getState().firearms[0]?.id).toBe("agent-test-10");
    expect(useFound.getState().firearms).toHaveLength(MAX_FOUND);
  });

  it("ignores a record with a seeded id", () => {
    const seededId = "glock-19-gen5";
    if (!getFirearm(seededId)) return;
    useFound.getState().add(Firearm.parse(raw(1, { id: seededId })));
    expect(useFound.getState().firearms).toHaveLength(0);
    expect(getFirearm(seededId)?.origin).toBe("catalog");
  });

  it("hydrates from storage, re-validating every record", () => {
    storage.setItem(
      KEY,
      JSON.stringify([
        raw(1),
        raw(2, { sources: [] }), // fails the schema: dropped
        { id: "agent-junk" }, // fails the schema: dropped
        raw(3, { id: "glock-19-gen5" }), // a seeded id: never stored as found
        raw(1, { summary: "duplicate" }),
        "garbage",
      ])
    );
    hydrateFound();
    expect(useFound.getState().firearms.map((f) => f.id)).toEqual([
      "agent-test-1",
    ]);
    expect(getFirearm("agent-test-1")?.summary).toBe("A test rifle.");
    expect(getFirearm("agent-junk")).toBeUndefined();
    // the cleaned list is written back
    expect(JSON.parse(storage.data.get(KEY) ?? "[]")).toHaveLength(1);
  });

  it("is safe to call more than once", () => {
    storage.setItem(KEY, JSON.stringify([raw(1)]));
    hydrateFound();
    useFound.getState().remove("agent-test-1");
    hydrateFound();
    expect(useFound.getState().firearms).toHaveLength(0);
    expect(getFirearm("agent-test-1")).toBeUndefined();
  });

  it("survives unreadable storage", () => {
    storage.setItem(KEY, "{not json");
    hydrateFound();
    expect(useFound.getState().firearms).toEqual([]);
  });

  it("keeps a record added before hydration in front", () => {
    storage.setItem(KEY, JSON.stringify([raw(1), raw(2)]));
    useFound.getState().add(parsed(2)); // add() hydrates first
    expect(useFound.getState().firearms.map((f) => f.id)).toEqual([
      "agent-test-2",
      "agent-test-1",
    ]);
  });

  it("does nothing without a browser", () => {
    vi.unstubAllGlobals();
    resetFoundHydration();
    hydrateFound();
    expect(useFound.getState().firearms).toEqual([]);
  });
});
