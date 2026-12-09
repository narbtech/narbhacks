/**
 * Rimfire semi-automatic rifle geometry (Ruger 10/22 pattern).
 *
 * Datum: x = 0 is the front face of the receiver (where the barrel enters),
 * the bore is y = 0 / z = 0, +X to the muzzle, +Z the shooter's right. The
 * barrel's breech face (and the bolt face) is at x = RF.BREECH, so a barrel of
 * L inches ends at x = L * 25.4 + RF.BREECH. The top of the receiver's
 * Picatinny scope base is y = RF.RAIL_TOP.
 *
 * Stand-in models with plausible proportions (about 940 mm overall on the
 * 18.5 inch carbine), not dimensional CAD of any product.
 */
import * as THREE from "three";
import type { AccessoryModel } from "./accessories";
import {
  arc,
  box,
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
  memo,
  merge,
  mirrorZ,
  norm,
  type PartGeo,
  type Pt,
  picatinny,
  poly,
  prismX,
  prismZ,
  railClamp,
  rbox,
  rotX,
  rotZ,
  slot,
  sphere,
  tr,
  tubeX,
  type Vec3,
  withHoles,
} from "./kit";
import { realOr } from "./real/core";
import { realBand } from "./real/rimfire";

type Geo = THREE.BufferGeometry;
type P3 = Pt | [number, number, number];

export const RF = {
  REC_X0: -186,
  REC_BOTTOM: -21,
  REC_HALF: 14,
  /** top of the scope base rail */
  RAIL_TOP: 30,
  RAIL_X0: -180,
  RAIL_X1: -10,
  /** scope base slots are centred on x = RAIL_PHASE + n * 10 */
  RAIL_PHASE: 5,
  /** barrel breech / bolt face */
  BREECH: -20,
  /** where the stock's sides stop along the receiver */
  STOCK_LINE: -14,
  /** receiver cross pins: hammer pivot and trigger pivot */
  PIN_Y: -11,
  HAMMER_X: -104,
  TRIGGER_X: -136,
  BOLT_STOP: [-178, 2] as Pt,
  MAG_X0: -84,
  MAG_X1: -38,
  TAKEDOWN_X: -27,
  BOLT_HANDLE_X: -40,
  REAR_SIGHT_X: 95,
  BAND_X: 258,
  /** x of the bipod mount on the Hunter X-22's forend */
  BIPOD_X: 190,
  /** optical axis of the rimfire scope above the rail top */
  SCOPE_CY: 17,
  /** centre of the rear aperture above the rail top (and front post tip above the bore) */
  APERTURE_Y: 9,
};

/** Piecewise-linear lookup. */
function lerpTable(table: Pt[], x: number): number {
  if (x <= table[0][0]) return table[0][1];
  for (let i = 1; i < table.length; i++) {
    const [x1, y1] = table[i];
    if (x <= x1) {
      const [x0, y0] = table[i - 1];
      return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
    }
  }
  return table[table.length - 1][1];
}

/* ------------------------------------------------------------------ */
/* barrels                                                             */
/* ------------------------------------------------------------------ */

export type BarrelStyle = "carbine" | "threaded" | "bull";

export const muzzleX = (lengthIn: number) => lengthIn * 25.4 + RF.BREECH;
/** Shoulder a muzzle device tightens against on the threaded barrel. */
export const threadShoulderX = (lengthIn: number) => muzzleX(lengthIn) - 13;
export const BULL_R = 11.7;

/** Outside radius of the tapered carbine contour at x. */
export function taperR(x: number): number {
  return lerpTable(
    [
      [40, 11.7],
      [300, 8.4],
      [480, 8.0],
    ],
    x
  );
}

export function barrelRadius(style: BarrelStyle, x: number): number {
  return style === "bull" ? BULL_R : taperR(x);
}

/** Front sight position on a barrel that has sight dovetails. */
export function frontSightX(style: BarrelStyle, lengthIn: number): number {
  return style === "threaded"
    ? threadShoulderX(lengthIn) - 24
    : muzzleX(lengthIn) - 24;
}

function flutedSection(r: number, depth: number, flutes: number): THREE.Shape {
  const pts: Pt[] = [];
  const n = flutes * 16;
  const half = Math.PI / flutes / 1.6;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    // distance to the nearest flute centre (flutes start half a pitch off top dead centre)
    const pitch = (Math.PI * 2) / flutes;
    const rel = (((a - pitch / 2) % pitch) + pitch) % pitch;
    const d = Math.min(rel, pitch - rel);
    const f = d < half ? 1 - (d / half) ** 2 : 0;
    const rr = r - depth * f;
    pts.push([Math.cos(a) * rr, Math.sin(a) * rr]);
  }
  return poly(pts);
}

export function barrel(
  style: BarrelStyle,
  lengthIn: number,
  mat: MatKey
): PartGeo {
  const mx = muzzleX(lengthIn);
  const k = new Kit();
  const shank: Pt[] = [
    [RF.BREECH, 2.9],
    [RF.BREECH, 11.2],
    [-1, 11.2],
    [-1, BULL_R],
  ];
  if (style === "bull") {
    const f0 = 46;
    const f1 = mx - 44;
    k.add(
      mat,
      latheX(
        [...shank, [f0 + 0.5, BULL_R], [f0 + 0.5, 2.9], [RF.BREECH, 2.9]],
        0,
        0,
        48
      ),
      extrudeZY(flutedSection(BULL_R, 1.9, 6), f0, f1),
      latheX(
        [
          [f1 - 0.5, 2.9],
          [f1 - 0.5, BULL_R],
          [mx - 1.6, BULL_R],
          [mx, 10.2],
          [mx, 5.2],
          [mx - 2.5, 3.6],
          [mx - 2.5, 2.9],
          [f1 - 0.5, 2.9],
        ],
        0,
        0,
        48
      )
    );
    return k.build();
  }
  const end = style === "threaded" ? threadShoulderX(lengthIn) : mx;
  const outside: Pt[] = [[40, 11.7]];
  for (const x of [120, 200, 300, 400])
    if (x < end - 2) outside.push([x, taperR(x)]);
  const rEnd = taperR(end);
  const tail: Pt[] =
    style === "threaded"
      ? [
          [end, rEnd],
          [end, 6.35],
          [mx - 0.6, 6.35],
          [mx, 5.7],
          [mx, 2.9],
        ]
      : [
          [mx - 1, rEnd],
          [mx, rEnd - 0.9],
          [mx, 5.4],
          [mx - 1.8, 3.4],
          [mx - 1.8, 2.9],
        ];
  k.add(
    mat,
    latheX([...shank, ...outside, ...tail, [RF.BREECH, 2.9]], 0, 0, 48)
  );
  if (style === "threaded") {
    // thread crests, so the threads read at a glance
    for (let x = end + 1.2; x < mx - 1; x += 1.6) {
      k.add(mat, cylX(6.6, x, x + 0.6, 0, 0, 28));
    }
  }
  return k.build();
}

export function threadProtector(): PartGeo {
  const k = new Kit().add(
    "steel",
    latheX(
      [
        [0, 6.4],
        [0, 8.6],
        [12.4, 8.6],
        [13.2, 7.8],
        [13.2, 3.4],
        [12.2, 3.4],
        [12.2, 6.4],
        [0, 6.4],
      ],
      0,
      0,
      32
    )
  );
  for (let i = 0; i < 18; i++) {
    k.add("steel", rotX(box(1.6, 11, 8.3, 8.95, -0.45, 0.45), (i * 360) / 18));
  }
  return k.build();
}

/* ------------------------------------------------------------------ */
/* receiver & action                                                   */
/* ------------------------------------------------------------------ */

export function receiver(): PartGeo {
  const section = poly(
    [
      [-RF.REC_HALF, RF.REC_BOTTOM, 1.5],
      [RF.REC_HALF, RF.REC_BOTTOM, 1.5],
      [RF.REC_HALF, 5, 0],
      ...arc(0, 5, RF.REC_HALF, 0, 180, 18).slice(1, -1),
      [-RF.REC_HALF, 5, 0],
    ],
    0
  );
  let body = extrudeZY(section, RF.REC_X0, 0, 1.6, 2);
  // ejection port, and the bolt-handle slot beneath it cut only through the
  // wall so the guide rods behind it stay hidden
  const port = extrudeXY(
    poly(
      [
        [-62, 13],
        [-24, 13],
        [-24, -1],
        [-62, -1],
      ],
      1.2
    ),
    4.5,
    22
  );
  const handleSlot = box(-112, -28, -7, -0.4, 9.6, 22);
  body = cut(
    body,
    merge([
      port,
      // open underside for the trigger group and magazine
      box(RF.REC_X0 + 2, -12, RF.REC_BOTTOM - 1, -9.5, -10.6, 10.6),
      // the back of the receiver rolls down to the stock in a generous radius
      extrudeXY(
        poly([
          [RF.REC_X0 - 4, 4],
          [RF.REC_X0 - 4, 30],
          [RF.REC_X0 + 14, 30],
          ...arc(RF.REC_X0 + 14, 4, 15.5, 90, 180, 12).slice(1),
        ]),
        -20,
        20
      ),
    ]),
    handleSlot
  );
  const k = new Kit().add("metal", body);
  // pin bosses where the cross pins pass, flush rings that read as holes
  for (const x of [RF.HAMMER_X, RF.TRIGGER_X, RF.BOLT_STOP[0]]) {
    const y = x === RF.BOLT_STOP[0] ? RF.BOLT_STOP[1] : RF.PIN_Y;
    k.add(
      "metal",
      cylZ(3.6, -RF.REC_HALF - 0.25, RF.REC_HALF + 0.25, x, y, 20)
    );
  }
  return k.build();
}

export function scopeBase(): PartGeo {
  const saddle = poly([
    [-7.8, 21.5],
    [7.8, 21.5],
    ...arc(0, 5, 13.7, 55.3, 124.7, 10),
  ]);
  const k = new Kit().add(
    "black",
    picatinny(RF.RAIL_X0, RF.RAIL_X1, RF.RAIL_TOP, {
      phase: RF.RAIL_PHASE,
      neck: 8.5,
    }),
    extrudeZY(saddle, RF.RAIL_X0, RF.RAIL_X1)
  );
  for (const x of [-165, -125, -65, -25]) {
    k.add("steel", cylY(2.5, RF.RAIL_TOP - 3.6, RF.RAIL_TOP - 2.9, x, 0, 14));
  }
  return k.build();
}

export function vBlock(): PartGeo {
  const k = new Kit().add(
    "steel",
    extrudeZY(
      poly(
        [
          [-7, -21],
          [7, -21],
          [7, -14],
          [2.5, -11.2],
          [-2.5, -11.2],
          [-7, -14],
        ],
        0.8
      ),
      -14,
      -3,
      0.5
    )
  );
  for (const x of [-11, -6]) {
    k.add(
      "steel",
      cylY(2.6, -23.6, -21, x, 0, 14),
      cylY(1.5, -21, -15, x, 0, 10)
    );
  }
  return k.build();
}

export function bolt(): PartGeo {
  const k = new Kit().add(
    "steelBright",
    rbox(-80, RF.BREECH, -8, 12, -9, 9, 1.8, 2),
    // cocking ramp on the underside that rides over the hammer
    rbox(-80, -58, -9.4, -7, -5, 5, 1)
  );
  k.add(
    "steel",
    // extractor on the right of the bolt face
    rbox(-34, RF.BREECH + 0.6, 1, 6, 8.6, 10.2, 0.6),
    // firing pin tail at the rear and its retaining pin
    cylX(1.6, -83, -79.5, 2, 0, 12),
    cylZ(1.1, -9.4, 9.4, -70, 9, 10)
  );
  return k.build();
}

