import { getFirearm } from "../catalog";
import { isFactoryBrand, slotOption } from "../catalog/factory";
import type { Firearm } from "../contracts";
import type { Build, PlatformDef } from "../types";
import { baseBuild } from "./share";

export interface FactoryStock {
  firearm: Firearm | null;
  /** The build exactly as the firearm ships (see catalog/factory.ts). */
  stock: Build;
  /**
   * Slots whose factory part is only a stand-in: the catalog has no model of
   * that maker's own part, so a similar part is shown in its place.
   */
  standIn: Record<string, boolean>;
}

/** The factory build behind a build, and which of its parts are stand-ins. */
export function factoryStock(def: PlatformDef, build: Build): FactoryStock {
  const firearm = getFirearm(build.firearmId) ?? null;
  const stock = baseBuild(def, build.firearmId);
  const standIn: Record<string, boolean> = {};
  if (firearm)
    for (const s of def.slots) {
      const o = slotOption(def, stock, s.id);
      if (o && !isFactoryBrand(firearm, o.brand)) standIn[s.id] = true;
    }
  return { firearm, stock, standIn };
}
