import * as THREE from "three";
import type { MatKey } from "./geometry/kit";
import {
  type SurfaceMap,
  setSurfaceAnisotropy,
  surfaceMap,
} from "./scene/textures";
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
  // classic metal finishes
  blued: {
    id: "blued",
    label: "Blued",
    color: "#181b21",
    metalness: 0.9,
    roughness: 0.26,
    surface: "steel",
  },
  matteblue: {
    id: "matteblue",
    label: "Matte Blued",
    color: "#23262c",
    metalness: 0.8,
    roughness: 0.45,
    surface: "steel",
  },
  parkerized: {
    id: "parkerized",
    label: "Parkerized",
    color: "#4a4d4b",
    metalness: 0.6,
    roughness: 0.62,
    surface: "steel",
  },
  nickel: {
    id: "nickel",
    label: "Nickel",
    color: "#cdc8bb",
    metalness: 1,
    roughness: 0.2,
    surface: "steel",
  },
  marine: {
    id: "marine",
    label: "Marinecote",
    color: "#a9adb2",
    metalness: 0.9,
    roughness: 0.4,
    surface: "steel",
  },
  camo: {
    id: "camo",
    label: "Woodland Camo",
    color: "#6f6a4c",
    metalness: 0,
    roughness: 0.6,
    surface: "anodized",
  },
  // wood and grip materials (matte zones)
  walnut: {
    id: "walnut",
    label: "Walnut",
    color: "#5e3d27",
    metalness: 0,
    roughness: 0.5,
    surface: "wood",
  },
  darkwalnut: {
    id: "darkwalnut",
    label: "Dark Walnut",
    color: "#3e2717",
    metalness: 0,
    roughness: 0.48,
    surface: "wood",
  },
  birch: {
    id: "birch",
    label: "Stained Birch",
    color: "#8c623d",
    metalness: 0,
    roughness: 0.52,
    surface: "wood",
  },
  laminate: {
    id: "laminate",
    label: "Brown Laminate",
    color: "#7a5132",
    metalness: 0,
    roughness: 0.42,
    surface: "wood",
  },
  greylam: {
    id: "greylam",
    label: "Grey Laminate",
    color: "#6c6a66",
    metalness: 0,
    roughness: 0.42,
    surface: "wood",
  },
  rosewood: {
    id: "rosewood",
    label: "Rosewood",
    color: "#5a2a20",
    metalness: 0,
    roughness: 0.4,
    surface: "wood",
  },
  g10: {
    id: "g10",
    label: "Black G10",
    color: "#2a2b2e",
    metalness: 0,
    roughness: 0.6,
    surface: "polymer",
  },
  rubber: {
    id: "rubber",
    label: "Black Rubber",
    color: "#1c1c1e",
    metalness: 0,
    roughness: 0.9,
    surface: "rubber",
  },
  ivory: {
    id: "ivory",
    label: "Ivory Polymer",
    color: "#d9cfb8",
    metalness: 0,
    roughness: 0.45,
    surface: "polymer",
  },
};

/* ------------------------------------------------------------------ */
/* looks                                                               */
/* ------------------------------------------------------------------ */

/**
 * Everything the renderer needs to imitate one real surface. Values are
 * physical where they can be: metal colours are reflectance (F0), dielectric
 * colours are albedo, and roughness is the base before the handling map.
 */
interface Look {
  color: string;
  metalness: number;
  roughness: number;
  /** Micro-surface normal map and its strength. */
  normal?: SurfaceMap;
  normalScale?: number;
  /** Colour multiplier map (wood figure, phosphate tone, patterns). */
  albedo?: SurfaceMap;
  /** Roughness variation; "smudge" (handling and oil) unless set to null. */
  rough?: SurfaceMap | null;
  clearcoat?: number;
  clearcoatRoughness?: number;
  /** Brushed or turned metal: the highlight stretches along the rotation. */
  anisotropy?: number;
  anisotropyRotation?: number;
  sheen?: number;
  sheenRoughness?: number;
  sheenColor?: string;
  /** Thin-film colour: bluing oxide, lens coatings. */
  iridescence?: number;
  iridescenceIOR?: number;
  iridescenceThickness?: number;
  /**
   * Linear specular tint that stands in for the thin film on tiers that drop
   * it: a coated lens still reads as coated, at no cost.
   */
  filmTint?: [number, number, number];
  specularIntensity?: number;
  emissive?: string;
  emissiveIntensity?: number;
  /** Coated optical glass: reflections add, the scene behind is dimmed by this much. */
  glass?: number;
  /** Alpha-blended solid (smoked polymer), opacity. */
  translucent?: number;
}

