/**
 * Break-action 12 gauge shotgun part geometry: an original boxlock over/under
 * in the Beretta 686 / Browning Citori idiom, with an optional side-by-side
 * barrel set that swaps in a wider, shallower boxlock receiver.
 *
 * Datum: x = 0 is the standing breech (the receiver face the barrels close
 * against) and +X points at the muzzle, so a barrel of L inches ends at
 * x = L * 25.4. Over/under: y = 0 / z = 0 is the under (first) barrel's bore and
 * the over barrel sits at y = 24. Side-by-side: both bores are on y = 0 at
 * z = +12 (right, first) and z = -12 (left). +Z is the shooter's right.
 *
 * The barrels pivot on the hinge pin at DIMS[layout].pin (an axis along Z).
 * Every part that rides on the barrels (tubes, rib, beads, chokes, ejectors,
 * shells, forend, optic) is modelled closed in gun space; the platform swings
 * it open with hingeMatrix(). Surfaces that pass each other while the action
 * opens are cut concentric with the pin so nothing sweeps through anything.
 * Proportions follow the real guns; these are stand-in models, not CAD.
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
  deg,
  extrudeXY,
  extrudeXZ,
  extrudeZY,
  helixX,
  Kit,
  latheX,
  type MatKey,
  norm,
  type PartGeo,
  type Pt,
  poly,
  rbox,
  rect,
  rotX,
  rotZ,
  slot,
  sphere,
  tr,
  tubeX,
  type Vec3,
  withHoles,
} from "./kit";

export type Layout = "ou" | "sxs";

export interface Dims {
  sxs: boolean;
  /** Bore centres as [y, z]; 0 fires first (under / right), 1 is over / left. */
  bores: [number, number][];
  /** Flat top of the receiver behind the breech. */
  recTop: number;
  /** Top of the receiver's rear face, where the stock head starts. */
  rearTop: number;
  recBot: number;
  /** Underside of the trigger plate (and of the stock head). */
  plateBot: number;
  half: number;
  rearHalf: number;
  /** Hinge pin axis [x, y]. */
  pin: Pt;
  /** Radius of the receiver nose about the pin (O/U walls; SxS bar knuckle). */
  noseR: number;
  /** Radius of the knuckle the barrels' hook wraps (between the O/U walls). */
  knuckle: number;
  /** Rear face radius of the forend wood and iron about the pin. */
  forendR: number;
  ironR: number;
}

export const DIMS: Record<Layout, Dims> = {
  ou: {
    sxs: false,
    bores: [
      [0, 0],
      [24, 0],
    ],
    recTop: 40,
    rearTop: 36,
    recBot: -27,
    plateBot: -31,
    half: 19,
    rearHalf: 18.4,
    pin: [58, -21],
    noseR: 30,
    knuckle: 8,
    forendR: 30.8,
    ironR: 8.4,
  },
  sxs: {
    sxs: true,
    bores: [
      [0, 12],
      [0, -12],
    ],
    recTop: 12,
    rearTop: 8,
    recBot: -30,
    plateBot: -34,
    half: 26,
    rearHalf: 20.8,
    pin: [54, -21],
    noseR: 9.2,
    knuckle: 9.2,
    forendR: 9.8,
    ironR: 9.8,
  },
};

const IN = 25.4;
export const REAR_X = -74;
/** Rear of the stock wood, where the recoil pad starts. */
export const BUTT_X = -400;
/** Hinge opening angle (negative tips the muzzles down). */
export const OPEN_DEG = -35;
/** How far the ejectors lift the shells when the action opens. */
export const EJECT = 7;
const MONO_X1 = 64;
const TUBE_X0 = 62.5;
const BORE_R = 9.3;
const CHAMBER_R = 10.4;
const RIM_R = 11.3;
const SHELL_LEN = 70;

export const muzzleX = (len: number) => len * IN;

export function hingeMatrix(layout: Layout): THREE.Matrix4 {
  const [px, py] = DIMS[layout].pin;
  return new THREE.Matrix4()
    .makeTranslation(px, py, 0)
    .multiply(new THREE.Matrix4().makeRotationZ(deg(OPEN_DEG)))
    .multiply(new THREE.Matrix4().makeTranslation(-px, -py, 0));
}
export function hingePoint(layout: Layout, p: Vec3): Vec3 {
  const v = new THREE.Vector3(...p).applyMatrix4(hingeMatrix(layout));
  return [v.x, v.y, v.z];
}
export function hingeVector(v: Vec3): Vec3 {
  const a = deg(OPEN_DEG);
  return [
    v[0] * Math.cos(a) - v[1] * Math.sin(a),
    v[0] * Math.sin(a) + v[1] * Math.cos(a),
    v[2],
  ];
}

/** Barrel outer radius: chamber swell tapering fast, then a long slim tube. */
export function tubeR(x: number, sxs: boolean): number {
  const r0 = sxs ? 13.0 : 13.4;
  if (x <= 75) return r0;
  if (x <= 340) {
    const t = (x - 75) / 265;
    return r0 + (10.5 - r0) * (1 - (1 - t) ** 2);
  }
  return 10.5 - 0.25 * Math.min(1, (x - 340) / 400);
}

/* ------------------------------------------------------------------ */
/* lofting                                                             */
/* ------------------------------------------------------------------ */

type Ring = THREE.Vector3[];

/**
 * Closed solid through rings stacked along +X. Each ring is counter-clockwise
 * in (z, y) and every ring has the same point count; a ring may be non-planar
 * (the forend's rear face follows an arc about the hinge pin).
 */
function skin(rings: Ring[]): THREE.BufferGeometry {
  const pos: number[] = [];
  const push = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3) => {
    pos.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
  };
  const n = rings[0].length;
  for (let i = 0; i + 1 < rings.length; i++) {
    const A = rings[i];
    const B = rings[i + 1];
    for (let j = 0; j < n; j++) {
      const k = (j + 1) % n;
      push(A[j], B[j], A[k]);
      push(B[j], B[k], A[k]);
    }
  }
  const cap = (r: Ring, sign: number) => {
    const tris = THREE.ShapeUtils.triangulateShape(
      r.map((p) => new THREE.Vector2(p.z, p.y)),
      []
    );
    for (const [a, b, c] of tris) {
      const A = r[a];
      const B = r[b];
      const C = r[c];
      const nx = (B.y - A.y) * (C.z - A.z) - (B.z - A.z) * (C.y - A.y);
      if (nx * sign >= 0) push(A, B, C);
      else push(A, C, B);
    }
  };
  cap(rings[0], -1);
  cap(rings[rings.length - 1], 1);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return norm(g);
}

/** Reverse every ring if they run clockwise in (z, y). */
function ccw(rings: Ring[]): Ring[] {
  const r = rings[Math.floor(rings.length / 2)];
  let a = 0;
  for (let i = 0; i < r.length; i++) {
    const p = r[i];
    const q = r[(i + 1) % r.length];
    a += p.z * q.y - q.z * p.y;
  }
  return a >= 0 ? rings : rings.map((x) => [...x].reverse());
}

interface Station {
  x: number;
  top: number;
  bot: number;
  w: number;
  n: number;
  zc?: number;
}

function superRing(s: Station, seg = 40): Ring {
  const yc = (s.top + s.bot) / 2;
  const h = (s.top - s.bot) / 2;
  const e = 2 / s.n;
  const out: Ring = [];
  for (let j = 0; j < seg; j++) {
    const a = (j / seg) * Math.PI * 2;
    const c = Math.cos(a);
    const sn = Math.sin(a);
    out.push(
      new THREE.Vector3(
        s.x,
        yc + h * Math.sign(sn) * Math.abs(sn) ** e,
        (s.zc ?? 0) + s.w * Math.sign(c) * Math.abs(c) ** e
      )
    );
  }
  return out;
}

const loft = (st: Station[], seg = 40) =>
  skin(ccw([...st].sort((a, b) => a.x - b.x).map((s) => superRing(s, seg))));

const grow = (s: Station, d: number): Station => ({
  ...s,
  top: s.top + d,
  bot: s.bot - d,
  w: s.w + d,
});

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
function lookup(curve: Pt[]): (x: number) => number {
  const c = [...curve].sort((a, b) => a[0] - b[0]);
  return (x: number) => {
    if (x <= c[0][0]) return c[0][1];
    for (let i = 0; i + 1 < c.length; i++) {
      const [x0, v0] = c[i];
      const [x1, v1] = c[i + 1];
      if (x <= x1) return v0 + ((v1 - v0) * (x - x0)) / (x1 - x0 || 1);
    }
    return c[c.length - 1][1];
  };
}
const curve = (pts: Pt[], passes = 3) => lookup(smooth(pts, passes));

function ellipse(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  n = 36
): THREE.Shape {
  const pts: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    pts.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
  }
  return poly(pts);
}

/** Add f(x) to every vertex's y: tilts a straight extrusion onto a sloping line. */
function shearY(geo: THREE.BufferGeometry, f: (x: number) => number) {
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + f(p.getX(i)));
  p.needsUpdate = true;
  return geo;
}
/** Scale z by f(x): tapers an extrusion in plan without re-modelling it. */
function taperZ(geo: THREE.BufferGeometry, f: (x: number) => number) {
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) * f(p.getX(i)));
  p.needsUpdate = true;
  return geo;
}

