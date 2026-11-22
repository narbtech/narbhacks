# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: 02-simple-view.spec.ts >> configurator, simple view >> choosing another option changes the build and the summary, and Remove clears an optional part
- Location: e2e/02-simple-view.spec.ts:63:7

# Error details

```
TimeoutError: locator.getAttribute: Timeout 60000ms exceeded.
Call log:
  - waiting for getByRole('complementary', { name: 'Optics and sights' }).getByRole('button', { pressed: false }).and(locator(':enabled')).first().locator('xpath=ancestor::*[@data-product][1]')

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
              - button "Optics" [pressed] [ref=e107]
              - button "Barrel" [ref=e116]
              - button "Stock" [ref=e119]
              - button "Accessories" [ref=e125]
              - button "Magazine" [ref=e128]
              - button "Internals" [ref=e133]
              - button "Finish" [ref=e145]
            - complementary "Optics and sights" [ref=e152]:
              - generic [ref=e153]:
                - button "Back" [ref=e154]
                - heading "Optics and sights" [level=2] [ref=e157]
                - button "Close" [ref=e158]
              - generic [ref=e163]:
                - generic [ref=e164]:
                  - button "Optic None" [expanded] [active] [ref=e165]:
                    - generic [ref=e166]:
                      - generic [ref=e167]: Optic
                      - generic [ref=e168]: None
                  - generic [ref=e171]:
                    - generic [ref=e173]:
                      - button "HS510C Holosun Check fit $310 sample" [ref=e174]:
                        - generic [ref=e175]:
                          - generic [ref=e176]: HS510C
                          - generic [ref=e177]:
                            - generic [ref=e178]: Holosun
                            - generic [ref=e179]: Check fit
                        - generic [ref=e182]:
                          - generic [ref=e183]: $310
                          - generic "Sample price for this demo, not a real quote" [ref=e184]: sample
                      - button "Details" [ref=e185]
                    - generic [ref=e187]:
                      - button "HS403B micro dot Holosun Check fit $180 sample" [ref=e188]:
                        - generic [ref=e189]:
                          - generic [ref=e190]: HS403B micro dot
                          - generic [ref=e191]:
                            - generic [ref=e192]: Holosun
                            - generic [ref=e193]: Check fit
                        - generic [ref=e196]:
                          - generic [ref=e197]: $180
                          - generic "Sample price for this demo, not a real quote" [ref=e198]: sample
                      - button "Details" [ref=e199]
                    - generic [ref=e201]:
                      - button "EXPS3-0 EOTech Check fit $770 sample" [ref=e202]:
                        - generic [ref=e203]:
                          - generic [ref=e204]: EXPS3-0
                          - generic [ref=e205]:
                            - generic [ref=e206]: EOTech
                            - generic [ref=e207]: Check fit
                        - generic [ref=e210]:
                          - generic [ref=e211]: $770
                          - generic "Sample price for this demo, not a real quote" [ref=e212]: sample
                      - button "Details" [ref=e213]
                    - generic [ref=e215]:
                      - button "Micro T-2 Aimpoint Check fit $880 sample" [ref=e216]:
                        - generic [ref=e217]:
                          - generic [ref=e218]: Micro T-2
                          - generic [ref=e219]:
                            - generic [ref=e220]: Aimpoint
                            - generic [ref=e221]: Check fit
                        - generic [ref=e224]:
                          - generic [ref=e225]: $880
                          - generic "Sample price for this demo, not a real quote" [ref=e226]: sample
                      - button "Details" [ref=e227]
                    - generic [ref=e229]:
                      - button "MRO Trijicon Check fit $480 sample" [ref=e230]:
                        - generic [ref=e231]:
                          - generic [ref=e232]: MRO
                          - generic [ref=e233]:
                            - generic [ref=e234]: Trijicon
                            - generic [ref=e235]: Check fit
                        - generic [ref=e238]:
                          - generic [ref=e239]: $480
                          - generic "Sample price for this demo, not a real quote" [ref=e240]: sample
                      - button "Details" [ref=e241]
                    - generic [ref=e243]:
                      - button "ACOG TA31 4x32 Trijicon Check fit $1,300 sample" [ref=e244]:
                        - generic [ref=e245]:
                          - generic [ref=e246]: ACOG TA31 4x32
                          - generic [ref=e247]:
                            - generic [ref=e248]: Trijicon
                            - generic [ref=e249]: Check fit
                        - generic [ref=e252]:
                          - generic [ref=e253]: $1,300
                          - generic "Sample price for this demo, not a real quote" [ref=e254]: sample
                      - button "Details" [ref=e255]
                    - generic [ref=e257]:
                      - button "Razor HD Gen II-E 1-6x24 Vortex Check fit $1,400 sample" [ref=e258]:
                        - generic [ref=e259]:
                          - generic [ref=e260]: Razor HD Gen II-E 1-6x24
                          - generic [ref=e261]:
                            - generic [ref=e262]: Vortex
                            - generic [ref=e263]: Check fit
                        - generic [ref=e266]:
                          - generic [ref=e267]: $1,400
                          - generic "Sample price for this demo, not a real quote" [ref=e268]: sample
                      - button "Details" [ref=e269]
                - button "Magnifier None" [ref=e271]:
                  - generic [ref=e272]:
                    - generic [ref=e273]: Magnifier
                    - generic [ref=e274]: None
                - button "Iron sights None" [ref=e278]:
                  - generic [ref=e279]:
                    - generic [ref=e280]: Iron sights
                    - generic [ref=e281]: None
    - button "Looking for something?" [ref=e284]
  - generic:
    - generic:
      - generic:
        - generic:
          - generic:
            - generic:
              - button "Open Next.js Dev Tools"
  - alert [ref=e288]
  - generic:
    - generic: "Step 1 of 8: Move the model"
    - dialog [ref=e290]:
      - paragraph [ref=e292]: Step 1 of 8
      - heading "Move the model" [level=2] [ref=e302]
      - paragraph [ref=e304]: Drag to turn it. Scroll to zoom, and right-drag to slide it. Try it now.
      - generic [ref=e305]:
        - button "Skip tour" [ref=e306]
        - button "Next" [ref=e308]
```

