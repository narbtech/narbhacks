# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: 02-simple-view.spec.ts >> configurator, simple view >> the Firearm button opens the firearm browser
- Location: e2e/02-simple-view.spec.ts:57:7

# Error details

```
TimeoutError: locator.click: Timeout 30000ms exceeded.
Call log:
  - waiting for getByRole('navigation', { name: 'Parts by category' }).getByRole('button', { name: 'Firearm', exact: true })
    - waiting for "http://localhost:3100/configurator?q=lite" navigation to finish...
    - navigated to "http://localhost:3100/configurator?q=lite"
    - locator resolved to <button type="button" title="Firearm" aria-pressed="false" class="flex shrink-0 items-center justify-center rounded-md font-display font-medium tracking-wide transition-colors min-h-14 min-w-[84px] flex-col gap-1 px-3 text-[13px] text-fog-300 hover:bg-ink-700 hover:text-fog-50">…</button>
  - attempting click action
    - waiting for element to be visible, enabled and stable
    - element is not stable
  - retrying click action
    - waiting for element to be visible, enabled and stable
  - element was detached from the DOM, retrying
    - locator resolved to <button type="button" title="Firearm" aria-pressed="false" class="flex shrink-0 items-center justify-center rounded-md font-display font-medium tracking-wide transition-colors min-h-14 min-w-[84px] flex-col gap-1 px-3 text-[13px] text-fog-300 hover:bg-ink-700 hover:text-fog-50">…</button>

```

```
Error: console errors / page errors from the application

expect(received).toEqual(expected) // deep equality

- Expected  -  1
+ Received  + 59

- Array []
+ Array [
+   "console.error: ./apps/web/src/gunsemble/state/library.ts:111:3
+ Parsing ecmascript source code failed
+   109 |       set({ builds: readBuilds(state.activeId) });
+   110 |   });
+ > 111 |   return api;
+       |   ^^^^^^^^^^^
+   112 | });
+   113 |
+
+ Return statement is not allowed here
+
+ Import trace:
+   Client Component Browser:
+     ./apps/web/src/gunsemble/state/library.ts [Client Component Browser]
+     ./apps/web/src/gunsemble/ui/configurator/SavedBuildsDialog.tsx [Client Component Browser]
+     ./apps/web/src/gunsemble/pages/ConfiguratorPage.tsx [Client Component Browser]
+     ./apps/web/src/app/(gunsemble)/PageLoader.tsx [Client Component Browser]
+     ./apps/web/src/app/(gunsemble)/PageLoader.tsx [Server Component]
+     ./apps/web/src/app/(gunsemble)/page.tsx [Server Component] @ http://localhost:3100/_next/static/chunks/node_modules_next_dist_f3530cac._.js",
+   "console.error: ./apps/web/src/gunsemble/state/library.ts:111:3
+ Parsing ecmascript source code failed
+   109 |       set({ builds: readBuilds(state.activeId) });
+   110 |   });
+ > 111 |   return api;
+       |   ^^^^^^^^^^^
+   112 | });
+   113 |
+
+ Return statement is not allowed here
+
+ Import trace:
+   Client Component Browser:
+     ./apps/web/src/gunsemble/state/library.ts [Client Component Browser]
+     ./apps/web/src/gunsemble/ui/configurator/SavedBuildsDialog.tsx [Client Component Browser]
+     ./apps/web/src/gunsemble/pages/ConfiguratorPage.tsx [Client Component Browser]
+     ./apps/web/src/app/(gunsemble)/PageLoader.tsx [Client Component Browser]
+     ./apps/web/src/app/(gunsemble)/PageLoader.tsx [Server Component]
+     ./apps/web/src/app/(gunsemble)/page.tsx [Server Component] @ http://localhost:3100/_next/static/chunks/node_modules_next_dist_f3530cac._.js",
+   "console.error: ./apps/web/src/gunsemble/state/library.ts:111:3
+ Parsing ecmascript source code failed
+   109 |       set({ builds: readBuilds(state.activeId) });
+   110 |   });
+ > 111 |   return api;
+       |   ^^^^^^^^^^^
+   112 | });
+   113 |
+
+ Return statement is not allowed here
+
+ Import trace:
+   Client Component Browser:
+     ./apps/web/src/gunsemble/state/library.ts [Client Component Browser]
+     ./apps/web/src/gunsemble/ui/configurator/SavedBuildsDialog.tsx [Client Component Browser]
+     ./apps/web/src/gunsemble/pages/ConfiguratorPage.tsx [Client Component Browser]
+     ./apps/web/src/app/(gunsemble)/PageLoader.tsx [Client Component Browser]
+     ./apps/web/src/app/(gunsemble)/PageLoader.tsx [Server Component]
+     ./apps/web/src/app/(gunsemble)/page.tsx [Server Component] @ http://localhost:3100/_next/static/chunks/node_modules_next_dist_f3530cac._.js",
+ ]
```

