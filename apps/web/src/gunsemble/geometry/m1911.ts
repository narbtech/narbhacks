/**
 * Government-size 1911 in .45 ACP: part geometry.
 *
 * Datum: x = 0 is the rear face of the slide and +X points at the muzzle, the
 * bore is y = 0 / z = 0, +Z is the shooter's right. The slide is 207 long and
 * 23 wide and runs from y = -19.5 to y = 11.2; the frame's rails meet it at
 * y = -19.6 and the breech face is at x = 80.
 *
 * The grip is laid out along the 1911's straight 18 degree grip axis from G0,
 * the top of the front strap: `gripPt(s, d)` is s mm down that axis and d mm
 * back from the front strap (the backstrap is at d = 47). Parts that follow
 * the grip are drawn in a local frame (a = -d, b = -s) and carried onto it
 * with GRIP_M. The hammer is modelled cocked. Proportions follow the real
 * pattern so sights, optics, lights and magazines line up; these are
 * stand-in models, not CAD.
 */
import {
  box,
  circle,
  cut,
  cylX,
  cylY,
  cylZ,
  deg,
  extrudeXY,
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
  rbox,
  rotZ,
  THREE,
  tr,
  withHoles,
} from "./kit";

type P3 = [number, number, number];

export const GOVT = {
  SLIDE_LEN: 207,
  SLIDE_TOP: 11.2,
  SLIDE_BOTTOM: -19.5,
  BREECH_X: 80,
  /** Milled optic deck: surface height and extent. */
  DECK_Y: 6.6,
  DECK_X0: 20,
  DECK_X1: 64,
  /** Recoil spring axis. */
  SPRING_Y: -14.2,
  FRAME_TOP: -19.6,
  FRAME_FRONT: 184,
  /** Accessory rail on the railed frame: y of its mounting face and extent. */
  RAIL_Y: -40,
  RAIL_X0: 118,
  RAIL_X1: 182,
  /** Front of the trigger guard: lights tuck up against it. */
  GUARD_FRONT: 114.5,
  /** Barrel crown, and the end of the threads on a threaded barrel. */
  MUZZLE_X: 207.4,
  THREAD_X1: 221,
  /** Grip angle from vertical, degrees. */
  RAKE: 18,
  HAMMER_PIVOT: [8, -24.5] as Pt,
  SAFETY_PIVOT: [2, -22.8] as Pt,
  STOP_PIN: [104, -27] as Pt,
  SEAR_PIN: [17, -30] as Pt,
  /** Distance down the grip axis to the bottom of the frame. */
  GRIP_END: 88,
};

const SIN = Math.sin(deg(GOVT.RAKE));
const COS = Math.cos(deg(GOVT.RAKE));
/** Top of the front strap, where the trigger guard meets the grip. */
const G0: Pt = [62, -33.5];
/** Unit vector pointing down the grip (the way a magazine drops out). */
export const GRIP_AXIS: Pt = [-SIN, -COS];

/** Point `s` mm down the grip axis from G0 and `d` mm back from the front strap. */
export function gripPt(s: number, d: number): Pt {
  return [G0[0] - SIN * s - COS * d, G0[1] - COS * s + SIN * d];
}
const gp = (s: number, d: number, r = 0): P3 => {
  const [x, y] = gripPt(s, d);
  return [x, y, r];
};
/** Distance down the grip at which the line `d` back from the front strap crosses height y. */
export const gripS = (y: number, d: number) => (G0[1] + SIN * d - y) / COS;
/** Point at height y on the line d back from the front strap. */
const atY = (y: number, d: number, r = 0): P3 => gp(gripS(y, d), d, r);

/** Carries the grip's local frame (a = -d, b = -s) onto the gun. */
const GRIP_M = new THREE.Matrix4()
  .makeTranslation(G0[0], G0[1], 0)
  .multiply(new THREE.Matrix4().makeRotationZ(deg(-GOVT.RAKE)));

function inside(p: Pt, poly: Pt[]): boolean {
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (
      yi > p[1] !== yj > p[1] &&
      p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi
    )
      hit = !hit;
  }
  return hit;
}

const xy = (pts: P3[]): Pt[] => pts.map(([x, y]) => [x, y]);

/* ------------------------------------------------------------------ */
/* slide assembly                                                      */
/* ------------------------------------------------------------------ */

/** Slide cross-section, drawn as [z, y]: flat sides rolling into a rounded top. */
const SECTION: P3[] = [
  [-11.5, -19.5, 0.5],
  [11.5, -19.5, 0.5],
  [11.5, 4.5, 2],
  [10.2, 8.4, 2],
  [7.4, 10.6, 2],
  [3.5, 11.2, 2],
  [-3.5, 11.2, 2],
  [-7.4, 10.6, 2],
  [-10.2, 8.4, 2],
  [-11.5, 4.5, 2],
];

export type SlideStyle = "gi" | "modern" | "optic";

