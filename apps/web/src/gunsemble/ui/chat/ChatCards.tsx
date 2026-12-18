"use client";

import {
  ArrowUpRight,
  ChevronDown,
  Info,
  Layers,
  Rotate3d,
} from "lucide-react";
import { useState } from "react";
import type { Card } from "../../assistant/finder";
import { catalogItems } from "../../catalog";
import { money, noPrice } from "../format";
import { Badge, CompatBadge } from "../kit/badge";
import { Button } from "../kit/button";
import { cn } from "../kit/cn";
import { sortParts, usePartSort } from "../partSort";
import { SortControl } from "../SortControl";

export interface CardHandlers {
  openFirearm(id: string): void;
  showVariants(firearmId: string): void;
  showPart(card: Extract<Card, { kind: "part" }>): void;
  disabled: boolean;
}

const shell = "rounded-md border border-ink-600 bg-ink-850 p-2.5";

function NotResearched() {
  return (
    <p className="mt-2 flex gap-1.5 text-xs leading-snug text-fog-400">
      <Info size={13} className="mt-px shrink-0" aria-hidden="true" />
      Not yet researched: on file by name only, with no specifications. Fit is
      not verified.
    </p>
  );
}

function Firearm({
  card,
  h,
}: {
  card: Extract<Card, { kind: "firearm" }>;
  h: CardHandlers;
}) {
  return (
    <li className={shell}>
      <p className="gs-eyebrow !text-[0.65rem]">Firearm</p>
      <p className="mt-0.5 font-display text-sm font-semibold text-fog-50">
        {card.title}
      </p>
      <p className="text-xs text-fog-400">{card.subtitle}</p>
      {card.researched ? null : <NotResearched />}
      <Button
        size="sm"
        variant="outline"
        className="mt-2 min-h-10"
        disabled={h.disabled}
        onClick={() => h.openFirearm(card.id)}
      >
        <Rotate3d size={14} aria-hidden="true" />
        Open in 3D
      </Button>
    </li>
  );
}

function Family({
  card,
  h,
}: {
  card: Extract<Card, { kind: "family" }>;
  h: CardHandlers;
}) {
  return (
    <li className={shell}>
      <p className="gs-eyebrow !text-[0.65rem]">Model line</p>
      <p className="mt-0.5 font-display text-sm font-semibold text-fog-50">
        {card.title}
      </p>
      <p className="text-xs text-fog-400">{card.subtitle}</p>
      {card.researched ? null : <NotResearched />}
      <div className="mt-2 flex flex-wrap gap-2">
        <Button
          size="sm"
          variant="outline"
          className="min-h-10"
          disabled={h.disabled}
          onClick={() => h.showVariants(card.firearmId)}
        >
          <Layers size={14} aria-hidden="true" />
          See the {card.count} variants
        </Button>
        <Button
          size="sm"
          variant="ghost"
          className="min-h-10"
          disabled={h.disabled}
          onClick={() => h.openFirearm(card.firearmId)}
        >
          <Rotate3d size={14} aria-hidden="true" />
          Open the first in 3D
        </Button>
      </div>
    </li>
  );
}

function Part({
  card,
  h,
}: {
  card: Extract<Card, { kind: "part" }>;
  h: CardHandlers;
}) {
  const here = card.onOpenFirearm || !!card.firearmId;
  return (
    <li className={shell}>
      <p className="gs-eyebrow !text-[0.65rem]">{card.slotLabel}</p>
      <div className="mt-0.5 flex flex-wrap items-baseline justify-between gap-x-3">
        <span className="font-display text-sm font-semibold text-fog-50">
          {card.title}
        </span>
        {noPrice(card.price) ? (
          <span className="text-[11px] text-fog-400">No price on file</span>
        ) : (
          <span className="gs-num text-sm text-fog-100">
            {money(card.price.amount)}
            <span className="ml-1 text-[11px] font-normal text-fog-500">
              {card.price.kind === "msrp" ? "MSRP" : "sample price"}
            </span>
          </span>
        )}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        {card.fit ? (
          <CompatBadge state={card.fit.state} />
        ) : (
          <Badge>Fit not checked</Badge>
        )}
        <span className="text-xs text-fog-400">For {card.forKind}</span>
      </div>
      {card.fit?.state === "UNVERIFIED" ? (
        <p className="mt-2 text-xs text-warn">
          Fit is not verified: no source documents this part on this firearm.
        </p>
      ) : null}
      {card.fit?.state === "INCOMPATIBLE" ? (
        <p className="mt-2 text-xs text-bad">
          {card.fit.reason ?? card.fit.headline}
        </p>
      ) : null}
      <Button
        size="sm"
        variant="outline"
        className="mt-2 min-h-10 whitespace-normal text-left"
        disabled={h.disabled}
        onClick={() => h.showPart(card)}
      >
        <Rotate3d size={14} aria-hidden="true" />
        {here ? "Show it in its slot" : "Open a model that takes it"}
      </Button>
    </li>
  );
}

