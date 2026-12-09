/**
 * Modelling kit for the procedural firearm geometry.
 *
 * Conventions used by every builder in this folder:
 *   - units are millimetres (the viewer scales the whole scene)
 *   - +X points at the muzzle, +Y is up, +Z is the shooter's right-hand side
 *   - the bore axis is the line y = 0, z = 0
 *
 * Builders return a `PartGeo`: a short list of merged geometries, one per
 * material key, so a part costs a handful of draw calls no matter how many
 * primitives went into it.
 */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { ADDITION, Brush, Evaluator, SUBTRACTION } from "three-bvh-csg";

/** Material slots. The palette in `materials.ts` turns these into real materials. */
export type MatKey =
  // finish zones the user can recolour
  | "receiver"
  | "receiverEngr" // the receiver's finish with scroll engraving (side panels)
  | "handguard"
  | "furniture"
  | "furnitureCheck" // the furniture's finish, cut-chequered (stock and fore-end panels)
  | "slide"
  | "frame"
  | "frameTex" // the frame's finish with a moulded grip texture (polymer pistol grips)
  | "barrel"
  | "metal" // main metalwork of a classic gun: receiver, barrel, frame (blued, stainless...)
  | "grips" // grip panels and revolver stocks (wood, G10, rubber)
  // fixed materials
  | "black" // matte black anodised aluminium (optic bodies, mounts)
  | "steel" // dark phosphate / nitride steel
  | "steelBright" // polished or bare steel
  | "steelCheck" // phosphated steel with knurling (hammer spurs)
  | "stainless"
  | "nickel" // nickel-boron / bright plated
  | "gold" // titanium nitride
  | "aluminum" // bare grey aluminium
  | "polymer" // black polymer
  | "wood" // oiled walnut, when the wood is not a finish zone
  | "blued" // polished blued steel
  | "parkerized" // matte grey phosphate
  | "bakelite" // red-brown phenolic (AK magazines, grips)
  | "shellRed" // shotgun shell hull
  | "rubber"
  | "brass"
  | "copper"
  | "glass" // optic lenses
  | "lensDark" // light bezels, deep lens stacks
  | "red" // emissive: dots, reticles, fibre optics
  | "redAnodized" // red anodised aluminium (not lit)
  | "green"
  | "amber"
  | "white"
  | "tritium"
  | "leather" // slings, holster panels, grip wraps
  | "smokePolymer"; // translucent smoked polymer (see-through magazines)

export interface Piece {
  geo: THREE.BufferGeometry;
  mat: MatKey;
}
export type PartGeo = Piece[];

export type Pt = [number, number];
export type Vec3 = [number, number, number];

const DEG = Math.PI / 180;
export const deg = (d: number) => d * DEG;

/* ------------------------------------------------------------------ */
/* low level                                                           */
/* ------------------------------------------------------------------ */

/** Non-indexed, position + normal only. Everything in the kit is kept in this form. */
export function norm(geo: THREE.BufferGeometry): THREE.BufferGeometry {
  const g = geo.index ? geo.toNonIndexed() : geo;
  for (const name of Object.keys(g.attributes)) {
    if (name !== "position" && name !== "normal") g.deleteAttribute(name);
  }
  if (!g.attributes.normal) g.computeVertexNormals();
  g.clearGroups();
  return g;
}

/**
 * Reverse triangle winding (needed after any reflection). Works on welded
 * (indexed) geometry too: the viewer welds what it shows (see `weld`), and a
 * part can be mirrored after that.
 */
export function flipWinding(geo: THREE.BufferGeometry): THREE.BufferGeometry {
  const index = geo.index;
  if (index) {
    const a = index.array;
    for (let i = 0; i + 2 < a.length; i += 3) {
      const t = a[i + 1];
      a[i + 1] = a[i + 2];
      a[i + 2] = t;
    }
    index.needsUpdate = true;
    return geo;
  }
  // every attribute, so built parts keep each corner's UV with its position
  for (const attr of Object.values(geo.attributes)) {
    if (!(attr instanceof THREE.BufferAttribute)) continue;
    const a = attr.array;
    const s = attr.itemSize;
    for (let i = 0; i + 3 * s <= a.length; i += 3 * s) {
      for (let k = 0; k < s; k++) {
        const t = a[i + s + k];
        a[i + s + k] = a[i + 2 * s + k];
        a[i + 2 * s + k] = t;
      }
    }
    attr.needsUpdate = true;
  }
  return geo;
}

/** Apply a matrix, repairing the winding when the matrix mirrors. */
export function applyM(
  geo: THREE.BufferGeometry,
  m: THREE.Matrix4
): THREE.BufferGeometry {
  geo.applyMatrix4(m);
  if (m.determinant() < 0) flipWinding(geo);
  return geo;
}

export function tr(geo: THREE.BufferGeometry, x = 0, y = 0, z = 0) {
  geo.translate(x, y, z);
  return geo;
}

function rotAbout(
  geo: THREE.BufferGeometry,
  axis: "x" | "y" | "z",
  degrees: number,
  pivot: Vec3
) {
  geo.translate(-pivot[0], -pivot[1], -pivot[2]);
  if (axis === "x") geo.rotateX(deg(degrees));
  else if (axis === "y") geo.rotateY(deg(degrees));
  else geo.rotateZ(deg(degrees));
  geo.translate(pivot[0], pivot[1], pivot[2]);
  return geo;
}
/** Rotate (degrees) about an axis through `pivot`. Positive Z rotation tips +X towards +Y. */
export const rotX = (g: THREE.BufferGeometry, d: number, p: Vec3 = [0, 0, 0]) =>
  rotAbout(g, "x", d, p);
