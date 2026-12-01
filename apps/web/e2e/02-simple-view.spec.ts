import {
  CATEGORY_NAV,
  closeDrawer,
  expect,
  FREE_OPTION,
  isPhone,
  must,
  openCategory,
  PHONE_BAR,
  press,
  settle,
  showSlot,
  snap,
  test,
  useSharedPage,
} from "./helpers";

const CATS = [
  "Optics",
  "Barrel",
  "Stock",
  "Accessories",
  "Magazine",
  "Internals",
  "Finish",
] as const;

test.describe("configurator, simple view", () => {
  const shared = useSharedPage();
  test.beforeEach(async () => settle(shared.page));

  test("opens ready on its default firearm with the simple layout", async ({}, info) => {
    const page = shared.page;
    const s = await snap(page);
    expect(s.status).toBe("ready");
    expect(s.firearmId).toBeTruthy();
    expect(s.parts).toBeGreaterThan(5);
    await expect(
      page.getByRole("heading", { name: "Configurator", level: 1 })
    ).toBeAttached();
    await expect(
      page.getByText(/Illustrative (3D )?model/i).first()
    ).toBeVisible();
    if (isPhone(info)) {
      for (const n of ["Firearm", "Parts", "Build", "Search", "More"])
        await expect(
          PHONE_BAR(page).getByRole("button", { name: n, exact: true })
        ).toBeVisible();
      const pill = page.locator('[data-tour="firearm-name"]');
      await expect(pill).toBeVisible();
      await expect(pill).toContainText(/\w/);
      await expect(
        page.getByRole("button", {
          name: /^Your build: \d+ parts?, .*\d+ to check/,
        })
      ).toBeVisible();
      await expect(
        page.getByRole("button", { name: "Reset view" })
      ).toBeVisible();
      await expect(page.getByRole("button", { name: /Zoom in/ })).toBeVisible();
      await expect(
        page.getByRole("button", { name: /Zoom out/ })
      ).toBeVisible();
      await expect(
        page.getByRole("button", { name: "Fit the whole firearm" })
      ).toBeVisible();
      await expect(
        page.getByRole("button", { name: "Camera views" })
      ).toBeVisible();
      return;
    }
    const n = await CATEGORY_NAV(page).getByRole("button").count();
    expect(n).toBeGreaterThanOrEqual(2);
    expect(n).toBeLessThanOrEqual(8);
    await expect(
      CATEGORY_NAV(page).getByRole("button", { name: "Firearm" })
    ).toBeVisible();
    const pill = page.getByRole("button", {
      name: /^Your build: \d+ parts?, .*\d+ to check/,
    });
    await expect(pill).toBeVisible();
    await expect(pill).toContainText(/estimate|MSRP/i);
    await expect(
      page.getByRole("button", { name: "Reset view" })
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "View options" })
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Save", exact: true })
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Share", exact: true })
    ).toBeVisible();
  });

  for (const c of CATS) {
    test(`the ${c} category opens with its slots, and closes again`, async ({}, info) => {
      const page = shared.page;
      if (!isPhone(info))
        test.skip(
          (await CATEGORY_NAV(page)
            .getByRole("button", { name: c, exact: true })
            .count()) === 0,
          `${c} is not offered on this firearm`
        );
      const drawer = await openCategory(page, c);
      if (!isPhone(info))
        await expect(
          CATEGORY_NAV(page).getByRole("button", { name: c, exact: true })
        ).toHaveAttribute("aria-pressed", "true");
      if (c === "Finish") {
        await expect(drawer.getByRole("button").nth(1)).toBeVisible();
      } else {
        await showSlot(drawer);
        const none = drawer.getByText(
          "Nothing to change here on this firearm."
        );
        if (await none.count()) await expect(none).toBeVisible();
        else
          await expect(
            FREE_OPTION(drawer)
              .or(drawer.locator('button[aria-pressed="true"]'))
              .first()
          ).toBeVisible();
      }
      if (isPhone(info)) {
        await closeDrawer(page);
        await expect(
          page.locator("section[aria-label]").filter({
            has: page.getByRole("button", { name: "Back", exact: true }),
          })
        ).toHaveCount(0);
      } else {
        await CATEGORY_NAV(page)
          .getByRole("button", { name: c, exact: true })
          .click();
        await expect(page.getByRole("complementary")).toHaveCount(0);
      }
    });
  }

  test("the Firearm button opens the firearm browser", async ({}, info) => {
    const page = shared.page;
    if (isPhone(info))
      await PHONE_BAR(page)
        .getByRole("button", { name: "Firearm", exact: true })
        .tap();
    else
      await CATEGORY_NAV(page)
        .getByRole("button", { name: "Firearm", exact: true })
        .click();
    await expect(
      page.getByRole("textbox", { name: "Filter firearms" })
    ).toBeVisible();
  });

  test("choosing another option changes the build and the summary, and the empty choice removes an optional part", async ({}, info) => {
    const page = shared.page;
    const before = await snap(page);
    const pill = page.getByRole("button", { name: /^Your build:/ });
    const pillBefore = await pill.getAttribute("aria-label");
    const drawer = await openCategory(page, "Optics");
    await showSlot(drawer);
    expect(before.picks.optic ?? null).toBeNull();
    await press(FREE_OPTION(drawer).first());
    await expect
      .poll(async () => (await snap(page)).picks.optic ?? null)
      .not.toBeNull();
    const after = await snap(page);
    expect(
      after.parts,
      "a fitted optic adds a part to the model"
    ).toBeGreaterThan(before.parts);
    expect(after.code).not.toBe(before.code);
    await expect(pill).not.toHaveAttribute(
      "aria-label",
      must(pillBefore, "the summary label")
    );
    await expect(
      drawer.locator('button[aria-pressed="true"]').first()
    ).toBeVisible();
    if (isPhone(info))
      await press(drawer.getByRole("button", { name: /^None/ }).first());
    else
      await press(drawer.getByRole("button", { name: "Remove", exact: true }));
    await expect
      .poll(async () => (await snap(page)).picks.optic ?? null)
      .toBeNull();
    await expect(pill).toHaveAttribute(
      "aria-label",
      must(pillBefore, "the summary label")
    );
    expect((await snap(page)).parts).toBe(before.parts);
  });

  test("replacing a fitted part swaps it", async ({}, info) => {
    const page = shared.page;
    const before = await snap(page);
    const drawer = await openCategory(page, "Barrel");
    await showSlot(drawer);
    await expect(
      drawer.locator('button[aria-pressed="true"]').first()
    ).toBeVisible();
    await press(FREE_OPTION(drawer).first());
    await expect
      .poll(async () => (await snap(page)).picks.barrel)
      .not.toBe(before.picks.barrel);
    void info;
  });

  test("a part that does not fit is not selectable and says so", async ({}, info) => {
    const page = shared.page;
    const before = await snap(page);
    const drawer = await openCategory(page, "Accessories");
    await showSlot(drawer);
    if (isPhone(info)) {
      const blocked = drawer
        .locator('fieldset[aria-label$=" options"] button[data-blocked]')
        .first();
      await expect(
        blocked,
        "default handguard slot has at least one option that cannot fit"
      ).toBeVisible();
      await expect(blocked).toHaveAttribute("aria-pressed", "false");
      await expect(blocked).toContainText("Does not fit");
      // a tap does not fit it; it opens the reason in the full list below
      await blocked.tap();
      await expect(
        drawer.getByText("Fitment verification").first()
      ).toBeVisible();
      await expect(
        drawer.locator("[data-product] li").first(),
        "a reason is given"
      ).toBeVisible();
    } else {
      const blocked = drawer
        .locator("[data-product]")
        .filter({ has: page.locator("button[disabled]") })
        .first();
      await expect(blocked).toBeVisible();
      await expect(blocked.locator("button[disabled]")).toBeDisabled();
      await expect(blocked).toContainText("Does not fit");
      await blocked.getByRole("button", { name: "Details" }).click();
      await expect(blocked.getByText("Fitment verification")).toBeVisible();
      await expect(
        blocked.locator("li").first(),
        "a reason is given"
      ).toBeVisible();
      await blocked
        .locator("button[disabled]")
        .click({ force: true, timeout: 3_000 })
        .catch(() => undefined);
    }
    expect((await snap(page)).picks.handguard).toBe(before.picks.handguard);
  });

  test("Escape closes the drawer (desktop); Back closes the sheet (phone)", async ({}, info) => {
    const page = shared.page;
    await openCategory(page, "Stock");
    if (isPhone(info)) {
      await closeDrawer(page);
      await expect(
        page.getByRole("region", { name: "Stock and grip" })
      ).toHaveCount(0);
    } else {
      await page.keyboard.press("Escape");
      await expect(page.getByRole("complementary")).toHaveCount(0);
    }
  });

  test("the summary opens the build with the estimate labelled", async ({}, info) => {
    const page = shared.page;
    if (isPhone(info)) {
      await page.getByRole("button", { name: /^Your build:/ }).tap();
      const d = page.getByRole("region", { name: "Your build" });
      await expect(d).toBeVisible();
      await expect(d).toContainText(/est|sample|MSRP/i);
      return;
    }
    await page.getByRole("button", { name: /^Your build:/ }).click();
    const d = page.getByRole("complementary", { name: "Your build" });
    await expect(d).toBeVisible();
    await expect(d).toContainText(/estimate|sample|MSRP/i);
  });

  test("the Build sheet lists dimensions with a switch to show them on the model", async ({}, info) => {
    const page = shared.page;
    if (!isPhone(info)) return; // phone-only assertion: the desktop details panel has no such section
    await PHONE_BAR(page)
      .getByRole("button", { name: "Build", exact: true })
      .tap();
    const d = page.getByRole("region", { name: "Your build" });
    await expect(d).toBeVisible();
    await expect(d.locator('section[aria-label="Dimensions"]')).toBeVisible();
    await expect(d.locator('section[aria-label="Dimensions"]')).toContainText(
      /Barrel length|Overall length|Weight/
    );
  });
});
