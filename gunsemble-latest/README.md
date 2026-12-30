# Gunsemble: latest version (Dominic's build)

This folder is the version of Gunsemble that Dominic has been building in his
Claude project since 30 November 2026. It started from the one-file build of
the app in `apps/web` and adds the features listed below on top of it.

**Version in this folder:** live version `1797196155-7216`, published
13 December 2026 ("Owner tools round 13: the ammunition you zeroed
with").

![Studio view](screenshots/studio-hero.jpg)

## Open it

1. Get the files: clone the repository, or on GitHub use **Code > Download
   ZIP** on this branch and unzip it.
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
| Owner tools | Five tools in the build summary, each with its sources (9 December). An ammo check names the chamber and what SAAMI lists as safe or unsafe in it, and warns about .300 BLK next to 5.56 and 12 next to 20 gauge across saved builds. Speed, energy and recoil at the build's barrel length and loaded weight. A zero and holdover card from the build's sight height and speed. An owner file with records kept on the device, parts and value, and battery reminders. A maker safety notice check (25 notices from 12 makers). Round 2 (also 9 December) adds holster fit with a warning when the setup changes, case fit, muzzle threads with each suppressor maker's caliber rating and mounts, a planner for one suppressor across saved builds, a left-handed controls check (126 guns), and maker specs for 49 more guns. Round 3 (also 9 December) checks handguns against three small hard cases and long guns against five long cases, adds the airline line to the TSA notes, the Mustang 22 suppressor, and the usual .40 S&W thread pitches. Round 4 lets owners save their own case's inside size and marks the smallest listed case with room. Round 5 puts saved and printed dates on the owner's own calendar and keeps 6-month battery reminders made on the 29th from skipping Februaries, and says how old the maker recall check is once it is over a month old. Round 6 adds the maker's caliber, capacity, barrel and weight for 61 more guns, and asks the owner to pick the chamber where the maker sells more than one. Round 7 does the same for 58 more (168 in all), keeps chamberings a maker has stopped making in the list to pick from, and explains a greyed-out cartridge in words. Round 8 adds ammo data for 22 cartridges that had none, 21 of them greyed out until now (86 cartridges in all), published recoil figures for 42 cartridges (18 of the new ones and 24 older ones), and a shorter zero card for loads that go subsonic inside 500 yd. Round 9 adds a point-blank zero and a sighting-in card to the zero card (the point-blank figures agree with a published trajectory table within 2 yd on twelve loads), and sets the recoil figure next to familiar cartridges from the same published table. Round 10 makes the zero card keep what the owner set for each gun (on the device only, with a button to forget it), takes the owner's own group size, starts the sight height from the optic, mount and rings on the build (1.5 in, as published trajectory tables use, for a bare bolt, lever or rimfire rifle), and draws the optics added from the top-50 list on the long guns, where they were listed but missing from the 3D view. Round 11 lets the owner record the day they zeroed a gun (on the device only), then says when the build on screen is not the setup they zeroed with and names each difference, without ever saying a zero is still good; it adds maker specs for 32 more guns (200 in all) and ammo data for the 9 cartridges they brought (95 in all). Round 12 gives each saved build its own zero record and owner file records, asks which one it is when two saved builds have the same parts, offers a saved build the records that unsaved builds of that gun share, and deletes a saved build's records with it; it also fixes the account page's "Open in 3D" and shared links coming back after going home. Round 13 lets the owner type the ammunition they zeroed with and its lot number, as printed on the box, kept with the zero record on the device only; the owner file shows both and says Gunsemble does not check lots against recalls. Why each one is there: [OWNER-TOOLS.md](OWNER-TOOLS.md). |
| Realistic parts | Six passes (6 to 8 December). Grips, stocks, polymer frames, magazines, the AR lower and upper, the 1911, revolvers, the bullpup, PCC and rimfire parts are now smooth moulded and filleted shapes instead of flat slabs. Adds break-action checkering and engraving, real wood grain, and revolver and lever-action receiver detail. |

![Zero and holdover card](screenshots/owner-zero.jpg)

![Exploded view with callouts](screenshots/studio2-callouts.jpg)

## How it is built

The add-ons are plain, commented JavaScript stitched into the compiled app.
They are not in the TypeScript under `apps/web`.

| Path | What it holds |
| --- | --- |
| `app/` | The app itself (`index.html` and `app.js`), exactly as published. Lines 1 to 6440 of `app.js` are all the add-on code; every name starts with `gsx`, `GSX_` or `Gsx`. After that comes the original compiled app, with about 80 short calls into the add-ons. |
| `base/` | The build the realistic-parts add-ons are applied to (live version `1796404875-555c`). It already contains the earlier add-ons. |
| `src/` | The realistic-parts add-on code: `sdf.js` holds the modelling for the smooth parts, there is one `real_*.js` file per firearm type, and `hooks.py` lists where each one plugs into the app. The owner tools: `owner_data.js` (sourced cartridge, load, SAAMI and maker-notice data), `owner_bal.js` (ballistics solver), `owner_tools.js` (the panels) and `owner_hooks.py` (where they plug in). Round 2: `owner2_data.js` (made by `tools/gen_owner2.py` from `research/round2/` to `research/round5/`), `owner2_tools.js` and `owner2_hooks.py`. |
| `tools/build.py` | `python3 tools/build.py` rebuilds `app/` from `base/` and `src/`. It reproduces the committed `app.js` byte for byte. It also writes `debug/` (not committed), a copy that exposes the app's state as `window.__gs` for the test scripts. |
| `tools/*.js` | Playwright scripts that open a build from disk and check or photograph it, for example `node tools/loadcheck.js "$PWD/app"` or `node tools/plat.js "$PWD/debug" out.png ar15`. `node tools/owner_check.js "$PWD/debug" tools/owner_cases.json /tmp/owner-out` opens 36 builds and checks the owner tools on each (add `1440 1000 tools/owner_saved.json` to test the saved-build warnings). Round 2: `node tools/owner2_unit.js "$PWD/debug" /tmp/o2-unit` (327 checks in seven groups: unit, data, reload, card, card2, keep and date; `O2_ONLY=unit,data` in front runs only those groups), `tools/owner2_check.js` (18 builds and the planner) and `tools/owner2_a11y.js` (accessibility scan). |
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
