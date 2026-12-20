// usage: node dbg.js <debugdir> <outprefix> <plat> <view> <focus|-> <zoom|-> <modes comma e.g. 0,1,2,3,4>
const { chromium } = require('playwright');
(async () => {
  const [dir, out, plat = 'ar15', view = 'right', focus = '-', zoom = '-', modes = '0,1'] = process.argv.slice(2);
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
  await page.goto('file://' + dir + '/index.html?q=high#configurator');
  await page.waitForTimeout(5000);
  await page.addStyleTag({ content: 'body *:not(canvas):not(:has(canvas)){visibility:hidden!important}' });
  await page.evaluate(async (p) => { await window.__gs.ue.getState().openPlatform(p); }, plat);
  await page.waitForTimeout(1500);
  await page.evaluate((v) => { const st = window.__gs.ue.getState(); st.select(null); st.setView(v); }, view);
  await page.waitForTimeout(3500);
  if (focus !== '-') { await page.evaluate((k) => { const st = window.__gs.ue.getState(); st.select(k); st.focusOn(k); }, focus); await page.waitForTimeout(2500); await page.evaluate(() => window.__gs.ue.getState().setOpenSlot(null)); await page.waitForTimeout(600); }
  if (zoom !== '-') { await page.evaluate((z) => window.__gs.tr.zoomBy(z), Number(zoom)); await page.waitForTimeout(2000); }
  await page.evaluate(() => window.__gs.ue.getState().select(null)); await page.waitForTimeout(1200);
  const c = await page.$('canvas'); const box = await c.boundingBox();
  for (const m of modes.split(',')) {
    await page.evaluate((m) => {
      const g = window.__gsxPr; const want = m > 0 ? 1 : 0;
      if ((g.PR.debug || 0) !== want) { g.PR.debug = want; for (const mat of g.mats().values()) mat.needsUpdate = true; }
      g.G.gsxGlob.value.z = m; window.__gs.tr.orbit(0.00011, 0);
    }, Number(m));
    await page.waitForTimeout(3500);
    await page.screenshot({ path: `${out}-m${m}.png`, clip: box });
    console.log('mode', m);
  }
  console.log(logs.slice(0, 6).join('\n'));
  await browser.close();
})();
