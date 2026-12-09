/**
 * Bolt-action rifle part geometry (Remington 700-pattern short action).
 *
 * Datum: x = 0 is the front face of the receiver (the recoil lug sits between
 * it and the barrel shoulder), the bore is y = 0 / z = 0, +X to the muzzle,
 * +Z the shooter's right. The receiver runs back to x = BA.RX0 and the
 * one-piece Picatinny base has its top at y = BA.RAIL_TOP. Stocks are built
 * around the barreled action in gun space and end at the recoil pad near
 * x = -505, so a 22" build is about 1,060 mm overall. Illustrative stand-in
 * models: proportions follow the real pattern, the details are not CAD.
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
  type MatKey,
  merge,
  mirrorZ,
  norm,
  type PartGeo,
  type Pt,
  picatinny,
  poly,
  railClamp,
  rbox,
  rect,
  rotX,
  rotY,
  rotZ,
  slot,
  THREE,
  tr,
  tubeX,
  type Vec3,
  withHoles,
} from "./kit";

export const BA = {
  /** rear face of the receiver */
  RX0: -216,
  /** receiver radius (1.36" round action) */
  RR: 17.4,
  /** top of the one-piece Picatinny base */
  RAIL_TOP: 30,
  /** base rail extent */
  RAIL_X0: -206,
  RAIL_X1: -6,
  /** barrel shoulder: front face of the recoil lug */
  SHOULDER: 6.35,
  /** stock belly under the action, where the bottom metal sits */
  BELLY: -50,
  /** rear face of the recoil pad */
  BUTT: -505,
};

/* ------------------------------------------------------------------ */
/* helpers                                                             */
/* ------------------------------------------------------------------ */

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

interface Section {
  top: number;
  bot: number;
  hw: number;
  /** superellipse exponent of the upper and lower halves (2 = ellipse, higher = boxier) */
  n: number;
  nb: number;
  /** how much narrower the bottom is than the widest point (0..1) */
  taper: number;
  /** how much narrower the top is (a comb that tapers to the cheek) */
  tt?: number;
  /** extra width on the right side only (a palm swell for the firing hand) */
  swell?: number;
}

const sp = (v: number, e: number) => Math.sign(v) * Math.abs(v) ** e;

/**
 * Closed solid swept along X through superelliptic cross-sections. Stocks
 * change width, depth and squareness continuously, which no extrusion can do.
 */
