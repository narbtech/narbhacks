import { describe, expect, it } from "vitest";
import { firearms } from "../../catalog";
import { dimensionsOf } from "../../catalog/dimensions";
import { dimensionSummary, dimensionsView } from "./dimensionsFormat";

describe("dimensions view", () => {
  const withBoth = firearms.find(
    (f) => f.barrelLengthIn !== undefined && f.weightOz !== undefined
  );
  // a firearm filed by name only, for which no dimensions were found either
  const listed = firearms.find(
    (f) => f.status === "listed" && !dimensionsOf(f.id)
  );

  it("always lists the five standard figures in order", () => {
    for (const f of [withBoth, listed]) {
      if (!f) continue;
      const keys = dimensionsView(f).lines.map((l) => l.key);
      expect(keys.slice(0, 4)).toEqual([
        "overall",
        "barrel",
        "height",
        "width",
      ]);
      expect(keys).toContain("weight");
    }
  });

  it("marks missing figures as null, never zero", () => {
    if (!listed) return;
    const v = dimensionsView(listed);
    expect(v.any).toBe(false);
    expect(v.lines.every((l) => l.primary === null)).toBe(true);
    expect(dimensionSummary(listed)).toBe("");
  });

  it("leads with the chosen unit system", () => {
    if (!withBoth) return;
    const imp = dimensionsView(withBoth, "imperial").lines.find(
      (l) => l.key === "barrel"
    );
    const met = dimensionsView(withBoth, "metric").lines.find(
      (l) => l.key === "barrel"
    );
    expect(imp?.primary).toMatch(/ in$/);
    expect(met?.primary).toMatch(/ mm$/);
    expect(dimensionSummary(withBoth)).toMatch(/barrel/);
  });
});