export const rotY = (g: THREE.BufferGeometry, d: number, p: Vec3 = [0, 0, 0]) =>
  rotAbout(g, "y", d, p);
export const rotZ = (g: THREE.BufferGeometry, d: number, p: Vec3 = [0, 0, 0]) =>
  rotAbout(g, "z", d, p);

/** Mirrored copy across the XY plane (left/right twin of a feature). */
export function mirrorZ(geo: THREE.BufferGeometry): THREE.BufferGeometry {
  return applyM(geo.clone(), new THREE.Matrix4().makeScale(1, 1, -1));
}
/** The geometry plus its mirror image. */
export function bothSides(geo: THREE.BufferGeometry): THREE.BufferGeometry[] {
  return [geo, mirrorZ(geo)];
}

export function merge(geos: THREE.BufferGeometry[]): THREE.BufferGeometry {
  if (geos.length === 1) return geos[0];
  const out = mergeGeometries(geos.map(norm), false);
  if (!out) throw new Error("kit.merge: incompatible geometries");
  return out;
}

/* ------------------------------------------------------------------ */
/* primitives                                                          */
/* ------------------------------------------------------------------ */

/** Axis-aligned box given by its extents. */
export function box(
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  z0: number,
  z1: number
) {
  const g = new THREE.BoxGeometry(
    Math.abs(x1 - x0),
    Math.abs(y1 - y0),
    Math.abs(z1 - z0)
  );
  g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  return norm(g);
}

/** Box with rounded edges. */
export function rbox(
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  z0: number,
  z1: number,
  r = 1,
  seg = 2
) {
  const w = Math.abs(x1 - x0);
  const h = Math.abs(y1 - y0);
  const d = Math.abs(z1 - z0);
  const rr = Math.min(r, w / 2 - 0.01, h / 2 - 0.01, d / 2 - 0.01);
  const g = new RoundedBoxGeometry(w, h, d, seg, Math.max(rr, 0.01));
  g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  return norm(g);
}

/** Cylinder / cone along X. */
export function cylX(
  r: number,
  x0: number,
  x1: number,
  y = 0,
  z = 0,
  seg = 32,
  r1 = r
) {
  const g = new THREE.CylinderGeometry(r1, r, Math.abs(x1 - x0), seg);
  g.rotateZ(-Math.PI / 2);
  g.translate((x0 + x1) / 2, y, z);
  return norm(g);
}
/** Cylinder / cone along Y (r at y0, r1 at y1). */
export function cylY(
  r: number,
  y0: number,
  y1: number,
  x = 0,
  z = 0,
  seg = 24,
  r1 = r
) {
  const g = new THREE.CylinderGeometry(r1, r, Math.abs(y1 - y0), seg);
  g.translate(x, (y0 + y1) / 2, z);
  return norm(g);
}
/** Cylinder / cone along Z (r at z0, r1 at z1). */
export function cylZ(
  r: number,
  z0: number,
  z1: number,
  x = 0,
  y = 0,
  seg = 24,
  r1 = r
) {
  const g = new THREE.CylinderGeometry(r1, r, Math.abs(z1 - z0), seg);
  g.rotateX(Math.PI / 2);
  g.translate(x, y, (z0 + z1) / 2);
  return norm(g);
}

/** N-sided prism along X (hex nuts, octagonal tubes). `flat` puts a flat face on top. */
export function prismX(
  r: number,
  x0: number,
  x1: number,
  sides = 6,
  y = 0,
  z = 0,
  flat = true
) {
  const g = new THREE.CylinderGeometry(r, r, Math.abs(x1 - x0), sides);
  if (flat) g.rotateY(Math.PI / sides);
  g.rotateZ(-Math.PI / 2);
  g.translate((x0 + x1) / 2, y, z);
  return norm(g);
}

export function sphere(r: number, x = 0, y = 0, z = 0, seg = 20) {
  const g = new THREE.SphereGeometry(r, seg, Math.round(seg * 0.6));
  g.translate(x, y, z);
  return norm(g);
}

/**
 * Solid of revolution about the X axis. `pts` are [x, radius] pairs; list them
 * so the outside surface runs towards +X (and any bore runs back towards -X).
 */
export function latheX(pts: Pt[], y = 0, z = 0, seg = 40) {
  const g = new THREE.LatheGeometry(
    pts.map(([x, r]) => new THREE.Vector2(Math.max(r, 0.0001), x)),
    seg
  );
  g.rotateZ(-Math.PI / 2);
  // LatheGeometry revolves in the direction that leaves this profile order
  // facing inwards after the rotation; flip it so "+X on the outside" holds.
  const out = norm(g);
  if (!facesOutward(out)) flipWinding(out);
  out.translate(0, y, z);
  return out;
}

