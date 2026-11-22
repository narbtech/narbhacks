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
  slot,
  tubeX,
  withHoles,
} from "./kit";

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

/* ------------------------------------------------------------------ */
/* upper receiver                                                      */
/* ------------------------------------------------------------------ */

/** Outer cross-section of the upper, drawn as [z, y]. */
const UPPER_OUTLINE: (Pt | [number, number, number])[] = [
  [-14, -16, 0],
  [14, -16, 0],
  [14.5, -6, 0],
  [14.5, 21, 3.5],
  [8.4, 26, 0],
  [-8.4, 26, 0],
  [-14.5, 21, 3.5],
  [-14.5, -6, 0],
];

export function upperReceiver(): PartGeo {
  const R0 = PCC.REC_REAR;
  const F = PCC.REC_FRONT;
  // The rear section is a U open at the bottom so the hammer can reach the
  // bolt; the front section closes round the chamber and the handle channel.
  const rearU = poly([
    [-14, -16],
    [-11, -16],
    [-11, 18.5],
    [11, 18.5],
    [11, -16],
    [14, -16],
    [14.5, -6],
    [14.5, 21, 3.5],
    [8.4, 26],
    [-8.4, 26],
    [-14.5, 21, 3.5],
    [-14.5, -6],
  ]);
  const rear = extrudeZY(rearU, R0 + 6, 0, 0.6);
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
      box(-104, -56, -9, 13, 6, 20), // ejection port
      // charging handle slots, both sides so the handle can be swapped over
      box(-44, 52, 12.2, 17.8, -20, -10),
      box(-44, 52, 12.2, 17.8, 10, 20),
    ])
  );

  const k = new Kit().add(
    "receiver",
    body,
    picatinny(R0, F, PCC.RAIL_TOP, { phase: PCC.RAIL_PHASE, neck: 11 }),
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
    box(-48, 56, 18.4, 20.2, -15.2, -14.2),
    box(-48, 56, 9.6, 11.4, -15.2, -14.2),
    box(-48, 56, 18.4, 20.2, 14.2, 15.2),
    box(-48, 56, 9.6, 11.4, 14.2, 15.2),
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
    [sh, 8.4],
    [sh, 6.3],
    [mx - 0.6, 6.3],
    [mx, 5.6],
    [mx, 4.6],
    [0, 4.6],
  ];
  const k = new Kit().add("steel", latheX(pts, 0, 0, 40));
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
    [0, 15],
    [6, 15],
    [9, 19.5],
  ];
  // grip rings at the back, like the wrench flats of a real can
  for (let x = 12; x < 36; x += 4) {
    pts.push([x, 19.5], [x + 0.8, 18.6], [x + 2.2, 18.6], [x + 3, 19.5]);
  }
  pts.push([L - 4, 19.5], [L, 17], [L, 7.5], [L - 3, 7.5], [L - 3, 9], [0, 9]);
  const k = new Kit().add("black", latheX(pts, 0, 0, 44));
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
  const x0 = PCC.REC_FRONT;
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
    picatinny(x0, x1, PCC.RAIL_TOP, { phase: PCC.RAIL_PHASE, neck: 11 })
  );
  k.add(
    "steel",
    cylZ(2.4, -8, 8, x0 + 8, -20.5, 10),
    cylZ(2.4, -8, 8, x0 + 18, -20.5, 10)
  );
  return k.build();
}

/* charging handle ---------------------------------------------------- */

export function chargingHandle(extended: boolean): PartGeo {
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
  } else {
    knob(-1, 28, 6.4);
  }
  return k.build();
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
          [-13, -14],
          [13, -14],
          [13.5, 22, 3],
          [8, 26],
          [-8, 26],
          [-13.5, 22, 3],
        ],
        1
      ),
      H + 6,
      R0,
      0.8,
      2
    ),
    // knuckles on the right side: the stock swings forward along that side
    cylY(5.2, -14, -2, H + 6, 12.5, 18),
    cylY(5.2, 10, 24, H + 6, 12.5, 18)
  );
  k.add("steel", cylY(2.6, -15, 25, H + 6, 12.5, 12));
  // push-button latch on the left
  k.add("steel", cylZ(4.2, -15, -12.6, H + 10, 6, 16));
  return k.build();
}

/* stocks ------------------------------------------------------------- */

export type StockStyle = "folder" | "twinrod" | "fixed";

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
    k.add("furniture", extrudeXY(withHoles(outline, window), -8, 8, 2, 2));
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
        3,
        2
      )
    );
    // release lever under the front block
    k.add("steel", rbox(H - 16, H - 2, -19, -13, -5, 5, 1.5));
    k.add("rubber", rbox(-428, -419, -94, 30, -16, 16, 3, 3));
  } else {
    const body = poly(
      [
        [H + 6, 26, 0],
        [-412, 22, 5],
        [-420, 15, 3],
        [-420, -86, 4],
        [-410, -96, 4],
        [-380, -96, 6],
        [-310, -46, 12],
        [-258, -24, 10],
        [H + 6, -14, 0],
      ],
      4
    );
    k.add(
      "furniture",
      extrudeXY(
        withHoles(
          body,
          poly(
            [
              [-352, -38],
              [-396, -38],
              [-396, -78],
              [-372, -78],
            ],
            5
          )
        ),
        -17,
        17,
        5,
        3
      ),
      // raised cheek comb
      extrudeXY(
        poly(
          [
            [-262, 22],
            [-272, 31],
            [-396, 30],
            [-404, 22],
          ],
          4
        ),
        -14,
        14,
        4,
        3
      )
    );
    k.add("black", rbox(H - 8, H + 6, -14, 26, -12, 12, 2));
    k.add("rubber", rbox(-430, -419, -96, 24, -17, 17, 4, 3));
    k.add("steel", cylZ(5.2, -17.5, 17.5, -404, -66, 16));
  }
  return k.build();
}

