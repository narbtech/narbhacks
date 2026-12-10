// usage: node calib.js <debugdir> <outprefix> <plat> <view> "<env,sun;env,sun;...>" [mats comma]
// One page session: reference balls + grey card + swatches of the app's own materials; prints measured levels.
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const [dir, out, plat = 'ar15', view = 'hero', sets = '1,1.15', matList = ''] = process.argv.slice(2);
  const browser = await chromium.launch({ headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
  const logs = [];
  page.on('pageerror', e => logs.push('PAGEERROR: ' + e.message));
  page.on('console', m => { const t = m.text(); if (m.type() === 'error' || /gsx/.test(t)) logs.push('CONSOLE ' + m.type() + ': ' + t.slice(0, 600)); });
  await page.addInitScript(() => {
    try { localStorage.setItem('gunsemble:gesture-hint', '1'); sessionStorage.setItem('gunsemble:intro-seen', '1'); } catch (e) {}
    const st = document.createElement('style'); st.textContent = '.gs-tour{display:none!important}';
    document.addEventListener('DOMContentLoaded', () => document.head.appendChild(st));
  });
  await page.goto('file://' + dir + '/index.html?q=high#configurator');
  await page.waitForTimeout(5000);
  await page.addStyleTag({ content: 'body *:not(canvas):not(:has(canvas)){visibility:hidden!important}' });
  await page.evaluate(async (p) => { await window.__gs.ue.getState().openPlatform(p); }, plat);
  await page.waitForTimeout(1500);
  await page.evaluate((v) => { const st = window.__gs.ue.getState(); st.select(null); st.setView(v); }, view);
  await page.waitForTimeout(3500);
  const pts = await page.evaluate((matList) => {
    const g = window.__gsxPr, T = g.T(), sc = g.PR.scene, f = g.fit, cam = window.__gs.tr.camera;
    const names = ['chrome', 'grey18'].concat(matList ? matList.split(',') : []);
    const r = Math.max(0.2, f.len * 0.04), y = f.cy + f.len * 0.26, x0 = f.cx - f.len * 0.42;
    const out = {}; const W = window.__gs.tr.width, H = window.__gs.tr.height;
    const proj = (v) => { const p = v.clone().project(cam); return [Math.round((p.x * 0.5 + 0.5) * W), Math.round((-p.y * 0.5 + 0.5) * H)]; };
    const mats = g.mats(); out.known = Array.from(mats.keys());
    names.forEach((n, i) => {
      let mat;
      if (n === 'chrome') mat = new T.MeshStandardMaterial({ color: 0xffffff, metalness: 1, roughness: 0 });
      else if (n === 'grey18') mat = new T.MeshStandardMaterial({ color: new T.Color().setRGB(0.18, 0.18, 0.18), metalness: 0, roughness: 1 });
      else mat = mats.get(n);
      if (!mat) { out[n] = null; return; }
      const m = new T.Mesh(new T.SphereGeometry(r, 64, 40), mat); m.position.set(x0 + i * r * 2.5, y, f.cz); m.castShadow = true; m.receiveShadow = true; sc.add(m);
      const c = proj(m.position), top = proj(m.position.clone().add(new T.Vector3(0, r, 0)));
      out[n] = { c, rpx: Math.abs(c[1] - top[1]) };
    });
    const card = new T.Mesh(new T.PlaneGeometry(r * 2, r * 2), new T.MeshStandardMaterial({ color: new T.Color().setRGB(0.18, 0.18, 0.18), metalness: 0, roughness: 1, side: T.DoubleSide }));
    card.position.set(x0 + names.length * r * 2.5 + r * 0.4, y, f.cz);
    const sun = sc.children.find(c => c.isDirectionalLight);
    if (sun) card.lookAt(sun.position);
    card.castShadow = true; card.receiveShadow = true;
    sc.add(card); out.card = { c: proj(card.position) };
    window.__sun = sun; window.__sc = sc;
    return out;
  }, matList);
  console.log('known materials:', pts.known.join(' '));
  const c = await page.$('canvas'); const box = await c.boundingBox();
  let k = 0;
  for (const set of sets.split(';')) {
    const [env, sun] = set.split(',').map(Number);
    await page.evaluate(([env, sun]) => { window.__sc.environmentIntensity = env; window.__sun.intensity = sun; window.__gs.tr.orbit(0.00012, 0); }, [env, sun]);
    await page.waitForTimeout(2500);
    const file = `${out}-${k++}.png`;
    await page.screenshot({ path: file, clip: box });
    console.log('SET env=' + env + ' sun=' + sun + ' -> ' + file);
  }
  fs.writeFileSync(out + '-pts.json', JSON.stringify(pts));
  const errs = await page.evaluate(() => ((window.__gs && window.__gs.gsxRErrs) || []));
  console.log(errs.length ? 'ERRS ' + JSON.stringify(errs.slice(0, 4)) : 'no gsxRErrs');
  console.log(logs.slice(0, 12).join('\n'));
  await browser.close();
})();
