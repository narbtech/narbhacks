/**
 * Rifle accessories that clamp to a Picatinny rail: weapon lights, lasers,
 * foregrips and bipods.
 *
 * Mounting frame (see accessories.ts): rail top is y = 0, the mount is centred
 * on x = 0 / z = 0, +X is the muzzle and the body builds up into +y. The
 * platform then rolls the model about the bore axis:
 *   roll  90 (side rail)   local +y -> shooter's right, local -z -> up
 *   roll 180 (bottom rail) local +y -> down,            local +z -> shooter's left
 * so grips and bipods are drawn "upside down", rising from the rail.
 */
import type { BufferGeometry } from "three";
import type { AccessoryBuilder, AccessoryModel } from "./accessories";
import {
  applyM,
  box,
  cylX,
  cylY,
  cylZ,
  extrudeXY,
  extrudeZY,
  helixX,
  Kit,
  latheX,
  mirrorZ,
  type Pt,
  poly,
  prismX,
  prismZ,
  railClamp,
  rbox,
  rotX,
  rotZ,
  THREE,
  tr,
  tubeX,
} from "./kit";
import { realOr } from "./real/core";
import { realAfg } from "./real/gadgets";

const LIGHT = "#fff1d0";
const LASER = "#3dff70";

/** n copies of a feature spaced evenly around an axis parallel to X through (cy, cz). */
function around(
  make: () => BufferGeometry,
  n: number,
  cy: number,
  cz: number,
  start = 0
): BufferGeometry[] {
  const out: BufferGeometry[] = [];
  for (let i = 0; i < n; i++) {
    out.push(tr(rotX(make(), start + (i * 360) / n), 0, cy, cz));
  }
  return out;
}

/** Solid of revolution about the vertical axis through the origin; pts are [y, radius]. */
function latheY(pts: Pt[], seg = 28): BufferGeometry {
  return rotZ(latheX(pts, 0, 0, seg), 90);
}

/** Grip rings: a run of shallow grooves turned into a lathe profile. */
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

/**
 * Both rifle lights hang off the side of their clamp (towards local -z) so
 * that on a 3 o'clock rail the tube tucks up beside the top rail instead of
 * standing straight out.
 */
function scoutLight(): AccessoryModel {
  const CY = 15;
  const CZ = -19;
  const k = new Kit();
  k.add(
    "black",
    railClamp(28, 3),
    rbox(-11, 11, 2, 6.4, -12.6, 12.6, 1.4),
    // arm reaching across to the light's mounting lug
    rbox(-14, 14, 0.8, 9.4, -25, -5, 2.2),
    latheX(
      [
        [-75, 0],
        [-75, 10.6],
        [-73.6, 12.6],
        ...grooves(-72, -60, 12.6, 0.6, 2.4),
        [-59.4, 12.6],
        [-58.6, 11.9],
        [-56.6, 11.9],
        [-55.8, 12.7],
        ...grooves(-48, -22, 12.7, 0.5, 5.2),
        [17.6, 12.7],
        [18.6, 11.9],
        [22.6, 11.9],
        [24, 13.4],
        [35, 13.4],
        [43.5, 16.2],
        ...grooves(45, 58, 16.2, 0.55, 3.2),
        [61.4, 16.2],
        [64, 15.6],
        [65, 14.8],
        [65, 13.5],
        [61.8, 13.3],
        [52.8, 3.8],
        [52.8, 0],
      ],
      CY,
      CZ,
      30
    )
  );
  // scalloped bezel
  k.add(
    "black",
    around(() => box(62.6, 66.4, 13.5, 15.9, -3.4, 3.4), 6, CY, CZ, 30)
  );
  k.add(
    "steel",
    prismZ(5.8, 13, 19.6, 10, 0, -2.2),
    cylZ(3.2, 19.6, 21, 0, -2.2, 12),
    cylY(2.3, 8.4, 9.2, -8, -16, 10),
    cylY(2.3, 8.4, 9.2, 8, -16, 10)
  );
  k.add(
    "rubber",
    latheX(
      [
        [-79.6, 0],
        [-79.6, 5.4],
        [-78.2, 7.2],
        [-74.8, 7.4],
      ],
      CY,
      CZ,
      20
    )
  );
  lamp(k, 61.8, 13.3, 9, CY, CZ, "amber");
  return {
    geo: k.build(),
    span: [-14, 14],
    emitters: [{ kind: "light", color: LIGHT, at: [66, CY, CZ] }],
  };
}