function loftX(
  xs: number[],
  sec: (x: number) => Section,
  seg = 30
): BufferGeometry {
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
      const w = si < 0 ? 1 - s.taper * -si : 1 - (s.tt ?? 0) * si;
      const swell = c > 0 ? 1 + (s.swell ?? 0) * (1 - Math.abs(si)) : 1;
      ring.push([x, cy + sp(si, 2 / e) * hh, sp(c, 2 / e) * s.hw * w * swell]);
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
  // make sure the faces point outwards (signed volume > 0)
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
    for (let k = 0; k < 3; k++) {
      const v = tris[i + order[k]];
      pos.set(v, (i + k) * 3);
    }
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

/** Knob along +X from x0 to x1 with grip ribs round it. */
function knobX(r: number, x0: number, x1: number, ribs: number, rib = 0.8) {
  const out: BufferGeometry[] = [cylX(r, x0, x1, 0, 0, 32)];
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
/** The same knob standing up along +Y at (x, z), from y0 to y1. */
function knobY(r: number, y0: number, y1: number, x: number, ribs: number) {
  return tr(rotZ(knobX(r, y0, y1, ribs), 90), x, 0, 0);
}
/** Knob along Z at x, from z0 to z1 (z0 < z1). */
function knobZ(r: number, z0: number, z1: number, x: number, ribs: number) {
  return tr(rotY(knobX(r, z0, z1, ribs), -90), x, 0, 0);
}

/* ------------------------------------------------------------------ */
/* barreled action                                                     */
/* ------------------------------------------------------------------ */

export function receiver(): PartGeo {
  const { RX0, RR } = BA;
  let body = latheX(
    [
      [RX0, 9.4],
      [RX0, RR - 1.2],
      [RX0 + 1.2, RR],
      [-1.2, RR],
      [0, RR - 1.2],
      [0, 9.4],
      [RX0, 9.4],
    ],
    0,
    0,
    48
  );
  body = cut(
    body,
    merge([
      // ejection port, top right
      extrudeXY(rect(-128, -50, -7, 26, 6), 6, 26),
      // magazine opening underneath
      box(-112, -40, -26, -8.5, -11, 11),
      // notch the bolt handle root sits in when the bolt is closed
      box(RX0 - 2, -199, -8, 8, 8, 26),
    ])
  );
  return new Kit()
    .add(
      "metal",
      body,
      // rear tang: carries the rear action screw
      rbox(-243, RX0 + 6, -18.4, -13, -7.5, 7.5, 2.5),
      // trigger hanger lug under the bridge
      rbox(-200, -184, -19.5, -15, -5, 5, 1.5)
    )
    .build();
}

export function recoilLug(): PartGeo {
  const outline: (Pt | [number, number, number])[] = [
    ...arc(0, 0, BA.RR, -55, 235, 28),
    [-10, -33, 2.5],
    [10, -33, 2.5],
  ];
  const shape = withHoles(poly(outline), circle(0, 0, 12.6));
  return new Kit().add("metal", extrudeZY(shape, 0, BA.SHOULDER, 0.4)).build();
}

export type Contour = "sporter" | "heavy" | "medium";
/** Plain steel, fluted, or carbon-fibre sleeve over a thin steel core. */
export type BarrelStyle = "plain" | "fluted" | "carbon";

/** x of the muzzle crown for a barrel length in inches (measured from the bolt face). */
export const muzzleX = (lengthIn: number) => lengthIn * 25.4 - 5;
/** x of the shoulder a muzzle device tightens against on a threaded barrel. */
export const threadShoulderX = (lengthIn: number) => muzzleX(lengthIn) - 16;

const CONTOURS: Record<Contour, (mx: number) => Pt[]> = {
  sporter: (mx) => [
    [6.35, 14.6],
    [40, 14.6],
    [48, 14.3],
    [140, 10.9],
    [mx, 8.4],
  ],
  heavy: (mx) => [
    [6.35, 15.2],
    [70, 15.2],
    [110, 14.3],
    [mx, 11.6],
  ],
  medium: (mx) => [
    [6.35, 14.8],
    [50, 14.8],
    [140, 12.3],
    [mx, 10.2],
  ],
};

const CARBON_R = 15.6;
const carbonEnd = (end: number) => end - 40;

/** Outside radius of a barrel at x (for sights and clearance checks). */
export function barrelRadius(
  contour: Contour,
  lengthIn: number,
  x: number,
  style: BarrelStyle = "plain",
  threaded = false
): number {
  const mx = muzzleX(lengthIn);
  if (style === "carbon") {
    const end = threaded ? threadShoulderX(lengthIn) : mx;
    return x < 74 ? 15.2 : x < carbonEnd(end) ? CARBON_R : 10.6;
  }
  return curve(CONTOURS[contour](mx))(x);
}

/** Close a barrel profile at the muzzle: crown, or shoulder plus threads. */
function muzzleEnd(
  pts: Pt[],
  end: number,
  mx: number,
  re: number,
  threaded: boolean
) {
  const bore = 3.9;
  if (threaded) {
    pts.push([end - 0.8, re], [end, re - 0.6], [end, 7.94]);
    for (let x = end + 1.5; x < mx - 2; x += 2) {
      pts.push([x, 7.94], [x + 0.6, 7.3], [x + 1.2, 7.94]);
    }
    pts.push(
      [mx - 0.6, 7.94],
      [mx, 7.3],
      [mx, bore + 2.2],
      [mx - 1.2, bore + 1],
      [mx - 2, bore]
    );
  } else {
    // radiused outer edge and a recessed target crown round the bore
    pts.push(
      [mx - 1.6, re],
      [mx - 0.5, re - 0.4],
      [mx, re - 1.4],
      [mx, bore + 2.8],
      [mx - 1.2, bore + 1.6],
      [mx - 1.2, bore + 0.5],
      [mx - 2.2, bore]
    );
  }
}

/** Straight flutes that follow the taper of the contour. */
function flutes(r: (x: number) => number, x0: number, x1: number) {
  const r0 = r(x0);
  const r1 = r(x1);
  const ang = (Math.atan2(r1 - r0, x1 - x0) * 180) / Math.PI;
  const out: BufferGeometry[] = [];
  for (let i = 0; i < 6; i++) {
    const b = rotZ(rbox(x0, x1, r0 - 1.6, r0 + 6, -2.4, 2.4, 2.3, 2), ang, [
      x0,
      r0,
      0,
    ]);
    out.push(rotX(b, i * 60 + 30));
  }
  return merge(out);
}

export function barrel(
  contour: Contour,
  lengthIn: number,
  threaded: boolean,
  mat: MatKey = "metal",
  style: BarrelStyle = "plain"
): PartGeo {
  if (style === "carbon") return carbonBarrel(lengthIn, threaded, mat);
  const mx = muzzleX(lengthIn);
  const end = threaded ? threadShoulderX(lengthIn) : mx;
  const r = curve(CONTOURS[contour](mx));
  const bore = 3.9;
  const pts: Pt[] = [[BA.SHOULDER, bore]];
  for (const [x] of CONTOURS[contour](mx)) {
    if (x < end - 30) pts.push([x, r(x)]);
  }
  for (let x = 160; x < end - 30; x += 50) pts.push([x, r(x)]);
  pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  muzzleEnd(pts, end, mx, r(end), threaded);
  pts.push([BA.SHOULDER, bore]);
  let g = latheX(pts, 0, 0, 44);
  if (style === "fluted") g = cut(g, flutes(r, 120, end - 70));
  return new Kit().add(mat, g).build();
}

function carbonBarrel(
  lengthIn: number,
  threaded: boolean,
  mat: MatKey
): PartGeo {
  const mx = muzzleX(lengthIn);
  const end = threaded ? threadShoulderX(lengthIn) : mx;
  const c1 = carbonEnd(end);
  const bore = 3.9;
  const breech: Pt[] = [
    [BA.SHOULDER, bore],
    [BA.SHOULDER, 15.2],
    [76, 15.2],
    [76, bore],
    [BA.SHOULDER, bore],
  ];
  const muzzle: Pt[] = [
    [c1 - 2, bore],
    [c1 - 2, 10.6],
  ];
  muzzleEnd(muzzle, end, mx, 10.6, threaded);
  muzzle.push([c1 - 2, bore]);
  return new Kit()
    .add(mat, latheX(breech, 0, 0, 44), latheX(muzzle, 0, 0, 44))
    .add(
      "polymer",
      latheX(
        [
          [74, 9],
          [74, CARBON_R - 0.8],
          [76, CARBON_R],
          [c1 - 2, CARBON_R],
          [c1, CARBON_R - 0.8],
          [c1, 9],
          [74, 9],
        ],
        0,
        0,
        44
      )
    )
    .build();
}

export type BaseStyle = "factory" | "seekins" | "egw";

export function scopeBase(style: BaseStyle = "factory"): PartGeo {
  const { RAIL_TOP, RAIL_X0, RAIL_X1 } = BA;
  const ry = Math.sqrt(17.45 * 17.45 - 64);
  const sect = poly([
    [8, RAIL_TOP - 9],
    [-8, RAIL_TOP - 9],
    ...arc(
      0,
      0,
      17.45,
      180 - Math.atan2(ry, 8) / (Math.PI / 180),
      Math.atan2(ry, 8) / (Math.PI / 180),
      8
    ),
  ]);
  const k = new Kit();
  const mat: MatKey = style === "egw" ? "steel" : "black";
  if (style === "seekins") {
    // saddles that hug the front ring and the bridge, lightened with oval windows
    const band = poly([
      ...arc(0, 0, 20.6, 30, 150, 16),
      ...arc(0, 0, 17.45, 150, 30, 16),
    ]);
    const windows = merge(
      [-188, -160, -27].map((x) => extrudeXY(slot(x, 14.5, 18, 5.5), -30, 30))
    );
    k.add(
      mat,
      cut(
        merge([
          extrudeZY(band, RAIL_X0, -132, 1),
          extrudeZY(band, -46, RAIL_X1, 1),
        ]),
        windows
      )
    );
  }
  return k
    .add(
      mat,
      extrudeZY(sect, RAIL_X0, RAIL_X1, 1),
      picatinny(RAIL_X0, RAIL_X1, RAIL_TOP, { phase: 0, neck: 9 })
    )
    .add(
      "steel",
      [-190, -160, -40, -20].map((x) =>
        cylY(2.6, RAIL_TOP - 3.4, RAIL_TOP - 2.9, x, 0, 12)
      )
    )
    .build();
}

/* ------------------------------------------------------------------ */
/* bolt                                                                */
/* ------------------------------------------------------------------ */

export type BoltStyle = "std" | "fluted" | "nitride";

export function boltBody(style: BoltStyle = "std"): PartGeo {
  let body = latheX(
    [
      [-205, 0],
      [-205, 8.3],
      [-204, 8.85],
      [-6, 8.85],
      [-4, 8.2],
      [-4, 6.6],
      [-5.6, 6.2],
      [-5.6, 0],
    ],
    0,
    0,
    40
  );
  // twin locking lugs; the bolt face is recessed for the case head
  const lug = rbox(-17, -4.2, 7, 11.8, -4.6, 4.6, 1);
  if (style === "fluted") {
    body = cut(
      body,
      merge(
        [45, 135, 225, 315].map((a) =>
          rotX(rbox(-188, -40, 7.1, 11, -2.3, 2.3, 2.2, 2), a)
        )
      )
    );
  }
  return new Kit()
    .add(
      style === "nitride" ? "steel" : "steelBright",
      body,
      lug,
      rotX(lug.clone(), 180)
    )
    .add(
      "steel",
      // extractor clip in its slot, ejector plunger in the face
      rbox(-12, -4.5, 8.2, 9.1, -2, 2, 0.4),
      cylX(1.3, -5.8, -5.4, -4.2, 0, 10)
    )
    .build();
}

/** Stem path of the swept handle, closed bolt (handle at 3 o'clock, swept back and down). */
const STEM: Vec3[] = [
  [-206, 0, 12],
  [-208, -2, 24],
  [-213, -7, 35],
  [-219, -13, 44],
];
export const KNOB_AT: Vec3 = STEM[3];
const stemDir = new THREE.Vector3(...STEM[3])
  .sub(new THREE.Vector3(...STEM[2]))
  .normalize();
/** Direction the knob screws off along. */
export const KNOB_DIR: Vec3 = [stemDir.x, stemDir.y, stemDir.z];

export function boltHandle(mat: MatKey = "metal"): PartGeo {
  const path = new THREE.CatmullRomCurve3(
    STEM.map((p) => new THREE.Vector3(...p))
  );
  const stem = norm(new THREE.TubeGeometry(path, 24, 4.4, 14, false));
  return new Kit()
    .add(
      mat,
      stem,
      // root collar brazed to the rear of the bolt body
      rbox(-213, -199, -6.5, 6.5, 5.5, 18, 3),
      // threaded tenon the knob screws onto
      sphere(4.4, ...KNOB_AT)
    )
    .build();
}

function sphere(r: number, x: number, y: number, z: number) {
  const g = new THREE.SphereGeometry(r, 14, 10);
  g.translate(x, y, z);
  return norm(g);
}

export type KnobStyle = "round" | "tactical";

export function boltKnob(style: KnobStyle): PartGeo {
  const k = new Kit();
  if (style === "round") {
    k.add(
      "metal",
      latheX(
        [
          [0, 0],
          [0, 4.6],
          [2.5, 5.6],
          [7, 8.6],
          [12, 9.6],
          [17, 8.5],
          [20, 5.2],
          [21, 0],
        ],
        0,
        0,
        32
      )
    );
  } else {
    const pts: Pt[] = [
      [0, 0],
      [0, 5],
      [3, 6.2],
      [7, 11],
      [9, 12.4],
    ];
    for (let x = 11; x < 28; x += 3)
      pts.push([x, 12.8], [x + 1, 12.1], [x + 2, 12.8]);
    pts.push([30, 12.8], [32, 11.6], [33, 0]);
    k.add("black", latheX(pts, 0, 0, 36));
  }
  const q = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(1, 0, 0),
    stemDir
  );
  const m = new THREE.Matrix4().makeRotationFromQuaternion(q);
  m.setPosition(new THREE.Vector3(...KNOB_AT).addScaledVector(stemDir, -2));
  return k.transform(m).build();
}

export function boltShroud(style: BoltStyle = "std"): PartGeo {
  const tactical = style === "fluted";
  return new Kit()
    .add(
      style === "nitride" ? "steel" : tactical ? "black" : "metal",
      latheX(
        tactical
          ? [
              [-256, 0],
              [-256, 8],
              [-253, 11.6],
              [-236, 13.2],
              [-216.5, 13.2],
              [-216.5, 9.2],
              [-205, 9.2],
              [-205, 0],
            ]
          : [
              [-247, 0],
              [-247, 6.5],
              [-245, 9.4],
              [-236, 11.6],
              [-220, 12.6],
              [-216.5, 12.6],
              [-216.5, 9.2],
              [-205, 9.2],
              [-205, 0],
            ],
        0,
        0,
        tactical ? 8 : 36
      )
    )
    .build();
}

export function firingPin(): PartGeo {
  return new Kit()
    .add(
      "steel",
      cylX(1.5, -8, -150, 0, 0, 12),
      cylX(2.6, -150, -206, 0, 0, 14),
      // cocking piece: its toe sticks out under the shroud and shows the rifle is cocked
      cylX(5.8, -246, -206, 0, 0, 20),
      rbox(-252, -238, -12.5, -4, -3.4, 3.4, 1.2)
    )
    .add("redAnodized", box(-252.3, -249, -10, -6, -2.4, 2.4))
    .build();
}

export function firingPinSpring(): PartGeo {
  return new Kit()
    .add("steelBright", helixX(3.6, 0.55, -198, -120, 22))
    .build();
}

/* ------------------------------------------------------------------ */
/* trigger, bottom metal, magazines, screws                            */
/* ------------------------------------------------------------------ */

export type TriggerKind =
  | "factory"
  | "triggertech"
  | "timney"
  | "hit"
  | "super700"
  | "jewell";

const TRIGGER_HOUSING: Record<TriggerKind, MatKey> = {
  factory: "steel",
  triggertech: "black",
  timney: "aluminum",
  hit: "black",
  super700: "black",
  jewell: "stainless",
};

export function trigger(kind: TriggerKind): PartGeo {
  const k = new Kit();
  k.add(TRIGGER_HOUSING[kind], rbox(-205, -150, -47, -17.5, -6.5, 6.5, 1.5));
  if (kind === "factory") {
    k.add(
      "steelBright",
      extrudeXY(
        poly(
          [
            [-167, -46],
            [-161, -46],
            [-160, -55],
            [-162, -64],
            [-167, -71],
            [-173, -73.5],
            [-172, -70],
            [-167.5, -63],
            [-166.5, -55],
          ],
          1.5
        ),
        -3.2,
        3.2,
        0.8,
        2
      )
    );
  } else if (kind === "triggertech") {
    k.add(
      "black",
      extrudeXY(
        poly(
          [
            [-168, -46],
            [-161, -46],
            [-161, -71],
            [-163, -74],
            [-169.5, -74],
            [-169.5, -70],
          ],
          1.6
        ),
        -3.9,
        3.9,
        0.9,
        2
      )
    );
    // pull-weight adjuster on the front of the housing
    k.add("steelBright", cylX(2.4, -150.5, -147.5, -36, 0, 12));
  } else if (kind === "timney" || kind === "hit") {
    const w = kind === "hit" ? 3.8 : 4.6;
    k.add(
      kind === "hit" ? "black" : "steelBright",
      extrudeXY(
        poly(
          [
            [-167, -46],
            [-161, -46],
            [-160.5, -58],
            [-161.5, -69],
            [-165, -73],
            [-171, -73],
            [-169, -68],
            [-167, -58],
          ],
          1.4
        ),
        -w,
        w,
        1.2,
        2
      )
    );
    k.add(
      "steel",
      cylZ(1.6, -7, 7, -190, -40, 10),
      cylZ(1.6, -7, 7, -158, -24, 10)
    );
  } else if (kind === "super700") {
    // long, deeply curved two-stage blade
    k.add(
      "steelBright",
      extrudeXY(
        poly(
          [
            [-166, -46],
            [-159, -46],
            [-157.5, -57],
            [-159.5, -68],
            [-165, -75.5],
            [-174, -77],
            [-172.5, -73],
            [-166.5, -66],
            [-165, -56],
          ],
          1.6
        ),
        -3.6,
        3.6,
        0.9,
        2
      )
    );
    k.add(
      "steelBright",
      cylX(2, -150.5, -147.5, -30, 0, 12),
      cylX(2, -150.5, -147.5, -40, 0, 12)
    );
  } else {
    // slim straight blade; pull and overtravel screws reach out the front
    k.add(
      "steel",
      extrudeXY(
        poly(
          [
            [-166, -46],
            [-161.5, -46],
            [-161.5, -71],
            [-163, -73],
            [-166, -73],
          ],
          1.2
        ),
        -2.6,
        2.6,
        0.6,
        2
      )
    );
    k.add(
      "steelBright",
      cylX(1.6, -150.5, -146, -28, -2.5, 10),
      cylX(1.6, -150.5, -146, -28, 2.5, 10),
      cylX(1.6, -150.5, -146, -40, 0, 10)
    );
  }
  // two-position safety on the right, next to the shroud
  k.add(
    "steel",
    rbox(-224, -203, -21, -9, 6.3, 9, 1),
    extrudeXY(
      poly(
        [
          [-238, -9],
          [-223, -9],
          [-221.5, -4.5],
          [-225, -1.8],
          [-236, -2.6],
        ],
        1.2
      ),
      8.6,
      12.8,
      0.8,
      2
    ),
    ...[-234, -231, -228].map((x) =>
      rbox(x - 0.6, x + 0.6, -3, -1.5, 8.8, 12.6, 0.3)
    ),
    // bolt release, inside the front of the trigger guard
    rbox(-149, -144, -61, -46, -2, 2, 0.8)
  );
  return k.build();
}

/** bdl: hinged floorplate; dbm: AICS well with paddle; m5h / m5m: M5-pattern wells. */
export type BottomMetal = "bdl" | "dbm" | "m5h" | "m5m";

// The plate above the finger opening must stay thicker than two bevels, or
// the bevelled cap outlines cross and the opening fills in: its hidden top
// edge reaches up into the inlet block.
const GUARD_OUTER: (Pt | [number, number, number])[] = [
  [-127, -46.4, 0],
  [-130, -72],
  [-141, -82, 8],
  [-193, -82, 8],
  [-205, -70],
  [-208, -46.4, 0],
];
const GUARD_HOLE: (Pt | [number, number, number])[] = [
  [-135.5, -50.6, 0],
  [-138.5, -70],
  [-147, -76.5, 6],
  [-188, -76.5, 6],
  [-198, -67],
  [-200, -50.6, 0],
];
const GUARD_SQUARE: (Pt | [number, number, number])[] = [
  [-127, -46.4, 0],
  [-128, -80, 3],
  [-204, -80, 3],
  [-208, -46.4, 0],
];
const GUARD_SQUARE_HOLE: (Pt | [number, number, number])[] = [
  [-134, -50.6, 0],
  [-135, -75, 3],
  [-199, -75, 3],
  [-201, -50.6, 0],
];

/** `floor` is how far the hinged floorplate hangs (deeper boxes hold more rounds). */
export function bottomMetal(style: BottomMetal, floor = -52.5): PartGeo {
  const mat: MatKey = style === "bdl" ? "metal" : "black";
  const k = new Kit();
  const square = style === "m5h";
  k.add(
    mat,
    rbox(-236, -8, -50.8, -46, -9.5, 9.5, 1.5),
    extrudeXY(
      square
        ? withHoles(poly(GUARD_SQUARE, 4), poly(GUARD_SQUARE_HOLE, 3))
        : withHoles(poly(GUARD_OUTER, 4), poly(GUARD_HOLE, 3)),
      -4.6,
      4.6,
      1.8,
      3
    )
  );
  if (style === "bdl") {
    // hinged floorplate under the internal magazine, release latch in the guard
    k.add(mat, rbox(-117, -35, floor, -47, -11.5, 11.5, 2.5, 3));
    k.add(
      "steel",
      cylZ(1.6, -9, 9, -37, -49.5, 10),
      rbox(-128, -123.5, -57, -49, -3, 3, 1),
      ...[-55.5, -53.5, -51.5].map((y) =>
        rbox(-128.6, -127.6, y - 0.4, y + 0.4, -2.6, 2.6, 0.2)
      )
    );
  } else if (style === "dbm") {
    // flared magazine well and paddle release for AICS-pattern magazines
    k.add(
      mat,
      extrudeXZ(
        withHoles(
          rect(-121, -31, -15.8, 15.8, 4),
          rect(-114.5, -36.5, -13.2, 13.2, 2)
        ),
        -61,
        -46,
        1.2,
        2
      ),
      extrudeXY(
        poly(
          [
            [-127, -49],
            [-121.5, -49],
            [-123, -66],
            [-128, -67.5],
          ],
          1.5
        ),
        -5.5,
        5.5,
        1,
        2
      )
    );
  } else {
    // slimmer M5 well; Hawkins puts the release lever inside the guard
    const deep = style === "m5h" ? -58 : -55;
    k.add(
      mat,
      extrudeXZ(
        withHoles(
          rect(-119, -34, -13.4, 13.4, 3),
          rect(-112.5, -39.5, -10.9, 10.9, 2)
        ),
        deep,
        -46,
        1,
        2
      )
    );
    if (style === "m5h") {
      k.add("steel", rbox(-134, -129.5, -64, -49, -2.6, 2.6, 1));
    } else {
      k.add(
        mat,
        extrudeXY(
          poly(
            [
              [-125, -49],
              [-120.5, -49],
              [-121.5, -59],
              [-125.5, -60],
            ],
            1.2
          ),
          -4.5,
          4.5,
          0.8,
          2
        )
      );
    }
  }
  // screw holes
  k.add(
    "lensDark",
    cylY(5.8, -51, -50.7, -22, 0, 16),
    cylY(5.8, -51, -50.7, -226, 0, 16)
  );
  return k.build();
}

/** flush: internal box; pmag: polymer AICS; steel: steel AICS; m5: steel M5 pattern. */
export type MagBody = "flush" | "pmag" | "steel" | "m5";

/** Bottom of a magazine body for its capacity. */
export function magBottom(body: MagBody, rounds: number): number {
  if (body === "flush") return rounds <= 3 ? -41 : rounds === 4 ? -46 : -50;
  if (body === "m5") return -62 - (rounds - 5) * 7;
  return -67 - (rounds - 5) * 7.4;
}
/** How far a hinged floorplate drops to cover an internal box. */
export const floorplateDepth = (rounds: number) =>
  rounds >= 5 ? -55.5 : -52.5;

function topRound(k: Kit) {
  k.add(
    "brass",
    cylX(6, -108, -64, -21, -3, 18),
    cylX(4.6, -64, -58, -21, -3, 16)
  );
  k.add(
    "copper",
    latheX(
      [
        [-58, 0],
        [-58, 3.9],
        [-50, 3.6],
        [-41, 0.4],
        [-40.5, 0],
      ],
      -21,
      -3,
      16
    )
  );
}

export function magazine(body: MagBody, rounds: number): PartGeo {
  const k = new Kit();
  const bottom = magBottom(body, rounds);
  if (body === "flush") {
    // sheet-steel box inside the stock, follower and W spring
    const u = poly([
      [-10.5, -18],
      [-10.5, bottom],
      [10.5, bottom],
      [10.5, -18],
      [9.7, -18],
      [9.7, bottom + 0.8],
      [-9.7, bottom + 0.8],
      [-9.7, -18],
    ]);
    k.add(
      "steel",
      extrudeZY(u, -112, -40),
      box(-112, -111.2, bottom + 0.8, -18, -9.7, 9.7),
      box(-40.8, -40, bottom + 0.8, -18, -9.7, 9.7)
    );
    k.add("steelBright", rbox(-108, -46, -27, -24.5, -9, 9, 1));
    for (let y = -29, i = 0; y > bottom + 2; y -= 5, i++) {
      k.add(
        "steel",
        rotZ(box(-104, -50, y - 0.5, y + 0.5, -6, 6), i % 2 ? 4 : -4, [
          -77,
          y,
          0,
        ])
      );
    }
  } else if (body === "pmag") {
    // double-stack polymer body with a slight taper and ribbed sides
    k.add(
      "polymer",
      rbox(-113, -38, bottom + 5, -20, -12.4, 12.4, 2.4),
      rbox(-115, -36, bottom, bottom + 7, -13.6, 13.6, 2.5, 3),
      // feed lips
      rbox(-110, -46, -21, -17.5, -10.5, 10.5, 1.5)
    );
    for (let y = bottom + 12; y < -50; y += 6) {
      k.add(
        "polymer",
        rbox(-104, -48, y, y + 2.4, 12, 12.9, 0.6),
        rbox(-104, -48, y, y + 2.4, -12.9, -12, 0.6)
      );
    }
    topRound(k);
  } else if (body === "steel") {
    // folded steel body with pressed stiffening ribs and a steel floorplate
    k.add(
      "steel",
      rbox(-113, -38, bottom + 4, -20, -12.2, 12.2, 1.2),
      rbox(-114.5, -36.5, bottom, bottom + 5, -13, 13, 1.5),
      rbox(-110, -46, -21, -17.5, -10.5, 10.5, 1.2)
    );
    for (const x of [-96, -56]) {
      k.add(
        "steel",
        rbox(x - 3, x + 3, bottom + 9, -26, 11.8, 12.8, 1.2),
        rbox(x - 3, x + 3, bottom + 9, -26, -12.8, -11.8, 1.2)
      );
    }
    topRound(k);
  } else {
    // slim steel M5-pattern box
    k.add(
      "steel",
      rbox(-111, -41, bottom + 4, -20, -10.2, 10.2, 1.2),
      rbox(-112, -40, bottom, bottom + 5, -10.8, 10.8, 1.5),
      rbox(-108, -46, -21, -17.5, -9, 9, 1.2)
    );
    k.add("black", rbox(-112.3, -39.7, bottom - 0.4, bottom + 2.6, -11, 11, 1));
    topRound(k);
  }
  return k.build();
}

export function actionScrew(x: number): PartGeo {
  return new Kit()
    .add(
      "steel",
      cylY(5.4, -51.2, -47, x, 0, 18),
      cylY(3.1, -47, x === -22 ? -14 : -15, x, 0, 12)
    )
    .add("lensDark", prismY(2, -51.4, -51, x))
    .build();
}

function prismY(r: number, y0: number, y1: number, x: number) {
  const g = new THREE.CylinderGeometry(r, r, y1 - y0, 6);
  g.translate(x, (y0 + y1) / 2, 0);
  return norm(g);
}

/* ------------------------------------------------------------------ */
/* muzzle                                                              */
/* ------------------------------------------------------------------ */

export type MuzzleStyle =
  | "hellfire"
  | "m11"
  | "omega"
  | "ultra9"
  | "harvester"
  | "lb";

/** Length forward of the thread shoulder. */
export const MUZZLE_LEN: Record<MuzzleStyle | "protector", number> = {
  hellfire: 62,
  m11: 70,
  omega: 180,
  ultra9: 216,
  harvester: 165,
  lb: 52,
  protector: 18,
};

export function threadProtector(): PartGeo {
  const pts: Pt[] = [
    [0, 0],
    [0, 10.2],
  ];
  for (let x = 2; x < 15; x += 2)
    pts.push([x, 10.2], [x + 0.6, 9.7], [x + 1.2, 10.2]);
  pts.push([16.6, 10.2], [18, 9.2], [18, 0]);
  return new Kit().add("metal", latheX(pts, 0, 0, 32)).build();
}

export function muzzleDevice(style: MuzzleStyle): PartGeo {
  const k = new Kit();
  if (style === "hellfire") {
    let body = latheX(
      [
        [0, 7.9],
        [0, 11],
        [1.2, 11.8],
        [60.5, 11.8],
        [62, 10.6],
        [62, 4.6],
        [57, 4.6],
        [57, 8.6],
        [18, 8.6],
        [16, 7.9],
        [0, 7.9],
      ],
      0,
      0,
      40
    );
    const ports: BufferGeometry[] = [];
    [24, 33, 42, 51].forEach((x, i) => {
      for (let a = 0; a < 8; a++) {
        ports.push(
          rotX(cylY(2.2, 6.5, 14, x, 0, 10), a * 45 + (i % 2 ? 22.5 : 0))
        );
      }
    });
    body = cut(body, merge(ports));
    k.add("metal", body);
  } else if (style === "m11") {
    let body = latheX(
      [
        [0, 7.9],
        [0, 13.5],
        [1.5, 15],
        [68, 15],
        [70, 13.5],
        [70, 4.6],
        [62, 4.6],
        [62, 9],
        [16, 9],
        [16, 7.9],
        [0, 7.9],
      ],
      0,
      0,
      40
    );
    body = cut(
      body,
      merge([
        box(18, 28, -7.5, 7.5, -20, 20),
        box(34, 44, -7.5, 7.5, -20, 20),
        box(50, 59, -7.5, 7.5, -20, 20),
      ])
    );
    body = cut(
      body,
      merge([cylY(1.7, 0, 18, 31, 0, 10), cylY(1.7, 0, 18, 47, 0, 10)])
    );
    k.add("steel", body);
  } else if (style === "omega") {
    const pts: Pt[] = [
      [0, 7.9],
      [0, 13],
      [2, 15.4],
    ];
    for (let x = 3; x < 10; x += 2)
      pts.push([x, 15.4], [x + 0.6, 14.8], [x + 1.2, 15.4]);
    pts.push(
      [10.5, 15.4],
      [13, 19.6],
      [164, 19.6],
      [164, 19],
      [166, 19],
      [166, 19.6]
    );
    pts.push(
      [178, 19.6],
      [180, 18],
      [180, 5.2],
      [176, 4.9],
      [16, 4.9],
      [16, 7.9],
      [0, 7.9]
    );
    k.add("black", latheX(pts, 0, 0, 48));
  } else if (style === "lb") {
    // compact brake: two big side ports and top vents
    let body = latheX(
      [
        [0, 7.9],
        [0, 11.5],
        [1.2, 12.6],
        [50.5, 12.6],
        [52, 11.4],
        [52, 4.6],
        [46, 4.6],
        [46, 8.6],
        [16, 8.6],
        [16, 7.9],
        [0, 7.9],
      ],
      0,
      0,
      40
    );
    body = cut(
      body,
      merge([box(19, 29, -6.5, 6.5, -20, 20), box(34, 43, -6.5, 6.5, -20, 20)])
    );
    body = cut(
      body,
      merge([cylY(1.6, 0, 18, 31.5, 0, 10), cylY(1.6, 0, 18, 46.5, 0, 10)])
    );
    k.add("steel", body);
  } else {
    const ultra = style === "ultra9";
    const len = MUZZLE_LEN[style];
    const R = ultra ? 19.05 : 19.6;
    const pts: Pt[] = [
      [0, 7.9],
      [0, 13.5],
      [2, 15.6],
      [14, 15.6],
      [17, R],
    ];
    if (ultra) {
      for (let x = 26; x < 60; x += 6) {
        pts.push([x, R], [x + 0.8, R - 0.6], [x + 2.2, R - 0.6], [x + 3, R]);
      }
      pts.push(
        [len - 12, R],
        [len - 10, R - 1.2],
        [len - 2, R - 1.2],
        [len, R - 3]
      );
    } else {
      pts.push([len - 18, R], [len - 16, 17.4], [len - 1.5, 17.4], [len, 15.5]);
    }
    pts.push([len, 5.2], [len - 4, 4.9], [16, 4.9], [16, 7.9], [0, 7.9]);
    k.add("black", latheX(pts, 0, 0, 48));
  }
  return k.build();
}

/* ------------------------------------------------------------------ */
/* stocks                                                              */
/* ------------------------------------------------------------------ */

export type LoftStyle =
  | "hogue"
  | "classic"
  | "hunter"
  | "renegade"
  | "eaglepro"
  | "outlander"
  | "mcst"
  | "carbon"
  | "montecarlo"
  | "thumbhole"
  | "youth";
export type StockStyle = LoftStyle | ChassisStyle;

interface LoftStock {
  x0: number;
  x1: number;
  top: Pt[];
  bot: Pt[];
  hw: Pt[];
  n: Pt[];
  nb: Pt[];
  taper: number;
  tt?: Pt[];
  swell?: Pt[];
}

const BASE_LOFTS: Record<"hogue" | "classic" | "hunter", LoftStock> = {
  hogue: {
    x0: -480,
    x1: 382,
    top: [
      [-480, 12],
      [-440, 15],
      [-380, 16],
      [-332, 14],
      [-300, 8],
      [-270, -1],
      [-246, -5],
      [-228, -4],
      [-212, 2],
      [-200, 4],
      [-10, 4],
      [20, 3],
      [80, 2],
      [300, 1],
      [370, 0],
      [382, -5],
    ],
    bot: [
      [-480, -126],
      [-440, -117],
      [-390, -104],
      [-340, -92],
      [-312, -88],
      [-298, -94],
      [-287, -106],
      [-276, -108.5],
      [-263, -101],
      [-248, -80],
      [-230, -57],
      [-212, -50],
      [-10, -50],
      [40, -46],
      [150, -40],
      [300, -36.5],
      [368, -35.5],
      [382, -27],
    ],
    hw: [
      [-480, 21],
      [-420, 21.5],
      [-340, 19.5],
      [-300, 16.5],
      [-262, 16],
      [-236, 17.5],
      [-212, 21.5],
      [-200, 22],
      [0, 22],
      [120, 21.5],
      [300, 20.5],
      [368, 20],
      [382, 15],
    ],
    n: [
      [-480, 2.6],
      [-300, 2.6],
      [-212, 4],
      [0, 4],
      [40, 3.4],
      [382, 3.4],
    ],
    nb: [
      [-480, 2.4],
      [-300, 2.3],
      [-212, 3.4],
      [0, 3.4],
      [40, 2.5],
      [382, 2.5],
    ],
    taper: 0.08,
  },
  classic: {
    x0: -480,
    x1: 372,
    top: [
      [-480, 10],
      [-440, 12],
      [-370, 12.5],
      [-330, 11],
      [-300, 6],
      [-272, -2],
      [-246, -6],
      [-228, -4],
      [-212, 2],
      [-200, 3.5],
      [-10, 3.5],
      [20, 2.5],
      [80, 1.5],
      [300, 0.5],
      [360, 0],
      [372, -5],
    ],
    bot: [
      [-480, -124],
      [-440, -114],
      [-390, -101],
      [-340, -90],
      [-314, -86],
      [-299, -92],
      [-289, -104],
      [-279, -107],
      [-265, -99],
      [-248, -79],
      [-230, -56],
      [-212, -50],
      [-10, -50],
      [40, -44.5],
      [150, -38.5],
      [300, -35],
      [358, -34],
      [372, -26],
    ],
    hw: [
      [-480, 20.5],
      [-420, 21],
      [-340, 18.5],
      [-300, 15.5],
      [-262, 15],
      [-236, 17],
      [-212, 21],
      [-200, 21],
      [0, 21],
      [120, 20],
      [300, 19],
      [358, 18.5],
      [372, 14],
    ],
    n: [
      [-480, 2.4],
      [-300, 2.4],
      [-212, 3.6],
      [0, 3.6],
      [40, 3],
      [372, 3],
    ],
    nb: [
      [-480, 2.2],
      [-300, 2.1],
      [-212, 3.2],
      [0, 3.2],
      [40, 2.3],
      [372, 2.3],
    ],
    taper: 0.1,
  },
  hunter: {
    x0: -480,
    x1: 384,
    top: [
      [-480, 14],
      [-312, 14],
      [-292, 9],
      [-272, 0],
      [-250, -4],
      [-228, -3],
      [-212, 3],
      [-200, 4],
      [0, 4],
      [30, 3],
      [372, 2.5],
      [384, -1],
    ],
    bot: [
      [-480, -120],
      [-332, -86],
      [-320, -83],
      [-310, -96],
      [-301, -122],
      [-292, -131],
      [-272, -131],
      [-260, -113],
      [-246, -82],
      [-232, -58],
      [-212, -50],
      [-10, -50],
      [40, -46],
      [372, -46],
      [384, -38],
    ],
    hw: [
      [-480, 20],
      [-330, 19],
      [-305, 16],
      [-262, 15.5],
      [-236, 17.5],
      [-212, 22],
      [0, 22.5],
      [372, 21.5],
      [384, 17],
    ],
    n: [
      [-480, 4.5],
      [-212, 4.5],
      [384, 4.5],
    ],
    nb: [
      [-480, 4],
      [-300, 3],
      [-212, 4.5],
      [384, 5],
    ],
    taper: 0.12,
  },
};

const mapPts = (pts: Pt[], f: (x: number, y: number) => number): Pt[] =>
  pts.map(([x, y]) => [x, f(x, y)]);
/** Shorten the butt by dx, easing in so the grip and the action stay put. */
const shortButt = (pts: Pt[], dx: number): Pt[] =>
  pts.map(([x, y]) => [
    x < -300 ? x + dx * Math.min(1, (-300 - x) / 60) : x,
    y,
  ]);
const { hogue, classic, hunter } = BASE_LOFTS;

const LOFTS: Record<LoftStyle, LoftStock> = {
  ...BASE_LOFTS,
  // youth / compact: 30 mm less length of pull
  youth: {
    ...hogue,
    x0: -450,
    top: shortButt(hogue.top, 30),
    bot: shortButt(hogue.bot, 30),
    hw: shortButt(hogue.hw, 30),
    n: shortButt(hogue.n, 30),
    nb: shortButt(hogue.nb, 30),
  },
  // lightweight hunting stock: slim, shallow forend
  carbon: {
    ...hogue,
    bot: mapPts(hogue.bot, (x, y) => (x > 30 ? y + 5 : y)),
    hw: mapPts(hogue.hw, (x, y) => (x > 0 ? y * 0.9 : x < -300 ? y * 0.95 : y)),
  },
  // squarer synthetic sporter with a slight schnabel
  outlander: {
    ...hogue,
    top: mapPts(hogue.top, (x, y) => (x < -300 ? y + 3 : y)),
    bot: [...hogue.bot.filter(([x]) => x < 360), [372, -40], [382, -31]],
    n: [
      [-480, 3.6],
      [382, 3.6],
    ],
    nb: [
      [-480, 3.2],
      [382, 3.2],
    ],
  },
  // tactical: vertical grip, high comb, wide flat forend
  renegade: {
    ...hunter,
    top: mapPts(hunter.top, (x, y) => (x < -300 ? y + 8 : y)),
    hw: mapPts(hunter.hw, (x, y) => (x >= 0 ? y + 4 : y)),
    // straight bag-rider line under the butt, flat beavertail forend
    bot: [
      [-480, -118],
      [-410, -118],
      ...mapPts(
        hunter.bot.filter(([x]) => x > -340),
        (x, y) => (x >= 40 && x < 380 ? -52 : y)
      ),
    ],
    n: [
      [-480, 5.5],
      [384, 5.5],
    ],
    nb: [
      [-480, 5],
      [-300, 3.4],
      [-212, 5],
      [384, 5.5],
    ],
    tt: [
      [-480, 0.06],
      [384, 0.04],
    ],
  },
  // sporter forend with a near-vertical grip and raised comb
  eaglepro: {
    ...hogue,
    top: mapPts(hogue.top, (x, y) => (x < -310 ? y + 4 : y)),
    bot: [
      ...hunter.bot.filter(([x]) => x < -212),
      ...hogue.bot.filter(([x]) => x >= -212),
    ],
  },
  // M24-style tactical hunter with a beavertail forend
  mcst: {
    ...hunter,
    top: mapPts(hunter.top, (x, y) => (x < -300 ? y + 4 : y)),
    // beavertail that flares under the hand, then narrows to the tip
    hw: [
      ...hunter.hw.filter(([x]) => x < 0),
      [0, 23.5],
      [140, 26],
      [300, 23.5],
      [372, 21],
      [384, 17],
    ],
    bot: [
      ...hunter.bot.filter(([x]) => x < 40),
      [40, -47],
      [200, -47],
      [372, -42],
      [384, -35],
    ],
    n: [
      [-480, 2.8],
      [-212, 3.8],
      [0, 3.8],
      [40, 3],
      [384, 3],
    ],
    nb: [
      [-480, 2.6],
      [-300, 2.4],
      [-212, 3.4],
      [40, 2.8],
      [384, 2.8],
    ],
  },
  // walnut with a raised Monte Carlo comb that drops away to the heel
  montecarlo: {
    ...classic,
    top: [
      [-480, 6],
      [-470, 13],
      [-455, 19],
      [-370, 20],
      [-338, 17],
      [-306, 7],
      ...classic.top.filter(([x]) => x >= -272),
    ],
  },
  // laminated varmint thumbhole: high comb, wide flat forend
  thumbhole: {
    x0: -480,
    x1: 384,
    top: [
      [-480, 16],
      [-330, 16],
      [-290, 10],
      [-262, 5],
      [-240, 0],
      [-228, -3],
      [-212, 3],
      [-200, 4],
      [0, 4],
      [30, 3],
      [372, 2],
      [384, -2],
    ],
    bot: [
      [-480, -122],
      [-330, -90],
      [-318, -90],
      [-306, -110],
      [-296, -128],
      [-272, -130],
      [-260, -112],
      [-246, -80],
      [-232, -58],
      [-212, -50],
      [-10, -50],
      [40, -50],
      [372, -50],
      [384, -42],
    ],
    hw: [
      [-480, 21],
      [-330, 20],
      [-300, 17],
      [-262, 16.5],
      [-236, 18],
      [-212, 23],
      [0, 24],
      [60, 27],
      [372, 27],
      [384, 22],
    ],
    n: [
      [-480, 3],
      [-212, 3.6],
      [384, 3.6],
    ],
    nb: [
      [-480, 2.8],
      [-212, 4],
      [384, 5],
    ],
    taper: 0.06,
  },
};

function loftSection(s: LoftStock) {
  const top = curve(s.top);
  const bot = curve(s.bot);
  const hw = curve(s.hw);
  const n = curve(s.n);
  const nb = curve(s.nb);
  // combs taper towards the cheek, the wrist carries a palm swell on the right
  const tt = curve(
    s.tt ?? [
      [s.x0, 0.2],
      [-320, 0.17],
      [-250, 0.06],
      [-212, 0],
      [0, 0],
      [60, 0.07],
      [s.x1, 0.07],
    ]
  );
  const swell = curve(
    s.swell ?? [
      [-320, 0],
      [-282, 0.11],
      [-248, 0.1],
      [-214, 0],
    ]
  );
  return (x: number): Section => ({
    top: top(x),
    bot: bot(x),
    hw: hw(x),
    n: n(x),
    nb: nb(x),
    taper: s.taper,
    tt: tt(x),
    swell: swell(x),
  });
}

/** z of a lofted surface at (x, y) on one side, matching loftX's sections. */
function surfaceZ(
  sec: (x: number) => Section,
  x: number,
  y: number,
  side: 1 | -1
) {
  const s = sec(x);
  const cy = (s.top + s.bot) / 2;
  const hh = (s.top - s.bot) / 2;
  const v = Math.max(-0.999, Math.min(0.999, (y - cy) / hh));
  const e = v >= 0 ? s.n : s.nb;
  const si = sp(v, e / 2);
  const c = Math.sqrt(Math.max(0, 1 - si * si));
  const w = si < 0 ? 1 - s.taper * -si : 1 - (s.tt ?? 0) * si;
  const swell = side > 0 ? 1 + (s.swell ?? 0) * (1 - Math.abs(si)) : 1;
  return side * c ** (2 / e) * s.hw * w * swell;
}

/**
 * Hand-cut checkering: a field of low diamond points laid on the stock's
 * surface inside an elliptical panel centred on (cx, cy).
 */
function checkering(
  sec: (x: number) => Section,
  cx: number,
  cy: number,
  a: number,
  b: number,
  side: 1 | -1,
  pitch = 2.8
): BufferGeometry {
  const pos: number[] = [];
  const P = (x: number, y: number, lift: number): Vec3 => [
    x,
    y,
    surfaceZ(sec, x, y, side) + side * lift,
  ];
  const h = pitch / 2;
  for (let j = -Math.ceil(b / h); j <= Math.ceil(b / h); j++) {
    for (let i = -Math.ceil(a / pitch); i <= Math.ceil(a / pitch); i++) {
      const x = cx + (i + (j % 2 ? 0.5 : 0)) * pitch;
      const y = cy + j * h;
      if (((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 > 1) continue;
      const apex = P(x, y, 0.55);
      const ring = [
        P(x - h, y, 0.05),
        P(x, y + h, 0.05),
        P(x + h, y, 0.05),
        P(x, y - h, 0.05),
      ];
      for (let k = 0; k < 4; k++) {
        const p0 = ring[k];
        const p1 = ring[(k + 1) % 4];
        if (side > 0) pos.push(...apex, ...p1, ...p0);
        else pos.push(...apex, ...p0, ...p1);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return norm(g);
}

/** Cross-section of a lofted stock at x, or null for a chassis. */
export function stockSection(style: StockStyle, x: number): Section | null {
  return isChassis(style) ? null : loftSection(LOFTS[style])(x);
}

/** x of the rear face of the stock, before the recoil pad. */
export const stockButtX = (style: StockStyle) =>
  isChassis(style) ? -488 : LOFTS[style].x0;

/** Where the bottom of the stock is at x (for studs and bipod mounts). */
export function stockBottom(style: StockStyle, x: number): number {
  if (isChassis(style)) {
    const c = CHASSIS[style];
    if (x > 0) {
      const a0 = c.forend - 10 - c.arca;
      return c.arca && x > a0 && x < c.forend - 10 ? -56 : -46;
    }
    return curve([
      [-470, -121],
      [-430, -121],
      [-410, -105],
    ])(x);
  }
  return curve(LOFTS[style].bot)(x);
}

interface StockPoints {
  frontStud: number;
  rearStud: number;
  bipod: number;
  mlok: boolean;
}
const sporterPoints = (front: number, rear = -420): StockPoints => ({
  frontStud: front,
  rearStud: rear,
  bipod: front,
  mlok: false,
});

/** Sling stud and bipod positions along each stock. */
export const STOCK_POINTS: Record<StockStyle, StockPoints> = {
  hogue: sporterPoints(320),
  classic: sporterPoints(312),
  hunter: { frontStud: 362, rearStud: -420, bipod: 300, mlok: true },
  renegade: sporterPoints(340),
  eaglepro: sporterPoints(320),
  outlander: sporterPoints(320),
  mcst: sporterPoints(330),
  carbon: sporterPoints(310),
  montecarlo: sporterPoints(312),
  thumbhole: sporterPoints(330),
  youth: sporterPoints(320, -390),
  chassis: { frontStud: 250, rearStud: -450, bipod: 330, mlok: true },
  acc: { frontStud: 250, rearStud: -450, bipod: 340, mlok: true },
  xrs: { frontStud: 180, rearStud: -450, bipod: 250, mlok: true },
  lss: { frontStud: 220, rearStud: -450, bipod: 300, mlok: true },
  lsscomp: { frontStud: 90, rearStud: -450, bipod: 330, mlok: true },
  pro700: { frontStud: 220, rearStud: -450, bipod: 290, mlok: true },
  folding: { frontStud: 230, rearStud: -450, bipod: 310, mlok: true },
};

/** Cut the barreled action's footprint out of a stock. */
function inlet(g: BufferGeometry, x1: number): BufferGeometry {
  // shroud channel, receiver and free-float barrel channel as one turned cutter,
  // so the stock costs two boolean passes instead of four
  const bore = latheX(
    [
      [-256, 0],
      [-256, 13.6],
      [BA.RX0 - 0.5, 13.6],
      [BA.RX0 - 0.5, 17.9],
      [9, 17.9],
      [9, 16.6],
      [x1 + 5, 16.6],
      [x1 + 5, 0],
    ],
    0,
    0,
    30
  );
  return cut(
    g,
    bore,
    merge([
      // recoil lug, tang and bolt-handle relief
      box(-1, 8.5, -35, 0, -11.2, 11.2),
      box(-246, BA.RX0, -19.5, -8, -8.2, 8.2),
      rbox(-230, -194, -24, 14, 12, 40, 6),
    ])
  );
}

const CHEEKPIECE: Pt[] = [
  [-450, -2],
  [-438, 7],
  [-352, 7],
  [-326, -2],
  [-352, -22],
  [-438, -26],
];

function loftStock(style: LoftStyle): PartGeo {
  const s = LOFTS[style];
  const sec = loftSection(s);
  // denser rings through the grip, where the profile turns fastest
  const xs = [
    ...range(s.x0, -330, 12),
    ...range(-325, -200, 6),
    ...range(-192, s.x1 - 14, 16),
    ...range(s.x1 - 10, s.x1, 2.5),
  ];
  let body = inlet(loftX(xs, sec, 30), s.x1);
  if (style === "thumbhole") {
    // the thumbhole, and vents along the forend
    const cutters: BufferGeometry[] = [
      extrudeXY(
        poly(
          [
            [-302, -10],
            [-262, -20],
            [-256, -50],
            [-288, -62],
            [-308, -40],
          ],
          12
        ),
        -40,
        40
      ),
    ];
    for (let x = 120; x < 330; x += 42) {
      cutters.push(extrudeXY(slot(x, -27, 30, 8), -40, 40));
    }
    body = cut(body, merge(cutters));
  }
  const k = new Kit().add("furniture", body);
  const shell = (x0: number, x1: number, d: number) =>
    loftX(
      range(x0, x1, 2.2),
      (x2: number): Section => {
        const b = sec(x2);
        return { ...b, top: b.top + d, bot: b.bot - d, hw: b.hw + d };
      },
      32
    );
  if (style === "classic" || style === "montecarlo") {
    // raised cheekpiece on the left of the butt
    const lift = style === "montecarlo" ? 6 : 0;
    k.add(
      "furniture",
      extrudeXY(
        poly(
          CHEEKPIECE.map(([x, y]) => [x, y + lift] as Pt),
          14
        ),
        -21.5,
        -10,
        5,
        3
      )
    );
  }
  if (style === "mcst") {
    k.add(
      "furniture",
      extrudeXY(
        poly(
          CHEEKPIECE.map(([x, y]) => [x, y + 8] as Pt),
          14
        ),
        -20.5,
        -9,
        5,
        3
      )
    );
  }
  if (style === "classic") {
    k.add("polymer", cylY(12.5, -108.5, -104.5, -279, 0, 24));
  }
  if (style === "classic" || style === "montecarlo") {
    // checkering panels on both sides of the wrist and the forend
    for (const side of [1, -1] as const) {
      k.add(
        "furniture",
        checkering(sec, -262, -42, 22, 17, side),
        checkering(sec, 140, -22, 62, 9, side)
      );
    }
  }
  if (style === "montecarlo") {
    // black forend tip and grip cap
    k.add(
      "polymer",
      cut(shell(s.x1 - 16, s.x1, 0.3), cylX(16.4, s.x1 - 20, s.x1 + 5)),
      cylY(13, -110, -105.5, -281, 0, 24)
    );
  }
  if (style === "hunter" || style === "renegade") {
    // length-of-pull spacers
    for (const x of [s.x0 + 8, s.x0 + 15])
      k.add("polymer", shell(x, x + 2.2, 0.5));
  }
  if (style === "hunter") {
    // M-LOK slots under the forend
    for (const x of [262, 300, 338]) {
      k.add("polymer", rbox(x - 15, x + 15, -46.6, -45.4, -3.7, 3.7, 0.5));
    }
  }
  if (style === "renegade" || style === "mcst") {
    // flush QD sling cups on both sides of the butt
    k.add(
      "steel",
      cylZ(5.5, 18, 20.5, -440, -70, 18),
      cylZ(5.5, -20.5, -18, -440, -70, 18)
    );
  }
  return k.build();
}

export type ChassisStyle =
  | "chassis"
  | "acc"
  | "xrs"
  | "lss"
  | "lsscomp"
  | "pro700"
  | "folding";

interface ChassisSpec {
  /** x of the front of the forend */
  forend: number;
  /** length of the ARCA rail under the forend (0 = none) */
  arca: number;
  butt: "skeleton" | "spine" | "solid" | "tube" | "pro" | "folding";
  cheek: boolean;
  /** material of the aluminium core where it differs from the panels */
  core: MatKey;
  sideSlots: boolean;
}

const CHASSIS: Record<ChassisStyle, ChassisSpec> = {
  chassis: {
    forend: 386,
    arca: 0,
    butt: "skeleton",
    cheek: true,
    core: "furniture",
    sideSlots: true,
  },
  acc: {
    forend: 400,
    arca: 280,
    butt: "spine",
    cheek: true,
    core: "furniture",
    sideSlots: true,
  },
  xrs: {
    forend: 300,
    arca: 0,
    butt: "solid",
    cheek: false,
    core: "black",
    sideSlots: false,
  },
  lss: {
    forend: 350,
    arca: 0,
    butt: "tube",
    cheek: true,
    core: "furniture",
    sideSlots: true,
  },
  lsscomp: {
    forend: 380,
    arca: 254,
    butt: "tube",
    cheek: true,
    core: "furniture",
    sideSlots: false,
  },
  pro700: {
    forend: 340,
    arca: 0,
    butt: "pro",
    cheek: true,
    core: "furniture",
    sideSlots: true,
  },
  folding: {
    forend: 360,
    arca: 0,
    butt: "folding",
    cheek: true,
    core: "furniture",
    sideSlots: true,
  },
};

const isChassis = (s: StockStyle): s is ChassisStyle => s in CHASSIS;

const SKELETON: (Pt | [number, number, number])[] = [
  [-264, -16, 4],
  [-300, -1, 8],
  [-478, -1, 3],
  [-478, -122, 3],
  [-430, -122, 6],
  [-408, -104, 12],
  [-300, -70, 12],
  [-266, -56, 4],
];

function chassisStock(style: ChassisStyle): PartGeo {
  const c = CHASSIS[style];
  const k = new Kit();
  // action bed with the V-block inletting
  const zr = Math.sqrt(17.8 * 17.8 - 4);
  const a0 = (Math.atan2(2, zr) * 180) / Math.PI;
  const bed = poly([
    [24, -46, 2],
    [24, -2, 2],
    [20, 2, 1],
    ...arc(0, 0, 17.8, a0, -180 - a0, 22),
    [-20, 2, 1],
    [-24, -2, 2],
    [-24, -46, 2],
    [-18, -52, 2],
    [18, -52, 2],
  ]);
  let centre = extrudeZY(bed, -234, -2, 1.5);
  centre = cut(centre, box(-114.5, -36.5, -60, -10, -13.5, 13.5));
  k.add(c.core, centre);

  // free-float forend: an open-topped channel with M-LOK slots
  const fore = poly([
    [25, -40, 3],
    [25, 2, 1],
    [22, 6, 1],
    [19, 6, 1],
    [19, -22, 3],
    [15, -27, 3],
    [-15, -27, 3],
    [-19, -22, 3],
    [-19, 6, 1],
    [-22, 6, 1],
    [-25, 2, 1],
    [-25, -40, 3],
    [-19, -46, 3],
    [19, -46, 3],
  ]);
  let forend = extrudeZY(fore, -2, c.forend, 2.5);
  const slots: BufferGeometry[] = [];
  const arca0 = c.forend - 10 - c.arca;
  for (let x = 42; x < c.forend - 16; x += 46) {
    if (c.sideSlots) {
      slots.push(
        rbox(x - 16, x + 16, -21.7, -14.3, 18, 27, 1.6),
        rbox(x - 16, x + 16, -21.7, -14.3, -27, -18, 1.6)
      );
    }
    if (x > 60 && !(c.arca && x + 16 > arca0)) {
      slots.push(rbox(x - 16, x + 16, -50, -26, -3.7, 3.7, 1.6));
    }
  }
  if (slots.length) forend = cut(forend, merge(slots));
  k.add(c.core, forend);
  if (!c.sideSlots) {
    // polymer side panels over the aluminium core
    k.add(
      "furniture",
      rbox(14, c.forend - 16, -38, -6, 24.4, 26.6, 1.5),
      rbox(14, c.forend - 16, -38, -6, -26.6, -24.4, 1.5)
    );
  }
  if (c.arca) {
    // ARCA-Swiss dovetail under the forend
    k.add(
      "black",
      extrudeZY(
        poly([
          [19, -46],
          [-19, -46],
          [-16, -50.5],
          [-19, -53.5],
          [-19, -56],
          [19, -56],
          [19, -53.5],
          [16, -50.5],
        ]),
        arca0,
        c.forend - 10,
        0.8
      )
    );
  }

  // vertical pistol grip
  k.add(
    "furniture",
    extrudeXY(
      poly(
        [
          [-212, -50, 0],
          [-222, -70, 6],
          [-226, -84, 8],
          [-236, -104, 6],
          [-242, -124, 6],
          [-246, -135, 4],
          [-270, -138, 4],
          [-272, -126, 6],
          [-262, -96, 10],
          [-256, -66, 8],
          [-252, -50, 0],
        ],
        4
      ),
      -14,
      14,
      5,
      3
    )
  );

  // stock adaptor behind the action
  k.add(c.core, rbox(-266, -230, -56, -15, -17, 17, 3, 2));
  if (c.butt === "skeleton" || c.butt === "folding" || c.butt === "pro") {
    const holes =
      c.butt === "pro"
        ? [
            poly(
              [
                [-316, -14],
                [-392, -14],
                [-392, -62],
                [-316, -46],
              ],
              8
            ),
            poly(
              [
                [-406, -14],
                [-452, -14],
                [-452, -96],
                [-432, -98],
                [-406, -76],
              ],
              8
            ),
          ]
        : [
            poly(
              [
                [-318, -16],
                [-446, -16],
                [-446, -90],
                [-424, -92],
                [-402, -80],
                [-318, -54],
              ],
              9
            ),
          ];
    k.add(
      "furniture",
      extrudeXY(withHoles(poly(SKELETON, 4), ...holes), -13, 13, 3, 2)
    );
  } else if (c.butt === "solid") {
    k.add(
      "furniture",
      extrudeXY(
        poly(
          [
            [-264, -16, 4],
            [-300, 8, 8],
            [-478, 10, 3],
            [-478, -122, 3],
            [-430, -122, 6],
            [-408, -104, 12],
            [-300, -70, 12],
            [-266, -56, 4],
          ],
          4
        ),
        -14,
        14,
        4,
        3
      )
    );
  } else if (c.butt === "spine") {
    // top spine, diagonal brace, butt column and bag rider
    k.add(
      "furniture",
      rbox(-470, -262, -26, -6, -11, 11, 4, 2),
      rbox(-480, -462, -122, 4, -15, 15, 4, 2),
      extrudeXY(
        poly(
          [
            [-266, -40],
            [-266, -58],
            [-466, -118],
            [-466, -98],
          ],
          3
        ),
        -9,
        9,
        3,
        2
      )
    );
    k.add("black", rbox(-470, -400, -125, -113, -10, 10, 3));
  } else {
    // buffer-tube style receiver extension with a fixed precision stock on it
    k.add("black", cylX(15, -440, -262, -24, 0, 32));
    k.add(
      "furniture",
      extrudeXY(
        poly(
          [
            [-350, -6],
            [-478, -6],
            [-478, -122],
            [-436, -122],
            [-404, -60],
            [-350, -42],
          ],
          5
        ),
        -14,
        14,
        4,
        3
      )
    );
  }
  if (c.butt === "folding") {
    // hinge knuckle and release button on the right
    k.add(
      "black",
      rbox(-276, -262, -54, -14, -17.5, 17.5, 3),
      cylY(6, -52, -42.5, -269, 18.5, 18),
      cylY(6, -41.5, -29.5, -269, 18.5, 18),
      cylY(6, -28.5, -18, -269, 18.5, 18)
    );
    k.add("steelBright", cylY(2.2, -53.5, -16.5, -269, 18.5, 12));
    k.add("steel", cylZ(3.5, 17, 21, -284, -30, 14));
  }
  if (c.cheek) {
    // adjustable cheek riser on two posts, with its lock knob on the left
    const top = curve([
      [-462, 17],
      [-448, 22],
      [-360, 23],
      [-322, 20],
      [-304, 13],
      [-298, 9],
    ]);
    const hwr = curve([
      [-462, 13],
      [-450, 15.5],
      [-330, 15.5],
      [-298, 12],
    ]);
    k.add(
      "furniture",
      loftX(
        range(-462, -298, 6),
        (x): Section => ({
          top: top(x),
          bot: 6,
          hw: hwr(x),
          n: 2.8,
          nb: 6,
          taper: 0,
          tt: 0.22,
        }),
        28
      )
    );
    // posts with their clamp collars
    k.add(
      "steel",
      cylY(3.6, -3, 8, -332, 0, 14),
      cylY(3.6, -3, 8, -428, 0, 14)
    );
    k.add(
      "black",
      cylY(6, -1.5, 1.5, -332, 0, 18),
      cylY(6, -1.5, 1.5, -428, 0, 18)
    );
    k.add("black", knobZ(7, -24, -13, -380, 12).translate(0, -8, 0));
  }
  // butt plate with LOP spacers and height adjustment
  k.add(
    "black",
    rbox(-488, -478, -122, 6, -17.5, 17.5, 3),
    rbox(-484, -482, -123, 7, -18, 18, 1),
    cylZ(2.2, -15, 15, -470, -60, 12),
    // butt-plate height wheel and its lock screw
    knobZ(8, 15, 19.5, -472, 18).translate(0, -40, 0),
    knobZ(8, -19.5, -15, -472, 18).translate(0, -40, 0)
  );
  k.add("steel", cylZ(3, 17.5, 19.5, -472, -86, 12));
  // QD cups on both sides of the stock adaptor
  k.add(
    "steel",
    cylZ(5.5, 16, 18.2, -252, -38, 18),
    cylZ(5.5, -18.2, -16, -252, -38, 18)
  );
  return k.build();
}

export function stock(style: StockStyle): PartGeo {
  return isChassis(style) ? chassisStock(style) : loftStock(style);
}

export function recoilPad(style: StockStyle): PartGeo {
  if (isChassis(style)) {
    const sec = (x: number): Section => {
      const t = (-488 - x) / 20;
      const r =
        t > 0.5
          ? 6 * (1 - Math.sqrt(Math.max(0, 1 - ((t - 0.5) / 0.5) ** 2)))
          : 0;
      return { top: 5 - r, bot: -121 + r, hw: 17 - r, n: 4, nb: 4, taper: 0 };
    };
    return new Kit()
      .add("rubber", loftX(range(-508, -488, 2.5).reverse(), sec, 28))
      .build();
  }
  const x0 = LOFTS[style].x0;
  const base = loftSection(LOFTS[style])(x0);
  const sec = (x: number): Section => {
    const t = (x0 - x) / 25;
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
    loftX(range(x0 - 25, x0, 2.5).reverse(), sec, 32)
  );
  // the white line spacer of a classic pad
  if (style === "classic" || style === "montecarlo") {
    k.add(
      "white",
      loftX(
        [x0 - 1.6, x0],
        (x) => ({
          ...sec(x),
          top: base.top - 0.2,
          bot: base.bot + 0.2,
          hw: base.hw - 0.2,
        }),
        32
      )
    );
  }
  return k.build();
}

export function slingStud(): PartGeo {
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

/** Short Picatinny section under the forend for the bipod: on the sling stud, or in M-LOK slots. */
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
/** Depth from the stock bottom to the face the bipod clamps to. */
export const bipodRailDepth = (mlok: boolean) => (mlok ? 12 : 20);

/* ------------------------------------------------------------------ */
/* scopes and rings                                                    */
/* ------------------------------------------------------------------ */

export type ScopeKind = "vxf" | "pst" | "lpvo" | "vxf27" | "dbt" | "razor56";

export interface ScopeSpec {
  tubeR: number;
  /** ring centre height above the rail top */
  h: number;
  /** ring positions along the scope, measured from the eyepiece face */
  rings: [number, number];
  len: number;
  /** where the eyepiece face wants to sit for proper eye relief */
  ocular: number;
  /** objective bell radius and where along the scope the bell starts to swell */
  objR: number;
  bellU: number;
}

export const SCOPES: Record<ScopeKind, ScopeSpec> = {
  vxf: {
    tubeR: 12.7,
    h: 26,
    rings: [118, 208],
    len: 315,
    ocular: -295,
    objR: 23.6,
    bellU: 236,
  },
  pst: {
    tubeR: 15,
    h: 30,
    rings: [135, 255],
    len: 396,
    ocular: -300,
    objR: 29.5,
    bellU: 300,
  },
  lpvo: {
    tubeR: 15,
    h: 24,
    rings: [118, 198],
    len: 267,
    ocular: -290,
    objR: 18.5,
    bellU: 222,
  },
  vxf27: {
    tubeR: 12.7,
    h: 24,
    rings: [110, 190],
    len: 280,
    ocular: -290,
    objR: 20.4,
    bellU: 225,
  },
  dbt: {
    tubeR: 15,
    h: 28,
    rings: [127, 237],
    len: 340,
    ocular: -297,
    objR: 25.7,
    bellU: 262,
  },
  razor56: {
    tubeR: 17,
    h: 36,
    rings: [135, 255],
    len: 395,
    ocular: -305,
    objR: 33,
    bellU: 285,
  },
};

/** Scope in its own frame: the eyepiece face is x = 0, the tube axis is y = z = 0. */
export function scope(kind: ScopeKind): PartGeo {
  if (kind === "vxf27" || kind === "dbt" || kind === "razor56") {
    return scopeMore(kind);
  }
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
      knobZ(10.5, 15, 29, 158, 24)
    );
    k.add("gold", tubeX(23.8, 23.3, 295, 298.5, 0, 0, 48));
    k.add("white", box(69, 70.4, 17.8, 18.5, -0.8, 0.8));
    k.add(
      "lensDark",
      cylX(16, 11.2, 11.8, 0, 0, 32),
      cylX(20.4, 301.2, 301.8, 0, 0, 32)
    );
    k.add("glass", lensAt(16.2, 4), lensAt(20.6, 310));
  } else if (kind === "pst") {
    k.add(
      "black",
      latheX(
        [
          [14, 0],
          [14, 18.5],
          [0, 18.5],
          [0, 21],
          [1.5, 22],
          [66, 22],
          [70, 20.5],
          [96, 20.5],
          [98, 19.4],
          [112, 15],
          [300, 15],
          [335, 29.5],
          [393, 29.5],
          [396, 28.5],
          [396, 26],
          [382, 26],
          [382, 0],
        ],
        0,
        0,
        48
      ),
      knobX(22, 2, 12, 36, 0.6),
      knobX(20.5, 72, 94, 36, 0.8),
      // throw lever on the magnification ring
      rotX(rbox(80, 88, 20, 31, -2.5, 2.5, 1), -40),
      rbox(165, 215, -18, 18, -18, 18, 7, 3),
      // exposed elevation and windage turrets
      cylY(14, 17, 22, 190, 0, 32),
      knobY(16.5, 22, 46, 190, 32),
      cylY(14.6, 46, 49, 190, 0, 32),
      cylZ(14, 17, 22, 190, 0, 32),
      knobZ(16.5, 22, 41, 190, 32),
      cylZ(14.6, 41, 43, 190, 0, 32),
      // side focus with the illumination dial on its end
      cylZ(14, -22, -17, 190, 0, 32),
      knobZ(19, -40, -22, 190, 36),
      knobZ(10, -48, -40, 190, 20)
    );
    k.add(
      "white",
      box(189.4, 190.6, 46, 49.2, 15.2, 15.6),
      box(189.4, 190.6, -0.6, 0.6, 43, 43.3),
      box(189.4, 190.6, 30, 32, 16.6, 17.2)
    );
    k.add(
      "lensDark",
      cylX(18.5, 13.2, 13.8, 0, 0, 32),
      cylX(26, 381.2, 381.8, 0, 0, 32)
    );
    k.add("glass", lensAt(18.6, 5), lensAt(26.1, 391));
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
      knobZ(11.5, 17, 28, 152, 24),
      knobZ(11.5, -28, -17, 152, 24)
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
  // the cap is a separate half: a hairline split runs round at the tube centre
  const body = cut(
    extrudeZY(withHoles(poly(outline), circle(0, h, tubeR)), -10, 10, 0.8),
    merge([
      box(-11, 11, h - 0.3, h + 0.3, tubeR - 0.5, R + 1),
      box(-11, 11, h - 0.3, h + 0.3, -R - 1, -tubeR + 0.5),
    ])
  );
  const k = new Kit().add("black", railClamp(20, 4.6), body);
  for (const side of [1, -1]) {
    const z0 = side > 0 ? R - 1.5 : -R - 4.5;
    k.add(
      "black",
      rbox(-8, 8, h - 2.6, h - 0.3, z0, z0 + 6, 0.8),
      rbox(-8, 8, h + 0.3, h + 2.6, z0, z0 + 6, 0.8)
    );
    for (const x of [-4.4, 4.4]) {
      k.add("steel", cylY(2.3, h + 2.6, h + 3.8, x, side * (R + 1.5), 14));
      k.add("lensDark", prismAt(1, h + 3.75, h + 3.9, x, side * (R + 1.5)));
    }
  }
  return k.build();
}

/** Hex socket in a cap screw head. */
function prismAt(r: number, y0: number, y1: number, x: number, z: number) {
  const g = new THREE.CylinderGeometry(r, r, y1 - y0, 6);
  g.translate(x, (y0 + y1) / 2, z);
  return norm(g);
}

/** The later scopes: compact 2-7x, 4-16x tactical and a 56 mm long-range scope. */
function scopeMore(kind: "vxf27" | "dbt" | "razor56"): PartGeo {
  const k = new Kit();
  const lensAt = (r: number, x: number) =>
    cylX(r, x - 0.35, x + 0.35, 0, 0, 32);
  if (kind === "vxf27") {
    k.add(
      "black",
      latheX(
        [
          [11, 0],
          [11, 15.8],
          [0, 15.8],
          [0, 18.6],
          [1.4, 19.5],
          [46, 19.5],
          [50, 18.2],
          [55, 17.4],
          [71, 17.4],
          [73, 16.2],
          [88, 12.7],
          [225, 12.7],
          [245, 20.4],
          [277, 20.4],
          [280, 19.4],
          [280, 17.5],
          [268, 17.5],
          [268, 0],
        ],
        0,
        0,
        48
      ),
      knobX(17.4, 56, 70, 30, 0.6),
      rbox(130, 164, -15.5, 15.5, -15.5, 15.5, 6, 3),
      knobY(10.5, 15, 29, 147, 24),
      knobZ(10.5, 15, 27, 147, 24)
    );
    k.add("gold", tubeX(20.6, 20.1, 262, 265.5, 0, 0, 48));
    k.add("white", box(63, 64.4, 17.6, 18.3, -0.8, 0.8));
    k.add(
      "lensDark",
      cylX(15.8, 10.2, 10.8, 0, 0, 32),
      cylX(17.4, 267.2, 267.8, 0, 0, 32)
    );
    k.add("glass", lensAt(16, 4), lensAt(17.6, 276));
  } else if (kind === "dbt") {
    k.add(
      "black",
      latheX(
        [
          [13, 0],
          [13, 18],
          [0, 18],
          [0, 20.6],
          [1.5, 21.5],
          [62, 21.5],
          [66, 20.2],
          [88, 20.2],
          [90, 19],
          [104, 15],
          [262, 15],
          [290, 25.7],
          [337, 25.7],
          [340, 24.7],
          [340, 22.5],
          [327, 22.5],
          [327, 0],
        ],
        0,
        0,
        48
      ),
      knobX(21.5, 2, 12, 36, 0.6),
      knobX(20.2, 68, 87, 36, 0.8),
      rbox(150, 192, -17.5, 17.5, -17.5, 17.5, 7, 3),
      // exposed turrets of medium height
      cylY(13, 16.5, 20, 171, 0, 32),
      knobY(14.5, 20, 37, 171, 30),
      cylY(13, 37, 39.5, 171, 0, 32),
      cylZ(13, 16.5, 20, 171, 0, 32),
      knobZ(14.5, 20, 34, 171, 30),
      // side focus on the left
      cylZ(13, -21, -16.5, 171, 0, 32),
      knobZ(16.5, -36, -21, 171, 32)
    );
    k.add(
      "white",
      box(170.4, 171.6, 37, 39.7, 13.2, 13.6),
      box(170.4, 171.6, -0.6, 0.6, 34, 34.3)
    );
    k.add(
      "lensDark",
      cylX(18, 12.2, 12.8, 0, 0, 32),
      cylX(22.5, 326.2, 326.8, 0, 0, 32)
    );
    k.add("glass", lensAt(18.1, 5), lensAt(22.6, 336));
  } else {
    k.add(
      "black",
      latheX(
        [
          [15, 0],
          [15, 19.5],
          [0, 19.5],
          [0, 22],
          [1.6, 23],
          [68, 23],
          [72, 22],
          [96, 22],
          [98, 21],
          [112, 17],
          [285, 17],
          [320, 33],
          [391, 33],
          [395, 31.8],
          [395, 29.5],
          [380, 29.5],
          [380, 0],
        ],
        0,
        0,
        56
      ),
      knobX(23, 2, 14, 40, 0.6),
      knobX(22, 74, 95, 40, 0.9),
      // throw lever on the magnification ring
      rotX(rbox(81, 90, 21, 34, -2.8, 2.8, 1.2), -40),
      rbox(160, 215, -21, 21, -21, 21, 8, 3),
      // big exposed turrets with locking rings and side focus
      cylY(16, 20, 26, 187, 0, 32),
      knobY(19, 26, 52, 187, 36),
      cylY(17, 52, 56, 187, 0, 32),
      cylZ(16, 20, 26, 187, 0, 32),
      knobZ(19, 26, 46, 187, 36),
      cylZ(17, 46, 49, 187, 0, 32),
      cylZ(16, -26, -20, 187, 0, 32),
      knobZ(22, -46, -26, 187, 40),
      knobZ(11, -54, -46, 187, 20)
    );
    k.add(
      "white",
      box(186.4, 187.6, 52, 56.2, 17.2, 17.6),
      box(186.4, 187.6, -0.6, 0.6, 49, 49.3)
    );
    k.add(
      "lensDark",
      cylX(19.5, 14.2, 14.8, 0, 0, 32),
      cylX(29.5, 379.2, 379.8, 0, 0, 32)
    );
    k.add("glass", lensAt(19.6, 6), lensAt(29.6, 390));
  }
  return k.build();
}

/* ------------------------------------------------------------------ */
/* sling, cheek accessories, iron sights                               */
/* ------------------------------------------------------------------ */

/** Closed solid through a run of rings (each ring a loop of points). */
function ringsToSolid(rings: Vec3[][]): BufferGeometry {
  const seg = rings[0].length;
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
  const centre = (r: Vec3[]): Vec3 => {
    const s: Vec3 = [0, 0, 0];
    for (const p of r) for (let k = 0; k < 3; k++) s[k] += p[k] / r.length;
    return s;
  };
  const c0 = centre(rings[0]);
  const c1 = centre(rings[last]);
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

export type SlingStyle = "rls" | "comfort" | "vickers" | "leather";

/**
 * Sling hanging between the two stud eyes (gun space). The strap lies flat
 * across the rifle (its width along Z) and sags under its own weight.
 */
export function sling(style: SlingStyle, front: Vec3, rear: Vec3): PartGeo {
  const k = new Kit();
  const w0 = style === "rls" ? 25 : style === "leather" ? 28 : 32;
  const drop = 9;
  const a: Vec3 = [front[0], front[1] - drop - w0 / 2, 0];
  const b: Vec3 = [rear[0], rear[1] - drop - w0 / 2, 0];
  const n = 40;
  const pts: Vec3[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    pts.push([
      a[0] + (b[0] - a[0]) * t,
      a[1] + (b[1] - a[1]) * t - 80 * Math.sin(Math.PI * t),
      0,
    ]);
  }
  const rings: Vec3[][] = pts.map((p, i) => {
    const t = i / n;
    const q = pts[Math.min(n, i + 1)];
    const o = pts[Math.max(0, i - 1)];
    const tx = q[0] - o[0];
    const ty = q[1] - o[1];
    const l = Math.hypot(tx, ty) || 1;
    const nx = -ty / l;
    const ny = tx / l;
    const pad =
      style === "comfort" && t > 0.2 && t < 0.8
        ? Math.sin((Math.PI * (t - 0.2)) / 0.6)
        : 0;
    const w = (w0 + 26 * pad) / 2;
    const th = (style === "leather" ? 3.5 : 2.2) / 2 + 2.6 * pad;
    // hanging from swivels, the strap shows its flat face from the side
    return [
      [p[0] + nx * w, p[1] + ny * w, th],
      [p[0] - nx * w, p[1] - ny * w, th],
      [p[0] - nx * w, p[1] - ny * w, -th],
      [p[0] + nx * w, p[1] + ny * w, -th],
    ];
  });
  const mat: MatKey =
    style === "comfort"
      ? "rubber"
      : style === "leather"
        ? "leather"
        : "polymer";
  k.add(mat, ringsToSolid(rings));
  // swivel loops on the studs, with the strap passing through them
  for (const p of [front, rear]) {
    const h = w0 / 2 + 1.5;
    const cx = p[0];
    const cy = p[1] - drop - h + 4;
    k.add(
      "steel",
      extrudeXY(
        withHoles(
          rect(cx - 4.5, cx + 4.5, cy - h - 2.4, cy + h + 2.4, 2),
          rect(cx - 2, cx + 2, cy - h, cy + h, 1)
        ),
        -1.6,
        1.6
      ),
      cylZ(1.6, -4, 4, p[0], p[1], 10),
      rbox(p[0] - 1.6, p[0] + 1.6, cy + h, p[1] + 1, -1.5, 1.5, 0.6)
    );
  }
  if (style === "vickers") {
    // pull-tab adjuster and buckle a third of the way along
    const p = pts[14];
    k.add(
      "black",
      rbox(p[0] - 10, p[0] + 10, p[1] - 19, p[1] + 19, -3, 3, 1.5)
    );
  }
  return k.build();
}

export type CheekStyle = "beartooth" | "carrier" | "leather";

/** Strap-on comb raiser, cartridge carrier or lace-up cheek pad around the butt. */
export function cheekPiece(style: CheekStyle, stockStyle: StockStyle): PartGeo {
  const k = new Kit();
  const x0 = stockButtX(stockStyle);
  const sec = (x: number): Section =>
    stockSection(stockStyle, x) ?? {
      top: 0,
      bot: -60,
      hw: 15,
      n: 3,
      nb: 3,
      taper: 0,
    };
  const [a, b] =
    style === "beartooth"
      ? [x0 + 40, x0 + 150]
      : style === "carrier"
        ? [x0 + 45, x0 + 108]
        : [x0 + 34, x0 + 140];
  const raise = style === "beartooth" ? 11 : style === "leather" ? 4 : 0;
  const sleeve = loftX(
    range(a, b, 4),
    (x) => {
      const s = sec(x);
      const hump = Math.sin((Math.PI * (x - a)) / (b - a)) ** 0.35;
      return {
        ...s,
        top: s.top + 2.4 + raise * hump,
        bot: s.bot - 2.4,
        hw: s.hw + 2.4,
      };
    },
    32
  );
  k.add(
    style === "beartooth"
      ? "rubber"
      : style === "leather"
        ? "leather"
        : "polymer",
    sleeve
  );
  if (style === "carrier") {
    // five rounds in elastic loops on the right side
    const s = sec((a + b) / 2);
    const yc = (s.top + s.bot) / 2 + 4;
    for (let i = 0; i < 5; i++) {
      const x = a + 10 + i * 10.5;
      const z = sec(x).hw + 7.5;
      k.add("brass", cylY(5.6, yc - 28, yc + 14, x, z, 14));
      k.add("copper", cylY(4.4, yc + 14, yc + 30, x, z, 14, 0.8));
    }
  }
  if (style === "leather") {
    // lacing down the right side
    for (let i = 0; i < 5; i++) {
      const x = a + 18 + i * 18;
      const s = sec(x);
      k.add(
        "white",
        box(x - 6, x + 6, s.bot + 20, s.bot + 22, s.hw + 1.8, s.hw + 3)
      );
    }
  }
  return k.build();
}

export type SightStyle = "factory" | "firesight";

/** Front sight in its own frame: barrel axis at y = z = 0, sight centred on x = 0. */
export function frontSight(style: SightStyle, r: number): PartGeo {
  const k = new Kit();
  const mat: MatKey = style === "factory" ? "metal" : "black";
  k.add(
    mat,
    tubeX(r + 1.8, r - 0.2, -14, 5, 0, 0, 32),
    extrudeXY(
      poly(
        [
          [-24, r - 1],
          [-6, r + 8],
          [5, r + 8],
          [5, r - 1],
        ],
        1
      ),
      -3.6,
      3.6,
      0.8,
      2
    )
  );
  if (style === "factory") {
    k.add(
      mat,
      box(-1.2, 1.2, r + 7, r + 14, -1, 1),
      tubeX(5.6, 4.9, -6, 5, r + 13.5, 0, 24)
    );
    k.add("gold", sphere(1.7, 0, r + 14.5, 0));
  } else {
    k.add(
      "black",
      rbox(-7, 4, r + 7, r + 16, 1.6, 3.4, 0.6),
      rbox(-7, 4, r + 7, r + 16, -3.4, -1.6, 0.6)
    );
    k.add("red", cylX(1.4, -6, 3, r + 13.5, 0, 10));
  }
  return k.build();
}

/** Rear sight in its own frame, like the front. */
export function rearSight(style: SightStyle, r: number): PartGeo {
  const k = new Kit();
  const mat: MatKey = style === "factory" ? "metal" : "black";
  k.add(
    mat,
    tubeX(r + 1.8, r - 0.2, -7, 7, 0, 0, 32),
    rbox(-8, 8, r - 1, r + 4, -6, 6, 1.2)
  );
  const leaf =
    style === "factory"
      ? poly([
          [-10, r + 3],
          [10, r + 3],
          [10, r + 12],
          [1.8, r + 12],
          [0, r + 9],
          [-1.8, r + 12],
          [-10, r + 12],
        ])
      : poly([
          [-11, r + 3],
          [11, r + 3],
          [11, r + 14],
          [2.4, r + 14],
          [2.4, r + 10],
          [-2.4, r + 10],
          [-2.4, r + 14],
          [-11, r + 14],
        ]);
  k.add(mat, extrudeZY(leaf, -1.2, 1.2, 0.3));
  if (style === "firesight") {
    k.add(
      "green",
      cylX(1.3, -1.4, 1.6, r + 11.5, 5, 10),
      cylX(1.3, -1.4, 1.6, r + 11.5, -5, 10)
    );
  }
  return k.build();
}

/* ------------------------------------------------------------------ */
/* bipods drawn here (not in the shared list)                          */
/* ------------------------------------------------------------------ */

export type BipodStyle = "atlas-nc" | "atlas-lw17" | "ckye";

/**
 * Bipod in the shared accessory frame: the rail face it clamps to is y = 0,
 * centred on x = 0, body and legs build up into +y (the platform rolls it 180
 * degrees to hang under the forend).
 */
export function bipod(style: BipodStyle): {
  geo: PartGeo;
  span: [number, number];
} {
  const k = new Kit();
  const ckye = style === "ckye";
  if (style === "atlas-lw17") {
    // American Defense quick-detach lever clamp
    k.add(
      "black",
      railClamp(40, 4),
      rbox(-20, 20, 2, 7, -14, 14, 1.4),
      rotY(rbox(-26, 8, -4, 1, 14, 18.5, 1.6), 6, [0, 0, 16])
    );
  } else if (style === "atlas-nc") {
    // no clamp: a flat base plate with its attaching screw
    k.add("black", rbox(-20, 20, 0, 5, -12, 12, 1.5));
    k.add("steel", cylY(4, -0.6, 0.2, 0, 0, 14));
  } else {
    k.add("black", railClamp(38, 4), rbox(-19, 19, 2, 8, -14, 14, 1.4));
  }
  if (ckye) {
    // wide hub with the pan and cant locks
    k.add(
      "black",
      cylY(22, 7, 32, 0, 0, 40),
      rbox(-30, 30, 22, 40, -26, 26, 6, 3),
      knobX(9, -46, -30, 18).translate(0, 30, 0),
      knobZ(8, -40, -26, 0, 16).translate(0, 30, 0)
    );
  } else {
    k.add(
      "black",
      rbox(-22, 22, 5, 24, -17, 17, 5, 3),
      knobZ(6, -26, -17, 0, 12).translate(0, 15, 0)
    );
  }
  const pivot: Vec3 = ckye ? [0, 32, 24] : [0, 18, 19];
  const splay = ckye ? 30 : 18;
  const place = (g: BufferGeometry, side: 1 | -1) => {
    tr(g, pivot[0], pivot[1], pivot[2]);
    rotX(g, splay, pivot);
    return side === 1 ? g : mirrorZ(g);
  };
  const legLen = ckye ? 210 : 165;
  for (const side of [1, -1] as const) {
    // leg housing, telescoping inner leg and foot
    k.add(
      "black",
      place(rbox(-7, 7, -8, 14, -8, 8, 3), side),
      place(cylY(ckye ? 8 : 6.5, 0, legLen * 0.55, 0, 0, 20), side),
      place(cylY(ckye ? 9 : 7.6, legLen * 0.5, legLen * 0.56, 0, 0, 20), side)
    );
    k.add(
      ckye ? "aluminum" : "black",
      place(cylY(ckye ? 6.2 : 5, legLen * 0.55, legLen, 0, 0, 18), side)
    );
    if (ckye) {
      // spiked foot
      k.add(
        "steel",
        place(cylY(5.6, legLen, legLen + 6, 0, 0, 16), side),
        place(cylY(4.6, legLen + 6, legLen + 18, 0, 0, 16, 0.4), side)
      );
    } else {
      k.add(
        "rubber",
        place(
          latheY([
            [legLen - 2, 0],
            [legLen - 2, 6.6],
            [legLen + 8, 7.4],
            [legLen + 13, 0],
          ]),
          side
        )
      );
    }
  }
  return { geo: k.build(), span: ckye ? [-19, 19] : [-20, 20] };
}

/** Solid of revolution about Y: [y, radius] points. */
function latheY(pts: Pt[]): BufferGeometry {
  return rotZ(latheX(pts, 0, 0, 20), 90);
}
