import { canvasHasContent, catalog, type CatalogFirearm, expect, snap, test, trackErrors, waitReady } from "./helpers";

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

for (const [type, label] of TYPES) {
  test(`${label} (${type}) opens ready and renders a non-blank canvas`, async ({ page }) => {
    firearms ??= await catalog(page);
    const f = firearms.find((x) => x.type === type && x.status === "researched");
    expect(f, `a researched firearm of type ${type}`).toBeTruthy();
    // start on the default firearm, then switch through the store like the interface does
    await page.goto("/configurator?q=lite");
    await waitReady(page);
    await page.evaluate((id) => (window as unknown as { __gunsemble: { getState(): { openFirearm(i: string): unknown } } }).__gunsemble.getState().openFirearm(id), f!.id);
    await waitReady(page, f!.id);
    const s = await snap(page);
    expect(s.status).toBe("ready");
    expect(s.platform).toBe(f!.platform);
    expect(s.parts, "the assembly has parts").toBeGreaterThan(3);
    await expect(page.getByRole("button", { name: new RegExp(`${f!.brand}.*${f!.model.replace(/[.*+?^${}()|[\]\\]/g, "\\.")}.*Choose another firearm`) }).or(page.getByRole("button", { name: "Search firearms, parts, makers" }))).toBeVisible();
    // give the renderer a few frames, then judge the pixels
    await page.waitForTimeout(2500);
    const px = await canvasHasContent(page);
    expect(px.distinct, `canvas colours for ${f!.id}`).toBeGreaterThan(6);
    expect(px.dominant, `one flat colour covers ${(px.dominant * 100).toFixed(0)}% of the canvas`).toBeLessThan(0.985);
  });
}

test("every platform opens from a shared link too (one per platform)", async ({ page }) => {
  test.setTimeout(600_000);
  const all = await catalog(page);
  const issues = trackErrors(page);
  const seen = new Set<string>();
  for (const f of all.filter((x) => x.status === "researched")) {
    if (seen.has(f.platform)) continue;
    seen.add(f.platform);
    await page.goto(`/configurator?q=lite&build=${encodeURIComponent(`${f.platform};fa=${f.id}`)}`);
    await waitReady(page, f.id);
    expect((await snap(page)).platform, f.id).toBe(f.platform);
  }
  expect(seen.size).toBe(14);
  expect(issues).toEqual([]);
});
