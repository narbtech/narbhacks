/**
 * Dominic's owner tools: the ammo check, speed and recoil, the zero card, the
 * owner file and the makers' safety notices. The expected figures are what
 * his version of the app shows for the same builds (checked 2026-12-09, when
 * these were moved into this source).
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import type { SavedBuild } from "../contracts";
import { loadPlatform } from "../platforms";
import { baseBuild } from "../state/share";
import type { Build, PlatformDef } from "../types";
import { atmosphere, dragCd, solveTrajectory } from "./ballistics";
import { getFirearm } from "./index";
import {
  barrelInches,
  cartridge,
  chamberOf,
  freeRecoil,
  household,
  localDate,
  muzzleEnergy,
  niceDate,
  noticeLine,
  noticesFor,
  savedBuildCartridge,
  signed1,
  velocityAt,
} from "./owner";
import {
  batteryCalendar,
  ownerFileHtml,
  ownerParts,
  readOwnerRecords,
  saveOwnerRecord,
} from "./ownerFile";
import {
  CALIBER_KEYS,
  CARTRIDGES,
  MAKER_NOTICES,
  NOTICES_CHECKED,
  NOTICES_CHECKED_ISO,
  OWNER_SOURCES,
} from "./research/owner-data";
import { buildWeight } from "./weights";
import { beadOnly, sightHeight, zeroClass, zeroStart } from "./zero";

const defs = new Map<string, PlatformDef>();
async function defOf(platform: string): Promise<PlatformDef> {
  let d = defs.get(platform);
  if (!d) {
    d = await loadPlatform(platform as PlatformDef["id"]);
    defs.set(platform, d);
  }
  return d;
}

/** A firearm as it ships (or a platform's own build), optionally with some parts changed. */
async function open(
  id: string,
  picks: Record<string, string | null> = {}
): Promise<{ def: PlatformDef; build: Build }> {
  const fa = getFirearm(id);
  const def = await defOf(fa ? fa.platform : id);
  const build = baseBuild(def, fa ? fa.id : null);
  Object.assign(build.picks, picks);
  return { def, build: def.reconcile(build).build };
}

const saved = (id: string, code: string, firearmId: string | null) =>
  ({
    id,
    name: id,
    code,
    firearmId,
    createdAt: "2026-12-01T00:00:00.000Z",
    updatedAt: "2026-12-01T00:00:00.000Z",
  }) as SavedBuild;

describe("chamber", () => {
  it("reads the maker's listing", async () => {
    const { def, build } = await open("smith-wesson-mp15-sport-iii");
    expect(chamberOf(def, build, {})).toMatchObject({
      key: "556nato",
      from: "listing",
    });
  });

  it("never reads a listed gun's own barrel: it may stand in from another model", async () => {
    // the HK45's factory barrel is shown by a 9 mm service barrel
    const { def, build } = await open("hk-hk45");
    expect(chamberOf(def, build, {})).toMatchObject({
      key: "45acp",
      from: "listing",
    });
  });

  it("follows a barrel that names its cartridge on a platform build", async () => {
    const { def, build } = await open("ar15", {
      barrel: "ax-bbl-faxon-300blk-16-gunner",
    });
    expect(chamberOf(def, build, {})).toMatchObject({
      key: "300blk",
      from: "barrel",
    });
    const plain = await open("ar15");
    expect(chamberOf(plain.def, plain.build, {}).key).toBe("556nato");
  });

  it("asks the owner when the listing names no cartridge", async () => {
    const { def, build } = await open("ruger-mark-iv-target");
    expect(chamberOf(def, build, {})).toMatchObject({
      key: null,
      from: "unknown",
    });
    expect(
      chamberOf(def, build, { "ruger-mark-iv-target": "22lr" })
    ).toMatchObject({ key: "22lr", from: "owner" });
  });

  it("reads saved builds from their codes", () => {
    expect(
      savedBuildCartridge(
        saved("a", "ar15;barrel=ax-bbl-faxon-300blk-16-gunner", null)
      )
    ).toBe("300blk");
    expect(
      savedBuildCartridge(
        saved("b", "shotgun;fa=mossberg-590a1-9-shot", "mossberg-590a1-9-shot")
      )
    ).toBe("12ga");
    expect(savedBuildCartridge(saved("c", "ak", null))).toBe("762x39");
    expect(savedBuildCartridge(saved("d", "bolt", null))).toBeNull();
  });
});

