/**
 * Classic semi-automatic rifle geometry: an original .308-class rifle in the
 * idiom of the M1A / Mini-14 / M1 Carbine family. One-piece stock from butt to
 * mid-barrel, a steel receiver set into it, a rotating bolt driven by an
 * operating rod on the right, a gas cylinder under the barrel near the muzzle
 * and a detachable box magazine ahead of the trigger guard.
 *
 * Datum: x = 0 is the front face of the receiver ring (the barrel shoulder),
 * the bore is y = 0 / z = 0, +X to the muzzle, +Y up, +Z the shooter's right.
 * The bolt face and barrel breech are at x = CL.BREECH, so a barrel of L
 * inches ends at x = CL.BREECH + L * 25.4 (528.8 on the 22 inch). The steel
 * butt plate ends at x = CL.BUTT, about 1,115 mm overall with the standard
 * flash suppressor. The iron-sight line is y = CL.SIGHT_Y.
 *
 * The stock forend, handguard, gas cylinder and front band all key off the
 * barrel length through gasX() / stockTip(), so they follow a barrel swap.
 *
 * Stand-in models with believable proportions, not dimensional CAD of any
 * product.
 */
import type { BufferGeometry } from "three";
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
  loft,
  type MatKey,
  merge,
  norm,
  type PartGeo,
  type Pt,
  picatinny,
  poly,
  prismX,
  railClamp,
  rbox,
  rect,
  rotX,
  rotY,
  rotZ,
  sphere,
  THREE,
  tr,
  tubeX,
  type Vec3,
  withHoles,
} from "./kit";

type Geo = BufferGeometry;
type P3 = Pt | [number, number, number];

export const CL = {
  /** bolt face / barrel breech */
  BREECH: -30,
  /** rear face of the receiver heel */
  RX0: -236,
  /** rear face of the receiver ring */
  RING_X0: -58,
  RING_R: 18.2,
  REC_HALF: 15,
  REC_BOTTOM: -18,
  /** receiver bridge (stripper clip guide sits on it) */
  BRIDGE_X0: -174,
  BRIDGE_X1: -152,
  HEEL_TOP: 10,
  /** stock top line along the action */
  STOCK_TOP: -3,
  /** rear face of the butt plate */
  BUTT: -526,
  MAG_X0: -124,
  MAG_X1: -44,
  MAG_TOP: -10,
  /** trigger housing */
  TH_X0: -236,
  TH_X1: -126,
  TRIGGER_X: -166,
  /** iron-sight line above the bore */
  SIGHT_Y: 34,
  REAR_SIGHT_X: -206,
  /** axis of the elevation and windage knobs */
  KNOB_Y: 22,
  /** op rod bar along the receiver's right side */
  OPROD_Y: 1,
  OPROD_Z: 19,
  HANDLE_X: -110,
  /** op rod spring axis */
  SPRING_Y: -17,
  SPRING_Z: 15,
  /** top of the forward scout rail (Ultimak-style handguard or chassis forend) */
  SCOUT_TOP: 30,
  SCOUT_X0: 10,
  /** Picatinny slot phase used by every rail on this rifle */
  RAIL_PHASE: 0,
};

/* ------------------------------------------------------------------ */
/* helpers                                                             */
/* ------------------------------------------------------------------ */

function lerp(table: Pt[], x: number): number {
  if (x <= table[0][0]) return table[0][1];
  for (let i = 1; i < table.length; i++) {
    const [x1, y1] = table[i];
    if (x <= x1) {
      const [x0, y0] = table[i - 1];
      return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
    }
  }
  return table[table.length - 1][1];
}

/** Monotone cubic through [x, y] control points: smooth, never overshoots. */
function curve(pts: Pt[]): (x: number) => number {
  const n = pts.length;
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const d: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  }
  const m: number[] = new Array(n).fill(0);
  m[0] = d[0];
  m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) {
    m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
  }
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) {
      m[i] = 0;
      m[i + 1] = 0;
      continue;
    }
    const a = m[i] / d[i];
    const b = m[i + 1] / d[i];
    const s = a * a + b * b;
    if (s > 9) {
      const t = 3 / Math.sqrt(s);
      m[i] = t * a * d[i];
      m[i + 1] = t * b * d[i];
    }
  }
  return (x: number) => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0;
    while (x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i];
    const t = (x - xs[i]) / h;
    const t2 = t * t;
    const t3 = t2 * t;
    return (
      (2 * t3 - 3 * t2 + 1) * ys[i] +
      (t3 - 2 * t2 + t) * h * m[i] +
      (-2 * t3 + 3 * t2) * ys[i + 1] +
      (t3 - t2) * h * m[i + 1]
    );
  };
}

export interface Section {
  top: number;
  bot: number;
  hw: number;
  /** superellipse exponents of the upper and lower halves */
  n: number;
  nb: number;
  /** how much narrower the bottom is than the widest point (0..1) */
  taper: number;
}

const sp = (v: number, e: number) => Math.sign(v) * Math.abs(v) ** e;

/**
 * Closed solid swept along X through superelliptic cross-sections: a carved
 * stock changes width, depth and squareness continuously, which no extrusion
 * can do.
 */