export function slide(style: SlideStyle): PartGeo {
  const G = GOVT;
  let body = extrudeZY(poly(SECTION), 0, G.SLIDE_LEN, 0.8, 2);
  // barrel and spring cavity ahead of the breech face, hammer notch at the back
  body = cut(
    body,
    merge([
      box(G.BREECH_X, 186, -19.8, 9.8, -9.8, 9.8),
      box(-1, 12, -19.8, -14, -4.5, 4.5),
    ])
  );
  // channel the disconnector, magazine lips and top round ride in
  body = cut(body, box(11.5, 80.5, -19.8, -6.3, -8, 8));
  // bushing and recoil plug bores through the nose, firing pin and extractor tunnels
  body = cut(
    body,
    merge([
      cylX(9.68, 185, 209, 0, 0, 40),
      cylX(4.4, 185, 209, G.SPRING_Y, 0, 20),
      cylX(3.2, -1, 81, 0, 0, 16),
      cylX(2.3, -1, 77, 4, 5.6, 12),
    ])
  );

  const cs: THREE.BufferGeometry[] = [];
  const both = (g: THREE.BufferGeometry) => {
    cs.push(g, mirrorZ(g));
  };
  // ejection port: GI is small, modern slides lower it to throw brass clear
  cs.push(
    style === "gi"
      ? box(79, 116.5, -1, 20, 4.6, 20)
      : box(77.5, 117, -5, 20, 4.6, 20)
  );
  cs.push(box(5, 15, 8.4, 14, -14, 14)); // rear sight dovetail
  cs.push(box(186, 196, 9.6, 14, -7.4, 7.4)); // front sight dovetail
  cs.push(box(-1, 4.2, -13, 3.5, -6.4, 6.4)); // firing pin stop slot
  cs.push(box(80.5, 93, -19.8, -16.8, -13, -9.4)); // slide stop notch, left
  if (style === "gi") {
    // fine vertical grooves, as on the original pattern
    for (let i = 0; i < 18; i++) {
      const x = 6 + i * 1.75;
      both(box(x, x + 0.85, -17.5, 3.5, 10.6, 12.5));
    }
  } else {
    for (let i = 0; i < 9; i++) {
      const x = 7 + i * 3.4;
      both(box(x, x + 1.7, -17.5, 3.5, 10.4, 12.5));
    }
    for (let i = 0; i < 8; i++) {
      const x = 150 + i * 3.4;
      both(box(x, x + 1.7, -17.5, 3.5, 10.4, 12.5));
    }
  }
  if (style === "optic") {
    cs.push(box(G.DECK_X0, G.DECK_X1, G.DECK_Y, 14, -14, 14));
  }
  body = cut(body, merge(cs));
  return new Kit().add("slide", body).build();
}

/** Plate that fills the optic cut when no dot is fitted. */
export function opticCoverPlate(): PartGeo {
  const G = GOVT;
  return new Kit()
    .add(
      "slide",
      extrudeZY(
        poly(
          [
            [-10.75, G.DECK_Y + 0.05, 0],
            [10.75, G.DECK_Y + 0.05, 0],
            [10.2, 8.4, 1.5],
            [7.4, 10.6, 2],
            [3.5, 11.2, 2],
            [-3.5, 11.2, 2],
            [-7.4, 10.6, 2],
            [-10.2, 8.4, 1.5],
          ],
          0
        ),
        G.DECK_X0 + 0.15,
        G.DECK_X1 - 0.15,
        0.3
      )
    )
    .add(
      "steel",
      cylY(1.7, 10.9, 11.35, 26, 0, 10),
      cylY(1.7, 10.9, 11.35, 58, 0, 10)
    )
    .build();
}

export function firingPinStop(): PartGeo {
  return new Kit()
    .add("slide", rbox(-0.3, 4.1, -12.8, 3.2, -6.25, 6.25, 0.6))
    .add("steelBright", cylX(1.5, -0.55, 0, 0, 0, 14))
    .build();
}

export function firingPin(): PartGeo {
  return new Kit()
    .add(
      "steelBright",
      latheX(
        [
          [1, 0],
          [1, 1.45],
          [12, 1.45],
          [12, 2.7],
          [15, 2.7],
          [15, 1.9],
          [64, 1.9],
          [66, 1.15],
          [79.4, 1.15],
          [80, 0.6],
          [80, 0],
        ],
        0,
        0,
        16
      )
    )
    .add("steel", helixX(2.55, 0.38, 16, 64, 19))
    .build();
}

export function extractor(): PartGeo {
  return new Kit()
    .add(
      "slide",
      cylX(2.15, -0.15, 76, 4, 5.6, 14),
      // claw that snaps over the case rim
      rbox(73.5, 80.6, 1.4, 5.4, 3.5, 6.8, 0.5)
    )
    .build();
}

/* sights -------------------------------------------------------------- */

export type SightStyle = "gi" | "novak" | "fiber" | "supp";

/** Height of the sight tops for each style. */
const SIGHT_TOP: Record<SightStyle, number> = {
  gi: 15.2,
  novak: 17,
  fiber: 17.6,
  supp: 21.2,
};

function dots(
  k: Kit,
  kind: "white" | "tritium",
  x: number,
  y: number,
  zs: number[]
) {
  for (const z of zs) {
    if (kind === "white") k.add("white", cylX(1, x - 0.3, x + 0.3, y, z, 14));
    else {
      k.add(
        "white",
        latheX(
          [
            [x - 0.35, 0.75],
            [x - 0.35, 1.3],
            [x + 0.3, 1.3],
            [x + 0.3, 0.75],
          ],
          y,
          z,
          16
        )
      );
      k.add("tritium", cylX(0.78, x - 0.4, x + 0.3, y, z, 12));
    }
  }
}

export function frontSight(style: SightStyle): PartGeo {
  const H = SIGHT_TOP[style];
  // every style is shown in a dovetail blank so the slide cut is always filled
  const k = new Kit().add("slide", box(186, 196, 9.6, 11.05, -7.3, 7.3));
  if (style === "gi") {
    k.add(
      "steel",
      extrudeXY(
        poly(
          [
            [188.5, 10.9],
            [195, 10.9],
            [194.2, H],
            [189.4, H],
          ],
          0.3
        ),
        -1.25,
        1.25,
        0.2
      )
    );
  } else if (style === "fiber") {
    // the blade is split along the top to cradle a red light-pipe
    const blade = (z0: number, z1: number, top: number) =>
      extrudeXY(
        poly(
          [
            [186.6, 10.9],
            [195.6, 10.9],
            [195, top],
            [187.4, top],
          ],
          0.3
        ),
        z0,
        z1,
        0.15
      );
    k.add(
      "steel",
      blade(-1.6, 1.6, H - 2.1),
      blade(-1.6, -0.95, H),
      blade(0.95, 1.6, H)
    );
    k.add("red", cylX(0.92, 187.4, 195.2, H - 1.15, 0, 12));
  } else {
    k.add(
      "steel",
      extrudeXY(
        poly(
          [
            [186.6, 10.9],
            [195.6, 10.9],
            [194.6, H],
            [188, H],
          ],
          0.4
        ),
        -1.7,
        1.7,
        0.3
      )
    );
    dots(k, style === "supp" ? "tritium" : "white", 187.7, H - 2, [0]);
  }
  return k.build();
}

