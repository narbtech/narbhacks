/**
 * Procedural surface textures.
 *
 * The models are built in code and carry no painted textures, so flat
 * materials would look like plastic toys. These small tiling maps give each
 * surface family its micro-detail: the grain of anodised aluminium, the
 * draw-lines of machined steel, moulded polymer stipple, wood figure, and the
 * uneven sheen of a handled object. They are generated once, in the browser,
 * from seeded noise, so every visit renders the same.
 *
 * Geometry UVs are box-projected in millimetres (see Kit.build), so a
 * texture's `repeat` sets its real-world tile size: repeat = UV_MM / tileMm.
 */
import * as THREE from "three";

/** Millimetres covered by one UV unit. Must match Kit.build. */
export const UV_MM = 64;

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Tileable value noise on a `period` x `period` lattice, sampled at (x, y) in lattice units. */
function lattice(period: number, seed: number) {
  const rand = rng(seed);
  const grid = new Float32Array(period * period);
  for (let i = 0; i < grid.length; i++) grid[i] = rand();
  const at = (ix: number, iy: number) =>
    grid[
      (((iy % period) + period) % period) * period +
        (((ix % period) + period) % period)
    ];
  const smooth = (t: number) => t * t * (3 - 2 * t);
  return (x: number, y: number) => {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = smooth(x - ix);
    const fy = smooth(y - iy);
    const a = at(ix, iy);
    const b = at(ix + 1, iy);
    const c = at(ix, iy + 1);
    const d = at(ix + 1, iy + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  };
}

/** Height field (0..1) of size n x n from a per-pixel function of (u, v) in 0..1. */
function field(n: number, f: (u: number, v: number) => number): Float32Array {
  const h = new Float32Array(n * n);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) h[y * n + x] = f(x / n, y / n);
  }
  return h;
}

