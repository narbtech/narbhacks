const { chromium } = require('playwright');
(async () => {
  const [dir] = process.argv.slice(2);
  const browser = await chromium.launch({ headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 1200, height: 800 } });
  const logs = [];
  page.on('pageerror', e => logs.push('PAGEERROR: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') logs.push('CONSOLE: ' + m.text().slice(0, 200)); });
  await page.goto('file://' + dir + '/index.html?q=high#configurator');
  await page.waitForTimeout(7000);
  await page.screenshot({ path: '/tmp/gsx/loadcheck.png' });
  console.log('logs:', logs.length ? logs.join('\n') : 'none');
  await browser.close();
})();
