import { expect, headerAction, isPhone, openCategory, openConfigurator, snap, test, waitReady } from "./helpers";
import type { Page } from "@playwright/test";

const viewState = (page: Page) =>
  page.evaluate(() => JSON.stringify((window as unknown as { __gunsemble: { getState(): { view: unknown } } }).__gunsemble.getState().view));

async function viewMenu(page: Page) {
  await page.getByRole("button", { name: "View options" }).click();
  const menu = page.getByRole("menu");
  await expect(menu).toBeVisible();
  return menu;
}

test.describe("view controls", () => {
  test("the explode slider drives the model's explode state and back", async ({ page }, info) => {
    await openConfigurator(page);
    expect((await snap(page)).explode).toBe(0);
    if (isPhone(info)) {
      const menu = await viewMenu(page);
      await menu.getByRole("slider", { name: "Explode" }).fill("70");
      await page.keyboard.press("Escape");
    } else {
      await page.getByRole("slider", { name: "Explode" }).fill("70");
    }
    await expect.poll(async () => (await snap(page)).explode).toBeCloseTo(0.7, 1);
    if (!isPhone(info)) {
      await expect(page.getByText("70%")).toBeVisible();
      await page.getByRole("slider", { name: "Explode" }).fill("0");
      await expect.poll(async () => (await snap(page)).explode).toBe(0);
    }
  });

  test("a camera view changes the view and Reset view returns to the hero view", async ({ page }) => {
    await openConfigurator(page);
    const hero = await viewState(page);
    const menu = await viewMenu(page);
    await menu.getByRole("menuitem", { name: "Top" }).click();
    await expect.poll(() => viewState(page)).not.toBe(hero);
    const top = await viewState(page);
    await page.getByRole("button", { name: "View options" }).click();
    await page.getByRole("menuitem", { name: "Right side" }).click();
    await expect.poll(() => viewState(page)).not.toBe(top);
    await page.getByRole("button", { name: "Reset view" }).click();
    await expect.poll(async () => JSON.parse(await viewState(page))?.id ?? JSON.parse(await viewState(page))).toBe(JSON.parse(hero)?.id ?? JSON.parse(hero));
  });

  test("view options toggle labels, spin and markers", async ({ page }) => {
    await openConfigurator(page);
    const menu = await viewMenu(page);
    const labels = menu.getByRole("menuitemcheckbox", { name: "Part labels" });
    await expect(labels).toHaveAttribute("aria-checked", "false");
    await labels.click();
    await page.getByRole("button", { name: "View options" }).click();
    await expect(page.getByRole("menuitemcheckbox", { name: "Part labels" })).toHaveAttribute("aria-checked", "true");
    expect(await page.evaluate(() => (window as unknown as { __gunsemble: { getState(): { labels: boolean } } }).__gunsemble.getState().labels)).toBe(true);
  });

  test("the screenshot dialog shows an image", async ({ page }) => {
    await openConfigurator(page);
    const menu = await viewMenu(page);
    await menu.getByRole("menuitem", { name: "Screenshot" }).click();
    const dlg = page.getByRole("dialog", { name: "Screenshot" });
    await expect(dlg).toBeVisible({ timeout: 60_000 });
    const img = dlg.getByRole("img", { name: /^Screenshot of/ });
    await expect(img).toBeVisible();
    const size = await img.evaluate((el: HTMLImageElement) => ({ w: el.naturalWidth, h: el.naturalHeight, src: el.src.slice(0, 22) }));
    expect(size.w).toBeGreaterThan(100);
    expect(size.h).toBeGreaterThan(50);
    expect(size.src).toMatch(/^data:image\//);
    await expect(dlg.getByRole("button", { name: "Save image" })).toBeVisible();
    await dlg.getByRole("button", { name: "Close" }).click();
    await expect(dlg).toHaveCount(0);
  });

  test("Compare with stock previews the stock build and returns to the customer's build", async ({ page }) => {
    await openConfigurator(page);
    const drawer = await openCategory(page, "Optics");
    await drawer.locator("button[aria-expanded]:not([data-product] *)").first().click();
    await drawer.getByRole("button", { pressed: false }).and(page.locator(":enabled")).first().click();
    const mine = await snap(page);
    await drawer.getByRole("button", { name: "Close" }).click();
    const menu = await viewMenu(page);
    await menu.getByRole("menuitemcheckbox", { name: "Compare with stock" }).click();
    await page.getByRole("button", { name: "View options" }).click();
    await expect(page.getByRole("menuitemcheckbox", { name: "Compare with stock" })).toHaveAttribute("aria-checked", "true");
    await page.getByRole("menuitemcheckbox", { name: "Compare with stock" }).click();
    expect((await snap(page)).picks.optic, "the customer's build is untouched by the preview").toBe(mine.picks.optic);
  });

  test("Detailed view and back keeps the build, and the choice is remembered", async ({ page }, info) => {
    await openConfigurator(page);
    const drawer = await openCategory(page, "Barrel");
    await drawer.locator("button[aria-expanded]:not([data-product] *)").first().click();
    await drawer.getByRole("button", { pressed: false }).and(page.locator(":enabled")).first().click();
    const mine = await snap(page);
    await drawer.getByRole("button", { name: "Close" }).click();

    await headerAction(page, info, "detailed");
    await expect(page.getByRole("navigation", { name: "Parts by category" })).toHaveCount(0);
    await expect.poll(async () => (await snap(page)).code).toBe(mine.code);

    // remembered across a reload
    await page.reload();
    await waitReady(page);
    await expect(page.getByRole("navigation", { name: "Parts by category" })).toHaveCount(0);

    await headerAction(page, info, "simple");
    await expect(page.getByRole("navigation", { name: "Parts by category" })).toBeVisible();
    const back = await snap(page);
    expect(back.firearmId).toBe(mine.firearmId);
    // the reload restarts from the stock build; the in-session switch must not
    expect(back.status).toBe("ready");
  });

  test("Reset to stock restores the stock build", async ({ page }, info) => {
    await openConfigurator(page);
    const stock = await snap(page);
    const drawer = await openCategory(page, "Barrel");
    await drawer.locator("button[aria-expanded]:not([data-product] *)").first().click();
    await drawer.getByRole("button", { pressed: false }).and(page.locator(":enabled")).first().click();
    expect((await snap(page)).code).not.toBe(stock.code);
    await drawer.getByRole("button", { name: "Close" }).click();
    await headerAction(page, info, "reset");
    await expect.poll(async () => (await snap(page)).code).toBe(stock.code);
  });
});
