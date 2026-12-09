/**
 * Signed-distance modelling for the organic parts: grips, stocks, polymer
 * frames, magazine bodies, moulded lowers.
 *
 * A solid is written as a distance function in millimetres (negative inside),
 * pieces are blended with fillets where they meet, and `mesh` turns the result
 * into a smooth indexed mesh with surface nets. Every solid carries a bounding
 * box, so unions, blends and cuts skip the pieces that are too far away to
 * matter, and meshing skips empty space.
 */

/** [x0, y0, z0, x1, y1, z1] */
export type Bounds = [number, number, number, number, number, number];

export interface Sdf {
  f: (x: number, y: number, z: number) => number;
  b: Bounds;
}

/** A closed outline: [x, y] points, or [x, y, r] with r the corner radius. */
export type Loop = number[][];

/** A 2D outline rasterised into a distance grid, sampled bilinearly. */
export interface Shape2 {
  x0: number;
  y0: number;
  nx: number;
  ny: number;
  cs: number;
  /** The outline's extent: [x0, y0, x1, y1]. */
  b: [number, number, number, number];
  d: (x: number, y: number) => number;
}

const { abs, sqrt, min, max, floor } = Math;

export function clamp(v: number, a: number, b: number): number {
  return v < a ? a : v > b ? b : v;
}

const mk = (f: Sdf["f"], b: Bounds): Sdf => ({ f, b });

function bUnion(bs: Bounds[]): Bounds {
  const r: Bounds = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
  for (const b of bs) {
    for (let k = 0; k < 3; k++) {
      r[k] = min(r[k], b[k]);
      r[k + 3] = max(r[k + 3], b[k + 3]);
    }
  }
  return r;
}

function bGrow(b: Bounds, g: number): Bounds {
  return [b[0] - g, b[1] - g, b[2] - g, b[3] + g, b[4] + g, b[5] + g];
}

function bDist(b: Bounds, x: number, y: number, z: number): number {
  const dx = max(b[0] - x, 0, x - b[3]);
  const dy = max(b[1] - y, 0, y - b[4]);
  const dz = max(b[2] - z, 0, z - b[5]);
  return sqrt(dx * dx + dy * dy + dz * dz);
}

/* ------------------------------------------------------------------ */
/* solids                                                              */
/* ------------------------------------------------------------------ */

/** Axis-aligned box from its corner coordinates, edges rounded by r. */
export function box(
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  z0: number,
  z1: number,
  r = 0
): Sdf {
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  const cz = (z0 + z1) / 2;
  const hx = abs(x1 - x0) / 2 - r;
  const hy = abs(y1 - y0) / 2 - r;
  const hz = abs(z1 - z0) / 2 - r;
  return mk(
    (x, y, z) => {
      const qx = abs(x - cx) - hx;
      const qy = abs(y - cy) - hy;
      const qz = abs(z - cz) - hz;
      const ox = max(qx, 0);
      const oy = max(qy, 0);
      const oz = max(qz, 0);
      return sqrt(ox * ox + oy * oy + oz * oz) + min(max(qx, qy, qz), 0) - r;
    },
    [
      min(x0, x1),
      min(y0, y1),
      min(z0, z1),
      max(x0, x1),
      max(y0, y1),
      max(z0, z1),
    ]
  );
}

/** Capsule between two points, radius r at the first and r2 at the second. */
export function capsule(
  ax: number,
  ay: number,
  az: number,
  bx: number,
  by: number,
  bz: number,
  r: number,
  r2 = r
): Sdf {
  const ux = bx - ax;
  const uy = by - ay;
  const uz = bz - az;
  const L2 = ux * ux + uy * uy + uz * uz || 1e-9;
  const R = max(r, r2);
  return mk(
    (x, y, z) => {
      const px = x - ax;
      const py = y - ay;
      const pz = z - az;
      const h = clamp((px * ux + py * uy + pz * uz) / L2, 0, 1);
      const dx = px - ux * h;
      const dy = py - uy * h;
      const dz = pz - uz * h;
      return sqrt(dx * dx + dy * dy + dz * dz) - (r + (r2 - r) * h);
    },
    [
      min(ax, bx) - R,
      min(ay, by) - R,
      min(az, bz) - R,
      max(ax, bx) + R,
      max(ay, by) + R,
      max(az, bz) + R,
    ]
  );
}

