/**
 * Rifle optics, magnifiers and iron sights.
 *
 * Mounting frame (see accessories.ts): rail top is y = 0, the mount is centred
 * on x = 0 / z = 0, +X points at the muzzle and +Z is the shooter's right.
 *
 * Two heights are shared so everything lines up on the rifle:
 *   - CY:   optical centre of every dot, scope and magnifier (lower-1/3 height)
 *   - IRON: aperture / front post tip of deployed iron sights
 */
import type * as THREE from "three";
import type { AccessoryBuilder, AccessoryModel } from "./accessories";
import {
  box,
  circle,
  cylX,
  cylY,
  cylZ,
  extrudeXY,
  extrudeZY,
  Kit,
  latheX,
  type MatKey,
  mirrorZ,
  poly,
  prismX,
  prismZ,
  railClamp,
  rbox,
  rect,
  rotX,
  rotY,
  rotZ,
  slot,
  tr,
  tubeX,
  type Vec3,
  withHoles,
} from "./kit";

const CY = 39;
const IRON = 36;

type Geo = THREE.BufferGeometry;

/* ------------------------------------------------------------------ */
/* shared bits                                                         */
/* ------------------------------------------------------------------ */

/** Rail jaw without hardware, for mounts that bring their own bolts or levers. */
const jaw = (length: number, height = 6): Geo => railClamp(length, height)[0];

/** Cross bolt through the rail slot with its nut on the shooter's left. */
function crossBolt(x: number, nutR = 4.2): Geo[] {
  return [
    cylZ(2.6, -15.8, 14.6, x, -2.2, 12),
    prismZ(nutR, -17.6, -13.2, 6, x, -2.2),
  ];
}

/** Throw lever lying along one side of the clamp (side: -1 = shooter's left). */
function qdLever(x0: number, x1: number, side: 1 | -1): Geo[] {
  const zIn = side * 13.6;
  const zOut = side * 18.4;
  return [
    rbox(x0, x1, -6.4, 0.4, Math.min(zIn, zOut), Math.max(zIn, zOut), 1.2),
    cylY(3.4, -6.8, 0.8, x1 - 3, side * 16, 12),
  ];
}

/** Thin lens disc facing along X. */
const lens = (r: number, x: number, y = CY, z = 0): Geo =>
  cylX(r, x - 0.35, x + 0.35, y, z, 28);

/** Grip ridges around a ring whose axis is X. */
function ridgesX(
  r: number,
  x0: number,
  x1: number,
  count: number,
  y = CY,
  w = 1.5,
  h = 0.8
): Geo[] {
  const out: Geo[] = [];
  for (let i = 0; i < count; i++) {
    out.push(
      tr(
        rotX(box(x0, x1, r - 0.3, r + h, -w / 2, w / 2), (360 / count) * i),
        0,
        y,
        0
      )
    );
  }
  return out;
}

/** Grip ridges around a knob whose axis is Y. */
function ridgesY(
  r: number,
  y0: number,
  y1: number,
  count: number,
  x: number,
  z = 0,
  w = 1.4,
  h = 0.7
): Geo[] {
  const out: Geo[] = [];
  for (let i = 0; i < count; i++) {
    out.push(
      rotY(
        box(x + r - 0.3, x + r + h, y0, y1, z - w / 2, z + w / 2),
        (360 / count) * i,
        [x, 0, z]
      )
    );
  }
  return out;
}

/** Grip ridges around a knob whose axis is Z. */
function ridgesZ(
  r: number,
  z0: number,
  z1: number,
  count: number,
  x: number,
  y: number,
  w = 1.4,
  h = 0.7
): Geo[] {
  const out: Geo[] = [];
  for (let i = 0; i < count; i++) {
    out.push(
      rotZ(
        box(x + r - 0.3, x + r + h, y - w / 2, y + w / 2, z0, z1),
        (360 / count) * i,
        [x, y, 0]
      )
    );
  }
  return out;
}

/** Small screw head pointing up. */
const screwUp = (x: number, y: number, z: number, r = 1.8): Geo =>
  cylY(r, y, y + 1.1, x, z, 8);

/**
 * The projected dot. It is drawn just inside the glass nearest the shooter so it
 * stays centred in the window from the shooting position.
 */
const dot = (x: number, r = 1.1): Geo => cylX(r, x - 0.15, x + 0.15, CY, 0, 14);
const ring = (x: number, r: number): Geo =>
  tubeX(r, r - 0.55, x - 0.15, x + 0.15, CY, 0, 40);

/* ------------------------------------------------------------------ */
/* red dots and holographic sights                                     */
/* ------------------------------------------------------------------ */

