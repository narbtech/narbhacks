import { describe, expect, it } from "vitest";
import { CatalogItem, Firearm, ProductResearch } from "../contracts";
import { FIREARMS_CZ_BERETTA_FN } from "./data/firearms-cz-beretta-fn";
import { FIREARMS_GLOCK_SW } from "./data/firearms-glock-sw";
import { FIREARMS_HANDGUNS } from "./data/firearms-handguns";
import { FIREARMS_RIFLE_MAKERS } from "./data/firearms-rifle-makers";
import { FIREARMS_RIFLES } from "./data/firearms-rifles";
import { FIREARMS_RIFLES_SEMI } from "./data/firearms-rifles-semi";
import { FIREARMS_SHOTGUN_AK_MAKERS } from "./data/firearms-shotgun-ak-makers";
import { FIREARMS_SHOTGUNS } from "./data/firearms-shotguns";
import { FIREARMS_SIG_HK_WALTHER } from "./data/firearms-sig-hk-walther";
import { FIREARMS_US_MAKERS } from "./data/firearms-us-makers";
import { CATALOG_ITEMS } from "./data/items";
import { fastFirearm, fastItem, fastResearch } from "./fast";
import { normalizeRecord } from "./normalize";
import { RESEARCH_FURNITURE } from "./research/furniture";
import { RESEARCH_LIGHTS } from "./research/lights-lasers";
import { RESEARCH_OPTICS } from "./research/optics";
import { RESEARCH_PARTS } from "./research/parts";
import { RESEARCH_PARTS_AR } from "./research/parts-ar";
import { RESEARCH_PARTS_LONGGUN } from "./research/parts-longgun";
import { RESEARCH_PARTS_OTHER } from "./research/parts-other";
import { RESEARCH_PARTS_PISTOL } from "./research/parts-pistol";
import { RESEARCH_PLATFORMS } from "./research/platforms";

/** The production loader skips zod, so it must return exactly what zod returns. */
function same(
  name: string,
  rows: unknown[],
  schema: { safeParse(v: unknown): { success: boolean; data?: unknown } },
  fast: (v: unknown) => unknown
) {
  it(name, () => {
    expect(rows.length).toBeGreaterThan(0);
    for (const raw of rows) {
      const row = normalizeRecord(raw);
      const parsed = schema.safeParse(row);
      // records zod rejects are dropped in development; the data test owns that
      if (parsed.success) expect(fast(row)).toEqual(parsed.data);
    }
  });
}

describe("production catalog loading matches validated loading", () => {
  same(
    "firearms",
    [
      ...FIREARMS_HANDGUNS,
      ...FIREARMS_RIFLES_SEMI,
      ...FIREARMS_RIFLES,
      ...FIREARMS_SHOTGUNS,
      ...FIREARMS_GLOCK_SW,
      ...FIREARMS_SIG_HK_WALTHER,
      ...FIREARMS_CZ_BERETTA_FN,
      ...FIREARMS_US_MAKERS,
      ...FIREARMS_RIFLE_MAKERS,
      ...FIREARMS_SHOTGUN_AK_MAKERS,
    ],
    Firearm,
    fastFirearm
  );
  same("items", CATALOG_ITEMS, CatalogItem, fastItem);
  same(
    "research",
    [
      ...RESEARCH_OPTICS,
      ...RESEARCH_LIGHTS,
      ...RESEARCH_FURNITURE,
      ...RESEARCH_PARTS,
      ...RESEARCH_PLATFORMS,
      ...RESEARCH_PARTS_PISTOL,
      ...RESEARCH_PARTS_AR,
      ...RESEARCH_PARTS_LONGGUN,
      ...RESEARCH_PARTS_OTHER,
    ],
    ProductResearch,
    fastResearch
  );
});
