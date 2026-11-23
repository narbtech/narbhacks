import { describe, expect, it } from "vitest";
import {
  buildDimLines,
  clampLabel,
  figureLabel,
  lengthLabel,
  type Project,
} from "./dimensionLineMath";

const stated = {
  lengthIn: 7.28,
  lengthMaxIn: null,
  heightIn: 4.17,
  widthIn: 1.26,
};
// orthographic side view: x right, y up, 1 mm = 1 px
const side: Project = (p) => ({ x: 300 + p[0], y: 300 - p[1] });
const box = { min: [0, 0, -15], max: [200, 110, 15] } as const;

describe("dimension label", () => {
  it("leads with the chosen unit", () => {
    expect(figureLabel(7.28, "imperial")).toBe("7.28 in · 185 mm");
    expect(figureLabel(7.28, "metric")).toBe("185 mm · 7.28 in");
  });
  it("uses the longest figure and says so for a range", () => {
    expect(
      lengthLabel({ ...stated, lengthIn: 32.5, lengthMaxIn: 35.75 }, "imperial")
    ).toBe("35.75 in · 908 mm · stock extended");
    expect(lengthLabel({ ...stated, lengthIn: null }, "imperial")).toBeNull();
  });
});

describe("dimension lines", () => {
  const fit = { length: "overall", height: true, width: true } as const;
  it("draws length and height, and width only when asked", () => {
    const k = (w: boolean) =>
      buildDimLines({
        box,
        fit,
        stated,
        units: "imperial",
        project: side,
        showWidth: w,
      }).map((l) => l.kind);
    expect(k(false)).toEqual(["length", "height"]);
    // width is edge-on from the side, so it is dropped even when asked
    expect(k(true)).toEqual(["length", "height"]);
  });
  it("skips lines the sizing did not match", () => {
    const lines = buildDimLines({
      box,
      fit: { length: "barrel", height: false, width: false },
      stated,
      units: "imperial",
      project: side,
      showWidth: true,
    });
    expect(lines).toEqual([]);
  });
  it("drops a line behind the camera", () => {
    expect(
      buildDimLines({
        box,
        fit,
        stated,
        units: "imperial",
        project: () => null,
        showWidth: false,
      })
    ).toEqual([]);
  });
});

describe("clampLabel", () => {
  it("keeps the pill inside the area", () => {
    const area = { left: 0, top: 80, right: 390, bottom: 700 };
    expect(clampLabel({ x: 5, y: 10 }, 100, 24, area)).toEqual({
      x: 50,
      y: 92,
    });
    expect(clampLabel({ x: 400, y: 800 }, 100, 24, area)).toEqual({
      x: 340,
      y: 688,
    });
  });
});
