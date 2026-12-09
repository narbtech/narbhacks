/**
 * Striker pistol: one moulded polymer frame traced against a Glock 17 side
 * view (short beavertail, concave web, squared trigger guard, the grip bottom
 * cut level with the bore as on the real frames), with the open magwell, the
 * front-strap cut-out and the magazine-catch dish. The grip still follows the
 * pistol's own grip functions (length, finger grooves, competition flare,
 * slimline width), so every option keeps working. Magazines, base pads and
 * magwells are sheared to sit on the new level bottom.
 */
import { addBoxUVs, bothSides, type PartGeo, type Pt, rbox } from "../kit";
import {
  CATCH_D,
  CATCH_S,
  COS,
  FRAME_TOP,
  type FrameOpts,
  G0,
  GRIP_END,
  type GripSpec,
  gripBack,
  gripFront,
  gripHalf,
  gripPt,
  gripTaper,
  type MagOpts,
  railGeo,
  railSpan,
  SIN,
  SLIM,
} from "../pistol";
import { outline, part, sm } from "./core";
import * as S from "./sdf";

/** Grip bottom: t_b(e) = E + GK (e - 25), about 2 degrees nose-down from level. */
const GK = 0.31;
const bottomAt = (E: number, e: number) => E + GK * (e - 25);
/** Distance down the grip axis of (x, y). */
const gT = (x: number, y: number) => -(x - G0[0]) * SIN - (y - G0[1]) * COS;
/** Distance back from the front strap of (x, y). */
const gE = (x: number, y: number) => -(x - G0[0]) * COS + (y - G0[1]) * SIN;

/** Ellipsoid in grip coordinates (t down the grip, e front to back, z across). */
function gripEllipsoid(
  tc: number,
  ec: number,
  zc: number,
  rt: number,
  re: number,
  rz: number
): S.Sdf {
  const p = gripPt(tc, ec);
  const R = Math.max(rt, re);
  return {
    f: (x, y, z) => {
      const a = (gT(x, y) - tc) / rt;
      const b = (gE(x, y) - ec) / re;
      const c = (z - zc) / rz;
      const k0 = Math.sqrt(a * a + b * b + c * c);
      const a1 = a / rt;
      const b1 = b / re;
      const c1 = c / rz;
      const k1 = Math.sqrt(a1 * a1 + b1 * b1 + c1 * c1) || 1e-9;
      return (k0 * (k0 - 1)) / k1;
    },
    b: [p[0] - R, p[1] - R, zc - rz, p[0] + R, p[1] + R, zc + rz],
  };
}

