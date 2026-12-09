# Round-3 research data (checked 9 December 2026)

More sourced records for `tools/gen_owner2.py`, which writes `src/owner2_data.js`
together with `research/round2/`. Every value carries the page it was read from.

| File | What it holds |
| --- | --- |
| `cases.json` | Inside sizes of four long cases and three small cases (Vault by Peli), and TSA's line on asking the airline |
| `muzzle3.json` | One more suppressor (Mustang22) and the usual thread pitches for .40 S&W |
| `specs3-input.json` | 180 catalog guns that had only a maker and model (batches 1 to 6: Smith & Wesson, SIG Sauer, Ruger, Taurus, Springfield Armory, Remington, Glock, Mossberg, Henry, Savage Arms) |
| `specs3.json` | The spec research as the helpers wrote it: 61 records with caliber, action, capacity, barrel, weight, summary and source; 27 guns skipped with the reason |
| `specs3-qa.json` | The QA pass on `specs3.json`: pages re-read, other chamberings from the maker's own pages, and actions a page did not print |
| `listed-tags3.json` | The catalog's own tags for those 61 guns (kept; only added to) |

## How the QA pass changes a record

- `set` replaces fields and `drop` removes them, for example the 1911 Ronin, which now comes
  from the .45 ACP Ronin page because the helper's page address named the Ronin Operator.
- `also` adds a chambering that another maker page shows (the 1911 Ronin in 9mm and 10mm, the
  P220 Legion in 10mm Auto). The app then asks the owner to pick the cartridge marked on the
  barrel instead of assuming one, and lists those pages under the gun's sources.
- `offeredSource` is the page that lists all the calibers when it is not the record's own page.
- `figures` says which version the barrel, weight and capacity describe.
- Where a page does not print the firing mechanism, the action is only "Semi-automatic".

Not done yet: Smith & Wesson's product pages show no specs to the page reader, so none of its 40 guns
has a record yet, and 92 guns in batches 1 to 6 were not reached before the page-read allowance ran out.

Rebuild: `python3 tools/gen_owner2.py && python3 tools/build.py`.
