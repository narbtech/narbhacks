// usage: node tex.js <dir> <texname> <out.png>
const { chromium } = require('playwright');
(async () => {
  const [dir, name, out] = process.argv.slice(2);
  const browser = await chromium.launch({ headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 1100, height: 1100 } });
  page.on('pageerror', e => console.log('PAGEERROR: ' + e.message));
  await page.goto('file://' + dir + '/index.html?q=lite#configurator');
  await page.waitForTimeout(5000);
  await page.evaluate((n) => {
    const t = window.__gs.sX(n); const c = t.image;
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 1024; cv.getContext('2d').drawImage(c, 0, 0, 1024, 1024);
    cv.style.cssText = 'position:fixed;left:0;top:0;z-index:999999'; document.body.appendChild(cv);
  }, name);
  await page.waitForTimeout(500);
  await page.screenshot({ path: out, clip: { x: 0, y: 0, width: 1024, height: 1024 } });
  await browser.close();
})();