export function boltHandle(extended: boolean): PartGeo {
  const x = RF.BOLT_HANDLE_X;
  const k = new Kit().add(
    "steel",
    // slide plate inside the receiver that carries the guide rods
    rbox(x - 8, x + 7, -6.6, -1.4, 5, 12.4, 0.6)
  );
  if (extended) {
    k.add(
      "steel",
      cylZ(2.8, 12, 30, x, -4, 16),
      rbox(x - 6, x + 6, -6.8, -1.2, 12, 18, 1.6)
    );
    k.add(
      "black",
      latheZ(
        [
          [29, 0],
          [29, 5.2],
          [30.5, 6.6],
          [42, 6.6],
          [43.5, 5],
          [43.5, 0],
        ],
        x,
        -4
      )
    );
    for (let z = 32; z < 41.5; z += 2.2) {
      k.add("black", cylZ(6.95, z, z + 0.9, x, -4, 24));
    }
  } else {
    // flat tab with a rounded end, flared towards the knob
    k.add(
      "steel",
      extrudeXZ(
        poly(
          [
            [x - 5.5, 14, 0],
            [x + 5.5, 14, 0],
            [x + 7.5, 28, 4],
            [x - 7.5, 28, 4],
          ],
          0
        ),
        -6.8,
        -1.2,
        1,
        2
      )
    );
  }
  return k.build();
}

/** Solid of revolution about Z: [z, radius] points. */
function latheZ(pts: Pt[], x: number, y: number): Geo {
  const g = latheX(pts, 0, 0, 28);
  g.rotateY(-Math.PI / 2);
  return tr(g, x, y, 0);
}

export function recoilSprings(): PartGeo {
  const k = new Kit();
  const x0 = RF.BOLT_HANDLE_X - 4;
  const x1 = RF.BOLT_STOP[0] + 4;
  for (const y of [-1.8, -6.2]) {
    k.add("steelBright", cylX(1.05, x1, x0, y, 6.8, 10));
    k.add("steel", helixX(2.1, 0.42, x1 + 4, x0 - 4, 15, y, 6.8));
  }
  // rear plate that bears against the bolt stop pin
  k.add("steel", rbox(x1 - 2, x1 + 1, -8.8, 0.8, 4.8, 8.8, 0.5));
  return k.build();
}

export function boltStopPin(): PartGeo {
  const [x, y] = RF.BOLT_STOP;
  return new Kit()
    .add("steel", cylZ(2.2, -RF.REC_HALF - 0.4, RF.REC_HALF + 0.4, x, y, 14))
    .build();
}

export function crossPins(): PartGeo {
  return new Kit()
    .add(
      "steel",
      cylZ(
        2.4,
        -RF.REC_HALF - 0.4,
        RF.REC_HALF + 0.4,
        RF.HAMMER_X,
        RF.PIN_Y,
        16
      ),
      cylZ(
        2.4,
        -RF.REC_HALF - 0.4,
        RF.REC_HALF + 0.4,
        RF.TRIGGER_X,
        RF.PIN_Y,
        16
      )
    )
    .build();
}

export function takedownScrew(): PartGeo {
  const x = RF.TAKEDOWN_X;
  const k = new Kit().add(
    "steel",
    cylY(2.8, -42.5, RF.REC_BOTTOM + 5, x, 0, 14),
    cylY(5.4, -45.2, -42.5, x, 0, 24, 5.4)
  );
  // screwdriver slot
  k.add("black", box(x - 4.6, x + 4.6, -45.5, -44.4, -0.6, 0.6));
  return k.build();
}

/* ------------------------------------------------------------------ */
/* trigger group                                                       */
/* ------------------------------------------------------------------ */

export type TriggerStyle = "factory" | "bx" | "tg2000" | "match" | "bolt";

export function triggerHousing(style: TriggerStyle): PartGeo {
  const mat: MatKey =
    style === "tg2000" ? "black" : style === "match" ? "aluminum" : "polymer";
  const body = extrudeXY(
    poly(
      [
        [-184, -9],
        [-88, -9],
        [-88, -30],
        [-184, -30],
      ],
      2
    ),
    -10,
    10,
    0.8
  );
  const guard = guardLoop();
  const k = new Kit().add(mat, body, guard);
  if (style === "tg2000" || style === "match") {
    // machined housing: lightening pockets along the flanks
    k.add(
      mat,
      ...[-170, -152].flatMap((x) => [
        rbox(x, x + 12, -26, -14, 9.4, 10.4, 1),
        rbox(x, x + 12, -26, -14, -10.4, -9.4, 1),
      ])
    );
  }
  return k.build();
}

/**
 * The trigger guard as a rolled loop: an oval section swept round a smooth
 * centreline, thick at the front post (which carries the safety) and slim
 * round the bow.
 */
function guardLoop(): Geo {
  const path = new THREE.CatmullRomCurve3(
    [
      [-100, -27],
      [-100, -38],
      [-102.5, -46.5],
      [-111, -51.8],
      [-130, -52.4],
      [-150, -52],
      [-162, -48],
      [-169, -41.5],
      [-171.5, -34],
      [-171.5, -27],
    ].map(([x, y]) => new THREE.Vector3(x, y, 0)),
    false,
    "centripetal"
  );
  const N = 44;
  const n = 16;
  const rings: Vec3[][] = [];
  for (let k = 0; k <= N; k++) {
    const u = k / N;
    const P = path.getPointAt(u);
    const T = path.getTangentAt(u);
    const nx = -T.y;
    const ny = T.x;
    // radial thickness: a solid post at the front, a slim rolled bow
    const a = u < 0.22 ? 5.6 - 2.9 * (u / 0.22) ** 2 : 2.7;
    const b = 5.2;
    const r: Vec3[] = [];
    for (let i = 0; i < n; i++) {
      const t = (i / n) * Math.PI * 2;
      const c = Math.cos(t);
      const sn = Math.sin(t);
      const cu = Math.sign(c) * Math.abs(c) ** 0.8;
      const sv = Math.sign(sn) * Math.abs(sn) ** 0.8;
      r.push([P.x + nx * a * cu, P.y + ny * a * cu, b * sv]);
    }
    rings.push(r);
  }
  return loft(rings);
}

export function trigger(style: TriggerStyle): PartGeo {
  const k = new Kit();
  if (style === "tg2000" || style === "match") {
    // straight, flat-faced blade with an over-travel screw behind it
    k.add(
      style === "match" ? "black" : "steelBright",
      extrudeXY(
        poly(
          [
            [-141, -9, 1],
            [-130, -9, 1],
            [-130, -30, 0],
            [-129.4, -46.5, 2],
            [-132.6, -48.6, 1.4],
            [-137.6, -48, 1.4],
            [-137.6, -30, 0],
            [-141, -22, 2],
          ],
          0
        ),
        -3.4,
        3.4,
        0.6
      )
    );
    k.add("steel", cylX(1.4, -141, -137.4, -37, 0, 10));
    return k.build();
  }
  const bx = style === "bx" || style === "bolt";
  const pts: P3[] = bx
    ? [
        [-141, -9],
        [-130, -9],
        [-129, -30],
        [-129.6, -39],
        [-133, -45.5],
        [-138.6, -48.6],
        [-142, -47.6],
        [-140.4, -41],
        [-138.6, -34],
        [-139, -28],
        [-141, -22],
      ]
    : [
        [-140, -9],
        [-131, -9],
        [-130.4, -30],
        [-131, -38],
        [-134, -44],
        [-138, -47.4],
        [-141, -46.8],
        [-139, -41],
        [-137.2, -35],
        [-137.6, -30],
        [-140, -22],
      ];
  k.add(
    bx ? "steelBright" : "black",
    extrudeXY(poly(pts, 1.4), bx ? -3.7 : -3, bx ? 3.7 : 3, 0.7, 2)
  );
  return k.build();
}

export function hammer(): PartGeo {
  const [px, py] = [RF.HAMMER_X, RF.PIN_Y];
  const k = new Kit().add(
    "steel",
    extrudeXY(
      withHoles(
        poly(
          [
            [px - 6, py - 6],
            [px + 4, py - 6],
            [px + 8, py + 2],
            [px + 20, py + 10],
            [px + 23, py + 16],
            [px + 18, py + 18],
            [px + 4, py + 8],
            [px - 6, py + 4],
          ],
          2
        ),
        poly(arc(px, py, 2.5, 0, 360, 14).slice(0, -1) as Pt[], 0)
      ),
      -3.6,
      3.6,
      0.6
    )
  );
  // hammer spring strut
  k.add(
    "steelBright",
    rotZ(cylX(1.2, px - 26, px - 4, py - 4, 0, 8), -12, [px, py - 4, 0])
  );
  k.add("steel", helixX(2.4, 0.5, px - 24, px - 8, 7, py - 4, 0));
  return k.build();
}

export function safety(): PartGeo {
  const x = -100;
  const y = -38.5;
  return new Kit()
    .add("steel", cylZ(2.9, -8.2, 8.2, x, y, 18))
    .add("redAnodized", cylZ(3.05, -8.3, -7, x, y, 18))
    .build();
}

export function magRelease(extended: boolean): PartGeo {
  const k = new Kit();
  const tip = extended ? -51 : -44;
  k.add(
    "steel",
    extrudeXY(
      poly(
        [
          [-91.6, -22],
          [-87.4, -22],
          [-87.4, tip + 3],
          [-89, tip],
          [extended ? -97.5 : -93.5, tip],
          [extended ? -97.5 : -93.5, tip + 2.6],
          [-91.6, tip + 3],
        ],
        0.8
      ),
      extended ? -4.2 : -2.4,
      extended ? 4.2 : 2.4,
      0.5
    )
  );
  return k.build();
}

/* ------------------------------------------------------------------ */
/* stocks                                                              */
/* ------------------------------------------------------------------ */

export type StockStyle =
  | "carbine"
  | "synthetic"
  | "hunter"
  | "thumbhole"
  | "youth"
  | "montecarlo"
  | "varmint"
  | "backpacker"
  | "chassis";

/** The youth stock is the carbine with a shorter butt: squeeze everything behind the grip. */
const youthX = (x: number) => (x < -190 ? -190 + (x + 190) * 0.9 : x);

/** Concave carbine butt: x of the butt face at fraction t from heel (0) to toe (1). */
const carbineButt = (t: number) => -484 + 4 * Math.sin(Math.PI * t);
const CARBINE_HEEL = -14;
const CARBINE_TOE = -128;

/** Bottom line of each forend, for the band, bipod and takedown screw. */
export function forendBottom(style: StockStyle, x: number): number {
  if (style === "hunter")
    return lerpTable(
      [
        [-30, -46],
        [200, -40],
        [240, -35],
      ],
      x
    );
  if (style === "thumbhole")
    return lerpTable(
      [
        [-30, -48],
        [270, -42],
      ],
      x
    );
  if (style === "montecarlo")
    return lerpTable(
      [
        [-30, -46],
        [270, -34],
        [298, -26],
      ],
      x
    );
  if (style === "varmint")
    return lerpTable(
      [
        [-30, -50],
        [290, -46],
      ],
      x
    );
  if (style === "backpacker")
    return lerpTable(
      [
        [-30, -46],
        [180, -40],
        [210, -35],
      ],
      x
    );
  if (style === "chassis") return -41;
  return lerpTable(
    [
      [-30, -43],
      [270, -27],
    ],
    x
  );
}