describe("ammo mix-ups across saved builds", () => {
  const garage = [
    saved(
      "M&P15",
      "ar15;fa=smith-wesson-mp15-sport-iii",
      "smith-wesson-mp15-sport-iii"
    ),
    saved("300 BLK host", "ar15;barrel=ax-bbl-faxon-300blk-16-gunner", null),
    saved(
      "Nova 20",
      "shotgun;fa=benelli-nova-pump-compact-20",
      "benelli-nova-pump-compact-20"
    ),
  ];

  it("warns about .300 BLK next to 5.56 and 20 gauge next to 12", () => {
    const ar = household(
      "556nato",
      "ar15;fa=smith-wesson-mp15-sport-iii",
      garage
    );
    expect(ar.saved).toBe(3);
    expect(ar.counted).toBe(2); // this build itself is left out
    expect(ar.mixes.map((x) => [x.m.t, x.m.lvl, x.who])).toEqual([
      [".300 BLK and 5.56 rounds are easy to mix up", "bad", ["300 BLK host"]],
    ]);
    const sg = household("12ga", "shotgun;fa=mossberg-590a1-9-shot", garage);
    expect(sg.mixes.map((x) => x.m.t)).toEqual([
      "12 and 20 gauge in the same house",
    ]);
    expect(Object.keys(sg.keys)).toEqual(["556nato", "300blk", "20ga"]);
  });

  it("finds nothing to warn about with no saved builds", () => {
    expect(household("556nato", null, [])).toEqual({
      keys: {},
      saved: 0,
      counted: 0,
      mixes: [],
    });
  });
});

describe("speed, energy and recoil", () => {
  it("uses the published 5.56 barrel-length table (M&P15 Sport III, 16 in, M193)", async () => {
    const { def, build } = await open("smith-wesson-mp15-sport-iii");
    const bbl = barrelInches(def, build, getFirearm(build.firearmId));
    expect(bbl).toBe(16);
    const L = CARTRIDGES["556nato"].loads[0];
    const v = velocityAt("556nato", L, bbl);
    expect(v?.how).toBe("curve");
    expect(v?.v).toBeCloseTo(3132.8695652173915, 9);
    expect(muzzleEnergy(L.w, v?.v ?? 0)).toBeCloseTo(1198.431621284658, 9);
    // the summary's loaded weight, as the ammo section uses it
    const wt = buildWeight(def, build);
    const gunLb = (wt.loaded || wt.total) / 16;
    expect(gunLb).toBeCloseTo(7.32625, 9);
    const rec = freeRecoil("556nato", L, v?.v, gunLb);
    expect(rec?.e).toBeCloseTo(3.3492140292323525, 9);
  });

  it("keeps the test-barrel figure for the barrel it was measured in", () => {
    const L = CARTRIDGES["9mm"].loads[0];
    expect(velocityAt("9mm", L, 4)).toMatchObject({ v: 1180, how: "same" });
  });

  it("moves a handgun speed by fps per inch, then up to the published carbine gain", () => {
    const L = CARTRIDGES["9mm"].loads[0];
    expect(
      [3, 5, 6, 10.5, 16].map((x) => {
        const v = velocityAt("9mm", L, x);
        return [v?.v, v?.how];
      })
    ).toEqual([
      [1130, "k"],
      [1230, "k"],
      [1280, "k"],
      [1280, "between"],
      [1280, "carbine"],
    ]);
  });

  it("says so when no figure moves the speed with barrel length", () => {
    const L = CARTRIDGES["12ga"].loads[0];
    expect(velocityAt("12ga", L, 20)?.how).toBe("none");
  });
});

