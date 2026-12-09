/**
 * Bullpup rifle part geometry: an original 5.56 gas-piston bullpup in the
 * Tavor / AUG / Hellion idiom. A polymer body wraps the action, the magazine
 * well and the fire control pack sit behind the pistol grip, the ejection port
 * is beside the shooter's cheek, a long trigger bar reaches back from the
 * trigger to the hammer pack, and the charging handle rides forward on the
 * left above the grip.
 *
 * Datum: x = 0 is the breech face (rear face of the barrel, where the bolt
 * face closes), the bore is y = 0 / z = 0, +X to the muzzle, +Z to the
 * shooter's right. The top of the Picatinny rail is y = BP.RAIL_TOP. The
 * body runs from BP.BODY_REAR (the rear hatch and butt pad go on behind it)
 * to BP.BODY_FRONT, where the forend starts. Stand-in proportions, not CAD.
 */
import type * as THREE from "three";
import {
  box,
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
  rbox,
  rect,
  rotX,
  rotZ,
  slot,
  THREE as T3,
  tr,
  tubeX,
  withHoles,
} from "./kit";
import { realBody, realGrip } from "./real/bullpup";
import { realOr } from "./real/core";

export const BP = {
  /** top of the Picatinny rail above the bore (body and forend alike) */
  RAIL_TOP: 35,
  /** rail slots are centred on x = RAIL_PHASE + n * 10 */
  RAIL_PHASE: -5,
  /** flat top of the polymer body; the rail sits on it */
  BODY_TOP: 24,
  /** rear face of the body, where the hatch closes */
  BODY_REAR: -216,
  /** rear face of the hatch, where the butt pad seats */
  HATCH_REAR: -228,
  /** front face of the body / rear of the forend */
  BODY_FRONT: 170,
  /** rear end of the top rail, ahead of the cheek rest */
  RAIL_REAR: -130,
  /** half widths of the action section and the grip section */
  HALF_REAR: 28,
  HALF_FRONT: 24,
  /** magazine centreline and the top of its body */
  MAG_X: -30,
  MAG_TOP: -22,
  /** gas port and gas block centre */
  GAS_X: 250,
  /** charging handle at rest, all the way forward in its slot */
  CH_X: 150,
  CH_Y: 13.5,
  /** trigger blade */
  TRIGGER_X: 124,
  /** side rails of the standard forend: top surface distance from the bore */
  FE_SIDE_TOP: 32,
  /** M-LOK forend tube apothem: the faces at 3, 6 and 9 o'clock */
  MLOK_FACE: 22,
  /** bottom of the body ahead of the magazine, where the grip hangs */
  GRIP_TOP: -32,
};

const IN = 25.4;
/** x of the muzzle crown for a barrel length in inches. */
export const muzzleX = (lengthIn: number) => lengthIn * IN;
/** x of the shoulder the muzzle device tightens against. */
export const muzzleShoulderX = (lengthIn: number) => muzzleX(lengthIn) - 16;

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

/** Torus lying in the XY plane (sling loops). */
function ring(r: number, tube: number, x: number, y: number, z: number) {
  const g = norm(new T3.TorusGeometry(r, tube, 8, 22));
  g.translate(x, y, z);
  return g;
}

/* ------------------------------------------------------------------ */
/* body                                                                */
/* ------------------------------------------------------------------ */

