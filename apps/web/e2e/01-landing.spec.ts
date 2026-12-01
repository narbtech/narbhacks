import type { Page } from "@playwright/test";
import { expect, isPhone, snap, test, waitReady } from "./helpers";

/** The hero search box; on a phone it opens from a button into a sheet. */
async function heroBox(page: Page) {
  const box = page.getByRole("combobox");
  if (isPhone(test.info()) && !(await box.isVisible()))
    await page.getByRole("button", { name: /^Search any firearm/ }).click();
  await expect(box).toBeVisible();
  return box;
}

test.describe("landing page", () => {
  test("loads with a header, hero, catalog figures and no console errors", async ({
    page,
  }) => {
    await page.goto("/?q=lite");
    await expect(
      page.getByRole("link", { name: "Launch Configurator" }).first()
    ).toBeVisible();
    if (isPhone(test.info()))
      await expect(
        page.getByRole("button", { name: /^Search any firearm/ })
      ).toBeVisible();
    else await expect(page.getByRole("combobox")).toBeVisible();
    await expect(page.getByText("Build It.").first()).toBeVisible();
    // catalog figures come from the data, and must match the API
    const list = (
      await (await page.request.get("/api/catalog/firearms")).json()
    ).firearms as { status: string; brand: string }[];
    const researched = list.filter((f) => f.status === "researched").length;
    const makers = new Set(list.map((f) => f.brand)).size;
    await expect(
      page.getByText(`${list.length} firearms on file`)
    ).toBeVisible();
    await expect(
      page.getByText(`${researched} researched, with sources`)
    ).toBeVisible();
    await expect(page.getByText(`${makers} makers`).first()).toBeVisible();
    // sections
    for (const t of [
      "How it works",
      "Compatibility you can trust",
      "AI-assisted discovery",
      "For retailers",
      "Request a demo",
    ]) {
      await expect(page.getByText(t, { exact: false }).first()).toBeAttached();
    }
    // give the live model a moment and make sure it did not crash the page
    await expect(page.locator("canvas").first()).toBeVisible({
      timeout: 120_000,
    });
    await expect(
      page.getByText("Illustrative model", { exact: false }).first()
    ).toBeVisible();
  });

  test("hero search finds glock 19 and opens it in the configurator", async ({
    page,
  }) => {
    await page.goto("/?q=lite");
    const box = await heroBox(page);
    await box.fill("glock 19");
    const list = page.getByRole("listbox", { name: "Matching firearms" });
    await expect(list).toBeVisible();
    const options = list.getByRole("option");
    await expect(options.first()).toContainText(/glock/i);
    await options.first().click();
    await page.waitForURL(/\/configurator/, { timeout: 60_000 });
    await waitReady(page);
    const s = await snap(page);
    expect(s.firearmId, "opened firearm").toMatch(/glock-19/);
    if (!isPhone(test.info()))
      await expect(
        page.getByRole("button", { name: /Glock .*Choose another firearm/ })
      ).toBeVisible();
  });

  test("hero search: Enter on a query opens the first match", async ({
    page,
  }) => {
    await page.goto("/?q=lite");
    const box = await heroBox(page);
    await box.fill("benelli m4");
    await expect(
      page
        .getByRole("listbox", { name: "Matching firearms" })
        .getByRole("option")
        .first()
    ).toBeVisible();
    await box.press("Enter");
    await page.waitForURL(/\/configurator/, { timeout: 60_000 });
    await waitReady(page);
    expect((await snap(page)).firearmId).toMatch(/benelli-m4/);
  });

  test("hero search with nothing found says so", async ({ page }) => {
    await page.goto("/?q=lite");
    await (await heroBox(page)).fill("zzqqxx");
    await expect(
      page
        .getByText(/no (firearm|match)|nothing|not found|couldn.t find/i)
        .first()
    ).toBeVisible();
  });

  test("Launch Configurator opens the configurator", async ({ page }) => {
    await page.goto("/?q=lite");
    await page
      .getByRole("link", { name: "Launch Configurator" })
      .first()
      .click();
    await page.waitForURL(/\/configurator/);
    await waitReady(page);
    expect((await snap(page)).status).toBe("ready");
  });

  test("the firearm switcher and Break it down slider work", async ({
    page,
  }) => {
    await page.goto("/?q=lite");
    await expect(page.locator("canvas").first()).toBeVisible({
      timeout: 120_000,
    });
    const label = page
      .getByText(/^FIG\. /i)
      .first()
      .locator("..");
    const before = await label.innerText();
    await page.getByRole("button", { name: /^Pistol:/ }).click();
    await expect(label).not.toHaveText(before, { timeout: 60_000 });
    await expect(label).toContainText(/glock/i);
    const slider = page.locator('input[type="range"]').first();
    await slider.fill("60");
    await expect(page.getByText("60%").first()).toBeVisible();
  });

  test("demo request validates and says nothing was sent", async ({ page }) => {
    const posts: string[] = [];
    page.on("request", (r) => {
      if (
        r.method() !== "GET" &&
        !r.url().includes("/_next/") &&
        !r.url().includes("__nextjs")
      )
        posts.push(`${r.method()} ${r.url()}`);
    });
    await page.goto("/?q=lite");
    const submit = page.getByRole("button", { name: "Request a demo" });
    await submit.scrollIntoViewIfNeeded();
    await submit.click();
    await expect(
      page.getByRole("textbox", { name: /your name/i })
    ).toHaveAttribute("aria-invalid", "true");
    await expect(
      page.getByRole("textbox", { name: /work email/i })
    ).toHaveAttribute("aria-invalid", "true");
    await expect(page.getByText(/Request not sent/i)).toHaveCount(0);

    await page
      .getByRole("textbox", { name: /your name/i })
      .fill("Pat Retailer");
    await page
      .getByRole("textbox", { name: /store or company/i })
      .fill("Main Street Arms");
    await page
      .getByRole("textbox", { name: /work email/i })
      .fill("not-an-email");
    await submit.click();
    await expect(
      page.getByRole("textbox", { name: /work email/i })
    ).toHaveAttribute("aria-invalid", "true");

    await page
      .getByRole("textbox", { name: /work email/i })
      .fill("pat@example.com");
    await submit.click();
    await expect(
      page.getByText("Request not sent: preview only")
    ).toBeVisible();
    await expect(page.getByText(/Nothing was sent/)).toBeVisible();
    expect(posts, "no network write on demo submit").toEqual([]);
    // never claims success
    await expect(
      page.getByText(
        /thank you|we.ll be in touch|request received|submitted successfully/i
      )
    ).toHaveCount(0);
  });
});