/**
 * Cylinder along an axis from a0 to a1, radius rad, edges rounded by r. Its
 * centre (c1, c2) is given in the other two axes in order: y, z for "x";
 * x, z for "y"; x, y for "z".
 */
export function cyl(
  axis: "x" | "y" | "z",
  a0: number,
  a1: number,
  c1: number,
  c2: number,
  rad: number,
  r = 0
): Sdf {
  const lo = min(a0, a1);
  const hi = max(a0, a1);
  const mid = (lo + hi) / 2;
  const hh = (hi - lo) / 2 - r;
  const rr = rad - r;
  const f = (u: number, v: number, w: number) => {
    const d1 = sqrt((v - c1) * (v - c1) + (w - c2) * (w - c2)) - rr;
    const d2 = abs(u - mid) - hh;
    const o1 = max(d1, 0);
    const o2 = max(d2, 0);
    return min(max(d1, d2), 0) + sqrt(o1 * o1 + o2 * o2) - r;
  };
  if (axis === "x")
    return mk(
      (x, y, z) => f(x, y, z),
      [lo, c1 - rad, c2 - rad, hi, c1 + rad, c2 + rad]
    );
  if (axis === "y")
    return mk(
      (x, y, z) => f(y, x, z),
      [c1 - rad, lo, c2 - rad, c1 + rad, hi, c2 + rad]
    );
  return mk(
    (x, y, z) => f(z, x, y),
    [c1 - rad, c2 - rad, lo, c1 + rad, c2 + rad, hi]
  );
}

/** Ellipsoid (an approximate distance, good near the surface). */
export function ellipsoid(
  cx: number,
  cy: number,
  cz: number,
  rx: number,
  ry: number,
  rz: number
): Sdf {
  return mk(
    (x, y, z) => {
      const px = (x - cx) / rx;
      const py = (y - cy) / ry;
      const pz = (z - cz) / rz;
      const k0 = sqrt(px * px + py * py + pz * pz);
      const qx = px / rx;
      const qy = py / ry;
      const qz = pz / rz;
      const k1 = sqrt(qx * qx + qy * qy + qz * qz) || 1e-9;
      return (k0 * (k0 - 1)) / k1;
    },
    [cx - rx, cy - ry, cz - rz, cx + rx, cy + ry, cz + rz]
  );
}

/** Half-space: keeps the side where nx x + ny y + nz z <= c. */
export function plane(
  nx: number,
  ny: number,
  nz: number,
  c: number,
  b?: Bounds
): Sdf {
  const l = sqrt(nx * nx + ny * ny + nz * nz);
  const ux = nx / l;
  const uy = ny / l;
  const uz = nz / l;
  const uc = c / l;
  return mk(
    (x, y, z) => ux * x + uy * y + uz * z - uc,
    b || [-1e4, -1e4, -1e4, 1e4, 1e4, 1e4]
  );
}

/* ------------------------------------------------------------------ */
/* 2D outlines                                                         */
/* ------------------------------------------------------------------ */

