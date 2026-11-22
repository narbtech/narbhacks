import type { Build, PlatformDef, PlatformId, Product } from "../types";
import { AR15 } from "./ar15";
import { PISTOL } from "./pistol";

export const PLATFORMS: Record<PlatformId, PlatformDef> = {
  ar15: AR15,
  pistol: PISTOL,
};

export const PLATFORM_ORDER: PlatformId[] = ["ar15", "pistol"];

export function defaultBuild(platform: PlatformId): Build {
  const def = PLATFORMS[platform];
  const picks: Build["picks"] = {};
  for (const s of def.slots) picks[s.id] = s.defaultId;
  const finishes: Build["finishes"] = {};
  for (const z of def.finishZones) finishes[z.id] = z.defaultId;
  return { platform, picks, finishes, offsets: {} };
}

export function productFor(
  def: PlatformDef,
  build: Build,
  slotId: string
): Product | undefined {
  const id = build.picks[slotId];
  if (!id) return undefined;
  return def.slots
    .find((s) => s.id === slotId)
    ?.options.find((o) => o.id === id);
}

/** Line items and total for the build sheet. */
export function priceOut(def: PlatformDef, build: Build) {
  const lines: { slot: string; label: string; product: Product }[] = [];
  for (const s of def.slots) {
    const product = productFor(def, build, s.id);
    if (product) lines.push({ slot: s.id, label: s.label, product });
  }
  const total = lines.reduce((sum, l) => sum + l.product.price, def.base.price);
  return { lines, total };
}
