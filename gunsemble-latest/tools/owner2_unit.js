// Round-2 owner tools: unit, data and save-and-reload checks against the debug build (window.__gs.o2).
// usage: NODE_PATH=/usr/local/lib/node_modules_global node tools/owner2_unit.js "$PWD/debug" [outdir]   (outdir: absolute path)
// O2_ONLY=unit,data before the command runs only those groups: unit, data, reload, card, card2, keep, date (see below).
// Exits 1 if any check fails. Unit checks call the pure helpers with made-up inputs; data checks walk every
// round-2 record against the catalog and the 14 platforms, and compare the zero card's sight height with the
// optic part the 3D model places; reload checks prove the on-device settings stick.
// 327 checks: unit 130, data 41, reload 53, card 66, card2 11, keep 19, date 7.
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const [dir, outd = '/tmp/o2-unit'] = process.argv.slice(2);
  fs.mkdirSync(outd, { recursive: true });
  const browser = await chromium.launch({ headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const page = await ctx.newPage();
  const logs = [];
  page.on('pageerror', e => logs.push('PAGEERROR: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') logs.push('CONSOLE: ' + m.text().slice(0, 300)); });
  await page.addInitScript(() => {
    try {
      localStorage.setItem('gunsemble:gesture-hint', '1');
      sessionStorage.setItem('gunsemble:intro-seen', '1');
      localStorage.setItem('gunsemble.tutorial.v1', JSON.stringify({ home: true, configurator: true }));
    } catch (e) {}
  });
  // Serve the build from disk under a stand-in https origin (no server, nothing leaves the machine): file:// pages
  // in headless Chromium sometimes come back from a reload with a fresh localStorage, which made reload checks flaky.
  const HOST = 'https://gunsemble.test';
  fs.writeFileSync(outd + '/probe.html', '<!DOCTYPE html><title>probe</title>');
  await ctx.route(HOST + '/**', route => {
    const f = new URL(route.request().url()).pathname === '/probe.html' ? outd + '/probe.html' : dir + decodeURIComponent(new URL(route.request().url()).pathname);
    if (fs.existsSync(f) && fs.statSync(f).isFile()) route.fulfill({ path: f }); else route.fulfill({ status: 404, body: '' });
  });
  const url = HOST + '/index.html?q=lite#configurator';
  await page.goto(url);
  await page.waitForFunction(() => window.__gs && window.__gs.o2, null, { timeout: 30000 });
  await page.waitForTimeout(4000); // let the app finish its own start-up before driving it
  const all = [];

  // O2_ONLY=unit,data runs just those two groups, which need no page reloads and take about 15 seconds. The reload
  // group drives the app through reloads (about 3 minutes with date); card (the zero card and recoil-for-scale
  // checks in the page) takes a little over 2 minutes; card2 (how the card's number boxes take typing, a build
  // that changes under an open card, storage the browser blocks) about a minute; keep (what the card keeps for
  // a gun across three reloads) about a minute and a half; date uses a second browser with a fixed clock.
  const only = (process.env.O2_ONLY || '').split(',').map(s => s.trim()).filter(Boolean);
  const run = g => !only.length || only.includes(g);
  const finish = async () => {
    const fail = all.filter(t => !t.ok);
    fs.writeFileSync(outd + '/unit.json', JSON.stringify(all, null, 1));
    const by = {}; all.forEach(t => { by[t.g] = by[t.g] || [0, 0]; by[t.g][t.ok ? 0 : 1]++; });
    console.log(Object.keys(by).map(k => k + ': ' + by[k][0] + ' passed, ' + by[k][1] + ' failed').join(' | ') + (only.length ? ' | only: ' + only.join(',') + ' | page errors: ' + logs.length : ''));
    fail.forEach(t => console.log('FAIL [' + t.g + '] ' + t.name + (t.got !== undefined ? ' got ' + JSON.stringify(t.got).slice(0, 400) : '') + (t.want !== undefined ? ' want ' + JSON.stringify(t.want) : '')));
    await browser.close();
    process.exit(fail.length ? 1 : 0);
  };

  // ---------------------------------------------------------------- unit checks (pure helpers)
  if (run('unit')) all.push(...await page.evaluate(() => {
    const o = window.__gs.o2, T = [];
    const eq = (name, got, want) => { const ok = JSON.stringify(got) === JSON.stringify(want); T.push({ g: 'unit', name, ok, got: ok ? undefined : got, want: ok ? undefined : want }); };
    // thread pitch parsing
    eq('pitch 1/2-28', o.pitchNorm('Barrel 1/2-28 threaded'), '1/2x28');
    eq('pitch 5/8 x 24', o.pitchNorm('5/8 x 24 brake'), '5/8x24');
    eq('pitch .578x28', o.pitchNorm('Two-port comp .578x28'), '.578x28');
    eq('pitch 1/2x36', o.pitchNorm('1/2x36'), '1/2x36');
    eq('pitch M13.5x1 LH', o.pitchNorm('M13.5x1 LH'), 'M13.5x1 LH');
    eq('pitch 14x1 LH (AK brake)', o.pitchNorm('AK-47 Slant Brake, 14x1 LH'), 'M14x1 LH');
    eq('pitch 13.5x1LH no space', o.pitchNorm('13.5x1LH'), 'M13.5x1 LH');
    eq('pitch M18x1.5', o.pitchNorm('M18x1.5'), 'M18x1.5');
    eq('pitch M13x.75', o.pitchNorm('M13x.75'), 'M13x.75');
    eq('pitch 9/16x24 LH', o.pitchNorm('9/16x24 LH'), '9/16x24 LH');
    eq('pitch skips calibers (7.62x39 before 14x1)', o.pitchNorm('Brake, 7.62x39 and 9mm, 14x1 LH'), 'M14x1 LH');
    eq('pitch none in plain name', o.pitchNorm('Threaded barrel'), null);
    eq('pitch none in optic name', o.pitchNorm('Strike Eagle 1-6x24'), null);
    eq('pitch null', o.pitchNorm(null), null);
    eq('pitchEq M14x1 = 14x1', o.pitchEq('M14x1', '14x1'), true);
    eq('pitchEq LH != RH', o.pitchEq('M13.5x1 LH', 'M13.5x1'), false);
    eq('pitchEq 1/2x28 != 5/8x24', o.pitchEq('1/2x28', '5/8x24'), false);
    eq('pitchEq 1/2-28 = 1/2x28', o.pitchEq('1/2-28', '1/2x28'), true);
    // suppressor rating
    const C = { rate: { l: ['9mm'], r: ['380'], x: { '300blk': 'subsonic only' }, chk: ['10mm'], no: ['45acp'], min: { '300blk': 8, '9mm': 4, '45acp': 3 } } };
    eq('rate no chamber', o.rate(C, null, 5).s, 'unknown');
    eq('rate listed', o.rate(C, '9mm', 4).s, 'l');
    eq('rate listed at the minimum', o.rate(C, '9mm', 4).lvl, 'ok');
    eq('rate range', o.rate(C, '380', 4).s, 'r');
    eq('rate with condition', o.rate(C, '300blk', 9).s, 'x');
    eq('rate condition text', /subsonic only/.test(o.rate(C, '300blk', 9).t), true);
    eq('rate min note', /8 in or longer/.test(o.rate(C, '300blk', 9).d), true);
    eq('rate barrel too short', o.rate(C, '300blk', 7.5).s, 'short');
    eq('rate barrel too short is bad', o.rate(C, '300blk', 7.5).lvl, 'bad');
    eq('rate barrel unknown keeps status', o.rate(C, '300blk', null).s, 'x');
    eq('rate edge of range', o.rate(C, '10mm', 5).s, 'chk');
    eq('rate maker says no', o.rate(C, '45acp', 5).s, 'no');
    eq('rate not listed', o.rate(C, '22lr', 16).s, 'none');
    eq('rate not listed is bad', o.rate(C, '22lr', 16).lvl, 'bad');
    // mounts
    const M = { mounts: [{ k: 'qd', n: 'QD mount', needs: 'the X device', p: [], qd: 'ASR' }, { k: 'direct-thread', n: 'Direct', needs: '', p: ['1/2x28', '5/8x24'] }] };
    eq('mount unthreaded', o.mount(M, { thr: false }).lvl, 'bad');
    eq('mount thread unknown', o.mount(M, { thr: null }).lvl, 'bad');
    eq('mount on this build', o.mount(M, { thr: true, can: { c: M } }).t, 'On this build now');
    eq('mount QD device match', o.mount(M, { thr: true, dev: { id: 'pc-mz-prong', name: 'ASR flash hider 1/2x28' }, p: '1/2x28', how: 'named on the muzzle device' }).lvl, 'ok');
    eq('mount named pitch', o.mount(M, { thr: true, p: '1/2x28', how: 'named on the barrel' }).lvl, 'ok');
    eq('mount typical pitch only warns', o.mount(M, { thr: true, p: '5/8x24', how: 'typical' }).lvl, 'warn');
    eq('mount no pitch match falls to QD', o.mount(M, { thr: true, p: 'M14x1', how: 'named on the barrel' }).t, 'Needs the X device');
    eq('mount none listed', o.mount({ mounts: [] }, { thr: true }).lvl, 'warn');
    const M2 = { mounts: [{ k: 'direct-thread', n: 'Direct', needs: '', p: ['1/2x28'] }] };
    eq('mount no match lists pitches', /1\/2x28/.test(o.mount(M2, { thr: true, p: '5/8x24', how: 'named on the barrel' }).d), true);
    // magazine capacity and tag fix
    eq('cap 15+1', o.maxCap('15+1'), 15);
    eq('cap list', o.maxCap('10, 15, 17'), 17);
    eq('cap 17+1 / 19+1', o.maxCap('17+1 / 19+1'), 19);
    eq('cap null', o.maxCap(null), null);
    eq('cap no number', o.maxCap('varies'), null);
    const n0 = o.fixed.length;
    const L = [
      { id: 'a', status: 'researched', type: 'handgun.striker', capacity: '17+1', regulatory: [] },
      { id: 'b', status: 'researched', type: 'handgun.striker', capacity: '15', regulatory: ['magazine.over-10'] },
      { id: 'c', status: 'researched', type: 'rifle.ar', capacity: '30', regulatory: ['magazine.over-10', 'magazine.over-15'] },
      { id: 'd', status: 'researched', type: 'shotgun.pump', capacity: '8', regulatory: [] },
      { id: 'e', status: 'listed', type: 'handgun.striker', capacity: '17', regulatory: [] },
      { id: 'f', status: 'researched', type: 'handgun.revolver', capacity: '6', regulatory: ['magazine.over-15'] },
      { id: 'g', status: 'researched', type: 'rifle.ar', capacity: '30', regulatory: ['magazine.over-15'] }];
    o.faFix(L);
    const added = o.fixed.splice(n0); // keep the app's own log clean
    eq('tags: 17 gets both', L[0].regulatory, ['magazine.over-10', 'magazine.over-15']);
    eq('tags: 15 gets none more', L[1].regulatory, ['magazine.over-10']);
    eq('tags: complete record untouched', L[2].regulatory, ['magazine.over-10', 'magazine.over-15']);
    eq('tags: tube magazine skipped', L[3].regulatory, []);
    eq('tags: listed record skipped', L[4].regulatory, []);
    eq('tags: never removed', L[5].regulatory, ['magazine.over-15']);
    eq('tags: over-15 implies over-10', L[6].regulatory, ['magazine.over-15', 'magazine.over-10']);
    eq('tags: fix log', added.map(x => x[0]), ['a', 'g']);
    // size wording
    const can = n => o.cans.filter(c => c.n === n)[0];
    eq('size 36M range', o.canSize(can('Omega 36M')), 'Size: 4.90 to 6.85 in long, 1.57 in across, 9.8 to 12.5 oz (depending on configuration).');
    eq('size Osprey conflict note', /two different lengths/.test(o.canSize(can('Osprey 45'))), true);
    eq('size SOCOM adds', /adds 3\.8 in/.test(o.canSize(can('SOCOM556-RC2'))), true);
    eq('planner length SOCOM', o.canAdds(can('SOCOM556-RC2')), "Length: adds 3.8 in (maker's figure); weight: 17 oz.");
    eq('planner length none', o.canAdds({ len: null, oz: null }), null);
    eq('planner weight only', o.canAdds({ len: null, oz: 9 }), 'Weight: 9 oz.');
    // usual pitch for .40 S&W (round 3): by maker, never for a SIG P320
    const pt = (brand, model, key) => { const r = o.pitchTyp({ id: 'pistol' }, { brand, model, family: '' }, key, null); return r ? r.p : null; };
    eq('typical .40 Glock', pt('Glock', 'G22 Gen5', '40sw'), 'M14.5x1 LH');
    eq('typical .40 S&W', pt('Smith & Wesson', 'M&P40 M2.0', '40sw'), '9/16x24');
    eq('typical .40 SIG P226', pt('SIG Sauer', 'P226', '40sw'), 'M13.5x1 LH');
    eq('typical .40 SIG P320 none', pt('SIG Sauer', 'P320 Full', '40sw'), null);
    eq('typical 9mm Glock unchanged', pt('Glock', 'G19 Gen5', '9mm'), 'M13.5x1 LH');
    // case fit: sizes only, the smallest room or what is too big
    const box = [{ b: 'Test', n: 'Box', in: [10, 5, 2] }];
    eq('case fit too long', o.caseFit(box, 11, 4, 1).map(r => [r.lvl, r.t, r.d]), [['bad', 'Test Box: too small', '1 in too long. Inside 10 × 5 × 2 in.']]);
    eq('case fit two sides over', o.caseFit(box, 11, 5.5, 1)[0].d, '1 in too long, 0.5 in too tall. Inside 10 × 5 × 2 in.');
    eq('case fit tight', o.caseFit(box, 9.5, 4, 1).map(r => [r.lvl, r.t]), [['warn', 'Test Box: only 0.5 in to spare in length']]);
    eq('case fit room', o.caseFit(box, 8, 3, 0.5).map(r => [r.lvl, r.t, r.d]), [['ok', 'Test Box: room on all sides', 'At least 1.5 in to spare. Inside 10 × 5 × 2 in.']]);
    eq('case fit no length', o.caseFit(box, null, 3, 1), []);
    eq('case fit missing height ignored', o.caseFit(box, 8, null, 0.5)[0].lvl, 'ok');
    eq('case fit with no model name has no stray space', o.caseFit([{ b: 'Your case', n: '', in: [40, 14, 6] }], 30, 10, 3)[0].t, 'Your case: room on all sides');
    // round 8: recoil scaling and the wording around it
    eq('a or an before a weight', [8, 8.36, 7.5, 11, 110, 18, 180, 1.75, 9].map(o.an), ['an', 'an', 'a', 'an', 'a', 'an', 'a', 'a', 'a']);
    const r270 = o.recoil('270wsm', { w: 130, v: 3275 }, 3275, 8);
    eq("recoil for the published row's own load and gun weight is the published figure", r270 && Math.round(r270.e * 10) / 10, 18.7);
    eq('recoil halves when the gun weighs twice as much', Math.round(o.recoil('270wsm', { w: 130, v: 3275 }, 3275, 16).e * 100) / 100, 9.35);
    eq('recoil goes with bullet momentum squared', Math.round(o.recoil('270wsm', { w: 130, v: 3275 }, 3275 / 2, 8).e * 1000) / 1000, 4.675);
    eq('no recoil figure for a cartridge with no published row', o.recoil('400leg', { w: 215, v: 2230 }, 2230, 7), null);
    eq('speed with no published per-inch figure stays the test-barrel speed', (v => v && [v.v, v.how])(o.velAt('68w', o.carts['68w'].loads[0], 20)), [2920, 'none']);
    // round 8 cartridges against the suppressor makers' stated ranges: inside the range, at its edge, one bore version only, or not rated
    const rs = (n, k) => o.rate(can(n), k, 24).s;
    eq('.338 Win Mag: inside the Omega 36M range (to .338 Lapua), not in a .30 bore can', [rs('Omega 36M', '338wm'), rs('Sandman-S', '338wm'), rs('Omega 300', '338wm')], ['r', 'none', 'none']);
    eq('a new magnum on a can rated to .300 WM is "ask the maker"', [rs('Omega 300', '28nos'), rs('Omega 300', '6cm'), rs('Sandman-S', '28nos')], ['chk', 'r', 'r']);
    eq('.277 and 7 mm cartridges need the .30 caliber Ultra 9; .264 and smaller fit either', [rs('Ultra 9', '68w'), rs('Ultra 9', '7x57'), rs('Ultra 9', '264wm'), rs('Ultra 9', '22cm')], ['x', 'x', 'r', 'r']);
    eq('a 5.56 can is not rated for other .22 centerfires, and no can is rated for the big bores', [rs('SOCOM556-RC2', '22arc'), rs('Omega 36M', '375ruger'), rs('Omega 36M', '358win'), rs('Obsidian 45', '400leg'), rs('Sandman-S', '450marlin')], ['none', 'none', 'none', 'none', 'none']);
    eq('a cartridge outside a rating reads as not rated, never as fine', [o.rate(can('Sandman-S'), '338wm', 24).lvl, o.rate(can('Sandman-S'), '338wm', 24).t], ['bad', ".338 Winchester Magnum is not in the maker's caliber rating"]);
    // zero card: the chart never draws more than eight labelled lines, and a load that goes subsonic early gets the shorter card
    eq('chart line spacing for small and huge drops', [3, 9, 30, 60, 285, 407, 1240, 5000].map(o.zeroTick), [1, 2, 4, 10, 50, 100, 200, 1000]);
    let most = 0; for (let s = 1; s <= 6000; s++) most = Math.max(most, s / o.zeroTick(s));
    eq('chart never needs more than eight lines', most <= 8, true);
    const cls = (k, i, bbl, plat) => o.zeroClass(k, { id: plat || 'bolt' }, bbl || 22, o.carts[k].loads[i || 0]);
    eq('zero card class: .400 Legend stops at 400 yd', cls('400leg'), 'mid');
    eq('zero card class: 6.8 Western goes to 1,000 yd', cls('68w'), 'full');
    eq('zero card class: .30-30 round nose and flex-tip differ', [o.carts['3030'].loads.map(l => l.id), o.carts['3030'].loads.map((l, i) => cls('3030', i, 20, 'lever'))], [['3030-150-rn', '3030-160-ftx'], ['mid', 'full']]);
    eq('zero card class: 5.56 and a load with no BC are unchanged', [cls('556nato', 0, 16, 'ar15'), cls('348win')], ['int', 'full']);
    eq('subsonic distance is worked out from the published speed and BC', [o.zeroSub(o.carts['400leg'].loads[0]), o.zeroSub(o.carts['68w'].loads[0]), o.zeroSub(o.carts['348win'].loads[0])], [370, null, null]);
    eq('the shorter card has rows every 25 to 50 yd and four zero distances', [o.zeroSet.mid.d, o.zeroSet.mid.zeros, o.zeroSet.mid.z], [[25, 50, 75, 100, 125, 150, 200, 250, 300, 400], [50, 100, 150, 200], 100]);
    // round 9: point-blank zero. Each answer is checked against the solver's own path for that zero.
    const L308 = o.carts['308win'].loads[0], pbIn = h => ({ v0: L308.v, bc: L308.bc, model: L308.m, wGr: L308.w, h });
    const pathAt = (p, h, x) => o.balAt(o.balSolve({ v0: L308.v, bc: L308.bc, model: L308.m, wGr: L308.w, h, zero: p.z, maxX: 600, step: 600 }), x).y;
    const pb6 = o.pointBlank(pbIn(1.5), 6);
    eq('point-blank zero for a 6 in circle: a round zero, never more than 3 in high, and 3 in low where it ends',
      pb6 && [pb6.z % 5, pb6.apex.y <= 3.05, pb6.apex.y > 2.6, Math.abs(pathAt(pb6, 1.5, pb6.reach) + 3) < 0.03, pb6.reach > pb6.z, Math.abs(pb6.exact - pb6.z) <= 5], [0, true, true, true, true, true]);
    eq('point-blank zero and reach for a .308 150 gr at 2,820 fps with the sight 1.5 in above the bore', pb6 && [pb6.z, Math.round(pb6.reach)], [235, 275]);
    const pbs = [4, 6, 8].map(s => o.pointBlank(pbIn(1.5), s));
    eq('a bigger circle gives a farther zero and a longer reach', pbs.every(Boolean) && pbs[0].z < pbs[1].z && pbs[1].z < pbs[2].z && pbs[0].reach < pbs[1].reach && pbs[1].reach < pbs[2].reach, true);
    const pbHi = o.pointBlank(pbIn(2.72), 4);
    eq('a sight more than half the circle above the bore: the path enters the circle a few yards out', pbHi && [pbHi.from > 5 && pbHi.from < 25, Math.abs(pathAt(pbHi, 2.72, pbHi.from) + 2) < 0.03], [true, true]);
    eq('a lower sight starts inside the circle', pb6 && pb6.from, 0);
    eq('the path at a 100 yd range is given for a zero past it', pb6 && pb6.ref && [pb6.ref.x, Math.abs(pb6.ref.y - pathAt(pb6, 1.5, 100)) < 0.01, pb6.ref.y > 2 && pb6.ref.y < 3], [100, true, true]);
    eq('no point-blank zero without a speed, a ballistic coefficient or a circle', [o.pointBlank({ v0: 2800, bc: 0, h: 1.5 }, 6), o.pointBlank({ v0: 0, bc: 0.4, h: 1.5 }, 6), o.pointBlank(pbIn(1.5), 0)], [null, null, null]);
    eq('circle sizes: none for handguns, smaller ones for rimfire', [o.pbSizes('hg'), o.pbSizes('rim'), o.pbSizes('full'), o.pbSizes('pcc')], [[], [2, 3, 4], [4, 6, 8], [4, 6, 8]]);
    const pbBad = [];
    Object.keys(o.carts).forEach(k => o.carts[k].loads.forEach(l => {
      if (!l.bc) return;
      o.pbSizes(o.zeroClass(k, { id: 'bolt' }, 22, l)).forEach(s => {
        const p = o.pointBlank({ v0: l.v, bc: l.bc, model: l.m || 'G1', wGr: l.w, h: 1.5 }, s);
        if (!p || !(p.apex.y <= s / 2 + 0.05) || !(p.apex.y > s / 2 - 0.6) || !(p.reach > p.z) || !(p.z >= 10)) pbBad.push(l.id + ':' + s);
      });
    }));
    eq('every load with a ballistic coefficient gets a point-blank zero for every circle size', pbBad, []);
    // The same function against a published table: Chuck Hawks' Rifle Trajectory Table
    // (https://chuckhawks.com/rifle_trajectory_table.htm). Its line of sight is 1.5 in above the bore, and its
    // maximum point blank range is where the bullet has dropped 3 in below the line of sight after rising 3 in
    // above it (1.5 in for small game and varmint loads). Twelve of its rows:
    // [load, bullet gr, fps, BC, half the circle in, the table's path at 100 yd in, the table's range in yd]
    const HAWKS = [['.223 Rem 55 gr', 55, 3240, 0.235, 1.5, 1.4, 230], ['.243 Win 100 gr', 100, 2960, 0.351, 3, 2.6, 283], ['.270 Win 130 gr', 130, 3140, 0.416, 3, 2.5, 305],
      ['.308 Win 150 gr', 150, 2800, 0.435, 3, 2.7, 275], ['.30-06 150 gr', 150, 2910, 0.435, 3, 2.6, 287], ['.30-06 180 gr', 180, 2700, 0.483, 3, 2.7, 269],
      ['.30-30 Win 150 gr', 150, 2390, 0.268, 3, 2.9, 225], ['7mm Rem Mag 150 gr', 150, 3110, 0.456, 3, 2.5, 305], ['.300 Win Mag 180 gr', 180, 3070, 0.483, 3, 2.5, 303],
      ['.45-70 300 gr', 300, 1800, 0.197, 3, 2.7, 166], ['.45-70 405 gr', 405, 1330, 0.214, 3, 1.3, 131], ['.22 LR 40 gr', 40, 1255, 0.1, 1.5, -3.0, 90]];
    const hk = HAWKS.map(([name, w, v, bc, r, t100, tReach]) => {
      const p = o.pointBlank({ v0: v, bc, model: 'G1', wGr: w, h: 1.5 }, 2 * r);
      if (!p) return { name, none: true };
      // the table works from the zero itself, not the round one the card offers: solve at that zero and find where the path is r low
      const sol = o.balSolve({ v0: v, bc, model: 'G1', wGr: w, h: 1.5, zero: p.exact, maxX: p.exact + 300, step: 5 });
      let reach = null;
      for (let x = Math.floor(p.exact); x < sol.trk.n; x++) { const y0 = o.balAt(sol, x).y, y1 = o.balAt(sol, x + 1).y; if (y0 > -r && y1 <= -r) { reach = x + (y0 + r) / (y0 - y1); break; } }
      return { name, dReach: reach == null ? null : Math.round(reach) - tReach, dRound: Math.round(p.reach) - tReach, d100: Math.round((o.balAt(sol, 100).y - t100) * 100) / 100, apex: Math.round(sol.apex.y * 100) / 100 - r };
    });
    eq("point-blank range matches Chuck Hawks' Rifle Trajectory Table within 3 yd for twelve loads", hk.filter(h => h.none || h.dReach == null || Math.abs(h.dReach) > 3), []);
    eq("with the round zero the card offers, the range is still within 5 yd of that table's", hk.filter(h => h.none || Math.abs(h.dRound) > 5), []);
    eq("the path at 100 yd matches that table within 0.15 in, and the highest point is the table's 3 in or 1.5 in", hk.filter(h => h.none || Math.abs(h.d100) > 0.15 || Math.abs(h.apex) > 0.05), []);
    eq('the same group is wider farther out: 2 in at 100 yd is 5.68 in at 284 yd and 1 in at 50 yd', [o.spreadAt(2, 284), o.spreadAt(2, 50), o.spreadAt(2, 100)], [5.68, 1, 2]);
    // sighting in: where the group belongs at the distance shot, the move from where it landed, and clicks
    const r4 = x => x == null ? null : Math.round(x * 1e4) / 1e4;
    eq('one click: 1/4 MOA is 0.2618 in at 100 yd, 1 MOA is 0.5236 in at 50 yd, 0.1 mil is 0.36 in at 100 yd', [o.clickIn('moa4', 100), o.clickIn('moa1', 50), o.clickIn('moa2', 100), o.clickIn('mil1', 100), o.clickIn('mil2', 50), o.clickIn('nope', 100)].map(r4), [0.2618, 0.5236, 0.5236, 0.36, 0.36, null]);
    const sol100 = o.balSolve({ v0: L308.v, bc: L308.bc, model: L308.m, wGr: L308.w, h: 1.5, zero: 100, maxX: 300, step: 5 });
    const want25 = o.balAt(sol100, 25).y, si25 = o.sightIn(sol100, 25, -3, 2, 'moa4');
    eq('sighting in at 25 yd for a 100 yd zero: the group belongs where the path is, and the move starts from where it landed',
      si25 && [Math.abs(si25.want - want25) < 1e-9, want25 < -0.3 && want25 > -1.2, Math.abs(si25.up - (want25 + 3)) < 1e-9, si25.right, si25.cu, si25.cr], [true, true, true, -2, Math.round(Math.round((want25 + 3) * 10) / 10 / 0.06545), 31]);
    eq('clicks are counted from the move as shown, so 1.96 in up and 2 in left both read 2.0 in and 31 clicks', (s => s && [Math.round(s.up * 100) / 100, s.cu, s.cr])(o.sightIn(sol100, 25, want25 - 1.96, 2, 'moa4')), [1.96, 31, 31]);
    const si100 = o.sightIn(sol100, 100, 1.5, -1, 'mil1');
    eq('a group high and left at the zero distance moves down and right', si100 && [Math.abs(si100.want) < 0.01, Math.round(si100.up * 100) / 100, si100.right, si100.cu, si100.cr], [true, -1.5, 1, 4, 3]);
    eq('with no click value picked there are inches but no clicks', (s => s && [s.per, s.cu, s.cr])(o.sightIn(sol100, 50, 0, 0, '')), [null, null, null]);
    eq('sighting-in distances by kind of gun, with the zero distance added', [o.siDists('hg', 15, 60), o.siDists('int', 36, 520), o.siDists('full', 235, 1020), o.siDists('rim', 50, 160)], [[10, 15, 25], [25, 36, 50, 100, 200], [25, 50, 100, 200, 235], [25, 50, 100]]);
    // recoil for scale
    const sc = (k, e, hand) => { const s = o.recoilScale(k, e, hand); return s && [s.lo && s.lo.k, s.hi && s.hi.k]; };
    eq("recoil for scale: the nearest familiar cartridges below and above, never the build's own cartridge or the row it borrows",
      [sc('65cm', 12), sc('308win', 13), sc('762nato', 13), sc('300wm', 30), sc('22lr', 0.1), sc('556nato', 3), sc('9mm', 5, true), sc('44mag', 30, true)],
      [['3030', '308win'], ['3030', '3006'], ['3030', '3006'], ['3006', null], [null, '223rem'], ['22lr', '243win'], ['380', '45acp'], ['357mag', null]]);
    eq('the scale line names each cartridge with the gun weight its row is for', o.recoilScaleTxt(o.recoilScale('65cm', 12)), "For scale, in Chuck Hawks' recoil tables a .30-30 Winchester in a 7.5 lb rifle is 10.6 ft-lb and a .308 Winchester in a 7.5 lb rifle is 15.8 ft-lb.");
    eq('no scale without a recoil figure', [o.recoilScale('65cm', null), o.recoilScale('65cm', 0)], [null, null]);
    // round 10: what the zero card keeps on the device (storage is put back as it was afterwards)
    const canon = x => JSON.stringify(x, (k, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.keys(v).sort().reduce((a, kk) => { a[kk] = v[kk]; return a; }, {}) : v);
    const eqc = (name, got, want) => { const ok = canon(got) === canon(want); T.push({ g: 'unit', name, ok, got: ok ? undefined : got, want: ok ? undefined : want }); };
    const ZK = o.zeroKey, zWas = localStorage.getItem(ZK);
    try {
      localStorage.removeItem(ZK);
      eqc('a kept record is used only as far as it holds what the card could have written',
        o.zeroClean({ at: '2026-12-10', alt: 5000, temp: 20, wind: 15, h: { none: 1.9, 'o:a': 9, 'o:b': '2' }, click: { none: 'moa4', x: 'weird' }, unit: { none: 'mil', x: 'moa' }, load: { '308win': '308-165-sp', k: 7 }, v: { '22|a': 2750, '22|b': 12 }, s: { 'a|22': { z: 200, pb: 8, usePb: true, grp: 1.5, sid: 50, more: 1 }, b: { z: -1 }, c: 5 }, junk: 1 }),
        { at: '2026-12-10', alt: 5000, temp: 20, wind: 15, h: { none: 1.9 }, click: { none: 'moa4' }, unit: { none: 'mil' }, load: { '308win': '308-165-sp' }, v: { '22|a': 2750 }, s: { 'a|22': { z: 200, pb: 8, usePb: true, grp: 1.5, sid: 50 } } });
      eq('anything that is not a record is no record, and a record of defaults is empty',
        [o.zeroClean(null), o.zeroClean('x'), o.zeroClean([1]), o.zeroEmpty(o.zeroClean({})), o.zeroEmpty(o.zeroClean({ at: '2026-12-10', alt: 0, temp: 59, wind: 10, h: { a: 'x' }, s: { k: {} } })), o.zeroEmpty(o.zeroClean({ v: { a: 2750 } }))], [null, null, null, true, true, false]);
      const sig = { gun: 'unit-gun', sight: 'none', hk: 'none@1.50', cart: '308win', bbl: '22', sk: '308win|22' }, sig2 = { gun: 'unit-gun', sight: 'o:scope', hk: 'o:scope@2.20', cart: '308win', bbl: '16', sk: '308win|16' };
      const dflt = { load: 'L1', z: 100, h: 1.5, pb: 6 }, own = { load: 'L1', z: 100, h: 1.5, v: null, unit: 'moa', alt: 0, temp: 59, wind: 10 }, air = { alt: 5000, temp: 20, wind: 15 }, today = o.today();
      eq("the card's own figures are not kept", [o.zeroKeep(sig, own, dflt), localStorage.getItem(ZK)], [{ ok: true, at: null }, null]);
      const r1 = o.zeroKeep(sig, Object.assign({}, own, air, { v: 2750, h: 1.9, unit: 'mil', z: 200, pb: 8, usePb: true, grp: 1.5, load: 'L2', si: { d: 50, click: 'moa4', v: '3', hz: '2', vd: 'low', hd: 'right' } }), dflt);
      eqc('what the owner set is kept under the gun, each figure under what it was set for, with the day, and never where a group landed',
        [r1, JSON.parse(localStorage.getItem(ZK))], [{ ok: true, at: today }, { 'unit-gun': { at: today, alt: 5000, temp: 20, wind: 15, h: { 'none@1.50': 1.9 }, click: { none: 'moa4' }, unit: { none: 'mil' }, load: { '308win': 'L2' }, v: { '22|L2': 2750 }, s: { '308win|22': { z: 200, pb: 8, usePb: true, grp: 1.5, sid: 50 } } } }]);
      o.zeroKeep(sig2, Object.assign({}, own, air, { load: 'L2', v: 2600, h: 2.2 }), dflt);
      eqc('another sight and barrel on the same gun get their own figures beside the first',
        [o.zeroRec('unit-gun').h, o.zeroRec('unit-gun').v, Object.keys(o.zeroRec('unit-gun').s)], [{ 'none@1.50': 1.9, 'o:scope@2.20': 2.2 }, { '22|L2': 2750, '16|L2': 2600 }, ['308win|22']]);
      o.zeroKeep(sig, Object.assign({}, own, air, { load: 'L2' }), dflt);
      eqc('putting one setup back on the card\'s own figures leaves the other setup alone',
        JSON.parse(localStorage.getItem(ZK)), { 'unit-gun': { at: today, alt: 5000, temp: 20, wind: 15, h: { 'o:scope@2.20': 2.2 }, load: { '308win': 'L2' }, v: { '16|L2': 2600 } } });
      o.zeroKeep(sig2, Object.assign({}, own, { load: 'L2' }), dflt);
      const rLast = o.zeroKeep(sig2, own, dflt);
      eq('when the last figure goes, so does the gun, and then the stored item itself', [rLast, localStorage.getItem(ZK)], [{ ok: true, at: null }, null]);
      // other guns are never touched
      localStorage.setItem(ZK, JSON.stringify({ other: { at: '2026-01-02', h: { none: 2 } } }));
      o.zeroKeep(sig, Object.assign({}, own, { v: 2750 }), dflt);
      o.zeroKeep(sig, own, dflt);
      eqc('another gun\'s record is left as it was', JSON.parse(localStorage.getItem(ZK)), { other: { at: '2026-01-02', h: { none: 2 } } });
      // storage that someone edited by hand, or that is not JSON at all
      localStorage.setItem(ZK, '{"unit-gun": 5, "g2": {"h": {"none": 1.9}, "at": "yesterday"}, "__proto__": {"h": {"none": 3}}}');
      eqc('a record edited by hand is read as far as it makes sense', [o.zeroRec('unit-gun'), o.zeroRec('g2'), o.zeroRec('nobody'), o.zeroRec('__proto__') && o.zeroRec('__proto__').h],
        [null, { at: '', h: { none: 1.9 }, click: {}, unit: {}, load: {}, v: {}, s: {} }, null, { none: 3 }]);
      localStorage.setItem(ZK, 'not json');
      eq('stored text that is not JSON reads as nothing kept', [o.zeroRec('unit-gun'), o.zeroKeptLoad('unit-gun', '308win')], [null, null]);
      // a browser that will not store: the card is told, so it can say so
      localStorage.removeItem(ZK);
      const SI = Storage.prototype.setItem; let rFull;
      Storage.prototype.setItem = function () { throw new Error('full'); };
      try { rFull = o.zeroKeep(sig, Object.assign({}, own, { v: 2750 }), dflt); } finally { Storage.prototype.setItem = SI; }
      eq('when the browser will not keep it, the card is told', [rFull, localStorage.getItem(ZK)], [{ ok: false, at: null }, null]);
    } finally { if (zWas == null) localStorage.removeItem(ZK); else localStorage.setItem(ZK, zWas); }
    const fdef = { id: 'bolt', slots: [{ id: 'optic', options: [{ id: 'op1' }] }, { id: 'sights', options: [{ id: 'si1' }] }] };
    eq("a kept figure is filed under the gun, the sight, the cartridge and the barrel length; a typed sight height also under the card's own figure for the setup",
      [o.zeroSig(fdef, { firearmId: 'gun-a', picks: { optic: 'op1', sights: 'si1' } }, '308win', 22, 2.2), o.zeroSig(fdef, { firearmId: null, picks: { optic: null, sights: 'si1' } }, '308win', 16.5, 0.9), o.zeroSig(fdef, { firearmId: null, picks: {} }, '22lr', null)],
      [{ gun: 'gun-a', sight: 'o:op1', hk: 'o:op1@2.20', cart: '308win', bbl: '22', sk: '308win|22' }, { gun: 'bolt', sight: 's:si1', hk: 's:si1@0.90', cart: '308win', bbl: '16.5', sk: '308win|16.5' }, { gun: 'bolt', sight: 'none', hk: 'none@?', cart: '22lr', bbl: '?', sk: '22lr|?' }]);
    eq('the same optic moved to taller rings is another setup for a typed sight height, and the same setup for everything else',
      (a => [a[0].hk !== a[1].hk, a[0].sight === a[1].sight, a[0].sk === a[1].sk, o.zeroFor(a[0]) !== o.zeroFor(a[1])])([o.zeroSig(fdef, { firearmId: 'gun-a', picks: { optic: 'op1' } }, '308win', 22, 2.2), o.zeroSig(fdef, { firearmId: 'gun-a', picks: { optic: 'op1' } }, '308win', 22, 2.59)]), [true, true, true, true]);
    eq('a date is kept only when it is a real calendar day', ['2026-12-10', '2024-02-29', '2026-02-30', '2026-45-99', '2026-1-5', 'yesterday', 20261210, null].map(o.dayOk), [true, true, false, false, false, false, false, false]);
    eq('a record with an impossible date keeps its figures and loses the date', o.zeroClean({ at: '2026-45-99', v: { a: 2750 } }).at, '');
    // the load picked in this visit belongs to the gun and cartridge it was picked for
    const stWas = window.__gs.gsxStore().getState().ammoLoad;
    window.__gs.gsxStore().setState({ ammoLoad: { gun: 'gun-a', cart: '308win', id: 'L2' } });
    const picks10 = [o.loadPick('gun-a', '308win'), o.loadPick('gun-b', '308win'), o.loadPick('gun-a', '65cm')];
    window.__gs.gsxStore().setState({ ammoLoad: 'L2' });
    picks10.push(o.loadPick('gun-a', '308win'));
    window.__gs.gsxStore().setState({ ammoLoad: stWas == null ? null : stWas });
    eq("a load picked for one gun is not another gun's pick, nor the same gun's in another cartridge", picks10, ['L2', null, null, null]);
    // round 10: the owner's group size at the far end of a point-blank zero's reach
    eq('a group as wide as G in at 100 yd is G x distance / 100 wide farther out, and half of it lies below the path',
      [o.spreadAt(2, 270), o.pbFar({ r: 3, reach: 270 }, 2), o.pbFar({ r: 1.5, reach: 110 }, 1), o.grpTxt(2), o.grpTxt(1.5), o.grpTxt(0.754)].map(x => typeof x === 'number' ? Math.round(x * 1000) / 1000 : x), [5.4, 5.7, 2.05, '2', '1.5', '0.75']);
    return T;
  }));

  // ---------------------------------------------------------------- data checks (every round-2 record)
  if (run('data')) all.push(...await page.evaluate(async () => {
    const g = window.__gs, o = g.o2, T = [];
    const ok = (name, cond, info) => T.push({ g: 'data', name, ok: !!cond, got: cond ? undefined : info });
    const https = u => typeof u === 'string' && /^https:\/\//.test(u);
    // spec records: loaded as researched, complete, sourced
    const bad = [];
    o.specRecs.forEach(r => {
      const f = g.cr(r.id);
      const miss = !f ? 'not in catalog' : f.status !== 'researched' ? 'status ' + f.status : !f.caliber ? 'no caliber' : !f.action ? 'no action' : !f.summary ? 'no summary'
        : !(f.sources || []).length ? 'no sources' : !(f.sources || []).every(s => https(s.url)) ? 'source not https' : !(f.listings || []).every(l => https(l.url)) ? 'listing not https' : null;
      if (miss) bad.push(r.id + ': ' + miss);
    });
    ok('168 spec records (49 from round 2, 61 from round 3, 58 from round 4) load as researched, complete and sourced', o.specRecs.length === 168 && !bad.length, { n: o.specRecs.length, bad });
    // round 4: a chambering the maker's page marks as no longer made stays pickable; a tag the maker's page contradicts is gone
    const pastBad = o.specRecs.filter(r => (r.specs || []).some(s => s.label === 'No longer made in' && !s.value.split(', ').every(c => ((o.meta[r.id] || {}).o || []).includes(c)))).map(r => r.id);
    ok('every chambering a maker no longer makes can still be picked', !pastBad.length && o.specRecs.some(r => (r.specs || []).some(s => s.label === 'No longer made in')), pastBad);
    const semiBad = o.specRecs.filter(r => /^(Bolt|Lever|Pump|Break|Falling|Straight|Side-by-side)/.test(r.action || '') && (g.cr(r.id).regulatory || []).includes('firearm.semi-auto-rifle')).map(r => r.id);
    ok('no manually operated gun carries the semi-automatic rifle tag', !semiBad.length, semiBad);
    // round 3: every caliber or figures row cites a page; a chambering found on another maker page can be picked; a gun sold in
    // two or more chamberings always asks; a gun that does not ask has a caliber the ammo check knows
    const rowBad = [];
    o.specRecs.forEach(r => (r.specs || []).forEach(s => { if (!https(s.source && s.source.url)) rowBad.push(r.id + ': ' + s.label); }));
    ok('every spec row cites an https page', !rowBad.length, rowBad);
    const alsoBad = o.specRecs.filter(r => (r.specs || []).some(s => s.label === 'Also made in' && !((o.meta[r.id] || {}).o || []).includes(s.value.replace(/ \(.*\)$/, '')))).map(r => r.id);
    const rowKeyBad = o.specRecs.filter(r => new Set((r.specs || []).map(s => s.label + ':' + s.value)).size !== (r.specs || []).length).map(r => r.id);
    ok('spec rows are unique by label and value (the firearm panel keys them so)', !rowKeyBad.length, rowKeyBad);
    const srcBad = o.specRecs.filter(r => (r.specs || []).some(s => s.label === 'Also made in') && (g.cr(r.id).sources || []).length < 2).map(r => r.id);
    ok('a gun with further chamberings lists the pages that show them', !srcBad.length, srcBad);
    ok('every "Also made in" caliber is one the owner can pick', !alsoBad.length, alsoBad);
    const askBad = o.specRecs.filter(r => ((o.meta[r.id] || {}).o || []).length >= 2 && !(o.meta[r.id] || {}).c).map(r => r.id);
    ok('every gun sold in two or more chamberings asks the owner', !askBad.length, askBad);
    const keyless = o.specRecs.filter(r => !(o.meta[r.id] || {}).c && !o.offered(g.cr(r.id)).some(x => x.k)).map(r => r.id + ': ' + r.caliber);
    ok('every gun that does not ask has a caliber the ammo check knows', !keyless.length, keyless);
    ok('confirm-chamber list only names spec records', Object.keys(o.meta).every(id => o.specRecs.some(r => r.id === id)), Object.keys(o.meta).filter(id => !o.specRecs.some(r => r.id === id)));
    // round 8: every chambering a maker lists is a cartridge the ammo check knows, and the ammo data is sound
    const unk = [];
    o.specRecs.forEach(r => o.offered(g.cr(r.id)).forEach(x => { if (!x.k || !o.cart(x.k)) unk.push(r.id + ': ' + x.c); }));
    ok('every chambering a maker lists for a researched gun is in the ammo data (no greyed-out choices)', !unk.length, unk);
    const cartKeys = Object.keys(o.carts), nameBad = Object.keys(o.calKey).filter(n => n !== n.toLowerCase().trim() || !o.cart(o.calKey[n]));
    ok('86 cartridges, and every cartridge name leads to one of them', cartKeys.length === 86 && !nameBad.length, { n: cartKeys.length, nameBad });
    const srcOk = k => !!(o.ownSrc[k] && https(o.ownSrc[k].u) && o.ownSrc[k].t);
    const loadBad = [], loadIds = new Set();
    cartKeys.forEach(k => {
      const c = o.carts[k];
      if (!c.n || !/^(pistol|rifle|rimfire|shotgun)$/.test(c.kind) || !Array.isArray(c.loads) || !Array.isArray(c.aka)) loadBad.push(k + ': shape');
      if (c.k != null && !srcOk(c.kSrc)) loadBad.push(k + ': speed-per-inch source');
      c.loads.forEach(l => {
        const why = loadIds.has(l.id) ? 'id repeats' : !(l.w >= 15 && l.w <= 800) ? 'weight' : !(l.v >= 600 && l.v <= 4200) ? 'speed' : !srcOk(l.vSrc) ? 'speed source'
          : !(l.bbl === null || l.bbl === undefined || (l.bbl >= 1.5 && l.bbl <= 46)) ? 'test barrel' : l.bblSrc && !srcOk(l.bblSrc) ? 'test-barrel source'
          : l.bc != null && !(/^G[17]$/.test(l.m) && l.bcFrom && srcOk(l.bcSrc) && l.bc > (l.m === 'G7' ? 0.1 : 0.05) && l.bc < (l.m === 'G7' ? 0.5 : 1.1)) ? 'BC' : !l.l ? 'label' : null;
        loadIds.add(l.id);
        if (why) loadBad.push(k + ' ' + l.id + ': ' + why);
      });
    });
    ok('every load has a sourced speed in range, and every ballistic coefficient names its drag model, bullet and page', !loadBad.length, loadBad);
    // Free recoil can't be below what the bullet alone gives, and powder gas adds at most a few times that.
    const rcBad = [];
    cartKeys.forEach(k => {
      const r = o.carts[k].rc; if (!r) return;
      const bullet = Math.pow(r.w * r.v / 7000, 2) / (64.348 * r.lb), ratio = r.e / bullet;
      if (!(r.w > 0 && r.v > 0 && r.lb > 0 && r.e > 0) || !srcOk(r.src) || !(ratio >= 1 && ratio <= 4.5)) rcBad.push(k + ': ' + JSON.stringify(r) + ' ratio ' + ratio.toFixed(2));
    });
    ok('every recoil row is sourced and sits between the bullet-only figure and 4.5 times it', !rcBad.length, rcBad);
    const noRc = cartKeys.filter(k => !o.carts[k].rc).sort().join(' '), noLoad = cartKeys.filter(k => !o.carts[k].loads.length).sort().join(' ');
    ok('recoil rows cover all but 12 cartridges, and 3 cartridges still have no load', noRc === '22arc 277fury 30sc 327fed 38super 400leg 4440 4590 57x28 6arc 6gt 762x54r' && noLoad === '38super 4590 762x54r', { noRc, noLoad });
    // round 9: the cartridges used to put a recoil figure in scale each have a Chuck Hawks row that prints its gun weight
    const scBad = [].concat(o.rcScale.long.map(k => [k, 'hawksRifle']), o.rcScale.hand.map(k => [k, 'hawksHandgun']))
      .filter(([k, src]) => { const r = o.carts[k] && o.carts[k].rc; return !(r && r.src === src && !r.der && !r.row && r.e > 0 && r.lb > 0 && srcOk(src)); }).map(x => x[0]);
    ok("every cartridge on the recoil scale has its own row in Chuck Hawks' rifle or handgun table, with the gun weight", !scBad.length && o.rcScale.long.length >= 5 && o.rcScale.hand.length >= 4, scBad);
    const noBc = cartKeys.filter(k => o.carts[k].loads.length && !o.carts[k].loads.some(l => l.bc)), mixBc = cartKeys.filter(k => o.carts[k].loads.some(l => l.bc) && o.carts[k].loads.some(l => !l.bc));
    ok('14 cartridges have loads but no ballistic coefficient (no zero card), and no cartridge mixes loads with and without one', noBc.length === 14 && !mixBc.length, { noBc, mixBc });
    const ruleBad = Object.keys(o.ammoRules).filter(k => !o.cart(k) || ['also', 'never', 'note'].some(t => (o.ammoRules[k][t] || []).some(r => !srcOk(r[1]))));
    ok('every ammo rule belongs to a known cartridge and cites a page', !ruleBad.length, ruleBad);
    // The BC paired with each speed must reproduce the maker's own printed downrange speeds (pages read 9 December 2026).
    const down = [['257wby', '257w-110-eldx', 500, 2255], ['257wby', '257w-110-eldx', 200, 2819], ['25cm', '25cm-134-eldm', 500, 2135], ['25cm', '25cm-134-eldm', 100, 2659], ['222rem', '222-50-jsp', 100, 2626], ['222rem', '222-50-jsp', 200, 2166],
      ['22arc', '22arc-90-fusion', 300, 2101], ['270wsm', '270wsm-130-jsp', 300, 2480], ['28nos', '28n-155-ta', 300, 2707], ['93x62', '93-286-saf', 300, 1756], ['7x57', '7x57-140-jsp', 300, 2069], ['280ai', '280ai-155-ta', 300, 2465], ['280ai', '280ai-168-bhh', 300, 2333]];
    const downBad = down.map(d => {
      const l = o.carts[d[0]].loads.find(x => x.id === d[1]), sol = l && o.balSolve({ v0: l.v, bc: l.bc, model: l.m, wGr: l.w, h: 1.5, zero: 100, maxX: 500, step: 100, xs: [d[2]] });
      const row = sol && sol.ok && sol.rows.find(r => Math.abs(r.x - d[2]) < 1e-6), pct = row ? 100 * (row.v - d[3]) / d[3] : NaN;
      return Math.abs(pct) <= 1 ? null : d[1] + ' at ' + d[2] + ' yd: ' + (row ? Math.round(row.v) : 'no row') + ' vs ' + d[3];
    }).filter(Boolean);
    ok("ten loads' ballistic coefficients reproduce the makers' printed downrange speeds within 1%", !downBad.length, downBad);
    // which rifle loads get the 400 yd card: exactly those below the speed of sound before 500 yd
    const mid = [];
    cartKeys.forEach(k => { const c = o.carts[k]; if (c.kind === 'rifle' && !/^(556nato|223rem|223wylde|300blk|762x39)$/.test(k)) c.loads.forEach(l => { if (o.zeroClass(k, { id: 'bolt' }, 22, l) === 'mid') mid.push(l.id + ':' + o.zeroSub(l)); }); });
    ok('seven rifle loads slow below the speed of sound before 500 yd and get the 400 yd card', mid.sort().join(' ') === '3030-150-rn:370 350-180-sp:400 358-200-pp:410 400-215-sp:370 450-300-sp:310 450m-325-ftx:400 4570-325-ftx:360', mid);
    const offBad = Object.keys(o.meta).filter(id => o.meta[id].c && !o.offered(g.cr(id)).some(x => x.k));
    ok('every confirm-chamber gun offers at least one pickable cartridge', !offBad.length, offBad);
    // catalog-wide magazine tags are cumulative after the fix
    const rx = /^(handgun\.(striker|hammer|1911|large)|rifle\.(ar|ar10|ak|pcc|bullpup|classic|modern))$/;
    const tagBad = g.fa.filter(f => f.status === 'researched' && rx.test(f.type || '') && o.maxCap(f.capacity) > 15 && !((f.regulatory || []).includes('magazine.over-10') && (f.regulatory || []).includes('magazine.over-15'))).map(f => f.id);
    ok('every researched gun over 15 rounds carries both magazine tags', !tagBad.length, tagBad);
    // suppressors: rating keys are known cartridges, sources https, pitches parse
    const keyBad = [], pitchBad = [];
    o.cans.forEach(c => {
      const R = c.rate, keys = [].concat(R.l || [], R.r || [], R.chk || [], R.no || [], Object.keys(R.x || {}), Object.keys(R.min || {}));
      keys.forEach(k => { if (!o.cart(k)) keyBad.push(c.n + ': ' + k); });
      c.mounts.forEach(m => m.p.forEach(p => { if (!o.pitchNorm(p)) pitchBad.push(c.n + ': ' + p); }));
      if (!https(c.src && c.src.u)) keyBad.push(c.n + ': source');
    });
    ok('suppressor rating keys are cartridges Gunsemble knows', !keyBad.length, keyBad);
    ok('every mount pitch the makers list can be matched', !pitchBad.length, pitchBad);
    // option ids the round-2 data points at exist on a platform
    const P = ['ar15', 'pistol', 'ak', 'bolt', 'shotgun', 'm1911', 'revolver', 'lever', 'rimfire', 'pcc', 'hammer', 'breakaction', 'bullpup', 'classic'];
    const ids = new Set();
    for (const p of P) { const d = await g.loadPlat(p); d.slots.forEach(s => (s.options || []).forEach(x => ids.add(x.id))); }
    const canIds = [].concat(...o.cans.map(c => c.ids)), qdIds = [].concat(...Object.values(o.canQD).map(q => q.ids));
    ok('suppressor ids exist as parts', canIds.every(i => ids.has(i)), canIds.filter(i => !ids.has(i)));
    ok('QD muzzle device ids exist as parts', qdIds.every(i => ids.has(i)), qdIds.filter(i => !ids.has(i)));
    // every suppressor in the catalog is either in the planner or named as having no maker data yet
    const supp = new Set();
    for (const p of P) { const d = await g.loadPlat(p); d.slots.forEach(s => (s.options || []).forEach(x => { if (x.category === 'muzzle.suppressor') supp.add(x.id); })); }
    const noData = o.canNoData.map(x => x[0]), loose = [...supp].filter(i => !canIds.includes(i) && !noData.includes(i));
    ok('every catalog suppressor is in the planner or named as having no data', supp.size > 10 && !loose.length, { n: supp.size, loose });
    ok('planner names only suppressors still without data', JSON.stringify(o.canMissing()) === JSON.stringify(['Harvester 300', 'Harvester Big Bore', 'Mask HD']), o.canMissing());
    // controls: every gun id exists, sides are known words, sources https
    const sides = ['both', 'reversible', 'optional-both', 'center', 'tang', 'crossbolt', 'left', 'right', 'none'];
    const cBad = [];
    o.ctrl.fam.forEach(f => {
      f.ids.forEach(i => { if (!g.cr(i)) cBad.push(f.fam + ': ' + i); });
      ['safety', 'decocker', 'magRelease', 'slideStop', 'boltRelease', 'chargingHandle', 'boltHandle', 'cylinderRelease', 'ejection'].forEach(k => { if (f[k] && !sides.includes(f[k])) cBad.push(f.fam + ': ' + k + '=' + f[k]); });
      if (!https(f.src && f.src.u)) cBad.push(f.name + ': source');
    });
    const famIds = [].concat(...o.ctrl.fam.map(f => f.ids));
    ok('control families: ids exist, sides known, sourced', !cBad.length, cBad);
    ok('no gun is in two control families', famIds.length === new Set(famIds).size, famIds.filter((x, i) => famIds.indexOf(x) !== i));
    // holster, case and TSA facts are sourced
    const fBad = [];
    Object.keys(o.carry.facts).forEach(k => o.carry.facts[k].forEach(x => { if (!x.s || !https(x.src && x.src.u)) fBad.push(k); }));
    o.carry.cases.concat(o.carry.small || []).forEach(c => { if (!(c.in && c.in.length === 3 && c.in.every(x => x > 0)) || !https(c.src && c.src.u)) fBad.push('case ' + c.n); });
    [o.carry.cases, o.carry.small || []].forEach(l => l.forEach((c, i) => { if (i && l[i - 1].in[0] > c.in[0]) fBad.push('case order ' + c.n); }));
    if (!(o.carry.small || []).length) fBad.push('no small cases');
    if (!https(o.carry.tsa.src.u) || !o.carry.tsa.pts.length) fBad.push('tsa');
    if (!o.carry.tsa.pts.some(p => /airline about its own limits and fees/.test(p))) fBad.push('tsa airline line');
    o.pitchList.forEach(t => { if (!o.pitchNorm(t.p) || !https(t.src && t.src.u)) fBad.push('pitch ' + t.id); });
    ok('carry facts, case sizes, TSA points and pitch guides are sourced', !fBad.length, fBad);
    // The list an owner picks a cartridge from shows each one once. Round 2 listed 6mm Creedmoor by name only; when
    // round 8 gave it data under the same key, it showed twice until the name-only entry was taken out.
    const exKeys = Object.keys(o.cartExtra), both = exKeys.filter(k => o.carts[k]), listed = o.cartKeys();
    const names = listed.map(k => o.cart(k).n), twice = names.filter((n, i) => names.indexOf(n) !== i);
    ok('the cartridge pick list shows each cartridge once', !both.length && !twice.length && listed.length === new Set(listed).size && listed.length === Object.keys(o.carts).length + exKeys.length,
      { both, twice, listed: listed.length, carts: Object.keys(o.carts).length, nameOnly: exKeys });
    // round 10: the card's starting sight height is where the 3D model seats the optic. Walk every optic on every
    // long-gun platform, on each rail, mount, ring height and barrel that can carry it, and compare the card's
    // figure with the placed part itself: its height plus the middle of its glass (36 mm above the rail for an
    // optic the catalog lists with an absolute co-witness mount). A part the model places on the bore line (the
    // break-action's rib mount) gives no seat: there the card says it is using a typical figure.
    const glassMid = p => { let lo = Infinity, hi = -Infinity; (p.geo || []).forEach(it => { if (!it || it.mat !== 'glass') return; const pos = it.geo.attributes.position; for (let i = 0; i < pos.count; i++) { const y = pos.getY(i); if (y < lo) lo = y; if (y > hi) hi = y; } }); return hi >= lo ? (lo + hi) / 2 : null; };
    const offBy = [], undrawn = [], notSame = [], noIndex = [], mids = {}, swept = []; let walked = 0, typical = 0;
    for (const pid of P) {
      const def = await g.loadPlat(pid), slot = id => def.slots.find(s => s.id === id);
      if (!slot('optic') || o.pistolPlat[pid]) continue;
      swept.push(pid);
      // the platform's own option index, where the model looks an optic up: exactly one, whatever loaded before it
      if (o.opticIndexes().filter(M => o.indexIsFor(M, def)).length !== 1) noIndex.push(pid);
      const picks = {}; def.slots.forEach(s => { picks[s.id] = s.defaultId == null ? null : s.defaultId; });
      const base = { platform: pid, firearmId: null, picks, finishes: {}, offsets: {} };
      const carriers = ['rail', 'opticMount', 'rings', 'scopeBase', 'dustCover', 'barrel', 'barrels', 'handguard', 'forend', 'stock', 'receiver', 'action'].filter(id => slot(id));
      for (const op of slot('optic').options) {
        const tries = [{ optic: op.id }];
        carriers.forEach(cid => slot(cid).options.forEach(x => { const t = { optic: op.id }; t[cid] = x.id; tries.push(t); }));
        let drawnByDefault = false;
        tries.forEach((t, i) => {
          let b = Object.assign({}, base, { picks: Object.assign({}, picks, t) });
          try { const rc = def.reconcile(b); if (rc && rc.build) b = rc.build; } catch (e) {}
          if (b.picks.optic !== op.id) return; // the app does not allow this optic on this build
          const asm = def.assemble(b), part = asm.parts.filter(p => p.slot === 'optic' && p.at).find(p => p.product && p.product.id === op.id);
          if (!part) return;
          if (i === 0) drawnByDefault = true;
          walked++;
          // the option the menu offers is the very option the model draws (not another platform's stand-in for it)
          if (part.product !== op) notSame.push(pid + ' ' + op.id);
          const sh = o.sightH(def, b, asm);
          if (!(part.at[1] >= 1)) {
            typical++;
            if (Math.abs(sh.h - 1.75) > 1e-9 || !/^no rail height on file for this model, so this is a typical figure\./.test(sh.how) || (sh.src || []).length) offBy.push(pid + ' ' + op.id + ': placed on the bore line, card ' + sh.h.toFixed(2) + ' | ' + sh.how);
            return;
          }
          const mid = glassMid(part), od = o.opticFor(op), isScope = (mid != null && Math.abs(mid) < 1) || (op.tags || []).includes('scope');
          mids[mid == null ? 'none' : String(Math.round(mid))] = 1;
          const want = !isScope && od && od.cw === 'abs' ? part.at[1] + 36 : part.at[1] + (mid == null ? 39 : mid);
          if (Math.abs(sh.h * 25.4 - want) > 0.01 || !/\(3D model\)\./.test(sh.how) || isScope !== /to the centre of this scope in its rings|this scope's centre/.test(sh.how))
            offBy.push(pid + ' ' + op.id + ' ' + JSON.stringify(t) + ': card ' + (sh.h * 25.4).toFixed(1) + ' model ' + want.toFixed(1) + ' | ' + sh.how);
        });
        if (!drawnByDefault && ['ar15', 'bolt', 'rimfire', 'pcc', 'bullpup', 'lever', 'ak', 'shotgun', 'breakaction'].includes(pid)) undrawn.push(pid + ' ' + op.id);
      }
    }
    ok('the sweep covers every long-gun platform with an optic slot', swept.join() === 'ar15,ak,bolt,shotgun,lever,rimfire,pcc,breakaction,bullpup,classic', swept);
    ok('the starting sight height matches where the 3D model seats the optic, on every rail, mount, ring height and barrel that carries it', walked > 1000 && !offBy.length, { walked, offBy: offBy.slice(0, 8) });
    ok('an optic the model places on the bore line (break-action) gets the typical figure, and the card says so', typical > 20 && !offBy.some(x => /bore line/.test(x)), { typical });
    ok("the model's optics sit with their glass centred 39 mm above the rail, 17 mm for the rimfire scopes, or on the line of their rings", JSON.stringify(Object.keys(mids).sort()) === '["0","17","39"]', mids);
    ok('every optic a long-gun build offers on its default parts is drawn in the 3D model, the top-50 list included', !undrawn.length, undrawn);
    ok('the optic the menu offers is the one the model draws on that platform, whichever platform was opened first', !notSame.length && !noIndex.length, { notSame: notSame.slice(0, 8), noIndex });
    // the same added low-power scope is drawn in rings on a bolt rifle and in a one-piece mount on an AR-15 (the AR-15 loads first here)
    const shapeOf = async (pid, oid) => { const def = await g.loadPlat(pid), picks = {}; def.slots.forEach(s => { picks[s.id] = s.defaultId == null ? null : s.defaultId; }); picks.optic = oid; let b = { platform: pid, firearmId: null, picks, finishes: {}, offsets: {} }; try { const rc = def.reconcile(b); if (rc && rc.build) b = rc.build; } catch (e) {} const asm = def.assemble(b), part = asm.parts.find(p => p.slot === 'optic' && p.product && p.product.id === oid); return part ? part.key + '@' + Math.round(part.at[1]) + ' ' + (Math.round(o.sightH(def, b, asm).h * 100) / 100) : null; };
    ok('an added low-power scope stands in rings on a bolt rifle and in a one-piece mount on an AR-15', JSON.stringify([await shapeOf('ar15', 'gx-vortex-razor-110'), await shapeOf('bolt', 'gx-vortex-razor-110')]) === '["optic@30 2.72","scope@54 2.13"]', [await shapeOf('ar15', 'gx-vortex-razor-110'), await shapeOf('bolt', 'gx-vortex-razor-110')]);
    // with nothing picked, a scoped-rifle platform starts from the published tables' 1.5 in; other long guns say the figure is a typical one
    const bare = async (pid, sights) => { const def = await g.loadPlat(pid), picks = {}; def.slots.forEach(s => { picks[s.id] = s.defaultId == null ? null : s.defaultId; }); picks.optic = null; picks.sights = sights; const sh = o.sightH(def, { platform: pid, firearmId: null, picks, finishes: {}, offsets: {} }, null); return [Math.round(sh.h * 100) / 100, !!sh.table, (sh.src || []).join('+')]; };
    ok('with no optic or sights picked, bolt, lever and rimfire builds start from the 1.5 in of published tables, and an AR from a typical optic height',
      JSON.stringify([await bare('bolt', null), await bare('lever', null), await bare('rimfire', null), await bare('ar15', null)]) === JSON.stringify([[1.5, true, 'hawksTraj+wbyChart'], [1.5, true, 'hawksTraj+wbyChart'], [1.5, true, 'hawksTraj+wbyChart'], [2.72, false, 'model3d']]),
      [await bare('bolt', null), await bare('lever', null), await bare('rimfire', null), await bare('ar15', null)]);
    ok('both tables that use 1.5 in are in the sources, with links', https((o.ownSrc.hawksTraj || {}).u) && https((o.ownSrc.wbyChart || {}).u) && /1\.5 in above the bore/.test(o.ownSrc.wbyChart.t), [o.ownSrc.hawksTraj, o.ownSrc.wbyChart]);
    return T;
  }));

  if (!run('reload') && !run('card') && !run('card2') && !run('keep') && !run('date')) return finish();

  // ---------------------------------------------------------------- save-and-reload checks
  const openSummary = async () => {
    const sec = await page.$('section[aria-label="Ammo and performance"]');
    if (sec && await sec.isVisible()) return;
    for (const b of await page.$$('button')) { const tx = (await b.innerText()).trim(); if ((/estimate|est\.|total/i.test(tx) && /parts?/i.test(tx) || tx === 'Build') && await b.isVisible()) { await b.click(); break; } }
    await page.waitForTimeout(700);
    for (const t of await page.$$('[role=tab]')) { const tx = (await t.innerText()).trim(); if (tx === 'Build' && await t.isVisible()) { await t.click(); break; } }
    await page.waitForTimeout(500);
  };
  const openFa = async id => { await page.evaluate(async i => { await window.__gs.ue.getState().openFirearm(i); }, id); await page.waitForTimeout(1600); await openSummary(); };
  // Chromium hands localStorage writes to the browser process asynchronously; under heavy CPU load a reload
  // within a few hundred ms can read the old value. Real visits never reload that fast, so let writes settle first.
  const reload = async () => { await page.waitForTimeout(1500); await page.reload(); await page.waitForFunction(() => window.__gs && window.__gs.o2, null, { timeout: 30000 }); await page.waitForTimeout(2500); };
  const secText = n => page.evaluate(n => { const s = document.querySelector('section[aria-label="' + n + '"]'); return s ? s.innerText : null; }, n);
  const T = (name, cond, info) => all.push({ g: 'reload', name, ok: !!cond, got: cond ? undefined : info });
  const lsGet = k => page.evaluate(k => localStorage.getItem(k), k);
  // A second tab on the same file:// origin: a write counts as saved once that tab can read it.
  const aux = await ctx.newPage(); await aux.goto(HOST + '/probe.html');
  const shared = async (k, want) => { for (let i = 0; i < 100; i++) { if (want(await aux.evaluate(k => localStorage.getItem(k), k))) return true; await aux.waitForTimeout(100); } return false; };
  const lsKeys = tag => page.evaluate(() => { const o = []; for (let i = 0; i < localStorage.length; i++) o.push(localStorage.key(i)); return o.sort().join(','); }).then(k => { if (process.env.O2_DEBUG) console.log('LS ' + tag + ': ' + k + ' | ' + page.url().slice(-50)); });
  // helpers for the ammo section and the zero card, shared by the reload and card groups
  const chipSel = 'section[aria-label="Ammo and performance"] [aria-label="Cartridges the maker lists"] button';
  const pickChip = async name => { for (const b of await page.$$(chipSel)) if ((await b.innerText()).trim() === name) { await b.click(); await page.waitForTimeout(600); return true; } return false; };
  const ammo = async () => (await secText('Ammo and performance')) || '';
  const ammoLinks = () => page.evaluate(() => [...document.querySelectorAll('section[aria-label="Ammo and performance"] a[href]')].map(a => a.getAttribute('href')));
  const zeroCard = async () => {
    const b = await page.$('section[aria-label="Ammo and performance"] button.gsx-btn.p'); if (!b) return null;
    await b.click(); await page.waitForTimeout(800);
    return zeroRead();
  };
  const zeroRead = () => page.evaluate(() => {
    const d = document.querySelector('[aria-label="Zero and holdover card"]'); if (!d) return null;
    const chips = [...d.querySelectorAll('.gsx-own-side .gsx-chip')]; // the zero-distance chips, not the sighting-in distances
    return { t: d.innerText, rows: [...d.querySelectorAll('table.gsx-tbl tbody tr')].map(tr => tr.children[0].innerText.trim()), zeros: chips.map(b => b.innerText.trim()).filter(x => / yd$/.test(x)),
      zero: chips.filter(b => / yd$/.test(b.innerText.trim()) && b.getAttribute('aria-pressed') === 'true').map(b => b.innerText.trim()), yLines: [...d.querySelectorAll('svg.gsx-own-chart text[text-anchor=end]')].length - 1 };
  });
  if (run('reload')) try {
    await openFa('glock-19-gen5-mos');
    await page.click('section[aria-label="Controls and handedness"] input[type=checkbox]');
    await page.waitForTimeout(300);
    T('left-handed click is saved at once', (await lsGet('gunsemble:hand')) === '"left"', await lsGet('gunsemble:hand'));
    T('left-handed setting reaches another tab', await shared('gunsemble:hand', v => v === '"left"'), null);
    await page.click('section[aria-label="Holster fit and travel"] button.gsx-btn:not(.ghost)');
    await page.waitForTimeout(300);
    T('holster click is saved at once under this gun', !!(JSON.parse((await lsGet('gunsemble:holster-fit')) || '{}'))['glock-19-gen5-mos'], await lsGet('gunsemble:holster-fit'));
    T('holster setup reaches another tab', await shared('gunsemble:holster-fit', v => !!(JSON.parse(v || '{}'))['glock-19-gen5-mos']), null);
    await lsKeys('before reload');
    await reload(); await lsKeys('after reload');
    if (process.env.O2_DEBUG) console.log('aux after reload sees hand=' + await aux.evaluate(() => localStorage.getItem('gunsemble:hand')) + ' page origin=' + await page.evaluate(() => location.origin + ' ' + (window.crossOriginIsolated ? 'coi' : '') + ' ' + document.referrer));
    await openFa('glock-19-gen5-mos'); await lsKeys('after open');
    T('left-handed setting survives a reload', await page.isChecked('section[aria-label="Controls and handedness"] input[type=checkbox]'), await page.evaluate(() => localStorage.getItem('gunsemble:hand')));
    T('holster snapshot survives a reload', /Same setup you saved for your holster/.test(await secText('Holster fit and travel') || ''), (await secText('Holster fit and travel') || '').slice(0, 300));
    await page.evaluate(() => window.__gs.ue.getState().setPick('light', 'pl-x300')); await page.waitForTimeout(700);
    T('holster warns after a change', /Changed since you saved your holster setup/.test(await secText('Holster fit and travel') || ''), null);
    for (const b of await page.$$('section[aria-label="Holster fit and travel"] button.gsx-btn.ghost')) if ((await b.innerText()).trim() === 'Forget saved setup') { await b.click(); break; }
    await page.waitForTimeout(300);
    T('Forget clears the holster snapshot', !/Changed since|Same setup/.test(await secText('Holster fit and travel') || '') && !(await page.evaluate(() => (JSON.parse(localStorage.getItem('gunsemble:holster-fit') || '{}'))['glock-19-gen5-mos'])), null);
    await page.click('section[aria-label="Controls and handedness"] input[type=checkbox]');
    T('left-handed can be turned off', (await page.evaluate(() => localStorage.getItem('gunsemble:hand'))) === null, await page.evaluate(() => localStorage.getItem('gunsemble:hand')));
    // cartridge pick on a multi-caliber listing
    await openFa('aero-precision-solus');
    for (const b of await page.$$('section[aria-label="Ammo and performance"] [aria-label="Cartridges the maker lists"] .gsx-chip')) if ((await b.innerText()).trim() === '6.5 Creedmoor') { await b.click(); break; }
    await page.waitForTimeout(400);
    T('cartridge pick is saved at once', (JSON.parse((await lsGet('gunsemble:cartridge-picks')) || '{}'))['aero-precision-solus'] === '65cm', await lsGet('gunsemble:cartridge-picks'));
    T('cartridge pick reaches another tab', await shared('gunsemble:cartridge-picks', v => (JSON.parse(v || '{}'))['aero-precision-solus'] === '65cm'), null);
    await reload(); await openFa('aero-precision-solus');
    const pressed = await page.evaluate(() => [...document.querySelectorAll('section[aria-label="Ammo and performance"] [aria-label="Cartridges the maker lists"] .gsx-chip[aria-pressed=true]')].map(b => b.innerText.trim()));
    T('cartridge pick survives a reload', pressed.length === 1 && pressed[0] === '6.5 Creedmoor', pressed);
    T('picked cartridge drives the ammo section', /6\.5 Creedmoor/.test((await secText('Ammo and performance') || '').split('\n').slice(0, 6).join(' ')), (await secText('Ammo and performance') || '').slice(0, 200));
    // planner opens from the muzzle section and closes with Escape
    await page.evaluate(() => window.__gs.ue.getState().openPlatform('pcc')); await page.waitForTimeout(1600); await openSummary();
    await page.click('section[aria-label="Muzzle threads and suppressors"] button.gsx-btn');
    await page.waitForTimeout(1500);
    T('planner opens', await page.isVisible('[aria-label="One suppressor for several guns"]'), null);
    await page.keyboard.press('Escape'); await page.waitForTimeout(300);
    T('planner closes with Escape', !(await page.$('[aria-label="One suppressor for several guns"]')), null);
    // the answer first, and the owner's own case
    const clickIn = async (secName, label) => { for (const b of await page.$$('section[aria-label="' + secName + '"] button')) if ((await b.innerText()).trim() === label) { await b.click(); await page.waitForTimeout(400); return true; } return false; };
    const myCase = async () => JSON.parse((await lsGet('gunsemble:my-case')) || '{}');
    await openFa('glock-19-gen5-mos');
    T('handgun case list marks the smallest case that has room', /Vault V100: room on all sides\s+Smallest with room/i.test(await secText('Holster fit and travel') || '') && (await secText('Holster fit and travel') || '').match(/with room/gi).length === 1, (await secText('Holster fit and travel') || '').slice(-900));
    await page.evaluate(() => window.__gs.ue.getState().openPlatform('ar15')); await page.waitForTimeout(1600); await openSummary();
    let cf = await secText('Case fit and travel') || '';
    T('long-gun case list marks the shortest case that has room', /Vault V700: room on all sides\s+Shortest with room/i.test(cf), cf.slice(0, 900));
    const dim = k => { const m = cf.match(new RegExp(k + '\\s+([\\d.]+) in')); return m ? parseFloat(m[1]) : null; };
    const L0 = dim('Length'), H0 = dim('Height'), W0 = dim('Thickness');
    T('build size is readable', L0 > 20 && H0 > 4 && W0 > 1, [L0, H0, W0]);
    T('Add my case opens the form', await clickIn('Case fit and travel', 'Add my case') && await page.isVisible('#gsx-mc-l'), null);
    await page.fill('#gsx-mc-l', '0'); await page.fill('#gsx-mc-w', '12'); await page.fill('#gsx-mc-d', '4');
    await clickIn('Case fit and travel', 'Save my case');
    T('a zero size is refused with a message', /Enter the inside length, width and depth/.test(await secText('Case fit and travel') || '') && !(await myCase()).ar15, null);
    await page.fill('#gsx-mc-n', 'test case');
    await page.fill('#gsx-mc-l', String(Math.round((L0 + 1.5) * 100) / 100)); await page.fill('#gsx-mc-w', String(Math.round((H0 + 2) * 100) / 100)); await page.fill('#gsx-mc-d', String(Math.round((W0 + 2) * 100) / 100));
    await clickIn('Case fit and travel', 'Save my case');
    T('my case is saved at once under this build', Math.abs(((await myCase()).ar15 || { in: [0] }).in[0] - (L0 + 1.5)) < 0.02, await lsGet('gunsemble:my-case'));
    T('my case gets its own verdict', /Your case \(test case\): room on all sides/.test(await secText('Case fit and travel') || ''), (await secText('Case fit and travel') || '').slice(0, 1200));
    T('saved case moves above the listed cases', (await secText('Case fit and travel') || '').search(/Your case \(test case\)/) < (await secText('Case fit and travel') || '').search(/Vault V700/), null);
    T('focus follows the saved case', (await page.evaluate(() => (document.activeElement && document.activeElement.innerText || '').trim())) === 'Change my case', await page.evaluate(() => document.activeElement && document.activeElement.outerHTML.slice(0, 120)));
    T('my case reaches another tab', await shared('gunsemble:my-case', v => !!(JSON.parse(v || '{}')).ar15), null);
    await reload(); await page.evaluate(() => window.__gs.ue.getState().openPlatform('ar15')); await page.waitForTimeout(1600); await openSummary();
    T('my case survives a reload', /Your case \(test case\): room on all sides/.test(await secText('Case fit and travel') || ''), (await secText('Case fit and travel') || '').slice(0, 1200));
    await page.evaluate(() => window.__gs.ue.getState().setPick('muzzle', 'mz-can')); await page.waitForTimeout(900);
    cf = await secText('Case fit and travel') || '';
    T('adding a suppressor makes my case too small', /Your case \(test case\): too small/.test(cf) && /too long/.test(cf.split('Your case')[1] || ''), cf.slice(0, 1400));
    T('Forget my case clears it', await clickIn('Case fit and travel', 'Forget my case') && !(await myCase()).ar15 && /Add my case/.test(await secText('Case fit and travel') || ''), await lsGet('gunsemble:my-case'));
    T('focus lands on Add my case after Forget', (await page.evaluate(() => (document.activeElement && document.activeElement.innerText || '').trim())) === 'Add my case', await page.evaluate(() => document.activeElement && document.activeElement.outerHTML.slice(0, 120)));
    await clickIn('Case fit and travel', 'Add my case');
    await page.selectOption('#gsx-mc-u', 'cm'); await page.fill('#gsx-mc-l', '100'); await page.fill('#gsx-mc-w', '30'); await page.fill('#gsx-mc-d', '10');
    await clickIn('Case fit and travel', 'Save my case');
    T('centimeters are stored as inches', JSON.stringify(((await myCase()).ar15 || {}).in) === '[39.37,11.81,3.94]', await lsGet('gunsemble:my-case'));
    await clickIn('Case fit and travel', 'Forget my case');
    // a hand-edited, broken record is ignored instead of breaking the build summary
    await page.evaluate(() => localStorage.setItem('gunsemble:my-case', JSON.stringify({ ar15: { n: 'x', in: 'oops' } })));
    await page.evaluate(() => window.__gs.ue.getState().openPlatform('pistol')); await page.waitForTimeout(1200);
    await page.evaluate(() => window.__gs.ue.getState().openPlatform('ar15')); await page.waitForTimeout(1600); await openSummary();
    T('a broken saved case is ignored', /Add my case/.test(await secText('Case fit and travel') || '') && /Vault V700/.test(await secText('Case fit and travel') || ''), (await secText('Case fit and travel') || '').slice(0, 400));
    await page.evaluate(() => localStorage.removeItem('gunsemble:my-case'));
    // rounds 4 and 8: the chamber prompt for a gun whose maker lists many chamberings; every one of them can be picked
    await openFa('winchester-xpr');
    const xpr = await ammo();
    T('a gun listed in many chamberings asks with the count', /Winchester lists the XPR in 18 chamberings\. Pick the one marked on your barrel/.test(xpr), xpr.slice(0, 300));
    const chips = await page.$$eval(chipSel, bs => bs.map(b => ({ t: b.innerText.trim(), d: b.disabled })));
    T('one chip per chambering and none is greyed out', chips.length === 18 && !chips.some(c => c.d) && !/greyed-out/.test(xpr), chips);
    await pickChip('.308 Winchester');
    const xpr2 = await ammo();
    T('picking a chambering chip sets the ammo check', /Chambered for\s+\.308 Winchester/i.test(xpr2) && /you picked this/.test(xpr2), xpr2.slice(0, 300));
    // a cartridge added in round 8: SAAMI's speed with its own 16 in test barrel, no recoil row, and a zero card
    await pickChip('.400 Legend');
    const leg = await ammo();
    T(".400 Legend shows SAAMI's speed from its 16 in test barrel", /Chambered for\s+\.400 Legend/i.test(leg) && /2,230\s+fps from the 16 in test barrel/i.test(leg), leg.slice(0, 900));
    T('.400 Legend has no published recoil row and says so', /no published recoil figure/i.test(leg), leg.slice(0, 900));
    T('.400 Legend gets a zero card', /Zero and holdover card/i.test(leg), leg.slice(-400));
    // its bullet is below the speed of sound before 500 yd: the card stops at 400 yd, says why, and the chart's labels do not pile up
    const zLeg = await zeroCard() || { t: '', rows: [], zeros: [] };
    T('the .400 Legend card has rows to 400 yd and four zero distances', zLeg.rows.join(' ') === '25 50 75 100 125 150 200 250 300 400' && zLeg.zeros.join('|') === '50 yd|100 yd|150 yd|200 yd' && zLeg.zero.join() === '100 yd', zLeg);
    T('the .400 Legend card says why it stops at 400 yd', /slows below the speed of sound at about 370 yd, so this card stops at 400 yd instead of 1,000/i.test(zLeg.t), zLeg.t.slice(0, 900));
    T('the .400 Legend chart has no more than nine labelled lines', zLeg.yLines >= 3 && zLeg.yLines <= 9, zLeg.yLines);
    await page.keyboard.press('Escape'); await page.waitForTimeout(300);
    // a maker's figure with no test barrel stated, and a recoil row whose gun weight is worked out from the table
    await pickChip('6.8 Western');
    await page.evaluate(() => { const b = [...document.querySelectorAll('section[aria-label="Ammo and performance"] button')].find(x => /How these numbers are worked out/i.test(x.innerText)); if (b && b.getAttribute('aria-expanded') !== 'true') b.click(); });
    await page.waitForTimeout(400);
    const w68 = await ammo();
    T("6.8 Western shows the maker's speed and says the test barrel is not stated", /2,920\s+fps, the maker's figure \(test barrel not stated\)/i.test(w68), w68.slice(0, 900));
    T('6.8 Western recoil is scaled from the published row, and the worked-out gun weight is said', /[\d.]+\s+ft-lb free recoil at [\d.]+ lb/i.test(w68) && /175 gr at 2,835 fps in an 8\.98 lb gun: 23\.6 ft-lb; the table prints no gun weight/i.test(w68), w68.slice(0, 2600));
    const l68 = await ammoLinks();
    T('the sources list names the pages behind the 6.8 Western figures', ['https://winchester.com/Products/Ammunition/Rifle/Ballistic-Silvertip', 'https://backfire.tv/recoil/'].every(u => l68.includes(u)), l68);
    const z68 = await zeroCard() || { t: '', rows: [], zeros: [] };
    T('the 6.8 Western card still runs to 1,000 yd, with no more than nine labelled lines', z68.rows[z68.rows.length - 1] === '1,000' && z68.zeros.join('|') === '100 yd|200 yd' && z68.yLines >= 3 && z68.yLines <= 9 && !/speed of sound/i.test(z68.t), z68);
    await page.keyboard.press('Escape'); await page.waitForTimeout(300);
    // changing the load on the card can change its set of distances: a zero distance the new set lacks falls back to its default
    const lever = await page.evaluate(() => { const g = window.__gs, o = g.o2; const f = g.fa.find(f => f.caliber && o.calKey[String(f.caliber).toLowerCase().trim()] === '3030' && !(o.meta[f.id] && o.meta[f.id].c)); return f ? f.id : null; });
    if (lever) {
      await openFa(lever);
      const z30 = await zeroCard() || { rows: [], zeros: [], zero: [] };
      T('a .30-30 round nose opens on the 400 yd card', z30.rows[z30.rows.length - 1] === '400' && z30.zero.join() === '100 yd', { lever, z30 });
      await page.evaluate(() => { const b = [...document.querySelectorAll('[aria-label="Zero and holdover card"] .gsx-chip')].find(x => x.innerText.trim() === '150 yd'); if (b) b.click(); });
      await page.waitForTimeout(400);
      const z30b = await zeroRead();
      await page.selectOption('#gsx-z-load', '3030-160-ftx'); await page.waitForTimeout(600);
      const z30c = await zeroRead();
      T('switching to the flex-tip load moves to the 1,000 yd card and a zero distance it offers', z30b.zero.join() === '150 yd' && z30c.rows[z30c.rows.length - 1] === '1,000' && z30c.zeros.join('|') === '100 yd|200 yd' && z30c.zero.join() === '100 yd', { b: z30b.zero, c: z30c.zero, rows: z30c.rows });
      await page.keyboard.press('Escape'); await page.waitForTimeout(300);
    } else T('a .30-30 gun is in the catalog for the load-switch check', false, null);
    // SAAMI's speed with the 24 in test barrel: the page the 24 in comes from is cited too
    await openFa('ruger-precision-rifle');
    await pickChip('6mm Creedmoor');
    const cm6 = await ammo();
    T("6mm Creedmoor shows SAAMI's 2,950 fps for the 108 gr match load", /Chambered for\s+6mm Creedmoor/i.test(cm6) && /108 gr ELD Match · 2,950 fps from 24 in/i.test(cm6), cm6.slice(0, 900));
    const l6 = await ammoLinks();
    T('the page behind the 24 in test barrel is cited', l6.some(u => /hornady\.com\/support\/faqs\/why-does-velocity-differ/.test(u)), l6);
    // one cartridge with three printed names
    await openFa('ruger-no-1');
    await pickChip('.275 Rigby (7x57)');
    const rig = await ammo();
    T('.275 Rigby (7x57) is the 7x57mm Mauser, and the names it is sold under are spelled out', /Chambered for\s+7x57mm Mauser/i.test(rig) && /Fire only 7x57mm Mauser \(\.275 Rigby, 7mm Mauser\)/i.test(rig) && /Sold as 7mm Mauser or 7x57/i.test(rig), rig.slice(0, 900));
    // a cartridge with no sourced load: the ammo check still works; speed and the zero card are left out with a reason
    await openFa('winchester-model-1886-saddle-ring-carbine');
    await pickChip('.45-90 Winchester');
    const w4590 = await ammo();
    T('.45-90 Winchester has the ammo check but no speed, and says why', /Chambered for\s+\.45-90 Winchester/i.test(w4590) && /Fire only \.45-90 Winchester/i.test(w4590) && /No sourced load data for \.45-90 Winchester yet/i.test(w4590) && !/Zero and holdover card/i.test(w4590), w4590.slice(0, 900));
    await openFa('henry-long-ranger');
    const lr = await ammo();
    T('no greyed-chip line when every chambering is known', /Henry lists the Long Ranger in 4 chamberings/.test(lr) && !/greyed-out/.test(lr), lr.slice(0, 400));
    // A cartridge Gunsemble does not know (none is listed today, so one is made up here) is greyed out and explained in words.
    await page.evaluate(() => { window.__gs.o2.meta['henry-long-ranger'].o.push('.999 Made-Up Magnum'); });
    await openFa('glock-19-gen5-mos'); await openFa('henry-long-ranger');
    const lr2 = await ammo();
    const chips2 = await page.$$eval(chipSel, bs => bs.map(b => ({ t: b.innerText.trim(), d: b.disabled })));
    T('a cartridge without ammo data is greyed out and explained in words', chips2.length === 5 && chips2.filter(c => c.d).map(c => c.t).join('|') === '.999 Made-Up Magnum' && /A greyed-out cartridge is not in Gunsemble's ammo data yet/.test(lr2), { chips2, t: lr2.slice(0, 500) });
    await page.evaluate(() => { window.__gs.o2.meta['henry-long-ranger'].o.pop(); });
    await page.evaluate(() => localStorage.setItem('gunsemble:cartridge-picks', '{}'));
  } catch (e) { T('reload checks ran', false, String(e).slice(0, 300)); }

  // helpers for the zero card, shared by the card and card2 groups. What the owner sets on the card is kept on
  // the device under K10 (round 10); each group starts from nothing kept.
  const K10 = 'gunsemble:zero-setup';
  const kept10 = async () => { try { return JSON.parse((await lsGet(K10)) || '{}'); } catch (e) { return { bad: true }; } };
  // round 9: recoil for scale in the ammo section; the point-blank zero and sighting in on the zero card
  const card9 = () => page.evaluate(() => {
    const d = document.querySelector('[aria-label="Zero and holdover card"]'); if (!d) return null;
    const sec = n => d.querySelector('section[aria-label="' + n + '"]');
    const chips = s => s ? [...s.querySelectorAll('.gsx-chip')].map(b => b.innerText.trim() + (b.getAttribute('aria-pressed') === 'true' ? '*' : '')).join('|') : null;
    const pb = sec('Point-blank zero'), si = sec('Sighting in'), tog = pb ? pb.querySelector('button.gsx-own-tog') : null;
    return {
      zeros: [...d.querySelectorAll('.gsx-own-side .gsx-chip')].filter(b => / yd$/.test(b.innerText.trim())).map(b => b.innerText.trim() + (b.getAttribute('aria-pressed') === 'true' ? '*' : '')).join('|'),
      rows: [...d.querySelectorAll('table.gsx-tbl tbody tr')].map(tr => tr.children[0].innerText.trim() + (tr.className === 'z' ? '*' : '')).join(' '),
      line: (d.querySelector('.gsx-own-main .gsx-card .gsx-v') || {}).innerText || '',
      pb: pb ? pb.innerText.replace(/\s+/g, ' ') : null, pbChips: chips(pb), tog: tog ? { t: tog.innerText.trim(), on: tog.getAttribute('aria-pressed') === 'true', focus: document.activeElement === tog } : null,
      si: si ? si.innerText.replace(/\s+/g, ' ') : null, siChips: chips(si), siSays: si ? [...si.querySelectorAll('[role=status]')].map(x => x.innerText.trim()).join(' ') : null,
      clickLbl: si ? ((si.querySelector('label[for="gsx-si-click"]') || {}).innerText || '').trim() : null,
    };
  });
  // round 10: the boxes the owner types in, the line about what is kept, and the Forget button
  const card10 = () => page.evaluate(() => {
    const d = document.querySelector('[aria-label="Zero and holdover card"]'); if (!d) return null;
    const val = id => { const e = d.querySelector('#' + id); return e ? e.value : null; };
    const fb = d.querySelector('button.gsx-own-forget');
    const side = [...d.querySelectorAll('.gsx-own-side p')].map(x => x.innerText.replace(/\s+/g, ' ').trim());
    const holds = [...d.querySelectorAll('.gsx-own-side .gsx-chip')].filter(b => /^(MOA|MRAD \(mil\)|Inches)$/i.test(b.innerText.trim())).filter(b => b.getAttribute('aria-pressed') === 'true').map(b => b.innerText.trim()).join('|');
    return {
      v: val('gsx-z-v'), h: val('gsx-z-h'), temp: val('gsx-z-t'), grp: val('gsx-pb-grp'), click: val('gsx-si-click'), siV: val('gsx-si-v'), siH: val('gsx-si-h'), holds,
      kept: side.filter(t => /saved on this device|^Forgotten|not letting Gunsemble|would not let Gunsemble/i.test(t)).join(' | '),
      forget: fb ? { off: fb.getAttribute('aria-disabled') === 'true', focus: document.activeElement === fb } : null,
      speedNote: side.find(t => /^Speed:/i.test(t)) || '',
      links: [...d.querySelectorAll('a[href]')].map(a => a.getAttribute('href')),
    };
  });
  const press9 = async (sec, re, key) => {
    const ok = await page.evaluate(([s, src]) => { const r = new RegExp(src, 'i'); const b = [...document.querySelectorAll('[aria-label="Zero and holdover card"] section[aria-label="' + s + '"] button')].find(x => r.test(x.innerText.trim())); if (!b) return false; b.focus(); return true; }, [sec, re.source]);
    if (ok) { await page.keyboard.press(key || 'Enter'); await page.waitForTimeout(450); }
    return ok;
  };
  const sideChip = async txt => { await page.evaluate(t => { const b = [...document.querySelectorAll('[aria-label="Zero and holdover card"] .gsx-own-side .gsx-chip')].find(x => x.innerText.trim() === t); if (b) b.click(); }, txt); await page.waitForTimeout(450); };
  // type into a box one key at a time, the way a person does ("<" is Backspace); leave: Tab out of it afterwards
  const typeIn = async (sel, text, leave) => {
    await page.click(sel); await page.keyboard.press('Control+A');
    for (const ch of text) { if (ch === '<') await page.keyboard.press('Backspace'); else await page.keyboard.type(ch); await page.waitForTimeout(120); }
    if (leave) { await page.keyboard.press('Tab'); await page.waitForTimeout(250); }
  };
  const boxMsg = sel => page.evaluate(sel => { const e = document.querySelector(sel + '-e'); return (e && e.innerText.trim()) || null; }, sel);
  const setPick = async (slot, id) => { await page.evaluate(([a, b]) => window.__gs.ue.getState().setPick(a, b), [slot, id]); await page.waitForTimeout(900); };
  const closeCard = async () => { await page.keyboard.press('Escape'); await page.waitForTimeout(350); };
  // ---------------------------------------------------------------- zero card and recoil-for-scale checks in the page
  // Their own group ("card"): O2_ONLY=card runs just these, in under a minute, with no page reloads.
  if (run('card')) try {
    const T = (name, cond, info) => all.push({ g: 'card', name, ok: !!cond, got: cond ? undefined : info });
    await page.evaluate(k => localStorage.removeItem(k), K10);
    await openFa('winchester-xpr'); await pickChip('.308 Winchester');
    const x9 = (await ammo()).replace(/\s+/g, ' ');
    T('recoil is set beside the nearest rows of the same published table', /16\.8 ft-lb free recoil at 6\.9 lb loaded For scale, in Chuck Hawks' recoil tables a \.30-30 Winchester in a 7\.5 lb rifle is 10\.6 ft-lb and a \.30-06 Springfield in an 8 lb rifle is 17\.6 ft-lb\./i.test(x9), x9.slice(0, 1500));
    T("the rifle table's 15 and 20 ft-lb marks are given as the table's own words", /The rifle table's own text says about 15 ft-lb is probably the most that most shooters are reasonably comfortable with, and that over 20 ft-lb gives most shooters a serious flinch\./.test(x9), x9.slice(0, 1500));
    T('the recoil table is in the sources list', (await ammoLinks()).includes('https://chuckhawks.com/recoil_table.htm'), await ammoLinks());
    let c9 = await zeroCard() && await card9() || {};
    let c10 = await card10() || {};
    // a bolt rifle with no optic or sights picked starts from the sight height published trajectory tables use
    T('a scoped-rifle build with nothing picked starts from the 1.5 in that published tables use, and says so',
      c10.h === '1.5' && /Sight height: the 1\.5 in that Chuck Hawks' and Weatherby's published trajectory tables use for a scoped rifle\. This build has no optic or sights yet\. Measure from the centre of the barrel to the centre of your optic or rear sight and type yours\./.test(c10.speedNote), c10);
    T('with both tables that use that figure in the sources', c10.links.includes('https://chuckhawks.com/rifle_trajectory_table.htm') && c10.links.includes('https://weatherby.com/wp-content/uploads/2019/09/BALLISTIC-CHART-9-30-20-PRICE-INCREASE.pdf'), c10.links);
    T('a card nobody has set anything on says where settings will be kept, and offers nothing to forget', /^What you set on this card is saved on this device only, and the card opens with it next time\. Where a group landed \(under Sighting in\) is not saved\.$/.test(c10.kept) && c10.forget === null && (await lsGet(K10)) === null, { kept: c10.kept, forget: c10.forget });
    T('the zero card offers three circle sizes and starts on the middle one', c9.pbChips === '4 in circle|6 in circle*|8 in circle', c9.pbChips);
    T('the point-blank zero is a round distance with its reach, its highest point and the 100 yd figure',
      /Zero at 230 yd and this load's path stays inside a 6 in circle around your point of aim out to about 270 yd\. It is never more than 3\.0 in high \(at 130 yd\) and is 3\.0 in low at 270 yd\. Past that, hold over from the table\. On a 100 yd range, this zero puts the group 2\.7 in above the point of aim\./.test(c9.pb || '') && c9.tog && c9.tog.t === 'Use a 230 yd zero' && !c9.tog.on, c9);
    T('the card itself stays on the 100 yd zero until the owner asks', c9.zeros === '100 yd*|200 yd' && /^Zeroed at 100 yd\./.test(c9.line) && !/ 230/.test(c9.rows), c9);
    T('the card asks for the owner\'s group size, says how to measure it, and uses 2 in until then',
      /^Point-blank zero Pick a circle size\. This is the farthest zero that keeps the bullet's path inside that circle while you aim at its centre, with no holdover\./i.test(c9.pb || '') &&
      /Your group size at 100 yd \(in\) Measure the two shots farthest apart, centre to centre\. Shot at 50 yd\? Double it\. Until you type yours, the card uses 2 in\./i.test(c9.pb || '') && c10.grp === '2' &&
      await page.evaluate(() => { const i = document.querySelector('#gsx-pb-grp'); return !!i && i.getAttribute('aria-describedby') === 'gsx-pb-grp-d' && !!document.querySelector('label[for="gsx-pb-grp"]'); }), c9.pb);
    T('the card says the circle is for the path only, and how far from the aim point shots can land at the far end',
      /The circle covers the bullet's path only\. Shots also spread around that path: a group 2 in wide at 100 yd is about 5\.4 in wide at 270 yd, so shots there can land up to about 5\.7 in from where you aim \(3\.0 in of path plus half the group\)\. Pick a circle size that keeps that inside what you need to hit\. Use a 230 yd zero\s*$/i.test(c9.pb || ''), c9.pb);
    const src9 = await page.$$eval('[aria-label="Zero and holdover card"] a[href]', as => as.map(a => a.getAttribute('href')));
    T('the trajectory table and the article on group size are in the card\'s sources', src9.includes('https://chuckhawks.com/rifle_trajectory_table.htm') && src9.includes('https://www.outdoorlife.com/guns/max-point-blank-range-flaw/'), src9);
    T('sighting in starts at the zero distance with nothing to move yet, and no sight-height note is needed there', c9.siChips === '25 yd|50 yd|100 yd*|200 yd' && /At your 100 yd zero distance, the group should land on the point of aim\./.test(c9.si || '') && c9.siSays === '' && !/sight height above/.test(c9.si || ''), c9);
    await press9('Point-blank zero', /^use a 230 yd zero$/);
    c9 = await card9() || {};
    T('pressing Use puts the table, the chart line and the chips on the point-blank zero', c9.zeros === '100 yd|200 yd|230 yd*' && /(^| )230\*( |$)/.test(c9.rows) && /^Zeroed at 230 yd\. On the way up the bullet also crosses the line of sight at \d+ yd\. Highest point: \+3\.0 in/.test(c9.line), c9);
    T('the Use button stays where it was, pressed, with keyboard focus, and says how to go back', c9.tog && c9.tog.on && c9.tog.focus && /The table and chart above are on this zero, and follow it if you change the speed, sight height or circle size\. Press again to go back to 100 yd\./.test(c9.pb || ''), c9);
    T('with a zero past 100 yd, sighting in starts at 100 yd and says where the group should land', c9.siChips === '25 yd|50 yd|100 yd*|200 yd|230 yd' && /For a 230 yd zero, a group shot at 100 yd should land 2\.7 in above the point of aim\./.test(c9.si || ''), c9);
    // while Use is on, the card follows the point-blank zero: a taller sight moves the zero, and the card with it
    const h9 = await page.inputValue('#gsx-z-h');
    await page.fill('#gsx-z-h', '2.72'); await page.waitForTimeout(450);
    c9 = await card9() || {};
    T('with Use on, a new sight height moves the point-blank zero and the card follows it', c9.tog && c9.tog.t === 'Use a 245 yd zero' && c9.tog.on && c9.zeros === '100 yd|200 yd|245 yd*' && /(^| )245\*( |$)/.test(c9.rows) && !/230/.test(c9.zeros + c9.rows) && /^Zeroed at 245 yd\./.test(c9.line), c9);
    c10 = await card10() || {};
    T('a typed sight height is called the owner\'s figure, and the tables that use 1.5 in leave the sources', /Sight height: your figure, measured from the centre of the barrel to the centre of your optic or rear sight\./.test(c10.speedNote) && !c10.links.includes('https://weatherby.com/wp-content/uploads/2019/09/BALLISTIC-CHART-9-30-20-PRICE-INCREASE.pdf'), { n: c10.speedNote, l: c10.links });
    await page.fill('#gsx-z-h', h9); await page.waitForTimeout(450);
    c9 = await card9() || {};
    T('typing the first sight height back returns the card to the 230 yd zero', c9.zeros === '100 yd|200 yd|230 yd*' && c9.tog && c9.tog.on && c9.tog.t === 'Use a 230 yd zero', c9);
    await press9('Point-blank zero', /^use a 230 yd zero$/, 'Space');
    c9 = await card9() || {};
    T('pressing it again goes back to the 100 yd zero and keeps focus', c9.zeros === '100 yd*|200 yd' && !/230/.test(c9.rows) && c9.tog && !c9.tog.on && c9.tog.focus, c9);
    // picking a zero distance by hand takes the card off the point-blank zero
    await press9('Point-blank zero', /^use a 230 yd zero$/);
    await sideChip('200 yd');
    c9 = await card9() || {};
    T('picking a zero distance by hand turns Use off', c9.zeros === '100 yd|200 yd*' && c9.tog && !c9.tog.on && !/230/.test(c9.rows) && /^Zeroed at 200 yd\./.test(c9.line), c9);
    await sideChip('100 yd');
    await press9('Point-blank zero', /^8 in circle$/);
    c9 = await card9() || {};
    const m9 = (c9.pb || '').match(/Zero at (\d+) yd and this load's path stays inside an 8 in circle around your point of aim out to about (\d+) yd\./);
    T('a bigger circle gives a farther zero and reach', c9.pbChips === '4 in circle|6 in circle|8 in circle*' && !!m9 && +m9[1] > 230 && +m9[2] > 270 && /never more than (3\.9|4\.0) in high/.test(c9.pb), c9.pb);
    await press9('Sighting in', /^25 yd$/);
    c9 = await card9() || {};
    T('sighting in at 25 yd says where the group should land for a 100 yd zero', c9.siChips === '25 yd*|50 yd|100 yd|200 yd' && /For a 100 yd zero, a group shot at 25 yd should land 0\.7 in below the point of aim\./.test(c9.si || '') && c9.siSays === '', c9);
    T('away from the zero distance, the card names the sight height the figure rests on', new RegExp('This is for the ' + (+h9).toFixed(2).replace('.', '\\.') + ' in sight height above\\. Measure yours and type it there first, because this figure changes with it\\.').test(c9.si || ''), (c9.si || '').slice(0, 400));
    await page.fill('#gsx-si-v', '3'); await page.fill('#gsx-si-h', '2'); await page.selectOption('#gsx-si-hd', 'right'); await page.waitForTimeout(300);
    c9 = await card9() || {};
    T('a group 3 in low and 2 in right gives the move, and asks for the click value', c9.siSays === "Move the group 2.3 in up and 2.0 in left. Pick your optic's click value to turn that into clicks." && c9.clickLbl.toLowerCase() === 'one click on your optic', c9.siSays);
    await page.selectOption('#gsx-si-click', 'moa4'); await page.waitForTimeout(300);
    c9 = await card9() || {};
    T('a 1/4 MOA click value turns the move into clicks at that distance', c9.siSays === 'Move the group 2.3 in up and 2.0 in left. That is about 35 clicks up and 31 clicks left: one 1/4 MOA click moves the impact 0.07 in at 25 yd.', c9.siSays);
    await page.selectOption('#gsx-si-click', 'mil1'); await page.waitForTimeout(300);
    c9 = await card9() || {};
    T('a 0.1 mil click value gives its own count', c9.siSays === 'Move the group 2.3 in up and 2.0 in left. That is about 26 clicks up and 22 clicks left: one 0.1 mil click moves the impact 0.09 in at 25 yd.', c9.siSays);
    await page.fill('#gsx-si-v', '0.7'); await page.fill('#gsx-si-h', '0'); await page.waitForTimeout(300);
    c9 = await card9() || {};
    T('a group that is where it should be needs no move', c9.siSays === 'Your group is where it should be for this zero.', c9.siSays);
    T('the note points to the turret markings and the manual, never a direction to turn', /The click value is printed on the turret or in the optic's manual\. Turn each turret the way its marking says moves the impact, then shoot another group to check\./.test(c9.si || ''), (c9.si || '').slice(-300));
    await page.keyboard.press('Escape'); await page.waitForTimeout(300);
    T('closing the card puts focus back on its button', /^zero and holdover card$/i.test(await page.evaluate(() => (document.activeElement && document.activeElement.innerText || '').trim())), null);

    // ---- round 10: what the owner sets is kept on the device, filed under the gun and the setup it was set for
    let k10 = await kept10(), kx = k10['winchester-xpr'] || {};
    T('only what differs from the card\'s own figures is kept, with the day, and never where a group landed',
      Object.keys(k10).join() === 'winchester-xpr' && /^\d{4}-\d\d-\d\d$/.test(kx.at || '') && JSON.stringify(Object.keys(kx).sort()) === '["at","click","s"]' &&
      JSON.stringify(kx.click) === '{"none":"mil1"}' && JSON.stringify(kx.s) === '{"308win|22":{"pb":8,"sid":25}}', k10);
    await page.evaluate(k => localStorage.removeItem(k), K10);
    await zeroCard();
    // the number boxes take typing one key at a time
    await typeIn('#gsx-z-v', '27');
    c9 = await card9() || {};
    T('a half-typed speed stays in its box and the card keeps its last good figure', (await page.inputValue('#gsx-z-v')) === '27' && /^Zeroed at 100 yd\./.test(c9.line) && /(^| )100\*( |$)/.test(c9.rows) && (await lsGet(K10)) === null, { v: await page.inputValue('#gsx-z-v'), line: c9.line });
    await page.keyboard.press('Tab'); await page.waitForTimeout(250);
    T('leaving the box with a figure the card cannot use puts the figure in use back and says what to type', (await page.inputValue('#gsx-z-v')) === '2770' && (await boxMsg('#gsx-z-v')) === '“27” was not used. Type 300 to 4,500 fps.' &&
      await page.evaluate(() => { const i = document.querySelector('#gsx-z-v'), e = document.querySelector('#gsx-z-v-e'); return i.getAttribute('aria-describedby') === 'gsx-z-v-e' && e.getAttribute('role') === 'status'; }), { v: await page.inputValue('#gsx-z-v'), m: await boxMsg('#gsx-z-v') });
    await typeIn('#gsx-z-v', '2750', true);
    T('a whole speed typed key by key is taken, and the message goes', (await page.inputValue('#gsx-z-v')) === '2750' && (await boxMsg('#gsx-z-v')) === null && /Speed: your figure\./.test((await card10()).speedNote), await page.inputValue('#gsx-z-v'));
    await typeIn('#gsx-z-v', '<', true);
    T('clearing the speed with Backspace goes back to the estimate', (await page.inputValue('#gsx-z-v')) === '2770' && /Speed: estimate for this barrel from published data/.test((await card10()).speedNote) && (await lsGet(K10)) === null, await page.inputValue('#gsx-z-v'));
    await typeIn('#gsx-z-h', '0.9', true);
    T('a sight height under 1 in can be typed key by key', (await page.inputValue('#gsx-z-h')) === '0.9' && (await kept10())['winchester-xpr'].h['none@1.50'] === 0.9, await page.inputValue('#gsx-z-h'));
    await typeIn('#gsx-z-h', '<', true);
    T('clearing the sight height goes back to the card\'s own figure', (await page.inputValue('#gsx-z-h')) === '1.5' && (await lsGet(K10)) === null, await page.inputValue('#gsx-z-h'));
    await typeIn('#gsx-z-t', '-5', true);
    T('an air temperature below zero can be typed', (await page.inputValue('#gsx-z-t')) === '-5' && (await kept10())['winchester-xpr'].temp === -5, await page.inputValue('#gsx-z-t'));
    await typeIn('#gsx-z-t', '<', true);
    T('clearing the temperature goes back to the standard 59', (await page.inputValue('#gsx-z-t')) === '59' && (await lsGet(K10)) === null, await page.inputValue('#gsx-z-t'));
    await typeIn('#gsx-pb-grp', '0.75', true);
    T('a group size under 1 in can be typed key by key', (await page.inputValue('#gsx-pb-grp')) === '0.75' && (await kept10())['winchester-xpr'].s['308win|22'].grp === 0.75, await page.inputValue('#gsx-pb-grp'));
    await typeIn('#gsx-pb-grp', '25', true);
    T('a group size the card cannot use is named, the figure from before the typing comes back, and the help text stays tied to the box', (await page.inputValue('#gsx-pb-grp')) === '0.75' && (await boxMsg('#gsx-pb-grp')) === '\u201c25\u201d was not used. Type 0.1 to 20 in.' &&
      (await page.getAttribute('#gsx-pb-grp', 'aria-describedby')) === 'gsx-pb-grp-d gsx-pb-grp-e' && (await kept10())['winchester-xpr'].s['308win|22'].grp === 0.75, { v: await page.inputValue('#gsx-pb-grp'), m: await boxMsg('#gsx-pb-grp'), k: await kept10() });
    await typeIn('#gsx-pb-grp', '<', true);
    T('clearing the group size goes back to 2 in', (await page.inputValue('#gsx-pb-grp')) === '2' && (await lsGet(K10)) === null, await page.inputValue('#gsx-pb-grp'));
    // the owner's own figures: speed, sight height, group size, the point-blank zero, hold unit, sighting-in distance and click value
    await page.fill('#gsx-z-v', '2750'); await page.fill('#gsx-z-h', '1.9'); await page.fill('#gsx-pb-grp', '4'); await page.waitForTimeout(450);
    c9 = await card9() || {};
    const u10 = ((c9.tog || {}).t || '').match(/^Use a (\d+) yd zero$/), z10 = u10 ? u10[1] : '?';
    const g10 = (c9.pb || '').match(/a group 4 in wide at 100 yd is about ([\d.]+) in wide at (\d+) yd, so shots there can land up to about ([\d.]+) in from where you aim \(3\.0 in of path plus half the group\)/);
    T('the owner\'s group size sets how far from the aim point shots can land at the far end of the reach',
      !!g10 && Math.abs(+g10[1] - 4 * +g10[2] / 100) < 0.06 && Math.abs(+g10[3] - (3 + 2 * +g10[2] / 100)) < 0.06, c9.pb);
    await press9('Point-blank zero', new RegExp('^use a ' + z10 + ' yd zero$'));
    await sideChip('MRAD (mil)');
    await press9('Sighting in', /^25 yd$/);
    await page.selectOption('#gsx-si-click', 'moa4'); await page.fill('#gsx-si-v', '3'); await page.waitForTimeout(450);
    k10 = await kept10(); kx = k10['winchester-xpr'] || {};
    T('each figure is filed under what it was set for: the load and barrel, the sight, or the cartridge and barrel',
      JSON.stringify(kx.v) === '{"22|308-150-fmj":2750}' && JSON.stringify(kx.h) === '{"none@1.50":1.9}' && JSON.stringify(kx.unit) === '{"none":"mil"}' && JSON.stringify(kx.click) === '{"none":"moa4"}' &&
      JSON.stringify(kx.s) === '{"308win|22":{"usePb":true,"grp":4,"sid":25}}' && !('load' in kx) && !('alt' in kx) && !('temp' in kx) && !('wind' in kx), kx);
    // the saved picture names the group size when the card is on the point-blank zero
    const pic10 = await page.evaluate(async () => {
      const seen = [], P = CanvasRenderingContext2D.prototype, orig = P.fillText;
      P.fillText = function (t) { seen.push(String(t)); return orig.apply(this, arguments); };
      try { const b = [...document.querySelectorAll('[aria-label="Zero and holdover card"] button')].find(x => x.innerText.trim().toLowerCase() === 'save card as a picture'); if (b) b.click(); await new Promise(r => setTimeout(r, 500)); } finally { P.fillText = orig; }
      const c = document.querySelector('[aria-label="Zero and holdover card"] canvas'), g = c.getContext('2d'); g.font = '400 22px sans-serif';
      return { seen, w: c.width, wide: seen.filter(t => /^(Point-blank zero|With |Sighting in at )/.test(t)).map(t => Math.round(g.measureText(t).width)) };
    });
    T('the saved picture says how far from the aim point shots can land with groups that size',
      pic10.seen.some(t => new RegExp('^With 4 in groups at 100 yd, shots can land up to about ' + (g10 ? g10[3].replace('.', '\\.') : '?') + ' in from the aim point at ' + (g10 ? g10[2] : '?') + ' yd\\.$').test(t)) &&
      pic10.seen.some(t => /^Point-blank zero \(6 in circle\): path within 3 in of the point of aim /.test(t)) && pic10.seen.some(t => /sight height 1\.90 in/.test(t)), pic10.seen.slice(-8));
    T('and its added lines fit the picture', pic10.wide.length === 3 && pic10.wide.every(x => x <= pic10.w - 120), pic10);
    // close and open again: the card comes back the way the owner left it, except where a group landed
    await closeCard(); await zeroCard();
    c9 = await card9() || {}; c10 = await card10() || {};
    T('opened again, the card has the owner\'s speed, sight height, group size, hold unit, zero and sighting-in setup',
      c10.v === '2750' && c10.h === '1.9' && c10.grp === '4' && c10.holds === 'MRAD (mil)' && c10.click === 'moa4' && c9.tog && c9.tog.on && c9.tog.t === 'Use a ' + z10 + ' yd zero' && new RegExp('\\|' + z10 + ' yd\\*').test(c9.zeros) && /(^|\|)25 yd\*/.test(c9.siChips), { c10, tog: c9.tog, zeros: c9.zeros, si: c9.siChips });
    T('where the last group landed is not brought back', c10.siV === '' && c10.siH === '', { v: c10.siV, h: c10.siH });
    T('the card says what is kept is on this device only, with the day, and offers to forget it', /^What you set for this gun is saved on this device only \(last changed [^)]+\), and the card opens with it next time\. Where a group landed \(under Sighting in\) is not saved\.$/.test(c10.kept) && c10.forget && !c10.forget.off, { kept: c10.kept, forget: c10.forget });
    // a sight height belongs to the sight it was measured for: another optic starts from its own figure
    await closeCard(); await setPick('optic', 'ba-op-vxf'); await zeroCard();
    c10 = await card10() || {};
    T('with a scope picked, the sight height is where the 3D model seats that scope in its rings, not the figure typed for the bare rifle',
      c10.h === '2.2' && /Sight height: rail top 1\.18 in above the bore plus 1\.02 in to the centre of this scope in its rings \(3D model\)\. Chuck Hawks' and Weatherby's published trajectory tables use 1\.5 in, so this card will not match them exactly\. Measure from the centre of the barrel/.test(c10.speedNote) && c10.v === '2750' && c10.grp === '4', c10);
    // a typed sight height belongs to the scope in the rings it was measured with
    const ringsWas = await page.evaluate(() => window.__gs.ue.getState().build.picks.rings || null);
    await typeIn('#gsx-z-h', '2.25', true);
    T("a sight height typed for this scope is filed under the scope and the card's own figure for these rings", JSON.stringify(((await kept10())['winchester-xpr'] || {}).h) === '{"none@1.50":1.9,"o:ba-op-vxf@2.20":2.25}' && /Sight height: your figure/.test(((await card10()) || {}).speedNote || ''), await kept10());
    await closeCard(); await setPick('rings', 'ba-rg-xhigh'); await zeroCard();
    c10 = await card10() || {};
    T('taller rings on the build raise the card\'s starting sight height, and the figure typed for the other rings is not used', c10.h === '2.59' && /Sight height: rail top 1\.18 in above the bore plus 1\.41 in to the centre of this scope in its rings \(3D model\)/.test(c10.speedNote), { h: c10.h, n: c10.speedNote });
    await closeCard(); await setPick('rings', ringsWas); await zeroCard();
    c10 = await card10() || {};
    T('back in the first rings, the figure typed for them is back', c10.h === '2.25' && /Sight height: your figure/.test(c10.speedNote), { h: c10.h, n: c10.speedNote, ringsWas });
    await closeCard(); await setPick('optic', null); await zeroCard();
    c10 = await card10() || {};
    T('taking the scope off again brings back the figure typed for the bare rifle', c10.h === '1.9' && /Sight height: your figure/.test(c10.speedNote), { h: c10.h, n: c10.speedNote });
    // another gun has nothing kept
    await closeCard(); await openFa('glock-19-gen5-mos'); await zeroCard();
    const cg = await card10() || {};
    T('another gun opens on its own figures, with nothing to forget', cg.forget === null && /^What you set on this card is saved on this device only/.test(cg.kept) && cg.holds === 'MOA' && Object.keys(await kept10()).join() === 'winchester-xpr', cg);
    await closeCard(); await openFa('winchester-xpr'); await zeroCard();
    // Forget
    await page.evaluate(() => { const b = document.querySelector('[aria-label="Zero and holdover card"] button.gsx-own-forget'); if (b) b.focus(); });
    await page.keyboard.press('Enter'); await page.waitForTimeout(450);
    c9 = await card9() || {}; c10 = await card10() || {};
    T('Forget removes what is kept for this gun and puts the card back on its own figures', (await lsGet(K10)) === null && c10.v === '2770' && c10.h === '1.5' && c10.grp === '2' && c10.holds === 'MOA' && c10.click === '' && c9.zeros === '100 yd*|200 yd' && c9.tog && !c9.tog.on && /(^|\|)100 yd\*/.test(c9.siChips), { c10, zeros: c9.zeros, si: c9.siChips, ls: await lsGet(K10) });
    T('the Forget button keeps keyboard focus, is marked as having nothing left to do, and the card says it is done', c10.forget && c10.forget.off && c10.forget.focus && c10.kept === 'Forgotten. The card is back on its own figures.', { kept: c10.kept, forget: c10.forget });
    await page.keyboard.press('Enter'); await page.waitForTimeout(300);
    T('pressing it again changes nothing', (await lsGet(K10)) === null && ((await card10()) || {}).kept === 'Forgotten. The card is back on its own figures.', await lsGet(K10));
    await closeCard();
    // a record someone edited by hand: junk is dropped, good parts are used
    await page.evaluate(k => localStorage.setItem(k, JSON.stringify({ 'winchester-xpr': { at: 'not a date', v: { '22|308-150-fmj': 99999, '22|308-165-sp': 'fast' }, h: { 'none@1.50': 2.1, 'o:x': -4 }, unit: { none: 'furlongs' }, click: { none: 'nope' }, s: { '308win|22': { z: 200, pb: 99, grp: 0, sid: 'near', usePb: 'yes' } }, temp: 900, wind: 12, alt: 123, extra: { a: 1 } }, 'ruger-no-1': 'text' })), K10);
    await zeroCard();
    c9 = await card9() || {}; c10 = await card10() || {};
    T('a kept record with junk in it opens the card on the good parts only', c10.v === '2770' && c10.h === '2.1' && c10.holds === 'MOA' && c10.click === '' && c10.grp === '2' && c10.temp === '59' && c9.zeros === '100 yd|200 yd*' && c9.pbChips === '4 in circle|6 in circle*|8 in circle' && c9.tog && !c9.tog.on, { c10, zeros: c9.zeros, pb: c9.pbChips });
    await closeCard();
    await page.evaluate(k => localStorage.removeItem(k), K10);

    // a handgun: the handgun table for scale, no comfort marks, no point-blank card, short sighting-in distances, iron-sight wording
    await openFa('glock-19-gen5-mos');
    const g9 = (await ammo()).replace(/\s+/g, ' ');
    T('a handgun is set beside rows of the handgun table, without the rifle comfort marks', /For scale, in Chuck Hawks' recoil tables a \.380 Auto in a 1\.5 lb handgun is 2\.5 ft-lb and a \.45 Auto \(ACP\) in a 2\.5 lb handgun is 7\.5 ft-lb\./.test(g9) && !/own text says/.test(g9) && (await ammoLinks()).includes('https://chuckhawks.com/handgun_recoil_table.htm'), g9.slice(0, 1500));
    c9 = await zeroCard() && await card9() || {};
    T('a handgun card has no point-blank card, and sighting in offers 10, 15 and 25 yd', c9.pb === null && c9.siChips === '10 yd|15 yd*|25 yd' && c9.zeros === '10 yd|15 yd*|25 yd', c9);
    const srcG = await page.$$eval('[aria-label="Zero and holdover card"] a[href]', as => as.map(a => a.getAttribute('href')));
    T('and its sources leave out the point-blank ones', srcG.length > 0 && !srcG.includes('https://chuckhawks.com/rifle_trajectory_table.htm') && !srcG.includes('https://www.outdoorlife.com/guns/max-point-blank-range-flaw/'), srcG);
    T('iron sights get their own wording', (c9.clickLbl || '').toLowerCase() === 'one click on your sights' && /Move the sights the way the sight maker's instructions say moves the impact, then shoot another group to check\. How far one click moves the impact depends on the sight and on how far apart the sights are, so use the sight maker's figure\./.test(c9.si || ''), c9.si);
    await page.keyboard.press('Escape'); await page.waitForTimeout(300);
    // a catalog optic from the top-50 list is drawn on the AR-15, and the card reads the rail under it
    await page.evaluate(async () => { await window.__gs.ue.getState().openPlatform('ar15'); }); await page.waitForTimeout(1600);
    await setPick('optic', 'gx-sig-romeo5');
    const ar10 = await page.evaluate(() => { const s = window.__gs.ue.getState(), ps = s.assembly.parts.filter(p => p.slot === 'optic'), sh = window.__gs.o2.sightH(s.def, s.build); return { pick: s.build.picks.optic, parts: ps.map(p => (p.product || {}).id + '@' + (p.at || [])[1]), h: Math.round(sh.h * 100) / 100, how: sh.how }; });
    T('an optic added from the top-50 list is drawn on the AR-15', ar10.pick === 'gx-sig-romeo5' && ar10.parts.join() === 'gx-sig-romeo5@30', ar10);
    T('and the card\'s sight height is the rail under it plus the height of its mount', ar10.h === 2.6 && ar10.how === "rail top 1.18 in above the bore plus 1.42 in to an absolute co-witness optic's centre (3D model).", ar10);
    // a load with no published ballistic coefficient: no zero card button, and the reason in words
    await openFa('ruger-no-1'); await pickChip('.348 Winchester');
    const w348 = (await ammo()).replace(/\s+/g, ' ');
    const b348 = await page.$$eval('section[aria-label="Ammo and performance"] button', bs => bs.map(b => b.innerText.trim().toLowerCase()));
    T('a load with no published ballistic coefficient gets no zero card, and the app says why', /No zero card for \.348 Winchester: no published ballistic coefficient \(the figure for how well a bullet holds its speed\) was found for this load, so the bullet's path can't be worked out\./.test(w348) && !b348.includes('zero and holdover card') && /fps/.test(w348), { t: w348.slice(-900), b348 });
    await page.evaluate(() => localStorage.setItem('gunsemble:cartridge-picks', '{}'));
    await page.evaluate(k => localStorage.removeItem(k), K10);
  } catch (e) { all.push({ g: 'card', name: 'card checks ran', ok: false, got: String(e).slice(0, 300) }); }

  // ---------------------------------------------------------------- more zero card checks (round 10, after an independent review)
  // Their own group ("card2"), about a minute: typing that ends badly, the app's shortcuts under the card, a build
  // that changes under an open card, a load pick that stays with its gun, and a browser that keeps nothing.
  if (run('card2')) try {
    const T = (name, cond, info) => all.push({ g: 'card2', name, ok: !!cond, got: cond ? undefined : info });
    await page.evaluate(k => localStorage.removeItem(k), K10);
    await page.evaluate(() => window.__gs.gsxStore().setState({ ammoLoad: null }));
    await openFa('winchester-xpr'); await pickChip('.308 Winchester');
    // closing the card with a figure it cannot use still in a box ("2" is usable on the way to "25", which is not)
    await zeroCard();
    await typeIn('#gsx-z-h', '1.9', true);
    await typeIn('#gsx-z-h', '25');
    await closeCard();
    T('closing the card with a figure it cannot use in a box keeps the figure from before the typing', JSON.stringify(((await kept10())['winchester-xpr'] || {}).h) === '{"none@1.50":1.9}', await kept10());
    await zeroCard();
    T('and the card opens on that figure', ((await card10()) || {}).h === '1.9', await card10());
    // text the browser cannot read as a number
    await typeIn('#gsx-z-v', '2750', true);
    await typeIn('#gsx-z-v', '1e');
    const midBad = JSON.stringify(((await kept10())['winchester-xpr'] || {}).v);
    await page.keyboard.press('Tab'); await page.waitForTimeout(250);
    T('text the browser cannot read as a number changes nothing; on leaving the box the earlier figure is shown again, with a message',
      midBad === '{"22|308-150-fmj":2750}' && (await page.inputValue('#gsx-z-v')) === '2750' && (await boxMsg('#gsx-z-v')) === 'What you typed was not a number, so it was not used. Type 300 to 4,500 fps.' && JSON.stringify(((await kept10())['winchester-xpr'] || {}).v) === midBad,
      { midBad, v: await page.inputValue('#gsx-z-v'), m: await boxMsg('#gsx-z-v'), k: await kept10() });
    // live regions: a box's message lands in a region that is already on the page; the sentence that changes with
    // every key typed into the group box is not inside one
    T("a box's message has a live region waiting for it, and the group-size sentence sits outside the point-blank card's live region", await page.evaluate(() => {
      const pb = document.querySelector('[aria-label="Zero and holdover card"] section[aria-label="Point-blank zero"]'), live = [...pb.querySelectorAll('[role=status]')].map(x => x.innerText).join(' ');
      const e = document.querySelector('#gsx-z-h-e');
      return /zero at/i.test(live) && !/shots also spread/i.test(live) && /shots also spread/i.test(pb.innerText) && !!e && e.getAttribute('role') === 'status' && e.innerText.trim() === '' && document.querySelector('#gsx-z-h').getAttribute('aria-describedby') === null;
    }), null);
    T('the temperature box leaves the keyboard to the browser, so a phone offers a minus key; the others ask for a number pad', JSON.stringify(await page.evaluate(() => ['gsx-z-t', 'gsx-z-v', 'gsx-z-h', 'gsx-pb-grp'].map(id => document.getElementById(id).getAttribute('inputmode')))) === '[null,"numeric","decimal","decimal"]', null);
    // Forget pressed while a half-typed figure sits in a box that keeps focus (a press does not move focus in Safari)
    await typeIn('#gsx-z-v', '27');
    await page.evaluate(() => { document.querySelector('[aria-label="Zero and holdover card"] button.gsx-own-forget').click(); });
    await page.waitForTimeout(350);
    const midForget = { v: await page.inputValue('#gsx-z-v'), ls: await lsGet(K10) };
    await page.keyboard.press('Tab'); await page.waitForTimeout(300);
    T('Forget pressed while a half-typed figure sits in a box forgets everything, and leaving the box brings nothing back', midForget.ls === null && midForget.v === '2770' && (await lsGet(K10)) === null && (await page.inputValue('#gsx-z-v')) === '2770' && (await boxMsg('#gsx-z-v')) === null && (await page.inputValue('#gsx-z-h')) === '1.5',
      { midForget, ls: await lsGet(K10), v: await page.inputValue('#gsx-z-v'), m: await boxMsg('#gsx-z-v') });
    await closeCard();
    // the app's search shortcuts: they work on the page, and stay off while the card is open
    const inSearch = () => page.evaluate(() => { const a = document.activeElement; return !!a && a.tagName === 'INPUT' && !a.closest('[aria-label="Zero and holdover card"]'); });
    await page.evaluate(() => { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); });
    await page.keyboard.press('/'); await page.waitForTimeout(400);
    const slashOnPage = await inSearch();
    await page.keyboard.press('Escape'); await page.waitForTimeout(250);
    await page.evaluate(() => { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); });
    await zeroCard();
    await page.evaluate(() => { const b = [...document.querySelectorAll('[aria-label="Zero and holdover card"] .gsx-own-side .gsx-chip')][0]; if (b) b.focus(); });
    await page.keyboard.press('/'); await page.waitForTimeout(300);
    const slashOnCard = await inSearch();
    await page.keyboard.press('Control+K'); await page.waitForTimeout(300);
    const ctrlKOnCard = await inSearch();
    T("the app's search shortcuts work on the page and stay off while the card is open", slashOnPage && !slashOnCard && !ctrlKOnCard && !!(await page.$('[aria-label="Zero and holdover card"]')) && (await page.evaluate(() => window.__gs.ue.getState().build.firearmId)) === 'winchester-xpr', { slashOnPage, slashOnCard, ctrlKOnCard });
    // if the build still changes under an open card (the browser's back button, a link), the card starts again for it
    await page.fill('#gsx-z-v', '2750'); await page.fill('#gsx-z-h', '1.9'); await page.waitForTimeout(300);
    await page.evaluate(async () => { await window.__gs.ue.getState().openFirearm('glock-19-gen5-mos'); }); await page.waitForTimeout(1700);
    const under = (await card10()) || {}, underT = await page.evaluate(() => { const d = document.querySelector('[aria-label="Zero and holdover card"]'); return d ? d.innerText.replace(/\s+/g, ' ').slice(0, 400) : ''; });
    T("if the build changes under an open card, the card starts again on that build's own figures", /glock/i.test(underT) && /9mm luger/i.test(underT) && under.v !== '2750' && under.h !== '1.9' && !/your figure/i.test(under.speedNote) && under.forget === null && /^What you set on this card is saved/.test(under.kept), { under, underT });
    await sideChip('15 mph');
    const kg = await kept10();
    T("and what is set next is filed under that build alone, with none of the other gun's figures", Object.keys(kg['glock-19-gen5-mos'] || {}).sort().join() === 'at,wind' && kg['glock-19-gen5-mos'].wind === 15 && JSON.stringify((kg['winchester-xpr'] || {}).v) === '{"22|308-150-fmj":2750}' && JSON.stringify((kg['winchester-xpr'] || {}).h) === '{"none@1.50":1.9}', kg);
    await closeCard();
    await page.evaluate(k => localStorage.removeItem(k), K10);
    // a load picked for one gun stays with that gun: another gun in the same cartridge keeps its own
    const other308 = await page.evaluate(() => { const g = window.__gs, o = g.o2; const f = g.fa.find(f => f.id !== 'winchester-xpr' && f.caliber && o.calKey[String(f.caliber).toLowerCase().trim()] === '308win' && !(o.meta[f.id] && o.meta[f.id].c)); return f ? f.id : null; });
    await openFa('winchester-xpr');
    await page.selectOption('#gsx-load', '308-165-sp'); await page.waitForTimeout(400);
    await openFa(other308);
    const otherFirst = await page.inputValue('#gsx-load');
    await page.selectOption('#gsx-load', '308-168-match'); await page.waitForTimeout(400);
    await openFa('winchester-xpr');
    const backLoad = await page.inputValue('#gsx-load');
    await zeroCard();
    const cardLoad = await page.inputValue('#gsx-z-load');
    await sideChip('15 mph');
    const kl = await kept10();
    T('a load picked for one gun does not follow to another gun in the same cartridge, in the ammo section or on the card',
      !!other308 && otherFirst === '308-150-fmj' && backLoad === '308-165-sp' && cardLoad === '308-165-sp' && ((kl['winchester-xpr'] || {}).load || {})['308win'] === '308-165-sp' && ((kl[other308] || {}).load || {})['308win'] === '308-168-match',
      { other308, otherFirst, backLoad, cardLoad, kl });
    await closeCard();
    await page.evaluate(k => localStorage.removeItem(k), K10);
    await page.evaluate(() => window.__gs.gsxStore().setState({ ammoLoad: null }));
    // a browser that will not keep anything: the card says so as it opens, before anything is set
    await page.evaluate(() => { window.__gsxSetItem = Storage.prototype.setItem; Storage.prototype.setItem = function () { throw new Error('blocked'); }; });
    let blocked = {};
    try { await zeroCard(); blocked = (await card10()) || {}; await closeCard(); }
    finally { await page.evaluate(() => { Storage.prototype.setItem = window.__gsxSetItem; delete window.__gsxSetItem; }); }
    T('when the browser will not keep anything, the card says so as it opens', blocked.kept === 'This browser is not letting Gunsemble save what you set here, so it will be gone when you close this card.' && blocked.forget === null, blocked);
    await page.evaluate(k => localStorage.removeItem(k), K10);
    await page.evaluate(() => localStorage.setItem('gunsemble:cartridge-picks', '{}'));
  } catch (e) { all.push({ g: 'card2', name: 'card2 checks ran', ok: false, got: String(e).slice(0, 300) }); }

  // ---------------------------------------------------------------- what the zero card keeps on the device, across reloads (round 10)
  // Their own group ("keep"): three page reloads, about a minute.
  if (run('keep')) try {
    const T = (name, cond, info) => all.push({ g: 'keep', name, ok: !!cond, got: cond ? undefined : info });
    const ZK = 'gunsemble:zero-setup';
    await page.evaluate(k => localStorage.removeItem(k), ZK);
    await reload();
    const gun = await page.evaluate(() => { const g = window.__gs, o = g.o2; const f = g.fa.find(f => f.caliber && o.calKey[String(f.caliber).toLowerCase().trim()] === '3030' && !(o.meta[f.id] && o.meta[f.id].c)); return f ? f.id : null; });
    const zrec = async () => { try { return (JSON.parse((await lsGet(ZK)) || '{}'))[gun] || null; } catch (e) { return { bad: true }; } };
    const val = sel => page.$eval(sel, e => e.value);
    const tbl = () => page.evaluate(() => { const b = document.querySelector('[aria-label="Zero and holdover card"] table.gsx-tbl tbody'); return b ? b.innerText.replace(/\s+/g, ' ').trim() : null; });
    const esc = async () => { await page.keyboard.press('Escape'); await page.waitForTimeout(300); };
    await openFa(gun);
    const first = await val('#gsx-load');
    const z0 = await zeroCard() || { rows: [], zero: [], t: '' };
    T('with nothing kept, the card opens on its own figures and says what will be saved', z0.zero.join() === '100 yd' && (await val('#gsx-z-load')) === first && /What you set on this card is saved on this device only, and the card opens with it next time\. Where a group landed \(under Sighting in\) is not saved\./.test(z0.t) && !(await page.$('[aria-label="Zero and holdover card"] button.gsx-own-forget')) && (await lsGet(ZK)) === null, { zero: z0.zero, t: z0.t.slice(0, 500), ls: await lsGet(ZK) });
    const est = await val('#gsx-z-v');
    await page.selectOption('#gsx-z-load', '3030-160-ftx'); await page.waitForTimeout(500);
    const k0 = await zrec();
    T('the load picked on the card is saved at once under this gun and cartridge, with the day', !!k0 && JSON.stringify(k0.load) === '{"3030":"3030-160-ftx"}' && /^\d{4}-\d\d-\d\d$/.test(k0.at) && !k0.s && !k0.v && !k0.h, k0);
    T('the kept load reaches another tab', await shared(ZK, v => { try { return (((JSON.parse(v || '{}'))[gun] || {}).load || {})['3030'] === '3030-160-ftx'; } catch (e) { return false; } }), null);
    // a speed typed key by key, and a zero distance
    await page.click('#gsx-z-v'); await page.keyboard.press('Control+A');
    for (const ch of '2350') { await page.keyboard.press(ch); await page.waitForTimeout(60); }
    await page.evaluate(() => { const b = [...document.querySelectorAll('[aria-label="Zero and holdover card"] .gsx-own-side .gsx-chip')].find(x => x.innerText.trim() === '200 yd'); if (b) b.click(); });
    await page.waitForTimeout(500);
    const k1 = await zrec(), vKey = k1 && k1.v ? Object.keys(k1.v)[0] || '' : '', bblK = vKey.split('|')[0];
    T('a typed speed is filed under this barrel and load, and the zero distance under this cartridge and barrel', !!k1 && /^[\d.]+\|3030-160-ftx$/.test(vKey) && k1.v[vKey] === 2350 && JSON.stringify(k1.s) === JSON.stringify({ ['3030|' + bblK]: { z: 200 } }) && JSON.stringify(k1.load) === '{"3030":"3030-160-ftx"}', k1);
    const before = { tbl: await tbl(), z: await zeroRead() };
    T('the card then says that the settings for this gun are saved, with the day, and offers to forget them', /What you set for this gun is saved on this device only \(last changed \d{1,2} [A-Z][a-z]+ \d{4}\), and the card opens with it next time\. Where a group landed \(under Sighting in\) is not saved\./.test(before.z.t) && (await page.$eval('[aria-label="Zero and holdover card"] button.gsx-own-forget', b => b.innerText.trim() + '|' + b.getAttribute('aria-disabled'))) === 'Forget my settings|null', before.z.t.slice(0, 700));
    await esc();
    T('the ammo section follows the load picked on the card', (await val('#gsx-load')) === '3030-160-ftx', await val('#gsx-load'));
    T('speed and zero reach another tab', await shared(ZK, v => { try { const r = (JSON.parse(v || '{}'))[gun] || {}; return !!r.v && r.v[vKey] === 2350 && !!r.s; } catch (e) { return false; } }), null);
    await reload(); await openFa(gun);
    T('after a reload the ammo section opens on the load picked before', (await val('#gsx-load')) === '3030-160-ftx', await val('#gsx-load'));
    const z1 = await zeroCard() || { rows: [], zero: [], t: '' };
    T('after a reload the card opens with the load, speed and zero set before', (await val('#gsx-z-load')) === '3030-160-ftx' && (await val('#gsx-z-v')) === '2350' && z1.zero.join() === '200 yd', { load: await val('#gsx-z-load'), v: await val('#gsx-z-v'), zero: z1.zero });
    T('and its table is the table from before the reload', !!before.tbl && (await tbl()) === before.tbl && z1.rows.join() === before.z.rows.join(), { a: (before.tbl || '').slice(0, 200), b: ((await tbl()) || '').slice(0, 200) });
    T('opening the card changes nothing that is kept', JSON.stringify(await zrec()) === JSON.stringify(k1), await zrec());
    await esc();
    // the ammo section's own Load pick is kept the same way; the first load listed is kept as nothing
    await page.selectOption('#gsx-load', first); await page.waitForTimeout(500);
    const k2 = await zrec();
    T("picking the first load in the ammo section drops the kept load and leaves the other load's speed filed", !!k2 && !k2.load && k2.v[vKey] === 2350 && Object.keys(k2.v).length === 1, k2);
    await reload(); await openFa(gun);
    T('after a reload the ammo section is back on the first load', (await val('#gsx-load')) === first, await val('#gsx-load'));
    const z2 = await zeroCard() || { rows: [], zero: [], t: '' };
    T("the first load opens with the estimate for its own speed, not the other load's typed speed, and with the zero set for this rifle", (await val('#gsx-z-load')) === first && (await val('#gsx-z-v')) === est && z2.zero.join() === '200 yd' && z2.rows[z2.rows.length - 1] === '400', { load: await val('#gsx-z-load'), v: await val('#gsx-z-v'), est, zero: z2.zero, rows: z2.rows });
    await page.selectOption('#gsx-z-load', '3030-160-ftx'); await page.waitForTimeout(500);
    T('going back to the other load on the card brings its typed speed back', (await val('#gsx-z-v')) === '2350', await val('#gsx-z-v'));
    // Forget: nothing is left for this gun, here or after a reload
    await page.click('[aria-label="Zero and holdover card"] button.gsx-own-forget'); await page.waitForTimeout(400);
    const z3 = await zeroRead();
    T('Forget my settings leaves nothing kept and puts the card back on its own figures, the first load listed included', (await zrec()) === null && (await lsGet(ZK)) === null && (await val('#gsx-z-load')) === first && (await val('#gsx-z-v')) === est && z3.zero.join() === '100 yd' && z3.rows[z3.rows.length - 1] === '400' && /Forgotten\. The card is back on its own figures\./.test(z3.t), { ls: await lsGet(ZK), load: await val('#gsx-z-load'), v: await val('#gsx-z-v'), zero: z3.zero });
    // the next change after Forget files only that change: the load forgotten is not filed again
    await page.evaluate(() => { const b = [...document.querySelectorAll('[aria-label="Zero and holdover card"] .gsx-own-side .gsx-chip')].find(x => x.innerText.trim() === '15 mph'); if (b) b.click(); });
    await page.waitForTimeout(400);
    T('what is set after Forget is filed on its own, without the load that was forgotten', Object.keys((await zrec()) || {}).sort().join() === 'at,wind', await zrec());
    await page.evaluate(() => { const b = [...document.querySelectorAll('[aria-label="Zero and holdover card"] .gsx-own-side .gsx-chip')].find(x => x.innerText.trim() === '10 mph'); if (b) b.click(); });
    await page.waitForTimeout(400);
    await esc();
    T('and the ammo section is back on the first load too', (await val('#gsx-load')) === first && (await lsGet(ZK)) === null, { load: await val('#gsx-load'), ls: await lsGet(ZK) });
    await reload(); await openFa(gun);
    const z4 = await zeroCard() || { rows: [], zero: [], t: '' };
    T('after Forget and a reload, the gun opens on its own figures again', (await val('#gsx-load')) === first && (await val('#gsx-z-load')) === first && (await val('#gsx-z-v')) === est && z4.zero.join() === '100 yd' && z4.rows.join() === z0.rows.join(), { load: await val('#gsx-z-load'), v: await val('#gsx-z-v'), zero: z4.zero });
    await esc();
    await page.evaluate(k => localStorage.removeItem(k), ZK);
  } catch (e) { all.push({ g: 'keep', name: 'keep checks ran', ok: false, got: String(e).slice(0, 300) }); }

  // ---------------------------------------------------------------- dates on the owner's own calendar
  // A second browser set to Los Angeles time with a fixed clock: saved dates must be the owner's day, not UTC's,
  // and a monthly battery reminder must start on a day that every month has.
  if (run('date')) try {
    const tctx = await browser.newContext({ viewport: { width: 1000, height: 800 }, timezoneId: 'America/Los_Angeles' });
    await tctx.route(HOST + '/**', route => {
      const f = dir + decodeURIComponent(new URL(route.request().url()).pathname);
      if (fs.existsSync(f) && fs.statSync(f).isFile()) route.fulfill({ path: f }); else route.fulfill({ status: 404, body: '' });
    });
    const tp = await tctx.newPage();
    const tlogs = [];
    tp.on('pageerror', e => tlogs.push('PAGEERROR: ' + e.message));
    const D = (name, cond, info) => all.push({ g: 'date', name, ok: !!cond, got: cond ? undefined : info });
    await tp.clock.setFixedTime(new Date('2026-12-10T05:30:00Z')); // 9:30 pm on 9 December in Los Angeles
    await tp.goto(url);
    await tp.waitForFunction(() => window.__gs && window.__gs.o2 && window.__gs.o2.today, null, { timeout: 30000 });
    const day = await tp.evaluate(() => window.__gs.o2.today());
    D("saved dates use the owner's calendar day, not UTC's (9:30 pm on 9 December in Los Angeles)", day === '2026-12-09', day);
    const start = async (iso, months) => {
      await tp.clock.setFixedTime(new Date(iso));
      return tp.evaluate((m) => (window.__gs.o2.ics([{ part: 'Test light', batt: 'CR123A' }], m, 'Test').match(/DTSTART;VALUE=DATE:(\d{8})/) || [])[1], months);
    };
    const a = await start('2027-08-29T18:00:00Z', 6);
    D('a 6-month reminder made on 29 August 2027 starts on 28 February 2028, not 29 February (later Februaries lack it)', a === '20280228', a);
    const b = await start('2026-12-15T18:00:00Z', 6);
    D('a reminder made mid-month keeps its day (15 December plus 6 months is 15 June)', b === '20270615', b);
    const c = await start('2026-12-31T18:00:00Z', 6);
    D('a reminder made on 31 December, 6 months on, starts on 28 June', c === '20270628', c);
    // a green 'no notices on file' only while the recall-page read is under a month old
    const recall = async (iso) => {
      await tp.clock.setFixedTime(new Date(iso));
      return tp.evaluate(() => { const g = window.__gs, o = g.o2; const f = g.fa.find(x => x.brand === 'Ruger' && !o.recallsFor(x).length); return f ? Object.assign({ model: f.model, days: o.daysSince('2026-12-08') }, o.recallLine(f)) : null; });
    };
    const r1 = await recall('2026-12-20T18:00:00Z');
    D('12 days after the read, no notices on file shows as a green check with the read date', !!r1 && r1.lvl === 'ok' && r1.days === 12 && /read on 8 December 2026/.test(r1.t), r1);
    const r2 = await recall('2027-02-20T18:00:00Z');
    D('74 days after the read, it says how old the read is and to check the maker for anything newer', !!r2 && r2.lvl === 'info' && r2.days === 74 && /on 8 December 2026 \(about 2 months ago\)/.test(r2.t) && /Check Ruger's page for anything newer/.test(r2.t) && /ruger\.com/.test(r2.u || ''), r2);
    D('no page errors with a fixed clock in another time zone', !tlogs.length, tlogs.slice(0, 4));
    await tctx.close();
  } catch (e) { all.push({ g: 'date', name: 'date checks ran', ok: false, got: String(e).slice(0, 300) }); }

  T('no page or console errors', !logs.length, logs.slice(0, 8));
  await finish();
})();