const WIDTH: Record<StockStyle, Pt[]> = {
  carbine: [
    [-470, 19],
    [-330, 18.6],
    [-235, 15.6],
    [-195, 16.4],
    [-186, 17.5],
    [0, 17.5],
    [40, 16.5],
    [292, 13.5],
  ],
  synthetic: [
    [-470, 19],
    [-330, 18.6],
    [-235, 15.6],
    [-195, 16.4],
    [-186, 17.5],
    [0, 17.5],
    [40, 16.5],
    [292, 13.5],
  ],
  hunter: [
    [-470, 18],
    [-300, 17.4],
    [-240, 15.2],
    [-192, 16.4],
    [-186, 17.6],
    [0, 17.6],
    [60, 17.2],
    [240, 15],
  ],
  youth: [
    [youthX(-470), 19],
    [youthX(-330), 18.6],
    [youthX(-235), 15.6],
    [youthX(-195), 16.4],
    [-186, 17.5],
    [0, 17.5],
    [40, 16.5],
    [292, 13.5],
  ],
  montecarlo: [
    [-470, 19],
    [-330, 18.5],
    [-240, 15.5],
    [-195, 16.5],
    [-186, 17.5],
    [0, 17.5],
    [40, 16.8],
    [298, 13.8],
  ],
  varmint: [
    [-470, 20],
    [-330, 20],
    [-260, 17],
    [-230, 16.5],
    [-195, 17],
    [-186, 17.8],
    [0, 18.5],
    [60, 21],
    [300, 21],
  ],
  backpacker: [
    [-470, 18],
    [-300, 17.4],
    [-240, 15.2],
    [-192, 16.4],
    [-186, 17.6],
    [0, 17.6],
    [60, 17.2],
    [210, 15.5],
  ],
  chassis: [
    [-500, 18],
    [300, 18],
  ],
  thumbhole: [
    [-470, 20.5],
    [-330, 20],
    [-280, 17.5],
    [-230, 16.5],
    [-195, 17],
    [-186, 17.8],
    [0, 18.2],
    [70, 19.5],
    [300, 18.5],
  ],
};

export function stockWidth(style: StockStyle, x: number): number {
  return lerpTable(WIDTH[style], x);
}

function carbineOutline(): P3[] {
  const butt: P3[] = [];
  for (let i = 0; i <= 8; i++) {
    const t = i / 8;
    butt.push([
      carbineButt(t),
      CARBINE_HEEL + (CARBINE_TOE - CARBINE_HEEL) * t,
      i === 0 || i === 8 ? 3 : 0,
    ]);
  }
  return [
    [292, 1, 4],
    [2, 1, 0],
    [0.5, RF.STOCK_LINE, 0],
    [-187, RF.STOCK_LINE, 0],
    [-189, 5, 2],
    [-202, 6, 6],
    ...butt,
    [-236, -80, 12],
    [-212, -73, 10],
    [-190, -52, 10],
    [-172, -34, 4],
    [-90, -34, 3],
    [-86, -44, 2],
    [-30, -43, 12],
    [270, -27, 10],
    [292, -18, 6],
  ];
}

function hunterOutline(): P3[] {
  return [
    [240, -1, 4],
    [2, 0, 0],
    [0.5, RF.STOCK_LINE, 0],
    [-187, RF.STOCK_LINE, 0],
    [-189, 6, 2],
    [-204, 7, 4],
    [-472, -5, 2],
    [-472, -122, 2],
    [-272, -94, 14],
    [-240, -106, 6],
    [-214, -102, 8],
    [-198, -60, 14],
    [-176, -34, 3],
    [-90, -34, 3],
    [-86, -46, 2],
    [-30, -46, 6],
    [200, -40, 8],
    [240, -35, 5],
  ];
}

function montecarloOutline(): P3[] {
  return [
    [298, -2, 5],
    [2, 2, 0],
    [0.5, RF.STOCK_LINE, 0],
    [-187, RF.STOCK_LINE, 0],
    [-189, 8, 2],
    [-206, 12, 6],
    [-300, 15, 12],
    [-385, 14, 14],
    [-418, 3, 14],
    [-472, -4, 2],
    [-472, -124, 3],
    [-300, -104, 24],
    [-252, -94, 10],
    [-236, -100, 5],
    [-214, -96, 8],
    [-194, -58, 14],
    [-176, -34, 3],
    [-90, -34, 3],
    [-86, -46, 2],
    [-30, -46, 8],
    [270, -34, 10],
    [298, -24, 6],
  ];
}

function varmintOutline(): P3[] {
  return [
    [300, -2, 6],
    [2, 2, 0],
    [0.5, RF.STOCK_LINE, 0],
    [-187, RF.STOCK_LINE, 0],
    [-189, 10, 2],
    [-206, 16, 6],
    [-472, 14, 2],
    [-472, -124, 3],
    [-310, -110, 16],
    [-272, -92, 14],
    [-250, -114, 6],
    [-218, -112, 8],
    [-200, -72, 16],
    [-176, -36, 3],
    [-90, -34, 3],
    [-86, -50, 2],
    [-30, -50, 6],
    [290, -46, 8],
    [300, -36, 6],
  ];
}

function backpackerOutline(): P3[] {
  return [
    [210, -1, 4],
    [2, 0, 0],
    [0.5, RF.STOCK_LINE, 0],
    [-187, RF.STOCK_LINE, 0],
    [-189, 6, 2],
    [-204, 8, 4],
    [-472, -4, 2],
    [-472, -122, 2],
    [-272, -94, 14],
    [-240, -106, 6],
    [-214, -102, 8],
    [-198, -60, 14],
    [-176, -34, 3],
    [-90, -34, 3],
    [-86, -46, 2],
    [-30, -46, 6],
    [180, -40, 8],
    [210, -35, 5],
  ];
}

function outlineOf(style: StockStyle): P3[] {
  switch (style) {
    case "hunter":
      return hunterOutline();
    case "thumbhole":
      return thumbholeOutline();
    case "montecarlo":
      return montecarloOutline();
    case "varmint":
      return varmintOutline();
    case "backpacker":
      return backpackerOutline();
    case "youth":
      return carbineOutline().map(
        ([x, y, r]) => [youthX(x), y, r ?? 0] as [number, number, number]
      );
    default:
      return carbineOutline();
  }
}

/** Lowest point of a stock's side profile at x (where a sling stud would go). */
export function stockBottomY(style: StockStyle, x: number): number {
  if (style === "chassis") return x < -300 ? -110 : -41;
  const pts = outlineOf(style);
  let low = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    if ((a[0] - x) * (b[0] - x) > 0 || a[0] === b[0]) continue;
    const y = a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]);
    low = Math.min(low, y);
  }
  return low;
}

/** Where a sling attaches: front under the forend, rear under the butt. */
export function slingPoints(style: StockStyle): [Pt, Pt] {
  const fx: Partial<Record<StockStyle, number>> = {
    hunter: 205,
    backpacker: 170,
    thumbhole: 250,
    montecarlo: 240,
    varmint: 250,
    chassis: 240,
  };
  const rx: Partial<Record<StockStyle, number>> = {
    youth: youthX(-440),
    thumbhole: -420,
    montecarlo: -430,
    varmint: -430,
  };
  const f = fx[style] ?? 236;
  const r = rx[style] ?? -440;
  return [
    [f, forendBottom(style, f)],
    [r, stockBottomY(style, r)],
  ];
}

function thumbholeOutline(): P3[] {
  return [
    [300, -1, 6],
    [2, 2, 0],
    [0.5, RF.STOCK_LINE, 0],
    [-187, RF.STOCK_LINE, 0],
    [-189, 8, 2],
    [-206, 15, 8],
    [-262, 20, 14],
    [-392, 20, 14],
    [-426, 6, 16],
    [-472, 1, 2],
    [-472, -124, 3],
    [-340, -110, 20],
    [-272, -108, 8],
    [-252, -112, 8],
    [-222, -106, 10],
    [-200, -72, 16],
    [-176, -36, 3],
    [-90, -34, 3],
    [-86, -48, 2],
    [-30, -48, 6],
    [270, -42, 8],
    [300, -34, 8],
  ];
}

/** Receiver inlet, trigger-housing pocket and magazine well, as one cutter. */
function inletCutter(): Geo {
  return extrudeXY(
    poly([
      [-187, 40],
      [0.5, 40],
      [0.5, RF.REC_BOTTOM - 0.5],
      [RF.MAG_X1 + 1, RF.REC_BOTTOM - 0.5],
      [RF.MAG_X1 + 1, -90],
      [RF.MAG_X0 - 1, -90],
      [RF.MAG_X0 - 1, -31],
      [-187, -31],
    ]),
    -RF.REC_HALF - 0.3,
    RF.REC_HALF + 0.3
  );
}

/** Slot through the bottom for the trigger guard and magazine release. */
const guardSlot = () => box(-176, RF.MAG_X0 - 1.5, -90, -28, -6.5, 6.5);

/* lofted stock bodies ------------------------------------------------ */

const envCache = new Map<StockStyle, Pt[]>();
/** The side profile, with its fillets, as a dense closed polyline. */
function envelope(style: StockStyle): Pt[] {
  let e = envCache.get(style);
  if (!e) {
    e = poly(outlineOf(style), 3)
      .getPoints(8)
      .map((v) => [v.x, v.y] as Pt);
    envCache.set(style, e);
  }
  return e;
}

/** Bottom and top of the side profile at x. */
function spanAt(env: Pt[], x: number): [number, number] | null {
  let lo = Number.POSITIVE_INFINITY;
  let hi = Number.NEGATIVE_INFINITY;
  for (let i = 0; i < env.length; i++) {
    const a = env[i];
    const b = env[(i + 1) % env.length];
    if ((a[0] - x) * (b[0] - x) > 0 || a[0] === b[0]) continue;
    const y = a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]);
    lo = Math.min(lo, y);
    hi = Math.max(hi, y);
  }
  return hi > lo ? [lo, hi] : null;
}

const concaveButt = (style: StockStyle) =>
  style === "carbine" || style === "synthetic" || style === "youth";

export interface Section {
  yc: number;
  H: number;
  W: number;
  /** Superellipse exponent of the lower half of the section. */
  p: number;
  /** Exponent of the upper half: fuller, so the fore-end wraps up beside the barrel. */
  pt: number;
}

/**
 * Cross-section of a stock at x: a "U" between the profile's top and bottom.
 * Real 10/22-type stocks are oval at the butt and fore-end and only
 * flat-sided where they hug the receiver, so the lower half is a rounder
 * superellipse and the upper half a fuller one (the fore-end wraps up beside
 * the barrel; the walls stay flat along the receiver).
 */
export function sectionAt(style: StockStyle, x: number): Section | null {
  const env = envelope(style);
  const sp = spanAt(env, x);
  if (!sp) return null;
  let xmax = Number.NEGATIVE_INFINITY;
  for (const [px] of env) xmax = Math.max(xmax, px);
  const [lo, hi] = sp;
  const square = style === "hunter" || style === "backpacker" ? 1.2 : 0;
  const p = (x > -187 && x < 0.5 ? 4.6 : x <= -187 ? 2.35 : 2.4) + square;
  const pt = (x > -187 && x < 0.5 ? 6 : x <= -187 ? 2.35 : 4.6) + square;
  // the forend tip rounds off in plan as well as in profile
  const tip = Math.min(1, 0.45 + 0.55 * Math.sqrt(Math.max(0, xmax - x) / 16));
  return {
    yc: (lo + hi) / 2,
    H: (hi - lo) / 2,
    W: stockWidth(style, x) * tip,
    p,
    pt,
  };
}

