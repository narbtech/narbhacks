# What four stores' own text says about automated reading

Read 2026-11-23 with the polite reader. Only robots.txt, terms pages and affiliate pages were read; no product or search page. None of the four robots.txt files contains a Crawl-delay line. This is a plain reading of the stores' text, not legal advice.

## Primary Arms (www.primaryarms.com)

robots.txt (https://www.primaryarms.com/robots.txt), `User-agent: *`:
- Search: `Disallow: /search`, `Disallow: *search?*`, `Disallow: *keywords=*`, `Disallow: *?filter=*`, `Disallow: *order=*`, `Disallow: *show=*`, `Disallow: *display=*`.
- Many facet paths disallowed (for example `*/color*`, `*/size*`, `*/in-stock*`, `*/fitment*`, `*,*`), and a deep-path rule `Disallow: */*/*/*/*/*`.
- No Disallow line names a plain product path as such; but the `*/*/*/*/*` rule may catch deep paths. Allowed: `Allow: */api/items*` (and related `*/api/*`).
- Crawl-delay: none.

Terms (https://www.primaryarms.com/terms-conditions):
- "Accessing (or attempting to access) any of our Resources by any means other than through the means we provide, is strictly prohibited. You specifically agree not to access (or attempt to access) any of our Resources through any automated, unethical or unconventional means."
- "Attempting to copy, duplicate, reproduce, sell, trade, or resell our Resources is strictly prohibited."
- "You may display and, subject to any expressly stated restrictions ..., download or print portions of the material from the different areas of the site solely for your own non-commercial use, or to place an order ... Any other use, including but not limited to the reproduction, distribution, display or transmission of the content of this site is strictly prohibited, unless authorized by www.primaryarms.com"

Reading: **prohibited** - "any automated ... means" in the first sentence decides it. The store's own authorised route is its AvantLink affiliate programme (https://www.primaryarms.com/pa-affiliate-program).

## Sportsman's Warehouse (www.sportsmans.com)

robots.txt (https://www.sportsmans.com/robots.txt), `User-agent: *`:
- Search: `Allow: /search/?text=*` and `Allow: /search*relevance&page*pageSize=20` (search is explicitly allowed).
- Disallowed: `/cart`, `/my-account`, `/checkout`, `/reviews/reviewSubmission`, `/maxmind/setMaxmindStoreAsSavedLocation`, `/store-locator/findStores`, `/store-pickup/facet-stores`, `/store-pickup/*/ffl`, `/store-pickup/*/pointOfServices`. No product path disallowed.
- Crawl-delay: none. Sitemap: https://www.sportsmans.com/sitemap.xml.

Terms (https://www.sportsmans.com/terms-of-use): searched for robot, spider, scrap, crawl, automated, data mining, harvest, copying of prices/listings: no such sentence found. The nearest text:
- "Your use of this Website and our Online Platforms is limited to the intended functions of the Website and Online Platforms. Unauthorized use of the Website, Online Platforms, and/or our systems, including but not limited to misuse of any information posted on the Website and Online Platforms or unauthorized entry into any of our systems is strictly prohibited. You agree not to interfere, disrupt, or attempt to interfere or disrupt the operation of the Website..."

Reading: **unclear** - no sentence names automated access or copying prices; the "misuse of any information" and "intended functions" wording could be read either way, and robots.txt does not block products. Its affiliate page (https://www.sportsmans.com/sportsmans-warehouse-affiliate-program, Impact) offers "full SKU data feeds", the clearly authorised route.

## Bud's Gun Shop (www.budsgunshop.com)

robots.txt (https://www.budsgunshop.com/robots.txt), `User-agent: *`:
- `Allow: /` ("Public pages are crawlable").
- Disallowed: `/admin`, `/account`, `/compare`, `/addresses`, `/wishlists`, `/login`, `/logout`, `/signup`, `/countdown/beta-access`, `/countdown/password-reset`, `/cart`, `/checkout`, `/lazy-load`. Search (`/products?q=`) and products are not disallowed.
- Comment: "AI assistants: a curated guide to the site lives here https://www.budsgunshop.com/llms.txt"
- Crawl-delay: none.

Terms: the footer "TERMS & CONDITIONS" link goes to https://www.budsgunshop.com/info-center#terms-of-service (section "Terms of Service" on the info-center page). Searched it for robot, spider, scrap, crawl, automated, data mining, harvest, copyright, reproduce: no sentence on any of them. The only related text is the general "The following terms govern your use of budsgunshop.com ... By accessing or using our website, you agree to be bound by these terms." (The only "automated" on the page is in the sweepstakes rules: "The use of automated entry devices is prohibited", which concerns contest entries.)

Reading: **unclear** - the terms are silent on automated access and copying, and robots.txt explicitly allows public pages; nothing forbids it, nothing grants it beyond robots.txt. Its llms.txt is addressed to AI assistants but says nothing on price reading.

## Target Sports USA (www.targetsportsusa.com)

robots.txt (https://www.targetsportsusa.com/robots.txt), `User-agent: *`:
- Header comment: "Checkouts are for humans. * Automated scraping, "buy-for-me" agents, or any end-to-end flow that completes payment without a final human review step is not permitted. * Legitimate integrators must use the official Checkout Kit". (This is a Shopify-style platform notice, framed around checkout.)
- `Allow: /`, product paths not disallowed.
- Search/variants disallowed: `Disallow: /*?q=*`, `Disallow: /*&q=*`, `Disallow: /*variant=*`, `Disallow: /collections/*sort_by*`, `Disallow: /*pf_*`, `/cart/`, `/checkout`, `/orders`, `/account`, `/cart.js`, `/recommendations/products`. 
- Crawl-delay: none.

Terms (https://www.targetsportsusa.com/pages/terms-conditions): no sentence on robots, spiders, scraping, automated access or data mining (the only "automated" is about text messages). Related:
- "TargetSportsUSA.com is the sole and exclusive owner of its compilation of this content on our website, and this compilation is also protected by U.S. and international copyright laws. Unpermitted copying of any of this content could lead to copyright infringement."
- Price text: "In the event that a product is listed at an incorrect price ... TargetSportsUSA.com shall have the right to refuse or cancel any orders" (about orders, not copying).
- The terms mention "affiliate tracking" among third-party services; the store's blog says its affiliate programme runs on AvantLink.

Reading: **unclear** - robots.txt comment says "Automated scraping ... is not permitted" but in a checkout-focused notice, the terms are silent on scraping, and the copyright sentence ("Unpermitted copying ... compilation") is a risk signal for copying listings in bulk. A once-per-product price read is not clearly covered either way; the affiliate route is safer.
