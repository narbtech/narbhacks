/**
 * Medium-frame double-action .357 Magnum revolver (S&W 686 / Ruger GP100
 * pattern) part geometry.
 *
 * Datum: x = 0 is the rear face of the cylinder and +X points at the muzzle;
 * the bore (and the chamber at 12 o'clock) is y = 0 / z = 0, +Z is the
 * shooter's right. The cylinder turns about the line y = REV.CYL_Y, z = 0 and
 * swings out to the left on its crane. The top strap is y = REV.TOP. Barrel
 * lengths are measured from the cylinder face (x = REV.CYL_X1) to the muzzle,
 * the way revolver barrels are sold. Stand-in proportions, not CAD.
 */
import {
  box,
  cut,
  cylX,
  cylY,
  cylZ,
  extrudeXY,
  extrudeZY,
  flipWinding,
  helixX,
  Kit,
  latheX,
  merge,
  mirrorZ,
  norm,
  type PartGeo,
  type Pt,
  picatinny,
  poly,
  prismX,
  prismZ,
  railClamp,
  rbox,
  rect,
  rotX,
  rotZ,
  sphere,
  THREE,
  tr,
  tubeX,
  withHoles,
} from "./kit";
import { realOr } from "./real/core";
import {
  lugNose,
  lugProfile,
  realFrame,
  realHammer,
  realSaFrame,
  realSaGrip,
} from "./real/revolver";

export type FPt = Pt | [number, number, number];

export const REV = {
  /** Cylinder axis height, its radius, and its rear / front faces. */
  CYL_Y: -13,
  CYL_R: 20,
  CYL_X0: 0,
  CYL_X1: 42,
  /** Top of the top strap. */
  TOP: 13,
  /** Front face of the frame, where the barrel shoulder sits. */
  NOSE_X: 58,
  /** Half width of the frame. */
  HALF_W: 9,
  /** Optic rail on the top strap: extent and the height of its top face. */
  RAIL_X0: 2,
  RAIL_X1: 40,
  RAIL_TOP: 19,
  /** Height of the RMR adapter plate above the rail; the optic sits on it. */
  PLATE_H: 5,
  /** Grip rake from vertical, degrees. */
  RAKE: 32,
};

/** Muzzle position for a barrel of `inches`. */
export const muzzleX = (inches: number) => REV.CYL_X1 + 0.2 + inches * 25.4;
/** Front of the ejector rod (it is shorter under a 3 inch barrel). */
export const rodEnd = (inches: number) =>
  REV.CYL_X1 + Math.max(20, Math.min(48, inches * 25.4 - 32));

const RAKE = (REV.RAKE * Math.PI) / 180;
const SIN = Math.sin(RAKE);
const COS = Math.cos(RAKE);
/** Top of the front strap, just behind the trigger guard. */
const G0: Pt = [-9, -41];
/** Unit vector pointing down the grip (the way the grip slides off). */
export const GRIP_AXIS: Pt = [-SIN, -COS];
/** Point `s` mm down the grip axis from G0 and `d` mm back from the front strap. */
export function gripPt(s: number, d: number): Pt {
  return [G0[0] - SIN * s - COS * d, G0[1] - COS * s + SIN * d];
}
export const gp = (s: number, d: number, r?: number): FPt =>
  r === undefined ? gripPt(s, d) : [...gripPt(s, d), r];

