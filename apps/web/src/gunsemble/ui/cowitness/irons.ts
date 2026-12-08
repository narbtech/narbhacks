import { getFirearm } from "../../catalog";
import {
  IRON_FROM_BUILD,
  IRON_SIGHTS,
  type IronColour,
  type IronSight,
} from "../../catalog/research/iron-sights";
import type { TopOptic } from "../../catalog/research/top-optics";
import { useStore } from "../../state/store";

/** Paint and lamp colours used in the drawing. */
export const IRON_HEX: Record<string, string> = {
  white: "#f2f1ea",
  orange: "#ff7417",
  yellow: "#ffd400",
  red: "#ff2e2e",
  blue: "#2e8bff",
  green: "#3ef06a",
  black: "#15181c",
};
export const LAMP_HEX: Record<string, string> = {
  green: "#86ff8f",
  yellow: "#fff27a",
  orange: "#ffb24d",
};

/** Where the irons sit against the optic window. */
export type IronMode = "abs" | "lower" | "below";

export const ironById = (id: string | null | undefined): IronSight | null =>
  IRON_SIGHTS.find((x) => x.id === id) || null;

export const ironsFor = (plat: string) =>
  IRON_SIGHTS.filter((x) => x.plat === plat);

/** The default sight: a co-witness-height set for pistols, flip-ups for rifles. */
export const ironDefault = (plat: string) =>
  plat === "pistol" ? "trij-supp" : "mbus2";

/** Height position for a sight model on a given optic. */
export function ironMode(
  iron: IronSight | null,
  o: TopOptic | null | undefined
): IronMode {
  if (iron && iron.h === "std") return "below";
  return o && o.cw === "lower" ? "lower" : "abs";
}

/** The build's own pistol sights, when the catalog above has them; else the default. */
export function ironFromBuild(plat: string): string {
  try {
    if (plat === "pistol") {
      const b = useStore.getState().build;
      const pk = b?.picks ? b.picks.sights : null;
      if (pk && IRON_FROM_BUILD[pk]) return IRON_FROM_BUILD[pk];
    }
  } catch {
    // no build yet
  }
  return ironDefault(plat);
}

/** The colour chip shown for a colour version. */
export function ironSwatch(c: IronColour | null | undefined): string {
  if (!c) return "#f2f1ea";
  if (c.fiber) return IRON_HEX[c.fiber];
  if (c.ring && c.ring !== "black") return IRON_HEX[c.ring];
  if (c.lamp) return LAMP_HEX[c.lamp];
  return "#f2f1ea";
}

/** The sights in the list are Glock fits; other pistols get a note. */
export function isGlockBuild(): boolean {
  try {
    const b = useStore.getState().build;
    const fa = b ? getFirearm(b.firearmId) : null;
    return !!fa && /glock/i.test(fa.brand || "");
  } catch {
    return false;
  }
}
