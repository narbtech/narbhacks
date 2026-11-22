/**
 * Pistol accessories: slide-mounted red dots and frame-rail weapon lights.
 *
 * Red dots sit on the milled optic deck: y = 0 is the deck, the footprint is
 * centred on x = 0 / z = 0, the shooter looks through from -X towards +X.
 *
 * Lights use the rail frame (rail surface y = 0, body building into +y) and
 * are rolled 180 degrees onto the dust-cover rail by the platform, so here
 * they are drawn upside down.
 */
import type { BufferGeometry } from "three";
import type { AccessoryBuilder, AccessoryModel } from "./accessories";
import {
  box,
  cylX,
  cylY,
  cylZ,
  extrudeXY,
  extrudeZY,
  Kit,
  latheX,
  mirrorZ,
  type Pt,
  poly,
  prismZ,
  railClamp,
  rbox,
  rect,
  withHoles,
} from "./kit";

const LIGHT = "#fff1d0";

const twin = (g: BufferGeometry): BufferGeometry[] => [g, mirrorZ(g)];

/** Lens pane across the window at x, 0.8 mm thick. */
const pane = (x: number, halfW: number, y0: number, y1: number) =>
  box(x - 0.4, x + 0.4, y0, y1, -halfW, halfW);

/** The aiming dot, sitting just on the shooter's side of the lens at x. */
const reticle = (x: number, y: number, r = 0.75) =>
  cylX(r, x - 0.9, x - 0.5, y, 0, 12);

