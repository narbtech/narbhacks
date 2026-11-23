import { create } from "zustand";
import type { SavedBuild } from "../contracts";
import { useProfile } from "./profile";
import { MAX_BUILDS, readBuilds, writeBuilds } from "./storage";
import { useStore } from "./store";

/** The build marked as the dream build, if there is one. */
export const dreamBuild = (builds: readonly SavedBuild[]) =>
  builds.find((b) => b.dream) ?? null;

/** The same builds with the dream build first; the rest keep their order. */
export const dreamFirst = (builds: readonly SavedBuild[]): SavedBuild[] => [
  ...builds.filter((b) => b.dream),
  ...builds.filter((b) => !b.dream),
];

/** Whose builds these are: the active profile, or null for the guest. */
const scope = () => useProfile.getState().activeId;

/** Trim to the most builds kept, dropping the oldest ordinary ones before the dream build. */
function keep(builds: SavedBuild[]): SavedBuild[] {
  if (builds.length <= MAX_BUILDS) return builds;
  const dream = builds.find((b) => b.dream);
  const cut = builds.slice(0, MAX_BUILDS);
  if (!dream || cut.includes(dream)) return cut;
  return [...cut.slice(0, MAX_BUILDS - 1), dream];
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
  /** Mark one build as the dream build (it replaces the one before), or pass null to clear it. */
  setDream(id: string | null): void;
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
      update(keep([saved, ...get().builds]));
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
        // there is one dream build; a copy of it is an ordinary build
        dream: undefined,
      };
      update(keep([copy, ...get().builds]));
      return copy;
    },
    remove(id) {
      update(get().builds.filter((b) => b.id !== id));
    },
    setDream(id) {
      update(
        get().builds.map((b) => {
          const { dream: _was, ...rest } = b;
          return b.id === id ? { ...rest, dream: true } : rest;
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
