import { create } from "zustand";
import { getFirearm } from "../catalog";
import { setQualitySource } from "../detail";
import { loadPlatform } from "../platforms";
import type { Assembly, Build, PlatformDef, PlatformId } from "../types";
import { hydrateFound } from "./found";
import { useProfile } from "./profile";
import { baseBuild, decodeBuild, encodeBuild, parseHeader } from "./share";

export type ViewName = "hero" | "right" | "left" | "top" | "front" | "shooter";
export type Quality = "high" | "balanced" | "lite";

interface Toast {
  id: number;
  text: string;
}

const EMPTY: Assembly = { parts: [], notes: [] };

export interface ConfiguratorState {
  /** "loading" while a platform's geometry module is being fetched. */
  status: "loading" | "ready" | "error";
  error: string | null;
  def: PlatformDef | null;
  build: Build | null;
  assembly: Assembly;

  /** 0 = assembled, 1 = fully exploded */
  explode: number;
  /** The explode is being played (the play button by the explode slider). */
  explodePlaying: boolean;
  /** X-ray view: shells around other parts turn to glass. */
  xray: boolean;
  selected: string | null;
  hovered: string | null;
  /** Show only the selected part; everything else becomes a ghost. */
  isolate: boolean;
  hidden: Record<string, boolean>;
  labels: boolean;
  /** Slot markers on the model. */
  markers: boolean;
  spin: boolean;
  /** Lasers and weapon lights switched on. */
  beams: boolean;
  quality: Quality;
  /** Latest camera move asked for by the UI; `n` makes repeats distinct. */
  view: { name: ViewName; n: number };
  focus: { key: string; n: number } | null;
  /** Slot whose options are open in the catalog panel. */
  openSlot: string | null;
  /**
   * Before/after: while set, the viewport shows this build instead of the
   * current one. The current build is untouched.
   */
  preview: { label: string; build: Build; assembly: Assembly } | null;
  toasts: Toast[];

  /** Restore the build from the address bar or the last session, else the default. */
  boot(fallback: { firearmId?: string; platform: PlatformId }): Promise<void>;
  openFirearm(firearmId: string): Promise<void>;
  openPlatform(id: PlatformId): Promise<void>;
  /** Load a share code or saved build. Resolves false if the code is not usable. */
  openCode(code: string): Promise<boolean>;
  /** Share code for the current build. */
  code(): string | null;

  setPick(slot: string, productId: string | null): void;
  setFinish(zone: string, finishId: string): void;
  nudge(slot: string, steps: number): void;
  resetBuild(): void;
  /** Show another build of the same platform in the viewport without adopting it. */
  showPreview(label: string, code: string | null): void;

  setExplode(t: number): void;
  setXray(on: boolean): void;
  select(key: string | null): void;
  hover(key: string | null): void;
  setIsolate(on: boolean): void;
  toggleHidden(key: string): void;
  showAll(): void;
  toggle(flag: "labels" | "spin" | "beams" | "markers"): void;
  setQuality(q: Quality): void;
  setView(name: ViewName): void;
  focusOn(key: string): void;
  setOpenSlot(slot: string | null): void;
  notify(text: string): void;
  dismissToast(id: number): void;
}

const STORAGE_KEY = "gunsemble:build";

/** Start from what the device can likely afford; `?q=` overrides for testing. */
function detectQuality(): Quality {
  if (typeof window === "undefined") return "high";
  const q = new URLSearchParams(window.location.search).get("q");
  if (q === "high" || q === "balanced" || q === "lite") return q;
  // automated browsers usually render in software
  if (navigator.webdriver) return "balanced";
  return window.matchMedia?.("(pointer: coarse)").matches ? "balanced" : "high";
}

/**
 * Each profile on this device keeps its own last-open build; a guest uses the
 * plain key, which is also what a new profile starts from.
 */
function buildKey(): string {
  const id = useProfile.getState().activeId;
  return id ? `${STORAGE_KEY}:${id}` : STORAGE_KEY;
}

function persist(code: string) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(buildKey(), code);
  } catch {
    // storage unavailable (private mode, sandboxed frame)
  }
}

let toastId = 0;
/** Guards against a slow platform load finishing after a newer request. */
let loadSeq = 0;

