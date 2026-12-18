const { chromium } = require('playwright');
(async () => {
  const [dir, plat, q, picksJson] = process.argv.slice(2);
  const browser = await chromium.launch({ headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
  page.on('pageerror', e => console.log('ERR', e.message));
  await page.goto('file://' + dir + '/index.html?q=' + (q || 'high') + '#configurator');
  await page.waitForTimeout(4000);
  const r = await page.evaluate(async ([plat, picks]) => {
    const g = window.__gs; g.gsxTimes.length = 0; await g.ue.getState().openPlatform(plat);
    const t0 = performance.now();
    const s = g.ue.getState(); for (const k in picks) s.setPick(k, picks[k]);
    await new Promise(r => setTimeout(r, 2500));
    return { ms: Math.round(performance.now() - t0), times: g.gsxTimes.slice(0, 30), errs: g.gsxRErrs.slice(0, 5) };
  }, [plat, JSON.parse(picksJson || '{}')]);
  console.log(JSON.stringify(r));
  await browser.close();
})();
