import type { Firearm } from "../contracts";
import type { PlatformDef, Product } from "../types";

/**
 * Starting configuration for a catalog firearm on its illustrative platform,
 * derived only from facts the record carries (type, barrel length, capacity,
 * documented rails and threads). It makes the preview resemble the model's
 * general layout; it does not make the 3D model a model of that product.
 *
 * Anything set in the record's own `loadout` wins over these. Slot or product
 * ids that a platform does not have are ignored when the build is made.
 */
export function derivedLoadout(
  f: Firearm,
  def?: PlatformDef
): Record<string, string | null> {
  const out = byType(f);
  if (def) Object.assign(out, sized(f, def, out));
  return out;
}

const num = (product: Product, key: string): number | undefined => {
  const v = product.p?.[key];
  return typeof v === "number" ? v : undefined;
};

/** Factory parts first: a catalog firearm starts as it leaves the maker. */
function pool(options: Product[], key: string): Product[] {
  const sized = options.filter((o) => num(o, key) !== undefined);
  const factory = sized.filter((o) => o.brand === "Factory");
  return factory.length > 0 ? factory : sized;
}

function nearest(
  options: Product[],
  key: string,
  target: number,
  prefer: (o: Product) => boolean = () => false
): Product | undefined {
  let best: Product | undefined;
  let bestGap = Number.POSITIVE_INFINITY;
  for (const o of pool(options, key)) {
    // a preferred option wins ties and near-ties
    const gap = Math.abs((num(o, key) ?? 0) - target) - (prefer(o) ? 0.05 : 0);
    if (gap < bestGap) {
      best = o;
      bestGap = gap;
    }
  }
  return best;
}

/**
 * Size the platform to the record: the option whose stated length or
 * capacity is closest to what the maker documents. Platforms mark their
 * options with `p.lengthIn` (inches), `p.rounds` and `p.size`; a platform
 * that has not is left at its default.
 */
function sized(
  f: Firearm,
  def: PlatformDef,
  already: Record<string, string | null>
): Record<string, string | null> {
  const out: Record<string, string | null> = {};
  const threaded = f.regulatory.includes("barrel.threaded");
  const opticCut = (f.interfaces.optic ?? []).length > 0;
  const has = (o: Product, tag: string) => (o.tags ?? []).includes(tag);

  if (f.barrelLengthIn !== undefined) {
    for (const slotId of ["barrel", "barrels"]) {
      const slot = def.slots.find((s) => s.id === slotId);
      if (!slot || already[slotId]) continue;
      const pick = nearest(
        slot.options,
        "lengthIn",
        f.barrelLengthIn,
        (o) => has(o, "threaded") === threaded
      );
      if (pick) out[slotId] = pick.id;
    }
    const slide = def.slots.find((s) => s.id === "slide");
    if (slide && !already.slide) {
      const pick = nearest(
        slide.options,
        "lengthIn",
        f.barrelLengthIn,
        (o) => has(o, "optic-ready") === opticCut
      );
      if (pick) out.slide = pick.id;
    }
  }

  const rounds = f.capacity ? Number.parseInt(f.capacity, 10) : Number.NaN;
  if (Number.isFinite(rounds)) {
    const slot = def.slots.find((s) => s.id === "magazine");
    if (slot && !already.magazine) {
      const pick = nearest(slot.options, "rounds", rounds);
      if (pick) out.magazine = pick.id;
    }
  }

  const frame = def.slots.find((s) => s.id === "frame");
  if (frame && !already.frame && f.barrelLengthIn !== undefined) {
    const size =
      f.barrelLengthIn <= 3.5
        ? "subcompact"
        : f.barrelLengthIn <= 4.2
          ? "compact"
          : "full";
    const pick = frame.options.find(
      (o) => o.brand === "Factory" && o.p?.size === size
    );
    if (pick) out.frame = pick.id;
  }
  return out;
}

function byType(f: Firearm): Record<string, string | null> {
  const len = f.barrelLengthIn;
  const threaded = f.regulatory.includes("barrel.threaded");
  const has = (slot: string, standard: string) =>
    (f.interfaces[slot] ?? []).some((c) => c.standard === standard);
  // factory firearms ship without these; the customer adds them
  const bare = {
    optic: null,
    magnifier: null,
    light: null,
    laser: null,
    foregrip: null,
    bipod: null,
  };

  switch (f.type) {
    case "shotgun.pump":
    case "shotgun.semi": {
      const out: Record<string, string | null> = {
        ...bare,
        shellCarrier: null,
      };
      if (f.type === "shotgun.semi") {
        out.forend = has("handguard", "mlok") ? "sg-fe-940mlok" : "sg-fe-930";
      } else if (has("handguard", "mlok")) {
        out.forend = "sg-fe-moe";
      }
      if (len !== undefined) {
        out.barrel =
          len >= 24
            ? "sg-bbl-28vr"
            : len >= 19.5
              ? "sg-bbl-20hs"
              : "sg-bbl-185";
      }
      return out;
    }
    case "rifle.bolt":
      return {
        ...bare,
        muzzle: null,
        ...(threaded ? { barrel: "ba-bbl-20t" } : {}),
      };
    case "rifle.lever": {
      const out: Record<string, string | null> = {
        ...bare,
        muzzle: null,
        cuff: null,
      };
      if (len !== undefined)
        out.barrel =
          len <= 17 ? "lv-bbl-165" : len >= 21 ? "lv-bbl-22" : "lv-bbl-185";
      return out;
    }
    case "rifle.rimfire":
      return {
        ...bare,
        muzzle: null,
        ...(threaded ? { barrel: "rf-bbl-16t" } : {}),
      };
    case "rifle.pcc":
      return { ...bare, sights: null };
    case "rifle.ak":
      return { ...bare };
    case "handgun.revolver": {
      const out: Record<string, string | null> = { optic: null };
      if (len !== undefined)
        out.barrel =
          len <= 3.3 ? "rv-bbl-3" : len >= 5 ? "rv-bbl-6" : "rv-bbl-4";
      if (f.capacity && /^7\b/.test(f.capacity.trim()))
        out.cylinder = "rv-cyl-7f";
      return out;
    }
    case "handgun.1911":
      return {
        optic: null,
        light: null,
        muzzle: null,
        magwell: null,
        ...(has("light", "picatinny") ? { frame: "m19-fr-rail" } : {}),
      };
    case "handgun.striker":
      return { light: null, muzzle: null, magwell: null };
    default:
      return {};
  }
}
