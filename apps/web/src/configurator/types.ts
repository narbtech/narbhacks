import type { MatKey, PartGeo, Vec3 } from "./geometry/kit";

export type PlatformId = "ar15" | "pistol";

/** Something a shop sells: a barrel, an optic, a stock. */
export interface Product {
  id: string;
  brand: string;
  name: string;
  /**
   * Approximate US street price in dollars. These are placeholders so the
   * build sheet has something to add up — wire them to real inventory.
   */
  price: number;
  blurb: string;
  specs?: [label: string, value: string][];
  /** Behaviour flags read by the platform rules: "magnified", "nfa", "flip"… */
  tags?: string[];
  /** Parameters the geometry builders read. */
  p?: Record<string, number | string | boolean>;
}

/** A place on the firearm where exactly one product (or nothing) goes. */
export interface SlotDef {
  id: string;
  label: string;
  section: string;
  options: Product[];
  /** Product fitted on a fresh build; null leaves the slot empty. */
  defaultId: string | null;
  /** Whether the slot may be left empty. */
  optional: boolean;
  /** One line on what this slot is, shown above its options. */
  hint?: string;
}

export interface Finish {
  id: string;
  label: string;
  color: string;
  metalness: number;
  roughness: number;
}

/** A group of surfaces that are recoloured together. */
export interface FinishZone {
  id: MatKey;
  label: string;
  options: string[];
  defaultId: string;
}

export interface Build {
  platform: PlatformId;
  /** slot id -> product id (null = left empty) */
  picks: Record<string, string | null>;
  /** finish zone id -> finish id */
  finishes: Record<string, string>;
  /** slot id -> rail position offset in Picatinny slots from the default spot */
  offsets: Record<string, number>;
}

/** Things a mounted accessory can project when "lights on" is toggled. */
export interface Emitter {
  kind: "laser" | "light";
  color: string;
  /** Emission point in the part's local frame (mm). Beams travel along +X. */
  at: Vec3;
}

/** One physical part placed in the scene. */
export interface PartInstance {
  key: string;
  name: string;
  /** Heading it is filed under in the parts list. */
  group: string;
  /** What the part does, in plain language. */
  blurb: string;
  /** Slot this part came from, when it is configurable. */
  slot?: string;
  product?: Product;
  geo: PartGeo;
  /** Assembled position (mm). */
  at: Vec3;
  /** Rotation about the bore axis in degrees, applied before `at`. */
  roll?: number;
  /** Displacement at 100 % exploded view (mm). */
  explode: Vec3;
  /** Allowed range for the slot's rail offset, when it can be moved. */
  travel?: { min: number; max: number };
  emitters?: Emitter[];
}

export interface BuildNote {
  level: "info" | "warn";
  text: string;
}

export interface Assembly {
  parts: PartInstance[];
  notes: BuildNote[];
}

export interface PlatformDef {
  id: PlatformId;
  name: string;
  short: string;
  blurb: string;
  slots: SlotDef[];
  finishZones: FinishZone[];
  /** Order of the group headings in the parts list. */
  groups: string[];
  /** Everything on the build sheet that is not a configurable slot. */
  base: { label: string; detail: string; price: number };
  /** Why this option cannot be fitted to the current build, or null if it can. */
  blocked(build: Build, slotId: string, product: Product): string | null;
  /** Repair picks that stopped fitting after a change; reports what it changed. */
  reconcile(build: Build): { build: Build; changes: string[] };
  assemble(build: Build): Assembly;
}
