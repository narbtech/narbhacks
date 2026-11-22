/**
 * AR-15 part geometry.
 *
 * Datum: x = 0 is the front face of the upper receiver (where the handguard
 * butts up), the bore is y = 0 / z = 0, and the top of the receiver rail is
 * y = AR.RAIL_TOP. Dimensions are close to the real pattern so that rails,
 * pins and accessories line up, but these are stand-in models, not CAD.
 */
import type * as THREE from "three";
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
  fuse,
  helixX,
  Kit,
  latheX,
  type MatKey,
  merge,
  type PartGeo,
  type Pt,
  picatinny,
  poly,
  prismX,
  rbox,
  rect,
  rotX,
  rotY,
  rotZ,
  slot,
  tr,
  tubeX,
  withHoles,
} from "./kit";

export const AR = {
  /** top of the Picatinny rail above the bore */
  RAIL_TOP: 30,
  /** receiver rail slots are centred on x = RAIL_PHASE + n * 10 */
  RAIL_PHASE: -5,
  UPPER_LEN: 197,
  /** plane where the upper and lower receivers meet */
  DECK: -19,
  /** front of the handguard / rear of the barrel nut */
  HG_START: 1,
};

/* ------------------------------------------------------------------ */
/* upper receiver group                                                */
/* ------------------------------------------------------------------ */

export function upperReceiver(): PartGeo {
  const outer = poly([
    [-13.5, -19],
    [13.5, -19],
    [13.5, -10],
    ...arc(0, 0, 16.5, -30, 38, 10),
    [10.6, 15],
    [10.6, 21],
    [-10.6, 21],
    [-10.6, 15],
    ...arc(0, 0, 16.5, 142, 210, 10),
    [-13.5, -10],
  ]);
  // bolt carrier raceway with the charging handle channel on top
  const raceway = poly([
    [8.8, 9.6],
    [8.8, 18.5],
    [-8.8, 18.5],
    [-8.8, 9.6],
    ...arc(0, 0, 13, 132.6, 407.4, 28),
  ]);
  let body = extrudeZY(withHoles(outer, raceway), -AR.UPPER_LEN, 0, 0.6);
  body = cut(
    body,
    merge([
      box(-126, -54, -9.5, 5.5, 6, 30), // ejection port
      box(-150, -24, -25, -8, -9, 9), // open underside over the magazine and hammer
    ])
  );

  // forward assist housing, angled in towards the carrier
  let fa = tr(rotY(cylX(7.4, -22, 12), 20), -160, 1.5, 17.5);
  fa = cut(fa, cylX(13, -200, -110));

  const deflector = extrudeXZ(
    poly(
      [
        [-128, 15],
        [-128, 24.5],
        [-134, 25],
        [-147, 15],
      ],
      1.5
    ),
    -8,
    9,
    2,
    2
  );

  return new Kit()
    .add(
      "receiver",
      body,
      picatinny(-194, -2, AR.RAIL_TOP, { phase: AR.RAIL_PHASE, neck: 9.2 }),
      fa,
      deflector,
      rbox(-21, -7, -27.5, -18, -5.5, 5.5, 2.5), // pivot lug
      rbox(-188, -174, -27.5, -18, -5.5, 5.5, 2.5), // takedown lug
      tubeX(15.9, 13, -1, 16) // threaded nose under the barrel nut
    )
    .build();
}

export function forwardAssist(): PartGeo {
  const plunger = merge([
    cylX(5.2, -31, -18),
    latheX([
      [-37, 0],
      [-37, 5.6],
      [-36, 6.9],
      [-31.5, 6.9],
      [-31, 5.2],
    ]),
  ]);
  tr(rotY(plunger, 20), -160, 1.5, 17.5);
  return new Kit().add("steel", plunger).build();
}

export function dustCover(): PartGeo {
  return new Kit()
    .add(
      "receiver",
      rbox(-125, -55, -26.5, -10.5, 16.4, 18.4, 0.8),
      box(-94, -86, -26, -21.5, 18.2, 19.6)
    )
    .add("steel", cylX(1.4, -128, -52, -10.4, 17))
    .build();
}

export function chargingHandle(ambi: boolean): PartGeo {
  const k = new Kit();
  const wing = ambi ? 25 : 20;
  k.add(
    "black",
    box(-190, -30, 14.3, 17.6, -8.3, 8.3),
    box(-199, -188, 14.3, 21, -8.3, 8.3),
    extrudeXZ(
      poly(
        [
          [-197.7, -8.3],
          [-197.7, -wing + 3],
          [-201, -wing],
          [-209, -wing],
          [-209, wing],
          [-201, wing],
          [-197.7, wing - 3],
          [-197.7, 8.3],
        ],
        1.6
      ),
      16.4,
      22.8,
      1.2,
      2
    )
  );
  // latch(es)
  k.add("steel", rbox(-208, -196.5, 15.6, 21.6, -wing - 3.6, -wing + 2, 1));
  if (ambi)
    k.add("steel", rbox(-208, -196.5, 15.6, 21.6, wing - 2, wing + 3.6, 1));
  return k.build();
}

export function boltCarrier(mat: MatKey): PartGeo {
  const k = new Kit();
  k.add(
    mat,
    latheX([
      [-182, 4],
      [-182, 11.4],
      [-180.5, 12.6],
      [-128, 12.6],
      [-126, 11.7],
      [-62, 11.7],
      [-60, 12.6],
      [-24, 12.6],
      [-22, 11.6],
      [-22, 7.2],
      [-90, 7.2],
      [-90, 4],
      [-182, 4],
    ]),
    // gas key and its nozzle
    rbox(-112, -70, 10.5, 13.9, -5.4, 5.4, 0.8),
    tubeX(3.4, 2, -72, -53, 12.6, 0, 16),
    cylY(2.3, 13.5, 14.2, -104, 0, 10),
    cylY(2.3, 13.5, 14.2, -84, 0, 10)
  );
  // forward assist serrations on the right-hand side
  for (let x = -172; x <= -134; x += 4.2) {
    k.add(mat, rotX(box(x, x + 2, 12.2, 13.3, -3, 3), 78));
  }
  return k.build();
}

export function bolt(mat: MatKey): PartGeo {
  const k = new Kit();
  k.add(
    mat,
    latheX([
      [-92, 0],
      [-92, 4.4],
      [-70, 4.4],
      [-70, 6.7],
      [-57, 6.7],
      [-57, 6.1],
      [-55.5, 6.1],
      [-55.5, 6.7],
      [-54, 6.7],
      [-54, 6.1],
      [-52.5, 6.1],
      [-52.5, 6.7],
      [-8, 6.7],
      [-8, 7.2],
      [4, 7.2],
      [4, 5],
      [2.4, 5],
      [2.4, 0],
    ])
  );
  // locking lugs (one position is taken by the extractor)
  for (let i = 0; i < 8; i++) {
    if (i === 2) continue;
    k.add(mat, rotX(box(-5.5, 3.6, 6.4, 9.6, -1.9, 1.9), i * 45));
  }
  k.add("steelBright", rotX(box(-24, 3.4, 6.2, 8.4, -2.2, 2.2), 90));
  return k.build();
}

export function camPin(mat: MatKey): PartGeo {
  return new Kit()
    .add(
      mat,
      cylY(3.9, 5, 12.4, -46, 0, 16),
      box(-50, -42, 12.2, 15.6, -3.6, 3.6)
    )
    .build();
}

export function firingPin(): PartGeo {
  return new Kit()
    .add(
      "steelBright",
      latheX([
        [-158, 0],
        [-158, 3.2],
        [-155, 4.2],
        [-151, 4.2],
        [-151, 2.4],
        [-96, 2.4],
        [-92, 1.5],
        [-6, 1.5],
        [-2, 0.6],
        [1, 0.3],
      ])
    )
    .build();
}

export function firingPinRetainer(): PartGeo {
  return new Kit()
    .add(
      "steelBright",
      cylZ(1.1, -11.6, 11, -146.5, -6.2, 8),
      tubeX(2.4, 1.2, -147.5, -145.5, -6.2, -11.4, 12)
    )
    .build();
}

/* ------------------------------------------------------------------ */
/* barrel group                                                        */
/* ------------------------------------------------------------------ */

