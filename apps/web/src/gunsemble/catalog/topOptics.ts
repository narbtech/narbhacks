import {
  type Firearm,
  INTERFACE_STANDARDS,
  type InterfaceStandard,
} from "../contracts";
import type { PlatformDef, PlatformId, Product } from "../types";
import {
  MOUNT_SYSTEM_LABELS,
  type MountSystem,
  OPTIC_MOUNTS,
  type OpticMount,
} from "./research/optic-mounts";
import {
  DOT_COLORS,
  type DotColor,
  TOP_OPTICS,
  type TopOptic,
} from "./research/top-optics";

/**
 * The 2026 top-50 optics in the configurator. An optic the catalog already
 * models (catIds) is left as it is; the others are added to each platform's
 * optic slot as "gx-<id>", drawn with the 3D model of a similar catalog
 * optic (same type and footprint), and say so in their description.
 */

/** Price of the first tier that states one, e.g. "$232.99 (Amazon, Mar 2026)". */
function firstPrice(text: string): number | null {
  const m = /\$([\d,]+(?:\.\d+)?)/.exec(text || "");
  return m ? Math.round(Number.parseFloat(m[1].replace(/,/g, ""))) : null;
}

function isInterfaceStandard(id: string): id is InterfaceStandard {
  return Object.hasOwn(INTERFACE_STANDARDS, id);
}

/** The catalog optic whose 3D model a top-50 optic borrows on this platform. */
function modelFor(
  o: TopOptic,
  platform: PlatformId,
  byId: Map<string, Product>,
  pistolSlot: boolean,
  rifleSlot: boolean
): Product | undefined {
  const get = (id: string) => byId.get(id);
  if (o.cat === "pistol") {
    if (!pistolSlot) return undefined;
    if (o.em === "enclosed")
      return o.fp[0] === "acro" || o.fp[0] === "509t"
        ? get("po-acro")
        : o.fp[0] === "rmr"
          ? get("po-rcr")
          : get("po-eps");
    return /Trijicon|Leupold|Vortex|Burris/.test(o.b)
      ? get("po-rmr")
      : get("po-507c");
  }
  if (o.cat === "mag") return undefined;
  if (
    !rifleSlot &&
    !(platform === "bolt" || platform === "classic" || platform === "rimfire")
  )
    return undefined;
  switch (o.cat) {
    case "holo":
      return /Holosun/.test(o.b) ? get("op-510c") : get("op-exps3");
    case "dot":
      return o.em === "open"
        ? get("op-510c")
        : /Holosun|SIG/.test(o.b)
          ? get("op-403b")
          : o.id === "trij-mro"
            ? get("op-mro")
            : get("op-t2");
    case "prism":
      return get("rf-op-slx1x") || get("op-t2");
    case "lpvo":
      return o.fp.includes("acog")
        ? get("op-acog")
        : get("ba-op-strike") || get("cl-op-strike") || get("op-razor");
    case "scope":
      return platform === "bolt"
        ? get(o.fp[0] === "t1in" ? "ba-op-vxf" : "ba-op-dbt")
        : platform === "classic"
          ? get(o.fp[0] === "t1in" ? "cl-op-vxf" : "cl-op-dbt")
          : platform === "rimfire"
            ? get("rf-op-vxf39")
            : undefined;
  }
  return undefined;
}

const added = new WeakSet<PlatformDef>();

/**
 * Add the top-50 optics the catalog does not model yet to a platform's optic
 * slot. Runs once per platform, when it loads.
 */
export function addTopOptics(def: PlatformDef): void {
  if (added.has(def)) return;
  added.add(def);
  try {
    const slot = def.slots.find((s) => s.id === "optic");
    if (!slot) return;
    const byId = new Map(slot.options.map((o) => [o.id, o]));
    const pistolSlot = byId.has("po-507c");
    const rifleSlot = byId.has("op-510c");
    for (const o of TOP_OPTICS) {
      if (o.catIds?.length) continue;
      if (o.cat === "pistol" && !pistolSlot && !rifleSlot) continue;
      const base = modelFor(o, def.id, byId, pistolSlot, rifleSlot);
      if (!base) continue;
      const id = `gx-${o.id}`;
      if (byId.has(id)) continue;
      let price: number | null = null;
      for (const t of o.tiers) {
        price = firstPrice(t[1]);
        if (price != null) break;
      }
      const requires =
        o.cat === "pistol"
          ? o.fp.map((f) => `footprint.${f}`).filter(isInterfaceStandard)
          : base.requires;
      const specs: [string, string][] = [];
      if (o.oz != null)
        specs.push(["Weight", `${o.oz} oz${o.ozNote ? ` (${o.ozNote})` : ""}`]);
      if (o.ret.length)
        specs.push(["Reticles", o.ret.map((r) => r.n).join("; ")]);
      if (o.col.length)
        specs.push([
          "Colours",
          o.col.map((c) => DOT_COLORS[c].label).join(", "),
        ]);
      if (o.batt) specs.push(["Battery", o.batt]);
      const product: Product = {
        ...base,
        id,
        brand: o.b,
        name: o.n,
        price: price ?? base.price,
        requires,
        blurb: `${o.note || "Added from the 2026 top-50 optics list."} The 3D model reuses a similar catalog optic's shape.`,
        specs,
        // "gsx" marks the optics added from the top-50 list (the tag Dominic's
        // version used; search reads tags, so results stay the same)
        tags: [...(base.tags ?? []), "gsx"],
      };
      slot.options.push(product);
      byId.set(id, product);
    }
  } catch {
    // a platform whose optic slot cannot take these keeps its own list
  }
}

