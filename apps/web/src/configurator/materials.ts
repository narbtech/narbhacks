import * as THREE from "three";
import type { MatKey } from "./geometry/kit";
import type { Finish } from "./types";

/** Every finish a zone can be given. */
export const FINISHES: Record<string, Finish> = {
  black: {
    id: "black",
    label: "Black",
    color: "#27292c",
    metalness: 0.6,
    roughness: 0.46,
  },
  fde: {
    id: "fde",
    label: "Flat Dark Earth",
    color: "#7f6a4b",
    metalness: 0.3,
    roughness: 0.6,
  },
  odg: {
    id: "odg",
    label: "OD Green",
    color: "#4e563c",
    metalness: 0.3,
    roughness: 0.62,
  },
  bronze: {
    id: "bronze",
    label: "Burnt Bronze",
    color: "#7a5a47",
    metalness: 0.6,
    roughness: 0.42,
  },
  tungsten: {
    id: "tungsten",
    label: "Tungsten Grey",
    color: "#63666b",
    metalness: 0.55,
    roughness: 0.48,
  },
  wolf: {
    id: "wolf",
    label: "Wolf Grey",
    color: "#7d848a",
    metalness: 0.1,
    roughness: 0.7,
  },
  nitride: {
    id: "nitride",
    label: "Black Nitride",
    color: "#222427",
    metalness: 0.85,
    roughness: 0.34,
  },
  stainless: {
    id: "stainless",
    label: "Stainless",
    color: "#b6b9bd",
    metalness: 1,
    roughness: 0.34,
  },
  tin: {
    id: "tin",
    label: "TiN Gold",
    color: "#c59a3c",
    metalness: 1,
    roughness: 0.27,
  },
  copper: {
    id: "copper",
    label: "Rose Copper",
    color: "#b9785a",
    metalness: 1,
    roughness: 0.3,
  },
};

/**
 * Matte, non-metal surfaces catch the whole studio (several large softboxes)
 * where a metal only mirrors strips of it, so the same swatch colour would
 * render several times brighter on polymer. Their base colour is scaled down
 * (in linear light) by this much to land on the swatch.
 */
const MATTE_GAIN = 0.34;

interface Spec {
  color: string;
  metalness: number;
  roughness: number;
  emissive?: string;
  emissiveIntensity?: number;
  opacity?: number;
}

const FIXED: Record<string, Spec> = {
  black: { color: "#242629", metalness: 0.55, roughness: 0.48 },
  steel: { color: "#3a3d42", metalness: 0.85, roughness: 0.4 },
  steelBright: { color: "#a3a7ac", metalness: 1, roughness: 0.3 },
  stainless: { color: "#b6b9bd", metalness: 1, roughness: 0.34 },
  nickel: { color: "#cdc8bb", metalness: 1, roughness: 0.2 },
  gold: { color: "#c59a3c", metalness: 1, roughness: 0.27 },
  aluminum: { color: "#8b8f94", metalness: 0.75, roughness: 0.5 },
  polymer: { color: "#161718", metalness: 0, roughness: 0.68 },
  rubber: { color: "#0e0e0f", metalness: 0, roughness: 0.9 },
  brass: { color: "#bd9645", metalness: 1, roughness: 0.3 },
  copper: { color: "#b46a3c", metalness: 1, roughness: 0.36 },
  glass: { color: "#8fc4d2", metalness: 0.9, roughness: 0.04, opacity: 0.3 },
  lensDark: { color: "#06080b", metalness: 0.95, roughness: 0.06 },
  redAnodized: { color: "#b3261c", metalness: 0.7, roughness: 0.36 },
  red: {
    color: "#ff3b2a",
    metalness: 0,
    roughness: 0.4,
    emissive: "#ff2a1a",
    emissiveIntensity: 2.2,
  },
  green: {
    color: "#4dff7a",
    metalness: 0,
    roughness: 0.4,
    emissive: "#2dff5a",
    emissiveIntensity: 2,
  },
  amber: {
    color: "#ffb347",
    metalness: 0,
    roughness: 0.4,
    emissive: "#ff9a1f",
    emissiveIntensity: 1.8,
  },
  white: {
    color: "#f3f1ea",
    metalness: 0,
    roughness: 0.5,
    emissive: "#ffffff",
    emissiveIntensity: 0.25,
  },
  tritium: {
    color: "#b9f7b0",
    metalness: 0,
    roughness: 0.4,
    emissive: "#7dff6a",
    emissiveIntensity: 0.9,
  },
};

/** Zones that follow the user's finish choice, with the finish used if none is set. */
const ZONE_FALLBACK: Partial<Record<MatKey, string>> = {
  receiver: "black",
  handguard: "black",
  furniture: "black",
  slide: "nitride",
  frame: "black",
  barrel: "nitride",
};

/** Polymer furniture should not look anodised even in a metal-sounding colour. */
const POLYMER_ZONES = new Set<MatKey>(["furniture", "frame"]);

function make(spec: Spec): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({
    color: spec.color,
    metalness: spec.metalness,
    roughness: spec.roughness,
  });
  if (spec.emissive) {
    m.emissive = new THREE.Color(spec.emissive);
    m.emissiveIntensity = spec.emissiveIntensity ?? 1;
    m.toneMapped = false;
  }
  if (spec.opacity !== undefined) {
    m.transparent = true;
    m.opacity = spec.opacity;
    m.depthWrite = false;
    m.side = THREE.DoubleSide;
  }
  return m;
}

const cache = new Map<string, THREE.MeshStandardMaterial>();

/** Base material for a key under the given finish choices. Instances are shared. */
export function materialFor(
  key: MatKey,
  finishes: Record<string, string>
): THREE.MeshStandardMaterial {
  const zoneDefault = ZONE_FALLBACK[key];
  let id: string;
  let spec: Spec;
  if (zoneDefault) {
    const finish = FINISHES[finishes[key]] ?? FINISHES[zoneDefault];
    id = `${key}:${finish.id}`;
    spec = POLYMER_ZONES.has(key)
      ? {
          color: `#${new THREE.Color(finish.color).multiplyScalar(MATTE_GAIN).getHexString()}`,
          metalness: Math.min(finish.metalness, 0.08),
          roughness: 0.66,
        }
      : finish;
  } else {
    id = key;
    spec = FIXED[key] ?? FIXED.black;
  }
  let m = cache.get(id);
  if (!m) {
    m = make(spec);
    m.name = id;
    cache.set(id, m);
  }
  return m;
}

export type Emphasis = "none" | "hover" | "selected";

const emphasised = new Map<string, THREE.MeshStandardMaterial>();

/** Variant of a base material with the highlight glow baked in. */
export function emphasise(
  base: THREE.MeshStandardMaterial,
  how: Emphasis
): THREE.MeshStandardMaterial {
  if (how === "none") return base;
  const id = `${base.name}|${how}`;
  let m = emphasised.get(id);
  if (!m) {
    m = base.clone();
    m.name = id;
    const glow = new THREE.Color("#ff8a2a");
    // keep already-emissive parts (dots, fibre optics) reading as their own colour
    if (base.emissiveIntensity > 0 && base.emissive.getHex() !== 0) {
      m.emissiveIntensity = base.emissiveIntensity * 1.2;
    } else {
      m.emissive = glow;
      m.emissiveIntensity = how === "selected" ? 0.42 : 0.16;
    }
    emphasised.set(id, m);
  }
  return m;
}

/** What everything else turns into while one part is isolated. */
export const ghostMaterial = new THREE.MeshBasicMaterial({
  color: "#aab2bd",
  transparent: true,
  opacity: 0.055,
  depthWrite: false,
});