/** x of the muzzle crown for a barrel length in inches. */
export const muzzleX = (lengthIn: number) => lengthIn * 25.4 - 8;
/** x of the shoulder the muzzle device tightens against. */
export const muzzleShoulderX = (lengthIn: number) => muzzleX(lengthIn) - 16;

/**
 * Outside radius under the handguard and forward of the gas block. "std" is
 * the original medium contour; the others are what the product names say.
 */
export type BarrelProfile =
  | "std"
  | "pencil"
  | "gov"
  | "heavy"
  | "gunner"
  | "carbon";
const PROFILE_R: Record<
  Exclude<BarrelProfile, "carbon">,
  { under: number; fwd: number }
> = {
  std: { under: 10.3, fwd: 9.2 },
  pencil: { under: 8.6, fwd: 7.9 },
  gov: { under: 8.2, fwd: 9.52 },
  heavy: { under: 11.6, fwd: 11.6 },
  gunner: { under: 10.1, fwd: 8.7 },
};

export function barrel(
  lengthIn: number,
  gasX: number,
  mat: MatKey,
  profile: BarrelProfile = "std"
): PartGeo {
  if (profile === "carbon") return carbonBarrel(lengthIn, gasX);
  const mx = muzzleX(lengthIn);
  const sh = muzzleShoulderX(lengthIn);
  const { under, fwd } = PROFILE_R[profile];
  const front: Pt[] = [[sh, fwd]];
  // the government contour's step-down for an under-barrel launcher clamp
  if (profile === "gov" && gasX + 80 < sh - 30) {
    front.unshift(
      [gasX + 58, fwd],
      [gasX + 58, 8.3],
      [gasX + 66, 8.3],
      [gasX + 66, fwd]
    );
  }
  const pts: Pt[] = [
    [-10, 5.2],
    [-10, 12.6],
    [15.8, 12.6],
    [15.8, 14.5],
    [18.6, 14.5],
    [18.6, 12.2],
    [72, 12.2],
    [92, under],
    [gasX - 16.5, under],
    [gasX - 16.5, 10.9],
    [gasX - 13.5, 10.9],
    [gasX - 13.5, 9.52],
    [gasX + 13.5, 9.52],
    [gasX + 13.5, fwd],
    ...front,
    [sh, 6.3],
    [mx - 0.6, 6.3],
    [mx, 5.7],
    [mx, 2.8],
    [-4, 2.8],
    [-4, 5.2],
    [-10, 5.2],
  ];
  return new Kit().add(mat, latheX(pts, 0, 0, 44)).build();
}

/**
 * Carbon-wrapped barrel: a slim steel liner that shows at the chamber, the gas
 * journal and the muzzle, with fat matte carbon sleeves in between.
 */
function carbonBarrel(lengthIn: number, gasX: number): PartGeo {
  const mx = muzzleX(lengthIn);
  const sh = muzzleShoulderX(lengthIn);
  const liner = latheX(
    [
      [-10, 5.2],
      [-10, 12.6],
      [15.8, 12.6],
      [15.8, 14.5],
      [18.6, 14.5],
      [18.6, 12.2],
      [60, 12.2],
      [62, 8.2],
      [gasX - 16.5, 8.2],
      [gasX - 16.5, 10.9],
      [gasX - 13.5, 10.9],
      [gasX - 13.5, 9.52],
      [gasX + 13.5, 9.52],
      [gasX + 13.5, 8.2],
      [sh - 26, 8.2],
      [sh - 26, 9.4],
      [sh, 9.4],
      [sh, 6.3],
      [mx - 0.6, 6.3],
      [mx, 5.7],
      [mx, 2.8],
      [-4, 2.8],
      [-4, 5.2],
      [-10, 5.2],
    ],
    0,
    0,
    44
  );
  const sleeve = (a: number, b: number) =>
    latheX(
      [
        [a, 8.2],
        [a, 12],
        [a + 3, 13.4],
        [b - 3, 13.4],
        [b, 12],
        [b, 8.2],
        [a, 8.2],
      ],
      0,
      0,
      44
    );
  return new Kit()
    .add("steel", liner)
    .add("polymer", sleeve(63, gasX - 17), sleeve(gasX + 14, sh - 27))
    .build();
}

/**
 * A2-pattern front sight base: the gas block with the triangular sight tower,
 * bayonet lug and handguard cap of a classic carbine.
 */
export function frontSightBase(gasX: number): PartGeo {
  const x = gasX;
  return new Kit()
    .add(
      "steel",
      tubeX(13.6, 9.5, x - 15, x + 13, 0, 0, 28),
      extrudeXY(
        poly(
          [
            [x - 15, 6],
            [x + 13, 6],
            [x + 5, 47],
            [x - 6, 47],
          ],
          1.5
        ),
        -5,
        5,
        0.6
      ),
      // protective ears either side of the post
      rbox(x - 7, x + 4.5, 43, 61, -9.6, -5.2, 1.2),
      rbox(x - 7, x + 4.5, 43, 61, 5.2, 9.6, 1.2),
      rbox(x - 7, x + 4.5, 42, 48, -9.6, 9.6, 1.2),
      rbox(x - 3, x + 12, -20, -10, -4, 4, 1),
      // front sling swivel
      tubeX(5.2, 3.6, x - 12, x - 9, -19, 0, 16),
      // handguard cap
      tubeX(23, 9.6, x - 18, x - 15, 0, 0, 40)
    )
    .add("steelBright", cylY(1.3, 47, 59.5, x - 1.2, 0, 8))
    .build();
}

export function gasBlock(gasX: number): PartGeo {
  return new Kit()
    .add(
      "steel",
      cut(
        prismX(14.4, gasX - 13, gasX + 13, 8),
        cylX(9.5, gasX - 20, gasX + 20)
      ),
      rbox(gasX - 13, gasX + 13, 8, 19, -6.2, 6.2, 1.6),
      cylY(2.2, -14.6, -12.6, gasX - 6, 0, 8),
      cylY(2.2, -14.6, -12.6, gasX + 6, 0, 8)
    )
    .build();
}

export function gasTube(gasX: number): PartGeo {
  return new Kit()
    .add(
      "stainless",
      tubeX(2.4, 1.5, -34, gasX + 9, 14.6, 0, 14),
      cylX(2.8, gasX - 4, gasX + 10, 14.6, 0, 14)
    )
    .build();
}

export function barrelNut(): PartGeo {
  const k = new Kit();
  k.add("steel", tubeX(17.3, 15.9, 1.4, 15.4, 0, 0, 36));
  for (let i = 0; i < 12; i++) {
    k.add("steel", rotX(box(11, 15.4, 16.9, 18.3, -2.4, 2.4), i * 30));
  }
  return k.build();
}

function ngon(inradius: number, sides: number): Pt[] {
  const R = inradius / Math.cos(Math.PI / sides);
  const out: Pt[] = [];
  for (let i = 0; i < sides; i++) {
    const a = (Math.PI * 2 * (i + 0.5)) / sides;
    out.push([R * Math.cos(a), R * Math.sin(a)]);
  }
  return out;
}

/** Free-float M-LOK handguard with a full-length top rail. */
export function handguardMlok(lengthIn: number): PartGeo {
  const x0 = AR.HG_START;
  const x1 = x0 + lengthIn * 25.4;
  const R = 19.5;
  const WALL = 2.7;
  // The octagonal tube is eight flat plates. Each is drawn in plan with its
  // M-LOK slots as holes and then rolled into place, which is far cheaper
  // than boring fifty-odd slots through a solid tube.
  const half = R * Math.tan(Math.PI / 8);
  const k = new Kit();
  for (let face = 0; face < 8; face++) {
    const angle = face * 45;
    const plate = rect(x0, x1, -half, half);
    if (angle !== 0) {
      const stagger = angle % 90 === 0 ? 0 : 20;
      for (let cx = x0 + 62 + stagger; cx + 22 < x1; cx += 40) {
        plate.holes.push(slot(cx, 0, 32, 7));
      }
    }
    k.add("handguard", rotX(extrudeXZ(plate, R - WALL, R, 0.5), angle));
  }

  return k
    .add(
      "handguard",
      // thicker collar over the barrel nut with its clamp
      extrudeZY(
        withHoles(poly(ngon(R + 1.5, 8)), poly(ngon(R - 1, 8))),
        x0,
        x0 + 34,
        0.9
      ),
      rbox(x0 + 3, x0 + 31, -27.5, -19, -8, 8, 1.6),
      box(x0, x1, 18.6, 21.2, -7.8, 7.8),
      picatinny(x0, x1, AR.RAIL_TOP, { phase: AR.RAIL_PHASE, neck: 9.2 })
    )
    .add(
      "steel",
      cylZ(2.7, -9.6, 9.6, x0 + 10, -23.4, 10),
      cylZ(2.7, -9.6, 9.6, x0 + 24, -23.4, 10)
    )
    .build();
}

