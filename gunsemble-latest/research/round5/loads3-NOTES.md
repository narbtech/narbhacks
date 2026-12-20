# loads3.json notes (checked 2026-12-09)

Same shape and rules as `research/round2/loads2.json`. 22 new cartridges, 24 loads, 18 recoil
rows; 24 recoil rows and two loads for cartridges from rounds 1 and 2. No figure was estimated.
Where a page did not print a value it is left out, and the app says so.

## Why these 22

They are the chamberings that makers list for the 168 researched guns and that the app did not
know. 21 were greyed-out choices in the chamber prompt (five of the Winchester XPR's 18
chamberings were), so the owner of that rifle had no ammo check, speed, recoil estimate or
zero card. The 22nd, 6mm Creedmoor, could be picked but was known by name only since round 2.

.222 Remington, .22 ARC, .22 Creedmoor, 6mm Creedmoor, 6mm GT, .25 Creedmoor, .257 Weatherby
Magnum, .264 Winchester Magnum, .270 WSM, 6.8 Western, 7mm WSM, .28 Nosler, .325 WSM,
.338 Winchester Magnum, .348 Winchester, .358 Winchester, .375 Ruger, .400 Legend, .450 Marlin,
9.3x62mm, 7x57mm Mauser (Ruger's ".275 Rigby (7x57)") and .45-90 Winchester.

## Speeds

- **SAAMI's nominal speed (9 loads):** .22 ARC 75 gr 3,075 fps, .22 Creedmoor 80 gr 3,250,
  6mm Creedmoor 108 gr 2,950, 6mm GT 109 gr 2,910, .338 Win Mag 230 gr 2,750, .348 Win 200 gr
  2,505, .375 Ruger 270 gr 2,840, .400 Legend 215 gr 2,230, .450 Marlin 325 gr 2,175. From the
  velocity and pressure tables of ANSI/SAAMI Z299.4-2025. The app labels these "SAAMI's nominal
  speed, measured 15 ft from the muzzle".
- **Test barrel for those loads:** 24 in, cited to Hornady's FAQ ("most rifle test barrels are
  24 inches long"), as rounds 1 and 2 do. The .400 Legend is the exception: SAAMI's own footnote
  says its figure is based on a 16 in test barrel, so that load carries 16 in and SAAMI as the
  source.
- **Maker's page (15 loads):** Federal product pages for .222 Rem (222A), .22 ARC 90 gr Fusion
  (F22ARCFS3), .270 WSM (270WSME), .28 Nosler (P28NTA1), 9.3x62 (P9362SA) and 7mm Mauser (7B);
  Winchester's Power-Point table for .264 Win Mag (X2642), .270 WSM (X270WSM), 7mm WSM
  (X7MMWSM), .325 WSM (X325WSM), .338 Win Mag (X3381) and .358 Win (X3582); Winchester's
  Ballistic Silvertip table for 6.8 Western (SBST68W); Hornady's pages for .25 Creedmoor
  134 gr ELD Match and .257 Weatherby Magnum 110 gr ELD-X, which state a 24 in test barrel.
- **No test barrel (13 loads):** Federal's pages and Winchester's tables state none, so `bbl`
  is `null` and the app shows the maker's speed as "test barrel not stated". Winchester's
  tables also print no units and no drag model.
- **No speed per inch:** no published barrel-length test was found for any of these cartridges,
  so the app does not move the speed for the build's barrel. It shows the published speed and
  says it is not adjusted.

## Ballistic coefficients

- Federal prints one figure with no drag model on its Power-Shok, Fusion and Safari pages; it
  is treated as G1, as in rounds 1 and 2. The Terminal Ascent and Berger Hybrid Hunter pages
  print two figures ("Ballistic Coefficient" and "Ballistic Coefficient G7"), so the first one
  is G1: .28 Nosler .586 (G7 .300), .280 AI 155 gr .586 (G7 .300), .280 AI 168 gr .566
  (G7 .290).
- Winchester's tables print one figure with no drag model; treated as G1.
- Hornady ELD bullets use the G7 figure from Hornady's BC page at Mach 2.25; the Mach 2.0 and
  1.75 figures are quoted in `bcFrom`.
- **Stand-ins, labelled in the app:** 6mm GT uses Hornady's 6mm 108 gr ELD Match (the table has
  no 109 gr row); .375 Ruger uses Federal's .375 H&H 270 gr soft point (same diameter and
  weight; no BC was found for a .375 Ruger load).