/** Replace [x, y, r] corners (r > 0) by arcs tangent to both neighbouring edges. */
export function fillet(pts: Loop): number[][] {
  const out: number[][] = [];
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const p = pts[i];
    if (!(p.length > 2 && p[2] > 0)) {
      out.push([p[0], p[1]]);
      continue;
    }
    const a = pts[(i - 1 + n) % n];
    const b = pts[(i + 1) % n];
    let ux = a[0] - p[0];
    let uy = a[1] - p[1];
    let vx = b[0] - p[0];
    let vy = b[1] - p[1];
    const lu = sqrt(ux * ux + uy * uy) || 1e-9;
    const lv = sqrt(vx * vx + vy * vy) || 1e-9;
    ux /= lu;
    uy /= lu;
    vx /= lv;
    vy /= lv;
    const cosA = clamp(ux * vx + uy * vy, -0.9999, 0.9999);
    const ang = Math.acos(cosA);
    let t = p[2] / Math.tan(ang / 2);
    t = min(t, lu * 0.49, lv * 0.49);
    const r = t * Math.tan(ang / 2);
    const sx = p[0] + ux * t;
    const sy = p[1] + uy * t;
    const ex = p[0] + vx * t;
    const ey = p[1] + vy * t;
    const bx = ux + vx;
    const by = uy + vy;
    const bl = sqrt(bx * bx + by * by) || 1e-9;
    const cd = r / Math.sin(ang / 2);
    const cx = p[0] + (bx / bl) * cd;
    const cy = p[1] + (by / bl) * cd;
    const a0 = Math.atan2(sy - cy, sx - cx);
    const a1 = Math.atan2(ey - cy, ex - cx);
    let da = a1 - a0;
    while (da > Math.PI) da -= 2 * Math.PI;
    while (da < -Math.PI) da += 2 * Math.PI;
    const segs = max(3, Math.ceil(abs(da) / 0.16));
    for (let k = 0; k <= segs; k++) {
      const tt = a0 + (da * k) / segs;
      out.push([cx + r * Math.cos(tt), cy + r * Math.sin(tt)]);
    }
  }
  return out;
}

/**
 * Signed distance raster of one or more closed polylines (even-odd fill),
 * with cells of cs mm. Pass one loop, or a list of loops (an outline and its
 * holes).
 */