function toTexture(
  n: number,
  paint: (data: Uint8ClampedArray) => void,
  srgb: boolean
) {
  const canvas = document.createElement("canvas");
  canvas.width = n;
  canvas.height = n;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas unavailable");
  const image = ctx.createImageData(n, n);
  paint(image.data);
  ctx.putImageData(image, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  return tex;
}

/** Tangent-space normal map from a tiling height field. */
function normalMap(
  n: number,
  h: Float32Array,
  strength: number,
  tileMm: number
) {
  const tex = toTexture(
    n,
    (d) => {
      const at = (x: number, y: number) => h[((y + n) % n) * n + ((x + n) % n)];
      for (let y = 0; y < n; y++) {
        for (let x = 0; x < n; x++) {
          const dx = (at(x + 1, y) - at(x - 1, y)) * strength;
          const dy = (at(x, y + 1) - at(x, y - 1)) * strength;
          const len = Math.hypot(dx, dy, 1);
          const i = (y * n + x) * 4;
          d[i] = (-dx / len) * 127.5 + 127.5;
          d[i + 1] = (-dy / len) * 127.5 + 127.5;
          d[i + 2] = (1 / len) * 127.5 + 127.5;
          d[i + 3] = 255;
        }
      }
    },
    false
  );
  tex.repeat.set(UV_MM / tileMm, UV_MM / tileMm);
  return tex;
}

function greyMap(
  n: number,
  h: Float32Array,
  lo: number,
  hi: number,
  srgb: boolean
) {
  return toTexture(
    n,
    (d) => {
      for (let i = 0; i < h.length; i++) {
        const v = (lo + (hi - lo) * h[i]) * 255;
        d[i * 4] = v;
        d[i * 4 + 1] = v;
        d[i * 4 + 2] = v;
        d[i * 4 + 3] = 255;
      }
    },
    srgb
  );
}

export interface SurfaceTextures {
  /** Fine even grain: bead-blasted and anodised aluminium, phosphate. */
  grain: THREE.Texture;
  /** Faint lines along the length: turned and ground steel. */
  brushed: THREE.Texture;
  /** Moulded stipple: polymer frames and furniture. */
  stipple: THREE.Texture;
  /** Coarser pebble: rubber grips and pads. */
  pebble: THREE.Texture;
  /** Wood figure, as a multiplier on the base colour. */
  woodFigure: THREE.Texture;
  /** Wood pores, as a normal map. */
  woodGrain: THREE.Texture;
  /** Blotchy sheen, as a roughness multiplier: handling marks and oil. */
  sheen: THREE.Texture;
}

let cached: SurfaceTextures | null = null;

/** The shared texture set, or null where there is no DOM (tests, server). */
export function surfaceTextures(): SurfaceTextures | null {
  if (cached) return cached;
  if (typeof document === "undefined") return null;
  const N = 256;

  const fine = lattice(128, 11);
  const finer = lattice(256, 12);
  const grainH = field(
    N,
    (u, v) => 0.6 * fine(u * 128, v * 128) + 0.4 * finer(u * 256, v * 256)
  );

  const streak = lattice(128, 21);
  const streak2 = lattice(64, 22);
  // long in U (along the bore), tight in V
  const brushedH = field(
    N,
    (u, v) => 0.7 * streak(u * 3, v * 128) + 0.3 * streak2(u * 2, v * 64)
  );

  const dots = (count: number, radius: number, seed: number) => {
    const rand = rng(seed);
    const h = new Float32Array(N * N);
    for (let k = 0; k < count; k++) {
      const cx = rand() * N;
      const cy = rand() * N;
      const r = radius * (0.7 + rand() * 0.6);
      const amp = 0.5 + rand() * 0.5;
      for (let y = Math.floor(cy - r); y <= cy + r; y++) {
        for (let x = Math.floor(cx - r); x <= cx + r; x++) {
          const d = Math.hypot(x - cx, y - cy) / r;
          if (d >= 1) continue;
          const i = (((y % N) + N) % N) * N + (((x % N) + N) % N);
          h[i] = Math.max(h[i], amp * (1 - d * d));
        }
      }
    }
    return h;
  };
  const stippleH = dots(2600, 3.2, 31);
  const pebbleH = dots(900, 6.5, 32);

  const W = 512;
  const ring = lattice(16, 41);
  const fibre = lattice(256, 42);
  const fibre2 = lattice(128, 43);
  const woodH = (() => {
    const h = new Float32Array(W * W);
    for (let y = 0; y < W; y++) {
      for (let x = 0; x < W; x++) {
        const u = x / W;
        const v = y / W;
        // growth rings run along U and wander slowly in V
        const wander = ring(u * 4, v * 3) * 3.4;
        const rings = 0.5 + 0.5 * Math.sin((v * 9 + wander) * Math.PI * 2);
        const fibres =
          0.6 * fibre(u * 6, v * 256) + 0.4 * fibre2(u * 3, v * 128);
        // mostly fibre, with the growth rings as a quiet undertone
        h[y * W + x] = 0.3 * rings + 0.7 * fibres;
      }
    }
    return h;
  })();

  const blotch = lattice(8, 51);
  const blotch2 = lattice(24, 52);
  const sheenH = field(
    N,
    (u, v) => 0.65 * blotch(u * 8, v * 8) + 0.35 * blotch2(u * 24, v * 24)
  );

  const woodFigure = greyMap(W, woodH, 0.7, 1, true);
  woodFigure.repeat.set(UV_MM / 300, UV_MM / 150);
  const woodGrain = (() => {
    const t = toTexture(
      W,
      (d) => {
        const at = (x: number, y: number) =>
          woodH[((y + W) % W) * W + ((x + W) % W)];
        for (let y = 0; y < W; y++) {
          for (let x = 0; x < W; x++) {
            const dx = (at(x + 1, y) - at(x - 1, y)) * 1.4;
            const dy = (at(x, y + 1) - at(x, y - 1)) * 1.4;
            const len = Math.hypot(dx, dy, 1);
            const i = (y * W + x) * 4;
            d[i] = (-dx / len) * 127.5 + 127.5;
            d[i + 1] = (-dy / len) * 127.5 + 127.5;
            d[i + 2] = (1 / len) * 127.5 + 127.5;
            d[i + 3] = 255;
          }
        }
      },
      false
    );
    t.repeat.copy(woodFigure.repeat);
    return t;
  })();
  // roughnessMap reads the green channel; keep it near 1 so it only modulates
  const sheen = greyMap(N, sheenH, 0.72, 1, false);
  sheen.repeat.set(UV_MM / 190, UV_MM / 190);

  cached = {
    grain: normalMap(N, grainH, 2.2, 14),
    brushed: normalMap(N, brushedH, 1.6, 46),
    stipple: normalMap(N, stippleH, 3.2, 20),
    pebble: normalMap(N, pebbleH, 3.6, 26),
    woodFigure,
    woodGrain,
    sheen,
  };
  return cached;
}