function holosun510c(): AccessoryModel {
  const k = new Kit();
  // quick-detach base and chassis
  k.add(
    "black",
    jaw(64, 6.5),
    rbox(-42, 42, 5.5, 17, -20.5, 20.5, 2.2),
    // emitter housing at the back
    rbox(-42, -14, 14, 27.5, -17.5, 17.5, 3),
    // lens frame
    extrudeZY(
      withHoles(rect(-20.5, 20.5, 14, 53.5, 4), rect(-16, 16, 27.5, 50.5, 3)),
      24,
      41,
      1
    ),
    // battery tray on the right
    rbox(-38, -18, 7.5, 14, 20, 21.6, 0.6)
  );
  // titanium hood: open-sided shroud running back from the lens frame
  const hoodSide = extrudeXY(
    withHoles(
      poly(
        [
          [42, 17],
          [42, 55.5],
          [22, 55.5],
          [-12, 34],
          [-40, 24],
          [-40, 17],
        ],
        2
      ),
      poly(
        [
          [19, 49.5],
          [-9, 32],
          [-30, 25],
          [-30, 21],
          [19, 21],
        ],
        2
      )
    ),
    20.6,
    22.6,
    0.5
  );
  k.add(
    "steel",
    hoodSide,
    mirrorZ(hoodSide),
    rbox(21, 42, 53.4, 55.6, -22.6, 22.6, 1)
  );
  k.add(
    "steel",
    qdLever(-26, 10, -1),
    prismZ(4.2, 13.2, 16.8, 6, -8, -2.2),
    cylZ(1.6, 21.4, 22.3, -28, 10.8, 8)
  );
  // solar panel and emitter window
  k.add(
    "lensDark",
    box(24, 39, 55.4, 56.1, -13, 13),
    box(-14.2, -13.5, 18.5, 24.5, -4.5, 4.5)
  );
  k.add(
    "rubber",
    rbox(-37, -29, 8, 13.5, -21.7, -20, 0.6),
    rbox(-26, -18, 8, 13.5, -21.7, -20, 0.6)
  );
  k.add("glass", box(32, 32.7, 27.5, 50.5, -16, 16));
  k.add("red", ring(31.4, 4.6), dot(31.4, 0.8));
  return { geo: k.build(), span: [-32, 32] };
}

