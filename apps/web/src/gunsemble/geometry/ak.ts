/**
 * AKM-pattern rifle part geometry (7.62x39, stamped receiver, fixed stock).
 *
 * Datum: x = 0 is the front face of the receiver (the front trunnion face the
 * rear sight block butts against), the bore is y = 0 / z = 0, +X to the muzzle,
 * +Z the shooter's right. The bolt face sits at x = AK.BOLT_FACE inside the
 * trunnion, so the 415 mm barrel ends at x = AK.MUZZLE. The gas tube and
 * piston run on y = AK.GAS_Y. These are stand-in models built to plausible
 * AKM proportions, not dimensional CAD of any one rifle.
 */
import * as THREE from "three";
import * as ar from "./ar15";
import {
  arc,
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
  movedPart,
  norm,
  type PartGeo,
  type Pt,
  picatinny,
  poly,
  rbox,
  rect,
  rotX,
  rotZ,
  slot,
  sphere,
  tr,
  tubeX,
  withHoles,
} from "./kit";

type Geo = THREE.BufferGeometry;
type Corner = Pt | [number, number, number];

export const AK = {
  /** rear face of the receiver, where the stock butts up */
  REAR: -245,
  /** half width of the stamped receiver */
  HALF: 15.5,
  /** underside of the receiver */
  BOTTOM: -38,
  /** top edge of the receiver side walls (the top cover closes the gap above) */
  WALL_TOP: 9,
  /** top of the stamped top cover */
  COVER_TOP: 27,
  /** gas tube / piston axis height */
  GAS_Y: 20,
  BOLT_FACE: -38,
  /** barrel crown: 415 mm ahead of the bolt face */
  MUZZLE: 377,
  /** front face of the front sight block: muzzle devices screw on up to here */
  FSB_FRONT: 368,
  /** lower handguard ends (wood and polymer) */
  HG_REAR: 62,
  HG_FRONT: 230,
  /** magazine well opening */
  MAG_FRONT: -36,
  MAG_REAR: -100,
  /** cleaning rod axis */
  ROD_Y: -14.5,
  /** side-rail optic mount: top of its Picatinny rail and its centre */
  MOUNT_TOP: 38,
  MOUNT_X: -112,
  MOUNT_X0: -172,
  MOUNT_X1: -54,
  /** M-LOK face radius of the aluminium lower handguard */
  MLOK_R: 23,
  MLOK_X0: 60,
  MLOK_X1: 238,
  /** top of the Picatinny rail on the aluminium upper handguard */
  MI_RAIL_TOP: 39,
};

/** U outline open at the top, drawn as [z, y]: the lower half of a handguard or cap. */
function uOutline(half: number, bottom: number, top: number, r: number) {
  return poly([
    [-half, top, 0],
    [-half, bottom, r],
    [half, bottom, r],
    [half, top, 0],
  ]);
}

/** Half-ellipse arch over (0, cy) as [z, y] points from the right side round to the left. */
function arch(halfW: number, cy: number, top: number, steps = 14): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i <= steps; i++) {
    const a = (Math.PI * i) / steps;
    out.push([halfW * Math.cos(a), cy + (top - cy) * Math.sin(a)]);
  }
  return out;
}

/** U band (a U outline minus a thinner U inside it), open at the top. */
function uBand(
  half: number,
  bottom: number,
  wall: number,
  top: number,
  r: number
): THREE.Shape {
  return poly([
    [-half, top, 0],
    [-half, bottom, r],
    [half, bottom, r],
    [half, top, 0],
    [half - wall, top, 0],
    [half - wall, bottom + wall, Math.max(r - wall, 0.5)],
    [-half + wall, bottom + wall, Math.max(r - wall, 0.5)],
    [-half + wall, top, 0],
  ]);
}

/** Domed rivet heads on both sides of the receiver. */
function rivet(x: number, y: number, z0: number): Geo[] {
  // a low domed head peened over the receiver wall
  const g = sphere(2.4, 0, 0, 0, 12)
    .scale(1, 1, 0.42)
    .translate(x, y, z0 + 0.25);
  return [g, mirrorZ(g)];
}

/**
 * Solid skinned through a series of closed rings (each the same point count,
 * listed in the same rotational order) and capped at both ends with fans.
 * Used for the organic parts: stocks, grips and handguards whose cross-section
 * changes along their length.
 */
function loft(rings: THREE.Vector3[][]): Geo {
  const n = rings[0].length;
  const pos: number[] = [];
  const centre = (r: THREE.Vector3[]) =>
    r
      .reduce((c, v) => c.add(v), new THREE.Vector3())
      .multiplyScalar(1 / r.length);
  const first = rings[0];
  const last = rings[rings.length - 1];
  const d = centre(last).sub(centre(first)).normalize();
  // a plane basis with p x q = d, to read each ring's turning direction
  const pAxis =
    new THREE.Vector3(1, 0, 0).cross(d).lengthSq() > 0.1
      ? new THREE.Vector3(1, 0, 0).cross(d).normalize()
      : new THREE.Vector3(0, 1, 0).cross(d).normalize();
  const qAxis = d.clone().cross(pAxis);
  const flat = (r: THREE.Vector3[]) =>
    r.map((v) => new THREE.Vector2(v.dot(pAxis), v.dot(qAxis)));
  const ccw = !THREE.ShapeUtils.isClockWise(flat(first));
  const tri = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3) =>
    pos.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
  for (let i = 0; i + 1 < rings.length; i++) {
    const r0 = rings[i];
    const r1 = rings[i + 1];
    for (let j = 0; j < n; j++) {
      const k = (j + 1) % n;
      if (ccw) {
        tri(r0[j], r0[k], r1[k]);
        tri(r0[j], r1[k], r1[j]);
      } else {
        tri(r0[j], r1[k], r0[k]);
        tri(r0[j], r1[j], r1[k]);
      }
    }
  }
  // ear-clipped end caps, so rings need not be convex
  const cap = (r: THREE.Vector3[], outward: number) => {
    for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(flat(r), [])) {
      const nrm = r[b].clone().sub(r[a]).cross(r[c].clone().sub(r[a]));
      if (nrm.dot(d) * outward >= 0) tri(r[a], r[b], r[c]);
      else tri(r[a], r[c], r[b]);
    }
  };
  cap(first, -1);
  cap(last, 1);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return norm(g);
}

/** Rounded-rectangle (superellipse) ring: exponent 2 is an ellipse, higher is squarer. */
function superRing(
  n: number,
  e: number,
  map: (u: number, v: number) => THREE.Vector3
): THREE.Vector3[] {
  const out: THREE.Vector3[] = [];
  for (let i = 0; i < n; i++) {
    const a = (Math.PI * 2 * i) / n;
    const c = Math.cos(a);
    const s = Math.sin(a);
    out.push(
      map(
        Math.sign(c) * Math.abs(c) ** (2 / e),
        Math.sign(s) * Math.abs(s) ** (2 / e)
      )
    );
  }
  return out;
}

/** Piecewise-linear lookup through [x, value] points sorted by x. */
function lerpTable(table: Pt[], x: number): number {
  if (x <= table[0][0]) return table[0][1];
  for (let i = 1; i < table.length; i++) {
    const [x1, y1] = table[i];
    if (x <= x1) {
      const [x0, y0] = table[i - 1];
      const t = (x - x0) / (x1 - x0);
      // smoothstep keeps the joins between table rows from creasing
      const u = t * t * (3 - 2 * t);
      return y0 + (y1 - y0) * (0.5 * t + 0.5 * u);
    }
  }
  return table[table.length - 1][1];
}

/* ------------------------------------------------------------------ */
/* receiver group                                                      */
/* ------------------------------------------------------------------ */

export function receiver(): PartGeo {
  const H = AK.HALF;
  const B = AK.BOTTOM;
  const T = AK.WALL_TOP;
  const W = 1.1;
  // Stamped U channel. The top edges fold inwards to form the rails the bolt
  // carrier rides on; the top cover closes it from above.
  const section = poly([
    [-H, T, 0],
    [-H, B, 4.5],
    [H, B, 4.5],
    [H, T, 0],
    [H - 2.8, T, 0],
    [H - 2.8, T - 1.2, 0],
    [H - W, T - 1.2, 0],
    [H - W, B + W, 3.4],
    [-H + W, B + W, 3.4],
    [-H + W, T - 1.2, 0],
    [-H + 2.8, T - 1.2, 0],
    [-H + 2.8, T, 0],
  ]);
  let shell = extrudeZY(section, AK.REAR, 0, 0.3);
  shell = cut(
    shell,
    merge([
      box(AK.MAG_REAR, AK.MAG_FRONT, B - 3, B + 3, -H + W + 0.4, H - W - 0.4),
      box(-152, -128, B - 3, B + 3, -4.5, 4.5), // trigger slot
      box(-118, -48, -4, T + 1, H - 3, H + 3), // ejection port
      // magazine guide dimples pressed into both walls above the well
      sphere(4, 0, 0, 0, 14)
        .scale(1.7, 1, 1)
        .translate(-46, -24, H + 3.2),
      sphere(4, 0, 0, 0, 14)
        .scale(1.7, 1, 1)
        .translate(-46, -24, -H - 3.2),
    ])
  );
  // charging handle slot along the top of the right wall
  shell = cut(shell, box(-206, -121, 3.5, T + 1, H - 3, H + 3));

  const k = new Kit().add(
    "metal",
    shell,
    // trunnions fill the ends of the channel
    box(-36, 0, B + W, T - 1.2, -H + W, H - W),
    box(AK.REAR, -214, B + W, T - 1.2, -H + W, H - W),
    // centre support above the trigger guard
    box(-170, -160, B + W, -24, -H + W, H - W)
  );

  // the walls bulge slightly where they are riveted over the trunnions
  for (const [x0, x1, y0, y1] of [
    [-38, -2, -35, 3],
    [-243, -216, -35, 3],
    [-176, -156, -35, -24],
  ]) {
    const pad = rbox(x0, x1, y0, y1, H - 0.3, H + 0.25, 1.2, 2);
    k.add("metal", pad, mirrorZ(pad));
  }
  // trunnion and centre support rivets, both sides, in the AKM pattern
  for (const [x, y] of [
    [-8, -28],
    [-21, -28],
    [-31, -28],
    [-14, -13],
    [-160, -30],
    [-172, -30],
    [-224, -28],
    [-236, -28],
    [-236, -12],
  ] as Pt[]) {
    k.add("metal", rivet(x, y, H + 0.4));
  }
  // selector stop: the pressed bump the safety lever rests on when on fire,
  // and the shallow detent dimple for safe above it
  k.add(
    "metal",
    rbox(-134, -127, -16.5, -12, H - 0.3, H + 1.3, 0.9, 2),
    sphere(1.6, -129, -2.5, H + 0.2, 10).scale(1, 1, 0.5)
  );

  // optic side rail riveted to the left wall (a dovetail, wide side out)
  const rail = poly([
    [-H, -18],
    [-H, 0],
    [-H - 1.6, 0],
    [-H - 1.6, -4],
    [-H - 4.4, -2.4],
    [-H - 4.4, -15.6],
    [-H - 1.6, -14],
    [-H - 1.6, -18],
  ]);
  k.add("metal", extrudeZY(rail, -150, -64, 0.6));
  for (const x of [-140, -107, -74]) {
    k.add("metal", cylZ(2, -H - 5.1, -H - 4.2, x, -9, 10));
  }

  // trigger guard: a stamped strip riveted under the receiver
  k.add(
    "metal",
    rbox(-121, -117, -62, B + 0.5, -5.5, 5.5, 1),
    extrudeXY(
      poly(
        [
          [-121, -62],
          [-180, -50.5],
          [-180, -47],
          [-121, -58.4],
        ],
        0.8
      ),
      -5.5,
      5.5,
      0.7
    ),
    rbox(-182, -176, -51, B + 0.5, -5.5, 5.5, 1),
    cylY(2.2, B - 1.5, B + 0.4, -119, 0, 10),
    cylY(2.2, B - 1.5, B + 0.4, -179, 0, 10)
  );
  return k.build();
}

