/**
 * Revolvers. The plain frames are flat 18 mm slabs with 1.6 mm bevels and a
 * thick round tube for a trigger guard. Compared with S&W 686 / Ruger GP100
 * photos (Wikimedia Commons), the frame here has a round-topped top strap
 * with its sight groove, a well rounded back behind the hammer, crisp window
 * edges and a flat strap trigger guard. Same outline, slots, pins and
 * mounting faces as the plain models.
 */
import {
  box,
  cut,
  cylX,
  cylZ,
  extrudeXY,
  Kit,
  mirrorZ,
  type PartGeo,
  poly,
  rotZ,
  type THREE,
} from "../kit";
import {
  BBL_FLAT,
  ENCLOSED_OUTLINE,
  FRAME_OUTLINE,
  gp,
  type HammerStyle,
  LUG_C,
  LUG_W,
  REV,
  recoilShield,
  SA_GRIPS,
  SA_NOSE,
  SA_OUTLINE,
} from "../revolver";
import { outline, part, strapShape } from "./core";
import * as S from "./sdf";

/** Flat strap trigger guard: an elliptical arc from a0 to a1 round (cx, cy). */
function guardStrap(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  a0: number,
  a1: number,
  th: number,
  w: number
): S.Sdf {
  const pts: number[][] = [];
  for (let k = 0; k <= 40; k++) {
    const a = a0 + ((a1 - a0) * k) / 40;
    pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
  }
  return strapShape(pts, th, w, Math.min(1.2, w * 0.4));
}

/** Round-topped top strap with the sight groove, from x0 to x1. */
function topStrap(x0: number, x1: number, hw: number): S.Sdf {
  const I = REV.TOP - 3.2;
  const top = REV.TOP;
  const e = hw + 0.6;
  const roof: S.Sdf = {
    f: (_x, y, z) => {
      const q = 1 - (z / e) * (z / e);
      return (y - (I + 3.2 * Math.sqrt(q > 0 ? q : 0))) * 0.85;
    },
    b: [x0, I - 2.6, -hw, x1, top + 0.5, hw],
  };
  const s = S.inter(S.box(x0, x1, I - 2.6, top + 0.5, -hw, hw, 0.6), roof, 0.5);
  return S.sub(
    s,
    0.35,
    S.box(x0 - 1, x1 + 1, top - 0.75, top + 2, -2.2, 2.2, 0.3)
  );
}

/** Double-action frame; `enclosed`: the shrouded-hammer frame. */
export function realFrame(enclosed: boolean): PartGeo {
  const hw = REV.HALF_W;
  const side = outline(enclosed ? ENCLOSED_OUTLINE : FRAME_OUTLINE, 1, 0.25);
  const rf = (x: number, y: number) => {
    if (x < -10 && y > -34) return 2.6; // back of the frame behind the hammer
    if (x > -2 && x < 43 && y > -34 && y < 8) return 0.7; // cylinder window
    if (y < -38) return 1.5; // bottom bar under the crane
    return 1.1;
  };
  const body = S.extrude(side, hw, rf);
  const strap = topStrap(-2.5, 55, hw);
  const guard = guardStrap(
    16.8,
    -38,
    22.6,
    21.6,
    Math.PI * 1.02,
    Math.PI * 1.98,
    1.9,
    4
  );
  let f = S.blend(1.2, body, strap, guard);
  f = S.sub(
    f,
    0.3,
    S.cyl("x", 41, REV.NOSE_X + 2, 0, 0, 8.2, 0),
    enclosed
      ? S.box(-26, -3, -32, 9, -3.4, 3.4, 0.4)
      : S.box(-29, -3, -32, 20, -3.4, 3.4, 0.4),
    S.box(14, 33, -46, -33.4, -4, 4, 0.4),
    S.box(3, 13, -44, -33.4, -2, 2, 0.3)
  );
  // GP100-style grip peg: the grip slides over it and hides it
  const peg = extrudeXY(
    poly([gp(4, 4), gp(58, 5), gp(58, 28), gp(4, 30)], 3),
    -5.5,
    5.5,
    1.2,
    1
  );
  return part()
    .sdf("metal", f, 0.6, { lip: 1.2 })
    .kit("metal", peg, recoilShield(17.4))
    .kit("steelBright", cylX(2.2, -1.75, -1.55, 0, 0, 16))
    .out();
}

