/**
 * The studio look, applied part by part every frame:
 *
 *  - While the halves split in the explode, the lower half fades to a grey
 *    ghost so the eye follows the upper; each part comes back as it starts
 *    its own move (see `dimAmount` in staging.ts).
 *  - The x-ray view turns the shells (a stock, a polymer frame) to glass so
 *    the parts inside show. The glass keeps its lighting and is more opaque
 *    at grazing angles, so the outline still reads.
 *
 * Both swap a mesh's material for a variant of the one React gave it, and
 * back. The variants are cached per base material and dropped when the
 * quality tier changes (the base materials change with it).
 */
import * as THREE from "three";
import { ghostMaterial } from "../materials";
import { useStore } from "../state/store";
import type { PartInstance } from "../types";
import { dimAmount, isShell } from "./staging";

type Lit = THREE.MeshStandardMaterial;

/** Variant -> the material it was made from. */
const baseOf = new WeakMap<THREE.Material, THREE.Material>();
/** Faded copies, one per base material and part (each part fades on its own). */
const dimmed = new Map<string, { m: Lit; colour: THREE.Color }>();
/** Glass copies, one per base material. */
const glassy = new Map<string, Lit>();
/** Geometry -> material key, per part. */
const keysOf = new WeakMap<PartInstance, Map<THREE.BufferGeometry, string>>();
let madeFor: string | null = null;

/** The grey the lower half fades towards. */
const GHOST = new THREE.Color().setRGB(0.42, 0.45, 0.49);

function reset(): void {
  for (const v of dimmed.values()) v.m.dispose();
  for (const m of glassy.values()) m.dispose();
  dimmed.clear();
  glassy.clear();
}

function dimMaterial(base: Lit, key: string, d: number): Lit {
  const k = `${base.uuid}|${key}`;
  let v = dimmed.get(k);
  if (!v) {
    const m = base.clone();
    m.transparent = true;
    m.depthWrite = true;
    baseOf.set(m, base);
    v = { m, colour: base.color.clone() };
    dimmed.set(k, v);
  }
  v.m.opacity = 1 - 0.7 * d;
  v.m.color.copy(v.colour).lerp(GHOST, 0.45 * d);
  return v.m;
}

function xrayMaterial(base: Lit): Lit {
  let m = glassy.get(base.uuid);
  if (!m) {
    m = base.clone();
    m.transparent = true;
    m.depthWrite = false;
    m.side = THREE.DoubleSide;
    baseOf.set(m, base);
    m.onBeforeCompile = (sh) => {
      sh.fragmentShader = sh.fragmentShader.replace(
        "#include <opaque_fragment>",
        "#include <opaque_fragment>\n{ float gsxF = 1.0 - abs(dot(normalize(normal), normalize(vViewPosition))); gsxF = gsxF * gsxF;" +
          " gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.58, 0.63, 0.7), 0.3);" +
          " gl_FragColor.a = clamp(0.06 + 0.62 * gsxF, 0.0, 0.8); }"
      );
    };
    m.customProgramCacheKey = () => "gsx-xray";
    glassy.set(base.uuid, m);
  }
  return m;
}

/**
 * Give each mesh of a part the material its state calls for: dimmed,
 * x-ray glass or its own. Called every frame by the part's renderer, after
 * the part has been placed.
 */
export function applyLook(group: THREE.Object3D, part: PartInstance): void {
  try {
    const st = useStore.getState();
    if (st.quality !== madeFor) {
      reset();
      madeFor = st.quality;
    }
    const xray = st.xray && isShell(part);
    const d =
      st.xray || st.selected === part.key || st.hovered === part.key
        ? 0
        : dimAmount(part, st.explode);
    let keys = keysOf.get(part);
    if (!keys) {
      keys = new Map();
      for (const g of part.geo ?? []) keys.set(g.geo, g.mat);
      keysOf.set(part, keys);
    }
    for (const c of group.children) {
      const mesh = c as THREE.Mesh;
      if (!mesh.isMesh) continue;
      const key = keys.get(mesh.geometry);
      if (key === undefined) continue;
      const cur = mesh.material as THREE.Material | undefined;
      if (!cur) continue;
      const base = baseOf.get(cur) ?? cur;
      // the isolate ghost and see-through materials are left alone
      if (base === ghostMaterial || base.transparent) {
        if (cur !== base) mesh.material = base;
        continue;
      }
      const want = xray
        ? xrayMaterial(base as Lit)
        : d > 0.004
          ? dimMaterial(base as Lit, part.key, d)
          : base;
      if (cur !== want) mesh.material = want;
      const casts = !xray && key !== "glass";
      if (mesh.castShadow !== casts) mesh.castShadow = casts;
    }
  } catch {
    // the look is a nicety: a part it cannot read keeps its own materials
  }
}
