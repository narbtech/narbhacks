// usage: node plat.js <dir> <outprefix> <platforms comma> [explode] [w] [h] [views comma] [extra json]
// extra: {"isolate":"key","quality":"high","zoom":1.0,"hideUi":true}
const { chromium } = require('playwright');
(async () => {
  const [dir, outp, plats, explode = '0', w = '1600', h = '1000', views = 'hero', extraS = '{}'] = process.argv.slice(2);
  const extra = JSON.parse(extraS);
  const browser = await chromium.launch({ headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: +w, height: +h } });
  const logs = [];
  page.on('pageerror', e => logs.push('PAGEERROR: ' + e.message));
  page.on('console', m => { const t = m.text(); if (m.type() === 'error' || /gsx/.test(t)) logs.push('CONSOLE ' + m.type() + ': ' + t.slice(0, 300)); });
  await page.addInitScript(() => {
    try { localStorage.setItem('gunsemble:gesture-hint', '1'); sessionStorage.setItem('gunsemble:intro-seen', '1'); } catch (e) {}
    const st = document.createElement('style'); st.textContent = '.gs-tour{display:none!important}';
    document.addEventListener('DOMContentLoaded', () => document.head.appendChild(st));
  });
  await page.goto('file://' + dir + '/index.html?q=' + (extra.quality || 'high') + '#configurator');
  await page.waitForTimeout(5000);
  if (extra.hideUi) await page.addStyleTag({ content: '[data-keep-clear],[data-keep-tags-clear],header,nav{visibility:hidden!important}' });
  for (const p of plats.split(',')) {
    const t0 = Date.now();
    await page.evaluate(async (p) => { const st = window.__gs.ue.getState(); if (p.startsWith('fa:')) await st.openFirearm(p.slice(3)); else await st.openPlatform(p); }, p);
    const tb = Date.now() - t0;
    await page.waitForTimeout(1500);
    if (+explode) await page.evaluate((e) => window.__gs.ue.getState().setExplode(e), +explode);
    if (extra.isolate) await page.evaluate((k) => { const s = window.__gs.ue.getState(); s.select(k); s.setIsolate(true); }, extra.isolate);
    if (extra.finishes) await page.evaluate((f) => { const s = window.__gs.ue.getState(); for (const k in f) s.setFinish(k, f[k]); }, extra.finishes);
    if (extra.picks) await page.evaluate((f) => { const s = window.__gs.ue.getState(); for (const k in f) s.setPick(k, f[k]); }, extra.picks);
    for (const v of views.split(',')) {
      await page.evaluate((v) => window.__gs.ue.getState().setView(v), v);
      await page.waitForTimeout(+(extra.wait || 4500));
      if (extra.focus) { await page.evaluate((k) => { const s = window.__gs.ue.getState(); s.select(k); s.focusOn(k); }, extra.focus); await page.waitForTimeout(2500); }
      if (extra.orbit) { await page.evaluate((o) => window.__gs.tr.orbit(o[0], o[1]), extra.orbit); await page.waitForTimeout(1500); }
      if (extra.zoom) { await page.evaluate((z) => window.__gs.tr.zoomBy(z), extra.zoom); await page.waitForTimeout(2500); }
      if (extra.deselect) { await page.evaluate(() => window.__gs.ue.getState().select(null)); await page.waitForTimeout(1200); }
      const c = await page.$('canvas');
      const box = c ? await c.boundingBox() : null;
      await page.screenshot({ path: `${outp}-${p.replace(/[:\/]/g, '_')}-${v}.png`, clip: box || undefined });
    }
    const errs = await page.evaluate(() => ((window.__gs && window.__gs.gsxRErrs) || []));
    console.log('shot', p, 'open ms', tb, errs.length ? 'ERRS ' + JSON.stringify(errs.slice(0, 5)) : '');
  }
  console.log(logs.slice(0, 20).join('\n'));
  await browser.close();
})();
