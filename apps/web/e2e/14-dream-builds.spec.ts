import type { Page } from "@playwright/test";
import {
  expect,
  headerAction,
  isPhone,
  PHONE_BAR,
  phoneBar,
  press,
  settle,
  test,
  useSharedPage,
} from "./helpers";

/** The one-time offer to make a profile shows a moment after a save; put it away so it covers nothing. */
async function putOfferAway(page: Page): Promise<void> {
  const offer = page.getByRole("region", {
    name: "Keep your builds under a name",
  });
  try {
    await offer.waitFor({ state: "visible", timeout: 4_000 });
    await press(offer.getByRole("button", { name: "Not now" }));
    await expect(offer).toBeHidden();
  } catch {
    // it was offered earlier on this page, or not at all
  }
}

test.describe("dream builds and owned builds", () => {
  const shared = useSharedPage();
  test.beforeEach(async () => settle(shared.page));

  test("a build is saved as a dream build unless you say you own it; it can be switched and filtered", async ({}, info) => {
    const page = shared.page;
    await headerAction(page, info, "save");
    const dlg = page.getByRole("dialog", { name: "Saved builds" });
    await expect(dlg).toBeVisible();
    const own = dlg.getByRole("group", { name: "Do you own this build?" });
    await expect(
      own.getByRole("button", { name: "Dream build" })
    ).toHaveAttribute("aria-pressed", "true");
    await expect(
      dlg.getByText(
        "A dream build is one you have put together here but not bought."
      )
    ).toBeVisible();

    await dlg.getByRole("textbox").first().fill("Weekend carbine");
    await press(dlg.getByRole("button", { name: "Save build" }));
    await expect(dlg.getByText('Saved "Weekend carbine".')).toBeVisible({
      timeout: 60_000,
    });
    await putOfferAway(page);

    await dlg.getByRole("textbox").first().fill("Home defence");
    await press(own.getByRole("button", { name: "I own it" }));
    await expect(dlg.getByText("Saved as a build you own.")).toBeVisible();
    await press(dlg.getByRole("button", { name: "Save build" }));
    await expect(dlg.getByText('Saved "Home defence".')).toBeVisible({
      timeout: 60_000,
    });
    await putOfferAway(page);

    const stored = await page.evaluate(() => {
      const key = Object.keys(window.localStorage).find((k) =>
        k.startsWith("gunsemble:library")
      );
      return (
        JSON.parse((key && window.localStorage.getItem(key)) || "[]") as {
          name: string;
          status?: string;
        }[]
      ).map((b) => `${b.name}:${b.status}`);
    });
    expect(stored).toEqual(["Home defence:owned", "Weekend carbine:dream"]);

    const filter = dlg.getByRole("group", { name: "Show which builds" });
    const rows = dlg
      .locator("ul > li")
      .filter({ has: page.getByRole("button", { name: "Open", exact: true }) });
    await expect(rows).toHaveCount(2);
    await press(filter.getByRole("button", { name: /^Dream builds/ }));
    await expect(rows).toHaveCount(1);
    await expect(rows.first()).toContainText("Weekend carbine");
    await expect(rows.first()).toContainText("Dream build");
    await press(filter.getByRole("button", { name: /^Owned/ }));
    await expect(rows).toHaveCount(1);
    await expect(rows.first()).toContainText("Home defence");
    await expect(rows.first()).toContainText("Owned");

    // switching the owned one to a dream build empties the owned list, and says so
    await press(
      dlg
        .getByRole("group", { name: "Do you own Home defence?" })
        .getByRole("button", { name: "Dream build" })
    );
    await expect(rows).toHaveCount(0);
    await expect(dlg.getByText("Nothing marked as owned yet.")).toBeVisible();
    await press(filter.getByRole("button", { name: /^All/ }));
    await expect(rows).toHaveCount(2);
    await press(dlg.getByRole("button", { name: "Close", exact: true }));
    await expect(dlg).toHaveCount(0);
  });

  test("the profile menu counts the dream builds and opens them", async ({}, info) => {
    const page = shared.page;
    if (isPhone(info)) {
      if (await PHONE_BAR(page).isVisible()) await phoneBar(page, "More");
    }
    await press(
      page.getByRole("button", { name: /^Profile: .*Open menu/ }).first()
    );
    const item = page.getByRole("menuitem", { name: /My dream builds/ });
    await expect(item).toBeVisible();
    await expect(item).toContainText("2");
    await press(item);
    const dlg = page.getByRole("dialog", { name: "Saved builds" });
    await expect(dlg).toBeVisible();
    await expect(
      dlg
        .getByRole("group", { name: "Show which builds" })
        .getByRole("button", { name: /^Dream builds/ })
    ).toHaveAttribute("aria-pressed", "true");
    await expect(
      dlg.locator("ul > li").filter({
        has: page.getByRole("button", { name: "Open", exact: true }),
      })
    ).toHaveCount(2);
    await press(dlg.getByRole("button", { name: "Close", exact: true }));
  });
});