function protacLight(): AccessoryModel {
  const CY = 16.5;
  const CZ = -20;
  const k = new Kit();
  k.add(
    "black",
    railClamp(34, 3),
    // integrated clamp block
    rbox(-17, 17, 0.8, 10.4, -26, -4, 2.6),
    rbox(-15, 15, 2, 7, -12.8, 13.4, 1.6),
    latheX(
      [
        [-70, 0],
        [-70, 11.4],
        [-68.4, 13.2],
        ...grooves(-67, -55, 13.2, 0.7, 2.8),
        [-54, 13.2],
        [-53, 12.3],
        [-51, 12.3],
        [-50, 14],
        ...grooves(-46, -22, 14, 0.7, 4.4),
        [20, 14],
        [21, 13.1],
        [24, 13.1],
        [33, 18.3],
        ...grooves(36, 56, 18.3, 0.7, 4.8),
        [61.6, 18.3],
        [63.6, 17.4],
        [63.6, 15.7],
        [61.6, 15.5],
        [51.2, 4],
        [51.2, 0],
      ],
      CY,
      CZ,
      32
    )
  );
  // crenellated strike bezel
  k.add(
    "black",
    around(() => box(62.4, 67.6, 15.3, 18.2, -4.4, 4.4), 6, CY, CZ)
  );
  // big thumbscrew on the far side of the clamp
  k.add(
    "steel",
    prismZ(7.4, 13.4, 20, 12, 0, -2),
    cylZ(4, 20, 21.6, 0, -2, 14),
    box(-0.7, 0.7, -5.4, 1.4, 21.4, 22)
  );
  k.add(
    "rubber",
    latheX(
      [
        [-74.4, 0],
        [-74.4, 6.4],
        [-73, 8.2],
        [-69.8, 8.4],
      ],
      CY,
      CZ,
      20
    )
  );
  lamp(k, 61.6, 15.5, 10.4, CY, CZ, "white");
  return {
    geo: k.build(),
    span: [-17, 17],
    emitters: [{ kind: "light", color: LIGHT, at: [68, CY, CZ] }],
  };
}

/* ------------------------------------------------------------------ */
/* lasers                                                              */
/* ------------------------------------------------------------------ */

function dbal(): AccessoryModel {
  const k = new Kit();
  k.add(
    "black",
    railClamp(52, 3.5),
    // main housing, kept low enough to sight over; the lower edges are
    // chamfered so a light can sit beside the rail underneath it
    extrudeZY(
      poly(
        [
          [-27, 3],
          [27, 3],
          [35, 11],
          [35, 24],
          [32, 27],
          [-32, 27],
          [-35, 24],
          [-35, 11],
        ],
        2
      ),
      -45,
      45,
      2.5,
      2
    ),
    // raised front block that carries the emitters
    rbox(22, 46.5, 10, 30.5, -35, 12, 3, 2),
    rbox(22, 46.5, 3.6, 13, -27, 12, 1.5),
    // battery tube along the right side with its cap at the front
    cylX(10.4, -44, 40, 21.5, 23, 28),
    latheX(
      [
        [40, 0],
        [40, 11.4],
        ...grooves(41, 50, 11.4, 0.7, 2.2),
        [50.4, 11.4],
        [51.6, 10],
        [51.6, 0],
      ],
      21.5,
      23,
      28
    ),
    // illuminator bezel and laser ports
    tubeX(12.4, 9.6, 46, 52.5, 17.5, -19, 28),
    tubeX(4.4, 2.5, 46, 49, 22.5, 3, 16),
    tubeX(4.4, 2.5, 46, 49, 11, 3, 16),
    // mode selector
    cylY(9, 27, 31.6, -20, -17, 20),
    box(-21, -19, 31.4, 32.4, -25, -17),
    // rear remote-switch port
    tubeX(4.6, 3, -48, -44.6, 15, -18, 14)
  );
  k.add(
    "steel",
    // boresight adjusters
    cylY(3.4, 30.2, 31.4, 34, -24, 12),
    cylZ(3.4, -36.2, -34.8, 34, 17, 12),
    box(49.2, 52.2, 20.9, 22.1, 15.4, 30.6),
    // throw lever on the left of the clamp
    rbox(-22, 16, -5.4, 1.6, -18.6, -13.4, 1.2),
    cylY(2.6, -5.8, 2, -20, -16, 10)
  );
  k.add(
    "rubber",
    // fire button and mode pad
    rbox(-6, 16, 26.6, 29.6, -27, -9, 1.4),
    rbox(-36, -24, 26.6, 28.8, 0, 9, 1.2)
  );
  k.add(
    "lensDark",
    cylX(9.6, 47, 49.6, 17.5, -19, 28),
    cylX(2.5, 46.4, 47.8, 22.5, 3, 12),
    cylX(2.5, 46.4, 47.8, 11, 3, 12)
  );
  k.add("green", cylX(1.1, 47.8, 48.3, 22.5, 3, 10));
  return {
    geo: k.build(),
    span: [-26, 26],
    emitters: [{ kind: "laser", color: LASER, at: [49, 22.5, 3] }],
  };
}

