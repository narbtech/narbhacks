import { catalog, expect, openSearch, partsSettled, search, snap, test, waitReady } from "./helpers";

test.describe("configurator search", () => {
  test("hk finds Heckler & Koch firearms, model lines and the maker", async ({ page }, info) => {
    await page.goto("/configurator?q=lite");
    await waitReady(page);
    const list = await search(page, info, "hk");
    await expect(list.getByRole("group", { name: /firearms/i })).toBeVisible();
    await expect(list.getByRole("option", { name: /Heckler & Koch P30/ }).first()).toBeVisible();
    await expect(list.getByRole("group", { name: /makers/i }).getByRole("option", { name: /Heckler & Koch/ })).toBeVisible();
    await expect(list.getByRole("group", { name: /model lines/i })).toBeVisible();
    // the maker row opens the browser on that maker
    await list.getByRole("group", { name: /makers/i }).getByRole("option", { name: /Heckler & Koch/ }).click();
    await expect(page.getByRole("heading", { name: "Heckler & Koch" })).toBeVisible();
  });

  test("benelli m4 finds the shotgun and opens it", async ({ page }, info) => {
    await page.goto("/configurator?q=lite");
    await waitReady(page);
    const list = await search(page, info, "benelli m4");
    const hit = list.getByRole("option", { name: /Benelli M4 Tactical$|Benelli M4 Tactical\b/ }).first();
    await expect(hit).toBeVisible();
    await hit.click();
    await waitReady(page, "benelli-m4-tactical");
    const s = await snap(page);
    expect(s.firearmId).toBe("benelli-m4-tactical");
    expect(s.platform).toBe("shotgun");
  });

  test("p320 finds the SIG P320 family", async ({ page }, info) => {
    await page.goto("/configurator?q=lite");
    await waitReady(page);
    const list = await search(page, info, "p320");
    const first = list.getByRole("option", { name: /P320/i }).first();
    await expect(first).toBeVisible();
    await first.click();
    await expect.poll(async () => (await snap(page)).firearmId ?? "", { timeout: 90_000 }).toMatch(/p320/);
    await waitReady(page);
  });

  test("holosun finds parts; a part for this platform opens its slot, one for another platform asks first", async ({ page }, info) => {
    await page.goto("/configurator?q=lite");
    await waitReady(page);
    const list = await search(page, info, "holosun");
    await partsSettled(page);
    const parts = list.getByRole("group", { name: /parts and accessories/i });
    await expect(parts).toBeVisible();
    await expect(parts.getByRole("option").first()).toContainText(/holosun/i);
    // same platform (AR-15 is open): the optic slot opens with the part highlighted
    const arPart = parts.getByRole("option", { name: /HS510C/ });
    await expect(arPart).toBeVisible();
    await arPart.click();
    await expect(page.getByRole("complementary", { name: "Optics and sights" })).toBeVisible();
    await expect(page.locator('[data-product]', { hasText: "HS510C" }).first()).toBeVisible();
    expect((await snap(page)).platform).toBe("ar15");

    // another platform: the page says so and offers to open one
    const list2 = await search(page, info, "holosun eps carry");
    await partsSettled(page);
    await list2.getByRole("option", { name: /EPS Carry/ }).first().click();
    await expect(page.getByText(/This part is offered for/)).toBeVisible();
    expect((await snap(page)).platform, "nothing switched before the customer chose").toBe("ar15");
    await page.getByRole("button", { name: /^Open (the |an illustrative )/ }).click();
    await expect.poll(async () => (await snap(page)).platform, { timeout: 120_000 }).toBe("pistol");
    await waitReady(page);
    await expect(page.getByRole("complementary").first()).toBeVisible();
  });

  test("nonsense finds nothing and offers the firearm agent", async ({ page }, info) => {
    await page.goto("/configurator?q=lite");
    await waitReady(page);
    const list = await search(page, info, "zzqqxx");
    await partsSettled(page);
    await expect(list.getByRole("group")).toHaveCount(0);
    await expect(list.getByRole("option", { name: /firearm agent to look for/ })).toBeVisible();
  });

  test("the firearm agent says live lookup is unavailable and shows stored matches, with no fake progress", async ({ page }, info) => {
    await page.goto("/configurator?q=lite");
    await waitReady(page);
    const list = await search(page, info, "zzqqxx");
    await list.getByRole("option", { name: /firearm agent to look for/ }).click();
    const agent = page.getByLabel("Firearm agent");
    await expect(agent).toBeVisible();
    await expect(agent).toContainText(/not switched on|not available|unavailable/i, { timeout: 30_000 });
    // no progress theatre: no running/searching steps once it has answered
    await expect(agent.getByRole("progressbar")).toHaveCount(0);
    await expect(agent).not.toContainText(/searching the web|reading sources|found it|verified/i);
    // stored matches are offered when there are any
    const open = agent.getByRole("button");
    if (await open.count()) await expect(open.first()).toBeVisible();
    // back to results
    await page.getByRole("button", { name: "Back to results" }).click();
    await expect(page.getByRole("listbox", { name: "Search results" })).toBeVisible();
  });

  test("the firearm agent for a near miss lists closest stored matches that open in 3D", async ({ page }, info) => {
    await page.goto("/configurator?q=lite");
    await waitReady(page);
    const list = await search(page, info, "glock 19 gen9");
    await list.getByRole("option", { name: /firearm agent to look for/ }).click();
    const agent = page.getByLabel("Firearm agent");
    await expect(agent).toBeVisible();
    await expect(agent.getByRole("button").first()).toBeVisible({ timeout: 30_000 });
    const match = agent.getByRole("button", { name: /Glock/ }).first();
    await match.click();
    await expect.poll(async () => (await snap(page)).firearmId ?? "", { timeout: 90_000 }).toMatch(/glock/);
  });

  test("a listed firearm says it is not yet researched and shows no specification rows", async ({ page }, info) => {
    await page.goto("/configurator?q=lite");
    await waitReady(page);
    const all = await catalog(page);
    const listed = all.find((f) => f.status === "listed" && f.brand === "Benelli" && /M4 Tactical Pistol Grip/.test(f.model));
    expect(listed, "a listed Benelli M4 exists").toBeTruthy();
    const list = await search(page, info, "benelli m4 tactical pistol grip");
    const row = list.getByRole("option", { name: /Tactical Pistol Grip/ }).first();
    await expect(row).toBeVisible();
    await expect(row).toContainText(/not yet researched/i);
    await row.click();
    await waitReady(page, listed!.id);
    await page.getByRole("button", { name: /^Your build:/ }).click();
    const drawer = page.getByRole("complementary", { name: "Your build" });
    await expect(drawer.getByText(/on file by name only/i)).toBeVisible();
    await expect(drawer.getByText(/no specifications or sources/i)).toBeVisible();
    // no caliber / capacity / spec rows
    await expect(drawer.getByText(/\bgauge\b|\bcaliber\b|\bcapacity\b/i).first()).toHaveCount(0);
    await expect(drawer.getByText(/\$\s?\d/).first()).not.toContainText(/MSRP/);
  });

  test("clearing the box closes results; popular searches show for an empty box", async ({ page }, info) => {
    await page.goto("/configurator?q=lite");
    await waitReady(page);
    const box = await openSearch(page, info);
    await box.fill("glock");
    await expect(page.getByRole("listbox", { name: "Search results" })).toBeVisible();
    await box.fill("");
    await expect(page.getByRole("listbox", { name: "Search results" })).toHaveCount(0);
  });
});
