/**
 * Pistol-caliber carbine part geometry: a 9 mm straight-blowback carbine with
 * a tall one-piece upper, a polymer lower with the grip moulded in, a
 * Glock-pattern stick magazine ahead of the trigger guard, a non-reciprocating
 * side charging handle and a side-folding stock on a rear hinge.
 *
 * Datum: x = 0 is the breech face (rear face of the barrel, where the bolt
 * face closes), the bore is y = 0 / z = 0, and the top of the receiver rail is
 * y = PCC.RAIL_TOP. The upper runs from PCC.REC_REAR to PCC.REC_FRONT, where
 * the handguard starts. Stand-in proportions, not CAD of any one product.
 */
import type * as THREE from "three";
import {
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
  poly,
  prismX,
  rbox,
  rect,
  ring,
  rotX,
  rotZ,
  slot,
  THREE as T3,
  tr,
  tubeX,
  type Vec3,
  withHoles,
} from "./kit";
import { realOr } from "./real/core";
import { realLower } from "./real/pcc";

export const PCC = {
  /** top of the Picatinny rail above the bore (upper and handguard alike) */
  RAIL_TOP: 36,
  /** rail slots are centred on x = RAIL_PHASE + n * 10 */
  RAIL_PHASE: -5,
  /** rear face of the upper receiver (the stock hinge bolts on behind it) */
  REC_REAR: -214,
  /** front face of the upper receiver / rear of the handguard */
  REC_FRONT: 62,
  /** plane where the upper and lower receivers meet */
  DECK: -16,
  /** rear face of the stock hinge, where every stock attaches */
  HINGE_REAR: -229,
  /** handguard tube apothem: the M-LOK faces at 3, 6 and 9 o'clock */
  MLOK_FACE: 17,
  /** magazine: front and rear faces and the top of the body */
  MAG_FRONT: -18,
  MAG_REAR: -50,
  MAG_TOP: -13.5,
  /** charging handle at rest, all the way forward in its slot */
  CH_X: 42,
  CH_Y: 14.5,
};

const BARREL_IN = 25.4;
/** x of the muzzle crown for a barrel length in inches. */
export const muzzleX = (lengthIn: number) => lengthIn * BARREL_IN;
/** x of the shoulder the muzzle device tightens against. */
export const muzzleShoulderX = (lengthIn: number) => muzzleX(lengthIn) - 14;

/** Regular polygon with flats top and bottom ([z, y] points). */
function ngon(inradius: number, sides: number): Pt[] {
  const R = inradius / Math.cos(Math.PI / sides);
  const out: Pt[] = [];
  for (let i = 0; i < sides; i++) {
    const a = (Math.PI * 2 * (i + 0.5)) / sides;
    out.push([R * Math.cos(a), R * Math.sin(a)]);
  }
  return out;
}

/**
 * Picatinny rail with every tooth chamfered, as machined rails are: the kit's
 * rail profile, but each tooth and the base carry a small edge break.
 */
function rail(
  x0: number,
  x1: number,
  top: number,
  phase: number,
  neck: number
): THREE.BufferGeometry {
  const W = 10.6;
  const Tw = 7.8;
  const tooth = poly([
    [-Tw, top],
    [Tw, top],
    [W, top - 2.8],
    [W, top - 3.2],
    [-W, top - 3.2],
    [-W, top - 2.8],
  ]);
  const base = poly([
    [-W, top - 3.2],
    [W, top - 3.2],
    [Tw, top - 5.8],
    [Tw, top - neck],
    [-Tw, top - neck],
    [-Tw, top - 5.8],
  ]);
  const geos: THREE.BufferGeometry[] = [extrudeZY(base, x0, x1, 0.3)];
  const first = Math.floor((x0 - phase) / 10) - 1;
  for (let n = first; ; n++) {
    const c = phase + n * 10;
    if (c + 2.65 >= x1) break;
    const a = Math.max(c + 2.65, x0);
    const b = Math.min(c + 7.35, x1);
    if (b - a > 1.2) geos.push(extrudeZY(tooth, a, b, 0.45));
  }
  return merge(geos);
}

/* ------------------------------------------------------------------ */
/* upper receiver                                                      */
/* ------------------------------------------------------------------ */

/** Outer cross-section of the upper, drawn as [z, y]. */
const UPPER_OUTLINE: (Pt | [number, number, number])[] = [
  [-14, -16, 1.2],
  [14, -16, 1.2],
  [14.5, -6, 2],
  [14.5, 21, 3.5],
  [8.4, 26, 1],
  [-8.4, 26, 1],
  [-14.5, 21, 3.5],
  [-14.5, -6, 2],
];

export function upperReceiver(): PartGeo {
  const R0 = PCC.REC_REAR;
  const F = PCC.REC_FRONT;
  // The rear section is a U open at the bottom so the hammer can reach the
  // bolt; the front section closes round the chamber and the handle channel.
  const rearU = poly([
    [-14, -16, 1],
    [-11, -16, 0.6],
    [-11, 18.5, 1.5],
    [11, 18.5, 1.5],
    [11, -16, 0.6],
    [14, -16, 1],
    [14.5, -6, 2],
    [14.5, 21, 3.5],
    [8.4, 26, 1],
    [-8.4, 26, 1],
    [-14.5, 21, 3.5],
    [-14.5, -6, 2],
  ]);
  const rear = extrudeZY(rearU, R0 + 6, 0, 0.6, 2);
  const front = extrudeZY(
    withHoles(
      poly(UPPER_OUTLINE),
      circle(0, 0, 11),
      rect(-11.4, 11.4, 12, 18.5, 1)
    ),
    0,
    F,
    0.6
  );
  // closed back wall that the buffer bears against
  const backWall = extrudeZY(poly(UPPER_OUTLINE), R0, R0 + 6, 0.8, 2);
  let body = merge([rear, front, backWall]);
  body = cut(
    body,
    merge([
      rbox(-104, -56, -9, 13, 6, 22, 3.5, 3), // ejection port, radiused corners
      // charging handle slots, both sides so the handle can be swapped over
      box(-44, 52, 12.2, 17.8, -20, -10),
      box(-44, 52, 12.2, 17.8, 10, 20),
    ])
  );

  const k = new Kit().add(
    "receiver",
    body,
    rail(R0, F, PCC.RAIL_TOP, PCC.RAIL_PHASE, 11),
    // lugs that drop into the lower for the takedown pins
    rbox(-5, 6, -27, -15, -6, 6, 2),
    rbox(-201, -187, -27, -15, -6, 6, 2),
    // brass deflector behind the ejection port
    extrudeXZ(
      poly(
        [
          [-104, 13.5],
          [-104, 19.5],
          [-111, 18.5],
          [-118, 14],
        ],
        1.5
      ),
      -8,
      12,
      1.2,
      2
    ),
    // raised ribs that frame the charging handle slots
    rbox(-48, 56, 18.2, 20.4, -15.4, -14, 0.6),
    rbox(-48, 56, 9.4, 11.6, -15.4, -14, 0.6),
    rbox(-48, 56, 18.2, 20.4, 14, 15.4, 0.6),
    rbox(-48, 56, 9.4, 11.6, 14, 15.4, 0.6),
    // thread collar the barrel nut screws onto
    tubeX(12.4, 10.6, F - 0.5, F + 8)
  );
  // lightening flutes low on both sides of the rear section
  for (const z of [14.5, -14.5]) {
    const s = Math.sign(z);
    for (const [x0, x1] of [
      [-200, -150],
      [-140, -112],
    ]) {
      k.add("receiver", box(x0, x1, -11, -8.6, z - s * 0.3, z + s * 0.7));
    }
  }
  // QD sling socket on the left, just ahead of the hinge
  k.add("steel", cylZ(5.4, -18.2, -14.2, -200, 8, 16));
  k.add("black", cylZ(2.6, -18.4, -18, -200, 8, 12));
  return k.build();
}

