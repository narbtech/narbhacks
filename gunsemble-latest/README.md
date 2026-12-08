# Gunsemble: latest version (Dominic's build)

This folder is the version of Gunsemble that Dominic has been building in his
Claude project since 30 November 2026. It started from the one-file build of
the app in `apps/web` and adds the features listed below on top of it.

**Version in this folder:** live version `1796765597-f239`, published
8 December 2026 ("Realistic parts, pass 6").

![Studio view](screenshots/studio-hero.jpg)

## Open it

**[▶ Open the app in your browser](https://raw.githack.com/narbtech/narbhacks/claude/3d-gun-customization-0vcivp/gunsemble-latest/app/index.html)**

This link goes through raw.githack.com, a free service that shows a page
straight from a public GitHub repository. It may show a "One more step" page
first: click **Open the page**. It follows this branch, so a newly merged
version shows up there within a few minutes.

To run it from your own computer instead:

1. [Download everything (ZIP)](https://github.com/narbtech/narbhacks/archive/refs/heads/claude/3d-gun-customization-0vcivp.zip) and unzip it, or clone the repository.
2. Open `gunsemble-latest/app/index.html` in Chrome, Edge, Safari or Firefox.

It runs straight from the file, with no install and no server. It only goes
online for its fonts.

## What it adds to the app in `apps/web`

| Feature | What it does |
| --- | --- |
| State laws | A panel for all 50 states and DC: magazine limits (sale versus possession), stock and feature rules, NFA items, handgun rosters, carry, private-sale checks, waiting periods, permits to buy and red-flag laws. Each rule has a source; checked 30 November 2026. It never says a build is legal: the dealer makes the final call. |
| Factory stock | "Stock" means exactly how the gun ships from the maker. Anything changed is aftermarket. A part the catalog has no model for is labelled "Factory (stand-in)". |
| Optics and plates | 58 optics, including the 50 best sellers, with weights, reticles, dot colours and price tiers explained. A plate finder lists the mounting plates that fit each optic. |
| Co-witness view | A shooter's-eye view through the optic, showing the iron sights, the reticle and a target. |
| Weight and balance | A weight for each part, the total weight of the build and its balance point. |
| Studio look | A dark studio backdrop with contour lines, a profile pose and a staged explode with a play button. The lower dims while the upper lifts away. Adds an X-ray view and callouts that pop up when the gun is fully apart. The AR bolt carrier is drawn in detail. |
| Realistic parts | Six passes (6 to 8 December). Grips, stocks, polymer frames, magazines, the AR lower and upper, the 1911, revolvers, the bullpup, PCC and rimfire parts are now smooth moulded and filleted shapes instead of flat slabs. Adds break-action checkering and engraving, real wood grain, and revolver and lever-action receiver detail. |

![Exploded view with callouts](screenshots/studio2-callouts.jpg)

## How it is built

The add-ons are plain, commented JavaScript stitched into the compiled app.
They are not in the TypeScript under `apps/web`.

| Path | What it holds |
| --- | --- |
| `app/` | The app itself (`index.html` and `app.js`), exactly as published. Lines 1 to 4583 of `app.js` are all the add-on code; every name starts with `gsx`, `GSX_` or `Gsx`. After that comes the original compiled app, with about 80 short calls into the add-ons. |
| `base/` | The build the realistic-parts add-ons are applied to (live version `1796404875-555c`). It already contains the earlier add-ons. |
| `src/` | The realistic-parts add-on code. `sdf.js` holds the modelling for the smooth parts, there is one `real_*.js` file per firearm type, and `hooks.py` lists where each one plugs into the app. |
| `tools/build.py` | `python3 tools/build.py` rebuilds `app/` from `base/` and `src/`. It reproduces the committed `app.js` byte for byte. It also writes `debug/` (not committed), a copy that exposes the app's state as `window.__gs` for the test scripts. |
| `tools/*.js` | Playwright scripts that open a build from disk and check or photograph it, for example `node tools/loadcheck.js "$PWD/app"` or `node tools/plat.js "$PWD/debug" out.png ar15`. |
| `history/studio/` | The code and patch scripts of the earlier studio pass, kept for reference. That code is already inside `base/`, so these scripts do not run against it. |
| `screenshots/` | Pictures for this page. |

The compiled app underneath matches the code on this branch at commit
`f4c98c7` (24 November). It has that commit's change but not the back-button
fix from 29 November. The add-ons hook into the compiled app's internal names, so they
fit this exact build only. A fresh build of `apps/web` will not have them.

## Working on it together

- GitHub holds the shared copy and its history. Nothing syncs by itself.
  Dominic's Claude project publishes to his Claude page, and each new version
  comes here as a pull request that updates this folder. Merge it to take it
  in.
- Changes made in `apps/web` since 24 November are not in this build. That
  covers the 29 November back-button fix and the 1 December speed-ups,
  code-splitting and template cleanup. The add-ons here are not in `apps/web`
  either.
- To get one codebase you both edit, the add-ons need to be rebuilt in
  `apps/web/src/gunsemble`. Roughly: the laws, optics and weights go to
  `catalog/` and `state/`; co-witness, the studio look, the explode, X-ray and
  callouts go to `scene/` and `ui/`; the realistic parts go to `geometry/`.

The app follows the same rules as the rest of the repository. Facts carry a
source. The 3D models are illustrative. Parts say what they do, never how to
modify them.

![Realistic parts, pass 5](screenshots/realism-pass5.jpg)