/** Radius of the Picatinny rail tops on the side and bottom of the quad rail. */
export const QUAD_SIDE_TOP = 27;

/** Free-float quad rail: Picatinny at 12, 3, 6 and 9 o'clock. */
export function handguardQuad(lengthIn: number): PartGeo {
  const x0 = AR.HG_START;
  const x1 = x0 + lengthIn * 25.4;
  const H = 18.6;
  const C = 8.5;
  const outline: Pt[] = [
    [H - C, -H],
    [H, -H + C],
    [H, H - C],
    [H - C, H],
    [-H + C, H],
    [-H, H - C],
    [-H, -H + C],
    [-H + C, -H],
  ];
  let tube = extrudeZY(
    withHoles(poly(outline), circle(0, 0, 15.6)),
    x0,
    x1,
    0.7
  );
  // lightening holes through the four corner flats
  for (const a of [45, 135]) {
    const holes: THREE.BufferGeometry[] = [];
    for (let cx = x0 + 52; cx + 14 < x1; cx += 22) {
      holes.push(rotX(cylY(4.3, -34, 34, cx, 0, 14), a));
    }
    if (holes.length) tube = cut(tube, merge(holes));
  }
  const side = { phase: AR.RAIL_PHASE, neck: 9 };
  return new Kit()
    .add(
      "handguard",
      tube,
      box(x0, x1, 18.2, 21.2, -7.8, 7.8),
      picatinny(x0, x1, AR.RAIL_TOP, { phase: AR.RAIL_PHASE, neck: 9.2 }),
      picatinny(x0 + 36, x1, QUAD_SIDE_TOP, { ...side, roll: 90 }),
      picatinny(x0 + 36, x1, QUAD_SIDE_TOP, { ...side, roll: 180 }),
      picatinny(x0 + 36, x1, QUAD_SIDE_TOP, { ...side, roll: 270 }),
      prismX(22.6, x0, x0 + 34, 8)
    )
    .add(
      "steel",
      cylZ(2.7, -21.5, 21.5, x0 + 10, -15.5, 10),
      cylZ(2.7, -21.5, 21.5, x0 + 24, -15.5, 10)
    )
    .build();
}

/* shaped free-float handguards -------------------------------------- */

/** Cross-section families of the newer handguards (the 8-sided "mlok" and "quad" stay as above). */
export type HgShape = "oct" | "round12" | "round16" | "ris3" | "hybrid";

export interface HgFace {
  /** outward normal, degrees about X: 0 = top, 90 = right, 180 = bottom */
  angle: number;
  /** distance of the outside surface from the bore */
  d: number;
  /** extent of the face across its width (tangential coordinate) */
  t0: number;
  t1: number;
  slots: boolean;
}

const norm360 = (a: number) => ((a % 360) + 360) % 360;

/**
 * Faces of a convex polygon given its face normals and distances. Each face
 * runs between its intersections with the two neighbouring faces, so plates
 * of unequal width (the squarer RIS III) still close up.
 */
function facesOf(
  angles: number[],
  dists: number[],
  slotted: (a: number) => boolean
): HgFace[] {
  const n = angles.length;
  const meet = (i: number, j: number) => {
    const ai = deg2(angles[i]);
    const aj = deg2(angles[j]);
    const det = Math.sin(aj - ai);
    const py = (dists[i] * Math.sin(aj) - dists[j] * Math.sin(ai)) / det;
    const pz = (Math.cos(ai) * dists[j] - Math.cos(aj) * dists[i]) / det;
    return [py, pz] as const;
  };
  const tOn = (i: number, p: readonly [number, number]) => {
    const a = deg2(angles[i]);
    return -p[0] * Math.sin(a) + p[1] * Math.cos(a);
  };
  return angles.map((angle, i) => ({
    angle,
    d: dists[i],
    t0: tOn(i, meet((i + n - 1) % n, i)),
    t1: tOn(i, meet(i, (i + 1) % n)),
    slots: slotted(norm360(angle)),
  }));
}
const deg2 = (d: number) => (d * Math.PI) / 180;

/** Face layout for a handguard shape; `r` is its 3 / 6 / 9 o'clock face distance. */
export function hgFaces(shape: HgShape, r: number): HgFace[] {
  const regular = (sides: number, keep: (a: number) => boolean) =>
    facesOf(
      Array.from({ length: sides }, (_, i) => (i * 360) / sides),
      Array.from({ length: sides }, () => r),
      keep
    );
  switch (shape) {
    case "round12":
      return regular(12, (a) => a >= 60 && a <= 300);
    case "round16":
      return regular(16, (a) => a % 45 === 0 && a !== 0);
    case "hybrid":
      // the upper diagonals carry short Picatinny sections instead
      return regular(8, (a) => a !== 0 && a !== 45 && a !== 315);
    case "ris3":
      return facesOf(
        [0, 45, 90, 135, 180, 225, 270, 315],
        [r - 1.5, r - 0.6, r, r - 0.6, r, r - 0.6, r, r - 0.6],
        (a) => a !== 0
      );
    default:
      return regular(8, (a) => a !== 0);
  }
}

/** M-LOK slot centres along a face, matching the original octagonal rail's layout. */
export function hgSlotCentres(face: HgFace, x0: number, x1: number): number[] {
  const out: number[] = [];
  const stagger = face.angle % 90 === 0 ? 0 : 20;
  for (let cx = x0 + 62 + stagger; cx + 22 < x1; cx += 40) out.push(cx);
  return out;
}

/** Vertices of the polygon offset by `grow`, as [z, y] for extrudeZY. */
function outlineOf(faces: HgFace[], grow: number): Pt[] {
  const pts: Pt[] = [];
  const n = faces.length;
  for (let i = 0; i < n; i++) {
    const f = faces[i];
    const g = faces[(i + 1) % n];
    const ai = deg2(f.angle);
    const aj = deg2(g.angle);
    const di = f.d + grow;
    const dj = g.d + grow;
    const det = Math.sin(aj - ai);
    const py = (di * Math.sin(aj) - dj * Math.sin(ai)) / det;
    const pz = (Math.cos(ai) * dj - Math.cos(aj) * di) / det;
    pts.push([pz, py]);
  }
  return pts;
}

/** Plates rolled into a tube, as the octagonal rail does, with optional holes per face. */
function plateTube(
  k: Kit,
  mat: MatKey,
  faces: HgFace[],
  x0: number,
  x1: number,
  wall: number,
  holes: (f: HgFace) => THREE.Path[]
) {
  for (const f of faces) {
    const plate = rect(x0, x1, f.t0, f.t1);
    plate.holes.push(...holes(f));
    k.add(mat, rotX(extrudeXZ(plate, f.d - wall, f.d, 0.5), f.angle));
  }
}

