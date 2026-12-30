// Test renders of model files in the app (copy of the scratch script; run from gunsemble-latest after tools/build.py).
// usage: node glbshot.js <debugdir> <outdir> <W> <H> <tag> <plat> <optic> [steps] [block]
// steps: "|"-separated list of studio | focus | aim:<yd button> | env:<intensity> | js:<code run with sc = the scene>; block=1 aborts .glb fetches (the drawn optic, for comparison)
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
(async () => {
  const [dir, outd, W, H, tag, plat, optic, stepsArg = 'studio,focus', block = '0'] = process.argv.slice(2);
  const root = path.resolve(dir);
  const srv = http.createServer((req, res) => {
    const p = path.join(root, decodeURIComponent(req.url.split('?')[0]));
    if (!p.startsWith(root) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
    const ext = path.extname(p);
    res.writeHead(200, { 'Content-Type': ext === '.js' ? 'text/javascript' : ext === '.html' ? 'text/html' : ext === '.glb' ? 'model/gltf-binary' : 'application/octet-stream' });
    fs.createReadStream(p).pipe(res);
  }).listen(0);
  const port = srv.address().port;
  const browser = await chromium.launch({ headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await browser.newContext({ viewport: { width: +W, height: +H }, hasTouch: +W < 600, isMobile: +W < 600 });
  const page = await ctx.newPage();
  const logs = [];
  page.on('pageerror', e => logs.push('PAGEERROR: ' + e.message));
  page.on('console', m => { const t = m.text(); if (m.type() === 'error' || m.type() === 'warning' || /gsx|aim|glb/i.test(t)) logs.push('CONSOLE ' + m.type() + ': ' + t.slice(0, 300)); });
  if (block === '1') await page.route('**/*.glb', r => r.abort());
  await page.addInitScript(() => {
    try { localStorage.setItem('gunsemble:gesture-hint', '1'); sessionStorage.setItem('gunsemble:intro-seen', '1'); } catch (e) {}
    const st = document.createElement('style'); st.textContent = '.gs-tour{display:none!important}';
    document.addEventListener('DOMContentLoaded', () => document.head.appendChild(st));
  });
  await page.goto(`http://127.0.0.1:${port}/index.html?q=high#configurator`);
  await page.waitForTimeout(4000);
  await page.evaluate(async (p) => { await window.__gs.ue.getState().openPlatform(p); }, plat);
  await page.waitForTimeout(1500);
  if (optic !== '-') await page.evaluate((o) => window.__gs.ue.getState().setPick('optic', o), optic);
  const t0 = Date.now();
  if (block !== '1') {
    try { await page.waitForFunction(() => window.__gsxGlb && window.__gsxGlb.live.size > 0, null, { timeout: 90000 }); console.log('model on screen after', Date.now() - t0, 'ms'); }
    catch (e) { console.log('model NOT on screen after', Date.now() - t0, 'ms'); }
  }
  await page.waitForTimeout(3000);
  const info = await page.evaluate(() => {
    const st = window.__gs.ue.getState(), o2 = window.__gs.o2;
    let sh = null; try { const r = o2.sightH(st.def, st.build); sh = { h: +r.h.toFixed(3), how: r.how }; } catch (e) { sh = 'ERR ' + e.message; }
    return { live: [...window.__gsxGlb.live.entries()], credit: (document.querySelector('.gsx-credit') || {}).innerText || null, sightH: sh };
  });
  console.log(JSON.stringify(info));
  let i = 0;
  for (const s of stepsArg.split('|')) {
    i++;
    if (s === 'studio') { await page.screenshot({ path: `${outd}/${tag}-${i}-studio.png` }); continue; }
    if (s === 'focus') {
      await page.evaluate(() => window.__gs.ue.getState().focusOn('optic'));
      await page.waitForTimeout(3500);
      await page.evaluate(() => { const st = window.__gs.ue.getState(); st.select && st.select(null); });
      await page.waitForTimeout(1500);
      await page.screenshot({ path: `${outd}/${tag}-${i}-focus.png` });
      continue;
    }
    if (s.startsWith('js:')) {
      const r = await page.evaluate((code) => { try { const sc = window.__gsxAim.G() && window.__gsxAim.G().parent; const out = (new Function('sc', code))(sc); window.dispatchEvent(new Event('resize')); return out === undefined ? 'ok' : JSON.stringify(out); } catch (e) { return 'ERR ' + e.message; } }, s.slice(3));
      console.log(s.slice(0, 80), '=>', String(r).slice(0, 600));
      await page.waitForTimeout(2500);
      await page.screenshot({ path: `${outd}/${tag}-${i}-js.png` });
      continue;
    }
    if (s.startsWith('env:')) {
      const v = +s.slice(4);
      await page.evaluate((v) => { const sc = window.__gsxAim.G().parent; sc.environmentIntensity = v; window.dispatchEvent(new Event('resize')); }, v);
      await page.waitForTimeout(2500);
      await page.screenshot({ path: `${outd}/${tag}-${i}-env${v}.png` });
      continue;
    }
    if (s.startsWith('aim:')) {
      if (!(await page.evaluate(() => !!document.querySelector('.gsx-aimbar')))) {
        await page.evaluate(() => window.__gsxAim.openCw());
        await page.waitForTimeout(2500);
        await page.getByRole('button', { name: 'Aim in 3D' }).click();
        await page.waitForTimeout(4000);
      }
      const yd = s.slice(4);
      const btn = page.getByRole('button', { name: yd, exact: true });
      if (await btn.count()) { await btn.first().click(); await page.waitForTimeout(3500); }
      await page.screenshot({ path: `${outd}/${tag}-${i}-aim-${yd.replace(/\s+/g, '')}.png` });
      const cap = await page.evaluate(() => { const b = document.querySelector('.gsx-aimcap'); return b ? b.innerText.replace(/\n/g, ' | ') : '(no caption)'; });
      const pose = await page.evaluate(() => { const p = window.__gsxAim && window.__gsxAim.pose && window.__gsxAim.pose(); return p ? { cy: p.cyMm, rear: p.rearMm, eye: p.eyeMm, win: p.win } : null; });
      console.log(s, '|', cap, '|', JSON.stringify(pose));
    }
  }
  const errs = await page.evaluate(() => ((window.__gs && window.__gs.gsxRErrs) || []).slice(0, 5));
  console.log(errs.length ? 'ERRS ' + JSON.stringify(errs) : 'no builder errors');
  console.log(logs.slice(0, 15).join('\n'));
  await browser.close(); srv.close();
})();