/** Polygon circle drawn as [z, y]: the kit's arcs are too coarse at this size. */
function ringPts(cz: number, cy: number, r: number, n: number): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    out.push([cz + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  return out;
}
const disc = (cz: number, cy: number, r: number, n = 48) =>
  poly(ringPts(cz, cy, r, n));

/* ------------------------------------------------------------------ */
/* cylinder geometry shared by the cylinder, star and cartridges       */
/* ------------------------------------------------------------------ */

/** Chamber radius: the eight-shot cylinder needs slimmer chambers to fit. */
const chamberR = (shots: number) => (shots === 8 ? 4.6 : 4.95);
const STAR_R = 16;
/** Bolt circle: how far the chambers sit from the cylinder axis. */
export const boltCircle = (shots: number) =>
  shots === 8 ? 14.2 : shots === 7 ? 14 : 13;
/** Angle of chamber k in the [z, y] plane, degrees; chamber 0 is under the top strap. */
export const chamberAngle = (shots: number, k: number) =>
  90 + (k * 360) / shots;
/** Centre of chamber k as [y, z]. */
export function chamberYZ(shots: number, k: number): [number, number] {
  const a = (chamberAngle(shots, k) * Math.PI) / 180;
  const R = boltCircle(shots);
  return [REV.CYL_Y + Math.sin(a) * R, Math.cos(a) * R];
}

/** Ray from the axis at angle phi: where it enters (near) / leaves (far) the chambers. */
function chamberHits(shots: number, phi: number) {
  const R = boltCircle(shots);
  let near = Number.POSITIVE_INFINITY;
  let far = 0;
  for (let k = 0; k < shots; k++) {
    const d = phi - (chamberAngle(shots, k) * Math.PI) / 180;
    const off = R * Math.sin(d);
    const along = R * Math.cos(d);
    const cr = chamberR(shots);
    if (along <= 0 || Math.abs(off) >= cr) continue;
    const h = Math.sqrt(cr * cr - off * off);
    near = Math.min(near, along - h);
    far = Math.max(far, along + h);
  }
  return { near, far };
}

/** Extractor star outline: a disc with a scallop where each case sits. */
function starOutline(shots: number): Pt[] {
  const out: Pt[] = [];
  const n = 288;
  for (let i = 0; i < n; i++) {
    const phi = (i / n) * Math.PI * 2;
    const r = Math.min(STAR_R, chamberHits(shots, phi).near);
    out.push([Math.cos(phi) * r, REV.CYL_Y + Math.sin(phi) * r]);
  }
  return out;
}

/** Recess in the cylinder's rear face: the star plus the chamber mouths. */
function starRecess(shots: number): Pt[] {
  const out: Pt[] = [];
  const n = 288;
  for (let i = 0; i < n; i++) {
    const phi = (i / n) * Math.PI * 2;
    const r = Math.max(STAR_R, chamberHits(shots, phi).far);
    out.push([Math.cos(phi) * r, REV.CYL_Y + Math.sin(phi) * r]);
  }
  return out;
}

/** Capsule along X: one closed solid, so several can share a single cut. */
function capsuleX(r: number, x0: number, x1: number, y: number, z: number) {
  const pts: Pt[] = [[x0, 0]];
  for (let i = 1; i <= 6; i++) {
    const a = (i / 6) * (Math.PI / 2);
    pts.push([x0 + r - Math.cos(a) * r, Math.sin(a) * r]);
  }
  for (let i = 1; i <= 6; i++) {
    const a = (i / 6) * (Math.PI / 2);
    pts.push([x1 - r + Math.sin(a) * r, Math.cos(a) * r]);
  }
  return latheX(pts, y, z, 18);
}

/**
 * `rear`: "star" for a swing-out cylinder with an extractor star, "moon" for
 * one cut for a full moon clip, "sa" for a single-action cylinder, which has
 * no star and turns on a base pin.
 */
export type CylRear = "star" | "moon" | "sa";

export function cylinder(
  shots: number,
  fluted: boolean,
  rearKind: CylRear = "star"
): PartGeo {
  const R = REV.CYL_R;
  const cy = REV.CYL_Y;
  const holes = [];
  for (let k = 0; k < shots; k++) {
    const [y, z] = chamberYZ(shots, k);
    holes.push(disc(z, y, chamberR(shots), 28));
  }
  const sa = rearKind === "sa";
  let body = extrudeZY(
    withHoles(disc(0, cy, R, 96), ...holes, disc(0, cy, sa ? 3.2 : 4.6, 24)),
    3,
    REV.CYL_X1,
    1.1,
    2
  );
  const rearHoles = [];
  for (let k = 0; k < shots; k++) {
    const [y, z] = chamberYZ(shots, k);
    rearHoles.push(disc(z, y, chamberR(shots), 28));
  }
  const rear = extrudeZY(
    sa
      ? withHoles(disc(0, cy, R, 96), ...rearHoles, disc(0, cy, 3.2, 20))
      : withHoles(disc(0, cy, R, 96), poly(starRecess(shots))),
    REV.CYL_X0,
    3,
    0.5,
    1
  );

  const cutters: THREE.BufferGeometry[] = [];
  // bolt notches the cylinder stop drops into, centred on 6 o'clock, each
  // with the shallow lead ramp (the turn line) the stop rides in ahead of it
  const notch = poly([
    [-1.7, cy + R - 1.4],
    [1.7, cy + R - 1.4],
    [1.7, cy + R - 0.45],
    [7.5, cy + R - 0.45],
    [7.5, cy + R + 2],
    [-1.7, cy + R + 2],
  ]);
  for (let k = 0; k < shots; k++) {
    const a = 270 + (k * 360) / shots;
    cutters.push(rotX(extrudeZY(notch, 6.5, 11), 90 - a, [0, cy, 0]));
  }
  if (fluted) {
    const rf = shots === 8 ? 3.8 : shots === 7 ? 4.4 : shots === 5 ? 5.5 : 5;
    const rc = shots === 8 ? 22 : shots === 7 ? 22.2 : 22.5;
    for (let k = 0; k < shots; k++) {
      const a = ((chamberAngle(shots, k) + 180 / shots) * Math.PI) / 180;
      cutters.push(
        capsuleX(rf, 13, 37.5, cy + Math.sin(a) * rc, Math.cos(a) * rc)
      );
    }
  }
  body = cut(body, merge(cutters));
  return new Kit().add("metal", body, rear).build();
}

/** One .357 Magnum round seated in chamber k. */
export function cartridge(shots: number, k: number): PartGeo {
  const [y, z] = chamberYZ(shots, k);
  return round(y, z, chamberR(shots) / 4.95).build();
}

/** A round on the axis (y, z); `f` slims it to fit narrower chambers. */
function round(y: number, z: number, f = 1): Kit {
  const sc = (pts: Pt[]): Pt[] => pts.map(([x, r]) => [x, r * f]);
  return new Kit()
    .add(
      "brass",
      latheX(
        [
          [-1.45, 0],
          [-1.45, 2.6],
          [-1.45, 5.3],
          [-1.15, 5.55],
          [-0.2, 5.55],
          [0, 4.82],
          [31.2, 4.78],
          [31.6, 4.55],
          [31.6, 0],
        ].map(([x, r]) => [x, r * f] as Pt),
        y,
        z,
        28
      )
    )
    .add("nickel", cylX(2.2 * f, -1.6, -1.3, y, z, 16))
    .add(
      "copper",
      latheX(
        sc([
          [31.4, 0],
          [31.4, 4.55],
          [34, 4.5],
          [36.6, 3.7],
          [38.2, 2.6],
          [38.8, 1.6],
          [38.8, 0],
        ]),
        y,
        z,
        22
      )
    )
    .add("rubber", cylX(1.15 * f, 38.7, 38.85, y, z, 12));
}

/** Full moon clip: a spring-steel plate that holds every case by its head. */
export function moonClip(shots: number): PartGeo {
  const cy = REV.CYL_Y;
  const R = boltCircle(shots);
  const holes = [];
  for (let k = 0; k < shots; k++) {
    const [y, z] = chamberYZ(shots, k);
    holes.push(disc(z, y, chamberR(shots) - 0.4, 24));
  }
  return new Kit()
    .add(
      "steel",
      extrudeZY(
        withHoles(disc(0, cy, R + 5.6, 72), ...holes, disc(0, cy, 5.5, 20)),
        -2.1,
        -1.55,
        0.1,
        1
      )
    )
    .build();
}

/**
 * Speedloader holding a full load, drawn in the cylinder's frame so the
 * rounds line up with the chambers: the platform parks it next to the gun.
 */
export type LoaderStyle = "comp2" | "comp3" | "hks";
export function speedloader(style: LoaderStyle, shots: number): PartGeo {
  const cy = REV.CYL_Y;
  const R = boltCircle(shots);
  const k = new Kit();
  for (let i = 0; i < shots; i++) {
    const [y, z] = chamberYZ(shots, i);
    k.absorb(round(y, z, chamberR(shots) / 4.95));
  }
  const bodyR = R + (style === "hks" ? 4.2 : 5);
  if (style === "hks") {
    // tapered body and a big knurled knob you twist to drop the rounds
    k.add(
      "polymer",
      latheX(
        [
          [-12, 0],
          [-12, bodyR - 1.5],
          [-3, bodyR],
          [-1.7, bodyR],
          [-1.7, 0],
        ],
        cy,
        0,
        48
      )
    );
    const knob: Pt[] = [[-26, 0]];
    for (let x = -26; x < -13; x += 1.3) knob.push([x, 7.4], [x + 0.65, 8.2]);
    knob.push([-12.5, 7.4], [-12.5, 0]);
    k.add("black", latheX(knob, cy, 0, 28));
  } else {
    k.add(
      "polymer",
      latheX(
        [
          [-11, 0],
          [-11, bodyR - 1],
          [-10, bodyR],
          [-1.7, bodyR],
          [-1.7, 0],
        ],
        cy,
        0,
        48
      )
    );
    if (style === "comp2") {
      // round knob: push it into the cylinder and the rounds let go
      k.add(
        "black",
        latheX(
          [
            [-21, 0],
            [-21, 6.5],
            [-16, 7.2],
            [-11, 6],
            [-11, 0],
          ],
          cy,
          0,
          28
        )
      );
    } else {
      k.add(
        "black",
        cylX(9.5, -17, -11, cy, 0, 32),
        cylX(5, -20, -17, cy, 0, 24)
      );
    }
  }
  return k.build();
}

/** Extractor star, its ratchet, and the ejector rod that pushes it. */
export function ejector(shots: number, inches: number): PartGeo {
  const cy = REV.CYL_Y;
  const end = rodEnd(inches);
  const k = new Kit().add(
    "metal",
    extrudeZY(poly(starOutline(shots)), 0, 3, 0.35, 1),
    cylX(2.35, 3, end - 6, cy, 0, 16)
  );
  // ratchet the hand pushes to index the cylinder
  k.add("steelBright", prismX(4.3, -0.9, 0.05, shots * 2, cy, 0, false));
  // knurled head
  const head: Pt[] = [[end - 6, 0]];
  for (let x = end - 6; x < end - 0.8; x += 1) {
    head.push([x, 2.9], [x + 0.5, 3.05]);
  }
  head.push([end - 0.4, 2.9], [end, 2.4], [end, 0]);
  k.add("metal", latheX(head, cy, 0, 20));
  return k.build();
}

/** Crane (yoke): the arm that carries the cylinder out to the left. */
export function crane(): PartGeo {
  const cy = REV.CYL_Y;
  let arm = extrudeXY(
    poly(
      [
        [42.9, -9.55, 0.6],
        [57.3, -9.55, 0.6],
        [57.3, -31, 5],
        [54.4, -38.15, 1.2],
        [42.9, -38.15, 0.6],
      ],
      0.6
    ),
    -REV.HALF_W + 0.4,
    REV.HALF_W - 0.4,
    0.8,
    1
  );
  arm = cut(arm, cylX(3.2, 41, 59, cy, 0, 20));
  return new Kit()
    .add(
      "metal",
      arm,
      latheX(
        [
          [3.2, 2.6],
          [3.2, 4.5],
          [42.1, 4.5],
          [42.1, 6.2],
          [42.7, 6.2],
          [42.7, 2.6],
          [3.2, 2.6],
        ],
        cy,
        0,
        28
      )
    )
    .build();
}

/* ------------------------------------------------------------------ */
/* frame                                                               */
/* ------------------------------------------------------------------ */

/** Outline of the frame from the side: top strap, nose, window, tang. */
/** Height of the frame's flat sides under the crowned top strap. */
const STRAP_SIDE = REV.TOP - 3.2;

export const FRAME_OUTLINE: FPt[] = [
  [52, STRAP_SIDE, 2],
  [REV.NOSE_X, STRAP_SIDE, 1],
  [REV.NOSE_X, -9, 0.5],
  [42.5, -9, 0.8],
  [42.5, 7.5, 1.2],
  [-1.6, 7.5, 1.2],
  [-1.6, -33.5, 1.2],
  [42.5, -33.5, 0],
  [42.5, -38.5, 0],
  [54, -38.5, 0.5],
  [50, -43, 3],
  [-5, -42.5, 1],
  gp(6, 0, 2),
  gp(6, 32, 3),
  gp(-9, 43, 7),
  [-32, 0, 6],
  [-11, 8.4, 4],
  [-5, STRAP_SIDE, 1],
];

/** Enclosed-hammer frame: the rear rises into a shroud that hides the hammer. */
export const ENCLOSED_OUTLINE: FPt[] = [
  ...FRAME_OUTLINE.slice(0, 14),
  gp(-9, 43, 9),
  [-37, 4, 10],
  [-24, REV.TOP, 8],
  [-7, REV.TOP - 0.4, 2],
  [-2.5, STRAP_SIDE, 0],
];

/**
 * Crowned top strap with the shallow sight channel down its middle, laid
 * over the flat-sided frame from the breech to the barrel shoulder.
 */
function topStrap(x0: number, x1: number): THREE.BufferGeometry {
  const W = REV.HALF_W;
  const rise = REV.TOP - STRAP_SIDE;
  const side: Pt[] = [];
  for (let i = 0; i <= 10; i++) {
    const z = W - (i / 10) * (W - 2.7);
    side.push([z, STRAP_SIDE + rise * Math.sqrt(1 - (z / (W + 0.6)) ** 2)]);
  }
  const right: Pt[] = [[W, STRAP_SIDE - 1.6], ...side, [2.2, REV.TOP - 0.75]];
  const left = right.map(([z, y]) => [-z, y] as Pt).reverse();
  return extrudeZY(poly([...right, ...left]), x0, x1, 0.8, 2);
}

/** Round recoil shield behind the cylinder, as wide as the cylinder itself. */
export function recoilShield(r: number): THREE.BufferGeometry {
  // only as deep as the breech face ahead of the hammer, so it needs no slot
  return latheX(
    [
      [-3.8, 0],
      [-3.8, r - 0.6],
      [-3.2, r],
      [-2.2, r],
      [-1.6, r - 0.6],
      [-1.6, 0],
    ],
    REV.CYL_Y,
    0,
    64
  );
}

/** `enclosed`: the small "hammerless" frame with a shroud over the hammer. */
export function frame(enclosed = false): PartGeo {
  const real = realOr("revolver frame", () => realFrame(enclosed));
  if (real) return real;
  let main = extrudeXY(
    poly(enclosed ? ENCLOSED_OUTLINE : FRAME_OUTLINE, 1),
    -REV.HALF_W,
    REV.HALF_W,
    1.6,
    1
  );
  main = cut(
    main,
    merge([
      cylX(8.2, 41, REV.NOSE_X + 2, 0, 0, 32), // barrel shank thread
      enclosed
        ? box(-26, -3, -32, 9, -3.4, 3.4) // hammer well under the shroud
        : box(-29, -3, -32, 20, -3.4, 3.4), // hammer slot
      box(14, 33, -46, -33.4, -4, 4), // trigger slot
      box(3, 13, -44, -33.4, -2, 2), // cylinder stop slot
    ])
  );
  // round trigger guard
  const C: Pt = [17, -38];
  const outer: Pt[] = [];
  const inner: Pt[] = [];
  for (let i = 0; i <= 36; i++) {
    const a = Math.PI + (i / 36) * Math.PI;
    outer.push([C[0] + Math.cos(a) * 28, C[1] + Math.sin(a) * 28]);
    inner.push([C[0] + Math.cos(a) * 23.5, C[1] + Math.sin(a) * 23.5]);
  }
  // rolled edges: the guard is as round in section as the finger expects
  const guard = extrudeXY(
    poly([...outer, ...inner.reverse()]),
    -4.2,
    4.2,
    2.1,
    5
  );
  // GP100-style grip peg: the grip slides over it and hides it
  const peg = extrudeXY(
    poly([gp(4, 4), gp(58, 5), gp(58, 28), gp(4, 30)], 3),
    -5.5,
    5.5,
    1.2,
    1
  );
  // one piece per material; at a 20 degree crease the machined faces keep
  // crisp double-chamfered edges while the finely divided crown, guard
  // and shield still shade smoothly
  return (
    new Kit()
      .add("metal", main, peg, guard, topStrap(-2.5, 55), recoilShield(17.4))
      // frame-mounted firing pin bushing in the breech face
      .add("steelBright", cylX(2.2, -1.75, -1.55, 0, 0, 16))
      .build(20)
  );
}

export function sidePlate(): PartGeo {
  const z0 = REV.HALF_W - 0.05;
  const plate = extrudeXY(
    poly(
      [
        [-4.4, -36, 2],
        [36, -36, 2],
        [36, -40.4, 1.5],
        [-5, -40.4, 1],
        gp(4, 3, 2),
        gp(4, 28, 4),
        [-35, -12, 8],
        [-28, -4, 6],
        [-13, 3.5, 4],
        [-4.4, 3.5, 2],
      ],
      1
    ),
    z0,
    z0 + 0.7,
    0.3,
    1
  );
  const k = new Kit().add("metal", plate);
  for (const [x, y] of [
    [-6, 0],
    [30, -38.2],
    [-25, -19],
  ] as Pt[]) {
    k.add("steel", cylZ(1.9, z0 + 0.6, z0 + 1.2, x, y, 14));
    k.add(
      "rubber",
      box(x - 1.5, x + 1.5, y - 0.25, y + 0.25, z0 + 1, z0 + 1.25)
    );
  }
  return k.build();
}

/** Thumbpiece on the left: push it forward and the cylinder swings out. */
export type ReleaseStyle = "std" | "ext" | "button";

export function cylinderRelease(style: ReleaseStyle = "std"): PartGeo {
  const z = -REV.HALF_W;
  if (style === "button") {
    // push-button latch on the left of the frame, GP100 fashion
    const k = new Kit().add(
      "metal",
      latheX(
        [
          [0, 0],
          [0, 5.2],
          [2.4, 5.2],
          [3.2, 4.4],
          [3.2, 0],
        ],
        0,
        0,
        32
      )
    );
    k.transform(
      new THREE.Matrix4()
        .makeTranslation(-13, -6, z + 0.2)
        .multiply(new THREE.Matrix4().makeRotationY(Math.PI / 2))
    );
    k.add("steel", cylZ(5.9, z - 0.4, z + 0.3, -13, -6, 32));
    return k.build();
  }
  const ext = style === "ext";
  const x0 = ext ? -27 : -24;
  const y1 = ext ? 0.5 : -1.5;
  const k = new Kit().add(
    "metal",
    extrudeXY(
      poly(
        [
          [x0, -9],
          [-7, -9],
          [-7, y1],
          [x0 + 3, y1],
        ],
        1.6
      ),
      z - (ext ? 5.2 : 3.2),
      z + 0.3,
      0.8,
      2
    )
  );
  for (let x = x0 + 2.5; x < -8.5; x += 1.6) {
    k.add(
      "metal",
      box(
        x,
        x + 0.6,
        -8.4,
        y1 - 0.7,
        z - (ext ? 5.5 : 3.5),
        z - (ext ? 5.1 : 3.1)
      )
    );
  }
  return k.build();
}

/** Hand: pushes the ratchet round as the trigger is pulled. */
export function hand(): PartGeo {
  return new Kit()
    .add(
      "steelBright",
      extrudeXY(
        poly(
          [
            [-6, -32],
            [-3.5, -32],
            [-1.8, -18],
            [-2.6, -14],
            [-4, -14.5],
            [-4.8, -28],
          ],
          0.5
        ),
        3.2,
        4.6,
        0.25
      )
    )
    .build();
}

/** Cylinder stop (bolt): pops up into a notch to hold each chamber in line. */
export function cylinderStop(): PartGeo {
  return new Kit()
    .add(
      "steelBright",
      extrudeXY(
        poly(
          [
            [3.5, -41],
            [12.5, -41],
            [10.5, -36],
            [9.8, -32.4],
            [7.4, -32.4],
            [6.6, -36],
            [3.5, -38],
          ],
          0.4
        ),
        -1.6,
        1.6,
        0.3
      ),
      cylZ(1.1, -1.8, 1.8, 4.8, -39.6, 10)
    )
    .build();
}

/* ------------------------------------------------------------------ */
/* barrel                                                              */
/* ------------------------------------------------------------------ */

const BBL_R = 10.4;
export const BBL_FLAT = 9.4;
export const LUG_W = 7.4;
export const LUG_C = -17;

/** Full-lug barrel cross-section, drawn as [z, y]: flat top, round crown, deep lug. */
function barrelSection(): Pt[] {
  const pts: Pt[] = [];
  const aSide = Math.asin(LUG_W / BBL_R); // where the round meets the lug flats
  const aFlat = Math.acos(Math.sqrt(BBL_R ** 2 - BBL_FLAT ** 2) / BBL_R);
  // right side, from the lug flat up to the top flat
  const a0 = -(Math.PI / 2 - aSide);
  for (let i = 0; i <= 10; i++) {
    const a = a0 + ((aFlat - a0) * i) / 10;
    pts.push([Math.cos(a) * BBL_R, Math.sin(a) * BBL_R]);
  }
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI - aFlat + ((aFlat - a0) * i) / 10;
    pts.push([Math.cos(a) * BBL_R, Math.sin(a) * BBL_R]);
  }
  // rounded bottom of the lug
  for (let i = 0; i <= 14; i++) {
    const a = Math.PI + (i / 14) * Math.PI;
    pts.push([Math.cos(a) * LUG_W, LUG_C + Math.sin(a) * LUG_W]);
  }
  return pts;
}

