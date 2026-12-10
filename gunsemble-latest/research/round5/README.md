# Round-5 research data (checked 9 December 2026)

Ammo data for the cartridges that makers list for researched guns and that Gunsemble did not
know. `tools/gen_owner2.py` (`carts3()`) reads it after `research/round2/loads2.json` and writes
`src/owner2_data.js`. Every value carries the page it was read from. Nothing is estimated.

| File | What it holds |
| --- | --- |
| `loads3.json` | 22 cartridges (24 loads), 18 of them with a published recoil row; recoil rows for 24 cartridges from rounds 1 and 2 that had none; two loads for .280 Ackley Improved, which had none; the 12 new pages and the 9 pages the app already cited |
| `loads3-NOTES.md` | What each figure is, where it was read, what was checked and what is missing |

With rounds 1 and 2 the app now knows 86 cartridges under 101 printed names. Every chambering
that a maker lists for one of the 168 researched guns is one of them, so no chamber choice is
greyed out any more. (21 of the 22 were greyed out; 6mm Creedmoor could be picked but was
known by name only.)

## Shape of `loads3.json`

- `sources`: key, title (`t`) and address (`u`). `known: true` marks a page rounds 1 or 2
  already cite; the generator checks that it really is there, and that a page not marked is new.
- `cartridges[]`: `key`, `name`, `names` (every lowercase name a spec record may use for it),
  `aka`, `kind`, `loads[]`, an optional `recoil` row and an optional `note`.
- A load: `id`, `label`, bullet weight `w` (gr), speed `v` (fps), test barrel `bbl` (in, or
  `null` when the page states none), `vSrc`, and where it applies `bblSrc` (the page the
  test-barrel length comes from when the speed's own page does not state it), `bc`, `bcModel`,
  `bcFrom`, `bcSrc`, `bblNote`. `e` (printed muzzle energy) and `down` (printed speeds at
  100 yd and beyond) are kept for checking only and are not shown in the app.
- A recoil row: bullet weight `w`, speed `v`, gun weight `gunLb`, recoil energy `e` (ft-lb),
  `src`, and where the table prints it the recoil speed `vRecoil` (fps). `gunLbDerived: true`
  marks a table that prints recoil energy and recoil speed but no gun weight; the weight is
  then 64.34 × energy ÷ speed², the formula that table itself uses. `row` names a stand-in row.
- `patches`: recoil rows, and for `280ai` loads, added to cartridges from round 2.

## Rules the data follows

- A speed is the maker's own figure for a named load, or SAAMI's nominal speed for that bullet
  weight. A test barrel is recorded only where a page states it.
- A ballistic coefficient is the load's own published figure, or the maker's figure for the
  same bullet sold as a component. Two loads use a stand-in bullet and say so in `bcFrom`
  (6mm GT, .375 Ruger). One load has none (.348 Winchester); its zero card says the path
  can't be worked out.
- A recoil row is copied from a published table, never worked out from powder charges.
- .45-90 Winchester has no load: no page with a speed was found. The app says so.

Rebuild: `python3 tools/gen_owner2.py && python3 tools/build.py`.
