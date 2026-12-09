/**
 * Rimfire barrel band: it wraps the fore-end's actual section (the same
 * U-shaped superellipse the stock is lofted from) and the barrel, instead of
 * a square loop that stood off the wood.
 */
import {
  arc,
  cylZ,
  extrudeZY,
  Kit,
  type PartGeo,
  poly,
  withHoles,
} from "../kit";
import { RF, type Section, sectionAt, shapeFactor, taperR } from "../rimfire";

/** One loop of the band round the fore-end section at X and the barrel (radius a), grown by s. */
function bandRing(
  sec: Section,
  X: number,
  a: number,
  s: number
): [number, number][] {
  const pts: [number, number][] = [];
  const n = 24;
  const top = 1;
  const right: [number, number][] = [];
  for (let k = 0; k <= n; k++) {
    const ph = -Math.PI / 2 + (k / n) * Math.PI;
    const sn = Math.sin(ph);
    const cs = Math.cos(ph);
    const p = sn > 0 ? sec.pt || sec.p : sec.p;
    const w = 2 / p;
    const T = Math.sign(sn) * Math.abs(sn) ** w;
    const M = Math.abs(cs) ** w;
    const y = sec.yc + (sec.H + s) * T;
    if (y > top) break;
    right.push([(sec.W * shapeFactor("carbine", X, T) + s) * M, y]);
  }
  const last = right[right.length - 1];
  if (last[1] < top - 0.05) right.push([last[0], top]);
  const over = arc(0, 0, a + s, 22, 158, 12);
  for (const q of right) pts.push([q[0], q[1]]);
  for (const q of over) pts.push(q);
  for (let i = right.length - 1; i >= 1; i--)
    pts.push([-right[i][0], right[i][1]]);
  return pts;
}

export function realBand(): PartGeo | null {
  const X = RF.BAND_X;
  const sec = sectionAt("carbine", X);
  const a = taperR(X);
  if (!sec) return null;
  const outer = bandRing(sec, X, a, 1.8);
  const inner = bandRing(sec, X, a, 0);
  const k = new Kit().add(
    "metal",
    extrudeZY(withHoles(poly(outer, 0), poly(inner, 0)), X - 6, X + 6, 0.6, 2)
  );
  // clamp screw on the left side, a third of the way up the band
  const yS = sec.yc - sec.H * 0.45;
  const T = (yS - sec.yc) / sec.H;
  const wz =
    sec.W *
    shapeFactor("carbine", X, T) *
    (1 - Math.abs(T) ** sec.p) ** (1 / sec.p);
  k.add("steel", cylZ(2.6, -wz - 3.2, -wz - 1.4, X, yS, 14));
  return k.build();
}