/* ------------------------------------------------------------------ */
/* receiver and action                                                 */
/* ------------------------------------------------------------------ */

const asinD = (v: number) =>
  (Math.asin(Math.max(-1, Math.min(1, v))) * 180) / Math.PI;

/** The receiver's top tang slope, shared by the tang, safety and stock. */
function tangFrame(d: Dims): THREE.Matrix4 {
  const s = Math.atan(14 / 48);
  return new THREE.Matrix4()
    .makeTranslation(REAR_X, d.rearTop - 0.8, 0)
    .multiply(new THREE.Matrix4().makeRotationZ(s))
    .multiply(new THREE.Matrix4().makeTranslation(-REAR_X, 0, 0));
}

export function receiver(layout: Layout): PartGeo {
  const d = DIMS[layout];
  const [px, py] = d.pin;
  const k = new Kit();
  let side: THREE.Shape;
  if (!d.sxs) {
    const a0 = asinD((d.recBot - py) / d.noseR);
    side = poly(
      [
        [-76, d.recBot, 3],
        ...arc(px, py, d.noseR, a0, 68, 14).map(
          ([x, y]) => [x, y, 0] as [number, number, number]
        ),
        [63, 31, 8],
        [52, d.recTop, 6],
        [-62, d.recTop, 8],
        [-78, 31, 6],
        [-84, 8, 16],
        [-80, -16, 8],
      ],
      2
    );
  } else {
    const a0 = asinD((d.recBot - py) / d.noseR);
    const a1 = asinD((-14.2 - py) / d.noseR);
    side = poly(
      [
        [REAR_X, d.recBot, 2],
        ...arc(px, py, d.noseR, a0, a1, 12).map(
          ([x, y]) => [x, y, 0] as [number, number, number]
        ),
        [0, -14.2, 0],
        [0, 12, 1.2],
        [-62, d.recTop, 7],
        [-78, 4, 5],
        [-82, -10, 10],
        [-78, -24, 6],
      ],
      2
    );
  }
  const taper = (x: number) => {
    const x0 = d.sxs ? -14 : -30;
    if (x >= x0) return 1;
    const t = Math.min(1, (x0 - x) / (x0 - REAR_X));
    return 1 + (d.rearHalf / d.half - 1) * t;
  };
  let body = extrudeXY(side, -d.half, d.half, 3.6, 3);
  taperZ(body, taper);
  if (!d.sxs) {
    // Open top between the walls for the monobloc; ahead of the pin the floor
    // drops away except for the knuckle the barrels' hook wraps round.
    const ch = 15.6;
    const yFloor = -17;
    const dx = Math.sqrt(d.knuckle ** 2 - (yFloor - py) ** 2);
    const cutter = poly([
      [0, 70],
      [0, yFloor],
      ...arc(
        px,
        py,
        d.knuckle,
        180 - asinD((yFloor - py) / d.knuckle),
        -90,
        16
      ).map(([x, y], i) =>
        i === 0 ? ([px - dx, yFloor] as Pt) : ([x, y] as Pt)
      ),
      [px, -45],
      [120, -45],
      [120, 70],
    ]);
    body = cut(body, extrudeXY(cutter, -ch, ch));
  } else {
    // slot in the bar for the barrels' lump
    body = cut(body, box(4, 66, -45, -14, -7.2, 7.2));
  }
  k.add("receiver", body);

  // top tang over the wrist, inletted flush into the stock
  const tang = extrudeXZ(
    poly(
      [
        [-60, -7.5],
        [-108, -6.2],
        [-120, -3.6, 3],
        [-123, 0, 3],
        [-120, 3.6, 3],
        [-108, 6.2],
        [-60, 7.5],
      ],
      1
    ),
    0,
    2.6,
    0.8,
    2
  );
  tang.applyMatrix4(tangFrame(d));
  k.add("receiver", tang);
  const screw = cylY(2.6, 2.2, 3.1, -114, 0, 14);
  screw.applyMatrix4(tangFrame(d));
  k.add("steel", screw);

  // Fences: the receiver swells around the breech face where the barrels
  // close, then eases back into the body.
  if (!d.sxs) {
    const f = (x: number, g: number): Station => ({
      x,
      top: d.recTop + g,
      bot: d.recTop - 9,
      w: d.half + g,
      n: 5,
    });
    k.add(
      "receiver",
      loft([f(-15, -1.2), f(-10, 0.6), f(-3, 1.1), f(-0.7, 0.9), f(0, 0.2)], 36)
    );
  } else {
    for (const [, bz] of d.bores) {
      k.add(
        "receiver",
        latheX(
          [
            [-20, 0],
            [-20, 7],
            [-13, 12.6],
            [-5, 15.1],
            [-1.2, 15],
            [0, 14.3],
            [0, 0],
          ],
          0,
          bz,
          36
        )
      );
    }
  }

  // Engraving suggested only by panel steps: a raised side panel whose
  // recessed border groove and oval cartouche catch a line of shadow.
  const bx0 = -66;
  const bx1 = d.sxs ? -20 : 44;
  const by0 = d.recBot + 6;
  const by1 = d.sxs ? 6 : d.recTop - 10;
  const mx = (bx0 + bx1) / 2 + (d.sxs ? 0 : 8);
  const my = (by0 + by1) / 2;
  const rx = d.sxs ? 11 : 17;
  const ry = d.sxs ? 7 : 10;
  const frame = withHoles(
    rect(bx0, bx1, by0, by1, 7),
    rect(bx0 + 0.8, bx1 - 0.8, by0 + 0.8, by1 - 0.8, 6.2)
  );
  const field = withHoles(
    rect(bx0 + 1.6, bx1 - 1.6, by0 + 1.6, by1 - 1.6, 5.4),
    ellipse(mx, my, rx + 0.8, ry + 0.8)
  );
  const island = ellipse(mx, my, rx, ry);
  for (const sgn of [1, -1]) {
    const z0 = sgn * (d.half - 0.4);
    const z1 = sgn * (d.half + 0.35);
    for (const sh of [frame, field, island]) {
      const g = extrudeXY(sh, Math.min(z0, z1), Math.max(z0, z1), 0.22, 1);
      // scroll engraving on the panel inside the border; the oval stays polished
      k.add(sh === field ? "receiverEngr" : "receiver", taperZ(g, taper));
    }
  }
  return k.build();
}

export function hingePin(layout: Layout): PartGeo {
  const d = DIMS[layout];
  const [px, py] = d.pin;
  const w = d.half + 0.5;
  return new Kit()
    .add(
      "receiver",
      cylZ(5, -w, w, px, py, 28),
      cylZ(5.6, w - 0.4, w + 0.2, px, py, 28),
      cylZ(5.6, -w - 0.2, -w + 0.4, px, py, 28)
    )
    .add("steel", cylZ(1.4, w, w + 0.35, px, py, 10))
    .build();
}

export function topLever(layout: Layout, open: boolean): PartGeo {
  const d = DIMS[layout];
  const sx = d.sxs ? -28 : -22;
  const y0 = d.recTop;
  const k = new Kit();
  const plan = poly(
    [
      [sx + 9, -4, 5],
      [sx + 7, 7, 6],
      [sx - 16, 8.5, 12],
      [-66, 15, 5],
      [-77, 14.5, 4],
      [-80, 7, 4],
      [-66, 2, 10],
      [sx - 16, -7.5, 10],
      [sx - 2, -9.5, 6],
    ],
    2
  );
  k.add("receiver", extrudeXZ(plan, y0 + 0.2, y0 + 4.4, 1.3, 2));
  k.add("receiver", cylY(4.6, y0 - 14, y0 + 0.4, sx, 0, 20));
  // chequered thumb piece
  for (let i = 0; i < 5; i++) {
    k.add(
      "steel",
      box(-77 + i * 2.4, -76 + i * 2.4, y0 + 4.2, y0 + 4.9, 6.5, 13.5)
    );
  }
  if (open) {
    k.transform(
      new THREE.Matrix4()
        .makeTranslation(sx, 0, 0)
        .multiply(new THREE.Matrix4().makeRotationY(deg(24)))
        .multiply(new THREE.Matrix4().makeTranslation(-sx, 0, 0))
    );
  }
  return k.build();
}

/** Tang safety with the barrel selector toggle. */
export function safety(layout: Layout): PartGeo {
  const d = DIMS[layout];
  const k = new Kit();
  k.add(
    "steel",
    rbox(-101, -84, 2.2, 5.6, -4.6, 4.6, 1.6, 2),
    rbox(-99.5, -97.5, 5.4, 6.8, -4, 4, 0.6),
    rbox(-96, -94, 5.4, 6.8, -4, 4, 0.6),
    rbox(-92.5, -90.5, 5.4, 6.8, -4, 4, 0.6),
    // slide plate under the tang
    rbox(-104, -80, -1.5, 0.4, -5.5, 5.5, 0.6)
  );
  k.add("gold", rbox(-89, -86, 5.2, 6.2, -1.6, 1.6, 0.5));
  k.transform(tangFrame(d));
  return k.build();
}