export function body(): PartGeo {
  const real = realOr("bullpup body", realBody);
  if (real) return real;
  const { BODY_TOP: TOP, BODY_REAR: R, HALF_REAR: HR, HALF_FRONT: HF } = BP;
  // Each section is two bevelled side walls plus a square-edged core that
  // reaches into the walls past their inner bevels. The magazine well is a
  // notch in the core profile and the openings are holes in it; only the
  // thin walls need a boolean for the openings (a deep bevel would close a
  // profile hole up), which keeps the cuts small.
  const port = () => rect(-82, -6, -7, 16, 2);
  const sling = () => slot(-166, -73, 24, 7);
  const rearPts: (Pt | [number, number, number])[] = [
    [R, TOP, 0],
    [44, TOP, 6],
    [14, -40, 4],
    [10, -66, 3],
    [-70, -68, 3],
    [-82, -72, 8],
    [-150, -84, 14],
    [R, -92, 0],
  ];
  const WALL = 12.8; // inner face of the walls = half width of the magazine well
  const openings = (...shapes: THREE.Shape[]) =>
    merge(shapes.map((sh) => extrudeXY(sh, -HR - 10, HR + 10)));
  const rear = [
    cut(extrudeXY(poly(rearPts, 4), WALL, HR, 7, 3), openings(port(), sling())),
    cut(
      extrudeXY(poly(rearPts, 4), -HR, -WALL, 7, 3),
      openings(port(), sling())
    ),
    extrudeXY(
      withHoles(
        poly(
          [
            [R, TOP, 0],
            [44, TOP, 6],
            [14, -40, 4],
            [10, -66, 3],
            [4, -66.2, 0],
            [4, -16, 0],
            [-64, -16, 0],
            [-64, -67.6, 0],
            [-70, -68, 3],
            [-82, -72, 8],
            [-150, -84, 14],
            [R, -92, 0],
          ],
          4
        ),
        port(),
        sling()
      ),
      -HR + 7.2,
      HR - 7.2
    ),
  ];
  // narrower grip section ahead of the magazine, with the charging handle
  // slot through both walls so the handle can be swapped or doubled up
  const frontOutline = () =>
    poly(
      [
        [-10, TOP, 0],
        [166, TOP, 4],
        [172, 14, 4],
        [172, -30, 4],
        [164, -34, 2],
        [60, -36, 0],
        [-10, -40, 0],
      ],
      3
    );
  const chSlot = () => rect(52, 166, 8, 19, 1.5);
  const front = [
    cut(extrudeXY(frontOutline(), 12, HF, 6, 3), openings(chSlot())),
    cut(extrudeXY(frontOutline(), -HF, -12, 6, 3), openings(chSlot())),
    extrudeXY(withHoles(frontOutline(), chSlot()), -HF + 6.2, HF - 6.2),
  ];

  const k = new Kit().add("furniture", rear, front);
  for (const s of [1, -1]) {
    /** z of a feature standing `out` mm proud of a face at half width `h`. */
    const zs = (h: number, a: number, b: number): [number, number] =>
      s > 0 ? [h + a, h + b] : [-h - b, -h - a];
    // parting line where the upper and lower shells meet: the lower shell
    // stands a fraction proud, which throws a hairline shadow
    {
      const [z0, z1] = zs(HR, -1, 0.5);
      k.add("furniture", rbox(R + 4, 26, -12, -9.6, z0, z1, 0.4));
      const [f0, f1] = zs(HF, -1, 0.5);
      k.add("furniture", rbox(20, 166, -12, -9.6, f0, f1, 0.4));
    }
    // panel low on the butt: a raised frame with reinforcing ribs across it
    // reads as a recessed moulding without a boolean through the shell
    {
      const [z0, z1] = zs(HR, -0.6, 1.1);
      k.add(
        "furniture",
        extrudeXY(
          withHoles(
            rect(-194, -114, -70, -24, 6),
            rect(-190, -118, -66, -28, 4)
          ),
          z0,
          z1,
          0.5,
          2
        )
      );
      for (const x of [-166, -142])
        k.add("furniture", rbox(x, x + 4, -66, -28, z0, z1, 0.8));
    }
    // raised rim round the ejection port
    {
      const [z0, z1] = zs(HR, -0.6, 1.2);
      k.add(
        "furniture",
        extrudeXY(
          withHoles(rect(-87, -1, -12, 21, 5), rect(-82, -6, -7, 16, 2)),
          z0,
          z1,
          0.6,
          2
        )
      );
    }
    // raised track lips above and below the charging handle slot
    {
      const [z0, z1] = zs(HF, -0.6, 1.4);
      k.add(
        "furniture",
        rbox(48, 167, 19, 23, z0, z1, 0.8),
        rbox(48, 167, 4, 8, z0, z1, 0.8),
        rbox(46, 52, 4, 23, z0, z1, 0.8)
      );
    }
    // rubber cheek pad where the face rests
    {
      const [z0, z1] = zs(HR, -0.4, 0.9);
      k.add(
        "rubber",
        extrudeXY(
          poly(
            [
              [-204, 20],
              [-118, 20],
              [-110, 6],
              [-118, -4],
              [-204, -4],
            ],
            5
          ),
          z0,
          z1,
          0.6,
          2
        )
      );
    }
  }
  // magwell flare: a lip round the mouth so a fresh magazine finds its way in
  k.add(
    "furniture",
    extrudeXY(
      withHoles(rect(-70, 10, -74, -64, 3), rect(-64.5, 4.5, -80, -58, 0)),
      -HR + 3,
      HR - 3,
      2,
      2
    ),
    // fences either side of the magazine release paddle
    rbox(-90, -66, -80, -70, 11.5, 15, 1.4),
    rbox(-90, -66, -80, -70, -15, -11.5, 1.4)
  );
  // barrel exit collar at the front face
  k.add("polymer", tubeX(16.5, 13.4, 170, 172.5, 0, 0, 28));
  return k.build();
}

export function rearHatch(): PartGeo {
  const { BODY_TOP: TOP, BODY_REAR: R, HATCH_REAR: H, HALF_REAR: HR } = BP;
  return new Kit()
    .add(
      "furniture",
      extrudeXY(
        poly(
          [
            [R - 0.5, TOP, 0],
            [H, TOP, 8],
            [H, -92, 8],
            [R - 0.5, -92, 0],
          ],
          0
        ),
        -HR,
        HR,
        7,
        3
      ),
      // tongue that reaches into the body and carries the recoil spring seat
      rbox(R, R + 18, -16, 16, -12, 12, 2)
    )
    .add(
      "steel",
      // hatch latch button on the left
      cylZ(4.2, -HR - 1.6, -HR + 2, -222, -10, 16)
    )
    .build();
}

export type PadStyle = "slim" | "thick";

export function buttPad(style: PadStyle): PartGeo {
  // a hairline gap to the hatch so the rubber reads as its own part
  const H = BP.HATCH_REAR - 0.5;
  const depth = style === "thick" ? 28 : 14;
  const x1 = H - depth;
  const outline = poly(
    [
      [H, 25, 0],
      [x1 + 3, 25, 6],
      [x1, 6, 30],
      [x1, -76, 30],
      [x1 + 3, -95, 6],
      [H, -95, 0],
    ],
    0
  );
  let pad = extrudeXY(outline, -BP.HALF_REAR - 0.8, BP.HALF_REAR + 0.8, 7, 3);
  if (style === "thick") {
    // vents through the soft layer; cut rather than drawn as profile holes,
    // which the deep edge bevel would close up
    pad = cut(
      pad,
      merge(
        [
          slot(H - 14, 8, 22, 6, 90),
          slot(H - 14, -22, 22, 6, 90),
          slot(H - 14, -52, 22, 6, 90),
          slot(H - 14, -78, 14, 6, 90),
        ].map((sh) => extrudeXY(sh, -40, 40))
      )
    );
  }
  const k = new Kit().add("rubber", pad);
  if (style === "slim") {
    // shallow horizontal grooves on the face so the pad grips a shoulder
    for (let y = -78; y <= 10; y += 11)
      k.add("rubber", box(x1 - 0.8, x1 + 1, y, y + 4, -18, 18));
  }
  // the two screws that hold the pad on, sunk in counterbores
  for (const y of [-4, -66]) {
    k.add("rubber", tubeX(6, 3.6, x1 - 0.6, x1 + 3, y, 0, 18));
    k.add("steel", cylX(3.6, x1 + 2.4, x1 + 3.2, y, 0, 14));
  }
  return k.build();
}