function loftX(xs: number[], sec: (x: number) => Section, seg = 30): Geo {
  const rings: Vec3[][] = xs.map((x) => {
    const s = sec(x);
    const cy = (s.top + s.bot) / 2;
    const hh = (s.top - s.bot) / 2;
    const ring: Vec3[] = [];
    for (let j = 0; j < seg; j++) {
      const t = (j / seg) * Math.PI * 2;
      const c = Math.cos(t);
      const si = Math.sin(t);
      const e = si >= 0 ? s.n : s.nb;
      const w = si < 0 ? 1 - s.taper * -si : 1;
      ring.push([x, cy + sp(si, 2 / e) * hh, sp(c, 2 / e) * s.hw * w]);
    }
    return ring;
  });
  const tris: Vec3[] = [];
  const last = rings.length - 1;
  for (let i = 0; i < last; i++) {
    for (let j = 0; j < seg; j++) {
      const a = rings[i][j];
      const b = rings[i][(j + 1) % seg];
      const c = rings[i + 1][(j + 1) % seg];
      const d = rings[i + 1][j];
      tris.push(a, b, c, a, c, d);
    }
  }
  const centre = (i: number): Vec3 => {
    const s = sec(xs[i]);
    return [xs[i], (s.top + s.bot) / 2, 0];
  };
  const c0 = centre(0);
  const c1 = centre(last);
  for (let j = 0; j < seg; j++) {
    tris.push(c0, rings[0][(j + 1) % seg], rings[0][j]);
    tris.push(c1, rings[last][j], rings[last][(j + 1) % seg]);
  }
  let vol = 0;
  for (let i = 0; i < tris.length; i += 3) {
    const [a, b, c] = [tris[i], tris[i + 1], tris[i + 2]];
    vol +=
      a[0] * (b[1] * c[2] - b[2] * c[1]) -
      a[1] * (b[0] * c[2] - b[2] * c[0]) +
      a[2] * (b[0] * c[1] - b[1] * c[0]);
  }
  const pos = new Float32Array(tris.length * 3);
  for (let i = 0; i < tris.length; i += 3) {
    const order = vol >= 0 ? [0, 1, 2] : [0, 2, 1];
    for (let k = 0; k < 3; k++) pos.set(tris[i + order[k]], (i + k) * 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return norm(g);
}

function range(x0: number, x1: number, step: number): number[] {
  const out: number[] = [];
  const n = Math.max(1, Math.round((x1 - x0) / step));
  for (let i = 0; i <= n; i++) out.push(x0 + ((x1 - x0) * i) / n);
  return out;
}

/** Annular sector in the [z, y] plane; angles in degrees from top dead centre towards +Z. */
function sector(
  rOut: number,
  rIn: number,
  a0: number,
  a1: number,
  steps = 8
): THREE.Shape {
  const pts: Pt[] = [];
  const at = (r: number, a: number): Pt => [
    r * Math.sin((a * Math.PI) / 180),
    r * Math.cos((a * Math.PI) / 180),
  ];
  for (let i = 0; i <= steps; i++)
    pts.push(at(rOut, a0 + ((a1 - a0) * i) / steps));
  for (let i = steps; i >= 0; i--)
    pts.push(at(rIn, a0 + ((a1 - a0) * i) / steps));
  return poly(pts);
}

/** Cylinder between two points. */
function rod(a: Vec3, b: Vec3, r: number, seg = 16): Geo {
  const va = new THREE.Vector3(...a);
  const vb = new THREE.Vector3(...b);
  const d = vb.clone().sub(va);
  const g = new THREE.CylinderGeometry(r, r, d.length(), seg);
  const q = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    d.clone().normalize()
  );
  g.applyMatrix4(
    new THREE.Matrix4().compose(
      va.clone().add(vb).multiplyScalar(0.5),
      q,
      new THREE.Vector3(1, 1, 1)
    )
  );
  return norm(g);
}

/** Knob along +X with grip ribs round it. */
function knobX(r: number, x0: number, x1: number, ribs: number, rib = 0.8) {
  const out: Geo[] = [cylX(r, x0, x1, 0, 0, 32)];
  for (let i = 0; i < ribs; i++) {
    out.push(
      rotX(
        box(x0 + 0.6, x1 - 0.6, r - 0.4, r + rib, -0.7, 0.7),
        (360 / ribs) * i
      )
    );
  }
  return merge(out);
}
/** The same knob standing up along +Y at x. */
function knobY(r: number, y0: number, y1: number, x: number, ribs: number) {
  return tr(rotZ(knobX(r, y0, y1, ribs), 90), x, 0, 0);
}
/** Knob along Z at (x, y), from z0 to z1 (z0 < z1). */
function knobZ(
  r: number,
  z0: number,
  z1: number,
  x: number,
  y: number,
  ribs: number
) {
  return tr(rotY(knobX(r, z0, z1, ribs), -90), x, y, 0);
}

/* ------------------------------------------------------------------ */
/* barrels                                                             */
/* ------------------------------------------------------------------ */

export type Contour = "standard" | "heavy";

export const muzzleX = (lengthIn: number) => CL.BREECH + lengthIn * 25.4;
/** Gas cylinder [rear, front] along the barrel: it sits a fixed distance behind the muzzle. */
export function gasX(lengthIn: number): [number, number] {
  const g1 = muzzleX(lengthIn) - 88;
  return [g1 - 100, g1];
}
/** The stock forend ends just behind the gas cylinder. */
export const stockTip = (lengthIn: number) => gasX(lengthIn)[0] - 6;
/** The handguard runs from the receiver ring to the front band. */
export const handguardX = (lengthIn: number): [number, number] => [
  6,
  stockTip(lengthIn) - 10,
];
/** Shoulder a threaded muzzle device tightens against (5/8x24 barrel). */
export const threadShoulderX = (lengthIn: number) => muzzleX(lengthIn) - 16;
/** Where castle-nut devices start: they slip over the last 24 mm of barrel. */
export const castleX = (lengthIn: number) => muzzleX(lengthIn) - 24;

const CONTOURS: Record<Contour, Pt[]> = {
  standard: [
    [0, 14.5],
    [24, 14.5],
    [120, 11.6],
    [300, 9.9],
    [700, 8.8],
  ],
  heavy: [
    [0, 15.2],
    [40, 15.2],
    [90, 14.7],
    [160, 14.1],
    [250, 13.5],
    [350, 12.95],
    [450, 12.5],
    [700, 11.9],
  ],
};

export function barrelR(contour: Contour, x: number): number {
  return lerp(CONTOURS[contour], x);
}

export function barrel(
  contour: Contour,
  lengthIn: number,
  threaded: boolean,
  mat: MatKey
): PartGeo {
  const mx = muzzleX(lengthIn);
  const bore = 3.9;
  const pts: Pt[] = [
    [CL.BREECH, bore],
    [CL.BREECH, 12.4],
    [CL.BREECH + 2, 13.4],
    [-1.2, 13.4],
    [-1.2, barrelR(contour, 0)],
  ];
  const end = threaded ? threadShoulderX(lengthIn) : mx - 40;
  for (const x of [24, 40, 90, 120, 160, 200, 250, 300, 350, 400, 450, 500])
    if (x < end - 4) pts.push([x, barrelR(contour, x)]);
  const k = new Kit();
  if (threaded) {
    pts.push(
      [end, barrelR(contour, end)],
      [end, 7.94],
      [mx - 0.8, 7.94],
      [mx, 7.2],
      [mx, bore + 0.8],
      [mx - 1.5, bore]
    );
    for (let x = end + 1.4; x < mx - 1.2; x += 1.6) {
      k.add(mat, cylX(8.25, x, x + 0.6, 0, 0, 28));
    }
  } else {
    // heavy and standard barrels both turn down to the same muzzle so the
    // factory flash suppressor and castle nut fit either
    const r = barrelR(contour, end);
    pts.push(
      [end, r],
      [end + (r > 9 ? Math.min(6, (r - 8.4) * 1.4) : 0.01), 8.4],
      [mx - 24, 8.4],
      [mx - 24, 7.6],
      [mx - 0.6, 7.6],
      [mx, 7.0],
      [mx, bore + 0.8],
      [mx - 1.5, bore]
    );
  }
  pts.push([CL.BREECH, bore]);
  k.add(mat, latheX(pts, 0, 0, 44));
  return k.build();
}

export function threadProtector(): PartGeo {
  const k = new Kit().add(
    "steel",
    latheX(
      [
        [0, 7.9],
        [0, 10.6],
        [15, 10.6],
        [16, 9.8],
        [16, 3],
        [15, 3],
        [15, 7.9],
        [0, 7.9],
      ],
      0,
      0,
      32
    )
  );
  for (let i = 0; i < 20; i++) {
    k.add("steel", rotX(box(2, 13, 10.3, 10.95, -0.5, 0.5), (i * 360) / 20));
  }
  return k.build();
}

/* ------------------------------------------------------------------ */
/* receiver                                                            */
/* ------------------------------------------------------------------ */

/** Threaded boss on the left of the heel that side mounts bolt to, clear of the elevation knob. */
const MOUNT_BOSS_X = -180;

export function receiver(): PartGeo {
  const H = CL.REC_HALF;
  const B = CL.REC_BOTTOM;
  // open-top channel between the ring and the bridge: the left wall stands
  // taller than the right, where the op rod rides
  const chan = arc(0, 0, 10.5, 30, -210, 18);
  const u = poly([
    [-H, B, 2],
    [H, B, 2],
    [H, 5.25, 1],
    ...chan,
    [-9.09, 10, 0],
    [-H, 10, 1.5],
  ]);
  const k = new Kit().add("metal", extrudeZY(u, CL.BRIDGE_X1 - 1, -1, 0.8, 2));

  // heel (rear sight seat) and bridge, both closed over the bolt's path
  // the heel is closed at the back, so draw it in side view: that gives the
  // big radius over its rear top corner the real receiver has
  const heel = poly([
    [CL.RX0, B, 3],
    [CL.BRIDGE_X0 + 0.6, B, 0],
    [CL.BRIDGE_X0 + 0.6, CL.HEEL_TOP, 0],
    [CL.RX0 + 4, CL.HEEL_TOP, 9],
    [CL.RX0, CL.HEEL_TOP - 10, 4],
  ]);
  k.add("metal", extrudeXY(heel, -H, H, 1.6, 3));
  const bridge = withHoles(
    poly([
      [-H, B, 2],
      [H, B, 2],
      [H, 9, 0],
      ...arc(0, 9, H, 0, 180, 12)
        .slice(1, -1)
        .map(([z, y]): Pt => [z, 9 + (y - 9) * 0.5]),
      [-H, 9, 0],
    ]),
    circle(0, 0, 10.5)
  );
  k.add("metal", extrudeZY(bridge, CL.BRIDGE_X0, CL.BRIDGE_X1, 1.2, 3));

  // receiver ring around the barrel shank, with a flat underside
  k.add(
    "metal",
    latheX(
      [
        [CL.RING_X0, 13.4],
        [CL.RING_X0, CL.RING_R - 1.6],
        [CL.RING_X0 + 1.6, CL.RING_R],
        [-1.6, CL.RING_R],
        [0, CL.RING_R - 1.6],
        [0, 13.4],
        [CL.RING_X0, 13.4],
      ],
      0,
      0,
      44
    ),
    rbox(CL.RING_X0, 0, B, -8, -H, H, 1.5)
  );
  // op rod guide rail on the right, and the scope-mount boss on the left
  k.add(
    "metal",
    rbox(-150, -16, -6.5, -3, H - 0.5, 20.5, 0.8),
    rbox(-150, -16, -3.4, -2.6, H - 0.5, 16.6, 0.3),
    cylZ(5, -H - 2.6, -H + 0.5, MOUNT_BOSS_X, 4, 24),
    // recoil lug tang under the heel that bears on the stock
    rbox(-232, -214, B - 6, B + 1, -8, 8, 1.2)
  );
  k.add("steel", cylZ(2.6, -H - 3.2, -H - 2.4, MOUNT_BOSS_X, 4, 16));
  return k.build();
}

export function clipGuide(): PartGeo {
  // a U channel standing on the bridge that a stripper clip slides into
  const x0 = -171;
  const x1 = -155;
  const k = new Kit().add(
    "steel",
    rbox(x0, x1, 13, 16.5, -9, 9, 1),
    rbox(x0, x1, 15, 25, -9, -6, 0.8),
    rbox(x0, x1, 15, 25, 6, 9, 0.8),
    rbox(x0, x1, 22.6, 25, -9, -4.6, 0.6),
    rbox(x0, x1, 22.6, 25, 4.6, 9, 0.6)
  );
  k.add("steelBright", cylZ(1.6, -9.6, 9.6, (x0 + x1) / 2, 14.5, 10));
  return k.build();
}

/* ------------------------------------------------------------------ */
/* bolt and operating rod                                              */
/* ------------------------------------------------------------------ */

export function bolt(): PartGeo {
  const F = CL.BREECH;
  const k = new Kit().add(
    "steelBright",
    latheX(
      [
        [-150, 0],
        [-150, 7.4],
        [-148.5, 9.2],
        [F - 3, 9.2],
        [F - 1, 8.4],
        [F, 8.4],
        [F, 0],
      ],
      0,
      0,
      32
    ),
    // two locking lugs at the front, left and right
    rbox(F - 17, F - 2, -3.6, 3.6, 8, 13, 1),
    rbox(F - 17, F - 2, -3.6, 3.6, -13, -8, 1),
    // rear tang that rides the receiver rails
    rbox(-150, -118, -11, -6, -5, 5, 1.2)
  );
  // roller on the right lug that the op rod cams to turn the bolt
  k.add(
    "steel",
    cylZ(3.4, 8.5, 15, F - 11, 5.5, 18),
    cylZ(1.4, 15, 15.6, F - 11, 5.5, 10),
    // extractor on the right of the face, ejector plunger on the left
    rbox(F - 34, F + 0.6, 2, 6.2, 7.4, 9.8, 0.6),
    cylX(1.2, F - 6, F + 0.4, -4, -5, 10),
    // firing pin tail and cocking cam
    cylX(2.2, -160, -150, 0, 0, 14)
  );
  return k.build();
}

export function firingPin(): PartGeo {
  return new Kit()
    .add(
      "steelBright",
      latheX(
        [
          [-168, 0],
          [-168, 2.6],
          [-150, 2.6],
          [-148, 1.6],
          [CL.BREECH - 2, 1.6],
          [CL.BREECH - 0.6, 0.9],
          [CL.BREECH - 0.6, 0],
        ],
        0,
        0,
        14
      ),
      rbox(-166, -156, -3.4, 3.4, -1.4, 1.4, 0.4)
    )
    .build();
}

/** Op rod: piston cup under the gas cylinder, long rod back under the barrel, bar and handle on the right of the receiver. */
export function opRod(gc0: number): PartGeo {
  const Y = CL.OPROD_Y;
  const Z = CL.OPROD_Z;
  const SY = CL.SPRING_Y;
  const SZ = CL.SPRING_Z;
  const k = new Kit().add(
    "steel",
    // bar riding the receiver's right rail
    rbox(-128, -12, Y - 4, Y + 4, Z - 3, Z + 3, 1.2),
    // hump with the cam notch that turns the bolt roller
    rbox(-64, -26, 5, 12, 9, Z + 1, 1.5),
    // bend down under the chamber into the spring tube
    rod([-14, Y, Z], [12, SY, SZ], 3.8),
    sphere(3.8, -14, Y, Z, 14),
    tubeX(5.4, 4.0, 8, 72, SY, SZ, 24),
    rod([70, SY, SZ], [gc0 - 70, -21, 4], 3.4),
    rod([gc0 - 70, -21, 4], [gc0 - 24, -22, 0], 3.4),
    sphere(3.4, gc0 - 70, -21, 4, 12),
    latheX(
      [
        [gc0 - 28, 0],
        [gc0 - 28, 4.4],
        [gc0 - 24, 6.4],
        [gc0 - 12, 6.4],
        [gc0 - 12, 0],
      ],
      -22,
      0,
      24
    )
  );
  // the handle, with a grooved finger pad
  const hx = CL.HANDLE_X;
  k.add(
    "steel",
    rbox(hx - 10, hx + 10, Y - 6, Y + 8, Z + 2, Z + 13, 2),
    latheX(
      [
        [0, 0],
        [0, 6.2],
        [1, 7],
        [8, 7],
        [9, 6.2],
        [9, 0],
      ],
      0,
      0,
      24
    )
      .rotateY(-Math.PI / 2)
      .translate(hx, Y + 1, Z + 12)
  );
  for (let i = -2; i <= 2; i++) {
    k.add(
      "steel",
      box(
        hx - 5.5,
        hx + 5.5,
        Y + 1 + i * 2.6,
        Y + 1.8 + i * 2.6,
        Z + 21,
        Z + 21.6
      )
    );
  }
  return k.build();
}

export function opRodSpring(): PartGeo {
  return new Kit()
    .add(
      "steelBright",
      helixX(3.4, 0.75, -204, 54, 44, CL.SPRING_Y, CL.SPRING_Z)
    )
    .build();
}

export function opRodGuide(): PartGeo {
  const Y = CL.SPRING_Y;
  const Z = CL.SPRING_Z;
  return new Kit()
    .add(
      "steel",
      cylX(2.0, -206, -64, Y, Z, 14),
      cylX(4.2, -210, -204, Y, Z, 20),
      // hook that latches into the connector at the rear of the receiver
      rbox(-222, -208, Y - 3, Y + 7, Z - 2.2, Z + 2.2, 1)
    )
    .build();
}

/* ------------------------------------------------------------------ */
/* gas system                                                          */
/* ------------------------------------------------------------------ */

const GAS_Y = -22;

/** A ring round the barrel with its outer edges chamfered, as cast and machined. */
function collar(r: number, R: number, a: number, b: number, c = 0.9): Geo {
  return latheX(
    [
      [a, r],
      [a, R - c],
      [a + c, R],
      [b - c, R],
      [b, R - c],
      [b, r],
      [a, r],
    ],
    0,
    0,
    40
  );
}

export function gasCylinder(contour: Contour, lengthIn: number): PartGeo {
  const [g0, g1] = gasX(lengthIn);
  const r0 = barrelR(contour, g0) + 0.15;
  const r1 = barrelR(contour, g1) + 0.15;
  const k = new Kit().add(
    "metal",
    // rear ring (front band) and front ring clamp the barrel
    collar(r0, r0 + 3.6, g0, g0 + 14),
    collar(r1, r1 + 3.6, g1 - 18, g1),
    // the cylinder itself: bosses at each end, a waist between
    latheX(
      [
        [g0, 5.8],
        [g0, 9],
        [g0 + 1.2, 10.2],
        [g0 + 15, 10.2],
        [g0 + 19, 9.3],
        [g1 - 23, 9.3],
        [g1 - 19, 10.2],
        [g1 - 1.2, 10.2],
        [g1, 9],
        [g1, 5.8],
        [g0, 5.8],
      ],
      GAS_Y,
      0,
      32
    ),
    // webs that join the rings to the cylinder
    rbox(g0, g0 + 14, GAS_Y + 4, -r0 + 1.5, -7, 7, 1),
    rbox(g1 - 18, g1, GAS_Y + 4, -r1 + 1.5, -7, 7, 1),
    // reinforcing spine along the top of the cylinder
    rbox(g0 + 12, g1 - 16, GAS_Y + 6, GAS_Y + 11.4, -3.2, 3.2, 1),
    // lug for the front sling swivel
    rbox(g0 + 40, g0 + 58, GAS_Y - 14, GAS_Y - 6, -3.5, 3.5, 1.5)
  );
  k.add("steel", cylZ(1.6, -4.2, 4.2, g0 + 49, GAS_Y - 11, 12));
  return k.build();
}

export function gasPiston(g0: number): PartGeo {
  return new Kit()
    .add(
      "steelBright",
      latheX(
        [
          [g0 - 12, 0],
          [g0 - 12, 5.4],
          [g0 + 50, 5.4],
          [g0 + 52, 5.7],
          [g0 + 62, 5.7],
          [g0 + 63, 4],
          [g0 + 63, 0],
        ],
        GAS_Y,
        0,
        24
      )
    )
    .build();
}

/** The lock screws onto the barrel ahead of the cylinder; `pad` adds a front-sight dovetail on top. */
export function gasLock(r: number, g1: number, pad: boolean): PartGeo {
  const R = r + 3.6;
  const k = new Kit().add(
    "metal",
    collar(r + 0.15, R, g1, g1 + 10),
    rbox(g1, g1 + 10, GAS_Y - 9, -r + 1, -9, 9, 2)
  );
  // spanner flats on the ring
  k.add("metal", box(g1 + 2, g1 + 8, -2, 2, R - 0.2, R + 0.6));
  if (pad) {
    k.add("metal", rbox(g1 - 5, g1 + 13, R - 2.5, R + 1.8, -6.5, 6.5, 1));
  }
  return k.build();
}
export const gasLockTop = (r: number) => r + 3.6 + 1.8;

export function gasPlug(g1: number): PartGeo {
  return new Kit()
    .add(
      "steel",
      cylX(5.2, g1 - 6, g1 + 10, GAS_Y, 0, 20),
      prismX(7.2, g1 + 10, g1 + 16, 6, GAS_Y, 0),
      // chamfered face with a screwdriver slot
      latheX(
        [
          [g1 + 16, 0],
          [g1 + 16, 6.2],
          [g1 + 17.2, 5],
          [g1 + 17.2, 0],
        ],
        GAS_Y,
        0,
        24
      )
    )
    .add(
      "black",
      box(g1 + 16.9, g1 + 17.4, GAS_Y - 0.7, GAS_Y + 0.7, -4.4, 4.4)
    )
    .build();
}

export function frontSwivel(): PartGeo {
  // loop in the plane across the barrel; frame: pivot at the origin
  return new Kit()
    .add(
      "steel",
      rbox(-3, 3, -3, 2, -5.5, 5.5, 1),
      cylY(1.6, -12, -2, 0, -15.5, 10),
      cylY(1.6, -12, -2, 0, 15.5, 10),
      cylZ(1.7, -17, 17, 0, -12, 12),
      rbox(-2, 2, -3, -1.4, -16.5, 16.5, 0.6)
    )
    .build();
}

/* ------------------------------------------------------------------ */
/* handguard, front band, scout rail                                   */
/* ------------------------------------------------------------------ */

/** Handguard outer radius at its rear and front ends. */
export function handguardR(
  contour: Contour,
  lengthIn: number
): [number, number] {
  const [x0, x1] = handguardX(lengthIn);
  return [
    Math.max(18.5, barrelR(contour, x0) + 3.8),
    barrelR(contour, x1) + 4.6,
  ];
}

/** Scale (y, z) by a radius that varies linearly along X, about the bore. */
function taperYZ(g: Geo, x0: number, x1: number, s0: number, s1: number): Geo {
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const t = Math.min(1, Math.max(0, (p.getX(i) - x0) / (x1 - x0)));
    const s = s0 + (s1 - s0) * t;
    p.setY(i, p.getY(i) * s);
    p.setZ(i, p.getZ(i) * s);
  }
  p.needsUpdate = true;
  g.computeVertexNormals();
  return g;
}

