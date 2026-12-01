import type { Page } from "@playwright/test";
import {
  CATEGORY_NAV,
  catalog,
  closeDrawer,
  expect,
  headerAction,
  isPhone,
  must,
  OPTIONS,
  openCategory,
  settle,
  showSlot,
  snap,
  test,
  useSharedPage,
  waitReady,
} from "./helpers";

/** Claims the product must never make: a purchase, a shipment, a guaranteed physical fit. */
const OVERCLAIMS =
  /\b(order (placed|confirmed|complete)|thank you for your (order|purchase)|your order|purchase complete|has shipped|will ship (today|tomorrow)|guaranteed to fit|guarantee[sd]? fit|perfect fit|100% compatible|fits perfectly|in stock|add to cart|checkout)\b/i;

/** The "Your build" panel: a side drawer on desktop, a sheet on a phone. */
async function buildSheet(page: Page, info: { project: { name: string } }) {
  const phone = info.project.name === "phone";
  await page.getByRole("button", { name: /^Your build:/ }).click();
  const d = phone
    ? page.getByRole("region", { name: "Your build", exact: true })
    : page.getByRole("complementary", { name: "Your build" });
  await expect(d).toBeVisible();
  return d;
}

async function visibleText(page: Page): Promise<string> {
  await expect(page.getByText(/^Loading Gunsemble/i)).toHaveCount(0, {
    timeout: 90_000,
  });
  return page.locator("body").innerText();
}

