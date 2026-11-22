import { describe, expect, it } from "vitest";
import { firearms } from "../catalog";
import {
  INTERFACE_STANDARDS,
  PLATFORM_IDS,
  PRODUCT_CATEGORIES,
} from "../contracts";
import { FINISHES } from "../materials";
import { baseBuild, decodeBuild, encodeBuild } from "../state/share";
import type { Assembly, PlatformDef, Product } from "../types";
import { defaultBuild, loadPlatform } from "./index";

/**
 * Structural checks on every 3D platform: each option of each slot assembles,
 * the result is sane, share codes round-trip, and catalog firearms open.
 * Geometry is built for real, so this also catches builders that throw.
 */

const loaded: PlatformDef[] = [];
for (const id of PLATFORM_IDS) {
  try {
    loaded.push(await loadPlatform(id));
  } catch {
    // reported by the "is built" test below
  }
}

function problemsIn(
  assembly: Assembly,
  def: PlatformDef,
  label: string
): string[] {
  const out: string[] = [];
  const keys = assembly.parts.map((p) => p.key);
  for (const k of new Set(keys.filter((key, i) => keys.indexOf(key) !== i))) {
    out.push(`${label}: duplicate part key "${k}"`);
  }
  for (const p of assembly.parts) {
    if (!p.blurb) out.push(`${label}: part "${p.key}" has no description`);
    if (!def.groups.includes(p.group))
      out.push(`${label}: part "${p.key}" is in unknown group "${p.group}"`);
    if (![...p.at, ...p.explode].every(Number.isFinite))
      out.push(`${label}: part "${p.key}" has a non-finite position`);
    if (p.geo.length === 0)
      out.push(`${label}: part "${p.key}" has no geometry`);
    for (const piece of p.geo) {
      const a = piece.geo.attributes.position?.array as
        | Float32Array
        | undefined;
      if (!a || a.length === 0) {
        out.push(`${label}: part "${p.key}" has an empty mesh (${piece.mat})`);
        continue;
      }
      for (let i = 0; i < a.length; i++) {
        if (!Number.isFinite(a[i])) {
          out.push(
            `${label}: part "${p.key}" has non-finite vertices (${piece.mat})`
          );
          break;
        }
      }
    }
  }
  return out;
}

describe("platform registry", () => {
  it("has every platform built", () => {
    expect(loaded.map((d) => d.id).sort()).toEqual([...PLATFORM_IDS].sort());
  });

  it("keeps product ids unique unless the product is shared", () => {
    const seen = new Map<string, { product: Product; where: string }>();
    const clashes: string[] = [];
    for (const def of loaded) {
      for (const slot of def.slots) {
        for (const product of slot.options) {
          const hit = seen.get(product.id);
          if (!hit)
            seen.set(product.id, { product, where: `${def.id}/${slot.id}` });
          else if (
            hit.product.brand !== product.brand ||
            hit.product.name !== product.name
          ) {
            clashes.push(
              `"${product.id}" means different products in ${hit.where} and ${def.id}/${slot.id}`
            );
          }
        }
      }
    }
    expect(clashes).toEqual([]);
  });
});

