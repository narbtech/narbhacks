/**
 * Full-size hammer-fired DA/SA service pistol in 9 mm: part geometry.
 *
 * An original pistol in the idiom of the metal-framed double-action service
 * guns (P226, CZ 75, Beretta 92, USP): exposed rounded hammer, frame-mounted
 * decocker or safety, a takedown lever ahead of the slide stop, a long
 * double-action trigger forward in a big guard and a double-stack magazine.
 *
 * Datum: x = 0 is the rear face of the slide and +X points at the muzzle, the
 * bore is y = 0 / z = 0, +Z is the shooter's right. The slide is 24.4 wide and
 * runs from y = -15.5 to y = 12.6; it is 190 long (206 for the long slide) and
 * the breech face is at x = 72, so the service barrel is about 4.4 inches.
 * The frame meets the slide at y = -15.5.
 *
 * The grip is laid out along a 16 degree grip axis from G0, the top of the
 * front strap: `gripPt(s, d)` is s mm down that axis and d mm back from the
 * front strap (the backstrap is at d = 48). Parts that follow the grip are
 * drawn in a local frame (a = -d, b = -s) and carried onto it with GRIP_M.
 * The hammer is modelled cocked. These are stand-in models, not CAD.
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
  prismZ,
  rbox,
  rotY,
  rotZ,
  slot,
  THREE,
  tr,
  tubeX,
  withHoles,
} from "./kit";

type P3 = [number, number, number];
type Geo = THREE.BufferGeometry;

export const HF = {
  SLIDE_TOP: 12.6,
  SLIDE_BOTTOM: -15.5,
  HALF_W: 12.2,
  BREECH_X: 72,
  /** Milled optic deck: surface height and extent. */
  DECK_Y: 8.2,
  DECK_X0: 16,
  DECK_X1: 62,
  /** Recoil spring axis. */
  SPRING_Y: -11.5,
  FRAME_TOP: -15.5,
  /** Underside of the dust cover. */
  DUST_Y: -29.5,
  /** Accessory rail: y of its mounting face, and where it starts. */
  RAIL_Y: -36,
  RAIL_X0: 122,
  /** Front of the trigger guard: lights tuck up against it. */
  GUARD_FRONT: 116,
  /** Grip angle from vertical, degrees. */
  RAKE: 16,
  HAMMER_PIVOT: [6, -21] as Pt,
  CTRL_PIVOT: [17, -21.5] as Pt,
  STOP_PIN: [101, -22] as Pt,
  TAKEDOWN_PIN: [115, -22] as Pt,
  TRIGGER_PIN: [92, -27.5] as Pt,
  SEAR_PIN: [10, -31] as Pt,
  /** Thread length on a threaded barrel. */
  THREAD_LEN: 13,
  /** Hammer rotation from rest, degrees: cocked. */
  COCK: 35,
};

export const slideLen = (long: boolean) => (long ? 206 : 190);
/** Barrel crown, just inside the slide's nose. */
export const muzzleX = (long: boolean) => slideLen(long) - 0.6;
/** Front of the threads on a threaded barrel. */
export const threadEnd = (long: boolean) => muzzleX(long) + 1 + HF.THREAD_LEN;

const SIN = Math.sin(deg(HF.RAKE));
const COS = Math.cos(deg(HF.RAKE));
/** Top of the front strap, where the trigger guard meets the grip. */
const G0: Pt = [60, -33];
/** Backstrap, measured back from the front strap. */
const BACK = 48;
/** Magazine well, front and back walls. */
const WELL_D0 = 6;
const WELL_D1 = 43;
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
const atY = (y: number, d: number, r = 0): P3 => gp(gripS(y, d), d, r);

/** Carries the grip's local frame (a = -d, b = -s) onto the gun. */
const GRIP_M = new THREE.Matrix4()
  .makeTranslation(G0[0], G0[1], 0)
  .multiply(new THREE.Matrix4().makeRotationZ(deg(-HF.RAKE)));

function inside(p: Pt, pts: Pt[]): boolean {
  let hit = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i];
    const [xj, yj] = pts[j];
    if (
      yi > p[1] !== yj > p[1] &&
      p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi
    )
      hit = !hit;
  }
  return hit;
}
const xy = (pts: P3[]): Pt[] => pts.map(([x, y]) => [x, y]);