function microDot(variant: "403b" | "t2"): AccessoryModel {
  const k = new Kit();
  const t2 = variant === "t2";

  // tube
  k.add(
    "black",
    latheX(
      t2
        ? [
            [-31, 12.6],
            [-31, 15.8],
            [-30.2, 16.8],
            [-26, 16.8],
            [-25, 15.4],
            [-21, 15.4],
            [-20, 14.7],
            [20, 14.7],
            [21, 15.4],
            [25, 15.4],
            [26, 17.2],
            [30.2, 17.2],
            [31, 16.2],
            [31, 12.6],
            [-31, 12.6],
          ]
        : [
            [-31, 12.6],
            [-31, 15.4],
            [-30, 16],
            [-25.5, 16],
            [-24.5, 15],
            [24.5, 15],
            [25.5, 16.4],
            [30, 16.4],
            [31, 15.8],
            [31, 12.6],
            [-31, 12.6],
          ],
      CY
    ),
    // integrated foot under the tube
    rbox(-21, 21, 22.5, 28.5, -15.5, 15.5, 1.6)
  );
  k.add(
    "steel",
    screwUp(-17, 28.2, 12.5),
    screwUp(17, 28.2, 12.5),
    screwUp(-17, 28.2, -12.5),
    screwUp(17, 28.2, -12.5)
  );

  // elevation (top) and windage (right) adjusters
  k.add(
    "black",
    cylY(6.6, CY + 13, CY + 16.5, -11, 0, 20),
    cylY(5.8, CY + 16.5, CY + 20.5, -11, 0, 16),
    ridgesY(5.8, CY + 17, CY + 20.5, 12, -11),
    cylZ(6.6, 13, 16.5, -11, CY, 20),
    cylZ(5.8, 16.5, 20.5, -11, CY, 16),
    ridgesZ(5.8, 17, 20.5, 12, -11, CY)
  );

  if (t2) {
    // rotary brightness switch that doubles as the battery cap
    k.add(
      "black",
      cylZ(11.5, 12, 16, 9, CY, 24),
      cylZ(10.4, 16, 24, 9, CY, 20),
      ridgesZ(10.4, 17, 24, 18, 9, CY)
    );
    k.add("white", box(8.4, 9.6, CY + 5, CY + 9.5, 24, 24.3));
    // hinge lugs for flip covers on both lens rims
    k.add(
      "black",
      rbox(26.5, 30, CY + 16.4, CY + 19.6, -4.5, 4.5, 0.8),
      rbox(-30, -26.5, CY + 16, CY + 19.2, -4.5, 4.5, 0.8)
    );
    // spacer mount with a thumb nut
    k.add(
      "black",
      jaw(44, 7),
      extrudeXY(
        withHoles(
          poly(
            [
              [-22, 6.5],
              [22, 6.5],
              [22, 12],
              [17, 24],
              [-17, 24],
              [-22, 12],
            ],
            2.5
          ),
          poly(
            [
              [-11, 11.5],
              [11, 11.5],
              [8, 19.5],
              [-8, 19.5],
            ],
            2
          )
        ),
        -11,
        11,
        1.5
      )
    );
    k.add(
      "steel",
      cylZ(2.8, -15, 14.6, 0, -2.2, 12),
      cylZ(7.4, -24, -13.6, 0, -2.2, 18),
      ridgesZ(7.4, -24, -15, 14, 0, -2.2),
      prismZ(4, 13.2, 16.4, 6, 0, -2.2)
    );
  } else {
    // battery cap on the right, brightness buttons on top
    k.add(
      "black",
      cylZ(8.4, 13, 15.5, 9, CY, 24),
      cylZ(7.6, 15.5, 19.5, 9, CY, 24)
    );
    k.add("steel", box(3.5, 14.5, CY - 0.6, CY + 0.6, 19.4, 19.9));
    k.add("black", rbox(0, 20, CY + 13.5, CY + 16.6, -8, 8, 1.2));
    k.add(
      "rubber",
      rbox(1.5, 9.5, CY + 16.2, CY + 17.6, -6, 6, 0.6),
      rbox(10.5, 18.5, CY + 16.2, CY + 17.6, -6, 6, 0.6)
    );
    // skeletonised riser
    k.add(
      "black",
      jaw(38, 6),
      extrudeXY(
        withHoles(
          poly(
            [
              [-19, 5.5],
              [19, 5.5],
              [17, 24],
              [-17, 24],
            ],
            2
          ),
          slot(0, 14.5, 20, 7)
        ),
        -9.5,
        9.5,
        1.2
      ),
      rbox(-20, 20, 20.5, 24, -14, 14, 1.2)
    );
    k.add("steel", crossBolt(0));
  }

  k.add("glass", lens(12.6, 28), lens(12.6, -28));
  k.add("red", dot(-27.3));
  return { geo: k.build(), span: t2 ? [-22, 22] : [-19, 19] };
}

function eotechExps3(): AccessoryModel {
  const k = new Kit();
  k.add(
    "black",
    jaw(72, 6.5),
    rbox(-48, 48, 5.5, 24, -24, 24, 3),
    // transverse battery compartment across the front
    cylZ(9.6, -26, 25, 40.5, 15.4, 24),
    // window housing
    extrudeZY(
      withHoles(rect(-19, 19, 22, 57, 3), rect(-15, 15, 27.5, 50.5, 2.5)),
      -32,
      14,
      1
    ),
    // protective hood standing off the housing
    extrudeZY(
      poly(
        [
          [-25, 22],
          [-21.6, 22],
          [-21.6, 60.6],
          [21.6, 60.6],
          [21.6, 22],
          [25, 22],
          [25, 64],
          [-25, 64],
        ],
        2.5
      ),
      -30,
      16,
      1
    ),
    rbox(-26, 12, 63.4, 65.2, -13, -6, 0.8),
    rbox(-26, 12, 63.4, 65.2, 6, 13, 0.8)
  );
  const cheek = extrudeXY(
    poly(
      [
        [-42, 22],
        [-32, 62],
        [18, 62],
        [30, 22],
      ],
      3
    ),
    21.8,
    25,
    0.8
  );
  k.add("black", cheek, mirrorZ(cheek));
  for (const z of [24.8, -25.8]) {
    k.add(
      "steel",
      cylZ(2.2, z, z + 1, -31, 29, 10),
      cylZ(2.2, z, z + 1, 20, 29, 10)
    );
  }
  // battery cap
  k.add(
    "black",
    cylZ(10.2, 25, 29.5, 40.5, 15.4, 24),
    ridgesZ(10.2, 25.6, 29.5, 16, 40.5, 15.4)
  );
  k.add("steel", box(34.5, 46.5, 14.8, 16, 29.4, 29.9));
  k.add("steel", qdLever(-24, 12, -1), prismZ(4.2, 13.2, 16.8, 6, -6, -2.2));
  // side buttons
  k.add(
    "rubber",
    rbox(-43, -34, 9.5, 19, -25.8, -23.6, 1),
    rbox(-32, -23, 9.5, 19, -25.8, -23.6, 1),
    rbox(-21, -12, 9.5, 19, -25.8, -23.6, 1)
  );
  k.add(
    "glass",
    box(-31.4, -30.7, 27.5, 50.5, -15, 15),
    box(12.6, 13.3, 27.5, 50.5, -15, 15)
  );
  k.add("red", ring(-30.3, 5.6), dot(-30.3, 0.8));
  return { geo: k.build(), span: [-36, 36] };
}

