# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: 02-simple-view.spec.ts >> configurator, simple view >> replacing a fitted part swaps it
- Location: e2e/02-simple-view.spec.ts:91:7

# Error details

```
Error: Channel closed
```

```
Error: locator.click: Test ended.
Call log:
  - waiting for getByRole('navigation', { name: 'Parts by category' }).getByRole('button', { name: 'Barrel', exact: true })

```

# Page snapshot

```yaml
- generic [ref=e1]:
  - generic [ref=e2]:
    - generic [ref=e3]:
      - banner [ref=e4]:
        - button "Back" [ref=e5]
        - link "Home" [ref=e8] [cursor=pointer]:
          - /url: /
          - img "Gunsemble" [ref=e10]
        - generic [ref=e25]:
          - combobox "Search firearms, parts, makers" [ref=e26]
          - generic: /
        - button "Bravo Company RECCE-16 MCMR Carbine. Choose another firearm" [ref=e29]:
          - generic [ref=e30]: Bravo Company RECCE-16 MCMR Carbine
        - generic [ref=e33]:
          - button "Save" [ref=e34]
          - button "Share" [ref=e37]
          - 'button "Profile: guest. Open menu" [ref=e44]':
            - generic [ref=e49]: Guest
          - button "More" [ref=e52]
      - main [ref=e57]:
        - heading "Configurator" [level=1] [ref=e58]
        - application "3D view of the firearm. Arrow keys turn it, plus and minus zoom, F fits it to the screen." [ref=e59]:
          - generic [ref=e60]:
            - 'button "Your build: 11 parts, Estimated parts total $623, 9 to check. Open the summary." [ref=e65]':
              - generic [ref=e66]: 11 parts
              - generic [ref=e68]:
                - text: $623
                - generic [ref=e69]: estimate, parts only
              - generic [ref=e71]: 9 to check
            - generic:
              - generic:
                - paragraph: Illustrative 3D model
                - generic [ref=e73]:
                  - generic [ref=e74]:
                    - button "Zoom in (hold to keep zooming)" [ref=e75]
                    - button "Zoom out (hold to keep zooming)" [ref=e77]
                    - button "Fit the whole firearm" [ref=e79]
                    - button "Reset view" [ref=e85]
                  - generic [ref=e89]:
                    - generic [ref=e90]: Explode
                    - slider "Explode" [ref=e91] [cursor=pointer]: "0"
                    - generic [ref=e92]: 0%
                  - button "View options" [ref=e93]
              - group "Camera views" [ref=e95]:
                - button "Front three-quarter" [pressed] [ref=e96]
                - button "Right" [ref=e97]
                - button "Left" [ref=e98]
                - button "Top" [ref=e99]
                - button "Muzzle" [ref=e100]
                - button "Sights" [ref=e101]
            - navigation "Parts by category" [ref=e103]:
              - button "Firearm" [ref=e104]
              - button "Optics" [ref=e107]
              - button "Barrel" [ref=e116]
              - button "Stock" [ref=e119]
              - button "Accessories" [ref=e125]
              - button "Magazine" [ref=e128]
              - button "Internals" [ref=e133]
              - button "Finish" [ref=e145]
    - button "Looking for something?" [ref=e152]
  - button "Open Next.js Dev Tools" [ref=e161] [cursor=pointer]
  - alert [ref=e165]
  - generic:
    - generic: "Step 1 of 8: Move the model"
    - dialog [active] [ref=e167]:
      - paragraph [ref=e169]: Step 1 of 8
      - heading "Move the model" [level=2] [ref=e179]
      - paragraph [ref=e181]: Drag to turn it. Scroll to zoom, and right-drag to slide it. Try it now.
      - generic [ref=e182]:
        - button "Skip tour" [ref=e183]
        - button "Next" [ref=e185]
```

# Test source

