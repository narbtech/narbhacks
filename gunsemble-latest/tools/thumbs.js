// The home page's firearm-type pictures: each platform's default build, seen from the side, on a clear background.
// usage: node tools/thumbs.js <debugdir> <outdir> [platforms comma] [view]
// Writes <outdir>/<platform>.png (cropped to the firearm). tools/thumbs.py turns them into app/thumbs/<platform>.webp.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ALL = ['ar15', 'ak', 'bolt', 'lever', 'rimfire', 'pcc', 'bullpup', 'classic', 'pistol', 'm1911', 'revolver', 'hammer', 'shotgun', 'breakaction'];
(async () => {
  const [dir, outd, which, view = 'right'] = process.argv.slice(2);
  const plats = which ? which.split(',') : ALL;
  fs.mkdirSync(outd, { recursive: true });
  const root = path.resolve(dir);
  const srv = http.createServer((req, res) => {
    const p = path.join(root, decodeURIComponent(req.url.split('?')[0]));
    if (!p.startsWith(root) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
    const ext = path.extname(p);
    res.writeHead(200, { 'Content-Type': ext === '.js' ? 'text/javascript' : ext === '.html' ? 'text/html' : 'application/octet-stream' });
    fs.createReadStream(p).pipe(res);
  }).listen(0);
  const browser = await chromium.launch({ headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1500, height: 900 }, deviceScaleFactor: 1 });
  page.on('pageerror', e => console.log('PAGEERROR', e.message));
  await page.addInitScript(() => {
    try { localStorage.setItem('gunsemble:gesture-hint', '1'); sessionStorage.setItem('gunsemble:intro-seen', '1'); localStorage.setItem('gunsemble.tutorial.v1', JSON.stringify({ home: true, configurator: true })); } catch (e) {}
  });
  await page.goto(`http://127.0.0.1:${srv.address().port}/index.html?q=high#configurator`);
  await page.waitForFunction(() => window.__gs && window.__gs.ue.getState().build, null, { timeout: 30000 });
  await page.waitForTimeout(3000);
  // only the canvas shows, on a transparent page
  await page.addStyleTag({ content: 'body *:not(canvas):not(:has(canvas)){visibility:hidden!important} html,body,body *{background:transparent!important;box-shadow:none!important}' });
  for (const p of plats) {
    await page.evaluate(async (id) => { const st = window.__gs.ue.getState(); await st.openPlatform(id); }, p);
    await page.waitForTimeout(1800);
    await page.evaluate((v) => { const st = window.__gs.ue.getState(); st.select(null); st.setExplode && st.setExplode(0); st.setView(v); }, view);
    await page.waitForTimeout(3800);
    const c = await page.$('canvas'); const box = c ? await c.boundingBox() : null;
    await page.screenshot({ path: `${outd}/${p}.png`, clip: box || undefined });
    // the same view with every part hidden: what differs between the two is the firearm (tools/thumbs.py crops to it)
    const keys = await page.evaluate(() => { const st = window.__gs.ue.getState(), a = st.assembly, parts = (a && (a.parts || a)) || []; const ks = parts.map(q => q.key).filter(Boolean); ks.forEach(k => { if (!st.hidden[k]) st.toggleHidden(k); }); return ks; });
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `${outd}/${p}-bg.png`, clip: box || undefined });
    await page.evaluate(() => window.__gs.ue.getState().showAll());
    console.log('shot', p, keys.length, 'parts');
  }
  await browser.close(); srv.close();
})();