export function topOptic(id: string | null | undefined): TopOptic | null {
  return TOP_OPTICS.find((o) => o.id === id) ?? null;
}

/** A dot colour's label, swatch and note; red when the colour is not on file. */
export function dotColor(col: string | null | undefined) {
  return (
    (DOT_COLORS as Record<string, (typeof DOT_COLORS)[DotColor]>)[col ?? ""] ||
    DOT_COLORS.red
  );
}

/** The top-50 record behind a catalog optic or an added "gx-" optic. */
export function topOpticFor(opt: Product | null | undefined): TopOptic | null {
  if (!opt) return null;
  const id = opt.id.startsWith("gx-") ? opt.id.slice(3) : null;
  return (
    TOP_OPTICS.find((o) =>
      id ? o.id === id : (o.catIds ?? []).includes(opt.id)
    ) ?? null
  );
}

/** Plates and mounts that take an optic's footprint. */
export function mountsFor(o: TopOptic): OpticMount[] {
  return OPTIC_MOUNTS.filter((m) => m.fp.some((f) => o.fp.includes(f)));
}

export interface MountingSystem {
  /** The plate system, when the firearm uses one on file. */
  sys: MountSystem | null;
  label: string;
  /** Footprints the slide is cut for directly (no plate needed). */
  direct?: string[];
  /** The model has no factory optic cut. */
  none?: boolean;
}

const PISTOL_PLATFORMS = new Set<PlatformId>([
  "pistol",
  "m1911",
  "hammer",
  "revolver",
]);

/** Handgun platforms: pistol optics, slide plates, a pistol sight picture. */
export const isPistolPlatform = (id: PlatformId) => PISTOL_PLATFORMS.has(id);

/** How an optic mounts on this firearm. */
export function mountSystemFor(
  def: PlatformDef | null,
  fa: Firearm | null | undefined
): MountingSystem | null {
  if (!def) return null;
  if (!PISTOL_PLATFORMS.has(def.id))
    return { sys: "rifle", label: MOUNT_SYSTEM_LABELS.rifle };
  if (def.id !== "pistol")
    return {
      sys: null,
      label:
        def.id === "m1911"
          ? "1911 optic plate (see the Optic plate slot)"
          : def.id === "revolver"
            ? "Revolver top-strap mount (see the Optic mount slot)"
            : "Maker's own optic plate",
    };
  if (!fa) return { sys: null, label: "No firearm chosen" };
  const id = fa.id;
  const direct = (fa.interfaces.optic ?? [])
    .map((x) => x.standard as string)
    .filter((s) => /^footprint\.(?!mos)/.test(s))
    .map((s) => s.slice(10));
  if (direct.length)
    return { sys: null, direct, label: "Direct-mount optic cut" };
  if (/^glock/.test(id)) {
    if (/gen6/.test(id))
      return { sys: "gen6", label: MOUNT_SYSTEM_LABELS.gen6 };
    if (/mos/.test(id))
      return /-(43x|48)-/.test(`${id}-`)
        ? { sys: "mos-slim", label: MOUNT_SYSTEM_LABELS["mos-slim"] }
        : { sys: "mos", label: MOUNT_SYSTEM_LABELS.mos };
    return {
      sys: "glock-dovetail",
      label: MOUNT_SYSTEM_LABELS["glock-dovetail"],
      none: true,
    };
  }
  if (/smith-wesson-(mp9|mp40|mp45|mp10)/.test(id) && !/shield/.test(id))
    return /optics-ready|core|metal|carry-comp|spec|acro/.test(id)
      ? { sys: "mp-core", label: MOUNT_SYSTEM_LABELS["mp-core"] }
      : { sys: null, label: "No optic cut on this model", none: true };
  if (/^fn-509/.test(id))
    return /mrd|tactical|edge|comp/.test(id)
      ? { sys: "fn509", label: MOUNT_SYSTEM_LABELS.fn509 }
      : { sys: null, label: "No optic cut on this model", none: true };
  return {
    sys: null,
    label: "This maker's own plate system (not in this list yet)",
  };
}