/**
 * full: full underlug; rib: full underlug plus ventilated rib; slab: heavy
 * flat-sided barrel; half: round barrel with a shroud only over the ejector
 * rod; taper: slim round barrel with the rod out in the open; sa: plain round
 * single-action barrel.
 */
export type BarrelProfile = "full" | "rib" | "slab" | "half" | "taper" | "sa";

/** Front of the single-action frame, which also holds the base pin. */
export const SA_NOSE = 64;

/** Round barrel turned on the lathe, bored through. */
/** Recessed target crown: an 11 degree cone cut into the muzzle face. */
function crownCutter(x1: number) {
  return latheX(
    [
      [x1 - 2.2, 0],
      [x1 - 2.2, 4.4],
      [x1 + 0.6, 6.9],
      [x1 + 2, 6.9],
      [x1 + 2, 0],
    ],
    0,
    0,
    32
  );
}

function roundBarrel(x0: number, x1: number, r0: number, r1: number) {
  return latheX(
    [
      [x0 + 0.35, 4.5],
      [x0 + 0.35, r0 - 0.4],
      [x0 + 0.8, r0],
      [x1 - 0.8, r1],
      [x1, r1 - 0.8],
      [x1, Math.min(6.4, r1 - 1.4)],
      [x1 - 2, 4.5],
      [x0 + 0.35, 4.5],
    ],
    0,
    0,
    40
  );
}