# Test source

```ts
  1   | import { CATEGORY_NAV, expect, isPhone, openCategory, openConfigurator, snap, test } from "./helpers";
  2   | 
  3   | const CATS = ["Optics", "Barrel", "Stock", "Accessories", "Magazine", "Internals", "Finish"] as const;
  4   | 
  5   | test.describe("configurator, simple view", () => {
  6   |   test("opens ready on its default firearm with the simple layout", async ({ page }, info) => {
  7   |     await openConfigurator(page);
  8   |     const s = await snap(page);
  9   |     expect(s.status).toBe("ready");
  10  |     expect(s.firearmId).toBeTruthy();
  11  |     expect(s.parts).toBeGreaterThan(5);
  12  |     await expect(page.getByRole("heading", { name: "Configurator", level: 1 })).toBeAttached();
  13  |     // up to eight category buttons in one row
  14  |     const buttons = CATEGORY_NAV(page).getByRole("button");
  15  |     const n = await buttons.count();
  16  |     expect(n).toBeGreaterThanOrEqual(2);
  17  |     expect(n).toBeLessThanOrEqual(8);
  18  |     await expect(CATEGORY_NAV(page).getByRole("button", { name: "Firearm" })).toBeVisible();
  19  |     // summary pill: parts, estimated total, parts to check
  20  |     const pill = page.getByRole("button", { name: /^Your build: \d+ parts?, .*\d+ to check/ });
  21  |     await expect(pill).toBeVisible();
  22  |     await expect(pill).toContainText(/estimate/i);
  23  |     // view cluster
  24  |     await expect(page.getByRole("button", { name: "Reset view" })).toBeVisible();
  25  |     await expect(page.getByRole("button", { name: "View options" })).toBeVisible();
  26  |     if (!isPhone(info)) {
  27  |       await expect(page.getByRole("button", { name: "Save", exact: true })).toBeVisible();
  28  |       await expect(page.getByRole("button", { name: "Share", exact: true })).toBeVisible();
  29  |     }
  30  |     await expect(page.getByText("Illustrative 3D model")).toBeVisible();
  31  |   });
  32  | 
  33  |   for (const c of CATS) {
  34  |     test(`the ${c} button opens the drawer with its slots, and again closes it`, async ({ page }) => {
  35  |       await openConfigurator(page);
  36  |       const btn = CATEGORY_NAV(page).getByRole("button", { name: c, exact: true });
  37  |       test.skip((await btn.count()) === 0, `${c} is not offered on this firearm`);
  38  |       const drawer = await openCategory(page, c);
  39  |       await expect(btn).toHaveAttribute("aria-pressed", "true");
  40  |       if (c === "Finish") {
  41  |         await expect(drawer.getByRole("button").nth(1)).toBeVisible();
  42  |       } else {
  43  |         const slots = drawer.locator("button[aria-expanded]:not([data-product] *)");
  44  |         const none = drawer.getByText("Nothing to change here on this firearm.");
  45  |         expect((await slots.count()) + (await none.count()), `${c}: slots or an honest empty note`).toBeGreaterThan(0);
  46  |         if (await slots.count()) {
  47  |           await slots.first().click();
  48  |           await expect(drawer.locator("[data-product]").first()).toBeVisible();
  49  |         }
  50  |       }
  51  |       await btn.click();
  52  |       await expect(page.getByRole("complementary")).toHaveCount(0);
  53  |     });
  54  |   }
  55  | 
  56  |   test("the Firearm button opens the firearm browser", async ({ page }) => {
  57  |     await openConfigurator(page);
  58  |     await CATEGORY_NAV(page).getByRole("button", { name: "Firearm", exact: true }).click();
  59  |     await expect(page.getByRole("textbox", { name: "Filter firearms" })).toBeVisible();
  60  |   });
  61  | 
  62  |   test("choosing another option changes the build and the summary, and Remove clears an optional part", async ({ page }) => {
  63  |     await openConfigurator(page);
  64  |     const before = await snap(page);
  65  |     const pill = page.getByRole("button", { name: /^Your build:/ });
  66  |     const pillBefore = await pill.getAttribute("aria-label");
  67  | 
  68  |     // fit an optic into the empty optic slot
  69  |     const drawer = await openCategory(page, "Optics");
  70  |     await drawer.locator("button[aria-expanded]:not([data-product] *)").first().click();
  71  |     expect(before.picks.optic ?? null).toBeNull();
  72  |     const option = drawer.getByRole("button", { pressed: false }).and(page.locator(":enabled")).first();
  73  |     const productId = await option.locator("xpath=ancestor::*[@data-product][1]").getAttribute("data-product");
> 74  |     await option.click();
      |                                                                                   ^ TimeoutError: locator.getAttribute: Timeout 60000ms exceeded.
  75  |     await expect.poll(async () => (await snap(page)).picks.optic).toBe(productId);
  76  |     const after = await snap(page);
  77  |     expect(after.parts, "a fitted optic adds a part to the model").toBeGreaterThan(before.parts);
  78  |     expect(after.code).not.toBe(before.code);
  79  |     await expect(pill).not.toHaveAttribute("aria-label", pillBefore!);
  80  |     await expect(drawer.locator(`[data-product="${productId}"] button[aria-pressed="true"]`)).toBeVisible();
  81  |     expect(await pill.getAttribute("aria-label")).toMatch(/\d+ parts/);
  82  | 
  83  |     // an optional part can be removed
  84  |     await drawer.getByRole("button", { name: "Remove", exact: true }).click();
  85  |     await expect.poll(async () => (await snap(page)).picks.optic ?? null).toBeNull();
  86  |     await expect(pill).toHaveAttribute("aria-label", pillBefore!);
  87  |     expect((await snap(page)).parts).toBe(before.parts);
  88  |   });
  89  | 
  90  |   test("replacing a fitted part swaps it", async ({ page }) => {
  91  |     await openConfigurator(page);
  92  |     const before = await snap(page);
  93  |     const drawer = await openCategory(page, "Barrel");
  94  |     await drawer.locator("button[aria-expanded]:not([data-product] *)").first().click();
  95  |     const current = drawer.getByRole("button", { pressed: true });
  96  |     await expect(current.first()).toBeVisible();
  97  |     const other = drawer.getByRole("button", { pressed: false }).and(page.locator(":enabled")).first();
  98  |     const id = await other.locator("xpath=ancestor::*[@data-product][1]").getAttribute("data-product");
  99  |     await other.click();
  100 |     await expect.poll(async () => (await snap(page)).picks.barrel).toBe(id);
  101 |     expect((await snap(page)).picks.barrel).not.toBe(before.picks.barrel);
  102 |   });
  103 | 
  104 |   test("a part that does not fit is not selectable and explains why", async ({ page }) => {
  105 |     await openConfigurator(page);
  106 |     const before = await snap(page);
  107 |     const drawer = await openCategory(page, "Accessories");
  108 |     await drawer.locator("button[aria-expanded]:not([data-product] *)").first().click();
  109 |     const blocked = drawer.locator("[data-product]").filter({ has: page.locator("button[disabled]") }).first();
  110 |     await expect(blocked, "default handguard slot has at least one option that cannot fit").toBeVisible();
  111 |     await expect(blocked.locator("button[disabled]")).toBeDisabled();
  112 |     await expect(blocked).toContainText("Does not fit");
  113 |     await blocked.getByRole("button", { name: "Details" }).click();
  114 |     await expect(blocked.getByText("Fitment verification")).toBeVisible();
  115 |     await expect(blocked.locator("li").first(), "a reason is given").toBeVisible();
  116 |     await expect(blocked.locator("li").first()).not.toBeEmpty();
  117 |     // a forced click does nothing
  118 |     await blocked.locator("button[disabled]").click({ force: true, noWaitAfter: true, timeout: 3_000 }).catch(() => undefined);
  119 |     expect((await snap(page)).picks.handguard).toBe(before.picks.handguard);
  120 |   });
  121 | 
  122 |   test("Escape closes the drawer", async ({ page }, info) => {
  123 |     test.skip(isPhone(info), "no hardware keyboard on a phone; the Close button is covered in the phone spec");
  124 |     await openConfigurator(page);
  125 |     await openCategory(page, "Stock");
  126 |     await page.keyboard.press("Escape");
  127 |     await expect(page.getByRole("complementary")).toHaveCount(0);
  128 |   });
  129 | 
  130 |   test("the summary pill opens the build summary with the estimate labelled", async ({ page }) => {
  131 |     await openConfigurator(page);
  132 |     await page.getByRole("button", { name: /^Your build:/ }).click();
  133 |     const d = page.getByRole("complementary", { name: "Your build" });
  134 |     await expect(d).toBeVisible();
  135 |     await expect(d).toContainText(/estimate|sample|MSRP/i);
  136 |   });
  137 | });
  138 | 
```