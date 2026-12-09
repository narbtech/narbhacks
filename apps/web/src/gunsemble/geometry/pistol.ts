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
  loft,
  type MatKey,
  merge,
  mirrorZ,
  type PartGeo,
  type Pt,
  poly,
  rbox,
  ring,
  rotX,
  rotY,
  rotZ,
  slot,
  THREE,
  tr,
  tubeX,
  type Vec3,
  withHoles,
} from "./kit";
import { realAfter, realOr } from "./real/core";
import { fitGripBottom, fitMagazine, realFrame } from "./real/pistol";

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
export const SIN = Math.sin(RAKE);
export const COS = Math.cos(RAKE);
/** Top of the front strap, where the trigger guard meets the grip. */
export const G0: Pt = [66, -38];
/** Unit vector pointing down the grip (the way a magazine drops out). */
export const GRIP_AXIS: Pt = [-SIN, -COS];

/** Point `s` mm down the grip axis from G0 and `d` mm back from the front strap. */
export function gripPt(s: number, d: number): Pt {
  return [G0[0] - SIN * s - COS * d, G0[1] - COS * s + SIN * d];
}
/** Distance down the grip at which the line `d` back from the front strap crosses height y. */
const gripS = (y: number, d: number) => (G0[1] + SIN * d - y) / COS;

/**
 * Slide cross-section, drawn as [z, y]: flat flanks, a broad chamfer to the
 * top, and small radii on every long edge so the light catches them.
 */
