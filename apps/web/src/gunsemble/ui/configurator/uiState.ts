import { create } from "zustand";
import type { PlatformId } from "../../contracts";
import { useStore } from "../../state/store";

export type LeftMode = "firearms" | "loadout";
export type RightTab = "build" | "details" | "parts";
export type PhoneTab = "firearms" | "loadout" | "build" | "details" | "parts";
export type DialogName = "saved" | "share" | "assistant" | "screenshot" | null;

/** How the firearm browser is filed, and what it is narrowed to. */
export interface BrowseFocus {
  by: "type" | "maker";
  /** Show only this maker (By maker). */
  maker: string | null;
  /** Open this model line of `maker`. */
  family: string | null;
}

interface PageUi {
  leftMode: LeftMode;
  rightTab: RightTab;
  phoneTab: PhoneTab;
  /** Catalog-only item (ammunition, springs) shown in Details; it has no 3D part. */
  itemId: string | null;
  dialog: DialogName;
  shot: string | null;
  focus: BrowseFocus;
  /** Product to point out in the open slot's list (from a search). */
  highlight: string | null;
  /** The catalog firearm last opened on each platform. */
  lastFirearm: Partial<Record<PlatformId, string>>;
  setLeftMode(mode: LeftMode): void;
  setRightTab(tab: RightTab): void;
  setPhoneTab(tab: PhoneTab): void;
  setDialog(dialog: DialogName): void;
  setShot(shot: string | null): void;
  setFocus(focus: Partial<BrowseFocus>): void;
  /** Show the firearm browser (left panel on desktop, Firearms tab on phones). */
  browse(focus?: Partial<BrowseFocus>): void;
  /** Open a slot's choices in the loadout panel. */
  openSlot(slotId: string, highlight?: string | null): void;
  /** Show a catalog-only item's details. */
  showItem(itemId: string): void;
  /** Bring the details of whatever is selected into view. */
  showDetails(): void;
}

/** Page-level UI state of the configurator: which panel and tab are showing. */
export const usePageUi = create<PageUi>((set) => ({
  leftMode: "loadout",
  rightTab: "build",
  phoneTab: "loadout",
  itemId: null,
  dialog: null,
  shot: null,
  focus: { by: "type", maker: null, family: null },
  highlight: null,
  lastFirearm: {},
  setLeftMode: (leftMode) => set({ leftMode }),
  setRightTab: (rightTab) => set({ rightTab }),
  setPhoneTab: (phoneTab) => set({ phoneTab }),
  setDialog: (dialog) => set({ dialog }),
  setShot: (shot) => set({ shot }),
  setFocus: (focus) => set((s) => ({ focus: { ...s.focus, ...focus } })),
  browse: (focus) =>
    set((s) => ({
      leftMode: "firearms",
      phoneTab: "firearms",
      focus: focus ? { ...s.focus, ...focus } : s.focus,
    })),
  openSlot(slotId, highlight = null) {
    useStore.getState().setOpenSlot(slotId);
    set({ leftMode: "loadout", phoneTab: "loadout", highlight });
  },
  showItem(itemId) {
    useStore.getState().select(null);
    set({ itemId, rightTab: "details", phoneTab: "details" });
  },
  showDetails: () => set({ rightTab: "details", phoneTab: "details" }),
}));
