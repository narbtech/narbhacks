import { create } from "zustand";
import type { SavedBuild } from "../contracts";
import { useProfile } from "./profile";
import { MAX_BUILDS, readBuilds, writeBuilds } from "./storage";
import { useStore } from "./store";

export type BuildStatus = NonNullable<SavedBuild["status"]>;
export type BuildFilter = "all" | BuildStatus;

/** The builds a filter shows, in their saved order. */
export const filterBuilds = (
  builds: readonly SavedBuild[],
  filter: BuildFilter
): SavedBuild[] =>
  filter === "all" ? [...builds] : builds.filter((b) => b.status === filter);

/** How many builds carry each status. */
export const countBuilds = (builds: readonly SavedBuild[]) => ({
  all: builds.length,
  dream: builds.filter((b) => b.status === "dream").length,
  owned: builds.filter((b) => b.status === "owned").length,
});

/** Whose builds these are: the active profile, or null for the guest. */
const scope = () => useProfile.getState().activeId;

const newId = () =>
  `b${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

interface LibraryState {
  builds: SavedBuild[];
  /** Save the current configurator build. Returns null when there is nothing to save. */
  save(
    name: string,
    thumbnail?: string,
    status?: BuildStatus
  ): SavedBuild | null;
  /** Replace a saved build's contents with the current configurator build. */
  overwrite(id: string, thumbnail?: string): void;
  rename(id: string, name: string): void;
  duplicate(id: string): SavedBuild | null;
  remove(id: string): void;
  /** Say whether a build is a dream build or one the owner has; null clears it. */
  setStatus(id: string, status: BuildStatus | null): void;
  /** Load a saved build into the configurator. */
  restore(id: string): Promise<boolean>;
}

/**
 * Saved builds, kept in this browser. No account needed.
 *
 * `builds` is the active profile's set (or the guest's). It reloads whenever
 * the active profile changes; see `state/profile.ts` and `state/storage.ts`.
 */
export const useLibrary = create<LibraryState>((set, get) => {
  const update = (builds: SavedBuild[]) => {
    if (!writeBuilds(scope(), builds))
      useProfile.setState({ storageOk: false });
    set({ builds });
  };
  const api: LibraryState = {
    builds: readBuilds(scope()),
    save(name, thumbnail, status) {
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
        ...(status ? { status } : {}),
      };
      update([saved, ...get().builds].slice(0, MAX_BUILDS));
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
      update([copy, ...get().builds].slice(0, MAX_BUILDS));
      return copy;
    },
    remove(id) {
      update(get().builds.filter((b) => b.id !== id));
    },
    setStatus(id, status) {
      update(
        get().builds.map((b) => {
          if (b.id !== id) return b;
          const { status: _was, ...rest } = b;
          return status ? { ...rest, status } : rest;
        })
      );
    },
    restore(id) {
      const saved = get().builds.find((b) => b.id === id);
      if (!saved) return Promise.resolve(false);
      return useStore.getState().openCode(saved.code);
    },
  };
  // switching, creating, deleting or importing a profile changes which set is shown
  useProfile.subscribe((state, prev) => {
    if (state.activeId !== prev.activeId || state.rev !== prev.rev)
      set({ builds: readBuilds(state.activeId) });
  });
  return api;
});
