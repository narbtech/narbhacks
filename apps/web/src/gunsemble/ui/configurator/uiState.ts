import { create } from "zustand";
import { useStore } from "../../state/store";

export type LeftMode = "firearms" | "loadout";
export type RightTab = "build" | "details" | "parts";
export type PhoneTab = "firearms" | "loadout" | "build" | "details" | "parts";
export type DialogName = "saved" | "share" | "assistant" | "screenshot" | null;

interface PageUi {
  leftMode: LeftMode;
  rightTab: RightTab;
  phoneTab: PhoneTab;
  /** Catalog-only item (ammunition, springs) shown in Details; it has no 3D part. */
  itemId: string | null;
  dialog: DialogName;
  shot: string | null;
  setLeftMode(mode: LeftMode): void;
  setRightTab(tab: RightTab): void;
  setPhoneTab(tab: PhoneTab): void;
  setDialog(dialog: DialogName): void;
  setShot(shot: string | null): void;
  /** Show the firearm browser (left panel on desktop, Firearms tab on phones). */
  browse(): void;
  /** Open a slot's choices in the loadout panel. */
  openSlot(slotId: string): void;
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
  setLeftMode: (leftMode) => set({ leftMode }),
  setRightTab: (rightTab) => set({ rightTab }),
  setPhoneTab: (phoneTab) => set({ phoneTab }),
  setDialog: (dialog) => set({ dialog }),
  setShot: (shot) => set({ shot }),
  browse: () => set({ leftMode: "firearms", phoneTab: "firearms" }),
  openSlot(slotId) {
    useStore.getState().setOpenSlot(slotId);
    set({ leftMode: "loadout", phoneTab: "loadout" });
  },
  showItem(itemId) {
    useStore.getState().select(null);
    set({ itemId, rightTab: "details", phoneTab: "details" });
  },
  showDetails: () => set({ rightTab: "details", phoneTab: "details" }),
}));