const slideSection = (bottom = PISTOL.SLIDE_BOTTOM): Pt[] => {
  // small flats instead of round fillets: they catch the light just the same
  // and keep every boolean on the slide cheap
  const half: Pt[] = [
    [12.25, bottom],
    [12.75, bottom + 0.5],
    [12.75, 7.7],
    [12.33, 8.73],
    [11.02, 10.07],
    [10.0, 10.5],
  ];
  return [...half.map(([z, y]): Pt => [-z, y]).reverse(), ...half];
};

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
    // ejection port, with its long top and lower edges chamfered in the same cutter
    extrudeZY(
      poly([
        [-4.3, 20],
        [-4.3, 11.2],
        [-2.5, 9.4],
        [-2.5, -1.5],
        [11.85, -1.5],
        [13.7, -3.35],
        [20, -3.35],
        [20, 20],
      ]),
      73,
      105
    ),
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
  // cocking serration: a flat-bottomed groove with chamfered edges, as
  // the factory slides are cut
  const serration = (x: number) =>
    rotZ(
      extrudeXZ(
        poly([
          [x + 0.85, 11.6],
          [x + 2.45, 11.6],
          [x + 2.95, 13.6],
          [x + 0.35, 13.6],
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
    const g = cylY(80, -16, 12, cx, PISTOL.HALF_W + 77.8, 96);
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
        both(rotZ(box(x, x + 4.6, -9, 6.6, 8.4, 14), lean, [x + 2.3, -1.2, 0]));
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
            both(
              rotZ(box(x - 1.7, x + 1.7, y - 1.7, y + 1.7, 12, 14), 45, [
                x,
                y,
                0,
              ])
            );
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
  if (style !== "hypercomp") {
    // top front edge of the nose broken at a shallow angle; kept inside the
    // side tapers so the two cutters never overlap
    cutters.push(
      extrudeXY(
        poly([
          [L - 5, 10.8],
          [L + 1, 10.8],
          [L + 1, 7.9],
        ]),
        -9.4,
        9.4
      )
    );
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
      k.add(
        "white",
        latheX(
          [
            [x - 0.9, 0],
            [x - 0.9, 0.9],
            [x - 0.3, 1.7],
            [x + 0.2, 1.75],
            [x + 0.2, 0],
          ],
          y,
          z,
          18
        )
      );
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
          [-12.75, 8.05, 0],
          [12.75, 8.05, 0],
          [12.75, 8.3, 0.2],
          [10.6, 10.5, 1.2],
          [-10.6, 10.5, 1.2],
          [-12.75, 8.3, 0.2],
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
      // recessed crown protects the rifling at the muzzle
      [T1, 5.3],
      [T1 - 0.9, 4.55]
    );
  } else {
    pts.push(
      [174.5 + dL, 7.2],
      [175.3 + dL, 6.4],
      [175.3 + dL, 5.6],
      [174.3 + dL, 4.55]
    );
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
      merge([
        box(x0 + 6, x0 + 9.5, 2, 12, -3.4, 3.4),
        box(x0 + 12, x0 + 15.5, 2, 12, -3.4, 3.4),
      ])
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

/** Bottom of the compact grip, measured down the grip axis. */
export const GRIP_END = 78;

/**
 * Squeeze a grip-region solid in Z: full width at mid-palm, narrower towards
 * the front strap and backstrap, blending out above the top of the grip so
 * the frame's upper body is untouched.
 */
function palmSwell(geo: THREE.BufferGeometry) {
  const pos = geo.getAttribute("position");
  for (let i = 0; i < pos.count; i++) {
    const dx = pos.getX(i) - G0[0];
    const dy = pos.getY(i) - G0[1];
    const sv = -(SIN * dx + COS * dy);
    const d = -COS * dx + SIN * dy;
    const w = Math.min(1, Math.max(0, (sv + 4) / 14));
    const t = Math.min(1, Math.abs(d - 27) / 27);
    const f = 1 - 0.14 * t * t * w;
    pos.setZ(i, pos.getZ(i) * f);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
}

const swollen = (g: THREE.BufferGeometry) => {
  palmSwell(g);
  return g;
};

export interface FrameOpts {
  /** Bottom of the grip down the grip axis: 58 subcompact, 78 compact, 94 full. */
  end?: number;
  /** Dust cover follows the slide's barrel class. */
  dL?: number;
  /** Accessory rail: full Glock-length, a single slot, or none. */
  rail?: "full" | "short" | "none";
  /** Finger-groove front strap of the older generations. */
  fingers?: boolean;
  /** Competition frame: flared integral magwell and a longer beavertail. */
  comp?: boolean;
  /** Single-stack slimline: its own narrower, flatter-sided sections. */
  slim?: boolean;
}

/** Accessory rail extent under the dust cover for a frame. */
export function railSpan(
  dL: number,
  rail: "full" | "short" | "none"
): [number, number] | null {
  if (rail === "none") return null;
  const x1 = PISTOL.RAIL_X1 + dL;
  return [rail === "short" ? x1 - 14 : PISTOL.RAIL_X0, x1];
}

/** Top of the frame: half a millimetre under the slide, so a shadow line runs between them. */
export const FRAME_TOP = PISTOL.SLIDE_BOTTOM - 0.5;
/** Magazine release centre, in grip coordinates (down the axis, back from the front strap). */
export const CATCH_S = 7.35;
export const CATCH_D = 6.2;
const CATCH_R = 9;
const CATCH_DIP = 1.5;

/**
 * The grip as a family of cross-sections down the grip axis. Each section is
 * a flat-sided oval in (d, z): `d` runs back from the front strap, `z` across.
 * The oval is narrowed towards the front strap (a tight front radius) and a
 * little towards the backstrap, swells in the palm, flares at the base.
 */
export interface GripSpec {
  E: number;
  slim: boolean;
  fingers: boolean;
  comp: boolean;
}

const smooth = (t: number) => {
  const c = Math.min(1, Math.max(0, t));
  return c * c * (3 - 2 * c);
};

export function gripFront(g: GripSpec, s: number) {
  // high undercut behind the guard for the middle finger
  let d = s > 1 && s < 14 ? 1.7 * Math.sin((Math.PI * (s - 1)) / 13) : 0;
  if (g.fingers) {
    for (const h of [25, 46, 67]) {
      if (h > g.E - 10) break;
      d -= 3.4 * Math.exp(-(((s - h) / 4.2) ** 2));
    }
  }
  if (g.comp && s > g.E) d -= 6.5 * smooth((s - g.E) / 6);
  else if (s > g.E - 6) d -= 0.6 * smooth((s - g.E + 6) / 6);
  return d;
}

export function gripBack(g: GripSpec, s: number) {
  let d = 49.5;
  if (s > 18) d += 1.5 * Math.sin(Math.PI * Math.min(1, (s - 18) / (g.E - 10)));
  if (g.comp && s > g.E) d += 6.5 * smooth((s - g.E) / 6);
  else if (s > g.E - 6) d += 0.6 * smooth((s - g.E + 6) / 6);
  // never let the backstrap rise above the frame top
  const dmax = (FRAME_TOP - 1.5 - G0[1] + COS * s) / SIN;
  return Math.min(d, dmax);
}

export function gripHalf(g: GripSpec, s: number) {
  let z = 14.2 + 0.9 * Math.sin(Math.PI * smooth((s - 6) / (g.E - 6)));
  if (g.comp && s > g.E) z += 3.4 * smooth((s - g.E) / 6);
  else if (s > g.E - 6) z += 0.5 * smooth((s - g.E + 6) / 6);
  return g.slim ? z * 0.84 : z;
}

const GRIP_POW = (g: GripSpec) => (g.slim ? 4.4 : 3.8);

/** Width factor across the section: tight at the front strap, full mid-palm, eased at the back. */
export function gripTaper(g: GripSpec, t: number) {
  const f = g.slim ? 0.92 : 0.88;
  return t < 0.45
    ? f + (1 - f) * Math.sin((t / 0.45) * (Math.PI / 2))
    : 0.9 + 0.1 * Math.cos(((t - 0.45) / 0.55) * (Math.PI / 2));
}

/** Point of a grip section at angle `th` (0 = backstrap, pi/2 = right side), as [d, z]. */
function gripUV(g: GripSpec, s: number, th: number): Pt {
  const df = gripFront(g, s);
  const db = gripBack(g, s);
  const dc = (df + db) / 2;
  const dh = (db - df) / 2;
  const e = 2 / GRIP_POW(g);
  const c = Math.cos(th);
  const sn = Math.sin(th);
  const u = dc + dh * Math.sign(c) * Math.abs(c) ** e;
  let v = gripHalf(g, s) * Math.sign(sn) * Math.abs(sn) ** e;
  v *= gripTaper(g, (u - df) / (db - df));
  if (v < 0) {
    // the magazine release sits in a shallow scallop on the left
    const r = Math.hypot(s - CATCH_S, u - CATCH_D);
    if (r < CATCH_R)
      v += CATCH_DIP * (0.5 + 0.5 * Math.cos((Math.PI * r) / CATCH_R));
  }
  return [u, v];
}

const gripXYZ = (s: number, [u, v]: Pt): Vec3 => {
  const [x, y] = gripPt(s, u);
  return [x, y, v];
};

/** Down-axis stations from inside the frame to the bottom of the grip (or the flare). */
function gripStations(g: GripSpec): number[] {
  const out: number[] = [];
  const bottom = g.comp ? g.E + 6 : g.E;
  for (let s = -9; s < bottom - 1.6; s += 3) out.push(s);
  out.push(bottom - 1.2);
  return out;
}

const GRIP_N = 40;

function gripSolid(g: GripSpec): THREE.BufferGeometry {
  const rings: Vec3[][] = [];
  for (const s of gripStations(g)) {
    const r: Vec3[] = [];
    for (let i = 0; i < GRIP_N; i++)
      r.push(gripXYZ(s, gripUV(g, s, (i / GRIP_N) * Math.PI * 2)));
    rings.push(r);
  }
  // a small chamfer round the bottom edge
  const bottom = g.comp ? g.E + 6 : g.E;
  const last: Vec3[] = [];
  for (let i = 0; i < GRIP_N; i++) {
    const [u, v] = gripUV(g, bottom - 1.2, (i / GRIP_N) * Math.PI * 2);
    const dc = (gripFront(g, bottom) + gripBack(g, bottom)) / 2;
    last.push(gripXYZ(bottom, [dc + (u - dc) * 0.95, v * 0.93]));
  }
  rings.push(last);
  return loft(rings);
}

/**
 * Stippled pad lying on the grip surface between angles th0..th1 and down-axis
 * s0..s1: proud in the middle, feathered to the surface at its border.
 */
function gripPad(
  g: GripSpec,
  s0: number,
  s1: number,
  th0: number,
  th1: number
): THREE.BufferGeometry {
  const K = 9;
  const rings: Vec3[][] = [];
  const n = Math.max(3, Math.round((s1 - s0) / 3));
  for (let k = 0; k <= n; k++) {
    const s = s0 + ((s1 - s0) * k) / n;
    const edgeS = Math.min(k, n - k);
    // round the pad's corners by pulling the end stations in
    const inset = edgeS === 0 ? 0.22 : edgeS === 1 ? 0.06 : 0;
    const a = th0 + (th1 - th0) * inset;
    const b = th1 - (th1 - th0) * inset;
    const outer: Vec3[] = [];
    const inner: Vec3[] = [];
    for (let i = 0; i < K; i++) {
      const th = a + ((b - a) * i) / (K - 1);
      const p = gripUV(g, s, th);
      const q = gripUV(g, s, th + 0.01);
      let nu = q[1] - p[1];
      let nv = -(q[0] - p[0]);
      const len = Math.hypot(nu, nv) || 1;
      nu /= len;
      nv /= len;
      const dc = (gripFront(g, s) + gripBack(g, s)) / 2;
      if (nu * (p[0] - dc) + nv * p[1] < 0) {
        nu = -nu;
        nv = -nv;
      }
      const edge = Math.min(i, K - 1 - i, edgeS);
      const off = edge === 0 ? 0.06 : edge === 1 ? 0.26 : 0.36;
      outer.push(gripXYZ(s, [p[0] + nu * off, p[1] + nv * off]));
      inner.push(gripXYZ(s, [p[0] - nu * 0.5, p[1] - nv * 0.5]));
    }
    rings.push([...outer, ...inner.reverse()]);
  }
  return loft(rings);
}

/** How far the left grip surface sits from the bore plane at the magazine release. */
export function catchFace(slim: boolean): number {
  const g: GripSpec = { E: GRIP_END, slim, fingers: false, comp: false };
  // find the left-side section point at the release's depth
  let lo = Math.PI;
  let hi = 1.5 * Math.PI;
  for (let i = 0; i < 30; i++) {
    const mid = (lo + hi) / 2;
    if (gripUV(g, CATCH_S, mid)[0] < CATCH_D) lo = mid;
    else hi = mid;
  }
  return -gripUV(g, CATCH_S, lo)[1];
}

/** Rounded-rectangle ring across the bore axis at x. */
const xRing = (
  x: number,
  top: number,
  bot: number,
  half: number,
  n: number,
  p: number
) => ring((top + bot) / 2, 0, (top - bot) / 2, half, (u, v) => [x, u, v], n, p);

/** Loop of the trigger guard: a rounded section swept round its centre line. */
function triggerGuard(w: number): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(
    (
      [
        [107.6, -26],
        [107.9, -40],
        [107.6, -50.5],
        [105.6, -56.6],
        [100.5, -58.6],
        [88, -58.8],
        [76, -58.6],
        [68, -57.4],
        [62.8, -53.6],
        [60.6, -48.5],
        [60.2, -44],
      ] as Pt[]
    ).map(([x, y]) => new THREE.Vector3(x, y, 0)),
    false,
    "centripetal"
  );
  const N = 44;
  const rings: Vec3[][] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const p = curve.getPoint(t);
    const tg = curve.getTangent(t);
    const nx = -tg.y;
    const ny = tg.x;
    // a touch thicker at the bottom, where the hand bears on it
    const th = 2.7 + 0.5 * Math.sin(Math.PI * t);
    rings.push(
      ring(0, 0, th, w, (u, v) => [p.x + nx * u, p.y + ny * u, v], 18, 3.4)
    );
  }
  return loft(rings);
}

/** Accessory rail under the dust cover: a neck, a lip, and chamfered cross teeth. */
export function railGeo(x0: number, x1: number, phase: number) {
  const geos: THREE.BufferGeometry[] = [
    extrudeZY(
      poly([
        [-6.4, -22],
        [6.4, -22],
        [6.4, -27.4],
        [-6.4, -27.4],
      ]),
      x0,
      x1,
      0.4
    ),
    extrudeZY(
      poly([
        [-7.8, -27.1],
        [7.8, -27.1],
        [10.5, -28.6],
        [-10.5, -28.6],
      ]),
      x0,
      x1,
      0.4
    ),
  ];
  const tooth = poly([
    [-10.5, -28.5],
    [10.5, -28.5],
    [10.6, -29.6],
    [9.2, -31],
    [-9.2, -31],
    [-10.6, -29.6],
  ]);
  const slot = 5.2;
  const first = Math.floor((x0 - phase) / 10) - 1;
  for (let k = first; ; k++) {
    const c = phase + k * 10;
    if (c + slot / 2 >= x1) break;
    const a = Math.max(c + slot / 2, x0);
    const b = Math.min(c + 10 - slot / 2, x1);
    if (b - a > 1.2) geos.push(extrudeZY(tooth, a, b, 0.45, 1));
  }
  return geos;
}

export function frame(o: FrameOpts = {}): PartGeo {
  const real = realOr("pistol frame", () => realFrame(o));
  if (real) return real;
  const E = o.end ?? GRIP_END;
  const dL = o.dL ?? 0;
  const rail = o.rail ?? "full";
  const slim = o.slim ?? false;
  const g: GripSpec = {
    E,
    slim,
    fingers: o.fingers ?? false,
    comp: o.comp ?? false,
  };
  const W = slim ? 13.25 * SLIM : 13.25;
  const k = new Kit();

  // receiver body and dust cover, with radiused lower corners and a rounded nose
  const F = 168 + dL;
  const T = FRAME_TOP;
  const body: [number, number, number, number][] = [
    [5, T - 0.6, -21, W - 1.3],
    [6.5, T, -22.6, W],
    [12, T, -30.5, W],
    [113, T, -30.5, W],
    [118.5, T, -22.6, W],
    [F - 2.2, T, -22.6, W],
    [F - 0.6, T - 0.3, -22.2, W - 0.5],
    [F, T - 0.8, -21.6, W - 1.4],
  ];
  k.add("frame", loft(body.map(([x, t, b, h]) => xRing(x, t, b, h, 36, 5))));

  // beavertail: the backstrap carried up and back over the web of the hand
  const tail = g.comp ? 7 : 0;
  const tang: [number, number, number, number][] = [
    [20, T - 0.4, -31.5, W * 0.97],
    [12, T - 0.4, -28.6, W * 0.97],
    [4, T - 0.5, -25, W * 0.96],
    [-3 - tail * 0.5, T - 0.6, -23.2, W * 0.94],
    [-8 - tail, T - 0.7, -22.4, W * 0.9],
    [-11.4 - tail, T - 0.9, -21.4, W * 0.84],
    [-13.4 - tail, T - 1.3, -20.2, W * 0.72],
    [-14.3 - tail, T - 2.0, -19.0, W * 0.5],
  ];
  k.add("frame", loft(tang.map(([x, t, b, h]) => xRing(x, t, b, h, 32, 3.4))));

  // the grip, its stipple pads, and the dark mouth of the magazine well
  k.add("frame", gripSolid(g));
  const bottom = g.comp ? E + 6 : E;
  const pads = [
    gripPad(g, 9, E - 8, Math.PI / 2 - 0.62, Math.PI / 2 + 0.5),
    gripPad(g, 9, E - 8, -Math.PI / 2 - 0.5, -Math.PI / 2 + 0.62),
    gripPad(g, 22, E - 5, -0.42, 0.42),
  ];
  if (!g.fingers)
    pads.push(gripPad(g, 15, E - 5, Math.PI - 0.5, Math.PI + 0.5));
  k.add("frame", pads);
  const wellHalf = slim ? 8.4 : 11.4;
  k.add(
    "rubber",
    loft(
      [bottom + 0.02, bottom + 0.3].map((s) =>
        ring(25, 0, 16.4, wellHalf, (u, v) => gripXYZ(s, [u, v]), 20, 4)
      )
    )
  );

  k.add("frame", triggerGuard(slim ? 6.4 : 7.4));

  // index pads for the support-hand thumb
  k.add(
    "frame",
    bothSides(rbox(121, 143, -21.4, -16.8, W - 0.35, W + 0.55, 0.5))
  );

  const span = railSpan(dL, rail);
  if (span) k.add("frame", railGeo(span[0], span[1], rail === "short" ? 2 : 5));
  return k.build();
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

/** Shoe shape: Glock-style flat or curved, flat with a hooked toe, or a straight competition shoe. */
export type TriggerShape = "flat" | "curved" | "hook" | "straight";

const TRIGGER_BLADE: Record<TriggerShape, Pt[]> = {
  flat: [
    [86.4, -29],
    [84.9, -50.4],
    [86.6, -52.4],
    [81.2, -52],
    [80.6, -44],
    [81.4, -29],
  ],
  // the shoe sweeps back to a rearward tip, so the face is hollow for the finger
  curved: [
    [87.0, -29],
    [87.6, -38],
    [86.8, -46],
    [84.2, -52.2],
    [80.4, -53.6],
    [79.8, -52.2],
    [82.0, -46.5],
    [82.8, -38],
    [82.2, -29],
  ],
  hook: [
    [86.4, -29],
    [85.2, -48.6],
    [85.6, -52.6],
    [79.2, -54.4],
    [78.6, -52.6],
    [80.6, -49.6],
    [80.6, -44],
    [81.4, -29],
  ],
  straight: [
    [86.8, -29],
    [86.4, -52.6],
    [80.2, -52.6],
    [80.2, -29.4],
  ],
};

export function trigger(
  shape: TriggerShape,
  tab: MatKey,
  shoe: MatKey = shape === "curved" ? "polymer" : "steel"
): PartGeo {
  const curved = shape === "curved";
  const blade = TRIGGER_BLADE[shape];
  // the safety blade stands proud of the finger face, in the middle of the shoe
  const safety: Pt[] = curved
    ? [
        [83.4, -33],
        [84.2, -38],
        [83.4, -46.5],
        [81.2, -50.5],
        [79.0, -50.5],
        [80.8, -46.5],
        [81.6, -38],
        [81.6, -33],
      ]
    : shape === "straight"
      ? [
          [81.6, -32.5],
          [81.6, -49.5],
          [79.0, -49.5],
          [79.0, -32.5],
        ]
      : [
          [82.4, -33],
          [81.8, -49.5],
          [79.6, -49.5],
          [79.4, -44],
          [80.0, -33],
        ];
  const w = shape === "straight" ? 4.3 : 3.7;
  return new Kit()
    .add(shoe, extrudeXY(poly(blade, curved ? 1.6 : 0.8), -w, w, 1.1, 2))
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

/** Factory lever, the factory extended lever, or a large aftermarket paddle. */
export type ControlSize = "std" | "ext" | "large";

/** Thumb pad of the slide stop or magazine catch: [x0, x1, y0, y1, outer z]. */
const STOP_PAD: Record<ControlSize, [number, number, number, number, number]> =
  {
    std: [58, 68, -19.2, -15.1, -15.7],
    ext: [57, 69.5, -19.9, -15.1, -17.1],
    large: [56, 71.5, -20.6, -15.1, -17.8],
  };

export function slideStop(size: ControlSize = "std"): PartGeo {
  const [x0, x1, y0, y1, zo] = STOP_PAD[size];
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
    rbox(x0, x1, y0, y1, zo, -13.3, 0.7),
    cylZ(1.9, -13.4, 6, 104, -18.6, 10)
  );
  for (let x = x0 + 1.4; x < x1 - 2.6; x += 2.1)
    k.add("steel", box(x, x + 0.9, y0 + 0.6, y1 - 0.5, zo - 0.4, zo + 0.2));
  // raised ledge at the front of the pad for the thumb to push down on
  k.add("steel", rbox(x1 - 2.2, x1, y0 - 0.4, y1, zo - 0.9, -13.3, 0.5));
  return k.build();
}

export function slideLock(): PartGeo {
  const k = new Kit().add(
    "steel",
    box(108.6, 114.4, -21.6, -18.8, -14.5, 14.5)
  );
  for (const z of [13.3, -14.9]) {
    k.add("steel", rbox(107.8, 115.2, -22.2, -18.2, z, z + 1.6, 0.5));
    // ribs that the fingertips pull down on
    const zo = z > 0 ? z + 1.6 : z;
    for (let i = 0; i < 3; i++) {
      const x = 108.9 + i * 2.2;
      k.add("steel", rbox(x, x + 0.9, -21.7, -18.7, zo - 0.3, zo + 0.3, 0.2));
    }
  }
  return k.build();
}

/** Footprint of the magazine release button and how far it stands proud of its scallop. */
const CATCH_PAD: Record<ControlSize, [number, number, number, number, number]> =
  {
    std: [53.6, 62, -46.4, -39.2, 0.7],
    ext: [53.4, 62.2, -46.7, -38.9, 2.0],
    large: [52.6, 63, -47.4, -38.2, 2.7],
  };

/**
 * Magazine release. `face` is how far the grip surface sits from the bore
 * plane at the button (`catchFace`), so the button seats in its scallop on
 * every frame width.
 */
export function magCatch(size: ControlSize = "std", face = 14.6): PartGeo {
  const [x0, x1, y0, y1, proud] = CATCH_PAD[size];
  const mat: MatKey = size === "large" ? "steel" : "polymer";
  const zo = -(face - 1.5 + proud);
  const k = new Kit().add(
    mat,
    // button head with a domed edge, and the cross bar through the frame
    extrudeXY(
      poly(
        [
          [x0, y0 + 1.2],
          [x0 + 1.4, y0],
          [x1 - 1.4, y0],
          [x1, y0 + 1.2],
          [x1, y1 - 1.2],
          [x1 - 1.4, y1],
          [x0 + 1.4, y1],
          [x0, y1 - 1.2],
        ],
        0.8
      ),
      zo,
      -(face - 3.5),
      0.7,
      2
    ),
    box(54.4, 61.2, -45.4, -40.2, -(face - 3.2), face - 3)
  );
  // checkered thumb face
  const cols = 4;
  const rows = 3;
  const cw = (x1 - x0 - 2.4) / cols;
  const rh = (y1 - y0 - 2.2) / rows;
  for (let i = 0; i < cols; i++)
    for (let j = 0; j < rows; j++) {
      const x = x0 + 1.2 + i * cw;
      const y = y0 + 1.1 + j * rh;
      k.add(
        mat,
        box(x + 0.2, x + cw - 0.2, y + 0.2, y + rh - 0.2, zo - 0.35, zo + 0.1)
      );
    }
  return k.build();
}

export function framePins(): PartGeo {
  // pin ends sit a hair proud of the frame, each in a dark relief ring
  const k = new Kit();
  for (const [x, y, z] of [
    [88, -23, 13.3],
    [97, -19.6, 13.3],
    [14, -27.5, 13.0],
  ] as const) {
    k.add("steel", cylZ(1.9, -z - 0.05, z + 0.05, x, y, 14));
    k.add("black", ...bothSides(cylZ(2.6, z - 0.25, z - 0.02, x, y, 16)));
  }
  return k.build();
}

/* magazines ---------------------------------------------------------- */

export type MagStyle = "glock" | "magpul" | "slim";

export interface MagOpts {
  /** Where the body ends, down the grip axis (78 is flush in the compact grip). */
  end: number;
  /** Bottom of the grip it sits in. */
  grip?: number;
  style?: MagStyle;
  /** Floor plate: factory, the deeper pad that seats through a magwell, or none under a base pad extension. */
  plate?: "std" | "ext" | "none";
}

export function magazine(o: MagOpts): PartGeo {
  const end = o.end;
  const E = o.grip ?? GRIP_END;
  const style = o.style ?? "glock";
  const slim = style === "slim";
  const w = slim ? SLIM : 1;
  const TOP_Y = -18.5;
  const D0 = 9.4;
  const D1 = 40.6;
  const k = new Kit();
  const half = slim ? 7.2 : 10.7;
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
      -half,
      half,
      1.6,
      2
    )
  );
  if (style !== "magpul") {
    // witness holes up the spine
    // dark round holes in the back face, read from behind the grip
    for (let s = 20; s < Math.min(end, E - 2) - 8; s += 9) {
      const [x, y] = gripPt(s, D1 + 0.02);
      k.add("black", tr(rotZ(cylX(1.15, -0.2, 0.2, 0, 0, 14), 160), x, y, 0));
    }
  }
  // feed lips folded in over the top round, rear two-thirds of the mouth
  {
    const xr = gripPt(gripS(TOP_Y, D1), D1)[0];
    const xf = gripPt(gripS(TOP_Y, D0), D0)[0];
    const xl = xf - (xf - xr) * 0.35;
    const lip = rbox(
      xr + 0.4,
      xl,
      TOP_Y - 0.6,
      TOP_Y + 1.5,
      half - 2.6,
      half,
      0.5
    );
    k.add("polymer", lip, mirrorZ(lip));
  }
  if (end > E && style !== "magpul") {
    // sleeve that carries the grip's lines down a longer magazine
    const sleeveEnd = end - E <= 20 ? end - 0.6 : E + 16;
    k.add(
      "frame",
      swollen(
        extrudeXY(
          poly(
            [
              gripPt(E + 0.6, 0.6),
              gripPt(sleeveEnd, 0.6),
              gripPt(sleeveEnd, 49),
              gripPt(E + 0.6, 49),
            ],
            3
          ),
          -14.6 * w,
          14.6 * w,
          4.5,
          3
        )
      )
    );
  }
  const plate = o.plate ?? "std";
  if (plate !== "none" && style === "magpul") {
    // Magpul floor plate: a flared toe at the front to pull on
    const e2 = end + (plate === "ext" ? 11.5 : 7.5);
    k.add(
      "polymer",
      extrudeXY(
        poly(
          [
            gripPt(end + 0.5, 4.5),
            gripPt(e2 - 3, 0.5),
            [...gripPt(e2, -1.6), 1] as [number, number, number],
            gripPt(e2, 47.5),
            gripPt(end + 0.5, 46),
          ],
          2
        ),
        -13.4,
        13.4,
        2,
        2
      )
    );
    for (const z of [-13.9, 12.9]) {
      const [x, y] = gripPt((end + e2) / 2, 22);
      k.add("polymer", rbox(x - 9, x + 9, y - 1.2, y + 1.2, z, z + 1, 0.4));
    }
  } else if (plate !== "none") {
    const plateEnd = end + (plate === "ext" ? 11.5 : 6.5);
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
        -13.2 * w,
        13.2 * w,
        2,
        2
      )
    );
  }
  // the top round, held under the feed lips
  const x0 = gripPt(gripS(TOP_Y, D1), D1)[0] + 2.2;
  const rz = slim ? 0 : 2.4;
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
      rz,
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
      rz,
      18
    )
  );
  // sits on the realistic frame's level grip bottom
  return realAfter("pistol magazine", k.build(), (r) => fitMagazine(r, o));
}

