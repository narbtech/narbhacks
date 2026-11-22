/**
 * Compact 9 mm striker-fired pistol (Glock 19 pattern) part geometry.
 *
 * Datum: x = 0 is the rear face of the slide and +X points at the muzzle, the
 * bore is y = 0 / z = 0, +Z is the shooter's right. The slide is 174 long and
 * 25.5 wide, its top is y = PISTOL.SLIDE_TOP. Proportions follow the real
 * pattern so optics, lights and magazines line up, but these are stand-in
 * models, not CAD.
 */
import type * as THREE from "three";
import {
  bothSides,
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
  type PartGeo,
  type Pt,
  picatinny,
  poly,
  rbox,
  rotY,
  rotZ,
  slot,
  tubeX,
  withHoles,
} from "./kit";

export const PISTOL = {
  SLIDE_LEN: 174,
  SLIDE_TOP: 10.5,
  SLIDE_BOTTOM: -14.5,
  HALF_W: 12.75,
  /** Milled optic deck on top of the slide: surface height and extent. */
  DECK_Y: 8,
  DECK_X0: 15,
  DECK_X1: 61,
  /** Accessory rail under the dust cover: y of its mounting face and extent. */
  RAIL_Y: -31,
  RAIL_X0: 122,
  RAIL_X1: 166,
  /** Front of the trigger guard: lights sit just ahead of it. */
  GUARD_FRONT: 110.5,
  /** Recoil spring axis. */
  SPRING_Y: -11.2,
  /** Where a threaded barrel's threads start / end. */
  THREAD_X0: 176,
  THREAD_X1: 189,
  /** Grip angle from vertical, degrees. */
  RAKE: 20,
};

const RAKE = (PISTOL.RAKE * Math.PI) / 180;
const SIN = Math.sin(RAKE);
const COS = Math.cos(RAKE);
/** Top of the front strap, where the trigger guard meets the grip. */
const G0: Pt = [66, -38];
/** Unit vector pointing down the grip (the way a magazine drops out). */
export const GRIP_AXIS: Pt = [-SIN, -COS];

/** Point `s` mm down the grip axis from G0 and `d` mm back from the front strap. */
export function gripPt(s: number, d: number): Pt {
  return [G0[0] - SIN * s - COS * d, G0[1] - COS * s + SIN * d];
}
/** Distance down the grip at which the line `d` back from the front strap crosses height y. */
const gripS = (y: number, d: number) => (G0[1] + SIN * d - y) / COS;

/** Slide cross-section, drawn as [z, y]. */
const slideSection = (bottom = PISTOL.SLIDE_BOTTOM): Pt[] => [
  [-12.75, bottom],
  [12.75, bottom],
  [12.75, 8.3],
  [10.6, 10.5],
  [-10.6, 10.5],
  [-12.75, 8.3],
];

/* ------------------------------------------------------------------ */
/* slide assembly                                                      */
/* ------------------------------------------------------------------ */

export type SlideStyle = "standard" | "window";

