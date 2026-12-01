/**
 * Procedural surface textures.
 *
 * The models are built in code and carry no painted textures, so flat
 * materials would look like plastic toys. These small tiling maps give each
 * surface family its micro-detail: bead-blast grain, ceramic orange peel,
 * brushed and turned steel, phosphate crystals, moulded stipple, rubber,
 * leather, G10 chequering, wood figure and pores, and the uneven sheen that
 * handling and oil leave on any object. They are generated in the browser from
 * seeded noise, so every visit renders the same, and each map is built only
 * when a material first asks for it.
 *
 * Generating a map costs tens of milliseconds (hundreds on a phone), so it
 * never happens while React renders: `surfaceMap` hands back a texture at once,
 * filled with the map's average value, and the pixels follow from a worker
 * (or, where workers are unavailable, from idle time on the main thread). The
 * model is not revealed until the maps it needs have arrived or a short
 * deadline has passed (see Viewer).
 *
 * Geometry UVs are box-projected in millimetres (see Kit.build), so a
 * texture's `repeat` sets its real-world tile size: repeat = UV_MM / tileMm.
 * U runs along the gun (X) on every face except the end faces, which is why
 * brushing, turning and wood grain are drawn along U or V.
 *
 * Tiling is hidden by keeping each material's maps at unrelated tile sizes
 * (micro normal at 6 to 48 mm, roughness variation at 170 mm, wood at 300 mm),
 * so no two repeats line up.
 */
import * as THREE from "three";
import { requestFrame } from "./awake";

/** Millimetres covered by one UV unit. Must match Kit.build. */
export const UV_MM = 64;

/**
 * The generators. Everything they use is declared inside this one function so
 * its source text can be sent to a worker as it is: it must not refer to
 * anything outside itself (no imports, no module constants).
 *
 * Each map is painted in canvas order (row 0 is v = 1, as the canvas
 * textures this replaced were uploaded flipped) and returned in texture order,
 * so the pixels are the same as they always were.
 */