/**
 * Underlug and ejector shroud fronts: a radiused corner sweeping up toward
 * the muzzle (S&W 686, GP100 photos), instead of a straight 28-34 degree
 * chamfer. Cutter in side view (x, y), through the full width.
 */
export function lugNose(xf: number, ybot: number, rx: number, ytop: number) {
  const cx = xf - rx;
  const ry = ytop - ybot;
  const pts: [number, number][] = [
    [cx, ybot - 12],
    [xf + 12, ybot - 12],
    [xf + 12, ytop],
  ];
  for (let k = 16; k >= 0; k--) {
    const t = ((k / 16) * Math.PI) / 2;
    pts.push([cx + rx * Math.sin(t), ytop - ry * Math.cos(t)]);
  }
  pts.push([cx - 0.01, ybot - 0.4]);
  return extrudeXY(poly(pts), -14, 14);
}

/* single action ------------------------------------------------------ */

/** A polygon's outline pulled in by d (any winding). */
function inset(shape: THREE.Shape, d: number, div = 6): number[][] {
  const P = shape.getPoints(div).map((v) => [v.x, v.y]);
  if (
    P.length > 2 &&
    Math.hypot(P[0][0] - P[P.length - 1][0], P[0][1] - P[P.length - 1][1]) <
      1e-6
  )
    P.pop();
  const n = P.length;
  let A = 0;
  for (let i = 0; i < n; i++) {
    const p = P[i];
    const q = P[(i + 1) % n];
    A += p[0] * q[1] - q[0] * p[1];
  }
  const sg = A > 0 ? 1 : -1;
  const out: number[][] = [];
  for (let j = 0; j < n; j++) {
    const a = P[(j - 1 + n) % n];
    const b = P[j];
    const c = P[(j + 1) % n];
    const e1x = b[0] - a[0];
    const e1y = b[1] - a[1];
    const l1 = Math.hypot(e1x, e1y) || 1;
    const e2x = c[0] - b[0];
    const e2y = c[1] - b[1];
    const l2 = Math.hypot(e2x, e2y) || 1;
    // inward normal of a CCW polygon is the left normal (-ey, ex)
    const nx = -e1y / l1 - e2y / l2;
    const ny = e1x / l1 + e2x / l2;
    const ln = Math.hypot(nx, ny) || 1;
    out.push([b[0] + ((sg * nx) / ln) * d, b[1] + ((sg * ny) / ln) * d]);
  }
  return out;
}

/** The part of a polygon on one side of the line a-b (keepSide +1 left, -1 right). */
function clipHalf(
  P: number[][],
  ax: number,
  ay: number,
  bx: number,
  by: number,
  keepSide: number
): number[][] {
  const side = (p: number[]) =>
    ((bx - ax) * (p[1] - ay) - (by - ay) * (p[0] - ax)) * keepSide;
  const out: number[][] = [];
  for (let i = 0; i < P.length; i++) {
    const p = P[i];
    const r = P[(i + 1) % P.length];
    const sp = side(p);
    const sr = side(r);
    if (sp >= 0) out.push(p);
    if (sp >= 0 !== sr >= 0) {
      const t = sp / (sp - sr);
      out.push([p[0] + (r[0] - p[0]) * t, p[1] + (r[1] - p[1]) * t]);
    }
  }
  return out;
}

/**
 * Single-action grip panels: on a Colt SAA or Ruger Blackhawk the walnut
 * covers nearly the whole grip frame, with the back strap and front strap
 * showing as thin edges. The panel outline is the grip frame's outline
 * pulled in 1.4 mm.
 */