/** Free-float M-LOK handguard of any of the HgShape cross-sections. */
export function handguardShaped(
  shape: HgShape,
  r: number,
  lengthIn: number
): PartGeo {
  const x0 = AR.HG_START;
  const x1 = x0 + lengthIn * 25.4;
  const faces = hgFaces(shape, r);
  const top = faces[0].d;
  const bottom = faces.find((f) => f.angle === 180)?.d ?? r;
  const k = new Kit();
  plateTube(k, "handguard", faces, x0, x1, 2.7, (f) =>
    f.slots
      ? hgSlotCentres(f, x0, x1).map((cx) =>
          slot(cx, (f.t0 + f.t1) / 2, 32, 7)
        )
      : []
  );
  k.add(
    "handguard",
    extrudeZY(
      withHoles(poly(outlineOf(faces, 1.5)), poly(outlineOf(faces, -1))),
      x0,
      x0 + 34,
      0.9
    ),
    rbox(x0 + 3, x0 + 31, -(bottom + 8), -(bottom - 0.5), -8, 8, 1.6),
    box(x0, x1, top - 0.9, 21.2, -7.8, 7.8),
    picatinny(x0, x1, AR.RAIL_TOP, { phase: AR.RAIL_PHASE, neck: 9.2 })
  );
  if (shape === "hybrid") {
    const d45 = faces[1].d;
    for (const roll of [45, 315]) {
      k.add(
        "handguard",
        picatinny(Math.max(x0 + 40, x1 - 92), x1, d45 + 7, {
          roll,
          phase: AR.RAIL_PHASE,
          neck: 7.4,
        })
      );
    }
  }
  if (shape === "ris3") {
    // the RIS III's thicker nose ring
    k.add(
      "handguard",
      extrudeZY(
        withHoles(poly(outlineOf(faces, 1.2)), poly(outlineOf(faces, -1.2))),
        x1 - 9,
        x1,
        0.8
      )
    );
  }
  k.add(
    "steel",
    cylZ(2.7, -9.6, 9.6, x0 + 10, -(bottom + 3.9), 10),
    cylZ(2.7, -9.6, 9.6, x0 + 24, -(bottom + 3.9), 10)
  );
  return k.build();
}

export type A2Handguard = "m4" | "moe";

/**
 * Classic two-piece drop-in handguard that runs from the delta ring to the
 * front sight base's cap at x1. "m4" is the vented factory oval with its
 * aluminium heat shield; "moe" is Magpul's polymer one with M-LOK slots.
 */
export function handguardA2(kind: A2Handguard, x1: number): PartGeo {
  const xs = AR.HG_START + 9;
  const k = new Kit();
  if (kind === "m4") {
    const faces = hgFaces("round16", 21);
    plateTube(k, "furniture", faces, xs, x1, 2.4, (f) => {
      const a = norm360(f.angle);
      const vented = a <= 45 || a >= 315 || (a >= 135 && a <= 225);
      if (!vented) return [];
      const out: THREE.Path[] = [];
      for (let cx = xs + 22; cx < x1 - 16; cx += 17)
        out.push(circle(cx, (f.t0 + f.t1) / 2, 2.9));
      return out;
    });
    k.add("aluminum", tubeX(17.8, 17, xs + 4, x1 - 4, 0, 0, 32));
    // the moulded rib where the two halves meet
    k.add("furniture", box(xs, x1, -1.4, 1.4, 20.4, 22), box(xs, x1, -1.4, 1.4, -22, -20.4));
  } else {
    const faces = hgFaces("round12", 21.5);
    plateTube(k, "furniture", faces, xs, x1, 2.6, (f) => {
      const a = norm360(f.angle);
      if (a !== 90 && a !== 180 && a !== 270) return [];
      const out: THREE.Path[] = [];
      for (let cx = xs + 34; cx + 22 < x1 - 10; cx += 40)
        out.push(slot(cx, (f.t0 + f.t1) / 2, 32, 7));
      return out;
    });
    // flared front lip and grip ribs along the top
    k.add(
      "furniture",
      extrudeZY(
        withHoles(poly(outlineOf(faces, 1.6)), poly(outlineOf(faces, -1.5))),
        x1 - 9,
        x1,
        0.8
      )
    );
    for (const a of [-30, 0, 30]) {
      for (let x = xs + 16; x < x1 - 18; x += 9) {
        k.add("furniture", rotX(box(x, x + 3.2, 21, 22.1, -2, 2), a));
      }
    }
  }
  return k.build();
}

/** Delta ring and slip ring that hold the rear of a two-piece handguard. */
export function deltaRing(): PartGeo {
  return new Kit()
    .add(
      "steel",
      latheX(
        [
          [1, 18.6],
          [1, 23.8],
          [4, 25.2],
          [12, 25.2],
          [15, 23.4],
          [15, 21.6],
          [10, 21.6],
          [10, 18.6],
          [1, 18.6],
        ],
        0,
        0,
        40
      )
    )
    .build();
}

export type CoverKind = "type1" | "type2" | "panel";

/**
 * M-LOK covers on the handguard's diagonal faces, the ones accessories do not
 * use. Drawn in gun space so they sit exactly over the slots.
 */
export function railCovers(
  shape: HgShape,
  r: number,
  lengthIn: number,
  kind: CoverKind
): PartGeo {
  const x0 = AR.HG_START;
  const x1 = x0 + lengthIn * 25.4;
  const k = new Kit();
  for (const f of hgFaces(shape, r)) {
    const a = norm360(f.angle);
    if (!f.slots || a % 90 === 0) continue;
    const tc = (f.t0 + f.t1) / 2;
    const hw = Math.min(5.6, (f.t1 - f.t0) / 2 - 0.4);
    const xs = hgSlotCentres(f, x0, x1);
    if (!xs.length) continue;
    const geos: THREE.BufferGeometry[] = [];
    if (kind === "type1") {
      for (const cx of xs)
        geos.push(rbox(cx - 18, cx + 18, f.d - 0.4, f.d + 2, tc - hw, tc + hw, 0.9));
    } else if (kind === "type2") {
      // panels that span two slots each, with grip ridges
      for (let i = 0; i < xs.length; i += 2) {
        const a0 = xs[i] - 19;
        const a1 = (xs[i + 1] ?? xs[i]) + 19;
        geos.push(rbox(a0, a1, f.d - 0.4, f.d + 2.4, tc - hw, tc + hw, 1));
        for (let x = a0 + 5; x < a1 - 4; x += 6)
          geos.push(box(x, x + 2, f.d + 2.2, f.d + 3.4, tc - hw + 1.2, tc + hw - 1.2));
      }
    } else {
      const a0 = xs[0] - 20;
      const a1 = xs[xs.length - 1] + 20;
      geos.push(rbox(a0, a1, f.d - 0.4, f.d + 3, tc - hw - 0.3, tc + hw + 0.3, 1.4, 3));
      for (let x = a0 + 8; x < a1 - 6; x += 10)
        geos.push(box(x, x + 4, f.d + 2.6, f.d + 3.6, tc - hw + 1, tc + hw - 1));
    }
    k.add(kind === "panel" ? "rubber" : "polymer", rotX(merge(geos), f.angle));
  }
  return k.build();
}

/* muzzle devices: local frame has x = 0 at the barrel shoulder ------- */

export type MuzzleStyle =
  | "a2"
  | "prong"
  | "brake"
  | "suppressor"
  | "warcomp"
  | "keybrake"
  | "procomp"
  | "gamma"
  | "flow"
  | "saker"
  | "omega";

/** Overall length of a muzzle device forward of the barrel shoulder. */
export const MUZZLE_LEN: Record<MuzzleStyle, number> = {
  a2: 44,
  prong: 58,
  brake: 60,
  suppressor: 172,
  warcomp: 58,
  keybrake: 54,
  procomp: 50,
  gamma: 58,
  flow: 140,
  saker: 182,
  omega: 186,
};

/** Outside radius of each device, so the platform can keep handguards clear of cans. */
export const MUZZLE_R: Record<MuzzleStyle, number> = {
  a2: 11,
  prong: 11.2,
  brake: 11.6,
  suppressor: 19.5,
  warcomp: 11.4,
  keybrake: 12.6,
  procomp: 11.8,
  gamma: 13.5,
  flow: 19,
  saker: 20.8,
  omega: 18.3,
};

