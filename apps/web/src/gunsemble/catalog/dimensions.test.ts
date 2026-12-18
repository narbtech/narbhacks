import { describe, expect, it } from "vitest";
import type { Firearm } from "../contracts";
import {
  allDimensions,
  dimensionCoverage,
  dimensionIssues,
  dimensionRows,
  dimensionsOf,
} from "./dimensions";
import { firearms, getFirearm } from "./index";

describe("firearm dimensions", () => {
  it("has no dropped records", () => {
    // each entry names the research file and the firearm, so a bad row is easy to find
    expect(dimensionIssues).toEqual([]);
  });

  it("gives every record an https source with a date", () => {
    for (const d of allDimensions) {
      expect(d.source.url.startsWith("https://"), d.id).toBe(true);
      expect(d.source.retrievedAt, d.id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(d.asStated.length, d.id).toBeGreaterThan(2);
    }
  });

  it("only describes firearms in the catalog", () => {
    for (const d of allDimensions) expect(getFirearm(d.id), d.id).toBeTruthy();
  });

  it("keeps figures in a believable range for the kind of firearm", () => {
    const odd: string[] = [];
    for (const d of allDimensions) {
      const f = getFirearm(d.id) as Firearm;
      const handgun =
        f.type.startsWith("handgun.") && f.type !== "handgun.large";
      if (handgun) {
        if (
          d.overallLengthIn !== undefined &&
          (d.overallLengthIn < 3.5 || d.overallLengthIn > 16)
        )
          odd.push(`${d.id}: overall ${d.overallLengthIn} in`);
        if (d.heightIn !== undefined && (d.heightIn < 2.5 || d.heightIn > 8.5))
          odd.push(`${d.id}: height ${d.heightIn} in`);
        if (d.widthIn !== undefined && (d.widthIn < 0.6 || d.widthIn > 2.6))
          odd.push(`${d.id}: width ${d.widthIn} in`);
        if (d.weightOz !== undefined && (d.weightOz < 4 || d.weightOz > 90))
          odd.push(`${d.id}: weight ${d.weightOz} oz`);
      } else if (f.type !== "handgun.large" && f.type !== "rifle.pcc") {
        if (
          d.overallLengthIn !== undefined &&
          (d.overallLengthIn < 20 || d.overallLengthIn > 62)
        )
          odd.push(`${d.id}: overall ${d.overallLengthIn} in`);
        if (d.weightOz !== undefined && (d.weightOz < 48 || d.weightOz > 560))
          odd.push(`${d.id}: weight ${d.weightOz} oz`);
      }
    }
    expect(odd).toEqual([]);
  });

  it("builds rows only from sourced figures", () => {
    for (const f of firearms) {
      for (const row of dimensionRows(f)) {
        expect(row.source.url, `${f.id} ${row.key}`).toMatch(/^https:\/\//);
        expect(row.value, `${f.id} ${row.key}`).toMatch(/\d/);
        expect(row.metric, `${f.id} ${row.key}`).toMatch(/\d/);
      }
      // a firearm filed by name only, with no dimensions record, states nothing
      if (f.status === "listed" && !dimensionsOf(f.id))
        expect(dimensionRows(f), f.id).toEqual([]);
    }
  });

  it("reports coverage that adds up", () => {
    const c = dimensionCoverage();
    expect(c.firearms).toBe(firearms.length);
    expect(c.withRecord).toBe(allDimensions.length);
    expect(c.overall).toBeLessThanOrEqual(c.withRecord);
  });
});
