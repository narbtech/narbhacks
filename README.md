# narbhacks

## Gunsemble

**Build It. See It. Own It.** A 3D firearm and accessory visualization platform:
customers pick a real firearm, fit real accessories and see them on the model
at once, see what is documented to fit, and get taken to a vetted seller for
the exact item. The business model is licensing to firearm stores,
manufacturers and retail chains.

The web app lives in `apps/web`. It needs no domain, no account, no database
and no API key to run.

Dominic's latest version is in [`gunsemble-latest/`](./gunsemble-latest/):
**[open it in your browser](https://raw.githack.com/narbtech/narbhacks/claude/3d-gun-customization-0vcivp/gunsemble-latest/app/index.html)**. It adds state laws, optics and plates,
a co-witness view, weights, a studio look and realistic parts. It also opens
straight from `gunsemble-latest/app/index.html` on your own computer. It is
built on top of a compiled copy of this app, not in `apps/web`. Its README
explains how it is put together.

### Run it

```sh
pnpm install
pnpm --filter web-app dev          # http://localhost:3000
```

| Screen | Address | What it is |
| --- | --- | --- |
| Landing page | `/` | Product page with a live 3D model |
| Configurator | `/configurator` | The 3D configurator (accepts `?build=<code>`) |
| Retailer dashboard | `/dashboard` | Demo of a store's branding and catalog controls |

Other commands, all from `apps/web`:

```sh
pnpm test                 # unit tests (Vitest)
pnpm test:e2e             # browser tests (Playwright; starts its own dev server)
pnpm build                # production build
pnpm preview:bundle       # single-file preview in dist-preview/ (see "Sharing a preview")
```

### What is in it

- **Fourteen firearm platforms in 3D**, each split into its real parts with an
  exploded view: AR-pattern rifle, striker-fired pistol, hammer-fired pistol,
  1911, double- and single-action revolver, AK-pattern rifle, bullpup rifle,
  classic semi-automatic rifle, bolt-action rifle, lever-action rifle, rimfire
  rifle, pistol-caliber carbine, pump and semi-automatic shotgun, and
  over/under shotgun. Between them they offer about 1,000 parts and
  accessories across about 200 slots, and each can be set to the barrel
  length, frame size, action type and capacity of the firearm it stands for.
- **A catalog of about 900 firearms from about 90 makers**, filed by class,
  type, maker and model line (generations, sizes and barrel lengths are
  variants of one line). About 370 are *researched*: they carry the page they
  came from and only the specifications that page states. The rest are
  *listed*: on file by maker and model name so they can be found and
  previewed, with no specifications at all, and labelled "not yet researched".
- **Published dimensions, and models sized to them.** For about 300 firearms
  the catalog holds the maker's own figures for overall length, barrel length,
  height, width and weight, each with the page it was read from and the date
  (`catalog/research/dimensions/`, checked by `catalog/dimensions.test.ts`).
  For 290 of those the 3D model is stretched so that the firearm as it
  ships measures exactly the stated length, height and width
  (`state/sizing.ts`; a test measures every one to within half a millimetre).
  Accessories a customer adds keep their own size. A firearm with no figures
  on file says "Not on file" and its model is left as drawn.
- **Search** across firearms, model lines, makers, parts and supplies, tolerant
  of how people type ("p 320", "g19", "hk", "12ga").
- **A deterministic compatibility engine** with three states: documented fit,
  does not fit, fit not verified. Nothing is marked compatible without a
  source on both sides.
- **Discovery agents**: specialist agents behind an orchestrator. With no API
  key they replay the research stored in the catalog; with
  `ANTHROPIC_API_KEY` set, `/api/discovery` runs them live with web search.
- **A firearm lookup agent**: for a model that is not in the stored catalog,
  `/api/discovery/firearm` researches it live and returns a record. A code
  check, not the model, keeps only source links the search returned and
  specifications found in the returned text. With no key the app says lookup
  is unavailable and shows the closest stored matches.
- **"Take me to this"**: for any firearm or accessory, the maker's page plus
  search links at vetted retailers, and a ship-to check for the customer's
  state.
- **A catalog assistant** that answers plain-language questions from the
  catalog (no language model involved, so every answer is auditable).
- **A simple view and a detailed view**: by default the configurator shows the
  firearm, a search box and at most eight category buttons, with one drawer of
  options. The detailed three-panel view is one tap away in the More menu.
- **A phone version and a desktop version**: on a phone the configurator is a
  full-screen model with zoom buttons, a bottom bar of large category tiles, a
  sheet of options that snaps to three heights, and a Back button that steps
  out one level at a time. The desktop keeps panels beside the model.
- **Makers' own prices**: 158 parts show the maker's listed price (MSRP)
  with the page it was read from: 22 from the catalog research and 136 read
  from makers' product pages on 2026-11-23 in two passes
  (`apps/web/src/gunsemble/catalog/research/prices.ts`). About 400 branded
  parts and all factory parts still carry a placeholder, labelled SAMPLE:
  several makers refuse automated reading (Geissele, SilencerCo, Strike
  Industries, ZEV, Mossberg, Ruger's shop, Aimpoint, Daniel Defense), and
  entries whose variants differ in price were left out rather than guessed.
  The second pass priced only 28 of 134 parts, so makers' sites are close to
  exhausted as a source; a store's product feed is the next one (see
  `catalog/research/retailer-feeds.md`). One figure is used for a part
  everywhere it appears: its card, the build total, the compare table, the
  price sort and the chat's answers (`catalog/buildPrice.ts`).
- **Buying**: Gunsemble takes no payment; a Buy button hands the customer
  to the seller, who takes the order and the money. Each of the 136 parts
  with a maker's page gets the most direct real address on file
  (`catalog/buy.ts`): 25 open the seller's own cart with the item in it,
  built from the link format the shop's platform documents (Shopify,
  BigCommerce, WooCommerce) and the shop's own identifier for that exact
  item; 80 open the page where the maker sells it; 31 are makers that sell
  through dealers, so the page is a place to see it. The cart links were
  built from documentation and page data and were never opened by a
  script. A firearm row carries the three steps of buying through a
  licensed dealer (FFL). A "Bought" note per item is kept on the device.
  What it would take to sell inside the app (a partner seller, or a
  licence and a specialist payment processor) is laid out with sources in
  `catalog/research/buying-landscape.md`; it is not legal advice.