/** Cross-section of the top cover, offset outwards by `o` (ribs). */
function coverBand(o: number, inner: number): THREE.Shape {
  const h = 16.4 + o;
  const hi = 16.4 - inner;
  const outer = arch(h, 15, AK.COVER_TOP + o);
  const inn = arch(hi, 15, AK.COVER_TOP - inner).reverse();
  return poly([[h, 5.5], ...outer, [-h, 5.5], [-hi, 5.5], ...inn, [hi, 5.5]]);
}

export type CoverStyle = "std" | "rail" | "tws";

/** Top of the Picatinny rail on a railed top cover. */
export const COVER_RAIL_TOP: Record<CoverStyle, number> = {
  std: AK.COVER_TOP,
  rail: 35,
  tws: 37,
};

export function topCover(style: CoverStyle = "std"): PartGeo {
  if (style === "tws") return hingedRailCover();
  const k = new Kit().add("metal", extrudeZY(coverBand(0, 1), -237.5, -2, 0.3));
  // the three stamped stiffening ribs of the AKM cover
  for (const x of [-196, -146, -96]) {
    k.add("metal", extrudeZY(coverBand(0.7, 0.7), x, x + 7, 0.3));
  }
  // rear lug that seats in the rear trunnion, behind the end plate
  k.add(
    "metal",
    extrudeZY(
      withHoles(rect(-7.5, 7.5, 6.5, 17, 2.5), circle(0, 12, 4)),
      -243.5,
      -238.5,
      0.5
    )
  );
  // the lower edges flare outwards slightly over the receiver rails
  const flare = box(-236, -4, 5.2, 7, 16.3, 17.1);
  k.add("metal", flare, mirrorZ(flare));
  if (style === "rail") {
    k.add(
      "black",
      picatinny(-222, -14, COVER_RAIL_TOP.rail, { phase: 0, neck: 9 })
    );
  }
  // closed rear end with the hole the recoil spring button pokes through
  const end = poly([
    [16.4, 5.5],
    ...arch(16.4, 15, AK.COVER_TOP),
    [-16.4, 5.5],
  ]);
  k.add(
    "metal",
    extrudeZY(withHoles(end, circle(0, 12, 4.2)), -238.5, -236.5, 0.3)
  );
  return k.build();
}

export function recoilSpring(): PartGeo {
  const Y = 12;
  return new Kit()
    .add(
      "steelBright",
      helixX(4.4, 0.75, -222, -74, 26, Y),
      cylX(1.6, -222, -64, Y, 0, 12)
    )
    .add(
      "steel",
      // guide block that locks the top cover, button out through its rear
      rbox(-232, -222, 7.6, 16.4, -6, 6, 1.5),
      latheX(
        [
          [-241.5, 0],
          [-241.5, 3],
          [-240.5, 3.7],
          [-232, 3.7],
          [-232, 0],
        ],
        Y,
        0,
        20
      ),
      tubeX(3.2, 1.7, -96, -64, Y, 0, 16)
    )
    .build();
}

/* ------------------------------------------------------------------ */
/* bolt carrier group                                                  */
/* ------------------------------------------------------------------ */

export function boltCarrier(): PartGeo {
  const G = AK.GAS_Y;
  // round lower half around the bolt, square upper body above it
  const section = poly([
    [-9.6, 19.5, 2],
    ...arc(0, 0, 11, 209, 331, 10),
    [9.6, 19.5, 2],
  ]);
  const k = new Kit().add(
    "steel",
    extrudeZY(section, -178, -62, 0.8),
    rbox(-64, -44, 8, 25, -7.5, 7.5, 2),
    // charging handle on the right
    rbox(-124, -112, 5, 12, 8, 22, 1),
    latheX(
      [
        [0, 0],
        [0, 4.6],
        [1.2, 5.4],
        [7.2, 5.4],
        [8, 4.6],
        [8, 0],
      ],
      0,
      0,
      18
    )
      .rotateY(-Math.PI / 2)
      .translate(-118, 8.5, 21)
  );
  // cam track window on the right side the bolt lug rides in
  k.add(
    "steelBright",
    extrudeXY(
      poly(
        [
          [-92, 4],
          [-72, 4],
          [-80, 12],
          [-92, 12],
        ],
        1
      ),
      9.6,
      10.1
    )
  );
  // chrome piston pressed into the carrier
  k.add(
    "steelBright",
    latheX(
      [
        [-46, 0],
        [-46, 6],
        [-34, 6],
        [-31, 4.6],
        [236, 4.6],
        [236, 6.6],
        [240, 6.6],
        [240, 5.8],
        [241.5, 5.8],
        [241.5, 6.6],
        [244, 6.6],
        [244, 5.8],
        [245.5, 5.8],
        [245.5, 6.6],
        [251, 6.6],
        [252, 6],
        [252, 0],
      ],
      G,
      0,
      28
    )
  );
  return k.build();
}

export function bolt(): PartGeo {
  const k = new Kit().add(
    "steel",
    latheX(
      [
        [-112, 0],
        [-112, 4.2],
        [-96, 4.2],
        [-96, 9.2],
        [-52, 9.2],
        [-50, 8.4],
        [-40, 8.4],
        [-38.5, 7.6],
        [-38.5, 0],
      ],
      0,
      0,
      28
    ),
    // two locking lugs
    rotX(box(-50, -41, 7, 12.4, -3.8, 3.8), 80),
    rotX(box(-50, -41, 7, 12.4, -3.8, 3.8), 260),
    // cam lug that turns the bolt
    rotX(rbox(-84, -72, 7.5, 13.5, -3.5, 3.5, 1), 70)
  );
  k.add("steelBright", rotX(box(-64, -39, 7.4, 10, -2.2, 2.2), 125));
  return k.build();
}

/* ------------------------------------------------------------------ */
/* barrel and gas system                                               */
/* ------------------------------------------------------------------ */

/** Barrel crown for a barrel length in inches (16.3 in lands on AK.MUZZLE). */
export const muzzleX = (lengthIn: number) =>
  AK.MUZZLE + (lengthIn - 16.3) * 25.4;
/** Face the muzzle device seats against: 9 mm of thread shows ahead of it. */
export const deviceX = (lengthIn: number) => muzzleX(lengthIn) - 9;
/**
 * Short barrels have no room for a separate front sight block ahead of the gas
 * block, so they carry an AK-104/105 style combined gas block and front sight.
 */
export const hasCombo = (lengthIn: number) => deviceX(lengthIn) - 38 < 290;
/** Front of the combined gas block / front sight on a short barrel. */
export const comboFront = (lengthIn: number) =>
  Math.min(deviceX(lengthIn), 292);

export function barrel(lengthIn = 16.3, heavy = false): PartGeo {
  const M = muzzleX(lengthIn);
  const D = deviceX(lengthIn);
  const combo = hasCombo(lengthIn);
  const h = heavy ? 1.5 : 0;
  const pts: Pt[] = [
    [AK.BOLT_FACE, 3.95],
    [AK.BOLT_FACE, 12.5],
    [-2, 12.5],
    [-2, 11.5],
    [72, 11.5],
    [98, 9.4 + h],
    [250, 9.1 + h],
  ];
  if (combo) pts.push([D, 8.6]);
  else pts.push([D - 38, 8.4 + h], [D, 8.4 + h]);
  pts.push([D, 7], [M - 0.6, 7], [M, 6.3], [M, 3.95], [AK.BOLT_FACE, 3.95]);
  const k = new Kit().add("metal", latheX(pts, 0, 0, 40));
  // M14x1 left-hand threads showing ahead of the front sight block
  for (let x = D + 1; x < M - 1; x += 1.6) {
    k.add("metal", cylX(7.3, x, x + 0.7, 0, 0, 24));
  }
  return k.build();
}

