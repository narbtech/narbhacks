import { z } from "zod";
import { create } from "zustand";
import { SavedBuild } from "../contracts";
import { useStore } from "./store";

const KEY = "gunsemble:library";

function load(): SavedBuild[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    // stored data is untrusted input like any other: drop anything malformed
    const parsed = z.array(SavedBuild).safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : [];
  } catch {
    return [];
  }
}

function persist(builds: SavedBuild[]) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(builds));
  } catch {
    // storage full or unavailable: the list still works for this visit
  }
}

const newId = () =>
  `b${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

interface LibraryState {
  builds: SavedBuild[];
  /** Save the current configurator build. Returns null when there is nothing to save. */
  save(name: string, thumbnail?: string): SavedBuild | null;
  /** Replace a saved build's contents with the current configurator build. */
  overwrite(id: string, thumbnail?: string): void;
  rename(id: string, name: string): void;
  duplicate(id: string): SavedBuild | null;
  remove(id: string): void;
  /** Load a saved build into the configurator. */
  restore(id: string): Promise<boolean>;
}

/** Saved builds, kept in this browser. No account needed. */
export const useLibrary = create<LibraryState>((set, get) => {
  const update = (builds: SavedBuild[]) => {
    persist(builds);
    set({ builds });
  };
  return {
    builds: load(),
    save(name, thumbnail) {
      const code = useStore.getState().code();
      const build = useStore.getState().build;
      if (!code || !build) return null;
      const now = new Date().toISOString();
      const saved: SavedBuild = {
        id: newId(),
        name: name.trim().slice(0, 60) || "Untitled build",
        code,
        firearmId: build.firearmId,
        createdAt: now,
        updatedAt: now,
        thumbnail,
      };
      update([saved, ...get().builds].slice(0, 40));
      return saved;
    },
    overwrite(id, thumbnail) {
      const code = useStore.getState().code();
      const build = useStore.getState().build;
      if (!code || !build) return;
      update(
        get().builds.map((b) =>
          b.id === id
            ? {
                ...b,
                code,
                firearmId: build.firearmId,
                thumbnail: thumbnail ?? b.thumbnail,
                updatedAt: new Date().toISOString(),
              }
            : b
        )
      );
    },
    rename(id, name) {
      const clean = name.trim().slice(0, 60);
      if (!clean) return;
      update(
        get().builds.map((b) => (b.id === id ? { ...b, name: clean } : b))
      );
    },
    duplicate(id) {
      const source = get().builds.find((b) => b.id === id);
      if (!source) return null;
      const now = new Date().toISOString();
      const copy: SavedBuild = {
        ...source,
        id: newId(),
        name: `${source.name} copy`.slice(0, 60),
        createdAt: now,
        updatedAt: now,
      };
      update([copy, ...get().builds].slice(0, 40));
      return copy;
    },
    remove(id) {
      update(get().builds.filter((b) => b.id !== id));
    },
    restore(id) {
      const saved = get().builds.find((b) => b.id === id);
      if (!saved) return Promise.resolve(false);
      return useStore.getState().openCode(saved.code);
    },
  };
});
