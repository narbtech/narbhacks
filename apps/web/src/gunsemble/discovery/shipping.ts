/**
 * Ship-to check, driven only by sourced rules in the catalog.
 *
 * This never says that anything is legal. With no rule on file the answer is
 * "unknown", and every summary hands the final decision to the seller and the
 * buyer's local licensed dealer.
 */
import { shipRules as catalogShipRules } from "../catalog";
import type { RegulatoryTag, ShipCheck, ShipRule } from "../contracts";

export const US_STATES = [
  { code: "AL", name: "Alabama" },
  { code: "AK", name: "Alaska" },
  { code: "AZ", name: "Arizona" },
  { code: "AR", name: "Arkansas" },
  { code: "CA", name: "California" },
  { code: "CO", name: "Colorado" },
  { code: "CT", name: "Connecticut" },
  { code: "DE", name: "Delaware" },
  { code: "DC", name: "District of Columbia" },
  { code: "FL", name: "Florida" },
  { code: "GA", name: "Georgia" },
  { code: "HI", name: "Hawaii" },
  { code: "ID", name: "Idaho" },
  { code: "IL", name: "Illinois" },
  { code: "IN", name: "Indiana" },
  { code: "IA", name: "Iowa" },
  { code: "KS", name: "Kansas" },
  { code: "KY", name: "Kentucky" },
  { code: "LA", name: "Louisiana" },
  { code: "ME", name: "Maine" },
  { code: "MD", name: "Maryland" },
  { code: "MA", name: "Massachusetts" },
  { code: "MI", name: "Michigan" },
  { code: "MN", name: "Minnesota" },
  { code: "MS", name: "Mississippi" },
  { code: "MO", name: "Missouri" },
  { code: "MT", name: "Montana" },
  { code: "NE", name: "Nebraska" },
  { code: "NV", name: "Nevada" },
  { code: "NH", name: "New Hampshire" },
  { code: "NJ", name: "New Jersey" },
  { code: "NM", name: "New Mexico" },
  { code: "NY", name: "New York" },
  { code: "NC", name: "North Carolina" },
  { code: "ND", name: "North Dakota" },
  { code: "OH", name: "Ohio" },
  { code: "OK", name: "Oklahoma" },
  { code: "OR", name: "Oregon" },
  { code: "PA", name: "Pennsylvania" },
  { code: "RI", name: "Rhode Island" },
  { code: "SC", name: "South Carolina" },
  { code: "SD", name: "South Dakota" },
  { code: "TN", name: "Tennessee" },
  { code: "TX", name: "Texas" },
  { code: "UT", name: "Utah" },
  { code: "VT", name: "Vermont" },
  { code: "VA", name: "Virginia" },
  { code: "WA", name: "Washington" },
  { code: "WV", name: "West Virginia" },
  { code: "WI", name: "Wisconsin" },
  { code: "WY", name: "Wyoming" },
] as const;

export type StateCode = (typeof US_STATES)[number]["code"];

const stateName = (code: string) =>
  US_STATES.find((s) => s.code === code)?.name;

export const FINAL_CALL =
  "The seller and your local licensed dealer make the final call on what can ship to you.";

const RANK: Record<ShipRule["effect"], number> = {
  "ships-direct": 0,
  "ships-to-ffl": 1,
  restricted: 2,
  prohibited: 3,
};

const LEAD: Record<ShipRule["effect"], string> = {
  "ships-direct":
    "A rule on file says this kind of item can ship directly to your address.",
  "ships-to-ffl":
    "A rule on file says this ships to a licensed dealer (FFL), who completes the transfer.",
  restricted: "A rule on file restricts this item in your state.",
  prohibited:
    "A rule on file says this item may not be shipped to or possessed in your state.",
};

const FFL_NOTE =
  "Firearms bought online are transferred through a licensed dealer (FFL) you choose at checkout.";

function unknown(state: string, why: string): ShipCheck {
  return {
    state,
    status: "unknown",
    summary: `${why} ${FINAL_CALL}`,
    rules: [],
  };
}

/**
 * Most restrictive matching rule wins. `rules` defaults to the catalog's
 * sourced ship rules; tests pass fixtures.
 */
export function shipCheck(
  tags: readonly RegulatoryTag[],
  state?: string,
  rules: readonly ShipRule[] = catalogShipRules
): ShipCheck {
  const code = state?.trim().toUpperCase() ?? "";
  if (!code) {
    return unknown(
      "",
      "No ship-to state given, so no state rules were checked."
    );
  }
  const name = stateName(code);
  if (!name) {
    return unknown(code, `"${code}" is not a US state code we recognise.`);
  }
  const firearm = tags.some((t) => t.startsWith("firearm."));
  if (tags.length === 0) {
    return unknown(
      code,
      `No regulatory flags are on file for this item, so no ${name} rule was matched. That is not a finding that it can ship to you.`
    );
  }

  const matched = rules.filter(
    (r) =>
      tags.includes(r.tag) &&
      (r.states.includes("*") || r.states.includes(code))
  );
  if (matched.length === 0) {
    const ffl = firearm ? ` ${FFL_NOTE}` : "";
    return unknown(
      code,
      `No state-specific rule for ${name} is on file yet for this item, which is not the same as no restriction.${ffl}`
    );
  }

  const cite = (r: ShipRule) =>
    `${r.summary} (source: ${r.source.publisher}, checked ${r.lastVerified})`;
  const byRank = (a: ShipRule, b: ShipRule) => RANK[b.effect] - RANK[a.effect];
  // a seller's own shipping policy is evidence about that seller, not a
  // ruling on the item: a rule that is not one seller's policy decides the
  // status when there is one
  const general = matched.filter((r) => !r.retailerId).sort(byRank);
  const sellers = matched.filter((r) => r.retailerId).sort(byRank);
  const blocking = sellers.filter(
    (r) => r.effect === "restricted" || r.effect === "prohibited"
  );
  const sellerCount = new Set(blocking.map((r) => r.retailerId)).size;
  const sellerLine =
    sellerCount > 0
      ? `${sellerCount} seller${sellerCount === 1 ? "" : "s"} on file ${sellerCount === 1 ? "says it does" : "say they do"} not ship this kind of item to ${name}.`
      : "";

  const top = general[0];
  if (top) {
    return {
      state: code,
      status: top.effect,
      summary: `${LEAD[top.effect]} ${general.map(cite).join(" ")}${sellerLine ? ` ${sellerLine}` : ""} ${FINAL_CALL}`,
      rules: [...general, ...sellers],
    };
  }
  if (sellerCount > 0) {
    const shown = blocking.slice(0, 3).map(cite).join(" ");
    const more =
      blocking.length > 3 ? ` And ${blocking.length - 3} more on file.` : "";
    return {
      state: code,
      // their policies restrict it for them; whether it is lawful is not decided here
      status: "restricted",
      summary: `${sellerLine} ${shown}${more} Another seller may ship it, and this is not a statement of the law. ${FINAL_CALL}`,
      rules: sellers,
    };
  }
  const first = sellers[0] as ShipRule;
  return {
    state: code,
    status: first.effect,
    summary: `${LEAD[first.effect]} ${sellers.slice(0, 3).map(cite).join(" ")} ${FINAL_CALL}`,
    rules: sellers,
  };
}