export function shape(input: Loop | Loop[], cs = 0.4): Shape2 {
  const loops: Loop[] =
    input.length && typeof input[0][0] === "number"
      ? [input as Loop]
      : (input as Loop[]);
  let x0 = 1e9;
  let y0 = 1e9;
  let x1 = -1e9;
  let y1 = -1e9;
  for (const L of loops)
    for (const p of L) {
      x0 = min(x0, p[0]);
      y0 = min(y0, p[1]);
      x1 = max(x1, p[0]);
      y1 = max(y1, p[1]);
    }
  const pad = 4 * cs + 2;
  x0 -= pad;
  y0 -= pad;
  x1 += pad;
  y1 += pad;
  const nx = Math.ceil((x1 - x0) / cs) + 1;
  const ny = Math.ceil((y1 - y0) / cs) + 1;
  const ex: number[] = [];
  for (const L of loops)
    for (let i = 0; i < L.length; i++) {
      const a = L[i];
      const b = L[(i + 1) % L.length];
      if (a[0] !== b[0] || a[1] !== b[1]) ex.push(a[0], a[1], b[0], b[1]);
    }
  const ne = ex.length / 4;
  const G = new Float32Array(nx * ny);
  // per row: crossings give the sign; per cell: the nearest edge gives the
  // distance (edges binned by bands of rows to keep it fast)
  const band = 24;
  const nb = Math.ceil(ny / band);
  const bins: number[][] = [];
  for (let bi = 0; bi < nb; bi++) bins.push([]);
  for (let e = 0; e < ne; e++) {
    const ya = min(ex[e * 4 + 1], ex[e * 4 + 3]);
    const yb = max(ex[e * 4 + 1], ex[e * 4 + 3]);
    const j0 = floor((ya - y0) / cs / band);
    const j1 = floor((yb - y0) / cs / band);
    for (let bj = max(0, j0); bj <= min(nb - 1, j1); bj++) bins[bj].push(e);
  }
  for (let j = 0; j < ny; j++) {
    const y = y0 + j * cs;
    const xs: number[] = [];
    for (let e = 0; e < ne; e++) {
      const ax = ex[e * 4];
      const ay = ex[e * 4 + 1];
      const bx = ex[e * 4 + 2];
      const by = ex[e * 4 + 3];
      if (ay > y !== by > y) xs.push(ax + ((y - ay) * (bx - ax)) / (by - ay));
    }
    xs.sort((p, q) => p - q);
    let k = 0;
    let inside = false;
    for (let i = 0; i < nx; i++) {
      const x = x0 + i * cs;
      while (k < xs.length && xs[k] < x) {
        inside = !inside;
        k++;
      }
      // nearest edge: search the bands outward until a band is further away
      // than the best edge found
      let best = 1e18;
      const bj0 = floor(j / band);
      for (let rr = 0; rr < nb; rr++) {
        const lo = bj0 - rr;
        const hi = bj0 + rr;
        let any = false;
        const gap = (rr - 1) * band * cs;
        if (rr > 0 && gap * gap > best) break;
        for (let side = 0; side < 2; side++) {
          const bk = side ? hi : lo;
          if (side && rr === 0) continue;
          if (bk < 0 || bk >= nb) continue;
          any = true;
          for (const e of bins[bk]) {
            const ax = ex[e * 4];
            const ay = ex[e * 4 + 1];
            const dx = ex[e * 4 + 2] - ax;
            const dy = ex[e * 4 + 3] - ay;
            const px = x - ax;
            const py = y - ay;
            const L = dx * dx + dy * dy;
            const h = L > 0 ? clamp((px * dx + py * dy) / L, 0, 1) : 0;
            const qx = px - dx * h;
            const qy = py - dy * h;
            const d2 = qx * qx + qy * qy;
            if (d2 < best) best = d2;
          }
        }
        if (!any && rr > nb) break;
      }
      G[j * nx + i] = inside ? -sqrt(best) : sqrt(best);
    }
  }
  return {
    x0,
    y0,
    nx,
    ny,
    cs,
    b: [x0 + pad, y0 + pad, x1 - pad, y1 - pad],
    d: (x, y) => {
      let fx = (x - x0) / cs;
      let fy = (y - y0) / cs;
      let ox = 0;
      let oy = 0;
      if (fx < 0) {
        ox = -fx * cs;
        fx = 0;
      } else if (fx > nx - 1.001) {
        ox = (fx - nx + 1.001) * cs;
        fx = nx - 1.001;
      }
      if (fy < 0) {
        oy = -fy * cs;
        fy = 0;
      } else if (fy > ny - 1.001) {
        oy = (fy - ny + 1.001) * cs;
        fy = ny - 1.001;
      }
      const i = fx | 0;
      const j = fy | 0;
      const u = fx - i;
      const v = fy - j;
      const o = j * nx + i;
      const d =
        (G[o] * (1 - u) + G[o + 1] * u) * (1 - v) +
        (G[o + nx] * (1 - u) + G[o + nx + 1] * u) * v;
      return ox || oy ? d + sqrt(ox * ox + oy * oy) : d;
    },
  };
}

/** Sample fn(x, y) once per cell of an outline's raster; a bilinear lookup (clamped at the edges). */
function bake2(
  S: Shape2,
  fn: (x: number, y: number) => number
): (x: number, y: number) => number {
  const { nx, ny, cs, x0, y0 } = S;
  const G = new Float32Array(nx * ny);
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) G[j * nx + i] = fn(x0 + i * cs, y0 + j * cs);
  return (x, y) => {
    let fx = (x - x0) / cs;
    let fy = (y - y0) / cs;
    fx = fx < 0 ? 0 : fx > nx - 1.001 ? nx - 1.001 : fx;
    fy = fy < 0 ? 0 : fy > ny - 1.001 ? ny - 1.001 : fy;
    const i = fx | 0;
    const j = fy | 0;
    const u = fx - i;
    const v = fy - j;
    const o = j * nx + i;
    return (
      (G[o] * (1 - u) + G[o + 1] * u) * (1 - v) +
      (G[o + nx] * (1 - u) + G[o + nx + 1] * u) * v
    );
  };
}