export type HandguardStyle = "vent" | "solid";

export function handguard(
  style: HandguardStyle,
  contour: Contour,
  lengthIn: number,
  mat: MatKey
): PartGeo {
  const [x0, x1] = handguardX(lengthIn);
  const [R0, R1] = handguardR(contour, lengthIn);
  const wall = style === "solid" ? 0.2 : 0.15;
  // unit shell: drawn at radius 1, then scaled to the barrel taper
  const R = (x: number) => R0 + ((R1 - R0) * (x - x0)) / (x1 - x0);
  /** A long piece drawn at unit radius and scaled to the taper. */
  const run = (a0: number, a1: number, steps: number, w = wall) =>
    taperYZ(
      extrudeZY(sector(1, 1 - w, a0, a1, steps), x0, x1, 0.012, 1),
      x0,
      x1,
      R0,
      R1
    );
  /** A short piece at its own radius, with properly rounded edges. */
  const piece = (a0: number, a1: number, xa: number, xb: number) => {
    const r = R((xa + xb) / 2);
    return extrudeZY(sector(r, r * (1 - wall), a0, a1, 6), xa, xb, 0.7, 2);
  };
  const k = new Kit();
  if (style === "vent") {
    k.add(mat, run(-35, 35, 10), run(69, 106, 6), run(-106, -69, 6));
    // the vent bands: solid ends, ribs between the slots
    const vents: number[] = [];
    for (let x = x0 + 22; x < x1 - 26; x += 24) vents.push(x);
    const edges = [x0, ...vents.flatMap((x) => [x - 7, x + 7]), x1];
    for (let i = 0; i < edges.length; i += 2) {
      for (const [a0, a1] of [
        [33, 71],
        [-71, -33],
      ]) {
        k.add(mat, piece(a0, a1, edges[i], edges[i + 1]));
      }
    }
  } else {
    k.add(mat, run(-106, 106, 24));
    // the solid guard has a raised spine along its top
    const spine = extrudeZY(
      sector(1.04, 0.9, -12, 12, 6),
      x0 + 6,
      x1 - 6,
      0.01
    );
    k.add(mat, taperYZ(spine, x0, x1, R0, R1));
  }
  // spring-steel clip that hooks the rear of the handguard to the receiver
  // ring: a rolled band with a tab and two rivets
  k.add(
    "steel",
    extrudeZY(sector(R0 + 0.7, R0 - 0.1, -64, 64, 14), x0, x0 + 9, 0.4, 2),
    rbox(x0 - 4, x0 + 3, R0 - 1, R0 + 0.9, -4, 4, 0.8)
  );
  for (const a of [-42, 42]) {
    const rad = (a * Math.PI) / 180;
    k.add(
      "steelBright",
      sphere(
        1.3,
        x0 + 4.5,
        (R0 + 0.6) * Math.cos(rad),
        (R0 + 0.6) * Math.sin(rad),
        10
      )
    );
  }
  return k.build();
}

export function frontBand(contour: Contour, lengthIn: number): PartGeo {
  const x1 = stockTip(lengthIn) - 2;
  const x0 = x1 - 14;
  const r = handguardR(contour, lengthIn)[1] + 0.3;
  const k = new Kit().add(
    "metal",
    extrudeZY(sector(r + 2.6, r, -112, 112, 18), x0, x1, 0.6),
    // ears that pin it into the forend tip
    rbox(x0 + 2, x1 - 2, -12, -2, -r - 2.4, -r + 0.6, 1),
    rbox(x0 + 2, x1 - 2, -12, -2, r - 0.6, r + 2.4, 1)
  );
  k.add("steel", cylZ(1.6, -r - 3, r + 3, (x0 + x1) / 2, -8, 12));
  return k.build();
}

/** Ultimak-style forward rail: an aluminium clamshell over the barrel with a Picatinny top. */
export const scoutRailX = (lengthIn: number): [number, number] => [
  CL.SCOUT_X0,
  Math.min(CL.SCOUT_X0 + 190, handguardX(lengthIn)[1]),
];

export function scoutRail(contour: Contour, lengthIn: number): PartGeo {
  const [x0, x1] = scoutRailX(lengthIn);
  const ri = barrelR(contour, x0) + 0.8;
  const top = CL.SCOUT_TOP - 9;
  const a = (Math.asin(-4 / ri) * 180) / Math.PI;
  const inner = arc(0, 0, ri, 180 - a, a, 18);
  const sec = poly([
    [19, -4, 0],
    [19, 9, 3],
    [13, top, 2],
    [-13, top, 2],
    [-19, 9, 3],
    [-19, -4, 0],
    ...inner.map(([z, y]): P3 => [z, y, 0]),
  ]);
  const k = new Kit().add(
    "black",
    extrudeZY(sec, x0, x1, 1, 2),
    picatinny(x0 + 3, x1 - 3, CL.SCOUT_TOP, { neck: 9, phase: CL.RAIL_PHASE })
  );
  // clamp screws through the side flanges
  for (const x of [x0 + 18, (x0 + x1) / 2, x1 - 18]) {
    k.add("steel", cylZ(3, 18.6, 20, x, 4, 16), cylZ(3, -20, -18.6, x, 4, 16));
  }
  return k.build();
}

/* ------------------------------------------------------------------ */
/* muzzle devices                                                      */
/* ------------------------------------------------------------------ */

export type MuzzleStyle = "fs" | "brake" | "short" | "tbrake" | "omega";

/** Length of each device from its seat (castleX or threadShoulderX). */
export const MUZZLE_LEN: Record<MuzzleStyle, number> = {
  fs: 84,
  brake: 80,
  short: 62,
  tbrake: 62,
  omega: 188,
};
/** Height of the front-sight seat on top of the flash suppressor. */
export const FS_SIGHT_TOP = 12.2;
/** Front sight centre on the flash suppressor, from its seat. */
export const FS_SIGHT_X = 14;