/** Grooves along U (the gun's length) stretch the highlight across it, so rotate a quarter turn. */
const ALONG = Math.PI / 2;
/** Lathe marks run around the axis and stretch the highlight along it. */
const AROUND = 0;

/**
 * Swatch colours are what a customer expects to see; the studio is a dark set,
 * so dielectric albedo is lifted slightly to land on the swatch rather than
 * read darker than the chip.
 */
const DIELECTRIC_GAIN = 1;

function scaled(hex: string, k: number): string {
  return `#${new THREE.Color(hex).multiplyScalar(k).getHexString()}`;
}

const grey = new THREE.Color();
function oiled(hex: string): string {
  const c = new THREE.Color(hex);
  const l = c.r * 0.2126 + c.g * 0.7152 + c.b * 0.0722;
  grey.setRGB(l, l, l);
  return `#${c
    .lerp(grey, 0.22)
    .multiplyScalar(0.92 * DIELECTRIC_GAIN)
    .getHexString()}`;
}

const L = {
  /** Type III hard anodising: satin, with the bead-blast grain under the dye. */
  anodized: (color: string): Look => ({
    color,
    metalness: 0.42,
    roughness: 0.44,
    normal: "grain",
    normalScale: 0.28,
    specularIntensity: 0.95,
  }),
  /** Ceramic-polymer coating: a dielectric with soft orange peel. */
  ceramic: (color: string): Look => ({
    color: scaled(color, DIELECTRIC_GAIN),
    metalness: 0,
    roughness: 0.5,
    normal: "peel",
    normalScale: 0.2,
    specularIntensity: 0.85,
  }),
  /** Salt-bath nitride: near-black satin steel with a low, oily sheen. */
  nitride: (color = "#3a3c40"): Look => ({
    color,
    metalness: 0.85,
    roughness: 0.38,
    normal: "grain",
    normalScale: 0.2,
    clearcoat: 0.22,
    clearcoatRoughness: 0.24,
  }),
  /** Zinc or manganese phosphate: dead matte, porous crystals. */
  phosphate: (color: string): Look => ({
    color,
    metalness: 0.3,
    roughness: 0.82,
    normal: "phosphate",
    normalScale: 0.35,
    albedo: "phosphateTone",
  }),
  /** Hot salt bluing on polished steel: deep blue-black under an oil film. */
  blued: (): Look => ({
    // Thin-film iridescence was tried for the oxide and read as an oil
    // slick; the depth comes from a blue-black base under a clear oil coat.
    color: "#282b31",
    metalness: 1,
    roughness: 0.16,
    normal: "brushed",
    normalScale: 0.025,
    anisotropy: 0.2,
    anisotropyRotation: ALONG,
    clearcoat: 0.55,
    clearcoatRoughness: 0.05,
  }),
  /** Bluing over bead blast: no polish, no gloss. */
  matteBlued: (): Look => ({
    color: "#2f3135",
    metalness: 0.9,
    roughness: 0.42,
    normal: "grain",
    normalScale: 0.28,
  }),
  /** Brushed or turned stainless. */
  stainless: (turned: boolean): Look => ({
    // reflectance ~0.3: a big overhead softbox at full strength still lands
    // below the shoulder of the tone curve, so the flats keep a gradient
    color: "#999c9f",
    metalness: 1,
    roughness: 0.4,
    normal: turned ? "turned" : "brushed",
    normalScale: 0.1,
    anisotropy: turned ? 0.55 : 0.7,
    anisotropyRotation: turned ? AROUND : ALONG,
  }),
  /** Bright plated nickel, warm and close to a mirror. */
  nickel: (): Look => ({
    color: "#b3aea1",
    metalness: 1,
    roughness: 0.16,
    normal: "brushed",
    normalScale: 0.015,
  }),
  /** Satin nickel / Marinecote. */
  satinNickel: (): Look => ({
    color: "#b5b8bb",
    metalness: 1,
    roughness: 0.38,
    normal: "grain",
    normalScale: 0.26,
  }),
  /** PVD coatings: titanium nitride, copper. */
  pvd: (color: string): Look => ({
    color,
    metalness: 1,
    roughness: 0.2,
    normal: "brushed",
    normalScale: 0.03,
    anisotropy: 0.25,
    anisotropyRotation: ALONG,
  }),
  camo: (): Look => ({
    color: "#ffffff",
    metalness: 0,
    roughness: 0.55,
    albedo: "camo",
    normal: "peel",
    normalScale: 0.3,
    specularIntensity: 0.85,
  }),
  /**
   * Oil-finished wood: figure, open pores, a thin satin coat. The finish is
   * smooth to the touch, so the pores barely show in the normal map (a strong
   * one made every wooden part look brushed).
   */
  wood: (color: string, figure: SurfaceMap, coat: number): Look => ({
    // oil darkens and browns timber: pull the swatch a little towards its own grey
    color: oiled(color),
    metalness: 0,
    roughness: 0.5,
    albedo: figure,
    normal: "woodNormal",
    normalScale: 0.05,
    rough: "woodRough",
    clearcoat: coat,
    clearcoatRoughness: 0.22,
  }),
  /** Moulded glass-filled nylon: satin with a soft grazing sheen. */
  polymer: (color: string): Look => ({
    color: scaled(color, DIELECTRIC_GAIN),
    metalness: 0,
    roughness: 0.6,
    normal: "stipple",
    normalScale: 0.34,
    specularIntensity: 0.7,
    sheen: 0.22,
    sheenRoughness: 0.6,
    sheenColor: "#62656a",
  }),
  rubber: (color: string): Look => ({
    color: scaled(color, DIELECTRIC_GAIN),
    metalness: 0,
    roughness: 0.84,
    normal: "pebble",
    normalScale: 0.55,
    specularIntensity: 0.6,
    sheen: 0.4,
    sheenRoughness: 0.8,
    sheenColor: "#4a4a4c",
  }),
  g10: (color: string): Look => ({
    color: scaled(color, DIELECTRIC_GAIN),
    metalness: 0,
    roughness: 0.5,
    normal: "g10",
    normalScale: 0.55,
  }),
  /** Polished ivory-coloured polymer. */
  ivory: (color: string): Look => ({
    color: scaled(color, 0.85),
    metalness: 0,
    roughness: 0.3,
    normal: "peel",
    normalScale: 0.08,
    clearcoat: 0.3,
    clearcoatRoughness: 0.15,
  }),
};

