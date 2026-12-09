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

## Ideas not built yet

| Idea | Why it waits |
| --- | --- |
| Holster and case fit | Needs fit charts from many holster makers |
| One-can planner (which guns one suppressor can serve) | Needs suppressor spec sheets; must never suggest threading a barrel |
| Left-handed controls check | Needs each maker's manual per model |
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
