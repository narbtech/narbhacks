import type { Locator, Page } from "@playwright/test";
import { buyOptionFor } from "../src/gunsemble/catalog/buy";
import { expect, isPhone, press, settle, test, useSharedPage } from "./helpers";

/** Open "Shop this build" from the build summary. */
async function openShop(page: Page, phone: boolean): Promise<Locator> {
  const s = phone
    ? page.getByRole("region", { name: "Your build", exact: true })
    : page.getByRole("complementary", { name: "Your build" });
  // it may still be open behind a dialog that was just closed
  if (!(await s.isVisible()))
    await press(page.getByRole("button", { name: /^Your build:/ }));
  await expect(s).toBeVisible();
  await press(s.getByRole("button", { name: "Shop this build" }));
  const dlg = page.getByRole("dialog", { name: "Shop this build" });
  await expect(dlg).toBeVisible();
  return dlg;
}

/** The fitted product ids of the current build. */
const fittedIds = (page: Page) =>
  page.evaluate(() => {
    const s = (
      window as unknown as {
        __gunsemble: {
          getState(): { build: { picks: Record<string, string | null> } };
        };
      }
    ).__gunsemble.getState();
    return Object.values(s.build.picks).filter((v): v is string => !!v);
  });

test.describe("buying from the seller", () => {
  const shared = useSharedPage();
  test.beforeEach(async () => settle(shared.page));

  test("a part with a seller page gets a Buy link to exactly that address, in a new tab", async ({}, info) => {
    const page = shared.page;
    const dlg = await openShop(page, isPhone(info));
    const ids = await fittedIds(page);
    const id = ids.find((i) => buyOptionFor(i)?.kind === "shop-page");
    expect(
      id,
      "the default build has a part sold on its maker's shop"
    ).toBeTruthy();
    const option = id ? buyOptionFor(id) : null;
    if (!option) return;

    const buy = dlg
      .locator(`[data-testid="buy-action"][data-kind="shop-page"]`)
      .first();
    const link = buy.getByRole("link", { name: /^Buy at / });
    await expect(link).toContainText(`Buy at ${option.sellerName}`);
    await expect(link).toContainText("· $");
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", /noopener/);
    await expect(link).toContainText("(opens in a new tab)");
    // the first such part in list order carries its own option's address
    const href = await link.getAttribute("href");
    const known = ids.flatMap((i) => {
      const o = buyOptionFor(i);
      return o?.kind === "shop-page" ? [o.url] : [];
    });
    expect(known).toContain(href);
    await expect(buy.getByTestId("buy-note")).toHaveText(
      /^Opens its page on [a-z0-9.-]+, where it is sold\./
    );
    // the page never navigated: we assert attributes only
    expect(new URL(page.url()).pathname).toBe("/configurator");
  });

  test("More sellers opens the same seller panel", async ({}, info) => {
    const page = shared.page;
    const dlg = await openShop(page, isPhone(info));
    const row = dlg
      .getByTestId("shop-row")
      .filter({ has: page.getByTestId("buy-action") })
      .first();
    const more = row.getByRole("button", { name: /^More sellers/ });
    await expect(more).toHaveAttribute("aria-expanded", "false");
    await press(more);
    await expect(more).toHaveAttribute("aria-expanded", "true");
    await expect(
      row.getByRole("region", { name: "Find where to buy" })
    ).toBeVisible();
  });

  test("the firearm row shows three numbered steps and no state-law claim", async ({}, info) => {
    const page = shared.page;
    const dlg = await openShop(page, isPhone(info));
    const steps = dlg
      .locator('[data-row="firearm"]')
      .getByTestId("firearm-steps");
    await expect(steps.getByRole("listitem")).toHaveCount(3);
    await expect(steps).toContainText("Choose a seller.");
    await expect(steps).toContainText("licensed dealer (FFL) near you");
    await expect(steps).toContainText("federal paperwork and background check");
    await expect(steps).not.toContainText(/state law|legal in/i);
  });

  test("Bought toggles, updates the count and is still set after a reload", async ({}, info) => {
    const page = shared.page;
    const phone = isPhone(info);
    let dlg = await openShop(page, phone);
    const count = dlg.getByTestId("bought-count");
    await expect(count).toHaveText(/^0 of \d+ bought$/);
    const total = Number(
      /of (\d+)/.exec((await count.textContent()) ?? "")?.[1]
    );

    const row = dlg.getByTestId("shop-row").nth(1);
    const toggle = row.getByRole("button", { name: /^Bought/ });
    const box = await toggle.boundingBox();
    expect(box?.height ?? 0, "a 44 px target").toBeGreaterThanOrEqual(43);
    await expect(toggle).toHaveAttribute("aria-pressed", "false");
    await press(toggle);
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    await expect(row.getByTestId("bought-mark")).toBeVisible();
    await expect(count).toHaveText(`1 of ${total} bought`);

    await page.reload();
    await settle(page);
    dlg = await openShop(page, phone);
    const again = dlg
      .getByTestId("shop-row")
      .nth(1)
      .getByRole("button", { name: /^Bought/ });
    await expect(again).toHaveAttribute("aria-pressed", "true");
    await expect(dlg.getByTestId("bought-count")).toHaveText(
      `1 of ${total} bought`
    );

    // put it back so other tests start clean
    await press(again);
    await expect(again).toHaveAttribute("aria-pressed", "false");
    await expect(dlg.getByTestId("bought-count")).toHaveText(
      `0 of ${total} bought`
    );
  });

  test("marking everything bought says so and offers Saved builds", async ({}, info) => {
    const page = shared.page;
    const dlg = await openShop(page, isPhone(info));
    const toggles = dlg
      .getByTestId("shop-row")
      .getByRole("button", { name: /^Bought/ });
    const n = await toggles.count();
    for (let i = 0; i < n; i++) await press(toggles.nth(i));
    await expect(
      dlg.getByText("Everything on this list is marked bought.")
    ).toBeVisible();
    await press(dlg.getByRole("button", { name: "Open Saved builds" }));
    await expect(
      page.getByRole("dialog", { name: "Saved builds" })
    ).toBeVisible();
    await page.keyboard.press("Escape");
    // put every row back so other tests start clean
    const again = await openShop(page, isPhone(info));
    const back = again
      .getByTestId("shop-row")
      .getByRole("button", { name: /^Bought/ });
    for (let i = 0; i < n; i++) await press(back.nth(i));
    await expect(again.getByTestId("bought-count")).toHaveText(/^0 of /);
  });
});