type Field2 = number | ((x: number, y: number) => number);

/**
 * Extrude an outline (in the XY plane) symmetrically about z = zc: half
 * thickness w and edge rounding r, each a number or a function of (x, y).
 * The outline and thickness are kept and the rounding eats inward. Functions
 * are baked into rasters on the outline's grid, so a sample costs a few
 * lookups.
 */
export function extrude(S: Shape2, w: Field2, r: Field2 = 0, zc = 0): Sdf {
  const wf = typeof w === "function" ? bake2(S, w) : null;
  const rf = typeof r === "function" ? bake2(S, r) : null;
  const W = wf ? 0 : (w as number);
  const R = rf ? 0 : (r as number) || 0;
  let wmax = W;
  if (wf) {
    for (let i = 0; i <= 40; i++)
      for (let j = 0; j <= 40; j++)
        wmax = max(
          wmax,
          wf(
            S.b[0] + ((S.b[2] - S.b[0]) * i) / 40,
            S.b[1] + ((S.b[3] - S.b[1]) * j) / 40
          )
        );
    wmax += 0.2;
  }
  return mk(
    (x, y, z) => {
      const d2 = S.d(x, y);
      const ww = wf ? wf(x, y) : W;
      let rr = rf ? rf(x, y) : R;
      if (rr > ww) rr = ww;
      const qx = d2 + rr;
      const qy = abs(z - zc) - ww + rr;
      const ox = max(qx, 0);
      const oy = max(qy, 0);
      return min(max(qx, qy), 0) + sqrt(ox * ox + oy * oy) - rr;
    },
    [S.b[0], S.b[1], zc - wmax, S.b[2], S.b[3], zc + wmax]
  );
}

/* ------------------------------------------------------------------ */
/* combining                                                           */
/* ------------------------------------------------------------------ */

type Maybe = Sdf | null | undefined | false;

export function union(...parts: Maybe[]): Sdf {
  const a = parts.filter(Boolean) as Sdf[];
  if (a.length === 1) return a[0];
  return mk(
    (x, y, z) => {
      let d = 1e9;
      for (const s of a) {
        if (bDist(s.b, x, y, z) > d) continue;
        const v = s.f(x, y, z);
        if (v < d) d = v;
      }
      return d;
    },
    bUnion(a.map((s) => s.b))
  );
}

/** Smooth minimum: a fillet of size k where two distances meet. */
export function smin(a: number, b: number, k: number): number {
  const h = max(k - abs(a - b), 0) / k;
  return min(a, b) - h * h * k * 0.25;
}

/** Smooth maximum: a rounded edge of size k where two distances meet. */
export function smax(a: number, b: number, k: number): number {
  const h = max(k - abs(a - b), 0) / k;
  return max(a, b) + h * h * k * 0.25;
}

/** Union with fillets of size k where the pieces meet. */
export function blend(k: number, ...parts: Maybe[]): Sdf {
  const a = parts.filter(Boolean) as Sdf[];
  return mk(
    (x, y, z) => {
      let d = 1e9;
      for (const s of a) {
        if (bDist(s.b, x, y, z) > d + k) continue;
        const v = s.f(x, y, z);
        d = d > 1e8 ? v : smin(d, v, k);
      }
      return d;
    },
    bUnion(a.map((s) => s.b))
  );
}

/** Subtract the cutters from a; k > 0 rounds the cut edges. */
export function sub(a: Sdf, k: number, ...cutters: Maybe[]): Sdf {
  const cs = cutters.filter(Boolean) as Sdf[];
  const kk = k || 0;
  return mk((x, y, z) => {
    let d = a.f(x, y, z);
    for (const s of cs) {
      if (bDist(s.b, x, y, z) > abs(d) + kk + 0.01) continue;
      const v = -s.f(x, y, z);
      d = kk > 0 ? smax(d, v, kk) : max(d, v);
    }
    return d;
  }, a.b);
}