export function slide(style: SlideStyle): PartGeo {
  let body = extrudeZY(poly(slideSection()), 0, PISTOL.SLIDE_LEN, 0.8);

  // hollow it out: barrel/recoil-spring tunnel up front, shallower pick-up
  // channel under the breech block, and the striker channel from the back
  body = cut(
    body,
    merge([
      extrudeXY(
        poly([
          [4, -20],
          [166, -20],
          [166, 7.3],
          [72, 7.3],
          [72, -6.5],
          [4, -6.5],
        ]),
        -9.2,
        9.2
      ),
      cylX(3.3, -2, 66, 0.8, 0, 16),
    ])
  );

  const cutters: THREE.BufferGeometry[] = [
    box(73, 105, -1.5, 20, -2.5, 20), // ejection port
    cylX(7.5, 160, 180, 0, 0, 28), // barrel
    cylX(2.9, 160, 180, PISTOL.SPRING_Y, 0, 16), // guide rod
    box(4, 11, 8.6, 12, -14, 14), // rear sight dovetail
    box(PISTOL.DECK_X0, PISTOL.DECK_X1, PISTOL.DECK_Y, 12, -14, 14), // optic cut
  ];
  const both = (g: THREE.BufferGeometry) => {
    cutters.push(g, mirrorZ(g));
  };
  // tapered nose, so the muzzle finds its way into a holster
  both(rotY(box(165, 182, -20, 14, 12.75, 22), 18, [165, 0, 12.75]));

  const lean = style === "window" ? -25 : 0;
  // saw-tooth cocking serration: a square shoulder at the back for the
  // fingers to pull against, ramping out to the surface at the front
  const serration = (x: number) =>
    rotZ(
      extrudeXZ(
        poly([
          [x, 11.35],
          [x + 3.3, 12.77],
          [x + 3.3, 13.6],
          [x, 13.6],
        ]),
        -12.4,
        7.5
      ),
      lean,
      [x + 1.6, -2.5, 0]
    );
  for (let i = 0; i < 8; i++) both(serration(8 + i * 4.3));
  if (style === "window") {
    // lightening windows: three angled slots through each side, one on top
    for (let i = 0; i < 3; i++) {
      const x = 124 + i * 11.5;
      both(rotZ(box(x, x + 4.6, -9, 6.6, 8.4, 14), lean, [x + 2.3, -1.2, 0]));
    }
    cutters.push(extrudeXZ(slot(136, 0, 34, 7.4), 5, 12));
    for (let i = 0; i < 2; i++) both(serration(110.5 + i * 4.3));
  } else {
    for (let i = 0; i < 7; i++) both(serration(128 + i * 4.3));
  }
  body = cut(body, merge(cutters));

  return new Kit().add("slide", body).build();
}

export function slideCoverPlate(): PartGeo {
  return new Kit()
    .add(
      "polymer",
      rbox(-1.7, 0.2, -12.6, 5.6, -8.8, 8.8, 0.7),
      box(-2.1, -1.6, -3, 0.6, -5, 5)
    )
    .build();
}

export function striker(): PartGeo {
  const y = 0.8;
  return new Kit()
    .add(
      "steelBright",
      latheX(
        [
          [3, 0],
          [3, 2.9],
          [9, 2.9],
          [9, 2],
          [50, 2],
          [50, 2.9],
          [54.5, 2.9],
          [56, 1.4],
          [66, 1.4],
          [67.6, 0.6],
          [67.6, 0],
        ],
        y,
        0,
        16
      ),
      // cocking lug that the trigger bar catches
      box(4, 9, y - 8, y - 2.5, -1.5, 1.5)
    )
    .add("steel", helixX(2.55, 0.5, 10, 49, 15, y, 0))
    .build();
}

export function extractor(): PartGeo {
  return new Kit()
    .add(
      "steel",
      rbox(50, 73.6, -2.7, 1.5, 12.2, 13.25, 0.35),
      box(70.5, 73.6, -2.7, 1.5, 10.5, 12.4)
    )
    .build();
}

export type SightDot = "none" | "white" | "tritium";

function sightDot(k: Kit, dot: SightDot, x: number, y: number, z: number) {
  if (dot === "none") return;
  if (dot === "white") {
    k.add("white", cylX(1.05, x - 0.35, x + 0.25, y, z, 14));
  } else {
    k.add("white", tubeX(1.35, 0.8, x - 0.35, x + 0.2, y, z, 16));
    k.add("tritium", cylX(0.8, x - 0.4, x + 0.25, y, z, 12));
  }
}

/** Height of the top of the sights above the slide, standard vs suppressor height. */
const sightTop = (tall: boolean) => PISTOL.SLIDE_TOP + (tall ? 8.8 : 4.6);

export function frontSight(tall: boolean, dot: SightDot): PartGeo {
  const H = sightTop(tall) - 0.3;
  const k = new Kit().add(
    "steel",
    extrudeXY(
      poly(
        [
          [160.6, 10.3],
          [168.4, 10.3],
          [166.6, H],
          [161.4, H],
        ],
        0.4
      ),
      -1.9,
      1.9,
      0.3
    ),
    rbox(159.4, 169.4, 10.2, 11.2, -2.9, 2.9, 0.4)
  );
  sightDot(k, dot, 161.1, H - 1.9, 0);
  return k.build();
}

