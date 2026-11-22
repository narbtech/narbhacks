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
  type MatKey,
  memo,
  merge,
  mirrorZ,
  type PartGeo,
  type Pt,
  picatinny,
  poly,
  railClamp,
  rbox,
  rotX,
  rotZ,
  sphere,
  tr,
  tubeX,
  withHoles,
} from "./kit";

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

/**
 * Cut every triangle that straddles one of the planes x = xs[i], so that
 * between breakpoints of a piecewise-linear taper each flat face stays flat.
 */
function sliceX(g: Geo, xs: number[]): Geo {
  type V = [number, number, number];
  const src = g.attributes.position.array as ArrayLike<number>;
  let tris: V[][] = [];
  for (let i = 0; i + 8 < src.length; i += 9) {
    tris.push([
      [src[i], src[i + 1], src[i + 2]],
      [src[i + 3], src[i + 4], src[i + 5]],
      [src[i + 6], src[i + 7], src[i + 8]],
    ]);
  }
  const at = (a: V, b: V, x: number): V => {
    const t = (x - a[0]) / (b[0] - a[0]);
    return [x, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  };
  const eps = 1e-4;
  for (const x of xs) {
    const next: V[][] = [];
    for (const t of tris) {
      const s = t.map((v) => v[0] - x);
      const neg = s.filter((d) => d < -eps).length;
      const pos = s.filter((d) => d > eps).length;
      if (!neg || !pos) {
        next.push(t);
        continue;
      }
      // the vertex alone on its side of the plane (ignoring ones on the plane)
      let lone = -1;
      for (let i = 0; i < 3; i++) {
        const side = Math.sign(s[i]);
        const others = [s[(i + 1) % 3], s[(i + 2) % 3]];
        if (side !== 0 && others.every((o) => Math.sign(o) !== side)) lone = i;
      }
      const A = t[lone];
      const B = t[(lone + 1) % 3];
      const C = t[(lone + 2) % 3];
      const sB = s[(lone + 1) % 3];
      const sC = s[(lone + 2) % 3];
      if (Math.abs(sB) <= eps || Math.abs(sC) <= eps) {
        // the plane runs through B or C: two triangles
        if (Math.abs(sB) <= eps) {
          const Q = at(A, C, x);
          next.push([A, B, Q], [B, C, Q]);
        } else {
          const P = at(A, B, x);
          next.push([A, P, C], [P, B, C]);
        }
        continue;
      }
      const P = at(A, B, x);
      const Q = at(A, C, x);
      next.push([A, P, Q], [P, B, C], [P, C, Q]);
    }
    tris = next;
  }
  const out = new Float32Array(tris.length * 9);
  tris.forEach((t, i) => {
    out.set([...t[0], ...t[1], ...t[2]], i * 9);
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(out, 3));
  return geo;
}

/**
 * Scale Z by a width that varies along X, so one extrusion can taper like a
 * carved stock. Faces are sliced at the taper's breakpoints first so the
 * flanks stay flat between them instead of folding along big facets.
 */
function taperZ(src: Geo, table: Pt[], w0: number): Geo {
  const g = sliceX(
    src,
    table.map(([x]) => x)
  );
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    p.setZ(i, (p.getZ(i) * lerpTable(table, p.getX(i))) / w0);
  }
  p.needsUpdate = true;
  g.computeVertexNormals();
  return g;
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
          [mx - 1.2, rEnd],
          [mx, rEnd - 1],
          [mx, 3.6],
          [mx - 1.2, 2.9],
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
    k.add("steel", helixX(2.1, 0.42, x1 + 4, x0 - 4, 20, y, 6.8));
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

export type TriggerStyle = "factory" | "bx" | "tg2000";

export function triggerHousing(style: TriggerStyle): PartGeo {
  const mat: MatKey = style === "tg2000" ? "black" : "polymer";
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
  const guard = extrudeXY(
    withHoles(
      poly(
        [
          [-94, -28, 0],
          [-94, -46, 6],
          [-110, -55, 10],
          [-152, -55, 12],
          [-172, -45, 8],
          [-175, -28, 0],
        ],
        2
      ),
      poly(
        [
          [-106, -31],
          [-106, -44, 5],
          [-116, -49.5, 6],
          [-150, -49.5, 8],
          [-166, -41, 6],
          [-168, -31],
        ],
        1.5
      )
    ),
    -5.2,
    5.2,
    1.2,
    2
  );
  const k = new Kit().add(mat, body, guard);
  if (style === "tg2000") {
    // machined housing: lightening pockets along the flanks
    k.add(
      "black",
      ...[-170, -152].flatMap((x) => [
        rbox(x, x + 12, -26, -14, 9.4, 10.4, 1),
        rbox(x, x + 12, -26, -14, -10.4, -9.4, 1),
      ])
    );
  }
  return k.build();
}

export function trigger(style: TriggerStyle): PartGeo {
  const k = new Kit();
  if (style === "tg2000") {
    // straight, flat-faced blade with an over-travel screw behind it
    k.add(
      "steelBright",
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
  const bx = style === "bx";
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

export type StockStyle = "carbine" | "synthetic" | "hunter" | "thumbhole";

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

export function stock(style: StockStyle): PartGeo {
  const k = new Kit();
  const w0 = 20;
  const bull = style === "hunter" || style === "thumbhole";
  let outline: P3[];
  let bevel = 9;
  if (style === "hunter") {
    outline = hunterOutline();
    bevel = 6;
  } else if (style === "thumbhole") outline = thumbholeOutline();
  else outline = carbineOutline();

  let shape = poly(outline, 3);
  if (style === "thumbhole") {
    shape = withHoles(
      shape,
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
      )
    );
  }
  let g = taperZ(
    extrudeXY(shape, -w0, w0, bevel, style === "hunter" ? 3 : 4),
    WIDTH[style],
    w0
  );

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

  g = cut(g, inletCutter(), merge(extra));

  const wood: MatKey = style === "synthetic" ? "polymer" : "furniture";
  k.add(wood, g);

  if (style === "synthetic") {
    // moulded checkering panels on the grip and forend
    const panels: Geo[] = [];
    const panel = (pts: Pt[]) => {
      // built at the nominal width and tapered like the stock, so it follows the flank
      const p = taperZ(
        extrudeXY(poly(pts, 4), w0 - 0.7, w0 + 0.7, 0.4),
        WIDTH.synthetic,
        w0
      );
      panels.push(p, mirrorZ(p));
    };
    panel([
      [-232, -40],
      [-206, -36],
      [-190, -48],
      [-208, -68],
      [-232, -70],
    ]);
    panel([
      [40, -10],
      [210, -8],
      [210, -24],
      [40, -32],
    ]);
    k.add("rubber", panels);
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

export function buttPlate(style: StockStyle): PartGeo {
  const k = new Kit();
  if (style === "hunter" || style === "thumbhole") {
    const top = style === "hunter" ? -5 : 1;
    const bottom = style === "hunter" ? -122 : -124;
    const back = style === "hunter" ? -490 : -492;
    const w = stockWidth(style, -470);
    k.add(
      "rubber",
      extrudeXY(
        poly(
          [
            [-474.5, top],
            [back + 2, top - 0.5, 4],
            [back, top - 8],
            [back, bottom + 8],
            [back + 2, bottom + 0.5, 4],
            [-474.5, bottom],
          ],
          3
        ),
        -w,
        w,
        3,
        3
      )
    );
    k.add(
      style === "hunter" ? "polymer" : "black",
      extrudeXY(
        poly(
          [
            [-471.6, top - 0.5],
            [-474.8, top - 0.5],
            [-474.8, bottom + 0.5],
            [-471.6, bottom + 0.5],
          ],
          1.5
        ),
        -w + 0.6,
        w - 0.6,
        1,
        1
      )
    );
    if (style === "hunter") {
      // length-of-pull spacer
      k.add(
        "polymer",
        extrudeXY(
          poly(
            [
              [-478, top - 1],
              [-481, top - 1],
              [-481, bottom + 1],
              [-478, bottom + 1],
            ],
            1
          ),
          -w + 0.4,
          w + 0.4 - 0.8,
          0.6
        )
      );
    }
    return k.build();
  }
  const front: Pt[] = [];
  const rear: Pt[] = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    const y = CARBINE_HEEL + (CARBINE_TOE - CARBINE_HEEL) * t;
    front.push([carbineButt(t) + 0.4, y]);
    rear.push([carbineButt(t) - 6, y]);
  }
  rear.reverse();
  const w = stockWidth(style, -478) - 0.4;
  k.add("polymer", extrudeXY(poly([...front, ...rear], 1.5), -w, w, 2.2, 2));
  for (const t of [0.18, 0.82]) {
    const x = carbineButt(t) - 6;
    const y = CARBINE_HEEL + (CARBINE_TOE - CARBINE_HEEL) * t;
    k.add("steel", cylX(3.2, x - 0.8, x + 0.2, y, 0, 14));
  }
  if (style === "synthetic") {
    // moulded grip ribs across the plate
    for (let t = 0.3; t < 0.72; t += 0.06) {
      const x = carbineButt(t) - 6;
      const y = CARBINE_HEEL + (CARBINE_TOE - CARBINE_HEEL) * t;
      k.add(
        "polymer",
        rbox(x - 0.9, x + 0.3, y - 1, y + 1, -w + 4, w - 4, 0.4)
      );
    }
  }
  return k.build();
}

export function barrelBand(): PartGeo {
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
    extrudeZY(withHoles(ring(1.6), ring(0)), x0, x1, 0.5)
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

export type MagStyle = "bx1" | "bx15" | "bx25";
/** Lowest point of each magazine, for spacing the exploded view. */
export const MAG_BOTTOM: Record<MagStyle, number> = {
  bx1: -44,
  bx15: -114,
  bx25: -175,
};

export function magazine(style: MagStyle): PartGeo {
  const k = new Kit();
  const x0 = RF.MAG_X0;
  const x1 = RF.MAG_X1;
  const headBottom = style === "bx1" ? -44 : -30;
  k.add(
    "polymer",
    rbox(x0, x1, headBottom, -9, -12.4, 12.4, 3, 2),
    // feed lips
    rbox(x0 + 4, x1 - 10, -9.5, -4, -6.4, 6.4, 1.2),
    // latch lug at the front
    box(x1 - 0.5, x1 + 1.6, -20, -13, -4, 4)
  );
  // brass cartridge rim showing between the lips
  k.add("brass", cylX(3.6, x0 + 6, x1 - 12, -6.6, 0, 16));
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
    // witness ribs
    for (const y of [-50, -70, -90])
      k.add("polymer", box(-81, -44, y - 0.6, y + 0.6, -10, 10));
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
  return k.build();
}

/* ------------------------------------------------------------------ */
/* sights                                                              */
/* ------------------------------------------------------------------ */

export type SightStyle = "bead" | "tsr" | "williams";

/** Front sight in barrel space, centred on x = 0; place it with `at: [frontSightX, 0, 0]`. */
export function frontSight(style: SightStyle, r: number): PartGeo {
  const k = new Kit();
  const tip = RF.RAIL_TOP + RF.APERTURE_Y;
  if (style === "bead") {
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
    k.add("brass", sphere(1.5, -0.2, r + 12.2, 0, 14));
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

export type MuzzleStyle = "comp" | "suppressor";
export const MUZZLE_LEN: Record<MuzzleStyle, number> = {
  comp: 40,
  suppressor: 137,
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

export function rimfireScope(): AccessoryModel {
  const geo = memo("rimfire/scope", () => {
    const cy = RF.SCOPE_CY;
    const k = new Kit();
    k.add(
      "black",
      latheX(
        [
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
        ],
        cy,
        0,
        48
      ),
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
    for (let x = -111; x < -101; x += 2.2)
      k.add("black", cylX(17, x, x + 1.1, cy, 0, 36));
    // the gold ring at the objective bell
    k.add("gold", cylX(23.6, 104, 107, cy, 0, 48));
    k.add(
      "white",
      box(-0.4, 0.4, cy + 24, cy + 26.2, 10.6, 11.2),
      box(-0.4, 0.4, cy - 0.4, cy + 0.4, 24.8, 25.2)
    );
    k.add(
      "lensDark",
      cylX(17, -159.8, -159.2, cy, 0, 36),
      cylX(21.6, 147.2, 147.8, cy, 0, 40)
    );
    k.add(
      "glass",
      cylX(17.2, -160.6, -159.6, cy, 0, 36),
      cylX(21.8, 147.6, 148.6, cy, 0, 40)
    );
    // low one-inch rings
    for (const x of [-42, 42]) {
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
  return { geo, span: [-52, 52] };
}
