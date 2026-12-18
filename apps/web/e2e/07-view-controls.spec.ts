import type { Page } from "@playwright/test";
import {
  closeDrawer,
  expect,
  FREE_OPTION,
  headerAction,
  isPhone,
  openCategory,
  PHONE_BAR,
  phoneBar,
  press,
  settle,
  showSlot,
  snap,
  test,
  useSharedPage,
  waitReady,
} from "./helpers";

const st = <T>(page: Page, key: string) =>
  page
    .evaluate(
      (k) =>
        JSON.stringify(
          (
            window as unknown as {
              __gunsemble: { getState(): Record<string, unknown> };
            }
          ).__gunsemble.getState()[k]
        ),
      key
    )
    .then((v) => JSON.parse(v ?? "null") as T)
    .catch(() => null as T);

/** Open the view settings: the View options menu on desktop, the More sheet on a phone. */
async function viewSettings(page: Page, info: Parameters<typeof isPhone>[0]) {
  if (isPhone(info)) {
    await phoneBar(page, "More");
    const sheet = page.getByRole("region", { name: "More", exact: true });
    await expect(sheet).toBeVisible();
    return sheet;
  }
  await page.getByRole("button", { name: "View options" }).click();
  const menu = page.getByRole("menu");
  await expect(menu).toBeVisible();
  return menu;
}
const toggle = (
  scope: Page | import("@playwright/test").Locator,
  name: string
) =>
  scope
    .getByRole("menuitemcheckbox", { name })
    .or(scope.getByRole("switch", { name }));

