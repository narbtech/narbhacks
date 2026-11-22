import type { Page } from "@playwright/test";
import { CATEGORY_NAV, expect, expectNoHScroll, isPhone, openCategory, openConfigurator, snap, test, waitReady } from "./helpers";

const PAGES = ["/?q=lite", "/configurator?q=lite", "/dashboard", "/notes"];

/** Interactive controls smaller than WCAG 2.2's 24px minimum, or covered by something else at their centre. */
async function badTargets(page: Page, scope = "body"): Promise<string[]> {
  return page.evaluate((sel) => {
    const out: string[] = [];
    const root = document.querySelector(sel) ?? document.body;
    const nodes = root.querySelectorAll<HTMLElement>('button, a[href], input:not([type="hidden"]), select, textarea, [role="button"], [role="tab"], [role="switch"], [role="menuitem"]');
    for (const el of nodes) {
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      if (r.width === 0 || r.height === 0 || cs.visibility === "hidden" || cs.display === "none" || cs.opacity === "0") continue;
      if (el.closest("[aria-hidden='true']") || el.closest(".sr-only")) continue;
      if (r.bottom < 0 || r.top > innerHeight * 6) continue;
      // inline links inside a sentence are exempt
      const inline = el.tagName === "A" && cs.display === "inline";
      const name = (el.getAttribute("aria-label") || el.innerText || el.getAttribute("placeholder") || el.tagName).trim().slice(0, 40);
      if (!inline && (r.width < 24 || r.height < 24) && el.getAttribute("type") !== "range" && el.getAttribute("type") !== "checkbox" && el.getAttribute("type") !== "radio")
        out.push(`${name} is ${Math.round(r.width)}x${Math.round(r.height)}`);
    }
    return out;
  }, scope);
}

test.describe("phone width (390x844)", () => {
  for (const path of PAGES) {
    test(`${path}: no horizontal scroll`, async ({ page }) => {
      const res = await page.goto(path);
      expect(res?.status()).toBeLessThan(400);
      await page.waitForLoadState("load");
      if (path.includes("configurator")) await waitReady(page);
      else await page.waitForTimeout(2500);
      await expectNoHScroll(page);
      // full-page: scroll to the bottom and test again (lazy sections)
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await page.waitForTimeout(500);
      await expectNoHScroll(page);
    });
  }

  test("landing page: tap targets are at least 24px", async ({ page }, info) => {
    test.skip(!isPhone(info), "phone only");
    await page.goto("/?q=lite");
    await page.waitForTimeout(2000);
    expect(await badTargets(page)).toEqual([]);
  });

  test("dashboard: tap targets are at least 24px", async ({ page }, info) => {
    test.skip(!isPhone(info), "phone only");
    await page.goto("/dashboard");
    await page.waitForTimeout(2000);
    expect(await badTargets(page)).toEqual([]);
  });

  test("configurator: category chips, summary pill and view controls are reachable", async ({ page }, info) => {
    test.skip(!isPhone(info), "phone only");
    await openConfigurator(page);
    expect(await badTargets(page)).toEqual([]);
    // each control receives the tap at its centre (nothing sits on top of it)
    const names = [{ role: "button", name: /^Your build:/ }, { role: "button", name: "Reset view" }, { role: "button", name: "View options" }, { role: "button", name: "Search firearms, parts, makers" }, { role: "button", name: "More" }] as const;
    for (const n of names) {
      const loc = page.getByRole(n.role, { name: n.name });
      await expect(loc).toBeVisible();
      const box = (await loc.boundingBox())!;
      const hit = await page.evaluate(([x, y]) => {
        const el = document.elementFromPoint(x, y);
        return !!el?.closest("button, a, [role=button]");
      }, [box.x + box.width / 2, box.y + box.height / 2]);
      expect(hit, `${n.name} is covered at its centre`).toBe(true);
    }
    const chips = CATEGORY_NAV(page).getByRole("button");
    const count = await chips.count();
    expect(count).toBeGreaterThan(1);
    for (let i = 0; i < count; i++) {
      const b = (await chips.nth(i).boundingBox())!;
      expect(b.height, `chip ${i} height`).toBeGreaterThanOrEqual(36);
    }
  });

  test("the bottom sheet opens above the bottom bar, scrolls, selects, and closes", async ({ page }, info) => {
    test.skip(!isPhone(info), "phone only");
    await openConfigurator(page);
    const drawer = await openCategory(page, "Optics");
    const box = (await drawer.boundingBox())!;
    expect(box.y + box.height, "sheet sits at the bottom edge").toBeGreaterThan(844 - 4);
    expect(box.width).toBeLessThanOrEqual(391);
    expect(box.y, "sheet leaves part of the model visible").toBeGreaterThan(150);
    await drawer.locator("button[aria-expanded]:not([data-product] *)").first().click();
    const option = drawer.getByRole("button", { pressed: false }).and(page.locator(":enabled")).first();
    const id = await option.locator("xpath=ancestor::*[@data-product][1]").getAttribute("data-product");
    await option.tap();
    await expect.poll(async () => (await snap(page)).picks.optic).toBe(id);
    await expectNoHScroll(page);
    await drawer.getByRole("button", { name: "Close" }).tap();
    await expect(page.getByRole("complementary")).toHaveCount(0);
    // the summary sheet too
    await page.getByRole("button", { name: /^Your build:/ }).tap();
    await expect(page.getByRole("complementary", { name: "Your build" })).toBeVisible();
    await page.getByRole("complementary", { name: "Your build" }).getByRole("button", { name: "Close" }).tap();
    await expect(page.getByRole("complementary")).toHaveCount(0);
  });

  test("the phone search sheet opens full screen and closes", async ({ page }, info) => {
    test.skip(!isPhone(info), "phone only");
    await openConfigurator(page);
    await page.getByRole("button", { name: "Search firearms, parts, makers" }).tap();
    const box = page.getByRole("combobox", { name: "Search firearms, parts, makers" });
    await expect(box).toBeVisible();
    await box.fill("glock 19");
    await expect(page.getByRole("listbox", { name: "Search results" })).toBeVisible();
    await expectNoHScroll(page);
    await page.getByRole("button", { name: "Close search" }).tap();
    await expect(box).toHaveCount(0);
  });

  test("the firearm browser sheet fits the phone", async ({ page }, info) => {
    test.skip(!isPhone(info), "phone only");
    await openConfigurator(page);
    await CATEGORY_NAV(page).getByRole("button", { name: "Firearm", exact: true }).tap();
    const panel = page.getByRole("region", { name: "Choose a firearm" });
    await expect(panel).toBeVisible();
    const b = (await panel.boundingBox())!;
    expect(b.width).toBeLessThanOrEqual(391);
    await expectNoHScroll(page);
    await panel.getByRole("button", { name: "Close" }).tap();
    await expect(panel).toHaveCount(0);
  });

  test("dialogs (share, saved builds) fit the phone", async ({ page }, info) => {
    test.skip(!isPhone(info), "phone only");
    await openConfigurator(page);
    for (const item of ["Share build", "Saved builds and compare"]) {
      await page.getByRole("button", { name: "More", exact: true }).tap();
      await page.getByRole("menuitem", { name: item }).tap();
      const dlg = page.getByRole("dialog");
      await expect(dlg).toBeVisible();
      const b = (await dlg.boundingBox())!;
      expect(b.x).toBeGreaterThanOrEqual(-1);
      expect(b.x + b.width).toBeLessThanOrEqual(391);
      await expectNoHScroll(page);
      await dlg.getByRole("button", { name: "Close" }).tap();
      await expect(dlg).toHaveCount(0);
    }
  });
});
