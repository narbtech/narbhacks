import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { IRON_SIGHTS } from "../../catalog/research/iron-sights";
import { TOP_OPTICS } from "../../catalog/research/top-optics";
import type { CowitnessSettings } from "../../state/extras";
import { cowitnessInit, opticZooms } from "./open";
import { SightPicture, VZ_MAX, VZ_MIN, vzStep } from "./SightPicture";

/** The picture's markup, with the attribute escapes undone so names read as in the app. */
const draw = (
  o: (typeof TOP_OPTICS)[number],
  s: CowitnessSettings,
  plat: "pistol" | "rifle"
) =>
  renderToStaticMarkup(createElement(SightPicture, { o, s, plat, uid: "t" }))
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&");

describe("co-witness view", () => {
  it("offers zoom steps that double up to the top power", () => {
    expect(opticZooms("1-6x")).toEqual([1, 2, 4, 6]);
    expect(opticZooms("1-8x")).toEqual([1, 2, 4, 8]);
    expect(opticZooms("4-16x")).toEqual([4, 8, 16]);
    expect(opticZooms("3x")).toEqual([3]);
    expect(opticZooms(undefined)).toEqual([1]);
  });

  it("steps the view zoom within its range", () => {
    expect(vzStep(1, 1)).toBe(1.4);
    expect(vzStep(1, -1)).toBe(0.75);
    expect(vzStep(VZ_MAX, 1)).toBe(VZ_MAX);
    expect(vzStep(VZ_MIN, -1)).toBe(VZ_MIN);
  });

  it("starts from typical settings and keeps the sight choices when the optic changes", () => {
    const dot = TOP_OPTICS.find((o) => o.id === "holo-507c");
    const lpvo = TOP_OPTICS.find((o) => o.mag && o.cat === "lpvo");
    if (!dot || !lpvo) throw new Error("optics missing");
    const p = cowitnessInit(dot, true, null);
    expect(p).toMatchObject({
      optic: "holo-507c",
      dist: 15,
      iron: "trij-supp",
      which: "both",
      light: "day",
      vz: 1,
    });
    const r = cowitnessInit(dot, false, null);
    expect(r).toMatchObject({ dist: 25, iron: "mbus2", which: "front" });
    const m = cowitnessInit(lpvo, false, null, { ...r, light: "low", vz: 2 });
    expect(m).toMatchObject({
      dist: 100,
      zoom: opticZooms(lpvo.mag)[0],
      iron: "mbus2",
      light: "low",
      vz: 2,
    });
  });

  it("draws every optic on both kinds of gun, with unique ids in each picture", () => {
    for (const plat of ["pistol", "rifle"] as const) {
      for (const o of TOP_OPTICS) {
        if (o.cat === "mag") continue;
        const s = cowitnessInit(o, plat === "pistol", null);
        for (const extra of [{}, { light: "low", focus: "sights", vz: 0.4 }]) {
          const svg = draw(o, { ...s, ...extra }, plat);
          expect(svg).toContain(`Shooter's view through the ${o.b} ${o.n}`);
          const ids = [...svg.matchAll(/ id="([^"]+)"/g)].map((x) => x[1]);
          expect(new Set(ids).size).toBe(ids.length);
          // every url(#id) reference points at something defined in the picture
          for (const ref of svg.matchAll(/url\(#([^)]+)\)/g))
            expect(ids).toContain(ref[1]);
        }
      }
    }
  });

  it("draws every iron sight and colour", () => {
    const o = TOP_OPTICS.find((x) => x.id === "holo-507c");
    if (!o) throw new Error("optic missing");
    for (const iron of IRON_SIGHTS) {
      const s = cowitnessInit(o, iron.plat === "pistol", null);
      for (const c of iron.cols) {
        const svg = draw(
          o,
          { ...s, iron: iron.id, ironCol: c.id, which: "both" },
          iron.plat
        );
        expect(svg).toContain(`${iron.b} ${iron.n}`);
      }
    }
  });
});