test.describe("view controls", () => {
  const shared = useSharedPage();
  test.beforeEach(async () => settle(shared.page));

  test("the explode slider drives the model's explode state and back", async ({}, info) => {
    const page = shared.page;
    expect((await snap(page)).explode).toBe(0);
    if (isPhone(info)) {
      const sheet = await viewSettings(page, info);
      await sheet.getByRole("slider", { name: "Explode" }).fill("70");
    } else {
      await page.getByRole("slider", { name: "Explode" }).fill("70");
    }
    await expect
      .poll(async () => (await snap(page)).explode)
      .toBeCloseTo(0.7, 1);
    if (isPhone(info))
      await page
        .getByRole("region", { name: "More", exact: true })
        .getByRole("slider", { name: "Explode" })
        .fill("0");
    else await page.getByRole("slider", { name: "Explode" }).fill("0");
    await expect.poll(async () => (await snap(page)).explode).toBe(0);
  });

  test("a camera view changes the view and Reset view returns to the hero view", async ({}, info) => {
    const page = shared.page;
    const hero = await st<{ name: string }>(page, "view");
    if (isPhone(info)) {
      await page.getByRole("button", { name: "Camera views" }).tap();
      await page.getByRole("button", { name: "Top", exact: true }).tap();
    } else {
      await (await viewSettings(page, info))
        .getByRole("menuitem", { name: "Top" })
        .click();
    }
    await expect
      .poll(async () => (await st<{ name: string }>(page, "view"))?.name)
      .toBe("top");
    if (isPhone(info)) {
      if (
        !(await page
          .getByRole("button", { name: "Right", exact: true })
          .isVisible())
      )
        await page.getByRole("button", { name: "Camera views" }).tap();
      await page.getByRole("button", { name: "Right", exact: true }).tap();
    } else {
      await page.getByRole("button", { name: "View options" }).click();
      await page.getByRole("menuitem", { name: "Right side" }).click();
    }
    await expect
      .poll(async () => (await st<{ name: string }>(page, "view"))?.name)
      .not.toBe("top");
    await press(page.getByRole("button", { name: "Reset view" }));
    await expect
      .poll(async () => (await st<{ name: string }>(page, "view"))?.name)
      .toBe(hero?.name);
  });

  test("view options toggle labels", async ({}, info) => {
    const page = shared.page;
    const scope = await viewSettings(page, info);
    const labels = toggle(scope, "Part labels");
    await press(labels);
    await expect.poll(() => st<boolean>(page, "labels")).toBe(true);
  });

  test("the screenshot dialog shows an image", async ({}, info) => {
    const page = shared.page;
    const scope = await viewSettings(page, info);
    await press(
      scope
        .getByRole("menuitem", { name: "Screenshot" })
        .or(scope.getByRole("button", { name: "Screenshot", exact: true }))
    );
    const dlg = page.getByRole("dialog", { name: "Screenshot" });
    await expect(dlg).toBeVisible({ timeout: 60_000 });
    const img = dlg.getByRole("img", { name: /^Screenshot of/ });
    await expect(img).toBeVisible();
    const size = await img.evaluate((el: HTMLImageElement) => ({
      w: el.naturalWidth,
      h: el.naturalHeight,
      src: el.src.slice(0, 22),
    }));
    expect(size.w).toBeGreaterThan(100);
    expect(size.h).toBeGreaterThan(50);
    expect(size.src).toMatch(/^data:image\//);
    await expect(dlg.getByRole("button", { name: "Save image" })).toBeVisible();
    await dlg.getByRole("button", { name: "Close", exact: true }).click();
    await expect(dlg).toHaveCount(0);
    // closing a dialog must leave the page where it was
    const left = !page.url().includes("/configurator");
    if (left) {
      await page.goto("/configurator?q=lite");
      await waitReady(page);
    }
    expect(
      left,
      "closing the screenshot dialog navigated away from the configurator"
    ).toBe(false);
  });

  test("Compare with stock previews the stock build and returns to the customer's build", async ({}, info) => {
    const page = shared.page;
    const drawer = await openCategory(page, "Optics");
    await showSlot(drawer);
    await press(FREE_OPTION(drawer).first());
    const mine = await snap(page);
    expect(mine.picks.optic ?? null).not.toBeNull();
    await closeDrawer(page);
    const scope = await viewSettings(page, info);
    await press(toggle(scope, "Compare with stock"));
    await expect
      .poll(() => st<unknown>(page, "preview").then((v) => !!v))
      .toBe(true);
    if (!isPhone(info) && !(await page.getByRole("menu").isVisible()))
      await page.getByRole("button", { name: "View options" }).click();
    await press(
      toggle(
        isPhone(info)
          ? page.getByRole("region", { name: "More", exact: true })
          : page,
        "Compare with stock"
      )
    );
    await expect
      .poll(() => st<unknown>(page, "preview").then((v) => !!v))
      .toBe(false);
    expect(
      (await snap(page)).picks.optic,
      "the customer's build is untouched by the preview"
    ).toBe(mine.picks.optic);
  });

  test("Detailed view and back keeps the build, and the choice is remembered", async ({}, info) => {
    const page = shared.page;
    const drawer = await openCategory(page, "Barrel");
    await showSlot(drawer);
    await press(FREE_OPTION(drawer).first());
    const mine = await snap(page);
    await closeDrawer(page);

    await headerAction(page, info, "detailed");
    if (isPhone(info)) await expect(PHONE_BAR(page)).toHaveCount(0);
    else
      await expect(
        page.getByRole("navigation", { name: "Parts by category" })
      ).toHaveCount(0);
    await expect.poll(async () => (await snap(page)).code).toBe(mine.code);

    await page.reload();
    await waitReady(page);
    if (isPhone(info)) await expect(PHONE_BAR(page)).toHaveCount(0);
    else
      await expect(
        page.getByRole("navigation", { name: "Parts by category" })
      ).toHaveCount(0);

    await headerAction(page, info, "simple");
    if (isPhone(info)) await expect(PHONE_BAR(page)).toBeVisible();
    else
      await expect(
        page.getByRole("navigation", { name: "Parts by category" })
      ).toBeVisible();
    const back = await snap(page);
    expect(back.firearmId).toBe(mine.firearmId);
    expect(back.status).toBe("ready");
  });

  test("Reset to stock restores the stock build", async ({}, info) => {
    const page = shared.page;
    await settle(page);
    const stock = await snap(page);
    const drawer = await openCategory(page, "Barrel");
    await showSlot(drawer);
    await press(FREE_OPTION(drawer).first());
    expect((await snap(page)).code).not.toBe(stock.code);
    await closeDrawer(page);
    await headerAction(page, info, "reset");
    await expect.poll(async () => (await snap(page)).code).toBe(stock.code);
  });
});