export function topRail(): PartGeo {
  return new Kit()
    .add(
      "metal",
      picatinny(BP.RAIL_REAR, BP.BODY_FRONT, BP.RAIL_TOP, {
        phase: BP.RAIL_PHASE,
        neck: 11,
      }),
      // stepped rear end where the rail drops into the body
      rbox(BP.RAIL_REAR - 6, BP.RAIL_REAR + 2, 20, 28, -7.8, 7.8, 1.5)
    )
    .add(
      "steel",
      cylY(2.6, 34.4, 35.4, -95, 0, 10),
      cylY(2.6, 34.4, 35.4, 25, 0, 10),
      cylY(2.6, 34.4, 35.4, 145, 0, 10)
    )
    .build();
}

/** Plug over the unused left ejection port; swaps sides for a left-hander. */
export function ejectionPortCover(): PartGeo {
  const k = new Kit().add(
    "furniture",
    rbox(-81, -7, -6, 15, -BP.HALF_REAR - 0.6, -BP.HALF_REAR + 6, 2)
  );
  // hinge pin along the top edge: the cover flips up to clear the port
  k.add("steel", cylX(1.6, -80, -8, 14, -BP.HALF_REAR - 0.2, 10));
  for (let x = -72; x <= -18; x += 9)
    k.add(
      "furniture",
      box(x, x + 3, -2, 11, -BP.HALF_REAR - 1.4, -BP.HALF_REAR)
    );
  return k.build();
}

export type CheekStyle = "riser" | "deflector";

export function cheekPiece(style: CheekStyle): PartGeo {
  const k = new Kit();
  if (style === "riser") {
    // clip-on comb: sits on the cheek rest and hooks under its edges
    k.add(
      "furniture",
      extrudeXY(
        poly(
          [
            [-212, 24, 0],
            [-212, 34, 6],
            [-196, 39, 10],
            [-146, 39, 10],
            [-134, 32, 6],
            [-134, 24, 0],
          ],
          0
        ),
        -25,
        25,
        6,
        3
      )
    );
    for (const s of [1, -1]) {
      const z0 = s > 0 ? BP.HALF_REAR - 0.4 : -BP.HALF_REAR - 2.4;
      k.add(
        "furniture",
        rbox(-200, -184, 6, 28, z0, z0 + 2.8, 1),
        rbox(-164, -148, 6, 28, z0, z0 + 2.8, 1)
      );
    }
    return k.build();
  }
  // brass deflector: a wedge behind the right port, its sloped front face
  // turns cases forward and away from the shooter's face
  const H = BP.HALF_REAR;
  k.add(
    "polymer",
    extrudeXZ(
      poly(
        [
          [-112, H - 2, 0],
          [-86, H - 2, 0],
          [-90, H + 4, 2],
          [-104, H + 13, 3],
          [-112, H + 13, 3],
        ],
        0
      ),
      -6,
      22,
      3,
      2
    )
  );
  k.add("steel", cylZ(2.4, H + 12, H + 13.6, -106, 8, 10));
  return k.build();
}

export function slingSwivels(): PartGeo {
  const k = new Kit();
  // rear: QD socket under the butt
  k.add("steel", cylY(7, -96, -88, -196, 0, 18));
  k.add("steel", ring(9, 1.6, -196, -106, 0));
  k.add("steel", cylY(2.2, -98, -96, -196, 0, 8));
  // front: QD socket on the left above the grip
  const z = -BP.HALF_FRONT;
  k.add("steel", cylZ(7, z - 4, z + 2, 36, -14, 18));
  k.add("steel", ring(9, 1.6, 36, -24, z - 6));
  return k.build();
}

export function takedownPins(): PartGeo {
  const k = new Kit();
  // rear pin holds the hammer pack in the butt; front pin holds the barrel trunnion
  const pins: [number, number, number][] = [
    [-112, -60, BP.HALF_REAR],
    [158, -20, BP.HALF_FRONT],
  ];
  for (const [x, y, h] of pins) {
    k.add("steel", cylZ(3.2, -h - 0.8, h, x, y, 14));
    k.add("steel", cylZ(4.8, h, h + 2.2, x, y, 18));
  }
  return k.build();
}

/* ------------------------------------------------------------------ */
/* barrel and gas system                                               */
/* ------------------------------------------------------------------ */

export function barrel(lengthIn: number): PartGeo {
  const mx = muzzleX(lengthIn);
  const sh = muzzleShoulderX(lengthIn);
  const g = BP.GAS_X;
  const pts: Pt[] = [
    [-14, 4.6],
    [-14, 13],
    [14, 13],
    [14, 12],
    [60, 12],
    [92, 10.4],
    [g - 14, 10.4],
    [g - 14, 9.6],
    [g + 14, 9.6],
    [g + 14, 9.3],
    [g + 40, 9.1],
    [sh - 1, 8.8],
    [sh, 8.2],
    [sh, 6.3],
    [mx - 0.6, 6.3],
    [mx, 5.7],
    [mx, 3.9],
    [mx - 0.9, 2.8],
    [-8, 2.8],
    [-8, 4.6],
    [-14, 4.6],
  ];
  const k = new Kit().add("metal", latheX(pts, 0, 0, 44));
  // trunnion lug that the front takedown pin passes through
  k.add("steel", rbox(150, 168, -24, -12, -9, 9, 1.5));
  return k.build();
}

export function gasBlock(): PartGeo {
  const g = BP.GAS_X;
  return new Kit()
    .add(
      "steel",
      tubeX(14, 9.6, g - 12, g + 12, 0, 0, 32),
      rbox(g - 12, g + 12, 8, 20, -6.5, 6.5, 1.5),
      tubeX(6, 4.4, g - 22, g + 16, 16.5, 0, 20),
      // two-position gas regulator at the front of the cylinder
      cylX(6.8, g + 16, g + 22, 16.5, 0, 20),
      box(g + 18, g + 22, 21, 24.5, -1.4, 1.4)
    )
    .build();
}