/** Newer devices and cans; the original four are drawn by muzzleDevice below. */
function muzzleDevice2(style: MuzzleStyle, k: Kit): void {
  if (style === "warcomp") {
    let body = latheX([
      [0, 3.4],
      [0, 10.6],
      [1.5, 11.4],
      [24, 11.4],
      [27, 10.6],
      [58, 10],
      [58, 6.6],
      [16, 6.6],
      [16, 3.4],
      [0, 3.4],
    ]);
    body = cut(
      body,
      merge([
        ...[60, 180, 300].map((a) => rotX(box(29, 64, 4.6, 14, -2.6, 2.6), a)),
        cylY(2, 4, 16, 7, 0, 10),
        cylY(2, 4, 16, 13, 0, 10),
        cylY(2, 4, 16, 19, 0, 10),
      ])
    );
    k.add("steel", body);
  } else if (style === "keybrake") {
    let body = latheX([
      [0, 3.4],
      [0, 11],
      [1.5, 12],
      [12, 12],
      [13, 12.6],
      [52.5, 12.6],
      [54, 11.4],
      [54, 3.6],
      [0, 3.4],
    ]);
    body = cut(
      body,
      merge([
        box(17, 25, -7, 7, -20, 20),
        box(30, 38, -7, 7, -20, 20),
        box(43, 49, -7, 7, -20, 20),
      ])
    );
    k.add("steel", body);
    // ratchet teeth the suppressor's latch bites into
    for (let i = 0; i < 16; i++)
      k.add("steel", rotX(box(3, 10, 11.6, 12.9, -1, 1), i * 22.5));
  } else if (style === "procomp") {
    let body = latheX([
      [0, 3.4],
      [0, 11],
      [1.5, 11.8],
      [48, 11.8],
      [50, 10.6],
      [50, 3.6],
      [0, 3.4],
    ]);
    body = cut(
      body,
      merge([
        box(12, 15.5, 4, 16, -6, 6),
        box(20, 23.5, 4, 16, -6, 6),
        box(28, 31.5, 4, 16, -6, 6),
        box(36, 39.5, 4, 16, -6, 6),
        cylZ(2.2, 4, 16, 18, 0, 10),
        cylZ(2.2, -16, -4, 18, 0, 10),
        cylZ(2.2, 4, 16, 34, 0, 10),
        cylZ(2.2, -16, -4, 34, 0, 10),
      ])
    );
    k.add("steel", body);
  } else if (style === "gamma") {
    let body = latheX([
      [0, 3.4],
      [0, 10.4],
      [1.5, 11.4],
      [18, 11.4],
      [22, 13.5],
      [56, 13.5],
      [58, 12],
      [58, 3.6],
      [0, 3.4],
    ]);
    body = cut(
      body,
      merge([box(26, 37, -7.5, 7.5, -20, 20), box(42, 52, -7.5, 7.5, -20, 20)])
    );
    k.add("steel", body);
  } else if (style === "flow") {
    k.add(
      "black",
      latheX(
        [
          [0, 3.6],
          [0, 13.5],
          [5, 13.5],
          [8, 19],
          [132, 19],
          [136, 18],
          [140, 18],
          [140, 4.4],
          [134, 4.4],
          [134, 3.6],
          [0, 3.6],
        ],
        0,
        0,
        44
      )
    );
    // flow-through vents around the front cap and a steel band at the mount
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5;
      k.add("lensDark", cylX(2.3, 139.4, 140.4, Math.cos(a) * 11.5, Math.sin(a) * 11.5, 10));
    }
    k.add("steel", tubeX(19.3, 18.5, 18, 24, 0, 0, 44));
  } else if (style === "saker") {
    k.add(
      "black",
      latheX(
        [
          [0, 3.6],
          [0, 13],
          [4, 13],
          [6, 20.2],
          [28, 20.2],
          [31, 19.3],
          [176, 19.3],
          [182, 16.5],
          [182, 4.2],
          [176, 4.2],
          [176, 3.6],
          [0, 3.6],
        ],
        0,
        0,
        44
      )
    );
    // ASR mount collar
    for (let i = 0; i < 12; i++)
      k.add("black", rotX(box(8, 26, 20, 21, -1.4, 1.4), i * 30));
  } else if (style === "omega") {
    k.add(
      "black",
      latheX(
        [
          [0, 3.6],
          [0, 12],
          [6, 12],
          [9, 18.3],
          [178, 18.3],
          [180, 17],
          [180, 4],
          [0, 3.6],
        ],
        0,
        0,
        44
      ),
      tubeX(18.7, 18, 84, 92, 0, 0, 44)
    );
    // wrench-flat front cap
    k.add("steel", cut(prismX(17.6, 180, 186, 8), cylX(5, 170, 190)));
  }
}

export function muzzleDevice(style: MuzzleStyle): PartGeo {
  const k = new Kit();
  if (
    style !== "a2" &&
    style !== "prong" &&
    style !== "brake" &&
    style !== "suppressor"
  ) {
    muzzleDevice2(style, k);
    return k.build();
  }
  if (style === "a2") {
    let body = latheX([
      [0, 3.4],
      [0, 10.4],
      [1.5, 11],
      [40, 11],
      [44, 9.4],
      [44, 6.6],
      [13, 6.6],
      [13, 3.4],
      [0, 3.4],
    ]);
    const slots = [-60, -30, 0, 30, 60].map((a) =>
      rotX(box(17, 39, 6.3, 14, -1.4, 1.4), a)
    );
    body = cut(body, merge(slots));
    k.add("steel", body);
  } else if (style === "prong") {
    let body = latheX([
      [0, 3.4],
      [0, 10.6],
      [1.5, 11.2],
      [20, 11.2],
      [58, 10],
      [58, 6.4],
      [16, 6.4],
      [16, 3.4],
      [0, 3.4],
    ]);
    const slots = [0, 120, 240].map((a) =>
      rotX(box(22, 64, 4.6, 14, -2.5, 2.5), a)
    );
    body = cut(body, merge(slots));
    k.add("steel", body);
  } else if (style === "brake") {
    let body = latheX([
      [0, 3.4],
      [0, 10.6],
      [1.5, 11.6],
      [58.5, 11.6],
      [60, 10.4],
      [60, 3.6],
      [0, 3.4],
    ]);
    body = cut(
      body,
      merge([
        box(15, 26, -6.4, 6.4, -20, 20),
        box(31, 42, -6.4, 6.4, -20, 20),
        box(47, 55, -6.4, 6.4, -20, 20),
      ])
    );
    body = cut(
      body,
      merge([cylY(1.6, 4, 20, 20.5, 0, 8), cylY(1.6, 4, 20, 36.5, 0, 8)])
    );
    k.add("steel", body);
  } else {
    const pts: Pt[] = [
      [0, 3.6],
      [0, 14],
      [8, 14],
      [11, 19.5],
    ];
    // grip rings at the back
    for (let x = 14; x < 34; x += 3.4) {
      pts.push([x, 19.5], [x + 0.7, 18.7], [x + 1.7, 18.7], [x + 2.4, 19.5]);
    }
    pts.push(
      [166, 19.5],
      [170, 17.6],
      [172, 17.6],
      [172, 4.2],
      [166, 4.2],
      [166, 3.6],
      [0, 3.6]
    );
    k.add("black", latheX(pts, 0, 0, 44));
  }
  return k.build();
}

/* ------------------------------------------------------------------ */
/* lower receiver group                                                */
/* ------------------------------------------------------------------ */

export function lowerReceiver(): PartGeo {
  const body = extrudeXY(
    poly(
      [
        [-55, -19, 0],
        [-55, -46, 0],
        [-124, -46],
        [-131, -62, 1.5],
        [-152, -55, 1.5],
        [-160, -40],
        [-196, -36, 8],
        [-214, -22, 4],
        [-214, -8, 0],
        [-198.2, -8, 0],
        [-198.2, -19, 0],
      ],
      3
    ),
    -11.5,
    11.5,
    1.2
  );
  const well = extrudeXY(
    poly(
      [
        [-62, -19, 0],
        [2, -19, 0],
        [6, -23],
        [6, -32],
        [4.5, -84],
        [-62, -73.5],
      ],
      2
    ),
    -14,
    14,
    1.6
  );
  let solid = fuse(body, well);
  solid = cut(
    solid,
    merge([
      box(-58.5, 2.5, -110, -5, -11.3, 11.3), // magazine well
      box(-152, -66, -41, -5, -8.8, 8.8), // fire control pocket
      cylX(14.6, -230, -190), // buffer tube threads
    ]),
    merge([
      box(-108, -92, -52, -40, -3.6, 3.6), // trigger slot
      cylZ(3.3, -20, 20, -14, -26), // pivot pin
      cylZ(3.3, -20, 20, -181, -26), // takedown pin
      cylZ(4.9, -20, 20, -141, -32), // selector
      cylZ(2, -20, 20, -100, -36), // trigger pin
      cylZ(2, -20, 20, -79, -31), // hammer pin
    ])
  );
  return new Kit()
    .add(
      "receiver",
      solid,
      tubeX(17.2, 14.6, -214, -198.2), // buffer tower
      rbox(-81, -57, -49, -31, 10.6, 14.4, 1.2), // magazine release fence
      rbox(-75, -56, -40, -20, -14.7, -10.6, 1.2) // bolt catch boss
    )
    .build();
}

