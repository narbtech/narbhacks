// biome-ignore-all lint/style/noNonNullAssertion: a test that asserts a search hit exists should fail loudly when it does not
import { afterEach, describe, expect, it } from "vitest";
import { Firearm } from "../contracts";
import { firearms } from "./index";
import {
  CARTRIDGE_ALIASES,
  familiesOfMaker,
  familyOf,
  MAKER_ALIASES,
  popularSearches,
  SEARCH_ALIASES,
  searchCatalog,
  searchParts,
  searchTokens,
  suggest,
  variantsOf,
} from "./search";

const top = (q: string, n = 1) => searchCatalog(q).slice(0, n);
const firearmHits = (q: string, n = 10) =>
  searchCatalog(q, { kinds: ["firearm"], limit: n }).map((h) => h.firearm!);
const same = (...qs: string[]) => {
  const first = searchTokens(qs[0]!);
  for (const q of qs) expect(searchTokens(q)).toEqual(first);
};

/* ---- synthetic records, added at run time to prove the index follows ---- */
const synthetic: Firearm[] = [];
function register(over: Record<string, unknown>): Firearm {
  const f = Firearm.parse({
    brand: "Zorbex",
    type: "handgun.striker",
    caliber: "9mm Luger",
    action: "Striker-fired semi-automatic",
    summary: "A made-up test pistol.",
    sources: [
      {
        url: "https://example.com/z",
        publisher: "Example",
        kind: "manufacturer",
        title: "Z",
        retrievedAt: "2026-11-22",
      },
    ],
    lastVerified: "2026-11-22",
    ...over,
  });
  firearms.push(f);
  synthetic.push(f);
  return f;
}
const listedRec = (over: Record<string, unknown>) =>
  register({
    status: "listed",
    caliber: "",
    action: "",
    summary: "",
    sources: [],
    ...over,
  });
afterEach(() => {
  for (const f of synthetic) {
    const at = firearms.indexOf(f);
    if (at >= 0) firearms.splice(at, 1);
  }
  synthetic.length = 0;
});

describe("normalisation", () => {
  it("treats p 320, p320 and P-320 alike", () => {
    same("p 320", "p320", "P-320", "  P--320 ");
  });
  it("treats m&p9, mp9 and 'm and p 9' alike", () => {
    same("m&p9", "mp9", "m and p 9", "M & P 9", "M&P-9");
  });
  it("treats ar 15, ar-15 and ar15 alike", () => {
    same("ar 15", "ar-15", "ar15", "AR-15");
  });
  it("folds 10/22 to 1022 and finds the Ruger", () => {
    same("10/22", "1022");
    const h = top("10/22", 3);
    expect(h.some((x) => x.title.includes("10/22"))).toBe(true);
    expect(searchCatalog("1022")[0]?.title).toMatch(/10\/22/);
  });
  it("treats gen 5 and gen5 alike", () => {
    same("gen 5", "gen5", "Gen-5");
  });
  it("reads inch marks as one unit", () => {
    same('16"', "16 inch", "16in", "16 in", "16 inches");
  });
  it("reads gauge as one unit", () => {
    same("12ga", "12 gauge", "12 GA", "12-gauge");
  });
  it("folds ampersands and the word and", () => {
    same("smith & wesson", "smith and wesson", "Smith&Wesson");
    expect(searchCatalog("smith & wesson")[0]?.id).toBe(
      searchCatalog("smith and wesson")[0]?.id
    );
  });
  it("keeps cartridge sizes whole", () => {
    expect(searchTokens("5.56x45mm")).toEqual(["5.56x45"]);
    expect(searchTokens("9 mm")).toEqual(["9mm"]);
    expect(searchTokens(".223")).toEqual(["223"]);
  });
});

