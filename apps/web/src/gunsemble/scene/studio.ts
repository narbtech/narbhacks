/**
 * The photographic studio, generated in the browser.
 *
 * A firearm catalogue shot is lit almost entirely by large diffused sources
 * that the metal reflects: an overhead softbox for the broad top light, long
 * strip boxes that lay continuous streaks down barrels and slides, a rim strip
 * behind the gun that draws its top line, and black flags that keep the sides
 * of dark parts dark so they hold their shape. Here those sources are emissive
 * panels in a tiny scene that is rendered once into a prefiltered (PMREM)
 * environment map. There are no HDR files: the product must work offline.
 *
 * Orientation: +Y is up, +Z points at the camera (the viewer turns the
 * environment with the camera's heading, like a turntable shot), X runs along
 * the gun. Radiance values are linear; the brightest reflected source stays
 * below the bloom threshold so only real emitters glow.
 */
import * as THREE from "three";

/** Soft-edged panel: a flat core that rolls off at the edges, like a diffuser in a frame. */
function panelTexture(gradient: boolean): THREE.DataTexture {
  const n = 64;
  const data = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const ex = Math.abs((x + 0.5) / n - 0.5) * 2;
      const ey = Math.abs((y + 0.5) / n - 0.5) * 2;
      const edge = (e: number, k: number) => {
        const t = Math.min(1, Math.max(0, (e - k) / (1 - k)));
        return 1 - t * t * (3 - 2 * t);
      };
      let v = edge(ex, 0.55) * edge(ey, 0.45);
      // a fill card that is brightest at the top and falls to nothing at the bottom
      if (gradient) v *= 0.06 + 0.94 * ((y + 0.5) / n) ** 2;
      const i = (y * n + x) * 4;
      data[i] = data[i + 1] = data[i + 2] = Math.round(v * 255);
      data[i + 3] = 255;
    }
  }
  const t = new THREE.DataTexture(data, n, n);
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}

interface Source {
  at: [number, number, number];
  size: [number, number];
  /** Linear RGB radiance. */
  rgb: [number, number, number];
  gradient?: boolean;
  /** A black flag: blocks the dim room behind it. */
  flag?: boolean;
}

/**
 * The studio's lighting plan: a strong top and rim light and little front
 * fill, so the dark firearm stands out from the dark backdrop the way it
 * does in a studio product video.
 */
const SOURCES: Source[] = [
  // overhead softbox, long along the gun, nudged towards the camera
  { at: [0, 9, 1], size: [16, 9], rgb: [4.6, 4.45, 4.2] },
  // upper strip behind the camera: the main streak along barrels and slides
  { at: [0, 5.2, 9.5], size: [22, 1.5], rgb: [4.4, 4.3, 4.1] },
  // low strip behind the camera, cooler: a second, thinner streak below it
  { at: [0, -1.4, 10], size: [22, 0.7], rgb: [1.6, 1.8, 2.1] },
  // rim strip behind the gun at low elevation: draws the top line of the model
  { at: [0, 2.8, -10], size: [24, 1.7], rgb: [5.2, 5.3, 5.6] },
  // large graduated fill card behind the camera: keeps flats from going dead
  {
    at: [0, 0.6, 12],
    size: [28, 9],
    rgb: [0.7, 0.7, 0.72],
    gradient: true,
  },
  // end cards for muzzles and butt plates, one warm, one cool
  { at: [12, 2.5, 1.5], size: [6, 7], rgb: [1.3, 1.18, 1.0] },
  { at: [-12, 2.5, 1.5], size: [6, 7], rgb: [0.8, 0.9, 1.05] },
  // faint bounce from the studio floor
  { at: [0, -8, 0], size: [30, 30], rgb: [0.05, 0.05, 0.05] },
  // flags: negative fill low in front and behind, so dark sides keep their edges
  { at: [0, -4.6, 8.5], size: [26, 3], rgb: [0, 0, 0], flag: true },
  { at: [0, -3.2, -8.5], size: [26, 3.4], rgb: [0, 0, 0], flag: true },
];

/** Dim grey of the room around the sources; the flags cut it away. */
const ROOM = 0.035;

/**
 * Render the studio into a prefiltered environment map of `size` pixels per
 * cube face. Call once per renderer and size; dispose the returned target
 * when replacing it.
 */
export function buildStudioEnvironment(
  renderer: THREE.WebGLRenderer,
  size: number
): THREE.WebGLRenderTarget {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color().setRGB(ROOM, ROOM, ROOM);
  const plain = panelTexture(false);
  const graded = panelTexture(true);
  const geo = new THREE.PlaneGeometry(1, 1);
  const owned: THREE.Material[] = [];
  for (const s of SOURCES) {
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color().setRGB(s.rgb[0], s.rgb[1], s.rgb[2]),
      map: s.flag ? null : s.gradient ? graded : plain,
      side: THREE.DoubleSide,
      toneMapped: false,
    });
    owned.push(mat);
    const m = new THREE.Mesh(geo, mat);
    m.position.set(s.at[0], s.at[1], s.at[2]);
    m.scale.set(s.size[0], s.size[1], 1);
    m.lookAt(0, 0, 0);
    scene.add(m);
  }
  const pmrem = new THREE.PMREMGenerator(renderer);
  const target = pmrem.fromScene(scene, 0, 0.1, 100, { size });
  pmrem.dispose();
  geo.dispose();
  plain.dispose();
  graded.dispose();
  for (const m of owned) m.dispose();
  return target;
}

