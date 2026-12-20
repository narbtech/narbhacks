// usage: node sig.js <debugdir> [quality] [plats] : per platform, open time, SDF time and mesh sizes before and after thinning
const { chromium } = require('playwright');
(async () => {
  const [dir, q = 'high', pl] = process.argv.slice(2);
  const plats = (pl || 'ar15,pistol,ak,bolt,shotgun,m1911,revolver,lever,rimfire,pcc,hammer,breakaction,bullpup,classic').split(',');
  const browser = await chromium.launch({ headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
  const errs = [];
  page.on('pageerror', e => errs.push(e.message));
  await page.goto('file://' + dir + '/index.html?q=' + q + '#configurator');
  await page.waitForTimeout(4000);
  for (const plat of plats) {
    const r = await page.evaluate(async (plat) => {
      const g = window.__gs; let t0 = 0, t1 = 0;
      if (plat !== 'ar15') { g.gsxTimes.length = 0; g.gsxRErrs.length = 0; t0 = performance.now(); await g.ue.getState().openPlatform(plat); t1 = performance.now(); await new Promise(r => setTimeout(r, 2500)); }
      let ms = 0, tris = 0, raw = 0, mesh = 0, thin = 0;
      for (const t of g.gsxTimes) { ms += t[1]; tris += t[2]; mesh += t[3] || 0; thin += t[4] || 0; raw += t[5] || 0; }
      return { plat, open: Math.round(t1 - t0), n: g.gsxTimes.length, sdfMs: ms, mesh, thin, raw, tris, rerrs: g.gsxRErrs.slice(0, 3) };
    }, plat);
    console.log(JSON.stringify(r));
  }
  console.log('pageErrors', JSON.stringify(errs.slice(0, 10)));
  await browser.close();
})();
