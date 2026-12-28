// ---------- build check (Dominic, 2026-12-28: "look at the recent reels i saved on ig and youll find some that are
// similar to what i am building. use what they have that i dont and add it here as features ... also put in the stuff
// where it will tell you if something would fit or not etc"). One of those reels shows a 3D design app testing a part
// against its limits: each test gives the value, the limit and a pass or a fail, with the numbers drawn on the model.
// Here the same idea checks a firearm build: do its parts fit, does it meet the federal length rules, and what do the
// chosen state's rules say about it. A row lights the parts it is about; barrel and overall length are drawn on the
// model as dimension lines and the other findings as tags. The rules come from the app's own law engine (gsxFeatures,
// gsxEvalState and its add-ons in real_laws_home.js) and the fit answers from real_fit_ui.js: nothing here changes a
// verdict, it only lines them up as tests. Not legal advice, and it says so.
var GSX_CK_READ = "December 28, 2026";
var GSX_CK_SRC = {
  // read 2026-12-28: barrel length from the closed bolt or breech face to the muzzle, a muzzle device counting only when
  // permanently attached (welded, high-temperature silver soldered, or blind pinned with the pin welded over); overall
  // length from the muzzle to the rearmost point, parallel to the bore; its example counts a folding stock unfolded
  atfNfa: { t: "ATF: What are \u201cfirearms\u201d under the NFA? (NFA Handbook, chapter 2)", u: "https://atf.gov/file/58196/download" }
};
// marks, mildest first
var GSX_CK_MK = { pass: ["Pass", 0], info: ["Note", 1], nfa: ["Paperwork", 2], check: ["Check", 3], fail: ["Fail", 4] };
function gsxCkRank(m) { return (GSX_CK_MK[m] || GSX_CK_MK.info)[1]; }
function gsxCkWorst(list) { var w = "pass"; (list || []).forEach(function (m) { if (gsxCkRank(m) > gsxCkRank(w)) w = m; }); return w; }
function gsxCkLvl(level) { return level === "bad" ? "fail" : level === "warn" ? "check" : "pass"; }
var GSX_CK_LR = { bad: 3, warn: 2, info: 1, ok: 0, note: -1 };
// the parts a listed feature sits on, and a short name for its tag on the model
var GSX_CK_FEAT = {
  pistolGrip: [["grip", "grips", "stock"], "Pistol grip"], thumbhole: [["stock"], "Thumbhole stock"], foldTele: [["stock"], "Adjustable stock"],
  folding: [["stock"], "Folding stock"], brace: [["stock"], "Arm brace"], flashHider: [["muzzle"], "Flash hider"], muzzleDevice: [["muzzle"], "Muzzle device"],
  fhThr: [["muzzle", "barrel"], "Flash hider or thread"], threaded: [["barrel", "barrels"], "Threaded barrel"], forwardGrip: [["foregrip"], "Forward grip"],
  shroud: [["handguard", "forend"], "Barrel shroud"], bayonet: [["handguard"], "Bayonet mount"], p_threaded: [["barrel", "muzzle"], "Threaded barrel"],
  p_secondGrip: [["foregrip"], "Second grip"], p_shroud: [["handguard"], "Barrel shroud"], p_magOutside: [["magazine"], "Magazine ahead of grip"],
  s_foldTele: [["stock"], "Adjustable stock"], s_pistolGrip: [["stock", "grip"], "Pistol grip"], s_protrudingGrip: [["foregrip"], "Forward grip"],
  s_detachable: [["magazine"], "Detachable magazine"], sg_pg: [["stock", "grip"], "Pistol grip"], sg_th: [["stock"], "Thumbhole stock"],
  sg_fold: [["stock"], "Folding stock"], sg_tele: [["stock"], "Telescoping stock"], sg_vg: [["foregrip"], "Forward grip"], sg_det: [["magazine"], "Detachable magazine"],
  sg_cap5: [["tube", "magazine"], "Tube over 5"], sg_cap6: [["tube", "magazine"], "Tube over 6"], sg_cap7: [["tube", "magazine"], "Tube over 7"], sg_cap15: [["tube", "magazine"], "Tube over 15"]
};
// a part with no slot of its own is found by its key
var GSX_CK_KEYRX = { grip: /^(pistol-)?grips?$|^grip-/, grips: /^grips?$/, stock: /^(butt)?stock$|^stock-/, muzzle: /^muzzle/, magazine: /^magazine$|^mag$|^magazine-/,
  barrel: /^barrel$/, barrels: /^barrels?$/, handguard: /^handguard$|^forend$|^fore-end$/, forend: /^forend$|^fore-end$/, trigger: /^trigger$/, foregrip: /^foregrip/, tube: /^tube$|^mag-tube$/ };
// the parts of the first slot in the list that has any on the build (the rest are fallbacks)
function gsxCkKeys(parts, slots) { return gsxCkKeysAt(parts, slots).keys; }
function gsxCkKeysAt(parts, slots) {
  var hid = (ue.getState().hidden) || {};
  for (var i = 0; i < (slots || []).length; i++) {
    var sid = slots[i], got = (parts || []).filter(function (p) { return p.slot === sid && !hid[p.key]; });
    if (!got.length && GSX_CK_KEYRX[sid]) got = (parts || []).filter(function (p) { return !p.slot && GSX_CK_KEYRX[sid].test(p.key) && !hid[p.key]; });
    if (got.length) return { keys: got.map(function (p) { return p.key; }), slot: sid };
  }
  return { keys: [], slot: null };
}
function gsxCkIn(v, dp) { var k = dp === 1 ? 10 : 100, r = Math.round(v * k) / k; return String(r); }
function gsxCkA(n) { return /^(8|11|18)(\D|$)/.test(n) ? "an " : "a "; }
function gsxCkPlural(n, one, many) { return n === 1 ? one : many; }
// the stock as the federal rules see it: a shoulder stock, an arm brace, or none (a bullpup's stock is the gun's own)
function gsxCkStockOf(def, build, X) {
  if (X.type === "rifle.bullpup") return { has: true };
  var hasSlot = def.slots.some(function (s) { return s.id === "stock"; });
  var o = gsxOpt(def, build, "stock");
  if (!hasSlot) return { has: X.isRifle || X.shotgun };
  if (!o) return { none: true };
  var p = o.p || {}, st = p.style === "ar" ? p.ar : p.style;
  if (/^brace/.test(st || "")) return { brace: true };
  if (st === "none") return { none: true };
  if (st === "cruiser") return { cruiser: true };
  return { has: true };
}
// the firearm's overall length: the maker's listing when the build is as it ships (the longest stock setting), else
// measured on the 3D model
function gsxCkOal(def, build, asm, X) {
  try {
    var si = gsxStockInfo(def, build);
    if (X.fa && gsxUnchanged(def, build, si)) {
      var pr = PR(X.fa.id);
      if (pr && pr.overallLengthIn) return { v: pr.overallLengthMaxIn || pr.overallLengthIn, lo: pr.overallLengthMaxIn ? pr.overallLengthIn : null, how: "maker", src: pr.source || null };
    }
  } catch (e) {}
  try { var w = gsxWeights(def, build), b = w ? gsxBalance(def, build, asm, w) : null; if (b && b.oal) return { v: b.oal, how: "model" }; } catch (e) {}
  return null;
}

// the barrel and stock as the maker ships them: the listed barrel length when the build keeps the factory barrel and
// the model's differs, and how the gun is sold when the stock on the model is a stand-in
function gsxCkShipped(def, build, X) {
  var out = { bl: X.bl, blNote: "", stockKnown: true, soldAs: null, X: null }, fa = X.fa, si = null, pr = null;
  try { si = gsxStockInfo(def, build); } catch (e) {}
  try { pr = fa ? PR(fa.id) : null; } catch (e) {}
  var asShipped = function (slot) { return !!(si && si.stock && slot && (build.picks[slot] || null) === (si.stock.picks[slot] || null)); };
  var bs = def.slots.some(function (s) { return s.id === "barrel"; }) ? "barrel" : def.slots.some(function (s) { return s.id === "barrels"; }) ? "barrels" : null;
  var listed = pr && pr.barrelLengthIn != null ? pr.barrelLengthIn : fa && fa.barrelLengthIn != null ? fa.barrelLengthIn : null;
  if (bs && asShipped(bs) && listed != null && (X.bl == null || Math.abs(listed - X.bl) >= 0.25)) {
    out.bl = listed;
    out.blNote = "The maker lists " + gsxCkA(gsxCkIn(listed)) + gsxCkIn(listed) + " inch barrel; the 3D model shows " + (X.bl != null ? gsxCkA(gsxCkIn(X.bl)) + gsxCkIn(X.bl) + " inch stand-in" : "a stand-in") + ". ";
  }
  if (si && si.standIn && si.standIn.stock && asShipped("stock")) {
    out.stockKnown = false;
    var txt = fa ? [fa.model, fa.variant, fa.summary].join(" ") : "";
    if (fa && ((fa.regulatory || []).indexOf("nfa.short-barrel") >= 0 || /\bSBR\b|short-barreled rifle/i.test(txt))) out.soldAs = "sbr";
    else if (/\bpistol\b(?![\s-]*(caliber|calibre|magazines?|mags?|grip|brace))/i.test(txt) && !/pistol[\s-]*cal/i.test(txt)) out.soldAs = "pistol";
  }
  return out;
}

