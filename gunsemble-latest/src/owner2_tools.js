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
  var bp = bar && bar.opt.p || {}, bn = bar ? bar.opt.name + " " + (bp.style || "") : "", barThr = bp.threaded === true || /thread/i.test(bn) && !/choke/i.test(bn);
  if (bar && !bar.standIn) r.thr = barThr ? true : bp.threaded === false ? false : null;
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
        : gsxRow("info", th.thr === false ? "No threaded muzzle on this barrel" : "No threaded muzzle shown on this build", "A suppressor or muzzle device needs a threaded barrel. Gunsemble only shows what is on this build; it does not suggest changing a barrel."),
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
  var thr = !!(bar && bar.p && bar.p.threaded) || (fa && /threaded/i.test(fa.model + " " + (fa.variant || "")));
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

// ==========================================================================
// 5) A backup file of the owner's records (round 14, 13 December 2026)
// ==========================================================================
// What an owner types into Gunsemble (the owner file with its serial numbers, zero records with the ammunition and lot
// typed for them, the size of their own case, holster setups) is kept only in this browser. The app's own Export and
// import makes a profile file with saved builds and favourites, and leaves all of these out, on purpose. This file
// carries them, so the owner can keep a copy and load it back: after clearing the browser's data, on another device,
// or after removing a record. Gunsemble never sends it anywhere: the owner saves it like any download.
// Restoring only adds. Nothing on the device is removed. A record the device already has is kept unless the owner ticks
// the file's one, and settings (the zero card's, holster setups, left-handed, cartridge picks) only fill gaps. Records
// attach to saved builds by id, never by parts or by name; a record whose saved build is on no list here is written
// only once the build is put back on the list of the profile in use, through the app's own import.
var GSX_BAK_KEY = "gunsemble:backup-saved", GSX_BAK_MAX = 2 * 1024 * 1024, GSX_BAK_LIB = 40, GSX_BAK_N = 2000;
var GSX_BAK_ABOUT = "Gunsemble backup of owner records. It holds serial numbers and other private records as plain text: anyone who opens it can read them. Load it back in Gunsemble: Owner file, Back up or restore.";
// the keys a restore may write, besides the lists of saved builds
var GSX_BAK_KEYS = [GSX_ZDB_KEY, GSX_OWN_KEY, GSX_ZERO_KEY, GSX_MYCASE_KEY, GSX_HOLSTER_KEY, GSX_HAND_KEY, GSX_PICK_KEY];
var GSX_BAK_HOL = ["model", "light", "optic", "tall", "thr", "past", "muz", "mkind", "slide", "frame"];

