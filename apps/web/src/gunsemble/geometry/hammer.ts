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
 * The frame's top is at y = -16, half a millimetre under the slide.
 *
 * The grip is laid out along a 16 degree grip axis from G0, the top of the
 * front strap: `gripPt(s, d)` is s mm down that axis and d mm back from the
 * front strap (the backstrap is at d = 48). Parts that follow the grip are
 * drawn in a local frame (a = -d, b = -s) and carried onto it with GRIP_M.
 * The frame's receiver is lofted from sections along X, its grip from oval
 * sections down the grip axis (see `gripSec`), with the panels in a shallow
 * recess between the straps. The hammer is modelled cocked. These are
 * stand-in models, not CAD.
 */
import {
  arc,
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
  flipWinding,
  helixX,
  Kit,
  latheX,
  loft,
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
  ring,
  rotZ,
  slot,
  THREE,
  tr,
  tubeX,
  type Vec3,
  withHoles,
} from "./kit";
import { realOr } from "./real/core";
import { realGuard } from "./real/hammer";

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

/**
 * Slide cross-section, drawn as [z, y]: flat sides and a flat top joined by
 * 5.6 mm radii, as on P226 / CZ 75 slides (two flat bevels read as a
 * faceted box under the studio lights).
 */
const SECTION: P3[] = [
  [-11.3, -15.5, 0],
  [11.3, -15.5, 0],
  [12.2, -14.6, 0],
  [12.2, 12.6, 5.6],
  [-12.2, 12.6, 5.6],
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
  // the nose rounds in, in plan, so the muzzle finds its way into a holster
  const taper = extrudeXZ(
    poly([
      [L - 17, HF.HALF_W + 0.01],
      [L - 9, 11.85],
      [L - 4.2, 11.2],
      [L - 1.8, 10.4],
      [L - 0.5, 9.7],
      [L + 2, 9.3],
      [L + 2, 20],
      [L - 17, 20],
    ]),
    -20,
    20
  );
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
  cs.push(cylX(3.3, L - 9, L + 1, HF.SPRING_Y, 0, 16)); // guide rod hole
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
  // the top of the nose rolls down to the muzzle in two facets, and the
  // bottom edge of the face carries a small chamfer
  cs.push(
    extrudeXY(
      poly([
        [L - 14, T + 0.02],
        [L - 6.5, 11.4],
        [L - 2.2, 9.9],
        [L, 8.6],
        [L + 1, 8.6],
        [L + 1, 20],
        [L - 14, 20],
      ]),
      -20,
      20
    ),
    extrudeXY(
      poly([
        [L - 1.6, -16],
        [L + 1, -16],
        [L + 1, -14.2],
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
        // the slide's own radiused top above the deck, a hair inside the flats
        poly(
          [
            [-12.06, Y, 0],
            [12.06, Y, 0],
            ...arc(6.6, 7, 5.6, 13, 90, 8)
              .slice(1)
              .map(([x, y]): P3 => [x, y, 0]),
            ...arc(-6.6, 7, 5.6, 90, 167, 8)
              .slice(0, -1)
              .map(([x, y]): P3 => [x, y, 0]),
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
    box(fx, fx + 10, base, HF.SLIDE_TOP - 0.05, -6.4, 6.4)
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
/* grip surface                                                        */
/* ------------------------------------------------------------------ */

/**
 * The grip is a family of cross-sections down the grip axis. Each one is a
 * flat-sided oval in (d, z): `d` runs back from the front strap, `z` across.
 * It is pinched at the front strap, full through the palm, eased at the
 * backstrap; the backstrap swells into the palm and the front strap is
 * undercut under the guard. The panels sit in a shallow recess between the
 * straps: the frame's sides there drop to RECESS_Z and the panels rebuild the
 * oval on top.
 */
// a rounder superellipse (4 read as a square tube against P226 / CZ 75 grips)
const GRIP_POW = 2.8;
/** Panel recess: front and back edges (d), floor (|z|) and the slope of its walls. */
const PANEL_D0 = 6.5;
const PANEL_D1 = 43;
const RECESS_Z = 10.6;
const WALL = 0.3;

const smooth = (t: number) => {
  const c = Math.min(1, Math.max(0, t));
  return c * c * (3 - 2 * c);
};

function gFront(end: number, s: number): number {
  // a high undercut behind the guard lets the hand ride up under the bore
  let d = s > 0 && s < 15 ? 1.6 * Math.sin((Math.PI * s) / 15) : 0;
  if (s > end - 5) d -= 0.5 * smooth((s - end + 5) / 5);
  return d;
}

function gBack(end: number, s: number): number {
  let d = BACK;
  // full under the beavertail, a slight waist, then the swell into the palm
  if (s > 0 && s < 28) d += 1.8 * Math.sin((Math.PI * s) / 28);
  if (s > 24) d += 2.2 * Math.sin(Math.PI * Math.min(1, (s - 24) / (end - 28)));
  if (s > end - 5) d += 0.5 * smooth((s - end + 5) / 5);
  // never let the backstrap rise out of the frame above the tang
  return Math.min(d, (-18 - G0[1] + COS * s) / SIN);
}

function gHalf(end: number, s: number): number {
  // narrow where the grip runs up into the receiver, so nothing stands proud of it
  let z = 11.4 + 3 * smooth((s + 3) / 7);
  z += 0.6 * Math.sin(Math.PI * smooth((s - 10) / (end - 14)));
  if (s > end - 5) z += 0.3 * smooth((s - end + 5) / 5);
  return z;
}

/** Width factor across the section: tight at the front strap, full mid-palm, eased at the back. */
const gTaper = (t: number) =>
  t < 0.45
    ? 0.86 + 0.14 * Math.sin((t / 0.45) * (Math.PI / 2))
    : 0.93 + 0.07 * Math.cos(((t - 0.45) / 0.55) * (Math.PI / 2));

interface GripSec {
  s: number;
  df: number;
  db: number;
  h: number;
}
const gripSec = (end: number, s: number): GripSec => ({
  s,
  df: gFront(end, s),
  db: gBack(end, s),
  h: gHalf(end, s),
});

/** Section point at angle `th` (0 = backstrap, pi/2 = right side, pi = front strap) as [d, z]. */
function secUV(g: GripSec, th: number): Pt {
  const dc = (g.df + g.db) / 2;
  const dh = (g.db - g.df) / 2;
  const e = 2 / GRIP_POW;
  const c = Math.cos(th);
  const sn = Math.sin(th);
  const u = dc + dh * Math.sign(c) * Math.abs(c) ** e;
  const v =
    g.h *
    Math.sign(sn) *
    Math.abs(sn) ** e *
    gTaper((u - g.df) / (g.db - g.df));
  return [u, v];
}

/** Angle on the right half at which the section passes depth d. */
function secTheta(g: GripSec, d: number): number {
  const dc = (g.df + g.db) / 2;
  const dh = (g.db - g.df) / 2;
  const t = Math.max(-1, Math.min(1, (d - dc) / dh));
  return Math.acos(Math.sign(t) * Math.abs(t) ** (GRIP_POW / 2));
}

/** |z| of the bare grip oval at (s, d). */
const surfZ = (end: number, s: number, d: number) => {
  const g = gripSec(end, s);
  return secUV(g, secTheta(g, d))[1];
};

const gripXYZ = (s: number, u: number, v: number): Vec3 => {
  const [x, y] = gripPt(s, u);
  return [x, y, v];
};

/**
 * Ring angles: a fixed count per stretch (back cap, recess wall, panel
 * floor, wall, front cap) so every station has the same number of points and
 * the recess walls fall exactly on ring points.
 */
function ringAngles(g: GripSec): { th: number; floor: boolean }[] {
  const CAP = 7;
  const SIDE = 12;
  const tb1 = secTheta(g, PANEL_D1 + WALL);
  const tb2 = secTheta(g, PANEL_D1 - WALL);
  const tf2 = secTheta(g, PANEL_D0 + WALL);
  const tf1 = secTheta(g, PANEL_D0 - WALL);
  const right: { th: number; floor: boolean }[] = [];
  for (let i = 0; i < CAP; i++)
    right.push({ th: (tb1 * i) / CAP, floor: false });
  right.push({ th: tb1, floor: false });
  for (let i = 0; i <= SIDE; i++)
    right.push({ th: tb2 + ((tf2 - tb2) * i) / SIDE, floor: true });
  right.push({ th: tf1, floor: false });
  for (let i = 1; i < CAP; i++)
    right.push({ th: tf1 + ((Math.PI - tf1) * i) / CAP, floor: false });
  const left = right
    .slice(1)
    .reverse()
    .map((a) => ({ th: 2 * Math.PI - a.th, floor: a.floor }));
  return [...right, { th: Math.PI, floor: false }, ...left];
}

/** One frame section of the grip; `recess` drops the sides to the panel floor. */
function frameRing(end: number, s: number, recess: boolean): Vec3[] {
  const g = gripSec(end, s);
  return ringAngles(g).map(({ th, floor }) => {
    const [u, v0] = secUV(g, th);
    const v =
      floor && recess ? Math.sign(v0) * Math.min(Math.abs(v0), RECESS_Z) : v0;
    return gripXYZ(s, u, v);
  });
}

/** Bottom of the panel recess, a little above the toe of the grip. */
const recessEnd = (end: number) => end - 2.6;

function gripFrame(end: number): Geo {
  const sB = recessEnd(end);
  const rings: Vec3[][] = [];
  for (let s = -9; s < sB - 1; s += 3) rings.push(frameRing(end, s, true));
  rings.push(frameRing(end, sB, true));
  rings.push(frameRing(end, sB + 0.7, false));
  rings.push(frameRing(end, end - 1.2, false));
  // a small chamfer round the toe
  const g = gripSec(end, end - 1.2);
  const dc = (g.df + g.db) / 2;
  rings.push(
    ringAngles(g).map(({ th }) => {
      const [u, v] = secUV(g, th);
      return gripXYZ(end, dc + (u - dc) * 0.96, v * 0.93);
    })
  );
  return loft(rings);
}

/** Top edge of the panels (s) along d: cut down at the front to clear the magazine catch. */
const PANEL_TOP: Pt[] = [
  [PANEL_D0, 13.6],
  [9.5, 13.2],
  [15, 4.4],
  [30, 3.8],
  [38, 4.6],
  [PANEL_D1, 7.2],
];
function panelTop(d: number): number {
  for (let i = 1; i < PANEL_TOP.length; i++) {
    const [d0, s0] = PANEL_TOP[i - 1];
    const [d1, s1] = PANEL_TOP[i];
    if (d <= d1 || i === PANEL_TOP.length - 1)
      return s0 + (s1 - s0) * smooth((d - d0) / (d1 - d0));
  }
  return PANEL_TOP[0][1];
}

/* ------------------------------------------------------------------ */
/* frame                                                               */
/* ------------------------------------------------------------------ */

/** Frame half-width: a touch narrower than the slide so the slide reads as a separate part. */
const FRAME_HALF = 11.2;
/** Top of the frame: half a millimetre under the slide, for a shadow line between them. */
const FRAME_TOP = HF.FRAME_TOP - 0.5;

/** One receiver section across the bore axis. */
interface Station {
  x: number;
  top: number;
  bot: number;
  /** Half-width at the top and at the bottom. */
  w: number;
  wb: number;
  /** Corner radii, top and bottom. */
  rt: number;
  rb: number;
  /** Open channel down the middle (hammer slot, barrel lug well): half-width and floor. */
  c: number;
  cy: number;
}

/** Rounded U-section: rails either side of an optional channel, radiused all round. */
function uSection(st: Station): Vec3[] {
  const { x, top, bot } = st;
  const h = top - bot;
  const rt = Math.min(st.rt, h * 0.45, st.w * 0.8);
  const rb = Math.min(st.rb, h * 0.45, st.wb * 0.8);
  const c = Math.min(st.c, st.w - rt - 0.3);
  const cy = st.cy >= top ? top : Math.max(st.cy, bot + 1.5);
  const pts: Pt[] = [[c, top]];
  const arc = (
    cz: number,
    cyy: number,
    r: number,
    a0: number,
    a1: number,
    n: number
  ) => {
    for (let i = 0; i <= n; i++) {
      const a = deg(a0 + ((a1 - a0) * i) / n);
      pts.push([cz + r * Math.cos(a), cyy + r * Math.sin(a)]);
    }
  };
  arc(st.w - rt, top - rt, rt, 90, 0, 3);
  arc(st.wb - rb, bot + rb, rb, 0, -90, 4);
  arc(-(st.wb - rb), bot + rb, rb, -90, -180, 4);
  arc(-(st.w - rt), top - rt, rt, 180, 90, 3);
  pts.push([-c, top], [-c, cy], [c, cy]);
  return pts.map(([z, y]) => [x, y, z]);
}

/** Side-view stations of the receiver, tang to nose. */
function receiverStations(style: FrameStyle): Station[] {
  const F = FRAME_SPEC[style];
  const T = FRAME_TOP;
  const W = FRAME_HALF;
  const D = HF.DUST_Y;
  // [x, top, bottom, width factor, top radius, bottom radius]
  const tang: [number, number, number, number, number, number][] =
    style === "steel"
      ? [
          [-24.8, -21.4, -24.2, 0.5, 1.2, 1.2],
          [-24.1, -20.2, -25.8, 0.74, 2, 2.2],
          [-22, -19.4, -27.4, 0.88, 2, 3],
          [-17.5, -18.4, -29, 0.96, 1.6, 4],
          [-12, -17.2, -30.6, 1, 1.2, 4],
          [-6, -16.2, -31.8, 1, 0.8, 4],
          [0, T, -33.4, 1, 0.8, 4],
          [5, T, -35.2, 1, 0.8, 4],
        ]
      : [
          [-13.6, -18.6, -21, 0.5, 1.2, 1.2],
          [-13, -17.5, -22.6, 0.74, 2, 2.2],
          [-11.6, -16.7, -24.6, 0.88, 1.8, 3],
          [-9, -16.2, -26.8, 0.96, 1.2, 4],
          [-5, T, -29.6, 1, 0.8, 4],
          [0, T, -32.4, 1, 0.8, 4],
          [5, T, -35, 1, 0.8, 4],
        ];
  const out: Station[] = tang.map(([x, top, bot, f, rt, rb]) => ({
    x,
    top,
    bot,
    w: W * f,
    wb: W * f,
    rt,
    rb,
    // the hammer rides in a slot between the frame's rear ears
    c: x > -7.5 ? 4.2 : 0,
    cy: x > -7.5 ? Math.max(bot + 3.5, -31.5) : 1,
  }));
  const st = (
    x: number,
    top: number,
    bot: number,
    w: number,
    wb: number,
    rb: number,
    c = 0,
    cy = 1
  ): Station => ({ x, top, bot, w, wb, rt: 0.8, rb, c, cy });
  out.push(
    st(10, T, -36.5, W, RECESS_Z, 3, 4.2, -31.5),
    st(15, T, -36.5, W, RECESS_Z, 3, 4.2, -31.5),
    st(17.5, T, -33, W, RECESS_Z, 3),
    st(19.5, T, D, W, 10.4, 2.6)
  );
  // open well for the barrel's cam lug, the locking insert and the guide rod head
  const lugWell = (x: number) => st(x, T, D, W, 10.4, 2.6, 8.6, -23.5);
  out.push(lugWell(22), lugWell(F.front - 7));
  const f = F.front;
  if (F.railed) {
    // a short chamfered nose ahead of the rail
    out.push(
      st(f - 5, T, D, W, 10.4, 2.6),
      st(f - 3.6, T, D, W, 10.4, 2.6),
      st(f - 2, T - 0.05, -28.2, W - 0.15, 10.2, 2.4),
      st(f - 0.9, T - 0.2, -25.2, W - 0.5, 9.8, 2),
      st(f - 0.25, T - 0.5, -21.5, W - 1.1, 9.2, 1.6),
      st(f, T - 1, -18.8, W - 1.9, 8.4, 1.2)
    );
  } else {
    // smooth, rounded nose on the compact's short dust cover
    out.push(
      st(f - 9, T, D, W, 10.4, 2.6),
      st(f - 4.8, T, -28.9, W, 10.3, 2.6),
      st(f - 2.4, T - 0.05, -26.8, W - 0.2, 10, 2.4),
      st(f - 0.9, T - 0.2, -23.4, W - 0.6, 9.4, 2),
      st(f - 0.2, T - 0.5, -20, W - 1.3, 8.6, 1.5),
      st(f, T - 1, -18, W - 2.2, 7.6, 1)
    );
  }
  return out;
}

/** Loop of the trigger guard: a rounded, slightly squared section swept round its centre line. */
function triggerGuard(steel: boolean): Geo {
  const real = realOr("hammer-fired trigger guard", () => realGuard(steel));
  if (real) return real;
  const GF = HF.GUARD_FRONT;
  const pts: Pt[] = steel
    ? [
        [GF - 2.6, -28],
        [GF - 1, -40],
        [GF + 0.2, -52],
        [GF + 0.4, -59],
        [GF - 1.6, -62.6],
        [GF - 8, -63.6],
        [92, -63.8],
        [72, -63.6],
        [58, -63],
        [49.5, -62.4],
      ]
    : [
        [GF - 2.6, -28],
        [GF - 1.8, -38],
        [GF - 2, -48],
        [GF - 4.4, -56.4],
        [GF - 10.5, -61.6],
        [96, -63],
        [80, -63.2],
        [66, -63],
        [56, -62.6],
        [49.5, -62.2],
      ];
  const curve = new THREE.CatmullRomCurve3(
    pts.map(([x, y]) => new THREE.Vector3(x, y, 0)),
    false,
    "centripetal"
  );
  const N = 40;
  const rings: Vec3[][] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const p = curve.getPoint(t);
    const tg = curve.getTangent(t);
    const nx = -tg.y;
    const ny = tg.x;
    // a touch heavier at the bottom, where the support hand's finger wraps it
    const th = 2.8 + 0.4 * Math.sin(Math.PI * t);
    rings.push(
      ring(
        0,
        0,
        th,
        steel ? 5.8 : 5.6,
        (u, v) => [p.x + nx * u, p.y + ny * u, v],
        20,
        3.6
      )
    );
  }
  return loft(rings);
}

/** A strip lying on the grip surface between angles th0..th1, standing `off` proud. */
function gripStrip(
  end: number,
  s0: number,
  s1: number,
  th0: number,
  th1: number,
  off: number
): Geo {
  const K = 9;
  const rings: Vec3[][] = [];
  for (const s of [s0, s1]) {
    const g = gripSec(end, s);
    const dc = (g.df + g.db) / 2;
    const outer: Vec3[] = [];
    const inner: Vec3[] = [];
    for (let i = 0; i < K; i++) {
      const th = th0 + ((th1 - th0) * i) / (K - 1);
      const p = secUV(g, th);
      const q = secUV(g, th + 0.01);
      let nu = q[1] - p[1];
      let nv = -(q[0] - p[0]);
      const len = Math.hypot(nu, nv) || 1;
      nu /= len;
      nv /= len;
      if (nu * (p[0] - dc) + nv * p[1] < 0) {
        nu = -nu;
        nv = -nv;
      }
      outer.push(gripXYZ(s, p[0] + nu * off, p[1] + nv * off));
      inner.push(gripXYZ(s, p[0] - nu * 0.5, p[1] - nv * 0.5));
    }
    rings.push([...outer, ...inner.reverse()]);
  }
  return loft(rings);
}

export function frame(style: FrameStyle): PartGeo {
  const F = FRAME_SPEC[style];
  const end = F.gripEnd;
  const steel = style === "steel";
  const k = new Kit().add(
    "metal",
    loft(receiverStations(style).map(uSection)),
    gripFrame(end),
    triggerGuard(steel)
  );
  // dark slot the trigger comes out of
  k.add(
    "black",
    box(86.5, 101.5, HF.DUST_Y - 0.12, HF.DUST_Y + 0.4, -4.3, 4.3)
  );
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
    for (let s = 24; s < end - 6; s += 2.6)
      k.add(
        "metal",
        gripStrip(end, s, s + 1.2, Math.PI - 0.75, Math.PI + 0.75, 0.45)
      );
    // hooked toe on the squared guard, for a support-hand finger
    const GF = HF.GUARD_FRONT;
    k.add("metal", rbox(GF - 1, GF + 4.6, -64.4, -59, -4.4, 4.4, 1.8, 2));
    // grooves across the front of the guard
    for (let y = -55; y < -37; y += 2.4) {
      const x = GF - 1 + ((y + 40) / -12) * 1.2 + 3.05;
      const g = rbox(-0.6, 0.6, -0.55, 0.55, -4.2, 4.2, 0.3, 1);
      rotZ(g, -6);
      tr(g, x, y, 0);
      k.add("metal", g);
    }
  }
  return k.build();
}

/* controls ----------------------------------------------------------- */

/** A control point of a swept lever: side-view x, y, width across the path, thickness. */
type LeverPt = [number, number, number, number];

/** Width (2) or thickness (3) of a lever at curve parameter t. */
function leverAt(pts: LeverPt[], t: number, i: 2 | 3): number {
  const f = t * (pts.length - 1);
  const a = Math.min(Math.floor(f), pts.length - 2);
  const r = f - a;
  return pts[a][i] * (1 - r) + pts[a + 1][i] * r;
}

/**
 * A small cast or machined part swept along a side-view path: a rounded
 * section whose width and thickness follow the control points, with both
 * ends rounded off. Flat-backed against a frame flank at z0 (growing towards
 * `dir`), or centred on z0 when `centred`.
 */
function lever(
  pts: LeverPt[],
  z0: number,
  dir: 1 | -1,
  centred = false,
  n = 20
): Geo {
  const curve = new THREE.CatmullRomCurve3(
    pts.map(([x, y]) => new THREE.Vector3(x, y, 0)),
    false,
    "centripetal"
  );
  const M = 16;
  const lerpAt = (t: number, i: 2 | 3) => leverAt(pts, t, i);
  const section = (
    x: number,
    y: number,
    nx: number,
    ny: number,
    w: number,
    th: number
  ) => {
    const out: Vec3[] = [];
    for (let i = 0; i < M; i++) {
      const a = (i / M) * Math.PI * 2;
      const c = Math.cos(a);
      const s = Math.sin(a);
      // domed outer face, near-flat back where it bears on the frame
      const pw = centred ? 2.8 : s > 0 ? 2.4 : 7;
      const u = (w / 2) * Math.sign(c) * Math.abs(c) ** (2 / pw);
      const sv = Math.sign(s) * Math.abs(s) ** (2 / pw);
      const v = centred ? z0 + (th / 2) * sv : z0 + dir * (th / 2) * (1 + sv);
      out.push([x + nx * u, y + ny * u, v]);
    }
    return out;
  };
  const rings: Vec3[][] = [];
  const cap = (t: number, sgn: 1 | -1) => {
    const p = curve.getPoint(t);
    const tg = curve.getTangent(t);
    const w = lerpAt(t, 2);
    const th = lerpAt(t, 3);
    // two shrinking rings past the end approximate a round end
    const steps: [number, number][] = [
      [0.9, 0.44],
      [0.55, 0.84],
    ];
    const list = steps.map(([o, f]) =>
      section(
        p.x + tg.x * sgn * o * (w / 2),
        p.y + tg.y * sgn * o * (w / 2),
        -tg.y,
        tg.x,
        w * f,
        th * (0.45 + 0.55 * f)
      )
    );
    return sgn < 0 ? list : list.reverse();
  };
  rings.push(...cap(0, -1));
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const p = curve.getPoint(t);
    const tg = curve.getTangent(t);
    rings.push(section(p.x, p.y, -tg.y, tg.x, lerpAt(t, 2), lerpAt(t, 3)));
  }
  rings.push(...cap(1, 1));
  return loft(rings);
}

/** Grooves across a lever's face (it bears on the frame at z0), square to its path at `ts`. */
function leverGrooves(
  pts: LeverPt[],
  ts: number[],
  len: number,
  z0: number,
  dir: 1 | -1
): Geo[] {
  const curve = new THREE.CatmullRomCurve3(
    pts.map(([x, y]) => new THREE.Vector3(x, y, 0)),
    false,
    "centripetal"
  );
  return ts.map((t) => {
    const p = curve.getPoint(t);
    const tg = curve.getTangent(t);
    const g = rbox(-0.42, 0.42, -len / 2, len / 2, -0.45, 0.45, 0.3, 1);
    rotZ(g, (Math.atan2(tg.y, tg.x) * 180) / Math.PI);
    tr(g, p.x, p.y, z0 + dir * (leverAt(pts, t, 3) - 0.2));
    return g;
  });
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

/** Where a lever sits on the left flank of the frame. */
const FLANK = -FRAME_HALF + 0.05;

export function slideStop(slim: boolean): PartGeo {
  const [px, py] = HF.STOP_PIN;
  const path: LeverPt[] = slim
    ? [
        [px, py, 9.4, 2],
        [92, -21.4, 7.2, 1.7],
        [82, -21.2, 6.4, 1.6],
        [70.5, -21.2, 6.6, 1.9],
      ]
    : [
        [px, py, 9.4, 2],
        [93, -21.4, 7.4, 1.8],
        [83, -21.2, 6.4, 1.8],
        [73, -21.2, 7.2, 2.4],
        // extended thumb pad: a raised, rounded shelf
        [64.5, -21.4, 8.2, 3.6],
      ];
  const k = new Kit().add(
    "steel",
    lever(path, FLANK, -1),
    // the tab that rises into the slide's notch to hold it open
    extrudeXY(
      poly(
        [
          [81.6, -19.5],
          [83, -13.4],
          [91, -13.4],
          [92.4, -19.5],
        ],
        0.6
      ),
      -12.2,
      -10.2,
      0.3,
      2
    ),
    cylZ(1.9, -FRAME_HALF - 0.1, 8, px, py, 14),
    // domed head of the cross pin, proud of the lever
    cylZ(2.2, -14.05, -13, px, py, 20, 3)
  );
  k.add(
    "steel",
    leverGrooves(
      path,
      slim ? [0.8, 0.88, 0.96] : [0.8, 0.85, 0.9, 0.95],
      slim ? 4.2 : 5.6,
      FLANK,
      -1
    )
  );
  return k.build();
}

export function takedownLever(): PartGeo {
  const [px, py] = HF.TAKEDOWN_PIN;
  const arm: LeverPt[] = [
    [px, py, 7.6, 2],
    [120.5, -23.4, 5.4, 1.9],
    [126.5, -24.8, 5, 2.3],
    [129.4, -25.4, 6, 2.9],
  ];
  return new Kit()
    .add(
      "steel",
      lever(arm, FLANK, -1),
      // round hub, domed over the cross shaft
      cylZ(4.7, -12.4, FLANK, px, py, 28),
      cylZ(3.4, -13.6, -12.4, px, py, 28, 4.7),
      cylZ(2.2, -FRAME_HALF - 0.1, FRAME_HALF + 0.3, px, py, 14),
      leverGrooves(arm, [0.86, 0.93], 4.2, FLANK, -1)
    )
    .add("steelBright", cylZ(1.2, -13.9, -13.5, px, py, 12))
    .build();
}

/** Centre of the magazine catch button, behind the trigger guard on the left. */
export const CATCH_AT: Pt = (() => {
  const [x, y] = atY(-37, 6);
  return [x, y];
})();

export function magCatch(): PartGeo {
  const [cx, cy] = CATCH_AT;
  // an oval button, its long axis down the grip, domed for the thumb
  const ax = GRIP_AXIS;
  const button: LeverPt[] = [
    [cx - ax[0] * 1.6, cy - ax[1] * 1.6, 7.4, 2.7],
    [cx + ax[0] * 1.6, cy + ax[1] * 1.6, 7.4, 2.7],
  ];
  const k = new Kit().add(
    "steel",
    lever(button, -11, -1, false, 4),
    // the cross bolt that reaches through the frame to the magazine notch
    box(cx - 2.4, cx + 2.4, cy - 2.2, cy + 2.2, -11.2, 9)
  );
  for (let i = -2; i <= 2; i++) {
    const g = rbox(
      -3.4 + Math.abs(i) * 0.5,
      3.4 - Math.abs(i) * 0.5,
      -0.3,
      0.3,
      -0.25,
      0.25,
      0.12,
      1
    );
    rotZ(g, -HF.RAKE);
    tr(
      g,
      cx + ax[0] * i * 1.3,
      cy + ax[1] * i * 1.3,
      -13.62 + Math.abs(i) * 0.12
    );
    k.add("steel", g);
  }
  return k.build();
}

export type ControlStyle = "decocker" | "ambi" | "slim";

export function controls(style: ControlStyle): PartGeo {
  const [px, py] = HF.CTRL_PIVOT;
  const k = new Kit().add(
    "steel",
    cylZ(2.2, -FRAME_HALF - 0.1, FRAME_HALF + 0.1, px, py, 14),
    // domed hub over the pivot
    cylZ(4.5, -12.7, FLANK, px, py, 28),
    cylZ(3.2, -13.9, -12.7, px, py, 28, 4.5)
  );
  if (style === "decocker") {
    const path: LeverPt[] = [
      [px, py, 8.4, 2.1],
      [24, -21.8, 6.2, 2],
      [32, -23, 5.4, 2],
      [38.5, -25.2, 7.6, 2.8],
      // the paddle the thumb presses down to drop the hammer safely
      [43.5, -27.6, 8.8, 3.6],
    ];
    k.add(
      "steel",
      lever(path, FLANK, -1),
      leverGrooves(path, [0.8, 0.86, 0.92], 6, FLANK, -1),
      cylZ(3, FLANK, FRAME_HALF + 0.9, px, py, 18)
    );
  } else if (style === "ambi") {
    // a shelf the thumb rides on; pushed up it blocks hammer and trigger
    const path: LeverPt[] = [
      [px, py, 8.2, 2],
      [26, -20.2, 5.4, 1.9],
      [34, -19.3, 6.4, 2.6],
      [40.6, -19.2, 7.4, 3.6],
    ];
    const left = merge([
      lever(path, FLANK, -1),
      ...leverGrooves(path, [0.62, 0.7, 0.78, 0.86], 5.2, FLANK, -1),
    ]);
    k.add(
      "steel",
      left,
      mirrorZ(left.clone()),
      cylZ(4.5, -FLANK, 12.7, px, py, 28),
      cylZ(4.5, 12.7, 13.9, px, py, 28, 3.2)
    );
  } else {
    // low-profile decocker: a short paddle that will not snag a holster
    const path: LeverPt[] = [
      [px, py, 8, 1.8],
      [27, -22.4, 5.6, 1.5],
      [35.6, -24.6, 6.6, 1.9],
    ];
    k.add(
      "steel",
      lever(path, FLANK, -1),
      leverGrooves(path, [0.8, 0.9], 4, FLANK, -1),
      cylZ(3, FLANK, FRAME_HALF + 0.6, px, py, 18)
    );
  }
  return k.build();
}

/* fire control ------------------------------------------------------- */

export type HammerStyle = "spur" | "skeleton" | "bobbed";

/** Where the hammer strut hooks into the cocked hammer, under the pivot. */
const HOOK: Pt = (() => {
  const a = deg(HF.COCK);
  const [lx, ly] = [2, -8.5];
  return [
    HF.HAMMER_PIVOT[0] + lx * Math.cos(a) - ly * Math.sin(a),
    HF.HAMMER_PIVOT[1] + lx * Math.sin(a) + ly * Math.cos(a),
  ];
})();
/** Seat of the mainspring, down the backstrap behind the magazine. */
const SPRING_SEAT: Pt = gripPt(62, 41);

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
  // a wider, domed thumb pad swept round the top of the spur (round the
  // lightening hole on the skeleton hammer, which makes it a ring)
  const C: Pt = style === "bobbed" ? [-10.2, 23.4] : [-11.4, 28.6];
  const R = style === "skeleton" ? 4.4 : style === "bobbed" ? 1.9 : 3.1;
  const band = style === "skeleton" ? 3.2 : style === "bobbed" ? 4 : 5.4;
  const [a0, a1] = style === "bobbed" ? [35, 175] : [10, 212];
  const arc: LeverPt[] = [];
  for (let i = 0; i <= 6; i++) {
    const a = deg(a0 + ((a1 - a0) * i) / 6);
    // fuller over the crown, where the thumb lands
    const crown = Math.sin((Math.PI * i) / 6);
    arc.push([
      C[0] + R * Math.cos(a),
      C[1] + R * Math.sin(a),
      band + 0.6 * crown,
      7.4 + 1.4 * crown,
    ]);
  }
  geos.push(lever(arc, 0, 1, true, 16));
  if (style !== "bobbed") {
    // checkering across the spur, following its curve so a thumb can ride it
    for (let a = 45; a <= 165; a += 15) {
      const r = R + band / 2 + 0.45;
      const g = rbox(-0.38, 0.38, -0.5, 0.42, -3.6, 3.6, 0.25, 1);
      rotZ(g, a - 90);
      tr(g, -11.4 + Math.cos(deg(a)) * r, 28.6 + Math.sin(deg(a)) * r, 0);
      geos.push(g);
    }
  } else {
    // shallow grooves on the bobbed top for a thumb to find when decocking by hand
    for (let x = -12.2; x < -8; x += 1.6) {
      const g = rbox(-0.35, 0.35, -0.5, 0.6, -3.4, 3.4, 0.25, 1);
      tr(g, x, 26.4 + (x + 10) * 0.12, 0);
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
      cylZ(2.7, FRAME_HALF - 0.2, FRAME_HALF + 0.45, px, py, 20, 2.2),
      cylZ(2.2, -FRAME_HALF - 0.45, -FRAME_HALF + 0.2, px, py, 20, 2.7)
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
    .add("steel", helixX(2, 0.4, 10, len - 2, 11))
    .add("steelBright", tubeX(2.6, 1.3, len - 2, len, 0, 0, 20))
    .add(
      "steelBright",
      latheX(
        [
          [7.6, 1.2],
          [7.6, 2.6],
          [10, 2.6],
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
  // drawn a little low; lifted clear of the dust cover's rounded underside
  return new Kit()
    .add(
      "steelBright",
      extrudeXY(
        poly(
          [
            [91, -27.6],
            [91, -30.4],
            [60, -30.2],
            [20, -30],
            [13, -28.4],
            [12, -24.6],
            [15, -24.2],
            [17, -27.2],
            [22, -27.6],
            [60, -27.8],
          ],
          0.7
        ),
        // tucked inside the frame wall, clear of its rounded lower edge
        7.8,
        8.5,
        0.2
      ),
      cylZ(1.2, 6.6, 8.5, 89, -29.4, 10)
    )
    .transform(new THREE.Matrix4().makeTranslation(0, 1.4, 0))
    .build();
}

/* ------------------------------------------------------------------ */
/* grips                                                               */
/* ------------------------------------------------------------------ */

export type GripStyle = "polymer" | "g10" | "walnut" | "alu" | "wrap";

/** The one grip screw per side, as (s, d). */
export const gripScrew = (end: number): Pt => [end * 0.5 + 4, 25];

/** How far each style's face stands off the grip oval, and how round its border is. */
const PANEL: Record<GripStyle, { off: number; edge: number }> = {
  polymer: { off: 0, edge: 1.4 },
  g10: { off: 0.2, edge: 0.8 },
  walnut: { off: 0.5, edge: 1.8 },
  // thin slabs: they take a few millimetres off the grip
  alu: { off: -1.4, edge: 0.6 },
  wrap: { off: 0.8, edge: 1.6 },
};

const GRIP_MAT: Record<GripStyle, MatKey> = {
  polymer: "grips",
  g10: "grips",
  walnut: "wood",
  alu: "aluminum",
  wrap: "grips",
};

/** |z| of a panel's face at (s, d), away from its border. */
const panelZ = (style: GripStyle, end: number, s: number, d: number) =>
  Math.max(surfZ(end, s, d) + PANEL[style].off, RECESS_Z + 0.9);

/** Square pyramids on a grid aligned to the grip, each standing on its own base point. */
function pyramids(centres: Vec3[], h: number, height: number) {
  const A: Pt = [-SIN * h, -COS * h];
  const B: Pt = [-COS * h, SIN * h];
  const pos: number[] = [];
  for (const [cx, cy, z0] of centres) {
    const q: Pt[] = [
      [cx + A[0], cy + A[1]],
      [cx - B[0], cy - B[1]],
      [cx - A[0], cy - A[1]],
      [cx + B[0], cy + B[1]],
    ];
    for (let i = 0; i < 4; i++) {
      const p = q[i];
      const r = q[(i + 1) % 4];
      pos.push(p[0], p[1], z0, r[0], r[1], z0, cx, cy, z0 + height);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return norm(g);
}

/**
 * The right-hand panel as a curved slab: its face follows the grip oval (plus
 * the style's stand-off), its border is rounded down into the recess, and its
 * back lies flat on the recess floor. `s1` cuts it short (the wrap-around
 * sleeve takes over below).
 */
function panelSlab(
  style: GripStyle,
  end: number,
  s1 = recessEnd(end) + 0.05
): Geo {
  const a = PANEL_D0 + WALL + 0.3;
  const b = PANEL_D1 - WALL - 0.3;
  const r = PANEL[style].edge;
  // stations bunched at the border so the round-over reads
  const edges = [0, 0.3 * r, 0.75 * r, r];
  const spread = (len: number, mid: number) => {
    const out = edges.map((e) => Math.min(e, len / 2));
    for (let i = 1; i < mid; i++) out.push(r + ((len - 2 * r) * i) / mid);
    for (const e of [...edges].reverse()) out.push(len - Math.min(e, len / 2));
    return out;
  };
  const cols = spread(b - a, 12).map((t) => a + t);
  const drop = (dist: number) =>
    dist >= r ? 0 : r - Math.sqrt(Math.max(r * r - (r - dist) ** 2, 0));
  const rows = 22;
  const rings: Vec3[][] = [];
  const rowsAt = cols.map((d) => spread(s1 - panelTop(d), rows));
  for (let k = 0; k < rowsAt[0].length; k++) {
    const outer: Vec3[] = [];
    const inner: Vec3[] = [];
    cols.forEach((d, j) => {
      const top = panelTop(d);
      const len = s1 - top;
      const q = rowsAt[j][k];
      const s = top + q;
      const dist = Math.min(d - a, b - d, q, len - q);
      const z = Math.max(
        panelZ(style, end, s, d) - drop(dist),
        RECESS_Z + 0.35
      );
      outer.push(gripXYZ(s, d, z));
      inner.push(gripXYZ(s, d, RECESS_Z + 0.02));
    });
    rings.push([...outer, ...inner.reverse()]);
  }
  return loft(rings);
}

/** Field of a panel's texture, as (s, d) bounds tested point by point. */
const inField = (end: number, s: number, d: number, margin: number) =>
  d > PANEL_D0 + margin &&
  d < PANEL_D1 - margin &&
  s > panelTop(d) + margin &&
  s < recessEnd(end) - margin;

function rightPanel(style: Exclude<GripStyle, "wrap">, end: number): Kit {
  const k = new Kit();
  const mat = GRIP_MAT[style];
  const [ss, sd] = gripScrew(end);
  const face = (s: number, d: number) => panelZ(style, end, s, d);
  const [sx, sy] = gripPt(ss, sd);
  k.add(mat, panelSlab(style, end));
  if (style === "alu") {
    // deep angled ribs machined across the slab
    const a = deg(24 - HF.RAKE);
    const dir: Pt = [Math.cos(a), Math.sin(a)];
    for (let t = -8; t < end + 6; t += 2.9) {
      const [ox, oy] = gripPt(t, 24);
      let run: number | null = null;
      for (let u = -34; u <= 34.01; u += 0.5) {
        const p: Pt = [ox + dir[0] * u, oy + dir[1] * u];
        const ps = -(SIN * (p[0] - G0[0]) + COS * (p[1] - G0[1]));
        const pd = SIN * (p[1] - G0[1]) - COS * (p[0] - G0[0]);
        const ok =
          inField(end, ps, pd, 2.4) && Math.hypot(p[0] - sx, p[1] - sy) > 6.4;
        if (ok && run === null) run = u;
        if ((!ok || u > 34) && run !== null) {
          const len = u - run;
          if (len > 3) {
            const m = (u + run) / 2 - 0.25;
            const cx = ox + dir[0] * m;
            const cy = oy + dir[1] * m;
            const ms = -(SIN * (cx - G0[0]) + COS * (cy - G0[1]));
            const md = SIN * (cy - G0[1]) - COS * (cx - G0[0]);
            const z = face(ms, md);
            k.add(
              mat,
              extrudeXY(
                slot(cx, cy, len - 0.5, 1.5, 24 - HF.RAKE),
                z - 0.4,
                z + 0.8,
                0.35,
                1
              )
            );
          }
          run = null;
        }
      }
    }
    k.add(mat, cylZ(5.6, face(ss, sd) - 0.4, face(ss, sd) + 0.8, sx, sy, 28));
    return k;
  }
  if (style === "walnut") {
    // checkered field inside a smooth border
    const h = 0.9;
    const centres: Vec3[] = [];
    for (let i = -10; i < 140; i++) {
      for (let j = -70; j < 70; j++) {
        const s = (i + j) * h;
        const d = (i - j) * h;
        if (!inField(end, s, d, 3.4)) continue;
        if (Math.hypot(s - ss, d - sd) < 7.5) continue;
        centres.push(gripXYZ(s, d, face(s, d) - 0.2));
      }
    }
    k.add(mat, pyramids(centres, h, 0.7));
    k.add(mat, cylZ(6, face(ss, sd) - 0.6, face(ss, sd) + 0.25, sx, sy, 28));
    return k;
  }
  if (style === "g10") {
    // herringbone ridges milled across the slab
    for (let c = 0; c < 7; c++) {
      const d = 10 + c * 4.8;
      for (let s = -6; s < end; s += 3.1) {
        if (!inField(end, s, d, 2.6)) continue;
        if (Math.hypot(s - ss, d - sd) < 7.4) continue;
        const [x, y] = gripPt(s, d);
        const z = face(s, d);
        const g = box(-2.2, 2.2, -0.62, 0.62, z - 0.5, z + 0.55);
        rotZ(g, (c % 2 ? 38 : -38) - HF.RAKE);
        tr(g, x, y, 0);
        k.add(mat, g);
      }
    }
    k.add(mat, cylZ(5, face(ss, sd) - 0.4, face(ss, sd) + 0.5, sx, sy, 24));
    return k;
  }
  // polymer: moulded panel with a stippled field and a smooth palm border
  const bumps: Vec3[] = [];
  for (let s = -4; s < end; s += 2.2) {
    for (let d = 4 + ((s / 2.2) % 2) * 1.1; d < 46; d += 2.2) {
      if (!inField(end, s, d, 3)) continue;
      if (Math.hypot(s - ss, d - sd) < 6.6) continue;
      bumps.push(gripXYZ(s, d, face(s, d) - 0.1));
    }
  }
  k.add(mat, pyramids(bumps, 0.8, 0.5));
  k.add(mat, cylZ(5.2, face(ss, sd) - 0.5, face(ss, sd) + 0.3, sx, sy, 24));
  return k;
}

/** Front edge of the wrap-around sleeve, ahead of the front strap, with three finger grooves. */
function wrapFront(s: number, end: number): number {
  let d = 2.8;
  for (const f of [0.42, 0.62, 0.8]) {
    d -= 2.2 * Math.exp(-(((s - f * end) / 4.4) ** 2));
  }
  return d;
}

/** Top of the sleeve part of the wrap-around grip; above it the side panels carry on. */
const WRAP_TOP = 24;

/**
 * Closed shell between two families of rings of equal size: the outer
 * surface, the inner surface and the two end bands, oriented outwards.
 */
function shell(outer: Vec3[][], inner: Vec3[][]): Geo {
  const n = outer[0].length;
  const pos: number[] = [];
  const tri = (a: Vec3, b: Vec3, c: Vec3) => pos.push(...a, ...b, ...c);
  for (let k = 0; k < outer.length - 1; k++) {
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const [A, B, C, D] = [outer[k], outer[k + 1], inner[k], inner[k + 1]];
      tri(A[i], B[i], B[j]);
      tri(A[i], B[j], A[j]);
      tri(C[i], D[j], D[i]);
      tri(C[i], C[j], D[j]);
    }
  }
  const last = outer.length - 1;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const [O, I] = [outer[0], inner[0]];
    tri(O[i], O[j], I[j]);
    tri(O[i], I[j], I[i]);
    const [P, Q] = [outer[last], inner[last]];
    tri(P[i], Q[j], P[j]);
    tri(P[i], Q[i], Q[j]);
  }
  let vol = 0;
  for (let i = 0; i < pos.length; i += 9) {
    vol +=
      pos[i] * (pos[i + 4] * pos[i + 8] - pos[i + 5] * pos[i + 7]) -
      pos[i + 1] * (pos[i + 3] * pos[i + 8] - pos[i + 5] * pos[i + 6]) +
      pos[i + 2] * (pos[i + 3] * pos[i + 7] - pos[i + 4] * pos[i + 6]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  if (vol < 0) flipWinding(g);
  g.computeVertexNormals();
  return norm(g);
}

function wrapGrip(end: number): Kit {
  const s1 = end - 1.4;
  const outer: Vec3[][] = [];
  const inner: Vec3[][] = [];
  const n = Math.ceil((s1 - WRAP_TOP) / 2.5);
  for (let i = 0; i <= n; i++) {
    const s = WRAP_TOP + ((s1 - WRAP_TOP) * i) / n;
    const g = gripSec(end, s);
    // the rubber stands off the frame all round, thickest over the front strap
    const go: GripSec = {
      s,
      df: g.df - wrapFront(s, end),
      db: g.db + 1.3,
      h: g.h + PANEL.wrap.off,
    };
    const angles = ringAngles(g);
    outer.push(angles.map(({ th }) => gripXYZ(s, ...secUV(go, th))));
    inner.push(frameRing(end, s, s <= recessEnd(end)));
  }
  const k = new Kit().add("grips", shell(outer, inner));
  const side = panelSlab("wrap", end, WRAP_TOP + 3);
  k.add("grips", side, mirrorZ(side));
  const [ss, sd] = gripScrew(end);
  const bumps: Vec3[] = [];
  for (let s = 20; s < end - 6; s += 3.2) {
    for (let d = 10 + ((s / 3.2) % 2) * 1.6; d < 42; d += 3.2) {
      if (Math.hypot(s - ss, d - sd) < 6) continue;
      if (s < WRAP_TOP + 3 && !inField(end, s, d, 3)) continue;
      bumps.push(gripXYZ(s, d, panelZ("wrap", end, s, d) - 0.05));
    }
  }
  const pebbles = pyramids(bumps, 1.1, 0.45);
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
  const [ss, sd] = gripScrew(end);
  const top: Record<GripStyle, number> = {
    polymer: 0.3,
    g10: 0.5,
    walnut: 0.25,
    alu: 0.8,
    wrap: 0,
  };
  const z = panelZ(style, end, ss, sd) + top[style] - 0.15;
  const [x, y] = gripPt(ss, sd);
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

/** Rounded rectangle in the grip's (d, z) plane at depth s, in the grip's local frame. */
function wellRing(
  s: number,
  d0: number,
  d1: number,
  hz: number,
  r: number,
  n = 5
): Vec3[] {
  const out: Vec3[] = [];
  const corners: [number, number, number][] = [
    [d1 - r, hz - r, 0],
    [d0 + r, hz - r, 90],
    [d0 + r, -hz + r, 180],
    [d1 - r, -hz + r, 270],
  ];
  for (const [cd, cz, a0] of corners) {
    for (let i = 0; i <= n; i++) {
      const a = deg(a0 + (90 * i) / n);
      out.push([-(cd + Math.cos(a) * r), -s, cz + Math.sin(a) * r]);
    }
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
  const g = loft(
    [
      wellRing(s0, -2.8, 50.8, 15.4, 4),
      wellRing(s1, dF, dB, zB, 6),
      wellRing(s1, dF + 3.2, dB - 3.2, zB - 3.2, 4),
      wellRing(s0, -0.4, 48.4, FRAME_HALF + 0.25, 2),
    ],
    { closed: true }
  );
  g.applyMatrix4(GRIP_M);
  const k = new Kit().add(big ? "redAnodized" : "black", g);
  const [sx, sy] = gripPt(s0 + 5, 49.5);
  k.add("steel", cylZ(1.8, -15.6, 15.6, sx, sy, 12));
  return k.build();
}