// ---------- the tests: [{ id, grp, t, v, u, lim, mark, d, keys, tags: [{ keys, text, mark }], dim, meter, src, slot }]
function gsxCkRows(def, build, asm, code) {
  var rows = [], X = gsxFeatures(def, build), parts = (asm && asm.parts) || [];
  var keysOf = function (slots, at) { var m = gsxCkKeysAt(parts, slots); if (at) at.slot = m.slot; return m.keys; };
  // 1) the parts on the build fit (the fit answers of real_fit_ui.js)
  try {
    var T = T4(def, build), t = gsxFitTally(T.lines), n = T.lines.length, bad = t.no.length, chk = t.check.length;
    var tags = t.no.map(function (l) { return { keys: keysOf([l.slot.id]), text: "Won\u2019t fit", mark: "fail" }; })
      .concat(t.check.map(function (l) { return { keys: keysOf([l.slot.id]), text: "Check fit", mark: "check" }; }));
    var fk = []; tags.forEach(function (g) { fk = fk.concat(g.keys); });
    rows.push({ id: "fit", grp: "parts", t: "Parts fit", v: String(n - bad - chk), u: "of " + n, lim: "Every part must fit this firearm", mark: bad ? "fail" : chk ? "check" : "pass",
      d: bad ? gsxCkPlural(bad, "One part", bad + " parts") + " won\u2019t fit as built: " + gsxFitNames(t.no) + ". Pick another part for " + gsxCkPlural(bad, "that slot", "those slots") + "." + (chk ? " Also check " + gsxFitNames(t.check) + " with the seller." : "")
        : chk ? "Check " + gsxCkPlural(chk, "this part", "these parts") + " with the seller or the maker before you buy: " + gsxFitNames(t.check) + "."
        : t.should.length ? "Every part fits. " + gsxCkPlural(t.should.length, "One uses", t.should.length + " use") + " the same standard mount as the gun, such as a Picatinny rail, with no maker page on file for the exact pair."
        : "Every part on this build has a documented fit: the maker lists it for this gun, or the gun comes with it.",
      keys: fk, tags: tags, slot: (t.no[0] || t.check[0] || {}).slot ? (t.no[0] || t.check[0]).slot.id : null, src: [] });
  } catch (e) { gsxRErr("gsxCkRows fit", e); }
  // 2) federal law: barrel and overall length, suppressors. A part the gun ships with may be drawn as a stand-in (a
  // 16 inch barrel on the FN 15 Patrol SBR, a stock on the KP-9 pistol), so for the parts as shipped the maker's
  // listing decides: its barrel length, and whether it is sold as a short-barreled rifle or as a pistol.
  var S = gsxCkStockOf(def, build, X), barK = keysOf(["barrel", "barrels"]), Q = gsxCkShipped(def, build, X);
  var longGun = X.isRifle || X.shotgun || X.large, bl = Q.bl;
  if (longGun && bl != null) {
    var rifle = !X.shotgun, min = rifle ? 16 : 18, kind = rifle ? "rifle" : "shotgun";
    var bo = gsxOpt(def, build, "barrel") || gsxOpt(def, build, "barrels"), pw = !!(bo && (bo.tags || []).indexOf("pinweld") >= 0 && !Q.blNote);
    var stocked = Q.stockKnown ? S.has && !X.large : Q.soldAs === "sbr";
    var r = { id: "barrel", grp: "fed", t: "Barrel length", v: gsxCkIn(bl), u: "in", lim: min + " in or longer for a " + kind, meter: { v: bl, lim: min, dir: "min" }, dim: "barrel", keys: barK, tags: [], src: ["atfNfa", "rcSbr"], slot: bo ? (gsxOpt(def, build, "barrel") ? "barrel" : "barrels") : null };
    var nfaTxt = "The federal tax on one is $0 since January 1, 2026, and the registration rules are in flux, so ask the dealer what paperwork applies.";
    if (bl >= min) { r.mark = "pass"; r.d = Q.blNote + "At least " + min + " inches, the federal minimum for a " + kind + ". ATF measures from the closed bolt or breech face to the muzzle; a muzzle device counts only when it is permanently attached."; }
    else if (pw && rifle) { r.mark = "check"; r.d = "A " + gsxCkIn(bl) + " inch barrel is under the 16 inch minimum unless its muzzle device is permanently attached (pinned and welded) to bring it to 16 inches. Buy it that way, or it makes a short-barreled rifle, an NFA item."; }
    else if (!rifle && (X.sbs || !S.cruiser)) { r.mark = "nfa"; r.src = ["atfNfa", "rcSbr", "nfaTx"]; r.d = Q.blNote + "Under 18 inches, this is a short-barreled shotgun, an NFA item. " + nfaTxt; }
    else if (!rifle) { r.mark = "check"; r.d = Q.blNote + "Under 18 inches with a pistol grip and no shoulder stock. Federal law treats a gun like this differently from a shotgun, so ask the dealer how this exact model is classified. A shoulder stock on this barrel would make a short-barreled shotgun, an NFA item."; }
    else if (stocked) { r.mark = "nfa"; r.src = ["atfNfa", "rcSbr", "nfaTx"]; r.d = Q.blNote + (Q.soldAs === "sbr" && !Q.stockKnown ? "The maker sells it as a short-barreled rifle, an NFA item. " : "Under 16 inches with a shoulder stock, this is a short-barreled rifle, an NFA item. ") + nfaTxt; }
    else if (!Q.stockKnown && Q.soldAs === "pistol") { r.mark = "info"; r.d = Q.blNote + "The maker sells it as a pistol, so the 16 inch rifle minimum does not apply as shipped; the stock on the 3D model is a stand-in. A shoulder stock on this barrel would make a short-barreled rifle, an NFA item."; }
    else if (!Q.stockKnown) { r.mark = "check"; r.d = Q.blNote + "Under 16 inches, and the stock on the 3D model is a stand-in for the maker's. With a shoulder stock it is a short-barreled rifle, an NFA item; with an arm brace or no stock it is a pistol. Check how the maker sells it."; }
    else if (S.brace) { r.mark = "check"; r.d = Q.blNote + "Under 16 inches with an arm brace and no shoulder stock, so it is built as a pistol. Brace rules have changed in court several times; ask the dealer how this setup is treated today. A shoulder stock on this barrel would make a short-barreled rifle, an NFA item."; }
    else { r.mark = "info"; r.d = Q.blNote + "No shoulder stock, so it is built as a pistol and the 16 inch rifle minimum does not apply as built. A shoulder stock on this barrel would make a short-barreled rifle, an NFA item."; }
    rows.push(r);
    // the law engine sees the gun as shipped too
    Q.X = Object.assign({}, X, { bl: bl, sbr: rifle ? (Q.stockKnown ? X.sbr || (bl < 16 && stocked && !X.large) : bl < 16 && stocked) : false, sbs: !rifle ? X.sbs || (bl < 18 && !S.cruiser) : false });
    // overall length: rifles with a shoulder stock and every shotgun
    if ((rifle && stocked) || X.shotgun) {
      var O = gsxCkOal(def, build, asm, X);
      if (O) {
        var o = { id: "oal", grp: "fed", t: "Overall length", v: gsxCkIn(O.v, O.how === "model" ? 1 : 2), u: "in", lim: "26 in or longer", meter: { v: O.v, lim: 26, dir: "min" }, dim: "oal", keys: [], tags: [], src: ["atfNfa", "rcSbr"] };
        var how = O.how === "maker" ? (O.lo ? "The maker lists " + gsxCkIn(O.lo) + " to " + gsxCkIn(O.v) + " inches, shortest to longest stock setting. " : "From the maker's listing for this gun as it ships. ")
          : "About " + gsxCkIn(O.v, 1) + " inches on the 3D model with everything on this build; measure the real gun. ";
        var atf = "ATF measures from the muzzle to the rearmost point, along the bore.";
        if (O.how === "maker" && O.lo) o.v = gsxCkIn(O.lo) + "\u2013" + gsxCkIn(O.v);
        if (O.v < 26) { o.mark = O.how === "maker" ? "nfa" : "check"; o.d = how + "Under 26 inches overall, a rifle or shotgun is an NFA item. " + atf; }
        else if (O.how === "maker" && O.lo && O.lo < 26) { o.mark = "check"; o.d = how + "It is under 26 inches with the stock at its shortest; the ATF handbook's own example measures a folding stock unfolded, so ask the dealer. " + atf; }
        else if (O.how === "model" && O.v < 27) { o.mark = "check"; o.d = how + "That is close to the 26 inch federal minimum. " + atf; }
        else { o.mark = "pass"; o.d = how + "The federal minimum for a rifle or shotgun is 26 inches. " + atf; }
        rows.push(o);
      }
    }
  } else if (X.handgun && !X.large) {
    rows.push({ id: "hlen", grp: "fed", t: "Length rules", v: bl != null ? gsxCkIn(bl) : "\u2014", u: bl != null ? "in barrel" : "", lim: "No federal minimum for a handgun", mark: "pass", dim: bl != null ? "barrel" : null, keys: barK, tags: [], src: ["atfNfa"],
      d: "Federal law sets no minimum barrel or overall length for a handgun. A shoulder stock on it would make a short-barreled rifle, an NFA item." });
  }
  var muzK = keysOf(["muzzle"]);
  if (X.supp) rows.push({ id: "fsupp", grp: "fed", t: "Suppressor", v: "", u: "", lim: "An NFA item in every state", mark: "nfa", keys: muzK, tags: [{ keys: muzK, text: "Suppressor", mark: "nfa" }], src: ["nfaTx", "rcSupp"], slot: "muzzle",
    d: "A suppressor is an NFA item. The federal tax on one is $0 since January 1, 2026, and the registration rules are in flux after an August 2026 court ruling, so ask the dealer what paperwork applies." });
  // 3) the chosen state's rules (the law engine's findings, each as a test)
  if (code && typeof GSX_STATES !== "undefined" && GSX_STATES[code]) {
    try { gsxCkState(rows, code, def, build, asm, Q.X || X, keysOf, barK, muzK); } catch (e) { gsxRErr("gsxCkRows state", e); }
  }
  return { rows: rows, X: X };
}
function gsxCkState(rows, code, def, build, asm, X, keysOf, barK, muzK) {
  gsxRfInit();
  var L = GSX_STATES[code], N = L.n, O = null;
  try { var w = gsxWeights(def, build), b = w ? gsxBalance(def, build, asm, w) : null; O = b ? b.oal : null; } catch (e) {}
  var ev = gsxEvalState(code, X, O), it = {};
  ev.items.forEach(function (i) {
    var k = gsxLawKey(i) || i.k; if (!k) return;
    if (!it[k] || GSX_CK_LR[i.level] > GSX_CK_LR[it[k].level]) it[k] = i;
  });
  var add = function (r) { r.grp = "state"; r.keys = r.keys || []; r.tags = r.tags || []; rows.push(r); };
  // magazine limit
  if (X.rounds) {
    var m = L.mag, lim = m ? m.max : null, on = !!m, mi = it.mag, mk = keysOf(["magazine"]);
    if (m) { if (m.handgunOnly && !X.handgun) on = false; if (m.longMax && !X.handgun) lim = m.longMax; if (X.platform === "lever") on = false; }
    var r = { id: "mag", t: "Magazine", v: String(X.rounds), u: "rounds", keys: mk, tags: [{ keys: mk, text: X.rounds + " rounds" }], src: mi ? mi.src : m ? m.src : L.src, slot: "magazine" };
    if (!on) { r.lim = m ? "Limit covers handguns only" : "No limit in " + N; r.mark = "pass"; r.d = m ? N + "'s magazine limit covers handguns, not this firearm." : N + " has no magazine limit on file."; }
    else {
      r.lim = lim + " rounds or fewer"; r.meter = { v: X.rounds, lim: lim, dir: "max" };
      if (mi) { r.mark = mi.level === "bad" ? "fail" : "check"; r.d = (mi.level === "bad" ? "" : "The limit is " + gsxLawSoftWord(m.status) + " in court for now. ") + mi.d; }
      else { r.mark = "pass"; r.d = "Within " + N + "'s " + lim + "-round limit. " + (m.own || ""); }
    }
    r.tags[0].mark = r.mark === "pass" ? null : r.mark;
    add(r);
  }
  // assault-weapon rules (semi-automatics)
  if (X.semi) {
    var A = L.aw, list = gsxLawAwList(code, X), found = gsxLawListed(list, X.f), need = 1, sg = null;
    if (X.type === "shotgun.semi" && typeof GSX_SG_AW !== "undefined" && GSX_SG_AW[code]) {
      sg = gsxSgCheck(code, X);
      if (sg) { found = sg.found.length ? sg.found : sg.half ? sg.half.have : sg.one || []; need = sg.R.any && sg.R.any.length ? 1 : 2; }
    } else if (A) need = X.isRifle ? A.test || 1 : X.handgun ? A.pistolTest || 1 : 1;
    var named = !!(typeof GSX_NAMED !== "undefined" && GSX_NAMED[code] && (X.platform === "ar15" || X.platform === "ak") && X.isRifle);
    var items = ["aw", "awf", "awx"].map(function (k) { return it[k]; }).filter(Boolean).sort(function (a, b) { return GSX_CK_LR[b.level] - GSX_CK_LR[a.level]; });
    var ai = items[0] || it.awo || it.co22 || null, mark = "pass";
    if (ai) mark = ai.level === "bad" ? "fail" : ai.level === "warn" ? "check" : /^aw(f|x)?$/.test(gsxLawKey(ai) || ai.k || "") && ai.level === "info" ? "check" : "pass";
    var tags = [], keys = [];
    found.forEach(function (k) {
      var F = GSX_CK_FEAT[k], at = {}, ks = F ? keysOf(F[0], at) : [];
      keys = keys.concat(ks);
      // a pistol grip moulded into the stock sits at the stock's front and bottom
      tags.push({ keys: ks, text: F ? F[1] : (GSX_FEATURE_LABEL[k] || k), mark: mark === "pass" ? null : mark, at: /^(pistolGrip|s_pistolGrip|sg_pg)$/.test(k) && at.slot === "stock" ? "front-low" : null });
    });
    var r2 = { id: "aw", t: "Assault-weapon rules", keys: keys, tags: tags, mark: mark, src: ai ? ai.src : A ? A.src : L.src };
    if (!A && !sg) { r2.v = ""; r2.u = ""; r2.lim = "No ban in " + N; r2.d = N + " has no assault-weapon ban on file."; }
    else if (!list.length && !sg && !named && !items.length) { r2.v = "\u2014"; r2.u = ""; r2.lim = "Its test does not cover this firearm"; r2.d = N + "'s assault-weapon law has no test on file for this kind of firearm" + (A.kind === "pistols" ? " (it covers pistols only)." : "."); }
    else {
      r2.v = found.length ? String(found.length) : "None"; r2.u = found.length ? gsxCkPlural(found.length, "listed feature", "listed features") : "listed";
      r2.lim = named ? "AR and AK rifles banned by name" : A && A.kind === "regulates" ? "Extra step to buy some semi-autos" : need > 1 ? need + " together make an assault weapon" : "Any 1 makes an assault weapon";
      if (named && !found.length) { r2.v = "Named"; r2.u = "in the law"; }
      if (ai && !/^Has \d/.test(ai.t || "")) r2.d = ai.t + ". " + (ai.d || "");
      else if (ai) r2.d = ai.d || ai.t;
      else r2.d = found.length ? "Listed features on this build: " + found.map(function (k) { return (GSX_FEATURE_LABEL[k] || (GSX_CK_FEAT[k] || [0, k])[1]).toLowerCase(); }).join(", ") + ". Not enough to meet " + N + "'s test." : "None of " + N + "'s listed assault-weapon features are on this build.";
      if (A && A.status && gsxLawSoft(A.status)) r2.d = "The law is " + gsxLawSoftWord(A.status) + " in court for now. " + r2.d;
    }
    add(r2);
  }
  // suppressor, short barrels, triggers, the handgun roster, the Glock-pattern rule
  var nfa = L.nfa || {};
  var one = function (id, k, t, v, u, lim, keys, tagText, slot) {
    var i = it[k]; if (!i) return;
    var mark = gsxCkLvl(i.level);
    add({ id: id, t: t, v: v, u: u, lim: lim, mark: mark, keys: keys, tags: tagText && keys.length ? [{ keys: keys, text: tagText, mark: mark === "pass" ? null : mark }] : [], d: (i.level === "info" && !/^(Suppressor|Short)/.test(i.t) ? i.t + ". " : "") + (i.d || i.t), src: i.src, slot: slot });
  };
  var word = function (st) { return st === "banned" ? "Banned in " + N : st === "restricted" ? "Restricted in " + N : "Legal in " + N + " with federal compliance"; };
  if (X.supp) one("supp", "supp", "Suppressor", "", "", word(nfa.supp), muzK, null, "muzzle");
  if (X.sbr) one("sbr", "sbr", "Short-barreled rifle", gsxCkIn(X.bl), "in", word(nfa.sbr), barK, null, "barrel");
  if (X.sbs) one("sbs", "sbs", "Short-barreled shotgun", gsxCkIn(X.bl), "in", nfa.sbs === "banned" ? "Banned in " + N : "Check " + N + "'s rules", barK, null, "barrel");
  var trK = gsxCkKeys((asm && asm.parts) || [], ["trigger"]);
  if (X.f.frt) one("frt", "frt", "Forced reset trigger", "", "", gsxRfWord(gsxRfRow(code).frt) === "No state ban" ? "No state ban in " + N : gsxRfWord(gsxRfRow(code).frt) + " in " + N, trK, "Forced reset trigger", "trigger");
  if (X.f.binary) one("bin", "bin", "Binary trigger", "", "", gsxRfWord(gsxRfRow(code).bin) === "No state ban" ? "No state ban in " + N : gsxRfWord(gsxRfRow(code).bin) + " in " + N, trK, "Binary trigger", "trigger");
  if (it.roster || it.casa) {
    var ri = it.roster || it.casa, rm = ri === it.casa ? "pass" : gsxCkLvl(ri.level);
    var rd = (ri === it.casa ? ri.t + ". " : "") + (ri.d || ri.t);
    if (!(X.fa && gsxBrandEq(X.fa.brand, "Glock"))) rd = rd.replace(/\s*Of GLOCK's pistols[^.]*\./, "");
    add({ id: "roster", t: "Handgun roster", v: rm === "fail" ? "Not listed" : rm === "pass" ? "Exempt" : "", u: "", lim: "Must be on " + N + "'s roster", mark: rm, d: rd, src: ri.src });
  }
  if (it.conv) one("conv", "conv", "Glock-pattern pistols", "", "", "Rule on pistols a switch can convert", [], null, null);
  return rows;
}
function gsxCkSum(rows) {
  var c = { pass: 0, info: 0, nfa: 0, check: 0, fail: 0 };
  (rows || []).forEach(function (r) { c[r.mark] = (c[r.mark] || 0) + 1; });
  var worst = c.fail ? "fail" : c.check ? "check" : c.nfa ? "nfa" : "pass";
  var head = c.fail ? c.fail + (c.fail > 1 ? " fails" : " fail") + (c.check ? ", " + c.check + " to check" : "") : c.check ? c.check + " to check" : c.nfa ? "Passes, with NFA paperwork" : "All checks pass";
  var short = c.fail ? c.fail + (c.fail > 1 ? " fails" : " fail") : c.check ? c.check + " to check" : c.nfa ? "Paperwork" : "All pass";
  return { c: c, worst: worst, head: head, short: short };
}

// ---------- state: what the panel shows (gsxCkUi) and what the 3D frame loop reads (gsxCkM)
var gsxCkUi = { on: false, sel: null, resume: false }, gsxCkUiSubs = new Set(), gsxCkM = null, gsxCkWas = null;
function gsxCkSet(p) { gsxCkUi = Object.assign({}, gsxCkUi, p); gsxCkUiSubs.forEach(function (f) { try { f(gsxCkUi); } catch (e) {} }); try { lu(); } catch (e) {} }
function gsxCkUse() {
  var R = gsxR(), _u = R.useState(gsxCkUi), set = _u[1];
  R.useEffect(function () { var f = function (u) { set(u); }; gsxCkUiSubs.add(f); set(gsxCkUi); return function () { gsxCkUiSubs.delete(f); }; }, []);
  return _u[0];
}
function gsxCkOpen() {
  try { if (typeof gsxHwUi !== "undefined" && gsxHwUi.on) gsxHwClose(); } catch (e) {}
  try { if (typeof gsxPkUi !== "undefined" && gsxPkUi.open) gsxPkSet({ open: false }); } catch (e) {}
  var st = ue.getState();
  if (!gsxCkWas) gsxCkWas = { xray: !!st.gsxXray, explode: st.explode || 0, ins: Object.assign({}, tr.insets) };
  try { if (st.selected) st.select(null); if (st.openSlot) st.setOpenSlot(null); } catch (e) {}
  try { var z = Ze.getState(); if (z.drawer) z.setDrawer(null); if (z.phoneSheet) Ze.setState({ phoneSheet: null }); } catch (e) {}
  try { if (st.view && st.view.name === "shooter" && st.setView) st.setView("hero"); } catch (e) {}
  ue.setState({ gsxXray: false, explode: 0 });
  gsxCkSet({ on: true, sel: null, resume: false });
  return true;
}
function gsxCkClose(resume) {
  var was = gsxCkWas;
  gsxCkSet({ on: false, sel: null, resume: !!resume });
  gsxCkWas = null; gsxCkFramed = false; gsxCkRoom = null;
  if (!was) return;
  try { ue.setState({ gsxXray: was.xray, explode: was.explode }); } catch (e) {}
  try { tr.setInsets(was.ins); } catch (e) {}
  try { var v = ue.getState().view, ang = v && v.name && v.name !== "shooter" && typeof TKe !== "undefined" ? TKe[v.name] || TKe.hero : null, hid = ue.getState().hidden || {};
    var all = ((ue.getState().assembly || {}).parts || []).filter(function (p) { return !hid[p.key]; }).map(function (p) { return p.key; });
    if (!(ang && tr.gsxFrame && tr.gsxFrame(all, ang, 0))) tr.fit(); } catch (e) {}
}
// the whole gun framed in the room the panel leaves (the camera's own fit keeps its target inside the gun's box, which
// on a phone stops the gun short of the room above the panel; tr.gsxFrame does not)
function gsxCkFrame(ang) {
  try {
    var st = ue.getState(), hid = st.hidden || {}, keys = ((st.assembly && st.assembly.parts) || []).filter(function (p) { return !hid[p.key]; }).map(function (p) { return p.key; });
    if (!keys.length || !(tr.gsxFrame && tr.gsxFrame(keys, ang || void 0, 0))) tr.fit();
    gsxCkFramed = true;
  } catch (e) {}
}
// hooks.py: a resize, the explode reset, a camera view chip, another firearm or a new part keep the check's framing
function gsxCkReframe(ang) { if (!gsxCkUi.on || !gsxCkFramed) return false; gsxCkFrame(ang); return true; }
var gsxCkFramed = false, gsxCkRoom = null;
// gsxLook (hooks.py): with a row picked, its parts stay lit and the rest fade
function gsxCkDim(p) {
  var M = gsxCkM; if (!gsxCkUi.on || !M || !M.lit) return -1;
  return M.lit.has(p.key) ? 0 : 0.62;
}

// ---------- drawn over the 3D view each frame: tags at the parts a test is about, dimension lines for the lengths
function gsxCkBoxes(parts) {
  var hid = ue.getState().hidden || {}, B = new Map(), all = null;
  (parts || []).forEach(function (p) {
    if (hid[p.key]) return;
    try { var b = i0(p, 0, new Kr()); if (!b || b.isEmpty()) return; B.set(p.key, b); if (all) all.union(b); else all = b.clone(); } catch (e) {}
  });
  return { B: B, all: all };
}
function gsxCkUnion(B, keys) { var u = null; (keys || []).forEach(function (k) { var b = B.get(k); if (!b) return; if (u) u.union(b); else u = b.clone(); }); return u; }
// parts that hang below the gun get their tag underneath, whatever their size
var GSX_CK_DOWNRX = /^(magazine|mag|pistol-grip|grip|grips|trigger|foregrip|bipod|tube|mag-tube)(-|$)/;
// the model the frame loop draws: tags (deduplicated by part, worst mark first) and the two dimension lines
function gsxCkModelOf(rows, parts, sel, phone) {
  var G = gsxCkBoxes(parts); if (!G.all) return null;
  var br = rows.find(function (r) { return r.dim === "barrel" || r.id === "barrel" || r.id === "hlen"; }), bar = br && br.keys && br.keys.length ? gsxCkUnion(G.B, br.keys) : null;
  var show = sel ? rows.filter(function (r) { return r.id === sel; }) : rows;
  var tags = [], seen = {};
  show.forEach(function (r) {
    (r.tags || []).forEach(function (g) {
      if (!g.keys || !g.keys.length) return;
      var u = gsxCkUnion(G.B, g.keys); if (!u) return;
      var id = g.keys.slice().sort().join("|"), mark = g.mark || r.mark;
      if (seen[id] != null) { var T = tags[seen[id]]; if (T.text.indexOf(g.text) < 0) T.text += " \u00b7 " + g.text; if (gsxCkRank(mark) > gsxCkRank(T.mark)) T.mark = mark; return; }
      seen[id] = tags.length;
      tags.push({ id: id, row: r.id, text: g.text, mark: mark, box: u, at: g.at || null, front: G.all && bar ? ((bar.min.x + bar.max.x) / 2 > (u.min.x + u.max.x) / 2 ? 1 : -1) : 0,
        down: g.at === "front-low" || g.keys.some(function (k) { return GSX_CK_DOWNRX.test(k); }) ? true : null });
    });
  });
  tags.sort(function (a, b) { return gsxCkRank(b.mark) - gsxCkRank(a.mark); });
  tags = tags.slice(0, sel ? 6 : phone ? 4 : 7);
  var dims = [];
  show.forEach(function (r) {
    if (r.dim === "barrel") { var bb = gsxCkUnion(G.B, r.keys); if (bb) dims.push({ id: "barrel", up: true, x0: bb.min.x, x1: bb.max.x, y: bb.max.y, text: r.v + " in", cap: "barrel", mark: r.mark }); }
    if (r.dim === "oal") dims.push({ id: "oal", up: false, x0: G.all.min.x, x1: G.all.max.x, y: G.all.min.y, text: r.v + " in", cap: "overall", mark: r.mark });
  });
  var lit = null;
  if (sel) { var sr = rows.find(function (r) { return r.id === sel; }); if (sr && sr.keys && sr.keys.length) lit = new Set(sr.keys); }
  return { all: G.all, tags: tags, dims: dims, lit: lit, phone: phone };
}
function gsxCkDraw() { try { gsxCkDraw0(); } catch (e) {} }
function gsxCkDraw0() {
  var host = document.querySelector("[data-gsxck-fx]"); if (!host) return;
  var cv = host.querySelector("canvas"), M = gsxCkM;
  if (!cv) return;
  var dpr = Math.min(2, window.devicePixelRatio || 1), W = tr.width || cv.clientWidth, H = tr.height || cv.clientHeight;
  if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
  var g = cv.getContext("2d"); if (!g) return;
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
  var els = host.querySelectorAll("[data-ck-tag]");
  var hideAll = function () { els.forEach(function (e) { e.style.visibility = "hidden"; }); };
  if (!gsxCkUi.on || !M || !tr.project) { hideAll(); return; }
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  var pr = function (p) { var q = tr.project(p); return q && isFinite(q.x) && isFinite(q.y) ? q : null; };
  var A = M.all, ins = tr.insets || {}, RM = gsxCkRoom || ins, lo = (ins.left || 0) + 6, hi = W - (ins.right || 0) - 6, top = (RM.top || 0) + 4, bot = H - (RM.bottom || 0) - 4;
  // the gun's outline on screen
  var gx0 = 1e9, gy0 = 1e9, gx1 = -1e9, gy1 = -1e9;
  [A.min.x, A.max.x].forEach(function (x) { [A.min.y, A.max.y].forEach(function (y) { [A.min.z, A.max.z].forEach(function (z) { var q = pr([x, y, z]); if (!q) return; gx0 = Math.min(gx0, q.x); gx1 = Math.max(gx1, q.x); gy0 = Math.min(gy0, q.y); gy1 = Math.max(gy1, q.y); }); }); });
  if (!(gx1 > gx0)) { hideAll(); return; }
  var col = { pass: "#3ddc97", info: "#9aa7b8", nfa: "#5fb0ff", check: "#f5b942", fail: "#ff6b6b" };
  var byId = {}; els.forEach(function (e) { byId[e.getAttribute("data-ck-tag")] = e; });
  var used = {};
  // dimension lines: barrel above the gun, overall length below it
  var upY = gy0 - 14, dnY = gy1 + 16, dimL = [], legs = [], boxes = [];
  M.dims.forEach(function (d) {
    var el = byId["dim:" + d.id]; if (!el) return;
    var zc = (A.min.z + A.max.z) / 2, p0 = pr([d.x0, d.y, zc]), p1 = pr([d.x1, d.y, zc]);
    if (!p0 || !p1 || Math.abs(p1.x - p0.x) < 90) return;
    var lh = el.offsetHeight || 26;
    var y = d.up ? Math.max(top + 30, Math.min(p0.y, p1.y, gy0) - 18) : Math.min(bot - 30, Math.max(p0.y, p1.y, gy1) + 18);
    if (d.up) upY = Math.min(upY, y - lh / 2 - 7); else dnY = Math.max(dnY, y + lh / 2 + 7);
    var c = col[d.mark] || col.info;
    g.strokeStyle = c; g.fillStyle = c; g.lineWidth = 1.25; g.globalAlpha = 0.95;
    g.setLineDash([3, 3]); g.beginPath(); g.moveTo(p0.x, p0.y + (d.up ? -4 : 4)); g.lineTo(p0.x, y + (d.up ? -5 : 5)); g.moveTo(p1.x, p1.y + (d.up ? -4 : 4)); g.lineTo(p1.x, y + (d.up ? -5 : 5)); g.stroke();
    g.setLineDash([]); g.beginPath(); g.moveTo(p0.x, y); g.lineTo(p1.x, y); g.stroke();
    var ar = function (x, s) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 7 * s, y - 3.5); g.lineTo(x + 7 * s, y + 3.5); g.closePath(); g.fill(); };
    var L0 = Math.min(p0.x, p1.x), L1 = Math.max(p0.x, p1.x); ar(L0, 1); ar(L1, -1);
    g.globalAlpha = 1;
    dimL.push({ el: el, up: !!d.up, y: y, L0: L0, L1: L1, w: el.offsetWidth || 80, h: el.offsetHeight || 24 });
  });
  // tags: above or below the gun by where the part sits, spread out so they never overlap
  var midY = (A.min.y + A.max.y) / 2, ups = [], dns = [];
  M.tags.forEach(function (t) {
    var el = byId["tag:" + t.id]; if (!el) return;
    var b = t.box, cx = (b.min.x + b.max.x) / 2, cz = (b.min.z + b.max.z) / 2, up = t.down ? false : (b.min.y + b.max.y) / 2 >= midY;
    if (t.at === "front-low" && t.front) cx = t.front > 0 ? b.max.x - (b.max.x - b.min.x) * 0.1 : b.min.x + (b.max.x - b.min.x) * 0.1;
    var a = pr([cx, up ? b.max.y : b.min.y, cz]); if (!a) return;
    var w = el.offsetWidth || 90, h = el.offsetHeight || 26;
    (up ? ups : dns).push({ t: t, el: el, a: a, w: w, h: h, x: a.x - w / 2 });
  });
  var spread = function (L) {
    L.sort(function (p, q) { return p.a.x - q.a.x; });
    for (var i = 0; i < L.length; i++) { L[i].x = Math.max(lo, L[i].x); if (i) L[i].x = Math.max(L[i].x, L[i - 1].x + L[i - 1].w + 8); }
    for (var j = L.length - 1; j >= 0; j--) { if (L[j].x + L[j].w > hi) L[j].x = hi - L[j].w; if (j < L.length - 1 && L[j].x + L[j].w + 8 > L[j + 1].x) L[j].x = L[j + 1].x - L[j].w - 8; }
  };
  spread(ups); spread(dns);
  var place = function (L, up) {
    L.forEach(function (p) {
      var y = up ? Math.max(top, upY - p.h) : Math.min(bot - p.h, dnY);
      var c = col[p.t.mark] || col.info, ty = up ? y + p.h : y;
      var ex = Math.max(p.x + 10, Math.min(p.x + p.w - 10, p.a.x));
      legs.push({ up: up, x0: p.a.x, y0: p.a.y, x1: ex, y1: ty });
      g.strokeStyle = c; g.globalAlpha = 0.9; g.lineWidth = 1.25; g.beginPath(); g.moveTo(p.a.x, p.a.y); g.lineTo(ex, ty); g.stroke();
      g.globalAlpha = 1; g.fillStyle = c; g.beginPath(); g.arc(p.a.x, p.a.y, 3.6, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "rgba(6,8,11,.9)"; g.lineWidth = 1.5; g.stroke();
      boxes.push({ x: p.x, y: y, w: p.w, h: p.h });
      p.el.style.transform = "translate(" + Math.round(p.x) + "px," + Math.round(y) + "px)"; p.el.style.visibility = "visible";
      used[p.el.getAttribute("data-ck-tag")] = 1;
    });
  };
  place(ups, true); place(dns, false);
  // a dimension's label slides along its line, off any leader that crosses it
  dimL.forEach(function (D) {
    var xs = [];
    legs.forEach(function (l) {
      if (l.up !== D.up || (D.y - l.y0) * (D.y - l.y1) > 0 || l.y1 === l.y0) return;
      xs.push(l.x0 + (l.x1 - l.x0) * (D.y - l.y0) / (l.y1 - l.y0));
    });
    var ly0 = D.y - D.h / 2 - 3, ly1 = D.y + D.h / 2 + 3;
    var free = function (x) {
      return !xs.some(function (c) { return c > x - 8 && c < x + D.w + 8; }) &&
        !boxes.some(function (b) { return b.x < x + D.w + 6 && x < b.x + b.w + 6 && b.y < ly1 && ly0 < b.y + b.h; });
    };
    var x0 = Math.max(lo, D.L0 + 12), x1 = Math.min(hi - D.w, D.L1 - D.w - 12), cx = (D.L0 + D.L1) / 2 - D.w / 2, x = Math.max(lo, Math.min(hi - D.w, cx));
    if (!free(x) && x1 > x0) for (var k = 4; k < D.L1 - D.L0; k += 4) {
      if (cx - k >= x0 && free(cx - k)) { x = cx - k; break; }
      if (cx + k <= x1 && free(cx + k)) { x = cx + k; break; }
    }
    D.el.style.transform = "translate(" + Math.round(x) + "px," + Math.round(D.y - D.h / 2) + "px)"; D.el.style.visibility = "visible";
    used[D.el.getAttribute("data-ck-tag")] = 1;
  });
  els.forEach(function (e) { if (!used[e.getAttribute("data-ck-tag")]) e.style.visibility = "hidden"; });
  if (gsxCkTrace) gsxCkTrace = { top: top, bot: bot, gy: [gy0, gy1], upY: upY, dnY: dnY, dims: dimL.map(function (D) { return [D.up, Math.round(D.y), D.h]; }), boxes: boxes.map(function (b) { return [Math.round(b.x), Math.round(b.y), b.w, b.h]; }) };
}
var gsxCkTrace = null;