export function triggerGuard(): PartGeo {
  return new Kit()
    .add(
      "receiver",
      extrudeXY(
        poly(
          [
            [-58, -72],
            [-59, -75.4],
            [-128.5, -68.6],
            [-127.5, -64.8],
          ],
          0.8
        ),
        -5.6,
        5.6,
        0.8
      )
    )
    .add(
      "steel",
      cylZ(1.5, -6.4, 6.4, -62, -73.2, 8),
      cylZ(1.5, -6.4, 6.4, -125, -67, 8)
    )
    .build();
}

export type GripStyle = "a2" | "moe" | "vertical";

export function pistolGrip(style: GripStyle): PartGeo {
  const rake = style === "vertical" ? 13 : style === "moe" ? 22 : 26;
  // drawn upright with the top centre at the origin, then leaned back
  const front: Pt[] =
    style === "a2"
      ? [
          [19.5, 9],
          [20, -26],
          [24.6, -34],
          [20.5, -43],
          [18, -94],
        ]
      : [
          [19.5, 9],
          [20.5, -30],
          [19, -60],
          [17, -96],
        ];
  const back: Pt[] =
    style === "a2"
      ? [
          [-22, -98],
          [-24.5, -52],
          [-23.5, -16],
          [-21, 12],
        ]
      : [
          [-23.5, -100],
          [-26, -54],
          [-25, -14],
          [-31, 9],
          [-29, 21],
          [-18, 18],
        ];
  const profile = poly([...front, ...back, [-6, 13]], 5);
  const g = extrudeXY(profile, -14, 14, 5, 3);
  tr(rotZ(g, -rake), -140, -58.5, 0);
  const k = new Kit().add("furniture", g);
  // grip screw, up through the bottom
  k.add("steel", tr(rotZ(cylY(4, -96, -93, -2, 0, 10), -rake), -140, -58.5, 0));
  return k.build();
}

export function trigger(flat: boolean, mat: MatKey): PartGeo {
  const blade: Pt[] = flat
    ? [
        [-96.5, -41],
        [-97.2, -67],
        [-101.4, -67.4],
        [-102.5, -41],
      ]
    : [
        [-95.5, -41],
        [-98.6, -50],
        [-99.2, -58],
        [-96.4, -66.5],
        [-100.6, -67.4],
        [-104, -58],
        [-103.6, -50],
        [-102, -41],
      ];
  return new Kit()
    .add(mat, extrudeXY(poly(blade, flat ? 0.6 : 1.4), -3.2, 3.2, 1))
    .add(
      "steel",
      extrudeXY(
        poly(
          [
            [-119, -39.5],
            [-88, -39.5],
            [-86, -33.5],
            [-96, -32],
            [-119, -35],
          ],
          1
        ),
        -4.4,
        4.4,
        0.6
      )
    )
    .build();
}

export function hammer(): PartGeo {
  return new Kit()
    .add(
      "steel",
      extrudeXY(
        poly(
          [
            [-75.5, -36],
            [-72.5, -29],
            [-78, -23.5],
            [-104, -20.5],
            [-113, -23],
            [-111, -28.5],
            [-88, -30],
            [-82, -37],
          ],
          1.6
        ),
        -4,
        4,
        0.8
      )
    )
    .build();
}

export function disconnector(): PartGeo {
  return new Kit()
    .add(
      "steelBright",
      extrudeXY(
        poly([
          [-117, -34.4],
          [-93, -31.4],
          [-90.5, -26],
          [-94, -25.4],
          [-96.5, -29.2],
          [-117, -31.8],
        ]),
        -1.5,
        1.5,
        0.3
      )
    )
    .build();
}

export function firePins(): PartGeo {
  return new Kit()
    .add(
      "steel",
      cylZ(1.95, -11.9, 11.9, -100, -36, 12),
      cylZ(1.95, -11.9, 11.9, -79, -31, 12)
    )
    .build();
}

export function safetySelector(): PartGeo {
  return new Kit()
    .add(
      "steel",
      cylZ(4.7, -13.4, 12.4, -141, -32, 16),
      extrudeXY(
        poly(
          [
            [-147, -27.4],
            [-119, -29.6],
            [-116.5, -32],
            [-119, -34.4],
            [-147, -36.6],
          ],
          1.6
        ),
        -16.4,
        -12.8,
        0.9
      ),
      box(-144.5, -137.5, -32.6, -31.4, 12.2, 12.9)
    )
    .build();
}

export function boltCatch(): PartGeo {
  const k = new Kit().add(
    "steel",
    extrudeXY(
      poly(
        [
          [-70.5, -11.5],
          [-58.5, -11.5],
          [-57.5, -25],
          [-60.5, -38.5],
          [-68.5, -38.5],
          [-71.5, -25],
        ],
        2
      ),
      -18,
      -14.6,
      0.8
    )
  );
  for (let y = -22; y <= -13; y += 3)
    k.add("steel", box(-69.5, -59.5, y, y + 1.3, -18.7, -17.8));
  return k.build();
}

export function magCatch(): PartGeo {
  const k = new Kit().add(
    "steel",
    rbox(-77, -61, -45.5, -35, 13.6, 17, 1),
    box(-66, -47, -43, -37.6, -15.6, -13.9),
    cylZ(2, -14, 14, -69, -40.2, 8)
  );
  for (let x = -75; x <= -64; x += 2.8)
    k.add("steel", box(x, x + 1.2, -44.5, -36, 16.8, 17.5));
  return k.build();
}

export function receiverPin(x: number, halfWidth: number): PartGeo {
  return new Kit()
    .add(
      "steel",
      cylZ(3.15, -halfWidth - 0.6, halfWidth + 0.6, x, -26, 14),
      cylZ(4.7, halfWidth, halfWidth + 2.4, x, -26, 16)
    )
    .build();
}

/* buffer system ------------------------------------------------------ */

export const TUBE_REAR = -392;

export function bufferTube(): PartGeo {
  let keel = box(-384, -232, -21.5, -12, -4.6, 4.6);
  const holes: THREE.BufferGeometry[] = [];
  for (let x = -372; x <= -250; x += 24.4)
    holes.push(cylY(3.1, -30, -15.5, x, 0, 12));
  keel = cut(keel, merge(holes));
  return new Kit()
    .add(
      "black",
      tubeX(14.9, 12.6, -389, -199.5),
      cylX(14.9, TUBE_REAR, -389),
      keel
    )
    .build();
}

export function endPlate(): PartGeo {
  const outline = poly(
    [
      [-13.5, -31],
      [13.5, -31],
      [18.6, -8],
      [18.6, 8],
      [13, 17.6],
      [-13, 17.6],
      [-18.6, 8],
      [-18.6, -8],
    ],
    4
  );
  return new Kit()
    .add(
      "steel",
      extrudeZY(withHoles(outline, circle(0, 0, 15)), -217, -214.2, 0.3)
    )
    .build();
}

export function castleNut(): PartGeo {
  let nut = tubeX(18.6, 14.9, -227.5, -217.2);
  const notches = [0, 90, 180, 270].map((a) =>
    rotX(box(-230, -223.5, 14, 22, -3, 3), a)
  );
  nut = cut(nut, merge(notches));
  return new Kit().add("steel", nut).build();
}

export function buffer(): PartGeo {
  return new Kit()
    .add(
      "nickel",
      latheX([
        [-282, 0],
        [-282, 9.2],
        [-208, 9.2],
        [-208, 11.5],
        [-193, 11.5],
        [-191.5, 10],
        [-191.5, 0],
      ])
    )
    .add("rubber", cylX(7.2, -291, -282))
    .build();
}

export function bufferSpring(): PartGeo {
  return new Kit().add("steelBright", helixX(10.7, 1, -386, -209, 32)).build();
}