export function realSaGrip(style: "plow" | "birdshead"): PartGeo | null {
  const e = SA_GRIPS[style];
  if (!e) return null;
  const r = cut(
    extrudeXY(poly(e.frame, 1), -7.2, 7.2, 1, 1),
    box(-34, -10, -32, 4, -3.6, 3.6)
  );
  const a0 = e.panel[e.panel.length - 1];
  const a1 = e.panel[0];
  // panel top edge: the plain panel's top line, nudged 0.5 mm up so it still
  // tucks under the frame
  const P = clipHalf(
    inset(poly(e.frame, 1), 1.4, 8),
    a0[0],
    a0[1] + 0.5,
    a1[0],
    a1[1] + 0.5,
    -1
  );
  if (P.length < 4) return null;
  const a = extrudeXY(
    poly(P.map((p) => [p[0], p[1], 0] as [number, number, number])),
    6.8,
    12.6,
    1.9,
    3
  );
  const rot = (o: THREE.BufferGeometry) => rotZ(o, -12, [-10, -40, 0]);
  return new Kit()
    .add("metal", rot(r))
    .add("grips", rot(mirrorZ(a)), rot(a))
    .build();
}

/** Frame screws (hammer, bolt and trigger screws) on the left side, opposite the loading gate. */
function saScrews(): THREE.BufferGeometry[] {
  const out: THREE.BufferGeometry[] = [];
  for (const s of [
    [-14, -14, 2.7],
    [8, -37.4, 1.75],
    [22, -37.6, 1.75],
  ]) {
    let head = cylZ(s[2], -9.42, -8.6, s[0], s[1], 20);
    head = cut(
      head,
      box(
        s[0] - 0.28,
        s[0] + 0.28,
        s[1] - s[2] - 0.4,
        s[1] + s[2] + 0.4,
        -9.8,
        -9.12
      )
    );
    out.push(head);
  }
  return out;
}

/**
 * Single-action frame (SAA / Blackhawk pattern): one filleted solid with a
 * rounded back round the hammer, crisp window edges, a rounded nose under
 * the barrel, the grooved top strap and a flat strap trigger guard. Same
 * outline, window, bores and slots as the plain frame.
 */
export function realSaFrame(): PartGeo {
  const hw = REV.HALF_W;
  const side = outline(SA_OUTLINE, 1, 0.25);
  const rf = (x: number, y: number) => {
    if (x < -4) return 2.8;
    if (x > -2.5 && x < 43.5 && y > -34.5 && y < 8.5) return 0.8;
    if (x > 44 && y < -16) return 2.4;
    return 1.3;
  };
  const body = S.extrude(side, hw, rf);
  const win = S.extrude(
    outline(
      [
        [-1.6, 7.5, 1.2],
        [42.5, 7.5, 1.2],
        [42.5, -33.5, 1.2],
        [-1.6, -33.5, 1.2],
      ],
      0,
      0.25
    ),
    30,
    0
  );
  const strap = topStrap(-2.5, 60, hw);
  const guard = guardStrap(
    14,
    -40,
    17,
    16.25,
    Math.PI * 0.96,
    Math.PI * 2.04,
    1.95,
    3.6
  );
  let f = S.blend(1.2, body, strap, guard);
  f = S.sub(f, 0.5, win);
  f = S.sub(
    f,
    0.3,
    S.cyl("x", 41, SA_NOSE + 2, 0, 0, 8.2, 0),
    S.cyl("x", 41, SA_NOSE + 2, REV.CYL_Y, 0, 3.2, 0),
    S.box(-29, -3, -30, 20, -3.4, 3.4, 0.4),
    S.box(14, 30, -46, -33.4, -3, 3, 0.4),
    S.box(3, 13, -44, -33.4, -2, 2, 0.3)
  );
  // round recoil shield, notched on the right where the loading gate sits
  const shield = cut(recoilShield(19.5), box(-8, -1, -28.5, -10, 6.3, 22));
  const screws = saScrews();
  return part()
    .sdf("metal", f, 0.6, { lip: 1.2 })
    .kit("metal", shield, screws[0], screws[1], screws[2])
    .kit("steel", cylZ(1.6, -10.4, 10.4, 60, -20.5, 12))
    .kit("steelBright", cylX(2.2, -7.15, -6.95, 0, 0, 16))
    .out();
}

/**
 * Single-action hammer (SAA pattern): a hook-shaped spur that rises from a
 * flat top into a concave, knurled thumb piece, a convex back that runs down
 * into the frame, full-radius edges. Same pivot, same place in the frame.
 */
