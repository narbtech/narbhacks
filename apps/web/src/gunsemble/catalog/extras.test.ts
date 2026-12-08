/**
 * Dominic's additions to the build summary: the factory build, part weights,
 * the state law check, and the top-50 optics with their mounting plates.
 * The expected figures below are what his version of the app showed for the
 * same builds (checked 2026-12-08, before these were moved into this source).
 */
import { describe, expect, it } from "vitest";
import { loadPlatform } from "../platforms";
import { baseBuild } from "../state/share";
import { factoryStock } from "../state/stock";
import type { Build, PlatformDef } from "../types";
import { firearms, getFirearm } from "./index";
import { buildFeatures, evaluateState, STATE_ORDER } from "./laws";
import { MOUNT_SOURCES, OPTIC_MOUNTS } from "./research/optic-mounts";
import {
  FEDERAL_RULES,
  GENERAL_LAW_SOURCES,
  LAW_SOURCES,
  STATE_GENERAL_RULES,
  STATE_LAWS,
} from "./research/state-laws";
import { OPTIC_SOURCES, TOP_OPTICS } from "./research/top-optics";
import { mountSystemFor, mountsFor } from "./topOptics";
import { buildWeight } from "./weights";

const defs = new Map<string, PlatformDef>();
async function defOf(platform: string): Promise<PlatformDef> {
  let d = defs.get(platform);
  if (!d) {
    d = await loadPlatform(platform as PlatformDef["id"]);
    defs.set(platform, d);
  }
  return d;
}

/** A firearm as it ships, optionally with some parts changed (repaired the way the store does). */
async function open(
  firearmId: string,
  picks: Record<string, string | null> = {}
): Promise<{ def: PlatformDef; build: Build }> {
  const fa = getFirearm(firearmId);
  if (!fa) throw new Error(`no firearm ${firearmId}`);
  const def = await defOf(fa.platform);
  const build = baseBuild(def, fa.id);
  Object.assign(build.picks, picks);
  return { def, build: def.reconcile(build).build };
}

const titles = (code: string, def: PlatformDef, build: Build) => {
  const v = evaluateState(code, buildFeatures(def, build), null);
  return {
    level: v.level,
    flags: v.items.filter((i) => i.level !== "note").map((i) => i.t),
  };
};

describe("factory build", () => {
  it("is how the firearm ships: accessories off, the maker's own parts where the catalog has them", async () => {
    const { def, build } = await open("glock-19-gen5-mos");
    expect(build.picks).toEqual({
      slide: "sl-oem",
      barrel: "pf-bbl-40",
      muzzle: null,
      frame: "pf-fr-compact",
      trigger: "pt-oem",
      guideRod: "pf-gr-steel",
      controls: null,
      backplate: null,
      magazine: "pmag-15",
      baseplate: null,
      optic: null,
      sights: "pf-si-polymer",
      light: null,
      magwell: null,
    });
    expect(factoryStock(def, build).standIn).toEqual({});
  });

  it("marks parts that only stand in for the maker's own", async () => {
    const { def, build } = await open("daniel-defense-ddm4-v7");
    expect(build.picks.optic).toBeNull();
    expect(build.picks.sling).toBeNull();
    expect(Object.keys(factoryStock(def, build).standIn).sort()).toEqual([
      "barrel",
      "bcg",
      "grip",
      "handguard",
      "magazine",
      "stock",
    ]);
  });
});

describe("weight", () => {
  it("starts from the maker's listed weight and adds the loaded magazine", async () => {
    const { def, build } = await open("glock-19-gen5-mos");
    const wt = buildWeight(def, build);
    expect(wt.basis).toBe("factory");
    expect(wt.total).toBeCloseTo(21.34, 6);
    expect(wt.rounds).toBe(15);
    expect(wt.cart).toBe(0.42);
    expect(wt.loaded).toBeCloseTo(27.64, 6);
  });

  it("adds the weight of a changed part to the factory figure", async () => {
    const { def, build } = await open("daniel-defense-ddm4-v7", {
      optic: "gx-sig-romeo5",
    });
    const wt = buildWeight(def, build);
    expect(wt.factoryOz).toBeCloseTo(99.2, 6);
    expect(wt.delta).toBeCloseTo(5.1, 6);
    expect(wt.total).toBeCloseTo(104.3, 6);
    expect(wt.rows.find((r) => r.slot.id === "optic")?.kind).toBe("maker");
  });

  it("gives every firearm on file a finite weight", async () => {
    for (const f of firearms) {
      const def = await defOf(f.platform);
      const wt = buildWeight(def, baseBuild(def, f.id));
      expect(Number.isFinite(wt.total) && wt.total > 0, f.id).toBe(true);
    }
  });
});

