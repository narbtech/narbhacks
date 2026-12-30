# Owner tools: what they do and why they are in Gunsemble

Added 9 December 2026. Five tools sit in the build summary of every gun and
platform, under Weight and balance. Each one uses something only Gunsemble
knows: the exact barrel, chamber, sights, weight and parts of the build on
screen, plus the owner's other saved builds. Every panel lists its sources.

![Ammo check with a household warning](screenshots/owner-ammo.jpg)

| Tool | Who it helps | Why it belongs in Gunsemble |
| --- | --- | --- |
| Ammo check and mix-up warnings | Every owner, most of all homes with more than one cartridge | The chamber comes from the barrel or the maker's listing, and saved builds show the other guns in the house |
| Speed, energy and recoil | Anyone choosing a barrel length, a cartridge or a lighter build; recoil-sensitive shooters | Barrel length and loaded weight are live values of the build |
| Zero and holdover card | New optic owners, anyone who changed a barrel or mount | A zero needs the speed at this barrel and the sight height, and Gunsemble has both |
| Owner file | Every owner: theft reports, insurance, batteries | The build already lists every part and price; the serial number never leaves the device |
| Maker safety notice check | Every owner, most of all used-gun buyers | Guns fall outside the federal consumer recall system, and Gunsemble knows the exact model |

The ideas started from problems owners keep raising on channels like T.REX
ARMS, Garand Thumb and Classic Firearms: zeroing, barrel length, ammo
mix-ups and gear upkeep. The channels were a starting point only. Every fact
in the app comes from SAAMI, ATF, the makers or published load data.

## 1. Ammo check and mix-up warnings

- **What it does:** shows the chamber and where that comes from (the barrel
  on the build, the maker's listing, or the owner's pick when the listing has
  no caliber). Lists what SAAMI says is generally safe in that chamber and what
  SAAMI calls unsafe. Checks saved builds for .300 Blackout next to 5.56 or
  .223, and 12 gauge next to 20 gauge.