export type BasePadStyle =
  | "taran"
  | "warne5"
  | "warne3"
  | "springer"
  | "tyrant"
  | "hogue";

interface PadSpec {
  len: number;
  mat: MatKey;
  /** Front of the pad kicks forward into a toe. */
  toe?: boolean;
  /** Bottom slopes up towards the front. */
  slant?: boolean;
  ribs?: boolean;
  pocket?: boolean;
  bump?: boolean;
}

/** Length below the magazine body, in mm down the grip axis. */
export const BASE_PADS: Record<BasePadStyle, PadSpec> = {
  taran: { len: 15, mat: "black", toe: true },
  warne5: { len: 25, mat: "black", ribs: true },
  warne3: { len: 15, mat: "black", ribs: true },
  springer: { len: 16, mat: "black", slant: true },
  tyrant: { len: 22, mat: "redAnodized", pocket: true },
  hogue: { len: 11, mat: "rubber", bump: true },
};

/** Extended base pad that replaces a magazine's floor plate, drawn in gun space. */
export function basePad(end: number, style: BasePadStyle): PartGeo {
  const sp = BASE_PADS[style];
  const e1 = end + 0.5;
  const e2 = end + sp.len;
  const outline: (Pt | [number, number, number])[] = [
    gripPt(e1, 0.8),
    sp.slant ? gripPt(e2 - 5, 0.8) : gripPt(e2, sp.toe ? -2.6 : 0.8),
    [...gripPt(e2, 48.5), 5] as [number, number, number],
    gripPt(e1, 48.5),
  ];
  let body = swollen(extrudeXY(poly(outline, 3), -14.2, 14.2, 3.5, 3));
  if (sp.pocket) {
    const pocket = extrudeXY(
      poly(
        [
          gripPt(e1 + 5, 12),
          gripPt(e2 - 5, 12),
          gripPt(e2 - 5, 37),
          gripPt(e1 + 5, 37),
        ],
        2.5
      ),
      12.8,
      16
    );
    body = cut(body, merge([pocket, mirrorZ(pocket)]));
  }
  const k = new Kit().add(sp.mat, body);
  if (sp.ribs) {
    for (let sv = e1 + 4; sv < e2 - 3; sv += 4.5) {
      const rib = extrudeXY(
        poly([
          gripPt(sv, 6),
          gripPt(sv + 1.4, 6),
          gripPt(sv + 1.4, 42),
          gripPt(sv, 42),
        ]),
        13.9,
        14.6,
        0.2
      );
      k.add(sp.mat, rib, mirrorZ(rib));
    }
  }
  if (sp.bump) {
    const [x, y] = gripPt(e1 + 5, 0.4);
    k.add(sp.mat, extrudeXY(circle(x, y, 3.8), -11, 11, 2.5, 3));
  }
  return realAfter("pistol base pad", k.build(), fitGripBottom);
}