export function rearSightBlock(): PartGeo {
  const k = new Kit().add(
    "metal",
    tubeX(14.5, 11.3, 0, 64),
    extrudeXY(
      poly(
        [
          [2, 8],
          [2, 23],
          [9, 29],
          [62, 29],
          [65, 25],
          [65, 8],
        ],
        2
      ),
      -10.5,
      10.5,
      0.8
    ),
    // ferrule the rear of the lower handguard seats in
    extrudeZY(
      withHoles(uOutline(17.2, -19.8, 12, 9), circle(0, 0, 11.6)),
      58,
      60,
      0.3
    ),
    extrudeZY(uBand(17.2, -19.8, 1, 12, 9), 58, 68, 0.2)
  );
  // tangent leaf, hinged at the front, notch at the rear
  let leaf = extrudeXY(
    poly(
      [
        [58, 29.2],
        [58, 32],
        [14, 34.6],
        [8, 34.6],
        [8, 37.8],
        [3, 37.8],
        [3, 29.2],
      ],
      0.6
    ),
    -6,
    6,
    0.4
  );
  leaf = cut(leaf, box(1, 9, 35.4, 39, -1.1, 1.1));
  // range graduations across the top of the leaf
  for (let x = 20; x <= 50; x += 6) {
    const yTop = 32 + ((58 - x) / 44) * 2.6;
    k.add("steelBright", box(x, x + 0.6, yTop - 0.3, yTop + 0.25, -5.4, -1.6));
  }
  // the stepped cam ramps the slider sets the leaf on
  const ramp = extrudeXY(
    poly(
      [
        [12, 28.5],
        [52, 28.5],
        [52, 31.6],
        [44, 31.2],
        [36, 30.6],
        [26, 29.9],
        [12, 29.4],
      ],
      0.6
    ),
    6.2,
    9.4,
    0.4
  );
  k.add("metal", ramp, mirrorZ(ramp));
  k.add("metal", leaf, cylZ(2.2, -7.4, 7.4, 56, 30.6, 12));
  // range slider and its catch
  k.add(
    "metal",
    rbox(27, 35, 29, 36.4, -7.8, 7.8, 1),
    rbox(28, 34, 30, 34.4, -9.4, 9.4, 1.2)
  );
  // gas tube latch lever on the right
  k.add(
    "metal",
    extrudeXY(
      poly(
        [
          [36, 15.5],
          [62, 18],
          [62, 24],
          [36, 21],
        ],
        1.6
      ),
      10.4,
      12.4,
      0.4
    ),
    cylZ(3, 10.4, 13.2, 59, 21, 14)
  );
  return k.build();
}

export function gasBlock(): PartGeo {
  const G = AK.GAS_Y;
  const lug = cut(
    rbox(258, 272, -21, -8.5, -5, 5, 1.5),
    cylX(3.3, 250, 280, AK.ROD_Y, 0, 14)
  );
  return new Kit()
    .add(
      "metal",
      tubeX(13, 8.9, 256, 282),
      rbox(262, 281, 0, G, -8, 8, 2),
      latheX(
        [
          [254, 0],
          [254, 9.6],
          [281, 9.6],
          [284.5, 7.4],
          [286, 0],
        ],
        G,
        0,
        32
      ),
      lug,
      cylZ(1.6, -13.4, 13.4, 270, -4.5, 10),
      // front sling loop riveted to the left of the block
      extrudeXY(
        withHoles(circle(272, 4, 5.4), circle(272, 4, 3.4)),
        -10.6,
        -8.8,
        0.3
      )
    )
    .build();
}

export function frontSightBlock(front = AK.FSB_FRONT, heavy = false): PartGeo {
  const lug = cut(
    rbox(338, 362, -20.5, -8, -5, 5, 1.5),
    cylX(3.3, 330, 370, AK.ROD_Y, 0, 14)
  );
  // protective ears either side of the post, open at the top
  const ears = poly([
    [-11, 42],
    [-11, 18, 9],
    [11, 18, 9],
    [11, 42],
    [8, 42],
    [8, 21, 6.5],
    [-8, 21, 6.5],
    [-8, 42],
  ]);
  return new Kit()
    .add(
      "metal",
      tubeX(heavy ? 13.4 : 12.2, 8.3, 330, AK.FSB_FRONT),
      extrudeXY(
        poly(
          [
            [334, 0],
            [334, 13],
            [341, 21],
            [363, 21],
            [AK.FSB_FRONT, 13],
            [AK.FSB_FRONT, 0],
          ],
          2
        ),
        -8.5,
        8.5,
        1
      ),
      extrudeZY(ears, 344, 360, 0.8),
      cylY(4.4, 20, 25, 352, 0, 16),
      cylY(1.5, 24, 38.5, 352, 0, 10),
      lug,
      rbox(348, 364, -26, -19.5, -3.2, 3.2, 1), // bayonet lug
      cylX(2, 360, 369.5, -3, 9.6, 10), // muzzle device detent
      cylZ(1.6, -12.8, 12.8, 337, -4, 10),
      cylZ(1.6, -12.8, 12.8, 362, -4, 10)
    )
    .transform(new THREE.Matrix4().makeTranslation(front - AK.FSB_FRONT, 0, 0))
    .build();
}

/** AK-104/105 style combined gas block and front sight for short barrels. */
export function comboBlock(x1: number): PartGeo {
  const x0 = 247;
  const G = AK.GAS_Y;
  const ears = poly([
    [-10.5, 50],
    [-10.5, 26, 8],
    [10.5, 26, 8],
    [10.5, 50],
    [7.6, 50],
    [7.6, 29, 6],
    [-7.6, 29, 6],
    [-7.6, 50],
  ]);
  const post = x1 - 11;
  return new Kit()
    .add(
      "metal",
      tubeX(13, 8.3, x0, x1),
      rbox(x0 + 3, x1, 0, G, -8.4, 8.4, 2),
      latheX(
        [
          [x0, 0],
          [x0, 10],
          [x1 - 2, 10],
          [x1, 8],
          [x1, 0],
        ],
        G,
        0,
        32
      ),
      extrudeZY(ears, post - 7, post + 7, 0.8),
      cylY(1.5, 28, 46, post, 0, 10),
      cylX(2, x1 - 9, x1 + 1.5, -3, 9.8, 10),
      cylZ(1.6, -13.2, 13.2, x0 + 8, -4.5, 10),
      cylZ(1.6, -13.2, 13.2, x1 - 6, -4.5, 10)
    )
    .build();
}

export function cleaningRod(front = 363): PartGeo {
  const Y = AK.ROD_Y;
  return new Kit()
    .add(
      "metal",
      cylX(3, 236, front, Y, 0, 14),
      latheX(
        [
          [234, 0],
          [234, 1.6],
          [236, 3],
          [236, 0],
        ],
        Y,
        0,
        14
      ),
      rbox(front - 1, front + 9.5, Y - 3.8, Y + 3.8, -3.4, 3.4, 1.2)
    )
    .build();
}

export function handguardRetainer(): PartGeo {
  return new Kit()
    .add(
      "metal",
      tubeX(13.5, 9.1, 232, 246),
      extrudeZY(
        withHoles(uOutline(17.8, -22.6, 12.2, 9), circle(0, 0, 9.4)),
        229.5,
        237,
        0.6
      ),
      // locking lever, swung back flat along the right side
      rbox(206, 237, 2, 6.2, 17.6, 19.6, 1),
      cylZ(2.8, 17.6, 20.4, 233, 4.1, 14)
    )
    .build();
}

/* handguards --------------------------------------------------------- */

export type HandguardStyle =
  | "wood"
  | "moe"
  | "mlok"
  | "mlok-long"
  | "quad"
  | "ultimak";

/** Front end of the long M-LOK handguard, which runs over the gas block. */
export const MLOK_LONG_X1 = 328;
/** Rail-top radius of the quad rail's side and bottom rails. */
export const QUAD_TOP = 27;
/** Top of the UltiMAK-style gas tube rail. */
export const ULTIMAK_TOP = 33;

export function gasTubeUpper(
  style: HandguardStyle,
  mat: MatKey = "furniture"
): PartGeo {
  const G = AK.GAS_Y;
  const k = new Kit().add(
    "metal",
    tubeX(7.6, 6.9, 60, 256, G, 0, 28),
    tubeX(8.6, 7.4, 238, 255, G, 0, 28),
    rbox(56, 70, 13, 26, -8.6, 8.6, 1.5)
  );
  // vent holes on each side of the exposed front of the tube
  for (const x of [242, 248]) {
    k.add(
      "steel",
      cylZ(1.6, 8.3, 8.75, x, G, 10),
      cylZ(1.6, -8.75, -8.3, x, G, 10)
    );
  }
  const hole = () => circle(0, G, 7.9);
  if (style === "wood") {
    const sec = poly([
      [-12.4, 11.8, 1.5],
      [12.4, 11.8, 1.5],
      [12.4, 21],
      ...arch(12.4, 21, 32.5).slice(1, -1),
      [-12.4, 21],
    ]);
    k.add(mat, extrudeZY(withHoles(sec, hole()), 70, 234, 2.4, 3));
  } else if (style === "moe") {
    const sec = poly(
      [
        [-12.8, 11.8],
        [12.8, 11.8],
        [13.4, 26],
        [8, 32.6],
        [-8, 32.6],
        [-13.4, 26],
      ],
      2.5
    );
    k.add(mat, extrudeZY(withHoles(sec, hole()), 70, 234, 2, 2));
    // the moulded ribs along the top
    for (const z of [-5, 0, 5]) {
      k.add(mat, rbox(80, 224, 32, 33.8, z - 1, z + 1, 0.6));
    }
  } else if (style === "ultimak") {
    // bare gas tube carrying a low rail block in front of the rear sight
    k.add(
      "black",
      extrudeZY(withHoles(rect(-11, 11, 13.6, 27, 2), hole()), 78, 206, 0.8),
      picatinny(78, 206, ULTIMAK_TOP, { phase: 0, neck: 7.4 })
    );
    for (const x of [92, 192]) {
      k.add("steel", cylZ(2.2, -12, 12, x, 16, 10));
    }
  } else if (style === "mlok-long") {
    const sec = rect(-13, 13, 11.8, 28.6, 2.5);
    // over the gas block the cover opens out into an inverted U
    const hood = poly([
      [-13, 11.8, 0],
      [-13, 31, 2.5],
      [13, 31, 2.5],
      [13, 11.8, 0],
      [10.6, 11.8, 0],
      [10.6, 30, 0],
      [-10.6, 30, 0],
      [-10.6, 11.8, 0],
    ]);
    k.add(
      "black",
      extrudeZY(withHoles(sec, hole()), 66, 250, 0.8),
      extrudeZY(hood, 248, MLOK_LONG_X1, 0.8),
      picatinny(66, MLOK_LONG_X1, AK.MI_RAIL_TOP, { phase: 0, neck: 10.6 })
    );
    for (let x = 84; x < MLOK_LONG_X1 - 14; x += 28) {
      k.add("steel", rbox(x, x + 18, 16, 24, 12.9, 13.3, 1));
      k.add("steel", rbox(x, x + 18, 16, 24, -13.3, -12.9, 1));
    }
  } else {
    const sec = rect(-13, 13, 11.8, 28.6, 2.5);
    k.add(
      "black",
      extrudeZY(withHoles(sec, hole()), 66, 234, 0.8),
      picatinny(66, 234, AK.MI_RAIL_TOP, { phase: 0, neck: 10.6 })
    );
    // lightening cuts along each side
    for (let x = 84; x < 224; x += 28) {
      k.add("steel", rbox(x, x + 18, 16, 24, 12.9, 13.3, 1));
      k.add("steel", rbox(x, x + 18, 16, 24, -13.3, -12.9, 1));
    }
  }
  return k.build();
}

