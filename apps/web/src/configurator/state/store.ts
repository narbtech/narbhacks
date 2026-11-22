import { create } from "zustand";
import { defaultBuild, PLATFORMS } from "../platforms";
import type { Assembly, Build, PlatformId } from "../types";
import { decodeBuild, encodeBuild } from "./share";

export type ViewName = "hero" | "right" | "left" | "top" | "front" | "shooter";
export type PanelName = "build" | "parts" | "sheet";

interface Toast {
  id: number;
  text: string;
}

interface State {
  build: Build;
  assembly: Assembly;
  /** 0 = assembled, 1 = fully exploded */
  explode: number;
  selected: string | null;
  hovered: string | null;
  /** Show only the selected part; everything else becomes a ghost. */
  isolate: boolean;
  hidden: Record<string, boolean>;
  labels: boolean;
  spin: boolean;
  /** Lasers and weapon lights switched on. */
  beams: boolean;
  /** Latest camera move asked for by the UI; `n` makes repeats distinct. */
  view: { name: ViewName; n: number };
  focus: { key: string; n: number } | null;
  toasts: Toast[];
  /** Which panel is showing (on phones only one fits at a time). */
  panel: PanelName;
  /** Slot whose options are expanded in the build panel. */
  openSlot: string | null;
  /** Share link shown as selectable text when the clipboard is unavailable. */
  shareLink: string | null;
  /** Off when the page address is not something a customer could open (an embedded preview). */
  canShare: boolean;

  setPlatform(id: PlatformId): void;
  setPick(slot: string, productId: string | null): void;
  setFinish(zone: string, finishId: string): void;
  nudge(slot: string, steps: number): void;
  resetBuild(): void;
  setExplode(t: number): void;
  select(key: string | null): void;
  hover(key: string | null): void;
  setIsolate(on: boolean): void;
  toggleHidden(key: string): void;
  showAll(): void;
  toggle(flag: "labels" | "spin" | "beams"): void;
  setView(name: ViewName): void;
  focusOn(key: string): void;
  dismissToast(id: number): void;
  notify(text: string): void;
  setPanel(panel: PanelName): void;
  setOpenSlot(slot: string | null): void;
  /** Jump to a slot's options in the build panel. */
  editSlot(slot: string): void;
  /** Copy a link to this build, or show it for manual copying if the browser refuses. */
  share(): Promise<void>;
}

const STORAGE_KEY = "armory-bench:build";

function loadInitial(): Build {
  if (typeof window !== "undefined") {
    try {
      const fromHash =
        window.location.hash.length > 1
          ? decodeBuild(window.location.hash)
          : null;
      if (fromHash) return fromHash;
      const saved = window.localStorage.getItem(STORAGE_KEY);
      const fromStore = saved ? decodeBuild(saved) : null;
      if (fromStore) return fromStore;
    } catch {
      // private mode or a sandboxed frame: fall through to the default build
    }
  }
  return defaultBuild("ar15");
}

function persist(build: Build) {
  if (typeof window === "undefined") return;
  const text = encodeBuild(build);
  try {
    window.history.replaceState(null, "", `#${text}`);
  } catch {
    // sandboxed frames may refuse history writes
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, text);
  } catch {
    // storage unavailable
  }
}

let toastId = 0;