function trijiconMro(): AccessoryModel {
  const k = new Kit();
  k.add(
    "black",
    // body flaring to the big objective
    latheX(
      [
        [-33, 11.6],
        [-33, 14.4],
        [-32, 15.2],
        [-27, 15.2],
        [-26, 14.4],
        [-18, 14.6],
        [-4, 16.5],
        [12, 19.2],
        [20, 21],
        [31.5, 21],
        [33, 20.2],
        [33, 17.6],
        [14, 17.6],
        [-14, 11.6],
        [-33, 11.6],
      ],
      CY
    ),
    rbox(-19, 19, 20.5, 26, -14.5, 14.5, 1.5),
    // brightness dial on top
    cylY(11.4, CY + 13.5, CY + 18.2, -6, 0, 28),
    cylY(12.4, CY + 18, CY + 22.5, -6, 0, 20),
    ridgesY(12.4, CY + 18.5, CY + 22.5, 16, -6),
    // flush adjusters: elevation on top, windage on the right
    cylY(4.6, CY + 18, CY + 21.4, 19, 0, 12),
    cylZ(4.6, 18, 21.4, 19, CY, 12),
    // mount
    jaw(40, 6),
    rbox(-20, 20, 5.5, 10, -14, 14, 1.2),
    extrudeXY(
      withHoles(
        poly(
          [
            [-17, 9],
            [17, 9],
            [13, 22],
            [-13, 22],
          ],
          2
        ),
        slot(0, 15.5, 14, 5)
      ),
      -10,
      10,
      1.2
    )
  );
  k.add("white", box(-6.6, -5.4, CY + 22.4, CY + 22.8, 4, 11));
  k.add(
    "steel",
    crossBolt(-10),
    crossBolt(10),
    box(15.5, 22.5, CY + 21.3, CY + 21.7, -0.6, 0.6),
    box(15.5, 22.5, CY - 0.6, CY + 0.6, 21.3, 21.7),
    screwUp(-15, 25.8, 11),
    screwUp(15, 25.8, 11),
    screwUp(-15, 25.8, -11),
    screwUp(15, 25.8, -11)
  );
  k.add("glass", lens(17.6, 30), lens(11.6, -30));
  k.add("red", dot(-29.3));
  return { geo: k.build(), span: [-20, 20] };
}

/* ------------------------------------------------------------------ */
/* magnified optics                                                    */
/* ------------------------------------------------------------------ */

function trijiconAcog(): AccessoryModel {
  const k = new Kit();
  k.add(
    "black",
    latheX(
      [
        [-60, 0],
        [-60, 12.5],
        [-73, 12.5],
        [-73, 15.5],
        [-72, 16.5],
        [-58, 16.5],
        [-56, 15],
        [-45, 14.5],
        [4, 14.5],
        [22, 20],
        [26, 20.8],
        [72, 20.8],
        [74, 20],
        [74, 17.2],
        [58, 17.2],
        [58, 0],
      ],
      CY,
      0,
      44
    ),
    // forged prism housing
    rbox(-44, 8, 23, 56.5, -15.5, 15.5, 5, 3),
    // adjuster caps
    cylY(8, CY + 17, CY + 19, -18, 0, 20),
    cylY(7.2, CY + 19, CY + 24, -18, 0, 16),
    ridgesY(7.2, CY + 19.5, CY + 24, 12, -18),
    cylZ(8, 15, 17, -18, CY + 3, 20),
    cylZ(7.2, 17, 22, -18, CY + 3, 16),
    ridgesZ(7.2, 17.5, 22, 12, -18, CY + 3),
    // fibre optic housing along the top of the objective
    rbox(-8, 64, 54.5, 61.2, -6, 6, 2.5),
    // flat-top base
    jaw(92, 6),
    rbox(-46, 46, 5.5, 11, -14, 14, 1.5),
    extrudeXY(
      withHoles(
        poly(
          [
            [-44, 10],
            [40, 10],
            [30, 25],
            [-40, 25],
          ],
          2
        ),
        slot(-6, 17, 40, 6)
      ),
      -7.5,
      7.5,
      1.2
    )
  );
  k.add("rubber", tubeX(17.3, 12.6, -75, -61, CY, 0, 36));
  k.add("red", rbox(-3, 60, 60.2, 63.2, -3.4, 3.4, 1.5));
  // thumbscrews on the shooter's left
  for (const x of [-27, 27]) {
    k.add(
      "steel",
      cylZ(2.8, -15, 14.6, x, -2.2, 12),
      cylZ(8.4, -27, -14, x, -2.2, 20),
      ridgesZ(8.4, -27, -16, 14, x, -2.2),
      prismZ(4, 13.2, 16.4, 6, x, -2.2)
    );
  }
  k.add(
    "lensDark",
    cylX(17.1, 58.2, 58.9, CY, 0, 28),
    cylX(12.4, -60.9, -60.2, CY, 0, 28)
  );
  k.add("glass", lens(17.2, 71.5), lens(12.5, -71));
  return { geo: k.build(), span: [-46, 46] };
}