export function rearSight(tall: boolean, dot: SightDot): PartGeo {
  const H = sightTop(tall);
  const k = new Kit().add(
    "steel",
    extrudeZY(
      poly([
        [-11, 8.6],
        [11, 8.6],
        [11, H - 2.2],
        [9.2, H],
        [2, H],
        [2, H - 3.5],
        [-2, H - 3.5],
        [-2, H],
        [-9.2, H],
        [-11, H - 2.2],
      ]),
      3,
      12.6,
      0.4
    )
  );
  sightDot(k, dot, 3, H - 2, 5.3);
  sightDot(k, dot, 3, H - 2, -5.3);
  return k.build();
}

/** Plate that fills the optic cut when no dot is fitted. */
export function opticCoverPlate(): PartGeo {
  return new Kit()
    .add(
      "slide",
      extrudeZY(
        poly([
          [-12.75, 8.05],
          [12.75, 8.05],
          [12.75, 8.3],
          [10.6, 10.5],
          [-10.6, 10.5],
          [-12.75, 8.3],
        ]),
        PISTOL.DECK_X0 + 0.15,
        PISTOL.DECK_X1 - 0.15,
        0.3
      )
    )
    .add(
      "steel",
      cylY(1.7, 10.3, 10.75, 22, 6, 10),
      cylY(1.7, 10.3, 10.75, 22, -6, 10),
      cylY(1.7, 10.3, 10.75, 54, 6, 10),
      cylY(1.7, 10.3, 10.75, 54, -6, 10)
    )
    .build();
}

/* ------------------------------------------------------------------ */
/* barrel and recoil system                                            */
/* ------------------------------------------------------------------ */

export function barrel(threaded: boolean, protector: boolean): PartGeo {
  const pts: Pt[] = [
    [74, 4.55],
    [74, 7.2],
  ];
  if (threaded) {
    pts.push(
      [PISTOL.THREAD_X0, 7.2],
      [PISTOL.THREAD_X0, 6.35],
      [PISTOL.THREAD_X1 - 0.6, 6.35],
      [PISTOL.THREAD_X1, 5.8],
      [PISTOL.THREAD_X1, 4.55]
    );
  } else {
    pts.push([174.5, 7.2], [175.3, 6.4], [175.3, 4.55]);
  }
  pts.push([74, 4.55]);
  const k = new Kit().add(
    "barrel",
    latheX(pts, 0, 0, 36),
    // chamber block: the hood is what shows in the ejection port
    rbox(72, 106, -8.2, 10.2, -8.6, 8.6, 1.2),
    // locking lug and cam under the chamber
    extrudeXY(
      poly(
        [
          [76, -7.5],
          [100, -7.5],
          [98.5, -17.5],
          [89, -17.5],
          [85.5, -13],
          [78, -13],
        ],
        0.8
      ),
      -6.4,
      6.4,
      0.6
    )
  );
  // the bore swallows light: without this it mirrors the studio like a chrome tube
  k.add(
    "rubber",
    cylX(4.5, 80, (threaded ? PISTOL.THREAD_X1 : 175.3) - 3.5, 0, 0, 20)
  );
  if (threaded && protector) {
    const pp: Pt[] = [
      [PISTOL.THREAD_X0 + 0.4, 6.2],
      [PISTOL.THREAD_X0 + 0.4, 7.4],
    ];
    for (let x = PISTOL.THREAD_X0 + 1.2; x < PISTOL.THREAD_X1 - 1.4; x += 2.2) {
      pp.push([x, 8], [x + 1.3, 8], [x + 1.6, 7.5], [x + 1.9, 7.5]);
    }
    pp.push(
      [PISTOL.THREAD_X1 + 0.2, 7.6],
      [PISTOL.THREAD_X1 + 0.2, 6.2],
      [PISTOL.THREAD_X0 + 0.4, 6.2]
    );
    k.add("steel", latheX(pp, 0, 0, 28));
  }
  return k.build();
}

