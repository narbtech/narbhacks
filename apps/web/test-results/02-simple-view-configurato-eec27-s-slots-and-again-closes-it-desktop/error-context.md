# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: 02-simple-view.spec.ts >> configurator, simple view >> the Barrel button opens the drawer with its slots, and again closes it
- Location: e2e/02-simple-view.spec.ts:35:9

# Error details

```
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByRole('complementary')
Expected: 0
Received: 1
Timeout:  45000ms

Call log:
  - Expect "toHaveCount" getByRole('complementary') with timeout 45000ms
  - waiting for getByRole('complementary')
    42 × locator resolved to 1 element
       - unexpected value "1"

```

# Page snapshot

```yaml
- generic [ref=f1e1]:
  - generic [ref=f1e2]:
    - generic [ref=f1e3]:
      - banner [ref=f1e4]:
        - button "Back" [ref=f1e5]
        - link "Home" [ref=f1e8] [cursor=pointer]:
          - /url: /
          - img "Gunsemble" [ref=f1e10]
        - generic [ref=f1e25]:
          - combobox "Search firearms, parts, makers" [ref=f1e26]
          - generic: /
        - button "Bravo Company RECCE-16 MCMR Carbine. Choose another firearm" [ref=f1e29]:
          - generic [ref=f1e30]: Bravo Company RECCE-16 MCMR Carbine
        - generic [ref=f1e33]:
          - button "Save" [ref=f1e34]
          - button "Share" [ref=f1e37]
          - 'button "Profile: guest. Open menu" [ref=f1e44]':
            - generic [ref=f1e49]: Guest
          - button "More" [ref=f1e52]
      - main [ref=f1e57]:
        - heading "Configurator" [level=1] [ref=f1e58]
        - application "3D view of the firearm. Arrow keys turn it, plus and minus zoom, F fits it to the screen." [ref=f1e59]:
          - generic [ref=f1e60]:
            - 'button "Your build: 11 parts, Estimated parts total $623, 9 to check. Open the summary." [ref=f1e65]':
              - generic [ref=f1e66]: 11 parts
              - generic [ref=f1e68]:
                - text: $623
                - generic [ref=f1e69]: estimate, parts only
              - generic [ref=f1e71]: 9 to check
            - generic:
              - generic:
                - paragraph: Illustrative 3D model
                - generic [ref=f1e73]:
                  - generic [ref=f1e74]:
                    - button "Zoom in (hold to keep zooming)" [ref=f1e75]
                    - button "Zoom out (hold to keep zooming)" [ref=f1e77]
                    - button "Fit the whole firearm" [ref=f1e79]
                    - button "Reset view" [ref=f1e85]
                  - generic [ref=f1e89]:
                    - generic [ref=f1e90]: Explode
                    - slider "Explode" [ref=f1e91] [cursor=pointer]: "0"
                    - generic [ref=f1e92]: 0%
                  - button "View options" [ref=f1e93]
              - group "Camera views" [ref=f1e95]:
                - button "Front three-quarter" [pressed] [ref=f1e96]
                - button "Right" [ref=f1e97]
                - button "Left" [ref=f1e98]
                - button "Top" [ref=f1e99]
                - button "Muzzle" [ref=f1e100]
                - button "Sights" [ref=f1e101]
            - navigation "Parts by category" [ref=f1e103]:
              - button "Firearm" [ref=f1e104]
              - button "Optics" [ref=f1e107]
              - button "Barrel" [active] [pressed] [ref=f1e116]
              - button "Stock" [ref=f1e119]
              - button "Accessories" [ref=f1e125]
              - button "Magazine" [ref=f1e128]
              - button "Internals" [ref=f1e133]
              - button "Finish" [ref=f1e145]
            - complementary "Barrel and muzzle" [ref=f1e152]:
              - generic [ref=f1e153]:
                - button "Back" [ref=f1e154]
                - heading "Barrel and muzzle" [level=2] [ref=f1e157]
                - button "Close" [ref=f1e158]
              - generic [ref=f1e163]:
                - button "Barrel Ballistic Advantage 16\" Modern Series" [ref=f1e165]:
                  - generic [ref=f1e166]:
                    - generic [ref=f1e167]: Barrel
                    - generic [ref=f1e168]: Ballistic Advantage 16" Modern Series
                - button "Muzzle device Mil-spec A2 flash hider" [ref=f1e172]:
                  - generic [ref=f1e173]:
                    - generic [ref=f1e174]: Muzzle device
                    - generic [ref=f1e175]: Mil-spec A2 flash hider
    - button "What are you looking for? Open the chat" [ref=f1e178]:
      - generic [ref=f1e181]: Looking for something?
  - generic:
    - generic:
      - generic:
        - generic:
          - generic:
            - generic:
              - button "Open Next.js Dev Tools":
                - generic:
                  - generic:
                    - text: Compiling
                    - generic:
                      - generic: .
                      - generic: .
                      - generic: .
  - alert [ref=f1e182]
```

