import { CATEGORY_NAV, expect, isPhone, openCategory, openConfigurator, snap, test } from "./helpers";

const CATS = ["Optics", "Barrel", "Stock", "Accessories", "Magazine", "Internals", "Finish"] as const;

test.describe("configurator, simple view", () => {
  test("opens ready on its default firearm with the simple layout", async ({ page }, info) => {
    await openConfigurator(page);
    const s = await snap(page);
    expect(s.status).toBe("ready");
    expect(s.firearmId).toBeTruthy();
    expect(s.parts).toBeGreaterThan(5);
    await expect(page.getByRole("heading", { name: "Configurator", level: 1 })).toBeAttached();
    // up to eight category buttons in one row
    const buttons = CATEGORY_NAV(page).getByRole("button");
    const n = await buttons.count();
    expect(n).toBeGreaterThanOrEqual(2);
    expect(n).toBeLessThanOrEqual(8);
    await expect(CATEGORY_NAV(page).getByRole("button", { name: "Firearm" })).toBeVisible();
    // summary pill: parts, estimated total, parts to check
    const pill = page.getByRole("button", { name: /^Your build: \d+ parts?, .*\d+ to check/ });
    await expect(pill).toBeVisible();
    await expect(pill).toContainText(/estimate/i);
    // view cluster
    await expect(page.getByRole("button", { name: "Reset view" })).toBeVisible();
    await expect(page.getByRole("button", { name: "View options" })).toBeVisible();
    if (!isPhone(info)) {
      await expect(page.getByRole("button", { name: "Save", exact: true })).toBeVisible();
      await expect(page.getByRole("button", { name: "Share", exact: true })).toBeVisible();
    }
    await expect(page.getByText("Illustrative 3D model")).toBeVisible();
  });

  for (const c of CATS) {
    test(`the ${c} button opens the drawer with its slots, and again closes it`, async ({ page }) => {
      await openConfigurator(page);
      const btn = CATEGORY_NAV(page).getByRole("button", { name: c, exact: true });
      test.skip((await btn.count()) === 0, `${c} is not offered on this firearm`);
      const drawer = await openCategory(page, c);
      await expect(btn).toHaveAttribute("aria-pressed", "true");
      if (c === "Finish") {
        await expect(drawer.getByRole("button").nth(1)).toBeVisible();
      } else {
        const slots = drawer.locator("button[aria-expanded]:not([data-product] *)");
        const none = drawer.getByText("Nothing to change here on this firearm.");
        expect((await slots.count()) + (await none.count()), `${c}: slots or an honest empty note`).toBeGreaterThan(0);
        if (await slots.count()) {
          await slots.first().click();
          await expect(drawer.locator("[data-product]").first()).toBeVisible();
        }
      }
      await btn.click();
      await expect(page.getByRole("complementary")).toHaveCount(0);
    });
  }

  test("the Firearm button opens the firearm browser", async ({ page }) => {
    await openConfigurator(page);
    await CATEGORY_NAV(page).getByRole("button", { name: "Firearm", exact: true }).click();
    await expect(page.getByRole("textbox", { name: "Filter firearms" })).toBeVisible();
  });

  test("choosing another option changes the build and the summary, and Remove clears an optional part", async ({ page }) => {
    await openConfigurator(page);
    const before = await snap(page);
    const pill = page.getByRole("button", { name: /^Your build:/ });
    const pillBefore = await pill.getAttribute("aria-label");

    // fit an optic into the empty optic slot
    const drawer = await openCategory(page, "Optics");
    await drawer.locator("button[aria-expanded]:not([data-product] *)").first().click();
    expect(before.picks.optic ?? null).toBeNull();
    const option = drawer.getByRole("button", { pressed: false }).and(page.locator(":enabled")).first();
    const productId = await option.locator("xpath=ancestor::*[@data-product][1]").getAttribute("data-product");
    await option.click();
    await expect.poll(async () => (await snap(page)).picks.optic).toBe(productId);
    const after = await snap(page);
    expect(after.parts, "a fitted optic adds a part to the model").toBeGreaterThan(before.parts);
    expect(after.code).not.toBe(before.code);
    await expect(pill).not.toHaveAttribute("aria-label", pillBefore!);
    await expect(drawer.locator(`[data-product="${productId}"] button[aria-pressed="true"]`)).toBeVisible();
    expect(await pill.getAttribute("aria-label")).toMatch(/\d+ parts/);

    // an optional part can be removed
    await drawer.getByRole("button", { name: "Remove", exact: true }).click();
    await expect.poll(async () => (await snap(page)).picks.optic ?? null).toBeNull();
    await expect(pill).toHaveAttribute("aria-label", pillBefore!);
    expect((await snap(page)).parts).toBe(before.parts);
  });

  test("replacing a fitted part swaps it", async ({ page }) => {
    await openConfigurator(page);
    const before = await snap(page);
    const drawer = await openCategory(page, "Barrel");
    await drawer.locator("button[aria-expanded]:not([data-product] *)").first().click();
    const current = drawer.getByRole("button", { pressed: true });
    await expect(current.first()).toBeVisible();
    const other = drawer.getByRole("button", { pressed: false }).and(page.locator(":enabled")).first();
    const id = await other.locator("xpath=ancestor::*[@data-product][1]").getAttribute("data-product");
    await other.click();
    await expect.poll(async () => (await snap(page)).picks.barrel).toBe(id);
    expect((await snap(page)).picks.barrel).not.toBe(before.picks.barrel);
  });

  test("a part that does not fit is not selectable and explains why", async ({ page }) => {
    await openConfigurator(page);
    const before = await snap(page);
    const drawer = await openCategory(page, "Accessories");
    await drawer.locator("button[aria-expanded]:not([data-product] *)").first().click();
    const blocked = drawer.locator("[data-product]").filter({ has: page.locator("button[disabled]") }).first();
    await expect(blocked, "default handguard slot has at least one option that cannot fit").toBeVisible();
    await expect(blocked.locator("button[disabled]")).toBeDisabled();
    await expect(blocked).toContainText("Does not fit");
    await blocked.getByRole("button", { name: "Details" }).click();
    await expect(blocked.getByText("Fitment verification")).toBeVisible();
    await expect(blocked.locator("li").first(), "a reason is given").toBeVisible();
    await expect(blocked.locator("li").first()).not.toBeEmpty();
    // a forced click does nothing
    await blocked.locator("button[disabled]").click({ force: true, noWaitAfter: true, timeout: 3_000 }).catch(() => undefined);
    expect((await snap(page)).picks.handguard).toBe(before.picks.handguard);
  });

  test("Escape closes the drawer", async ({ page }, info) => {
    test.skip(isPhone(info), "no hardware keyboard on a phone; the Close button is covered in the phone spec");
    await openConfigurator(page);
    await openCategory(page, "Stock");
    await page.keyboard.press("Escape");
    await expect(page.getByRole("complementary")).toHaveCount(0);
  });

  test("the summary pill opens the build summary with the estimate labelled", async ({ page }) => {
    await openConfigurator(page);
    await page.getByRole("button", { name: /^Your build:/ }).click();
    const d = page.getByRole("complementary", { name: "Your build" });
    await expect(d).toBeVisible();
    await expect(d).toContainText(/estimate|sample|MSRP/i);
  });
});