export function recoilSpring(): PartGeo {
  const y = PISTOL.SPRING_Y;
  return new Kit()
    .add(
      "steelBright",
      latheX(
        [
          [101, 0],
          [101, 4.4],
          [103.4, 4.4],
          [103.4, 2.4],
          [171, 2.4],
          [171, 2.75],
          [174.4, 2.75],
          [174.4, 0],
        ],
        y,
        0,
        16
      )
    )
    .add("steel", helixX(3.25, 0.62, 104.4, 170.6, 17, y, 0))
    .build();
}

export type PistolMuzzle = "comp" | "suppressor";

/** Front of a muzzle device, for placing whatever hangs under the frame. */
export const PISTOL_MUZZLE_END: Record<PistolMuzzle, number> = {
  comp: 203,
  suppressor: 296,
};

export function muzzleDevice(style: PistolMuzzle): PartGeo {
  const k = new Kit();
  if (style === "comp") {
    let body = extrudeZY(
      withHoles(
        poly([
          [-12.75, -9.5, 3],
          [12.75, -9.5, 3],
          [12.75, 8.3],
          [10.6, 10.5],
          [-10.6, 10.5],
          [-12.75, 8.3],
        ]),
        circle(0, 0, 5.2)
      ),
      174.9,
      PISTOL_MUZZLE_END.comp,
      0.8
    );
    body = cut(
      body,
      merge([box(181, 187, 2, 20, -6.2, 6.2), box(192, 198, 2, 20, -6.2, 6.2)])
    );
    k.add("black", body);
    k.add(
      "steel",
      cylY(1.6, -10.2, -8.6, 184, 0, 8),
      cylY(1.6, -10.2, -8.6, 195, 0, 8)
    );
  } else {
    const x0 = PISTOL.THREAD_X0 + 0.4;
    const x1 = PISTOL_MUZZLE_END.suppressor;
    const pts: Pt[] = [
      [x0, 5],
      [x0, 13.6],
      [x0 + 19, 13.6],
      [x0 + 21.5, 18.8],
    ];
    for (let x = x0 + 25; x < x0 + 42; x += 3.4) {
      pts.push([x, 18.8], [x + 0.7, 18.1], [x + 1.7, 18.1], [x + 2.4, 18.8]);
    }
    pts.push([x1 - 3, 18.8], [x1, 17], [x1, 5.2], [x0, 5]);
    k.add("black", latheX(pts, 0, 0, 44));
  }
  return k.build();
}

/* ------------------------------------------------------------------ */
/* frame                                                               */
/* ------------------------------------------------------------------ */

/** Magazine tunnel through the grip, used as a cutter. */
function wellPrism(
  halfWidth: number,
  s0: number,
  s1: number,
  d0 = 8.4,
  d1 = 41.6
) {
  return extrudeXY(
    poly([gripPt(s0, d0), gripPt(s1, d0), gripPt(s1, d1), gripPt(s0, d1)]),
    -halfWidth,
    halfWidth
  );
}

