# loads4.json notes (checked 2026-12-13)

Same shape and rules as `research/round5/loads3.json`. 9 new rifle cartridges, 15 loads, 7 recoil
rows. No figure was estimated. Where a page did not print a value it is left out, and the app says so.

## Why these 9

They are the chamberings that the round-6 maker specs list and that the app did not know, so they
were greyed out in the chamber prompt: 5.45x39mm (PSA AK-74) and, for the Weatherby Model 307
rifles, .240 Weatherby Magnum, .25 Weatherby RPM, 6.5 Weatherby RPM, 6.5-300 Weatherby Magnum,
7mm Backcountry, .270 Weatherby Magnum, .300 Weatherby Magnum and .338 Weatherby RPM.

## Speeds, test barrels and ballistic coefficients

- **Weatherby's ballistics chart** (PDF; the file name is dated 4-5-21): .240, 6.5 RPM, 6.5-300,
  .270 and .300 Weatherby, two loads each except the .240. Its notes: "Listed velocities were
  determined using 26-inch barrels" and "Ballistic Coefficients used for these tables were
  supplied by the bullet's manufacturer." So those loads carry a 26 in test barrel. The chart
  names no drag model; the figures are treated as G1, as in earlier rounds.
- **Weatherby's product pages** for the .25 Weatherby RPM and .338 Weatherby RPM (not on the
  chart): speeds, energies, speeds to 500 yd and G1 BCs. The .25 RPM page also prints G7 figures
  (.259 and .315), quoted in `bcFrom`. Neither page states a test barrel, so `bbl` is null.
- **Federal** P7BCTA1, 7mm Backcountry 155 gr Terminal Ascent: BC .586 and a separate G7 .300,
  so .586 is read as G1, as round 5 did for Federal's Terminal Ascent pages. No test barrel stated.
- **Norma** 91002011, 5.45x39 Steel Core 62 gr: 2,657 fps, BC "0.276 G1", and "This product data
  is zeroed with a 410 mm / 16 in barrel". The page does not say where the speed is measured. It
  lists the load under "Intent: Governmental", so the app labels it a Norma government load.
- **Not used:** Hornady's 5.45x39 60 gr V-MAX (Hornady BLACK, 2,810 fps, 16 in test barrel). Its
  page, Hornady's bullet pages and Hornady's BC table print no BC for it. Every cartridge's loads
  either all have a BC or none do, so that the zero card can draw each load it offers; Norma's is
  the only 5.45x39mm load found with a published BC.
- The 4-5-21 chart has its own source key, `wbyChart21`: `wbyChart` already names Weatherby's
  9-30-20 chart, which round 10 cites for the 1.5 in sight height.

## Checks on the load data

- Printed muzzle energy matches weight × speed² ÷ 450,437 within 2 ft-lb for every load except
  Norma's: 968 printed against 972 for 62 gr; the page's 4.0 g is 61.7 gr, which gives 968.
- **Downrange speeds:** the 14 loads from Weatherby's chart and pages and Federal's page print
  speeds to 500 yd (70 figures). The app's solver, given each page's muzzle speed and BC as G1,
  reproduces every one within 1% (worst 0.86%, .270 Weatherby 130 gr at 500 yd).
  `tools/owner2_unit.js` repeats the check at 500 yd for all 14.
- **Re-read:** a second helper re-read all 8 pages on 13 December 2026 and checked 186 figures
  against them. None differed.

## Recoil rows

- Chuck Hawks' rifle table: .240 Weatherby (100 gr), 6.5-300 Weatherby (140 gr), .270 Weatherby
  (130 gr), .300 Weatherby (180 gr).
- Backfire's rifle table (no rifle weight printed; worked out with the page's own formula and
  flagged, as in round 5): .25 Weatherby RPM, 6.5 Weatherby RPM, 7mm Backcountry. The .25 row is
  the .25 Weatherby RPM's own; the .257 Weatherby Magnum is a separate row.
- None for 5.45x39mm and .338 Weatherby RPM: neither table has a row (Hawks has the .338-378,
  a different cartridge). The app shows no recoil figure for them.

## Used elsewhere in the app (round 11)

- **Suppressor ratings:** placed by round 8's rule, inside the range a maker states. The Weatherby
  magnums and RPMs are inside the Omega 36M's (to .338 Lapua) and the Sandman-S's (to .300 RUM and
  4,200 ft-lb; the highest load here prints 4,195), "ask the maker" on the Omega 300 (to .300 WM),
  and on the Ultra 9 in either bore up to .264 in, the .30 caliber version only from .277 in. The
  .338 RPM is inside the Omega 36M's range only. 5.45x39mm (.221 in bullet) is narrower than the
  5.56 NATO the Omega ranges start from and no 5.56 can names it, so it is inside the "up to"
  ratings only (Sandman-S, Ultra 9).
- **Zero card:** 5.45x39mm gets the intermediate card, as 7.62x39mm does on an AK.
- **Muzzle threads:** a 5.45x39mm AK now shows the typical AK-74 thread from round 2's research
  (Silencer Shop: M24x1.5 RH), marked "typical".

## Not done / limits

- Weatherby's chart may have been updated since 2021; the product pages were read in December 2026.
- One or two loads per cartridge, hunting loads first, as Weatherby's chart lists them.
