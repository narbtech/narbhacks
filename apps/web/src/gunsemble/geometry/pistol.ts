/**
 * Compact 9 mm striker-fired pistol (Glock 19 pattern) part geometry.
 *
 * Datum: x = 0 is the rear face of the slide and +X points at the muzzle, the
 * bore is y = 0 / z = 0, +Z is the shooter's right. The slide is 174 long and
 * 25.5 wide, its top is y = PISTOL.SLIDE_TOP. Proportions follow the real
 * pattern so optics, lights and magazines line up, but these are stand-in
 * models, not CAD.
 *
 * Size classes: everything ahead of the trigger guard (slide nose, barrel,
 * recoil spring, dust cover, rail, front sight) moves forward by `dL`, the
 * difference between the barrel class and the 4.0" compact, in mm (see
 * `classShift`). The breech, optic deck and grip never move, so a 3.1" and a
 * 5.3" slide share the same rear half. Grip length is set separately by the
 * frame (`GRIP_END` is the compact's), and slimline guns are the same parts
 * squeezed in Z by `SLIM` in the platform.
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

/** Forward shift of the muzzle-end parts for a barrel class, relative to the 4.0" compact. */
export const classShift = (lengthIn: number) =>
  Math.round((lengthIn - 4) * 25.4 * 10) / 10;

/** Width factor of a single-stack slimline gun against the double-stack parts. */
export const SLIM = 0.86;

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

/**
 * Factory slides are "standard"; the rest are the cut patterns of the
 * aftermarket slides on offer, each drawn so it reads differently at a glance.
 */
export type SlideStyle =
  | "standard"
  | "window"
  | "duty"
  | "hypercomp"
  | "zps1"
  | "zps4"
  | "zps5"
  | "piranha"
  | "reptile"
  | "special"
  | "ggp5"
  | "ggp3";

export interface SlideOpts {
  /** Forward shift of the nose for the barrel class (`classShift`). */
  dL?: number;
  /** Milled optic deck under a cover plate. */
  optic?: boolean;
  /** Cocking serrations at the muzzle end as well as the back. */
  front?: boolean;
}

/** Where a slide-integral compensator ends, past the slide face. */
export const HYPERCOMP_LEN = 25;

