// Opens each build in cases.json, reads the owner tools (ammo panel, zero card, owner file) and reports page errors.
// usage: node tools/owner_check.js "$PWD/debug" tools/owner_cases.json /tmp/owner-out [w] [h] [tools/owner_saved.json]
// cases: [{ t: "fa:id" | "platform", name, picks?, shots? }]; SHOT_DPR=2 SHOT_EXT=jpg for sharper pictures
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const [dir, casesF, outd, w = '1440', h = '1000', savedF] = process.argv.slice(2);
  const cases = JSON.parse(fs.readFileSync(casesF, 'utf8'));
  const saved = savedF ? JSON.parse(fs.readFileSync(savedF, 'utf8')) : null;
  fs.mkdirSync(outd, { recursive: true });
  const browser = await chromium.launch({ headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await browser.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: +(process.env.SHOT_DPR || 1) });
  const EXT = process.env.SHOT_EXT || 'png', SO = EXT === 'jpg' ? { quality: 84 } : {};
  const page = await ctx.newPage();
  let logs = [];
  page.on('pageerror', e => logs.push('PAGEERROR: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') logs.push('CONSOLE: ' + m.text().slice(0, 300)); });
  await page.addInitScript((saved) => {
    try {
      localStorage.setItem('gunsemble:gesture-hint', '1');
      sessionStorage.setItem('gunsemble:intro-seen', '1');
      if (saved) localStorage.setItem('gunsemble:library', JSON.stringify(saved));
    } catch (e) {}
    const st = document.createElement('style');
    st.textContent = '.gs-tour{display:none!important}';
    document.addEventListener('DOMContentLoaded', () => document.head.appendChild(st));
  }, saved);
  await page.goto('file://' + dir + '/index.html?q=lite#configurator');
  await page.waitForTimeout(4000);
  const results = [];
  for (const c of cases) {
    logs = [];
    const r = { name: c.name || c.t };
    try {
      await page.evaluate(async (p) => {
        const st = window.__gs.ue.getState();
        if (p.startsWith('fa:')) await st.openFirearm(p.slice(3)); else await st.openPlatform(p);
      }, c.t);
      await page.waitForTimeout(1800);
      if (c.picks) {
        await page.evaluate((f) => { const s = window.__gs.ue.getState(); for (const k in f) s.setPick(k, f[k]); }, c.picks);
        await page.waitForTimeout(900);
      }
      const skip = await page.$('button:has-text("Skip tour")');
      if (skip && await skip.isVisible()) { await skip.click(); await page.waitForTimeout(300); }
      let sec = await page.$('section[aria-label="Ammo and performance"]');
      if (!sec || !(await sec.isVisible())) {
        const bs = await page.$$('button');
        for (const b of bs) { const tx = (await b.innerText()).trim(); if ((/estimate|est\.|total|msrp|listed price/i.test(tx) && /parts?/i.test(tx) || tx === 'Build') && await b.isVisible()) { await b.click(); break; } }
        await page.waitForTimeout(800);
        const tabs = await page.$$('[role=tab]');
        for (const t of tabs) { const tx = (await t.innerText()).trim(); if (tx === 'Build' && await t.isVisible()) { await t.click(); break; } }
        await page.waitForTimeout(600);
        sec = await page.$('section[aria-label="Ammo and performance"]');
      }
      const info = await page.evaluate(() => {
        const s = document.querySelector('section[aria-label="Ammo and performance"]');
        const rc = document.querySelector('section[aria-label="Maker safety notices"]');
        return { code: window.__gs.ue.getState().code(), ammo: s ? s.innerText : null, recall: rc ? rc.innerText : null };
      });
      r.code = info.code; r.ammo = info.ammo; r.recall = info.recall;
      const slug = (c.name || c.t).replace(/[^a-z0-9]+/gi, '-');
      if (sec && c.shots) { await sec.scrollIntoViewIfNeeded(); await page.waitForTimeout(250); await sec.screenshot({ path: outd + '/' + slug + '-ammo.' + EXT, ...SO }); }
      const rcs = await page.$('section[aria-label="Maker safety notices"]');
      if (rcs && c.shots) { await rcs.scrollIntoViewIfNeeded(); await rcs.screenshot({ path: outd + '/' + slug + '-recall.' + EXT, ...SO }); }
      const zb = await page.$('section[aria-label="Ammo and performance"] button.gsx-btn.p');
      if (zb) {
        await zb.click(); await page.waitForTimeout(700);
        r.zero = await page.evaluate(() => { const d = document.querySelector('[aria-label="Zero and holdover card"]'); return d ? d.innerText.slice(0, 900) : null; });
        if (c.shots) await page.screenshot({ path: outd + '/' + slug + '-zero.' + EXT, ...SO });
        await page.keyboard.press('Escape'); await page.waitForTimeout(250);
      }
      const ob = await page.$$('section[aria-label="Ammo and performance"] button.gsx-btn');
      for (const b of ob) {
        if (/Owner file/.test(await b.innerText())) {
          await b.click(); await page.waitForTimeout(700);
          r.owner = await page.evaluate(() => { const d = document.querySelector('[aria-label="Owner file"]'); return d ? d.innerText : null; });
          if (c.shots) await page.screenshot({ path: outd + '/' + slug + '-owner.' + EXT, ...SO });
          await page.keyboard.press('Escape'); await page.waitForTimeout(250);
          break;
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
