import { describe, expect, it } from "vitest";
import type { ShipRule } from "../contracts";
import { shipCheck } from "./shipping";
import {
  orderForState,
  sellerShipNote,
  stateFlag,
  stateFlagLabel,
} from "./state";

const source = {
  url: "https://shop.example.com/shipping-restrictions",
  publisher: "Example Shop",
  kind: "retailer" as const,
  title: "Shipping restrictions",
  retrievedAt: "2026-11-23",
};
const rule = (
  r: Partial<ShipRule> & Pick<ShipRule, "id" | "tag" | "states">
): ShipRule => ({
  effect: "restricted",
  summary: "Example Shop's page says it does not ship this to this state.",
  source,
  lastVerified: "2026-11-23",
  ...r,
});

const rules: ShipRule[] = [
  rule({
    id: "alpha-mag10",
    retailerId: "alpha",
    tag: "magazine.over-10",
    states: ["CA", "NY"],
  }),
  rule({
    id: "beta-mag10",
    retailerId: "beta",
    tag: "magazine.over-10",
    states: ["CA"],
  }),
  rule({
    id: "alpha-supp",
    retailerId: "alpha",
    tag: "nfa.suppressor",
    states: ["CA"],
  }),
  rule({
    id: "alpha-ffl",
    retailerId: "alpha",
    tag: "firearm.handgun",
    states: ["*"],
    effect: "ships-to-ffl",
  }),
  rule({
    id: "law-supp",
    tag: "nfa.suppressor",
    states: ["HI"],
    effect: "prohibited",
  }),
];

describe("sellerShipNote", () => {
  it("is null without a state, without flags, or when the seller has said nothing", () => {
    expect(
      sellerShipNote("alpha", ["magazine.over-10"], null, rules)
    ).toBeNull();
    expect(sellerShipNote("alpha", [], "CA", rules)).toBeNull();
    expect(
      sellerShipNote("gamma", ["magazine.over-10"], "CA", rules)
    ).toBeNull();
    expect(
      sellerShipNote("beta", ["magazine.over-10"], "NY", rules)
    ).toBeNull();
  });

  it("reports the seller's own policy for that state, whatever the case of the code", () => {
    const n = sellerShipNote("alpha", ["magazine.over-10"], "ca", rules);
    expect(n?.blocked).toBe(true);
    expect(n?.effect).toBe("restricted");
    expect(n?.rules.map((r) => r.id)).toEqual(["alpha-mag10"]);
  });

  it("does not treat a rule that the item ships to a dealer as a block", () => {
    const n = sellerShipNote("alpha", ["firearm.handgun"], "TX", rules);
    expect(n?.effect).toBe("ships-to-ffl");
    expect(n?.blocked).toBe(false);
  });

  it("never applies one seller's policy to another, or a rule of law to a seller", () => {
    expect(sellerShipNote("beta", ["nfa.suppressor"], "CA", rules)).toBeNull();
    expect(sellerShipNote("alpha", ["nfa.suppressor"], "HI", rules)).toBeNull();
  });
});

describe("orderForState", () => {
  const listings = [
    { retailerId: "alpha", n: 1 },
    { retailerId: "gamma", n: 2 },
    { retailerId: "beta", n: 3 },
    { retailerId: "delta", n: 4 },
  ];

  it("moves sellers that do not ship there to the end and keeps everyone", () => {
    const out = orderForState(listings, ["magazine.over-10"], "CA", rules);
    expect(out.map((x) => x.listing.retailerId)).toEqual([
      "gamma",
      "delta",
      "alpha",
      "beta",
    ]);
    expect(out.filter((x) => x.note?.blocked).length).toBe(2);
  });

  it("keeps the given order where nothing is on file for the state", () => {
    const out = orderForState(listings, ["magazine.over-10"], "TX", rules);
    expect(out.map((x) => x.listing.n)).toEqual([1, 2, 3, 4]);
    expect(out.every((x) => x.note === null)).toBe(true);
    expect(
      orderForState(listings, ["magazine.over-10"], null, rules).map(
        (x) => x.listing.n
      )
    ).toEqual([1, 2, 3, 4]);
  });
});

describe("stateFlag", () => {
  it("is null where nothing on file restricts the item: that is not a finding that it ships", () => {
    expect(stateFlag(["magazine.over-10"], "TX", rules)).toBeNull();
    expect(stateFlag(["magazine.over-10"], "", rules)).toBeNull();
    expect(stateFlag([], "CA", rules)).toBeNull();
    // a rule that it ships to a dealer is not a restriction
    expect(stateFlag(["firearm.handgun"], "TX", rules)).toBeNull();
  });

  it("counts the sellers whose policy restricts the item", () => {
    const f = stateFlag(["magazine.over-10"], "CA", rules);
    expect(f).toMatchObject({
      effect: "restricted",
      sellers: 2,
      general: false,
    });
    expect(stateFlagLabel(f as NonNullable<typeof f>, "CA")).toBe(
      "2 sellers do not ship this to CA"
    );
    const one = stateFlag(["magazine.over-10"], "NY", rules);
    expect(stateFlagLabel(one as NonNullable<typeof one>, "NY")).toBe(
      "1 seller does not ship this to NY"
    );
  });

  it("says restricted or not allowed only on a rule that is not one seller's policy", () => {
    const f = stateFlag(["nfa.suppressor"], "HI", rules);
    expect(f).toMatchObject({
      effect: "prohibited",
      general: true,
      sellers: 0,
    });
    expect(stateFlagLabel(f as NonNullable<typeof f>, "HI")).toBe(
      "Not allowed in HI, per a rule on file"
    );
    // sellers alone never produce "not allowed"
    expect(stateFlag(["nfa.suppressor"], "CA", rules)).toMatchObject({
      effect: "restricted",
      general: false,
      sellers: 1,
    });
  });
});

describe("shipCheck with sellers' policies", () => {
  it("says sellers do not ship it, names them, and does not call it the law", () => {
    const c = shipCheck(["magazine.over-10"], "CA", rules);
    expect(c.status).toBe("restricted");
    expect(c.summary).toMatch(
      /^2 sellers on file say they do not ship this kind of item to California\./
    );
    expect(c.summary).toContain("not a statement of the law");
    expect(c.summary).toContain(
      "The seller and your local licensed dealer make the final call"
    );
    expect(c.rules.length).toBe(2);
  });

  it("lets a rule that is not a seller's policy decide the status", () => {
    const c = shipCheck(["nfa.suppressor"], "HI", rules);
    expect(c.status).toBe("prohibited");
    expect(shipCheck(["nfa.suppressor"], "CA", rules).status).toBe(
      "restricted"
    );
  });

  it("stays unknown where nothing is on file for the state", () => {
    const c = shipCheck(["magazine.over-10"], "TX", rules);
    expect(c.status).toBe("unknown");
    expect(c.summary).toContain("not the same as no restriction");
  });

  it("reports a seller's ships-to-a-dealer policy as that, not as a restriction", () => {
    expect(shipCheck(["firearm.handgun"], "TX", rules).status).toBe(
      "ships-to-ffl"
    );
  });
});
