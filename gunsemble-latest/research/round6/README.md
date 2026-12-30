# Round-6 research data (checked 13 December 2026)

More sourced records for `tools/gen_owner2.py`, which writes `src/owner2_data.js` together with
`research/round2/` to `research/round5/`. Every value carries the page it was read from.

| File | What it holds |
| --- | --- |
| `specs6-input.json` | 90 catalog guns that had only a maker and model: batches 11 to 13 (FN, Kel-Tec, Canik, Hi-Point, Staccato, Palmetto State Armory, Benelli, Weatherby, Wilson Combat, Nighthawk Custom, Bergara, Daniel Defense) |
| `specs6.json` | The spec research as the helpers wrote it (read 10 December 2026): 33 records with caliber, action, capacity, barrel, weight, summary and source; 50 guns skipped with the reason |
| `specs6-qa.json` | The QA pass on `specs6.json` (13 December 2026): 26 maker pages re-read, 7 records changed, 1 left out |
| `listed-tags6.json` | The catalog's own tags for those 33 guns |
| `loads4.json` | Ammo data for the 9 cartridges these records name that Gunsemble did not know |
| `loads4-NOTES.md` | Where each ammo figure was read, what was checked and what is missing |

32 records go into the app (200 with rounds 2 to 4).

## What the QA pass changed

- Weatherby lists its Model 307 barrels as "Barrel OAL" with a 2 in muzzle brake included. The
  Alpine CT and Adventure SD now give the barrel alone (18 and 22 in). The Model 307 Range XP page
  says "No longer in production", so its 12 chamberings show as "No longer made in".
- Prices the page does not label MSRP ("Starting at", "Base price", an unlabeled figure) are
  dropped: Weatherby Alpine CT, Staccato XL, Wilson Combat SFX9.
- FN 509 Compact MRD with Compensator: the page's description calls it striker-fired, and its
  capacity is "10, or 12/15" depending on the version; the figures name the two versions.
- Staccato P4 is left out: the page read is the Staccato P page, and the P4 it mentions is the
  HD P4, a different model.

## What could not be re-read

- Kel-Tec: keltecweapons.com now refuses page readers on most product pages. The CP33, P3AT,
  P50, PF9, RDB-C and SU-16C records stay as the helper read them on 10 December and are not
  verified. The P32 record was checked against Kel-Tec's 2026 catalog PDF.
- The PSA PA-10 (.308) record was not re-read.
- Not reached in batch 12: four Bergara rifles, two Daniel Defense rifles and the Wilson Combat CQB.
- Skipped for other reasons (see `specs6.json`): the page budget ran out for most Canik models;
  Benelli's and Charter Arms' pages failed; Tikka's site redirects or refuses readers; Steyr's
  search returned nothing.

## The ammo data

Nine chamberings in these records were new to Gunsemble, so they were greyed out in the chamber
prompt: 5.45x39mm (PSA AK-74), .240 Weatherby Magnum, .25 Weatherby RPM, 6.5 Weatherby RPM,
6.5-300 Weatherby Magnum, 7mm Backcountry, .270 Weatherby Magnum, .300 Weatherby Magnum and
.338 Weatherby RPM (Weatherby Model 307). `loads4.json` adds 15 loads for them, in the shape of
`research/round5/loads3.json`, from Weatherby's ballistics chart and product pages, Federal and
Norma. A second helper re-read all 8 pages: 186 figures, none wrong. Details in `loads4-NOTES.md`.

Rebuild: `python3 tools/gen_owner2.py && python3 tools/build.py`.