/** Width factor across the height of a section (h from -1 at the bottom to 1 at the top). */
export function shapeFactor(style: StockStyle, x: number, h: number): number {
  if (x <= -187) {
    // the comb is narrower than the belly of the butt; the grip has a palm swell
    let g = 1 - 0.2 * Math.max(0, h) ** 2;
    const gx = style === "youth" ? youthX(-215) : -215;
    const d = (x - gx) / 30;
    if (Math.abs(d) < 1 && h < 0.2)
      g +=
        0.07 * (1 - d * d) * Math.sin(Math.PI * Math.min(1, (0.2 - h) / 1.2));
    return g;
  }
  if (x >= 0.5) return 1 - 0.14 * Math.max(0, -h) ** 1.6;
  return 1;
}

/** Half-width of the stock surface at (x, y), for laying panels on it. */
function surfaceZ(style: StockStyle, x: number, y: number): number {
  const s = sectionAt(style, x);
  if (!s) return 0;
  const h = (y - s.yc) / s.H;
  if (Math.abs(h) >= 1) return 0;
  const pp = h > 0 ? s.pt || s.p : s.p;
  return s.W * shapeFactor(style, x, h) * (1 - Math.abs(h) ** pp) ** (1 / pp);
}

function loftStock(style: StockStyle): Geo {
  const outline = outlineOf(style);
  const env = envelope(style);
  let xmin = Number.POSITIVE_INFINITY;
  let xmax = Number.NEGATIVE_INFINITY;
  for (const [x] of env) {
    xmin = Math.min(xmin, x);
    xmax = Math.max(xmax, x);
  }
  const concave = concaveButt(style);
  const bx = (v: number) => (style === "youth" ? youthX(v) : v);
  const start = concave ? bx(-480) + 1 : xmin + 0.4;
  const end = xmax - 0.4;
  const xs: number[] = [start, start + 1.5, end - 3, end - 1.2, end];
  for (let x = start; x < end; x += 9) xs.push(x);
  for (const [vx] of outline)
    for (const d of [-0.35, 0.35])
      if (vx + d > start && vx + d < end) xs.push(vx + d);
  xs.sort((a, b) => a - b);
  const stations = xs.filter((x, i) => i === 0 || x - xs[i - 1] > 0.3);

  const n = 32;
  const rings: Vec3[][] = [];
  stations.forEach((x, k) => {
    const sec = sectionAt(style, x);
    if (!sec) return;
    const e0 = 2 / sec.p;
    const e1 = 2 / (sec.pt || sec.p);
    const r: Vec3[] = [];
    for (let i = 0; i < n; i++) {
      const t = (i / n) * Math.PI * 2;
      const c = Math.cos(t);
      const si = Math.sin(t);
      const e = si > 0 ? e1 : e0;
      const zN = Math.sign(c) * Math.abs(c) ** e;
      const hN = Math.sign(si) * Math.abs(si) ** e;
      const y = sec.yc + sec.H * hN;
      const z = sec.W * shapeFactor(style, x, hN) * zN;
      let px = x;
      if (concave && k === 0) {
        // the carbine's butt is dished to sit on the shoulder
        const tt = Math.min(1, Math.max(0, (sec.yc + sec.H - y) / (2 * sec.H)));
        px = bx(carbineButt(tt) + 0.6);
      }
      r.push([px, y, z]);
    }
    rings.push(r);
  });
  return loft(rings);
}

/**
 * Cutter for a hole through a stock whose edges are rounded over: the outline
 * grows towards each face, so the boolean leaves a radius, not a sharp edge.
 */
function flaredHole(shape: THREE.Shape, w: number): Geo {
  const pts = shape.getPoints(6).map((v) => [v.x, v.y] as Pt);
  if (pts.length > 1) {
    const a = pts[0];
    const b = pts[pts.length - 1];
    if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-6) pts.pop();
  }
  let cx = 0;
  let cy = 0;
  for (const [x, y] of pts) {
    cx += x / pts.length;
    cy += y / pts.length;
  }
  const grown = (g: number, z: number): Vec3[] =>
    pts.map(([x, y]) => {
      const dx = x - cx;
      const dy = y - cy;
      const l = Math.hypot(dx, dy) || 1;
      return [x + (dx / l) * g, y + (dy / l) * g, z];
    });
  // a quarter-round of about 4 mm at each face
  const prof: [number, number][] = [
    [-w - 12, 6],
    [-w + 0.5, 4.2],
    [-w + 1.6, 2],
    [-w + 3, 0.7],
    [-w + 5, 0],
    [w - 5, 0],
    [w - 3, 0.7],
    [w - 1.6, 2],
    [w - 0.5, 4.2],
    [w + 12, 6],
  ];
  return loft(prof.map(([z, g]) => grown(g, z)));
}

/** Recessed checkering panels: the cutters, and the textured floors set into them. */
function checkerPanels(
  style: StockStyle,
  panels: Pt[][]
): { cutter: Geo[]; inserts: Geo[] } {
  const cutter: Geo[] = [];
  const inserts: Geo[] = [];
  for (const pts of panels) {
    let cx = 0;
    let cy = 0;
    for (const [x, y] of pts) {
      cx += x / pts.length;
      cy += y / pts.length;
    }
    let zs = Number.POSITIVE_INFINITY;
    for (const [x, y] of [...pts, [cx, cy] as Pt])
      zs = Math.min(zs, surfaceZ(style, x, y));
    const z0 = zs - 1.1;
    const c = extrudeXY(poly(pts, 4), z0, z0 + 30);
    cutter.push(c, mirrorZ(c));
    // a border of plain wood is left round the textured floor
    const inner = pts.map(
      ([x, y]) => [cx + (x - cx) * 0.9, cy + (y - cy) * 0.86] as Pt
    );
    const f = extrudeXY(poly(inner, 3), z0 - 0.2, z0 + 0.45);
    inserts.push(f, mirrorZ(f));
  }
  return { cutter, inserts };
}

export function stock(style: StockStyle): PartGeo {
  if (style === "chassis") return chassisStock();
  const k = new Kit();
  const bull = !["carbine", "synthetic", "youth"].includes(style);
  const holes: Geo[] = [];
  if (style === "backpacker") {
    // sling and carry slot through the toe
    holes.push(flaredHole(slot(-420, -100, 52, 13, 8), 17.4));
  }
  if (style === "thumbhole") {
    holes.push(
      flaredHole(
        poly(
          [
            [-244, -8],
            [-282, -2],
            [-322, -14],
            [-330, -42],
            [-310, -76],
            [-262, -78],
            [-246, -54],
          ],
          13
        ),
        18.5
      )
    );
  }
  let g = loftStock(style);

  const channel = bull
    ? cylX(BULL_R + 0.7, -1, 320, 0, 0, 40)
    : latheX(
        [
          [-1, 0],
          [-1, taperR(0) + 0.6],
          [40, taperR(40) + 0.6],
          [300, taperR(300) + 0.6],
          [300, 0],
        ],
        0,
        0,
        40
      );

  // everything but the inlet is disjoint, so it goes in a single boolean
  const extra: Geo[] = [guardSlot(), channel];
  if (style === "hunter") {
    // M-LOK slots: three along each side, three underneath
    for (const x of [70, 115, 160]) {
      const w = stockWidth("hunter", x);
      extra.push(
        box(x - 16, x + 16, -26, -18.4, w - 4.5, w + 6),
        box(x - 16, x + 16, -26, -18.4, -w - 6, -w + 4.5)
      );
    }
    for (const x of [110, 150, RF.BIPOD_X]) {
      const yb = forendBottom("hunter", x);
      extra.push(box(x - 16, x + 16, yb - 6, yb + 4.5, -3.8, 3.8));
    }
  }

  const PANELS: Partial<Record<StockStyle, Pt[][]>> = {
    synthetic: [
      [
        [-232, -40],
        [-206, -36],
        [-192, -48],
        [-208, -66],
        [-230, -68],
      ],
      [
        [40, -12],
        [210, -10],
        [210, -24],
        [40, -30],
      ],
    ],
    montecarlo: [
      [
        [-236, -48],
        [-208, -42],
        [-196, -56],
        [-212, -78],
        [-234, -82],
      ],
      [
        [50, -14],
        [200, -12],
        [200, -28],
        [50, -34],
      ],
    ],
  };
  const panels = PANELS[style] ? checkerPanels(style, PANELS[style]) : null;
  if (panels) extra.push(...panels.cutter);
  extra.push(...holes);

  g = cut(g, inletCutter(), merge(extra));

  const wood: MatKey = style === "synthetic" ? "polymer" : "furniture";
  k.add(wood, g);
  if (panels) k.add(style === "synthetic" ? "rubber" : "wood", panels.inserts);

  if (style === "montecarlo") {
    // contrasting forend tip and grip cap
    k.add("black", rbox(-238, -212, -101, -96, -12, 12, 2));
    k.add(
      "steel",
      cylY(2.6, -129, -118, -430, 0, 12),
      cylY(2.6, -42, -32, 240, 0, 12)
    );
  }
  if (style === "varmint") {
    k.add(
      "steel",
      cylY(2.6, -129, -118, -430, 0, 12),
      cylY(2.6, -55, -45, 220, 0, 12),
      cylY(2.6, -55, -45, 270, 0, 12)
    );
  }
  if (style === "backpacker") {
    k.add(
      "steel",
      cylZ(5.2, 16, 17.8, -300, -98, 18),
      cylZ(5.2, -17.8, -16, -300, -98, 18)
    );
  }
  if (style === "youth") {
    k.add("steel", cylY(2.6, -127, -118, youthX(-440), 0, 12));
  }

  if (style === "synthetic") {
    // sling swivel studs
    k.add(
      "steel",
      cylY(2.6, -127, -118, -440, 0, 12),
      cylY(2.6, -36, -26, 236, 0, 12)
    );
  }
  if (style === "hunter") {
    // removable cheek riser
    k.add(
      "furniture",
      extrudeXY(
        poly(
          [
            [-236, -4],
            [-236, 9],
            [-246, 14],
            [-368, 12],
            [-378, 4],
            [-378, -8],
          ],
          4
        ),
        -12.5,
        12.5,
        4,
        2
      )
    );
    // QD sling cups
    k.add(
      "steel",
      cylZ(5.2, 16, 17.8, -440, -96, 18),
      cylZ(5.2, -17.8, -16, -440, -96, 18)
    );
  }
  if (style === "thumbhole") {
    k.add(
      "steel",
      cylY(2.6, -129, -118, -420, 0, 12),
      cylY(2.6, -50, -40, 250, 0, 12)
    );
  }
  if (style === "carbine") {
    k.add("steel", cylY(2.6, -127, -118, -440, 0, 12));
  }
  return k.build();
}

/** A stock's own cross-section at x, as a ring for `loft`, optionally shifted and shrunk. */
function stockRing(
  style: StockStyle,
  x: number,
  xOf: (y: number, sec: Section) => number,
  shrink = 1
): Vec3[] {
  const sec = sectionAt(style, x);
  if (!sec) throw new Error(`rimfire: no stock section at ${x}`);
  const n = 32;
  const e0 = 2 / sec.p;
  const e1 = 2 / (sec.pt || sec.p);
  const out: Vec3[] = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2;
    const c = Math.cos(t);
    const si = Math.sin(t);
    const e = si > 0 ? e1 : e0;
    const zN = Math.sign(c) * Math.abs(c) ** e;
    const hN = Math.sign(si) * Math.abs(si) ** e;
    const y = sec.yc + sec.H * hN * shrink;
    const z = sec.W * shapeFactor(style, x, hN) * zN * shrink;
    out.push([xOf(y, sec), y, z]);
  }
  return out;
}

