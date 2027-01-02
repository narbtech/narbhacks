// usage: node tools/lookdev.js <debugdir> <outdir> [shots comma|all] [quality]
// extra shots through env SHOTS (JSON): {name: {plat, view, focus, zoom, picks: {slot: id}, hide: [keys], explode: 1, orbit: [deg, deg], crop: [cx, cy, k]}}
// Lookdev bench: a fixed set of camera shots re-rendered after every round.
const { chromium } = require('playwright');
const SHOTS = {
  'ar15-hero':     { plat: 'ar15', view: 'hero' },
  'ar15-rcv':      { plat: 'ar15', view: 'right', focus: 'upper-receiver', zoom: 0.55 },
  'ar15-muzzle':   { plat: 'ar15', view: 'hero', focus: 'muzzle', zoom: 0.6 },
  'ar15-grip':     { plat: 'ar15', view: 'right', focus: 'pistol-grip', zoom: 0.7 },
  'm1911-left':    { plat: 'm1911', view: 'left' },
  'm1911-hero':    { plat: 'm1911', view: 'hero', zoom: 0.8 },
  'pistol-right':  { plat: 'pistol', view: 'right' },
  'pistol-close':  { plat: 'pistol', view: 'hero', focus: 'slide', zoom: 0.6 },
  'revolver-right':{ plat: 'revolver', view: 'right' },
  'lever-rcv':     { plat: 'lever', view: 'right', focus: 'receiver', zoom: 0.6 },
  'shotgun-hero':  { plat: 'shotgun', view: 'hero' },
  'bolt-hero':     { plat: 'bolt', view: 'hero' },
  'ak-hero':       { plat: 'ak', view: 'hero' },
};
(async () => {
  const [dir, outd, which = 'all', quality = 'high'] = process.argv.slice(2);
  if (process.env.SHOT) SHOTS[process.env.NAME || 'custom'] = JSON.parse(process.env.SHOT);
  if (process.env.SHOTS) Object.assign(SHOTS, JSON.parse(process.env.SHOTS));
  const names = which === 'all' ? Object.keys(SHOTS) : which.split(',');
  const browser = await chromium.launch({ headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  // env VIEW=WxH sets the window (default 1600x1000), DSF the pixel density (2 for pictures people will see;
  // with the software renderer keep W x H x DSF^2 near 2.5 million pixels or the screenshot times out)
  const vw = (process.env.VIEW || '1600x1000').split('x').map(Number);
  const page = await browser.newPage({ viewport: { width: vw[0] || 1600, height: vw[1] || 1000 }, deviceScaleFactor: +(process.env.DSF || 1) });
  const logs = [];
  page.on('pageerror', e => logs.push('PAGEERROR: ' + e.message));
  page.on('console', m => { const t = m.text(); if (m.type() === 'error' || /gsx/.test(t)) logs.push('CONSOLE ' + m.type() + ': ' + t.slice(0, 300)); });
  await page.addInitScript(() => {
    try { localStorage.setItem('gunsemble:gesture-hint', '1'); sessionStorage.setItem('gunsemble:intro-seen', '1'); } catch (e) {}
    const st = document.createElement('style'); st.textContent = '.gs-tour{display:none!important}';
    document.addEventListener('DOMContentLoaded', () => document.head.appendChild(st));
  });
  await page.goto('file://' + dir + '/index.html?q=' + quality + '#configurator');
  await page.waitForTimeout(5000);
  await page.addStyleTag({ content: 'body *:not(canvas):not(:has(canvas)){visibility:hidden!important}' });
  let cur = null;
  for (const n of names) {
    const s = SHOTS[n]; if (!s) { console.log('no shot', n); continue; }
    const t0 = Date.now();
    if (cur !== s.plat) {
      await page.evaluate(async (p) => { await window.__gs.ue.getState().openPlatform(p); }, s.plat);
      await page.waitForTimeout(1500); cur = s.plat;
      if (process.env.KEYS) console.log(s.plat, await page.evaluate(() => { const a = window.__gs.ue.getState().assembly; return JSON.stringify((a.parts || a || []).map ? (a.parts || a).map(p => p.key + ':' + p.slot) : Object.keys(a)); }));
    }
    if (s.picks) { await page.evaluate((pk) => { const st = window.__gs.ue.getState(); Object.keys(pk).forEach(k => st.setPick(k, pk[k])); }, s.picks); await page.waitForTimeout(2500); }
    await page.evaluate((v) => { const st = window.__gs.ue.getState(); st.select(null); st.setView(v); }, s.view);
    await page.waitForTimeout(3500);
    if (s.focus) { await page.evaluate((k) => { const st = window.__gs.ue.getState(); st.select(k); st.focusOn(k); }, s.focus); await page.waitForTimeout(2500); await page.evaluate(() => window.__gs.ue.getState().setOpenSlot(null)); await page.waitForTimeout(600); }
    if (s.explode !== undefined || s.hide) { await page.evaluate((q) => { const st = window.__gs.ue.getState(); if (q.explode !== undefined) st.setExplode(q.explode); (q.hide || []).forEach(k => st.toggleHidden(k)); }, { explode: s.explode, hide: s.hide }); await page.waitForTimeout(2500); }
    if (s.orbit) { await page.evaluate((o) => window.__gs.tr.orbit(o[0], o[1]), s.orbit); await page.waitForTimeout(1200); }
    if (s.zoom) { await page.evaluate((z) => window.__gs.tr.zoomBy(z), s.zoom); await page.waitForTimeout(2000); }
    await page.evaluate(() => window.__gs.ue.getState().select(null)); await page.waitForTimeout(1500);
    // crop: [cx, cy, k] draws the part of the view around (cx, cy) (fractions of the canvas) magnified k times,
    // with the camera where it is: the way to look closely at a small part (focusOn leaves room for the side panel)
    if (s.crop) { await page.evaluate((q) => { const t = window.__gs.tr, cam = t.camera, W = t.width, H = t.height, k = q[2]; cam.setViewOffset(W, H, q[0] * W - W / (2 * k), q[1] * H - H / (2 * k), W / k, H / k); cam.updateProjectionMatrix(); t.zoomBy(1); }, s.crop); await page.waitForTimeout(2500); }
    const c = await page.$('canvas'); const box = c ? await c.boundingBox() : null;
    await page.screenshot({ path: `${outd}/${n}.png`, clip: box || undefined });
    if (process.env.MASK) {
      // a second picture with the surface layer's normal view on every gun material: bright where the gun is
      await page.evaluate(() => { const g = window.__gsxPr; g.PR.debug = 1; for (const mat of g.mats().values()) mat.needsUpdate = true; g.G.gsxGlob.value.z = 2; window.__gs.tr.orbit(0.00002, 0); });
      await page.waitForTimeout(4000);
      await page.screenshot({ path: `${outd}/${n}-mask.png`, clip: box || undefined });
      await page.evaluate(() => { const g = window.__gsxPr; g.PR.debug = 0; for (const mat of g.mats().values()) mat.needsUpdate = true; g.G.gsxGlob.value.z = 0; window.__gs.tr.orbit(-0.00002, 0); });
      await page.waitForTimeout(2500);
    }
    if (process.env.SHAD) {
      // the key light's shadow as the surface layer uses it: red the shadow, green what it leaves of reflections, blue of soft light
      await page.evaluate(() => { const g = window.__gsxPr; g.PR.debug = 1; for (const mat of g.mats().values()) mat.needsUpdate = true; g.G.gsxGlob.value.z = 4; window.__gs.tr.orbit(0.00002, 0); });
      await page.waitForTimeout(4000);
      await page.screenshot({ path: `${outd}/${n}-shad.png`, clip: box || undefined });
      await page.evaluate(() => { const g = window.__gsxPr; g.PR.debug = 0; for (const mat of g.mats().values()) mat.needsUpdate = true; g.G.gsxGlob.value.z = 0; window.__gs.tr.orbit(-0.00002, 0); });
      await page.waitForTimeout(2500);
    }
    if (process.env.CURV) {
      // the surface layer's own view of edges: red bevel, green convex (wear), blue concave (dust)
      await page.evaluate(() => { const g = window.__gsxPr; g.PR.debug = 1; for (const mat of g.mats().values()) mat.needsUpdate = true; g.G.gsxGlob.value.z = 1; window.__gs.tr.orbit(0.00002, 0); });
      await page.waitForTimeout(4000);
      await page.screenshot({ path: `${outd}/${n}-curv.png`, clip: box || undefined });
      await page.evaluate(() => { const g = window.__gsxPr; g.PR.debug = 0; for (const mat of g.mats().values()) mat.needsUpdate = true; g.G.gsxGlob.value.z = 0; window.__gs.tr.orbit(-0.00002, 0); });
      await page.waitForTimeout(2500);
    }
    if (process.env.WIRE) {
      await page.evaluate(() => { const g = window.__gsxPr; for (const mat of g.mats().values()) { mat.wireframe = true; mat.needsUpdate = true; } window.__gs.tr.orbit(0.00002, 0); });
      await page.waitForTimeout(3500);
      await page.screenshot({ path: `${outd}/${n}-wire.png`, clip: box || undefined });
      await page.evaluate(() => { const g = window.__gsxPr; for (const mat of g.mats().values()) { mat.wireframe = false; mat.needsUpdate = true; } window.__gs.tr.orbit(-0.00002, 0); });
      await page.waitForTimeout(2000);
    }
    if (s.crop) { await page.evaluate(() => { const t = window.__gs.tr; t.camera.clearViewOffset(); t.camera.updateProjectionMatrix(); t.zoomBy(1); }); await page.waitForTimeout(300); }
    if (s.explode !== undefined || s.hide) { await page.evaluate(() => { const st = window.__gs.ue.getState(); st.setExplode(0); st.showAll(); }); await page.waitForTimeout(1500); }
    if (s.picks) { await page.evaluate(() => window.__gs.ue.getState().resetBuild()); await page.waitForTimeout(2000); }
    const errs = await page.evaluate(() => ((window.__gs && window.__gs.gsxRErrs) || []));
    console.log('shot', n, Date.now() - t0, 'ms', errs.length ? 'ERRS ' + JSON.stringify(errs.slice(0, 3)) : '');
  }
  console.log(logs.slice(0, 20).join('\n'));
  await browser.close();
})();
