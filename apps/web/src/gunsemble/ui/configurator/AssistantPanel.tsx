"use client";

import { ArrowUpRight, Eye, Info, Send } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  type AssistantContext,
  type AssistantReply,
  localProvider,
} from "../../assistant";
import { getFirearm, priceOf } from "../../catalog";
import { buildPrice } from "../../catalog/buildPrice";
import { partTitle } from "../../catalog/title";
import { verdictForProduct } from "../../compat/verdicts";
import type { Firearm } from "../../contracts";
import { isLoaded, platform } from "../../platforms";
import { useLibrary } from "../../state/library";
import { decodeBuild, parseHeader } from "../../state/share";
import { useStore } from "../../state/store";
import { useTenant } from "../../state/tenant";
import { money, noPrice } from "../format";
import { Badge, CompatBadge } from "../kit/badge";
import { Button } from "../kit/button";
import { cn } from "../kit/cn";
import { Input } from "../kit/input";
import { sortParts, usePartSort } from "../partSort";
import { SortControl } from "../SortControl";

const STARTERS = [
  "Show me compact red-dot optics",
  "Which accessories are documented as compatible?",
  "Show me the available black finishes",
  "Which accessories are under $300?",
  "Why is this attachment marked unverified?",
];

type Message =
  | { id: number; from: "user"; text: string }
  | { id: number; from: "assistant"; reply: AssistantReply };

/** Everything the assistant may read, taken fresh from the stores. */
function buildContext(): AssistantContext {
  const s = useStore.getState();
  const { def, build, assembly } = s;
  const firearm: Firearm | undefined = getFirearm(build?.firearmId);
  const savedBuilds = useLibrary.getState().builds.map((b) => {
    const header = parseHeader(b.code);
    const fa = getFirearm(b.firearmId);
    let totalUsd = 0;
    if (header && isLoaded(header.platform)) {
      try {
        const d = platform(header.platform);
        const decoded = decodeBuild(b.code, d);
        if (decoded) totalUsd = buildPrice(d, decoded).total;
      } catch {
        totalUsd = 0;
      }
    }
    return {
      id: b.id,
      name: b.name,
      summary: fa ? `${fa.brand} ${fa.model}` : (header?.platform ?? "Build"),
      totalUsd,
    };
  });
  const part = s.selected
    ? assembly.parts.find((p) => p.key === s.selected)
    : undefined;
  const selected =
    part?.slot && part.product
      ? { slotId: part.slot, productId: part.product.id }
      : undefined;
  return {
    platform: def,
    build,
    firearm,
    savedBuilds,
    hiddenProductIds: useTenant.getState().tenant.hiddenProductIds,
    selected,
    verdictFor: (slotId, product) => {
      const slot = def?.slots.find((x) => x.id === slotId);
      if (!def || !build || !slot) {
        return {
          state: "UNVERIFIED",
          headline: "Fit not verified",
          reasons: [],
          evidence: [],
        };
      }
      return verdictForProduct(def, build, slot, product);
    },
  };
}

