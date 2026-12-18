import type { Locator } from "@playwright/test";
import {
  closeDrawer,
  expect,
  isPhone,
  openCategory,
  partsSettled,
  search,
  settle,
  showSlot,
  test,
  useSharedPage,
} from "./helpers";

const dollars = (t: string): number | null => {
  const m = /\$([\d,]+)/.exec(t);
  return m ? Number(m[1]?.replace(/,/g, "")) : null;
};
const collator = new Intl.Collator("en", {
  numeric: true,
  sensitivity: "base",
});

/** The option rows (desktop) or cards (phone) of the open slot, as text, leaving out the "None" card. */
async function options(drawer: Locator, phone: boolean): Promise<string[]> {
  const all = await (phone
    ? drawer.locator('fieldset[aria-label$=" options"] button[aria-pressed]')
    : drawer.locator("[data-product] > div > button[aria-pressed]")
  ).allInnerTexts();
  return all.filter((t) => dollars(t) !== null);
}

test.describe("sorting attachments", () => {
  const shared = useSharedPage();
  test.beforeEach(async () => settle(shared.page));

  test("price low to high, high to low and A to Z reorder a slot's options", async ({}, info) => {
    const page = shared.page;
    const phone = isPhone(info);
    const drawer = await openCategory(page, "Optics");
    await showSlot(drawer);
    if (!phone) {
      const all = drawer.getByRole("button", { name: /^Show all \d+/ });
      if (await all.count()) await all.first().click();
    }
    const sort = drawer.getByLabel("Sort attachments").first();
    await expect(sort).toHaveValue("default");
    const before = await options(drawer, phone);
    expect(
      before.length,
      "the optic slot offers several priced options"
    ).toBeGreaterThan(3);

    await sort.selectOption("price-asc");
    await expect
      .poll(async () => (await options(drawer, phone)).map(dollars))
      .toEqual([...before.map(dollars)].sort((a, b) => (a ?? 0) - (b ?? 0)));

    await sort.selectOption("price-desc");
    await expect
      .poll(async () => (await options(drawer, phone)).map(dollars))
      .toEqual([...before.map(dollars)].sort((a, b) => (b ?? 0) - (a ?? 0)));

    await sort.selectOption("name");
    const name = (t: string) => t.split("\n")[0]?.trim() ?? "";
    await expect
      .poll(async () => (await options(drawer, phone)).map(name))
      .toEqual([...before.map(name)].sort(collator.compare));

    // nothing is lost or added by reordering
    expect((await options(drawer, phone)).length).toBe(before.length);
    await closeDrawer(page);
  });

  test("the chosen order is remembered and every other list follows it", async ({}, info) => {
    const page = shared.page;
    const phone = isPhone(info);
    let drawer = await openCategory(page, "Optics");
    await showSlot(drawer);
    await drawer
      .getByLabel("Sort attachments")
      .first()
      .selectOption("price-desc");
    expect(
      await page.evaluate(() => window.localStorage.getItem("gunsemble:sort"))
    ).toBe("price-desc");
    await closeDrawer(page);

    // another category opens already in that order
    drawer = await openCategory(page, "Accessories");
    await showSlot(drawer);
    await expect(drawer.getByLabel("Sort attachments").first()).toHaveValue(
      "price-desc"
    );
    if (!phone) {
      const all = drawer.getByRole("button", { name: /^Show all \d+/ });
      if (await all.count()) await all.first().click();
    }
    const prices = (await options(drawer, phone)).map(dollars) as number[];
    expect(prices.length).toBeGreaterThan(2);
    expect(prices).toEqual([...prices].sort((a, b) => b - a));
    await closeDrawer(page);

    // search results for parts carry the same choice, and show their prices
    const list = await search(page, info, "red dot");
    await partsSettled(page);
    await expect(page.getByLabel("Sort attachments").first()).toHaveValue(
      "price-desc"
    );
    const parts = list
      .getByRole("group", { name: "Parts and accessories" })
      .getByRole("option");
    await expect(parts.first()).toBeVisible();
    const found = (await parts.allInnerTexts()).map(dollars);
    expect(
      found.every((x) => x !== null),
      "each part row shows a price"
    ).toBe(true);

    // back to the default order for whoever uses this page next
    await page.getByLabel("Sort attachments").first().selectOption("default");
    expect(
      await page.evaluate(() => window.localStorage.getItem("gunsemble:sort"))
    ).toBe("default");
  });
});