- **The .400 Legend** takes SAAMI's speed and the BC Winchester's table prints for its X4001
  load. The table names that bullet "Jacketed Soft Point" (an earlier draft of this file
  called it a Power-Point; corrected on the re-read).
- **.348 Winchester** has SAAMI's speed and no published BC, so there is no path to work out.

## Checks on the load data

- Printed muzzle energy matches weight × speed² ÷ 450,437 within 2 ft-lb for all 10 loads whose
  page prints an energy (the 8 Federal pages and the 2 Hornady pages).
- **Downrange speeds:** those 10 loads also print speeds at 100 yd and beyond (33 figures).
  The app's solver, given the page's muzzle speed and the BC and drag model recorded here,
  reproduces every one within 1% (worst 0.70%). That supports reading Federal's unnamed figure
  as G1 and using Hornady's Mach 2.25 G7 figure. `tools/owner2_unit.js` repeats the check.
- **Re-read:** nine pages were read a second time against the finished file (Winchester's two
  tables and seven Federal pages). Every figure matched; the one change was the bullet name
  above.

## Recoil rows

- 26 rows from Chuck Hawks' rifle recoil table, 5 from his handgun table, 3 from his
  rifle-and-shotgun comparison, 8 from Backfire's rifle recoil table.
- Backfire prints recoil energy and recoil speed but no rifle weight. The weight is worked out
  as 64.34 × energy ÷ speed² (the formula the page gives) and flagged `gunLbDerived`; the app
  says so next to the figure.
- On the 29 Chuck Hawks rows that print a recoil speed, the energy agrees with gun weight ×
  speed² ÷ 64.34 within 1.6%.
- The three shotgun rows (.410, 28 gauge, 16 gauge) are shot loads standing in for slugs,
  because no published slug row was found. The app names the row it used.
- The app scales a row to the owner's load and loaded weight by momentum squared over gun
  weight, as SAAMI's recoil formula does. `tools/owner2_unit.js` checks that every row sits
  between 1 and 4.5 times the bullet-only figure, which catches a mistyped row.
- **Still without a recoil row (12):** .22 ARC, .277 SIG Fury, .30 Super Carry, .327 Federal,
  .38 Super, .400 Legend, .44-40, .45-90, 5.7x28mm, 6mm ARC, 6mm GT, 7.62x54R. No published
  row was found, so the app shows none.

## Names

- Ruger lists the No. 1's chamber as ".275 Rigby (7x57)". SAAMI's standard has
  "7mm Mauser (7x57)", and Federal and Winchester sell it as 7mm Mauser. The app shows
  "7x57mm Mauser", lists the other names, and adds a note saying they are one cartridge and to
  go by the barrel marking or manual.
- The other names in `names` are the cartridge's other printed names, kept so that a later
  spec record using one is recognised.

## Suppressor ratings

Not in this file, but decided from it: `tools/gen_owner2.py` places 15 of the new cartridges
against the stated ranges of four suppressors (read in round 2, `research/round2/muzzle.json`).
Their loads here run from 1,095 to 3,939 ft-lb. Bullets wider than .338 in (.348 Win,
.358 Win, 9.3x62, .375 Ruger, .400 Legend, .450 Marlin, .45-90) are in no maker's rating as
read, and the app says "not in the maker's caliber rating".

## Not done / limits

- .45-90 Winchester: no page with a speed was found, and it is not in the part of SAAMI's
  standard that could be read. No loads.
- .38 Super and 7.62x54R (from round 2) still have no load.
- Only one or two loads per cartridge. A hunting load was chosen where the maker's table had
  one; match loads for the cartridges mostly sold for target shooting.
- The recoil tables were read on 9 December 2026; they are personal sites, not standards. The
  app shows the row it scaled from, so an owner can judge it.
