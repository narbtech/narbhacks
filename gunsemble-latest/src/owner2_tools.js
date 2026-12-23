// ==========================================================================
// Owner tools, round 2 (added 2026-12-09). Builds on owner_tools.js with what the round-2 research found:
//   1. Catalog: 49 guns that were maker-and-model only get the maker's caliber, action, capacity and summary
//      (GSX_SPEC_RECS), and researched guns whose magazine tags did not match their stated capacity get the
//      missing tags (gsxFaFix). Guns sold in more than one chambering ask the owner to pick theirs.
//   2. Holster fit (handguns): what a holster has to be made for on this exact build, and what changed since the
//      owner's holster was last known to fit. Case fit (long guns): the build's size against a hard case's inside.
//      TSA's rules for flying with it.
//   3. Muzzle threads and suppressors: the build's thread (stated or typical), the maker's rating for a suppressor
//      on it, and a planner showing which saved builds one suppressor could serve.
//   4. Controls and handedness: which side each control is on, from makers' manuals and the build's parts.
// Data: owner2_data.js. Same rules as round 1: facts carry their source, estimates say so, nothing says a
// combination is legal or safe, the maker and the dealer make the final call, and nothing gives gunsmithing steps.
// ==========================================================================

// ---------- merge round-2 tables into round 1's
Object.keys(GSX_AMMO_RULES2).forEach(function (k) { GSX_AMMO_RULES[k] = GSX_AMMO_RULES2[k]; });
GSX_MIXES2.forEach(function (m) { GSX_MIXES.push(m); });
// (6mm Creedmoor was a name-only entry here in round 2; its data and name now come from research/round5/loads3.json.)
var GSX_OWN2_CHECKED = "9 December 2026";