/** Fixed materials, by key. */
const FIXED: Record<string, Look> = {
  black: L.anodized("#2f3034"),
  // small steel parts: manganese phosphate
  steel: L.phosphate("#3e4140"),
  steelBright: {
    color: "#a3a7ac",
    metalness: 1,
    roughness: 0.24,
    normal: "brushed",
    normalScale: 0.05,
    anisotropy: 0.35,
    anisotropyRotation: ALONG,
  },
  // knurled steel: a hammer's thumb piece
  steelCheck: {
    ...L.phosphate("#484a4a"),
    normal: "knurl",
    normalScale: 1,
    roughness: 0.7,
  },
  stainless: L.stainless(false),
  nickel: L.nickel(),
  gold: L.pvd("#dcae55"),
  aluminum: {
    color: "#c2c5c8",
    metalness: 1,
    roughness: 0.42,
    normal: "grain",
    normalScale: 0.3,
  },
  wood: L.wood("#5e3d27", "walnut", 0.28),
  blued: L.blued(),
  parkerized: L.phosphate("#424542"),
  // phenolic resin: hard and glossy
  bakelite: {
    color: "#4a1a0d",
    metalness: 0,
    roughness: 0.32,
    normal: "peel",
    normalScale: 0.1,
    clearcoat: 0.35,
    clearcoatRoughness: 0.18,
  },
  shellRed: {
    color: "#7c1612",
    metalness: 0,
    roughness: 0.42,
    normal: "peel",
    normalScale: 0.12,
  },
  polymer: L.polymer("#2c2d30"),
  rubber: L.rubber("#252527"),
  // cartridge brass: drawn, warm, a little handled
  brass: {
    color: "#e3bd6e",
    metalness: 1,
    roughness: 0.22,
    normal: "turned",
    normalScale: 0.02,
    anisotropy: 0.2,
    anisotropyRotation: AROUND,
  },
  copper: {
    color: "#d4895f",
    metalness: 1,
    roughness: 0.26,
  },
  glass: {
    color: "#000000",
    metalness: 0,
    roughness: 0.03,
    rough: null,
    specularIntensity: 1,
    iridescence: 1,
    iridescenceIOR: 1.38,
    iridescenceThickness: 420,
    filmTint: [0.7, 1.45, 0.8],
    glass: 0.22,
  },
  lensDark: {
    color: "#050607",
    metalness: 0,
    roughness: 0.04,
    rough: null,
    iridescence: 0.7,
    iridescenceIOR: 1.38,
    iridescenceThickness: 380,
    filmTint: [0.8, 1.3, 0.9],
  },
  redAnodized: L.anodized("#a3231a"),
  red: {
    color: "#ff2010",
    metalness: 0,
    roughness: 0.4,
    rough: null,
    emissive: "#ff1408",
    emissiveIntensity: 3.2,
  },
  green: {
    color: "#4dff7a",
    metalness: 0,
    roughness: 0.4,
    rough: null,
    emissive: "#2dff5a",
    emissiveIntensity: 1.8,
  },
  amber: {
    color: "#ffb347",
    metalness: 0,
    roughness: 0.4,
    rough: null,
    emissive: "#ff9a1f",
    emissiveIntensity: 2.2,
  },
  // an LED face or light lens with the light off: a faint white
  white: {
    color: "#f3f1ea",
    metalness: 0,
    roughness: 0.3,
    rough: null,
    emissive: "#ffffff",
    emissiveIntensity: 0.25,
  },
  tritium: {
    color: "#b9f7b0",
    metalness: 0,
    roughness: 0.4,
    rough: null,
    emissive: "#7dff6a",
    emissiveIntensity: 1.6,
  },
  leather: {
    color: "#5b3922",
    metalness: 0,
    roughness: 0.6,
    normal: "leather",
    normalScale: 0.65,
    sheen: 0.5,
    sheenRoughness: 0.6,
    sheenColor: "#8a6a50",
    clearcoat: 0.08,
    clearcoatRoughness: 0.5,
  },
  smokePolymer: {
    color: "#2a2826",
    metalness: 0,
    roughness: 0.22,
    normal: "peel",
    normalScale: 0.06,
    translucent: 0.72,
  },
};