export function lockingBolt(layout: Layout, open: boolean): PartGeo {
  const d = DIMS[layout];
  const k = new Kit();
  const lug = (y: number, z: number) =>
    latheX(
      [
        [-3, 0],
        [-3, 3],
        [4, 2.8],
        [6, 2.1],
        [6.2, 0],
      ],
      y,
      z,
      20
    );
  if (!d.sxs) {
    k.add(
      "steelBright",
      rbox(-34, -2, 29, 37.5, -13, 13, 1.5),
      lug(34, 11),
      lug(34, -11)
    );
  } else {
    k.add(
      "steelBright",
      rbox(-34, -2, -12, 12, -4.5, 4.5, 1.5),
      lug(8.5, 0),
      lug(-8.5, 0)
    );
  }
  if (open) k.transform(new THREE.Matrix4().makeTranslation(-5, 0, 0));
  return k.build();
}

/** Firing pin for barrel i, running from the hammer to the primer it strikes. */
export function firingPin(layout: Layout, i: number): PartGeo {
  const d = DIMS[layout];
  const [by, bz] = d.bores[i];
  const rearY = d.sxs ? by : i === 0 ? 7 : 17;
  const len = Math.hypot(22, by - rearY);
  const g = [
    latheX(
      [
        [-len, 0],
        [-len, 2.6],
        [-len + 4, 2.6],
        [-len + 4.4, 1.7],
        [-1.2, 1.5],
        [0.3, 0.9],
        [0.35, 0],
      ],
      0,
      0,
      16
    ),
  ];
  const a = (Math.atan2(by - rearY, 22) * 180) / Math.PI;
  for (const x of g) {
    rotZ(x, a);
    tr(x, 0, by, bz);
  }
  return new Kit().add("steelBright", g).build();
}

const hammerZ = (d: Dims, i: number) =>
  d.sxs ? d.bores[i][1] : i === 0 ? 5 : -5;

export function hammer(layout: Layout, i: number): PartGeo {
  const d = DIMS[layout];
  const P: Pt = [-60, d.recBot + 6];
  const N: Pt = [-23, d.sxs ? 0 : i === 0 ? 7 : 17];
  const z = hammerZ(d, i);
  const shape = withHoles(
    poly(
      [
        [P[0] - 7, P[1] - 4],
        [P[0] + 6, P[1] - 7],
        [N[0] + 1, N[1] - 7],
        [N[0] + 1.5, N[1] + 2.5],
        [N[0] - 6, N[1] + 5],
        [P[0] - 4, P[1] + 9],
      ],
      2.5
    ),
    circle(P[0], P[1], 2.4)
  );
  return new Kit()
    .add("steel", extrudeXY(shape, z - 2.2, z + 2.2, 0.5))
    .add("steelBright", cylX(1.2, N[0] - 1, N[0] + 1.6, N[1] - 1, z, 10))
    .build();
}

export function hammerSprings(layout: Layout): PartGeo {
  const d = DIMS[layout];
  const k = new Kit();
  for (const i of [0, 1]) {
    const z = hammerZ(d, i);
    const y = d.recBot + 3.2;
    k.add("steelBright", helixX(2.6, 0.55, -73, -52, 8, y, z));
    k.add(
      "steel",
      cylX(1.1, -75, -50, y, z, 10),
      cylX(3.2, -76, -74, y, z, 14)
    );
  }
  return k.build();
}

export function cockingRod(layout: Layout, i: number): PartGeo {
  const d = DIMS[layout];
  const z = d.sxs ? (i === 0 ? 16 : -16) : i === 0 ? 7 : -7;
  const x1 = d.sxs ? 57 : 63;
  return new Kit()
    .add(
      "steelBright",
      cylX(2, -48, x1, -22, z, 14),
      rbox(-54, -46, -23.5, -16, z - 2, z + 2, 1),
      latheX(
        [
          [x1, 0],
          [x1, 2],
          [x1 + 2, 1.4],
          [x1 + 2.4, 0],
        ],
        -22,
        z,
        14
      )
    )
    .build();
}

export function triggerPlate(layout: Layout): PartGeo {
  const d = DIMS[layout];
  const hw = d.rearHalf - 1;
  return new Kit()
    .add(
      "receiver",
      rbox(REAR_X + 0.2, 6, d.plateBot, d.recBot + 1, -hw, hw, 1.8, 2)
    )
    .add(
      "steel",
      cylY(2.4, d.plateBot - 0.35, d.plateBot + 0.2, -66, 0, 14),
      cylY(2.4, d.plateBot - 0.35, d.plateBot + 0.2, 0, 0, 14)
    )
    .build();
}

export type TriggerStyle = "sst" | "adj" | "double";

export function trigger(
  layout: Layout,
  style: TriggerStyle,
  blade: "gold" | "steel"
): PartGeo {
  const pb = DIMS[layout].plateBot;
  const k = new Kit();
  const bladeAt = (dx: number, drop: number, half: number, mat: MatKey) =>
    k.add(
      mat,
      extrudeXY(
        poly(
          [
            [-38 + dx, pb + 1],
            [-41.5 + dx, pb - 8, 6],
            [-42.5 + dx, pb - drop + 4, 5],
            [-46.5 + dx, pb - drop, 2],
            [-49.8 + dx, pb - drop + 2, 2],
            [-48 + dx, pb - 9, 6],
            [-46 + dx, pb + 1],
          ],
          1
        ),
        -half,
        half,
        0.9,
        2
      )
    );
  if (style === "sst") {
    bladeAt(0, 27, 2.6, "blued");
  } else if (style === "adj") {
    // slotted carrier: the blade slides fore and aft for length of pull
    k.add("steel", rbox(-56, -34, pb - 7, pb + 1, -3.4, 3.4, 1.2));
    k.add("steelBright", cylZ(1.8, -3.9, 3.9, -45, pb - 3.5, 12));
    k.add(
      blade === "gold" ? "gold" : "steelBright",
      extrudeXY(
        poly(
          [
            [-40, pb - 6],
            [-42.5, pb - 12, 6],
            [-43, pb - 25, 6],
            [-47.5, pb - 30, 2],
            [-52, pb - 28, 2],
            [-50, pb - 12, 6],
            [-48, pb - 6],
          ],
          1
        ),
        -4.8,
        4.8,
        1.4,
        3
      )
    );
  } else {
    bladeAt(9, 25, 2.3, "blued");
    bladeAt(-13, 22, 2.3, "blued");
  }
  // trigger pin head
  k.add("steel", cylZ(1.4, -3.6, 3.6, -43, pb + 3, 10));
  return k.build();
}

export function triggerGuard(layout: Layout, stockStyle: StockStyle): PartGeo {
  const d = DIMS[layout];
  const pb = d.plateBot;
  const sb = stockProf(layout, stockStyle).bot;
  const shape = withHoles(
    poly(
      [
        [-1, pb + 0.8, 0],
        [-3, pb - 10, 4],
        [-14, pb - 34, 14],
        [-40, pb - 39, 16],
        [-64, pb - 35, 14],
        [-83, pb - 22, 9],
        [-93, sb(-93) - 2.6, 6],
        [-112, sb(-112) - 2.6, 3],
        [-128, sb(-128) - 2, 3],
        [-131, sb(-131) + 0.8, 1.5],
        [-112, sb(-112) + 0.8, 0],
        [-90, pb + 0.8, 0],
      ],
      1
    ),
    poly(
      [
        [-9, pb - 1.5],
        [-12, pb - 11],
        [-21, pb - 29],
        [-40, pb - 33],
        [-61, pb - 30],
        [-75, pb - 19],
        [-80, pb - 6],
        [-80, pb - 1.5],
      ],
      4
    )
  );
  return new Kit()
    .add("receiver", extrudeXY(shape, -3.6, 3.6, 2.4, 3))
    .add("steel", cylY(2, sb(-120) - 3, sb(-120) - 2, -120, 0, 12))
    .build();
}

/* ------------------------------------------------------------------ */
/* barrels                                                             */
/* ------------------------------------------------------------------ */

/** Monobloc cross-section (z, y) with the ejector channels in its sides. */
function monoOutline(d: Dims): THREE.Shape {
  if (!d.sxs) {
    return poly([
      [-15.5, -15.5, 6],
      [15.5, -15.5, 6],
      [15.5, -3.5, 0],
      [12.5, -3.5, 0],
      [12.5, 3.5, 0],
      [15.5, 3.5, 0],
      [15.5, 39.5, 5],
      [-15.5, 39.5, 5],
      [-15.5, 27.5, 0],
      [-12.5, 27.5, 0],
      [-12.5, 20.5, 0],
      [-15.5, 20.5, 0],
    ]);
  }
  const R = 13.4;
  const an = asinD(3.5 / R);
  const pts: Pt[] = [
    ...arc(12, 0, R, -90, -an, 8),
    [23.8, -3.5],
    [23.8, 3.5],
    ...arc(12, 0, R, an, 90, 8),
    ...arc(-12, 0, R, 90, 180 - an, 8),
    [-23.8, 3.5],
    [-23.8, -3.5],
    ...arc(-12, 0, R, 180 + an, 270, 8),
  ];
  return poly(pts);
}