export const useStore = create<State>((set, get) => {
  const initial = loadInitial();

  /** Apply a build change: repair it, rebuild the assembly, keep UI state coherent. */
  const commit = (next: Build) => {
    const def = PLATFORMS[next.platform];
    const fixed = def.reconcile(next);
    const assembly = def.assemble(fixed.build);
    const keys = new Set(assembly.parts.map((p) => p.key));
    const { selected, toasts } = get();
    persist(fixed.build);
    set({
      build: fixed.build,
      assembly,
      shareLink: null,
      selected: selected && keys.has(selected) ? selected : null,
      toasts: [
        ...toasts,
        ...fixed.changes.map((text) => ({ id: ++toastId, text })),
      ].slice(-3),
    });
  };

  return {
    build: initial,
    assembly: PLATFORMS[initial.platform].assemble(initial),
    explode: 0,
    selected: null,
    hovered: null,
    isolate: false,
    hidden: {},
    labels: false,
    spin: false,
    beams: false,
    view: { name: "hero", n: 0 },
    focus: null,
    toasts: [],
    panel: "build",
    openSlot: null,
    shareLink: null,
    canShare: true,

    setPlatform(id) {
      if (id === get().build.platform) return;
      set({
        selected: null,
        hovered: null,
        isolate: false,
        hidden: {},
        explode: 0,
        openSlot: null,
      });
      commit(defaultBuild(id));
      set((s) => ({ view: { name: "hero", n: s.view.n + 1 } }));
    },
    setPick(slot, productId) {
      const { build } = get();
      const offsets = { ...build.offsets };
      delete offsets[slot];
      commit({
        ...build,
        picks: { ...build.picks, [slot]: productId },
        offsets,
      });
    },
    setFinish(zone, finishId) {
      const { build } = get();
      commit({ ...build, finishes: { ...build.finishes, [zone]: finishId } });
    },
    nudge(slot, steps) {
      const { build, assembly } = get();
      const part = assembly.parts.find((p) => p.slot === slot && p.travel);
      if (!part?.travel) return;
      const now = Math.max(
        part.travel.min,
        Math.min(part.travel.max, build.offsets[slot] ?? 0)
      );
      const next = Math.max(
        part.travel.min,
        Math.min(part.travel.max, now + steps)
      );
      if (next === now) return;
      commit({ ...build, offsets: { ...build.offsets, [slot]: next } });
    },
    resetBuild() {
      set({ selected: null, isolate: false, hidden: {} });
      commit(defaultBuild(get().build.platform));
    },
    setExplode: (t) => set({ explode: Math.max(0, Math.min(1, t)) }),
    select: (key) =>
      set((s) => ({ selected: key, isolate: key ? s.isolate : false })),
    hover: (key) => set({ hovered: key }),
    setIsolate: (on) => set({ isolate: on }),
    toggleHidden: (key) =>
      set((s) => {
        const hidden = { ...s.hidden };
        if (hidden[key]) delete hidden[key];
        else hidden[key] = true;
        return { hidden };
      }),
    showAll: () => set({ hidden: {}, isolate: false }),
    toggle: (flag) => set((s) => ({ [flag]: !s[flag] }) as Partial<State>),
    setView: (name) => set((s) => ({ view: { name, n: s.view.n + 1 } })),
    focusOn: (key) =>
      set((s) => ({ selected: key, focus: { key, n: (s.focus?.n ?? 0) + 1 } })),
    dismissToast: (id) =>
      set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
    notify: (text) =>
      set((s) => ({
        toasts: [...s.toasts, { id: ++toastId, text }].slice(-3),
      })),
    setPanel: (panel) => set({ panel }),
    setOpenSlot: (openSlot) => set({ openSlot }),
    editSlot: (slot) => set({ panel: "build", openSlot: slot }),
    async share() {
      const url = shareUrl(get().build);
      try {
        await navigator.clipboard.writeText(url);
        set({ shareLink: null });
        get().notify("Link to this build copied.");
      } catch {
        // clipboard blocked (insecure origin or embedded frame): show the link instead
        set({ shareLink: url, panel: "sheet" });
      }
    },
  };
});

if (process.env.NODE_ENV !== "production" && typeof window !== "undefined") {
  // handle for poking at the configurator from the browser console
  (window as unknown as { __bench?: typeof useStore }).__bench = useStore;
}

/** Link that reopens the current build. */
export function shareUrl(build: Build): string {
  const { origin, pathname } = window.location;
  return `${origin}${pathname}#${encodeBuild(build)}`;
}