/** Rear sight with a square notch, built from three blocks rather than a boolean. */
function notched(
  x0: number,
  x1: number,
  top: number,
  half: number,
  notch: number,
  depth: number,
  front: number
): THREE.BufferGeometry[] {
  // side profile: rear face vertical, front face sloping down to `front`
  const side = (z0: number, z1: number, t: number) =>
    extrudeXY(
      poly(
        [
          [x0, 8.4, 0],
          [x1, 8.4, 0],
          [x1, front, 1],
          [x0 + (x1 - x0) * 0.35, t, 1],
          [x0, t, 0.4],
        ],
        0
      ),
      z0,
      z1,
      0.4
    );
  return [
    side(notch, half, top),
    side(-half, -notch, top),
    side(-notch, notch, top - depth),
  ];
}

export function rearSight(style: SightStyle): PartGeo {
  const H = SIGHT_TOP[style];
  const k = new Kit();
  if (style === "gi") {
    k.add("steel", notched(6, 14, H - 0.5, 8.6, 1.2, 1.6, 11.6));
    k.add("steel", box(5, 15, 8.4, 10.6, -9.6, 9.6));
  } else if (style === "novak") {
    // the classic low-mount wedge: snag-free front ramp
    k.add("steel", notched(4.6, 16.8, H, 9.6, 1.5, 2.6, 10.2));
    dots(k, "white", 4.3, H - 1.9, [4.4, -4.4]);
  } else if (style === "fiber") {
    // adjustable target rear: a body in the dovetail carrying a sprung leaf
    k.add(
      "steel",
      extrudeXY(
        poly(
          [
            [4.6, 8.4, 0],
            [16.8, 8.4, 0],
            [16.8, 11.2, 1],
            [13, 14.2, 1],
            [4.6, 14.2, 0.6],
          ],
          0
        ),
        -9.8,
        9.8,
        0.4
      ),
      notched(4.2, 11, H, 9.2, 1.4, 2.2, 14.6)
    );
    k.add(
      "steelBright",
      cylY(1.25, 14, 15.1, 13.6, 0, 10),
      cylZ(1.1, 9.2, 10.3, 8, 15.6, 10)
    );
  } else {
    k.add("steel", notched(4.6, 15.8, H, 9.8, 1.8, 3.4, 14));
    dots(k, "tritium", 4.3, H - 2.1, [5.3, -5.3]);
  }
  return k.build();
}

/* ------------------------------------------------------------------ */
/* barrel and recoil system                                            */
/* ------------------------------------------------------------------ */

export function barrel(
  threaded: boolean,
  protector: boolean,
  mat: MatKey
): PartGeo {
  const G = GOVT;
  const end = threaded ? G.THREAD_X1 : G.MUZZLE_X;
  const pts: Pt[] = [
    [80, 5.75],
    [80, 8.1],
    [81, 8.6],
    [101, 8.6],
    [103.5, 7.7],
    [150, 7.45],
    [G.MUZZLE_X + (threaded ? 1 : 0), 7.35],
  ];
  if (threaded) {
    pts.push(
      [208.4, 7.0],
      [G.THREAD_X1 - 0.6, 7.0],
      [G.THREAD_X1, 6.4],
      [G.THREAD_X1, 5.75]
    );
  } else {
    pts.push([G.MUZZLE_X, 6.4], [G.MUZZLE_X - 0.5, 5.75]);
  }
  pts.push([80, 5.75]);
  const k = new Kit().add(
    mat,
    latheX(pts, 0, 0, 36),
    // hood: the square-backed block that shows in the ejection port
    rbox(80, 99.5, 3, 9.35, -5.6, 5.6, 1),
    // locking lugs that ride in grooves in the slide's roof
    rbox(101, 106, 6, 9.55, -4.6, 4.6, 0.6),
    rbox(109, 114, 6, 9.55, -4.6, 4.6, 0.6),
    // lower lug the link hangs from
    extrudeXY(
      poly(
        [
          [88, -6],
          [106, -6],
          [106, -13.5],
          [102.5, -17],
          [92.5, -17],
          [88, -12.5],
        ],
        1
      ),
      -4.4,
      4.4,
      0.5
    )
  );
  // swinging link: it pulls the breech down out of the slide as the slide recoils
  k.add(
    "steel",
    extrudeXY(
      withHoles(
        poly(
          [
            [99, -11],
            [104, -11],
            [107.2, -27],
            [104, -30.2],
            [100.8, -27],
          ],
          1.6
        ),
        circle(101.6, -13, 1.1)
      ),
      -2.1,
      2.1,
      0.3
    ),
    cylZ(1.3, -4.6, 4.6, 101.6, -13, 10)
  );
  // the bore swallows light: without this it mirrors the studio like a chrome tube
  k.add("rubber", cylX(5.6, 84, end - 2.5, 0, 0, 20));
  if (threaded && protector) {
    const pp: Pt[] = [
      [208.6, 6.8],
      [208.6, 8.2],
    ];
    for (let x = 209.6; x < G.THREAD_X1 - 0.6; x += 1.6) {
      pp.push([x, 8.6], [x + 0.8, 8.6], [x + 1.6, 8.2]);
    }
    pp.push([G.THREAD_X1 + 0.6, 8.2], [G.THREAD_X1 + 0.6, 6.8], [208.6, 6.8]);
    k.add("steel", latheX(pp, 0, 0, 28));
  }
  return k.build();
}

export function bushing(): PartGeo {
  return new Kit()
    .add(
      "slide",
      latheX(
        [
          [197, 7.45],
          [197, 9.62],
          [207.2, 9.62],
          [207.7, 9.2],
          [207.7, 7.45],
          [197, 7.45],
        ],
        0,
        0,
        40
      ),
      // finger that holds the recoil plug in
      rbox(205.2, 207.6, -11.4, -8.4, -3.2, 3.2, 0.5)
    )
    .build();
}