export function muzzleDevice(style: MuzzleStyle): PartGeo {
  const k = new Kit();
  if (style === "fs") {
    k.add(
      "metal",
      latheX(
        [
          [0, 7.7],
          [0, 10.4],
          [1, 11],
          [32, 11],
          [36, 10.4],
          [36, 6.2],
          [24, 6.2],
          [24, 7.7],
          [0, 7.7],
        ],
        0,
        0,
        36
      ),
      // crown ring that closes the front of the prongs
      latheX(
        [
          [77, 7.5],
          [77, 10.4],
          [83, 10.4],
          [84, 9.4],
          [84, 7.9],
          [83.4, 7.5],
          [77, 7.5],
        ],
        0,
        0,
        36
      ),
      // front-sight dovetail seat and the bayonet lug underneath
      rbox(5, 23, 8, FS_SIGHT_TOP, -6.5, 6.5, 1),
      rbox(4, 30, -15.5, -8, -4, 4, 1.4)
    );
    // five prongs between the slots, with a solid one at the bottom
    for (let i = 0; i < 5; i++) {
      const c = 180 + i * 72;
      k.add(
        "metal",
        extrudeZY(sector(10.4, 7.5, c - 22, c + 22, 6), 35.6, 77.4)
      );
    }
  } else if (style === "brake") {
    k.add(
      "metal",
      latheX(
        [
          [0, 7.7],
          [0, 10.8],
          [1, 11.6],
          [28, 11.6],
          [28, 6.2],
          [24, 6.2],
          [24, 7.7],
          [0, 7.7],
        ],
        0,
        0,
        36
      ),
      tubeX(11.6, 5.6, 72, 80, 0, 0, 36)
    );
    // top and bottom bars leave big side windows between the baffles
    for (const c of [0, 180]) {
      k.add(
        "metal",
        extrudeZY(sector(11.6, 8.2, c - 34, c + 34, 8), 27.6, 72.4)
      );
    }
    for (const x of [38, 50, 62])
      k.add("metal", tubeX(11.2, 5.6, x, x + 4, 0, 0, 36));
    // a row of small ports on top vents gas up to hold the muzzle down
    for (const x of [33, 44, 56, 67]) {
      k.add("steel", cylY(1.6, 10.6, 11.7, x, 0, 10));
    }
  } else if (style === "short") {
    k.add(
      "metal",
      latheX(
        [
          [0, 7.7],
          [0, 10],
          [1, 10.6],
          [22, 10.6],
          [24, 10.2],
          [24, 6.2],
          [24, 7.7],
          [0, 7.7],
        ],
        0,
        0,
        36
      )
    );
    for (let i = 0; i < 4; i++) {
      const c = 45 + i * 90;
      const prong = extrudeZY(sector(10.2, 7.6, c - 30, c + 30, 6), 23.6, 62);
      // chamfered tips
      k.add("metal", prong);
      k.add(
        "metal",
        extrudeZY(sector(9.4, 7.6, c - 26, c + 26, 6), 61.8, 63.5)
      );
    }
  } else if (style === "tbrake") {
    let body = latheX(
      [
        [0, 8.1],
        [0, 10.6],
        [1, 11.2],
        [58, 11.2],
        [62, 10],
        [62, 5.2],
        [16, 5.2],
        [16, 8.1],
        [0, 8.1],
      ],
      0,
      0,
      36
    );
    const ports: Geo[] = [];
    for (const x of [26, 38, 50]) ports.push(cylZ(3.6, -13, 13, x, 0, 18));
    for (const x of [24, 34, 44, 54]) ports.push(cylY(1.5, 4, 13, x, 0, 10));
    body = cut(body, merge(ports));
    k.add("metal", body);
    // wrench flats at the rear
    k.add(
      "metal",
      box(2, 12, -2.5, 2.5, 10.6, 11.6),
      box(2, 12, -2.5, 2.5, -11.6, -10.6)
    );
  } else {
    const R = 19.8;
    k.add(
      "black",
      latheX(
        [
          [0, 8],
          [0, 12],
          [8, 12.8],
          [14, 16.5],
          [20, R],
          [178, R],
          [182, R - 1.2],
          [186, R - 4],
          [188, R - 8],
          [188, 5.5],
          [186, 5.2],
          [186, 8],
          [0, 8],
        ],
        0,
        0,
        48
      )
    );
    // knurled grip band behind the end cap and the rear mount
    for (let i = 0; i < 24; i++) {
      k.add(
        "black",
        rotX(box(160, 176, R - 0.4, R + 0.7, -0.7, 0.7), (i * 360) / 24)
      );
      k.add("black", rotX(box(4, 13, 12.2, 13.2, -0.8, 0.8), (i * 360) / 24));
    }
    k.add("white", tubeX(R + 0.05, R - 0.2, 96, 112, 0, 0, 48));
  }
  return k.build();
}

export function castleNut(): PartGeo {
  // ring that locks the flash suppressor; slots take a spanner
  const k = new Kit();
  for (let i = 0; i < 6; i++) {
    const c = i * 60;
    k.add("steel", extrudeZY(sector(11.6, 8.5, c - 22, c + 22, 6), 0, 9, 0.3));
  }
  k.add("steel", tubeX(11.6, 8.5, 0, 4, 0, 0, 36));
  return k.build();
}

/* ------------------------------------------------------------------ */
/* sights                                                              */
/* ------------------------------------------------------------------ */

export type SightStyle = "std" | "match" | "ghost";

/** Front sight in its own frame: x = 0 at its centre, base on y = baseY, post tip at SIGHT_Y. */
export function frontSight(style: SightStyle, baseY: number): PartGeo {
  const tip = CL.SIGHT_Y;
  const k = new Kit();
  const earH = style === "ghost" ? tip + 1 : tip - 3;
  const earW = style === "ghost" ? 8.4 : 7.4;
  k.add(
    "steel",
    rbox(-8, 8, baseY - 0.6, baseY + 4.5, -6.4, 6.4, 1.4, 3),
    // protective wings either side of the post
    extrudeXY(
      poly(
        [
          [-6.5, baseY + 3],
          [6.5, baseY + 3],
          [4.5, earH, 2.5],
          [-3.5, earH, 2.5],
        ],
        0
      ),
      earW - 1.8,
      earW,
      0.6,
      2
    ),
    extrudeXY(
      poly(
        [
          [-6.5, baseY + 3],
          [6.5, baseY + 3],
          [4.5, earH, 2.5],
          [-3.5, earH, 2.5],
        ],
        0
      ),
      -earW,
      -earW + 1.8,
      0.6,
      2
    ),
    rbox(-7, 7, baseY + 2, baseY + 5.5, -earW, earW, 1),
    // the screw that clamps it in the dovetail
    cylZ(1.8, -earW - 1, earW + 1, 4, baseY + 1.5, 10)
  );
  const half = style === "match" ? 0.8 : style === "ghost" ? 1.6 : 1.05;
  k.add(
    "steel",
    extrudeXY(
      poly([
        [-3, baseY + 4],
        [3, baseY + 4],
        [1.6, tip],
        [-1.6, tip],
      ]),
      -half,
      half,
      0.1
    )
  );
  if (style === "ghost") {
    // tritium vial facing the shooter, in a white ring
    k.add("white", cylX(1.4, -1.85, -1.5, tip - 3.6, 0, 16));
    k.add("tritium", cylX(0.9, -1.95, -1.7, tip - 3.6, 0, 14));
  }
  return k.build();
}

/** Rear sight base with its protective ears, sitting on the receiver heel. */
export function rearSightBase(style: SightStyle): PartGeo {
  const x0 = -224;
  const x1 = -188;
  const y0 = CL.HEEL_TOP;
  const earTop = style === "ghost" ? 50 : 40;
  const ear = poly(
    [
      [x0 + 1, y0],
      [x1 - 1, y0],
      [x1 - 4, y0 + 18, 4],
      [CL.REAR_SIGHT_X + 7, earTop, 5],
      [CL.REAR_SIGHT_X - 7, earTop, 5],
      [x0 + 4, y0 + 16, 4],
    ],
    0
  );
  const k = new Kit().add(
    "metal",
    rbox(x0, x1, y0 - 0.5, y0 + 6, -11, 11, 1.2),
    extrudeXY(ear, 9.2, 12, 0.5),
    extrudeXY(ear, -12, -9.2, 0.5)
  );
  // the elevation spindle passing through both ears
  k.add("steel", cylZ(2.4, -14, 14, CL.REAR_SIGHT_X, CL.KNOB_Y, 14));
  return k.build();
}

export function rearAperture(style: SightStyle): PartGeo {
  const X = CL.REAR_SIGHT_X;
  const Y = CL.SIGHT_Y;
  const k = new Kit();
  // the aperture slides up and down in the base on a stem
  k.add("steel", rbox(X - 3, X + 3, CL.HEEL_TOP + 5, Y - 6, -5, 5, 1));
  if (style === "std") {
    k.add(
      "steel",
      extrudeZY(
        withHoles(circle(0, Y, 7.5), circle(0, Y, 1.0)),
        X - 1.6,
        X + 1.6,
        0.4
      )
    );
  } else if (style === "match") {
    // hooded: a deep cup that blocks stray light around the peep
    k.add(
      "steel",
      extrudeZY(
        withHoles(circle(0, Y, 7.8), circle(0, Y, 0.8)),
        X - 1.6,
        X + 1.6,
        0.4
      ),
      tubeX(6.4, 4.6, X - 13, X - 1.4, Y, 0, 32),
      tubeX(7, 4.6, X - 14.5, X - 12.5, Y, 0, 32)
    );
  } else {
    // ghost ring: a big thin ring for a fast, wide view
    k.add(
      "steel",
      extrudeZY(
        withHoles(circle(0, Y, 7.6), circle(0, Y, 4.2)),
        X - 1.4,
        X + 1.4,
        0.4
      )
    );
    k.add("white", tubeX(4.4, 4.15, X + 1.38, X + 1.5, Y, 0, 32));
  }
  return k.build();
}

export function elevationKnob(): PartGeo {
  const X = CL.REAR_SIGHT_X;
  return new Kit()
    .add("steel", knobZ(8.6, -22, -14, X, CL.KNOB_Y, 28))
    .add(
      "white",
      box(X - 0.6, X + 0.6, CL.KNOB_Y + 6, CL.KNOB_Y + 8.4, -22.2, -21.8)
    )
    .build();
}

export function windageKnob(): PartGeo {
  const X = CL.REAR_SIGHT_X;
  return new Kit()
    .add("steel", knobZ(6.2, 14, 21, X, CL.KNOB_Y, 22))
    .add(
      "white",
      box(X - 0.5, X + 0.5, CL.KNOB_Y + 4, CL.KNOB_Y + 6, 21.2, 21.6)
    )
    .build();
}

/* ------------------------------------------------------------------ */
/* trigger group                                                       */
/* ------------------------------------------------------------------ */

export type TriggerStyle = "std" | "match";

const GUARD_BOW: P3[] = [
  [-212, -46, 0],
  [-209, -66, 8],
  [-196, -78, 10],
  [-140, -78, 10],
  [-130, -66, 6],
  [-128, -46, 0],
];

export function triggerHousing(style: TriggerStyle): PartGeo {
  const mat: MatKey = style === "match" ? "blued" : "parkerized";
  const body = poly(
    [
      [CL.TH_X0, -15, 2],
      [CL.TH_X1 - 2, -15, 2],
      [CL.TH_X1, -20, 2],
      [CL.TH_X1, -47, 1],
      [CL.TH_X0 + 10, -47, 2],
      [CL.TH_X0, -40, 4],
    ],
    0
  );
  const guard = withHoles(
    poly(GUARD_BOW, 0),
    poly(
      [
        [-203, -50, 2],
        [-200, -64, 6],
        [-192, -71, 6],
        [-144, -71, 6],
        [-137, -63, 4],
        [-137, -50, 2],
      ],
      0
    )
  );
  const k = new Kit().add(
    mat,
    extrudeXY(body, -11, 11, 1.4, 2),
    extrudeXY(guard, -4.4, 4.4, 1.9, 3),
    // latch tab at the rear of the guard
    rbox(-226, -210, -52, -46, -6, 6, 2)
  );
  // hammer and trigger pins
  k.add(
    "steelBright",
    cylZ(1.8, -11.5, 11.5, -206, -24, 12),
    cylZ(1.8, -11.5, 11.5, -158, -26, 12)
  );
  return k.build();
}