/** Lay geometry built along +X from the origin onto the segment a -> b. */
function along(g: Geo, a: Pt, b: Pt): Geo {
  rotZ(g, (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI);
  return tr(g, a[0], a[1], 0);
}

/* ------------------------------------------------------------------ */
/* frame variants                                                      */
/* ------------------------------------------------------------------ */

export type FrameStyle = "alloy" | "compact" | "steel";

export const FRAME_SPEC: Record<
  FrameStyle,
  { front: number; gripEnd: number; railed: boolean; railX1: number }
> = {
  alloy: { front: 176, gripEnd: 86, railed: true, railX1: 172 },
  compact: { front: 160, gripEnd: 74, railed: false, railX1: 0 },
  steel: { front: 189, gripEnd: 86, railed: true, railX1: 186 },
};

/* ------------------------------------------------------------------ */
/* slide assembly                                                      */
/* ------------------------------------------------------------------ */

/** Slide cross-section, drawn as [z, y]: flat sides, a broad rounded top. */
const SECTION: P3[] = [
  [-11.3, -15.5, 0],
  [11.3, -15.5, 0],
  [12.2, -14.6, 0],
  [12.2, 4, 0],
  [11.3, 9.4, 3],
  [7.6, 12.6, 3],
  [-7.6, 12.6, 3],
  [-11.3, 9.4, 3],
  [-12.2, 4, 0],
  [-12.2, -14.6, 0],
];

export type SlideStyle = "std" | "optic" | "long";

export function slide(style: SlideStyle): PartGeo {
  const L = slideLen(style === "long");
  const B = HF.BREECH_X;
  const T = HF.SLIDE_TOP;
  let body = extrudeZY(poly(SECTION), 0, L, 0.8, 2);
  // one cavity: barrel and spring ahead of the breech face, and the channel
  // under the breech block the hammer and magazine lips ride in
  // (the nose tapers and the port's lip do not touch it, so they share the pass)
  const taper = rotY(box(L - 7, L + 14, -20, 20, 12.2, 24), 16, [L - 7, 0, 12.2]);
  body = cut(
    body,
    merge([
      extrudeXY(
        poly([
          [3, -17],
          [L - 8, -17],
          [L - 8, 9.4],
          [B, 9.4],
          [B, -5.5],
          [3, -5.5],
        ]),
        -9.4,
        9.4
      ),
      // tapered nose sides, so the muzzle finds its way into a holster
      taper,
      mirrorZ(taper),
      // chamfered lip round the ejection port where the brass leaves
      extrudeXZ(
        poly([
          [B + 2, 11.2],
          [B + 38, 11.2],
          [B + 39.2, 12.6],
          [B + 0.8, 12.6],
        ]),
        -1.8,
        10
      ),
    ])
  );

  const cs: Geo[] = [];
  const both = (g: Geo) => {
    cs.push(g, mirrorZ(g));
  };
  cs.push(cylX(7.6, L - 9, L + 1, 0, 0, 36)); // muzzle opening
  cs.push(cylX(3.5, L - 9, L + 1, HF.SPRING_Y, 0, 16)); // guide rod hole
  cs.push(cylX(2.4, -1, B + 1, 0, 0, 14)); // firing pin channel
  // ejection port across the top-right, where the barrel's chamber block locks
  cs.push(
    extrudeXY(
      poly([
        [B + 2, -1],
        [B + 38, -1],
        [B + 38, 20],
        [B + 2, 20],
      ]),
      -6.5,
      20
    )
  );
  cs.push(box(4, 14, T - 3.4, 20, -20, 20)); // rear sight dovetail
  const fx = L - 24;
  cs.push(box(fx, fx + 10, T - 3, 20, -20, 20)); // front sight dovetail
  cs.push(box(80, 93, -16, -12.5, -13, -9.6)); // slide stop notch, left
  // rear cocking serrations: cut as sloped grooves (a square shoulder for the
  // fingers to pull against, ramping out towards the muzzle) that run out
  // just below the top radius
  const groove = (x: number) =>
    extrudeXZ(
      poly([
        [x, 12.6],
        [x, 11.1],
        [x + 0.9, 11.1],
        [x + 2.4, 12.6],
      ]),
      -12.6,
      5.8
    );
  for (let i = 0; i < 9; i++) both(groove(6.2 + i * 3.4));
  // the rear of the slide is cut back at the top, over the hammer
  cs.push(
    extrudeXY(
      poly([
        [-1, 14],
        [3.6, 14],
        [-1, 4],
      ]),
      -20,
      20
    )
  );
  if (style === "optic") {
    cs.push(box(HF.DECK_X0, HF.DECK_X1, HF.DECK_Y, 20, -20, 20));
  }
  if (style === "long") {
    for (let i = 0; i < 6; i++) both(groove(L - 38 + i * 3.4));
    // lightening windows: they take weight off the front so the long slide still cycles
    for (const cx of [128, 154]) {
      both(extrudeXY(slot(cx, 2.2, 24, 6), 7, 14));
    }
  }
  // sloped top of the nose
  cs.push(
    extrudeXY(
      poly([
        [L - 13.6, 13.5],
        [L + 1, 13.5],
        [L + 1, 7.9],
      ]),
      -20,
      20
    )
  );
  body = cut(body, merge(cs));
  return new Kit().add("slide", body).build();
}

/** Plate that fills the optic cut when no dot is fitted. */
export function opticCoverPlate(): PartGeo {
  const Y = HF.DECK_Y + 0.05;
  return new Kit()
    .add(
      "slide",
      extrudeZY(
        poly(
          [
            [-11.45, Y, 0],
            [11.45, Y, 0],
            [11.3, 9.4, 1.5],
            [7.6, 12.6, 3],
            [-7.6, 12.6, 3],
            [-11.3, 9.4, 1.5],
          ],
          0
        ),
        HF.DECK_X0 + 0.15,
        HF.DECK_X1 - 0.15,
        0.3
      )
    )
    .add(
      "steel",
      cylY(1.7, 12.2, 12.75, 24, 0, 10),
      cylY(1.7, 12.2, 12.75, 54, 0, 10)
    )
    .build();
}

export function firingPin(): PartGeo {
  return new Kit()
    .add(
      "steelBright",
      latheX(
        [
          [1, 0],
          [1, 1.6],
          [12, 1.6],
          [12, 2.3],
          [15, 2.3],
          [15, 1.5],
          [64, 1.5],
          [66, 1],
          [71.8, 1],
          [72.4, 0.5],
          [72.4, 0],
        ],
        0,
        0,
        16
      )
    )
    .add("steel", helixX(2.05, 0.32, 16, 62, 18))
    .build();
}

/** External extractor on the right of the slide, as on most DA/SA service pistols. */
export function extractor(): PartGeo {
  return new Kit()
    .add(
      "steel",
      rbox(50, 76, 0.6, 5.4, 11.9, 13, 0.45),
      // claw that snaps over the case rim at the breech face
      box(72.4, 76, 1.2, 4.8, 8.4, 12.2),
      cylZ(1.3, 12.6, 13.3, 54, 3, 12)
    )
    .build();
}

/* sights -------------------------------------------------------------- */

export type SightStyle = "3dot" | "night" | "fiber" | "supp";

/** Height of the sight tops for each style. */
const SIGHT_TOP: Record<SightStyle, number> = {
  "3dot": 17.6,
  night: 18,
  fiber: 18.4,
  supp: 22,
};

function dots(
  k: Kit,
  kind: "white" | "tritium",
  x: number,
  y: number,
  zs: number[],
  ring: MatKey = "white",
  rr = 1.3
) {
  for (const z of zs) {
    if (kind === "white") k.add("white", cylX(1, x - 0.3, x + 0.3, y, z, 14));
    else {
      k.add(ring, tubeX(rr, 0.75, x - 0.35, x + 0.3, y, z, 16));
      k.add("tritium", cylX(0.78, x - 0.4, x + 0.3, y, z, 12));
    }
  }
}

export function frontSight(style: SightStyle, long: boolean): PartGeo {
  const H = SIGHT_TOP[style];
  const fx = slideLen(long) - 24;
  const base = HF.SLIDE_TOP - 3;
  // every style is shown in a dovetail blank so the slide cut is always filled
  const k = new Kit().add(
    "slide",
    box(fx, fx + 10, base, HF.SLIDE_TOP - 0.05, -7.2, 7.2)
  );
  const blade = (z0: number, z1: number, top: number, rake = 1) =>
    extrudeXY(
      poly(
        [
          [fx + 0.6, HF.SLIDE_TOP - 0.2],
          [fx + 9.4, HF.SLIDE_TOP - 0.2],
          [fx + 9.4 - rake, top],
          [fx + 1.6, top],
        ],
        0.4
      ),
      z0,
      z1,
      0.25
    );
  if (style === "fiber") {
    // the blade is split along the top to cradle a red light-pipe
    k.add(
      "steel",
      blade(-1.6, 1.6, H - 2.1, 0.6),
      blade(-1.6, -0.95, H, 0.6),
      blade(0.95, 1.6, H, 0.6)
    );
    k.add("red", cylX(0.92, fx + 1.6, fx + 9, H - 1.15, 0, 12));
  } else if (style === "night") {
    // big-dot day/night front: a bright painted ring round the tritium lamp
    k.add("steel", blade(-2, 2, H, 1.4));
    dots(k, "tritium", fx + 1.3, H - 2.3, [0], "amber", 1.75);
  } else {
    k.add("steel", blade(-1.75, 1.75, H));
    dots(k, style === "supp" ? "tritium" : "white", fx + 1.3, H - 2, [0]);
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
  front: number,
  base: number
): Geo[] {
  const side = (z0: number, z1: number, t: number) =>
    extrudeXY(
      poly(
        [
          [x0, base, 0],
          [x1, base, 0],
          [x1, front, 1],
          [x0 + (x1 - x0) * 0.4, t, 1],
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

/** Anti-glare serrations across the shooter's face of a rear sight, either side of the notch. */
function serrateRear(
  k: Kit,
  x0: number,
  y0: number,
  y1: number,
  half: number,
  notch: number
) {
  for (let y = y0; y < y1; y += 0.75) {
    const g = box(x0 - 0.28, x0 + 0.1, y, y + 0.35, notch + 0.5, half - 0.7);
    k.add("steel", g, mirrorZ(g));
  }
}

export function rearSight(style: SightStyle): PartGeo {
  const H = SIGHT_TOP[style];
  const base = HF.SLIDE_TOP - 3.4;
  const k = new Kit();
  if (style === "3dot") {
    k.add("steel", notched(4, 15, H, 10.4, 1.6, 2.8, 13.2, base));
    dots(k, "white", 3.7, H - 2, [4.8, -4.8]);
    serrateRear(k, 4, HF.SLIDE_TOP + 0.4, H - 3.4, 10.4, 1.6);
  } else if (style === "night") {
    // ledge-faced rear: the flat front face can rack the slide off a belt
    k.add(
      "steel",
      notched(3.4, 15.4, H, 10.8, 1.8, 3, 16.6, base),
      box(14.6, 15.6, H - 3.2, H, -10.6, 10.6)
    );
    dots(k, "tritium", 3.1, H - 2.2, [5.2, -5.2]);
    serrateRear(k, 3.4, HF.SLIDE_TOP + 0.4, H - 3.8, 10.8, 1.8);
  } else if (style === "fiber") {
    // adjustable target rear: a body in the dovetail carrying a sprung leaf
    k.add(
      "steel",
      extrudeXY(
        poly(
          [
            [3.6, base, 0],
            [15.6, base, 0],
            [15.6, 13.6, 1],
            [12.4, 15.2, 1],
            [3.6, 15.2, 0.6],
          ],
          0
        ),
        -10.4,
        10.4,
        0.4
      ),
      notched(3.2, 10.6, H, 9.6, 1.4, 2.2, 15.4, 14.6)
    );
    k.add(
      "steelBright",
      cylY(1.25, 15, 16, 12.8, 0, 10),
      cylZ(1.1, 9.6, 10.7, 7.4, 16.4, 10)
    );
  } else {
    k.add("steel", notched(3.6, 15.6, H, 10.4, 1.9, 3.4, 15, base));
    dots(k, "tritium", 3.3, H - 2.2, [5.4, -5.4]);
    serrateRear(k, 3.6, HF.SLIDE_TOP + 0.4, H - 3.8, 10.4, 1.9);
  }
  return k.build();
}

/* ------------------------------------------------------------------ */
/* barrel and recoil system                                            */
/* ------------------------------------------------------------------ */

export function barrel(
  long: boolean,
  threaded: boolean,
  protector: boolean,
  mat: MatKey
): PartGeo {
  const B = HF.BREECH_X;
  const M = muzzleX(long);
  const T1 = threadEnd(long);
  const end = threaded ? T1 : M;
  const pts: Pt[] = [
    [B, 4.6],
    [B, 7.3],
    [104, 7.3],
    [105.5, 7],
    // the muzzle swells into a cone that centres it in the slide's nose
    [M - 13, 6.9],
    [M - 10, 7.45],
  ];
  if (threaded) {
    pts.push([M + 1, 7.45], [M + 1.4, 6.3]);
    // cut threads, so the light catches each flank
    for (let x = M + 2; x < T1 - 1; x += 0.9) {
      pts.push([x, 6.3], [x + 0.45, 5.85]);
    }
    pts.push([T1 - 0.6, 6.1], [T1, 5.5], [T1, 5.2], [T1 - 0.7, 4.6]);
  } else {
    // radiused edge and a recessed target crown
    pts.push([M - 0.7, 7.45], [M, 6.8], [M, 5.4], [M - 0.8, 4.6]);
  }
  pts.push([B, 4.6]);
  const k = new Kit().add(
    mat,
    latheX(pts, 0, 0, 36),
    // squared chamber block: it locks up into the ejection port
    rbox(B, 106, -6.5, 11.6, -8.4, 8.4, 1.2),
    // lug under the chamber: its cam slot pulls the breech down to unlock
    extrudeXY(
      withHoles(
        poly(
          [
            [78, -6],
            [100, -6],
            [100, -11],
            [95, -18],
            [82, -18],
            [78, -12],
          ],
          1
        ),
        slot(89.5, -13, 9, 3.4, 18)
      ),
      -6,
      6,
      0.5
    )
  );
  // the bore swallows light: without this it mirrors the studio like a chrome tube
  k.add("rubber", cylX(4.4, B + 6, end - 2.5, 0, 0, 20));
  if (threaded && protector) {
    const x0 = M + 1.2;
    const x1 = T1 + 0.6;
    const pp: Pt[] = [
      [x0, 6.1],
      [x0, 7.4],
    ];
    for (let x = x0 + 0.8; x < x1 - 1.4; x += 1.6) {
      pp.push([x, 8.1], [x + 0.8, 8.1], [x + 1.6, 7.6]);
    }
    pp.push([x1, 7.6], [x1, 6.1], [x0, 6.1]);
    k.add("steel", latheX(pp, 0, 0, 28));
  }
  return k.build();
}

export function recoilSpring(long: boolean): PartGeo {
  const L = slideLen(long);
  return new Kit()
    .add(
      "steel",
      helixX(4, 0.58, 101.6, L - 9.6, long ? 26 : 23, HF.SPRING_Y, 0)
    )
    .build();
}

export type GuideRodStyle = "poly" | "stainless" | "tungsten";

export function guideRod(style: GuideRodStyle, long: boolean): PartGeo {
  const L = slideLen(long);
  const y = HF.SPRING_Y;
  if (style === "poly") {
    return new Kit()
      .add(
        "polymer",
        latheX(
          [
            [98.6, 0],
            [98.6, 5.2],
            [101.4, 5.2],
            [101.4, 3.2],
            [104, 2.7],
            [L - 1.2, 2.7],
            [L - 0.8, 2.2],
            [L - 0.8, 0],
          ],
          y,
          0,
          20
        )
      )
      .build();
  }
  if (style === "stainless") {
    // full-length rod: runs out through the nose, its tip a little proud
    return new Kit()
      .add(
        "steelBright",
        latheX(
          [
            [98.6, 0],
            [98.6, 5.3],
            [100, 5.3],
            [100.6, 4.6],
            [101.4, 4.6],
            [101.4, 2.6],
            [L + 0.6, 2.6],
            [L + 1.2, 2],
            [L + 1.2, 0],
          ],
          y,
          0,
          20
        )
      )
      .add("black", tubeX(2.65, 1.2, L + 1.1, L + 1.3, y, 0, 16))
      .build();
  }
  // tungsten: a thick, heavy body that damps muzzle flip, stepping down for the nose
  return new Kit()
    .add(
      "steel",
      latheX(
        [
          [98.2, 0],
          [98.2, 5.6],
          [101.8, 5.6],
          [101.8, 3.35],
          [L - 12, 3.35],
          [L - 11, 2.8],
          [L - 1, 2.8],
          [L - 0.6, 2.3],
          [L - 0.6, 0],
        ],
        y,
        0,
        20
      )
    )
    .add("steelBright", tubeX(5.7, 3.4, 99.4, 100.6, y, 0, 20))
    .build();
}

export type HfMuzzle = "comp" | "omega" | "obsidian";

/** Length of each muzzle device from the start of the threads. */
const MUZZLE_LEN: Record<HfMuzzle, number> = {
  comp: 31,
  omega: 135,
  obsidian: 192,
};
export const muzzleEnd = (style: HfMuzzle, long: boolean) =>
  muzzleX(long) + 1 + MUZZLE_LEN[style];

export function muzzleDevice(style: HfMuzzle, long: boolean): PartGeo {
  const x0 = muzzleX(long) + 1;
  const x1 = x0 + MUZZLE_LEN[style];
  const k = new Kit();
  if (style === "comp") {
    let body = latheX(
      [
        [x0, 5.4],
        [x0, 9.4],
        [x0 + 1, 10.2],
        [x1 - 1, 10.2],
        [x1, 9.2],
        [x1, 5.4],
        [x0, 5.4],
      ],
      0,
      0,
      40
    );
    // two top ports vent gas up to hold the muzzle down
    body = cut(
      body,
      merge([
        box(x0 + 12, x0 + 17, 2.5, 14, -3.6, 3.6),
        box(x0 + 21, x0 + 26, 2.5, 14, -3.6, 3.6),
      ])
    );
    k.add("black", body);
    k.add("steel", cylY(1.5, -10.6, -9.6, x0 + 6, 0, 10));
  } else if (style === "omega") {
    // short can: booster housing at the back, smooth tube, flat front cap
    const pts: Pt[] = [
      [x0, 5.4],
      [x0, 10.6],
      [x0 + 16, 10.6],
      [x0 + 19, 17],
      [x1 - 6, 17],
      [x1 - 5, 16.4],
      [x1 - 1.2, 16.4],
      [x1, 15],
      [x1, 5.2],
      [x0, 5.4],
    ];
    k.add("black", latheX(pts, 0, 0, 48));
  } else {
    // long modular can with grip rings and a stepped front cap
    const pts: Pt[] = [
      [x0, 5.4],
      [x0, 11.2],
      [x0 + 20, 11.2],
      [x0 + 23, 17.6],
    ];
    for (let x = x0 + 28; x < x0 + 52; x += 4.2) {
      pts.push([x, 17.6], [x + 0.8, 16.9], [x + 2.4, 16.9], [x + 3.2, 17.6]);
    }
    pts.push(
      [x1 - 18, 17.6],
      [x1 - 17, 16.8],
      [x1 - 14, 16.8],
      [x1 - 13, 17.6],
      [x1 - 3, 17.6],
      [x1, 15.4],
      [x1, 5.2],
      [x0, 5.4]
    );
    k.add("black", latheX(pts, 0, 0, 48));
  }
  return k.build();
}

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

/** Frame half-width: a touch narrower than the slide so the slide reads as a separate part. */
const FRAME_HALF = 11.2;

export function frame(style: FrameStyle): PartGeo {
  const F = FRAME_SPEC[style];
  const end = F.gripEnd;
  const GF = HF.GUARD_FRONT;
  const steel = style === "steel";
  // tang: the hump under the hammer that the web of the hand rides up into
  const tang: P3[] = steel
    ? [
        [0, -34.5, 5],
        [-12, -31, 4],
        [-21, -27.5, 3],
        [-24.5, -23.4, 2.5],
        [-19, -19.4, 2],
        [-9, -16.6, 1.5],
      ]
    : [
        [2, -33.2, 4],
        [-6, -29.4, 4],
        [-11.6, -24.4, 3],
        [-13.4, -20, 2],
        [-10, -17, 1.5],
      ];
  const outline: P3[] = [
    [-5, HF.FRAME_TOP, 0.8],
    [F.front, HF.FRAME_TOP, 0.6],
    [F.front, HF.DUST_Y, F.railed ? 1.2 : 4.5],
    [GF, HF.DUST_Y, 0],
    [GF - 4, -33, 0],
    gp(0, 0, 0),
    gp(end, 0, 3),
    gp(end, BACK, 3),
    // a gentle palm swell down the backstrap
    gp(end - 14, BACK + 0.6, 12),
    gp(48, BACK + 1.6, 14),
    gp(26, BACK + 0.6, 10),
    gp(18, BACK, 4),
    ...tang,
  ];
  // generous rounded edges: the straps and dust cover of a machined frame are
  // radiused all round, and the break catches a line of light
  let body = extrudeXY(poly(outline), -FRAME_HALF, FRAME_HALF, 1.8, 3);
  body = cut(
    body,
    merge(
      [
        wellPrism(10.4, -30, end + 5, WELL_D0, WELL_D1),
        box(-26, 14, -33, -15, -4.2, 4.2), // hammer slot
        box(82, 100, -36, -26, -4.6, 4.6), // trigger slot
        // undercut where the guard meets the front strap: the hand rides higher
        steel ? cylZ(4.2, -12, 12, 59.6, -38.8, 20) : null,
      ].filter((g): g is Geo => !!g)
    )
  );
  // open channel under the slide for the barrel lug, locking insert and spring
  // and a step just under the slide, so slide and frame read as two parts
  body = cut(
    body,
    merge([
      box(18, F.front - 6, -23.5, -15, -8.6, 8.6),
      // the frame's rail lips are narrower than the slide: a dark shadow line
      box(-30, 200, -17.4, -15, 9.8, 14),
      box(-30, 200, -17.4, -15, -14, -9.8),
    ])
  );

  const guardOuter: P3[] = steel
    ? [
        [54, -30, 0],
        [GF, -30, 0],
        [GF + 2, -55, 3],
        [GF + 5.5, -61.5, 1.5],
        [GF + 1.5, -66, 2],
        [64, -66, 8],
        gp(34, 3, 0),
        gp(0, 4, 0),
      ]
    : [
        [54, -30, 0],
        [GF, -30, 0],
        [GF + 1, -47, 9],
        [GF - 8, -62, 10],
        [64, -64.5, 8],
        gp(34, 3, 0),
        gp(0, 4, 0),
      ];
  const guardInner: P3[] = steel
    ? [
        [55.5, -35.5, 0],
        [GF - 5, -35.5, 3],
        [GF - 3.5, -55, 3],
        [GF - 6.5, -60.5, 3],
        [49, -60.5, 0],
      ]
    : [
        [58.5, -35.5, 0],
        [GF - 5, -35.5, 3],
        [GF - 4, -48, 7],
        [GF - 11, -58.5, 8],
        [51.5, -59.5, 0],
      ];
  // rolled edges inside and out, as on a forged or cast guard
  const guard = extrudeXY(
    withHoles(poly(guardOuter), poly(guardInner)),
    -5.6,
    5.6,
    2.2,
    3
  );

  const k = new Kit().add("metal", body, guard);
  if (F.railed) {
    k.add(
      "metal",
      picatinny(HF.RAIL_X0, F.railX1, -HF.RAIL_Y, {
        roll: 180,
        phase: 3,
        neck: 6.6,
      })
    );
  }
  if (steel) {
    // checkered front strap for a hand that will not slip under recoil
    for (let s = 24; s < end - 6; s += 2.6) {
      k.add(
        "metal",
        extrudeXY(
          poly([
            gripPt(s, 0.2),
            gripPt(s + 1.2, 0.2),
            gripPt(s + 1.6, -0.7),
            gripPt(s - 0.4, -0.7),
          ]),
          -8.6,
          8.6,
          0.3
        )
      );
    }
    // grooves across the front of the squared guard
    for (let y = -60; y < -38; y += 2.6) {
      k.add("metal", box(GF + 1.2, GF + 2.4, y, y + 1.1, -4.4, 4.4));
    }
  }
  return k.build();
}

/** Steel insert in the alloy frame: the barrel's cam lug rides on it, both pins pass through it. */
export function lockingInsert(): PartGeo {
  const [sx, sy] = HF.STOP_PIN;
  const [tx, ty] = HF.TAKEDOWN_PIN;
  return new Kit()
    .add(
      "steel",
      extrudeXY(
        withHoles(
          poly(
            [
              [94, -24.5],
              [121, -24.5],
              [121, -16.2],
              [106, -16.2],
              [101, -18.8],
              [94, -18.8],
            ],
            0.8
          ),
          circle(sx, sy, 2),
          circle(tx, ty, 2.3)
        ),
        -7.8,
        7.8,
        0.4
      )
    )
    .build();
}

export function slideStop(slim: boolean): PartGeo {
  const [px, py] = HF.STOP_PIN;
  const k = new Kit().add(
    "steel",
    extrudeXY(
      poly(
        [
          [slim ? 64 : 58, -17.6, 1.5],
          [82, -17, 0.5],
          [83, -13.2, 0.6],
          [91, -13.2, 0.6],
          [92, -17, 0.5],
          [100, -17.4, 2],
          [105, -19, 3],
          [105.5, -24.5, 3],
          [100, -26, 3],
          [76, -25, 2],
          [slim ? 66 : 60, -24.6, 2],
          [slim ? 63 : 57, -21, 1.5],
        ],
        0
      ),
      -13.2,
      -FRAME_HALF + 0.05,
      0.7,
      3
    ),
    cylZ(1.9, -FRAME_HALF - 0.1, 8, px, py, 14),
    // domed head of the cross pin, proud of the lever
    cylZ(2.9, -13.8, -13.1, px, py, 20, 2.1)
  );
  if (!slim) {
    // extended thumb pad: a raised, rounded shelf with grooves across it
    k.add(
      "steel",
      extrudeXY(
        poly(
          [
            [57.4, -17.6],
            [71.4, -17.4],
            [72, -24.6],
            [58, -25.2],
          ],
          2.2
        ),
        -14.8,
        -12.6,
        0.8,
        3
      )
    );
    for (let x = 59; x < 70.5; x += 1.9)
      k.add("steel", rbox(x, x + 0.9, -24, -18.6, -15.2, -14.4, 0.3, 1));
  } else {
    for (let x = 65; x < 72; x += 1.9)
      k.add("steel", rbox(x, x + 0.8, -23.4, -18.6, -13.6, -12.8, 0.25, 1));
  }
  return k.build();
}

export function takedownLever(): PartGeo {
  const [px, py] = HF.TAKEDOWN_PIN;
  return new Kit()
    .add(
      "steel",
      cylZ(4.6, -13.4, -FRAME_HALF + 0.05, px, py, 28),
      cylZ(3.6, -14, -13.3, px, py, 28, 4.5),
      extrudeXY(
        poly(
          [
            [112, -19],
            [118.5, -19.8],
            [127.5, -26.6],
            [126, -30.4],
            [121.4, -29.6],
            [112, -25],
          ],
          1.5
        ),
        -13.4,
        -FRAME_HALF + 0.05,
        0.7,
        3
      ),
      // finger tab at the end of the arm
      rbox(122, 127.4, -31, -27.4, -14.6, -12.8, 0.8, 2),
      cylZ(2.2, -FRAME_HALF - 0.1, FRAME_HALF + 0.3, px, py, 14)
    )
    .add("steelBright", cylZ(1.2, -14.4, -13.9, px, py, 12))
    .build();
}

/** Centre of the magazine catch button, behind the trigger guard on the left. */
export const CATCH_AT: Pt = (() => {
  const [x, y] = atY(-37, 6);
  return [x, y];
})();

export function magCatch(): PartGeo {
  const [cx, cy] = CATCH_AT;
  const k = new Kit().add(
    "steel",
    cylZ(4, -13.6, -FRAME_HALF + 0.1, cx, cy, 28),
    box(cx - 2.4, cx + 2.4, cy - 2.2, cy + 2.2, -FRAME_HALF, 9)
  );
  for (let i = -2; i <= 2; i++) {
    const w = Math.sqrt(Math.max(12.5 - (i * 1.3) ** 2, 0));
    k.add(
      "steel",
      box(cx - w, cx + w, cy + i * 1.3 - 0.3, cy + i * 1.3 + 0.3, -13.95, -13.5)
    );
  }
  return k.build();
}

/* controls ----------------------------------------------------------- */

export type ControlStyle = "decocker" | "ambi" | "slim";

export function controls(style: ControlStyle): PartGeo {
  const [px, py] = HF.CTRL_PIVOT;
  const Z = -FRAME_HALF + 0.05;
  const k = new Kit().add(
    "steel",
    cylZ(2.2, -FRAME_HALF - 0.1, FRAME_HALF + 0.1, px, py, 14),
    cylZ(4.4, -13.4, Z, px, py, 28),
    // domed hub over the pivot
    cylZ(3.2, -14.1, -13.3, px, py, 28, 4.3)
  );
  if (style === "decocker") {
    k.add(
      "steel",
      extrudeXY(
        poly(
          [
            [12, -18, 1.5],
            [22, -17.8, 1],
            [34, -19.5, 2],
            [44, -23, 2],
            [47, -27.5, 2],
            [44, -31, 2],
            [38, -30.5, 2],
            [26, -26.5, 2],
            [14, -26, 2],
            [11.5, -22, 1.5],
          ],
          0
        ),
        -13.4,
        Z,
        0.7,
        3
      ),
      // the paddle the thumb presses down to drop the hammer safely
      extrudeXY(
        poly(
          [
            [35.5, -21.6],
            [46.6, -25],
            [45, -30.6],
            [37, -29.6],
          ],
          1.8
        ),
        -15.4,
        -12.8,
        1,
        3
      ),
      cylZ(3, Z, FRAME_HALF + 0.9, px, py, 18)
    );
    for (let i = 0; i < 4; i++) {
      const g = rbox(-0.45, 0.45, -3, 3, -15.9, -15, 0.3, 1);
      rotZ(g, 16);
      tr(g, 38.5 + i * 2.2, -26.4 + i * 0.6, 0);
      k.add("steel", g);
    }
  } else if (style === "ambi") {
    const lever = extrudeXY(
      poly(
        [
          [11.5, -18, 1.5],
          [34, -17.2, 1],
          [41, -18, 2],
          [42, -21.5, 2],
          [30, -23.5, 2],
          [17, -26, 3],
          [12, -24.5, 1.5],
        ],
        0
      ),
      -13.4,
      Z,
      0.7,
      3
    );
    // shelf the thumb rides on; pushed up it blocks hammer and trigger
    const shelf = extrudeXY(
      poly(
        [
          [22, -17.2],
          [41.5, -17.8],
          [42, -21],
          [24, -21.2],
        ],
        1.4
      ),
      -16.2,
      -12.8,
      1,
      3
    );
    const hub = cylZ(4.4, -13.4, Z, px, py, 28);
    k.add("steel", lever, shelf, mirrorZ(lever), mirrorZ(shelf), mirrorZ(hub));
    for (let x = 25; x < 40; x += 2.2) {
      k.add("steel", rbox(x, x + 0.8, -17.7, -16.6, -15.8, -13, 0.3, 1));
      k.add("steel", rbox(x, x + 0.8, -17.7, -16.6, 13, 15.8, 0.3, 1));
    }
  } else {
    // low-profile decocker: a short paddle that will not snag a holster
    k.add(
      "steel",
      extrudeXY(
        poly(
          [
            [12, -18.5, 1.5],
            [30, -19, 1.5],
            [38, -22.6, 2],
            [37.4, -26.6, 2],
            [28, -25.6, 2],
            [14, -25.6, 2],
            [11.6, -22, 1.5],
          ],
          0
        ),
        -12.6,
        Z,
        0.5,
        3
      ),
      cylZ(3, Z, FRAME_HALF + 0.6, px, py, 18)
    );
    for (let x = 29; x < 37; x += 2)
      k.add("steel", box(x, x + 0.7, -25.4, -21, -12.75, -12.2));
  }
  return k.build();
}

/* fire control ------------------------------------------------------- */

export type HammerStyle = "spur" | "skeleton" | "bobbed";

/** Where the hammer strut hooks into the cocked hammer, under the pivot. */
const HOOK: Pt = (() => {
  const a = deg(HF.COCK);
  const [lx, ly] = [-1, -8];
  return [
    HF.HAMMER_PIVOT[0] + lx * Math.cos(a) - ly * Math.sin(a),
    HF.HAMMER_PIVOT[1] + lx * Math.sin(a) + ly * Math.cos(a),
  ];
})();
/** Seat of the mainspring, down the backstrap behind the magazine. */
const SPRING_SEAT: Pt = gripPt(62, 45.5);

export function hammer(style: HammerStyle): PartGeo {
  const [px, py] = HF.HAMMER_PIVOT;
  // drawn at rest (decocked), pivot at the origin, striking face towards +X
  const lower: Pt[] = [
    [-7.5, 9],
    [-6, 0],
    [-5, -5],
    [-1, -9.4],
    [4, -9],
    [6.4, -5],
    [7, 0],
    [4, 7],
    [-2.6, 16],
    [-5.4, 20],
  ];
  const top: (Pt | P3)[] =
    style === "bobbed"
      ? [
          [-6, 25.5],
          [-8.4, 27.4, 1.8],
          [-13, 26.8, 2],
          [-13.6, 22, 2],
          [-11, 15, 3],
        ]
      : [
          [-5.8, 28],
          [-7.2, 32.4, 2],
          [-11.4, 34.4, 2.6],
          [-16.4, 32.4, 2.6],
          [-17, 27.4, 2],
          [-13, 20, 3],
        ];
  const outline = poly([...lower, ...top] as P3[], 1.3);
  const geos: Geo[] = [];
  // the body is slimmer than the spur: it rides in the frame's hammer slot
  const holes =
    style === "skeleton"
      ? [circle(-11.4, 28.6, 2.6), slot(-3.4, 11, 11, 4, 62)]
      : [];
  geos.push(extrudeXY(withHoles(outline, ...holes), -3.1, 3.1, 0.7, 3));
  // a wider, well-rounded thumb pad on top of the spur
  const pad: (Pt | P3)[] =
    style === "bobbed"
      ? [
          [-6.2, 22.5],
          [-8.4, 27.4, 1.8],
          [-13, 26.8, 2],
          [-13.6, 21.6, 2],
        ]
      : [
          [-6.4, 25.4],
          [-7.2, 32.4, 2],
          [-11.4, 34.4, 2.6],
          [-16.4, 32.4, 2.6],
          [-17, 27.4, 2],
          [-14.6, 23.4, 2],
        ];
  const padShape = poly(pad as P3[], 1.2);
  if (style === "skeleton") padShape.holes.push(circle(-11.4, 28.6, 2.6));
  geos.push(extrudeXY(padShape, -4.3, 4.3, 1.1, 3));
  if (style !== "bobbed") {
    // checkering across the spur, following its curve so a thumb can ride it
    for (let a = 30; a <= 165; a += 15) {
      const r = 5.9;
      const g = rbox(-0.42, 0.42, -0.5, 0.75, -3.6, 3.6, 0.3, 1);
      rotZ(g, a - 90);
      tr(
        g,
        -11.4 + Math.cos(deg(a)) * r,
        28.6 + Math.sin(deg(a)) * r,
        0
      );
      geos.push(g);
    }
  } else {
    // shallow grooves on the bobbed top for a thumb to find when decocking by hand
    for (let x = -12.2; x < -8; x += 1.6) {
      const g = rbox(-0.35, 0.35, -0.5, 0.6, -3.4, 3.4, 0.25, 1);
      tr(g, x, 27.2 + (x + 10) * 0.12, 0);
      geos.push(g);
    }
  }
  // half-cock and full-cock hooks on the lower edge, where the sear bears
  const hooks = extrudeXY(
    poly(
      [
        [-1.5, -9.2],
        [1, -11],
        [3.2, -10.6],
        [3.6, -8.8],
      ],
      0.4
    ),
    -2.4,
    2.4,
    0.3,
    1
  );
  geos.push(hooks);
  const g = merge(geos);
  rotZ(g, HF.COCK);
  tr(g, px, py, 0);
  return new Kit()
    .add(style === "skeleton" ? "steelBright" : "steel", g)
    .add(
      "steel",
      cylZ(1.7, -FRAME_HALF - 0.15, FRAME_HALF + 0.15, px, py, 14),
      // pin heads, a hair proud of each side of the frame
      cylZ(2.2, FRAME_HALF - 0.2, FRAME_HALF + 0.35, px, py, 18, 1.9),
      cylZ(1.9, -FRAME_HALF - 0.35, -FRAME_HALF + 0.2, px, py, 18, 2.2)
    )
    .build();
}

export function hammerStrut(): PartGeo {
  const len = Math.hypot(SPRING_SEAT[0] - HOOK[0], SPRING_SEAT[1] - HOOK[1]);
  const k = new Kit()
    .add(
      "steelBright",
      cylX(1.2, -1.5, len - 6, 0, 0, 12),
      cylZ(1.4, -2.2, 2.2, -1.2, 0, 12)
    )
    .add("steel", helixX(2.3, 0.42, 10, len - 2, 11))
    .add("steelBright", tubeX(2.9, 1.3, len - 2, len, 0, 0, 20))
    .add(
      "steelBright",
      latheX(
        [
          [7.6, 1.2],
          [7.6, 2.9],
          [10, 2.9],
          [10, 1.2],
        ],
        0,
        0,
        20
      )
    );
  k.transform(
    new THREE.Matrix4()
      .makeTranslation(HOOK[0], HOOK[1], 0)
      .multiply(
        new THREE.Matrix4().makeRotationZ(
          Math.atan2(SPRING_SEAT[1] - HOOK[1], SPRING_SEAT[0] - HOOK[0])
        )
      )
  );
  return k.build();
}

export function sear(): PartGeo {
  const [px, py] = HF.SEAR_PIN;
  return new Kit()
    .add(
      "steelBright",
      extrudeXY(
        poly(
          [
            [4, -28],
            [15, -27.6],
            [16, -31],
            [13, -35],
            [5, -34.5],
          ],
          0.8
        ),
        -3.2,
        3.2,
        0.3
      )
    )
    .add("steel", cylZ(1.5, -FRAME_HALF - 0.15, FRAME_HALF + 0.15, px, py, 12))
    .build();
}

export type TriggerStyle = "da" | "flat" | "srt";

export function trigger(style: TriggerStyle): PartGeo {
  const [px, py] = HF.TRIGGER_PIN;
  const k = new Kit();
  if (style === "flat") {
    // straight blade: the finger lands at the same height every time
    k.add(
      "aluminum",
      extrudeXY(
        poly(
          [
            [92, -25, 0],
            [100, -25, 0],
            [101, -31, 1.5],
            [100.8, -55.8, 1.2],
            [102, -57.8, 1],
            [96.2, -58, 1.4],
            [95, -50, 3],
            [94.2, -36, 3],
            [92.4, -29, 1],
          ],
          0
        ),
        -3.8,
        3.8,
        1,
        2
      )
    );
    // overtravel stop screw behind the blade
    k.add("steel", cylX(1, 92, 94.6, -47, 0, 10));
  } else {
    // long curved double-action blade; the short-reset version sits a little
    // further back and hooks less, for a shorter reach
    const dx = style === "srt" ? -1.8 : 0;
    const pts: P3[] = [
      [92, -25, 0],
      [99.6, -25, 0],
      [100.6, -29, 2],
      [99 + dx, -36, 6],
      [97.6 + dx, -44, 6],
      [98.6 + dx, -52, 5],
      [101.8 + dx * 0.5, -57.6, 1.2],
      [99.2 + dx * 0.5, -59, 1.2],
      [95.6 + dx, -53, 5],
      [93.8 + dx, -44, 6],
      [94.6 + dx, -35, 5],
      [92.4, -29, 1],
    ];
    k.add(
      style === "srt" ? "steelBright" : "steel",
      extrudeXY(poly(pts, 0), -3.6, 3.6, 1.2, 2)
    );
    if (style === "srt") {
      for (let y = -54; y < -33; y += 2.2) {
        const g = box(-0.35, 0.35, -0.4, 0.4, -2.8, 2.8);
        // ride the curved front face: 99 at y -36, 97.6 at -44, 98.6 at -52
        const face =
          y > -44 ? 97.6 + ((y + 44) / 8) * 1.4 : 97.6 + ((-44 - y) / 8) * 1;
        tr(g, face + dx + 0.05, y, 0);
        k.add("steelBright", g);
      }
    }
  }
  // blades are drawn for a pivot at x = 96; carry them to the real pivot
  k.transform(new THREE.Matrix4().makeTranslation(px - 96, 0, 0));
  k.add("steel", cylZ(1.6, -FRAME_HALF - 0.15, FRAME_HALF + 0.15, px, py, 12));
  return k.build();
}

export function triggerBar(): PartGeo {
  return new Kit()
    .add(
      "steelBright",
      extrudeXY(
        poly(
          [
            [91, -29.5],
            [91, -32.5],
            [60, -32.3],
            [20, -31.8],
            [13, -29.5],
            [12, -25],
            [15, -24.5],
            [17, -28.3],
            [22, -29.2],
            [60, -29.6],
          ],
          0.7
        ),
        10.5,
        11.15,
        0.2
      ),
      cylZ(1.2, 9, 11.15, 89, -31, 10)
    )
    .build();
}

/* ------------------------------------------------------------------ */
/* grips                                                               */
/* ------------------------------------------------------------------ */

export type GripStyle = "polymer" | "g10" | "walnut" | "alu" | "wrap";

/** Right-hand panel outline; the top is cut level under the controls and clears the catch. */
const panelOutline = (end: number): P3[] => [
  atY(-28.5, 45, 4),
  atY(-31.5, 17, 7),
  atY(-45, 3, 6),
  gp(end - 2, 3, 6),
  gp(end - 2, 45, 7),
];

/** The one grip screw per side, as (s, d). */
export const gripScrew = (end: number): Pt => [end * 0.5 + 4, 25];

/** Outer face of each grip style, where the screw head sits. */
const PANEL_FACE: Record<GripStyle, number> = {
  polymer: 14.4,
  g10: 14.6,
  walnut: 14.9,
  alu: 13,
  wrap: 15.2,
};

const GRIP_MAT: Record<GripStyle, MatKey> = {
  polymer: "grips",
  g10: "grips",
  walnut: "wood",
  alu: "aluminum",
  wrap: "grips",
};

/** Square pyramids on a grid aligned to the grip: checkering or stipple, as one geometry. */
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

function rightPanel(style: Exclude<GripStyle, "wrap">, end: number): Kit {
  const k = new Kit();
  const mat = GRIP_MAT[style];
  const shape = poly(panelOutline(end));
  const face = PANEL_FACE[style];
  const [ss, sd] = gripScrew(end);
  const inner = xy([
    atY(-30.5, 43, 0),
    atY(-33.2, 18.4, 0),
    atY(-46, 5, 0),
    gp(end - 4, 5, 0),
    gp(end - 4, 43, 0),
  ]);
  if (style === "alu") {
    // thin machined slab with deep angled ribs: it slims the double-stack grip
    k.add(mat, extrudeXY(shape, FRAME_HALF, face - 1.1, 0.5, 2));
    const [sx, sy] = gripPt(ss, sd);
    const a = deg(24 - HF.RAKE);
    const dir: Pt = [Math.cos(a), Math.sin(a)];
    for (let t = -8; t < end + 6; t += 2.9) {
      const [ox, oy] = gripPt(t, 24);
      // walk along the rib line and keep the runs that sit on the panel face
      let run: number | null = null;
      for (let u = -34; u <= 34.01; u += 0.5) {
        const p: Pt = [ox + dir[0] * u, oy + dir[1] * u];
        const ok =
          inside(p, inner) && Math.hypot(p[0] - sx, p[1] - sy) > 6.4;
        if (ok && run === null) run = u;
        if ((!ok || u > 34) && run !== null) {
          const len = u - run;
          if (len > 3) {
            const m = (u + run) / 2 - 0.25;
            k.add(
              mat,
              extrudeXY(
                slot(
                  ox + dir[0] * m,
                  oy + dir[1] * m,
                  len - 0.5,
                  1.5,
                  24 - HF.RAKE
                ),
                face - 1.2,
                face,
                0.35,
                1
              )
            );
          }
          run = null;
        }
      }
    }
    k.add(mat, cylZ(5.6, face - 1.2, face, sx, sy, 28));
    return k;
  }
  if (style === "walnut") {
    // domed wood with a checkered field and a smooth border
    k.add(mat, extrudeXY(shape, FRAME_HALF, face - 0.6, 2.2, 4));
    const h = 0.9;
    const centres: Pt[] = [];
    for (let i = -10; i < 140; i++) {
      for (let j = -70; j < 70; j++) {
        const s = (i + j) * h;
        const d = (i - j) * h;
        if (s < -6 || s > end || d < 0 || d > 48) continue;
        if (Math.hypot(s - ss, d - sd) < 7.5) continue;
        const p = gripPt(s, d);
        if (!inside(p, inner)) continue;
        centres.push(p);
      }
    }
    k.add(mat, pyramids(centres, h, 0.7, face - 0.75));
    k.add(mat, cylZ(6, face - 1, face, ...gripPt(ss, sd), 28));
    return k;
  }
  if (style === "g10") {
    // slab with herringbone ridges milled across it
    k.add(mat, extrudeXY(shape, FRAME_HALF, face - 0.7, 0.8, 2));
    k.add(mat, cylZ(5, face - 0.8, face, ...gripPt(ss, sd), 24));
    for (let c = 0; c < 7; c++) {
      const d = 7.4 + c * 5.4;
      for (let s = -6; s < end; s += 3.1) {
        const p = gripPt(s, d);
        if (!inside(p, inner)) continue;
        if (Math.hypot(s - ss, d - sd) < 7.4) continue;
        const g = box(-2.3, 2.3, -0.62, 0.62, face - 0.8, face);
        rotZ(g, (c % 2 ? 38 : -38) - HF.RAKE);
        tr(g, p[0], p[1], 0);
        k.add(mat, g);
      }
    }
    return k;
  }
  // polymer: moulded panel with a stippled field and a smooth palm border
  k.add(mat, extrudeXY(shape, FRAME_HALF, face - 0.5, 1.3, 3));
  const bumps: Pt[] = [];
  for (let s = -4; s < end; s += 2.2) {
    for (let d = 4 + ((s / 2.2) % 2) * 1.1; d < 44; d += 2.2) {
      if (Math.hypot(s - ss, d - sd) < 6.6) continue;
      const p = gripPt(s, d);
      if (inside(p, inner)) bumps.push(p);
    }
  }
  k.add(mat, pyramids(bumps, 0.8, 0.5, face - 0.55));
  k.add(mat, cylZ(5.2, face - 0.6, face, ...gripPt(ss, sd), 24));
  return k;
}

/** Front-edge line of the wrap-around grip, with three finger grooves. */
function wrapFront(s: number, end: number): number {
  let d = -4.2;
  for (const f of [0.42, 0.62, 0.8]) {
    d += 2.8 * Math.exp(-(((s - f * end) / 4.4) ** 2));
  }
  return d;
}

function wrapGrip(end: number): Kit {
  const sTop = 26;
  const front: P3[] = [];
  for (let s = sTop; s <= end - 1.6; s += 2)
    front.push(gp(s, wrapFront(s, end)));
  const side: P3[] = [
    atY(-28.5, 45, 3),
    atY(-31.5, 17, 3),
    atY(-45, 2, 2),
    gp(sTop - 4, 2, 4),
    ...front,
    gp(end - 1.6, 50, 4),
    gp(26, 50, 4),
  ];
  const strap: P3[] = [...front, gp(end - 1.6, 0.6), gp(sTop, 0.6)];
  const back: P3[] = [
    gp(26, 47.4),
    gp(end - 1.6, 47.4),
    gp(end - 1.6, 50.6),
    gp(26, 50.6),
  ];
  const face = PANEL_FACE.wrap;
  const panel = extrudeXY(poly(side), FRAME_HALF, face, 1.8, 3);
  const k = new Kit().add(
    "grips",
    panel,
    mirrorZ(panel),
    extrudeXY(poly(strap), -14, 14, 2.6, 3),
    extrudeXY(poly(back), -14, 14, 2.6, 3)
  );
  const [ss, sd] = gripScrew(end);
  const bumps: Pt[] = [];
  for (let s = 20; s < end - 6; s += 3.2) {
    for (let d = 10 + ((s / 3.2) % 2) * 1.6; d < 44; d += 3.2) {
      if (Math.hypot(s - ss, d - sd) < 6) continue;
      bumps.push(gripPt(s, d));
    }
  }
  const pebbles = pyramids(bumps, 1.1, 0.45, face - 0.05);
  k.add("grips", pebbles, mirrorZ(pebbles));
  return k;
}

/** One side's grip panel (or the one-piece wrap-around, which ignores `side`). */
export function gripPanel(
  style: GripStyle,
  side: "left" | "right",
  end: number
): PartGeo {
  if (style === "wrap") return wrapGrip(end).build();
  const k = rightPanel(style, end);
  if (side === "left") k.transform(new THREE.Matrix4().makeScale(1, 1, -1));
  return k.build();
}

export function gripScrew3d(
  style: GripStyle,
  side: "left" | "right",
  end: number
): PartGeo {
  const z = PANEL_FACE[style] - 0.15;
  const [x, y] = gripPt(...gripScrew(end));
  const k = new Kit().add(
    "steel",
    cylZ(3.4, z, z + 0.95, x, y, 22, 2.7),
    cylZ(1.6, 9, z, x, y, 10)
  );
  // hex socket head: a dark recess reads as a hole under any light
  k.add("black", prismZ(1.25, z + 0.55, z + 0.98, 6, x, y));
  if (side === "left") k.transform(new THREE.Matrix4().makeScale(1, 1, -1));
  return k.build();
}

/* ------------------------------------------------------------------ */
/* magazine and magwell                                                */
/* ------------------------------------------------------------------ */

const MAG_TOP = -13.5;
const MAG_D0 = 6.4;
const MAG_D1 = 42.6;

/** How far down the grip each magazine's body runs, and where its base pad ends. */
const MAG_SPEC: Record<number, { body: number; pad: number }> = {
  10: { body: 84.6, pad: 86.6 },
  15: { body: 84.6, pad: 89.6 },
  17: { body: 85, pad: 93 },
  20: { body: 98, pad: 108 },
};
export const magBottom = (rounds: number) =>
  (MAG_SPEC[rounds] ?? MAG_SPEC[15]).pad;

export function magazine(rounds: number): PartGeo {
  const { body } = MAG_SPEC[rounds] ?? MAG_SPEC[15];
  const k = new Kit();
  const s0 = (d: number) => gripS(MAG_TOP, d);
  // double-stack tube: wide below, necking in to single-feed lips at the top
  k.add(
    "blued",
    extrudeXY(
      poly(
        [
          gripPt(s0(MAG_D0) + 9, MAG_D0),
          gripPt(body, MAG_D0),
          gripPt(body, MAG_D1),
          gripPt(s0(MAG_D1) + 9, MAG_D1),
        ],
        1
      ),
      -10,
      10,
      1.4,
      2
    ),
    extrudeXY(
      poly(
        [
          gripPt(s0(MAG_D0), MAG_D0 + 2),
          gripPt(s0(MAG_D0) + 10, MAG_D0 + 2),
          gripPt(s0(MAG_D1) + 10, MAG_D1),
          gripPt(s0(MAG_D1), MAG_D1),
        ],
        1
      ),
      -6.6,
      6.6,
      1,
      2
    )
  );
  // witness holes up the spine
  for (let s = 22; s < body - 6; s += 9.5) {
    const [x, y] = gripPt(s, MAG_D1 + 0.05);
    k.add("steel", cylZ(1.3, -6, -4.6, x, y, 10), cylZ(1.3, 4.6, 6, x, y, 10));
  }
  // the top round under the feed lips
  const x0 = gripPt(s0(MAG_D1), MAG_D1)[0] + 2.6;
  const cy = MAG_TOP + 1.2;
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
      cy,
      0,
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
      cy,
      0,
      18
    )
  );
  return k.build();
}

/** Base pad (floorplate on the 10 round): the part that differs most between capacities. */
export function magBasePad(rounds: number): PartGeo {
  const { body, pad } = MAG_SPEC[rounds] ?? MAG_SPEC[15];
  const k = new Kit();
  if (rounds === 10) {
    k.add(
      "steel",
      extrudeXY(
        poly(
          [
            gp(body - 0.2, 4.6),
            gp(pad, 4.6),
            gp(pad, 44.4),
            gp(body - 0.2, 44.4),
          ],
          0.6
        ),
        -10.8,
        10.8,
        0.5,
        2
      )
    );
    return k.build();
  }
  if (rounds === 20) {
    // tall aluminium extension: five more rounds and a big target for the palm
    k.add(
      "black",
      extrudeXY(
        poly(
          [
            gp(body - 0.4, 4.4, 1),
            gp(pad - 1.8, 2.6, 2),
            gp(pad, 4.6, 2),
            gp(pad, 45.6, 2.5),
            gp(pad - 2.5, 46.6, 2),
            gp(body - 0.4, 44.6, 1),
          ],
          0
        ),
        -11.6,
        11.6,
        2,
        3
      )
    );
    for (let s = body + 2; s < pad - 2.5; s += 2.4) {
      const g = extrudeXY(
        poly([
          gripPt(s, 46),
          gripPt(s + 1, 46),
          gripPt(s + 1, 46.9),
          gripPt(s, 46.9),
        ]),
        -9,
        9
      );
      k.add("black", g);
    }
    return k.build();
  }
  const lip = rounds === 17;
  k.add(
    "polymer",
    extrudeXY(
      poly(
        [
          gp(body - 0.2, 4, 1),
          gp(pad - 1.6, lip ? 0.4 : 2.6, 2),
          gp(pad, lip ? 2 : 4, 2),
          gp(pad, 45.4, 2.4),
          gp(body - 0.2, 45.2, 1),
        ],
        0
      ),
      lip ? -11.8 : -11,
      lip ? 11.8 : 11,
      2.2,
      3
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
function loft(rings: THREE.Vector3[][]): Geo {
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
  for (let i = 0; i < pos.length; i += 9) {
    vol +=
      pos[i] * (pos[i + 4] * pos[i + 8] - pos[i + 5] * pos[i + 7]) -
      pos[i + 1] * (pos[i + 3] * pos[i + 8] - pos[i + 5] * pos[i + 6]) +
      pos[i + 2] * (pos[i + 3] * pos[i + 7] - pos[i + 4] * pos[i + 6]);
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

export type MagwellStyle = "slim" | "comp";

/** Flared funnel that wraps the bottom of the grip. */
export function magwell(style: MagwellStyle, end: number): PartGeo {
  const s0 = end - 1.9;
  const big = style === "comp";
  const s1 = end + (big ? 15 : 10);
  const zB = big ? 19.6 : 16.6;
  const dF = big ? -7.4 : -4.6;
  const dB = big ? 56 : 52.6;
  const g = loft([
    ring(s0, -2.8, 50.8, 15.4, 4),
    ring(s1, dF, dB, zB, 6),
    ring(s1, dF + 3.2, dB - 3.2, zB - 3.2, 4),
    ring(s0, -0.4, 48.4, FRAME_HALF + 0.25, 2),
  ]);
  g.applyMatrix4(GRIP_M);
  const k = new Kit().add(big ? "redAnodized" : "black", g);
  const [sx, sy] = gripPt(s0 + 5, 49.5);
  k.add("steel", cylZ(1.8, -15.6, 15.6, sx, sy, 12));
  return k.build();
}
