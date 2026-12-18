/**
 * Firearms the lookup agent found, kept in this browser.
 *
 * A found firearm is not part of the seeded catalog, so it would vanish on
 * reload and a saved build or share link for it would stop resolving. This
 * store remembers the last few, re-validates them on load (stored data is
 * untrusted input like any other) and registers them with the catalog so
 * `getFirearm` and the browse lists resolve them again.
 */
import { create } from "zustand";
import {
  getFirearm,
  isFoundFirearm,
  registerFirearm,
  unregisterFirearm,
} from "../catalog";
import type { Firearm } from "../contracts";

const KEY = "gunsemble:found";
/** Most found firearms kept; the oldest is dropped first. */
export const MAX_FOUND = 50;

interface FoundState {
  /** Newest first. */
  firearms: Firearm[];
  /** Validate, register and remember a found firearm. Seeded ids and invalid records are ignored. */
  add(f: Firearm): void;
  remove(id: string): void;
  clear(): void;
}

function readStored(): unknown[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function persist(firearms: Firearm[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(firearms));
  } catch {
    // storage full or unavailable: the list still works for this visit
  }
}

/** Register each record; keep only the ones that validate and are not seeded ids. */
function registerAll(rows: readonly unknown[]): Firearm[] {
  const out: Firearm[] = [];
  const seen = new Set<string>();
  for (const row of rows) {
    if (out.length >= MAX_FOUND) break;
    const rawId = (row as { id?: unknown } | null)?.id;
    if (typeof rawId !== "string" || seen.has(rawId)) continue;
    const f = registerFirearm(row);
    if (!f || f.origin !== "agent") continue;
    seen.add(f.id);
    seen.add(f.id);
    out.push(f);
  }
  return out;
}

export const useFound = create<FoundState>((set, get) => {
  const update = (firearms: Firearm[]) => {
    persist(firearms);
    set({ firearms });
  };
  return {
    firearms: [],
    add(f) {
      hydrateFound();
      const registered = registerFirearm(f);
      if (!registered || registered.origin !== "agent") return;
      const rest = get().firearms.filter((x) => x.id !== registered.id);
      const next = [registered, ...rest];
      for (const dropped of next.slice(MAX_FOUND))
        unregisterFirearm(dropped.id);
      update(next.slice(0, MAX_FOUND));
    },
    remove(id) {
      if (isFoundFirearm(id)) unregisterFirearm(id);
      update(get().firearms.filter((x) => x.id !== id));
    },
    clear() {
      for (const f of get().firearms) unregisterFirearm(f.id);
      update([]);
    },
  };
});

let hydrated = false;

/**
 * Load the remembered firearms and register them with the catalog. Safe to
 * call any number of times; only the first call in a browser does anything.
 * Call it before anything resolves a firearm id on the client (the
 * configurator store does, at boot and before opening a firearm or code).
 */
export function hydrateFound(): void {
  if (hydrated || typeof window === "undefined") return;
  hydrated = true;
  // anything added earlier in this visit stays in front and keeps its record
  const current = useFound.getState().firearms;
  const ids = new Set(current.map((f) => f.id));
  const room = Math.max(0, MAX_FOUND - current.length);
  const stored = registerAll(
    readStored().filter(
      (row) => !ids.has(String((row as { id?: unknown })?.id))
    )
  );
  for (const f of stored.slice(room))
    if (getFirearm(f.id) === f) unregisterFirearm(f.id);
  const merged = [...current, ...stored.slice(0, room)];
  useFound.setState({ firearms: merged });
  persist(merged);
}

/** Tests only: forget that hydration ran. */
export function resetFoundHydration(): void {
  hydrated = false;
}
