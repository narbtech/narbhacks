import type { z } from "zod";
import type { ShipRule } from "../../contracts";

/**
 * Sourced shipping restrictions. Every rule here is one seller's own published
 * policy (retailerId set); none is a statement of law.
 */
export const SHIP_RULES: z.input<typeof ShipRule>[] = [
  // KYGUNCO: https://www.kygunco.com/page/shipping-policy
  {
    id: "kygunco-ammunition-restricted",
    retailerId: "kygunco",
    tag: "ammunition",
    states: ["AK", "HI"],
    effect: "restricted",
    summary:
      "KYGUNCO's shipping policy says it cannot ship ammunition to Alaska or Hawaii.",
    source: {
      url: "https://www.kygunco.com/page/shipping-policy",
      publisher: "KYGUNCO",
      kind: "retailer",
      title: "Shipping Policy | Easy, Safe, and Fast Delivery",
      retrievedAt: "2026-11-23",
    },
    lastVerified: "2026-11-23",
  },
  {
    id: "kygunco-ammunition-ships-to-ffl",
    retailerId: "kygunco",
    tag: "ammunition",
    states: ["CA", "MA", "NY"],
    effect: "ships-to-ffl",
    summary:
      "KYGUNCO's shipping policy says ammunition must ship to an FFL dealer in California, Massachusetts and New York.",
    source: {
      url: "https://www.kygunco.com/page/shipping-policy",
      publisher: "KYGUNCO",
      kind: "retailer",
      title: "Shipping Policy | Easy, Safe, and Fast Delivery",
      retrievedAt: "2026-11-23",
    },
    lastVerified: "2026-11-23",
  },
  {
    id: "kygunco-handgun-ships-to-ffl",
    retailerId: "kygunco",
    tag: "firearm.handgun",
    states: ["*"],
    effect: "ships-to-ffl",
    summary:
      "KYGUNCO's shipping policy says all firearms, including handguns, must be shipped to a Federal Firearms License dealer.",
    source: {
      url: "https://www.kygunco.com/page/shipping-policy",
      publisher: "KYGUNCO",
      kind: "retailer",
      title: "Shipping Policy | Easy, Safe, and Fast Delivery",
      retrievedAt: "2026-11-23",
    },
    lastVerified: "2026-11-23",
  },
  {
    id: "kygunco-rifle-ships-to-ffl",
    retailerId: "kygunco",
    tag: "firearm.rifle",
    states: ["*"],
    effect: "ships-to-ffl",
    summary:
      "KYGUNCO's shipping policy says all firearms, including rifles, must be shipped to a Federal Firearms License dealer.",
    source: {
      url: "https://www.kygunco.com/page/shipping-policy",
      publisher: "KYGUNCO",
      kind: "retailer",
      title: "Shipping Policy | Easy, Safe, and Fast Delivery",
      retrievedAt: "2026-11-23",
    },
    lastVerified: "2026-11-23",
  },
  {
    id: "kygunco-shotgun-ships-to-ffl",
    retailerId: "kygunco",
    tag: "firearm.shotgun",
    states: ["*"],
    effect: "ships-to-ffl",
    summary:
      "KYGUNCO's shipping policy says all firearms, including shotguns, must be shipped to a Federal Firearms License dealer.",
    source: {
      url: "https://www.kygunco.com/page/shipping-policy",
      publisher: "KYGUNCO",
      kind: "retailer",
      title: "Shipping Policy | Easy, Safe, and Fast Delivery",
      retrievedAt: "2026-11-23",
    },
    lastVerified: "2026-11-23",
  },
  // Target Sports USA: /pages/gun-ammo-laws (state table) and /pages/shipping
  {
    id: "target-sports-usa-magazine-over-10",
    retailerId: "target-sports-usa",
    tag: "magazine.over-10",
    states: ["CA", "CT", "IL", "MA", "MD", "NJ", "NY"],
    effect: "restricted",
    summary:
      "Target Sports USA's Gun & Ammo Laws page lists these states as ones where it does not sell magazines and feeding devices over 10 rounds.",
    source: {
      url: "https://www.targetsportsusa.com/pages/gun-ammo-laws",
      publisher: "Target Sports USA",
      kind: "retailer",
      title: "Gun Ammo Laws \u2013 Target Sports USA",
      retrievedAt: "2026-11-23",
    },
    lastVerified: "2026-11-23",
  },
  {
    id: "target-sports-usa-magazine-over-15",
    retailerId: "target-sports-usa",
    tag: "magazine.over-15",
    states: ["CO"],
    effect: "restricted",
    summary:
      "Target Sports USA's Gun & Ammo Laws page lists Colorado as a state where it does not sell magazines and feeding devices over 15 rounds.",
    source: {
      url: "https://www.targetsportsusa.com/pages/gun-ammo-laws",
      publisher: "Target Sports USA",
      kind: "retailer",
      title: "Gun Ammo Laws \u2013 Target Sports USA",
      retrievedAt: "2026-11-23",
    },
    lastVerified: "2026-11-23",
  },
  {
    id: "target-sports-usa-ammunition-restricted",
    retailerId: "target-sports-usa",
    tag: "ammunition",
    states: ["AK", "DC", "HI"],
    effect: "restricted",
    summary:
      "Target Sports USA's Gun & Ammo Laws page says it makes no direct ammunition sales to Alaska or Hawaii residents (it will ship to a freight forwarder the customer chooses) and no ammunition sales to Washington DC.",
    source: {
      url: "https://www.targetsportsusa.com/pages/gun-ammo-laws",
      publisher: "Target Sports USA",
      kind: "retailer",
      title: "Gun Ammo Laws \u2013 Target Sports USA",
      retrievedAt: "2026-11-23",
    },
    lastVerified: "2026-11-23",
  },
  {
    id: "target-sports-usa-ammunition-ships-to-ffl",
    retailerId: "target-sports-usa",
    tag: "ammunition",
    states: ["CA"],
    effect: "ships-to-ffl",
    summary:
      "Target Sports USA's Gun & Ammo Laws page says California ammunition orders must be shipped to an FFL dealer, and that it cannot deliver to residential addresses in the City of Los Angeles.",
    source: {
      url: "https://www.targetsportsusa.com/pages/gun-ammo-laws",
      publisher: "Target Sports USA",
      kind: "retailer",
      title: "Gun Ammo Laws \u2013 Target Sports USA",
      retrievedAt: "2026-11-23",
    },
    lastVerified: "2026-11-23",
  },
  {
    id: "target-sports-usa-handgun-ships-to-ffl",
    retailerId: "target-sports-usa",
    tag: "firearm.handgun",
    states: ["*"],
    effect: "ships-to-ffl",
    summary:
      "Target Sports USA's shipping policy page says firearms, including handguns, must be shipped to a licensed FFL dealer for transfer.",
    source: {
      url: "https://www.targetsportsusa.com/pages/shipping",
      publisher: "Target Sports USA",
      kind: "retailer",
      title: "Shipping Policy Page \u2013 Target Sports USA",
      retrievedAt: "2026-11-23",
    },
    lastVerified: "2026-11-23",
  },
  {
    id: "target-sports-usa-rifle-ships-to-ffl",
    retailerId: "target-sports-usa",
    tag: "firearm.rifle",
    states: ["*"],
    effect: "ships-to-ffl",
    summary:
      "Target Sports USA's shipping policy page says firearms, including rifles, must be shipped to a licensed FFL dealer for transfer.",
    source: {
      url: "https://www.targetsportsusa.com/pages/shipping",
      publisher: "Target Sports USA",
      kind: "retailer",
      title: "Shipping Policy Page \u2013 Target Sports USA",
      retrievedAt: "2026-11-23",
    },
    lastVerified: "2026-11-23",
  },
  {
    id: "target-sports-usa-shotgun-ships-to-ffl",
    retailerId: "target-sports-usa",
    tag: "firearm.shotgun",
    states: ["*"],
    effect: "ships-to-ffl",
    summary:
      "Target Sports USA's shipping policy page says firearms, including shotguns, must be shipped to a licensed FFL dealer for transfer.",
    source: {
      url: "https://www.targetsportsusa.com/pages/shipping",
      publisher: "Target Sports USA",
      kind: "retailer",
      title: "Shipping Policy Page \u2013 Target Sports USA",
      retrievedAt: "2026-11-23",
    },
    lastVerified: "2026-11-23",
  },
];