function kernel() {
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

  type Noise2 = (x: number, y: number) => number;

  /**
   * Tileable value noise with `px` x `py` lattice cells across one tile, sampled
   * at (x, y) in lattice units. Separate periods let grain be long in one
   * direction (brushing, wood fibre) and still tile.
   */
  function lattice(px: number, py: number, seed: number): Noise2 {
    const rand = rng(seed);
    const grid = new Float32Array(px * py);
    for (let i = 0; i < grid.length; i++) grid[i] = rand();
    const at = (ix: number, iy: number) =>
      grid[(((iy % py) + py) % py) * px + (((ix % px) + px) % px)];
    return (x, y) => {
      const ix = Math.floor(x);
      const iy = Math.floor(y);
      const tx = x - ix;
      const ty = y - iy;
      const fx = tx * tx * (3 - 2 * tx);
      const fy = ty * ty * (3 - 2 * ty);
      const a = at(ix, iy);
      const b = at(ix + 1, iy);
      const c = at(ix, iy + 1);
      const d = at(ix + 1, iy + 1);
      return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
    };
  }

  /** Sum of tileable octaves; `base` cells across the tile at the first octave. */
  function fbm(
    base: number,
    octaves: number,
    seed: number,
    gain = 0.5
  ): Noise2 {
    const layers: Noise2[] = [];
    const amps: number[] = [];
    let amp = 1;
    let total = 0;
    for (let o = 0; o < octaves; o++) {
      const p = base * 2 ** o;
      layers.push(lattice(p, p, seed + o * 101));
      amps.push(amp);
      total += amp;
      amp *= gain;
    }
    return (u, v) => {
      let s = 0;
      for (let o = 0; o < layers.length; o++) {
        const p = base * 2 ** o;
        s += layers[o](u * p, v * p) * amps[o];
      }
      return s / total;
    };
  }

  /**
   * Tileable cellular noise: one jittered feature point per cell on a
   * `period` x `period` grid. Writes F1, F2 (in cell units) and a stable random
   * value for the nearest cell into `out`.
   */
  function worley(period: number, seed: number) {
    const rand = rng(seed);
    const pts = new Float32Array(period * period * 3);
    for (let i = 0; i < period * period; i++) {
      pts[i * 3] = 0.1 + rand() * 0.8;
      pts[i * 3 + 1] = 0.1 + rand() * 0.8;
      pts[i * 3 + 2] = rand();
    }
    return (u: number, v: number, out: Float32Array) => {
      const x = u * period;
      const y = v * period;
      const cx = Math.floor(x);
      const cy = Math.floor(y);
      let f1 = 9;
      let f2 = 9;
      let id = 0;
      for (let j = -1; j <= 1; j++) {
        for (let i = -1; i <= 1; i++) {
          const gx = cx + i;
          const gy = cy + j;
          const k =
            ((((gy % period) + period) % period) * period +
              (((gx % period) + period) % period)) *
            3;
          const dx = gx + pts[k] - x;
          const dy = gy + pts[k + 1] - y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < f1) {
            f2 = f1;
            f1 = d;
            id = pts[k + 2];
          } else if (d < f2) {
            f2 = d;
          }
        }
      }
      out[0] = f1;
      out[1] = f2;
      out[2] = id;
    };
  }

  /** Height field (any range) of size n x n from a per-pixel function of (u, v) in 0..1. */
  function field(n: number, f: (u: number, v: number) => number): Float32Array {
    const h = new Float32Array(n * n);
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) h[y * n + x] = f(x / n, y / n);
    }
    return h;
  }

  const smooth = (a: number, b: number, x: number) => {
    const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };

  /** Paint in canvas order, return rows in texture order (bottom row first). */
  function pixels(n: number, paint: (data: Uint8ClampedArray) => void) {
    const img = new Uint8ClampedArray(n * n * 4);
    paint(img);
    const out = new Uint8Array(n * n * 4);
    const row = n * 4;
    for (let y = 0; y < n; y++)
      out.set(img.subarray(y * row, (y + 1) * row), (n - 1 - y) * row);
    return out;
  }

  /**
   * Tangent-space normal map from a tiling height field. Rows run from v = 1
   * down, hence the sign on the row derivative.
   */
  function normalMap(n: number, h: Float32Array, strength: number) {
    return pixels(n, (d) => {
      for (let y = 0; y < n; y++) {
        const yu = ((y - 1 + n) % n) * n;
        const yd = ((y + 1) % n) * n;
        for (let x = 0; x < n; x++) {
          const xl = (x - 1 + n) % n;
          const xr = (x + 1) % n;
          const dx = (h[y * n + xr] - h[y * n + xl]) * strength;
          const dy = (h[yu + x] - h[yd + x]) * strength;
          const len = Math.sqrt(dx * dx + dy * dy + 1);
          const i = (y * n + x) * 4;
          d[i] = (-dx / len) * 127.5 + 127.5;
          d[i + 1] = (-dy / len) * 127.5 + 127.5;
          d[i + 2] = (1 / len) * 127.5 + 127.5;
          d[i + 3] = 255;
        }
      }
    });
  }

  /** Grey map; values are written as given (0..1). */
  function greyMap(n: number, h: Float32Array) {
    return pixels(n, (d) => {
      for (let i = 0; i < h.length; i++) {
        const v = h[i] * 255;
        d[i * 4] = v;
        d[i * 4 + 1] = v;
        d[i * 4 + 2] = v;
        d[i * 4 + 3] = 255;
      }
    });
  }

  /** Colour map from three linear-light channels (0..1), stored as sRGB. */
  function colourMap(
    n: number,
    f: (u: number, v: number, out: Float32Array) => void
  ) {
    const rgb = new Float32Array(3);
    const enc = (c: number) =>
      255 *
      (c <= 0.0031308
        ? c * 12.92
        : 1.055 * Math.max(c, 0) ** (1 / 2.4) - 0.055);
    return pixels(n, (d) => {
      for (let y = 0; y < n; y++) {
        for (let x = 0; x < n; x++) {
          f(x / n, y / n, rgb);
          const i = (y * n + x) * 4;
          d[i] = enc(rgb[0]);
          d[i + 1] = enc(rgb[1]);
          d[i + 2] = enc(rgb[2]);
          d[i + 3] = 255;
        }
      }
    });
  }

  /** sRGB hex to linear-light channels (what THREE.Color does with colour management on). */
  function linear(hex: number): number[] {
    const dec = (c: number) =>
      c < 0.04045 ? c * 0.0773993808 : (c * 0.9478672986 + 0.0521327014) ** 2.4;
    return [
      dec(((hex >> 16) & 255) / 255),
      dec(((hex >> 8) & 255) / 255),
      dec((hex & 255) / 255),
    ];
  }

  const cell = new Float32Array(3);

  /** Parallel grooves along U with a few deeper scratches: brushed or drawn metal. */
  function grooves(n: number, seed: number) {
    const a = lattice(3, 256, seed);
    const b = lattice(6, 128, seed + 1);
    const c = lattice(2, 48, seed + 2);
    const h = field(
      n,
      (u, v) =>
        0.55 * a(u * 3, v * 256) +
        0.3 * b(u * 6, v * 128) +
        0.15 * c(u * 2, v * 48)
    );
    // sparse longer scratches, as a polisher leaves
    const rand = rng(seed + 9);
    for (let k = 0; k < 70; k++) {
      const y0 = Math.floor(rand() * n);
      const x0 = rand() * n;
      const len = n * (0.08 + rand() * 0.5);
      const depth = 0.25 + rand() * 0.35;
      for (let t = 0; t < len; t++) {
        const x = Math.floor(x0 + t) % n;
        const fade = Math.sin((t / len) * Math.PI);
        h[y0 * n + x] -= depth * fade;
      }
    }
    return h;
  }

  function transpose(n: number, h: Float32Array) {
    const o = new Float32Array(n * n);
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) o[x * n + y] = h[y * n + x];
    return o;
  }

  /** Bumps from cellular noise: moulded stipple, rubber pebble. */
  function bumps(n: number, period: number, seed: number, round: number) {
    const w = worley(period, seed);
    const fine = lattice(128, 128, seed + 3);
    return field(n, (u, v) => {
      w(u, v, cell);
      return (
        (1 - smooth(0, round, cell[0])) * (0.7 + 0.3 * cell[2]) +
        0.12 * fine(u * 128, v * 128)
      );
    });
  }

  /**
   * Wood figure as a colour multiplier (the finish colour sets the species).
   * Grain runs along U. Darker latewood shifts towards red-brown, as it does in
   * real timber, so the map adds hue variation as well as value.
   */
  function woodFigure(kind: "walnut" | "birch" | "laminate") {
    const warp = lattice(3, 2, 41);
    const warp2 = lattice(8, 6, 42);
    const streak = lattice(2, 9, 43);
    const tone = lattice(3, 3, 44);
    const fleck = lattice(24, 256, 45);
    const fibre = lattice(6, 256, 46);
    return colourMap(512, (u, v, out) => {
      const w = 1.1 * warp(u * 3, v * 2) + 0.35 * warp2(u * 8, v * 6);
      let lum: number;
      if (kind === "laminate") {
        // dyed veneers glued in layers; the surface cuts across them in soft bands
        const layer = (((v * 22 + 0.9 * w) % 1) + 1) % 1;
        const pick = Math.floor(v * 22 + 0.9 * w) & 1;
        const glue = smooth(0.0, 0.05, layer) * smooth(1.0, 0.95, layer);
        lum = (pick ? 0.84 : 0.93) * (0.9 + 0.1 * glue);
        lum *= 0.97 + 0.03 * fibre(u * 6, v * 256);
      } else {
        // Real oiled timber is mostly one tone: the figure is a quiet variation,
        // and the rings wander in spacing (a second, finer warp) so they never
        // read as regular stripes. Roughness and the coat carry the grain.
        const walnut = kind === "walnut";
        const jitter = 0.35 * warp2(u * 8, v * 6) + 0.25 * streak(u * 2, v * 9);
        const rings =
          (((v * (walnut ? 6 : 7) * (0.8 + 0.4 * jitter) + w) % 1) + 1) % 1;
        const late = smooth(0.55, 0.97, rings) * (1 - smooth(0.97, 1, rings));
        const ringAmp = walnut ? 0.13 : 0.07;
        const streaks = walnut
          ? smooth(0.6, 0.9, streak(u * 2, v * 9)) * 0.1
          : 0;
        const pores =
          smooth(0.68, 0.9, fleck(u * 24, v * 256)) * (walnut ? 0.07 : 0.03);
        const fib = fibre(u * 6, v * 256) * 0.025;
        lum =
          0.86 -
          ringAmp * late -
          streaks -
          pores -
          fib +
          0.12 * (tone(u * 3, v * 3) - 0.5);
      }
      lum = Math.max(0.2, Math.min(1, lum));
      const dark = 1 - lum;
      out[0] = lum;
      out[1] = lum * (1 - 0.18 * dark);
      out[2] = lum * (1 - 0.38 * dark);
    });
  }

  /** Open pores and fibre of wood, as height (pores are pits). */
  function woodPoresH(n: number) {
    const fleck = lattice(24, 256, 45);
    const pore2 = lattice(40, 384, 47);
    const fibre = lattice(6, 256, 46);
    return field(n, (u, v) => {
      const p =
        smooth(0.6, 0.86, fleck(u * 24, v * 256)) +
        0.6 * smooth(0.66, 0.9, pore2(u * 40, v * 384));
      return 0.35 * fibre(u * 6, v * 256) - p;
    });
  }

  const makers: Record<string, () => Uint8Array> = {
    grain: () => normalMap(512, field(512, fbm(64, 3, 11, 0.7)), 2.4),
    peel: () => normalMap(256, field(256, fbm(12, 3, 15, 0.45)), 5),
    brushed: () => normalMap(512, grooves(512, 21), 1.2),
    turned: () => normalMap(512, transpose(512, grooves(512, 25)), 1.2),
    phosphate: () => {
      const w = worley(48, 61);
      const f = lattice(192, 192, 62);
      const h = field(512, (u, v) => {
        w(u, v, cell);
        return (
          0.6 * smooth(0, 0.35, cell[1] - cell[0]) +
          0.25 * cell[2] +
          0.3 * f(u * 192, v * 192)
        );
      });
      return normalMap(512, h, 2.6);
    },
    phosphateTone: () => {
      const w = worley(48, 61);
      const f = fbm(4, 3, 63);
      const h = field(512, (u, v) => {
        w(u, v, cell);
        return 0.78 + 0.14 * cell[2] + 0.08 * f(u, v);
      });
      return greyMap(512, h);
    },
    stipple: () => normalMap(512, bumps(512, 56, 31, 0.85), 2.2),
    pebble: () => normalMap(512, bumps(512, 24, 32, 0.95), 2.8),
    leather: () => {
      const w = worley(26, 71);
      const f = lattice(128, 128, 72);
      const h = field(512, (u, v) => {
        w(u, v, cell);
        return (
          smooth(0, 0.22, cell[1] - cell[0]) * 0.8 + 0.2 * f(u * 128, v * 128)
        );
      });
      return normalMap(512, h, 3);
    },
    g10: () => {
      const f = lattice(96, 96, 81);
      const k = 12;
      const h = field(256, (u, v) => {
        const a = (((u + v) * k) % 1) * 2 - 1;
        const b = (((u - v + 1) * k) % 1) * 2 - 1;
        return 1 - Math.max(Math.abs(a), Math.abs(b)) + 0.1 * f(u * 96, v * 96);
      });
      return normalMap(256, h, 3.2);
    },
    smudge: () => {
      const blot = fbm(3, 4, 51, 0.55);
      const wipe = lattice(2, 40, 53);
      const fine = lattice(128, 128, 54);
      const spots = worley(9, 55);
      const h = field(512, (u, v) => {
        spots(u, v, cell);
        const oil = cell[2] > 0.72 ? 1 - smooth(0.05, 0.32, cell[0]) : 0;
        return (
          0.86 +
          0.22 * (blot(u, v) - 0.5) +
          0.08 * (wipe(u * 2, v * 40) - 0.5) +
          0.05 * (fine(u * 128, v * 128) - 0.5) -
          0.16 * oil
        );
      });
      return greyMap(512, h);
    },
    walnut: () => woodFigure("walnut"),
    birch: () => woodFigure("birch"),
    laminate: () => woodFigure("laminate"),
    woodNormal: () => normalMap(512, woodPoresH(512), 1.6),
    woodRough: () => {
      const p = woodPoresH(512);
      const blot = fbm(3, 3, 57);
      for (let i = 0; i < p.length; i++) {
        const u = (i % 512) / 512;
        const v = Math.floor(i / 512) / 512;
        p[i] = Math.min(1, 0.78 - 0.22 * p[i] + 0.12 * (blot(u, v) - 0.5));
      }
      return greyMap(512, p);
    },
    camo: () => {
      const l1 = fbm(3, 4, 101, 0.55);
      const l2 = fbm(3, 4, 102, 0.55);
      const l3 = fbm(4, 4, 103, 0.55);
      const ragged = fbm(32, 2, 104);
      const tan = linear(0x9c8664);
      const brown = linear(0x5e4530);
      const olive = linear(0x545a3a);
      const black = linear(0x24241f);
      return colourMap(512, (u, v, out) => {
        const r = 0.05 * (ragged(u, v) - 0.5);
        let c = tan;
        if (l1(u, v) + r > 0.53) c = olive;
        if (l2(u, v) + r > 0.56) c = brown;
        if (l3(u, v) + r > 0.6) c = black;
        out[0] = c[0];
        out[1] = c[1];
        out[2] = c[2];
      });
    },
  };

  return (name: string): Uint8Array => makers[name]();
}

