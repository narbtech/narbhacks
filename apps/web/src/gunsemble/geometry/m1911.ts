/**
 * 1911 family in .45 ACP / 9 mm: part geometry.
 *
 * Datum: x = 0 is the rear face of the slide and +X points at the muzzle, the
 * bore is y = 0 / z = 0, +Z is the shooter's right. A Government slide is 207
 * long and 23 wide and runs from y = -19.5 to y = 11.2; the frame's rails meet
 * it at y = -19.6 and the breech face is at x = 80. Other slide lengths keep
 * the rear and the breech where they are and move the muzzle: `slideLen(in)`.
 *
 * The grip is laid out along the 1911's straight 18 degree grip axis from G0,
 * the top of the front strap: `gripPt(s, d)` is s mm down that axis and d mm
 * back from the front strap (the backstrap is at d = 47). A full-size grip
 * ends at s = 88, the compact (Officer) grip at s = 75. Parts that follow the
 * grip are drawn in a local frame (a = -d, b = -s) and carried onto it with
 * GRIP_M. The hammer is modelled cocked. Proportions follow the real pattern
 * so sights, optics, lights and magazines line up; these are stand-in models,
 * not CAD.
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
  loft,
  type MatKey,
  merge,
  mirrorZ,
  norm,
  type PartGeo,
  type Pt,
  picatinny,
  poly,
  rbox,
  ring,
  rotZ,
  THREE,
  tr,
  type Vec3,
  withHoles,
} from "./kit";
import { realOr } from "./real/core";
import { realFrame, realSlide } from "./real/m1911";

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
  /** Thickness of an optic adapter plate sitting in the deck. */
  PLATE_T: 2.2,
  /** Recoil spring axis. */
  SPRING_Y: -14.2,
  FRAME_TOP: -20.1,
  FRAME_FRONT: 184,
  /** Accessory rail: y of its mounting face and where it starts. */
  RAIL_Y: -40,
  RAIL_X0: 118,
  RAIL_X1: 182,
  /** Front of the trigger guard: lights tuck up against it. */
  GUARD_FRONT: 114.5,
  /** Barrel crown on a Government, and the end of the threads. */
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
  GRIP_END_COMPACT: 75,
};

/** Slide length for a barrel length in inches (the breech stays at x = 80). */
export const slideLen = (inches: number) => 207 + (inches - 5) * 25.4;
/** Where the dust cover ends: long slides still sit on a Government frame. */
export const frameFront = (L: number) => Math.min(L, 207) - 23;

export const SIN = Math.sin(deg(GOVT.RAKE));
export const COS = Math.cos(deg(GOVT.RAKE));
/** Top of the front strap, where the trigger guard meets the grip. */
export const G0: Pt = [62, -33.5];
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
const LEFT = new THREE.Matrix4().makeScale(1, 1, -1);

/* ------------------------------------------------------------------ */
/* slide assembly                                                      */
/* ------------------------------------------------------------------ */

/**
 * The slide's crown as [z, y], right flat to left flat: the sides stay flat
 * to `yFlat` and roll over in one continuous radius (a squarish superellipse,
 * so the shoulders carry light the way the real radiused top does).
 */
function crown(half: number, yFlat: number, yTop: number, n = 9): Pt[] {
  const e = 2 / 2.6;
  const right: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * (Math.PI / 2);
    right.push([
      half * Math.cos(t) ** e,
      yFlat + (yTop - yFlat) * Math.sin(t) ** e,
    ]);
  }
  const left = right
    .slice(0, n)
    .reverse()
    .map(([z, y]) => [-z, y] as Pt);
  return [...right, ...left];
}

const G_TOP = GOVT.SLIDE_TOP - 0.05;

/** Slide cross-section, drawn as [z, y]: flat sides rolling into a rounded top. */
const SECTION: P3[] = [
  [-11.5, -19.5, 0.5],
  [11.5, -19.5, 0.5],
  ...crown(11.5, 3.5, GOVT.SLIDE_TOP).map(([z, y]) => [z, y, 0] as P3),
];

export type SlideStyle = "gi" | "modern" | "optic";

/** A V-groove cut into the right flat (plan-view triangle swept up the side). */
export function vGroove(
  x: number,
  w: number,
  depth: number
): THREE.BufferGeometry {
  return extrudeXZ(
    poly([
      [x - w / 2, 12.6],
      [x + w / 2, 12.6],
      [x + w / 2, 11.5],
      [x, 11.5 - depth],
      [x - w / 2, 11.5],
    ]),
    -17.2,
    3.2
  );
}

/** Saw-tooth cocking serration: a square shoulder at the back, ramping out to the flat. */
export function sawTooth(x: number, w: number): THREE.BufferGeometry {
  return extrudeXZ(
    poly([
      [x, 12.6],
      [x + w, 12.6],
      [x + w, 11.5],
      [x + 0.25, 10.45],
      [x, 10.45],
    ]),
    -17.2,
    3.2
  );
}