function ls117(): AccessoryModel {
  const CY = 17;
  const k = new Kit();
  k.add(
    "black",
    railClamp(24, 4.5),
    // saddle between the clamp and the tube
    extrudeZY(
      poly(
        [
          [-10, 3.5],
          [10, 3.5],
          [8.6, 10],
          [-8.6, 10],
        ],
        1
      ),
      -12,
      12,
      0.6
    ),
    latheX(
      [
        [-31, 0],
        [-31, 9.6],
        [-29.6, 11.2],
        ...grooves(-28.6, -18, 11.2, 0.6, 2.2),
        [-17, 11.2],
        [-16.2, 11.6],
        [16, 11.6],
        [17, 12.6],
        [28.4, 12.6],
        [30, 11.4],
        [30, 7.4],
        [27.6, 7.2],
        [27.6, 0],
      ],
      CY,
      0,
      32
    ),
    // adjustment turrets
    cylY(4.6, CY + 10, CY + 15.4, 4, 0, 16),
    cylZ(4.6, 10, 15.4, 4, CY, 16)
  );
  k.add(
    "steel",
    cylY(2.6, CY + 15.2, CY + 16, 4, 0, 6),
    cylZ(2.6, 15.2, 16, 4, CY, 6),
    // QD lever
    rbox(-14, 9, -5.2, 1.4, -18.4, -13.4, 1.1),
    cylY(2.4, -5.6, 1.8, -11, -15.8, 10)
  );
  k.add("rubber", cylX(6.4, -33, -30.6, CY, 0, 16));
  k.add("lensDark", cylX(7.3, 26.6, 28.2, CY, 0, 20));
  k.add("green", cylX(1.5, 28.2, 28.7, CY, 0, 10));
  return {
    geo: k.build(),
    span: [-12, 12],
    emitters: [{ kind: "laser", color: LASER, at: [30.5, CY, 0] }],
  };
}

/* ------------------------------------------------------------------ */
/* foregrips                                                           */
/* ------------------------------------------------------------------ */

function afg(): AccessoryModel {
  const real = realOr("angled fore grip", realAfg);
  if (real) return real;
  const k = new Kit();
  // side profile: shallow finger shelf at the front, deepening towards the rear
  const body = extrudeXY(
    poly(
      [
        [68, -6, 1.5],
        [70, 2, 3],
        [66.5, 11, 4],
        [56, 13.4, 5],
        [45, 10.6, 8],
        [20, 20.4, 12],
        [-25, 38, 12],
        [-46, 45.6, 9],
        [-58, 43.4, 9],
        [-66, 30, 8],
        [-69, 6, 3],
        [-68, -6, 1.5],
      ],
      5
    ),
    -17.5,
    17.5,
    5.5,
    3
  );
  k.add("furniture", body);
  // traction ridges across the gripping face
  const ridge = (t: number) => {
    const x = 45 + (-25 - 45) * t;
    const y = 10.6 + (38 - 10.6) * t;
    return tr(rotZ(box(-1.1, 1.1, -0.4, 0.9, -10.5, 10.5), -21.4), x, y, 0);
  };
  for (let i = 0; i < 9; i++) k.add("furniture", ridge(0.14 + i * 0.095));
  // rail cover seam and the two clamp bolts
  k.add("furniture", box(-64, 64, -6.6, -4.2, -18, 18));
  k.add(
    "steel",
    cylZ(2.5, -18.2, 18.2, 52, 3.4, 10),
    cylZ(2.5, -18.2, 18.2, -52, 6, 10)
  );
  return { geo: k.build(), span: [-68, 68] };
}

