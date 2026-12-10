# loads2.json notes (checked 2026-12-09)

Same shape and rules as the round-1 load data (now in `src/owner_data.js`). 31 cartridges. No figure was estimated; where a maker did not publish a value it is left out.

## Complete (at least one load with velocity + source; barrel/BC where published)
- `277fury` (SIG page: 135 gr, 2,750 fps @16 in, 3,000 @24 in, BC G1 0.475; `long` = 24 in, +250 fps from those two published values; no `kPerIn` set), `338lm`, `65g`, `224v`, `6arc` (Hornady velocity/barrel + G7 from Hornady's BC page).
- `300prc` (Federal Terminal Ascent: BC .663 unnamed model, treated as G1, plus a printed G7 0.341).
- `7mm08`, `22250`, `2506`, `7rm`, `300wsm`, `350leg`, `450bm`, `375hh`: Federal Power-Shok pages give velocity and BC; **no page states a test barrel length, so `bbl` is null** (key `bblNote`). Federal prints the BC without a model; treated as G1, as in loads.json (same unverified-by-ballistics-run caveat; I did not re-run the py-ballisticcalc check for these).
- `410`, `16ga`: Federal Power-Shok slugs (velocity, BC; no barrel length on page, `bbl` null).

## Partial (velocity and barrel from the maker, no BC)
Hornady ammunition pages and Federal C41A publish no BC, and Hornady's component-bullet pages did not show BC/spec text when fetched, so BC is omitted for: `30carbine` (110 gr FTX, 20 in), `357sig` (147 gr XTP, 4 in), `44spl` (165 gr FTX, "V Barrel 2.5 in", `vent`), `41mag` (Federal 210 gr, "4-V", `vent`), `327fed` (80 gr FTX, 5 in), `460sw` (200 gr FTX, 8.375 in), `500sw` (300 gr FTX, 8.5 in), `30sc` (100 gr FTX, 4 in), `4440` (205 gr Cowboy, "V Barrel 7.5 in", `vent`), `68spc` (110 gr FMJ, 16 in), `17hmr` (17 gr V-MAX, 24 in), `28ga` (Brenneke 273 gr, 1,450 fps; page has no BC or barrel; its printed 1,318 ft-lb does not match 273 gr at 1,450 fps by E = w*v^2/450,437 (1,274), so treat that load as less certain).
- Hornady pages label velocity columns inconsistently; the muzzle pair was chosen by E = w*v^2/450,437 (all matched the printed energy: 357 SIG 490, .44 Spl 297, 327 Fed 386, .460 2,149, .500 2,533, 30 SC 347, .44-40 239, 6mm ARC 1,296, 6.8 SPC 1,588, 338 Lapua 4,767 vs 4,768, 6.5 Grendel 1,818, .224 Valk 1,398, .17 HMR 245, .30 Carbine 977 vs 976).
- Hornady "V Barrel" is assumed to mean a vented revolver barrel, as in loads.json; the .44 Special and Federal "4-V" pages do not explain the letter.
- Hornady G7 BCs (`hornadyBC`) are listed at Mach 2.25/2.0/1.75; the Mach 2.25 row was used and the others are quoted in `bcFrom`. The .224 88 gr entry is Hornady's "22 Cal 88 gr. ELD Match".
- 6mm ARC load is Hornady's SBR-suppressed supersonic product (14.5 in test barrel), the only 6mm ARC page seen.

## No loads (`loads: []`)
- Empty: `38super` (no .38 Super maker page seen with barrel/velocity), `280ai` (no factory load seen; wildcat/not SAAMI-loaded), `762x54r` (Winchester's 180 gr page shows weight only, no velocity/barrel; Hornady's 7.62x54R page was a scrapbook entry with no data).
- `kPerIn` omitted everywhere: no published barrel-length test was found for these cartridges (Hodgdon's 25/35 fps/in classification was not re-fetched and is not applied). `recoil` omitted: Chuck Hawks/Backfire tables were not re-fetched this round (WebFetch budget).

## SAAMI
- Read: Generally Accepted Firearms and Ammunition Interchangeability (10/8/2021), via WebFetch, whose text is flattened so column boundaries are inferred. Rows seen: 280 Ackley Improved <- 280 Remington; 327 Federal Magnum <- 32 H&R Magnum, 32 S&W, 32 S&W Long; 460 S&W Magnum <- 454 Casull; 500 S&W Magnum <- 500 Special; 44 Remington Magnum <- 44 S&W Special; 38 Super Automatic +P <- 38 Automatic. No rows for the other cartridges. (I did not see 45 Colt under 460 S&W; the earlier extraction mentioned it once but the verbatim re-read did not, so it is left out.)
- The same PDF's text on gauges: "Different gauges are NEVER interchangeable"; it names 16 ga shell in 12 ga chamber, 20 ga shell in 16 ga chamber, 28 ga shell in 20 ga chamber. Entered under `16ga` (20 in 16) and `28ga` (28 in 20).
- **SAAMI's "Unsafe Firearm-Ammunition Combinations" document was not found**: saami.org/faqs links only the interchangeability and cartridge-names PDFs, and web search returned no saami.org URL for it. The `unsafe` items above come from the interchangeability PDF, not from that document. Worth a retry.
- Companion: SAAMI "Generally Accepted Cartridge and Chambers" lists names only (checked 44 Rem Mag, 44-40, 338 Lapua).

## Not done / limits
- The WebFetch budget (100/hour, shared) ran out repeatedly; work was paced around it. Not fetched: Winchester/Remington/Barnes pages for .38 Super, SIG pages for other loads, Federal pages for 6.5 Grendel/6.8/7.62x54R, Hodgdon, recoil tables.