- **Why:** a .300 BLK round fits 5.56 magazines, but its bullet is .30
  caliber and a 5.56 bore is .22 caliber. A 20 gauge shell can slide into a
  12 gauge barrel and stick, and a 12 gauge shell fired behind it can burst the
  barrel (SAAMI's "12/20 burst"). Gunsemble sees the chamber of every build at
  once, so it warns at the moment the risk appears, such as picking a .300 BLK
  barrel.
- **Rules kept:** never calls a round safe; repeats what SAAMI lists and says
  to match the headstamp to the barrel marking and the maker's manual. Never
  guesses a listed gun's chamber from a stand-in barrel borrowed from another
  model.
- **Sources:** [SAAMI interchangeability (2021)](https://saami.org/wp-content/uploads/2024/11/SAAMI-Generally-Accepted-Firearms-and-Ammunition-Interchangeability-10-8-2021.pdf),
  [SAAMI cartridge and chamber names (2021)](https://saami.org/wp-content/uploads/2024/11/SAAMI-Generally-Accepted-Cartridge-and-Chambers-10-8-2021.pdf),
  [SAAMI FAQ on .223 Remington and 5.56](https://saami.org/faqs/).

## 2. Speed, energy and recoil at this barrel and weight

- **What it does:** for a chosen load, estimates the speed at the build's
  barrel length, the muzzle energy, and free recoil at the loaded weight, with
  the speed at each barrel length offered. Example: an S&W M&P15 Sport III
  (16 in) with M193 comes out at about 3,133 fps and 1,198 ft-lb.
- **How:** published speed and test-barrel length (SAAMI or the ammunition
  maker), moved by a published speed-per-inch figure, a published 5.56
  barrel-length table or a published 9 mm carbine gain. Where no such figure
  exists, it shows the test-barrel speed and says so. Energy = bullet weight ×
  speed² ÷ 450,437. Recoil is scaled from a published recoil table row with
  SAAMI's recoil formula.
- **Why:** barrel length and loaded weight are the two inputs owners rarely
  know, and in Gunsemble they come from the parts.
- **Limits:** estimates, labelled as such. Brakes and compensators are not
  counted. No lethality claims.
- **Sources:** [ANSI/SAAMI Z299.4](https://saami.org/wp-content/uploads/2025/02/SAAMI-Z299.4-CFR-2025-Centerfire-Rifle-Approved-2-10-2025.pdf),
  [SAAMI recoil formulae](https://saami.org/?p=2251),
  [Hodgdon on barrel length](https://hodgdonpowderco.com/articles/barrel-length-versus-velocity/),
  [NRA SSUSA on pistol barrels](https://www.ssusa.org/articles/2021/8/16/pistol-barrel-length-and-velocity),
  [Chuck Hawks recoil table](https://chuckhawks.com/recoil_table.htm), and
  each load's maker page.

## 3. Zero and holdover card

![Zero and holdover card](screenshots/owner-zero.jpg)

- **What it does:** pick the load, zero distance, MOA, mil or inches,
  altitude, temperature and wind. Shows where the bullet crosses the line of
  sight again, its highest point, how far low it hits up close, a chart and a
  table, and saves as a phone-sized picture. Round 9 added a point-blank zero
  and a sighting-in card under the table (see Round 9 below). Since round 10
  the card keeps what the owner set for each gun, on the device only (see
  Round 10 below). Since round 11 the owner can record the day they
  zeroed, and the card then says when the build on screen is not the
  setup they zeroed with (see Round 11 below).
- **How:** speed is the estimate for this barrel (or the owner's chronograph
  reading). Sight height comes from the build: rail height in Gunsemble's 3D
  models plus the optic's centre, or the iron sights (since round 10 read
  from the optic, mount and rings the model places, and 1.5 in for a bolt,
  lever or rimfire rifle with nothing picked). A point-mass solver uses
  the standard G1 and G7 drag tables and each bullet's published ballistic
  coefficient.
- **Why:** a ballistic calculator needs the sight height and the speed at your
  barrel, and new owners rarely know either. Gunsemble knows both and redraws
  the card when a part changes.
- **Limits:** an estimate that says to confirm on paper. The sighting-in card
  added in round 9 gives the move in inches and in clicks, and leaves which
  way to turn to the turret's own marking and the optic's manual. No card for
  a bead-sighted shotgun, since a bead can't be adjusted, and none for a load
  with no published ballistic coefficient. Barrel-mounted iron sights on bolt,
  lever and rimfire rifles use a typical 0.9 in height, labelled as typical.
- **Sources:** [py-ballisticcalc drag tables](https://github.com/o-murphy/py-ballisticcalc/blob/master/py_ballisticcalc/drag_tables.py),
  [Hornady ballistic coefficients](https://www.hornady.com/bc), the 3D models
  in [apps/web/src/gunsemble/geometry](../apps/web/src/gunsemble/geometry).
  For the point-blank zero: [Chuck Hawks' Rifle Trajectory Table](https://chuckhawks.com/rifle_trajectory_table.htm)
  and [Outdoor Life on group size and point-blank range](https://www.outdoorlife.com/guns/max-point-blank-range-flaw/).
  For the 1.5 in sight height of a rifle with no optic picked: the same
  Chuck Hawks table and [Weatherby's ballistic chart](https://weatherby.com/wp-content/uploads/2019/09/BALLISTIC-CHART-9-30-20-PRICE-INCREASE.pdf).

## 4. Owner file

- **What it does:** serial number, purchase date, price paid, seller and
  notes, kept in that browser only and never in share links, saved-build codes
  or profile exports. "Save owner file" makes a web page to open anywhere,
  print or save as a PDF (the serial goes in only if ticked). It lists every
  part with its price and the estimated value, the optic and light batteries
  with a calendar reminder file, the maker's safety notices, and the maker's
  page for the manual and warranty.
- **Why:** after a theft, police need serial numbers, and ATF publishes a
  personal firearms record ([ATF P 3312.8](https://www.atf.gov/firearms/docs/guide/personal-firearms-record-atf-p-33128))
  for exactly this. Home and renter's policies can limit what they pay for
  stolen guns, so the file puts the total next to a prompt to check the
  policy. The build already holds every part, price and battery, so the record
  writes itself.

## 5. Maker safety notice check

![Maker safety notice on a Ruger Mark IV](screenshots/owner-recall.jpg)

- **What it does:** when the maker has posted a recall or safety notice for
  the model on screen, the build summary opens with it: what can go wrong,
  what the maker asks, which units are covered, and a button to the maker's
  serial check. Otherwise a line says no notice is on file and how far the
  check reaches for that maker.
- **Coverage (checked 8 December 2026):** 25 notices from 12 makers (Ruger,
  Smith & Wesson, SIG Sauer, Walther, Kimber, Winchester, Springfield Armory,
  Taurus, CZ, Browning, Remington, Henry). Makers not read yet, such as Glock,
  H&K and Canik, are named as unchecked rather than shown as clear.
- **Why:** firearms are outside the Consumer Product Safety Act: anything
  subject to the firearms and ammunition excise tax is not a "consumer
  product" ([15 U.S.C. § 2052(a)(5)(E)](https://www.law.cornell.edu/uscode/text/15/2052)).
  There is no federal recall list for guns, so each maker posts its own, and a
  second owner may never see it.
- **Rules kept:** official maker notices only, no repair steps, and "no notice
  on file" is never "safe". Since round 5, once the read of a maker's page
  is over a month old, that line stops showing as a green check and says how
  old the read is.

# Round 2 (9 December 2026, live version 1796812204-c850)

Four more sections in the build summary and one new planner, plus fuller
catalog data. The rules stay the same: sourced facts only, nothing is called
legal or safe, no steps for changing or making parts, and anything personal
stays on the device.

| Tool | Who it helps | Why it belongs in Gunsemble |
| --- | --- | --- |
| Holster fit and travel | Everyone who carries, most of all after a new light, optic or barrel | Holster makers fit by exact model and exact light, and the build is where those parts change |
| Case fit | Long-gun owners buying a case or flying | Length with the suppressor or brake, and height with the optic and magazine, come from the build itself |
| Muzzle threads and suppressors | Owners looking at their first suppressor | The maker's caliber rating, shortest barrel and mounts have to match this build's cartridge, barrel length and muzzle |
| One suppressor for several guns | Owners with more than one gun who can only justify one suppressor | Saved builds hold every gun's cartridge, barrel and muzzle at once |
| Controls and handedness | Left-handed shooters, and parents or instructors setting up a gun for one | Which side each control is on is printed in each maker's manual, one model at a time; the build adds its own ambidextrous parts |
| Fuller gun specs | Everyone, since the ammo check, zero card and recoil need the chamber | 49 guns that had only a maker and model now carry the maker's caliber, action, capacity, barrel, weight and summary |

## 6. Holster fit and travel (handguns)

![Holster fit with a change warning](screenshots/owner2-holster.jpg)

- **What it does:** lists what a holster has to be made for with this exact
  setup: the exact model, a light-bearing holster for the light on the build,
  an optic cut for the red dot, tall suppressor-height sights, and anything on
  or past the muzzle. "Save this as my holster setup" stores the setup on the
  device. Change a part later (say a TLR-7A for an X300U-B) and the section
  says "Changed since you saved your holster setup" with the before and after.
  The build's size is also compared with the inside of three small hard cases
  (Vault V100, V200 and V300), with the smallest one that has room on all
  sides marked, and a collapsible block gives TSA's rules for flying with a
  gun, including TSA's advice to ask the airline about its own limits and
  fees. "Add my case" lets the owner type the inside size of the case they
  already have (inches or centimeters); see section 7.
- **Why:** Safariland matches its holsters to specific weapon-light models
  and marks the gun and light on the holster, and Four Brothers says
  light-bearing holsters usually need the exact light model. A new light or
  optic is a build change, and the build is in Gunsemble, so it can warn at
  the moment the old holster may stop fitting.
- **Rules kept:** describes what makers say a holster must match; never says
  a holster fits or is safe. The saved setup never leaves the browser.
- **Sources:** [Safariland on lights and rails](https://inside.safariland.com/education/lights-rails-optics/),
  [Safariland on threaded barrels](https://inside.safariland.com/education/threaded-barrels-and-muzzle-plugs),
  [Four Brothers fit guide](https://fourbrothersinc.com/blogs/four-brothers-holsters-expertise/what-holster-fits-my-gun-compatibility-guide-for-pistols-lights-and-optics),
  [Dara Holsters on tall sights](https://daraholsters.com/blog/holsters-for-top-suppressor-ready-pistols),
  [Anrky Dex on threaded barrels and comps](https://helpcenter.anrkydexholsters.com/threaded-barrels-and-compensators/),
  [TSA: transporting firearms](https://tsa.gov/travel/transporting-firearms-and-ammunition),
  [Vault by Peli brochure 2026](https://media.pelican.com/docs/brochures/Vault-by-Peli-Brochure-2026.pdf)
  (checked 9 December 2026).

## 7. Case fit and travel (long guns)

![Case fit for an AR with a suppressor](screenshots/owner2-case.jpg)

- **What it does:** gives the build's length, height and thickness and
  compares them with the inside of five hard cases: the Pelican 1750 (50.38 ×
  13.33 × 5.33 in, from Pelican's sell sheet) and the Vault V700, V730, V770
  and V800 (from the Vault by Peli 2026 brochure, which prints sizes in cm).
  Each case shows "room on all sides" with the least room left, "only … to
  spare" when a side has under 1 in, or "too small" with the side that is too
  big. Length is the maker's figure when the build is the factory gun,
  otherwise it is measured on the 3D model with everything on the build,
  suppressor included. The shortest case with room on all sides is marked.
  Same TSA block as above.
- **Your own case:** "Add my case" takes the inside length, width and depth
  the case maker lists (inches or centimeters, an optional name). It is kept
  on the device, under this gun, and checked like the listed cases every
  time a part changes. Once saved it moves above the listed cases, so the
  owner sees first if, say, a new suppressor makes the gun too long for it.
- **Why:** cases are sold by inside size, and the two numbers owners guess
  wrong are the length with a muzzle device or suppressor and the height with
  an optic. Both are live values of the build.
- **Limits:** the 3D model is close to the real gun, not exact, and the text
  says to measure before buying. The Vault brochure does not mention guns or
  padlocks, so Gunsemble compares sizes only and never says a case is
  approved for flying.

## 8. Muzzle threads and suppressors

![Muzzle threads and a suppressor on an AR](screenshots/owner2-muzzle.jpg)

- **What it does:** says whether the muzzle is threaded and the pitch, taken
  from the barrel's or muzzle device's listing, or else the usual pitch for
  that kind of barrel from two thread guides, labelled "usual for this kind of
  barrel" with a note to check the barrel's marking. For a suppressor on the
  build it shows the maker's caliber rating for this cartridge, the maker's
  shortest barrel for it (SureFire states 10 in or longer for its SOCOM556-RC2
  on 5.56, and the section compares that with the build's 16 in barrel), how
  the maker says it mounts, and its size.
- **Why:** each suppressor maker rates its cans for named cartridges and
  minimum barrel lengths and lists the mounts and pitches it sells. Owners
  have to cross-check all of that against their gun, and the build already
  knows the cartridge, the barrel length and the muzzle.
- **Rules kept:** "inside the maker's stated range" (a range such as .223 to
  .300 WM rather than a named cartridge) always says to confirm with the
  maker. Suppressors are NFA items and banned or restricted in some states,
  and the section says so. It never suggests threading or changing a barrel.
- **Data:** 14 suppressors from their makers' pages or catalogs (SilencerCo,
  SureFire, HUXWRX, Dead Air, Thunder Beast, Rugged; Rugged's Mustang22 added
  in round 3). Sizes that depend on the setup are shown as ranges;
  SilencerCo's catalog gives two different sizes for the Osprey 45, so none
  is shown. Three suppressors in the catalog (SilencerCo's Harvester 300 and
  Harvester Big Bore, Dead Air's Mask HD) have no maker data yet and are named
  as such.

## 9. One suppressor for several guns

![Planner across saved builds](screenshots/owner2-planner.jpg)

- **What it does:** opens from the muzzle section. Ranks the 14 suppressors
  by how many of the owner's saved builds (plus the one on screen) match on
  both the maker's caliber rating and a listed mount. Each gun gets "Both
  match", "Check first" or "No match", with the reason, and the added length
  and weight. On a phone the suppressor list becomes one menu.
- **Why:** a suppressor means an NFA wait and a large price, so owners want
  to know which of their guns one can would serve before they buy. Only
  Gunsemble has every saved gun's cartridge, barrel length and muzzle in one
  place.
- **Rules kept:** "Both match" means the maker's rating and listed mounts
  line up, nothing more; the suppressor maker and the dealer make the final
  call. A typical (not stated) thread pitch is always "Check first".

## 10. Controls and handedness

![Controls with ambidextrous parts](screenshots/owner2-controls.jpg)

- **What it does:** an "I shoot left-handed" setting (kept on the device).
  For the gun on screen it lists which side each control is on: manual safety,
  magazine release, slide stop, decocker, charging handle and more, as
  "both sides", "reversible by the maker's design" or "left side only". An
  ambidextrous part on the build (such as a Radian Raptor charging handle)
  shows as both sides. With the setting on, one-sided controls are flagged and
  counted, and a left-handed model is named where the maker sells one.
- **Why:** a left-handed shooter has to check every control before buying,
  and the answer is spread across each maker's manual. The build adds its own
  parts, so the answer changes as parts change.
- **Data:** 126 guns in 26 families. 21 families come from the maker's manual
  or page (Glock, SIG Sauer, Mossberg, Ruger, Tikka, Benelli, Springfield
  Armory); 5 come from published reviews where no manual could be read (NRA's
  American Rifleman for the S&W M&P M2.0, Walther PDP and HK VP9, Shooting
  Illustrated for the Remington 870, Gun-Tests for the Remington 700). Every
  row names its source. AR-15s without a family use Ruger's AR-556 manual and
  say so.
- **Rules kept:** describes the maker's design only, never how to change
  parts.

## 11. Fuller gun specs, magazine tags and cartridge picks

- **Spec records:** 49 guns that had only a maker and model now carry the
  maker's caliber, action, capacity, barrel length, weight and a short summary,
  each with its source page. That turns on the ammo check, zero card and
  recoil for them without typing a cartridge.
- **Several chamberings:** for 19 of them the listing may cover more than one
  chambering or version; 6 list several chamberings on the maker's page (an
  Aero Precision Solus comes in 6mm Creedmoor, 6.5 Creedmoor and .308
  Winchester). Those show "Depends on which version you have", a button for
  each chambering the maker lists and a menu for any other cartridge. The pick
  is kept on the device and used by the household check and saved builds.
- **Magazine tags:** the state-law summary reads two tags, "over 10 rounds"
  and "over 15 rounds". 52 researched guns with detachable magazines were
  missing one of them (a 17-round gun is also over 10). The tags are now added
  at load. Tags are only ever added, never removed.

## Accessibility and polish (round 2)

- The zero card, owner file and planner dialogs now move keyboard focus
  inside when they open, keep Tab inside, close on Escape and return focus to
  the button that opened them.
- Source lines are lighter so they meet the 4.5:1 contrast minimum on the
  darkest cards; buttons and chips grow to 44 px on touch screens.
- An automated WCAG 2.1 AA scan (axe-core) of the new sections and the
  planner finds no violations at 1440 × 1000 or 390 × 844.

## Round 3 refinements (9 December 2026, live version 1796814691-509e)

Round 3 widens the round 2 tools with facts read from makers' and TSA's own
pages, and checks every tool on far more builds.

| Change | Why it belongs |
| --- | --- |
| Case fit compares long guns with five hard cases instead of one: Pelican 1750 and Vault V700, V730, V770 and V800 | Owners shop by inside size; one case could not tell a short PCC owner that a 36.5 in case is enough, or a 16 in AR owner with a suppressor which case is the shortest that fits |
| Handguns get the same size check against three small hard cases (Vault V100, V200, V300) | TSA requires a locked hard-sided container for a checked handgun, and the size with a light, comp or suppressor comes from the build |
| TSA block adds TSA's advice to ask the airline about its own limits and fees, including ammunition | TSA's page says "Ask your airline about limitations or fees that may apply" and to check ammunition quantity limits with the airline |
| Rugged's Mustang22 joins the suppressor check and planner (rated for .22 LR, 1/2x28 mount, 5.3 or 3.4 in) | It was one of four suppressors in the catalog with no maker data; its maker page was already on file |
| Usual thread pitches for .40 S&W pistols: 9/16x24, M14.5x1 LH for Glock and HK, M13.5x1 LH for SIG Sauer (none for the P320) | A threaded .40 barrel with no stated pitch showed nothing; Silencer Shop's guide states these, and they are always labelled usual with "Check first" |
| Gun names no longer repeat the brand ("Ruger-57", not "Ruger Ruger-57") | Found by the sweep below |

Sources: [Vault by Peli brochure 2026](https://media.pelican.com/docs/brochures/Vault-by-Peli-Brochure-2026.pdf)
(sizes printed in cm; it does not mention guns or locks, so Gunsemble compares
sizes only), [TSA: transporting firearms](https://tsa.gov/travel/transporting-firearms-and-ammunition),
[Rugged Mustang22](https://www.ruggedsuppressors.com/mustang22),
[Silencer Shop common barrel threads](https://silencershop.com/blog/common-barrel-thread-reference),
all read 9 December 2026.

**Sweep:** 207 builds (all 14 platforms, all 49 spec-record guns, two guns from
each control family, and a sample of researched and listed guns on every
platform) were opened with every owner section read. No page errors, no
"undefined" or "NaN" text, the holster section only on handguns and case fit
only on long guns; the muzzle section is left out on shotguns, break-actions
and revolvers by design.

## Round 4 refinements (9 December 2026, live version 1796817291-9366)

No new research was needed for these: they use the case sizes already on
file and the size of the build.

| Change | Why it belongs |
| --- | --- |
| "Add my case": the owner types their own case's inside size (in or cm, optional name), kept on this device under that gun, checked on every change, and shown above the listed cases once saved | Most owners already have a case. The usual way a gun stops fitting it is a build change (a suppressor, a longer barrel, a taller optic), and Gunsemble sees that change as it happens |
| The shortest (long guns) or smallest (handguns) listed case with room on all sides gets a pill on its row | Owners shopping for a case want the smallest one that fits; the pill answers that at a glance instead of reading five rows |
| Inputs in the owner sections are 44 px tall on touch screens, like the buttons | Same finger-size rule as round 2 |

Checks: `tools/owner2_unit.js` now runs 117 (72 unit, 13 data, 32
save-and-reload), including a zero size refused with a message, centimeters
stored as inches, the saved case surviving a reload, a suppressor making it
too small, Forget clearing it, a hand-edited broken record being ignored, and keyboard focus following the block when it
moves. The axe scan covers the form with an error showing and the saved
verdict: no violations at 1440×1000 or 390×844. Before these changes, the
207-build sweep ran again on the round 3 version: no page errors or broken
text, the small cases on all 95 handgun builds and the five long cases on all
112 long-gun builds.

## Round 5 fixes (9 December 2026, live version 1796818763-23e3)

No new research was needed for these either.

| Fix | Why it matters |
| --- | --- |
| Saved dates (holster setup, your own case), the zero card's footer and the owner file's date are now the owner's own calendar day | They were the date in UTC, which is already tomorrow on a US evening (from 4 pm in California or 7 pm in New York in winter, an hour later in summer). The owner file is a record kept for theft reports and insurance, so its date has to match the owner's calendar |
| Battery reminders made on the 29th to 31st of a month now start on the 28th | A reminder repeats on the same day of the month, and the calendar standard (RFC 5545) drops a repeat that lands on a date the month does not have. A 6-month reminder made on 29 August 2027 started on 29 February 2028 and then skipped every later February, so the battery check came once a year instead of twice. From the 28th or earlier, every repeat lands on a real date |
| The "no maker safety notices on file" line stays a green check only while Gunsemble's read of the maker's recall page is under a month old; after that it says how old the read is ("about 2 months ago") and to check the maker's page for anything newer | Notices can come out any day, and the recall pages are meant to be re-read monthly. A months-old green check would claim more than Gunsemble knows |

Checks: `tools/owner2_unit.js` now runs 124. Seven new date checks run in a
second test browser set to Los Angeles time with a fixed clock: 9:30 pm on 9
December saves as 9 December, and 6-month reminders made on 29 August 2027,
15 December and 31 December start on 28 February, 15 June and 28 June; a
Ruger with no notices shows the green check 12 days after the read and the
"about 2 months ago" line 74 days after it. Before these
fixes, the 207-build sweep ran on the round 4 version: no page errors or broken
text, the "Add my case" prompt on every build, and exactly one case marked on
each, always the first one with room on all sides (Vault V100 on 91 handguns,
V200 on 3 and V300 on 1; Vault V700 on 43 long guns, V730 on 51 and V770 on
18). Every build fits at least one listed case.

## Round 6: maker specs for 61 more guns (9 December 2026, live version 1796838062-22f3)

483 catalog guns still had only a maker and model, so the ammo check, the
speed and recoil estimate and the zero card could not start from the gun's own
chamber and figures; the owner had to find the cartridge in a long list.
Helpers read the makers' own pages for the first 180 of them (batches 1 to 6)
and wrote 61 sourced records. A QA pass then re-read pages and searched the
makers' own sites before anything went in. Research files:
`research/round3/specs3*.json` (the helpers' records exactly as written, and
the QA pass's changes with the pages that show them).

| What changed | Why it matters |
| --- | --- |
| 61 more guns (12 SIG Sauer, 12 Springfield Armory, 9 Taurus, 8 Glock, 8 Ruger, 8 Remington, 4 Mossberg) carry the maker's caliber, action, capacity (53), barrel (54), weight (49), MSRP where the page prints one (22) and a plain summary, each linked to the page it came from | The ammo check, speed and recoil, and zero card start from the maker's figures. 110 guns now have them |
| 29 of the 61 ask the owner to pick the cartridge marked on the barrel: guns the maker sells in more than one chambering, and revolvers, shotguns and bolt rifles whose name does not pin the chamber down | The wrong cartridge in a chamber is the mistake the ammo check exists to prevent, so the app asks rather than assumes |
| Eight guns list chamberings that the helper's page did not show, each from its own maker page: 1911 Ronin (9mm, 10mm), 1911 TRP (9mm, 10mm), 1911 Emissary and 1911 Operator (9mm), XD-S Mod.2 3.3 (.45 ACP), P220 Legion (10mm Auto), MCX-SPEAR (.277 SIG Fury, which SIG lists as 6.8x51) and MCX-SPEAR LT (5.56 NATO, .300 BLK and 7.62x39, from SIG's own article) | Without them the app would have named .45 ACP to the owner of a 9mm Ronin. The gun's details show an "Also made in" row per chambering, linked to its page |
| The 1911 Ronin record now comes from the .45 ACP Ronin page | The helper's page address named the Ronin Operator, which is a separate catalog entry |
| The P226 X-Five capacity is "10 or 20" | Re-read: SIG's page lists three 20-round or three 10-round magazines |
| 19 guns whose page does not print the firing mechanism show only "Semi-automatic" | The helper had filled in striker-fired or single-action from the model type or memory. Taurus prints "SAO" for the GX4, which would read like a 1911 hammer |
| 35 guns show which version the figures describe ("Figures shown") | A model page often covers several barrels or finishes, and the owner should know which one the numbers are for |
| The prompt for a gun whose maker lists one chamber now says "The model name alone doesn't tell Gunsemble which chamber your 870 SPS Turkey has" | It used to say the listing "covers more than one version", which is not always true |

Skipped, with the reason kept in `specs3.json`: 27 guns. Smith & Wesson's
product pages show no specs to the page reader (7 guns), pages for some
discontinued Ruger models were gone, some Remington, Mossberg and Taurus pages
would not load, and no exact page was found for a few models (the Glock 20 and
21 Gen3, the Mossberg 500 Cruiser, the Mini-14 Target). A further 92 guns in batches 1 to 6 were not
reached before the page-read allowance ran out.

Checks: `tools/owner2_unit.js` now runs 130 (72 unit, 19 data, 32
save-and-reload, 7 date). New data checks: all 110 spec records load complete
and sourced, every spec row cites an https page, a gun with further
chamberings lists the pages that show them, every "Also made in" chambering is
one the owner can pick, spec rows are unique (the gun's details panel keys
them by label and value), every gun sold in two or more chamberings asks, and
every gun that does not ask has a caliber the ammo check knows. The 61 new guns
were opened in the app: no page errors or broken text, and each finds a listed
case with room (Vault V100 for the 38 handguns; V700, V730 or V770 for the 23
long guns). At phone width (390×844) the Ronin and MCX-SPEAR LT show their
chamber choices, the 870 SPS Turkey the new prompt, and the Glock 20 SF its
caliber from the maker.

## Round 7: maker specs for 58 more guns (9 December 2026, live version 1796845771-e3fa)

422 catalog guns still had only a maker and model. Seven helpers read makers'
own pages for 192 of them: batches 7 to 10 (CZ, Beretta, Walther, Heckler &
Koch, Kimber, Colt, Winchester, Browning, Marlin, FN) and three batches of
guns that the round-6 helpers never reached (SIG Sauer, Ruger, Henry, Savage
Arms, Remington, Springfield Armory, Taurus, Mossberg). They wrote 59 records.
A QA pass re-read 13 maker pages and searched the makers' own sites, changed
22 records and left one out. Research files: `research/round4/specs4*.json`
(the helpers' records exactly as written, and the QA pass's changes with the
pages that show them).

| What changed | Why it matters |
| --- | --- |
| 58 more guns (12 SIG Sauer, 10 Winchester, 7 Taurus, 6 Ruger, 5 Browning, 4 Henry, 4 Springfield Armory, 2 each CZ, Savage and Mossberg, 1 each Beretta, Kimber, Colt and Marlin) carry the maker's caliber, action, capacity (50), barrel (50), weight (41), MSRP where the page prints one (33) and a plain summary, each linked to the page it came from | The ammo check, speed and recoil, and zero card start from the maker's figures. 168 guns now have them |
| 37 of the 58 ask the owner to pick the cartridge marked on the barrel | Most of the new guns are hunting rifles and shotguns that a maker sells in many chamberings; the app asks rather than assumes |
| The SIG P320 Compact asks between .45 Auto and 9mm | Re-read: SIG's page lists two versions. The helper had recorded only the .45, so a 9mm owner would have been checked against the wrong cartridge |
| The Taurus 1911 (.45 ACP, "Now available in 9mm"), the Stevens 320 (20 gauge page, 12 gauge on its Security page), the M1A Loaded (.308, and 6.5 Creedmoor on its own page) and the SIG CROSS (.308 and 6.5 Creedmoor, and .277 SIG Fury on its own page) list every chambering | Each further chambering comes from the maker's own page and shows in the gun's details with a link to it |
| The Taurus GX4 record comes from the GX4 page | The helper had read the GX4 T.O.R.O., which is a separate catalog entry |
| The Ruger Redhawk shows the first model Ruger lists (.44 Rem Mag, 7.5 in barrel) | The helper had picked a .357 Mag model; every other record follows the first listed model |
| Four rifles show "No longer made in" next to the current chamberings: Winchester Model 70 Extreme Weather MB (1) and SS (13), Winchester XPR (1), Browning BLR Lightweight (12) | The maker's page still lists them, marked "no longer in production". An owner may have one, so it stays in the list to pick from |
| Chamber lists restored for the Winchester XPR (17), Model 70 Extreme Weather MB (13), Browning X-Bolt 2 Speed (15) and BLR Lightweight (5) | The helper had left them out because some cartridge names were new to the research name list |
| The chamber prompt reads "Winchester lists the XPR in 18 chamberings" | It said "sells", which is not true of a chambering the maker has stopped making |
| A line under the chamber choices explains a greyed-out cartridge: "not in Gunsemble's ammo data yet, so there is no check for it here" | The reason used to show only when a mouse hovered over the chip, which a phone cannot do. 21 cartridges are greyed out on 9 of the new guns (.270 WSM, 6.8 Western, .338 Win Mag and others); round 8 added data for all of them |
| The Taurus 605 and the Henry Classic Lever Action .22 offer one chamber | A .357 Magnum cylinder also takes .38 Special, and a .22 rifle takes Short, Long and Long Rifle: those are not second chamberings to pick |
| The SIG CROSS no longer carries the semi-automatic rifle tag | The catalog's listed entry had it by mistake; SIG's page titles the CROSS a bolt-action rifle |
| The CZ Shadow 2 is left out | The page read was a retailer's page for the Shadow 2 SA, a different model |
| 51 guns show which version the figures describe ("Figures shown") | Helpers now record it as they read the page |

Makers that could not be read this time: CZ (its site now prints figures as
images), Walther (its site does not allow page readers), Heckler & Koch (pages
failed to load), Beretta (the spec chart arrives empty), Colt (chamberings but
few figures) and Remington (most pages failed again). 55 guns were skipped
with the reason kept in `specs4.json`, and 78 were not reached. These makers
need another source, such as a printed catalog.

The page-read pacing was also fixed: a page that fails on its own (blocked,
missing, empty) no longer pauses every helper for five minutes; only a rate
refusal does. The first pass lost most of its time to that.

Checks: `tools/owner2_unit.js` now runs 137 (72 unit, 21 data, 37
save-and-reload, 7 date). New: all 168 spec records load complete and sourced,
every chambering a maker no longer makes can still be picked, no manually
operated gun carries the semi-automatic rifle tag, and on the XPR the prompt
shows the count, one chip per chambering with only the five unknown cartridges
greyed, the line that explains them, and a pick that sets the ammo check; the
Henry Long Ranger shows no such line. The 58 new guns were opened in the app:
no page errors or broken text, and each finds a listed case with room. The
prompt was read at phone width (390×844) on the XPR and BLR Lightweight and at
1440×1000 on the Model 70 Extreme Weather SS.

## Round 8: ammo data for 22 more cartridges (9 December 2026, live version 1796853782-8c2a)

Rounds 6 and 7 gave 168 guns their makers' chamber lists, and 22 of the
cartridges on those lists were ones Gunsemble had no data for. 21 showed as
greyed-out choices on 10 rifles (five of the Winchester XPR's 18), so the owner
of a 6.8 Western or a .338 Win Mag got no ammo check, speed, recoil estimate or
zero card. The 22nd, 6mm Creedmoor, could be picked on three rifles but was
known by name only. This round read SAAMI's speed tables, Federal's,
Winchester's and Hornady's pages and two published recoil tables for them.
Research files: `research/round5/loads3.json` and `loads3-NOTES.md`.

![Zero card for a Winchester XPR in .400 Legend: it stops at 400 yd and says why](screenshots/owner8-zero.jpg)

| What changed | Why it matters |
| --- | --- |
| 22 more cartridges: .222 Rem, .22 ARC, .22 Creedmoor, 6mm Creedmoor, 6mm GT, .25 Creedmoor, .257 Wby Mag, .264 Win Mag, .270 WSM, 6.8 Western, 7mm WSM, .28 Nosler, .325 WSM, .338 Win Mag, .348 Win, .358 Win, .375 Ruger, .400 Legend, .450 Marlin, 9.3x62mm, 7x57mm Mauser and .45-90 Win. The app now knows 86 cartridges under 101 printed names | Every chambering a maker lists for a researched gun can be picked. No choice is greyed out any more, and 6mm Creedmoor has data instead of a name only |
| 24 loads for 21 of them: 9 use SAAMI's nominal speed, 15 the maker's page. 20 cartridges have a ballistic coefficient (two are stand-ins and say so) | The speed, energy and zero card work for these rifles. Example: an Aero Precision Solus in 6mm Creedmoor shows 2,950 fps from the 24 in test barrel, 2,087 ft-lb and 9.5 ft-lb of free recoil at 9.5 lb |
| Recoil rows for 18 of the new cartridges and for 24 older ones that had none (.22-250, .25-06, 6.5 Grendel, 7mm-08, 7mm Rem Mag, .300 WSM, .338 Lapua, .375 H&H, .357 SIG, .41 Mag, .460 and .500 S&W and others) | 74 of the 86 cartridges now show free recoil at the build's loaded weight; 32 did before. A new or recoil-sensitive shooter can compare cartridges and gun weights before buying |
| Two Federal loads for .280 Ackley Improved | It had no load, so its owners saw no speed and no zero card |
| A note on the 7x57: "SAAMI's standard names this cartridge 7mm Mauser (7x57), and Federal and Winchester sell it as 7mm Mauser. Ruger lists the same chamber as .275 Rigby (7x57)" | The Ruger No. 1's owner sees one name on the maker's page and another on the ammunition box |
| The zero card's chart draws at most eight labelled lines | A slow, heavy bullet at long range (.400 Legend: 1,236 in low at 1,000 yd) had about 60 labels drawn on top of each other |
| A rifle load that slows below the speed of sound before 500 yd gets a card that stops at 400 yd, with rows every 25 yd out to 150 yd and zero choices of 50, 100, 150 and 200 yd. The card says why: "At its published speed this load slows below the speed of sound at about 370 yd, so this card stops at 400 yd instead of 1,000" | Seven loads: .30-30 150 gr round nose, .350 Legend 180 gr, .358 Win 200 gr, .400 Legend 215 gr, .450 Bushmaster 300 gr, .450 Marlin 325 gr and .45-70 325 gr. These are short-range hunting loads, and the table to 1,000 yd ended in drops of about 100 feet that no one can use |
| Switching to a load with another set of distances resets the zero distance when the new set does not offer it | A .30-30 owner switching from the round nose to the flex-tip load would have kept a 150 yd zero that the longer card does not list |
| The card's speed note says what the number is: "the published figure from a 24 in test barrel, not adjusted for this barrel", "the maker's published figure (test barrel not stated)" or "estimate for this barrel from published data" | It used to say "estimate for this barrel (test-barrel figure)" even when nothing had been estimated |
| The ammo section lists the page a test-barrel length comes from when the speed's own page does not state it | The 24 in test barrel next to a SAAMI speed is cited to Hornady's FAQ, and the source list now shows that page |
| The recoil note says when a table prints no gun weight: "the table prints no gun weight, so it is worked out from the table's recoil energy and recoil speed". It also writes "an 8 lb gun" | Backfire's table gives energy and recoil speed only, and the owner should know which figure was worked out |
| The suppressor check places 15 of the new cartridges against the stated ranges of four suppressors (Omega 36M, Sandman-S, Omega 300, Ultra 9), by the same rule as round 2. The seven with bullets wider than .338 in read "not in the maker's caliber rating" | Without this, a 6mm Creedmoor would have read "not in the maker's caliber rating" on a .30 caliber suppressor that its maker rates up to .300 RUM |
| The holdover table and the owner file's parts table can be reached and scrolled by keyboard | On a phone-width screen the table scrolls sideways, and a keyboard could not reach it (found by the accessibility scan) |

Known limits. The app labels each one next to the figure it affects:

- No published barrel-length test was found for these cartridges, so the speed
  is the published one and is not moved for the build's barrel.
- Federal's pages and Winchester's tables state no test barrel (13 loads).
  Winchester's tables name no drag model; its ballistic coefficients are
  treated as G1, like Federal's unnamed figure.
- Two ballistic coefficients are stand-ins and say so: 6mm GT (Hornady's
  108 gr bullet for a 109 gr load) and .375 Ruger (Federal's .375 H&H soft
  point of the same weight).
- .45-90 Winchester has no load, and .348 Winchester has a speed but no
  ballistic coefficient, so neither gets a bullet path.
- 12 cartridges still have no recoil row (.22 ARC, .400 Legend, 6mm GT,
  .45-90, 6mm ARC, .277 SIG Fury, 5.7x28mm and five more): no published row
  was found.
- The three shotgun recoil rows (.410, 28 and 16 gauge) are shot loads standing
  in for slugs, named as such.

Checks: `tools/owner2_unit.js` now runs 181 (91 unit, 30 data, 53
save-and-reload, 7 date). New data checks: no researched gun lists a chambering
the app does not know; every load has a sourced speed, a test barrel between
1.5 and 46 in or none, and a sourced ballistic coefficient or none; every
recoil row sits between 1 and 4.5 times the bullet-only figure; ten loads
reproduce the downrange speeds their makers print within 1% (33 figures, worst
0.70%), which supports reading Federal's unnamed figure as G1; and the seven
early-subsonic loads cross the speed of sound where expected. Nine maker pages
were read a second time against the finished data: every figure matched, and
one bullet name was corrected. A sweep opened 35 gun and new-cartridge pairs
and 18 guns for the older cartridges, at 1440×1000 and at 390×844: no page
errors, and every speed, energy, recoil figure and source shown matches the
data. The 36 round-1 builds and 18 round-2 builds were compared with the
published version line by line: the round-2 sections read the same, and the
only differences in the round-1 panels are the changes above. The axe-core
scan is clean at both sizes after the table fix.

One fault got past those checks and was caught when pictures were taken of the
first published round-8 version (1796852707-1f70): 6mm Creedmoor showed twice
in the "pick the cartridge marked on your barrel" list, once from round 2's
name-only entry and once from the new data. The name-only entry is gone, the
list now takes each cartridge once whatever the tables hold, and a data check
(the 181st) fails if a cartridge is in both tables or a name shows twice. That
fix was checked with the unit and data groups (121 checks, run with
`O2_ONLY=unit,data`), by reading the list in the page, and by opening the 36
round-1 builds again: the only change is the one repeated line gone. The
save-and-reload and date groups last ran on the version just before the fix,
where all 180 checks passed.

## Round 9: point-blank zero, sighting in and recoil for scale (10 December 2026, live version 1796866725-c31e)

The zero card answered one question: where does the bullet go for the zero I
picked? It left out the question before it (which zero should I pick?) and the
one after it (how do I get the rifle onto that zero at the range?). Both need
the three figures Gunsemble already holds for the build on screen: the speed
at this barrel, the bullet's ballistic coefficient and the sight height. The
recoil figure had a gap of the same kind: "16.8 ft-lb" tells a first-time
buyer nothing unless it stands next to something they know.

![Point-blank zero and sighting-in cards for a Winchester XPR in .308](screenshots/owner9-zero.jpg)

| What changed | Why it matters |
| --- | --- |
| A point-blank zero card under the holdover table of every rifle, carbine, rimfire and slug-gun card. The owner picks a circle (4, 6 or 8 in; 2, 3 or 4 in for rimfires) and the card gives the farthest zero that keeps the bullet's path inside it, how far that reaches, the highest point and where it is, and where the group lands on a 100, 50 or 25 yd range. Example: a Winchester XPR in .308, 150 gr at 2,770 fps, scope centre 2.72 in above the bore: zero at 245 yd, inside a 6 in circle out to about 284 yd, never more than 3.0 in high (at 146 yd), 2.4 in high at 100 yd | "Which zero should I use?" is the first question after an optic goes on. One zero and one distance to remember suit a hunter or a new shooter who does not want to learn holdovers, and here they are worked out for this barrel, load and sight height instead of read off a chart made for someone else's rifle |
| A "Use a 245 yd zero" button puts the table, the chart and the saved picture on that zero. While it is on, the card follows the point-blank zero when the speed, sight height, air or circle size changes. Picking a zero distance by hand turns it off | The owner sees the whole path for the suggested zero without typing it, and a chronograph reading typed later cannot leave an out-of-date zero on the card |
| The card says what the circle does not cover: "The circle covers the bullet's path only. Shots also spread around that path: a group 2 in wide at 100 yd is about 5.7 in wide at 284 yd. Pick a circle smaller than what you need to hit" | The textbook method treats every shot as landing on the path. Outdoor Life's piece on the method shows that the spread of real groups uses up much of the circle at the far end. Without this line, "inside a 6 in circle out to 284 yd" reads like a promise |
| A sighting-in card. Pick the distance shot at (25, 50, 100 or 200 yd, or the zero itself; 10, 15 or 25 yd for handguns) and it says where a group should land there for this zero. Type how far the group is from the point of aim and it gives the move in inches, and in clicks once the click value is picked (1/8, 1/4, 1/2 or 1 MOA, 0.1 or 0.2 mil). Example: with a 100 yd zero shot at 25 yd, the XPR's group belongs 1.6 in low; a group 3 in low and 2 in right needs 1.4 in up and 2.0 in left, about 21 and 31 clicks of 1/4 MOA | Many public ranges stop at 25 or 50 yd, while zeros are quoted at 100 or 200. Where the group belongs at the shorter distance depends on the sight height, which Gunsemble has. Click arithmetic is where new owners waste ammunition: one 1/4 MOA click moves the impact 0.07 in at 25 yd, not a quarter inch |
| The sighting-in figure names the sight height it rests on and asks the owner to measure theirs first | At 25 yd nearly all of the offset is sight height: 1.6 in low with the sight 2.72 in above the bore, 0.7 in low with it 1.5 in above |
| Which way to turn is left to the turret's own marking and the optic's manual. Iron sights get their own wording and no click figure of the app's | Turret markings differ between optics, and a turn the wrong way doubles the error. How far a click on iron sights moves the impact depends on the sight and the distance between the sights |
| Recoil for scale. Next to the build's free recoil, the ammo section names the nearest familiar cartridges below and above it in the same published table, each with the gun weight of its row. Example: "16.8 ft-lb free recoil at 6.9 lb loaded. For scale, in Chuck Hawks' recoil tables a .30-30 Winchester in a 7.5 lb rifle is 10.6 ft-lb and a .30-06 Springfield in an 8 lb rifle is 17.6 ft-lb." For rifles from 8 ft-lb up it adds what the table's own text says about 15 and 20 ft-lb | A figure in ft-lb means little to a first-time buyer or a parent choosing a youth rifle. Two cartridges they may have shot or heard of give it a scale, and the table's own words say where most shooters stop being comfortable |
| No zero card button for a load with no published ballistic coefficient, and the reason in words | 14 cartridges have loads but no ballistic coefficient (.30 Carbine, .17 HMR, 5.7x28mm and others). The button used to open a card that could not draw a path |
| A zero that the list does not offer (a point-blank zero, or 36 yd) gets its own chip and its own table row | The zero row is the first one an owner looks for |
| The speed box takes any whole number of fps and the sight-height box hundredths of an inch | A chronograph reading of 2,771 fps and the build's own 2.72 in were marked invalid by the browser, because the boxes stepped by 5 fps and 0.05 in |
| The saved picture carries the point-blank line and the sighting-in line | The picture is what goes to the range |

**The point-blank figures agree with a published table.** Chuck Hawks' Rifle
Trajectory Table gives a maximum point blank range for each load with the line
of sight 1.5 in above the bore: the distance at which the bullet has fallen
3 in below the line of sight after rising 3 in above it (1.5 in for small game
and varmint loads). Those are the 6 in and 3 in circles the card starts on.
Run with the table's own bullet weight, speed and ballistic coefficient, the
app's function lands within 2 yd of the table on all twelve rows compared, and
within 0.1 in of its path at 100 yd. With the round zero the card offers (the
nearest 5 yd), the range stays within 4 yd of the table's.

| Load as the table gives it | Table | App |
| --- | --- | --- |
| .223 Rem, 55 gr at 3,240 fps, BC .235 (3 in circle) | 230 yd | 228 yd |
| .243 Win, 100 gr at 2,960 fps, BC .351 | 283 yd | 283 yd |
| .270 Win, 130 gr at 3,140 fps, BC .416 | 305 yd | 305 yd |
| .308 Win, 150 gr at 2,800 fps, BC .435 | 275 yd | 275 yd |
| .30-06, 150 gr at 2,910 fps, BC .435 | 287 yd | 285 yd |
| .30-06, 180 gr at 2,700 fps, BC .483 | 269 yd | 269 yd |
| .30-30 Win, 150 gr at 2,390 fps, BC .268 | 225 yd | 224 yd |
| 7mm Rem Mag, 150 gr at 3,110 fps, BC .456 | 305 yd | 305 yd |
| .300 Win Mag, 180 gr at 3,070 fps, BC .483 | 303 yd | 303 yd |
| .45-70, 300 gr at 1,800 fps, BC .197 | 166 yd | 166 yd |
| .45-70, 405 gr at 1,330 fps, BC .214 | 131 yd | 130 yd |
| .22 LR, 40 gr at 1,255 fps, BC .100 (3 in circle) | 90 yd | 90 yd |

Other builds, 6 in circle unless noted (zero, then reach): AK in 7.62x39
175 and 207 yd; a 9mm carbine with 115 gr 105 and 123 yd; .45-70 with 325 gr
155 and 182 yd; .300 Blackout supersonic 190 and 220 yd, subsonic 100 and
117 yd; a 12 gauge slug gun with ghost-ring sights 115 and 134 yd; a Ruger
10/22 with standard-velocity ammunition and a 3 in circle 65 and 77 yd.

Known limits. The app says each one next to the figure it affects:

- The point-blank zero is an estimate from the same published speed and
  ballistic coefficient as the table, and the card says to confirm on paper.
- The circle covers the bullet's path only. The app does not ask for the
  owner's group size; it says so and gives the 2 in at 100 yd example.
- Handguns get no point-blank card. A zero past the end of the card's
  distances cannot be put on the card, and the card says that.
- The sight height of a scoped bolt or lever rifle is the 3D model's rail
  height plus 1.54 in to the optic's centre (2.72 in on the XPR). Many hunting
  scope mounts sit lower, so the card asks the owner to measure and type
  theirs, and the sighting-in figure names the height it used.
- Six click values are offered. An optic with another value gets inches only.
- The card's inputs are not remembered after it closes (round 10 changed
  this).
- The cartridges named for scale come from Chuck Hawks' tables at the gun
  weight of each row, which is printed, not at the build's weight.

Checks: `tools/owner2_unit.js` now runs 235 in five groups (113 unit, 32 data,
53 save-and-reload, 30 zero card and recoil checks in the page, 7 date).
`O2_ONLY=card` runs the zero card group alone in under a minute. The unit
group holds the twelve-row comparison above, checks that every load with a
ballistic coefficient gets a point-blank zero for every circle size, and
checks each answer against the solver's own path. The card group presses the
buttons in the page for the XPR, a Glock 19 and a Ruger No. 1 in .348
Winchester and pins the sentences quoted above. A sweep walked 61 builds and
85 loads at 1440×1000 and 36 builds and 51 loads at 390×844 with a touch
screen, pressing every circle size, the Use button, every sighting-in distance
and every click value: no page errors, no sideways overflow, no touch target
under 44 px in the new cards, and the two cards stack on a phone. The axe-core
scan is clean at both sizes. The 18 builds of `tools/owner2_check.js` read as
before.

A code review before publishing found four faults, all fixed and pinned by
checks: the Use button first stored a fixed distance, so a later change of
speed or sight height left an out-of-date zero on the card; click counts were
taken from the unrounded move, so two moves that both read 2.0 in could show
30 and 31 clicks; "a 8 in circle"; and the saved picture left out the
sighting-in line unless a distance had been picked by hand.

The first round-9 version (1796864783-d551) went out before the comparison
with the published table. This version adds the line about group size, the two
sources and the comparison check. All 235 checks pass on it (run as two
commands, `O2_ONLY=unit,data,card` and `O2_ONLY=reload,date`). The 36 builds
of `tools/owner_cases.json` were walked again at both sizes with no issues and
no page errors, the axe-core scan was repeated at both sizes with no
violations, and fresh pictures of the published build were looked at,
including the saved card picture.

## Round 10: the zero card fits your own rifle (10 December 2026, live version 1796883125-c957)

Round 9 left three gaps, and each one made the card less true for the rifle in
the owner's hands. The card forgot everything when it closed, so a chronograph
reading and a measured sight height had to be typed again before every range
trip. The line about group size used a 2 in example instead of the owner's own
groups. And the card started every scoped rifle on a sight height of 2.72 in,
taller than most hunting mounts, whatever was on the build.

![The zero card with the owner's speed and sight height, and the line that says what is saved](screenshots/owner10-zero.jpg)

| What changed | Why it matters |
| --- | --- |
| The card keeps what the owner set for each gun, on this device only: a typed speed, a typed sight height, the load, the zero distance, the circle size, the "Use" button, the group size, the hold unit, the click value, altitude, temperature and wind. It opens with them next time. A line at the bottom of the side column says so and gives the day of the last change: "What you set for this gun is saved on this device only (last changed 10 December 2026), and the card opens with it next time" | A zero card is only as good as the two figures the owner measures: the speed over a chronograph and the sight height. Typing them again before each trip is the step people skip, and then the card is back on estimates. The settings stay in the browser's storage on the device, as the owner file's serial numbers do, and are not part of a share link or a saved-build code |
| Each figure is filed under what it was measured for. A typed speed belongs to one load and one barrel length, a typed sight height to one optic or sight and what it sits on, a zero and a circle size to one cartridge and barrel. Change the barrel, the load or the optic and the card goes back to its own figure for the new setup; change back and the owner's figure returns | A chronograph reading from a 22 in barrel is wrong for a 16 in barrel, and a sight height measured for a scope is wrong for a red dot. A remembered figure that quietly applies to another setup is worse than no memory |
| A "Forget my settings" button removes everything kept for that gun and puts the card back on its own figures, and the line says "Forgotten. The card is back on its own figures." If the browser blocks storage, the line says the settings will be gone when the card closes. If a removal fails, it says that too | The owner sees what is kept and can undo it in one press, which matters on a shared family computer. A card that said "saved" or "forgotten" when the browser refused would be stating something false |
| Where a group landed is never kept. The two boxes under Sighting in start empty every time, and the line says so | They describe one group on one day. A left-over "3 in low" from the last trip would give click advice for a group that was never shot |
| A box for the owner's own group size at 100 yd in the point-blank card (0.1 to 20 in; the card uses 2 in until one is typed, and says so). The line about spread uses it. Winchester XPR in .308, 150 gr at 2,770 fps, sight 1.5 in above the bore, 6 in circle: zero at 230 yd, reach about 270 yd, and with the 2 in default "a group 2 in wide at 100 yd is about 5.4 in wide at 270 yd, so shots there can land up to about 5.7 in from where you aim (3.0 in of path plus half the group)" | The circle is the bullet's path. A hit is the path plus the shooter's spread. With the owner's own figure the card shows what their rifle and their shooting hold at the far end, which is the honest way to choose between a 4, 6 and 8 in circle |
| The card's starting sight height follows the build. It is read from the parts the 3D model places: the top of the rail or mount under the optic plus the optic's centre above it, and for a scope the centre of the tube in the rings picked. A bolt rifle with the VX-Freedom 3-9x40 opens at 2.20 in and at 2.59 in with extra-high rings, a 56 mm scope at 2.60 in, an AR-15 with an absolute co-witness red dot at 2.60 in, a rimfire with a 3-9x40 at 1.85 in. The note under the boxes gives the sum ("rail top 1.18 in above the bore plus 1.02 in to the centre of this scope in its rings (3D model)") and asks the owner to measure | At short range nearly all of the gap between aim and impact is sight height: with a 100 yd zero a group shot at 25 yd belongs 0.7 in low with the sight 1.5 in above the bore and 1.6 in low at 2.72 in. Round 9 started every scoped rifle at 2.72 in. Now the figure starts from the scope and rings on the build, and the owner can see how it was reached |
| A bolt, lever or rimfire rifle with no optic or sights picked opens at 1.5 in, the height that Chuck Hawks' and Weatherby's published trajectory tables use for a scoped rifle, and the note names both. Where the build's own scope gives another figure, the note says the card will not match those tables exactly | Most listed hunting rifles are sold bare. Starting where the published tables start lets the owner lay the card next to the table on the ammunition box or the maker's chart and see the same kind of numbers. Sources: [Chuck Hawks' Rifle Trajectory Table](https://chuckhawks.com/rifle_trajectory_table.htm) and [Weatherby's ballistic chart](https://weatherby.com/wp-content/uploads/2019/09/BALLISTIC-CHART-9-30-20-PRICE-INCREASE.pdf) |
| The card's number boxes keep what is being typed. An emptied or half-typed box is no longer refilled mid-keystroke. A figure the card cannot use changes nothing: on leaving the box the earlier figure comes back, and a line under the box says, for example, "“9” was not used. Type 0.2 to 6 in." Closing the card with such a figure in a box does the same | In round 9 an emptied box refilled itself with the card's figure while the owner was still typing, and a figure outside the range was dropped without a word. At the bench, on a phone, a box that fights the thumb means the owner gives up and shoots with the estimate. The message sits in a live region, so a screen reader says it |
| While one of the owner dialogs is open, the app's search shortcuts ("/" and Ctrl or Cmd+K) stay off. If the build still changes under an open card, the card reloads for the new build | A stray "/" opened the search over the card, and picking another gun there could file the card's settings under the wrong gun |

![The point-blank card with the owner's group size](screenshots/owner10-group.jpg)

**A fault in the 3D view, found on the way.** Optics added from the top-50
list could be picked on an AR-15 and the other long guns but were never drawn:
the owner chose a red dot and saw an empty rail. The added 3-9x40 scopes were
missing on bolt, rimfire and classic rifles for the same reason. The add-on
registered each added optic with the handgun platforms only. Each one is now
registered with the platform it was made for and drawn, and an optic that
stands in for different shapes on different guns (a low-power scope sits in
rings on a bolt rifle and in a one-piece mount on an AR-15) is drawn the same
way whichever gun type was opened first. This mattered to the card as well:
it reads the sight height from the part the model places, so an optic that was
listed but not drawn had no height to read.

![A top-50 red dot on the AR-15 and a top-50 3-9x40 on the bolt rifle, as the published build draws them](screenshots/owner10-optics.jpg)

**A second reviewer.** Before publishing, a second agent reviewed the round's
code on its own, without the author's summary, and reported 11 findings. All
were fixed, and each fix is pinned by a check:

1. A load picked for one gun replaced the load kept for another gun in the
   same cartridge. The pick now belongs to one gun and cartridge.
2. The card's figures were not tied to its build, and the search shortcuts
   worked under the open card, so settings could be filed under the wrong gun.
3. A break-action gun with an optic read "rail top 0.00 in". The model places
   that optic on the bore line, so no seat can be read there; the card now
   says it is using a typical figure.
4. Which shape an added low-power scope took depended on which gun type was
   opened first.
5. In the number boxes, Escape kept the usable start of an unusable figure,
   text such as "1e" cleared the figure, and Forget with a half-typed box put
   the old figure back.
6. With storage blocked the card still said "saved" when it opened, and a
   failed Forget was not reported.
7. The sentence about group size sat inside a live region, so a screen reader
   would read it out again each time the figure changed.
8. A box's message arrived together with its live region, so a screen reader
   could miss it.
9. A typed sight height was filed under the optic alone, so it carried over
   when the rings under the same scope changed.
10. Wording and one behaviour: the line did not say that the group boxes are
    not saved, "the published tables" were not named, and Forget now also goes
    back to the first load.
11. A date that is not a real day could be stored as the day of the last
    change.

A third agent was asked what to build next, with no brief beyond the app and
this write-up. Its ideas that hold up are in the table at the end of this
page, each with the reason it belongs in Gunsemble and what it needs first.

Known limits. The app says each one next to the figure it affects, or it is
listed here:

- Settings are filed under the listed gun, or under the platform for a build
  that did not start from a listed gun. Two saved builds of the same gun share
  them, each under its own barrel, load and sight.
- Heights read from the 3D model are the model's, not a maker's drawing. The
  model's rail sits 1.18 in above the bore on bolt rifles, and receiver mounts
  on the M1A-type rifle come out at 2.9 to 3.9 in. The note gives both parts
  of the sum so the owner can check them with a ruler.
- A typed sight height is tied to the card's own figure for that setup. If a
  later version of the model changes that figure, the card opens on the new
  one and the owner's height has to be typed again.
- Break-action guns and platforms with no rail height on file get a typical
  figure (1.75 in for an optic, 0.9 in for iron sights on the barrel), and the
  note says it is typical, not measured. Handguns keep fixed figures (0.95 in
  for an optic, 0.6 in for iron sights). An absolute co-witness optic is taken
  as 1.42 in above the rail, whatever mount it ships with.
- The group size is scaled in a straight line from 100 yd. That leaves out
  wind and the spread in speed between shots, and the card says "about".
- The settings live in the browser's storage for this site. Clearing the
  browser's data, a private window or a different browser starts fresh. A file
  the owner can save and load back is on the list below.

Checks: `tools/owner2_unit.js` now runs 327 checks in seven groups (130 unit,
41 data, 53 save-and-reload, 66 zero card, 11 number-box and review-fix
checks in `card2`, 19 kept-across-reload checks in `keep`, 7 date). The data
group compares the card's sight height with the optic part the 3D model
places, for every optic on the ten long-gun platforms that take one, and
checks that an added low-power scope keeps its own shape on the AR-15 and on
the bolt rifle in one session (a probe that opened the gun types in both
orders gave the same parts). The `keep` group sets
figures on a .30-30 lever rifle, reloads the page three times and checks what
comes back, then presses Forget. A sweep typed a group size and a sight
height, closed and reopened the card, typed an out-of-range figure and pressed
Forget on 66 cards (44 at 1440×1000, 22 at 390×844 with a touch screen; 79
builds were opened, and 13 of them have no card, for want of a ballistic
coefficient or because of a bead sight, or were not given a cartridge by the
sweep): no page errors, no sideways overflow, no touch target under 44 px in
the side column on the phone, and nothing left stored after Forget. The axe-core scan of the card is
clean at both sizes. The 18 builds of `tools/owner2_check.js` read exactly as
in round 9 (110 section texts compared, none different). After publishing, the
published build was driven through its own buttons at both sizes: figures
typed, the page reloaded, the card opened with them, the saved picture carried
them, and Forget cleared them.

## Round 11: a record of your zero (13 December 2026, live version 1797161780-e99b)

A zero holds for the setup it was shot with: one sight on one mount, one
barrel and muzzle device, one load. SilencerCo, Warne Scope Mounts and Shooting
Illustrated each say that a change to one of these can move where the shots
land, and Field & Stream says the same of choke tubes. Owners change parts,
in Gunsemble and on the real gun, long after the day at the range. Gunsemble
is the one place that knows the build part by part, so once the owner records
the day they zeroed, it can say when the build on screen is not that setup
and name each difference. It never says a zero is still good: it cannot see
the gun itself, only the build.

![The zero card's "Your zero" box after a scope and ring change, with each difference and the three sources](screenshots/owner11-record.jpg)

| What changed | Why it matters |
| --- | --- |
| A "Your zero" box on the zero card. The owner picks the day they zeroed (today or an earlier day) and presses "Record my 100 yd zero". Above the button a line says what will be kept: "This will record: 100 yd zero, Vortex Viper PST Gen II 5-25×50 FFP, load 150 gr FMJ-BT (range). Not the load you shot? Change it in the Load box on this card first." | The record is the owner's own fact, so it has to say what it holds before it is kept. The load in the record is whatever the card's Load box is on, and that box is off screen when the button is pressed, so the line names it and says where to change it |
| What the record follows: the sight (optic or iron sights), what carries it (scope base and rings, rail, optic mount, slide and optic plate, an AR's or carbine's handguard for a clamped front sight, a bullpup's forend), the part both barrel and sight are fastened to (a revolver's frame, a lever gun's receiver, a rimfire's action), the barrel, the muzzle device or suppressor, the choke tube, the load, and where the optic sits along its rail. A part that carries nothing in a given setup is not followed: sights on a rimfire's barrel under a scope, a handguard under an optic still on the receiver's rail, an over/under's open or closed pose | These are the parts the sources name. A warning that fires for a part that cannot move the sight teaches owners to scroll past it, so the list follows the 3D model: the checks change every part on every platform and fail if the model moves the optic or the iron sights without the record noticing, or if the record reports a part that moves nothing |
| When the build differs, an amber box on the card: "The build on screen is not the setup you zeroed with", each difference as "was ..., now ...", then "Changes like these can move where your shots land. If your gun is set up like this now, shoot a group at a target to check your zero before you rely on it", with the pages that say so (Field & Stream's when a choke tube changed). In the build summary the row says "This build is not the setup you zeroed with. Not the same: scope, scope rings. ..." with an information mark, not a warning | The card is where the owner relies on the figures, so it carries the warning. The build summary is often a what-if (trying a scope to see the recoil or the price), so there it is information, and it does not sit among the ammunition cautions |
| When the build is the same: "The build on screen has the same scope, scope rings, barrel, muzzle device and load as when you recorded." No green tick | A green tick next to a zero reads as "good", which the app cannot know. The words say what was compared and nothing more |
| Replacing a record takes two presses. "Replace with a new 100 yd zero" first asks: "This replaces your 100 yd zero shot 10 December 2026 with a 100 yd zero shot 13 December 2026. Do it only after you have zeroed the setup shown here at the range. Press Replace it to go on", with "Replace it" and "Keep the record". The same record again says "This is already on record" | The button under the warning was the quickest way to make the warning go away. One press could turn "not the setup you zeroed with" into a fresh record with today's date, and nothing would say a zero had been replaced |
| "Remove this record", also on the build summary row where the card cannot open (a bead sight, no cartridge picked), so a record is never out of reach | The owner can always take back what they stored, on a shared family computer too |
| A bead-only shotgun says "Not the same: ... The sight on this build is a bead, which has no zero to set." A record made with no sight on the build says it cannot follow the sight, and asks the owner to add theirs and record again | Both cases would otherwise say "same" about a sight that was never compared |
| The owner file shows the record (day, distance, load, and whether the build on screen differs) and says "It goes into the saved file". The saved picture of the card adds "owner's record: zeroed (day)" only when the build and zero distance on the card are the ones recorded | The record is part of the gun's paperwork. A printed card that named a zero day for a setup that was not zeroed would lend that card a check it never had |
| One record per gun, kept on this device only, like the card's settings and the owner file. A record dated after today (a device clock that was wrong) is kept but not shown, and Forget leaves it. A change made in another tab shows here, and a pending "Replace it" question is dropped when the record changed elsewhere | A record that quietly vanished, or a question that replaced a record the owner had just changed in another tab, would undo the owner's own entry |

![The build summary row: information, not a warning](screenshots/owner11-summary.jpg)

**Three reviewers and a consult, twice.** The first pass had an independent
code review (14 findings), a hands-on QA pass (5 findings) and a wording
consult. The worst findings: on shotguns the choke tube was not followed, on
revolvers and lever guns the frame or receiver was not, and the record ignored
where the optic sat along the rail, so each could say "same" for a setup that
was not; a hand-edited record could blank the page; a failed Record looked like
a successful one; and one press replaced the only record. A second code review
and QA pass on the fixed code found two more cases of a false "same", both with
iron sights: on a revolver, an optic mount put on without an optic takes the
rear sight off, and on a rimfire with a receiver (peep) sight, a scope base swap
raises the aperture. It also found false differences (a carbine's handguard
while the optic was still on the receiver's rail, a rimfire's barrel sights
under a scope, an over/under's open or closed pose), a record dated after today
that could be erased, an owner file that did not re-read the record, and
wording that implied a history ("No change on screen since that day"). All were
fixed, and each is pinned by a check. Two new sweeps then changed every part on
every platform against the 3D model, for iron sights as well as optics, and
found one more: the bullpup's front sight moves when the forend is changed, and
the record did not follow the forend. It does now.

**Maker specs for 32 more guns** (200 in all), read on the makers' pages and
checked by a second helper: Palmetto State Armory AK and AR-10 rifles, Benelli
M4, Ethos and 828U, FN 509, Kel-Tec, Canik METE, Hi-Point, Staccato XL,
Weatherby Model 307, Wilson Combat and Nighthawk Custom. The QA pass re-read 26
pages and changed 7 records (Weatherby prints barrel length with its 2 in
muzzle brake included; three prices were not labelled MSRP), and left one out:
the page read for the Staccato P4 describes another pistol. Six Kel-Tec records
could not be re-read, because Kel-Tec's site now refuses page readers; they stay
as first read and `research/round6/README.md` says so.

**Ammo data for the 9 cartridges those guns add.** The Weatherby rifles and
the PSA AK-74 are chambered in cartridges Gunsemble did not know, so they were
greyed out in the chamber prompt: 5.45x39mm, .240 Weatherby Magnum,
.25 Weatherby RPM, 6.5 Weatherby RPM, 6.5-300 Weatherby Magnum,
7mm Backcountry, .270 Weatherby Magnum, .300 Weatherby Magnum and .338
Weatherby RPM. 15 loads from Weatherby's ballistics chart and product pages,
Federal and Norma, and 7 recoil rows from Chuck Hawks' and Backfire's tables.
A second helper re-read all 8 pages and checked 186 figures; none differed.
For the 14 loads whose pages print speeds out to 500 yd, the app's solver
reproduces each of the 70 printed speeds within 1%. No chamber choice is greyed out. The new cartridges are
placed against the suppressor makers' stated ranges by round 8's rule; a
5.45x39mm AK gets the intermediate zero card, as a 7.62x39mm AK does, and the
AK-74's typical thread from round 2's research (M24x1.5 RH, marked typical).
Details: `research/round6/loads4-NOTES.md`.

**Accessibility.** The owner number boxes (the zero card's boxes, the day box,
the case sizes) had an outline of 1.9:1 against the dark panel, below the 3:1
that WCAG 2.1 asks for the edge of a field. It is now 3.6:1. The axe-core scan
of the card and the summary row is clean at 1440×1000 and on a 390×844 touch
screen, where every button in the box is at least 44 px tall.

Known limits. The app says each one where it applies, or it is listed here:

- The record compares builds, not guns. It cannot see what was done to the
  real gun with no change of part: a scope knocked, rings re-torqued, a new lot
  of the same ammunition. The words say so: "Gunsemble cannot see the gun
  itself."
- One record per listed gun, or per platform for builds that start from no
  listing. Two guns of the same model share it: "If you own two, it is for the
  one you recorded last." (Round 12 gives each saved build its own record.)
- The load is one of the loads Gunsemble lists for the cartridge, not the box
  the owner shot. A typed "ammunition you shot" is the first idea below.
- Parts that are not in the build (a bipod, a sling, a cheek riser) are not
  followed.
- The 5.45x39mm load is Norma's, which Norma lists for government buyers; it is
  the only 5.45x39mm load found with a published ballistic coefficient, and the
  app labels it so. The .338 Weatherby RPM and 5.45x39mm have no published
  recoil row, so the app shows none.

Checks: `tools/owner2_unit.js` now runs 580 checks in 16 groups (187 unit,
41 data, 53 save-and-reload, 66 zero card, 11 `card2`, 19 `keep`, 38 `zd`, 19
`zd2`, 4 `zd3`, 32 `seat`, 34 `seat2`, 8 `seat3`, 4 `seat4`, 24 `irons`, 32
`irons2`, 8 date). `zd`, `zd2` and `zd3` drive the record in the page on every
kind of gun: record, the same day again, replace with its question, keep,
remove, a day box left empty or set ahead, a record changed in another tab,
hand-edited records. `seat` to `seat4` change parts on every platform, one at a
time from several starting builds with the optic slid to each end of its rail
and many at random, and fail if the 3D model moves the optic without the record
reporting it. `irons` and `irons2` do the same for iron sights, and check the
setups where a part is left out on purpose. The 18 builds of
`tools/owner2_check.js` read as in round 10, except that the cartridge lists
now include the 9 new cartridges.

## Round 12: a zero record for each saved build (13 December 2026, live version 1797180553-ea43)

Until this round Gunsemble kept one zero record per listed gun, or per
platform for a build that starts from no listing, and the owner file kept its
records the same way. Two Glock 19s in one home, or two AR-15 builds, shared
one record: the second gun's zero replaced the first, and one gun's serial
number could sit beside another gun's zero. The round 11 consult ranked this
first among the next ideas, and the owner file is where it matters most: a
theft report needs the serial number of the right gun. Saved builds are how an
owner already tells their guns apart in Gunsemble, so each saved build now
keeps its own zero record and its own owner file records, on the device only,
as before.

![The zero card on a saved build, offering it the record that unsaved builds share](screenshots/owner12-move.jpg)

| What changed | Why it matters |
| --- | --- |
| A saved build keeps its own zero record and owner file records. Opened from the library or from "My builds" on the account page, saved, or updated, it is the saved build on screen, and the zero card and owner file say whose records they show: "For your saved build “Truck gun”." Parts changed after opening it keep it that saved build, with "The build on screen has changes you have not saved." A saved build updated with another gun keeps each gun's records apart | Records follow the gun the owner named, not the model. Parts tried after opening a saved build are still that gun being planned, so its record stays in view and the zero record lists what is not the same |
| A build that is not one of the owner's saved builds keeps sharing one record per model, as before, and now says so: "This build is not one of your saved builds, so it shares one record with all unsaved Winchester XPR builds. To give each gun its own record, save each gun as a build (Save build, at the top of the screen or under More)." | The owner learns how to keep two guns apart where it matters, in words that name the button. Save build is at the top of the screen on a computer and under More on a phone |
| A build opened from the catalog or a shared link that is the same as one saved build uses that build's record, and says why: "This build is the same as your saved build “Deer rifle”, so it uses that build's record. If it is another gun, save it as a build of its own." Changing a part ends the match | Opening a saved setup again from the catalog is common, and its record should not vanish. But the owner did not pick that saved build, so the words say why its record shows and what to do if it is another gun |
| Two or more saved builds with the same parts (two of the same rifle in a family): the build summary, the zero card and the owner file ask "Which saved build is this?" with a button for each, and show no record until one is picked | Nothing in the parts can tell two identical guns apart, so the app asks instead of guessing. A guess would show one gun's serial number and zero under the other's name |
| When a saved build has no record of its own and unsaved builds of that gun share one, the zero card and the owner file offer it: "All unsaved Winchester XPR builds share this record: 100 yd zero with the Leupold VX-Freedom 3-9×40, shot 13 December 2026, load 150 gr FMJ-BT (range). If it is for this gun, move it to “Elk rifle”. It then stops showing on unsaved builds." Serial numbers are named by their last four characters. Nothing moves until the owner presses "Move the record to this saved build" | An owner who recorded a zero or typed a serial number before saving the build keeps it. The offer names the sight and the day, so an owner with two of the same rifle can tell which gun the shared record was for. A move never replaces a record the saved build already has, and when the browser refuses to save the change nothing is lost and the message says so |
| Deleting a saved build deletes its records, and the library's Delete question says so: "Delete "Elk rifle"? This cannot be undone. Its zero record and owner file records are deleted with it." Records of a saved build that went missing another way (another tab, a full library) are removed 30 days after the app first finds it missing, and only when the app starts | A serial number the owner believes deleted should not stay on the device where no screen shows it. The 30 days protect a build that an older tab dropped from its list and will write back |
| The owner file names the saved build, and its files use that name (owner-file-truck-gun.html, battery-reminders-truck-gun.ics). The suppressor planner says how to add guns: "Save each gun you own as a build (Save build, at the top of the screen or under More) to compare them here." | Two identical guns used to save files with the same name, so the second replaced or renamed the first |

![Two saved builds of the same rifle: the zero card asks which one it is](screenshots/owner12-pick.jpg)

**Two app bugs found on the way, both in the live version before this round.**
The account page's "My builds" list opened the build that was on screen
before, not the one whose "Open in 3D" was pressed, because the configurator's
start-up loaded the last build over it. And a build opened from a shared link
came back each time the configurator opened again, replacing any changes made
since (going to Home and back was enough). Each is fixed with one line in
`src/owner2_hooks.py` and pinned by a check.

**A code review and a hands-on QA pass, then fixes.** The worst findings on
the first version: the app's start-up runs again whenever the configurator
opens, and when it put back another build of the same gun (a shared link, or
the build last used in another tab), the first version took it for a part
change and showed the saved build's serial number and zero for it; two saved
builds of one setup were told apart only when opened from the library dialog;
a tab with an older library could delete a newer build's zero record; owner
file records stayed on the device after their saved build was deleted; and a
build that only passed through a saved build's parts while being changed was
taken for that saved build. All are fixed as the table above describes, and
each is pinned by a check. The QA pass also asked for the "same as your saved
build" wording, the sentence in the Delete question, the file names and the
summary line for changes not saved; all are in.

**Accessibility.** The axe-core scan (WCAG 2.1 A and AA) is clean at
1440×1000 and on a 390×844 touch screen in every new state: the summary rows,
the "Your zero" box, the owner file, the "Which saved build is this?" choice
and the Delete question. The choice is a group named "Your saved builds".
After a pick, focus goes to the line that names the build (or to the zero card
button when the row goes away); after a move, to the record button or the
serial number box, with the result read out. On the touch screen every new
button is at least 44 px tall. The scan also found the one link inside a
sentence that was marked by colour alone, the ATF form in the owner file; it
is underlined now.

Known limits. The app says each one where it applies, or it is listed here:

- Saved builds with the same parts cannot be told apart by their parts, so
  the app asks. A build that is only the same as one saved build (opened from
  the catalog or a link) uses that build's record until a part changes, and
  says so.
- Unsaved builds of one model still share one record, as in round 11, and
  the owner is told how to keep them apart.
- Records are kept with the saved builds of the profile in use. Switching to
  another profile and back forgets which saved build was on screen until it is
  opened again. A profile export imported on the same device keeps its builds'
  ids, so a build and its imported copy show the same records.
- Records of a saved build removed outside the library (in another tab, or
  dropped from a full library of 40) stay for 30 days before they are deleted.
- In the library, the Delete question appears without moving keyboard focus
  to its buttons. That is the app's own dialog, unchanged here.
- The record still compares builds, not guns; round 11's limits stand.

Checks: `tools/owner2_unit.js` now runs 662 checks in 19 groups. Round 12
added `link` (32: which saved build is on screen through saves, opens, part
changes, Reset, copies and deletes, hand-edited storage, records kept per gun,
and the 30-day removal), `link2` (22: moving shared records, refusals and
failures, the owner file's records and its file names) and `link3` (23: two
identical saved builds in the summary, the card and the owner file, focus after
a pick, Home and back, a reload, the account page's "Open in 3D", another tab's
build, a shared link, Update with another gun, and the library's Delete).
Earlier groups were brought up to the new wording (unit 192, `zd` 38, `zd2`
19). The 18 builds of `tools/owner2_check.js` read as in round 11.

## Round 13: the ammunition you zeroed with (13 December 2026, live version 1797196155-7216)

The zero record named a load from Gunsemble's list: the one picked on the
zero card, which the card's figures are worked out for. That is often not
what the owner shot. Hunters most of all zero with ammunition the list does
not have, and a record that names a listed load the owner never fired reads
as if it were their ammunition. The round 11 consult ranked this next after a
record per saved build. Now the owner can type the ammunition as it is printed
on the box, and its lot number, and both are kept with the zero record, on the
device only, like the rest of the record. Nothing here is looked up or worked
out: these are the owner's own words, and the card says its figures stay
worked out for the load picked on the card.

![The "Your zero" box with the ammunition the owner typed](screenshots/owner13-record.jpg)

Why a lot number: an ammunition recall can cover only some lots. Hornady's
recall notice for its 350 Legend 150 gr SP (item 81199, 29 August 2024) lists
16 lots, says other lots are not affected, and says the item and lot numbers
are printed on the box label. An owner who kept the lot can answer a notice
like that without the box. Gunsemble does not check lots against recalls, and
says so next to the box and in the owner file.

Why the line about other ammunition: Shooting Illustrated's article on zeroing
with different ammunition says each load can land somewhere else and advises
shooting each one to see. So under the record, every time: "Shooting other
ammunition now? It can move where your shots land: shoot a group with it at a
target to check your zero before you rely on it." The app makes no guess about
how far.

| What changed | Why it matters |
| --- | --- |
| Under the day of the zero, two optional boxes: "Ammunition you zeroed with (optional)", read with "As printed on the box: maker, product name and bullet weight." (slug weight on a shotgun), and "Lot number (optional)", read with "As printed on the box. An ammunition recall can cover only some lots. Gunsemble does not check your lot against recalls." Under both: "Kept with the record as you typed it. The card's figures stay worked out for the load picked on this card." The Hornady notice is the source shown with them | The words come from the box in the owner's hand, so there is nothing to choose from a list and nothing to get wrong by picking. The note keeps the owner's ammunition and the card's figures apart |
| The line above the button says what will be recorded: "This will record: 100 yd zero, Leupold VX-Freedom 3-9x40, and the load picked on this card, 150 gr FMJ-BT (range)." and, where the card lists more than one load, "If the Load list above has the bullet you shot, pick it first." | The figures are only as close as the load they use, so the owner is asked to pick the nearest listed load before recording |
| The record reads "On record: 100 yd zero, shot 13 December 2026. Load picked on the card: 150 gr FMJ-BT (range)." and then "Ammunition you zeroed with, as you typed it: Hornady American Whitetail 150 gr, lot 3150523." with a Change button, or "Ammunition you zeroed with: not added." with Add it | The app's load and the owner's ammunition are named apart, so neither reads as the other. "Load" became "load picked" everywhere (the card, the build summary, the owner file and its saved file), because "load" alone could mean the ammunition the owner shot |
| Change and Add it open the two boxes for that zero only: "Only for your zero of 13 December 2026. Zeroed again with other ammunition since? Cancel and record a new zero instead." Save writes those words and nothing else; Cancel, or Escape in the boxes, changes nothing and says so. Records from rounds 11 and 12 get their ammunition this way without recording again | A typing mistake is fixed without making a new zero with today's date and the parts on screen. The sentence keeps the boxes from being used for a zero shot with other ammunition |
| Under a record, the form for a new zero is a group named "Zeroed again? Record the new zero here." Its boxes start empty, and "Same ammunition as before" copies in the words of the zero on record. When the old record has words and nothing is typed for the new one, the Replace question adds "The ammunition you typed for the old one is not carried over." | The consult's reason: a hunter who zeroes again after switching brands must not find the old brand on the new zero. Empty boxes can leave a new record incomplete, with one press to fix, but never wrong |
| Record pressed again with the same setup, day and distance and other words typed: nothing new is recorded, and the words move into the boxes that correct the zero on record: "This is already on record: 100 yd zero, shot 13 December 2026. What you typed is in the boxes above: press Save to keep it with this zero, or Cancel." | An owner who types the lot after recording is not told to record again, and their typing is not lost |
| The build summary shows the ammunition the owner typed, not the lot. The owner file shows both, with "Gunsemble does not check your lot against recalls."; the file it saves says "Ammunition the owner zeroed with, as typed: …" and "Gunsemble did not check the lot against recalls." The saved picture of the zero card carries none of it | The lot is what a recall notice asks for, and the owner file is where an owner looks when a notice comes out. The picture's table is worked out for the load picked, so the owner's words stay off it |
| What is typed is kept as typed, up to 120 and 40 characters. Control characters become spaces, characters that change text direction are removed, and the owner's words are shown in their own text-direction box | A name pasted from a web page keeps no hidden characters, and words in a right-to-left script cannot reorder the app's own sentence around them |

![Change opens the boxes for the zero on record only](screenshots/owner13-change.jpg)

**A code review and a hands-on QA pass, then fixes.** Two agents that did not
write the code reviewed it. The worst finding: with Change open in one tab and
the record replaced in another, Save wrote the words onto the new record, which
the owner had not seen. Save now writes only to the record it was opened for;
when that record changed or went away in another tab, the boxes close and the
card says nothing was saved. Also fixed: characters that change text direction
could make the app's own words read in another order; the result of one step
stayed on screen after the next; Escape in the boxes closed the whole card;
"lot" was doubled when the owner typed "Lot 123"; a full stop was doubled after
words that end with one; the lot box was narrower than the other; and words
typed for a zero already on record were dropped. Each is pinned by a check.

**Accessibility.** The axe-core scan (WCAG 2.1 A and AA) is clean at 1440×1000 and on a
390×844 touch screen in every new state: no record yet, a record with the
owner's words, the boxes opened by Change, Record pressed again for the zero
on record, a change made in another tab, the build summary and the owner
file. Each box is named by its label and read with its hint and the note
under it; Change and "Same ammunition as before" are read with the line they
act on. Text is at least 5.4:1 against its background, the edges of the
boxes 3.6:1, and focus shows a 2 px outline. After Change, focus goes into
the first box; after Save, Cancel or Escape it goes back to Change, and the
result is read out in a status line. On the touch screen every new button
and box is at least 44 px tall.

Known limits. The app says each one where it applies, or it is listed here:

- Gunsemble does not check the lot against recall notices, and says so by the
  box and in the owner file.
- The words are not compared with the load picked: they can name another
  bullet weight than the figures use. The note by the boxes says the figures
  are for the load picked.
- The words are kept on this device only, like the rest of the record, and
  never go into share links, build codes, profile exports or sync.
- The saved picture of the card does not carry the words.

Checks: `tools/owner2_unit.js` now runs 714 checks in 22 groups. Round 13
added `ammo` (33: the helpers in the page, then the card from no record to a
record with words, Change, Save, Cancel, Escape, a refused save, Same ammunition
as before and Record pressed again), `ammo3` (13: Replace with and without
words, a refused Record, another tab changing or removing the record, hidden
characters, right-to-left words, removing the words, and the build summary) and
`ammo2` (6: the words in a record shared by unsaved builds, its move to a saved
build, Change on a saved build, its owner file, and a shotgun's slug wording).
Earlier groups were brought up to the "load picked" wording.

## Ideas not built yet

Ideas that came out of the round 10 and round 11 consults and hold up. Each
one uses something only Gunsemble knows about the owner's own guns. The
first five came with round 11's zero record, in the order the consult
would build them (its first, a record per saved build, is round 12, and its
second, the ammunition the owner zeroed with, is round 13). Facts the consult agents gave from memory are not in this
table: every figure will be read from a published source before it goes into
the app.

| Idea | Who it helps and why it belongs in Gunsemble | What it needs first |
| --- | --- | --- |
| A short history of "zeroed" and "checked" entries | Hunters who check before each season, owners who move a scope between rifles, and anyone who pressed the wrong button. Each press would add an entry instead of replacing the last, so the history is also the undo, and each entry carries its setup without the owner writing it down | "Checked" is the owner's word, so no tick and no interval for checking unless a published source gives one. The backup file has to carry it |
| "Not the one you zeroed with" where parts are picked | Anyone planning a purchase. Seeing in the part picker that a new scope or barrel brings a range trip and ammunition with it, before buying, turns a warning after the fact into planning. Only a configurator knows the before and the after | Design in the part picker. The mark must mean only "this part is in your record", never that other parts leave the zero alone |
| A reminder on a day the owner picks | Hunters and owners who shoot a few times a year. The calendar file maker is already there for batteries; the reminder can name the gun, the parts in the record and the zero distance. The owner picks the day and the app proposes none | Nothing to research. The reminder has to say it is not a statement about the zero |
| Optics that come off for a battery change | Pistol red dot owners above all. The app knows the optic, lists its battery and makes the reminder, and now knows a zero is on record. Where the battery can be reached only by taking the optic off, it can say that the record cannot see that | Each optic maker's manual, model by model. Shown only where the manual was read, with no steps for refitting |
| A second setup with the shift the owner measured | Suppressor owners, and hunters who practise with cheaper ammunition. The record could hold a second state of the same gun with where its group landed, in the owner's own figures, so the app says "your second recorded setup" instead of "not the setup you zeroed with" | Very careful words (round 12's record per saved build was the step it needed first). The app stores the owner's figure and works nothing out, and never turns it into clicks |
| A printable sight-in target at true size | Owners who sight in at 25 or 50 yd for a 100 or 200 yd zero. The card already says where the group belongs at the short distance for this build. A target with the aiming mark and that spot printed on it, a 1 in grid and a ruler to check the print scale, turns the sentence into something to tape to the backer | Nothing to research. The print scale has to be checked on paper sizes used in the US and abroad |
| A file to back up and restore what is kept on the device | Every owner who typed serial numbers, a case size or zero settings. Keeping them only on the device is the privacy promise, and it is also the one place they can be lost: clearing the browser's data removes them. A file the owner saves and loads back keeps the promise and removes the loss | A check of which browsers clear site storage on their own, read from the browser makers' pages |
| Side by side: what a change does | Anyone choosing between two barrels, two loads or two saved builds. Weight, length, speed, energy, recoil and drop are already worked out for each build. Putting two next to each other answers "what do I gain and what do I pay" in one look | Nothing to research. Screen space on a phone is the hard part |
| My case or safe against every saved gun | Homes with more than one long gun. The case-fit check works on the gun on screen. One table of which saved guns fit the owner's own case or safe interior answers the storage question for the whole household | A build's size comes from its 3D bounds, which exist only while the build is open, so sizes have to be kept when a build is saved |
| What the maker's manual says for this model | Used-gun buyers, who rarely get the manual: whether the maker allows dry firing, whether takedown needs the trigger pressed, whether the gun fires with the magazine out, whether +P is allowed | Reading each maker's manual, model by model. It pairs with the maker-spec research, which reads the same documents |
| Speed by barrel length for .22 LR, .22 WMR, .357 Magnum and .44 Magnum | Owners of rimfire pistols and of revolver-cartridge carbines. These cartridges are shot from 2 in and from 20 in barrels, and the app shows one published speed for both, so this is where its speed figure is furthest off | A published barrel-length test for each cartridge |
| Ejection side in the controls check, and bullpups | Left-handed shooters. On a bullpup the ejection port sits beside the face, so which side it ejects to, and whether the maker lets it be switched, is the first question. The controls check does not show the ejection side yet (the pages read did not state it), and no bullpup family is in it | Each maker's manual for the bullpups listed |
| Click value filled in from the optic | Anyone using the sighting-in card. The owner now picks the click value by hand. The maker publishes it for each optic, and Gunsemble knows which optic is on the build | The maker's page for each of the listed optics |
| More unsafe ammunition pairs in the mix-up check | Homes with several cartridges. The consult named pairs that SAAMI's list of unsafe combinations may hold and the app does not | Each pair read in SAAMI's own document before it is added |
| How many shots made the group | Anyone typing a group size. A group of three shots usually measures smaller than the rifle's real spread, so the card could ask the count and say what a small sample leaves out | A published source for how group size grows with the number of shots |
| Ammunition recall notices | Every owner. Makers post recalls of ammunition lots as they do for guns, and the app already checks gun notices by model | A list of the makers' recall pages and a monthly re-read, as for the gun notices |
| Better sources for three military loads | Everyone who follows the source links. The M193, M855 and M80 figures cite Wikipedia | A primary source for each, such as the maker's or the service's own data sheet |

Advised against in the round 11 consult, and not planned: a zero status,
score or colour (the app cannot know whether a zero is good, and no source
gives one); a predicted shift when a part or load changes (owners would aim
off instead of shooting a group); turret settings or click counts kept in
the record (one step from saying which way to turn); the record in share
links, build codes or any sync (it would break the device-only rule, and a
shared "zero on record" reads as a zero someone else proved); rules by time
or round count (no published figure fits every gun); and, for now, target
photos kept with the record (heavy for browser storage, and they carry
location data).

Older ideas, still waiting:

| Idea | Why it waits |
| --- | --- |
| Maker specs for the other 332 listed guns | Batches 14 to 17 (93 guns, to Stoeger) have not been read yet. In batches 11 to 13, seven guns were not reached (four Bergara rifles, two Daniel Defense rifles and the Wilson Combat CQB) and most Canik models wait for page budget; Benelli's and Charter Arms' pages failed, and Tikka's and now Kel-Tec's sites refuse page readers. Smith & Wesson (40 guns), CZ, Walther, Heckler & Koch, Beretta, Colt and Remington need another source, such as the maker's printed catalog or manuals, because their product pages show no specs to the page reader. This is next |
| Speed per inch of barrel for the round 2 and round 8 cartridges | No published barrel-length test has been found for them, so the app shows the published speed without moving it for the build's barrel |
| Loads for .38 Super, 7.62x54R and .45-90, a ballistic coefficient for the cartridges that have none (.30 Carbine, .17 HMR, 5.7x28mm, .348 Win, .500 S&W Magnum and others), recoil rows for 14 cartridges (.338 Weatherby RPM and 5.45x39mm among them), and a 5.45x39mm load sold to everyone with a published ballistic coefficient (the one in the app is Norma's load for government buyers) | No maker page or published table with the figure has been found yet |
| More holster makers' fit charts and more hard cases | Each maker publishes its own chart and case sizes; Safariland's chart and 8 cases (Pelican 1750, Vault V100 to V800) are in so far |
| The three suppressors with no maker data | Harvester 300, Harvester Big Bore and Mask HD: no maker page with a caliber rating or size has been read yet (the Harvesters are not in SilencerCo's 2024 catalog) |
| A measured rail height for each rifle | The sight height now follows the build, but the heights are the 3D model's. A maker's drawing for common receivers and bases would replace them |
| Truing the card from the owner's own drop at distance | The consult's view, which matches the arithmetic: under about 400 yd a measured drop cannot improve on the estimate, because the error in measuring it is as large as the correction. It would need a distance floor and an error band to be honest |
| Trip check (state rules along a route) | The most legally sensitive idea; NFA transport rules were being rewritten in 2026. The consult advised dropping it |
| Hunting check | 51 sets of rules by species, zone and season, changing every year. The consult advised dropping it |

## Code and tests

- `src/owner_data.js`: sourced data (33 cartridges with loads, SAAMI rules,
  25 maker notices, sources). `src/owner_bal.js`: the ballistics solver.
  `src/owner_tools.js`: the panels. `src/owner_hooks.py`: the two places they
  plug into the app (the build summary and the app root).
- Tested in Chromium at 1440×1000: all 14 platforms and 21 listed guns, each
  with the ammo panel, zero card and owner file opened, with no page errors
  (`tools/owner_check.js`). Household warnings checked with four saved builds;
  the phone layout (390×844) checked on two builds.

Round 2:

- `tools/gen_owner2.py` turns the research files in `research/round2/` into
  `src/owner2_data.js` (spec records, suppressor ratings and mounts, thread
  guides, holster and case facts, control families). `src/owner2_tools.js`
  holds the sections and the planner; `src/owner2_hooks.py` plugs them in.
- `tools/owner2_unit.js`: 87 checks in round 2, 117 in round 4, 124 in round 5, 130 in round 6, 137 in round 7, 181 in round 8, 235 in round 9, 327 in round 10 in seven groups (unit, data, reload, card, card2, keep and date), 580 in round 11 in 16 groups (round 11 added `zd`, `zd2`, `zd3`, `seat`, `seat2`, `seat3`, `seat4`, `irons` and `irons2`), 662 in round 12 in 19 groups (round 12 added `link`, `link2` and `link3`), and 714 since round 13 in 22 groups (round 13 added `ammo`, `ammo2` and `ammo3`). Each group runs in under 3 minutes and all 22, one after another, in about half an hour, so run the groups you need (`O2_ONLY=unit,data` runs only those two groups, in about 15 seconds; `O2_ONLY=card` runs the zero card checks in a little over 2 minutes; `O2_ONLY=reload,date` takes about 3 minutes). 60 unit checks on the helpers (thread
  pitch parsing, suppressor rating, mount matching, magazine tags, sizes), 11
  data checks (every spec record loads complete and sourced, every rating key
  is a known cartridge, every suppressor and muzzle device id exists as a part,
  every control family's guns exist, every source is https) and 16
  save-and-reload checks (left-handed setting, holster setup, cartridge pick,
  planner opens and closes). It serves the build under a stand-in https
  address inside the test browser, because headless Chromium sometimes starts
  file:// pages with empty storage after a reload.
- Round 8: `carts3()` in `tools/gen_owner2.py` also reads
  `research/round5/loads3.json` (22 cartridges with their names, loads and
  recoil rows, and recoil rows and loads for older cartridges). It stops on a
  load or recoil row whose source is not listed, on a cartridge key or name
  that already exists, and on a repeated load id.
- Round 9: `src/owner_tools.js` gained the point-blank zero
  (`gsxPointBlank`), the sighting-in arithmetic (`gsxSightIn`, `gsxClickIn`),
  recoil for scale (`gsxRecoilScale`) and the two cards on the zero card.
  `tools/build.py` exposes them to the checks in the debug copy.
- Round 10: `src/owner_tools.js` gained what the card keeps (`gsxZeroSig`,
  `gsxZeroKeep`, `gsxZeroInit`, `gsxZeroSetup`, storage key
  `gunsemble:zero-setup`), the number box (`GsxNum`), the sight height read
  from the placed optic (`gsxSightH`, `gsxOpticSeat`, `gsxGlassMid`) and the
  load pick per gun (`gsxLoadPick`). `src/owner2_hooks.py` section 5 registers
  the added optics with each long-gun platform (`gsxOpticIndexes`,
  `gsxIndexIsFor`).
- Round 11: `src/owner_tools.js` gained the zero record (`GsxZd` and the
  `gsxZd*` helpers). `GSX_ZD_SEAT` lists, per platform, the parts that
  carry the optic, the iron sights, the barrel and sight base, and a
  forward sight. The record is kept as `zd` in the gun's entry under
  `gunsemble:zero-setup`. `GSX_T` exposes the helpers to the checks, and
  `tools/build.py`'s debug line now ends `t:GSX_T}`. The record reads the
  placed optic's travel along its rail and the bundle's receiver span from
  the 3D model, so run `O2_ONLY=seat,seat2,seat3,seat4,irons,irons2` after
  any change to the models. In `tools/gen_owner2.py`, `carts3()` reads
  `research/round5/loads3.json` and `research/round6/loads4.json` through
  `carts_batch()`, and the round 6 spec research comes from
  `research/round6/specs6*.json`.
- Round 12: `src/owner_tools.js` gained which saved build is on screen
  (`gsxLinkStep`, `gsxLinkWrap`, `gsxLinkBoot`, `gsxSavedOnScreen`, the
  chooser `GsxLinkPick`; each tab's memory is in sessionStorage
  `gunsemble:saved-on-screen`), zero records kept by saved build and gun
  (`gsxZdb*`; localStorage `gunsemble:zero-records`, shaped
  `{savedId: {gun: record}}`), owner file records kept by saved build and gun
  (key `b:<savedId>@<gun>` in `gunsemble:owner-records`; unsaved builds keep
  `f:<gun>`), the moves (`gsxZdMove`, `gsxOwnMove`) and the removal of a
  saved build's records (`gsxRecGone` on Delete; `gsxRecSweep` at start-up
  with 30-day marks in `gunsemble:records-missing`). `src/owner2_hooks.py`
  section 6 adds the Delete question's sentence (`gsxDelNote`) and the two app
  fixes (the account page's "Open in 3D", and `gsxShareFirst` for shared
  links). `tools/build.py` now applies 86 edits.
- Round 13: `src/owner_tools.js` gained the ammunition the owner zeroed
  with and its lot number: `am` and `lot` in the zero record, cleaned by
  `gsxZdTyped` (control characters become spaces, characters that change text
  direction are removed, 120 and 40 characters), shown through `gsxZdAmParts`,
  `gsxZdAmTxt`, `gsxZdAmNodes` and `gsxZdAmHtml` (each part in a `bdi`
  element), and corrected by `gsxZdTypedPut`, which writes only to the record
  the boxes were opened for (compared by `gsxZdSig`). `gsxUseDialog` sends
  Escape inside a `[data-gsx-esc]` element to that element as a `gsx-esc`
  event instead of closing the dialog. One source record (the Hornady recall
  notice). No research files, no change to `tools/build.py` or the hooks.
- `tools/owner2_check.js`: 18 builds with the new sections read and
  photographed, and the planner with seven saved builds; no page errors.
- `tools/owner2_a11y.js`: axe-core WCAG 2.1 AA scan and keyboard checks.
- Round 1 regression: the 36 builds of `tools/owner_check.js` run on the old
  and new versions. 168 of 180 panel texts are identical; the 12 changes are
  intended (the cartridge menu lists the 31 new cartridges, and a shotgun slug
  speed now says it is the maker's figure instead of claiming a barrel
  estimate).