export function opRod(): PartGeo {
  const g = BP.GAS_X;
  return new Kit()
    .add(
      "steelBright",
      cylX(4.2, g - 20, g - 4, 16.5, 0, 18),
      cylX(2.6, -6, g - 20, 16.5, 0, 14)
    )
    .add("steelBright", helixX(4.2, 0.6, 20, 120, 18, 16.5, 0))
    .build();
}

/* ------------------------------------------------------------------ */
/* forends                                                             */
/* ------------------------------------------------------------------ */

/** End of each forend along X. */
export const FOREND_END = { std: 300, mlok: 305, ext: 400 } as const;
export type ForendStyle = keyof typeof FOREND_END;

/** Standard polymer forend: hand stop, short side rails under covers. */
export function forendStd(rightCover: boolean): PartGeo {
  const x0 = BP.BODY_FRONT + 0.6;
  const x1 = FOREND_END.std;
  const section = withHoles(
    poly(
      [
        [-24.5, -33, 10],
        [24.5, -33, 10],
        [24.5, 24, 4],
        [-24.5, 24, 4],
      ],
      0
    ),
    rect(-15, 15, -16, 22, 6)
  );
  const k = new Kit().add("furniture", extrudeZY(section, x0, x1, 2.4, 2));
  // hand stop at the front keeps the support hand off the muzzle
  k.add(
    "furniture",
    extrudeXY(
      poly(
        [
          [262, -30],
          [x1 - 1, -30, 0],
          [x1 - 1, -42, 4],
          [x1 - 8, -56, 4],
          [x1 - 18, -54, 4],
          [272, -36, 6],
        ],
        2
      ),
      -15,
      15,
      4,
      3
    )
  );
  // grip ribs under the forend
  for (let x = 184; x <= 252; x += 9)
    k.add("furniture", rbox(x, x + 4, -35, -31, -16, 16, 1));
  // overmoulded grip panels on both flanks, just proud of the skin
  for (const s of [1, -1]) {
    const panel = extrudeXY(
      poly(
        [
          [184, -24],
          [228, -24],
          [230, 12],
          [186, 12],
        ],
        6
      ),
      s > 0 ? 24.1 : -25.3,
      s > 0 ? 25.3 : -24.1,
      0.5,
      2
    );
    k.add("rubber", panel);
  }
  const rail = { phase: BP.RAIL_PHASE, neck: 8 };
  k.add(
    "metal",
    picatinny(x0, x1, BP.RAIL_TOP, { phase: BP.RAIL_PHASE, neck: 11 }),
    picatinny(236, 292, BP.FE_SIDE_TOP, { ...rail, roll: 90 }),
    picatinny(236, 292, BP.FE_SIDE_TOP, { ...rail, roll: 270 })
  );
  // ribbed rail covers clip over the side rails when nothing is mounted
  const cover = (side: 1 | -1) => {
    const z0 = side > 0 ? 23.5 : -BP.FE_SIDE_TOP - 3.4;
    const z1 = side > 0 ? BP.FE_SIDE_TOP + 3.4 : -23.5;
    k.add("furniture", rbox(234, 294, -13, 13, z0, z1, 2.4));
    const zr = side > 0 ? z1 - 0.4 : z0 - 1.2;
    for (let x = 240; x <= 284; x += 7)
      k.add("furniture", box(x, x + 3, -10, 10, zr, zr + 1.6));
  };
  cover(-1);
  if (rightCover) cover(1);
  return k.build();
}

/** Aluminium M-LOK forend tube with a full-length top rail. */
export function forendMlok(style: "mlok" | "ext"): PartGeo {
  const x0 = BP.BODY_FRONT + 0.6;
  const x1 = FOREND_END[style];
  const R = BP.MLOK_FACE;
  const WALL = 2.6;
  const half = R * Math.tan(Math.PI / 8);
  const k = new Kit();
  // eight flat plates with the M-LOK slots as holes: far cheaper than boring
  // dozens of slots through a solid tube
  for (let face = 0; face < 8; face++) {
    const angle = face * 45;
    const plate = rect(x0 + 24, x1 - 6, -half, half);
    if (angle !== 0) {
      const stagger = angle % 90 === 0 ? 0 : 20;
      for (let cx = x0 + 52 + stagger; cx + 22 < x1 - 6; cx += 40) {
        plate.holes.push(slot(cx, 0, 32, 7));
      }
    }
    k.add("metal", rotX(extrudeXZ(plate, R - WALL, R, 0.4), angle));
  }
  const collar = withHoles(poly(ngon(R + 1.6, 8)), poly(ngon(R - 3, 8)));
  k.add(
    "metal",
    extrudeZY(collar, x0, x0 + 24, 0.9),
    extrudeZY(collar, x1 - 6, x1, 0.9),
    // riser that brings the forend rail level with the body rail
    box(x0, x1, R - 1, 24, -7.8, 7.8),
    picatinny(x0, x1, BP.RAIL_TOP, { phase: BP.RAIL_PHASE, neck: 11 })
  );
  // clamp screws through the collar
  k.add(
    "steel",
    cylZ(2.4, -R - 2, -R + 1, x0 + 8, -8, 10),
    cylZ(2.4, -R - 2, -R + 1, x0 + 17, -8, 10),
    cylZ(2.4, R - 1, R + 2, x0 + 8, -8, 10),
    cylZ(2.4, R - 1, R + 2, x0 + 17, -8, 10)
  );
  return k.build();
}

/** Short Picatinny section that bolts into M-LOK slots. Local frame: mounting face at y = 0. */
export const MLOK_RAIL_H = 7.2;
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

/* ------------------------------------------------------------------ */
/* muzzle devices: local frame has x = 0 at the barrel shoulder         */
/* ------------------------------------------------------------------ */

export type MuzzleStyle = "birdcage" | "prong" | "brake" | "suppressor";

