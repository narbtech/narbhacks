# Dominic's add-ons

These features started in Dominic's copy of the app (the `gunsemble-latest/`
folder) and were rebuilt here in the source, so you both change one codebase.
Each one was checked against his version build by build before it landed: the
results are in the description of pull request #3.

## What each one is and where it lives

All paths are under `apps/web/src/gunsemble/`.

| Add-on | What it does | Code |
| --- | --- | --- |
| Factory build | The firearm as it ships: accessories off, the maker's own parts where the catalog has them, and the closest catalog part marked "Factory (stand-in)" where it does not | `catalog/factory.ts`, `state/stock.ts` |
| Weight and balance | Each part's weight (the maker's figure, or an estimate that says so), the build weight starting from the maker's listed weight, loaded weight and balance point | `catalog/weights.ts`, `scene/balance.ts`, `ui/extras/WeightSection.tsx` |
| State laws | Checks the build against each state's magazine, assault-weapon, NFA, roster and Glock-pattern rules, plus federal rules. It flags rules and never says a build is legal | `catalog/laws.ts`, `catalog/research/state-laws.ts`, `ui/extras/LawSection.tsx`, `ui/extras/StatesDialog.tsx` |
| Top-50 optics and plates | The 50 best-selling optics in every optic slot (the ones the catalog did not have get ids starting `gx-`), the plates and mounts that fit their footprint, and the optics guide | `catalog/topOptics.ts`, `catalog/research/top-optics.ts`, `catalog/research/optic-mounts.ts`, `ui/extras/MountingSection.tsx`, `ui/extras/OpticsGuide.tsx` |
| Co-witness view | What one eye sees through the optic with the iron sights, drawn to scale | `ui/cowitness/`, `catalog/research/iron-sights.ts` |
| Studio look | Backdrop, lighting, staged explode with a play button, the dimmed lower half, X-ray and the pop-up callouts | `scene/studio.ts`, `scene/look.ts`, `scene/staging.ts`, `ui/configurator/ExplodePlay.tsx`, `ui/configurator/callouts.ts` |
| Realistic parts | Part shapes traced from photos and drawings of the real guns, wood, engraving and knurling | `geometry/real/`, `geometry/kit.ts`, `materials.ts`, `scene/textures.ts` |
| Owner tools | Ammo check and ammo mix-up warnings across saved builds, speed, energy and recoil for the barrel length, the zero and holdover card, the owner file, and the makers' safety notices | `catalog/owner.ts`, `catalog/ballistics.ts`, `catalog/zero.ts`, `catalog/ownerFile.ts`, `catalog/research/owner-data.ts`, `ui/owner/` |

## How they plug in

- **Build summary.** `ui/extras/BuildExtras.tsx` lists the extra sections in
  order: maker safety notices, weight and balance, ammo and performance, state
  laws, optic and mounting. It loads after the price list.
- **Pop-up panels** (co-witness view, optics guide, all-states table, zero
  card, owner file) are opened through one small store, `useExtras` in
  `state/extras.ts`, and drawn by `ui/extras/ExtrasRoot.tsx`. Each panel's
  code loads only when it is opened.
- **Optics** join each platform's optic slot when the platform loads
  (`addTopOptics` in `platforms/index.ts`).
- **Realistic parts.** The builders in `geometry/<platform>.ts` ask
  `geometry/real/` first (`realOr`, `realAfter`). If a realistic model fails or
  does not cover an option, the plain model is used and a warning is logged.
- **The viewer only redraws for the store keys it lists** (`IdleSleep` in
  `scene/Viewer.tsx`). A new store key that changes the picture has to be
  added there, or the scene will not update.

## Rules these features keep

- Every fact comes from a source that is cited next to it. Estimates are
  labelled as estimates, and the 3D models are illustrative.
- Nothing says a build is legal. The law check flags rules, and the dealer
  makes the final call.
- No modification or gunsmithing instructions.
- The ammo tools never call a round safe in a gun beyond what SAAMI or the
  maker's own lists say.
- Owner records (serial number, where and when it was bought, notes) stay in
  that browser only, under `gunsemble:owner-records`. They are never added to
  share links, saved-build codes or exports, and they bypass the swappable
  storage on purpose.

## Dates to recheck

- Makers' safety notices: read on 8 December 2026 (`NOTICES_CHECKED_ISO`
  and `NOTICES_CHECKED` in `catalog/research/owner-data.ts`). Recheck them
  monthly: once the read is over a month old, the app stops showing "no
  notices on file" as a green check and says how old the read is.
- State laws: checked 30 November 2026 (`catalog/research/state-laws.ts`).
- Top-50 optic prices are dated next to each price.

## Small differences from Dominic's version

- Turning X-ray on or off redraws the shadows (his version kept the old
  shadows until something else changed).
- The ammo mix-up warnings list their SAAMI sources under the section.
- The "Manual, warranty and service" card in the owner file stays hidden, as
  it does in his version, because firearm records do not carry the maker's
  page yet. It shows up once they do.

## Checking a change

Inside `apps/web`:

    pnpm test                     unit tests
    npx tsc --noEmit -p .         type check
    pnpm test:e2e                 browser tests

and `npx biome check apps/web` from the repository root.

`catalog/extras.test.ts`, `ui/cowitness/cowitness.test.ts` and
`catalog/owner.test.ts` hold figures taken from Dominic's version. If a change
moves one of them on purpose, update the figure and say why in the commit.
