# Round-2 research data (checked 9 December 2026)

Sourced records that `tools/gen_owner2.py` turns into `src/owner2_data.js`.
Every value carries its source page; nothing here was estimated. Records the
QA pass could not confirm were left out or marked for the owner to confirm.

| File | What it holds |
| --- | --- |
| `specs-input.json` | The 50 catalog guns that had only a maker and model (input to the spec research) |
| `specs.json` | Maker's caliber, action, capacity, barrel, weight and summary for each, with sources |
| `listed-tags.json` | The catalog's own tags for those guns (kept; only added to) |
| `loads2.json`, `loads2-NOTES.md` | Published loads for 31 more cartridges |
| `muzzle.json` | 13 suppressors (makers' caliber ratings, mounts, sizes), barrels, muzzle devices and two thread guides |
| `carry.json` | Holster makers' fit statements, a hard case's inside size and TSA's rules |
| `controls-hand.json`, `controls-long.json`, `controls-c.json` | Which side each control is on, per gun family, from makers' manuals or published reviews |

Rebuild: `python3 tools/gen_owner2.py && python3 tools/build.py`.