export function buttPlate(style: StockStyle): PartGeo {
  const k = new Kit();
  if (style === "chassis") {
    k.add(
      "rubber",
      extrudeXY(
        poly(
          [
            [-474.5, 14],
            [-490, 12, 4],
            [-490, -104, 4],
            [-474.5, -108],
          ],
          3
        ),
        -16,
        16,
        3,
        3
      )
    );
    return k.build();
  }
  if (concaveButt(style)) {
    // plate dished to the butt's curve, with a rolled back edge
    const bx = (v: number) => (style === "youth" ? youthX(v) : v);
    const x = bx(-480) + 1;
    const along = (off: number) => (y: number, sec: Section) => {
      const t = Math.min(1, Math.max(0, (sec.yc + sec.H - y) / (2 * sec.H)));
      return bx(carbineButt(t) + off);
    };
    k.add(
      "polymer",
      loft([
        stockRing(style, x, along(0.7), 0.995),
        stockRing(style, x, along(-4.8), 0.995),
        stockRing(style, x, along(-5.8), 0.965),
        stockRing(style, x, along(-6.2), 0.9),
      ])
    );
    const sec = sectionAt(style, x);
    for (const t of [0.18, 0.82]) {
      const y = sec ? sec.yc + sec.H - 2 * sec.H * t : -40;
      const sx = bx(carbineButt(t) - 6.2);
      k.add("steel", cylX(3.2, sx - 0.6, sx + 0.4, y, 0, 14));
    }
    if (style === "synthetic" && sec) {
      // moulded grip ribs across the plate
      for (let t = 0.3; t < 0.72; t += 0.06) {
        const xr = carbineButt(t) - 6.2;
        const y = sec.yc + sec.H - 2 * sec.H * t;
        const w = surfaceZ(style, x, y) - 4;
        k.add("polymer", rbox(xr - 0.9, xr + 0.3, y - 1, y + 1, -w, w, 0.4));
      }
    }
    return k.build();
  }
  // recoil pad: spacer line, then a rubber pad that rolls in at the back
  const x = -471.6;
  const back = style === "hunter" || style === "backpacker" ? -490 : -492;
  const at = (v: number) => () => v;
  k.add(
    style === "hunter" || style === "backpacker" ? "polymer" : "black",
    loft([stockRing(style, x, at(-471.8)), stockRing(style, x, at(-475))])
  );
  k.add(
    "rubber",
    loft([
      stockRing(style, x, at(-475), 0.998),
      stockRing(style, x, at(back + 3), 1.0),
      stockRing(style, x, at(back + 0.8), 0.965),
      stockRing(style, x, at(back), 0.9),
    ])
  );
  return k.build();
}

export function barrelBand(): PartGeo {
  const real = realOr("rimfire barrel band", realBand);
  if (real) return real;
  const x0 = RF.BAND_X - 6;
  const x1 = RF.BAND_X + 6;
  const yb = forendBottom("carbine", RF.BAND_X);
  const w = stockWidth("carbine", RF.BAND_X);
  const r = taperR(RF.BAND_X);
  const ring = (grow: number) =>
    poly([
      [-w - grow, yb - grow, 5],
      [w + grow, yb - grow, 5],
      [w + grow, 1, 3],
      ...arc(0, 0, r + grow, 22, 158, 12),
      [-w - grow, 1, 3],
    ]);
  const k = new Kit().add(
    "metal",
    extrudeZY(withHoles(ring(1.8), ring(0)), x0, x1, 0.6, 2)
  );
  // clamp screw on the left
  k.add("steel", cylZ(2.6, -w - 3.2, -w - 1.4, RF.BAND_X, yb + 5, 14));
  return k.build();
}

/** Short Picatinny section bolted into the M-LOK slots under the forend. Base at y = 0, rail top at y = MLOK_RAIL_H. */
export const MLOK_RAIL_H = 7.2;
export function mlokRail(): PartGeo {
  const k = new Kit().add(
    "black",
    picatinny(-25, 25, MLOK_RAIL_H, { neck: MLOK_RAIL_H, phase: 0 })
  );
  for (const x of [-12, 12])
    k.add("steel", cylY(2.6, MLOK_RAIL_H - 3.4, MLOK_RAIL_H - 2.8, x, 0, 12));
  return k.build();
}

/* ------------------------------------------------------------------ */
/* magazines                                                           */
/* ------------------------------------------------------------------ */

export type MagStyle =
  | "bx1"
  | "bx15"
  | "bx25"
  | "bx1clear"
  | "bx25x2"
  | "bc25"
  | "cz5"
  | "cz10";
/** Lowest point of each magazine, for spacing the exploded view. */
export const MAG_BOTTOM: Record<MagStyle, number> = {
  bx1: -44,
  bx15: -114,
  bx25: -175,
  bx1clear: -44,
  bx25x2: -215,
  bc25: -175,
  cz5: -57,
  cz10: -92,
};

const BX25_BODY: Pt[] = [
  [-82, -26],
  [-43, -26],
  [-41, -70],
  [-33, -112],
  [-18, -156],
  [-64, -168],
  [-77, -118],
  [-82, -72],
];
const BX25_FLOOR: Pt[] = [
  [-15, -154],
  [-67, -167],
  [-68, -175],
  [-14, -162],
];

export function magazine(style: MagStyle): PartGeo {
  const k = new Kit();
  if (style === "cz5" || style === "cz10") {
    // single-stack box magazine for the bolt-action receiver
    const bottom = MAG_BOTTOM[style];
    k.add(
      "polymer",
      rbox(-80, -46, bottom + 5, -9, -7.6, 7.6, 2),
      rbox(-82, -44, bottom, bottom + 6, -9.6, 9.6, 2)
    );
    k.add("steelBright", rbox(-76, -52, -9.5, -4.5, -5.6, 5.6, 1));
    k.add("brass", cylX(2.8, -74, -56, -6.4, 0, 14));
    k.add("steel", box(-46.5, -44.6, -22, -14, -3.5, 3.5));
    return k.build();
  }
  if (style === "bx25x2") {
    const one = magazine("bx25");
    const out = new Kit();
    // the spare rides beside and below the one in the well, joined by a coupler
    for (const piece of one) {
      out.add(piece.mat, piece.geo.clone());
      out.add(piece.mat, tr(piece.geo.clone(), 0, -40, -23));
    }
    out.add(
      "black",
      rbox(-70, -40, -110, -70, -16, -7, 2),
      cylZ(2.2, -17, -6, -55, -80, 12),
      cylZ(2.2, -17, -6, -55, -100, 12)
    );
    return out.build();
  }
  if (style === "bc25") {
    k.add("glass", extrudeXY(poly(BX25_BODY, 3), -9.6, 9.6, 2, 2));
    // the cartridges stacked inside show through the smoke body
    k.add(
      "brass",
      extrudeXY(
        poly(
          [
            [-76, -30],
            [-50, -30],
            [-46, -70],
            [-38, -110],
            [-28, -146],
            [-58, -154],
            [-70, -114],
            [-75, -72],
          ],
          3
        ),
        -4.5,
        4.5
      )
    );
    k.add("polymer", extrudeXY(poly(BX25_FLOOR, 2), -11, 11, 2, 2));
    k.add(
      "steelBright",
      rbox(RF.MAG_X0 + 4, RF.MAG_X1 - 10, -10, -4, -6.6, 6.6, 1.2)
    );
    k.add("polymer", rbox(RF.MAG_X0, RF.MAG_X1, -30, -9, -12.4, 12.4, 3, 2));
    k.add("steel", box(RF.MAG_X1 - 0.5, RF.MAG_X1 + 1.6, -20, -13, -4, 4));
    return k.build();
  }
  if (style === "bx1clear") {
    const x0 = RF.MAG_X0;
    const x1 = RF.MAG_X1;
    k.add("glass", rbox(x0, x1, -44, -9, -12.4, 12.4, 3, 2));
    // rotor and the ten rounds wound around it
    k.add("steel", cylX(1.8, x0 - 1, x1 - 2, -26, 0, 12));
    k.add("polymer", prismX(7, x0 + 3, x1 - 4, 10, -26, 0));
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      k.add(
        "brass",
        cylX(
          2.9,
          x0 + 3,
          x1 - 6,
          -26 + Math.sin(a) * 9.4,
          Math.cos(a) * 9.4,
          10
        )
      );
    }
    k.add(
      "polymer",
      rbox(x0 + 4, x1 - 10, -9.5, -4, -6.4, 6.4, 1.2),
      box(x1 - 0.5, x1 + 1.6, -20, -13, -4, 4)
    );
    k.add("brass", cylX(3.6, x0 + 6, x1 - 12, -6.6, 0, 16));
    return k.build();
  }
  const x0 = RF.MAG_X0;
  const x1 = RF.MAG_X1;
  const headBottom = style === "bx1" ? -44 : -30;
  k.add(
    "polymer",
    // body in side view: a rounded rotor housing at the rear, the front
    // stepped back under the latch
    extrudeXY(
      poly(
        style === "bx1"
          ? [
              [x0, -9, 2],
              [x1, -9, 2],
              [x1, -21, 1],
              [x1 - 2, -24, 1],
              [x1 - 2, headBottom, 4],
              [x0 + 10, headBottom, 10],
              [x0, headBottom + 8, 8],
            ]
          : [
              [x0, -9, 2],
              [x1, -9, 2],
              [x1, -21, 1],
              [x1 - 2, -24, 1],
              [x1 - 2, headBottom, 0],
              [x0, headBottom, 0],
            ],
        0
      ),
      -12.4,
      12.4,
      2.4,
      2
    ),
    // feed lips: two curled lips with the top round showing between them
    rbox(x0 + 4, x1 - 9, -9.6, -3.8, 2.6, 6.6, 1.1),
    rbox(x0 + 4, x1 - 9, -9.6, -3.8, -6.6, -2.6, 1.1),
    rbox(x0 + 2, x1 - 6, -11, -9, -7.6, 7.6, 0.8),
    // latch lug at the front
    rbox(x1 - 0.5, x1 + 1.8, -20, -13, -4, 4, 0.5)
  );
  // brass cartridge rim showing between the lips
  k.add(
    "brass",
    cylX(2.9, x0 + 6, x1 - 11, -6.2, 0, 16),
    cylX(3.6, x0 + 5, x0 + 6.2, -6.2, 0, 16)
  );
  if (style === "bx1") {
    // clear rear plate over the rotor
    k.add("glass", cylX(11, x0 - 1.2, x0 + 0.3, -26, 0, 36));
    k.add(
      "steel",
      cylX(1.8, x0 - 1.6, x0, -26, 0, 12),
      cylX(9.6, x0 - 0.2, x0 + 0.1, -26, 0, 36)
    );
    k.add("steel", cylX(1.4, x0 - 1.4, x0, -12.5, 8.5, 10));
    return k.build();
  }
  if (style === "bx15") {
    k.add(
      "polymer",
      extrudeXY(
        poly(
          [
            [-80, -26],
            [-43, -26],
            [-45, -106],
            [-80, -108],
          ],
          3
        ),
        -9.6,
        9.6,
        2,
        2
      ),
      rbox(-83, -42, -114, -104, -11, 11, 2.5, 2)
    );
    // witness ribs and round-count holes down the side
    for (const y of [-50, -70, -90])
      k.add("polymer", rbox(-81, -44, y - 0.7, y + 0.7, -10, 10, 0.5));
    for (const y of [-44, -60, -76, -92]) {
      k.add("lensDark", cylZ(2.2, -9.8, 9.8, -50, y, 12));
      k.add("brass", cylZ(1.4, -9.9, 9.9, -50, y, 10));
    }
    return k.build();
  }
  k.add(
    "polymer",
    extrudeXY(
      poly(
        [
          [-82, -26],
          [-43, -26],
          [-41, -70],
          [-33, -112],
          [-18, -156],
          [-64, -168],
          [-77, -118],
          [-82, -72],
        ],
        3
      ),
      -9.6,
      9.6,
      2,
      2
    ),
    extrudeXY(
      poly(
        [
          [-15, -154],
          [-67, -167],
          [-68, -175],
          [-14, -162],
        ],
        2
      ),
      -11,
      11,
      2,
      2
    )
  );
  // reinforcing ribs that follow the curve, and witness holes down the spine
  for (const [x, y, a, w] of [
    [-62, -52, 2, 40],
    [-58, -88, 9, 41],
    [-50, -124, 17, 40],
  ] as [number, number, number, number][]) {
    k.add(
      "polymer",
      rotZ(rbox(x - w / 2, x + w / 2, y - 0.8, y + 0.8, -10, 10, 0.5), a, [
        x,
        y,
        0,
      ])
    );
  }
  for (const [x, y] of [
    [-74, -64],
    [-72, -80],
    [-69, -96],
    [-65, -112],
  ] as Pt[]) {
    k.add("lensDark", cylZ(2.2, -9.8, 9.8, x, y, 12));
    k.add("brass", cylZ(1.4, -9.9, 9.9, x, y, 10));
  }
  return k.build();
}