function facesOutward(g: THREE.BufferGeometry): boolean {
  const p = g.attributes.position.array as Float32Array;
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  const n = new THREE.Vector3();
  let score = 0;
  for (let i = 0; i + 8 < p.length; i += 9) {
    a.set(p[i], p[i + 1], p[i + 2]);
    b.set(p[i + 3], p[i + 4], p[i + 5]);
    c.set(p[i + 6], p[i + 7], p[i + 8]);
    n.subVectors(b, a).cross(c.sub(a));
    // radial component of the face normal, weighted by area
    const cy = (a.y + b.y) / 2;
    const cz = (a.z + b.z) / 2;
    score += n.y * cy + n.z * cz;
  }
  return score >= 0;
}

/** Hollow tube along X. */
export function tubeX(
  rOut: number,
  rIn: number,
  x0: number,
  x1: number,
  y = 0,
  z = 0,
  seg = 40
) {
  return latheX(
    [
      [x0, rIn],
      [x0, rOut],
      [x1, rOut],
      [x1, rIn],
      [x0, rIn],
    ],
    y,
    z,
    seg
  );
}

/** Coil spring along X. */
export function helixX(
  r: number,
  wire: number,
  x0: number,
  x1: number,
  turns: number,
  y = 0,
  z = 0
) {
  class Helix extends THREE.Curve<THREE.Vector3> {
    // biome-ignore lint/complexity/noUselessConstructor: widens the protected base constructor
    constructor() {
      super();
    }
    getPoint(t: number, target = new THREE.Vector3()) {
      const a = t * turns * Math.PI * 2;
      return target.set(
        x0 + (x1 - x0) * t,
        y + Math.cos(a) * r,
        z + Math.sin(a) * r
      );
    }
  }
  const g = new THREE.TubeGeometry(
    new Helix(),
    Math.max(24, Math.round(turns * 14)),
    wire,
    6,
    false
  );
  return norm(g);
}

/* ------------------------------------------------------------------ */
/* 2D profiles                                                         */
/* ------------------------------------------------------------------ */

/**
 * Closed polygon as a Shape. `radius` fillets every corner; pass a third
 * number on a point to override the radius for that corner (0 = sharp).
 */
export function poly(
  points: (Pt | [number, number, number])[],
  radius = 0
): THREE.Shape {
  const s = new THREE.Shape();
  const n = points.length;
  const v = (i: number) => points[(i + n) % n];
  let started = false;
  for (let i = 0; i < n; i++) {
    const p = v(i);
    const r = p.length === 3 ? p[2] : radius;
    if (r <= 0) {
      if (!started) s.moveTo(p[0], p[1]);
      else s.lineTo(p[0], p[1]);
      started = true;
      continue;
    }
    const a = v(i - 1);
    const b = v(i + 1);
    const la = Math.hypot(a[0] - p[0], a[1] - p[1]);
    const lb = Math.hypot(b[0] - p[0], b[1] - p[1]);
    const d = Math.min(r, la / 2, lb / 2);
    const ax = p[0] + ((a[0] - p[0]) / la) * d;
    const ay = p[1] + ((a[1] - p[1]) / la) * d;
    const bx = p[0] + ((b[0] - p[0]) / lb) * d;
    const by = p[1] + ((b[1] - p[1]) / lb) * d;
    if (!started) s.moveTo(ax, ay);
    else s.lineTo(ax, ay);
    started = true;
    s.quadraticCurveTo(p[0], p[1], bx, by);
  }
  s.closePath();
  return s;
}

export function rect(
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  r = 0
): THREE.Shape {
  return poly(
    [
      [x0, y0],
      [x1, y0],
      [x1, y1],
      [x0, y1],
    ],
    r
  );
}

export function circle(cx: number, cy: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  s.absarc(cx, cy, r, 0, Math.PI * 2, false);
  return s;
}

/** Stadium (rounded slot) centred on cx, cy. `angle` in degrees. */
export function slot(
  cx: number,
  cy: number,
  length: number,
  width: number,
  angle = 0
): THREE.Shape {
  const r = width / 2;
  const h = Math.max(length / 2 - r, 0.001);
  const a = deg(angle);
  const ca = Math.cos(a);
  const sa = Math.sin(a);
  const s = new THREE.Shape();
  const P = (x: number, y: number): Pt => [
    cx + x * ca - y * sa,
    cy + x * sa + y * ca,
  ];
  const p0 = P(-h, -r);
  const p1 = P(h, -r);
  const c1 = P(h, 0);
  const c0 = P(-h, 0);
  s.moveTo(p0[0], p0[1]);
  s.lineTo(p1[0], p1[1]);
  s.absarc(c1[0], c1[1], r, a - Math.PI / 2, a + Math.PI / 2, false);
  s.absarc(c0[0], c0[1], r, a + Math.PI / 2, a + (3 * Math.PI) / 2, false);
  return s;
}

/** Points along an arc (degrees, counter-clockwise positive). */
export function arc(
  cx: number,
  cy: number,
  r: number,
  a0: number,
  a1: number,
  steps = 8
): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i <= steps; i++) {
    const a = deg(a0 + ((a1 - a0) * i) / steps);
    out.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  return out;
}

/** Punch holes into a shape. */
export function withHoles(shape: THREE.Shape, ...holes: THREE.Path[]) {
  shape.holes.push(...holes);
  return shape;
}

/* ------------------------------------------------------------------ */
/* extrusions                                                          */
/* ------------------------------------------------------------------ */

/**
 * three.js turns a shape's holes the other way round only when it has to turn
 * the outline round as well. A hole drawn the same way round as an outline
 * that is already clockwise then gets a wrong bevel and is left out of the
 * caps, so the opening is silently filled in. Here every hole is wound
 * against the outline, whichever way either was drawn.
 */