/** Zones that follow the user's finish choice, with the finish used if none is set. */
const ZONE_FALLBACK: Partial<Record<MatKey, string>> = {
  receiver: "black",
  handguard: "black",
  furniture: "black",
  furnitureCheck: "black",
  receiverEngr: "black",
  slide: "nitride",
  frame: "black",
  frameTex: "black",
  barrel: "nitride",
  metal: "blued",
  grips: "walnut",
};

/**
 * Zones that wear another zone's finish with a texture of their own: cut
 * chequering on wooden or polymer furniture, scroll engraving on a receiver,
 * the moulded grip texture of a polymer frame.
 */
const FINISH_OF: Partial<Record<MatKey, MatKey>> = {
  furnitureCheck: "furniture",
  receiverEngr: "receiver",
  frameTex: "frame",
};

/** Polymer furniture should not look anodised even in a metal-sounding colour. */
const POLYMER_ZONES = new Set<MatKey>(["furniture", "frame", "grips"]);
/** Aluminium parts: black means hard anodising. */
const ALLOY_ZONES = new Set<MatKey>(["receiver", "handguard"]);

const CERAMIC = new Set(["fde", "odg", "bronze", "tungsten", "wolf"]);

/** The look of one finish on one zone. */
function zoneLook(zone: MatKey, finish: Finish): Look {
  if (zone === "furnitureCheck") {
    const b = zoneLook("furniture", finish);
    return {
      ...b,
      normal: "check",
      normalScale: 0.95,
      roughness: Math.min(0.86, (b.roughness ?? 0.5) + 0.14),
      clearcoat: 0,
      rough: undefined,
    };
  }
  if (zone === "receiverEngr") {
    const b = zoneLook("receiver", finish);
    return {
      ...b,
      normal: "scroll",
      normalScale: 0.85,
      albedo: b.albedo || "scrollTone",
    };
  }
  const id = finish.id;
  if (id === "walnut" || id === "darkwalnut" || id === "rosewood")
    return L.wood(finish.color, "walnut", 0.28);
  if (id === "birch") return L.wood(finish.color, "birch", 0.28);
  if (id === "laminate" || id === "greylam")
    return L.wood(finish.color, "laminate", 0.32);
  if (id === "g10") return L.g10(finish.color);
  if (id === "rubber") return L.rubber(finish.color);
  if (id === "ivory") return L.ivory(finish.color);
  if (id === "camo") return L.camo();
  if (zone === "frameTex")
    return {
      ...L.polymer(finish.color),
      normal: "pebble",
      normalScale: 0.8,
      roughness: 0.74,
      sheen: 0.12,
    };
  if (POLYMER_ZONES.has(zone)) return L.polymer(finish.color);
  if (CERAMIC.has(id)) return L.ceramic(finish.color);
  switch (id) {
    case "black":
      // anodised on the alloy parts; a black ceramic coat on steel
      return ALLOY_ZONES.has(zone)
        ? L.anodized("#2f3034")
        : { ...L.ceramic("#2e2f32"), roughness: 0.5 };
    case "nitride":
      return L.nitride();
    case "stainless":
      return L.stainless(zone === "barrel");
    case "tin":
      return L.pvd("#dcae55");
    case "copper":
      return L.pvd("#d18b66");
    case "blued":
      return L.blued();
    case "matteblue":
      return L.matteBlued();
    case "parkerized":
      return L.phosphate("#424542");
    case "nickel":
      return L.nickel();
    case "marine":
      return L.satinNickel();
    default:
      return L.ceramic(finish.color);
  }
}