export function barrel(
  inches: number,
  profile: BarrelProfile | boolean
): PartGeo {
  const prof: BarrelProfile =
    profile === true ? "rib" : profile === false ? "full" : profile;
  if (prof === "half" || prof === "taper" || prof === "sa")
    return roundProfileBarrel(inches, prof);
  const rib = prof === "rib";
  const x1 = muzzleX(inches);
  const x0 = REV.NOSE_X;
  const section =
    prof === "slab"
      ? poly(
          // flat-sided heavy barrel: a raised top rib on bevelled shoulders,
          // straight sides, and a round-bottomed full lug
          [
            [-8.4, LUG_C - 4, 7],
            [8.4, LUG_C - 4, 7],
            [8.4, 4.5, 2.5],
            [4.8, BBL_R - 0.6, 1],
            [4.4, BBL_R, 0.5],
            [-4.4, BBL_R, 0.5],
            [-4.8, BBL_R - 0.6, 1],
            [-8.4, 4.5, 2.5],
          ]
        )
      : poly(realOr("revolver underlug", lugProfile) ?? barrelSection());
  // a hairline step at the barrel shoulder keeps barrel and frame apart
  let lug = extrudeZY(
    withHoles(section, disc(0, 0, 4.5, 28)),
    x0 + 0.35,
    x1,
    1.1,
    2
  );
  // the underlug's nose is swept back in a radius so it holsters cleanly
  const sweep =
    realOr("revolver underlug nose", () =>
      lugNose(x1, prof === "slab" ? LUG_C - 4 : LUG_C - LUG_W, 12, -15)
    ) ??
    rotZ(box(x1 - 14, x1 + 20, LUG_C - 20, LUG_C - 2, -12, 12), 28, [
      x1 - 2,
      LUG_C - 2,
      0,
    ]);
  lug = cut(
    lug,
    merge([
      cylX(3.2, x0 - 1, rodEnd(inches) + 1, REV.CYL_Y, 0, 20),
      sweep,
      crownCutter(x1),
    ])
  );
  const k = new Kit().add(
    "metal",
    lug,
    // shank and forcing cone, hidden in the frame until the barrel comes off
    latheX(
      [
        [REV.CYL_X1 + 0.2, 4.6],
        [REV.CYL_X1 + 0.2, 6.6],
        [REV.CYL_X1 + 1.2, 7.9],
        [x0 + 0.5, 7.9],
        [x0 + 0.5, 4.6],
      ],
      0,
      0,
      32
    )
  );
  if (rib) {
    const y0 = BBL_FLAT - 0.2;
    const y1 = BBL_FLAT + 4;
    const windows = [];
    for (let x = x0 + 9; x + 8 < x1 - 14; x += 11.5) {
      windows.push(rect(x, x + 7.5, y0 + 0.6, y1 - 1.3, 0.6));
    }
    k.add(
      "metal",
      extrudeXY(
        withHoles(rect(x0 + 1, x1 - 0.5, y0, y1, 0.8), ...windows),
        -4.3,
        4.3,
        0.6,
        1
      )
    );
  }
  // the bore swallows light: without this it mirrors the studio like a chrome tube
  k.add("rubber", cylX(4.4, REV.CYL_X1 + 1, x1 - 2.5, 0, 0, 20));
  return k.build();
}

const ROUND_R: Record<"half" | "taper" | "sa", [number, number]> = {
  half: [9.4, 8.6],
  taper: [9, 7.6],
  sa: [8.6, 7.8],
};

function roundProfileBarrel(inches: number, prof: "half" | "taper" | "sa") {
  const x1 = muzzleX(inches);
  const x0 = prof === "sa" ? SA_NOSE : REV.NOSE_X;
  const [r0, r1] = ROUND_R[prof];
  const k = new Kit().add(
    "metal",
    roundBarrel(x0, x1, r0, r1),
    latheX(
      [
        [REV.CYL_X1 + 0.2, 4.6],
        [REV.CYL_X1 + 0.2, 6.6],
        [REV.CYL_X1 + 1.2, 7.9],
        [x0 + 0.5, 7.9],
        [x0 + 0.5, 4.6],
      ],
      0,
      0,
      32
    )
  );
  const end = rodEnd(inches);
  if (prof === "half") {
    // shroud over the ejector rod only, swept up into the barrel at its nose
    // on a snub the shroud runs right out to the muzzle
    const xs = inches <= 3.2 ? x1 - 0.6 : Math.min(end + 4, x1 - 1);
    let shroud = extrudeZY(
      poly(
        [
          [-6.4, -3],
          [6.4, -3],
          [6.4, LUG_C],
          ...ringPts(0, LUG_C, 6.4, 24)
            .filter(([, y]) => y < LUG_C - 0.01)
            .reverse(),
          [-6.4, LUG_C],
        ] as Pt[],
        0
      ),
      x0,
      xs,
      0.9,
      2
    );
    shroud = cut(
      shroud,
      merge([
        cylX(3.2, x0 - 1, end + 1, REV.CYL_Y, 0, 20),
        realOr("revolver shroud nose", () =>
          lugNose(xs, LUG_C - 6.4, 8, -14)
        ) ??
          rotZ(box(xs - 10, xs + 20, LUG_C - 20, LUG_C - 1, -12, 12), 34, [
            xs - 1,
            LUG_C - 1,
            0,
          ]),
      ])
    );
    k.add("metal", shroud);
  } else if (prof === "taper") {
    // lug the ejector rod's tip locks into
    k.add("metal", rbox(end + 0.5, end + 8, REV.CYL_Y - 4, -5, -3.4, 3.4, 1.4));
  }
  k.add("rubber", cylX(4.4, REV.CYL_X1 + 1, x1 - 2.5, 0, 0, 20));
  return k.build();
}

/** Height the front sight sits on for each barrel profile. */
export function sightBase(profile: BarrelProfile | boolean): number {
  const prof: BarrelProfile =
    profile === true ? "rib" : profile === false ? "full" : profile;
  if (prof === "rib") return BBL_FLAT + 4;
  if (prof === "slab") return BBL_R;
  if (prof === "full") return BBL_FLAT;
  return ROUND_R[prof][1] - 0.4;
}

/* ------------------------------------------------------------------ */
/* sights                                                              */
/* ------------------------------------------------------------------ */

export type FrontStyle =
  | "ramp"
  | "redramp"
  | "fibre"
  | "bigdot"
  | "xsfo"
  | "minimal"
  | "bead"
  | "patridge"
  | "sablade";
export type RearStyle = "fixed" | "adjustable";

/** Top of the rear notch above the bore line. */
const rearTop = (rear: RearStyle) => (rear === "fixed" ? 17.2 : 19.4);

export function frontSight(
  style: FrontStyle,
  rear: RearStyle,
  inches: number,
  profile: BarrelProfile | boolean
): PartGeo {
  const xm = muzzleX(inches);
  const base = sightBase(profile);
  const top = rearTop(rear) - 0.2;
  const xr = xm - 15; // rear face of the blade
  const xf = xm - 3;
  const k = new Kit();
  const half =
    style === "bigdot" || style === "xsfo"
      ? 2.2
      : style === "patridge"
        ? 1.9
        : style === "sablade" || style === "bead"
          ? 1.2
          : 1.6;
  if (style === "patridge" || style === "sablade" || style === "bead") {
    // square-faced target blade, thin single-action blade, or bead on a post
    const pts: FPt[] =
      style === "sablade"
        ? [
            [xm - 4, base - 0.4],
            [xm - 16, base - 0.4],
            [xm - 13, top - 1, 4],
            [xm - 9, top, 3],
            [xm - 5.5, base + 2, 3],
          ]
        : [
            [xf, base - 0.4],
            [xr - 0.5, base - 0.4],
            [xr, base + 1],
            [xr, top - (style === "bead" ? 2 : 0)],
            [xr + 4, top - (style === "bead" ? 2 : 0)],
            [xf - 1, base + 1.4, 2],
          ];
    k.add(
      "steel",
      rbox(xr - 1.5, xf + 0.5, base - 0.5, base + 0.8, -3, 3, 0.4)
    );
    k.add("steel", extrudeXY(poly(pts), -half, half, 0.25));
    if (style === "bead") k.add("gold", sphere(1.6, xr + 1, top - 1.2, 0, 16));
    return k.build();
  }
  const blade = (h: number): FPt[] => [
    [xf, base - 0.4, 0],
    [xr - 0.5, base - 0.4, 0],
    [xr, base + 1.2, 0.6],
    [xr, h, 0.5],
    [xr + 4, h, 1.2],
    [xf - 1, base + 1.4, 2],
  ];
  const mat = style === "ramp" && rear === "fixed" ? "metal" : "steel";
  k.add("steel", rbox(xr - 1.5, xf + 0.5, base - 0.5, base + 0.8, -3, 3, 0.4));
  k.add(mat, extrudeXY(poly(blade(top)), -half, half, 0.3));
  if (style === "ramp") {
    // serrations across the ramp cut glare
    for (let i = 0; i < 5; i++) {
      const t = 0.2 + i * 0.15;
      const x = xr + 4 + (xf - 1 - xr - 4) * t;
      const y = top + (base + 1.4 - top) * t;
      k.add(
        mat,
        rotZ(
          box(x - 0.35, x + 0.35, y - 0.2, y + 0.45, -half - 0.05, half + 0.05),
          40,
          [x, y, 0]
        )
      );
    }
  } else if (style === "redramp") {
    k.add(
      "redAnodized",
      extrudeXY(
        poly([
          [xr + 0.6, top - 4],
          [xr + 3.4, top - 0.6],
          [xr + 4.8, top - 0.9],
          [xr + 3, top - 5.4],
        ]),
        -half - 0.05,
        half + 0.05
      )
    );
  } else if (style === "xsfo") {
    // thick blade with an orange-red light pipe across its face
    k.add("red", cylX(1.25, xr - 0.3, xr + 5, top - 1.7, 0, 14));
  } else if (style === "minimal") {
    // thin blade with a tritium vial behind a small white ring
    k.add("white", tubeX(1.3, 0.75, xr - 0.4, xr + 0.1, top - 1.8, 0, 16));
    k.add("tritium", cylX(0.75, xr - 0.45, xr + 0.05, top - 1.8, 0, 12));
  } else if (style === "fibre") {
    // light pipe held in a slot along the top of the blade
    k.add("green", cylX(1.05, xr + 0.3, xr + 9, top - 1.2, 0, 14));
    k.add("steel", box(xr + 2.5, xr + 3.6, top - 2.6, top + 0.15, -half, half));
  } else {
    k.add("white", cylX(2.05, xr - 0.4, xr + 0.2, top - 2.4, 0, 22));
    k.add("tritium", cylX(0.9, xr - 0.5, xr + 0.1, top - 2.4, 0, 14));
  }
  return k.build();
}

