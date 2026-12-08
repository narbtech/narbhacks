// usage: node dump.js <dir> <platforms comma> <out.json>
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const [dir, plats, out] = process.argv.slice(2);
  const browser = await chromium.launch({ headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
  const logs = [];
  page.on('pageerror', e => logs.push('PAGEERROR: ' + e.message));
  await page.goto('file://' + dir + '/index.html?q=lite#configurator');
  await page.waitForTimeout(5000);
  const res = {};
  for (const p of plats.split(',')) {
    res[p] = await page.evaluate(async (p) => {
      const st = window.__gs.ue.getState();
      if (p.startsWith('fa:')) await st.openFirearm(p.slice(3)); else await st.openPlatform(p);
      const s2 = window.__gs.ue.getState();
      const parts = s2.assembly.parts.map(q => {
        let mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9], tris = 0, mats = {};
        for (const g of q.geo || []) {
          g.geo.computeBoundingBox(); const b = g.geo.boundingBox;
          mn = [Math.min(mn[0], b.min.x), Math.min(mn[1], b.min.y), Math.min(mn[2], b.min.z)];
          mx = [Math.max(mx[0], b.max.x), Math.max(mx[1], b.max.y), Math.max(mx[2], b.max.z)];
          const n = g.geo.attributes.position.count / 3; tris += n; mats[g.mat] = (mats[g.mat] || 0) + n;
        }
        const r = a => a.map(v => Math.round(v * 10) / 10);
        return { key: q.key, name: q.name, slot: q.slot, product: q.product && q.product.id, at: q.at, explode: q.explode, min: r(mn), max: r(mx), tris, mats };
      });
      return { firearm: s2.build.firearmId, picks: s2.build.picks, finishes: s2.build.finishes, parts };
    }, p);
  }
  fs.writeFileSync(out, JSON.stringify(res, null, 1));
  console.log(logs.join('\n'));
  await browser.close();
})();
