# narbhacks

## Gunsemble

**Build It. See It. Own It.** A 3D firearm and accessory visualization platform:
customers pick a real firearm, fit real accessories and see them on the model
at once, see what is documented to fit, and get taken to a vetted seller for
the exact item. The business model is licensing to firearm stores,
manufacturers and retail chains.

The web app lives in `apps/web`. It needs no domain, no account, no database
and no API key to run.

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

**Serverless build.** `pnpm preview:bundle` writes two things under
`apps/web/dist-preview/`: `site/` (`index.html` and `app.js`), a folder that
opens straight from disk or drops onto any static host, and `gunsemble.html`
with `app.js`, the same application as a page fragment for a hosted private
page. Both hold all three screens (navigated by `#home`, `#configurator`,
`#dashboard`) and need no server. It also writes `Gunsemble.html`, the whole
application in one file to send to someone: they double-click it, and it runs
offline. `START-HERE.txt` at the repository root is the guide that goes with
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
open that address on the phone. Opening `index.html` from disk still works as a
normal page, but it cannot be installed.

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

## Notes example (template)

This is a modern TypeScript monorepo template with AI web and native apps
featuring:

- Turborepo: Monorepo management
- React 19: Latest React with concurrent features
- Next.js 15: Web app & marketing page with App Router
- Tailwind CSS v4: Modern CSS-first configuration
- React Native [Expo](https://expo.dev/): Mobile/native app with New Architecture
- [Convex](https://convex.dev): Backend, database, server functions
- [Clerk](https://clerk.dev): User authentication
- OpenAI: Text summarization (optional)

The example app is a note taking app that can summarize notes using AI. Features
include:

- Marketing page
- Dashboard page (web & native)
- Note taking page (web & native)
- Backend API that serves web & native with the same API
- Relational database
- End to end type safety (schema definition to frontend API clients)
- User authentication
- Asynchronous call to an OpenAI
- Everything is realtime by default

## Using this example

### 1. Install dependencies

If you don't have `pnpm` installed, run `npm install --global pnpm`.

Run `pnpm install`.

### 2. Configure Convex

> Note: The following command will print an error and ask you to add the
> appropriate environment variable to proceed. Continue reading on for how to do
> that.

```sh
cd packages/backend && pnpm run setup
```

The script will log you into Convex if you aren't already and prompt you to
create a project (free). It will then wait to deploy your code until you set the
environment variables in the dashboard.

Configure Clerk with [this guide](https://docs.convex.dev/auth/clerk). Then add
the `CLERK_ISSUER_URL` found in the "convex" template
[here](https://dashboard.clerk.com/last-active?path=jwt-templates), to your
Convex environment variables
[here](https://dashboard.convex.dev/deployment/settings/environment-variables&var=CLERK_ISSUER_URL).

Make sure to enable **Google and Apple** as possible Social Connection
providers, as these are used by the React Native login implementation.

After that, optionally add the `OPENAI_API_KEY` env var from
[OpenAI](https://platform.openai.com/account/api-keys) to your Convex
environment variables to get AI summaries.

The `setup` command should now finish successfully.

### 3. Configure both apps

In each app directory (`apps/web`, `apps/native`) create a `.env.local` file
using the `.example.env` as a template and fill out your Convex and Clerk
environment variables.

- Use the `CONVEX_URL` from `packages/backend/.env.local` for
  `{NEXT,EXPO}_PUBLIC_CONVEX_URL`.
- The Clerk publishable & secret keys can be found
  [here](https://dashboard.clerk.com/last-active?path=api-keys).

### 4. Run both apps

Run the following command to run both the web and mobile apps:

```sh
npm run dev
```

This will allow you to use the ⬆ and ⬇ keyboard keys to see logs for each
of the Convex backend, web app, and mobile app separately.
If you'd rather see all of the lod gs in one place, delete the
`"ui": "tui",` line in [turbo.json](./turbo.json).

## Code Quality & Formatting

This project uses [Biome](https://biomejs.dev/) for linting, formatting, and maintaining code quality across the monorepo. Biome is a fast, all-in-one toolchain that provides:

- **Linting**: Static analysis to catch bugs and enforce code quality rules
- **Formatting**: Consistent code style across TypeScript, JavaScript, JSON, and CSS files
- **Import Sorting**: Automatic organization of import statements

### Available Commands

```sh
# Check for linting and formatting issues
pnpm run lint

# Fix linting and formatting issues automatically
pnpm run lint:fix

# Format code only (without linting)
pnpm run format:biome

# Check all issues (alias for lint)
pnpm run check
```

The configuration is defined in [`biome.json`](./biome.json) and includes:
- TypeScript and React-specific rules
- Accessibility checks
- Security best practices
- Import/export organization
- Consistent formatting with 2-space indentation

Both Biome and Prettier are available for formatting, with Biome being the primary choice for new development due to its speed and comprehensive feature set.

## Deploying

In order to both deploy the frontend and Convex, run this as the build command from the apps/web directory:

```sh
cd ../../packages/backend && npx convex deploy --cmd 'cd ../../apps/web && turbo run build' --cmd-url-env-var-name NEXT_PUBLIC_CONVEX_URL
```

There is a vercel.json file in the apps/web directory with this configuration for Vercel.

## What's inside?

This monorepo template includes the following packages/apps:

### Apps and Packages

- `web`: a [Next.js 15](https://nextjs.org/) app with Tailwind CSS and Clerk
- `native`: a [React Native](https://reactnative.dev/) app built with
  [expo](https://docs.expo.dev/)
- `packages/backend`: a [Convex](https://www.convex.dev/) folder with the
  database schema and shared functions

Each package/app is 100% [TypeScript](https://www.typescriptlang.org/).

To install a new package, `cd` into that directory, such as [packages/backend](./packages/backend/), and then run `pnpm add mypackage@latest`

### Utilities

This Turborepo has some additional tools already setup for you:

- [Expo](https://docs.expo.dev/) for native development
- [TypeScript](https://www.typescriptlang.org/) for static type checking
- [Biome](https://biomejs.dev/) for fast linting, formatting, and code quality
- [Prettier](https://prettier.io) for additional code formatting

# What is Convex?

[Convex](https://convex.dev) is a hosted backend platform with a built-in
reactive database that lets you write your
[database schema](https://docs.convex.dev/database/schemas) and
[server functions](https://docs.convex.dev/functions) in
[TypeScript](https://docs.convex.dev/typescript). Server-side database
[queries](https://docs.convex.dev/functions/query-functions) automatically
[cache](https://docs.convex.dev/functions/query-functions#caching--reactivity)
and [subscribe](https://docs.convex.dev/client/react#reactivity) to data,
powering a
[realtime `useQuery` hook](https://docs.convex.dev/client/react#fetching-data)
in our [React client](https://docs.convex.dev/client/react). There are also
clients for [Python](https://docs.convex.dev/client/python),
[Rust](https://docs.convex.dev/client/rust),
[ReactNative](https://docs.convex.dev/client/react-native), and
[Node](https://docs.convex.dev/client/javascript), as well as a straightforward
[HTTP API](https://github.com/get-convex/convex-js/blob/main/src/browser/http_client.ts#L40).

The database supports
[NoSQL-style documents](https://docs.convex.dev/database/document-storage) with
[relationships](https://docs.convex.dev/database/document-ids) and
[custom indexes](https://docs.convex.dev/database/indexes/) (including on fields
in nested objects).

The [`query`](https://docs.convex.dev/functions/query-functions) and
[`mutation`](https://docs.convex.dev/functions/mutation-functions) server
functions have transactional, low latency access to the database and leverage
our [`v8` runtime](https://docs.convex.dev/functions/runtimes) with
[determinism guardrails](https://docs.convex.dev/functions/runtimes#using-randomness-and-time-in-queries-and-mutations)
to provide the strongest ACID guarantees on the market: immediate consistency,
serializable isolation, and automatic conflict resolution via
[optimistic multi-version concurrency control](https://docs.convex.dev/database/advanced/occ)
(OCC / MVCC).

The [`action` server functions](https://docs.convex.dev/functions/actions) have
access to external APIs and enable other side-effects and non-determinism in
either our [optimized `v8` runtime](https://docs.convex.dev/functions/runtimes)
or a more
[flexible `node` runtime](https://docs.convex.dev/functions/runtimes#nodejs-runtime).

Functions can run in the background via
[scheduling](https://docs.convex.dev/scheduling/scheduled-functions) and
[cron jobs](https://docs.convex.dev/scheduling/cron-jobs).

Development is cloud-first, with
[hot reloads for server function](https://docs.convex.dev/cli#run-the-convex-dev-server)
editing via the [CLI](https://docs.convex.dev/cli). There is a
[dashboard UI](https://docs.convex.dev/dashboard) to
[browse and edit data](https://docs.convex.dev/dashboard/deployments/data),
[edit environment variables](https://docs.convex.dev/production/environment-variables),
[view logs](https://docs.convex.dev/dashboard/deployments/logs),
[run server functions](https://docs.convex.dev/dashboard/deployments/functions),
and more.

There are built-in features for
[reactive pagination](https://docs.convex.dev/database/pagination),
[file storage](https://docs.convex.dev/file-storage),
[reactive search](https://docs.convex.dev/text-search),
[https endpoints](https://docs.convex.dev/functions/http-actions) (for
webhooks),
[streaming import/export](https://docs.convex.dev/database/import-export/), and
[runtime data validation](https://docs.convex.dev/database/schemas#validators)
for [function arguments](https://docs.convex.dev/functions/args-validation) and
[database data](https://docs.convex.dev/database/schemas#schema-validation).

Everything scales automatically, and it’s
[free to start](https://www.convex.dev/plans).