describe("aliases", () => {
  it("g19 means glock 19", () => {
    const h = top("g19")[0]!;
    expect(h.kind).toBe("family");
    expect(h.title).toBe("Glock 19");
  });
  it("hk vp9 finds the HK VP9 line", () => {
    const h = top("hk vp9")[0]!;
    expect(h.kind).toBe("family");
    expect(h.title).toBe("HK VP9");
    expect(h.firearm?.brand).toBe("Heckler & Koch");
  });
  it("sig 320 and sig p320 find the same line", () => {
    expect(top("sig 320")[0]?.title).toBe("SIG P320");
    expect(top("sig p320")[0]?.title).toBe("SIG P320");
  });
  it("s&w 686 finds the 686 line", () => {
    const h = top("s&w 686")[0]!;
    expect(h.title).toBe("S&W 686");
    expect(h.brand).toBe("Smith & Wesson");
  });
  it("finds the Benelli M4 and CZ Shadow 2 lines", () => {
    expect(top("benelli m4")[0]?.title).toBe("Benelli M4");
    expect(top("cz shadow 2")[0]?.title).toBe("CZ Shadow 2");
  });
  it("maker nicknames find the maker first", () => {
    expect(top("psa")[0]).toMatchObject({
      kind: "maker",
      title: "Palmetto State Armory",
    });
    expect(top("dd")[0]).toMatchObject({
      kind: "maker",
      title: "Daniel Defense",
    });
    expect(top("hk")[0]).toMatchObject({
      kind: "maker",
      title: "Heckler & Koch",
    });
  });
  it("9mm, 9x19 and 9mm para find 9mm Luger guns", () => {
    for (const q of ["9mm", "9x19", "9mm para"])
      expect(
        firearmHits(q, 8).filter((f) => f.caliber === "9mm Luger").length
      ).toBeGreaterThanOrEqual(6);
  });
  it("5.56 and 556 find NATO 5.56 rifles", () => {
    for (const q of ["5.56", "556"])
      expect(
        firearmHits(q, 8).filter((f) => f.caliber.startsWith("5.56")).length
      ).toBeGreaterThanOrEqual(5);
  });
  it("308 finds .308 rifles", () => {
    expect(
      firearmHits("308", 5).every((f) =>
        /308|7\.62x51/.test(f.caliber + f.model)
      )
    ).toBe(true);
  });
  it("12 gauge pump returns pump shotguns", () => {
    const hits = firearmHits("12 gauge pump", 10);
    expect(hits).toHaveLength(10);
    expect(hits.every((f) => f.type === "shotgun.pump")).toBe(true);
    expect(firearmHits("12ga pump", 10).map((f) => f.id)).toEqual(
      hits.map((f) => f.id)
    );
  });
  it("type words match the taxonomy", () => {
    expect(firearmHits("revolver").every((f) => /revolver/.test(f.type))).toBe(
      true
    );
    expect(
      firearmHits("bullpup").every((f) => f.type === "rifle.bullpup")
    ).toBe(true);
    expect(
      firearmHits("bolt action").every((f) => f.type === "rifle.bolt")
    ).toBe(true);
    expect(
      firearmHits("lever").every(
        (f) => f.type === "rifle.lever" || /lever/i.test(f.model)
      )
    ).toBe(true);
    expect(firearmHits("pistol").some((f) => /revolver/.test(f.type))).toBe(
      false
    );
    expect(
      firearmHits("shotgun").every((f) => f.type.startsWith("shotgun."))
    ).toBe(true);
    expect(
      firearmHits("semi auto shotgun").every((f) => f.type === "shotgun.semi")
    ).toBe(true);
  });
  it("ar15 16 inch finds AR rifles with a 16 inch barrel", () => {
    const hits = firearmHits("ar15 16 inch", 4);
    expect(hits).toHaveLength(4);
    for (const f of hits) {
      expect(f.type).toBe("rifle.ar");
      expect(
        Math.round(f.barrelLengthIn ?? 0) === 16 || /16/.test(f.model)
      ).toBe(true);
    }
  });
  it("exposes the alias tables for extension", () => {
    expect(SEARCH_ALIASES.hk).toContain("heckler koch");
    expect(MAKER_ALIASES.psa).toBeDefined();
    expect(CARTRIDGE_ALIASES["9x19"]).toContain("9mm");
  });
});