# Test source

```ts
  1   | import { CATEGORY_NAV, expect, isPhone, openCategory, settle, snap, test, useSharedPage } from "./helpers";
  2   | 
  3   | const CATS = ["Optics", "Barrel", "Stock", "Accessories", "Magazine", "Internals", "Finish"] as const;
  4   | const SLOT = "button[aria-expanded]:not([data-product] *)";
  5   | const FREE = 'button[aria-pressed="false"]:enabled';
  6   | 
  7   | test.describe("configurator, simple view", () => {
  8   |   const shared = useSharedPage();
  9   |   test.beforeEach(async () => settle(shared.page));
  10  | 
  11  |   test("opens ready on its default firearm with the simple layout", async ({}, info) => {
  12  |     const page = shared.page;
  13  |     const s = await snap(page);
  14  |     expect(s.status).toBe("ready");
  15  |     expect(s.firearmId).toBeTruthy();
  16  |     expect(s.parts).toBeGreaterThan(5);
  17  |     await expect(page.getByRole("heading", { name: "Configurator", level: 1 })).toBeAttached();
  18  |     const n = await CATEGORY_NAV(page).getByRole("button").count();
  19  |     expect(n).toBeGreaterThanOrEqual(2);
  20  |     expect(n).toBeLessThanOrEqual(8);
  21  |     await expect(CATEGORY_NAV(page).getByRole("button", { name: "Firearm" })).toBeVisible();
  22  |     const pill = page.getByRole("button", { name: /^Your build: \d+ parts?, .*\d+ to check/ });
  23  |     await expect(pill).toBeVisible();
  24  |     await expect(pill).toContainText(/estimate|MSRP/i);
  25  |     await expect(page.getByRole("button", { name: "Reset view" })).toBeVisible();
  26  |     await expect(page.getByRole("button", { name: "View options" })).toBeVisible();
  27  |     if (!isPhone(info)) {
  28  |       await expect(page.getByRole("button", { name: "Save", exact: true })).toBeVisible();
  29  |       await expect(page.getByRole("button", { name: "Share", exact: true })).toBeVisible();
  30  |     }
  31  |     await expect(page.getByText("Illustrative 3D model")).toBeVisible();
  32  |   });
  33  | 
  34  |   for (const c of CATS) {
  35  |     test(`the ${c} button opens the drawer with its slots, and again closes it`, async () => {
  36  |       const page = shared.page;
  37  |       const btn = CATEGORY_NAV(page).getByRole("button", { name: c, exact: true });
  38  |       test.skip((await btn.count()) === 0, `${c} is not offered on this firearm`);
  39  |       const drawer = await openCategory(page, c);
  40  |       await expect(btn).toHaveAttribute("aria-pressed", "true");
  41  |       if (c === "Finish") {
  42  |         await expect(drawer.getByRole("button").nth(1)).toBeVisible();
  43  |       } else {
  44  |         const slots = drawer.locator(SLOT);
  45  |         const none = drawer.getByText("Nothing to change here on this firearm.");
  46  |         expect((await slots.count()) + (await none.count()), `${c}: slots or an honest empty note`).toBeGreaterThan(0);
  47  |         if (await slots.count()) {
  48  |           await slots.first().click();
  49  |           await expect(drawer.locator("[data-product]").first()).toBeVisible();
  50  |         }
  51  |       }
  52  |       await btn.click();
> 53  |       await expect(page.getByRole("complementary")).toHaveCount(0);
      |                                                     ^ Error: expect(locator).toHaveCount(expected) failed
  54  |     });
  55  |   }
  56  | 
  57  |   test("the Firearm button opens the firearm browser", async () => {
  58  |     const page = shared.page;
  59  |     await CATEGORY_NAV(page).getByRole("button", { name: "Firearm", exact: true }).click();
  60  |     await expect(page.getByRole("textbox", { name: "Filter firearms" })).toBeVisible();
  61  |   });
  62  | 
  63  |   test("choosing another option changes the build and the summary, and Remove clears an optional part", async () => {
  64  |     const page = shared.page;
  65  |     const before = await snap(page);
  66  |     const pill = page.getByRole("button", { name: /^Your build:/ });
  67  |     const pillBefore = await pill.getAttribute("aria-label");
  68  |     const drawer = await openCategory(page, "Optics");
  69  |     await drawer.locator(SLOT).first().click();
  70  |     expect(before.picks.optic ?? null).toBeNull();
  71  |     const option = drawer.locator(FREE).first();
  72  |     const productId = await option.locator("xpath=ancestor::*[@data-product][1]").getAttribute("data-product");
  73  |     await option.click();
  74  |     await expect.poll(async () => (await snap(page)).picks.optic).toBe(productId);
  75  |     const after = await snap(page);
  76  |     expect(after.parts, "a fitted optic adds a part to the model").toBeGreaterThan(before.parts);
  77  |     expect(after.code).not.toBe(before.code);
  78  |     await expect(pill).not.toHaveAttribute("aria-label", pillBefore!);
  79  |     await expect(drawer.locator(`[data-product="${productId}"] button[aria-pressed="true"]`)).toBeVisible();
  80  |     await drawer.getByRole("button", { name: "Remove", exact: true }).click();
  81  |     await expect.poll(async () => (await snap(page)).picks.optic ?? null).toBeNull();
  82  |     await expect(pill).toHaveAttribute("aria-label", pillBefore!);
  83  |     expect((await snap(page)).parts).toBe(before.parts);
  84  |   });
  85  | 
  86  |   test("replacing a fitted part swaps it", async () => {
  87  |     const page = shared.page;
  88  |     const before = await snap(page);
  89  |     const drawer = await openCategory(page, "Barrel");
  90  |     await drawer.locator(SLOT).first().click();
  91  |     await expect(drawer.locator('button[aria-pressed="true"]').first()).toBeVisible();
  92  |     const other = drawer.locator(FREE).first();
  93  |     const id = await other.locator("xpath=ancestor::*[@data-product][1]").getAttribute("data-product");
  94  |     await other.click();
  95  |     await expect.poll(async () => (await snap(page)).picks.barrel).toBe(id);
  96  |     expect((await snap(page)).picks.barrel).not.toBe(before.picks.barrel);
  97  |   });
  98  | 
  99  |   test("a part that does not fit is not selectable and explains why", async () => {
  100 |     const page = shared.page;
  101 |     const before = await snap(page);
  102 |     const drawer = await openCategory(page, "Accessories");
  103 |     await drawer.locator(SLOT).first().click();
  104 |     const blocked = drawer.locator("[data-product]").filter({ has: page.locator("button[disabled]") }).first();
  105 |     await expect(blocked, "default handguard slot has at least one option that cannot fit").toBeVisible();
  106 |     await expect(blocked.locator("button[disabled]")).toBeDisabled();
  107 |     await expect(blocked).toContainText("Does not fit");
  108 |     await blocked.getByRole("button", { name: "Details" }).click();
  109 |     await expect(blocked.getByText("Fitment verification")).toBeVisible();
  110 |     await expect(blocked.locator("li").first(), "a reason is given").toBeVisible();
  111 |     await expect(blocked.locator("li").first()).not.toBeEmpty();
  112 |     await blocked.locator("button[disabled]").click({ force: true, timeout: 3_000 }).catch(() => undefined);
  113 |     expect((await snap(page)).picks.handguard).toBe(before.picks.handguard);
  114 |   });
  115 | 
  116 |   test("Escape closes the drawer", async ({}, info) => {
  117 |     test.skip(isPhone(info), "no hardware keyboard on a phone; the Close button is covered in the phone spec");
  118 |     const page = shared.page;
  119 |     await openCategory(page, "Stock");
  120 |     await page.keyboard.press("Escape");
  121 |     await expect(page.getByRole("complementary")).toHaveCount(0);
  122 |   });
  123 | 
  124 |   test("the summary pill opens the build summary with the estimate labelled", async () => {
  125 |     const page = shared.page;
  126 |     await page.getByRole("button", { name: /^Your build:/ }).click();
  127 |     const d = page.getByRole("complementary", { name: "Your build" });
  128 |     await expect(d).toBeVisible();
  129 |     await expect(d).toContainText(/estimate|sample|MSRP/i);
  130 |   });
  131 | });
  132 | 
```