```ts
  68  |     },
  69  |     firearmId,
  70  |     { timeout: READY_TIMEOUT },
  71  |   );
  72  |   await expect(page.locator("canvas").first()).toBeVisible({ timeout: 90_000 });
  73  | }
  74  | 
  75  | type G = {
  76  |   __gunsemble?: {
  77  |     getState(): {
  78  |       status: string;
  79  |       build: { firearmId: string | null; platform: string; picks: Record<string, string | null> } | null;
  80  |       assembly: { parts: unknown[] };
  81  |       explode: number;
  82  |       def: { id: string; slots: { id: string; label: string; optional?: boolean }[] } | null;
  83  |       code(): string;
  84  |       openFirearm(id: string): unknown;
  85  |       setPick(slot: string, id: string | null): void;
  86  |     };
  87  |   };
  88  | };
  89  | 
  90  | export interface Snap {
  91  |   status: string;
  92  |   firearmId: string | null;
  93  |   platform: string | null;
  94  |   picks: Record<string, string | null>;
  95  |   parts: number;
  96  |   explode: number;
  97  |   code: string;
  98  | }
  99  | 
  100 | export async function snap(page: Page): Promise<Snap> {
  101 |   return page.evaluate(() => {
  102 |     const s = (window as unknown as G).__gunsemble!.getState();
  103 |     return {
  104 |       status: s.status,
  105 |       firearmId: s.build?.firearmId ?? null,
  106 |       platform: s.build?.platform ?? null,
  107 |       picks: { ...(s.build?.picks ?? {}) },
  108 |       parts: s.assembly?.parts?.length ?? 0,
  109 |       explode: s.explode,
  110 |       code: s.build ? s.code() : "",
  111 |     };
  112 |   });
  113 | }
  114 | 
  115 | /** Open the configurator (lite renderer) and wait until it is ready. */
  116 | export async function openConfigurator(page: Page, query = ""): Promise<void> {
  117 |   const sep = query ? `&${query}` : "";
  118 |   await page.goto(`/configurator?q=lite${sep}`);
  119 |   await waitReady(page);
  120 | }
  121 | 
  122 | /** The search combobox, opening the phone's search sheet first when needed. */
  123 | export async function openSearch(page: Page, info: TestInfo): Promise<Locator> {
  124 |   if (isPhone(info)) {
  125 |     await page.getByRole("button", { name: "Search firearms, parts, makers" }).click();
  126 |   }
  127 |   const box = page.getByRole("combobox", { name: "Search firearms, parts, makers" });
  128 |   await expect(box).toBeVisible();
  129 |   return box;
  130 | }
  131 | 
  132 | /** Search for text and return the listbox. */
  133 | export async function search(page: Page, info: TestInfo, text: string): Promise<Locator> {
  134 |   const box = await openSearch(page, info);
  135 |   await box.fill(text);
  136 |   return page.getByRole("listbox", { name: "Search results" });
  137 | }
  138 | 
  139 | /** Wait for the parts search to finish (it indexes every platform on first use). */
  140 | export async function partsSettled(page: Page): Promise<void> {
  141 |   await expect(page.getByText("Searching parts and accessories")).toBeHidden({ timeout: 120_000 });
  142 | }
  143 | 
  144 | /** Press a header action (Save, Share, Saved builds, Reset, Detailed/Simple view), in the More menu on a phone. */
  145 | export async function headerAction(
  146 |   page: Page,
  147 |   info: TestInfo,
  148 |   action: "save" | "share" | "saved" | "reset" | "detailed" | "simple" | "dashboard" | "home" | "ask",
  149 | ): Promise<void> {
  150 |   const menuLabel = {
  151 |     save: "Save build",
  152 |     share: "Share build",
  153 |     saved: "Saved builds and compare",
  154 |     reset: "Reset to stock",
  155 |     detailed: "Detailed view",
  156 |     simple: "Simple view",
  157 |     dashboard: "Retailer dashboard",
  158 |     home: "Home",
  159 |     ask: "Ask the assistant",
  160 |   }[action];
  161 |   const direct = isPhone(info)
  162 |     ? null
  163 |     : action === "save"
  164 |       ? page.getByRole("button", { name: "Save", exact: true })
  165 |       : action === "share"
  166 |         ? page.getByRole("button", { name: "Share", exact: true })
  167 |         : null;
> 168 |   if (direct) {
      |                                                                              ^ Error: locator.click: Test ended.
  169 |     await direct.click();
  170 |     return;
  171 |   }
  172 |   await page.getByRole("button", { name: "More", exact: true }).click();
  173 |   await page.getByRole("menuitem", { name: menuLabel }).click();
  174 | }
  175 | 
  176 | export const CATEGORY_NAV = (page: Page) => page.getByRole("navigation", { name: "Parts by category" });
  177 | 
  178 | export async function openCategory(page: Page, short: string): Promise<Locator> {
  179 |   await CATEGORY_NAV(page).getByRole("button", { name: short, exact: true }).click();
  180 |   const titles: Record<string, string> = {
  181 |     Optics: "Optics and sights",
  182 |     Barrel: "Barrel and muzzle",
  183 |     Stock: "Stock and grip",
  184 |     Accessories: "Handguard and accessories",
  185 |     Magazine: "Magazine",
  186 |     Internals: "Action and internals",
  187 |     Finish: "Finish",
  188 |   };
  189 |   const drawer = page.getByRole("complementary", { name: titles[short] ?? short });
  190 |   await expect(drawer).toBeVisible();
  191 |   return drawer;
  192 | }
  193 | 
  194 | /** True when a screenshot of the canvas has real content (several distinct colours, not one flat fill). */
  195 | export async function canvasHasContent(page: Page): Promise<{ distinct: number; dominant: number }> {
  196 |   const buf = await page.locator("canvas").first().screenshot();
  197 |   const b64 = buf.toString("base64");
  198 |   return page.evaluate(async (data) => {
  199 |     const img = new Image();
  200 |     img.src = `data:image/png;base64,${data}`;
  201 |     await img.decode();
  202 |     const c = document.createElement("canvas");
  203 |     c.width = Math.min(img.width, 400);
  204 |     c.height = Math.min(img.height, 300);
  205 |     const g = c.getContext("2d")!;
  206 |     g.drawImage(img, 0, 0, c.width, c.height);
  207 |     const px = g.getImageData(0, 0, c.width, c.height).data;
  208 |     const counts = new Map<number, number>();
  209 |     for (let i = 0; i < px.length; i += 4) {
  210 |       const k = ((px[i] >> 4) << 8) | ((px[i + 1] >> 4) << 4) | (px[i + 2] >> 4);
  211 |       counts.set(k, (counts.get(k) ?? 0) + 1);
  212 |     }
  213 |     const total = px.length / 4;
  214 |     return { distinct: counts.size, dominant: Math.max(...counts.values()) / total };
  215 |   }, b64);
  216 | }
  217 | 
  218 | export interface CatalogFirearm {
  219 |   id: string;
  220 |   brand: string;
  221 |   model: string;
  222 |   family: string;
  223 |   type: string;
  224 |   platform: string;
  225 |   status: "researched" | "listed";
  226 |   caliber: string;
  227 |   capacity?: string;
  228 |   summary: string;
  229 |   specs: { label: string; value: string }[];
  230 |   sources: unknown[];
  231 |   msrp?: unknown;
  232 |   [k: string]: unknown;
  233 | }
  234 | 
  235 | export async function catalog(page: Page): Promise<CatalogFirearm[]> {
  236 |   const r = await page.request.get("/api/catalog/firearms");
  237 |   expect(r.ok()).toBeTruthy();
  238 |   return (await r.json()).firearms as CatalogFirearm[];
  239 | }
  240 | 
  241 | /** No horizontal scroll at the current width. */
  242 | export async function expectNoHScroll(page: Page): Promise<void> {
  243 |   const o = await page.evaluate(() => ({
  244 |     sw: document.documentElement.scrollWidth,
  245 |     iw: window.innerWidth,
  246 |     bw: document.body.scrollWidth,
  247 |   }));
  248 |   expect(o.sw, `scrollWidth ${o.sw} > innerWidth ${o.iw}`).toBeLessThanOrEqual(o.iw);
  249 | }
  250 | 
```