function monobloc(d: Dims): THREE.BufferGeometry[] {
  const holes = (r: number) => d.bores.map(([y, z]) => circle(z, y, r));
  const lugs = d.sxs
    ? [circle(0, 8.5, 3), circle(0, -8.5, 3)]
    : [circle(11, 34, 3), circle(-11, 34, 3)];
  return [
    extrudeZY(withHoles(monoOutline(d), ...holes(RIM_R), ...lugs), 0, 3),
    extrudeZY(withHoles(monoOutline(d), ...holes(CHAMBER_R), ...lugs), 3, 8),
    extrudeZY(
      withHoles(monoOutline(d), ...holes(CHAMBER_R)),
      8,
      MONO_X1,
      1.2,
      2
    ),
  ];
}

function tube(d: Dims, by: number, bz: number, x0: number, x1: number) {
  const xs = [x0, 75, 100, 130, 170, 220, 280, 340, 420, x1].filter(
    (x, i, a) => x >= x0 && x <= x1 && (i === 0 || x > a[i - 1])
  );
  const pts: Pt[] = [[x0, BORE_R]];
  for (const x of xs.slice(0, -1)) pts.push([x, tubeR(x, d.sxs)]);
  // crowned muzzle: a small outside chamfer and a radiused lip into the bore
  const rm = tubeR(x1, d.sxs);
  pts.push(
    [x1 - 1.4, rm],
    [x1 - 0.3, rm - 0.45],
    [x1, rm - 1.1],
    [x1, BORE_R + 0.9],
    [x1 - 0.5, BORE_R + 0.25],
    [x1 - 1.4, BORE_R],
    [x0, BORE_R]
  );
  return latheX(pts, by, bz, 44);
}

/**
 * Port openings as dark inlays set into the surface at the given clock angles.
 * Boolean-cut ports cost several times the triangles of the whole barrel for
 * a feature a few millimetres long, and read no differently at this scale.
 */
function ports(
  xs: number[],
  r: number,
  by: number,
  bz: number,
  angles: number[],
  len: number,
  w: number
): THREE.BufferGeometry[] {
  const out: THREE.BufferGeometry[] = [];
  for (const a of angles) {
    for (const cx of xs) {
      const g = extrudeXZ(slot(cx, 0, len, w), r - 0.6, r + 0.12);
      rotX(g, a);
      tr(g, 0, by, bz);
      out.push(g);
    }
  }
  return out;
}

export function barrels(
  layout: Layout,
  len: number,
  sport: boolean,
  ported: boolean
): PartGeo {
  const d = DIMS[layout];
  const M = muzzleX(len);
  const [px, py] = d.pin;
  const k = new Kit();

  // monobloc and lump, relieved concentric with the pin so they clear the
  // knuckle as the barrels swing open
  const lump = d.sxs
    ? box(6, 44, -22, -12, -6.8, 6.8)
    : box(6, 49, -16.6, -13, -9, 9);
  const hook = cylZ(d.knuckle + 0.3, -30, 30, px, py, 40);
  const [m0, m1, m2] = monobloc(d);
  k.add("metal", m0, m1, cut(m2, hook), lump);

  // tubes, with the hairline where each is brazed into the monobloc
  d.bores.forEach(([by, bz], i) => {
    const rj = tubeR(MONO_X1, d.sxs);
    k.add(
      "black",
      tubeX(rj + 0.07, rj - 0.6, MONO_X1 + 0.6, MONO_X1 + 1.1, by, bz, 44)
    );
    if (!ported) {
      k.add("metal", tube(d, by, bz, TUBE_X0, M));
      return;
    }
    k.add("metal", tube(d, by, bz, TUBE_X0, M));
    const angles = d.sxs ? [-30, 30] : i === 1 ? [-40, 40] : [-104, 104];
    const xs = [0, 1, 2, 3].map((n) => M - 104 + n * 15);
    k.add("black", ports(xs, tubeR(M - 80, d.sxs), by, bz, angles, 11, 3.4));
  });

  if (!d.sxs) {
    // side ribs joining the tubes: solid on field sets, ventilated on sporting
    const segs: [number, number][] = [];
    if (sport) {
      for (let x = MONO_X1; x < M - 20; x += 46)
        segs.push([x, Math.min(x + 30, M - 2)]);
    } else segs.push([MONO_X1, M - 2]);
    for (const [a, b] of segs) {
      k.add(
        "metal",
        rbox(a, b, 7.6, 16.4, 5, 6.2, 0.5),
        rbox(a, b, 7.6, 16.4, -6.2, -5, 0.5)
      );
    }
  } else {
    // bottom rib between the tubes
    k.add("metal", sxsRib(M, false));
  }
  return k.build();
}

/** SxS rib between the tubes: concave on top, a plain fillet underneath. */
function sxsRib(M: number, top: boolean): THREE.BufferGeometry {
  const hw = top ? 4.6 : 3.6;
  const xs: number[] = [];
  for (let x = 2; x < M - 1.2; x += 20) xs.push(x);
  xs.push(M - 1.2);
  const rings = xs.map((x) => {
    const r = tubeR(x, true);
    const side = Math.sqrt(Math.max(r * r - (12 - hw) ** 2, 1));
    const t = ribTopSxs(x);
    const pts: Pt[] = top
      ? [
          [-hw, 1],
          [hw, 1],
          [hw, t + 0.6],
          [2.2, t + 0.2],
          [0, t],
          [-2.2, t + 0.2],
          [-hw, t + 0.6],
        ]
      : [
          [-hw, -side - 1.2],
          [0, -side - 1.6],
          [hw, -side - 1.2],
          [hw, -1],
          [0, -1],
          [-hw, -1],
        ];
    return pts.map(([z, y]) => new THREE.Vector3(x, y, z));
  });
  return skin(ccw(rings));
}

/** Centre-line height of the SxS rib (the bottom of its concave dish). */
function ribTopSxs(x: number): number {
  const r = tubeR(x, true);
  const bump = 2 * Math.max(0, Math.min(1, 1 - (x - 40) / 70));
  return Math.sqrt(r * r - 7.4 * 7.4) + 1.6 + bump;
}

/** Sighting plane height at x: top of the O/U rib, or the SxS rib's dish. */
export function ribTop(
  layout: Layout,
  sport: boolean,
  len: number,
  x: number
): number {
  if (layout === "sxs") return ribTopSxs(x);
  const M = muzzleX(len);
  const t0 = sport ? 45.2 : 42.6;
  const t1 = sport ? 40.4 : 37.9;
  return t0 + ((t1 - t0) * x) / M;
}
export const ribHalf = (layout: Layout, sport: boolean) =>
  layout === "sxs" ? 4.6 : sport ? 5.5 : 4;

export function rib(layout: Layout, len: number, sport: boolean): PartGeo {
  const M = muzzleX(len);
  const k = new Kit();
  if (layout === "sxs") {
    k.add("metal", sxsRib(M, true));
    return k.build();
  }
  const hw = ribHalf(layout, sport);
  const top = (x: number) => ribTop(layout, sport, len, x);
  // solid over the monobloc
  k.add(
    "metal",
    shearY(rbox(2, MONO_X1, 36, 41, -hw, hw, 0.6), (x) => top(x) - 41)
  );
  // the sighting plane on its posts
  k.add("metal", shearY(rbox(MONO_X1 - 1, M - 1, -2.2, 0, -hw, hw, 0.7), top));
  const pitch = sport ? 30 : 40;
  const pw = sport ? 4 : 2.8;
  for (let x = MONO_X1 + 20; x < M - 15; x += pitch) {
    const tt = 24 + tubeR(x, false) - 0.8;
    k.add("metal", rbox(x - 3, x + 3, tt, top(x) - 1.6, -pw, pw, 1, 2));
  }
  k.add(
    "metal",
    box(M - 14, M - 1.5, 24 + tubeR(M, false) - 0.8, top(M) - 2, -pw, pw)
  );
  return k.build();
}

/** Ejector for barrel i, sliding in the monobloc channel; `raised` when open. */
export function ejector(layout: Layout, i: number, raised: boolean): PartGeo {
  const d = DIMS[layout];
  const [by, bz] = d.bores[i];
  const k = new Kit();
  if (!d.sxs) {
    const s = i === 0 ? 1 : -1;
    const z0 = 12.65;
    const z1 = 15.45;
    const lo = (a: number, b: number) =>
      (s > 0 ? [a, b] : [-b, -a]) as [number, number];
    const [za, zb] = lo(z0, z1);
    const [ta, tb] = lo(11.25, z0 + 0.4);
    k.add(
      "steelBright",
      box(0.3, 52, by - 3.2, by + 3.2, za, zb),
      box(0.05, 2.8, by - 3.2, by + 3.2, ta, tb)
    );
  } else {
    const s = Math.sign(bz);
    const lo = (a: number, b: number) =>
      (s > 0 ? [a, b] : [-b, -a]) as [number, number];
    const [za, zb] = lo(23.95, 25.1);
    const [ta, tb] = lo(23.25, 24.2);
    // only the short head shows on a side-by-side: the rod runs on inside the lumps
    k.add(
      "steelBright",
      box(0.3, 14, by - 3.2, by + 3.2, za, zb),
      box(0.05, 2.8, by - 3.2, by + 3.2, ta, tb)
    );
  }
  if (raised) k.transform(new THREE.Matrix4().makeTranslation(-EJECT, 0, 0));
  return k.build();
}