function holesAgainstOutline(shape: THREE.Shape): THREE.Shape {
  const s = Object.create(shape) as THREE.Shape;
  s.extractPoints = (divisions: number) => {
    const p = shape.extractPoints(divisions);
    if (THREE.ShapeUtils.isClockWise(p.shape))
      p.holes = p.holes.map((h) =>
        THREE.ShapeUtils.isClockWise(h) ? h.reverse() : h
      );
    return p;
  };
  return s;
}

function extrude(
  shape: THREE.Shape,
  depth: number,
  bevel: number,
  bevelSeg: number
) {
  const b = Math.min(bevel, depth / 2 - 0.01);
  const g = new THREE.ExtrudeGeometry(holesAgainstOutline(shape), {
    depth: b > 0 ? depth - 2 * b : depth,
    bevelEnabled: b > 0,
    bevelThickness: b,
    bevelSize: b,
    bevelOffset: -b,
    bevelSegments: bevelSeg,
    curveSegments: 10,
    steps: 1,
  });
  if (b > 0) g.translate(0, 0, b);
  return norm(g);
}

/**
 * Side profile (drawn in X/Y) given thickness from z0 to z1.
 * `bevel` softens the left/right edges; `bevelSeg` 1 = chamfer, 3 = round.
 */
export function extrudeXY(
  shape: THREE.Shape,
  z0: number,
  z1: number,
  bevel = 0,
  bevelSeg = 1
) {
  const g = extrude(shape, Math.abs(z1 - z0), bevel, bevelSeg);
  g.translate(0, 0, Math.min(z0, z1));
  return g;
}

/** Cross-section (drawn as [z, y]) swept along X from x0 to x1. */
export function extrudeZY(
  shape: THREE.Shape,
  x0: number,
  x1: number,
  bevel = 0,
  bevelSeg = 1
) {
  const g = extrude(shape, Math.abs(x1 - x0), bevel, bevelSeg);
  // (u, v, w) -> (x = w, y = v, z = u)
  const m = new THREE.Matrix4().set(
    0,
    0,
    1,
    Math.min(x0, x1),
    0,
    1,
    0,
    0,
    1,
    0,
    0,
    0,
    0,
    0,
    0,
    1
  );
  return applyM(g, m);
}

/** Plan view (drawn as [x, z]) extruded vertically from y0 to y1. */
export function extrudeXZ(
  shape: THREE.Shape,
  y0: number,
  y1: number,
  bevel = 0,
  bevelSeg = 1
) {
  const g = extrude(shape, Math.abs(y1 - y0), bevel, bevelSeg);
  // (u, v, w) -> (x = u, y = w, z = v)
  const m = new THREE.Matrix4().set(
    1,
    0,
    0,
    0,
    0,
    0,
    1,
    Math.min(y0, y1),
    0,
    1,
    0,
    0,
    0,
    0,
    0,
    1
  );
  return applyM(g, m);
}

/* ------------------------------------------------------------------ */
/* boolean operations                                                  */
/* ------------------------------------------------------------------ */

let evaluator: Evaluator | null = null;
function csg(
  a: THREE.BufferGeometry,
  b: THREE.BufferGeometry,
  op: typeof ADDITION | typeof SUBTRACTION
) {
  if (!evaluator) {
    evaluator = new Evaluator();
    evaluator.attributes = ["position", "normal"];
    evaluator.useGroups = false;
  }
  const A = new Brush(norm(a));
  const B = new Brush(norm(b));
  A.updateMatrixWorld();
  B.updateMatrixWorld();
  const out = evaluator.evaluate(A, B, op);
  return norm(out.geometry);
}

/** a minus every cutter. Cutters may overlap each other. */
export function cut(
  a: THREE.BufferGeometry,
  ...cutters: (THREE.BufferGeometry | null | undefined | false)[]
): THREE.BufferGeometry {
  let out = a;
  for (const c of cutters) if (c) out = csg(out, c, SUBTRACTION);
  return out;
}

/** Union. Only needed before a cut; overlapping solids render fine merged. */
export function fuse(
  a: THREE.BufferGeometry,
  ...others: THREE.BufferGeometry[]
): THREE.BufferGeometry {
  let out = a;
  for (const o of others) out = csg(out, o, ADDITION);
  return out;
}

/* ------------------------------------------------------------------ */
/* reusable firearm features                                           */
/* ------------------------------------------------------------------ */

export const PIC_PITCH = 10;
const PIC_SLOT = 5.3;

/**
 * MIL-STD-1913 Picatinny rail running from x0 to x1 with its top surface at
 * y = `top`. Slots are centred on x = phase + n * 10 so separate rails line up.
 * `roll` (degrees) spins the finished rail about the bore axis: 0 = 12 o'clock,
 * 90 = shooter's right (3 o'clock), 180 = 6 o'clock, 270 = left.
 * `neck` is the total height of the rail below its top surface.
 */