/** Overall length of a muzzle device forward of the barrel shoulder. */
export const MUZZLE_LEN: Record<MuzzleStyle, number> = {
  birdcage: 46,
  prong: 56,
  brake: 58,
  suppressor: 166,
};

export function muzzleDevice(style: MuzzleStyle): PartGeo {
  const k = new Kit();
  /** Wrench flats on both sides near the rear of a device. */
  const flats = (r: number) => [
    box(2, 12, -20, 20, r - 1.6, r + 4),
    box(2, 12, -20, 20, -r - 4, -r + 1.6),
  ];
  if (style !== "suppressor") {
    // crush washer that times the device against the shoulder
    k.add("steelBright", tubeX(9.6, 6.4, -1.6, 0, 0, 0, 28));
  }
  if (style === "birdcage") {
    let body = latheX([
      [0, 3.4],
      [0, 10.2],
      [1.5, 10.9],
      [42.5, 10.9],
      [46, 9.6],
      [46, 7.6],
      [45, 6.6],
      [14, 6.6],
      [14, 3.4],
      [0, 3.4],
    ]);
    // closed bottom: five slots across the top and sides only
    const slots = [-72, -36, 0, 36, 72].map((a) =>
      rotX(box(18, 41, 6.3, 14, -1.4, 1.4), a)
    );
    body = cut(body, merge([...slots, ...flats(10.9)]));
    return k.add("steel", body).build();
  }
  if (style === "prong") {
    let body = latheX([
      [0, 3.4],
      [0, 10.6],
      [1.5, 11.2],
      [20, 11.2],
      [56, 10.2],
      [56, 6.4],
      [16, 6.4],
      [16, 3.4],
      [0, 3.4],
    ]);
    const slots = [0, 120, 240].map((a) =>
      rotX(box(22, 62, 4.6, 14, -2.6, 2.6), a)
    );
    body = cut(body, merge(slots));
    // suppressor locking ratchet behind the prongs
    for (let i = 0; i < 12; i++)
      k.add("steel", rotX(box(3, 9, 10.6, 11.8, -1.3, 1.3), i * 30));
    k.add("steel", body);
    return k.build();
  }
  if (style === "brake") {
    let body = latheX([
      [0, 3.4],
      [0, 10.8],
      [1.5, 11.8],
      [56.5, 11.8],
      [58, 10.6],
      [58, 3.6],
      [0, 3.4],
    ]);
    // three side ports and two top ports that push the muzzle down
    body = cut(
      body,
      merge([
        box(13, 23, -6.6, 6.6, -20, 20),
        box(28, 38, -6.6, 6.6, -20, 20),
        box(43, 51, -6.6, 6.6, -20, 20),
        // wrench flats, clear of the ports
        box(2, 10, -20, 20, 10.2, 16),
        box(2, 10, -20, 20, -16, -10.2),
      ])
    );
    body = cut(
      body,
      merge([cylY(1.8, 4, 20, 18, 0, 10), cylY(1.8, 4, 20, 33, 0, 10)])
    );
    k.add("steel", body);
    return k.build();
  }
  const pts: Pt[] = [
    [0, 3.6],
    [0, 13.5],
    [7, 13.5],
    [11, 19],
  ];
  // knurled mount ring at the back
  for (let x = 13; x < 33; x += 3.4) {
    pts.push([x, 19], [x + 0.7, 18.2], [x + 1.7, 18.2], [x + 2.4, 19]);
  }
  pts.push(
    [160, 19],
    [164, 17.2],
    [166, 17.2],
    [166, 4.2],
    [160, 4.2],
    [160, 3.6],
    [0, 3.6]
  );
  k.add("black", latheX(pts, 0, 0, 44));
  // timing marks on the front cap
  k.add("steelBright", box(150, 158, 18.8, 19.4, -1, 1));
  return k.build();
}

/* ------------------------------------------------------------------ */
/* action                                                              */
/* ------------------------------------------------------------------ */

export function boltCarrier(): PartGeo {
  let main = latheX(
    [
      [-152, 3.2],
      [-152, 11.4],
      [-150, 12.5],
      [-10, 12.5],
      [-8, 11.6],
      [-8, 7.4],
      [-70, 7.4],
      [-70, 3.2],
      [-152, 3.2],
    ],
    0,
    0,
    36
  );
  // cam-slot window on the right: through the ejection port you see the bolt
  main = cut(main, box(-66, -22, -5.5, 5.5, 6, 16));
  const k = new Kit().add("steel", main);
  k.add(
    "steel",
    // striking face the gas piston's op rod hits
    rbox(-26, -8, 9, 19.5, -5, 5, 1.2),
    // lug the charging rod hooks onto (left side)
    rbox(-32, -18, 7, 17, -18.5, -9, 1)
  );
  // guide rails along the bottom
  k.add("steel", box(-148, -14, -13.6, -10, -3, 3));
  return k.build();
}

export function bolt(): PartGeo {
  const k = new Kit().add(
    "steelBright",
    latheX([
      [-66, 0],
      [-66, 3.6],
      [-62, 4.6],
      [-62, 6.9],
      [-12, 6.9],
      [-12, 6.2],
      [-1, 6.2],
      [-1, 4.8],
      [0, 4.6],
      [0, 0],
    ])
  );
  // rotating locking lugs (one position is the extractor)
  for (let i = 0; i < 8; i++) {
    if (i === 2) continue;
    k.add("steelBright", rotX(box(-10, -1.5, 6, 9.4, -1.9, 1.9), i * 45));
  }
  k.add("steel", rotX(box(-24, -0.5, 5.8, 8, -2.2, 2.2), 90));
  // cam pin that turns the bolt as the carrier moves
  k.add("steel", cylY(3.4, 5, 13.5, -40, 0, 14));
  return k.build();
}

export function firingPin(): PartGeo {
  return new Kit()
    .add(
      "steelBright",
      latheX([
        [-158, 0],
        [-158, 3.4],
        [-153, 3.4],
        [-153, 1.8],
        [-6, 1.8],
        [-3, 0.8],
        [-1.5, 0],
      ])
    )
    .build();
}

