# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: 02-simple-view.spec.ts >> configurator, simple view >> a part that does not fit is not selectable and explains why
- Location: e2e/02-simple-view.spec.ts:105:7

# Error details

```
TimeoutError: locator.click: Timeout 30000ms exceeded.
Call log:
  - waiting for getByRole('navigation', { name: 'Parts by category' }).getByRole('button', { name: 'Accessories', exact: true })
    - locator resolved to <button type="button" aria-pressed="false" title="Handguard and accessories" class="flex shrink-0 items-center justify-center rounded-md font-display font-medium tracking-wide transition-colors min-h-14 min-w-[84px] flex-col gap-1 px-3 text-[13px] text-fog-300 hover:bg-ink-700 hover:text-fog-50">…</button>
  - attempting click action
    - waiting for element to be visible, enabled and stable
    - element is visible, enabled and stable
    - scrolling into view if needed
  - element was detached from the DOM, retrying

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
  132 | 
  133 | /** Press a header action (Save, Share, Saved builds, Reset, Detailed/Simple view), in the More menu on a phone. */
  134 | export async function headerAction(
  135 |   page: Page,
  136 |   info: TestInfo,
  137 |   action: "save" | "share" | "saved" | "reset" | "detailed" | "simple" | "dashboard" | "home" | "ask",
  138 | ): Promise<void> {
  139 |   const menuLabel = {
  140 |     save: "Save build",
  141 |     share: "Share build",
  142 |     saved: "Saved builds and compare",
  143 |     reset: "Reset to stock",
  144 |     detailed: "Detailed view",
  145 |     simple: "Simple view",
  146 |     dashboard: "Retailer dashboard",
  147 |     home: "Home",
  148 |     ask: "Ask the assistant",
  149 |   }[action];
  150 |   const direct = isPhone(info)
  151 |     ? null
  152 |     : action === "save"
  153 |       ? page.getByRole("button", { name: "Save", exact: true })
  154 |       : action === "share"
  155 |         ? page.getByRole("button", { name: "Share", exact: true })
  156 |         : null;
  157 |   if (direct) {
  158 |     await direct.click();
  159 |     return;
  160 |   }
  161 |   await page.getByRole("button", { name: "More", exact: true }).click();
> 162 |   await page.getByRole("menuitem", { name: menuLabel }).click();
      |                                                                              ^ TimeoutError: locator.click: Timeout 30000ms exceeded.
  163 | }
  164 | 
  165 | export const CATEGORY_NAV = (page: Page) => page.getByRole("navigation", { name: "Parts by category" });
  166 | 
  167 | export async function openCategory(page: Page, short: string): Promise<Locator> {
  168 |   await CATEGORY_NAV(page).getByRole("button", { name: short, exact: true }).click();
  169 |   const titles: Record<string, string> = {
  170 |     Optics: "Optics and sights",
  171 |     Barrel: "Barrel and muzzle",
  172 |     Stock: "Stock and grip",
  173 |     Accessories: "Handguard and accessories",
  174 |     Magazine: "Magazine",
  175 |     Internals: "Action and internals",
  176 |     Finish: "Finish",
  177 |   };
  178 |   const drawer = page.getByRole("complementary", { name: titles[short] ?? short });
  179 |   await expect(drawer).toBeVisible();
  180 |   return drawer;
  181 | }
  182 | 
  183 | /** True when a screenshot of the canvas has real content (several distinct colours, not one flat fill). */
  184 | export async function canvasHasContent(page: Page): Promise<{ distinct: number; dominant: number }> {
  185 |   const buf = await page.locator("canvas").first().screenshot();
  186 |   const b64 = buf.toString("base64");
  187 |   return page.evaluate(async (data) => {
  188 |     const img = new Image();
  189 |     img.src = `data:image/png;base64,${data}`;
  190 |     await img.decode();
  191 |     const c = document.createElement("canvas");
  192 |     c.width = Math.min(img.width, 400);
  193 |     c.height = Math.min(img.height, 300);
  194 |     const g = c.getContext("2d")!;
  195 |     g.drawImage(img, 0, 0, c.width, c.height);
  196 |     const px = g.getImageData(0, 0, c.width, c.height).data;
  197 |     const counts = new Map<number, number>();
  198 |     for (let i = 0; i < px.length; i += 4) {
  199 |       const k = ((px[i] >> 4) << 8) | ((px[i + 1] >> 4) << 4) | (px[i + 2] >> 4);
  200 |       counts.set(k, (counts.get(k) ?? 0) + 1);
  201 |     }
  202 |     const total = px.length / 4;
  203 |     return { distinct: counts.size, dominant: Math.max(...counts.values()) / total };
  204 |   }, b64);
  205 | }
  206 | 
  207 | export interface CatalogFirearm {
  208 |   id: string;
  209 |   brand: string;
  210 |   model: string;
  211 |   family: string;
  212 |   type: string;
  213 |   platform: string;
  214 |   status: "researched" | "listed";
  215 |   caliber: string;
  216 |   capacity?: string;
  217 |   summary: string;
  218 |   specs: { label: string; value: string }[];
  219 |   sources: unknown[];
  220 |   msrp?: unknown;
  221 |   [k: string]: unknown;
  222 | }
  223 | 
  224 | export async function catalog(page: Page): Promise<CatalogFirearm[]> {
  225 |   const r = await page.request.get("/api/catalog/firearms");
  226 |   expect(r.ok()).toBeTruthy();
  227 |   return (await r.json()).firearms as CatalogFirearm[];
  228 | }
  229 | 
  230 | /** No horizontal scroll at the current width. */
  231 | export async function expectNoHScroll(page: Page): Promise<void> {
  232 |   const o = await page.evaluate(() => ({
  233 |     sw: document.documentElement.scrollWidth,
  234 |     iw: window.innerWidth,
  235 |     bw: document.body.scrollWidth,
  236 |   }));
  237 |   expect(o.sw, `scrollWidth ${o.sw} > innerWidth ${o.iw}`).toBeLessThanOrEqual(o.iw);
  238 | }
  239 | 
```