/**
 * True-size assembly lives in `sizing`, which pulls in three.js. It is loaded
 * together with the platform, so pages that never open a build do not pay
 * for it. Until it has loaded, builds are assembled at the model's own size.
 */
type Sizing = typeof import("./sizing");
let sizing: Sizing | null = null;
const loadSizing = () =>
  sizing
    ? Promise.resolve(sizing)
    : import("./sizing").then((m) => {
        sizing = m;
        return m;
      });
const assembleSized = (def: PlatformDef, build: Build): Assembly =>
  sizing ? sizing.assembleSized(def, build) : def.assemble(build);

export const useStore = create<ConfiguratorState>((set, get) => {
  /** Apply a build change: repair it, rebuild the assembly, keep UI state coherent. */
  const commit = (
    def: PlatformDef,
    next: Build,
    extraToasts: string[] = []
  ) => {
    const fixed = def.reconcile(next);
    // sized to the maker's published dimensions when the catalog holds them
    const assembly = assembleSized(def, fixed.build);
    const keys = new Set(assembly.parts.map((p) => p.key));
    const { selected, toasts } = get();
    persist(encodeBuild(fixed.build, def));
    set({
      status: "ready",
      error: null,
      def,
      build: fixed.build,
      assembly,
      preview: null,
      selected: selected && keys.has(selected) ? selected : null,
      toasts: [
        ...toasts,
        ...[...extraToasts, ...fixed.changes].map((text) => ({
          id: ++toastId,
          text,
        })),
      ].slice(-3),
    });
  };

  /**
   * Load a platform, then run `make` to produce the build to show.
   * "superseded" means a newer request arrived while this one was loading.
   */
  const open = async (
    platform: PlatformId,
    make: (def: PlatformDef) => Build | null
  ): Promise<"ok" | "bad" | "superseded"> => {
    const seq = ++loadSeq;
    const switching = get().def?.id !== platform;
    if (switching) {
      set({
        status: "loading",
        error: null,
        selected: null,
        hovered: null,
        isolate: false,
        hidden: {},
        explode: 0,
        openSlot: null,
        preview: null,
      });
    }
    try {
      const [def] = await Promise.all([loadPlatform(platform), loadSizing()]);
      if (seq !== loadSeq) return "superseded";
      const build = make(def);
      if (!build) {
        if (!get().build)
          set({ status: "error", error: "That build could not be read." });
        else set({ status: "ready" });
        return "bad";
      }
      commit(def, build);
      if (switching) set((s) => ({ view: { name: "hero", n: s.view.n + 1 } }));
      return "ok";
    } catch (e) {
      if (seq !== loadSeq) return "superseded";
      set({
        status: "error",
        error:
          `The 3D model for this platform could not be loaded. ${e instanceof Error ? e.message : ""}`.trim(),
      });
      return "bad";
    }
  };

  /** One boot at a time: React's development double-mount calls it twice. */
  let booting: Promise<void> | null = null;

  return {
    status: "loading",
    error: null,
    def: null,
    build: null,
    assembly: EMPTY,
    explode: 0,
    explodePlaying: false,
    xray: false,
    selected: null,
    hovered: null,
    isolate: false,
    hidden: {},
    labels: false,
    markers: true,
    spin: false,
    beams: false,
    quality: detectQuality(),
    view: { name: "hero", n: 0 },
    focus: null,
    openSlot: null,
    preview: null,
    toasts: [],

    boot(fallback) {
      if (booting) return booting;
      // firearms found by the lookup agent must resolve before any id or code is read
      hydrateFound();
      const run = async () => {
        const candidates: string[] = [];
        if (typeof window !== "undefined") {
          const params = new URLSearchParams(window.location.search);
          const fromQuery = params.get("build");
          if (fromQuery) candidates.push(fromQuery);
          // the hash carries a build too, unless it is one of the app's view names
          const hash = window.location.hash.replace(/^#/, "");
          if (hash.includes(";") || parseHeader(hash)) candidates.push(hash);
          try {
            const saved =
              window.localStorage.getItem(buildKey()) ??
              window.localStorage.getItem(STORAGE_KEY);
            if (saved) candidates.push(saved);
          } catch {
            // storage unavailable
          }
        }
        for (const code of candidates) {
          const header = parseHeader(code);
          if (!header) continue;
          const result = await open(header.platform, (def) =>
            decodeBuild(code, def)
          );
          // loaded, or the customer has already moved on to something else
          if (result !== "bad") return;
        }
        if (fallback.firearmId && getFirearm(fallback.firearmId)) {
          await get().openFirearm(fallback.firearmId);
        } else {
          await get().openPlatform(fallback.platform);
        }
      };
      booting = run().finally(() => {
        booting = null;
      });
      return booting;
    },

    async openFirearm(firearmId) {
      hydrateFound();
      const firearm = getFirearm(firearmId);
      if (!firearm) return;
      await open(firearm.platform, (def) => baseBuild(def, firearm.id));
    },
    async openPlatform(id) {
      await open(id, (def) => baseBuild(def, null));
    },
    async openCode(code) {
      hydrateFound();
      const header = parseHeader(code);
      if (!header) return false;
      return (
        (await open(header.platform, (def) => decodeBuild(code, def))) === "ok"
      );
    },
    code() {
      const { build, def } = get();
      return build && def ? encodeBuild(build, def) : null;
    },

    setPick(slot, productId) {
      const { build, def } = get();
      if (!build || !def) return;
      const offsets = { ...build.offsets };
      delete offsets[slot];
      commit(def, {
        ...build,
        picks: { ...build.picks, [slot]: productId },
        offsets,
      });
    },
    setFinish(zone, finishId) {
      const { build, def } = get();
      if (!build || !def) return;
      commit(def, {
        ...build,
        finishes: { ...build.finishes, [zone]: finishId },
      });
    },
    nudge(slot, steps) {
      const { build, def, assembly } = get();
      if (!build || !def) return;
      const part = assembly.parts.find((p) => p.slot === slot && p.travel);
      if (!part?.travel) return;
      const clamp = (n: number) =>
        Math.max(part.travel?.min ?? 0, Math.min(part.travel?.max ?? 0, n));
      const now = clamp(build.offsets[slot] ?? 0);
      const next = clamp(now + steps);
      if (next === now) return;
      commit(def, { ...build, offsets: { ...build.offsets, [slot]: next } });
    },
    resetBuild() {
      const { build, def } = get();
      if (!build || !def) return;
      set({ selected: null, isolate: false, hidden: {}, explode: 0 });
      commit(def, baseBuild(def, build.firearmId));
    },
    showPreview(label, code) {
      const { def } = get();
      if (!def || code === null) {
        set({ preview: null });
        return;
      }
      const build = decodeBuild(code, def);
      if (!build) {
        get().notify(
          "That build is for a different firearm, so it cannot be shown side by side here."
        );
        return;
      }
      set({
        preview: { label, build, assembly: assembleSized(def, build) },
        selected: null,
      });
    },

    setExplode: (t) => set({ explode: Math.max(0, Math.min(1, t)) }),
    setXray: (on) => set({ xray: on }),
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
    toggle: (flag) =>
      set((s) => ({ [flag]: !s[flag] }) as Partial<ConfiguratorState>),
    setQuality: (quality) => set({ quality }),
    setView: (name) => set((s) => ({ view: { name, n: s.view.n + 1 } })),
    focusOn: (key) =>
      set((s) => ({ selected: key, focus: { key, n: (s.focus?.n ?? 0) + 1 } })),
    setOpenSlot: (openSlot) => set({ openSlot }),
    notify: (text) =>
      set((s) => ({
        toasts: [...s.toasts, { id: ++toastId, text }].slice(-3),
      })),
    dismissToast: (id) =>
      set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
  };
});

// geometry and surface maps size their work by the quality tier
setQualitySource(() => useStore.getState().quality);

/** What the viewport is showing: the before/after preview if one is up, else the build. */
export const selectShown = (s: ConfiguratorState) =>
  s.preview ?? { label: "", build: s.build, assembly: s.assembly };

if (process.env.NODE_ENV !== "production" && typeof window !== "undefined") {
  // handle for poking at the configurator from the browser console and test scripts
  (window as unknown as { __gunsemble?: typeof useStore }).__gunsemble =
    useStore;
}