export function trigger(style: TriggerStyle): PartGeo {
  const k = new Kit();
  // the sear body inside the housing
  k.add("steel", rbox(-176, -150, -34, -20, -3.5, 3.5, 1.5));
  if (style === "match") {
    // straight, wider polished blade with a flat face
    k.add(
      "steelBright",
      extrudeXY(
        poly(
          [
            [-164, -34],
            [-156, -34],
            [-160, -70, 2.5],
            [-167, -70, 2.5],
          ],
          0
        ),
        -4,
        4,
        0.8,
        2
      )
    );
  } else {
    const blade: P3[] = [
      [-164, -34],
      [-155, -34],
      [-157, -48, 6],
      [-163, -60, 6],
      [-172, -67, 2],
      [-174, -64, 2],
      [-167, -55, 6],
      [-163, -44, 4],
    ];
    k.add("parkerized", extrudeXY(poly(blade, 0), -3, 3, 0.8, 2));
  }
  return k.build();
}

export function hammer(): PartGeo {
  return new Kit()
    .add(
      "steel",
      extrudeXY(
        poly(
          [
            [-212, -30, 3],
            [-200, -30, 3],
            [-196, -10, 2],
            [-190, -4, 2],
            [-191, 3, 2],
            [-200, 3, 2],
            [-205, -12, 4],
            [-214, -20, 4],
          ],
          0
        ),
        -4.5,
        4.5,
        0.6,
        2
      ),
      cylZ(3.4, -5, 5, -206, -24, 16)
    )
    .build();
}

export function safety(): PartGeo {
  // a tab at the front of the guard: pushed back it blocks the trigger
  return new Kit()
    .add(
      "steel",
      extrudeXY(
        poly(
          [
            [-146, -30, 2],
            [-138, -30, 2],
            [-136, -50, 2],
            [-138, -62, 3],
            [-143, -64, 3],
            [-144, -50, 2],
          ],
          0
        ),
        -3.2,
        3.2,
        0.6,
        2
      )
    )
    .add("red", box(-143.5, -140, -58, -53, 3.15, 3.3))
    .build();
}

export function magCatch(): PartGeo {
  // paddle just ahead of the guard; push it forward and the magazine drops
  return new Kit()
    .add(
      "steel",
      extrudeXY(
        poly(
          [
            [-130, -22, 1.5],
            [-125, -22, 1.5],
            [-124.5, -60, 2],
            [-127, -66, 2],
            [-131, -64, 2],
            [-130.5, -48, 1],
          ],
          0
        ),
        -5,
        5,
        0.6,
        2
      ),
      cylZ(1.6, -6, 6, -127, -26, 10)
    )
    .build();
}

/* ------------------------------------------------------------------ */
/* magazine                                                            */
/* ------------------------------------------------------------------ */

export const MAG_BOTTOM: Record<number, number> = {
  5: -64,
  10: -92,
  20: -152,
  25: -178,
};
/** Forward rake of the magazine per mm of depth. */
const RAKE = 0.05;

export function magazine(rounds: number): PartGeo {
  const bot = MAG_BOTTOM[rounds];
  const top = CL.MAG_TOP;
  const x0 = CL.MAG_X0;
  const x1 = CL.MAG_X1;
  const dx = (top - bot) * RAKE;
  const side = poly(
    [
      [x0 + 2, top - 4, 1],
      [x0 + 6, top, 1],
      [x1 - 6, top, 1],
      [x1, top - 4, 1],
      [x1 + dx, bot + 2, 2],
      [x0 + dx, bot + 2, 2],
    ],
    0
  );
  const W = 10.5;
  const lip = poly(
    [
      [x0 + 8, top - 1],
      [x1 - 22, top - 1],
      [x1 - 26, top + 4, 2],
      [x0 + 12, top + 4, 2],
    ],
    0
  );
  const k = new Kit().add(
    "parkerized",
    extrudeXY(side, -W, W, 1, 2),
    // feed lips, curled in over the top round
    extrudeXY(lip, 3.4, 7.6, 0.8, 2),
    extrudeXY(lip, -7.6, -3.4, 0.8, 2),
    // front lug that hooks into the receiver, rear notch for the catch
    rbox(x1 - 1, x1 + 3.5, top - 12, top - 1, -5, 5, 1),
    rbox(x0 - 2.5, x0 + 1, top - 30, top - 24, -5, 5, 1)
  );
  // the top round, staggered to the right, showing between the lips
  const cx = x0 + 9;
  k.add(
    "brass",
    latheX(
      [
        [cx, 0],
        [cx, 5.6],
        [cx + 0.8, 5.9],
        [cx + 39, 5.6],
        [cx + 43, 4.4],
        [cx + 51, 4.4],
        [cx + 51, 0],
      ],
      top - 1.8,
      1.6,
      20
    )
  );
  k.add(
    "copper",
    latheX(
      [
        [cx + 51, 0],
        [cx + 51, 3.9],
        [cx + 58, 3.8],
        [cx + 68, 1.6],
        [cx + 70, 0],
      ],
      top - 1.8,
      1.6,
      16
    )
  );
  // witness holes on the left show how many rounds are left
  for (const y of [
    top - 26,
    top - 50,
    top - 74,
    top - 98,
    top - 122,
    top - 146,
  ]) {
    if (y > bot + 14) {
      const xh = x0 + 12 + (top - y) * RAKE;
      k.add("black", cylZ(2.2, -W - 0.35, -W + 0.6, xh, y, 14));
    }
  }
  // floorplate
  k.add(
    "steel",
    rbox(x0 + dx - 2.4, x1 + dx + 2.4, bot - 2, bot + 4, -W - 1.2, W + 1.2, 1.5)
  );
  // stamped stiffening ribs on both sides
  const ribTop = top - 18;
  const ribBot = bot + 12;
  if (ribBot < ribTop - 8) {
    for (const s of [1, -1]) {
      const z0 = s > 0 ? W - 0.3 : -W - 0.6;
      for (const xr of [x0 + 24, x1 - 24]) {
        const a: Vec3 = [xr + (top - ribTop) * RAKE, ribTop, z0 + 0.45];
        const b: Vec3 = [xr + (top - ribBot) * RAKE, ribBot, z0 + 0.45];
        k.add(
          "parkerized",
          rod(a, b, 1.6, 10),
          sphere(1.6, ...a, 10),
          sphere(1.6, ...b, 10)
        );
      }
    }
  }
  return k.build();
}

export function follower(): PartGeo {
  const x0 = CL.MAG_X0;
  const x1 = CL.MAG_X1;
  const y = CL.MAG_TOP - 15;
  return new Kit()
    .add(
      "steel",
      rbox(x0 + 6, x1 - 6, y - 5, y - 1.5, -9.4, 9.4, 1),
      // stepped top that lines up the last round, and the hold-open lug
      rbox(x0 + 10, x1 - 24, y - 2, y + 0.5, -4, 4, 1),
      rbox(x1 - 18, x1 - 9, y - 2, y + 2.5, 3, 8, 0.8)
    )
    .build();
}

/* ------------------------------------------------------------------ */
/* stocks                                                              */
/* ------------------------------------------------------------------ */

export type StockStyle =
  | "walnut"
  | "synthetic"
  | "precision"
  | "chassis"
  | "target";

interface LoftStock {
  x0: number;
  x1: number;
  top: Pt[];
  bot: Pt[];
  hw: Pt[];
  n: Pt[];
  nb: Pt[];
  taper: number;
}

function walnutTable(tip: number, boxy = 0): LoftStock {
  return {
    x0: CL.BUTT,
    x1: tip,
    top: [
      [CL.BUTT, -20],
      [-470, -16],
      [-390, -13],
      [-330, -15],
      [-292, -22],
      [-264, -24],
      [-248, -15],
      [-240, -4],
      [-230, -3],
      [tip - 16, -3],
      [tip, -7],
    ],
    bot: [
      [CL.BUTT, -150],
      [-480, -138],
      [-420, -118],
      [-350, -96],
      [-312, -86],
      [-294, -88],
      [-280, -96],
      [-266, -100],
      [-252, -95],
      [-240, -76],
      [-230, -54],
      [-218, -48],
      [-48, -47],
      [0, -45],
      [tip - 120, -40],
      [tip - 20, -36],
      [tip, -27],
    ],
    hw: [
      [CL.BUTT, 19.5],
      [-460, 20],
      [-380, 18.5],
      [-320, 15],
      [-282, 14],
      [-252, 15.5],
      [-238, 20.5],
      [-200, 22.5],
      [0, 23],
      [tip - 60, 22],
      [tip, 19],
    ],
    n: [
      [CL.BUTT, 2.6 + boxy],
      [-300, 2.6 + boxy],
      [-236, 3.6 + boxy],
      [0, 3.6 + boxy],
      [40, 3.2 + boxy],
      [tip, 3.2 + boxy],
    ],
    nb: [
      [CL.BUTT, 2.3 + boxy],
      [-300, 2.2 + boxy],
      [-236, 3 + boxy],
      [0, 3 + boxy],
      [40, 2.4 + boxy],
      [tip, 2.4 + boxy],
    ],
    taper: 0.1,
  };
}

function targetTable(tip: number): LoftStock {
  return {
    x0: CL.BUTT,
    x1: tip,
    top: [
      [CL.BUTT, -8],
      [-490, -2],
      [-400, 0],
      [-350, -2],
      [-316, -10],
      [-290, -22],
      [-264, -24],
      [-248, -15],
      [-240, -4],
      [-230, -3],
      [tip - 16, -3],
      [tip, -7],
    ],
    bot: [
      [CL.BUTT, -152],
      [-480, -138],
      [-420, -118],
      [-350, -97],
      [-314, -90],
      [-298, -96],
      [-284, -110],
      [-268, -116],
      [-252, -106],
      [-240, -82],
      [-230, -58],
      [-218, -52],
      [0, -52],
      [60, -53],
      [tip - 24, -51],
      [tip, -38],
    ],
    hw: [
      [CL.BUTT, 20],
      [-460, 21.5],
      [-380, 19.5],
      [-320, 16],
      [-282, 15],
      [-252, 16.5],
      [-238, 21.5],
      [-120, 23.5],
      [0, 25],
      [60, 27.5],
      [tip - 24, 27.5],
      [tip, 23],
    ],
    n: [
      [CL.BUTT, 2.8],
      [-300, 2.8],
      [-236, 3.8],
      [tip, 3.8],
    ],
    nb: [
      [CL.BUTT, 2.4],
      [-300, 2.3],
      [-236, 3.2],
      [0, 3.4],
      [60, 4.2],
      [tip, 4.2],
    ],
    taper: 0.06,
  };
}

const PRECISION_BUTT = -520;

function precisionTable(tip: number): LoftStock {
  return {
    x0: PRECISION_BUTT,
    x1: tip,
    top: [
      [PRECISION_BUTT, -6],
      [-470, -5],
      [-380, -5],
      [-340, -9],
      [-306, -20],
      [-276, -26],
      [-252, -16],
      [-240, -4],
      [-230, -3],
      [tip - 16, -3],
      [tip, -8],
    ],
    bot: [
      [PRECISION_BUTT, -142],
      [-470, -134],
      [-410, -112],
      [-360, -92],
      [-322, -84],
      [-304, -92],
      [-292, -114],
      [-282, -136],
      [-266, -142],
      [-248, -140],
      [-238, -124],
      [-229, -92],
      [-222, -62],
      [-214, -52],
      [0, -52],
      [tip - 24, -52],
      [tip, -40],
    ],
    hw: [
      [PRECISION_BUTT, 20],
      [-420, 20],
      [-340, 17],
      [-300, 15],
      [-266, 15],
      [-240, 17.5],
      [-220, 22.5],
      [0, 24],
      [tip - 20, 24],
      [tip, 21],
    ],
    n: [
      [PRECISION_BUTT, 4.4],
      [tip, 4.4],
    ],
    nb: [
      [PRECISION_BUTT, 3.6],
      [-300, 3],
      [-220, 4.2],
      [tip, 4.6],
    ],
    taper: 0.12,
  };
}