export function frame(): PartGeo {
  // upper frame: dust cover, rails, the block the fire control parts sit in
  let upper = extrudeXY(
    poly(
      [
        [168, -14.8, 0],
        [168, -22.5, 1.5],
        [120, -22.5, 0],
        [116, -30.5, 2.5],
        [12, -30.5, 0],
        [6, -22, 0],
        [6, -14.8, 0],
      ],
      1
    ),
    -13.25,
    13.25,
    1.1
  );
  upper = cut(upper, box(2, 164, -24, -5, -9, 9)); // slide channel
  upper = cut(upper, wellPrism(11.6, -24, 30));

  // grip: wide and well rounded, so it only runs where the frame is thick
  let grip = extrudeXY(
    poly(
      [
        [3, -15.4, 2],
        [56, -15.4, 3],
        [70.5, -25.5, 4],
        gripPt(-6, 0),
        [...gripPt(78, 0), 4] as [number, number, number],
        [...gripPt(78, 49.5), 5] as [number, number, number],
        gripPt(58, 51),
        gripPt(38, 51),
        gripPt(20, 49.5),
        [9, -33.5, 8],
        [3, -27.5, 5],
      ],
      6
    ),
    -15,
    15,
    5,
    3
  );
  grip = cut(grip, wellPrism(11.6, -24, 96));
  // pocket at the back for the trigger housing
  grip = cut(grip, box(0, 28, -24.8, -10, -9, 9));

  // tang: carries the backstrap up into the beavertail over the web of the hand
  let tang = extrudeXY(
    poly(
      [
        [16, -15.4, 0],
        [-11.2, -15.4, 1.2],
        [-13.6, -18.4, 2.2],
        [-6, -22.2, 7],
        [2.5, -28, 7],
        [8, -33.6, 0],
        [16, -33.6, 0],
      ],
      3
    ),
    -12.9,
    12.9,
    2.4,
    2
  );
  tang = cut(tang, box(-2, 17, -24.8, -10, -9, 9));

  // trigger guard, undercut where it meets the front strap
  const guard = extrudeXY(
    withHoles(
      poly(
        [
          [110, -26, 0],
          [110.5, -53, 5],
          [105, -61.5, 6],
          [76, -61.5, 10],
          [65, -60, 4],
          [56, -60.5, 0],
          [56, -40, 0],
          [62, -26, 0],
        ],
        3
      ),
      poly(
        [
          [70.5, -31.5, 3],
          [103, -31.5, 3],
          [105.5, -35, 2],
          [105, -51, 4],
          [101, -55, 4],
          [66, -55, 3],
          [60.2, -52.5, 0],
          [66.5, -36, 0],
        ],
        3
      )
    ),
    -8,
    8,
    2.4,
    2
  );

  // side panels, a hair proud of the grip, where the texture goes
  const panel = extrudeXY(
    poly(
      [
        gripPt(10, 8.5),
        gripPt(71, 8.5),
        gripPt(71, 42.5),
        gripPt(28, 43),
        gripPt(10, 35),
      ],
      5
    ),
    -15.3,
    15.3,
    0.35
  );

  // grooves across the front strap and backstrap for purchase
  const grooves: THREE.BufferGeometry[] = [];
  for (let sv = 24; sv < 72; sv += 4.2) {
    grooves.push(
      extrudeXY(
        poly([
          gripPt(sv, -0.55),
          gripPt(sv + 1.7, -0.55),
          gripPt(sv + 2.3, 1.5),
          gripPt(sv - 0.6, 1.5),
        ]),
        -9.4,
        9.4,
        0.4
      )
    );
    if (sv > 37 && sv < 60) {
      grooves.push(
        extrudeXY(
          poly([
            gripPt(sv - 0.6, 49),
            gripPt(sv + 2.3, 49),
            gripPt(sv + 1.7, 51.55),
            gripPt(sv, 51.55),
          ]),
          -9.4,
          9.4,
          0.4
        )
      );
    }
  }

  return new Kit()
    .add(
      "frame",
      upper,
      grip,
      tang,
      guard,
      panel,
      grooves,
      // index pads for the support-hand thumb
      bothSides(rbox(121, 143, -21.4, -16.8, 12.9, 13.8, 0.5)),
      picatinny(PISTOL.RAIL_X0, PISTOL.RAIL_X1, -PISTOL.RAIL_Y, {
        roll: 180,
        phase: 5,
        neck: 9,
      })
    )
    .build();
}

export function lockingBlock(): PartGeo {
  return new Kit()
    .add(
      "steel",
      rbox(76, 104, -24, -17.8, -6.8, 6.8, 1),
      rbox(96, 104, -24, -13.5, -6.8, 6.8, 1)
    )
    .build();
}