export function recoilSpring(): PartGeo {
  return new Kit()
    .add("steel", helixX(3.8, 0.6, 114.5, 203.6, 24, GOVT.SPRING_Y, 0))
    .build();
}

export function springGuide(): PartGeo {
  return new Kit()
    .add(
      "steelBright",
      latheX(
        [
          [111, 0],
          [111, 5.3],
          [113.6, 5.3],
          [113.6, 2.2],
          [150, 2.2],
          [150.8, 1.5],
          [150.8, 0],
        ],
        GOVT.SPRING_Y,
        0,
        20
      )
    )
    .build();
}

export function springPlug(): PartGeo {
  return new Kit()
    .add(
      "slide",
      latheX(
        [
          [194, 0],
          [194, 3.5],
          [190, 3.5],
          [190, 4.3],
          [204.4, 4.3],
          [205, 3.7],
          [205, 0],
        ],
        GOVT.SPRING_Y,
        0,
        24
      )
    )
    .build();
}

export type M1911Muzzle = "comp" | "osprey" | "obsidian";

export function muzzleDevice(style: M1911Muzzle): PartGeo {
  const k = new Kit();
  const x0 = 208.6;
  if (style === "comp") {
    let body = latheX(
      [
        [x0, 6.2],
        [x0, 9.1],
        [x0 + 1, 9.8],
        [244, 9.8],
        [245.2, 8.8],
        [245.2, 6.4],
        [x0, 6.2],
      ],
      0,
      0,
      40
    );
    // three ports venting up to hold the muzzle down
    body = cut(
      body,
      merge([
        box(219, 223.8, 2.5, 14, -3.4, 3.4),
        box(227.6, 232.4, 2.5, 14, -3.4, 3.4),
        box(236.2, 241, 2.5, 14, -3.4, 3.4),
      ])
    );
    k.add("black", body);
  } else if (style === "osprey") {
    // eccentric body: the bulk hangs below the bore so the sights stay clear
    const x1 = 372;
    k.add(
      "black",
      extrudeZY(
        withHoles(
          poly(
            [
              [-15.6, -26, 7],
              [15.6, -26, 7],
              [15.6, 10.4, 6],
              [-15.6, 10.4, 6],
            ],
            0
          ),
          circle(0, 0, 6.4)
        ),
        x0 + 14,
        x1,
        1.6,
        2
      ),
      latheX(
        [
          [x0, 6],
          [x0, 10.5],
          [x0 + 15, 10.5],
          [x0 + 15, 6],
          [x0, 6],
        ],
        0,
        0,
        28
      )
    );
    k.add("steel", cylZ(2.2, 15.2, 16.4, x1 - 12, -8, 12));
  } else {
    const x1 = 386;
    const pts: Pt[] = [
      [x0, 6],
      [x0, 11.2],
      [x0 + 9, 11.2],
      [x0 + 11, 17.6],
    ];
    for (let x = x0 + 16; x < x0 + 40; x += 4) {
      pts.push([x, 17.6], [x + 0.8, 16.9], [x + 2.2, 16.9], [x + 3, 17.6]);
    }
    pts.push([x1 - 3, 17.6], [x1, 15.6], [x1, 6.4], [x0, 6]);
    k.add("black", latheX(pts, 0, 0, 44));
  }
  return k.build();
}

/** Front of each muzzle device, for placing what hangs under the frame. */
export const MUZZLE_END: Record<M1911Muzzle, number> = {
  comp: 245.2,
  osprey: 372,
  obsidian: 386,
};

/* ------------------------------------------------------------------ */
/* frame                                                               */
/* ------------------------------------------------------------------ */

/** Magazine tunnel through the grip, used as a cutter. */
function wellPrism(
  half: number,
  s0: number,
  s1: number,
  d0: number,
  d1: number
) {
  return extrudeXY(
    poly([gripPt(s0, d0), gripPt(s1, d0), gripPt(s1, d1), gripPt(s0, d1)]),
    -half,
    half
  );
}

export function frame(railed: boolean): PartGeo {
  const G = GOVT;
  const dust = railed ? -33.5 : -31.5;
  const outline: P3[] = [
    [-3.5, G.FRAME_TOP, 0.8],
    [G.FRAME_FRONT, G.FRAME_TOP, 0.6],
    [G.FRAME_FRONT, dust, railed ? 1.2 : 3.5],
    [G.GUARD_FRONT, dust, 0],
    [G.GUARD_FRONT - 2, -33.5, 0],
    gp(0, 0, 0),
    gp(G.GRIP_END, 0, 2.5),
    gp(G.GRIP_END, 43, 1.5),
    atY(-30.2, 43, 2),
    // tang: arches over the web of the hand and carries the grip safety
    [14, -27.6, 3],
    [8, -25.6, 3],
    [2, -24.6, 2],
    [-3, -23, 1.5],
    [-4.6, -20.8, 0.8],
  ];
  let body = extrudeXY(poly(outline), -11, 11, 1, 2);
  body = cut(
    body,
    merge([
      wellPrism(7.6, -30, 95, 5.5, 40.6),
      box(-6, 18, -36, -19, -3.9, 3.9), // hammer slot
      box(70.5, 86, -37, -27, -4.4, 4.4), // trigger slot
    ])
  );

  const guard = extrudeXY(
    withHoles(
      poly(
        [
          [66, -30, 0],
          [G.GUARD_FRONT, -30, 0],
          [G.GUARD_FRONT + 0.5, -55, 6],
          [108, -62.2, 6.5],
          [64, -62.2, 8],
          [50, -60, 0],
          [50, -30, 0],
        ],
        0
      ),
      poly(
        [
          [atY(-36.5, 0)[0], -36.5, 0],
          [108.5, -36.5, 3],
          [109, -51, 5],
          [103.5, -56.6, 5],
          [atY(-56.6, 0)[0], -56.6, 0],
        ],
        0
      )
    ),
    -5.2,
    5.2,
    1.5,
    2
  );

  const k = new Kit().add("metal", body, guard);
  if (railed) {
    k.add(
      "metal",
      picatinny(G.RAIL_X0, G.RAIL_X1, -G.RAIL_Y, {
        roll: 180,
        phase: 3,
        neck: 6.6,
      })
    );
  }
  return k.build();
}