export function rearSight(rear: RearStyle, outline: boolean): PartGeo {
  const top = REV.TOP;
  const H = rearTop(rear);
  const k = new Kit();
  if (rear === "fixed") {
    // a hump on the top strap with the notch milled through it
    k.add(
      "metal",
      extrudeZY(
        poly([
          [-6, top - 0.8],
          [6, top - 0.8],
          [6, H - 1.2],
          [4.8, H],
          [1.6, H],
          [1.6, H - 2.6],
          [-1.6, H - 2.6],
          [-1.6, H],
          [-4.8, H],
          [-6, H - 1.2],
        ]),
        -2.5,
        4,
        0.4
      ),
      extrudeXY(
        poly([
          [3.8, top - 0.8],
          [16, top - 0.8],
          [3.8, H - 0.4],
        ]),
        -5,
        5,
        0.6
      )
    );
    return k.build();
  }
  // adjustable: leaf pinned in the top strap, blade at the back
  k.add(
    "steel",
    rbox(-0.5, 30, top - 0.4, top + 1.6, -4.6, 4.6, 0.7),
    extrudeZY(
      poly([
        [-7.6, top],
        [7.6, top],
        [7.6, H - 1],
        [6.8, H],
        [1.65, H],
        [1.65, H - 3.1],
        [-1.65, H - 3.1],
        [-1.65, H],
        [-6.8, H],
        [-7.6, H - 1],
      ]),
      -1.6,
      5.2,
      0.4
    ),
    // tapered nose of the leaf
    extrudeXY(
      poly([
        [5, top + 1.5],
        [5, H - 2],
        [12, top + 1.5],
      ]),
      -4.4,
      4.4,
      0.4
    )
  );
  // elevation screw on the leaf, windage screw through the blade
  k.add("steelBright", cylY(1.6, top + 1.5, top + 2.1, 20, 0, 14));
  k.add("steelBright", cylZ(1.25, 7.5, 8.1, 1.8, H - 2.2, 12));
  if (outline) {
    const x = -1.66;
    k.add(
      "white",
      box(x - 0.1, x, H - 3.9, H - 3.4, -2.6, 2.6),
      box(x - 0.1, x, H - 3.9, H - 0.2, -2.6, -2.1),
      box(x - 0.1, x, H - 3.9, H - 0.2, 2.1, 2.6)
    );
  }
  return k.build();
}

/** Short Picatinny rail screwed to the top strap, plus an RMR-pattern plate. */
export function opticRail(): PartGeo {
  const x0 = REV.RAIL_X0;
  const x1 = REV.RAIL_X1;
  const mid = (x0 + x1) / 2;
  const k = new Kit().add(
    "black",
    picatinny(x0, x1, REV.RAIL_TOP, {
      neck: REV.RAIL_TOP - REV.TOP + 0.4,
      phase: 1,
    })
  );
  const plate = new Kit()
    .add("black", railClamp(x1 - x0 - 8, REV.PLATE_H))
    .add("black", rbox(-21, 21, REV.PLATE_H - 2, REV.PLATE_H, -13.5, 13.5, 0.8))
    .transform(new THREE.Matrix4().makeTranslation(mid, REV.RAIL_TOP, 0));
  k.absorb(plate);
  for (const x of [x0 + 5, x1 - 5]) {
    k.add("steel", cylY(2, REV.RAIL_TOP - 0.2, REV.RAIL_TOP + 0.3, x, 0, 12));
  }
  return k.build();
}

/* ------------------------------------------------------------------ */
/* lockwork                                                            */
/* ------------------------------------------------------------------ */

export type HammerStyle = "spur" | "bobbed" | "target" | "enclosed" | "sa";

const SPUR: FPt[] = [
  [-4, 9, 1],
  [-4, -6, 1],
  [-8, -20, 3],
  [-14, -27, 4],
  [-21, -25, 3],
  [-24, -12, 2],
  [-27.5, -3, 3],
  [-35, 1.5, 4],
  [-44, 3.5, 3],
  [-47.5, 7, 2],
  [-44, 10.5, 3],
  [-32, 11.5, 8],
  [-17, 13.5, 6],
  [-7, 13, 2],
];

const HAMMERS: Record<HammerStyle, FPt[]> = {
  spur: SPUR,
  target: SPUR,
  bobbed: [
    [-4, 9, 1],
    [-4, -6, 1],
    [-8, -20, 3],
    [-14, -27, 4],
    [-21, -25, 3],
    [-24, -12, 2],
    [-27.5, -3, 3],
    [-28.5, 3, 5],
    [-22, 10.8, 7],
    [-12, 13, 4],
    [-6, 12.6, 2],
  ],
  // internal hammer of a "hammerless" frame: no spur at all
  enclosed: [
    [-4, 9, 1],
    [-4, -6, 1],
    [-8, -20, 3],
    [-14, -27, 4],
    [-21, -25, 3],
    [-24, -12, 2],
    [-24, 2, 5],
    [-16, 9.5, 4],
    [-7, 10.5, 2],
  ],
  // tall single-action spur that sweeps up and back
  sa: [
    [-4, 9, 1],
    [-4, -6, 1],
    [-8, -20, 3],
    [-14, -27, 4],
    [-21, -25, 3],
    [-24, -12, 2],
    [-28, 0, 4],
    [-32, 8, 5],
    [-37, 14.5, 4],
    [-42.5, 18.5, 2],
    [-41.5, 22.5, 2],
    [-34, 21, 6],
    [-24, 17, 8],
    [-14, 14, 6],
    [-7, 13, 2],
  ],
};

export function hammer(style: HammerStyle): PartGeo {
  const real = realOr("revolver hammer", () => realHammer(style));
  if (real) return real;
  const body = HAMMERS[style];
  const k = new Kit().add("steel", extrudeXY(poly(body), -3.2, 3.2, 1.15, 3));
  if (style === "target") {
    // wide target spur: a broad checkered pad over the narrow hammer body
    k.add(
      "steel",
      extrudeXY(
        poly(
          [
            [-28, -2],
            [-35, 1.5],
            [-44, 3.5],
            [-47.5, 7],
            [-44, 10.5],
            [-32, 11.5],
            [-25, 8],
          ],
          1.5
        ),
        -5.4,
        5.4,
        1,
        2
      )
    );
  }
  if (style === "sa") {
    for (let i = 0; i < 5; i++) {
      const x = -41 + i * 2.2;
      const y = 22.2 - i * 0.6;
      k.add(
        "steel",
        rotZ(box(x, x + 0.8, y - 0.8, y + 0.7, -3.5, 3.5), 25, [x, y, 0])
      );
    }
  }
  if (style === "spur" || style === "target") {
    // checkering on the spur, where the thumb cocks it
    for (let i = 0; i < 7; i++) {
      const x = -43 + i * 2;
      const y = 10.5 + i * 0.25 - (i > 4 ? (i - 4) * 0.3 : 0);
      const w = style === "target" ? 5.7 : 3.5;
      k.add("steel", box(x, x + 0.8, y - 0.8, y + 0.6, -w, w));
    }
  }
  k.add("steelBright", cylZ(2.4, -3.6, 3.6, -14, -14, 16));
  return k.build();
}

export type TriggerStyle = "smooth" | "serrated" | "wide" | "sa";

/** The front face of the double-action trigger, top to bottom. */
const TRIGGER_FACE: Pt[] = [
  [29.6, -40],
  [27, -46],
  [27.2, -51],
  [29.4, -54.4],
];

export function trigger(style: TriggerStyle = "smooth"): PartGeo {
  if (style === "sa") {
    return new Kit()
      .add(
        "steel",
        extrudeXY(
          poly(
            [
              [19, -36],
              [25.5, -36],
              [25.8, -40],
              [23.6, -46],
              [24.6, -52.5],
              [22.4, -53],
              [21.2, -46],
              [20.4, -40],
            ],
            1
          ),
          -2.6,
          2.6,
          0.8,
          2
        )
      )
      .add("steelBright", cylZ(1.4, -3, 3, 22, -38.6, 12))
      .build();
  }
  const k = new Kit();
  if (style === "serrated") {
    // vertical grooves across the face for a non-slip single-action press
    for (let i = 0; i < 9; i++) {
      const y = -41 - i * 1.45;
      let x = TRIGGER_FACE[0][0];
      for (let j = 0; j + 1 < TRIGGER_FACE.length; j++) {
        const [xa, ya] = TRIGGER_FACE[j];
        const [xb, yb] = TRIGGER_FACE[j + 1];
        if (y <= ya && y >= yb) x = xa + ((xb - xa) * (y - ya)) / (yb - ya);
      }
      k.add("steel", box(x - 0.9, x + 0.35, y - 0.35, y + 0.35, -3.6, 3.6));
    }
  } else if (style === "wide") {
    // bolt-on target shoe that spreads the pull across the finger
    const front = TRIGGER_FACE.map(([x, y]) => [x + 0.4, y] as Pt);
    const back = TRIGGER_FACE.map(([x, y]) => [x - 2, y] as Pt).reverse();
    k.add(
      "steelBright",
      extrudeXY(poly([...front, ...back], 0.6), -6, 6, 0.8, 2)
    );
  }
  return k
    .add(
      "steel",
      extrudeXY(
        poly(
          [
            [20, -36],
            [29, -36],
            [29.6, -40],
            [27, -46],
            [27.2, -51],
            [29.4, -54.4],
            [28, -56],
            [24.5, -53.5],
            [22.2, -48],
            [21.2, -43],
            [19.6, -39.5],
          ],
          1.2
        ),
        -3.8,
        3.8,
        2.2,
        3
      )
    )
    .add("steelBright", cylZ(1.6, -4.3, 4.3, 23, -38.6, 12))
    .build();
}

