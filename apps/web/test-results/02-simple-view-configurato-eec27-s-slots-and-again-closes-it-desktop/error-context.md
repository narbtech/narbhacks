# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: 02-simple-view.spec.ts >> configurator, simple view >> the Barrel button opens the drawer with its slots, and again closes it
- Location: e2e/02-simple-view.spec.ts:34:9

# Error details

```
TimeoutError: locator.click: Timeout 60000ms exceeded.
Call log:
  - waiting for getByRole('navigation', { name: 'Parts by category' }).getByRole('button', { name: 'Barrel', exact: true })
    - locator resolved to <button type="button" aria-pressed="false" title="Barrel and muzzle" class="flex shrink-0 items-center justify-center rounded-md font-display font-medium tracking-wide transition-colors min-h-[68px] w-[112px] flex-col gap-0.5 px-2 text-sm text-fog-300 hover:bg-ink-700 hover:text-fog-50 active:bg-ink-600">…</button>
  - attempting click action
    - waiting for element to be visible, enabled and stable
    - element is visible, enabled and stable
    - scrolling into view if needed
    - done scrolling
  - element was detached from the DOM, retrying

```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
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
        - generic [ref=e27]:
          - button "Save" [disabled]
          - button "Share" [disabled]
          - 'button "Profile: guest. Open menu" [ref=e28]':
            - generic [ref=e33]: Guest
          - button "More" [ref=e36]
      - main [ref=e41]:
        - heading "Configurator" [level=1] [ref=e42]
        - application "3D view of the firearm. Arrow keys turn it, plus and minus zoom, F fits it to the screen." [ref=e43]:
          - generic [ref=e44]:
            - generic:
              - generic:
                - paragraph: Illustrative 3D model
                - generic [ref=e49]:
                  - generic [ref=e50]:
                    - button "Zoom in (hold to keep zooming)" [ref=e51]
                    - button "Zoom out (hold to keep zooming)" [ref=e53]
                    - button "Fit the whole firearm" [ref=e55]
                    - button "Reset view" [ref=e61]
                  - generic [ref=e65]:
                    - generic [ref=e66]: Explode
                    - slider "Explode" [ref=e67] [cursor=pointer]: "0"
                    - generic [ref=e68]: 0%
                  - button "View options" [ref=e69]
              - group "Camera views" [ref=e71]:
                - button "Front three-quarter" [pressed] [ref=e72]
                - button "Right" [ref=e73]
                - button "Left" [ref=e74]
                - button "Top" [ref=e75]
                - button "Muzzle" [ref=e76]
                - button "Sights" [ref=e77]
            - navigation "Parts by category" [ref=e79]:
              - button "Firearm" [ref=e80]
            - status [ref=e84]:
              - generic [ref=e87]: Loading the 3D model
    - button "Looking for something?" [ref=e88]
  - generic:
    - generic:
      - generic:
        - generic:
          - generic:
            - generic:
              - button "Open Next.js Dev Tools"
  - alert [ref=e92]
