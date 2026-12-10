// usage: node probe.js <debugdir> <plat> <view> <quality> "<js expression returning JSON-able>" [png]
const { chromium } = require('playwright');
(async () => {
  const [dir, plat = 'ar15', view = 'hero', quality = 'high', expr = '1', png = ''] = process.argv.slice(2);
  const browser = await chromium.launch({ headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
  const logs = [];
  page.on('pageerror', e => logs.push('PAGEERROR: ' + e.message));
  page.on('console', m => { const t = m.text(); if (m.type() === 'error' || /gsx/.test(t)) logs.push('CONSOLE ' + m.type() + ': ' + t.slice(0, 900)); });
  await page.addInitScript(() => {
    try { localStorage.setItem('gunsemble:gesture-hint', '1'); sessionStorage.setItem('gunsemble:intro-seen', '1'); } catch (e) {}
    const st = document.createElement('style'); st.textContent = '.gs-tour{display:none!important}';
    document.addEventListener('DOMContentLoaded', () => document.head.appendChild(st));
  });
  await page.goto('file://' + dir + '/index.html?q=' + quality + '#configurator');
  await page.waitForTimeout(5000);
  await page.addStyleTag({ content: 'body *:not(canvas):not(:has(canvas)){visibility:hidden!important}' });
  await page.evaluate(async (p) => { await window.__gs.ue.getState().openPlatform(p); }, plat);
  await page.waitForTimeout(1500);
  await page.evaluate((v) => { const st = window.__gs.ue.getState(); st.select(null); st.setView(v); }, view);
  await page.waitForTimeout(4000);
  const r = await page.evaluate(expr);
  console.log(JSON.stringify(r));
  if (png) { const c = await page.$('canvas'); const box = await c.boundingBox(); await page.screenshot({ path: png, clip: box }); }
  const errs = await page.evaluate(() => ((window.__gs && window.__gs.gsxRErrs) || []));
  console.log(errs.length ? 'ERRS ' + JSON.stringify(errs.slice(0, 4)) : 'no gsxRErrs');
  console.log(logs.slice(0, 8).join('\n'));
  await browser.close();
})();