/** Coil mainspring on its strut, running down inside the grip. */
export function mainspring(L = 44): PartGeo {
  const ang = Math.atan2(GRIP_AXIS[1], GRIP_AXIS[0]) * (180 / Math.PI);
  const start: Pt = [-21, -25.5];
  const g = (geo: THREE.BufferGeometry) =>
    tr(rotZ(geo, ang), start[0], start[1], 0);
  return new Kit()
    .add("steel", g(helixX(3.4, 0.55, 6, L - 2, 11)))
    .add(
      "steelBright",
      g(cylX(1.3, 0, L - 4, 0, 0, 10)),
      g(cylX(2.2, 0, 1.6, 0, 0, 12)),
      g(rbox(L - 2, L + 2, -5, 5, -4, 4, 0.8))
    )
    .build();
}

/* ------------------------------------------------------------------ */
/* grips                                                               */
/* ------------------------------------------------------------------ */

export type GripStyle =
  | "target"
  | "monogrip"
  | "boot"
  | "g10"
  | "tamer"
  | "squarebutt"
  | "bantam"
  | "laserSq"
  | "laserRb"
  | "combat"
  | "service"
  | "stag"
  | "plow"
  | "birdshead";

/** Single-action grips: a metal grip frame with two panels screwed to it. */
export const isSaGrip = (style: GripStyle) =>
  style === "plow" || style === "birdshead";

interface GripShape {
  outline: FPt[];
  half: number;
  bevel: number;
}

const MONO: FPt[] = [
  gp(0.5, -2, 6),
  gp(14, 1, 4),
  gp(25, -5.5, 4),
  gp(37, 0, 5),
  gp(49, -5.5, 4),
  gp(62, -1, 6),
  gp(76, -3.5, 8),
  gp(86, 3, 12),
  gp(88, 22, 12),
  gp(84, 39, 12),
  gp(60, 38.5, 12),
  gp(30, 36.5, 12),
  gp(6, 38, 8),
  gp(-5, 44, 9),
  gp(-1.5, 34, 4),
  gp(0.5, 10, 4),
];
const COMBAT: FPt[] = [
  gp(0.5, -2, 6),
  gp(30, -3.5, 30),
  gp(66, -1, 12),
  gp(78, 8, 10),
  gp(78, 30, 10),
  gp(66, 38, 12),
  gp(30, 36, 20),
  gp(6, 37.5, 8),
  gp(-4, 43, 8),
  gp(-1.5, 32, 4),
  gp(0.5, 10, 4),
];
const SQUARE: FPt[] = [
  gp(0.5, -2, 6),
  gp(40, -3, 30),
  gp(84, -2, 6),
  gp(86, 20, 6),
  gp(84, 40, 6),
  gp(40, 37, 30),
  gp(6, 38, 8),
  gp(-5, 44, 9),
  gp(-1.5, 34, 4),
  gp(0.5, 10, 4),
];

const GRIPS: Record<Exclude<GripStyle, "plow" | "birdshead">, GripShape> = {
  tamer: { half: 17, bevel: 6.5, outline: MONO },
  squarebutt: {
    half: 16.5,
    bevel: 6,
    outline: [
      ...MONO.slice(0, 6),
      gp(80, -4, 6),
      gp(92, -4.5, 6),
      gp(93, 40, 7),
      ...MONO.slice(10),
    ],
  },
  bantam: {
    half: 15,
    bevel: 5.5,
    outline: [
      gp(0.5, -1.5, 6),
      gp(16, 1, 6),
      gp(30, -3.5, 6),
      gp(48, -1, 10),
      gp(66, 2, 9),
      gp(69, 20, 9),
      gp(64, 37, 9),
      gp(30, 36.5, 12),
      gp(6, 37.5, 8),
      gp(-4, 43, 8),
      gp(-1.5, 32, 4),
      gp(0.5, 10, 4),
    ],
  },
  laserSq: { half: 16, bevel: 4.5, outline: SQUARE },
  laserRb: { half: 15.5, bevel: 5.5, outline: COMBAT },
  combat: { half: 15, bevel: 5.5, outline: COMBAT },
  service: {
    half: 14.5,
    bevel: 4.5,
    outline: [
      gp(0.5, -2, 6),
      gp(45, -2.5, 40),
      gp(86, -1.5, 5),
      gp(88, 20, 6),
      gp(85, 40, 5),
      gp(45, 37, 40),
      gp(6, 37.5, 8),
      gp(-4, 43, 8),
      gp(-1.5, 32, 4),
      gp(0.5, 10, 4),
    ],
  },
  stag: { half: 15, bevel: 5.5, outline: COMBAT },
  // full target stocks: finger grooves, flared square butt, fills behind the guard
  target: {
    half: 17.5,
    bevel: 6,
    outline: [
      gp(0.5, -3, 6),
      gp(14, 1.5, 4),
      gp(25.5, -6.5, 4),
      gp(37.5, 0.5, 5),
      gp(49.5, -7, 4),
      gp(62, -0.5, 6),
      gp(78, -6, 6),
      gp(96, -8.5, 7),
      gp(98, 20, 9),
      gp(95, 47, 7),
      gp(70, 41.5, 14),
      gp(35, 37, 14),
      gp(6, 38.5, 8),
      gp(-5, 44.5, 9),
      gp(-1.5, 34, 4),
      gp(0.5, 10, 4),
    ],
  },
  // wraparound rubber with three finger grooves and a rounded butt
  monogrip: {
    half: 16.5,
    bevel: 6.5,
    outline: [
      gp(0.5, -2, 6),
      gp(14, 1, 4),
      gp(25, -5.5, 4),
      gp(37, 0, 5),
      gp(49, -5.5, 4),
      gp(62, -1, 6),
      gp(76, -3.5, 8),
      gp(86, 3, 12),
      gp(88, 22, 12),
      gp(84, 39, 12),
      gp(60, 38.5, 12),
      gp(30, 36.5, 12),
      gp(6, 38, 8),
      gp(-5, 44, 9),
      gp(-1.5, 34, 4),
      gp(0.5, 10, 4),
    ],
  },
  // short smooth boot grip: room for two fingers, nothing to snag
  boot: {
    half: 14.5,
    bevel: 5.5,
    outline: [
      gp(0.5, -1.5, 6),
      gp(22, -2.5, 12),
      gp(48, -1.5, 10),
      gp(64, 2, 9),
      gp(67, 20, 9),
      gp(62, 37, 9),
      gp(30, 36.5, 12),
      gp(6, 37.5, 8),
      gp(-4, 43, 8),
      gp(-1.5, 32, 4),
      gp(0.5, 10, 4),
    ],
  },
  // flat-sided G10 panels with a square butt and no finger grooves
  g10: {
    half: 16,
    bevel: 2.8,
    outline: [
      gp(0.5, -2, 6),
      gp(45, -3.5, 30),
      gp(84, -2.5, 3),
      gp(86, 20, 3),
      gp(84, 41, 4),
      gp(45, 38, 30),
      gp(6, 38, 8),
      gp(-5, 44, 9),
      gp(-1.5, 34, 4),
      gp(0.5, 10, 4),
    ],
  },
};

export const gripHalf = (style: GripStyle) =>
  style === "plow" || style === "birdshead" ? 12.5 : GRIPS[style].half;

/** Where the Lasergrips beam leaves the right panel (gun space). */
export const LASER_AT: [number, number, number] = [-3.4, -35.6, 12.2];

/** Closed surface through rings of points (all the same length), capped at both ends. */
function loft(rings: [number, number, number][][]): THREE.BufferGeometry {
  const pos: number[] = [];
  const tri = (a: number[], b: number[], c: number[]) =>
    pos.push(...a, ...b, ...c);
  const n = rings[0].length;
  for (let i = 0; i + 1 < rings.length; i++) {
    const A = rings[i];
    const B = rings[i + 1];
    for (let j = 0; j < n; j++) {
      const k = (j + 1) % n;
      tri(A[j], B[j], B[k]);
      tri(A[j], B[k], A[k]);
    }
  }
  const cap = (ring: number[][], flip: boolean) => {
    const c = [0, 1, 2].map(
      (a) => ring.reduce((t, p) => t + p[a], 0) / ring.length
    );
    for (let j = 0; j < n; j++) {
      const k = (j + 1) % n;
      if (flip) tri(c, ring[k], ring[j]);
      else tri(c, ring[j], ring[k]);
    }
  };
  cap(rings[0], false);
  cap(rings[rings.length - 1], true);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  // orient outward: the enclosed volume must come out positive
  let vol = 0;
  for (let i = 0; i < pos.length; i += 9) {
    const [ax, ay, az, bx, by, bz, cx, cy, cz] = pos.slice(i, i + 9);
    vol +=
      ax * (by * cz - bz * cy) -
      ay * (bx * cz - bz * cx) +
      az * (bx * cy - by * cx);
  }
  geo.computeVertexNormals();
  const out = norm(geo);
  if (vol < 0) flipWinding(out);
  out.computeVertexNormals();
  return out;
}