export function slideStop(): PartGeo {
  const [px, py] = GOVT.STOP_PIN;
  const k = new Kit().add(
    "metal",
    extrudeXY(
      poly(
        [
          [62, -21.2, 1.5],
          [80, -20, 0.5],
          [81, -17.4, 0.6],
          [91, -17.4, 0.6],
          [93, -20, 0.5],
          [100, -21.6, 2],
          [106.5, -21.8, 3],
          [109.6, -26, 3],
          [108.4, -30.5, 3],
          [103.5, -32.6, 3],
          [97, -30.2, 3],
          [80, -27.6, 2],
          [66, -27.2, 2],
          [62, -25.4, 1.5],
        ],
        0
      ),
      -12.9,
      -11,
      0.45,
      2
    ),
    cylZ(1.95, -11.2, 11.15, px, py, 14)
  );
  // grooves across the thumb pad
  for (let x = 63.4; x < 73; x += 1.8)
    k.add("metal", box(x, x + 0.8, -26.4, -21.8, -13.25, -12.6));
  return k.build();
}

export function thumbSafety(): PartGeo {
  const [px, py] = GOVT.SAFETY_PIVOT;
  return new Kit()
    .add(
      "metal",
      extrudeXY(
        poly(
          [
            [-2.4, -20.8, 2],
            [10, -20.3, 1],
            [24, -20.3, 1],
            [32, -20.6, 1.5],
            [35.2, -22.6, 1.4],
            [33, -25.2, 1.5],
            [22, -26.4, 2],
            [10, -27.6, 3],
            [4, -27.6, 3],
            [-2.4, -25.4, 2],
          ],
          0
        ),
        -12.7,
        -11,
        0.45,
        2
      ),
      // the shelf the thumb rides on
      extrudeXY(
        poly(
          [
            [20, -20.3],
            [34.6, -20.6],
            [35.6, -22.6],
            [33.4, -24.2],
            [22, -24.6],
          ],
          1
        ),
        -15,
        -12.4,
        0.6,
        2
      ),
      cylZ(2, -11.2, 9.6, px, py, 14)
    )
    .build();
}

export function plungerTube(): PartGeo {
  return new Kit()
    .add(
      "metal",
      latheX(
        [
          [37, 0],
          [37, 2.1],
          [37.6, 2.45],
          [60.4, 2.45],
          [61, 2.1],
          [61, 0],
        ],
        -22.4,
        -13.3,
        20
      ),
      // staking feet
      box(39, 43, -23.8, -21, -12.5, -10.95),
      box(55, 59, -23.8, -21, -12.5, -10.95)
    )
    .add(
      "steelBright",
      cylX(1.25, 35.6, 37.1, -22.4, -13.3, 12),
      cylX(1.25, 60.9, 62.4, -22.4, -13.3, 12)
    )
    .build();
}

/** Centre of the magazine catch button, just above the left grip panel. */
export const CATCH_AT: Pt = (() => {
  const [x, y] = atY(-37, 7);
  return [x, y];
})();

export function magCatch(): PartGeo {
  const [cx, cy] = CATCH_AT;
  const k = new Kit().add(
    "metal",
    cylZ(4.4, -13.3, -10.9, cx, cy, 28),
    box(cx - 2.6, cx + 2.6, cy - 2.3, cy + 2.3, -11, -7.5),
    box(cx - 2.6, cx + 2.6, cy - 2.3, cy + 2.3, 7.5, 9.2)
  );
  // checkering on the button face
  for (let i = -3; i <= 3; i++) {
    const w = Math.sqrt(Math.max(16 - (i * 1.2) ** 2, 0)) * 0.95;
    k.add(
      "metal",
      box(cx - w, cx + w, cy + i * 1.2 - 0.3, cy + i * 1.2 + 0.3, -13.65, -13.2)
    );
  }
  return k.build();
}

export function gripSafety(): PartGeo {
  const pts: P3[] = [
    [-13.6, -22.6, 1.4],
    [-4.6, -21.4, 0],
    [8, -21.8, 0],
    [12, -24.5, 0],
    gp(12, 40.5, 0),
    gp(42, 40.5, 0),
    gp(42.2, 47.3, 0.8),
    gp(37, 49.3, 3), // the bump that makes sure the palm presses it in
    gp(29, 47.3, 3),
    gp(14, 47.3, 2),
    [8.5, -29.4, 3],
    [2, -27.9, 4],
    [-5, -27.1, 3],
    [-10.5, -26.5, 2],
    [-13.9, -25, 1.4],
  ];
  let body = extrudeXY(poly(pts), -10, 10, 1.6, 3);
  body = cut(body, box(-6, 22, -36, -18, -3.9, 3.9));
  return new Kit().add("metal", body).build();
}

export function mainspringHousing(): PartGeo {
  const k = new Kit();
  k.add("metal", rbox(-47, -41.2, -GOVT.GRIP_END, -42.4, -9.8, 9.8, 0.8));
  // the GI pattern: grooves across the back for a grip that will not slip
  for (let b = -86.4; b < -44.6; b += 1.7) {
    k.add("metal", box(-47.5, -46.8, b, b + 0.8, -8.4, 8.4));
  }
  k.add("steel", cylZ(1.5, -11.05, 11.05, -41.8, -83.5, 12));
  return k.transform(GRIP_M).build();
}

export type HammerStyle = "spur" | "ring";

