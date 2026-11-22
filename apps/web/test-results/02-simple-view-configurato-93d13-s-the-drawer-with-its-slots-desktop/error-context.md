# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: 02-simple-view.spec.ts >> configurator, simple view >> every category button opens the drawer with its slots
- Location: e2e/02-simple-view.spec.ts:33:7

# Error details

```
Test timeout of 240000ms exceeded.
```

```
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByRole('complementary')
Expected: 0
Received: undefined

Call log:
  - Expect "toHaveCount" getByRole('complementary') with timeout 45000ms
  - waiting for getByRole('complementary')
  - Protocol error (Runtime.callFunctionOn): Internal server error, session closed.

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
              - button "Barrel" [active] [ref=e116]
              - button "Stock" [ref=e119]
              - button "Accessories" [ref=e125]
              - button "Magazine" [ref=e128]
              - button "Internals" [ref=e133]
              - button "Finish" [ref=e145]
    - button "Looking for something?" [ref=e152]
  - generic:
    - generic:
      - generic:
        - generic:
          - generic:
            - generic:
              - button "Open Next.js Dev Tools"
  - alert [ref=e156]
  - generic:
    - generic: "Step 1 of 8: Move the model"
    - dialog [ref=e158]:
      - paragraph [ref=e160]: Step 1 of 8
      - heading "Move the model" [level=2] [ref=e170]
      - paragraph [ref=e172]: Drag to turn it. Scroll to zoom, and right-drag to slide it. Try it now.
      - generic [ref=e173]:
        - button "Skip tour" [ref=e174]
        - button "Next" [ref=e176]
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
  33  |   test("every category button opens the drawer with its slots", async ({ page }) => {
  34  |     await openConfigurator(page);
  35  |     for (const c of CATS) {
  36  |       const btn = CATEGORY_NAV(page).getByRole("button", { name: c, exact: true });
  37  |       if (!(await btn.count())) continue;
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
  51  |       // pressing the same category again closes it
  52  |       await btn.click();
> 53  |       await expect(page.getByRole("complementary")).toHaveCount(0);
      |                                                     ^ Error: expect(locator).toHaveCount(expected) failed
  54  |     }
  55  |   });
  56  | 
  57  |   test("the Firearm button opens the firearm browser", async ({ page }) => {
  58  |     await openConfigurator(page);
  59  |     await CATEGORY_NAV(page).getByRole("button", { name: "Firearm", exact: true }).click();
  60  |     await expect(page.getByRole("textbox", { name: "Filter firearms" })).toBeVisible();
  61  |   });
  62  | 
  63  |   test("choosing another option changes the build and the summary, and Remove clears an optional part", async ({ page }) => {
  64  |     await openConfigurator(page);
  65  |     const before = await snap(page);
  66  |     const pill = page.getByRole("button", { name: /^Your build:/ });
  67  |     const pillBefore = await pill.getAttribute("aria-label");
  68  | 
  69  |     // fit an optic into the empty optic slot
  70  |     const drawer = await openCategory(page, "Optics");
  71  |     await drawer.locator("button[aria-expanded]:not([data-product] *)").first().click();
  72  |     expect(before.picks.optic ?? null).toBeNull();
  73  |     const option = drawer.getByRole("button", { pressed: false }).and(page.locator(":enabled")).first();
  74  |     const productId = await option.locator("xpath=ancestor::*[@data-product][1]").getAttribute("data-product");
  75  |     await option.click();
  76  |     await expect.poll(async () => (await snap(page)).picks.optic).toBe(productId);
  77  |     const after = await snap(page);
  78  |     expect(after.parts, "a fitted optic adds a part to the model").toBeGreaterThan(before.parts);
  79  |     expect(after.code).not.toBe(before.code);
  80  |     await expect(pill).not.toHaveAttribute("aria-label", pillBefore!);
  81  |     await expect(drawer.locator(`[data-product="${productId}"] button[aria-pressed="true"]`)).toBeVisible();
  82  |     expect(await pill.getAttribute("aria-label")).toMatch(/\d+ parts/);
  83  | 
  84  |     // an optional part can be removed
  85  |     await drawer.getByRole("button", { name: "Remove", exact: true }).click();
  86  |     await expect.poll(async () => (await snap(page)).picks.optic ?? null).toBeNull();
  87  |     await expect(pill).toHaveAttribute("aria-label", pillBefore!);
  88  |     expect((await snap(page)).parts).toBe(before.parts);
  89  |   });
  90  | 
  91  |   test("replacing a fitted part swaps it", async ({ page }) => {
  92  |     await openConfigurator(page);
  93  |     const before = await snap(page);
  94  |     const drawer = await openCategory(page, "Barrel");
  95  |     await drawer.locator("button[aria-expanded]:not([data-product] *)").first().click();
  96  |     const current = drawer.getByRole("button", { pressed: true });
  97  |     await expect(current.first()).toBeVisible();
  98  |     const other = drawer.getByRole("button", { pressed: false }).and(page.locator(":enabled")).first();
  99  |     const id = await other.locator("xpath=ancestor::*[@data-product][1]").getAttribute("data-product");
  100 |     await other.click();
  101 |     await expect.poll(async () => (await snap(page)).picks.barrel).toBe(id);
  102 |     expect((await snap(page)).picks.barrel).not.toBe(before.picks.barrel);
  103 |   });
  104 | 
  105 |   test("a part that does not fit is not selectable and explains why", async ({ page }) => {
  106 |     await openConfigurator(page);
  107 |     const before = await snap(page);
  108 |     const drawer = await openCategory(page, "Accessories");
  109 |     await drawer.locator("button[aria-expanded]:not([data-product] *)").first().click();
  110 |     const blocked = drawer.locator("[data-product]").filter({ has: page.locator("button[disabled]") }).first();
  111 |     await expect(blocked, "default handguard slot has at least one option that cannot fit").toBeVisible();
  112 |     await expect(blocked.locator("button[disabled]")).toBeDisabled();
  113 |     await expect(blocked).toContainText("Does not fit");
  114 |     await blocked.getByRole("button", { name: "Details" }).click();
  115 |     await expect(blocked.getByText("Fitment verification")).toBeVisible();
  116 |     await expect(blocked.locator("li").first(), "a reason is given").toBeVisible();
  117 |     await expect(blocked.locator("li").first()).not.toBeEmpty();
  118 |     // a forced click does nothing
  119 |     await blocked.locator("button[disabled]").click({ force: true, noWaitAfter: true, timeout: 3_000 }).catch(() => undefined);
  120 |     expect((await snap(page)).picks.handguard).toBe(before.picks.handguard);
  121 |   });
  122 | 
  123 |   test("Escape closes the drawer", async ({ page }, info) => {
  124 |     test.skip(isPhone(info), "no hardware keyboard on a phone; the Close button is covered in the phone spec");
  125 |     await openConfigurator(page);
  126 |     await openCategory(page, "Stock");
  127 |     await page.keyboard.press("Escape");
  128 |     await expect(page.getByRole("complementary")).toHaveCount(0);
  129 |   });
  130 | 
  131 |   test("the summary pill opens the build summary with the estimate labelled", async ({ page }) => {
  132 |     await openConfigurator(page);
  133 |     await page.getByRole("button", { name: /^Your build:/ }).click();
  134 |     const d = page.getByRole("complementary", { name: "Your build" });
  135 |     await expect(d).toBeVisible();
  136 |     await expect(d).toContainText(/estimate|sample|MSRP/i);
  137 |   });
  138 | });
  139 | 
```