function verticalGrip(): AccessoryModel {
  const k = new Kit();
  const pts: Pt[] = [
    [5, 0],
    [5, 13.6],
    [9, 13.9],
    [13, 12.4],
    [16.5, 12.3],
  ];
  // ribbed gripping surface
  for (let y = 18; y < 58; y += 6.4) {
    pts.push([y, 12.3], [y + 0.9, 13.3], [y + 3.6, 13.3], [y + 4.5, 12.3]);
  }
  pts.push([60, 12.5], [63, 14], [68, 14.2], [71, 12.6], [72, 10], [72, 0]);
  const post = latheY(pts, 30);
  // oval in section, leaning a few degrees towards the muzzle at the bottom
  applyM(post, new THREE.Matrix4().makeScale(1.26, 1, 1));
  applyM(
    post,
    new THREE.Matrix4().set(1, 0.13, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1)
  );
  k.add(
    "furniture",
    post,
    // rail clamp block
    rbox(-22, 23, -6.2, 8.4, -14.6, 14.6, 2.6, 3)
  );
  k.add(
    "steel",
    cylZ(2.6, -15.4, 15.4, -12, 0.8, 10),
    cylZ(2.6, -15.4, 15.4, 13, 0.8, 10),
    prismZ(4.2, 14.4, 16.2, 6, -12, 0.8),
    prismZ(4.2, 14.4, 16.2, 6, 13, 0.8)
  );
  // storage plug in the end
  k.add("rubber", tr(cylY(8.6, 71.6, 73.2, 0, 0, 20), 9.4, 0, 0));
  return { geo: k.build(), span: [-22, 23] };
}

function handStop(): AccessoryModel {
  const k = new Kit();
  k.add(
    "furniture",
    extrudeXY(
      poly(
        [
          [23, -5.6, 1.5],
          [24, 3, 2.5],
          [19, 9.5, 5],
          [7, 16, 8],
          [1, 24.5, 4],
          [-7, 25.4, 4],
          [-12, 20, 6],
          [-15, 9, 5],
          [-23, 5, 2.5],
          [-23, -5.6, 1.5],
        ],
        3
      ),
      -13.6,
      13.6,
      4,
      3
    )
  );
  // grip serrations on the rear face
  for (let i = 0; i < 4; i++) {
    k.add(
      "furniture",
      tr(
        rotZ(box(-0.9, 0.9, -0.4, 0.8, -8.4, 8.4), 75),
        -13.2 + i * 0.75,
        11 + i * 2.8,
        0
      )
    );
  }
  k.add("steel", cylY(2.6, 7.6, 9, 14, 0, 10), cylY(2.6, 4.2, 5.6, -19, 0, 10));
  return { geo: k.build(), span: [-23, 23] };
}

/* ------------------------------------------------------------------ */
/* bipods                                                              */
/* ------------------------------------------------------------------ */

function magpulBipod(): AccessoryModel {
  const k = new Kit();
  k.add(
    "black",
    railClamp(42, 4),
    rbox(-21, 21, 2.4, 8, -15, 15, 1.6),
    // cam lever on the right
    rbox(-18, 14, -5.4, 2, 13.4, 18.6, 1.4)
  );
  k.add(
    "polymer",
    // pan / tilt housing
    rbox(-25, 25, 6.4, 31, -27, 27, 6, 3),
    rbox(-20, 20, 28, 35, -17, 17, 4, 3)
  );
  // tilt lock knob between the legs
  const knob = latheY(
    [
      [34, 0],
      [34, 10.4],
      [35.4, 12],
      [42.6, 12],
      [44.4, 10.4],
      [44.4, 0],
    ],
    14
  );
  k.add("polymer", knob);
  k.add("steel", cylY(3, 44.2, 45.2, 0, 0, 6));

  const pivot: [number, number, number] = [0, 23, 21];
  const leg = (): {
    poly: BufferGeometry[];
    metal: BufferGeometry[];
    foot: BufferGeometry[];
    pin: BufferGeometry[];
  } => ({
    poly: [
      // upper leg with its lock collar
      extrudeXY(
        poly(
          [
            [-9, -9],
            [9, -9],
            [8, 104],
            [-8, 104],
          ],
          4
        ),
        -6.6,
        6.6,
        2.6,
        2
      ),
      rbox(-9.4, 9.4, 98, 112, -7.6, 7.6, 2.4),
    ],
    metal: [rbox(-5.6, 5.6, 104, 164, -4.4, 4.4, 1.6)],
    foot: [
      extrudeXY(
        poly(
          [
            [-8, 160],
            [8, 160],
            [9.4, 172],
            [6, 176],
            [-6, 176],
            [-9.4, 172],
          ],
          3
        ),
        -7.4,
        7.4,
        2.6,
        2
      ),
    ],
    pin: [cylZ(3.4, -8.6, 9.4, 0, 0, 14), cylX(2.6, 9, 11.4, 105, 0, 10)],
  });
  const place = (g: BufferGeometry, side: 1 | -1) => {
    tr(g, pivot[0], pivot[1], pivot[2]);
    rotX(g, 25, pivot);
    return side === 1 ? g : mirrorZ(g);
  };
  for (const side of [1, -1] as const) {
    const l = leg();
    k.add(
      "polymer",
      l.poly.map((g) => place(g, side))
    );
    k.add(
      "black",
      l.metal.map((g) => place(g, side))
    );
    k.add(
      "rubber",
      l.foot.map((g) => place(g, side))
    );
    k.add(
      "steel",
      l.pin.map((g) => place(g, side))
    );
  }
  return { geo: k.build(), span: [-21, 21] };
}

