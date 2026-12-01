import {
  type CatalogFirearm,
  canvasHasContent,
  catalog,
  expect,
  must,
  settle,
  snap,
  test,
  useSharedPage,
  waitReady,
} from "./helpers";

/** One researched firearm of each type opens ready and draws a non-blank canvas. */
const TYPES: [string, string][] = [
  ["handgun.striker", "striker pistol"],
  ["handgun.hammer", "hammer-fired pistol"],
  ["handgun.1911", "1911"],
  ["handgun.revolver", "revolver"],
  ["handgun.sa-revolver", "single-action revolver"],
  ["rifle.ar", "AR"],
  ["rifle.ak", "AK"],
  ["rifle.bullpup", "bullpup"],
  ["rifle.classic", "classic semi-auto"],
  ["rifle.bolt", "bolt"],
  ["rifle.lever", "lever"],
  ["rifle.rimfire", "rimfire"],
  ["rifle.pcc", "pistol-caliber carbine"],
  ["handgun.large", "large-format pistol"],
  ["shotgun.pump", "pump shotgun"],
  ["shotgun.semi", "semi-auto shotgun"],
  ["shotgun.break", "over/under shotgun"],
  ["rifle.modern", "modern sporting rifle"],
  ["rifle.ar10", "AR-10"],
];

let firearms: CatalogFirearm[] | null = null;

test.describe("every firearm type renders", () => {
  const shared = useSharedPage();
  test.beforeEach(async () => settle(shared.page));

  for (const [type, label] of TYPES) {
    test(`${label} (${type}) opens ready and renders a non-blank canvas`, async () => {
      const page = shared.page;
      firearms ??= await catalog(page);
      const f = must(
        firearms.find((x) => x.type === type && x.status === "researched"),
        `a researched firearm of type ${type}`
      );
      await page.evaluate(
        (id) =>
          (
            window as unknown as {
              __gunsemble: { getState(): { openFirearm(i: string): unknown } };
            }
          ).__gunsemble
            .getState()
            .openFirearm(id),
        f.id
      );
      await waitReady(page, f.id);
      const s = await snap(page);
      expect(s.status).toBe("ready");
      expect(s.platform).toBe(f.platform);
      expect(s.parts, "the assembly has parts").toBeGreaterThan(3);
      // the first frames of a new model can be blank under software rendering: wait for real content
      await expect
        .poll(
          async () => {
            const c = await canvasHasContent(page);
            return c.distinct > 6 && c.dominant < 0.985;
          },
          { timeout: 30_000, intervals: [250, 500, 1000] }
        )
        .toBe(true);
      const px = await canvasHasContent(page);
      expect(px.distinct, `canvas colours for ${f.id}`).toBeGreaterThan(6);
      expect(
        px.dominant,
        `one flat colour covers ${(px.dominant * 100).toFixed(0)}% of the canvas`
      ).toBeLessThan(0.985);
    });
  }

  test("the 14 platforms are all reachable (one researched firearm each)", async () => {
    const all = firearms ?? (await catalog(shared.page));
    const platforms = new Set(
      all.filter((x) => x.status === "researched").map((x) => x.platform)
    );
    expect(platforms.size).toBe(14);
  });
});
