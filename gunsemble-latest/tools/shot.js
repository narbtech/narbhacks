// usage: node shot.js <dir> <hash> <out.png> [w] [h] [waitms]
const { chromium } = require('playwright');
(async () => {
  const [dir, hash, out, w = '1440', h = '900', wait = '9000'] = process.argv.slice(2);
  const browser = await chromium.launch({ headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: +w, height: +h } });
  const logs = [];
  page.on('console', m => logs.push(m.type() + ': ' + m.text()));
  page.on('pageerror', e => logs.push('PAGEERROR: ' + e.message));
  await page.goto('file://' + dir + '/index.html' + (hash || ''));
  await page.waitForTimeout(+wait);
  await page.screenshot({ path: out });
  console.log(logs.slice(0, 40).join('\n'));
  await browser.close();
})();