export function realFrame(o: FrameOpts = {}): PartGeo {
  const E = o.end ?? GRIP_END;
  const dL = o.dL ?? 0;
  const rail = o.rail ?? "full";
  const slim = !!o.slim;
  const fingers = !!o.fingers;
  const comp = !!o.comp;
  const W = slim ? 13.25 * SLIM : 13.25;
  const top = FRAME_TOP;
  const front0 = 168 + dL;
  const ext = comp ? 6 : 0;
  const EF = bottomAt(E, 0);
  const EB = bottomAt(E, 50);
  const cfgF: GripSpec = { E: EF, slim, fingers: false, comp };
  const cfgB: GripSpec = { E: EB, slim, fingers: false, comp };
  const hump = (tt: number) => {
    let r = 0;
    if (fingers)
      for (const n of [35, 54])
        if (n < EF - 10)
          r -= 3.2 * Math.exp(-(((tt - n) / 4.6) * ((tt - n) / 4.6)));
    return r;
  };
  const front = (tt: number) => gripFront(cfgF, tt) + hump(tt);
  const back = (tt: number) => gripBack(cfgB, tt);
  const xt = comp ? -10.5 : -5.2;
  // side profile, world coordinates
  const pts: number[][] = [];
  const P = (q: Pt, r?: number) => {
    pts.push(r ? [q[0], q[1], r] : [q[0], q[1]]);
  };
  P([front0, top + 0.38], 0.9);
  P([0.6, top + 0.38], 0.4);
  P([-0.4, top]);
  P([xt + 1.6, top - 0.9], 2.6);
  P([xt, top - 4.2], 2.4);
  const A: Pt = [xt + 3.6, top - 6.6];
  const B = gripPt(13, back(13));
  P(A);
  const a1 = [A[0] + 6.5, A[1] - 1.4];
  const b1 = [B[0] + 7.5 * SIN, B[1] + 7.5 * COS];
  for (let k = 1; k < 12; k++) {
    const s = k / 12;
    const u = 1 - s;
    P([
      u * u * u * A[0] +
        3 * u * u * s * a1[0] +
        3 * u * s * s * b1[0] +
        s * s * s * B[0],
      u * u * u * A[1] +
        3 * u * u * s * a1[1] +
        3 * u * s * s * b1[1] +
        s * s * s * B[1],
    ]);
  }
  const tB = bottomAt(E, back(EB)) + ext;
  const tF = bottomAt(E, front(EF)) + ext;
  for (let tt = 13; tt < tB - 3; tt += 2) P(gripPt(tt, back(tt)));
  P(gripPt(tB, back(tB)), comp ? 3 : 5);
  P(gripPt(tF, front(tF)), comp ? 2 : 2.6);
  for (let t2 = tF - 2; t2 > 0; t2 -= 1.5) P(gripPt(t2, front(t2)));
  P(gripPt(0, front(0)));
  P([67.8, -31.4], 2.2);
  P([113, -30.5], 2);
  P([118.5, -22.6], 1.6);
  P([front0, -22.6], 1.8);
  const S2 = outline(pts, 0, 0.3);
  // width and edge rounding
  const cfgW: GripSpec = { E, slim, fingers: false, comp };
  const frac = (tt: number, ee: number) => {
    const f0 = front(tt);
    const b0 = back(Math.max(tt, 13));
    return Math.min(1, Math.max(0, (ee - f0) / Math.max(1, b0 - f0)));
  };
  const wf = (x: number, y: number) => {
    const tt = gT(x, y);
    const ee = gE(x, y);
    const g = sm((tt + 2) / 12);
    let wTop = W;
    if (x < 4) wTop = W - (slim ? 1.1 : 1.7) * sm((4 - x) / (4 - xt));
    if (g <= 0) return wTop;
    const tc = Math.max(-9, tt);
    cfgW.E = bottomAt(E, ee);
    const wg = gripHalf(cfgW, tc) * gripTaper(cfgW, frac(tc, ee));
    return wTop + (wg - wTop) * g;
  };
  const rf = (x: number, y: number) => {
    const tt = gT(x, y);
    const ee = gE(x, y);
    const g = sm((tt - 3) / 10);
    let rTop = y > top - 2.2 ? 0.7 : 2.3;
    if (x < 8) rTop = Math.max(rTop, 3.4 * sm((8 - x) / 6));
    if (g <= 0) return rTop;
    let rg = 5.6 + 3.6 * sm(frac(tt, ee));
    if (tt > bottomAt(E, ee) + ext - 6) rg = Math.min(rg, 4.2);
    return rTop + (rg - rTop) * g;
  };
  const body = S.extrude(S2, wf, rf);
  // squared trigger guard, moulded in
  const gw = slim ? 5.7 : 6.4;
  const outer = S.fillet([
    [106, -24, 0],
    [110.6, -28.6, 1.5],
    [110.6, -58.4, 2.6],
    [103, -61.3, 0],
    [76, -61.4, 0],
    [66.4, -60.2, 3],
    [60.6, -56.2, 0],
    [58.1, -50, 0],
    [58.4, -43.5, 0],
    [64, -35, 0],
    [80, -27.5, 0],
  ]);
  const inner = S.fillet([
    [104.6, -29.4, 0],
    [104.6, -53.6, 3.8],
    [101.2, -56.3, 0],
    [76, -56.4, 0],
    [69.4, -55.6, 3],
    [65.4, -52.6, 0],
    [63.6, -47.5, 0],
    [64.2, -40, 0],
    [70, -29.4, 0],
  ]);
  const guard = S.extrude(S.shape([outer, inner], 0.3), gw, 2.5);
  let frame = S.blend(1.6, body, guard);
  // cuts: magwell, front-strap cut-out, magazine-catch dish
  const hzM = slim ? 8.3 : 11.7;
  const wellBox = [
    gripPt(E - 40, 4),
    gripPt(E - 40, 46),
    gripPt(E + 30, 4),
    gripPt(E + 30, 46),
  ];
  const wxs = wellBox.map((p) => p[0]);
  const wys = wellBox.map((p) => p[1]);
  const cav: S.Sdf = {
    f: (x, y, z) => {
      const tt = gT(x, y);
      const ee = gE(x, y);
      const ts = tt - GK * (ee - 25) - ext;
      const fl = sm((ts - (E - 5)) / 5);
      const flc = comp ? sm((ts - E + 1) / 6) : 0;
      const e0 = 8.6 - 1.6 * fl - 5 * flc;
      const e1 = 41.4 + 1.6 * fl + 5 * flc;
      const hz = hzM + 1.3 * fl + 2.6 * flc;
      const dt = Math.max(E - 16 - ts, ts - (E + ext + 20));
      const de = Math.max(e0 - ee, ee - e1);
      const dz = Math.abs(z) - hz;
      const ox = Math.max(dt, 0);
      const oy = Math.max(de, 0);
      const oz = Math.max(dz, 0);
      return (
        Math.sqrt(ox * ox + oy * oy + oz * oz) +
        Math.min(Math.max(dt, de, dz), 0)
      );
    },
    b: [
      Math.min(...wxs),
      Math.min(...wys),
      -hzM - 5,
      Math.max(...wxs),
      Math.max(...wys),
      hzM + 5,
    ],
  };
  const cuts: S.Sdf[] = [cav];
  if (!fingers && !comp && !slim)
    cuts.push(gripEllipsoid(tF + 1.2, front(tF) + 1.5, 0, 5.2, 8.5, 6.6));
  const mc = gripPt(CATCH_S, CATCH_D);
  const wz = wf(mc[0], mc[1]);
  cuts.push(S.ellipsoid(mc[0], mc[1], -(wz + 5.2 - 1.3), 9.5, 9.5, 5.2));
  // textured grip panel (sides, front and back strap): a smooth band below
  // the beavertail and above the bottom
  const panel = (x: number, y: number) => {
    const tt = gT(x, y);
    const ee = gE(x, y);
    return Math.max(
      16 + (50 - ee) * 0.2 - tt,
      tt - (bottomAt(E, ee) + ext - 3.2),
      front(tt) - 2.5 - ee
    );
  };
  const base = frame;
  const raised: S.Sdf = {
    f: (x, y, z) => {
      const d = base.f(x, y, z);
      if (d > 1.5 || d < -1.5) return d;
      return d - 0.16 * sm(-panel(x, y) / 1.4 + 0.5);
    },
    b: base.b,
  };
  frame = S.sub(raised, 0.7, ...cuts);
  const P2 = part().split(
    "frameTex",
    "frame",
    frame,
    0.75,
    { lip: 1.3 },
    panel
  );
  P2.kit(
    "frame",
    bothSides(rbox(121, 143, -21.4, -16.8, W - 0.35, W + 0.55, 0.5))
  );
  const span = railSpan(dL, rail);
  if (span)
    P2.kit("frame", railGeo(span[0], span[1], rail === "short" ? 2 : 5));
  return P2.out();
}

