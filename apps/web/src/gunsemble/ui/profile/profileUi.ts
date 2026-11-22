import { create } from "zustand";

export type ProfileDialogName =
  | "create"
  | "edit"
  | "switch"
  | "builds"
  | "favourites"
  | "data"
  | null;

interface ProfileUi {
  dialog: ProfileDialogName;
  open(dialog: Exclude<ProfileDialogName, null>): void;
  close(): void;
  /** A short message shown at the top of the page for a few seconds. */
  toast: { id: number; text: string } | null;
  say(text: string): void;
  dismissToast(): void;
  /** The one-time offer to keep builds under a name. */
  offer: boolean;
  setOffer(open: boolean): void;
}

let toastId = 0;

/** Which profile dialog is open, and the profile messages. UI state only; nothing here is stored. */
export const useProfileUi = create<ProfileUi>((set) => ({
  dialog: null,
  open: (dialog) => set({ dialog, offer: false }),
  close: () => set({ dialog: null }),
  toast: null,
  say: (text) => set({ toast: { id: ++toastId, text } }),
  dismissToast: () => set({ toast: null }),
  offer: false,
  setOffer: (offer) => set({ offer }),
}));