export function triggerHousing(): PartGeo {
  return new Kit()
    .add("polymer", rbox(3, 27, -24.6, -15.2, -8.4, 8.4, 1.2))
    .add(
      "steelBright",
      extrudeXY(
        poly([
          [20, -15.2],
          [28, -15.2],
          [32.5, -8],
          [30.5, -7.4],
          [26, -13.4],
          [20, -13.4],
        ]),
        -7.7,
        -6.5,
        0.2
      ),
      // connector on the right-hand side
      extrudeXY(
        poly([
          [10, -15.2],
          [24, -15.2],
          [25.5, -12.6],
          [10, -13.6],
        ]),
        6.6,
        7.6,
        0.2
      )
    )
    .build();
}

export function trigger(flat: boolean, tab: MatKey): PartGeo {
  const blade: Pt[] = flat
    ? [
        [86.4, -29],
        [84.9, -50.4],
        [86.6, -52.4],
        [81.2, -52],
        [80.6, -44],
        [81.4, -29],
      ]
    : [
        [86.6, -29],
        [85, -37],
        [84.2, -44],
        [86.4, -51],
        [82.2, -51.6],
        [79.6, -44],
        [80.2, -37],
        [81.6, -29],
      ];
  const safety: Pt[] = flat
    ? [
        [86.6, -33],
        [85.4, -49.4],
        [87.2, -50.4],
        [88.2, -33.6],
      ]
    : [
        [86, -33.5],
        [84.6, -43],
        [86, -50],
        [87.6, -49.4],
        [86.4, -43],
        [87.6, -34],
      ];
  return new Kit()
    .add(
      flat ? "steel" : "polymer",
      extrudeXY(poly(blade, flat ? 0.8 : 1.6), -3.7, 3.7, 1.1, 2)
    )
    .add(tab, extrudeXY(poly(safety, 0.5), -0.85, 0.85, 0.25))
    .build();
}

export function triggerBar(): PartGeo {
  return new Kit()
    .add(
      "steelBright",
      extrudeXY(
        poly(
          [
            [86, -22.4],
            [86, -26.6],
            [50, -25],
            [30, -21.6],
            [24, -16.8],
            [28.5, -16.4],
            [34, -20],
            [50, -22.4],
          ],
          0.8
        ),
        10.85,
        11.55,
        0.25
      ),
      // cruciform sear that holds the striker
      box(24, 30, -17.6, -15.6, -1.6, 11)
    )
    .build();
}

export function slideStop(): PartGeo {
  const k = new Kit().add(
    "steel",
    extrudeXY(
      poly(
        [
          [58, -15.6],
          [68, -15.6],
          [74, -17.2],
          [106, -17.2],
          [106, -20],
          [72, -20],
          [60, -19.2],
        ],
        0.8
      ),
      -14.4,
      -13.3,
      0.35
    ),
    rbox(58, 68, -19.2, -15.1, -15.7, -13.3, 0.7),
    cylZ(1.9, -13.4, 6, 104, -18.6, 10)
  );
  for (let x = 59.4; x < 67; x += 2.1)
    k.add("steel", box(x, x + 0.9, -18.6, -15.6, -16.1, -15.5));
  return k.build();
}

export function slideLock(): PartGeo {
  const k = new Kit().add(
    "steel",
    box(108.6, 114.4, -21.6, -18.8, -14.5, 14.5)
  );
  for (const z of [13.3, -14.9]) {
    k.add("steel", rbox(107.8, 115.2, -22.2, -18.2, z, z + 1.6, 0.5));
  }
  return k.build();
}

export function magCatch(): PartGeo {
  const k = new Kit().add(
    "polymer",
    rbox(53, 62.5, -46.6, -39, -17, -13.6, 1),
    box(54, 61.5, -45.6, -40, -13.8, 14.2)
  );
  for (let y = -45.4; y < -40; y += 1.9)
    k.add("polymer", box(54, 61.5, y, y + 0.8, -17.5, -16.9));
  return k.build();
}

export function framePins(): PartGeo {
  return new Kit()
    .add(
      "steel",
      cylZ(1.9, -13.7, 13.7, 88, -23, 12),
      cylZ(1.9, -13.7, 13.7, 97, -19.6, 12),
      cylZ(1.9, -15.35, 15.35, 14, -27.5, 12)
    )
    .build();
}