/* ------------------------------------------------------------------ */
/* barrel group                                                        */
/* ------------------------------------------------------------------ */

export function barrel(lengthIn: number): PartGeo {
  const mx = muzzleX(lengthIn);
  const sh = muzzleShoulderX(lengthIn);
  const pts: Pt[] = [
    [0, 4.6],
    [0, 9.6],
    [1, 10.5],
    [48, 10.5],
    [48, 12.6],
    [55, 12.6],
    [55, 10],
    [92, 9.6],
    [sh - 16, 8.45],
    // relieved band carrying the wrench flats just behind the thread shoulder
    [sh - 15, 7],
    [sh - 3, 7],
    [sh - 2, 8.4],
    [sh, 8.4],
    [sh, 6.3],
    [mx - 0.8, 6.3],
    [mx, 5.5],
    // recessed target crown
    [mx - 1, 4.6],
    [0, 4.6],
  ];
  const k = new Kit().add("steel", latheX(pts, 0, 0, 40));
  k.add("steel", prismX(8.4, sh - 15, sh - 3, 6));
  // extractor cut on the right of the breech
  k.add("steelBright", box(-0.2, 4, -2, 2, 9.4, 10.2));
  return k.build();
}

/** Cosmetic shroud that slides over the front of the barrel; local x = 0 at its rear. */
export const SHROUD_LEN = 150;
export function barrelShroud(): PartGeo {
  const L = SHROUD_LEN;
  const pts: Pt[] = [
    [0, 9],
    [0, 13.4],
    [6, 13.4],
    [6, 15],
    [9, 19.5],
  ];
  // grip rings at the back, like the wrench flats of a real can
  for (let x = 12; x < 36; x += 4) {
    pts.push([x, 19.5], [x + 0.8, 18.6], [x + 2.2, 18.6], [x + 3, 19.5]);
  }
  pts.push([L - 4, 19.5], [L, 17], [L, 7.5], [L - 3, 7.5], [L - 3, 9], [0, 9]);
  const k = new Kit().add("black", latheX(pts, 0, 0, 44));
  // wrench flats on the rear collar
  k.add("black", prismX(15.4, 0.4, 5.6, 6));
  // clamp screws on the rear collar
  k.add(
    "steel",
    rotX(cylY(2, 14.6, 16, 3, 0, 10), 60),
    rotX(cylY(2, 14.6, 16, 3, 0, 10), -60)
  );
  return k.build();
}

export function barrelNut(): PartGeo {
  const F = PCC.REC_FRONT;
  const k = new Kit().add("steel", tubeX(14, 9.8, F + 0.5, F + 18, 0, 0, 36));
  for (let i = 0; i < 10; i++) {
    k.add("steel", rotX(box(F + 10, F + 18, 13, 14.6, -2, 2), i * 36));
  }
  return k.build();
}

/** Slim octagonal M-LOK handguard from the receiver face forward. */
export function handguard(lengthMm: number): PartGeo {
  const x0 = PCC.REC_FRONT + 0.5; // hairline gap at the receiver face
  const x1 = x0 + lengthMm;
  const R = PCC.MLOK_FACE;
  const WALL = 2.4;
  const half = R * Math.tan(Math.PI / 8);
  const k = new Kit();
  // eight flat plates with the M-LOK slots as holes: far cheaper than boring
  // dozens of slots through a solid tube
  for (let face = 0; face < 8; face++) {
    const angle = face * 45;
    const plate = rect(x0 + 26, x1 - 6, -half, half);
    if (angle !== 0) {
      const stagger = angle % 90 === 0 ? 0 : 20;
      for (let cx = x0 + 58 + stagger; cx + 22 < x1 - 6; cx += 40) {
        plate.holes.push(slot(cx, 0, 32, 7));
      }
    }
    k.add("handguard", rotX(extrudeXZ(plate, R - WALL, R, 0.4), angle));
  }
  const ring = withHoles(poly(ngon(R + 1.2, 8)), poly(ngon(R - 2.6, 8)));
  k.add(
    "handguard",
    // clamp collar over the barrel nut and a capped front end
    extrudeZY(ring, x0, x0 + 26, 0.9),
    extrudeZY(ring, x1 - 6, x1, 0.9),
    rbox(x0 + 3, x0 + 23, -24.5, -16.5, -6.5, 6.5, 1.6),
    // riser that brings the top rail level with the receiver rail
    box(x0, x1, R - 1, 25.6, -7.8, 7.8),
    rail(x0, x1, PCC.RAIL_TOP, PCC.RAIL_PHASE, 11)
  );
  k.add(
    "steel",
    cylZ(2.4, -8, 8, x0 + 8, -20.5, 10),
    cylZ(2.4, -8, 8, x0 + 18, -20.5, 10)
  );
  return k.build();
}

/* charging handle ---------------------------------------------------- */

export type ChStyle = "std" | "ext" | "fold" | "ball";

export function chargingHandle(style: ChStyle): PartGeo {
  const extended = style === "ext";
  const x = PCC.CH_X;
  const y = PCC.CH_Y;
  const k = new Kit();
  // slide block that rides the channel; the bolt only pushes it back, so it
  // stays put while the gun fires
  k.add("steel", rbox(x - 30, x + 8, 12.6, 17.4, -11, 11, 1));
  const knob = (side: 1 | -1, reach: number, r: number) => {
    k.add(
      "black",
      side < 0
        ? cylZ(2.6, -reach + 4, -10, x, y, 16)
        : cylZ(2.6, 10, reach - 4, x, y, 16),
      side < 0
        ? cylZ(r, -reach, -reach + 6, x, y, 20, r - 1.2)
        : cylZ(r - 1.2, reach - 6, reach, x, y, 20, r)
    );
  };
  if (extended) {
    // oversized paddles on both sides with a finger groove
    for (const s of [1, -1] as const) {
      const paddle = extrudeXY(
        poly(
          [
            [x - 9, y - 4],
            [x + 7, y - 4],
            [x + 9, y + 3],
            [x + 2, y + 7],
            [x - 9, y + 5],
          ],
          2.5
        ),
        s < 0 ? -36 : 24,
        s < 0 ? -24 : 36,
        1.6,
        2
      );
      k.add("black", paddle);
      k.add(
        "black",
        s < 0 ? cylZ(2.6, -25, -10, x, y, 14) : cylZ(2.6, 10, 25, x, y, 14)
      );
    }
  } else if (style === "fold") {
    // low-profile lever that folds flat along the receiver when not in use
    k.add(
      "black",
      cylZ(2.6, -16, -10, x, y, 14),
      cylZ(3.4, -19.5, -15.5, x, y, 16),
      extrudeXY(
        poly(
          [
            [x - 2, y - 3.2],
            [x + 30, y - 2.4],
            [x + 32, y + 0.5],
            [x + 30, y + 3.4],
            [x - 2, y + 3.2],
          ],
          1.6
        ),
        -21,
        -16.5,
        1,
        2
      )
    );
  } else if (style === "ball") {
    k.add("black", cylZ(2.6, -24, -10, x, y, 16), sphereZ(8.2, x, y, -29));
  } else {
    knob(-1, 28, 6.4);
  }
  return k.build();
}

function sphereZ(r: number, x: number, y: number, z: number) {
  return norm(new T3.SphereGeometry(r, 20, 14).translate(x, y, z));
}