export function AssistantPanel() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const idRef = useRef(0);
  const endRef = useRef<HTMLDivElement>(null);
  const mounted = useRef(true);
  const ready = useStore((s) => s.status === "ready");

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: scroll on new message
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end", behavior: "smooth" });
  }, [messages.length, busy]);

  const send = useCallback(
    async (raw: string) => {
      const q = raw.trim();
      if (!q || busy) return;
      setDraft("");
      setBusy(true);
      setMessages((m) => [
        ...m,
        { id: ++idRef.current, from: "user", text: q },
      ]);
      try {
        const reply = await localProvider.ask(q, buildContext());
        if (mounted.current)
          setMessages((m) => [
            ...m,
            { id: ++idRef.current, from: "assistant", reply },
          ]);
      } catch {
        if (mounted.current)
          setMessages((m) => [
            ...m,
            {
              id: ++idRef.current,
              from: "assistant",
              reply: {
                intent: "help",
                text: "I could not answer that. Try rephrasing the question.",
                products: [],
                items: [],
                finishes: [],
                sources: [],
                suggestions: [],
              },
            },
          ]);
      } finally {
        if (mounted.current) setBusy(false);
      }
    },
    [busy]
  );

  const last = messages.at(-1);

  return (
    <section
      aria-label="Catalog assistant"
      className="flex min-h-0 flex-col gap-3 text-sm"
    >
      <p className="flex items-start gap-2 rounded-md border border-ink-600 bg-ink-900/60 p-2.5 text-xs text-fog-400">
        <Info size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
        Answers come from the Gunsemble catalog, not from a language model. The
        assistant never changes your build; you decide what to preview.
      </p>

      <div
        className="gs-scroll flex max-h-[min(60dvh,520px)] min-h-24 flex-col gap-3"
        aria-live="polite"
      >
        {messages.length === 0 ? (
          <div>
            <p className="gs-eyebrow mb-2">Try asking</p>
            <Chips items={STARTERS} onPick={send} disabled={busy || !ready} />
          </div>
        ) : null}
        {messages.map((m) =>
          m.from === "user" ? (
            <div
              key={m.id}
              className="ml-auto max-w-[85%] rounded-lg rounded-br-sm bg-accent/15 px-3 py-2 text-fog-100"
            >
              {m.text}
            </div>
          ) : (
            <Reply
              key={m.id}
              reply={m.reply}
              showChips={m === last}
              onAsk={send}
              busy={busy}
            />
          )
        )}
        {busy ? (
          <p className="text-xs text-fog-500">Looking through the catalog...</p>
        ) : null}
        <div ref={endRef} />
      </div>

      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          void send(draft);
        }}
      >
        <Input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Ask about parts, fit, finishes or price"
          aria-label="Ask the catalog assistant"
          maxLength={300}
          disabled={!ready}
        />
        <Button
          type="submit"
          variant="primary"
          size="icon"
          aria-label="Send question"
          disabled={!draft.trim() || busy || !ready}
        >
          <Send size={16} aria-hidden="true" />
        </Button>
      </form>
    </section>
  );
}

function Chips({
  items,
  onPick,
  disabled,
}: {
  items: string[];
  onPick(q: string): void;
  disabled?: boolean;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((s) => (
        <button
          key={s}
          type="button"
          disabled={disabled}
          onClick={() => onPick(s)}
          className="min-h-10 rounded-full border border-ink-500 px-3 py-1.5 text-left text-xs text-fog-300 transition-colors hover:border-accent hover:text-accent disabled:opacity-40"
        >
          {s}
        </button>
      ))}
    </div>
  );
}