export type MagwellStyle =
  | "pro"
  | "pro5"
  | "duty"
  | "edc"
  | "strike5"
  | "strike3"
  | "slr"
  | "taran";

interface WellSpec {
  /** Top and bottom of the funnel relative to the grip end, down the grip axis. */
  a: number;
  b: number;
  /** How far the mouth flares ahead of the front strap and behind the backstrap. */
  front: number;
  back: number;
  /** Half width at the mouth. */
  z: number;
  mat: MatKey;
  /** Plate that runs up the backstrap (one-piece Gen 5 style). */
  strap?: boolean;
  /** Plug that fills the hollow backstrap cavity. */
  plug?: boolean;
  ribs?: boolean;
  pocket?: boolean;
}

const WELLS: Record<MagwellStyle, WellSpec> = {
  pro: { a: -9, b: 9, front: 7.5, back: 57, z: 18, mat: "black" },
  pro5: { a: -9, b: 7, front: 6, back: 56, z: 17.6, mat: "black", strap: true },
  duty: {
    a: -7,
    b: 6,
    front: 4.5,
    back: 54.5,
    z: 16.9,
    mat: "black",
    plug: true,
  },
  edc: { a: -6, b: 5, front: 3.5, back: 53.5, z: 16.5, mat: "black" },
  strike5: {
    a: -8,
    b: 8,
    front: 5.5,
    back: 55.5,
    z: 17.2,
    mat: "black",
    ribs: true,
  },
  strike3: { a: -8, b: 8, front: 6.5, back: 55, z: 17.2, mat: "black" },
  slr: { a: -10, b: 11, front: 9, back: 59, z: 19, mat: "black", pocket: true },
  taran: { a: -6, b: 4, front: 3, back: 52.5, z: 16.2, mat: "aluminum" },
};