describe("ranking", () => {
  it("puts the exact model line first, above its variants", () => {
    const hits = searchCatalog("glock 19");
    const fam = hits[0]!;
    expect(fam.kind).toBe("family");
    expect(fam.id).toBe("Glock|Glock 19");
    expect(fam.count).toBeGreaterThanOrEqual(3);
    expect(fam.firearm?.status).toBe("researched");
    expect(fam.firearm && familyOf(fam.firearm)).toBe("Glock 19");
    const firstVariant = hits.findIndex((h) => h.kind === "firearm");
    expect(firstVariant).toBeGreaterThan(0);
    expect(hits[firstVariant]!.score).toBeLessThan(fam.score);
  });
  it("finds the exact generation first", () => {
    const h = top("glock 19 gen 5")[0]!;
    expect(h.kind).toBe("firearm");
    expect(h.firearm?.family).toBe("Glock 19");
    expect(h.firearm?.generation).toBe("Gen5");
    expect(h.firearm?.variant).toBeUndefined();
    expect(top("g19 gen5")[0]?.id).toBe(h.id);
  });
  it("puts the maker first for a bare brand", () => {
    expect(top("glock")[0]).toMatchObject({ kind: "maker", title: "Glock" });
  });
  it("returns hits sorted by score", () => {
    const hits = searchCatalog("sig", { limit: 50 });
    for (let i = 1; i < hits.length; i++)
      expect(hits[i - 1]!.score).toBeGreaterThanOrEqual(hits[i]!.score);
  });
  it("ranks researched above listed at equal relevance", () => {
    listedRec({
      id: "zorbex-q7-alpha",
      model: "Q7 Alpha",
      family: "Zorbex Q7",
    });
    register({ id: "zorbex-q7-bravo", model: "Q7 Bravo", family: "Zorbex Q7" });
    const ids = searchCatalog("zorbex q7", { kinds: ["firearm"] }).map(
      (h) => h.id
    );
    expect(ids).toEqual(["zorbex-q7-bravo", "zorbex-q7-alpha"]);
  });
  it("ranks shorter titles above longer ones at equal relevance", () => {
    register({
      id: "zorbex-q8-long",
      model: "Q8 Omega Extended Edition",
      family: "Zorbex Q8",
    });
    register({ id: "zorbex-q8-short", model: "Q8 Mk2", family: "Zorbex Q8" });
    const ids = searchCatalog("zorbex q8", { kinds: ["firearm"] }).map(
      (h) => h.id
    );
    expect(ids).toEqual(["zorbex-q8-short", "zorbex-q8-long"]);
  });
  it("ranks brand and model above a summary-only mention", () => {
    register({ id: "zorbex-q9", model: "Q9" });
    register({
      id: "other-thing",
      brand: "Otherco",
      model: "Thing",
      summary: "A cousin of the Zorbex Q9.",
    });
    const ids = searchCatalog("zorbex q9", { kinds: ["firearm"] }).map(
      (h) => h.id
    );
    expect(ids[0]).toBe("zorbex-q9");
    const weak = ids.indexOf("other-thing");
    expect(weak === -1 || weak > 0).toBe(true);
  });
  it("ranks a prefix of the model above a match buried inside it", () => {
    register({
      id: "zorbex-r1-pro",
      model: "Pro Alpha",
      family: "Zorbex Pro Alpha",
    });
    register({
      id: "zorbex-r1-alpha",
      model: "Alpha Pro Max",
      family: "Zorbex Alpha Pro Max",
    });
    const ids = searchCatalog("alpha pro", { kinds: ["firearm"] }).map(
      (h) => h.id
    );
    expect(ids.indexOf("zorbex-r1-alpha")).toBeLessThan(
      ids.indexOf("zorbex-r1-pro")
    );
  });
  it("only makes a family hit for two or more variants", () => {
    register({ id: "zorbex-solo", model: "Solo", family: "Zorbex Solo" });
    expect(searchCatalog("zorbex solo").some((h) => h.kind === "family")).toBe(
      false
    );
    register({ id: "zorbex-solo-2", model: "Solo 2", family: "Zorbex Solo" });
    const fam = searchCatalog("zorbex solo").find((h) => h.kind === "family");
    expect(fam).toMatchObject({ title: "Zorbex Solo", count: 2 });
  });
  it("sets a family's firearm to its best variant, researched first", () => {
    listedRec({
      id: "zorbex-a-listed",
      model: "A Listed",
      family: "Zorbex Lineup",
    });
    register({
      id: "zorbex-b-researched",
      model: "B Researched",
      family: "Zorbex Lineup",
    });
    const fam = searchCatalog("zorbex lineup")[0]!;
    expect(fam.kind).toBe("family");
    expect(fam.firearm?.id).toBe("zorbex-b-researched");
  });
  it("sees records registered after the first search", () => {
    expect(searchCatalog("zorbex")).toEqual([]);
    register({ id: "zorbex-late", model: "Late Arrival" });
    expect(searchCatalog("zorbex late")[0]?.id).toBe("zorbex-late");
    expect(searchCatalog("zorbex").some((h) => h.kind === "maker")).toBe(true);
  });
});