export function recoilSpring(): PartGeo {
  return new Kit()
    .add(
      "steel",
      cylX(2.8, -212, -150, 0, 0, 14),
      cylX(9, -214, -210, 0, 0, 24)
    )
    .add("steelBright", helixX(7.6, 1.15, -210, -153, 13, 0, 0))
    .build();
}

export type ChStyle = "std" | "big" | "ambi";

export function chargingHandle(style: ChStyle): PartGeo {
  const x = BP.CH_X;
  const y = BP.CH_Y;
  const k = new Kit();
  const side = (s: 1 | -1, big: boolean) => {
    const zIn = s * 16.8;
    const zOut = s * BP.HALF_FRONT;
    // slide block riding the slot; the bolt carrier only pushes it back, so
    // it stays still while the rifle fires
    k.add(
      "steel",
      rbox(
        x - 14,
        x + 10,
        9,
        18,
        Math.min(zIn, s * 22),
        Math.max(zIn, s * 22),
        1
      )
    );
    k.add(
      "black",
      s < 0
        ? cylZ(3, zOut - 8, zIn, x, y, 14)
        : cylZ(3, zIn, zOut + 8, x, y, 14)
    );
    if (big) {
      // oversized paddle that a gloved hand can sweep
      const paddle = extrudeXY(
        poly(
          [
            [x - 12, y - 7],
            [x + 10, y - 7],
            [x + 13, y + 2],
            [x + 6, y + 10],
            [x - 12, y + 8],
          ],
          3.5
        ),
        s < 0 ? zOut - 20 : zOut + 6,
        s < 0 ? zOut - 6 : zOut + 20,
        2.2,
        3
      );
      k.add("black", paddle);
    } else {
      k.add(
        "black",
        s < 0
          ? cylZ(6.6, zOut - 15, zOut - 7, x, y, 22, 5.6)
          : cylZ(5.6, zOut + 7, zOut + 15, x, y, 22, 6.6)
      );
    }
  };
  side(-1, style === "big");
  if (style === "ambi") side(1, false);
  return k.build();
}

export function chargingRod(): PartGeo {
  const x = BP.CH_X;
  return new Kit()
    .add(
      "steel",
      cylX(2.8, -14, x - 12, BP.CH_Y, -19.5, 14),
      // hook that drags the carrier back by its left lug
      rbox(-16, -8, 8, 17, -21.5, -12, 1),
      rbox(x - 16, x - 10, 9, 18, -21.5, -16.5, 1)
    )
    .build();
}

/* ------------------------------------------------------------------ */
/* fire control                                                        */
/* ------------------------------------------------------------------ */

export type TriggerStyle = "factory" | "match";

export function trigger(style: TriggerStyle): PartGeo {
  const X = BP.TRIGGER_X;
  const blade: (Pt | [number, number, number])[] =
    style === "match"
      ? [
          [X + 4, -30],
          [X + 4, -62, 1],
          [X - 3, -64, 1],
          [X - 3, -30],
        ]
      : [
          [X + 4, -30],
          [X + 4, -44],
          [X + 2, -54],
          [X - 3, -63],
          [X - 8, -63.5],
          [X - 5, -54],
          [X - 4, -44],
          [X - 5, -30],
        ];
  const mat: MatKey = style === "match" ? "steelBright" : "polymer";
  const k = new Kit().add(
    mat,
    extrudeXY(poly(blade, style === "match" ? 0.8 : 1.6), -3.4, 3.4, 1, 2)
  );
  if (style === "match") {
    // flat shoe with a hook at the bottom to index the finger
    k.add("steelBright", rbox(X - 4, X - 2.4, -62, -36, -4.6, 4.6, 0.6));
  }
  // pivot and the arm that pulls the trigger bar
  k.add(
    "steel",
    cylZ(2.4, -6, 6, X + 2, -28, 12),
    rbox(X - 6, X + 8, -32, -24, 15, 20.5, 1)
  );
  return k.build();
}

/** The long bar that carries the trigger pull back past the magazine. */
export function triggerBar(): PartGeo {
  return new Kit()
    .add(
      "steel",
      box(-92, BP.TRIGGER_X + 2, -30, -25.5, 17.2, 19.4),
      rbox(-96, -84, -44, -25.5, 17.2, 19.4, 1),
      rbox(BP.TRIGGER_X - 6, BP.TRIGGER_X + 6, -31, -24, 19.4, 21, 0.6)
    )
    .build();
}

export function triggerPack(style: TriggerStyle): PartGeo {
  const k = new Kit();
  if (style === "match") {
    // machined aluminium housing with windows that show the hammer
    const side = withHoles(
      rect(-174, -80, -68, -18, 4),
      slot(-142, -44, 34, 14),
      slot(-100, -38, 20, 12)
    );
    k.add("black", extrudeXY(side, -13, 13, 1.2, 2));
    k.add(
      "gold",
      cylZ(2.6, -14.5, 14.5, -132, -46, 12),
      cylZ(2.6, -14.5, 14.5, -104, -40, 12),
      cylZ(2.6, -14.5, 14.5, -112, -60, 12)
    );
    return k.build();
  }
  k.add(
    "polymer",
    rbox(-176, -78, -70, -16, -14, 14, 3),
    // rail tabs that slide into the body
    box(-170, -84, -22, -18, -16, 16)
  );
  k.add(
    "steel",
    cylZ(2.6, -15, 15, -132, -46, 12),
    cylZ(2.6, -15, 15, -104, -40, 12),
    cylZ(2.6, -15, 15, -112, -60, 12)
  );
  return k.build();
}