export type ChokeStyle = "flush" | "briley" | "carlson" | "ported";

/** Extension of each choke style beyond the muzzle. */
export const CHOKE_EXT: Record<ChokeStyle, number> = {
  flush: 0,
  briley: 22,
  carlson: 15,
  ported: 38,
};

export function choke(
  layout: Layout,
  len: number,
  i: number,
  style: ChokeStyle
): PartGeo {
  const d = DIMS[layout];
  const [by, bz] = d.bores[i];
  const M = muzzleX(len);
  const E = CHOKE_EXT[style];
  const rIn = 8.5;
  const k = new Kit();
  // the threaded body inside the bore
  k.add("steel", tubeX(BORE_R, rIn, M - 62, M + 0.4, by, bz, 32));
  if (style === "flush") {
    // notches for the choke key at the muzzle face
    for (const a of [0, 180]) {
      const g = box(M - 0.2, M + 0.6, -0.9, 0.9, rIn + 0.1, BORE_R - 0.2);
      rotX(g, a + 90);
      tr(g, 0, by, bz);
      k.add("black", g);
    }
    return k.build();
  }
  const R = tubeR(M, d.sxs) + 0.25;
  const body = style === "carlson" ? "black" : "steel";
  const band: MatKey =
    style === "ported"
      ? "gold"
      : style === "carlson"
        ? "aluminum"
        : i === 0
          ? "redAnodized"
          : "gold";
  const ext = latheX(
    [
      [M, rIn],
      [M, R - 0.3],
      [M + 0.6, R],
      [M + E - 1, R],
      [M + E, R - 1],
      [M + E, rIn],
      [M, rIn],
    ],
    by,
    bz,
    40
  );
  k.add(body, ext);
  if (style === "ported") {
    k.add(
      "black",
      ports([M + 7, M + 16], R, by, bz, [30, 90, 150, 210, 270, 330], 6.5, 2.6)
    );
  }
  // knurled grip band: a ring of ridges
  const b0 = style === "ported" ? M + E - 14 : M + E - 12;
  const ridges: Pt[] = [[b0, R - 0.2]];
  for (let j = 0; j < 8; j++) {
    ridges.push(
      [b0 + j * 1.25 + 0.3, R + 0.55],
      [b0 + j * 1.25 + 0.95, R + 0.15]
    );
  }
  ridges.push([b0 + 10.2, R - 0.2]);
  k.add(
    band,
    latheX([...ridges, [b0 + 10.2, R - 1.5], [b0, R - 1.5]], by, bz, 36)
  );
  return k.build();
}

/* ------------------------------------------------------------------ */
/* sights                                                              */
/* ------------------------------------------------------------------ */

export type FrontSight = "brass" | "red" | "green" | "white";

export const frontSightX = (len: number) => muzzleX(len) - 9;
export const midBeadX = (len: number) => muzzleX(len) * 0.52;

export function frontSight(
  layout: Layout,
  len: number,
  sport: boolean,
  kind: FrontSight
): PartGeo {
  const x = frontSightX(len);
  const y = ribTop(layout, sport, len, x);
  const k = new Kit();
  if (kind === "brass" || kind === "white") {
    k.add("steel", cylY(0.9, y - 1, y + 0.6, x, 0, 10));
    k.add(
      kind === "brass" ? "brass" : "white",
      sphere(kind === "brass" ? 1.9 : 2.1, x, y + 1.8, 0, 18)
    );
  } else if (kind === "red") {
    // round fibre-optic bead: the pipe faces the shooter
    k.add(
      "black",
      latheX(
        [
          [x - 4.2, 0],
          [x - 4.2, 2.6],
          [x + 1.6, 3.1],
          [x + 3.6, 1.6],
          [x + 3.8, 0],
        ],
        y + 3,
        0,
        20
      ),
      cylY(1.1, y - 1, y + 0.6, x, 0, 10)
    );
    k.add("red", cylX(1.45, x - 4.8, x + 3.2, y + 3, 0, 14));
  } else {
    // rib-clamped housing with a long green pipe along its top
    k.add(
      "black",
      rbox(x - 16, x + 3, y - 0.2, y + 3.2, -3.2, 3.2, 1),
      rbox(
        x - 16,
        x + 3,
        y - 2.4,
        y + 0.4,
        -ribHalf(layout, sport) - 0.9,
        -ribHalf(layout, sport) + 0.1,
        0.4
      ),
      rbox(
        x - 16,
        x + 3,
        y - 2.4,
        y + 0.4,
        ribHalf(layout, sport) - 0.1,
        ribHalf(layout, sport) + 0.9,
        0.4
      ),
      box(x - 13, x + 1, y + 3.2, y + 4.6, -2.4, -1.3),
      box(x - 13, x + 1, y + 3.2, y + 4.6, 1.3, 2.4)
    );
    k.add("green", cylX(1.25, x - 13.5, x + 1.5, y + 4.4, 0, 14));
  }
  return k.build();
}

export function midBead(layout: Layout, len: number, sport: boolean): PartGeo {
  const x = midBeadX(len);
  const y = ribTop(layout, sport, len, x);
  return new Kit()
    .add(
      "steelBright",
      sphere(1.3, x, y + 1.1, 0, 14),
      cylY(0.7, y - 0.6, y + 0.4, x, 0, 8)
    )
    .build();
}

/* ------------------------------------------------------------------ */
/* shells                                                              */
/* ------------------------------------------------------------------ */

function shellPieces() {
  const L = SHELL_LEN;
  return {
    hull: latheX(
      [
        [12.5, 0],
        [12.5, 10.25],
        [L - 3, 10.25],
        [L - 0.6, 9.5],
        [L, 6.5],
        [L - 1.4, 0],
      ],
      0,
      0,
      28
    ),
    brass: [
      latheX(
        [
          [0, 0],
          [0, 11.05],
          [1.4, 11.05],
          [1.8, 10.5],
          [13, 10.5],
          [13, 0],
        ],
        0,
        0,
        28
      ),
      cylX(2.7, -0.25, 0.2, 0, 0, 14),
    ],
  };
}

/** Shell in chamber i, head flush with the breech (or lifted when `raised`). */
export function shell(layout: Layout, i: number, raised: boolean): PartGeo {
  const [by, bz] = DIMS[layout].bores[i];
  const s = shellPieces();
  const dx = raised ? -EJECT : 0;
  return new Kit()
    .add("shellRed", tr(s.hull, dx, by, bz))
    .add(
      "brass",
      s.brass.map((g) => tr(g, dx, by, bz))
    )
    .build();
}

/* ------------------------------------------------------------------ */
/* forend                                                              */
/* ------------------------------------------------------------------ */

export type ForendStyle = "schnabel" | "round" | "beaver" | "splinter";

interface FeStation {
  x: number;
  w: number;
  yb: number;
}

const FOREND_TABLE: Record<
  Layout,
  Partial<Record<ForendStyle, FeStation[]>>
> = {
  ou: {
    schnabel: [
      { x: 92, w: 19, yb: -29 },
      { x: 130, w: 20.4, yb: -32.5 },
      { x: 220, w: 20, yb: -32 },
      { x: 282, w: 18.2, yb: -28 },
      { x: 294, w: 18, yb: -30.5 },
      { x: 300, w: 17.6, yb: -33.5 },
      { x: 304, w: 16.8, yb: -33.5 },
      { x: 306, w: 15.8, yb: -31 },
    ],
    round: [
      { x: 92, w: 19, yb: -29 },
      { x: 130, w: 20.4, yb: -32.5 },
      { x: 220, w: 20, yb: -32 },
      { x: 272, w: 18.8, yb: -28.6 },
      { x: 290, w: 17.6, yb: -25 },
      { x: 300, w: 16.2, yb: -19 },
      { x: 304, w: 15.2, yb: -12 },
    ],
    beaver: [
      { x: 92, w: 22, yb: -30 },
      { x: 125, w: 25.5, yb: -33.5 },
      { x: 240, w: 25.5, yb: -33.5 },
      { x: 292, w: 24.5, yb: -31.5 },
      { x: 310, w: 22.5, yb: -26 },
      { x: 318, w: 20, yb: -18 },
      { x: 321, w: 18, yb: -10 },
    ],
  },
  sxs: {
    splinter: [
      { x: 70, w: 16, yb: -24.5 },
      { x: 110, w: 16.8, yb: -25.5 },
      { x: 200, w: 16.2, yb: -24.5 },
      { x: 240, w: 14.5, yb: -22.5 },
      { x: 252, w: 12.5, yb: -20 },
      { x: 256, w: 10.5, yb: -17 },
    ],
    round: [
      { x: 70, w: 22, yb: -28 },
      { x: 110, w: 24.5, yb: -30.5 },
      { x: 220, w: 24, yb: -30 },
      { x: 262, w: 22.5, yb: -28 },
      { x: 278, w: 20, yb: -23 },
      { x: 284, w: 18, yb: -16 },
    ],
  },
};

