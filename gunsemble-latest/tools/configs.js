// usage: node configs.js <dir> <outprefix> <platform> <json list of {name, picks, finishes, explode, view}>
const { chromium } = require('playwright');
(async () => {
  const [dir, outp, plat, listS, w = '1600', h = '1000'] = process.argv.slice(2);
  const list = JSON.parse(listS);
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
  await page.goto('file://' + dir + '/index.html?q=high#configurator');
  await page.waitForTimeout(5000);
  await page.addStyleTag({ content: '[data-keep-clear],[data-keep-tags-clear],header,nav{visibility:hidden!important}' });
  await page.evaluate(async (p) => { const st = window.__gs.ue.getState(); if (p.startsWith('fa:')) await st.openFirearm(p.slice(3)); else await st.openPlatform(p); }, plat);
  await page.waitForTimeout(1500);
  for (const c of list) {
    const t0 = Date.now();
    await page.evaluate((c) => { const s = window.__gs.ue.getState(); for (const k in (c.picks || {})) s.setPick(k, c.picks[k]); for (const k in (c.finishes || {})) s.setFinish(k, c.finishes[k]); s.setExplode(c.explode || 0); if (c.cam) window.__gs.views[c.view] = c.cam; s.setView(c.view || 'right'); if (c.state) window.__gs.ue.setState(c.state); }, c);
    const tb = Date.now() - t0;
    await page.waitForTimeout(c.wait || 4000);
    const cv = await page.$('canvas'); const box = cv ? await cv.boundingBox() : null;
    await page.screenshot({ path: `${outp}-${c.name}.png`, clip: box || undefined });
    const errs = await page.evaluate(() => ((window.__gs && window.__gs.gsxRErrs) || []).slice());
    const tms = await page.evaluate(() => { const t = (window.__gs && window.__gs.gsxTimes) || []; const r = t.slice(); t.length = 0; return r; });
    if (tms.length) console.log('  sdf', JSON.stringify(tms));
    console.log('shot', c.name, 'ms', tb, errs.length ? 'ERRS ' + JSON.stringify(errs.slice(-3)) : '');
  }
  console.log(logs.slice(0, 20).join('\n'));
  await browser.close();
})();