/* ------------------------------------------------------------------ */
/* sights                                                              */
/* ------------------------------------------------------------------ */

export type SightStyle = "bead" | "tsr" | "williams" | "fiber";

/** Front sight in barrel space, centred on x = 0; place it with `at: [frontSightX, 0, 0]`. */
export function frontSight(
  style: SightStyle,
  r: number,
  tip = RF.RAIL_TOP + RF.APERTURE_Y
): PartGeo {
  const k = new Kit();
  if (style === "bead" || style === "fiber") {
    k.add(
      "blued",
      extrudeZY(
        poly(
          [
            [-4.6, r - 1.5],
            [4.6, r - 1.5],
            [3.4, r + 2.2],
            [-3.4, r + 2.2],
          ],
          0.4
        ),
        -6,
        6
      ),
      extrudeXY(
        poly(
          [
            [-6, r + 2],
            [5, r + 2],
            [4, r + 12],
            [1.8, r + 13.2],
            [0.2, r + 12.4],
            [-4.5, r + 4.5],
          ],
          0.8
        ),
        -1.3,
        1.3,
        0.3
      )
    );
    if (style === "fiber") k.add("red", cylX(1.1, -3.5, 2.5, r + 12.4, 0, 12));
    else k.add("brass", sphere(1.5, -0.2, r + 12.2, 0, 14));
    return k.build();
  }
  if (style === "tsr") {
    k.add(
      "black",
      rbox(-8, 8, r - 1.5, r + 4, -6, 6, 1.4),
      extrudeZY(
        poly(
          [
            [-8, r + 2],
            [8, r + 2],
            [8, tip + 2],
            [5.6, tip + 3],
            [4.8, r + 10],
            [-4.8, r + 10],
            [-5.6, tip + 3],
            [-8, tip + 2],
          ],
          1.4
        ),
        -5,
        5,
        0.6
      )
    );
    k.add(
      "steel",
      cylY(1.1, r + 9, tip, 0, 0, 10),
      box(-1.6, 1.6, r + 9, r + 12, -1.6, 1.6)
    );
    return k.build();
  }
  // fibre-optic ramp
  k.add(
    "black",
    rbox(-10, 10, r - 1.5, r + 3.6, -5.5, 5.5, 1.4),
    extrudeXY(
      poly(
        [
          [-12, r + 2],
          [10, r + 2],
          [8, r + 12],
          [4, tip - 1],
          [-2.5, tip - 1],
          [-7, r + 12],
        ],
        1.6
      ),
      -2.6,
      2.6,
      0.6
    )
  );
  k.add("red", cylX(1.25, -2.6, 4.4, tip, 0, 12));
  return k.build();
}

/** Factory folding-leaf rear sight in barrel space, centred on x = 0. */
export function rearLeaf(r: number): PartGeo {
  const k = new Kit();
  k.add(
    "blued",
    extrudeZY(
      poly(
        [
          [-5.6, r - 1.5],
          [5.6, r - 1.5],
          [4.4, r + 2.4],
          [-4.4, r + 2.4],
        ],
        0.4
      ),
      -7,
      7
    ),
    // spring base
    rbox(-14, 4, r + 1.6, r + 3, -4, 4, 0.5)
  );
  const leaf = extrudeZY(
    poly(
      [
        [-8, r + 2],
        [8, r + 2],
        [8, r + 10.4, 1],
        [2.2, r + 10.4, 0.3],
        [1.3, r + 8.4, 0.6],
        [-1.3, r + 8.4, 0.6],
        [-2.2, r + 10.4, 0.3],
        [-8, r + 10.4, 1],
      ],
      0
    ),
    -0.8,
    0.8
  );
  rotZ(leaf, 8, [0, r + 2, 0]);
  k.add("blued", leaf);
  // stepped elevation ramp in front of the leaf
  k.add(
    "blued",
    extrudeXY(
      poly([
        [1, r + 2],
        [9, r + 2],
        [9, r + 3.2],
        [6, r + 3.2],
        [6, r + 4.6],
        [3, r + 4.6],
        [3, r + 6],
        [1, r + 6],
      ]),
      -2.4,
      2.4
    )
  );
  return k.build();
}

/** Receiver-mounted rear aperture in its rail frame (rail top y = 0, centred on x = 0). */
export function rearAperture(
  style: Exclude<SightStyle, "bead">
): AccessoryModel {
  const cy = RF.APERTURE_Y;
  const k = new Kit();
  if (style === "tsr") {
    k.add(
      "black",
      railClamp(26, 3),
      extrudeZY(
        poly(
          [
            [-8.5, 3],
            [8.5, 3],
            [8.5, cy + 6],
            [6, cy + 7.5],
            [4.6, cy - 3],
            [-4.6, cy - 3],
            [-6, cy + 7.5],
            [-8.5, cy + 6],
          ],
          1.2
        ),
        -9,
        -1
      ),
      rbox(-1, 7, 3, cy - 2, -4.6, 4.6, 1)
    );
    k.add(
      "steel",
      tubeX(3.8, 0.8, -1.8, 1.2, cy, 0, 24),
      cylZ(2, 8.4, 11, 3, 7, 12)
    );
    return { geo: k.build(), span: [-13, 13] };
  }
  k.add("aluminum", railClamp(24, 3), rbox(-10, 10, 3, 6.4, -10, 10, 1.2));
  k.add(
    "black",
    rbox(-3.6, 3.6, 6, cy, -3, 3, 1),
    tubeX(7.6, 0.9, -1.4, 1.4, cy, 0, 32)
  );
  k.add("steel", cylZ(1.8, 10, 13, 0, 4.7, 12), cylY(1.8, 6.4, 8.4, -7, 0, 10));
  return { geo: k.build(), span: [-12, 12] };
}

/* ------------------------------------------------------------------ */
/* muzzle devices                                                      */
/* ------------------------------------------------------------------ */

export type MuzzleStyle = "comp" | "suppressor" | "brake" | "mustang" | "mask";
export const MUZZLE_LEN: Record<MuzzleStyle, number> = {
  comp: 40,
  suppressor: 137,
  brake: 44,
  mustang: 140,
  mask: 118,
};

/** Built from the thread shoulder at x = 0. */
export function muzzleDevice(style: MuzzleStyle): PartGeo {
  const k = new Kit();
  if (style === "comp") {
    let body = latheX(
      [
        [0, 6.4],
        [0, 10.4],
        [1, 11],
        [38.6, 11],
        [40, 10],
        [40, 3.6],
        [36, 3.6],
        [36, 6.4],
        [0, 6.4],
      ],
      0,
      0,
      40
    );
    body = cut(
      body,
      merge([
        box(14, 19.5, 2, 14, -4.2, 4.2),
        box(24, 29.5, 2, 14, -4.2, 4.2),
        box(24, 29.5, -3.5, 3.5, 6, 14),
        box(24, 29.5, -3.5, 3.5, -14, -6),
      ])
    );
    k.add("black", body);
    for (const x of [3, 5.4, 7.8])
      k.add("black", cylX(11.25, x, x + 1, 0, 0, 40));
    return k.build();
  }
  if (style === "brake") {
    let body = latheX(
      [
        [0, 6.4],
        [0, 10.4],
        [1.2, 11.6],
        [42.8, 11.6],
        [44, 10.4],
        [44, 3.6],
        [40, 3.6],
        [40, 6.4],
        [0, 6.4],
      ],
      0,
      0,
      40
    );
    // three big side ports each side and flats across the top
    const ports: Geo[] = [];
    for (const x of [12, 21, 30]) {
      ports.push(
        box(x, x + 6, -4.6, 4.6, 5, 14),
        box(x, x + 6, -4.6, 4.6, -14, -5)
      );
    }
    ports.push(box(6, 40, 9.6, 14, -14, 14));
    body = cut(body, merge(ports));
    k.add("steel", body);
    return k.build();
  }
  if (style === "mustang" || style === "mask") {
    const L = MUZZLE_LEN[style];
    k.add(
      "black",
      latheX(
        [
          [0, 6.4],
          [0, 11],
          [2, 12.7],
          [L - 6, 12.7],
          [L - 4, 11.6],
          [L, 11.6],
          [L, 3.4],
          [L - 4, 3.4],
          [L - 4, 6.4],
          [0, 6.4],
        ],
        0,
        0,
        48
      )
    );
    if (style === "mask") {
      // wrench flats on the rear mount and a seam where the modules join
      k.add("black", prismX(13.4, 1, 13, 6, 0, 0));
      k.add("steel", cylX(12.95, 58, 59.2, 0, 0, 48));
    } else {
      for (let x = L - 26; x < L - 8; x += 3)
        k.add("steel", cylX(12.95, x, x + 1.2, 0, 0, 48));
      k.add("steel", cylX(12.9, 14, 15.2, 0, 0, 48));
    }
    return k.build();
  }
  const L = MUZZLE_LEN.suppressor;
  k.add(
    "black",
    latheX(
      [
        [0, 6.4],
        [0, 11],
        [2, 12.7],
        [L - 3, 12.7],
        [L, 10.6],
        [L, 3.4],
        [L - 4, 3.4],
        [L - 4, 6.4],
        [0, 6.4],
      ],
      0,
      0,
      48
    )
  );
  // knurled rear cap and front cap seam
  for (let x = 3; x < 15; x += 1.8)
    k.add("steel", cylX(12.95, x, x + 0.9, 0, 0, 48));
  k.add("steel", cylX(12.9, L - 14, L - 13, 0, 0, 48));
  return k.build();
}

/* ------------------------------------------------------------------ */
/* 3-9x40 rimfire scope in low Picatinny rings                         */
/* ------------------------------------------------------------------ */

export type ScopeVariant = "vxf39" | "cf27";