export function forendEnd(layout: Layout, style: ForendStyle): number {
  const t = FOREND_TABLE[layout][style] ?? FOREND_TABLE[layout].round ?? [];
  return t[t.length - 1].x;
}
export function forendBottom(
  layout: Layout,
  style: ForendStyle,
  x: number
): number {
  const t = FOREND_TABLE[layout][style] ?? FOREND_TABLE[layout].round ?? [];
  return lookup(t.map((s) => [s.x, s.yb] as Pt))(x);
}

/** Lower envelope of the barrels at z: where the forend's channel runs. */
function channelY(d: Dims, x: number, z: number): number {
  const r = tubeR(x, d.sxs) + 0.35;
  if (!d.sxs) return -Math.sqrt(Math.max(r * r - z * z, 0));
  let y = 0;
  for (const [, bz] of d.bores) {
    const dz = z - bz;
    if (Math.abs(dz) < r) y = Math.min(y, -Math.sqrt(r * r - dz * dz));
  }
  return y;
}

/** Cross-section of a forend station: its channel and its outer superellipse. */
function forendShape(d: Dims, s: FeStation, style: ForendStyle) {
  const NI = 20;
  const r = tubeR(s.x, d.sxs) + 0.35;
  const n = style === "beaver" ? 3.2 : style === "splinter" ? 2.6 : 2.3;
  // inner channel
  const inner: Pt[] = [];
  let zr: number;
  let yt: number;
  if (!d.sxs) {
    yt = style === "beaver" ? 8 : 5;
    zr = Math.sqrt(r * r - yt * yt);
    const t0 = asinD(yt / r);
    for (let i = 0; i < NI; i++) {
      const a = deg(t0 + ((-180 - 2 * t0) * i) / (NI - 1));
      inner.push([r * Math.cos(a), r * Math.sin(a)]);
    }
  } else {
    zr = Math.min(style === "splinter" ? 14.5 : 21, s.w - 1.6, 12 + r - 0.8);
    yt = channelY(d, s.x, zr);
    for (let i = 0; i < NI; i++) {
      const z = zr - (2 * zr * i) / (NI - 1);
      inner.push([z, channelY(d, s.x, z)]);
    }
  }
  const lip = d.sxs ? 1.2 : style === "beaver" ? 3.4 : 2.8;
  const wt = Math.min(zr + lip, s.w - 0.2);
  const e = 2 / n;
  const al = Math.acos(Math.min(1, (wt / s.w) ** (1 / e)));
  const sa = Math.sin(al) ** e;
  const h = (yt - s.yb) / (1 + sa);
  const yc = yt - h * sa;
  const at = (a: number) => {
    const c = Math.cos(a);
    const sn = Math.sin(a);
    return new THREE.Vector3(
      s.x,
      yc + h * Math.sign(sn) * Math.abs(sn) ** e,
      s.w * Math.sign(c) * Math.abs(c) ** e
    );
  };
  return { inner, al, e, h, yc, at };
}

function forendRing(
  d: Dims,
  s: FeStation,
  style: ForendStyle,
  rear: boolean
): Ring {
  const NO = 28;
  const { inner, al, e, h, yc } = forendShape(d, s, style);
  const outer: Pt[] = [];
  for (let i = 0; i < NO; i++) {
    const a = Math.PI - al + ((Math.PI + 2 * al) * i) / (NO - 1);
    const c = Math.cos(a);
    const sn = Math.sin(a);
    outer.push([
      s.w * Math.sign(c) * Math.abs(c) ** e,
      yc + h * Math.sign(sn) * Math.abs(sn) ** e,
    ]);
  }
  const [px, py] = d.pin;
  const R = d.forendR;
  return [...outer, ...inner].map(([z, y]) => {
    let x = s.x;
    // the SxS wood stops square just ahead of the bar knuckle; the O/U wood is
    // cut concentric with the pin to clear the receiver's rounded nose
    if (rear && d.sxs) x = MONO_X1;
    else if (rear) {
      const dy = y - py;
      x = px + Math.sqrt(Math.max(R * R - dy * dy, 0));
    }
    return new THREE.Vector3(x, y, z);
  });
}

export function forend(
  layout: Layout,
  style: ForendStyle,
  mat: MatKey
): PartGeo {
  const d = DIMS[layout];
  const table = FOREND_TABLE[layout][style] ?? FOREND_TABLE[layout].round ?? [];
  const wAt = curve(
    table.map((s) => [s.x, s.w] as Pt),
    2
  );
  const ybAt = curve(
    table.map((s) => [s.x, s.yb] as Pt),
    2
  );
  const x0 = table[0].x;
  const x1 = table[table.length - 1].x;
  const rings: Ring[] = [
    forendRing(d, { x: x0, w: wAt(x0), yb: ybAt(x0) }, style, true),
  ];
  const xs: number[] = [];
  for (let x = x0; x < x1 - 20; x += 12) xs.push(x);
  for (let x = Math.max(x0, x1 - 20); x <= x1 + 0.01; x += 2.5)
    xs.push(Math.min(x, x1));
  for (const x of xs.filter((x, i, a) => i === 0 || x > a[i - 1] + 0.3)) {
    rings.push(forendRing(d, { x, w: wAt(x), yb: ybAt(x) }, style, false));
  }
  const k = new Kit().add(mat, skin(ccw(rings)));
  // checkering on both flanks
  const c0 = x0 + 34;
  const c1 = x1 - (style === "schnabel" ? 40 : 46);
  const shape = (t: number) => {
    const x = c0 + (c1 - c0) * t;
    return forendShape(d, { x, w: wAt(x), yb: ybAt(x) }, style);
  };
  for (const mid of [Math.PI + 0.62, 2 * Math.PI - 0.62]) {
    k.absorb(
      checkerPanel(
        (t, v) => shape(t).at(mid + v * 0.42 * taperEnds(t)),
        (t) => {
          const sh = shape(t);
          return new THREE.Vector3(c0 + (c1 - c0) * t, sh.yc, 0);
        },
        mat
      )
    );
  }
  return k.build();
}

export function forendIron(layout: Layout): PartGeo {
  const d = DIMS[layout];
  const [px, py] = d.pin;
  const R = d.ironR;
  const top = d.sxs ? -13.8 : -13.9;
  const bot = d.sxs ? -22 : d.recBot;
  const aT = asinD((top - py) / R);
  const aB = asinD((bot - py) / R);
  const shape = poly([...arc(px, py, R, aT, aB, 14), [150, bot], [150, top]]);
  const hz = d.sxs ? 9.5 : 13;
  return new Kit()
    .add("receiver", extrudeXY(shape, -hz, hz, 0.8, 2))
    .add("steel", cylY(2.2, top - 0.5, top + 0.1, 130, 0, 12))
    .build();
}

export function forendLatch(layout: Layout, style: ForendStyle): PartGeo {
  const x0 = 150;
  const x1 = 192;
  const yb = Math.max(
    forendBottom(layout, style, x0),
    forendBottom(layout, style, x1)
  );
  return new Kit()
    .add("receiver", rbox(x0, x1, yb - 1.1, yb + 4, -5, 5, 1.2, 2))
    .add("steel", box(x1 - 6, x1 - 2, yb - 1.4, yb - 0.6, -3.5, 3.5))
    .build();
}

/* ------------------------------------------------------------------ */
/* stock                                                               */
/* ------------------------------------------------------------------ */

export type StockStyle =
  | "pistol"
  | "english"
  | "adjcomb"
  | "monte"
  | "synthetic";

interface Prof {
  top: (x: number) => number;
  bot: (x: number) => number;
  w: (x: number) => number;
  n: (x: number) => number;
}

function baseTop(d: Dims): Pt[] {
  const dy = d.sxs ? -29.5 : 0;
  const hT = d.rearTop;
  const C = 10 + dy;
  const H = -10 + dy;
  return [
    [REAR_X, hT],
    [-122, hT - 14],
    [-150, C + 3],
    [-192, C],
    [BUTT_X, H],
  ];
}

