const { chromium } = require('playwright');
(async () => {
  const [dir, q] = process.argv.slice(2);
  const plats = 'ar15,pistol,ak,bolt,shotgun,m1911,revolver,lever,rimfire,pcc,hammer,breakaction,bullpup,classic'.split(',');
  const browser = await chromium.launch({ headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
  const errs = [];
  page.on('pageerror', e => errs.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text().slice(0, 200)); });
  await page.goto('file://' + dir + '/index.html?q=' + (q || 'high') + '#configurator');
  await page.waitForTimeout(4000);
  for (const plat of plats) {
    const r = await page.evaluate(async (plat) => {
      const g = window.__gs; g.gsxTimes.length = 0; g.gsxRErrs.length = 0;
      const t0 = performance.now(); await g.ue.getState().openPlatform(plat); const t1 = performance.now();
      await new Promise(r => setTimeout(r, 300));
      let ms = 0, tris = 0, top = null;
      for (const t of g.gsxTimes) { ms += t[1]; tris += t[2]; if (!top || t[1] > top[1]) top = t; }
      return { plat, open: Math.round(t1 - t0), sdfMs: ms, sdfTris: tris, top, rerrs: g.gsxRErrs.slice(0, 3) };
    }, plat);
    console.log(JSON.stringify(r));
  }
  console.log('pageErrors', JSON.stringify(errs.slice(0, 10)));
  await browser.close();
})();