/** Grip-axis coordinates [s, d] of a point drawn in gun space. */
const toSD = (x: number, y: number): Pt => {
  const dx = x - G0[0];
  const dy = y - G0[1];
  return [-(SIN * dx + COS * dy), -COS * dx + SIN * dy];
};

const sgnPow = (v: number, e: number) => Math.sign(v) * Math.abs(v) ** e;

/**
 * A wraparound grip as a real handle: sliced along the grip axis, each slice a
 * rounded section that is thinnest at the front strap, swells under the palm
 * and eases off again at the backstrap.
 */
interface GripSolid {
  geo: THREE.BufferGeometry;
  /** Surface height (|z|) at a point on the side of the grip. */
  zAt: (s: number, d: number) => number;
}

function gripSolid(g: GripShape, roundness: number): GripSolid {
  const pts = poly(g.outline, 4)
    .getPoints(6)
    .map((v) => toSD(v.x, v.y));
  let s0 = Number.POSITIVE_INFINITY;
  let s1 = Number.NEGATIVE_INFINITY;
  for (const [sv] of pts) {
    s0 = Math.min(s0, sv);
    s1 = Math.max(s1, sv);
  }
  const span = (sv: number): [number, number] => {
    let lo = Number.POSITIVE_INFINITY;
    let hi = Number.NEGATIVE_INFINITY;
    for (let i = 0; i < pts.length; i++) {
      const [sa, da] = pts[i];
      const [sb, db] = pts[(i + 1) % pts.length];
      if ((sa - sv) * (sb - sv) > 0 || sa === sb) continue;
      const d = da + ((db - da) * (sv - sa)) / (sb - sa);
      lo = Math.min(lo, d);
      hi = Math.max(hi, d);
    }
    return lo <= hi ? [lo, hi] : [0, 0];
  };
  const H = (sv: number) =>
    g.half *
    (0.9 +
      0.1 *
        Math.sin(Math.PI * Math.min(1, Math.max(0, (sv - s0) / (s1 - s0)))));
  const h = (sv: number, u: number) =>
    H(sv) *
    (0.74 +
      0.26 * Math.sin(Math.PI * (0.1 + 0.8 * Math.min(1, Math.max(0, u)))));
  const e = 2 / roundness;
  const N = 32;
  const rings: [number, number, number][][] = [];
  const M = 40;
  for (let i = 0; i <= M; i++) {
    // cosine spacing packs slices into the rounded ends
    const t = (1 - Math.cos((Math.PI * i) / M)) / 2;
    const sv = s0 + 0.2 + (s1 - s0 - 0.4) * t;
    const [dF, dB] = span(sv);
    const c = (dF + dB) / 2;
    const a = Math.max(0.05, (dB - dF) / 2);
    const ring: [number, number, number][] = [];
    for (let j = 0; j < N; j++) {
      const th = (j / N) * Math.PI * 2;
      const d = c + a * sgnPow(Math.cos(th), e);
      const [x, y] = gripPt(sv, d);
      ring.push([x, y, sgnPow(Math.sin(th), e) * h(sv, (d - dF) / (2 * a))]);
    }
    rings.push(ring);
  }
  const zAt = (sv: number, d: number) => {
    const [dF, dB] = span(sv);
    const a = (dB - dF) / 2;
    if (a <= 0) return 0;
    const q = Math.min(1, Math.abs(d - (dF + dB) / 2) / a);
    return (1 - q ** roundness) ** (1 / roundness) * h(sv, (d - dF) / (2 * a));
  };
  return { geo: loft(rings), zAt };
}

const ROUNDNESS: Partial<Record<GripStyle, number>> = {
  g10: 3.4,
  laserSq: 2.8,
  service: 2.8,
  target: 2.6,
};

const solids = new Map<GripStyle, GripSolid>();
function solidFor(style: Exclude<GripStyle, "plow" | "birdshead">): GripSolid {
  let hit = solids.get(style);
  if (!hit) {
    hit = gripSolid(GRIPS[style], ROUNDNESS[style] ?? 2.4);
    solids.set(style, hit);
  }
  return hit;
}

export function grip(style: GripStyle): PartGeo {
  if (style === "plow" || style === "birdshead") return saGrip(style);
  const solid = solidFor(style);
  const body = solid.geo.clone();
  // the peg channel is never seen, so it is not cut: booleans on a lofted
  // handle cost more than they show
  const k = new Kit().add("grips", body);
  if (style === "g10") {
    // raised pyramid texture machined into each face
    for (let s = 12; s <= 76; s += 4.6) {
      for (let d = 3; d <= 33; d += 4.6) {
        const [x, y] = gripPt(s, d + ((s / 4.6) % 2 ? 2.3 : 0));
        for (const side of [1, -1]) {
          const sd = toSD(x, y);
          const z0 = side * (solid.zAt(sd[0], sd[1]) - 0.35);
          k.add("grips", prismZ(1.9, z0, z0 + side * 0.9, 4, x, y));
        }
      }
    }
  }
  if (style === "laserSq" || style === "laserRb") {
    // laser module on top of the right panel, activation pad on the front strap
    const [lx, ly, lz] = LASER_AT;
    k.add(
      "black",
      rbox(lx - 12, lx, ly - 4.2, ly + 3.4, lz - 3.4, lz + 1.8, 1.2),
      extrudeXY(
        poly([gp(6, -3.4), gp(24, -3.4), gp(24, 1), gp(6, 1)], 1.5),
        -6,
        6,
        1
      )
    );
    k.add("red", cylX(1.1, lx - 0.3, lx + 0.15, ly, lz, 14));
  }
  if (style === "tamer") {
    // the soft insert that sits over the backstrap
    k.add(
      "rubber",
      extrudeXY(
        poly([gp(-2, 36), gp(70, 34), gp(72, 41.5), gp(-3, 45)], 3),
        -7.5,
        7.5,
        2.5,
        2
      )
    );
  }
  if (style === "stag") {
    // bark-like ridges in darker horn
    let seed = 7;
    const rnd = () => {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    };
    for (let i = 0; i < 46; i++) {
      const [x, y] = gripPt(6 + rnd() * 66, 6 + rnd() * 26);
      const side = i % 2 ? 1 : -1;
      const sd = toSD(x, y);
      k.add(
        "wood",
        sphere(1 + rnd() * 1.6, x, y, side * (solid.zAt(sd[0], sd[1]) - 0.6), 8)
      );
    }
  }
  if (style === "monogrip" || style === "tamer" || style === "squarebutt") {
    // pebbled panel: shallow dimples read as the moulded texture
    for (let s = 16; s <= 70; s += 6) {
      for (let d = 10; d <= 30; d += 6) {
        const [x, y] = gripPt(s, d);
        for (const side of [1, -1]) {
          const z0 = side * (solid.zAt(s, d) - 0.3);
          k.add("grips", cylZ(1.4, z0, z0 + side * 0.5, x, y, 8));
        }
      }
    }
  }
  return k.build();
}

export function gripScrew(style: GripStyle): PartGeo {
  const sa = style === "plow" || style === "birdshead";
  // the heads sit in counterbores, just proud of the curved grip surface
  const h = sa ? gripHalf(style) : solidFor(style).zAt(34, 17);
  const [x, y] = sa ? SA_SCREW : gripPt(34, 17);
  const zl = -h + (sa ? 1.2 : 0.9);
  const zr = h - (sa ? 1.2 : 0.9);
  return new Kit()
    .add(
      "steel",
      cylZ(1.8, zl, zr, x, y, 12),
      cylZ(4.2, zl - 1, zl + 0.2, x, y, 20, 3.6),
      cylZ(4.2, zr - 0.2, zr + 1, x, y, 20, 3.6)
    )
    .add("rubber", box(x - 3, x + 3, y - 0.35, y + 0.35, zl - 1.1, zl - 0.6))
    .build();
}

/* ------------------------------------------------------------------ */
/* optic mounts                                                        */
/* ------------------------------------------------------------------ */

/** Low RMR-pattern plate screwed straight to the top strap. */
export const PLATE_TOP = REV.TOP + 3.2;
export function opticPlate(): PartGeo {
  const k = new Kit().add(
    "black",
    rbox(1, 41, REV.TOP - 0.4, PLATE_TOP, -12.5, 12.5, 1)
  );
  for (const x of [6, 36]) {
    k.add("steel", cylY(2.1, PLATE_TOP - 0.2, PLATE_TOP + 0.3, x, 0, 12));
  }
  return k.build();
}

/** Where a barrel-top rail runs: [x0, x1, top of rail]. */
export function barrelRailSpan(
  inches: number,
  profile: BarrelProfile
): [number, number, number] {
  const x0 = (profile === "sa" ? SA_NOSE : REV.NOSE_X) + 4;
  const x1 = Math.max(x0 + 30, Math.min(muzzleX(inches) - 20, x0 + 110));
  return [x0, x1, sightBase(profile) + 5.5];
}

