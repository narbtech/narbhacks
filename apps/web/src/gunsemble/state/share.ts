import { getFirearm } from "../catalog";
import { applyFactoryParts } from "../catalog/factory";
import { derivedLoadout } from "../catalog/loadouts";
import { defaultBuild, isPlatformId } from "../platforms";
import type { Build, PlatformDef, PlatformId } from "../types";

/**
 * A build travels as a compact code, in share links and in saved builds:
 *
 *   ar15;fa=bcm-recce-16-mcmr;barrel=bbl-18;optic=op-acog;light=-;f.receiver=fde;o.optic=2
 *
 * First the platform, then (optionally) the catalog firearm it started from,
 * then only what differs from that starting point.
 */

/** The build a firearm (or the bare platform) starts from. */
export function baseBuild(def: PlatformDef, firearmId: string | null): Build {
  const build = defaultBuild(def);
  const firearm = getFirearm(firearmId);
  if (!firearm || firearm.platform !== def.id) return build;
  build.firearmId = firearm.id;
  const loadout = { ...derivedLoadout(firearm, def), ...firearm.loadout };
  for (const [slotId, productId] of Object.entries(loadout)) {
    const slot = def.slots.find((s) => s.id === slotId);
    if (!slot) continue;
    if (productId === null) {
      if (slot.optional) build.picks[slotId] = null;
    } else if (slot.options.some((o) => o.id === productId)) {
      build.picks[slotId] = productId;
    }
  }
  // the firearm as its maker ships it: no added accessories, factory parts
  applyFactoryParts(def, firearm, build);
  // a catalog pistol starts in plain factory black (black polymer, nitrided
  // steel), not the demo build's colours
  if (firearm.type === "handgun.striker" || firearm.type === "handgun.hammer")
    for (const zone of def.finishZones) {
      const plain = ["black", "nitride"].find((f) => zone.options.includes(f));
      if (plain) build.finishes[zone.id] = plain;
    }
  for (const [zoneId, finishId] of Object.entries(firearm.finishes)) {
    const zone = def.finishZones.find((z) => z.id === zoneId);
    if (zone?.options.includes(finishId)) build.finishes[zoneId] = finishId;
  }
  return def.reconcile(build).build;
}

export function encodeBuild(build: Build, def: PlatformDef): string {
  const base = baseBuild(def, build.firearmId);
  const out: string[] = [build.platform];
  if (build.firearmId && base.firearmId) out.push(`fa=${build.firearmId}`);
  for (const [slot, id] of Object.entries(build.picks)) {
    if (id !== base.picks[slot]) out.push(`${slot}=${id ?? "-"}`);
  }
  for (const [zone, id] of Object.entries(build.finishes)) {
    if (id !== base.finishes[zone]) out.push(`f.${zone}=${id}`);
  }
  for (const [slot, n] of Object.entries(build.offsets)) {
    if (n) out.push(`o.${slot}=${n}`);
  }
  return out.join(";");
}

/** Which platform (and firearm) a code is for, readable before the platform has loaded. */
export function parseHeader(
  code: string
): { platform: PlatformId; firearmId: string | null } | null {
  const [platform, ...rest] = code.replace(/^#/, "").trim().split(";");
  if (!isPlatformId(platform)) return null;
  const fa = rest.find((p) => p.startsWith("fa="))?.slice(3) ?? null;
  const firearm = getFirearm(fa);
  return {
    platform,
    firearmId: firearm && firearm.platform === platform ? firearm.id : null,
  };
}

/** Rebuild a build from its code. Unknown slots, products and finishes are ignored. */
export function decodeBuild(code: string, def: PlatformDef): Build | null {
  const header = parseHeader(code);
  if (!header || header.platform !== def.id) return null;
  const build = baseBuild(def, header.firearmId);
  const [, ...rest] = code.replace(/^#/, "").trim().split(";");
  for (const pair of rest) {
    const eq = pair.indexOf("=");
    if (eq < 1) continue;
    const key = pair.slice(0, eq);
    const value = pair.slice(eq + 1);
    if (key === "fa") continue;
    if (key.startsWith("f.")) {
      const zone = def.finishZones.find((z) => z.id === key.slice(2));
      if (zone?.options.includes(value)) build.finishes[zone.id] = value;
    } else if (key.startsWith("o.")) {
      const n = Number.parseInt(value, 10);
      if (Number.isFinite(n) && Math.abs(n) < 60)
        build.offsets[key.slice(2)] = n;
    } else {
      const slot = def.slots.find((s) => s.id === key);
      if (!slot) continue;
      if (value === "-") {
        if (slot.optional) build.picks[slot.id] = null;
      } else if (slot.options.some((o) => o.id === value)) {
        build.picks[slot.id] = value;
      }
    }
  }
  // a hand-edited link can describe a build the rules would not allow
  return def.reconcile(build).build;
}