describe("typos and strict matching", () => {
  it("tolerates one typo in a long token", () => {
    expect(top("glcok 19")[0]?.title).toBe("Glock 19");
    expect(top("remmington 870")[0]?.title).toBe("Remington 870");
    expect(top("benelly m4")[0]?.title).toBe("Benelli M4");
  });
  it("scores a typo clearly below the correct spelling", () => {
    expect(top("glcok 19")[0]!.score).toBeLessThan(
      top("glock 19")[0]!.score / 2
    );
  });
  it("does not guess at short tokens", () => {
    expect(searchCatalog("glck 19")).toEqual([]);
  });
  it("needs every token to match something", () => {
    expect(searchCatalog("glock zzzzqq")).toEqual([]);
    expect(searchCatalog("glock 19 zzzzqq")).toEqual([]);
  });
  it("returns nothing for empty and nonsense queries", () => {
    for (const q of ["", "   ", "&&&", "---", "qwxzvy", "zzzzzzzzzz"])
      expect(searchCatalog(q)).toEqual([]);
  });
});

describe("listed records, hiding, options", () => {
  it("finds listed records and labels them", () => {
    const rec = firearms.find((f) => f.status === "listed");
    expect(rec).toBeDefined();
    const q = `${rec!.brand} ${rec!.model}`;
    const hit = searchCatalog(q, { kinds: ["firearm"], limit: 40 }).find(
      (h) => h.id === rec!.id
    );
    expect(hit).toBeDefined();
    expect(hit!.status).toBe("listed");
    expect(hit!.subtitle).toContain("not yet researched");
    expect(hit!.firearm?.caliber).toBe("");
  });
  it("labels researched records without the caveat", () => {
    const hit = top("glock 19 gen 5")[0]!;
    expect(hit.status).toBe("researched");
    expect(hit.subtitle).not.toContain("not yet researched");
  });
  it("excludes hidden ids, and shrinks family and maker counts", () => {
    const before = searchCatalog("glock 19");
    const fam = before[0]!;
    const hidden = before
      .filter((h) => h.kind === "firearm")
      .slice(0, 2)
      .map((h) => h.id);
    const after = searchCatalog("glock 19", { hiddenFirearms: hidden });
    expect(after.some((h) => hidden.includes(h.id))).toBe(false);
    const fam2 = after.find((h) => h.kind === "family")!;
    expect(fam2.count).toBe(fam.count! - 2);
    const glock = searchCatalog("glock", { hiddenFirearms: hidden })[0]!;
    expect(glock.count).toBe(searchCatalog("glock")[0]!.count! - 2);
  });
  it("drops a family that hiding leaves with one variant", () => {
    register({ id: "zorbex-p1", model: "P1", family: "Zorbex Pair" });
    register({ id: "zorbex-p2", model: "P2", family: "Zorbex Pair" });
    const hits = searchCatalog("zorbex pair", {
      hiddenFirearms: ["zorbex-p2"],
    });
    expect(hits.some((h) => h.kind === "family")).toBe(false);
    expect(hits.some((h) => h.id === "zorbex-p1")).toBe(true);
  });
  it("respects limit and kinds", () => {
    expect(searchCatalog("9mm", { limit: 5 })).toHaveLength(5);
    const makersOnly = searchCatalog("rug", { kinds: ["maker"], limit: 50 });
    expect(makersOnly.length).toBeGreaterThan(0);
    expect(makersOnly.every((h) => h.kind === "maker")).toBe(true);
    expect(
      searchCatalog("9mm", { kinds: ["supply"] }).every(
        (h) => h.kind === "supply"
      )
    ).toBe(true);
  });
  it("keeps family helpers working", () => {
    const glock = familiesOfMaker("Glock").find((f) => f.family === "Glock 19");
    expect(glock?.firearms.length).toBeGreaterThanOrEqual(3);
    expect(variantsOf(glock!.firearms[0]!).length).toBe(glock!.firearms.length);
  });
  it("answers quickly once the index is built", () => {
    searchCatalog("warm");
    const t = performance.now();
    for (let i = 0; i < 20; i++) searchCatalog("glock 19 gen 5");
    expect((performance.now() - t) / 20).toBeLessThan(50);
  });
});