/** Intersection; k > 0 rounds the edges where the two meet. */
export function inter(a: Sdf, b: Sdf, k = 0): Sdf {
  return mk(
    (x, y, z) => {
      const p = a.f(x, y, z);
      const q = b.f(x, y, z);
      return k > 0 ? smax(p, q, k) : max(p, q);
    },
    [
      max(a.b[0], b.b[0]),
      max(a.b[1], b.b[1]),
      max(a.b[2], b.b[2]),
      min(a.b[3], b.b[3]),
      min(a.b[4], b.b[4]),
      min(a.b[5], b.b[5]),
    ]
  );
}

/* ------------------------------------------------------------------ */
/* meshing                                                             */
/* ------------------------------------------------------------------ */

export interface MeshOpts {
  /**
   * Widens the band round the surface that is sampled at full resolution
   * (1 by default). Thin or sharply blended solids need more.
   */
  lip?: number;
  /** Steps that pull each vertex onto the surface (0 by default). */
  iters?: number;
  /** Mesh only inside these bounds instead of the solid's own. */
  bounds?: Bounds;
}

export interface SdfMesh {
  pos: Float32Array;
  nor: Float32Array;
  idx: Uint32Array;
  verts: number;
  tris: number;
}

/**
 * Surface nets with spacing h (mm), processed in z slabs so memory stays at
 * two slices. A coarse pass samples one point per block of 4 x 4 x 4 cells and
 * fills the blocks far from the surface with their sign alone. Returns an
 * indexed mesh; normals come from the field's gradient.
 */
