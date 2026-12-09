import { create } from "zustand";
import type { ZeroSettings } from "../catalog/zero";
import { useStore } from "./store";

/**
 * Which full-screen panel is open: the co-witness view, the optics guide,
 * the all-states table, the zero and holdover card or the owner file.
 */
export type ExtrasPanel = "cw" | "guide" | "states" | "zero" | "owner";

/** Settings of the co-witness sight picture (ui/cowitness). */
export interface CowitnessSettings {
  /** Top-optics id (catalog/research/top-optics.ts). */
  optic: string | null;
  /** Reticle id of that optic. */
  ret: string | null;
  /** Dot colour. */
  col: string | null;
  /** Target distance, yards. */
  dist: number;
  /** How the irons line up: absolute, lower third or none. */
  mode: string | null;
  /** Optic magnification. */
  zoom: number;
  /** The magnifier on the build, when there is one. */
  magId?: string | null;
  magOn?: boolean;
  /** Iron sight id (ui/cowitness/irons.ts) or "none". */
  iron?: string;
  ironCol?: string | null;
  ironRcol?: string | null;
  /** Which irons show: "both", "front", "rear" or "none". */
  which?: string;
  /** Tritium filter for the iron list. */
  trit?: string;
  /** "day" or "low" light. */
  light?: string;
  /** View zoom (0.4x to 6x). */
  vz?: number;
  /** What the eye focuses on: "target" or "sights" (the front sight). */
  focus?: string;
  /** Side panel tab. */
  tab?: string;
}

interface ExtrasState {
  panel: ExtrasPanel | null;
  cw: CowitnessSettings;
  /** Optic to scroll to in the optics guide. */
  guideFocus: string | null;
  /** State chosen in the law check (overrides the ship-to state). */
  lawState: string | null;
  /** The viewport shows a preview build with the co-witness optic. */
  cwPrev: boolean;
  /** The co-witness view is minimised to a bar. */
  cwMin: boolean;
  /**
   * Cartridges owners picked for listings that name none, by firearm (or
   * platform) id (catalog/owner.ts chamberOf).
   */
  cartPick: Record<string, string | null>;
  /** The load chosen in "Ammo and performance" (null: the first). */
  ammoLoad: string | null;
  /** The zero card's settings while it is open. */
  zero: ZeroSettings | null;
  open(panel: ExtrasPanel, extra?: Partial<Omit<ExtrasState, "panel">>): void;
  close(): void;
  setCw(patch: Partial<CowitnessSettings>): void;
  setLawState(code: string | null): void;
}

/**
 * Panels and choices of the build summary's extra sections (weight, ammo and
 * performance, state laws, optic mounting) and the views they open. Kept
 * apart from the configurator store: none of it changes the build.
 */
export const useExtras = create<ExtrasState>((set, get) => ({
  panel: null,
  cw: {
    optic: null,
    ret: null,
    col: null,
    dist: 15,
    mode: null,
    zoom: 0,
    tab: "view",
  },
  guideFocus: null,
  lawState: null,
  cwPrev: false,
  cwMin: false,
  cartPick: {},
  ammoLoad: null,
  zero: null,
  open: (panel, extra) => set({ panel, ...extra }),
  close: () => {
    const was = get();
    if (was.panel === "cw" && was.cwPrev) {
      try {
        useStore.getState().showPreview("", null);
      } catch {
        // nothing to restore
      }
    }
    set({ panel: null, cwPrev: false, cwMin: false });
  },
  setCw: (patch) => set((s) => ({ cw: { ...s.cw, ...patch } })),
  setLawState: (code) => set({ lawState: code }),
}));
