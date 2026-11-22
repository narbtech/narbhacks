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
function fbm(base: number, octaves: number, seed: number, gain = 0.5): Noise2 {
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
  // grazing views of long barrels need anisotropic filtering to keep their grain
  tex.anisotropy = 8;
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  return tex;
}

function tile(tex: THREE.Texture, uMm: number, vMm = uMm) {
  tex.repeat.set(UV_MM / uMm, UV_MM / vMm);
  return tex;
}

/**
 * Tangent-space normal map from a tiling height field. The canvas is uploaded
 * flipped (row 0 is v = 1), hence the sign on the row derivative.
 */
function normalMap(n: number, h: Float32Array, strength: number) {
  return toTexture(
    n,
    (d) => {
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
    },
    false
  );
}

/** Grey map; values are written as given (0..1), linear unless `srgb`. */
function greyMap(n: number, h: Float32Array, srgb: boolean) {
  return toTexture(
    n,
    (d) => {
      for (let i = 0; i < h.length; i++) {
        const v = h[i] * 255;
        d[i * 4] = v;
        d[i * 4 + 1] = v;
        d[i * 4 + 2] = v;
        d[i * 4 + 3] = 255;
      }
    },
    srgb
  );
}

/** Colour map from three linear-light channels (0..1), stored as sRGB. */
function colourMap(
  n: number,
  f: (u: number, v: number, out: Float32Array) => void
) {
  const rgb = new Float32Array(3);
  const enc = (c: number) =>
    255 *
    (c <= 0.0031308 ? c * 12.92 : 1.055 * Math.max(c, 0) ** (1 / 2.4) - 0.055);
  return toTexture(
    n,
    (d) => {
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
    },
    true
  );
}

/* ------------------------------------------------------------------ */
/* the maps                                                            */
/* ------------------------------------------------------------------ */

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

type WoodKind = "walnut" | "birch" | "laminate";

/**
 * Wood figure as a colour multiplier (the finish colour sets the species).
 * Grain runs along U. Darker latewood shifts towards red-brown, as it does in
 * real timber, so the map adds hue variation as well as value.
 */