export function picatinny(
  x0: number,
  x1: number,
  top: number,
  opts: { roll?: number; phase?: number; neck?: number } = {}
): THREE.BufferGeometry {
  const { roll = 0, phase = 0, neck = 9 } = opts;
  const W = 10.6; // half width at the widest point
  const T = 7.8; // half width of the top flat and the neck
  const tooth = poly([
    [-T, top],
    [T, top],
    [W, top - 2.8],
    [W, top - 3.2],
    [-W, top - 3.2],
    [-W, top - 2.8],
  ]);
  const base = poly([
    [-W, top - 3.2],
    [W, top - 3.2],
    [T, top - 5.8],
    [T, top - neck],
    [-T, top - neck],
    [-T, top - 5.8],
  ]);
  // machined rails carry a small edge break on the base ends and on the front
  // and back of every tooth; those chamfers are what catch the light
  const geos: THREE.BufferGeometry[] = [extrudeZY(base, x0, x1, 0.3)];
  const first = Math.floor((x0 - phase) / PIC_PITCH) - 1;
  for (let n = first; ; n++) {
    const c = phase + n * PIC_PITCH; // slot centre
    const a = Math.max(c + PIC_SLOT / 2, x0);
    const b = Math.min(c + PIC_PITCH - PIC_SLOT / 2, x1);
    if (c + PIC_SLOT / 2 >= x1) break;
    if (b - a > 0.6) geos.push(extrudeZY(tooth, a, b, b - a > 1.2 ? 0.45 : 0));
  }
  const g = merge(geos);
  // rotateX(+90deg) carries +Y to +Z, i.e. the top rail to the right side
  if (roll) g.rotateX(deg(roll));
  return g;
}

/** Centres of the Picatinny slots between x0 and x1 for a given phase. */
export function picSlots(x0: number, x1: number, phase = 0): number[] {
  const out: number[] = [];
  const first = Math.ceil((x0 + PIC_SLOT / 2 - phase) / PIC_PITCH);
  for (let n = first; phase + n * PIC_PITCH <= x1 - PIC_SLOT / 2; n++) {
    out.push(phase + n * PIC_PITCH);
  }
  return out;
}

/**
 * Generic cross-bolt rail clamp: the part of a mount that grips a Picatinny
 * rail. Local frame: rail top at y = 0, centred on x = 0, length along X.
 */
export function railClamp(length: number, height = 6): THREE.BufferGeometry[] {
  const h = length / 2;
  const jaw = poly([
    [-13.2, height],
    [13.2, height],
    [13.2, -4.6],
    [10.9, -6.2],
    [10.9, -3.4],
    [11.4, -0.4],
    [-11.4, -0.4],
    [-10.9, -3.4],
    [-10.9, -6.2],
    [-13.2, -4.6],
  ]);
  return [
    extrudeZY(jaw, -h, h, 0.5),
    // cross bolt and its nut on the shooter's left
    cylZ(2.6, -15.8, 14.6, 0, -2.2, 12),
    prismZ(4.2, -17.4, -13.2, 6, 0, -2.2),
  ];
}

/** N-sided prism along Z. */
export function prismZ(
  r: number,
  z0: number,
  z1: number,
  sides = 6,
  x = 0,
  y = 0
) {
  const g = new THREE.CylinderGeometry(r, r, Math.abs(z1 - z0), sides);
  g.rotateX(Math.PI / 2);
  g.translate(x, y, (z0 + z1) / 2);
  return norm(g);
}

/* ------------------------------------------------------------------ */
/* part assembly                                                       */
/* ------------------------------------------------------------------ */

export type GeoArg =
  | THREE.BufferGeometry
  | THREE.BufferGeometry[]
  | null
  | undefined
  | false;

/** Millimetres covered by one UV unit. scene/textures.ts sizes its tiles against this. */
export const UV_MM = 64;

/**
 * Box-projected UVs in millimetres: each triangle is mapped by whichever axis
 * it faces most. The models carry only fine tiling textures (grain, stipple,
 * wood figure), so the seams between projections do not show, and wood grain
 * runs along X, the length of the gun.
 */
export function addBoxUVs(geo: THREE.BufferGeometry): THREE.BufferGeometry {
  const p = geo.attributes.position.array as Float32Array;
  const uv = new Float32Array((p.length / 3) * 2);
  for (let i = 0; i + 8 < p.length; i += 9) {
    const ux = p[i + 3] - p[i];
    const uy = p[i + 4] - p[i + 1];
    const uz = p[i + 5] - p[i + 2];
    const vx = p[i + 6] - p[i];
    const vy = p[i + 7] - p[i + 1];
    const vz = p[i + 8] - p[i + 2];
    const nx = Math.abs(uy * vz - uz * vy);
    const ny = Math.abs(uz * vx - ux * vz);
    const nz = Math.abs(ux * vy - uy * vx);
    for (let k = 0; k < 3; k++) {
      const x = p[i + k * 3];
      const y = p[i + k * 3 + 1];
      const z = p[i + k * 3 + 2];
      const j = (i / 3 + k) * 2;
      if (nx >= ny && nx >= nz) {
        uv[j] = z / UV_MM;
        uv[j + 1] = y / UV_MM;
      } else if (ny >= nz) {
        uv[j] = x / UV_MM;
        uv[j + 1] = z / UV_MM;
      } else {
        uv[j] = x / UV_MM;
        uv[j + 1] = y / UV_MM;
      }
    }
  }
  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return geo;
}

/**
 * Smooth normals that stop at creases: three.js's `toCreasedNormals`, except
 * that each face counts by its area. A big flat face then stays flat next to
 * the narrow bevel facets beside it, where an even average let the bevels
 * tilt its edge normals and drew diagonal shading bands across receivers,
 * slides and frames. Bevels and curves still blend smoothly. A non-indexed
 * geometry (as the kit keeps them) gets its normals in place; an indexed one
 * is copied without its index first.
 */