type Kind = "normal" | "grey" | "greySrgb" | "colour";

interface Spec {
  /** Texels along each side. */
  n: number;
  /** Real-world tile size in mm, along U and V. */
  tile: [number, number];
  kind: Kind;
  /** Average texel (RGBA), shown until the map arrives. */
  mean: [number, number, number];
}

const FLAT: [number, number, number] = [128, 128, 255];

const SPECS = {
  /** Bead-blasted metal under anodising or bluing: fine even pits. */
  grain: { n: 512, tile: [11, 11], kind: "normal", mean: FLAT },
  /** Spray-applied ceramic coating: soft orange peel. */
  peel: { n: 256, tile: [22, 22], kind: "normal", mean: FLAT },
  /** Grooves along the length: brushed, drawn or polished flats. */
  brushed: { n: 512, tile: [44, 44], kind: "normal", mean: FLAT },
  /** Grooves around the axis: lathe-turned barrels and pins. */
  turned: { n: 512, tile: [26, 26], kind: "normal", mean: FLAT },
  /** Phosphate crystals: dead matte and porous. */
  phosphate: { n: 512, tile: [8, 8], kind: "normal", mean: FLAT },
  /** Crystal-to-crystal tone of phosphate, as a colour multiplier. */
  phosphateTone: {
    n: 512,
    tile: [8, 8],
    kind: "greySrgb",
    mean: [225, 225, 225],
  },
  /** Moulded polymer texture. */
  stipple: { n: 512, tile: [15, 15], kind: "normal", mean: FLAT },
  /** Rubber overmould. */
  pebble: { n: 512, tile: [26, 26], kind: "normal", mean: FLAT },
  /** Grain leather: shallow creases between pebbled cells. */
  leather: { n: 512, tile: [34, 34], kind: "normal", mean: FLAT },
  /** G10 grip chequering: small pyramids. */
  g10: { n: 256, tile: [20, 20], kind: "normal", mean: FLAT },
  /**
   * Roughness multiplier for handled objects (green channel is read): broad
   * oily patches, wipe marks along the length, and fine noise. Centred near
   * 0.85 so materials divide their roughness by that.
   */
  smudge: { n: 512, tile: [170, 170], kind: "grey", mean: [213, 213, 213] },
  walnut: { n: 512, tile: [300, 150], kind: "colour", mean: [231, 227, 223] },
  birch: { n: 512, tile: [300, 150], kind: "colour", mean: [235, 231, 228] },
  laminate: {
    n: 512,
    tile: [300, 150],
    kind: "colour",
    mean: [239, 237, 234],
  },
  /** Pores and fibre, shared by the wood figures. */
  woodNormal: { n: 512, tile: [300, 150], kind: "normal", mean: FLAT },
  /** Oil sits on the fibre and the pores stay dry and rough. */
  woodRough: {
    n: 512,
    tile: [300, 150],
    kind: "grey",
    mean: [201, 201, 201],
  },
  /** Four-colour woodland camouflage for a ceramic coating, as a colour map. */
  camo: { n: 512, tile: [260, 260], kind: "colour", mean: [96, 77, 54] },
} satisfies Record<string, Spec>;

