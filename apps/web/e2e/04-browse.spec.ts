import {
  CATEGORY_NAV,
  catalog,
  expect,
  isPhone,
  must,
  PHONE_BAR,
  settle,
  snap,
  test,
  useSharedPage,
  waitReady,
} from "./helpers";

async function openBrowser(page: import("@playwright/test").Page) {
  if ((page.viewportSize()?.width ?? 1000) < 500)
    await PHONE_BAR(page)
      .getByRole("button", { name: "Firearm", exact: true })
      .tap();
  else
    await CATEGORY_NAV(page)
      .getByRole("button", { name: "Firearm", exact: true })
      .click();
  const panel = page.getByRole("region", { name: "Choose a firearm" });
  await expect(panel).toBeVisible();
  return panel;
}

async function openById(page: import("@playwright/test").Page, id: string) {
  await page.evaluate(
    (i) =>
      (
        window as unknown as {
          __gunsemble: { getState(): { openFirearm(x: string): unknown } };
        }
      ).__gunsemble
        .getState()
        .openFirearm(i),
    id
  );
  await waitReady(page, id);
}

test.describe("browsing firearms", () => {
  const shared = useSharedPage();
  test.beforeEach(async () => settle(shared.page));

  test("by type: a type opens to model lines, a model line expands to variants, a variant opens", async () => {
    const page = shared.page;
    const all = await catalog(page);
    const panel = await openBrowser(page);
    await expect(
      panel.getByRole("button", { name: "By type" })
    ).toHaveAttribute("aria-pressed", "true");
    // class totals add up to the catalog (the "All" chip carries the count)
    const total = all.length;
    await expect(
      panel
        .getByRole("group", { name: "Firearm class" })
        .getByRole("button", { name: /^All/ })
    ).toContainText(String(total));

    const type = panel.getByRole("button", { name: /^Striker-fired pistols/ });
    await expect(type).toBeVisible();
    if ((await type.getAttribute("aria-expanded")) !== "true")
      await type.click();
    await expect(type).toHaveAttribute("aria-expanded", "true");
    // a long list opens in steps, never all at once
    const strikerLines = new Set(
      all
        .filter((f) => f.type === "handgun.striker")
        .map((f) => `${f.brand}|${f.family}`)
    ).size;
    await panel
      .getByRole("button", {
        name: new RegExp(`^Show all ${strikerLines} model lines`),
      })
      .click();
    const line = panel
      .getByRole("button", { name: /Glock\s*Glock 19\s*\d+ variants/ })
      .first();
    await line.scrollIntoViewIfNeeded();
    await expect(line).toBeVisible();
    await line.click();
    await expect(line).toHaveAttribute("aria-expanded", "true");
    const variants = all.filter((f) => f.family === "Glock 19");
    expect(variants.length).toBeGreaterThan(2);
    await expect(line).toContainText(`${variants.length} variants`);
    // open the Gen5 one
    const gen5 = panel
      .getByRole("button", { name: /^G19 Gen5(?!\s*MOS)/ })
      .first();
    await gen5.click();
    await waitReady(page, "glock-19-gen5");
    expect((await snap(page)).firearmId).toBe("glock-19-gen5");
    await expect(panel).toBeHidden();
  });

  test("by maker: makers are counted, one opens to its model lines", async () => {
    const page = shared.page;
    const all = await catalog(page);
    const makers = new Set(all.map((f) => f.brand));
    const panel = await openBrowser(page);
    await panel.getByRole("button", { name: "By maker" }).click();
    await expect(panel.getByText(`${makers.size} makers`)).toBeVisible();
    const glock = panel.getByRole("button", { name: /^Glock\b/ }).first();
    await glock.scrollIntoViewIfNeeded();
    await glock.click();
    await expect(panel.getByText(/^Glock 19\b/).first()).toBeVisible();
    // a maker with no research is quiet but present
    const unresearched = [...makers].find((m) =>
      all.filter((f) => f.brand === m).every((f) => f.status === "listed")
    );
    if (unresearched) {
      await panel
        .getByRole("textbox", { name: "Filter firearms" })
        .fill(unresearched);
      await expect(
        panel.getByText(new RegExp(unresearched)).first()
      ).toBeVisible();
    }
  });

  test("the filter finds firearms and says when nothing matches", async () => {
    const page = shared.page;
    const panel = await openBrowser(page);
    const filter = panel.getByRole("textbox", { name: "Filter firearms" });
    await filter.fill("p320");
    await expect(panel.getByText(/\d+ matches|Top 80 matches/)).toBeVisible();
    await filter.fill("zzqqxx");
    await expect(panel.getByText(/No firearms match/)).toBeVisible();
    await panel.getByRole("button", { name: "Clear filter" }).click();
    await expect(filter).toHaveValue("");
  });

  test("the variant picker switches variant within the model line", async () => {
    const page = shared.page;
    await openById(page, "glock-19-gen5-mos");
    const all = await catalog(page);
    const family = must(
      all.find((f) => f.id === "glock-19-gen5-mos"),
      "glock-19-gen5-mos"
    ).family;
    await page.getByRole("button", { name: /^Your build:/ }).click();
    const picker = page
      .getByRole("button", {
        name: new RegExp(`^${family}, .*Choose another of \\d+ variants`),
      })
      .last();
    await expect(picker).toBeVisible();
    await picker.click();
    const menu = page.getByRole("menu");
    await expect(menu).toBeVisible();
    const radios = menu.getByRole("menuitemradio");
    expect(await radios.count()).toBeGreaterThan(1);
    const other = menu.getByRole("menuitemradio", { checked: false }).first();
    await other.click();
    await expect
      .poll(async () => (await snap(page)).firearmId, { timeout: 90_000 })
      .not.toBe("glock-19-gen5-mos");
    await waitReady(page);
    const now = must((await snap(page)).firearmId, "an open firearm");
    expect(all.find((f) => f.id === now)?.family).toBe(family);
  });

  test("the variant picker is offered (desktop header; phone Build sheet)", async ({}, info) => {
    const page = shared.page;
    await openById(page, "glock-19-gen5-mos");
    if (isPhone(info))
      await PHONE_BAR(page)
        .getByRole("button", { name: "Build", exact: true })
        .tap();
    await expect(
      page.getByRole("button", { name: /Choose another of \d+ variants/ })
    ).toBeVisible();
  });
});