export function creasedNormals(
  geometry: THREE.BufferGeometry,
  creaseAngle: number
): THREE.BufferGeometry {
  const geo = geometry.index ? geometry.toNonIndexed() : geometry;
  const posAttr = geo.attributes.position;
  const vertexCount = posAttr.count;
  let positions: ArrayLike<number>;
  if (
    posAttr instanceof THREE.BufferAttribute &&
    posAttr.itemSize === 3 &&
    !posAttr.normalized
  ) {
    positions = posAttr.array;
  } else {
    const flat = new Float64Array(vertexCount * 3);
    for (let i = 0; i < vertexCount; i++) {
      flat[3 * i] = posAttr.getX(i);
      flat[3 * i + 1] = posAttr.getY(i);
      flat[3 * i + 2] = posAttr.getZ(i);
    }
    positions = flat;
  }

  const creaseDot = Math.cos(creaseAngle);
  const hashMultiplier = (1 + 1e-10) * 1e2;
  const faceCount = vertexCount / 3;

  // each face's unit normal (for the crease test) and its normal scaled by
  // twice its area (what is summed)
  const faceNormals = new Float64Array(faceCount * 3);
  const faceAreas = new Float64Array(faceCount * 3);
  for (let f = 0; f < faceCount; f++) {
    const f9 = 9 * f;
    const ax = positions[f9];
    const ay = positions[f9 + 1];
    const az = positions[f9 + 2];
    const bx = positions[f9 + 3];
    const by = positions[f9 + 4];
    const bz = positions[f9 + 5];
    const cx = positions[f9 + 6];
    const cy = positions[f9 + 7];
    const cz = positions[f9 + 8];
    const v1x = cx - bx;
    const v1y = cy - by;
    const v1z = cz - bz;
    const v2x = ax - bx;
    const v2y = ay - by;
    const v2z = az - bz;
    const nx = v1y * v2z - v1z * v2y;
    const ny = v1z * v2x - v1x * v2z;
    const nz = v1x * v2y - v1y * v2x;
    const invLength = 1 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
    faceNormals[3 * f] = nx * invLength;
    faceNormals[3 * f + 1] = ny * invLength;
    faceNormals[3 * f + 2] = nz * invLength;
    faceAreas[3 * f] = nx;
    faceAreas[3 * f + 1] = ny;
    faceAreas[3 * f + 2] = nz;
  }

  // one id per quantised position, from an open-addressed hash table
  // (slots hold id + 1, 0 is empty)
  const vertexIds = new Int32Array(vertexCount);
  const quantized = new Float64Array(vertexCount * 3);
  let tableSize = 1;
  while (tableSize < vertexCount * 2) tableSize <<= 1;
  const tableMask = tableSize - 1;
  const table = new Int32Array(tableSize);
  let uniqueCount = 0;
  for (let i = 0; i < vertexCount; i++) {
    const i3 = 3 * i;
    const qx = Math.trunc(positions[i3] * hashMultiplier);
    const qy = Math.trunc(positions[i3 + 1] * hashMultiplier);
    const qz = Math.trunc(positions[i3 + 2] * hashMultiplier);
    let slot =
      (Math.imul(qx, 73856093) ^
        Math.imul(qy, 19349663) ^
        Math.imul(qz, 83492791)) &
      tableMask;
    for (;;) {
      const id = table[slot];
      if (id === 0) {
        const q3 = 3 * uniqueCount;
        quantized[q3] = qx;
        quantized[q3 + 1] = qy;
        quantized[q3 + 2] = qz;
        table[slot] = uniqueCount + 1;
        vertexIds[i] = uniqueCount++;
        break;
      }
      const q3 = 3 * (id - 1);
      if (
        quantized[q3] === qx &&
        quantized[q3 + 1] === qy &&
        quantized[q3 + 2] === qz
      ) {
        vertexIds[i] = id - 1;
        break;
      }
      slot = (slot + 1) & tableMask;
    }
  }

  // the faces round each position
  const bucketOffsets = new Int32Array(uniqueCount + 1);
  for (let i = 0; i < vertexCount; i++) bucketOffsets[vertexIds[i] + 1]++;
  for (let i = 0; i < uniqueCount; i++)
    bucketOffsets[i + 1] += bucketOffsets[i];
  const bucketFaces = new Int32Array(vertexCount);
  const bucketCursors = bucketOffsets.slice(0, uniqueCount);
  for (let f = 0; f < faceCount; f++) {
    const f3 = 3 * f;
    bucketFaces[bucketCursors[vertexIds[f3]]++] = f;
    bucketFaces[bucketCursors[vertexIds[f3 + 1]]++] = f;
    bucketFaces[bucketCursors[vertexIds[f3 + 2]]++] = f;
  }

  // each corner: the area-weighted sum of the faces within the crease angle
  const normalArray = new Float32Array(vertexCount * 3);
  for (let f = 0; f < faceCount; f++) {
    const f3 = 3 * f;
    const nx = faceNormals[f3];
    const ny = faceNormals[f3 + 1];
    const nz = faceNormals[f3 + 2];
    for (let n = 0; n < 3; n++) {
      const i = f3 + n;
      const id = vertexIds[i];
      let sumX = 0;
      let sumY = 0;
      let sumZ = 0;
      for (
        let k = bucketOffsets[id], end = bucketOffsets[id + 1];
        k < end;
        k++
      ) {
        const o3 = 3 * bucketFaces[k];
        if (
          nx * faceNormals[o3] +
            ny * faceNormals[o3 + 1] +
            nz * faceNormals[o3 + 2] >
          creaseDot
        ) {
          sumX += faceAreas[o3];
          sumY += faceAreas[o3 + 1];
          sumZ += faceAreas[o3 + 2];
        }
      }
      const invLength =
        1 / (Math.sqrt(sumX * sumX + sumY * sumY + sumZ * sumZ) || 1);
      normalArray[3 * i] = sumX * invLength;
      normalArray[3 * i + 1] = sumY * invLength;
      normalArray[3 * i + 2] = sumZ * invLength;
    }
  }
  geo.setAttribute("normal", new THREE.BufferAttribute(normalArray, 3, false));
  return geo;
}

