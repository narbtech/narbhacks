import { create } from "zustand";
import type { PlatformId } from "../../contracts";
import { useStore } from "../../state/store";
import { type GroupId, groupOfSlot } from "./categories";

export type LeftMode = "firearms" | "loadout";
export type RightTab = "build" | "details" | "parts";
export type PhoneTab = "firearms" | "loadout" | "build" | "details" | "parts";
export type DialogName = "saved" | "share" | "assistant" | "screenshot" | null;

export type Layout = "simple" | "detailed";
export type Snap = "peek" | "half" | "full";

/** The simple view's one drawer: a category's slots, the build summary, or an item's details. */
export type Drawer =
  | { kind: "group"; group: GroupId; slot: string | null }
  | { kind: "summary" }
  | { kind: "details" }
  | null;

const LAYOUT_KEY = "gunsemble:view";

function loadLayout(): Layout {
  if (typeof window === "undefined") return "simple";
  try {
    return window.localStorage.getItem(LAYOUT_KEY) === "detailed"
      ? "detailed"
      : "simple";
  } catch {
    return "simple";
  }
}

/** How the firearm browser is filed, and what it is narrowed to. */
export interface BrowseFocus {
  by: "type" | "maker";
  /** Show only this maker (By maker). */
  maker: string | null;
  /** Open this model line of `maker`. */
  family: string | null;
}

interface PageUi {
  layout: Layout;
  drawer: Drawer;
  /** Simple view: the firearm browser shown over the stage. */
  browserOpen: boolean;
  /** Phone: a sheet that is not one of the drawer's kinds. */
  phoneSheet: "categories" | "more" | null;
  /** Phone: how far the sheet is pulled up. */
  snap: Snap;
  searchOpen: boolean;
  setPhoneSheet(sheet: "categories" | "more" | null): void;
  setSnap(snap: Snap): void;
  setSearchOpen(open: boolean): void;
  setLayout(layout: Layout): void;
  setDrawer(drawer: Drawer): void;
  setBrowserOpen(open: boolean): void;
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
  layout: loadLayout(),
  drawer: null,
  browserOpen: false,
  phoneSheet: null,
  snap: "peek",
  searchOpen: false,
  setPhoneSheet: (phoneSheet) =>
    set(phoneSheet ? { phoneSheet, drawer: null, browserOpen: false, snap: "half" } : { phoneSheet }),
  setSnap: (snap) => set({ snap }),
  setSearchOpen: (searchOpen) => set({ searchOpen }),
  setLayout(layout) {
    try {
      window.localStorage.setItem(LAYOUT_KEY, layout);
    } catch {
      // storage unavailable: the choice lasts for this visit
    }
    // slot markers are part of the detailed toolset; the simple view starts without them
    useStore.setState({ markers: layout === "detailed" });
    set({ layout, drawer: null, browserOpen: false });
  },
  setDrawer: (drawer) =>
    set((s) => ({
      drawer,
      browserOpen: false,
      phoneSheet: null,
      // a part opens at peek so the model stays in view; the build summary opens half way
      snap: !drawer ? s.snap : drawer.kind === "group" ? (s.drawer?.kind === "group" ? s.snap : "peek") : "half",
    })),
  setBrowserOpen: (browserOpen) =>
    set(browserOpen ? { browserOpen, drawer: null } : { browserOpen }),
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
      browserOpen: true,
      drawer: null,
      focus: focus ? { ...s.focus, ...focus } : s.focus,
    })),
  openSlot(slotId, highlight = null) {
    useStore.getState().setOpenSlot(slotId);
    const slot = useStore.getState().def?.slots.find((s) => s.id === slotId);
    set({
      leftMode: "loadout",
      phoneTab: "loadout",
      highlight,
      browserOpen: false,
      drawer: slot
        ? { kind: "group", group: groupOfSlot(slot), slot: slotId }
        : null,
    });
  },
  showItem(itemId) {
    useStore.getState().select(null);
    set({
      itemId,
      rightTab: "details",
      phoneTab: "details",
      drawer: { kind: "details" },
      browserOpen: false,
    });
  },
  showDetails: () => set({ rightTab: "details", phoneTab: "details" }),
}));