/**
 * AKM lower handguard as a loft: flat on top where it meets the upper, a full
 * rounded belly, and palm swells that bulge out towards the front.
 */
function woodLower(x0: number, x1: number): Geo {
  const TOP = 11.8;
  const bottom: Pt[] = [
    [x0, -17],
    [84, -18],
    [150, -20.5],
    [200, -22.6],
    [218, -22.2],
    [x1, -18.5],
  ];
  const rings: THREE.Vector3[][] = [];
  const N = 32;
  const stations: number[] = [x0, x0 + 1.2];
  for (let x = x0 + 6; x < x1 - 5; x += 7) stations.push(x);
  stations.push(x1 - 1.2, x1);
  for (const x of stations) {
    // ends are eased in so they read as sanded edges, not saw cuts
    const ease = x === x0 || x === x1 ? 0.94 : 1;
    const bot = lerpTable(bottom, x);
    const swell = 2.6 * Math.exp(-(((x - 196) / 24) ** 2));
    const w = (15.6 + swell + (0.4 * (x - x0)) / (x1 - x0)) * ease;
    const a2 = ease === 1 ? 1 : 0.985;
    const ring: THREE.Vector3[] = [];
    // outer skin from the right top edge, under the belly, to the left top edge
    for (let q = 0; q <= N; q++) {
      const t = -(Math.PI * q) / N;
      const cs = Math.cos(t);
      const sn = Math.abs(Math.sin(t));
      const u = Math.sign(cs) * Math.abs(cs) ** (2 / 2.5);
      const v = sn ** (2 / 2.5);
      ring.push(new THREE.Vector3(x, TOP - (TOP - bot) * a2 * v, w * u));
    }
    // then back along the barrel channel: walls and a round bottom
    const R = 12.4;
    const H = 11.6;
    const yw = -Math.sqrt(R * R - H * H);
    ring.push(new THREE.Vector3(x, TOP, -H), new THREE.Vector3(x, yw, -H));
    const a0 = Math.atan2(yw, -H);
    const a1 = Math.atan2(yw, H) + Math.PI * 2;
    for (let q = 1; q < 12; q++) {
      const t = a0 + ((a1 - a0) * q) / 12;
      ring.push(new THREE.Vector3(x, R * Math.sin(t), R * Math.cos(t)));
    }
    ring.push(new THREE.Vector3(x, yw, H), new THREE.Vector3(x, TOP, H));
    rings.push(ring);
  }
  return loft(rings);
}

/** The barrel channel along the top of a lower handguard. */
function barrelChannel(g: Geo, x0: number, x1: number): Geo {
  let out = cut(g, cylX(12.4, x0 - 5, x1 + 5, 0, 0, 32));
  out = cut(out, box(x0 - 5, x1 + 5, 0, 20, -11.6, 11.6));
  return out;
}

export function lowerHandguard(
  style: HandguardStyle,
  mat: MatKey = "furniture"
): PartGeo {
  const x0 = AK.HG_REAR;
  const x1 = AK.HG_FRONT;
  const k = new Kit();
  if (style === "wood") {
    k.add(mat, woodLower(x0, x1));
    return k.build();
  }
  if (style === "moe") {
    const side = extrudeXY(
      poly([
        [x0, 11.8, 0],
        [x1, 11.8, 0],
        [x1, -27, 2],
        [222, -29.5, 2],
        [214, -22, 4],
        [90, -21.5, 10],
        [x0, -18, 3],
      ]),
      -17,
      17,
      4,
      2
    );
    k.add(mat, barrelChannel(side, x0, x1));
    // horizontal grip ribs down each side
    for (const y of [-3, -8, -13]) {
      const r = rbox(84, 206, y - 1, y + 1, 16.4, 17.7, 0.6);
      k.add(mat, r, mirrorZ(r));
    }
    return k.build();
  }

  if (style === "quad") {
    // aluminium quad rail: a U body with Picatinny at 3, 6 and 9 o'clock
    const q0 = AK.HG_REAR + 4;
    const q1 = AK.HG_FRONT - 1;
    k.add(
      "black",
      extrudeZY(uBand(19, -19, 2.6, 11.8, 7), q0, q1, 0.6),
      box(q0, q1, 4, 11.8, 16.4, 19),
      mirrorZ(box(q0, q1, 4, 11.8, 16.4, 19))
    );
    for (const roll of [90, 180, 270]) {
      k.add(
        "black",
        picatinny(q0 + 8, q1 - 2, QUAD_TOP, { phase: 0, neck: 9, roll })
      );
    }
    return k.build();
  }

  // aluminium M-LOK lower: five flat faces from 3 to 9 o'clock
  const a0 = AK.MLOK_X0;
  const a1 = style === "mlok-long" ? MLOK_LONG_X1 : AK.MLOK_X1;
  const R = AK.MLOK_R;
  const WALL = 2.6;
  const half = R * Math.tan(Math.PI / 8);
  for (const angle of [90, 135, 180, 225, 270]) {
    const plate = rect(a0, a1, -half, half);
    if (angle % 90 === 0) {
      for (let cx = a0 + 34; cx + 18 < a1; cx += 40) {
        plate.holes.push(slot(cx, 0, 32, 7));
      }
    } else {
      for (let cx = a0 + 46; cx + 18 < a1; cx += 40) {
        plate.holes.push(slot(cx, 0, 18, 7));
      }
    }
    k.add("black", rotX(extrudeXZ(plate, R - WALL, R, 0.5), angle));
    // thicker bands at both ends that hold the faces together
    for (const [b0, b1] of [
      [a0, a0 + 10],
      [a1 - 8, a1],
    ]) {
      k.add(
        "black",
        rotX(
          extrudeXZ(
            rect(b0, b1, -half - 0.5, half + 0.5),
            R - WALL,
            R + 0.8,
            0.4
          ),
          angle
        )
      );
    }
  }
  // side walls run up to meet the upper handguard
  const wall = box(a0, a1, half - 0.4, 11.8, R - WALL, R);
  k.add("black", wall, mirrorZ(wall));
  return k.build();
}

/* muzzle devices: local x = 0 at the front sight block face ----------- */

export type MuzzleStyle =
  | "slant"
  | "ak74"
  | "flash"
  | "suppressor"
  | "modern"
  | "drakon"
  | "dualport"
  | "ak12"
  | "booster";

export const MUZZLE_LEN: Record<MuzzleStyle, number> = {
  slant: 33,
  ak74: 72,
  flash: 60,
  suppressor: 196,
  modern: 58,
  drakon: 62,
  dualport: 50,
  ak12: 70,
  booster: 58,
};

/** Plain threaded cylinder that the ported brakes are cut from. */
function brakeBlank(len: number, r: number): Geo {
  return latheX([
    [0, 7],
    [0, r - 0.6],
    [1.2, r],
    [len - 3, r],
    [len, r - 1.6],
    [len, 4.8],
    [10, 4.8],
    [10, 7],
    [0, 7],
  ]);
}