/* action -------------------------------------------------------------- */

export function bolt(): PartGeo {
  const k = new Kit();
  let body = rbox(-118, -6, -12.5, 17.5, -10.4, 10.4, 2.2);
  body = cut(
    body,
    merge([
      box(-90, -40, 15.5, 20, -6, 6), // relief under the charging handle hook
      cylX(3.4, -130, -60, 9), // guide rod bore
      box(-126, -108, -14, -6, -5, 5), // hammer channel at the bottom rear
    ])
  );
  k.add("steel", body);
  // nose that closes on the breech face, with the extractor on the right
  k.add("steel", cylX(9.2, -6, 0, 0, 0, 28));
  k.add("steelBright", rbox(-30, 0.6, -2.5, 2.5, 9, 11.4, 0.6));
  // hook the charging handle bears on
  k.add("steel", box(-40, -32, 15.5, 18.2, -6, 6));
  // firing pin head showing at the rear
  k.add("steelBright", cylX(2.2, -121, -118, -2, 0, 12));
  return k.build();
}

export function recoilSpring(): PartGeo {
  const y = 9;
  return new Kit()
    .add(
      "steelBright",
      cylX(2.3, -205, -42, y, 0, 12),
      latheX(
        [
          [-206, 0],
          [-206, 5.8],
          [-201, 5.8],
          [-200, 3],
        ],
        y,
        0,
        20
      )
    )
    .add("steel", helixX(5.2, 0.9, -200, -118, 15, y, 0))
    .build();
}

export function buffer(): PartGeo {
  return new Kit()
    .add("rubber", rbox(-208, -196, -8, 17, -9.5, 9.5, 2))
    .add("steel", box(-207, -205, -6, 15, -8, 8))
    .build();
}

/* stock hinge -------------------------------------------------------- */

export function stockHinge(): PartGeo {
  const H = PCC.HINGE_REAR;
  const R0 = PCC.REC_REAR;
  const k = new Kit();
  k.add(
    "black",
    extrudeZY(
      poly(
        [
          [-13, -14, 2.5],
          [13, -14, 2.5],
          [13.5, 22, 3.5],
          [8, 26, 1.5],
          [-8, 26, 1.5],
          [-13.5, 22, 3.5],
        ],
        1
      ),
      H + 6,
      R0 - 0.4, // hairline gap at the back of the receiver
      1.4,
      3
    ),
    // raised boss round the latch button
    cylZ(6.4, -14.6, -12.8, H + 10, 6, 24),
    // knuckles on the right side: the stock swings forward along that side
    cylY(5.2, -14, -2, H + 6, 12.5, 18),
    cylY(5.2, 10, 24, H + 6, 12.5, 18)
  );
  k.add("steel", cylY(2.6, -15, 25, H + 6, 12.5, 12));
  // push-button latch on the left
  k.add("steel", cylZ(4.2, -16, -14, H + 10, 6, 16, 3.6));
  // pivot pin head and its retaining screw
  k.add(
    "steel",
    cylY(3.6, 24, 25.6, H + 6, 12.5, 16),
    cylY(3.6, -15.6, -14, H + 6, 12.5, 16)
  );
  return k.build();
}

/* stocks ------------------------------------------------------------- */

export type StockStyle =
  | "folder"
  | "twinrod"
  | "fixed"
  | "none"
  | "braceFold"
  | "braceTele";

/** Side profile of a forearm brace, shared by both braces ([x, y]). */
const BRACE_PROFILE: (Pt | [number, number, number])[] = [
  [-312, 24, 4],
  [-398, 28, 6],
  [-406, 18, 4],
  [-406, -44, 8],
  [-394, -56, 6],
  [-352, -40, 10],
  [-312, -8, 4],
];

/** Piecewise-linear lookup in a table of [x, value] pairs sorted by falling x. */
function lookup(table: Pt[], x: number): number {
  if (x >= table[0][0]) return table[0][1];
  for (let i = 1; i < table.length; i++) {
    const [x1, v1] = table[i];
    const [x0, v0] = table[i - 1];
    if (x >= x1) return v0 + ((v1 - v0) * (x - x0)) / (x1 - x0);
  }
  return table[table.length - 1][1];
}