/* ------------------------------------------------------------------ */
/* lower receiver group                                                */
/* ------------------------------------------------------------------ */

export function lowerReceiver(): PartGeo {
  const outline = poly(
    [
      [8, -16, 0],
      [-206, -16, 0],
      [-208, -36, 4],
      [-176, -44, 8],
      [-200, -134, 8],
      [-194, -146, 6],
      [-156, -146, 8],
      [-132, -62, 6],
      [-124, -76, 3],
      [-70, -76, 3],
      [-62, -80, 2],
      [-62, -92, 0],
      [-4, -92, 0],
      [-4, -78, 2],
      [2, -34, 4],
      [8, -24, 0],
    ],
    2
  );
  const guardHole = poly(
    [
      [-120, -50],
      [-66, -50],
      [-66, -67],
      [-118, -67],
      [-124, -60],
    ],
    5
  );
  const body = extrudeXY(withHoles(outline, guardHole), -12.5, 12.5, 2, 2);
  // magazine well sleeve, wider than the rest so the magazine fits inside
  const sleeve = extrudeXY(
    poly(
      [
        [-61, -18],
        [-5, -18],
        [-3, -91],
        [-63, -91],
      ],
      2
    ),
    -15.5,
    15.5,
    1.2,
    1
  );
  // the sleeve wraps the body there, so each is cut on its own rather than fused
  const well = box(-51, -17, -110, -10, -11.6, 11.6);
  const sleeveCut = cut(sleeve, well);
  let solid = cut(
    body,
    merge([
      well.clone(), // magazine well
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
  // a flared mouth on the magazine well for fast reloads
  const flare = cut(
    extrudeXY(rect(-65, -1, -100, -91, 2), -17.5, 17.5, 2, 2),
    box(-52, -16, -110, -80, -12.4, 12.4)
  );
  const k = new Kit().add("furniture", solid, sleeveCut, flare);
  // moulded stipple panels on the grip, following its rake
  for (const z of [12.6, -13.3]) {
    for (let i = 0; i < 6; i++) {
      const y = -66 - i * 12;
      const back = -176 + ((y + 44) * 24) / 90;
      const front = -132 + ((y + 62) * 24) / 84;
      const x = (back + front) / 2;
      k.add("furniture", rbox(x - 13, x + 13, y - 3, y + 3, z, z + 0.7, 0.3));
    }
  }
  return k.build();
}

export function trigger(): PartGeo {
  const blade: Pt[] = [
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
    .add("steel", extrudeXY(poly(blade, 1.4), -3.2, 3.2, 1))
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
    cylZ(4.4, -15.4, 13.6, -64, -38, 18)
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

export function magazine(rounds: number, clear: boolean): PartGeo {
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

/* ------------------------------------------------------------------ */
/* muzzle devices: local x = 0 at the barrel shoulder                   */
/* ------------------------------------------------------------------ */

export type MuzzleStyle = "prong" | "comp" | "suppressor";

export const MUZZLE_LEN: Record<MuzzleStyle, number> = {
  prong: 52,
  comp: 44,
  suppressor: 186,
};

export function muzzleDevice(style: MuzzleStyle): PartGeo {
  const k = new Kit();
  if (style === "prong") {
    let body = latheX([
      [0, 3.4],
      [0, 9.6],
      [1.4, 10.2],
      [18, 10.2],
      [52, 9.2],
      [52, 6],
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
      [44, 5.4],
      [0, 3.4],
    ]);
    body = cut(
      body,
      merge([
        // three top ports, widening towards the front
        box(14, 20, 2, 14, -3.5, 3.5),
        box(24, 30, 2, 14, -4.5, 4.5),
        box(34, 40, 2, 14, -5.5, 5.5),
        // side vents
        box(26, 38, -2.5, 2.5, -14, 14),
      ])
    );
    k.add("steel", body);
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
      [L - 5, 18.6],
      [L, 16],
      [L, 5.4],
      [L - 4, 5.4],
      [L - 4, 3.6],
      [0, 3.6]
    );
    k.add("black", latheX(pts, 0, 0, 44));
  }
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
    .add(
      "black",
      picatinny(-len / 2, len / 2, MLOK_RAIL_H, { phase: 0, neck: MLOK_RAIL_H })
    )
    .add(
      "steel",
      cylY(2.4, 3.6, 4.2, -len / 2 + 6, 0, 8),
      cylY(2.4, 3.6, 4.2, len / 2 - 6, 0, 8)
    )
    .build();
}