export function slide(style: SlideStyle, L = GOVT.SLIDE_LEN): PartGeo {
  const real = realOr("1911 slide", () => realSlide(style, L));
  if (real) return real;
  const G = GOVT;
  const nose = L - 21;
  let body = extrudeZY(poly(SECTION), 0, L, 0.8, 2);
  // barrel and spring cavity ahead of the breech face, hammer notch at the back
  body = cut(
    body,
    merge([
      box(G.BREECH_X, nose, -19.8, 9.8, -9.8, 9.8),
      box(-1, 12, -19.8, -14, -4.5, 4.5),
    ])
  );
  // channel the disconnector, magazine lips and top round ride in
  body = cut(body, box(11.5, 80.5, -19.8, -6.3, -8, 8));
  // bushing and recoil plug bores through the nose, firing pin and extractor tunnels
  body = cut(
    body,
    merge([
      cylX(9.68, nose - 1, L + 2, 0, 0, 40),
      cylX(4.4, nose - 1, L + 2, G.SPRING_Y, 0, 20),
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
  cs.push(box(L - 21, L - 11, 9.6, 14, -7.4, 7.4)); // front sight dovetail
  cs.push(box(-1, 4.2, -13, 3.5, -6.4, 6.4)); // firing pin stop slot
  cs.push(box(80.5, 93, -19.8, -16.8, -13, -9.4)); // slide stop notch, left
  if (style === "gi") {
    // fine vertical grooves, as on the original pattern
    for (let i = 0; i < 18; i++) {
      const x = 6 + i * 1.75;
      both(vGroove(x, 1.2, 0.85));
    }
  } else {
    for (let i = 0; i < 9; i++) {
      const x = 7 + i * 3.4;
      both(sawTooth(x, 2.9));
    }
    // front serrations sit behind the nose, and never run into the port
    for (let i = 0; i < 8; i++) {
      const x = L - 57 + i * 3.4;
      if (x < 121) continue;
      both(sawTooth(x, 2.9));
    }
  }
  if (style === "optic") {
    cs.push(box(G.DECK_X0, G.DECK_X1, G.DECK_Y, 14, -14, 14));
  }
  body = cut(body, merge(cs));
  return new Kit().add("slide", body).build();
}

/** Plate that fills the optic cut when no dot or adapter plate is fitted. */
export function opticCoverPlate(): PartGeo {
  const G = GOVT;
  return new Kit()
    .add(
      "slide",
      extrudeZY(
        // the slide's own crown above the deck, a hair inside the flats
        poly([
          [-10.8, G.DECK_Y + 0.05],
          [10.8, G.DECK_Y + 0.05],
          ...crown(11.2, 3.5, G.SLIDE_TOP - 0.05).filter(
            ([, y]) => y > G.DECK_Y + 0.6
          ),
        ]),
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

export type PlateFootprint = "rmr" | "acro" | "k";

/** Adapter plate in the optic cut: the dot sits on top of it. */
export function opticPlate(fp: PlateFootprint): PartGeo {
  const G = GOVT;
  const y0 = G.DECK_Y + 0.02;
  const y1 = G.DECK_Y + G.PLATE_T;
  const k = new Kit().add(
    "black",
    rbox(G.DECK_X0 + 0.4, G.DECK_X1 - 0.4, y0, y1, -10.3, 10.3, 0.6)
  );
  const cx = (G.DECK_X0 + G.DECK_X1) / 2;
  if (fp === "acro") {
    // the ACRO clamps on a dovetail rail rather than screwing down
    k.add(
      "black",
      extrudeZY(
        poly([
          [-8.6, y1 - 0.1],
          [8.6, y1 - 0.1],
          [9.6, y1 + 1.6],
          [-9.6, y1 + 1.6],
        ]),
        cx - 15,
        cx + 15,
        0.2
      )
    );
    k.add("steel", cylZ(1.6, 9.4, 11.4, cx - 9, y1 + 0.8, 10));
  } else {
    // recoil bosses: round for RMR, the narrower K pattern sits closer together
    const dx = fp === "rmr" ? 11.5 : 9;
    const dz = fp === "rmr" ? 6.5 : 5;
    k.add(
      "steel",
      cylY(1.9, y1 - 0.1, y1 + 1.2, cx - dx, dz, 12),
      cylY(1.9, y1 - 0.1, y1 + 1.2, cx - dx, -dz, 12),
      cylY(1.5, y1 - 0.1, y1 + 0.4, cx + dx, 0, 10)
    );
  }
  // screws that hold the plate to the slide
  k.add(
    "steel",
    cylY(1.6, y1 - 0.2, y1 + 0.25, G.DECK_X0 + 3.4, 0, 10),
    cylY(1.6, y1 - 0.2, y1 + 0.25, G.DECK_X1 - 3.4, 0, 10)
  );
  return k.build();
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

export type SightStyle =
  | "gi"
  | "novak"
  | "fiber"
  | "supp"
  | "night3"
  | "eight"
  | "plain";

/** Height of the sight tops for each style. */
const SIGHT_TOP: Record<SightStyle, number> = {
  gi: 15.2,
  novak: 17,
  fiber: 17.6,
  supp: 21.2,
  night3: 17,
  eight: 17,
  plain: 17,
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

/** Front sight, `L` being the slide length (the blade sits 11 to 21 mm back from the muzzle). */
export function frontSight(style: SightStyle, L = GOVT.SLIDE_LEN): PartGeo {
  const H = SIGHT_TOP[style];
  // every style is shown in a dovetail blank so the slide cut is always filled
  const k = new Kit().add(
    "slide",
    extrudeZY(
      poly([
        [-7.2, 9.6],
        [7.2, 9.6],
        ...crown(11.45, 3.5, G_TOP).filter(([, y]) => y > 10),
      ]),
      186,
      196,
      0.25
    )
  );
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
    if (style !== "plain") {
      const lit = style === "supp" || style === "night3" || style === "eight";
      dots(k, lit ? "tritium" : "white", 187.7, H - 2, [0]);
    }
  }
  if (L !== GOVT.SLIDE_LEN)
    k.transform(new THREE.Matrix4().makeTranslation(L - GOVT.SLIDE_LEN, 0, 0));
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
      poly([
        [x0, 8.4, 0],
        [x1, 8.4, 0],
        [x1, front, 1],
        [x0 + (x1 - x0) * 0.35, t, 1],
        [x0, t, 0.4],
      ]),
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
  } else if (style === "fiber") {
    // adjustable target rear: a body in the dovetail carrying a sprung leaf
    k.add(
      "steel",
      extrudeXY(
        poly([
          [4.6, 8.4, 0],
          [16.8, 8.4, 0],
          [16.8, 11.2, 1],
          [13, 14.2, 1],
          [4.6, 14.2, 0.6],
        ]),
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
  } else if (style === "supp") {
    k.add("steel", notched(4.6, 15.8, H, 9.8, 1.8, 3.4, 14));
    dots(k, "tritium", 4.3, H - 2.1, [5.3, -5.3]);
  } else {
    // the low-mount wedge: snag-free front ramp
    k.add("steel", notched(4.6, 16.8, H, 9.6, 1.5, 2.6, 10.2));
    if (style === "novak") dots(k, "white", 4.3, H - 1.9, [4.4, -4.4]);
    if (style === "night3") dots(k, "tritium", 4.3, H - 1.9, [4.4, -4.4]);
    // one dot under the notch: stack it under the front dot to make an 8
    if (style === "eight") dots(k, "tritium", 4.3, H - 4.4, [0]);
  }
  return k.build();
}

/* ------------------------------------------------------------------ */
/* barrel and recoil system                                            */
/* ------------------------------------------------------------------ */

/**
 * Barrel for a slide of length L. A bull (bushingless) barrel swells to fill
 * the slide's nose; a threaded one runs 14 mm past the slide.
 */
export function barrel(
  threaded: boolean,
  protector: boolean,
  mat: MatKey,
  L = GOVT.SLIDE_LEN,
  bull = false
): PartGeo {
  const muzzle = L + 0.4;
  const threadEnd = L + 14;
  const end = threaded ? threadEnd : muzzle;
  const pts: Pt[] = [
    [80, 5.75],
    [80, 8.1],
    [81, 8.6],
    [101, 8.6],
    [103.5, 7.7],
  ];
  if (bull) {
    pts.push([L - 44, 7.5], [L - 36, 9.5], [muzzle - 0.6, 9.5], [muzzle, 9]);
    pts.push([muzzle, 6.4], [muzzle - 0.5, 5.75]);
  } else {
    pts.push([150, 7.45], [muzzle + (threaded ? 1 : 0), 7.35]);
    if (threaded) {
      pts.push(
        [L + 1.4, 7.0],
        [threadEnd - 0.6, 7.0],
        [threadEnd, 6.4],
        [threadEnd, 5.75]
      );
    } else {
      pts.push([muzzle, 6.4], [muzzle - 0.5, 5.75]);
    }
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
    const x0 = L + 1.6;
    const pp: Pt[] = [
      [x0, 6.8],
      [x0, 8.2],
    ];
    for (let x = x0 + 1; x < threadEnd - 0.6; x += 1.6) {
      pp.push([x, 8.6], [x + 0.8, 8.6], [x + 1.6, 8.2]);
    }
    pp.push([threadEnd + 0.6, 8.2], [threadEnd + 0.6, 6.8], [x0, 6.8]);
    k.add("steel", latheX(pp, 0, 0, 28));
  }
  return k.build();
}

export function bushing(L = GOVT.SLIDE_LEN): PartGeo {
  const k = new Kit().add(
    "slide",
    latheX(
      [
        [197, 7.45],
        [197, 9.62],
        // the collar stands a millimetre proud of the slide, edge rolled
        [207.3, 9.62],
        [207.9, 9.5],
        [208.3, 9.0],
        [208.3, 7.95],
        [207.9, 7.45],
        [197, 7.45],
      ],
      0,
      0,
      40
    ),
    // finger that holds the recoil plug in, lying over the plug's rim
    rbox(205.6, 208.1, -11.2, -8.4, -3.2, 3.2, 0.6)
  );
  if (L !== GOVT.SLIDE_LEN)
    k.transform(new THREE.Matrix4().makeTranslation(L - GOVT.SLIDE_LEN, 0, 0));
  return k.build();
}

export type SpringStyle = "round" | "flat" | "buffer";

/** Recoil spring from the guide flange (or buffer) to the plug at the nose. */
export function recoilSpring(
  style: SpringStyle = "round",
  L = GOVT.SLIDE_LEN
): PartGeo {
  const x0 = style === "buffer" ? 117.6 : 114.5;
  const x1 = L - 3.4;
  const turns = (x1 - x0) * (style === "flat" ? 0.48 : 0.27);
  const wire = style === "flat" ? 0.36 : 0.6;
  return new Kit()
    .add("steel", helixX(3.8, wire, x0, x1, turns, GOVT.SPRING_Y, 0))
    .build();
}

/** Polymer buffer that cushions the slide against the frame at the end of its travel. */
export function shokBuff(): PartGeo {
  return new Kit()
    .add(
      "polymer",
      latheX(
        [
          [114.4, 2.4],
          [114.4, 4.6],
          [117.4, 4.6],
          [117.4, 2.4],
          [114.4, 2.4],
        ],
        GOVT.SPRING_Y,
        0,
        24
      )
    )
    .build();
}

export type GuideStyle = "gi" | "full";

/**
 * GI guide: a short cup the spring seats on. Full-length rod: runs to the
 * nose; with a bushingless barrel it ends in a cap that closes the spring
 * tunnel (a reverse plug).
 */
export function springGuide(
  style: GuideStyle = "gi",
  L = GOVT.SLIDE_LEN,
  bull = false
): PartGeo {
  const y = GOVT.SPRING_Y;
  if (style === "gi") {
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
          y,
          0,
          20
        )
      )
      .build();
  }
  const pts: Pt[] = [
    [111, 0],
    [111, 5.3],
    [113.6, 5.3],
    [113.6, 2.25],
  ];
  if (bull)
    pts.push(
      [L - 3.4, 2.25],
      [L - 3.4, 4.25],
      [L - 0.6, 4.25],
      [L - 0.2, 3.6],
      [L - 0.2, 0]
    );
  else pts.push([L - 0.9, 2.25], [L - 0.5, 1.6], [L - 0.5, 0]);
  const k = new Kit().add("steelBright", latheX(pts, y, 0, 20));
  if (bull) k.add("black", cylX(1.2, L - 0.3, L, y, 0, 6));
  return k.build();
}

export function springPlug(L = GOVT.SLIDE_LEN): PartGeo {
  const k = new Kit().add(
    "slide",
    latheX(
      [
        [194, 0],
        [194, 3.5],
        [190, 3.5],
        [190, 4.3],
        [205, 4.3],
        [205.8, 3.6],
        // the cupped face of the plug
        [205.8, 2.7],
        [205.1, 2.3],
        [205.1, 0],
      ],
      GOVT.SPRING_Y,
      0,
      24
    )
  );
  if (L !== GOVT.SLIDE_LEN)
    k.transform(new THREE.Matrix4().makeTranslation(L - GOVT.SLIDE_LEN, 0, 0));
  return k.build();
}

export type M1911Muzzle = "comp" | "osprey" | "obsidian" | "comp2" | "linear";

/** Length of each muzzle device past the slide's front face. */
const MUZZLE_LEN: Record<M1911Muzzle, number> = {
  comp: 38.2,
  osprey: 165,
  obsidian: 179,
  comp2: 36,
  linear: 46,
};

/** Front of a muzzle device on a slide of length L. */
export const muzzleEnd = (style: M1911Muzzle, L = GOVT.SLIDE_LEN) =>
  L + MUZZLE_LEN[style];

export function muzzleDevice(style: M1911Muzzle, L = GOVT.SLIDE_LEN): PartGeo {
  const k = new Kit();
  // modelled for a Government and slid to the slide's front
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
  } else if (style === "comp2") {
    // two chambers in a body profiled to carry the slide's lines forward
    let body = extrudeZY(
      withHoles(
        poly([
          [-11.2, -12.5, 3],
          [11.2, -12.5, 3],
          [11.2, 4.5, 2],
          [10, 8.2, 2],
          [7.2, 10.3, 2],
          [3.4, 10.9, 2],
          [-3.4, 10.9, 2],
          [-7.2, 10.3, 2],
          [-10, 8.2, 2],
          [-11.2, 4.5, 2],
        ]),
        circle(0, 0, 6.3)
      ),
      x0,
      243,
      0.8,
      2
    );
    body = cut(
      body,
      merge([box(217, 224, 3, 16, -4.4, 4.4), box(229, 236, 3, 16, -4.4, 4.4)])
    );
    k.add("black", body);
    k.add(
      "steel",
      cylZ(1.4, 10.6, 11.6, 238, -6, 10),
      cylZ(1.4, -11.6, -10.6, 238, -6, 10)
    );
  } else if (style === "linear") {
    // linear compensator: a short can that throws blast and noise forward
    k.add(
      "black",
      latheX(
        [
          [x0, 6.2],
          [x0, 10.4],
          [x0 + 8, 10.4],
          [x0 + 10, 12.6],
          [x0 + 44, 12.6],
          [x0 + 46, 11.2],
          [x0 + 46, 8.4],
          [x0 + 10, 8.4],
          [x0 + 10, 6.2],
          [x0, 6.2],
        ],
        0,
        0,
        40
      )
    );
    for (let x = x0 + 14; x < x0 + 40; x += 6)
      k.add(
        "black",
        latheX(
          [
            [x, 12.4],
            [x, 13.2],
            [x + 2.2, 13.2],
            [x + 2.2, 12.4],
            [x, 12.4],
          ],
          0,
          0,
          40
        )
      );
  } else if (style === "osprey") {
    // eccentric body: the bulk hangs below the bore so the sights stay clear
    const x1 = 372;
    k.add(
      "black",
      extrudeZY(
        withHoles(
          poly([
            [-15.6, -26, 7],
            [15.6, -26, 7],
            [15.6, 10.4, 6],
            [-15.6, 10.4, 6],
          ]),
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
  if (L !== GOVT.SLIDE_LEN)
    k.transform(new THREE.Matrix4().makeTranslation(L - GOVT.SLIDE_LEN, 0, 0));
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

/**
 * Rounded-rectangle loft section: u runs from u0 to u1, v across ±hv; r0
 * rounds the two corners at u0, r1 the two at u1. Every ring has the same
 * point count whatever the radii, so sections can change shape along a loft.
 */
function rrRing(
  u0: number,
  u1: number,
  hv: number,
  r0: number,
  r1: number,
  map: (u: number, v: number) => Vec3,
  k = 5
): Vec3[] {
  const lim = Math.min((u1 - u0) / 2, hv) - 0.01;
  const a = Math.max(0.02, Math.min(r0, lim));
  const b = Math.max(0.02, Math.min(r1, lim));
  const out: Vec3[] = [];
  const corner = (cu: number, cv: number, r: number, a0: number) => {
    for (let i = 0; i <= k; i++) {
      const t = deg(a0 + (90 * i) / k);
      out.push(map(cu + Math.cos(t) * r, cv + Math.sin(t) * r));
    }
  };
  corner(u1 - b, hv - b, b, 0);
  corner(u0 + a, hv - a, a, 90);
  corner(u0 + a, -hv + a, a, 180);
  corner(u1 - b, -hv + b, b, 270);
  return out;
}

/** Maps a grip section (d back from the front strap, z) at depth s onto the gun. */
const gripMap =
  (s: number) =>
  (d: number, z: number): Vec3 => {
    const [x, y] = gripPt(s, d);
    return [x, y, z];
  };

/**
 * Receiver and dust cover, lofted along the bore: square-shouldered rails
 * under the slide (a hairline below it), a dust cover whose underside rolls
 * round like a slim rail, and the tang tapering back over the web of the hand.
 * Rows are x, top, bottom, half width, bottom-edge radius.
 */
function receiver(front: number, dust: number, railed: boolean) {
  const T = GOVT.FRAME_TOP;
  const GF = GOVT.GUARD_FRONT;
  const rd = railed ? 1.4 : 5;
  const rows: [number, number, number, number, number][] = [
    [-4.9, -20.5, -21.3, 8, 0.3],
    [-4.2, -20.2, -22.3, 10.2, 0.8],
    [-3, T, -23, 11, 1.2],
    [2, T, -24.6, 11, 1.5],
    [8, T, -25.6, 11, 1.5],
    [14, T, -27.6, 11, 1.5],
    [18, T, -30.2, 11, 1.8],
    [22, T, -32.4, 11, 2],
    [26, T, -32.6, 11, 2],
    [GF - 2, T, -32.6, 11, 2],
    [GF + 0.8, T, dust, 11, rd],
    [front - 1.6, T, dust, 11, rd],
    [front - 0.5, T - 0.3, dust + 0.5, 10.6, rd],
    [front, T - 0.9, dust + 1.3, 9.8, rd],
  ];
  return loft(
    rows.map(([x, t, b, h, r]) =>
      rrRing(b, t, h, r, 0.9, (u, v) => [x, u, v], 5)
    )
  );
}

/** Front strap radius: the grip frame is an oval, flat only under the panels. */
const STRAP_R = 7;

/**
 * Grip frame from the receiver down to `s1`: a rounded front strap, flat
 * sides for the panels and a square back where the grip safety and
 * mainspring housing take over. The top section leans so it stays inside
 * the receiver at both straps; `bevel` rolls the bottom edge into the
 * magazine well mouth.
 */
function gripCore(s1: number, bevel: boolean) {
  const lean = (d: number, z: number): Vec3 =>
    gripMap(-1.6 + (2.4 * d) / 41)(d, z);
  const rings = [rrRing(0, 41, 11, STRAP_R, 1.2, lean, 6)];
  if (bevel) {
    rings.push(
      rrRing(0, 41, 11, STRAP_R, 1.2, gripMap(s1 - 1.6), 6),
      rrRing(0.45, 40.7, 10.55, STRAP_R - 0.5, 0.9, gripMap(s1 - 0.45), 6),
      rrRing(1.5, 40, 9.5, STRAP_R - 1.5, 0.4, gripMap(s1), 6)
    );
  } else rings.push(rrRing(0, 41, 11, STRAP_R, 1.2, gripMap(s1), 6));
  return loft(rings);
}

/** The dark mouth of the magazine well under the grip. */
export function wellMouth(end: number) {
  return loft([
    rrRing(5.2, 40.8, 7.7, 1.5, 1.5, gripMap(end + 0.02), 3),
    rrRing(5.2, 40.8, 7.7, 1.5, 1.5, gripMap(end + 0.16), 3),
  ]);
}

/**
 * Trigger guard: an oval section with rolled edges, swept from inside the
 * dust cover round the trigger and up into the front strap, which it meets
 * in an undercut so the hand can ride high.
 */
function guardLoop(w: number) {
  const sE = gripS(-53.5, 0);
  const pts: Pt[] = [
    [111.6, -30.6],
    [111.7, -40],
    [111.3, -50.5],
    [108.8, -56.9],
    [102.5, -59.3],
    [86, -59.5],
    [70, -59.3],
    [62.5, -58.7],
    [57.8, -56.6],
    gripPt(sE, 3),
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
    // a touch heavier along the bottom, where it takes knocks
    const th = 2.9 + 0.3 * Math.sin(Math.PI * t);
    rings.push(
      ring(0, 0, th, w, (u, v) => [p.x + nx * u, p.y + ny * u, v], 16, 2.6)
    );
  }
  return loft(rings);
}

export type FrameSize = "full" | "compact";

/**
 * Single-stack steel frame. `front` is where the dust cover ends (it follows
 * the slide), `size` sets the grip length.
 */
export function frame(
  railed: boolean,
  size: FrameSize = "full",
  front = GOVT.FRAME_FRONT
): PartGeo {
  const real = realOr("1911 frame", () => realFrame(railed, size, front));
  if (real) return real;
  const G = GOVT;
  const end = size === "compact" ? G.GRIP_END_COMPACT : G.GRIP_END;
  const dust = railed ? -33.5 : -31.5;
  const k = new Kit()
    .add(
      "metal",
      receiver(front, dust, railed),
      gripCore(end, true),
      guardLoop(5.2)
    )
    .add("rubber", wellMouth(end));
  if (railed) {
    k.add(
      "metal",
      picatinny(G.RAIL_X0, front - 2, -G.RAIL_Y, {
        roll: 180,
        phase: 3,
        neck: 6.6,
      })
    );
  }
  return k.build();
}

/** Square pyramids on a diamond lattice: hand-cut checkering, as one geometry. */
function pyramids(
  centres: Pt[],
  h: number,
  height: number,
  z0: number,
  rake = GOVT.RAKE
) {
  const sn = Math.sin(deg(rake));
  const cs = Math.cos(deg(rake));
  const A: Pt = [-sn * h, -cs * h];
  const B: Pt = [-cs * h, sn * h];
  const pos: number[] = [];
  for (const [cx, cy] of centres) {
    const quad: Pt[] = [
      [cx + A[0], cy + A[1]],
      [cx - B[0], cy - B[1]],
      [cx - A[0], cy - A[1]],
      [cx + B[0], cy + B[1]],
    ];
    for (let i = 0; i < 4; i++) {
      const p = quad[i];
      const q = quad[(i + 1) % 4];
      pos.push(p[0], p[1], z0, q[0], q[1], z0, cx, cy, z0 + height);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return norm(g);
}

/** Diamond-lattice points (s, d) mapped onto the gun, kept inside `area`. */
function lattice(
  h: number,
  area: Pt[],
  skip: (s: number, d: number) => boolean = () => false
): Pt[] {
  const out: Pt[] = [];
  for (let i = -10; i < 160; i++) {
    for (let j = -80; j < 80; j++) {
      const s = (i + j) * h;
      const d = (i - j) * h;
      if (s < -6 || s > 110 || d < -2 || d > 50) continue;
      const p = gripPt(s, d);
      if (!inside(p, area) || skip(s, d)) continue;
      out.push(p);
    }
  }
  return out;
}

/**
 * Double-stack frame in the 2011 idiom: a steel upper (rails, railed dust
 * cover, tang) bolted to a wide polymer grip module with the trigger guard
 * and a flared magwell moulded in.
 */
export function frameDS(front = GOVT.FRAME_FRONT): PartGeo {
  const G = GOVT;
  const end = G.GRIP_END;
  // the steel upper and the top of the grip frame the module bolts round
  const steel = merge([receiver(front, -33.5, true), gripCore(12, false)]);
  // grip module: wider, with a stepped backstrap under the grip safety
  const mod: P3[] = [
    atY(-36.6, -1.4, 1),
    gp(end, -1.4, 3),
    gp(end, 47.6, 3),
    gp(42.4, 47.6, 2),
    gp(41, 43.4, 1),
    atY(-36.6, 43.4, 1),
  ];
  let grip = extrudeXY(poly(mod), -14.2, 14.2, 4.6, 4);
  grip = cut(grip, wellPrism(11.2, -30, end + 12, 4.5, 41.6));
  const guard = guardLoop(6.2);
  const flare = magwellShell(
    end - 2,
    end + 9,
    17.6,
    -5.2,
    52.8,
    -1.4,
    47.6,
    14.2,
    11.4
  );
  // moulded stippling on both sides of the grip
  const area = xy([gp(4, 6), gp(4, 40), gp(end - 5, 40), gp(end - 5, 6)]);
  const stip = pyramids(lattice(1.25, area), 1.25, 0.5, 14.15);
  const k = new Kit()
    .add("metal", steel)
    .add("polymer", grip, guard, flare, stip, mirrorZ(stip))
    .add(
      "metal",
      picatinny(G.RAIL_X0, front - 2, -G.RAIL_Y, {
        roll: 180,
        phase: 3,
        neck: 6.6,
      })
    );
  // the screws that hold the module to the steel frame
  for (const s of [10, 70]) {
    const [x, y] = gripPt(s, 22);
    k.add("steel", cylZ(2.6, -14.6, 14.6, x, y, 16));
  }
  return k.build();
}

export type StopStyle = "std" | "ext";

export function slideStop(style: StopStyle = "std"): PartGeo {
  const [px, py] = GOVT.STOP_PIN;
  const k = new Kit().add(
    "metal",
    extrudeXY(
      poly([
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
      ]),
      -12.9,
      -11,
      0.45,
      2
    ),
    cylZ(1.95, -11.2, 11.15, px, py, 14)
  );
  if (style === "ext") {
    // a longer, wider thumb pad that reaches back towards the safety
    k.add(
      "metal",
      extrudeXY(
        poly(
          [
            [52.5, -21.4],
            [72, -21.2],
            [72, -27.4],
            [54, -27.6],
            [51.6, -25],
          ],
          1.4
        ),
        -14.6,
        -11.6,
        0.6,
        2
      )
    );
    k.add("metal", checkerLeft(54.6, 70.4, -26.6, -22.2, 14.5));
  } else {
    // a raised, checkered thumb pad
    k.add(
      "metal",
      extrudeXY(
        poly(
          [
            [63, -21.6],
            [73.4, -21.6],
            [73.4, -26.9],
            [63, -26.9],
          ],
          1
        ),
        -13.5,
        -12.4,
        0.35,
        2
      ),
      checkerLeft(63.8, 72.6, -26.2, -22.3, 13.45)
    );
  }
  return k.build();
}

/** Diamond checkering on a left-hand face at z = -face, filling a rectangle. */
function checkerLeft(
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  face: number,
  h = 0.7
) {
  const pts: Pt[] = [];
  for (let i = 0; x0 + i * h <= x1 - h * 0.5; i++)
    for (let j = 0; y0 + j * h <= y1 - h * 0.5; j++)
      if ((i + j) % 2 === 0)
        pts.push([x0 + h * 0.5 + i * h, y0 + h * 0.5 + j * h]);
  return mirrorZ(pyramids(pts, h, 0.45, face - 0.05, 0));
}

export type SafetyStyle = "gi" | "ext" | "ambi";

export function thumbSafety(style: SafetyStyle = "ext"): PartGeo {
  const [px, py] = GOVT.SAFETY_PIVOT;
  const lever =
    style === "gi"
      ? poly([
          [-2.4, -20.8, 2],
          [10, -20.4, 1],
          [19, -20.6, 1],
          [23, -22.2, 1.2],
          [21, -24.4, 1.2],
          [10, -27.6, 3],
          [4, -27.6, 3],
          [-2.4, -25.4, 2],
        ])
      : poly([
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
        ]);
  // the paddle: a ledge standing out from the lever for the thumb to ride
  // on, drawn in plan so its top is a flat shelf, serrated across
  const paddle = (pts: P3[], y0: number, ribs: [number, number, number]) => {
    const out = [extrudeXZ(poly(pts), y0, -20.4, 0.5, 2)];
    const [x0, x1, zOut] = ribs;
    for (let x = x0; x < x1; x += 1.5)
      out.push(box(x, x + 0.6, -20.6, -20.15, zOut, -12.6));
    return out;
  };
  const shelf =
    style === "gi"
      ? paddle(
          [
            [16.5, -12.2, 0],
            [23, -12.2, 0],
            [23.7, -13.4, 0.6],
            [22.6, -14.4, 0.6],
            [17, -13.9, 0.6],
          ],
          -22.2,
          [18, 22, -13.6]
        )
      : paddle(
          [
            [20.5, -12.2, 0],
            [34.8, -12.2, 0],
            [35.9, -13.6, 1],
            [34.6, -16.9, 1.6],
            [24.5, -16.3, 1.6],
            [21, -14.6, 1],
          ],
          -22.8,
          [22.6, 33.6, -15.8]
        );
  const left = [extrudeXY(lever, -12.7, -11, 0.6, 2), ...shelf];
  const k = new Kit().add(
    "metal",
    left,
    // domed head of the pivot pin
    cylZ(2.3, -13.15, -12.55, px, py, 20, 3),
    cylZ(2, -11.2, 9.6, px, py, 14)
  );
  if (style === "ambi") {
    // the right-hand lever, slimmer so it does not dig into the trigger finger
    const right = extrudeXY(
      poly([
        [-2.4, -20.8, 2],
        [10, -20.4, 1],
        [27, -20.4, 1],
        [31, -22.2, 1.4],
        [27.6, -24.4, 1.4],
        [10, -27, 3],
        [4, -27.4, 3],
        [-2.4, -25.4, 2],
      ]),
      11,
      12.4,
      0.5,
      2
    );
    const pad = paddle(
      [
        [22, -12.2, 0],
        [31.2, -12.2, 0],
        [31.6, -13.4, 0.8],
        [30.4, -14.8, 1],
        [23.5, -14.4, 1],
      ],
      -22.4,
      [23.4, 30, -14]
    ).map(mirrorZ);
    k.add("metal", right, pad, cylZ(3, 12.2, 12.8, px, py, 20, 2.3));
    k.add("metal", cylZ(2, 9.4, 11.2, px, py, 14));
  }
  return k.build();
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

/** Thin ring standing proud of a face perpendicular to Z. */
function latheZRing(
  cx: number,
  cy: number,
  rOut: number,
  rIn: number,
  z0: number,
  z1: number
) {
  const g = latheX(
    [
      [z0, rIn],
      [z0, rOut],
      [z1, rOut],
      [z1, rIn],
      [z0, rIn],
    ],
    0,
    0,
    28
  );
  // rotateY(-90deg) carries +X (the lathe axis) to +Z
  g.rotateY(-Math.PI / 2);
  return tr(g, cx, cy, 0);
}

/** `face` is the frame's half width at the grip: the button stands proud of it. */
export function magCatch(face = 11): PartGeo {
  const [cx, cy] = CATCH_AT;
  const o = face - 11;
  const k = new Kit().add(
    "metal",
    cylZ(4.4, -13.3 - o, -9, cx, cy, 28),
    latheZRing(cx, cy, 4.4, 3.6, -13.75 - o, -13.2 - o),
    box(cx - 2.6, cx + 2.6, cy - 2.3, cy + 2.3, -11, -7.5),
    box(cx - 2.6, cx + 2.6, cy - 2.3, cy + 2.3, 7.5, 9.2)
  );
  // checkering on the button face
  for (let i = -3; i <= 3; i++) {
    const w = Math.sqrt(Math.max(16 - (i * 1.2) ** 2, 0)) * 0.95;
    k.add(
      "metal",
      box(
        cx - w,
        cx + w,
        cy + i * 1.2 - 0.3,
        cy + i * 1.2 + 0.3,
        -13.65 - o,
        -13.2 - o
      )
    );
  }
  return k.build();
}

export type GripSafetyStyle =
  | "std"
  | "gi"
  | "conceal"
  | "highride"
  | "highgrip"
  | "s70";

/** Beavertail outline: how far the tail reaches back, how high the web sits, how big the bump is. */
const BEAVERTAIL: Record<
  GripSafetyStyle,
  { tail: number; lift: number; bump: number; pad: number }
> = {
  std: { tail: 0, lift: 0, bump: 2, pad: 0 },
  gi: { tail: 0, lift: 0, bump: 0, pad: 0 },
  conceal: { tail: -4.6, lift: 0, bump: 1.4, pad: 0 },
  highride: { tail: 1.2, lift: 2.4, bump: 3.2, pad: 1.6 },
  highgrip: { tail: 0.4, lift: 3.4, bump: 2.6, pad: 1 },
  s70: { tail: 0.6, lift: 1, bump: 0, pad: 0 },
};

export function gripSafety(
  style: GripSafetyStyle = "std",
  mat: MatKey = "metal"
): PartGeo {
  const b = BEAVERTAIL[style];
  const t = b.tail;
  const l = b.lift;
  const p = b.pad;
  // The tang, lofted along the bore so it reads as a spoon from above:
  // rows are x, top, bottom, half width, from the tip forward to where it
  // disappears up under the frame's tang.
  const tail: [number, number, number, number][] =
    style === "gi"
      ? [
          [-6.7, -22.1, -23.5, 3],
          [-6.2, -21.7, -24.3, 6.4],
          [-5, -21.5, -25.1, 8.8],
          [-2.6, -21.5, -25.8, 10],
        ]
      : [
          [-13.9 - t, -23.3 + 0.3 * l - 0.4 * p, -24.4 + 0.3 * l - 0.8 * p, 3],
          [-13.2 - t, -22.7 + 0.1 * l, -25.6 + 0.3 * l - p, 6.2],
          [-11.7 - t, -22.3, -26.6 + 0.4 * l - p, 8.4],
          [-8 - 0.4 * t, -22, -27.2 + 0.5 * l - 0.5 * p, 9.5],
          [-4, -21.5, -27.6 + 0.8 * l, 10],
        ];
  tail.push(
    [2, -21.5, -27.9 + l, 10],
    [8.5, -21.8, -29.6 + l, 10],
    [12, -23, -30.6, 10],
    [15, -24.5, -31.6, 10]
  );
  const tang = loft(
    tail.map(([x, top, bot, h]) =>
      ring((top + bot) / 2, 0, (top - bot) / 2, h, (u, v) => [x, u, v], 24, 3)
    )
  );
  // the lever down the backstrap, with the bump that makes sure the palm
  // presses it in
  const strap: Vec3[][] = [];
  for (const s of [6, 14, 22, 28, 32, 35, 38, 40.5, 42.2]) {
    const d1 = 47.3 + b.bump * Math.exp(-(((s - 35.5) / 4.2) ** 2));
    strap.push(rrRing(41.3, d1, 10, 0.5, 3.6, gripMap(s), 5));
  }
  return new Kit().add(mat, tang, loft(strap)).build();
}

/** Flared funnel shell between two rings, used by the magwells and the 2011 module. */
function magwellShell(
  s0: number,
  s1: number,
  zB: number,
  dF: number,
  dB: number,
  dF0: number,
  dB0: number,
  z0: number,
  zIn0: number
): THREE.BufferGeometry {
  const g = wellLoft([
    wellRing(s0, dF0 - 2, dB0 + 2.8, z0, 4),
    wellRing(s1, dF, dB, zB, 6),
    wellRing(s1, dF + 3.2, dB - 3.2, zB - 3.2, 4),
    wellRing(s0, dF0 + 1, dB0, zIn0, 2),
  ]);
  g.applyMatrix4(GRIP_M);
  return g;
}

export type MshStyle = "flat" | "arched" | "lanyard" | "magwell";

export function mainspringHousing(
  style: MshStyle = "flat",
  end = GOVT.GRIP_END
): PartGeo {
  const k = new Kit();
  const arched = style === "arched";
  // the arched housing swells out to fill the palm and point the muzzle lower
  const backAt = (s: number) =>
    arched
      ? 47 + 3.2 * Math.sin(Math.PI * ((s - 42.4) / (end - 42.4)) * 0.75)
      : 47;
  const local =
    (s: number) =>
    (d: number, z: number): Vec3 => [-d, -s, z];
  const ss: number[] = [];
  const steps = arched ? 12 : 1;
  for (let i = 0; i <= steps; i++)
    ss.push(42.4 + ((end - 1.6 - 42.4) * i) / steps);
  // rounded back corners, a square front against the frame, and the bottom
  // edge rolled like the frame's
  const rings = ss.map((s) =>
    rrRing(41.5, backAt(s), 10.4, 0.6, 3.8, local(s))
  );
  const bEnd = backAt(end);
  rings.push(
    rrRing(41.9, bEnd - 0.45, 9.95, 0.5, 3.4, local(end - 0.45)),
    rrRing(42.9, bEnd - 1.3, 9, 0.4, 2.6, local(end))
  );
  k.add("metal", loft(rings));
  // the GI pattern: grooves across the back for a grip that will not slip
  for (let s = 44.6; s < end - 2.6; s += 1.7) {
    const a = -backAt(s + 0.4);
    k.add("metal", box(a - 0.55, a + 0.1, -s - 0.8, -s, -6.2, 6.2));
  }
  if (style === "lanyard") {
    k.add(
      "metal",
      extrudeXY(
        withHoles(
          circle(-44.1, -end - 1.4, 3.8),
          circle(-44.1, -end - 1.4, 2.2)
        ),
        -1.5,
        1.5,
        0.4
      )
    );
  }
  k.add("steel", cylZ(1.5, -11.05, 11.05, -41.8, -(end - 4.5), 12));
  k.transform(GRIP_M);
  if (style === "magwell") {
    k.add(
      "metal",
      magwellShell(
        end - 3.4,
        end + 6.5,
        15.8,
        -3.6,
        51.2,
        -1.4,
        47.6,
        15.4,
        11.15
      )
    );
  }
  return k.build();
}

export type HammerStyle = "spur" | "ring" | "round" | "bobbed";

export function hammer(style: HammerStyle): PartGeo {
  const [px, py] = GOVT.HAMMER_PIVOT;
  const geos: THREE.BufferGeometry[] = [];
  const lower: Pt[] = [
    [-6.2, 2],
    [-5.2, -6],
    [0, -8],
    [5, -5],
    [6.5, 3],
  ];
  const ext = (pts: Pt[]) => extrudeXY(poly(pts, 1.3), -3.5, 3.5, 0.8, 3);
  if (style === "spur") {
    // body at full width, the spur a step narrower so it reads as its own feature
    geos.push(
      ext([
        [5, -5],
        [6.5, 3],
        [5.4, 12],
        [3, 16],
        [-4.6, 15],
        [-4.4, 10],
        [-6.2, 2],
        [-5.2, -6],
        [0, -8],
      ]),
      extrudeXY(
        poly(
          [
            [4.6, 13],
            [3.5, 21],
            [0, 23.8],
            [-6.5, 22.8],
            [-8.4, 20.2],
            [-5.4, 17.4],
            [-4.4, 12],
          ],
          1.1
        ),
        -2.9,
        2.9,
        0.45,
        2
      )
    );
    // checkering across the spur so a thumb can ride it down
    const top: Pt[] = [
      [3.4, 21],
      [1.6, 22.9],
      [0, 23.7],
      [-6.3, 22.7],
      [-8, 20.5],
    ];
    for (let i = 0; i < top.length - 1; i++) {
      const [x0, y0] = top[i];
      const [x1, y1] = top[i + 1];
      const len = Math.hypot(x1 - x0, y1 - y0);
      const ang = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI;
      for (let t = 0.6; t < len - 0.3; t += 1.25) {
        const g = box(-0.35, 0.35, -0.5, 0.55, -2.6, 2.6);
        rotZ(g, ang);
        tr(g, x0 + ((x1 - x0) * t) / len, y0 + ((y1 - y0) * t) / len, 0);
        geos.push(g);
      }
    }
    // hammer strut pin, proud of both faces
    geos.push(cylZ(1, -3.7, 3.7, -2.2, -3.4, 10));
  } else if (style === "round") {
    // short rounded spur, bobbed enough to clear a high-ride beavertail
    geos.push(
      ext([
        [5, 14],
        [3.6, 19],
        [0, 21.4],
        [-4.6, 20.6],
        [-6.2, 18],
        [-4.4, 10],
        ...lower,
      ])
    );
    for (const [x, y] of [
      [1.6, 20.6],
      [-0.8, 21.2],
      [-3.2, 20.8],
    ] as Pt[]) {
      const g = box(-0.35, 0.35, -0.5, 0.6, -3.1, 3.1);
      tr(g, x, y, 0);
      geos.push(g);
    }
  } else if (style === "bobbed") {
    // no spur at all: snag-free, cocked by the slide
    geos.push(
      ext([[5, 12], [2.6, 15.6], [-3, 15.6], [-5.2, 12.4], [-4.6, 8], ...lower])
    );
  } else {
    geos.push(
      ext([
        [5, -5],
        [6.5, 3],
        [5, 11],
        [2, 14],
        [-5, 14],
        [-4.6, 9],
        [-6.2, 2],
        [-5.2, -6],
        [0, -8],
      ]),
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
  // raised boss round the pivot, so the hammer reads as a turned part
  geos.push(cylZ(3.6, -3.85, 3.85, 0, 0, 24));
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

export type TriggerStyle = "short" | "long" | "medium" | "longsolid";

export function trigger(style: TriggerStyle, mat: MatKey = "metal"): PartGeo {
  const k = new Kit();
  const solid = (front: number, m: MatKey) => {
    k.add(
      m,
      extrudeXY(
        poly(
          [
            [72, -28.5],
            [front - 0.8, -28.5],
            [front, -31],
            [front, -50],
            [front - 1.6, -52],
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
      k.add(m, box(front - 0.3, front + 0.4, y, y + 0.8, -3.4, 3.4));
  };
  if (style === "short") solid(80.6, mat);
  else if (style === "longsolid") solid(83.8, mat);
  else if (style === "medium") {
    // flat-faced aluminium bow with a straight, square face
    k.add(
      mat,
      extrudeXY(
        withHoles(
          poly(
            [
              [72, -28.5],
              [81.6, -28.5],
              [82.2, -30],
              [82.2, -51.4],
              [73, -51.4],
              [72, -50],
            ],
            0.7
          ),
          slot(77, -37, 7, 2.6),
          slot(77, -44.5, 7, 2.6)
        ),
        -4,
        4,
        0.6,
        2
      )
    );
    k.add("steel", cylX(1.1, 69, 72.4, -38, 0, 10));
  } else {
    // long skeletonised match bow: three lightening holes and a stop screw
    k.add(
      mat,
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

/** Vertical stadium hole, drawn as a shape (centre, length along y, width). */
function slot(cx: number, cy: number, len: number, w: number): THREE.Shape {
  const r = w / 2;
  const h = len / 2 - r;
  const s = new THREE.Shape();
  s.moveTo(cx - r, cy - h);
  s.absarc(cx, cy - h, r, Math.PI, Math.PI * 2, false);
  s.lineTo(cx + r, cy + h);
  s.absarc(cx, cy + h, r, 0, Math.PI, false);
  s.closePath();
  return s;
}

/* ------------------------------------------------------------------ */
/* grips                                                               */
/* ------------------------------------------------------------------ */

export type GripStyle =
  | "diamond"
  | "g10"
  | "wrap"
  | "smooth"
  | "scales"
  | "coarse"
  | "pebble"
  | "ribbed"
  | "flat"
  | "pearl";

/** Right-hand panel outline; the top is cut level and the front corner clears the magazine catch. */
const panelOutline = (end: number): P3[] => [
  atY(-35, 40, 3),
  atY(-35, 14, 3),
  atY(-43.5, 4, 2),
  gp(end - 3.5, 4, 4),
  gp(end - 3.5, 40, 4),
];
const panelInner = (end: number): Pt[] =>
  xy([
    atY(-36.8, 38.2),
    atY(-36.8, 15),
    atY(-44.4, 5.8),
    gp(end - 5.2, 5.8),
    gp(end - 5.2, 38.2),
  ]);

/** Grip screws for a grip ending at `end`, as (s, d). */
export const gripScrewsAt = (end = GOVT.GRIP_END): Pt[] => [
  [gripS(-46, 22), 22],
  [end - 14, 22],
];

/** Outer face height of each grip style, where the screw heads sit. */
const PANEL_FACE: Record<GripStyle, number> = {
  diamond: 15.05,
  g10: 15.25,
  wrap: 15.6,
  smooth: 15.35,
  scales: 15.3,
  coarse: 15.45,
  pebble: 15.5,
  ribbed: 15.2,
  flat: 14.9,
  pearl: 15.6,
};

function rightPanel(
  style: Exclude<GripStyle, "wrap">,
  end: number,
  mat: MatKey
): Kit {
  const k = new Kit();
  const shape = poly(panelOutline(end));
  const screws = gripScrewsAt(end);
  const inner = panelInner(end);
  const face = PANEL_FACE[style];
  const nearScrew = (s: number, d: number, r: number) =>
    screws.some(([ss, sd]) => Math.hypot(s - ss, d - sd) < r);
  if (style === "smooth") {
    k.add(mat, extrudeXY(shape, 11, face, 2.6, 4));
    return k;
  }
  if (style === "flat") {
    k.add(mat, extrudeXY(shape, 11, face, 1.2, 2));
    return k;
  }
  if (style === "pearl") {
    // thin slab rolled at the edges, swelling towards the middle like shell
    k.add(
      mat,
      extrudeXY(shape, 11, 14.2, 1.6, 4),
      extrudeXY(
        poly(panelInner(end).map(([x, y]) => [x, y, 6] as P3)),
        13.6,
        face,
        1.9,
        4
      )
    );
    return k;
  }
  // a flat border left standing around the texture, as on cut panels
  const border = (top: number) =>
    extrudeXY(
      withHoles(
        poly(panelOutline(end)),
        poly(inner.map(([x, y]) => [x, y, 2] as P3))
      ),
      top - 0.9,
      top,
      0.35,
      2
    );
  if (style === "diamond") {
    k.add(mat, extrudeXY(shape, 11, 14.3, 0.9, 3), border(15.05));
    const near = (s: number, d: number, grow: number) =>
      screws.some(
        ([ss, sd]) =>
          Math.abs(s - ss) / (9 + grow) + Math.abs(d - sd) / (6.6 + grow) < 1
      );
    // the two diamonds: smooth lozenges around the screws
    for (const [ss, sd] of screws) {
      k.add(
        mat,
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
    k.add(
      mat,
      pyramids(
        lattice(h, inner, (s, d) => near(s, d, 1.2)),
        h,
        0.72,
        14.25
      )
    );
    return k;
  }
  if (style === "coarse" || style === "pebble") {
    // coarse: big aggressive pyramids; pebble: low rounded bumps in rubber
    const base = style === "coarse" ? 14.3 : 14.9;
    k.add(mat, extrudeXY(shape, 11, base, style === "coarse" ? 0.9 : 1.4, 3));
    if (style === "coarse") k.add(mat, border(base + 1.1));
    const h = style === "coarse" ? 1.6 : 1.05;
    const pts = lattice(h, inner, (s, d) => nearScrew(s, d, 5.6));
    k.add(mat, pyramids(pts, h, style === "coarse" ? 1.15 : 0.5, base - 0.05));
  } else {
    k.add(mat, extrudeXY(shape, 11, 14.4, 0.9, 3), border(face));
    if (style === "g10") {
      // herringbone ridges milled across the slab
      for (let c = 0; c < 6; c++) {
        const d = 8.4 + c * 5.2;
        for (let s = -6; s < end - 4; s += 3.1) {
          const p = gripPt(s, d);
          if (!inside(p, inner) || nearScrew(s, d, 7.4)) continue;
          const g = box(-2.2, 2.2, -0.62, 0.62, 14.2, face);
          rotZ(g, (c % 2 ? 38 : -38) - GOVT.RAKE);
          tr(g, p[0], p[1], 0);
          k.add(mat, g);
        }
      }
    } else if (style === "scales") {
      // large raised scales in staggered rows
      for (let r = 0; r * 5.6 < end; r++) {
        const s = -4 + r * 5.6;
        for (let d = 9 + (r % 2) * 2.8; d < 37; d += 5.6) {
          const p = gripPt(s, d);
          if (!inside(p, inner) || nearScrew(s, d, 7.4)) continue;
          const g = box(-1.75, 1.75, -1.75, 1.75, 14.2, face);
          rotZ(g, 45 - GOVT.RAKE);
          tr(g, p[0], p[1], 0);
          k.add(mat, g);
        }
      }
    } else {
      // machined ribs running across the panel, square to the grip axis
      for (let s = -6; s < end; s += 2.6) {
        let d0 = 5.8;
        while (d0 < 37 && !inside(gripPt(s, d0), inner)) d0 += 0.5;
        let d1 = 38.2;
        while (d1 > d0 && !inside(gripPt(s, d1), inner)) d1 -= 0.5;
        if (d1 - d0 < 4) continue;
        const [x, y] = gripPt(s, (d0 + d1) / 2);
        const g = box(-(d1 - d0) / 2, (d1 - d0) / 2, -0.55, 0.55, 14.2, face);
        rotZ(g, -GOVT.RAKE);
        tr(g, x, y, 0);
        k.add(mat, g);
      }
    }
  }
  for (const [ss, sd] of screws) {
    const [x, y] = gripPt(ss, sd);
    k.add(mat, cylZ(5, 14.2, face, x, y, 24));
  }
  return k;
}

/** Front-edge line of the wrap-around grip, with three finger grooves. */
function wrapFront(s: number, end: number): number {
  let d = -4.4;
  for (const c of [40, 56, 71]) {
    if (c < end - 8) d += 2.8 * Math.exp(-(((s - c) / 4.6) ** 2));
  }
  return d;
}

function wrapGrip(end: number): Kit {
  const sTop = 30;
  const bottom = end - 3.5;
  const front: P3[] = [];
  for (let s = sTop; s <= bottom + 0.1; s += 2)
    front.push(gp(s, wrapFront(s, end), 0));
  const side: P3[] = [
    atY(-35, 40, 3),
    atY(-35, 14, 3),
    atY(-43.5, 2, 2),
    gp(sTop - 4, 2, 4),
    ...front,
    gp(bottom, 40, 4),
  ];
  const strap: P3[] = [...front, gp(bottom, 0.6), gp(sTop, 0.6)];
  const panel = extrudeXY(poly(side), 11, PANEL_FACE.wrap, 1.8, 3);
  const k = new Kit().add(
    "grips",
    panel,
    mirrorZ(panel),
    extrudeXY(poly(strap), -13.6, 13.6, 2.6, 3)
  );
  // pebbled bumps on the palm swell
  const screws = gripScrewsAt(end);
  const bumps: Pt[] = [];
  for (let s = 24; s < end - 8; s += 3.2)
    for (let d = 10 + ((s / 3.2) % 2) * 1.6; d < 37; d += 3.2) {
      if (screws.some(([ss, sd]) => Math.hypot(s - ss, d - sd) < 6)) continue;
      bumps.push(gripPt(s, d));
    }
  const pebbles = pyramids(bumps, 1.1, 0.45, PANEL_FACE.wrap - 0.05);
  k.add("grips", pebbles, mirrorZ(pebbles));
  return k;
}

/** One side's grip panel (or the one-piece wrap-around, which ignores `side`). */
export function gripPanel(
  style: GripStyle,
  side: "left" | "right",
  end = GOVT.GRIP_END,
  mat: MatKey = "grips"
): PartGeo {
  if (style === "wrap") return wrapGrip(end).build();
  const k = rightPanel(style, end, mat);
  if (side === "left") k.transform(LEFT);
  return k.build();
}

export function gripScrews(
  style: GripStyle,
  side: "left" | "right",
  end = GOVT.GRIP_END
): PartGeo {
  const z = PANEL_FACE[style] - 0.15;
  const k = new Kit();
  for (const [s, d] of gripScrewsAt(end)) {
    const [x, y] = gripPt(s, d);
    k.add(
      "steel",
      cylZ(3.5, z, z + 0.95, x, y, 22, 2.8),
      cylZ(1.6, 9, z, x, y, 10)
    );
    // escutcheon: the bushing collar the screw head sits in
    k.add("steelBright", cylZ(4.2, z - 0.35, z + 0.12, x, y, 24, 4.0));
    const slotCut = box(-2.9, 2.9, -0.36, 0.36, z + 0.62, z + 1);
    rotZ(slotCut, 30);
    tr(slotCut, x, y, 0);
    k.add("black", slotCut);
  }
  if (side === "left") k.transform(LEFT);
  return k.build();
}

/* ------------------------------------------------------------------ */
/* magazine and magwell                                                */
/* ------------------------------------------------------------------ */

const MAG_TOP = -14;
const MAG_D0 = 6;
const MAG_D1 = 40;

export interface MagSpec {
  /** Where the tube ends, down the grip axis. */
  end: number;
  body: MatKey;
  base: "plate" | "pad" | "bigpad";
  /** Double-stack: the tube widens below the feed lips. */
  wide?: boolean;
  /** Numbered witness holes down the back of the tube. */
  holes?: boolean;
}

export function magazine(spec: MagSpec): PartGeo {
  const { end } = spec;
  const k = new Kit();
  const outline = (topY: number) =>
    poly(
      [
        gripPt(gripS(topY, MAG_D0), MAG_D0),
        gripPt(end, MAG_D0),
        gripPt(end, MAG_D1),
        gripPt(gripS(topY, MAG_D1), MAG_D1),
      ],
      1
    );
  k.add(spec.body, extrudeXY(outline(MAG_TOP), -7.2, 7.2, 2.2, 3));
  if (spec.wide) {
    // double-stack body below the frame, tapering into single-feed lips
    k.add(spec.body, extrudeXY(outline(-40), -10.6, 10.6, 2.4, 3));
  }
  if (spec.holes) {
    for (let s = 10; s < end - 6; s += 9) {
      const [x, y] = gripPt(s, MAG_D1 - 4);
      k.add(
        "black",
        cylZ(1, 7.05, 7.3, x, y, 10),
        cylZ(1, -7.3, -7.05, x, y, 10)
      );
    }
  }
  const half = spec.wide ? 11.6 : 7.9;
  if (spec.base === "plate") {
    // plain steel floorplate, flush with the frame
    k.add(
      spec.body,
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
        -half,
        half,
        0.4
      )
    );
  } else {
    // polymer base pad: protects the tube when it hits the ground
    const pad = end + (spec.base === "bigpad" ? 9 : 7.5);
    k.add(
      "polymer",
      extrudeXY(
        poly([
          gp(end - 0.2, 2.6, 1),
          gp(pad - 1.6, 1.4, 2),
          gp(pad, 4, 2),
          gp(pad, 42.2, 2.4),
          gp(end - 0.2, 42.2, 1),
        ]),
        -(half + 0.8),
        half + 0.8,
        2.4,
        3
      )
    );
  }
  // the top round under the feed lips
  const x0 = gripPt(gripS(MAG_TOP, MAG_D1), MAG_D1)[0] + 2.2;
  const cy = MAG_TOP + 1.6;
  // feed lips: the tube's walls curl in over the top round
  const lip = extrudeZY(
    poly(
      [
        [4.4, MAG_TOP + 1.2],
        [7.2, MAG_TOP - 1.5],
        [7.2, MAG_TOP + 1.5],
        [5.6, MAG_TOP + 3.9],
        [3.9, MAG_TOP + 3.9],
      ],
      0.5
    ),
    x0 - 2.4,
    x0 + 16,
    0.3
  );
  k.add(spec.body, lip, mirrorZ(lip));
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
function wellRing(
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
function wellLoft(rings: THREE.Vector3[][]): THREE.BufferGeometry {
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

export type MagwellStyle = "sa" | "ice" | "hardcore";

/** Flared funnel that wraps the bottom of the grip (`end` is where the frame stops). */
export function magwell(
  style: MagwellStyle,
  end = GOVT.GRIP_END,
  mat?: MatKey
): PartGeo {
  const s0 = end - 3.4;
  const shape = {
    sa: { s1: s0 + 11.9, zB: 16.8, dF: -4.6, dB: 51.4, mat: "black" as MatKey },
    ice: {
      s1: s0 + 16.4,
      zB: 19.4,
      dF: -6.4,
      dB: 54,
      mat: "aluminum" as MatKey,
    },
    hardcore: {
      s1: s0 + 13.6,
      zB: 18.2,
      dF: -5.6,
      dB: 52.8,
      mat: "metal" as MatKey,
    },
  }[style];
  const g = wellLoft([
    wellRing(s0, -3.4, 50.4, 15.4, 4),
    wellRing(shape.s1, shape.dF, shape.dB, shape.zB, 6),
    wellRing(shape.s1, shape.dF + 3.2, shape.dB - 3.2, shape.zB - 3.2, 4),
    wellRing(s0, -0.4, 47.6, 11.15, 2),
  ]);
  g.applyMatrix4(GRIP_M);
  const k = new Kit().add(mat ?? shape.mat, g);
  const [sx, sy] = gripPt(s0 + 5, 46);
  k.add("steel", cylZ(1.8, -15, 15, sx, sy, 12));
  return k.build();
}