/** Rounded U section of a brace, open underneath for the forearm ([z, y] points). */
function braceSection(x: number, top: number, bot: number): Vec3[] {
  const t = Math.min(1, Math.max(0, (top - bot - 30) / 60));
  const wt = 18;
  const wb = 19 + 3 * t; // the flaps flare out towards the bottom
  const it = 12.5;
  const ib = 14 + 3 * t;
  const pts: Pt[] = [];
  const arcPts = (
    cz: number,
    cy: number,
    r: number,
    a0: number,
    a1: number
  ) => {
    for (let i = 0; i <= 4; i++) {
      const a = ((a0 + ((a1 - a0) * i) / 4) * Math.PI) / 180;
      pts.push([cz + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
  };
  pts.push([wb, bot + 2]);
  arcPts(wt - 7, top - 7, 7, 0, 90);
  arcPts(-wt + 7, top - 7, 7, 90, 180);
  pts.push(
    [-wb, bot + 2],
    [-wb + 1.5, bot],
    [-ib - 0.5, bot + 0.6],
    [-ib, bot + 3]
  );
  arcPts(-it + 4, top - 12, 4, 180, 90);
  arcPts(it - 4, top - 12, 4, 90, 0);
  pts.push([ib, bot + 3], [ib + 0.5, bot + 0.6], [wb - 1.5, bot]);
  return pts.map(([z, y]) => [x, y, z] as Vec3);
}

export function stock(style: StockStyle): PartGeo {
  const H = PCC.HINGE_REAR;
  const k = new Kit();
  if (style === "folder") {
    const outline = poly(
      [
        [H + 6, 26, 0],
        [-420, 24, 4],
        [-426, 18, 2],
        [-426, -86, 4],
        [-418, -94, 4],
        [-402, -92, 5],
        [-244, -15, 6],
        [H + 6, -14, 0],
      ],
      3
    );
    const window = poly(
      [
        [-252, 15],
        [-410, 14],
        [-410, -74],
        [-268, -9],
      ],
      7
    );
    // struts rounded almost to a round section, as moulded
    k.add("furniture", extrudeXY(withHoles(outline, window), -8, 8, 3.6, 3));
    // hinge leaf and receiver of the latch
    k.add(
      "black",
      rbox(H - 10, H + 6, -14, 26, -12, 12, 2),
      cylY(5.2, -2, 10, H + 6, 12.5, 18)
    );
    // cheek rest pad on the top strut
    k.add("furniture", rbox(-390, -280, 20, 30, -12, 12, 4, 2));
    k.add("rubber", rbox(-434, -425, -94, 28, -14, 14, 3, 3));
    // QD socket at the butt
    k.add("steel", cylZ(5.2, -9, 9, -414, -80, 16));
  } else if (style === "twinrod") {
    k.add(
      "black",
      rbox(H - 18, H + 6, -14, 26, -13, 13, 2.5),
      cylY(5.2, -2, 10, H + 6, 12.5, 18)
    );
    // two steel rods, extended
    for (const z of [-10, 10]) {
      k.add("steelBright", cylX(4.6, -410, H - 16, 7, z, 20));
    }
    k.add(
      "furniture",
      extrudeXY(
        poly(
          [
            [-404, 30],
            [-418, 30],
            [-420, 20],
            [-420, -86],
            [-412, -94],
            [-398, -88],
            [-398, -46],
            [-404, -30],
          ],
          4
        ),
        -17,
        17,
        5,
        3
      )
    );
    // release lever under the front block
    k.add("steel", rbox(H - 16, H - 2, -19, -13, -5, 5, 1.5));
    k.add("rubber", rbox(-428, -419, -94, 30, -16, 16, 3, 3));
  } else if (style === "none") {
    // end cap with a sling loop where a stock would go
    k.add("black", rbox(H - 3, H + 6, -14, 26, -12.5, 12.5, 2));
    k.add(
      "steel",
      norm(new T3.TorusGeometry(8, 1.8, 8, 20).translate(H - 9, 8, 0)),
      box(H - 4, H - 1, 4, 12, -2.5, 2.5)
    );
  } else if (style === "braceFold") {
    // folding arm on the hinge, then a two-flap brace that straps to the forearm
    k.add(
      "black",
      rbox(H - 10, H + 6, -14, 26, -12, 12, 2),
      cylY(5.2, -2, 10, H + 6, 12.5, 18),
      rbox(-318, H - 8, 2, 18, -7, 7, 3)
    );
    // two flaps joined by a rounded spine, lofted so they flare round the arm
    const top: Pt[] = [
      [-312, 22],
      [-330, 25],
      [-398, 28],
      [-406, 22],
    ];
    const bot: Pt[] = [
      [-312, -4],
      [-352, -38],
      [-392, -54],
      [-406, -44],
    ];
    const rings: Vec3[][] = [];
    for (let x = -312; x >= -406; x -= 7.25) {
      rings.push(braceSection(x, lookup(top, x), lookup(bot, x)));
    }
    k.add("furniture", loft(rings));
    // hook-and-loop strap closing the brace under the forearm
    k.add("rubber", rbox(-376, -358, -52, -44, -24, 24, 2.5));
    k.add("steel", rbox(-370, -364, -53, -43, 23.5, 25.5, 0.6));
  } else if (style === "braceTele") {
    // short twin rods carrying a single-fin brace
    k.add(
      "black",
      rbox(H - 18, H + 6, -14, 26, -13, 13, 2.5),
      cylY(5.2, -2, 10, H + 6, 12.5, 18)
    );
    for (const z of [-10, 10])
      k.add("steelBright", cylX(4.6, -322, H - 16, 7, z, 20));
    k.add(
      "furniture",
      rbox(-334, -314, -6, 20, -16, 16, 4),
      extrudeXY(poly(BRACE_PROFILE, 3), -3.5, 3.5, 1.2, 2),
      // soft wings either side of the fin that wrap the forearm
      extrudeXY(
        poly(
          [
            [-340, 4],
            [-396, 8],
            [-400, -30],
            [-360, -26],
          ],
          6
        ),
        3.5,
        14,
        3.5,
        3
      ),
      extrudeXY(
        poly(
          [
            [-340, 4],
            [-396, 8],
            [-400, -30],
            [-360, -26],
          ],
          6
        ),
        -14,
        -3.5,
        3.5,
        3
      )
    );
    k.add("rubber", rbox(-372, -352, -40, -30, -15, 15, 2));
  } else {
    // lofted through vertical sections: a comb that rises behind the hinge,
    // a sides that widen towards the butt and a sloping toe line
    const top: Pt[] = [
      [H + 6, 25.5],
      [-262, 25.5],
      [-282, 31],
      [-396, 30.5],
      [-410, 27],
      [-419, 22],
    ];
    const bot: Pt[] = [
      [H + 6, -13.5],
      [-258, -24],
      [-310, -48],
      [-372, -91],
      [-386, -96],
      [-419, -96],
    ];
    const half: Pt[] = [
      [H + 6, 12],
      [-262, 13.5],
      [-330, 16.5],
      [-419, 17],
    ];
    const rings: Vec3[][] = [];
    const xs: number[] = [];
    for (let x = H + 6; x > -419; x -= 11) xs.push(x);
    xs.push(-419);
    for (const x of xs) {
      const tp = lookup(top, x);
      const bt = lookup(bot, x);
      rings.push(
        ring(
          0,
          (tp + bt) / 2,
          lookup(half, x),
          (tp - bt) / 2,
          (u, v) => [x, v, u],
          28,
          3.2
        )
      );
    }
    k.add("furniture", loft(rings));
    // sling socket through the toe
    k.add("black", rbox(H - 8, H + 6, -14, 26, -12, 12, 2));
    k.add("rubber", rbox(-430, -419, -96, 24, -17, 17, 4, 3));
    k.add("steel", cylZ(5.2, -17.6, 17.6, -404, -82, 16));
  }
  // hairline gap between the stock and the hinge block
  k.transform(new T3.Matrix4().makeTranslation(-0.5, 0, 0));
  return k.build();
}

/* ------------------------------------------------------------------ */
/* lower receiver group                                                */
/* ------------------------------------------------------------------ */

/** Back and front strap of the grip at height y: [rear x, front x]. */
function gripEdges(y: number): [number, number] {
  return [-176 + ((y + 44) * 26) / 100, -133 + ((y + 58) * 24) / 88];
}

/**
 * Pistol grip moulded onto the lower, lofted through horizontal sections:
 * a squared oval that swells under the palm, a beavertail at the top of the
 * back strap and a rounded, flared heel.
 */
export function gripLoft(): THREE.BufferGeometry[] {
  const rings: Vec3[][] = [];
  const N = 30;
  const Y0 = -38;
  const Y1 = -146;
  const steps = 16;
  const sect = (y: number, shrink: number) => {
    const t = (Y0 - y) / (Y0 - Y1);
    const [back, front] = gripEdges(Math.max(y, Y1 + 4));
    const c = (back + front) / 2;
    const ru = ((front - back) / 2) * shrink;
    // palm swell, widest just below the middle
    // starts flush with the receiver sides so the two blend without a ridge
    const rv = (12.5 + 2.1 * Math.sin(Math.PI * t ** 0.85)) * shrink;
    // beavertail: the rear of the top sections reaches back over the hand
    const tail = Math.max(0, 1 - t / 0.2) ** 2 * 0.22;
    return ring(
      c,
      0,
      ru,
      rv,
      (u, v) => [u < c ? c + (u - c) * (1 + tail) : u, y, v],
      N,
      2.5
    );
  };
  for (let i = 0; i <= steps; i++)
    rings.push(sect(Y0 + ((Y1 + 4 - Y0) * i) / steps, 1));
  // rounded heel
  rings.push(sect(Y1 + 1.5, 0.93), sect(Y1, 0.78), sect(Y1 - 0.8, 0.5));
  const out = [loft(rings)];
  // raised texture panels on both sides, following the swell
  const panel = (side: 1 | -1) => {
    const pr: Vec3[][] = [];
    for (let i = 0; i <= 8; i++) {
      const y = -62 - i * 9.5;
      const t = (Y0 - y) / (Y0 - Y1);
      const [back, front] = gripEdges(y);
      const c = (back + front) / 2;
      const ru = (front - back) / 2;
      const rv = 12.5 + 2.1 * Math.sin(Math.PI * t ** 0.85);
      const pts: Vec3[] = [];
      const arc = (off: number, rev: boolean) => {
        const a: Vec3[] = [];
        for (let k = 0; k <= 8; k++) {
          const ang = ((-55 + (110 * k) / 8) * Math.PI) / 180;
          // superellipse point at angle, measured from the side
          const cs = Math.sin(ang);
          const sn = Math.cos(ang);
          const e = 2 / 2.5;
          const u = c + ru * 0.86 * Math.sign(cs) * Math.abs(cs) ** e;
          const v = (rv + off) * Math.sign(sn) * Math.abs(sn) ** e;
          a.push([u, y, side * v]);
        }
        return rev ? a.reverse() : a;
      };
      pts.push(...arc(0.7, false), ...arc(-1.5, true));
      pr.push(pts);
    }
    return loft(pr);
  };
  return [out[0], panel(1), panel(-1)];
}

export function lowerReceiver(): PartGeo {
  const real = realOr("carbine lower", realLower);
  if (real) return real;
  const T = PCC.DECK - 0.5; // hairline gap under the upper
  const outline = poly(
    [
      [8, T, 0],
      [-206, T, 0],
      [-208, -34, 5],
      [-190, -45, 10],
      [-176, -56, 6],
      [-136, -56, 4],
      [-128, -64, 6],
      [-124, -76, 5],
      [-70, -76, 5],
      [-62, -80, 2],
      [-62, -90, 0],
      [-4, -90, 0],
      [-4, -78, 2],
      [2, -34, 4],
      [8, -24, 0],
    ],
    2
  );
  // trigger guard opening: undercut at the back where the middle finger sits
  const guardHole = poly(
    [
      [-121, -49],
      [-66, -49],
      [-66, -67.5],
      [-114, -67.5],
      [-120, -63],
      [-124, -56],
    ],
    5
  );
  const body = extrudeXY(withHoles(outline, guardHole), -12.5, 12.5, 2.6, 3);
  const well = box(-51, -17, -110, -10, -11.6, 11.6);
  let solid = cut(
    body,
    merge([
      well,
      box(-150, -84, -30, -10, -8.4, 8.4), // fire control pocket
      box(-201, -187, -30, -10, -6.4, 6.4), // rear lug pocket
      box(-6, 7, -30, -10, -6.4, 6.4), // front lug pocket
    ])
  );
  // trigger slot and pin holes, which cross the cavities above
  solid = cut(
    solid,
    merge([
      box(-100, -84, -54, -26, -3.8, 3.8),
      cylZ(2.1, -14, 14, -92, -31, 12),
      cylZ(2.1, -14, 14, -134, -30, 12),
    ])
  );
  // Magazine-well sleeve and its flared mouth drawn in plan with the well as
  // a hole: no boolean, so the big flat sides shade evenly.
  const sleeve = extrudeXZ(
    withHoles(rect(-62, -4, -15.5, 15.5, 3), rect(-51, -17, -11.6, 11.6, 1)),
    -90,
    -18.5,
    1.2,
    2
  );
  const flare = extrudeXZ(
    withHoles(rect(-66, 0, -17.5, 17.5, 5), rect(-53.5, -14.5, -13.4, 13.4, 3)),
    -100,
    -89,
    2,
    3
  );
  // thin funnel lip inside the flare
  const lip = extrudeXZ(
    withHoles(
      rect(-53.6, -14.4, -13.5, 13.5, 3),
      rect(-51, -17, -11.6, 11.6, 1)
    ),
    -93,
    -89.5,
    0.6,
    1
  );
  const [grip, ...panels] = gripLoft();
  return (
    new Kit()
      .add("furniture", solid, sleeve, flare, lip, grip)
      // over-moulded texture panels on the grip sides
      .add("rubber", panels)
      .build()
  );
}

export function trigger(flat = false, mat: MatKey = "steel"): PartGeo {
  const blade: Pt[] = flat
    ? [
        [-88.5, -38],
        [-89.6, -64.5],
        [-95.4, -65],
        [-95, -38],
      ]
    : [
        [-88, -38],
        [-91, -48],
        [-91.6, -56],
        [-88.8, -64.5],
        [-93, -65.4],
        [-96.4, -56],
        [-96, -48],
        [-94.5, -38],
      ];
  return new Kit()
    .add(mat, extrudeXY(poly(blade, flat ? 0.8 : 1.4), -3.2, 3.2, 1))
    .add(
      "steel",
      extrudeXY(
        poly(
          [
            [-112, -34],
            [-84, -34],
            [-82, -28],
            [-92, -27],
            [-112, -30],
          ],
          1
        ),
        -4,
        4,
        0.6
      ),
      cylZ(2, -9, 9, -92, -31, 12)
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
            [-136, -36],
            [-127, -34],
            [-120, -12],
            [-119.5, -3],
            [-124, -2],
            [-127.5, -12],
            [-140, -28],
          ],
          1.6
        ),
        -3.6,
        3.6,
        0.8
      ),
      cylZ(2, -9, 9, -134, -30, 12)
    )
    .build();
}