function vortexRazorLpvo(): AccessoryModel {
  const k = new Kit();
  const xs = 27; // turret saddle centre
  // scope body: ocular bell, 30 mm tube, straight objective
  k.add(
    "black",
    latheX(
      [
        [-95, 0],
        [-95, 17.5],
        [-108, 17.5],
        [-108, 21],
        [-106.5, 22],
        [-93, 22],
        [-91, 21.2],
        [-72, 21.2],
        [-70.5, 22.4],
        [-57, 22.4],
        [-55.5, 21],
        [-51, 21],
        [-40, 15],
        [118, 15],
        [122, 16.6],
        [157.5, 16.6],
        [159, 15.8],
        [159, 13.2],
        [142, 13.2],
        [142, 0],
      ],
      CY,
      0,
      44
    ),
    ridgesX(22.4, -70, -57.5, 24),
    // throw lever on the magnification ring
    rotX(rbox(-66.5, -61, CY + 21.5, CY + 36, -2.6, 2.6, 1.2), -55, [0, CY, 0]),
    // turret saddle
    rbox(xs - 16, xs + 16, CY - 17.5, CY + 17.5, -17.5, 17.5, 7, 3),
    // elevation
    cylY(11.5, CY + 16, CY + 21, xs, 0, 28),
    cylY(13, CY + 21, CY + 33, xs, 0, 24),
    ridgesY(13, CY + 24, CY + 33, 20, xs),
    // windage
    cylZ(11.5, 16, 21, xs, CY, 28),
    cylZ(13, 21, 31, xs, CY, 24),
    ridgesZ(13, 24, 31, 20, xs, CY),
    // illumination
    cylZ(10, -23, -16, xs, CY, 24),
    cylZ(11.5, -30, -23, xs, CY, 20),
    ridgesZ(11.5, -30, -24, 16, xs, CY)
  );
  k.add("rubber", tubeX(22.7, 17.6, -109.5, -96, CY, 0, 40));
  k.add(
    "white",
    box(xs - 0.6, xs + 0.6, CY + 21.2, CY + 23.6, 12.8, 13.3),
    box(xs - 0.6, xs + 0.6, CY - 0.6, CY + 0.6, 30.9, 31.3)
  );

  // one-piece cantilever mount
  k.add(
    "black",
    jaw(95, 6.5),
    extrudeXY(
      withHoles(
        poly(
          [
            [-47.5, 6.5, 0],
            [47.5, 6.5, 0],
            [71, 18],
            [71, 30, 0],
            [53, 30, 0],
            [53, 21.5],
            [1, 21.5],
            [1, 30, 0],
            [-17, 30, 0],
            [-17, 21],
            [-47.5, 12.5],
          ],
          2
        ),
        slot(26, 14, 34, 5.5),
        slot(-24, 11.5, 18, 4)
      ),
      -9,
      9,
      1
    )
  );
  for (const [x0, x1] of [
    [-17, 1],
    [53, 71],
  ]) {
    k.add("black", tubeX(19.6, 15, x0, x1, CY, 0, 36));
    for (const side of [1, -1]) {
      const za = side * 17;
      const zb = side * 24;
      k.add(
        "black",
        rbox(x0, x1, CY - 3, CY + 3, Math.min(za, zb), Math.max(za, zb), 1)
      );
      k.add(
        "steel",
        screwUp(x0 + 4.5, CY + 2.9, side * 21, 1.9),
        screwUp(x1 - 4.5, CY + 2.9, side * 21, 1.9)
      );
    }
  }
  k.add("steel", crossBolt(-30, 5), crossBolt(30, 5));

  k.add(
    "lensDark",
    cylX(17.4, -95.9, -95.2, CY, 0, 28),
    cylX(13.1, 142.2, 142.9, CY, 0, 28)
  );
  k.add("glass", lens(17.5, -104), lens(13.2, 156));
  return { geo: k.build(), span: [-47.5, 47.5] };
}