/** Rifle-length receiver extension used under the fixed A2 stock. */
export function rifleBufferTube(): PartGeo {
  return new Kit()
    .add("black", tubeX(14.9, 12.6, -440, -199.5), cylX(14.9, -443, -440))
    .build();
}

export function rifleBuffer(): PartGeo {
  return new Kit()
    .add(
      "aluminum",
      latheX([
        [-330, 0],
        [-330, 9.4],
        [-208, 9.4],
        [-208, 11.5],
        [-193, 11.5],
        [-191.5, 10],
        [-191.5, 0],
      ])
    )
    .add("rubber", cylX(7.2, -339, -330))
    .build();
}

export function rifleBufferSpring(): PartGeo {
  return new Kit().add("steelBright", helixX(10.7, 1, -437, -209, 40)).build();
}

/* stocks ------------------------------------------------------------- */

export type StockStyle =
  | "m4"
  | "ctr"
  | "sopmod"
  | "prs"
  | "moesl"
  | "moeslk"
  | "acs"
  | "acsl"
  | "str"
  | "ubr"
  | "mod0"
  | "mod0sopmod"
  | "a2";

type NewStock = Exclude<StockStyle, "m4" | "ctr" | "sopmod" | "prs" | "a2">;

interface StockCfg {
  outline: (Pt | [number, number, number])[];
  windows: Pt[][];
  half: number;
  /** x of the butt face and the bottom of the toe */
  butt: number;
  toe: number;
  /** storage tubes along each side: [x0, x1, y, r] */
  tubes?: [number, number, number, number];
  latch: [number, number, number, number];
  riser?: boolean;
}

const STOCKS: Record<NewStock, StockCfg> = {
  moesl: {
    outline: [
      [-252, 19.5],
      [-396, 19.5],
      [-402, 12],
      [-402, -92],
      [-394, -100],
      [-376, -99],
      [-330, -60],
      [-292, -33],
      [-252, -27],
    ],
    windows: [
      [
        [-338, -32],
        [-386, -32],
        [-386, -82],
        [-368, -80],
      ],
    ],
    half: 17,
    butt: -402,
    toe: -100,
    latch: [-300, -258, -40, -26],
  },
  moeslk: {
    outline: [
      [-298, 19.5],
      [-396, 19.5],
      [-402, 12],
      [-402, -86],
      [-394, -94],
      [-378, -93],
      [-326, -50],
      [-298, -30],
    ],
    windows: [
      [
        [-382, -42],
        [-391, -42],
        [-391, -76],
        [-382, -76],
      ],
    ],
    half: 17,
    butt: -402,
    toe: -94,
    latch: [-318, -290, -42, -27],
  },
  acs: {
    outline: [
      [-240, 22],
      [-394, 22],
      [-402, 14],
      [-402, -94],
      [-394, -102],
      [-372, -100],
      [-300, -44],
      [-240, -30],
    ],
    windows: [
      [
        [-322, -42],
        [-380, -42],
        [-380, -84],
        [-366, -84],
      ],
    ],
    half: 21,
    butt: -402,
    toe: -102,
    tubes: [-380, -262, -8, 7.5],
    latch: [-296, -252, -42, -27],
  },
  acsl: {
    outline: [
      [-250, 20.5],
      [-394, 20.5],
      [-401, 13],
      [-401, -92],
      [-393, -100],
      [-374, -99],
      [-306, -44],
      [-250, -29],
    ],
    windows: [
      [
        [-324, -36],
        [-384, -36],
        [-384, -84],
        [-370, -84],
      ],
    ],
    half: 18.5,
    butt: -401,
    toe: -100,
    latch: [-298, -258, -40, -26],
  },
  str: {
    outline: [
      [-246, 20],
      [-392, 20],
      [-400, 12],
      [-400, -88],
      [-394, -98],
      [-380, -98],
      [-300, -37],
      [-270, -42],
      [-258, -52],
      [-246, -40],
    ],
    windows: [
      [
        [-318, -30],
        [-388, -30],
        [-388, -84],
        [-376, -82],
      ],
    ],
    half: 20,
    butt: -400,
    toe: -98,
    tubes: [-382, -272, -6, 7],
    latch: [-292, -262, -58, -44],
  },
  ubr: {
    outline: [
      [-232, 21],
      [-396, 21],
      [-404, 13],
      [-404, -96],
      [-396, -104],
      [-352, -104],
      [-300, -50],
      [-262, -36],
      [-232, -32],
    ],
    windows: [
      [
        [-318, -42],
        [-354, -42],
        [-354, -88],
        [-342, -88],
      ],
    ],
    half: 19,
    butt: -404,
    toe: -104,
    latch: [-300, -262, -44, -30],
    riser: true,
  },
  mod0: {
    outline: [
      [-252, 19],
      [-392, 19],
      [-398, 12],
      [-398, -88],
      [-392, -96],
      [-378, -96],
      [-296, -34],
      [-252, -27],
    ],
    windows: [
      [
        [-306, -30],
        [-338, -30],
        [-338, -52],
      ],
      [
        [-346, -30],
        [-386, -30],
        [-386, -84],
        [-376, -84],
        [-346, -60],
      ],
    ],
    half: 16,
    butt: -398,
    toe: -96,
    latch: [-296, -258, -38, -25],
  },
  mod0sopmod: {
    outline: [
      [-262, 20.5],
      [-394, 20.5],
      [-401, 12],
      [-401, -90],
      [-394, -99],
      [-372, -99],
      [-320, -48],
      [-262, -30],
    ],
    windows: [
      [
        [-380, -42],
        [-389, -42],
        [-389, -80],
        [-380, -80],
      ],
    ],
    half: 20.5,
    butt: -401,
    toe: -99,
    tubes: [-384, -300, -5, 7.2],
    latch: [-310, -266, -44, -30],
  },
};

/** Half-width of each stock, so a sling can run just outside it. */
export function stockHalf(style: StockStyle): number {
  if (style === "a2") return 19;
  if (style === "prs") return 18.5;
  if (style === "sopmod") return 20.5;
  if (style === "m4" || style === "ctr") return 17.5;
  return STOCKS[style].half;
}

/** Fixed A2 rifle stock; it hides a full-length rifle receiver extension. */
function stockA2(): PartGeo {
  const outline = poly(
    [
      [-217, 17],
      [-446, 17],
      [-452, 11],
      [-452, -104],
      [-444, -110],
      [-428, -108],
      [-330, -58],
      [-217, -30],
    ],
    5
  );
  return new Kit()
    .add("furniture", extrudeXY(outline, -19, 19, 7, 3))
    .add(
      "furniture",
      // checkered butt plate with its storage trap door
      rbox(-460, -451, -108, 16, -17.5, 17.5, 3.5, 3),
      rbox(-461.5, -459, -82, -12, -10, 10, 1.5)
    )
    .add(
      "steel",
      cylX(4, -462, -458, -30, 0, 12),
      tubeX(5.4, 3.8, -424, -416, -104, 0, 16)
    )
    .build();
}

function stockNew(style: NewStock): PartGeo {
  const c = STOCKS[style];
  const k = new Kit();
  k.add(
    "furniture",
    extrudeXY(
      withHoles(poly(c.outline, 5), ...c.windows.map((w) => poly(w, 4))),
      -c.half,
      c.half,
      c.half > 19 ? 8 : 5,
      3
    )
  );
  k.add(
    "rubber",
    rbox(c.butt - 9, c.butt + 1, c.toe + 1, 15, -c.half + 1.5, c.half - 1.5, 3.5, 3)
  );
  const [lx0, lx1, ly0, ly1] = c.latch;
  k.add("furniture", rbox(lx0, lx1, ly0, ly1, -7.5, 7.5, 2.5));
  if (c.tubes) {
    const [x0, x1, y, r] = c.tubes;
    const z = c.half - r * 0.55;
    k.add("furniture", cylX(r, x0, x1, y, z, 24), cylX(r, x0, x1, y, -z, 24));
    k.add("rubber", cylX(r - 1, x1, x1 + 3, y, z, 24), cylX(r - 1, x1, x1 + 3, y, -z, 24));
  }
  if (c.riser) {
    k.add(
      "furniture",
      extrudeXY(
        poly(
          [
            [-282, 20],
            [-282, 28],
            [-290, 32],
            [-372, 32],
            [-380, 28],
            [-380, 20],
          ],
          4
        ),
        -15,
        15,
        5,
        3
      )
    );
  }
  // QD sling sockets either side of the latch
  k.add(
    "steel",
    cylZ(5, c.half - 1, c.half + 0.4, -312, -18, 16),
    cylZ(5, -c.half - 0.4, -c.half + 1, -312, -18, 16)
  );
  return k.build();
}

