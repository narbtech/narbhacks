import { PLATFORM_IDS } from "../contracts";
import type { Build, PlatformDef, PlatformId, Product } from "../types";

/**
 * Platforms load on demand: each one carries a few thousand lines of geometry,
 * and a customer only ever looks at one at a time.
 */
const LOADERS: Record<PlatformId, () => Promise<PlatformDef>> = {
  ar15: () => import("./ar15").then((m) => m.AR15),
  pistol: () => import("./pistol").then((m) => m.PISTOL),
  ak: () => import("./ak").then((m) => m.AK),
  bolt: () => import("./bolt").then((m) => m.BOLT),
  shotgun: () => import("./shotgun").then((m) => m.SHOTGUN),
  m1911: () => import("./m1911").then((m) => m.M1911),
  revolver: () => import("./revolver").then((m) => m.REVOLVER),
  lever: () => import("./lever").then((m) => m.LEVER),
  rimfire: () => import("./rimfire").then((m) => m.RIMFIRE),
  pcc: () => import("./pcc").then((m) => m.PCC),
  hammer: () => import("./hammer").then((m) => m.HAMMER),
  breakaction: () => import("./breakaction").then((m) => m.BREAKACTION),
  bullpup: () => import("./bullpup").then((m) => m.BULLPUP),
  classic: () => import("./classic").then((m) => m.CLASSIC),
};

const loaded = new Map<PlatformId, PlatformDef>();
const pending = new Map<PlatformId, Promise<PlatformDef>>();

export const PLATFORM_ORDER: readonly PlatformId[] = PLATFORM_IDS;

export function isPlatformId(id: string): id is PlatformId {
  return (PLATFORM_IDS as readonly string[]).includes(id);
}

/** Load a platform (cached). Rejects if its module fails to load. */
export function loadPlatform(id: PlatformId): Promise<PlatformDef> {
  const hit = loaded.get(id);
  if (hit) return Promise.resolve(hit);
  let p = pending.get(id);
  if (!p) {
    p = LOADERS[id]().then((def) => {
      loaded.set(id, def);
      pending.delete(id);
      return def;
    });
    p.catch(() => pending.delete(id));
    pending.set(id, p);
  }
  return p;
}

export async function loadAllPlatforms(): Promise<PlatformDef[]> {
  const out: PlatformDef[] = [];
  for (const id of PLATFORM_IDS) {
    try {
      out.push(await loadPlatform(id));
    } catch {
      // a platform that fails to load is simply not offered
    }
  }
  return out;
}

/** A platform that has already been loaded. Throws if it has not. */
export function platform(id: PlatformId): PlatformDef {
  const def = loaded.get(id);
  if (!def) throw new Error(`Platform "${id}" is not loaded yet`);
  return def;
}

export const isLoaded = (id: PlatformId) => loaded.has(id);

export function defaultBuild(def: PlatformDef): Build {
  const picks: Build["picks"] = {};
  for (const s of def.slots) picks[s.id] = s.defaultId;
  const finishes: Build["finishes"] = {};
  for (const z of def.finishZones) finishes[z.id] = z.defaultId;
  return { platform: def.id, firearmId: null, picks, finishes, offsets: {} };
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