export function realHammer(style: HammerStyle): PartGeo | null {
  if (style !== "sa") return null;
  const P = [
    [-4, 9.6, 0.7],
    [-4, -6, 1],
    [-8, -20, 3],
    [-14, -27, 4],
    [-21, -25, 3],
    [-24, -12, 2],
    [-27, -3, 3],
    [-30, 3.5, 5],
    [-34.5, 10, 5],
    [-39.5, 16, 3.5],
    [-43, 20.4, 1.5],
    [-43.6, 23, 1.4],
    [-41.4, 24.6, 2.2],
    [-37.5, 22.6, 5],
    [-32, 18.6, 7],
    [-25, 15.6, 7],
    [-17, 14.1, 5],
    [-8.6, 13.5, 1.6],
  ];
  const side = outline(P, 1, 0.2);
  const w = (x: number) =>
    x < -35 ? 3.2 - 0.3 * Math.min(1, (-35 - x) / 8) : 3.2;
  const r = (x: number, y: number) => (x > -6.5 ? 0.6 : y > 11 ? 1.35 : 1.05);
  const s = S.extrude(side, w, r);
  // knurled band on the spur top: the top edge as y(x), knurled where a point
  // is within 1.3 mm of it
  const T = [
    [-44, 22.4],
    [-41.4, 24.6],
    [-37.5, 22.6],
    [-32, 18.6],
    [-25, 15.6],
    [-19, 14.4],
  ];
  const topY = (x: number) => {
    if (x <= T[0][0]) return T[0][1];
    for (let i = 0; i + 1 < T.length; i++)
      if (x <= T[i + 1][0]) {
        const u = (x - T[i][0]) / (T[i + 1][0] - T[i][0]);
        return T[i][1] + (T[i + 1][1] - T[i][1]) * u;
      }
    return T[T.length - 1][1];
  };
  const fn = (x: number, y: number) =>
    Math.max(topY(x) - 1.3 - y, x + 21.5, -42.6 - x);
  return part()
    .split("steelCheck", "steel", s, 0.4, null, fn)
    .kit("steelBright", cylZ(2.4, -3.6, 3.6, -14, -14, 16))
    .out();
}

/**
 * Full-underlug barrel cross-section (S&W L-frame / GP100 pattern), drawn as
 * [z, y]: a round tube, a raised flat sight rib on top and a narrower
 * underlug below that houses the ejector rod, joined to the tube with concave
 * fillets. Same rib height (front sight seat), same lug bottom and the same
 * bore and ejector-rod channel as the plain one-piece slab.
 */
export function lugProfile(): [number, number][] {
  const R = 9.3;
  const ribW = 4.3;
  const ribTop = BBL_FLAT;
  const lugW = 6.8;
  const lugBot = LUG_C - LUG_W;
  const lugC = lugBot + lugW;
  const softMin = (a: number, b: number, k: number) => {
    const h = Math.max(k - Math.abs(a - b), 0) / k;
    return Math.min(a, b) - h * h * k * 0.25;
  };
  const roundRect = (
    z: number,
    y: number,
    cz: number,
    cy: number,
    hz: number,
    hy: number,
    r: number
  ) => {
    const qx = Math.abs(z - cz) - hz + r;
    const qy = Math.abs(y - cy) - hy + r;
    return (
      Math.min(Math.max(qx, qy), 0) +
      Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) -
      r
    );
  };
  const sd = (z: number, y: number) => {
    const tube = Math.hypot(z, y) - R;
    const t = Math.max(lugC, Math.min(-2, y));
    const lug = Math.hypot(z, y - t) - lugW;
    const rib = roundRect(
      z,
      y,
      0,
      (ribTop + 5) / 2,
      ribW,
      (ribTop - 5) / 2,
      0.6
    );
    return softMin(softMin(tube, lug, 3.2), rib, 1.4);
  };
  const cy = -6;
  const pts: [number, number][] = [];
  const n = 180;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const dz = Math.cos(a);
    const dy = Math.sin(a);
    let lo = 0;
    let hi = 40;
    for (let k = 0; k < 40; k++) {
      const m = (lo + hi) / 2;
      if (sd(dz * m, cy + dy * m) < 0) lo = m;
      else hi = m;
    }
    pts.push([dz * lo, cy + dy * lo]);
  }
  return pts;
}
