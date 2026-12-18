import {
  expect,
  headerAction,
  isPhone,
  phoneBar,
  test,
  waitReady,
} from "./helpers";

test.describe("first-visit tutorial", () => {
  test.use({ showTour: true });

  test("the configurator offers the tour once, Skip ends it, and a reload does not repeat it", async ({
    page,
  }, info) => {
    await page.goto("/configurator?q=lite");
    await waitReady(page);
    const tour = page.locator('[data-tutorial="host"]').getByRole("dialog");
    await expect(tour).toBeVisible({ timeout: 90_000 });
    await expect(tour).toContainText(/Step 1 of \d+/);
    await tour.getByRole("button", { name: "Next" }).click();
    await expect(tour).toContainText(/Step 2 of \d+/);
    await tour.getByRole("button", { name: "Skip tour" }).click();
    await expect(page.locator('[data-tutorial="host"]')).toHaveCount(0);
    expect(
      await page.evaluate(
        () =>
          JSON.parse(localStorage.getItem("gunsemble.tutorial.v1") ?? "{}")
            .configurator
      )
    ).toBe(true);
    await page.reload();
    await waitReady(page);
    await page.waitForTimeout(3000);
    await expect(page.locator('[data-tutorial="host"]')).toHaveCount(0);
    // it can be replayed from the More menu
    if (isPhone(info)) await phoneBar(page, "More");
    await page.getByRole("button", { name: /^Profile: .*Open menu/ }).click();
    const replay = page.getByRole("menuitem", { name: /show the tutorial/i });
    await expect(replay.first()).toBeVisible();
    await replay.first().click();
    await expect(
      page.locator('[data-tutorial="host"]').getByRole("dialog")
    ).toBeVisible({ timeout: 60_000 });
    void info;
    void headerAction;
  });

  test("the landing page offers its own tour once", async ({ page }) => {
    await page.goto("/?q=lite");
    const tour = page.locator('[data-tutorial="host"]').getByRole("dialog");
    await expect(tour).toBeVisible({ timeout: 90_000 });
    await expect(tour).toContainText(/Step 1 of \d+/);
    await tour.getByRole("button", { name: "Skip tour" }).click();
    await expect(page.locator('[data-tutorial="host"]')).toHaveCount(0);
    await page.reload();
    await page.waitForTimeout(3000);
    await expect(page.locator('[data-tutorial="host"]')).toHaveCount(0);
  });
});