/* ------------------------------------------------------------------ */
/* magnifiers                                                          */
/* ------------------------------------------------------------------ */

/**
 * 3x magnifier on a flip-to-side mount. The mount grips the front of the
 * tube and the eyepiece overhangs to the rear, so the magnifier can sit close
 * behind a red dot.
 */
function magnifier(variant: "hm3x" | "g33"): AccessoryModel {
  const k = new Kit();
  if (variant === "hm3x") {
    k.add(
      "black",
      latheX(
        [
          [-74, 0],
          [-74, 13.6],
          [-88, 13.6],
          [-88, 16.4],
          [-66, 16.4],
          [-64, 17.4],
          [-52, 17.4],
          [-50, 16.6],
          [13, 16.6],
          [14.5, 15.6],
          [19, 15.6],
          [20, 14.8],
          [20, 12.6],
          [8, 12.6],
          [8, 0],
        ],
        CY
      ),
      ridgesX(17.4, -64, -52, 20),
      // slotted adjusters
      cylY(4.4, CY + 16, CY + 19.6, -30, 0, 12),
      cylZ(4.4, 16, 19.6, -30, CY, 12),
      // flip mount: base, hinge on the right, ring
      jaw(36, 6.5),
      rbox(-18, 18, 5.5, 13, -14, 19, 2),
      cylX(5, -18.5, 18.5, 13, 18.5, 16),
      rbox(-14, 14, 12, 23, -12, 17, 2.5),
      tubeX(20.6, 16.6, -12, 12, CY, 0, 36),
      rbox(-12, 12, CY + 19.5, CY + 26, -4.6, 4.6, 1.2)
    );
    k.add("rubber", tubeX(18.8, 13.7, -92, -74, CY, 0, 36));
    k.add(
      "steel",
      qdLever(-16, 12, -1),
      prismZ(4.2, 13.2, 16.8, 6, -6, -2.2),
      cylX(2.2, -19.6, 19.6, 13, 18.5, 10),
      cylZ(2, -5.6, 5.6, 0, CY + 23, 8),
      rbox(-8, 8, 14, 20, -15.4, -11.8, 1),
      box(-33.2, -26.8, CY + 19.5, CY + 19.9, -0.6, 0.6),
      box(-33.2, -26.8, CY - 0.6, CY + 0.6, 19.5, 19.9)
    );
    k.add(
      "lensDark",
      cylX(12.5, 8.2, 8.9, CY, 0, 28),
      cylX(13.5, -74.9, -74.2, CY, 0, 28)
    );
    k.add("glass", lens(12.6, 18), lens(13.6, -86));
    return { geo: k.build(), span: [-18, 18] };
  }

  // G33: shorter, fatter, with a faceted adjuster housing and a blockier mount
  k.add(
    "black",
    latheX(
      [
        [-64, 0],
        [-64, 14],
        [-78, 14],
        [-78, 17.5],
        [-58, 17.5],
        [-56, 18.6],
        [14, 18.6],
        [15.5, 17.2],
        [19, 17.2],
        [20, 16.4],
        [20, 13.6],
        [8, 13.6],
        [8, 0],
      ],
      CY
    ),
    prismX(21.4, -50, -18, 8, CY, 0),
    cylY(4.6, CY + 19, CY + 21.8, -34, 0, 12),
    cylZ(4.6, 19, 21.8, -34, CY, 12),
    // switch-to-side mount: hinge on the left, lever on the right
    jaw(36, 6.5),
    rbox(-18, 18, 5.5, 15, -19, 15, 2.5),
    cylX(5.6, -18.5, 18.5, 15, -18.5, 16),
    rbox(-16, 16, 13.5, 24, -17, 13, 3),
    tubeX(22.4, 18.5, -14, 14, CY, 0, 36),
    rbox(-14, 14, CY + 21, CY + 27, -7, 7, 1.4)
  );
  k.add("rubber", tubeX(19.8, 14.1, -84, -62, CY, 0, 36));
  k.add(
    "steel",
    qdLever(-16, 12, 1),
    prismZ(4.2, -16.8, -13.2, 6, -6, -2.2),
    cylX(2.4, -19.6, 19.6, 15, -18.5, 10),
    cylZ(2, -8, 8, -8, CY + 24, 8),
    cylZ(2, -8, 8, 8, CY + 24, 8),
    rbox(-7, 7, 16, 22, 11.6, 15.2, 1),
    box(-37.2, -30.8, CY + 21.7, CY + 22.1, -0.6, 0.6),
    box(-37.2, -30.8, CY - 0.6, CY + 0.6, 21.7, 22.1)
  );
  k.add(
    "lensDark",
    cylX(13.5, 8.2, 8.9, CY, 0, 28),
    cylX(13.9, -64.9, -64.2, CY, 0, 28)
  );
  k.add("glass", lens(13.6, 18), lens(14, -76));
  return { geo: k.build(), span: [-18, 18] };
}