describe("maker safety notices", () => {
  it("shows the Ruger Mark IV recall", () => {
    const fa = getFirearm("ruger-mark-iv-target");
    expect(noticesFor(fa).map((n) => n.id)).toEqual(["ruger-mark-iv-2017"]);
    expect(noticeLine(fa)?.lvl).toBe("bad");
  });

  it("names makers not read yet instead of showing them as clear", () => {
    expect(noticeLine(getFirearm("glock-19-gen5-mos"))).toEqual({
      lvl: "info",
      t: "Gunsemble has not read Glock's safety notices yet. Check Glock's website for recalls.",
    });
    expect(noticeLine(getFirearm("mossberg-590a1-9-shot"))?.lvl).toBe("ok");
  });

  it("stops showing a clear check once the read is over a month old", () => {
    expect(niceDate(NOTICES_CHECKED_ISO)).toBe(NOTICES_CHECKED);
    const at = (id: string, y: number, m: number, d: number) => {
      vi.useFakeTimers({ toFake: ["Date"] });
      vi.setSystemTime(new Date(y, m - 1, d, 12, 0));
      const line = noticeLine(getFirearm(id));
      vi.useRealTimers();
      return line;
    };
    const mossberg = "mossberg-590a1-9-shot";
    // 31 days after the 8 December 2026 read
    expect(at(mossberg, 2027, 1, 8)).toMatchObject({
      lvl: "ok",
      t: "No maker safety notices on file for the 590A1 9-Shot. Mossberg's recall page was read on 8 December 2026.",
    });
    expect(at(mossberg, 2027, 1, 9)).toMatchObject({
      lvl: "info",
      t: "No maker safety notices were on file for the 590A1 9-Shot when Gunsemble last read Mossberg's recall page, on 8 December 2026 (over a month ago). Check Mossberg's page for anything newer.",
    });
    expect(at(mossberg, 2027, 2, 20)?.t).toContain("(about 2 months ago)");
    expect(at(mossberg, 2027, 12, 10)?.t).toContain("(over a year ago)");
    // a notice on file is shown whatever the date
    expect(at("ruger-mark-iv-target", 2028, 1, 1)?.lvl).toBe("bad");
  });

  it("names only firearms on file, each notice with its maker's page", () => {
    for (const n of MAKER_NOTICES) {
      expect(n.u).toMatch(/^https?:\/\//);
      for (const id of n.ids) expect(getFirearm(id), id).toBeTruthy();
    }
  });
});

describe("zero and holdover card", () => {
  it("starts from the build's sight height and the cartridge's usual zero", async () => {
    const { def, build } = await open("smith-wesson-mp15-sport-iii");
    expect(zeroStart(def, build, {}, null)).toEqual({
      load: "556-55-m193",
      z: 50,
      h: 2.72,
      v: null,
      unit: "moa",
      alt: 0,
      temp: 59,
      wind: 10,
    });
    expect(sightHeight(def, build).how).toMatch(/^rail top 1\.18 in/);
  });

  it("works out where a 50 yd zero crosses again (5.56 M193 from 16 in)", () => {
    const L = CARTRIDGES["556nato"].loads[0];
    const sol = solveTrajectory({
      v0: 3133,
      bc: L.bc,
      model: L.m,
      wGr: L.w,
      h: 2.72,
      zero: 50,
      maxX: 520,
      step: 5,
      xs: [5, 10, 25, 50, 100, 150, 200, 250, 300, 400, 500],
      windMph: 10,
      altFt: 0,
      tempF: 59,
    });
    expect(sol.ok).toBe(true);
    expect(sol.near).toBeCloseTo(50, 6);
    expect(sol.far).toBeCloseTo(234.31, 1);
    expect(sol.apex?.x).toBeCloseTo(146.22, 1);
    expect(sol.apex?.y).toBeCloseTo(2.25, 2);
    expect(sol.rows[0]).toMatchObject({ x: 0, y: -2.72 });
    const at50 = sol.rows.find((r) => r.x === 50);
    expect(at50?.y).toBe(0);
  });

  it("refuses a zero the bullet cannot reach", () => {
    const sol = solveTrajectory({ v0: 1000, bc: 0.1, zero: 4000 });
    expect(sol.ok).toBe(false);
    expect(sol.err).toMatch(/cannot reach 4000 yd/);
  });

  it("uses the standard atmosphere and drag tables", () => {
    const air = atmosphere({});
    expect(air.rho).toBeCloseTo(1.225, 6);
    expect(air.a / 0.3048).toBeCloseTo(1116.45, 1);
    expect(dragCd("G1", 1)).toBe(0.4805);
    expect(dragCd("G7", 2.025)).toBeCloseTo((0.298 + 0.2951) / 2, 9);
  });

  it("gives no card for a bead, which cannot be adjusted", async () => {
    const bead = await open("mossberg-590a1-9-shot");
    expect(beadOnly(bead.def, bead.build)).toBe(true);
    const ghost = await open("mossberg-590a1-9-shot", {
      sights: "sg-si-ghost",
    });
    expect(beadOnly(ghost.def, ghost.build)).toBe(false);
    expect(sightHeight(ghost.def, ghost.build).h).toBeCloseTo(29.5 / 25.4, 9);
  });

  it("picks distances for the kind of gun", async () => {
    const g = await open("glock-19-gen5-mos");
    expect(zeroClass("9mm", g.def, 4, CARTRIDGES["9mm"].loads[0])).toBe("hg");
    const pcc = await open("ruger-pc-carbine-19102");
    expect(zeroClass("9mm", pcc.def, 16, CARTRIDGES["9mm"].loads[0])).toBe(
      "pcc"
    );
    const blk = CARTRIDGES["300blk"].loads.find((l) => l.v < 1200);
    const ar = await open("ar15");
    expect(zeroClass("300blk", ar.def, 9, blk)).toBe("sub");
  });

  it("writes holds with a real minus sign", () => {
    expect([signed1(1.24), signed1(-0.04), signed1(-2.26)]).toEqual([
      "+1.2",
      "0.0",
      "−2.3",
    ]);
  });
});

describe("owner file", () => {
  // tests share one environment, so put back whatever window was there
  const g = globalThis as { window?: unknown };
  const before = g.window;
  afterEach(() => {
    if (before === undefined) delete g.window;
    else g.window = before;
  });

  it("values a gun at its MSRP plus the parts changed", async () => {
    const stock = await open("smith-wesson-mp15-sport-iii");
    const p = ownerParts(stock.def, stock.build);
    expect(p.value).toBe(799);
    expect(p.rows.every((r) => !r.counted)).toBe(true);
    const opt = stock.def.slots
      .find((s) => s.id === "optic")
      ?.options.find((o) => o.id.startsWith("gx-"));
    expect(opt).toBeTruthy();
    const changed = await open("smith-wesson-mp15-sport-iii", {
      optic: opt?.id ?? null,
    });
    const q = ownerParts(changed.def, changed.build);
    expect(q.value).toBeGreaterThan(799);
    expect(q.bats.length).toBe(1);
  });

  it("leaves the serial number out of a copy when asked, and escapes what the owner typed", async () => {
    const { def, build } = await open("glock-19-gen5-mos");
    const parts = ownerParts(def, build);
    const input = {
      title: "Glock 19 Gen5 MOS",
      sub: "9mm Luger",
      rec: { serial: "AB<12>", notes: "a & b" },
      withSerial: false,
      parts,
      recalls: [],
      recallLine: noticeLine(getFirearm("glock-19-gen5-mos")),
      code: "pistol;fa=glock-19-gen5-mos",
    };
    const without = ownerFileHtml(input);
    expect(without).toContain("(left out of this copy)");
    expect(without).not.toContain("AB&lt;12&gt;");
    expect(without).toContain("a &amp; b");
    expect(without).toContain(OWNER_SOURCES.atfRecord.u);
    expect(ownerFileHtml({ ...input, withSerial: true })).toContain(
      "AB&lt;12&gt;"
    );
  });

  it("writes battery reminders as a calendar file", () => {
    const ics = batteryCalendar(
      [{ part: "Holosun 507C", batt: "CR1632; or CR2032, x1", life: null }],
      6,
      "My build"
    );
    expect(ics.startsWith("BEGIN:VCALENDAR\r\nVERSION:2.0\r\n")).toBe(true);
    expect(ics.endsWith("END:VCALENDAR\r\n")).toBe(true);
    expect(ics).toContain("RRULE:FREQ=MONTHLY;INTERVAL=6");
    expect(ics).toContain(
      "SUMMARY:Battery check: Holosun 507C (CR1632\\; or CR2032\\, x1)"
    );
  });

  it("keeps records in this browser only, and says when it cannot", () => {
    expect(readOwnerRecords()).toEqual({});
    expect(saveOwnerRecord("f:x", { serial: "1" })).toBe(false);
    const mem = new Map<string, string>();
    g.window = {
      localStorage: {
        getItem: (k: string) => mem.get(k) ?? null,
        setItem: (k: string, v: string) => mem.set(k, v),
        removeItem: (k: string) => mem.delete(k),
      },
    };
    expect(saveOwnerRecord("f:x", { serial: "1" })).toBe(true);
    expect(readOwnerRecords()).toEqual({ "f:x": { serial: "1" } });
    expect([...mem.keys()]).toEqual(["gunsemble:owner-records"]);
  });
});

describe("dates", () => {
  const tz = process.env.TZ;
  afterEach(() => {
    vi.useRealTimers();
    if (tz === undefined) delete process.env.TZ;
    else process.env.TZ = tz;
  });

  it("are the owner's own calendar date, not the UTC one", async () => {
    const { def, build } = await open("glock-19-gen5-mos");
    const parts = ownerParts(def, build);
    process.env.TZ = "America/Los_Angeles";
    // 9 pm on 29 August 2027 in Los Angeles is already 30 August in UTC
    const evening = new Date(2027, 7, 29, 21, 0);
    expect(evening.toISOString().slice(0, 10)).toBe("2027-08-30");
    expect(localDate(evening)).toBe("2027-08-29");
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(evening);
    const html = ownerFileHtml({
      title: "Glock 19 Gen5 MOS",
      sub: "9mm Luger",
      rec: {},
      withSerial: true,
      parts,
      recalls: [],
      recallLine: null,
      code: "pistol;fa=glock-19-gen5-mos",
    });
    expect(html).toContain("Owner file made with Gunsemble on 2027-08-29.");
  });

  it("start battery reminders on day 28 or earlier, so no month is skipped", () => {
    const bats = [{ part: "Holosun 507C", batt: "CR1632", life: null }];
    vi.useFakeTimers({ toFake: ["Date"] });
    // 29 August + 6 months would start on 29 February 2028, and the repeat
    // would skip every later February
    vi.setSystemTime(new Date(2027, 7, 29, 12, 0));
    expect(batteryCalendar(bats, 6, "")).toContain(
      "DTSTART;VALUE=DATE:20280228"
    );
    vi.setSystemTime(new Date(2027, 2, 31, 12, 0));
    expect(batteryCalendar(bats, 6, "")).toContain(
      "DTSTART;VALUE=DATE:20270928"
    );
    vi.setSystemTime(new Date(2027, 11, 9, 12, 0));
    expect(batteryCalendar(bats, 12, "")).toContain(
      "DTSTART;VALUE=DATE:20281209"
    );
  });
});

describe("owner data", () => {
  it("cites a source on file for every figure", () => {
    for (const [key, c] of Object.entries(CARTRIDGES)) {
      for (const L of c.loads) {
        expect(OWNER_SOURCES[L.vSrc], `${key} ${L.id}`).toBeTruthy();
        if (L.bcSrc) expect(OWNER_SOURCES[L.bcSrc]).toBeTruthy();
      }
      if (c.kSrc) expect(OWNER_SOURCES[c.kSrc], key).toBeTruthy();
      if (c.rc) expect(OWNER_SOURCES[c.rc.src], key).toBeTruthy();
    }
    for (const k of Object.values(CALIBER_KEYS))
      expect(cartridge(k), k).toBeTruthy();
  });
});
