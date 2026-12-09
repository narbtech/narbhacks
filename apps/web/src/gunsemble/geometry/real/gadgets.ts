/**
 * Rail accessories rebuilt as smooth solids: the angled fore grip.
 */
import type { AccessoryModel } from "../accessories";
import { cylZ, rbox } from "../kit";
import { outline, part, sm } from "./core";
import * as S from "./sdf";

/**
 * AFG-style angled fore grip: a sculpted palm ramp, fully rounded edges,
 * wider where the palm sits, finger ridges moulded across the ramp, and the
 * rail clamp with its two cross bolts.
 */
export function realAfg(): AccessoryModel {
  const prof = [
    [68, -6, 1.5],
    [70, 2, 3],
    [66.5, 11, 4],
    [56, 13.4, 5],
    [45, 10.6, 8],
    [20, 20.4, 12],
    [-25, 38, 12],
    [-46, 45.6, 9],
    [-58, 43.4, 9],
    [-66, 30, 8],
    [-69, 6, 3],
    [-68, -6, 1.5],
  ];
  const S2 = outline(prof, 5, 0.3);
  const wf = (x: number, y: number) =>
    12.5 + 4.6 * sm((y - 2) / 34) + 0.6 * sm((-x - 20) / 40);
  const rf = (x: number, y: number) =>
    Math.min(wf(x, y) * 0.8, 3 + 8 * sm((y - 6) / 26));
  const body = S.extrude(S2, wf, rf);
  // ridges across the ramp: shallow grooves along the line from (45, 10.6) to (-25, 38)
  let ux = -70;
  let uy = 27.4;
  const L = Math.sqrt(ux * ux + uy * uy);
  ux /= L;
  uy /= L;
  const ridged = (x: number, y: number, z: number) => {
    const d = body.f(x, y, z);
    if (d > 2) return d;
    const t = ((x - 45) * ux + (y - 10.6) * uy) / L;
    const off = (x - 45) * uy - (y - 10.6) * ux;
    if (t < 0.1 || t > 0.95 || off < -4) return d;
    const k = Math.cos(((t - 0.14) / 0.095) * Math.PI * 2);
    return d + 0.45 * sm((k - 0.55) / 0.45) * sm((off + 4) / 3);
  };
  const P = part().sdf("furniture", { f: ridged, b: body.b }, 0.75, {
    lip: 1.3,
  });
  P.kit("furniture", rbox(-64, 64, -6.6, -3.6, -17.6, 17.6, 1.2, 2));
  P.kit(
    "steel",
    cylZ(2.5, -18.2, 18.2, 52, 3.4, 10),
    cylZ(2.5, -18.2, 18.2, -52, 6, 10)
  );
  return { geo: P.out(), span: [-68, 68] };
}