export type SurfaceMap = keyof typeof SPECS;

/* ------------------------------------------------------------------ */
/* making the maps off the main thread                                 */
/* ------------------------------------------------------------------ */

type Paint = (name: string) => Uint8Array;

const made = new Map<SurfaceMap, THREE.DataTexture>();
/** Maps asked for and not yet filled. */
const waiting = new Set<SurfaceMap>();
const queue: SurfaceMap[] = [];
let idleWaiters: (() => void)[] = [];
let anisotropy = 8;

/** A worker and the map it is painting, if any. */
interface Hand {
  worker: Worker;
  job: SurfaceMap | null;
}
const hands: Hand[] = [];
/**
 * Two workers paint two maps at once (a platform needs about eight); one on
 * a machine with few cores, where the page itself needs the rest.
 */
const POOL =
  typeof navigator === "undefined"
    ? 1
    : Math.max(1, Math.min(2, (navigator.hardwareConcurrency || 2) - 2));
/** False once a worker failed to start or run: everything then happens in idle time. */
let workerOk = typeof Worker !== "undefined";
/** A map being painted on the main thread (the fallback does one at a time). */
let painting = false;
let retire = 0;
let local: Paint | null = null;

function fill(name: SurfaceMap, data: Uint8Array) {
  const tex = made.get(name);
  if (!tex || !waiting.has(name)) return;
  waiting.delete(name);
  tex.image = { data, width: SPECS[name].n, height: SPECS[name].n };
  tex.needsUpdate = true;
  // one frame shows the finished map; nothing else is moving
  requestFrame();
  if (!waiting.size) {
    const done = idleWaiters;
    idleWaiters = [];
    for (const f of done) f();
  }
}

