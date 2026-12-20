// Accessibility scan of the round-2 sections and the suppressor planner (axe-core, WCAG 2.1 A/AA rules),
// plus keyboard checks on the planner (focus on open, Tab stays inside, Escape returns focus) and target sizes.
// usage: NODE_PATH=/usr/local/lib/node_modules_global node tools/owner2_a11y.js "$PWD/debug" /path/to/axe.min.js [outdir] [w] [h]
const { chromium } = require('playwright');
const fs = require('fs');
const SECS = ['Muzzle threads and suppressors', 'Holster fit and travel', 'Case fit and travel', 'Controls and handedness', 'Ammo and performance'];
(async () => {
  const [dir, axePath, outd = '/tmp/o2-a11y', w = '1440', h = '1000'] = process.argv.slice(2);
  fs.mkdirSync(outd, { recursive: true });
  const axeSrc = fs.readFileSync(axePath, 'utf8');
  const saved = JSON.parse(fs.readFileSync(__dirname + '/owner2_saved.json', 'utf8'));
  const browser = await chromium.launch({ headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await browser.newContext({ viewport: { width: +w, height: +h } });
  const page = await ctx.newPage();
  await page.addInitScript((saved) => {
    try {
      localStorage.setItem('gunsemble:gesture-hint', '1');
      sessionStorage.setItem('gunsemble:intro-seen', '1');
      localStorage.setItem('gunsemble.tutorial.v1', JSON.stringify({ home: true, configurator: true }));
      if (!localStorage.getItem('gunsemble:library')) localStorage.setItem('gunsemble:library', JSON.stringify(saved));
    } catch (e) {}
  }, saved);
  await page.goto('file://' + dir + '/index.html?q=lite#configurator');
  await page.waitForFunction(() => window.__gs && window.__gs.o2, null, { timeout: 30000 });
  await page.waitForTimeout(4000);
  await page.addScriptTag({ content: axeSrc });
  const openSummary = async () => {
    const sec = await page.$('section[aria-label="Ammo and performance"]');
    if (sec && await sec.isVisible()) return;
    for (const b of await page.$$('button')) { const tx = (await b.innerText()).trim(); if ((/estimate|est\.|total|msrp|listed price/i.test(tx) && /parts?/i.test(tx) || tx === 'Build') && await b.isVisible()) { await b.click(); break; } }
    await page.waitForTimeout(700);
    for (const t of await page.$$('[role=tab]')) { const tx = (await t.innerText()).trim(); if (tx === 'Build' && await t.isVisible()) { await t.click(); break; } }
    await page.waitForTimeout(500);
  };
  const scan = (sel) => page.evaluate(async (sel) => {
    const els = [...document.querySelectorAll(sel)];
    if (!els.length) return null;
    const r = await window.axe.run(els, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }, resultTypes: ['violations', 'incomplete'] });
    const pick = v => ({ id: v.id, impact: v.impact, help: v.help, n: v.nodes.length, nodes: v.nodes.slice(0, 4).map(n => ({ t: n.target.join(' '), html: n.html.slice(0, 140), s: (n.any.concat(n.all, n.none)[0] || {}).message })) });
    return { violations: r.violations.map(pick), incomplete: r.incomplete.map(pick) };
  }, sel);
  // small targets: interactive elements in the sections under 24x24 (WCAG 2.2 minimum) or 44x44 (2.5.5 AAA, mobile comfort)
  const targets = (sel) => page.evaluate((sel) => [...document.querySelectorAll(sel + ' button, ' + sel + ' a, ' + sel + ' input, ' + sel + ' label')].filter(e => e.offsetParent).map(e => { const r = e.getBoundingClientRect(); return { t: (e.innerText || e.getAttribute('aria-label') || e.tagName).trim().slice(0, 40), w: Math.round(r.width), h: Math.round(r.height) }; }).filter(x => x.w < 44 || x.h < 44), sel);
  const out = { viewport: w + 'x' + h, builds: {} };
  const builds = [
    ['glock-carry', 'fa:glock-19-gen5-mos', { barrel: 'px-bbl-zev-optimized-g19-threaded', light: 'pl-tlr7', optic: 'po-rmr', sights: 'ps-supp', muzzle: 'pm-can' }],
    ['ar-ambi-can', 'ar15', { safety: 'ax-sf-radian-talon-ambi', chargingHandle: 'ch-raptor', muzzle: 'mz-can' }],
    ['solus', 'fa:aero-precision-solus', null],
    // round 8: a prompt with 18 chambering chips and a picked cartridge; a cartridge with a naming note
    ['xpr-400-legend', 'fa:winchester-xpr', null, '.400 Legend'],
    ['no1-7x57', 'fa:ruger-no-1', null, '.275 Rigby (7x57)']];
  const pickChip = async name => { for (const x of await page.$$('section[aria-label="Ammo and performance"] [aria-label="Cartridges the maker lists"] button')) if ((await x.innerText()).trim() === name) { await x.click(); await page.waitForTimeout(600); return true; } return false; };
  for (const [name, t, picks, chip] of builds) {
    await page.evaluate(async (p) => { const st = window.__gs.ue.getState(); if (p.startsWith('fa:')) await st.openFirearm(p.slice(3)); else await st.openPlatform(p); }, t);
    await page.waitForTimeout(1600);
    if (picks) { await page.evaluate((f) => { const s = window.__gs.ue.getState(); for (const k in f) s.setPick(k, f[k]); }, picks); await page.waitForTimeout(900); }
    await openSummary();
    if (chip) await pickChip(chip);
    const b = out.builds[name] = {};
    for (const n of SECS) { const sel = 'section[aria-label="' + n + '"]'; const r = await scan(sel); if (r) b[n] = Object.assign(r, { small: await targets(sel) }); }
  }
  // the owner's own case: the form with an error showing, then the saved verdict
  {
    await page.evaluate(() => window.__gs.ue.getState().openPlatform('ar15')); await page.waitForTimeout(1600); await openSummary();
    const sel = 'section[aria-label="Case fit and travel"]';
    const press = async label => { for (const x of await page.$$(sel + ' button')) if ((await x.innerText()).trim() === label) { await x.click(); await page.waitForTimeout(400); return; } };
    await press('Add my case'); await page.fill('#gsx-mc-l', '0'); await press('Save my case');
    out.builds['ar-case-form'] = { 'Case fit and travel': Object.assign(await scan(sel), { small: await targets(sel) }) };
    await page.fill('#gsx-mc-l', '40'); await page.fill('#gsx-mc-w', '14'); await page.fill('#gsx-mc-d', '6'); await press('Save my case');
    out.builds['ar-case-saved'] = { 'Case fit and travel': Object.assign(await scan(sel), { small: await targets(sel) }) };
    await press('Forget my case');
  }
  // planner: focus on open, Tab containment, Escape, focus return
  await page.evaluate(() => window.__gs.ue.getState().openPlatform('pcc')); await page.waitForTimeout(1600); await openSummary();
  const opener = await page.$('section[aria-label="Muzzle threads and suppressors"] button.gsx-btn');
  await opener.focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(2500);
  const kb = {};
  kb.focusOnOpen = await page.evaluate(() => { const d = document.querySelector('[aria-label="One suppressor for several guns"]'), a = document.activeElement; return { inDialog: !!(d && d.contains(a)), active: a ? (a.getAttribute('aria-label') || a.innerText || a.tagName).trim().slice(0, 50) : null }; });
  const seen = []; let escaped = false;
  for (let i = 0; i < 40; i++) {
    await page.keyboard.press('Tab');
    const s = await page.evaluate(() => { const d = document.querySelector('[aria-label="One suppressor for several guns"]'), a = document.activeElement; return { inDialog: !!(d && d.contains(a)), t: a ? (a.getAttribute('aria-label') || a.innerText || a.tagName).trim().split('\n')[0].slice(0, 40) : null, ring: a ? getComputedStyle(a).outlineStyle + ' ' + getComputedStyle(a).outlineWidth + ' ' + getComputedStyle(a).boxShadow.slice(0, 40) : null }; });
    seen.push(s); if (!s.inDialog) { escaped = true; break; }
  }
  kb.tabStaysInside = !escaped; kb.tabStops = seen.slice(0, 12);
  out.planner = await scan('[aria-label="One suppressor for several guns"]');
  out.planner.small = await targets('[aria-label="One suppressor for several guns"]');
  await page.keyboard.press('Escape'); await page.waitForTimeout(400);
  kb.closedByEscape = !(await page.$('[aria-label="One suppressor for several guns"]'));
  kb.focusReturned = await page.evaluate(() => { const a = document.activeElement; return a ? (a.innerText || a.tagName).trim().slice(0, 50) : null; });
  out.keyboard = kb;
  // zero card (round 8): scan the dialog for a load that gets the 400 yd card, check where focus goes, and that
  // the chart's inch labels do not sit on top of each other
  {
    await page.evaluate(async () => { await window.__gs.ue.getState().openFirearm('winchester-xpr'); }); await page.waitForTimeout(1600); await openSummary();
    await pickChip('.400 Legend');
    const zsel = '[aria-label="Zero and holdover card"]';
    const zb = await page.$('section[aria-label="Ammo and performance"] button.gsx-btn.p');
    const z = out.zero = { opened: false };
    if (zb) {
      await zb.focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(1000);
      z.opened = !!(await page.$(zsel));
      Object.assign(z, await scan(zsel) || { violations: [], incomplete: [] });
      z.small = await targets(zsel);
      z.focusInDialog = await page.evaluate(sel => { const d = document.querySelector(sel); return !!(d && d.contains(document.activeElement)); }, zsel);
      z.chart = await page.evaluate(sel => {
        const ts = [...document.querySelectorAll(sel + ' svg.gsx-own-chart text[text-anchor=end]')].map(t => t.getBoundingClientRect()).filter(r => r.height > 0).sort((a, b) => a.top - b.top);
        let overlaps = 0;
        for (let i = 1; i < ts.length; i++) if (Math.abs(ts[i].right - ts[i - 1].right) < 2 && ts[i].top < ts[i - 1].bottom - 0.5) overlaps++;
        const tbl = document.querySelector(sel + ' table.gsx-tbl'), wrap = tbl && tbl.parentElement;
        return { labels: ts.length, overlaps, tableScrolls: !!(wrap && wrap.scrollWidth > wrap.clientWidth + 1), tableFocusable: !!(wrap && wrap.tabIndex >= 0) };
      }, zsel);
      if (process.env.A11Y_SHOTS) await page.screenshot({ path: outd + '/zero-' + w + '.png' });
      await page.keyboard.press('Escape'); await page.waitForTimeout(400);
      z.closedByEscape = !(await page.$(zsel));
      z.focusReturned = await page.evaluate(() => { const a = document.activeElement; return a ? (a.innerText || a.tagName).trim().slice(0, 50) : null; });
    }
  }
  fs.writeFileSync(outd + '/a11y.json', JSON.stringify(out, null, 1));
  const sum = [];
  for (const [bn, b] of Object.entries(out.builds)) for (const [sn, r] of Object.entries(b)) sum.push(bn + ' / ' + sn + ': ' + r.violations.map(v => v.id + '(' + v.impact + ',' + v.n + ')').join(', ') + (r.incomplete.length ? ' | needs review: ' + r.incomplete.map(v => v.id + '(' + v.n + ')').join(', ') : '') + (r.small.length ? ' | small targets: ' + r.small.map(x => x.t + ' ' + x.w + 'x' + x.h).join('; ') : ''));
  sum.push('planner: ' + out.planner.violations.map(v => v.id + '(' + v.impact + ',' + v.n + ')').join(', ') + (out.planner.incomplete.length ? ' | needs review: ' + out.planner.incomplete.map(v => v.id + '(' + v.n + ')').join(', ') : '') + ' | small: ' + out.planner.small.length);
  sum.push('keyboard: ' + JSON.stringify(kb).slice(0, 900));
  const zr = out.zero || {};
  sum.push('zero card: ' + (zr.opened ? (zr.violations || []).map(v => v.id + '(' + v.impact + ',' + v.n + ')').join(', ') + ((zr.incomplete || []).length ? ' | needs review: ' + zr.incomplete.map(v => v.id + '(' + v.n + ')').join(', ') : '') + ' | small: ' + (zr.small || []).map(x => x.t + ' ' + x.w + 'x' + x.h).join('; ') + ' | ' + JSON.stringify({ focusInDialog: zr.focusInDialog, chart: zr.chart, closedByEscape: zr.closedByEscape, focusReturned: zr.focusReturned }) : 'did not open'));
  console.log(sum.join('\n'));
  await browser.close();
})();
