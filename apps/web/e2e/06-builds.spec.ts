import type { Page } from "@playwright/test";
import {
  closeDrawer,
  expect,
  FREE_OPTION,
  headerAction,
  markTourSeen,
  must,
  openCategory,
  openConfigurator,
  press,
  showSlot,
  snap,
  test,
  trackErrors,
  waitReady,
} from "./helpers";

/** Fit the first enabled option of the first slot of a category; returns the product now fitted in that slot. */
async function fitFirst(
  page: Page,
  cat: string,
  slot: string
): Promise<string> {
  const drawer = await openCategory(page, cat);
  await showSlot(drawer);
  const before = (await snap(page)).picks[slot] ?? null;
  await press(FREE_OPTION(drawer).first());
  await expect
    .poll(async () => (await snap(page)).picks[slot] ?? null)
    .not.toBe(before);
  const id = must((await snap(page)).picks[slot], `a pick in ${slot}`);
  await closeDrawer(page);
  return id;
}

const dialog = (page: Page) => page.getByRole("dialog");

test.describe("saved builds and sharing", () => {
  test("save, rename, reload, restore, and compare two builds", async ({
    page,
  }, info) => {
    await openConfigurator(page);
    const stock = await snap(page);
    const optic = await fitFirst(page, "Optics", "optic");
    await expect.poll(async () => (await snap(page)).picks.optic).toBe(optic);
    const withOptic = await snap(page);

    // save
    await headerAction(page, info, "save");
    await expect(dialog(page)).toBeVisible();
    await expect(
      dialog(page).getByText(/Kept in this browser only/)
    ).toBeVisible();
    await dialog(page).getByRole("button", { name: "Save build" }).click();
    await expect(dialog(page).getByText(/^Saved "/)).toBeVisible();
    await expect(dialog(page).getByText("Your builds (1)")).toBeVisible();

    // rename
    const oldName = await dialog(page)
      .getByRole("textbox", { name: "Save current build" })
      .inputValue();
    await dialog(page)
      .getByRole("button", { name: `Rename ${oldName}` })
      .click();
    await dialog(page)
      .getByRole("textbox", { name: "Build name" })
      .fill("Range day optic");
    await dialog(page).getByRole("button", { name: "Save name" }).click();
    await expect(
      dialog(page)
        .getByRole("listitem")
        .getByText("Range day optic", { exact: true })
    ).toBeVisible();

    // a second, different build
    await dialog(page).getByRole("button", { name: "Close" }).click();
    await expect(dialog(page)).toHaveCount(0);
    const barrel = await fitFirst(page, "Barrel", "barrel");
    expect((await snap(page)).picks.barrel).toBe(barrel);
    await headerAction(page, info, "save");
    await dialog(page)
      .getByRole("textbox", { name: "Save current build" })
      .fill("Second build");
    await dialog(page).getByRole("button", { name: "Save build" }).click();
    await expect(dialog(page).getByText("Your builds (2)")).toBeVisible();

    // compare the two
    await dialog(page)
      .locator("#gs-cmp-a")
      .selectOption({ label: "Range day optic" });
    await dialog(page)
      .locator("#gs-cmp-b")
      .selectOption({ label: "Second build" });
    await expect(dialog(page).getByText(/\d+ differences?\./)).toBeVisible();
    await expect(dialog(page).getByText(/sample prices/i)).toBeVisible();
    await dialog(page).getByRole("button", { name: "Close" }).click();

    // reload: the library survives, and restoring brings the build back
    await page.reload();
    await waitReady(page);
    // each profile now reopens its own last build, so a reload may bring the optic back; Open must still work
    void stock;
    await headerAction(page, info, "saved");
    await expect(
      dialog(page)
        .getByRole("listitem")
        .getByText("Range day optic", { exact: true })
    ).toBeVisible();
    await expect(dialog(page).getByText("Your builds (2)")).toBeVisible();
    await dialog(page)
      .getByRole("listitem")
      .filter({ hasText: "Range day optic" })
      .getByRole("button", { name: "Open" })
      .click();
    await expect(dialog(page)).toHaveCount(0);
    await expect
      .poll(async () => (await snap(page)).code, { timeout: 60_000 })
      .toBe(withOptic.code);
    expect((await snap(page)).picks.optic).toBe(optic);
  });

  test("deleting a saved build asks first", async ({ page }, info) => {
    await openConfigurator(page);
    await headerAction(page, info, "save");
    await dialog(page).getByRole("button", { name: "Save build" }).click();
    await expect(dialog(page).getByText("Your builds (1)")).toBeVisible();
    await dialog(page).getByRole("button", { name: "Delete" }).first().click();
    await expect(dialog(page).getByText(/This cannot be undone/)).toBeVisible();
    await dialog(page)
      .getByRole("group")
      .getByRole("button", { name: "Delete" })
      .or(
        dialog(page).getByRole("button", { name: "Delete", exact: true }).last()
      )
      .last()
      .click();
    await expect(dialog(page).getByText("No saved builds yet")).toBeVisible();
  });

  test("the share link reproduces the build in a fresh browser context", async ({
    page,
    browser,
  }, info) => {
    await openConfigurator(page);
    const optic = await fitFirst(page, "Optics", "optic");
    const barrel = await fitFirst(page, "Barrel", "barrel");
    const mine = await snap(page);
    expect(mine.picks.optic).toBe(optic);

    await headerAction(page, info, "share");
    const dlg = dialog(page);
    await expect(dlg.getByText("Share this build")).toBeVisible();
    const link = await dlg.locator("input").first().inputValue();
    expect(link).toContain("/configurator?build=");
    await expect(
      dlg.getByText(mine.code, { exact: false }).first()
    ).toBeVisible();
    await expect(dlg.getByText(/Nothing is stored on a server/)).toBeVisible();

    const ctx = await browser.newContext({
      viewport: page.viewportSize() ?? undefined,
    });
    const other = await ctx.newPage();
    const issues = trackErrors(other);
    await markTourSeen(other);
    await other.goto(`${link}${link.includes("?") ? "&" : "?"}q=lite`);
    await waitReady(other);
    const theirs = await snap(other);
    expect(theirs.code).toBe(mine.code);
    expect(theirs.picks.optic).toBe(optic);
    expect(theirs.picks.barrel).toBe(barrel);
    expect(issues).toEqual([]);
    await ctx.close();
  });

  for (const [label, code] of [
    ["garbage", "zzz-not-a-build"],
    ["unknown platform", "nosuchplatform;fa=x"],
    [
      "unknown firearm and part",
      "ar15;fa=does-not-exist;barrel=nope;optic=%00%00",
    ],
    ["script-looking", encodeURIComponent("<img src=x onerror=alert(1)>")],
    ["very long", `ar15;${"a=b;".repeat(3000)}`],
  ] as const) {
    // the parser does not depend on layout: all but one case run on the desktop project only
    const tag = label === "unknown firearm and part" ? [] : ["@layout-free"];
    test(
      `a malformed build code is refused without breaking the page (${label})`,
      {
        tag,
      },
      async ({ page }) => {
        const dialogs: string[] = [];
        page.on("dialog", (d) => {
          dialogs.push(d.message());
          void d.dismiss();
        });
        await page.goto(`/configurator?q=lite&build=${code}`);
        await waitReady(page);
        const s = await snap(page);
        expect(s.status).toBe("ready");
        expect(s.parts).toBeGreaterThan(0);
        // the page is usable afterwards
        await expect(page.getByText(/illustrative/i).first()).toBeVisible();
        expect(dialogs, "no script ran").toEqual([]);
        await expect(
          page.getByRole("alert").filter({ hasText: /error|went wrong|crash/i })
        ).toHaveCount(0);
      }
    );
  }

  test("a code opened from the store survives a round trip", async ({
    page,
  }) => {
    await openConfigurator(page);
    const a = await snap(page);
    await page.goto(`/configurator?q=lite&build=${encodeURIComponent(a.code)}`);
    await waitReady(page);
    expect((await snap(page)).code).toBe(a.code);
  });
});