/** Give up on workers (blocked by policy, or broken) and finish in idle time. */
function abandonWorkers() {
  workerOk = false;
  for (const h of hands.splice(0)) {
    h.worker.terminate();
    if (h.job && !queue.includes(h.job)) queue.unshift(h.job);
  }
  pump();
}

function hire(): Hand | null {
  if (!workerOk) return null;
  try {
    const src = `const paint=(${kernel.toString()})();onmessage=(e)=>{const d=paint(e.data);postMessage({name:e.data,data:d},[d.buffer]);};`;
    const url = URL.createObjectURL(
      new Blob([src], { type: "text/javascript" })
    );
    const hand: Hand = { worker: new Worker(url), job: null };
    URL.revokeObjectURL(url);
    hand.worker.onmessage = (
      e: MessageEvent<{ name: SurfaceMap; data: Uint8Array }>
    ) => {
      hand.job = null;
      fill(e.data.name, e.data.data);
      pump();
    };
    hand.worker.onerror = (e) => {
      e.preventDefault();
      abandonWorkers();
    };
    hands.push(hand);
    return hand;
  } catch {
    workerOk = false;
    return null;
  }
}

const idle: (cb: () => void) => void =
  typeof requestIdleCallback === "function"
    ? (cb) => requestIdleCallback(cb, { timeout: 400 })
    : (cb) => setTimeout(cb, 16);

