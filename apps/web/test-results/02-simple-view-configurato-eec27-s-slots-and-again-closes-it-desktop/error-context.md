# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: 02-simple-view.spec.ts >> configurator, simple view >> the Barrel button opens the drawer with its slots, and again closes it
- Location: e2e/02-simple-view.spec.ts:34:9

# Error details

```
Error: Channel closed
```

```
Error: page.waitForFunction: Test ended.
```

# Test source

```ts
  1   | import { expect, type Locator, type Page, test as base, type TestInfo } from "@playwright/test";
  2   | 
  3   | /** Console noise that is not the application's: ignored by the error collector. */
  4   | const IGNORED = [
  5   |   /GPU stall/i,
  6   |   /React DevTools/i,
  7   |   /THREE\./,
  8   |   /deprecated/i,
  9   |   /Download the React DevTools/i,
  10  |   /\[HMR\]|webpack-hmr|hot-update|_next\/webpack/i,
  11  | ];
  12  | 
  13  | /**
  14  |  * `test` with an automatic console watcher: any pageerror or console error from
  15  |  * the application fails the test when it ends.
  16  |  */
  17  | /** Collect application console errors and page errors from a page. */
  18  | export function trackErrors(page: Page): string[] {
  19  |   const issues: string[] = [];
  20  |   page.on("pageerror", (e) => {
  21  |     const m = `pageerror: ${e.message}`;
  22  |     if (!IGNORED.some((r) => r.test(m))) issues.push(m);
  23  |   });
  24  |   page.on("console", (msg) => {
  25  |     if (msg.type() !== "error") return;
  26  |     const m = `console.error: ${msg.text()} @ ${msg.location().url}`;
  27  |     if (!IGNORED.some((r) => r.test(m))) issues.push(m);
  28  |   });
  29  |   return issues;
  30  | }
  31  | 
  32  | export const test = base.extend<{ issues: string[]; showTour: boolean }>({
  33  |   /** Set true with test.use({ showTour: true }) to see the first-visit tutorial; otherwise it is marked as seen. */
  34  |   showTour: [false, { option: true }],
  35  |   issues: [
  36  |     async ({ page, showTour }, use) => {
  37  |       const issues = trackErrors(page);
  38  |       // the Next.js dev indicator floats over the page and eats taps; it is not part of the application
  39  |       await page.addInitScript(() => {
  40  |         const css = "nextjs-portal{pointer-events:none!important}";
  41  |         const add = () => {
  42  |           const el = document.createElement("style");
  43  |           el.textContent = css;
  44  |           document.documentElement.appendChild(el);
  45  |         };
  46  |         if (document.documentElement) add();
  47  |         else document.addEventListener("DOMContentLoaded", add);
  48  |       });
  49  |       if (!showTour) {
  50  |         await page.addInitScript(() => {
  51  |           try {
  52  |             window.localStorage.setItem("gunsemble.tutorial.v1", JSON.stringify({ home: true, configurator: true }));
  53  |           } catch {
  54  |             /* storage blocked */
  55  |           }
  56  |         });
  57  |       }
  58  |       await use(issues);
  59  |       expect(issues, "console errors / page errors from the application").toEqual([]);
  60  |     },
  61  |     { auto: true },
  62  |   ],
  63  | });
> 64  | 
      |              ^ Error: page.waitForFunction: Test ended.
  65  | export { expect };
  66  | 
  67  | export const READY_TIMEOUT = 150_000;
  68  | 
  69  | export function isPhone(info: TestInfo): boolean {
  70  |   return info.project.name === "phone";
  71  | }
  72  | 
  73  | /** Wait for the 3D page to be ready: store status, then a canvas. */
  74  | export async function waitReady(page: Page, firearmId?: string): Promise<void> {
  75  |   await page.waitForFunction(
  76  |     (id) => {
  77  |       const s = (window as unknown as G).__gunsemble?.getState();
  78  |       return !!s && s.status === "ready" && !!s.build && (!id || s.build.firearmId === id);
  79  |     },
  80  |     firearmId,
  81  |     { timeout: READY_TIMEOUT },
  82  |   );
  83  |   await expect(page.locator("canvas").first()).toBeVisible({ timeout: 90_000 });
  84  | }
  85  | 
  86  | type G = {
  87  |   __gunsemble?: {
  88  |     getState(): {
  89  |       status: string;
  90  |       build: { firearmId: string | null; platform: string; picks: Record<string, string | null> } | null;
  91  |       assembly: { parts: unknown[] };
  92  |       explode: number;
  93  |       def: { id: string; slots: { id: string; label: string; optional?: boolean }[] } | null;
  94  |       code(): string;
  95  |       openFirearm(id: string): unknown;
  96  |       setPick(slot: string, id: string | null): void;
  97  |     };
  98  |   };
  99  | };
  100 | 
  101 | export interface Snap {
  102 |   status: string;
  103 |   firearmId: string | null;
  104 |   platform: string | null;
  105 |   picks: Record<string, string | null>;
  106 |   parts: number;
  107 |   explode: number;
  108 |   code: string;
  109 | }
  110 | 
  111 | export async function snap(page: Page): Promise<Snap> {
  112 |   return page.evaluate(() => {
  113 |     const s = (window as unknown as G).__gunsemble!.getState();
  114 |     return {
  115 |       status: s.status,
  116 |       firearmId: s.build?.firearmId ?? null,
  117 |       platform: s.build?.platform ?? null,
  118 |       picks: { ...(s.build?.picks ?? {}) },
  119 |       parts: s.assembly?.parts?.length ?? 0,
  120 |       explode: s.explode,
  121 |       code: s.build ? s.code() : "",
  122 |     };
  123 |   });
  124 | }
  125 | 
  126 | /** Open the configurator (lite renderer) and wait until it is ready. */
  127 | export async function openConfigurator(page: Page, query = ""): Promise<void> {
  128 |   const sep = query ? `&${query}` : "";
  129 |   await page.goto(`/configurator?q=lite${sep}`);
  130 |   await waitReady(page);
  131 | }
  132 | 
  133 | /** The search combobox, opening the phone's search sheet first when needed. */
  134 | export async function openSearch(page: Page, info: TestInfo): Promise<Locator> {
  135 |   if (isPhone(info)) {
  136 |     await page.getByRole("button", { name: "Search firearms, parts, makers" }).click();
  137 |   }
  138 |   const box = page.getByRole("combobox", { name: "Search firearms, parts, makers" });
  139 |   await expect(box).toBeVisible();
  140 |   return box;
  141 | }
  142 | 
  143 | /** Search for text and return the listbox. */
  144 | export async function search(page: Page, info: TestInfo, text: string): Promise<Locator> {
  145 |   const box = await openSearch(page, info);
  146 |   await box.fill(text);
  147 |   return page.getByRole("listbox", { name: "Search results" });
  148 | }
  149 | 
  150 | /** Wait for the parts search to finish (it indexes every platform on first use). */
  151 | export async function partsSettled(page: Page): Promise<void> {
  152 |   await expect(page.getByText("Searching parts and accessories")).toBeHidden({ timeout: 120_000 });
  153 | }
  154 | 
  155 | /** Press a header action (Save, Share, Saved builds, Reset, Detailed/Simple view), in the More menu on a phone. */
  156 | export async function headerAction(
  157 |   page: Page,
  158 |   info: TestInfo,
  159 |   action: "save" | "share" | "saved" | "reset" | "detailed" | "simple" | "dashboard" | "home" | "ask",
  160 | ): Promise<void> {
  161 |   const menuLabel = {
  162 |     save: "Save build",
  163 |     share: "Share build",
  164 |     saved: "Saved builds and compare",
```