export function stockProf(layout: Layout, style: StockStyle): Prof {
  const d = DIMS[layout];
  const dy = d.sxs ? -29.5 : 0;
  const hT = d.rearTop;
  const pB = d.plateBot;
  const hw = d.rearHalf - 0.25;
  const C = 10 + dy;
  const H = -10 + dy;
  const T = -152 + dy;
  const B = BUTT_X;
  const belly = (x: number) =>
    pB - 40 + ((T - (pB - 40)) * (x + 212)) / (B + 212);

  let topPts = baseTop(d);
  if (style === "monte") {
    topPts = [
      [REAR_X, hT],
      [-122, hT - 14],
      [-150, C + 8],
      [-185, C + 8],
      [-322, C + 7],
      [-338, C + 1],
      [-352, H + 3],
      [B, H],
    ];
  }
  let botPts: Pt[];
  if (style === "english") {
    botPts = [
      [REAR_X, pB],
      [-110, pB - 3],
      [-170, pB - 15],
      [-260, belly(-260) + 4],
      [B, T],
    ];
  } else if (style === "adjcomb") {
    botPts = [
      [REAR_X, pB],
      [-96, pB - 3],
      [-114, pB - 14],
      [-128, pB - 31],
      [-139, pB - 48],
      [-150, pB - 56],
      [-166, pB - 57],
      [-180, pB - 50],
      [-196, pB - 42],
      [-214, pB - 40],
      [-250, belly(-250)],
      [B, T],
    ];
  } else {
    const g = style === "monte" ? 4 : 0;
    botPts = [
      [REAR_X, pB],
      [-98, pB - 3],
      [-114, pB - 12],
      [-130, pB - 28 - g / 2],
      [-145, pB - 43 - g],
      [-158, pB - 52 - g],
      [-170, pB - 55 - g],
      [-182, pB - 52 - g],
      [-194, pB - 44 - g / 2],
      [-212, pB - 40],
      [-250, belly(-250)],
      [B, T],
    ];
  }
  const slim = style === "english";
  const wPts: Pt[] = [
    [REAR_X, hw],
    [-98, hw - (d.sxs ? 4.4 : 2.4)],
    [-128, slim ? 14.4 : 15.2],
    [-165, slim ? 15.4 : 16.6],
    [-230, 18.6],
    [B, 20.2],
  ];
  const nPts: Pt[] = [
    [REAR_X, 7],
    [-96, 3.6],
    [-140, 2.7],
    [-300, 2.6],
    [B, 2.7],
  ];
  const top0 = curve(topPts);
  const top =
    style === "adjcomb" ? (x: number) => top0(x) - 12 * combMask(x) : top0;
  return { top, bot: curve(botPts, 2), w: curve(wPts), n: lookup(nPts) };
}

const COMB_X0 = -386;
const COMB_X1 = -206;
/** 1 where the adjustable comb's pocket is, ramping at its ends. */
function combMask(x: number): number {
  if (x < COMB_X0 - 3 || x > COMB_X1 + 3) return 0;
  if (x < COMB_X0) return (x - (COMB_X0 - 3)) / 3;
  if (x > COMB_X1) return (COMB_X1 + 3 - x) / 3;
  return 1;
}

export function stockStation(
  layout: Layout,
  style: StockStyle,
  x: number
): Station {
  const p = stockProf(layout, style);
  return { x, top: p.top(x), bot: p.bot(x), w: p.w(x), n: p.n(x) };
}

function stockStations(
  layout: Layout,
  style: StockStyle,
  x0: number,
  x1: number,
  step: number
) {
  const out: Station[] = [];
  const n = Math.max(2, Math.ceil((x1 - x0) / step));
  for (let i = 0; i <= n; i++)
    out.push(stockStation(layout, style, x0 + ((x1 - x0) * i) / n));
  return out;
}

/** Point on a station's superellipse at angle a (0 = right side, CCW in z, y). */
function sePoint(s: Station, a: number): THREE.Vector3 {
  const e = 2 / s.n;
  const c = Math.cos(a);
  const sn = Math.sin(a);
  return new THREE.Vector3(
    s.x,
    (s.top + s.bot) / 2 +
      ((s.top - s.bot) / 2) * Math.sign(sn) * Math.abs(sn) ** e,
    (s.zc ?? 0) + s.w * Math.sign(c) * Math.abs(c) ** e
  );
}
/** Pointed ends for a checkering panel, as real ones are laid out. */
const taperEnds = (t: number) => 0.25 + 0.75 * Math.sin(Math.PI * t) ** 0.6;

/**
 * Checkering panel on a surface given as f(t, v) with t, v in [0, 1] x [-1, 1]:
 * a field barely proud of the wood, framed by a rolled border bead, so the
 * field reads as cut into the surface.
 */
function checkerPanel(
  f: (t: number, v: number) => THREE.Vector3,
  centre: (t: number) => THREE.Vector3,
  mat: MatKey
): Kit {
  const NU = 14;
  const NV = 8;
  const lift = (t: number, v: number, d: number) => {
    const p = f(t, v);
    const c = centre(t);
    const n = new THREE.Vector3(0, p.y - c.y, p.z - c.z).normalize();
    return p.addScaledVector(n, d);
  };
  const pos: number[] = [];
  const quadPts: THREE.Vector3[][] = [];
  for (let i = 0; i <= NU; i++) {
    const row: THREE.Vector3[] = [];
    for (let j = 0; j <= NV; j++)
      row.push(lift(i / NU, -1 + (2 * j) / NV, 0.18));
    quadPts.push(row);
  }
  const mid = lift(0.5, 0, 1);
  const ref = lift(0.5, 0, 0);
  const outward = mid.sub(ref);
  const push = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3) => {
    const n = new THREE.Vector3()
      .subVectors(b, a)
      .cross(new THREE.Vector3().subVectors(c, a));
    if (n.dot(outward) < 0)
      pos.push(a.x, a.y, a.z, c.x, c.y, c.z, b.x, b.y, b.z);
    else pos.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
  };
  for (let i = 0; i < NU; i++) {
    for (let j = 0; j < NV; j++) {
      push(quadPts[i][j], quadPts[i + 1][j], quadPts[i + 1][j + 1]);
      push(quadPts[i][j], quadPts[i + 1][j + 1], quadPts[i][j + 1]);
    }
  }
  const field = new THREE.BufferGeometry();
  field.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  field.computeVertexNormals();
  // border bead round the edge
  const edge: THREE.Vector3[] = [];
  for (let i = 0; i <= NU; i++) edge.push(lift(i / NU, 1, 0.3));
  for (let j = NV - 1; j >= -NV + 1; j--) edge.push(lift(1, j / NV, 0.3));
  for (let i = NU; i >= 0; i--) edge.push(lift(i / NU, -1, 0.3));
  for (let j = -NV + 1; j <= NV - 1; j++) edge.push(lift(0, j / NV, 0.3));
  // a fine cut border line
  const bead = new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3(edge, true, "centripetal"),
    72,
    0.42,
    5,
    true
  );
  // the panel itself is cut checkering (16-17 lines per inch, diamonds about
  // 2.7:1 along the stock): the furniture's finish with its own normal map
  return new Kit()
    .add(mat === "furniture" ? "furnitureCheck" : mat, norm(field))
    .add(mat, norm(bead));
}

export function stock(layout: Layout, style: StockStyle, mat: MatKey): PartGeo {
  const d = DIMS[layout];
  const p = stockProf(layout, style);
  const k = new Kit();
  const body = stockStations(layout, style, BUTT_X, REAR_X - 0.2, 4.5);
  k.add(mat, loft(body, 44));

  if (style !== "english") {
    // grip cap at the lowest point of the grip
    let gx = -170;
    for (let x = -200; x <= -130; x += 1) if (p.bot(x) < p.bot(gx)) gx = x;
    const gy = p.bot(gx);
    const sz = (p.w(gx) * 0.82) / 10.5;
    const cap = cylY(9.4, gy - 2.6, gy - 0.2, gx, 0, 32, 10.5);
    const spacer = cylY(10.5, gy - 0.25, gy + 1.4, gx, 0, 32);
    cap.scale(1, 1, sz);
    spacer.scale(1, 1, sz);
    k.add(style === "synthetic" ? "rubber" : "polymer", cap);
    if (style !== "synthetic") k.add("white", spacer);
  }
  if (style !== "synthetic") {
    // checkering on both sides of the wrist and grip
    const x0 = style === "english" ? -170 : -166;
    const x1 = style === "english" ? -106 : -110;
    const at = (x: number) => stockStation(layout, style, x);
    for (const side of [1, -1]) {
      const c = side > 0 ? 0 : Math.PI;
      k.absorb(
        checkerPanel(
          (t, v) =>
            sePoint(at(x0 + (x1 - x0) * t), c + v * 0.95 * taperEnds(t)),
          (t) => {
            const st = at(x0 + (x1 - x0) * t);
            return new THREE.Vector3(st.x, (st.top + st.bot) / 2, 0);
          },
          mat
        )
      );
    }
  }
  if (style === "synthetic") {
    // moulded-in rubber grip panels
    const sleeve = stockStations(layout, style, -168, -112, 4).map((s, i, a) =>
      grow(s, i === 0 || i === a.length - 1 ? 0 : 0.7)
    );
    k.add("rubber", loft(sleeve, 44));
    k.add("steel", cylY(2.8, p.bot(-350) - 9, p.bot(-350) + 3, -350, 0, 12));
  }
  if (style === "monte") {
    // cheekpiece on the left side
    const cx = -300;
    const s = stockStation(layout, style, cx);
    const cheek = sphere(1, 0, 0, 0, 28);
    cheek.scale(58, 24, 6.5);
    cheek.translate(cx, (s.top + s.bot) / 2 + 16, -s.w + 3.2);
    k.add(mat, cheek);
  }
  if (style === "adjcomb") {
    const t0 = curve(baseTop(d));
    // the comb section sits in its inlet a few millimetres proud, on two posts
    const st: Station[] = [];
    for (let x = COMB_X0 + 1.5; x <= COMB_X1 - 1.5; x += 6) {
      st.push({
        x,
        top: t0(x) + 3,
        bot: t0(x) - 9.4,
        w: p.w(x) - 0.35,
        n: p.n(x),
      });
    }
    const first = st[0];
    const last = st[st.length - 1];
    st.unshift({ ...grow(first, -1.2), x: first.x - 1.2 });
    st.push({ ...grow(last, -1.2), x: last.x + 1.2 });
    k.add(mat, loft(st, 40));
    for (const x of [-236, -352]) {
      const y0 = t0(x) - 12;
      k.add("steelBright", cylY(3, y0 - 4, t0(x) - 8, x, 0, 18));
      k.add("aluminum", cylY(4.6, y0 - 0.3, y0 + 0.5, x, 0, 20));
    }
  }
  return k.build();
}

