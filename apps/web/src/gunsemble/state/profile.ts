/**
 * Profiles: who is using this browser, and what they have kept.
 *
 * A profile is a name, an avatar, a few preferences and some favourites. It
 * lives in this browser on this device and is not an account: there is no
 * password, nothing is sent anywhere and nothing follows the person to another
 * device. Export and import (a JSON file) is how data moves.
 *
 * Nobody has to make one. A person with no active profile is a guest; the
 * guest's saved builds and favourites are kept on the device too, and creating
 * a profile can take them along.
 *
 * Saved builds are stored per scope (see `storage.ts`) and read through
 * `state/library.ts`. This store only decides which scope is active.
 */
import { z } from "zod";
import { create } from "zustand";
import type { SavedBuild } from "../contracts";
import { US_STATES } from "../discovery/shipping";
import {
  MAX_BUILDS,
  PROFILES_KEY,
  parseBuilds,
  readBuilds,
  removeBuilds,
  type Scope,
  storage,
  writeBuilds,
} from "./storage";

export const MAX_PROFILES = 12;
export const MAX_RECENT = 12;
const MAX_FAVOURITES = 100;

/** Avatar colours. Names are shown next to the swatches so colour is never the only signal. */
export const PROFILE_COLORS = [
  { value: "#2e9bff", name: "Blue" },
  { value: "#22c3b0", name: "Teal" },
  { value: "#62c26b", name: "Green" },
  { value: "#e2a93b", name: "Amber" },
  { value: "#f0813f", name: "Orange" },
  { value: "#e6604f", name: "Red" },
  { value: "#e072a4", name: "Pink" },
  { value: "#9482f2", name: "Violet" },
] as const;

const isoDate = z.string().min(1).max(40);
const idList = (max: number) =>
  z
    .array(z.string().min(1).max(120))
    .transform((a) => [...new Set(a)].slice(0, max))
    .catch([]);

/** What a person has collected; kept for each profile and for the guest. */
const Memory = z.object({
  favouriteFirearms: idList(MAX_FAVOURITES),
  favouriteMakers: idList(MAX_FAVOURITES),
  /** Firearm ids, newest first. */
  recent: idList(MAX_RECENT),
});
export type Memory = z.infer<typeof Memory>;
const emptyMemory = (): Memory => ({
  favouriteFirearms: [],
  favouriteMakers: [],
  recent: [],
});

export const Prefs = z.object({
  view: z.enum(["simple", "detailed"]).catch("simple"),
  units: z.enum(["imperial", "metric"]).catch("imperial"),
  /** Show the tutorial again the next time the configurator opens. */
  replayTutorial: z.boolean().catch(false),
});
export type Prefs = z.infer<typeof Prefs>;
const defaultPrefs = (): Prefs => ({
  view: "simple",
  units: "imperial",
  replayTutorial: false,
});

const StateCode = z
  .string()
  .refine((c) => US_STATES.some((s) => s.code === c))
  .nullable()
  .catch(null);

