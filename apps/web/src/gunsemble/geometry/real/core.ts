/**
 * Shared plumbing for the realistic part models (this folder).
 *
 * Each realistic model replaces one of the original builders. It keeps the
 * part's outline, anchor points and size, so fit, explode, x-ray and the
 * weights all behave the same; only the shape is truer to the real part.
 * If a model fails, or does not cover the option asked for, the original
 * builder runs instead (`realOr`, `realAfter`).
 *
 * Organic parts are signed-distance solids (./sdf.ts) meshed when the part is
 * built; `part()` combines them with ordinary kit geometry and hands back one
 * geometry per material, as every builder does.
 */
import { currentQuality } from "../../detail";
import {
  addBoxUVs,
  Kit,
  type MatKey,
  type PartGeo,
  type Piece,
  THREE,
  UV_MM,
} from "../kit";
import * as S from "./sdf";

const errors: string[] = [];

function report(name: string, e: unknown) {
  errors.push(`${name}: ${e instanceof Error ? e.message : String(e)}`);
  // a few are enough to find the cause; the part is still drawn (the original model)
  if (errors.length <= 30)
    console.warn(`gunsemble: realistic ${name} failed, using the plain one`, e);
}

/** The realistic model, or null (it failed or does not cover this option) to build the original. */
export function realOr<T>(
  name: string,
  build: () => T | null | undefined
): T | null {
  try {
    return build() ?? null;
  } catch (e) {
    report(name, e);
    return null;
  }
}

/** Run a correction over an original builder's result; null (or a failure) keeps the result as it was. */
export function realAfter<T>(
  name: string,
  result: T,
  post: (result: T) => T | null | undefined
): T {
  try {
    return post(result) ?? result;
  } catch (e) {
    report(name, e);
    return result;
  }
}

/** Mesh spacing in mm for a part: phones and lite mode get a coarser mesh. */
export function meshSpacing(h: number): number {
  const q = currentQuality();
  return q === "lite" ? h * 1.7 : q === "balanced" ? h * 1.3 : h;
}

/** Smoothstep of t over 0..1. */
export function sm(t: number): number {
  const c = t < 0 ? 0 : t > 1 ? 1 : t;
  return c * c * (3 - 2 * c);
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * A signed-distance solid as an indexed geometry: gradient normals and
 * box-projected UVs at the kit's scale, so the surface maps tile the same.
 */
export function sdfGeo(
  sdf: S.Sdf,
  h: number,
  opt?: S.MeshOpts
): THREE.BufferGeometry {
  const m = S.mesh(sdf, meshSpacing(h), opt);
  const n = m.verts;
  const P = m.pos;
  const Nn = m.nor;
  const uv = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) {
    const ax = Math.abs(Nn[i * 3]);
    const ay = Math.abs(Nn[i * 3 + 1]);
    const az = Math.abs(Nn[i * 3 + 2]);
    const x = P[i * 3];
    const y = P[i * 3 + 1];
    const z = P[i * 3 + 2];
    if (ax >= ay && ax >= az) {
      uv[i * 2] = z / UV_MM;
      uv[i * 2 + 1] = y / UV_MM;
    } else if (ay >= az) {
      uv[i * 2] = x / UV_MM;
      uv[i * 2 + 1] = z / UV_MM;
    } else {
      uv[i * 2] = x / UV_MM;
      uv[i * 2 + 1] = y / UV_MM;
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(P), 3));
  g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(Nn), 3));
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  g.setIndex(
    new THREE.BufferAttribute(
      n < 65536 ? new Uint16Array(m.idx) : new Uint32Array(m.idx),
      1
    )
  );
  g.computeBoundingBox();
  g.computeBoundingSphere();
  return g;
}

/**
 * Outline points [x, y] or [x, y, r] (r: corner radius, rr where it is not
 * given) as a filleted outline rasterised for the SDF tools.
 */
export function outline(pts: number[][], rr = 0, cs = 0.35): S.Shape2 {
  const q = pts.map((p) => [p[0], p[1], p.length > 2 ? p[2] : rr || 0]);
  return S.shape(S.fillet(q), cs || 0.35);
}

