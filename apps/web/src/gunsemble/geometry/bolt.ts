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

export function barrel(
  contour: Contour,
  lengthIn: number,
  threaded: boolean
): PartGeo {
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
  const re = r(end);
  if (threaded) {
    pts.push([end - 0.8, re], [end, re - 0.6], [end, 7.94]);
    for (let x = end + 1.5; x < mx - 2; x += 2) {
      pts.push([x, 7.94], [x + 0.6, 7.3], [x + 1.2, 7.94]);
    }
    pts.push([mx - 0.6, 7.94], [mx, 7.3], [mx, bore + 1], [mx - 1.4, bore]);
  } else {
    pts.push([mx - 1.3, re], [mx, re - 1], [mx, bore + 1.3], [mx - 1.6, bore]);
  }
  pts.push([BA.SHOULDER, bore]);
  return new Kit().add("metal", latheX(pts, 0, 0, 44)).build();
}

export function scopeBase(): PartGeo {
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
  return new Kit()
    .add(
      "black",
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

export function boltBody(): PartGeo {
  const body = latheX(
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
  return new Kit()
    .add("steelBright", body, lug, rotX(lug.clone(), 180))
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

export function boltHandle(): PartGeo {
  const path = new THREE.CatmullRomCurve3(
    STEM.map((p) => new THREE.Vector3(...p))
  );
  const stem = norm(new THREE.TubeGeometry(path, 24, 4.4, 14, false));
  return new Kit()
    .add(
      "metal",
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

export function boltShroud(): PartGeo {
  return new Kit()
    .add(
      "metal",
      latheX(
        [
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
        36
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

export type TriggerKind = "factory" | "triggertech" | "timney";

export function trigger(kind: TriggerKind): PartGeo {
  const k = new Kit();
  const housing: MatKey =
    kind === "factory"
      ? "steel"
      : kind === "triggertech"
        ? "black"
        : "aluminum";
  k.add(housing, rbox(-205, -150, -47, -17.5, -6.5, 6.5, 1.5));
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
  } else {
    k.add(
      "steelBright",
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
        -4.6,
        4.6,
        1.2,
        2
      )
    );
    k.add(
      "steel",
      cylZ(1.6, -7, 7, -190, -40, 10),
      cylZ(1.6, -7, 7, -158, -24, 10)
    );
  }
  // two-position safety on the right, next to the shroud
  k.add(
    "steel",
    rbox(-224, -203, -21, -9, 6.3, 9, 1),
    rbox(-237, -222, -9, -2.5, 8.5, 13, 1.5),
    // bolt release, inside the front of the trigger guard
    rbox(-149, -144, -61, -46, -2, 2, 0.8)
  );
  return k.build();
}

export type BottomMetal = "bdl" | "dbm";

const GUARD_OUTER: (Pt | [number, number, number])[] = [
  [-127, -48, 0],
  [-130, -72],
  [-141, -82, 8],
  [-193, -82, 8],
  [-205, -70],
  [-208, -48, 0],
];
const GUARD_HOLE: (Pt | [number, number, number])[] = [
  [-135.5, -50.2, 0],
  [-138.5, -70],
  [-147, -76.5, 6],
  [-188, -76.5, 6],
  [-198, -67],
  [-200, -50.2, 0],
];

export function bottomMetal(style: BottomMetal): PartGeo {
  const mat: MatKey = style === "bdl" ? "metal" : "black";
  const k = new Kit();
  k.add(
    mat,
    rbox(-236, -8, -50.8, -46, -9.5, 9.5, 1.5),
    extrudeXY(
      withHoles(poly(GUARD_OUTER, 4), poly(GUARD_HOLE, 3)),
      -4.6,
      4.6,
      1.2,
      2
    )
  );
  if (style === "bdl") {
    // hinged floorplate under the internal magazine, release latch in the guard
    k.add(mat, rbox(-117, -35, -52.5, -47, -11.5, 11.5, 2.5, 3));
    k.add(
      "steel",
      cylZ(1.6, -9, 9, -37, -49.5, 10),
      rbox(-128, -123.5, -57, -49, -3, 3, 1)
    );
  } else {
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
  }
  // screw holes
  k.add(
    "lensDark",
    cylY(5.8, -51, -50.7, -22, 0, 16),
    cylY(5.8, -51, -50.7, -226, 0, 16)
  );
  return k.build();
}

export type MagKind = "flush" | "aics5" | "aics10";

export function magazine(kind: MagKind): PartGeo {
  const k = new Kit();
  if (kind === "flush") {
    // sheet-steel box inside the stock, follower and W spring
    const u = poly([
      [-10.5, -18],
      [-10.5, -46],
      [10.5, -46],
      [10.5, -18],
      [9.7, -18],
      [9.7, -45.2],
      [-9.7, -45.2],
      [-9.7, -18],
    ]);
    k.add(
      "steel",
      extrudeZY(u, -112, -40),
      box(-112, -111.2, -45.2, -18, -9.7, 9.7),
      box(-40.8, -40, -45.2, -18, -9.7, 9.7)
    );
    k.add("steelBright", rbox(-108, -46, -27, -24.5, -9, 9, 1));
    for (let i = 0; i < 3; i++) {
      const y = -29 - i * 5;
      k.add(
        "steel",
        rotZ(box(-104, -50, y - 0.5, y + 0.5, -6, 6), i % 2 ? 4 : -4, [
          -77,
          y,
          0,
        ])
      );
    }
  } else {
    const bottom = kind === "aics5" ? -67 : -104;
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
    // top round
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

export type MuzzleStyle = "hellfire" | "m11" | "omega";

/** Length forward of the thread shoulder. */
export const MUZZLE_LEN: Record<MuzzleStyle | "protector", number> = {
  hellfire: 62,
  m11: 70,
  omega: 180,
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
  } else {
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
  }
  return k.build();
}

/* ------------------------------------------------------------------ */
/* stocks                                                              */
/* ------------------------------------------------------------------ */

export type StockStyle = "hogue" | "classic" | "hunter" | "chassis";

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

const LOFTS: Record<Exclude<StockStyle, "chassis">, LoftStock> = {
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

/** Where the bottom of the stock is at x (for studs and bipod mounts). */
export function stockBottom(style: StockStyle, x: number): number {
  if (style === "chassis") {
    if (x > 0) return -46;
    return curve([
      [-470, -121],
      [-430, -121],
      [-410, -105],
    ])(x);
  }
  return curve(LOFTS[style].bot)(x);
}

/** Sling stud and bipod positions along each stock. */
export const STOCK_POINTS: Record<
  StockStyle,
  { frontStud: number; rearStud: number; bipod: number; mlok: boolean }
> = {
  hogue: { frontStud: 320, rearStud: -420, bipod: 320, mlok: false },
  classic: { frontStud: 312, rearStud: -420, bipod: 312, mlok: false },
  hunter: { frontStud: 362, rearStud: -420, bipod: 300, mlok: true },
  chassis: { frontStud: 250, rearStud: -450, bipod: 330, mlok: true },
};

/** Cut the barreled action's footprint out of a stock. */
function inlet(g: BufferGeometry, x1: number): BufferGeometry {
  return cut(
    g,
    // receiver, with the shroud channel and tang behind it
    merge([
      cylX(17.9, BA.RX0 - 0.5, 9, 0, 0, 40),
      box(-1, 8.5, -35, 0, -11.2, 11.2),
    ]),
    merge([
      cylX(13.6, -256, BA.RX0, 0, 0, 32),
      box(-246, BA.RX0, -19.5, -8, -8.2, 8.2),
    ]),
    // free-float barrel channel
    cylX(16.6, 8, x1 + 5, 0, 0, 40),
    // bolt handle relief
    rbox(-230, -194, -24, 14, 12, 40, 6)
  );
}

function loftStock(style: Exclude<StockStyle, "chassis">): PartGeo {
  const s = LOFTS[style];
  const sec = loftSection(s);
  // denser rings through the grip, where the profile turns fastest
  const xs = [
    ...range(s.x0, -330, 10),
    ...range(-326, -200, 5),
    ...range(-194, s.x1 - 14, 12),
    ...range(s.x1 - 10, s.x1, 2.5),
  ];
  const body = inlet(loftX(xs, sec, 32), s.x1);
  const k = new Kit().add("furniture", body);
  if (style === "classic") {
    // raised cheekpiece on the left of the butt
    k.add(
      "furniture",
      extrudeXY(
        poly(
          [
            [-450, -2],
            [-438, 7],
            [-352, 7],
            [-326, -2],
            [-352, -22],
            [-438, -26],
          ],
          14
        ),
        -21.5,
        -10,
        5,
        3
      )
    );
  }
  if (style === "hunter") {
    // length-of-pull spacers and M-LOK slots under the forend
    for (const x of [-472, -465]) {
      const ring = (x2: number): Section => {
        const b = sec(x2);
        return { ...b, top: b.top + 0.5, bot: b.bot - 0.5, hw: b.hw + 0.5 };
      };
      k.add("polymer", loftX([x, x + 2.2], ring, 32));
    }
    for (const x of [262, 300, 338]) {
      k.add("polymer", rbox(x - 15, x + 15, -46.6, -45.4, -3.7, 3.7, 0.5));
    }
  }
  return k.build();
}

function chassisStock(): PartGeo {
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
  k.add("furniture", centre);

  // free-float forend: an open-topped channel with M-LOK slots on three faces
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
  let forend = extrudeZY(fore, -2, 386, 2.5);
  const slots: BufferGeometry[] = [];
  for (let x = 42; x < 370; x += 46) {
    slots.push(
      box(x - 16, x + 16, -21.7, -14.3, 18, 27),
      box(x - 16, x + 16, -21.7, -14.3, -27, -18)
    );
    if (x > 60) slots.push(box(x - 16, x + 16, -50, -26, -3.7, 3.7));
  }
  forend = cut(forend, merge(slots));
  k.add("furniture", forend);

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

  // stock adaptor behind the action and the skeleton butt
  k.add("furniture", rbox(-266, -230, -56, -15, -17, 17, 3, 2));
  k.add(
    "furniture",
    extrudeXY(
      withHoles(
        poly(
          [
            [-264, -16, 4],
            [-300, -1, 8],
            [-478, -1, 3],
            [-478, -122, 3],
            [-430, -122, 6],
            [-408, -104, 12],
            [-300, -70, 12],
            [-266, -56, 4],
          ],
          4
        ),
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
        )
      ),
      -13,
      13,
      3,
      2
    )
  );
  // adjustable cheek riser on two posts, with its lock knob on the left
  k.add(
    "furniture",
    extrudeXY(
      poly(
        [
          [-302, 6],
          [-292, 18],
          [-456, 22],
          [-460, 6],
        ],
        5
      ),
      -16,
      16,
      5,
      3
    )
  );
  k.add("steel", cylY(3.6, -3, 8, -332, 0, 14), cylY(3.6, -3, 8, -428, 0, 14));
  k.add("black", knobZ(7, -24, -13, -380, 12).translate(0, -8, 0));
  // butt plate with LOP spacers and height adjustment
  k.add(
    "black",
    rbox(-488, -478, -122, 6, -17.5, 17.5, 3),
    rbox(-484, -482, -123, 7, -18, 18, 1),
    cylZ(2.2, -15, 15, -470, -60, 12)
  );
  // QD cups on both sides of the stock adaptor
  k.add(
    "steel",
    cylZ(5.5, 16, 18.2, -252, -38, 18),
    cylZ(5.5, -18.2, -16, -252, -38, 18)
  );
  return k.build();
}

export function stock(style: StockStyle): PartGeo {
  return style === "chassis" ? chassisStock() : loftStock(style);
}

export function recoilPad(style: StockStyle): PartGeo {
  if (style === "chassis") {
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
  const base = loftSection(LOFTS[style])(-480);
  const sec = (x: number): Section => {
    const t = (-480 - x) / 25;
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
    loftX(range(-505, -480, 2.5).reverse(), sec, 32)
  );
  // the white line spacer of a classic pad
  if (style === "classic") {
    k.add(
      "white",
      loftX(
        [-481.6, -480],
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

export type ScopeKind = "vxf" | "pst" | "lpvo";

export interface ScopeSpec {
  tubeR: number;
  /** ring centre height above the rail top */
  h: number;
  /** ring positions along the scope, measured from the eyepiece face */
  rings: [number, number];
  len: number;
  /** where the eyepiece face wants to sit for proper eye relief */
  ocular: number;
}

export const SCOPES: Record<ScopeKind, ScopeSpec> = {
  vxf: { tubeR: 12.7, h: 26, rings: [118, 208], len: 315, ocular: -295 },
  pst: { tubeR: 15, h: 30, rings: [135, 255], len: 396, ocular: -300 },
  lpvo: { tubeR: 15, h: 24, rings: [118, 198], len: 267, ocular: -290 },
};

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
  }
  return k.build();
}
