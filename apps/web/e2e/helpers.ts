import {
  test as base,
  expect,
  type Locator,
  type Page,
  type TestInfo,
} from "@playwright/test";

/** Console noise that is not the application's: ignored by the error collector. */
const IGNORED = [
  /GPU stall/i,
  /React DevTools/i,
  /THREE\./,
  /deprecated/i,
  /Download the React DevTools/i,
  /\[HMR\]|webpack-hmr|hot-update|_next\/webpack/i,
];

/**
 * `test` with an automatic console watcher: any pageerror or console error from
 * the application fails the test when it ends.
 */
/** Collect application console errors and page errors from a page. */
export function trackErrors(page: Page): string[] {
  const issues: string[] = [];
  watchPage(page, issues);
  return issues;
}

function watchPage(page: Page, issues: string[]): void {
  page.on("pageerror", (e) => {
    const m = `pageerror: ${e.message}`;
    if (!IGNORED.some((r) => r.test(m))) issues.push(m);
  });
  page.on("console", (msg) => {
    if (msg.type() !== "error") return;
    const m = `console.error: ${msg.text()} @ ${msg.location().url}`;
    if (!IGNORED.some((r) => r.test(m))) issues.push(m);
  });
}

/** A value that must be present: throws a readable error instead of a non-null assertion. */
export function must<T>(value: T | null | undefined, what: string): T {
  if (value === null || value === undefined)
    throw new Error(`expected ${what}`);
  return value;
}

/** Mark the first-visit tutorial as seen for a page or context so it does not cover the interface. */
export async function markTourSeen(
  target: Page | import("@playwright/test").BrowserContext
): Promise<void> {
  await target.addInitScript(() => {
    try {
      window.localStorage.setItem(
        "gunsemble.tutorial.v1",
        JSON.stringify({ home: true, configurator: true })
      );
    } catch {
      /* storage blocked */
    }
  });
}