/* ------------------------------------------------------------------ */
/* iron sights                                                         */
/* ------------------------------------------------------------------ */

/**
 * Folding sight. The upright is modelled deployed, then swung down about its
 * hinge for the stowed variant: front sights fold back, rear sights fold
 * forward, so the pair lie towards each other.
 */
function flipSight(
  kind: "mbus" | "pro",
  which: "front" | "rear",
  folded: boolean
): AccessoryModel {
  const k = new Kit();
  const pro = kind === "pro";
  const body: MatKey = pro ? "steel" : "polymer";
  const rear = which === "rear";
  const dir = rear ? -1 : 1; // which end of the base carries the hinge

  const half = pro ? 16 : 18.5;
  const deck = pro ? 4.5 : 9.5;
  const hingeX = dir * (pro ? 15 : 16);
  const hingeY = pro ? 5.2 : 9;
  const thick = pro ? 3 : 7;
  const xa = hingeX - thick / 2;
  const xb = hingeX + thick / 2;
  const pivot: Vec3 = [hingeX, hingeY, 0];
  const swing = (g: Geo): Geo => (folded ? rotZ(g, rear ? -90 : 90, pivot) : g);

  // base
  k.add(body, jaw(half * 2, deck));
  k.add("steel", crossBolt(0, pro ? 3.4 : 4.2));
  if (pro) {
    k.add(
      "steel",
      cylZ(2.6, -10, 10, hingeX, hingeY, 10),
      cylZ(3, 13.2, 15, 0, -2.2, 6)
    );
  } else {
    k.add(
      "polymer",
      rbox(-half, half, 8, 11, -11.5, 11.5, 1.5),
      cylZ(3.6, -12.5, 12.5, hingeX, hingeY, 14),
      // release paddle
      rbox(-8, 8, 3, 9, -15.6, -13, 1)
    );
  }

  if (rear) {
    const outline = pro
      ? poly(
          [
            [-9.5, 4],
            [9.5, 4],
            [9.5, 22],
            [10.8, 25],
            [10.8, 40.6],
            [8.5, 42.8],
            [-8.5, 42.8],
            [-10.8, 40.6],
            [-10.8, 25],
            [-9.5, 22],
          ],
          1.2
        )
      : poly(
          [
            [-11.5, 9],
            [11.5, 9],
            [10, 27],
            [11.5, 31],
            [11.5, 43],
            [9.5, 45],
            [-9.5, 45],
            [-11.5, 43],
            [-11.5, 31],
            [-10, 27],
          ],
          1.5
        );
    const w = pro ? 6.5 : 7.5;
    const y0 = pro ? 27.5 : 28.5;
    const y1 = pro ? 40.6 : 42.5;
    k.add(
      body,
      swing(
        extrudeZY(
          withHoles(outline, rect(-w, w, y0, y1, pro ? 1.5 : 2)),
          xa,
          xb,
          pro ? 0.5 : 1.2
        )
      )
    );
    // aperture leaf
    k.add(
      body,
      swing(
        extrudeZY(
          withHoles(rect(-w, w, y0, y1), circle(0, IRON, pro ? 2 : 2.6)),
          hingeX - (pro ? 0.7 : 1.1),
          hingeX + (pro ? 0.7 : 1.1)
        )
      )
    );
    // windage knob(s)
    const knobY = pro ? 24.5 : 27;
    const kr = pro ? 2.6 : 4;
    const kz = pro ? 10.8 : 11.5;
    k.add(body, swing(cylZ(kr, kz, kz + (pro ? 3 : 4), hingeX, knobY, 12)));
    if (pro) k.add(body, swing(cylZ(kr, -kz - 3, -kz, hingeX, knobY, 12)));
  } else {
    const outline = pro
      ? poly(
          [
            [-8, 4],
            [8, 4],
            [8, 21],
            [9.8, 25],
            [9.8, 43],
            [6.4, 43],
            [5, 32.5],
            [-5, 32.5],
            [-6.4, 43],
            [-9.8, 43],
            [-9.8, 25],
            [-8, 21],
          ],
          1
        )
      : poly(
          [
            [-10, 9],
            [10, 9],
            [9, 25],
            [11, 29],
            [11, 44],
            [7, 44],
            [5.5, 33],
            [-5.5, 33],
            [-7, 44],
            [-11, 44],
            [-11, 29],
            [-9, 25],
          ],
          1.2
        );
    k.add(body, swing(extrudeZY(outline, xa, xb, pro ? 0.5 : 1.2)));
    // elevation wheel and the post itself
    const base = pro ? 30.5 : 31;
    k.add(
      "steel",
      swing(cylY(pro ? 2.4 : 3, base, base + 2.2, hingeX, 0, 10)),
      swing(
        box(
          hingeX - (pro ? 0.5 : 0.9),
          hingeX + (pro ? 0.5 : 0.9),
          base,
          IRON,
          -0.9,
          0.9
        )
      )
    );
  }
  return { geo: k.build(), span: [-half, half] };
}

