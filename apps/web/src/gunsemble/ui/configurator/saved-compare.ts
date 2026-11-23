import { getFirearm, priceOf } from "../../catalog";
import { buildPrice } from "../../catalog/buildPrice";
import { partTitle } from "../../catalog/title";
import { FINISHES } from "../../materials";
import { loadPlatform } from "../../platforms";
import { decodeBuild, parseHeader } from "../../state/share";
import type { Build, PlatformDef } from "../../types";

/** A build opened up so two of them can be set side by side. */
export interface Resolved {
  def: PlatformDef;
  build: Build;
  total: number;
  firearmName: string | null;
}

export async function resolveCode(code: string): Promise<Resolved | null> {
  const header = parseHeader(code);
  if (!header) return null;
  try {
    const def = await loadPlatform(header.platform);
    const build = decodeBuild(code, def);
    if (!build) return null;
    return resolveBuild(def, build);
  } catch {
    return null;
  }
}

export function resolveBuild(def: PlatformDef, build: Build): Resolved {
  const fa = getFirearm(build.firearmId);
  return {
    def,
    build,
    total: buildPrice(def, build).total,
    firearmName: fa ? `${fa.brand} ${fa.model}` : null,
  };
}

export interface SlotRow {
  slotId: string;
  label: string;
  a: { name: string; price: number } | null;
  b: { name: string; price: number } | null;
  differs: boolean;
}

export interface FinishRow {
  zoneId: string;
  label: string;
  a: string | null;
  b: string | null;
  differs: boolean;
}

function cell(r: Resolved, slotId: string): SlotRow["a"] {
  const slot = r.def.slots.find((s) => s.id === slotId);
  const id = r.build.picks[slotId];
  const product = slot?.options.find((o) => o.id === id);
  return product
    ? {
        name: partTitle(product),
        price: priceOf(product).amount,
      }
    : null;
}

/** One row for each slot that exists on either build. */
export function compareSlots(a: Resolved, b: Resolved): SlotRow[] {
  const ids: string[] = [];
  const label = new Map<string, string>();
  for (const r of [a, b]) {
    for (const s of r.def.slots) {
      if (!label.has(s.id)) {
        label.set(s.id, s.label);
        ids.push(s.id);
      }
    }
  }
  return ids.map((slotId) => {
    const ca = cell(a, slotId);
    const cb = cell(b, slotId);
    return {
      slotId,
      label: label.get(slotId) ?? slotId,
      a: ca,
      b: cb,
      differs: ca?.name !== cb?.name,
    };
  });
}

function finishLabel(r: Resolved, zoneId: string): string | null {
  const id = r.build.finishes[zoneId];
  if (!id || !r.def.finishZones.some((z) => z.id === zoneId)) return null;
  return FINISHES[id]?.label ?? id;
}

export function compareFinishes(a: Resolved, b: Resolved): FinishRow[] {
  const zones = new Map<string, string>();
  for (const r of [a, b])
    for (const z of r.def.finishZones)
      if (!zones.has(z.id)) zones.set(z.id, z.label);
  return [...zones].map(([zoneId, label]) => {
    const fa = finishLabel(a, zoneId);
    const fb = finishLabel(b, zoneId);
    return { zoneId, label, a: fa, b: fb, differs: fa !== fb };
  });
}
