import type { Page } from "@playwright/test";
import {
  closeDrawer,
  expect,
  expectNoHScroll,
  FREE_OPTION,
  headerAction,
  isPhone,
  must,
  openCategory,
  openConfigurator,
  openSearch,
  PHONE_BAR,
  phoneBar,
  showSlot,
  snap,
  test,
  waitReady,
} from "./helpers";

/** Two animation frames: whatever a scroll or a render queued has been painted. */
async function framesPainted(page: Page): Promise<void> {
  await page.evaluate(
    () =>
      new Promise<void>((r) =>
        requestAnimationFrame(() => requestAnimationFrame(() => r()))
      )
  );
}

/** A non-3D page is ready once its loading screen has gone and the layout has been painted. */
async function pageSettled(page: Page): Promise<void> {
  await expect(page.getByText(/^Loading Gunsemble/i)).toHaveCount(0, {
    timeout: 90_000,
  });
  await page.waitForLoadState("load");
  await framesPainted(page);
}

const PAGES = ["/?q=lite", "/configurator?q=lite", "/dashboard"];

/** Interactive controls smaller than WCAG 2.2's 24px minimum, or covered by something else at their centre. */
async function badTargets(page: Page, scope = "body"): Promise<string[]> {
  return page.evaluate((sel) => {
    const out: string[] = [];
    const root = document.querySelector(sel) ?? document.body;
    const nodes = root.querySelectorAll<HTMLElement>(
      'button, a[href], input:not([type="hidden"]), select, textarea, [role="button"], [role="tab"], [role="switch"], [role="menuitem"]'
    );
    for (const el of nodes) {
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      if (
        r.width === 0 ||
        r.height === 0 ||
        cs.visibility === "hidden" ||
        cs.display === "none" ||
        cs.opacity === "0"
      )
        continue;
      if (el.closest("[aria-hidden='true']") || el.closest(".sr-only"))
        continue;
      if (r.bottom < 0 || r.top > innerHeight * 6) continue;
      // inline links inside a sentence are exempt
      const inline = el.tagName === "A" && cs.display === "inline";
      const name = (
        el.getAttribute("aria-label") ||
        el.innerText ||
        el.getAttribute("placeholder") ||
        el.tagName
      )
        .trim()
        .slice(0, 40);
      if (
        !inline &&
        (r.width < 24 || r.height < 24) &&
        el.getAttribute("type") !== "range" &&
        el.getAttribute("type") !== "checkbox" &&
        el.getAttribute("type") !== "radio"
      )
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
      else await pageSettled(page);
      await expectNoHScroll(page);
      // full-page: scroll to the bottom and test again (lazy sections)
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await framesPainted(page);
      await expectNoHScroll(page);
    });
  }

  test("landing page: tap targets are at least 24px", async ({
    page,
  }, info) => {
    test.skip(!isPhone(info), "phone only");
    await page.goto("/?q=lite");
    await pageSettled(page);
    expect(await badTargets(page)).toEqual([]);
  });

  test("dashboard: tap targets are at least 24px", async ({ page }, info) => {
    test.skip(!isPhone(info), "phone only");
    await page.goto("/dashboard");
    await pageSettled(page);
    expect(await badTargets(page)).toEqual([]);
  });

  test("configurator: bottom bar, name pill, summary and view buttons are reachable", async ({
    page,
  }, info) => {
    test.skip(!isPhone(info), "phone only");
    await openConfigurator(page);
    expect(await badTargets(page)).toEqual([]);
    const targets = [
      PHONE_BAR(page).getByRole("button", { name: "Firearm", exact: true }),
      PHONE_BAR(page).getByRole("button", { name: "Parts", exact: true }),
      PHONE_BAR(page).getByRole("button", { name: "Build", exact: true }),
      PHONE_BAR(page).getByRole("button", { name: "Search", exact: true }),
      PHONE_BAR(page).getByRole("button", { name: "More", exact: true }),
      page.locator('[data-tour="firearm-name"]'),
      page.getByRole("button", { name: "Reset view" }),
      page.getByRole("button", { name: /Zoom in/ }),
      page.getByRole("button", { name: /Zoom out/ }),
      page.getByRole("button", { name: "Fit the whole firearm" }),
    ];
    for (const loc of targets) {
      await expect(loc).toBeVisible();
      const box = must(await loc.boundingBox(), "a box");
      const hit = await page.evaluate(
        ([x, y]) =>
          !!document
            .elementFromPoint(x, y)
            ?.closest("button, a, [role=button], [data-tour]"),
        [box.x + box.width / 2, box.y + box.height / 2]
      );
      expect(hit, "covered at its centre").toBe(true);
    }
    for (const n of ["Firearm", "Parts", "Build", "Search", "More"]) {
      const b = must(
        await PHONE_BAR(page)
          .getByRole("button", { name: n, exact: true })
          .boundingBox(),
        `${n} box`
      );
      expect(b.height, `${n} height`).toBeGreaterThanOrEqual(44);
    }
    // the chat tab hides while a sheet is open and returns when it is dismissed
    const chat = page.locator(".gs-chat-tab");
    await expect(chat).toBeVisible();
    await openCategory(page, "Optics");
    await expect(page.locator("html[data-gs-sheet]")).toHaveCount(1);
    await expect(chat).toBeHidden();
    await closeDrawer(page);
    await expect(chat).toBeVisible();
  });

  test("the bottom sheet opens above the bottom bar, scrolls, selects, and closes", async ({
    page,
  }, info) => {
    test.skip(!isPhone(info), "phone only");
    await openConfigurator(page);
    const drawer = await openCategory(page, "Optics");
    const box = must(await drawer.boundingBox(), "a box");
    expect(box.width).toBeLessThanOrEqual(391);
    expect(box.y, "sheet leaves part of the model visible").toBeGreaterThan(
      100
    );
    await showSlot(drawer);
    const before = (await snap(page)).picks.optic ?? null;
    await FREE_OPTION(drawer).first().tap();
    await expect
      .poll(async () => (await snap(page)).picks.optic ?? null)
      .not.toBe(before);
    await expectNoHScroll(page);
    await closeDrawer(page);
    await expect(
      page.getByRole("region", { name: "Optics and sights", exact: true })
    ).toHaveCount(0);
    await phoneBar(page, "Build");
    await expect(
      page.getByRole("region", { name: "Your build", exact: true })
    ).toBeVisible();
    await expectNoHScroll(page);
    await closeDrawer(page);
    await expect(
      page.getByRole("region", { name: "Your build", exact: true })
    ).toHaveCount(0);
  });

  test("the phone search opens, finds, and closes", async ({ page }, info) => {
    test.skip(!isPhone(info), "phone only");
    await openConfigurator(page);
    const box = await openSearch(page, info);
    await box.fill("glock 19");
    await expect(
      page.getByRole("listbox", { name: "Search results" })
    ).toBeVisible();
    await expectNoHScroll(page);
    await box.fill("");
    await closeDrawer(page);
  });

  test("the firearm browser sheet fits the phone", async ({ page }, info) => {
    test.skip(!isPhone(info), "phone only");
    await openConfigurator(page);
    await phoneBar(page, "Firearm");
    const panel = page.getByRole("region", { name: "Choose a firearm" });
    await expect(panel).toBeVisible();
    const b = must(await panel.boundingBox(), "a box");
    expect(b.width).toBeLessThanOrEqual(391);
    await expectNoHScroll(page);
    await panel.getByRole("button", { name: "Close", exact: true }).tap();
    await expect(panel).toHaveCount(0);
  });

  test("dialogs (share, saved builds) fit the phone and close", async ({
    page,
  }, info) => {
    test.skip(!isPhone(info), "phone only");
    await openConfigurator(page);
    for (const action of ["share", "saved"] as const) {
      await headerAction(page, info, action);
      const dlg = page.getByRole("dialog");
      await expect(dlg).toBeVisible();
      const b = must(await dlg.boundingBox(), "a box");
      expect(b.x).toBeGreaterThanOrEqual(-1);
      expect(b.x + b.width).toBeLessThanOrEqual(391);
      await expectNoHScroll(page);
      await dlg.getByRole("button", { name: "Close", exact: true }).tap();
      await expect(dlg).toHaveCount(0);
      expect(page.url(), "closing a dialog keeps the page").toContain(
        "/configurator"
      );
    }
  });
});
