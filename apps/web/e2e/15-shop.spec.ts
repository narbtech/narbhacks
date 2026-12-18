import type { Locator, Page } from "@playwright/test";
import { expect, isPhone, press, settle, test, useSharedPage } from "./helpers";

// nothing may look like Gunsemble took an order or money
const BANNED =
  /\b(order placed|order confirmed|thank you for your order|card number|payment details|place order)\b/i;

/** Open the build summary (a side drawer on desktop, a sheet on a phone). */
async function summary(page: Page, phone: boolean): Promise<Locator> {
  await press(page.getByRole("button", { name: /^Your build:/ }));
  const s = phone
    ? page.getByRole("region", { name: "Your build", exact: true })
    : page.getByRole("complementary", { name: "Your build" });
  await expect(s).toBeVisible();
  return s;
}

async function openShop(page: Page, phone: boolean): Promise<Locator> {
  const s = await summary(page, phone);
  await press(s.getByRole("button", { name: "Shop this build" }));
  const dlg = page.getByRole("dialog", { name: "Shop this build" });
  await expect(dlg).toBeVisible();
  return dlg;
}

test.describe("shop this build", () => {
  const shared = useSharedPage();
  test.beforeEach(async () => settle(shared.page));

  test("the button opens the list: a plain statement, the firearm, one row per fitted part, a total", async ({}, info) => {
    const page = shared.page;
    const phone = isPhone(info);
    const dlg = await openShop(page, phone);
    await expect(
      dlg.getByText(/Gunsemble never takes your card or your money/)
    ).toBeVisible();
    await expect(
      dlg.getByText(
        /opens the seller.s own shop in a new tab, and you pay there/i
      )
    ).toBeVisible();
    const rows = dlg.getByTestId("shop-row");
    await expect(
      dlg
        .locator('[data-row="firearm"]')
        .getByRole("button", { name: /^Find this firearm/ })
    ).toBeVisible();
    const fitted = await page.evaluate(() => {
      const s = (
        window as unknown as {
          __gunsemble: {
            getState(): { build: { picks: Record<string, string | null> } };
          };
        }
      ).__gunsemble.getState();
      return Object.values(s.build.picks).filter(Boolean).length;
    });
    expect(fitted, "the default build has fitted parts").toBeGreaterThan(1);
    // a fitted option with no price on file is named under the list, not offered
    const note = dlg.getByTestId("shop-not-listed");
    const notListed = (await note.count())
      ? Number(await note.getAttribute("data-count"))
      : 0;
    await expect(rows).toHaveCount(fitted + 1 - notListed);
    await expect(
      rows.nth(1).getByRole("button", { name: /^(Where to buy|More sellers)/ })
    ).toHaveAttribute("aria-expanded", "false");
    await expect(
      dlg
        .getByText(
          /^(Estimated total|Total at MSRP|Firearm and parts at MSRP|Estimated parts total|Parts total at MSRP)/
        )
        .first()
    ).toBeVisible();
    await expect(dlg.getByText(/sample|MSRP/i).first()).toBeVisible();
    expect(await dlg.innerText()).not.toMatch(BANNED);
    expect(await page.locator("body").innerText()).not.toMatch(BANNED);
  });

  test("Where to buy opens one part's panel in place and closes the previous one; links open in a new tab and name their host", async ({}, info) => {
    const page = shared.page;
    const dlg = await openShop(page, isPhone(info));
    const rows = dlg.getByTestId("shop-row");
    const first = rows.nth(1);
    const second = rows.nth(2);
    await expect(
      dlg.getByRole("region", { name: "Find where to buy" })
    ).toHaveCount(0);

    await press(
      first.getByRole("button", { name: /^(Where to buy|More sellers)/ })
    );
    await expect(
      first.getByRole("button", { name: /^(Where to buy|More sellers)/ })
    ).toHaveAttribute("aria-expanded", "true");
    await expect(
      dlg.getByRole("region", { name: "Find where to buy" })
    ).toHaveCount(1);

    await press(
      second.getByRole("button", { name: /^(Where to buy|More sellers)/ })
    );
    await expect(
      first.getByRole("button", { name: /^(Where to buy|More sellers)/ })
    ).toHaveAttribute("aria-expanded", "false");
    await expect(
      second.getByRole("button", { name: /^(Where to buy|More sellers)/ })
    ).toHaveAttribute("aria-expanded", "true");
    await expect(
      dlg.getByRole("region", { name: "Find where to buy" })
    ).toHaveCount(1);
    await expect(
      second.getByRole("region", { name: "Find where to buy" })
    ).toBeVisible();

    // the list looks for sellers as soon as a row is opened: no second button to press
    const link = second
      .getByRole("link", { name: /^Take me to this at / })
      .first();
    await expect(link).toBeVisible({ timeout: 30_000 });
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", /noopener/);
    await expect(second.getByTestId("listing-host").first()).toHaveText(
      /^Opens (web search of )?[a-z0-9.-]+\.[a-z]+/
    );
  });

  test("the firearm row expands the firearm's panel with the dealer (FFL) line", async ({}, info) => {
    const page = shared.page;
    const dlg = await openShop(page, isPhone(info));
    const row = dlg.locator('[data-row="firearm"]');
    await press(row.getByRole("button", { name: /^Find this firearm/ }));
    await expect(
      row.getByText(/transferred through a licensed dealer \(FFL\)/)
    ).toBeVisible({ timeout: 30_000 });
  });

  test("a line of the build summary opens the list with that part already expanded", async ({}, info) => {
    const page = shared.page;
    const phone = isPhone(info);
    const s = await summary(page, phone);
    const shortcut = s
      .getByRole("button", { name: /^(Where to buy|More sellers)/ })
      .first();
    const box = await shortcut.boundingBox();
    expect(box?.height ?? 0, "a 44 px target").toBeGreaterThanOrEqual(43);
    await press(shortcut);
    const dlg = page.getByRole("dialog", { name: "Shop this build" });
    await expect(dlg).toBeVisible();
    await expect(
      dlg.getByRole("button", {
        name: /^(Where to buy|More sellers)/,
        expanded: true,
      })
    ).toHaveCount(1);
    await expect(
      dlg.getByRole("region", { name: "Find where to buy" })
    ).toHaveCount(1);
  });

  test("Back closes the list and the page stays on the configurator", async ({}, info) => {
    const page = shared.page;
    const dlg = await openShop(page, isPhone(info));
    await press(dlg.getByRole("button", { name: "Back" }));
    await expect(dlg).toHaveCount(0);
    expect(new URL(page.url()).pathname).toBe("/configurator");

    // the build summary is still open behind it
    await press(page.getByRole("button", { name: "Shop this build" }).first());
    const again = page.getByRole("dialog", { name: "Shop this build" });
    await expect(again).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(again).toHaveCount(0);
    expect(new URL(page.url()).pathname).toBe("/configurator");
  });
});