// ---------- the panel
function gsxCkIcon(kind, size) {
  var d = { pass: "M5 12.5l4.2 4.2L19 7", fail: "M7 7l10 10M17 7L7 17", check: "M12 7v6.5M12 17h.01", nfa: "M7 8h10M7 12h10M7 16h6", info: "M12 11v6M12 7.5h.01", x: "M6 6l12 12M18 6L6 18", gauge: "M4 15a8 8 0 0 1 16 0M12 15l4-5" }[kind] || "";
  return gsxH("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: kind === "gauge" ? 2.2 : 2.6, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true" }, gsxH("path", { d: d }));
}
var GSX_CK_GRP = { parts: "Parts on this build", fed: "Federal law (every state)", state: null };
function GsxCkMeter(props) {
  var m = props.m; if (!m) return null;
  var max = m.dir === "min" ? Math.max(m.lim * 1.6, m.v * 1.08) : Math.max(m.lim * 2, m.v * 1.08);
  var pv = Math.max(2, Math.min(100, (m.v / max) * 100)), pl = Math.min(100, (m.lim / max) * 100);
  return gsxH("div", { className: "gsxck-meter " + props.mark, "aria-hidden": "true" },
    gsxH("i", { className: "fill", style: { width: pv + "%" } }),
    gsxH("i", { className: "lim", style: { left: pl + "%" } }));
}
function GsxCkRow(props) {
  var R = gsxR(), r = props.r, open = props.open, M = GSX_CK_MK[r.mark] || GSX_CK_MK.info, ref = R.useRef(null);
  // a picked test opens in full view inside the panel
  R.useEffect(function () {
    if (!open || !ref.current) return;
    var t = setTimeout(function () {
      try {
        var li = ref.current, body = li && li.closest(".gsxck-body"); if (!body) return;
        var a = li.getBoundingClientRect(), b = body.getBoundingClientRect(), y = body.scrollTop;
        if (a.bottom > b.bottom - 6) y += Math.min(a.top - b.top - 6, a.bottom - b.bottom + 6); else if (a.top < b.top + 6) y -= b.top + 6 - a.top;
        if (y !== body.scrollTop) body.scrollTop = y;
      } catch (e) {}
    }, 30);
    return function () { clearTimeout(t); };
  }, [open]);
  var canPick = r.slot && typeof gsxPkSlots === "function" && props.pickable && props.pickable[r.slot];
  return gsxH("li", { className: "gsxck-li" + (open ? " open" : ""), ref: ref },
    gsxH("button", { type: "button", className: "gsxck-row " + r.mark, "aria-expanded": open, "data-testid": "ck-row-" + r.id, "data-mark": r.mark, onClick: function () { props.onPick(open ? null : r.id); } },
      gsxH("span", { className: "gsxck-ic " + r.mark }, gsxCkIcon(r.mark, 14)),
      gsxH("span", { className: "gsxck-tt" },
        gsxH("span", { className: "gsxck-t" }, r.t),
        gsxH("span", { className: "gsxck-lim" }, r.lim),
        gsxH(GsxCkMeter, { m: r.meter, mark: r.mark })),
      gsxH("span", { className: "gsxck-val" },
        r.v ? gsxH("span", { className: "gsxck-v" }, r.v, r.u ? gsxH("small", null, " " + r.u) : null) : null,
        gsxH("span", { className: "gsxck-mk " + r.mark }, M[0]))),
    open ? gsxH("div", { className: "gsxck-more", "data-testid": "ck-more-" + r.id },
      gsxH("p", { className: "gsxck-d" }, r.d),
      canPick ? gsxH("button", { type: "button", className: "gsxck-fix", "data-testid": "ck-fix-" + r.id, onClick: function () { gsxCkClose(true); gsxPkSet({ open: true, slot: r.slot }); } }, r.mark === "pass" ? "See other choices" : "Change this part") : null,
      r.src && r.src.length ? gsxH("div", { className: "gsxck-src" }, gsxCkSrcList(r.src)) : null) : null);
}
function gsxCkSrcList(keys) {
  var m = {}, A = typeof GSX_LAW_SRC !== "undefined" ? GSX_LAW_SRC : {};
  (keys || []).forEach(function (k) { if (A[k]) m[k] = A[k]; else if (GSX_CK_SRC[k]) m[k] = GSX_CK_SRC[k]; });
  return gsxSrcList(m, keys);
}
function GsxCkPanel(props) {
  var R = gsxR(), ui = props.ui, phone = props.phone, data = props.data, code = props.code, boxRef = R.useRef(null);
  // the camera keeps the gun clear of the panel, with room above and below for the tags
  R.useEffect(function () {
    var place = function () {
      var host = document.querySelector("[data-gsxck-host]"), box = boxRef.current, was = gsxCkWas;
      if (!host || !box || !was) return;
      var H = host.getBoundingClientRect(), B = box.getBoundingClientRect(), w = was.ins || {};
      // the labels may use the room between the camera's frame and what really covers the stage (the phone's header
      // lines end about 37 px under its top inset); the camera frame keeps that room free
      var cb = Math.max(0, Math.round(H.bottom - B.top));
      if (phone) { gsxCkRoom = { top: (w.top || 0) + 40, bottom: cb + 6 }; tr.setInsets({ top: (w.top || 0) + 76, bottom: cb + 48, left: 0, right: 0 }); }
      else { gsxCkRoom = { top: (w.top || 0) + 6, bottom: (w.bottom || 0) + 8 }; tr.setInsets({ top: (w.top || 0) + 60, bottom: (w.bottom || 0) + 64, left: Math.max(0, Math.round(B.right - H.left + 20)), right: (w.right || 0) }); }
      gsxCkFrame();
    };
    var t = setTimeout(place, 30), onR = function () { clearTimeout(t); t = setTimeout(place, 150); };
    window.addEventListener("resize", onR);
    var key = function (e) { if (e.key === "Escape" && !(e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName))) gsxCkClose(); };
    window.addEventListener("keydown", key);
    document.documentElement.setAttribute("data-gsxck", phone ? "phone" : "desk");
    return function () { clearTimeout(t); window.removeEventListener("resize", onR); window.removeEventListener("keydown", key); document.documentElement.removeAttribute("data-gsxck"); };
  }, [phone]);
  var rows = data ? data.rows : [], sum = gsxCkSum(rows), L = code ? GSX_STATES[code] : null;
  var pickable = R.useMemo(function () {
    var o = {};
    try { var st = ue.getState(), hid = ch.getState ? ch.getState().products : null; gsxPkSlots(st.def, st.build, hid).forEach(function (x) { o[x.s.id] = 1; }); } catch (e) {}
    return o;
  }, [data]);
  var grp = function (g) { return rows.filter(function (r) { return r.grp === g; }); };
  var list = function (g, title) {
    var rs = grp(g); if (!rs.length && g !== "state") return null;
    return gsxH("section", { key: g, className: "gsxck-grp", "aria-label": title },
      gsxH("div", { className: "gsxck-gh" }, gsxH("span", null, title),
        g === "state" ? gsxH(GsxLawSelect, { code: code, label: "State to check this build in", testid: "ck-state" }) : null),
      g === "state" && !code ? gsxH("p", { className: "gsxck-pick" }, "Pick your state to test this build against its magazine limit, assault-weapon test, suppressor and short-barrel rules.") : null,
      g === "state" && code && !rs.length ? gsxH("p", { className: "gsxck-pick", "data-testid": "ck-state-none" }, "None of " + (L ? L.n : "this state") + "\u2019s rules on file apply to this build.") : null,
      rs.length ? gsxH("ul", { className: "gsxck-ul" }, rs.map(function (r) { return gsxH(GsxCkRow, { key: r.id, r: r, open: ui.sel === r.id, pickable: pickable, onPick: function (id) { gsxCkSet({ sel: id }); } }); })) : null);
  };
  var fa = data && data.X && data.X.fa;
  return gsxH("section", { className: "gsxck-card" + (phone ? " ph" : ""), ref: boxRef, "data-testid": "ck-card", "aria-label": "Build check", "data-worst": sum.worst },
    gsxH("div", { className: "gsxck-top" },
      gsxH("span", { className: "gsxck-eb" }, gsxCkIcon("gauge", 14), "Build check"),
      gsxH("button", { type: "button", className: "gsxck-x", onClick: function () { gsxCkClose(); }, "aria-label": "Close build check", "data-testid": "ck-close" }, gsxCkIcon("x", 16))),
    gsxH("div", { className: "gsxck-head " + sum.worst },
      gsxH("span", { className: "gsxck-hic " + sum.worst }, gsxCkIcon(sum.worst === "nfa" ? "nfa" : sum.worst, 18)),
      gsxH("div", null,
        gsxH("p", { className: "gsxck-h", "data-testid": "ck-head" }, sum.head),
        gsxH("p", { className: "gsxck-sub" }, (fa ? fa.brand + " " + fa.model : "This build") + " \u00b7 " + (L ? "federal law and " + L.n : "federal law")))),
    gsxH("div", { className: "gsxck-counts", "aria-hidden": "true" },
      ["fail", "check", "nfa", "pass"].map(function (k) { var n = sum.c[k] + (k === "pass" ? sum.c.info : 0); return n ? gsxH("span", { key: k, className: "gsxck-cn " + k }, gsxH("i", null), n + " " + (k === "fail" ? "fail" : k === "check" ? "to check" : k === "nfa" ? "paperwork" : "pass")) : null; })),
    gsxH("div", { className: "gsxck-body" },
      list("parts", GSX_CK_GRP.parts),
      list("fed", GSX_CK_GRP.fed),
      list("state", L ? L.n + " law" : "State law"),
      gsxH("p", { className: "gsxck-fine" }, "A guide, not legal advice. State rules checked " + gsxLawDate(GSX_LAW_VERIFIED) + " (trigger rules " + gsxLawDate(GSX_RF_DAY) + ", shotgun rules " + gsxLawDate(GSX_SG_DAY) + "); federal length rules from ATF, read " + GSX_CK_READ + ". Courts block and reinstate laws often, and the dealer who transfers the firearm makes the final call."),
      L ? gsxH("button", { type: "button", className: "gsxck-all", onClick: function () { try { gsxStore().getState().open("states"); } catch (e) {} } }, "Every " + L.n + " rule on file") : null));
}
// the button on the stage that opens it, with the verdict on it
function GsxCkBtn(props) {
  var sum = gsxCkSum(props.data ? props.data.rows : []);
  return gsxH("button", { type: "button", className: "gsxck-go " + sum.worst + (props.phone ? " ph" : ""), "data-testid": "ck-open", "data-worst": sum.worst, onClick: function () { gsxCkOpen(); },
    title: "Test this build: parts fit, federal length rules and your state's laws" },
    gsxH("span", { className: "gsxck-gi" }, gsxCkIcon("gauge", 14)), gsxH("span", { className: "gsxck-gt" }, "Build check"),
    gsxH("span", { className: "gsxck-gs " + sum.worst }, gsxCkIcon(sum.worst === "nfa" ? "nfa" : sum.worst, 12), sum.short));
}
function GsxCk(props) {
  var R = gsxR(), ui = gsxCkUse(), phone = props.layout === "phone";
  var def = ue(function (s) { return s.def; }), build = ue(function (s) { return s.build; }), asm = ue(function (s) { return s.assembly; });
  var hidden = ue(function (s) { return s.hidden; });
  var ship = xw(function (s) { return s.shipToState; }), pick = gsxLawUse();
  var code = pick || (ship && GSX_STATES[ship] ? ship : null);
  var hw = typeof gsxHwUse === "function" ? gsxHwUse() : { on: false }, pk = typeof gsxPkUseUi === "function" ? gsxPkUseUi() : { open: false };
  var ready = !!(def && build && asm && asm.parts && asm.parts.length);
  var data = R.useMemo(function () { try { return ready ? gsxCkRows(def, build, asm, code) : null; } catch (e) { gsxRErr("gsxCkRows", e); return null; } }, [def, build, asm, code, hidden, ready]);
  // the frame loop's model: rebuilt when the rows, the pick or the parts change
  var M = R.useMemo(function () { try { return ui.on && data && asm ? gsxCkModelOf(data.rows, asm.parts, ui.sel, phone) : null; } catch (e) { gsxRErr("gsxCkModelOf", e); return null; } }, [ui.on, ui.sel, data, asm, phone, hidden]);
  R.useEffect(function () { gsxCkM = M; try { lu(); } catch (e) {} }, [M]);
  R.useEffect(function () {
    if (typeof ZX === "undefined") return;
    ZX.add(gsxCkDraw); return function () { ZX.delete(gsxCkDraw); };
  }, []);
  // the walkthrough or the picker take the stage: the check steps aside, and comes back when the picker closes
  R.useEffect(function () {
    var subs = [];
    if (typeof gsxHwUiSubs !== "undefined") { var f = function (u) { if (u.on && gsxCkUi.on) gsxCkClose(); }; gsxHwUiSubs.add(f); subs.push(function () { gsxHwUiSubs.delete(f); }); }
    if (typeof gsxPkUiSubs !== "undefined") {
      var g = function (u) {
        if (u.open && gsxCkUi.on) gsxCkClose(true);
        else if (!u.open && gsxCkUi.resume && !gsxCkUi.on) setTimeout(function () {
          var z = {}; try { z = Ze.getState(); } catch (e) {}
          if (!gsxPkUi.open && gsxCkUi.resume && !z.phoneSheet && !z.drawer) gsxCkOpen(); else gsxCkSet({ resume: false });
        }, 60);
      };
      gsxPkUiSubs.add(g); subs.push(function () { gsxPkUiSubs.delete(g); });
    }
    try {
      subs.push(Ze.subscribe(function (z, p) {
        if ((z.phoneSheet && z.phoneSheet !== p.phoneSheet) || (z.drawer && z.drawer !== p.drawer)) { if (gsxCkUi.on) gsxCkClose(); if (gsxCkUi.resume) gsxCkSet({ resume: false }); }
      }));
    } catch (e) {}
    // a part picked on a phone opens its sheet over the panel: the panel steps aside
    var un = ue.subscribe(function (s, p) { if (gsxCkUi.on && phone && s.selected && s.selected !== p.selected) gsxCkClose(); });
    subs.push(un);
    return function () { subs.forEach(function (u) { try { u(); } catch (e) {} }); };
  }, [phone]);
  R.useEffect(function () { return function () { if (gsxCkUi.on) gsxCkClose(); gsxCkSet({ resume: false }); }; }, []);
  var home = false; try { home = /^#home/.test(window.location.hash || ""); } catch (e) {}
  if (!ready || home) return null;
  var tagEls = [];
  if (M) {
    M.dims.forEach(function (d) { tagEls.push(gsxH("div", { key: "dim:" + d.id, className: "gsxck-tag dim " + d.mark, "data-ck-tag": "dim:" + d.id }, gsxH("b", null, d.text), gsxH("small", null, d.cap))); });
    M.tags.forEach(function (t) { tagEls.push(gsxH("div", { key: "tag:" + t.id, className: "gsxck-tag " + t.mark, "data-ck-tag": "tag:" + t.id }, gsxH("i", null), t.text)); });
  }
  return gsxH("div", { className: "gsxck" + (phone ? " ph" : ""), "data-gsxck-host": "" },
    gsxH("div", { className: "gsxck-fx", "data-gsxck-fx": "", "aria-hidden": "true" }, gsxH("canvas", null), tagEls),
    ui.on ? gsxH(GsxCkPanel, { ui: ui, phone: phone, data: data, code: code }) : hw.on || pk.open ? null : gsxH(GsxCkBtn, { phone: phone, data: data }));
}
function gsxCkStage(layout, variant) {
  try { return gsxH(GsxCk, { layout: layout, variant: variant }); } catch (e) { gsxRErr("gsxCkStage", e); return null; }
}
try {
  if (typeof navigator !== "undefined" && navigator.webdriver) window.__gsxCk = { ui: function () { return gsxCkUi; }, M: function () { return gsxCkM; }, trace: function () { var t = gsxCkTrace; gsxCkTrace = {}; return t; }, open: gsxCkOpen, close: gsxCkClose, sel: function (id) { gsxCkSet({ sel: id }); }, rows: gsxCkRows, sum: gsxCkSum, pr: function (id) { try { return PR(id) || null; } catch (e) { return null; } } };
} catch (e) {}

var GSX_CK_CSS = [
  ".gsxck{position:absolute;inset:0;z-index:25;pointer-events:none;font-family:var(--font-inter,'Inter'),system-ui,sans-serif}",
  ".gsxck-fx{position:absolute;inset:0;pointer-events:none;overflow:hidden}.gsxck-fx canvas{position:absolute;inset:0;width:100%;height:100%}",
  // tags on the model
  ".gsxck-tag{position:absolute;left:0;top:0;visibility:hidden;display:inline-flex;align-items:center;gap:6px;padding:4px 9px 4px 7px;border-radius:7px;white-space:nowrap;",
  "background:color-mix(in oklab,var(--color-ink-900) 90%,transparent);border:1px solid #ffffff1f;color:var(--color-fog-50);font:600 11.5px/1.15 var(--font-saira,'Saira'),system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;box-shadow:0 4px 14px #0008}",
  ".gsxck-tag i{width:7px;height:7px;border-radius:99px;background:#9aa7b8;flex:none}",
  ".gsxck-tag.pass i{background:#3ddc97}.gsxck-tag.check i{background:#f5b942}.gsxck-tag.fail i{background:#ff6b6b}.gsxck-tag.nfa i{background:#5fb0ff}",
  ".gsxck-tag.fail{border-color:#ff6b6b8c}.gsxck-tag.check{border-color:#f5b9428c}.gsxck-tag.nfa{border-color:#5fb0ff8c}",
  ".gsxck-tag.dim{flex-direction:column;gap:1px;padding:3px 9px 4px;text-align:center;border-color:#ffffff26}",
  ".gsxck-tag.dim b{font:700 14px/1 var(--font-saira,'Saira'),sans-serif;letter-spacing:.03em}.gsxck-tag.dim small{font-size:9.5px;letter-spacing:.16em;color:var(--color-fog-400)}",
  ".gsxck-tag.dim.pass b{color:#7ff0bd}.gsxck-tag.dim.check b{color:#ffd27a}.gsxck-tag.dim.fail b{color:#ff9a9a}.gsxck-tag.dim.nfa b{color:#9fd0ff}",
  // the stage button
  ".gsxck-go{pointer-events:auto;position:absolute;left:16px;top:calc(var(--gs-top-clear,72px) + 108px);display:inline-flex;align-items:center;gap:9px;min-height:40px;padding:0 8px 0 7px;border-radius:999px;",
  "border:1px solid #ffffff26;background:color-mix(in oklab,var(--color-ink-850) 88%,transparent);color:var(--color-fog-50);cursor:pointer;box-shadow:0 6px 22px #0007;backdrop-filter:blur(8px)}",
  ".gsxck-go:hover{background:color-mix(in oklab,#ffffff 8%,var(--color-ink-850))}.gsxck-go:focus-visible,.gsxck-row:focus-visible,.gsxck-x:focus-visible,.gsxck-fix:focus-visible,.gsxck-all:focus-visible{outline:2px solid var(--color-accent);outline-offset:2px}",
  ".gsxck-gi{display:grid;place-items:center;width:27px;height:27px;border-radius:999px;background:#ffffff1a;color:#fff}",
  ".gsxck-gt{font:600 13px/1 var(--font-saira,'Saira'),system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase}",
  ".gsxck-gs{display:inline-flex;align-items:center;gap:4px;padding:5px 9px;border-radius:999px;font:600 11.5px/1 var(--font-saira,'Saira'),sans-serif;letter-spacing:.05em;text-transform:uppercase}",
  ".gsxck-gs.pass{background:#3ddc9724;color:#7ff0bd}.gsxck-gs.check{background:#f5b94226;color:#ffd27a}.gsxck-gs.fail{background:#ff6b6b29;color:#ff9a9a}.gsxck-gs.nfa{background:#5fb0ff26;color:#9fd0ff}",
  ".gsxck-go.fail{border-color:#ff6b6b66}.gsxck-go.check{border-color:#f5b94259}",
  ".gsxck-go.ph{top:auto;left:12px;bottom:calc(var(--gs-bottom-bar,0px) + 66px);min-height:44px}",
  "html[data-gsxck] .gsxhw-go{display:none}",
  // the panel
  ".gsxck-card{pointer-events:auto;position:absolute;left:16px;top:calc(var(--gs-top-clear,72px) + 58px);bottom:112px;width:min(392px,calc(100% - 32px));display:flex;flex-direction:column;",
  "border-radius:16px;background:color-mix(in oklab,var(--color-ink-850) 94%,transparent);border:1px solid #ffffff17;box-shadow:0 14px 40px #000a;backdrop-filter:blur(12px);color:var(--color-fog-100);overflow:hidden}",
  ".gsxck-card.ph{left:8px;right:8px;width:auto;top:auto;bottom:calc(var(--gs-bottom-bar,0px) + 8px);height:min(36vh,330px);border-radius:14px}",
  ".gsxck-top{display:flex;align-items:center;gap:10px;padding:12px 12px 0 16px}",
  ".gsxck-eb{display:inline-flex;align-items:center;gap:7px;font:600 11px/1 var(--font-saira,'Saira'),sans-serif;letter-spacing:.18em;text-transform:uppercase;color:var(--color-accent)}",
  ".gsxck-x{margin-left:auto;display:grid;place-items:center;width:34px;height:34px;border-radius:9px;border:0;background:transparent;color:var(--color-fog-300);cursor:pointer}.gsxck-x:hover{background:#ffffff12;color:#fff}",
  ".gsxck-head{display:flex;align-items:center;gap:11px;padding:6px 16px 0}",
  ".gsxck-hic{display:grid;place-items:center;flex:none;width:34px;height:34px;border-radius:10px}",
  ".gsxck-hic.pass{background:#3ddc9724;color:#3ddc97}.gsxck-hic.check{background:#f5b94224;color:#f5b942}.gsxck-hic.fail{background:#ff6b6b26;color:#ff6b6b}.gsxck-hic.nfa{background:#5fb0ff24;color:#5fb0ff}",
  ".gsxck-h{margin:0;font:700 20px/1.1 var(--font-saira,'Saira'),system-ui,sans-serif;letter-spacing:.01em;color:#fff}",
  ".gsxck-sub{margin:3px 0 0;font-size:12px;line-height:1.3;color:var(--color-fog-400)}",
  ".gsxck-counts{display:flex;flex-wrap:wrap;gap:6px;padding:10px 16px 10px;border-bottom:1px solid #ffffff12}",
  ".gsxck-cn{display:inline-flex;align-items:center;gap:6px;padding:4px 9px;border-radius:999px;background:#ffffff0d;font:600 11px/1 var(--font-saira,'Saira'),sans-serif;letter-spacing:.06em;text-transform:uppercase;color:var(--color-fog-300)}",
  ".gsxck-cn i{width:7px;height:7px;border-radius:99px}.gsxck-cn.pass i{background:#3ddc97}.gsxck-cn.check i{background:#f5b942}.gsxck-cn.fail i{background:#ff6b6b}.gsxck-cn.nfa i{background:#5fb0ff}",
  ".gsxck-body{flex:1;min-height:0;overflow:auto;padding:4px 10px 12px;overscroll-behavior:contain}",
  ".gsxck-grp{margin-top:8px}",
  ".gsxck-gh{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:30px;padding:2px 6px 4px;font:600 10.5px/1.2 var(--font-saira,'Saira'),sans-serif;letter-spacing:.16em;text-transform:uppercase;color:var(--color-fog-400)}",
  ".gsxck-gh .gsxl-select{max-width:58%;min-height:32px;font-size:13px;letter-spacing:0;text-transform:none}",
  ".gsxck-pick{margin:2px 6px 6px;font-size:12.5px;line-height:1.45;color:var(--color-fog-300)}",
  ".gsxck-ul{display:flex;flex-direction:column;gap:6px;margin:0;padding:0;list-style:none}",
  ".gsxck-li{border-radius:11px;background:#ffffff08;border:1px solid #ffffff0f}.gsxck-li.open{background:#ffffff0e;border-color:#ffffff24}",
  ".gsxck-row{display:flex;align-items:center;gap:10px;width:100%;min-height:52px;padding:9px 10px;border:0;background:transparent;color:inherit;text-align:left;cursor:pointer;border-radius:11px}",
  ".gsxck-row:hover{background:#ffffff08}",
  ".gsxck-ic{display:grid;place-items:center;flex:none;width:24px;height:24px;border-radius:99px}",
  ".gsxck-ic.pass{background:#3ddc9726;color:#3ddc97}.gsxck-ic.check{background:#f5b94226;color:#f5b942}.gsxck-ic.fail{background:#ff6b6b29;color:#ff6b6b}.gsxck-ic.nfa{background:#5fb0ff26;color:#5fb0ff}.gsxck-ic.info{background:#ffffff14;color:#b4bfcd}",
  ".gsxck-tt{display:flex;flex-direction:column;gap:2px;flex:1;min-width:0}",
  ".gsxck-t{font-size:14px;font-weight:600;line-height:1.2;color:#fff}",
  ".gsxck-lim{font-size:12px;line-height:1.25;color:var(--color-fog-400)}",
  ".gsxck-meter{position:relative;height:4px;margin-top:5px;border-radius:9px;background:#ffffff14;overflow:visible}",
  ".gsxck-meter .fill{position:absolute;left:0;top:0;bottom:0;border-radius:9px;background:#9aa7b8}",
  ".gsxck-meter.pass .fill{background:#3ddc97}.gsxck-meter.check .fill{background:#f5b942}.gsxck-meter.fail .fill{background:#ff6b6b}.gsxck-meter.nfa .fill{background:#5fb0ff}",
  ".gsxck-meter .lim{position:absolute;top:-4px;width:2px;height:12px;margin-left:-1px;border-radius:2px;background:#fff}",
  ".gsxck-val{display:flex;flex-direction:column;align-items:flex-end;gap:5px;flex:none;max-width:42%}",
  ".gsxck-v{font:700 17px/1 var(--font-saira,'Saira'),system-ui,sans-serif;color:#fff;white-space:nowrap}.gsxck-v small{font:500 11px/1 var(--font-inter,'Inter'),sans-serif;color:var(--color-fog-400)}",
  ".gsxck-mk{padding:3px 7px;border-radius:6px;font:700 10.5px/1 var(--font-saira,'Saira'),sans-serif;letter-spacing:.1em;text-transform:uppercase}",
  ".gsxck-mk.pass{background:#3ddc9724;color:#7ff0bd}.gsxck-mk.check{background:#f5b94226;color:#ffd27a}.gsxck-mk.fail{background:#ff6b6b29;color:#ff9a9a}.gsxck-mk.nfa{background:#5fb0ff26;color:#9fd0ff}.gsxck-mk.info{background:#ffffff14;color:#cfd7e2}",
  ".gsxck-more{padding:0 12px 11px 44px}",
  ".gsxck-d{margin:0;font-size:13px;line-height:1.5;color:var(--color-fog-100)}",
  ".gsxck-src{margin-top:6px}.gsxck-src .gsx-src{font-size:11px;line-height:1.4}",
  ".gsxck-fix{margin-top:8px;min-height:36px;padding:0 13px;border-radius:9px;border:1px solid color-mix(in oklab,var(--color-accent) 55%,transparent);background:color-mix(in oklab,var(--color-accent) 16%,transparent);color:#dcecff;font:600 12px/1 var(--font-saira,'Saira'),sans-serif;letter-spacing:.08em;text-transform:uppercase;cursor:pointer}",
  ".gsxck-fix:hover{background:color-mix(in oklab,var(--color-accent) 28%,transparent)}",
  ".gsxck-fine{margin:12px 6px 0;font-size:11px;line-height:1.45;color:var(--color-fog-500)}",
  ".gsxck-all{margin:8px 6px 0;padding:0;border:0;background:none;color:var(--color-fog-300);font-size:12px;text-decoration:underline;text-underline-offset:2px;cursor:pointer}",
  ".gsxck-card.ph .gsxck-h{font-size:17px}.gsxck-card.ph .gsxck-head{padding-top:0}.gsxck-card.ph .gsxck-sub{display:none}.gsxck-card.ph .gsxck-hic{width:30px;height:30px}",
  ".gsxck-card.ph .gsxck-counts{padding:7px 14px 8px}.gsxck-card.ph .gsxck-row{min-height:54px}",
  "html[data-gsxck=phone] .gsxck-tag.dim{flex-direction:row;align-items:baseline;gap:5px;padding:4px 8px}",
  "html[data-gsxck=phone] [data-gsxck-hide]{visibility:hidden}"
].join("\n");
function gsxCkCss() {
  try {
    if (typeof document === "undefined" || document.getElementById("gsx-ck-css")) return;
    var el = document.createElement("style"); el.id = "gsx-ck-css"; el.textContent = GSX_CK_CSS; document.head.appendChild(el);
  } catch (e) {}
}
gsxCkCss();
