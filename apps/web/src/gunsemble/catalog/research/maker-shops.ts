import type { z } from "zod";
import type { CartRef, MakerShop } from "../../contracts";

/**
 * How each maker's own online shop sells the parts we link to, read from
 * the product pages already on file (2026-11-23). No cart, checkout or
 * account address was ever requested: only what a product page shows.
 *
 * `sellsDirect` is true only where the product page itself carries a
 * working add-to-cart control. A maker with no entry here is treated as
 * not known to sell direct, and its page is offered as a place to see the
 * item.
 */
export const MAKER_SHOPS: z.input<typeof MakerShop>[] = [
  {
    host: "magpul.com",
    publisher: "Magpul",
    platform: "magento",
    sellsDirect: true,
    evidence:
      "Product pages carry an add-to-cart form with a quantity box, 'In stock' and a price. Adding to the cart is a form post with a per-visit key, so no link pre-loads the cart.",
    checkedAt: "2026-11-23",
  },
  {
    host: "wilsoncombat.com",
    publisher: "Wilson Combat",
    platform: "bigcommerce",
    sellsDirect: true,
    evidence:
      "Product pages carry a cart.php form with action=add, a product id, a quantity control and an 'Add to Cart' button. The parts on file are simple products with no options.",
    checkedAt: "2026-11-23",
  },
  {
    host: "www.hogueinc.com",
    publisher: "Hogue",
    platform: "magento",
    sellsDirect: true,
    evidence:
      "Product pages carry an 'Add To Cart' button with a quantity box. Adding to the cart is a form post with a per-visit key, so no link pre-loads the cart.",
    checkedAt: "2026-11-23",
  },
  {
    host: "www.surefire.com",
    publisher: "SureFire",
    platform: "bigcommerce",
    sellsDirect: false,
    evidence:
      "Mixed. Flash hider pages have an active 'Add to Cart' once a calibre is chosen; the suppressor and the M600DF light show only 'Contact Dealer'. Treated as not sold direct.",
    checkedAt: "2026-11-23",
  },
  {
    host: "vortexoptics.com",
    publisher: "Vortex",
    platform: "magento",
    sellsDirect: false,
    evidence:
      "The product form's only action is a 'Where to Buy' link to the store locator; there is no add-to-cart control.",
    checkedAt: "2026-11-23",
  },
  {
    host: "xssights.com",
    publisher: "XS Sights",
    platform: "bigcommerce",
    sellsDirect: true,
    evidence:
      "Product pages carry a cart.php form with a quantity box and 'Add to Cart'. Each part needs a fit or colour chosen on the page, so no cart link is built.",
    checkedAt: "2026-11-23",
  },
  {
    host: "faxonfirearms.com",
    publisher: "Faxon Firearms",
    platform: "bigcommerce",
    sellsDirect: true,
    evidence:
      "Product pages carry a cart.php form with action=add, a product id, a quantity control and an 'Add to Cart' button.",
    checkedAt: "2026-11-23",
  },
  {
    host: "www.crypticcoatings.com",
    publisher: "Cryptic Coatings",
    platform: "woocommerce",
    sellsDirect: true,
    evidence:
      "Product pages carry a WooCommerce variations form with an 'Add to cart' button and stock text; the cart page is /cart/. Some finishes showed out of stock when read.",
    checkedAt: "2026-11-23",
  },
  {
    host: "proofresearch.com",
    publisher: "PROOF Research",
    platform: "other",
    sellsDirect: false,
    evidence:
      "The barrel page is a table of part numbers with no price control, cart or quantity box; the site points to dealers.",
    checkedAt: "2026-11-23",
  },
  {
    host: "www.trijicon.com",
    publisher: "Trijicon",
    platform: "other",
    sellsDirect: false,
    evidence:
      "Product pages show a 'Find a dealer' link and an 'Add to cart' button that is disabled.",
    checkedAt: "2026-11-23",
  },
  {
    host: "www.ruggedsuppressors.com",
    publisher: "Rugged Suppressors",
    platform: "magento",
    sellsDirect: false,
    evidence:
      "The product form has no add-to-cart button: it asks for a dealer's name and address. Suppressors are sold through dealers.",
    checkedAt: "2026-11-23",
  },
  {
    host: "timneytriggers.com",
    publisher: "Timney",
    platform: "bigcommerce",
    sellsDirect: true,
    evidence:
      "Product pages carry a cart.php form with 'Add to Cart'. Each trigger needs several options chosen on the page, so no cart link is built.",
    checkedAt: "2026-11-23",
  },
  {
    host: "www.holosun.com",
    publisher: "Holosun",
    platform: "other",
    sellsDirect: false,
    evidence:
      "Product pages have no cart, quantity box or buy form; the site links to 'Find a Dealer'.",
    checkedAt: "2026-11-23",
  },
  {
    host: "midwestindustriesinc.com",
    publisher: "Midwest Industries",
    platform: "bigcommerce",
    sellsDirect: true,
    evidence:
      "Product pages carry a cart.php form with action=add, a product id, a quantity control and an 'Add to Cart' button.",
    checkedAt: "2026-11-23",
  },
  {
    host: "bravocompanyusa.com",
    publisher: "BCM",
    platform: "bigcommerce",
    sellsDirect: true,
    evidence:
      "Product pages carry a cart.php form with action=add, a product id, a quantity control and an 'Add to Cart' button. The parts on file are simple products with no options.",
    checkedAt: "2026-11-23",
  },
  {
    host: "mdttac.com",
    publisher: "MDT",
    platform: "shopify",
    sellsDirect: true,
    evidence:
      "Product pages carry a Shopify add-to-cart form with 'Add to Cart' and 'Buy Now'. The catalog names no colour for these chassis, so no variant is picked and no cart link is built.",
    checkedAt: "2026-11-23",
  },
  {
    host: "www.ameriglo.com",
    publisher: "Ameriglo",
    platform: "other",
    sellsDirect: false,
    evidence: "The product page's 'Add to cart' button is disabled and hidden.",
    checkedAt: "2026-11-23",
  },
  {
    host: "lancer-systems.com",
    publisher: "Lancer Systems",
    platform: "woocommerce",
    sellsDirect: true,
    evidence:
      "Product pages carry a WooCommerce variations form with an 'Add to cart' button and stock text; the cart page is /cart/.",
    checkedAt: "2026-11-23",
  },
  {
    host: "volquartsen.com",
    publisher: "Volquartsen",
    platform: "other",
    sellsDirect: true,
    evidence:
      "Each configuration on the page has its own price and 'Add to Cart' link. The site's own cart is not a documented platform link, so only the page is offered.",
    checkedAt: "2026-11-23",
  },
  {
    host: "vzgrips.com",
    publisher: "VZ Grips",
    platform: "bigcommerce",
    sellsDirect: true,
    evidence:
      "Product pages carry a cart.php form with 'Add to Cart'. A colour must be chosen on the page, so no cart link is built.",
    checkedAt: "2026-11-23",
  },
  {
    host: "www.ballisticadvantage.com",
    publisher: "Ballistic Advantage",
    platform: "magento",
    sellsDirect: true,
    evidence:
      "The product form has an 'Add to Cart' button with a quantity box. Adding to the cart is a form post, so no link pre-loads the cart.",
    checkedAt: "2026-11-23",
  },
  {
    host: "www.leupold.com",
    publisher: "Leupold",
    platform: "magento",
    sellsDirect: false,
    evidence:
      "The product form shows a price but no add-to-cart button or quantity box; the site points to dealers.",
    checkedAt: "2026-11-23",
  },
  {
    host: "www.eotechinc.com",
    publisher: "EOTECH",
    platform: "shopify",
    sellsDirect: true,
    evidence:
      "Product pages carry a Shopify add-to-cart form with an 'Add to cart' button.",
    checkedAt: "2026-11-23",
  },
];