# Page snapshot

```yaml
- generic [active] [ref=f1e1]:
  - generic [ref=f1e3]:
    - banner [ref=f1e4]:
      - link "Home" [ref=f1e5] [cursor=pointer]:
        - /url: /
        - img "Gunsemble" [ref=f1e7]
      - generic [ref=f1e22]:
        - combobox "Search firearms, parts, makers" [ref=f1e23]
        - generic: /
      - button "Bravo Company RECCE-16 MCMR Carbine. Choose another firearm" [ref=f1e26]:
        - generic [ref=f1e27]: Bravo Company RECCE-16 MCMR Carbine
      - generic [ref=f1e30]:
        - button "Save" [ref=f1e31]
        - button "Share" [ref=f1e34]
        - button "More" [ref=f1e41]
    - main [ref=f1e46]:
      - heading "Configurator" [level=1] [ref=f1e47]
      - generic [ref=f1e49]:
        - 'button "Your build: 11 parts, Estimated parts total $623, 9 to check. Open the summary." [ref=f1e54]':
          - generic [ref=f1e55]: 11 parts
          - generic [ref=f1e57]:
            - text: $623
            - generic [ref=f1e58]: estimate, parts only
          - generic [ref=f1e60]: 9 to check
        - generic:
          - paragraph: Illustrative 3D model
          - generic [ref=f1e62]:
            - button "Reset view" [ref=f1e63]
            - generic [ref=f1e67]:
              - generic [ref=f1e68]: Explode
              - slider "Explode" [ref=f1e69] [cursor=pointer]: "0"
              - generic [ref=f1e70]: 0%
            - button "View options" [ref=f1e71]
        - generic:
          - navigation "Parts by category" [ref=f1e74]:
            - button "Firearm" [ref=f1e75]
            - button "Optics" [ref=f1e78]
            - button "Barrel" [ref=f1e87]
            - button "Stock" [ref=f1e90]
            - button "Accessories" [ref=f1e96]
            - button "Magazine" [ref=f1e99]
            - button "Internals" [ref=f1e104]
            - button "Finish" [ref=f1e116]
          - paragraph: Drag to rotate · Right-drag or two fingers to pan · Scroll or pinch to zoom
  - button "Open Next.js Dev Tools" [ref=f1e128] [cursor=pointer]:
    - generic [ref=f1e131]:
      - text: Compiling
      - generic [ref=f1e132]:
        - generic [ref=f1e133]: .
        - generic [ref=f1e134]: .
        - generic [ref=f1e135]: .
  - alert [ref=f1e136]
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
> 31  | 
      |                                                                           ^ Error: console errors / page errors from the application
  32  | export const test = base.extend<{ issues: string[] }>({
  33  |   issues: [
  34  |     async ({ page }, use) => {
  35  |       const issues = trackErrors(page);
  36  |       await use(issues);
  37  |       expect(issues, "console errors / page errors from the application").toEqual([]);
  38  |     },
  39  |     { auto: true },
  40  |   ],
  41  | });
  42  | 
  43  | export { expect };
  44  | 
  45  | export const READY_TIMEOUT = 150_000;
  46  | 
  47  | export function isPhone(info: TestInfo): boolean {
  48  |   return info.project.name === "phone";
  49  | }
  50  | 
  51  | /** Wait for the 3D page to be ready: store status, then a canvas. */
  52  | export async function waitReady(page: Page, firearmId?: string): Promise<void> {
  53  |   await page.waitForFunction(
  54  |     (id) => {
  55  |       const s = (window as unknown as G).__gunsemble?.getState();
  56  |       return !!s && s.status === "ready" && !!s.build && (!id || s.build.firearmId === id);
  57  |     },
  58  |     firearmId,
  59  |     { timeout: READY_TIMEOUT },
  60  |   );
  61  |   await expect(page.locator("canvas").first()).toBeVisible({ timeout: 30_000 });
  62  | }
  63  | 
  64  | type G = {
  65  |   __gunsemble?: {
  66  |     getState(): {
  67  |       status: string;
  68  |       build: { firearmId: string | null; platform: string; picks: Record<string, string | null> } | null;
  69  |       assembly: { parts: unknown[] };
  70  |       explode: number;
  71  |       def: { id: string; slots: { id: string; label: string; optional?: boolean }[] } | null;
  72  |       code(): string;
  73  |       openFirearm(id: string): unknown;
  74  |       setPick(slot: string, id: string | null): void;
  75  |     };
  76  |   };
  77  | };
  78  | 
  79  | export interface Snap {
  80  |   status: string;
  81  |   firearmId: string | null;
  82  |   platform: string | null;
  83  |   picks: Record<string, string | null>;
  84  |   parts: number;
  85  |   explode: number;
  86  |   code: string;
  87  | }
  88  | 
  89  | export async function snap(page: Page): Promise<Snap> {
  90  |   return page.evaluate(() => {
  91  |     const s = (window as unknown as G).__gunsemble!.getState();
  92  |     return {
  93  |       status: s.status,
  94  |       firearmId: s.build?.firearmId ?? null,
  95  |       platform: s.build?.platform ?? null,
  96  |       picks: { ...(s.build?.picks ?? {}) },
  97  |       parts: s.assembly?.parts?.length ?? 0,
  98  |       explode: s.explode,
  99  |       code: s.build ? s.code() : "",
  100 |     };
  101 |   });
  102 | }
  103 | 
  104 | /** Open the configurator (lite renderer) and wait until it is ready. */
  105 | export async function openConfigurator(page: Page, query = ""): Promise<void> {
  106 |   const sep = query ? `&${query}` : "";
  107 |   await page.goto(`/configurator?q=lite${sep}`);
  108 |   await waitReady(page);
  109 | }
  110 | 
  111 | /** The search combobox, opening the phone's search sheet first when needed. */
  112 | export async function openSearch(page: Page, info: TestInfo): Promise<Locator> {
  113 |   if (isPhone(info)) {
  114 |     await page.getByRole("button", { name: "Search firearms, parts, makers" }).click();
  115 |   }
  116 |   const box = page.getByRole("combobox", { name: "Search firearms, parts, makers" });
  117 |   await expect(box).toBeVisible();
  118 |   return box;
  119 | }
  120 | 
  121 | /** Search for text and return the listbox. */
  122 | export async function search(page: Page, info: TestInfo, text: string): Promise<Locator> {
  123 |   const box = await openSearch(page, info);
  124 |   await box.fill(text);
  125 |   return page.getByRole("listbox", { name: "Search results" });
  126 | }
  127 | 
  128 | /** Wait for the parts search to finish (it indexes every platform on first use). */
  129 | export async function partsSettled(page: Page): Promise<void> {
  130 |   await expect(page.getByText("Searching parts and accessories")).toBeHidden({ timeout: 120_000 });
  131 | }
```