describe.each(loaded.map((def) => [def.id, def] as const))(
  "platform %s",
  (_id, def) => {
    it("declares coherent slots, finishes and catalog tags", () => {
      const problems: string[] = [];
      for (const slot of def.slots) {
        if (
          slot.defaultId !== null &&
          !slot.options.some((o) => o.id === slot.defaultId)
        ) {
          problems.push(
            `slot ${slot.id}: default "${slot.defaultId}" is not one of its options`
          );
        }
        if (slot.defaultId === null && !slot.optional)
          problems.push(`slot ${slot.id}: required but has no default`);
        for (const s of slot.offers ?? [])
          if (!(s in INTERFACE_STANDARDS))
            problems.push(`slot ${slot.id}: unknown interface "${s}"`);
        for (const o of slot.options) {
          const category = o.category ?? slot.category;
          if (!category)
            problems.push(`${slot.id}/${o.id}: no catalog category`);
          else if (!(category in PRODUCT_CATEGORIES))
            problems.push(`${slot.id}/${o.id}: unknown category "${category}"`);
          for (const s of o.requires ?? [])
            if (!(s in INTERFACE_STANDARDS))
              problems.push(`${slot.id}/${o.id}: unknown interface "${s}"`);
          if (!o.brand || !o.name || !o.blurb)
            problems.push(
              `${slot.id}/${o.id}: missing brand, name or description`
            );
          if (!(o.price >= 0)) problems.push(`${slot.id}/${o.id}: bad price`);
        }
      }
      for (const zone of def.finishZones) {
        if (!zone.options.includes(zone.defaultId))
          problems.push(`finish zone ${zone.id}: default not in options`);
        for (const f of zone.options)
          if (!FINISHES[f])
            problems.push(`finish zone ${zone.id}: unknown finish "${f}"`);
      }
      expect(problems).toEqual([]);
    });

    it("assembles its default build with an anchor for every slot", () => {
      const build = defaultBuild(def);
      const assembly = def.assemble(build);
      const problems = problemsIn(assembly, def, "default");
      expect(assembly.parts.length).toBeGreaterThan(8);
      for (const slot of def.slots) {
        const a = assembly.anchors?.[slot.id];
        if (!a || !a.every(Number.isFinite))
          problems.push(`no anchor for slot "${slot.id}"`);
      }
      expect(problems).toEqual([]);
    });

    it("assembles with every option of every slot, and its share code round-trips", () => {
      const problems: string[] = [];
      for (const slot of def.slots) {
        for (const option of [...slot.options, null]) {
          if (option === null && !slot.optional) continue;
          const label = `${slot.id}=${option?.id ?? "none"}`;
          try {
            const picked = { ...defaultBuild(def) };
            picked.picks = { ...picked.picks, [slot.id]: option?.id ?? null };
            const { build } = def.reconcile(picked);
            problems.push(...problemsIn(def.assemble(build), def, label));
            const code = encodeBuild(build, def);
            const back = decodeBuild(code, def);
            if (!back || encodeBuild(back, def) !== code)
              problems.push(
                `${label}: share code "${code}" does not round-trip`
              );
          } catch (e) {
            problems.push(`${label}: threw ${(e as Error).message}`);
          }
        }
      }
      expect(problems).toEqual([]);
    });

    it("never offers a blocked option as a slot default after reconcile", () => {
      const { build } = def.reconcile(defaultBuild(def));
      const problems: string[] = [];
      for (const slot of def.slots) {
        const id = build.picks[slot.id];
        const product = slot.options.find((o) => o.id === id);
        if (!product) continue;
        // test the fitted part as if choosing it afresh on a build that lacks it
        const without = {
          ...build,
          picks: { ...build.picks, [slot.id]: null },
        };
        const reason = def.blocked(
          slot.optional ? without : build,
          slot.id,
          product
        );
        if (reason && slot.optional)
          problems.push(`default ${slot.id}=${id} is blocked: ${reason}`);
      }
      expect(problems).toEqual([]);
    });

    it("opens every catalog firearm filed under it", () => {
      const problems: string[] = [];
      for (const firearm of firearms.filter((f) => f.platform === def.id)) {
        try {
          const build = baseBuild(def, firearm.id);
          if (build.firearmId !== firearm.id)
            problems.push(`${firearm.id}: firearm id lost`);
          problems.push(...problemsIn(def.assemble(build), def, firearm.id));
          for (const [slot, id] of Object.entries(firearm.loadout)) {
            const s = def.slots.find((x) => x.id === slot);
            if (!s)
              problems.push(
                `${firearm.id}: loadout names unknown slot "${slot}"`
              );
            else if (id !== null && !s.options.some((o) => o.id === id))
              problems.push(
                `${firearm.id}: loadout names unknown product "${id}"`
              );
          }
          const code = encodeBuild(build, def);
          const back = decodeBuild(code, def);
          if (!back || back.firearmId !== firearm.id)
            problems.push(
              `${firearm.id}: share code "${code}" loses the firearm`
            );
        } catch (e) {
          problems.push(`${firearm.id}: threw ${(e as Error).message}`);
        }
      }
      expect(problems).toEqual([]);
    });
  }
);
