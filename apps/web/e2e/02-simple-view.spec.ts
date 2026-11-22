import { CATEGORY_NAV, expect, isPhone, openCategory, settle, snap, test, useSharedPage } from "./helpers";

const CATS = ["Optics", "Barrel", "Stock", "Accessories", "Magazine", "Internals", "Finish"] as const;
const SLOT = "button[aria-expanded]:not([data-product] *)";
const FREE = 'button[aria-pressed="false"]:enabled';

test.describe("configurator, simple view", () => {
  const shared = useSharedPage();
  test.beforeEach(async () => settle(shared.page));

  test("opens ready on its default firearm with the simple layout", async ({}, info) => {
    const page = shared.page;
    const s = await snap(page);
    expect(s.status).toBe("ready");
    expect(s.firearmId).toBeTruthy();
    expect(s.parts).toBeGreaterThan(5);
    await expect(page.getByRole("heading", { name: "Configurator", level: 1 })).toBeAttached();
    const n = await CATEGORY_NAV(page).getByRole("button").count();
    expect(n).toBeGreaterThanOrEqual(2);
    expect(n).toBeLessThanOrEqual(8);
    await expect(CATEGORY_NAV(page).getByRole("button", { name: "Firearm" })).toBeVisible();
    const pill = page.getByRole("button", { name: /^Your build: \d+ parts?, .*\d+ to check/ });
    await expect(pill).toBeVisible();
    await expect(pill).toContainText(/estimate|MSRP/i);
    await expect(page.getByRole("button", { name: "Reset view" })).toBeVisible();
    await expect(page.getByRole("button", { name: "View options" })).toBeVisible();
    if (!isPhone(info)) {
      await expect(page.getByRole("button", { name: "Save", exact: true })).toBeVisible();
      await expect(page.getByRole("button", { name: "Share", exact: true })).toBeVisible();
    }
    await expect(page.getByText("Illustrative 3D model")).toBeVisible();
  });

  for (const c of CATS) {
    test(`the ${c} button opens the drawer with its slots, and again closes it`, async () => {
      const page = shared.page;
      const btn = CATEGORY_NAV(page).getByRole("button", { name: c, exact: true });
      test.skip((await btn.count()) === 0, `${c} is not offered on this firearm`);
      const drawer = await openCategory(page, c);
      await expect(btn).toHaveAttribute("aria-pressed", "true");
      if (c === "Finish") {
        await expect(drawer.getByRole("button").nth(1)).toBeVisible();
      } else {
        const slots = drawer.locator(SLOT);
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

  test("the Firearm button opens the firearm browser", async () => {
    const page = shared.page;
    await CATEGORY_NAV(page).getByRole("button", { name: "Firearm", exact: true }).click();
    await expect(page.getByRole("textbox", { name: "Filter firearms" })).toBeVisible();
  });

  test("choosing another option changes the build and the summary, and Remove clears an optional part", async () => {
    const page = shared.page;
    const before = await snap(page);
    const pill = page.getByRole("button", { name: /^Your build:/ });
    const pillBefore = await pill.getAttribute("aria-label");
    const drawer = await openCategory(page, "Optics");
    await drawer.locator(SLOT).first().click();
    expect(before.picks.optic ?? null).toBeNull();
    const option = drawer.locator(FREE).first();
    const productId = await option.locator("xpath=ancestor::*[@data-product][1]").getAttribute("data-product");
    await option.click();
    await expect.poll(async () => (await snap(page)).picks.optic).toBe(productId);
    const after = await snap(page);
    expect(after.parts, "a fitted optic adds a part to the model").toBeGreaterThan(before.parts);
    expect(after.code).not.toBe(before.code);
    await expect(pill).not.toHaveAttribute("aria-label", pillBefore!);
    await expect(drawer.locator(`[data-product="${productId}"] button[aria-pressed="true"]`)).toBeVisible();
    await drawer.getByRole("button", { name: "Remove", exact: true }).click();
    await expect.poll(async () => (await snap(page)).picks.optic ?? null).toBeNull();
    await expect(pill).toHaveAttribute("aria-label", pillBefore!);
    expect((await snap(page)).parts).toBe(before.parts);
  });

  test("replacing a fitted part swaps it", async () => {
    const page = shared.page;
    const before = await snap(page);
    const drawer = await openCategory(page, "Barrel");
    await drawer.locator(SLOT).first().click();
    await expect(drawer.locator('button[aria-pressed="true"]').first()).toBeVisible();
    const other = drawer.locator(FREE).first();
    const id = await other.locator("xpath=ancestor::*[@data-product][1]").getAttribute("data-product");
    await other.click();
    await expect.poll(async () => (await snap(page)).picks.barrel).toBe(id);
    expect((await snap(page)).picks.barrel).not.toBe(before.picks.barrel);
  });

  test("a part that does not fit is not selectable and explains why", async () => {
    const page = shared.page;
    const before = await snap(page);
    const drawer = await openCategory(page, "Accessories");
    await drawer.locator(SLOT).first().click();
    const blocked = drawer.locator("[data-product]").filter({ has: page.locator("button[disabled]") }).first();
    await expect(blocked, "default handguard slot has at least one option that cannot fit").toBeVisible();
    await expect(blocked.locator("button[disabled]")).toBeDisabled();
    await expect(blocked).toContainText("Does not fit");
    await blocked.getByRole("button", { name: "Details" }).click();
    await expect(blocked.getByText("Fitment verification")).toBeVisible();
    await expect(blocked.locator("li").first(), "a reason is given").toBeVisible();
    await expect(blocked.locator("li").first()).not.toBeEmpty();
    await blocked.locator("button[disabled]").click({ force: true, timeout: 3_000 }).catch(() => undefined);
    expect((await snap(page)).picks.handguard).toBe(before.picks.handguard);
  });

  test("Escape closes the drawer", async ({}, info) => {
    test.skip(isPhone(info), "no hardware keyboard on a phone; the Close button is covered in the phone spec");
    const page = shared.page;
    await openCategory(page, "Stock");
    await page.keyboard.press("Escape");
    await expect(page.getByRole("complementary")).toHaveCount(0);
  });

  test("the summary pill opens the build summary with the estimate labelled", async () => {
    const page = shared.page;
    await page.getByRole("button", { name: /^Your build:/ }).click();
    const d = page.getByRole("complementary", { name: "Your build" });
    await expect(d).toBeVisible();
    await expect(d).toContainText(/estimate|sample|MSRP/i);
  });
});