export const Profile = z
  .object({
    id: z.string().min(1).max(60),
    name: z.string().trim().min(1).max(40),
    color: z
      .string()
      .regex(/^#[0-9a-fA-F]{6}$/)
      .catch(PROFILE_COLORS[0].value),
    homeState: StateCode,
    /** Optional. Kept only on this device and used for nothing. */
    email: z.string().max(120).optional().catch(undefined),
    prefs: Prefs.catch(defaultPrefs()),
    createdAt: isoDate,
    lastSeenAt: isoDate,
  })
  .and(Memory);
export type Profile = z.infer<typeof Profile>;

const Stored = z.object({
  version: z.literal(1),
  activeId: z.string().nullable().catch(null),
  profiles: z.array(z.unknown()).catch([]),
  guest: Memory.catch(emptyMemory()),
  offerDismissed: z.boolean().catch(false),
});

/** The file a person saves to keep or move a profile. */
export const ProfileExport = z.object({
  app: z.literal("gunsemble"),
  kind: z.literal("profile-export"),
  version: z.literal(1),
  exportedAt: isoDate,
  /** Null for a guest's builds and favourites. */
  profile: Profile.nullable(),
  guest: Memory.optional(),
  builds: z.array(z.unknown()),
});
export type ProfileExport = {
  app: "gunsemble";
  kind: "profile-export";
  version: 1;
  exportedAt: string;
  profile: Profile | null;
  guest?: Memory;
  builds: SavedBuild[];
};

export type ImportResult =
  | { ok: true; profileId: string | null; name: string | null; builds: number }
  | { ok: false; error: string };

export interface CreateInput {
  name: string;
  color?: string;
  homeState?: string | null;
  email?: string;
  /** Move the guest's saved builds and favourites into the new profile. */
  adoptGuest?: boolean;
}

export type ProfilePatch = Partial<
  Pick<Profile, "name" | "color" | "homeState" | "email">
> & { prefs?: Partial<Prefs> };

interface ProfileState {
  /** False until the stored profiles have been read (they are read in the browser only). */
  hydrated: boolean;
  profiles: Profile[];
  /** Null means guest. */
  activeId: Scope;
  guest: Memory;
  /** The person said "Not now" to the offer to keep builds under a name. */
  offerDismissed: boolean;
  /** Whether what is written now will still be there after a reload. */
  storageOk: boolean;
  /** Bumped when the saved builds of the active scope may have changed on disk. */
  rev: number;

  /** Read everything again from storage. */
  reload(): void;
  /** Read storage once; safe to call often. */
  hydrate(): void;
  create(input: CreateInput): Profile | null;
  update(id: string, patch: ProfilePatch): void;
  switchTo(id: string): void;
  signOut(): void;
  /** Delete a profile and only its saved builds. */
  remove(id: string): void;
  dismissOffer(): void;
  toggleFavouriteFirearm(firearmId: string): void;
  toggleFavouriteMaker(maker: string): void;
  noteRecent(firearmId: string): void;
  /** The one-shot tutorial replay: true once if the active profile asked for it. */
  consumeTutorialReplay(): boolean;
  exportData(scope?: Scope): ProfileExport;
  importData(text: string): ImportResult;
}

const newId = () =>
  `p${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
const now = () => new Date().toISOString();
const clean = (name: string) => name.replace(/\s+/g, " ").trim().slice(0, 40);
const toggled = (list: string[], id: string, max: number) =>
  list.includes(id)
    ? list.filter((x) => x !== id)
    : [id, ...list].slice(0, max);

function readStored(): Pick<
  ProfileState,
  "profiles" | "activeId" | "guest" | "offerDismissed"
> {
  const empty = {
    profiles: [] as Profile[],
    activeId: null,
    guest: emptyMemory(),
    offerDismissed: false,
  };
  const raw = storage().get(PROFILES_KEY);
  if (!raw) return empty;
  try {
    const parsed = Stored.safeParse(JSON.parse(raw));
    if (!parsed.success) return empty;
    const seen = new Set<string>();
    const profiles: Profile[] = [];
    for (const item of parsed.data.profiles) {
      const p = Profile.safeParse(item);
      if (!p.success || seen.has(p.data.id)) continue;
      seen.add(p.data.id);
      profiles.push(p.data);
    }
    const activeId = profiles.some((p) => p.id === parsed.data.activeId)
      ? parsed.data.activeId
      : null;
    return {
      profiles: profiles.slice(0, MAX_PROFILES),
      activeId,
      guest: parsed.data.guest,
      offerDismissed: parsed.data.offerDismissed,
    };
  } catch {
    return empty;
  }
}

export const useProfile = create<ProfileState>((set, get) => {
  /** Write the profile list. A failed write is noted so the interface can say so. */
  const save = (
    next: Pick<
      ProfileState,
      "profiles" | "activeId" | "guest" | "offerDismissed"
    >
  ) => {
    const ok = storage().set(
      PROFILES_KEY,
      JSON.stringify({ version: 1, ...next })
    );
    set({ ...next, storageOk: ok });
    return ok;
  };
  const current = () => {
    const { profiles, activeId, guest, offerDismissed } = get();
    return { profiles, activeId, guest, offerDismissed };
  };
  const bump = () => set((s) => ({ rev: s.rev + 1 }));
  const markBuildsWrite = (ok: boolean) => {
    if (!ok) set({ storageOk: false });
  };

  /** Change the memory (favourites, recent) of the active profile or the guest. */
  const editMemory = (fn: (m: Memory) => Memory) => {
    const { profiles, activeId, guest } = current();
    if (activeId === null) {
      save({ ...current(), guest: fn(guest) });
      return;
    }
    save({
      ...current(),
      profiles: profiles.map((p) =>
        p.id === activeId ? { ...p, ...fn(p) } : p
      ),
    });
  };

  return {
    hydrated: false,
    profiles: [],
    activeId: null,
    guest: emptyMemory(),
    offerDismissed: false,
    storageOk: true,
    rev: 0,

    reload() {
      const stored = readStored();
      // a returning person: note the visit
      const touched = stored.activeId
        ? stored.profiles.map((p) =>
            p.id === stored.activeId ? { ...p, lastSeenAt: now() } : p
          )
        : stored.profiles;
      set((s) => ({
        ...stored,
        profiles: touched,
        hydrated: true,
        storageOk: storage().available(),
        rev: s.rev + 1,
      }));
    },
    hydrate() {
      if (!get().hydrated) get().reload();
    },

    create(input) {
      const name = clean(input.name);
      if (!name || get().profiles.length >= MAX_PROFILES) return null;
      const stamp = now();
      const parsed = Profile.safeParse({
        id: newId(),
        name,
        color: input.color,
        homeState: input.homeState ?? null,
        email: input.email?.trim() || undefined,
        prefs: defaultPrefs(),
        createdAt: stamp,
        lastSeenAt: stamp,
        ...(input.adoptGuest ? get().guest : emptyMemory()),
      });
      if (!parsed.success) return null;
      const profile = parsed.data;
      // copy the guest's builds first and clear them only once the copy is safe
      let guest = get().guest;
      if (input.adoptGuest) {
        const guestBuilds = readBuilds(null);
        const ok = writeBuilds(profile.id, guestBuilds);
        markBuildsWrite(ok);
        if (ok) removeBuilds(null);
        guest = ok ? emptyMemory() : guest;
      }
      save({
        profiles: [...get().profiles, profile],
        activeId: profile.id,
        guest,
        // someone who made a profile does not need the offer again
        offerDismissed: true,
      });
      bump();
      return profile;
    },

    update(id, patch) {
      const { profiles } = current();
      const target = profiles.find((p) => p.id === id);
      if (!target) return;
      const { prefs, ...rest } = patch;
      const merged = Profile.safeParse({
        ...target,
        ...rest,
        name: rest.name === undefined ? target.name : clean(rest.name),
        email:
          rest.email === undefined
            ? target.email
            : rest.email.trim() || undefined,
        prefs: { ...target.prefs, ...prefs },
      });
      if (!merged.success) return;
      save({
        ...current(),
        profiles: profiles.map((p) => (p.id === id ? merged.data : p)),
      });
    },

    switchTo(id) {
      const { profiles, activeId } = current();
      if (id === activeId || !profiles.some((p) => p.id === id)) return;
      save({
        ...current(),
        activeId: id,
        profiles: profiles.map((p) =>
          p.id === id ? { ...p, lastSeenAt: now() } : p
        ),
      });
      bump();
    },

    signOut() {
      if (get().activeId === null) return;
      save({ ...current(), activeId: null });
      bump();
    },

    remove(id) {
      const { profiles, activeId } = current();
      if (!profiles.some((p) => p.id === id)) return;
      removeBuilds(id);
      // and the build it last had open (kept by the configurator store)
      storage().remove(`gunsemble:build:${id}`);
      save({
        ...current(),
        profiles: profiles.filter((p) => p.id !== id),
        activeId: activeId === id ? null : activeId,
      });
      bump();
    },

    dismissOffer() {
      save({ ...current(), offerDismissed: true });
    },

    toggleFavouriteFirearm(firearmId) {
      editMemory((m) => ({
        ...m,
        favouriteFirearms: toggled(
          m.favouriteFirearms,
          firearmId,
          MAX_FAVOURITES
        ),
      }));
    },
    toggleFavouriteMaker(maker) {
      editMemory((m) => ({
        ...m,
        favouriteMakers: toggled(m.favouriteMakers, maker, MAX_FAVOURITES),
      }));
    },
    noteRecent(firearmId) {
      const { profiles, activeId, guest } = current();
      const m =
        activeId === null
          ? guest
          : (profiles.find((p) => p.id === activeId) ?? guest);
      if (m.recent[0] === firearmId) return;
      editMemory((x) => ({
        ...x,
        recent: [firearmId, ...x.recent.filter((r) => r !== firearmId)].slice(
          0,
          MAX_RECENT
        ),
      }));
    },

    consumeTutorialReplay() {
      const { profiles, activeId } = current();
      const active = profiles.find((p) => p.id === activeId);
      if (!active?.prefs.replayTutorial) return false;
      get().update(active.id, { prefs: { replayTutorial: false } });
      return true;
    },

    exportData(scope) {
      const target = scope === undefined ? get().activeId : scope;
      const profile = get().profiles.find((p) => p.id === target) ?? null;
      return {
        app: "gunsemble",
        kind: "profile-export",
        version: 1,
        exportedAt: now(),
        profile,
        guest: profile ? undefined : get().guest,
        builds: readBuilds(profile ? profile.id : null),
      };
    },

    importData(text) {
      if (text.length > 8_000_000)
        return {
          ok: false,
          error: "That file is too large to be a profile export.",
        };
      let json: unknown;
      try {
        json = JSON.parse(text);
      } catch {
        return {
          ok: false,
          error: "That file is not a Gunsemble profile export.",
        };
      }
      const parsed = ProfileExport.safeParse(json);
      if (!parsed.success)
        return {
          ok: false,
          error: "That file is not a Gunsemble profile export.",
        };
      const file = parsed.data;
      const incoming = parseBuilds(file.builds);

      if (file.profile === null) {
        // guest export: merge into whoever is using the browser now
        const scope = get().activeId;
        const have = readBuilds(scope);
        const ids = new Set(have.map((b) => b.id));
        const merged = [
          ...have,
          ...incoming.filter((b) => !ids.has(b.id)),
        ].slice(0, MAX_BUILDS);
        markBuildsWrite(writeBuilds(scope, merged));
        const guest = file.guest;
        if (guest)
          editMemory((m) => ({
            favouriteFirearms: [
              ...new Set([...m.favouriteFirearms, ...guest.favouriteFirearms]),
            ].slice(0, MAX_FAVOURITES),
            favouriteMakers: [
              ...new Set([...m.favouriteMakers, ...guest.favouriteMakers]),
            ].slice(0, MAX_FAVOURITES),
            recent: m.recent,
          }));
        bump();
        return {
          ok: true,
          profileId: scope,
          name: null,
          builds: merged.length - have.length,
        };
      }

      if (get().profiles.length >= MAX_PROFILES)
        return {
          ok: false,
          error: `This device already has ${MAX_PROFILES} profiles. Delete one first.`,
        };
      const taken = get().profiles.some((p) => p.id === file.profile?.id);
      const profile: Profile = {
        ...file.profile,
        id: taken ? newId() : file.profile.id,
        lastSeenAt: now(),
      };
      markBuildsWrite(writeBuilds(profile.id, incoming));
      save({
        ...current(),
        profiles: [...get().profiles, profile],
        activeId: profile.id,
      });
      bump();
      return {
        ok: true,
        profileId: profile.id,
        name: profile.name,
        builds: incoming.length,
      };
    },
  };
});

/** The active profile, or null for a guest. */
export const selectActive = (s: ProfileState): Profile | null =>
  s.profiles.find((p) => p.id === s.activeId) ?? null;

/** Favourites and recent for whoever is active (a profile, or the guest). */
export const selectMemory = (s: ProfileState): Memory =>
  selectActive(s) ?? s.guest;

/** Read storage in the browser as soon as this module loads there. */
if (typeof window !== "undefined") useProfile.getState().hydrate();
