import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { allDimensions, dimensionsOf } from "../catalog/dimensions";
import { getFirearm } from "../catalog/index";
import { loadPlatform } from "../platforms";
import { partBox } from "../scene/boxes";
import type { Assembly, PlatformDef } from "../types";
import { baseBuild } from "./share";
import { assembleSized, isMeasured, sizeAssembly, sizeReport } from "./sizing";

const MM = 25.4;

/** Outside size of the firearm itself: accessories are not part of what the maker measured. */
function size(
  assembly: Assembly,
  stock: Record<string, string | null>
): THREE.Vector3 {
  const all = new THREE.Box3();
  const one = new THREE.Box3();
  for (const p of assembly.parts)
    if (isMeasured(p, stock)) all.union(partBox(p, 0, one));
  return all.getSize(new THREE.Vector3());
}

const defs = new Map<string, PlatformDef>();
async function defOf(platform: string): Promise<PlatformDef> {
  let d = defs.get(platform);
  if (!d) {
    d = await loadPlatform(platform as PlatformDef["id"]);
    defs.set(platform, d);
  }
  return d;
}

describe("sizing models to published dimensions", () => {
  it("makes every sized firearm measure its stated length, height and width", async () => {
    const off: string[] = [];
    const tally = { sized: 0, skipped: 0, none: 0 };
    const reasons = new Map<string, number>();
    const factors: number[] = [];
    for (const d of allDimensions) {
      const f = getFirearm(d.id);
      if (!f) continue;
      const def = await defOf(f.platform);
      const report = sizeReport(def, f.id);
      if (!report.applied || !report.fit) {
        if (report.reason) {
          tally.skipped++;
          reasons.set(report.reason, (reasons.get(report.reason) ?? 0) + 1);
        } else tally.none++;
        continue;
      }
      tally.sized++;
      const fit = report.fit;
      factors.push(fit.fx, fit.fy, fit.fz);
      const got = size(assembleSized(def, baseBuild(def, f.id)), fit.stock);
      const overall = d.overallLengthMaxIn ?? d.overallLengthIn;
      if (fit.length === "overall" && overall !== undefined)
        if (Math.abs(got.x - overall * MM) > 0.5)
          off.push(
            `${f.id}: length ${got.x.toFixed(1)} mm, stated ${(overall * MM).toFixed(1)}`
          );
      if (fit.height && d.heightIn !== undefined)
        if (Math.abs(got.y - d.heightIn * MM) > 0.5)
          off.push(
            `${f.id}: height ${got.y.toFixed(1)} mm, stated ${(d.heightIn * MM).toFixed(1)}`
          );
      if (fit.width && d.widthIn !== undefined)
        if (Math.abs(got.z - d.widthIn * MM) > 0.5)
          off.push(
            `${f.id}: width ${got.z.toFixed(1)} mm, stated ${(d.widthIn * MM).toFixed(1)}`
          );
      for (const v of [got.x, got.y, got.z])
        expect(Number.isFinite(v), f.id).toBe(true);
    }
    factors.sort((a, b) => a - b);
    console.log(
      `\nsized ${tally.sized}, left as drawn ${tally.skipped} (${[...reasons].map(([r, n]) => `${n}: ${r}`).join("; ")}), no usable figure ${tally.none}; ` +
        `stretch factors min ${factors[0]?.toFixed(2)} median ${factors[Math.floor(factors.length / 2)]?.toFixed(2)} max ${factors[factors.length - 1]?.toFixed(2)}`
    );
    expect(off).toEqual([]);
    expect(tally.sized).toBeGreaterThan(0);
  });

  it("leaves a firearm with no dimensions on file exactly as drawn", async () => {
    const def = await defOf("pistol");
    const plain = def.assemble(baseBuild(def, null));
    expect(sizeReport(def, null).applied).toBe(false);
    expect(assembleSized(def, baseBuild(def, null)).parts[0].geo[0].geo).toBe(
      plain.parts[0].geo[0].geo
    );
  });

  it("keeps an added optic at its true size and moves it with the slide", async () => {
    const id = "glock-19-gen5-mos";
    if (!dimensionsOf(id)) return; // data not on file in this checkout
    const def = await defOf("pistol");
    const report = sizeReport(def, id);
    expect(report.applied).toBe(true);
    const fit = report.fit;
    if (!fit) return;
    const build = baseBuild(def, id);
    const slot = def.slots.find((s) => s.id === "optic");
    const optic = slot?.options[0];
    if (!slot || !optic) return;
    build.picks.optic = optic.id;
    const fixed = def.reconcile(build).build;
    const raw = def.assemble(fixed);
    const sized = sizeAssembly(raw, fit);
    const before = raw.parts.find((p) => p.slot === "optic");
    const after = sized.parts.find((p) => p.slot === "optic");
    if (!before || !after) return; // the slide in this build takes no optic
    const a = partBox(before, 0).getSize(new THREE.Vector3());
    const b = partBox(after, 0).getSize(new THREE.Vector3());
    expect(b.x).toBeCloseTo(a.x, 5);
    expect(b.y).toBeCloseTo(a.y, 5);
    expect(b.z).toBeCloseTo(a.z, 5);
    // same geometry object: nothing about the accessory itself was stretched
    expect(after.geo[0].geo).toBe(before.geo[0].geo);
    // while the slide under it was
    const slideBefore = raw.parts.find((p) => p.slot === "slide");
    const slideAfter = sized.parts.find((p) => p.slot === "slide");
    if (slideBefore && slideAfter && Math.abs(fit.fx - 1) > 1e-3)
      expect(slideAfter.geo[0].geo).not.toBe(slideBefore.geo[0].geo);
  });
});