export function safetySelector(): PartGeo {
  const lever = (z0: number, z1: number) =>
    extrudeXY(
      poly(
        [
          [-148, -24.5],
          [-118, -27.6],
          [-115, -30.5],
          [-118, -33.4],
          [-148, -36],
        ],
        1.6
      ),
      z0,
      z1,
      0.8
    );
  return new Kit()
    .add(
      "steel",
      cylZ(4.6, -15.6, 15.6, -142, -30, 16),
      lever(12.6, 15.6),
      lever(-15.6, -12.6)
    )
    .add(
      "white",
      box(-145, -138, -30.6, -29.4, 15.4, 15.9),
      box(-145, -138, -30.6, -29.4, -15.9, -15.4)
    )
    .build();
}

export function magRelease(): PartGeo {
  const k = new Kit();
  // paddle at the back of the magazine well, inside the front of the guard
  k.add(
    "steel",
    extrudeXY(
      poly(
        [
          [-69, -50],
          [-65, -50],
          [-65, -63],
          [-68, -65],
          [-75, -65],
          [-75, -60],
        ],
        1.4
      ),
      -5,
      5,
      0.8
    ),
    // cross button through the receiver, proud on the left
    cylZ(4.4, -17.4, 13.6, -64, -38, 18)
  );
  for (let y = -64; y <= -59; y += 2.4)
    k.add("steel", box(-76, -74.6, y, y + 1.2, -4.4, 4.4));
  return k.build();
}

export function boltRelease(): PartGeo {
  const k = new Kit().add(
    "steel",
    extrudeXY(
      poly(
        [
          [-46, -19],
          [-12, -20],
          [-10, -25],
          [-26, -29],
          [-46, -26],
        ],
        2
      ),
      -18.4,
      -15.6,
      0.8
    ),
    cylZ(2.4, -15.8, -12, -40, -22.5, 10)
  );
  for (let x = -24; x <= -14; x += 2.6)
    k.add("steel", box(x, x + 1.2, -26, -21, -19, -18.2));
  return k.build();
}

/** Both receiver pins: front at the trunnion, rear behind the grip. */
export function takedownPins(): PartGeo {
  const k = new Kit();
  for (const x of [0.5, -194]) {
    k.add(
      "steel",
      cylZ(2.8, -13.6, 13.6, x, -21.5, 12),
      cylZ(4.4, 12.4, 14.6, x, -21.5, 16)
    );
    k.add("steelBright", cylZ(3, -14.4, -12.4, x, -21.5, 12));
  }
  return k.build();
}

/* magazines ---------------------------------------------------------- */

/** Overall length (top of the feed lips to the base pad) by capacity. */
export const MAG_LEN: Record<number, number> = {
  10: 110,
  21: 150,
  27: 190,
  31: 206,
  33: 228,
};

function cartridge(x0: number, y: number, z: number): THREE.BufferGeometry[] {
  return [
    latheX(
      [
        [x0, 0],
        [x0, 4.9],
        [x0 + 0.9, 4.9],
        [x0 + 1.3, 4.3],
        [x0 + 2.2, 4.4],
        [x0 + 19, 4.8],
        [x0 + 19, 0],
      ],
      y,
      z,
      16
    ),
    latheX(
      [
        [x0 + 18.8, 0],
        [x0 + 18.8, 4.5],
        [x0 + 23.5, 4.2],
        [x0 + 27.5, 2.8],
        [x0 + 29.4, 0.6],
        [x0 + 29.6, 0],
      ],
      y,
      z,
      16
    ),
  ];
}