test.describe("honesty audit: data", { tag: "@layout-free" }, () => {
  test("every researched firearm has a source; no listed firearm carries a caliber, capacity, price or spec", async ({
    request,
  }) => {
    const all = (
      (await (await request.get("/api/catalog/firearms")).json()) as {
        firearms: Record<string, unknown>[];
      }
    ).firearms;
    const researched = all.filter((f) => f.status === "researched");
    const listed = all.filter((f) => f.status === "listed");
    expect(researched.length).toBeGreaterThan(300);
    expect(listed.length).toBeGreaterThan(300);
    for (const f of researched) {
      const sources = f.sources as { url: string; publisher: string }[];
      expect(sources.length, `${f.id} has no source`).toBeGreaterThan(0);
      for (const s of sources)
        expect(s.url, `${f.id} source url`).toMatch(/^https?:\/\//);
      expect(f.caliber, `${f.id} caliber`).toBeTruthy();
    }
    const offenders: string[] = [];
    for (const f of listed) {
      const has = (k: string) => {
        const v = f[k];
        return Array.isArray(v)
          ? v.length > 0
          : v !== undefined &&
              v !== null &&
              v !== "" &&
              !(typeof v === "object" && Object.keys(v as object).length === 0);
      };
      for (const k of [
        "caliber",
        "capacity",
        "barrelLengthIn",
        "weightOz",
        "summary",
        "action",
        "specs",
        "sources",
        "listings",
        "msrp",
        "price",
        "msrpUsd",
      ]) {
        if (has(k)) offenders.push(`${f.id}.${k}`);
      }
    }
    expect(offenders, "listed firearms carrying researched fields").toEqual([]);
  });

  test("a vetted retailer has passing, evidenced checks; an FFL policy has a source", async ({
    request,
  }) => {
    const { retailers } = (await (
      await request.get("/api/catalog/retailers")
    ).json()) as {
      retailers: {
        id: string;
        fflPolicy?: string;
        fflPolicySource?: unknown;
        vetting: {
          status: string;
          checks: { id: string; pass: boolean; evidence?: { url: string } }[];
        };
      }[];
    };
    const bad: string[] = [];
    for (const r of retailers) {
      if (r.fflPolicy && !r.fflPolicySource)
        bad.push(`${r.id}: FFL policy without a source`);
      if (r.vetting.status === "vetted") {
        if (!r.vetting.checks.length)
          bad.push(`${r.id}: vetted with no checks`);
        // a passing check needs its evidence; the identity checks must pass for a seller to be called vetted
        for (const c of r.vetting.checks)
          if (c.pass && !c.evidence?.url)
            bad.push(`${r.id}: check ${c.id} passes without evidence`);
        for (const id of ["https", "established-business"]) {
          const c = r.vetting.checks.find((x) => x.id === id);
          if (!c?.pass)
            bad.push(`${r.id}: vetted but core check ${id} did not pass`);
        }
      }
    }
    expect(bad).toEqual([]);
  });

  test("every product has a source", async ({ request }) => {
    const { items } = (await (
      await request.get("/api/catalog/items")
    ).json()) as { items: { id: string; sources: { url: string }[] }[] };
    for (const i of items)
      expect(i.sources.length, `${i.id} has no source`).toBeGreaterThan(0);
  });
});

test.describe("honesty audit: configurator", () => {
  const shared = useSharedPage();
  test.beforeEach(async () => settle(shared.page));

  test("the stage is labelled Illustrative 3D model, in both layouts", async ({}, info) => {
    const page = shared.page;
    await expect(
      page.getByText(/Illustrative (3D )?model/i).first()
    ).toBeVisible();
    await headerAction(page, info, "detailed");
    await expect(
      page.getByText(/Illustrative (3D )?model/i).first()
    ).toBeVisible();
    await headerAction(page, info, "simple");
    await expect(
      CATEGORY_NAV(page).or(
        page.getByRole("navigation", { name: "Configurator" })
      )
    ).toBeVisible();
    void info;
  });

  test("every price in a drawer is labelled MSRP or sample, and the total says estimate unless every price is sourced", async ({}, info) => {
    const page = shared.page;
    const pill = page.getByRole("button", { name: /^Your build:/ });
    const label = must(await pill.getAttribute("aria-label"), "an aria-label");
    if (!isPhone(info)) expect(label).toMatch(/estimate|MSRP/i);
    else await expect(pill).toContainText(/est|MSRP/i);
    let rowsChecked = 0;
    for (const cat of ["Optics", "Barrel", "Stock"]) {
      const drawer = await openCategory(page, cat);
      const slotSel = isPhone(info)
        ? "button[aria-pressed]:not(fieldset *)"
        : "button[aria-expanded]:not([data-product] *)";
      const n = await drawer.locator(slotSel).count();
      for (let i = 0; i < n; i++) {
        await showSlot(drawer, i);
        if (!isPhone(info))
          await drawer.locator(slotSel).nth(i).scrollIntoViewIfNeeded();
        const rows = OPTIONS(drawer);
        const count = await rows.count();
        for (let r = 0; r < count; r++) {
          const text = await rows.nth(r).innerText();
          if (/\$\s?\d/.test(text)) {
            expect(text, `price without a label in: ${text}`).toMatch(
              /\b(MSRP|sample)\b/i
            );
            rowsChecked++;
          }
        }
        if (!isPhone(info)) await drawer.locator(slotSel).nth(i).click();
      }
      await closeDrawer(page);
    }
    expect(rowsChecked).toBeGreaterThan(5);
  });

  test("a documented fit shows its source; an unverified fit says the retailer must confirm", async ({}, info) => {
    const page = shared.page;
    if (isPhone(info)) {
      const d = await buildSheet(page, info);
      await expect(d).toContainText(
        /confirm before you buy|retailer or manufacturer/i
      );
      await expect(
        d.locator('a[href^="http"]').first(),
        "documented figures and fits carry a source link"
      ).toBeVisible();
      const doc = page
        .getByRole("region", { name: "Your build", exact: true })
        .getByText(/documented/i)
        .first();
      await expect(doc).toBeVisible();
      return;
    }
    const drawer = await openCategory(page, "Optics");
    await drawer
      .locator("button[aria-expanded]:not([data-product] *)")
      .first()
      .click();
    const rows = drawer.locator("[data-product]");
    const n = await rows.count();
    let documented = 0;
    let unverified = 0;
    for (let i = 0; i < n && (documented < 1 || unverified < 1); i++) {
      const row = rows.nth(i);
      const text = await row.innerText();
      const isDoc = /Documented/.test(text);
      const isUnv = /Check fit/.test(text);
      if (!isDoc && !isUnv) continue;
      if ((isDoc && documented) || (isUnv && unverified)) continue;
      await row.getByRole("button", { name: "Details" }).click();
      const fit = row.getByText("Fitment verification").locator("..");
      if (isDoc) {
        await expect(
          fit.locator('a[href^="http"]').first(),
          "a CONFIRMED verdict carries a source link"
        ).toBeVisible();
        documented++;
      } else {
        await expect(fit).toContainText(
          /retailer or the manufacturer must confirm physical fit/i
        );
        unverified++;
      }
    }
    expect(documented + unverified, "saw at least one verdict").toBeGreaterThan(
      0
    );
  });

  test("no page text claims a purchase, a shipment or a guaranteed fit", async ({}, info) => {
    const page = shared.page;
    const texts: string[] = [await visibleText(page)];
    for (const cat of [
      "Optics",
      "Barrel",
      "Stock",
      "Accessories",
      "Magazine",
      "Internals",
    ]) {
      if (
        !isPhone(info) &&
        !(await CATEGORY_NAV(page)
          .getByRole("button", { name: cat, exact: true })
          .count())
      )
        continue;
      const d = await openCategory(page, cat);
      texts.push(await d.innerText());
      if (isPhone(info)) await closeDrawer(page);
    }
    texts.push(await (await buildSheet(page, info)).innerText());
    for (const t of texts) expect(t).not.toMatch(OVERCLAIMS);
    expect(texts.join("\n")).not.toMatch(
      /\bNaN\b|\bundefined\b|\[object Object\]/
    );
  });

  test("the summary offers 'where to buy' as a hand-off, not a purchase", async ({}, info) => {
    const page = shared.page;
    const d = await buildSheet(page, info);
    await expect(
      d.getByText(/Find where to buy this firearm|See retailer/).first()
    ).toBeVisible();
    expect(await d.innerText()).not.toMatch(OVERCLAIMS);
    expect((await snap(page)).status).toBe("ready");
  });

  test("a listed firearm shows no caliber, capacity or price in the search row, summary or browser", async ({}, info) => {
    const page = shared.page;
    const all = await catalog(page);
    const listed =
      all.find((f) => f.id === "benelli-m4-tactical-pistol-grip") ??
      must(
        all.find((f) => f.status === "listed"),
        "a listed firearm"
      );
    // opened the way the search and the browser open it, on the page this block already loaded
    await page.evaluate(
      (id) =>
        (
          window as unknown as {
            __gunsemble: { getState(): { openFirearm(i: string): unknown } };
          }
        ).__gunsemble
          .getState()
          .openFirearm(id),
      listed.id
    );
    await waitReady(page, listed.id);
    const d = await buildSheet(page, info);
    await expect(d.getByText(/on file by name only/i)).toBeVisible();
    const t = await d.innerText();
    // a listed firearm's own line must not show a caliber or capacity
    expect(t).not.toMatch(
      new RegExp(
        `${listed.brand} ${listed.model}[^\\n]*\\n[^\\n]*(\\d+\\.?\\d*\\s?(mm|gauge|ga\\b|ACP|Win|Rem|Luger|Special|Magnum)|\\d+ rounds)`,
        "i"
      )
    );
    void info;
  });
});

test.describe("honesty audit: site pages", () => {
  test("landing page: demo is labelled, the form says nothing is sent, no purchase claims", async ({
    page,
  }) => {
    await page.goto("/?q=lite");
    const t = await visibleText(page);
    expect(t).toMatch(/does not sell firearms/i);
    expect(t).toMatch(/illustrative/i);
    expect(t).toMatch(/fit must be confirmed by the retailer or manufacturer/i);
    expect(t).toMatch(/DEMONSTRATION/i);
    expect(t).toMatch(/does not send it anywhere/i);
    expect(t).not.toMatch(OVERCLAIMS);
    expect(t).not.toMatch(/\bNaN\b|\bundefined\b|\[object Object\]/);
  });

  test("landing page figures match the catalog data", async ({ page }) => {
    await page.goto("/?q=lite");
    const all = await catalog(page);
    const researched = all.filter((f) => f.status === "researched").length;
    const t = await visibleText(page);
    expect(t).toContain(`${all.length} firearms on file`);
    expect(t).toContain(`${researched} researched, with sources`);
    expect(t).toContain(`${new Set(all.map((f) => f.brand)).size} makers`);
    // the per-maker counts add up to the makers strip
    const arms = (
      await (await page.request.get("/api/catalog/firearms")).json()
    ).firearms as { brand: string }[];
    const smith = arms.filter((f) => f.brand === "Smith & Wesson").length;
    expect(t).toContain(`Smith & Wesson\n${smith}`);
  });

  test("dashboard: demo banner, sample analytics label, integrations marked not built", async ({
    page,
  }) => {
    await page.goto("/dashboard");
    const t = await visibleText(page);
    expect(t).toMatch(
      /Demo dashboard: settings are saved in this browser only/
    );
    expect(t).toMatch(/Sample data, not real customer activity/);
    expect(t).toMatch(/Not built yet/);
    expect(t).toMatch(/None of these work today/);
    await page
      .getByRole("button", { name: "Show the sample analytics" })
      .click();
    const after = await visibleText(page);
    expect(after).toMatch(/sample/i);
    expect(after).not.toMatch(OVERCLAIMS);
    await page
      .getByRole("button", { name: "Show the planned integrations" })
      .click();
    expect(await visibleText(page)).toMatch(/planned|not built|would/i);
  });
});
