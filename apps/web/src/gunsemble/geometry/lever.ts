/**
 * Lever-action rifle part geometry (Marlin 1895 pattern, .45-70).
 *
 * Datum: x = 0 is the front face of the receiver (where the forend butts up),
 * the bore is y = 0 / z = 0, +Z is the shooter's right (ejection port and
 * loading gate side). The bolt face, and so the start of the barrel length,
 * sits at x = LV.BREECH inside the receiver. The tubular magazine runs under
 * the barrel on y = LV.TUBE_Y. Proportions follow the real pattern so the
 * sights, rail and accessories line up, but these are stand-in models.
 */
import * as THREE from "three";
import {
  arc,
  box,
  circle,
  cut,
  cylX,
  cylY,
  cylZ,
  extrudeXY,
  extrudeXZ,
  extrudeZY,
  helixX,
  Kit,
  latheX,
  type MatKey,
  merge,
  norm,
  type PartGeo,
  type Pt,
  picatinny,
  poly,
  prismX,
  rbox,
  rotZ,
  slot,
  sphere,
  tr,
  tubeX,
  withHoles,
} from "./kit";
import { realOr } from "./real/core";
import { topRoll } from "./real/lever";

export const LV = {
  /** bolt face: barrel lengths are measured from here */
  BREECH: -30,
  REC_TOP: 15,
  REC_BOT: -36,
  /** rear face of the receiver, where the buttstock starts */
  REC_REAR: -205,
  REC_HALF: 14,
  TUBE_Y: -21,
  TUBE_R: 8,
  /** receiver-and-barrel Picatinny rail */
  RAIL_TOP: 26,
  RAIL_X0: -128,
  RAIL_X1: 70,
  RAIL_PHASE: 5,
  /** centre line of the M-LOK handguard's cross-section */
  HG_Y: -9,
  /** half width of the M-LOK handguard at its 3 and 9 o'clock faces */
  HG_SIDE: 19,
  /** where the wood stock's butt ends and the recoil pad starts */
  BUTT_X: -478,
  PAD_X: -500,
  /** centre of the lever pivot screw */
  PIVOT: [-14, -33] as Pt,
  /** buckhorn rear sight dovetail on the barrel */
  REAR_SIGHT_X: 110,
};

const IN = 25.4;
export const muzzleX = (len: number) => len * IN + LV.BREECH;
/**
 * End of the magazine tube: it stops just short of the front sight, or about
 * halfway down the barrel for a traditional half magazine.
 */
export const tubeEndX = (len: number, half = false) =>
  half
    ? Math.min(muzzleX(len) - 34, 0.52 * muzzleX(len) + 40)
    : muzzleX(len) - 34;
/** Magazine tube band (hanger) that ties the tube to the barrel. */
export const bandX = (len: number, half = false) => tubeEndX(len, half) - 26;
export const frontSightX = (len: number) => muzzleX(len) - 22;
/** Tapered barrel: about 25 mm at the receiver, 19 mm at an 18.5" muzzle. */
export const barrelR = (x: number) => Math.max(9, 12.5 - (2.9 * x) / 440);

export type BarrelProfile = "round" | "oct";
/** Octagon barrels are straight: half the width across the flats, and to the corners. */
const OCT_FLAT = 11.6;
const OCT_CORNER = OCT_FLAT / Math.cos(Math.PI / 8);
/** Height of the barrel's top surface above the bore (where sights sit). */
export const barrelTop = (x: number, p: BarrelProfile) =>
  p === "oct" ? OCT_FLAT : barrelR(x);
/** Radius a band or ring has to clear. */
export const barrelOuter = (x: number, p: BarrelProfile) =>
  p === "oct" ? OCT_CORNER : barrelR(x);

/**
 * Large frame: the .45-70 class receiver. Small frame: a slimmer, shorter
 * pistol-cartridge receiver (1892 / 1894 class); everything behind the
 * receiver moves forward by `frameShift` to stay attached.
 */
export type Frame = "large" | "small";
export const frameShift = (f: Frame) => (f === "small" ? 40 : 0);
const FRAME = {
  large: { top: 15, bot: -36, half: 14 },
  small: { top: 13.6, bot: -34, half: 12.6 },
};
export const recHalf = (f: Frame) => FRAME[f].half;
export const recTop = (f: Frame) => FRAME[f].top;

/** Cartridges the tube holds: one per 2.6" of tube for .45-70, 1.6" for pistol rounds. */
export const tubeCapacity = (
  len: number,
  half = false,
  frame: Frame = "large"
) => {
  const tubeIn = (tubeEndX(len, half) - LV.BREECH) / IN + 0.34;
  return Math.max(
    2,
    Math.round((tubeIn - 3) / (frame === "small" ? 1.6 : 2.6))
  );
};

/* ------------------------------------------------------------------ */
/* lofting: organic wood shapes from cross-sections                     */
/* ------------------------------------------------------------------ */

interface Station {
  x: number;
  top: number;
  bot: number;
  /** half width */
  w: number;
  /** superellipse exponent: 2 = ellipse, larger = squarer */
  n: number;
  /** width of the upper half relative to the lower (a comb is narrower than the belly) */
  wt?: number;
  /**
   * Barrel channel radius. When set, `top` is the height of the wood's lips
   * either side of the barrel and the section is hollowed into a U around it.
   */
  ch?: number;
}

const spow = (v: number, e: number) => Math.sign(v) * Math.abs(v) ** e;

/** Cross-section outline in (z, y), counter-clockwise from the right side. */
function ringPoints(s: Station, seg: number): THREE.Vector2[] {
  const e = 2 / s.n;
  const out: THREE.Vector2[] = [];
  if (s.ch === undefined) {
    const yc = (s.top + s.bot) / 2;
    const h = (s.top - s.bot) / 2;
    const wt = s.wt ?? 1;
    for (let j = 0; j < seg; j++) {
      const a = (j / seg) * Math.PI * 2;
      const sn = Math.sin(a);
      const f = 1 + (wt - 1) * Math.max(0, sn);
      out.push(
        new THREE.Vector2(s.w * f * spow(Math.cos(a), e), yc + h * spow(sn, e))
      );
    }
    return out;
  }
  // channelled section: outer flanks rise to two lips that hug the barrel
  const ch = s.ch;
  const zl = Math.min(ch + 1.8, s.w - 0.8);
  const yc = Math.min(0, s.top - 8);
  const NQ = 8;
  const NA = 14;
  const NL = 20;
  for (let i = 0; i < NQ; i++) {
    const t = ((i / NQ) * Math.PI) / 2;
    out.push(
      new THREE.Vector2(
        zl + (s.w - zl) * Math.cos(t) ** e,
        yc + (s.top - yc) * Math.sin(t) ** e
      )
    );
  }
  out.push(
    new THREE.Vector2(zl - 0.3, s.top),
    new THREE.Vector2(ch + 0.4, s.top - 0.7)
  );
  const yIn = s.top - 1.4;
  const th0 = Math.asin(Math.max(-1, Math.min(1, yIn / ch)));
  const span = Math.PI + 2 * th0;
  for (let i = 0; i < NA; i++) {
    const th = th0 - (span * i) / (NA - 1);
    out.push(new THREE.Vector2(ch * Math.cos(th), ch * Math.sin(th)));
  }
  out.push(
    new THREE.Vector2(-(ch + 0.4), s.top - 0.7),
    new THREE.Vector2(-(zl - 0.3), s.top)
  );
  for (let i = 1; i <= NQ; i++) {
    const t = ((1 - i / NQ) * Math.PI) / 2;
    out.push(
      new THREE.Vector2(
        -(zl + (s.w - zl) * Math.cos(t) ** e),
        yc + (s.top - yc) * Math.sin(t) ** e
      )
    );
  }
  for (let j = 1; j < NL; j++) {
    const a = Math.PI + (j / NL) * Math.PI;
    out.push(
      new THREE.Vector2(
        s.w * spow(Math.cos(a), e),
        yc + (yc - s.bot) * spow(Math.sin(a), e)
      )
    );
  }
  return out;
}

/** Closed solid through cross-sections stacked along +X (ascending x). */
function loft(st: Station[], seg = 36): THREE.BufferGeometry {
  const rings2 = st.map((s) => ringPoints(s, seg));
  const n = rings2[0].length;
  const rings = rings2.map((r, i) =>
    r.map((p) => new THREE.Vector3(st[i].x, p.y, p.x))
  );
  const pos: number[] = [];
  const tri = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3) => {
    pos.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
  };
  for (let i = 0; i + 1 < rings.length; i++) {
    const A = rings[i];
    const B = rings[i + 1];
    for (let j = 0; j < n; j++) {
      const k = (j + 1) % n;
      tri(A[j], B[j], A[k]);
      tri(B[j], B[k], A[k]);
    }
  }
  // end caps, triangulated so U-shaped (channelled) sections close properly
  const cap = (ri: number, first: boolean) => {
    const pts = rings2[ri];
    const r = rings[ri];
    for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(pts, [])) {
      const area =
        (pts[b].x - pts[a].x) * (pts[c].y - pts[a].y) -
        (pts[c].x - pts[a].x) * (pts[b].y - pts[a].y);
      // counter-clockwise in (z, y) faces -X
      if (area > 0 === first) tri(r[a], r[b], r[c]);
      else tri(r[a], r[c], r[b]);
    }
  };
  cap(0, true);
  cap(rings.length - 1, false);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return norm(g);
}

/** A point on a lofted section at angle `deg` (0 = right side, 90 = top), pushed out by d. */
function surfacePoint(s: Station, deg: number, d: number): THREE.Vector3 {
  const e = 2 / s.n;
  const a = (deg * Math.PI) / 180;
  const sn = Math.sin(a);
  if (s.ch !== undefined) {
    // channelled forend: only the flanks below the lips carry panels
    const yc = Math.min(0, s.top - 8);
    const h = (sn < 0 ? yc - s.bot : s.top - yc) + d;
    return new THREE.Vector3(
      s.x,
      yc + h * spow(sn, e),
      (s.w + d) * spow(Math.cos(a), e)
    );
  }
  const yc = (s.top + s.bot) / 2;
  const h = (s.top - s.bot) / 2 + d;
  const f = 1 + ((s.wt ?? 1) - 1) * Math.max(0, sn);
  return new THREE.Vector3(
    s.x,
    yc + h * spow(sn, e),
    (s.w + d) * f * spow(Math.cos(a), e)
  );
}

/**
 * Cut checkering: a field of small pyramids standing on a lofted surface,
 * over [x0, x1] and the angle span `span(x)` gives (tapering to points).
 */
