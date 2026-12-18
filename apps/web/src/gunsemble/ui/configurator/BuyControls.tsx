"use client";

import { Check, ExternalLink } from "lucide-react";
import type { ReactNode } from "react";
import type { BuyOption, SellerGroup } from "../../catalog/buy";
import { money } from "../format";
import { Button } from "../kit/button";
import { cn } from "../kit/cn";

/** "Nov 23, 2026" from an ISO day, or null when the date cannot be read. */
export function listedOn(iso: string): string | null {
  const m = /^(\d{4}-\d{2}-\d{2})/.exec(iso);
  const d = new Date(`${m?.[1] ?? iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** An outside link: opens in a new tab and says so to a screen reader. */
export function OutsideLink({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
    >
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

/** What the button is called, and the plain line under it, for each kind of address. */
export function buyWords(o: BuyOption, bought = false) {
  const price = money(o.priceUsd);
  const on = listedOn(o.asOf);
  const listed = on ? ` Listed there on ${on}.` : "";
  const seller = o.sellerName;
  switch (o.kind) {
    case "cart":
      return {
        label: `${bought ? "Buy again" : "Buy now"} · ${price}`,
        note: `Opens ${o.host} and puts it in your cart there, if they have it in stock.`,
      };
    case "shop-page":
      return {
        label: `Buy at ${seller} · ${price}`,
        note: `Opens its page on ${o.host}, where it is sold.${listed}`,
      };
    case "maker-page":
      return {
        label: `See it at ${seller} · ${price}`,
        note: `Opens ${o.host}.${listed} Choose a seller below.`,
      };
  }
}

/** The primary Buy action of a part row: a real link to the seller, never a form. */
export function BuyAction({
  option,
  title,
  bought,
}: {
  option: BuyOption;
  title: string;
  bought: boolean;
}) {
  const { label, note } = buyWords(option, bought);
  const variant =
    bought || option.kind === "maker-page" ? "secondary" : "primary";
  return (
    <div
      data-testid="buy-action"
      data-kind={option.kind}
      className="flex flex-col items-stretch gap-1"
    >
      <Button
        asChild
        variant={variant}
        size="md"
        className="h-auto min-h-11 w-full whitespace-normal py-2 text-center"
      >
        <OutsideLink href={option.url}>
          <span>{label}</span>
          <ExternalLink size={14} aria-hidden="true" />
          <span className="sr-only">: {title}</span>
        </OutsideLink>
      </Button>
      <p data-testid="buy-note" className="text-xs leading-snug text-fog-400">
        {note}
      </p>
      {option.kind === "cart" ? (
        <OutsideLink
          href={option.pageUrl}
          className="inline-flex min-h-11 items-center self-start text-xs text-accent underline-offset-2 hover:underline sm:min-h-8"
        >
          See its page first
        </OutsideLink>
      ) : null}
    </div>
  );
}

/** One seller that has two or more of the build's parts. */
export function SellerGroupBlock({
  group,
  names,
}: {
  group: SellerGroup;
  /** The part names, in the group's order. */
  names: string[];
}) {
  return (
    <li
      data-testid="seller-group"
      className="rounded-md border border-ink-600 bg-ink-900/60 p-3"
    >
      <p className="gs-eyebrow text-[10px]">Fewest stops</p>
      <p className="mt-0.5 font-display text-base font-semibold text-fog-50">
        From {group.sellerName}:{" "}
        <span className="gs-num">{group.items.length}</span> parts,{" "}
        <span className="gs-num text-accent">{money(group.totalUsd)}</span>
      </p>
      <p className="mt-1 text-xs leading-snug text-fog-300">
        {names.join(", ")}
      </p>
      {group.cartUrl ? (
        <div className="mt-2.5 flex flex-col items-stretch gap-1 sm:max-w-xs">
          <Button
            asChild
            variant="primary"
            className="h-auto min-h-11 whitespace-normal py-2 text-center"
          >
            <OutsideLink href={group.cartUrl}>
              Put all {group.items.length} in {group.sellerName}&rsquo;s cart
              <ExternalLink size={14} aria-hidden="true" />
            </OutsideLink>
          </Button>
          <p className="text-xs text-fog-400">Opens {group.host}</p>
        </div>
      ) : (
        <p className="mt-2 text-xs text-fog-400">
          Its shop takes one item at a time: use each part&rsquo;s Buy button.
        </p>
      )}
    </li>
  );
}

/** "Bought": the customer's own note, not a record of any order. */
export function BoughtToggle({
  pressed,
  onToggle,
  title,
}: {
  pressed: boolean;
  onToggle(): void;
  title: string;
}) {
  return (
    <Button
      size="md"
      variant={pressed ? "secondary" : "ghost"}
      className={cn("min-h-11 shrink-0", pressed && "border-accent/50")}
      aria-pressed={pressed}
      onClick={onToggle}
    >
      <Check
        size={16}
        aria-hidden="true"
        className={pressed ? "text-accent" : "opacity-40"}
      />
      Bought
      <span className="sr-only">: {title}</span>
    </Button>
  );
}

/** The quiet mark on a row the customer has marked as bought. */
export function BoughtMark() {
  return (
    <span
      data-testid="bought-mark"
      className="inline-flex items-center gap-1 whitespace-nowrap font-display text-[11px] font-medium text-fog-300"
    >
      <Check size={12} aria-hidden="true" className="text-accent" />
      Bought
    </span>
  );
}
