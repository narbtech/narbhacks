"use client";

import { Info, LoaderCircle, Search, Send, X } from "lucide-react";
import { type RefObject, useEffect, useRef, useState } from "react";
import type { QuickReply, TurnAction } from "../../assistant/finder";
import { Button } from "../kit/button";
import { cn } from "../kit/cn";
import { Input } from "../kit/input";
import { Tooltip, TooltipProvider } from "../kit/tooltip";
import { type CardHandlers, ResultCards } from "./ChatCards";
import type { ChatMessage } from "./chatStore";

export interface PanelProps {
  id: string;
  messages: ChatMessage[];
  busy: boolean;
  /** The form; the dock focuses its text field when the panel opens. */
  formRef: RefObject<HTMLFormElement | null>;
  handlers: CardHandlers;
  onSend(text: string): void;
  onQuick(reply: QuickReply): void;
  onAction(action: TurnAction): void;
  onClose(): void;
}

export function ChatPanel({
  id,
  messages,
  busy,
  formRef,
  handlers,
  onSend,
  onQuick,
  onAction,
  onClose,
}: PanelProps) {
  const [draft, setDraft] = useState("");
  const [shown, setShown] = useState(false);
  const lastBot = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const last = messages[messages.length - 1];

  // slide in on the next frame; with reduced motion the transition is off
  useEffect(() => {
    const raf = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  // a long answer is read from its top; a question the person just asked, from its end
  // biome-ignore lint/correctness/useExhaustiveDependencies: scroll when a message arrives
  useEffect(() => {
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)")
      .matches;
    const behavior = smooth ? "smooth" : "auto";
    if (last?.from === "bot" && messages.length > 1)
      lastBot.current?.scrollIntoView({ block: "start", behavior });
    else endRef.current?.scrollIntoView({ block: "end", behavior });
  }, [messages.length, busy]);

  return (
    <section
      id={id}
      role="dialog"
      aria-label="Find a firearm or part"
      className={cn(
        "gs-glass fixed z-[700] flex flex-col overflow-hidden bg-ink-900/[0.97] shadow-panel",
        "transition-[opacity,transform] duration-150 ease-out motion-reduce:transition-none",
        shown ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0",
        // phone: a bottom sheet
        "inset-x-0 bottom-0 h-[min(540px,66dvh)] rounded-b-none rounded-t-xl pb-[env(safe-area-inset-bottom,0px)]",
        // desktop: a floating panel above the tab
        "sm:inset-x-auto sm:right-[calc(var(--gs-right-panel,0px)+1.5rem)] sm:bottom-[calc(var(--gs-bottom-bar,env(safe-area-inset-bottom,0px))+var(--gs-chat-lift,0px)+68px)] sm:h-[min(560px,70vh)] sm:w-[380px] sm:rounded-[var(--radius-panel)] sm:pb-0"
      )}
    >
      <header className="flex items-start justify-between gap-3 border-b border-ink-600 px-4 py-3">
        <div className="min-w-0">
          <p className="gs-eyebrow !text-accent">Find it</p>
          <p className="mt-0.5 flex items-start gap-1.5 text-[11px] leading-snug text-fog-500">
            <Info size={12} className="mt-px shrink-0" aria-hidden="true" />
            Guided search of this catalog. No AI model, and nothing here claims
            a fit the catalog does not show.
          </p>
        </div>
        <TooltipProvider>
          <Tooltip label="Close chat">
            <Button
              variant="ghost"
              size="icon"
              className="-mr-2 -mt-1.5 shrink-0"
              aria-label="Close chat"
              onClick={onClose}
            >
              <X size={18} aria-hidden="true" />
            </Button>
          </Tooltip>
        </TooltipProvider>
      </header>

      <div
        role="log"
        aria-live="polite"
        aria-relevant="additions"
        aria-label="Conversation"
        className="gs-scroll min-h-0 flex-1 space-y-3 px-4 py-3 text-sm"
      >
        {messages.map((m) =>
          m.from === "user" ? (
            <div
              key={m.id}
              className="ml-auto w-fit max-w-[85%] rounded-lg rounded-br-sm bg-accent/15 px-3 py-2 text-fog-100"
            >
              {m.text}
            </div>
          ) : (
            <div
              key={m.id}
              ref={m === last ? lastBot : undefined}
              className="max-w-full scroll-mt-2 rounded-lg rounded-bl-sm border border-ink-600 bg-ink-900/70 p-3"
            >
              <p className="whitespace-pre-line text-fog-100">{m.text}</p>
              {m.turn?.notices.map((n) => (
                <p
                  key={n}
                  className="mt-2 flex gap-1.5 text-xs leading-snug text-fog-400"
                >
                  <Info
                    size={13}
                    className="mt-px shrink-0"
                    aria-hidden="true"
                  />
                  {n}
                </p>
              ))}
              {m.turn ? (
                <ResultCards cards={m.turn.cards} handlers={handlers} />
              ) : null}
              {m.turn && m.turn.actions.length > 0 && m === last ? (
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {m.turn.actions.map((a) => (
                    <Button
                      key={a.query}
                      size="sm"
                      variant="outline"
                      className="min-h-10"
                      disabled={busy}
                      onClick={() => onAction(a)}
                    >
                      <Search size={14} aria-hidden="true" />
                      {a.label}
                    </Button>
                  ))}
                </div>
              ) : null}
              {m === last && m.turn && m.turn.replies.length > 0 && !busy ? (
                <div className="mt-3 flex flex-wrap gap-2 border-t border-ink-600 pt-3">
                  {m.turn.replies.map((r) => (
                    <button
                      key={r.label}
                      type="button"
                      onClick={() => onQuick(r)}
                      className="min-h-10 rounded-full border border-ink-500 px-3 py-1.5 text-left text-xs text-fog-200 transition-colors hover:border-accent hover:text-accent motion-reduce:transition-none"
                    >
                      {r.label}
                      {r.count !== undefined ? (
                        <span className="gs-num ml-1.5 text-fog-500">
                          {r.count}
                        </span>
                      ) : null}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          )
        )}
        {busy ? (
          <p className="flex items-center gap-2 text-xs text-fog-500">
            <LoaderCircle
              size={14}
              className="animate-spin motion-reduce:animate-none"
              aria-hidden="true"
            />
            Looking...
          </p>
        ) : null}
        <div ref={endRef} />
      </div>

      <form
        ref={formRef}
        className="flex gap-2 border-t border-ink-600 p-3"
        onSubmit={(e) => {
          e.preventDefault();
          const text = draft.trim();
          if (!text || busy) return;
          setDraft("");
          onSend(text);
        }}
      >
        <Input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Type what you want, like glock 19"
          aria-label="Tell me what you are looking for"
          maxLength={300}
          autoComplete="off"
          enterKeyHint="send"
          className="h-11 text-base sm:h-10 sm:text-sm"
        />
        <TooltipProvider>
          <Tooltip label="Send">
            <Button
              type="submit"
              variant="primary"
              size="icon"
              className="h-11 w-11 shrink-0 sm:h-10 sm:w-10"
              aria-label="Send"
              disabled={!draft.trim() || busy}
            >
              <Send size={16} aria-hidden="true" />
            </Button>
          </Tooltip>
        </TooltipProvider>
      </form>
    </section>
  );
}
