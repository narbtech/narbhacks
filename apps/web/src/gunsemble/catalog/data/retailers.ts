import type { z } from "zod";
import type { Retailer } from "../../contracts";

type R = z.input<typeof Retailer>;
type Check = R["vetting"]["checks"][number];

const DAY = "2026-11-22";

/** A page seen in a web search result on `day` (https only). */
const seen = (url: string, publisher: string, title: string) => ({
  url,
  publisher,
  kind: "retailer" as const,
  title,
  retrievedAt: DAY,
});

const pass = (
  id: Check["id"],
  url: string,
  publisher: string,
  title: string
): Check => ({
  id,
  pass: true,
  evidence: seen(url, publisher, title),
});
const fail = (id: Check["id"], note: string): Check => ({
  id,
  pass: false,
  note,
});

/**
 * Manufacturers and sellers the platform links out to, with how each was vetted.
 *
 * Only the approved retailers are researched here so far. Manufacturer records
 * are not present yet (research budget was exhausted before they could be sourced).
 * Retailer `searchUrl` is set only where the store's own page published one, read on
 * 2026-11-23: a site-search form on its home page, or a SearchAction in its JSON-LD (see
 * research/retailer-search.md for the evidence per store). No store published an OpenSearch
 * description. Stores without a template (page refused automated reading, no search form
 * or SearchAction in the page source, or a redirect to a host that is not allowed) fall back
 * to a web search limited to the store's domain.
 */