export function muzzleDevice(style: MuzzleStyle): PartGeo {
  const k = new Kit();
  if (style === "slant") {
    let body = latheX([
      [0, 7],
      [0, 9.6],
      [1.2, 10.2],
      [33, 10.2],
      [33, 4.7],
      [10, 4.7],
      [10, 7],
      [0, 7],
    ]);
    // the slanted face, longer underneath, that pushes the muzzle down
    body = cut(body, rotZ(box(27.5, 90, -40, 40, -40, 40), 29, [27.5, 0, 0]));
    k.add("metal", body);
  } else if (style === "ak74") {
    let body = latheX([
      [0, 7],
      [0, 10.4],
      [1.2, 11],
      [64, 11],
      [72, 9.6],
      [72, 4.7],
      [10, 4.7],
      [10, 7],
      [0, 7],
    ]);
    body = cut(
      body,
      merge([
        box(44, 58, -5.6, 5.6, -16, 16), // big side windows
        box(16, 34, 6, 16, -1.8, 1.8), // top vent slot
        rotX(cylY(1.8, 4, 16, 22, 0, 10), -40), // vent holes, upper left
        rotX(cylY(1.8, 4, 16, 30, 0, 10), -40),
        rotX(cylY(1.8, 4, 16, 38, 0, 10), -40),
      ])
    );
    k.add("metal", body);
  } else if (style === "flash") {
    let body = latheX([
      [0, 7],
      [0, 9.8],
      [1.2, 10.4],
      [56, 10.4],
      [60, 9.2],
      [60, 7.2],
      [14, 7.2],
      [14, 4.7],
      [10, 4.7],
      [10, 7],
      [0, 7],
    ]);
    body = cut(
      body,
      merge(
        [45, 135, 225, 315].map((a) => rotX(box(24, 64, 6.4, 14, -1.6, 1.6), a))
      )
    );
    k.add("metal", body);
  } else if (style === "modern") {
    let body = brakeBlank(58, 11);
    body = cut(
      body,
      merge([
        box(22, 30, -5, 5, -16, 16),
        box(35, 43, -5, 5, -16, 16),
        box(48, 54, -4, 4, -16, 16),
      ])
    );
    body = cut(
      body,
      merge([
        cylY(1.8, 3, 16, 25, 0, 10),
        cylY(1.8, 3, 16, 31, 0, 10),
        cylY(1.8, 3, 16, 38, 0, 10),
      ])
    );
    k.add("metal", body);
  } else if (style === "drakon") {
    let body = brakeBlank(62, 12);
    body = cut(
      body,
      merge([
        box(16, 27, -6.5, 6.5, -18, 18),
        box(31, 42, -6.5, 6.5, -18, 18),
        box(46, 57, -6.5, 6.5, -18, 18),
      ])
    );
    body = cut(
      body,
      merge([20, 36, 51].map((x) => box(x - 2, x + 2, 4, 16, -5, 5)))
    );
    k.add("steel", body);
  } else if (style === "dualport") {
    let body = brakeBlank(50, 11);
    body = cut(
      body,
      merge([box(22, 32, -6, 6, -16, 16), box(37, 46, -6, 6, -16, 16)])
    );
    k.add("metal", body);
  } else if (style === "ak12") {
    let body = latheX([
      [0, 7],
      [0, 11.4],
      [1.2, 12],
      [70, 12],
      [70, 8.6],
      [64, 8.6],
      [64, 4.8],
      [10, 4.8],
      [10, 7],
      [0, 7],
    ]);
    body = cut(
      body,
      merge([
        box(38, 60, -7.5, 7.5, -18, 18), // big lateral windows
        box(20, 32, 6.5, 18, -2.2, 2.2), // top slot
      ])
    );
    k.add("metal", body);
  } else if (style === "booster") {
    // Krinkov-style expansion chamber with a flared bell
    k.add(
      "metal",
      latheX(
        [
          [0, 7],
          [0, 10],
          [10, 10],
          [16, 13.5],
          [50, 13.5],
          [58, 15.5],
          [58, 12.5],
          [52, 10.5],
          [18, 10.5],
          [14, 4.8],
          [10, 4.8],
          [10, 7],
          [0, 7],
        ],
        0,
        0,
        36
      )
    );
  } else {
    const L = MUZZLE_LEN.suppressor;
    const pts: Pt[] = [
      [16, 4.4],
      [16, 16],
      [22, 22],
    ];
    for (let x = 24; x < 40; x += 3.4) {
      pts.push([x, 22], [x + 0.7, 21.2], [x + 1.7, 21.2], [x + 2.4, 22]);
    }
    pts.push(
      [L - 6, 22],
      [L - 2, 20],
      [L, 20],
      [L, 5],
      [L - 6, 5],
      [L - 6, 4.4],
      [16, 4.4]
    );
    k.add("black", latheX(pts, 0, 0, 44));
    // 14x1 LH adapter the suppressor mount threads onto
    k.add(
      "steel",
      latheX([
        [0, 7],
        [0, 10.4],
        [18, 10.4],
        [18, 4.4],
        [10, 4.4],
        [10, 7],
        [0, 7],
      ])
    );
  }
  return k.build();
}

/* ------------------------------------------------------------------ */
/* fire control group                                                  */
/* ------------------------------------------------------------------ */

const TRIGGER_PIN: Pt = [-140, -27];
const HAMMER_PIN: Pt = [-112, -26];

export function trigger(enhanced: boolean, mat: MatKey, flat = false): PartGeo {
  const body: Corner[] = [
    [-119, -28],
    [-123, -22],
    [-150, -23],
    [-162, -26],
    [-162, -31],
    [-143.5, -34],
  ];
  const blade: Corner[] = flat
    ? [
        [-145, -38],
        [-146.5, -63, 1],
        [-140.5, -64, 1],
        [-139.5, -38],
      ]
    : enhanced
      ? [
          [-144, -38],
          [-144.6, -62, 2.5],
          [-137.2, -62.4, 2.5],
          [-137, -38],
        ]
      : [
          [-143.5, -38],
          [-145.6, -47],
          [-145.2, -56],
          [-139.6, -63.6, 1.5],
          [-135.2, -62, 1.5],
          [-139, -56],
          [-139.2, -48],
          [-136.4, -38],
        ];
  const front: Corner[] = [
    [-133, -33],
    [-121, -31],
  ];
  return new Kit()
    .add(mat, extrudeXY(poly([...body, ...blade, ...front], 1.2), -3, 3, 0.8))
    .build();
}

export function hammer(): PartGeo {
  return new Kit()
    .add(
      "steel",
      extrudeXY(
        poly(
          [
            [-105, -31],
            [-104, -23.5],
            [-110, -19],
            [-140, -12.5],
            [-155, -10],
            [-158.5, -15],
            [-150, -20],
            [-118, -33],
          ],
          2
        ),
        -4.6,
        4.6,
        0.8
      ),
      cylZ(5.4, -4.8, 4.8, HAMMER_PIN[0], HAMMER_PIN[1], 18)
    )
    .add("steelBright", helixX(2.6, 0.6, -106, -96, 3.5, -26, 6))
    .build();
}

export function disconnector(): PartGeo {
  return new Kit()
    .add(
      "steelBright",
      extrudeXY(
        poly(
          [
            [-162, -24.5],
            [-140, -21],
            [-135.5, -17.5],
            [-138.5, -15.5],
            [-144, -18.6],
            [-162, -21.4],
          ],
          0.8
        ),
        -1.8,
        1.8,
        0.3
      )
    )
    .build();
}

export function firePins(): PartGeo {
  const H = AK.HALF + 0.9;
  return new Kit()
    .add(
      "steelBright",
      cylZ(2, -H, H, TRIGGER_PIN[0], TRIGGER_PIN[1], 12),
      cylZ(2, -H, H, HAMMER_PIN[0], HAMMER_PIN[1], 12)
    )
    .build();
}

export type SafetyStyle = "std" | "notch" | "tab";

export function safetyLever(style: SafetyStyle = "std"): PartGeo {
  const z0 = AK.HALF + 0.2;
  const z1 = z0 + 1.6;
  // the hold-open notch catches the charging handle with the bolt locked back
  const notch: [number, number, number][] =
    style === "std"
      ? []
      : [
          [-170, 9.6, 0.6],
          [-170, 3.6, 0.8],
          [-161, 3.6, 0.8],
          [-161, 9.6, 0.6],
        ];
  const lever = poly(
    [
      [-224, -8],
      [-206, 9.6],
      ...notch,
      [-127, 9.6],
      [-121, 6],
      [-121, 0.8],
      [-128, -0.4],
      [-200, -1.6],
      [-209, -18],
    ],
    2
  );
  return new Kit()
    .add(
      "metal",
      extrudeXY(lever, z0, z1, 0.4),
      cylZ(7, z0, z1, -216, -11, 24),
      cylZ(3.2, z1, z1 + 1, -216, -11, 16),
      // finger tab, bent out at the front
      style === "tab"
        ? extrudeXY(
            poly(
              [
                [-134, 3],
                [-116, 3],
                [-112, -4],
                [-114, -16],
                [-124, -16],
                [-134, -6],
              ],
              2.5
            ),
            z1 - 0.6,
            z1 + 4.2,
            0.8,
            2
          )
        : rbox(-130, -119, -6, 3, z1 - 0.6, z1 + 3.6, 1)
    )
    .build();
}

export type KnobStyle = "round" | "paddle";

/** Charging handle extension that screws onto the end of the carrier's handle. */
export function chargingKnob(style: KnobStyle): PartGeo {
  const k = new Kit();
  if (style === "round") {
    k.add(
      "black",
      latheX(
        [
          [0, 0],
          [0, 5.4],
          [2, 7.2],
          [14, 7.2],
          [16, 5.8],
          [16, 0],
        ],
        0,
        0,
        24
      )
        .rotateY(-Math.PI / 2)
        .translate(-118, 8.5, 28.6)
    );
    for (let z = 32; z < 43; z += 2.6) {
      k.add("black", cylZ(7.6, z, z + 1, -118, 8.5, 24));
    }
  } else {
    // wide flat paddle for a thumb or the edge of the hand
    k.add(
      "black",
      extrudeXY(
        poly(
          [
            [-128, 2],
            [-108, 2],
            [-104, 22],
            [-130, 22],
          ],
          3
        ),
        28.6,
        33,
        1,
        2
      ),
      cylZ(5, 28.4, 30, -118, 8.5, 18)
    );
  }
  return k.build();
}

export function magCatch(): PartGeo {
  return new Kit()
    .add(
      "metal",
      extrudeXY(
        poly(
          [
            [-103, -26],
            [-108, -26],
            [-109.5, -38],
            [-112, -49],
            [-115, -55],
            [-101, -55],
            [-103.5, -49],
            [-104, -38],
          ],
          1
        ),
        -7,
        7,
        0.8
      ),
      cylZ(1.8, -AK.HALF - 0.8, AK.HALF + 0.8, -106, -31, 10)
    )
    .build();
}

/* ------------------------------------------------------------------ */
/* grips and stocks                                                    */
/* ------------------------------------------------------------------ */

export type GripStyle =
  | "wood"
  | "bakelite"
  | "moe"
  | "uspalm"
  | "k2"
  | "finger";

