import type { Page } from "@playwright/test";
import {
  CATEGORY_NAV,
  catalog,
  closeDrawer,
  expect,
  headerAction,
  must,
  openSearch,
  PHONE_BAR,
  partsSettled,
  phoneBar,
  search,
  test,
  waitReady,
} from "./helpers";

const stat = (page: Page, label: string) =>
  page.getByText(label, { exact: true }).locator("..");

async function numberIn(page: Page, label: string): Promise<number> {
  const text = await stat(page, label).innerText();
  const m = text.replace(label, "").match(/[\d,]+/);
  expect(m, `a number next to "${label}" in "${text}"`).toBeTruthy();
  return Number(must(m, "a number")[0].replace(/,/g, ""));
}

test.describe("retailer dashboard", () => {
  test("loads, says it is a demo, and labels sample analytics and planned integrations", async ({
    page,
  }) => {
    await page.goto("/dashboard");
    await expect(
      page.getByText(/settings are saved in this browser only/i)
    ).toBeVisible();
    await expect(
      page
        .getByRole("heading", { name: /Retailer dashboard/i })
        .or(page.getByText("Retailer dashboard").first())
    ).toBeVisible();
    await expect(
      page.getByText("Sample data, not real customer activity")
    ).toBeVisible();
    await expect(
      page.getByText("SAMPLE DATA", { exact: false }).first()
    ).toBeVisible();
    await expect(page.getByText(/None of these work today/)).toBeVisible();
    // opening the analytics keeps the sample label next to the figures
    await page
      .getByRole("button", { name: "Show the sample analytics" })
      .click();
    await expect(page.getByText(/sample|invented/i).first()).toBeVisible();
    const analytics = page.getByText(/invented for the demo/i);
    await expect(analytics.first()).toBeVisible();
  });

  test("health figures are numbers that match the catalog API", async ({
    page,
  }) => {
    await page.goto("/dashboard");
    const all = await catalog(page);
    const researched = all.filter((f) => f.status === "researched").length;
    const listed = all.length - researched;
    await expect
      .poll(() => numberIn(page, "Firearms on file"), { timeout: 60_000 })
      .toBe(all.length);
    expect(await numberIn(page, "Researched with sources")).toBe(researched);
    expect(await numberIn(page, "Listed by name only")).toBe(listed);
    expect(await numberIn(page, "Makers")).toBe(
      new Set(all.map((f) => f.brand)).size
    );
    expect(await numberIn(page, "Model lines")).toBe(
      new Set(all.map((f) => `${f.brand}|${f.family}`)).size
    );
    await expect(
      page.getByText(
        `${all.length} of ${all.length} firearms visible to customers`
      )
    ).toBeVisible();
    // every statistic tile is a finite number, none is NaN / undefined
    const body = await page.locator("main, body").first().innerText();
    expect(body).not.toMatch(/\bNaN\b|\bundefined\b|\bnull\b|\[object/);
    // retailer count: "N of M" with M equal to the API's registry
    const retailers = (
      await (await page.request.get("/api/catalog/retailers")).json()
    ).retailers as { id: string }[];
    await expect(
      page.getByText(new RegExp(`of ${retailers.length}\\b`)).first()
    ).toBeVisible();
  });

  test("store name and accent colour show in the configurator header", async ({
    page,
  }) => {
    await page.goto("/dashboard");
    const name = page.getByRole("textbox", { name: "Store name" });
    await name.fill("Main Street Arms");
    await page.getByRole("button", { name: "Green #3ddc97" }).click();
    await expect(
      page.getByRole("button", { name: "Green #3ddc97" })
    ).toHaveAttribute("aria-pressed", "true");
    const stored = await page.evaluate(() =>
      JSON.parse(localStorage.getItem("gunsemble:tenant") ?? "{}")
    );
    expect(stored.storeName).toBe("Main Street Arms");
    expect(stored.accent.toLowerCase()).toBe("#3ddc97");

    await page.goto("/configurator?q=lite");
    await waitReady(page);
    const accent = await page.evaluate(() => {
      const el = document.querySelector<HTMLElement>('[style*="--gs-accent"]');
      return el ? el.style.getPropertyValue("--gs-accent") : null;
    });
    expect(accent?.toLowerCase()).toBe("#3ddc97");
    await expect(
      page.getByText("Main Street Arms").first(),
      "store name shown in the configurator"
    ).toBeVisible();
    // and on the landing page
    await page.goto("/?q=lite");
    await expect(page.getByText("Main Street Arms").first()).toBeVisible();
  });

  test("an empty store name is refused rather than saved", async ({ page }) => {
    await page.goto("/dashboard");
    const name = page.getByRole("textbox", { name: "Store name" });
    await name.fill("Corner Store");
    await name.fill("");
    await expect(name).toHaveAttribute("aria-invalid", "true");
    const stored = await page.evaluate(() =>
      JSON.parse(localStorage.getItem("gunsemble:tenant") ?? "{}")
    );
    expect(stored.storeName).toBe("Corner Store");
  });

  test("hiding a firearm removes it from the configurator's browser and search", async ({
    page,
  }, info) => {
    await page.goto("/dashboard");
    const all = await catalog(page);
    const target = must(
      all.find((f) => f.id === "glock-19-gen5-mos"),
      "glock-19-gen5-mos"
    );
    await page
      .getByRole("searchbox", { name: /Filter firearms by maker, model/ })
      .fill(`${target.model}`);
    const toggle = page.getByRole("switch", {
      name: `Show ${target.brand} ${target.model} to customers`,
    });
    await expect(toggle).toBeVisible();
    await expect(toggle).toBeChecked();
    await toggle.click();
    await expect(toggle).not.toBeChecked();
    await expect(
      page.getByText(
        `${all.length - 1} of ${all.length} firearms visible to customers`
      )
    ).toBeVisible();

    await page.goto("/configurator?q=lite");
    await waitReady(page);
    const list = await search(page, info, "glock 19 gen5 mos");
    await expect(
      list
        .getByRole("group", { name: /firearms/i })
        .getByRole("option", { name: /G19 Gen5 MOS/ })
    ).toHaveCount(0);
    await partsSettled(page);
    // the rest of the Glock 19 line is still there
    const list2 = await search(page, info, "glock 19 gen5");
    await expect(
      list2.getByRole("option", { name: /^Glock G19 Gen5 Striker/ }).first()
    ).toBeVisible();
    await expect(
      list2.getByRole("option", { name: /G19 Gen5 MOS Striker/ })
    ).toHaveCount(0);
    // and out of the browser
    await (await openSearch(page, info)).fill("");
    if (info.project.name === "phone") {
      await page.keyboard.press("Escape");
      await closeDrawer(page);
      await expect(PHONE_BAR(page)).toBeVisible();
      await phoneBar(page, "Firearm");
    } else
      await CATEGORY_NAV(page)
        .getByRole("button", { name: "Firearm", exact: true })
        .click();
    const panel = page.getByRole("region", { name: "Choose a firearm" });
    await panel
      .getByRole("textbox", { name: "Filter firearms" })
      .fill("G19 Gen5 MOS");
    await expect(panel.getByText(/No firearms match|matches/)).toBeVisible();
    await expect(
      panel.getByRole("button", { name: /^(Glock\s*)?G19 Gen5 MOS\b/ })
    ).toHaveCount(0);
  });

  test("bulk hide of listed models asks first, then confirms, and the configurator follows", async ({
    page,
  }, info) => {
    await page.goto("/dashboard");
    const all = await catalog(page);
    const listed = all.filter((f) => f.status === "listed");
    await page.getByRole("button", { name: /^Bulk actions/ }).click();
    const hideListed = page.getByRole("button", {
      name: `Hide every listed model (${listed.length})`,
    });
    await expect(hideListed).toBeVisible();
    await expect(
      page.getByRole("button", { name: /^Show all \(0\)/ })
    ).toBeDisabled();
    await hideListed.click();
    const confirm = page.getByRole("alertdialog", {
      name: "Confirm bulk change",
    });
    await expect(confirm).toContainText(`Hide ${listed.length} listed models`);
    await expect(confirm).toContainText(/Researched models are not changed/);
    // cancel changes nothing
    await confirm.getByRole("button", { name: "Cancel" }).click();
    await expect(
      page.getByText(
        `${all.length} of ${all.length} firearms visible to customers`
      )
    ).toBeVisible();
    await hideListed.click();
    await page
      .getByRole("alertdialog")
      .getByRole("button", { name: `Hide ${listed.length}` })
      .click();
    await expect(
      page.getByText(
        `${all.length - listed.length} of ${all.length} firearms visible to customers`
      )
    ).toBeVisible();
    // the catalog health figures still describe the whole catalog
    expect(await numberIn(page, "Firearms on file")).toBe(all.length);

    await page.goto("/configurator?q=lite");
    await waitReady(page);
    const list = await search(page, info, "benelli m4");
    await expect(
      list.getByRole("option", { name: /Benelli M4 Tactical/ }).first()
    ).toBeVisible();
    await expect(list.getByText(/not yet researched/i)).toHaveCount(0);
    await partsSettled(page);

    // show all again
    await page.goto("/dashboard");
    await page.getByRole("button", { name: /^Bulk actions/ }).click();
    await page.getByRole("button", { name: /^Show all \(/ }).click();
    await page
      .getByRole("alertdialog")
      .getByRole("button", { name: /^Show \d+/ })
      .click();
    await expect(
      page.getByText(
        `${all.length} of ${all.length} firearms visible to customers`
      )
    ).toBeVisible();
  });

  test("reaching the dashboard from the configurator and back keeps the configurator usable", async ({
    page,
  }, info) => {
    await page.goto("/configurator?q=lite");
    await waitReady(page);
    await headerAction(page, info, "dashboard");
    await page.waitForURL(/\/dashboard/);
    await page.getByRole("link", { name: "Configurator" }).first().click();
    await page.waitForURL(/\/configurator/);
    await waitReady(page);
    await openSearch(page, info);
  });
});
