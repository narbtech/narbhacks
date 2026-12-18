"use client";

import { MapPin, TriangleAlert } from "lucide-react";
import { useEffect, useState } from "react";
import { getResearch, shipRules } from "../catalog";
import type { RegulatoryTag } from "../contracts";
import { US_STATES } from "../discovery/shipping";
import {
  type StateFlag,
  stateFlag,
  stateFlagLabel,
  stateFlagShort,
} from "../discovery/state";
import { useSession } from "../state/session";
import type { Product } from "../types";
import { cn } from "./kit/cn";

/** The regulatory flags on file for a product: its own, or its research record's. */
export const tagsOf = (
  product: Pick<Product, "id" | "regulatory">
): readonly RegulatoryTag[] =>
  product.regulatory ?? getResearch(product.id)?.regulatory ?? [];

/**
 * The state the customer said things would ship to (from their profile or
 * their own choice), or null. Read after mount: it is stored in the browser.
 */
export function useShipState(): string | null {
  const state = useSession((s) => s.shipToState);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted ? state : null;
}

/** What is on file against shipping a product to the customer's state, if anything. */
export function useStateFlag(
  product: Pick<Product, "id" | "regulatory">
): { flag: StateFlag; state: string } | null {
  const state = useShipState();
  if (!state) return null;
  const flag = stateFlag(tagsOf(product), state, shipRules);
  return flag ? { flag, state } : null;
}

/**
 * A small warning on a part: something on file restricts it in the
 * customer's state. It says who says so; it is not a statement of the law.
 */
export function StateFlagChip({
  product,
  compact,
  className,
}: {
  product: Pick<Product, "id" | "regulatory">;
  /** Fewer words, for a card. */
  compact?: boolean;
  className?: string;
}) {
  const hit = useStateFlag(product);
  if (!hit) return null;
  const first = hit.flag.rules[0];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 text-[11px] leading-tight text-warn",
        className
      )}
      title={
        first
          ? `${first.summary} Source: ${first.source.publisher}, checked ${first.lastVerified}.`
          : undefined
      }
    >
      <TriangleAlert size={11} className="shrink-0" aria-hidden="true" />
      <span className={compact ? "truncate" : undefined}>
        {compact
          ? stateFlagShort(hit.flag, hit.state)
          : stateFlagLabel(hit.flag, hit.state)}
      </span>
    </span>
  );
}

/**
 * Where things would ship to. One choice for the whole site, remembered on
 * the device; a profile's home state sets it too.
 */
export function ShipStateSelect({ className }: { className?: string }) {
  const state = useShipState();
  const set = useSession((s) => s.setShipToState);
  return (
    <label
      className={cn(
        "inline-flex h-9 min-w-0 items-center gap-1.5 rounded-md border bg-ink-900 pl-2.5 text-xs focus-within:border-accent",
        state
          ? "border-ink-500 text-fog-300 hover:border-fog-500"
          : "border-warn/60 text-fog-100",
        className
      )}
    >
      <MapPin size={14} className="shrink-0" aria-hidden="true" />
      <span className="shrink-0">Ship to</span>
      <select
        aria-label="State it would ship to"
        value={state ?? ""}
        onChange={(e) => set(e.target.value || null)}
        className="h-full min-w-0 flex-1 cursor-pointer rounded-md bg-ink-900 pl-1 pr-2 text-fog-50 outline-none"
      >
        <option value="">Choose a state</option>
        {US_STATES.map((s) => (
          <option key={s.code} value={s.code}>
            {s.name}
          </option>
        ))}
      </select>
    </label>
  );
}