/* magazines ---------------------------------------------------------- */

/** How far down the grip the magazine body reaches for each capacity. */
const MAG_END: Record<number, number> = { 10: 78, 15: 78, 17: 94, 33: 176 };
/** Bottom of the grip, measured down the grip axis. */
const GRIP_END = 78;

/**
 * `pad` fits an extended base pad, which is what lets a flush magazine seat
 * through a flared magwell.
 */
export function magazine(rounds: number, pad: boolean): PartGeo {
  const end = MAG_END[rounds] ?? MAG_END[15];
  const TOP_Y = -18.5;
  const D0 = 9.4;
  const D1 = 40.6;
  const k = new Kit();
  k.add(
    "polymer",
    extrudeXY(
      poly(
        [
          gripPt(gripS(TOP_Y, D0), D0),
          gripPt(end, D0),
          gripPt(end, D1),
          gripPt(gripS(TOP_Y, D1), D1),
        ],
        1
      ),
      -10.7,
      10.7,
      1.6,
      2
    )
  );
  // witness holes up the spine
  for (let s = 20; s < Math.min(end, 76) - 8; s += 9) {
    const [x, y] = gripPt(s, D1 + 0.05);
    k.add("steel", cylZ(1.3, -1.2, 1.2, x, y, 8));
  }
  if (end > GRIP_END) {
    // sleeve that carries the grip's lines down a longer magazine
    const sleeveEnd = rounds === 17 ? end - 0.6 : GRIP_END + 16;
    k.add(
      "frame",
      extrudeXY(
        poly(
          [
            gripPt(GRIP_END + 0.6, 0.6),
            gripPt(sleeveEnd, 0.6),
            gripPt(sleeveEnd, 49),
            gripPt(GRIP_END + 0.6, 49),
          ],
          3
        ),
        -14.6,
        14.6,
        4.5,
        3
      )
    );
  }
  const plateEnd = end + (pad && end === GRIP_END ? 11.5 : 6.5);
  k.add(
    "polymer",
    extrudeXY(
      poly(
        [
          gripPt(end + 0.5, 4.5),
          gripPt(plateEnd, 3.5),
          gripPt(plateEnd, 47),
          gripPt(end + 0.5, 46),
        ],
        2.2
      ),
      -13.2,
      13.2,
      2,
      2
    )
  );
  // the top round, held under the feed lips
  const x0 = gripPt(gripS(TOP_Y, D1), D1)[0] + 2.2;
  k.add(
    "brass",
    latheX(
      [
        [x0, 0],
        [x0, 4.7],
        [x0 + 1.2, 4.95],
        [x0 + 19.1, 4.83],
        [x0 + 19.1, 0],
      ],
      TOP_Y + 1.2,
      2.4,
      18
    )
  );
  k.add(
    "copper",
    latheX(
      [
        [x0 + 18.9, 0],
        [x0 + 18.9, 4.5],
        [x0 + 22.5, 4.3],
        [x0 + 26.4, 3],
        [x0 + 28.8, 1.3],
        [x0 + 29.6, 0],
      ],
      TOP_Y + 1.2,
      2.4,
      18
    )
  );
  return k.build();
}

/** Flared funnel that bolts to the bottom of the grip. */
export function magwell(): PartGeo {
  let body = extrudeXY(
    poly(
      [
        [...gripPt(69, -2), 2] as [number, number, number],
        [...gripPt(87, -7.5), 4] as [number, number, number],
        [...gripPt(87, 57), 4] as [number, number, number],
        [...gripPt(69, 51.6), 2] as [number, number, number],
      ],
      3
    ),
    -18,
    18,
    4,
    2
  );
  body = cut(body, wellPrism(12.4, 56, 100, 6.4, 43.6));
  const [sx, sy] = gripPt(78, 53.4);
  return new Kit()
    .add("black", body)
    .add("steel", cylZ(2, -3, 3, sx, sy, 10))
    .build();
}
