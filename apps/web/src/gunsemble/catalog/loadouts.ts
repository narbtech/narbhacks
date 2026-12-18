import type { Firearm } from "../contracts";
import type { PlatformDef, Product } from "../types";

/**
 * Starting configuration for a catalog firearm on its illustrative platform,
 * derived only from facts the record carries (type, action, caliber, barrel
 * length, capacity, documented rails and threads, and its own name). It makes
 * the preview take the general shape of the model; it does not make the 3D
 * model a model of that product.
 *
 * Anything set in the record's own `loadout` wins over these. Slot or product
 * ids that a platform does not have are ignored when the build is made, and
 * the platform's own fit rules repair whatever does not go together.
 */
export function derivedLoadout(
  f: Firearm,
  def?: PlatformDef
): Record<string, string | null> {
  const out = byType(f);
  if (def) {
    const sized = bySize(f, def, out);
    for (const [slot, id] of Object.entries(sized))
      if (out[slot] === undefined) out[slot] = id;
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* reading a platform's options                                        */
/* ------------------------------------------------------------------ */

/** Platforms mark sized options with `p.lengthIn` (older ones `p.len`), `p.rounds` and `p.size`. */
function num(product: Product, key: "lengthIn" | "rounds"): number | undefined {
  const p = product.p ?? {};
  const v = key === "lengthIn" ? (p.lengthIn ?? p.len) : p.rounds;
  return typeof v === "number" ? v : undefined;
}

const has = (o: Product, tag: string) => (o.tags ?? []).includes(tag);
const opticReady = (o: Product) => has(o, "optic-ready") || o.p?.optic === true;

/**
 * The option whose stated value is closest to the target. Ties go to the
 * platform's own default, then to an option the caller prefers, then to a
 * factory part over an aftermarket one: a catalog firearm starts as it
 * leaves the maker.
 */
function nearest(
  def: PlatformDef,
  slotId: string,
  key: "lengthIn" | "rounds",
  target: number,
  opts: {
    prefer?: (o: Product) => boolean;
    only?: (o: Product) => boolean;
  } = {}
): string | undefined {
  const slot = def.slots.find((s) => s.id === slotId);
  if (!slot) return undefined;
  const fallback = slot.defaultId;
  let best: Product | undefined;
  let bestScore = Number.POSITIVE_INFINITY;
  for (const o of slot.options) {
    const v = num(o, key);
    if (v === undefined || (opts.only && !opts.only(o))) continue;
    const score =
      Math.abs(v - target) -
      (o.id === fallback ? 0.03 : 0) -
      (opts.prefer?.(o) ? 0.02 : 0) -
      (o.brand === "Factory" ? 0.01 : 0);
    if (score < bestScore) {
      best = o;
      bestScore = score;
    }
  }
  return best?.id;
}

/** First option of a slot that passes the test, factory parts first. */
function pick(
  def: PlatformDef,
  slotId: string,
  test: (o: Product) => boolean
): string | undefined {
  const options = def.slots.find((s) => s.id === slotId)?.options ?? [];
  return (
    options.find((o) => o.brand === "Factory" && test(o)) ?? options.find(test)
  )?.id;
}

/* ------------------------------------------------------------------ */
/* sizing: lengths, capacities, frames                                 */
/* ------------------------------------------------------------------ */

const PISTOL_CARTRIDGES = new Set([
  ".357 Magnum",
  ".38 Special",
  ".44 Magnum",
  ".44 Special",
  ".45 Colt",
  ".44-40 Winchester",
  ".22 LR",
  ".22 WMR",
  ".327 Federal Magnum",
]);
const BIG_BORE_REVOLVER = new Set([
  ".44 Magnum",
  ".454 Casull",
  ".460 S&W Magnum",
  ".500 S&W Magnum",
  ".45 Colt",
  ".41 Magnum",
]);

function bySize(
  f: Firearm,
  def: PlatformDef,
  already: Record<string, string | null>
): Record<string, string | null> {
  const out: Record<string, string | null> = {};
  const set = (slot: string, id: string | undefined) => {
    if (id && already[slot] === undefined) out[slot] = id;
  };
  const len = f.barrelLengthIn;
  const threaded = f.regulatory.includes("barrel.threaded");
  const opticCut = (f.interfaces.optic ?? []).length > 0;
  const rounds = f.capacity ? Number.parseInt(f.capacity, 10) : Number.NaN;
  const name = `${f.model} ${f.variant ?? ""}`.toLowerCase();
  const singleAction = f.type === "handgun.sa-revolver";

  if (len !== undefined) {
    for (const slot of ["barrel", "barrels"]) {
      set(
        slot,
        nearest(def, slot, "lengthIn", len, {
          prefer: (o) => has(o, "threaded") === threaded,
          // single-action barrels carry their own ejector housing
          only:
            def.id === "revolver"
              ? (o) => o.id.includes("-sa-") === singleAction
              : def.id === "breakaction"
                ? (o) => has(o, "sxs") === /side.by.side|sxs|coach/.test(name)
                : undefined,
        })
      );
    }
    set(
      "slide",
      nearest(def, "slide", "lengthIn", len, {
        prefer: (o) => opticReady(o) === opticCut,
      })
    );
  }

  if (Number.isFinite(rounds)) {
    for (const slot of ["magazine", "tube", "cylinder"])
      set(slot, nearest(def, slot, "rounds", rounds));
  }

  // frame or receiver size
  const size = (s: string) => (o: Product) => o.p?.size === s;
  switch (f.type) {
    case "handgun.striker":
      if (len !== undefined)
        set(
          "frame",
          pick(
            def,
            "frame",
            size(len <= 3.5 ? "subcompact" : len <= 4.2 ? "compact" : "full")
          )
        );
      break;
    case "handgun.1911":
      if (Number.isFinite(rounds) && rounds > 10)
        set(
          "frame",
          pick(def, "frame", (o) => has(o, "double-stack"))
        );
      else if (len !== undefined && len <= 3.6)
        set("frame", pick(def, "frame", size("compact")));
      else if ((f.interfaces.light ?? []).length > 0)
        set(
          "frame",
          pick(def, "frame", (o) => has(o, "railed") && !has(o, "double-stack"))
        );
      break;
    case "handgun.sa-revolver":
      set(
        "frame",
        pick(def, "frame", (o) => o.id.endsWith("-sa"))
      );
      break;
    case "handgun.revolver":
      if (rounds === 5 || (len !== undefined && len <= 2.2))
        set("frame", pick(def, "frame", size("subcompact")));
      else if (rounds >= 8 || BIG_BORE_REVOLVER.has(f.caliber))
        set(
          "frame",
          pick(
            def,
            "frame",
            (o) => o.p?.size === "full" && !o.id.endsWith("-sa")
          )
        );
      break;
    case "handgun.hammer":
      if (len !== undefined && len <= 3.95)
        set(
          "frame",
          pick(def, "frame", (o) => o.p?.style === "compact")
        );
      if (len !== undefined && len >= 4.85)
        set(
          "slide",
          pick(def, "slide", (o) => has(o, "long"))
        );
      else if (opticCut) set("slide", pick(def, "slide", opticReady));
      if (threaded)
        set(
          "barrel",
          pick(def, "barrel", (o) => has(o, "threaded"))
        );
      break;
    case "rifle.lever":
      if (PISTOL_CARTRIDGES.has(f.caliber))
        set("receiver", pick(def, "receiver", size("compact")));
      break;
    case "rifle.rimfire":
      if (/bolt/i.test(f.action))
        set(
          "action",
          pick(def, "action", (o) => o.id.endsWith("-bolt"))
        );
      else if (/takedown/.test(name))
        set(
          "action",
          pick(def, "action", (o) => o.id.endsWith("-takedown"))
        );
      break;
    default:
      break;
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* by type: what a factory gun of this kind does not come with         */
/* ------------------------------------------------------------------ */

function byType(f: Firearm): Record<string, string | null> {
  const mlok = (f.interfaces.handguard ?? []).some(
    (c) => c.standard === "mlok"
  );
  // factory firearms ship without these; the customer adds them
  const bare = {
    optic: null,
    magnifier: null,
    light: null,
    laser: null,
    foregrip: null,
    bipod: null,
    sling: null,
  };

  switch (f.type) {
    case "shotgun.pump":
    case "shotgun.semi": {
      const out: Record<string, string | null> = {
        ...bare,
        shellCarrier: null,
      };
      if (f.type === "shotgun.semi")
        out.forend = mlok ? "sg-fe-940mlok" : "sg-fe-930";
      else if (mlok) out.forend = "sg-fe-moe";
      return out;
    }
    case "shotgun.break":
      return { optic: null, shellCarrier: null, sling: null };
    case "rifle.bolt":
      return { ...bare, muzzle: null, cheek: null, sights: null };
    case "rifle.lever":
      return {
        ...bare,
        muzzle: null,
        cuff: null,
        rail: null,
        saddleRing: null,
      };
    case "rifle.rimfire":
      return { ...bare, muzzle: null };
    case "rifle.classic":
      return { ...bare, opticMount: null, cheekPad: null };
    case "rifle.pcc":
      return { ...bare, sights: null };
    case "handgun.large":
      // sold as pistols: no shoulder stock
      return { ...bare, sights: null, stock: "pc-st-none" };
    case "rifle.ak":
    case "rifle.bullpup":
      return { ...bare };
    case "handgun.revolver":
    case "handgun.sa-revolver":
      return { optic: null, opticMount: null, speedloader: null };
    case "handgun.1911":
      return {
        optic: null,
        opticPlate: null,
        light: null,
        muzzle: null,
        magwell: null,
      };
    case "handgun.striker":
    case "handgun.hammer":
      return {
        light: null,
        muzzle: null,
        magwell: null,
        ...((f.interfaces.optic ?? []).length === 0 ? { optic: null } : {}),
      };
    default:
      return {};
  }
}
