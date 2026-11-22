import type { Firearm } from "../contracts";

/**
 * Starting configuration for a catalog firearm on its illustrative platform,
 * derived only from facts the record carries (type, barrel length, capacity,
 * documented rails and threads). It makes the preview resemble the model's
 * general layout; it does not make the 3D model a model of that product.
 *
 * Anything set in the record's own `loadout` wins over these. Slot or product
 * ids that a platform does not have are ignored when the build is made.
 */
export function derivedLoadout(f: Firearm): Record<string, string | null> {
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