- **Shop this build**: one button on the build lists the firearm and every
  fitted part with its price and a "Where to buy" button that shows the
  sellers for that item. Every seller link says which site it opens. Four
  stores carry their own search address, read from their home pages, so the
  link opens that store's results for the item; the other sixteen open a web
  search limited to the store's domain (see
  `apps/web/src/gunsemble/catalog/research/retailer-search.md`). Nothing is
  sold or paid for in the app. A fitted option with no price on file (a
  factory frame, or a view setting such as "Action open") is named under the
  list rather than offered for sale.
- **Results for the customer's state**: with a ship-to state chosen (or a
  profile's home state), a part that a seller on file says it does not ship
  there is flagged, and that seller's link carries its own policy with the
  page and the date, and is listed last. Twelve rules are on file, read
  from two sellers' published shipping policies (see
  `apps/web/src/gunsemble/catalog/research/ship-rules.md`). They are
  sellers' policies, not statements of law; where nothing is on file the
  app says so.
- **Dream builds and owned builds**: every saved build can say whether it is
  a dream build (put together here, not bought) or one you own. You choose
  when saving (dream build is the default) and can change it later; the
  saved builds can be filtered to either, and the profile menu lists your
  dream builds.
- **One sort choice for every attachment list**: default order, price low to
  high, price high to low, or name A to Z. It applies to each slot's options
  (desktop drawer, phone cards, detailed view), to parts and supplies in
  search and chat results, and to the retailer's product list, and it is
  remembered on the device. A price marked SAMPLE is a sample figure for
  the demo, not a quote, so a price order ranks those sample figures; only
  rows marked MSRP carry a price found on a source.
