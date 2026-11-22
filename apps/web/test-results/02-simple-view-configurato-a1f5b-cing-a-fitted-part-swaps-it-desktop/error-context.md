# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: 02-simple-view.spec.ts >> configurator, simple view >> replacing a fitted part swaps it
- Location: e2e/02-simple-view.spec.ts:91:7

# Error details

```
TimeoutError: locator.click: Timeout 30000ms exceeded.
Call log:
  - waiting for getByRole('complementary', { name: 'Barrel and muzzle' }).locator('button[aria-expanded]:not([data-product] *)').first()
    - locator resolved to <button type="button" aria-expanded="false" aria-controls="slot-barrel-options" class="flex min-h-14 w-full items-center gap-3 rounded-lg px-3 py-2 text-left hover:bg-ink-700/50">…</button>
  - attempting click action
    - waiting for element to be visible, enabled and stable
    - element is visible, enabled and stable
    - scrolling into view if needed
    - done scrolling
    - performing click action
    - <html lang="en">…</html> intercepts pointer events
  - retrying click action
    - waiting for element to be visible, enabled and stable
  - element was detached from the DOM, retrying

```

```
Error: console errors / page errors from the application

expect(received).toEqual(expected) // deep equality

- Expected  -   1
+ Received  + 380

- Array []
+ Array [
+   "console.error: ./apps/web/src/gunsemble/geometry/ar15.ts:1323:16
+ Parsing ecmascript source code failed
+   1321 |         [-214, -8, 0],
+   1322 |         [-198.2, -8, 0],
+ > 1323 |         [-19.58.2, -19.5, 0],
+        |                ^^
+   1324 |       ],
+   1325 |       3
+   1326 |     ),
+
+ Expected ',', got 'numeric literal (0.2, .2)'
+
+ Import trace:
+   Client Component Browser:
+     ./apps/web/src/gunsemble/geometry/ar15.ts [Client Component Browser]
+     ./apps/web/src/gunsemble/platforms/ar15.ts [Client Component Browser]
+     ./apps/web/src/gunsemble/platforms/index.ts [Client Component Browser]
+     ./apps/web/src/gunsemble/dev/PlatformBench.tsx [Client Component Browser]
+     ./apps/web/src/app/dev/platform/BenchClient.tsx [Client Component Browser]
+     ./apps/web/src/app/dev/platform/BenchClient.tsx [Server Component]
+     ./apps/web/src/app/dev/platform/page.tsx [Server Component] @ http://localhost:3100/_next/static/chunks/node_modules_next_dist_f3530cac._.js",
+   "console.error: ./apps/web/src/gunsemble/geometry/ar15.ts:1323:16
+ Parsing ecmascript source code failed
+   1321 |         [-214, -8, 0],
+   1322 |         [-198.2, -8, 0],
+ > 1323 |         [-19.58.2, -19.5, 0],
+        |                ^^
+   1324 |       ],
+   1325 |       3
+   1326 |     ),
+
+ Expected ',', got 'numeric literal (0.2, .2)'
+
+ Import trace:
+   Client Component Browser:
+     ./apps/web/src/gunsemble/geometry/ar15.ts [Client Component Browser]
+     ./apps/web/src/gunsemble/platforms/ar15.ts [Client Component Browser]
+     ./apps/web/src/gunsemble/platforms/index.ts [Client Component Browser]
+     ./apps/web/src/gunsemble/dev/PlatformBench.tsx [Client Component Browser]
+     ./apps/web/src/app/dev/platform/BenchClient.tsx [Client Component Browser]
+     ./apps/web/src/app/dev/platform/BenchClient.tsx [Server Component]
+     ./apps/web/src/app/dev/platform/page.tsx [Server Component] @ http://localhost:3100/_next/static/chunks/node_modules_next_dist_f3530cac._.js",
+   "console.error: ./apps/web/src/gunsemble/geometry/ar15.ts:1323:16
+ Parsing ecmascript source code failed
+   1321 |         [-214, -8, 0],
+   1322 |         [-198.2, -8, 0],
+ > 1323 |         [-19.58.2, -19.5, 0],
+        |                ^^
+   1324 |       ],
+   1325 |       3
+   1326 |     ),
+
+ Expected ',', got 'numeric literal (0.2, .2)'
+
+ Import trace:
+   Client Component Browser:
+     ./apps/web/src/gunsemble/geometry/ar15.ts [Client Component Browser]
+     ./apps/web/src/gunsemble/platforms/ar15.ts [Client Component Browser]
+     ./apps/web/src/gunsemble/platforms/index.ts [Client Component Browser]
+     ./apps/web/src/gunsemble/dev/PlatformBench.tsx [Client Component Browser]
+     ./apps/web/src/app/dev/platform/BenchClient.tsx [Client Component Browser]
+     ./apps/web/src/app/dev/platform/BenchClient.tsx [Server Component]
+     ./apps/web/src/app/dev/platform/page.tsx [Server Component] @ http://localhost:3100/_next/static/chunks/node_modules_next_dist_f3530cac._.js",
+   "console.error: ./apps/web/src/gunsemble/geometry/ar15.ts:1323:16
+ Parsing ecmascript source code failed
+   1321 |         [-214, -8, 0],
+   1322 |         [-198.2, -8, 0],
+ > 1323 |         [-19.58.2, -19.5, 0],
+        |                ^^
+   1324 |       ],
+   1325 |       3
+   1326 |     ),
+
+ Expected ',', got 'numeric literal (0.2, .2)'
+
+ Import trace:
+   Client Component Browser:
+     ./apps/web/src/gunsemble/geometry/ar15.ts [Client Component Browser]
+     ./apps/web/src/gunsemble/platforms/ar15.ts [Client Component Browser]
+     ./apps/web/src/gunsemble/platforms/index.ts [Client Component Browser]
+     ./apps/web/src/gunsemble/dev/PlatformBench.tsx [Client Component Browser]
+     ./apps/web/src/app/dev/platform/BenchClient.tsx [Client Component Browser]
+     ./apps/web/src/app/dev/platform/BenchClient.tsx [Server Component]
+     ./apps/web/src/app/dev/platform/page.tsx [Server Component] @ http://localhost:3100/_next/static/chunks/node_modules_next_dist_f3530cac._.js",
+   "console.error: ./apps/web/src/gunsemble/geometry/ar15.ts:1323:16
+ Parsing ecmascript source code failed
+   1321 |         [-214, -8, 0],
+   1322 |         [-198.2, -8, 0],
+ > 1323 |         [-19.58.2, -19.5, 0],
+        |                ^^
+   1324 |       ],
+   1325 |       3
+   1326 |     ),
+
+ Expected ',', got 'numeric literal (0.2, .2)'
+
+ Import trace:
+   Client Component Browser:
+     ./apps/web/src/gunsemble/geometry/ar15.ts [Client Component Browser]
+     ./apps/web/src/gunsemble/platforms/ar15.ts [Client Component Browser]
+     ./apps/web/src/gunsemble/platforms/index.ts [Client Component Browser]
+     ./apps/web/src/gunsemble/dev/PlatformBench.tsx [Client Component Browser]
+     ./apps/web/src/app/dev/platform/BenchClient.tsx [Client Component Browser]
+     ./apps/web/src/app/dev/platform/BenchClient.tsx [Server Component]
+     ./apps/web/src/app/dev/platform/page.tsx [Server Component] @ http://localhost:3100/_next/static/chunks/node_modules_next_dist_f3530cac._.js",
+   "console.error: ./apps/web/src/gunsemble/geometry/ar15.ts:1323:16
+ Parsing ecmascript source code failed
+   1321 |         [-214, -8, 0],
+   1322 |         [-198.2, -8, 0],
+ > 1323 |         [-19.58.2, -19.5, 0],
+        |                ^^
+   1324 |       ],
+   1325 |       3
+   1326 |     ),
+
+ Expected ',', got 'numeric literal (0.2, .2)'
+
+ Import trace:
+   Client Component Browser:
+     ./apps/web/src/gunsemble/geometry/ar15.ts [Client Component Browser]
+     ./apps/web/src/gunsemble/platforms/ar15.ts [Client Component Browser]
+     ./apps/web/src/gunsemble/platforms/index.ts [Client Component Browser]
+     ./apps/web/src/gunsemble/dev/PlatformBench.tsx [Client Component Browser]
+     ./apps/web/src/app/dev/platform/BenchClient.tsx [Client Component Browser]
+     ./apps/web/src/app/dev/platform/BenchClient.tsx [Server Component]
+     ./apps/web/src/app/dev/platform/page.tsx [Server Component] @ http://localhost:3100/_next/static/chunks/node_modules_next_dist_f3530cac._.js",
+   "console.error: ./apps/web/src/gunsemble/geometry/ar15.ts:1323:16
+ Parsing ecmascript source code failed
+   1321 |         [-214, -8, 0],
+   1322 |         [-198.2, -8, 0],
+ > 1323 |         [-19.58.2, -19.5, 0],
+        |                ^^
+   1324 |       ],
+   1325 |       3
+   1326 |     ),
+
+ Expected ',', got 'numeric literal (0.2, .2)'
+
+ Import trace:
+   Client Component Browser:
+     ./apps/web/src/gunsemble/geometry/ar15.ts [Client Component Browser]
+     ./apps/web/src/gunsemble/platforms/ar15.ts [Client Component Browser]
+     ./apps/web/src/gunsemble/platforms/index.ts [Client Component Browser]
+     ./apps/web/src/gunsemble/dev/PlatformBench.tsx [Client Component Browser]
+     ./apps/web/src/app/dev/platform/BenchClient.tsx [Client Component Browser]
+     ./apps/web/src/app/dev/platform/BenchClient.tsx [Server Component]
+     ./apps/web/src/app/dev/platform/page.tsx [Server Component] @ http://localhost:3100/_next/static/chunks/node_modules_next_dist_f3530cac._.js",
+   "console.error: ./apps/web/src/gunsemble/geometry/ar15.ts:1323:16
+ Parsing ecmascript source code failed
+   1321 |         [-214, -8, 0],
+   1322 |         [-198.2, -8, 0],
+ > 1323 |         [-19.58.2, -19.5, 0],
+        |                ^^
+   1324 |       ],
+   1325 |       3
+   1326 |     ),
+
+ Expected ',', got 'numeric literal (0.2, .2)'
+
+ Import trace:
+   Client Component Browser:
+     ./apps/web/src/gunsemble/geometry/ar15.ts [Client Component Browser]
+     ./apps/web/src/gunsemble/platforms/ar15.ts [Client Component Browser]
+     ./apps/web/src/gunsemble/platforms/index.ts [Client Component Browser]
+     ./apps/web/src/gunsemble/dev/PlatformBench.tsx [Client Component Browser]
+     ./apps/web/src/app/dev/platform/BenchClient.tsx [Client Component Browser]
+     ./apps/web/src/app/dev/platform/BenchClient.tsx [Server Component]
+     ./apps/web/src/app/dev/platform/page.tsx [Server Component] @ http://localhost:3100/_next/static/chunks/node_modules_next_dist_f3530cac._.js",
+   "console.error: ./apps/web/src/gunsemble/geometry/ar15.ts:1323:16
+ Parsing ecmascript source code failed
+   1321 |         [-214, -8, 0],
+   1322 |         [-198.2, -8, 0],
+ > 1323 |         [-19.58.2, -19.5, 0],
+        |                ^^
+   1324 |       ],
+   1325 |       3
+   1326 |     ),
+
+ Expected ',', got 'numeric literal (0.2, .2)'
+
+ Import trace:
+   Client Component Browser:
+     ./apps/web/src/gunsemble/geometry/ar15.ts [Client Component Browser]
+     ./apps/web/src/gunsemble/platforms/ar15.ts [Client Component Browser]
+     ./apps/web/src/gunsemble/platforms/index.ts [Client Component Browser]
+     ./apps/web/src/gunsemble/dev/PlatformBench.tsx [Client Component Browser]
+     ./apps/web/src/app/dev/platform/BenchClient.tsx [Client Component Browser]
+     ./apps/web/src/app/dev/platform/BenchClient.tsx [Server Component]
+     ./apps/web/src/app/dev/platform/page.tsx [Server Component] @ http://localhost:3100/_next/static/chunks/node_modules_next_dist_f3530cac._.js",
+   "console.error: ./apps/web/src/gunsemble/geometry/ar15.ts:1323:16
+ Parsing ecmascript source code failed
+   1321 |         [-214, -8, 0],
+   1322 |         [-198.2, -8, 0],
+ > 1323 |         [-19.58.2, -19.5, 0],
+        |                ^^
+   1324 |       ],
+   1325 |       3
+   1326 |     ),
+
+ Expected ',', got 'numeric literal (0.2, .2)'
+
+ Import trace:
+   Client Component Browser:
+     ./apps/web/src/gunsemble/geometry/ar15.ts [Client Component Browser]
+     ./apps/web/src/gunsemble/platforms/ar15.ts [Client Component Browser]
+     ./apps/web/src/gunsemble/platforms/index.ts [Client Component Browser]
+     ./apps/web/src/gunsemble/dev/PlatformBench.tsx [Client Component Browser]
+     ./apps/web/src/app/dev/platform/BenchClient.tsx [Client Component Browser]
+     ./apps/web/src/app/dev/platform/BenchClient.tsx [Server Component]
+     ./apps/web/src/app/dev/platform/page.tsx [Server Component] @ http://localhost:3100/_next/static/chunks/node_modules_next_dist_f3530cac._.js",
+   "console.error: ./apps/web/src/gunsemble/geometry/ar15.ts:1323:16
+ Parsing ecmascript source code failed
+   1321 |         [-214, -8, 0],
+   1322 |         [-198.2, -8, 0],
+ > 1323 |         [-19.58.2, -19.5, 0],
+        |                ^^
+   1324 |       ],
+   1325 |       3
+   1326 |     ),
+
+ Expected ',', got 'numeric literal (0.2, .2)'
+
+ Import trace:
+   Client Component Browser:
+     ./apps/web/src/gunsemble/geometry/ar15.ts [Client Component Browser]
+     ./apps/web/src/gunsemble/platforms/ar15.ts [Client Component Browser]
+     ./apps/web/src/gunsemble/platforms/index.ts [Client Component Browser]
+     ./apps/web/src/gunsemble/dev/PlatformBench.tsx [Client Component Browser]
+     ./apps/web/src/app/dev/platform/BenchClient.tsx [Client Component Browser]
+     ./apps/web/src/app/dev/platform/BenchClient.tsx [Server Component]
+     ./apps/web/src/app/dev/platform/page.tsx [Server Component] @ http://localhost:3100/_next/static/chunks/node_modules_next_dist_f3530cac._.js",
+   "console.error: ./apps/web/src/gunsemble/geometry/ar15.ts:1323:16
+ Parsing ecmascript source code failed
+   1321 |         [-214, -8, 0],
+   1322 |         [-198.2, -8, 0],
+ > 1323 |         [-19.58.2, -19.5, 0],
+        |                ^^
+   1324 |       ],
+   1325 |       3
+   1326 |     ),
+
+ Expected ',', got 'numeric literal (0.2, .2)'
+
+ Import trace:
+   Client Component Browser:
+     ./apps/web/src/gunsemble/geometry/ar15.ts [Client Component Browser]
+     ./apps/web/src/gunsemble/platforms/ar15.ts [Client Component Browser]
+     ./apps/web/src/gunsemble/platforms/index.ts [Client Component Browser]
+     ./apps/web/src/gunsemble/dev/PlatformBench.tsx [Client Component Browser]
+     ./apps/web/src/app/dev/platform/BenchClient.tsx [Client Component Browser]
+     ./apps/web/src/app/dev/platform/BenchClient.tsx [Server Component]
+     ./apps/web/src/app/dev/platform/page.tsx [Server Component] @ http://localhost:3100/_next/static/chunks/node_modules_next_dist_f3530cac._.js",
+   "console.error: ./apps/web/src/gunsemble/geometry/ar15.ts:1323:16
+ Parsing ecmascript source code failed
+   1321 |         [-214, -8, 0],
+   1322 |         [-198.2, -8, 0],
+ > 1323 |         [-19.58.2, -19.5, 0],
+        |                ^^
+   1324 |       ],
+   1325 |       3
+   1326 |     ),
+
+ Expected ',', got 'numeric literal (0.2, .2)'
+
+ Import trace:
+   Client Component Browser:
+     ./apps/web/src/gunsemble/geometry/ar15.ts [Client Component Browser]
+     ./apps/web/src/gunsemble/platforms/ar15.ts [Client Component Browser]
+     ./apps/web/src/gunsemble/platforms/index.ts [Client Component Browser]
+     ./apps/web/src/gunsemble/dev/PlatformBench.tsx [Client Component Browser]
+     ./apps/web/src/app/dev/platform/BenchClient.tsx [Client Component Browser]
+     ./apps/web/src/app/dev/platform/BenchClient.tsx [Server Component]
+     ./apps/web/src/app/dev/platform/page.tsx [Server Component] @ http://localhost:3100/_next/static/chunks/node_modules_next_dist_f3530cac._.js",
+   "console.error: ./apps/web/src/gunsemble/geometry/ar15.ts:1323:16
+ Parsing ecmascript source code failed
+   1321 |         [-214, -8, 0],
+   1322 |         [-198.2, -8, 0],
+ > 1323 |         [-19.58.2, -19.5, 0],
+        |                ^^
+   1324 |       ],
+   1325 |       3
+   1326 |     ),
+
+ Expected ',', got 'numeric literal (0.2, .2)'
+
+ Import trace:
+   Client Component Browser:
+     ./apps/web/src/gunsemble/geometry/ar15.ts [Client Component Browser]
+     ./apps/web/src/gunsemble/platforms/ar15.ts [Client Component Browser]
+     ./apps/web/src/gunsemble/platforms/index.ts [Client Component Browser]
+     ./apps/web/src/gunsemble/dev/PlatformBench.tsx [Client Component Browser]
+     ./apps/web/src/app/dev/platform/BenchClient.tsx [Client Component Browser]
+     ./apps/web/src/app/dev/platform/BenchClient.tsx [Server Component]
+     ./apps/web/src/app/dev/platform/page.tsx [Server Component] @ http://localhost:3100/_next/static/chunks/node_modules_next_dist_f3530cac._.js",
+   "console.error: ./apps/web/src/gunsemble/geometry/ar15.ts:1323:16
+ Parsing ecmascript source code failed
+   1321 |         [-214, -8, 0],
+   1322 |         [-198.2, -8, 0],
+ > 1323 |         [-19.58.2, -19.5, 0],
+        |                ^^
+   1324 |       ],
+   1325 |       3
+   1326 |     ),
+
+ Expected ',', got 'numeric literal (0.2, .2)'
+
+ Import trace:
+   Client Component Browser:
+     ./apps/web/src/gunsemble/geometry/ar15.ts [Client Component Browser]
+     ./apps/web/src/gunsemble/platforms/ar15.ts [Client Component Browser]
+     ./apps/web/src/gunsemble/platforms/index.ts [Client Component Browser]
+     ./apps/web/src/gunsemble/dev/PlatformBench.tsx [Client Component Browser]
+     ./apps/web/src/app/dev/platform/BenchClient.tsx [Client Component Browser]
+     ./apps/web/src/app/dev/platform/BenchClient.tsx [Server Component]
+     ./apps/web/src/app/dev/platform/page.tsx [Server Component] @ http://localhost:3100/_next/static/chunks/node_modules_next_dist_f3530cac._.js",
+   "console.error: ./apps/web/src/gunsemble/geometry/ar15.ts:1323:16
+ Parsing ecmascript source code failed
+   1321 |         [-214, -8, 0],
+   1322 |         [-198.2, -8, 0],
+ > 1323 |         [-19.58.2, -19.5, 0],
+        |                ^^
+   1324 |       ],
+   1325 |       3
+   1326 |     ),
+
+ Expected ',', got 'numeric literal (0.2, .2)'
+
+ Import trace:
+   Client Component Browser:
+     ./apps/web/src/gunsemble/geometry/ar15.ts [Client Component Browser]
+     ./apps/web/src/gunsemble/platforms/ar15.ts [Client Component Browser]
+     ./apps/web/src/gunsemble/platforms/index.ts [Client Component Browser]
+     ./apps/web/src/gunsemble/dev/PlatformBench.tsx [Client Component Browser]
+     ./apps/web/src/app/dev/platform/BenchClient.tsx [Client Component Browser]
+     ./apps/web/src/app/dev/platform/BenchClient.tsx [Server Component]
+     ./apps/web/src/app/dev/platform/page.tsx [Server Component] @ http://localhost:3100/_next/static/chunks/node_modules_next_dist_f3530cac._.js",
+   "console.error: ./apps/web/src/gunsemble/geometry/ar15.ts:1323:16
+ Parsing ecmascript source code failed
+   1321 |         [-214, -8, 0],
+   1322 |         [-198.2, -8, 0],
+ > 1323 |         [-19.58.2, -19.5, 0],
+        |                ^^
+   1324 |       ],
+   1325 |       3
+   1326 |     ),
+
+ Expected ',', got 'numeric literal (0.2, .2)'
+
+ Import trace:
+   Client Component Browser:
+     ./apps/web/src/gunsemble/geometry/ar15.ts [Client Component Browser]
+     ./apps/web/src/gunsemble/platforms/ar15.ts [Client Component Browser]
+     ./apps/web/src/gunsemble/platforms/index.ts [Client Component Browser]
+     ./apps/web/src/gunsemble/dev/PlatformBench.tsx [Client Component Browser]
+     ./apps/web/src/app/dev/platform/BenchClient.tsx [Client Component Browser]
+     ./apps/web/src/app/dev/platform/BenchClient.tsx [Server Component]
+     ./apps/web/src/app/dev/platform/page.tsx [Server Component] @ http://localhost:3100/_next/static/chunks/node_modules_next_dist_f3530cac._.js",
+   "console.error: ./apps/web/src/gunsemble/geometry/ar15.ts:1323:16
+ Parsing ecmascript source code failed
+   1321 |         [-214, -8, 0],
+   1322 |         [-198.2, -8, 0],
+ > 1323 |         [-19.58.2, -19.5, 0],
+        |                ^^
+   1324 |       ],
+   1325 |       3
+   1326 |     ),
+
+ Expected ',', got 'numeric literal (0.2, .2)'
+
+ Import trace:
+   Client Component Browser:
+     ./apps/web/src/gunsemble/geometry/ar15.ts [Client Component Browser]
+     ./apps/web/src/gunsemble/platforms/ar15.ts [Client Component Browser]
+     ./apps/web/src/gunsemble/platforms/index.ts [Client Component Browser]
+     ./apps/web/src/gunsemble/dev/PlatformBench.tsx [Client Component Browser]
+     ./apps/web/src/app/dev/platform/BenchClient.tsx [Client Component Browser]
+     ./apps/web/src/app/dev/platform/BenchClient.tsx [Server Component]
+     ./apps/web/src/app/dev/platform/page.tsx [Server Component] @ http://localhost:3100/_next/static/chunks/node_modules_next_dist_f3530cac._.js",
+ ]
```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - generic [ref=e3]:
    - banner [ref=e4]:
      - link "Home" [ref=e5] [cursor=pointer]:
        - /url: /
        - img "Gunsemble" [ref=e7]
      - generic [ref=e22]:
        - combobox "Search firearms, parts, makers" [ref=e23]
        - generic: /
      - generic [ref=e24]:
        - button "Save" [disabled]
        - button "Share" [disabled]
        - button "More" [ref=e25]
    - main [ref=e30]:
      - heading "Configurator" [level=1] [ref=e31]
      - generic [ref=e33]:
        - generic:
          - paragraph: Illustrative 3D model
          - generic [ref=e38]:
            - button "Reset view" [ref=e39]
            - generic [ref=e43]:
              - generic [ref=e44]: Explode
              - slider "Explode" [ref=e45] [cursor=pointer]: "0"
              - generic [ref=e46]: 0%
            - button "View options" [ref=e47]
        - generic:
          - navigation "Parts by category" [ref=e50]:
            - button "Firearm" [ref=e51]
          - paragraph: Drag to rotate · Right-drag or two fingers to pan · Scroll or pinch to zoom
        - status [ref=e55]:
          - generic [ref=e58]: Loading the 3D model
  - button "Open Next.js Dev Tools" [ref=e64] [cursor=pointer]:
    - generic [ref=e67]:
      - text: Compiling
      - generic [ref=e68]:
        - generic [ref=e69]: .
        - generic [ref=e70]: .
        - generic [ref=e71]: .
  - alert [ref=e72]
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