```

# Test source

```ts
  101 |       build: { firearmId: string | null; platform: string; picks: Record<string, string | null> } | null;
  102 |       assembly: { parts: unknown[] };
  103 |       explode: number;
  104 |       def: { id: string; slots: { id: string; label: string; optional?: boolean }[] } | null;
  105 |       code(): string;
  106 |       openFirearm(id: string): unknown;
  107 |       setPick(slot: string, id: string | null): void;
  108 |     };
  109 |   };
  110 | };
  111 | 
  112 | export interface Snap {
  113 |   status: string;
  114 |   firearmId: string | null;
  115 |   platform: string | null;
  116 |   picks: Record<string, string | null>;
  117 |   parts: number;
  118 |   explode: number;
  119 |   code: string;
  120 | }
  121 | 
  122 | export async function snap(page: Page): Promise<Snap> {
  123 |   return page.evaluate(() => {
  124 |     const s = (window as unknown as G).__gunsemble!.getState();
  125 |     return {
  126 |       status: s.status,
  127 |       firearmId: s.build?.firearmId ?? null,
  128 |       platform: s.build?.platform ?? null,
  129 |       picks: { ...(s.build?.picks ?? {}) },
  130 |       parts: s.assembly?.parts?.length ?? 0,
  131 |       explode: s.explode,
  132 |       code: s.build ? s.code() : "",
  133 |     };
  134 |   });
  135 | }
  136 | 
  137 | /** Open the configurator (lite renderer) and wait until it is ready. */
  138 | export async function openConfigurator(page: Page, query = ""): Promise<void> {
  139 |   const sep = query ? `&${query}` : "";
  140 |   await page.goto(`/configurator?q=lite${sep}`);
  141 |   await waitReady(page);
  142 | }
  143 | 
  144 | /** The search combobox, opening the phone's search sheet first when needed. */
  145 | export async function openSearch(page: Page, info: TestInfo): Promise<Locator> {
  146 |   if (isPhone(info)) {
  147 |     await page.getByRole("button", { name: "Search firearms, parts, makers" }).click();
  148 |   }
  149 |   const box = page.getByRole("combobox", { name: "Search firearms, parts, makers" });
  150 |   await expect(box).toBeVisible();
  151 |   return box;
  152 | }
  153 | 
  154 | /** Search for text and return the listbox. */
  155 | export async function search(page: Page, info: TestInfo, text: string): Promise<Locator> {
  156 |   const box = await openSearch(page, info);
  157 |   await box.fill(text);
  158 |   return page.getByRole("listbox", { name: "Search results" });
  159 | }
  160 | 
  161 | /** Wait for the parts search to finish (it indexes every platform on first use). */
  162 | export async function partsSettled(page: Page): Promise<void> {
  163 |   await expect(page.getByText("Searching parts and accessories")).toBeHidden({ timeout: 120_000 });
  164 | }
  165 | 
  166 | /** Press a header action (Save, Share, Saved builds, Reset, Detailed/Simple view), in the More menu on a phone. */
  167 | export async function headerAction(
  168 |   page: Page,
  169 |   info: TestInfo,
  170 |   action: "save" | "share" | "saved" | "reset" | "detailed" | "simple" | "dashboard" | "home" | "ask",
  171 | ): Promise<void> {
  172 |   const menuLabel = {
  173 |     save: "Save build",
  174 |     share: "Share build",
  175 |     saved: "Saved builds and compare",
  176 |     reset: "Reset to stock",
  177 |     detailed: "Detailed view",
  178 |     simple: "Simple view",
  179 |     dashboard: "Retailer dashboard",
  180 |     home: "Home",
  181 |     ask: "Ask the assistant",
  182 |   }[action];
  183 |   const direct = isPhone(info)
  184 |     ? null
  185 |     : action === "save"
  186 |       ? page.getByRole("button", { name: "Save", exact: true })
  187 |       : action === "share"
  188 |         ? page.getByRole("button", { name: "Share", exact: true })
  189 |         : null;
  190 |   if (direct) {
  191 |     await direct.click();
  192 |     return;
  193 |   }
  194 |   await page.getByRole("button", { name: "More", exact: true }).click();
  195 |   await page.getByRole("menuitem", { name: menuLabel }).click();
  196 | }
  197 | 
  198 | export const CATEGORY_NAV = (page: Page) => page.getByRole("navigation", { name: "Parts by category" });
  199 | 
  200 | export async function openCategory(page: Page, short: string): Promise<Locator> {
> 201 |   await CATEGORY_NAV(page).getByRole("button", { name: short, exact: true }).click();
      |                                                                              ^ TimeoutError: locator.click: Timeout 60000ms exceeded.
  202 |   const titles: Record<string, string> = {
  203 |     Optics: "Optics and sights",
  204 |     Barrel: "Barrel and muzzle",
  205 |     Stock: "Stock and grip",
  206 |     Accessories: "Handguard and accessories",
  207 |     Magazine: "Magazine",
  208 |     Internals: "Action and internals",
  209 |     Finish: "Finish",
  210 |   };
  211 |   const drawer = page.getByRole("complementary", { name: titles[short] ?? short });
  212 |   await expect(drawer).toBeVisible();
  213 |   return drawer;
  214 | }
  215 | 
  216 | /** True when a screenshot of the canvas has real content (several distinct colours, not one flat fill). */
  217 | export async function canvasHasContent(page: Page): Promise<{ distinct: number; dominant: number }> {
  218 |   const buf = await page.locator("canvas").first().screenshot();
  219 |   const b64 = buf.toString("base64");
  220 |   return page.evaluate(async (data) => {
  221 |     const img = new Image();
  222 |     img.src = `data:image/png;base64,${data}`;
  223 |     await img.decode();
  224 |     const c = document.createElement("canvas");
  225 |     c.width = Math.min(img.width, 400);
  226 |     c.height = Math.min(img.height, 300);
  227 |     const g = c.getContext("2d")!;
  228 |     g.drawImage(img, 0, 0, c.width, c.height);
  229 |     const px = g.getImageData(0, 0, c.width, c.height).data;
  230 |     const counts = new Map<number, number>();
  231 |     for (let i = 0; i < px.length; i += 4) {
  232 |       const k = ((px[i] >> 4) << 8) | ((px[i + 1] >> 4) << 4) | (px[i + 2] >> 4);
  233 |       counts.set(k, (counts.get(k) ?? 0) + 1);
  234 |     }
  235 |     const total = px.length / 4;
  236 |     return { distinct: counts.size, dominant: Math.max(...counts.values()) / total };
  237 |   }, b64);
  238 | }
  239 | 
  240 | export interface CatalogFirearm {
  241 |   id: string;
  242 |   brand: string;
  243 |   model: string;
  244 |   family: string;
  245 |   type: string;
  246 |   platform: string;
  247 |   status: "researched" | "listed";
  248 |   caliber: string;
  249 |   capacity?: string;
  250 |   summary: string;
  251 |   specs: { label: string; value: string }[];
  252 |   sources: unknown[];
  253 |   msrp?: unknown;
  254 |   [k: string]: unknown;
  255 | }
  256 | 
  257 | export async function catalog(page: Page): Promise<CatalogFirearm[]> {
  258 |   const r = await page.request.get("/api/catalog/firearms");
  259 |   expect(r.ok()).toBeTruthy();
  260 |   return (await r.json()).firearms as CatalogFirearm[];
  261 | }
  262 | 
  263 | /** No horizontal scroll at the current width. */
  264 | export async function expectNoHScroll(page: Page): Promise<void> {
  265 |   const o = await page.evaluate(() => ({
  266 |     sw: document.documentElement.scrollWidth,
  267 |     iw: window.innerWidth,
  268 |     bw: document.body.scrollWidth,
  269 |   }));
  270 |   expect(o.sw, `scrollWidth ${o.sw} > innerWidth ${o.iw}`).toBeLessThanOrEqual(o.iw);
  271 | }
  272 | 
```