/** Long Picatinny rail clamped along the top of the barrel. */
export function barrelRail(inches: number, profile: BarrelProfile): PartGeo {
  const [x0, x1, top] = barrelRailSpan(inches, profile);
  const k = new Kit().add(
    "black",
    picatinny(x0, x1, top, { neck: 6.2, phase: 1 })
  );
  for (const x of [x0 + 6, x1 - 6]) {
    k.add("steel", cylZ(1.6, -9.5, 9.5, x, top - 7.5, 12));
  }
  // RMR plate on the rail, at the rear where the eye finds the dot
  k.absorb(
    new Kit()
      .add("black", railClamp(34, REV.PLATE_H))
      .add(
        "black",
        rbox(-21, 21, REV.PLATE_H - 2, REV.PLATE_H, -13.5, 13.5, 0.8)
      )
      .transform(new THREE.Matrix4().makeTranslation(x0 + 24, top, 0))
  );
  return k.build();
}

/* ------------------------------------------------------------------ */
/* single-action frame and its parts                                   */
/* ------------------------------------------------------------------ */

export const SA_OUTLINE: FPt[] = [
  [52, STRAP_SIDE, 2],
  [SA_NOSE, STRAP_SIDE, 1],
  [SA_NOSE, -18, 3],
  [56, -29, 8],
  [46, -40, 3],
  [-6, -40, 1],
  [-12, -38, 2],
  [-24, -14, 4],
  [-26, -2, 6],
  [-14, 6, 6],
  [-5, STRAP_SIDE, 1],
];

/**
 * Solid single-action frame: the cylinder stays in it and loads through a
 * gate on the right of the round recoil shield. The grip frame belongs to
 * the grip part, since a bird's-head grip has its own.
 */
export function saFrame(): PartGeo {
  const real = realOr("single-action frame", realSaFrame);
  if (real) return real;
  let main = extrudeXY(
    withHoles(
      poly(SA_OUTLINE, 1),
      poly(
        [
          [-1.6, 7.5],
          [42.5, 7.5],
          [42.5, -33.5],
          [-1.6, -33.5],
        ],
        1.2
      )
    ),
    -REV.HALF_W,
    REV.HALF_W,
    1.6,
    1
  );
  main = cut(
    main,
    merge([
      cylX(8.2, 41, SA_NOSE + 2, 0, 0, 32),
      cylX(3.2, 41, SA_NOSE + 2, REV.CYL_Y, 0, 16),
      box(-29, -3, -30, 20, -3.4, 3.4),
      box(14, 30, -46, -33.4, -3, 3),
      box(3, 13, -44, -33.4, -2, 2),
    ])
  );
  // round recoil shield, notched on the right where the loading gate sits
  const shield = cut(recoilShield(19.5), box(-8, -1, -28.5, -10, 6.3, 22));
  const C: Pt = [14, -40];
  const outer: Pt[] = [];
  const inner: Pt[] = [];
  for (let i = 0; i <= 36; i++) {
    const a = Math.PI + (i / 36) * Math.PI;
    outer.push([C[0] + Math.cos(a) * 19, C[1] + Math.sin(a) * 18]);
    inner.push([C[0] + Math.cos(a) * 15, C[1] + Math.sin(a) * 14.5]);
  }
  const guard = extrudeXY(
    poly([...outer, ...inner.reverse()]),
    -3.6,
    3.6,
    1.8,
    5
  );
  return (
    new Kit()
      .add("metal", main, shield, guard, topStrap(-2.5, 60))
      // base pin latch, proud on both sides of the frame
      .add("steel", cylZ(1.6, -10.4, 10.4, 60, -20.5, 12))
      .add("steelBright", cylX(2.2, -7.15, -6.95, 0, 0, 16))
      .build(20)
  );
}

/** Base pin: the cylinder turns on it; it slides out forward to free the cylinder. */
export function basePin(): PartGeo {
  const x = SA_NOSE;
  const pts: Pt[] = [
    [1, 0],
    [1, 2.9],
    [x + 1, 2.9],
    [x + 1, 4.2],
  ];
  for (let i = x + 1.6; i < x + 7; i += 1) pts.push([i, 4.2], [i + 0.5, 3.9]);
  pts.push([x + 7.4, 3.6], [x + 7.6, 0]);
  return new Kit().add("metal", latheX(pts, REV.CYL_Y, 0, 24)).build();
}

/** Loading gate: swings open to give access to one chamber at a time. */
export function loadingGate(): PartGeo {
  return new Kit()
    .add(
      "metal",
      extrudeZY(
        poly(
          [
            [6.6, -27.6],
            [13, -28.2],
            [17.6, -22],
            [17, -14],
            [12, -10.6],
            [6.6, -11],
          ],
          2
        ),
        -7.2,
        -1.8,
        0.8,
        2
      ),
      // hinge knuckle at the bottom of the gate
      cylX(1.7, -7.4, -1.7, -27, 9.2, 16),
      // thumb tab on the outer edge
      rbox(-7.8, -5.6, -23.5, -15, 15.6, 17.6, 0.6)
    )
    .add(
      "steel",
      [0, 1, 2, 3].map((i) =>
        box(-7.95, -7.7, -22.5 + i * 2, -21.8 + i * 2, 15.8, 17.4)
      )
    )
    .build();
}

/** Ejector rod housing along the lower right of a single-action barrel. */
export function ejectorHousing(inches: number): PartGeo {
  const xs = SA_NOSE + 0.5;
  const xe = Math.min(muzzleX(inches) - 6, SA_NOSE + 115);
  const [hy, hz] = chamberYZ(6, 5); // the chamber lined up with the gate
  const k = new Kit().add(
    "metal",
    // hollow tube with a slot along its outer side that shows the rod
    cut(
      latheX(
        [
          [xs, 0],
          [xs, 5],
          [xe - 4, 5],
          [xe, 3.6],
          [xe, 0],
          [xe - 6, 0],
          [xe - 6, 3],
          [xs + 12, 3],
          [xs + 12, 0],
        ],
        hy,
        hz,
        28
      ),
      box(xs + 16, xe - 12, hy - 1.3, hy + 1.3, hz + 1, hz + 8)
    ),
    extrudeZY(
      poly([
        [3.2, -6.8],
        [7.4, -5],
        [hz + 0.5, hy + 4],
        [hz - 3.5, hy + 2.5],
      ]),
      xs + 3,
      xe - 6
    )
  );
  // the crescent head you thumb back to punch out a case
  k.add(
    "steel",
    rbox(xs + 5, xs + 14, hy - 4, hy + 1.5, hz + 3.5, hz + 7.4, 1.4)
  );
  k.add("steel", cylZ(2.2, hz + 4.6, hz + 5.4, xe - 14, hy, 14));
  k.add("steelBright", cylX(2.4, xs + 13, xe - 7, hy, hz, 16));
  return k.build();
}

export const SA_GRIPS: Record<
  "plow" | "birdshead",
  { frame: FPt[]; panel: FPt[] }
> = {
  plow: {
    frame: [
      [-6, -38, 1],
      [-11, -55, 8],
      [-16, -78, 12],
      [-17, -97, 5],
      [-24, -106, 5],
      [-39, -103, 6],
      [-45, -88, 12],
      [-43, -62, 16],
      [-36, -34, 12],
      [-28, -10, 6],
      [-21, -4, 2],
      [-16, -20, 0],
      [-10, -36, 0],
    ],
    panel: [
      [-10, -44, 2],
      [-14, -70, 10],
      [-16.5, -93, 4],
      [-24, -100, 4],
      [-37, -97, 5],
      [-41.5, -86, 10],
      [-40, -62, 14],
      [-34, -42, 6],
      [-27, -38, 3],
    ],
  },
  birdshead: {
    frame: [
      [-6, -38, 1],
      [-11, -56, 8],
      [-14, -72, 10],
      [-22, -88, 10],
      [-34, -95, 4],
      [-44, -89, 6],
      [-42, -74, 8],
      [-40, -58, 10],
      [-35, -34, 12],
      [-28, -10, 6],
      [-21, -4, 2],
      [-16, -20, 0],
      [-10, -36, 0],
    ],
    panel: [
      [-10, -43, 2],
      [-13, -57, 6],
      [-15.8, -72, 8],
      [-22.6, -86, 8],
      [-33.6, -92.4, 3],
      [-42, -87.6, 4],
      [-40.4, -73, 6],
      [-38.4, -58, 8],
      [-33.6, -38, 5],
      [-26, -36.5, 3],
    ],
  },
};

/** Grip screw position on single-action panels. */
const SA_SCREW: Pt = [-32.4, -64.4];

function saGrip(style: "plow" | "birdshead"): PartGeo {
  const real = realOr("single-action grip", () => realSaGrip(style));
  if (real) return real;
  const g = SA_GRIPS[style];
  const gripFrame = cut(
    extrudeXY(poly(g.frame, 1), -7.2, 7.2, 1, 1),
    box(-34, -10, -32, 4, -3.6, 3.6)
  );
  // small fillets keep the panel filling its frame; the bevel does the rounding
  const corners = g.panel.map(([x, y]) => [x, y, 2.5] as FPt);
  const panel = extrudeXY(poly(corners), 6.8, 12.5, 2.4, 3);
  // the single-action grip rakes back further than it is drawn
  const rake = (geo: THREE.BufferGeometry) => rotZ(geo, -12, [-10, -40, 0]);
  return new Kit()
    .add("metal", rake(gripFrame))
    .add("grips", rake(mirrorZ(panel)), rake(panel))
    .build();
}