/* ------------------------------------------------------------------ */
/* building materials                                                  */
/* ------------------------------------------------------------------ */

/** Mean of the smudge map; base roughness is divided by it so the look's value is the average. */
const SMUDGE_MEAN = 0.86;

/**
 * Optional, costly shading lobes. Each one adds work to every pixel of every
 * part that uses it, so the lighter tiers zero them on the shared instances
 * (and restore them when the tier is raised).
 */
interface Lobes {
  clearcoat: number;
  sheen: number;
  iridescence: number;
  anisotropy: number;
}

/** Quality tier, as in the store. */
export type Detail = "high" | "balanced" | "lite";

/**
 * What each tier keeps. `balanced` (phones and tablets) keeps the clear coat,
 * which carries the oil film on blued steel and the finish on wood, and drops
 * the subtle ones: the grazing sheen on polymer and rubber, thin-film colour
 * on lenses, and the stretched highlight of brushed metal.
 */
const KEEP: Record<Detail, Record<keyof Lobes, boolean>> = {
  high: { clearcoat: true, sheen: true, iridescence: true, anisotropy: true },
  balanced: {
    clearcoat: true,
    sheen: false,
    iridescence: false,
    anisotropy: false,
  },
  lite: {
    clearcoat: false,
    sheen: false,
    iridescence: false,
    anisotropy: false,
  },
};
/** Anisotropic filtering of the surface maps per tier. */
const ANISOTROPY: Record<Detail, number> = { high: 8, balanced: 4, lite: 1 };

let detail: Detail = "high";

function applyLobes(m: THREE.MeshPhysicalMaterial) {
  const full = m.userData.lobes as Lobes | undefined;
  if (!full) return;
  const keep = KEEP[detail];
  m.clearcoat = keep.clearcoat ? full.clearcoat : 0;
  m.sheen = keep.sheen ? full.sheen : 0;
  m.iridescence = keep.iridescence ? full.iridescence : 0;
  m.anisotropy = keep.anisotropy ? full.anisotropy : 0;
  const tint = m.userData.filmTint as [number, number, number] | undefined;
  if (tint) {
    if (keep.iridescence) m.specularColor.setRGB(1, 1, 1);
    else m.specularColor.setRGB(tint[0], tint[1], tint[2]);
  }
}