const arrayOf = (g: THREE.BufferGeometry, name: string) =>
  (g.getAttribute(name) as THREE.BufferAttribute | undefined)?.array as
    | Float32Array
    | undefined;

/**
 * Merge geometries that share a material into one (the viewer draws a part
 * as one mesh per material). Indexed meshes stay indexed when nothing else
 * is merged with them.
 */
function mergeGeos(list: THREE.BufferGeometry[]): THREE.BufferGeometry {
  if (list.length === 1) return list[0];
  const anyFlat = list.some((g) => !g.index);
  const parts = anyFlat
    ? list.map((g) => (g.index ? g.toNonIndexed() : g))
    : list;
  let nv = 0;
  let ni = 0;
  for (const g of parts) {
    nv += g.attributes.position.count;
    if (!anyFlat && g.index) ni += g.index.count;
  }
  const P = new Float32Array(nv * 3);
  const Nn = new Float32Array(nv * 3);
  const UV = new Float32Array(nv * 2);
  const I = anyFlat
    ? null
    : nv > 65535
      ? new Uint32Array(ni)
      : new Uint16Array(ni);
  let ov = 0;
  let oi = 0;
  for (const g of parts) {
    const c = g.attributes.position.count;
    P.set((arrayOf(g, "position") as Float32Array).subarray(0, c * 3), ov * 3);
    const nor = arrayOf(g, "normal");
    if (nor) Nn.set(nor.subarray(0, c * 3), ov * 3);
    const uv = arrayOf(g, "uv");
    if (uv) UV.set(uv.subarray(0, c * 2), ov * 2);
    if (I && g.index) {
      const src = g.index.array;
      for (let k = 0; k < src.length; k++) I[oi + k] = src[k] + ov;
      oi += src.length;
    }
    ov += c;
  }
  const m = new THREE.BufferGeometry();
  m.setAttribute("position", new THREE.BufferAttribute(P, 3));
  m.setAttribute("normal", new THREE.BufferAttribute(Nn, 3));
  m.setAttribute("uv", new THREE.BufferAttribute(UV, 2));
  if (I) m.setIndex(new THREE.BufferAttribute(I, 1));
  m.computeBoundingBox();
  m.computeBoundingSphere();
  return m;
}

/** One geometry per material, materials in order of first appearance. */
function byMat(pieces: Piece[]): PartGeo {
  const order: MatKey[] = [];
  const map = new Map<MatKey, THREE.BufferGeometry[]>();
  for (const p of pieces) {
    let list = map.get(p.mat);
    if (!list) {
      list = [];
      map.set(p.mat, list);
      order.push(p.mat);
    }
    list.push(p.geo);
  }
  return order.map((mat) => ({
    geo: mergeGeos(map.get(mat) as THREE.BufferGeometry[]),
    mat,
  }));
}

type Xf = (g: THREE.BufferGeometry) => THREE.BufferGeometry | undefined;

interface SdfPiece {
  mat: MatKey;
  matIn?: MatKey;
  s: S.Sdf;
  h: number;
  opt?: S.MeshOpts | null;
  fn?: (x: number, y: number, z: number) => number;
  xf?: Xf;
}

export interface RealPart {
  /**
   * A solid meshed with spacing h (mm). xf moves the finished mesh: meshing
   * in local coordinates keeps the grid tight.
   */
  sdf(
    mat: MatKey,
    s: S.Sdf | null | undefined,
    h?: number,
    opt?: S.MeshOpts | null,
    xf?: Xf
  ): RealPart;
  /**
   * One solid meshed once and split into two materials along the zero line
   * of fn: where fn < 0 it is matIn, elsewhere matOut.
   */
  split(
    matIn: MatKey,
    matOut: MatKey,
    s: S.Sdf | null | undefined,
    h: number,
    opt: S.MeshOpts | null,
    fn: (x: number, y: number, z: number) => number,
    xf?: Xf
  ): RealPart;
  /** Ordinary kit geometry. */
  kit(mat: MatKey, ...geos: Parameters<Kit["add"]>[1][]): RealPart;
  out(): PartGeo;
}