export function hammer(): PartGeo {
  const k = new Kit().add(
    "steel",
    extrudeXY(
      poly(
        [
          [-124, -50],
          [-122, -42],
          [-140, -20],
          [-150, -14],
          [-157, -18],
          [-140, -44],
          [-132, -54],
        ],
        2
      ),
      -4,
      4,
      0.8
    ),
    // sear and disconnector
    extrudeXY(
      poly(
        [
          [-112, -44],
          [-92, -42],
          [-90, -36],
          [-110, -36],
        ],
        1
      ),
      -3,
      3,
      0.5
    )
  );
  k.add("steelBright", helixX(3.4, 0.6, -128, -112, 5, -56, 0));
  return k.build();
}

export function safetySelector(): PartGeo {
  const x = 80;
  const y = -24;
  const H = BP.HALF_FRONT;
  return new Kit()
    .add(
      "steel",
      cylZ(4.4, -H - 0.5, H + 0.5, x, y, 16),
      extrudeXY(
        poly(
          [
            [x - 6, y + 4],
            [x + 2, y + 6],
            [x + 22, y - 2],
            [x + 23, y - 6],
            [x + 2, y - 6],
            [x - 6, y - 3],
          ],
          2
        ),
        -H - 3.4,
        -H - 0.4,
        0.8,
        2
      ),
      extrudeXY(
        poly(
          [
            [x - 5, y + 4],
            [x + 14, y + 1],
            [x + 14, y - 4],
            [x - 5, y - 4],
          ],
          2
        ),
        H + 0.4,
        H + 2.8,
        0.6,
        2
      )
    )
    .build();
}

/** Bullpup paddle release behind the magazine: push it forward and the magazine drops. */
export function magRelease(): PartGeo {
  return new Kit()
    .add(
      "steel",
      extrudeXY(
        poly(
          [
            [-66, -58],
            [-65, -66],
            [-70, -78],
            [-80, -86],
            [-88, -84],
            [-80, -74],
            [-74, -60],
          ],
          2
        ),
        -11,
        11,
        1,
        2
      ),
      cylZ(2, -12.5, 12.5, -70, -62, 10),
      // thumb serrations across the paddle face
      ...[-86, -82.5, -79].map((x) =>
        rbox(x, x + 1.6, -87.2 + (x + 86) * -0.2, -82, -9, 9, 0.5)
      )
    )
    .build();
}

export function boltRelease(): PartGeo {
  const k = new Kit().add(
    "steel",
    rbox(-106, -92, -82, -68, -7, 7, 2),
    box(-104, -60, -66, -62, -2, 2)
  );
  for (let x = -104; x <= -95; x += 3)
    k.add("steel", box(x, x + 1.4, -83, -81.6, -6, 6));
  return k.build();
}

/* ------------------------------------------------------------------ */
/* grips                                                               */
/* ------------------------------------------------------------------ */

export type GripStyle = "full" | "conventional" | "slim";

export function grip(style: GripStyle): PartGeo {
  const real = realOr("bullpup grip", () => realGrip(style));
  if (real) return real;
  const k = new Kit();
  const rake = style === "slim" ? 9 : style === "conventional" ? 16 : 12;
  const half = style === "slim" ? 12 : 15;
  const front: Pt[] =
    style === "conventional"
      ? [
          [17, 6],
          [18, -24],
          [22.5, -32],
          [18, -40],
          [16.5, -106],
        ]
      : style === "slim"
        ? [
            [15, 6],
            [15.5, -60],
            [14, -104],
          ]
        : [
            [17, 6],
            [18.5, -34],
            [16, -72],
            [14, -106],
          ];
  const back: Pt[] =
    style === "slim"
      ? [
          [-19, -110],
          [-21, -56],
          [-19, 6],
        ]
      : [
          [-22, -114],
          [-26, -80],
          [-27, -40],
          [-22, 6],
        ];
  const g = extrudeXY(
    poly([...front, [8, -112], ...back], 5),
    -half,
    half,
    5,
    3
  );
  /** Seat a piece drawn in the upright grip frame. */
  const seat = (geo: THREE.BufferGeometry) =>
    tr(rotZ(geo, -rake), 90, BP.GRIP_TOP, 0);
  k.add("furniture", seat(g));
  // stippled panels on both flanks, swelling a little proud like a palm swell
  const panel: Pt[] =
    style === "slim"
      ? [
          [10, -14],
          [10.5, -60],
          [9, -96],
          [-15, -98],
          [-17, -56],
          [-15, -14],
        ]
      : [
          [12, -14],
          [13, -42],
          [11, -74],
          [9, -98],
          [-18, -100],
          [-21, -78],
          [-22, -40],
          [-18, -14],
        ];
  for (const sd of [1, -1]) {
    k.add(
      "rubber",
      seat(
        extrudeXY(
          poly(panel, 6),
          sd > 0 ? half - 0.6 : -half - 1.6,
          sd > 0 ? half + 1.6 : -half + 0.6,
          1.1,
          3
        )
      )
    );
  }
  // flared base that stops the hand sliding off the bottom
  k.add(
    "furniture",
    seat(
      extrudeXY(
        poly(
          [
            [style === "slim" ? -21 : -25, -104],
            [style === "slim" ? 16 : 18, -100],
            [style === "slim" ? 17 : 19.5, -110],
            [8, -116],
            [style === "slim" ? -20 : -23.5, -117],
          ],
          3
        ),
        -half - 0.8,
        half + 0.8,
        3,
        3
      )
    )
  );
  // grip screw
  k.add(
    "steel",
    tr(rotZ(cylY(4, -114, -110, -4, 0, 12), -rake), 90, BP.GRIP_TOP, 0)
  );

  if (style === "full") {
    // full hand guard: the loop runs from the front of the guard down and
    // back to the bottom of the grip, shielding the whole hand
    k.add(
      "furniture",
      extrudeXY(
        poly(
          [
            [150, -28],
            [174, -28],
            [171, -48],
            [164, -120],
            [156, -140],
            [140, -152],
            [108, -158],
            [78, -154],
            [76, -140],
            [86, -139],
            [108, -143],
            [133, -139],
            [146, -128],
            [153, -112],
            [160, -48],
            [158, -28],
          ],
          4
        ),
        -8,
        8,
        3.4,
        3
      ),
      // the bottom of the loop is thicker: it takes the knocks when grounded
      extrudeXY(
        poly(
          [
            [80, -153],
            [140, -151],
            [151, -143],
            [140, -142],
            [86, -146],
          ],
          3
        ),
        -10.5,
        10.5,
        4,
        3
      )
    );
  } else {
    const t = style === "slim" ? 5 : 6.5;
    k.add(
      "furniture",
      extrudeXY(
        poly(
          [
            [142, -28],
            [155, -28],
            [155, -60],
            [145, -73],
            [100, -76],
            [97, -64],
            [104, -63],
            [136, -62],
            [142, -56],
          ],
          3
        ),
        -t,
        t,
        Math.min(t - 0.6, 3),
        3
      )
    );
  }
  return k.build();
}