/** Hand waiting maps to free workers, or paint the next one in an idle moment. */
function pump() {
  while (queue.length) {
    const hand =
      hands.find((h) => !h.job) ?? (hands.length < POOL ? hire() : null);
    if (!hand) break;
    const name = queue.shift() as SurfaceMap;
    hand.job = name;
    hand.worker.postMessage(name);
  }
  if (!workerOk && queue.length && !painting) {
    painting = true;
    idle(() => {
      const name = queue.shift();
      if (name) {
        local ??= kernel();
        fill(name, local(name));
      }
      painting = false;
      pump();
    });
  }
  if (!queue.length && hands.every((h) => !h.job)) {
    // let idle workers go after a while; each holds memory on a phone
    window.clearTimeout(retire);
    retire = window.setTimeout(() => {
      if (queue.length || hands.some((h) => h.job)) return;
      for (const h of hands.splice(0)) h.worker.terminate();
    }, 15000);
  }
}

function placeholder(name: SurfaceMap): THREE.DataTexture {
  const spec: Spec = SPECS[name];
  const n = spec.n;
  const data = new Uint8Array(n * n * 4);
  const [r, g, b] = spec.mean;
  new Uint32Array(data.buffer).fill((255 << 24) | (b << 16) | (g << 8) | r);
  const tex = new THREE.DataTexture(data, n, n, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.unpackAlignment = 4;
  // grazing views of long barrels need anisotropic filtering to keep their grain
  tex.anisotropy = anisotropy;
  tex.colorSpace =
    spec.kind === "colour" || spec.kind === "greySrgb"
      ? THREE.SRGBColorSpace
      : THREE.NoColorSpace;
  tex.repeat.set(UV_MM / spec.tile[0], UV_MM / spec.tile[1]);
  tex.name = name;
  tex.needsUpdate = true;
  return tex;
}

/**
 * One shared procedural map. Returned at once (at its average value) and
 * filled in when it has been generated; null where there is no DOM (tests,
 * server).
 */
export function surfaceMap(name: SurfaceMap): THREE.Texture | null {
  if (typeof document === "undefined") return null;
  let t = made.get(name);
  if (!t) {
    t = placeholder(name);
    made.set(name, t);
    waiting.add(name);
    queue.push(name);
    pump();
  }
  return t;
}

/**
 * Maps nearly every firearm uses: handling marks, phosphated small parts,
 * bead-blasted and brushed metal. The viewer asks for them as soon as it has
 * drawn its first frame, so they are painted while the platform itself loads.
 */
const COMMON: SurfaceMap[] = [
  "smudge",
  "phosphate",
  "phosphateTone",
  "grain",
  "brushed",
];

export function prefetchSurfaceMaps(): void {
  for (const name of COMMON) surfaceMap(name);
}

/** Resolves once every map asked for so far has its pixels. */
export function surfaceMapsReady(): Promise<void> {
  if (!waiting.size) return Promise.resolve();
  return new Promise((resolve) => idleWaiters.push(resolve));
}

/**
 * Anisotropic filtering for every map: 8 on the full tier, less where the
 * device is weaker (the textures are re-uploaded once).
 */
export function setSurfaceAnisotropy(n: number): void {
  if (n === anisotropy) return;
  anisotropy = n;
  for (const t of made.values()) {
    t.anisotropy = n;
    t.needsUpdate = true;
  }
}