function Supply({ card }: { card: Extract<Card, { kind: "supply" }> }) {
  const [open, setOpen] = useState(false);
  const item = catalogItems.find((i) => i.id === card.itemId);
  return (
    <li className={shell}>
      <p className="gs-eyebrow !text-[0.65rem]">Supply</p>
      <div className="mt-0.5 flex flex-wrap items-baseline justify-between gap-x-3">
        <span className="font-display text-sm font-semibold text-fog-50">
          {card.title}
        </span>
        {card.msrpUsd ? (
          <span className="gs-num text-sm text-fog-100">
            {money(card.msrpUsd)}
            <span className="ml-1 text-[11px] font-normal text-fog-500">
              MSRP
            </span>
          </span>
        ) : null}
      </div>
      <p className="text-xs text-fog-400">{card.subtitle}</p>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <Badge>No 3D preview</Badge>
        {card.fit ? <CompatBadge state={card.fit.state} /> : null}
      </div>
      {item ? (
        <>
          <Button
            size="sm"
            variant="ghost"
            className="mt-2 min-h-10"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <ChevronDown
              size={14}
              aria-hidden="true"
              className={cn(
                "transition-transform motion-reduce:transition-none",
                open && "rotate-180"
              )}
            />
            {open ? "Hide details" : "Show details"}
          </Button>
          {open ? (
            <div className="mt-1 space-y-2 border-t border-ink-600 pt-2 text-xs text-fog-300">
              <p>{item.summary}</p>
              {item.specs.length > 0 ? (
                <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
                  {item.specs.map((s) => (
                    <div key={s.label} className="contents">
                      <dt className="text-fog-500">{s.label}</dt>
                      <dd className="text-fog-200">{s.value}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}
              <ul className="space-y-1">
                {item.sources.map((s) => (
                  <li key={s.url}>
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-accent hover:underline"
                    >
                      {s.publisher}
                      <ArrowUpRight size={12} aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </>
      ) : null}
    </li>
  );
}

const isAttachment = (
  c: Card
): c is Extract<Card, { kind: "part" | "supply" }> =>
  c.kind === "part" || c.kind === "supply";

export function ResultCards({
  cards,
  handlers,
}: {
  cards: Card[];
  handlers: CardHandlers;
}) {
  const sort = usePartSort((s) => s.sort);
  if (cards.length === 0) return null;
  // parts and supplies take the chosen order among themselves; firearms stay where they are
  const sortable = cards.filter(isAttachment);
  const inOrder = sortParts(sortable, sort, (c) => ({
    name: c.title,
    price: c.kind === "part" ? c.price.amount : (c.msrpUsd ?? null),
  }));
  let next = 0;
  const shown = cards.map((c) => (isAttachment(c) ? inOrder[next++] : c));
  return (
    <>
      {sortable.length > 1 ? (
        <div className="mt-2.5 flex justify-end">
          <SortControl />
        </div>
      ) : null}
      <ul className="mt-2.5 flex flex-col gap-2">
        {shown.map((c) => {
          if (!c) return null;
          switch (c.kind) {
            case "firearm":
              return <Firearm key={`f:${c.id}`} card={c} h={handlers} />;
            case "family":
              return <Family key={`l:${c.firearmId}`} card={c} h={handlers} />;
            case "part":
              return (
                <Part
                  key={`p:${c.productId}:${c.platform}:${c.firearmId ?? ""}`}
                  card={c}
                  h={handlers}
                />
              );
            case "supply":
              return <Supply key={`s:${c.itemId}`} card={c} />;
          }
        })}
      </ul>
    </>
  );
}