// Sources inside round-2 data are inline ({t, p, u}); register them by URL so gsxSrcList can show them.
var GSX_SRC2 = {};
function gsxHttps(u) { return typeof u === "string" && /^https:\/\//i.test(u) ? u : null; }
function gsxS2(s) { if (!s || !gsxHttps(s.u)) return null; var k = "u:" + s.u; if (!GSX_SRC2[k]) GSX_SRC2[k] = { t: (s.p && s.t && s.t.indexOf(s.p) < 0 ? s.p + ": " : "") + (s.t || s.p), u: s.u }; return k; }
function gsxSrc2List(keys) { return gsxSrcList(GSX_SRC2, keys.filter(Boolean)); }

var GSX_OWN2_CSS =
  ".gsx-o2-row{display:flex;gap:8px;align-items:flex-start;padding:7px 0}" +
  ".gsx-o2-row+.gsx-o2-row{border-top:1px solid rgba(37,46,58,.7)}" +
  ".gsx-o2-row>svg,.gsx-o2-row>span>svg{margin-top:2px}" +
  ".gsx-o2-pill{display:inline-block;font:600 10px/1.3 var(--font-display,Saira),sans-serif;letter-spacing:.07em;text-transform:uppercase;padding:2px 7px;border-radius:999px;border:1px solid currentColor;white-space:nowrap}" +
  ".gsx-o2-chk{display:flex;gap:8px;align-items:center;min-height:36px;cursor:pointer;font-size:13px;color:#e6ebf2}" +
  ".gsx-o2-chk input{width:18px;height:18px;accent-color:var(--gs-accent,#2e9bff)}" +
  ".gsx-o2-cans{display:flex;flex-direction:column;gap:6px}" +
  ".gsx-o2-can{display:flex;gap:8px;align-items:flex-start;text-align:left;width:100%;padding:8px 10px;border-radius:8px;border:1px solid #252e3a;background:#0e1217;color:#e6ebf2;cursor:pointer;font:13px/1.35 var(--font-sans,Inter),sans-serif}" +
  ".gsx-o2-can[aria-pressed=true]{border-color:var(--gs-accent,#2e9bff);background:rgba(46,155,255,.08)}" +
  ".gsx-o2-can:focus-visible{outline:2px solid var(--gs-accent,#2e9bff);outline-offset:1px}" +
  ".gsx-o2-can b{display:block;font-weight:600}" +
  ".gsx-o2-can small{display:block;color:#8a97a8;font-size:11.5px;margin-top:2px}" +
  ".gsx-o2-n{margin-left:auto;font:600 12px/1.2 var(--font-mono,'JetBrains Mono'),monospace;color:#b4bfcd;white-space:nowrap}" +
  ".gsx-o2-bld{border:1px solid #252e3a;border-radius:8px;padding:10px 12px;background:#0e1217}" +
  ".gsx-o2-bld h3{font:600 13.5px/1.3 var(--font-sans,Inter),sans-serif;color:#f4f7fb}" +
  ".gsx-o2-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:8px}" +
  ".gsx-o2-dim{display:grid;grid-template-columns:auto 1fr auto;gap:4px 10px;font-size:12.5px;align-items:baseline;margin-top:6px}" +
  ".gsx-o2-dim span:nth-child(3n+1){color:#8a97a8}" +
  ".gsx-o2-ul{margin:4px 0 0;padding-left:18px;font-size:12px;line-height:1.5;color:#b4bfcd}" +
  ".gsx-o2-ul li+li{margin-top:3px}" +
  ".gsx-o2-fs{border:0;padding:0;margin:6px 0 0;min-width:0}" +
  ".gsx-o2-fs legend{padding:0;margin-bottom:6px}" +
  // accessibility: current barrel chip (not a button), source lines at 4.5:1 or better on the darkest cards, finger-size targets on touch screens
  ".gsx-chip[aria-current=true]{border-color:var(--gs-accent,#2e9bff);background:rgba(46,155,255,.14);color:#f4f7fb}" +
  "body .gsx-src{color:#7c8898}" +
  // phones: the planner's long suppressor list becomes one menu so the results sit right under it
  ".gsx-o2-cansel{display:none}" +
  "@media (max-width:900px){.gsx-o2-cans{display:none}.gsx-o2-cansel{display:flex;flex-direction:column;gap:4px}}" +
  "@media (pointer:coarse){.gsx-sel,.gsx-btn,button.gsx-chip,.gsx-o2-chk,.gsx-own-in{min-height:44px}.gsx-o2-chk input{width:22px;height:22px}}";
function gsxOwn2Style() {
  gsxOwnStyle();
  if (typeof document === "undefined" || document.getElementById("gsx-own2-style")) return;
  var s = document.createElement("style"); s.id = "gsx-own2-style"; s.textContent = GSX_OWN2_CSS; document.head.appendChild(s);
}
function gsxLS(k, v) {
  try {
    if (arguments.length > 1) { if (v == null) window.localStorage.removeItem(k); else window.localStorage.setItem(k, JSON.stringify(v)); return true; }
    var t = window.localStorage.getItem(k); return t ? JSON.parse(t) : null;
  } catch (e) { return arguments.length > 1 ? false : null; }
}
function gsxIn(x) { return x == null || !isFinite(x) ? "—" : gsxN1(x).replace(/\.0$/, "") + " in"; }
function gsxPill(lvl, txt) { return gsxH("span", { className: "gsx-o2-pill gsx-lvl-" + lvl }, txt); }
function gsxRow(lvl, title, body, extra) {
  return gsxH("div", { className: "gsx-o2-row" },
    gsxH("span", { className: "gsx-lvl-" + lvl }, gsxIcon(lvl === "ok" ? "ok" : lvl === "bad" ? "bad" : lvl === "warn" ? "warn" : "info", 15)),
    gsxH("div", { style: { minWidth: 0 } }, gsxH("p", { className: "gsx-v" }, title), body ? gsxH("p", { className: "gsx-d" }, body) : null, extra || null));
}

// ---------- 1) catalog: spec records, magazine tags, chambers the owner confirms
var GSX_DETACH_TYPE = /^(handgun\.(striker|hammer|1911|large)|rifle\.(ar|ar10|ak|pcc|bullpup|classic|modern))$/;
function gsxMaxCap(cap) {
  if (cap == null) return null;
  var n = String(cap).replace(/\+\s*1\b/g, "").match(/\d+/g);
  return n ? Math.max.apply(null, n.map(Number)) : null;
}
var GSX_FA_FIXED = [];
// The app's state-law check reads magazine.over-10 and magazine.over-15 from each gun's tags; over 15 is also over 10.
// Only detachable-magazine types, only adds (a tag the catalog already has is never removed).
function gsxFaFix(list) {
  try {
    list.forEach(function (f) {
      if (f.status !== "researched" || !GSX_DETACH_TYPE.test(f.type || "")) return;
      var m = gsxMaxCap(f.capacity); if (m == null) return;
      var want = (m > 10 ? ["magazine.over-10"] : []).concat(m > 15 ? ["magazine.over-15"] : []), add = [];
      want.forEach(function (t) { if ((f.regulatory || []).indexOf(t) < 0) add.push(t); });
      if (add.length) { f.regulatory = (f.regulatory || []).concat(add); GSX_FA_FIXED.push([f.id, add]); }
    });
  } catch (e) {}
  return list;
}
function gsxSpecMeta(fa) { return fa && GSX_SPEC_META[fa.id] || null; }
// Cartridge picks the owner made, kept on this device so saved builds and the household check remember them.
var GSX_PICK_KEY = "gunsemble:cartridge-picks";
function gsxPicks() { return Object.assign({}, gsxLS(GSX_PICK_KEY) || {}, (gsxStore().getState().cartPick) || {}); }
function gsxSetPick(id, k) {
  var m = Object.assign({}, gsxPicks()); if (k) m[id] = k; else delete m[id];
  gsxLS(GSX_PICK_KEY, m); gsxStore().setState({ cartPick: m, ammoLoad: null });
}
// Calibers the maker lists for a confirm-chamber gun, as cartridge keys (first: the one the page's figures are for).
function gsxOffered(fa) {
  var cm = gsxSpecMeta(fa), out = [];
  [fa && fa.caliber].concat((cm && cm.o) || []).forEach(function (c) { var k = gsxCalKey(c); if (c && out.every(function (x) { return x.c !== c; })) out.push({ c: c, k: k }); });
  return out;
}
function GsxCartConfirm(props) {
  var fa = props.fa, cur = props.cur, cm = gsxSpecMeta(fa), off = gsxOffered(fa);
  return gsxH("div", { style: { marginTop: "8px" } },
    // "lists", not "sells": round 4 also carries chamberings the maker's page marks as no longer made (an owner may have one)
    gsxH("p", { className: "gsx-d" }, cm && cm.o && cm.o.length > 1 ? fa.brand + " lists the " + fa.model + " in " + cm.o.length + " chamberings. Pick the one marked on your barrel:" : "The model name alone doesn't tell Gunsemble which chamber your " + fa.model + " has. Pick the cartridge marked on your barrel:"),
    gsxH("div", { className: "gsx-chips", role: "group", "aria-label": "Cartridges the maker lists", style: { marginTop: "6px" } }, off.map(function (o) {
      return gsxH("button", { key: o.c, type: "button", className: "gsx-chip", "aria-pressed": !!o.k && o.k === cur, disabled: !o.k, title: o.k ? null : "Not in Gunsemble's cartridge list yet", onClick: function () { if (o.k) gsxSetPick(fa.id, o.k); } }, o.c);
    })),
    // a greyed chip says nothing on a phone (no hover), so say why in words
    off.some(function (o) { return !o.k; }) ? gsxH("p", { className: "gsx-d", style: { marginTop: "6px" } }, "A greyed-out cartridge is not in Gunsemble's ammo data yet, so there is no check for it here.") : null);
}

// ---------- shared: what is really on the build
function gsxStockInfo(def, build) { try { return gsxStock(def, build); } catch (e) { return null; } }
// An option the build really has: null when the slot is empty, or when it is a stand-in on an unchanged factory build.
function gsxReal(def, build, slotId, si) {
  var o = gsxOpt(def, build, slotId); if (!o) return null;
  si = si === undefined ? gsxStockInfo(def, build) : si;
  if (si && si.standIn && si.standIn[slotId] && build.picks[slotId] === si.stock.picks[slotId]) return { opt: o, standIn: true };
  return { opt: o, standIn: false };
}
function gsxUnchanged(def, build, si) {
  si = si === undefined ? gsxStockInfo(def, build) : si;
  if (!si || !build.firearmId) return false;
  return def.slots.every(function (s) { return (build.picks[s.id] || null) === (si.stock.picks[s.id] || null); });
}
function gsxIsHandgun(def, fa) { return /^(pistol|hammer|m1911|revolver)$/.test(def.id) && !(fa && fa.type === "handgun.large"); }
function gsxPartName(o) { return o ? ((o.brand && !/^(factory|gunsemble|mil-spec)$/i.test(o.brand) && (o.name || "").indexOf(o.brand) < 0 ? o.brand + " " : "") + o.name).replace(/[.\s]+$/, "") : ""; }

// ---------- 3) muzzle threads
// Thread pitch named in a part name, normalised ("1/2-28" -> "1/2x28", "14x1 LH" -> "M14x1 LH"); left-hand only when "LH" follows the pitch.
var GSX_PITCH_RX = /(?:(1\/2|5\/8|9\/16|11\/16|3\/4|7\/16|\.578)\s*[x\-]\s*(24|28|32|36)|\bM?(13\.5|14\.5|13|14|15|16|18|24)\s*x\s*(1\.5|1|\.75))(?!\d)(\s*-?\s*LH\b)?/i;
function gsxPitchNorm(p) {
  if (!p) return null;
  var m = GSX_PITCH_RX.exec(p); if (!m) return null;
  return (m[1] ? m[1] + "x" + m[2] : "M" + m[3] + "x" + m[4]) + (m[5] ? " LH" : "");
}
function gsxPitchEq(a, b) { var x = gsxPitchNorm(a), y = gsxPitchNorm(b); return !!x && !!y && x.toLowerCase().replace(/^m/, "") === y.toLowerCase().replace(/^m/, ""); }
function gsxTyp(id) { for (var i = 0; i < GSX_PITCH_TYP.length; i++) if (GSX_PITCH_TYP[i].id === id) return GSX_PITCH_TYP[i]; return null; }
// Typical pitch for this kind of barrel, from the thread guides (never a claim about this gun).
function gsxPitchTyp(def, fa, key, bar, si) {
  var brand = fa ? fa.brand : "", model = fa ? fa.model + " " + (fa.family || "") : "";
  var after = bar && bar.opt && !bar.standIn && bar.opt.brand && !/^factory$/i.test(bar.opt.brand) && (!fa || bar.opt.brand.toLowerCase().indexOf(brand.toLowerCase().split(" ")[0]) < 0);
  var t = function (id, p) { var x = gsxTyp(id); return x ? { p: p || x.p, typ: x } : null; };
  if (/^(556nato|223rem|223wylde)$/.test(key) && def.id === "ar15") return t("ar556");
  if (key === "300blk" && def.id === "ar15") return t("300blk");
  if (key === "545x39" && def.id === "ak") return t("ak74");
  if (key === "308win" || key === "762nato") return t("308");
  if (fa && /ruger/i.test(brand) && /mini-14/i.test(model)) return t("mini14");
  if (key === "22lr") return t("22lr");
  if (key === "9mm") {
    if (def.id === "pcc" || after) return t("9us");
    if (/sig/i.test(brand) && /p320/i.test(model)) return t("9gsh", "1/2x28");
    if (/^(glock|sig sauer|heckler|hk)/i.test(brand)) return t("9gsh");
    return t("9us");
  }
  if (key === "40sw") {
    if (/^(glock|heckler|hk)/i.test(brand) && !after) return t("40gh");
    if (/sig/i.test(brand) && !after) return /p320/i.test(model) ? null : t("40sig"); // the guide names no P320 .40 pitch
    return t("40us");
  }
  if (key === "45acp") {
    if (/^glock/i.test(brand) && !after) return t("45", "M16x1 LH");
    if (/^(heckler|hk)/i.test(brand) && !after) return null; // the two guides disagree for HK .45
    return t("45");
  }
  return null;
}
// Is the build's muzzle threaded, and with what pitch? {thr: true|false|null, p, how, src, typ, dev, can}
function gsxThread(def, build, key) {
  var fa = cr(build.firearmId), si = gsxStockInfo(def, build);
  var bar = gsxReal(def, build, "barrel", si) || gsxReal(def, build, "barrels", si), muz = gsxReal(def, build, "muzzle", si);
  var hand = gsxIsHandgun(def, fa), r = { thr: null, p: null, how: "", typ: null, dev: null, can: null, bar: bar };
  var tagged = fa && ((fa.regulatory || []).indexOf("barrel.threaded") >= 0 || /threaded/i.test(fa.model + " " + (fa.variant || "")));
  if (muz && !muz.standIn) {
    var can = gsxCanFor(muz.opt.id);
    if (can || (GSX_SUPP_STYLE[muz.opt.p && muz.opt.p.style])) r.can = { opt: muz.opt, c: can };
    else r.dev = muz.opt;
  }
  // p.gsxNoThread: a barrel whose own compensator locks on without threads (real_home_builds.js); the text says how
  var bp = bar && bar.opt.p || {}, bn = bar ? bar.opt.name + " " + (bp.style || "") : "", barThr = !bp.gsxNoThread && (bp.threaded === true || /thread/i.test(bn) && !/choke/i.test(bn));
  if (bp.gsxNoThread) r.note = bp.gsxNoThread;
  if (bar && !bar.standIn) r.thr = barThr ? true : bp.threaded === false || bp.gsxNoThread ? false : null;
  else if (bar && bar.standIn) r.thr = tagged ? true : null;
  else r.thr = tagged ? true : null;
  if (!hand && (r.dev || r.can)) r.thr = true; // a rifle's muzzle device or suppressor sits on threads
  if (r.thr == null && !hand && /^(ar15|ak|pcc|bullpup)$/.test(def.id) && !(bar && bar.standIn && def.id !== "ar15" && def.id !== "ak") && bp.threaded !== false) r.thr = true;
  if (r.thr !== true) return r;
  var named = (r.dev && gsxPitchNorm(r.dev.name)) || (bar && !bar.standIn && gsxPitchNorm(bar.opt.name));
  if (named) { r.p = named; r.how = "from the " + (r.dev && gsxPitchNorm(r.dev.name) ? "muzzle device" : "barrel") + "'s listing"; return r; }
  var ty = key ? gsxPitchTyp(def, fa, key, bar, si) : null;
  if (ty) { r.p = ty.p; r.typ = ty.typ; r.how = "typical"; }
  return r;
}

// ---------- suppressor ratings and mounts
// Suppressors in the catalog whose maker data has not been read yet, named in the planner; one that gains data drops out.
var GSX_CAN_NODATA = [["ba-mz-harvester", "Harvester 300"], ["lv-mz-can", "Harvester Big Bore"], ["rf-mz-mustang", "Mustang 22"], ["rf-mz-maskhd", "Mask HD"]];
function gsxCanNoData() { return GSX_CAN_NODATA.filter(function (x) { return !gsxCanFor(x[0]); }).map(function (x) { return x[1]; }); }
function gsxCanFor(optId) { for (var i = 0; i < GSX_CANS.length; i++) if (GSX_CANS[i].ids.indexOf(optId) >= 0) return GSX_CANS[i]; return null; }
// Status of a cartridge against a suppressor maker's rating.
function gsxRate(c, key, bbl) {
  if (!key) return { s: "unknown", lvl: "info", t: "Chamber not set", d: "Pick the cartridge in Ammo and performance first." };
  var R = c.rate, n = (gsxCart(key) || {}).n || key, min = R.min && R.min[key], x = R.x && R.x[key];
  var r;
  if ((R.no || []).indexOf(key) >= 0) r = { s: "no", lvl: "bad", t: "Maker says not rated for " + n };
  else if ((R.l || []).indexOf(key) >= 0) r = { s: "l", lvl: "ok", t: "Maker lists " + n };
  else if (x !== undefined) r = { s: "x", lvl: "warn", t: "Maker lists " + n + (x ? ", " + x : " with a condition") };
  else if ((R.r || []).indexOf(key) >= 0) r = { s: "r", lvl: "ok", t: n + " is inside the maker's stated range", d: "Confirm with the maker before using it on this cartridge." };
  else if ((R.chk || []).indexOf(key) >= 0) r = { s: "chk", lvl: "warn", t: n + " is at the edge of the maker's rating", d: "Ask the maker before using it on this cartridge." };
  else r = { s: "none", lvl: "bad", t: n + " is not in the maker's caliber rating", d: "Don't use it on this cartridge unless the maker says you can." };
  if (min && r.s !== "no" && r.s !== "none") {
    if (bbl != null && bbl < min - 0.01) { r.lvl = "bad"; r.s = "short"; r.t += ", but the maker's shortest barrel for it is " + gsxIn(min) + " and this one is " + gsxIn(bbl); }
    else r.d = (r.d ? r.d + " " : "") + "Maker: " + gsxIn(min) + " or longer barrel for this cartridge" + (bbl != null ? " (this one: " + gsxIn(bbl) + ")." : ".");
  }
  return r;
}
// How the suppressor could attach to this build's muzzle.
function gsxMount(c, th) {
  if (th.can && th.can.c === c) return { lvl: "ok", t: "On this build now" };
  if (th.thr !== true) return { lvl: "bad", t: "No threaded muzzle shown on this build", d: "None of this suppressor's mounts can attach to an unthreaded muzzle." };
  if (!c.mounts.length) return { lvl: "warn", t: "The maker's page lists no mounts or thread pitches", d: "Ask the maker which mount fits " + (th.p ? th.p + " threads." : "your barrel.") };
  var dev = th.dev, out = null;
  c.mounts.forEach(function (m) {
    if (out && out.lvl === "ok") return;
    if (m.qd && dev && GSX_CAN_QD[m.qd] && GSX_CAN_QD[m.qd].ids.indexOf(dev.id) >= 0) out = { lvl: "ok", t: m.n + ": this build's " + gsxPartName(dev) + " is a mount for it", d: GSX_CAN_QD[m.qd].how };
  });
  if (out) return out;
  if (th.p) c.mounts.forEach(function (m) {
    if (out && out.lvl === "ok") return;
    if ((m.k === "direct-thread" || m.k === "piston") && m.p.some(function (p) { return gsxPitchEq(p, th.p); })) {
      out = { lvl: th.how === "typical" ? "warn" : "ok", t: m.n + " in " + th.p, d: th.how === "typical" ? th.p + " is only the usual pitch for this kind of barrel. Check the pitch marked on yours." : (m.needs ? "Needs " + m.needs + "." : null) };
    }
  });
  if (out) return out;
  var qd = c.mounts.filter(function (m) { return m.k === "qd"; })[0];
  if (qd) return { lvl: "warn", t: "Needs " + (qd.needs || "the maker's quick-detach muzzle device"), d: qd.p.length ? "The maker lists it in " + qd.p.join(", ") + "." : "The maker's page names the device, not thread pitches." };
  var listed = [].concat.apply([], c.mounts.map(function (m) { return m.p; }));
  return { lvl: "warn", t: th.p ? "The maker lists none for " + th.p : "Thread pitch not known", d: listed.length ? "Pitches the maker lists: " + listed.filter(function (p, i, a) { return a.indexOf(p) === i; }).join(", ") + "." : "Ask the maker which mount fits your barrel." };
}
// Size sentence from the maker's figures; setups with several sizes carry their own wording (lenTxt, ozTxt, alt, szNote).
function gsxInX(x) { return x == null || !isFinite(x) ? "—" : String(Math.round(x * 100) / 100) + " in"; }
function gsxCanSize(c) {
  var s = [c.lenTxt || (c.len != null ? gsxInX(c.len) + " long" : null), c.dia != null ? gsxInX(c.dia) + " across" : null, c.ozTxt || (c.oz != null ? c.oz + " oz" : null)].filter(Boolean).join(", ");
  return (s ? "Size: " + s + (c.alt ? " (" + c.alt + ")" : "") + "." : c.szNote || "Size not stated on the maker's page.") + (c.adds != null ? " The maker says it adds " + gsxInX(c.adds) + " to the gun's length." : "");
}
// Added length and weight for the planner cards, or null when the maker states neither.
function gsxCanAdds(c) {
  var l = c.adds != null ? "adds " + gsxInX(c.adds) + " (maker's figure)" : c.lenTxt || (c.len != null ? gsxInX(c.len) + " long" : null), w = c.ozTxt || (c.oz != null ? c.oz + " oz" : null);
  var t = [l ? "Length: " + l : null, w ? "weight: " + w : null].filter(Boolean).join("; ");
  return t ? t.charAt(0).toUpperCase() + t.slice(1) + "." : null;
}

function GsxMuzzle(props) {
  var R = gsxR(); gsxOwn2Style();
  var def = props.def, build = props.build;
  var picks = gsxStore()(function (s) { return s.cartPick; });
  var info = R.useMemo(function () {
    try {
      var ch = gsxChamber(def, build), fa = cr(build.firearmId);
      return { ch: ch, th: gsxThread(def, build, ch && ch.key), bbl: gsxBarrelIn(def, build, fa) };
    } catch (e) { return null; }
  }, [def, build, picks]);
  if (!info || /^(shotgun|breakaction)$/.test(def.id) || !def.slots.some(function (s) { return s.id === "muzzle"; }) && info.th.thr !== true) return null;
  var th = info.th, key = info.ch && info.ch.key, src = [];
  var can = th.can, c = can && can.c, rate = c ? gsxRate(c, key, info.bbl) : null;
  var mount = c ? gsxMount(c, Object.assign({}, th, { can: null })) : null; // how the maker says it attaches to this muzzle
  if (c) src.push(gsxS2(c.src));
  if (th.typ) src.push(gsxS2(th.typ.src));
  return gsxH("section", { "aria-label": "Muzzle threads and suppressors" },
    gsxH(uh, null, "Muzzle threads and suppressors"),
    gsxH("div", { className: "gsx-card", style: { padding: "6px 12px 12px" } },
      th.thr === true ? gsxRow(th.how === "typical" || !th.p ? "info" : "ok", "Threaded muzzle" + (th.p ? ": " + th.p + (th.how === "typical" ? " (usual for this kind of barrel)" : "") : ""),
        th.how === "typical" ? th.typ.s + " Check the pitch marked on your barrel; makers can differ." : th.p ? "Pitch " + th.how + "." : "The pitch is not named on this build's parts. It is usually marked on the barrel or in the manual.")
        : gsxRow("info", th.thr === false ? "No threaded muzzle on this barrel" : "No threaded muzzle shown on this build", th.note || "A suppressor or muzzle device needs a threaded barrel. Gunsemble only shows what is on this build; it does not suggest changing a barrel."),
      c ? gsxH(R.Fragment, null,
        gsxRow(rate.lvl, (c.b + " " + c.n) + ": " + rate.t, [rate.d, c.rate.note].filter(Boolean).join(" ") || null),
        gsxRow(mount.lvl, "Mount: " + mount.t, mount.d),
        gsxH("p", { className: "gsx-own-note", style: { marginTop: "2px" } }, "Maker's rating: " + c.rated.join("; ") + ". " + gsxCanSize(c)))
        : can ? gsxRow("warn", gsxPartName(can.opt) + ": no maker rating on file yet", "Check the maker's caliber rating before using it on " + (key ? gsxCart(key).n : "this gun") + ".") : null,
      gsxH("p", { className: "gsx-own-note", style: { marginTop: "6px" } }, "Suppressors are regulated under the NFA and banned or restricted in some states (see the state laws summary). The suppressor maker and your dealer make the final call on fit and use."),
      gsxH("div", { className: "gsx-own-btns" }, gsxH("button", { type: "button", className: "gsx-btn", onClick: function () { gsxStore().getState().open("can"); } }, "Plan one suppressor for your guns")),
      gsxSrc2List(src)));
}

// ---------- 2) holster fit, case fit, flying
var GSX_HOLSTER_KEY = "gunsemble:holster-fit";
function gsxHolsterProfile(def, build) {
  var fa = cr(build.firearmId), si = gsxStockInfo(def, build), o = function (s) { var x = gsxReal(def, build, s, si); return x && !x.standIn ? x.opt : null; };
  var light = o("light"), optic = o("optic"), sights = gsxOpt(def, build, "sights"), muz = o("muzzle"), slide = gsxOpt(def, build, "slide"), bar = gsxOpt(def, build, "barrel");
  var sp = sights && sights.p || {}, tall = !!(sp.tall || sp.style === "supp");
  var thr = !!(bar && bar.p && bar.p.threaded && !bar.p.gsxNoThread) || (fa && /threaded/i.test(fa.model + " " + (fa.variant || "")));
  var sl = slide && slide.p && slide.p.lengthIn, bl = bar && bar.p && bar.p.lengthIn;
  var past = sl != null && bl != null && bl - sl > 0.05 ? bl - sl : null;
  var mkind = muz ? (gsxCanFor(muz.id) || GSX_SUPP_STYLE[muz.p && muz.p.style] ? "suppressor" : "comp") : null;
  return {
    model: fa ? gsxFaName(fa) : null, light: light ? gsxPartName(light) : null, optic: optic ? gsxPartName(optic) : null, tall: tall ? gsxPartName(sights) : null,
    thr: thr, past: past, muz: muz ? gsxPartName(muz) : null, mkind: mkind,
    slide: slide && si && build.picks.slide !== si.stock.picks.slide ? gsxPartName(slide) : null,
    frame: (function () { var f = gsxOpt(def, build, "frame"); return f && si && build.picks.frame !== si.stock.picks.frame ? gsxPartName(f) : null; })()
  };
}
var GSX_HOLSTER_FIELDS = [["model", "Gun"], ["light", "Weapon light"], ["optic", "Red dot"], ["tall", "Tall sights"], ["thr", "Threaded barrel"], ["muz", "On the muzzle"], ["slide", "Slide"], ["frame", "Frame"]];
function gsxFact(k) { return (GSX_CARRY.facts[k] || []); }
// Each case's inside against the build: which side is too small, or the least room left. Sizes only: it never says a
// case is approved for travel or that the gun is held securely in it.
function gsxCaseFit(cases, l, h, w) {
  if (l == null || !isFinite(l)) return [];
  var nm = ["length", "height", "thickness"], v = [l, h, w], too = { length: "long", height: "tall", thickness: "thick" };
  return cases.map(function (c) {
    var inside = "Inside " + c.in.map(function (x) { return gsxN1(x).replace(/\.0$/, ""); }).join(" × ") + " in.";
    var d = [0, 1, 2].filter(function (i) { return v[i] != null && isFinite(v[i]) && c.in[i] != null; }).map(function (i) { return { n: nm[i], s: c.in[i] - v[i] }; });
    var over = d.filter(function (x) { return x.s < 0; }), name = (c.b + " " + (c.n || "")).trim();
    if (over.length) return { lvl: "bad", t: name + ": too small", d: over.map(function (x) { return gsxIn(-x.s) + " too " + too[x.n]; }).join(", ") + ". " + inside };
    d.sort(function (a, b) { return a.s - b.s; });
    if (d[0].s < 1) return { lvl: "warn", t: name + ": only " + gsxIn(d[0].s) + " to spare in " + d[0].n, d: inside };
    return { lvl: "ok", t: name + ": room on all sides", d: "At least " + gsxIn(d[0].s) + " to spare. " + inside };
  });
}
// The answer first: the first listed case (sorted shortest first) with room on all sides gets a pill on its own row.
// When none has room, one line says so above the rows.
function gsxCaseRows(fits, word) {
  var R0 = gsxR(), best = -1;
  for (var i = 0; i < fits.length; i++) if (fits[i].lvl === "ok") { best = i; break; }
  var none = fits.length && fits.every(function (r) { return r.lvl === "bad"; });
  return [none ? gsxH("p", { key: "none", className: "gsx-d", style: { padding: "2px 0 4px" } }, "None of these cases is big enough for this build as shown.") : null]
    .concat(fits.map(function (r, i) { return gsxH(R0.Fragment, { key: i }, gsxRow(r.lvl, i === best ? gsxH(R0.Fragment, null, r.t, " ", gsxPill("ok", word + " with room")) : r.t, r.d)); }));
}
// The owner's own case, by the inside size they type (from the case maker's label or listing). Kept on this device only,
// so the check runs again whenever a part changes. Sizes only, like the listed cases.
var GSX_MYCASE_KEY = "gunsemble:my-case";
// A saved record is used only if its three sizes are positive numbers (storage can be edited by hand).
function gsxMyCaseGet(hk) {
  var r = (gsxLS(GSX_MYCASE_KEY) || {})[hk];
  var ok = r && Array.isArray(r.in) && r.in.length === 3 && r.in.every(function (x) { return typeof x === "number" && isFinite(x) && x > 0; });
  return ok ? { n: typeof r.n === "string" ? r.n.slice(0, 60) : "", in: r.in, at: typeof r.at === "string" ? r.at : "" } : null;
}
function GsxMyCase(props) {
  var R = gsxR();
  var hk = props.hk, l = props.l, h = props.h, w = props.w, mine = props.mine, setMine = props.setMine;
  var _e = R.useState(false), edit = _e[0], setEdit = _e[1];
  var box = R.useRef(null);
  R.useEffect(function () {
    var f = props.focusRef;
    if (f && f.current && box.current) { f.current = false; var b = box.current.querySelector("button"); if (b) b.focus(); }
  });
  var _f = R.useState({ n: "", a: "", b: "", c: "", u: "in" }), form = _f[0], setForm = _f[1];
  var _r = R.useState(""), err = _r[0], setErr = _r[1];
  R.useEffect(function () { setEdit(false); setErr(""); }, [hk]);
  var open = function () {
    setForm(mine ? { n: mine.n || "", a: String(mine.in[0]), b: String(mine.in[1]), c: String(mine.in[2]), u: "in" } : { n: "", a: "", b: "", c: "", u: "in" });
    setErr(""); setEdit(true);
  };
  var upd = function (k) { return function (e) { var o = Object.assign({}, form); o[k] = e.target.value; setForm(o); }; };
  var save = function () {
    var k = form.u === "cm" ? 1 / 2.54 : 1;
    var v = [form.a, form.b, form.c].map(function (x) { var n = parseFloat(String(x).replace(",", ".")); return isFinite(n) && n > 0 ? Math.round(n * k * 100) / 100 : null; });
    if (v.some(function (x) { return x == null || x > 100; })) { setErr("Enter the inside length, width and depth as numbers above 0" + (form.u === "cm" ? " (254 cm at most)." : " (100 in at most).")); return; }
    var rec = { n: String(form.n || "").trim().slice(0, 60), in: v, at: gsxToday() };
    var all = gsxLS(GSX_MYCASE_KEY) || {}; all[hk] = rec; gsxLS(GSX_MYCASE_KEY, all); setMine(rec); setEdit(false);
  };
  var forget = function () { var all = gsxLS(GSX_MYCASE_KEY) || {}; delete all[hk]; gsxLS(GSX_MYCASE_KEY, all); setMine(null); setEdit(false); };
  var fit = mine && !edit ? gsxCaseFit([{ b: "Your case", n: mine.n ? "(" + mine.n + ")" : "", in: mine.in }], l, h, w)[0] : null;
  var num = function (k, id, label) {
    return gsxH("div", null, gsxH("label", { className: "gsx-k gsx-own-lbl", htmlFor: id }, label),
      gsxH("input", { id: id, className: "gsx-own-in gsx-num", type: "number", inputMode: "decimal", min: 0, step: 0.01, value: form[k], onChange: upd(k), "aria-invalid": err ? "true" : undefined, "aria-describedby": err ? "gsx-mc-err" : undefined }));
  };
  return gsxH("div", { ref: box, style: { marginTop: "10px" } },
    gsxH("p", { className: "gsx-own-k2" }, "Your own case"),
    fit ? gsxRow(fit.lvl, fit.t, fit.d) : null,
    !mine && !edit ? gsxH("p", { className: "gsx-d" }, "Have a case already? Enter its inside size, and Gunsemble checks this build against it every time you change a part.") : null,
    edit ? gsxH("fieldset", { className: "gsx-o2-fs" },
      gsxH("legend", { className: "gsx-d" }, "Inside size as the case maker lists it, with the case lying flat"),
      gsxH("div", null, gsxH("label", { className: "gsx-k gsx-own-lbl", htmlFor: "gsx-mc-n" }, "Name (optional)"),
        gsxH("input", { id: "gsx-mc-n", className: "gsx-own-in", type: "text", autoComplete: "off", maxLength: 60, placeholder: "e.g. range case", value: form.n, onChange: upd("n") })),
      gsxH("div", { className: "gsx-own-grid" }, num("a", "gsx-mc-l", "Length"), num("b", "gsx-mc-w", "Width"), num("c", "gsx-mc-d", "Depth")),
      gsxH("div", { style: { marginTop: "6px", maxWidth: "200px" } }, gsxH("label", { className: "gsx-k gsx-own-lbl", htmlFor: "gsx-mc-u" }, "Units"),
        gsxH("select", { id: "gsx-mc-u", className: "gsx-sel", value: form.u, onChange: upd("u") }, gsxH("option", { value: "in" }, "Inches"), gsxH("option", { value: "cm" }, "Centimeters"))),
      gsxH("p", { className: "gsx-own-note", style: { marginTop: "6px" } }, "The gun lies on its side: its height goes across the width, and its thickness into the depth."),
      err ? gsxH("p", { id: "gsx-mc-err", className: "gsx-d gsx-lvl-bad", role: "alert", style: { marginTop: "6px" } }, err) : null) : null,
    gsxH("div", { className: "gsx-own-btns" },
      edit ? [gsxH("button", { key: "s", type: "button", className: "gsx-btn", onClick: save }, "Save my case"),
        gsxH("button", { key: "c", type: "button", className: "gsx-btn ghost", onClick: function () { setEdit(false); setErr(""); } }, "Cancel")]
        : [gsxH("button", { key: "e", type: "button", className: "gsx-btn" + (mine ? " ghost" : ""), onClick: open }, mine ? "Change my case" : "Add my case"),
          mine ? gsxH("button", { key: "f", type: "button", className: "gsx-btn ghost", onClick: forget }, "Forget my case") : null]),
    mine && !edit ? gsxH("p", { className: "gsx-own-note", style: { marginTop: "6px" } }, (mine.at ? "Saved " + gsxDateNice(mine.at) + ", on" : "Saved on") + " this device only.") : null);
}
function GsxCarry(props) {
  var R = gsxR(); gsxOwn2Style();
  var def = props.def, build = props.build, bal = props.bal;
  var fa = cr(build.firearmId), hand = gsxIsHandgun(def, fa);
  var hk = (fa && fa.id) || def.id;
  var _s = R.useState(function () { return (gsxLS(GSX_HOLSTER_KEY) || {})[hk] || null; }), saved = _s[0], setSaved = _s[1];
  var _t = R.useState(false), showTsa = _t[0], setShowTsa = _t[1];
  var _mc = R.useState(function () { return gsxMyCaseGet(hk); }), mine = _mc[0], setMine0 = _mc[1];
  var mcFocus = R.useRef(false), setMine = function (v) { mcFocus.current = true; setMine0(v); };
  R.useEffect(function () { setSaved((gsxLS(GSX_HOLSTER_KEY) || {})[hk] || null); setMine0(gsxMyCaseGet(hk)); }, [hk]);
  var prof = R.useMemo(function () { try { return hand ? gsxHolsterProfile(def, build) : null; } catch (e) { return null; } }, [def, build, hand]);
  var src = [];
  var tsa = GSX_CARRY.tsa;
  var tsaBlock = gsxH("div", { style: { marginTop: "10px" } },
    gsxH("button", { type: "button", className: "gsx-btn ghost", style: { width: "100%", justifyContent: "space-between" }, "aria-expanded": showTsa, onClick: function () { setShowTsa(!showTsa); } }, gsxH("span", null, "Flying with a gun: TSA's rules"), gsxH("span", { "aria-hidden": "true" }, showTsa ? "▴" : "▾")),
    showTsa ? gsxH("div", { style: { padding: "4px 4px 0" } },
      gsxH("ul", { className: "gsx-o2-ul" }, tsa.pts.map(function (p, i) { return gsxH("li", { key: i }, p); })),
      gsxH("p", { className: "gsx-own-note", style: { marginTop: "6px" } }, "From TSA's page, checked " + GSX_OWN2_CHECKED + ". Laws at your destination still apply. ", gsxH("a", { className: "gsx-link", href: tsa.src.u, target: "_blank", rel: "noopener noreferrer" }, "Read TSA's page"))) : null);
  src.push(gsxS2(tsa.src));
  if (hand) {
    if (!prof) return null;
    var rows = [], f;
    f = gsxFact("fitByModel")[0]; if (f) src.push(gsxS2(f.src));
    rows.push(gsxRow("info", "The exact model: " + (prof.model || "your pistol's exact model"), (prof.slide || prof.frame ? "This build's " + [prof.slide ? "slide (" + prof.slide + ")" : null, prof.frame ? "frame (" + prof.frame + ")" : null].filter(Boolean).join(" and ") + " differs from the factory gun. " : "") + (f ? f.s : "")));
    if (prof.light) { var lf = gsxFact("lightBearing"); lf.forEach(function (x) { src.push(gsxS2(x.src)); }); rows.push(gsxRow("warn", "Light-bearing holster for the " + prof.light, lf.map(function (x) { return x.s; }).join(" "))); }
    if (prof.optic) { f = gsxFact("opticCut")[0]; if (f) src.push(gsxS2(f.src)); rows.push(gsxRow("warn", "Optic-cut holster for the " + prof.optic, f ? f.s : null)); }
    if (prof.tall) { f = gsxFact("tallSights")[0]; if (f) src.push(gsxS2(f.src)); rows.push(gsxRow("info", "Tall sights: " + prof.tall, f ? f.s : null)); }
    if (prof.muz && prof.mkind === "suppressor") rows.push(gsxRow("warn", "Suppressor on the muzzle: " + prof.muz, "No holster maker's statement on file for carrying with a suppressor mounted. Ask the holster maker."));
    else if (prof.muz || prof.thr) {
      var mf = gsxFact("muzzle"); mf.forEach(function (x) { src.push(gsxS2(x.src)); });
      rows.push(gsxRow(prof.muz ? "warn" : "info", prof.muz ? "Compensator: " + prof.muz : "Threaded barrel" + (prof.past ? ", about " + gsxIn(prof.past) + " past the slide" : ""), mf.map(function (x) { return x.s; }).join(" ")));
    }
    var diff = saved ? GSX_HOLSTER_FIELDS.filter(function (x) { return (saved[x[0]] || null) !== (prof[x[0]] || null); }) : [];
    var save = function () { var all = gsxLS(GSX_HOLSTER_KEY) || {}, snap = Object.assign({ at: gsxToday() }, prof); all[hk] = snap; gsxLS(GSX_HOLSTER_KEY, all); setSaved(snap); };
    var forget = function () { var all = gsxLS(GSX_HOLSTER_KEY) || {}; delete all[hk]; gsxLS(GSX_HOLSTER_KEY, all); setSaved(null); };
    var val = function (v) { return v === true ? "yes" : v === false ? "no" : v ? String(v) : "none"; };
    var look = GSX_CARRY.look[0];
    var small = GSX_CARRY.small || [], pfit = bal ? gsxCaseFit(small, bal.oal, bal.hgt, bal.wid) : [];
    if (pfit.length) small.forEach(function (c) { src.push(gsxS2(c.src)); });
    return gsxH("section", { "aria-label": "Holster fit and travel" },
      gsxH(uh, null, "Holster fit and travel"),
      gsxH("div", { className: "gsx-card", style: { padding: "6px 12px 12px" } },
        gsxH("p", { className: "gsx-d", style: { padding: "4px 0" } }, "What a holster has to be made for with this exact setup:"),
        rows.map(function (r, i) { return gsxH(R.Fragment, { key: i }, r); }),
        saved ? (diff.length ? gsxH("div", { className: "gsx-item warn", style: { marginTop: "8px" } }, gsxH("span", { className: "gsx-lvl-warn" }, gsxIcon("warn", 15)), gsxH("div", null,
          gsxH("p", { className: "gsx-v", style: { fontWeight: 600 } }, "Changed since you saved your holster setup (" + gsxDateNice(saved.at) + ")"),
          gsxH("ul", { className: "gsx-o2-ul" }, diff.map(function (x) { return gsxH("li", { key: x[0] }, x[1] + ": " + val(saved[x[0]]) + " → " + val(prof[x[0]])); })),
          gsxH("p", { className: "gsx-d" }, "Check that your holster still fits before you carry it.")))
          : gsxH("p", { className: "gsx-d gsx-lvl-ok", style: { marginTop: "8px", display: "flex", gap: "6px" } }, gsxIcon("ok", 14), gsxH("span", null, "Same setup you saved for your holster (" + gsxDateNice(saved.at) + ")."))) : null,
        gsxH("div", { className: "gsx-own-btns" },
          gsxH("button", { type: "button", className: "gsx-btn", onClick: save }, saved ? (diff.length ? "Save the new setup" : "Saved") : "Save this as my holster setup"),
          saved ? gsxH("button", { type: "button", className: "gsx-btn ghost", onClick: forget }, "Forget saved setup") : null,
          look && gsxHttps(look.u) ? gsxH("a", { className: "gsx-btn ghost", href: look.u, target: "_blank", rel: "noopener noreferrer" }, "Open " + look.m + "'s fit charts") : null),
        gsxH("p", { className: "gsx-own-note", style: { marginTop: "6px" } }, "Saved on this device only. Gunsemble uses it to warn you if this gun's setup changes later."),
        pfit.length ? gsxH("div", { style: { marginTop: "10px" } },
          mine ? gsxH(GsxMyCase, { hk: hk, l: bal.oal, h: bal.hgt, w: bal.wid, mine: mine, setMine: setMine, focusRef: mcFocus }) : null,
          gsxH("p", { className: "gsx-own-k2" }, "Against the inside of small hard cases"),
          gsxCaseRows(pfit, "Smallest"),
          gsxH("p", { className: "gsx-own-note", style: { marginTop: "4px" } }, "This build is about " + gsxIn(bal.oal) + " long, " + gsxIn(bal.hgt) + " tall and " + gsxIn(bal.wid) + " thick on Gunsemble's 3D model, with everything on it. Measure your gun before buying a case."),
          mine ? null : gsxH(GsxMyCase, { hk: hk, l: bal.oal, h: bal.hgt, w: bal.wid, mine: mine, setMine: setMine, focusRef: mcFocus })) : null,
        tsaBlock,
        gsxSrc2List(src)));
  }
  // long guns: size against a hard case's inside
  var si = gsxStockInfo(def, build), same = gsxUnchanged(def, build, si), pr = null;
  try { pr = same && fa ? PR(fa.id) : null; } catch (e) { pr = null; }
  var L = pr && pr.overallLengthIn ? { v: pr.overallLengthIn, max: pr.overallLengthMaxIn, how: "maker" } : bal && bal.oal ? { v: bal.oal, how: "model" } : null;
  var H = bal && bal.hgt ? bal.hgt : null, W = bal && bal.wid ? bal.wid : null;
  if (pr && pr.source) src.unshift(gsxS2({ t: pr.source.title || pr.source.publisher, p: pr.source.publisher, u: pr.source.url }));
  var cases = GSX_CARRY.cases || [];
  var line = function (lbl, v) { return [gsxH("span", { key: lbl + "a" }, lbl), gsxH("span", { key: lbl + "b", className: "gsx-num" }, v != null ? (L && lbl === "Length" && L.max ? gsxIn(v) + " to " + gsxIn(L.max) : gsxIn(v)) : "—"), gsxH("span", { key: lbl + "c" }, "")]; };
  cases.forEach(function (c) { src.push(gsxS2(c.src)); });
  var fits = gsxCaseFit(cases, L ? L.v : null, H, W);
  return gsxH("section", { "aria-label": "Case fit and travel" },
    gsxH(uh, null, "Case fit and travel"),
    gsxH("div", { className: "gsx-card", style: { padding: "10px 12px 12px" } },
      gsxH("p", { className: "gsx-k" }, "Size of this build"),
      gsxH("p", { className: "gsx-d" }, L && L.how === "maker" ? "Length from the maker's listing (this build matches the factory gun); height and thickness measured on Gunsemble's 3D model." : "Measured on Gunsemble's 3D model with everything on this build. The model is close to your gun, not exact."),
      gsxH("div", { className: "gsx-o2-dim" }, line("Length", L ? L.v : null), line("Height", H), line("Thickness", W)),
      L && mine ? gsxH(GsxMyCase, { hk: hk, l: L.v, h: H, w: W, mine: mine, setMine: setMine, focusRef: mcFocus }) : null,
      fits.length ? gsxH("div", { style: { marginTop: "8px" } },
        gsxH("p", { className: "gsx-own-k2" }, "Against the inside of common hard cases"),
        gsxCaseRows(fits, "Shortest")) : null,
      L && L.max ? gsxH("p", { className: "gsx-own-note", style: { marginTop: "4px" } }, "Adjustable stock: the case needs room for at least its shortest setting.") : null,
      gsxH("p", { className: "gsx-own-note", style: { marginTop: "6px" } }, "Height includes the optic and magazine as built. Measure your gun before buying a case; each case's inside size is from its maker's sell sheet or brochure."),
      L && !mine ? gsxH(GsxMyCase, { hk: hk, l: L.v, h: H, w: W, mine: mine, setMine: setMine, focusRef: mcFocus }) : null,
      tsaBlock,
      gsxSrc2List(src)));
}

// ---------- 4) controls and handedness
var GSX_HAND_KEY = "gunsemble:hand";
var GSX_CTRL_LBL = { safety: "Manual safety", magRelease: "Magazine release", slideStop: "Slide stop", boltRelease: "Bolt release", chargingHandle: "Charging handle", boltHandle: "Bolt handle", decocker: "Decocker", cylinderRelease: "Cylinder release", ejection: "Ejection" };
var GSX_SIDE_TXT = { both: ["ok", "Both sides"], reversible: ["ok", "Reversible by the maker's design"], "optional-both": ["info", "Optional; ambidextrous where fitted"], center: ["ok", "On the centre line"], tang: ["ok", "On the top tang, centre line"], crossbolt: ["info", "Push-through button"], left: ["warn", "Left side"], right: ["warn", "Right side"], none: ["info", "None (no manual safety described)"] };
function gsxCtrlFam(fa) { if (!fa) return null; for (var i = 0; i < GSX_CTRL.fam.length; i++) if (GSX_CTRL.fam[i].ids.indexOf(fa.id) >= 0) return GSX_CTRL.fam[i]; return null; }
// Parts on the build whose own listing says ambidextrous.
var GSX_CTRL_SLOTS = { safety: "safety", thumbSafety: "safety", controls: null, chargingHandle: "chargingHandle", chargingKnob: "chargingHandle", boltRelease: "boltRelease", slideStop: "slideStop", cylinderRelease: "cylinderRelease" };
function gsxCtrlParts(def, build) {
  var out = {};
  Object.keys(GSX_CTRL_SLOTS).forEach(function (sid) {
    var o = gsxOpt(def, build, sid); if (!o) return;
    var ambi = (o.p && o.p.ambi === true) || /ambi/i.test(o.name + " " + ((o.p && o.p.style) || ""));
    var ctl = GSX_CTRL_SLOTS[sid] || (o.p && o.p.style === "ambi" ? "safety" : null);
    if (sid === "controls" && /safety/i.test(o.name)) ctl = "safety";
    if (!ctl) return;
    out[ctl] = { opt: o, ambi: ambi, not: o.p && o.p.ambi === false };
  });
  return out;
}
function GsxControls(props) {
  var R = gsxR(); gsxOwn2Style();
  var def = props.def, build = props.build, fa = cr(build.firearmId);
  var _h = R.useState(function () { return gsxLS(GSX_HAND_KEY) === "left"; }), left = _h[0], setLeft = _h[1];
  var fam = gsxCtrlFam(fa), parts = R.useMemo(function () { return gsxCtrlParts(def, build); }, [def, build]);
  var plat = GSX_CTRL.plat[def.id] || null, src = [], list = [];
  var side = function (v) { var s = GSX_SIDE_TXT[v] || ["info", v]; return v === "left" || v === "right" ? [left ? "warn" : "info", s[1] + " only"] : s; };
  ["safety", "decocker", "magRelease", "slideStop", "boltRelease", "chargingHandle", "boltHandle", "cylinderRelease", "ejection"].forEach(function (k) {
    var p = parts[k], v = fam && fam[k], e = null;
    if (p && p.ambi) e = { lvl: "ok", t: "Both sides (" + gsxPartName(p.opt) + " on this build)" };
    else if (v) {
      var s = side(v); e = { lvl: s[0], t: s[1], d: k === "safety" && fam.note ? fam.note : null }; src.push(gsxS2(fam.src));
    } else if (plat && plat[k]) {
      var s2 = side(plat[k]); e = { lvl: s2[0], t: s2[1] + " on Ruger's AR-556", d: "From Ruger's AR-556 manual; other makers' rifles can differ, so check yours." }; src.push(gsxS2(plat.src));
    } else if (p && p.not) { var pn = gsxPartName(p.opt); e = { lvl: left ? "warn" : "info", t: "One side only (per this part's listing)", d: pn && pn.toLowerCase() !== (GSX_CTRL_LBL[k] || "").toLowerCase() ? "Part on this build: " + pn + "." : null }; }
    if (e) { e.k = k; list.push(e); }
  });
  if (fam && fam.magNote) { list.push({ k: "magNote", lvl: "info", t: "Magazine release: depends on the model", d: fam.magNote }); src.push(gsxS2(fam.src)); }
  if (fam && (fam.lh || fam.lhNote)) { list.push({ k: "lh", lvl: "ok", t: fam.lh ? "Left-handed version: " + fam.lh.name : fam.lhNote, d: fam.lh && fam.lhNote ? fam.lhNote : null, u: fam.lh && fam.lh.url }); src.push(gsxS2(fam.src)); }
  var oneSide = left ? list.filter(function (e) { return e.lvl === "warn"; }).length : 0;
  var setHand = function (v) { setLeft(v); gsxLS(GSX_HAND_KEY, v ? "left" : null); };
  return gsxH("section", { "aria-label": "Controls and handedness" },
    gsxH(uh, null, "Controls and handedness"),
    gsxH("div", { className: "gsx-card", style: { padding: "8px 12px 12px" } },
      gsxH("label", { className: "gsx-o2-chk" }, gsxH("input", { type: "checkbox", checked: left, onChange: function (e) { setHand(e.target.checked); } }), "I shoot left-handed"),
      oneSide ? gsxH("p", { className: "gsx-d gsx-lvl-warn", style: { margin: "2px 0 4px" } }, oneSide === 1 ? "One control here is on one side only. Try it in your hand before you buy." : oneSide + " controls here are on one side only. Try them in your hand before you buy.") : null,
      list.length ? list.map(function (e) {
        return gsxH("div", { key: e.k, className: "gsx-o2-row" },
          gsxH("span", { className: "gsx-lvl-" + e.lvl }, gsxIcon(e.lvl === "ok" ? "ok" : e.lvl === "warn" ? "warn" : "info", 15)),
          gsxH("div", { style: { minWidth: 0 } },
            gsxH("p", { className: "gsx-v" }, GSX_CTRL_LBL[e.k] ? gsxH("span", { style: { color: "#8a97a8" } }, GSX_CTRL_LBL[e.k] + ": ") : null, e.t),
            e.d ? gsxH("p", { className: "gsx-d" }, e.d) : null,
            gsxHttps(e.u) ? gsxH("a", { className: "gsx-link gsx-d", href: e.u, target: "_blank", rel: "noopener noreferrer" }, "Read more") : null));
      }) : gsxH("p", { className: "gsx-d", style: { marginTop: "4px" } }, "No maker's statement on file yet for which side this gun's controls are on. The owner's manual shows each one; try them in your hand before you buy."),
      list.length ? gsxH("p", { className: "gsx-own-note", style: { marginTop: "6px" } }, "Controls not shown here have no maker's statement on file. This describes the maker's design only, not how to change parts.") : null,
      gsxSrc2List(src)));
}

// ---------- one-suppressor planner (panel "can")
function gsxPlanRows(c, items) {
  return items.map(function (it) {
    var rt = gsxRate(c, it.key, it.bbl), mt = gsxMount(c, it.th);
    var ok = (rt.s === "l" || rt.s === "r" || rt.s === "x") && mt.lvl === "ok", maybe = (rt.s === "l" || rt.s === "r" || rt.s === "x" || rt.s === "chk") && mt.lvl !== "bad";
    return { it: it, rt: rt, mt: mt, ok: ok, maybe: maybe };
  });
}
function GsxCan() {
  var R = gsxR(); gsxOwn2Style();
  var st = gsxStore();
  var saved = typeof Sf !== "undefined" ? Sf(function (s) { return s.builds; }) : [];
  var def = ue(function (s) { return s.def; }), build = ue(function (s) { return s.build; });
  var picks = st(function (s) { return s.cartPick; });
  var _d = R.useState({}), defs = _d[0], setDefs = _d[1];
  var _c = R.useState(null), sel = _c[0], setSel = _c[1];
  var dlgRef = R.useRef(null); gsxUseDialog(dlgRef, function () { st.getState().close(); });
  R.useEffect(function () {
    var need = {}; (saved || []).forEach(function (b) { var p = String(b.code || "").replace(/^#/, "").split(";")[0]; if (p && !defs[p]) need[p] = 1; });
    var ids = Object.keys(need); if (!ids.length) return;
    var live = true;
    Promise.all(ids.map(function (p) { return hw(p).then(function (d) { return [p, d]; }, function () { return [p, null]; }); })).then(function (rs) { if (!live) return; setDefs(function (prev) { var n = Object.assign({}, prev); rs.forEach(function (r) { if (r[1]) n[r[0]] = r[1]; }); return n; }); });
    return function () { live = false; };
  }, [saved]);
  var curCode = (function () { try { return ue.getState().code(); } catch (e) { return null; } })();
  var items = R.useMemo(function () {
    var out = [];
    var add = function (name, d, b, isCur) {
      try {
        var ch = gsxChamber(d, b), fa = cr(b.firearmId);
        out.push({ name: name, cur: isCur, fa: fa, def: d, key: ch && ch.key, ch: ch, bbl: gsxBarrelIn(d, b, fa), th: gsxThread(d, b, ch && ch.key) });
      } catch (e) {}
    };
    if (def && build && !(saved || []).some(function (b) { return b.code === curCode; })) add("This build (not saved)", def, build, true);
    (saved || []).forEach(function (b) {
      var p = String(b.code || "").replace(/^#/, "").split(";")[0], d = defs[p];
      if (!d) return;
      var bb = null; try { bb = X1(b.code, d); } catch (e) { bb = null; }
      if (bb) add(b.name || "Saved build", d, bb, b.code === curCode);
    });
    return out;
  }, [defs, saved, def, build, picks, curCode]);
  var ranked = R.useMemo(function () {
    return GSX_CANS.map(function (c) { var rows = gsxPlanRows(c, items); return { c: c, rows: rows, n: rows.filter(function (r) { return r.ok; }).length, m: rows.filter(function (r) { return r.maybe; }).length }; })
      .sort(function (a, b) { return b.n - a.n || b.m - a.m; });
  }, [items]);
  var cur = sel ? ranked.filter(function (x) { return x.c.n === sel; })[0] : ranked[0];
  var loading = (saved || []).some(function (b) { var p = String(b.code || "").replace(/^#/, "").split(";")[0]; return p && !defs[p]; });
  var missing = gsxCanNoData();
  return gsxH("div", { ref: dlgRef, className: "gsx-modal", role: "dialog", "aria-modal": "true", "aria-label": "One suppressor for several guns" },
    gsxH("div", { className: "gsx-dlg", style: { maxWidth: "1120px" } },
      gsxH("div", { className: "gsx-hd" }, gsxH("h2", null, "One suppressor for several guns"), gsxH("button", { type: "button", className: "gsx-btn ghost", "aria-label": "Close", onClick: function () { st.getState().close(); } }, gsxIcon("x", 18))),
      gsxH("div", { className: "gsx-own-body" },
        gsxH("div", { className: "gsx-own-side" },
          gsxH("p", { className: "gsx-d" }, "Pick a suppressor to see which of your guns it could go on, going by the maker's caliber rating and listed mounts. The number shows how many of your guns match on both."),
          gsxH("label", { className: "gsx-o2-cansel" }, gsxH("span", { className: "gsx-k" }, "Suppressor"),
            gsxH("select", { className: "gsx-sel", value: cur ? cur.c.n : "", onChange: function (e) { setSel(e.target.value); } }, ranked.map(function (x) {
              return gsxH("option", { key: x.c.n, value: x.c.n }, x.c.b + " " + x.c.n + " (" + x.n + " of " + items.length + " match)");
            }))),
          gsxH("div", { className: "gsx-o2-cans", role: "group", "aria-label": "Suppressors" }, ranked.map(function (x) {
            var on = cur && cur.c === x.c;
            return gsxH("button", { key: x.c.n, type: "button", className: "gsx-o2-can", "aria-pressed": !!on, onClick: function () { setSel(x.c.n); } },
              gsxH("span", { style: { minWidth: 0 } }, gsxH("b", null, x.c.b + " " + x.c.n), gsxH("small", null, x.c.rated.join("; "))),
              gsxH("span", { className: "gsx-o2-n", "aria-label": x.n + " of " + items.length + " guns" }, x.n + "/" + items.length));
          })),
          missing.length ? gsxH("p", { className: "gsx-own-note" }, "Not in the planner yet (no maker data on file): " + missing.join(", ") + ".") : null),
        gsxH("div", { className: "gsx-own-main" },
          !items.length ? gsxH("div", { className: "gsx-card", style: { padding: "12px" } }, gsxH("p", { className: "gsx-v" }, loading ? "Loading your saved builds…" : "No saved builds yet."), gsxH("p", { className: "gsx-d" }, "Save each gun you own as a build (Save build, at the top of the screen or under More) to compare them here.")) : null,
          cur ? gsxH("div", { className: "gsx-card", style: { padding: "10px 12px" } },
            gsxH("p", { className: "gsx-k" }, "Suppressor"),
            gsxH("p", { className: "gsx-v", style: { fontSize: "15px", fontWeight: 600 } }, cur.c.b + " " + cur.c.n),
            gsxH("p", { className: "gsx-d" }, "Maker's rating: " + cur.c.rated.join("; ") + ". " + gsxCanSize(cur.c)),
            cur.c.rate.note ? gsxH("p", { className: "gsx-d gsx-lvl-warn", style: { marginTop: "4px" } }, cur.c.rate.note) : null,
            gsxH("p", { className: "gsx-own-k2" }, "Mounts the maker lists"),
            cur.c.mounts.length ? gsxH("ul", { className: "gsx-o2-ul" }, cur.c.mounts.map(function (m, i) { return gsxH("li", { key: i }, m.n + (m.p.length ? ": " + m.p.join(", ") : "") + (m.needs ? " (needs " + m.needs + ")" : "")); })) : gsxH("p", { className: "gsx-d" }, "None printed on the maker's page."),
            gsxSrc2List([gsxS2(cur.c.src)])) : null,
          cur && items.length ? gsxH("div", { className: "gsx-o2-grid" }, cur.rows.map(function (r, i) {
            var it = r.it, cn = it.key ? gsxCart(it.key).n : null;
            return gsxH("div", { key: i, className: "gsx-o2-bld" },
              gsxH("div", { style: { display: "flex", gap: "8px", alignItems: "flex-start" } }, gsxH("h3", { style: { flex: 1, minWidth: 0 } }, it.name), r.ok ? gsxPill("ok", "Both match") : r.maybe ? gsxPill("warn", "Check first") : gsxPill("bad", "No match")),
              gsxH("p", { className: "gsx-d" }, [it.fa ? gsxFaName(it.fa) : (it.def.name || it.def.id), cn, it.bbl != null ? gsxIn(it.bbl) + " barrel" : null].filter(Boolean).join(" · ")),
              gsxRow(r.rt.lvl, r.rt.t, r.rt.d),
              gsxRow(r.mt.lvl, "Mount: " + r.mt.t, r.mt.d),
              (r.ok || r.maybe) && gsxCanAdds(cur.c) ? gsxH("p", { className: "gsx-own-note" }, gsxCanAdds(cur.c)) : null);
          })) : null,
          gsxH("p", { className: "gsx-own-note" }, "Ratings and mounts are the maker's own words as read on " + GSX_OWN2_CHECKED + ". “Inside the maker's stated range” means the maker gives a range (for example .223 to .300 WM) rather than naming the cartridge. Typical thread pitches come from thread guides, not your barrel. Suppressors are NFA items and are banned or restricted in some states; the suppressor maker and your dealer make the final call."),
          gsxSrc2List(GSX_PITCH_TYP.slice(0, 2).map(function (t) { return gsxS2(t.src); }))))));
}
