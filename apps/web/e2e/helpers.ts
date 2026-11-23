import { expect, type Locator, type Page, test as base, type TestInfo } from "@playwright/test";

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
  page.on("pageerror", (e) => {
    const m = `pageerror: ${e.message}`;
    if (!IGNORED.some((r) => r.test(m))) issues.push(m);
  });
  page.on("console", (msg) => {
    if (msg.type() !== "error") return;
    const m = `console.error: ${msg.text()} @ ${msg.location().url}`;
    if (!IGNORED.some((r) => r.test(m))) issues.push(m);
  });
  return issues;
}

/** Mark the first-visit tutorial as seen for a page or context so it does not cover the interface. */
export async function markTourSeen(target: Page | import("@playwright/test").BrowserContext): Promise<void> {
  await target.addInitScript(() => {
    try {
      window.localStorage.setItem("gunsemble.tutorial.v1", JSON.stringify({ home: true, configurator: true }));
    } catch {
      /* storage blocked */
    }
  });
}

export const test = base.extend<{ issues: string[]; showTour: boolean }>({
  /** Set true with test.use({ showTour: true }) to see the first-visit tutorial; otherwise it is marked as seen. */
  showTour: [false, { option: true }],
  issues: [
    async ({ page, showTour }, use) => {
      const issues = trackErrors(page);
      // the Next.js dev indicator floats over the page and eats taps; it is not part of the application
      await page.addInitScript(() => {
        const css = "nextjs-portal{pointer-events:none!important}";
        const add = () => {
          const el = document.createElement("style");
          el.textContent = css;
          document.documentElement.appendChild(el);
        };
        if (document.documentElement) add();
        else document.addEventListener("DOMContentLoaded", add);
      });
      if (!showTour) {
        await page.addInitScript(() => {
          try {
            window.localStorage.setItem("gunsemble.tutorial.v1", JSON.stringify({ home: true, configurator: true }));
          } catch {
            /* storage blocked */
          }
        });
      }
      await use(issues);
      expect(issues, "console errors / page errors from the application").toEqual([]);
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
      return !!s && s.status === "ready" && !!s.build && (!id || s.build.firearmId === id);
    },
    firearmId,
    { timeout: READY_TIMEOUT },
  );
  await expect(page.locator("canvas").first()).toBeVisible({ timeout: 90_000 });
}

type G = {
  __gunsemble?: {
    getState(): {
      status: string;
      build: { firearmId: string | null; platform: string; picks: Record<string, string | null> } | null;
      assembly: { parts: unknown[] };
      explode: number;
      def: { id: string; slots: { id: string; label: string; optional?: boolean }[] } | null;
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
    const s = (window as unknown as G).__gunsemble!.getState();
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

/** The search combobox, opening the phone's search sheet first when needed. */
export async function openSearch(page: Page, info: TestInfo): Promise<Locator> {
  const box = page.getByRole("combobox", { name: "Search firearms, parts, makers" });
  if (isPhone(info) && !(await box.isVisible())) {
    await page.getByRole("button", { name: "Search firearms, parts, makers" }).click();
  }
  await expect(box).toBeVisible();
  return box;
}

/** Search for text and return the listbox. */
export async function search(page: Page, info: TestInfo, text: string): Promise<Locator> {
  const box = await openSearch(page, info);
  await box.fill(text);
  return page.getByRole("listbox", { name: "Search results" });
}

/** Wait for the parts search to finish (it indexes every platform on first use). */
export async function partsSettled(page: Page): Promise<void> {
  await expect(page.getByText("Searching parts and accessories")).toBeHidden({ timeout: 120_000 });
}

/** Press a header action (Save, Share, Saved builds, Reset, Detailed/Simple view), in the More menu on a phone. */
export async function headerAction(
  page: Page,
  info: TestInfo,
  action: "save" | "share" | "saved" | "reset" | "detailed" | "simple" | "dashboard" | "home" | "ask",
): Promise<void> {
  const menuLabel = {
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
  const direct = isPhone(info)
    ? null
    : action === "save"
      ? page.getByRole("button", { name: "Save", exact: true })
      : action === "share"
        ? page.getByRole("button", { name: "Share", exact: true })
        : null;
  if (!direct && !isPhone(info) && action === "simple") {
    await page.getByRole("button", { name: "Simple view" }).click();
    return;
  }
  if (direct) {
    await direct.click();
    return;
  }
  await page.getByRole("button", { name: "More", exact: true }).click();
  await page.getByRole("menuitem", { name: menuLabel }).click();
}

export const CATEGORY_NAV = (page: Page) => page.getByRole("navigation", { name: "Parts by category" });

export async function openCategory(page: Page, short: string): Promise<Locator> {
  await CATEGORY_NAV(page).getByRole("button", { name: short, exact: true }).click();
  const titles: Record<string, string> = {
    Optics: "Optics and sights",
    Barrel: "Barrel and muzzle",
    Stock: "Stock and grip",
    Accessories: "Handguard and accessories",
    Magazine: "Magazine",
    Internals: "Action and internals",
    Finish: "Finish",
  };
  const drawer = page.getByRole("complementary", { name: titles[short] ?? short });
  await expect(drawer).toBeVisible();
  return drawer;
}

/** True when a screenshot of the canvas has real content (several distinct colours, not one flat fill). */
export async function canvasHasContent(page: Page): Promise<{ distinct: number; dominant: number }> {
  const buf = await page.locator("canvas").first().screenshot();
  const b64 = buf.toString("base64");
  return page.evaluate(async (data) => {
    const img = new Image();
    img.src = `data:image/png;base64,${data}`;
    await img.decode();
    const c = document.createElement("canvas");
    c.width = Math.min(img.width, 400);
    c.height = Math.min(img.height, 300);
    const g = c.getContext("2d")!;
    g.drawImage(img, 0, 0, c.width, c.height);
    const px = g.getImageData(0, 0, c.width, c.height).data;
    const counts = new Map<number, number>();
    for (let i = 0; i < px.length; i += 4) {
      const k = ((px[i] >> 4) << 8) | ((px[i + 1] >> 4) << 4) | (px[i + 2] >> 4);
      counts.set(k, (counts.get(k) ?? 0) + 1);
    }
    const total = px.length / 4;
    return { distinct: counts.size, dominant: Math.max(...counts.values()) / total };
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
  expect(o.sw, `scrollWidth ${o.sw} > innerWidth ${o.iw}`).toBeLessThanOrEqual(o.iw);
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
export function useSharedPage(opts: { path: string; ready: boolean } = { path: "/configurator?q=lite", ready: true }): Shared {
  const ref = {} as Shared;
  let ctx: import("@playwright/test").BrowserContext | undefined;
  test.describe.configure({ mode: "serial" });
  test.beforeAll(async ({ browser }, info) => {
    const use = info.project.use as Record<string, unknown>;
    ctx = await browser.newContext({
      baseURL: use.baseURL as string | undefined,
      viewport: (use.viewport as { width: number; height: number } | null | undefined) ?? undefined,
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
    expect(ref.issues, "console errors / page errors from the application").toEqual([]);
  });
  return ref;
}

/** Close any open drawer, dialog, menu or panel so the next test starts from the plain simple view. */
export async function settle(page: Page): Promise<void> {
  await page.evaluate(() => (window as unknown as { __gunsemble?: { getState(): { resetBuild?(): void } } }).__gunsemble?.getState().resetBuild?.());
  await page.waitForFunction(() => (window as unknown as { __gunsemble?: { getState(): { status: string } } }).__gunsemble?.getState().status === "ready", null, { timeout: READY_TIMEOUT });
  for (let i = 0; i < 4; i++) {
    await page.keyboard.press("Escape").catch(() => undefined);
    const close = page.getByRole("complementary").getByRole("button", { name: "Close", exact: true });
    if (await close.count()) await close.first().click().catch(() => undefined);
    const panel = page.getByRole("region", { name: "Choose a firearm" }).getByRole("button", { name: "Close", exact: true });
    if (await panel.count()) await panel.first().click().catch(() => undefined);
    const dlg = page.getByRole("dialog").getByRole("button", { name: "Close", exact: true });
    if (await dlg.count()) await dlg.first().click().catch(() => undefined);
  }
}
