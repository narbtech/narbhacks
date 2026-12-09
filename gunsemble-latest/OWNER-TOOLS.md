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
  table, and saves as a phone-sized picture.
- **How:** speed is the estimate for this barrel (or the owner's chronograph
  reading). Sight height comes from the build: rail height in Gunsemble's 3D
  models plus the optic's centre, or the iron sights. A point-mass solver uses
  the standard G1 and G7 drag tables and each bullet's published ballistic
  coefficient.
- **Why:** a ballistic calculator needs the sight height and the speed at your
  barrel, and new owners rarely know either. Gunsemble knows both and redraws
  the card when a part changes.
- **Limits:** an estimate that says to confirm on paper. Numbers only, no
  sight-adjusting steps. No card for a bead-sighted shotgun, since a bead
  can't be adjusted. Barrel-mounted iron sights on bolt, lever and rimfire
  rifles use a typical 0.9 in height, labelled as typical.
- **Sources:** [py-ballisticcalc drag tables](https://github.com/o-murphy/py-ballisticcalc/blob/master/py_ballisticcalc/drag_tables.py),
  [Hornady ballistic coefficients](https://www.hornady.com/bc), the 3D models
  in [apps/web/src/gunsemble/geometry](../apps/web/src/gunsemble/geometry).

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
  on file" is never "safe".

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
  A collapsible block gives TSA's rules for flying with a gun.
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
  [TSA: transporting firearms](https://tsa.gov/travel/transporting-firearms-and-ammunition)
  (checked 9 December 2026).

## 7. Case fit and travel (long guns)

![Case fit for an AR with a suppressor](screenshots/owner2-case.jpg)

- **What it does:** gives the build's length, height and thickness and how
  much room is left inside a Pelican 1750 (50.38 × 13.33 × 5.33 in inside,
  from Pelican's sell sheet). Length is the maker's figure when the build is
  the factory gun, otherwise it is measured on the 3D model with everything on
  the build, suppressor included. Same TSA block as above.
- **Why:** cases are sold by inside size, and the two numbers owners guess
  wrong are the length with a muzzle device or suppressor and the height with
  an optic. Both are live values of the build.
- **Limits:** the 3D model is close to the real gun, not exact, and the text
  says to measure before buying. One case so far.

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
- **Data:** 13 suppressors from their makers' pages or catalogs (SilencerCo,
  SureFire, HUXWRX, Dead Air, Thunder Beast, Rugged). Sizes that depend on the
  setup are shown as ranges; SilencerCo's catalog gives two different sizes
  for the Osprey 45, so none is shown. Four suppressors in the catalog have no
  maker data yet and are named as such.

## 9. One suppressor for several guns

![Planner across saved builds](screenshots/owner2-planner.jpg)

- **What it does:** opens from the muzzle section. Ranks the 13 suppressors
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

## Ideas not built yet

| Idea | Why it waits |
| --- | --- |
| More holster makers' fit charts and more hard cases | Each maker publishes its own chart; only Safariland's and one Pelican case are in so far |
| The four suppressors with no maker data | Their makers' pages had no caliber rating or size that could be read |
| Trip check (state rules along a route) | The most legally sensitive idea; NFA transport rules were being rewritten in 2026 |
| Hunting check | 51 sets of rules by species, zone and season, changing every year |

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
- `tools/owner2_unit.js`: 87 checks. 60 unit checks on the helpers (thread
  pitch parsing, suppressor rating, mount matching, magazine tags, sizes), 11
  data checks (every spec record loads complete and sourced, every rating key
  is a known cartridge, every suppressor and muzzle device id exists as a part,
  every control family's guns exist, every source is https) and 16
  save-and-reload checks (left-handed setting, holster setup, cartridge pick,
  planner opens and closes). It serves the build under a stand-in https
  address inside the test browser, because headless Chromium sometimes starts
  file:// pages with empty storage after a reload.
- `tools/owner2_check.js`: 18 builds with the new sections read and
  photographed, and the planner with seven saved builds; no page errors.
- `tools/owner2_a11y.js`: axe-core WCAG 2.1 AA scan and keyboard checks.
- Round 1 regression: the 36 builds of `tools/owner_check.js` run on the old
  and new versions. 168 of 180 panel texts are identical; the 12 changes are
  intended (the cartridge menu lists the 31 new cartridges, and a shotgun slug
  speed now says it is the maker's figure instead of claiming a barrel
  estimate).