/** A part made of signed-distance solids and ordinary kit pieces. */
export function part(): RealPart {
  const sd: SdfPiece[] = [];
  const kb = new Kit();
  let any = false;
  const self: RealPart = {
    sdf(mat, s, h, opt, xf) {
      if (s) sd.push({ mat, s, h: h || 0.7, opt, xf });
      return self;
    },
    split(matIn, matOut, s, h, opt, fn, xf) {
      if (s) sd.push({ mat: matOut, matIn, s, h: h || 0.7, opt, fn, xf });
      return self;
    },
    kit(mat, ...geos) {
      kb.add(mat, ...geos);
      any = true;
      return self;
    },
    out() {
      const r: Piece[] = any ? kb.build() : [];
      for (const p of sd) {
        let g = sdfGeo(p.s, p.h, p.opt ?? undefined);
        if (p.fn && p.matIn) {
          let sp = splitGeo(g, p.fn);
          const xf = p.xf;
          if (xf)
            sp = sp.map((q) => {
              if (!q) return q;
              const t = xf(q) || q;
              t.computeBoundingBox();
              t.computeBoundingSphere();
              return t;
            }) as typeof sp;
          if (sp[0]) r.push({ geo: sp[0], mat: p.matIn });
          if (sp[1]) r.push({ geo: sp[1], mat: p.mat });
          continue;
        }
        if (p.xf) {
          g = p.xf(g) || g;
          g.computeBoundingBox();
          g.computeBoundingSphere();
        }
        r.push({ geo: g, mat: p.mat });
      }
      return byMat(r);
    },
  };
  return self;
}

/**
 * Split an indexed mesh along the zero line of fn(x, y, z). Triangles where
 * fn < 0 go to the first geometry (not indexed, with per-face box UVs like
 * the kit's, so a coarse surface texture does not smear on curved faces), the
 * rest to the second (indexed). Triangles on the border are cut exactly, so
 * the two meet without gaps.
 */
