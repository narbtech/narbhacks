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
      if (gradient) v *= 0.15 + 0.85 * ((y + 0.5) / n) ** 1.2;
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

const SOURCES: Source[] = [
  // overhead softbox, long along the gun, nudged towards the camera
  { at: [0, 9, 1], size: [13, 6.5], rgb: [3.3, 3.15, 2.95] },
  // upper strip behind the camera: the main streak along barrels and slides
  { at: [0, 5.2, 9.5], size: [22, 1.5], rgb: [11, 10.8, 10.5] },
  // low strip behind the camera, cooler: a second, thinner streak below it
  { at: [0, -1.4, 10], size: [22, 0.7], rgb: [4.2, 4.7, 5.6] },
  // rim strip behind the gun at low elevation: draws the top line of the model
  { at: [0, 2.8, -10], size: [24, 1.7], rgb: [7.5, 8, 8.8] },
  // large graduated fill card behind the camera: keeps flats from going dead
  {
    at: [0, 0.6, 12],
    size: [28, 9],
    rgb: [2.6, 2.6, 2.7],
    gradient: true,
  },
  // end cards for muzzles and butt plates, one warm, one cool
  { at: [12, 2.5, 1.5], size: [6, 7], rgb: [1.6, 1.45, 1.25] },
  { at: [-12, 2.5, 1.5], size: [6, 7], rgb: [1.1, 1.25, 1.45] },
  // faint bounce from the studio floor
  { at: [0, -8, 0], size: [30, 30], rgb: [0.12, 0.12, 0.125] },
  // flags: negative fill low in front and behind, so dark sides keep their edges
  { at: [0, -4.6, 8.5], size: [26, 3], rgb: [0, 0, 0], flag: true },
  { at: [0, -3.2, -8.5], size: [26, 3.4], rgb: [0, 0, 0], flag: true },
];

/** Dim grey of the room around the sources; the flags cut it away. */
const ROOM = 0.05;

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

/**
 * The visible backdrop: a graphite sweep lit from above, brightest just behind
 * and below the model and falling away to the corners. Dithered so the dark
 * gradient does not band after tone mapping.
 */
let backdropTexture: THREE.Texture | null = null;
export function backdrop(): THREE.Texture {
  if (backdropTexture) return backdropTexture;
  const n = 512;
  const c = document.createElement("canvas");
  c.width = n;
  c.height = n;
  const ctx = c.getContext("2d");
  if (ctx) {
    const g = ctx.createRadialGradient(256, 318, 0, 256, 318, 420);
    g.addColorStop(0, "#43464b");
    g.addColorStop(0.3, "#2c2e32");
    g.addColorStop(0.65, "#15161a");
    g.addColorStop(1, "#08090b");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, n, n);
    // a little more light falls on the lower sweep than on the wall above it
    const v = ctx.createLinearGradient(0, 0, 0, n);
    v.addColorStop(0, "rgba(0,0,0,0.25)");
    v.addColorStop(0.55, "rgba(0,0,0,0)");
    v.addColorStop(1, "rgba(0,0,0,0.1)");
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, n, n);
    const img = ctx.getImageData(0, 0, n, n);
    let seed = 7;
    for (let i = 0; i < img.data.length; i += 4) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const d = (seed / 4294967296 - 0.5) * 2.2;
      img.data[i] += d;
      img.data[i + 1] += d;
      img.data[i + 2] += d;
    }
    ctx.putImageData(img, 0, 0);
  }
  backdropTexture = new THREE.CanvasTexture(c);
  backdropTexture.colorSpace = THREE.SRGBColorSpace;
  return backdropTexture;
}