function loftTable(style: StockStyle, tip: number): LoftStock {
  if (style === "target") return targetTable(tip);
  if (style === "precision") return precisionTable(tip);
  return walnutTable(tip, style === "synthetic" ? 0.6 : 0);
}

function loftSection(s: LoftStock) {
  const top = curve(s.top);
  const bot = curve(s.bot);
  const hw = curve(s.hw);
  const n = curve(s.n);
  const nb = curve(s.nb);
  return (x: number): Section => ({
    top: top(x),
    bot: bot(x),
    hw: hw(x),
    n: n(x),
    nb: nb(x),
    taper: s.taper,
  });
}

/** Chassis forend section: an open box round the barrel and op rod. */
const CHASSIS_FORE = { hw: 27, bot: -46, top: CL.SCOUT_TOP - 9 };
/** Chassis butt line, for the rear sling swivel. */
const chassisBottom = curve([
  [-544, -140],
  [-524, -140],
  [-470, -90],
  [-430, -38],
]);

/** Where the bottom of the stock is at x (sling swivels, bipod mounts). */
export function stockBottom(style: StockStyle, tip: number, x: number): number {
  if (style === "chassis") {
    if (x > -40) return CHASSIS_FORE.bot;
    return chassisBottom(x);
  }
  return curve(loftTable(style, tip).bot)(x);
}
/** Top and half-width of the stock at x, for cheek pads. */
export function stockSection(
  style: StockStyle,
  tip: number,
  x: number
): Section {
  return loftSection(loftTable(style, tip))(x);
}

/** Rear sling swivel position along the butt. */
export const REAR_SWIVEL_X: Record<StockStyle, number> = {
  walnut: -440,
  synthetic: -440,
  target: -440,
  precision: -440,
  chassis: -500,
};
/** Where the butt's comb peaks, for cheek pads. */
export const COMB_X = -420;

/** Cut the action's footprint out of a stock. */
/** The inlet at x: half-width of the opening at the top and the floor height. */
function inletAt(
  x: number,
  tip: number,
  top: number
): { cw: number; floor: number; p: number } {
  if (x < CL.RX0 - 0.3 || x > tip + 1) return { cw: 0, floor: 1e9, p: 2 };
  // flat-floored pocket the receiver body drops into
  if (x < CL.RING_X0) return { cw: 15.6, floor: CL.REC_BOTTOM - 1.5, p: 7 };
  // round channels for the receiver ring and then the barrel and op rod
  const r = x < 0 ? CL.RING_R + 0.5 : 16.2;
  return { cw: Math.sqrt(Math.max(0, r * r - top * top)), floor: -r, p: 2 };
}

/**
 * One cross-section of a stock: the superelliptic outside, with the inlet
 * opening in the top running down to its floor and back up. Every ring has
 * the same point count, so the loft skins straight through the changes.
 */
function stockRing(x: number, s: Section, tip: number): Vec3[] {
  const N1 = 16;
  const M = 14;
  const cy = (s.top + s.bot) / 2;
  const hh = (s.top - s.bot) / 2;
  const P = (t: number): Vec3 => {
    const c = Math.cos(t);
    const si = Math.sin(t);
    const e = si >= 0 ? s.n : s.nb;
    const w = si < 0 ? 1 - s.taper * -si : 1;
    return [x, cy + sp(si, 2 / e) * hh, sp(c, 2 / e) * s.hw * w];
  };
  const inl = inletAt(x, tip, s.top);
  const cw = Math.min(inl.cw, s.hw * 0.96);
  const tc =
    cw > 0.01 ? Math.acos(Math.min(1, (cw / s.hw) ** (s.n / 2))) : Math.PI / 2;
  const out: Vec3[] = [];
  for (let i = 0; i <= N1; i++)
    out.push(P(-Math.PI / 2 + ((tc + Math.PI / 2) * i) / N1));
  const yEdge = out[N1][1];
  const floor = Math.min(inl.floor, yEdge - 0.01);
  for (let a = 1; a < M; a++) {
    const ang = (-Math.PI * a) / M;
    out.push([
      x,
      yEdge - (yEdge - floor) * Math.abs(Math.sin(ang)) ** (2 / inl.p),
      cw * sp(Math.cos(ang), 2 / inl.p),
    ]);
  }
  const t0 = Math.PI - tc;
  for (let i = 0; i < N1; i++)
    out.push(P(t0 + ((1.5 * Math.PI - t0) * i) / N1));
  return out;
}

function loftStock(
  style: Exclude<StockStyle, "chassis">,
  tip: number
): PartGeo {
  const s = loftTable(style, tip);
  const sec = loftSection(s);
  const xs = [
    ...range(s.x0, -330, 12),
    ...range(-325, -246, 5),
    ...range(-240, s.x1 - 12, 12),
    ...range(s.x1 - 9, s.x1, 3),
    // paired rings make the steps where the inlet changes shape
    CL.RX0 - 0.6,
    CL.RX0,
    CL.RING_X0 - 0.4,
    CL.RING_X0 + 0.4,
    -0.4,
    0.4,
  ]
    .filter((x) => x >= s.x0 && x <= s.x1)
    .sort((a, b) => a - b)
    .filter((x, i, a) => i === 0 || x - a[i - 1] > 0.2);
  const mat: MatKey = "furniture";
  const k = new Kit().add(mat, loft(xs.map((x) => stockRing(x, sec(x), tip))));
  // dark surrounds where the magazine and trigger guard pass through the
  // stock: the shadow of the well opening, without cutting the wood
  const bot = curve(s.bot);
  const ym = bot((CL.MAG_X0 + CL.MAG_X1) / 2);
  const yg = bot(CL.TRIGGER_X);
  k.add(
    "black",
    rbox(CL.MAG_X0 - 1.6, CL.MAG_X1 + 1.6, ym - 0.4, ym + 3, -12.4, 12.4, 1),
    rbox(-213, -127, yg - 0.4, yg + 2.5, -6.2, 6.2, 1)
  );
  if (style === "precision") {
    // adjustable cheek riser on two posts, its lock knob on the left
    k.add(
      "furniture",
      extrudeXY(
        poly(
          [
            [-478, 3],
            [-470, 15],
            [-354, 15],
            [-338, 3],
          ],
          6
        ),
        -15,
        15,
        5,
        3
      )
    );
    k.add(
      "steel",
      cylY(3.6, -8, 4, -380, 0, 14),
      cylY(3.6, -8, 4, -456, 0, 14)
    );
    k.add("black", knobZ(7, -26, -18, -418, -14, 14));
    // M-LOK-free flat forend with a row of grip texture panels
    for (const x of [60, 110, 160]) {
      if (x < tip - 40) {
        k.add("polymer", rbox(x - 18, x + 18, -38, -22, 23.6, 24.6, 1));
        k.add("polymer", rbox(x - 18, x + 18, -38, -22, -24.6, -23.6, 1));
      }
    }
  }
  if (style === "walnut") {
    // inletted steel plate under the grip where the guard latches
    k.add("metal", rbox(-232, -216, -51, -47.5, -7, 7, 1));
  }
  return k.build();
}

export const CHASSIS_BUTT = -548;

function chassisStock(tip: number): PartGeo {
  const k = new Kit();
  const B = CL.REC_BOTTOM;
  // centre section: the receiver drops into a pocket open at the top
  const centre = poly([
    [-22, -46, 3],
    [22, -46, 3],
    [22, 2, 1.5],
    [15.8, 2, 0],
    [15.8, B - 1.5, 0],
    [-15.8, B - 1.5, 0],
    [-15.8, 2, 0],
    [-22, 2, 1.5],
  ]);
  let mid = extrudeZY(centre, CL.RX0 - 4, 0, 1.2);
  mid = cut(
    mid,
    merge([
      box(CL.MAG_X0 - 1, CL.MAG_X1 + 3, -60, B, -11.3, 11.3),
      box(CL.TH_X0 - 6, CL.TH_X1 - 2, -60, -12, -11.8, 11.8),
    ])
  );
  k.add("black", mid);
  // flared magazine well
  k.add(
    "black",
    extrudeXZ(
      withHoles(
        rect(CL.MAG_X0 - 7, CL.MAG_X1 + 9, -16, 16, 4),
        rect(CL.MAG_X0 - 1, CL.MAG_X1 + 3, -11.3, 11.3, 1)
      ),
      -64,
      -45,
      1.2
    )
  );
  // forend: a box section round barrel and op rod, M-LOK slots on three faces
  const F = CHASSIS_FORE;
  const fore = withHoles(
    poly(
      [
        [-F.hw, F.bot, 4],
        [F.hw, F.bot, 4],
        [F.hw, F.top - 6, 4],
        [F.hw - 6, F.top, 3],
        [-F.hw + 6, F.top, 3],
        [-F.hw, F.top - 6, 4],
      ],
      0
    ),
    poly(
      [
        [-F.hw + 5, F.bot + 6],
        [F.hw - 5, F.bot + 6],
        [F.hw - 5, F.top - 5],
        [-F.hw + 5, F.top - 5],
      ],
      6
    )
  );
  let forend = extrudeZY(fore, -1, tip, 1.5);
  const slots: Geo[] = [];
  for (let x = 30; x < tip - 24; x += 40) {
    slots.push(
      box(x - 16, x + 16, -26.7, -19.3, F.hw - 6, F.hw + 2),
      box(x - 16, x + 16, -26.7, -19.3, -F.hw - 2, -F.hw + 6)
    );
    if (x > 50)
      slots.push(box(x - 16, x + 16, F.bot - 2, F.bot + 7, -3.7, 3.7));
  }
  forend = cut(forend, merge(slots));
  k.add("black", forend);
  k.add(
    "black",
    picatinny(CL.SCOUT_X0, tip - 6, CL.SCOUT_TOP, {
      neck: 9,
      phase: CL.RAIL_PHASE,
    })
  );
  // pistol grip just behind the trigger guard
  k.add(
    "furniture",
    extrudeXY(
      poly(
        [
          [-214, -46, 0],
          [-220, -66, 6],
          [-226, -84, 8],
          [-236, -112, 6],
          [-242, -136, 6],
          [-246, -146, 4],
          [-272, -148, 4],
          [-274, -136, 6],
          [-264, -100, 10],
          [-256, -66, 8],
          [-252, -46, 0],
        ],
        4
      ),
      -14,
      14,
      5,
      3
    )
  );
  // receiver extension tube and the collapsible stock riding on it
  k.add("black", cylX(14.6, -470, CL.RX0 - 3, -22, 0, 32));
  k.add("black", rbox(-262, CL.RX0 - 3, -46, -4, -18, 18, 3));
  k.add(
    "furniture",
    extrudeXY(
      poly(
        [
          [-420, -6, 6],
          [CHASSIS_BUTT + 8, -6, 4],
          [CHASSIS_BUTT + 6, -12, 2],
          [CHASSIS_BUTT + 6, -138, 3],
          [-524, -142, 8],
          [-470, -90, 12],
          [-430, -40, 8],
          [-410, -38, 4],
        ],
        4
      ),
      -16,
      16,
      4,
      3
    ),
    // cheek weld on top of the stock
    extrudeXY(
      poly(
        [
          [-430, -6],
          [-438, 6],
          [-526, 8],
          [-534, -6],
        ],
        6
      ),
      -15,
      15,
      5,
      3
    )
  );
  // adjustment lever under the stock
  k.add("black", rbox(-470, -440, -44, -36, -5, 5, 2));
  // QD cups on the stock adaptor
  k.add(
    "steel",
    cylZ(5.5, 18, 20, -250, -26, 18),
    cylZ(5.5, -20, -18, -250, -26, 18)
  );
  return k.build();
}