export function hammer(style: HammerStyle): PartGeo {
  const [px, py] = GOVT.HAMMER_PIVOT;
  const geos: THREE.BufferGeometry[] = [];
  if (style === "spur") {
    geos.push(
      extrudeXY(
        poly(
          [
            [5, -5],
            [6.5, 3],
            [5, 14],
            [3.5, 21],
            [0, 23.8],
            [-6.5, 22.8],
            [-8, 20.5],
            [-5, 17.5],
            [-4.2, 10],
            [-6.2, 2],
            [-5.2, -6],
            [0, -8],
          ],
          1.3
        ),
        -3.5,
        3.5,
        0.5,
        2
      )
    );
    // serrations across the spur so a thumb can ride it down
    const ridges: P3[] = [
      [2.4, 22.3, -39],
      [0.2, 23.75, 0],
      [-2.2, 23.55, 9],
      [-4.6, 23.15, 9],
    ];
    for (const [x, y, a] of ridges) {
      const g = box(-0.4, 0.4, -0.6, 0.7, -3.1, 3.1);
      rotZ(g, a);
      tr(g, x, y, 0);
      geos.push(g);
    }
  } else {
    geos.push(
      extrudeXY(
        poly(
          [
            [5, -5],
            [6.5, 3],
            [5, 11],
            [2, 14],
            [-5, 14],
            [-4.6, 9],
            [-6.2, 2],
            [-5.2, -6],
            [0, -8],
          ],
          1.3
        ),
        -3.5,
        3.5,
        0.5,
        2
      ),
      // the commander ring: lighter, so the hammer falls faster
      extrudeXY(
        withHoles(circle(-1.2, 17.2, 5.8), circle(-1.2, 17.2, 3.2)),
        -3.5,
        3.5,
        0.6,
        2
      )
    );
  }
  const g = merge(geos);
  rotZ(g, 50); // cocked
  tr(g, px, py, 0);
  return new Kit()
    .add("metal", g)
    .add("steel", cylZ(1.6, -11.1, 11.1, px, py, 12))
    .build();
}

export function searDisconnector(): PartGeo {
  const [px, py] = GOVT.SEAR_PIN;
  const sear = poly(
    [
      [13, -27.6],
      [21.5, -27.4],
      [21.5, -32.6],
      [14.5, -32.6],
    ],
    0.6
  );
  return new Kit()
    .add(
      "steelBright",
      extrudeXY(sear, 1.6, 3.4, 0.2),
      extrudeXY(sear, -3.4, -1.6, 0.2),
      // disconnector: pokes up into the slide, so the gun fires once per pull
      extrudeXY(
        poly(
          [
            [16.5, -37],
            [19.5, -37],
            [19.5, -22],
            [18.8, -18.6],
            [17.2, -18.6],
            [16.5, -22],
          ],
          0.4
        ),
        -1.4,
        1.4,
        0.2
      )
    )
    .add("steel", cylZ(1.5, -11.1, 11.1, px, py, 12))
    .build();
}

export type TriggerStyle = "short" | "long";

export function trigger(style: TriggerStyle): PartGeo {
  const k = new Kit();
  if (style === "short") {
    k.add(
      "metal",
      extrudeXY(
        poly(
          [
            [72, -28.5],
            [79.8, -28.5],
            [80.6, -31],
            [80.6, -50],
            [79, -52],
            [73, -52],
            [72, -50],
          ],
          1
        ),
        -4,
        4,
        0.8,
        2
      )
    );
    for (let y = -49.6; y < -32; y += 1.9)
      k.add("metal", box(80.3, 81, y, y + 0.8, -3.4, 3.4));
  } else {
    // long skeletonised match bow: three lightening holes and a stop screw
    k.add(
      "aluminum",
      extrudeXY(
        withHoles(
          poly(
            [
              [72, -28.5],
              [82.8, -28.5],
              [84, -31],
              [84, -50.4],
              [82.2, -52.6],
              [73, -52.6],
              [72, -50],
            ],
            1
          ),
          circle(78.6, -35.4, 1.7),
          circle(78.6, -41.2, 1.7),
          circle(78.6, -47, 1.7)
        ),
        -4,
        4,
        0.8,
        2
      )
    );
    k.add("steel", cylX(1.1, 69, 72.4, -38, 0, 10));
  }
  // stirrup: the bow wraps the magazine well back to the disconnector
  const bar = box(14, 73, -32, -28.4, 7.8, 8.8);
  k.add("steel", bar, mirrorZ(bar), box(14, 16.5, -37.5, -28.4, -8.8, 8.8));
  return k.build();
}

/* ------------------------------------------------------------------ */
/* grips                                                               */
/* ------------------------------------------------------------------ */

export type GripStyle = "diamond" | "g10" | "wrap" | "smooth";

/** Right-hand panel outline; the top is cut level and the front corner clears the magazine catch. */
const panelOutline = (): P3[] => [
  atY(-35, 40, 3),
  atY(-35, 14, 3),
  atY(-43.5, 4, 2),
  gp(84.5, 4, 4),
  gp(84.5, 40, 4),
];

/** Grip screws, as (s, d). */
export const GRIP_SCREWS: Pt[] = [
  [gripS(-46, 22), 22],
  [74, 22],
];

/** Outer face height of each grip style, where the screw heads sit. */
const PANEL_FACE: Record<GripStyle, number> = {
  diamond: 15.05,
  g10: 15.25,
  wrap: 15.6,
  smooth: 15.35,
};

