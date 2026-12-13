// Round-2 owner tools: unit, data and save-and-reload checks against the debug build (window.__gs.o2).
// usage: NODE_PATH=/usr/local/lib/node_modules_global node tools/owner2_unit.js "$PWD/debug" [outdir]   (outdir: absolute path)
// O2_ONLY=unit,data before the command runs only those groups: unit, data, reload, card, card2, keep, zd, zd2, zd3, link,
// link2, link3, ammo, ammo2, ammo3, seat, seat2, seat3, seat4, irons, irons2, bak, bak2, bak3, date (see below).
// Exits 1 if any check fails. Unit checks call the pure helpers with made-up inputs; data checks walk every
// round-2 record against the catalog and the 14 platforms, and compare the zero card's sight height with the
// optic part the 3D model places; reload checks prove the on-device settings stick. zd drives the zero on record
// (round 11) in the page, zd2 and zd3 on other kinds of gun; seat, seat2, seat3 and seat4 change parts on every platform (one at a
// time from several starting builds, with the optic slid to each end of its rail, and many at random) and fail if the 3D
// model moves the optic without the record noticing; irons and irons2 do the same for iron sights, and irons2 also checks
// the setups where a part is left out of the record on purpose. link, link2 and link3 follow which saved build is on
// screen and the records kept for it (round 12). ammo, ammo2 and ammo3 drive the ammunition the owner zeroed with and its
// lot number (round 13). bak, bak2 and bak3 drive the backup file of the owner's records (round 14): the file and a
// restore, the dialog, and what links to it (the Owner file, the app's Export and import and profile Delete question,
// the zero record), with the Owner file open in two tabs. Helpers that are not on window.__gs.o2 itself are on
// window.__gs.o2.t (the backup file's on window.__gs.o2.t.bak).
// 791 checks: unit 192, data 41, reload 53, card 66, card2 11, keep 19, zd 40, zd2 21, zd3 4, link 32, link2 22, link3 23,
// ammo 33, ammo2 6, ammo3 13, seat 32, seat2 34, seat3 8, seat4 4, irons 24, irons2 32, bak 26, bak2 35, bak3 12, date 8.
// Each group runs in under 3 minutes; all of them, one after another, take about 35 minutes, so run the groups you need.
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
    const ptAk = key => { const r = o.pitchTyp({ id: 'ak' }, { brand: 'Palmetto State Armory', model: 'AK-74', family: 'PSA AK-74' }, key, null); return r ? [r.p, r.typ.id] : null; };
    eq("typical thread on a 5.45x39mm AK is the AK-74's; the source names none for a 7.62x39mm AK", [ptAk('545x39'), ptAk('762x39')], [['M24x1.5', 'ak74'], null]);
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
    // round 11 cartridges, placed by the same rule
    eq('Weatherby magnums and RPMs: inside the Omega 36M and Sandman-S ranges, "ask the maker" on the Omega 300, and a .338 only in the Omega 36M',
      [rs('Omega 36M', '300wby'), rs('Sandman-S', '300wby'), rs('Omega 300', '300wby'), rs('Omega 300', '65rpm'), rs('Omega 300', '7bc'), rs('Omega 36M', '338rpm'), rs('Sandman-S', '338rpm'), rs('Omega 300', '338rpm')],
      ['r', 'r', 'chk', 'chk', 'chk', 'r', 'none', 'none']);
    eq('Ultra 9: .264 and smaller in either bore, .277 and wider in the .30 caliber version only, nothing wider than .30',
      [rs('Ultra 9', '240wby'), rs('Ultra 9', '25rpm'), rs('Ultra 9', '65300wby'), rs('Ultra 9', '270wby'), rs('Ultra 9', '7bc'), rs('Ultra 9', '300wby'), rs('Ultra 9', '338rpm')],
      ['r', 'r', 'r', 'x', 'x', 'x', 'none']);
    eq('5.45x39mm is inside the "up to" ratings only: below the 5.56 end of the Omega ranges, and no 5.56 can names it',
      [rs('Sandman-S', '545x39'), rs('Ultra 9', '545x39'), rs('Omega 36M', '545x39'), rs('Omega 300', '545x39'), rs('SOCOM556-RC2', '545x39'), rs('Wolfman 9 mm', '545x39'), rs('Flow 556K', '545x39')],
      ['r', 'r', 'none', 'none', 'none', 'none', 'none']);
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
    eq('zero card class: 5.45x39mm gets the intermediate card, as 7.62x39mm does; the Weatherby magnums get the full card',
      [cls('545x39', 0, 16.3, 'ak'), cls('762x39', 0, 16, 'ak'), cls('300wby', 0, 26), cls('338rpm'), cls('7bc')], ['int', 'int', 'full', 'full', 'full']);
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
    // round 11: the zero on record (the day, distance, load and parts a zero was shot with)
    {
      const t = o.t;
      eq('a list reads "a, b and c", or with "or"', [t.andList([]), t.andList(['scope']), t.andList(['scope', 'load']), t.andList(['scope', 'barrel', 'load']), t.andList(['scope', 'barrel', 'load'], 'or')],
        ['', 'scope', 'scope and load', 'scope, barrel and load', 'scope, barrel or load']);
      const hold = [{ k: 'sight', l: 'Scope', id: 'o:s1', n: 'Maker Scope 3-9x40' }, { k: 'seat:rings', l: 'Scope rings', id: 'r-med', n: 'Medium rings' }, { k: 'barrel', l: 'Barrel', id: 'b22', n: 'Sporter, 22"' }, { k: 'muzzle', l: 'Muzzle device', id: 'none', n: 'none' }];
      const zd = { at: '2026-12-06', d: 100, cart: '308win', load: 'L1', ln: '150 gr soft point', hold };
      const copy = x => JSON.parse(JSON.stringify(x));
      const ago = n => { const d = new Date(); d.setDate(d.getDate() - n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
      eq('a record the card wrote reads back as it was written', t.zdClean(copy(zd)), zd);
      eq('a stored record is not used unless it holds a real day from 1900 to two days ahead, a distance from 1 to 1,000 yd, a cartridge, a load and a sight',
        [null, 5, 'x', [], {}, Object.assign(copy(zd), { at: '2026-02-30' }), Object.assign(copy(zd), { at: 20261206 }), Object.assign(copy(zd), { at: '0202-12-06' }), Object.assign(copy(zd), { at: '1899-12-31' }), Object.assign(copy(zd), { at: ago(-3) }),
          Object.assign(copy(zd), { d: 0 }), Object.assign(copy(zd), { d: 1001 }), Object.assign(copy(zd), { d: '100' }),
          Object.assign(copy(zd), { cart: '' }), Object.assign(copy(zd), { load: null }), Object.assign(copy(zd), { hold: 'scope' }), Object.assign(copy(zd), { hold: hold.slice(1) })].map(t.zdClean), new Array(17).fill(null));
      eq('a stored day may be up to two days ahead (a record made late in the day, read in an earlier time zone), and 1900 is the first year taken',
        [t.zdClean(Object.assign(copy(zd), { at: ago(-1) })).at, t.zdClean(Object.assign(copy(zd), { at: ago(-2) })).at, t.zdClean(Object.assign(copy(zd), { at: '1900-01-01' })).at], [ago(-1), ago(-2), '1900-01-01']);
      eq('a stored record dated later than that (the device clock set back since it was made) is held as it was, not shown; nothing else is held',
        [t.zdHeld({ zd: Object.assign(copy(zd), { at: ago(-5) }) }), t.zdHeld({ zd: copy(zd) }), t.zdHeld({ zd: Object.assign(copy(zd), { at: '2026-02-30' }) }), t.zdHeld({ zd: Object.assign(copy(zd), { at: '1899-12-31' }) }),
          t.zdHeld({ zd: Object.assign(copy(zd), { at: ago(-5), hold: hold.slice(1) }) }), t.zdHeld({ zd: Object.assign(copy(zd), { at: ago(-5), d: 0 }) }), t.zdHeld(null), t.zdHeld({ zd: [] }), t.zdHeld([])],
        [Object.assign(copy(zd), { at: ago(-5) }), null, null, null, null, null, null, null, null]);
      eq('a day a zero can have been shot on: a real calendar day from 1900 on, today at the latest unless some slack is allowed',
        [t.zdDayOk('0202-12-06', 0), t.zdDayOk('1899-12-31', 0), t.zdDayOk('1900-01-01', 0), t.zdDayOk(ago(0), 0), t.zdDayOk(ago(-1), 0), t.zdDayOk(ago(-1), 2), t.zdDayOk(ago(-2), 2), t.zdDayOk(ago(-3), 2), t.zdDayOk('2026-02-30', 0), t.zdDayOk(20261206, 0), t.zdDayOk('', 0)],
        [false, false, true, true, false, true, true, false, false, false, false]);
      // a record edited by hand: junk fields, wrong types, kinds the card never writes (named like Object.prototype members too)
      const messy = Object.assign(copy(zd), { extra: 1, name: 'x', ln: 5, hold: [{ k: 'sight', id: 'o:s1', l: 7, n: 'N'.repeat(161), more: true, o: 2.5 }, null, 'x', { k: 'sight', id: 'o:other', l: 'Scope', n: 'second sight entry' }, { k: 'barrel', l: 'Barrel', n: 'no id' }, { id: 'no-kind', l: 'Barrel', n: 'x' },
        { k: 'constructor', l: 'X', id: 'x', n: 'x' }, { k: '__proto__', l: 'X', id: 'x', n: 'x' }, { k: 'seat:x1', l: 'X', id: 'x', n: 'x' }]
        .concat(new Array(20).fill(0).map((_, i) => ({ k: 'seat:' + String.fromCharCode(97 + i), l: 'L', id: 'i' + i, n: 'n' }))) });
      const cm = t.zdClean(messy);
      eq('a record edited by hand is read as far as it makes sense: unknown fields and kinds dropped, one entry per part, the first twelve entries read',
        [Object.keys(cm).join(), cm.ln, cm.hold.length, cm.hold[0], cm.hold.map(e => e.k).join(), cm.hold.some(e => !e.k || !e.id)],
        ['at,d,cart,load,ln,hold', 'a load', 4, { k: 'sight', l: 'Part', id: 'o:s1', n: 'a part' }, 'sight,seat:a,seat:b,seat:c', false]);
      const withO = (o, k) => t.zdClean(Object.assign(copy(zd), { hold: copy(hold).map(e => e.k === (k || 'sight') ? Object.assign(e, { o }) : e) }));
      eq('the rail position is kept on the sight entry only, as a whole number of slots from -99 to 99 other than 0',
        [withO(3).hold[0].o, withO(-99).hold[0].o, withO(99).hold[0].o, 'o' in withO(100).hold[0], 'o' in withO(0).hold[0], 'o' in withO(2.5).hold[0], 'o' in withO('3').hold[0], 'o' in withO(3, 'barrel').hold[2]],
        [3, -99, 99, false, false, false, false, false]);
      eq('a cartridge key named like an Object.prototype member is no cartridge', [t.cart('constructor'), t.cart('__proto__'), t.cart('toString'), t.cart(''), t.cart(null), (t.cart('308win') || {}).n], [null, null, null, null, null, '.308 Winchester']);
      {
        const PK = 'gunsemble:cartridge-picks', pw = localStorage.getItem(PK), cw = window.__gs.gsxStore().getState().cartPick;
        try {
          localStorage.setItem(PK, JSON.stringify({ bolt: 'constructor', lever: '4570', 'winchester-xpr': 'toString' }));
          window.__gs.gsxStore().setState({ cartPick: null });
          eq('a cartridge pick edited by hand to name no cartridge is not used for a saved build; a real pick and a platform\'s own cartridge still are',
            [o.codeCart({ code: 'bolt;optic=x' }), o.codeCart({ code: 'lever;barrel=y' }), o.codeCart({ code: 'ar15;barrel=z' }), o.codeCart({ code: 'bolt;fa=winchester-xpr' })], [null, '4570', '556nato', null]);
        } finally { if (pw == null) localStorage.removeItem(PK); else localStorage.setItem(PK, pw); window.__gs.gsxStore().setState({ cartPick: cw }); }
      }
      // what differs between the record and the setup on screen
      const now = (ch, extra) => Object.assign({ cart: '308win', load: 'L1', ln: '150 gr soft point', hold: copy(hold).map(e => Object.assign(e, ch[e.k] || {})) }, extra || {});
      eq('the same setup differs in nothing', t.zdDiff(zd, now({})), []);
      eq('another scope is named with the old and the new one', t.zdDiff(zd, now({ sight: { id: 'o:s2', n: 'Other Scope 4-16x44' } })), [{ k: 'sight', l: 'Scope', a: 'Maker Scope 3-9x40', b: 'Other Scope 4-16x44' }]);
      eq('rings, barrel and muzzle device are each compared', t.zdDiff(zd, now({ 'seat:rings': { id: 'r-high', n: 'High rings' }, barrel: { id: 'b16', n: 'Carbine, 16.5"' }, muzzle: { id: 'can', n: 'Maker suppressor' } })).map(t.zdLine),
        ['Scope rings: was Medium rings, now High rings', 'Barrel: was Sporter, 22", now Carbine, 16.5"', 'Muzzle device: was none, now Maker suppressor']);
      eq('a part with a new name and the same catalog id is the same part', t.zdDiff(zd, now({ barrel: { n: 'Sporter contour, 22 in' } })), []);
      eq('two listings with one name are told apart by id, and the line says so', t.zdDiff(zd, now({ barrel: { id: 'b22-b' } })).map(t.zdLine), ['Barrel: another listing of Sporter, 22"']);
      eq('another load is a difference', t.zdDiff(zd, now({}, { load: 'L2', ln: '168 gr match' })), [{ k: 'load', l: 'Load picked', a: '150 gr soft point', b: '168 gr match' }]);
      eq('another cartridge is named with its loads', t.zdDiff(zd, now({}, { cart: '65cm', load: 'L9', ln: '140 gr match' })).map(t.zdLine), ['Load picked: was .308 Winchester, 150 gr soft point, now 6.5 Creedmoor, 140 gr match']);
      const irons = { cart: '308win', load: 'L1', ln: '150 gr soft point', hold: [{ k: 'sight', l: 'Iron sights', id: 's:i1', n: 'Aperture sights' }, hold[2], hold[3]] };
      eq('a scope swapped for iron sights is one difference: the rings are not compared with a build that has none', t.zdDiff(zd, irons).map(t.zdLine), ['Sight: was Maker Scope 3-9x40, now Aperture sights']);
      // the optic's place along its rail
      const zdO = o => Object.assign(copy(zd), { hold: copy(hold).map(e => e.k === 'sight' && o ? Object.assign(e, { o }) : e) });
      const nowO = (o, ch) => { const x = now(ch || {}); if (o) x.hold[0].o = o; return x; };
      eq('the same optic slid along its rail is a difference of its own, counted in rail slots, with no other part named',
        [t.zdDiff(zdO(-3), nowO(0)), t.zdDiff(zdO(0), nowO(-1)).map(t.zdLine), t.zdDiff(zdO(2), nowO(7)).map(t.zdLine), t.zdDiff(zdO(-3), nowO(-3))],
        [[{ k: 'pos', l: 'Scope position', t: 'Scope position: 3 rail slots further forward than when you recorded' }], ['Scope position: 1 rail slot further back than when you recorded'], ['Scope position: 5 rail slots further forward than when you recorded'], []]);
      eq('another optic is one difference whatever its place on the rail', t.zdDiff(zdO(-3), nowO(4, { sight: { id: 'o:s2', n: 'Other Scope 4-16x44' } })).map(t.zdLine), ['Scope: was Maker Scope 3-9x40, now Other Scope 4-16x44']);
      // choke tubes, and the sources each kind of difference rests on
      const zdC = Object.assign(copy(zd), { cart: '12ga', load: 'S1', ln: '1 oz slug', hold: [{ k: 'sight', l: 'Optic', id: 'o:d1', n: 'Red dot' }, { k: 'barrel', l: 'Barrel', id: 'b28', n: '28" vent rib barrel' }, { k: 'choke', l: 'Choke tube', id: 'none', n: 'none' }] });
      const nowC = ch => ({ cart: '12ga', load: 'S1', ln: '1 oz slug', hold: copy(zdC.hold).map(e => Object.assign(e, ch[e.k] || {})) });
      const dC = t.zdDiff(zdC, nowC({ choke: { id: 'ck-full', n: 'Full choke tube' } }));
      eq('a choke tube screwed in after the record is a difference', dC.map(t.zdLine), ['Choke tube: was none, now Full choke tube']);
      eq('the sources follow the differences: three on what moves a zero, Field & Stream for a choke tube, none for a place on the rail alone',
        [t.zdSrcs([]), t.zdSrcs(dC), t.zdSrcs(t.zdDiff(zdO(-3), nowO(0))), t.zdSrcs(t.zdDiff(zd, now({ sight: { id: 'o:s2', n: 'x' } }))), t.zdSrcs(t.zdDiff(zdC, nowC({ choke: { id: 'ck-full', n: 'x' }, sight: { id: 'o:d2', n: 'y' } }))), t.zdSrcs(null)],
        [[], ['fsChoke'], [], ['scoPoi', 'warneZero', 'siAmmo'], ['scoPoi', 'warneZero', 'siAmmo', 'fsChoke'], []]);
      eq('a part kind named like an Object.prototype member on screen does not count as a difference', t.zdDiff(zd, Object.assign(now({}), { hold: now({}).hold.concat([{ k: 'constructor', l: 'X', id: 'x', n: 'x' }, { k: 'toString', l: 'X', id: 'x', n: 'x' }]) })), []);
      eq('a platform name is put in lower case for the middle of a sentence unless it starts with a model name or a number', ['Bolt-action rifle', 'AR-15 rifle', 'AK-pattern rifle', '1911 pistol', '12 gauge shotgun', 'Classic semi-automatic rifle'].map(t.midName),
        ['bolt-action rifle', 'AR-15 rifle', 'AK-pattern rifle', '1911 pistol', '12 gauge shotgun', 'classic semi-automatic rifle']);
      eq('the parts a record follows, in words (the load picked is named by each sentence itself); a record made with no sight on the build does not name one',
        [t.zdFollows(hold), t.andList(t.zdFollows(hold), 'or'), t.zdFollows([{ k: 'sight', l: 'Sight', id: 'none', n: 'none on the build' }, hold[2], hold[3]])],
        [['scope', 'scope rings', 'barrel', 'muzzle device'], 'scope, scope rings, barrel or muzzle device', ['barrel', 'muzzle device']]);
      eq('set against a record, only the kinds of part both hold are named, by their labels on screen (a record\'s own labels may have been edited)',
        [t.zdFollows(hold, [{ k: 'sight', l: 'Red dot' }, { k: 'barrel', l: 'Tube' }, { k: 'choke', l: 'Choke tube' }]), t.zdFollows(hold, []), t.zdFollows(hold, hold), t.zdFollows([{ k: 'sight', l: 'Sight', id: 'none', n: 'none on the build' }, hold[2]], hold)],
        [['scope', 'barrel'], [], ['scope', 'scope rings', 'barrel', 'muzzle device'], ['barrel']]);
      eq('two part lists hold the same kinds of part whatever their order, labels and parts, and not when one holds a kind the other lacks',
        [t.zdSameKinds(hold, copy(hold).reverse()), t.zdSameKinds(hold, copy(hold).map(e => Object.assign(e, { l: 'X', id: 'y', n: 'z' }))), t.zdSameKinds(hold, hold.slice(1)), t.zdSameKinds(hold, hold.concat([{ k: 'choke', l: 'Choke tube', id: 'c', n: 'c' }]))],
        [true, true, false, false]);
      eq('a record in one line of text, to tell when it has been changed: the day, distance, load, parts and place on the rail count, not the names',
        [t.zdSig(null), t.zdSig(zd), t.zdSig(zdO(-3)) === t.zdSig(zd), t.zdSig(Object.assign(copy(zd), { at: '2026-12-05' })) === t.zdSig(zd), t.zdSig(Object.assign(copy(zd), { d: 200 })) === t.zdSig(zd), t.zdSig(Object.assign(copy(zd), { ln: 'renamed load' })) === t.zdSig(zd)],
        ['', '2026-12-06|100|308win|L1|sight=o:s1|seat:rings=r-med|barrel=b22|muzzle=none', false, false, false, true]);
      eq('the setup a zero was shot with, as one line, with the place on the rail where the optic was slid',
        [t.zdSetup(zd), t.zdSetup(zdO(-3)), t.zdSetup(zdO(1)).split('; ')[0]],
        ['Scope: Maker Scope 3-9x40; Scope rings: Medium rings; Barrel: Sporter, 22"; Muzzle device: none; Load picked in Gunsemble: 150 gr soft point',
          'Scope: Maker Scope 3-9x40 (3 rail slots back from where the build first puts it); Scope rings: Medium rings; Barrel: Sporter, 22"; Muzzle device: none; Load picked in Gunsemble: 150 gr soft point',
          'Scope: Maker Scope 3-9x40 (1 rail slot forward of where the build first puts it)']);
      eq('where a record is kept, in words: each saved build has its own; a build that is not saved shares one with the unsaved builds of its listed model, or of its platform when it has no listing',
        [t.zdWhose({ gun: 'winchester-xpr', bid: 'bmx12345', name: 'Deer rifle' }, 'Winchester XPR', null), t.zdWhose('winchester-xpr', 'Winchester XPR', null), t.zdWhose({ gun: 'bolt', bid: null }, null, 'bolt-action rifle'),
          t.zdWhose({ gun: 'bolt', bid: null, amb: [{ id: 'b1', name: 'A' }, { id: 'b2', name: 'B' }] }, null, 'bolt-action rifle')],
        ['Saved on this device only. Each saved build gets its own record.',
          'Saved on this device only. This build is not one of your saved builds, so it shares one record with all unsaved Winchester XPR builds. To give each gun its own record, save each gun as a build (Save build, at the top of the screen or under More).',
          'Saved on this device only. This build is not one of your saved builds, so it shares one record with all unsaved bolt-action rifle builds that have no firearm listing. To give each gun its own record, save each gun as a build (Save build, at the top of the screen or under More).',
          'Saved on this device only. Each saved build gets its own record.']);
      eq('the line naming the saved build at the top of the zero card: opened or saved here, with or without changes, or only the same as it',
        [t.zdTop({ gun: 'g', bid: 'b1', name: 'Deer rifle', pin: true, exact: true }), t.zdTop({ gun: 'g', bid: 'b1', name: 'Deer rifle', pin: true, exact: false }), t.zdTop({ gun: 'g', bid: 'b1', name: 'Deer rifle', pin: false, exact: true }), t.zdTop('g')],
        ['For your saved build \u201cDeer rifle\u201d.', 'For your saved build \u201cDeer rifle\u201d. The build on screen has changes you have not saved.',
          'This build is the same as your saved build \u201cDeer rifle\u201d, so it uses that build\'s record. If it is another gun, save it as a build of its own.', '']);
      eq('the sight a record was made with, in words', [t.zdWith(zd), t.zdWith(Object.assign({}, zd, { hold: [{ k: 'sight', l: 'Sights', id: 'none', n: 'none' }] }))], ['with the Maker Scope 3-9x40', 'with no sight']);
      eq('the gun a saved build is for: its listing, else the listing in its code, else its platform',
        [t.savedGun({ code: 'bolt;fa=winchester-xpr', firearmId: 'winchester-xpr' }), t.savedGun({ code: 'bolt;fa=winchester-xpr;optic=x' }), t.savedGun({ code: 'ar15;upper=x' }), t.savedGun({ code: 5 }), t.savedGun(null)],
        ['winchester-xpr', 'winchester-xpr', 'ar15', null, null]);
      eq('what a set of owner records holds, enough to tell whose they are: the last four characters of a serial number',
        [t.ownSays({ serial: ' AB-4471 ', notes: 'x', paid: '' }), t.ownSays({ serial: '4471' }), t.ownSays({}), t.ownSays(null)],
        [['serial number ending in 4471', 'notes'], ['serial number'], [], []]);
      eq('the saved build an owner record key belongs to', [t.ownBid('b:bmx1@winchester-xpr'), t.ownBid('f:winchester-xpr'), t.ownBid(5)], ['bmx1', null, null]);
      eq('an age reads in months up to a year, then in whole years', [32, 59, 60, 100, 364, 365, 366, 730, 731, 1650].map(t.ago),
        ['over a month ago', 'over a month ago', 'about 2 months ago', 'about 3 months ago', 'about 12 months ago', 'about 12 months ago', 'over a year ago', 'over a year ago', 'over 2 years ago', 'over 4 years ago']);
      eq('the day of a zero carries its age once it is over a month back, and never in plain form (the saved owner file)',
        [t.zdWhen(Object.assign(copy(zd), { at: ago(0) })).replace(/shot .*\d{4}/, 'shot DAY'), /\(/.test(t.zdWhen(Object.assign(copy(zd), { at: ago(31) }))), t.zdWhen(Object.assign(copy(zd), { at: ago(40) })).replace(/shot .*\d{4} /, 'shot DAY '),
          t.zdWhen(Object.assign(copy(zd), { at: ago(100) })).replace(/shot .*\d{4} /, 'shot DAY '), t.zdWhen(Object.assign(copy(zd), { at: ago(400), d: 36 })).replace(/shot .*\d{4} /, 'shot DAY '),
          /\(/.test(t.zdWhen(Object.assign(copy(zd), { at: ago(400) }), true)), /\(/.test(t.zdDay(Object.assign(copy(zd), { at: ago(100) }), true))],
        ['100 yd, shot DAY', false, '100 yd, shot DAY (over a month ago)', '100 yd, shot DAY (about 3 months ago)', '36 yd, shot DAY (over a year ago)', false, false]);
      eq('where the optic sits on a build that is not the one open: the build\'s own figure, kept within -99 to 99',
        [t.zdOff({}, { offsets: { optic: 3 } }), t.zdOff({}, { offsets: { optic: -4.4 } }), t.zdOff({}, { offsets: { optic: 150 } }), t.zdOff({}, { offsets: { optic: -150 } }), t.zdOff({}, { offsets: { optic: 'x' } }), t.zdOff({}, { offsets: {} }), t.zdOff({}, null)],
        [3, -4, 99, -99, 0, 0, 0]);
      // the saved owner file: no age (it is read long after it is made), whose record it is, and the setup's differences
      {
        const NOTE12 = 'Gunsemble had not tied this zero record to one gun when this file was made, so it may be for another Winchester XPR.';
        const st = window.__gs.ue.getState(), parts = t.ownParts(st.def, st.build);
        const row = z => (/<tr><th>Zero on record<\/th><td>(.*?)<\/td><\/tr>/.exec(t.ownHtml({ title: 'T', sub: '', rec: {}, withSerial: false, parts, recalls: [], recallLine: null, code: '', makerUrl: null, zero: z, zeroNote: z ? NOTE12 : null })) || [])[1] || null;
        const old = Object.assign(copy(zd), { at: ago(100) });
        eq('the saved owner file names the day without an age, the setup it was shot with, how the build differs, and whose record it is; with no record it has no row',
          [row({ zd: old, diff: [] }), row({ zd: old, diff: t.zdDiff(old, now({ barrel: { id: 'b16', n: 'Carbine' } })) }).replace(/^.*not that setup/, '...'), row(null)],
          [t.zdWhen(old, true) + '. Recorded with: Scope: Maker Scope 3-9x40; Scope rings: Medium rings; Barrel: Sporter, 22&quot;; Muzzle device: none; Load picked in Gunsemble: 150 gr soft point. ' + NOTE12,
            '... (barrel). ' + NOTE12, null]);
      }
      // recording and removing, in the gun's kept record
      const ZK2 = o.zeroKey, was2 = localStorage.getItem(ZK2), rev0 = window.__gs.gsxStore().getState().zeroRev || 0;
      try {
        localStorage.removeItem(ZK2);
        const today = o.today(), setup = { cart: '308win', load: 'L1', ln: '150 gr soft point', hold: copy(hold) };
        eq('a zero is not recorded for a day that is not on the calendar, still to come or before 1900, a distance the card cannot be on, or a setup with no load',
          [t.zdPut('unit-gun', '2026-02-30', 100, setup), t.zdPut('unit-gun', ago(-1), 100, setup), t.zdPut('unit-gun', '0202-12-06', 100, setup), t.zdPut('unit-gun', today, 0, setup), t.zdPut('unit-gun', today, 100, Object.assign({}, setup, { load: null })), t.zdPut('', today, 100, setup), t.zdPut('unit-gun', today, 100, null), localStorage.getItem(ZK2)],
          [false, false, false, false, false, false, false, null]);
        eq('recording a zero keeps it under the gun, with no date of its own for settings', [t.zdPut('unit-gun', ago(3), 100, setup), JSON.parse(localStorage.getItem(ZK2))], [true, { 'unit-gun': { zd: Object.assign(copy(zd), { at: ago(3) }) } }]);
        eq('each record or removal tells the page to read the record again', (window.__gs.gsxStore().getState().zeroRev || 0) > rev0, true);
        eq('a gun with a zero on record and no settings has no settings', [o.zeroEmpty(o.zeroRec('unit-gun')), t.setEmpty(o.zeroRec('unit-gun')), o.zeroRec('unit-gun').at, t.zdOf('unit-gun').d, t.zdOf('nobody')], [false, true, '', 100, null]);
        const e1 = o.zeroEdit('unit-gun', r => { r.alt = 5000; });
        eq('a setting made afterwards gets today\'s date and leaves the record alone', [e1, Object.keys(JSON.parse(localStorage.getItem(ZK2))['unit-gun']).sort().join(), t.zdOf('unit-gun').at], [{ ok: true, at: today }, 'alt,at,zd', ago(3)]);
        const st2 = JSON.parse(localStorage.getItem(ZK2)); st2['unit-gun'].at = '2026-01-02'; localStorage.setItem(ZK2, JSON.stringify(st2));
        eq('recording a new zero does not change the date of the settings', [t.zdPut('unit-gun', today, 200, setup), o.zeroRec('unit-gun').at, t.zdOf('unit-gun').d, t.zdOf('unit-gun').at], [true, '2026-01-02', 200, today]);
        eq('the record against a setup: nothing differs, then the load does', [t.zdState('unit-gun', setup).diff, t.zdState('unit-gun', Object.assign({}, setup, { load: 'L2', ln: '168 gr match' })).diff.map(t.zdLine), t.zdState('nobody', setup)],
          [[], ['Load picked: was 150 gr soft point, now 168 gr match'], null]);
        eq('removing the record leaves the settings and their date', [t.zdDrop('unit-gun'), JSON.parse(localStorage.getItem(ZK2))], [true, { 'unit-gun': { at: '2026-01-02', alt: 5000 } }]);
        t.zdPut('unit-gun', today, 100, setup);
        const e2 = o.zeroEdit('unit-gun', r => { delete r.alt; });
        eq('when the last setting goes, the record stays and the settings carry no date', [e2, JSON.parse(localStorage.getItem(ZK2))], [{ ok: true, at: null }, { 'unit-gun': { zd: Object.assign(copy(zd), { at: today }) } }]);
        eq('removing the record of a gun with no settings removes the gun, and then the stored item', [t.zdDrop('unit-gun'), localStorage.getItem(ZK2)], [true, null]);
        // a record dated later than the device's day (its clock set back since): not shown, kept through the settings, replaced by a new record
        localStorage.setItem(ZK2, JSON.stringify({ 'unit-gun': { zd: Object.assign(copy(zd), { at: ago(-5) }) } }));
        const e3 = o.zeroEdit('unit-gun', r => { r.alt = 5000; }), k3 = JSON.parse(localStorage.getItem(ZK2))['unit-gun'];
        const e4 = o.zeroEdit('unit-gun', r => { delete r.alt; }), k4 = JSON.parse(localStorage.getItem(ZK2))['unit-gun'];
        eq('a record dated ahead of the clock is not shown, and writing or clearing the settings beside it keeps it as it was',
          [t.zdOf('unit-gun'), e3, k3.alt, JSON.stringify(k3.zd) === JSON.stringify(Object.assign(copy(zd), { at: ago(-5) })), e4, Object.keys(k4).join(), k4.zd.at],
          [null, { ok: true, at: today }, 5000, true, { ok: true, at: null }, 'zd', ago(-5)]);
        eq('recording a zero writes over it', [t.zdPut('unit-gun', today, 100, setup), JSON.parse(localStorage.getItem(ZK2))['unit-gun'].zd.at, t.zdOf('unit-gun').at], [true, today, today]);
        localStorage.removeItem(ZK2);
        // the place on the rail goes into the record with the sight
        const slid = Object.assign({}, setup, { hold: copy(hold).map(e => e.k === 'sight' ? Object.assign(e, { o: -3 }) : e) });
        eq('an optic slid along its rail is recorded with its place', [t.zdPut('unit-gun', today, 100, slid), t.zdOf('unit-gun').hold[0], t.zdState('unit-gun', setup).diff.map(t.zdLine)],
          [true, { k: 'sight', l: 'Scope', id: 'o:s1', n: 'Maker Scope 3-9x40', o: -3 }, ['Scope position: 3 rail slots further forward than when you recorded']]);
        localStorage.removeItem(ZK2);
        // long names are cut to what a stored record may hold, so what is written always reads back
        const long = { cart: '308win', load: 'L1', ln: 'x'.repeat(400), hold: [{ k: 'sight', l: 'S'.repeat(90), id: 'o:s1', n: 'n'.repeat(400) }] };
        eq('names too long for a record are cut, not lost', [t.zdPut('unit-gun', today, 100, long), t.zdOf('unit-gun').ln.length, t.zdOf('unit-gun').hold[0].n.length, t.zdOf('unit-gun').hold[0].l.length], [true, 160, 160, 60]);
        localStorage.removeItem(ZK2);
        // a browser that will not store
        const SI2 = Storage.prototype.setItem; let rBlocked;
        Storage.prototype.setItem = function () { throw new Error('full'); };
        try { rBlocked = t.zdPut('unit-gun', today, 100, setup); } finally { Storage.prototype.setItem = SI2; }
        eq('when the browser will not keep it, recording says so and nothing is on record', [rBlocked, t.zdOf('unit-gun'), localStorage.getItem(ZK2)], [false, null, null]);
        // a browser that will not remove
        t.zdPut('unit-gun', today, 100, setup);
        const RI2 = Storage.prototype.removeItem; let rStuck;
        Storage.prototype.removeItem = function () { throw new Error('locked'); };
        try { rStuck = t.zdDrop('unit-gun'); } finally { Storage.prototype.removeItem = RI2; }
        eq('when the browser will not remove it, removing says so', [rStuck, !!t.zdOf('unit-gun')], [false, true]);
        // a record in storage that was edited into nonsense is not used, and does not hide the settings
        localStorage.setItem(ZK2, JSON.stringify({ 'unit-gun': { at: '2026-01-02', alt: 5000, zd: { at: 'yesterday', d: 100, cart: '308win', load: 'L1', hold: [] } } }));
        eq('a broken record in storage reads as no record, and the settings beside it still read', [t.zdOf('unit-gun'), o.zeroRec('unit-gun').alt, 'zd' in o.zeroRec('unit-gun')], [null, 5000, false]);
      } finally { if (was2 == null) localStorage.removeItem(ZK2); else localStorage.setItem(ZK2, was2); }
      // the sources behind "changes like these can move where your shots land"
      eq('the four sources for what a zero depends on are on file, with https links', ['scoPoi', 'warneZero', 'siAmmo', 'fsChoke'].map(k => [/^https:\/\/(silencerco\.com|warnescopemounts\.com|www\.shootingillustrated\.com|www\.fieldandstream\.com)\//.test((o.ownSrc[k] || {}).u || ''), ((o.ownSrc[k] || {}).t || '').length > 20]),
        [[true, true], [true, true], [true, true], [true, true]]);
    }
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
    ok('200 spec records (49 from round 2, 61 from round 3, 58 from round 4, 32 from round 6) load as researched, complete and sourced', o.specRecs.length === 200 && !bad.length, { n: o.specRecs.length, bad });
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
    ok('95 cartridges, and every cartridge name leads to one of them', cartKeys.length === 95 && !nameBad.length, { n: cartKeys.length, nameBad });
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
    ok('recoil rows cover all but 14 cartridges, and 3 cartridges still have no load', noRc === '22arc 277fury 30sc 327fed 338rpm 38super 400leg 4440 4590 545x39 57x28 6arc 6gt 762x54r' && noLoad === '38super 4590 762x54r', { noRc, noLoad });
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
      ['22arc', '22arc-90-fusion', 300, 2101], ['270wsm', '270wsm-130-jsp', 300, 2480], ['28nos', '28n-155-ta', 300, 2707], ['93x62', '93-286-saf', 300, 1756], ['7x57', '7x57-140-jsp', 300, 2069], ['280ai', '280ai-155-ta', 300, 2465], ['280ai', '280ai-168-bhh', 300, 2333],
      // round 11 (pages read 13 December 2026)
      ['240wby', '240-80-ttsx', 500, 2058], ['25rpm', '25rpm-117-lrx', 500, 2278], ['25rpm', '25rpm-133-berger', 500, 2261], ['65rpm', '65rpm-140-ab', 500, 2199], ['65rpm', '65rpm-127-lrx', 500, 2251],
      ['65300wby', '65300-140-ab', 500, 2382], ['65300wby', '65300-156-eol', 500, 2381], ['7bc', '7bc-155-ta', 500, 2491], ['270wby', '270-130-il', 500, 2223], ['270wby', '270-150-part', 500, 2185],
      ['300wby', '300-180-il', 500, 2175], ['300wby', '300-200-eldx', 500, 2255], ['338rpm', '338rpm-225-ttsx', 500, 1981], ['338rpm', '338rpm-225-ab', 500, 2051], ['300wby', '300-180-il', 200, 2782], ['7bc', '7bc-155-ta', 200, 2958]];
    const downBad = down.map(d => {
      const l = o.carts[d[0]].loads.find(x => x.id === d[1]), sol = l && o.balSolve({ v0: l.v, bc: l.bc, model: l.m, wGr: l.w, h: 1.5, zero: 100, maxX: 500, step: 100, xs: [d[2]] });
      const row = sol && sol.ok && sol.rows.find(r => Math.abs(r.x - d[2]) < 1e-6), pct = row ? 100 * (row.v - d[3]) / d[3] : NaN;
      return Math.abs(pct) <= 1 ? null : d[1] + ' at ' + d[2] + ' yd: ' + (row ? Math.round(row.v) : 'no row') + ' vs ' + d[3];
    }).filter(Boolean);
    ok("24 loads' ballistic coefficients reproduce the makers' printed downrange speeds within 1%", !downBad.length, downBad);
    // which rifle loads get the 400 yd card: exactly those below the speed of sound before 500 yd
    const mid = [];
    cartKeys.forEach(k => { const c = o.carts[k]; if (c.kind === 'rifle' && !/^(556nato|223rem|223wylde|300blk|762x39|545x39)$/.test(k)) c.loads.forEach(l => { if (o.zeroClass(k, { id: 'bolt' }, 22, l) === 'mid') mid.push(l.id + ':' + o.zeroSub(l)); }); });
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

  if (!run('reload') && !run('card') && !run('card2') && !run('keep') && !run('zd') && !run('zd2') && !run('zd3') && !run('link') && !run('link2') && !run('link3') && !run('ammo') && !run('ammo2') && !run('ammo3') && !run('seat') && !run('seat2') && !run('seat3') && !run('seat4') && !run('irons') && !run('irons2') && !run('bak') && !run('bak2') && !run('bak3') && !run('date')) return finish();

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
    // the zero on record (round 11) has its own section and its own checks: these lines are about the settings
    const side = [...d.querySelectorAll('.gsx-own-side p')].filter(x => !x.closest('section[aria-label="Your zero"]')).map(x => x.innerText.replace(/\s+/g, ' ').trim());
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

  // ---------------------------------------------------------------- the zero on record, in the page (round 11)
  // Their own groups. "zd" (about two minutes, one reload) follows the Winchester XPR: a listing that opens with no
  // sight, recording on the card, what the card and the build summary say when the build is and is not the setup the
  // zero was shot with, the day, a replace that asks first, a record changed in another tab while the card asks,
  // Forget (which keeps the record, even one dated ahead of the device's clock), Remove, the saved picture, the saved
  // owner file and a browser that keeps nothing. "zd2" (about two minutes) takes the record to other guns: an AR with
  // no listing and its optic slid along the rail, a carbine whose optic stands on the handguard, a revolver's frame
  // and the optic mount that takes the place of an adjustable rear sight, a lever gun's receiver, choke tubes on a
  // pump, and a bead-only shotgun whose record can still be removed from the build summary. "zd3" (under a minute):
  // an over/under (its action drawn open is no change of setup), records and cartridge picks edited by hand.
  const zdHelpers = () => {
    const MO = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const nice = iso => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(iso); return +m[3] + ' ' + MO[+m[2] - 1] + ' ' + m[1]; };
    // the "Your zero" section of the open zero card: its text (paragraphs joined by " | "), the differences listed,
    // the buttons, the message under them and how it is drawn, and the day box
    const blk = () => page.evaluate(() => {
      const s = document.querySelector('[aria-label="Zero and holdover card"] section[aria-label="Your zero"]'); if (!s) return null;
      const q = x => s.querySelector(x), msg = q('#gsx-zd-msg'), day = q('#gsx-zd-day'), rec = q('#gsx-zd-rec'), rm = q('#gsx-zd-rm'), keep = q('#gsx-zd-keep'), will = q('#gsx-zd-will');
      const col = e => e ? getComputedStyle(e).color : null;
      // round 14: the line under a zero on record on where to keep a copy is reported apart (z1), so t reads as before
      const Z1 = ' | To keep a copy, use Back up all your records in the Owner file.', t0 = s.innerText.replace(/\n+/g, ' | ').trim(), z1 = t0.endsWith(Z1);
      return { t: z1 ? t0.slice(0, -Z1.length) : t0, z1, items: [...s.querySelectorAll('ul.gsx-own-ul li')].map(x => x.innerText.trim()), warn: !!q('.gsx-item.warn'),
        msg: msg ? msg.innerText.trim() : null, msgLive: !!msg && msg.getAttribute('role') === 'status', msgCol: col(msg), rec: rec ? rec.innerText.trim() : null, recDesc: rec ? rec.getAttribute('aria-describedby') : null,
        keep: keep ? keep.innerText.trim() : null, rm: rm ? { off: rm.getAttribute('aria-disabled') === 'true', t: rm.innerText.trim(), desc: rm.getAttribute('aria-describedby') } : null, focus: document.activeElement ? document.activeElement.id || document.activeElement.tagName : null,
        rmKeep: q('#gsx-zd-rmkeep') ? q('#gsx-zd-rmkeep').innerText.trim() : null,
        will: will ? will.innerText.trim() : null, dayLabel: ((s.querySelector('label[for="gsx-zd-day"]') || {}).innerText || '').trim(),
        day: day ? { v: day.value, min: day.min, max: day.max, bad: [day.getAttribute('aria-invalid'), day.getAttribute('aria-describedby')].join(), border: getComputedStyle(day).borderTopColor } : null };
    });
    // the row about the record in the build summary; whose: its line on whose record it is (round 12), left out of t
    const sum = () => page.evaluate(() => {
      const s = document.querySelector('#gsx-zd-sum'); if (!s) return null;
      const tx = e => e.innerText.replace(/\n+/g, ' | ').trim(), w = s.querySelector('#gsx-zd-sum-whose'), wt = w ? tx(w) : null;
      return { t: wt ? tx(s).replace(' | ' + wt, '') : tx(s), whose: wt, warn: s.classList.contains('warn'), info: !!s.querySelector('span.gsx-lvl-note') };
    });
    const key = async (sel, k) => { await page.focus(sel); await page.keyboard.press(k || 'Enter'); await page.waitForTimeout(450); };
    const days = () => page.evaluate(() => { const f = n => { const d = new Date(); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }; return { today: f(0), earlier: f(-12), next: f(1), ahead: f(5) }; });
    const srcHosts = sel => page.evaluate(sel => [...document.querySelectorAll(sel + ' a[href]')].map(a => a.getAttribute('href')).filter(u => /silencerco|warnescopemounts|shootingillustrated|fieldandstream/.test(u)).map(u => u.split('/')[2]), sel);
    const WARN = 'rgb(245, 185, 66)', GREY = 'rgb(138, 151, 168)';
    // shot: what the loads fire ("bullet", or "slug" on a shotgun); null for a Load list that holds one load only
    const will = (d, sight, load, shot) => 'This will record: ' + d + ' yd zero, ' + sight + ', and the load picked on this card, ' + load + '.' + (shot === null ? '' : ' If the Load list above has the ' + (shot || 'bullet') + ' you shot, pick it first.');
    // round 13: the boxes for the ammunition a zero was shot with, the line about it under a record, and the head of the
    // form for a new zero under a record
    const AMMO_FORM = shot => 'AMMUNITION YOU ZEROED WITH (OPTIONAL) | As printed on the box: maker, product name and ' + (shot || 'bullet') + ' weight. | LOT NUMBER (OPTIONAL) | As printed on the box. An ammunition recall can cover only some lots. Gunsemble does not check your lot against recalls. | '
      + "Kept with the record as you typed it. The card's figures stay worked out for the load picked on this card. | Sources: Hornady: recall notice, 29 August 2024 (350 Legend 150 gr SP, item 81199; it lists the lots it covers)";
    const AMMO_REC = typed => (typed ? 'Ammunition you zeroed with, as you typed it: ' + typed + ' | Change' : 'Ammunition you zeroed with: not added. | Add it')
      + ' | Shooting other ammunition now? It can move where your shots land: shoot a group with it at a target to check your zero before you rely on it. | Sources: Shooting Illustrated: Rifle Zero with Different Ammo';
    const AGAIN = 'Zeroed again? Record the new zero here.';
    const CAVEAT = 'Gunsemble sees only what is picked on this screen, not your gun. It cannot tell what has happened to the gun since that day.';
    const CHECK = 'If your gun is set up like this now, shoot a group at a target to check your zero before you rely on it.';
    const notSame = (what, d) => 'This build is not the setup you zeroed with | Not the same: ' + what + '. If your gun is set up like this now, shoot a group at a target to check your ' + d + ' yd zero before you rely on it. The zero card lists each difference.';
    return { nice, blk, sum, key, days, srcHosts, WARN, GREY, will, CAVEAT, CHECK, notSame, AMMO_FORM, AMMO_REC, AGAIN };
  };
  if (run('zd')) try {
    const T = (name, cond, info) => all.push({ g: 'zd', name, ok: !!cond, got: cond ? undefined : info });
    const { nice, blk, sum, key, days: dayList, srcHosts, WARN, GREY, will, CAVEAT, CHECK, notSame, AMMO_FORM, AMMO_REC, AGAIN } = zdHelpers();
    const days = await dayList();
    const rec = async gun => (await kept10())[gun] || null;
    const keptLine = () => page.evaluate(() => [...document.querySelectorAll('[aria-label="Zero and holdover card"] .gsx-own-side > div > p[role=status]')].map(x => x.innerText.trim()).join(' | '));
    const picture = () => page.evaluate(async () => {
      const seen = [], P = CanvasRenderingContext2D.prototype, orig = P.fillText;
      P.fillText = function (t) { seen.push(String(t)); return orig.apply(this, arguments); };
      try { const b = [...document.querySelectorAll('[aria-label="Zero and holdover card"] button')].find(x => x.innerText.trim().toLowerCase() === 'save card as a picture'); if (b) b.click(); await new Promise(r => setTimeout(r, 500)); } finally { P.fillText = orig; }
      const c = document.querySelector('[aria-label="Zero and holdover card"] canvas'), g = c.getContext('2d'); g.font = '400 22px sans-serif';
      const last = seen.filter(t => /^Made with Gunsemble/.test(t)).pop() || '';
      return { last, fits: g.measureText(last).width <= c.width - 120 };
    });
    const FOOT = 'Saved on this device only. This build is not one of your saved builds, so it shares one record with all unsaved Winchester XPR builds. To give each gun its own record, save each gun as a build (Save build, at the top of the screen or under More).';
    const VXF = 'Leupold VX-Freedom 3-9x40', PST = 'Vortex Viper PST Gen II 5-25x50 FFP', FMJ = '150 gr FMJ-BT (range)';
    const FOLLOW = 'scope, scope base, scope rings, barrel and muzzle device', FOLLOW_OR = 'scope, scope base, scope rings, barrel or muzzle device';
    const SAME = 'The build on screen has the same ' + FOLLOW + ' as when you recorded, and the same load picked on this card.';
    const OPEN = 'YOUR ZERO | Zeroed (sighted in) at the range? Record it here. Gunsemble will then tell you when the ';

    await page.evaluate(k => localStorage.removeItem(k), K10);
    await page.evaluate(() => window.__gs.gsxStore().setState({ ammoLoad: null }));
    await openFa('winchester-xpr'); await pickChip('.308 Winchester');
    T('with no zero on record, the build summary says nothing about one', (await sum()) === null, await sum());
    // the rifle as listed: neither an optic nor iron sights on the build
    await zeroCard();
    let b = (await blk()) || {};
    T('on a listing that opens with no optic or sights, the card says a record made now cannot follow the sight, and what a press would record',
      b.t === OPEN + 'barrel or muzzle device shown here is not the one you zeroed with, or when another load is picked. | This build has no optic or sights on it, so a record made now cannot follow your sight. Add yours to the build first. | DAY YOU ZEROED | ' + AMMO_FORM() + ' | ' + will(100, 'no sight (none is on the build)', FMJ) + ' | Record my 100 yd zero | ' + FOOT, b);
    await closeCard();
    await setPick('optic', 'ba-op-vxf');
    await zeroCard();
    b = (await blk()) || {};
    T('with a scope on, the card offers to record, names what the record will follow and what a press will record',
      b.t === OPEN + FOLLOW_OR + ' shown here is not the one you zeroed with, or when another load is picked. | DAY YOU ZEROED | ' + AMMO_FORM() + ' | ' + will(100, VXF, FMJ) + ' | Record my 100 yd zero | ' + FOOT &&
      b.rm === null && !b.warn && b.msg === '' && b.msgLive && b.recDesc === 'gsx-zd-will', b);
    T('the day opens on today, the picker runs from 1900 to today, and the box has a label', b.day.v === days.today && b.day.min === '1900-01-01' && b.day.max === days.today && /^day you zeroed$/i.test(b.dayLabel), b);
    T('with nothing to compare yet, the card cites none of the pages on what moves a zero (they come with a difference)', !(await srcHosts('[aria-label="Zero and holdover card"]')).length, await srcHosts('[aria-label="Zero and holdover card"]'));
    // record it, from the keyboard
    await key('#gsx-zd-rec');
    b = (await blk()) || {};
    T('recording it shows the record, that nothing on screen differs, what Gunsemble cannot see, and says so in a live region',
      b.t === 'YOUR ZERO | On record: 100 yd zero, shot ' + nice(days.today) + '. Load picked on the card: ' + FMJ + '. | ' + AMMO_REC() + ' | ' + SAME + ' | ' + CAVEAT + ' | ' + AGAIN + ' | DAY YOU ZEROED | ' + AMMO_FORM() + ' | ' + will(100, VXF, FMJ) +
        ' | Replace with a new 100 yd zero | Remove this record | Recorded: 100 yd zero, shot ' + nice(days.today) + '. | ' + FOOT && b.msg === 'Recorded: 100 yd zero, shot ' + nice(days.today) + '.' && b.msgCol === GREY && !b.warn, b);
    T('focus stays on the button that was pressed, and a Remove button is now there', b.focus === 'gsx-zd-rec' && !!b.rm && !b.rm.off, b);
    let r = (await rec('winchester-xpr')) || {};
    const r0 = JSON.stringify(r);
    T('the record holds the day, the distance, the load and the parts, on this device, with nothing else kept for the gun',
      r0 === JSON.stringify({ zd: { at: days.today, d: 100, cart: '308win', load: '308-150-fmj', ln: FMJ, hold: [
        { k: 'sight', l: 'Scope', id: 'o:ba-op-vxf', n: VXF }, { k: 'seat:scopeBase', l: 'Scope base', id: 'ba-base-factory', n: 'One-piece Picatinny base' },
        { k: 'seat:rings', l: 'Scope rings', id: 'ba-rg-auto', n: 'Rings matched to the scope' }, { k: 'barrel', l: 'Barrel', id: 'ba-bbl-sp-22', n: 'Sporter contour, 22"' }, { k: 'muzzle', l: 'Muzzle device', id: 'none', n: 'none' }] } }), r);
    await key('#gsx-zd-rec');
    b = (await blk()) || {};
    T('pressing Replace with the same setup, day and distance says it is already on record and asks nothing', b.msg === 'This is already on record: 100 yd zero, shot ' + nice(days.today) + '.' && b.msgCol === GREY && b.rec === 'Replace with a new 100 yd zero' && b.keep === null && JSON.stringify(await rec('winchester-xpr')) === r0, b);
    await closeCard();
    let s = await sum();
    T('the build summary then shows the record and the parts it compared, as plain information without the sources',
      !!s && !s.warn && s.info && s.t === 'Zero on record: 100 yd, shot ' + nice(days.today) + ' | Same scope, scope base, scope rings, barrel and muzzle device on screen as recorded, and the same load picked. Gunsemble cannot see the gun itself.' && !(await srcHosts('section[aria-label="Ammo and performance"]')).length, s);
    // another scope in taller rings
    await setPick('optic', 'ba-op-pst'); await setPick('rings', 'ba-rg-high');
    s = await sum();
    T('with another scope in other rings, the summary says what is not the same and what to do, cites the sources, and stays information, not a warning',
      !!s && !s.warn && s.info && s.t === notSame('scope, scope rings', 100) && (await srcHosts('section[aria-label="Ammo and performance"]')).join() === 'silencerco.com,warnescopemounts.com,www.shootingillustrated.com', { s, links: await srcHosts('section[aria-label="Ammo and performance"]') });
    await zeroCard();
    b = (await blk()) || {};
    T('the card lists each difference with the part as it was and as it is now, says such changes can move where shots land, and what to do',
      b.warn && JSON.stringify(b.items) === JSON.stringify(['Scope: was ' + VXF + ', now ' + PST, 'Scope rings: was Rings matched to the scope, now High Picatinny rings']) &&
      b.t.includes(' | The build on screen is not the setup you zeroed with | ') && b.t.includes(' | Changes like these can move where your shots land. ' + CHECK + ' | ') && !/has the same/.test(b.t) && b.msg === '' && b.will === will(100, PST, FMJ), b);
    T('the box cites the three pages on what moves a zero, beside the sentence they back', (await srcHosts('[aria-label="Zero and holdover card"] section[aria-label="Your zero"] .gsx-item.warn')).join() === 'silencerco.com,warnescopemounts.com,www.shootingillustrated.com', await srcHosts('[aria-label="Zero and holdover card"]'));
    // another load on the card
    const loads = await page.$$eval('#gsx-z-load option', os => os.map(o => ({ v: o.value, t: o.innerText.trim() })));
    await page.selectOption('#gsx-z-load', loads[1].v); await page.waitForTimeout(450);
    b = (await blk()) || {};
    T('picking another load on the card adds the load to the differences, and the line above the button names it', b.items.length === 3 && b.items[2] === 'Load picked: was ' + FMJ + ', now ' + loads[1].t && b.will === will(100, PST, loads[1].t), { items: b.items, will: b.will, loads: loads.slice(0, 3) });
    await page.selectOption('#gsx-z-load', loads[0].v); await page.waitForTimeout(450);
    // the card on another zero distance than the record
    await sideChip('200 yd');
    b = (await blk()) || {};
    T('with the card on another zero distance, it says which one the record is for, and the button names the distance it would record',
      b.t.includes(' | This card is showing a 200 yd zero. The record is for 100 yd. | ') && b.rec === 'Replace with a new 200 yd zero' && b.items.length === 2 && b.will === will(200, PST, FMJ), b);
    // a day that cannot be right
    const bad = [];
    for (const d of [days.next, '', '0202-12-06']) { await page.fill('#gsx-zd-day', d); await key('#gsx-zd-rec'); bad.push((await blk()) || {}); }
    T('a day still to come or a year typed short records nothing and says the day cannot be right; with no day it asks for one; both drawn as a warning on the message and the box',
      bad.every((x, i) => x.msg === (i === 1 ? '' : 'That day cannot be right. ') + 'Pick the day you zeroed: today or an earlier day.' && x.msgCol === WARN && x.day.bad === 'true,gsx-zd-msg' && x.day.border === WARN && x.keep === null) && ((await rec('winchester-xpr')).zd || {}).at === days.today && ((await rec('winchester-xpr')).zd || {}).d === 100,
      bad.map(x => [x.msg, x.msgCol, x.day && x.day.bad, x.day && x.day.border]));
    await page.fill('#gsx-zd-day', days.earlier);
    const bTyped = (await blk()) || {};
    T('picking a day takes the warning off the box and the message', bTyped.day.bad === ',' && bTyped.day.border !== WARN && bTyped.msg === '', bTyped.day);
    // with a record on file, the first press asks
    await key('#gsx-zd-rec');
    b = (await blk()) || {};
    T('with a record on file the first press asks first: it says what is replaced by what, as a warning, and nothing is written yet',
      b.msg === 'This replaces your 100 yd zero shot ' + nice(days.today) + ' with a 200 yd zero shot ' + nice(days.earlier) + '. Do it only after you have zeroed the setup shown here at the range. Press Replace it to go on.' &&
      b.msgCol === WARN && b.rec === 'Replace it' && b.keep === 'Keep the record' && b.rm === null && b.will === null && b.focus === 'gsx-zd-rec' && ((await rec('winchester-xpr')).zd || {}).d === 100, b);
    await key('#gsx-zd-keep');
    b = (await blk()) || {};
    T('Keep the record leaves it as it was, says so, and puts focus back on the button beside it',
      b.msg === 'Nothing was changed.' && b.msgCol === GREY && b.rec === 'Replace with a new 200 yd zero' && b.focus === 'gsx-zd-rec' && !!b.rm && ((await rec('winchester-xpr')).zd || {}).d === 100, b);
    // the record changed in another tab while this card asks: the question is dropped and the card shows the record as it now is
    const setZd = (d, at) => aux.evaluate(([k, d, at]) => { const a = JSON.parse(localStorage.getItem(k)); a['winchester-xpr'].zd.d = d; a['winchester-xpr'].zd.at = at; localStorage.setItem(k, JSON.stringify(a)); }, [K10, d, at]);
    await key('#gsx-zd-rec');
    const armedB = ((await blk()) || {}).rec;
    await setZd(300, days.earlier); await page.waitForTimeout(700);
    b = (await blk()) || {};
    T('a record changed in another tab while the card asks drops the question, and the card shows the record as it now is',
      armedB === 'Replace it' && b.msg === '' && b.rec === 'Replace with a new 200 yd zero' && b.keep === null && b.t.includes('On record: 300 yd zero, shot ' + nice(days.earlier) + '.'), { armedB, b });
    await setZd(100, days.today); await page.waitForTimeout(700);
    await key('#gsx-zd-rec'); await key('#gsx-zd-rec');
    b = (await blk()) || {}; r = (await rec('winchester-xpr')) || {};
    T('pressed twice, Replace records the setup on screen, the distance the card is on and the day picked',
      !b.warn && !b.items.length && b.t.includes('On record: 200 yd zero, shot ' + nice(days.earlier) + '. Load picked on the card: ' + FMJ + '. | ' + AMMO_REC() + ' | ' + SAME + ' | ') && !/This card is showing/.test(b.t) &&
      b.msg === 'Recorded: 200 yd zero, shot ' + nice(days.earlier) + '.' && r.zd.at === days.earlier && r.zd.d === 200 && r.zd.hold[0].id === 'o:ba-op-pst' && r.zd.hold[2].id === 'ba-rg-high', { b, r });
    T('the settings of the card and the record are kept side by side, each with its own day', Object.keys(r).sort().join() === 'at,s,zd' && r.at === days.today && JSON.stringify(r.s) === '{"308win|22":{"z":200}}', r);
    let pic = await picture();
    T('the saved picture carries the day of the zero when the card is on the recorded setup and distance', pic.last === 'Made with Gunsemble · ' + days.today + " · owner's record: zeroed " + nice(days.earlier) && pic.fits, pic);
    // Forget my settings leaves the record
    await page.click('[aria-label="Zero and holdover card"] button.gsx-own-forget'); await page.waitForTimeout(450);
    b = (await blk()) || {}; r = (await rec('winchester-xpr')) || {};
    const fg = await page.evaluate(() => { const f = document.querySelector('[aria-label="Zero and holdover card"] button.gsx-own-forget'); return f ? f.getAttribute('aria-disabled') : 'gone'; });
    T('Forget my settings puts the card back on its own figures and keeps the zero on record, and says so',
      (await keptLine()) === 'Forgotten. The card is back on its own figures. Your zero on record is still kept.' && Object.keys(r).join() === 'zd' && r.zd.d === 200 && fg === 'true' && b.t.includes(' | This card is showing a 100 yd zero. The record is for 200 yd. | ') && b.rec === 'Replace with a new 100 yd zero', { kept: await keptLine(), r, fg, b });
    pic = await picture();
    T('and the picture of a card on another distance does not carry the record\'s day', pic.last === 'Made with Gunsemble · ' + days.today, pic);
    await closeCard();
    // after a reload the rifle as listed has no scope on it: not the setup on record
    await reload(); await openFa('winchester-xpr');
    s = await sum();
    T('the record is still there after a reload, and the rifle as listed (no scope on the build) is not the setup on record', !!s && s.t === notSame('sight', 200), s);
    await setPick('optic', 'ba-op-pst'); await setPick('rings', 'ba-rg-high');
    s = await sum();
    T('putting the same scope and rings back on the build matches the record again', !!s && s.t === 'Zero on record: 200 yd, shot ' + nice(days.earlier) + ' | Same scope, scope base, scope rings, barrel and muzzle device on screen as recorded, and the same load picked. Gunsemble cannot see the gun itself.', s);
    // the owner file, and the file it saves
    await page.evaluate(() => { const x = [...document.querySelectorAll('section[aria-label="Ammo and performance"] button')].find(x => x.innerText.trim() === 'Owner file'); if (x) x.click(); }); await page.waitForTimeout(700);
    const of = await page.evaluate(async () => {
      const d = document.querySelector('[aria-label="Owner file"] #gsx-o-zero'), blobs = [], cou = URL.createObjectURL;
      URL.createObjectURL = function (b) { blobs.push(b); return cou.apply(this, arguments); };
      try { const sv = [...document.querySelectorAll('[aria-label="Owner file"] button')].find(x => x.innerText.trim() === 'Save owner file'); if (sv) sv.click(); await new Promise(r => setTimeout(r, 600)); } finally { URL.createObjectURL = cou; }
      const html = blobs.length ? await blobs[blobs.length - 1].text() : '';
      return { dlg: d ? d.innerText.replace(/\n+/g, ' | ').trim() : null, row: (/<tr><th>Zero on record<\/th><td>(.*?)<\/td><\/tr>/.exec(html) || [])[1] || null, n: blobs.length };
    });
    const NOTE = 'Gunsemble had not tied this zero record to one gun when this file was made, so it may be for another Winchester XPR.';
    T('the owner file shows the zero on record, and the file it saves lists the setup it was shot with and that the record was shared by unsaved builds',
      of.dlg === 'ZERO ON RECORD | 200 yd, shot ' + nice(days.earlier) + '. Ammunition you zeroed with: not added (you can add it on the zero card). Load picked on the zero card: ' + FMJ + '. It goes into the owner file when you save it.' &&
      of.row === '200 yd, shot ' + nice(days.earlier) + '. Recorded with: Scope: ' + PST + '; Scope base: One-piece Picatinny base; Scope rings: High Picatinny rings; Barrel: Sporter contour, 22&quot;; Muzzle device: none; Load picked in Gunsemble: ' + FMJ + '. ' + NOTE, of);
    await page.keyboard.press('Escape'); await page.waitForTimeout(400);
    // remove it, from the keyboard
    await zeroCard(); await key('#gsx-zd-rm');
    b = (await blk()) || {};
    // round 14: Remove asks first, as Replace does
    const ASK = 'This removes your 200 yd zero shot ' + nice(days.earlier) + '. Press Remove it to go on.';
    T('Remove asks first: nothing is removed, the message says which zero would go, and the button keeps focus as Remove it, read with the question, with Keep the record beside it and the record button out of the way',
      b.msg === ASK && b.msgCol !== GREY && !!b.rm && b.rm.t === 'Remove it' && b.rm.desc === 'gsx-zd-msg' && b.rmKeep === 'Keep the record' && b.focus === 'gsx-zd-rm' && b.rec === null && b.will === null && !!(await lsGet(K10)), { b, ls: await lsGet(K10) });
    await key('#gsx-zd-rmkeep');
    b = (await blk()) || {};
    T('Keep the record changes nothing, says so, and puts focus back on Remove this record',
      b.msg === 'Nothing was changed.' && !!b.rm && b.rm.t === 'Remove this record' && !b.rm.desc && b.rmKeep === null && b.focus === 'gsx-zd-rm' && !!b.rec && !!(await lsGet(K10)), b);
    await key('#gsx-zd-rm'); await key('#gsx-zd-rm');
    b = (await blk()) || {};
    T('pressed twice, Remove takes the record off the device, says a backup file can bring it back, and the card offers to record again; the button stays, greyed out, with focus on it',
      b.t.startsWith(OPEN) && b.msg === 'Record removed. If a backup file you saved has it, Back up or restore in the Owner file can bring it back.' && !!b.rm && b.rm.off && b.rm.t === 'Remove this record' && b.focus === 'gsx-zd-rm' && b.rec === 'Record my 100 yd zero' && (await lsGet(K10)) === null, { b, ls: await lsGet(K10) });
    await page.keyboard.press('Enter'); await page.waitForTimeout(300);
    T('pressing the greyed-out button again does nothing', (((await blk()) || {}).msg) === 'Record removed. If a backup file you saved has it, Back up or restore in the Owner file can bring it back.' && (await lsGet(K10)) === null, await blk());
    // a browser that keeps nothing
    await page.evaluate(() => { window.__gsxSetItem = Storage.prototype.setItem; Storage.prototype.setItem = function () { throw new Error('blocked'); }; });
    let blocked = {};
    try { await key('#gsx-zd-rec'); blocked = (await blk()) || {}; }
    finally { await page.evaluate(() => { Storage.prototype.setItem = window.__gsxSetItem; delete window.__gsxSetItem; }); }
    T('when the browser will not keep the record, the card says so as a warning and shows none', blocked.msg === 'This browser is not letting Gunsemble save the record.' && blocked.msgCol === WARN && blocked.rec === 'Record my 100 yd zero' && blocked.t.startsWith(OPEN) && (await lsGet(K10)) === null, blocked);
    await closeCard();
    T('with the record gone, the build summary says nothing about one', (await sum()) === null, await sum());
    // a record made on another load than the first listed: Forget then puts the card on the first, and says so
    await zeroCard();
    await page.selectOption('#gsx-z-load', loads[1].v); await page.waitForTimeout(450);
    await key('#gsx-zd-rec');
    await page.click('[aria-label="Zero and holdover card"] button.gsx-own-forget'); await page.waitForTimeout(450);
    b = (await blk()) || {};
    T('Forget after a zero recorded with another load says the card is back on the first load listed, and the record then differs in its load',
      (await keptLine()) === 'Forgotten. The card is back on its own figures. They use the first load listed, not the load picked for your zero on record. Your zero on record is still kept.' && JSON.stringify(b.items) === JSON.stringify(['Load picked: was ' + loads[1].t + ', now ' + FMJ]), { kept: await keptLine(), items: b.items });
    await key('#gsx-zd-rec'); await key('#gsx-zd-rec');
    T('and the next Record leaves no stale "Forgotten" line', /^What you set on this card is saved on this device only/.test(await keptLine()), await keptLine());
    await closeCard();
    // the rifle as listed again (no sight): a record made so cannot follow a sight, and says so on the card and in the summary
    await page.evaluate(k => localStorage.removeItem(k), K10);
    await setPick('optic', null);
    await zeroCard(); await key('#gsx-zd-rec');
    b = (await blk()) || {};
    T('recorded with no sight on the build, the card keeps saying the record cannot follow a sight, and does not name one',
      b.t.startsWith('YOUR ZERO | On record: 100 yd zero, shot ' + nice(days.today) + '. Load picked on the card: ' + FMJ + '. | ' + AMMO_REC() + ' | The build on screen has the same barrel and muzzle device as when you recorded, and the same load picked on this card. | ' + CAVEAT +
        ' | This record was made with no optic or sights on the build, so it cannot follow your sight. Add yours to the build and record again. | '), b);
    await closeCard();
    s = await sum();
    T('the summary says so too', !!s && s.t === 'Zero on record: 100 yd, shot ' + nice(days.today) + ' | Same barrel and muzzle device on screen as recorded, and the same load picked; no sight was on the build when you recorded. Gunsemble cannot see the gun itself.', s);
    await setPick('optic', 'ba-op-vxf');
    await zeroCard();
    b = (await blk()) || {};
    T('with a scope added later, the card names it as the difference and says how to record it if it is the one zeroed',
      JSON.stringify(b.items) === JSON.stringify(['Sight: was none on the build, now ' + VXF]) && b.t.includes(' | This record was made with no sight on the build. If the sight shown here is the one you zeroed with, record again and pick the day you zeroed. | '), b);
    await closeCard();
    // a record dated ahead of the device's clock (set back since it was made): not shown, and Forget my settings keeps it
    const ahead = await page.evaluate(([k, d]) => { const a = JSON.parse(localStorage.getItem(k) || '{}'); return Object.assign({}, a['winchester-xpr'].zd, { at: d }); }, [K10, days.ahead]);
    await aux.evaluate(([k, today, zd]) => { const a = JSON.parse(localStorage.getItem(k) || '{}'); a['winchester-xpr'] = { at: today, s: { '308win|22': { z: 200 } }, zd }; localStorage.setItem(k, JSON.stringify(a)); }, [K10, days.today, ahead]);
    await page.waitForTimeout(700);
    await zeroCard();
    b = (await blk()) || {}; const sAhead = await sum();
    await page.click('[aria-label="Zero and holdover card"] button.gsx-own-forget'); await page.waitForTimeout(450);
    T('a record dated ahead of the device\'s clock is not shown, and Forget my settings keeps it as it was',
      b.t.startsWith(OPEN) && sAhead === null && /^Forgotten\./.test(await keptLine()) && JSON.stringify((await kept10())['winchester-xpr']) === JSON.stringify({ zd: ahead }), { t: b.t, sAhead, kept: await keptLine(), rec: (await kept10())['winchester-xpr'] });
    await closeCard();
    await page.evaluate(k => localStorage.removeItem(k), K10);
    await page.evaluate(() => localStorage.setItem('gunsemble:cartridge-picks', '{}'));
    await page.evaluate(() => window.__gs.gsxStore().setState({ ammoLoad: null }));
  } catch (e) { all.push({ g: 'zd', name: 'zd checks ran', ok: false, got: String(e).slice(0, 300) }); }

  // helpers for zd2 and zd3, which open platforms with no listing
  const zd2Helpers = blk => {
    const plat = async id => { await page.evaluate(async i => { await window.__gs.ue.getState().openPlatform(i); }, id); await page.waitForTimeout(1300); await openSummary(); };
    const clear = () => page.evaluate(k => localStorage.removeItem(k), K10);
    const stored = async gun => ((await kept10())[gun] || {}).zd || null;
    const cart = async k => { if (await page.$('#gsx-cart-pick')) { await page.selectOption('#gsx-cart-pick', k); await page.waitForTimeout(600); } };
    const nudge = async n => { await page.evaluate(n => { const st = window.__gs.ue.getState(); for (let i = 0; i < Math.abs(n); i++) st.nudge('optic', n > 0 ? 1 : -1); }, n); await page.waitForTimeout(450); };
    const opticAt = () => page.evaluate(() => { const st = window.__gs.ue.getState(), p = (st.assembly.parts || []).filter(x => x.slot === 'optic' && x.travel)[0]; return { off: (st.build.offsets || {}).optic || 0, travel: p ? p.travel : null }; });
    // presses Record (twice where a record is on file: the first press only asks)
    const record = async presses => { await zeroCard(); for (let i = 0; i < (presses || 1); i++) await page.focus('#gsx-zd-rec').then(() => page.keyboard.press('Enter')).then(() => page.waitForTimeout(450)); const b = (await blk()) || {}; await closeCard(); return b; };
    const tidy = async () => { await clear(); await page.evaluate(() => localStorage.setItem('gunsemble:cartridge-picks', '{}')); await page.evaluate(() => window.__gs.gsxStore().setState({ ammoLoad: null })); };
    return { plat, clear, stored, cart, nudge, opticAt, record, tidy };
  };
  if (run('zd2')) try {
    const T = (name, cond, info) => all.push({ g: 'zd2', name, ok: !!cond, got: cond ? undefined : info });
    const { nice, blk, sum, key, days: dayList, srcHosts, CHECK, notSame } = zdHelpers();
    const { plat, clear, stored, cart, nudge, opticAt, record, tidy } = zd2Helpers(blk);
    const days = await dayList();
    // an AR with no listing: the record is filed under the platform; the optic slid along its rail is followed
    await clear(); await plat('ar15');
    let b = await record(), z = await stored('ar15');
    const zcAr = z ? z.d : null;
    T('a build with no listing says its record is for every such build of the platform, and follows the optic, barrel, muzzle device and load',
      b.t.endsWith('Saved on this device only. This build is not one of your saved builds, so it shares one record with all unsaved AR-15 rifle builds that have no firearm listing. To give each gun its own record, save each gun as a build (Save build, at the top of the screen or under More).') && b.t.includes('The build on screen has the same optic, barrel and muzzle device as when you recorded, and the same load picked on this card.') && !!z && z.hold.map(e => e.k).join() === 'sight,barrel,muzzle', { b, z });
    await nudge(-3);
    let s = await sum();
    T('sliding the optic 3 rail slots back is a difference of its own, with no sources (no source read says what that does to a zero)', !!s && s.t === notSame('optic position', zcAr) && !(await srcHosts('section[aria-label="Ammo and performance"]')).length, s);
    await zeroCard(); b = (await blk()) || {};
    T('the card counts the slots and asks for a check, without saying such a change moves the shots',
      JSON.stringify(b.items) === JSON.stringify(['Optic position: 3 rail slots further back than when you recorded']) && b.t.includes(' | ' + CHECK + ' | ') && !/Changes like these/.test(b.t), b);
    await key('#gsx-zd-rec'); await key('#gsx-zd-rec');
    z = await stored('ar15'); await closeCard();
    T('recorded there, the record keeps the place with the optic', !!z && JSON.stringify(z.hold[0]) === JSON.stringify({ k: 'sight', l: 'Optic', id: 'o:op-510c', n: 'Holosun HS510C', o: -3 }), z && z.hold[0]);
    await nudge(5); const s5 = await sum(); await nudge(-5); const sBack = await sum();
    T('slid away from there it differs, slid back it matches again', !!s5 && s5.t === notSame('optic position', zcAr) && !!sBack && /^Zero on record: /.test(sBack.t), [s5, sBack]);
    T('the setup line of the saved owner file says where on the rail the optic was',
      /^Optic: Holosun HS510C \(3 rail slots back from where the build first puts it\); /.test(await page.evaluate(() => { const g = window.__gs, t = g.o2.t, st = g.ue.getState(), x = t.zdFor(st.def, st.build); return x ? t.zdSetup(x.zd) : ''; })), null);
    await setPick('optic', null);
    s = await sum();
    T('taking the optic off an AR leaves its iron sights: the summary names the sight as what differs', !!s && s.t === notSame('sight', zcAr), s);
    b = await record(2); z = await stored('ar15');
    T('recorded with iron sights, the record follows the handguard their front sight clamps to', !!z && z.hold.map(e => e.k).join() === 'sight,seat:handguard,barrel,muzzle' && b.t.includes('The build on screen has the same iron sights, handguard, barrel and muzzle device as when you recorded, and the same load picked on this card.'), { z, t: b.t });
    // a carbine: slid forward, the optic stands on the handguard's rail, so the handguard is followed
    await clear(); await plat('pcc');
    await setPick('handguard', 'pc-hg-cap');
    const tr = await opticAt();
    await nudge(tr.travel ? tr.travel.max : 0);
    const at = await opticAt();
    b = await record(); z = await stored('pcc');
    T('on a carbine with the optic slid to the front of its rail, the record follows the handguard under it', at.off > 0 && !!z && z.hold.map(e => e.k).join() === 'sight,seat:handguard,barrel,muzzle' && z.hold[0].o === at.off, { at, z });
    await setPick('handguard', 'pc-hg-long'); const sLong = await sum();
    await setPick('handguard', 'pc-hg-cap'); const sCap = await sum();
    T('another handguard is then a difference, and the same one matches again', !!sLong && sLong.t === notSame('handguard', z.d) && !!sCap && /^Zero on record: /.test(sCap.t), [sLong, sCap]);
    // a revolver: the frame under the optic mount is followed
    await clear(); await plat('revolver');
    await setPick('opticMount', 'rv-om-strap'); await setPick('optic', 'po-507c');
    if (!(await page.$('section[aria-label="Ammo and performance"] button.gsx-btn.p'))) await cart('357mag');
    await record(); z = await stored('revolver');
    T('on a revolver the record follows the optic, its mount, the frame and the barrel', !!z && z.hold.map(e => e.k).join() === 'sight,seat:opticMount,seat:frame,barrel', z && z.hold.map(e => e.k));
    await setPick('frame', 'rv-frame-large'); s = await sum();
    T('another frame is a difference', !!s && s.t === notSame('frame', z.d), s);
    // with iron sights: an optic mount on the top strap takes the place of an adjustable rear sight, not of a fixed one
    await clear(); await setPick('optic', null); await setPick('opticMount', null); await setPick('frame', 'rv-frame-medium'); await setPick('sights', 'rv-sight-red');
    await record(); z = await stored('revolver');
    await setPick('opticMount', 'rv-om-strap'); const sAdj = await sum(); await setPick('opticMount', null);
    await clear(); await setPick('sights', 'rv-sight-fixed');
    await record(); const zFix = await stored('revolver');
    await setPick('opticMount', 'rv-om-strap'); const mFix = await page.evaluate(() => window.__gs.ue.getState().build.picks.opticMount || null); await setPick('opticMount', null);
    T('with an adjustable rear sight the record follows the optic mount that would take its place, and a mount put on is a difference; a record with a fixed rear sight (which takes no mount) does not name one',
      !!z && z.hold.map(e => e.k).join() === 'sight,seat:opticMount,seat:frame,barrel' && !!sAdj && sAdj.t === notSame('optic mount', z.d) && !!zFix && zFix.hold.map(e => e.k).join() === 'sight,seat:frame,barrel' && mFix === null,
      { z: z && z.hold.map(e => e.k), sAdj, zFix: zFix && zFix.hold.map(e => e.k), mFix });
    // a lever gun: the receiver is followed
    await clear(); await plat('lever'); await cart('4570');
    await record(); z = await stored('lever');
    await setPick('receiver', 'lv-rcv-large-brass'); s = await sum();
    T('on a lever gun the record follows the receiver, and another receiver is a difference', !!z && z.hold.map(e => e.k).join() === 'sight,seat:receiver,barrel,muzzle' && !!s && s.t === notSame('receiver', z.d), { z: z && z.hold.map(e => e.k), s });
    // a pump shotgun with a barrel that takes choke tubes, and a red dot on a receiver rail
    await clear(); await plat('shotgun');
    await setPick('barrel', 'sg-bbl-28vr'); await setPick('opticMount', 'sg-om-rail'); await setPick('optic', 'op-510c'); await cart('12ga');
    b = await record(); z = await stored('shotgun');
    T('on a pump shotgun the record follows the optic, its mount, the barrel and the choke tube', !!z && z.hold.map(e => e.k).join() === 'sight,seat:opticMount,barrel,choke' && b.t.includes('The build on screen has the same optic, optic mount, barrel and choke tube as when you recorded, and the same load picked on this card.'), { z: z && z.hold, t: b.t });
    await setPick('choke', 'sx-moss-accu-choke-full');
    s = await sum();
    T('a choke tube screwed in is a difference, and the summary cites the page on choke tubes and point of impact', !!s && s.t === notSame('choke tube', z.d) && (await srcHosts('section[aria-label="Ammo and performance"]')).join() === 'www.fieldandstream.com', { s, links: await srcHosts('section[aria-label="Ammo and performance"]') });
    await zeroCard(); b = (await blk()) || {};
    // (since round 13 the line on the ammunition a zero was shot with cites the page on other ammunition, beside it)
    const cardHosts = await srcHosts('[aria-label="Zero and holdover card"] section[aria-label="Your zero"] .gsx-item.warn'), amHosts = await srcHosts('#gsx-zd-amrow');
    T('the card names the choke tube as it was and as it is, and cites the page on choke tubes beside it (not the pages on other parts)', b.items.length === 1 && /^Choke tube: was none, now \S/.test(b.items[0]) && cardHosts.join() === 'www.fieldandstream.com' && amHosts.join() === 'www.shootingillustrated.com', { items: b.items, cardHosts, amHosts });
    await closeCard();
    // the optic taken off: only the bead is left, the zero card cannot open, and the record is still within reach
    await setPick('choke', null); await setPick('optic', null);
    s = await sum();
    const rmBtn = await page.$('#gsx-zd-sum-rm');
    T('with only the bead left the summary still shows the record, says the sight is not the same and that a bead has no zero to set, cites nothing, and offers Remove',
      !!s && s.t === 'This build is not the setup you zeroed with | Not the same: sight. The sight on this build is a bead, which has no zero to set. | Remove this record' && !!rmBtn && !(await srcHosts('section[aria-label="Ammo and performance"]')).length, s);
    // round 14: Remove asks first there too
    await key('#gsx-zd-sum-rm');
    s = await sum();
    let foc = await page.evaluate(() => [document.activeElement && document.activeElement.id, document.querySelector('#gsx-zd-sum-rm').getAttribute('aria-describedby')].join());
    T('Remove there asks first: nothing is removed, the live region says which zero would go, and the button keeps focus as Remove it, with Keep the record beside it',
      !!s && /\| Remove it \| Keep the record \| This removes your 50 yd zero shot [^|]+\. Press Remove it to go on\.$/.test(s.t) && foc === 'gsx-zd-sum-rm,gsx-zd-sum-msg' && !!(await stored('shotgun')), { s, foc });
    await key('#gsx-zd-sum-keep');
    s = await sum();
    foc = await page.evaluate(() => document.activeElement && document.activeElement.id);
    T('Keep the record there changes nothing, says so, and puts focus back on Remove this record',
      !!s && / \| Remove this record \| Nothing was changed\.$/.test(s.t) && foc === 'gsx-zd-sum-rm' && !(await page.$('#gsx-zd-sum-keep')) && !!(await stored('shotgun')), { s, foc });
    await key('#gsx-zd-sum-rm'); await key('#gsx-zd-sum-rm');
    s = await sum();
    foc = await page.evaluate(() => document.activeElement && document.activeElement.id);
    T('pressed twice, Remove there takes the record off, says so in a live region, and keeps focus on the greyed-out button', !!s && s.t === 'No zero on record | The record shared by all unsaved 12 gauge shotgun builds that have no firearm listing was removed. | Remove this record | ' + 'Record removed. If a backup file you saved has it, Back up or restore in the Owner file can bring it back.' && foc === 'gsx-zd-sum-rm' &&
      (await page.evaluate(() => [document.querySelector('#gsx-zd-sum-rm').getAttribute('aria-disabled'), document.querySelector('#gsx-zd-sum-msg').getAttribute('role')].join())) === 'true,status' && !(await stored('shotgun')), { s, foc });
    await tidy();
  } catch (e) { all.push({ g: 'zd2', name: 'zd2 checks ran', ok: false, got: String(e).slice(0, 300) }); }

  if (run('zd3')) try {
    const T = (name, cond, info) => all.push({ g: 'zd3', name, ok: !!cond, got: cond ? undefined : info });
    const { blk, sum, key, notSame } = zdHelpers();
    const { plat, clear, stored, cart, record, tidy } = zd2Helpers(blk);
    let b, s, z;
    // an over/under: the choke tubes are followed; the action drawn open is not a change of setup
    await clear(); await plat('breakaction');
    await setPick('optic', 'po-507c'); await cart('12ga');
    await record(); z = await stored('breakaction');
    await setPick('action', 'ou-act-open'); const sOpen = await sum(); await setPick('action', 'ou-act-closed');
    await setPick('chokes', 'ou-ck-briley'); s = await sum();
    T('on an over/under the record follows the rib-mounted dot, the barrel set and the choke tubes; the action drawn open is no difference, other tubes are',
      !!z && z.hold.map(e => e.k).join() === 'sight,barrel,choke' && !!sOpen && /^Zero on record: /.test(sOpen.t) && !!s && s.t === notSame('choke tubes', z.d), { z: z && z.hold.map(e => e.k), sOpen, s });
    // a record edited by hand, with part kinds named like Object.prototype members and such a cartridge key
    await clear(); await plat('ar15');
    b = await record();
    await page.evaluate(k => { const a = JSON.parse(localStorage.getItem(k)); a.ar15.zd.hold.push({ k: '__proto__', l: 'X', id: 'x', n: 'x' }, { k: 'constructor', l: 'X', id: 'x', n: 'x' }); a.ar15.zd.cart = 'constructor'; localStorage.setItem(k, JSON.stringify(a)); }, K10);
    await plat('pistol'); await plat('ar15');
    s = await sum();
    const len = await page.evaluate(() => document.body.innerText.length);
    T('a record edited by hand does not break the page: unknown kinds are left out and the odd cartridge reads as another load', !!s && /^This build is not the setup you zeroed with \| Not the same: load picked\. /.test(s.t) && len > 2000, { s, len });
    // a record edited by hand to hold another set of parts: only what both hold is called the same, by the names on screen
    await clear(); await plat('ar15');
    await record();
    await page.evaluate(k => { const a = JSON.parse(localStorage.getItem(k)), h = a.ar15.zd.hold; a.ar15.zd.hold = [h[0], Object.assign({}, h[1], { l: 'Tube' }), { k: 'seat:frame', l: 'Frame', id: 'f1', n: 'Some frame' }]; localStorage.setItem(k, JSON.stringify(a)); }, K10);
    await plat('pistol'); await plat('ar15');
    s = await sum();
    await zeroCard(); await key('#gsx-zd-rec'); b = (await blk()) || {}; await closeCard();
    T('a record edited by hand to hold other kinds of part: the summary calls the same only what both hold, by the names on screen, and Record asks before replacing it',
      !!s && /^Zero on record: \d+ yd, shot [^|]+ \| Same optic and barrel on screen as recorded, and the same load picked\. Gunsemble cannot see the gun itself\.$/.test(s.t) && /^This replaces your \d+ yd zero shot /.test(b.msg || ''), { s, msg: b.msg });
    // a cartridge pick edited by hand to name no cartridge is not used
    await page.evaluate(() => { localStorage.setItem('gunsemble:cartridge-picks', JSON.stringify({ bolt: 'constructor' })); window.__gs.gsxStore().setState({ cartPick: null }); });
    await plat('bolt');
    const chH = await page.evaluate(() => { const g = window.__gs, st = g.ue.getState(), c = g.o2.t.chamber(st.def, st.build); return { key: c.key, from: c.from }; });
    const lenH = await page.evaluate(() => document.body.innerText.length);
    T('a cartridge pick edited by hand to name no cartridge is not used, and the page still draws', chH.key !== 'constructor' && chH.from !== 'owner' && lenH > 2000, { chH, lenH });
    await tidy();
  } catch (e) { all.push({ g: 'zd3', name: 'zd3 checks ran', ok: false, got: String(e).slice(0, 300) }); }

  // ---------------------------------------------------------------- the parts a zero record follows, against the 3D model (round 11)
  // Their own groups. "seat" (about two minutes): on each of the 14 platforms, with a red dot (and a scope or other
  // magnified optic where the platform offers one), from the build as it opens and from each option of the part the
  // optic mounts on, every other slot is changed one option at a time. Whenever the 3D model then draws the optic
  // somewhere else (the middle of its glass more than 0.5 mm higher or lower, more than 2 mm along the bore, or not
  // drawn at all), the record's part list must report a difference. An optic counts as placed only when the model
  // stands it on something (an optic with nothing to stand on is left on the bore line). The over/under's Action slot
  // only draws the gun open or closed, so it is not changed here (irons2 checks that it is not reported). "seat2" (about two
  // minutes): the same sweep with the optic slid to each end of its rail, and builds with many slots set at random,
  // where any two builds the record cannot tell apart must have the optic in the same place. "seat3" (the long guns
  // and the revolver) and "seat4" (the pistols), about a minute and a half each: the sweep once from each option of
  // the part the optic mounts on (mounts, rails, bases, plates, slides).
  const seatSweep = (id, kind, mount, end) => page.evaluate(async ([id, kind, mount, end]) => {
    const g = window.__gs, t = g.o2.t, st = () => g.ue.getState();
    await st().openPlatform(id);
    await new Promise(r => setTimeout(r, 500));
    if (!st().def || st().def.id !== id) return { err: 'not opened' };
    const def = st().def, slot = k => def.slots.find(s => s.id === k);
    const norm = p => JSON.stringify(Object.keys(p).filter(k => p[k] != null).sort().map(k => [k, p[k]]));
    const optic = () => ((st().assembly || {}).parts || []).filter(p => p.slot === 'optic' && p.at && isFinite(p.at[1]))[0];
    const pos = window.__gsxWhere;
    const os = slot('optic'); if (!os) return { err: 'no optic slot' };
    const tags = o => o.tags || [], kinds = { dot: o => tags(o).includes('dot'), scope: o => tags(o).includes('scope'), magnified: o => tags(o).includes('magnified') && !tags(o).includes('scope'), first: () => true };
    const want = os.options.filter(kinds[kind])[0];
    if (!want) return { none: true };
    if (mount) st().setPick(mount[0], mount[1]);
    st().setPick('optic', want.id);
    if (!pos()) {
      // a mount or an optic-cut part where the platform needs one (with the given mount kept)
      const cands = ['opticMount', 'rail', 'slide', 'handguard', 'scopeBase'].filter(k => slot(k) && !(mount && mount[0] === k));
      outer: for (const k of cands) for (const o of slot(k).options) { st().setPick(k, o.id); if (mount) st().setPick(mount[0], mount[1]); st().setPick('optic', want.id); if (pos()) break outer; }
    }
    if (!pos() || st().build.picks.optic !== want.id || (mount && st().build.picks[mount[0]] !== mount[1])) return { skip: true };
    if (end) {
      // slide the optic to one end of its rail
      const tr = optic().travel; if (!tr) return { skip: true, still: true };
      const goal = end === 'min' ? tr.min : tr.max;
      for (let i = 0; i < 80 && (st().build.offsets || {}).optic !== goal; i++) st().nudge('optic', goal > ((st().build.offsets || {}).optic || 0) ? 1 : -1);
      if (((st().build.offsets || {}).optic || 0) !== goal || !pos()) return { err: 'could not slide the optic to ' + goal };
    }
    const base = { pos: pos(), picks: Object.assign({}, st().build.picks), key: norm(st().build.picks), off: (st().build.offsets || {}).optic || 0, code: st().code(), hold: t.zdHold(st().def, st().build) };
    const restore = async () => {
      for (let pass = 0; pass < 4 && norm(st().build.picks) !== base.key; pass++)
        Object.keys(Object.assign({}, base.picks, st().build.picks)).forEach(k => { if ((st().build.picks[k] || null) !== (base.picks[k] || null)) st().setPick(k, base.picks[k] || null); });
      if (norm(st().build.picks) === base.key && ((st().build.offsets || {}).optic || 0) === base.off) return 0;
      await st().openCode(base.code); // the app's own rules would not let the picks go back one by one
      return norm(st().build.picks) === base.key ? 1 : 2;
    };
    const rec = { cart: 'x', load: 'y', ln: 'l', hold: base.hold };
    let n = 0, moved = 0, reopened = 0, lost = 0; const bad = [], movers = {};
    for (const sl of def.slots) {
      if (sl.id === 'optic') continue; // another optic is always a difference: its own entry says so
      if (id === 'breakaction' && sl.id === 'action') continue; // the gun drawn open or closed, not a part (irons2 checks it is not reported)
      const opts = sl.options.map(o => o.id).concat(sl.optional ? [null] : []);
      for (const oid of opts) {
        if ((base.picks[sl.id] || null) === oid) continue;
        st().setPick(sl.id, oid); n++;
        const p = pos(), diff = t.zdDiff(rec, { cart: 'x', load: 'y', ln: 'l', hold: t.zdHold(st().def, st().build) });
        const mv = !p || Math.abs(p[1] - base.pos[1]) > 0.5 || Math.abs(p[0] - base.pos[0]) > 2;
        if (mv) { moved++; movers[sl.id] = 1; }
        if (mv && !diff.length) bad.push(sl.id + '=' + oid + ': optic ' + JSON.stringify(base.pos) + ' -> ' + JSON.stringify(p));
        const r = await restore(); if (r === 1) reopened++; if (r === 2) lost++;
      }
    }
    return { optic: want.id, off: base.off, keys: base.hold.map(e => e.k), labels: base.hold.map(e => e.l), names: base.hold.map(e => e.n), n, moved, movers: Object.keys(movers), bad, reopened, lost };
  }, [id, kind, mount, end]);
  const SEAT_PLATS = ['ar15', 'ak', 'bolt', 'lever', 'rimfire', 'classic', 'shotgun', 'breakaction', 'pcc', 'bullpup', 'm1911', 'revolver', 'pistol', 'hammer'];
  // Where the 3D model draws the optic: the middle of its glass (the part's place plus the middle of the glass in the
  // part's own shape), in mm, or null when no optic is picked or it is not placed. A part placed on the bore line
  // has nothing to stand on, except on the over/under, whose rib-mounted dot carries its place in its own shape.
  const seatWhereInstall = () => page.evaluate(() => {
    const cache = new WeakMap();
    window.__gsxWhere = () => {
      const st = window.__gs.ue.getState();
      const p = ((st.assembly || {}).parts || []).filter(x => x.slot === 'optic' && x.at && isFinite(x.at[1]))[0];
      if (!p || !st.build.picks.optic) return null;
      if (!(Math.abs(p.at[1]) >= 1) && st.def.id !== 'breakaction') return null;
      const items = (p.geo || []).filter(it => it && it.geo && it.geo.attributes && it.geo.attributes.position), glass = items.filter(it => it.mat === 'glass'), use = glass.length ? glass : items;
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      use.forEach(it => { let b = cache.get(it.geo); if (!b) { it.geo.computeBoundingBox(); const bb = it.geo.boundingBox; b = [bb.min.x, bb.max.x, bb.min.y, bb.max.y]; cache.set(it.geo, b); } x0 = Math.min(x0, b[0]); x1 = Math.max(x1, b[1]); y0 = Math.min(y0, b[2]); y1 = Math.max(y1, b[3]); });
      const cx = x1 >= x0 ? (x0 + x1) / 2 : 0, cy = y1 >= y0 ? (y0 + y1) / 2 : 0, y = p.at[1] + cy;
      return Math.abs(y) >= 1 ? [Math.round((p.at[0] + cx) * 10) / 10, Math.round(y * 10) / 10] : null;
    };
  });
  // the part each platform's optic mounts on, where it has one: the sweep starts once from each of its options
  const SEAT_MOUNT = { ak: 'opticMount', bolt: 'scopeBase', lever: 'rail', rimfire: 'rail', classic: 'opticMount', shotgun: 'opticMount', revolver: 'opticMount', m1911: 'opticPlate', pistol: 'slide', hammer: 'slide' };
  // ---------------------------------------------------------------- round 12: a record for each saved build
  // Which saved build is on screen (link), and the records kept with it on the zero card, in the build summary and
  // in the owner file (link2). Each group puts back what it found on the device.
  const linkHelpers = () => {
    // the saved build on screen: its name, then " =" when the build is only the same as it (not opened, saved or
    // picked here) and " *" when the build on screen has changes not saved; "amb: A | B" when it is the same as two
    // or more saved builds and none is picked
    const S = () => page.evaluate(() => { const s = window.__gs.o2.t.savedOnScreen(); return !s ? null : s.amb ? 'amb: ' + s.amb.map(x => x.label).join(' | ') : s.name + (s.pin ? '' : ' =') + (s.exact ? '' : ' *'); });
    const act = async (f, a, ms) => { await page.evaluate(f, a); await page.waitForTimeout(ms == null ? 1200 : ms); };
    const save = name => act(n => { window.__gs.Sf.getState().save(n, undefined, 'owned'); }, name, 400);
    const ids = () => page.evaluate(() => Object.fromEntries(window.__gs.Sf.getState().builds.map(b => [b.name, b.id])));
    const restore = async name => { const m = await ids(); await act(async id => { await window.__gs.Sf.getState().restore(id); }, m[name], 1600); await openSummary(); };
    const pick = (slot, id) => act(([a, b]) => window.__gs.ue.getState().setPick(a, b), [slot, id], 900);
    const KEYS = ['gunsemble:zero-records', 'gunsemble:zero-setup', 'gunsemble:owner-records', 'gunsemble:records-missing'];
    const stash = () => page.evaluate(K => Object.fromEntries(K.map(k => [k, localStorage.getItem(k)])), KEYS);
    const clearLib = async () => { await page.evaluate(K => { const S = window.__gs.Sf.getState(); S.builds.slice().forEach(b => S.remove(b.id)); K.forEach(k => localStorage.removeItem(k)); sessionStorage.removeItem('gunsemble:saved-on-screen'); }, KEYS); await page.waitForTimeout(300); };
    const unstash = async o => { await clearLib(); await page.evaluate(o => { Object.keys(o).forEach(k => { if (o[k] == null) localStorage.removeItem(k); else localStorage.setItem(k, o[k]); }); }, o); };
    const ZDB = () => page.evaluate(() => JSON.parse(localStorage.getItem('gunsemble:zero-records') || '{}'));
    const OWN = () => page.evaluate(() => JSON.parse(localStorage.getItem('gunsemble:owner-records') || '{}'));
    const gunRec = g => page.evaluate(g => { const o = JSON.parse(localStorage.getItem('gunsemble:zero-setup') || '{}'); return (o[g] && o[g].zd) || null; }, g);
    const code = () => page.evaluate(() => window.__gs.ue.getState().code());
    const recKey = () => page.evaluate(() => { const s = window.__gs.ue.getState(); return window.__gs.o2.t.ownRecKey(s.def, s.build); });
    return { S, act, save, ids, restore, pick, stash, clearLib, unstash, ZDB, OWN, gunRec, code, recKey };
  };
  const XPR = 'winchester-xpr';
  if (run('link')) try {
    const T = (name, cond, info) => all.push({ g: 'link', name, ok: !!cond, got: cond ? undefined : info });
    const { S, act, save, ids, restore, pick, stash, clearLib, unstash, ZDB, OWN, code } = linkHelpers();
    const kept = await stash();
    try {
      await clearLib();
      await openFa(XPR);
      T('with nothing saved, no saved build is on screen', (await S()) === null, await S());
      await save('Deer rifle');
      T('saving the build on screen makes it the saved build on screen', (await S()) === 'Deer rifle', await S());
      await pick('optic', 'ba-op-pst');
      T('changing a part keeps it, as that saved build with changes not saved', (await S()) === 'Deer rifle *', await S());
      await save('Range rifle');
      T('saving it under another name makes the new saved build the one on screen', (await S()) === 'Range rifle', await S());
      await restore('Deer rifle');
      await pick('optic', 'ba-op-pst');
      T('a part change that makes a saved build that was opened the same as another saved build keeps the one opened, with changes', (await S()) === 'Deer rifle *', await S());
      await openFa(XPR);
      T('the model opened again from the catalog is the same as the first saved build: that one, as the same only', (await S()) === 'Deer rifle =', await S());
      await pick('optic', 'ba-op-pst');
      T('being the same follows the build: with the scope the second saved build has, it is that one', (await S()) === 'Range rifle =', await S());
      await pick('rings', 'ba-rg-high');
      T('changed again, it is the same as no saved build: none', (await S()) === null, await S());
      await openFa('glock-19-gen5-mos');
      T('opening another gun: no saved build on screen', (await S()) === null, await S());
      await restore('Deer rifle');
      T('opening a saved build from the library makes it the one on screen', (await S()) === 'Deer rifle', await S());
      // two saved builds with the same code: the one opened from the library is the one on screen
      const m0 = await ids();
      await act(id => { window.__gs.Sf.getState().duplicate(id); }, m0['Deer rifle'], 400);
      T('a copy made in the library leaves the saved build on screen as it was', (await S()) === 'Deer rifle', await S());
      await restore('Deer rifle copy');
      T('opening the copy from the library makes the copy the one on screen, though both have the same code', (await S()) === 'Deer rifle copy', await S());
      await act(() => window.__gs.ue.getState().resetBuild(), null, 900);
      T('Reset gives the factory build, which both have: the copy, already on screen, stays', (await S()) === 'Deer rifle copy', await S());
      await restore('Deer rifle');
      T('opening the first one again makes it the one on screen', (await S()) === 'Deer rifle', await S());
      // a build code that no saved build has (a shared link) is not a saved build, even for the same gun
      await act(async () => { await window.__gs.ue.getState().openCode('bolt;fa=winchester-xpr;optic=ba-op-vxf'); }, null, 1600);
      T('a build code for the same gun that no saved build has is not a saved build', (await S()) === null, [await S(), await code()]);
      await pick('optic', 'ba-op-pst');
      T('a build that is not saved, changed to be exactly like a saved build, is that saved build, as the same only', (await S()) === 'Range rifle =', await S());
      // "Back to": a code this tab had on screen as a saved build with changes
      await restore('Range rifle'); await pick('rings', 'ba-rg-high');
      const chg = await code();
      await openFa('glock-19-gen5-mos');
      await act(async c => { await window.__gs.ue.getState().openCode(c); }, chg, 1600);
      T('opening again a code this tab had on screen as a saved build with changes makes it that saved build again', (await S()) === 'Range rifle *', [await S(), chg]);
      await reload(); await openSummary();
      T('after a reload the build on screen is still that saved build', (await S()) === 'Range rifle *' && (await code()) === chg, await S());
      T('what is followed is kept for this tab only: build codes, saved builds and guns, and nothing about the gun\'s owner',
        await page.evaluate(() => { const k = JSON.parse(sessionStorage.getItem('gunsemble:saved-on-screen')); return !!k && Object.keys(k).join() === 'mem' && k.mem.every(x => x.length === 3 && /^b[0-9a-z]+$/.test(x[1])) && localStorage.getItem('gunsemble:saved-on-screen') === null; }),
        await page.evaluate(() => sessionStorage.getItem('gunsemble:saved-on-screen')));
      // Update: a saved build takes what is on screen, and is then the one on screen
      const m1 = await ids();
      await act(id => { window.__gs.Sf.getState().overwrite(id); }, m1['Deer rifle'], 400);
      T('updating a saved build with the build on screen makes it the saved build on screen', (await S()) === 'Deer rifle', await S());
      // a record kept with each saved build, for each gun; deleting the build takes its records with it
      const t = await page.evaluate(() => Object.keys(window.__gs.o2.t).filter(k => /^(zdbPut|zdbOf|zdAt|zdWhere|zdMove|recSweep|recDrop|delNote|linkPick|linkChoose)$/.test(k)).sort().join());
      T('the helpers are there', t === 'delNote,linkChoose,linkPick,recDrop,recSweep,zdAt,zdMove,zdWhere,zdbOf,zdbPut', t);
      const zd = { at: '2026-12-01', d: 100, cart: '308win', load: 'x', ln: 'Test load', hold: [{ k: 'sight', l: 'Scope', id: 'o:ba-op-pst', n: 'Test scope' }] };
      const r1 = await page.evaluate(([a, b, z]) => { const t = window.__gs.o2.t; return [t.zdbPut(a, 'winchester-xpr', z), t.zdbPut(b, 'winchester-xpr', Object.assign({}, z, { d: 200 })), !!t.zdbOf(a, 'winchester-xpr'), t.zdbOf(a, 'glock-19-gen5-mos'), t.zdbPut('not an id', 'winchester-xpr', z), t.zdbPut('__proto__', 'winchester-xpr', z), t.zdbId('p1-imported_7')]; }, [m1['Deer rifle'], m1['Range rifle'], zd]);
      T('each saved build keeps its own record, shown only for the gun it was made for; an id no profile could hold is refused', JSON.stringify(r1) === '[true,true,true,null,false,false,true]', r1);
      const r1b = await page.evaluate(([a, z]) => { const t = window.__gs.o2.t; return [t.zdbPut(a, 'glock-19-gen5-mos', Object.assign({}, z, { d: 25 })), (t.zdbOf(a, 'winchester-xpr') || {}).d, (t.zdbOf(a, 'glock-19-gen5-mos') || {}).d]; }, [m1['Deer rifle'], zd]);
      T('a saved build keeps a record for each gun it has been, side by side', JSON.stringify(r1b) === '[true,100,25]', r1b);
      await page.evaluate(id => { const a = JSON.parse(localStorage.getItem('gunsemble:owner-records') || '{}'); a['b:' + id + '@winchester-xpr'] = { serial: 'D-1' }; a['b:' + id + '@glock-19-gen5-mos'] = { notes: 'n' }; a['f:winchester-xpr'] = { serial: 'shared' }; localStorage.setItem('gunsemble:owner-records', JSON.stringify(a)); }, m1['Deer rifle']);
      const note = await page.evaluate(([a, b]) => [window.__gs.o2.t.delNote(a), window.__gs.o2.t.delNote(b), window.__gs.o2.t.delNote('bnothing01')], [m1['Deer rifle'], m1['Range rifle']]);
      T('the Delete question names what goes with each saved build', note[0] === ' Its zero record and owner file records are deleted with it.' && note[1] === ' Its zero record is deleted with it.' && note[2] === '', note);
      await act(id => { window.__gs.Sf.getState().remove(id); }, m1['Deer rifle'], 400);
      let z = await ZDB(), own = await OWN();
      T('deleting a saved build takes its records with it, for every gun, and leaves the other\'s and the shared ones',
        !z[m1['Deer rifle']] && !!z[m1['Range rifle']] && !Object.keys(own).some(k => k.indexOf('b:' + m1['Deer rifle']) === 0) && own['f:winchester-xpr'].serial === 'shared' && (await S()) === null, { z: Object.keys(z), own: Object.keys(own), s: await S() });
      // records of a saved build that is in no library: kept 30 days from the first page load that finds it missing
      const sw = await page.evaluate(([zd]) => {
        const t = window.__gs.o2.t, ZK = 'gunsemble:zero-records', OK = 'gunsemble:owner-records', MK = t.recMissKey;
        const rd = k => JSON.parse(localStorage.getItem(k) || '{}'), day = n => { const d = new Date(); d.setDate(d.getDate() - n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
        const z = rd(ZK); z.bzzgone01 = { 'winchester-xpr': zd }; z.bzzother1 = { 'winchester-xpr': zd }; localStorage.setItem(ZK, JSON.stringify(z));
        const o = rd(OK); o['b:bzzgone01@winchester-xpr'] = { serial: 'X1' }; o['b:bzzgone02@glock-19-gen5-mos'] = { notes: 'n' }; localStorage.setItem(OK, JSON.stringify(o));
        localStorage.setItem('gunsemble:library:pzztest', JSON.stringify([{ id: 'bzzother1', name: 'X', code: 'bolt;fa=winchester-xpr', firearmId: 'winchester-xpr', createdAt: '2026-12-01T00:00:00.000Z', updatedAt: '2026-12-01T00:00:00.000Z' }]));
        const out = {};
        t.recSweep();
        let m = rd(MK);
        out.first = [Object.keys(m).sort().join(), m.bzzgone01 === day(0), !!rd(ZK).bzzgone01, !!rd(OK)['b:bzzgone01@winchester-xpr'], !!rd(OK)['b:bzzgone02@glock-19-gen5-mos']];
        m.bzzgone01 = day(29); m.bzzgone02 = day(30); localStorage.setItem(MK, JSON.stringify(m));
        localStorage.setItem('gunsemble:library:pzzbad', '{not json');
        t.recSweep();
        out.bad = [!!rd(OK)['b:bzzgone02@glock-19-gen5-mos'], rd(MK).bzzgone02 === day(30)];
        localStorage.removeItem('gunsemble:library:pzzbad');
        t.recSweep();
        out.later = [!!rd(ZK).bzzgone01, !!rd(OK)['b:bzzgone01@winchester-xpr'], !!rd(OK)['b:bzzgone02@glock-19-gen5-mos'], !!rd(ZK).bzzother1, Object.keys(rd(MK)).sort().join()];
        localStorage.removeItem('gunsemble:library:pzztest');
        t.recSweep();
        out.gone = [!!rd(ZK).bzzother1, rd(MK).bzzother1 === day(0)];
        localStorage.setItem('gunsemble:library:pzztest', JSON.stringify([{ id: 'bzzother1', name: 'X', code: 'bolt;fa=winchester-xpr', firearmId: 'winchester-xpr', createdAt: '2026-12-01T00:00:00.000Z', updatedAt: '2026-12-01T00:00:00.000Z' }]));
        t.recSweep();
        out.back = [!!rd(ZK).bzzother1, rd(MK).bzzother1 === undefined];
        localStorage.removeItem('gunsemble:library:pzztest');
        const z2 = rd(ZK); delete z2.bzzother1; delete z2.bzzgone01; localStorage.setItem(ZK, JSON.stringify(z2)); localStorage.removeItem(MK);
        return out;
      }, [zd]);
      T('records of a saved build in no library are kept and marked with the day it was first found missing; one in another profile is not marked',
        JSON.stringify(sw.first) === '["bzzgone01,bzzgone02",true,true,true,true]', sw.first);
      T('with a library on the device that cannot be read, nothing is removed', JSON.stringify(sw.bad) === '[true,true]', sw.bad);
      T('30 days after it was first found missing, its records go; at 29 days they stay', JSON.stringify(sw.later) === '[true,true,false,true,"bzzgone01"]', sw.later);
      T('once that profile\'s library is gone, its saved build\'s records are kept and marked', JSON.stringify(sw.gone) === '[true,true]', sw.gone);
      T('a saved build that comes back (a tab that still had it saves its library again) keeps its records, unmarked', JSON.stringify(sw.back) === '[true,true]', sw.back);
      // records written by hand: the wrong shape is read as no record
      const r2 = await page.evaluate(id => {
        const t = window.__gs.o2.t, k = 'gunsemble:zero-records', was = localStorage.getItem(k), out = [];
        for (const v of ['[]', '"x"', '{"' + id + '":[]}', '{"' + id + '":{"winchester-xpr":"x"}}', '{"' + id + '":{"gun":"winchester-xpr","zd":{"d":100}}}', '{"' + id + '":"x"}', 'not json']) { localStorage.setItem(k, v); out.push(t.zdbOf(id, 'winchester-xpr')); }
        localStorage.setItem(k, was); return out;
      }, m1['Range rifle']);
      T('a store written by hand in the wrong shape is read as no record', JSON.stringify(r2) === '[null,null,null,null,null,null,null]', r2);
    } finally { await unstash(kept); }
    T('the device is left as it was found', JSON.stringify(await stash()) === JSON.stringify(kept) && (await ids().then(m => Object.keys(m).length)) === 0, null);
  } catch (e) { all.push({ g: 'link', name: 'group ran to the end', ok: false, got: String(e && e.stack || e).slice(0, 600) }); }

  const ownerHelpers = () => {
    const ownerOpen = async () => { await page.evaluate(() => { const x = document.getElementById('gsx-own-open'); if (x) x.click(); }); await page.waitForTimeout(700); };
    const owner = () => page.evaluate(() => {
      const d = document.querySelector('[aria-label="Owner file"]'); if (!d) return null;
      const g = id => d.querySelector('#' + id), tx = e => e ? e.innerText.replace(/\n+/g, ' | ').trim() : null;
      return { whose: tx(g('gsx-o-whose')), pick: tx(g('gsx-o-pick')), loose: tx(g('gsx-o-loose')), msg: g('gsx-o-move-msg') ? { t: tx(g('gsx-o-move-msg')), live: g('gsx-o-move-msg').getAttribute('role') === 'status', warn: g('gsx-o-move-msg').classList.contains('gsx-lvl-warn') } : null,
        serial: g('gsx-o-serial') ? g('gsx-o-serial').value : null, off: g('gsx-o-serial') ? g('gsx-o-serial').disabled : null, zero: tx(g('gsx-o-zero')), focus: document.activeElement ? document.activeElement.id || document.activeElement.tagName : null };
    });
    const fileOf = () => page.evaluate(async () => {
      const blobs = [], names = [], cou = URL.createObjectURL, ck = HTMLAnchorElement.prototype.click;
      URL.createObjectURL = function (b) { blobs.push(b); return cou.apply(this, arguments); };
      HTMLAnchorElement.prototype.click = function () { names.push(this.download || null); return ck.apply(this, arguments); };
      try { const sv = [...document.querySelectorAll('[aria-label="Owner file"] button')].find(x => x.innerText.trim() === 'Save owner file'); if (sv) sv.click(); await new Promise(r => setTimeout(r, 600)); } finally { URL.createObjectURL = cou; HTMLAnchorElement.prototype.click = ck; }
      const html = blobs.length ? await blobs[blobs.length - 1].text() : '';
      return { name: names[names.length - 1] || null, head: (/<p class=m>(.*?)<\/p>/.exec(html) || [])[1] || null, row: (/<tr><th>Zero on record<\/th><td>(.*?)<\/td><\/tr>/.exec(html) || [])[1] || null };
    });
    return { ownerOpen, owner, fileOf };
  };
  const SAVE_EACH = 'save each gun as a build (Save build, at the top of the screen or under More).';
  if (run('link2')) try {
    const T = (name, cond, info) => all.push({ g: 'link2', name, ok: !!cond, got: cond ? undefined : info });
    const { nice, blk, sum, key, days: dayList } = zdHelpers();
    const { S, save, ids, restore, pick, stash, clearLib, unstash, ZDB, OWN, gunRec } = linkHelpers();
    const { ownerOpen, owner, fileOf } = ownerHelpers();
    const days = await dayList();
    const kept = await stash();
    const LQ = '“', RQ = '”', FMJ = '150 gr FMJ-BT (range)';
    const q = n => LQ + n + RQ;
    try {
      await clearLib();
      await openFa(XPR); await pickChip('.308 Winchester'); await pick('optic', 'ba-op-vxf');
      await save('Deer rifle');
      await zeroCard();
      let b = (await blk()) || {};
      T('on a saved build the card names it at the top, and says at the foot that each saved build gets its own record',
        b.t.startsWith('YOUR ZERO | For your saved build ' + q('Deer rifle') + '. | Zeroed (sighted in) at the range?') && b.t.endsWith('Saved on this device only. Each saved build gets its own record.'), b.t);
      await key('#gsx-zd-rec');
      const m = await ids(), deer = m['Deer rifle'];
      let z = await ZDB();
      T('recording there keeps the record with the saved build, for its gun, and not as the gun\'s shared record',
        !!(z[deer] && z[deer][XPR]) && z[deer][XPR].d === 100 && z[deer][XPR].at === days.today && (await gunRec(XPR)) === null, { z, g: await gunRec(XPR) });
      await closeCard();
      let s = await sum();
      T('the build summary says whose record it is', !!s && s.t === 'Zero on record: 100 yd, shot ' + nice(days.today) + ' | Same scope, scope base, scope rings, barrel and muzzle device on screen as recorded, and the same load picked. Gunsemble cannot see the gun itself.' && s.whose === 'This record is for your saved build ' + q('Deer rifle') + '.', s);
      // the build changed but not saved: still that saved build's record, and the card and summary say so
      await pick('optic', 'ba-op-pst');
      s = await sum();
      T('with a part changed and not saved, the summary still names that saved build and says the build on screen has changes not saved',
        !!s && s.whose === 'This record is for your saved build ' + q('Deer rifle') + '. The build on screen has changes you have not saved.', s);
      await zeroCard(); b = (await blk()) || {};
      T('and the card says so at the top',
        b.t.startsWith('YOUR ZERO | For your saved build ' + q('Deer rifle') + '. The build on screen has changes you have not saved. | On record: 100 yd zero') && b.warn, b.t);
      await closeCard();
      // the same model, not saved: the record shared by its unsaved builds
      await openFa(XPR); await pickChip('.308 Winchester'); await pick('optic', 'ba-op-pst');
      T('a fresh build of the model with another scope is not a saved build', (await S()) === null, await S());
      await zeroCard(); b = (await blk()) || {};
      T('a build that is not saved shows no record, and says it shares one record with the model\'s unsaved builds and how to give each gun its own',
        b.t.startsWith('YOUR ZERO | Zeroed (sighted in) at the range?') && b.t.endsWith('Saved on this device only. This build is not one of your saved builds, so it shares one record with all unsaved Winchester XPR builds. To give each gun its own record, ' + SAVE_EACH), b.t);
      await key('#gsx-zd-rec'); await closeCard();
      const shRec = await gunRec(XPR);
      T('recorded there, it is the gun\'s shared record', !!shRec && Object.keys(await ZDB()).join() === deer, [shRec, Object.keys(await ZDB())]);
      s = await sum();
      T('the summary says all unsaved builds of the model share it', !!s && s.whose === 'All unsaved Winchester XPR builds share this record.', s);
      const sightN = shRec ? shRec.hold.filter(e => e.k === 'sight')[0].n : '?';
      // saved now: the shared record is offered to the new saved build
      await save('Range rifle');
      s = await sum();
      T('once that build is saved, the summary says it has no record yet, and points to the zero card to move the shared one',
        !!s && s.t === 'This saved build has no zero record yet | All unsaved Winchester XPR builds share a zero record: 100 yd with the ' + sightN + ', shot ' + nice(days.today) + ', load picked ' + FMJ + '. If it is for this gun, open the zero card to move it to ' + q('Range rifle') + '.' && s.info && !s.warn, s);
      await zeroCard(); b = (await blk()) || {};
      const LOOSE = 'A ZERO RECORD SHARED BY UNSAVED BUILDS | All unsaved Winchester XPR builds share this record: 100 yd zero with the ' + sightN + ', shot ' + nice(days.today) + ', load picked ' + FMJ + '. If it is for this gun, move it to ' + q('Range rifle') + '. It then stops showing on unsaved builds. | Move the record to this saved build';
      const lt = await page.evaluate(() => { const x = document.querySelector('#gsx-zd-loose'); return x ? x.innerText.replace(/\n+/g, ' | ').trim() : null; });
      T('the card offers to move the shared record to this saved build, and says what it is', !!lt && lt.toUpperCase() === LOOSE.toUpperCase() && b.rec === 'Record my 100 yd zero', [lt, b.rec]);
      await key('#gsx-zd-move');
      b = (await blk()) || {};
      z = await ZDB();
      const range = (await ids())['Range rifle'];
      T('moving it: the saved build has it, the shared one is gone, the message says so and focus goes to the record button',
        b.msg === 'Record moved to ' + q('Range rifle') + '.' && b.focus === 'gsx-zd-rec' && !!(z[range] && z[range][XPR]) && z[range][XPR].hold[0].id === 'o:ba-op-pst' && (await gunRec(XPR)) === null && !!z[deer] &&
          b.t.includes('On record: 100 yd zero') && !(await page.$('#gsx-zd-loose')), { b, z: Object.keys(z), g: await gunRec(XPR) });
      // Remove on one saved build leaves the other's (Remove asks first: two presses)
      await key('#gsx-zd-rm'); await key('#gsx-zd-rm');
      z = await ZDB();
      T('Remove takes away only this saved build\'s record', !z[range] && !!z[deer], Object.keys(z));
      await closeCard();
      await restore('Deer rifle');
      s = await sum();
      T('the other saved build still shows its own record', !!s && /^Zero on record: 100 yd/.test(s.t) && s.whose === 'This record is for your saved build ' + q('Deer rifle') + '.', s);
      // a record made in another tab shows here
      await aux.evaluate(([id, g]) => { const a = JSON.parse(localStorage.getItem('gunsemble:zero-records') || '{}'); a[id][g] = Object.assign({}, a[id][g], { d: 200 }); localStorage.setItem('gunsemble:zero-records', JSON.stringify(a)); }, [deer, XPR]);
      await page.waitForTimeout(900);
      s = await sum();
      T('a record changed in another tab is read again here', !!s && /^Zero on record: 200 yd/.test(s.t), s);
      // the owner file: records kept with the saved build on screen, and the ones shared by unsaved builds offered to it
      await page.evaluate(() => { const a = JSON.parse(localStorage.getItem('gunsemble:owner-records') || '{}'); a['f:winchester-xpr'] = { serial: 'TEST-4471', notes: 'typed before saving' }; localStorage.setItem('gunsemble:owner-records', JSON.stringify(a)); });
      await ownerOpen();
      let o = (await owner()) || {};
      T('the owner file names the saved build on screen, and offers the records typed for unsaved builds of the model, saying enough to tell whose they are',
        o.whose === 'For your saved build ' + q('Deer rifle') + '.' && o.loose === 'All unsaved Winchester XPR builds share these records: serial number ending in 4471 and notes. If they are for this gun, move them to ' + q('Deer rifle') + '. They then stop showing on unsaved builds. | Move the records to this saved build' && o.serial === '' && !!o.msg && o.msg.live && o.msg.t === '', o);
      await key('#gsx-o-move');
      o = (await owner()) || {};
      let own = await OWN();
      T('moving them: the boxes fill, the message says so, focus goes to the serial number box, and they are kept for this saved build and gun',
        o.serial === 'TEST-4471' && o.msg.t === 'Records moved to ' + q('Deer rifle') + '.' && !o.msg.warn && o.focus === 'gsx-o-serial' && !o.loose && !own['f:winchester-xpr'] && !!own['b:' + deer + '@' + XPR] && own['b:' + deer + '@' + XPR].serial === 'TEST-4471', { o, own });
      const f1 = await fileOf();
      T('the saved owner file is named after the saved build, names it inside, and its zero row has no note about shared records',
        f1.name === 'owner-file-deer-rifle.html' && !!f1.head && f1.head.includes('<br>Saved build in Gunsemble: Deer rifle<br>') && !!f1.row && /^200 yd, shot /.test(f1.row) && !/another/.test(f1.row), f1);
      await page.keyboard.press('Escape'); await page.waitForTimeout(400);
      // a build with changes not saved: the records stay with the saved build, and the dialog says the parts are what is on screen
      await pick('optic', 'ba-op-pst');
      await ownerOpen(); o = (await owner()) || {};
      T('with changes not saved, the records are still that saved build\'s, and the dialog says the parts listed are from the build on screen',
        o.whose === 'For your saved build ' + q('Deer rifle') + '. The parts listed are from the build on screen, which has changes you have not saved.' && o.serial === 'TEST-4471', o);
      await page.keyboard.press('Escape'); await page.waitForTimeout(400);
      // a build that is not saved: the records shared by unsaved builds of the model
      await openFa(XPR); await pickChip('.308 Winchester'); await pick('optic', 'ba-op-strike');
      await ownerOpen(); o = (await owner()) || {};
      T('on a build that is not saved, the owner file says it shares its records with the model\'s unsaved builds, and how to give each gun its own',
        o.whose === 'This build is not one of your saved builds, so it shares these records with all unsaved Winchester XPR builds. To give each gun its own records, ' + SAVE_EACH && o.serial === '' && o.loose === null && o.msg === null, o);
      // a zero shared by unsaved builds goes into the file with a note
      await page.keyboard.press('Escape'); await page.waitForTimeout(400);
      await zeroCard(); await key('#gsx-zd-rec'); await closeCard();
      await ownerOpen();
      const f2 = await fileOf();
      T('a zero record shared by unsaved builds goes into the file with a note that it may be for another gun of the model',
        !!f2.row && f2.row.includes('Gunsemble had not tied this zero record to one gun when this file was made, so it may be for another Winchester XPR.') && f2.name === 'owner-file-winchester-xpr.html', f2);
      await page.keyboard.press('Escape'); await page.waitForTimeout(400);
    } finally { await unstash(kept); }
    T('the device is left as it was found', JSON.stringify(await stash()) === JSON.stringify(kept) && (await ids().then(m => Object.keys(m).length)) === 0, null);
  } catch (e) { all.push({ g: 'link2', name: 'group ran to the end', ok: false, got: String(e && e.stack || e).slice(0, 600) }); }

  if (run('link3')) try {
    const T = (name, cond, info) => all.push({ g: 'link3', name, ok: !!cond, got: cond ? undefined : info });
    const { blk, sum, key } = zdHelpers();
    const { S, act, save, ids, restore, pick, stash, clearLib, unstash, ZDB, OWN, code, recKey } = linkHelpers();
    const { ownerOpen, owner } = ownerHelpers();
    const kept = await stash();
    const q = n => '“' + n + '”';
    const view = async h => { await page.evaluate(h => { location.hash = h; }, h); await page.waitForTimeout(h === '#configurator' ? 2600 : 1500); };
    const press = async (sel, label) => { await page.evaluate(([s, l]) => { const x = [...document.querySelectorAll(s + ' button')].find(x => x.innerText.trim() === l); if (x) x.focus(); }, [sel, label]); await page.keyboard.press('Enter'); await page.waitForTimeout(700); };
    const focusId = () => page.evaluate(() => document.activeElement ? document.activeElement.id || document.activeElement.tagName : null);
    const twins = async () => { await openFa('glock-19-gen5-mos'); await openFa(XPR); await pickChip('.308 Winchester'); await pick('optic', 'ba-op-vxf'); };
    try {
      await clearLib();
      // two saved builds of one setup: two of the same rifle in a family
      await openFa(XPR); await pickChip('.308 Winchester'); await pick('optic', 'ba-op-vxf');
      await save('Rifle A');
      const A = (await ids())['Rifle A'], codeA = await code();
      await act(id => { const S = window.__gs.Sf.getState(), c = S.duplicate(id); S.rename(c.id, 'Rifle B'); }, A, 500);
      const B = (await ids())['Rifle B'];
      T('a copy leaves the first one on screen', (await S()) === 'Rifle A', await S());
      await twins();
      T('a build the same as two saved builds, neither opened, is taken for neither: the owner is asked which', (await S()) === 'amb: Rifle B | Rifle A', await S());
      await zeroCard();
      let b = (await blk()) || {};
      T('the zero card asks which saved build it is, with a button for each, and offers no record until one is picked',
        b.t === 'YOUR ZERO | This build is the same as your saved builds ' + q('Rifle B') + ' and ' + q('Rifle A') + '. Pick the one it is to see and record its zero: | Rifle B | Rifle A | Saved on this device only. Each saved build gets its own record.' && b.rec === null, b.t);
      await press('#gsx-zd-pick', 'Rifle A');
      b = (await blk()) || {};
      T('picking one makes it the saved build on screen; the card names it and focus goes to that line',
        (await S()) === 'Rifle A' && b.t.startsWith('YOUR ZERO | For your saved build ' + q('Rifle A') + '. | Zeroed (sighted in) at the range?') && b.focus === 'gsx-zd-whose', [await S(), b.t.slice(0, 120), b.focus]);
      await key('#gsx-zd-rec');
      let z = await ZDB();
      T('the zero recorded then is kept with the one picked only', !!(z[A] && z[A][XPR]) && !z[B], Object.keys(z));
      await closeCard();
      // the same again from the catalog: the summary asks too, now that one of them keeps a record
      await twins();
      let s = await sum();
      T('opened again from the catalog, the build summary asks which one it is, as one of them keeps a record',
        !!s && s.t === 'Which saved build is this? | This build is the same as your saved builds ' + q('Rifle B') + ' and ' + q('Rifle A') + '. Pick the one it is to see its zero record: | Rifle B | Rifle A' && s.info, s);
      await press('#gsx-zd-sum', 'Rifle B');
      s = await sum();
      const f1 = await focusId();
      T('picking the one with no record: no record row, and focus goes to the zero card button', (await S()) === 'Rifle B' && s === null && f1 === 'gsx-zd-open', [await S(), s, f1]);
      // the app's start-up runs again when the configurator opens again: the saved build on screen stays
      await pick('rings', 'ba-rg-high');
      await view('#home'); await view('#configurator'); await openSummary();
      T('going home and back keeps the saved build on screen, with its changes', (await S()) === 'Rifle B *' && /rings=ba-rg-high/.test(await code()), [await S(), await code()]);
      await reload(); await openSummary();
      T('after a reload the one picked is still on screen', (await S()) === 'Rifle B *', await S());
      // the owner file asks too, and its boxes wait for the answer
      await twins();
      await ownerOpen();
      let o = (await owner()) || {};
      T('the owner file asks which saved build it is, and its boxes are off until one is picked',
        o.pick === 'This build is the same as your saved builds ' + q('Rifle B') + ' and ' + q('Rifle A') + '. Pick the one it is to see and fill in its records: | Rifle B | Rifle A' && o.whose === null && o.off === true && (await recKey()) === null, [o, await recKey()]);
      await press('#gsx-o-pick', 'Rifle A');
      o = (await owner()) || {};
      T('picking one: the owner file names it, the boxes are on and focus goes to that line', o.whose === 'For your saved build ' + q('Rifle A') + '.' && o.off === false && o.focus === 'gsx-o-whose' && (await recKey()) === 'b:' + A + '@' + XPR, [o, await recKey()]);
      await page.keyboard.press('Escape'); await page.waitForTimeout(400);
      // the account page's "My builds": Open in 3D opens that saved build, which is the one on screen though another is the same
      await restore('Rifle B'); await pick('rings', 'ba-rg-high');
      await view('#home');
      await page.click('button[aria-label^="Profile"]'); await page.waitForTimeout(500);
      await page.click('[role=menuitem]:has-text("My builds")'); await page.waitForTimeout(900);
      const names = await page.$$eval('[role=dialog] li', ls => ls.map(l => l.innerText.split('\n')[0].trim()));
      const opens = await page.$$('[role=dialog] button:has-text("Open in 3D")');
      if (names.indexOf('Rifle A') >= 0 && opens[names.indexOf('Rifle A')]) await opens[names.indexOf('Rifle A')].click();
      await page.waitForTimeout(3200); await openSummary();
      T('Open in 3D on the account page opens that saved build (it opened the build on screen before), and it is the one on screen though another is the same',
        (await S()) === 'Rifle A' && (await code()) === codeA && (await page.evaluate(() => location.hash)) === '#configurator', [names, await S(), await code()]);
      // a build another tab left as the last one on this device: the start-up puts it back; it is not the saved build that was on screen
      await restore('Rifle B');
      await page.evaluate(() => localStorage.setItem('gunsemble:build', 'bolt;fa=winchester-xpr;optic=ba-op-pst'));
      await view('#home'); await view('#configurator'); await openSummary();
      T('a build put back by the start-up from another tab is not taken for the saved build that was on screen', (await S()) === null && (await code()) === 'bolt;fa=winchester-xpr;optic=ba-op-pst', [await S(), await code()]);
      // a share link: put back by the page's first start-up only
      await page.goto(HOST + '/index.html?q=lite&build=' + encodeURIComponent('bolt;fa=winchester-xpr;optic=ba-op-strike') + '#configurator');
      await page.waitForFunction(() => window.__gs && window.__gs.o2, null, { timeout: 30000 }); await page.waitForTimeout(3500); await openSummary();
      T('a share link opens its build, which is no saved build', (await S()) === null && (await code()) === 'bolt;fa=winchester-xpr;optic=ba-op-strike', [await S(), await code()]);
      await pick('rings', 'ba-rg-high');
      await view('#home'); await view('#configurator'); await openSummary();
      T('changes made to it stay when the configurator opens again (the shared build used to replace them)', (await code()) === 'bolt;fa=winchester-xpr;optic=ba-op-strike;rings=ba-rg-high', await code());
      await restore('Rifle A');
      await view('#home'); await view('#configurator'); await openSummary();
      T('a saved build opened since stays on screen when the configurator opens again', (await S()) === 'Rifle A' && (await code()) === codeA, [await S(), await code()]);
      // Update with another gun: the saved build keeps each gun's records apart
      T('the owner file keeps records with the saved build on screen, for the gun it is', (await recKey()) === 'b:' + A + '@' + XPR, await recKey());
      await page.evaluate(k => { const a = JSON.parse(localStorage.getItem('gunsemble:owner-records') || '{}'); a[k] = { serial: 'XPR-0001' }; localStorage.setItem('gunsemble:owner-records', JSON.stringify(a)); }, 'b:' + A + '@' + XPR);
      await openFa('glock-19-gen5-mos');
      await act(id => { window.__gs.Sf.getState().overwrite(id); }, A, 600);
      s = await sum();
      T('a saved build updated with another gun is that saved build, for that gun: the rifle\'s zero record and owner records do not show on the pistol',
        (await S()) === 'Rifle A' && (await recKey()) === 'b:' + A + '@glock-19-gen5-mos' && s === null && !!(await ZDB())[A][XPR], [await S(), await recKey(), s]);
      await act(async c => { await window.__gs.ue.getState().openCode(c); }, codeA, 1600);
      T('the rifle setup opened again is the same only as the other saved build now', (await S()) === 'Rifle B =', await S());
      await act(id => { window.__gs.Sf.getState().overwrite(id); }, A, 600);
      s = await sum();
      T('updated back with the rifle, it shows the rifle\'s zero record again, and its owner records are as they were',
        (await S()) === 'Rifle A' && !!s && /^Zero on record: 100 yd/.test(s.t) && (await OWN())['b:' + A + '@' + XPR].serial === 'XPR-0001', [await S(), s]);
      // Delete in the library says what goes with the saved build, and takes it
      await page.click('button[aria-label^="Profile"]'); await page.waitForTimeout(500);
      await page.click('[role=menuitem]:has-text("My builds")'); await page.waitForTimeout(900);
      await page.evaluate(() => { const li = [...document.querySelectorAll('[role=dialog] li')].find(l => l.innerText.split('\n').map(x => x.trim()).includes('Rifle A')); const x = li && [...li.querySelectorAll('button')].find(x => x.innerText.trim() === 'Delete'); if (x) x.click(); });
      await page.waitForTimeout(500);
      const conf = await page.evaluate(() => { const d = document.querySelector('[role=alertdialog]'); return d ? d.innerText.replace(/\n+/g, ' | ').trim() : null; });
      T('the library\'s Delete question says the saved build\'s zero record and owner file records are deleted with it',
        conf === 'Delete "Rifle A"? This cannot be undone. Its zero record and owner file records are deleted with it. | Keep it | Delete', conf);
      await page.evaluate(() => { const d = document.querySelector('[role=alertdialog]'); const x = d && [...d.querySelectorAll('button')].find(x => x.innerText.trim() === 'Delete'); if (x) x.click(); });
      await page.waitForTimeout(600);
      z = await ZDB(); const own = await OWN();
      T('Delete takes them, for every gun it has been; the other saved build is left', !z[A] && !Object.keys(own).some(k => k.indexOf('b:' + A) === 0) && (await ids())['Rifle B'] === B && !(await ids())['Rifle A'], { z: Object.keys(z), own: Object.keys(own) });
      await page.keyboard.press('Escape'); await page.waitForTimeout(400);
    } finally {
      await page.goto(url); await page.waitForFunction(() => window.__gs && window.__gs.o2, null, { timeout: 30000 }); await page.waitForTimeout(2500);
      await unstash(kept);
    }
    T('the device is left as it was found', JSON.stringify(await stash()) === JSON.stringify(kept) && (await ids().then(m => Object.keys(m).length)) === 0, null);
  } catch (e) { all.push({ g: 'link3', name: 'group ran to the end', ok: false, got: String(e && e.stack || e).slice(0, 600) }); }

  // ---------------------------------------------------------------- the ammunition a zero was shot with (round 13)
  // "ammo" (about two minutes): what the owner types for a zero, in the helpers and on the card of the Winchester XPR:
  // the boxes, recording with them, the line under a record with its Change and Add it, Save, Cancel and a save the
  // browser refuses, "Same ammunition as before", a Replace that does not carry the old words over, the build summary,
  // the owner file and the file it saves, words that look like code, and the saved picture, which carries none of it.
  // "ammo2" (about a minute and a half): the words go with a record moved to a saved build and are corrected there, and
  // a shotgun's boxes ask for its slug.
  // the zero card's ammunition line and boxes, for groups ammo and ammo3
  const ammoHelpers = () => {
      const XPRA = 'winchester-xpr', VXF = 'Leupold VX-Freedom 3-9x40', FMJ = '150 gr FMJ-BT (range)', AM = 'Hornady American Whitetail 150 gr', LOT = '3150523';
      const rec = async () => ((await kept10())[XPRA] || {}).zd || null;
      const typeIn = async (sel, txt, clear) => { await page.focus(sel); if (clear) { await page.keyboard.press('Control+A'); await page.keyboard.press('Backspace'); } await page.keyboard.type(txt); await page.waitForTimeout(250); };
      const am = () => page.evaluate(() => {
        const g = id => document.getElementById(id), v = id => g(id) ? g(id).value : null, tx = id => g(id) ? g(id).innerText.trim() : null, at = (id, a) => g(id) ? g(id).getAttribute(a) : null;
        return { line: tx('gsx-zd-amline'), btn: tx('gsx-zd-am-edit'), btnDesc: at('gsx-zd-am-edit', 'aria-describedby'), msg: tx('gsx-zd-am-msg'), msgLive: at('gsx-zd-am-msg', 'role') === 'status', msgWarn: !!g('gsx-zd-am-msg') && g('gsx-zd-am-msg').classList.contains('gsx-lvl-warn'),
          ed: !!g('gsx-zd-ed'), edRole: at('gsx-zd-ed', 'role'), edAm: v('gsx-zd-ed-am'), edLot: v('gsx-zd-ed-lot'), edNote: tx('gsx-zd-ed-note'), saveDesc: at('gsx-zd-ed-save', 'aria-describedby'),
          edAmDesc: at('gsx-zd-ed-am', 'aria-describedby'), edLotDesc: at('gsx-zd-ed-lot', 'aria-describedby'), newAm: v('gsx-zd-am'), newLot: v('gsx-zd-lot'), day: !!g('gsx-zd-day'), rec: tx('gsx-zd-rec'), msgMain: tx('gsx-zd-msg'),
          same: tx('gsx-zd-same'), sameDesc: at('gsx-zd-same', 'aria-describedby'), group: (() => { const x = g('gsx-zd-again'); const p = x && x.parentElement; return p ? [p.getAttribute('role'), p.getAttribute('aria-labelledby'), x.innerText.trim()] : null; })(),
          focus: document.activeElement ? document.activeElement.id || document.activeElement.tagName : null };
      });
    return { XPRA, VXF, FMJ, AM, LOT, rec, typeIn, am };
  };
  if (run('ammo')) try {
    const T = (name, cond, info) => all.push({ g: 'ammo', name, ok: !!cond, got: cond ? undefined : info });
    const { nice, blk, sum, key, days: dayList } = zdHelpers();
    const days = await dayList();
    // the helpers, in the page
    all.push(...await page.evaluate(([today, ahead]) => {
      const t = window.__gs.o2.t, o = window.__gs.o2, R = [];
      const eq = (name, got, want) => { const ok = JSON.stringify(got) === JSON.stringify(want); R.push({ g: 'ammo', name, ok, got: ok ? undefined : got, want: ok ? undefined : want }); };
      const a119 = 'a'.repeat(119);
      eq('typed words are kept as typed, with control characters and runs of spaces made one space, the ends trimmed, and cut at 120 or 40 whole characters (an emoji is never cut in half)',
        [t.zdTyped('  Hornady   American\tWhitetail\n150 gr  ', 120), t.zdTyped('A\u0000B\u0007C\u2028D\u0085E', 120) + '/' + t.zdTyped('Fed\u202eeral \u2066150\u2069 gr\u200f\u200b\ufeff', 120), t.zdTyped('x'.repeat(130), 120).length, t.zdTyped(a119 + '\ud83e\udd8c\ud83e\udd8c', 120), t.zdTyped(a119 + ' b', 120), t.zdTyped('L'.repeat(50), 40).length, [null, undefined, 5, {}].map(x => t.zdTyped(x, 120)), [t.zdAmMax, t.zdLotMax]],
        ['Hornady American Whitetail 150 gr', 'A B C D E/Federal 150 gr', 120, a119 + '\ud83e\udd8c', a119, 40, ['', '', '', ''], [120, 40]]);
      eq('the ammunition and lot in a line of text: a lot that already says "lot" gets no second one; a full stop that ends the ammunition goes before ", lot"; the lot can be left out; nothing typed is ""',
        [t.zdAmTxt({ am: 'Federal Fusion 150 gr', lot: '2A1234' }), t.zdAmTxt({ am: 'X' }), t.zdAmTxt({ lot: '123' }), t.zdAmTxt({ am: 'X', lot: 'Lot# 77' }), t.zdAmTxt({ am: 'X', lot: 'LOT 9' }), t.zdAmTxt({ am: 'X', lot: 'LOT123' }), t.zdAmTxt({ lot: 'Lot2A1234' }), t.zdAmTxt({ am: 'X', lot: 'lots of 9' }),
          t.zdAmTxt({ am: 'Lot 007.', lot: 'Lot 007.' }), t.zdAmTxt({ am: 'Federal 150 gr.' }), t.zdAmTxt({ am: 'X', lot: '5' }, false), t.zdAmTxt({ lot: '5' }, false), t.zdAmTxt(null), t.zdAmTxt({})],
        ['Federal Fusion 150 gr, lot 2A1234', 'X', 'lot 123', 'X, Lot# 77', 'X, LOT 9', 'X, LOT123', 'Lot2A1234', 'X, lot lots of 9', 'Lot 007, Lot 007.', 'Federal 150 gr.', 'X', '', '', '']);
      eq('the saved owner file puts each part the owner typed in a bdi element, escaped, and ends the sentence once',
        [t.zdAmHtml({ am: 'Fed <b>', lot: '7&8' }, x => String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')), t.zdAmHtml({ am: 'X.' }, x => x), t.zdAmHtml({ lot: 'Lot 5' }, x => x), t.zdAmHtml({}, x => x)],
        ['<bdi>Fed &lt;b&gt;</bdi>, lot <bdi>7&amp;8</bdi>.', '<bdi>X.</bdi>', '<bdi>Lot 5</bdi>.', '']);
      eq('a sentence gets no second full stop', [t.stop('ends here'), t.stop('ends here.'), t.stop('what?'), t.stop('150 gr (range)')], ['ends here.', 'ends here.', 'what?', '150 gr (range).']);
      const hold = [{ k: 'sight', l: 'Scope', id: 'o:s1', n: 'Maker Scope 3-9x40' }, { k: 'barrel', l: 'Barrel', id: 'b22', n: 'Sporter, 22"' }];
      const base = { at: today, d: 100, cart: '308win', load: 'L1', ln: '150 gr soft point', hold };
      const cl = x => t.zdClean(Object.assign({}, base, x));
      eq('a stored record keeps what was typed, cleaned; blank words or words that are not text leave no field, and a record without any stays as it was',
        [cl({ am: ' Federal  Fusion ', lot: ' 2A1234 ' }), Object.keys(cl({ am: '   ', lot: 5 })), Object.keys(cl({})), cl({ am: 'A\u0000B' }).am, cl({ am: 'x'.repeat(200) }).am.length],
        [Object.assign({}, base, { am: 'Federal Fusion', lot: '2A1234' }), ['at', 'd', 'cart', 'load', 'ln', 'hold'], ['at', 'd', 'cart', 'load', 'ln', 'hold'], 'A B', 120]);
      const sig = x => t.zdSig(cl(x));
      eq('the record in one line of text tells what was typed apart, and is as before when nothing was typed',
        [sig({}), sig({ am: 'A' }) !== sig({}), sig({ lot: '1' }) !== sig({}), sig({ am: 'A' }) !== sig({ am: 'B' }), sig({ am: 'A', lot: '1' }) !== sig({ am: 'A', lot: '2' }), sig({ am: 'A|lot=1' }) !== sig({ am: 'A', lot: '1|lot=' })],
        [today + '|100|308win|L1|sight=o:s1|barrel=b22', true, true, true, true, true]);
      eq('a record dated after today (a clock set back) keeps what was typed while it is held', [t.zdHeld({ zd: Object.assign({}, base, { at: ahead, am: 'Held ammo', lot: '7' }) })].map(x => x && [x.at, x.am, x.lot]), [[ahead, 'Held ammo', '7']]);
      {
        // and a settings write on the card keeps the held record's words as they were stored
        const ZK0 = o.zeroKey, was0 = localStorage.getItem(ZK0);
        try {
          localStorage.setItem(ZK0, JSON.stringify({ 'unit-held': { zd: Object.assign({}, base, { at: ahead, am: 'Held ammo', lot: '7' }) } }));
          o.zeroEdit('unit-held', r => { r.alt = 5000; });
          const raw = JSON.parse(localStorage.getItem(ZK0))['unit-held'];
          eq('a settings write keeps a held record and its words', [raw.alt, raw.zd && raw.zd.at, raw.zd && raw.zd.am, raw.zd && raw.zd.lot], [5000, ahead, 'Held ammo', '7']);
        } finally { if (was0 == null) localStorage.removeItem(ZK0); else localStorage.setItem(ZK0, was0); }
      }
      // writing, in the gun's kept record
      const ZK = o.zeroKey, was = localStorage.getItem(ZK), setup = { cart: '308win', load: 'L1', ln: '150 gr soft point', hold };
      try {
        localStorage.removeItem(ZK);
        eq('there is nothing to correct where there is no record', [t.zdTypedPut('unit-ammo', 'A', '1'), t.zdTypedPut({ gun: 'unit-ammo', bid: null, amb: [{ id: 'x' }] }, 'A', '1'), localStorage.getItem(ZK)], [0, 0, null]);
        eq('a zero recorded with typed words keeps them; one recorded with none, or with blanks, keeps no field for them',
          [t.zdPut('unit-ammo', today, 100, setup, { am: ' Hornady  Black 150 gr ', lot: ' 3242590 ' }), [t.zdOf('unit-ammo').am, t.zdOf('unit-ammo').lot], t.zdPut('unit-ammo', today, 100, setup), Object.keys(t.zdOf('unit-ammo')).join(), t.zdPut('unit-ammo', today, 100, setup, { am: '  ', lot: '' }), Object.keys(t.zdOf('unit-ammo')).join()],
          [true, ['Hornady Black 150 gr', '3242590'], true, 'at,d,cart,load,ln,hold', true, 'at,d,cart,load,ln,hold']);
        const before = JSON.stringify(t.zdOf('unit-ammo'));
        eq('correcting what was typed writes those words and nothing else', [t.zdTypedPut('unit-ammo', 'Federal Fusion 150 gr', ' 2A1234 '), JSON.stringify(Object.assign(JSON.parse(before), { am: 'Federal Fusion 150 gr', lot: '2A1234' })) === JSON.stringify(t.zdOf('unit-ammo'))], [1, true]);
        eq('emptying both takes away what was typed and leaves the rest', [t.zdTypedPut('unit-ammo', '', '  '), JSON.stringify(t.zdOf('unit-ammo')) === before], [1, true]);
        const sp = Storage.prototype.setItem; let refused;
        Storage.prototype.setItem = function () { throw new Error('blocked'); };
        try { refused = [t.zdTypedPut('unit-ammo', 'Never kept', ''), JSON.stringify(t.zdOf('unit-ammo')) === before]; } finally { Storage.prototype.setItem = sp; }
        eq('a browser that keeps nothing: the answer says so, and the record is as it was', refused, [-1, true]);
        const sigNow = t.zdSig(t.zdOf('unit-ammo'));
        eq('words opened for one record are never written onto another: with the record changed since, nothing is written',
          [t.zdTypedPut('unit-ammo', 'Typed for the old one', '', 'not-this-record'), JSON.stringify(t.zdOf('unit-ammo')) === before, t.zdTypedPut('unit-ammo', 'Typed for this one', '', sigNow), t.zdOf('unit-ammo').am],
          [-2, true, 1, 'Typed for this one']);
        t.zdTypedPut('unit-ammo', '', '');
        // on a saved build's record
        const bid = 'unit-ammo-build', gun = 'unit-ammo-gun', zdb = t.zdbKey, wasB = localStorage.getItem(zdb);
        try {
          t.zdbPut(bid, gun, t.zdClean(base));
          eq('on a saved build the words are written into that build\'s record', [t.zdTypedPut({ gun, bid }, 'Remington Core-Lokt 150 gr', 'RA07'), t.zdbOf(bid, gun).am, t.zdbOf(bid, gun).lot, t.zdbOf(bid, gun).d, t.zdOf(gun)], [1, 'Remington Core-Lokt 150 gr', 'RA07', 100, null]);
        } finally { if (wasB == null) localStorage.removeItem(zdb); else localStorage.setItem(zdb, wasB); }
        // the saved owner file escapes the owner's words like its other records
        const st = window.__gs.ue.getState(), parts = t.ownParts(st.def, st.build);
        const row = z => (/<tr><th>Zero on record<\/th><td>(.*?)<\/td><\/tr>/.exec(t.ownHtml({ title: 'T', sub: '', rec: {}, withSerial: false, parts, recalls: [], recallLine: null, code: '', makerUrl: null, zero: z, zeroNote: null })) || [])[1] || null;
        const typed = Object.assign({}, t.zdClean(base), { am: '<b>Fed</b> & "Co"', lot: '9<9' });
        eq('the saved owner file says what the owner typed, in the third person, escaped; with nothing typed it adds nothing',
          [row({ zd: typed, diff: [] }).split(' Recorded with: ')[0], row({ zd: t.zdClean(base), diff: [] }).split(' Recorded with: ')[0]],
          [t.zdWhen(typed, true) + '. Ammunition the owner zeroed with, as typed: <bdi>&lt;b&gt;Fed&lt;/b&gt; &amp; &quot;Co&quot;</bdi>, lot <bdi>9&lt;9</bdi>. Gunsemble did not check the lot against recalls.', t.zdWhen(typed, true) + '.']);
      } finally { if (was == null) localStorage.removeItem(ZK); else localStorage.setItem(ZK, was); }
      return R;
    }, [days.today, days.ahead]));

    // on the card
    const { XPRA, VXF, FMJ, AM, LOT, rec, typeIn, am } = ammoHelpers();
    await page.evaluate(k => localStorage.removeItem(k), K10);
    await page.evaluate(() => window.__gs.gsxStore().setState({ ammoLoad: null }));
    await openFa(XPRA); await pickChip('.308 Winchester'); await setPick('optic', 'ba-op-vxf');
    await zeroCard();
    const boxes = await page.evaluate(() => {
      const g = id => document.getElementById(id), lab = id => { const l = document.querySelector('label[for="' + id + '"]'); return l ? l.innerText.trim() : null; };
      const f = id => { const x = g(id); return x ? { type: x.type, max: x.maxLength, ac: x.getAttribute('autocomplete'), spell: x.getAttribute('spellcheck'), desc: x.getAttribute('aria-describedby'), label: lab(id), w: Math.round(x.getBoundingClientRect().width) } : null; };
      return { am: f('gsx-zd-am'), lot: f('gsx-zd-lot'), amH: g('gsx-zd-am-h') && g('gsx-zd-am-h').innerText.trim(), lotH: g('gsx-zd-lot-h') && g('gsx-zd-lot-h').innerText.trim(), note: g('gsx-zd-am-note') && g('gsx-zd-am-note').innerText.trim(),
        hornady: [...document.querySelectorAll('section[aria-label="Your zero"] a[href*="hornady.com"]')].map(a => a.getAttribute('href')), line: !!g('gsx-zd-amline') };
    });
    T('with no record, the card has two optional boxes with labels, the hints they are read with, the note on what is kept, and the recall notice behind the lot box',
      !!boxes.am && boxes.am.type === 'text' && boxes.am.max === 120 && boxes.am.ac === 'off' && boxes.am.desc === 'gsx-zd-am-h gsx-zd-am-note' && /^ammunition you zeroed with \(optional\)$/i.test(boxes.am.label) &&
      !!boxes.lot && boxes.lot.type === 'text' && boxes.lot.max === 40 && boxes.lot.spell === 'false' && boxes.lot.desc === 'gsx-zd-lot-h gsx-zd-am-note' && /^lot number \(optional\)$/i.test(boxes.lot.label) &&
      boxes.amH === 'As printed on the box: maker, product name and bullet weight.' && boxes.lotH === 'As printed on the box. An ammunition recall can cover only some lots. Gunsemble does not check your lot against recalls.' &&
      boxes.note === "Kept with the record as you typed it. The card's figures stay worked out for the load picked on this card." && boxes.hornady.join() === 'https://www.hornady.com/support/product-recalls/product-warning-and-recall-notice-item-81199' && !boxes.line, boxes);
    await typeIn('#gsx-zd-am', 'x'.repeat(130));
    const long = await page.evaluate(() => document.getElementById('gsx-zd-am').value.length);
    await typeIn('#gsx-zd-am', AM, true); await typeIn('#gsx-zd-lot', LOT);
    await key('#gsx-zd-rec');
    let a = await am(), r = await rec(), b = (await blk()) || {};
    T('the box takes no more than 120 characters', long === 120, long);
    const bdis = await page.evaluate(() => [...document.querySelectorAll('#gsx-zd-amline bdi')].map(x => x.innerText));
    T('the owner\'s words sit in bdi elements, so a right-to-left name cannot move the app\'s own words', JSON.stringify(bdis) === JSON.stringify([AM, LOT].map(String)) || JSON.stringify(bdis) === JSON.stringify(['Hornady American Whitetail 150 gr', '3150523']), bdis);
    T('recording with typed words keeps them with the record, empties the boxes, and shows them as the owner\'s words with a Change button read with them',
      !!r && r.am === AM && r.lot === LOT && a.newAm === '' && a.newLot === '' && a.line === 'Ammunition you zeroed with, as you typed it: ' + AM + ', lot ' + LOT + '.' && a.btn === 'Change' && a.btnDesc === 'gsx-zd-amline' && a.msgLive && a.msg === '' &&
      b.msg === 'Recorded: 100 yd zero, shot ' + nice(days.today) + '.', { a, r, msg: b.msg });
    T('under a record, the form for a new zero is a group named "Zeroed again?", with its own empty boxes and a button that copies in the words typed before',
      JSON.stringify(a.group) === JSON.stringify(['group', 'gsx-zd-again', 'Zeroed again? Record the new zero here.']) && a.same === 'Same ammunition as before' && a.sameDesc === 'gsx-zd-amline' && b.t.includes(' | Shooting other ammunition now? It can move where your shots land: shoot a group with it at a target to check your zero before you rely on it. | Sources: Shooting Illustrated: Rifle Zero with Different Ammo | '), { a, t: b.t });
    // the saved picture carries none of it
    const pic = await page.evaluate(async () => {
      const seen = [], P = CanvasRenderingContext2D.prototype, orig = P.fillText;
      P.fillText = function (x) { seen.push(String(x)); return orig.apply(this, arguments); };
      try { const x = [...document.querySelectorAll('[aria-label="Zero and holdover card"] button')].find(y => y.innerText.trim().toLowerCase() === 'save card as a picture'); if (x) x.click(); await new Promise(res => setTimeout(res, 500)); } finally { P.fillText = orig; }
      return seen;
    });
    T('the saved picture carries none of the typed words (its table is for the load picked), and still names the day of the zero', pic.length > 10 && !pic.some(x => x.includes('Hornady American') || x.includes(LOT)) && pic.some(x => x.includes("owner's record: zeroed " )), pic.filter(x => /Made with|Hornady|3150523/.test(x)));
    await closeCard();
    let s = await sum();
    T('the build summary shows the ammunition as the owner typed it, and never the lot (it sits under the gun\'s recall check)', !!s && s.t.includes(' | Ammunition you zeroed with, as you typed it: ' + AM + '.') && !s.t.includes(LOT), s);
    // the owner file and the file it saves
    const { ownerOpen, owner, fileOf } = ownerHelpers();
    await ownerOpen();
    const ow = (await owner()) || {}, fl = await fileOf();
    T('the owner file names the ammunition the owner typed and the load picked on the zero card; the file it saves says the same in the third person',
      ow.zero === 'ZERO ON RECORD | 100 yd, shot ' + nice(days.today) + '. Ammunition you zeroed with, as you typed it: ' + AM + ', lot ' + LOT + '. Gunsemble does not check your lot against recalls. Load picked on the zero card: ' + FMJ + '. It goes into the owner file when you save it.' &&
      !!fl.row && fl.row.startsWith('100 yd, shot ' + nice(days.today) + '. Ammunition the owner zeroed with, as typed: <bdi>' + AM + '</bdi>, lot <bdi>' + LOT + '</bdi>. Gunsemble did not check the lot against recalls. Recorded with: Scope: ' + VXF + ';') && fl.row.includes('; Load picked in Gunsemble: ' + FMJ + '.'), { zero: ow.zero, row: fl.row });
    await page.keyboard.press('Escape'); await page.waitForTimeout(400);
    // Change: the boxes open filled in, and the form for a new zero waits
    await zeroCard();
    const r0 = JSON.stringify(await rec());
    await key('#gsx-zd-am-edit');
    a = await am();
    T('Change opens the boxes filled in, as a group, with focus in the first; the line above Save says it is only for this zero; the form for a new zero is hidden meanwhile',
      a.ed && a.edAm === AM && a.edLot === LOT && a.focus === 'gsx-zd-ed-am' && a.edRole === 'group' && a.edNote === 'Only for your zero of ' + nice(days.today) + '. Zeroed again with other ammunition since? Cancel and record a new zero instead.' &&
      a.saveDesc === 'gsx-zd-ed-note' && a.edAmDesc === 'gsx-zd-ed-am-h gsx-zd-ed-note' && a.edLotDesc === 'gsx-zd-ed-lot-h' && !a.day && a.rec === null && a.btn === null && a.group === null, a);
    await page.focus('#gsx-zd-ed-am'); await page.keyboard.press('End'); await page.keyboard.type(' SP'); await page.waitForTimeout(250);
    await key('#gsx-zd-ed-save');
    a = await am(); r = await rec();
    const rest = x => { const y = Object.assign({}, x); delete y.am; delete y.lot; return JSON.stringify(y); };
    T('Save writes the words and nothing else, says so in a live region, closes the boxes and puts focus back on Change',
      !!r && r.am === AM + ' SP' && r.lot === LOT && rest(r) === rest(JSON.parse(r0)) && a.msg === 'Saved with your record.' && !a.msgWarn && !a.ed && a.focus === 'gsx-zd-am-edit' && a.line === 'Ammunition you zeroed with, as you typed it: ' + AM + ' SP, lot ' + LOT + '.' && a.day, { a, r });
    await key('#gsx-zd-am-edit'); await typeIn('#gsx-zd-ed-lot', 'zzz'); await key('#gsx-zd-ed-cancel');
    a = await am();
    T('Cancel leaves the record as it was, says nothing was changed, and puts focus back on Change', a.msg === 'Nothing was changed.' && !a.ed && a.focus === 'gsx-zd-am-edit' && (await rec()).lot === LOT, a);
    await key('#gsx-zd-am-edit'); await key('#gsx-zd-ed-save');
    a = await am();
    T('Save with nothing changed says so too', a.msg === 'Nothing was changed.' && !a.ed && a.focus === 'gsx-zd-am-edit', a);
    await key('#gsx-zd-am-edit'); await typeIn('#gsx-zd-ed-am', 'qq'); await page.keyboard.press('Escape'); await page.waitForTimeout(450);
    const escOnce = await am(), cardOpen = !!(await page.$('[aria-label="Zero and holdover card"]'));
    T('Escape in those boxes closes them as Cancel does, and leaves the card open; the record is as it was', !escOnce.ed && cardOpen && escOnce.msg === 'Nothing was changed.' && escOnce.focus === 'gsx-zd-am-edit' && (await rec()).am === AM + ' SP', { escOnce, cardOpen });
    // a browser that keeps nothing
    await key('#gsx-zd-am-edit'); await typeIn('#gsx-zd-ed-lot', '9', false);
    await page.evaluate(() => { window.__gsxSetItem = Storage.prototype.setItem; Storage.prototype.setItem = function () { throw new Error('blocked'); }; });
    try { await key('#gsx-zd-ed-save'); a = await am(); } finally { await page.evaluate(() => { Storage.prototype.setItem = window.__gsxSetItem; delete window.__gsxSetItem; }); }
    T('a save the browser refuses says so as a warning and leaves the boxes open with the words in them', a.msg === 'Nothing was saved. This browser is not letting Gunsemble save the change.' && a.msgWarn && a.ed && a.edLot === LOT + '9' && (await rec()).lot === LOT, a);
    await key('#gsx-zd-ed-cancel');
    const rSaved = JSON.stringify(await rec());
    // Same ammunition as before, and a press that would record nothing new
    await key('#gsx-zd-same');
    a = await am();
    T('Same ammunition as before copies the words into the boxes for a new zero, with focus in the first', a.newAm === AM + ' SP' && a.newLot === LOT && a.focus === 'gsx-zd-am', a);
    await key('#gsx-zd-rec');
    const msgSame = (await am()).msgMain, rSame = JSON.stringify(await rec());
    await typeIn('#gsx-zd-lot', 'B'); await key('#gsx-zd-rec');
    const other = await am();
    T('with the same setup, day and distance, Record says it is already on record and writes nothing; other words typed move into the boxes that correct its words, ready to save, and leave the boxes for a new zero',
      msgSame === 'This is already on record: 100 yd zero, shot ' + nice(days.today) + '.' && rSame === rSaved && JSON.stringify(await rec()) === rSaved &&
      other.ed && other.edAm === AM + ' SP' && other.edLot === LOT + 'B' && other.focus === 'gsx-zd-ed-save' && other.msgMain === '' &&
      other.msg === 'This is already on record: 100 yd zero, shot ' + nice(days.today) + '. What you typed is in the boxes above: press Save to keep it with this zero, or Cancel.', { msgSame, other });
    await key('#gsx-zd-ed-save');
    a = await am();
    T('Save then keeps those words with the zero on record, and the boxes for a new zero are empty', (await rec()).lot === LOT + 'B' && a.msg === 'Saved with your record.' && a.newAm === '' && a.newLot === '' && rest(await rec()) === rest(JSON.parse(rSaved)), { a, r: await rec() });
    await key('#gsx-zd-am-edit'); await typeIn('#gsx-zd-ed-lot', LOT, true); await key('#gsx-zd-ed-save');
    await page.evaluate(k => localStorage.removeItem(k), K10);
    await page.evaluate(() => window.__gs.gsxStore().setState({ ammoLoad: null }));
  } catch (e) { all.push({ g: 'ammo', name: 'ammo checks ran', ok: false, got: String(e).slice(0, 300) }); }

  if (run('ammo3')) try {
    const T = (name, cond, info) => all.push({ g: 'ammo3', name, ok: !!cond, got: cond ? undefined : info });
    const { nice, blk, sum, key, days: dayList } = zdHelpers();
    const days = await dayList();
    const { XPRA, AM, LOT, rec, typeIn, am } = ammoHelpers();
    let a, r, b, s;
    // a zero on record with words typed for it
    await page.evaluate(k => localStorage.removeItem(k), K10);
    await page.evaluate(() => window.__gs.gsxStore().setState({ ammoLoad: null }));
    await openFa(XPRA); await pickChip('.308 Winchester'); await setPick('optic', 'ba-op-vxf');
    await zeroCard(); await typeIn('#gsx-zd-am', AM + ' SP'); await typeIn('#gsx-zd-lot', LOT); await key('#gsx-zd-rec');
    r = await rec();
    T('(a zero on record with words typed for it, for the checks that follow)', !!r && r.am === AM + ' SP' && r.lot === LOT, r);
    // a new zero: the words typed for the old one are not carried over
    await typeIn('#gsx-zd-am', '', true); await typeIn('#gsx-zd-lot', '', true);
    await page.fill('#gsx-zd-day', days.earlier); await page.waitForTimeout(250);
    await key('#gsx-zd-rec');
    const asked = await am();
    await typeIn('#gsx-zd-am', 'F');
    const dropped = await am();
    await page.focus('#gsx-zd-am'); await page.keyboard.press('Backspace'); await page.waitForTimeout(250);
    await key('#gsx-zd-rec');
    const asked2 = await am();
    await key('#gsx-zd-am-edit');
    const edWhileAsked = await am();
    await key('#gsx-zd-ed-cancel');
    const afterCancel = await am();
    T('a Replace asked with empty boxes says the words typed for the old zero are not carried over; typing in a box, or opening Change, drops the question',
      asked.msgMain === 'This replaces your 100 yd zero shot ' + nice(days.today) + ' with a 100 yd zero shot ' + nice(days.earlier) + '. The ammunition you typed for the old one is not carried over. Press Replace it to go on.' && asked.rec === 'Replace it' &&
      dropped.rec === 'Replace with a new 100 yd zero' && dropped.msgMain === '' && asked2.rec === 'Replace it' && edWhileAsked.ed && afterCancel.rec === 'Replace with a new 100 yd zero' && afterCancel.msgMain === '',
      { asked: asked.msgMain, dropped: [dropped.rec, dropped.msgMain], edWhileAsked: edWhileAsked.ed, afterCancel: [afterCancel.rec, afterCancel.msgMain] });
    await key('#gsx-zd-rec'); await key('#gsx-zd-rec');
    a = await am(); r = await rec();
    T('pressed twice, Replace records the new zero without the old words, and the line says none were added, with an Add it button; the line under it keeps no message about the old record',
      !!r && r.at === days.earlier && !('am' in r) && !('lot' in r) && a.line === 'Ammunition you zeroed with: not added.' && a.btn === 'Add it' && a.same === null && a.msg === '' && a.msgMain === 'Recorded: 100 yd zero, shot ' + nice(days.earlier) + '.', { a, r });
    // a Record the browser refuses keeps the words typed; a Replace the browser keeps empties the boxes
    await page.fill('#gsx-zd-day', days.today); await page.waitForTimeout(250);
    await typeIn('#gsx-zd-am', 'Winchester Power-Point 150 gr'); await typeIn('#gsx-zd-lot', 'WPP-1');
    await key('#gsx-zd-rec');
    await page.evaluate(() => { window.__gsxSetItem = Storage.prototype.setItem; Storage.prototype.setItem = function () { throw new Error('blocked'); }; });
    let refusedRec;
    try { await key('#gsx-zd-rec'); refusedRec = await am(); } finally { await page.evaluate(() => { Storage.prototype.setItem = window.__gsxSetItem; delete window.__gsxSetItem; }); }
    T('a Replace the browser refuses says so and keeps the words in the boxes', refusedRec.msgMain === 'This browser is not letting Gunsemble save the record.' && refusedRec.newAm === 'Winchester Power-Point 150 gr' && refusedRec.newLot === 'WPP-1' && (await rec()).at === days.earlier, refusedRec);
    await key('#gsx-zd-rec'); await key('#gsx-zd-rec');
    a = await am(); r = await rec();
    T('a Replace the browser keeps records the words typed for the new zero and empties the boxes', !!r && r.at === days.today && r.am === 'Winchester Power-Point 150 gr' && r.lot === 'WPP-1' && a.newAm === '' && a.newLot === '', { a, r });
    // the record changed in another tab while its words are open here: the boxes close, nothing is written over it
    await key('#gsx-zd-am-edit'); await typeIn('#gsx-zd-ed-lot', 'X');
    await aux.evaluate(k => { const o = JSON.parse(localStorage.getItem(k)); o['winchester-xpr'].zd.am = 'Federal Fusion 150 gr'; o['winchester-xpr'].zd.lot = '2A1234'; localStorage.setItem(k, JSON.stringify(o)); }, K10);
    await page.waitForTimeout(800);
    a = await am(); r = await rec();
    T('when another tab changes the record while its words are open here, the boxes close, the other tab\'s words stay, a warning says nothing was saved, and focus stays in the card',
      !a.ed && r.am === 'Federal Fusion 150 gr' && r.lot === '2A1234' && a.msg === 'Your zero on record was changed in another tab, so what you typed here was not saved.' && a.msgWarn && a.focus === 'gsx-zd-am-edit', { a, r });
    await key('#gsx-zd-am-edit');
    await aux.evaluate(k => { const o = JSON.parse(localStorage.getItem(k)); delete o['winchester-xpr'].zd; localStorage.setItem(k, JSON.stringify(o)); }, K10);
    await page.waitForTimeout(800);
    a = await am();
    T('when another tab removes the record while its words are open here, the card says so and focus goes to the button that records a zero',
      !a.ed && a.line === null && a.msgMain === 'Your zero on record was removed in another tab, so what you typed for it was not saved.' && a.focus === 'gsx-zd-rec' && (await rec()) === null, a);
    await key('#gsx-zd-rec');
    r = await rec();
    T('(a zero recorded again, for the checks that follow)', !!r && !('am' in r), r);
    // Add it, then words that look like code, then emptying both
    await key('#gsx-zd-am-edit'); await typeIn('#gsx-zd-ed-am', '<img src=x onerror="window.__gsxInj=1">'); await key('#gsx-zd-ed-save');
    a = await am(); b = (await blk()) || {};
    const inj = await page.evaluate(() => ({ img: !!document.querySelector('section[aria-label="Your zero"] img'), ran: window.__gsxInj === 1 }));
    await key('#gsx-zd-am-edit'); await page.focus('#gsx-zd-ed-am'); await page.keyboard.press('Control+A'); await page.keyboard.press('Backspace');
    await page.keyboard.insertText('ABC DEF\u202e'); await page.focus('#gsx-zd-ed-lot'); await page.keyboard.insertText('\u202e123'); await page.waitForTimeout(250); await key('#gsx-zd-ed-save');
    const bidi = await am(), rb = await rec();
    T('an invisible right-to-left override pasted with the words is taken out, so the line reads in order', rb.am === 'ABC DEF' && rb.lot === '123' && bidi.line === 'Ammunition you zeroed with, as you typed it: ABC DEF, lot 123.', { line: bidi.line, rb });
    await key('#gsx-zd-am-edit'); await page.focus('#gsx-zd-ed-am'); await page.keyboard.press('Control+A'); await page.keyboard.press('Backspace');
    await page.keyboard.type('<img src=x onerror="window.__gsxInj=1">'); await page.focus('#gsx-zd-ed-lot'); await page.keyboard.press('Control+A'); await page.keyboard.press('Backspace'); await key('#gsx-zd-ed-save');
    a = await am();
    T('Add it saves words that look like code as plain text: nothing in them runs or is drawn (the bdi element is the app\'s own)', a.line === 'Ammunition you zeroed with, as you typed it: <img src=x onerror="window.__gsxInj=1">.' && !inj.img && !inj.ran && a.msg === 'Saved with your record.', { a, inj });
    await closeCard();
    s = await sum();
    const sInj = await page.evaluate(() => !!document.querySelector('#gsx-zd-sum img'));
    T('the build summary shows them as text too', !!s && s.t.includes('Ammunition you zeroed with, as you typed it: <img src=x onerror="window.__gsxInj=1">.') && !sInj, s);
    await zeroCard();
    await key('#gsx-zd-am-edit'); await typeIn('#gsx-zd-ed-am', '', true); await key('#gsx-zd-ed-save');
    a = await am(); r = await rec();
    T('emptying the box and saving takes the words away, says so, and the line says none were added', a.msg === 'What you typed was removed from your record.' && a.line === 'Ammunition you zeroed with: not added.' && a.btn === 'Add it' && !!r && !('am' in r), { a, r });
    await closeCard();
    s = await sum();
    T('with nothing typed, the build summary adds no line about ammunition', !!s && !/Ammunition you zeroed with/.test(s.t), s);
    await page.evaluate(k => localStorage.removeItem(k), K10);
    await page.evaluate(() => window.__gs.gsxStore().setState({ ammoLoad: null }));
  } catch (e) { all.push({ g: 'ammo3', name: 'ammo3 checks ran', ok: false, got: String(e).slice(0, 300) }); }

  if (run('ammo2')) try {
    const T = (name, cond, info) => all.push({ g: 'ammo2', name, ok: !!cond, got: cond ? undefined : info });
    const { nice, blk, sum, key, days: dayList } = zdHelpers();
    const { save, ids, pick, stash, clearLib, unstash, ZDB, gunRec } = linkHelpers();
    const { ownerOpen, fileOf } = ownerHelpers();
    const days = await dayList();
    const kept = await stash();
    const LQ = '“', RQ = '”', q = n => LQ + n + RQ, AM = 'Federal Fusion 150 gr', LOT = '2A1234', VXF = 'Leupold VX-Freedom 3-9x40';
    const typeIn = async (sel, txt, clear) => { await page.focus(sel); if (clear) { await page.keyboard.press('Control+A'); await page.keyboard.press('Backspace'); } await page.keyboard.type(txt); await page.waitForTimeout(250); };
    try {
      await clearLib();
      await page.evaluate(() => window.__gs.gsxStore().setState({ ammoLoad: null }));
      await openFa(XPR); await pickChip('.308 Winchester'); await pick('optic', 'ba-op-vxf');
      // recorded on a build that is not saved: the record is shared by the gun's unsaved builds
      await zeroCard(); await typeIn('#gsx-zd-am', AM); await typeIn('#gsx-zd-lot', LOT); await key('#gsx-zd-rec'); await closeCard();
      const shared = await gunRec(XPR);
      await save('Range rifle');
      const s = await sum();
      T('once the build is saved, the summary names the shared record by the ammunition typed for it (not its lot)',
        !!shared && shared.am === AM && !!s && s.t === 'This saved build has no zero record yet | All unsaved Winchester XPR builds share a zero record: 100 yd with the ' + VXF + ', shot ' + nice(days.today) + '; ammunition you zeroed with, as you typed it: ' + AM + '. If it is for this gun, open the zero card to move it to ' + q('Range rifle') + '.', { shared, s });
      await zeroCard();
      const lt = await page.evaluate(() => { const x = document.querySelector('#gsx-zd-loose'); return x ? x.innerText.replace(/\n+/g, ' | ').trim() : null; });
      T('and so does the card\'s offer to move it', lt === 'A zero record shared by unsaved builds | All unsaved Winchester XPR builds share this record: 100 yd zero with the ' + VXF + ', shot ' + nice(days.today) + '; ammunition you zeroed with, as you typed it: ' + AM + '. If it is for this gun, move it to ' + q('Range rifle') + '. It then stops showing on unsaved builds. | Move the record to this saved build', lt);
      await key('#gsx-zd-move');
      const id = (await ids())['Range rifle'], moved = ((await ZDB())[id] || {})[XPR] || null;
      const line = await page.evaluate(() => { const x = document.getElementById('gsx-zd-amline'); return x ? x.innerText.trim() : null; });
      T('moved to the saved build, the record keeps the words typed for it, and they are shown there', !!moved && moved.am === AM && moved.lot === LOT && (await gunRec(XPR)) === null && line === 'Ammunition you zeroed with, as you typed it: ' + AM + ', lot ' + LOT + '.', { moved, line });
      await key('#gsx-zd-am-edit'); await typeIn('#gsx-zd-ed-lot', '2A1235', true); await key('#gsx-zd-ed-save');
      const fixed = ((await ZDB())[id] || {})[XPR] || null;
      T('Change corrects the saved build\'s own record, and nothing goes back to the shared one', !!fixed && fixed.lot === '2A1235' && fixed.am === AM && (await gunRec(XPR)) === null, fixed);
      await closeCard();
      await ownerOpen();
      const fl = await fileOf();
      T('the owner file saved for that build carries the words', !!fl.row && fl.row.startsWith('100 yd, shot ' + nice(days.today) + '. Ammunition the owner zeroed with, as typed: <bdi>' + AM + '</bdi>, lot <bdi>2A1235</bdi>. Gunsemble did not check the lot against recalls. Recorded with: '), fl.row);
      await page.keyboard.press('Escape'); await page.waitForTimeout(400);
      // a pump shotgun: its loads fire slugs
      const { plat, cart } = zd2Helpers(blk);
      await plat('shotgun');
      await setPick('barrel', 'sg-bbl-28vr'); await setPick('opticMount', 'sg-om-rail'); await setPick('optic', 'op-510c'); await cart('12ga');
      await zeroCard();
      const sg = await page.evaluate(() => ({ h: (document.getElementById('gsx-zd-am-h') || {}).innerText, will: (document.getElementById('gsx-zd-will') || {}).innerText, n: document.querySelectorAll('#gsx-z-load option').length }));
      T('on a shotgun the boxes ask for the slug\'s weight and the line above the button never says bullet; with one load in the Load list (12 gauge lists one) it does not ask about the Load list',
        sg.h === 'As printed on the box: maker, product name and slug weight.' && (sg.n > 1 ? / If the Load list above has the slug you shot, pick it first\.$/.test(sg.will) : !/Load list/.test(sg.will)) && !/bullet/.test(sg.will), sg);
      await closeCard();
    } finally { await unstash(kept); }
  } catch (e) { all.push({ g: 'ammo2', name: 'ammo2 checks ran', ok: false, got: String(e).slice(0, 300) }); }

  if (run('seat')) try {
    const S = (name, cond, info) => all.push({ g: 'seat', name, ok: !!cond, got: cond ? undefined : info });
    await seatWhereInstall();
    const res = {}, second = {};
    for (const id of SEAT_PLATS) {
      let r = await seatSweep(id, 'dot'), k1 = 'a red dot';
      if (r.none) { r = await seatSweep(id, 'first'); k1 = 'an optic'; }
      res[id] = Object.assign(r, { kind: k1 });
      let r2 = await seatSweep(id, 'scope'), k2 = 'a scope';
      if (r2.none) { r2 = await seatSweep(id, 'magnified'); k2 = 'a magnified optic'; }
      if (!r2.none) second[id] = Object.assign(r2, { kind: k2 });
    }
    const errs = SEAT_PLATS.filter(id => !res[id] || res[id].err || res[id].skip).concat(Object.keys(second).filter(id => second[id].err || second[id].skip));
    S('an optic can be placed (drawn at least 1 mm above the bore) on a build of every platform', !errs.length, SEAT_PLATS.map(id => id + ':' + JSON.stringify(res[id] && (res[id].err || res[id].skip || 'ok'))).join(' '));
    S('seven platforms offer a scope or other magnified optic as well as a red dot, and both kinds are swept there', Object.keys(second).join() === 'ar15,bolt,lever,rimfire,classic,pcc,bullpup', Object.keys(second).map(id => id + ':' + second[id].kind));
    const missing = await page.evaluate(async () => {
      const g = window.__gs, t = g.o2.t, st = () => g.ue.getState(), out = [];
      for (const [id, seat] of Object.entries(t.zdSeat)) { await st().openPlatform(id); await new Promise(r => setTimeout(r, 300)); const d = st().def; ['o', 'i', 'b', 'f'].forEach(k => (seat[k] || []).forEach(s => { if (!d.slots.find(x => x.id === s)) out.push(id + ':' + s); })); }
      return out;
    });
    S('each slot the record names for a platform is one that platform has', !missing.length, missing);
    if (!errs.length) {
      S('the part list of every platform starts with the sight, names each part once, and always holds the barrel',
        SEAT_PLATS.every(id => { const k = res[id].keys; return k[0] === 'sight' && new Set(k).size === k.length && k.includes('barrel') && res[id].labels.every(l => typeof l === 'string' && l.length > 2) && res[id].names.every(x => typeof x === 'string' && x.length > 2); }), SEAT_PLATS.map(id => id + ':' + res[id].keys.join('+')).join(' '));
      S('what carries the optic, and the frame, receiver or action under it, is in the list where the platform has such a part',
        JSON.stringify(SEAT_PLATS.map(id => res[id].keys.filter(k => /^seat/.test(k)).join('+'))) === JSON.stringify(['', 'seat', 'seat:scopeBase+seat:rings', 'seat:rail+seat:receiver', 'seat:rail+seat:sights+seat:action', 'seat', 'seat:opticMount', '', '', '', 'seat:slide+seat:opticPlate', 'seat:opticMount+seat:frame', 'seat:slide', 'seat:slide']),
        SEAT_PLATS.map(id => id + ':' + res[id].keys.join('+')).join(' '));
      S('the muzzle end is in every list: the muzzle device, or the choke tube on the two shotguns (the revolver has neither slot)',
        SEAT_PLATS.every(id => { const k = res[id].keys; return id === 'revolver' ? !k.includes('muzzle') && !k.includes('choke') : k.includes(id === 'shotgun' || id === 'breakaction' ? 'choke' : 'muzzle'); }), SEAT_PLATS.map(id => id + ':' + res[id].keys.join('+')).join(' '));
      for (const id of SEAT_PLATS) for (const r of [res[id], second[id]].filter(Boolean)) {
        S('on the ' + id + ' platform with ' + r.kind + ', no single part change moves the optic without the record reporting a difference (' + r.n + ' changes tried, ' + r.moved + ' moved it: ' + (r.movers.join(', ') || 'none') + ')', r.n >= 20 && !r.bad.length && !r.lost, { optic: r.optic, n: r.n, moved: r.moved, bad: r.bad.slice(0, 6), reopened: r.reopened, lost: r.lost });
      }
    }
    // the two platforms with more than one place for an optic: the record's entry names the place the model uses
    const two = await page.evaluate(async () => {
      const g = window.__gs, t = g.o2.t, st = () => g.ue.getState(), out = {};
      const pos = () => { const s = st(), p = ((s.assembly || {}).parts || []).filter(p => p.slot === 'optic' && p.at && isFinite(p.at[1]))[0]; return p && s.build.picks.optic ? [Math.round(p.at[0]), Math.round(p.at[1])].join() : null; };
      const seat = () => { const e = t.zdHold(st().def, st().build).filter(e => e.k === 'seat')[0]; return e ? e.id + ' (' + e.l + ': ' + e.n + ')' : null; };
      const run = async (plat, cases) => {
        const rows = [];
        for (const c of cases) {
          await st().openPlatform(plat); await new Promise(r => setTimeout(r, 400));
          c.forEach(p => st().setPick(p[0], p[1]));
          rows.push({ c: c.map(p => p.join('=')).join(' '), picked: st().build.picks.optic || null, pos: pos(), seat: seat() });
        }
        return rows;
      };
      const dot = ['optic', 'op-510c'], scope = ['optic', 'cl-op-vxf'];
      out.ak = await run('ak', [[dot], [['opticMount', 'ak-om-side'], dot], [['dustCover', 'ak-dc-rail'], dot], [['dustCover', 'ak-dc-tws'], dot], [['opticMount', 'ak-om-ultimak'], dot], [['dustCover', 'ak-dc-rail'], ['opticMount', 'ak-om-ultimak'], dot]]);
      out.classic = await run('classic', [[['opticMount', 'cl-om-sa'], scope], [['opticMount', 'cl-om-sadlak'], scope], [['opticMount', 'cl-om-bassett'], scope], [['opticMount', 'cl-om-sa'], ['handguard', 'cl-hg-ultimak'], scope],
        [['opticMount', 'cl-om-sa'], dot], [['handguard', 'cl-hg-ultimak'], dot], [['opticMount', 'cl-om-sa'], ['handguard', 'cl-hg-ultimak'], dot], [['stock', 'cl-st-chassis'], dot], [['opticMount', 'cl-om-sa'], ['stock', 'cl-st-chassis'], dot]]);
      return out;
    });
    // wherever the model draws the same optic at another place, the record's entry differs
    const apart = rows => rows.every(a => a.picked && a.pos && a.seat && rows.every(b => a.picked !== b.picked || a.pos === b.pos || a.seat !== b.seat));
    const where = rows => JSON.stringify(rows.map(r => (r.seat || '').split(' ')[0]));
    S('on the AK, the record names the place the optic sits: the gas-tube mount or the side mount when one is on, else a railed top cover',
      apart(two.ak) && where(two.ak) === JSON.stringify(['opticMount:none', 'opticMount:ak-om-side', 'dustCover:ak-dc-rail', 'dustCover:ak-dc-tws', 'opticMount:ak-om-ultimak', 'opticMount:ak-om-ultimak']) && two.ak.every(r => /\(Optic mount: /.test(r.seat)), two.ak);
    S('on the M1A-type rifles, a scope is on the receiver mount whatever else is on the rifle, and a red dot goes forward when there is a scout handguard or a chassis stock',
      apart(two.classic) && where(two.classic) === JSON.stringify(['opticMount:cl-om-sa', 'opticMount:cl-om-sadlak', 'opticMount:cl-om-bassett', 'opticMount:cl-om-sa', 'opticMount:cl-om-sa', 'handguard:cl-hg-ultimak', 'handguard:cl-hg-ultimak', 'stock:cl-st-chassis', 'stock:cl-st-chassis']) &&
      new Set(two.classic.slice(5).map(r => r.pos.split(',')[1])).size === 1 && two.classic[4].pos !== two.classic[5].pos, two.classic);
    // iron sights, sights that are part of the gun, and nothing to aim with
    const irons = await page.evaluate(async () => {
      const g = window.__gs, t = g.o2.t, st = () => g.ue.getState(), out = {};
      const hold = () => t.zdHold(st().def, st().build).map(e => e.k + '=' + e.id + ' [' + e.l + ': ' + e.n + ']');
      await st().openPlatform('ar15'); await new Promise(r => setTimeout(r, 400)); st().setPick('optic', null); out.ar = hold();
      st().setPick('sights', null); out.arNone = hold();
      await st().openPlatform('ak'); await new Promise(r => setTimeout(r, 400)); out.ak = hold();
      await st().openPlatform('pistol'); await new Promise(r => setTimeout(r, 400)); st().setPick('optic', null); out.pistol = hold();
      await st().openPlatform('bolt'); await new Promise(r => setTimeout(r, 400)); st().setPick('optic', null); out.bolt = hold();
      await st().openFirearm('glock-19-gen5-mos'); await new Promise(r => setTimeout(r, 900)); out.glock = hold();
      return out;
    });
    S("with iron sights, an AR's record follows the handguard its front sight clamps to, and a pistol's follows the slide",
      /^sight=s:si-mbus \[Iron sights: /.test(irons.ar[0]) && irons.ar.map(x => x.split('=')[0]).join() === 'sight,seat:handguard,barrel,muzzle' && irons.pistol.map(x => x.split('=')[0]).join() === 'sight,seat:slide,barrel,muzzle' && /^sight=s:/.test(irons.pistol[0]), irons);
    S("an AK's own sights are named as part of the rifle, and a build with nothing to aim with says so",
      irons.ak[0] === "sight=s:builtin [Iron sights: the rifle's own sights]" && irons.arNone[0] === 'sight=none [Sight: none on the build]' && irons.arNone.map(x => x.split('=')[0]).join() === 'sight,barrel,muzzle' && irons.bolt[0] === 'sight=none [Sight: none on the build]', irons);
    S('a listed pistol is followed by its sight, slide, barrel and muzzle device',
      irons.glock.map(x => x.split('=')[0]).join() === 'sight,seat:slide,barrel,muzzle' && irons.glock.every(x => !/undefined|: \]/.test(x)), irons.glock);
  } catch (e) { all.push({ g: 'seat', name: 'seat checks ran', ok: false, got: String(e).slice(0, 300) }); }

  if (run('seat2')) try {
    const S = (name, cond, info) => all.push({ g: 'seat2', name, ok: !!cond, got: cond ? undefined : info });
    await seatWhereInstall();
    // the optic slid to each end of its rail, then every other slot changed one option at a time
    const slid = {};
    for (const id of SEAT_PLATS) for (const end of ['min', 'max']) {
      const r = await seatSweep(id, 'dot', null, end);
      if (r.none) { const r1 = await seatSweep(id, 'first', null, end); if (!r1.skip) slid[id + ' ' + end] = r1; }
      else if (!r.skip) slid[id + ' ' + end] = r;
    }
    const slidPlats = [...new Set(Object.keys(slid).map(k => k.split(' ')[0]))];
    S('the optic slides along its rail on nine platforms (not on the handguns, the revolver or the over/under), and can be slid to each end',
      slidPlats.join() === 'ar15,ak,bolt,lever,rimfire,classic,shotgun,pcc,bullpup' && Object.values(slid).every(r => !r.err) && Object.keys(slid).length === 18, Object.keys(slid).map(k => k + ':' + (slid[k].err || slid[k].off)));
    for (const k of Object.keys(slid)) {
      const r = slid[k];
      if (r.err) continue;
      S('on the ' + k.replace(' min', ' platform with the optic slid all the way back').replace(' max', ' platform with the optic slid all the way forward') + ' (' + r.off + ' slots), no single part change moves it without the record reporting a difference (' + r.n + ' changes, ' + r.moved + ' moved it: ' + (r.movers.join(', ') || 'none') + ')',
        r.n >= 20 && !r.bad.length && !r.lost && r.keys[0] === 'sight', { n: r.n, bad: r.bad.slice(0, 6), lost: r.lost, keys: r.keys });
    }
    S('on the carbine, slid forward the optic stands on the handguard: the record then follows the handguard, and other handguards move the optic',
      !!slid['pcc max'] && slid['pcc max'].keys.includes('seat:handguard') && slid['pcc max'].movers.includes('handguard') && !(slid['pcc min'] || { keys: ['seat:handguard'] }).keys.includes('seat:handguard'), [slid['pcc max'] && slid['pcc max'].keys, slid['pcc min'] && slid['pcc min'].keys]);
    // builds with many slots set at random (and the optic slid at random): two builds the record cannot tell apart must have the optic in the same place
    const rnd = await page.evaluate(async plats => {
      const g = window.__gs, t = g.o2.t, st = () => g.ue.getState(), out = {};
      let seed = 12345; const rand = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
      for (const id of plats) {
        await st().openPlatform(id); await new Promise(r => setTimeout(r, 400));
        const def = st().def, slot = k => def.slots.find(s => s.id === k);
        const optic = () => ((st().assembly || {}).parts || []).filter(p => p.slot === 'optic' && p.at && isFinite(p.at[1]))[0];
        const pos = () => { const w = window.__gsxWhere(); return w ? Math.round(w[0]) + ',' + Math.round(w[1] * 2) / 2 : 'none'; };
        const tags = o => o.tags || [];
        const want = slot('optic').options.filter(o => tags(o).includes('dot'))[0] || slot('optic').options[0];
        st().setPick('optic', want.id);
        if (pos() === 'none') { const cands = ['opticMount', 'rail', 'slide', 'handguard', 'scopeBase'].filter(k => slot(k)); outer: for (const k of cands) for (const o of slot(k).options) { st().setPick(k, o.id); st().setPick('optic', want.id); if (pos() !== 'none') break outer; } }
        if (pos() === 'none') { out[id] = { err: 'optic could not be placed' }; continue; }
        const code = st().code(), free = def.slots.filter(sl => sl.id !== 'optic' && !(id === 'breakaction' && sl.id === 'action'));
        const sig = () => t.zdHold(st().def, st().build).map(e => e.k + '=' + e.id + (e.o ? '@' + e.o : '')).join(' ; ');
        const groups = {}; let made = 0;
        const note = () => { const k = sig(), p = pos(); (groups[k] = groups[k] || {}); (groups[k][p] = groups[k][p] || []).push(st().code()); };
        note();
        for (let i = 0; i < 70; i++) {
          await st().openCode(code);
          const n = 1 + Math.floor(rand() * Math.min(5, free.length));
          for (let j = 0; j < n; j++) {
            const sl = free[Math.floor(rand() * free.length)], opts = sl.options.map(o => o.id).concat(sl.optional ? [null] : []);
            st().setPick(sl.id, opts[Math.floor(rand() * opts.length)]);
          }
          const p = optic();
          if (p && p.travel && rand() < 0.5) { const goal = p.travel.min + Math.floor(rand() * (p.travel.max - p.travel.min + 1)); for (let k = 0; k < 80 && ((st().build.offsets || {}).optic || 0) !== goal; k++) st().nudge('optic', goal > ((st().build.offsets || {}).optic || 0) ? 1 : -1); }
          made++; note();
        }
        const bad = Object.keys(groups).filter(k => Object.keys(groups[k]).length > 1).map(k => ({ sig: k, places: Object.keys(groups[k]).map(p => p + ' x' + groups[k][p].length + ' e.g. ' + groups[k][p][0]) }));
        out[id] = { made, sigs: Object.keys(groups).length, bad: bad.slice(0, 3), nbad: bad.length };
      }
      return out;
    }, SEAT_PLATS);
    for (const id of SEAT_PLATS) {
      const r = rnd[id] || { err: 'not run' };
      S('on the ' + id + ' platform, ' + (r.made || 0) + ' builds with up to five slots set at random' + (['ar15', 'ak', 'bolt', 'lever', 'rimfire', 'classic', 'shotgun', 'pcc', 'bullpup'].includes(id) ? ' and the optic slid at random' : '') + ' (' + (r.sigs || 0) + ' different records): any two the record cannot tell apart have the optic in the same place',
        !r.err && r.made >= 70 && !r.nbad, r);
    }
  } catch (e) { all.push({ g: 'seat2', name: 'seat2 checks ran', ok: false, got: String(e).slice(0, 300) }); }

  const seatMounts = async (grp, ids) => {
    const S = (name, cond, info) => all.push({ g: grp, name, ok: !!cond, got: cond ? undefined : info });
    await seatWhereInstall();
    const mounts = {};
    for (const id of ids) {
      const opts = await page.evaluate(async ([id, m]) => { await window.__gs.ue.getState().openPlatform(id); await new Promise(r => setTimeout(r, 300)); const d = window.__gs.ue.getState().def; return d && d.id === id ? d.slots.find(s => s.id === m).options.map(o => o.id) : []; }, [id, SEAT_MOUNT[id]]);
      mounts[id] = [];
      for (const o of opts) {
        // a bolt rifle's base carries a scope in rings; a red dot on it stays where it is whatever the base
        let rm = await seatSweep(id, id === 'bolt' ? 'scope' : 'dot', [SEAT_MOUNT[id], o]);
        if (rm.none) rm = await seatSweep(id, 'first', [SEAT_MOUNT[id], o]);
        mounts[id].push(Object.assign(rm, { mount: o }));
      }
    }
    for (const id of Object.keys(mounts)) {
      const placed = mounts[id].filter(m => !m.skip && !m.err), bad = placed.filter(m => m.bad.length || m.lost);
      S('on the ' + id + ' platform, from each ' + SEAT_MOUNT[id] + ' an optic stands on (' + placed.length + ' of ' + mounts[id].length + '), no single part change moves it unnoticed (' + placed.reduce((a, m) => a + m.n, 0) + ' changes, ' + placed.reduce((a, m) => a + m.moved, 0) + ' moved it)',
        placed.length >= 1 && !bad.length && !mounts[id].some(m => m.err), bad.slice(0, 3).map(m => ({ mount: m.mount, bad: m.bad.slice(0, 4), lost: m.lost })).concat(mounts[id].filter(m => m.err).map(m => m.mount + ': ' + m.err)));
    }
    S('on every platform here with a part the optic stands on, some change of that part or of what is under it moves the optic in the model, so the sweep can see a move',
      Object.keys(mounts).length === ids.length && Object.keys(mounts).every(id => mounts[id].some(r => r.movers && r.movers.length)), Object.keys(mounts).map(id => id + ':' + mounts[id].map(r => (r.movers || []).join('+')).join('/')).join(' '));
  };
  if (run('seat3')) try { await seatMounts('seat3', ['ak', 'bolt', 'lever', 'rimfire', 'classic', 'shotgun', 'revolver']); } catch (e) { all.push({ g: 'seat3', name: 'seat3 checks ran', ok: false, got: String(e).slice(0, 300) }); }
  if (run('seat4')) try { await seatMounts('seat4', ['m1911', 'pistol', 'hammer']); } catch (e) { all.push({ g: 'seat4', name: 'seat4 checks ran', ok: false, got: String(e).slice(0, 300) }); }

  // ---------------------------------------------------------------- iron sights against the 3D model (round 11)
  // Their own groups: "irons" the rifles and the carbine, "irons2" the shotguns and the handguns. With no optic on the
  // build, from each iron-sight option in IRON_CASES, every slot the record does not follow is changed one option at a
  // time (a change to a slot it follows is always a difference). Whenever the 3D model then draws an iron sight
  // elsewhere (a sight part more than 0.3 mm higher or lower, more than 2 mm along the bore, turned, drawn or gone),
  // the record must report a difference. The over/under's Action slot only opens and closes the gun in the view, so
  // it is left out here; irons2 then checks, against the model, each setup where a part is left out of the record
  // on purpose: the over/under drawn open, sights on a rimfire's barrel under an optic, an optic mount on a
  // revolver with a fixed rear sight, a handguard under a carbine's optic that is still on the receiver's rail.
  const IRON_CASES = {
    ar15: ['si-mbus', 'si-fixed'], ak: [null], bolt: ['ba-si-factory', 'ba-si-williams'], lever: ['lv-si-buck', 'lv-si-xs', 'lv-si-skinner', 'lv-si-tang', 'lv-si-fiber', 'lv-si-side'],
    rimfire: ['rf-si-factory', 'rf-si-tsr', 'rf-si-williams', 'rf-si-fiber'], classic: ['cl-si-std', 'cl-si-match', 'cl-si-ghost'], pcc: ['si-mbus', 'si-fixed'], bullpup: ['si-mbus', 'si-fixed'],
    shotgun: ['sg-si-bead', 'sg-si-ghost', 'sg-si-rifle', 'sx-xs-bigdot-plain', 'sx-xs-shotrail-moss'], breakaction: ['ou-si-brass', 'ou-si-truglo', 'ou-si-hiviz', 'ou-si-mid'],
    m1911: ['m19-ps-gi', 'm19-ps-novak', 'm19-ps-supp'], revolver: ['rv-sight-fixed', 'rv-sight-red', 'rv-sight-fo', 'rv-sight-trit', 'vx-si-xs-fo', 'vx-si-xs-minimalist', 'rv-sight-bead', 'rv-sight-patridge', 'rv-sight-sa'],
    pistol: ['ps-oem', 'ps-supp', 'px-si-trijicon-bt-glock'], hammer: ['hf-ps-3dot', 'hf-ps-supp']
  };
  // what the record follows with iron sights on each platform
  const IRON_KEYS = {
    ar15: 'sight,seat:handguard,barrel,muzzle', ak: 'sight,barrel,muzzle', bolt: 'sight,barrel,muzzle', lever: 'sight,seat:receiver,barrel,muzzle', rimfire: 'sight,seat:action,barrel,muzzle',
    'rimfire rf-si-tsr': 'sight,seat:rail,seat:action,barrel,muzzle', 'rimfire rf-si-williams': 'sight,seat:rail,seat:action,barrel,muzzle', classic: 'sight,barrel,muzzle', pcc: 'sight,seat:handguard,barrel,muzzle',
    bullpup: 'sight,seat:forend,barrel,muzzle', shotgun: 'sight,barrel,choke', breakaction: 'sight,barrel,choke', m1911: 'sight,seat:slide,barrel,muzzle', revolver: 'sight,seat:opticMount,seat:frame,barrel',
    'revolver rv-sight-fixed': 'sight,seat:frame,barrel', 'revolver rv-sight-sa': 'sight,seat:frame,barrel', pistol: 'sight,seat:slide,barrel,muzzle', hammer: 'sight,seat:slide,barrel,muzzle'
  };
  // Where the model draws the iron sights: each sight part (the sights slot's own, and any part named like a sight,
  // bead or aperture) as [middle along the bore, bottom, top, roll] of its shape placed where the model puts it.
  const ironWhereInstall = () => page.evaluate(() => {
    const cache = new WeakMap();
    window.__gsxIrons = () => {
      const st = window.__gs.ue.getState(), by = {};
      ((st.assembly || {}).parts || []).filter(p => p.slot !== 'optic' && (p.slot === 'sights' || /sight|bead|aperture/i.test(p.key || '')) && p.at).forEach(p => {
        let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
        (p.geo || []).forEach(it => { if (!it || !it.geo || !it.geo.attributes || !it.geo.attributes.position) return; let b = cache.get(it.geo); if (!b) { it.geo.computeBoundingBox(); const q = it.geo.boundingBox; b = [q.min.x, q.max.x, q.min.y, q.max.y]; cache.set(it.geo, b); } x0 = Math.min(x0, b[0]); x1 = Math.max(x1, b[1]); y0 = Math.min(y0, b[2]); y1 = Math.max(y1, b[3]); });
        if (!(x1 >= x0)) return;
        const k = p.key || p.slot; (by[k] = by[k] || []).push([p.at[0] + (x0 + x1) / 2, p.at[1] + y0, p.at[1] + y1, typeof p.roll === 'number' ? p.roll : 0]);
      });
      const out = {}; Object.keys(by).forEach(k => by[k].sort((a, b) => a[0] - b[0]).forEach((v, i) => { out[k + '#' + i] = v; }));
      return out;
    };
    window.__gsxIronsMoved = (a, b) => {
      for (const k of new Set(Object.keys(a).concat(Object.keys(b)))) {
        const p = a[k], q = b[k];
        if (!p || !q) return k + (p ? ' gone' : ' drawn');
        if (Math.abs(p[0] - q[0]) > 2 || Math.abs(p[1] - q[1]) > 0.3 || Math.abs(p[2] - q[2]) > 0.3 || Math.abs(p[3] - q[3]) > 0.5) return k + ' ' + p.map(v => Math.round(v * 10) / 10).join(',') + ' -> ' + q.map(v => Math.round(v * 10) / 10).join(',');
      }
      return null;
    };
  });
  const ironSweep = (id, sights) => page.evaluate(async ([id, sights]) => {
    const g = window.__gs, t = g.o2.t, st = () => g.ue.getState(), where = window.__gsxIrons, movedBy = window.__gsxIronsMoved;
    await st().openPlatform(id);
    await new Promise(r => setTimeout(r, 400));
    if (!st().def || st().def.id !== id) return { err: 'not opened' };
    const def = st().def, slot = k => def.slots.find(s => s.id === k);
    const norm = p => JSON.stringify(Object.keys(p).filter(k => p[k] != null).sort().map(k => [k, p[k]]));
    if (slot('optic')) st().setPick('optic', null);
    if (sights) st().setPick('sights', sights);
    if (st().build.picks.optic || (sights && st().build.picks.sights !== sights)) return { err: 'could not set ' + sights };
    const base = { w: where(), picks: Object.assign({}, st().build.picks), key: norm(st().build.picks), code: st().code(), hold: t.zdHold(st().def, st().build) };
    if (!Object.keys(base.w).length) return { err: 'no iron sight drawn' };
    // the slots the record follows: a change to one of them is always a difference
    const followed = new Set(['optic', 'sights']);
    base.hold.forEach(e => (e.k === 'barrel' ? ['barrel', 'barrels'] : e.k === 'choke' ? ['choke', 'chokes'] : e.k === 'muzzle' ? ['muzzle'] : e.k === 'seat' ? [e.id.split(':')[0]] : /^seat:/.test(e.k) ? [e.k.slice(5)] : []).forEach(x => followed.add(x)));
    const restore = async () => {
      for (let pass = 0; pass < 4 && norm(st().build.picks) !== base.key; pass++)
        Object.keys(Object.assign({}, base.picks, st().build.picks)).forEach(k => { if ((st().build.picks[k] || null) !== (base.picks[k] || null)) st().setPick(k, base.picks[k] || null); });
      if (norm(st().build.picks) === base.key) return 0;
      await st().openCode(base.code); // the app's own rules would not let the picks go back one by one
      return norm(st().build.picks) === base.key ? 1 : 2;
    };
    // the sweep can see a sight move: some option of a slot the record follows draws a sight elsewhere
    let seen = null;
    for (const sl of def.slots) {
      if (seen || sl.id === 'optic' || sl.id === 'sights' || !followed.has(sl.id)) continue;
      for (const o of sl.options) { if ((base.picks[sl.id] || null) === o.id) continue; st().setPick(sl.id, o.id); const m = st().build.picks.optic ? null : movedBy(base.w, where()); await restore(); if (m) { seen = sl.id + '=' + o.id + ': ' + m; break; } }
    }
    const rec = { cart: 'x', load: 'y', ln: 'l', hold: base.hold };
    let n = 0, moved = 0, lost = 0; const bad = [], movers = {};
    for (const sl of def.slots) {
      if (followed.has(sl.id) || (id === 'breakaction' && sl.id === 'action')) continue;
      const opts = sl.options.map(o => o.id).concat(sl.optional ? [null] : []);
      for (const oid of opts) {
        if ((base.picks[sl.id] || null) === oid) continue;
        st().setPick(sl.id, oid); n++;
        const m = st().build.picks.optic ? 'an optic came with it' : movedBy(base.w, where());
        if (m) { moved++; movers[sl.id] = 1; if (!t.zdDiff(rec, { cart: 'x', load: 'y', ln: 'l', hold: t.zdHold(st().def, st().build) }).length) bad.push(sl.id + '=' + oid + ': ' + m); }
        if ((await restore()) === 2) lost++;
      }
    }
    return { sights, keys: base.hold.map(e => e.k).join(), parts: Object.keys(base.w), followed: [...followed].filter(x => slot(x)), seen, n, moved, movers: Object.keys(movers), bad, lost };
  }, [id, sights]);
  const ironGroup = async (grp, plats) => {
    const S = (name, cond, info) => all.push({ g: grp, name, ok: !!cond, got: cond ? undefined : info });
    await ironWhereInstall();
    const res = [];
    for (const id of plats) for (const sights of IRON_CASES[id]) res.push(Object.assign(await ironSweep(id, sights), { id, sights }));
    const keyOf = r => IRON_KEYS[r.id + ' ' + r.sights] || IRON_KEYS[r.id];
    S('with iron sights, the record follows on each platform the parts the sights stand on: ' + plats.map(id => id + ' ' + IRON_KEYS[id].replace(/,/g, '+')).join('; '),
      res.every(r => !r.err && r.keys === keyOf(r)), res.filter(r => r.err || r.keys !== keyOf(r)).map(r => r.id + ' ' + r.sights + ': ' + (r.err || r.keys)));
    S('on every platform here, some change of a part the record follows draws an iron sight elsewhere in the model, so the sweep can see a move',
      plats.every(id => res.some(r => r.id === id && r.seen)), plats.map(id => id + ': ' + ((res.find(r => r.id === id && r.seen) || {}).seen || 'none')));
    for (const r of res) {
      S('on the ' + r.id + ' platform with ' + (r.sights || 'its own sights') + ', no single change of a part the record does not follow moves an iron sight unnoticed (' + (r.n || 0) + ' changes, ' + (r.moved || 0) + ' moved one: ' + ((r.movers || []).join(', ') || 'none') + ')',
        !r.err && r.n >= 5 && !r.bad.length && !r.lost, { err: r.err, n: r.n, bad: (r.bad || []).slice(0, 6), lost: r.lost, followed: r.followed });
    }
    return res;
  };
  if (run('irons')) try { await ironGroup('irons', ['ar15', 'ak', 'bolt', 'lever', 'rimfire', 'classic', 'pcc', 'bullpup']); } catch (e) { all.push({ g: 'irons', name: 'irons checks ran', ok: false, got: String(e).slice(0, 300) }); }
  if (run('irons2')) try {
    await ironGroup('irons2', ['shotgun', 'breakaction', 'm1911', 'revolver', 'pistol', 'hammer']);
    const S = (name, cond, info) => all.push({ g: 'irons2', name, ok: !!cond, got: cond ? undefined : info });
    await seatWhereInstall();
    // the parts left out of the record on purpose, against the model: nothing left out moves what the owner aims with
    const kept = await page.evaluate(async () => {
      const g = window.__gs, t = g.o2.t, st = () => g.ue.getState(), irons = window.__gsxIrons, movedBy = window.__gsxIronsMoved, glass = window.__gsxWhere;
      const open = async id => { await st().openPlatform(id); await new Promise(r => setTimeout(r, 400)); };
      const hold = () => t.zdHold(st().def, st().build);
      const differs = h0 => t.zdDiff({ cart: 'x', load: 'y', ln: 'l', hold: h0 }, { cart: 'x', load: 'y', ln: 'l', hold: hold() }).map(d => d.l);
      const far = (a, b) => !a || !b || Math.abs(a[0] - b[0]) > 2 || Math.abs(a[1] - b[1]) > 0.5;
      const out = {};
      // the over/under drawn with its action open: the bead and the rib-mounted dot pivot with the barrels
      await open('breakaction');
      out.ba = [];
      for (const optic of [null, 'po-507c']) {
        st().setPick('action', 'ou-act-closed'); st().setPick('optic', optic);
        const h0 = hold(), w0 = irons(), g0 = glass();
        st().setPick('action', 'ou-act-open');
        out.ba.push({ optic, open: st().build.picks.action, drawn: !!movedBy(w0, irons()) || (!!optic && far(g0, glass())), diff: differs(h0) });
      }
      st().setPick('action', 'ou-act-closed');
      // the rimfire under an optic: sights on the barrel are not followed; a receiver sight stands on the scope base
      await open('rimfire');
      const dot = st().def.slots.find(s => s.id === 'optic').options.find(o => (o.tags || []).includes('dot'));
      st().setPick('sights', 'rf-si-factory'); st().setPick('optic', dot.id);
      const rh = hold(), rg = glass();
      out.rf = { optic: dot.id, placed: !!rg, rows: [] };
      for (const x of ['rf-si-fiber', null, 'rf-si-tsr', 'rf-si-williams']) { st().setPick('sights', x); out.rf.rows.push({ x, picked: st().build.picks.sights || null, glassMoved: far(rg, glass()), diff: differs(rh) }); }
      // the revolver with iron sights: an optic mount on the top strap or barrel, with each kind of rear sight (the
      // app takes no mount with a fixed rear sight)
      await open('revolver'); st().setPick('optic', null);
      out.rv = [];
      for (const x of ['rv-sight-fixed', 'rv-sight-sa', 'rv-sight-red', 'rv-sight-patridge']) for (const m of ['rv-om-strap', 'rv-om-plate', 'rv-om-barrel']) {
        st().setPick('opticMount', null); st().setPick('sights', x);
        const h0 = hold(), w0 = irons();
        st().setPick('opticMount', m);
        out.rv.push({ x, m, mount: st().build.picks.opticMount || null, moved: movedBy(w0, irons()), diff: differs(h0) });
      }
      st().setPick('opticMount', null);
      // the carbine: slid forward, the optic stands on the handguard once its foot reaches past the receiver's rail
      await open('pcc'); st().setPick('handguard', 'pc-hg-long'); st().setPick('optic', 'op-510c');
      const hgs = st().def.slots.find(s => s.id === 'handguard').options.map(o => o.id).filter(x => x !== 'pc-hg-long');
      const off = () => (st().build.offsets || {}).optic || 0;
      const slide = goal => { for (let i = 0; i < 90 && off() !== goal; i++) st().nudge('optic', goal > off() ? 1 : -1); return off() === goal; };
      const tr = ((((st().assembly || {}).parts) || []).find(p => p.slot === 'optic' && p.travel) || {}).travel || null;
      // the front of the optic's foot (its place plus the span the model gives the optic) and the front of the
      // receiver: where the handguard's drawn shape starts
      const span = t.opticSpan(st().def.slots.find(s => s.id === 'optic').options.find(o => o.id === 'op-510c').p.model);
      const hgP = st().assembly.parts.find(p => p.slot === 'handguard'); let hg0 = Infinity;
      (hgP && hgP.geo || []).forEach(it => { if (!it || !it.geo) return; it.geo.computeBoundingBox(); hg0 = Math.min(hg0, it.geo.boundingBox.min.x + hgP.at[0]); });
      const foot = () => { const p = st().assembly.parts.find(x => x.slot === 'optic' && x.at); return p && span ? Math.round((p.at[0] + span[1]) * 10) / 10 : null; };
      out.pc = { travel: tr, span, hg0: Math.round(hg0 * 10) / 10, rows: [] };
      if (tr) {
        const offs = []; for (let o = 0; o <= tr.max; o++) if (o <= 20 || o % 5 === 0 || o === tr.max) offs.push(o);
        for (const o of offs) {
          if (!slide(o)) { out.pc.rows.push({ o, err: 'could not slide' }); break; }
          const g0 = glass(), follows = hold().some(e => e.k === 'seat:handguard'), f = foot(); let moves = 0;
          for (const h of hgs) { st().setPick('handguard', h); if (far(g0, glass())) moves++; st().setPick('handguard', 'pc-hg-long'); slide(o); }
          out.pc.rows.push({ o, follows, moves, foot: f });
        }
        slide(0);
      }
      return out;
    });
    S('on the over/under, the action drawn open pivots the barrels with the bead (and a rib-mounted dot) in the view, and is not reported as a difference',
      kept.ba.length === 2 && kept.ba.every(r => r.open === 'ou-act-open' && r.drawn && !r.diff.length), kept.ba);
    const rf = kept.rf, rfRow = x => rf.rows.find(r => r.x === x) || {};
    S('on a rimfire under an optic, other sights on the barrel (or none) leave the optic where it is and are not reported; a receiver sight on the scope base moves the optic and is reported',
      rf.placed && ['rf-si-fiber', null].every(x => !rfRow(x).glassMoved && !rfRow(x).diff.length) && ['rf-si-tsr', 'rf-si-williams'].every(x => rfRow(x).picked === x && rfRow(x).glassMoved && rfRow(x).diff.join() === 'Receiver sight'), rf);
    const rv = kept.rv, fixed = r => r.x === 'rv-sight-fixed' || r.x === 'rv-sight-sa';
    S('on a revolver, an optic mount takes the place of an adjustable rear sight and is reported; with a fixed rear sight the app takes no mount, and nothing is reported',
      rv.length === 12 && rv.every(r => fixed(r) ? r.mount === null && !r.moved && !r.diff.length : r.mount === r.m && !!r.moved && r.diff.join() === 'Optic mount'), rv);
    const pc = kept.pc.rows, hg0 = kept.pc.hg0, firstF = (pc.find(r => r.follows) || {}).o, firstM = (pc.find(r => r.moves) || {}).o;
    S('on a carbine slid forward, the record follows the handguard once the optic\'s foot reaches it (within 3.5 mm of where the handguard\'s drawn shape starts) and from then on, and not before: no difference missed, none reported while the optic stands on the receiver (follows from ' + firstF + ' slots, a handguard swap first moves it at ' + firstM + ')',
      !!kept.pc.travel && !!kept.pc.span && isFinite(hg0) && pc.length > 15 && !pc.some(r => r.err || r.foot == null) && pc.every(r => !r.moves || r.follows) && firstF != null && firstM != null && firstF <= firstM &&
      pc.every(r => r.follows === (r.o >= firstF)) && pc.every(r => r.follows ? r.foot > hg0 - 3.5 : r.foot <= hg0), kept.pc);
  } catch (e) { all.push({ g: 'irons2', name: 'irons2 checks ran', ok: false, got: String(e).slice(0, 300) }); }

  // ---------------------------------------------------------------- round 14: the backup file of the owner's records
  // bak: the file itself (what goes in, reading it back, what a restore adds, keeps, refuses and puts back); bak2: the
  // dialog (its words, saving, the review of a chosen file, Restore and Cancel, focus); bak3: what links to it (the
  // Owner file, the app's Export and import and profile Delete question, the zero card) and the Owner file in two tabs.
  const BK = {
    ZD: { at: '2026-12-10', d: 100, cart: '308win', load: '308-150-fmj', ln: '150 gr FMJ-BT (range)', hold: [{ k: 'sight', l: 'Scope', id: 'o:ba-op-pst', n: 'Vortex Strike Eagle' }], am: 'Federal American Eagle 150 gr', lot: '2A1235' },
    ZD2: { at: '2026-12-01', d: 50, cart: '556nato', load: '556-55-m193', ln: '55 gr FMJ-BT ball (M193)', hold: [{ k: 'sight', l: 'Optic', id: 'o:op-510c', n: 'Holosun 510C' }] },
    KEYS: ['gunsemble:zero-records', 'gunsemble:owner-records', 'gunsemble:zero-setup', 'gunsemble:my-case', 'gunsemble:holster-fit', 'gunsemble:hand', 'gunsemble:cartridge-picks']
  };
  BK.HELD = Object.assign({}, BK.ZD, { at: '2027-03-01' });
  // a device with records: three saved builds (one with no records), every kind of record and setting, one held
  const bakSeed = async () => {
    await page.evaluate(([ZD, ZD2, HELD, KEYS]) => {
      KEYS.concat(['gunsemble:library', 'gunsemble:backup-saved', 'gunsemble:records-missing']).forEach(k => localStorage.removeItem(k));
      const now = '2026-12-01T10:00:00.000Z';
      localStorage.setItem('gunsemble:library', JSON.stringify([
        { id: 'bmxdeer0001', name: 'Deer rifle', code: 'bolt;fa=winchester-xpr', firearmId: 'winchester-xpr', createdAt: now, updatedAt: now, thumbnail: 'data:image/png;base64,AAAA', status: 'owned' },
        { id: 'bmxrange002', name: 'Range AR', code: 'ar15', firearmId: null, createdAt: now, updatedAt: now },
        { id: 'bmxplain003', name: 'No records', code: 'ar15', firearmId: null, createdAt: now, updatedAt: now }]));
      localStorage.setItem('gunsemble:zero-records', JSON.stringify({ bmxdeer0001: { 'winchester-xpr': ZD }, bmxrange002: { ar15: HELD } }));
      localStorage.setItem('gunsemble:owner-records', JSON.stringify({ 'b:bmxdeer0001@winchester-xpr': { serial: 'ABC4471', notes: "Dad's rifle", date: '2019-05-02' }, 'f:ar15': { serial: 'X19902', from: 'Local shop' } }));
      localStorage.setItem('gunsemble:zero-setup', JSON.stringify({ ar15: { at: '2026-12-02', h: { 'o:op-510c@2.60': 2.6 }, zd: ZD2 } }));
      localStorage.setItem('gunsemble:my-case', JSON.stringify({ 'winchester-xpr': { n: 'Pelican 1720', in: [42, 13.5, 5.25], at: '2026-12-05' } }));
      localStorage.setItem('gunsemble:holster-fit', JSON.stringify({ glock19: { at: '2026-12-03', model: 'Glock 19', light: 'Streamlight TLR-7', optic: null, tall: null, thr: false, past: null, muz: null, mkind: null, slide: null, frame: null } }));
      localStorage.setItem('gunsemble:hand', JSON.stringify('left'));
      localStorage.setItem('gunsemble:cartridge-picks', JSON.stringify({ 'ruger-american': '308win' }));
    }, [BK.ZD, BK.ZD2, BK.HELD, BK.KEYS]);
    await reload();
  };
  const bakKeys = () => page.evaluate(K => K.map(k => { const v = localStorage.getItem(k); return v == null ? null : window.__gs.o2.t.bak.json(JSON.parse(v)); }), BK.KEYS);
  const bakIds = () => page.evaluate(() => window.__gs.Sf.getState().builds.map(b => b.id).sort().join());
  const bakFile = s => page.evaluate(s => JSON.stringify(window.__gs.o2.t.bak.make(s).file), s !== false);
  const bakWipe = async () => { await page.evaluate(K => K.concat(['gunsemble:library']).forEach(k => localStorage.removeItem(k)), BK.KEYS); await reload(); };
  const bakPlan = t => page.evaluate(t => { const b = window.__gs.o2.t.bak, r = b.read(t); if (!r.ok) return r; const p = b.plan(r.f); return { bad: r.bad, items: p.items.map(i => i.t + ':' + i.k + ':' + i.st + (i.why ? '/' + i.why : '') + (i.bAdd ? '+b' : '')), add: p.add.map(x => x.id), full: p.full.map(x => x.id), set: p.set }; }, t);
  const bakApply = (t, tick) => page.evaluate(([t, tick]) => { const b = window.__gs.o2.t.bak, p = b.plan(b.read(t).f); const a = b.apply(p, tick || {}); return { ok: a.ok, e: a.e, added: a.added, builds: a.builds, set: a.set, replaced: (a.replaced || []).map(i => i.t + '|' + i.k) }; }, [t, tick || null]);

  if (run('bak')) try {
    const T = (name, cond, info) => all.push({ g: 'bak', name, ok: !!cond, got: cond ? undefined : info });
    await bakSeed();
    const orig = await bakKeys();
    const made = await page.evaluate(() => { const b = window.__gs.o2.t.bak, m = b.make(true); return { n: m.n, f: m.file, keys: Object.keys(m.file), name: b.name(b.who()), today: window.__gs.o2.today() }; });
    const ft = JSON.stringify(made.f);
    T('the file opens with what it is, version 1 and the sentence that says it is private, then the profile (none here) and every kind of record',
      made.keys.join() === 'app,kind,version,about,saved,profile,serials,builds,zero,owner,card,case,holster,hand,picks' && made.f.app === 'gunsemble' && made.f.kind === 'owner-records' && made.f.version === 1 &&
      made.f.about === 'Gunsemble backup of owner records. It holds serial numbers and other private records as plain text: anyone who opens it can read them. Load it back in Gunsemble: Owner file, Back up or restore.' && made.f.profile === null && made.f.serials === true && made.f.saved === made.today, made.keys);
    T('it holds the saved builds that have records, without their pictures, and not the one without records',
      made.f.builds.map(b => b.id).join() === 'bmxdeer0001,bmxrange002' && !ft.includes('base64') && !ft.includes('bmxplain003') && made.f.builds[0].status === 'owned' && made.f.builds[0].name === 'Deer rifle', made.f.builds);
    T('it counts what it holds: 2 zero records of saved builds (one dated after today, held) and 1 shared, 2 owner records with 2 serial numbers, 2 builds, a case, a holster setup, card settings for 1 gun, left-handed, 1 pick',
      JSON.stringify(made.n) === JSON.stringify({ zero: 2, own: 2, serial: 2, builds: 2, shared: 1, card: 1, case: 1, hol: 1, hand: true, picks: 1 }), made.n);
    T('the held zero record goes in as it is, dated 1 March 2027, with the ammunition and lot typed for it', !!made.f.zero.bmxrange002 && made.f.zero.bmxrange002.ar15.at === '2027-03-01' && made.f.zero.bmxrange002.ar15.lot === '2A1235', made.f.zero);
    T('it is named for the profile (a guest here) and the day', made.name === 'gunsemble-records-guest-' + made.today + '.json', made.name);
    const noSer = await bakFile(false);
    T('without serial numbers: no serial field anywhere and "serials": false, the other owner fields kept', !noSer.includes('"serial"') && !noSer.includes('ABC4471') && !noSer.includes('X19902') && JSON.parse(noSer).serials === false && noSer.includes("Dad's rifle"), noSer.slice(0, 300));
    // clearing the site's data, then restoring
    await bakWipe();
    T('after clearing, the device has no saved builds and no records', (await bakIds()) === '' && (await bakKeys()).every(v => v === null), await bakKeys());
    const p1 = await bakPlan(ft);
    T('the review: every record is to be added, the two saved builds with theirs, nothing left out',
      p1.bad === 0 && p1.items.join() === 'zero:bmxdeer0001|winchester-xpr:add+b,zero:bmxrange002|ar15:add+b,own:b:bmxdeer0001@winchester-xpr:add+b,fown:f:ar15:add,shared:ar15:add,case:winchester-xpr:add' && p1.add.join() === 'bmxdeer0001,bmxrange002' && !p1.full.length, p1);
    const a1 = await bakApply(ft);
    await page.waitForTimeout(400);
    T('Restore adds 6 records, 4 settings and 2 saved builds', a1.ok && a1.added === 6 && a1.set === 4 && a1.builds === 2 && !a1.replaced.length, a1);
    T('every record and setting comes back the same', JSON.stringify(await bakKeys()) === JSON.stringify(orig), { now: await bakKeys(), orig });
    T('the saved builds come back on the list with their own ids, names and kind (the app\'s own import)', (await bakIds()) === 'bmxdeer0001,bmxrange002' &&
      (await page.evaluate(() => window.__gs.Sf.getState().builds.filter(b => b.id === 'bmxdeer0001').map(b => b.name + '|' + b.status + '|' + b.code).join())) === 'Deer rifle|owned|bolt;fa=winchester-xpr', await bakIds());
    await reload();
    T('and they are still there after a reload', (await bakIds()) === 'bmxdeer0001,bmxrange002' && JSON.stringify(await bakKeys()) === JSON.stringify(orig), await bakIds());
    const p2 = await bakPlan(ft);
    T('restored again, everything is the same here and in the file: no build or setting to add, and no setting counted as different',
      p2.items.every(i => /:same$/.test(i)) && !p2.add.length && JSON.stringify(p2.set) === JSON.stringify({ card: {}, cardKept: 0, hol: {}, holKept: 0, picks: {}, pickKept: 0, hand: false, handKept: false }), p2);
    // a setting that differs is kept as it is on the device, and counted as kept
    await page.evaluate(() => localStorage.setItem('gunsemble:cartridge-picks', JSON.stringify({ 'ruger-american': '3006' })));
    const p2b = await bakPlan(ft), a2b = await bakApply(ft);
    T('a cartridge pick that differs on this device is counted as kept, and Restore leaves it as it is', p2b.set.pickKept === 1 && !Object.keys(p2b.set.picks).length && a2b.ok && a2b.set === 0 &&
      (await lsGet('gunsemble:cartridge-picks')) === JSON.stringify({ 'ruger-american': '3006' }), { set: p2b.set, a2b, now: await lsGet('gunsemble:cartridge-picks') });
    await page.evaluate(() => localStorage.setItem('gunsemble:cartridge-picks', JSON.stringify({ 'ruger-american': '308win' })));
    // a record that differs: the device's is kept unless the owner ticks the file's
    await page.evaluate(() => { const o = JSON.parse(localStorage.getItem('gunsemble:owner-records')); o['b:bmxdeer0001@winchester-xpr'].notes = 'changed here'; localStorage.setItem('gunsemble:owner-records', JSON.stringify(o)); });
    const p3 = await bakPlan(ft);
    T('a record changed on this device shows as different', p3.items.filter(i => /:diff$/.test(i)).join() === 'own:b:bmxdeer0001@winchester-xpr:diff', p3.items);
    const a3 = await bakApply(ft);
    const notes = () => page.evaluate(() => JSON.parse(localStorage.getItem('gunsemble:owner-records'))['b:bmxdeer0001@winchester-xpr'].notes);
    T('not ticked, the device keeps its own and nothing is added', a3.ok && a3.added === 0 && !a3.replaced.length && (await notes()) === 'changed here', a3);
    const a4 = await bakApply(ft, { 'own|b:bmxdeer0001@winchester-xpr': true });
    T('ticked, the file\'s replaces it and Restore says which', a4.ok && a4.replaced.join() === 'own|b:bmxdeer0001@winchester-xpr' && (await notes()) === "Dad's rifle", a4);
    // a file without serial numbers never takes one off the device
    await page.evaluate(() => { const o = JSON.parse(localStorage.getItem('gunsemble:owner-records')); o['b:bmxdeer0001@winchester-xpr'].notes = 'changed again'; localStorage.setItem('gunsemble:owner-records', JSON.stringify(o)); });
    const a5 = await bakApply(noSer, { 'own|b:bmxdeer0001@winchester-xpr': true });
    const o5 = await page.evaluate(() => JSON.parse(localStorage.getItem('gunsemble:owner-records'))['b:bmxdeer0001@winchester-xpr']);
    T('a file saved without serial numbers, ticked, changes the other fields and keeps the serial number on the device', a5.ok && o5.serial === 'ABC4471' && o5.notes === "Dad's rifle", o5);
    // the device changed after the file was read
    const r10 = await page.evaluate(t => { const b = window.__gs.o2.t.bak, p = b.plan(b.read(t).f); localStorage.setItem('gunsemble:my-case', '{}'); const a = b.apply(p, {}); const c = localStorage.getItem('gunsemble:my-case'); return [a.ok, a.e, c]; }, ft);
    T('if the device changes after the file is read (another tab), nothing is written and Restore says to choose the file again', r10[0] === false && r10[1] === 'R10' && r10[2] === '{}', r10);
    // a write the browser refuses: everything is put back, the saved builds added included
    await page.evaluate(K => { K.concat(['gunsemble:library']).forEach(k => localStorage.removeItem(k)); }, BK.KEYS); await reload();
    const r11 = await page.evaluate(t => {
      const b = window.__gs.o2.t.bak, all = () => JSON.stringify(Object.keys(localStorage).sort().map(k => [k, localStorage.getItem(k)]));
      const before = all(), p = b.plan(b.read(t).f), set0 = Storage.prototype.setItem;
      Storage.prototype.setItem = function (k, v) { if (k === 'gunsemble:zero-setup') throw new Error('quota'); return set0.call(this, k, v); };
      let a; try { a = b.apply(p, {}); } finally { Storage.prototype.setItem = set0; }
      return [a.ok, a.e, before === all(), window.__gs.Sf.getState().builds.length];
    }, ft);
    T('if the browser refuses a write, nothing is restored: storage is back byte for byte and the saved builds it had added are gone again', r11[0] === false && r11[1] === 'R11' && r11[2] === true && r11[3] === 0, r11);
    // the list of saved builds is full: the builds over 40 and their records are named, not added
    await page.evaluate(() => { const now = '2026-12-01T10:00:00.000Z', a = []; for (let i = 0; i < 39; i++) a.push({ id: 'bmxfill' + String(i).padStart(4, '0'), name: 'Fill ' + i, code: 'ar15', firearmId: null, createdAt: now, updatedAt: now }); localStorage.setItem('gunsemble:library', JSON.stringify(a)); });
    await reload();
    const p6 = await bakPlan(ft);
    T('with 39 saved builds, one build of the file is added and the other is named as not restored, its records with it',
      p6.add.join() === 'bmxdeer0001' && p6.full.join() === 'bmxrange002' && p6.items.includes('zero:bmxrange002|ar15:skip/full') && p6.items.includes('zero:bmxdeer0001|winchester-xpr:add+b'), p6);
    await page.evaluate(K => { K.concat(['gunsemble:library']).forEach(k => localStorage.removeItem(k)); }, BK.KEYS); await reload();
    // a shared record already moved to a saved build here is not put back
    await page.evaluate(([ZD2]) => { const now = '2026-12-01T10:00:00.000Z'; localStorage.setItem('gunsemble:library', JSON.stringify([{ id: 'bmxmoved004', name: 'Moved AR', code: 'ar15', firearmId: null, createdAt: now, updatedAt: now }])); localStorage.setItem('gunsemble:zero-records', JSON.stringify({ bmxmoved004: { ar15: ZD2 } })); localStorage.setItem('gunsemble:owner-records', JSON.stringify({ 'b:bmxmoved004@ar15': { serial: 'X19902', from: 'Local shop' } })); }, [BK.ZD2]);
    await reload();
    const p7 = await bakPlan(ft);
    T('records that unsaved builds shared and that were since moved to a saved build here are not put back', p7.items.includes('shared:ar15:skip/moved') && p7.items.includes('fown:f:ar15:skip/moved'), p7.items);
    // files that are not backups, or that were edited
    const bad = await page.evaluate(() => {
      const b = window.__gs.o2.t.bak, r = t => { const x = b.read(t); return x.ok ? 'ok bad=' + x.bad : x.e; };
      const big = {}; for (let i = 0; i < 10000; i++) big['f:gun' + i] = { notes: 'n' };
      const edited = '{"app":"gunsemble","kind":"owner-records","version":1,"owner":{"__proto__":{"serial":"x"},"b:bad id@g":{"serial":"y"},"f:ar15":{"serial":"<script>alert(1)</script>\\u202e9902","notes":"\\u2066hidden"}},"zero":{"bmxa":{"g":{"at":"2026-02-30","d":100}}}}';
      const e = b.read(edited);
      return { codes: [r('not json'), r('{"app":"gunsemble","kind":"profile-export","version":1}'), r('x'.repeat(2 * 1024 * 1024 + 1)), r('{"app":"gunsemble","kind":"owner-records","version":2}'), r('{"app":"gunsemble","kind":"owner-records","version":"1"}'), r('{"app":"other","kind":"owner-records","version":1}')],
        edited: e.ok ? [e.bad, JSON.stringify(e.f.owner), Object.getPrototypeOf(e.f.owner) === Object.prototype] : e.e, big: r(JSON.stringify({ app: 'gunsemble', kind: 'owner-records', version: 1, owner: big })) };
    });
    T('not a backup file, a profile file, over 2 MB, a newer version, a version that is not a number, another app: refused with E1, E2, E3, E4, E1, E1', bad.codes.join() === 'E1,E2,E3,E4,E1,E1', bad.codes);
    T('an edited file: "__proto__", a bad saved build id and an impossible day are left out and counted; tags stay plain text, text-direction characters are taken out',
      Array.isArray(bad.edited) && bad.edited[0] === 3 && bad.edited[1] === JSON.stringify({ 'f:ar15': { serial: '<script>alert(1)</script>9902', notes: 'hidden' } }) && bad.edited[2] === true, bad.edited);
    T('a file with 10,000 entries keeps 2,000 and counts the rest as left out', bad.big === 'ok bad=8000', bad.big);
    // after a restore, nothing of the records is in the profile file, a share link or a build code
    await page.evaluate(K => { K.concat(['gunsemble:library']).forEach(k => localStorage.removeItem(k)); }, BK.KEYS); await reload();
    await bakApply(ft);
    const leak = await page.evaluate(() => { const x = JSON.stringify(window.__gs.ue.getState().code()) + JSON.stringify(window.__gs.Sf.getState().builds); return ['ABC4471', 'X19902', '2A1235', 'Federal American Eagle', 'Pelican'].filter(w => x.includes(w)); });
    T('after a restore, no record is in the saved builds or the build code', !leak.length, leak);
    await page.evaluate(K => { K.concat(['gunsemble:library', 'gunsemble:backup-saved']).forEach(k => localStorage.removeItem(k)); }, BK.KEYS); await reload();
  } catch (e) { all.push({ g: 'bak', name: 'bak checks ran', ok: false, got: String(e).slice(0, 300) }); }

  // the "Back up your records" dialog as it stands: its words, the save part, the review of a chosen file
  const bakDlg = () => page.evaluate(() => {
    const d = document.querySelector('[role=dialog][aria-labelledby="gsx-bak-h"]'); if (!d) return null;
    const tx = e => e ? e.innerText.replace(/\n+/g, ' | ').trim() : null, q = s => d.querySelector(s);
    const ul = id => { const h = q('#' + id); return h ? [...h.parentElement.querySelectorAll('li')].map(x => x.innerText.trim()) : null; };
    const ps = [...d.querySelectorAll('p')].map(p => p.innerText.trim()), rev = q('.gsx-bak-rev'), a = q('a[download]');
    return { h: q('#gsx-bak-h') ? q('#gsx-bak-h').textContent.trim() : null, d2: tx(q('#gsx-bak-d2')), d4: ps.find(t => /^(No backup file has been saved|Last backup file saved|Your records have changed since)/.test(t)) || null, d7: tx(q('#gsx-bak-d7')),
      ser: q('#gsx-bak-ser') ? q('#gsx-bak-ser').checked : null, smsg: tx(q('#gsx-bak-smsg')), swarn: !!q('#gsx-bak-smsg.gsx-lvl-warn'),
      link: a ? { name: a.getAttribute('download'), t: a.innerText.trim(), blob: /^blob:/.test(a.getAttribute('href') || '') } : null,
      inp: !!q('#gsx-bak-in'), rmsg: tx(q('#gsx-bak-rmsg')), rwarn: !!q('#gsx-bak-rmsg.gsx-lvl-warn'), rev: tx(rev), revPs: rev ? [...rev.querySelectorAll(':scope > p')].map(x => x.innerText.trim()) : null,
      added: ul('gsx-bak-r3'), notR: ul('gsx-bak-r6'), r7: tx(q('#gsx-bak-r7')), go: !!q('#gsx-bak-go'), no: tx(q('#gsx-bak-no')),
      diffs: [...d.querySelectorAll('.gsx-bak-diff')].map(x => ({ t: tx(x.querySelector('p')), c: x.querySelector('input').checked, l: tx(x.querySelector('label')), id: x.querySelector('input').id })),
      srcs: [...d.querySelectorAll('a[href^="http"]')].map(x => x.getAttribute('href')), body: tx(d), focus: document.activeElement ? document.activeElement.id || document.activeElement.tagName : null };
  });
  const bakOpen = async from => { await page.evaluate(f => window.__gs.gsxStore().getState().open('backup', { bakFrom: f }), from || null); await page.waitForTimeout(500); };
  const bakChoose = async (text, name) => { await page.setInputFiles('#gsx-bak-in', { name: name || 'gunsemble-records-guest.json', mimeType: 'application/json', buffer: Buffer.from(text) }); await page.waitForTimeout(600); return bakDlg(); };
  // Save backup file, with the app's save answered as a person would: saved (the file is caught), declined, or a
  // page that cannot start a download
  const bakSave = mode => page.evaluate(async mode => {
    const got = {};
    window.claude = { use: () => Promise.resolve(mode === 'unavailable' ? null : { save: async o => { if (mode === 'declined') { const e = new Error('declined'); e.code = 'declined'; throw e; } got.name = o.filename; got.text = await o.data.text(); } }) };
    try { document.getElementById('gsx-bak-save').click(); await new Promise(r => setTimeout(r, 700)); } finally { delete window.claude; }
    return got;
  }, mode);
  const bakClick = async sel => { await page.click(sel); await page.waitForTimeout(500); };

  if (run('bak2')) try {
    const T = (name, cond, info) => all.push({ g: 'bak2', name, ok: !!cond, got: cond ? undefined : info });
    const { nice } = zdHelpers();
    await bakSeed();
    const today = await page.evaluate(() => window.__gs.o2.today()), NAME = 'gunsemble-records-guest-' + today + '.json';
    // from the Owner file
    await openFa('winchester-xpr');
    await page.evaluate(() => { const x = document.getElementById('gsx-own-open'); if (x) x.click(); }); await page.waitForTimeout(700);
    const card = await page.evaluate(() => { const d = document.querySelector('[aria-label="Owner file"]'), b = d && d.querySelector('#gsx-o-bak'); return b ? { t: b.innerText.trim(), d: d.querySelector('#gsx-o-bak-d').innerText.trim(), head: b.parentElement.querySelector('p').innerText.trim(), desc: b.getAttribute('aria-describedby') } : null; });
    T('the Owner file has a card to back up every record, which says no backup file was saved yet', !!card && card.t === 'Back up or restore' && /^back up all your records$/i.test(card.head) && card.desc === 'gsx-o-bak-d' &&
      card.d === "Every gun's records in one file Gunsemble can load back. No backup file has been saved from this browser yet.", card);
    await bakClick('#gsx-o-bak');
    let d = await bakDlg() || {};
    const SAYS = "This will save, with no profile in use: 3 zero records, owner file records for 2 guns (2 serial numbers), your case size for 1 gun, holster setups for 1 gun, the zero card's settings for 1 gun, cartridge picks for 1 gun, your left-handed setting and the 2 saved builds they belong to.";
    T('Back up or restore opens the dialog in place of the Owner file', d.h === 'Back up your records' && !(await page.$('[aria-label="Owner file"]')), d.h);
    T('it says the records live only in this browser, what can delete them, and where that is from (Google, Apple and WebKit pages)',
      d.body.includes('Gunsemble keeps your owner records only in this browser on this device. A backup file is a copy you keep yourself and can load back.') &&
      d.body.includes("Clearing this site's data, or your browser's cookies and site data (in Safari, website data), can delete them. Safari may also delete them on its own if you have not clicked or tapped in Gunsemble during seven days of using Safari.") &&
      d.srcs.join() === 'https://support.google.com/chrome/answer/95647,https://support.apple.com/en-us/105082,https://support.apple.com/guide/safari/manage-cookies-sfri11471/mac,https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/', d.srcs);
    T('it says what the file will hold, counted', d.d2 === SAYS, d.d2);
    T('serial numbers go in unless the owner unticks the box, and the warning says the file can be read by anyone who opens it', d.ser === true &&
      d.d7 === 'The file holds your records as plain text. Anyone who opens it can read them, serial numbers too while this box is ticked. Keep it as privately as a paper list of your serial numbers.', d);
    T('it says no backup file was saved from this browser yet', d.d4 === 'No backup file has been saved from this browser yet.', d.d4);
    await bakClick('#gsx-bak-ser');
    d = await bakDlg() || {};
    T('unticked: the summary and the warning say serial numbers are left out', d.ser === false && d.d2 === SAYS.replace('(2 serial numbers)', '(serial numbers left out)') &&
      d.d7 === 'The file holds your records as plain text. Anyone who opens it can read them; serial numbers are left out while this box is not ticked. Keep it as privately as a paper list of your serial numbers.', d);
    let got = await bakSave('saved');
    d = await bakDlg() || {};
    const kept = JSON.parse((await lsGet('gunsemble:backup-saved')) || 'null');
    T('Save backup file saves the file under its name, without serial numbers, and says so', got.name === NAME && !!got.text && JSON.parse(got.text).serials === false && !got.text.includes('ABC4471') && !got.text.includes('"serial"') &&
      d.smsg === 'Backup file saved, without serial numbers: ' + NAME + '. Keep it private, and keep a copy off this device too.' && !d.swarn, { name: got.name, smsg: d.smsg });
    T('the file is the one the dialog described: the same records, readable by Gunsemble, with the sentence that says it is private first after its kind',
      !!got.text && JSON.parse(got.text).about.startsWith('Gunsemble backup of owner records.') && (await page.evaluate(t => { const r = window.__gs.o2.t.bak.read(t); return r.ok && r.bad === 0 && r.f.builds.length === 2; }, got.text)), got.text && got.text.slice(0, 200));
    T('the browser keeps the day it was saved (and no copy of any record), and the dialog says when', !!kept && kept.at === today && /^[0-9a-z]+:\d+$/.test(kept.sig) && Object.keys(kept).sort().join() === 'at,sig' &&
      d.d4 === 'Last backup file saved from this browser: ' + nice(today) + '.', { kept, d4: d.d4 });
    await bakClick('#gsx-bak-ser');
    await bakSave('declined');
    d = await bakDlg() || {};
    T('a save the owner cancels says so', d.smsg === 'Saving was cancelled.', d.smsg);
    await page.evaluate(() => localStorage.removeItem('gunsemble:backup-saved'));
    await bakSave('unavailable');
    d = await bakDlg() || {};
    T('a page that cannot start a download offers a link to the file instead (never its text)', !!d.link && d.link.name === NAME && d.link.t === 'Save ' + NAME && d.link.blob &&
      d.smsg === 'This page could not start the download. Save it with the link below.' && d.swarn, d);
    await page.evaluate(() => { document.addEventListener('click', e => { if (e.target.closest && e.target.closest('a[download]')) e.preventDefault(); }, { capture: true, once: true }); document.querySelector('[aria-labelledby="gsx-bak-h"] a[download]').click(); });
    await page.waitForTimeout(400);
    T('pressing the link counts as saving the file', !!JSON.parse((await lsGet('gunsemble:backup-saved')) || 'null'), await lsGet('gunsemble:backup-saved'));
    // a record changes after the backup: the dialog and the Owner file say so
    await page.evaluate(() => { const o = JSON.parse(localStorage.getItem('gunsemble:owner-records')); o['f:ar15'].notes = 'new note'; localStorage.setItem('gunsemble:owner-records', JSON.stringify(o)); });
    await bakClick('#gsx-bak-ser'); await bakClick('#gsx-bak-ser');
    d = await bakDlg() || {};
    T('after a record changes, it says the records changed since the last backup file', d.d4 === 'Your records have changed since your last backup file (' + nice(today) + ').', d.d4);
    await page.keyboard.press('Escape'); await page.waitForTimeout(600);
    const back = await page.evaluate(() => ({ owner: !!document.querySelector('[aria-label="Owner file"]'), bak: !!document.querySelector('[aria-labelledby="gsx-bak-h"]'), focus: document.activeElement && document.activeElement.id, d: (document.getElementById('gsx-o-bak-d') || {}).innerText }));
    T('Escape goes back to the Owner file, on Back up or restore, whose line now says the records changed since the last backup', back.owner && !back.bak && back.focus === 'gsx-o-bak' &&
      back.d === "Every gun's records in one file Gunsemble can load back. Your records have changed since your last backup file (" + nice(today) + ').', back);
    await page.keyboard.press('Escape'); await page.waitForTimeout(400);
    // restoring onto a device whose data was cleared
    await page.evaluate(() => { const o = JSON.parse(localStorage.getItem('gunsemble:owner-records')); delete o['f:ar15'].notes; localStorage.setItem('gunsemble:owner-records', JSON.stringify(o)); });
    const keys0 = await bakKeys(), ft0 = await bakFile(true);
    await bakWipe();
    await bakOpen(null);
    d = await bakDlg() || {};
    T('with nothing kept, the dialog says there is nothing to back up yet and has no serial number box', d.d2 === 'There is nothing to back up yet: no owner records, zero records or settings are kept in this browser.' && d.ser === null && d.inp, d);
    d = await bakChoose(ft0) || {};
    const ADD = ['“Deer rifle”, not on this device: added to your saved builds with its records.', '“Range AR”, not on this device: added to your saved builds with its records.'];
    T('choosing a file shows what it holds, and moves to that heading', d.focus === 'gsx-bak-r0' && !!d.revPs && d.revPs[0] === 'Saved ' + nice(today) + ', with no profile in use. Serial numbers are in it.', d);
    T('it lists the saved builds that come back with their records, then each record, then the settings', !!d.added && d.added.length === 9 && d.added[0] === ADD[0] && d.added[1] === ADD[1] &&
      d.added.some(x => /^“Range AR”: zero record, 100 yd zero, shot 1 March 2027, ammunition .*2A1235.*\. It is dated later than today on this device, so it shows from that day\.$/.test(x)) &&
      d.added.includes('“Deer rifle”: owner file records (serial number ending in 4471, bought on, notes).') && d.added.includes('Your case for the Winchester XPR: inside 42 × 13.5 × 5.25 in (Pelican 1720).') &&
      d.added.includes('All unsaved AR-15 rifle builds that have no firearm listing: zero record, 50 yd zero, shot 1 December 2026.') &&
      d.added.includes('All unsaved AR-15 rifle builds that have no firearm listing: owner file records (serial number ending in 9902, bought from).') &&
      d.added[8] === "Settings: the zero card's for 1 gun, holster setups for 1 gun, cartridge picks for 1 gun and your left-handed setting.", d.added);
    T('it says what Restore will add, and nothing changes before it is pressed', d.r7 === 'Restore adds 6 records, 4 settings and 2 saved builds.' && d.go && d.no === 'Cancel' && d.notR === null && (await bakIds()) === '' && (await bakKeys()).every(v => v === null), d);
    await bakClick('#gsx-bak-go');
    d = await bakDlg() || {};
    T('Restore puts everything back, says what it added, and moves to that message', d.rmsg === 'Restored: 6 records, 4 settings and 2 saved builds added. Nothing else was changed.' && !d.rwarn && d.focus === 'gsx-bak-rmsg' && d.rev === null &&
      JSON.stringify(await bakKeys()) === JSON.stringify(keys0) && (await bakIds()) === 'bmxdeer0001,bmxrange002', { rmsg: d.rmsg, focus: d.focus });
    T('and the save part now counts what is kept again', d.d2 === SAYS, d.d2);
    d = await bakChoose(ft0) || {};
    T('the same file again: everything is already here, and the only button closes the file', d.r7 === 'Everything in this file is already on this device.' && !d.go && d.no === 'Close the file' && d.revPs.includes('6 records are the same here and in the file.') && d.notR === null, d);
    await bakClick('#gsx-bak-no');
    d = await bakDlg() || {};
    T('closing it restores nothing and says so', d.rmsg === 'Nothing was restored.' && d.rev === null && d.focus === 'gsx-bak-rmsg', d);
    // a record that differs
    await page.evaluate(() => { const o = JSON.parse(localStorage.getItem('gunsemble:owner-records')); o['b:bmxdeer0001@winchester-xpr'].notes = 'changed here'; localStorage.setItem('gunsemble:owner-records', JSON.stringify(o)); });
    d = await bakChoose(ft0) || {};
    T('a record that differs is shown with what differs, unticked, and Restore is offered only once one is ticked', d.diffs.length === 1 && d.diffs[0].t === '“Deer rifle”, owner file records. Not the same: notes.' && !d.diffs[0].c &&
      d.diffs[0].l === '“Deer rifle”, owner file records: use the one in the file' && d.r7 === 'Restore adds nothing unless you tick a record under Different on this device.' && !d.go && d.no === 'Close the file', d);
    await bakClick('#' + d.diffs[0].id);
    d = await bakDlg() || {};
    T('ticked, Restore says it replaces that record', d.diffs[0].c && d.r7 === 'Restore adds nothing. It replaces 1 record you ticked: “Deer rifle”, owner file records.' && d.go && d.no === 'Cancel', d);
    await bakClick('#gsx-bak-go');
    d = await bakDlg() || {};
    T('Restore replaces only that record and says so', d.rmsg === 'Restored: 1 record replaced. Nothing else was changed.' && JSON.stringify(await bakKeys()) === JSON.stringify(keys0), d.rmsg);
    // Cancel
    await page.evaluate(() => localStorage.removeItem('gunsemble:my-case'));
    d = await bakChoose(ft0) || {};
    T('a file with one record missing here: Restore would add it', d.r7 === 'Restore adds 1 record.' && d.added.length === 1 && d.go, d);
    await bakClick('#gsx-bak-no');
    d = await bakDlg() || {};
    T('Cancel adds nothing and says so', d.rmsg === 'Nothing was restored.' && (await lsGet('gunsemble:my-case')) === null && d.rev === null, d.rmsg);
    // files that are not backups
    const bad = async (text, want) => { const x = await bakChoose(text) || {}; return x.rmsg === want + ' Nothing was restored.' && x.rwarn && x.rev === null ? true : x.rmsg; };
    T('not a backup file', (await bad('{"name":"something else"}', 'This file could not be read as a Gunsemble backup file.')) === true, await bad('{"name":"something else"}', 'This file could not be read as a Gunsemble backup file.'));
    T('a profile file', (await bad('{"app":"gunsemble","kind":"profile-export","version":1,"builds":[]}', 'This is a profile file, not a backup of your records. Import it under Export and import.')) === true, null);
    T('a newer version', (await bad('{"app":"gunsemble","kind":"owner-records","version":2}', 'This file was saved by a newer version of Gunsemble. Restore it in the newest version.')) === true, null);
    T('over 2 MB', (await bad(' '.repeat(2 * 1024 * 1024 + 10), 'This file is too large to be a Gunsemble backup file.')) === true, null);
    // a file saved under another profile
    const other = JSON.stringify(Object.assign(JSON.parse(ft0), { profile: { id: 'pother', name: 'Sam‮' } }));
    d = await bakChoose(other) || {};
    T('a file from another profile says whose it is and asks to restore it only if the records are yours', d.revPs[0] === 'Saved ' + nice(today) + ' from the profile “Sam”. Serial numbers are in it.' &&
      d.revPs[1] === 'You are not using a profile. Restore it only if these records are yours.', d.revPs);
    await bakClick('#gsx-bak-no');
    await page.keyboard.press('Escape'); await page.waitForTimeout(400);
    T('Escape closes the dialog opened from elsewhere, without opening the Owner file', !(await page.$('[aria-labelledby="gsx-bak-h"]')) && !(await page.$('[aria-label="Owner file"]')), null);
    // a browser that keeps nothing
    await page.evaluate(() => { window.__bakSet = Storage.prototype.setItem; Storage.prototype.setItem = function () { throw new Error('blocked'); }; });
    await bakOpen(null);
    await page.evaluate(() => { Storage.prototype.setItem = window.__bakSet; });
    d = await bakDlg() || {};
    T('where the browser keeps nothing, the dialog says a restore would be lost and offers no file to choose', !d.inp && d.body.includes('This browser is not letting Gunsemble keep records, so anything restored would be lost when you close this page.'), d.body);
    await page.keyboard.press('Escape'); await page.waitForTimeout(300);
    await page.evaluate(K => K.concat(['gunsemble:library', 'gunsemble:backup-saved']).forEach(k => localStorage.removeItem(k)), BK.KEYS); await reload();
  } catch (e) { all.push({ g: 'bak2', name: 'bak2 checks ran', ok: false, got: String(e && e.stack || e).slice(0, 600) }); }

  if (run('bak3')) try {
    const T = (name, cond, info) => all.push({ g: 'bak3', name, ok: !!cond, got: cond ? undefined : info });
    const menu = async item => {
      for (const b of await page.$$('button[aria-label$=". Open menu"]')) if (await b.isVisible()) { await b.click(); break; }
      await page.waitForTimeout(500);
      for (const m of await page.$$('[role=menuitem]')) if ((await m.innerText()).trim() === item) { await m.click(); break; }
      await page.waitForTimeout(700);
    };
    // the app's own Export and import
    await page.evaluate(K => K.concat(['gunsemble:library', 'gunsemble:backup-saved', 'gunsemble:profiles']).forEach(k => localStorage.removeItem(k)), BK.KEYS); await reload();
    await menu('Export and import');
    const x = await page.evaluate(() => { const d = document.querySelector('#gsx-bakx-d'), b = document.querySelector('#gsx-bakx'); return d && b ? { d: d.innerText.trim(), b: b.innerText.trim(), desc: b.getAttribute('aria-describedby'), dlg: !!b.closest('[role=dialog]') } : null; });
    T('Export and import says the profile file leaves owner records out, and offers their own backup file', !!x && x.d === 'Serial numbers, zero records and other owner records are not in this file. They have a backup file of their own.' &&
      x.b === 'Back up or restore your records' && x.desc === 'gsx-bakx-d' && x.dlg, x);
    await bakClick('#gsx-bakx');
    let d = await bakDlg();
    T('its button closes Export and import and opens the backup dialog', !!d && d.h === 'Back up your records' && !(await page.$('#gsx-bakx')), d && d.h);
    await page.keyboard.press('Escape'); await page.waitForTimeout(400);
    // a profile's Delete question
    const now = '2026-12-01T10:00:00.000Z';
    await page.evaluate(now => localStorage.setItem('gunsemble:profiles', JSON.stringify({ version: 1, activeId: 'psam01', guest: { favouriteFirearms: [], favouriteMakers: [], recent: [] }, offerDismissed: true,
      profiles: [{ id: 'psam01', name: 'Sam', color: '#2e9bff', homeState: null, prefs: { view: 'simple', units: 'imperial', replayTutorial: false }, createdAt: now, lastSeenAt: now, favouriteFirearms: [], favouriteMakers: [], recent: [] }] })), now);
    await reload();
    T('a profile is in use', (await page.evaluate(() => { const w = window.__gs.o2.t.bak.who(); return w && w.name; })) === 'Sam', null);
    T('the backup file is named for the profile in use', (await page.evaluate(() => { const b = window.__gs.o2.t.bak; return b.name(b.who()); })) === 'gunsemble-records-sam-' + (await page.evaluate(() => window.__gs.o2.today())) + '.json', null);
    await menu('Edit profile');
    for (const b of await page.$$('button')) if ((await b.innerText()).trim() === 'Delete profile' && await b.isVisible()) { await b.click(); break; }
    await page.waitForTimeout(500);
    const q = await page.evaluate(() => { const a = document.querySelector('[role=alertdialog]'); return a ? a.innerText.replace(/\n+/g, ' | ') : null; });
    T("the profile's Delete question says the records kept with its saved builds are in no profile file, are removed 30 days after the builds, and how to keep them",
      !!q && q.includes('Export the profile first if you may want it back. Records you kept with its saved builds (zero records and owner file records) are not in a profile file, and Gunsemble removes them from this device 30 days after the builds are gone. To keep them, save a backup file of your records first (Owner file, Back up or restore).'), q);
    for (const b of await page.$$('[role=alertdialog] button')) if (/^Keep/.test((await b.innerText()).trim())) { await b.click(); break; }
    await page.waitForTimeout(300);
    await page.keyboard.press('Escape'); await page.waitForTimeout(300);
    T('the profile is still there', (await page.evaluate(() => { const w = window.__gs.o2.t.bak.who(); return w && w.name; })) === 'Sam', await lsGet('gunsemble:profiles'));
    await page.evaluate(() => localStorage.removeItem('gunsemble:profiles')); await reload();
    // the Owner file open in two tabs
    await openFa('winchester-xpr');
    await page.evaluate(() => { const x = document.getElementById('gsx-own-open'); if (x) x.click(); }); await page.waitForTimeout(700);
    await page.fill('#gsx-o-serial', 'MAIN1'); await page.waitForTimeout(300);
    const k0 = Object.keys(JSON.parse((await lsGet('gunsemble:owner-records')) || '{}'));
    T('the Owner file keeps what is typed under this gun', k0.join() === 'f:winchester-xpr', k0);
    await aux.evaluate(() => localStorage.setItem('gunsemble:owner-records', JSON.stringify({ 'f:winchester-xpr': { serial: 'AUX22', notes: 'typed in the other tab' } })));
    await page.waitForTimeout(700);
    const o1 = await page.evaluate(() => ({ s: document.getElementById('gsx-o-serial').value, n: document.getElementById('gsx-o-notes').value }));
    T('records changed in another tab show at once in an Owner file left open', o1.s === 'AUX22' && o1.n === 'typed in the other tab', o1);
    await page.fill('#gsx-o-from', 'Shop B'); await page.waitForTimeout(300);
    const r1 = JSON.parse((await lsGet('gunsemble:owner-records')) || '{}')['f:winchester-xpr'];
    T('and typing there next keeps what the other tab wrote', !!r1 && r1.serial === 'AUX22' && r1.notes === 'typed in the other tab' && r1.from === 'Shop B', r1);
    await aux.evaluate(() => localStorage.setItem('gunsemble:owner-records', '{}'));
    await page.waitForTimeout(700);
    T('a record removed in the other tab empties the boxes here', (await page.evaluate(() => document.getElementById('gsx-o-serial').value)) === '', null);
    await page.keyboard.press('Escape'); await page.waitForTimeout(300);
    // under a zero on record
    const { blk } = zdHelpers();
    await page.evaluate(([ZD]) => localStorage.setItem('gunsemble:zero-setup', JSON.stringify({ 'winchester-xpr': { zd: ZD } })), [BK.ZD]);
    await reload(); await openFa('winchester-xpr'); await pickChip('.308 Winchester');
    await zeroCard();
    const z = (await blk()) || {};
    T('under a zero on record, a line says where to keep a copy', z.z1 === true, z);
    await page.keyboard.press('Escape'); await page.waitForTimeout(300);
    await page.evaluate(K => K.concat(['gunsemble:library', 'gunsemble:backup-saved']).forEach(k => localStorage.removeItem(k)), BK.KEYS); await reload();
    await openFa('winchester-xpr'); await pickChip('.308 Winchester'); await zeroCard();
    const z2 = (await blk()) || {};
    T('with no record, there is no such line', z2.z1 === false && !!z2.t, z2);
    await page.keyboard.press('Escape'); await page.waitForTimeout(300);
  } catch (e) { all.push({ g: 'bak3', name: 'bak3 checks ran', ok: false, got: String(e && e.stack || e).slice(0, 600) }); }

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
    // the zero record's day box opens on the owner's day, and takes no later day
    await tp.evaluate(async () => { await window.__gs.ue.getState().openFirearm('winchester-xpr'); }); await tp.waitForTimeout(1600);
    for (const b of await tp.$$('button')) { const tx = (await b.innerText()).trim(); if ((/estimate|est\.|total/i.test(tx) && /parts?/i.test(tx) || tx === 'Build') && await b.isVisible()) { await b.click(); break; } }
    await tp.waitForTimeout(700);
    for (const t of await tp.$$('[role=tab]')) { const tx = (await t.innerText()).trim(); if (tx === 'Build' && await t.isVisible()) { await t.click(); break; } }
    await tp.waitForTimeout(500);
    for (const b of await tp.$$('section[aria-label="Ammo and performance"] [aria-label="Cartridges the maker lists"] button')) if ((await b.innerText()).trim() === '.308 Winchester') { await b.click(); await tp.waitForTimeout(600); break; }
    await tp.evaluate(() => window.__gs.ue.getState().setPick('optic', 'ba-op-vxf')); await tp.waitForTimeout(900);
    const zb = await tp.$('section[aria-label="Ammo and performance"] button.gsx-btn.p'); if (zb) { await zb.click(); await tp.waitForTimeout(800); }
    const zBox = await tp.evaluate(() => { const d = document.querySelector('#gsx-zd-day'); return d ? { v: d.value, max: d.max } : null; });
    if (zBox) { await tp.focus('#gsx-zd-rec'); await tp.keyboard.press('Enter'); await tp.waitForTimeout(450); }
    const zRec = await tp.evaluate(() => { try { return ((JSON.parse(localStorage.getItem('gunsemble:zero-setup')) || {})['winchester-xpr'] || {}).zd || null; } catch (e) { return null; } });
    D("the zero record's day box opens on the owner's day and takes no later one, and a record made then carries that day (9 December in Los Angeles while it is 10 December in UTC)",
      !!zBox && zBox.v === '2026-12-09' && zBox.max === '2026-12-09' && !!zRec && zRec.at === '2026-12-09', { zBox, at: zRec && zRec.at });
    await tp.keyboard.press('Escape'); await tp.waitForTimeout(300);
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