/** Grip rings turned into a lathe profile. */
function grooves(
  x0: number,
  x1: number,
  r: number,
  depth: number,
  pitch: number
): Pt[] {
  const out: Pt[] = [];
  for (let x = x0; x + pitch * 0.6 <= x1; x += pitch) {
    out.push(
      [x, r],
      [x + pitch * 0.12, r - depth],
      [x + pitch * 0.42, r - depth],
      [x + pitch * 0.54, r]
    );
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* red dots                                                            */
/* ------------------------------------------------------------------ */

/** Trijicon RMR Type 2: open emitter, hood with the concave "owl ear" top. */
function rmr(): AccessoryModel {
  const k = new Kit();
  const hood = poly(
    [
      [-14, 5],
      [14, 5],
      [14, 20.5],
      [13, 25.6],
      [9.2, 26.3],
      [5, 23.6],
      [0, 22.8],
      [-5, 23.6],
      [-9.2, 26.3],
      [-13, 25.6],
      [-14, 20.5],
    ],
    1.1
  );
  k.add(
    "black",
    rbox(-22.5, 22.5, 0, 7.6, -14, 14, 1.4),
    extrudeZY(withHoles(hood, rect(-10.8, 10.8, 9, 20.6, 2.4)), 8.5, 21.5, 0.8),
    // side walls sweeping back from the hood to the deck
    twin(
      extrudeXY(
        poly(
          [
            [9, 7],
            [9, 24.6],
            [-11, 7],
          ],
          0.8
        ),
        11.2,
        14,
        0.5
      )
    ),
    // LED emitter on the rear deck
    rbox(-10, -3.6, 7, 10.2, -3.2, 3.2, 0.8)
  );
  k.add("lensDark", box(-3.8, -3.3, 7.9, 9.5, -1.7, 1.7));
  k.add("rubber", twin(rbox(-8, 6, 2.2, 6.2, 13.5, 15.2, 0.8)));
  k.add(
    "steel",
    cylY(2.7, 7.3, 8.3, -16, 0, 14),
    box(-18.2, -13.8, 8.2, 8.6, -0.5, 0.5),
    cylZ(2.7, 13.6, 14.7, -17, 4, 14),
    cylY(2.6, 7.3, 8.2, 2.5, 9.6, 12),
    cylY(2.6, 7.3, 8.2, 2.5, -9.6, 12)
  );
  k.add("glass", pane(17, 10.8, 9, 20.6));
  k.add("red", reticle(17, 14.8));
  return { geo: k.build(), span: [-22.5, 22.5] };
}

/** Trijicon RCR: enclosed emitter in an RMR-footprint housing, battery cap on top. */
function rcr(): AccessoryModel {
  const k = new Kit();
  const shell = poly(
    [
      [-14, 4],
      [14, 4],
      [14, 22.6],
      [11.6, 26.4],
      [-11.6, 26.4],
      [-14, 22.6],
    ],
    1.3
  );
  k.add(
    "black",
    rbox(-23, 23, 0, 6.4, -14, 14, 1.4),
    extrudeZY(
      withHoles(shell, rect(-10.4, 10.4, 8.6, 20.4, 2)),
      -16.5,
      20.5,
      1
    ),
    // top-loading battery cap
    cylY(9.6, 26, 27.9, 2, 0, 30),
    // capstan screw bosses
    twin(rbox(9, 21, 1, 6.6, 13.2, 15.4, 1)),
    twin(rbox(-21, -11, 1, 6.6, 13.2, 15.4, 1))
  );
  k.add(
    "steel",
    box(-3.8, 7.8, 27.7, 28.2, -0.8, 0.8),
    twin(cylZ(2.3, 15.2, 16, 15, 3.8, 10)),
    twin(cylZ(2.3, 15.2, 16, -16, 3.8, 10)),
    cylY(2.5, 26, 27, -11.6, 0, 12),
    cylZ(2.5, 13.6, 14.7, -11, 21, 12)
  );
  k.add("rubber", twin(rbox(-7, 9, 9.6, 17.4, 13.6, 15.3, 1)));
  k.add("glass", pane(19, 10.4, 8.6, 20.4), pane(-15, 10.4, 8.6, 20.4));
  k.add("red", reticle(19, 14.5));
  return { geo: k.build(), span: [-23, 23] };
}

/** Holosun 507C: open emitter, deep flat-topped hood with a solar cell, side battery tray. */
function h507c(): AccessoryModel {
  const k = new Kit();
  const hood = poly(
    [
      [-14.5, 5],
      [14.5, 5],
      [14.5, 25],
      [11.6, 28],
      [-11.6, 28],
      [-14.5, 25],
    ],
    1
  );
  k.add(
    "black",
    rbox(-23, 23, 0, 8, -14.5, 14.5, 1.4),
    extrudeZY(
      withHoles(hood, rect(-11.4, 11.4, 9.8, 23.6, 2.6)),
      3.5,
      21.5,
      0.8
    ),
    twin(
      extrudeXY(
        poly(
          [
            [4, 7.5],
            [4, 26.6],
            [-14, 7.5],
          ],
          0.8
        ),
        11.8,
        14.5,
        0.5
      )
    ),
    rbox(-11.5, -5, 7.4, 10.6, -3.2, 3.2, 0.8),
    // battery tray on the right
    rbox(-17, 1, 1.8, 6.6, 13.9, 15.5, 0.6)
  );
  // solar cell: dark panel under a glossy cover
  k.add("rubber", box(6.5, 18.5, 27.8, 28.2, -8.6, 8.6));
  k.add("glass", box(6.9, 18.1, 28.2, 28.45, -8.2, 8.2));
  k.add("lensDark", box(-5.2, -4.7, 8.3, 9.9, -1.7, 1.7));
  k.add(
    "rubber",
    rbox(-15, -7.4, 2.4, 6.4, -15.7, -14.2, 0.6),
    rbox(-4.6, 3, 2.4, 6.4, -15.7, -14.2, 0.6)
  );
  k.add(
    "steel",
    cylZ(1.6, 15.3, 15.9, -8, 4.2, 8),
    cylY(2.6, 7.7, 8.7, -18.5, 0, 14),
    box(-20.6, -16.4, 8.6, 9, -0.5, 0.5),
    cylZ(2.6, 14.2, 15.2, -20, 4.4, 14),
    cylY(2.6, 7.7, 8.6, -0.5, 9.8, 12),
    cylY(2.6, 7.7, 8.6, -0.5, -9.8, 12)
  );
  k.add("glass", pane(17.6, 11.4, 9.8, 23.6));
  k.add("red", reticle(17.6, 16.7));
  return { geo: k.build(), span: [-23, 23] };
}

/** Holosun EPS Carry: small enclosed emitter on a narrow, low base. */
function eps(): AccessoryModel {
  const k = new Kit();
  const shell = poly(
    [
      [-12, 3.4],
      [12, 3.4],
      [12, 22],
      [9.6, 25.4],
      [-9.6, 25.4],
      [-12, 22],
    ],
    1.6
  );
  k.add(
    "black",
    rbox(-20.5, 20.5, 0, 5.4, -12, 12, 1.2),
    extrudeZY(withHoles(shell, rect(-9, 9, 7.4, 20.2, 2.2)), -15.5, 18, 1),
    rbox(-9, 7, 4, 8.6, 11.4, 13, 0.6)
  );
  // solar cell
  k.add("rubber", box(-8, 11, 25.2, 25.6, -6.8, 6.8));
  k.add("glass", box(-7.6, 10.6, 25.6, 25.85, -6.4, 6.4));
  k.add(
    "rubber",
    rbox(-10, -3.4, 10, 14.4, -13.1, -11.6, 0.6),
    rbox(-0.6, 6, 10, 14.4, -13.1, -11.6, 0.6)
  );
  k.add(
    "steel",
    cylZ(1.5, 12.8, 13.4, -1, 6.3, 8),
    cylY(2.2, 25.2, 26.1, -11.6, 0, 12),
    cylZ(2.2, 11.6, 12.6, -11, 16, 12),
    cylY(2.3, 5.1, 5.9, 18.6, 0, 10)
  );
  k.add("glass", pane(16.2, 9, 7.4, 20.2), pane(-13.6, 9, 7.4, 20.2));
  k.add("red", reticle(16.2, 13.8, 0.7));
  return { geo: k.build(), span: [-20.5, 20.5] };
}

/** Aimpoint ACRO P-2: enclosed cube on an adapter plate, big battery cap on the right. */
function acro(): AccessoryModel {
  const k = new Kit();
  const shell = poly(
    [
      [-13, 8.6],
      [13, 8.6],
      [15, 11],
      [15, 27.4],
      [11.4, 31.2],
      [-11.4, 31.2],
      [-15, 27.4],
      [-15, 11],
    ],
    1
  );
  k.add(
    "black",
    // adapter plate and the clamp base
    rbox(-23.5, 23.5, 0, 3.4, -14.2, 14.2, 0.8),
    rbox(-22, 22, 3, 9.6, -15.6, 15.6, 1.2),
    extrudeZY(
      withHoles(shell, rect(-9.6, 9.6, 13, 26.6, 1.6)),
      -23.5,
      23.5,
      1.2
    ),
    // battery cap
    latheZCap(11.4, 15, 18.6, 3, 19.8)
  );
  k.add(
    "steel",
    cylZ(2.5, -17.2, 17.2, -8, 6.2, 12),
    prismZ(4.2, -18.4, -15.6, 6, -8, 6.2),
    box(-2.6, 8.6, 19.2, 20.4, 18.4, 19),
    cylY(3.4, 31, 32, -14, 0, 16),
    box(-16.6, -11.4, 31.9, 32.3, -0.6, 0.6),
    cylZ(3.4, 15, 16, -16.5, 20, 16)
  );
  k.add(
    "rubber",
    rbox(-9, 13, 13.4, 26, -16.5, -14.8, 1.2),
    rbox(-5.6, 0, 16.4, 23, -17.1, -16.2, 0.8),
    rbox(4, 9.6, 16.4, 23, -17.1, -16.2, 0.8)
  );
  k.add("glass", pane(21.2, 9.6, 13, 26.6), pane(-21.2, 9.6, 13, 26.6));
  k.add("red", reticle(21.2, 19.8));
  return { geo: k.build(), span: [-23.5, 23.5] };
}

/** Round knurled cap standing out along +Z from z0 to z1. */
function latheZCap(
  r: number,
  z0: number,
  z1: number,
  x: number,
  y: number
): BufferGeometry[] {
  const out: BufferGeometry[] = [
    cylZ(r - 0.8, z0, z1, x, y, 28),
    cylZ(r, z0, z1 - 1.2, x, y, 28),
  ];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    out.push(
      cylZ(0.9, z0, z1 - 1.2, x + Math.cos(a) * r, y + Math.sin(a) * r, 6)
    );
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* weapon lights                                                       */
/* ------------------------------------------------------------------ */

/**
 * Lamp face for a light whose head ends in a conical cavity: polished
 * reflector, LED at the bottom of it, clear cover lens across the mouth.
 * `xFace` is the lens plane, `r` the mouth radius, `depth` the cavity depth.
 */
function lamp(
  k: Kit,
  xFace: number,
  r: number,
  depth: number,
  cy: number,
  cz: number,
  led: "amber" | "white"
) {
  const xb = xFace - depth + 0.4;
  const xf = xFace - 0.3;
  k.add(
    "steelBright",
    latheX(
      [
        [xb, 3.7],
        [xf, r - 0.2],
        [xf, r - 0.5],
        [xb, 3.4],
        [xb, 3.7],
      ],
      cy,
      cz,
      28
    )
  );
  k.add(led, cylX(2.9, xFace - depth - 0.2, xFace - depth + 0.7, cy, cz, 14));
  k.add("glass", cylX(r - 0.1, xFace - 1, xFace - 0.4, cy, cz, 28));
}

/** Streamlight TLR-1 HL: wide flat battery box, big round head, twin rocker paddles. */
function tlr1(): AccessoryModel {
  const CY = 17.6;
  const k = new Kit();
  k.add(
    "black",
    railClamp(34, 2.6),
    rbox(-36, 20, 2.4, 27.6, -18.5, 18.5, 4.5, 3),
    latheX(
      [
        [14, 0],
        [14, 15.2],
        [22.6, 15.2],
        [23.8, 16.2],
        ...grooves(25, 40, 16.2, 0.8, 3.6),
        [44, 16.2],
        [45.2, 17],
        [49, 17],
        [50, 16.2],
        [50, 14.4],
        [47.6, 14.2],
        [38.6, 3.8],
        [38.6, 0],
      ],
      CY,
      0,
      32
    ),
    // battery door
    rbox(-39.6, -35.4, 4.6, 26, -16.4, 16.4, 1.4)
  );
  k.add(
    "steel",
    rbox(-40.6, -38.8, 21.6, 26.8, -5, 5, 0.6),
    cylZ(1.3, -15.4, 15.4, -38.4, 5.4, 8),
    prismZ(5.2, 13.2, 18.8, 10, -3, -1.6),
    box(-3.6, -2.4, -5.6, 2.4, 18.6, 19.2)
  );
  k.add(
    "polymer",
    twin(rbox(-48, -38.8, 9.2, 20.8, 6.4, 17.6, 2.2)),
    cylZ(3, -18, 18, -41, 15, 12)
  );
  lamp(k, 47.6, 14.2, 9, CY, 0, "amber");
  return {
    geo: k.build(),
    span: [-17, 17],
    emitters: [{ kind: "light", color: LIGHT, at: [50.5, CY, 0] }],
  };
}

/** SureFire X300U: slimmer rounded body, long head, ambidextrous rear toggles. */
function x300(): AccessoryModel {
  const CY = 15.6;
  const k = new Kit();
  k.add(
    "black",
    railClamp(40, 2.6),
    extrudeZY(
      poly(
        [
          [-16.5, 2.4],
          [16.5, 2.4],
          [16.5, 25],
          [-16.5, 25],
        ],
        8.5
      ),
      -34,
      13,
      2,
      2
    ),
    latheX(
      [
        [8, 0],
        [8, 12.4],
        [16, 12.4],
        [17.2, 11.6],
        [19.6, 11.6],
        [21, 14.3],
        ...grooves(22.5, 35, 14.3, 0.6, 2.9),
        [43, 14.3],
        [44.6, 15],
        [47.2, 15],
        [48, 14.3],
        [48, 12.6],
        [45.8, 12.4],
        [37.6, 3.8],
        [37.6, 0],
      ],
      CY,
      0,
      32
    ),
    // switch housing
    rbox(-39.5, -33.4, 4, 24.4, -15.4, 15.4, 2)
  );
  k.add(
    "steel",
    // rail lock lever and its pivot
    rbox(-16, 12, -5.2, 1, 13.4, 16.8, 1),
    cylY(2.4, -5.6, 1.4, -13, 15.2, 10),
    cylZ(2.2, -16, 16, -36.4, 14.2, 10)
  );
  k.add("rubber", twin(rbox(-46.8, -38.6, 9.4, 20.4, 8.4, 19.8, 2.4)));
  lamp(k, 45.8, 12.4, 8.2, CY, 0, "white");
  return {
    geo: k.build(),
    span: [-20, 20],
    emitters: [{ kind: "light", color: LIGHT, at: [48.5, CY, 0] }],
  };
}

/** Streamlight TLR-7A: short flush-fit light with flat rear paddles. */
function tlr7(): AccessoryModel {
  const CY = 15.8;
  const k = new Kit();
  k.add(
    "black",
    railClamp(28, 2.6),
    rbox(-26, 9, 2.4, 26, -14.8, 14.8, 4.2, 3),
    latheX(
      [
        [4, 0],
        [4, 12.8],
        [10, 12.8],
        [11, 13.5],
        ...grooves(12.5, 27, 13.5, 0.6, 3.4),
        [33, 13.5],
        [34.6, 14.2],
        [37.4, 14.2],
        [38, 13.6],
        [38, 11.9],
        [35.8, 11.7],
        [28.6, 3.8],
        [28.6, 0],
      ],
      CY,
      0,
      30
    )
  );
  k.add("polymer", rbox(-28.4, -25.4, 4.6, 24.4, -13, 13, 1.2));
  k.add(
    "steel",
    prismZ(4.6, 13.2, 17.6, 10, -2, -1.6),
    box(-2.5, -1.5, -5, 1.8, 17.4, 18)
  );
  k.add("rubber", twin(rbox(-32, -27.6, 8.4, 21.6, 4.6, 14.2, 1.6)));
  lamp(k, 35.8, 11.7, 7.2, CY, 0, "amber");
  return {
    geo: k.build(),
    span: [-14, 14],
    emitters: [{ kind: "light", color: LIGHT, at: [38.5, CY, 0] }],
  };
}

export const PISTOL_ACCESSORIES: Record<string, AccessoryBuilder> = {
  "trijicon-rmr": rmr,
  "trijicon-rcr": rcr,
  "holosun-507c": h507c,
  "holosun-eps": eps,
  "aimpoint-acro": acro,
  "streamlight-tlr1": tlr1,
  "surefire-x300": x300,
  "streamlight-tlr7": tlr7,
};