export function mesh(s: Sdf, h: number, opt: MeshOpts = {}): SdfMesh {
  const b = bGrow(opt.bounds || s.b, 2 * h);
  const nx = Math.ceil((b[3] - b[0]) / h) + 1;
  const ny = Math.ceil((b[4] - b[1]) / h) + 1;
  const nz = Math.ceil((b[5] - b[2]) / h) + 1;
  const X0 = b[0];
  const Y0 = b[1];
  const Z0 = b[2];
  const NXY = nx * ny;
  const f = s.f;
  // coarse pass: one sample per block of B cells
  const B = 4;
  const bx = Math.ceil((nx - 1) / B);
  const by = Math.ceil((ny - 1) / B);
  const bz = Math.ceil((nz - 1) / B);
  const thr = (B * h * 0.8661 + h * 0.75) * (opt.lip || 1);
  const BS = new Int8Array(bx * by * bz);
  for (let kz = 0; kz < bz; kz++)
    for (let ky = 0; ky < by; ky++)
      for (let kx = 0; kx < bx; kx++) {
        const dc = f(
          X0 + (kx + 0.5) * B * h,
          Y0 + (ky + 0.5) * B * h,
          Z0 + (kz + 0.5) * B * h
        );
        BS[(kz * by + ky) * bx + kx] = abs(dc) <= thr ? 0 : dc > 0 ? 1 : -1;
      }
  // per axis: the one or two blocks a grid point belongs to
  const blk = (i: number, nb: number): [number, number] => {
    const k = (i / B) | 0;
    return [min(k, nb - 1), i % B === 0 && k > 0 ? k - 1 : -1];
  };
  const BXi: [number, number][] = [];
  const BYi: [number, number][] = [];
  for (let i = 0; i < nx; i++) BXi.push(blk(i, bx));
  for (let j = 0; j < ny; j++) BYi.push(blk(j, by));
  const slice = (z: number, out: Float32Array) => {
    const zz = Z0 + z * h;
    const kb = blk(z, bz);
    for (let j = 0; j < ny; j++) {
      const yy = Y0 + j * h;
      const jb = BYi[j];
      const o = j * nx;
      for (let i = 0; i < nx; i++) {
        const ib = BXi[i];
        let near = false;
        let sg = 1;
        for (let a = 0; a < 2 && !near; a++) {
          const K = kb[a];
          if (K < 0) continue;
          for (let c = 0; c < 2 && !near; c++) {
            const J = jb[c];
            if (J < 0) continue;
            for (let e = 0; e < 2; e++) {
              const I = ib[e];
              if (I < 0) continue;
              const v = BS[(K * by + J) * bx + I];
              if (v === 0) {
                near = true;
                break;
              }
              sg = v;
            }
          }
        }
        out[o + i] = near ? f(X0 + i * h, yy, zz) : sg * 1e9;
      }
    }
  };
  let F0 = new Float32Array(NXY);
  let F1 = new Float32Array(NXY);
  let Vp = new Int32Array(NXY);
  let Vc = new Int32Array(NXY);
  Vp.fill(-1);
  let cap = 1 << 14;
  let P = new Float32Array(cap * 3);
  let Nn = new Float32Array(cap * 3);
  let cnt = 0;
  let icap = 1 << 15;
  let IX = new Uint32Array(icap);
  let ni = 0;
  const ep = h * 0.2;
  const iters = opt.iters === undefined ? 0 : opt.iters;
  const cv = new Float64Array(8);
  const CX = [0, 1, 0, 1, 0, 1, 0, 1];
  const CY = [0, 0, 1, 1, 0, 0, 1, 1];
  const CZ = [0, 0, 0, 0, 1, 1, 1, 1];
  const EA = [0, 2, 4, 6, 0, 1, 4, 5, 0, 1, 2, 3];
  const EB = [1, 3, 5, 7, 2, 3, 6, 7, 4, 5, 6, 7];
  const grow = () => {
    cap *= 2;
    const p2 = new Float32Array(cap * 3);
    p2.set(P);
    P = p2;
    const n2 = new Float32Array(cap * 3);
    n2.set(Nn);
    Nn = n2;
  };
  const tri = (a: number, b2: number, c2: number) => {
    if (ni + 3 > icap) {
      icap *= 2;
      const x2 = new Uint32Array(icap);
      x2.set(IX);
      IX = x2;
    }
    IX[ni++] = a;
    IX[ni++] = b2;
    IX[ni++] = c2;
  };
  const quad = (
    a: number,
    b2: number,
    c2: number,
    d: number,
    flip: boolean
  ) => {
    if (a < 0 || b2 < 0 || c2 < 0 || d < 0) return;
    if (flip) {
      tri(a, c2, b2);
      tri(a, d, c2);
    } else {
      tri(a, b2, c2);
      tri(a, c2, d);
    }
  };
  // tetrahedral gradient: four samples give both the gradient and a distance
  let gx = 0;
  let gy = 0;
  let gz = 0;
  let gd = 0;
  const grad = (px: number, py: number, pz: number) => {
    const a1 = f(px + ep, py - ep, pz - ep);
    const a2 = f(px - ep, py - ep, pz + ep);
    const a3 = f(px - ep, py + ep, pz - ep);
    const a4 = f(px + ep, py + ep, pz + ep);
    gx = a1 - a2 - a3 + a4;
    gy = -a1 - a2 + a3 + a4;
    gz = -a1 + a2 - a3 + a4;
    gd = (a1 + a2 + a3 + a4) * 0.25;
    const gl = sqrt(gx * gx + gy * gy + gz * gz) || 1e-9;
    gx /= gl;
    gy /= gl;
    gz /= gl;
  };
  slice(0, F0);
  for (let z = 0; z < nz - 1; z++) {
    slice(z + 1, F1);
    Vc.fill(-1);
    // the vertices of cell layer z
    for (let y = 0; y < ny - 1; y++)
      for (let x = 0; x < nx - 1; x++) {
        const o = y * nx + x;
        let mask = 0;
        cv[0] = F0[o];
        cv[1] = F0[o + 1];
        cv[2] = F0[o + nx];
        cv[3] = F0[o + nx + 1];
        cv[4] = F1[o];
        cv[5] = F1[o + 1];
        cv[6] = F1[o + nx];
        cv[7] = F1[o + nx + 1];
        for (let c3 = 0; c3 < 8; c3++) if (cv[c3] < 0) mask |= 1 << c3;
        if (mask === 0 || mask === 255) continue;
        let sx = 0;
        let sy = 0;
        let sz = 0;
        let ne = 0;
        for (let e2 = 0; e2 < 12; e2++) {
          const ea = EA[e2];
          const eb = EB[e2];
          const va = cv[ea];
          const vb = cv[eb];
          if (va < 0 === vb < 0) continue;
          const t = abs(va) > 1e8 || abs(vb) > 1e8 ? 0.5 : va / (va - vb);
          sx += CX[ea] + (CX[eb] - CX[ea]) * t;
          sy += CY[ea] + (CY[eb] - CY[ea]) * t;
          sz += CZ[ea] + (CZ[eb] - CZ[ea]) * t;
          ne++;
        }
        const ox = X0 + (x + sx / ne) * h;
        const oy = Y0 + (y + sy / ne) * h;
        const oz = Z0 + (z + sz / ne) * h;
        let px = ox;
        let py = oy;
        let pz = oz;
        for (let it = 0; it <= iters; it++) {
          grad(px, py, pz);
          if (it === iters) break;
          const stp = clamp(gd, -h * 0.75, h * 0.75);
          px -= gx * stp;
          py -= gy * stp;
          pz -= gz * stp;
        }
        const mvx = px - ox;
        const mvy = py - oy;
        const mvz = pz - oz;
        const ml = sqrt(mvx * mvx + mvy * mvy + mvz * mvz);
        if (ml > h * 0.9) {
          const sc = (h * 0.9) / ml;
          px = ox + mvx * sc;
          py = oy + mvy * sc;
          pz = oz + mvz * sc;
        }
        if (cnt >= cap) grow();
        P[cnt * 3] = px;
        P[cnt * 3 + 1] = py;
        P[cnt * 3 + 2] = pz;
        Nn[cnt * 3] = gx;
        Nn[cnt * 3 + 1] = gy;
        Nn[cnt * 3 + 2] = gz;
        Vc[o] = cnt++;
      }
    // faces for the x and y edges lying in grid slice z: cells of layers
    // z - 1 (Vp) and z (Vc)
    if (z > 0)
      for (let y = 0; y < ny - 1; y++)
        for (let x = 0; x < nx - 1; x++) {
          const o = y * nx + x;
          const s0 = F0[o] < 0;
          if (y > 0 && s0 !== F0[o + 1] < 0)
            quad(Vp[o - nx], Vp[o], Vc[o], Vc[o - nx], !s0);
          if (x > 0 && s0 !== F0[o + nx] < 0)
            quad(Vp[o - 1], Vc[o - 1], Vc[o], Vp[o], !s0);
        }
    // faces for the z edges between slices z and z + 1: cells of layer z
    for (let y = 1; y < ny - 1; y++)
      for (let x = 1; x < nx - 1; x++) {
        const o = y * nx + x;
        const c0 = F0[o] < 0;
        if (c0 === F1[o] < 0) continue;
        quad(Vc[o - nx - 1], Vc[o - nx], Vc[o], Vc[o - 1], !c0);
      }
    const tF = F0;
    F0 = F1;
    F1 = tF;
    const tV = Vp;
    Vp = Vc;
    Vc = tV;
  }
  return {
    pos: P.subarray(0, cnt * 3),
    nor: Nn.subarray(0, cnt * 3),
    idx: IX.subarray(0, ni),
    verts: cnt,
    tris: ni / 3,
  };
}
