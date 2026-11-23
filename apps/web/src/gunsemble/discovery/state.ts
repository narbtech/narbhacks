/**
 * Making results fit the state the customer is in.
 *
 * Two kinds of rule are on file (`ShipRule`): statements of law from an
 * official source, and one seller's own published shipping policy (the ones
 * with `retailerId`). A seller's policy speaks for that seller's listings: it
 * marks them and moves them down, and it is evidence, not a ruling, about the
 * item itself. Nothing here says an item CAN ship somewhere: no rule on file
 * stays "no rule on file".
 */
import type { RegulatoryTag, ShipRule } from "../contracts";

const RANK: Record<ShipRule["effect"], number> = {
  "ships-direct": 0,
  "ships-to-ffl": 1,
  restricted: 2,
  prohibited: 3,
};

const clean = (state?: string | null) => state?.trim().toUpperCase() ?? "";

const applies = (
  rule: ShipRule,
  tags: readonly RegulatoryTag[],
  code: string
) =>
  tags.includes(rule.tag) &&
  (rule.states.includes("*") || rule.states.includes(code));

/** What one seller's own policy says about shipping an item to a state. */
export interface SellerShipNote {
  retailerId: string;
  /** The most restrictive of that seller's matching rules. */
  effect: ShipRule["effect"];
  /** True when the seller says it does not ship the item there. */
  blocked: boolean;
  /** The seller's matching rules, most restrictive first. */
  rules: ShipRule[];
}

/**
 * A seller's published policy for an item with these flags in a state, or
 * null when that seller has published nothing on file about it.
 */
export function sellerShipNote(
  retailerId: string,
  tags: readonly RegulatoryTag[],
  state: string | null | undefined,
  rules: readonly ShipRule[]
): SellerShipNote | null {
  const code = clean(state);
  if (!code || tags.length === 0) return null;
  const matched = rules
    .filter((r) => r.retailerId === retailerId && applies(r, tags, code))
    .sort((a, b) => RANK[b.effect] - RANK[a.effect]);
  const top = matched[0];
  if (!top) return null;
  return {
    retailerId,
    effect: top.effect,
    blocked: top.effect === "restricted" || top.effect === "prohibited",
    rules: matched,
  };
}

/**
 * Listings in the order that suits a state: sellers whose own policy says
 * they do not ship the item there go last, each with its note. The order is
 * otherwise kept, and nothing is dropped: the customer still sees who was
 * left out and why.
 */
export function orderForState<T extends { retailerId: string }>(
  listings: readonly T[],
  tags: readonly RegulatoryTag[],
  state: string | null | undefined,
  rules: readonly ShipRule[]
): { listing: T; note: SellerShipNote | null }[] {
  const noted = listings.map((listing) => ({
    listing,
    note: sellerShipNote(listing.retailerId, tags, state, rules),
  }));
  return [
    ...noted.filter((x) => !x.note?.blocked),
    ...noted.filter((x) => x.note?.blocked),
  ];
}

/** A short flag for an item in a list: something on file restricts it in this state. */
export interface StateFlag {
  effect: "restricted" | "prohibited";
  /** How many sellers' policies say they do not ship it there. */
  sellers: number;
  /** A rule that is not one seller's policy also restricts it. */
  general: boolean;
  /** The rules behind the flag, most restrictive first. */
  rules: ShipRule[];
}

/**
 * Whether anything on file restricts an item with these flags in a state.
 * Null means nothing on file does, which is not a finding that it can ship.
 */
export function stateFlag(
  tags: readonly RegulatoryTag[],
  state: string | null | undefined,
  rules: readonly ShipRule[]
): StateFlag | null {
  const code = clean(state);
  if (!code || tags.length === 0) return null;
  const matched = rules
    .filter(
      (r) =>
        applies(r, tags, code) &&
        (r.effect === "restricted" || r.effect === "prohibited")
    )
    .sort((a, b) => RANK[b.effect] - RANK[a.effect]);
  if (matched.length === 0) return null;
  const general = matched.filter((r) => !r.retailerId);
  return {
    effect:
      (general[0] ?? matched[0])?.effect === "prohibited"
        ? "prohibited"
        : "restricted",
    sellers: new Set(
      matched.flatMap((r) => (r.retailerId ? [r.retailerId] : []))
    ).size,
    general: general.length > 0,
    rules: matched,
  };
}

/** The words for a flag: who says so, in a few words. */
export function stateFlagLabel(flag: StateFlag, stateCode: string): string {
  if (flag.general)
    return flag.effect === "prohibited"
      ? `Not allowed in ${stateCode}, per a rule on file`
      : `Restricted in ${stateCode}`;
  return flag.sellers === 1
    ? `1 seller does not ship this to ${stateCode}`
    : `${flag.sellers} sellers do not ship this to ${stateCode}`;
}

/** The same, short enough for a card. */
export function stateFlagShort(flag: StateFlag, stateCode: string): string {
  if (flag.general)
    return flag.effect === "prohibited"
      ? `Not allowed in ${stateCode}`
      : `Restricted in ${stateCode}`;
  return `${flag.sellers} seller${flag.sellers === 1 ? "" : "s"} won\u2019t ship to ${stateCode}`;
}
