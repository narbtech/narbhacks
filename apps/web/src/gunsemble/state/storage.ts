/**
 * Where profiles and saved builds are kept.
 *
 * Everything the profile feature remembers goes through this one small
 * interface. The only implementation today is this browser's localStorage, so
 * data lives on this device. A real account system would supply another
 * implementation (reads and writes against a server) and call `setStorage`.
 */
import { SavedBuild } from "../contracts";

export interface KeyValueStorage {
  get(key: string): string | null;
  /** False when the value could not be kept (storage full, blocked or missing). */
  set(key: string, value: string): boolean;
  remove(key: string): void;
  /** Whether a value written now would survive a reload. */
  available(): boolean;
}

const PROBE = "gunsemble:probe";

/** localStorage, looked up on every call so a blocked or missing one never throws. */
export const localStorageAdapter: KeyValueStorage = {
  get(key) {
    try {
      if (typeof window === "undefined") return null;
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key, value) {
    try {
      if (typeof window === "undefined") return false;
      window.localStorage.setItem(key, value);
      return true;
    } catch {
      return false;
    }
  },
  remove(key) {
    try {
      if (typeof window === "undefined") return;
      window.localStorage.removeItem(key);
    } catch {
      // nothing to remove from
    }
  },
  available() {
    try {
      if (typeof window === "undefined") return false;
      window.localStorage.setItem(PROBE, "1");
      window.localStorage.removeItem(PROBE);
      return true;
    } catch {
      return false;
    }
  },
};

let current: KeyValueStorage = localStorageAdapter;
export const storage = (): KeyValueStorage => current;
/** Swap the storage backend (an account system, or an in-memory one in tests). */
export function setStorage(next: KeyValueStorage): void {
  current = next;
}

/** Whose saved builds: a profile id, or null for the guest set. */
export type Scope = string | null;

/** The guest set keeps the key the library has always used, so nothing moves. */
const GUEST_BUILDS_KEY = "gunsemble:library";
export const PROFILES_KEY = "gunsemble:profiles";
export const buildsKey = (scope: Scope) =>
  scope ? `${GUEST_BUILDS_KEY}:${scope}` : GUEST_BUILDS_KEY;

/** Most saved builds kept per profile (and for the guest). */
export const MAX_BUILDS = 40;

/** Stored data is untrusted input like any other: keep the entries that parse, drop the rest. */
export function parseBuilds(value: unknown): SavedBuild[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const out: SavedBuild[] = [];
  for (const raw of value) {
    // an earlier version kept one pinned build as `dream: true`
    const item =
      raw && typeof raw === "object" && raw.dream === true && !raw.status
        ? { ...raw, status: "dream" }
        : raw;
    const parsed = SavedBuild.safeParse(item);
    if (!parsed.success || seen.has(parsed.data.id)) continue;
    seen.add(parsed.data.id);
    out.push(parsed.data);
  }
  return out.slice(0, MAX_BUILDS);
}

export function readBuilds(scope: Scope): SavedBuild[] {
  const raw = storage().get(buildsKey(scope));
  if (!raw) return [];
  try {
    return parseBuilds(JSON.parse(raw));
  } catch {
    return [];
  }
}

/** Returns false when the write did not stick. */
export function writeBuilds(scope: Scope, builds: SavedBuild[]): boolean {
  if (builds.length === 0 && scope === null) {
    storage().remove(buildsKey(scope));
    return true;
  }
  return storage().set(buildsKey(scope), JSON.stringify(builds));
}

export function removeBuilds(scope: Scope): void {
  storage().remove(buildsKey(scope));
}