export function rimfireScope(variant: ScopeVariant = "vxf39"): AccessoryModel {
  const compact = variant === "cf27";
  const ringX = compact ? 36 : 42;
  const geo = memo(`rimfire/scope/${variant}`, () => {
    const cy = RF.SCOPE_CY;
    const k = new Kit();
    // 2-7x32: shorter tube, smaller objective bell
    const profile: Pt[] = compact
      ? [
          [-138, 0],
          [-138, 16.6],
          [-136.5, 18.2],
          [-104, 18.2],
          [-100, 15.6],
          [-88, 15.6],
          [-86, 12.7],
          [72, 12.7],
          [88, 19.6],
          [120, 19.6],
          [122, 18.6],
          [122, 0],
        ]
      : [
          [-160, 0],
          [-160, 17.6],
          [-158.5, 19.4],
          [-120, 19.4],
          [-116, 16.4],
          [-112, 16.4],
          [-100, 16.4],
          [-98, 12.7],
          [86, 12.7],
          [106, 23.4],
          [146, 23.4],
          [148, 22.4],
          [148, 0],
        ];
    const eye = profile[0][0];
    const obj = profile[profile.length - 1][0];
    const objR = compact ? 18 : 21.6;
    const eyeR = compact ? 16 : 17;
    k.add(
      "black",
      latheX(profile, cy, 0, 48),
      // turret saddle
      rbox(-15, 15, cy - 14.5, cy + 14.5, -14.5, 14.5, 6, 3),
      // elevation
      cylY(10, cy + 13, cy + 18, 0, 0, 28),
      cylY(11, cy + 18, cy + 26, 0, 0, 28),
      // windage
      cylZ(10, 13, 18, 0, cy, 28),
      cylZ(11, 18, 25, 0, cy, 28)
    );
    // power ring ribs
    const pr = compact ? -99 : -111;
    for (let x = pr; x < pr + 10; x += 2.2)
      k.add("black", cylX(compact ? 16.2 : 17, x, x + 1.1, cy, 0, 36));
    // the gold ring at the objective bell
    if (!compact) k.add("gold", cylX(23.6, 104, 107, cy, 0, 48));
    else k.add("black", cylX(20, 112, 116, cy, 0, 40));
    k.add(
      "white",
      box(-0.4, 0.4, cy + 24, cy + 26.2, 10.6, 11.2),
      box(-0.4, 0.4, cy - 0.4, cy + 0.4, 24.8, 25.2)
    );
    k.add(
      "lensDark",
      cylX(eyeR, eye + 0.2, eye + 0.8, cy, 0, 36),
      cylX(objR, obj - 0.8, obj - 0.2, cy, 0, 40)
    );
    k.add(
      "glass",
      cylX(eyeR + 0.2, eye - 0.6, eye + 0.4, cy, 0, 36),
      cylX(objR + 0.2, obj - 0.4, obj + 0.6, cy, 0, 40)
    );
    // low one-inch rings
    for (const x of [-ringX, ringX]) {
      k.add(
        "black",
        railClamp(20, 2).map((g) => tr(g, x, 0, 0)),
        tubeX(16.4, 12.8, x - 9, x + 9, cy, 0, 36),
        rbox(x - 9, x + 9, 0, cy - 10, -10, 10, 2)
      );
      for (const z of [-14.6, 14.6]) {
        k.add(
          "black",
          rbox(x - 7, x + 7, cy - 2, cy + 2, z - 2.4, z + 2.4, 0.8)
        );
        k.add("steel", cylY(1.9, cy + 1.8, cy + 3, x, z, 10));
      }
    }
    return k.build();
  });
  return { geo, span: [-ringX - 10, ringX + 10] };
}

/* ------------------------------------------------------------------ */
/* barrels by specification (the catalog's lengths and profiles)       */
/* ------------------------------------------------------------------ */

export type BarrelProfile = "taper" | "bull";
export type BarrelSleeve = "none" | "carbon" | "alloy";

export interface BarrelSpec {
  profile: BarrelProfile;
  lengthIn: number;
  threaded: boolean;
  fluted: boolean;
  sleeve: BarrelSleeve;
  /** steel of the core, breech and muzzle */
  mat: MatKey;
  /** colour of a carbon or alloy sleeve */
  sleeveMat: MatKey;
}

export const specRadius = (profile: BarrelProfile, x: number) =>
  profile === "bull" ? BULL_R : taperR(x);

/** Where the front sight dovetail sits on a barrel of this length. */
export const specFrontSightX = (lengthIn: number, threaded: boolean) =>
  threaded ? threadShoulderX(lengthIn) - 24 : muzzleX(lengthIn) - 24;

export function barrelSpec(spec: BarrelSpec): PartGeo {
  const { profile, lengthIn, threaded, fluted, sleeve, mat, sleeveMat } = spec;
  const mx = muzzleX(lengthIn);
  const end = threaded ? threadShoulderX(lengthIn) : mx;
  const k = new Kit();
  const shank: Pt[] = [
    [RF.BREECH, 2.9],
    [RF.BREECH, 11.2],
    [-1, 11.2],
    [-1, BULL_R],
  ];
  const muzzle = (r: number): Pt[] =>
    threaded
      ? [
          [end, r],
          [end, 6.35],
          [mx - 0.6, 6.35],
          [mx, 5.7],
          [mx, 2.9],
        ]
      : [
          [mx - 1.4, r],
          [mx, r - 1.2],
          [mx, 4.4],
          [mx - 2, 2.9],
        ];
  if (sleeve !== "none") {
    // steel liner exposed only at the breech collar and muzzle cap; the sleeve covers the rest
    const s0 = 8;
    const s1 = end - 22;
    k.add(
      mat,
      latheX(
        [
          ...shank,
          [s0, BULL_R],
          [s0, 10.6],
          [s1, 10.6],
          [s1, BULL_R],
          ...muzzle(BULL_R),
          [RF.BREECH, 2.9],
        ],
        0,
        0,
        48
      )
    );
    k.add(sleeveMat, tubeX(BULL_R, 10.7, s0, s1, 0, 0, 48));
    if (sleeve === "carbon") {
      // faint wrap seams along the carbon
      for (let x = s0 + 30; x < s1 - 10; x += 60)
        k.add(sleeveMat, cylX(BULL_R + 0.12, x, x + 0.8, 0, 0, 48));
    }
  } else if (profile === "bull") {
    if (fluted) {
      const f0 = 46;
      const f1 = end - 44;
      k.add(
        mat,
        latheX(
          [...shank, [f0 + 0.5, BULL_R], [f0 + 0.5, 2.9], [RF.BREECH, 2.9]],
          0,
          0,
          48
        ),
        extrudeZY(flutedSection(BULL_R, 1.9, 6), f0, f1),
        latheX(
          [
            [f1 - 0.5, 2.9],
            [f1 - 0.5, BULL_R],
            ...muzzle(BULL_R),
            [f1 - 0.5, 2.9],
          ],
          0,
          0,
          48
        )
      );
    } else {
      k.add(
        mat,
        latheX([...shank, ...muzzle(BULL_R), [RF.BREECH, 2.9]], 0, 0, 48)
      );
    }
  } else {
    const outside: Pt[] = [[40, 11.7]];
    for (const x of [120, 200, 300, 400, 500, 560])
      if (x < end - 2) outside.push([x, taperR(x)]);
    k.add(
      mat,
      latheX(
        [...shank, ...outside, ...muzzle(taperR(end)), [RF.BREECH, 2.9]],
        0,
        0,
        48
      )
    );
  }
  if (threaded) {
    for (let x = end + 1.2; x < mx - 1; x += 1.6)
      k.add(mat, cylX(6.6, x, x + 0.6, 0, 0, 28));
  }
  return k.build();
}

/* ------------------------------------------------------------------ */
/* other actions: takedown and bolt                                    */
/* ------------------------------------------------------------------ */

/** Knurled locking ring where a takedown barrel twists into the receiver. */
export function takedownCollar(): PartGeo {
  const k = new Kit().add("metal", tubeX(14.2, 11.8, 0.4, 15, 0, 0, 48));
  for (let i = 0; i < 24; i++)
    k.add("steel", rotX(box(3, 12.4, 13.9, 14.6, -0.6, 0.6), (i * 360) / 24));
  // the lock lever that releases it, folded flat under the barrel
  k.add("steel", rbox(2, 30, -16.4, -13.6, -4, 4, 1.2));
  return k.build();
}

/** Keep the part of a built part on one side of the plane x = x0 (for a split stock). */
export function splitPart(
  part: PartGeo,
  x0: number,
  keep: "rear" | "fore"
): PartGeo {
  const out: PartGeo = [];
  const cutter =
    keep === "rear"
      ? box(x0, 800, -400, 400, -100, 100)
      : box(-800, x0, -400, 400, -100, 100);
  for (const piece of part) {
    if (!piece.geo.boundingBox) piece.geo.computeBoundingBox();
    const b = piece.geo.boundingBox;
    if (!b) continue;
    const allRear = b.max.x <= x0;
    const allFore = b.min.x >= x0;
    if ((keep === "rear" && allFore) || (keep === "fore" && allRear)) continue;
    const g =
      (keep === "rear" && allRear) || (keep === "fore" && allFore)
        ? piece.geo.clone()
        : cut(piece.geo.clone(), cutter);
    if (!g.attributes.position || g.attributes.position.count === 0) continue;
    g.computeBoundingBox();
    g.computeBoundingSphere();
    out.push({ geo: g, mat: piece.mat });
  }
  return out;
}

/** Bolt-action receiver: same footprint in the stock, a loading port and a handle notch instead of the slot. */
export const BOLT_REC_X0 = -170;
export const BOLT_HANDLE_AX = -151;

export function boltReceiver(): PartGeo {
  const section = poly(
    [
      [-RF.REC_HALF, RF.REC_BOTTOM, 1.5],
      [RF.REC_HALF, RF.REC_BOTTOM, 1.5],
      [RF.REC_HALF, 5, 0],
      ...arc(0, 5, RF.REC_HALF, 0, 180, 18).slice(1, -1),
      [-RF.REC_HALF, 5, 0],
    ],
    0
  );
  let body = extrudeZY(section, BOLT_REC_X0, 0, 1.6, 2);
  body = cut(
    body,
    merge([
      // loading and ejection port, open up over the top right
      extrudeXY(
        poly(
          [
            [-112, 24],
            [-42, 24],
            [-42, -2],
            [-112, -2],
          ],
          2
        ),
        3,
        22
      ),
      // notch the bolt handle drops into when the bolt is locked
      box(BOLT_HANDLE_AX - 8, BOLT_HANDLE_AX + 8, -6, 24, 7, 22),
      box(BOLT_REC_X0 + 2, -12, RF.REC_BOTTOM - 1, -9.5, -10.6, 10.6),
    ])
  );
  const k = new Kit().add("metal", body);
  for (const x of [RF.HAMMER_X, RF.TRIGGER_X])
    k.add(
      "metal",
      cylZ(3.6, -RF.REC_HALF - 0.25, RF.REC_HALF + 0.25, x, RF.PIN_Y, 20)
    );
  return k.build();
}

export function boltActionBolt(): PartGeo {
  const k = new Kit().add(
    "steelBright",
    cylX(8.6, BOLT_REC_X0 + 2, RF.BREECH, 3, 0, 32)
  );
  // locking lug and extractor
  k.add(
    "steel",
    rbox(-60, RF.BREECH + 1, 9, 12.5, -3, 3, 0.8),
    rbox(-34, RF.BREECH + 0.5, 1, 6, 8.2, 10, 0.5)
  );
  // bolt shroud with the cocking indicator behind the receiver
  k.add(
    "black",
    latheX(
      [
        [BOLT_REC_X0 - 17, 0],
        [BOLT_REC_X0 - 17, 6.5],
        [BOLT_REC_X0 - 14, 9.4],
        [BOLT_REC_X0 + 1, 9.4],
        [BOLT_REC_X0 + 1, 0],
      ],
      3,
      0,
      32
    )
  );
  k.add("redAnodized", cylX(2, BOLT_REC_X0 - 21, BOLT_REC_X0 - 16, 3, 0, 12));
  return k.build();
}