function fixedFront(): AccessoryModel {
  const k = new Kit();
  const ear = extrudeXY(
    poly(
      [
        [-7.5, 27],
        [7.5, 27],
        [8.5, 39],
        [4, 45],
        [-4, 45],
        [-8.5, 39],
      ],
      2
    ),
    5.2,
    9.5,
    0.8
  );
  k.add(
    "black",
    jaw(30, 7),
    extrudeXY(
      poly(
        [
          [-15, 6.5],
          [15, 6.5],
          [9, 20],
          [7.5, 30],
          [-7.5, 30],
          [-9, 20],
        ],
        2
      ),
      -9.5,
      9.5,
      1.5
    ),
    ear,
    mirrorZ(ear)
  );
  k.add(
    "steel",
    crossBolt(0),
    cylY(4.2, 29.6, 31.6, 0, 0, 14),
    ridgesY(4.2, 29.8, 31.4, 10, 0, 0, 1, 0.5),
    cylY(1.15, 31, IRON, 0, 0, 10)
  );
  return { geo: k.build(), span: [-15, 15] };
}

function fixedRear(): AccessoryModel {
  const k = new Kit();
  const wing = extrudeXY(
    poly(
      [
        [-11, 19],
        [10, 19],
        [10, 38],
        [5, 45],
        [-5, 45],
        [-11, 38],
      ],
      2.5
    ),
    8.2,
    12.5,
    0.8
  );
  k.add(
    "black",
    jaw(34, 7),
    rbox(-15, 15, 6.5, 21, -12.5, 12.5, 2.5),
    wing,
    mirrorZ(wing)
  );
  k.add(
    "steel",
    crossBolt(0),
    // aperture leaf between the wings
    extrudeZY(
      withHoles(rect(-8.2, 8.2, 20, 43, 1), circle(0, IRON, 2.1)),
      -2.5,
      -0.5
    ),
    // windage knob
    cylZ(7, 12.5, 19.5, -1.5, 28, 18),
    ridgesZ(7, 13.5, 19.5, 14, -1.5, 28),
    cylZ(2.4, -14, -12.5, -1.5, 28, 8)
  );
  return { geo: k.build(), span: [-17, 17] };
}

/* ------------------------------------------------------------------ */

export const OPTICS: Record<string, AccessoryBuilder> = {
  "holosun-510c": holosun510c,
  "holosun-403b": () => microDot("403b"),
  "eotech-exps3": eotechExps3,
  "aimpoint-t2": () => microDot("t2"),
  "trijicon-mro": trijiconMro,
  "trijicon-acog": trijiconAcog,
  "vortex-razor-lpvo": vortexRazorLpvo,
  "holosun-hm3x": () => magnifier("hm3x"),
  "eotech-g33": () => magnifier("g33"),
  "mbus-front": () => flipSight("mbus", "front", false),
  "mbus-rear": () => flipSight("mbus", "rear", false),
  "mbus-front-folded": () => flipSight("mbus", "front", true),
  "mbus-rear-folded": () => flipSight("mbus", "rear", true),
  "mbuspro-front": () => flipSight("pro", "front", false),
  "mbuspro-rear": () => flipSight("pro", "rear", false),
  "mbuspro-front-folded": () => flipSight("pro", "front", true),
  "mbuspro-rear-folded": () => flipSight("pro", "rear", true),
  "fixed-front": fixedFront,
  "fixed-rear": fixedRear,
};
