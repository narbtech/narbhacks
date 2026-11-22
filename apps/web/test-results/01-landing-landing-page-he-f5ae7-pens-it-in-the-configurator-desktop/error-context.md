# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: 01-landing.spec.ts >> landing page >> hero search finds glock 19 and opens it in the configurator
- Location: e2e/01-landing.spec.ts:25:7

# Error details

```
Error: opened firearm

expect(received).toMatch(expected)

Expected pattern: /glock-19/
Received string:  "bcm-recce-16-mcmr"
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
            - generic:
              - navigation "Parts by category" [ref=e103]:
                - button "Firearm" [ref=e104]
                - button "Optics" [ref=e107]
                - button "Barrel" [ref=e116]
                - button "Stock" [ref=e119]
                - button "Accessories" [ref=e125]
                - button "Magazine" [ref=e128]
                - button "Internals" [ref=e133]
                - button "Finish" [ref=e145]
              - status: Drag to turn · right-drag to move · scroll or + and − to zoom · double-click a part to look closer
    - button "Looking for something?" [ref=e152]
  - generic:
    - generic:
      - generic:
        - generic:
          - generic:
            - generic:
              - button "Open Next.js Dev Tools"
  - alert [ref=e156]: Configurator · Gunsemble
```

# Test source

```ts
  1   | import { expect, isPhone, snap, test, waitReady } from "./helpers";
  2   | 
  3   | test.describe("landing page", () => {
  4   |   test("loads with a header, hero, catalog figures and no console errors", async ({ page }) => {
  5   |     await page.goto("/?q=lite");
  6   |     await expect(page.getByRole("link", { name: "Launch Configurator" }).first()).toBeVisible();
  7   |     await expect(page.getByRole("combobox")).toBeVisible();
  8   |     await expect(page.getByText("Build It.").first()).toBeVisible();
  9   |     // catalog figures come from the data, and must match the API
  10  |     const list = (await (await page.request.get("/api/catalog/firearms")).json()).firearms as { status: string; brand: string }[];
  11  |     const researched = list.filter((f) => f.status === "researched").length;
  12  |     const makers = new Set(list.map((f) => f.brand)).size;
  13  |     await expect(page.getByText(`${list.length} firearms on file`)).toBeVisible();
  14  |     await expect(page.getByText(`${researched} researched, with sources`)).toBeVisible();
  15  |     await expect(page.getByText(`${makers} makers`).first()).toBeVisible();
  16  |     // sections
  17  |     for (const t of ["How it works", "Compatibility you can trust", "AI-assisted discovery", "For retailers", "Request a demo"]) {
  18  |       await expect(page.getByText(t, { exact: false }).first()).toBeAttached();
  19  |     }
  20  |     // give the live model a moment and make sure it did not crash the page
  21  |     await expect(page.locator("canvas").first()).toBeVisible({ timeout: 120_000 });
  22  |     await expect(page.getByText("Illustrative model", { exact: false }).first()).toBeVisible();
  23  |   });
  24  | 
  25  |   test("hero search finds glock 19 and opens it in the configurator", async ({ page }) => {
  26  |     await page.goto("/?q=lite");
  27  |     const box = page.getByRole("combobox");
  28  |     await box.fill("glock 19");
  29  |     const list = page.getByRole("listbox", { name: "Matching firearms" });
  30  |     await expect(list).toBeVisible();
  31  |     const options = list.getByRole("option");
  32  |     await expect(options.first()).toContainText(/glock/i);
  33  |     await options.first().click();
  34  |     await page.waitForURL(/\/configurator/, { timeout: 60_000 });
  35  |     await waitReady(page);
  36  |     const s = await snap(page);
> 37  |     expect(s.firearmId, "opened firearm").toMatch(/glock-19/);
      |                                           ^ Error: opened firearm
  38  |     if (!isPhone(test.info())) await expect(page.getByRole("button", { name: /Glock .*Choose another firearm/ })).toBeVisible();
  39  |   });
  40  | 
  41  |   test("hero search: Enter on a query opens the first match", async ({ page }) => {
  42  |     test.fail(true, "DEFECT: Enter with results listed but none arrowed to opens the default firearm, not the top match (HeroSearch.tsx onSubmit -> open(null))");
  43  |     await page.goto("/?q=lite");
  44  |     const box = page.getByRole("combobox");
  45  |     await box.fill("benelli m4");
  46  |     await expect(page.getByRole("listbox", { name: "Matching firearms" }).getByRole("option").first()).toBeVisible();
  47  |     await box.press("Enter");
  48  |     await page.waitForURL(/\/configurator/, { timeout: 60_000 });
  49  |     await waitReady(page);
  50  |     expect((await snap(page)).firearmId).toMatch(/benelli-m4/);
  51  |   });
  52  | 
  53  |   test("hero search with nothing found says so", async ({ page }) => {
  54  |     await page.goto("/?q=lite");
  55  |     await page.getByRole("combobox").fill("zzqqxx");
  56  |     await expect(page.getByText(/no (firearm|match)|nothing|not found|couldn.t find/i).first()).toBeVisible();
  57  |   });
  58  | 
  59  |   test("Launch Configurator opens the configurator", async ({ page }) => {
  60  |     await page.goto("/?q=lite");
  61  |     await page.getByRole("link", { name: "Launch Configurator" }).first().click();
  62  |     await page.waitForURL(/\/configurator/);
  63  |     await waitReady(page);
  64  |     expect((await snap(page)).status).toBe("ready");
  65  |   });
  66  | 
  67  |   test("the firearm switcher and Break it down slider work", async ({ page }) => {
  68  |     await page.goto("/?q=lite");
  69  |     await expect(page.locator("canvas").first()).toBeVisible({ timeout: 120_000 });
  70  |     const label = page.getByText(/^FIG\. /i).first().locator("..");
  71  |     const before = await label.innerText();
  72  |     await page.getByRole("button", { name: /^Pistol:/ }).click();
  73  |     await expect(label).not.toHaveText(before, { timeout: 60_000 });
  74  |     await expect(label).toContainText(/glock/i);
  75  |     const slider = page.locator('input[type="range"]').first();
  76  |     await slider.fill("60");
  77  |     await expect(page.getByText("60%").first()).toBeVisible();
  78  |   });
  79  | 
  80  |   test("demo request validates and says nothing was sent", async ({ page }) => {
  81  |     const posts: string[] = [];
  82  |     page.on("request", (r) => {
  83  |       if (r.method() !== "GET" && !r.url().includes("/_next/") && !r.url().includes("__nextjs")) posts.push(`${r.method()} ${r.url()}`);
  84  |     });
  85  |     await page.goto("/?q=lite");
  86  |     const submit = page.getByRole("button", { name: "Request a demo" });
  87  |     await submit.scrollIntoViewIfNeeded();
  88  |     await submit.click();
  89  |     await expect(page.getByRole("textbox", { name: /your name/i })).toHaveAttribute("aria-invalid", "true");
  90  |     await expect(page.getByRole("textbox", { name: /work email/i })).toHaveAttribute("aria-invalid", "true");
  91  |     await expect(page.getByText(/Request not sent/i)).toHaveCount(0);
  92  | 
  93  |     await page.getByRole("textbox", { name: /your name/i }).fill("Pat Retailer");
  94  |     await page.getByRole("textbox", { name: /store or company/i }).fill("Main Street Arms");
  95  |     await page.getByRole("textbox", { name: /work email/i }).fill("not-an-email");
  96  |     await submit.click();
  97  |     await expect(page.getByRole("textbox", { name: /work email/i })).toHaveAttribute("aria-invalid", "true");
  98  | 
  99  |     await page.getByRole("textbox", { name: /work email/i }).fill("pat@example.com");
  100 |     await submit.click();
  101 |     await expect(page.getByText("Request not sent: preview only")).toBeVisible();
  102 |     await expect(page.getByText(/Nothing was sent/)).toBeVisible();
  103 |     expect(posts, "no network write on demo submit").toEqual([]);
  104 |     // never claims success
  105 |     await expect(page.getByText(/thank you|we.ll be in touch|request received|submitted successfully/i)).toHaveCount(0);
  106 |   });
  107 | });
  108 | 
```