/* ------------------------------------------------------------------ */
/* the backdrop                                                        */
/* ------------------------------------------------------------------ */

/** Value noise for the backdrop's contour lines. */
function valueNoise(seed: number): (x: number, y: number) => number {
  const perm = new Uint8Array(512);
  const val = new Float32Array(256);
  let r = seed >>> 0;
  for (let i = 0; i < 256; i++) perm[i] = i;
  for (let i = 255; i > 0; i--) {
    r = (r * 1664525 + 1013904223) >>> 0;
    const j = r % (i + 1);
    const tmp = perm[i];
    perm[i] = perm[j];
    perm[j] = tmp;
  }
  for (let i = 0; i < 256; i++) {
    perm[i + 256] = perm[i];
    r = (r * 1664525 + 1013904223) >>> 0;
    val[i] = r / 4294967296;
  }
  const fade = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
  return (x, y) => {
    let xi = Math.floor(x);
    let yi = Math.floor(y);
    const u = fade(x - xi);
    const v = fade(y - yi);
    xi &= 255;
    yi &= 255;
    const a = val[perm[xi + perm[yi]]];
    const b = val[perm[xi + 1 + perm[yi]]];
    const c = val[perm[xi + perm[yi + 1]]];
    const d = val[perm[xi + 1 + perm[yi + 1]]];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
}

/**
 * The composed path runs AgX tone mapping over the backdrop too (the plain
 * path leaves an sRGB background alone). This table undoes the curve, so the
 * backdrop shows the colours drawn here: exact for greys, close for the
 * faint tints used.
 */
let agxInverse: Uint8ClampedArray | null = null;
function agxInverseTable(): Uint8ClampedArray {
  if (agxInverse) return agxInverse;
  const poly = (x: number) => {
    const x2 = x * x;
    const x4 = x2 * x2;
    return (
      15.5 * x4 * x2 -
      40.14 * x4 * x +
      31.96 * x4 -
      6.868 * x2 * x +
      0.4298 * x2 +
      0.1191 * x -
      0.00232
    );
  };
  const toLinear = (c: number) => {
    const v = c / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  const toSrgb = (l: number) =>
    l <= 0.0031308 ? l * 12.92 : 1.055 * l ** (1 / 2.4) - 0.055;
  const lut = new Uint8ClampedArray(256);
  for (let i = 0; i < 256; i++) {
    const p = toLinear(i) ** (1 / 2.2);
    let lo = 0;
    let hi = 1;
    for (let it = 0; it < 40; it++) {
      const mid = (lo + hi) / 2;
      if (poly(mid) < p) lo = mid;
      else hi = mid;
    }
    const g = 2 ** (lo * 16.499999 - 12.47393);
    lut[i] = i === 0 ? 0 : Math.round(Math.min(1, toSrgb(g)) * 255);
  }
  agxInverse = lut;
  return lut;
}

const backdrops = new Map<number, THREE.CanvasTexture>();

/**
 * The visible backdrop: a charcoal studio with a warm pool of light behind
 * the firearm and faint topographic contour lines, like a product video.
 * Drawn at the viewport's aspect so the contours are not stretched, and
 * cached per aspect (a few at a time). `composed` is true when the
 * post-processing chain draws it, which tone maps the backdrop too.
 */
export function studioBackdrop(
  width: number,
  height: number,
  composed: boolean
): THREE.CanvasTexture {
  const aspect = Math.max(
    0.35,
    Math.min(3.2, (width || 16) / Math.max(1, height || 9))
  );
  const key = Math.round(aspect * 20) * 2 + (composed ? 1 : 0);
  const hit = backdrops.get(key);
  if (hit) return hit;
  let W = aspect >= 1 ? 1600 : Math.round(1600 * aspect);
  let H = Math.round(W / aspect);
  if (H > 1600) {
    H = 1600;
    W = Math.round(H * aspect);
  }
  const cv = document.createElement("canvas");
  cv.width = W;
  cv.height = H;
  const g = cv.getContext("2d");
  if (g) {
    const cx = W * 0.5;
    const cy = H * (aspect >= 1 ? 0.56 : 0.5);
    const R = Math.max(W, H) * 0.78;
    g.fillStyle = "#0a0a0a";
    g.fillRect(0, 0, W, H);
    g.save();
    g.translate(cx, cy);
    g.scale(1, aspect >= 1 ? 0.78 : 1.15);
    const rg = g.createRadialGradient(0, 0, 0, 0, 0, R);
    rg.addColorStop(0, "#363633");
    rg.addColorStop(0.16, "#2e2e2c");
    rg.addColorStop(0.36, "#20211f");
    rg.addColorStop(0.62, "#141514");
    rg.addColorStop(1, "#0a0b0a");
    g.fillStyle = rg;
    g.fillRect(-R * 2, -R * 2, R * 4, R * 4);
    g.restore();
    // contours on their own layer, then faded towards the edges
    const lc = document.createElement("canvas");
    lc.width = W;
    lc.height = H;
    const lg = lc.getContext("2d");
    if (lg) {
      const n1 = valueNoise(9071);
      const n2 = valueNoise(311);
      const n3 = valueNoise(5501);
      const fbm = (
        nz: (x: number, y: number) => number,
        x: number,
        y: number
      ) =>
        nz(x, y) * 0.62 +
        nz(x * 2.03, y * 2.03) * 0.27 +
        nz(x * 4.1, y * 4.1) * 0.11;
      const step = Math.max(3, Math.round(W / 420));
      const gx = Math.ceil(W / step) + 1;
      const gy = Math.ceil(H / step) + 1;
      const F = new Float32Array(gx * gy);
      const sc = 2.6 / Math.max(W, H);
      for (let j = 0; j < gy; j++)
        for (let i = 0; i < gx; i++) {
          const px = i * step * sc;
          const py = j * step * sc;
          const wx = px + 0.85 * fbm(n2, px + 3.1, py + 7.7);
          const wy = py + 0.85 * fbm(n3, px + 11.3, py + 1.9);
          F[j * gx + i] = fbm(n1, wx * 1.15, wy * 1.15);
        }
      // marching squares: one segment (or two at a saddle) per cell and level
      const lev = 0.032;
      lg.beginPath();
      for (let j = 0; j < gy - 1; j++)
        for (let i = 0; i < gx - 1; i++) {
          const a = F[j * gx + i];
          const b = F[j * gx + i + 1];
          const c = F[(j + 1) * gx + i + 1];
          const d = F[(j + 1) * gx + i];
          const lo = Math.min(a, b, c, d);
          const hi = Math.max(a, b, c, d);
          const k0 = Math.ceil(lo / lev);
          const k1 = Math.floor(hi / lev);
          for (let k = k0; k <= k1; k++) {
            const Lv = k * lev;
            const x0 = i * step;
            const y0 = j * step;
            const pts: number[] = [];
            const edge = (
              p: number,
              q: number,
              ax: number,
              ay: number,
              bx: number,
              by: number
            ) => {
              if (p < Lv !== q < Lv) {
                const t = (Lv - p) / (q - p);
                pts.push(ax + (bx - ax) * t, ay + (by - ay) * t);
              }
            };
            edge(a, b, x0, y0, x0 + step, y0);
            edge(b, c, x0 + step, y0, x0 + step, y0 + step);
            edge(c, d, x0 + step, y0 + step, x0, y0 + step);
            edge(d, a, x0, y0 + step, x0, y0);
            if (pts.length >= 4) {
              lg.moveTo(pts[0], pts[1]);
              lg.lineTo(pts[2], pts[3]);
            }
            if (pts.length >= 8) {
              lg.moveTo(pts[4], pts[5]);
              lg.lineTo(pts[6], pts[7]);
            }
          }
        }
      lg.strokeStyle = "rgba(236,230,214,1)";
      lg.lineWidth = Math.max(1, W / 1500);
      lg.stroke();
      lg.globalCompositeOperation = "destination-in";
      lg.save();
      lg.translate(cx, cy);
      lg.scale(1, aspect >= 1 ? 0.8 : 1.1);
      const mg = lg.createRadialGradient(0, 0, 0, 0, 0, R * 0.95);
      mg.addColorStop(0, "rgba(0,0,0,0.115)");
      mg.addColorStop(0.35, "rgba(0,0,0,0.085)");
      mg.addColorStop(1, "rgba(0,0,0,0.04)");
      lg.fillStyle = mg;
      lg.fillRect(-R * 2, -R * 2, R * 4, R * 4);
      lg.restore();
      g.drawImage(lc, 0, 0);
    }
    // fine grain so the gradient never bands
    const id = g.getImageData(0, 0, W, H);
    const dd = id.data;
    const lut = composed ? agxInverseTable() : null;
    const at = (v: number) => (v < 0 ? 0 : v > 255 ? 255 : Math.round(v));
    let rs = 7;
    for (let s = 0; s < dd.length; s += 4) {
      rs = (rs * 1664525 + 1013904223) >>> 0;
      const nn = (rs / 4294967296 - 0.5) * 2.4;
      let r0 = dd[s] + nn;
      let g0 = dd[s + 1] + nn;
      let b0 = dd[s + 2] + nn;
      if (lut) {
        r0 = lut[at(r0)];
        g0 = lut[at(g0)];
        b0 = lut[at(b0)];
      }
      dd[s] = r0;
      dd[s + 1] = g0;
      dd[s + 2] = b0;
    }
    g.putImageData(id, 0, 0);
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  if (backdrops.size > 5) {
    const first = backdrops.keys().next().value as number;
    backdrops.get(first)?.dispose();
    backdrops.delete(first);
  }
  backdrops.set(key, tex);
  return tex;
}
