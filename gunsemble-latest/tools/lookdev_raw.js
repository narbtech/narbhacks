// usage: node tools/lookdev_raw.js <debugdir> <plat> <outprefix> [quality]
// records every GSXS.mesh call while a platform is built: bbox, cell size, counts, and how far each vertex is off the solid's surface;
// writes the raw mesh (before thinning) of the call picked by env PICK (index, default the largest) as <outprefix>.json
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const [dir, plat, out, quality = 'high'] = process.argv.slice(2);
  const browser = await chromium.launch({ headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
  page.on('pageerror', e => console.log('PAGEERROR: ' + e.message));
  await page.goto('file://' + dir + '/index.html?q=' + quality + '#configurator');
  await page.waitForTimeout(5000);
  const r = await page.evaluate(async ([p, pick]) => {
    const G = window.__gs.GSXS, orig = G.mesh, calls = [];
    G.mesh = function (s, h, o) { const m = orig.call(G, s, h, o); calls.push({ s, h, o, m }); return m; };
    await window.__gs.ue.getState().openPlatform(p);
    await new Promise(r => setTimeout(r, 1500));
    G.mesh = orig;
    const info = calls.map((c, i) => {
      const P = c.m.pos, n = c.m.verts; let mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
      for (let v = 0; v < n; v++) for (let k = 0; k < 3; k++) { const q = P[v * 3 + k]; if (q < mn[k]) mn[k] = q; if (q > mx[k]) mx[k] = q; }
      let off = 0, offF = 0, nf = 0, big = 0;
      const fl = c.m.fl;
      for (let v = 0; v < n; v++) { const d = Math.abs(c.s.f(P[v * 3], P[v * 3 + 1], P[v * 3 + 2])) / c.h; if (fl && fl[v]) { nf++; if (d > offF) offF = d; } else if (d > off) off = d; if (d > 0.08) big++; }
      return { i, h: +c.h.toFixed(3), verts: n, tris: c.m.tris, flagged: nf, mn: mn.map(q => +q.toFixed(1)), mx: mx.map(q => +q.toFixed(1)), offMax: +off.toFixed(3), offFlagMax: +offF.toFixed(3), over008: big };
    });
    let pi = pick >= 0 ? pick : info.reduce((b, c) => (c.tris > info[b].tris ? c.i : b), 0);
    const c = calls[pi], P = c.m.pos, n = c.m.verts, F = new Array(n);
    for (let v = 0; v < n; v++) F[v] = +(c.s.f(P[v * 3], P[v * 3 + 1], P[v * 3 + 2]) / c.h).toFixed(4);
    return { info, pick: pi, mesh: { h: c.h, pos: Array.from(P.subarray(0, n * 3)), nor: Array.from(c.m.nor.subarray(0, n * 3)), idx: Array.from(c.m.idx), fl: c.m.fl ? Array.from(c.m.fl.subarray(0, n)) : null, off: F } };
  }, [plat, process.env.PICK !== undefined ? +process.env.PICK : -1]);
  r.info.forEach(q => console.log(JSON.stringify(q)));
  console.log('picked', r.pick);
  fs.writeFileSync(out + '.json', JSON.stringify(r.mesh));
  await browser.close();
})();