- **A chat tab at the bottom of every screen** that asks "What are you looking
  for?" and narrows it down to a firearm, a model line, a part or a supply,
  then opens it in 3D. It is a guided finder over the catalog, not a language
  model, so it can only show what is on file.
- **A first-visit tutorial** that points at the real controls of the screen
  you are on, and can be replayed from the profile menu.
- **A startup animation**: the red dot comes into focus like a sight picture
  and the wordmark spells itself out. It plays once per visit, can be replayed
  from the profile menu, and is cut to a short fade for people who ask their
  device for reduced motion.
- **Profiles on this device**: a name and avatar, with that profile's saved
  builds and favourites kept apart from other profiles on the same browser.
- **Save, compare, share**: builds are saved in the browser, compared side by
  side, and shared as a link that reproduces the exact build.
- **Retailer dashboard**: store name and accent colour, catalog visibility
  with bulk actions, catalog health figures, and a clearly labelled sample of
  what engagement analytics would look like.

The logo studio that produced the brand mark is a separate small project in
`brand/logo-studio` (`node build.mjs`).

### How it is put together

Everything is under `apps/web/src/gunsemble/`:

| Path | What it holds |
| --- | --- |
| `contracts/` | Zod schemas shared by everything: catalog records, sources, compatibility verdicts, discovery runs, retailer settings, saved builds |
| `catalog/data/`, `catalog/research/` | The seeded catalog: firearms, supplies, retailers, ship-to rules, and documented facts for configurator products |
| `catalog/index.ts` | Catalog repository (validates records at load and drops bad ones) |
| `compat/` | The compatibility engine and its tests |
| `discovery/` | Runtime agent definitions, orchestrator, demo provider, live Claude provider (server only), ship-to check, retailer vetting |
| `assistant/` | Deterministic catalog assistant and the adapter where a language model can plug in |
| `platforms/` | One file per 3D platform: its slots, products, fit rules and how the parts assemble and explode |
| `geometry/` | The modelling toolkit and the part models |
| `assets/` | Licensed-model pipeline: asset manifest with licence tracking, GLB validator, loader with fallback |
| `scene/` | The WebGL viewer: camera, lighting, materials, shadows, effects |
| `state/` | Stores: configurator, saved builds, retailer settings, ship-to state |
| `ui/`, `pages/` | Interface components and the three screens |
| `preview/` | Entry point of the single-file preview build |

Routes are in `apps/web/src/app/(gunsemble)/`, the API in
`apps/web/src/app/api/` (`/api/health`, `/api/catalog/*`, `/api/discovery`,
`/api/ship-check`).

Development-only pages: `/dev/platform?id=ak` (one platform on a bare bench),
`/dev/models?set=optics` (accessory contact sheet), `/dev/assets` (the GLB
pipeline).

### Rules the data follows

- Every catalog record has a source URL that a research agent actually saw.
  Facts not stated by a source are left out, not guessed.
- A product's fit is CONFIRMED only when a source says so, or when the
  product and the firearm each document the same interface. Missing evidence
  is UNVERIFIED and is shown as such. Physical fit is always for the retailer
  or manufacturer to confirm.
- Prices typed into the platform files are sample prices and are labelled
  "sample" in the interface. Only an MSRP found on a maker's page is shown as
  a price.
- The 3D models are illustrative: built in code to plausible proportions for a
  family of firearms, not dimensional models of any product. They are labelled
  so in the interface.
- Sample analytics are labelled as sample.

### Sharing a preview without a domain

**Serverless build.** `pnpm preview:bundle` writes three things under
`apps/web/dist-preview/`: `site/` (`index.html`, `app.js` and the code-split
chunks in `c/`), a folder that drops onto any static host, and
`gunsemble.html` with `app.js` and `c/`, the same application as a page
fragment for a hosted private page. Both are split into chunks so a visitor
downloads only the screen they open; browsers load such chunks only over http
or https, so these two need a web address (any static host, or
`python3 -m http.server` locally). Both hold all three screens (navigated by
`#home`, `#configurator`, `#dashboard`) and need no server-side code. The
third is `Gunsemble.html`, the whole application in one file to send to
someone: they double-click it, and it runs offline. `START-HERE.txt` at the repository root is the guide that goes with
it.