export const test = base.extend<{ issues: string[]; showTour: boolean }>({
  /** Set true with test.use({ showTour: true }) to see the first-visit tutorial; otherwise it is marked as seen. */
  showTour: [false, { option: true }],
  issues: [
    // Depends on the context, not the page: a test that never opens a page (request-only tests)
    // does not pay for one. Pages the test opens are watched as they appear.
    async ({ context, showTour }, use) => {
      const issues: string[] = [];
      context.on("page", (p) => watchPage(p, issues));
      // the Next.js dev indicator floats over the page and eats taps; it is not part of the application
      await context.addInitScript(() => {
        const css = "nextjs-portal{pointer-events:none!important}";
        const add = () => {
          const el = document.createElement("style");
          el.textContent = css;
          document.documentElement.appendChild(el);
        };
        if (document.documentElement) add();
        else document.addEventListener("DOMContentLoaded", add);
      });
      if (!showTour) await markTourSeen(context);
      await use(issues);
      expect(
        issues,
        "console errors / page errors from the application"
      ).toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };

export const READY_TIMEOUT = 150_000;

export function isPhone(info: TestInfo): boolean {
  return info.project.name === "phone";
}

/** Wait for the 3D page to be ready: store status, then a canvas. */
export async function waitReady(page: Page, firearmId?: string): Promise<void> {
  await page.waitForFunction(
    (id) => {
      const s = (window as unknown as G).__gunsemble?.getState();
      return (
        !!s &&
        s.status === "ready" &&
        !!s.build &&
        (!id || s.build.firearmId === id)
      );
    },
    firearmId,
    { timeout: READY_TIMEOUT }
  );
  await expect(page.locator("canvas").first()).toBeVisible({ timeout: 90_000 });
}

type G = {
  __gunsemble?: {
    getState(): {
      status: string;
      build: {
        firearmId: string | null;
        platform: string;
        picks: Record<string, string | null>;
      } | null;
      assembly: { parts: unknown[] };
      explode: number;
      def: {
        id: string;
        slots: { id: string; label: string; optional?: boolean }[];
      } | null;
      code(): string;
      openFirearm(id: string): unknown;
      setPick(slot: string, id: string | null): void;
    };
  };
};

export interface Snap {
  status: string;
  firearmId: string | null;
  platform: string | null;
  picks: Record<string, string | null>;
  parts: number;
  explode: number;
  code: string;
}

export async function snap(page: Page): Promise<Snap> {
  return page.evaluate(() => {
    const store = (window as unknown as G).__gunsemble;
    if (!store) throw new Error("window.__gunsemble is missing");
    const s = store.getState();
    return {
      status: s.status,
      firearmId: s.build?.firearmId ?? null,
      platform: s.build?.platform ?? null,
      picks: { ...(s.build?.picks ?? {}) },
      parts: s.assembly?.parts?.length ?? 0,
      explode: s.explode,
      code: s.build ? s.code() : "",
    };
  });
}

/** Open the configurator (lite renderer) and wait until it is ready. */
export async function openConfigurator(page: Page, query = ""): Promise<void> {
  const sep = query ? `&${query}` : "";
  await page.goto(`/configurator?q=lite${sep}`);
  await waitReady(page);
}

export const PHONE_BAR = (page: Page) =>
  page.getByRole("navigation", { name: "Configurator" });

/** Open the phone's Parts / Build / More / Firearm / Search sheet from the bottom bar. */
export async function phoneBar(
  page: Page,
  name: "Firearm" | "Parts" | "Build" | "Search" | "More"
): Promise<void> {
  await PHONE_BAR(page).getByRole("button", { name, exact: true }).tap();
}

/** The search combobox, opening the phone's search from the bottom bar first when needed. */
export async function openSearch(page: Page, info: TestInfo): Promise<Locator> {
  const box = page.getByRole("combobox", {
    name: "Search firearms, parts, makers",
  });
  if (isPhone(info) && !(await box.isVisible())) await phoneBar(page, "Search");
  await expect(box).toBeVisible();
  return box;
}

/** Search for text and return the listbox. */
export async function search(
  page: Page,
  info: TestInfo,
  text: string
): Promise<Locator> {
  const box = await openSearch(page, info);
  await box.fill(text);
  return page.getByRole("listbox", { name: "Search results" });
}

/** Wait for the parts search to finish (it indexes every platform on first use). */
export async function partsSettled(page: Page): Promise<void> {
  await expect(page.getByText("Searching parts and accessories")).toBeHidden({
    timeout: 120_000,
  });
}

/** Press a header action (Save, Share, Saved builds, Reset, Detailed/Simple view); on a phone it is a row in the More sheet. */
export async function headerAction(
  page: Page,
  info: TestInfo,
  action:
    | "save"
    | "share"
    | "saved"
    | "reset"
    | "detailed"
    | "simple"
    | "dashboard"
    | "home"
    | "ask"
): Promise<void> {
  const label = {
    save: "Save build",
    share: "Share build",
    saved: "Saved builds and compare",
    reset: "Reset to stock",
    detailed: "Detailed view",
    simple: "Simple view",
    dashboard: "Retailer dashboard",
    home: "Home",
    ask: "Ask the assistant",
  }[action];
  if (isPhone(info)) {
    if (await PHONE_BAR(page).isVisible()) await phoneBar(page, "More");
    else await page.getByRole("button", { name: "More", exact: true }).tap(); // detailed layout's compact header
    await page
      .getByRole("button", { name: label, exact: true })
      .or(page.getByRole("menuitem", { name: label, exact: true }))
      .tap();
    return;
  }
  if (action === "save")
    return void (await page
      .getByRole("button", { name: "Save", exact: true })
      .click());
  if (action === "share")
    return void (await page
      .getByRole("button", { name: "Share", exact: true })
      .click());
  if (action === "simple")
    return void (await page
      .getByRole("button", { name: "Simple view" })
      .click());
  await page.getByRole("button", { name: "More", exact: true }).click();
  await page.getByRole("menuitem", { name: label }).click();
}

export const CATEGORY_NAV = (page: Page) =>
  page.getByRole("navigation", { name: "Parts by category" });

const CATEGORY_TITLES: Record<string, string> = {
  Optics: "Optics and sights",
  Barrel: "Barrel and muzzle",
  Stock: "Stock and grip",
  Accessories: "Handguard and accessories",
  Magazine: "Magazine",
  Internals: "Action and internals",
  Finish: "Finish",
};

/** Open a category's drawer (desktop) or its tile then sheet (phone). Returns the drawer. */
export async function dismissOffers(page: Page): Promise<void> {
  const offer = page.getByRole("region", {
    name: "Keep your builds under a name",
  });
  if (await offer.isVisible())
    await offer.getByRole("button", { name: "Not now" }).click();
}

export async function openCategory(
  page: Page,
  short: string
): Promise<Locator> {
  await dismissOffers(page);
  const title = CATEGORY_TITLES[short] ?? short;
  if ((page.viewportSize()?.width ?? 1000) < 500) {
    if (
      !(await page
        .getByRole("region", { name: "Parts", exact: true })
        .isVisible())
    ) {
      if (
        !(await page
          .getByRole("region", { name: title, exact: true })
          .isVisible())
      )
        await phoneBar(page, "Parts");
    }
    const tile = page
      .getByRole("region", { name: "Parts", exact: true })
      .getByRole("button", { name: new RegExp(`^${title}`) });
    if (await tile.isVisible()) await tile.tap();
    const sheet = page.getByRole("region", { name: title, exact: true });
    await expect(sheet).toBeVisible();
    return sheet;
  }
  await CATEGORY_NAV(page)
    .getByRole("button", { name: short, exact: true })
    .click();
  const drawer = page.getByRole("complementary", { name: title });
  await expect(drawer).toBeVisible();
  return drawer;
}

const isPhoneViewport = (page: Page) =>
  (page.viewportSize()?.width ?? 1000) < 500;

/** Make a slot's options visible: expand its row on desktop; on a phone the active slot's options already show. */
export async function showSlot(drawer: Locator, index = 0): Promise<void> {
  const page = drawer.page();
  if (isPhoneViewport(page)) {
    if (index > 0)
      await drawer
        .locator("button[aria-pressed]:not(fieldset *)")
        .nth(index)
        .tap();
    return;
  }
  await drawer
    .locator("button[aria-expanded]:not([data-product] *)")
    .nth(index)
    .click();
}

/** Option buttons in the open slot, on either layout. */
export const OPTIONS = (drawer: Locator) =>
  drawer.locator(
    '[data-product] > div > button[aria-pressed], fieldset[aria-label$=" options"] button[aria-pressed]'
  );
export const FREE_OPTION = (drawer: Locator) =>
  drawer.locator(
    '[data-product] button[aria-pressed="false"]:enabled, fieldset[aria-label$=" options"] button[aria-pressed="false"]:enabled:not([data-blocked])'
  );

/** Tap or click, whichever the layout uses. */
export async function press(loc: Locator): Promise<void> {
  if (isPhoneViewport(loc.page())) await loc.tap();
  else await loc.click();
}

/** Close the open drawer or sheet (Close on desktop; Back on a phone, repeated until nothing is open). */
export async function closeDrawer(page: Page): Promise<void> {
  if (isPhoneViewport(page)) {
    for (let i = 0; i < 6; i++) {
      const sheet = page.locator("section[aria-label]").filter({
        has: page.getByRole("button", { name: "Back", exact: true }),
      });
      if (!(await sheet.count()) || !(await sheet.first().isVisible())) return;
      const top = await sheet.first().elementHandle();
      await sheet
        .first()
        .getByRole("button", { name: "Back", exact: true })
        .tap();
      // wait for that very sheet to leave (an animation, or a sheet underneath, may follow)
      await top
        ?.waitForElementState("hidden", { timeout: 10_000 })
        .catch(() => undefined);
    }
    return;
  }
  const close = page
    .getByRole("complementary")
    .getByRole("button", { name: "Close", exact: true });
  if (await close.count()) await close.first().click();
}

/** True when a screenshot of the canvas has real content (several distinct colours, not one flat fill). */
export async function canvasHasContent(
  page: Page
): Promise<{ distinct: number; dominant: number }> {
  const buf = await page.locator("canvas").first().screenshot();
  const b64 = buf.toString("base64");
  return page.evaluate(async (data) => {
    const img = new Image();
    img.src = `data:image/png;base64,${data}`;
    await img.decode();
    const c = document.createElement("canvas");
    c.width = Math.min(img.width, 400);
    c.height = Math.min(img.height, 300);
    const g = c.getContext("2d");
    if (!g) throw new Error("no 2d context");
    g.drawImage(img, 0, 0, c.width, c.height);
    const px = g.getImageData(0, 0, c.width, c.height).data;
    const counts = new Map<number, number>();
    for (let i = 0; i < px.length; i += 4) {
      const k =
        ((px[i] >> 4) << 8) | ((px[i + 1] >> 4) << 4) | (px[i + 2] >> 4);
      counts.set(k, (counts.get(k) ?? 0) + 1);
    }
    const total = px.length / 4;
    return {
      distinct: counts.size,
      dominant: Math.max(...counts.values()) / total,
    };
  }, b64);
}

export interface CatalogFirearm {
  id: string;
  brand: string;
  model: string;
  family: string;
  type: string;
  platform: string;
  status: "researched" | "listed";
  caliber: string;
  capacity?: string;
  summary: string;
  specs: { label: string; value: string }[];
  sources: unknown[];
  msrp?: unknown;
  [k: string]: unknown;
}

export async function catalog(page: Page): Promise<CatalogFirearm[]> {
  const r = await page.request.get("/api/catalog/firearms");
  expect(r.ok()).toBeTruthy();
  return (await r.json()).firearms as CatalogFirearm[];
}

/** No horizontal scroll at the current width. */
export async function expectNoHScroll(page: Page): Promise<void> {
  const o = await page.evaluate(() => ({
    sw: document.documentElement.scrollWidth,
    iw: window.innerWidth,
    bw: document.body.scrollWidth,
  }));
  expect(o.sw, `scrollWidth ${o.sw} > innerWidth ${o.iw}`).toBeLessThanOrEqual(
    o.iw
  );
}

export interface Shared {
  page: Page;
  issues: string[];
}

/**
 * One browser page shared by every test in the enclosing describe block, loaded once.
 * The block runs serially. Application console errors are collected for the whole block and
 * asserted when it ends. Use for read-mostly journeys, where reloading the 3D page per test would
 * only cost minutes under software rendering.
 */
export function useSharedPage(
  opts: { path: string; ready: boolean } = {
    path: "/configurator?q=lite",
    ready: true,
  }
): Shared {
  const ref = {} as Shared;
  let ctx: import("@playwright/test").BrowserContext | undefined;
  test.describe.configure({ mode: "serial" });
  test.beforeAll(async ({ browser }, info) => {
    const use = info.project.use as Record<string, unknown>;
    ctx = await browser.newContext({
      baseURL: use.baseURL as string | undefined,
      viewport:
        (use.viewport as
          | { width: number; height: number }
          | null
          | undefined) ?? undefined,
      userAgent: use.userAgent as string | undefined,
      deviceScaleFactor: use.deviceScaleFactor as number | undefined,
      isMobile: use.isMobile as boolean | undefined,
      hasTouch: use.hasTouch as boolean | undefined,
    });
    await markTourSeen(ctx);
    await ctx.addInitScript(() => {
      const add = () => {
        const el = document.createElement("style");
        el.textContent = "nextjs-portal{pointer-events:none!important}";
        document.documentElement.appendChild(el);
      };
      if (document.documentElement) add();
      else document.addEventListener("DOMContentLoaded", add);
    });
    ref.page = await ctx.newPage();
    ref.issues = trackErrors(ref.page);
    await ref.page.goto(opts.path);
    if (opts.ready) await waitReady(ref.page);
  });
  test.afterAll(async () => {
    await ctx?.close();
    expect(
      ref.issues,
      "console errors / page errors from the application"
    ).toEqual([]);
  });
  return ref;
}

/** Close any open drawer, dialog, menu or panel so the next test starts from the plain simple view. */
export async function settle(page: Page): Promise<void> {
  await page.evaluate(() =>
    (
      window as unknown as {
        __gunsemble?: { getState(): { resetBuild?(): void } };
      }
    ).__gunsemble
      ?.getState()
      .resetBuild?.()
  );
  await page.waitForFunction(
    () =>
      (
        window as unknown as {
          __gunsemble?: { getState(): { status: string } };
        }
      ).__gunsemble?.getState().status === "ready",
    null,
    { timeout: READY_TIMEOUT }
  );
  if (isPhoneViewport(page)) await closeDrawer(page).catch(() => undefined);
  for (let i = 0; i < 4; i++) {
    await page.keyboard.press("Escape").catch(() => undefined);
    const close = page
      .getByRole("complementary")
      .getByRole("button", { name: "Close", exact: true });
    if (await close.count())
      await close
        .first()
        .click()
        .catch(() => undefined);
    const panel = page
      .getByRole("region", { name: "Choose a firearm" })
      .getByRole("button", { name: "Close", exact: true });
    if (await panel.count())
      await panel
        .first()
        .click()
        .catch(() => undefined);
    const dlg = page
      .getByRole("dialog")
      .getByRole("button", { name: "Close", exact: true });
    if (await dlg.count())
      await dlg
        .first()
        .click()
        .catch(() => undefined);
  }
}
