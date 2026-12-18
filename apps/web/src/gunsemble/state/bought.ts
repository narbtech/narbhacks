import { create } from "zustand";
import { useProfile } from "./profile";
import { type Scope, storage } from "./storage";

/**
 * What a person has told Gunsemble they already bought.
 *
 * This only records what the customer says. Gunsemble takes no orders and
 * cannot know a purchase happened, so nothing here is ever set from a link
 * click or a seller's reply: only from the person's own "Bought" toggle.
 *
 * Kept on this device for the active profile (or the guest), the same way
 * saved builds are. A part is bought whichever build shows it; a firearm is
 * keyed `firearm:<id>`.
 */
export const MAX_BOUGHT = 300;

/** A part is keyed by its product id, so every build that fits it shows it as bought. */
export const partKey = (productId: string) => productId;
export const firearmKey = (firearmId: string) => `firearm:${firearmId}`;

const GUEST_KEY = "gunsemble:bought";
export const boughtKey = (scope: Scope) =>
  scope ? `${GUEST_KEY}:${scope}` : GUEST_KEY;

/** Stored data is untrusted input: keep the strings, drop the rest. */
export function parseBought(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const out = value.filter(
    (v): v is string => typeof v === "string" && v.length > 0 && v.length < 120
  );
  return [...new Set(out)].slice(0, MAX_BOUGHT);
}

export function readBought(scope: Scope): string[] {
  const raw = storage().get(boughtKey(scope));
  if (!raw) return [];
  try {
    return parseBought(JSON.parse(raw));
  } catch {
    return [];
  }
}

const scope = (): Scope => useProfile.getState().activeId;

interface BoughtState {
  /** Keys the active profile marked as bought. */
  keys: string[];
  has(key: string): boolean;
  toggle(key: string): void;
  /** Read the active profile's set again from storage. */
  reload(): void;
}

export const useBought = create<BoughtState>((set, get) => ({
  keys: readBought(scope()),
  has: (key) => get().keys.includes(key),
  toggle(key) {
    const have = get().keys;
    const keys = have.includes(key)
      ? have.filter((k) => k !== key)
      : [...have, key].slice(-MAX_BOUGHT);
    if (!storage().set(boughtKey(scope()), JSON.stringify(keys)))
      useProfile.setState({ storageOk: false });
    set({ keys });
  },
  reload: () => set({ keys: readBought(scope()) }),
}));

// switching, creating, deleting or importing a profile changes which set is shown
useProfile.subscribe((state, prev) => {
  if (state.activeId !== prev.activeId || state.rev !== prev.rev)
    useBought.getState().reload();
  // a deleted profile takes what it marked with it
  for (const p of prev.profiles)
    if (!state.profiles.some((q) => q.id === p.id))
      storage().remove(boughtKey(p.id));
});
