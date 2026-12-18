import { describe, expect, it } from "vitest";
import { Firearm } from "../contracts";
import { catalogQuality } from "./quality";

const base = {
  caliber: "9mm Luger",
  action: "Striker-fired semi-automatic",
  summary: "A test pistol.",
  sources: [
    {
      url: "https://example.com/a",
      publisher: "Example",
      kind: "manufacturer" as const,
      title: "A",
      retrievedAt: "2026-11-22",
    },
  ],
  lastVerified: "2026-11-22",
};
const rec = (over: Record<string, unknown>) =>
  Firearm.parse({ brand: "Acme", type: "handgun.striker", ...base, ...over });
const listed = (id: string, over: Record<string, unknown> = {}) =>
  Firearm.parse({
    id,
    brand: "Acme",
    model: id,
    type: "handgun.striker",
    status: "listed",
    lastVerified: "2026-11-22",
    ...over,
  });

describe("catalogQuality", () => {
  const list = [
    rec({ id: "a-1", model: "One", family: "Acme One", barrelLengthIn: 4 }),
    rec({
      id: "a-2",
      model: "Two",
      family: "Acme One",
      type: "handgun.hammer",
    }),
    rec({ id: "a-3", model: "Three" }),
    rec({ id: "a-3b", model: "THREE" }),
    listed("a-listed"),
  ];
  const q = catalogQuality(list);

  it("counts totals, status and makers", () => {
    expect(q.firearms).toBe(5);
    expect(q.researched).toBe(4);
    expect(q.listed).toBe(1);
    expect(q.makers).toBe(1);
  });
  it("counts per class and type", () => {
    expect(q.perClass.handguns).toBe(5);
    expect(q.perType["handgun.striker"]).toBe(4);
    expect(q.perType["handgun.hammer"]).toBe(1);
  });
  it("counts researched records missing each specification", () => {
    expect(q.researchedMissing.barrelLengthIn).toBe(3);
    expect(q.researchedMissing.msrpUsd).toBe(4);
  });
  it("finds records without a family, duplicates and type disagreements", () => {
    expect(q.withoutFamilyIds).toEqual(["a-3", "a-3b", "a-listed"]);
    expect(q.duplicates).toHaveLength(1);
    expect(q.duplicates[0]?.ids).toEqual(["a-3", "a-3b"]);
    expect(q.typeDisagreements).toHaveLength(1);
    expect(q.typeDisagreements[0]?.family).toBe("Acme One");
    expect(q.families).toBe(4);
  });
  it("reports the live catalog", () => {
    const live = catalogQuality();
    expect(live.firearms).toBeGreaterThan(70);
    expect(live.researched + live.listed).toBe(live.firearms);
  });
});