function make(look: Look): THREE.MeshPhysicalMaterial {
  const m = new THREE.MeshPhysicalMaterial();
  m.color.set(look.color);
  m.metalness = look.metalness;
  m.specularIntensity = look.specularIntensity ?? 1;

  const roughName = look.rough === undefined ? "smudge" : look.rough;
  const roughMap = roughName && !look.emissive ? surfaceMap(roughName) : null;
  m.roughness = roughMap
    ? Math.min(1, look.roughness / (roughName === "smudge" ? SMUDGE_MEAN : 0.8))
    : look.roughness;
  m.roughnessMap = roughMap;

  if (look.normal && !look.emissive) {
    const n = surfaceMap(look.normal);
    if (n) {
      m.normalMap = n;
      m.normalScale.setScalar(look.normalScale ?? 0.3);
    }
  }
  if (look.albedo) m.map = surfaceMap(look.albedo);

  if (look.clearcoat) m.clearcoatRoughness = look.clearcoatRoughness ?? 0.1;
  if (look.anisotropy) m.anisotropyRotation = look.anisotropyRotation ?? 0;
  if (look.sheen) {
    m.sheenRoughness = look.sheenRoughness ?? 0.5;
    m.sheenColor.set(look.sheenColor ?? "#ffffff");
  }
  if (look.iridescence) {
    m.iridescenceIOR = look.iridescenceIOR ?? 1.5;
    const t = look.iridescenceThickness ?? 400;
    m.iridescenceThicknessMinimum = t;
    m.iridescenceThicknessMaximum = t;
  }
  if (look.filmTint) m.userData.filmTint = look.filmTint;
  m.userData.lobes = {
    clearcoat: look.clearcoat ?? 0,
    sheen: look.sheen ?? 0,
    iridescence: look.iridescence ?? 0,
    anisotropy: look.anisotropy ?? 0,
  } satisfies Lobes;
  applyLobes(m);

  if (look.emissive) {
    m.emissive.set(look.emissive);
    m.emissiveIntensity = look.emissiveIntensity ?? 1;
  }
  if (look.glass !== undefined) {
    // Reflections add to what is behind the lens; the scene behind is only
    // dimmed by the coating's absorption. Plain alpha blending would scale the
    // reflections down with it and the lens would vanish.
    m.transparent = true;
    m.opacity = look.glass;
    m.blending = THREE.CustomBlending;
    m.blendEquation = THREE.AddEquation;
    m.blendSrc = THREE.OneFactor;
    m.blendDst = THREE.OneMinusSrcAlphaFactor;
    m.depthWrite = false;
    m.side = THREE.DoubleSide;
  } else if (look.translucent !== undefined) {
    m.transparent = true;
    m.opacity = look.translucent;
    m.depthWrite = false;
    m.side = THREE.DoubleSide;
  }
  return m;
}

const cache = new Map<string, THREE.MeshPhysicalMaterial>();

/** Base material for a key under the given finish choices. Instances are shared. */
export function materialFor(
  key: MatKey,
  finishes: Record<string, string>
): THREE.MeshStandardMaterial {
  const zoneDefault = ZONE_FALLBACK[key];
  let id: string;
  let look: Look;
  if (zoneDefault) {
    const finish =
      FINISHES[finishes[FINISH_OF[key] ?? key]] ?? FINISHES[zoneDefault];
    id = `${key}:${finish.id}`;
    look = zoneLook(key, finish);
  } else {
    id = key;
    look = FIXED[key] ?? FIXED.black;
  }
  let m = cache.get(id);
  if (!m) {
    m = make(look);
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
    const glow = new THREE.Color("#2e9bff");
    // keep already-emissive parts (dots, fibre optics) reading as their own colour
    if (base.emissiveIntensity > 0 && base.emissive.getHex() !== 0) {
      m.emissiveIntensity = base.emissiveIntensity * 1.2;
    } else {
      m.emissive = glow;
      m.emissiveIntensity = how === "selected" ? 0.05 : 0.02;
    }
    emphasised.set(id, m);
  }
  return m;
}

/**
 * Set the costly lobes (clearcoat, sheen, thin film, anisotropy) and the
 * maps' filtering for a quality tier. The base colour, roughness, maps and
 * environment reflections always stay, so the look keeps its character.
 * Cheap to call repeatedly: it only does work when the tier changes.
 */
export function setMaterialDetail(tier: Detail): void {
  if (detail === tier) return;
  detail = tier;
  setSurfaceAnisotropy(ANISOTROPY[tier]);
  for (const m of cache.values()) applyLobes(m);
  for (const m of emphasised.values())
    if (m instanceof THREE.MeshPhysicalMaterial) applyLobes(m);
}

/** What everything else turns into while one part is isolated. */
export const ghostMaterial = new THREE.MeshBasicMaterial({
  color: "#aab2bd",
  transparent: true,
  opacity: 0.055,
  depthWrite: false,
});
