import { create } from "zustand";

const KEY = "gunsemble:ship-to";

function load(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const v = window.localStorage.getItem(KEY);
    return v && /^[A-Z]{2}$/.test(v) ? v : null;
  } catch {
    return null;
  }
}

interface SessionState {
  /** Two-letter state the customer would have things shipped to, for ship-to checks. */
  shipToState: string | null;
  setShipToState(code: string | null): void;
}

export const useSession = create<SessionState>((set) => ({
  shipToState: load(),
  setShipToState(code) {
    const clean = code && /^[A-Z]{2}$/.test(code) ? code : null;
    try {
      if (clean) window.localStorage.setItem(KEY, clean);
      else window.localStorage.removeItem(KEY);
    } catch {
      // storage unavailable
    }
    set({ shipToState: clean });
  },
}));