/**
 * The shop's own identifier for one exact item, for the platforms that
 * document an add-to-cart link (Shopify, BigCommerce, WooCommerce). It is
 * recorded only where the page sells that exact item with nothing left to
 * choose: an item whose colour or fit the catalog does not name has no
 * entry, and nothing is picked for the customer.
 */
export const CART_REFS: z.input<typeof CartRef>[] = [
  {
    id: "mx-gs-wc-conc-blue",
    host: "wilsoncombat.com",
    productId: "1195",
    source: {
      url: "https://wilsoncombat.com/grip-safety-beavertail-1911-concealment-bullet-proof-blue",
      publisher: "Wilson Combat",
      kind: "manufacturer",
      title:
        "GRIP SAFETY, BEAVERTAIL, 1911, CONCEALMENT, BULLET PROOF, BLUE - Wilson Combat",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "mx-gs-wc-conc-ss",
    host: "wilsoncombat.com",
    productId: "1196",
    source: {
      url: "https://wilsoncombat.com/grip-safety-beavertail-1911-concealment-bullet-proof-stainless",
      publisher: "Wilson Combat",
      kind: "manufacturer",
      title:
        "GRIP SAFETY, BEAVERTAIL, 1911, CONCEALMENT, BULLET PROOF, STAINLESS - Wilson Combat",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "mx-gs-wc-hg-ss",
    host: "wilsoncombat.com",
    productId: "1203",
    source: {
      url: "https://wilsoncombat.com/grip-safety-beavertail-1911-high-grip-bullet-proof-stainless",
      publisher: "Wilson Combat",
      kind: "manufacturer",
      title:
        "GRIP SAFETY, BEAVERTAIL, 1911, HIGH GRIP, BULLET PROOF, STAINLESS - Wilson Combat",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "mx-gs-wc-hr-blue",
    host: "wilsoncombat.com",
    productId: "1205",
    source: {
      url: "https://wilsoncombat.com/grip-safety-beavertail-1911-high-ride-bullet-proof-blue",
      publisher: "Wilson Combat",
      kind: "manufacturer",
      title:
        "GRIP SAFETY, BEAVERTAIL, 1911, HIGH RIDE, BULLET PROOF, BLUE - Wilson Combat",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "mx-gs-wc-hr-ss",
    host: "wilsoncombat.com",
    productId: "1208",
    source: {
      url: "https://wilsoncombat.com/grip-safety-beavertail-1911-high-ride-bullet-proof-stainless",
      publisher: "Wilson Combat",
      kind: "manufacturer",
      title:
        "GRIP SAFETY, BEAVERTAIL, 1911, HIGH RIDE, BULLET PROOF, STAINLESS - Wilson Combat",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "mx-sp-wc-shokbuff",
    host: "wilsoncombat.com",
    productId: "1523",
    source: {
      url: "https://wilsoncombat.com/shok-buff-recoil-system-full-size",
      publisher: "Wilson Combat",
      kind: "manufacturer",
      title: "SHOK-BUFF RECOIL SYSTEM, FULL-SIZE - Wilson Combat",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "mx-bb-wc-4",
    host: "wilsoncombat.com",
    productId: "1066",
    source: {
      url: "https://wilsoncombat.com/barrel-drop-in-tactical-45-acp-compact-4-stainless",
      publisher: "Wilson Combat",
      kind: "manufacturer",
      title:
        'BARREL, DROP-IN, TACTICAL, .45 ACP, COMPACT, 4", STAINLESS - Wilson Combat',
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "m19-mag-8",
    host: "wilsoncombat.com",
    productId: "2956",
    source: {
      url: "https://wilsoncombat.com/magazine-1911-45-acp-full-size-8-round-standard-base-pad",
      publisher: "Wilson Combat",
      kind: "manufacturer",
      title: "1911 45 ACP Magazine - Full-Size, 8 Round, Standard Base Pad",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "mx-sp-wc-flat-614",
    host: "wilsoncombat.com",
    productId: "1487",
    source: {
      url: "https://wilsoncombat.com/recoil-spring-kit-flat-wire-45-acp-full-size-17lb",
      publisher: "Wilson Combat",
      kind: "manufacturer",
      title:
        "RECOIL SPRING KIT, Flat Wire, .45 ACP, FULL-SIZE, 17LB - Wilson Combat",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "mx-sp-wc-flat-651",
    host: "wilsoncombat.com",
    productId: "1486",
    source: {
      url: "https://wilsoncombat.com/recoil-spring-kit-flat-wire-45-acp-4-compact-professional-22lb",
      publisher: "Wilson Combat",
      kind: "manufacturer",
      title:
        'RECOIL SPRING KIT, Flat Wire, .45 ACP, 4" COMPACT/PROFESSIONAL, 22LB - Wilson Combat',
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "m19-tr-long",
    host: "wilsoncombat.com",
    productId: "1617",
    source: {
      url: "https://wilsoncombat.com/trigger-ultralight-match-1911-long-pad",
      publisher: "Wilson Combat",
      kind: "manufacturer",
      title: "TRIGGER, ULTRALIGHT MATCH, 1911, LONG PAD - Wilson Combat",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "px-bbl-faxon-g34-duty-threaded",
    host: "faxonfirearms.com",
    productId: "315",
    source: {
      url: "https://faxonfirearms.com/GA910N34NGQ-T",
      publisher: "Faxon Firearms",
      kind: "manufacturer",
      title: "Threaded Glock 34 Gen 2-4 Barrel, Duty Series | Faxon",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "px-bbl-faxon-g19-match-threaded-nitride",
    host: "faxonfirearms.com",
    productId: "320",
    source: {
      url: "https://faxonfirearms.com/GB910N19LGQ-T",
      publisher: "Faxon Firearms",
      kind: "manufacturer",
      title: "Threaded Glock 19 Barrel, Flame Fluted | Faxon",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "px-bbl-faxon-g34-match-threaded-nitride",
    host: "faxonfirearms.com",
    productId: "316",
    source: {
      url: "https://faxonfirearms.com/GB910N34LGQ-T",
      publisher: "Faxon Firearms",
      kind: "manufacturer",
      title: "Threaded Glock 34 Gen 2-4 Barrel, Flame Fluted | Faxon",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "ax-bcg-cryptic-mystic-black",
    host: "www.crypticcoatings.com",
    variantId: "300",
    source: {
      url: "https://www.crypticcoatings.com/product/cc-0100/",
      publisher: "Cryptic Coatings",
      kind: "manufacturer",
      title:
        "Mystic Black Steel BCG – .223 / 5.56 / .300 AAC Blackout – Cryptic Coatings",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "ax-bcg-cryptic-mystic-silver",
    host: "www.crypticcoatings.com",
    variantId: "19893",
    source: {
      url: "https://www.crypticcoatings.com/product/cc-0103/",
      publisher: "Cryptic Coatings",
      kind: "manufacturer",
      title:
        "Mystic Silver Steel BCG – .223 / 5.56 / .300 AAC Blackout – Cryptic Coatings",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "ax-bcg-cryptic-mystic-gold",
    host: "www.crypticcoatings.com",
    variantId: "19879",
    source: {
      url: "https://www.crypticcoatings.com/product/cc-0101/",
      publisher: "Cryptic Coatings",
      kind: "manufacturer",
      title:
        "Mystic Gold Steel BCG – .223 / 5.56 / .300 AAC Blackout – Cryptic Coatings",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "ax-bcg-cryptic-mystic-bronze",
    host: "www.crypticcoatings.com",
    variantId: "19886",
    source: {
      url: "https://www.crypticcoatings.com/product/cc-0102/",
      publisher: "Cryptic Coatings",
      kind: "manufacturer",
      title:
        "Mystic Bronze Steel BCG – .223 / 5.56 / .300 AAC Blackout – Cryptic Coatings",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "ax-bcg-cryptic-dragons-breath",
    host: "www.crypticcoatings.com",
    variantId: "25704",
    source: {
      url: "https://www.crypticcoatings.com/product/cc-0110/",
      publisher: "Cryptic Coatings",
      kind: "manufacturer",
      title:
        "Dragon’s Breath Steel BCG – .223 / 5.56 / .300 AAC Blackout – Cryptic Coatings",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "lv-fe-mi",
    host: "midwestindustriesinc.com",
    productId: "1435",
    source: {
      url: "https://midwestindustriesinc.com/marlin-m-lok-handguard/",
      publisher: "Midwest Industries",
      kind: "manufacturer",
      title: "Upgrade your Rifle with the Marlin M-LOK Handguard",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "af-mz-bcm-comp",
    host: "bravocompanyusa.com",
    productId: "1723",
    source: {
      url: "https://bravocompanyusa.com/bcm-compensator-mod-0-5-56/",
      publisher: "BCM",
      kind: "manufacturer",
      title: "BCM® AR15 Compensator, MOD 0, 5.56 NATO",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "ax-st-bcm-gunfighter-mod0",
    host: "bravocompanyusa.com",
    productId: "1746",
    source: {
      url: "https://bravocompanyusa.com/bcm-stock-mod-0-black/",
      publisher: "BCM",
      kind: "manufacturer",
      title: "AR-15 Stock Mod 0, Black | Bravo Company USA",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "ax-st-bcm-gunfighter-mod0-sopmod",
    host: "bravocompanyusa.com",
    productId: "1752",
    source: {
      url: "https://bravocompanyusa.com/bcm-stock-assembly-mod-0-sopmod-black/",
      publisher: "BCM",
      kind: "manufacturer",
      title: "AR-15 SOPMOD Stock Mod 0, Black | Bravo Company USA",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "ax-mag-lancer-l5awm-gen2-30-smoke",
    host: "lancer-systems.com",
    variantId: "56400",
    source: {
      url: "https://lancer-systems.com/product/l5awm-gen-2-223-5-56-30-round-magazine/",
      publisher: "Lancer Systems",
      kind: "manufacturer",
      title: "L5AWM® GEN 2 223/5.56 30-Round Magazine - Lancer Systems",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "op-exps3",
    host: "www.eotechinc.com",
    variantId: "45382974931127",
    source: {
      url: "https://www.eotechinc.com/products/eotech-hws-exps3",
      publisher: "EOTECH",
      kind: "manufacturer",
      title: "Model EXPS3™ HWS | EOTECH",
      retrievedAt: "2026-11-23",
    },
  },
];