/** Parts below the grip move to sit on the level bottom; `lift` raises a material near the top. */
function gripShear(
  list: PartGeo,
  lift?: Partial<Record<string, { up: number; t0: number; t1: number }>>
): PartGeo | null {
  if (!Array.isArray(list)) return null;
  const T0 = 38;
  const T1 = 56;
  return list.map((it) => {
    const lf = lift?.[it.mat];
    const g = it.geo.clone();
    const P = g.attributes.position;
    const Nn = g.attributes.normal;
    const n = P.count;
    for (let i = 0; i < n; i++) {
      const x = P.getX(i);
      const y = P.getY(i);
      const tt = gT(x, y);
      const ee = gE(x, y);
      const q = (tt - T0) / (T1 - T0);
      if (q <= 0) continue;
      const sv = q >= 1 ? 1 : q * q * (3 - 2 * q);
      const ds = q >= 1 ? 0 : (6 * q * (1 - q)) / (T1 - T0);
      const up = lf
        ? lf.up * (1 - Math.min(1, Math.max(0, (tt - lf.t0) / (lf.t1 - lf.t0))))
        : 0;
      const sh = GK * (ee - 25);
      const t2 = tt + sh * sv - up;
      const p = gripPt(t2, ee);
      P.setXY(i, p[0], p[1]);
      if (Nn) {
        const nx = Nn.getX(i);
        const ny = Nn.getY(i);
        const nz = Nn.getZ(i);
        const nt = -SIN * nx - COS * ny;
        const ne = -COS * nx + SIN * ny;
        const det = 1 + sh * ds;
        const mt = nt / det;
        const me = (-GK * sv * nt + det * ne) / det;
        const wx = -SIN * mt - COS * me;
        const wy = -COS * mt + SIN * me;
        const L = Math.sqrt(wx * wx + wy * wy + nz * nz) || 1;
        Nn.setXYZ(i, wx / L, wy / L, nz / L);
      }
    }
    P.needsUpdate = true;
    if (Nn) Nn.needsUpdate = true;
    if (!g.index) addBoxUVs(g);
    g.computeBoundingBox();
    g.computeBoundingSphere();
    return { geo: g, mat: it.mat };
  });
}

/** Magazines on the level bottom; the +2 sleeve of a long magazine closes up to the frame. */
export function fitMagazine(geo: PartGeo, o: MagOpts): PartGeo | null {
  const e = o.end;
  const r = o.grip ?? GRIP_END;
  const m = e - r <= 20 ? e - 0.6 : r + 16;
  return gripShear(geo, { frame: { up: 1.1, t0: r + 0.6, t1: m } });
}

/** Base pads and magwells on the level bottom. */
export function fitGripBottom(geo: PartGeo): PartGeo | null {
  return gripShear(geo);
}