function Reply({
  reply,
  showChips,
  onAsk,
  busy,
}: {
  reply: AssistantReply;
  showChips: boolean;
  onAsk(q: string): void;
  busy: boolean;
}) {
  const setPick = useStore((s) => s.setPick);
  const setFinish = useStore((s) => s.setFinish);
  const build = useStore((s) => s.build);
  const [previewed, setPreviewed] = useState<string | null>(null);
  const sort = usePartSort((s) => s.sort);

  return (
    <div className="max-w-full rounded-lg rounded-bl-sm border border-ink-600 bg-ink-900/60 p-3">
      <p className="whitespace-pre-line text-fog-100">{reply.text}</p>

      {reply.products.length > 1 ? (
        <div className="mt-3 flex justify-end">
          <SortControl />
        </div>
      ) : null}
      {reply.products.length > 0 ? (
        <ul className="mt-3 flex flex-col gap-2">
          {sortParts(reply.products, sort, (h) => ({
            name: partTitle(h.product),
            price: priceOf(h.product).amount,
          })).map((h) => {
            const price = priceOf(h.product);
            const fitted = build?.picks[h.slotId] === h.product.id;
            return (
              <li
                key={`${h.slotId}:${h.product.id}`}
                className="rounded-md border border-ink-600 bg-ink-850 p-2.5"
              >
                <p className="gs-eyebrow !text-[0.65rem]">{h.slotLabel}</p>
                <div className="mt-0.5 flex flex-wrap items-baseline justify-between gap-x-3">
                  <span className="font-display text-sm font-semibold text-fog-50">
                    {partTitle(h.product)}
                  </span>
                  {noPrice(price) ? (
                    <span className="text-[11px] text-fog-400">
                      No price on file
                    </span>
                  ) : (
                    <span className="gs-num text-sm text-fog-100">
                      {money(price.amount)}
                      <span className="ml-1 text-[11px] font-normal text-fog-500">
                        {price.kind === "msrp" ? "MSRP" : "sample price"}
                      </span>
                    </span>
                  )}
                </div>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                  <CompatBadge state={h.verdict.state} />
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={fitted || h.verdict.state === "INCOMPATIBLE"}
                    onClick={() => {
                      setPick(h.slotId, h.product.id);
                      setPreviewed(`${h.slotId}:${h.product.id}`);
                    }}
                  >
                    <Eye size={14} aria-hidden="true" />
                    {fitted
                      ? previewed === `${h.slotId}:${h.product.id}`
                        ? "Shown on the model"
                        : "Already on the model"
                      : "Preview on the model"}
                  </Button>
                </div>
                {h.verdict.state === "UNVERIFIED" ? (
                  <p className="mt-2 text-xs text-warn">
                    Fit is not verified: no source documents this part on your
                    firearm.
                  </p>
                ) : null}
                {h.verdict.state === "INCOMPATIBLE" ? (
                  <p className="mt-2 text-xs text-bad">{h.verdict.headline}</p>
                ) : null}
              </li>
            );
          })}
        </ul>
      ) : null}

      {reply.items.length > 0 ? (
        <ul className="mt-3 flex flex-col gap-2">
          {reply.items.map((i) => (
            <li
              key={i.id}
              className="rounded-md border border-ink-600 bg-ink-850 p-2.5"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                <span className="font-display text-sm font-semibold text-fog-50">
                  {partTitle(i)}
                </span>
                {i.msrpUsd ? (
                  <span className="gs-num text-sm text-fog-100">
                    {money(i.msrpUsd)}
                    <span className="ml-1 text-[11px] font-normal text-fog-500">
                      MSRP
                    </span>
                  </span>
                ) : null}
              </div>
              <p className="mt-1 text-xs text-fog-400">{i.summary}</p>
              <Badge className="mt-2">No 3D preview</Badge>
            </li>
          ))}
        </ul>
      ) : null}

      {reply.finishes.length > 0 ? (
        <div className="mt-3">
          <p className="gs-eyebrow mb-2">Finishes</p>
          <ul className="flex flex-wrap gap-2">
            {reply.finishes.map((f) => {
              const on = build?.finishes[f.zoneId] === f.finishId;
              return (
                <li key={`${f.zoneId}:${f.finishId}`}>
                  <button
                    type="button"
                    onClick={() => setFinish(f.zoneId, f.finishId)}
                    aria-pressed={on}
                    className={cn(
                      "flex min-h-10 items-center gap-2 rounded-md border px-2.5 py-1.5 text-left text-xs transition-colors",
                      on
                        ? "border-accent text-accent"
                        : "border-ink-500 text-fog-300 hover:border-fog-400"
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0 rounded-full border border-fog-500/60"
                      style={{ backgroundColor: f.color }}
                    />
                    <span>
                      <span className="block text-fog-100">{f.label}</span>
                      <span className="block text-fog-500">{f.zoneLabel}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}

      {reply.sources.length > 0 ? (
        <ul className="mt-3 flex flex-col gap-1 text-xs">
          {reply.sources.map((s) => (
            <li key={s.url}>
              <a
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-accent hover:underline"
              >
                {s.publisher}
                {s.title ? `: ${s.title}` : ""}
                <ArrowUpRight size={12} aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      ) : null}

      {showChips && reply.suggestions.length > 0 ? (
        <div className="mt-3 border-t border-ink-600 pt-3">
          <Chips items={reply.suggestions} onPick={onAsk} disabled={busy} />
        </div>
      ) : null}
    </div>
  );
}