/** Bottom of a magwell's funnel below the grip end. */
export const magwellDepth = (style: MagwellStyle) => WELLS[style].b;

/** Flared funnel that bolts to the bottom of the grip. */
export function magwell(style: MagwellStyle = "pro", E = GRIP_END): PartGeo {
  const sp = WELLS[style];
  const s0 = E + sp.a;
  const s1 = E + sp.b;
  let body = extrudeXY(
    poly(
      [
        [...gripPt(s0, -2), 2] as [number, number, number],
        [...gripPt(s1, -sp.front), 4] as [number, number, number],
        [...gripPt(s1, sp.back), 4] as [number, number, number],
        [...gripPt(s0, 51.6), 2] as [number, number, number],
      ],
      3
    ),
    -sp.z,
    sp.z,
    4,
    2
  );
  const cutters = [wellPrism(12.4, E - 22, E + 22, 6.4, 43.6)];
  if (sp.pocket) {
    const pocket = extrudeXY(
      poly(
        [
          gripPt(s0 + 5, 10),
          gripPt(s1 - 4, 8),
          gripPt(s1 - 4, 40),
          gripPt(s0 + 5, 40),
        ],
        2
      ),
      sp.z - 1.2,
      sp.z + 2
    );
    cutters.push(pocket, mirrorZ(pocket));
  }
  body = cut(body, merge(cutters));
  const [sx, sy] = gripPt(E, 53.4);
  const k = new Kit()
    .add(sp.mat, body)
    .add("steel", cylZ(2, -3, 3, sx, sy, 10));
  if (sp.strap) {
    k.add(
      sp.mat,
      extrudeXY(
        poly(
          [
            gripPt(E - 34, 50.6),
            gripPt(s0 + 1, 50.6),
            gripPt(s0 + 1, 53.2),
            gripPt(E - 34, 52.4),
          ],
          0.8
        ),
        -9.5,
        9.5,
        0.8,
        2
      )
    );
  }
  if (sp.plug) {
    k.add(
      sp.mat,
      extrudeXY(
        poly(
          [
            gripPt(E - 8, 42.4),
            gripPt(E + 1, 42.4),
            gripPt(E + 1, 47.6),
            gripPt(E - 8, 47.6),
          ],
          0.6
        ),
        -8,
        8
      )
    );
  }
  if (sp.ribs) {
    for (let i = 0; i < 3; i++) {
      const sv = s0 + 4 + i * 3.6;
      const rib = extrudeXY(
        poly([
          gripPt(sv, 9),
          gripPt(sv + 1.4, 9),
          gripPt(sv + 1.4, 41),
          gripPt(sv, 41),
        ]),
        sp.z - 0.4,
        sp.z + 0.7,
        0.3
      );
      k.add(sp.mat, rib, mirrorZ(rib));
    }
  }
  return realAfter("pistol magwell", k.build(), fitGripBottom);
}