function woodFigure(kind: WoodKind) {
  const warp = lattice(3, 2, 41);
  const warp2 = lattice(8, 6, 42);
  const streak = lattice(2, 9, 43);
  const tone = lattice(3, 3, 44);
  const fleck = lattice(24, 256, 45);
  const fibre = lattice(6, 256, 46);
  return colourMap(512, (u, v, out) => {
    const w = 2.4 * warp(u * 3, v * 2) + 0.5 * warp2(u * 8, v * 6);
    let lum: number;
    if (kind === "laminate") {
      // dyed veneers glued in layers; the surface cuts across them in bands
      const layer = (((v * 22 + 0.9 * w) % 1) + 1) % 1;
      const pick = Math.floor(v * 22 + 0.9 * w) & 1;
      const glue = smooth(0.0, 0.06, layer) * smooth(1.0, 0.94, layer);
      lum = (pick ? 0.62 : 0.92) * (0.75 + 0.25 * glue);
      lum *= 0.94 + 0.06 * fibre(u * 6, v * 256);
    } else {
      const rings = (((v * (kind === "birch" ? 9 : 13) + w) % 1) + 1) % 1;
      // earlywood rises slowly, latewood falls off sharply at the ring boundary
      const late = smooth(0.55, 0.97, rings) * (1 - smooth(0.97, 1, rings));
      const ringAmp = kind === "birch" ? 0.12 : 0.3;
      const streaks =
        kind === "walnut" ? smooth(0.58, 0.85, streak(u * 2, v * 9)) * 0.35 : 0;
      const pores =
        smooth(0.62, 0.85, fleck(u * 24, v * 256)) *
        (kind === "walnut" ? 0.22 : 0.08);
      const fib = fibre(u * 6, v * 256) * 0.1;
      lum =
        0.92 -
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

const builders = {
  /** Bead-blasted metal under anodising or bluing: fine even pits. */
  grain: () => {
    const f = fbm(64, 3, 11, 0.7);
    return tile(normalMap(512, field(512, f), 2.4), 11);
  },
  /** Spray-applied ceramic coating: soft orange peel. */
  peel: () => {
    const f = fbm(12, 3, 15, 0.45);
    return tile(normalMap(256, field(256, f), 5), 22);
  },
  /** Grooves along the length: brushed, drawn or polished flats. */
  brushed: () => tile(normalMap(512, grooves(512, 21), 1.2), 44),
  /** Grooves around the axis: lathe-turned barrels and pins. */
  turned: () => tile(normalMap(512, transpose(512, grooves(512, 25)), 1.2), 26),
  /** Phosphate crystals: dead matte and porous. */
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
    return tile(normalMap(512, h, 2.6), 8);
  },
  /** Crystal-to-crystal tone of phosphate, as a colour multiplier. */
  phosphateTone: () => {
    const w = worley(48, 61);
    const f = fbm(4, 3, 63);
    const h = field(512, (u, v) => {
      w(u, v, cell);
      return 0.78 + 0.14 * cell[2] + 0.08 * f(u, v);
    });
    return tile(greyMap(512, h, true), 8);
  },
  /** Moulded polymer texture. */
  stipple: () => tile(normalMap(512, bumps(512, 56, 31, 0.85), 2.2), 15),
  /** Rubber overmould. */
  pebble: () => tile(normalMap(512, bumps(512, 24, 32, 0.95), 2.8), 26),
  /** Grain leather: shallow creases between pebbled cells. */
  leather: () => {
    const w = worley(26, 71);
    const f = lattice(128, 128, 72);
    const h = field(512, (u, v) => {
      w(u, v, cell);
      return (
        smooth(0, 0.22, cell[1] - cell[0]) * 0.8 + 0.2 * f(u * 128, v * 128)
      );
    });
    return tile(normalMap(512, h, 3), 34);
  },
  /** G10 grip chequering: small pyramids. */
  g10: () => {
    const f = lattice(96, 96, 81);
    const k = 12;
    const h = field(256, (u, v) => {
      const a = (((u + v) * k) % 1) * 2 - 1;
      const b = (((u - v + 1) * k) % 1) * 2 - 1;
      return 1 - Math.max(Math.abs(a), Math.abs(b)) + 0.1 * f(u * 96, v * 96);
    });
    return tile(normalMap(256, h, 3.2), 20);
  },
  /**
   * Roughness multiplier for handled objects (green channel is read): broad
   * oily patches, wipe marks along the length, and fine noise. Centred near
   * 0.85 so materials divide their roughness by that.
   */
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
    return tile(greyMap(512, h, false), 170);
  },
  walnut: () => tile(woodFigure("walnut"), 300, 150),
  birch: () => tile(woodFigure("birch"), 300, 150),
  laminate: () => tile(woodFigure("laminate"), 300, 150),
  /** Pores and fibre, shared by the wood figures. */
  woodNormal: () => tile(normalMap(512, woodPoresH(512), 1.6), 300, 150),
  /** Oil sits on the fibre and the pores stay dry and rough. */
  woodRough: () => {
    const p = woodPoresH(512);
    const blot = fbm(3, 3, 57);
    for (let i = 0; i < p.length; i++) {
      const u = (i % 512) / 512;
      const v = Math.floor(i / 512) / 512;
      p[i] = Math.min(1, 0.78 - 0.22 * p[i] + 0.12 * (blot(u, v) - 0.5));
    }
    return tile(greyMap(512, p, false), 300, 150);
  },
  /**
   * Case-colour hardening: bone-charcoal quench mottling of straw, brown,
   * purple and blue over grey steel, as a colour (F0) map for a metal.
   */
  caseColour: () => {
    const wx = fbm(3, 3, 91);
    const wy = fbm(3, 3, 92);
    const base = fbm(4, 4, 93, 0.6);
    const fine = fbm(24, 2, 94);
    const stops: [number, number, number, number][] = [
      [0.0, 0.52, 0.5, 0.47],
      [0.3, 0.6, 0.47, 0.25],
      [0.42, 0.42, 0.26, 0.2],
      [0.52, 0.3, 0.18, 0.3],
      [0.62, 0.12, 0.17, 0.42],
      [0.74, 0.2, 0.3, 0.52],
      [0.88, 0.45, 0.47, 0.5],
      [1.0, 0.55, 0.55, 0.55],
    ];
    return tile(
      colourMap(512, (u, v, out) => {
        // domain warp folds the field into swirls like the quench pattern
        const qx = u + 0.35 * (wx(u, v) - 0.5);
        const qy = v + 0.35 * (wy(u, v) - 0.5);
        let t = base(((qx % 1) + 1) % 1, ((qy % 1) + 1) % 1);
        t = Math.min(
          1,
          Math.max(0, (t - 0.25) * 2 + 0.25 * (fine(u, v) - 0.5))
        );
        let k = 1;
        while (k < stops.length - 1 && stops[k][0] < t) k++;
        const [t0, r0, g0, b0] = stops[k - 1];
        const [t1, r1, g1, b1] = stops[k];
        const s = smooth(0, 1, (t - t0) / (t1 - t0));
        out[0] = r0 + (r1 - r0) * s;
        out[1] = g0 + (g1 - g0) * s;
        out[2] = b0 + (b1 - b0) * s;
      }),
      80
    );
  },
  /** Four-colour woodland camouflage for a ceramic coating, as a colour map. */
  camo: () => {
    const l1 = fbm(3, 4, 101, 0.55);
    const l2 = fbm(3, 4, 102, 0.55);
    const l3 = fbm(4, 4, 103, 0.55);
    const ragged = fbm(32, 2, 104);
    const lin = (hex: number) => {
      const c = new THREE.Color(hex);
      return [c.r, c.g, c.b];
    };
    const tan = lin(0x9c8664);
    const brown = lin(0x5e4530);
    const olive = lin(0x545a3a);
    const black = lin(0x24241f);
    return tile(
      colourMap(512, (u, v, out) => {
        const r = 0.05 * (ragged(u, v) - 0.5);
        let c = tan;
        if (l1(u, v) + r > 0.53) c = olive;
        if (l2(u, v) + r > 0.56) c = brown;
        if (l3(u, v) + r > 0.6) c = black;
        out[0] = c[0];
        out[1] = c[1];
        out[2] = c[2];
      }),
      260
    );
  },
} satisfies Record<string, () => THREE.Texture>;

export type SurfaceMap = keyof typeof builders;

const made = new Map<SurfaceMap, THREE.Texture>();

/** One shared procedural map, built on first use; null where there is no DOM (tests, server). */
export function surfaceMap(name: SurfaceMap): THREE.Texture | null {
  if (typeof document === "undefined") return null;
  let t = made.get(name);
  if (!t) {
    t = builders[name]();
    t.name = name;
    made.set(name, t);
  }
  return t;
}
