/**
 * Production loading of the seeded catalog.
 *
 * In development and in tests every seeded record is validated with its zod
 * contract when the catalog loads. In a production build that work is
 * skipped: it costs 80 to 100 ms on a laptop and several times that on a
 * phone, and `catalog.data.test.ts` has already validated every record.
 * What parsing also did to a valid record (fill the documented defaults,
 * derive the platform from the type) is done here instead, and
 * `fast.test.ts` checks that both routes give identical records.
 */
import {
  type FirearmTypeId,
  type PlatformId,
  platformOfType,
} from "../contracts";

type Row = Record<string, unknown>;

const FIREARM_DEFAULTS = (): Row => ({
  status: "researched",
  caliber: "",
  action: "",
  summary: "",
  loadout: {},
  finishes: {},
  interfaces: {},
  regulatory: [],
  specs: [],
  sources: [],
  listings: [],
  origin: "catalog",
});

const ITEM_DEFAULTS = (): Row => ({
  requires: [],
  fitments: [],
  specs: [],
  regulatory: [],
  listings: [],
});

const RESEARCH_DEFAULTS = (): Row => ({
  requires: [],
  fitments: [],
  specs: [],
  regulatory: [],
  listings: [],
});

const withDefaults = (make: () => Row) => (raw: unknown) => {
  const row = raw as Row;
  const out = make();
  for (const k in row) if (row[k] !== undefined) out[k] = row[k];
  return out;
};

const firearmBase = withDefaults(FIREARM_DEFAULTS);

/** The record a successful `Firearm` parse returns. */
export const fastFirearm = (raw: unknown) => {
  const f = firearmBase(raw);
  f.platform = (f.platform ??
    platformOfType(f.type as FirearmTypeId)) as PlatformId;
  return f;
};
export const fastItem = withDefaults(ITEM_DEFAULTS);
export const fastResearch = withDefaults(RESEARCH_DEFAULTS);
/** Retailers, ship rules and maker prices have no defaults to fill. */
export const fastPlain = (raw: unknown) => raw as Row;