export function stock(style: StockStyle): PartGeo {
  if (style === "a2") return stockA2();
  if (style !== "m4" && style !== "ctr" && style !== "sopmod" && style !== "prs")
    return stockNew(style);
  const k = new Kit();
  if (style === "prs") {
    // fixed precision stock: swallows the whole buffer tube
    const body = poly(
      [
        [-224, 20],
        [-272, 20],
        [-280, 15, 2],
        [-386, 15, 2],
        [-392, 8],
        [-392, -84],
        [-384, -96],
        [-330, -96],
        [-300, -58],
        [-262, -34],
        [-224, -30],
      ],
      6
    );
    k.add(
      "furniture",
      extrudeXY(
        withHoles(
          body,
          poly(
            [
              [-318, -34],
              [-372, -34],
              [-372, -78],
              [-338, -78],
            ],
            5
          )
        ),
        -18.5,
        18.5,
        5,
        3
      ),
      // adjustable cheek riser
      extrudeXY(
        poly(
          [
            [-284, 14],
            [-284, 27],
            [-292, 32],
            [-372, 32],
            [-380, 27],
            [-380, 14],
          ],
          4
        ),
        -16,
        16,
        6,
        3
      )
    );
    k.add("rubber", rbox(-414, -398, -96, 12, -17, 17, 4, 3));
    k.add(
      "steel",
      cylX(4, -400, -390, -20, 0, 12),
      cylX(4, -400, -390, -70, 0, 12),
      // adjustment wheels
      cylZ(9, -21.5, 21.5, -306, 3, 20),
      cylZ(9, -21.5, 21.5, -352, 3, 20)
    );
    return k.build();
  }

  const wide = style === "sopmod";
  const half = wide ? 20.5 : 17.5;
  const outline: Record<
    Exclude<StockStyle, "prs">,
    (Pt | [number, number, number])[]
  > = {
    m4: [
      [-250, 19.5],
      [-394, 19.5],
      [-400, 13],
      [-400, -92],
      [-392, -100],
      [-374, -98],
      [-292, -34],
      [-250, -27],
    ],
    ctr: [
      [-246, 19.5],
      [-392, 19.5],
      [-400, 12],
      [-400, -88],
      [-394, -98],
      [-380, -98],
      [-300, -37],
      [-270, -42],
      [-258, -52],
      [-246, -40],
    ],
    sopmod: [
      [-250, 20.5],
      [-394, 20.5],
      [-402, 12],
      [-402, -90],
      [-394, -99],
      [-372, -99],
      [-318, -46],
      [-250, -30],
    ],
  };
  const windows: Record<Exclude<StockStyle, "prs">, Pt[]> = {
    m4: [
      [-312, -30],
      [-388, -30],
      [-388, -86],
      [-372, -84],
    ],
    ctr: [
      [-318, -30],
      [-388, -30],
      [-388, -84],
      [-376, -82],
    ],
    // just a sling slot near the butt; the SOPMOD body is otherwise solid
    sopmod: [
      [-380, -42],
      [-389, -42],
      [-389, -80],
      [-380, -80],
    ],
  };
  k.add(
    "furniture",
    extrudeXY(
      withHoles(poly(outline[style], 5), poly(windows[style], 4)),
      -half,
      half,
      wide ? 8 : 5,
      3
    )
  );
  // butt pad
  k.add("rubber", rbox(-409, -399, -99, 15, -half + 1.5, half - 1.5, 3.5, 3));
  // adjustment latch under the front of the stock
  if (style === "m4") {
    k.add("furniture", rbox(-300, -256, -40, -26, -7, 7, 2.5));
  } else if (style === "ctr") {
    k.add("furniture", rbox(-292, -262, -58, -44, -8, 8, 3));
    k.add("steel", cylZ(3.2, -18.5, 18.5, -256, -34, 12));
  } else {
    k.add("furniture", rbox(-306, -258, -44, -28, -8, 8, 3));
    k.add(
      "steel",
      tubeX(6.5, 4.4, 0, 1)
        .rotateY(Math.PI / 2)
        .translate(-300, -12, half - 0.2),
      tubeX(6.5, 4.4, 0, 1)
        .rotateY(-Math.PI / 2)
        .translate(-300, -12, -half + 0.2)
    );
  }
  return k.build();
}

/* magazines ---------------------------------------------------------- */

export type MagStyle = "pmag" | "usgi";
const MAG_LEN: Record<number, number> = { 10: 88, 20: 126, 30: 182, 40: 224 };

export function magazine(style: MagStyle, rounds: number): PartGeo {
  const L = MAG_LEN[rounds] ?? MAG_LEN[30];
  const XC = -28;
  const Y0 = -22;
  const S0 = 64;
  const R = 300;
  const HALF = 30.2;
  /** Point `off` mm in front of the magazine centreline, `s` mm down it. */
  const at = (s: number, off: number): Pt => {
    if (s <= S0) return [XC + off, Y0 - s];
    const th = (s - S0) / R;
    const px = XC + R * (1 - Math.cos(th));
    const py = Y0 - S0 - R * Math.sin(th);
    return [px + off * Math.cos(th), py + off * Math.sin(th)];
  };
  const band = (
    s0: number,
    s1: number,
    a: number,
    b: number,
    steps: number
  ): Pt[] => {
    const pts: Pt[] = [];
    for (let i = 0; i <= steps; i++)
      pts.push(at(s0 + ((s1 - s0) * i) / steps, a));
    for (let i = steps; i >= 0; i--)
      pts.push(at(s0 + ((s1 - s0) * i) / steps, b));
    return pts;
  };

  const k = new Kit();
  const mat: MatKey = style === "pmag" ? "furniture" : "aluminum";
  k.add(mat, extrudeXY(poly(band(0, L, HALF, -HALF, 22)), -11, 11, 1.4, 2));
  k.add(
    style === "pmag" ? "furniture" : "steel",
    extrudeXY(
      poly(band(L - 1, L + 5.5, HALF + 2.4, -HALF - 2.4, 2), 1.2),
      -12.6,
      12.6,
      1.2
    )
  );
  if (style === "pmag") {
    for (let s = 96; s < L - 14; s += 11) {
      k.add(
        mat,
        extrudeXY(
          poly(band(s, s + 4.5, HALF + 0.45, -HALF - 0.45, 1)),
          -11.45,
          11.45,
          0.4
        )
      );
    }
  } else {
    for (const [a, b] of [
      [9, 13],
      [-13, -9],
    ] as Pt[]) {
      k.add(mat, extrudeXY(poly(band(72, L - 8, a, b, 16)), -11.6, 11.6, 0.4));
    }
  }
  // the top round, held under the feed lips
  k.add(
    "brass",
    latheX(
      [
        [-53, 0],
        [-53, 4.8],
        [-19, 4.55],
        [-14.5, 3.25],
        [-9, 3.2],
        [-9, 0],
      ],
      -20.6,
      2.6,
      18
    )
  );
  k.add(
    "copper",
    latheX(
      [
        [-9.2, 0],
        [-9.2, 2.85],
        [-4, 2.7],
        [-0.5, 1.7],
        [1.6, 0.5],
        [1.9, 0],
      ],
      -20.6,
      2.6,
      18
    )
  );
  return k.build();
}

/** Short Picatinny section that bolts into M-LOK slots. Local frame: mounting face at y = 0. */
export function mlokRail(slots: number): PartGeo {
  const len = slots * 10 + 2;
  return new Kit()
    .add("black", picatinny(-len / 2, len / 2, 7.2, { phase: 0, neck: 7.2 }))
    .add(
      "steel",
      cylY(2.4, 3.6, 4.2, -len / 2 + 6, 0, 8),
      cylY(2.4, 3.6, 4.2, len / 2 - 6, 0, 8)
    )
    .build();
}
/** Height of the M-LOK rail section's top surface above its mounting face. */
export const MLOK_RAIL_H = 7.2;