export function stock(style: StockStyle, tip: number): PartGeo {
  return style === "chassis" ? chassisStock(tip) : loftStock(style, tip);
}

/** Steel butt plate (walnut, synthetic) or rubber pad (target, precision, chassis). */
export function buttPlate(style: StockStyle, tip: number): PartGeo {
  if (style === "chassis") {
    return new Kit()
      .add(
        "rubber",
        extrudeXY(
          poly(
            [
              [CHASSIS_BUTT + 7, -4],
              [CHASSIS_BUTT, -6],
              [CHASSIS_BUTT, -140],
              [CHASSIS_BUTT + 7, -142],
            ],
            3
          ),
          -17,
          17,
          4,
          3
        )
      )
      .build();
  }
  const x0 = style === "precision" ? PRECISION_BUTT : CL.BUTT;
  const base = loftSection(loftTable(style, tip))(x0);
  if (style === "walnut" || style === "synthetic") {
    const thick = 6;
    const sec = (x: number): Section => {
      const t = (x0 - x) / thick;
      const r = t > 0.6 ? (2.2 * (t - 0.6)) / 0.4 : 0;
      return {
        ...base,
        top: base.top + 0.6 - r,
        bot: base.bot - 0.6 + r,
        hw: base.hw + 0.5 - r,
      };
    };
    const k = new Kit().add(
      "metal",
      loftX(range(x0 - thick, x0, 1.5).reverse(), sec, 34)
    );
    // trap door to the cleaning kit compartment, and the serrated face
    const cy = (base.top + base.bot) / 2;
    k.add(
      "metal",
      rbox(x0 - thick - 0.8, x0 - thick + 0.6, cy - 10, cy + 34, -11, 11, 3)
    );
    for (let i = 0; i < 12; i++) {
      const y = base.bot + 14 + i * 9;
      if (y < base.top - 4)
        k.add(
          "metal",
          box(x0 - thick - 0.5, x0 - thick + 0.2, y, y + 1.2, -15, 15)
        );
    }
    k.add("steel", cylX(2.2, x0 - thick - 1.1, x0 - thick, cy + 28, 0, 12));
    return k.build();
  }
  const pad = 22;
  const sec = (x: number): Section => {
    const t = (x0 - x) / pad;
    const r =
      t > 0.45
        ? 6 * (1 - Math.sqrt(Math.max(0, 1 - ((t - 0.45) / 0.55) ** 2)))
        : 0;
    return {
      ...base,
      top: base.top - r - 0.4,
      bot: base.bot + r + 0.4,
      hw: base.hw - r * 0.8,
    };
  };
  const k = new Kit().add(
    "rubber",
    loftX(range(x0 - pad, x0, 2.2).reverse(), sec, 34)
  );
  if (style === "precision") {
    // length-of-pull spacers and the height-adjust plate
    for (const x of [x0 - 1, x0 - 4.5]) {
      k.add(
        "polymer",
        loftX(
          [x - 2.4, x],
          (xx) => ({
            ...sec(xx),
            top: base.top,
            bot: base.bot,
            hw: base.hw + 0.4,
          }),
          34
        )
      );
    }
  }
  return k.build();
}

export function ferrule(
  style: Exclude<StockStyle, "chassis">,
  tip: number
): PartGeo {
  const sec0 = loftSection(loftTable(style, tip));
  const sec = (x: number): Section => {
    const s = sec0(x);
    return { ...s, top: Math.min(s.top, -9), bot: s.bot - 0.7, hw: s.hw + 0.7 };
  };
  return new Kit()
    .add("metal", loftX(range(tip - 12, tip + 0.8, 3), sec, 34))
    .build();
}

export function rearSwivel(): PartGeo {
  return new Kit()
    .add(
      "steel",
      rbox(-14, 14, -1.5, 1, -7, 7, 2),
      cylY(2.6, -8, -1, 0, 0, 10),
      rbox(-3, 3, -9, -6, -5, 5, 1),
      cylY(1.6, -16, -7, 0, -15.5, 10),
      cylY(1.6, -16, -7, 0, 15.5, 10),
      cylZ(1.7, -17, 17, 0, -16, 12)
    )
    .build();
}

export function forendStud(): PartGeo {
  return new Kit()
    .add(
      "steel",
      cylY(5.4, -1.2, 0.8, 0, 0, 16),
      cylY(2.8, -9, -1, 0, 0, 10),
      extrudeXY(
        withHoles(circle(0, -10, 4.4), circle(0, -10, 2)),
        -2.3,
        2.3,
        0.5,
        1
      )
    )
    .build();
}

/** Short Picatinny section under the forend for a bipod: on a forend stud, or in M-LOK slots. */
export function bipodRail(mlok: boolean): PartGeo {
  const k = new Kit();
  const depth = mlok ? 3 : 11;
  k.add(
    "black",
    rbox(-22, 22, -depth, 0.8, -10.5, 10.5, 1.5),
    picatinny(-20, 20, depth + 9, { roll: 180, phase: 0, neck: 9 })
  );
  if (!mlok) k.add("steel", cylZ(2.6, -12.4, 12.4, 0, -5.5, 12));
  else
    k.add("steel", cylY(3, -1, 0.6, -13, 0, 10), cylY(3, -1, 0.6, 13, 0, 10));
  return k.build();
}
export const bipodRailDepth = (mlok: boolean) => (mlok ? 12 : 20);

/* ------------------------------------------------------------------ */
/* sling and cheek pads                                                */
/* ------------------------------------------------------------------ */

export type SlingStyle = "leather" | "nylon";

/** A strap hanging between two swivel bars (gun space). */
/**
 * Rings for a strap following a curve in the side plane. Near the swivels the
 * strap's width runs across the gun (round the swivel bar); away from them it
 * turns a quarter twist and hangs face-on, as a real sling does.
 */
function strapRings(
  pts: Pt[],
  halfW: number,
  halfT: number,
  i0: number,
  i1: number,
  off = 0
): Vec3[][] {
  const n = pts.length - 1;
  const smooth = (e0: number, e1: number, t: number) => {
    const u = Math.min(1, Math.max(0, (t - e0) / (e1 - e0)));
    return u * u * (3 - 2 * u);
  };
  const rings: Vec3[][] = [];
  for (let i = i0; i <= i1; i++) {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(n, i + 1)];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const l = Math.hypot(dx, dy);
    const nx = -dy / l;
    const ny = dx / l;
    const t = i / n;
    const th = (Math.PI / 2) * smooth(0, 0.14, t) * smooth(1, 0.86, t);
    const c = Math.cos(th);
    const sn = Math.sin(th);
    // width direction and thickness direction, both across the curve
    const W: Vec3 = [sn * nx, sn * ny, c];
    const T: Vec3 = [c * nx, c * ny, -sn];
    // the slack middle hangs off to the left of the magazine
    const side = -14 * smooth(0.08, 0.3, t) * smooth(0.92, 0.7, t);
    const o: Vec3 = [
      pts[i][0] + T[0] * off,
      pts[i][1] + T[1] * off,
      T[2] * off + side,
    ];
    const prof: Pt[] = [
      [halfW, halfT * 0.5],
      [halfW - halfT * 0.5, halfT],
      [-halfW + halfT * 0.5, halfT],
      [-halfW, halfT * 0.5],
      [-halfW, -halfT * 0.5],
      [-halfW + halfT * 0.5, -halfT],
      [halfW - halfT * 0.5, -halfT],
      [halfW, -halfT * 0.5],
    ];
    rings.push(
      prof.map(
        ([u, v]): Vec3 => [
          o[0] + W[0] * u + T[0] * v,
          o[1] + W[1] * u + T[1] * v,
          o[2] + W[2] * u + T[2] * v,
        ]
      )
    );
  }
  return rings;
}

export function sling(style: SlingStyle, rear: Pt, front: Pt): PartGeo {
  const sag = style === "leather" ? 46 : 34;
  const n = 48;
  const halfT = style === "leather" ? 1.6 : 1.1;
  const halfW = 15.5;
  const pts: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    pts.push([
      rear[0] + (front[0] - rear[0]) * t,
      rear[1] + (front[1] - rear[1]) * t - sag * Math.sin(Math.PI * t),
    ]);
  }
  const mat: MatKey = style === "leather" ? "bakelite" : "polymer";
  const k = new Kit().add(mat, loft(strapRings(pts, halfW, halfT, 0, n)));
  // loops round the swivel bars
  for (const p of [rear, front]) {
    k.add(
      mat,
      extrudeXY(
        withHoles(circle(p[0], p[1], 4.4), circle(p[0], p[1], 2.2)),
        -halfW,
        halfW,
        0.6,
        2
      )
    );
  }
  const idx = (t: number) => Math.round(t * n);
  const band = (t: number, w: number, th: number, off = 0) =>
    loft(strapRings(pts, w, th, idx(t) - 1, idx(t) + 1, off));
  if (style === "leather") {
    // brass keepers and hook of an M1907-pattern sling, and the doubled tail
    k.add(
      "brass",
      band(0.22, halfW + 1, halfT + 1.6),
      band(0.3, halfW + 1, halfT + 1.6)
    );
    k.add(mat, band(0.75, halfW + 1.4, halfT + 2.6));
    k.add(
      mat,
      loft(
        strapRings(pts, halfW - 1, halfT, idx(0.3), idx(0.72), -2 * halfT - 0.4)
      )
    );
  } else {
    // ladder-lock adjuster
    k.add("polymer", band(0.4, halfW + 2, halfT + 3));
    k.add("steel", band(0.4, halfW + 2.6, halfT + 0.8));
  }
  return k.build();
}

export type CheekStyle = "leather" | "riser";

export function cheekPad(
  style: CheekStyle,
  stockStyle: StockStyle,
  tip: number
): PartGeo {
  const base = loftSection(loftTable(stockStyle, tip));
  const x0 = -488;
  const x1 = -352;
  const k = new Kit();
  if (style === "leather") {
    // a leather sleeve over the comb, raised on the left where the cheek rests
    const sec = (x: number): Section => {
      const s = base(x);
      const t = (x - x0) / (x1 - x0);
      const lift = 6 * Math.sin(Math.PI * Math.min(1, Math.max(0, t)));
      return {
        top: s.top + 2.6 + lift,
        bot: s.top - 62,
        hw: s.hw + 2.4 + lift * 0.3,
        n: 2.6,
        nb: 2.2,
        taper: 0,
      };
    };
    k.add("bakelite", loftX(range(x0, x1, 8), sec, 34));
    // lacing along the right side
    for (let x = x0 + 10; x < x1 - 8; x += 12) {
      const s = base(x);
      const y = s.top - 26;
      k.add(
        "rubber",
        rotX(box(x - 6, x + 6, y - 0.6, y + 0.6, s.hw + 4.6, s.hw + 5.6), 0)
      );
      k.add(
        "rubber",
        rotZ(box(x - 7, x + 7, y - 0.6, y + 0.6, s.hw + 4.6, s.hw + 5.6), 35, [
          x,
          y,
          0,
        ])
      );
    }
  } else {
    // nylon riser strapped round the butt with an ammo pouch on the right
    const sec = (x: number): Section => {
      const s = base(x);
      return {
        top: s.top + 22,
        bot: s.top - 4,
        hw: s.hw - 1,
        n: 3.2,
        nb: 3.2,
        taper: 0,
      };
    };
    k.add("polymer", loftX(range(x0 + 6, x1 - 6, 10), sec, 30));
    for (const xc of [x0 + 26, x1 - 26]) {
      const band = (x: number): Section => {
        const s = base(x);
        return { ...s, top: s.top + 0.9, bot: s.bot - 0.9, hw: s.hw + 0.9 };
      };
      k.add("polymer", loftX([xc - 10, xc + 10], band, 34));
    }
    const xc = (x0 + x1) / 2;
    const s = base(xc);
    const py = s.top - 42;
    k.add(
      "polymer",
      rbox(x0 + 30, x1 - 30, py - 16, py + 16, s.hw, s.hw + 6, 2)
    );
    for (let i = 0; i < 5; i++) {
      const x = x0 + 40 + i * 14;
      k.add("brass", cylY(5.9, py + 14, py + 22, x, s.hw + 5.2, 16));
      k.add("copper", cylY(3.9, py + 22, py + 30, x, s.hw + 5.2, 12, 1.2));
      k.add(
        "polymer",
        rbox(x - 7, x + 7, py + 8, py + 15, s.hw + 3, s.hw + 12, 1.5)
      );
    }
  }
  return k.build();
}