describe("state laws", () => {
  it("flags a Glock 19 Gen5 in California and New York, and nothing in Texas", async () => {
    const { def, build } = await open("glock-19-gen5-mos");
    expect(titles("CA", def, build)).toEqual({
      level: "bad",
      flags: [
        "Magazine over 10 rounds (this build: 15)",
        "Glock-pattern pistol rule (in force)",
        "Not a California roster model",
      ],
    });
    expect(titles("NY", def, build)).toEqual({
      level: "bad",
      flags: [
        "Magazine over 10 rounds (this build: 15)",
        "Glock-pattern pistol rule (passed)",
      ],
    });
    expect(titles("TX", def, build)).toEqual({ level: "ok", flags: [] });
  });

  it("checks an AR-15 against assault-weapon definitions", async () => {
    const { def, build } = await open("daniel-defense-ddm4-v7");
    for (const code of ["CA", "NY", "IL", "NJ"])
      expect(titles(code, def, build).flags, code).toContain(
        "Matches the assault-weapon definition"
      );
  });

  it("names a roster state for a revolver without calling it banned", async () => {
    const { def, build } = await open("smith-wesson-686-plus-4");
    expect(titles("CA", def, build)).toEqual({
      level: "warn",
      flags: ["Handgun roster state"],
    });
  });

  it("evaluates every firearm on file in all 50 states and DC", async () => {
    for (const f of firearms) {
      const def = await defOf(f.platform);
      const X = buildFeatures(def, baseBuild(def, f.id));
      for (const code of STATE_ORDER)
        expect(["ok", "warn", "bad"], `${f.id} ${code}`).toContain(
          evaluateState(code, X, null).level
        );
    }
  });
});

describe("research data", () => {
  it("covers 50 states and DC, every rule with a source on file", () => {
    expect(STATE_ORDER).toHaveLength(51);
    const missing: string[] = [];
    const check = (where: string, keys: string[] | undefined) => {
      for (const k of keys ?? [])
        if (!LAW_SOURCES[k]) missing.push(`${where}: ${k}`);
    };
    for (const [code, L] of Object.entries(STATE_LAWS)) {
      check(`${code} mag`, L.mag?.src);
      check(`${code} aw`, L.aw?.src);
      check(`${code} hg`, L.hg?.src);
      check(`${code} conv`, L.conv?.src);
      expect(STATE_GENERAL_RULES[code], code).toBeDefined();
    }
    for (const r of FEDERAL_RULES.points) check(r.t, r.src);
    check("general", GENERAL_LAW_SOURCES);
    expect(missing).toEqual([]);
  });

  it("ranks 50 optics, each with its own plates and sources", () => {
    const ranks = TOP_OPTICS.map((o) => o.pop).filter((p) => p != null);
    expect(new Set(ranks).size).toBe(50);
    for (const o of TOP_OPTICS) {
      for (const s of o.src ?? [])
        expect(OPTIC_SOURCES[s], `${o.id} ${s}`).toBeDefined();
      if (o.fp.length) expect(mountsFor(o).length, o.id).toBeGreaterThan(0);
    }
    for (const m of OPTIC_MOUNTS)
      expect(MOUNT_SOURCES[m.s], `${m.id} ${m.s}`).toBeDefined();
  });

  it("finds the mounting system of a Glock MOS slide", async () => {
    const { def } = await open("glock-19-gen5-mos");
    expect(
      mountSystemFor(def, getFirearm("glock-19-gen5-mos") ?? null)
    ).toEqual({
      sys: "mos",
      label: "Glock MOS (full-size and compact double-stack, Gen4/Gen5)",
    });
  });
});