function harrisBipod(): AccessoryModel {
  const k = new Kit();
  k.add(
    "black",
    railClamp(38, 4),
    // rail adapter and the swivel base
    rbox(-19, 19, 2.6, 9, -14, 14, 1.4),
    rbox(-20, 20, 8, 17, -24, 24, 2.2),
    // U-shaped yoke plates the legs hinge in
    rbox(-13, 13, 12, 30, 20.5, 23, 1),
    rbox(-13, 13, 12, 30, 31, 33.5, 1),
    rbox(-13, 13, 12, 30, -23, -20.5, 1),
    rbox(-13, 13, 12, 30, -33.5, -31, 1)
  );
  // swivel tension knob at the rear
  k.add(
    "black",
    prismX(9.6, -31, -21.5, 12, 12.5, 0),
    cylX(6, -22, -19.5, 12.5, 0, 14)
  );
  k.add("steel", cylX(3, -32.2, -31, 12.5, 0, 10));

  const pivot: [number, number, number] = [0, 22, 27];
  const place = (g: BufferGeometry, side: 1 | -1) => {
    tr(g, pivot[0], pivot[1], pivot[2]);
    rotX(g, 20, pivot);
    return side === 1 ? g : mirrorZ(g);
  };
  for (const side of [1, -1] as const) {
    // outer leg tube
    k.add(
      "black",
      place(cylY(7, -4, 96, 0, 0, 20), side),
      place(cylY(8.2, 86, 98, 0, 0, 20), side),
      // spring anchor collar and leg release button
      place(rbox(4, 13, 70, 77, -3.4, 3.4, 1), side),
      place(rbox(-11.6, -6, 84, 96, -3.6, 3.6, 1.2), side)
    );
    // notched inner leg
    const inner: Pt[] = [
      [96, 0],
      [96, 5.3],
    ];
    for (let y = 104; y < 150; y += 9.5) {
      inner.push([y, 5.3], [y + 0.8, 4.3], [y + 3.2, 4.3], [y + 4, 5.3]);
    }
    inner.push([162, 5.3], [162, 0]);
    k.add(
      "steel",
      place(latheY(inner, 14), side),
      place(cylZ(3, -8.4, 8.4, 0, 0, 12), side)
    );
    // return spring down the front of the leg
    k.add(
      "steelBright",
      place(tr(rotZ(helixX(3, 0.75, 9, 72, 11), 90), 9.5, 0, 0), side),
      place(cylY(0.75, 2, 10, 9.5, 0, 6), side),
      place(cylY(0.75, 71, 76, 9.5, 0, 6), side)
    );
    k.add(
      "rubber",
      place(
        latheY(
          [
            [158, 0],
            [158, 7.4],
            [160, 8.2],
            [171, 8.2],
            [174.6, 6.4],
            [175.4, 0],
          ],
          18
        ),
        side
      )
    );
  }
  return { geo: k.build(), span: [-19, 19] };
}

export const GADGETS: Record<string, AccessoryBuilder> = {
  "surefire-m600": scoutLight,
  "streamlight-protac": protacLight,
  "steiner-dbal": dbal,
  "holosun-ls117": ls117,
  "magpul-afg": afg,
  "vertical-grip": verticalGrip,
  "hand-stop": handStop,
  "magpul-bipod": magpulBipod,
  "harris-bipod": harrisBipod,
};
