// Round-2 owner tools check: opens each case, reads the new summary sections and the planner, reports page errors.
// usage: node tools/owner2_check.js "$PWD/debug" tools/owner2_cases.json /tmp/o2-out [w] [h] [tools/owner2_saved.json]
// cases: [{ t: "fa:id" | "platform", name, picks?, shots?, chip?, holster?, planner? }]; SHOT_DPR=2 for sharper pictures
const { chromium } = require('playwright');
const fs = require('fs');
const SECS = ['Ammo and performance', 'Muzzle threads and suppressors', 'Holster fit and travel', 'Case fit and travel', 'Controls and handedness'];
(async () => {
  const [dir, casesF, outd, w = '1440', h = '1000', savedF] = process.argv.slice(2);
  const cases = JSON.parse(fs.readFileSync(casesF, 'utf8'));
  const saved = savedF ? JSON.parse(fs.readFileSync(savedF, 'utf8')) : null;
  fs.mkdirSync(outd, { recursive: true });
  const browser = await chromium.launch({ headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await browser.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: +(process.env.SHOT_DPR || 1) });
  const page = await ctx.newPage();
  let logs = [];
  page.on('pageerror', e => logs.push('PAGEERROR: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') logs.push('CONSOLE: ' + m.text().slice(0, 300)); });
  await page.addInitScript((saved) => {
    try {
      localStorage.setItem('gunsemble:gesture-hint', '1');
      sessionStorage.setItem('gunsemble:intro-seen', '1');
      localStorage.setItem('gunsemble.tutorial.v1', JSON.stringify({ home: true, configurator: true }));
      if (saved && !localStorage.getItem('gunsemble:library')) localStorage.setItem('gunsemble:library', JSON.stringify(saved));
    } catch (e) {}
  }, saved);
  await page.goto('file://' + dir + '/index.html?q=lite#configurator');
  await page.waitForTimeout(4000);
  const results = [];
  const openSummary = async () => {
    const sec = await page.$('section[aria-label="Ammo and performance"]');
    if (sec && await sec.isVisible()) return;
    const bs = await page.$$('button');
    for (const b of bs) { const tx = (await b.innerText()).trim(); if ((/estimate|est\.|total|msrp|listed price/i.test(tx) && /parts?/i.test(tx) || tx === 'Build') && await b.isVisible()) { await b.click(); break; } }
    await page.waitForTimeout(700);
    const tabs = await page.$$('[role=tab]');
    for (const t of tabs) { const tx = (await t.innerText()).trim(); if (tx === 'Build' && await t.isVisible()) { await t.click(); break; } }
    await page.waitForTimeout(500);
  };
  for (const c of cases) {
    logs = [];
    const r = { name: c.name || c.t };
    const slug = (c.name || c.t).replace(/[^a-z0-9]+/gi, '-');
    try {
      await page.evaluate(async (p) => { const st = window.__gs.ue.getState(); if (p.startsWith('fa:')) await st.openFirearm(p.slice(3)); else await st.openPlatform(p); }, c.t);
      await page.waitForTimeout(1600);
      if (c.picks) { await page.evaluate((f) => { const s = window.__gs.ue.getState(); for (const k in f) s.setPick(k, f[k]); }, c.picks); await page.waitForTimeout(900); }
      await openSummary();
      if (c.chip) {
        const chips = await page.$$('section[aria-label="Ammo and performance"] .gsx-chip');
        r.chips = [];
        for (const b of chips) r.chips.push((await b.innerText()).trim());
        for (const b of chips) if ((await b.innerText()).trim() === c.chip) { await b.click(); break; }
        await page.waitForTimeout(500);
      }
      if (c.holster) {
        const hb = await page.$('section[aria-label="Holster fit and travel"] button.gsx-btn:not(.ghost)');
        if (hb) { await hb.click(); await page.waitForTimeout(300); }
        await page.evaluate(() => { window.__gs.ue.getState().setPick('light', 'pl-x300'); });
        await page.waitForTimeout(700);
      }
      r.code = await page.evaluate(() => window.__gs.ue.getState().code());
      r.sec = await page.evaluate((names) => { const o = {}; names.forEach(n => { const s = document.querySelector('section[aria-label="' + n + '"]'); if (s) o[n] = s.innerText; }); return o; }, SECS);
      if (c.shots) for (const n of SECS.slice(1)) {
        const s = await page.$('section[aria-label="' + n + '"]');
        if (s) { await s.scrollIntoViewIfNeeded(); await page.waitForTimeout(200); await s.screenshot({ path: outd + '/' + slug + '-' + n.split(' ')[0].toLowerCase() + '.png' }); }
      }
      if (c.planner) {
        const pb = await page.$('section[aria-label="Muzzle threads and suppressors"] button.gsx-btn');
        if (pb) {
          await pb.click(); await page.waitForTimeout(2500);
          r.planner = await page.evaluate(() => { const d = document.querySelector('[aria-label="One suppressor for several guns"]'); return d ? d.innerText : null; });
          await page.screenshot({ path: outd + '/' + slug + '-planner.png' });
          await page.keyboard.press('Escape'); await page.waitForTimeout(300);
        }
      }
    } catch (e) { r.err = String(e).slice(0, 300); }
    r.logs = logs.slice(0, 8);
    results.push(r);
    console.log('== ' + r.name + (r.err ? ' ERR ' + r.err : '') + (r.logs.length ? ' LOGS ' + r.logs.join(' | ') : ''));
  }
  fs.writeFileSync(outd + '/results.json', JSON.stringify(results, null, 1));
  await browser.close();
})();
