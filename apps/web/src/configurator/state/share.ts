import { defaultBuild, PLATFORMS } from "../platforms";
import type { Build, PlatformId } from "../types";

/**
 * Builds travel in the URL hash, so a link reproduces the exact configuration.
 * Only differences from the platform's default build are written, e.g.
 *   #ar15;barrel=bbl-18;optic=op-acog;light=-;f.receiver=fde;o.optic=2
 */
export function encodeBuild(build: Build): string {
  const base = defaultBuild(build.platform);
  const out: string[] = [build.platform];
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

export function decodeBuild(text: string): Build | null {
  const [platform, ...rest] = text.replace(/^#/, "").split(";");
  if (!(platform in PLATFORMS)) return null;
  const def = PLATFORMS[platform as PlatformId];
  const build = defaultBuild(def.id);
  for (const pair of rest) {
    const eq = pair.indexOf("=");
    if (eq < 1) continue;
    const key = pair.slice(0, eq);
    const value = pair.slice(eq + 1);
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