export function pistolGrip(style: GripStyle, matOverride?: MatKey): PartGeo {
  // drawn upright with the top centre at the origin, then leaned back
  const outlines: Record<GripStyle, Corner[]> = {
    wood: [
      [16, 0, 0],
      [16.6, -30],
      [14.6, -62],
      [13, -100],
      [8, -105],
      [-16, -103],
      [-19, -60],
      [-18, -24],
      [-15, 0, 0],
    ],
    bakelite: [
      [16, 0, 0],
      [16.6, -30],
      [14.6, -62],
      [13, -100],
      [8, -105],
      [-16, -103],
      [-19, -60],
      [-18, -24],
      [-15, 0, 0],
    ],
    moe: [
      [17, 0, 0],
      [18.5, -27],
      [16.4, -34],
      [17.6, -46],
      [15, -102],
      [9, -107],
      [-18, -107],
      [-21.5, -60],
      [-20.5, -22],
      [-24, -6],
      [-19, 0, 0],
    ],
    k2: [
      [18, 0, 0],
      [19.5, -24],
      [18, -50],
      [17, -92],
      [11, -98],
      [-19, -98],
      [-22.5, -60],
      [-21, -18],
      [-26, -2],
      [-20, 0, 0],
    ],
    finger: [
      [16, 0, 0],
      [17.5, -22],
      [14.5, -32],
      [18, -44],
      [15, -55],
      [18, -67],
      [14.5, -79],
      [15.5, -100],
      [8, -105],
      [-17, -103],
      [-20, -60],
      [-18.5, -24],
      [-15, 0, 0],
    ],
    uspalm: [
      [17, 0, 0],
      [19.2, -20],
      [18, -52],
      [15.5, -100],
      [6, -108],
      [-18, -106],
      [-23.5, -70],
      [-22, -38],
      [-17, -8],
      [-15, 0, 0],
    ],
  };
  const half = style === "wood" || style === "bakelite" ? 13 : 14.5;
  const mat: MatKey =
    matOverride ??
    (style === "bakelite"
      ? "bakelite"
      : style === "finger"
        ? "rubber"
        : "furniture");
  const outline = outlines[style];
  const frontPts: Pt[] = outline
    .filter((q) => q[0] > 0)
    .map((q): Pt => [q[1], q[0]])
    .sort((a, b) => a[0] - b[0]);
  const backPts: Pt[] = outline
    .filter((q) => q[0] < 0)
    .map((q): Pt => [q[1], q[0]])
    .sort((a, b) => a[0] - b[0]);
  const yBot = Math.max(frontPts[0][0], backPts[0][0]);
  /** Grip section at height y: an egg, fuller at the palm, with a swell mid-way. */
  const section = (y: number) => {
    const f = lerpTable(frontPts, y);
    const b = lerpTable(backPts, y);
    const swell = Math.exp(-(((y + 52) / 26) ** 2));
    return { c: (f + b) / 2, a: (f - b) / 2, w: half * (0.84 + 0.16 * swell) };
  };
  const ringAt = (y: number, scale: number) => {
    const { c, a, w } = section(y);
    return superRing(
      36,
      2.3,
      (u, v) =>
        new THREE.Vector3(c + a * scale * u, y, w * scale * v * (1 - 0.16 * u))
    );
  };
  const rings: THREE.Vector3[][] = [];
  const steps = 22;
  for (let i = 0; i <= steps; i++) {
    const y = 6 + ((yBot + 2.5 - 6) * i) / steps;
    rings.push(ringAt(y, 1));
  }
  // round the heel of the grip over its last few millimetres
  rings.push(ringAt(yBot + 1.2, 0.93), ringAt(yBot + 0.3, 0.78));
  const surfZ = (x: number, y: number) => {
    const { c, a, w } = section(y);
    const u = Math.max(-1, Math.min(1, (x - c) / a));
    return w * (1 - Math.abs(u) ** 2.3) ** (1 / 2.3) * (1 - 0.16 * u);
  };
  /** Raised pad that follows the grip's surface, in segments. */
  const onSurface = (
    x0: number,
    x1: number,
    y0: number,
    y1: number,
    proud = 0.4
  ) => {
    const out: Geo[] = [];
    const ny = Math.max(1, Math.round((y1 - y0) / 8));
    const nx = Math.max(1, Math.round((x1 - x0) / 9));
    for (let i = 0; i < ny; i++) {
      for (let j = 0; j < nx; j++) {
        const ya = y0 + ((y1 - y0) * i) / ny;
        const yb = y0 + ((y1 - y0) * (i + 1)) / ny;
        const xa = x0 + ((x1 - x0) * j) / nx;
        const xb = x0 + ((x1 - x0) * (j + 1)) / nx;
        const z = surfZ((xa + xb) / 2, (ya + yb) / 2);
        const r = box(xa, xb, ya, yb, z - 1.4, z + proud);
        out.push(r, mirrorZ(r));
      }
    }
    return out;
  };
  const geos: Geo[] = [loft(rings)];
  if (style === "bakelite") {
    // the moulded ribs of a bakelite grip
    for (const x of [-10, -4, 2, 8])
      geos.push(...onSurface(x - 1.2, x + 1.2, -90, -16, 0.6));
  } else if (style === "moe") {
    for (let y = -84; y <= -36; y += 8)
      geos.push(...onSurface(-14, 10, y, y + 3, 0.5));
  } else if (style === "uspalm") {
    // textured side panels
    geos.push(...onSurface(-13, 11, -88, -20, 0.7));
  }
  const bottom = yBot;
  const rake = style === "k2" ? 8 : style === "moe" ? 16 : 18;
  const place = (g: Geo) => tr(rotZ(g, -rake), -203, AK.BOTTOM, 0);
  return new Kit()
    .add(mat, geos.map(place))
    .add("steel", place(cylY(4, bottom - 0.5, bottom + 3, -3, 0, 12)))
    .build();
}

export type StockStyle =
  | "wood"
  | "moe"
  | "zhukov"
  | "triangle"
  | "under"
  | "leftfold";

/** Profile of the AKM wood stock: comb, belly and width along its length. */
const WOOD_STOCK = {
  front: AK.REAR - 0.6,
  butt: -474,
  top: (x: number) =>
    6 - ((x - (AK.REAR - 0.6)) * 35) / (-474 - (AK.REAR - 0.6)),
  bottom: [
    [-474, -148],
    [-300, -63.5],
    [-262, -47],
    [AK.REAR - 0.6, -38],
  ] as Pt[],
  width: [
    [-474, 16.4],
    [-400, 15.6],
    [-300, 12.8],
    [-262, 12],
    [AK.REAR - 0.6, 12.8],
  ] as Pt[],
};

function stockRing(x: number, scale = 1, at = x): THREE.Vector3[] {
  const top = WOOD_STOCK.top(x);
  const bot = lerpTable(WOOD_STOCK.bottom, x);
  const w = lerpTable(WOOD_STOCK.width, x) * scale;
  const c = (top + bot) / 2;
  const a = ((top - bot) / 2) * scale;
  // an upright oval, a little squarer than an ellipse, narrowing to the toe
  return superRing(
    40,
    2.6,
    (u, v) =>
      new THREE.Vector3(at, c + a * v, w * u * (1 - 0.2 * Math.max(0, -v)))
  );
}

/** Half width of the wood stock's surface at (x, y), for parts that sit on it. */
function stockSurfaceZ(x: number, y: number): number {
  const top = WOOD_STOCK.top(x);
  const bot = lerpTable(WOOD_STOCK.bottom, x);
  const w = lerpTable(WOOD_STOCK.width, x);
  const c = (top + bot) / 2;
  const a = (top - bot) / 2;
  const v = Math.max(-1, Math.min(1, (y - c) / a));
  const u = (1 - Math.abs(v) ** 2.6) ** (1 / 2.6);
  return w * u * (1 - 0.2 * Math.max(0, -v));
}

function woodStock(k: Kit) {
  const { front, butt } = WOOD_STOCK;
  const xs: number[] = [];
  for (let i = 0; i <= 26; i++) xs.push(front + ((butt - front) * i) / 26);
  const rings = xs.map((x) => stockRing(x));
  // round the very front edge where the stock meets the receiver
  rings.unshift(stockRing(front, 0.96, front + 0.8));
  k.add("furniture", loft(rings));
  // steel butt plate following the end of the stock, with its trap door
  k.add(
    "metal",
    loft([
      stockRing(butt, 1.02, butt + 0.4),
      stockRing(butt, 1.03, butt - 5.4),
      stockRing(butt, 0.98, butt - 6.4),
    ]),
    rbox(butt - 7.4, butt - 5.6, -112, -60, -8.5, 8.5, 1.5)
  );
  // tang of the rear trunnion running back over the wrist, and its screw
  const t0 = WOOD_STOCK.top(-246);
  const t1 = WOOD_STOCK.top(-292);
  k.add(
    "metal",
    extrudeXY(
      poly(
        [
          [-246, t0 + 0.7],
          [-292, t1 + 0.7],
          [-292, t1 - 2],
          [-246, t0 - 2],
        ],
        1
      ),
      -5.5,
      5.5,
      0.5
    ),
    sphere(2.6, -284, WOOD_STOCK.top(-284) + 0.7, 0, 12).scale(1, 0.45, 1)
  );
  // sling swivel plate and loop on the left
  const sz = stockSurfaceZ(-400, -40);
  k.add(
    "metal",
    rbox(-414, -386, -45, -35, -sz - 0.8, -sz + 0.6, 1.5),
    extrudeXY(
      withHoles(circle(-400, -40, 6.2), circle(-400, -40, 4.2)),
      -sz - 2.2,
      -sz - 0.8,
      0.3
    )
  );
}