**Vercel preview deployment** (an automatically generated `.vercel.app`
address; no domain needed):

1. `npm i -g vercel` and `vercel login`.
2. From the repository root: `vercel link`, and in the project settings set
   **Root Directory** to `apps/web`.
3. `vercel` (without `--prod`) creates a preview deployment and prints its URL.
4. To keep it private, turn on **Deployment Protection** (Vercel
   Authentication) for preview deployments in the project settings.
5. Optional: add `ANTHROPIC_API_KEY` as an environment variable to turn on
   live discovery.

Do not run `vercel --prod` or attach a domain until you are ready to launch.

### Put it on your phone

The folder `apps/web/dist-preview/site/` (made by `pnpm preview:bundle`) is a
complete static site. It also carries an app manifest, home-screen icons and a
small service worker, so a phone can install it and open it full screen with
its own icon. Phones only offer this when the site is served over https, so
upload the whole folder to a static host that gives you an https address, then
open that address on the phone. To open the app from disk instead, use
`dist-preview/Gunsemble.html`; it runs as a normal page but cannot be
installed.

On iPhone: open the address in Safari, tap Share, then Add to Home Screen, then
Add.

On Android: open the address in Chrome, tap the menu, then Add to Home screen
or Install app.

After the first visit the app shell is kept on the phone, so the page opens
without a connection. Sample prices and illustrative 3D models are labelled in
the app as they are in the browser. When you publish a new build, the installed
app picks it up on the next launch after one reload.

### Bringing in manufacturer data and licensed 3D models

- **Catalog data**: add or replace records in `catalog/data/` and
  `catalog/research/`. They are plain typed arrays validated against
  `contracts/`. A manufacturer feed or a retailer inventory export becomes a
  script that writes the same shapes (`Firearm`, `ProductResearch`,
  `CatalogItem`, `Listing`), or a repository that serves them from a database.
- **Compatibility**: a manufacturer's fitment table maps onto `Fitment`
  records ("confirmed" or "incompatible" against a firearm id or a pattern
  family) and `InterfaceClaim`s, each with its source. The engine needs
  nothing else.
- **3D models**: register a GLB in `assets/manifest.ts` with its licence,
  holder and the product id it stands in for. The viewer validates the file
  (format, triangle budget, self-contained, sensible scale) and swaps it in
  for the placeholder; if it fails, the placeholder stays. Only a
  manufacturer-supplied model may be marked `fidelity: "manufacturer"`.
- **Retailers**: one `TenantConfig` per store (branding and hidden catalog
  entries). The demo keeps it in the browser; production backs the same shape
  with a tenant table and authentication.

### What is not finished

This is a demo, not a production service. Known gaps:

- **Ship-to rules are empty.** No state-law source was retrieved, so every
  ship-to check answers "unknown, the seller and your FFL decide". The engine
  and the data shape (`ShipRule`) are in place; the research is not.
- **Retailer vetting is partial.** Sixteen retailers carry recorded checks.
  Manufacturer sites are linked as "the maker's own page" with no seller
  checks run. No retailer's stock, price or shipping policy is read live.
- **"Take me to this" opens a search at the retailer**, not a product page:
  no retailer product URLs were verified, so none are invented.
- **Live discovery and live firearm lookup are written but have never been
  run.** `/api/discovery` and `/api/discovery/firearm` call Claude with web
  search when `ANTHROPIC_API_KEY` is set; neither has been exercised against
  the real API. Rate limits, cost caps and the source-verification gate are
  covered by unit tests with a simulated service only.
- **Most compatibility verdicts are "not verified".** Only combinations with a
  source on both sides are marked documented. Many products still have no
  interface on file.