/** Square pyramids on a diamond lattice: hand-cut checkering, as one geometry. */
function pyramids(centres: Pt[], h: number, height: number, z0: number) {
  const A: Pt = [-SIN * h, -COS * h];
  const B: Pt = [-COS * h, SIN * h];
  const pos: number[] = [];
  for (const [cx, cy] of centres) {
    const ring: Pt[] = [
      [cx + A[0], cy + A[1]],
      [cx - B[0], cy - B[1]],
      [cx - A[0], cy - A[1]],
      [cx + B[0], cy + B[1]],
    ];
    for (let i = 0; i < 4; i++) {
      const p = ring[i];
      const q = ring[(i + 1) % 4];
      pos.push(p[0], p[1], z0, q[0], q[1], z0, cx, cy, z0 + height);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return norm(g);
}

function rightPanel(style: Exclude<GripStyle, "wrap">): Kit {
  const k = new Kit();
  const outline = panelOutline();
  const shape = poly(outline);
  if (style === "smooth") {
    k.add("grips", extrudeXY(shape, 11, PANEL_FACE.smooth, 2.6, 4));
    return k;
  }
  // checkering and texture stay inside a smooth border
  const inner = xy([
    atY(-36.8, 38.2),
    atY(-36.8, 15),
    atY(-44.4, 5.8),
    gp(82.8, 5.8),
    gp(82.8, 38.2),
  ]);
  if (style === "diamond") {
    k.add("grips", extrudeXY(shape, 11, 14.3, 0.7, 2));
    const near = (s: number, d: number, grow: number) =>
      GRIP_SCREWS.some(
        ([ss, sd]) =>
          Math.abs(s - ss) / (9 + grow) + Math.abs(d - sd) / (6.6 + grow) < 1
      );
    // the two diamonds: smooth lozenges around the screws
    for (const [ss, sd] of GRIP_SCREWS) {
      k.add(
        "grips",
        extrudeXY(
          poly(
            [
              gripPt(ss - 9, sd),
              gripPt(ss, sd + 6.6),
              gripPt(ss + 9, sd),
              gripPt(ss, sd - 6.6),
            ],
            0.8
          ),
          13.6,
          15.05,
          0.35,
          2
        )
      );
    }
    const h = 0.85;
    const centres: Pt[] = [];
    for (let i = -10; i < 120; i++) {
      for (let j = -60; j < 60; j++) {
        const s = (i + j) * h;
        const d = (i - j) * h;
        if (s < -4 || s > 90 || d < 0 || d > 44) continue;
        const p = gripPt(s, d);
        if (!inside(p, inner) || near(s, d, 1.2)) continue;
        centres.push(p);
      }
    }
    k.add("grips", pyramids(centres, h, 0.72, 14.25));
    return k;
  }
  // G10: a slab with herringbone ridges milled across it
  k.add("grips", extrudeXY(shape, 11, 14.4, 0.8, 2));
  for (const [ss, sd] of GRIP_SCREWS) {
    const [x, y] = gripPt(ss, sd);
    k.add("grips", cylZ(5, 14.2, PANEL_FACE.g10, x, y, 24));
  }
  for (let c = 0; c < 6; c++) {
    const d = 8.4 + c * 5.2;
    for (let s = -6; s < 84; s += 3.1) {
      const p = gripPt(s, d);
      if (!inside(p, inner)) continue;
      if (GRIP_SCREWS.some(([ss, sd]) => Math.hypot(s - ss, d - sd) < 7.4))
        continue;
      const g = box(-2.2, 2.2, -0.62, 0.62, 14.2, PANEL_FACE.g10);
      rotZ(g, (c % 2 ? 38 : -38) - GOVT.RAKE);
      tr(g, p[0], p[1], 0);
      k.add("grips", g);
    }
  }
  return k;
}

/** Front-edge line of the wrap-around grip, with three finger grooves. */
function wrapFront(s: number): number {
  let d = -4.4;
  for (const c of [40, 56, 71]) d += 2.8 * Math.exp(-(((s - c) / 4.6) ** 2));
  return d;
}

function wrapGrip(): Kit {
  const sTop = 30;
  const front: P3[] = [];
  for (let s = sTop; s <= 84.6; s += 2) front.push(gp(s, wrapFront(s), 0));
  const side: P3[] = [
    atY(-35, 40, 3),
    atY(-35, 14, 3),
    atY(-43.5, 2, 2),
    gp(sTop - 4, 2, 4),
    ...front,
    gp(84.5, 40, 4),
  ];
  const strap: P3[] = [...front, gp(84.5, 0.6), gp(sTop, 0.6)];
  const panel = extrudeXY(poly(side), 11, PANEL_FACE.wrap, 1.8, 3);
  const k = new Kit().add(
    "grips",
    panel,
    mirrorZ(panel),
    extrudeXY(poly(strap), -13.6, 13.6, 2.6, 3)
  );
  // pebbled bumps on the palm swell
  const bumps: Pt[] = [];
  for (let s = 24; s < 80; s += 3.2)
    for (let d = 10 + ((s / 3.2) % 2) * 1.6; d < 37; d += 3.2) {
      if (GRIP_SCREWS.some(([ss, sd]) => Math.hypot(s - ss, d - sd) < 6))
        continue;
      bumps.push(gripPt(s, d));
    }
  const pebbles = pyramids(bumps, 1.1, 0.45, PANEL_FACE.wrap - 0.05);
  k.add("grips", pebbles, mirrorZ(pebbles));
  return k;
}

/** One side's grip panel (or the one-piece wrap-around, which ignores `side`). */
export function gripPanel(style: GripStyle, side: "left" | "right"): PartGeo {
  if (style === "wrap") return wrapGrip().build();
  const k = rightPanel(style);
  if (side === "left") {
    k.transform(new THREE.Matrix4().makeScale(1, 1, -1));
  }
  return k.build();
}

export function gripScrews(style: GripStyle, side: "left" | "right"): PartGeo {
  const z = PANEL_FACE[style] - 0.15;
  const k = new Kit();
  for (const [s, d] of GRIP_SCREWS) {
    const [x, y] = gripPt(s, d);
    k.add(
      "steel",
      cylZ(3.5, z, z + 0.95, x, y, 22, 2.8),
      cylZ(1.6, 9, z, x, y, 10)
    );
    const slotCut = box(-2.9, 2.9, -0.36, 0.36, z + 0.62, z + 1);
    rotZ(slotCut, 30);
    tr(slotCut, x, y, 0);
    k.add("black", slotCut);
  }
  if (side === "left") k.transform(new THREE.Matrix4().makeScale(1, 1, -1));
  return k.build();
}

/* ------------------------------------------------------------------ */
/* magazine and magwell                                                */
/* ------------------------------------------------------------------ */

const MAG_TOP = -14;
const MAG_D0 = 6;
const MAG_D1 = 40;

/** How far down the grip each magazine's body runs. */
const MAG_END: Record<number, number> = { 7: 88, 8: 88, 10: 104 };

export function magazine(rounds: number): PartGeo {
  const end = MAG_END[rounds] ?? 88;
  const k = new Kit();
  k.add(
    rounds === 8 ? "stainless" : "blued",
    extrudeXY(
      poly(
        [
          gripPt(gripS(MAG_TOP, MAG_D0), MAG_D0),
          gripPt(end, MAG_D0),
          gripPt(end, MAG_D1),
          gripPt(gripS(MAG_TOP, MAG_D1), MAG_D1),
        ],
        1
      ),
      -7.2,
      7.2,
      1.2,
      2
    )
  );
  if (rounds === 7) {
    // plain steel floorplate, flush with the frame
    k.add(
      "blued",
      extrudeXY(
        poly(
          [
            gripPt(end, 3.4),
            gripPt(end + 1.9, 3.4),
            gripPt(end + 1.9, 41.4),
            gripPt(end, 41.4),
          ],
          0.6
        ),
        -7.9,
        7.9,
        0.4
      )
    );
  } else {
    // polymer base pad: protects the tube when it hits the ground
    const pad = end + 7.5;
    k.add(
      "polymer",
      extrudeXY(
        poly(
          [
            gp(end - 0.2, 2.6, 1),
            gp(pad - 1.6, 1.4, 2),
            gp(pad, 4, 2),
            gp(pad, 42.2, 2.4),
            gp(end - 0.2, 42.2, 1),
          ],
          0
        ),
        -8.7,
        8.7,
        2.4,
        3
      )
    );
  }
  // the top round under the feed lips
  const x0 = gripPt(gripS(MAG_TOP, MAG_D1), MAG_D1)[0] + 2.2;
  const cy = MAG_TOP + 1.6;
  k.add(
    "brass",
    latheX(
      [
        [x0, 0],
        [x0, 5.7],
        [x0 + 1.3, 6],
        [x0 + 22.6, 5.95],
        [x0 + 22.6, 0],
      ],
      cy,
      0,
      20
    )
  );
  k.add(
    "copper",
    latheX(
      [
        [x0 + 22.4, 0],
        [x0 + 22.4, 5.7],
        [x0 + 25.4, 5.5],
        [x0 + 29, 4.2],
        [x0 + 31.2, 2.2],
        [x0 + 32, 0],
      ],
      cy,
      0,
      20
    )
  );
  return k.build();
}

/** Rounded rectangle in the grip's (d, z) plane at depth s, as local points. */
function ring(
  s: number,
  d0: number,
  d1: number,
  hz: number,
  r: number,
  n = 5
): THREE.Vector3[] {
  const out: THREE.Vector3[] = [];
  const corners: [number, number, number][] = [
    [d1 - r, hz - r, 0],
    [d0 + r, hz - r, 90],
    [d0 + r, -hz + r, 180],
    [d1 - r, -hz + r, 270],
  ];
  for (const [cd, cz, a0] of corners) {
    for (let i = 0; i <= n; i++) {
      const a = deg(a0 + (90 * i) / n);
      out.push(
        new THREE.Vector3(-(cd + Math.cos(a) * r), -s, cz + Math.sin(a) * r)
      );
    }
  }
  return out;
}

/** Closed loft through rings of equal length (each joined to the next, the last to the first). */
function loft(rings: THREE.Vector3[][]): THREE.BufferGeometry {
  const pos: number[] = [];
  const push = (v: THREE.Vector3) => pos.push(v.x, v.y, v.z);
  for (let k = 0; k < rings.length; k++) {
    const A = rings[k];
    const B = rings[(k + 1) % rings.length];
    for (let i = 0; i < A.length; i++) {
      const j = (i + 1) % A.length;
      push(A[i]);
      push(B[i]);
      push(B[j]);
      push(A[i]);
      push(B[j]);
      push(A[j]);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  // orient by signed volume so the faces point out whatever the ring order
  let vol = 0;
  const p = pos;
  for (let i = 0; i < p.length; i += 9) {
    vol +=
      p[i] * (p[i + 4] * p[i + 8] - p[i + 5] * p[i + 7]) -
      p[i + 1] * (p[i + 3] * p[i + 8] - p[i + 5] * p[i + 6]) +
      p[i + 2] * (p[i + 3] * p[i + 7] - p[i + 4] * p[i + 6]);
  }
  g.computeVertexNormals();
  const out = norm(g);
  if (vol < 0) {
    const a = out.attributes.position.array as Float32Array;
    for (let i = 0; i < a.length; i += 9) {
      for (let c = 0; c < 3; c++) {
        const t = a[i + 3 + c];
        a[i + 3 + c] = a[i + 6 + c];
        a[i + 6 + c] = t;
      }
    }
    out.computeVertexNormals();
  }
  return out;
}

export type MagwellStyle = "sa" | "ice";

/** Flared funnel that wraps the bottom of the grip. */
export function magwell(style: MagwellStyle): PartGeo {
  const s0 = 84.6;
  const big = style === "ice";
  const s1 = big ? 101 : 96.5;
  const zB = big ? 19.4 : 16.8;
  const dF = big ? -6.4 : -4.6;
  const dB = big ? 54 : 51.4;
  const g = loft([
    ring(s0, -3.4, 50.4, 15.4, 4),
    ring(s1, dF, dB, zB, 6),
    ring(s1, dF + 3.2, dB - 3.2, zB - 3.2, 4),
    ring(s0, -0.4, 47.6, 11.15, 2),
  ]);
  g.applyMatrix4(GRIP_M);
  const k = new Kit().add(big ? "aluminum" : "black", g);
  const [sx, sy] = gripPt(s0 + 5, 46);
  k.add("steel", cylZ(1.8, -15, 15, sx, sy, 12));
  return k.build();
}