function gsxBakRaw(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
function gsxBakGet(k) { try { var t = window.localStorage.getItem(k); var o = t == null ? null : JSON.parse(t); return o; } catch (e) { return null; } }
// JSON with every object's keys in order: two records that hold the same things compare equal
function gsxBakJson(v) {
  if (Array.isArray(v)) return "[" + v.map(gsxBakJson).join(",") + "]";
  if (gsxObj(v)) return "{" + Object.keys(v).sort().map(function (k) { return JSON.stringify(k) + ":" + gsxBakJson(v[k]); }).join(",") + "}";
  return JSON.stringify(v === undefined ? null : v);
}
// a key that a map in the file may use
function gsxBakK(k) { return typeof k === "string" && !!k && k.length <= 120 && k !== "__proto__" && k !== "constructor" && k !== "prototype"; }
// the keys of a map in the file that may be used, at most GSX_BAK_N of them (counts the rest in bad.n)
function gsxBakKeysOf(m, bad) {
  if (!gsxObj(m)) return [];
  var ks = Object.keys(m), out = ks.filter(gsxBakK).slice(0, GSX_BAK_N);
  if (bad) bad.n += ks.length - out.length;
  return out;
}

// ---------- what the file holds, each part cleaned the same way going out and coming in
function gsxBakBuild(b) {
  if (!gsxObj(b) || !gsxZdbId(b.id) || typeof b.name !== "string" || typeof b.code !== "string" || !b.code || b.code.length > 2000) return null;
  var name = gsxZdTyped(b.name, 60);
  if (!name) return null;
  var o = { id: b.id, name: name, code: b.code, firearmId: gsxBakK(b.firearmId) ? b.firearmId : null,
    createdAt: typeof b.createdAt === "string" ? b.createdAt.slice(0, 40) : "", updatedAt: typeof b.updatedAt === "string" ? b.updatedAt.slice(0, 40) : "" };
  if (b.status === "dream" || b.status === "owned") o.status = b.status;
  return o;
}
// owner file records: the five fields, as typed (200 characters each, the box's own limit); serials false leaves the
// serial number out
function gsxBakOwn(r, serials) {
  if (!gsxObj(r)) return null;
  var o = {};
  GSX_OWN_FIELDS.forEach(function (f) { if (f[0] === "serial" && serials === false) return; var v = gsxZdTyped(r[f[0]], 200); if (v) o[f[0]] = v; });
  return Object.keys(o).length ? o : null;
}
// a zero record, shown or held (one dated after today, kept as it is until that day)
function gsxBakZd(r) { return gsxZdClean(r) || gsxZdHeld({ zd: r }) || null; }
// a gun's zero card entry: { set: its settings or null, zd: the record its unsaved builds share, or null }
function gsxBakCard(r) {
  var c = gsxZeroClean(r);
  if (!c) return null;
  var zd = c.zd || gsxZdHeld(r) || null;
  delete c.zd;
  var set = gsxZeroSetEmpty(c) ? null : c;
  return set || zd ? { set: set, zd: zd } : null;
}
function gsxBakCase(r) {
  var ok = gsxObj(r) && Array.isArray(r.in) && r.in.length === 3 && r.in.every(function (x) { return typeof x === "number" && isFinite(x) && x > 0 && x <= 100; });
  return ok ? { n: gsxZdTyped(r.n, 60), in: r.in.slice(), at: gsxDayOk(r.at) ? r.at : "" } : null;
}
function gsxBakHol(r) {
  if (!gsxObj(r) || !gsxDayOk(r.at)) return null;
  var o = { at: r.at };
  GSX_BAK_HOL.forEach(function (k) {
    if (!gsxHas(r, k)) return;
    var v = r[k];
    if (typeof v === "string") { v = gsxZdTyped(v, 160); o[k] = v || null; }
    else if (typeof v === "boolean" || v === null) o[k] = v;
    else if (typeof v === "number" && isFinite(v) && Math.abs(v) < 100) o[k] = v;
  });
  return o;
}
function gsxBakPick(k) { return typeof k === "string" && k.length <= 40 && !!gsxCart(k) ? k : null; }
// a map cleaned with f (entries f leaves out are counted in bad.n)
function gsxBakMap(m, f, bad) {
  var o = {};
  gsxBakKeysOf(m, bad).forEach(function (k) { var v = f(m[k]); if (v) o[k] = v; else if (bad) bad.n++; });
  return o;
}

// ---------- the profile in use and the lists of saved builds on this device
function gsxBakWho() {
  try {
    if (typeof $r === "undefined" || !$r.getState) return null;
    var P = $r.getState(), p = (P.profiles || []).filter(function (x) { return x && x.id === P.activeId; })[0];
    return p ? { id: String(p.id), name: gsxZdTyped(String(p.name || ""), 40) } : null;
  } catch (e) { return null; }
}
// Every list of saved builds kept on this device, by profile ("" for no profile): { lists: { pid: [build] }, keys },
// with the list of the profile in use as the app holds it. null when one cannot be read.
function gsxBakLibs() {
  var lists = {}, keys = [];
  try {
    var ls = window.localStorage, all = [];
    for (var i = 0; i < ls.length; i++) all.push(ls.key(i));
    for (var j = 0; j < all.length; j++) {
      var k = all[j];
      if (typeof k !== "string" || (k !== "gunsemble:library" && k.indexOf("gunsemble:library:") !== 0)) continue;
      var arr = JSON.parse(ls.getItem(k));
      if (!Array.isArray(arr)) return null;
      keys.push(k);
      lists[k === "gunsemble:library" ? "" : k.slice(18)] = arr.filter(function (b) { return gsxObj(b) && typeof b.id === "string"; });
    }
  } catch (e) { return null; }
  var who = gsxBakWho(), pid = who ? who.id : "";
  lists[pid] = gsxSavedBuilds().filter(function (b) { return gsxObj(b) && typeof b.id === "string"; });
  var lk = pid ? "gunsemble:library:" + pid : "gunsemble:library";
  if (keys.indexOf(lk) < 0) keys.push(lk);
  return { lists: lists, keys: keys, pid: pid, lk: lk };
}

// ---------- saving: the file for the profile in use
// Returns { file, n: counts for the dialog's summary }. Only the profile in use's saved builds go in, those that hold
// a record, without their pictures; what unsaved builds share and the card's settings belong to this browser, so every
// backup made here holds them.
function gsxBakMake(serials) {
  var who = gsxBakWho(), builds = gsxSavedBuilds(), byId = {};
  builds.forEach(function (b) { var c = gsxBakBuild(b); if (c && !gsxHas(byId, c.id)) byId[c.id] = c; });
  var n = { zero: 0, own: 0, serial: 0, builds: 0, shared: 0, card: 0, case: 0, hol: 0, hand: false, picks: 0 }, used = {};
  var zdb = gsxZdbAll(), zero = {};
  Object.keys(zdb).forEach(function (id) {
    if (!gsxHas(byId, id) || !gsxObj(zdb[id])) return;
    var e = {};
    Object.keys(zdb[id]).forEach(function (g) { if (!gsxZdbGun(g)) return; var c = gsxBakZd(zdb[id][g]); if (c) { e[g] = c; n.zero++; } });
    if (Object.keys(e).length) { zero[id] = e; used[id] = 1; }
  });
  var own = gsxOwnRecords(), owner = {};
  Object.keys(own).forEach(function (k) {
    var id = gsxOwnBid(k);
    if (id !== null ? !gsxHas(byId, id) : k.indexOf("f:") !== 0 || !gsxZdbGun(k.slice(2))) return;
    // serial numbers kept here are counted whether or not they go in: the box that leaves them out is offered on it
    var all = gsxBakOwn(own[k], true), r = serials === false ? gsxBakOwn(own[k], false) : all;
    if (all && all.serial) n.serial++;
    if (!r) return;
    owner[k] = r; n.own++;
    if (id !== null) used[id] = 1;
  });
  var zall = gsxZeroAll(), card = {};
  Object.keys(zall).forEach(function (g) {
    if (!gsxZdbGun(g)) return;
    var c = gsxBakCard(zall[g]);
    if (!c) return;
    card[g] = Object.assign({}, c.set || {}, c.zd ? { zd: c.zd } : {});
    if (c.zd) n.shared++;
    if (c.set) n.card++;
  });
  var cs = gsxBakMap(gsxLS(GSX_MYCASE_KEY), gsxBakCase), hol = gsxBakMap(gsxLS(GSX_HOLSTER_KEY), gsxBakHol), picks = gsxBakMap(gsxLS(GSX_PICK_KEY), gsxBakPick);
  n.case = Object.keys(cs).length; n.hol = Object.keys(hol).length; n.picks = Object.keys(picks).length;
  var hand = gsxLS(GSX_HAND_KEY) === "left" ? "left" : null; n.hand = !!hand;
  var list = Object.keys(used).map(function (id) { return byId[id]; });
  n.builds = list.length;
  var file = { app: "gunsemble", kind: "owner-records", version: 1, about: GSX_BAK_ABOUT, saved: gsxToday(), profile: who, serials: serials !== false,
    builds: list, zero: zero, owner: owner, card: card, "case": cs, holster: hol, hand: hand, picks: picks };
  return { file: file, n: n };
}
// The name the file is saved under: gunsemble-records-<profile>-<day>.json
function gsxBakName(who) {
  var p = who && who.name ? who.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 30).replace(/-$/, "") : "";
  return "gunsemble-records-" + (p || (who ? "profile" : "guest")) + "-" + gsxToday() + ".json";
}
// What changed since the last backup file saved from this browser: a fingerprint of every record a file would hold
// (serial numbers included, whatever the box says), kept with the day, never in any file
function gsxBakSig() { var m = gsxBakMake(true).file; return gsxBakHash(gsxBakJson([m.builds.map(function (b) { return b.id; }), m.zero, m.owner, m.card, m["case"], m.holster, m.hand, m.picks])); }
function gsxBakHash(t) { var h = 2166136261; for (var i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h.toString(36) + ":" + t.length; }
function gsxBakLast() { var o = gsxLS(GSX_BAK_KEY); return gsxObj(o) && gsxDayOk(o.at) && typeof o.sig === "string" ? o : null; }
// D4: the last backup file saved from this browser, in a sentence
function gsxBakLastTxt() {
  var last = gsxBakLast();
  if (!last) return "No backup file has been saved from this browser yet.";
  var ch = false; try { ch = last.sig !== gsxBakSig(); } catch (e) {}
  return ch ? "Your records have changed since your last backup file (" + gsxDateNice(last.at) + ")." : "Last backup file saved from this browser: " + gsxDateNice(last.at) + ".";
}

// ---------- reading a file back
// { ok: false, e: "E1" (not a backup file) | "E2" (a profile file) | "E3" (too large) | "E4" (a newer version) } or
// { ok: true, f: the file, cleaned, bad: entries left out because they could not be read }
function gsxBakRead(text) {
  if (typeof text !== "string") return { ok: false, e: "E1" };
  if (text.length > GSX_BAK_MAX) return { ok: false, e: "E3" };
  var j;
  try { j = JSON.parse(text); } catch (e) { return { ok: false, e: "E1" }; }
  if (!gsxObj(j) || j.app !== "gunsemble") return { ok: false, e: "E1" };
  if (j.kind === "profile-export") return { ok: false, e: "E2" };
  if (j.kind !== "owner-records") return { ok: false, e: "E1" };
  if (typeof j.version === "number" && Math.round(j.version) === j.version && j.version > 1) return { ok: false, e: "E4" };
  if (j.version !== 1) return { ok: false, e: "E1" };
  var bad = { n: 0 }, f = { saved: gsxDayOk(j.saved) ? j.saved : null, serials: j.serials !== false, profile: null, builds: [], zero: {}, owner: {}, card: {}, "case": {}, holster: {}, hand: j.hand === "left" ? "left" : null, picks: {} };
  if (gsxObj(j.profile) && typeof j.profile.id === "string" && typeof j.profile.name === "string") f.profile = { id: j.profile.id.slice(0, 80), name: gsxZdTyped(j.profile.name, 40) };
  var seen = {};
  (Array.isArray(j.builds) ? j.builds.slice(0, GSX_BAK_N) : []).forEach(function (b) { var c = gsxBakBuild(b); if (c && !gsxHas(seen, c.id)) { seen[c.id] = 1; f.builds.push(c); } else bad.n++; });
  if (Array.isArray(j.builds) && j.builds.length > GSX_BAK_N) bad.n += j.builds.length - GSX_BAK_N;
  gsxBakKeysOf(j.zero, bad).forEach(function (id) {
    if (!gsxZdbId(id) || !gsxObj(j.zero[id])) { bad.n++; return; }
    var e = gsxBakMap(j.zero[id], gsxBakZd, bad);
    Object.keys(e).forEach(function (g) { if (!gsxZdbGun(g)) { delete e[g]; bad.n++; } });
    if (Object.keys(e).length) f.zero[id] = e;
  });
  gsxBakKeysOf(j.owner, bad).forEach(function (k) {
    var id = gsxOwnBid(k), ok = id !== null ? gsxZdbId(id) && k.indexOf("@") > 0 && gsxZdbGun(k.slice(k.indexOf("@") + 1)) : k.indexOf("f:") === 0 && gsxZdbGun(k.slice(2));
    var r = ok ? gsxBakOwn(j.owner[k], f.serials) : null;
    if (r) f.owner[k] = r; else bad.n++;
  });
  gsxBakKeysOf(j.card, bad).forEach(function (g) { var c = gsxZdbGun(g) ? gsxBakCard(j.card[g]) : null; if (c) f.card[g] = c; else bad.n++; });
  f["case"] = gsxBakMap(j["case"], gsxBakCase, bad);
  f.holster = gsxBakMap(j.holster, gsxBakHol, bad);
  f.picks = gsxBakMap(j.picks, gsxBakPick, bad);
  return { ok: true, f: f, bad: bad.n };
}

// ---------- what a restore would do, against the device as it is now
// Each item: { t: "zero" | "own" | "shared" | "fown" | "case", k: its key, id: the saved build or null, g: the gun or
// key, file: the file's record, dev: the device's (or null), st: "add" | "same" | "diff" | "skip", why: for a skip
// ("full": the build has no room; "gone": no saved build for it; "moved": a shared one already with a saved build),
// name: the saved build's name, bAdd: the record comes with its saved build }. snap: the device as read.
function gsxBakSnap(libs) {
  var keys = GSX_BAK_KEYS.concat(libs ? libs.keys : []);
  return keys.map(function (k) { var v = gsxBakRaw(k); return k + "=" + (v == null ? "-" : gsxBakHash(v)); }).join("|");
}
function gsxBakPlan(f) {
  var libs = gsxBakLibs();
  if (!libs) return null;
  var where = {}, names = {};
  Object.keys(libs.lists).forEach(function (pid) { libs.lists[pid].forEach(function (b) { if (!gsxHas(where, b.id)) { where[b.id] = pid; names[b.id] = typeof b.name === "string" ? b.name : ""; } }); });
  // saved builds in the file that are on no list here: added to the profile in use's list while it has room
  var room = Math.max(0, GSX_BAK_LIB - libs.lists[libs.pid].length), add = [], full = [], inFile = {};
  f.builds.forEach(function (b) {
    inFile[b.id] = b;
    if (gsxHas(where, b.id)) return;
    // only a build that brings a record back is added
    var has = gsxHas(f.zero, b.id) || Object.keys(f.owner).some(function (k) { return gsxOwnBid(k) === b.id; });
    if (!has) return;
    if (add.length < room) { add.push(b); names[b.id] = b.name; } else full.push(b);
  });
  var adding = {}; add.forEach(function (b) { adding[b.id] = 1; });
  var fullIds = {}; full.forEach(function (b) { fullIds[b.id] = 1; });
  var items = [];
  var cmp = function (it) {
    // the device keeps an entry here that Gunsemble cannot read: it is left as it is
    if (it.odd && it.st !== "skip") { it.st = "skip"; it.why = "odd"; }
    if (it.st) return it;
    it.st = !it.dev ? "add" : gsxBakJson(it.dev) === gsxBakJson(it.file) ? "same" : "diff";
    return it;
  };
  var placeOf = function (id) { return gsxHas(where, id) ? "here" : adding[id] ? "add" : fullIds[id] ? "full" : "gone"; };
  // zero records of saved builds
  var zdb = gsxZdbAll();
  Object.keys(f.zero).forEach(function (id) {
    Object.keys(f.zero[id]).forEach(function (g) {
      var p = placeOf(id), raw = gsxHas(zdb, id) && gsxObj(zdb[id]) && gsxHas(zdb[id], g) ? zdb[id][g] : undefined;
      var it = { t: "zero", k: id + "|" + g, id: id, g: g, file: f.zero[id][g], dev: raw === undefined ? null : gsxBakZd(raw), name: names[id] || (inFile[id] && inFile[id].name) || "", bAdd: p === "add" };
      // an entry the device keeps but cannot read is never written over
      if (raw !== undefined && !it.dev) it.odd = true;
      if (p === "full" || p === "gone") { it.st = "skip"; it.why = p; }
      items.push(cmp(it));
    });
  });
  // owner file records: a saved build's, and those its unsaved builds share
  var own = gsxOwnRecords();
  Object.keys(f.owner).forEach(function (k) {
    var id = gsxOwnBid(k), raw = gsxHas(own, k) ? own[k] : undefined, dev = raw === undefined ? null : gsxBakOwn(raw, true);
    // a serial number left out of the file never counts as a difference
    if (dev && !f.serials) { dev = Object.assign({}, dev); delete dev.serial; if (!Object.keys(dev).length) dev = null; }
    var it = { t: id !== null ? "own" : "fown", k: k, id: id, g: id !== null ? k.slice(k.indexOf("@") + 1) : k.slice(2), file: f.owner[k], dev: dev, name: id !== null ? names[id] || (inFile[id] && inFile[id].name) || "" : "" };
    if (raw !== undefined && !gsxBakOwn(raw, true) && !(gsxObj(raw) && !Object.keys(raw).length)) it.odd = true;
    if (id !== null) { var p = placeOf(id); it.bAdd = p === "add"; if (p === "full" || p === "gone") { it.st = "skip"; it.why = p; } }
    else if (!it.dev) {
      // shared by unsaved builds, and already with a saved build here (moved there): not put back
      var with1 = Object.keys(own).filter(function (o) { var b = gsxOwnBid(o); return b !== null && gsxHas(where, b) && o.slice(o.indexOf("@") + 1) === it.g && gsxBakJson(gsxBakOwn(own[o], f.serials)) === gsxBakJson(it.file); })[0];
      if (with1) { it.st = "skip"; it.why = "moved"; it.name = names[gsxOwnBid(with1)] || ""; }
    }
    items.push(cmp(it));
  });
  // zero records shared by a gun's unsaved builds, and the zero card's settings (which only fill gaps)
  var zall = gsxZeroAll(), setAdd = {}, setKept = 0;
  Object.keys(f.card).forEach(function (g) {
    var c = f.card[g], d = gsxHas(zall, g) ? gsxBakCard(zall[g]) : null;
    if (c.set) { if (!d || !d.set) setAdd[g] = c.set; else if (gsxBakJson(d.set) !== gsxBakJson(c.set)) setKept++; }
    if (!c.zd) return;
    var it = { t: "shared", k: g, id: null, g: g, file: c.zd, dev: d && d.zd ? d.zd : null };
    if (gsxHas(zall, g) && gsxObj(zall[g]) && zall[g].zd !== undefined && !it.dev) it.odd = true;
    if (!it.dev && !it.st) {
      var sig = gsxZdSig(c.zd), w1 = Object.keys(zdb).filter(function (id) { return gsxHas(where, id) && gsxObj(zdb[id]) && gsxHas(zdb[id], g) && gsxZdSig(gsxBakZd(zdb[id][g])) === sig; })[0];
      if (w1) { it.st = "skip"; it.why = "moved"; it.name = names[w1] || ""; }
    }
    items.push(cmp(it));
  });
  // the owner's own case, by gun
  var cs0 = gsxLS(GSX_MYCASE_KEY), cs = gsxObj(cs0) ? cs0 : {};
  Object.keys(f["case"]).forEach(function (hk) {
    var raw = gsxHas(cs, hk) ? cs[hk] : undefined, it = { t: "case", k: hk, id: null, g: hk, file: f["case"][hk], dev: raw === undefined ? null : gsxBakCase(raw) };
    if (raw !== undefined && !it.dev) it.odd = true;
    items.push(cmp(it));
  });
  // holster setups and cartridge picks fill gaps; left-handed is set only where nothing is
  var hol0 = gsxLS(GSX_HOLSTER_KEY), hol = gsxObj(hol0) ? hol0 : {}, holAdd = {}, holKept = 0;
  Object.keys(f.holster).forEach(function (hk) { if (!gsxHas(hol, hk)) holAdd[hk] = f.holster[hk]; else if (gsxBakJson(gsxBakHol(hol[hk])) !== gsxBakJson(f.holster[hk])) holKept++; });
  var pk0 = gsxLS(GSX_PICK_KEY), pk = gsxObj(pk0) ? pk0 : {}, pickAdd = {}, pickKept = 0;
  Object.keys(f.picks).forEach(function (id) { if (!gsxHas(pk, id)) pickAdd[id] = f.picks[id]; else if (pk[id] !== f.picks[id]) pickKept++; });
  var hand0 = gsxLS(GSX_HAND_KEY), handAdd = f.hand === "left" && hand0 == null;
  var addB = add.filter(function (b) { return items.some(function (it) { return it.id === b.id && it.st !== "skip"; }); });
  return { snap: gsxBakSnap(libs), pid: libs.pid, lk: libs.lk, items: items, add: addB, full: full,
    set: { card: setAdd, cardKept: setKept, hol: holAdd, holKept: holKept, picks: pickAdd, pickKept: pickKept, hand: handAdd, handKept: f.hand === "left" && !handAdd && hand0 !== "left" } };
}

// ---------- restoring
// tick: { "<item t>|<item k>": true } for the different records the owner ticked to use the file's one.
// Returns { ok: true, added, replaced, builds, set } or { ok: false, e: "R10" (the device changed since the file was
// read) | "R11" (the browser would not keep everything; all of it was put back as it was) }.
function gsxBakApply(plan, tick) {
  var libs = gsxBakLibs();
  if (!libs || libs.pid !== plan.pid || gsxBakSnap(libs) !== plan.snap) return { ok: false, e: "R10" };
  var keys = GSX_BAK_KEYS.concat(libs.keys), before = {};
  keys.forEach(function (k) { before[k] = gsxBakRaw(k); });
  var rev = function () { try { if (typeof $r !== "undefined") $r.setState(function (s) { return { rev: (s.rev || 0) + 1 }; }); } catch (e) {} };
  var undo = function () {
    keys.forEach(function (k) { try { if (before[k] == null) window.localStorage.removeItem(k); else window.localStorage.setItem(k, before[k]); } catch (e) {} });
    rev(); gsxZdBump();
  };
  var use = function (it) { return it.st === "add" || (it.st === "diff" && !!tick && tick[it.t + "|" + it.k] === true); };
  var out = { added: 0, replaced: [], builds: 0 };
  try {
    // 1. saved builds put back on the list of the profile in use, through the app's own import (ids are kept)
    if (plan.add.length) {
      var r = $r.getState().importData(JSON.stringify({ app: "gunsemble", kind: "profile-export", version: 1, exportedAt: new Date().toISOString(), profile: null, builds: plan.add }));
      var now = gsxBakLibs(), list = now ? now.lists[plan.pid] || [] : [];
      if (!r || !r.ok || !plan.add.every(function (b) { return list.some(function (x) { return x.id === b.id; }) && JSON.parse(gsxBakRaw(plan.lk) || "[]").some(function (x) { return x && x.id === b.id; }); })) { undo(); return { ok: false, e: "R11" }; }
      out.builds = plan.add.length;
    }
    // 2. records, written over the device's as read now (unchanged since the plan: checked above)
    var zdb = gsxZdbAll(), own = gsxOwnRecords(), zall = gsxZeroAll(), cs = gsxObj(gsxLS(GSX_MYCASE_KEY)) ? gsxLS(GSX_MYCASE_KEY) : {};
    var w = { zdb: false, own: false, zall: false, cs: false };
    plan.items.forEach(function (it) {
      if (!use(it)) return;
      if (it.st === "diff") out.replaced.push(it); else out.added++;
      if (it.t === "zero") { var e = gsxObj(zdb[it.id]) ? zdb[it.id] : {}; e[it.g] = it.file; zdb[it.id] = e; w.zdb = true; }
      else if (it.t === "own" || it.t === "fown") {
        // a serial number left out of the file leaves the device's in place
        var keep = gsxObj(own[it.k]) && typeof own[it.k].serial === "string" && !gsxHas(it.file, "serial") ? { serial: own[it.k].serial } : {};
        own[it.k] = Object.assign(keep, it.file); w.own = true;
      }
      else if (it.t === "shared") { var c = gsxObj(zall[it.g]) ? Object.assign({}, zall[it.g]) : {}; c.zd = it.file; zall[it.g] = c; w.zall = true; }
      else if (it.t === "case") { cs[it.k] = it.file; w.cs = true; }
    });
    var s = plan.set, n = 0;
    // written without their empty parts, as the card writes them
    Object.keys(s.card).forEach(function (g) {
      var c = gsxObj(zall[g]) ? Object.assign({}, zall[g]) : {}, set = s.card[g];
      Object.keys(set).forEach(function (k) { var v = set[k]; if (v != null && v !== "" && !(gsxObj(v) && !Object.keys(v).length)) c[k] = v; });
      zall[g] = c; w.zall = true; n++;
    });
    var put = function (k, v) { window.localStorage.setItem(k, JSON.stringify(v)); return gsxBakRaw(k) === JSON.stringify(v); };
    var ok = true;
    if (w.zdb) ok = put(GSX_ZDB_KEY, zdb) && ok;
    if (w.own) ok = put(GSX_OWN_KEY, own) && ok;
    if (w.zall) ok = put(GSX_ZERO_KEY, zall) && ok;
    if (w.cs) ok = put(GSX_MYCASE_KEY, cs) && ok;
    if (Object.keys(s.hol).length) { var h = gsxObj(gsxLS(GSX_HOLSTER_KEY)) ? gsxLS(GSX_HOLSTER_KEY) : {}; Object.keys(s.hol).forEach(function (k) { h[k] = s.hol[k]; n++; }); ok = put(GSX_HOLSTER_KEY, h) && ok; }
    if (Object.keys(s.picks).length) { var p = gsxObj(gsxLS(GSX_PICK_KEY)) ? gsxLS(GSX_PICK_KEY) : {}; Object.keys(s.picks).forEach(function (k) { p[k] = s.picks[k]; n++; }); ok = put(GSX_PICK_KEY, p) && ok; }
    if (s.hand) { ok = put(GSX_HAND_KEY, "left") && ok; n++; }
    if (!ok) { undo(); return { ok: false, e: "R11" }; }
    out.set = n;
  } catch (e) { undo(); return { ok: false, e: "R11" }; }
  // everything that shows these records reads them again
  gsxZdBump();
  try { window.dispatchEvent(new CustomEvent(GSX_OWN_EV)); } catch (e) {}
  try { if (Object.keys(plan.set.picks).length) gsxStore().setState({ cartPick: Object.assign({}, gsxLS(GSX_PICK_KEY) || {}, gsxStore().getState().cartPick || {}) }); } catch (e) {}
  out.ok = true;
  return out;
}

// where the dialog's words on clearing data come from (read 13 December 2026: wip-r14/notes/storage-research.md)
GSX_OWN_SRC.bakChrome = { t: "Google Chrome Help: Delete, allow, and manage cookies in Chrome (\u201cCookies and other site data\u201d)", u: "https://support.google.com/chrome/answer/95647" };
GSX_OWN_SRC.bakApple = { t: "Apple Support: Delete your Safari history, cache, and cookies on iPhone (\u201cClear History and Website Data\u201d)", u: "https://support.apple.com/en-us/105082" };
GSX_OWN_SRC.bakAppleMac = { t: "Safari User Guide: Clear your cache and cookies in Safari on Mac (\u201cManage Website Data\u201d)", u: "https://support.apple.com/guide/safari/manage-cookies-sfri11471/mac" };
GSX_OWN_SRC.bakWebkit = { t: "WebKit blog: Full Third-Party Cookie Blocking and More, March 2020 (a site's script-writable storage is deleted after seven days of Safari use without interaction on the site)", u: "https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/" };

// ---------- the dialog: "Back up your records"
// Opened from the Owner file ("Back up or restore") and from the app's own Export and import. Saving writes the file
// for the profile in use; restoring shows what the file holds and what would change, and changes nothing until the
// owner presses Restore.
var GSX_BAK_CSS =
  ".gsx-bak-body{padding:14px 16px 18px;display:flex;flex-direction:column;gap:14px;overflow:auto;max-height:calc(100vh - 140px)}" +
  ".gsx-bak-body h3{font-size:14px;font-weight:600;color:#e6edf5;margin:0 0 6px}" +
  ".gsx-bak-body h4{font-size:13px;font-weight:600;color:#e6edf5;margin:0}" +
  ".gsx-bak-p{font-size:14px;line-height:1.5;color:#d5dde8;margin:0}" +
  ".gsx-bak-file{position:relative;display:inline-flex;align-items:center;gap:8px;min-height:40px;padding:0 14px;border:1px solid #5d6b7c;border-radius:6px;cursor:pointer;color:#e6edf5;font-size:14px;font-weight:500}" +
  ".gsx-bak-file:hover{border-color:#2e9bff}" +
  ".gsx-bak-file:focus-within{outline:2px solid #2e9bff;outline-offset:2px}" +
  ".gsx-bak-file input{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}" +
  ".gsx-bak-rev{border:1px solid #2b3542;border-radius:8px;padding:12px;display:flex;flex-direction:column;gap:10px}" +
  ".gsx-bak-rev ul{margin:4px 0 0;padding-left:20px;list-style:disc}" +
  ".gsx-bak-rev li{font-size:13px;line-height:1.5;color:#d5dde8;margin:2px 0;overflow-wrap:anywhere}" +
  ".gsx-bak-diff{border-top:1px solid #2b3542;padding-top:8px;margin-top:6px}" +
  ".gsx-bak-chk{display:flex;gap:8px;align-items:center;font-size:14px;color:#e6edf5;min-height:32px}" +
  ".gsx-bak-chk input{width:18px;height:18px}" +
  "@media (pointer:coarse){.gsx-bak-file,.gsx-bak-body .gsx-btn{min-height:44px}.gsx-bak-chk{min-height:44px}}";
function gsxBakStyle() {
  try { if (document.getElementById("gsx-bak-css")) return; var el = document.createElement("style"); el.id = "gsx-bak-css"; el.textContent = GSX_BAK_CSS; document.head.appendChild(el); } catch (e) {}
}
function gsxBakPl(n, one, many) { return n + " " + (n === 1 ? one : many || one + "s"); }
// what the file would hold, in words (D2)
function gsxBakSays(n, serials, who) {
  var z = n.zero + n.shared, parts = [];
  if (z) parts.push(gsxBakPl(z, "zero record"));
  if (n.own) parts.push("owner file records for " + gsxBakPl(n.own, "gun") + (n.serial ? serials ? " (" + gsxBakPl(n.serial, "serial number") + ")" : " (serial numbers left out)" : ""));
  if (n["case"]) parts.push("your case size for " + gsxBakPl(n["case"], "gun"));
  if (n.hol) parts.push("holster setups for " + gsxBakPl(n.hol, "gun"));
  if (n.card) parts.push("the zero card's settings for " + gsxBakPl(n.card, "gun"));
  if (n.picks) parts.push("cartridge picks for " + gsxBakPl(n.picks, "gun"));
  if (n.hand) parts.push("your left-handed setting");
  if (!parts.length) return null;
  if (n.builds) parts.push("the " + (n.builds === 1 ? "saved build they belong to" : n.builds + " saved builds they belong to"));
  return "This will save" + (who ? ", for the profile “" + who.name + "”" : ", with no profile in use") + ": " + gsxAndList(parts) + ".";
}
// the gun a key is for, in words: the listing's name, or the platform's as the zero record says it (from each
// platform's own name), or the key itself as read (text-direction characters taken out)
function gsxBakFa(g) { try { var fa = typeof cr === "function" ? cr(g) : null; return fa ? gsxFaName(fa) : null; } catch (e) { return null; } }
var GSX_BAK_PLAT = { ar15: "AR-15 rifle", pistol: "striker-fired pistol", ak: "AK-pattern rifle", bolt: "bolt-action rifle", shotgun: "12 gauge shotgun", m1911: "1911 pistol",
  revolver: "double-action revolver", lever: "lever-action rifle", rimfire: "rimfire semi-auto rifle", pcc: "pistol-caliber carbine", hammer: "hammer-fired service pistol",
  breakaction: "break-action shotgun", bullpup: "bullpup rifle", classic: "classic semi-automatic rifle" };
function gsxBakGun(g) { return gsxBakFa(g) || (gsxHas(GSX_BAK_PLAT, g) ? GSX_BAK_PLAT[g] : gsxZdTyped(g, 60) || "a gun"); }
function gsxBakZdTxt(zd) { return zd.d + " yd zero, shot " + gsxDateNice(zd.at) + (gsxZdAmTxt(zd) ? ", ammunition " + gsxZdAmTxt(zd) : ""); }
function gsxBakCaseTxt(c) { return "inside " + c["in"].map(function (x) { return String(Math.round(x * 100) / 100); }).join(" × ") + " in" + (c.n ? " (" + c.n + ")" : ""); }
// an item's place, in words: the saved build's name, or the unsaved builds of a gun
function gsxBakWhere(it) {
  if (it.id !== null && it.id !== undefined && it.t !== "case") return "“" + (gsxZdTyped(it.name, 60) || "a saved build") + "”";
  if (it.t === "case") return "Your case for the " + gsxBakGun(it.g);
  var fa = gsxBakFa(it.g);
  return gsxCap1(gsxZdShared(fa, fa ? null : gsxBakGun(it.g)));
}
function gsxBakWhat(it) { return it.t === "zero" || it.t === "shared" ? "zero record" : it.t === "case" ? "case size" : "owner file records"; }
// one record, in a line (for "Added to this device")
function gsxBakLine(it) {
  if (it.t === "zero" || it.t === "shared") {
    var held = !gsxZdDayOk(it.file.at, 0);
    return gsxBakWhere(it) + ": zero record, " + gsxBakZdTxt(it.file) + (held ? ". It is dated later than today on this device, so it shows from that day." : ".");
  }
  if (it.t === "case") return gsxBakWhere(it) + ": " + gsxBakCaseTxt(it.file) + ".";
  return gsxBakWhere(it) + ": owner file records (" + gsxOwnSays(it.file).join(", ") + ").";
}
// how a different record differs (R5a)
function gsxBakDiffTxt(it) {
  var head = gsxBakWhere(it) + ", " + gsxBakWhat(it) + ".";
  if (it.t === "zero" || it.t === "shared") return head + " On this device: " + gsxBakZdTxt(it.dev) + ". In the file: " + gsxBakZdTxt(it.file) + ".";
  if (it.t === "case") return head + " On this device: " + gsxBakCaseTxt(it.dev) + ". In the file: " + gsxBakCaseTxt(it.file) + ".";
  var a = it.dev || {}, b = it.file || {}, out = [];
  GSX_OWN_FIELDS.forEach(function (f) {
    var x = a[f[0]] || "", y = b[f[0]] || "";
    if (x === y || (f[0] === "serial" && !gsxHas(b, "serial"))) return;
    if (f[0] === "serial") out.push("serial number (" + (x ? "ending in " + x.slice(-4) : "none") + " here, " + (y ? "ending in " + y.slice(-4) : "none") + " in the file)");
    else out.push(f[1] + (x && y ? "" : x ? " (only here)" : " (only in the file)"));
  });
  return head + " Not the same: " + out.join(", ") + ".";
}
function GsxBackup() {
  var R = gsxR(); gsxOwnStyle(); gsxBakStyle();
  var st = gsxStore(), from = st(function (s) { return s.bakFrom; });
  var rev = st(function (s) { return s.zeroRev; });
  var saved = typeof Sf !== "undefined" ? Sf(function (s) { return s.builds; }) : null;
  var close = function () {
    if (from === "owner") { gsxFocusAfter(["gsx-o-bak"]); st.getState().open("owner"); } else st.getState().close();
  };
  var dlgRef = R.useRef(null); gsxUseDialog(dlgRef, close);
  gsxUseFocusAfter();
  var _s = R.useState(true), serials = _s[0], setSerials = _s[1];
  var _m = R.useState({ t: "", w: false }), sMsg = _m[0], setSMsg = _m[1];
  var _l = R.useState(null), link = _l[0], setLink = _l[1];
  // the file chosen: { name, r: gsxBakRead's answer, plan }; tick: the different records ticked; rMsg: what Choose or
  // Restore did
  var _f = R.useState(null), file = _f[0], setFile = _f[1];
  var _t = R.useState({}), tick = _t[0], setTick = _t[1];
  var _r = R.useState({ t: "", w: false }), rMsg = _r[0], setRMsg = _r[1];
  var _k = R.useState(0), kick = _k[0], setKick = _k[1];
  R.useEffect(function () { return function () { if (link && link.url) try { URL.revokeObjectURL(link.url); } catch (e) {} }; }, [link && link.url]);
  var who = gsxBakWho();
  var made = R.useMemo(function () { try { return gsxBakMake(serials); } catch (e) { return null; } }, [serials, saved, rev, kick]);
  // whether this browser keeps what is written (checked once, when the dialog opens)
  var _c = R.useState(function () { var ok = gsxLS("gunsemble:backup-probe", 1); gsxLS("gunsemble:backup-probe", null); return ok; }), canKeep = _c[0];
  var says = made ? gsxBakSays(made.n, serials, who) : null;
  var save = function () {
    if (!made || !says) { setSMsg({ t: made && made.n.serial && !serials ? "With serial numbers left out, there is nothing else to back up." : "There is nothing to back up yet.", w: false }); return; }
    var name = gsxBakName(who), text = JSON.stringify(gsxBakMake(serials).file, null, 1), blob = new Blob([text], { type: "application/json" });
    var sig = gsxBakSig(), mark = function () { gsxLS(GSX_BAK_KEY, { at: gsxToday(), sig: sig }); setKick(function (k) { return k + 1; }); };
    setLink(null);
    gsxSave(name, blob, function (r) {
      if (r === "saved") { mark(); setSMsg({ t: "Backup file saved" + (serials ? "" : ", without serial numbers") + ": " + name + ". Keep it private, and keep a copy off this device too.", w: false }); return; }
      if (r === "declined") { setSMsg({ t: "Saving was cancelled.", w: false }); return; }
      if (r === "busy") { setSMsg({ t: "Too many saves at once; try again in a moment.", w: true }); return; }
      // the page could not start a download: a link the owner presses instead (never the text itself, which would put
      // serial numbers on the clipboard)
      var url = null; try { url = URL.createObjectURL(blob); } catch (e) {}
      if (url) { setLink({ url: url, name: name, mark: mark }); setSMsg({ t: "This page could not start the download. Save it with the link below.", w: true }); }
      else setSMsg({ t: "This browser would not save the file.", w: true });
    });
  };
  var choose = function (f) {
    if (!f) return;
    setTick({}); setRMsg({ t: "", w: false });
    var fail = function (e) {
      setFile(null);
      setRMsg({ t: (e === "E2" ? "This is a profile file, not a backup of your records. Import it under Export and import." : e === "E3" ? "This file is too large to be a Gunsemble backup file."
        : e === "E4" ? "This file was saved by a newer version of Gunsemble. Restore it in the newest version." : e === "E5" ? "Gunsemble could not read the saved builds on this device." : "This file could not be read as a Gunsemble backup file.") + " Nothing was restored.", w: true });
    };
    if (typeof f.size === "number" && f.size > GSX_BAK_MAX) { fail("E3"); return; }
    Promise.resolve(typeof f.text === "function" ? f.text() : "").then(function (t) {
      var r = gsxBakRead(t);
      if (!r.ok) { fail(r.e); return; }
      var plan = gsxBakPlan(r.f);
      if (!plan) { fail("E5"); return; }
      setFile({ name: String(f.name || "").slice(0, 80), r: r, plan: plan });
      gsxFocusAfter(["gsx-bak-r0"]);
    }, function () { fail("E1"); });
  };
  var restore = function () {
    if (!file) return;
    var a = gsxBakApply(file.plan, tick);
    if (!a.ok) {
      setFile(null);
      setRMsg({ t: a.e === "R10" ? "Your records on this device changed after you chose the file, so nothing was restored. Choose it again." : "This browser would not let Gunsemble save everything, so nothing was restored.", w: true });
      gsxFocusAfter(["gsx-bak-rmsg"]);
      return;
    }
    var parts = [];
    if (a.added) parts.push(gsxBakPl(a.added, "record"));
    if (a.set) parts.push(gsxBakPl(a.set, "setting"));
    if (a.builds) parts.push(gsxBakPl(a.builds, "saved build"));
    setFile(null); setKick(function (k) { return k + 1; });
    setRMsg({ t: parts.length || a.replaced.length ? "Restored: " + (parts.length ? gsxAndList(parts) + " added" : "") + (parts.length && a.replaced.length ? ", " : "") + (a.replaced.length ? gsxBakPl(a.replaced.length, "record") + " replaced" : "") + ". Nothing else was changed." : "Nothing was restored.", w: false });
    gsxFocusAfter(["gsx-bak-rmsg"]);
  };
  var cancel = function () { setFile(null); setTick({}); setRMsg({ t: "Nothing was restored.", w: false }); gsxFocusAfter(["gsx-bak-rmsg"]); };
  // the review of a file
  var review = null;
  if (file) {
    var p = file.plan, f = file.r.f, items = p.items;
    var add = items.filter(function (i) { return i.st === "add"; }), same = items.filter(function (i) { return i.st === "same"; }), diff = items.filter(function (i) { return i.st === "diff"; });
    var skip = items.filter(function (i) { return i.st === "skip"; }), ticked = diff.filter(function (i) { return tick[i.t + "|" + i.k] === true; });
    var differs = (f.profile ? f.profile.id : null) !== (who ? who.id : null);
    var nSet = Object.keys(p.set.card).length + Object.keys(p.set.hol).length + Object.keys(p.set.picks).length + (p.set.hand ? 1 : 0);
    var kept = [];
    if (p.set.cardKept) kept.push("the zero card's for " + gsxBakPl(p.set.cardKept, "gun"));
    if (p.set.holKept) kept.push("holster setups for " + gsxBakPl(p.set.holKept, "gun"));
    if (p.set.pickKept) kept.push("cartridge picks for " + gsxBakPl(p.set.pickKept, "gun"));
    var notR = [];
    if (kept.length) notR.push("Settings that are different on this device (" + gsxAndList(kept) + "): this device keeps its own.");
    if (p.full.length) notR.push("“" + gsxZdTyped(p.full[0].name, 60) + "”" + (p.full.length > 1 ? " and " + gsxBakPl(p.full.length - 1, "more", "more") : "") + ": your saved builds are full (" + GSX_BAK_LIB + "). Delete some, then restore again.");
    skip.forEach(function (i) {
      if (i.why === "moved") notR.push(gsxCap1(i.t === "shared" ? "a shared zero record" : "shared owner file records") + " already with “" + (gsxZdTyped(i.name, 60) || "a saved build") + "”.");
      else if (i.why === "odd") notR.push(gsxBakWhere(i) + ", " + gsxBakWhat(i) + ": this device has one Gunsemble cannot read, so it was left as it is.");
    });
    var gone = skip.filter(function (i) { return i.why === "gone"; }).length;
    if (gone) notR.push(gsxBakPl(gone, "record") + " for saved builds that are not in this file.");
    if (file.r.bad) notR.push(gsxBakPl(file.r.bad, "item") + " could not be read.");
    var bAdd = p.add.map(function (b) { return "“" + b.name + "”, not on this device: added to your saved builds with its records."; });
    // settings the file fills in where this device has none, named in the list too
    var setTxt = [], nOf = function (m) { return Object.keys(m).length; };
    if (nOf(p.set.card)) setTxt.push("the zero card's for " + gsxBakPl(nOf(p.set.card), "gun"));
    if (nOf(p.set.hol)) setTxt.push("holster setups for " + gsxBakPl(nOf(p.set.hol), "gun"));
    if (nOf(p.set.picks)) setTxt.push("cartridge picks for " + gsxBakPl(nOf(p.set.picks), "gun"));
    if (p.set.hand) setTxt.push("your left-handed setting");
    var willAdd = [];
    if (add.length) willAdd.push(gsxBakPl(add.length, "record"));
    if (nSet) willAdd.push(gsxBakPl(nSet, "setting"));
    if (p.add.length) willAdd.push(gsxBakPl(p.add.length, "saved build"));
    var nothing = !willAdd.length && !ticked.length;
    var r7 = nothing ? (diff.length ? "Restore adds nothing unless you tick a record under Different on this device." : notR.length ? "Restore has nothing it can add. Not restored says why." : "Everything in this file is already on this device.") : "Restore " + (willAdd.length ? "adds " + gsxAndList(willAdd) : "adds nothing") + "." + (ticked.length ? " It replaces " + (ticked.length === 1 ? "1 record you ticked: " : ticked.length + " records you ticked: ") + ticked.map(function (i) { return gsxBakWhere(i) + ", " + gsxBakWhat(i); }).join("; ") + "." : "");
    var list = function (id, head, rows) { return rows.length ? gsxH("div", { key: id }, gsxH("h4", { id: id }, head), gsxH("ul", { "aria-labelledby": id }, rows.map(function (t, i) { return gsxH("li", { key: i }, t); }))) : null; };
    review = gsxH("div", { className: "gsx-bak-rev", role: "region", "aria-labelledby": "gsx-bak-r0" },
      gsxH("h4", { id: "gsx-bak-r0", tabIndex: -1 }, "What this file holds"),
      gsxH("p", { className: "gsx-bak-p" }, (f.saved ? "Saved " + gsxDateNice(f.saved) : "Saved on a day the file does not say") + (f.profile ? " from the profile “" : ""), f.profile ? gsxH("bdi", null, f.profile.name) : null, f.profile ? "”." : ", with no profile in use.",
        f.serials ? " Serial numbers are in it." : " Serial numbers were left out when it was saved."),
      differs ? gsxH("p", { className: "gsx-bak-p" }, who ? "You are using the profile “" : "You are not using a profile.", who ? gsxH("bdi", null, who.name) : null, who ? "”." : null, " Restore it only if these records are yours.") : null,
      list("gsx-bak-r3", "Added to this device", bAdd.concat(add.map(gsxBakLine), setTxt.length ? ["Settings: " + gsxAndList(setTxt) + "."] : [])),
      same.length ? gsxH("p", { className: "gsx-bak-p" }, (same.length === 1 ? "1 record is" : same.length + " records are") + " the same here and in the file.") : null,
      diff.length ? gsxH("div", { role: "group", "aria-labelledby": "gsx-bak-r5" },
        gsxH("h4", { id: "gsx-bak-r5" }, "Different on this device"),
        gsxH("p", { className: "gsx-bak-p", style: { marginTop: "4px" } }, "This device and the file differ on these. Gunsemble cannot tell which is newer, so this device's are kept unless you tick one."),
        diff.map(function (i, n) {
          var k = i.t + "|" + i.k, id = "gsx-bak-d" + n;
          return gsxH("div", { key: k, className: "gsx-bak-diff" },
            gsxH("p", { id: id, className: "gsx-bak-p", style: { overflowWrap: "anywhere" } }, gsxBakDiffTxt(i)),
            gsxH("label", { className: "gsx-bak-chk" }, gsxH("input", { type: "checkbox", id: id + "-c", checked: tick[k] === true, "aria-describedby": id,
              onChange: function (e) { var o = Object.assign({}, tick); if (e.target.checked) o[k] = true; else delete o[k]; setTick(o); } }), gsxBakWhere(i) + ", " + gsxBakWhat(i) + ": use the one in the file"));
        })) : null,
      list("gsx-bak-r6", "Not restored", notR),
      gsxH("p", { id: "gsx-bak-r7", className: "gsx-bak-p", style: { fontWeight: 600 } }, r7),
      gsxH("div", { className: "gsx-own-btns" },
        nothing ? null : gsxH("button", { type: "button", id: "gsx-bak-go", className: "gsx-btn p", "aria-describedby": "gsx-bak-r7", onClick: restore }, "Restore"),
        gsxH("button", { type: "button", id: "gsx-bak-no", className: "gsx-btn ghost", onClick: cancel }, nothing ? "Close the file" : "Cancel")));
  }
  return gsxH("div", { ref: dlgRef, className: "gsx-modal", role: "dialog", "aria-modal": "true", "aria-labelledby": "gsx-bak-h" },
    gsxH("div", { className: "gsx-dlg", style: { maxWidth: "720px" } },
      gsxH("div", { className: "gsx-hd" }, gsxH("h2", { id: "gsx-bak-h" }, "Back up your records"), gsxH("button", { type: "button", className: "gsx-btn ghost", "aria-label": "Close", onClick: close }, gsxIcon("x", 18))),
      gsxH("div", { className: "gsx-bak-body" },
        gsxH("p", { className: "gsx-bak-p" }, "Gunsemble keeps your owner records only in this browser on this device. A backup file is a copy you keep yourself and can load back."),
        gsxH("p", { className: "gsx-bak-p" }, "Clearing this site's data, or your browser's cookies and site data (in Safari, website data), can delete them. Safari may also delete them on its own if you have not clicked or tapped in Gunsemble during seven days of using Safari."),
        gsxOwnSrcs(["bakChrome", "bakApple", "bakAppleMac", "bakWebkit"]),
        gsxH("section", { "aria-labelledby": "gsx-bak-s1" },
          gsxH("h3", { id: "gsx-bak-s1" }, "Save a backup file"),
          gsxH("p", { id: "gsx-bak-d2", className: "gsx-bak-p" }, says || (made && made.n.serial && !serials ? "With serial numbers left out, there is nothing else to back up." : "There is nothing to back up yet: no owner records, zero records or settings are kept in this browser.")),
          says ? gsxH("p", { className: "gsx-d", style: { marginTop: "4px" } }, "Records not kept with a saved build, and your settings, belong to this browser rather than to a profile, so every backup saved here holds them.") : null,
          gsxH("p", { className: "gsx-d", style: { marginTop: "4px" } }, gsxBakLastTxt()),
          made && made.n.serial ? gsxH("label", { className: "gsx-bak-chk", style: { marginTop: "8px" } }, gsxH("input", { type: "checkbox", id: "gsx-bak-ser", checked: serials, "aria-describedby": "gsx-bak-d7", onChange: function (e) { setSerials(e.target.checked); setSMsg({ t: "", w: false }); } }), "Put serial numbers in the file") : null,
          gsxH("p", { id: "gsx-bak-d7", className: "gsx-bak-p", style: { marginTop: "6px" } }, "The file holds your records as plain text. Anyone who opens it can read them" + (made && made.n.serial ? serials ? ", serial numbers too while this box is ticked" : "; serial numbers are left out while this box is not ticked" : "") + ". Keep it as privately as a paper list of your serial numbers."),
          gsxH("p", { className: "gsx-d", style: { marginTop: "6px" } }, "This file is for Gunsemble to read back. To print your records, use Save owner file. Moving to another device? Import your profile file there first (Export and import), then restore this file."),
          gsxH("div", { className: "gsx-own-btns", style: { marginTop: "8px" } }, gsxH("button", { type: "button", id: "gsx-bak-save", className: "gsx-btn p", "aria-describedby": "gsx-bak-d2 gsx-bak-d7", onClick: save }, "Save backup file")),
          gsxH("p", { id: "gsx-bak-smsg", className: "gsx-own-note" + (sMsg.w ? " gsx-lvl-warn" : ""), role: "status", style: { marginTop: sMsg.t ? "6px" : 0, overflowWrap: "anywhere" } }, sMsg.t),
          link ? gsxH("a", { className: "gsx-link", href: link.url, download: link.name, onClick: function () { if (link.mark) link.mark(); } }, "Save " + link.name) : null),
        gsxH("section", { "aria-labelledby": "gsx-bak-s2" },
          gsxH("h3", { id: "gsx-bak-s2" }, "Restore from a backup file"),
          gsxH("p", { id: "gsx-bak-d12", className: "gsx-bak-p" }, "You see what a file holds before anything changes. Nothing here is removed, and nothing is replaced unless you tick it. Close Gunsemble in other tabs first, and choose your newest backup file."),
          canKeep ? gsxH("div", { className: "gsx-own-btns", style: { marginTop: "8px" } },
            gsxH("label", { className: "gsx-bak-file", htmlFor: "gsx-bak-in" }, "Choose a backup file",
              gsxH("input", { id: "gsx-bak-in", type: "file", accept: "application/json,.json", "aria-describedby": "gsx-bak-d12", onChange: function (e) { var x = e.target.files && e.target.files[0]; e.target.value = ""; choose(x); } })))
            : gsxH("p", { className: "gsx-bak-p gsx-lvl-warn", style: { marginTop: "8px" } }, "This browser is not letting Gunsemble keep records, so anything restored would be lost when you close this page."),
          gsxH("p", { id: "gsx-bak-rmsg", tabIndex: -1, className: "gsx-own-note" + (rMsg.w ? " gsx-lvl-warn" : ""), role: "status", style: { marginTop: rMsg.t ? "6px" : 0 } }, rMsg.t),
          review))));
}


// ---------- in the app's own Export and import (hooks section 7)
// X1 and X2: the profile file leaves the owner's records out, on purpose; they have a backup file of their own.
function GsxBakX() {
  gsxOwnStyle(); gsxBakStyle();
  return gsxH("div", { className: "gsx-bakx", style: { display: "flex", flexDirection: "column", gap: "8px", alignItems: "flex-start" } },
    gsxH("p", { id: "gsx-bakx-d", className: "gsx-bak-p", style: { fontSize: "14px" } }, "Serial numbers, zero records and other owner records are not in this file. They have a backup file of their own."),
    gsxH("button", { type: "button", id: "gsx-bakx", className: "gsx-btn", "aria-describedby": "gsx-bakx-d", onClick: function () {
      try { if (typeof mo !== "undefined" && mo.getState && mo.getState().close) mo.getState().close(); } catch (e) {}
      gsxStore().getState().open("backup", { bakFrom: null });
    } }, "Back up or restore your records"));
}
// X3: added to the question before a profile is deleted
function gsxBakDelNote() {
  return " Records you kept with its saved builds (zero records and owner file records) are not in a profile file, and Gunsemble removes them from this device 30 days after the builds are gone. To keep them, save a backup file of your records first (Owner file, Back up or restore).";
}

// for the tests (debug build: window.__gs.o2.t.bak)
try { GSX_T.bak = { make: gsxBakMake, read: gsxBakRead, plan: gsxBakPlan, apply: gsxBakApply, name: gsxBakName, sig: gsxBakSig, last: gsxBakLast, libs: gsxBakLibs, who: gsxBakWho, json: gsxBakJson, key: GSX_BAK_KEY, about: GSX_BAK_ABOUT }; } catch (e) {}