/* ------------------------------------------------------------------ */
/* magazines                                                           */
/* ------------------------------------------------------------------ */

export type MagStyle = "pmag" | "window" | "clear";
export const MAG_LEN: Record<number, number> = {
  10: 88,
  20: 126,
  30: 182,
  40: 224,
};

/** A 5.56 round lying along +X from its case head at x = 0. */
function round556(): [THREE.BufferGeometry, THREE.BufferGeometry] {
  return [
    latheX(
      [
        [0, 0],
        [0, 4.7],
        [1.1, 4.7],
        [1.4, 4.1],
        [2.2, 4.75],
        [36, 4.55],
        [39.5, 3.15],
        [44.7, 3.1],
        [44.7, 0],
      ],
      0,
      0,
      12
    ),
    latheX(
      [
        [44.5, 0],
        [44.5, 2.85],
        [49.5, 2.7],
        [54.5, 1.6],
        [57, 0.4],
        [57.3, 0],
      ],
      0,
      0,
      12
    ),
  ];
}

export function magazine(style: MagStyle, rounds: number): PartGeo {
  const L = MAG_LEN[rounds] ?? MAG_LEN[30];
  const XC = BP.MAG_X;
  const Y0 = BP.MAG_TOP;
  const S0 = 64;
  const R = 300;
  const HALF = 30.2;
  /** Point `off` mm in front of the magazine centreline, `s` mm down it, and the tilt there. */
  const at = (s: number, off: number): [number, number, number] => {
    if (s <= S0) return [XC + off, Y0 - s, 0];
    const th = (s - S0) / R;
    const px = XC + R * (1 - Math.cos(th));
    const py = Y0 - S0 - R * Math.sin(th);
    return [px + off * Math.cos(th), py + off * Math.sin(th), th];
  };
  const band = (
    s0: number,
    s1: number,
    a: number,
    b: number,
    steps: number
  ): Pt[] => {
    const pts: Pt[] = [];
    for (let i = 0; i <= steps; i++) {
      const p = at(s0 + ((s1 - s0) * i) / steps, a);
      pts.push([p[0], p[1]]);
    }
    for (let i = steps; i >= 0; i--) {
      const p = at(s0 + ((s1 - s0) * i) / steps, b);
      pts.push([p[0], p[1]]);
    }
    return pts;
  };

  const k = new Kit();
  const bodyMat: MatKey = style === "clear" ? "glass" : "furniture";
  k.add(bodyMat, extrudeXY(poly(band(0, L, HALF, -HALF, 22)), -11, 11, 1.4, 2));
  // base plate
  k.add(
    style === "clear" ? "polymer" : "furniture",
    extrudeXY(
      poly(band(L - 1, L + 5.5, HALF + 2.4, -HALF - 2.4, 2), 1.2),
      -12.6,
      12.6,
      1.2
    )
  );
  if (style === "clear") {
    // steel feed lips on the translucent body
    k.add(
      "steel",
      extrudeXY(poly(band(0, 9, HALF - 1, -HALF + 2, 2)), -11.4, 11.4, 0.4)
    );
  } else {
    // grip ribs low on the body
    for (let s = 96; s < L - 14; s += 11) {
      k.add(
        "furniture",
        extrudeXY(
          poly(band(s, s + 4.5, HALF + 0.45, -HALF - 0.45, 1)),
          -11.45,
          11.45,
          0.4
        )
      );
    }
  }
  if (style === "window") {
    // round-count windows on both sides: brass behind a clear strip
    for (const s of [1, -1]) {
      const z0 = s > 0 ? 10.8 : -11.5;
      const zg = s > 0 ? 11.3 : -11.9;
      for (let q = 18; q < Math.min(L - 26, 92); q += 5.2) {
        k.add(
          "brass",
          extrudeXY(poly(band(q, q + 4.2, -14, -24, 1)), z0, z0 + 0.7)
        );
      }
      k.add(
        "glass",
        extrudeXY(
          poly(band(16, Math.min(L - 24, 94), -12.5, -25.5, 6), 2),
          zg,
          zg + 0.6
        )
      );
    }
  }
  const placeRound = (s: number, z: number) => {
    const [x, y, th] = at(s, -28);
    for (const [i, g] of round556().entries()) {
      g.rotateZ(th);
      g.translate(x, y, z);
      k.add(i === 0 ? "brass" : "copper", g);
    }
  };
  // the top round, held under the feed lips
  placeRound(1.4, 2.6);
  if (style === "clear") {
    // the rest of the double stack, visible through the body
    const n = Math.min(rounds - 1, Math.floor((L - 18) / 5.4));
    for (let i = 1; i <= n; i++) placeRound(1.4 + i * 5.4, i % 2 ? -3.4 : 3.4);
    const fs = 1.4 + (n + 1) * 5.4;
    const [fx, fy, th] = at(fs, 0);
    k.add(
      "polymer",
      tr(rotZ(box(-27, 27, -2, 2, -9.6, 9.6), (th * 180) / Math.PI), fx, fy, 0)
    );
  }
  return k.build();
}