export function stock(style: StockStyle): PartGeo {
  const k = new Kit();
  const R = AK.REAR + 1.5;
  if (style === "wood") {
    woodStock(k);
    return k.build();
  }
  if (style === "moe") {
    const body = withHoles(
      poly([
        [R, 8.2, 0],
        [-280, 8.2, 8],
        [-462, -15, 4],
        [-462, -142, 4],
        [-444, -142, 6],
        [-300, -64, 20],
        [-262, -46, 10],
        [R, AK.BOTTOM, 0],
      ]),
      slot(-447, -112, 22, 6, 90)
    );
    k.add("furniture", extrudeXY(body, -16, 16, 4, 2));
    // storage door outline on the side
    const door = rbox(-420, -350, -50, -30, 15.6, 16.6, 2);
    k.add("furniture", door, mirrorZ(door));
    k.add(
      "rubber",
      extrudeXY(
        poly(
          [
            [-461, -14],
            [-475, -15.5],
            [-475, -143.5],
            [-461, -143],
          ],
          3
        ),
        -16.5,
        16.5,
        3,
        3
      )
    );
    return k.build();
  }
  if (style === "zhukov") {
    // folding hinge block on the receiver, knuckle on the right
    k.add(
      "black",
      rbox(-262, R, -36, 10, -16, 16, 3),
      cylY(4.8, -36, 10, -258, 0, 18).translate(0, 0, 17)
    );
    const body = withHoles(
      poly([
        [-262, 10, 0],
        [-454, 1, 4],
        [-454, -126, 4],
        [-438, -128, 8],
        [-300, -48, 20],
        [-262, -36, 0],
      ]),
      poly(
        [
          [-296, -6],
          [-426, -12],
          [-426, -94],
        ],
        10
      )
    );
    k.add("furniture", extrudeXY(body, -15, 15, 4, 3));
    k.add(
      "rubber",
      extrudeXY(
        poly(
          [
            [-453, 1],
            [-466, 0],
            [-466, -127],
            [-453, -127],
          ],
          3
        ),
        -15.5,
        15.5,
        3,
        3
      )
    );
    return k.build();
  }
  if (style === "under") {
    // AKMS-pattern: two stamped struts that swing down under the receiver
    k.add("metal", rbox(-262, R, -38, -22, -14, 14, 2));
    const strut = withHoles(
      poly(
        [
          [-250, 2],
          [-470, -22],
          [-470, -112],
          [-258, -34],
        ],
        5
      ),
      poly(
        [
          [-272, -6],
          [-456, -32],
          [-456, -100],
          [-272, -26],
        ],
        4
      )
    );
    const side = extrudeXY(strut, 11.5, 14.5, 1, 2);
    k.add("metal", side, mirrorZ(side));
    k.add(
      "metal",
      extrudeXY(
        poly(
          [
            [-466, -18],
            [-478, -20],
            [-480, -60],
            [-476, -116],
            [-466, -114],
          ],
          4
        ),
        -15,
        15,
        2,
        2
      ),
      cylZ(4, -16, 16, -255, -30, 16)
    );
    return k.build();
  }
  if (style === "leftfold") {
    // AK-74M pattern polymer stock that folds to the left
    k.add(
      "black",
      rbox(-262, R, -36, 8, -15, 15, 3),
      cylY(4.6, -36, 8, -258, 0, 18).translate(0, 0, -16.5)
    );
    const body = withHoles(
      poly([
        [-262, 8, 0],
        [-452, -14, 4],
        [-452, -136, 4],
        [-436, -138, 8],
        [-300, -60, 20],
        [-262, -36, 0],
      ]),
      slot(-372, -40, 120, 14, -7)
    );
    k.add("furniture", extrudeXY(body, -15, 15, 4, 2));
    k.add("rubber", rbox(-462, -451, -138, -13, -15, 15, 3, 3));
    return k.build();
  }
  // triangle side folder: welded steel frame on a hinge block
  k.add(
    "metal",
    rbox(-258, R, -34, 6, -14, 14, 2),
    cylY(4.4, -34, 6, -254, 0, 16).translate(0, 0, 15)
  );
  const frame = withHoles(
    poly(
      [
        [-258, 5],
        [-466, -20],
        [-466, -142],
        [-258, -33],
      ],
      6
    ),
    poly(
      [
        [-276, -4],
        [-452, -31],
        [-452, -125],
        [-276, -22],
      ],
      4
    )
  );
  k.add("metal", extrudeXY(frame, -6.5, 6.5, 3, 3));
  k.add("polymer", rbox(-478, -465, -144, -18, -14, 14, 3, 3));
  return k.build();
}

/* ------------------------------------------------------------------ */
/* magazines                                                           */
/* ------------------------------------------------------------------ */

export type MagStyle = "steel" | "pmag" | "pmagm3" | "ak74" | "drum";
const MAG_LEN: Record<number, number> = { 10: 104, 20: 160, 30: 222, 40: 285 };

export function magazine(
  style: MagStyle,
  rounds: number,
  mat: MatKey
): PartGeo {
  const drum = style === "drum";
  // a drum is fed by a short curved tower; the 5.45 body curves far less
  const L = drum
    ? 60
    : style === "ak74"
      ? 216
      : (MAG_LEN[rounds] ?? MAG_LEN[30]);
  const XC = (AK.MAG_FRONT + AK.MAG_REAR) / 2;
  const Y0 = -8;
  const S0 = 26;
  const R = style === "ak74" ? 430 : 235;
  const TOP = (AK.MAG_FRONT - AK.MAG_REAR) / 2 - 0.4;
  /** Point `off` mm in front of the centreline, `s` mm down it. */
  const at = (s: number, off: number): Pt => {
    if (s <= S0) return [XC + off, Y0 - s];
    const th = (s - S0) / R;
    const px = XC + R * (1 - Math.cos(th));
    const py = Y0 - S0 - R * Math.sin(th);
    return [px + off * Math.cos(th), py + off * Math.sin(th)];
  };
  // the body flares slightly towards the floorplate
  const front = (s: number) => TOP + (4 * Math.max(0, s - S0)) / 200;
  const rear = (s: number) => -TOP - (1.5 * Math.max(0, s - S0)) / 200;
  const band = (
    s0: number,
    s1: number,
    a: (s: number) => number,
    b: (s: number) => number,
    steps: number
  ): Pt[] => {
    const pts: Pt[] = [];
    for (let i = 0; i <= steps; i++) {
      const s = s0 + ((s1 - s0) * i) / steps;
      pts.push(at(s, a(s)));
    }
    for (let i = steps; i >= 0; i--) {
      const s = s0 + ((s1 - s0) * i) / steps;
      pts.push(at(s, b(s)));
    }
    return pts;
  };
  const k = new Kit();
  const polymer = style === "pmag" || style === "pmagm3";
  const half = polymer ? 13 : 12.5;
  k.add(mat, extrudeXY(poly(band(0, L, front, rear, 24)), -half, half, 1.2, 2));
  // locking lug at the front, catch lug at the rear
  k.add(
    mat,
    extrudeXY(
      poly(
        band(4, 12, (s) => front(s) + 3, front, 1),
        0.6
      ),
      -6,
      6,
      0.4
    ),
    extrudeXY(
      poly(
        band(16, 24, rear, (s) => rear(s) - 3, 1),
        0.6
      ),
      -8,
      8,
      0.4
    )
  );
  if (drum) {
    // the drum hangs from the tower, its winding key on the left
    const [tx, ty] = at(L, 0);
    const cx = tx + 18;
    const cy = ty - 66;
    const D = 30;
    k.add(
      mat,
      cylZ(80, -D + 3, D - 3, cx, cy, 48),
      cylZ(81.5, D - 3, D, cx, cy, 48),
      cylZ(81.5, -D, -D + 3, cx, cy, 48),
      cylZ(22, D - 1, D + 4, cx, cy, 24),
      cylZ(30, -D - 3, -D + 1, cx, cy, 24),
      // feed tower fairing into the drum
      extrudeXY(
        poly(band(L - 18, L + 4, front, rear, 4), 2),
        -half - 1,
        half + 1,
        1
      )
    );
    k.add("steel", box(cx - 4, cx + 4, cy - 22, cy + 22, -D - 6, -D - 2.5));
    // pressed stiffening rings on both faces, stepping up towards the hub
    const steps: [number, MatKey][] = [
      [72, mat],
      [68, "black"],
      [54, mat],
      [50, "black"],
      [38, mat],
    ];
    steps.forEach(([r, m], i) => {
      const t = 0.8 * (i + 1);
      k.add(
        m,
        cylZ(r, D - 0.5, D + t, cx, cy, 48),
        cylZ(r, -D - t, -D + 0.5, cx, cy, 48)
      );
    });
  }
  // floorplate
  const fp = polymer ? 4 : 2.4;
  if (!drum)
    k.add(
      mat,
      extrudeXY(
        poly(
          band(
            L - 1,
            L + 5.5,
            (s) => front(s) + 2,
            (s) => rear(s) - fp,
            2
          ),
          1.4
        ),
        -half - 1.2,
        half + 1.2,
        1.2
      )
    );
  if (drum) {
    // no body ribs: the drum carries the detail
  } else if (style === "steel" || style === "ak74") {
    // the pressed reinforcing ribs down each side and the spine at the back
    for (const [a, b] of [
      [12, 16],
      [-16, -12],
    ] as Pt[]) {
      const r = extrudeXY(
        poly(
          band(
            36,
            L - 10,
            () => b,
            () => a,
            16
          )
        ),
        half - 0.4,
        half + 0.45,
        0.3
      );
      k.add(mat, r, mirrorZ(r));
    }
    k.add(
      mat,
      extrudeXY(
        poly(
          band(
            30,
            L - 4,
            (s) => rear(s) + 0.5,
            (s) => rear(s) - 1.4,
            16
          )
        ),
        -3,
        3,
        0.6
      )
    );
  } else {
    // PMAG texture bands over the lower body
    const t0 = Math.min(110, L * 0.5);
    if (style === "pmagm3") {
      // the Gen M3's raised grip panel high on each side
      const panel = extrudeXY(
        poly(
          band(
            34,
            t0 - 10,
            (q) => front(q) - 7,
            (q) => rear(q) + 7,
            6
          ),
          3
        ),
        half - 0.3,
        half + 0.7,
        0.3
      );
      k.add(mat, panel, mirrorZ(panel));
    }
    for (let s = t0; s < L - 14; s += 9) {
      k.add(
        mat,
        extrudeXY(
          poly(
            band(
              s,
              s + 4,
              (q) => front(q) + 0.5,
              (q) => rear(q) - 0.5,
              1
            )
          ),
          -half - 0.5,
          half + 0.5,
          0.4
        )
      );
    }
  }
  // the top round, held under the feed lips
  k.add(
    "brass",
    latheX(
      [
        [-98, 0],
        [-98, 5.6],
        [-67, 5],
        [-63, 4.4],
        [-59.4, 4.4],
        [-59.4, 0],
      ],
      -12,
      3.5,
      18
    )
  );
  k.add(
    "copper",
    latheX(
      [
        [-60, 0],
        [-60, 3.95],
        [-52, 3.9],
        [-46, 3],
        [-43, 1.6],
        [-42, 0],
      ],
      -12,
      3.5,
      18
    )
  );
  return k.build();
}