describe("suggest and popularSearches", () => {
  it("completes makers and lines", () => {
    expect(suggest("gl")).toContain("Glock");
    expect(suggest("glock 1")).toContain("Glock 19");
    expect(suggest("hk")[0]).toBe("Heckler & Koch");
    expect(suggest("sig 3")).toContain("SIG P320");
  });
  it("respects the limit and handles junk", () => {
    expect(suggest("g", 3)).toHaveLength(3);
    expect(suggest("g").length).toBeLessThanOrEqual(6);
    expect(suggest("")).toEqual([]);
    expect(suggest("qwxzvy")).toEqual([]);
  });
  it("lists only searches that return hits", () => {
    const list = popularSearches();
    expect(list.length).toBeGreaterThanOrEqual(4);
    for (const q of list) expect(searchCatalog(q).length).toBeGreaterThan(0);
  });
});

describe("searchParts", () => {
  it("finds Holosun optics", async () => {
    const hits = await searchParts("holosun");
    expect(hits.length).toBeGreaterThan(2);
    for (const h of hits) {
      expect(h.kind).toBe("part");
      expect(h.platform).toBeDefined();
      expect(h.slot).toBeDefined();
    }
    // Holosun's own products come first; parts that only mention the name
    // (a mount cut for a Holosun footprint, say) may follow
    const brands = hits.map((h) => h.product?.brand === "Holosun");
    expect(brands.filter(Boolean).length).toBeGreaterThan(2);
    expect(brands[0]).toBe(true);
    expect(brands.lastIndexOf(true)).toBeLessThan(
      brands.indexOf(false) === -1 ? brands.length : brands.indexOf(false)
    );
  });
  it("finds a model number inside a product name", async () => {
    const hits = await searchParts("holosun 507");
    expect(hits[0]?.title).toMatch(/507/);
  });
  it("finds PMAGs", async () => {
    const hits = await searchParts("pmag");
    expect(hits.length).toBeGreaterThan(2);
    expect(hits.every((h) => /pmag/i.test(h.title))).toBe(true);
  });
  it("finds suppressors by category", async () => {
    const hits = await searchParts("suppressor");
    expect(hits.length).toBeGreaterThan(1);
    expect(hits.some((h) => /suppressor/i.test(h.title))).toBe(true);
  });
  it("returns one hit per product, listing every platform", async () => {
    const hits = await searchParts("holosun", { limit: 100 });
    const ids = hits.map((h) => h.id);
    expect(new Set(ids).size).toBe(ids.length);
    const multi = hits.find((h) => (h.platforms?.length ?? 0) > 1);
    expect(multi).toBeDefined();
    expect(multi!.platforms![0]).toBe(multi!.platform);
  });
  it("hides products, honours limit and rejects nonsense", async () => {
    const all = await searchParts("holosun");
    const hidden = await searchParts("holosun", {
      hiddenProducts: [all[0]!.id],
    });
    expect(hidden.some((h) => h.id === all[0]!.id)).toBe(false);
    expect(await searchParts("holosun", { limit: 2 })).toHaveLength(2);
    expect(await searchParts("qwxzvy")).toEqual([]);
    expect(await searchParts("")).toEqual([]);
  });
  it("tolerates a typo in a brand", async () => {
    const hits = await searchParts("holossun");
    expect(hits[0]?.product?.brand).toBe("Holosun");
  });
});