/* ------------------------------------------------------------------ */
/* receiver side-mount bases                                           */
/* ------------------------------------------------------------------ */

export type MountStyle = "sa" | "sadlak" | "bassett";

export interface MountSpec {
  x0: number;
  x1: number;
  top: number;
  mat: MatKey;
}

export const MOUNTS: Record<MountStyle, MountSpec> = {
  sa: { x0: -232, x1: -20, top: 60, mat: "black" },
  sadlak: { x0: -186, x1: -24, top: 55, mat: "steel" },
  bassett: { x0: -180, x1: -50, top: 50, mat: "black" },
};
/** The usable length of each mount's rail (slot centres must stay inside). */
export const mountRail = (m: MountSpec): [number, number] => [
  m.x0 + 4,
  m.x1 - 4,
];

/**
 * Side mount: a plate that bolts to the boss on the left of the receiver and
 * arches over the action to carry a Picatinny rail on the bore line.
 */
export function mount(style: MountStyle): PartGeo {
  const m = MOUNTS[style];
  const deckB = m.top - 9 - (style === "sadlak" ? 5 : 4);
  const zL = -CL.REC_HALF - 2.6;
  const plateZ = style === "sadlak" ? 7 : 5;
  const k = new Kit();
  // side plate on the left of the receiver, cut back where the op rod and
  // the clip guide need room
  const pa = Math.max(m.x0 + 6, -190);
  const plate = poly(
    [
      [pa, deckB + 2, 3],
      [m.x1 - 4, deckB + 2, 3],
      [m.x1 - 14, 8, 6],
      [-150, -1, 4],
      [-190, -1, 4],
      [-190, deckB - 4, 0],
    ],
    0
  );
  k.add(m.mat, extrudeXY(plate, zL - plateZ, zL, 1.2, 3));
  // cap screws along the plate that clamp the deck to it
  for (const x of [m.x0 + 22, (m.x0 + m.x1) / 2, m.x1 - 22]) {
    if (x > -186) {
      k.add(
        "steel",
        cylZ(2.8, zL - plateZ - 1.2, zL - plateZ, x, deckB - 3, 16)
      );
      k.add(
        "black",
        cylZ(1.2, zL - plateZ - 1.3, zL - plateZ - 1.1, x, deckB - 3, 6)
      );
    }
  }
  // deck that bridges across to the rail
  k.add(m.mat, rbox(m.x0, m.x1, deckB, m.top - 8.6, zL - plateZ, 11, 2, 3));
  k.add(
    m.mat,
    picatinny(m.x0 + 2, m.x1 - 2, m.top, { neck: 9.2, phase: CL.RAIL_PHASE })
  );
  // the big screw into the receiver boss, plus a stripper clip guide screw
  if (style === "sadlak") {
    k.add(
      "steel",
      prismX(7.4, 0, 6, 6)
        .rotateY(Math.PI / 2)
        .translate(MOUNT_BOSS_X, 4, zL - plateZ)
    );
  } else {
    k.add(
      "steel",
      knobZ(6.4, zL - plateZ - 9, zL - plateZ, MOUNT_BOSS_X, 4, 16)
    );
  }
  k.add(
    "steel",
    cylZ(3.4, zL - plateZ - 1.6, zL - plateZ, m.x1 - 26, deckB - 2, 14)
  );
  if (style === "sa") {
    // lightening windows in the long aluminium deck
    for (const x of [-170, -120, -70]) {
      k.add(
        "aluminum",
        rbox(
          x - 14,
          x + 14,
          deckB + 2,
          deckB + 5.4,
          zL - plateZ - 0.3,
          zL - plateZ + 0.2,
          2
        )
      );
    }
  }
  return k.build();
}

/* ------------------------------------------------------------------ */
/* scopes and rings                                                    */
/* ------------------------------------------------------------------ */

export type ScopeKind = "vxf" | "dbt" | "lpvo";

export interface ScopeSpec {
  tubeR: number;
  /** ring centre height above the rail top */
  h: number;
  /** ring positions along the scope, measured from the eyepiece face */
  rings: [number, number];
  len: number;
  /** radius of the objective bell */
  bell: number;
}

export const SCOPES: Record<ScopeKind, ScopeSpec> = {
  vxf: { tubeR: 12.7, h: 26, rings: [118, 208], len: 315, bell: 23.6 },
  dbt: { tubeR: 15, h: 30, rings: [125, 225], len: 340, bell: 27 },
  lpvo: { tubeR: 15, h: 24, rings: [118, 198], len: 267, bell: 18.5 },
};
/** Where the eyepiece wants to sit for eye relief behind a cheek on the comb. */
export const OCULAR_X = -330;

/** Scope in its own frame: the eyepiece face is x = 0, the tube axis is y = z = 0. */
export function scope(kind: ScopeKind): PartGeo {
  const k = new Kit();
  const lensAt = (r: number, x: number) =>
    cylX(r, x - 0.35, x + 0.35, 0, 0, 32);
  if (kind === "vxf") {
    k.add(
      "black",
      latheX(
        [
          [12, 0],
          [12, 16],
          [0, 16],
          [0, 18.6],
          [1.4, 19.5],
          [52, 19.5],
          [56, 18.2],
          [60, 17.6],
          [78, 17.6],
          [80, 16.4],
          [95, 12.7],
          [236, 12.7],
          [264, 23.6],
          [312, 23.6],
          [315, 22.6],
          [315, 20.5],
          [302, 20.5],
          [302, 0],
        ],
        0,
        0,
        48
      ),
      knobX(17.6, 61, 77, 30, 0.6),
      rbox(140, 176, -15.5, 15.5, -15.5, 15.5, 6, 3),
      knobY(10.5, 15, 31, 158, 24),
      tr(rotY(knobX(10.5, 15, 29, 24), -90), 158, 0, 0)
    );
    k.add("gold", tubeX(23.8, 23.3, 295, 298.5, 0, 0, 48));
    k.add("white", box(69, 70.4, 17.8, 18.5, -0.8, 0.8));
    k.add(
      "lensDark",
      cylX(16, 11.2, 11.8, 0, 0, 32),
      cylX(20.4, 301.2, 301.8, 0, 0, 32)
    );
    k.add("glass", lensAt(16.2, 4), lensAt(20.6, 310));
  } else if (kind === "dbt") {
    k.add(
      "black",
      latheX(
        [
          [14, 0],
          [14, 18.5],
          [0, 18.5],
          [0, 21],
          [1.5, 22],
          [62, 22],
          [66, 20.5],
          [92, 20.5],
          [94, 19.4],
          [108, 15],
          [262, 15],
          [292, 27],
          [337, 27],
          [340, 26],
          [340, 24],
          [327, 24],
          [327, 0],
        ],
        0,
        0,
        48
      ),
      knobX(20.5, 68, 90, 36, 0.8),
      rotX(rbox(76, 84, 20, 31, -2.5, 2.5, 1), -40),
      rbox(150, 200, -18, 18, -18, 18, 7, 3),
      // exposed turrets and the side focus
      cylY(13, 17, 22, 175, 0, 32),
      knobY(15, 22, 40, 175, 30),
      tr(rotY(knobX(15, 17, 36, 30), -90), 175, 0, 0),
      tr(rotY(knobX(17, -38, -17, 34), -90), 175, 0, 0)
    );
    k.add("white", box(174.4, 175.6, 40, 40.4, -0.6, 0.6));
    k.add(
      "lensDark",
      cylX(18.5, 13.2, 13.8, 0, 0, 32),
      cylX(24, 326.2, 326.8, 0, 0, 32)
    );
    k.add("glass", lensAt(18.6, 5), lensAt(24.1, 336));
  } else {
    k.add(
      "black",
      latheX(
        [
          [12, 0],
          [12, 18.5],
          [0, 18.5],
          [0, 21],
          [1.5, 22],
          [58, 22],
          [62, 20.5],
          [86, 20.5],
          [88, 19.2],
          [100, 15],
          [222, 15],
          [232, 18.5],
          [264, 18.5],
          [267, 17.6],
          [267, 15.5],
          [255, 15.5],
          [255, 0],
        ],
        0,
        0,
        48
      ),
      knobX(20.5, 64, 85, 36, 0.8),
      rotX(rbox(72, 80, 19, 31, -2.5, 2.5, 1), -40),
      rbox(135, 170, -17.5, 17.5, -17.5, 17.5, 7, 3),
      knobY(11.5, 17, 30, 152, 24),
      tr(rotY(knobX(11.5, 17, 28, 24), -90), 152, 0, 0),
      tr(rotY(knobX(11.5, -28, -17, 24), -90), 152, 0, 0)
    );
    k.add("white", box(74, 75.4, 20.6, 21.3, -0.8, 0.8));
    k.add(
      "lensDark",
      cylX(18.5, 11.2, 11.8, 0, 0, 32),
      cylX(15.5, 254.2, 254.8, 0, 0, 32)
    );
    k.add("glass", lensAt(18.6, 4), lensAt(15.6, 263));
  }
  return k.build();
}

/** Picatinny scope ring in its own frame: rail top y = 0, centred on x = 0. */
export function scopeRing(tubeR: number, h: number): PartGeo {
  const R = tubeR + 3.6;
  const outline: Pt[] = [[13.2, 4], ...arc(0, h, R, -35, 215, 28), [-13.2, 4]];
  const body = extrudeZY(
    withHoles(poly(outline), circle(0, h, tubeR)),
    -10,
    10,
    0.8
  );
  const k = new Kit().add("black", railClamp(20, 4.6), body);
  for (const side of [1, -1]) {
    const z0 = side > 0 ? R - 1.5 : -R - 4.5;
    k.add("black", rbox(-8, 8, h - 2.6, h + 2.6, z0, z0 + 6, 1));
    k.add(
      "steel",
      cylY(2.3, h + 2.6, h + 4, -4.4, side * (R + 1.5), 12),
      cylY(2.3, h + 2.6, h + 4, 4.4, side * (R + 1.5), 12)
    );
    k.add(
      "black",
      cylY(1.1, h + 3.9, h + 4.1, -4.4, side * (R + 1.5), 6),
      cylY(1.1, h + 3.9, h + 4.1, 4.4, side * (R + 1.5), 6)
    );
  }
  return k.build();
}