function checkering(
  p: Profile,
  x0: number,
  x1: number,
  span: (x: number) => [number, number] | null,
  pitch = 2.6,
  depth = 0.6
): THREE.BufferGeometry {
  const pos: number[] = [];
  const tri = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3) => {
    pos.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
  };
  const nx = Math.max(2, Math.round((x1 - x0) / pitch));
  const mid = stationAt(p, (x0 + x1) / 2);
  const sp = span((x0 + x1) / 2) ?? [0, 1];
  const arc = (((sp[1] - sp[0]) * Math.PI) / 180) * mid.w * 0.9;
  const na = Math.max(2, Math.round(arc / pitch));
  const grid: (THREE.Vector3 | null)[][] = [];
  const centre: (THREE.Vector3 | null)[][] = [];
  for (let i = 0; i <= nx; i++) {
    const x = x0 + ((x1 - x0) * i) / nx;
    const r = span(x);
    const st = stationAt(p, x);
    grid.push(
      Array.from({ length: na + 1 }, (_, j) =>
        r ? surfacePoint(st, r[0] + ((r[1] - r[0]) * j) / na, 0.05) : null
      )
    );
    if (i < nx) {
      const xc = x + (x1 - x0) / nx / 2;
      const rc = span(xc);
      const sc = stationAt(p, xc);
      centre.push(
        Array.from({ length: na }, (_, j) =>
          rc
            ? surfacePoint(
                sc,
                rc[0] + ((rc[1] - rc[0]) * (j + 0.5)) / na,
                depth
              )
            : null
        )
      );
    }
  }
  for (let i = 0; i < nx; i++) {
    for (let j = 0; j < na; j++) {
      const A = grid[i][j];
      const B = grid[i + 1][j];
      const C = grid[i + 1][j + 1];
      const D = grid[i][j + 1];
      const T = centre[i][j];
      if (!A || !B || !C || !D || !T) continue;
      tri(A, B, T);
      tri(B, C, T);
      tri(C, D, T);
      tri(D, A, T);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return norm(g);
}

/** Panel angle span that tapers to a point at both ends of [x0, x1]. */
function taperedSpan(
  x0: number,
  x1: number,
  mid: number,
  half: number,
  point = 0.3
): (x: number) => [number, number] | null {
  return (x) => {
    if (x < x0 - 0.01 || x > x1 + 0.01) return null;
    const t = (x - x0) / (x1 - x0);
    const k = Math.min(1, Math.min(t, 1 - t) / point);
    const h = Math.max(0.5, half * k);
    return [mid - h, mid + h];
  };
}

/** Chaikin corner cutting: turns a control polygon into a smooth curve. */
function smooth(pts: Pt[], passes = 3): Pt[] {
  let p = pts;
  for (let n = 0; n < passes; n++) {
    const out: Pt[] = [p[0]];
    for (let i = 0; i + 1 < p.length; i++) {
      const [ax, ay] = p[i];
      const [bx, by] = p[i + 1];
      out.push([0.75 * ax + 0.25 * bx, 0.75 * ay + 0.25 * by]);
      out.push([0.25 * ax + 0.75 * bx, 0.25 * ay + 0.75 * by]);
    }
    out.push(p[p.length - 1]);
    p = out;
  }
  return p;
}

/** Piecewise-linear lookup in a curve given as [x, value] (any x order). */
function at(curve: Pt[], x: number): number {
  const c = [...curve].sort((a, b) => a[0] - b[0]);
  if (x <= c[0][0]) return c[0][1];
  for (let i = 0; i + 1 < c.length; i++) {
    const [x0, v0] = c[i];
    const [x1, v1] = c[i + 1];
    if (x <= x1) return v0 + ((v1 - v0) * (x - x0)) / (x1 - x0 || 1);
  }
  return c[c.length - 1][1];
}

interface Profile {
  top: Pt[];
  bot: Pt[];
  w: Pt[];
  n: Pt[];
  /** relative width of the upper half */
  wt?: Pt[];
  /** barrel channel radius (forends) */
  ch?: Pt[];
}

function stationAt(p: Profile, x: number): Station {
  return {
    x,
    top: at(p.top, x),
    bot: at(p.bot, x),
    w: at(p.w, x),
    n: at(p.n, x),
    ...(p.wt ? { wt: at(p.wt, x) } : {}),
    ...(p.ch ? { ch: at(p.ch, x) } : {}),
  };
}

/** Stations every `step` mm from x1 down to x0 (sorted ascending). */
function stations(p: Profile, x0: number, x1: number, step: number) {
  const out: Station[] = [];
  const n = Math.max(2, Math.ceil((x1 - x0) / step));
  for (let i = 0; i <= n; i++) out.push(stationAt(p, x0 + ((x1 - x0) * i) / n));
  return out;
}

const grow = (s: Station, d: number): Station => ({
  ...s,
  top: s.top + d,
  bot: s.bot - d,
  w: s.w + d,
});

/* ------------------------------------------------------------------ */
/* receiver and action                                                 */
/* ------------------------------------------------------------------ */

export type ReceiverMat = "metal" | "brass";

/**
 * Receiver. `gate`: side loading gate (otherwise the magazine loads from the
 * front of the tube). `top`: top ejection with the bolt exposed on top
 * (small frame); otherwise a side ejection port on the right.
 */
export function receiver(
  frame: Frame = "large",
  mat: ReceiverMat = "metal",
  gate = true
): PartGeo {
  const { top: T, bot: B, half: H } = FRAME[frame];
  const dx = frameShift(frame);
  const R = LV.REC_REAR + dx;
  const side = poly(
    [
      [0, T, 2],
      // the top rolls over the hammer into the tang
      ...(realOr("lever receiver top", () => topRoll(T, dx)) ?? [
        [-176 + dx, T, 3] as [number, number, number],
        [-183 + dx, 9, 2] as [number, number, number],
      ]),
      [R, 8.5, 1.5],
      [R, B, 3],
      [-10, B, 9],
      [0, B + 10, 4],
    ],
    2
  );
  // generous radius on every edge of the forging, as on the real receiver
  let body = extrudeXY(side, -H, H, 3.4, 4);
  const cutters: THREE.BufferGeometry[] = [
    // hammer slot through the top rear
    box(-206 + dx, -181 + dx, -22, 20, -4.6, 4.6),
  ];
  let mouth: THREE.BufferGeometry | null = null;
  if (frame === "small") {
    // top ejection: the receiver is open over the bolt
    cutters.push(
      extrudeXZ(
        poly(
          [
            [-118, -7.2],
            [-36, -7.2],
            [-36, 7.2],
            [-118, 7.2],
          ],
          3
        ),
        3,
        T + 6
      )
    );
  } else {
    // ejection port, deep enough to show the bolt's flank...
    cutters.push(
      extrudeXY(
        poly(
          [
            [-136, -4],
            [-40, -4],
            [-40, 12],
            [-136, 12],
          ],
          3
        ),
        2,
        H + 6
      )
    );
    // ...and a chamfer round its mouth
    mouth = extrudeXY(
      poly(
        [
          [-137.2, -5.2],
          [-38.8, -5.2],
          [-38.8, 13.2],
          [-137.2, 13.2],
        ],
        4
      ),
      H - 1.2,
      H + 6,
      1.2,
      1
    );
  }
  // pocket the loading gate sits down in, with a hairline all round it
  if (gate)
    cutters.push(
      extrudeXY(
        poly(
          [
            [-95, -32.2],
            [-49, -32.2],
            [-49, -12.8],
            [-95, -12.8],
          ],
          5.5
        ),
        H - 1.6,
        H + 6
      )
    );
  body = cut(body, merge(cutters));
  if (mouth) body = cut(body, mouth);

  const k = new Kit().add(mat, body);
  // upper tang (plan view), screwed down into the wrist
  k.add(
    mat,
    extrudeXZ(
      poly(
        [
          [-200 + dx, -8],
          [-250 + dx, -6.5],
          [-266 + dx, -4, 4],
          [-268 + dx, 0, 4],
          [-266 + dx, 4, 4],
          [-250 + dx, 6.5],
          [-200 + dx, 8],
        ],
        1
      ),
      2,
      8.6,
      1,
      2
    )
  );
  // lower tang under the wrist
  k.add(
    mat,
    extrudeXZ(
      poly(
        [
          [-190 + dx, -8.5],
          [-248 + dx, -7],
          [-262 + dx, -4, 4],
          [-264 + dx, 0, 4],
          [-262 + dx, 4, 4],
          [-248 + dx, 7],
          [-190 + dx, 8.5],
        ],
        1
      ),
      -42.5,
      -33,
      1,
      2
    )
  );
  // screw heads: tang screws, hammer screw, front band screw, side screws
  k.add(
    "steel",
    cylY(3.2, 8.2, 9.2, -245 + dx, 0, 14),
    cylY(3, -43.2, -42.2, -238 + dx, 0, 14),
    cylZ(3.4, H - 0.6, H + 0.9, -193 + dx, -12, 16),
    cylZ(3.4, -H - 0.9, -H + 0.6, -193 + dx, -12, 16),
    cylZ(2.6, H - 0.6, H + 0.8, -60, frame === "small" ? -4 : 6, 14),
    cylZ(2.6, -H - 0.8, -H + 0.6, -60, -26, 14),
    cylZ(2.6, -H - 0.8, -H + 0.6, -120, -26, 14)
  );
  // magazine tube boss on the receiver front
  k.add(mat, cylX(LV.TUBE_R + 2, -4, 1.5, LV.TUBE_Y, 0, 28));
  return k.build();
}

export function bolt(frame: Frame = "large"): PartGeo {
  const k = new Kit();
  const dx = frameShift(frame);
  if (frame === "small") {
    // exposed bolt under the top opening, ribbed where the thumb works it
    const side = poly(
      [
        [-30, -8],
        [-30, 10.5],
        [-176 + dx, 12],
        [-181 + dx, 9],
        [-181 + dx, -8],
      ],
      1.5
    );
    k.add("metal", extrudeXY(side, -6.6, 6.6, 1, 2));
    for (let i = 0; i < 6; i++) {
      const x = -128 - i * 3.2;
      k.add("steel", box(x - 0.8, x + 0.8, 10.6, 12.6, -5.6, 5.6));
    }
    k.add("steelBright", box(-56, -30, 9, 11.4, -2, 2));
    k.add("steelBright", cylX(2.2, -185 + dx, -180 + dx, 3, 0, 12));
    return k.build();
  }
  const side = poly(
    [
      [-30, -8],
      [-30, 10],
      [-170, 11],
      [-181, 8],
      [-181, -8],
    ],
    1.5
  );
  // polished flank: what shows through the ejection port
  k.add("steelBright", extrudeXY(side, -6.8, 6.8, 1, 2));
  // relief groove along the flank, and the cartridge-guide cut at its front
  k.add(
    "steel",
    box(-118, -36, 1.2, 2.6, 6.4, 7),
    box(-44, -31, -6, -1, 6.4, 7)
  );
  // extractor along the top right
  k.add("steelBright", box(-60, -26, 7.5, 10.8, 3.5, 7.2));
  // bolt handle through the port, with a grooved knob
  const knob = latheX(
    [
      [0, 0],
      [0, 4.6],
      [1.2, 5.6],
      [11, 5.6],
      [12, 4.8],
      [12, 0],
    ],
    0,
    0,
    20
  );
  knob.rotateY(-Math.PI / 2);
  tr(knob, -126, 4, 12);
  k.add("metal", cylZ(3.8, 5, 14, -126, 4, 16), knob);
  for (let i = 0; i < 4; i++) {
    k.add("steel", cylZ(5.75, 14.6 + i * 2.6, 15.4 + i * 2.6, -126, 4, 20));
  }
  // firing pin tail the hammer strikes
  k.add("steelBright", cylX(2.2, -185, -180, 3, 0, 12));
  return k.build();
}

export function lockingBlock(): PartGeo {
  return new Kit()
    .add(
      "steelBright",
      extrudeXY(
        poly(
          [
            [-172, -34],
            [-162, -34],
            [-162, 6],
            [-165, 9],
            [-172, 9],
          ],
          0.8
        ),
        -5.8,
        5.8,
        0.5
      )
    )
    .build();
}

export function ejector(): PartGeo {
  return new Kit()
    .add(
      "steel",
      extrudeXY(
        poly(
          [
            [-96, 0],
            [-46, 2],
            [-38, 6],
            [-42, 8],
            [-96, 5],
          ],
          1
        ),
        -9.2,
        -7.4
      ),
      cylZ(1.6, -10.2, -7.4, -88, 2.5, 10)
    )
    .build();
}

export function loadingGate(frame: Frame = "large"): PartGeo {
  const H = FRAME[frame].half;
  // spring flap sitting just below the receiver's surface, hinged at the rear
  const plate = poly(
    [
      [-94.4, -31.6],
      [-49.6, -31.6],
      [-49.6, -13.4],
      [-94.4, -13.4],
    ],
    5
  );
  return new Kit()
    .add(
      "metal",
      extrudeXY(plate, H - 1.6, H - 0.45, 0.4, 2),
      // the gate's thumb-press lip at the front
      extrudeXY(
        poly(
          [
            [-58, -29],
            [-52, -29],
            [-52, -16],
            [-58, -16],
          ],
          2
        ),
        H - 0.6,
        H - 0.1,
        0.2,
        1
      )
    )
    .add(
      "steel",
      cylZ(2.2, H - 0.6, H + 0.1, -86, -22.5, 16),
      box(-87.8, -84.2, -22.85, -22.15, H, H + 0.2)
    )
    .build();
}

export function hammer(): PartGeo {
  const side = poly(
    [
      [-181, -24, 2],
      [-181, 10, 2],
      [-184, 16, 4],
      [-193, 22, 5],
      [-206, 26.5, 4],
      [-219, 30.5, 2],
      [-223, 28.5, 2],
      [-217, 23, 4],
      [-203, 15, 4],
      [-199, 2, 4],
      [-198, -20, 2],
      [-190, -27, 3],
    ],
    1.5
  );
  const k = new Kit().add(
    "metal",
    extrudeXY(withHoles(side, circle(-192, -12, 1.8)), -4.2, 4.2, 1.3, 3)
  );
  // checkering on the spur
  for (let i = 0; i < 5; i++) {
    const x = -207 - i * 3;
    const y = 27 + i * 1.05;
    k.add(
      "steel",
      rotZ(box(x - 0.6, x + 0.6, y - 0.4, y + 0.9, -4.4, 4.4), -18, [x, y, 0])
    );
  }
  return k.build();
}

export function trigger(): PartGeo {
  const blade = poly(
    [
      [-152, -26],
      [-162, -26],
      [-163, -38],
      [-166, -48, 6],
      [-163, -60, 3],
      [-160, -61, 2],
      [-160, -50, 5],
      [-156, -40],
    ],
    1.2
  );
  return new Kit().add("metal", extrudeXY(blade, -3.2, 3.2, 1.3, 3)).build();
}

export type LoopStyle = "standard" | "medium" | "large";
export type LoopWrap = "none" | "leather" | "cord";

type P3 = [number, number, number];
const LOOP_STD: P3[] = [
  [-249, -50, 6],
  [-253, -72, 10],
  [-245, -92, 12],
  [-226, -100, 10],
  [-203, -96, 8],
  [-190, -84, 6],
];
const LOOP_BIG: P3[] = [
  [-252, -50, 6],
  [-259, -78, 12],
  [-250, -110, 14],
  [-226, -121, 12],
  [-198, -116, 10],
  [-186, -98, 8],
];
const HOLE_STD: Pt[] = [
  [-199, -51],
  [-238, -52],
  [-243, -63],
  [-238, -83],
  [-225, -90],
  [-208, -87],
  [-199, -76],
  [-197, -60],
];
const HOLE_BIG: Pt[] = [
  [-199, -51],
  [-243, -52],
  [-249, -66],
  [-245, -100],
  [-227, -111],
  [-205, -107],
  [-195, -90],
  [-194, -60],
];
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * Finger lever. `dx` moves the guard and loop back to the receiver's rear
 * (the pivot stays put), so one drawing serves both frame sizes.
 */
export function lever(
  style: LoopStyle,
  wrap: LoopWrap = "none",
  dx = 0
): PartGeo {
  const t = style === "large" ? 1 : style === "medium" ? 0.5 : 0;
  const [px, py] = LV.PIVOT;
  const loop: P3[] = LOOP_STD.map((p, i) => [
    mix(p[0], LOOP_BIG[i][0], t),
    mix(p[1], LOOP_BIG[i][1], t),
    mix(p[2], LOOP_BIG[i][2], t),
  ]);
  const holePts: Pt[] = HOLE_STD.map((p, i) => [
    mix(p[0], HOLE_BIG[i][0], t),
    mix(p[1], HOLE_BIG[i][1], t),
  ]);
  const sx = (x: number) => (x < -100 ? x + dx : x);
  // the loop (guard + finger loop) drawn from the front bar back
  const outline: P3[] = [
    [px + 6, -30, 4],
    [-128, -30, 1],
    [-131, -40, 3],
    [-136, -54, 6],
    [-147, -63, 6],
    [-162, -66, 6],
    [-176, -61, 6],
    [-184, -51, 4],
    [-187, -42, 2],
    [-198, -42, 2],
    [-240, -44, 3],
    ...loop,
    [-180, -75, 6],
    [-160, -76, 8],
    [-139, -71, 8],
    [-127, -58, 6],
    [-121, -43, 3],
    [-40, -41, 2],
    [px - 4, -41, 6],
    [px - 10, py, 8],
  ].map(([x, y, r]) => [sx(x), y, r] as P3);
  const hole = poly(
    holePts.map(([x, y]) => [sx(x), y] as Pt),
    mix(6, 7, t)
  );
  const shape = withHoles(poly(outline, 2), hole, circle(px, py, 2.4));
  // bevelled nearly round, so the loop reads as bent bar stock, not a plate
  const k = new Kit().add("metal", extrudeXY(shape, -4.4, 4.4, 2.7, 4));
  // lever plunger lug that drops the locking block
  k.add("metal", box(-172 + dx, -128 + dx, -33, -29, -3, 3));
  if (wrap !== "none") {
    // wrap around the back and bottom of the finger loop
    const mid: Pt[] = loop.map(([x, y], i) => [
      sx((x + holePts[i + 1][0]) / 2),
      (y + holePts[i + 1][1]) / 2,
    ]);
    const mat: MatKey = wrap === "leather" ? "leather" : "polymer";
    for (let i = 0; i + 1 < mid.length; i++) {
      const [ax, ay] = mid[i];
      const [bx, by] = mid[i + 1];
      const L = Math.hypot(bx - ax, by - ay);
      const n = Math.max(2, Math.round(L / 5));
      for (let j = 0; j < n; j++) {
        const g = cylX(1, 0, (L / n) * 0.86, 0, 0, 12);
        g.scale(1, 6.4, 5.8);
        rotZ(g, (Math.atan2(by - ay, bx - ax) * 180) / Math.PI);
        tr(g, ax + ((bx - ax) * j) / n, ay + ((by - ay) * j) / n, 0);
        k.add(mat, g);
      }
    }
  }
  return k.build();
}

export function leverPivotScrew(frame: Frame = "large"): PartGeo {
  const [px, py] = LV.PIVOT;
  const H = FRAME[frame].half;
  return new Kit()
    .add(
      "metal",
      cylZ(4.6, H - 0.4, H + 1.6, px, py, 24),
      cylZ(4.6, -H - 1.6, -H + 0.4, px, py, 24)
    )
    .add(
      "steel",
      cylZ(2.2, -H, H, px, py, 12),
      box(px - 3.8, px + 3.8, py - 0.45, py + 0.45, H + 1.3, H + 1.75)
    )
    .build();
}

/** Saddle ring on the left of the receiver, the carbine's scabbard / lanyard ring. */
export function saddleRing(frame: Frame, mat: MatKey): PartGeo {
  const H = FRAME[frame].half;
  const x = -186 + frameShift(frame);
  const ring = norm(new THREE.TorusGeometry(12, 1.7, 10, 36));
  tr(ring, x, -30, -H - 4);
  return new Kit()
    .add("steel", cylZ(3.6, -H - 3, -H + 0.5, x, -16, 16))
    .add(mat, ring, box(x - 2, x + 2, -19, -16, -H - 5, -H - 2.8))
    .build();
}

/* ------------------------------------------------------------------ */
/* barrel and magazine                                                 */
/* ------------------------------------------------------------------ */

export function barrel(
  len: number,
  threaded: boolean,
  cap: boolean,
  profile: BarrelProfile = "round"
): PartGeo {
  const mx = muzzleX(len);
  const k = new Kit();
  if (profile === "oct") {
    // straight octagon barrel: chamber section inside the receiver, then flats
    k.add(
      "metal",
      latheX(
        [
          [LV.BREECH, 5.9],
          [LV.BREECH, 12.5],
          [0.5, 12.5],
          [0.5, 5.9],
          [LV.BREECH, 5.9],
        ],
        0,
        0,
        32
      )
    );
    const oct: Pt[] = [];
    for (let i = 0; i < 8; i++) {
      const a = ((i + 0.5) / 8) * Math.PI * 2;
      oct.push([Math.cos(a) * OCT_CORNER, Math.sin(a) * OCT_CORNER]);
    }
    // crisp flats with a hairline chamfer; the muzzle is counterbored so the
    // crown sits recessed, protected from knocks
    k.add(
      "metal",
      extrudeZY(withHoles(poly(oct, 0.4), circle(0, 0, 5.9)), 0, mx - 1.5, 0),
      extrudeZY(
        withHoles(poly(oct, 0.4), circle(0, 0, 8.2)),
        mx - 1.5,
        mx,
        0.4,
        1
      )
    );
  } else {
    const pts: Pt[] = [
      [LV.BREECH, 5.9],
      [LV.BREECH, 12.5],
      [0, 12.5],
    ];
    const r = barrelR(mx);
    if (threaded) {
      pts.push(
        [mx - 0.6, r],
        [mx, r - 0.6],
        [mx, 8.73],
        [mx + 14.4, 8.73],
        [mx + 15, 8.1],
        [mx + 15, 6.4],
        [mx + 14, 5.9]
      );
    } else {
      pts.push([mx - 0.8, r], [mx, r - 0.9], [mx, 7.4], [mx - 1.6, 5.9]);
    }
    pts.push([LV.BREECH, 5.9]);
    k.add("metal", latheX(pts, 0, 0, 44));
  }
  // dovetail blank where a barrel rear sight would go
  const rr = barrelTop(LV.REAR_SIGHT_X, profile);
  k.add(
    "metal",
    box(LV.REAR_SIGHT_X - 5, LV.REAR_SIGHT_X + 5, rr - 2, rr + 0.6, -4.5, 4.5)
  );
  if (threaded && cap) {
    const g = latheX(
      [
        [mx + 0.5, 6.2],
        [mx + 0.5, 10.6],
        [mx + 15.5, 10.6],
        [mx + 16.5, 9.6],
        [mx + 16.5, 6.2],
      ],
      0,
      0,
      28
    );
    k.add("steel", g);
    for (let i = 0; i < 12; i++) {
      const g2 = box(mx + 3, mx + 13, 10.2, 11, -0.6, 0.6);
      g2.rotateX((i / 12) * Math.PI * 2);
      k.add("steel", g2);
    }
  }
  return k.build();
}

/**
 * Magazine tube. With `frontLoad` (no loading gate) it carries a removable
 * inner tube: a knurled cap at the front and a loading port cut in its side.
 */
export function magazineTube(
  len: number,
  half = false,
  frontLoad = false
): PartGeo {
  const end = tubeEndX(len, half);
  const y = LV.TUBE_Y;
  let tube = tubeX(LV.TUBE_R, 7, -40, end, y, 0, 32);
  const k = new Kit();
  if (frontLoad) {
    // loading port on the right, uncovered when the inner tube is drawn
    tube = cut(tube, box(end - 78, end - 38, y - 3.6, y + 3.6, 2, 12));
    k.add("steelBright", tubeX(6.9, 6.2, end - 90, end, y, 0, 24));
    k.add(
      "metal",
      latheX(
        [
          [end, 6.2],
          [end, 9.2],
          [end + 1, 9.8],
          [end + 13, 9.8],
          [end + 14, 9],
          [end + 14, 4],
          [end + 19, 4],
          [end + 20, 0],
        ],
        y,
        0,
        32
      )
    );
    for (let i = 0; i < 16; i++) {
      const g = box(end + 3, end + 11, 9.4, 10.2, -0.55, 0.55);
      g.rotateX((i / 16) * Math.PI * 2);
      tr(g, 0, y, 0);
      k.add("steel", g);
    }
    k.add("metal", tube);
    return k.build();
  }
  k.add("metal", tube);
  // tube plug and its screw
  k.add(
    "metal",
    latheX(
      [
        [end - 6, 6.9],
        [end - 6, 7.9],
        [end, 7.9],
        [end + 0.2, 8.3],
        [end + 5, 8.3],
        [end + 6.2, 7.2],
        [end + 6.2, 0],
      ],
      y,
      0,
      32
    )
  );
  k.add("steel", cylX(2.6, end + 6, end + 6.8, y, 0, 14));
  // screw slot and the knurled grip ring on the plug
  k.add("black", box(end + 6.7, end + 6.95, y - 2.3, y + 2.3, -0.4, 0.4));
  for (let i = 0; i < 18; i++) {
    const g = box(end + 0.8, end + 4.4, 8.05, 8.6, -0.45, 0.45);
    g.rotateX((i / 18) * Math.PI * 2);
    k.add("metal", tr(g, 0, y, 0));
  }
  return k.build();
}

export function tubeSpring(len: number, half = false): PartGeo {
  const end = tubeEndX(len, half);
  const y = LV.TUBE_Y;
  const x0 = 46;
  const x1 = end - 6;
  return new Kit()
    .add("steelBright", helixX(5.6, 0.7, x0, x1, (x1 - x0) / 7, y, 0))
    .add(
      "polymer",
      latheX(
        [
          [-6, 0],
          [-6, 4.5],
          [-3, 6.6],
          [x0 - 2, 6.6],
          [x0, 5],
          [x0, 0],
        ],
        y,
        0,
        24
      )
    )
    .build();
}

/** Ring around barrel and tube, the shape of a figure-of-eight hull. */
function hullAroundBarrelAndTube(rBarrel: number, pad: number): THREE.Shape {
  const rb = rBarrel + pad;
  const rt = LV.TUBE_R + pad;
  const yt = LV.TUBE_Y;
  // tangent angle between the two circles
  const d = -yt;
  const a = Math.asin((rb - rt) / d) * (180 / Math.PI);
  const pts: Pt[] = [
    ...arc(0, 0, rb, -a, 180 + a, 18),
    ...arc(0, yt, rt, 180 + a, 360 - a, 14),
  ];
  // shape is drawn in (z, y)
  return poly(pts);
}

export function tubeBand(
  len: number,
  half = false,
  profile: BarrelProfile = "round"
): PartGeo {
  const x = bandX(len, half);
  const r = barrelOuter(x, profile);
  // rolled band: fully rounded edges
  const g = extrudeZY(hullAroundBarrelAndTube(r, 1.8), x - 5, x + 5, 1.7, 4);
  return new Kit()
    .add("metal", g)
    .add("steel", cylZ(2.2, -r - 2.4, -r - 1.2, x, -9, 12))
    .build();
}

/* ------------------------------------------------------------------ */
/* forend and handguards                                               */
/* ------------------------------------------------------------------ */

/** classic: walnut with a cap; carbine: shorter, held by a barrel band; lam: beavertail; synth: polymer with M-LOK slots. */
export type ForendStyle = "classic" | "carbine" | "lam" | "synth";

export const FOREND_END = 255;
const FE_END: Record<ForendStyle, number> = {
  classic: FOREND_END,
  carbine: 205,
  lam: 268,
  synth: FOREND_END,
};
export const forendEnd = (s: ForendStyle) => FE_END[s];

const FOREND: Profile = {
  // `top` is the height of the lips either side of the barrel channel
  top: [
    [2, 6.5],
    [240, 5],
    [FOREND_END, 4.4],
  ],
  bot: smooth([
    [2, -33.5],
    [30, -34],
    [200, -32.5],
    [FOREND_END, -30.5],
  ]),
  w: smooth([
    [2, 16.4],
    [50, 17.4],
    [200, 16.6],
    [FOREND_END, 15.4],
  ]),
  n: [
    [2, 2.5],
    [FOREND_END, 2.3],
  ],
  ch: [
    [2, barrelR(2) + 0.8],
    [FOREND_END + 20, barrelR(FOREND_END + 20) + 0.8],
  ],
};

const FOREND_LAM: Profile = {
  top: [
    [2, 7],
    [268, 5],
  ],
  bot: smooth([
    [2, -35],
    [40, -37],
    [220, -36],
    [268, -32],
  ]),
  w: smooth([
    [2, 17],
    [50, 20.5],
    [220, 20],
    [268, 16.5],
  ]),
  n: [
    [2, 2.8],
    [268, 2.5],
  ],
  ch: FOREND.ch,
};

const feProfile = (s: ForendStyle) => (s === "lam" ? FOREND_LAM : FOREND);

/** Half width and centre height of the forend's side at x (for side-mounted parts). */
export function forendSide(
  s: ForendStyle,
  x: number
): { z: number; y: number } {
  const st = stationAt(feProfile(s), x);
  return { z: st.w, y: (st.top + st.bot) / 2 };
}

export function forendWood(style: ForendStyle = "classic"): PartGeo {
  const end = FE_END[style];
  let body = loft(stations(feProfile(style), 2, end, 14), 40);
  if (style === "carbine") {
    // the carbine forend's nose rounds off ahead of the band
    const s = stationAt(FOREND, end);
    body = merge([
      loft(stations(FOREND, 2, end - 4, 14), 40),
      loft(
        [
          { ...s, x: end - 4 },
          { ...grow(s, -1), x: end + 2 },
          { ...grow(s, -4), x: end + 5 },
        ],
        40
      ),
    ]);
  }
  if (style === "synth") {
    const cutters: THREE.BufferGeometry[] = [];
    for (const cx of [95, 155, 215]) {
      const { z, y } = forendSide("synth", cx);
      cutters.push(
        extrudeXY(slot(cx, y, 32, 7.4), z - 2.4, z + 4),
        extrudeXY(slot(cx, y, 32, 7.4), -z - 4, -z + 2.4)
      );
    }
    body = cut(body, merge(cutters));
    return new Kit().add("polymer", body).build();
  }
  const k = new Kit().add("furniture", body);
  if (style === "classic" || style === "lam") {
    // checkering panels on both flanks, where the support hand grips
    const fp = feProfile(style);
    for (const m of [-22, 202]) {
      k.add(
        "furniture",
        checkering(fp, 46, 194, taperedSpan(46, 194, m, 30, 0.22), 3)
      );
    }
  }
  return k.build();
}

export function forendCap(style: ForendStyle = "classic"): PartGeo {
  const end = FE_END[style];
  if (style === "carbine") {
    // barrel band around forend, barrel and tube, with its retaining spring
    const bx = end - 16;
    const s = stationAt(FOREND, bx);
    return new Kit()
      .add(
        "metal",
        loft(
          // a closed ring of rolled sheet over barrel, forend and tube
          [0.6, 1.6, 1.6, 0.6].map((d, i) => ({
            ...grow(s, d),
            ch: undefined,
            top: barrelR(bx) + 0.8 + d,
            x: bx + [-6, -4.5, 4.5, 6][i],
          })),
          40
        )
      )
      .add("steel", box(bx - 22, bx - 7, -8, -4, s.w - 0.4, s.w + 0.8))
      .build();
  }
  const s0 = stationAt(feProfile(style), end);
  // rolled steel cap: its lips close in on the barrel at the front
  const st: Station[] = [
    { ...grow(s0, -0.2), x: end },
    { ...grow(s0, 0.4), x: end + 1.5 },
    { ...grow(s0, 0.4), x: end + 8 },
    { ...grow(s0, -0.9), x: end + 11 },
    { ...grow(s0, -2.6), x: end + 12.5 },
  ].map((t) => ({ ...t, ch: barrelR(t.x) + 0.4 }));
  return new Kit()
    .add("metal", loft(st, 40))
    .add(
      "steel",
      cylZ(2.6, s0.w - 0.5, s0.w + 0.9, end + 5, -14, 14),
      cylZ(2.6, -s0.w - 0.9, -s0.w + 0.5, end + 5, -14, 14)
    )
    .build();
}

export type HandguardShape = "oct" | "round";

/** M-LOK handguard that replaces the forend and wraps barrel and tube. */
/** `ext`: full-length top rail running on past the handguard as a front sight base. */
export function handguardMlok(
  shape: HandguardShape,
  len: number,
  ext = false
): PartGeo {
  const x0 = 2;
  const x1 = x0 + len;
  const yc = LV.HG_Y;
  const S = LV.HG_SIDE;
  const T = 2.6;
  const ring = (d: number): THREE.Shape =>
    shape === "oct"
      ? poly(
          [
            [-8 + d * 0.4, 25 - d + yc],
            [8 - d * 0.4, 25 - d + yc],
            [S - d, 14 - d * 0.4 + yc],
            [S - d, -14 + d * 0.4 + yc],
            [8 - d * 0.4, -25 + d + yc],
            [-8 + d * 0.4, -25 + d + yc],
            [-S + d, -14 + d * 0.4 + yc],
            [-S + d, 14 - d * 0.4 + yc],
          ],
          2
        )
      : poly(
          [
            [0, 24.5 - d + yc],
            [S - d, 12 + yc],
            [S - d, -12 + yc],
            [0, -24.5 + d + yc],
            [-S + d, -12 + yc],
            [-S + d, 12 + yc],
          ],
          11
        );
  const outer = ring(0);
  outer.holes.push(ring(T));
  let shell = extrudeZY(outer, x0, x1, 0.6, 1);

  // M-LOK slots: 32 x 7.4 mm on a 40 mm pitch at 3, 6 and 9 o'clock
  const cutters: THREE.BufferGeometry[] = [];
  const n = Math.floor((len - 30) / 40);
  const first = x0 + (len - (n - 1) * 40) / 2;
  for (let i = 0; i < n; i++) {
    const cx = first + i * 40;
    const sideSlot = extrudeXY(slot(cx, yc, 32, 7.4), S - T - 2, S + 2);
    cutters.push(
      sideSlot,
      extrudeXY(slot(cx, yc, 32, 7.4), -S - 2, -S + T + 2)
    );
    cutters.push(
      extrudeXZ(slot(cx, 0, 32, 7.4), -25 + yc - 2, -25 + yc + T + 2)
    );
    if (shape === "oct" && i % 2 === 0 && i + 1 < n) {
      // lightening slots in the upper chamfers
      cutters.push(
        tr(
          rotXg(extrudeXZ(slot(cx + 20, 0, 22, 6), -3, 3), 50),
          0,
          yc + 19.5,
          13.5
        ),
        tr(
          rotXg(extrudeXZ(slot(cx + 20, 0, 22, 6), -3, 3), -50),
          0,
          yc + 19.5,
          -13.5
        )
      );
    }
  }
  shell = cut(shell, merge(cutters));

  const k = new Kit().add("black", shell);
  // receiver end: clamp collar with two cross bolts
  k.add(
    "black",
    extrudeZY(withHoles(ring(-1.2), ring(T)), x0, x0 + 14, 0.6, 1)
  );
  k.add(
    "steel",
    cylZ(2.4, -S - 2.4, S + 2.4, x0 + 7, yc + 13, 12),
    cylZ(2.4, -S - 2.4, S + 2.4, x0 + 7, yc - 15, 12)
  );
  // short top rail on the octagonal guard
  if (ext) {
    const top = 25 + yc + 6;
    k.add(
      "black",
      picatinny(x0 + 18, x1 + 46, top, { phase: LV.RAIL_PHASE, neck: 6.5 }),
      // the rail's forward reach rests on a saddle over the barrel
      cut(
        rbox(x1 - 4, x1 + 46, barrelR(x1 + 46) - 2, top - 6, -7.8, 7.8, 1.5),
        latheX(
          [
            [x1 - 8, 0],
            [x1 - 8, barrelR(x1 - 8) + 0.1],
            [x1 + 50, barrelR(x1 + 50) + 0.1],
            [x1 + 50, 0],
          ],
          0,
          0,
          36
        )
      )
    );
  } else if (shape === "oct") {
    k.add(
      "black",
      picatinny(x1 - 72, x1 - 4, 25 + yc + 6, {
        phase: LV.RAIL_PHASE,
        neck: 6.5,
      })
    );
  }
  return k.build();
}

function rotXg(g: THREE.BufferGeometry, d: number) {
  g.rotateX((d * Math.PI) / 180);
  return g;
}

/** Short Picatinny section that bolts into M-LOK slots. Mounting face at y = 0. */
export function mlokRail(slots: number): PartGeo {
  const len = slots * 10 + 2;
  return new Kit()
    .add("black", picatinny(-len / 2, len / 2, 7.2, { phase: 0, neck: 7.2 }))
    .add(
      "steel",
      cylY(2.4, 3.6, 7.4, -len / 2 + 6, 0, 8),
      cylY(2.4, 3.6, 7.4, len / 2 - 6, 0, 8)
    )
    .build();
}
export const MLOK_RAIL_H = 7.2;

/* ------------------------------------------------------------------ */
/* buttstocks                                                          */
/* ------------------------------------------------------------------ */

export type StockStyle =
  | "pistol"
  | "straight"
  | "adjustable"
  | "chisel"
  | "crescent"
  | "carbine"
  | "synth"
  | "lam";
/** Lofted (wood-like) stock outlines. */
export type StockShape = "pistol" | "straight" | "lam";

/** The lofted outline a stock style uses, or null for the non-lofted stocks. */
export function stockShape(style: StockStyle): StockShape | null {
  switch (style) {
    case "pistol":
    case "synth":
      return "pistol";
    case "lam":
      return "lam";
    case "straight":
    case "crescent":
    case "carbine":
      return "straight";
    default:
      return null;
  }
}

// the wrist dips behind the tang, then the comb nose rises a little
const STOCK_TOP: Pt[] = smooth([
  [LV.REC_REAR, 7.4],
  [-250, 4.6],
  [-280, -3],
  [-300, -5],
  [-322, -3.6],
  [-350, -4.8],
  [LV.BUTT_X, -16],
]);
const STOCK_WT: Pt[] = [
  [LV.REC_REAR, 0.94],
  [-300, 0.84],
  [LV.BUTT_X, 0.86],
];

/** Straight Monte Carlo comb of the laminated sporter. */
const STOCK_TOP_MC: Pt[] = smooth([
  [LV.REC_REAR, 7.4],
  [-258, 6.5],
  [-292, 5.5],
  [-330, 4],
  [-345, -2],
  [LV.BUTT_X, -9],
]);

export function stockProfile(style: StockShape): Profile {
  const R = LV.REC_REAR;
  const B = LV.BUTT_X;
  const pistol: Profile = {
    top: STOCK_TOP,
    bot: smooth(
      [
        [R, -37.4],
        [-240, -41.5],
        [-258, -51],
        [-271, -72],
        [-281, -88],
        [-296, -93],
        [-314, -90],
        [-338, -92],
        [B, -138],
      ],
      2
    ),
    // the wrist pinches in behind the receiver, then swells into the grip
    w: smooth([
      [R, 14.2],
      [-232, 13.3],
      [-262, 15.6],
      [-300, 17.2],
      [-370, 19.8],
      [B, 20.6],
    ]),
    n: [
      [R, 3.4],
      [-280, 2.7],
      [B, 2.45],
    ],
    wt: STOCK_WT,
  };
  if (style === "pistol") return pistol;
  if (style === "lam") return { ...pistol, top: STOCK_TOP_MC };
  return {
    top: STOCK_TOP,
    bot: smooth(
      [
        [R, -37.4],
        [-262, -44],
        [-305, -60],
        [-385, -96],
        [B, -138],
      ],
      2
    ),
    w: smooth([
      [R, 14.2],
      [-240, 13.2],
      [-290, 15.2],
      [-340, 18.2],
      [B, 20.6],
    ]),
    n: [
      [R, 3.4],
      [-290, 2.6],
      [B, 2.45],
    ],
    wt: STOCK_WT,
  };
}

export const stockBottom = (style: StockShape, x: number) =>
  at(stockProfile(style).bot, x);

/** Crescent butt plate's rear face, heel to toe. */
const CRESCENT: Pt[] = [
  [-497, -11],
  [-491, -34],
  [-487.5, -66],
  [-488.5, -100],
  [-493, -124],
  [-500, -141],
];

export function woodStock(style: StockStyle): PartGeo {
  const shape = stockShape(style) ?? "pistol";
  const p = stockProfile(shape);
  const mat: MatKey = style === "synth" ? "polymer" : "furniture";
  // stop just short of the receiver so the joint reads as a hairline
  const k = new Kit().add(
    mat,
    loft(stations(p, LV.BUTT_X, LV.REC_REAR - 0.6, 5), 40)
  );
  // checkering (or moulded stipple) panels on both sides of the wrist
  const [cx0, cx1, mid, half] =
    shape === "straight" ? [-274, -222, 0, 52] : [-292, -228, -22, 48];
  for (const m of [mid, 180 - mid]) {
    k.add(
      mat,
      checkering(p, cx0, cx1, taperedSpan(cx0, cx1, m, half, 0.28), 2.4)
    );
  }
  if (shape !== "straight") {
    // grip cap, squared to the slope of the grip's underside
    const gx = -289;
    const b = (x: number) => at(p.bot, x);
    const slope = (b(gx + 5) - b(gx - 5)) / 10;
    const cap = latheX(
      [
        [-1.6, 0],
        [-1.6, 10.5],
        [1.2, 11],
        [1.6, 0],
      ],
      0,
      0,
      28
    );
    cap.scale(1, 1, 0.6);
    rotZ(cap, (Math.atan2(-1, slope) * 180) / Math.PI);
    k.add("polymer", tr(cap, gx, b(gx) + 1.1, 0));
  }
  if (style === "crescent") {
    // wood carried back into the hollow of the crescent plate
    const inner = CRESCENT.map(([x, y]) => [x + 4.5, y] as Pt);
    k.add(
      mat,
      extrudeXY(
        poly([[LV.BUTT_X + 1, -15], ...inner, [LV.BUTT_X + 1, -137]], 1),
        -18.6,
        18.6,
        5,
        3
      )
    );
  }
  return k.build();
}

/** Machined aluminium skeleton stock on the pistol-grip outline. */
export function chiselStock(): PartGeo {
  const p = stockProfile("pistol");
  const R = LV.REC_REAR;
  const B = LV.BUTT_X;
  const top: Pt[] = [];
  const bot: Pt[] = [];
  for (let x = R; x >= B - 0.1; x -= 8) {
    top.push([x, at(p.top, x) + 1]);
    bot.push([x, at(p.bot, x)]);
  }
  top.push([B, at(p.top, B) + 1]);
  bot.push([B, at(p.bot, B)]);
  const outline = poly([...top, ...bot.reverse()], 0);
  const w1 = poly(
    [
      [-330, -20],
      [-452, -25],
      [-452, -60],
      [-346, -46],
    ],
    7
  );
  const w2 = poly(
    [
      [-372, -68],
      [-452, -76],
      [-452, -106],
    ],
    6
  );
  const w3 = poly(
    [
      [-262, -48],
      [-282, -52],
      [-288, -78],
      [-276, -76],
    ],
    4
  );
  return new Kit()
    .add("black", extrudeXY(withHoles(outline, w1, w2, w3), -15, 15, 2.6, 2))
    .add(
      "steel",
      cylZ(3, 14.6, 15.6, -230, -10, 14),
      cylZ(3, -15.6, -14.6, -230, -10, 14),
      // QD socket
      cylZ(5.4, 14.6, 16, -440, -110, 18)
    )
    .build();
}

/** Butt pad or plate matched to the stock's end. */
export function recoilPad(style: StockStyle): PartGeo {
  const k = new Kit();
  const B = LV.BUTT_X;
  const P = LV.PAD_X;
  if (style === "adjustable" || style === "chisel") {
    const [y0, y1, w] =
      style === "adjustable" ? [-110, 13, 18.5] : [-138, -15, 15.5];
    k.add("rubber", rbox(P, B - 1, y0, y1, -w, w, 5, 3));
    for (let y = y0 + 10; y < y1 - 7; y += 9) {
      k.add("rubber", box(P - 0.6, P + 0.6, y, y + 4, -w + 3.5, w - 3.5));
    }
    return k.build();
  }
  const s = stationAt(stockProfile(stockShape(style) ?? "pistol"), B);
  if (style === "crescent") {
    const inner = CRESCENT.map(([x, y]) => [x + 4.5, y] as Pt);
    const plate = poly([...CRESCENT, ...inner.reverse()], 0);
    return k
      .add(
        "metal",
        extrudeXY(plate, -18.8, 18.8, 1.6, 2),
        // the plate's tang over the heel
        extrudeXZ(
          poly(
            [
              [-497, -8],
              [-470, -5, 4],
              [-466, 0, 4],
              [-470, 5, 4],
              [-497, 8],
            ],
            1
          ),
          -14.5,
          -11.5,
          0.8,
          2
        )
      )
      .add(
        "steel",
        cylY(2.2, -11.6, -11, -474, 0, 10),
        cylZ(2.4, 18.4, 19.4, -490, -100, 10),
        cylZ(2.4, -19.4, -18.4, -490, -100, 10)
      )
      .build();
  }
  if (style === "carbine") {
    // flat steel carbine butt plate
    return k
      .add(
        "metal",
        loft(
          [
            { ...grow(s, -1.2), x: B - 5.5 },
            { ...grow(s, 0.1), x: B - 4.5 },
            { ...s, x: B },
          ],
          40
        )
      )
      .add(
        "steel",
        cylX(2.4, B - 6, B - 5, s.top - 14, 0, 10),
        cylX(2.4, B - 6, B - 5, s.bot + 16, 0, 10)
      )
      .build();
  }
  k.add(
    "polymer",
    loft(
      [
        { ...s, x: B - 2.6 },
        { ...s, x: B },
      ],
      40
    )
  );
  k.add(
    "rubber",
    loft(
      [
        { ...grow(s, 0.1), x: P + 2.5 },
        { ...grow(s, 0.3), x: P + 6 },
        { ...grow(s, 0), x: B - 2.6 },
      ].sort((a, b) => a.x - b.x),
      40
    ),
    loft(
      [
        { ...grow(s, -2.4), x: P },
        { ...grow(s, 0.1), x: P + 2.5 },
      ],
      40
    )
  );
  return k.build();
}

/** Adapter that puts an AR-pattern buffer tube and grip on the lever receiver. */
export function stockAdapter(): PartGeo {
  const R = LV.REC_REAR;
  const k = new Kit();
  k.add(
    "polymer",
    loft(
      [
        { x: -242, top: 9, bot: -39, w: 14, n: 3.2 },
        { x: -222, top: 9, bot: -40, w: 14.4, n: 3.2 },
        { x: R, top: 7.6, bot: -37.4, w: 14.2, n: 3.4 },
      ].sort((a, b) => a.x - b.x),
      36
    ),
    // grip mount under the tube
    rbox(-292, -236, -42, -16, -12, 12, 4, 3),
    // AR-style grip, behind the lever loop
    extrudeXY(
      poly(
        [
          [-262, -40, 3],
          [-276, -78, 10],
          [-283, -103, 4],
          [-310, -108, 4],
          [-312, -96, 8],
          [-300, -64, 12],
          [-294, -40, 3],
        ],
        3
      ),
      -12.5,
      12.5,
      4,
      3
    )
  );
  // buffer tube and castle nut
  k.add(
    "black",
    cylX(14.7, -455, -238, -6, 0, 32),
    latheX(
      [
        [-460, 0],
        [-460, 12],
        [-456, 14.7],
      ],
      -6,
      0,
      32
    )
  );
  const nut = prismX(17.5, -248, -240, 12, -6, 0, false);
  k.add("steel", nut);
  return k.build();
}

/** Collapsible polymer stock body riding on the buffer tube, M-LOK slots on both sides. */
export function adjustableStock(): PartGeo {
  const B = LV.BUTT_X;
  // moulded body: rounded sections that widen towards the butt
  const bot: Pt[] = smooth(
    [
      [-330, -24],
      [-352, -29],
      [-446, -103],
      [B, -110],
    ],
    2
  );
  const st: Station[] = [];
  for (let x = B; x <= -330.01; x += 6) {
    const t = (x - B) / (-330 - B);
    st.push({
      x,
      top: 13 - 1.5 * t,
      bot: at(bot, x),
      w: 18 - 3 * t,
      n: 3.4,
      wt: 0.92,
    });
  }
  st.push({ x: -330, top: 11.5, bot: -24, w: 15, n: 3.4, wt: 0.92 });
  let body = loft(st, 40);
  const pockets: THREE.BufferGeometry[] = [];
  for (const [cx, cy] of [
    [-432, -44],
    [-432, -74],
  ] as Pt[]) {
    pockets.push(
      extrudeXY(slot(cx, cy, 32, 7.4), 15.6, 24),
      extrudeXY(slot(cx, cy, 32, 7.4), -24, -15.6)
    );
  }
  body = cut(body, merge(pockets));
  const k = new Kit().add("polymer", body);
  // cheek riser on top
  k.add("polymer", rbox(-455, -350, 12, 22, -13, 13, 4, 3));
  k.add(
    "steel",
    cylY(2.2, 21, 22.6, -372, 0, 10),
    cylY(2.2, 21, 22.6, -432, 0, 10)
  );
  // adjustment latch under the tube and a QD socket
  k.add(
    "black",
    rbox(-358, -334, -30, -21, -5, 5, 2),
    cylZ(5.2, -20, -17.5, -466, -96, 18)
  );
  return k.build();
}

/* ------------------------------------------------------------------ */
/* cartridge cuff                                                      */
/* ------------------------------------------------------------------ */

const CART_R = 6.4;
const CART_PITCH = 13.2;
/** Cuffs are centred here on the butt; their length follows the round count. */
const CUFF_MID = -404;

function cuffRange(rounds: number): [number, number] {
  const half = (rounds * CART_PITCH + 5) / 2;
  return [CUFF_MID - half, CUFF_MID + half];
}

export function cuffSlots(
  style: StockShape,
  rounds = 6
): { x: number; z: number; yc: number }[] {
  const p = stockProfile(style);
  const [x0] = cuffRange(rounds);
  const out: { x: number; z: number; yc: number }[] = [];
  for (let i = 0; i < rounds; i++) {
    const x = x0 + 9 + i * CART_PITCH;
    const s = stationAt(p, x);
    out.push({ x, z: s.w + 2.6 + CART_R, yc: (s.top + s.bot) / 2 });
  }
  return out;
}

export function cuff(
  style: StockShape,
  hide: "bakelite" | "polymer",
  rounds = 6
): PartGeo {
  const leather: MatKey = hide === "bakelite" ? "leather" : "polymer";
  const p = stockProfile(style);
  const [x0, x1] = cuffRange(rounds);
  const st = stations(p, x0, x1, 6).map((s, i, all) =>
    grow(s, i === 0 || i === all.length - 1 ? 1.4 : 2.6)
  );
  const k = new Kit().add(leather, loft(st, 40));
  // elastic loop strip across the cartridges on the right side
  const slots = cuffSlots(style, rounds);
  const yc = slots[Math.min(2, slots.length - 1)].yc;
  const zIn = Math.min(...slots.map((s) => s.z)) - CART_R - 0.6;
  const zOut = zIn + 2 * CART_R + 3.2;
  k.add(leather, rbox(x0 + 1, x1 - 1, yc - 9, yc + 9, zIn, zOut, 1.6, 2));
  // stitching lines
  k.add(
    "brass",
    box(x0 + 2, x1 - 2, yc + 7.6, yc + 8.1, zOut - 0.1, zOut + 0.1),
    box(x0 + 2, x1 - 2, yc - 8.1, yc - 7.6, zOut - 0.1, zOut + 0.1)
  );
  return k.build();
}

/** .45-70 Government round along +X, rim at x = 0. */
function cartridge(): {
  brass: THREE.BufferGeometry;
  lead: THREE.BufferGeometry;
} {
  const brass = latheX(
    [
      [0, 0],
      [0, 7.7],
      [1.7, 7.7],
      [1.9, 6.3],
      [2.8, 6.45],
      [53.5, 6.12],
      [53.5, 5.8],
    ],
    0,
    0,
    24
  );
  const lead = latheX(
    [
      [53, 5.84],
      [56, 5.84],
      [59, 5.2],
      [62, 3.6],
      [63.6, 1.6],
      [64.1, 0],
    ],
    0,
    0,
    24
  );
  return { brass, lead };
}

export function cuffCartridges(style: StockShape, rounds = 6): PartGeo {
  const k = new Kit();
  for (const s of cuffSlots(style, rounds)) {
    const c = cartridge();
    for (const [g, mat] of [
      [c.brass, "brass"],
      [c.lead, "copper"],
    ] as [THREE.BufferGeometry, MatKey][]) {
      rotZ(g, 90);
      tr(g, s.x, s.yc - 38, s.z);
      k.add(mat, g);
    }
  }
  return k.build();
}

/* ------------------------------------------------------------------ */
/* sights and rail                                                     */
/* ------------------------------------------------------------------ */

export type FrontStyle = "hooded" | "xs" | "skinner" | "blade" | "fiber";

export function frontSight(
  len: number,
  style: FrontStyle,
  profile: BarrelProfile = "round"
): PartGeo {
  const x = frontSightX(len);
  const r = barrelTop(x, profile);
  const ro = barrelOuter(x, profile);
  const k = new Kit();
  // banded ramp
  k.add(
    "steel",
    tubeX(ro + 1.6, ro - 0.3, x - 9, x + 5, 0, 0, 32),
    extrudeXY(
      poly(
        [
          [x - 20, r - 1],
          [x + 7, r - 1],
          [x + 7, r + 7.5],
          [x + 1, r + 8],
          [x - 20, r + 1],
        ],
        1.2
      ),
      -3.4,
      3.4,
      0.6,
      2
    )
  );
  const top =
    style === "hooded"
      ? 19.5
      : style === "fiber"
        ? 20.5
        : style === "blade"
          ? 24
          : 22;
  const blade = poly(
    [
      [x - 4, r + 6],
      [x + 3, r + 6],
      [x + 3, top - 1],
      [x + 1, top],
      [x - 2, top],
      [x - 4, top - 3],
    ],
    0.6
  );
  const bladeMat: MatKey = style === "skinner" ? "brass" : "steel";
  if (style === "fiber") {
    // fibre-optic front: a light pipe held over a low post
    k.add(
      "steel",
      extrudeXY(
        poly(
          [
            [x - 6, r + 6],
            [x + 5, r + 6],
            [x + 5, top - 1.4],
            [x - 6, top - 1.4],
          ],
          0.8
        ),
        -2.4,
        2.4,
        0.4
      )
    );
    k.add("red", cylX(1.5, x - 6.5, x + 5.5, top, 0, 12));
  } else {
    k.add(bladeMat, extrudeXY(blade, -1.1, 1.1, 0.3));
  }
  if (style === "hooded") {
    k.add("brass", sphere(1.25, x + 1.6, top - 0.6, 0, 12));
    // hood resting on the ramp
    const hood = cut(
      tubeX(7.4, 6.6, x - 7, x + 6, top - 4, 0, 32),
      box(x - 8, x + 7, top - 30, r + 7, -10, 10)
    );
    k.add("steel", hood);
  } else if (style === "xs") {
    k.add("white", box(x + 2.95, x + 3.25, top - 7, top - 0.6, -0.5, 0.5));
    // protective wings
    const wing = () =>
      poly(
        [
          [x - 5, r + 6],
          [x + 5, r + 6],
          [x + 4, top - 2],
          [x - 3, top - 2],
        ],
        1
      );
    k.add(
      "steel",
      extrudeXY(wing(), 3.2, 4.6, 0.3),
      extrudeXY(wing(), -4.6, -3.2, 0.3)
    );
  }
  return k.build();
}

/** Semi-buckhorn rear on the barrel dovetail, with its elevation ladder. */
export function buckhornRear(profile: BarrelProfile = "round"): PartGeo {
  const x = LV.REAR_SIGHT_X;
  const r = barrelTop(x, profile);
  const yb = r + 2.2;
  const half: Pt[] = [
    [14, yb],
    [14, 17.5],
    [15.5, 22.5],
    [14.4, 25.6],
    [12.2, 23.4],
    [7, 19.8],
    [2.2, 19.2],
    [1.1, 19.2],
    [0, 17.6],
  ];
  const outline: Pt[] = [
    ...half,
    ...half
      .slice(0, -1)
      .reverse()
      .map(([z, y]) => [-z, y] as Pt),
  ];
  const leaf = poly(outline, 0.5);
  return new Kit()
    .add(
      "steel",
      rbox(x - 7, x + 7, r - 1.6, yb, -9, 9, 1),
      extrudeZY(leaf, x - 0.8, x + 0.8, 0.35, 2),
      // elevation ladder behind the leaf
      extrudeXY(
        poly(
          [
            [x + 1, yb],
            [x + 8, yb],
            [x + 8, yb + 1.4],
            [x + 5, yb + 1.4],
            [x + 5, yb + 2.8],
            [x + 1, yb + 3.6],
          ],
          0.3
        ),
        -4,
        4
      )
    )
    .add("white", box(x - 0.9, x - 0.7, 17, 18.4, -0.4, 0.4))
    .build();
}

/** Adjustable fibre-optic rear on the barrel dovetail: a square notch between two green pipes. */
export function fiberRear(profile: BarrelProfile = "round"): PartGeo {
  const x = LV.REAR_SIGHT_X;
  const r = barrelTop(x, profile);
  const yb = r + 2;
  const leaf = poly(
    [
      [-11, yb],
      [11, yb],
      [11, 19.5],
      [2, 19.5],
      [2, 16.5],
      [-2, 16.5],
      [-2, 19.5],
      [-11, 19.5],
    ],
    0.6
  );
  return new Kit()
    .add(
      "black",
      rbox(x - 8, x + 8, r - 1.6, yb, -8, 8, 1),
      extrudeZY(leaf, x - 2.5, x + 2.5, 0.4),
      cylZ(1.8, -9, 9, x + 4, yb + 1.5, 12)
    )
    .add(
      "green",
      cylX(1.4, x - 3.5, x + 3, 18, 4.6, 10),
      cylX(1.4, x - 3.5, x + 3, 18, -4.6, 10)
    )
    .build();
}

export type RearStyle = "xs" | "skinner";

/** Receiver-mounted aperture ("ghost ring") rear sight. */
export function ghostRingRear(style: RearStyle): PartGeo {
  const xs = style === "xs";
  const y = 27;
  const k = new Kit();
  const ro = xs ? 7.6 : 5.6;
  const ri = xs ? 3.2 : 2.6;
  k.add(
    "black",
    rbox(-172, -132, LV.REC_TOP - 0.6, LV.REC_TOP + 3, -7, 7, 1.2),
    extrudeZY(
      poly(
        [
          [-4, LV.REC_TOP + 2],
          [4, LV.REC_TOP + 2],
          [3, y - ro + 1],
          [-3, y - ro + 1],
        ],
        1
      ),
      -153,
      -145
    ),
    // aperture ring with rounded rims
    latheX(
      [
        [-153, ri],
        [-153, ro - 1],
        [-152, ro],
        [-146, ro],
        [-145, ro - 1],
        [-145, ri + 0.8],
        [-145.8, ri],
        [-153, ri],
      ],
      y,
      0,
      32
    )
  );
  if (xs) {
    // windage ears either side of the aperture
    k.add(
      "black",
      rbox(-155, -143, LV.REC_TOP + 2, y + 2, 7.4, 10.4, 1),
      rbox(-155, -143, LV.REC_TOP + 2, y + 2, -10.4, -7.4, 1)
    );
  } else {
    k.add("brass", tubeX(ri + 1.2, ri, -146, -144.6, y, 0, 24));
  }
  k.add(
    "steel",
    cylY(2.3, LV.REC_TOP + 3, LV.REC_TOP + 3.8, -166, 0, 10),
    cylY(2.3, LV.REC_TOP + 3, LV.REC_TOP + 3.8, -136, 0, 10)
  );
  return k.build();
}

/** Folding tang peep: a staff hinged on the upper tang, raised behind the hammer. */
export function tangSight(): PartGeo {
  const x = -250;
  const y0 = 8.6;
  return new Kit()
    .add(
      "steel",
      rbox(x - 16, x + 12, y0 - 0.4, y0 + 2.6, -5.5, 5.5, 1),
      cylZ(2.6, -5, 5, x, y0 + 4, 14),
      // staff with its elevation slide
      rbox(x - 1.6, x + 1.6, y0 + 3, 42, -2.4, 2.4, 0.6),
      rbox(x - 3, x + 3, 30, 36, -3.4, 3.4, 0.8),
      cylY(2.2, 35, 39, x, 0, 10)
    )
    .add("black", tubeX(6.2, 1.4, x - 1, x + 1, 44, 0, 28))
    .build();
}

/** Side-mounted receiver peep on the left wall (Williams FP pattern). */
export function williamsRear(): PartGeo {
  const H = LV.REC_HALF;
  const y = 27;
  return new Kit()
    .add(
      "black",
      // base plate screwed to the left of the receiver
      rbox(-176, -128, -6, 10, -H - 3.2, -H + 0.2, 1.5),
      // upright and the arm that carries the slide over the top
      rbox(-156, -146, 8, y + 6, -H - 3.2, -H - 0.6, 1),
      rbox(-156, -146, y - 3, y + 5, -H - 3.2, -2, 1),
      rbox(-156, -146, y - 7, y + 7, -5, 3.6, 1.2)
    )
    .add(
      "steel",
      tubeX(5.4, 2.2, -146, -142, y, 0, 24),
      cylZ(2.4, -H - 3.8, -H - 3, -168, 2, 10),
      cylZ(2.4, -H - 3.8, -H - 3, -136, 2, 10),
      cylZ(2.4, -H - 3.8, -H - 3, -151, y + 1, 10)
    )
    .build();
}

export type RailKind = "generic" | "xs1895" | "xs336" | "scout";

/** Extents and top of each rail, for seating optics (x along the rail, mm). */
export const RAILS: Record<RailKind, { x0: number; x1: number; top: number }> =
  {
    generic: { x0: LV.RAIL_X0, x1: LV.RAIL_X1, top: LV.RAIL_TOP },
    xs1895: { x0: LV.RAIL_X0, x1: LV.RAIL_X1, top: LV.RAIL_TOP - 1 },
    xs336: { x0: LV.RAIL_X0, x1: 46, top: LV.RAIL_TOP - 1 },
    scout: { x0: 34, x1: 196, top: 22 },
  };

/** Saddle that stands a rail off the top of the barrel between x0 and x1. */
function barrelSaddle(
  x0: number,
  x1: number,
  yTop: number,
  half: number,
  profile: BarrelProfile
): THREE.BufferGeometry {
  const body = extrudeZY(
    poly(
      [
        [-half, 6],
        [half, 6],
        [half, yTop],
        [-half, yTop],
      ],
      2
    ),
    x0,
    x1,
    0.8,
    2
  );
  const clear =
    profile === "oct"
      ? extrudeZY(
          poly(
            Array.from({ length: 8 }, (_, i) => {
              const a = ((i + 0.5) / 8) * Math.PI * 2;
              return [
                Math.cos(a) * (OCT_CORNER + 0.1),
                Math.sin(a) * (OCT_CORNER + 0.1),
              ] as Pt;
            })
          ),
          x0 - 4,
          x1 + 4
        )
      : latheX(
          [
            [x0 - 4, 0],
            [x0 - 4, barrelR(x0 - 4) + 0.1],
            [x1 + 4, barrelR(x1 + 4) + 0.1],
            [x1 + 4, 0],
          ],
          0,
          0,
          40
        );
  return cut(body, clear);
}

/** Picatinny rail over the receiver and the rear of the barrel, or a scout rail on the barrel. */
export function topRail(
  kind: RailKind = "generic",
  profile: BarrelProfile = "round"
): PartGeo {
  const { x0, x1, top: T } = RAILS[kind];
  const k = new Kit();
  if (kind === "scout") {
    k.add(
      "black",
      picatinny(x0, x1, T, { phase: LV.RAIL_PHASE, neck: 5 }),
      barrelSaddle(x0 + 2, x1 - 2, T - 4.6, 8.5, profile)
    );
    // clamp rings around the barrel
    for (const cx of [x0 + 14, x1 - 14]) {
      k.add(
        "black",
        tubeX(
          barrelOuter(cx, profile) + 2.6,
          barrelOuter(cx, profile),
          cx - 5,
          cx + 5,
          0,
          0,
          36
        )
      );
      k.add(
        "steel",
        cylZ(
          2.2,
          -barrelOuter(cx, profile) - 3.4,
          -barrelOuter(cx, profile) - 1.8,
          cx,
          -6,
          10
        )
      );
    }
    return k.build();
  }
  k.add(
    "black",
    picatinny(x0, x1, T, { phase: LV.RAIL_PHASE, neck: T - LV.REC_TOP + 0.4 }),
    // stand-off saddle where the rail runs out over the barrel
    barrelSaddle(0, x1 - 2, T - 8.5, 9, profile)
  );
  if (kind !== "generic") {
    // XS rails end in a sloped heel over the rear of the receiver
    k.add(
      "black",
      extrudeXY(
        poly(
          [
            [x0 - 14, LV.REC_TOP - 0.4],
            [x0 + 1, LV.REC_TOP - 0.4],
            [x0 + 1, T - 3.2],
            [x0 - 4, T - 3.2],
          ],
          1.5
        ),
        -7.8,
        7.8,
        1,
        2
      )
    );
  }
  const screws = kind === "generic" ? [-112, -40, 30] : [-118, -60, x1 - 30];
  for (const sx of screws) k.add("steel", cylY(2.6, T - 3.4, T - 3, sx, 0, 10));
  return k.build();
}

/* ------------------------------------------------------------------ */
/* sling studs and slings                                              */
/* ------------------------------------------------------------------ */

export function slingStuds(
  front: [number, number],
  rear: [number, number],
  rearDown: number
): PartGeo {
  const stud = (x: number, y: number, ang: number) => {
    const g = merge([
      cylY(2.8, -9, 0.5, 0, 0, 12),
      cylZ(3.4, -2.2, 2.2, 0, -7, 16),
    ]);
    const h = cut(g, cylZ(1.5, -3, 3, 0, -7, 12));
    rotZ(h, ang);
    return tr(h, x, y, 0);
  };
  return new Kit()
    .add("steel", stud(front[0], front[1], 0), stud(rear[0], rear[1], rearDown))
    .build();
}

/** Where a stud's eye sits, given the stud's mounting point and tilt. */
export function studEye(x: number, y: number, ang: number): Pt {
  const a = (ang * Math.PI) / 180;
  // the eye is 7 mm down the stud's axis (local -Y), rotated by `ang`
  return [x + 7 * Math.sin(a), y - 7 * Math.cos(a)];
}

export type SlingStyle = "leather" | "nylon" | "padded";

/** Strap hanging between the two stud eyes, with swivels at both ends. */
export function sling(front: Pt, rear: Pt, style: SlingStyle): PartGeo {
  const mat: MatKey = style === "leather" ? "leather" : "polymer";
  const half = style === "padded" ? 15 : style === "leather" ? 10 : 11;
  const thick = style === "padded" ? 4.4 : 2.4;
  const sag = 60;
  const k = new Kit();
  const at = (t: number): Pt => [
    front[0] + (rear[0] - front[0]) * t,
    front[1] + (rear[1] - front[1]) * t - 4 * sag * t * (1 - t),
  ];
  const n = 40;
  const t0 = 0.02;
  const t1 = 0.98;
  for (let i = 0; i < n; i++) {
    const [ax, ay] = at(t0 + ((t1 - t0) * i) / n);
    const [bx, by] = at(t0 + ((t1 - t0) * (i + 1)) / n);
    const L = Math.hypot(bx - ax, by - ay);
    // the strap hangs face-on to the side, as a sling settles on its swivels
    const g = box(0, L + 0.6, -half, half, -thick / 2, thick / 2);
    rotZ(g, (Math.atan2(by - ay, bx - ax) * 180) / Math.PI);
    k.add(mat, tr(g, ax, ay, 0));
  }
  // swivels: a loop through each stud eye
  for (const [x, y] of [front, rear]) {
    const ring = norm(new THREE.TorusGeometry(6, 1.1, 8, 20));
    ring.rotateY(Math.PI / 2);
    k.add("steel", tr(ring, x, y - 6, 0));
  }
  // keeper and buckle
  const [kx, ky] = at(0.2);
  const [kx2, ky2] = at(0.21);
  const keeper = box(-5, 5, -half - 1.2, half + 1.2, -thick - 1.4, thick + 1.4);
  rotZ(keeper, (Math.atan2(ky2 - ky, kx2 - kx) * 180) / Math.PI);
  k.add(style === "leather" ? "brass" : "black", tr(keeper, kx, ky, 0));
  return k.build();
}

/* ------------------------------------------------------------------ */
/* muzzle devices                                                      */
/* ------------------------------------------------------------------ */

export type MuzzleStyle = "brake" | "suppressor" | "flash" | "comp";

/** Local frame: x = 0 is the barrel's thread shoulder. */
export function muzzleDevice(style: MuzzleStyle): PartGeo {
  const k = new Kit();
  if (style === "brake") {
    let body = latheX(
      [
        [0, 9],
        [0, 11.4],
        [1.2, 12.6],
        [56, 12.6],
        [58, 11.4],
        [58, 7],
        [0, 9],
      ],
      0,
      0,
      36
    );
    const ports: THREE.BufferGeometry[] = [];
    for (const x of [16, 28, 40]) {
      ports.push(box(x, x + 7, -5.5, 5.5, -20, 20));
    }
    ports.push(box(22, 46, 4, 20, -2.4, 2.4));
    body = cut(body, merge(ports));
    k.add("black", body, prismX(13.2, 2, 9, 6, 0, 0, true));
    return k.build();
  }
  if (style === "flash") {
    // open-prong flash hider: five slots, closed at the rear
    let body = latheX(
      [
        [0, 8.8],
        [0, 11.2],
        [1, 12],
        [44, 12],
        [45, 11],
        [45, 8.4],
        [0, 8.8],
      ],
      0,
      0,
      36
    );
    const slots: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 5; i++) {
      const g = box(18, 46, 8, 14, -1.6, 1.6);
      g.rotateX((i / 5) * Math.PI * 2 + Math.PI / 10);
      slots.push(g);
    }
    body = cut(body, merge(slots));
    k.add("black", body, prismX(12.6, 2, 8, 6, 0, 0, true));
    return k.build();
  }
  if (style === "comp") {
    // linear compensator: a perforated inner cone inside a closed sleeve
    k.add(
      "black",
      latheX(
        [
          [0, 9],
          [0, 12],
          [1.2, 13],
          [8, 13],
          [9, 15.5],
          [62, 15.5],
          [63, 14.5],
          [63, 11],
          [56, 11],
          [56, 9],
          [0, 9],
        ],
        0,
        0,
        40
      )
    );
    k.add("steel", tubeX(15.7, 15.2, 30, 34, 0, 0, 40));
    return k.build();
  }
  // .45-calibre suppressor
  k.add(
    "black",
    latheX(
      [
        [0, 9],
        [0, 15],
        [4, 15],
        [8, 19],
        [16, 23],
        [196, 23],
        [200, 21],
        [200, 7.6],
      ],
      0,
      0,
      48
    ),
    prismX(16.5, 1, 9, 8, 0, 0, true)
  );
  k.add(
    "steel",
    latheX(
      [
        [199.6, 7.6],
        [199.6, 19.5],
        [202, 18],
        [202, 7.6],
      ],
      0,
      0,
      40
    ),
    tubeX(23.3, 22.5, 22, 26, 0, 0, 48),
    tubeX(23.3, 22.5, 186, 190, 0, 0, 48)
  );
  return k.build();
}