export type MagStyle = "glock" | "stick" | "drum";

/** Stick magazines of the other common 9 mm carbine pattern, by capacity. */
const STICK_LEN: Record<number, number> = { 20: 142, 30: 196 };
/** Drum: how far its neck runs down before the drum body, and the drum radius. */
const DRUM = { NECK: 96, R: 56 };

/** Distance from the top of the magazine to its lowest point. */
export function magLength(style: MagStyle, rounds: number): number {
  if (style === "drum") return DRUM.NECK + 2 * DRUM.R - 4;
  if (style === "stick") return STICK_LEN[rounds] ?? STICK_LEN[30];
  return MAG_LEN[rounds] ?? MAG_LEN[33];
}

export function magazine(
  rounds: number,
  clear: boolean,
  style: MagStyle = "glock"
): PartGeo {
  if (style === "stick") return stickMagazine(rounds);
  if (style === "drum") return drumMagazine();
  const L = MAG_LEN[rounds] ?? MAG_LEN[33];
  const F = PCC.MAG_FRONT;
  const B = PCC.MAG_REAR;
  const T = PCC.MAG_TOP;
  const bottom = T - L + 9;
  const k = new Kit();
  const bodyMat: MatKey = clear ? "glass" : "furniture";
  // side profile: front face, then lips stepping down at the back
  const side = poly(
    [
      [F, T - 8],
      [F - 2, T - 2],
      [B + 12, T],
      [B + 3, T - 2],
      [B, T - 8],
      [B, bottom],
      [F, bottom],
    ],
    1.2
  );
  k.add(bodyMat, extrudeXY(side, -10.8, 10.8, 1.6, 2));
  // base pad, wider than the body
  k.add(
    "furniture",
    extrudeXY(
      poly(
        [
          [F + 2.5, bottom + 1],
          [F + 3.5, bottom - 6],
          [F, bottom - 9],
          [B - 1.5, bottom - 9],
          [B - 2, bottom + 1],
        ],
        2
      ),
      -12.4,
      12.4,
      1.6,
      2
    )
  );
  if (!clear) {
    // round-count witness holes down the back face
    for (let y = T - 30; y > bottom + 12; y -= 18) {
      k.add("black", cylX(1.7, B - 0.4, B + 0.6, y, 0, 10));
    }
    // moulded grip ribs near the base
    for (let y = bottom + 6; y < bottom + 22; y += 5) {
      k.add("furniture", box(F - 2, F + 0.5, y, y + 2, -9, 9));
    }
  }
  // feed lips curled in over the top round
  for (const z of [1, -1]) {
    k.add(bodyMat, rbox(B + 4, F - 4, T - 4, T - 0.6, z * 8.2, z * 10.9, 0.8));
  }
  // the top round under the feed lips
  k.add("brass", cartridge(B + 2, T - 4.5, 0)[0]);
  k.add("copper", cartridge(B + 2, T - 4.5, 0)[1]);
  if (clear) {
    // the rest of the double stack, visible through the clear body
    const n = Math.min(rounds - 1, Math.floor((L - 30) / 5.6));
    for (let i = 1; i <= n; i++) {
      const [c, bullet] = cartridge(
        B + 2,
        T - 4.5 - i * 5.6,
        i % 2 ? 4.4 : -4.4
      );
      k.add("brass", c);
      k.add("copper", bullet);
    }
    // follower and spring under the stack
    const fy = T - 4.5 - (n + 1) * 5.6;
    k.add("polymer", box(B + 1.5, F - 1.5, fy - 2, fy + 2, -9.6, 9.6));
  }
  return k.build();
}

/** Magazine top: feed lips and the top round, common to every pattern. */
function magTop(k: Kit, mat: MatKey, depth: number) {
  const F = PCC.MAG_FRONT;
  const B = PCC.MAG_REAR;
  const T = PCC.MAG_TOP;
  k.add(
    mat,
    extrudeXY(
      poly(
        [
          [F, T - depth],
          [F, T - 8],
          [F - 2, T - 2],
          [B + 12, T],
          [B + 3, T - 2],
          [B, T - 8],
          [B, T - depth],
        ],
        1.2
      ),
      -10.8,
      10.8,
      1.6,
      2
    )
  );
  const [c, bullet] = cartridge(B + 2, T - 4.5, 0);
  k.add("brass", c);
  k.add("copper", bullet);
}

/** Straight stick of the non-Glock pattern: ribbed sides and a flush square floorplate. */
function stickMagazine(rounds: number): PartGeo {
  const L = STICK_LEN[rounds] ?? STICK_LEN[30];
  const F = PCC.MAG_FRONT;
  const B = PCC.MAG_REAR;
  const T = PCC.MAG_TOP;
  const bottom = T - L + 6;
  const k = new Kit();
  magTop(k, "furniture", L - 6);
  // three raised ribs down each side for grip and stiffness
  for (const z of [10.6, -11.6]) {
    for (const x of [-44, -34, -24]) {
      k.add(
        "furniture",
        rbox(x - 1.6, x + 1.6, bottom + 8, T - 30, z, z + 1, 0.4)
      );
    }
  }
  // spine along the front edge
  k.add("furniture", rbox(F - 1.5, F + 1.5, bottom + 4, T - 12, -6, 6, 1));
  // flush floorplate with a pull notch
  k.add(
    "furniture",
    rbox(B - 1.5, F + 2, bottom - 6, bottom + 1, -12, 12, 1.4),
    box(F + 1.5, F + 3.5, bottom - 5, bottom - 1, -5, 5)
  );
  return k.build();
}

/** Drum: a short neck that fits the well, feeding from a round drum below it. */
function drumMagazine(): PartGeo {
  const T = PCC.MAG_TOP;
  const cx = -34;
  const cy = T - DRUM.NECK - DRUM.R + 8;
  const R = DRUM.R;
  const k = new Kit();
  magTop(k, "furniture", DRUM.NECK);
  k.add(
    "furniture",
    cylZ(R, -20, 20, cx, cy, 48),
    cylZ(R - 4, -25, -20, cx, cy, 48, R),
    cylZ(R, 20, 25, cx, cy, 48, R - 4),
    // hub and winding knob on the right-hand cover
    cylZ(17, 25, 28, cx, cy, 32),
    // seam band where the two shells meet
    cylZ(R + 0.6, -1.4, 1.4, cx, cy, 48),
    // folding winding key on its pivot
    cylZ(6.5, 28, 31.5, cx, cy, 20),
    rbox(cx - 3.5, cx + 3.5, cy - 2, cy + 24, 30, 33, 1.5),
    rbox(cx - 6, cx + 6, cy + 18, cy + 26, 30.5, 34, 2.5)
  );
  // knurled grip round the hub
  for (let a = 0; a < 360; a += 20) {
    k.add("furniture", tr(rotZ(box(16.4, 18, -1, 1, 25, 28), a), cx, cy, 0));
  }
  // radial stiffening ribs on both covers
  for (let a = 0; a < 360; a += 45) {
    for (const z of [25, -27]) {
      const rib = rbox(20, R - 9, -1.6, 1.6, z, z + 2, 0.5);
      k.add("furniture", tr(rotZ(rib, a), cx, cy, 0));
    }
  }
  return k.build();
}

/* ------------------------------------------------------------------ */
/* muzzle devices: local x = 0 at the barrel shoulder                   */
/* ------------------------------------------------------------------ */