- **The 3D models are illustrative, and that caps how real they look.** Every
  part is built in code. Lighting, materials and edge detail have had a full
  pass, but a model written as code will not match a scan or a manufacturer's
  CAD file. No manufacturer or licensed model is loaded; the GLB pipeline
  ships with one generated sample file to prove the path, and that pipeline is
  where photo-real models would come in.
- **Prices are mostly sample figures**, labelled as such. Only MSRPs seen on a
  maker's page are shown as prices.
- **No accounts, database or payments.** Profiles, saved builds and retailer
  settings live in the browser that made them: there is no password, nothing
  follows a person to another device, and clearing site data removes them.
  Multi-store hosting, sign-in, roles, an inventory feed and real analytics
  are production work.
- **The chat is not an AI model.** It is a scripted finder over the stored
  catalog. It offers the live lookup agent for a firearm that is not on file,
  which needs a server and an API key.
- **The demo-request form does not send anything.** It prepares the message
  for the visitor to copy.
- **Not deployed as a Next.js site.** No Vercel credentials were available, so
  the steps above are untested here. The serverless build (`pnpm
  preview:bundle`) is what has been shared as a private page; it has no API
  routes, so live lookup is always unavailable in it.
- **Tested in headless Chromium only**, with software rendering. Not yet tried
  on a physical phone, Safari or Firefox.
- **The catalog is large but not complete**, and most of it is unresearched:
  about 530 of the 900 firearms are listed by name only. Those names were
  written from general knowledge, not checked against a source, so some may
  be discontinued or misnamed. NFA items, state-restricted features and
  anything needing a licence beyond a standard FFL transfer are tagged, not
  handled.
- **Dimensions cover a third of the catalog.** 298 of 899 firearms have a
  dimensions record, all read from the maker's own site on 2026-11-23; 240
  have an overall length, 177 a height and 166 a width. The rest show "Not on
  file", for one of these reasons: the maker's site refuses automated reading
  (SIG Sauer, Heckler & Koch, Mossberg, Walther, Benelli, Beretta, Stoeger,
  Kimber, Kel-Tec, Daniel Defense, Palmetto State Armory, Dan Wesson); the
  maker's pages carry no figures (Remington, Colt handguns; Smith & Wesson
  gives no overall length); the catalog entry does not say which caliber or
  barrel length it is, so no single row of the maker's table applies; the
  page is gone; or the maker's site was not on the session's allowed network
  list. A manufacturer data feed or spec sheets would close these gaps.
- **A model sized to published figures is still an illustrative model.** Its
  outside length, height and width match; its shape is the shared one for that
  type of firearm. Where matching a published width would have turned round
  parts oval (the published width counts every lever and grip panel), the
  width is left unmatched and the interface says so. Eight firearms are too
  different from their shared model to stretch honestly and are left as drawn.
- **Most parts have no source yet.** About 280 of the 1,000 parts carry a
  source page; the rest were named from general knowledge, use the brand
  "Factory" where no product name was certain, and show sample prices.
- **One model per firearm type.** A Glock 19 and a SIG P320 are drawn by the
  same striker-pistol model at different sizes. Parts made for one maker's
  gun are shown on that shared model.

## The template's phone app and backend

`apps/native` (an Expo app) and `packages/backend` (its Convex backend) are
the phone app and backend of the starter template this repository began
from. They are kept for later and are not part of Gunsemble: the web app does
not import them, and `pnpm dev` no longer starts them. To try them, give
`packages/backend` a Convex project and Clerk sign-in, fill in
`apps/native/.example.env` as `apps/native/.env.local`, then run
`pnpm dev:backend` and `pnpm dev:native`.

## Code quality and formatting

The repository uses [Biome](https://biomejs.dev/) for linting and formatting;
its settings are in [`biome.json`](./biome.json).

```sh
pnpm run lint            # check for lint and formatting issues
pnpm run lint:fix        # fix what can be fixed automatically
pnpm run format:biome    # format only
```