export function slide(style: SlideStyle, o: SlideOpts = {}): PartGeo {
  const dL = o.dL ?? 0;
  const optic = o.optic ?? true;
  const front = o.front ?? true;
  const L = PISTOL.SLIDE_LEN + dL;
  let body = extrudeZY(poly(slideSection()), 0, L, 0.8);

  // hollow it out: barrel/recoil-spring tunnel up front, shallower pick-up
  // channel under the breech block, and the striker channel from the back
  body = cut(
    body,
    merge([
      extrudeXY(
        poly([
          [4, -20],
          [166 + dL, -20],
          [166 + dL, 7.3],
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
    cylX(7.5, 160 + dL, 180 + dL, 0, 0, 28), // barrel
    cylX(2.9, 160 + dL, 180 + dL, PISTOL.SPRING_Y, 0, 16), // guide rod
    box(4, 11, 8.6, 12, -14, 14), // rear sight dovetail
  ];
  if (optic)
    cutters.push(
      box(PISTOL.DECK_X0, PISTOL.DECK_X1, PISTOL.DECK_Y, 12, -14, 14)
    );
  const both = (g: THREE.BufferGeometry) => {
    cutters.push(g, mirrorZ(g));
  };
  // tapered nose, so the muzzle finds its way into a holster
  both(
    rotY(box(165 + dL, 182 + dL, -20, 14, 12.75, 22), 18, [165 + dL, 0, 12.75])
  );

  const angled = ["window", "duty", "zps5", "ggp5", "ggp3"].includes(style);
  const lean = angled ? -25 : 0;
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
  /** `n` front serrations ending where the factory set ends. */
  const frontSerr = (n: number) => {
    for (let i = 0; i < n; i++)
      both(serration(128 + dL + (7 - n) * 4.3 + i * 4.3));
  };
  /** Separate passes for features that overlap the serrations. */
  const later: THREE.BufferGeometry[][] = [];

  const scallop = (cx: number) => {
    // a shallow concave dish on each flank, from a huge cylinder grazing the side
    const g = cylY(120, -16, 12, cx, PISTOL.HALF_W + 118.8, 96);
    return [g, mirrorZ(g)];
  };

  const rearSerr = !["zps1", "piranha", "reptile"].includes(style);
  if (rearSerr) for (let i = 0; i < 8; i++) both(serration(8 + i * 4.3));

  switch (style) {
    case "standard":
      if (front) frontSerr(dL < -10 ? 5 : 7);
      break;
    case "window":
      // lightening windows: three angled slots through each side, one on top
      for (let i = 0; i < 3; i++) {
        const x = 124 + dL + i * 11.5;
        both(
          rotZ(box(x, x + 4.6, -9, 6.6, 8.4, 14), lean, [x + 2.3, -1.2, 0])
        );
      }
      cutters.push(extrudeXZ(slot(136 + dL, 0, 34, 7.4), 5, 12));
      for (let i = 0; i < 2; i++) both(serration(110.5 + dL + i * 4.3));
      break;
    case "duty": {
      frontSerr(7);
      // deep chamfers along the top edges of the nose
      const ch = extrudeZY(
        poly([
          [13.6, 5.4],
          [13.6, 11.6],
          [7.4, 11.6],
        ]),
        104 + dL,
        L + 1
      );
      later.push([ch, mirrorZ(ch)]);
      break;
    }
    case "hypercomp":
      // big top window over the ported barrel
      cutters.push(extrudeXZ(slot(141 + dL, 0, 30, 8.4), 5, 12));
      break;
    case "zps1":
      later.push([...scallop(26), ...scallop(144 + dL)]);
      break;
    case "zps4":
      later.push(scallop(144 + dL));
      break;
    case "zps5":
      later.push(scallop(146 + dL));
      for (let i = 0; i < 2; i++) {
        const x = 113 + dL + i * 9;
        both(rotZ(box(x, x + 4.2, -8, 5.6, 8.4, 14), lean, [x + 2.1, -1.2, 0]));
      }
      break;
    case "piranha":
      // teeth bitten out of both top edges, front and back
      for (const x0 of [8, 124 + dL]) {
        for (let i = 0; i < 9; i++) {
          const x = x0 + i * 4.2;
          both(
            rotX(box(x, x + 2.2, 6.6, 14.6, 9.4, 17.4), 45, [x, 10.6, 13.4])
          );
        }
      }
      break;
    case "reptile":
      // scale pattern: rows of shallow diamonds on both flanks
      for (const x0 of [9, 128 + dL]) {
        for (let r = 0; r < 3; r++) {
          for (let c = 0; c < 6; c++) {
            const x = x0 + c * 5.6 + (r % 2) * 2.8;
            const y = -9 + r * 5.6;
            both(rotZ(box(x - 1.7, x + 1.7, y - 1.7, y + 1.7, 12, 14), 45, [x, y, 0]));
          }
        }
      }
      break;
    case "special":
      frontSerr(7);
      cutters.push(extrudeXZ(slot(140 + dL, 0, 26, 6.4), 5, 12));
      break;
    case "ggp5":
      frontSerr(7);
      cutters.push(extrudeXZ(slot(141 + dL, 0, 30, 7.6), 5, 12));
      // flat across the top of the nose, stopping short of the front sight
      later.push([box(104 + dL, 158 + dL, 9.7, 12, -14, 14)]);
      break;
    case "ggp3":
      frontSerr(4);
      // one long lightening slot down each flank
      both(box(110 + dL, 134 + dL, -3.4, 2.6, 8.4, 14));
      break;
  }
  body = cut(body, merge(cutters));
  for (const pass of later) body = cut(body, merge(pass));

  const k = new Kit().add("slide", body);
  if (style === "hypercomp") {
    // the kit's compensator is machined in the slide's own profile
    let comp = extrudeZY(
      withHoles(poly(slideSection(-12)), circle(0, 0, 5.4)),
      L - 0.5,
      L + HYPERCOMP_LEN,
      0.8
    );
    comp = cut(
      comp,
      merge([
        box(L + 4, L + 9, 2, 20, -5.4, 5.4),
        box(L + 13, L + 18, 2, 20, -5.4, 5.4),
      ])
    );
    k.add("slide", comp);
  }
  return k.build();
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

export type BackPlateStyle = "red" | "gold" | "aluminum" | "black" | "engraved";

const PLATE_MAT: Record<BackPlateStyle, MatKey> = {
  red: "redAnodized",
  gold: "gold",
  aluminum: "aluminum",
  black: "black",
  engraved: "stainless",
};

/** Machined replacement for the polymer slide cover plate. */
export function backPlate(style: BackPlateStyle): PartGeo {
  const k = new Kit().add(
    PLATE_MAT[style],
    rbox(-2.5, 0.2, -12.6, 5.6, -8.8, 8.8, 0.6),
    box(-2.1, -1.6, -3, 0.6, -5, 5)
  );
  if (style === "engraved") {
    // a cut border and a centre diamond, filled dark like real engraving
    const x0 = -2.56;
    const x1 = -2.3;
    k.add(
      "black",
      box(x0, x1, 3.6, 4.0, -6.8, 6.8),
      box(x0, x1, -10.6, -10.2, -6.8, 6.8),
      box(x0, x1, -10.6, 4.0, 6.4, 6.8),
      box(x0, x1, -10.6, 4.0, -6.8, -6.4),
      rotX(box(x0, x1, -4.8, -1.8, -1.5, 1.5), 45, [x0, -3.3, 0])
    );
  } else {
    // a single shallow groove across the face so the plate reads as machined
    k.add("black", box(-2.56, -2.3, -3.8, -2.8, -6.6, 6.6));
  }
  return k.build();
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

/**
 * Insert in a sight face. "tritium" is a lamp in a white ring, "tritiumBig" a
 * wider ring, "plainTrit" a lamp in a dark ring, "bigTrit" a larger lamp,
 * "ringAmber" / "ringGreen" a lamp in a broad painted ring, "dome" a lamp
 * under a white dome lens. Fibre and "u" / "serrated" are handled by the
 * sight builders.
 */
export type SightDot =
  | "none"
  | "white"
  | "tritium"
  | "tritiumBig"
  | "plainTrit"
  | "bigTrit"
  | "ringAmber"
  | "ringGreen"
  | "dome"
  | "fiberRed"
  | "fiberGreen"
  | "u"
  | "serrated";

function sightDot(k: Kit, dot: SightDot, x: number, y: number, z: number) {
  switch (dot) {
    case "white":
      k.add("white", cylX(1.05, x - 0.35, x + 0.25, y, z, 14));
      return;
    case "tritium":
      k.add("white", tubeX(1.35, 0.8, x - 0.35, x + 0.2, y, z, 16));
      k.add("tritium", cylX(0.8, x - 0.4, x + 0.25, y, z, 12));
      return;
    case "tritiumBig":
      k.add("white", tubeX(1.75, 0.85, x - 0.35, x + 0.2, y, z, 18));
      k.add("tritium", cylX(0.85, x - 0.4, x + 0.25, y, z, 12));
      return;
    case "plainTrit":
      k.add("black", tubeX(1.35, 0.8, x - 0.3, x + 0.2, y, z, 16));
      k.add("tritium", cylX(0.8, x - 0.4, x + 0.25, y, z, 12));
      return;
    case "bigTrit":
      k.add("black", tubeX(1.6, 1.1, x - 0.3, x + 0.2, y, z, 16));
      k.add("tritium", cylX(1.1, x - 0.4, x + 0.25, y, z, 14));
      return;
    case "ringAmber":
    case "ringGreen":
      k.add(
        dot === "ringAmber" ? "amber" : "green",
        tubeX(2.05, 0.8, x - 0.4, x + 0.2, y, z, 20)
      );
      k.add("tritium", cylX(0.8, x - 0.45, x + 0.25, y, z, 12));
      return;
    case "dome":
      k.add("white", latheX([[x - 0.9, 0], [x - 0.9, 0.9], [x - 0.3, 1.7], [x + 0.2, 1.75], [x + 0.2, 0]], y, z, 18));
      k.add("tritium", cylX(0.7, x - 1.0, x - 0.2, y, z, 12));
      return;
    default:
  }
}

/** Height of the top of the sights above the slide, standard vs suppressor height. */
const sightTop = (tall: boolean) => PISTOL.SLIDE_TOP + (tall ? 8.8 : 4.6);

export function frontSight(
  tall: boolean,
  dot: SightDot,
  body: MatKey = "steel"
): PartGeo {
  const H = sightTop(tall) - 0.3;
  const k = new Kit().add(
    body,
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
  if (dot === "fiberRed" || dot === "fiberGreen") {
    // light pipe along the top of the blade: its end glows at the shooter
    k.add(
      dot === "fiberRed" ? "red" : "green",
      cylX(0.95, 160.9, 166.2, H - 1.5, 0, 12)
    );
  } else {
    sightDot(k, dot, 161.1, H - 1.9, 0);
  }
  return k.build();
}

export function rearSight(
  tall: boolean,
  dot: SightDot,
  body: MatKey = "steel"
): PartGeo {
  const H = sightTop(tall);
  const k = new Kit().add(
    body,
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
  if (dot === "u") {
    // white outline round the notch, as on the factory polymer sights
    k.add(
      "white",
      box(2.7, 3.05, H - 4.3, H - 3.5, -2.8, 2.8),
      ...bothSides(box(2.7, 3.05, H - 4.3, H - 0.4, 2.0, 2.8))
    );
  } else if (dot === "serrated") {
    // blacked-out face: fine horizontal grooves kill glare
    for (let y = 9.4; y < H - 0.9; y += 1.0) {
      if (y + 0.4 < H - 3.5)
        k.add("black", box(2.75, 3.05, y, y + 0.4, -10.4, 10.4));
      else k.add("black", ...bothSides(box(2.75, 3.05, y, y + 0.4, 2.3, 10)));
    }
  } else {
    sightDot(k, dot, 3, H - 2, 5.3);
    sightDot(k, dot, 3, H - 2, -5.3);
  }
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

/** Flutes cut in the exposed length of the barrel. */
export type BarrelFlute = "none" | "straight" | "wide" | "spiral" | "flame";

export interface BarrelOpts {
  dL?: number;
  flute?: BarrelFlute;
  /** Coating; the "barrel" finish zone unless the product names one. */
  mat?: MatKey;
}

/** Cutters for the flutes between x0 and x1 on a tube of radius 7.2. */
function fluteCutters(flute: BarrelFlute, x0: number, x1: number) {
  const out: THREE.BufferGeometry[] = [];
  if (flute === "straight" || flute === "wide") {
    const n = flute === "wide" ? 3 : 6;
    const w = flute === "wide" ? 2.2 : 1.1;
    for (let i = 0; i < n; i++)
      out.push(
        rotX(
          extrudeXZ(slot((x0 + x1) / 2, 0, x1 - x0, 2 * w), 6.5, 9),
          (360 / n) * i + 30
        )
      );
  } else if (flute === "flame") {
    // tapered flutes, broad at the chamber and running out towards the muzzle
    for (let i = 0; i < 6; i++)
      out.push(
        rotX(
          extrudeXZ(
            poly(
              [
                [x0, -1.5],
                [x1 - 1, -0.35],
                [x1, 0],
                [x1 - 1, 0.35],
                [x0, 1.5],
              ],
              0.3
            ),
            6.3,
            9
          ),
          60 * i
        )
      );
  }
  return out;
}

/**
 * Spiral flutes as dark inlaid strips: a true helical cut would need
 * overlapping cutters, which the boolean library cannot take in one pass.
 */
function spiralStrips(x0: number, x1: number) {
  const out: THREE.BufferGeometry[] = [];
  const n = Math.max(3, Math.floor((x1 - x0) / 6));
  const step = (x1 - x0) / n;
  for (let f = 0; f < 4; f++) {
    for (let s = 0; s < n; s++) {
      const x = x0 + s * step;
      out.push(
        rotX(box(x, x + step + 0.3, 6.9, 7.32, -1.1, 1.1), f * 90 + s * 13)
      );
    }
  }
  return out;
}

export function barrel(
  threaded: boolean,
  protector: boolean,
  o: BarrelOpts = {}
): PartGeo {
  const dL = o.dL ?? 0;
  const mat = o.mat ?? "barrel";
  const flute = o.flute ?? "none";
  const T0 = PISTOL.THREAD_X0 + dL;
  const T1 = PISTOL.THREAD_X1 + dL;
  const pts: Pt[] = [
    [74, 4.55],
    [74, 7.2],
  ];
  if (threaded) {
    pts.push(
      [T0, 7.2],
      [T0, 6.35],
      [T1 - 0.6, 6.35],
      [T1, 5.8],
      [T1, 4.55]
    );
  } else {
    pts.push([174.5 + dL, 7.2], [175.3 + dL, 6.4], [175.3 + dL, 4.55]);
  }
  pts.push([74, 4.55]);
  let tube = latheX(pts, 0, 0, 36);
  const fx1 = threaded ? T0 - 3 : 168 + dL;
  if (flute !== "none" && flute !== "spiral")
    tube = cut(tube, merge(fluteCutters(flute, 110, fx1)));
  const k = new Kit().add(
    mat,
    tube,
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
  if (flute === "spiral") k.add("black", spiralStrips(110, fx1));
  // the bore swallows light: without this it mirrors the studio like a chrome tube
  k.add("rubber", cylX(4.5, 80, (threaded ? T1 : 175.3 + dL) - 3.5, 0, 0, 20));
  if (threaded && protector) {
    const pp: Pt[] = [
      [T0 + 0.4, 6.2],
      [T0 + 0.4, 7.4],
    ];
    for (let x = T0 + 1.2; x < T1 - 1.4; x += 2.2) {
      pp.push([x, 8], [x + 1.3, 8], [x + 1.6, 7.5], [x + 1.9, 7.5]);
    }
    pp.push([T1 + 0.2, 7.6], [T1 + 0.2, 6.2], [T0 + 0.4, 6.2]);
    k.add("steel", latheX(pp, 0, 0, 28));
  }
  return k.build();
}

/** Guide rod under the recoil spring: material and how it ends at the muzzle. */
export type GuideRod = "steel" | "polymer" | "stainless" | "tungsten";

export function recoilSpring(dL = 0, rod: GuideRod = "steel"): PartGeo {
  const y = PISTOL.SPRING_Y;
  const F = 174.4 + dL;
  const k = new Kit();
  if (rod === "steel" || rod === "polymer") {
    // captive factory assembly: the flanged tip stops just short of the slide face
    const r = rod === "polymer" ? 2.55 : 2.4;
    k.add(
      rod === "polymer" ? "polymer" : "steelBright",
      latheX(
        [
          [101, 0],
          [101, 4.4],
          [103.4, 4.4],
          [103.4, r],
          [171 + dL, r],
          [171 + dL, 2.75],
          [F, 2.75],
          [F, 0],
        ],
        y,
        0,
        16
      )
    );
  } else {
    // non-captive aftermarket rod: a bigger head, and a tip that shows past the slide
    const tung = rod === "tungsten";
    k.add(
      tung ? "parkerized" : "stainless",
      latheX(
        [
          [101, 0],
          [101, tung ? 4.8 : 4.4],
          [104.2, tung ? 4.8 : 4.4],
          [104.2, 2.4],
          [F - 2.5, 2.4],
          [F - 2.5, 2.75],
          [F + 1.8, 2.75],
          [F + 2.4, tung ? 2.4 : 1.6],
          [F + 2.6, 0],
        ],
        y,
        0,
        18
      )
    );
    if (tung) k.add("black", cylX(1.1, F + 2.2, F + 2.7, y, 0, 6));
  }
  k.add("steel", helixX(3.25, 0.62, 104.4, 170.6 + dL, 17 + dL / 4.2, y, 0));
  return k.build();
}

export type PistolMuzzle =
  | "comp"
  | "comp5"
  | "velocity"
  | "velocity5"
  | "ramjet"
  | "massdriver"
  | "massdriver5"
  | "tcomp"
  | "tyrant5"
  | "suppressor";

/** Front of a muzzle device on a 4.0" barrel, for placing whatever hangs under the frame. */
export const PISTOL_MUZZLE_END: Record<PistolMuzzle, number> = {
  comp: 203,
  comp5: 203,
  velocity: 206,
  velocity5: 206,
  ramjet: 196,
  massdriver: 212,
  massdriver5: 212,
  tcomp: 204,
  tyrant5: 205,
  suppressor: 296,
};

interface CompSpec {
  /** Lowest point of the body; below the recoil spring it needs a rod hole. */
  bottom: number;
  ports: [number, number, number][];
  /** Gen 5 style: rounder nose to match the Gen 5 slide. */
  round?: boolean;
  /** Windows in the flanks that show an inner core. */
  side?: [number, number];
  core?: MatKey;
  /** Raised weight pads on the flanks. */
  pads?: boolean;
}

const COMPS: Partial<Record<PistolMuzzle, CompSpec>> = {
  comp: {
    bottom: -9.5,
    ports: [
      [181, 187, 6.2],
      [192, 198, 6.2],
    ],
  },
  comp5: {
    bottom: -9.5,
    round: true,
    ports: [
      [180, 184.5, 5.4],
      [188, 192.5, 5.4],
      [196, 200, 4.6],
    ],
  },
  velocity: {
    bottom: -11,
    ports: [[182, 199, 4.2]],
    side: [184, 197],
  },
  velocity5: {
    bottom: -11,
    round: true,
    ports: [[182, 199, 4.2]],
    side: [184, 197],
  },
  massdriver: {
    bottom: -24,
    ports: [
      [180, 185, 6],
      [189, 194, 6],
      [198, 203, 6],
    ],
    pads: true,
  },
  massdriver5: {
    bottom: -24,
    round: true,
    ports: [
      [180, 185, 6],
      [189, 194, 6],
      [198, 203, 6],
    ],
    pads: true,
  },
  tcomp: {
    bottom: -10,
    ports: [[183, 195, 5.6]],
    side: [182, 196],
    core: "steel",
  },
  tyrant5: {
    bottom: -10,
    round: true,
    ports: [
      [181, 187, 5.2],
      [191, 197, 5.2],
    ],
    side: [183, 199],
    core: "gold",
  },
};

export function muzzleDevice(style: PistolMuzzle): PartGeo {
  const k = new Kit();
  const spec = COMPS[style];
  if (spec) {
    const x0 = 174.9;
    const x1 = PISTOL_MUZZLE_END[style];
    const b = spec.bottom;
    const r = spec.round ? 6 : 3;
    const holes = [circle(0, 0, 5.2)];
    if (b < PISTOL.SPRING_Y - 3) holes.push(circle(0, PISTOL.SPRING_Y, 3));
    let body = extrudeZY(
      withHoles(
        poly([
          [-12.75, b, r],
          [12.75, b, r],
          [12.75, spec.round ? 7 : 8.3, spec.round ? 3 : 0],
          [10.6, 10.5, spec.round ? 2 : 0],
          [-10.6, 10.5, spec.round ? 2 : 0],
          [-12.75, spec.round ? 7 : 8.3, spec.round ? 3 : 0],
        ]),
        ...holes
      ),
      x0,
      x1,
      spec.round ? 1.6 : 0.8,
      spec.round ? 2 : 1
    );
    const cutters = spec.ports.map(([a, c, w]) => box(a, c, 2, 20, -w, w));
    if (spec.side) {
      const [a, c] = spec.side;
      cutters.push(...bothSides(box(a, c, -5, 1.6, 5, 20)));
    }
    body = cut(body, merge(cutters));
    k.add("black", body);
    if (spec.core) k.add(spec.core, tubeX(7.9, 5.4, x0 + 3, x1 - 2, 0, 0, 28));
    if (spec.pads) {
      for (const z of [12.6, -14.2])
        k.add("black", rbox(x0 + 6, x1 - 4, b + 3, -13, z, z + 1.6, 0.6));
    }
    // set screws that clamp it to the barrel
    k.add(
      "steel",
      cylY(1.6, b - 0.7, b + 0.9, x0 + 9.1, 0, 8),
      cylY(1.6, b - 0.7, b + 0.9, x1 - 8, 0, 8)
    );
  } else if (style === "ramjet") {
    // micro compensator the size of the barrel, two ports on top
    const x0 = PISTOL.THREAD_X0 + 0.4;
    const x1 = PISTOL_MUZZLE_END.ramjet;
    let body = latheX(
      [
        [x0, 5],
        [x0, 9],
        [x1 - 1.2, 9],
        [x1, 7.8],
        [x1, 5.2],
        [x0, 5],
      ],
      0,
      0,
      36
    );
    body = cut(
      body,
      merge([box(x0 + 6, x0 + 9.5, 2, 12, -3.4, 3.4), box(x0 + 12, x0 + 15.5, 2, 12, -3.4, 3.4)])
    );
    k.add("black", body);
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
