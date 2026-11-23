"use client";

import { MessageCircle } from "lucide-react";
import { useCallback, useEffect, useId, useRef } from "react";
import {
  type Command,
  lookupTurn,
  nextTurn,
  noteTurn,
  type QuickReply,
  type TurnAction,
} from "../../assistant/finder";
import { getFirearm } from "../../catalog";
import { lookupFirearm } from "../../discovery/lookup";
import { useStore } from "../../state/store";
import { chooseFirearm, focusSlot, showPart } from "../configurator/actions";
import { cn } from "../kit/cn";
import { useNav } from "../nav";
import { tour } from "../tour";
import type { CardHandlers } from "./ChatCards";
import { ChatPanel } from "./ChatPanel";
import { useChat } from "./chatStore";
import { buildFinderContext } from "./context";

/**
 * The chat tab at the bottom of every screen. It opens a compact panel (a
 * floating panel on desktop, a bottom sheet on a phone) that starts with
 * "What are you looking for?" and finds firearms, model lines, parts and
 * supplies with the guided finder in `assistant/finder.ts`.
 */
export function ChatDock() {
  const nav = useNav();
  const navRef = useRef(nav);
  navRef.current = nav;
  const open = useChat((s) => s.open);
  const messages = useChat((s) => s.messages);
  const busy = useChat((s) => s.busy);
  const panelId = useId();
  const tabRef = useRef<HTMLButtonElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  /** Whether closing should hand focus back to the tab (not after opening something in 3D). */
  const restoreFocus = useRef(true);

  useEffect(() => {
    useChat.getState().hydrate();
  }, []);

  const close = useCallback((returnFocus = true) => {
    restoreFocus.current = returnFocus;
    useChat.getState().setOpen(false);
  }, []);

  // focus the text field on open, the tab on close
  const wasOpen = useRef(false);
  useEffect(() => {
    if (open) {
      formRef.current?.querySelector("input")?.focus();
    } else if (wasOpen.current && restoreFocus.current) {
      tabRef.current?.focus();
    }
    wasOpen.current = open;
    if (open) restoreFocus.current = true;
  }, [open]);

  // Escape closes, unless something else (a dialog, a menu) already took it
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      if (document.querySelector("[role='dialog'][data-state='open']")) return;
      close();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, close]);

  const reply = useCallback((turn: ReturnType<typeof noteTurn>) => {
    useChat.getState().push({ from: "bot", text: turn.text, turn });
  }, []);

  const send = useCallback(
    async (text: string, command?: Command, shown?: string) => {
      const chat = useChat.getState();
      if (chat.busy) return;
      chat.push({ from: "user", text: shown ?? text });
      chat.setBusy(true);
      try {
        const turn = await nextTurn(
          useChat.getState().messages,
          { text, command },
          buildFinderContext(navRef.current.current)
        );
        reply(turn);
      } catch {
        reply(
          noteTurn("I could not answer that. Try rephrasing it.", [
            "A pistol",
            "A rifle",
            "A shotgun",
          ])
        );
      } finally {
        useChat.getState().setBusy(false);
      }
    },
    [reply]
  );

  const onQuick = useCallback(
    (r: QuickReply) => void send(r.text ?? r.label, r.command, r.label),
    [send]
  );

  const onAction = useCallback(
    async (a: TurnAction) => {
      const chat = useChat.getState();
      if (chat.busy) return;
      chat.setBusy(true);
      try {
        const result = await lookupFirearm(a.query);
        reply(lookupTurn(result));
      } catch {
        reply(noteTurn("The lookup could not run. Nothing was researched."));
      } finally {
        useChat.getState().setBusy(false);
      }
    },
    [reply]
  );

  /** Go to the configurator (from any screen) and get the chat out of the way of the model. */
  const toConfigurator = useCallback(() => {
    if (navRef.current.current !== "configurator")
      navRef.current.go("configurator");
    close(false);
  }, [close]);

  const handlers: CardHandlers = {
    disabled: busy,
    openFirearm: (id) => {
      const f = getFirearm(id);
      if (!f) return;
      void chooseFirearm(id).then(() => {
        reply(
          noteTurn(
            `Opened the ${f.brand} ${f.model} in 3D. The model is illustrative.`,
            f.status === "researched"
              ? ["An optic for this", "What fits this?"]
              : []
          )
        );
      });
      toConfigurator();
    },
    showVariants: (firearmId) =>
      void send(
        "",
        { kind: "variants", firearmId },
        `Show the variants of ${getFirearm(firearmId)?.family ?? "this line"}`
      ),
    showPart: (card) => {
      void (async () => {
        if (card.firearmId) {
          await useStore.getState().openFirearm(card.firearmId);
          focusSlot(card.slotId, card.productId);
        } else {
          await showPart(card.platform, card.slotId, card.productId);
        }
        reply(
          noteTurn(
            `Showing ${card.title} in the ${card.slotLabel} slot. The model is illustrative.`
          )
        );
      })();
      toConfigurator();
    },
  };

  return (
    <>
      <button
        ref={tabRef}
        type="button"
        {...tour("chat")}
        aria-label="What are you looking for? Open the chat"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={() => (open ? close() : useChat.getState().setOpen(true))}
        className={cn(
          // `gs-chat-tab`: hidden by the stylesheet while a phone sheet is open over it
          "gs-chat-tab gs-glass fixed right-4 z-[700] inline-flex min-h-11 items-center gap-2 px-3 py-2 text-fog-100 shadow-panel sm:right-[calc(var(--gs-right-panel,0px)+1.5rem)]",
          // the bar's height already includes the safe area; without a bar, keep clear of it
          "bottom-[calc(var(--gs-bottom-bar,env(safe-area-inset-bottom,0px))+var(--gs-chat-lift,0px)+12px)]",
          "transition-colors hover:border-accent hover:text-accent motion-reduce:transition-none",
          open && "!border-accent text-accent"
        )}
      >
        <MessageCircle size={16} className="text-accent" aria-hidden="true" />
        {/* a phone has no room for the question: the tab shrinks to one word */}
        <span className="font-display text-[12px] font-semibold uppercase tracking-[0.08em] sm:hidden">
          Ask
        </span>
        <span className="hidden font-display text-[12px] font-semibold uppercase tracking-[0.08em] sm:inline">
          Looking for something?
        </span>
      </button>
      {open ? (
        <ChatPanel
          id={panelId}
          messages={messages}
          busy={busy}
          formRef={formRef}
          handlers={handlers}
          onSend={(t) => void send(t)}
          onQuick={onQuick}
          onAction={(a) => void onAction(a)}
          onClose={() => close()}
        />
      ) : null}
    </>
  );
}
