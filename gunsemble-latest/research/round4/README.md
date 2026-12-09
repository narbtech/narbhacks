# Round-4 research data (checked 9 December 2026)

More sourced records for `tools/gen_owner2.py`, which writes `src/owner2_data.js`
together with `research/round2/` and `research/round3/`. Every value carries the page it was read from.

| File | What it holds |
| --- | --- |
| `specs4-input.json` | 192 catalog guns that had only a maker and model: batches 7 to 10 (CZ, Beretta, Walther, Heckler & Koch, Kimber, Colt, Winchester, Browning, Marlin, FN) and batches 18 to 20, which re-batch guns the round-3 helpers never reached (SIG Sauer, Ruger, Henry, Savage Arms, Remington, Springfield Armory, Taurus, Mossberg) |
| `specs4.json` | The spec research as the helpers wrote it: 59 records with caliber, action, capacity, barrel, weight, summary and source; 55 guns skipped with the reason |
| `specs4-qa.json` | The QA pass on `specs4.json`: 13 maker pages re-read, 22 records changed, 1 left out |
| `listed-tags4.json` | The catalog's own tags for those 59 guns (kept and only added to, except one tag the maker's page contradicts) |

58 records go into the app (168 with rounds 2 and 3).

## How the QA pass changes a record

- `set` replaces fields and `drop` removes them. The Taurus GX4 now comes from its own page (the
  helper had read the GX4 T.O.R.O., a separate catalog entry); the Ruger Redhawk follows the first
  model Ruger lists (.44 Rem Mag), as every other record does.
- `also` adds a chambering that another maker page shows: the SIG CROSS in .277 SIG Fury, the
  Stevens 320 in 12 gauge, the M1A Loaded in 6.5 Creedmoor. The app then asks the owner to pick
  the cartridge marked on the barrel, and lists those pages under the gun's sources.
- `past` lists chamberings the maker's page marks "no longer in production" (Winchester Model 70
  Extreme Weather MB and SS, Winchester XPR, Browning BLR Lightweight). They show as
  "No longer made in" and stay pickable, because an owner may have one.
- `figures` says which version the barrel, weight and capacity describe. Helpers now write it
  themselves; the QA value wins when both exist.
- `dropTags` removes a catalog tag the maker's page contradicts: the listed SIG CROSS carried the
  semi-automatic rifle tag, and SIG's page titles it a bolt-action rifle.
- `exclude` leaves a record out, with the reason: the CZ Shadow 2 record came from a retailer's
  page for the Shadow 2 SA, a different model.
- A `.357 Magnum` revolver that also takes `.38 Special`, or a `.22` rifle that takes Short, Long
  and Long Rifle, has one chamber: the second name is not offered as a chambering to pick.
- Two Springfield pages came to the page reader as stored copies with a date (8 December and
  30 November 2026); those records carry that date. Where the reader gave no date for a stored
  copy, the record carries the day it was read.

## What could not be read

- CZ: cz-usa.com now redirects to czfirearms.com, whose product pages print their figures as
  images. Two TS 2 records come from CZ's own comparison article.
- Walther: waltherarms.com does not allow page readers (robots.txt).
- Heckler & Koch: hk-usa.com product pages failed to load for the page reader.
- Beretta: the spec chart on its product pages arrives empty; one record has caliber and action only.
- Colt: its pages show chamberings but few figures.
- Remington: most pages failed on robots.txt again.
- Smith & Wesson (40 guns, not in these batches): product pages show no specs to the page reader.

These makers need another source, such as a printed catalog or spec-sheet PDF on the maker's site.

Rebuild: `python3 tools/gen_owner2.py && python3 tools/build.py`.