export function splitGeo(
  g: THREE.BufferGeometry,
  fn: (x: number, y: number, z: number) => number
): [THREE.BufferGeometry | null, THREE.BufferGeometry | null] {
  const P = arrayOf(g, "position") as Float32Array;
  const Nn = arrayOf(g, "normal") as Float32Array;
  const UV = arrayOf(g, "uv") as Float32Array;
  const I = (g.index as THREE.BufferAttribute).array;
  const nv = P.length / 3;
  const gv = new Float32Array(nv);
  for (let i = 0; i < nv; i++) gv[i] = fn(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]);
  const xp: number[] = [];
  const xn: number[] = [];
  const xu: number[] = [];
  const emap = new Map<number, number>();
  const inT: number[] = [];
  const outT: number[] = [];
  const vid = (a: number, b: number) => {
    const key = a < b ? a * nv + b : b * nv + a;
    const k = emap.get(key);
    if (k !== undefined) return k;
    const t = gv[a] / (gv[a] - gv[b]);
    const px = P[a * 3] + (P[b * 3] - P[a * 3]) * t;
    const py = P[a * 3 + 1] + (P[b * 3 + 1] - P[a * 3 + 1]) * t;
    const pz = P[a * 3 + 2] + (P[b * 3 + 2] - P[a * 3 + 2]) * t;
    const mx = Nn[a * 3] + (Nn[b * 3] - Nn[a * 3]) * t;
    const my = Nn[a * 3 + 1] + (Nn[b * 3 + 1] - Nn[a * 3 + 1]) * t;
    const mz = Nn[a * 3 + 2] + (Nn[b * 3 + 2] - Nn[a * 3 + 2]) * t;
    const L = Math.sqrt(mx * mx + my * my + mz * mz) || 1;
    xp.push(px, py, pz);
    xn.push(mx / L, my / L, mz / L);
    xu.push(
      UV[a * 2] + (UV[b * 2] - UV[a * 2]) * t,
      UV[a * 2 + 1] + (UV[b * 2 + 1] - UV[a * 2 + 1]) * t
    );
    const id = nv + xp.length / 3 - 1;
    emap.set(key, id);
    return id;
  };
  for (let f = 0; f < I.length; f += 3) {
    const a = I[f];
    const b = I[f + 1];
    const c = I[f + 2];
    const sa = gv[a] < 0;
    const sb = gv[b] < 0;
    const sc = gv[c] < 0;
    if (sa === sb && sb === sc) {
      (sa ? inT : outT).push(a, b, c);
      continue;
    }
    // L0 is the corner on its own side; M0 and N0 follow it in winding order
    let L0: number;
    let M0: number;
    let N0: number;
    if (sa !== sb && sa !== sc) {
      L0 = a;
      M0 = b;
      N0 = c;
    } else if (sb !== sa && sb !== sc) {
      L0 = b;
      M0 = c;
      N0 = a;
    } else {
      L0 = c;
      M0 = a;
      N0 = b;
    }
    const p1 = vid(L0, M0);
    const p2 = vid(L0, N0);
    const lin = gv[L0] < 0;
    (lin ? inT : outT).push(L0, p1, p2);
    (lin ? outT : inT).push(p1, M0, N0, p1, N0, p2);
  }
  const tot = nv + xp.length / 3;
  const AP = new Float32Array(tot * 3);
  const AN = new Float32Array(tot * 3);
  const AU = new Float32Array(tot * 2);
  AP.set(P);
  AP.set(xp, nv * 3);
  AN.set(Nn);
  AN.set(xn, nv * 3);
  AU.set(UV);
  AU.set(xu, nv * 2);
  const make = (T: number[], flat: boolean) => {
    const m = new THREE.BufferGeometry();
    if (flat) {
      const n3 = T.length;
      const FP = new Float32Array(n3 * 3);
      const FN = new Float32Array(n3 * 3);
      for (let j = 0; j < n3; j++) {
        const v = T[j];
        FP[j * 3] = AP[v * 3];
        FP[j * 3 + 1] = AP[v * 3 + 1];
        FP[j * 3 + 2] = AP[v * 3 + 2];
        FN[j * 3] = AN[v * 3];
        FN[j * 3 + 1] = AN[v * 3 + 1];
        FN[j * 3 + 2] = AN[v * 3 + 2];
      }
      m.setAttribute("position", new THREE.BufferAttribute(FP, 3));
      m.setAttribute("normal", new THREE.BufferAttribute(FN, 3));
      addBoxUVs(m);
    } else {
      m.setAttribute("position", new THREE.BufferAttribute(AP, 3));
      m.setAttribute("normal", new THREE.BufferAttribute(AN, 3));
      m.setAttribute("uv", new THREE.BufferAttribute(AU, 2));
      m.setIndex(
        new THREE.BufferAttribute(
          tot < 65536 ? new Uint16Array(T) : new Uint32Array(T),
          1
        )
      );
    }
    m.computeBoundingBox();
    m.computeBoundingSphere();
    return m;
  };
  return [
    inT.length ? make(inT, true) : null,
    outT.length ? make(outT, false) : null,
  ];
}

/**
 * A flat strap bent along a side-view polyline (x, y): half thickness th,
 * half width w, edges rounded by rr. Trigger guards.
 */
export function strapShape(
  pts: number[][],
  th: number,
  w: number,
  rr: number,
  cs = 0.22
): S.Sdf {
  const outer: number[][] = [];
  const inner: number[][] = [];
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(n - 1, i + 1)];
    let tx = b[0] - a[0];
    let ty = b[1] - a[1];
    const L = Math.hypot(tx, ty) || 1;
    tx /= L;
    ty /= L;
    outer.push([pts[i][0] - ty * th, pts[i][1] + tx * th]);
    inner.push([pts[i][0] + ty * th, pts[i][1] - tx * th]);
  }
  return S.extrude(S.shape(outer.concat(inner.reverse()), cs || 0.22), w, rr);
}
