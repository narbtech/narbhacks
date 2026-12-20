// usage: node tools/lookdev_geo.js <debugdir> <plat> <partkey> <out.json> [quality]   : the meshes of one part (position, normal, curvature, index)
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const [dir, plat, key, out, quality = 'high'] = process.argv.slice(2);
  const browser = await chromium.launch({ headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
  await page.goto('file://' + dir + '/index.html?q=' + quality + '#configurator');
  await page.waitForTimeout(5000);
  const r = await page.evaluate(async ([p, key]) => {
    const st = window.__gs.ue.getState();
    await st.openPlatform(p);
    const part = window.__gs.ue.getState().assembly.parts.find(q => q.key === key);
    if (!part) return null;
    return { at: part.at, geos: (part.geo || []).map(g => { const a = g.geo.attributes; return { mat: g.mat, pos: Array.from(a.position.array), nor: Array.from(a.normal.array), cv: a.gsxCv ? Array.from(a.gsxCv.array) : null, idx: g.geo.index ? Array.from(g.geo.index.array) : null }; }) };
  }, [plat, key]);
  fs.writeFileSync(out, JSON.stringify(r));
  console.log(r ? r.geos.map(g => g.mat + ' v' + g.pos.length / 3 + ' t' + (g.idx ? g.idx.length / 3 : 0) + (g.cv ? ' cv' : '')).join('; ') : 'no part');
  await browser.close();
})();
