"use client";

import { create } from "zustand";
import {
  type BotTurn,
  type Message,
  openingTurn,
} from "../../assistant/finder";

export interface ChatMessage extends Message {
  id: number;
}

const KEY = "gunsemble:chat:v1";
/** Turns kept for the next page load in this tab. */
const KEEP = 8;

function opening(): ChatMessage {
  const turn = openingTurn();
  return { id: 0, from: "bot", text: turn.text, turn };
}

const isTurn = (t: unknown): t is BotTurn =>
  !!t &&
  typeof t === "object" &&
  Array.isArray((t as BotTurn).cards) &&
  Array.isArray((t as BotTurn).replies) &&
  Array.isArray((t as BotTurn).notices) &&
  Array.isArray((t as BotTurn).actions) &&
  typeof (t as BotTurn).state === "object";

function read(): ChatMessage[] | null {
  try {
    const raw = window.sessionStorage.getItem(KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    const out: ChatMessage[] = [];
    for (const m of parsed) {
      if (!m || typeof m !== "object") continue;
      const { id, from, text, turn } = m as Partial<ChatMessage>;
      if (typeof id !== "number" || typeof text !== "string") continue;
      if (from !== "user" && from !== "bot") continue;
      out.push({ id, from, text, ...(isTurn(turn) ? { turn } : {}) });
    }
    return out.length ? out : null;
  } catch {
    return null;
  }
}

function write(messages: ChatMessage[]) {
  try {
    window.sessionStorage.setItem(KEY, JSON.stringify(messages.slice(-KEEP)));
  } catch {
    // storage unavailable: the conversation still lives in memory
  }
}

interface ChatState {
  open: boolean;
  messages: ChatMessage[];
  /** A reply is being worked out. */
  busy: boolean;
  hydrated: boolean;
  setOpen(open: boolean): void;
  setBusy(busy: boolean): void;
  push(message: Omit<ChatMessage, "id">): void;
  hydrate(): void;
}

let nextId = 1;

/**
 * The conversation lives in memory, so it survives moving between screens
 * (the chat tab is mounted once above the pages). The last few turns are
 * also kept in sessionStorage for a full page load.
 */
export const useChat = create<ChatState>((set, get) => ({
  open: false,
  messages: [opening()],
  busy: false,
  hydrated: false,
  setOpen: (open) => set({ open }),
  setBusy: (busy) => set({ busy }),
  push(message) {
    const next = [...get().messages, { ...message, id: nextId++ }];
    set({ messages: next });
    write(next);
  },
  hydrate() {
    if (get().hydrated) return;
    const saved = read();
    if (saved) {
      nextId = Math.max(nextId, ...saved.map((m) => m.id)) + 1;
      // only replace the untouched opening message
      if (get().messages.length <= 1) set({ messages: saved });
    }
    set({ hydrated: true });
  },
}));