export type MuzzleStyle =
  | "prong"
  | "comp"
  | "suppressor"
  | "lug"
  | "can9k"
  | "canObs"
  | "can36";

const L_LUG = 30;

export const MUZZLE_LEN: Record<MuzzleStyle, number> = {
  prong: 52,
  comp: 44,
  suppressor: 186,
  lug: 30,
  can9k: 120,
  canObs: 198,
  can36: 184,
};

/** Outer radius of each device, for marker placement. */
export const MUZZLE_R: Record<MuzzleStyle, number> = {
  prong: 10.2,
  comp: 11,
  suppressor: 18.6,
  lug: 11.4,
  can9k: 18.8,
  canObs: 19.2,
  can36: 18.6,
};

/** Grip-ring band for a can profile, from x0 for `n` rings. */
function rings(pts: Pt[], x0: number, n: number, r: number) {
  for (let i = 0; i < n; i++) {
    const x = x0 + i * 3.6;
    pts.push([x, r], [x + 0.7, r - 0.8], [x + 1.9, r - 0.8], [x + 2.6, r]);
  }
}

function can(style: "can9k" | "canObs" | "can36"): PartGeo {
  const L = MUZZLE_LEN[style];
  const r = MUZZLE_R[style];
  const k = new Kit();
  const pts: Pt[] = [[0, 3.6]];
  if (style === "can36") {
    // slim booster housing ahead of the thread mount, then the full tube
    pts.push([0, 11.5], [34, 11.5], [40, r]);
    rings(pts, 44, 3, r);
  } else {
    pts.push([0, 12], [6, 12], [9, r]);
    rings(pts, 12, style === "can9k" ? 7 : 4, r);
  }
  if (style === "can9k") {
    // knurled front cap as well
    rings(pts, L - 30, 6, r);
    pts.push([L - 4, r], [L, r - 2]);
  } else {
    // parting line where the front cap screws on
    pts.push(
      [L - 26, r],
      [L - 25.4, r - 0.7],
      [L - 24.6, r - 0.7],
      [L - 24, r]
    );
    pts.push([L - 6, r], [L, r - 3]);
  }
  // front face dished in to a small exit bore
  pts.push([L, 9], [L - 3, 5.4], [L - 4, 3.6], [0, 3.6]);
  k.add("black", latheX(pts, 0, 0, 44));
  if (style === "canObs") {
    // hex flats on the front cap and shallow flutes along the tube
    k.add("black", prismX(r + 0.6, L - 22, L - 6, 6));
    for (let i = 0; i < 12; i++) {
      k.add(
        "black",
        rotX(rbox(40, L - 34, r - 1, r + 0.6, -1.6, 1.6, 0.6), i * 30 + 15)
      );
    }
  }
  return k.build();
}

export function muzzleDevice(style: MuzzleStyle): PartGeo {
  if (style === "can9k" || style === "canObs" || style === "can36")
    return can(style);
  const k = new Kit();
  if (style === "lug") {
    // HK-pattern three-lug adapter: a short collar with three bayonet lugs
    k.add(
      "steel",
      latheX([
        [0, 3.4],
        [0, 10.2],
        [1, 11],
        [12, 11],
        [12, 9],
        [L_LUG, 9],
        [L_LUG, 6],
        [0, 3.4],
      ])
    );
    for (const a of [0, 120, 240])
      k.add("steel", rotX(box(16, 26, 8, 11.4, -4, 4), a));
    k.add("steelBright", prismX(11.6, 2, 8, 6));
    return k.build();
  }
  if (style === "prong") {
    let body = latheX([
      [0, 3.4],
      [0, 9.6],
      [1.4, 10.2],
      [18, 10.2],
      [52, 9.2],
      [52, 7.2],
      // crowned bore
      [50.8, 6],
      [15, 6],
      [15, 3.4],
      [0, 3.4],
    ]);
    body = cut(
      body,
      merge([0, 120, 240].map((a) => rotX(box(20, 60, 4.4, 13, -2.3, 2.3), a)))
    );
    k.add("steel", body, prismX(10.8, 2, 9, 6));
  } else if (style === "comp") {
    let body = latheX([
      [0, 3.4],
      [0, 10],
      [1.4, 11],
      [42, 11],
      [44, 9.6],
      [44, 6.6],
      // crowned exit bore
      [42.6, 5.4],
      [0, 3.4],
    ]);
    body = cut(
      body,
      merge([
        // three top ports, widening towards the front
        rbox(14, 20, 3, 16, -3.5, 3.5, 1.4),
        rbox(24, 30, 3, 16, -4.5, 4.5, 1.4),
        rbox(34, 40, 3, 16, -5.5, 5.5, 1.4),
        // side vents
        rbox(26, 38, -2.5, 2.5, -14, 14, 1.2),
      ])
    );
    // wrench flats behind the ports
    k.add("steel", body, prismX(11.8, 2, 10, 6));
  } else {
    const L = MUZZLE_LEN.suppressor;
    const pts: Pt[] = [
      [0, 3.6],
      [0, 12],
      [7, 12],
      [10, 18.6],
    ];
    for (let x = 13; x < 32; x += 3.6) {
      pts.push([x, 18.6], [x + 0.7, 17.8], [x + 1.9, 17.8], [x + 2.6, 18.6]);
    }
    pts.push(
      // front cap: parting line, chamfer and a dished face
      [L - 22, 18.6],
      [L - 21.4, 17.9],
      [L - 20.6, 17.9],
      [L - 20, 18.6],
      [L - 5, 18.6],
      [L, 16],
      [L, 9],
      [L - 3, 5.4],
      [L - 4, 3.6],
      [0, 3.6]
    );
    k.add("black", latheX(pts, 0, 0, 44));
  }
  return k.build();
}

/** Top rail on its riser, level with the receiver rail, for any handguard. */
function topRail(x0: number, x1: number, mat: MatKey = "handguard") {
  return new Kit().add(
    mat,
    box(x0, x1, PCC.MLOK_FACE - 1, 25.6, -7.8, 7.8),
    rail(x0, x1, PCC.RAIL_TOP, PCC.RAIL_PHASE, 11)
  );
}

/** Polymer handguard: rounded square tube with vent windows, rail on top. */
export function handguardPolymer(lengthMm: number): PartGeo {
  const x0 = PCC.REC_FRONT + 0.5; // hairline gap at the receiver face
  const x1 = x0 + lengthMm;
  const R = PCC.MLOK_FACE;
  const outer = rect(-R, R, -R, R + 1, 6);
  const inner = rect(-R + 2.6, R - 2.6, -R + 2.6, R - 1.5, 4);
  let tube = extrudeZY(withHoles(outer, inner), x0 + 12, x1 - 8, 0.8, 2);
  const vents: THREE.BufferGeometry[] = [];
  for (let cx = x0 + 34; cx + 12 < x1 - 10; cx += 26) {
    vents.push(rbox(cx - 8, cx + 8, 3, 11, -R - 2, R + 2, 3.2, 2));
    vents.push(rbox(cx - 8, cx + 8, -R - 3, -R + 4, -4.5, 4.5, 3.2, 2));
  }
  if (vents.length) tube = cut(tube, merge(vents));
  const band = withHoles(
    rect(-R - 0.9, R + 0.9, -R - 0.9, R + 1.9, 6.5),
    rect(-R + 2.6, R - 2.6, -R + 2.6, R - 1.5, 4)
  );
  const k = new Kit().add(
    "furniture",
    tube,
    extrudeZY(band, x0, x0 + 12, 0.8, 2),
    extrudeZY(band, x1 - 8, x1, 0.8, 2)
  );
  k.absorb(topRail(x0, x1, "black"));
  k.add(
    "steel",
    cylZ(2.4, -R - 1.4, R + 1.4, x0 + 6, -8, 10),
    cylZ(2.4, -R - 1.4, R + 1.4, x0 + 6, 8, 10)
  );
  return k.build();
}