export function stockBolt(layout: Layout, style: StockStyle): PartGeo {
  const p = stockProf(layout, style);
  const a: Pt = [REAR_X - 2, (p.top(REAR_X - 20) + p.bot(REAR_X - 20)) / 2 - 4];
  const b: Pt = [-300, (p.top(-300) + p.bot(-300)) / 2];
  const L = Math.hypot(a[0] - b[0], a[1] - b[1]);
  const ang = (Math.atan2(a[1] - b[1], a[0] - b[0]) * 180) / Math.PI;
  const g = [
    cylX(3.2, 0, L, 0, 0, 14),
    cylX(6.5, -8, 0, 0, 0, 6),
    cylX(7.5, -11, -8, 0, 0, 20),
  ];
  for (const x of g) {
    rotZ(x, ang);
    tr(x, b[0], b[1], 0);
  }
  return new Kit().add("steel", g).build();
}

export type PadStyle = "thin" | "vent" | "decel" | "leather" | "adjustable";
export const PAD_T: Record<PadStyle, number> = {
  thin: 12,
  vent: 26,
  decel: 25,
  leather: 18,
  adjustable: 24,
};

export function recoilPad(
  layout: Layout,
  style: PadStyle,
  stockStyle: StockStyle
): PartGeo {
  const B = BUTT_X;
  const s = stockStation(layout, stockStyle, B);
  const at = (dx: number, g: number, base: Station = s): Station => ({
    ...grow(base, g),
    x: B + dx,
  });
  const k = new Kit();
  if (style === "thin") {
    k.add(
      "rubber",
      loft([at(-12, -2.2), at(-10, -0.4), at(-3, 0.25), at(0, 0.05)], 44)
    );
  } else if (style === "vent") {
    k.add("polymer", loft([at(-2.4, 0.1), at(0, 0.1)], 44));
    const pad = loft(
      [at(-26, -2.8), at(-23, -0.5), at(-5, 0.45), at(-2.4, 0.25)],
      44
    );
    k.add("rubber", pad);
    // vent windows as dark insets on each flank: a through-cut doubles the
    // pad's cost for the same look
    const g = grow(s, 0.45);
    const yc = (g.top + g.bot) / 2;
    const hh = (g.top - g.bot) / 2;
    for (let y = s.bot + 22; y < s.top - 20; y += 15) {
      const z =
        g.w * Math.max(0, 1 - Math.abs((y - yc) / hh) ** g.n) ** (1 / g.n);
      for (const sg of [1, -1]) {
        const z0 = sg > 0 ? z - 0.7 : -z - 0.08;
        const z1 = sg > 0 ? z + 0.08 : -z + 0.7;
        k.add("black", extrudeXY(slot(B - 13.5, y, 13, 5.6), z0, z1));
      }
    }
  } else if (style === "decel") {
    k.add("polymer", loft([at(-2.4, 0.1), at(0, 0.1)], 44));
    k.add("white", loft([at(-3.4, 0.2), at(-2.4, 0.2)], 44));
    k.add(
      "rubber",
      loft([at(-25, -4), at(-21, -0.9), at(-12, 0.5), at(-3.4, 0.25)], 44)
    );
  } else if (style === "leather") {
    k.add(
      "bakelite",
      loft([at(-18, -3), at(-15.5, -0.4), at(-2, 0.4), at(0, 0.1)], 44)
    );
    k.add(
      "brass",
      loft([at(-3.4, 0.55), at(-3, 0.55)], 44),
      loft([at(-14.6, 0.05), at(-14.2, 0.05)], 44)
    );
  } else {
    k.add("aluminum", loft([at(-3, -0.6), at(0, -0.6)], 44));
    const off: Station = { ...s, top: s.top - 6, bot: s.bot - 6, zc: 3 };
    k.add(
      "rubber",
      loft([at(-24, -3.4, off), at(-21, -1.4, off), at(-10.5, -1, off)], 44)
    );
    k.add("aluminum", loft([at(-10.5, -1.8, off), at(-9, -1.8, off)], 44));
    for (const z of [-7, 9]) {
      k.add(
        "steelBright",
        box(B - 9.2, B - 2.8, s.bot + 18, s.top - 22, z - 2, z + 2)
      );
    }
    k.add("steel", cylZ(2.6, 10.8, 13, B - 6, (s.top + s.bot) / 2, 12));
  }
  return k.build();
}

/* ------------------------------------------------------------------ */
/* butt cuff                                                           */
/* ------------------------------------------------------------------ */

const SHELL_R = 11.1;
function cuffSlots(layout: Layout, style: StockStyle, count: number) {
  const out: { x: number; z: number; yc: number }[] = [];
  const pitch = 22.4;
  const x0 = count === 6 ? -270 : -282;
  for (let i = 0; i < count; i++) {
    const x = x0 - i * pitch;
    const s = stockStation(layout, style, x);
    out.push({ x, z: s.w + 3 + SHELL_R, yc: (s.top + s.bot) / 2 });
  }
  return out;
}
export function cuffSpan(count: number): [number, number] {
  return count === 6 ? [-389, -258] : [-378, -271];
}

export function cuff(
  layout: Layout,
  style: StockStyle,
  leather: MatKey,
  count: number
): PartGeo {
  const [x0, x1] = cuffSpan(count);
  const st = stockStations(layout, style, x0, x1, 6).map((s, i, all) =>
    grow(s, i === 0 || i === all.length - 1 ? 1.2 : 2.2)
  );
  const k = new Kit().add(leather, loft(st, 44));
  const slots = cuffSlots(layout, style, count);
  const yc = slots[Math.floor(count / 2)].yc;
  const zIn = Math.min(...slots.map((s) => s.z)) - SHELL_R - 0.8;
  const zOut = zIn + 2 * SHELL_R + 3.4;
  for (const dy of [-22, 14]) {
    k.add(
      leather,
      rbox(x0 + 1, x1 - 1, yc + dy, yc + dy + 10, zIn, zOut, 1.6, 2)
    );
    k.add(
      "brass",
      box(x0 + 2, x1 - 2, yc + dy + 1.2, yc + dy + 1.6, zOut - 0.1, zOut + 0.1),
      box(x0 + 2, x1 - 2, yc + dy + 8.4, yc + dy + 8.8, zOut - 0.1, zOut + 0.1)
    );
  }
  return k.build();
}

export function cuffShells(
  layout: Layout,
  style: StockStyle,
  count: number
): PartGeo {
  const k = new Kit();
  for (const s of cuffSlots(layout, style, count)) {
    const p = shellPieces();
    const place = (g: THREE.BufferGeometry) =>
      tr(rotZ(g, 90), s.x, s.yc - SHELL_LEN / 2, s.z);
    k.add("shellRed", place(p.hull));
    k.add("brass", p.brass.map(place));
  }
  return k.build();
}

/* ------------------------------------------------------------------ */
/* optic mount                                                         */
/* ------------------------------------------------------------------ */

export const OPTIC_X = 108;
export const opticDeck = (layout: Layout, sport: boolean, len: number) =>
  Math.max(
    ribTop(layout, sport, len, OPTIC_X - 30),
    ribTop(layout, sport, len, OPTIC_X + 30)
  ) + 4.6;

export function opticPlate(
  layout: Layout,
  len: number,
  sport: boolean
): PartGeo {
  const X = OPTIC_X;
  const yTop = opticDeck(layout, sport, len);
  const rt = ribTop(layout, sport, len, X);
  const hw = ribHalf(layout, sport);
  const k = new Kit();
  k.add("black", rbox(X - 30, X + 30, rt + 0.1, yTop, -hw - 4, hw + 4, 1.2, 2));
  const depth = layout === "sxs" ? 2 : 4.6;
  for (const s of [1, -1]) {
    k.add(
      "black",
      rbox(
        X - 26,
        X + 26,
        rt - depth,
        rt + 1,
        s > 0 ? hw + 0.2 : -hw - 3.4,
        s > 0 ? hw + 3.4 : -hw - 0.2,
        0.8
      )
    );
    for (const x of [X - 16, X + 16]) {
      k.add(
        "steel",
        cylZ(2, s * (hw + 3.2), s * (hw + 4.4), x, rt - depth / 2 + 0.4, 12)
      );
    }
  }
  return k.build();
}