/** Bolt handle on the bolt's right, swept down into the receiver notch. */
export function boltActionHandle(knob: "round" | "tactical"): PartGeo {
  const x = BOLT_HANDLE_AX;
  const k = new Kit();
  const stem = cylZ(3.1, 6, 30, x, 3, 16);
  const pieces: { mat: MatKey; geo: Geo }[] = [
    { mat: "steelBright", geo: stem },
  ];
  if (knob === "round") {
    pieces.push({ mat: "steelBright", geo: sphere(7, x, 3, 33, 20) });
  } else {
    pieces.push({
      mat: "black",
      geo: latheZ(
        [
          [27, 0],
          [27, 6],
          [29, 10.5],
          [44, 10.5],
          [46, 8.5],
          [46, 0],
        ],
        x,
        3
      ),
    });
    for (let z = 31; z < 44; z += 2.6)
      pieces.push({ mat: "black", geo: cylZ(10.8, z, z + 1, x, 3, 24) });
  }
  for (const p of pieces) k.add(p.mat, rotX(p.geo, 24, [x, 3, 0]));
  // collar where the handle joins the bolt body
  k.add("steelBright", rbox(x - 7, x + 7, -2, 8, 6, 11, 1.4));
  return k.build();
}

/** Semi-auto charging handle with a round knob. */
export function ballHandle(): PartGeo {
  const x = RF.BOLT_HANDLE_X;
  return new Kit()
    .add(
      "steel",
      rbox(x - 8, x + 7, -6.6, -1.4, 5, 12.4, 0.6),
      rbox(x - 6, x + 6, -6.8, -1.2, 12, 17, 1.4),
      cylZ(2.6, 12, 26, x, -4, 14)
    )
    .add("aluminum", sphere(7.2, x, -4, 30, 22))
    .build();
}

/* ------------------------------------------------------------------ */
/* scope bases                                                         */
/* ------------------------------------------------------------------ */

export type RailKind = "factory" | "moa20" | "moa30";
export const RAIL_KINDS: Record<
  RailKind,
  { top: number; x0: number; x1: number }
> = {
  factory: { top: RF.RAIL_TOP, x0: RF.RAIL_X0, x1: RF.RAIL_X1 },
  moa20: { top: 32.5, x0: -186, x1: 12 },
  moa30: { top: 36, x0: -176, x1: -6 },
};

export function scopeRail(kind: RailKind): PartGeo {
  if (kind === "factory") return scopeBase();
  const { top, x0, x1 } = RAIL_KINDS[kind];
  const neck = top - 21.5 + 0.1;
  const saddle = poly([
    [-7.8, 21.5],
    [7.8, 21.5],
    ...arc(0, 5, 13.7, 55.3, 124.7, 10),
  ]);
  const parts: Geo[] = [
    picatinny(x0, x1, top, { phase: RF.RAIL_PHASE, neck: Math.max(neck, 9) }),
    extrudeZY(saddle, x0, Math.min(x1, 0)),
  ];
  if (kind === "moa30") {
    // tall base with lightening windows down each side
    let base = extrudeZY(
      poly([
        [-7.8, top - 3.5],
        [7.8, top - 3.5],
        [7.8, 21],
        [-7.8, 21],
      ]),
      x0,
      x1
    );
    const windows: Geo[] = [];
    for (let x = x0 + 18; x < x1 - 18; x += 30)
      windows.push(box(x - 9, x + 9, 24.5, top - 7, -10, 10));
    base = cut(base, merge(windows));
    parts.push(base);
  }
  const k = new Kit().add("black", parts);
  for (let x = x0 + 15; x < x1 - 10; x += 40)
    k.add(
      "steel",
      cylY(2.5, top - 3.6, top - 2.9, Math.floor((x - 5) / 10) * 10 + 5, 0, 14)
    );
  // the cant that gives the scope more elevation travel: the front sits lower
  const moa = kind === "moa20" ? 20 : 30;
  return k.build().map(({ geo, mat }) => {
    const g = rotZ(geo.clone(), -moa / 60, [x0, top, 0]);
    g.computeBoundingBox();
    g.computeBoundingSphere();
    return { geo: g, mat };
  });
}

/* ------------------------------------------------------------------ */
/* precision chassis                                                   */
/* ------------------------------------------------------------------ */

function chassisStock(): PartGeo {
  const k = new Kit();
  // free-float forend tube
  let fore = extrudeZY(
    withHoles(
      poly(
        [
          [-11, -41],
          [11, -41],
          [17.5, -34],
          [17.5, 0],
          [12, 6],
          [-12, 6],
          [-17.5, 0],
          [-17.5, -34],
        ],
        2
      ),
      circleHole(13.6)
    ),
    0.5,
    262,
    1
  );
  const slots: Geo[] = [];
  for (const x of [60, 105, 150, 195, 240]) {
    slots.push(
      box(x - 16, x + 16, -24, -16.4, 14, 20),
      box(x - 16, x + 16, -24, -16.4, -20, -14)
    );
  }
  for (const x of [110, 150, RF.BIPOD_X, 230])
    slots.push(box(x - 16, x + 16, -44, -38, -3.8, 3.8));
  fore = cut(fore, merge(slots));
  // bedding block the receiver drops into
  let bed = extrudeXY(
    poly([
      [-198, RF.STOCK_LINE],
      [0.5, RF.STOCK_LINE],
      [0.5, -41],
      [-86, -41],
      [-90, -34],
      [-176, -34],
      [-198, -26],
    ]),
    -17.5,
    17.5,
    2,
    2
  );
  bed = cut(bed, inletCutter(), guardSlot());
  k.add("black", fore, bed);
  // socket-head screws: forend clamp, bedding block and grip
  for (const z of [-1, 1]) {
    for (const x of [8, 22]) {
      k.add("steel", cylZ(2.8, z * 17.4, z * 18.3, x, -4, 14));
      k.add("black", prismZ(1.3, z * 18, z * 18.5, 6, x, -4));
    }
    for (const x of [-182, -60])
      k.add("steel", cylZ(3, z * 17.4, z * 18.3, x, -30, 14));
  }
  // anti-rotation lug and seam between forend and bed
  k.add("steel", rbox(-2, 2.5, -40, -6, -17.9, 17.9, 0.6));
  // buffer-tube style rail the butt slides on
  k.add("black", cylX(14.6, -390, -197, -6, 0, 32));
  for (let x = -380; x < -300; x += 12)
    k.add("black", cylX(14.9, x, x + 3, -6, 0, 32));
  // pistol grip
  k.add(
    "polymer",
    extrudeXY(
      poly(
        [
          [-178, -32],
          [-204, -32],
          [-238, -104],
          [-232, -114],
          [-206, -114],
          [-200, -104],
          [-180, -52],
        ],
        5
      ),
      -13,
      13,
      4,
      3
    )
  );
  // adjustable butt with cheek riser and length-of-pull knob
  k.add(
    "polymer",
    extrudeXY(
      poly(
        [
          [-370, 12],
          [-474, 12],
          [-474, -106],
          [-450, -112],
          [-430, -112],
          [-396, -58],
          [-370, -30],
        ],
        6
      ),
      -16,
      16,
      5,
      3
    ),
    rbox(-380, -470, 12, 24, -13, 13, 4, 2),
    rbox(-388, -462, 22, 27, -12, 12, 2, 2)
  );
  k.add(
    "steel",
    cylZ(7, -19, 19, -400, -14, 20),
    cylZ(4.5, -19, 19, -430, 17, 16)
  );
  k.add(
    "steel",
    cylZ(5, 17.4, 19, -440, -96, 18),
    cylZ(5, -19, -17.4, -440, -96, 18)
  );
  return k.build();
}

function circleHole(r: number): THREE.Path {
  const p = new THREE.Path();
  p.absarc(0, 0, r, 0, Math.PI * 2, true);
  return p;
}

/* ------------------------------------------------------------------ */
/* slings                                                              */
/* ------------------------------------------------------------------ */

export type SlingStyle = "ms1" | "comfort" | "leather";

/** Ribbon of thickness `t` following a curve, as a side profile. */
function ribbon(pts: Pt[], t: number): THREE.Shape {
  const left: Pt[] = [];
  const right: Pt[] = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(i - 1, 0)];
    const b = pts[Math.min(i + 1, pts.length - 1)];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const l = Math.hypot(dx, dy) || 1;
    const nx = -dy / l;
    const ny = dx / l;
    left.push([pts[i][0] + nx * t, pts[i][1] + ny * t]);
    right.push([pts[i][0] - nx * t, pts[i][1] - ny * t]);
  }
  return poly([...left, ...right.reverse()]);
}

/** Sling hanging from a front and a rear stud (gun space), with its swivels. */
export function sling(style: SlingStyle, front: Pt, rear: Pt): PartGeo {
  const k = new Kit();
  const f: Pt = [front[0], front[1] - 13];
  const r: Pt = [rear[0], rear[1] - 13];
  const c: Pt = [(f[0] + r[0]) / 2, Math.min(f[1], r[1]) - 150];
  const curve = (t0: number, t1: number, n: number): Pt[] => {
    const out: Pt[] = [];
    for (let i = 0; i <= n; i++) {
      const t = t0 + ((t1 - t0) * i) / n;
      const u = 1 - t;
      out.push([
        u * u * f[0] + 2 * u * t * c[0] + t * t * r[0],
        u * u * f[1] + 2 * u * t * c[1] + t * t * r[1],
      ]);
    }
    return out;
  };
  const half = style === "comfort" ? 13 : style === "leather" ? 11 : 15;
  const strapMat: MatKey =
    style === "leather" ? "wood" : style === "comfort" ? "rubber" : "polymer";
  k.add(strapMat, extrudeXY(ribbon(curve(0, 1, 40), 1.4), -half, half, 0.5));
  if (style !== "leather") {
    // padded shoulder section
    const w = style === "comfort" ? 30 : 20;
    k.add("rubber", extrudeXY(ribbon(curve(0.3, 0.72, 18), 3.2), -w, w, 2, 2));
  } else {
    // keeper loop and buckle
    const [bx, by] = curve(0.18, 0.18, 1)[0];
    k.add(
      "brass",
      rbox(bx - 5, bx + 5, by - 4, by + 4, -half - 1.4, half + 1.4, 1)
    );
  }
  for (const [x, y] of [front, rear]) {
    // stud and swivel loop
    k.add("steel", cylY(2.6, y - 3, y + 6, x, 0, 12));
    const ring = norm(new THREE.TorusGeometry(6, 1.3, 8, 20));
    k.add("steelBright", tr(ring, x, y - 8, 0));
  }
  return k.build();
}

/* ------------------------------------------------------------------ */
/* 1x micro prism sight                                                */
/* ------------------------------------------------------------------ */

export function microPrism(): AccessoryModel {
  const geo = memo("rimfire/prism", () => {
    const cy = 39;
    const k = new Kit();
    k.add(
      "black",
      railClamp(46, 3),
      rbox(-22, 20, 3, 25, -12, 12, 2),
      rbox(-28, 22, 24, 55, -15, 15, 5, 3),
      cylX(13.5, 22, 33, cy, 0, 36),
      cylX(15.5, -40, -28, cy, 0, 36),
      cylY(8, 55, 61, -3, 0, 24),
      cylZ(8, 15, 21, -3, cy, 24)
    );
    k.add("rubber", tubeX(15.8, 12, -44, -40, cy, 0, 36));
    k.add(
      "lensDark",
      cylX(11.6, 32.4, 33, cy, 0, 32),
      cylX(12.6, -40.4, -39.8, cy, 0, 32)
    );
    k.add(
      "glass",
      cylX(11.8, 32.8, 33.8, cy, 0, 32),
      cylX(12.8, -41.2, -40.2, cy, 0, 32)
    );
    return k.build();
  });
  return { geo, span: [-23, 23] };
}