/** Nose cap for the shortest barrels: a clamp collar carrying a rail stub. */
export function handguardCap(lengthMm: number): PartGeo {
  const x0 = PCC.REC_FRONT + 0.5; // hairline gap at the receiver face
  const x1 = x0 + lengthMm;
  const R = PCC.MLOK_FACE;
  const ring = withHoles(poly(ngon(R + 1.2, 8)), poly(ngon(R - 2.6, 8)));
  const k = new Kit().add(
    "handguard",
    extrudeZY(ring, x0, x1, 0.9, 2),
    rbox(x0 + 3, x1 - 3, -24.5, -16.5, -6.5, 6.5, 1.6)
  );
  k.absorb(topRail(x0, x1));
  k.add("steel", cylZ(2.4, -8, 8, (x0 + x1) / 2, -20.5, 10));
  return k.build();
}

/**
 * Slim round handguard in the roller-delayed idiom: a round lower tube with the
 * cocking-tube housing running above the barrel, and the rail on top of that.
 */
export function handguardSlim(lengthMm: number): PartGeo {
  const x0 = PCC.REC_FRONT + 0.5; // hairline gap at the receiver face
  const x1 = x0 + lengthMm;
  const R = PCC.MLOK_FACE;
  const k = new Kit().add(
    "handguard",
    tubeX(R, R - 2.2, x0 + 12, x1 - 5, 0, 0, 40),
    tubeX(R + 1.4, 14.2, x0, x0 + 12, 0, 0, 40),
    tubeX(R + 0.8, 7, x1 - 5, x1, 0, 0, 40),
    // cocking tube housing and the web that joins it to the lower tube
    cylX(8.6, x0, x1 + 4, 21, 0, 24),
    box(x0 + 4, x1 - 2, 9, 21, -6.5, 6.5)
  );
  // finger grooves round the lower tube
  for (let cx = x0 + 26; cx + 10 < x1 - 8; cx += 13) {
    k.add("handguard", tubeX(R + 0.7, R - 1, cx, cx + 4.5, 0, 0, 40));
  }
  k.absorb(topRail(x0, x1));
  // slot the cocking lever runs in, on the left of the tube
  k.add("black", box(x0 + 18, x1 - 20, 18.5, 23.5, -9.2, -7.6));
  // cocking tube end caps: a chamfered front plug and a rear collar
  k.add(
    "black",
    latheX(
      [
        [x1 + 2, 0],
        [x1 + 2, 9.4],
        [x1 + 9, 9.4],
        [x1 + 11, 7.6],
        [x1 + 11, 0],
      ],
      21,
      0,
      28
    ),
    tubeX(9.6, 8, x0, x0 + 8, 21, 0, 28)
  );
  for (let i = 0; i < 16; i++) {
    const g = rotX(box(x1 + 3, x1 + 8.5, 9.2, 9.9, -0.7, 0.7), i * 22.5);
    k.add("black", tr(g, 0, 21, 0));
  }
  k.add("steel", cylX(2.4, x1 + 11, x1 + 12, 21, 0, 12));
  return k.build();
}

/* ------------------------------------------------------------------ */
/* sling                                                               */
/* ------------------------------------------------------------------ */

export type SlingStyle = "padded" | "thin" | "single";

/** How far a two-point sling bows out from the gun mid-length. */
const BOW = 18;

/** QD socket on the left of the receiver that every sling clips into. */
export const SLING_REAR: [number, number, number] = [-200, 8, -18.2];

/**
 * Flat strap following points in the XY plane. Its depth bows out from `z` by
 * up to `bow` mm mid-length, so the sling clears whatever hangs below the gun.
 */
function strap(pts: Pt[], width: number, z: number, thick = 2, bow = 0) {
  const geos: THREE.BufferGeometry[] = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const [ax, ay] = pts[i];
    const [bx, by] = pts[i + 1];
    const l = Math.hypot(bx - ax, by - ay);
    const zz = z - bow * Math.sin((Math.PI * (i + 0.5)) / (pts.length - 1));
    const g = box(
      -l / 2 - 0.6,
      l / 2 + 0.6,
      -width / 2,
      width / 2,
      zz - thick / 2,
      zz + thick / 2
    );
    rotZ(g, (Math.atan2(by - ay, bx - ax) * 180) / Math.PI);
    geos.push(tr(g, (ax + bx) / 2, (ay + by) / 2, 0));
  }
  return merge(geos);
}

function swivel(x: number, y: number, z: number) {
  return [
    cylZ(4.6, z - 1.5, z + 1.5, x, y, 16),
    norm(new T3.TorusGeometry(5.5, 1.3, 6, 16).translate(x, y - 8, z)),
  ];
}

/** A sling hanging on the left side, from the receiver socket to `frontX`. */
export function sling(style: SlingStyle, frontX: number): PartGeo {
  const [rx, ry, rz] = SLING_REAR;
  const z = rz - 5;
  const k = new Kit();
  if (style === "single") {
    // short tail from the socket, then the body loop hanging free
    const pts: Pt[] = [];
    const cx = rx - 8;
    const cy = ry - 118;
    for (let i = 0; i <= 40; i++) {
      const a = Math.PI / 2 + (i / 40) * Math.PI * 2;
      pts.push([
        cx + Math.cos(a) * 48 + 8 * Math.sin(a / 2),
        cy + Math.sin(a) * 112,
      ]);
    }
    k.add("polymer", strap(pts, 25, z));
    k.add(
      "rubber",
      strap(
        [
          [rx, ry - 14],
          [rx - 2, ry - 46],
        ],
        14,
        z,
        5
      )
    );
    k.add("steel", swivel(rx, ry - 6, z));
    return k.build();
  }
  const fx = frontX;
  const fy = -6;
  const sag = style === "padded" ? 120 : 132;
  const pts: Pt[] = [];
  const n = 36;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    pts.push([
      rx + (fx - rx) * t,
      ry - 12 + (fy - 12 - ry + 12) * t - 4 * sag * t * (1 - t),
    ]);
  }
  const width = style === "padded" ? 28 : 25;
  k.add("polymer", strap(pts, width, z, 2, BOW));
  if (style === "padded") {
    k.add(
      "furniture",
      strap(pts.slice(10, 27), 34, z - 1.5 - BOW * 0.85, 5, BOW * 0.15)
    );
  }
  // quick-adjust pull tab near the rear
  k.add("steel", strap(pts.slice(4, 6), width + 3, z - 1.4 - BOW * 0.42, 3));
  k.add("steel", swivel(rx, ry - 2, z), swivel(fx, fy - 4, z));
  return k.build();
}

/* ------------------------------------------------------------------ */
/* accessory rail                                                      */
/* ------------------------------------------------------------------ */

/** Height of the M-LOK rail section's top surface above its mounting face. */
export const MLOK_RAIL_H = 7.2;

/** Short Picatinny section that bolts into M-LOK slots. Local frame: mounting face at y = 0. */
export function mlokRail(slots: number): PartGeo {
  const len = slots * 10 + 2;
  return new Kit()
    .add("black", rail(-len / 2, len / 2, MLOK_RAIL_H, 0, MLOK_RAIL_H))
    .add(
      "steel",
      cylY(2.4, 3.6, 4.2, -len / 2 + 6, 0, 8),
      cylY(2.4, 3.6, 4.2, len / 2 - 6, 0, 8)
    )
    .build();
}