/** Collects geometry by material and merges each bucket once at the end. */
export class Kit {
  private buckets = new Map<MatKey, THREE.BufferGeometry[]>();

  add(mat: MatKey, ...geos: GeoArg[]): this {
    let list = this.buckets.get(mat);
    if (!list) {
      list = [];
      this.buckets.set(mat, list);
    }
    for (const g of geos) {
      if (!g) continue;
      if (Array.isArray(g)) list.push(...g);
      else list.push(g);
    }
    return this;
  }

  /** Move/rotate everything added so far (used to seat a sub-assembly). */
  transform(m: THREE.Matrix4): this {
    this.buckets.forEach((list) => {
      for (const g of list) applyM(g, m);
    });
    return this;
  }

  /** Fold another kit's geometry into this one. */
  absorb(other: Kit): this {
    other.buckets.forEach((list, mat) => {
      this.add(mat, list);
    });
    return this;
  }

  build(crease = 38): PartGeo {
    const out: PartGeo = [];
    this.buckets.forEach((list, mat) => {
      if (!list.length) return;
      const merged = merge(list);
      const geo = addBoxUVs(norm(creasedNormals(merged, deg(crease))));
      geo.computeBoundingBox();
      geo.computeBoundingSphere();
      out.push({ geo, mat });
    });
    return out;
  }
}

/** Shift an already-built part (returns new geometry; the input is cached elsewhere). */
export function movedPart(part: PartGeo, m: THREE.Matrix4): PartGeo {
  return part.map(({ geo, mat }) => {
    const g = applyM(geo.clone(), m);
    g.computeBoundingBox();
    g.computeBoundingSphere();
    return { geo: g, mat };
  });
}

const cache = new Map<string, PartGeo>();
/**
 * Keys by family (the part of the key before the first "/", which is the
 * platform), least recently used first. A customer looks at one firearm at a
 * time, so only the last few families stay; older ones are rebuilt if they
 * are ever needed again.
 */
const families = new Map<string, string[]>();
const FAMILIES_KEPT = 4;

function familyOf(key: string): string[] {
  const slash = key.indexOf("/");
  const name = slash < 0 ? key : key.slice(0, slash);
  let keys = families.get(name);
  if (keys) {
    families.delete(name);
  } else {
    keys = [];
  }
  families.set(name, keys);
  while (families.size > FAMILIES_KEPT) {
    const [oldest, gone] = families.entries().next().value as [
      string,
      string[],
    ];
    families.delete(oldest);
    for (const k of gone) {
      const part = cache.get(k);
      cache.delete(k);
      // frees the GPU copy; a part still on screen is simply uploaded again
      if (part) for (const piece of part) piece.geo.dispose();
    }
  }
  return keys;
}

/** Memoise a builder by key so swapping options never rebuilds unchanged parts. */
export function memo(key: string, build: () => PartGeo): PartGeo {
  familyOf(key);
  let hit = cache.get(key);
  if (!hit) {
    hit = build();
    cache.set(key, hit);
    // looked up again: the build may have touched enough other families to retire this one
    familyOf(key).push(key);
  }
  return hit;
}

/* ------------------------------------------------------------------ */
/* welding                                                             */
/* ------------------------------------------------------------------ */

const welded = new WeakSet<THREE.BufferGeometry>();

/**
 * Share the corners that neighbouring triangles have in common: the kit
 * builds every triangle with its own three vertices, three times the data the
 * GPU needs. Vertices merge only where position, normal and UV all agree (to
 * 1e-4), so creases and UV seams stay exactly as built. Done in place, once,
 * by the viewer just before a part is first drawn; the result is indexed.
 */