/* ------------------------------------------------------------------ */
/* accessory mounting                                                  */
/* ------------------------------------------------------------------ */

/** Side-rail optic mount: clamps to the left receiver rail and bridges the top cover. */
export function opticMount(): PartGeo {
  const H = AK.HALF;
  const x0 = AK.MOUNT_X0;
  const x1 = AK.MOUNT_X1;
  const zo = -H - 10.4;
  const zi = -H - 4.6;
  const web = withHoles(
    poly(
      [
        [-162, -19.5],
        [-66, -19.5],
        [-60, -8],
        [-60, 28.5],
        [-164, 28.5],
        [-168, -8],
      ],
      4
    ),
    poly(
      [
        [-148, 2],
        [-80, 2],
        [-80, 20],
        [-148, 20],
      ],
      5
    )
  );
  const k = new Kit().add(
    "black",
    extrudeXY(web, zo, zi, 1),
    // jaws over the dovetail
    box(-160, -68, -19.5, -16.4, zi - 0.5, -H - 1.2),
    box(-160, -68, -1.4, 2.4, zi - 0.5, -H - 1.2),
    // bridge over the top cover
    rbox(x0 + 4, x1 - 4, 28.5, 31.6, zo, 12, 1.5),
    picatinny(x0, x1, AK.MOUNT_TOP, { phase: 0, neck: 7.4 })
  );
  // throw lever and its pivot
  k.add(
    "steel",
    extrudeXY(
      poly(
        [
          [-132, -13],
          [-92, -9.5],
          [-90, -5],
          [-132, -7],
        ],
        2
      ),
      zo - 4,
      zo - 1.6,
      0.6
    ),
    cylZ(4, zo - 4.4, zo, -128, -10, 16)
  );
  return k.build();
}

/** Short Picatinny section that bolts into M-LOK slots. Local frame: mounting face at y = 0. */
export const MLOK_RAIL_H = 7.2;

export function mlokRail(slots: number): PartGeo {
  const len = slots * 10 + 2;
  return new Kit()
    .add(
      "black",
      picatinny(-len / 2, len / 2, MLOK_RAIL_H, { phase: 0, neck: MLOK_RAIL_H })
    )
    .add(
      "steel",
      cylY(2.4, MLOK_RAIL_H - 0.6, MLOK_RAIL_H + 0.1, -len / 2 + 6, 0, 8),
      cylY(2.4, MLOK_RAIL_H - 0.6, MLOK_RAIL_H + 0.1, len / 2 - 6, 0, 8)
    )
    .build();
}

/** Hinged railed top cover: pivots on the rear sight block, rigid enough to hold zero. */
function hingedRailCover(): PartGeo {
  const top = COVER_RAIL_TOP.tws;
  const k = new Kit().add(
    "black",
    extrudeZY(coverBand(0.6, 1.8), -236, -4, 0.5),
    extrudeZY(
      withHoles(
        poly([[17, 5.5], ...arch(17, 15, AK.COVER_TOP + 0.6), [-17, 5.5]]),
        circle(0, 12, 4.2)
      ),
      -238.5,
      -236,
      0.3
    ),
    // flat machined spine the rail sits on
    box(-234, -6, 24, top - 8, -8, 8),
    picatinny(-230, -8, top, { phase: 0, neck: 10 }),
    // hinge arms reaching forward over the rear sight block
    rbox(-8, 10, 22, 31, -9.5, -6.5, 1.2),
    rbox(-8, 10, 22, 31, 6.5, 9.5, 1.2)
  );
  k.add("steel", cylZ(2.4, -10.5, 10.5, 4, 26.5, 14));
  return k.build();
}

/* ------------------------------------------------------------------ */
/* stock adapters and AR-pattern stocks                                */
/* ------------------------------------------------------------------ */

export type AdapterStyle =
  | "tube45"
  | "rsa"
  | "sam"
  | "samson"
  | "dma"
  | "hogue"
  | "utg";

/** Length of each adapter behind the receiver; the buffer tube starts there. */
export const ADAPTER_LEN: Record<AdapterStyle, number> = {
  tube45: 18,
  rsa: 34,
  sam: 30,
  samson: 32,
  dma: 36,
  hogue: 30,
  utg: 28,
};

/** x of the adapter's rear face for a given style. */
export const adapterRear = (style: AdapterStyle) =>
  AK.REAR - ADAPTER_LEN[style];

export function stockAdapter(style: AdapterStyle): PartGeo {
  const x1 = AK.REAR;
  const x0 = adapterRear(style);
  const mat: MatKey = style === "dma" ? "polymer" : "black";
  const k = new Kit();
  // the tang that slides into the rear trunnion
  k.add(mat, rbox(x1 - 2, x1 + 14, -30, 2, -9, 9, 1.5));
  if (style === "tube45") {
    // compact machined block threaded for the buffer tube
    k.add(
      mat,
      rbox(x0, x1, -34, 10, -15, 15, 3),
      latheX(
        [
          [x0 - 2, 0],
          [x0 - 2, 17.5],
          [x0 + 4, 17.5],
          [x0 + 4, 0],
        ],
        0,
        0,
        32
      )
    );
    return k.build();
  }
  // folding adapters: a body on the receiver and a hinged rear plate
  const hingeZ = style === "dma" || style === "utg" ? -17 : 17;
  const mid = x0 + 12;
  k.add(
    mat,
    rbox(mid, x1, -34, 10, -15, 15, 3),
    rbox(x0, mid - 1, -30, 14, -15, 15, 2.5),
    cylY(5.2, -34, 12, mid - 0.5, 0, 18).translate(0, 0, hingeZ)
  );
  if (style === "rsa" || style === "sam" || style === "samson") {
    // 1913 face at the back that the stock mount clamps to
    k.add(
      "black",
      rotZ(picatinny(-24, 10, 0, { phase: 0, neck: 6 }), 90).translate(
        x0 - 1,
        -8,
        0
      )
    );
  }
  if (style === "hogue") {
    // big release button on the left
    k.add("steel", cylZ(5.5, -18.5, -15, x1 - 10, -12, 18));
  } else if (style === "utg" || style === "dma") {
    k.add("steel", cylZ(4.5, 15, 18, x1 - 10, -12, 16));
  } else {
    k.add("steel", cylZ(4.5, -18, -15, x1 - 10, -12, 16));
  }
  return k.build();
}

/** AR-pattern buffer tube and castle nut behind an adapter whose rear face is at x0. */
export function bufferTube(x0: number): PartGeo {
  const dx = x0 - 6 - -199.5;
  const m = new THREE.Matrix4().makeTranslation(dx, 0, 0);
  return [
    ...movedPart(ar.bufferTube(), m),
    ...movedPart(
      ar.castleNut(),
      new THREE.Matrix4().makeTranslation(dx + 23, 0, 0)
    ),
  ];
}

export type ArStockStyle = ar.StockStyle;

/** An AR-15 stock on the buffer tube, pushed to its third position. */
export function arStock(style: ArStockStyle, x0: number): PartGeo {
  const dx = x0 - 6 - -199.5;
  return movedPart(
    ar.stock(style),
    new THREE.Matrix4().makeTranslation(dx, 0, 0)
  );
}

/* ------------------------------------------------------------------ */
/* sling                                                               */
/* ------------------------------------------------------------------ */

export type SlingStyle = "canvas" | "ms1" | "vcas";

/**
 * Sling hanging along the left side between the front swivel (fx, fy) and
 * the rear one (rx, ry).
 */
export function sling(
  style: SlingStyle,
  fx: number,
  fy: number,
  rx: number,
  ry: number
): PartGeo {
  const mat: MatKey = style === "canvas" ? "furniture" : "polymer";
  const W = style === "vcas" ? 13 : 12;
  const z1 = -AK.HALF - 9;
  const z0 = z1 - 2;
  const sag = Math.max(fy, ry) - 150;
  const mx = (fx + rx) / 2 - 40;
  const pt = (t: number): Pt => {
    const u = 1 - t;
    return [
      u * u * fx + 2 * u * t * mx + t * t * rx,
      u * u * fy + 2 * u * t * sag + t * t * ry,
    ];
  };
  const N = 28;
  const left: Pt[] = [];
  const right: Pt[] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const [x, y] = pt(t);
    const [xa, ya] = pt(Math.max(0, t - 0.01));
    const [xb, yb] = pt(Math.min(1, t + 0.01));
    const dx = xb - xa;
    const dy = yb - ya;
    const l = Math.hypot(dx, dy) || 1;
    left.push([x - (dy / l) * W, y + (dx / l) * W]);
    right.push([x + (dy / l) * W, y - (dx / l) * W]);
  }
  const k = new Kit().add(
    mat,
    extrudeXY(poly([...left, ...right.reverse()]), z0, z1, 0.6)
  );
  // swivels, and the buckle or slider each pattern is known by
  for (const [x, y] of [
    [fx, fy],
    [rx, ry],
  ] as Pt[]) {
    k.add("steel", tubeX(5, 3.6, x - 2, x + 2, y, z1 + 2.5, 14));
  }
  const [bx, by] = pt(0.3);
  if (style === "canvas") {
    k.add(
      "steelBright",
      rbox(bx - 8, bx + 8, by - 14, by + 14, z0 - 1.2, z1 + 0.4, 1.5)
    );
  } else if (style === "ms1") {
    k.add(
      "polymer",
      rbox(bx - 10, bx + 10, by - 15, by + 15, z0 - 2.5, z1 + 0.4, 3)
    );
  } else {
    // padded section and pull tab of the two-point quick-adjust sling
    const [px, py] = pt(0.62);
    k.add(
      "polymer",
      rbox(bx - 9, bx + 9, by - 15, by + 15, z0 - 2, z1 + 0.4, 2.5),
      rbox(px - 45, px + 45, py - 16, py + 16, z0 - 3, z1 + 0.5, 4)
    );
    k.add("red", rbox(bx + 9, bx + 22, by - 3, by + 3, z0 - 1, z0 + 0.5, 1));
  }
  return k.build();
}