export const RETAILERS: R[] = [
  {
    id: "brownells",
    name: "Brownells",
    domain: "brownells.com",
    type: "retailer",
    sells: ["firearms", "accessories", "ammunition"],
    fflPolicy:
      "Items that require a licensed dealer ship to an FFL holder the buyer selects (a participating Featured Dealer or one the buyer arranges), and the dealer completes the transfer.",
    fflPolicySource: seen(
      "https://www.brownells.com/help/shipping-and-payments/ffl-items/",
      "Brownells",
      "FFL Items, Ordering Process & More"
    ),
    vetting: {
      status: "vetted",
      vettedAt: DAY,
      checks: [
        pass(
          "https",
          "https://www.brownells.com/our-story/",
          "Brownells",
          "All About Brownells - A History"
        ),
        pass(
          "established-business",
          "https://www.brownells.com/our-story/",
          "Brownells",
          "All About Brownells - A History"
        ),
        pass(
          "ffl-transfer-policy",
          "https://www.brownells.com/help/shipping-and-payments/ffl-items/",
          "Brownells",
          "FFL Items, Ordering Process & More"
        ),
        pass(
          "returns-policy",
          "https://prod.brownells.com/help/shopping/returns-policy-process/",
          "Brownells",
          "Brownells Product Returns Policy & Process"
        ),
      ],
    },
  },
  {
    id: "midwayusa",
    name: "MidwayUSA",
    domain: "midwayusa.com",
    type: "retailer",
    sells: ["firearms", "accessories", "ammunition"],
    fflPolicy:
      "Firearms ship only to a participating FFL dealer chosen by the buyer, who passes a background check there before taking possession.",
    fflPolicySource: seen(
      "https://www.midwayusa.com/buy-guns-online",
      "MidwayUSA",
      "Buy Guns Online and Shop MidwayUSA"
    ),
    vetting: {
      status: "vetted",
      vettedAt: DAY,
      checks: [
        pass(
          "https",
          "https://www.midwayusa.com/company-history",
          "MidwayUSA",
          "MidwayUSA - Company History"
        ),
        pass(
          "established-business",
          "https://www.midwayusa.com/company-history",
          "MidwayUSA",
          "MidwayUSA - Company History"
        ),
        pass(
          "ffl-transfer-policy",
          "https://www.midwayusa.com/buy-guns-online",
          "MidwayUSA",
          "Buy Guns Online and Shop MidwayUSA"
        ),
        pass(
          "returns-policy",
          "https://www.midwayusa.com/returns-policy",
          "MidwayUSA",
          "Customer Friendly Returns"
        ),
      ],
    },
  },
  {
    id: "primary-arms",
    searchUrl: "https://www.primaryarms.com/search?keywords={q}",
    name: "Primary Arms",
    domain: "primaryarms.com",
    type: "retailer",
    sells: ["firearms", "accessories"],
    fflPolicy:
      "Most firearms are bought online and shipped to a local FFL the buyer selects at checkout, where the dealer runs the background check and transfers the gun.",
    fflPolicySource: seen(
      "https://www.primaryarms.com/in-store-pickup",
      "Primary Arms",
      "Pickup Center"
    ),
    vetting: {
      status: "vetted",
      vettedAt: DAY,
      checks: [
        pass(
          "https",
          "https://www.primaryarms.com/about-us",
          "Primary Arms",
          "About Us"
        ),
        pass(
          "established-business",
          "https://www.primaryarms.com/about-us",
          "Primary Arms",
          "About Us"
        ),
        pass(
          "ffl-transfer-policy",
          "https://www.primaryarms.com/in-store-pickup",
          "Primary Arms",
          "Pickup Center"
        ),
        pass(
          "returns-policy",
          "https://www.primaryarms.com/return-policy",
          "Primary Arms",
          "Return Policy"
        ),
      ],
    },
  },
  {
    id: "opticsplanet",
    name: "OpticsPlanet",
    domain: "opticsplanet.com",
    type: "retailer",
    sells: ["accessories", "ammunition"],
    vetting: {
      status: "vetted",
      vettedAt: DAY,
      checks: [
        pass(
          "https",
          "https://www.opticsplanet.com/about-us.html",
          "OpticsPlanet",
          "About OpticsPlanet"
        ),
        pass(
          "established-business",
          "https://www.opticsplanet.com/about-us.html",
          "OpticsPlanet",
          "About OpticsPlanet"
        ),
        pass(
          "returns-policy",
          "https://www.opticsplanet.com/return-policy.html",
          "OpticsPlanet",
          "Our Return Policy"
        ),
      ],
    },
  },
  {
    id: "palmetto-state-armory",
    name: "Palmetto State Armory",
    domain: "palmettostatearmory.com",
    type: "retailer",
    sells: ["firearms", "accessories"],
    vetting: {
      status: "unvetted",
      vettedAt: DAY,
      checks: [
        pass(
          "https",
          "https://palmettostatearmory.com/about-psa.html",
          "Palmetto State Armory",
          "About Palmetto State Armory"
        ),
        pass(
          "established-business",
          "https://palmettostatearmory.com/about-psa.html",
          "Palmetto State Armory",
          "About Palmetto State Armory"
        ),
        fail(
          "ffl-transfer-policy",
          "Search surfaced only a shipping-restrictions page and customer forum posts, not an official page explaining FFL transfers."
        ),
        fail("returns-policy", "No returns policy page was seen."),
      ],
    },
  },
  {
    id: "sportsmans-warehouse",
    searchUrl: "https://www.sportsmans.com/search/?text={q}",
    name: "Sportsman's Warehouse",
    domain: "sportsmans.com",
    type: "retailer",
    sells: ["firearms", "accessories", "ammunition"],
    fflPolicy:
      "Online gun orders can ship to a Sportsman's Warehouse store or to a participating local FFL dealer through its Local Firearm Dealer Shipping Program; guns only go to a licensed dealer.",
    fflPolicySource: seen(
      "https://www.sportsmans.com/buy-guns-online",
      "Sportsman's Warehouse",
      "Online Guns & Firearms - Buy Guns Online"
    ),
    vetting: {
      status: "vetted",
      vettedAt: DAY,
      checks: [
        pass(
          "https",
          "https://www.sportsmans.com/about-us",
          "Sportsman's Warehouse",
          "About Sportsman's Warehouse"
        ),
        pass(
          "established-business",
          "https://www.sportsmans.com/about-us",
          "Sportsman's Warehouse",
          "About Sportsman's Warehouse"
        ),
        pass(
          "ffl-transfer-policy",
          "https://www.sportsmans.com/buy-guns-online",
          "Sportsman's Warehouse",
          "Online Guns & Firearms - Buy Guns Online"
        ),
        fail("returns-policy", "No returns policy page was seen."),
      ],
    },
  },
  {
    id: "bass-pro",
    name: "Bass Pro Shops",
    domain: "basspro.com",
    type: "retailer",
    sells: ["firearms", "accessories"],
    fflPolicy:
      "Firearms bought online ship to a Bass Pro Shops or Cabela's store, where the buyer passes the background check in person; transfer to an outside FFL must be arranged with the store.",
    fflPolicySource: seen(
      "https://help.basspro.com/online-shopping-37651ec7/can-i-purchase-a-firearm-online-through-bass-pro-shops-1133f349",
      "Bass Pro Shops",
      "Can I Purchase a Firearm Online Through Bass Pro Shops?"
    ),
    vetting: {
      status: "vetted",
      vettedAt: DAY,
      checks: [
        pass(
          "https",
          "https://about.basspro.com/",
          "Bass Pro Shops",
          "The Bass Pro Shops Story"
        ),
        pass(
          "established-business",
          "https://about.basspro.com/",
          "Bass Pro Shops",
          "The Bass Pro Shops Story"
        ),
        pass(
          "ffl-transfer-policy",
          "https://help.basspro.com/online-shopping-37651ec7/can-i-purchase-a-firearm-online-through-bass-pro-shops-1133f349",
          "Bass Pro Shops",
          "Can I Purchase a Firearm Online Through Bass Pro Shops?"
        ),
        fail("returns-policy", "No returns policy page was seen."),
      ],
    },
  },
  {
    id: "cabelas",
    name: "Cabela's",
    domain: "cabelas.com",
    type: "retailer",
    sells: ["firearms", "accessories"],
    fflPolicy:
      "Online firearm orders ship only to a Bass Pro Shops or Cabela's store, where possession transfers in person after the background check; outside-FFL transfers are arranged with the store.",
    fflPolicySource: seen(
      "https://assets.cabelas.com/shop/en/online-firearm-purchase-guidelines",
      "Cabela's",
      "Cabela's Online Firearm Purchase Guidelines"
    ),
    vetting: {
      status: "vetted",
      vettedAt: DAY,
      checks: [
        pass(
          "https",
          "https://www.cabelas.com/shop/en/about-us?lcab.rdr=TRUE&pageName=CompanyHistory",
          "Cabela's",
          "About Us"
        ),
        pass(
          "established-business",
          "https://www.cabelas.com/shop/en/about-us?lcab.rdr=TRUE&pageName=CompanyHistory",
          "Cabela's",
          "About Us"
        ),
        pass(
          "ffl-transfer-policy",
          "https://assets.cabelas.com/shop/en/online-firearm-purchase-guidelines",
          "Cabela's",
          "Cabela's Online Firearm Purchase Guidelines"
        ),
        fail("returns-policy", "No general returns policy page was seen."),
      ],
    },
  },
  {
    id: "grabagun",
    name: "GrabAGun",
    domain: "grabagun.com",
    type: "retailer",
    sells: ["firearms", "accessories", "ammunition"],
    fflPolicy:
      "Firearms must ship to an FFL dealer the buyer chooses at checkout; the dealer handles the paperwork and background check before handing over the gun.",
    fflPolicySource: seen(
      "https://grabagun.com/ordering-guide",
      "GrabAGun",
      "How to Buy a Gun Online"
    ),
    vetting: {
      status: "vetted",
      vettedAt: DAY,
      checks: [
        pass("https", "https://grabagun.com/about-us", "GrabAGun", "About Us"),
        pass(
          "established-business",
          "https://grabagun.com/about-us",
          "GrabAGun",
          "About Us"
        ),
        pass(
          "ffl-transfer-policy",
          "https://grabagun.com/ordering-guide",
          "GrabAGun",
          "How to Buy a Gun Online"
        ),
        fail("returns-policy", "No returns policy page was seen."),
      ],
    },
  },
  {
    id: "buds-gun-shop",
    searchUrl: "https://www.budsgunshop.com/products?q={q}",
    name: "Bud's Gun Shop",
    domain: "budsgunshop.com",
    type: "retailer",
    sells: ["firearms", "accessories"],
    fflPolicy:
      "Guns sold to individuals online ship to a local FFL dealer chosen at checkout, where the buyer completes the background check and takes possession.",
    fflPolicySource: seen(
      "https://www.budsgunshop.com/info-center",
      "Bud's Gun Shop",
      "Information Center"
    ),
    vetting: {
      status: "vetted",
      vettedAt: DAY,
      checks: [
        pass(
          "https",
          "https://www.budsgunshop.com/whybuy.php",
          "Bud's Gun Shop",
          "Why Buy From Bud's"
        ),
        pass(
          "established-business",
          "https://www.budsgunshop.com/whybuy.php",
          "Bud's Gun Shop",
          "Why Buy From Bud's"
        ),
        pass(
          "ffl-transfer-policy",
          "https://www.budsgunshop.com/info-center",
          "Bud's Gun Shop",
          "Information Center"
        ),
        fail("returns-policy", "No returns policy page was seen."),
      ],
    },
  },
  {
    id: "euro-optic",
    name: "EuroOptic",
    domain: "eurooptic.com",
    type: "retailer",
    sells: ["firearms", "accessories"],
    fflPolicy:
      "Firearms and other FFL-restricted items ship only to US addresses and must go to a licensed dealer for transfer.",
    fflPolicySource: seen(
      "https://EuroOptic.com/shippingterms.aspx",
      "EuroOptic",
      "Shipping terms"
    ),
    vetting: {
      status: "vetted",
      vettedAt: DAY,
      checks: [
        pass(
          "https",
          "https://www.eurooptic.com/about-us",
          "EuroOptic",
          "about us"
        ),
        pass(
          "established-business",
          "https://www.eurooptic.com/about-us",
          "EuroOptic",
          "about us"
        ),
        pass(
          "ffl-transfer-policy",
          "https://EuroOptic.com/shippingterms.aspx",
          "EuroOptic",
          "Shipping terms"
        ),
        fail("returns-policy", "No returns policy page was seen."),
      ],
    },
  },
  {
    id: "rainier-arms",
    name: "Rainier Arms",
    domain: "rainierarms.com",
    type: "retailer",
    sells: ["firearms", "accessories"],
    fflPolicy:
      "Firearms ship only to FFL addresses; the buyer's dealer must have its license on file with Rainier Arms before the order ships.",
    fflPolicySource: seen(
      "https://www.rainierarms.com/faq/",
      "Rainier Arms",
      "FAQ"
    ),
    vetting: {
      status: "vetted",
      vettedAt: DAY,
      checks: [
        pass(
          "https",
          "https://www.rainierarms.com/about/",
          "Rainier Arms",
          "About Rainier Arms"
        ),
        pass(
          "established-business",
          "https://www.rainierarms.com/about/",
          "Rainier Arms",
          "About Rainier Arms"
        ),
        pass(
          "ffl-transfer-policy",
          "https://www.rainierarms.com/faq/",
          "Rainier Arms",
          "FAQ"
        ),
        fail("returns-policy", "No returns policy page was seen."),
      ],
    },
  },
  {
    id: "academy",
    name: "Academy Sports + Outdoors",
    domain: "academy.com",
    type: "retailer",
    sells: ["firearms", "accessories"],
    fflPolicy:
      "Firearms bought online ship to the buyer's chosen Academy store, where the buyer completes the paperwork and background check in person.",
    fflPolicySource: seen(
      "https://www.academy.com/help/firearm-purchases",
      "Academy Sports + Outdoors",
      "Firearms Purchases"
    ),
    vetting: {
      status: "vetted",
      vettedAt: DAY,
      checks: [
        pass(
          "https",
          "https://corporate.academy.com/our-history/index.html",
          "Academy Sports + Outdoors",
          "Our History - ASO - Academy Corporate"
        ),
        pass(
          "established-business",
          "https://corporate.academy.com/our-history/index.html",
          "Academy Sports + Outdoors",
          "Our History - ASO - Academy Corporate"
        ),
        pass(
          "ffl-transfer-policy",
          "https://www.academy.com/help/firearm-purchases",
          "Academy Sports + Outdoors",
          "Firearms Purchases"
        ),
        fail("returns-policy", "No returns policy page was seen."),
      ],
    },
  },
  {
    id: "scheels",
    name: "SCHEELS",
    domain: "scheels.com",
    type: "retailer",
    sells: ["firearms", "accessories"],
    fflPolicy:
      "SCHEELS can ship many firearms to the buyer's local FFL dealer, arranged through the store that has the gun in stock.",
    fflPolicySource: seen(
      "https://www.scheels.com/policies/shipping-policy",
      "SCHEELS",
      "SCHEELS.com Shipping Policy"
    ),
    vetting: {
      status: "vetted",
      vettedAt: DAY,
      checks: [
        pass(
          "https",
          "https://www.scheels.com/our-history",
          "SCHEELS",
          "The History of SCHEELS"
        ),
        pass(
          "established-business",
          "https://www.scheels.com/our-history",
          "SCHEELS",
          "The History of SCHEELS"
        ),
        pass(
          "ffl-transfer-policy",
          "https://www.scheels.com/policies/shipping-policy",
          "SCHEELS",
          "SCHEELS.com Shipping Policy"
        ),
        fail("returns-policy", "No returns policy page was seen."),
      ],
    },
  },
  {
    id: "kygunco",
    name: "KYGUNCO",
    domain: "kygunco.com",
    type: "retailer",
    sells: ["firearms", "accessories", "ammunition"],
    fflPolicy:
      "All firearms ship to an FFL dealer the buyer selects; the buyer should confirm the dealer will accept the transfer before ordering.",
    fflPolicySource: seen(
      "https://www.kygunco.com/page/shipping-policy",
      "KYGUNCO",
      "Shipping Policy"
    ),
    vetting: {
      status: "vetted",
      vettedAt: DAY,
      checks: [
        pass(
          "https",
          "https://www.kygunco.com/about",
          "KYGUNCO",
          "The KYGUNCO Story"
        ),
        pass(
          "established-business",
          "https://www.kygunco.com/about",
          "KYGUNCO",
          "The KYGUNCO Story"
        ),
        pass(
          "ffl-transfer-policy",
          "https://www.kygunco.com/page/shipping-policy",
          "KYGUNCO",
          "Shipping Policy"
        ),
        pass(
          "returns-policy",
          "https://www.kygunco.com/page/return-policy",
          "KYGUNCO",
          "Return Policy"
        ),
      ],
    },
  },
  {
    id: "guns-com",
    name: "Guns.com",
    domain: "guns.com",
    type: "retailer",
    sells: ["firearms"],
    fflPolicy:
      "All firearms are sent directly to a local FFL gun store, where the buyer completes the ATF paperwork and background check.",
    fflPolicySource: seen(
      "https://www.guns.com/help",
      "Guns.com",
      "Help Center"
    ),
    vetting: {
      status: "vetted",
      vettedAt: DAY,
      checks: [
        pass(
          "https",
          "https://www.guns.com/about-us",
          "Guns.com",
          "About Us - Easy, Local, Supportive"
        ),
        pass(
          "established-business",
          "https://www.guns.com/about-us",
          "Guns.com",
          "About Us - Easy, Local, Supportive"
        ),
        pass(
          "ffl-transfer-policy",
          "https://www.guns.com/help",
          "Guns.com",
          "Help Center"
        ),
        fail("returns-policy", "No returns policy page was seen."),
      ],
    },
  },
  {
    id: "lucky-gunner",
    name: "Lucky Gunner",
    domain: "luckygunner.com",
    type: "retailer",
    sells: ["ammunition"],
    vetting: {
      status: "vetted",
      vettedAt: DAY,
      checks: [
        pass(
          "https",
          "https://www.luckygunner.com/about-us",
          "Lucky Gunner",
          "About Us"
        ),
        pass(
          "established-business",
          "https://www.luckygunner.com/about-us",
          "Lucky Gunner",
          "About Us"
        ),
        pass(
          "returns-policy",
          "https://www.luckygunner.com/faq-returns-replacements-refunds",
          "Lucky Gunner",
          "FAQ - Returns, Replacements, and Refunds"
        ),
      ],
    },
  },
  {
    id: "sgammo",
    name: "SGAmmo",
    domain: "sgammo.com",
    type: "retailer",
    sells: ["ammunition"],
    vetting: {
      status: "unvetted",
      vettedAt: DAY,
      checks: [
        pass("https", "https://sgammo.com/contact-us/", "SGAmmo", "Contact Us"),
        fail(
          "established-business",
          "No about or company page was seen; only a contact form page and policy pages."
        ),
        pass(
          "returns-policy",
          "https://sgammo.com/shipping-returns/",
          "SGAmmo",
          "Shipping & Returns"
        ),
      ],
    },
  },
  {
    id: "target-sports-usa",
    searchUrl:
      "https://www.targetsportsusa.com/search?q={q}&options%5Bprefix%5D=last",
    name: "Target Sports USA",
    domain: "targetsportsusa.com",
    type: "retailer",
    sells: ["firearms", "accessories", "ammunition"],
    fflPolicy:
      "Firearms must ship to a licensed dealer chosen before ordering, who runs the background check; the buyer should confirm the dealer accepts the transfer first.",
    fflPolicySource: seen(
      "https://www.targetsportsusa.com/t-howtobuyagunonline.aspx",
      "Target Sports USA",
      "How to purchase a gun online"
    ),
    vetting: {
      status: "unvetted",
      vettedAt: DAY,
      checks: [
        pass(
          "https",
          "https://www.targetsportsusa.com/pages/shipping",
          "Target Sports USA",
          "Shipping Policy Page"
        ),
        fail(
          "established-business",
          "No about or company page was seen (research budget ran out before a second search)."
        ),
        pass(
          "ffl-transfer-policy",
          "https://www.targetsportsusa.com/t-howtobuyagunonline.aspx",
          "Target Sports USA",
          "How to purchase a gun online"
        ),
        pass(
          "returns-policy",
          "https://www.targetsportsusa.com/pages/terms-conditions",
          "Target Sports USA",
          "Terms & Conditions"
        ),
      ],
    },
  },
  {
    id: "natchez",
    name: "Natchez Shooters Supplies",
    domain: "natchezss.com",
    type: "retailer",
    sells: ["firearms", "accessories", "ammunition"],
    vetting: {
      status: "unvetted",
      vettedAt: DAY,
      checks: [
        pass(
          "https",
          "https://www.natchezss.com/shooting",
          "Natchez Shooters Supplies",
          "Shooting"
        ),
        fail("established-business", "No about or company page was seen."),
        fail("ffl-transfer-policy", "No FFL transfer page was seen."),
        fail(
          "returns-policy",
          "Only a passing mention of a return and exchange policy was seen, not the policy page."
        ),
      ],
    },
  },
];