export function weld(geo: THREE.BufferGeometry): THREE.BufferGeometry {
  if (geo.index || welded.has(geo)) return geo;
  welded.add(geo);
  const names: string[] = [];
  const srcs: THREE.BufferAttribute[] = [];
  for (const [name, a] of Object.entries(geo.attributes)) {
    if (!(a instanceof THREE.BufferAttribute)) return geo;
    names.push(name);
    srcs.push(a);
  }
  const n = geo.attributes.position?.count ?? 0;
  if (!n) return geo;

  // every vertex as one row of components, quantised to 1e-4
  let width = 0;
  for (const a of srcs) width += a.itemSize;
  const q = new Int32Array(n * width);
  let off = 0;
  for (const a of srcs) {
    const arr = a.array;
    const s = a.itemSize;
    for (let i = 0; i < n; i++)
      for (let k = 0; k < s; k++)
        q[i * width + off + k] = Math.round(arr[i * s + k] * 1e4);
    off += s;
  }

  const size = 2 ** Math.ceil(Math.log2(n * 2 + 1));
  const mask = size - 1;
  const table = new Int32Array(size).fill(-1);
  /** The input vertex each kept corner was taken from; `index` maps every input vertex to its corner. */
  const first = new Int32Array(n);
  const index = n < 65536 ? new Uint16Array(n) : new Uint32Array(n);
  let count = 0;
  for (let i = 0; i < n; i++) {
    const base = i * width;
    let h = 0x811c9dc5;
    for (let k = 0; k < width; k++) {
      h = Math.imul(h ^ q[base + k], 0x9e3779b1);
      h ^= h >>> 15;
    }
    // avalanche, so near-identical corners do not crowd one end of the table
    h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
    h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
    h ^= h >>> 16;
    let slot = h & mask;
    let found = -1;
    for (;;) {
      const j = table[slot];
      if (j < 0) break;
      const other = first[j] * width;
      let k = 0;
      while (k < width && q[other + k] === q[base + k]) k++;
      if (k === width) {
        found = j;
        break;
      }
      slot = (slot + 1) & mask;
    }
    if (found < 0) {
      found = count++;
      table[slot] = found;
      first[found] = i;
    }
    index[i] = found;
  }

  geo.dispose();
  srcs.forEach((a, m) => {
    const s = a.itemSize;
    const out = new Float32Array(count * s);
    const arr = a.array;
    for (let c = 0; c < count; c++) {
      const i = first[c];
      for (let k = 0; k < s; k++) out[c * s + k] = arr[i * s + k];
    }
    geo.setAttribute(names[m], new THREE.BufferAttribute(out, s, a.normalized));
  });
  geo.setIndex(new THREE.BufferAttribute(index, 1));
  return geo;
}

export { THREE };

/* ------------------------------------------------------------------ */
/* lofting: organic parts                                              */
/* ------------------------------------------------------------------ */

/**
 * Skin a solid through a series of closed cross-sections. Every ring has the
 * same number of points, listed the same way round; neighbouring rings are
 * joined with quads. The two ends are capped flat, or, with `closed`, the
 * last ring is joined back to the first (a loop such as a trigger guard).
 *
 * This is the tool for parts that are not extrusions: grips with a palm
 * swell, stocks, forends, guards. Faces come out pointing outward whatever
 * the ring order.
 */
export function loft(
  rings: Vec3[][],
  opts: { closed?: boolean; caps?: boolean } = {}
): THREE.BufferGeometry {
  const n = rings[0]?.length ?? 0;
  if (rings.length < 2 || n < 3 || rings.some((r) => r.length !== n))
    throw new Error("kit.loft: needs two or more rings of equal size");
  const pos: number[] = [];
  const tri = (a: Vec3, b: Vec3, c: Vec3) => pos.push(...a, ...b, ...c);
  const last = opts.closed ? rings.length : rings.length - 1;
  for (let k = 0; k < last; k++) {
    const A = rings[k];
    const B = rings[(k + 1) % rings.length];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      tri(A[i], B[i], B[j]);
      tri(A[i], B[j], A[j]);
    }
  }
  if (!opts.closed && opts.caps !== false) {
    const cap = (ring: Vec3[], flip: boolean) => {
      const c: Vec3 = [0, 0, 0];
      for (const p of ring) {
        c[0] += p[0] / n;
        c[1] += p[1] / n;
        c[2] += p[2] / n;
      }
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        if (flip) tri(c, ring[j], ring[i]);
        else tri(c, ring[i], ring[j]);
      }
    };
    cap(rings[0], false);
    cap(rings[rings.length - 1], true);
  }
  // orient by signed volume so the faces point out whatever the ring order
  let volume = 0;
  for (let i = 0; i < pos.length; i += 9) {
    volume +=
      pos[i] * (pos[i + 4] * pos[i + 8] - pos[i + 5] * pos[i + 7]) -
      pos[i + 1] * (pos[i + 3] * pos[i + 8] - pos[i + 5] * pos[i + 6]) +
      pos[i + 2] * (pos[i + 3] * pos[i + 7] - pos[i + 4] * pos[i + 6]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  if (volume < 0) flipWinding(g);
  g.computeVertexNormals();
  return norm(g);
}

/**
 * A rounded cross-section as a ring of points, for `loft`: centred at
 * (u, v) with half-widths (ru, rv). `power` 2 is an ellipse; 3 to 5 gives the
 * squarer, flat-sided oval of a grip or forend. `map` places each (u, v) in
 * space, e.g. `(u, v) => [x, u, v]` for a section across the bore axis.
 */
export function ring(
  u: number,
  v: number,
  ru: number,
  rv: number,
  map: (u: number, v: number) => Vec3,
  n = 20,
  power = 2
): Vec3[] {
  const out: Vec3[] = [];
  const e = 2 / power;
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2;
    const c = Math.cos(t);
    const s = Math.sin(t);
    out.push(
      map(
        u + ru * Math.sign(c) * Math.abs(c) ** e,
        v + rv * Math.sign(s) * Math.abs(s) ** e
      )
    );
  }
  return out;
}
