// ==========================================================================
// Owner tools (added 2026-12-09). Five features that use what Gunsemble already knows about the
// exact build (chamber, barrel length, weight, optic, parts, model):
//   1. Ammo check: what this chamber is made to fire, SAAMI's look-alike warnings, and dangerous
//      mixes across the owner's saved builds (a .300 BLK next to a 5.56, a 20 gauge next to a 12).
//   2. Speed, energy and recoil at this build's barrel length and weight.
//   3. Zero and holdover card from the build's velocity and sight height (gsxBal* engine).
//   4. Owner file: parts and value, batteries with calendar reminders, serial number kept on
//      this device only, downloadable as a printable page.
//   5. Recall check against makers' own safety notices.
// Data: owner_data.js (GSX_OWN_SRC, GSX_CARTS, GSX_CAL_KEY, GSX_RECALLS, GSX_RECALL_MK).
// Every name starts gsx/GSX_/Gsx. Estimates are labelled as estimates; nothing here says a
// cartridge is "safe" beyond what SAAMI or the maker lists, and nothing gives gunsmithing steps.
// ==========================================================================

// ---------- extra sources used by these tools
GSX_OWN_SRC.cpsa = { t: "15 U.S.C. § 2052(a)(5)(E): items subject to the firearms and ammunition excise tax are not \"consumer products\" under the Consumer Product Safety Act", u: "https://www.law.cornell.edu/uscode/text/15/2052" };
GSX_OWN_SRC.model3d = { t: "Gunsemble 3D models: rail and optic heights", u: "https://github.com/narbtech/narbhacks/tree/claude/3d-gun-customization-0vcivp/apps/web/src/gunsemble/geometry" };
GSX_OWN_SRC.hawksTraj = { t: "Chuck Hawks: Rifle Trajectory Table (maximum point blank range)", u: "https://chuckhawks.com/rifle_trajectory_table.htm" };
GSX_OWN_SRC.wbyChart = { t: "Weatherby: ballistic chart (trajectories computed with the line of sight 1.5 in above the bore)", u: "https://weatherby.com/wp-content/uploads/2019/09/BALLISTIC-CHART-9-30-20-PRICE-INCREASE.pdf" };
GSX_OWN_SRC.olPbr = { t: "Outdoor Life: Maximum-Point-Blank-Range: There’s a Critical Flaw in This Classic Aiming Method", u: "https://www.outdoorlife.com/guns/max-point-blank-range-flaw/" };
GSX_OWN_SRC.scoPoi = { t: "SilencerCo: What Is Point of Impact, and What Determines It? (optic, ammunition, barrel, muzzle device, suppressor)", u: "https://silencerco.com/blog/what-is-point-of-impact-and-what-determines-it" };
GSX_OWN_SRC.warneZero = { t: "Warne Scope Mounts: Why a Rifle Loses Zero and How to Keep it Zeroed (mounts, ammunition)", u: "https://warnescopemounts.com/blog/why-a-rifle-loses-zero-and-how-to-keep-it-zeroed/" };
GSX_OWN_SRC.siAmmo = { t: "Shooting Illustrated: Rifle Zero with Different Ammo", u: "https://www.shootingillustrated.com/articles/2016/4/25/rifle-zero-with-different-ammo/" };
// Round 13: why the zero record has a box for the lot number. Hornady's notice names the 16 lots it covers, says other
// lots are not affected, and says the item and lot numbers are printed on the box label.
GSX_OWN_SRC.hornadyLot = { t: "Hornady: recall notice, 29 August 2024 (350 Legend 150 gr SP, item 81199; it lists the lots it covers)", u: "https://www.hornady.com/support/product-recalls/product-warning-and-recall-notice-item-81199" };
GSX_OWN_SRC.fsChoke = { t: "Field & Stream, The Gun Nuts: on whether choke tubes change a shotgun's point of impact", u: "https://www.fieldandstream.com/blogs/the-gun-nuts/ask-phil-will-choke-tubes-affect-poi/" };

var GSX_OWN_CSS =
  "body:has(.gsx-modal) .gs-chat-tab{display:none}" +
  ".gsx-own-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-top:8px}" +
  ".gsx-own-stat{border:1px solid #252e3a;border-radius:6px;padding:7px 8px;background:#0e1217;min-width:0}" +
  ".gsx-own-stat b{display:block;font:600 16px/1.2 var(--font-mono,'JetBrains Mono'),monospace;color:#f4f7fb;font-variant-numeric:tabular-nums}" +
  ".gsx-own-stat span{display:block;font-size:10.5px;line-height:1.35;color:#8a97a8;margin-top:2px}" +
  ".gsx-own-list{display:flex;flex-direction:column;gap:6px;margin-top:6px}" +
  ".gsx-own-in{width:100%;min-height:36px;border-radius:6px;border:1px solid #5d6b7c;background:#0a0d11;color:#f4f7fb;padding:6px 8px;font:13.5px var(--font-sans,Inter),sans-serif}" +
  ".gsx-own-in:focus,.gsx-sel:focus{outline:2px solid var(--gs-accent,#2e9bff);outline-offset:1px}" +
  ".gsx-own-body{flex:1;min-height:0;overflow:auto;padding:14px;display:grid;grid-template-columns:330px minmax(0,1fr);gap:16px;align-items:start}" +
  "@media (max-width:900px){.gsx-own-body{grid-template-columns:1fr;padding:12px}}" +
  ".gsx-own-side{display:flex;flex-direction:column;gap:12px}" +
  ".gsx-own-main{display:flex;flex-direction:column;gap:12px;min-width:0}" +
  ".gsx-own-tw{overflow-x:auto;border:1px solid #252e3a;border-radius:8px}" +
  ".gsx-own-tw:focus-visible{outline:2px solid var(--gs-accent,#2e9bff);outline-offset:1px}" +
  ".gsx-own-tw .gsx-tbl td,.gsx-own-tw .gsx-tbl th{white-space:nowrap}" +
  ".gsx-own-tw .gsx-tbl tr.z td{background:rgba(61,220,151,.07)}" +
  ".gsx-own-chart{width:100%;height:auto;display:block;background:#06080b;border:1px solid #252e3a;border-radius:8px}" +
  ".gsx-own-lbl{display:block;margin-bottom:4px}" +
  ".gsx-own-row2{display:grid;grid-template-columns:1fr 1fr;gap:8px}" +
  ".gsx-own-tog[aria-pressed=true]{border-color:var(--gs-accent,#2e9bff);background:rgba(46,155,255,.14);color:#f4f7fb}" +
  ".gsx-own-forget[aria-disabled=true],.gsx-own-rm[aria-disabled=true]{opacity:.55;cursor:default}" +
  ".gsx-own-ul{margin:4px 0 0;padding-left:18px;font-size:12px;line-height:1.5;color:#b4bfcd;list-style:disc}" +
  ".gsx-own-ul li+li{margin-top:3px}" +
  ".gsx-own-two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;align-items:start}" +
  "@media (max-width:900px){.gsx-own-two{grid-template-columns:1fr}}" +
  ".gsx-own-alert{border:1px solid rgba(255,107,107,.55);background:rgba(255,107,107,.07);border-radius:8px;padding:10px 12px}" +
  ".gsx-own-alert+.gsx-own-alert{margin-top:8px}" +
  ".gsx-own-alert h3{font:600 13.5px/1.35 var(--font-sans,Inter),sans-serif;color:#ffb3b3;display:flex;gap:6px;align-items:flex-start}" +
  ".gsx-own-pill{display:inline-block;font:600 10px/1.2 var(--font-display,Saira),sans-serif;letter-spacing:.08em;text-transform:uppercase;padding:2px 6px;border-radius:999px;border:1px solid #37424f;color:#b4bfcd;margin-right:4px}" +
  ".gsx-own-note{font-size:11.5px;line-height:1.5;color:#8a97a8}" +
  // a link inside a sentence is underlined, so it does not rely on colour alone (WCAG 1.4.1; axe link-in-text-block)
  ".gsx-own-note .gsx-link{text-decoration:underline;text-underline-offset:2px}" +
  // a note about something that did not happen is drawn as a warning (the base style's colour alone loses to the note's own)
  ".gsx-own-note.gsx-lvl-warn{color:#f5b942}.gsx-own-in[aria-invalid=true]{border-color:#f5b942;box-shadow:0 0 0 1px #f5b942}" +
  ".gsx-own-k2{font:600 10px/1.3 var(--font-display,Saira),sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#8a97a8;margin:10px 0 4px}" +
  ".gsx-own-btns{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}" +
  ".gsx-own-btns .gsx-btn{flex:1 1 auto}";
function gsxOwnStyle() {
  if (typeof document === "undefined" || document.getElementById("gsx-own-style")) return;
  var s = document.createElement("style"); s.id = "gsx-own-style"; s.textContent = GSX_OWN_CSS; document.head.appendChild(s);
}

// ---------- small helpers
function gsxN0(x) { return x == null || !isFinite(x) ? "\u2014" : Math.round(x).toLocaleString("en-US"); }
function gsxN1(x) { return x == null || !isFinite(x) ? "\u2014" : (Math.round(x * 10) / 10).toFixed(1); }
// "Ruger Ruger-57" reads as a typo: skip the brand when the model already starts with it.
function gsxFaName(fa) { if (!fa) return ""; var b = fa.brand || "", m = fa.model || ""; return b && m.toLowerCase().indexOf(b.toLowerCase()) === 0 ? m : (b + " " + m).trim(); }
function gsxN2(x) { return x == null || !isFinite(x) ? "\u2014" : (Math.round(x * 100) / 100).toFixed(2); }
function gsxSgn1(x) { if (x == null || !isFinite(x)) return "\u2014"; var r = Math.round(x * 10) / 10; return (r > 0 ? "+" : r < 0 ? "\u2212" : "") + Math.abs(r).toFixed(1); }
function gsxOwnSrcs(keys) { return gsxSrcList(GSX_OWN_SRC, keys); }
// "a" or "an" before a number read aloud (an 8 lb gun, an 11 lb gun, a 7.5 lb gun).
function gsxAn(n) { return /^(8|11(\D|$)|18(\D|$))/.test(String(n)) ? "an" : "a"; }
function gsxEnergy(wGr, v) { return wGr && v ? (wGr * v * v) / 450437 : null; }
function gsxDateNice(d) {
  if (!d) return null;
  var m = /^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?$/.exec(d); if (!m) return d;
  var mo = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  return (m[3] ? parseInt(m[3], 10) + " " : "") + (m[2] ? mo[parseInt(m[2], 10) - 1] + " " : "") + m[1];
}
// Today on the owner's own calendar. toISOString() gives the UTC date, which is already tomorrow on a US evening.
function gsxToday() { var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
// The day Gunsemble last read the makers' recall pages (they are re-read monthly). Once that read is over a month
// old, "no notices on file" stops showing as a green check and says how old the read is.
var GSX_OWN_CHECKED_ISO = "2026-12-08";
var GSX_OWN_CHECKED = gsxDateNice(GSX_OWN_CHECKED_ISO);
// Whole days from a YYYY-MM-DD date to today on the owner's calendar.
function gsxDaysSince(iso) {
  var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ""); if (!m) return null;
  var t = new Date();
  return Math.round((Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()) - Date.UTC(+m[1], +m[2] - 1, +m[3])) / 864e5);
}
function gsxAgo(days) { return days > 730 ? "over " + Math.floor(days / 365.25) + " years ago" : days > 365 ? "over a year ago" : days >= 60 ? "about " + Math.round(days / 30.44) + " months ago" : "over a month ago"; }

// ---------- 1) chamber of a build
// The AR-15, AK and PCC part sets in Gunsemble are built around one cartridge each, so a build with no
// firearm listing (platform only) takes that cartridge unless a barrel names another.
var GSX_PLAT_CART = { ar15: "556nato", ak: "762x39", pcc: "9mm" };
// Cartridge named in a listing's own model, family or variant text (used only when the listing has no caliber field).
var GSX_NAME_CART = [
  [/\b300\s*(aac\s*)?(blk|blackout)\b/i, "300blk"], [/\b5\.56\b/i, "556nato"], [/\.223 wylde/i, "223wylde"], [/\.223\b/i, "223rem"], [/\b\.?308\b/i, "308win"],
  [/7\.62\s*x\s*39/i, "762x39"], [/5\.45\s*x\s*39/i, "545x39"], [/7\.62\s*x\s*51/i, "762nato"], [/6\.5\s*(creedmoor|cm)\b/i, "65cm"], [/6\.5\s*prc/i, "65prc"], [/\b9\s*mm\b/i, "9mm"],
  [/\b10\s*mm\b/i, "10mm"], [/\.380\b/i, "380"], [/\.40 s&w|\.40\b/i, "40sw"], [/\.45 acp|\.45 auto/i, "45acp"], [/\.45 colt/i, "45colt"], [/\.45-70/i, "4570"],
  [/\.357\b/i, "357mag"], [/\.38 special|\.38 spl/i, "38spl"], [/\.44 mag/i, "44mag"], [/\.22 wmr|\.22 mag/i, "22wmr"], [/\.22 lr|\.22 long rifle/i, "22lr"],
  [/\b12[\s-]*(gauge|ga)\b/i, "12ga"], [/\b20[\s-]*(gauge|ga)\b/i, "20ga"], [/\.30-30/i, "3030"], [/5\.7\s*x\s*28/i, "57x28"]
];
function gsxCalKey(cal) { return cal ? GSX_CAL_KEY[String(cal).toLowerCase().trim()] || null : null; }
function gsxStrCart(txt) {
  var hit = null;
  if (txt) GSX_NAME_CART.forEach(function (r) { if (!hit && r[0].test(txt)) hit = r[1]; });
  return hit;
}
function gsxNameCart(fa) {
  if (!fa) return null;
  return gsxStrCart([fa.model, fa.variant, fa.family].filter(Boolean).join(" "));
}
var GSX_CART_EXTRA = { "223wylde": { n: ".223 Wylde", aka: [], kind: "rifle", loads: [], wylde: true } };
// Only the tables' own entries: a key such as "constructor" (from a hand-edited record) finds nothing.
function gsxHas(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
function gsxCart(key) { return typeof key === "string" && key ? (gsxHas(GSX_CARTS, key) && GSX_CARTS[key]) || (gsxHas(GSX_CART_EXTRA, key) && GSX_CART_EXTRA[key]) || null : null; }
// Every cartridge the owner can pick, once each, by name. A name-only entry gives way to a data entry with the
// same key, so a cartridge that gains data in a later round is not listed twice.
function gsxCartKeys() {
  return Object.keys(GSX_CARTS).concat(Object.keys(GSX_CART_EXTRA).filter(function (k) { return !GSX_CARTS[k]; }))
    .sort(function (a, b) { return gsxCart(a).n.localeCompare(gsxCart(b).n); });
}
// Cartridge used for speed and ballistics: .223 Wylde barrels use the 5.56 NATO loads.
function gsxBalCart(key) { return key === "223wylde" ? "556nato" : key; }
function gsxChamber(def, build) {
  var fa = cr(build.firearmId), bar = gsxOpt(def, build, "barrel") || gsxOpt(def, build, "barrels");
  var picks = gsxPicks(), cm = gsxSpecMeta(fa);
  if (bar && bar.p && bar.p.cal === "300blk") return { key: "300blk", from: "barrel", part: bar, fa: fa };
  if (bar && /\.223 Wylde/i.test(bar.name || "")) return { key: "223wylde", from: "barrel", part: bar, fa: fa };
  var k = gsxCalKey(fa && fa.caliber), kb = bar ? gsxStrCart(bar.name) : null;
  if (cm && cm.c) k = null; // sold in more than one chambering (round-2 data): the owner confirms theirs
  // A barrel that names its cartridge decides the chamber on a platform build, or when the owner swapped the
  // listed gun's barrel. A listed gun's own barrel is never read: it may be a stand-in from another model.
  if (kb && kb !== k) {
    var sid = gsxOpt(def, build, "barrel") ? "barrel" : "barrels", stockPick;
    if (fa) { try { stockPick = gsxStock(def, build).stock.picks[sid]; } catch (e) { stockPick = build.picks[sid]; } }
    if (!fa || build.picks[sid] !== stockPick) return { key: kb, from: "barrel", part: bar, fa: fa };
  }
  if (k) return { key: k, from: "listing", fa: fa };
  k = gsxNameCart(fa);
  if (k) return { key: k, from: "name", fa: fa };
  k = picks[(fa && fa.id) || def.id];
  if (k && gsxCart(k)) return { key: k, from: "owner", fa: fa };
  if (!fa && GSX_PLAT_CART[def.id]) return { key: GSX_PLAT_CART[def.id], from: "platform", fa: null };
  return { key: null, from: cm && cm.c ? "confirm" : "unknown", fa: fa };
}
// Chamber of a saved build from its code (platform;fa=id;slot=option;...).
function gsxCodeCart(b) {
  try {
    var parts = String((b && b.code) || "").replace(/^#/, "").split(";"), plat = parts[0], picks = {};
    parts.slice(1).forEach(function (p) { var i = p.indexOf("="); if (i > 0) picks[p.slice(0, i)] = p.slice(i + 1); });
    var fa = cr(b.firearmId || picks.fa), bar = picks.barrel || picks.barrels || "";
    if (/300blk/.test(bar)) return "300blk";
    if (/223w/.test(bar)) return "223wylde";
    var cm = gsxSpecMeta(fa), own = gsxPicks(), mine = function (x) { return x && gsxCart(x) ? x : null; };
    var k = (cm && cm.c ? null : gsxCalKey(fa && fa.caliber)) || gsxNameCart(fa) || (fa ? mine(own[fa.id]) : null);
    if (k) return k;
    if (!fa && GSX_PLAT_CART[plat]) return GSX_PLAT_CART[plat];
    if (!fa && mine(own[plat])) return own[plat];
  } catch (e) {}
  return null;
}
function gsxSavedBuilds() { try { return (typeof Sf !== "undefined" && Sf.getState().builds) || []; } catch (e) { return []; } }

// ---------- which saved build is on screen (round 12)
// A zero record, and the owner file's records, are kept with a saved build. The app does not say which saved build
// is on screen, so it is followed here. gsxLink is { id, gun, pin } (one saved build), { amb: [ids], gun } (the same
// as two or more saved builds, none picked yet) or null (not a saved build).
// 1. A saved build opened from the library or from the account page, saved or updated from the screen, or picked
//    when two are the same, is the saved build on screen (pin). It stays so while parts are changed, while it
//    exists and is for the same gun, even when a change makes the build the same as another saved build.
// 2. Opening a gun, a platform or a build code, Reset, and the app's own start-up (which puts back a share link,
//    the address or the last build kept on this device) start again: a build code this tab last had on screen
//    pinned to a saved build (the "Back to" button, a reload) is that saved build again; otherwise 3. The start-up
//    putting back the build already on screen changes nothing, and Reset back to the saved build on screen keeps it.
// 3. Otherwise a build that is the same as one saved build is that saved build only while it stays the same (a
//    match). The same as two or more: the owner is asked which one it is, unless one of them is already on screen.
// A saved build counts only for the gun it is for. What is followed is kept for this tab only (sessionStorage):
// saved builds' ids, guns and build codes.
var GSX_LINK_KEY = "gunsemble:saved-on-screen";
var gsxLink = null, gsxLinkSeen = null, gsxLinkOn = false, gsxLinkWant = null, gsxLinkFresh = 0, gsxLinkByCode = 0, gsxLinkReset = 0;
var gsxLinkBoots = 0, gsxLinkReload = null, gsxLinkMem = [], gsxLinkMemOut = null, gsxLinkTries = 0;
function gsxLinkGun(s) { return s && s.def && s.build ? s.build.firearmId || s.def.id : null; }
function gsxLinkCode(s) { try { return s && s.def && s.build ? s.code() : null; } catch (e) { return null; } }
// The gun a saved build is for: its listing, else the platform its build code starts with.
function gsxSavedGun(b) {
  if (!b || typeof b.code !== "string") return null;
  if (typeof b.firearmId === "string" && b.firearmId) return b.firearmId;
  var m = /(?:^|;)fa=([^;]+)/.exec(b.code);
  return m ? m[1] : b.code.split(";")[0] || null;
}
function gsxLinkSig(l) { return !l ? "" : l.amb ? "amb:" + l.amb.join(",") : l.id + (l.pin ? "*" : ""); }
// quiet: during a render, where another store must not be changed; byCode: the build was put on screen from its code
function gsxLinkStep(quiet, byCode) {
  if (!gsxLinkOn) return;
  var s; try { s = ue.getState(); } catch (e) { return; }
  var code = gsxLinkCode(s), gun = gsxLinkGun(s);
  if (!code || !gun) return;
  var saved = gsxSavedBuilds(), byId = Object.create(null);
  saved.forEach(function (b) { if (b && typeof b.id === "string" && !byId[b.id]) byId[b.id] = b; });
  var ok = function (id) { return typeof id === "string" && !!byId[id] && gsxSavedGun(byId[id]) === gun; };
  var cur = gsxLink && gsxLink.gun === gun ? gsxLink : null;
  // the first build seen after the page loads came from a code (the start-up was not followed)
  var code0 = !!byCode || gsxLinkByCode > 0 || gsxLinkSeen === null, opened = code0 || gsxLinkFresh > 0;
  var w = gsxLinkWant;
  if (w && w.pick && Date.now() - w.t > 20000) gsxLinkWant = w = null;
  var next;
  if (w && ok(w.id) && (!w.code || w.code === code)) { next = { id: w.id, pin: true }; if (w.pick) gsxLinkWant = null; }
  else if (gsxLinkBoots > 0 && gsxLinkReload !== null && code === gsxLinkReload && cur && cur.id && ok(cur.id)) next = cur;
  else if (!opened && cur && cur.pin && ok(cur.id)) next = { id: cur.id, pin: true };
  else {
    var m = code0 ? gsxLinkMem.filter(function (x) { return x[0] === code && x[2] === gun && ok(x[1]); })[0] : null;
    var exact = saved.filter(function (b) { return b && b.code === code && ok(b.id); }).map(function (b) { return b.id; })
      .filter(function (id, i, a) { return a.indexOf(id) === i; });
    // Reset back to the saved build on screen keeps it as the one opened
    var keep = gsxLinkReset > 0 && !!cur && !!cur.pin;
    if (m) next = { id: m[1], pin: true };
    else if (exact.length === 1) next = { id: exact[0], pin: keep && cur.id === exact[0] };
    else if (exact.length > 1) next = cur && cur.id && exact.indexOf(cur.id) >= 0 ? { id: cur.id, pin: keep } : { amb: exact };
    else next = null;
  }
  var was = gsxLinkSig(gsxLink);
  gsxLinkSeen = code;
  gsxLink = !next ? null : next.amb ? { amb: next.amb, gun: gun } : { id: next.id, gun: gun, pin: !!next.pin };
  if (gsxLink && gsxLink.pin) gsxLinkMem = [[code, gsxLink.id, gun]].concat(gsxLinkMem.filter(function (x) { return x[0] !== code; })).slice(0, 30);
  var out = JSON.stringify({ mem: gsxLinkMem });
  if (out !== gsxLinkMemOut) { gsxLinkMemOut = out; try { window.sessionStorage.setItem(GSX_LINK_KEY, out); } catch (e) {} }
  if (gsxLinkSig(gsxLink) !== was && !quiet) gsxZdBump();
}
// Makes a saved build the one on screen at once, as when it is saved, updated or picked.
function gsxLinkTo(id) { var was = gsxLinkWant; gsxLinkWant = { id: id, t: Date.now() }; try { gsxLinkStep(false); } finally { gsxLinkWant = was; } }
// The owner picked which of two or more same saved builds is on screen.
function gsxLinkChoose(id) { gsxLinkTo(id); }
// The account page's "Open in 3D" names the saved build it opens: it is the one on screen once its build is.
function gsxLinkPick(id) {
  try {
    var b = gsxSavedBuilds().filter(function (x) { return x && x.id === id; })[0];
    if (b && typeof b.code === "string") gsxLinkWant = { id: id, code: b.code, t: Date.now(), pick: true };
  } catch (e) {}
}
// The library's actions say which saved build they open, save or update (1); opening a gun, a platform or a code,
// Reset and the start-up put a new build on screen (2). A saved build deleted from the library takes its records.
function gsxLinkWrap() {
  var S = Sf.getState(), U = ue.getState();
  if (S.gsxLinked) return;
  // kind: "code" (a build code), "reset" (Reset) or a new build (a gun or a platform)
  var count = function (f, kind) {
    var byCode = kind === "code", reset = kind === "reset";
    return typeof f !== "function" ? f : function () {
      if (byCode) gsxLinkByCode++; else gsxLinkFresh++;
      if (reset) gsxLinkReset++;
      var p, done = function () { if (byCode) gsxLinkByCode = Math.max(0, gsxLinkByCode - 1); else gsxLinkFresh = Math.max(0, gsxLinkFresh - 1); if (reset) gsxLinkReset = Math.max(0, gsxLinkReset - 1); };
      try { p = f.apply(this, arguments); } catch (e) { done(); throw e; }
      if (p && typeof p.then === "function") p.then(done, done); else done();
      return p;
    };
  };
  var boot0 = count(U.boot, "code"), boot = typeof boot0 !== "function" ? boot0 : function () {
    // the code on screen when the start-up began: putting it back keeps the saved build that is on screen
    if (gsxLinkBoots++ === 0) gsxLinkReload = gsxLinkSeen;
    var p, end = function () { if (--gsxLinkBoots <= 0) { gsxLinkBoots = 0; gsxLinkReload = null; } };
    try { p = boot0.apply(this, arguments); } catch (e) { end(); throw e; }
    if (p && typeof p.then === "function") p.then(end, end); else end();
    return p;
  };
  var save0 = S.save, over0 = S.overwrite, rest0 = S.restore, rem0 = S.remove;
  var up = { gsxLinked: true };
  if (typeof save0 === "function") up.save = function () { var b = save0.apply(this, arguments); if (b && b.id) gsxLinkTo(b.id); return b; };
  if (typeof over0 === "function") up.overwrite = function (id) { var r = over0.apply(this, arguments); gsxLinkTo(id); return r; };
  if (typeof rest0 === "function") up.restore = function (id) {
    var want = { id: id, t: Date.now() };
    gsxLinkWant = want;
    var p, end = function (ok) { if (gsxLinkWant !== want) return; try { if (ok) gsxLinkStep(false); } finally { if (gsxLinkWant === want) gsxLinkWant = null; } };
    try { p = rest0.apply(this, arguments); } catch (e) { end(false); throw e; }
    Promise.resolve(p).then(function (r) { end(!!r); }, function () { end(false); });
    return p;
  };
  if (typeof rem0 === "function") up.remove = function (id) { var r = rem0.apply(this, arguments); try { gsxRecGone(id); } catch (e) {} return r; };
  Sf.setState(up);
  ue.setState({ boot: boot, openFirearm: count(U.openFirearm), openPlatform: count(U.openPlatform), openCode: count(U.openCode, "code"), resetBuild: count(U.resetBuild, "reset") });
}
// Starts following as soon as the app's stores exist (this file runs before them), before the app first starts up.
function gsxLinkBoot() {
  if (gsxLinkOn) return;
  var ready = false;
  try { ready = typeof ue === "function" && typeof Sf === "function" && !!ue.getState && !!Sf.getState; } catch (e) {}
  if (!ready) { if (++gsxLinkTries < 150) setTimeout(gsxLinkBoot, 100); return; }
  gsxLinkOn = true;
  try {
    var t = window.sessionStorage.getItem(GSX_LINK_KEY), k = JSON.parse(t || "null");
    if (k && Array.isArray(k.mem)) gsxLinkMem = k.mem.filter(function (x) { return Array.isArray(x) && x.length === 3 && x.every(function (v) { return typeof v === "string" && v.length < 4000; }); }).slice(0, 30);
    gsxLinkMemOut = t;
  } catch (e) {}
  try { gsxLinkWrap(); } catch (e) {}
  try { ue.subscribe(function (a, b) { if (a.build !== b.build || a.def !== b.def) gsxLinkStep(false); }); } catch (e) {}
  try { Sf.subscribe(function (a, b) { if (a.builds !== b.builds) { gsxLinkStep(false); gsxZdBump(); } }); } catch (e) {}
  try { gsxRecSweep(); } catch (e) {}
  gsxLinkStep(false, true);
}
try { if (typeof window !== "undefined") Promise.resolve().then(gsxLinkBoot); } catch (e) {}
// The app's start-up puts back a share link (?build= in the address) each time the configurator or the home page
// opens, so going home and back replaced the owner's changes with the shared build. Only the page's first start-up
// (opening the link) puts it back now; later ones put back what was on screen.
var gsxShareDone = false;
function gsxShareFirst(c) { if (gsxShareDone) return null; gsxShareDone = true; return c; }
// Day a saved build was made, on the owner's calendar ("6 December 2026"), or "".
function gsxSavedDay(b) { try { var d = new Date(b.createdAt); return isNaN(d.getTime()) ? "" : gsxDateNice(d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0")); } catch (e) { return ""; } }
// The saved build on screen: { id, name, pin, exact } (exact: the build on screen is that saved build as saved), or
// { amb: [{ id, name, label }] } when it is the same as two or more saved builds and none has been picked (label
// adds the day it was saved when two have one name), or null.
function gsxSavedOnScreen() {
  if (!gsxLinkOn) { try { Promise.resolve().then(gsxLinkBoot); } catch (e) {} return null; }
  var s; try { s = ue.getState(); } catch (e) { return null; }
  var code = gsxLinkCode(s), gun = gsxLinkGun(s);
  if (code && code !== gsxLinkSeen) gsxLinkStep(true);
  var l = gsxLink;
  if (!l || l.gun !== gun) return null;
  var saved = gsxSavedBuilds(), find = function (id) { return saved.filter(function (x) { return x && x.id === id; })[0] || null; };
  var nm = function (b) { return String(b.name || "Untitled build").slice(0, 60); };
  if (l.amb) {
    var list = l.amb.map(find).filter(function (b) { return b && gsxSavedGun(b) === gun; });
    if (list.length < 2) return null;
    var names = list.map(nm), twice = function (n) { return names.filter(function (x) { return x === n; }).length > 1; };
    return { amb: list.map(function (b, i) { var n = nm(b), day = twice(n) ? gsxSavedDay(b) : ""; return { id: b.id, name: n, label: n + (day ? " (saved " + day + ")" : twice(n) ? " (" + (i + 1) + ")" : "") }; }) };
  }
  var b = find(l.id);
  return b && gsxSavedGun(b) === gun ? { id: b.id, name: nm(b), pin: !!l.pin, exact: b.code === code } : null;
}
// "“Deer rifle” and “Dad's rifle”"
function gsxAmbNames(amb) { return gsxAndList(amb.map(function (b) { return "“" + b.name + "”"; })); }
// After a press that takes away the control that was pressed, focus goes to the first of these ids on the page once
// the page has drawn the change (within 2 seconds).
var gsxFocusNext = null;
function gsxFocusAfter(ids) { gsxFocusNext = ids && ids.length ? { ids: ids, t: Date.now() } : null; }
function gsxUseFocusAfter() {
  var R = gsxR();
  R.useEffect(function () {
    var f = gsxFocusNext;
    if (!f) return;
    if (Date.now() - f.t > 2000) { gsxFocusNext = null; return; }
    for (var i = 0; i < f.ids.length; i++) {
      var el = document.getElementById(f.ids[i]);
      if (el && el.getClientRects().length) { gsxFocusNext = null; try { el.focus(); } catch (e) {} return; }
    }
  });
}
// Asks which saved build the build on screen is, when it is the same as two or more of them.
// props: id, amb (gsxSavedOnScreen's list), title, text, focus (ids to move focus to once one is picked), style
function GsxLinkPick(props) {
  return gsxH("div", { id: props.id, className: "gsx-item", style: props.style || { marginTop: "8px" } },
    gsxH("span", { className: "gsx-lvl-note" }, gsxIcon("info", 15)),
    gsxH("div", { style: { minWidth: 0 } },
      props.title ? gsxH("p", { className: "gsx-v", style: { fontWeight: 600 } }, props.title) : null,
      gsxH("p", { className: "gsx-d" }, props.text),
      gsxH("div", { className: "gsx-own-btns", role: "group", "aria-label": "Your saved builds", style: { marginTop: "6px" } }, props.amb.map(function (b) {
        return gsxH("button", { key: b.id, type: "button", className: "gsx-btn", onClick: function () { gsxFocusAfter(props.focus); gsxLinkChoose(b.id); } }, b.label || b.name);
      }))));
}

// ---------- what SAAMI says about each chamber
// also: cartridges SAAMI lists as generally safe to fire in this chamber; never: combinations SAAMI calls unsafe;
// note: SAAMI cautions. [text, source key, detail]
var GSX_AMMO_RULES = {
  "556nato": { also: [[".223 Remington", "saamiFaq", "SAAMI says .223 Remington is safe in a 5.56 military-specification chamber. Some 5.56 chambers are not built to that specification, so check the owner's manual."]] },
  "223rem": { never: [["5.56x45mm NATO", "saamiFaq", "SAAMI calls 5.56 NATO unsafe in a barrel marked .223 Remington: the shorter throat can raise pressure."]] },
  "223wylde": { note: [["Cartridges", "saamiNames", ".223 Wylde is a chamber design, not a SAAMI cartridge. Fire only what the barrel's maker lists for it."]] },
  "357mag": { also: [[".38 Special, .38 Short Colt and .38 Long Colt", "saamiInter"]] },
  "38spl": { also: [[".38 Short Colt and .38 Long Colt", "saamiInter"]], note: [["+P ammunition", "saamiInter", "SAAMI lists .38 Special +P as a chambering of its own. Use +P only if the maker lists it for this gun."]] },
  "44mag": { also: [[".44 S&W Special", "saamiInter"]] },
  "454": { also: [[".45 Colt", "saamiInter"]] },
  "22lr": { also: [[".22 Short, .22 Long and .22 Long Rifle shot", "saamiInter"]] },
  "22wmr": { also: [[".22 Winchester Rimfire and .22 Remington Special", "saamiInter"]] },
  "300blk": { also: [[".300 Whisper", "saamiInter"]] },
  "308win": { never: [["7.62x51mm NATO military ammunition, unless the maker lists it", "saamiInter", "SAAMI: fire ammunition made to military standards only in firearms marked for it. It can match .308 Winchester's size but run at higher pressure."]] },
  "762nato": { note: [[".308 Winchester", "saamiInter", "SAAMI warns that some military rifles have headspace too long for commercial .308 Winchester cartridges. Check the owner's manual."]] },
  "12ga": { never: [["16, 20 or 28 gauge shells", "saamiInter", "SAAMI: different gauges are never interchangeable. A 20 gauge shell can slide into a 12 gauge barrel and stick in the forcing cone, and a 12 gauge shell loaded behind it can burst the barrel (the \"12/20 burst\")."]],
    note: [["Shell length", "saamiInter", "Shorter shells are fine in a longer chamber of the same gauge, never longer shells in a shorter chamber. The chamber length is marked on the barrel."]] },
  "20ga": { never: [["12, 16 or 28 gauge shells", "saamiInter", "SAAMI: different gauges are never interchangeable, and it names 28 gauge shells in a 20 gauge gun as a known hazard."]],
    note: [["Shell length", "saamiInter", "Shorter shells are fine in a longer chamber of the same gauge, never longer shells in a shorter chamber. The chamber length is marked on the barrel."]] }
};
// Mixes across saved builds that SAAMI's documents warn about. a = this chamber, b = a chamber elsewhere in the garage.
var GSX_MIXES = [
  { a: ["556nato", "223rem", "223wylde"], b: ["300blk"], lvl: "bad", t: ".300 BLK and 5.56 rounds are easy to mix up", d: ".300 BLK uses the same magazines as 5.56, but its bullet is .30 caliber and a 5.56 bore is .22 caliber. SAAMI warns that a round that fits a chamber is not safe because it fits. Keep the two apart and mark the magazines.", src: ["saamiNames"] },
  { a: ["300blk"], b: ["556nato", "223rem", "223wylde"], lvl: "bad", t: ".300 BLK and 5.56 rounds are easy to mix up", d: ".300 BLK uses the same magazines as 5.56, but its bullet is .30 caliber and a 5.56 bore is .22 caliber. SAAMI warns that a round that fits a chamber is not safe because it fits. Keep the two apart and mark the magazines.", src: ["saamiNames"] },
  { a: ["12ga"], b: ["20ga"], lvl: "bad", t: "12 and 20 gauge in the same house", d: "SAAMI's 12/20 burst: a 20 gauge shell can drop into a 12 gauge barrel and stick, and the next 12 gauge shell fired behind it can burst the barrel. Keep the shells in separate places.", src: ["saamiInter"] },
  { a: ["20ga"], b: ["12ga"], lvl: "bad", t: "12 and 20 gauge in the same house", d: "SAAMI's 12/20 burst: a 20 gauge shell can drop into a 12 gauge barrel and stick, and the next 12 gauge shell fired behind it can burst the barrel. Keep the shells in separate places.", src: ["saamiInter"] },
  { a: ["223rem"], b: ["556nato"], lvl: "warn", t: "5.56 NATO ammunition is not for this .223 Remington gun", d: "SAAMI calls 5.56 NATO unsafe in a barrel marked .223 Remington, so ammunition bought for your 5.56 gun should not go in this one.", src: ["saamiFaq"] },
  { a: ["556nato"], b: ["223rem"], lvl: "warn", t: "Your .223 Remington gun cannot share this gun's 5.56 ammunition", d: "SAAMI calls 5.56 NATO unsafe in a barrel marked .223 Remington. .223 Remington is fine in a 5.56 military-specification chamber.", src: ["saamiFaq"] },
  { a: ["38spl"], b: ["357mag"], lvl: "warn", t: ".357 Magnum ammunition is not for this .38 Special", d: "SAAMI lists .38 Special as generally safe in .357 Magnum guns, but not .357 Magnum in .38 Special guns.", src: ["saamiInter"] },
  { a: ["45colt"], b: ["454"], lvl: "warn", t: ".454 Casull ammunition is not for this .45 Colt", d: "SAAMI lists .45 Colt as generally safe in .454 Casull guns, but not the reverse.", src: ["saamiInter"] },
  { a: ["308win"], b: ["762nato"], lvl: "warn", t: "Military 7.62 NATO ammunition and this .308 Winchester", d: "SAAMI: fire ammunition made to military standards only in firearms marked for it.", src: ["saamiInter"] }
];
// Chambers across saved builds plus the current one.
function gsxHousehold(curKey, curCode) {
  var list = gsxSavedBuilds(), keys = {}, n = 0;
  list.forEach(function (b) {
    if (curCode && b.code === curCode) return;
    var k = gsxCodeCart(b); if (!k) return;
    (keys[k] = keys[k] || []).push(b.name || "Saved build"); n++;
  });
  var mixes = [];
  if (curKey) GSX_MIXES.forEach(function (m) {
    if (m.a.indexOf(curKey) < 0) return;
    var who = []; m.b.forEach(function (k) { (keys[k] || []).forEach(function (nm) { who.push(nm); }); });
    if (who.length) mixes.push({ m: m, who: who });
  });
  return { keys: keys, saved: list.length, counted: n, mixes: mixes };
}

// ---------- 2) speed, energy and recoil
// 5.56 NATO loses speed faster in short barrels than the 28 fps/in average: offsets from the 20 in figure,
// from the SS109/M855 barrel-length table cited by Wikipedia (10.6, 14.2, 16.5 and 20.0 in).
var GSX_556_CURVE = [[10.6, -414], [14.2, -186], [16.5, -98], [20, 0]];
function gsxCurveOff(c, x) {
  var a = c[0], b, i;
  if (x <= a[0]) { b = c[1]; return a[1] + (x - a[0]) * (b[1] - a[1]) / (b[0] - a[0]); }
  for (i = 1; i < c.length; i++) { b = c[i]; if (x <= b[0]) return a[1] + (x - a[0]) * (b[1] - a[1]) / (b[0] - a[0]); a = b; }
  return null;
}
// Muzzle velocity estimate for load L of cartridge key at barrel length bbl (inches).
// how: same | k (fps per inch) | curve | carbine (published long-barrel gain) | between | none (no sourced figure)
function gsxVelAt(key, L, bbl) {
  var c = gsxCart(gsxBalCart(key));
  if (!c || !L) return null;
  if (L.bbl == null || bbl == null || !isFinite(bbl)) return { v: L.v, how: "none", src: [L.vSrc] };
  var d = bbl - L.bbl, v, src = [L.vSrc];
  if (Math.abs(d) < 0.05) return { v: L.v, how: "same", src: src };
  if (gsxBalCart(key) === "556nato" && L.bbl === 20) {
    var off = gsxCurveOff(GSX_556_CURVE, bbl);
    v = off != null ? L.v + off : L.v + c.k * d;
    return { v: v, how: off != null ? "curve" : "k", src: src.concat([c.kSrc]) };
  }
  if (c.kind === "pistol") {
    var reach = 2; // the fps-per-inch figure is for handgun lengths, so it is used up to 2 in past the test barrel
    var vk = c.k ? L.v + c.k * Math.min(d, reach) : null;
    if (d < 0) return c.k ? { v: L.v + c.k * d, how: "k", src: src.concat([c.kSrc]) } : { v: L.v, how: "none", src: src };
    if (c.long && bbl >= c.long.len - 0.25) return { v: L.v + c.long.gain, how: "carbine", src: src.concat([c.long.src]) };
    if (d <= reach) return c.k ? { v: vk, how: "k", src: src.concat([c.kSrc]) } : { v: L.v, how: "none", src: src };
    if (c.long) {
      var x0 = L.bbl + (c.k ? reach : 0), v0 = c.k ? vk : L.v, v1 = L.v + c.long.gain;
      var u = Math.max(0, Math.min(1, (bbl - x0) / (c.long.len - x0)));
      return { v: v0 + (v1 - v0) * u, how: "between", src: src.concat([c.kSrc, c.long.src].filter(Boolean)) };
    }
    return c.k ? { v: vk, how: "k", src: src.concat([c.kSrc]) } : { v: L.v, how: "none", src: src };
  }
  if (c.k) return { v: Math.max(L.v * 0.5, L.v + c.k * d), how: "k", src: src.concat([c.kSrc]) };
  return { v: L.v, how: "none", src: src };
}
// Free recoil energy (ft-lb), scaled from a published row: energy goes with momentum squared over gun weight
// (SAAMI's recoil formula). Bullet weight and speed are scaled together, which is an approximation.
function gsxRecoil(key, L, v, gunLb) {
  var c = gsxCart(gsxBalCart(key));
  if (!c || !c.rc || !L || !v || !gunLb) return null;
  var r = c.rc, mom = (L.w * v) / (r.w * r.v);
  return { e: r.e * mom * mom * (r.lb / gunLb), ref: r };
}
// Recoil for scale: the nearest familiar cartridges below and above the build's figure, from the published rows
// already on file (Chuck Hawks' rifle and handgun tables), each with the gun weight its row is for. The build's
// own cartridge is left out, and so is a cartridge whose row is the one the build's figure is scaled from (5.56
// NATO borrows the .223 Remington row). Handguns are only compared with handguns.
var GSX_RC_SCALE = { long: ["22lr", "223rem", "243win", "3030", "308win", "3006", "300wm"], hand: ["380", "9mm", "45acp", "357mag", "44mag"] };
function gsxRecoilScale(key, e, hand) {
  if (!(e > 0)) return null;
  var own = gsxBalCart(key), mine = (GSX_CARTS[own] || {}).rc, lo = null, hi = null;
  GSX_RC_SCALE[hand ? "hand" : "long"].forEach(function (k) {
    var c = GSX_CARTS[k], r = c && c.rc; if (!r || k === own) return;
    if (mine && mine.w === r.w && mine.v === r.v && mine.lb === r.lb && mine.e === r.e) return;
    var x = { k: k, n: c.n, e: r.e, lb: r.lb, src: r.src };
    if (x.e <= e && (!lo || x.e > lo.e)) lo = x;
    if (x.e > e && (!hi || x.e < hi.e)) hi = x;
  });
  return lo || hi ? { lo: lo, hi: hi, hand: !!hand } : null;
}
function gsxRecoilScaleTxt(sc) {
  var one = function (x) { return "a " + x.n + " in " + gsxAn(x.lb) + " " + x.lb + " lb " + (sc.hand ? "handgun" : "rifle") + " is " + x.e + " ft-lb"; };
  return "For scale, in Chuck Hawks' recoil tables " + [sc.lo, sc.hi].filter(Boolean).map(one).join(" and ") + ".";
}
function gsxBarrelIn(def, build, fa) {
  var bar = gsxOpt(def, build, "barrel") || gsxOpt(def, build, "barrels"), l = bar ? gsxLen(bar) : null;
  if (l == null && fa) l = fa.barrelLengthIn || fa.barrel || null;
  return l;
}
function gsxDefaultLoad(key, def) {
  var c = gsxCart(gsxBalCart(key)); if (!c || !c.loads.length) return null;
  if (key === "300blk") return c.loads[0];
  return c.loads[0];
}

// ---------- recall check
function gsxRecallsFor(fa) { return fa ? GSX_RECALLS.filter(function (n) { return (n.ids || []).indexOf(fa.id) >= 0; }) : []; }
function gsxRecallMk(fa) { return fa ? GSX_RECALL_MK[fa.brand] || null : null; }

function GsxRecallBanner(props) {
  gsxOwnStyle();
  var fa = cr(props.build.firearmId), list = gsxRecallsFor(fa);
  if (!list.length) return null;
  return gsxH("section", { "aria-label": "Maker safety notices" },
    gsxH(uh, null, "Maker safety notice"),
    list.map(function (n) { return gsxH(GsxRecallCard, { key: n.id, n: n, fa: fa }); }),
    gsxH("p", { className: "gsx-own-note", style: { marginTop: "6px" } }, "Most notices cover only some serial numbers or build dates, so this does not mean your gun is affected. The maker's page is the final word; Gunsemble last read these on " + GSX_OWN_CHECKED + "."),
    gsxOwnSrcs(["cpsa"]));
}
function GsxRecallCard(props) {
  var n = props.n, fa = props.fa, d = gsxDateNice(n.d);
  return gsxH("div", { className: "gsx-own-alert", role: "note" },
    gsxH("h3", null, gsxIcon("warn", 16), gsxH("span", null, n.t)),
    gsxH("p", { className: "gsx-d", style: { marginTop: "4px" } }, gsxH("span", { className: "gsx-own-pill" }, n.k), (n.mk || fa.brand) + (d ? " · " + d : " · date not given on the maker's page")),
    gsxH("p", { className: "gsx-v", style: { marginTop: "6px" } }, gsxH("span", { className: "gsx-k" }, "What can go wrong "), n.p),
    gsxH("p", { className: "gsx-v", style: { marginTop: "4px" } }, gsxH("span", { className: "gsx-k" }, "What the maker asks "), n.a),
    n.r ? gsxH("p", { className: "gsx-d", style: { marginTop: "4px" } }, "Covers: " + n.r) : gsxH("p", { className: "gsx-d", style: { marginTop: "4px" } }, "The maker gives no serial range: check your serial number on its page."),
    n.note ? gsxH("p", { className: "gsx-own-note", style: { marginTop: "4px" } }, n.note) : null,
    !n.v ? gsxH("p", { className: "gsx-own-note", style: { marginTop: "4px", color: "#f5b942" } }, "Gunsemble could not read the maker's own page for this one, so the details come from a news report of the notice.") : null,
    gsxH("div", { className: "gsx-own-btns" },
      n.u ? gsxH("a", { className: "gsx-btn p", href: n.u, target: "_blank", rel: "noopener noreferrer" }, "Check your serial on the maker's page") : null,
      n.u2 ? gsxH("a", { className: "gsx-btn", href: n.u2, target: "_blank", rel: "noopener noreferrer" }, "Second source") : null));
}
// One line for the ammo section and the owner file when no notice matches.
function gsxRecallLine(fa) {
  if (!fa) return null;
  var list = gsxRecallsFor(fa), mk = gsxRecallMk(fa);
  if (list.length) return { lvl: "bad", t: list.length + " maker safety notice" + (list.length > 1 ? "s" : "") + " on file for the " + fa.model + ". See the top of this summary." };
  if (mk && mk[0] === "read") {
    var age = gsxDaysSince(GSX_OWN_CHECKED_ISO);
    if (age != null && age > 31) return { lvl: "info", t: "No maker safety notices were on file for the " + fa.model + " when Gunsemble last read " + fa.brand + "'s recall page, on " + GSX_OWN_CHECKED + " (" + gsxAgo(age) + "). Check " + fa.brand + "'s page for anything newer.", u: mk[1] };
    return { lvl: "ok", t: "No maker safety notices on file for the " + fa.model + ". " + fa.brand + "'s recall page was read on " + GSX_OWN_CHECKED + ".", u: mk[1] };
  }
  if (mk) return { lvl: "info", t: "No notice on file for the " + fa.model + ", but Gunsemble has read only some of " + fa.brand + "'s notices. Check " + fa.brand + "'s website too.", u: mk[1] };
  return { lvl: "info", t: "Gunsemble has not read " + fa.brand + "'s safety notices yet. Check " + fa.brand + "'s website for recalls." };
}

// ---------- the summary section: ammo check + performance
function GsxAmmo(props) {
  var R = gsxR(); gsxOwnStyle();
  var def = props.def, build = props.build, wt = props.wt;
  var st = gsxStore(), picks = st(function (s) { return s.cartPick; }), loadSel = st(function (s) { return s.ammoLoad; });
  st(function (s) { return s.zeroRev; }); // the zero on record is read again when it is recorded or removed
  gsxZdWatch();
  // rm: the place (gun and saved build) whose record was just removed from the row below (gone), or could not be
  // (fail); a move that did nothing is "<place>|move" and gsxZdMove's answer (0 or -1), one that worked (moved) is
  // "<place>|" and its answer (1 or 2). ask: Remove was pressed once for the record "<place>|<its gsxZdSig>" and the
  // owner is being asked to press again; kept: "Keep the record" was pressed there.
  var _zr = R.useState({ gone: null, fail: null }), rm = _zr[0], setRm = _zr[1];
  // after a record is moved here from the row's own button, focus goes to the Remove button that takes its place
  var zdFocus = R.useRef(false);
  R.useEffect(function () { if (!zdFocus.current) return; zdFocus.current = false; try { var b = document.getElementById("gsx-zd-sum-rm"); if (b) b.focus(); } catch (e) {} });
  gsxUseFocusAfter();
  var saved = typeof Sf !== "undefined" ? Sf(function (s) { return s.builds; }) : null;
  var _h = R.useState(false), showHow = _h[0], setShowHow = _h[1];
  var ch = R.useMemo(function () { try { return gsxChamber(def, build); } catch (e) { return null; } }, [def, build, picks]);
  var code = R.useMemo(function () { try { return ue.getState().code(); } catch (e) { return null; } }, [def, build]);
  var hh = R.useMemo(function () { return gsxHousehold(ch && ch.key, code); }, [ch, code, saved]);
  if (!ch) return null;
  var fa = ch.fa || cr(build.firearmId), c = gsxCart(ch.key), bc = gsxCart(gsxBalCart(ch.key));
  var rules = (ch.key && GSX_AMMO_RULES[ch.key]) || {};
  var loads = bc ? bc.loads : [];
  // the load picked for this gun in this visit, else the one kept for it on the device, else the first one listed
  var byLoad = function (id) { return id ? loads.find(function (l) { return l.id === id; }) : null; };
  var gunKey = build.firearmId || def.id;
  var L = (ch.key ? byLoad(loadSel && loadSel.gun === gunKey && loadSel.cart === ch.key ? loadSel.id : null) || byLoad(gsxZeroKeptLoad(gunKey, ch.key)) : null) || loads[0] || null;
  var bbl = gsxBarrelIn(def, build, fa);
  var vel = L ? gsxVelAt(ch.key, L, bbl) : null;
  var gunOz = wt ? wt.loaded || wt.total : null, gunLb = gunOz ? gunOz / 16 : null;
  var rec = vel && gunLb ? gsxRecoil(ch.key, L, vel.v, gunLb) : null;
  var facRec = vel && wt && wt.basis === "factory" && wt.factoryOz && Math.abs(wt.delta) > 0.5 ? gsxRecoil(ch.key, L, vel.v, (wt.factoryOz + (wt.loaded ? wt.loaded - wt.total : 0)) / 16) : null;
  var srcKeys = [];
  var from = ch.from === "barrel" ? "from the barrel on this build: " + ((ch.part.brand && !/^factory$/i.test(ch.part.brand) ? ch.part.brand + " " : "") + ch.part.name).replace(/[.\s]+$/, "")
    : ch.from === "listing" ? "from the " + gsxFaName(fa) + " listing"
    : ch.from === "name" ? "from the " + gsxFaName(fa) + " listing's name"
    : ch.from === "owner" ? "you picked this; match it to your barrel's marking"
    : ch.from === "platform" ? "Gunsemble's " + (def.name || def.id) + " parts are built for it" : "";
  var setPick = function (k) { gsxSetPick((fa && fa.id) || def.id, k); };
  var cmA = gsxSpecMeta(fa), confirmCart = ch.from === "confirm" || (ch.from === "owner" && cmA && cmA.c);
  var lens = [];
  var bslot = def.slots.find(function (s) { return s.id === "barrel" || s.id === "barrels"; });
  if (bslot && L && vel) {
    // only barrels for this cartridge (an AR barrel that names no cartridge is a 5.56/.223 barrel)
    var fam = function (k) { return k === "223rem" || k === "223wylde" || k === "556nato" ? "556" : k === "762nato" || k === "308win" ? "308" : k; };
    var same = function (o) { var k2 = o.p && o.p.cal === "300blk" ? "300blk" : gsxStrCart(o.name); return k2 ? fam(k2) === fam(ch.key) : !(def.id === "ar15" && ch.key === "300blk"); };
    bslot.options.forEach(function (o) { var l = gsxLen(o); if (l != null && lens.indexOf(l) < 0 && same(o)) lens.push(l); });
    lens.sort(function (a, b) { return a - b; });
    if (lens.length > 6) { var keep = [lens[0], lens[lens.length - 1]], step = (lens.length - 1) / 5; for (var i = 1; i < 5; i++) keep.push(lens[Math.round(i * step)]); if (bbl != null) keep.push(bbl); lens = lens.filter(function (l) { return keep.indexOf(l) >= 0; }); }
  }
  // a chip only where a published figure moves the speed with length
  lens = lens.filter(function (l) { var x = gsxVelAt(ch.key, L, l); return x && x.how !== "none"; });
  if (vel) srcKeys = srcKeys.concat(vel.src);
  if (L && L.bcSrc) srcKeys.push(L.bcSrc);
  if (L && vel && L.bbl && L.bblSrc) srcKeys.push(L.bblSrc); // the page the test-barrel length comes from, when the speed's own page does not state it
  if (rec) srcKeys.push(rec.ref.src, "saamiRecoil");
  // recoil for scale: familiar cartridges from the published tables, and for rifles the table's own comfort marks
  var hand = !!GSX_PISTOL_PLAT[def.id], scale = rec ? gsxRecoilScale(ch.key, rec.e, hand) : null;
  var comfort = !!scale && !hand && bc.kind !== "shotgun" && rec.e >= 8; // from first-deer-rifle recoil up; noise for a .22 or a .223
  if (scale) [scale.lo, scale.hi].forEach(function (x) { if (x) srcKeys.push(x.src); });
  if (comfort) srcKeys.push("hawksRifle");
  // a bullet path needs a ballistic coefficient: without one there is no zero card to open
  var anyBc = loads.some(function (l) { return !!l.bc; });
  var howTxt = !vel ? null : vel.how === "same" ? "the maker's figure from a barrel this length" : vel.how === "k" ? "about " + bc.k + " fps per inch from the " + L.bbl + " in test barrel" : vel.how === "curve" ? "a published 5.56 barrel-length table, from the " + L.bbl + " in figure" : vel.how === "carbine" ? "the published " + bc.long.len + " in carbine figure" : vel.how === "between" ? "between the published handgun and " + bc.long.len + " in carbine figures" : "no sourced figure for barrel length, so this is the " + (L.bbl ? L.bbl + " in test-barrel" : "maker's") + " speed";
  var rl = gsxRecallLine(fa), beadOnly = gsxBeadOnly(def, build);
  // The zero on record for this gun against the build on screen. The row is there wherever a record exists, also
  // on a build the zero card cannot be opened for (a bead only, no cartridge picked): there it offers Remove, so a
  // record is never out of reach. diff is null when there is no load to compare.
  var canCard = !!(L && vel && !beadOnly && anyBc), zdS = null;
  // zdW: where this build's record is kept; zdLoose: the record shared by the gun's unsaved builds, while the saved
  // build on screen has none of its own (it can be moved to the saved build); zdAmb: the build is the same as two or
  // more saved builds, none picked, and one of them keeps a record; zdKey names the place for messages
  var zdW = null, zdLoose = null, zdAmb = false;
  try {
    zdW = gsxZdWhere(def, build);
    var zd0 = gsxZdAt(zdW), zdN = zd0 && L ? gsxZdNow(def, build, ch.key, L) : null;
    if (zd0) zdS = { zd: zd0, now: zdN, diff: zdN ? gsxZdDiff(zd0, zdN) : null };
    else if (zdW.bid && !gsxZdbHeld(zdW.bid, zdW.gun)) zdLoose = gsxZdOf(zdW.gun);
    zdAmb = !!zdW.amb && zdW.amb.some(function (b) { return !!gsxZdbOf(b.id, zdW.gun); });
  } catch (e) { zdS = null; }
  var zdKey = zdW ? zdW.gun + "|" + (zdW.bid || (zdW.amb ? "amb" : "")) : gunKey, zdName = fa ? gsxFaName(fa) : null, zdPlat = gsxMidName(def.name || def.id);
  var zdShared = gsxZdShared(zdName, zdPlat);
  var zdBad = !!zdS && !!zdS.diff && zdS.diff.length > 0;
  if (zdBad && !beadOnly) srcKeys.push.apply(srcKeys, gsxZdSrcs(zdS.diff));
  // the row stays after Remove, so the button that was pressed keeps keyboard focus
  var zdGone = !zdS && !canCard && rm.gone === zdKey;
  if (zdGone) zdLoose = null;
  var zdNoSight = !!zdS && zdS.zd.hold.some(function (e) { return e.k === "sight" && e.id === "none"; });
  // the question is for the record it was asked about: one changed or removed since (another tab) ends it
  var zdAsk = zdS ? zdKey + "|" + gsxZdSig(zdS.zd) : null, zdAsking = !!zdAsk && rm.ask === zdAsk && !canCard;
  var zdParts = zdS && zdS.now ? gsxZdFollows(zdS.now.hold, zdS.zd.hold) : [];
  return gsxH("section", { "aria-label": "Ammo and performance" },
    gsxH(uh, null, "Ammo and performance"),
    gsxH("div", { className: "gsx-card", style: { padding: "12px" } },
      gsxH("p", { className: "gsx-k" }, "Chambered for"),
      ch.key ? gsxH("p", { className: "gsx-v", style: { fontSize: "15px", fontWeight: 600 } }, c.n) : gsxH("p", { className: "gsx-v" }, ch.from === "confirm" ? "Depends on which version you have" : ch.fa ? "Not recorded for this listing" : "Not set for this build"),
      ch.key ? gsxH("p", { className: "gsx-d" }, from + ".") : null,
      confirmCart ? gsxH(GsxCartConfirm, { fa: fa, cur: ch.key }) : null,
      ch.from === "unknown" || ch.from === "owner" || ch.from === "confirm" ? gsxH("div", { style: { marginTop: "8px" } },
        gsxH("label", { className: "gsx-d gsx-own-lbl", htmlFor: "gsx-cart-pick" }, confirmCart ? "Not listed above? Pick the cartridge marked on your barrel:" : "Pick the cartridge marked on your barrel or slide to see speed, recoil and a zero card:"),
        gsxH("select", { id: "gsx-cart-pick", className: "gsx-sel", value: ch.key || "", onChange: function (e) { setPick(e.target.value); } },
          gsxH("option", { value: "" }, "Choose a cartridge"),
          gsxCartKeys().map(function (k) { return gsxH("option", { key: k, value: k }, gsxCart(k).n); }))) : null,
      ch.key ? gsxH("div", { className: "gsx-own-list" },
        gsxH("div", { className: "gsx-item" }, gsxIcon("ok", 15), gsxH("div", null, gsxH("p", { className: "gsx-v" }, "Fire only " + c.n + (c.aka && c.aka.length ? " (" + c.aka.slice(0, 2).join(", ") + ")" : "") + " or what the maker's manual lists."), gsxH("p", { className: "gsx-d" }, "SAAMI: match the headstamp on the case to the marking on the barrel. A round that fits is not safe because it fits."))),
        (rules.also || []).map(function (r, i) { srcKeys.push(r[1]); return gsxH("div", { key: "a" + i, className: "gsx-item" }, gsxIcon("ok", 15), gsxH("div", null, gsxH("p", { className: "gsx-v" }, "Also fires: " + r[0]), gsxH("p", { className: "gsx-d" }, r[2] || "SAAMI lists this as generally safe in this chamber."))); }),
        (rules.never || []).map(function (r, i) { srcKeys.push(r[1]); return gsxH("div", { key: "n" + i, className: "gsx-item bad" }, gsxH("span", { className: "gsx-lvl-bad" }, gsxIcon("bad", 15)), gsxH("div", null, gsxH("p", { className: "gsx-v" }, "Never: " + r[0]), gsxH("p", { className: "gsx-d" }, r[2]))); }),
        (rules.note || []).map(function (r, i) { srcKeys.push(r[1]); return gsxH("div", { key: "o" + i, className: "gsx-item warn" }, gsxH("span", { className: "gsx-lvl-warn" }, gsxIcon("warn", 15)), gsxH("div", null, gsxH("p", { className: "gsx-v" }, r[0]), gsxH("p", { className: "gsx-d" }, r[2]))); })) : null,
      ch.key ? gsxH(GsxHousehold, { hh: hh, cur: ch.key, srcKeys: srcKeys }) : null,
      L && vel ? gsxH("div", { style: { marginTop: "12px" } },
        gsxH("label", { className: "gsx-k gsx-own-lbl", htmlFor: "gsx-load" }, "Load"),
        gsxH("select", { id: "gsx-load", className: "gsx-sel", value: L.id, onChange: function (e) {
          var id = e.target.value; gsxLoadPickSet(gunKey, ch.key, id);
          gsxZeroEdit(gunKey, function (r) { if (id !== loads[0].id) r.load[ch.key] = id; else delete r.load[ch.key]; });
        } }, loads.map(function (l) { return gsxH("option", { key: l.id, value: l.id }, l.l + " · " + gsxN0(l.v) + " fps" + (l.bbl ? " from " + l.bbl + " in" : "")); })),
        gsxH("div", { className: "gsx-own-grid" },
          gsxH("div", { className: "gsx-own-stat" }, gsxH("b", null, gsxN0(vel.v)), gsxH("span", null, vel.how === "none" && L.bbl ? "fps from the " + L.bbl + " in test barrel" : vel.how === "none" ? "fps, the maker's figure (test barrel not stated)" : "fps at this " + (bbl != null ? gsxN1(bbl).replace(/\.0$/, "") + " in " : "") + "barrel (est.)")),
          gsxH("div", { className: "gsx-own-stat" }, gsxH("b", null, gsxN0(gsxEnergy(L.w, vel.v))), gsxH("span", null, "ft-lb at the muzzle")),
          gsxH("div", { className: "gsx-own-stat" }, gsxH("b", null, rec ? gsxN1(rec.e) : "\u2014"), gsxH("span", null, rec ? "ft-lb free recoil at " + gsxN1(gunLb) + " lb" + (wt && wt.loaded ? " loaded" : "") : "no published recoil figure"))),
        facRec ? gsxH("p", { className: "gsx-d", style: { marginTop: "6px" } }, "At the factory weight it would be about " + gsxN1(facRec.e) + " ft-lb: your parts " + (rec.e < facRec.e ? "take off " : "add ") + gsxN0(Math.abs(100 * (rec.e - facRec.e) / facRec.e)) + "% of the recoil.") : null,
        scale ? gsxH("p", { className: "gsx-d", style: { marginTop: "6px" } }, gsxRecoilScaleTxt(scale) + (comfort ? " The rifle table's own text says about 15 ft-lb is probably the most that most shooters are reasonably comfortable with, and that over 20 ft-lb gives most shooters a serious flinch." : "")) : null,
        vel.how === "none" && L.bbl && bbl != null && bbl < L.bbl - 1 ? gsxH("p", { className: "gsx-d", style: { marginTop: "6px" } }, "No published speed-per-inch figure for this cartridge, so this is the " + L.bbl + " in test-barrel speed. This barrel is " + gsxN1(L.bbl - bbl).replace(/\.0$/, "") + " in shorter, so expect less.") : null,
        lens.length > 1 ? gsxH("div", { style: { marginTop: "8px" } },
          gsxH("p", { className: "gsx-own-k2" }, "Speed by barrel length (barrels offered here)"),
          gsxH("div", { className: "gsx-chips" }, lens.map(function (l) { var x = gsxVelAt(ch.key, L, l), cur = bbl != null && Math.abs(l - bbl) < 0.01; return gsxH("span", { key: l, className: "gsx-chip", "aria-current": cur ? "true" : undefined, style: { cursor: "default" } }, gsxN1(l).replace(/\.0$/, "") + " in: ", gsxH("span", { className: "gsx-num" }, gsxN0(x && x.v))); }))) : null,
        gsxH("button", { type: "button", className: "gsx-btn ghost", style: { marginTop: "6px", width: "100%", justifyContent: "space-between" }, "aria-expanded": showHow, onClick: function () { setShowHow(!showHow); } }, gsxH("span", null, "How these numbers are worked out"), gsxH("span", { "aria-hidden": "true" }, showHow ? "\u25b4" : "\u25be")),
        showHow ? gsxH("div", { className: "gsx-own-note", style: { padding: "0 4px" } },
          gsxH("p", null, "Speed: " + gsxN0(L.v) + " fps is the published figure" + (L.bbl ? " from a " + L.bbl + " in test barrel" + (L.vent ? " (vented, as revolver makers test)" : "") : "") + (L.vSrc === "saamiRifle" ? " (SAAMI's nominal speed, measured 15 ft from the muzzle)" : "") + ". For this barrel: " + howTxt + ". Real guns vary by 50 fps or more, so a chronograph beats any estimate."),
          gsxH("p", { style: { marginTop: "4px" } }, "Energy: bullet weight times speed squared, divided by 450,437."),
          rec ? gsxH("p", { style: { marginTop: "4px" } }, "Recoil: scaled from a published figure (" + rec.ref.w + " gr at " + gsxN0(rec.ref.v) + " fps in " + gsxAn(rec.ref.lb) + " " + rec.ref.lb + " lb gun: " + rec.ref.e + " ft-lb" + (rec.ref.row ? ", " + rec.ref.row : "") + (rec.ref.der ? "; the table prints no gun weight, so it is worked out from the table's recoil energy and recoil speed" : "") + ") by momentum squared over gun weight, as in SAAMI's recoil formula. A muzzle brake or suppressor changes felt recoil, which this does not model.") : gsxH("p", { style: { marginTop: "4px" } }, "Recoil: no published free-recoil figure was found for this cartridge, so none is shown.")) : null) : ch.key && !L ? gsxH("p", { className: "gsx-d", style: { marginTop: "10px" } }, "No sourced load data for " + c.n + " yet, so speed and the zero card are not shown.") : null,
      rl ? gsxH("p", { className: "gsx-d gsx-lvl-" + (rl.lvl === "ok" ? "ok" : rl.lvl === "bad" ? "bad" : "info"), style: { marginTop: "10px", display: "flex", gap: "6px", alignItems: "flex-start" } }, gsxIcon(rl.lvl === "ok" ? "ok" : rl.lvl === "bad" ? "bad" : "info", 14), gsxH("span", null, gsxH("span", { style: { color: "#b4bfcd" } }, "Recall check: "), rl.t, rl.u ? gsxH(R.Fragment, null, " ", gsxH("a", { className: "gsx-link", href: rl.u, target: "_blank", rel: "noopener noreferrer" }, "Maker's page")) : null)) : null,
      L && vel && beadOnly ? gsxH("p", { className: "gsx-own-note", style: { marginTop: "10px" } }, "No zero card for a bead: a bead can't be adjusted, so there is no zero to set. Shoot it at paper to see where it hits compared with the bead.") : null,
      L && vel && !beadOnly && !anyBc ? gsxH("p", { className: "gsx-own-note", style: { marginTop: "10px" } }, "No zero card for " + c.n + ": no published ballistic coefficient (the figure for how well a bullet holds its speed) was found for " + (loads.length > 1 ? "these loads" : "this load") + ", so the bullet's path can't be worked out.") : null,
      // Plain information here: the build on screen is often a what-if. The zero card, where the figures are
      // relied on, carries the warning.
      zdAmb && !zdS ? gsxH(GsxLinkPick, { id: "gsx-zd-sum", amb: zdW.amb, style: { marginTop: "10px" }, title: "Which saved build is this?",
        text: "This build is the same as your saved builds " + gsxAmbNames(zdW.amb) + ". Pick the one it is to see its zero record:",
        focus: ["gsx-zd-sum-whose", "gsx-zd-sum-move", "gsx-zd-open", "gsx-own-open"] }) : null,
      zdLoose && !zdS ? gsxH("div", { id: "gsx-zd-sum", className: "gsx-item", style: { marginTop: "10px" } },
        gsxH("span", { className: "gsx-lvl-note" }, gsxIcon("info", 15)),
        gsxH("div", { style: { minWidth: 0 } },
          gsxH("p", { className: "gsx-v" }, "This saved build has no zero record yet"),
          gsxH("p", { className: "gsx-d" }, gsxCap1(zdShared) + " share a zero record: " + zdLoose.d + " yd " + gsxZdWith(zdLoose) + ", " + gsxZdDay(zdLoose),
            zdLoose.am ? gsxH(R.Fragment, null, "; ammunition you zeroed with, as you typed it: ", gsxZdAmNodes(zdLoose, false)) : ", load picked " + gsxStop(zdLoose.ln), " If it is for this gun, " + (canCard ? "open the zero card to move it to “" + zdW.name + "”." : "move it to “" + zdW.name + "”. It then stops showing on unsaved builds.")),
          canCard ? null : gsxH("div", { className: "gsx-own-btns", style: { marginTop: "6px" } },
            gsxH("button", { type: "button", id: "gsx-zd-sum-move", className: "gsx-btn", onClick: function () {
              var r = gsxZdMove(zdW);
              if (r > 0) zdFocus.current = true;
              setRm({ gone: null, fail: r > 0 ? null : zdKey + "|move" + r, moved: r > 0 ? zdKey + "|" + r : null });
            } }, "Move the record to this saved build")),
          canCard ? null : gsxH("p", { id: "gsx-zd-sum-msg", className: "gsx-own-note" + (rm.fail && rm.fail.indexOf(zdKey + "|move") === 0 ? " gsx-lvl-warn" : ""), role: "status" },
            rm.fail === zdKey + "|move-1" ? "Nothing was moved: “" + zdW.name + "” already has a zero record." : rm.fail === zdKey + "|move0" ? "Nothing was moved. This browser is not letting Gunsemble save the change." : ""))) : null,
      zdS || zdGone ? gsxH("div", { id: "gsx-zd-sum", className: "gsx-item", style: { marginTop: "10px" } },
        gsxH("span", { className: "gsx-lvl-note" }, gsxIcon("info", 15)),
        gsxH("div", { style: { minWidth: 0 } },
          gsxH("p", { className: "gsx-v" }, zdGone ? "No zero on record" : zdBad ? "This build is not the setup you zeroed with" : "Zero on record: " + gsxZdWhen(zdS.zd)),
          gsxH("p", { className: "gsx-d" }, zdGone ? (zdW && zdW.bid ? "The record for your saved build “" + zdW.name + "” was removed." : "The record shared by " + zdShared + " was removed.")
            : !zdS.diff ? "Gunsemble cannot compare this build with it" + (ch.key ? " because it has no load data for " + c.n + "." : " until a cartridge is picked above.")
            : zdBad ? "Not the same: " + zdS.diff.map(function (x) { return String(x.l).toLowerCase(); }).join(", ") + "." + (beadOnly ? " The sight on this build is a bead, which has no zero to set."
              : " If your gun is set up like this now, shoot a group at a target to check your " + zdS.zd.d + " yd zero before you rely on it." + (canCard ? " The zero card lists each difference." : ""))
            : "Same " + (zdParts.length ? gsxAndList(zdParts) + " on screen as recorded, and the same load picked" : "load picked on screen as recorded") + (zdNoSight ? "; no sight was on the build when you recorded" : "") + ". Gunsemble cannot see the gun itself."),
          // what the owner typed, in their words; never the lot here, right under the gun's recall check
          zdS && zdS.zd.am ? gsxH("p", { className: "gsx-d" }, "Ammunition you zeroed with, as you typed it: ", gsxZdAmNodes(zdS.zd, false)) : null,
          zdS ? gsxH("p", { id: "gsx-zd-sum-whose", tabIndex: -1, className: "gsx-d" }, zdW && zdW.bid
            ? (zdW.pin ? "This record is for your saved build “" + zdW.name + "”." + (zdW.exact ? "" : " The build on screen has changes you have not saved.") : "This build is the same as your saved build “" + zdW.name + "”, so this is that build's record.")
            : gsxCap1(zdShared) + " share this record.") : null,
          canCard ? null : gsxH("div", { className: "gsx-own-btns", style: { marginTop: "6px" } },
            // Remove asks first; the button keeps its place (and focus) as "Remove it", with "Keep the record" beside it
            gsxH("button", { key: "rm", type: "button", id: "gsx-zd-sum-rm", className: "gsx-btn ghost gsx-own-rm", "aria-disabled": zdGone ? "true" : undefined, "aria-describedby": zdAsking ? "gsx-zd-sum-msg" : undefined, onClick: function () {
              if (zdGone || !zdS) return;
              if (!zdAsking) { setRm({ gone: null, fail: null, ask: zdAsk }); return; }
              if (gsxZdDrop(zdW || gunKey)) setRm({ gone: zdKey, fail: null }); else setRm({ gone: null, fail: zdKey });
            } }, zdAsking ? "Remove it" : "Remove this record"),
            zdAsking ? gsxH("button", { key: "keep", type: "button", id: "gsx-zd-sum-keep", className: "gsx-btn ghost", onClick: function () { setRm({ gone: null, fail: null, kept: zdKey }); zdFocus.current = true; } }, "Keep the record") : null),
          canCard ? null : gsxH("p", { id: "gsx-zd-sum-msg", className: "gsx-own-note" + ((rm.fail === zdKey || rm.moved === zdKey + "|2" || zdAsking) && !zdGone ? " gsx-lvl-warn" : ""), role: "status" },
            zdGone ? GSX_ZD_GONE : zdAsking ? "This removes your " + zdS.zd.d + " yd zero shot " + gsxDateNice(zdS.zd.at) + (zdS.zd.am || zdS.zd.lot ? ", with the ammunition you typed for it" : "") + ". Press Remove it to go on."
            : rm.kept === zdKey && zdS ? "Nothing was changed." : rm.fail === zdKey ? "This browser would not let Gunsemble remove the record."
            : rm.moved === zdKey + "|1" && zdW ? "Record moved to “" + zdW.name + "”." : rm.moved === zdKey + "|2" && zdW ? "Record copied to “" + zdW.name + "”. This browser would not let Gunsemble remove the shared one, so unsaved builds still show it." : ""))) : null,
      gsxH("div", { className: "gsx-own-btns" },
        L && vel && !beadOnly && anyBc ? gsxH("button", { type: "button", id: "gsx-zd-open", className: "gsx-btn p", onClick: function () { gsxOpenZero(); } }, gsxIcon("cw", 15), "Zero and holdover card") : null,
        gsxH("button", { type: "button", id: "gsx-own-open", className: "gsx-btn", onClick: function () { gsxStore().getState().open("owner"); } }, "Owner file")),
      gsxOwnSrcs(srcKeys)));
}
function GsxHousehold(props) {
  var hh = props.hh, keys = Object.keys(hh.keys);
  if (!hh.saved) return gsxH("p", { className: "gsx-own-note", style: { marginTop: "8px" } }, "Save your other guns as builds and this check also looks for dangerous ammunition mix-ups between them.");
  return gsxH("div", { style: { marginTop: "10px" } },
    gsxH("p", { className: "gsx-own-k2" }, "Across your saved builds"),
    hh.mixes.length ? hh.mixes.map(function (x, i) { x.m.src.forEach(function (k) { props.srcKeys.push(k); }); return gsxH("div", { key: i, className: "gsx-item " + (x.m.lvl === "bad" ? "bad" : "warn"), style: { marginTop: i ? "6px" : 0 } },
      gsxH("span", { className: x.m.lvl === "bad" ? "gsx-lvl-bad" : "gsx-lvl-warn" }, gsxIcon(x.m.lvl === "bad" ? "bad" : "warn", 15)),
      gsxH("div", null, gsxH("p", { className: "gsx-v", style: { fontWeight: 600 } }, x.m.t), gsxH("p", { className: "gsx-d" }, x.m.d), gsxH("p", { className: "gsx-own-note" }, "Saved: " + x.who.slice(0, 4).join(", ") + (x.who.length > 4 ? " and " + (x.who.length - 4) + " more" : "")))); })
      : gsxH("p", { className: "gsx-d" }, "No risky mixes found between this build and your " + hh.saved + " saved build" + (hh.saved > 1 ? "s" : "") + "."),
    keys.length ? gsxH("p", { className: "gsx-own-note", style: { marginTop: "4px" } }, "Chambers saved: " + keys.map(function (k) { var c = gsxCart(k); return (c ? c.n : k) + (hh.keys[k].length > 1 ? " \u00d7" + hh.keys[k].length : ""); }).join(", ") + ".") : null);
}

// ---------- 3) zero and holdover card
// Rail top above the bore in Gunsemble's 3D models (mm); optics put their centre 39 mm above the rail
// (lower-1/3 height) and rail iron sights sit at 36 mm (see GSX_OWN_SRC.model3d).
var GSX_RAIL_MM = { ar15: 30, bolt: 30, rimfire: 30, pcc: 36, bullpup: 35, shotgun: 27, ak: 35, classic: 30, lever: 26 };
// Iron sights that clamp on the top rail (AR-style flip-ups); other platforms carry their irons on the barrel.
var GSX_RAIL_IRONS = { ar15: 1, bullpup: 1, pcc: 1 };
// A bead (or a bead-type front sight with no rear sight) cannot be adjusted, so there is no zero to set.
function gsxBeadOnly(def, build) {
  if (gsxOpt(def, build, "optic")) return false;
  if (def.id === "breakaction") return true;
  if (def.id !== "shotgun") return false;
  var s = gsxOpt(def, build, "sights"), n = s ? s.name || "" : "";
  return !s || (/bead|big dot/i.test(n) && !/ghost|rifle|shotrail/i.test(n));
}
// The middle of an optic's glass in its part's own frame (mm): where the 3D model puts the optic's centre line.
// null when the part has no glass.
var GSX_GLASS_MID = typeof WeakMap === "function" ? new WeakMap() : null;
function gsxGlassMid(p) {
  try {
    var list = p && p.geo;
    if (!Array.isArray(list)) return null;
    if (GSX_GLASS_MID && GSX_GLASS_MID.has(list)) return GSX_GLASS_MID.get(list);
    var lo = Infinity, hi = -Infinity;
    list.forEach(function (it) {
      var pos = it && it.mat === "glass" && it.geo && it.geo.attributes ? it.geo.attributes.position : null;
      if (!pos || typeof pos.getY !== "function") return;
      for (var i = 0; i < pos.count; i++) { var y = pos.getY(i); if (y < lo) lo = y; if (y > hi) hi = y; }
    });
    var mid = hi >= lo ? (lo + hi) / 2 : null;
    if (GSX_GLASS_MID) GSX_GLASS_MID.set(list, mid);
    return mid;
  } catch (e) { return null; }
}
// Where the 3D model seats this build's optic, read from the part it places (all in mm above the bore): cy is the
// optic's centre line (the part's height plus the middle of its glass), and base is the top of the rail or mount
// under it. A scope held in rings is placed by its own centre line (rings: true), so its base is where its rings
// stand, when the model draws them. null when the model draws no optic for this pick. asm: the assembled build
// (the open build's own when left out; null when def and build are not the open build).
function gsxOpticSeat(def, build, o, asm) {
  try {
    if (!o) return null;
    if (!asm) { var st = ue.getState(); if (st.def !== def || st.build !== build) return null; asm = st.assembly; }
    var parts = (asm && asm.parts) || [], ps = parts.filter(function (p) { return p.slot === "optic" && p.at && isFinite(p.at[1]); });
    var p = ps.filter(function (x) { return x.product && x.product.id === o.id; })[0] || (ps.length === 1 ? ps[0] : null);
    if (!p) return null;
    // A part placed on the bore line carries its height in its own shape (the break-action's rib mount, over two
    // barrels): no seat can be read from it.
    if (!(p.at[1] >= 1)) return null;
    var mid = gsxGlassMid(p);
    if (mid == null) mid = o.p && o.p.kind ? 0 : 39; // no glass to read: a scope sits on its centre line, any other optic 39 mm up
    if (Math.abs(mid) >= 1) return { cy: p.at[1] + mid, base: p.at[1], rings: false };
    var ring = parts.filter(function (x) { return x.key === "rear-ring" && x.at && isFinite(x.at[1]); })[0];
    return { cy: p.at[1] + mid, base: ring && ring.at[1] < p.at[1] ? ring.at[1] : null, rings: true };
  } catch (e) { return null; }
}
// Two published trajectory tables work their figures out for a line of sight 1.5 in above the bore (Chuck Hawks' table:
// "a low mounted telescopic sight of moderate size"; Weatherby's chart: "rifle scopes mounted 1.5 in above bore").
// A bolt, lever or rimfire build with no optic or sights picked yet starts from that figure (table: true), so the
// card lines up with those tables for the same load. Once an optic is picked the card reads where the 3D model
// seats it on this build: the rail or mount under it and, for a scope, its rings. An optic the catalog lists with
// an absolute co-witness mount is taken 36 mm above its rail, whatever stand-in shape the model draws for it.
// The owner's own measurement replaces any of these. src: the sources behind the figure (none for a plain typical
// figure). asm: see gsxOpticSeat.
var GSX_SCOPE_PLAT = { bolt: 1, lever: 1, rimfire: 1 }, GSX_SCOPE_H = 1.5;
function gsxSightH(def, build, asm) {
  var o = gsxOpt(def, build, "optic"), od = o ? gsxOpticFor(o) : null, irons = gsxOpt(def, build, "sights");
  var builtIn = def.id === "ak"; // AK sights are part of the gun, not a separate part here
  var none = !o && !irons && !builtIn ? " This build has no optic or sights yet, so a typical optic height is used." : "";
  var m3 = ["model3d"], tbl = ["hawksTraj", "wbyChart"];
  if (GSX_PISTOL_PLAT[def.id]) return o || !irons ? { h: 0.95, src: m3, how: "pistol optic centre about 24 mm above the bore in the 3D model." + none } : { h: 0.6, src: m3, how: "iron sights about 15 mm above the bore in the 3D model." };
  var rail = GSX_RAIL_MM[def.id];
  if (o || (!irons && !builtIn)) {
    if (!o && GSX_SCOPE_PLAT[def.id]) return { h: GSX_SCOPE_H, table: true, src: tbl, how: "the 1.5 in that Chuck Hawks' and Weatherby's published trajectory tables use for a scoped rifle. This build has no optic or sights yet." };
    var seat = o ? gsxOpticSeat(def, build, o, asm) : null, abs = !!od && od.cw === "abs";
    var under = gsxOpt(def, build, "opticMount") ? "mount top " : "rail top ";
    var scope = !!seat && (seat.rings || (o.tags || []).indexOf("scope") >= 0), pub = scope && GSX_SCOPE_PLAT[def.id];
    if (scope) {
      return { h: seat.cy / 25.4, src: pub ? m3.concat(tbl) : m3, how: (seat.base != null ? under + gsxN2(seat.base / 25.4) + " in above the bore plus " + gsxN2((seat.cy - seat.base) / 25.4) + " in to the centre of this scope in its rings" : "this scope's centre " + gsxN2(seat.cy / 25.4) + " in above the bore in its rings") +
        " (3D model)." + (pub ? " Chuck Hawks' and Weatherby's published trajectory tables use 1.5 in, so this card will not match them exactly." : "") };
    }
    var top = seat ? seat.base : rail;
    if (top == null) return { h: 1.75, src: [], how: "no rail height on file for this model, so this is a typical figure." + none };
    var up = abs ? 36 : seat ? seat.cy - seat.base : 39;
    return { h: (top + up) / 25.4, src: m3, how: under + gsxN2(top / 25.4) + " in above the bore plus " + gsxN2(up / 25.4) + (abs ? " in to an absolute co-witness optic's centre" : " in to the optic centre") + " (3D model)." + none };
  }
  var nm = irons ? irons.name || "" : "";
  if (def.id === "classic") return { h: 34 / 25.4, src: m3, how: "the 3D model's iron-sight line, 34 mm above the bore." };
  if (def.id === "shotgun" && /ghost|shotrail/i.test(nm)) return { h: 29.5 / 25.4, src: m3, how: "ghost-ring front post 29.5 mm above the bore in the 3D model." };
  if (def.id === "shotgun" && /rifle/i.test(nm)) return { h: 25.6 / 25.4, src: m3, how: "rifle-sight front post 25.6 mm above the bore in the 3D model." };
  if (GSX_RAIL_IRONS[def.id] && rail != null) return { h: (rail + 36) / 25.4, src: m3, how: "rail top " + gsxN2(rail / 25.4) + " in above the bore plus 1.42 in to the iron sights (3D model)." };
  return { h: 0.9, src: [], how: "a typical height for iron sights on the barrel, not a measured one." };
}
function gsxZeroClass(key, def, bbl, L) {
  var c = gsxCart(gsxBalCart(key)) || {};
  if (c.kind === "shotgun") return "shot";
  if (GSX_PISTOL_PLAT[def.id] || (c.kind === "pistol" && (bbl == null || bbl < 8))) return "hg";
  if (c.kind === "rimfire") return "rim";
  if (c.kind === "pistol") return "pcc";
  if (/^(556nato|223rem|223wylde|300blk|762x39|545x39)$/.test(key)) return L && L.v < 1200 ? "sub" : "int";
  // A rifle load that is below the speed of sound before 500 yd (the straight-wall deer cartridges, a .30-30
  // round nose) gets a card that stops at 400 yd with closer rows, instead of rows out to 1,000 yd.
  var sub = gsxZeroSubYd(L);
  return sub != null && sub < 500 ? "mid" : "full";
}
// Distance (yd) at which a load's bullet drops below the speed of sound, from its published speed and BC in
// standard air; null when it has no BC or stays above it to 600 yd. Worked out once per load.
var GSX_ZERO_SUB = {};
function gsxZeroSubYd(L) {
  if (!L || !L.bc || !L.v) return null;
  if (L.id in GSX_ZERO_SUB) return GSX_ZERO_SUB[L.id];
  var out = null;
  try {
    var snd = gsxBalAtmos({ altFt: 0, tempF: 59 }).a / GSX_BAL_K.FT;
    var sol = gsxBalSolve({ v0: L.v, bc: L.bc, model: L.m || "G1", wGr: L.w, h: 1.5, zero: 100, maxX: 600, step: 10 });
    if (sol && sol.ok) sol.rows.some(function (r) { if (r.v < snd) { out = r.x; return true; } return false; });
  } catch (e) { out = null; }
  GSX_ZERO_SUB[L.id] = out;
  return out;
}
var GSX_ZERO_SET = {
  hg: { zeros: [10, 15, 25], z: 15, d: [3, 5, 7, 10, 15, 25, 35, 50], max: 60 },
  pcc: { zeros: [25, 50], z: 50, d: [5, 10, 15, 25, 50, 75, 100, 150], max: 160 },
  rim: { zeros: [25, 50, 100], z: 50, d: [5, 10, 25, 50, 75, 100, 125, 150], max: 160 },
  shot: { zeros: [25, 50, 100], z: 50, d: [10, 25, 50, 75, 100, 125, 150], max: 160 },
  sub: { zeros: [25, 50, 100], z: 50, d: [5, 10, 25, 50, 75, 100, 150, 200], max: 210 },
  int: { zeros: [25, 36, 50, 100, 200], z: 50, d: [5, 10, 25, 50, 100, 150, 200, 250, 300, 400, 500], max: 520 },
  mid: { zeros: [50, 100, 150, 200], z: 100, d: [25, 50, 75, 100, 125, 150, 200, 250, 300, 400], max: 420 },
  full: { zeros: [100, 200], z: 100, d: [25, 50, 100, 200, 300, 400, 500, 600, 700, 800, 1000], max: 1020 }
};
// ---------- point-blank zero
// The owner picks a circle size; r is half of it. The point-blank zero is the farthest zero that keeps the bullet
// no more than r above the line of sight, and the bullet then stays inside the circle until it has dropped r
// below it. Worked out with the card's own solver from the same speed, ballistic coefficient, sight height and
// air, so it carries the same limits as the table.
// The middle sizes (6 in, and 3 in for rimfires) are the ones Chuck Hawks' Rifle Trajectory Table uses: 3 in above
// and below the line of sight for big game loads, 1.5 in for small game and varmint loads (GSX_OWN_SRC.hawksTraj).
// tools/owner2_unit.js runs this function on twelve rows of that table and gets its distances within 3 yd.
// The circle covers the bullet's path only. Shots also spread around that path, so the card says so next to the
// figures, shows how wide the owner's group (2 in at 100 yd until they type theirs) is at the far end, and adds
// half of that to the path's r to say how far from the point of aim shots can land there (GSX_OWN_SRC.olPbr).
var GSX_PB_SIZES = { rim: [2, 3, 4], def: [4, 6, 8] };
function gsxPbSizes(cls) { return cls === "hg" ? [] : GSX_PB_SIZES[cls] || GSX_PB_SIZES.def; }
// o: { v0, bc, model, wGr, h, altFt, tempF }; size: circle diameter in inches. Returns null when it can't be worked out.
//   exact  the point-blank zero itself (yd); z  the round zero offered for it (see below)
//   apex   highest point above the line of sight with zero z; reach  where the bullet is r low, past the zero
//   from   where it first comes up into the circle (0 unless the sight sits more than r above the bore)
//   ref    { x, y }: the path at a common range distance short of the zero, for sighting in on a shorter range
function gsxPointBlank(o, size) {
  var r = size / 2;
  if (!o || !(o.v0 > 0) || !(o.bc > 0) || !(r > 0)) return null;
  var run = function (z, maxX) {
    try { return gsxBalSolve({ v0: o.v0, bc: o.bc, model: o.model || "G1", wGr: o.wGr, h: o.h, zero: z, maxX: maxX, step: maxX, altFt: o.altFt || 0, tempF: o.tempF == null ? 59 : o.tempF }); } catch (e) { return null; }
  };
  var isFar = function (s, z) { return !!s && s.ok && s.far != null && Math.abs(s.far - z) < 0.6; };
  // Below 0: this zero is too close (the bullet tops out under r, or z is where it first rises to the line of
  // sight). Above 0: too far (it tops out over r, or cannot reach z at all).
  var g = function (z) { var s = run(z, z + 10); if (!s || !s.ok) return 1; if (!isFar(s, z)) return -1; return s.apex.y - r; };
  var lo = 3, hi = 700, i, mid;
  if (g(lo) > 0 || g(hi) < 0) return null;
  for (i = 0; i < 30 && hi - lo > 0.2; i++) { mid = (lo + hi) / 2; if (g(mid) < 0) lo = mid; else hi = mid; }
  // The zero offered is a round one: the nearest 5 yd (1 yd under 30 yd) when the bullet still tops out within a
  // twentieth of an inch of r there, otherwise the round distance below the exact figure.
  var exact = lo, st = exact >= 30 ? 5 : 1, z = Math.floor(exact / st) * st, zn = Math.round(exact / st) * st, sol = null, s2;
  var far = function (zz) { return zz >= 1 ? run(zz, Math.min(zz + 400, 1500)) : null; };
  if (zn > z) { s2 = far(zn); if (isFar(s2, zn) && s2.apex.y <= r + 0.05) { z = zn; sol = s2; } }
  if (!sol) sol = far(z);
  if (!isFar(sol, z)) { z = Math.floor(exact); sol = far(z); }
  if (!isFar(sol, z)) return null;
  var at = function (x) { var p = gsxBalAt(sol, x); return p ? p.y : null; };
  var reach = null, from = 0, x, y0, y1;
  for (x = Math.floor(z); x < sol.trk.n; x++) { y0 = at(x); y1 = at(x + 1); if (y0 == null || y1 == null) break; if (y0 > -r && y1 <= -r) { reach = x + (y0 + r) / (y0 - y1); break; } }
  if (reach == null) return null;
  if (o.h > r) for (x = 0; x < z; x++) { y0 = at(x); y1 = at(x + 1); if (y0 == null || y1 == null) break; if (y0 < -r && y1 >= -r) { from = x + (-r - y0) / (y1 - y0); break; } }
  var refX = z > 110 ? 100 : z > 60 ? 50 : z > 30 ? 25 : null, refY = refX != null ? at(refX) : null;
  return { size: size, r: r, exact: exact, z: z, apex: sol.apex, reach: reach, from: from, ref: refY != null ? { x: refX, y: refY } : null };
}

// ---------- sighting in: from where a group landed to clicks
// Click values printed on optics. One MOA is 1.047 in at 100 yd and one mil is 3.6 in at 100 yd (1/1000 of the distance).
var GSX_CLICKS = [["moa8", "1/8 MOA", 0.125, "moa"], ["moa4", "1/4 MOA", 0.25, "moa"], ["moa2", "1/2 MOA", 0.5, "moa"], ["moa1", "1 MOA", 1, "moa"], ["mil1", "0.1 mil", 0.1, "mil"], ["mil2", "0.2 mil", 0.2, "mil"]];
function gsxClick(id) { return GSX_CLICKS.filter(function (k) { return k[0] === id; })[0] || null; }
// Inches that one click moves the impact at d yards.
function gsxClickIn(id, d) { var c = gsxClick(id); return c && d > 0 ? c[2] * (c[3] === "moa" ? 1.0472 : 3.6) * d / 100 : null; }
// Distances offered for sighting in: common range distances for the kind of gun, plus the zero distance itself.
function gsxSiDists(cls, zc, max) {
  var d = cls === "hg" ? [10, 15, 25] : cls === "int" || cls === "mid" || cls === "full" ? [25, 50, 100, 200] : [25, 50, 100];
  if (zc && d.indexOf(zc) < 0) d = d.concat([zc]);
  return d.filter(function (x) { return !max || x <= max; }).sort(function (a, b) { return a - b; });
}
// Where sighting in starts: the zero distance itself, or 100 yd when the zero is farther out than that.
function gsxSiDefault(dists, zc) { return zc > 100 && dists.indexOf(100) >= 0 ? 100 : zc; }
// sol: the card's solution. d: distance shot at (yd). gotV, gotH: where the group landed from the point of aim
// (in; + is high / right). Returns want (where it should land at d for this zero: the path there), the move the
// impact needs (in; up + / right +) and, with a click value, the clicks for it. Clicks are counted from the move
// as the card shows it, to a tenth of an inch, so two moves that read the same never get different click counts.
function gsxSightIn(sol, d, gotV, gotH, click) {
  var p = gsxBalAt(sol, d); if (!p) return null;
  var up = p.y - (gotV || 0), right = -(gotH || 0), per = gsxClickIn(click, d);
  var shown = function (x) { return Math.round(Math.abs(x) * 10) / 10; };
  return { want: p.y, up: up, right: right, per: per, cu: per ? Math.round(shown(up) / per) : null, cr: per ? Math.round(shown(right) / per) : null };
}

// ---------- what the owner set on the zero card, kept for next time
// Kept in this browser only, under the gun (the firearm listing, or the platform for a build without one). Each
// figure is filed under what it was set for, so a figure typed for one scope or barrel is never used with another,
// and comes back when that scope or barrel does:
//   at                    local date of the last change
//   alt, temp, wind       the air and wind the owner set
//   h, click, unit        by sight: typed sight height, click value and hold unit, for that optic (or those sights)
//   load                  by cartridge: the load the owner picked (also read by the ammo section)
//   v                     by barrel length and load: typed speed (a chronograph reading is one load from one barrel)
//   s                     by cartridge and barrel length: zero distance, circle size, whether the card follows the
//                         point-blank zero, the owner's group size and the sighting-in distance
//   zd                    the zero on record, when the owner recorded one (see "the zero on record" below)
// Only what differs from the card's own figures is kept, so a default that later improves is not frozen in, and a
// gun whose card was never changed keeps nothing. Where a group landed (the two sighting-in boxes) is never kept:
// that is one target on one day.
var GSX_ZERO_KEY = "gunsemble:zero-setup";
// said once a zero record is removed (round 14: Remove asks first, and a backup file can bring the record back)
var GSX_ZD_GONE = "Record removed. If a backup file you saved has it, Back up or restore in the Owner file can bring it back.";
var GSX_ZERO_ALTS = [0, 1000, 2500, 5000, 7500, 10000], GSX_ZERO_WINDS = [5, 10, 15], GSX_GRP_DEF = 2;
function gsxZeroAll() { try { var o = JSON.parse(window.localStorage.getItem(GSX_ZERO_KEY) || "{}"); return o && typeof o === "object" && !Array.isArray(o) ? o : {}; } catch (e) { return {}; } }
// False only when there was something to keep and the browser would not keep it.
function gsxZeroPut(all) {
  var has = Object.keys(all).length > 0;
  try { if (has) window.localStorage.setItem(GSX_ZERO_KEY, JSON.stringify(all)); else window.localStorage.removeItem(GSX_ZERO_KEY); return true; } catch (e) { return !has; }
}
function gsxNumIn(x, lo, hi) { return typeof x === "number" && isFinite(x) && x >= lo && x <= hi ? x : null; }
// True for a real calendar day written as YYYY-MM-DD.
function gsxDayOk(t) {
  var m = typeof t === "string" ? /^(\d{4})-(\d\d)-(\d\d)$/.exec(t) : null; if (!m) return false;
  var d = new Date(+m[1], +m[2] - 1, +m[3]);
  return d.getFullYear() === +m[1] && d.getMonth() === +m[2] - 1 && d.getDate() === +m[3];
}
// A stored record is used only as far as it holds what this card could have written: storage can be edited by hand.
function gsxZeroClean(r) {
  var obj = function (x) { return !!x && typeof x === "object" && !Array.isArray(x); };
  if (!obj(r)) return null;
  var map = function (m, f) { var o = {}; if (obj(m)) Object.keys(m).slice(0, 200).forEach(function (k) { var v = k === "__proto__" ? null : f(m[k]); if (v != null) o[k] = v; }); return o; };
  var out = { at: gsxDayOk(r.at) ? r.at : "" };
  if (GSX_ZERO_ALTS.indexOf(r.alt) > 0) out.alt = r.alt;
  if (gsxNumIn(r.temp, -40, 120) != null && r.temp !== 59) out.temp = r.temp;
  if (GSX_ZERO_WINDS.indexOf(r.wind) >= 0 && r.wind !== 10) out.wind = r.wind;
  out.h = map(r.h, function (x) { return gsxNumIn(x, 0.2, 6); });
  out.click = map(r.click, function (x) { return typeof x === "string" && gsxClick(x) ? x : null; });
  out.unit = map(r.unit, function (x) { return x === "mil" || x === "in" ? x : null; });
  out.load = map(r.load, function (x) { return typeof x === "string" && x && x.length < 80 ? x : null; });
  out.v = map(r.v, function (x) { return gsxNumIn(x, 300, 4500); });
  out.s = map(r.s, function (x) {
    if (!obj(x)) return null;
    var s = {};
    if (gsxNumIn(x.z, 1, 1000) != null) s.z = x.z;
    if (gsxNumIn(x.pb, 1, 24) != null) s.pb = x.pb;
    if (x.usePb === true) s.usePb = true;
    if (gsxNumIn(x.grp, 0.1, 20) != null) s.grp = x.grp;
    if (gsxNumIn(x.sid, 1, 1000) != null) s.sid = x.sid;
    return Object.keys(s).length ? s : null;
  });
  var zd = gsxZdClean(r.zd); if (zd) out.zd = zd;
  return out;
}
// No settings are kept (a zero on record is not a setting of the card).
function gsxZeroSetEmpty(r) { return !r || (r.alt == null && r.temp == null && r.wind == null && ["h", "click", "unit", "load", "v", "s"].every(function (k) { return !Object.keys(r[k] || {}).length; })); }
function gsxZeroEmpty(r) { return gsxZeroSetEmpty(r) && !(r && r.zd); }
// The gun's record, or null when nothing is kept for it.
function gsxZeroRec(gun) { var r = gsxZeroClean(gsxZeroAll()[gun]); return gsxZeroEmpty(r) ? null : r; }
// What a kept figure belongs to: the gun, the sight it was set with, the cartridge and the barrel length.
// hOwn: the card's own sight height for this build. A typed sight height is filed under the sight and that figure
// (hk), so one measured with an optic in medium rings is not used after the build moves that optic to taller
// rings, another mount or another rail, and comes back when the build goes back.
function gsxZeroSig(def, build, cart, bbl, hOwn) {
  var o = gsxOpt(def, build, "optic"), s = gsxOpt(def, build, "sights"), b = bbl == null ? "?" : String(bbl);
  var sight = o ? "o:" + o.id : s ? "s:" + s.id : "none";
  return { gun: build.firearmId || def.id, sight: sight, hk: sight + "@" + (gsxNumIn(hOwn, 0, 99) != null ? hOwn.toFixed(2) : "?"), cart: cart, bbl: b, sk: cart + "|" + b };
}
// The load picked in this visit belongs to the gun and cartridge it was picked for: another gun in the same
// cartridge opens on its own kept load, or on the first one listed. (Storage may be blocked, so the pick of this
// visit is held here as well as on the device.)
function gsxLoadPick(gun, cart) { var p = gsxStore().getState().ammoLoad; return p && typeof p === "object" && p.gun === gun && p.cart === cart ? p.id : null; }
function gsxLoadPickSet(gun, cart, id) { gsxStore().setState({ ammoLoad: id ? { gun: gun, cart: cart, id: id } : null }); }
// Changes the gun's record with fn and writes it. Returns { ok, at }: ok is false when the browser would not keep
// it; at is the date of the settings kept for the gun, or null when no settings are kept for it any more. The date
// is that of the settings alone: recording or removing a zero does not change it, and a gun with a zero on record
// and no settings carries none.
function gsxZeroEdit(gun, fn) {
  var all = gsxZeroAll(), rec = gsxZeroClean(all[gun]) || gsxZeroClean({});
  var held = rec.zd ? null : gsxZdHeld(all[gun]);
  var sets = function () { var o = Object.assign({}, rec); delete o.zd; delete o.at; return JSON.stringify(o); }, before = sets();
  fn(rec);
  if (held && !rec.zd) rec.zd = held;
  var none = gsxZeroSetEmpty(rec);
  if (gsxZeroEmpty(rec)) delete all[gun];
  else {
    if (none) rec.at = "";
    else if (!rec.at || sets() !== before) rec.at = gsxToday();
    // written without its empty parts
    var out = {}; Object.keys(rec).forEach(function (k) { var v = rec[k]; if (v != null && v !== "" && !(typeof v === "object" && !Object.keys(v).length)) out[k] = v; });
    all[gun] = out;
  }
  var ok = gsxZeroPut(all);
  return { ok: ok, at: ok && all[gun] && !none ? all[gun].at : null };
}
// Files what the card's state holds under this setup, and leaves the gun's other setups alone.
// dflt: the card's own figures for this setup { load, z, h, pb }.
function gsxZeroKeep(sig, z, dflt) {
  return gsxZeroEdit(sig.gun, function (rec) {
    var put = function (m, k, v) { if (v == null) delete rec[m][k]; else rec[m][k] = v; };
    var si = z.si || {}, s = {}, grp = gsxNumIn(z.grp, 0.1, 20);
    put("load", sig.cart, z.load && z.load !== dflt.load ? z.load : null);
    if (z.load) put("v", sig.bbl + "|" + z.load, gsxNumIn(z.v, 300, 4500));
    put("h", sig.hk, gsxNumIn(z.h, 0.2, 6) != null && Math.abs(z.h - dflt.h) > 0.004 ? z.h : null);
    put("click", sig.sight, gsxClick(si.click) ? si.click : null);
    put("unit", sig.sight, z.unit === "mil" || z.unit === "in" ? z.unit : null);
    if (gsxNumIn(z.z, 1, 1000) != null && z.z !== dflt.z) s.z = z.z;
    if (gsxNumIn(z.pb, 1, 24) != null && z.pb !== dflt.pb) s.pb = z.pb;
    if (z.usePb) s.usePb = true;
    if (grp != null && grp !== GSX_GRP_DEF) s.grp = grp;
    if (gsxNumIn(si.d, 1, 1000) != null) s.sid = si.d;
    put("s", sig.sk, Object.keys(s).length ? s : null);
    if (GSX_ZERO_ALTS.indexOf(z.alt) > 0) rec.alt = z.alt; else delete rec.alt;
    if (gsxNumIn(z.temp, -40, 120) != null && z.temp !== 59) rec.temp = z.temp; else delete rec.temp;
    if (GSX_ZERO_WINDS.indexOf(z.wind) >= 0 && z.wind !== 10) rec.wind = z.wind; else delete rec.wind;
  });
}
// The load the owner picked for this gun and cartridge (null when it is the first one listed, or none was picked).
function gsxZeroKeptLoad(gun, cart) { var r = gsxZeroRec(gun); return (r && r.load[cart]) || null; }
// What the zero card needs to know about a build: its chamber and loads, barrel length, the card's own sight
// height for it, and what a kept figure is filed under (sig: null for a build with no cartridge that has loads).
function gsxZeroSetup(def, build) {
  var ch = def && build ? gsxChamber(def, build) : null, bc = ch && ch.key ? gsxCart(gsxBalCart(ch.key)) : null;
  var fa = ch ? ch.fa || cr(build.firearmId) : null, bbl = def && build ? gsxBarrelIn(def, build, fa) : null;
  var sh = def && build ? gsxSightH(def, build) : { h: 1.5, how: "", src: [] }, hDef = Math.round(sh.h * 100) / 100;
  return { ch: ch, bc: bc, fa: fa, bbl: bbl, sh: sh, hDef: hDef, sig: bc && bc.loads.length ? gsxZeroSig(def, build, ch.key, bbl, hDef) : null };
}
// The card's state as it opens: its own figures for this build, with what the owner set before laid over them.
// It opens on the load picked for this gun in this visit, else the one kept for it, else the first one listed.
// fresh: leave out what is kept and picked (the card's own figures only). z.for names the setup the state belongs to.
function gsxZeroInit(def, build, fresh) {
  var su = gsxZeroSetup(def, build), sig = su.sig; if (!sig) return null;
  var ch = su.ch, bc = su.bc, bbl = su.bbl, hDef = su.hDef, rec = fresh ? null : gsxZeroRec(sig.gun);
  var byId = function (id) { return id ? bc.loads.find(function (l) { return l.id === id; }) : null; };
  var L = (fresh ? null : byId(gsxLoadPick(sig.gun, sig.cart)) || byId(rec && rec.load[sig.cart])) || bc.loads[0];
  var set = GSX_ZERO_SET[gsxZeroClass(ch.key, def, bbl, L)], s = (rec && rec.s[sig.sk]) || {};
  var z = { for: gsxZeroFor(sig), load: L.id, z: set.zeros.indexOf(s.z) >= 0 ? s.z : set.z, h: (rec && rec.h[sig.hk]) || hDef, v: (rec && rec.v[sig.bbl + "|" + L.id]) || null,
    unit: (rec && rec.unit[sig.sight]) || "moa", alt: (rec && rec.alt) || 0, temp: rec && rec.temp != null ? rec.temp : 59, wind: (rec && rec.wind) || 10 };
  if (s.pb != null) z.pb = s.pb;
  if (s.usePb) z.usePb = true;
  if (s.grp != null) z.grp = s.grp;
  var si = {};
  if (rec && rec.click[sig.sight]) si.click = rec.click[sig.sight];
  if (s.sid != null) si.d = s.sid;
  if (Object.keys(si).length) z.si = si;
  return { z: z, sig: sig };
}
function gsxZeroFor(sig) { return [sig.gun, sig.hk, sig.sk].join("#"); }
// Whether this browser keeps what is written to it (some private modes and blocked storage do not).
function gsxZeroCanKeep() { try { var k = GSX_ZERO_KEY + ":probe"; window.localStorage.setItem(k, "1"); window.localStorage.removeItem(k); return true; } catch (e) { return false; } }
function gsxOpenZero() {
  try {
    var st = ue.getState(), def = st.def, build = st.build; if (!def || !build) return;
    var init = gsxZeroInit(def, build); if (!init) return;
    gsxStore().setState({ panel: "zero", zero: init.z });
  } catch (e) {}
}

// ---------- the zero on record
// The owner records the zero they shot: the day, the distance, the load, and the parts of the build that a zero
// rests on. From then on the card and the build summary say whether the build on screen is still that setup, and
// name each part that differs. A zero is shot with one sight on one mount, through one barrel and muzzle device,
// with one load, and a change to any of them can move the point of impact (GSX_OWN_SRC.scoPoi, warneZero, siAmmo).
// Gunsemble can only compare the build on screen with the record: it cannot know what was done to the real gun, so
// it never says a zero is still good, only that the setup matches or what differs.
// Kept as zd in the gun's record (GSX_ZERO_KEY), so on this device only, one per gun (the firearm listing, or the
// platform for a build without one): { at: day shot, d: zero distance (yd), cart, load, ln: the load's name,
// hold: [{ k, l, id, n }], am, lot }. Each hold entry is one part: k says what it is to the zero ("sight",
// "seat:rings", "barrel", "muzzle"), l is its label, id its catalog id and n its name on the day. load and ln are
// the load picked on the card, from its short list; the card's figures are worked out for it. am and lot (round 13,
// only when typed) are the ammunition the owner zeroed with and its lot number, in their own words: never compared
// with anything and never checked, because Gunsemble cannot know what was in the gun.
//
// What carries the sight, by platform. o: the slots whose part carries the optic; i: the ones that carry iron sights
// (an AR's or a carbine's front sight clamps on the handguard, a bullpup's on the front of its forend; a pistol's
// sights sit on its slide); b: the part the barrel and the sight are both fastened to, followed whatever the sight
// is (a revolver's frame, a lever gun's receiver: another one is another gun); f: parts that carry the optic once it
// has been slid off the receiver's own rail (on the carbine the rail runs on over the handguard: gsxZdPccFwd). An
// optic on an AR, PCC, bullpup or break-action sits on the gun itself (the receiver's own rail, the rib of the
// barrels), and barrel-mounted sights are covered by the barrel. The over/under's "Action" is a pose (open or
// closed), not a part, so it is not followed. Two rules depend on the sight itself (gsxZdHold): a rimfire's receiver
// (peep) sight stands on the scope base, so under it the base is followed, and under an optic a receiver sight is
// followed (the model pushes the optic forward along the base for it) while sights on the barrel are not; a
// revolver's adjustable rear sight comes off when an optic mount goes on the top strap, so under it the mount is
// followed. The AK and the M1A-type rifles have more than one place an optic can sit, so they get one entry that
// names the place in use (gsxZdOneSeat). tools/owner2_unit.js checks all of this against the 3D model: a part change
// that moves the optic or the iron sights is always reported, and the parts above that carry nothing in a given
// setup (a handguard under an optic still on the receiver's rail, sights on a rimfire's barrel under an optic, the
// over/under's pose) are not.
var GSX_ZD_SEAT = {
  bolt: { o: ["scopeBase", "rings"] }, lever: { o: ["rail"], b: ["receiver"] }, rimfire: { o: ["rail"], b: ["action"] },
  shotgun: { o: ["opticMount"] }, revolver: { o: ["opticMount"], b: ["frame"] },
  m1911: { o: ["slide", "opticPlate"], i: ["slide"] }, pistol: { o: ["slide"], i: ["slide"] }, hammer: { o: ["slide"], i: ["slide"] },
  ar15: { i: ["handguard"] }, pcc: { i: ["handguard"], f: ["handguard"] }, bullpup: { i: ["forend"] }
};
// The slot whose part carries the optic where the platform has more than one place for it, else null. These are
// the 3D model's own rules, restated. AK: the gas-tube mount or the side mount when one is picked, else a railed
// top cover, else the side mount's place. M1A type: a red dot goes forward when the build has a forward rail (the
// chassis stock's own, or a scout handguard); anything else, and a dot with no forward rail, sits on the receiver
// mount.
function gsxZdOneSeat(def, build) {
  var style = function (id) { var o = gsxOpt(def, build, id); return (o && o.p && o.p.style) || null; };
  if (def.id === "ak") { var om = style("opticMount"), dc = style("dustCover"); return om !== "ultimak" && om !== "side" && dc && dc !== "std" ? "dustCover" : "opticMount"; }
  if (def.id === "classic") {
    var o = gsxOpt(def, build, "optic"), dot = !!o && (o.tags || []).indexOf("dot") >= 0;
    return dot && style("stock") === "chassis" ? "stock" : dot && style("handguard") === "scout" ? "handguard" : "opticMount";
  }
  return null;
}
// Where the optic sits along its rail, in rail slots from where the build first puts it (+ is toward the muzzle).
// The owner slides it with the configurator's rail control; the 3D model stops it at the ends of the rail it
// stands on, so the figure is cut to the travel the model gives the placed optic (a shorter handguard pulls a
// far-forward optic back). 0 where the optic cannot slide.
function gsxZdOff(def, build) {
  var raw = Math.round(+((build && build.offsets) || {}).optic || 0);
  if (!isFinite(raw)) raw = 0;
  try {
    var st = ue.getState();
    if (st.def === def && st.build === build) {
      var p = ((st.assembly || {}).parts || []).filter(function (x) { return x.slot === "optic" && x.travel; })[0];
      raw = p && isFinite(p.travel.min) && isFinite(p.travel.max) ? Math.max(p.travel.min, Math.min(p.travel.max, raw)) : 0;
    }
  } catch (e) {}
  return Math.max(-99, Math.min(99, raw));
}
// Whether the carbine's optic, slid forward, stands on the handguard's rail: its foot (the span the 3D model gives
// the optic) reaches past the front of the receiver's own rail (the model's REC_FRONT, less the 2 mm it keeps
// clear). Until then a handguard swap neither moves it nor touches it. Where those figures cannot be read, true:
// the handguard is then followed as soon as the optic is slid forward.
function gsxZdPccFwd(def, build) {
  if (!def || def.id !== "pcc") return true;
  try {
    var st = ue.getState(); if (st.def !== def || st.build !== build) return true;
    var p = ((st.assembly || {}).parts || []).filter(function (x) { return x.slot === "optic" && x.at; })[0], o = gsxOpt(def, build, "optic");
    var sp = o && o.p && typeof Qr === "function" ? Qr(o.p.model).span : null, front = typeof Ba !== "undefined" && Ba ? Ba.REC_FRONT : NaN;
    if (!p || !sp || !isFinite(sp[1]) || !isFinite(front) || !isFinite(p.at[0])) return true;
    return p.at[0] + sp[1] > front - 2;
  } catch (e) { return true; }
}
// The parts of this build that a zero rests on (the load aside), as the record keeps them.
function gsxZdHold(def, build) {
  var si = gsxStockInfo(def, build), out = [], done = {};
  var slot = function (id) { return def.slots.find(function (s) { return s.id === id; }) || null; };
  var label = function (id, dflt) { var s = slot(id); return (s && s.label) || dflt; };
  // a stand-in part on an unchanged factory gun is the maker's own part, whatever shape stands in for it
  var name = function (id, lbl) { var r = gsxReal(def, build, id, si); return !r ? "none" : r.standIn ? "factory " + lbl.toLowerCase() : gsxPartName(r.opt); };
  var part = function (k, id, lbl) { if (!slot(id) || done[k]) return; done[k] = 1; var o = gsxOpt(def, build, id), l = lbl || label(id, id); out.push({ k: k, l: l, id: o ? o.id : "none", n: name(id, l) }); };
  var o = gsxOpt(def, build, "optic"), s = gsxOpt(def, build, "sights"), off = o ? gsxZdOff(def, build) : 0;
  if (o) {
    var od = gsxOpticFor(o), ro = gsxReal(def, build, "optic", si), e = { k: "sight", l: label("optic", "Optic"), id: "o:" + o.id, n: ro && ro.standIn ? "factory optic" : od ? od.b + " " + od.n : gsxPartName(o) };
    if (off) e.o = off;
    out.push(e);
  }
  else if (s) out.push({ k: "sight", l: label("sights", "Iron sights"), id: "s:" + s.id, n: name("sights", label("sights", "Iron sights")) });
  else if (def.id === "ak") out.push({ k: "sight", l: "Iron sights", id: "s:builtin", n: "the rifle's own sights" }); // part of the gun, not a separate part here
  else out.push({ k: "sight", l: "Sight", id: "none", n: "none on the build" });
  var one = o ? gsxZdOneSeat(def, build) : null, seat = GSX_ZD_SEAT[def.id] || {};
  if (one) { var so = gsxOpt(def, build, one); out.push({ k: "seat", l: "Optic mount", id: one + ":" + (so ? so.id : "none"), n: name(one, label(one, "mount")) }); }
  else ((o ? seat.o : s ? seat.i : null) || []).forEach(function (id) { part("seat:" + id, id); });
  if (def.id === "rimfire") {
    // a receiver (peep) sight is the one kind of iron sight that stands on the scope base
    var rcv = !!s && (s.tags || []).indexOf("aperture") >= 0;
    if (!o && rcv) part("seat:rail", "rail");
    if (o) out.push({ k: "seat:sights", l: "Receiver sight", id: rcv ? s.id : "none", n: rcv ? name("sights", "Receiver sight") : "none" });
  }
  if (def.id === "revolver" && !o && s && s.p && s.p.rear === "adjustable") part("seat:opticMount", "opticMount");
  if (o && off > 0 && gsxZdPccFwd(def, build)) (seat.f || []).forEach(function (id) { part("seat:" + id, id); });
  (seat.b || []).forEach(function (id) { part("seat:" + id, id); });
  part("barrel", slot("barrel") ? "barrel" : "barrels");
  part("muzzle", "muzzle");
  part("choke", slot("choke") ? "choke" : "chokes");
  return out;
}
// The setup on screen in the record's terms. cart: the chamber's key; L: the load in use.
function gsxZdNow(def, build, cart, L) { return { cart: cart || null, load: L ? L.id : null, ln: L ? L.l : null, hold: gsxZdHold(def, build) }; }
// The kinds of part a record holds. Anything else in a stored record is left out.
var GSX_ZD_KIND = /^(sight|seat|barrel|muzzle|choke|seat:[A-Za-z]{1,24})$/, GSX_ZD_DAY0 = "1900-01-01";
// A day a zero can have been shot on: a real day, not before 1900 (a year typed short), and not after today plus
// `slack` days. A new record takes today at the latest; a stored one is allowed two days more, so a record made
// late in the day is not dropped when the device moves to an earlier time zone.
function gsxZdDayOk(t, slack) {
  if (!gsxDayOk(t) || t < GSX_ZD_DAY0) return false;
  var d = new Date(); d.setDate(d.getDate() + (slack || 0));
  return t <= d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
}
// A stored record that gsxZdClean leaves out only because its day is later than it allows (the device's clock was
// set back since it was made), cleaned, or null. It is not shown, but it is kept as it is when the card's settings
// are written or forgotten: only recording a zero writes over it.
function gsxZdHeld(r) {
  var x = r && typeof r === "object" && !Array.isArray(r) ? r.zd : null;
  if (!x || typeof x !== "object" || Array.isArray(x) || !gsxDayOk(x.at) || x.at < GSX_ZD_DAY0 || gsxZdDayOk(x.at, 2)) return null;
  var c = gsxZdClean({ at: GSX_ZD_DAY0, d: x.d, cart: x.cart, load: x.load, ln: x.ln, hold: x.hold, am: x.am, lot: x.lot });
  if (c) c.at = x.at;
  return c;
}
// A stored zero record is used only if it holds what gsxZdPut could have written (see gsxZeroClean).
function gsxZdClean(x) {
  var str = function (s, n) { return typeof s === "string" && s && s.length <= n ? s : null; };
  if (!x || typeof x !== "object" || Array.isArray(x)) return null;
  var d = gsxNumIn(x.d, 1, 1000), cart = str(x.cart, 40), load = str(x.load, 80);
  if (!gsxZdDayOk(x.at, 2) || d == null || !cart || !load || !Array.isArray(x.hold)) return null;
  var hold = [], seen = Object.create(null);
  x.hold.slice(0, 12).forEach(function (e) {
    if (!e || typeof e !== "object") return;
    var k = str(e.k, 40), id = str(e.id, 120);
    if (!k || !GSX_ZD_KIND.test(k) || !id || seen[k]) return;
    seen[k] = 1;
    var h = { k: k, l: str(e.l, 60) || "Part", id: id, n: str(e.n, 160) || "a part" };
    if (k === "sight" && typeof e.o === "number" && Math.round(e.o) === e.o && e.o !== 0 && Math.abs(e.o) <= 99) h.o = e.o;
    hold.push(h);
  });
  if (!seen.sight) return null;
  var out = { at: x.at, d: d, cart: cart, load: load, ln: str(x.ln, 160) || "a load", hold: hold };
  var am = gsxZdTyped(x.am, GSX_ZD_AM), lot = gsxZdTyped(x.lot, GSX_ZD_LOT);
  if (am) out.am = am;
  if (lot) out.lot = lot;
  return out;
}
// What the owner typed for a zero (round 13), as it is kept: control characters and runs of spaces become one space,
// the ends are trimmed, and it is cut to n characters (whole characters, so an emoji is never cut in half). "" when
// nothing is left. The boxes stop at the same lengths (maxLength). Invisible text-direction characters (and zero-width
// spaces) are taken out: one pasted in with the words could show the rest of the line, lot number included, reversed.
// A record is cleaned when it is read, so this holds for records kept before it too.
var GSX_ZD_AM = 120, GSX_ZD_LOT = 40;
function gsxZdTyped(t, n) {
  if (typeof t !== "string") return "";
  var x = t.replace(/[\u061c\u200b\u200e\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, "").replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]/g, " ").replace(/\s+/g, " ").trim(), a = Array.from(x);
  return a.length > n ? a.slice(0, n).join("").trim() : x;
}
// What the owner typed for a zero, in parts for a sentence: { am, pre: "lot " or "", lot, end: "." or "" }, or null when
// nothing was typed. A full stop that ends the ammunition goes when a lot follows ("150 gr., lot 5" reads wrongly); a
// lot that already starts with "lot" ("Lot 7", "LOT123", not "lots") gets no second one; end is the sentence's full
// stop, left out after words that end with one. withLot false: the ammunition only.
function gsxZdAmParts(zd, withLot) {
  if (!zd) return null;
  var am = zd.am || "", lot = withLot === false ? "" : zd.lot || "";
  if (!am && !lot) return null;
  if (am && lot) am = am.replace(/\.$/, "");
  return { am: am, pre: lot && !/^lot(?![a-z])/i.test(lot) ? "lot " : "", lot: lot, end: /[.!?]$/.test(lot || am) ? "" : "." };
}
// The same as one line of text, without the sentence's end: "<ammunition>, lot <lot>" ("" when nothing was typed).
function gsxZdAmTxt(zd, withLot) { var p = gsxZdAmParts(zd, withLot); return p ? p.am + (p.am && p.lot ? ", " : "") + (p.lot ? p.pre + p.lot : "") : ""; }
// The same for the page, with its end: each part the owner typed is in a bdi element, so words in a right-to-left script
// cannot move the app's own words around them. null when nothing was typed.
function gsxZdAmNodes(zd, withLot) {
  var p = gsxZdAmParts(zd, withLot);
  if (!p) return null;
  return [p.am ? gsxH("bdi", { key: "a" }, p.am) : null, p.am && p.lot ? ", " : null, p.lot ? p.pre : null, p.lot ? gsxH("bdi", { key: "l" }, p.lot) : null, p.end || null];
}
// The same for the saved owner file (HTML, each part escaped with esc).
function gsxZdAmHtml(zd, esc) {
  var p = gsxZdAmParts(zd);
  if (!p) return "";
  return (p.am ? "<bdi>" + esc(p.am) + "</bdi>" : "") + (p.am && p.lot ? ", " : "") + (p.lot ? esc(p.pre) + "<bdi>" + esc(p.lot) + "</bdi>" : "") + p.end;
}
// A sentence's end: no second full stop after words that end with one.
function gsxStop(t) { return /[.!?]$/.test(t) ? t : t + "."; }
// The zero on record for a gun, or null.
function gsxZdOf(gun) { var r = gsxZeroRec(gun); return (r && r.zd) || null; }
// What differs between the setup on record and the one on screen: [{ k: kind, l: label, a: then, b: now }], or
// { k: "pos", l, t: the whole line } for an optic that sits elsewhere on its rail. A part is compared when both
// setups have its kind: a scope's rings are not compared with a build that now uses iron sights, because the
// sight's own line already says so.
function gsxZdDiff(zd, now) {
  var out = [], by = Object.create(null);
  now.hold.forEach(function (e) { by[e.k] = e; });
  zd.hold.forEach(function (e) {
    var n = by[e.k]; if (!n) return;
    // a scope swapped for iron sights (or the other way round) is a change of "sight", not of either label
    if (n.id !== e.id) out.push({ k: e.k, l: e.k === "sight" && e.l !== n.l ? "Sight" : n.l, a: e.n, b: n.n });
    else if (e.k === "sight" && (e.o || 0) !== (n.o || 0)) {
      var dv = (n.o || 0) - (e.o || 0), cnt = Math.abs(dv);
      out.push({ k: "pos", l: n.l + " position", t: n.l + " position: " + cnt + " rail slot" + (cnt === 1 ? "" : "s") + " further " + (dv > 0 ? "forward" : "back") + " than when you recorded" });
    }
  });
  if (zd.cart !== now.cart || zd.load !== now.load) {
    var other = zd.cart !== now.cart, ca = other ? gsxCart(zd.cart) : null, cb = other ? gsxCart(now.cart) : null;
    out.push({ k: "load", l: "Load picked", a: (ca ? ca.n + ", " : "") + zd.ln, b: (cb ? cb.n + ", " : "") + (now.ln || "none picked") });
  }
  return out;
}
// The published sources behind the kinds of difference found (none for an optic that only sits elsewhere on its rail).
function gsxZdSrcs(diff) {
  var ks = (diff || []).map(function (x) { return x.k; }), out = [];
  if (ks.some(function (k) { return k !== "choke" && k !== "pos"; })) out.push("scoPoi", "warneZero", "siAmmo");
  if (ks.indexOf("choke") >= 0) out.push("fsChoke");
  return out;
}
// "a, b and c" (or "a, b or c").
function gsxAndList(a, word) { return a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " " + (word || "and") + " " + a[a.length - 1]; }
// The parts a record follows, in words: their labels ("scope", "scope rings", ...). The load picked on the card is
// followed too, and each sentence names it as that (round 13), so that next to the ammunition the owner typed it is
// never read as the same ammunition.
// A record made with no sight on the build follows no sight, so it does not name one. other: the record, when hold
// is the setup on screen: then only the kinds of part both hold are named, by their labels on screen, so a part the
// record cannot be compared on is never called the same.
function gsxZdFollows(hold, other) {
  var by = null; if (other) { by = Object.create(null); other.forEach(function (e) { by[e.k] = 1; }); }
  return hold.filter(function (e) { return !(e.k === "sight" && e.id === "none") && (!by || by[e.k]); }).map(function (e) { return e.l.toLowerCase(); });
}
// True when two part lists hold the same kinds of part.
function gsxZdSameKinds(a, b) { var k = function (h) { return h.map(function (e) { return e.k; }).sort().join(); }; return k(a) === k(b); }
// The record in one line of text, to tell when it has changed ("" for none).
function gsxZdSig(zd) { return zd ? [zd.at, zd.d, zd.cart, zd.load].concat(zd.hold.map(function (e) { return e.k + "=" + e.id + (e.o ? "@" + e.o : ""); })).join("|") + (zd.am || zd.lot ? "|t=" + JSON.stringify([zd.am || "", zd.lot || ""]) : "") : ""; }
// The record for a gun against the setup on screen: null when the gun has none.
function gsxZdState(gun, now) { var zd = gsxZdOf(gun); return zd ? { zd: zd, diff: gsxZdDiff(zd, now) } : null; }
// Tells the parts of the page that show the record to read it again.
function gsxZdBump() { try { var s = gsxStore(); s.setState({ zeroRev: (s.getState().zeroRev || 0) + 1 }); } catch (e) {} }
// A record made or removed in another tab of this browser is read again here.
var gsxZdWatching = false;
function gsxZdWatch() {
  if (gsxZdWatching) return; gsxZdWatching = true;
  try { window.addEventListener("storage", function (e) { if (!e.key || e.key === GSX_ZERO_KEY || e.key === GSX_ZDB_KEY) gsxZdBump(); }); } catch (e) {}
}
// Records the zero for a gun: the day it was shot, its distance and the setup on screen (now: gsxZdNow). The day
// is today or earlier on the owner's calendar. typed: { am, lot }, what the owner typed for this zero (round 13;
// nothing is carried over from the record it replaces). Returns true when the browser kept it.
function gsxZdPut(gun, day, dist, now, typed) {
  var w = gsxZdW(gun);
  if (!w || w.amb || !gsxZdDayOk(day, 0) || !now) return false;
  var cut = function (t, n) { return String(t == null ? "" : t).slice(0, n); };
  // through the same check a stored record goes through, so what is written always reads back
  var tA = gsxZdTyped(typed && typed.am, GSX_ZD_AM), tL = gsxZdTyped(typed && typed.lot, GSX_ZD_LOT);
  var zd = gsxZdClean({ at: day, d: dist, cart: now.cart, load: now.load, ln: cut(now.ln, 160), hold: (now.hold || []).map(function (e) { return { k: e.k, l: cut(e.l, 60), id: e.id, n: cut(e.n, 160), o: e.o }; }), am: tA, lot: tL });
  if (!zd) return false;
  var ok = w.bid ? gsxZdbPut(w.bid, w.gun, zd) : gsxZeroEdit(w.gun, function (rec) { rec.zd = zd; }).ok;
  gsxZdBump();
  var got = gsxZdAt(w);
  return ok && !!got && got.at === day && got.d === dist && (got.am || "") === tA && (got.lot || "") === tL;
}
// Writes what the owner typed for the zero on record at a place (gun or gsxZdWhere's answer), and nothing else: the
// day, distance, parts and load picked stay as they are. am, lot: "" for none (both "" takes away what was typed).
// sig: gsxZdSig of the record as it was when the words were opened for correcting; when the record kept now is another
// (changed in another tab since), nothing is written. Returns 1 when the browser kept it, 0 when there is no record
// there, -2 when the record is not the one the words were opened for, -1 when the browser would not keep it (what was
// there before is then written back).
function gsxZdTypedPut(x, am, lot, sig) {
  var w = gsxZdW(x);
  if (!w || w.amb) return 0;
  var zd = gsxZdAt(w);
  if (!zd) return 0;
  if (sig != null && gsxZdSig(zd) !== sig) return -2;
  var a = gsxZdTyped(am, GSX_ZD_AM), l = gsxZdTyped(lot, GSX_ZD_LOT), nz = {};
  Object.keys(zd).forEach(function (k) { if (k !== "am" && k !== "lot") nz[k] = zd[k]; });
  if (a) nz.am = a;
  if (l) nz.lot = l;
  var put = function (v) { return w.bid ? gsxZdbPut(w.bid, w.gun, v) : gsxZeroEdit(w.gun, function (rec) { rec.zd = v; }).ok; };
  var ok = put(nz), got = gsxZdAt(w), same = ok && !!got && gsxZdSig(got) === gsxZdSig(nz);
  if (!same && ok) put(zd);
  gsxZdBump();
  return same ? 1 : -1;
}
// The load in use for a gun and cartridge: the one picked in this visit, else the one kept for it, else the first listed.
function gsxLoadInUse(gun, cart) {
  var bc = cart ? gsxCart(gsxBalCart(cart)) : null, loads = bc ? bc.loads : [];
  var by = function (id) { return id ? loads.find(function (l) { return l.id === id; }) : null; };
  return (cart ? by(gsxLoadPick(gun, cart)) || by(gsxZeroKeptLoad(gun, cart)) : null) || loads[0] || null;
}
// The zero on record against a build, with the load in use for it: null when the gun has no record. diff is null
// when the build has no load to compare (no cartridge picked, or no load data for it).
function gsxZdFor(def, build) {
  try {
    var w = gsxZdWhere(def, build), gun = w.gun, zd = gsxZdAt(w);
    if (!zd) return null;
    var ch = gsxChamber(def, build), L = ch && ch.key ? gsxLoadInUse(gun, ch.key) : null;
    return { zd: zd, diff: L ? gsxZdDiff(zd, gsxZdNow(def, build, ch.key, L)) : null, where: w };
  } catch (e) { return null; }
}
// "shot 6 December 2026 (about 3 months ago)": the age is added once the day is over a month back. plain: no age
// (for the saved owner file, which is read long after it was made).
function gsxZdDay(zd, plain) { var days = plain ? null : gsxDaysSince(zd.at); return "shot " + gsxDateNice(zd.at) + (days != null && days > 31 ? " (" + gsxAgo(days) + ")" : ""); }
// "100 yd, shot 6 December 2026 (about 3 months ago)"
function gsxZdWhen(zd, plain) { return zd.d + " yd, " + gsxZdDay(zd, plain); }
// "3 rail slots forward of where the build first puts it"
function gsxZdOffTxt(o) { var n = Math.abs(o); return n + " rail slot" + (n === 1 ? "" : "s") + (o > 0 ? " forward of" : " back from") + " where the build first puts it"; }
// The setup a zero was shot with, as one line: "Scope: Leupold VX-Freedom 3-9x40; Scope rings: Medium rings; ..."
function gsxZdSetup(zd) { return zd.hold.map(function (e) { return e.l + ": " + e.n + (e.o ? " (" + gsxZdOffTxt(e.o) + ")" : ""); }).concat(["Load picked in Gunsemble: " + zd.ln]).join("; "); }
// Zero records kept with saved builds (round 12), on this device only: { "<saved build id>": { "<gun>": record } }.
// A saved build updated with another gun keeps the record made for each gun and shows the one for the gun it is
// now. A record that cannot be shown is written back as it was found, so one dated after today (a clock set back)
// is kept, as for the gun's own.
var GSX_ZDB_KEY = "gunsemble:zero-records";
function gsxObj(o) { return !!o && typeof o === "object" && !Array.isArray(o); }
function gsxZdbAll() { try { var o = JSON.parse(window.localStorage.getItem(GSX_ZDB_KEY) || "{}"); return gsxObj(o) ? o : {}; } catch (e) { return {}; } }
function gsxZdbWrite(all) { try { if (Object.keys(all).length) window.localStorage.setItem(GSX_ZDB_KEY, JSON.stringify(all)); else window.localStorage.removeItem(GSX_ZDB_KEY); return true; } catch (e) { return false; } }
// A saved build's id: the app makes "b", the time and four random characters in base 36. One from an imported
// profile may be made another way, so any short run of letters, digits, "-" and "_" is taken.
function gsxZdbId(id) { return typeof id === "string" && /^[A-Za-z0-9_-]{1,80}$/.test(id) && id !== "__proto__"; }
function gsxZdbGun(gun) { return typeof gun === "string" && !!gun && gun.length <= 120 && gun !== "__proto__"; }
// The stored entry for a saved build and gun as found (undefined when there is none).
function gsxZdbRawOf(id, gun) {
  if (!gsxZdbId(id) || !gsxZdbGun(gun)) return undefined;
  var all = gsxZdbAll(), e = gsxHas(all, id) ? all[id] : null;
  return gsxObj(e) && gsxHas(e, gun) ? e[gun] : undefined;
}
function gsxZdbOf(id, gun) { var r = gsxZdbRawOf(id, gun); return r === undefined ? null : gsxZdClean(r); }
// A record kept for the saved build and gun, shown or not (one dated after today is not shown until that day).
function gsxZdbHeld(id, gun) { var r = gsxZdbRawOf(id, gun); return r !== undefined && !!(gsxZdClean(r) || gsxZdHeld({ zd: r })); }
// Writes an entry for a saved build and gun as given (undefined removes it). Returns false when the browser would
// not keep the change.
function gsxZdbRaw(id, gun, v) {
  if (!gsxZdbId(id) || !gsxZdbGun(gun)) return false;
  var all = gsxZdbAll(), e = gsxHas(all, id) && gsxObj(all[id]) ? all[id] : {};
  if (v === undefined) delete e[gun]; else e[gun] = v;
  if (Object.keys(e).length) all[id] = e; else delete all[id];
  return gsxZdbWrite(all);
}
// Writes (zd) or removes (null) a saved build's record for a gun.
function gsxZdbPut(id, gun, zd) { return gsxZdbRaw(id, gun, zd || undefined); }
// Where the record for the build on screen is kept: with the saved build on screen ({ gun, bid, name, pin, exact }),
// nowhere yet while the build is the same as two or more saved builds and none has been picked ({ gun, bid: null,
// amb }), or for a build that is not saved, with the gun ({ gun, bid: null }): one record shared by all unsaved
// builds of a listed model, or of a platform for builds that have no firearm listing.
function gsxZdWhere(def, build) {
  var gun = build.firearmId || def.id, sv = gsxSavedOnScreen();
  if (sv && sv.amb) return { gun: gun, bid: null, amb: sv.amb };
  return sv ? { gun: gun, bid: sv.id, name: sv.name, pin: sv.pin, exact: sv.exact } : { gun: gun, bid: null };
}
// A place given as a gun (the record shared by its unsaved builds) or as gsxZdWhere's answer.
function gsxZdW(x) { return typeof x === "string" && x ? { gun: x, bid: null } : x && typeof x === "object" && typeof x.gun === "string" && x.gun ? x : null; }
function gsxZdAt(x) { var w = gsxZdW(x); return !w || w.amb ? null : w.bid ? gsxZdbOf(w.bid, w.gun) : gsxZdOf(w.gun); }
// Moves the record shared by the gun's unsaved builds to the saved build on screen. Returns 1 when it moved, 2 when
// it was copied but the browser would not remove the shared one, -1 when the saved build keeps a record for this gun
// already (also one not shown because its day is after today), 0 when the browser would not keep it.
function gsxZdMove(x) {
  var w = gsxZdW(x);
  if (!w || !w.bid || w.amb) return 0;
  var zd = gsxZdOf(w.gun);
  if (!zd) return 0;
  if (gsxZdbHeld(w.bid, w.gun)) return -1;
  var prev = gsxZdbRawOf(w.bid, w.gun), ok = gsxZdbRaw(w.bid, w.gun, zd), got = ok ? gsxZdbOf(w.bid, w.gun) : null;
  // what did not read back as written is taken out again, so nothing half-written is left
  if (!got || gsxZdSig(got) !== gsxZdSig(zd)) { if (ok) gsxZdbRaw(w.bid, w.gun, prev); gsxZdBump(); return 0; }
  gsxZeroEdit(w.gun, function (rec) { delete rec.zd; });
  gsxZdBump();
  return gsxZdOf(w.gun) ? 2 : 1;
}
// Who shares the record kept with the gun: "all unsaved Winchester XPR builds"
function gsxZdShared(model, plat) { return "all unsaved " + (model ? model + " builds" : (plat || "such") + " builds that have no firearm listing"); }
function gsxCap1(t) { return t ? t.charAt(0).toUpperCase() + t.slice(1) : t; }
// The note at the foot of "Your zero" on where its record is kept. model: the listed model's name; plat: the
// platform's (for a build that has no listing).
function gsxZdWhose(x, model, plat) {
  var w = gsxZdW(x);
  if (w && (w.bid || w.amb)) return "Saved on this device only. Each saved build gets its own record.";
  return "Saved on this device only. This build is not one of your saved builds, so it shares one record with " + gsxZdShared(model, plat) + ". To give each gun its own record, save each gun as a build (Save build, at the top of the screen or under More).";
}
// The line at the top of "Your zero" naming the saved build whose record it is ("" for a build that is not saved).
function gsxZdTop(x) {
  var w = gsxZdW(x);
  if (!w || !w.bid) return "";
  if (!w.pin) return "This build is the same as your saved build “" + w.name + "”, so it uses that build's record. If it is another gun, save it as a build of its own.";
  return "For your saved build “" + w.name + "”." + (w.exact ? "" : " The build on screen has changes you have not saved.");
}
// "with the Leupold VX-Freedom 3-9x40" or "with no sight": the sight a record was made with.
function gsxZdWith(zd) { var s = zd.hold.filter(function (e) { return e.k === "sight"; })[0]; return !s || s.id === "none" ? "with no sight" : "with the " + s.n; }
// Removes the record. Returns true when it is gone.
function gsxZdDrop(gun) {
  var w = gsxZdW(gun);
  if (!w || w.amb) return false;
  if (w.bid) gsxZdbPut(w.bid, w.gun, null); else gsxZeroEdit(w.gun, function (rec) { delete rec.zd; });
  gsxZdBump();
  return !gsxZdAt(w);
}
// ---------- records of saved builds that are deleted (round 12)
// The ids of the saved builds in every library kept on this device (each profile's and the one for no profile) and
// on screen, or null when a library cannot be read.
function gsxRecLive() {
  var live = Object.create(null);
  try {
    var ls = window.localStorage, keys = [];
    for (var i = 0; i < ls.length; i++) keys.push(ls.key(i));
    for (var j = 0; j < keys.length; j++) {
      var k = keys[j];
      if (typeof k !== "string" || (k !== "gunsemble:library" && k.indexOf("gunsemble:library:") !== 0)) continue;
      var arr = JSON.parse(ls.getItem(k));
      if (!Array.isArray(arr)) return null;
      arr.forEach(function (b) { if (b && typeof b.id === "string") live[b.id] = 1; });
    }
  } catch (e) { return null; }
  gsxSavedBuilds().forEach(function (b) { if (b && typeof b.id === "string") live[b.id] = 1; });
  return live;
}
// The saved build an owner record key belongs to ("b:<id>@<gun>"), or null for a gun's own ("f:<gun>").
function gsxOwnBid(k) { return typeof k === "string" && k.indexOf("b:") === 0 ? k.slice(2).split("@")[0] : null; }
// Removes every record kept with these saved builds: their zero records and owner file records, for every gun.
function gsxRecDrop(ids) {
  var set = Object.create(null); ids.forEach(function (id) { if (typeof id === "string") set[id] = 1; });
  var zdb = gsxZdbAll(), z = false;
  Object.keys(zdb).forEach(function (id) { if (set[id]) { delete zdb[id]; z = true; } });
  if (z) gsxZdbWrite(zdb);
  var own = gsxOwnRecords(), o = false;
  Object.keys(own).forEach(function (k) { var id = gsxOwnBid(k); if (id !== null && set[id]) { delete own[k]; o = true; } });
  if (o) { try { window.localStorage.setItem(GSX_OWN_KEY, JSON.stringify(own)); } catch (e) {} }
  var miss = gsxRecMiss(), m = false;
  Object.keys(miss).forEach(function (id) { if (set[id]) { delete miss[id]; m = true; } });
  if (m) gsxRecMissWrite(miss);
  if (z || o) gsxZdBump();
}
// A saved build deleted from the library takes its records with it, once no library on this device has it.
function gsxRecGone(id) { var live = gsxRecLive(); if (typeof id === "string" && live && !live[id]) gsxRecDrop([id]); }
// Records kept with a saved build that is in no library on this device (deleted in another tab, dropped when the
// library was full, or in a deleted profile) are removed once it has been missing for 30 days, counted from the
// first page load that finds it missing. A saved build that comes back meanwhile (a tab that still had it saves its
// library again) keeps them. Runs when the page loads, and only when every library can be read.
var GSX_REC_MISS_KEY = "gunsemble:records-missing", GSX_REC_GRACE = 30;
function gsxRecMiss() { try { var o = JSON.parse(window.localStorage.getItem(GSX_REC_MISS_KEY) || "{}"); return gsxObj(o) ? o : {}; } catch (e) { return {}; } }
function gsxRecMissWrite(m) { try { if (Object.keys(m).length) window.localStorage.setItem(GSX_REC_MISS_KEY, JSON.stringify(m)); else window.localStorage.removeItem(GSX_REC_MISS_KEY); } catch (e) {} }
function gsxRecSweep() {
  var live = gsxRecLive();
  if (!live) return;
  var ids = Object.create(null);
  Object.keys(gsxZdbAll()).forEach(function (id) { ids[id] = 1; });
  Object.keys(gsxOwnRecords()).forEach(function (k) { var id = gsxOwnBid(k); if (id) ids[id] = 1; });
  var miss = gsxRecMiss(), today = gsxToday(), ch = false, drop = [];
  Object.keys(miss).forEach(function (id) { if (!ids[id] || live[id]) { delete miss[id]; ch = true; } });
  Object.keys(ids).forEach(function (id) {
    if (live[id]) return;
    var at = gsxHas(miss, id) ? miss[id] : null, n = typeof at === "string" && gsxDayOk(at) ? gsxDaysSince(at) : null;
    if (n == null) { miss[id] = today; ch = true; }
    else if (n >= GSX_REC_GRACE) drop.push(id);
  });
  if (ch) gsxRecMissWrite(miss);
  if (drop.length) gsxRecDrop(drop);
}
// Added to the library's question before a saved build is deleted: what goes with it.
function gsxDelNote(id) {
  try {
    if (typeof id !== "string") return "";
    var zdb = gsxZdbAll(), z = gsxHas(zdb, id) && gsxObj(zdb[id]) && Object.keys(zdb[id]).length > 0;
    var own = gsxOwnRecords(), o = Object.keys(own).some(function (k) { return gsxOwnBid(k) === id && gsxOwnFilled(own[k]).length > 0; });
    return z && o ? " Its zero record and owner file records are deleted with it." : z ? " Its zero record is deleted with it." : o ? " Its owner file records are deleted with it." : "";
  } catch (e) { return ""; }
}
// Dialog keyboard care for the owner dialogs: focus moves into the dialog when it opens, Tab and Shift+Tab stay
// inside it, Escape closes it, and focus goes back to the control that opened it.
var GSX_FOCUSABLE = 'button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
function gsxUseDialog(ref, close) {
  var R = gsxR();
  R.useEffect(function () {
    var back = document.activeElement, box = ref.current;
    var list = function () { return box ? [].filter.call(box.querySelectorAll(GSX_FOCUSABLE), function (x) { return x.getClientRects().length > 0; }) : []; };
    var first = list()[0]; if (first) try { first.focus(); } catch (e) {}
    var f = function (e) {
      if (e.key === "Escape") {
        e.stopPropagation(); e.preventDefault();
        // a part of the dialog that takes Escape itself (data-gsx-esc: the boxes that correct a zero record's words) is
        // closed first, as its Cancel button does, so what is being corrected is not lost with the whole card
        var own = e.target && e.target.closest ? e.target.closest("[data-gsx-esc]") : null;
        if (own && box && box.contains(own)) { try { own.dispatchEvent(new CustomEvent("gsx-esc")); } catch (x) {} return; }
        close(); return;
      }
      // The app's search shortcuts ("/", Ctrl or Cmd + K) stay off while a dialog is open: they would swap the
      // build behind it. The key still types into a box.
      var cmdK = (e.metaKey || e.ctrlKey) && String(e.key).toLowerCase() === "k";
      if (e.key === "/" || cmdK) { e.stopPropagation(); if (cmdK) e.preventDefault(); return; }
      if (e.key !== "Tab" || !box) return;
      var els = list(); if (!els.length) return;
      var a = els[0], z = els[els.length - 1], cur = document.activeElement;
      if (!box.contains(cur)) { e.preventDefault(); a.focus(); }
      else if (e.shiftKey && cur === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && cur === z) { e.preventDefault(); a.focus(); }
    };
    window.addEventListener("keydown", f, true);
    return function () { window.removeEventListener("keydown", f, true); if (back && back.focus && document.body.contains(back)) try { back.focus(); } catch (e) {} };
  }, []);
}
// A number box that keeps what is being typed as text, so a half-typed figure ("0.", "-", an empty box) is never
// rewritten under the owner's fingers. While typing, it hands on a number whenever the text is one from min to
// max, and null when the box is emptied. Text the card cannot use (a figure outside the range, or something the
// browser cannot read as a number, such as "1e") changes nothing more; leaving the box with it, or closing the
// card with it, puts back the figure from before the typing started (own: the owner's figure, or null for the
// card's own), and the box says so and shows the figure in use again.
// epoch: a number the parent raises when it replaces the figures from outside the box (Forget, another build).
// The box then drops what was being typed and puts nothing back.
function GsxNum(props) {
  var R = gsxR(), _t = R.useState(null), txt = _t[0], setTxt = _t[1], _r = R.useState(null), rej = _r[0], setRej = _r[1];
  // m: what the handlers and the clean-up share. was: the figure before the typing started ({ n }), while the box
  // has focus; bad: the browser cannot read the text as a number
  var m = R.useRef({ was: null, bad: false, focus: false, epoch: props.epoch, txt: null, onNum: props.onNum }).current;
  var cur = props.own === undefined ? props.value : props.own;
  var good = function (t) { return gsxNumIn(parseFloat(t), props.min, props.max); };
  var unusable = function (t) { return m.bad || (t != null && t.trim() !== "" && good(t) == null); };
  if (m.epoch !== props.epoch) {
    m.epoch = props.epoch; m.bad = false; m.was = m.focus ? { n: cur } : null;
    if (txt != null) setTxt(null);
    if (rej != null) setRej(null);
  }
  m.txt = txt; m.onNum = props.onNum; m.unusable = unusable;
  // closing the card with unusable text in a box (Escape) puts the earlier figure back, as leaving the box does
  R.useEffect(function () { return function () { if (m.was && m.unusable(m.txt)) m.onNum(m.was.n); }; }, []);
  return gsxH(R.Fragment, null,
    gsxH("input", { id: props.id, className: "gsx-own-in gsx-num", style: props.style, type: "number", inputMode: props.inputMode === null ? undefined : props.inputMode || "decimal", min: props.min, max: props.max, step: props.step,
      value: txt != null ? txt : props.value == null ? "" : String(props.value), "aria-describedby": [props.describedby, rej != null ? props.id + "-e" : null].filter(Boolean).join(" ") || undefined,
      onFocus: function () { m.focus = true; m.was = { n: cur }; },
      onChange: function (e) {
        var t = e.target.value;
        m.bad = !!(e.target.validity && e.target.validity.badInput);
        setTxt(t); setRej(null);
        if (m.bad) return;
        if (t.trim() === "") { props.onNum(null); return; }
        var n = good(t); if (n != null) props.onNum(n);
      },
      onBlur: function () {
        if (unusable(txt)) { setRej(m.bad ? "" : txt.trim().slice(0, 12)); if (m.was) props.onNum(m.was.n); }
        setTxt(null); m.was = null; m.bad = false; m.focus = false;
      } }),
    // The message is put into a live region that is already on the page, so a screen reader announces it.
    gsxH("div", { id: props.id + "-e", role: "status" },
      rej != null ? gsxH("p", { className: "gsx-own-note gsx-lvl-warn", style: { marginTop: "4px" } }, (rej ? "“" + rej + "” was not used." : "What you typed was not a number, so it was not used.") + " Type " + props.range + ".") : null));
}
// A platform's name for the middle of a sentence: "Bolt-action rifle" -> "bolt-action rifle"; "AR-15 rifle" and "1911 pistol" stay.
function gsxMidName(n) { return /^[A-Z][a-z]/.test(n) ? n.charAt(0).toLowerCase() + n.slice(1) : n; }
// One difference between the setup on record and the one on screen, as a line of text.
function gsxZdLine(x) { return x.t || (x.a === x.b ? x.l + ": another listing of " + x.b : x.l + ": was " + x.a + ", now " + x.b); }
// "Your zero" on the zero card: the zero on record for this gun, whether the build on screen is still the setup
// it was shot with, and the buttons that record and remove it. A record is replaced only on a second press.
// props: gun; zd (the record, or null); now (gsxZdNow: the setup on screen); zc (the zero distance the card is on);
// model (the listed firearm's name) or plat (the platform's name, for a build without a listing); nLoads (how many
// loads the card's Load list holds); slug (a shotgun build, whose loads fire slugs, not bullets)
// Round 13: the owner can type the ammunition they zeroed with and its lot number. A new zero gets its own two boxes,
// which start empty ("Same ammunition as before" copies in what was typed for the zero on record), so the words
// typed for one zero never reach another by themselves. What was typed for the zero on record is corrected with
// Change (Add it when nothing was typed), which writes those two words and nothing else. One of the two forms is
// open at a time, so two pairs of boxes with the same labels are never on screen together.
var GSX_ZD_DAYMSG = "That day cannot be right. Pick the day you zeroed: today or an earlier day.", GSX_ZD_DAYMSG0 = "Pick the day you zeroed: today or an earlier day.";
function GsxZd(props) {
  var R = gsxR(), zd = props.zd, now = props.now, zc = props.zc, w = props.where || { gun: props.gun, bid: null }, loose = props.loose;
  var _d = R.useState(gsxToday), day = _d[0], setDay = _d[1];
  // msg: what the last press did ({ t: the text, w: drawn as a warning })
  // Two status lines: msg, under the buttons, says what the last press there did; amMsg, under the ammunition line, what
  // the last Save or Cancel there did ({ t: the text, w: drawn as a warning }). A new message in one empties the other,
  // so an old one never stands beside it.
  var _m = R.useState({ t: "", w: false }), msg = _m[0], setMsg = _m[1];
  var _s = R.useState({ t: "", w: false }), amMsg = _s[0], setAmMsg = _s[1], none = { t: "", w: false };
  var say = function (t, w) { setMsg({ t: t, w: !!w }); setAmMsg(none); }, amSay = function (t, w) { setAmMsg({ t: t, w: !!w }); setMsg(none); };
  // The Remove button stays in place once a record has been here, so keyboard focus is not lost when it is pressed.
  var _h = R.useState(!!zd), had = _h[0], setHad = _h[1];
  // armed: Replace has been pressed once and the owner is being asked to press again; rmAsk: the same for Remove
  var _a = R.useState(false), armed = _a[0], setArmed = _a[1], recBtn = R.useRef(null), refocus = R.useRef(false);
  var _q = R.useState(false), rmAsk = _q[0], setRmAsk = _q[1];
  // typed: what is in the boxes for a new zero; ed: the boxes that correct what was typed for the zero on record, open
  // ({ am, lot, sig: the record they were opened for, gsxZdSig }) or closed (null)
  var _t = R.useState({ am: "", lot: "" }), typed = _t[0], setTyped = _t[1];
  var _o = R.useState(null), ed = _o[0], setEd = _o[1];
  // Escape in those boxes closes them as Cancel does (gsxUseDialog sends "gsx-esc" to the part marked data-gsx-esc)
  var edRef = R.useRef(null), escRef = R.useRef(null);
  R.useEffect(function () {
    var el = edRef.current; if (!el) return;
    var f = function () { if (escRef.current) escRef.current(); };
    el.addEventListener("gsx-esc", f);
    return function () { el.removeEventListener("gsx-esc", f); };
  }, [!!ed]);
  var diff = zd ? gsxZdDiff(zd, now) : [], parts = zd ? gsxZdFollows(now.hold, zd.hold) : gsxZdFollows(now.hold);
  var sightOf = function (h) { return h.filter(function (e) { return e.k === "sight"; })[0] || null; };
  var sNow = sightOf(now.hold), sRec = zd ? sightOf(zd.hold) : null;
  var noSight = !sNow || sNow.id === "none", recNoSight = !!sRec && sRec.id === "none";
  var amTxt = gsxZdAmTxt(zd), hasTyped = !!amTxt, shot = props.slug ? "slug" : "bullet";
  // What was said about the last press no longer describes the card once the setup or the zero distance changes.
  var sigNow = [now.cart, now.load, zc].concat(now.hold.map(function (e) { return e.id + (e.o ? "@" + e.o : ""); })).join("|"), seen = R.useRef(sigNow);
  if (seen.current !== sigNow) { seen.current = sigNow; if (msg.t) setMsg({ t: "", w: false }); if (armed) setArmed(false); if (rmAsk) setRmAsk(false); if (amMsg.t) setAmMsg({ t: "", w: false }); }
  // A record made, replaced or removed somewhere else (another tab) ends it too; mine: the change was this card's own.
  // Once there is no record, there is nothing to correct, so the boxes for that close.
  var zdSig = gsxZdSig(zd), seenZd = R.useRef(zdSig), mine = R.useRef(false);
  // Boxes open to correct the record's words close too: the words in them were for the record as it was, and saving
  // them would put them on a record they were never typed for. The owner is told, and focus stays in the card.
  if (seenZd.current !== zdSig) {
    seenZd.current = zdSig;
    if (!mine.current) {
      if (msg.t) setMsg(none); if (armed) setArmed(false); if (rmAsk) setRmAsk(false); if (amMsg.t) setAmMsg(none);
      if (ed) {
        setEd(null);
        if (zd) { setAmMsg({ t: "Your zero on record was changed in another tab, so what you typed here was not saved.", w: true }); gsxFocusAfter(["gsx-zd-am-edit", "gsx-zd-rec"]); }
        else { setMsg({ t: "Your zero on record was removed in another tab, so what you typed for it was not saved.", w: true }); gsxFocusAfter(["gsx-zd-rec"]); }
      }
    }
    mine.current = false;
    if (rmAsk) setRmAsk(false);
    if (!zd && ed) setEd(null);
  }
  // "Keep the record" leaves the page when it is pressed: focus goes back to the button beside it
  R.useEffect(function () { if (!refocus.current) return; refocus.current = false; try { if (recBtn.current) recBtn.current.focus(); } catch (e) {} });
  gsxUseFocusAfter();
  // a change in the boxes for a new zero, like a change of day, ends a Replace question that is waiting
  var putTyped = function (v) { setTyped(v); if (armed || rmAsk) { setArmed(false); setRmAsk(false); setMsg(none); } };
  var record = function () {
    if (!gsxZdDayOk(day, 0)) { setArmed(false); say(day ? GSX_ZD_DAYMSG : GSX_ZD_DAYMSG0, true); return; }
    var tA = gsxZdTyped(typed.am, GSX_ZD_AM), tL = gsxZdTyped(typed.lot, GSX_ZD_LOT);
    if (zd && !armed) {
      // the setup, the day and the distance on record already: there is nothing to replace. What is typed for it is
      // corrected with Change, so that a fix never records the zero again.
      if (!diff.length && gsxZdSameKinds(zd.hold, now.hold) && zd.at === day && zd.d === zc) {
        // other words typed for it go into the boxes that correct its words, ready to save, and leave the boxes for a
        // new zero (left there, they would sit under the record looking like the place to change it)
        if (!!(tA || tL) && (tA !== (zd.am || "") || tL !== (zd.lot || ""))) {
          setTyped({ am: "", lot: "" });
          setEd({ am: tA, lot: tL, sig: gsxZdSig(zd) });
          amSay("This is already on record: " + zc + " yd zero, shot " + gsxDateNice(day) + ". What you typed is in the boxes above: press Save to keep it with this zero, or Cancel.");
          gsxFocusAfter(["gsx-zd-ed-save"]);
          return;
        }
        say("This is already on record: " + zc + " yd zero, shot " + gsxDateNice(day) + ".");
        return;
      }
      setArmed(true);
      say("This replaces your " + zd.d + " yd zero shot " + gsxDateNice(zd.at) + " with a " + zc + " yd zero shot " + gsxDateNice(day) + "." + (diff.length ? " Do it only after you have zeroed the setup shown here at the range." : "")
        + (hasTyped && !tA && !tL ? " The ammunition you typed for the old one is not carried over." : "") + " Press Replace it to go on.", true);
      return;
    }
    var was = gsxZdSig(zd), ok = gsxZdPut(w, day, zc, now, { am: tA, lot: tL });
    mine.current = ok && gsxZdSig(gsxZdAt(w)) !== was;
    // the boxes are emptied once the browser has kept the record: left filled, they would sit under the new record
    // looking like the place to change it
    if (ok) { setHad(true); setTyped({ am: "", lot: "" }); }
    setArmed(false);
    say(ok ? "Recorded: " + zc + " yd zero, shot " + gsxDateNice(day) + "." : "This browser is not letting Gunsemble save the record.", !ok);
  };
  var keep = function () { setArmed(false); say("Nothing was changed."); refocus.current = true; };
  // Remove asks first, like Replace: the first press says what goes and turns the button into "Remove it", with
  // "Keep the record" beside it. Nothing is removed until the second press.
  var remove = function () {
    if (!zd) return;
    if (!rmAsk) {
      setArmed(false); setRmAsk(true);
      say("This removes your " + zd.d + " yd zero shot " + gsxDateNice(zd.at) + (hasTyped ? ", with the ammunition you typed for it" : "") + ". Press Remove it to go on.", true);
      return;
    }
    setRmAsk(false);
    var ok = gsxZdDrop(w);
    mine.current = ok;
    say(ok ? GSX_ZD_GONE : "This browser would not let Gunsemble remove the record.", !ok);
  };
  var keepRm = function () { setRmAsk(false); say("Nothing was changed."); gsxFocusAfter(["gsx-zd-rm"]); };
  // the record shared by the gun's unsaved builds moves to the saved build on screen; focus goes to the record button
  var move = function () {
    if (!loose || !w.bid) return;
    var r = gsxZdMove(w);
    mine.current = r > 0;
    if (r > 0) { setHad(true); refocus.current = true; }
    setArmed(false);
    say(r === 1 ? "Record moved to “" + w.name + "”." : r === 2 ? "Record copied to “" + w.name + "”. This browser would not let Gunsemble remove the shared one, so unsaved builds still show it."
      : r === -1 ? "Nothing was moved: “" + w.name + "” already has a zero record." : "Nothing was moved. This browser is not letting Gunsemble save the change.", r !== 1);
  };
  // the boxes that correct what was typed for the zero on record: they open filled in, focus goes to the first, and
  // a Replace question that is waiting ends
  var openEd = function () {
    if (!zd) return;
    if (rmAsk) setRmAsk(false);
    setEd({ am: zd.am || "", lot: zd.lot || "", sig: gsxZdSig(zd) }); setAmMsg(none); setMsg(none);
    if (armed) setArmed(false);
    gsxFocusAfter(["gsx-zd-ed-am"]);
  };
  // Save writes the two typed fields and nothing else; both boxes emptied takes away what was typed. A save the
  // browser refuses leaves the boxes open with the text in them. Focus goes back to Change (or Add it), which reads
  // the line again.
  var saveEd = function () {
    if (!zd || !ed) return;
    var a = gsxZdTyped(ed.am, GSX_ZD_AM), l = gsxZdTyped(ed.lot, GSX_ZD_LOT);
    if (a === (zd.am || "") && l === (zd.lot || "")) { setEd(null); amSay("Nothing was changed."); gsxFocusAfter(["gsx-zd-am-edit"]); return; }
    mine.current = true;
    var r = gsxZdTypedPut(w, a, l, ed.sig);
    if (r !== 1) mine.current = false;
    // the record was changed or removed in another tab after the boxes were opened: nothing is written over it
    if (r === -2 || r === 0) { setEd(null); if (r === -2) { amSay("Your zero on record was changed in another tab, so what you typed here was not saved.", true); gsxFocusAfter(["gsx-zd-am-edit", "gsx-zd-rec"]); } else { say("Your zero on record was removed in another tab, so what you typed for it was not saved.", true); gsxFocusAfter(["gsx-zd-rec"]); } return; }
    if (r !== 1) { amSay("Nothing was saved. This browser is not letting Gunsemble save the change.", true); return; }
    setEd(null);
    amSay(a || l ? "Saved with your record." : "What you typed was removed from your record.");
    gsxFocusAfter(["gsx-zd-am-edit"]);
  };
  var cancelEd = function () { setEd(null); amSay("Nothing was changed."); gsxFocusAfter(["gsx-zd-am-edit"]); };
  escRef.current = cancelEd;
  // The two boxes (pre: the id they start with; v: { am, lot }; put: takes the new { am, lot }; d1, d2: the ids each
  // box is read with). The lot is a text box: a number box would drop a leading zero and refuse letters.
  var boxes = function (pre, v, put, d1, d2) {
    var on = function (k) { return function (e) { var o = { am: v.am, lot: v.lot }; o[k] = e.target.value; put(o); }; };
    return [
      gsxH("div", { key: pre + "-am", style: { marginTop: "8px" } },
        gsxH("label", { className: "gsx-k gsx-own-lbl", htmlFor: pre + "-am" }, "Ammunition you zeroed with (optional)"),
        gsxH("input", { id: pre + "-am", className: "gsx-own-in", type: "text", maxLength: GSX_ZD_AM, autoComplete: "off", value: v.am, "aria-describedby": d1, onChange: on("am") }),
        gsxH("p", { id: pre + "-am-h", className: "gsx-own-note", style: { marginTop: "2px" } }, "As printed on the box: maker, product name and " + shot + " weight.")),
      gsxH("div", { key: pre + "-lot", style: { marginTop: "8px" } },
        gsxH("label", { className: "gsx-k gsx-own-lbl", htmlFor: pre + "-lot" }, "Lot number (optional)"),
        gsxH("input", { id: pre + "-lot", className: "gsx-own-in", type: "text", maxLength: GSX_ZD_LOT, autoComplete: "off", spellCheck: false, value: v.lot, "aria-describedby": d2, onChange: on("lot") }),
        gsxH("p", { id: pre + "-lot-h", className: "gsx-own-note", style: { marginTop: "2px" } }, "As printed on the box. An ammunition recall can cover only some lots. Gunsemble does not check your lot against recalls."))
    ];
  };
  // the same as two or more saved builds: which one it is comes first
  if (w.amb) return gsxH("section", { className: "gsx-card", style: { padding: "10px 12px" }, "aria-label": "Your zero" },
    gsxH("p", { className: "gsx-k" }, "Your zero"),
    gsxH(GsxLinkPick, { id: "gsx-zd-pick", amb: w.amb, text: "This build is the same as your saved builds " + gsxAmbNames(w.amb) + ". Pick the one it is to see and record its zero:", focus: ["gsx-zd-whose", "gsx-zd-rec"] }),
    gsxH("p", { className: "gsx-own-note", style: { marginTop: "6px" } }, gsxZdWhose(w, props.model, props.plat)));
  var badDay = msg.t === GSX_ZD_DAYMSG || msg.t === GSX_ZD_DAYMSG0;
  var looseAm = loose ? gsxZdAmNodes(loose, false) : null;
  // what a press of the button will put on record: the load is picked further up the card, out of sight here
  var will = "This will record: " + zc + " yd zero, " + (noSight ? "no sight (none is on the build)" : sNow.n + (sNow.o ? " (" + gsxZdOffTxt(sNow.o) + ")" : "")) + ", and the load picked on this card, " + now.ln + "."
    + (props.nLoads > 1 ? " If the Load list above has the " + shot + " you shot, pick it first." : "");
  // recording a zero: the day, the boxes for its ammunition, the line on what a press records, and the buttons. Under
  // a record it is headed "Zeroed again?", which also names the group.
  var form = gsxH("div", zd ? { role: "group", "aria-labelledby": "gsx-zd-again" } : null,
    zd ? gsxH("p", { id: "gsx-zd-again", className: "gsx-v", style: { marginTop: "12px" } }, "Zeroed again? Record the new zero here.") : null,
    gsxH("div", { style: { marginTop: "8px" } },
      gsxH("label", { className: "gsx-k gsx-own-lbl", htmlFor: "gsx-zd-day" }, "Day you zeroed"),
      gsxH("input", { id: "gsx-zd-day", className: "gsx-own-in", type: "date", min: GSX_ZD_DAY0, max: gsxToday(), value: day, style: { maxWidth: "190px" }, "aria-invalid": badDay ? "true" : undefined, "aria-describedby": badDay ? "gsx-zd-msg" : undefined,
        onChange: function (e) { setDay(e.target.value); if (msg.t) setMsg({ t: "", w: false }); if (armed) setArmed(false); if (rmAsk) setRmAsk(false); } })),
    boxes("gsx-zd", typed, putTyped, "gsx-zd-am-h gsx-zd-am-note", "gsx-zd-lot-h gsx-zd-am-note"),
    hasTyped ? gsxH("div", { className: "gsx-own-btns", style: { marginTop: "6px" } },
      gsxH("button", { type: "button", id: "gsx-zd-same", className: "gsx-btn ghost", "aria-describedby": "gsx-zd-amline", onClick: function () { putTyped({ am: zd.am || "", lot: zd.lot || "" }); gsxFocusAfter(["gsx-zd-am"]); } }, "Same ammunition as before")) : null,
    gsxH("p", { id: "gsx-zd-am-note", className: "gsx-own-note", style: { marginTop: "6px" } }, "Kept with the record as you typed it. The card's figures stay worked out for the load picked on this card."),
    gsxOwnSrcs(["hornadyLot"]),
    armed || rmAsk ? null : gsxH("p", { id: "gsx-zd-will", className: "gsx-d", style: { marginTop: "8px" } }, will),
    gsxH("div", { className: "gsx-own-btns", style: { marginTop: "8px" } },
      // while Remove is asking, its two answers are the only buttons: the Remove button keeps its place (and focus)
      rmAsk ? null : gsxH("button", { key: "rec", ref: recBtn, type: "button", id: "gsx-zd-rec", className: "gsx-btn", "aria-describedby": armed ? undefined : "gsx-zd-will", onClick: record }, armed ? "Replace it" : zd ? "Replace with a new " + zc + " yd zero" : "Record my " + zc + " yd zero"),
      armed ? gsxH("button", { key: "keep", type: "button", id: "gsx-zd-keep", className: "gsx-btn ghost", onClick: keep }, "Keep the record")
        : zd || had ? gsxH("button", { key: "rm", type: "button", id: "gsx-zd-rm", className: "gsx-btn ghost gsx-own-rm", "aria-disabled": zd ? undefined : "true", "aria-describedby": rmAsk ? "gsx-zd-msg" : undefined, onClick: remove }, rmAsk ? "Remove it" : "Remove this record") : null,
      rmAsk ? gsxH("button", { key: "rmkeep", type: "button", id: "gsx-zd-rmkeep", className: "gsx-btn ghost", onClick: keepRm }, "Keep the record") : null));
  return gsxH("section", { className: "gsx-card", style: { padding: "10px 12px" }, "aria-label": "Your zero" },
    gsxH("p", { className: "gsx-k" }, "Your zero"),
    w.bid ? gsxH("p", { id: "gsx-zd-whose", tabIndex: -1, className: "gsx-d", style: { marginTop: "2px" } }, gsxZdTop(w)) : null,
    !zd && loose && w.bid ? gsxH("div", { id: "gsx-zd-loose", className: "gsx-item", style: { marginTop: "8px" } }, gsxH("span", { className: "gsx-lvl-note" }, gsxIcon("info", 15)), gsxH("div", { style: { minWidth: 0 } },
      gsxH("p", { className: "gsx-v", style: { fontWeight: 600 } }, "A zero record shared by unsaved builds"),
      gsxH("p", { className: "gsx-d" }, gsxCap1(gsxZdShared(props.model, props.plat)) + " share this record: " + loose.d + " yd zero " + gsxZdWith(loose) + ", shot " + gsxDateNice(loose.at),
        looseAm ? gsxH(R.Fragment, null, "; ammunition you zeroed with, as you typed it: ", looseAm) : ", load picked " + gsxStop(loose.ln), " If it is for this gun, move it to “" + w.name + "”. It then stops showing on unsaved builds."),
      gsxH("div", { className: "gsx-own-btns", style: { marginTop: "6px" } }, gsxH("button", { type: "button", id: "gsx-zd-move", className: "gsx-btn", onClick: move }, "Move the record to this saved build")))) : null,
    !zd ? gsxH("p", { className: "gsx-d", style: { marginTop: "2px" } }, "Zeroed (sighted in) at the range? Record it here. Gunsemble will then tell you when " + (parts.length ? "the " + gsxAndList(parts, "or") + " shown here is not the one you zeroed with, or when another load is picked." : "another load is picked.")) : null,
    zd ? gsxH("p", { className: "gsx-v", style: { marginTop: "2px" } }, "On record: " + zd.d + " yd zero, " + gsxZdDay(zd) + ". Load picked on the card: " + gsxStop(zd.ln)) : null,
    // what the owner typed for this zero, as they typed it, with the button that corrects it
    zd ? gsxH("div", { id: "gsx-zd-amrow", style: { marginTop: "6px" } },
      gsxH("div", { style: { display: "flex", flexWrap: "wrap", gap: "6px 10px", alignItems: "center" } },
        gsxH("p", { id: "gsx-zd-amline", className: "gsx-d", style: { margin: 0, flex: "1 1 220px", minWidth: 0, overflowWrap: "anywhere" } }, hasTyped ? gsxH(R.Fragment, null, "Ammunition you zeroed with, as you typed it: ", gsxZdAmNodes(zd)) : "Ammunition you zeroed with: not added."),
        ed ? null : gsxH("button", { type: "button", id: "gsx-zd-am-edit", className: "gsx-btn ghost", "aria-describedby": "gsx-zd-amline", onClick: openEd }, hasTyped ? "Change" : "Add it")),
      ed ? gsxH("div", { id: "gsx-zd-ed", ref: edRef, "data-gsx-esc": "1", role: "group", "aria-label": "Ammunition for your zero of " + gsxDateNice(zd.at) },
        boxes("gsx-zd-ed", ed, function (v) { setEd(function (c) { return c ? { am: v.am, lot: v.lot, sig: c.sig } : c; }); }, "gsx-zd-ed-am-h gsx-zd-ed-note", "gsx-zd-ed-lot-h"),
        gsxOwnSrcs(["hornadyLot"]),
        gsxH("p", { id: "gsx-zd-ed-note", className: "gsx-d", style: { marginTop: "8px" } }, "Only for your zero of " + gsxDateNice(zd.at) + ". Zeroed again with other ammunition since? Cancel and record a new zero instead."),
        gsxH("div", { className: "gsx-own-btns", style: { marginTop: "6px" } },
          gsxH("button", { type: "button", id: "gsx-zd-ed-save", className: "gsx-btn", "aria-describedby": "gsx-zd-ed-note", onClick: saveEd }, "Save"),
          gsxH("button", { type: "button", id: "gsx-zd-ed-cancel", className: "gsx-btn ghost", onClick: cancelEd }, "Cancel"))) : null,
      // in the page from the start, so a screen reader announces what Save or Cancel did
      gsxH("p", { id: "gsx-zd-am-msg", className: "gsx-own-note" + (amMsg.w ? " gsx-lvl-warn" : ""), role: "status", style: { marginTop: amMsg.t ? "4px" : 0 } }, amMsg.t),
      gsxH("p", { className: "gsx-d", style: { marginTop: "4px" } }, "Shooting other ammunition now? It can move where your shots land: shoot a group with it at a target to check your zero before you rely on it."),
      gsxOwnSrcs(["siAmmo"])) : null,
    zd && diff.length ? gsxH("div", { className: "gsx-item warn", style: { marginTop: "8px" } }, gsxH("span", { className: "gsx-lvl-warn" }, gsxIcon("warn", 15)), gsxH("div", { style: { minWidth: 0 } },
      gsxH("p", { className: "gsx-v", style: { fontWeight: 600 } }, "The build on screen is not the setup you zeroed with"),
      gsxH("ul", { className: "gsx-own-ul" }, diff.map(function (x, i) { return gsxH("li", { key: i }, gsxZdLine(x)); })),
      recNoSight && !noSight ? gsxH("p", { className: "gsx-d", style: { marginTop: "4px" } }, "This record was made with no sight on the build. If the sight shown here is the one you zeroed with, record again and pick the day you zeroed.") : null,
      gsxH("p", { className: "gsx-d", style: { marginTop: "4px" } }, (diff.some(function (x) { return x.k !== "pos"; }) ? "Changes like these can move where your shots land. " : "") + "If your gun is set up like this now, shoot a group at a target to check your zero before you rely on it."),
      // the sources sit with the sentence they back, so they show whether or not the card could work out a path
      gsxOwnSrcs(gsxZdSrcs(diff)))) : null,
    zd && !diff.length ? gsxH("p", { className: "gsx-d", style: { marginTop: "6px", display: "flex", gap: "6px", alignItems: "flex-start" } }, gsxH("span", { className: "gsx-lvl-note", style: { display: "inline-flex" } }, gsxIcon("info", 14)),
      gsxH("span", null, parts.length ? "The build on screen has the same " + gsxAndList(parts) + " as when you recorded, and the same load picked on this card." : "The build on screen has the same load picked on this card as when you recorded.")) : null,
    zd && !diff.length ? gsxH("p", { className: "gsx-d", style: { marginTop: "4px" } }, "Gunsemble sees only what is picked on this screen, not your gun. It cannot tell what has happened to the gun since that day.") : null,
    noSight && (!zd || recNoSight) ? gsxH("p", { className: "gsx-own-note gsx-lvl-warn", style: { marginTop: "4px" } }, zd ? "This record was made with no optic or sights on the build, so it cannot follow your sight. Add yours to the build and record again." : "This build has no optic or sights on it, so a record made now cannot follow your sight. Add yours to the build first.") : null,
    zd && zd.d !== zc ? gsxH("p", { className: "gsx-own-note", style: { marginTop: "4px" } }, "This card is showing a " + zc + " yd zero. The record is for " + zd.d + " yd.") : null,
    // one form at a time: while the boxes that correct the record are open, recording a new zero waits
    ed ? null : form,
    // the message goes into a live region that is already on the page, so a screen reader announces it
    gsxH("p", { id: "gsx-zd-msg", className: "gsx-own-note" + (msg.w ? " gsx-lvl-warn" : ""), role: "status", style: { marginTop: msg.t ? "6px" : 0 } }, msg.t),
    gsxH("p", { className: "gsx-own-note", style: { marginTop: "6px" } }, gsxZdWhose(w, props.model, props.plat)),
    zd ? gsxH("p", { className: "gsx-own-note", style: { marginTop: "4px" } }, "To keep a copy, use Back up all your records in the Owner file.") : null);
}
function GsxZero() {
  var R = gsxR(); gsxOwnStyle();
  var st = gsxStore(), zIn = st(function (s) { return s.zero; }) || {}, zrev = st(function (s) { return s.zeroRev; });
  var def = ue(function (s) { return s.def; }), build = ue(function (s) { return s.build; });
  var cvs = R.useRef(null), _m = R.useState(""), msg = _m[0], setMsg = _m[1];
  var dlgRef = R.useRef(null); gsxUseDialog(dlgRef, function () { st.getState().close(); });
  // What the owner sets is filed on this device under this gun and setup (sig, GSX_ZERO_KEY) as it changes.
  var su = gsxZeroSetup(def, build), ch = su.ch, bc = su.bc, fa = su.fa, bbl = su.bbl, sh = su.sh, hDef = su.hDef, sig = su.sig;
  // The card's state belongs to the setup it was opened for (z.for). If the build changes under an open card (the
  // browser's back button, a link), the card starts again from that build's own figures and what is kept for it,
  // instead of carrying the other build's figures over and filing them under this one.
  var forNow = sig ? gsxZeroFor(sig) : null, stale = !!forNow && zIn.for !== forNow;
  var live = R.useMemo(function () { try { return stale ? gsxZeroInit(def, build) : null; } catch (e) { return null; } }, [stale, forNow]);
  var z = live ? live.z : zIn;
  // kept.at: date of what is kept on this device for this gun (null: nothing kept); ok: the browser keeps what is
  // written; forgot: the owner has just pressed Forget; stuck: the browser would not remove what was kept
  var keptNow = function () { var r0 = def && build ? gsxZeroRec(build.firearmId || def.id) : null; return { at: r0 && !gsxZeroSetEmpty(r0) ? r0.at : null, ok: gsxZeroCanKeep(), forgot: false, stuck: false }; };
  var _k = R.useState(keptNow), kept = _k[0], setKept = _k[1];
  // epoch goes up when the card's figures are replaced from outside its boxes (Forget, another build), so that a
  // box drops what was being typed into it
  var _e = R.useState(0), epoch = _e[0], setEpoch = _e[1];
  R.useEffect(function () { if (!live) return; st.setState({ zero: live.z }); setKept(keptNow()); setEpoch(function (n) { return n + 1; }); }, [live]);
  var L = bc ? bc.loads.find(function (l) { return l.id === z.load; }) || bc.loads[0] || null : null;
  // the zero on record for this gun (read again when it is recorded or removed), and the setup on screen in its terms
  var gunKey = def && build ? build.firearmId || def.id : null;
  // where it is kept: with the saved build on screen, or with the gun for builds that are not saved (round 12)
  var where = R.useMemo(function () { try { return def && build ? gsxZdWhere(def, build) : null; } catch (e) { return null; } }, [def, build, zrev]);
  var zdRec = R.useMemo(function () { try { return where ? gsxZdAt(where) : null; } catch (e) { return null; } }, [where, zrev]);
  // the record shared by the gun's unsaved builds, offered to the saved build on screen while it has none of its own
  var zdLoose = R.useMemo(function () { try { return where && where.bid && !zdRec && !gsxZdbHeld(where.bid, where.gun) ? gsxZdOf(where.gun) : null; } catch (e) { return null; } }, [where, zdRec, zrev]);
  var zdNow = R.useMemo(function () { try { return ch && L ? gsxZdNow(def, build, ch.key, L) : null; } catch (e) { return null; } }, [def, build, ch && ch.key, L && L.id]);
  // "Forgotten" is about the last press of Forget: it goes once a zero is recorded or removed
  R.useEffect(function () { setKept(function (k) { return k.forgot ? { at: k.at, ok: k.ok, forgot: false, stuck: false } : k; }); }, [zrev]);
  var est = L ? gsxVelAt(ch.key, L, bbl) : null;
  var v0 = z.v || (est ? Math.round(est.v) : null);
  var cls = L ? gsxZeroClass(ch.key, def, bbl, L) : "int", set = GSX_ZERO_SET[cls];
  // point-blank zero for the circle size picked (the middle size until the owner picks one); none for handguns
  var pbSizes = gsxPbSizes(cls), pbSize = pbSizes.indexOf(z.pb) >= 0 ? z.pb : pbSizes[1];
  var pb = R.useMemo(function () {
    if (!L || !L.bc || !v0 || !pbSizes.length) return null;
    try { return gsxPointBlank({ v0: v0, bc: L.bc, model: L.m || "G1", wGr: L.w, h: z.h || sh.h, altFt: z.alt || 0, tempF: z.temp == null ? 59 : z.temp }, pbSize); } catch (e) { return null; }
  }, [L && L.id, v0, z.h, z.alt, z.temp, pbSize, cls]);
  // The zero in use: the owner's pick from the set, or the point-blank zero while its Use button is on. The card
  // then follows that zero when the speed, sight height, air or circle size changes, and a zero the set does not
  // list gets its own chip and its own table row.
  // (A point-blank zero past the end of this card's distances cannot be put on the card.)
  var own = z.z || set.z, pbFits = !!pb && pb.z < set.max, pbUse = !!z.usePb && pbFits, zc = pbUse ? pb.z : own, byNum = function (a, b) { return a - b; };
  var zeros = set.zeros.indexOf(zc) < 0 ? set.zeros.concat([zc]).sort(byNum) : set.zeros;
  var dists = set.d.indexOf(zc) < 0 && zc < set.max ? set.d.concat([zc]).sort(byNum) : set.d;
  var sol = R.useMemo(function () {
    if (!L || !L.bc || !v0) return null;
    try { return gsxBalSolve({ v0: v0, bc: L.bc, model: L.m || "G1", wGr: L.w, h: z.h || sh.h, zero: zc, maxX: set.max, step: 5, xs: dists, windMph: z.wind == null ? 10 : z.wind, altFt: z.alt || 0, tempF: z.temp == null ? 59 : z.temp }); } catch (e) { return null; }
  }, [L && L.id, v0, z.h, zc, z.alt, z.temp, z.wind, cls]);
  var dfltOf = function (nz) {
    var nl = bc.loads.find(function (l) { return l.id === nz.load; }) || bc.loads[0], nc = gsxZeroClass(ch.key, def, bbl, nl);
    return { load: bc.loads[0].id, z: GSX_ZERO_SET[nc].z, h: hDef, pb: gsxPbSizes(nc)[1] };
  };
  var set2 = function (p) {
    var nz = Object.assign({}, st.getState().zero, p); st.setState({ zero: nz });
    if (sig) { var res = gsxZeroKeep(sig, nz, dfltOf(nz)); setKept({ at: res.at, ok: res.ok, forgot: false, stuck: false }); }
  };
  // The speed the owner typed before for a load from this barrel, if any.
  var keptV = function (id) { var r = sig ? gsxZeroRec(sig.gun) : null; return (r && r.v[sig.bbl + "|" + id]) || null; };
  // Forget: no settings are kept for this gun any more, and the card goes back to its own figures, the first load
  // listed included. A zero on record stays: it is a record of a day at the range, not a setting of the card, and
  // has its own Remove button. If the browser will not remove what was kept, the card says so and changes nothing.
  var forget = function () {
    if (!sig || kept.at == null) return;
    var all = gsxZeroAll(), cur = gsxZeroClean(all[sig.gun]), zdKeep = (cur && cur.zd) || gsxZdHeld(all[sig.gun]);
    if (zdKeep) all[sig.gun] = { zd: zdKeep }; else delete all[sig.gun];
    gsxZeroPut(all);
    if (!gsxZeroSetEmpty(gsxZeroClean(gsxZeroAll()[sig.gun]))) { setKept({ at: kept.at, ok: kept.ok, forgot: false, stuck: true }); return; }
    gsxLoadPickSet(null, null, null);
    var init = gsxZeroInit(def, build, true);
    if (init) st.setState({ zero: init.z });
    setKept({ at: null, ok: kept.ok, forgot: true, stuck: false }); setEpoch(function (n) { return n + 1; });
  };
  var hOwn = z.h != null && Math.abs(z.h - hDef) > 0.004;
  // the owner's group size at 100 yd, as typed (2 in until they type one)
  var grpN = gsxNumIn(z.grp, 0.1, 20), grp = grpN == null ? GSX_GRP_DEF : grpN;
  var unit = z.unit || "moa";
  var rows = sol && sol.ok ? dists.map(function (d) { return sol.rows.find(function (r) { return Math.abs(r.x - d) < 1e-6; }) || gsxBalAt(sol, d); }).filter(Boolean) : [];
  var close5 = sol && sol.ok ? gsxBalAt(sol, cls === "hg" ? 3 : 5) : null;
  // Sighting in: the distance shot at (the owner's pick, else the zero distance, or 100 yd for a zero past that).
  // The saved picture says where a group should land there whenever that is not the zero distance itself.
  var siDists = gsxSiDists(cls, zc, set.max), siPick = (z.si || {}).d, siD = siDists.indexOf(siPick) >= 0 ? siPick : gsxSiDefault(siDists, zc);
  var siRow = sol && sol.ok && siD !== zc ? gsxBalAt(sol, siD) : null;
  var siCard = siRow ? { d: siD, y: siRow.y } : null;
  var title = fa ? gsxFaName(fa) : def ? def.name || def.id : "Build";
  var opt = def && build ? gsxOpt(def, build, "optic") : null;
  var od = opt ? gsxOpticFor(opt) : null;
  var sightName = od ? od.b + " " + od.n : opt ? (opt.brand ? opt.brand + " " : "") + opt.name : def && build && (gsxOpt(def, build, "sights") || def.id === "ak") ? "iron sights" : "no optic or sights yet";
  var draw = function () { try { return gsxZeroPng(cvs.current, { title: title, cart: bc, L: L, v0: v0, est: est, z: zc, h: z.h || sh.h, unit: unit, rows: rows, sol: sol, bbl: bbl, pbOn: pbUse ? pb : null, grp: grp, si: siCard, optic: sightName, alt: z.alt || 0, temp: z.temp == null ? 59 : z.temp, wind: z.wind == null ? 10 : z.wind,
    zdAt: zdRec && zdNow && zdRec.d === zc && !gsxZdDiff(zdRec, zdNow).length ? zdRec.at : null }); } catch (e) { return null; } };
  var save = function () {
    var c = draw(); if (!c || !c.toBlob) { setMsg("Could not draw the card."); return; }
    c.toBlob(function (blob) { if (!blob) { setMsg("Could not draw the card."); return; } gsxSave("zero-card-" + (title || "build").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + ".png", blob, function (r) { setMsg(r === "saved" ? "Card saved as a picture." : r === "declined" ? "Saving was cancelled." : r === "busy" ? "Too many saves at once; try again in a moment." : "This browser would not save the file."); }); }, "image/png");
  };
  return gsxH("div", { ref: dlgRef, className: "gsx-modal", role: "dialog", "aria-modal": "true", "aria-label": "Zero and holdover card" },
    gsxH("div", { className: "gsx-dlg", style: { maxWidth: "1100px" } },
      gsxH("div", { className: "gsx-hd" }, gsxH("h2", null, "Zero and holdover card"), gsxH("button", { type: "button", className: "gsx-btn ghost", "aria-label": "Close", onClick: function () { st.getState().close(); } }, gsxIcon("x", 18))),
      !L ? gsxH("div", { style: { padding: "16px" } }, gsxH("p", { className: "gsx-d" }, "Pick this build's cartridge in Ammo and performance first.")) :
      gsxH("div", { className: "gsx-own-body" },
        gsxH("div", { className: "gsx-own-side" },
          gsxH("div", null, gsxH("p", { className: "gsx-k" }, "Build"), gsxH("p", { className: "gsx-v" }, title), gsxH("p", { className: "gsx-d" }, bc.n + (bbl != null ? " · " + gsxN1(bbl).replace(/\.0$/, "") + " in barrel" : "") + " · " + sightName)),
          gsxH("div", null, gsxH("label", { className: "gsx-k gsx-own-lbl", htmlFor: "gsx-z-load" }, "Load"),
            gsxH("select", { id: "gsx-z-load", className: "gsx-sel", value: L.id, onChange: function (e) {
              // Another load can bring another set of distances (a .30-30 round nose and a flex-tip, a subsonic and a
              // supersonic .300 BLK): keep the zero distance only if that set offers it.
              var id = e.target.value, nl = bc.loads.find(function (l) { return l.id === id; }), ns = nl ? GSX_ZERO_SET[gsxZeroClass(ch.key, def, bbl, nl)] : set, p = { load: id, v: keptV(id) };
              if (ns.zeros.indexOf(own) < 0) p.z = ns.z;
              set2(p); gsxLoadPickSet(sig.gun, sig.cart, id);
            } }, bc.loads.map(function (l) { return gsxH("option", { key: l.id, value: l.id }, l.l); })),
            L.bc ? gsxH("p", { className: "gsx-own-note", style: { marginTop: "4px" } }, "BC " + L.bc + " (" + (L.m || "G1") + ")" + (L.bcFrom ? ": " + L.bcFrom : "")) : null),
          gsxH("div", { className: "gsx-own-row2" },
            gsxH("div", null, gsxH("label", { className: "gsx-k gsx-own-lbl", htmlFor: "gsx-z-v" }, "Speed (fps)"),
              gsxH(GsxNum, { id: "gsx-z-v", epoch: epoch, inputMode: "numeric", min: 300, max: 4500, step: 1, range: "300 to 4,500 fps", value: v0 || null, own: z.v || null, onNum: function (n) { set2({ v: n }); } })),
            gsxH("div", null, gsxH("label", { className: "gsx-k gsx-own-lbl", htmlFor: "gsx-z-h" }, "Sight height (in)"),
              gsxH(GsxNum, { id: "gsx-z-h", epoch: epoch, min: 0.2, max: 6, step: 0.01, range: "0.2 to 6 in", value: z.h || hDef, own: z.h || null, onNum: function (n) { set2({ h: n }); } }))),
          gsxH("p", { className: "gsx-own-note" }, z.v ? "Speed: your figure. " : (est && est.how === "none" ? (L.bbl ? "Speed: the published figure from a " + L.bbl + " in test barrel, not adjusted for this barrel" : "Speed: the maker's published figure (test barrel not stated)") : "Speed: estimate for this barrel from published data") + "; type your chronograph reading to replace it. ", hOwn ? "Sight height: your figure, measured from the centre of the barrel to the centre of your optic or rear sight." : "Sight height: " + sh.how + " Measure from the centre of the barrel to the centre of your optic or rear sight and type yours."),
          gsxH("div", null, gsxH("p", { className: "gsx-k", style: { marginBottom: "4px" } }, "Zero distance"),
            gsxH("div", { className: "gsx-chips" }, zeros.map(function (d) { return gsxH("button", { key: d, type: "button", className: "gsx-chip", "aria-pressed": zc === d, onClick: function () { if (d !== zc) set2({ z: d, usePb: false }); } }, d + " yd"); }))),
          sig && zdNow ? gsxH(GsxZd, { key: sig.gun + "|" + ((where && (where.bid || (where.amb ? "amb" : ""))) || ""), gun: sig.gun, where: where, zd: zdRec, loose: zdLoose, now: zdNow, zc: zc, model: fa ? gsxFaName(fa) : null, plat: gsxMidName(def.name || def.id), nLoads: bc ? bc.loads.length : 0, slug: cls === "shot" }) : null,
          gsxH("div", null, gsxH("p", { className: "gsx-k", style: { marginBottom: "4px" } }, "Holds in"),
            gsxH("div", { className: "gsx-chips" }, [["moa", "MOA"], ["mil", "MRAD (mil)"], ["in", "Inches"]].map(function (u) { return gsxH("button", { key: u[0], type: "button", className: "gsx-chip", "aria-pressed": unit === u[0], onClick: function () { set2({ unit: u[0] }); } }, u[1]); })),
            od && od.cw === "mag" ? gsxH("p", { className: "gsx-own-note", style: { marginTop: "4px" } }, "Use the unit your scope's turrets and reticle use.") : null),
          gsxH("div", { className: "gsx-own-row2" },
            gsxH("div", null, gsxH("label", { className: "gsx-k gsx-own-lbl", htmlFor: "gsx-z-alt" }, "Altitude (ft)"),
              gsxH("select", { id: "gsx-z-alt", className: "gsx-sel", value: z.alt || 0, onChange: function (e) { set2({ alt: parseFloat(e.target.value) || 0 }); } }, [0, 1000, 2500, 5000, 7500, 10000].map(function (a) { return gsxH("option", { key: a, value: a }, a ? a.toLocaleString("en-US") : "Sea level"); }))),
            gsxH("div", null, gsxH("label", { className: "gsx-k gsx-own-lbl", htmlFor: "gsx-z-t" }, "Air temp (\u00b0F)"),
              gsxH(GsxNum, { id: "gsx-z-t", epoch: epoch, inputMode: null, min: -40, max: 120, step: 1, range: "\u221240 to 120 \u00b0F", value: z.temp == null ? 59 : z.temp, own: z.temp == null ? null : z.temp, onNum: function (n) { set2({ temp: n == null ? 59 : n }); } }))),
          gsxH("div", null, gsxH("p", { className: "gsx-k", style: { marginBottom: "4px" } }, "Crosswind for the drift column"),
            gsxH("div", { className: "gsx-chips" }, [5, 10, 15].map(function (w) { return gsxH("button", { key: w, type: "button", className: "gsx-chip", "aria-pressed": (z.wind == null ? 10 : z.wind) === w, onClick: function () { set2({ wind: w }); } }, w + " mph"); }))),
          gsxH("div", null,
            gsxH("p", { className: "gsx-own-note", role: "status" }, kept.stuck ? "This browser would not let Gunsemble remove what it saved for this gun, so it may still be here next time."
              : !kept.ok ? "This browser is not letting Gunsemble save what you set here, so it will be gone when you close this card."
              : kept.forgot ? "Forgotten. The card is back on its own figures." + (zdRec ? (ch && zdRec.cart === ch.key && L && zdRec.load !== L.id ? " They use the first load listed, not the load picked for your zero on record." : "") + " Your zero on record is still kept." : "")
              : (kept.at != null ? "What you set for this gun is saved on this device only" + (kept.at ? " (last changed " + gsxDateNice(kept.at) + ")" : "") : "What you set on this card is saved on this device only") + ", and the card opens with it next time. Where a group landed (under Sighting in) is not saved."),
            // the button stays where it is after it is pressed, so keyboard focus is not lost
            kept.at != null || kept.forgot ? gsxH("div", { className: "gsx-own-btns", style: { marginTop: "6px" } }, gsxH("button", { type: "button", className: "gsx-btn ghost gsx-own-forget", "aria-disabled": kept.at == null ? "true" : undefined, onClick: forget }, "Forget my settings")) : null)),
        gsxH("div", { className: "gsx-own-main" },
          !sol ? gsxH("p", { className: "gsx-d" }, L.bc ? "Type a speed to work out the card." : "No published ballistic coefficient for this load, so its path can't be worked out.") :
          !sol.ok ? gsxH("p", { className: "gsx-lvl-warn" }, sol.err) :
          gsxH(R.Fragment, null,
            gsxH("div", { className: "gsx-card", style: { padding: "10px 12px" } },
              gsxH(GsxZeroLine, { sol: sol, zd: zc }),
              close5 ? gsxH("p", { className: "gsx-d", style: { marginTop: "4px" } }, "Up close (" + gsxN0(close5.x) + " yd) it hits about " + gsxN1(Math.abs(close5.y)) + " in " + (close5.y < 0 ? "below" : "above") + " where the " + (opt ? "optic points" : "sights point") + ": the sight sits above the barrel. Aim a little high on small targets close in.") : null,
              cls === "mid" && gsxZeroSubYd(L) != null ? gsxH("p", { className: "gsx-d", style: { marginTop: "4px" } }, "At its published speed this load slows below the speed of sound at about " + gsxN0(gsxZeroSubYd(L)) + " yd, so this card stops at 400 yd instead of 1,000.") : null),
            gsxH(GsxZeroChart, { sol: sol, set: set, z: zc }),
            // the table scrolls sideways on a phone: a keyboard can only scroll a region it can focus
            gsxH("div", { className: "gsx-own-tw", tabIndex: 0, role: "region", "aria-label": "Holdover table" },
              gsxH("table", { className: "gsx-tbl" },
                gsxH("thead", null, gsxH("tr", null, ["Yards", "Path (in)", "Hold " + (unit === "moa" ? "(MOA)" : unit === "mil" ? "(mil)" : "(in)"), "Speed (fps)", "Energy (ft-lb)", (z.wind == null ? 10 : z.wind) + " mph wind (in)", "Time (s)"].map(function (h) { return gsxH("th", { key: h }, h); }))),
                gsxH("tbody", null, rows.map(function (r) {
                  var hold = unit === "moa" ? gsxSgn1(r.moa) : unit === "mil" ? gsxSgn1(r.mil) : gsxSgn1(-r.y);
                  return gsxH("tr", { key: r.x, className: Math.abs(r.x - zc) < 0.01 ? "z" : "" },
                    gsxH("td", { className: "gsx-num" }, gsxN0(r.x)), gsxH("td", { className: "gsx-num" }, gsxSgn1(r.y)), gsxH("td", { className: "gsx-num" }, r.x ? hold : "\u2014"),
                    gsxH("td", { className: "gsx-num" }, gsxN0(r.v)), gsxH("td", { className: "gsx-num" }, gsxN0(r.e)), gsxH("td", { className: "gsx-num" }, gsxN1(r.w)), gsxH("td", { className: "gsx-num" }, gsxN2(r.t)));
                })))),
            gsxH("p", { className: "gsx-own-note" }, "Path: where the bullet is compared with your line of sight (minus is low). Hold: how far to aim " + "over (+) or under (\u2212) at that distance" + (unit === "in" ? "." : ", or dial the same amount up or down.") + " Wind drift is for a full-value crosswind."),
            gsxH("div", { className: "gsx-own-two" },
              pbSizes.length ? gsxH(GsxPointBlank, { pb: pb, epoch: epoch, sizes: pbSizes, size: pbSize, on: pbUse, fits: pbFits, back: own, max: set.d[set.d.length - 1], grp: grp, grpOwn: grpN, setGrp: function (n) { set2({ grp: n }); }, setSize: function (s) { set2({ pb: s }); }, use: function (on) { set2({ usePb: on }); } }) : null,
              gsxH(GsxSightIn, { sol: sol, zc: zc, dists: siDists, d: siD, h: z.h || sh.h, hOwn: hOwn, wide: !pbSizes.length, si: z.si || {}, irons: !opt && !!(gsxOpt(def, build, "sights") || def.id === "ak"),
                set: function (p) { set2({ si: Object.assign({}, (st.getState().zero || {}).si || {}, p) }); } })),
            gsxH("div", { className: "gsx-own-btns", style: { marginTop: 0 } },
              gsxH("button", { type: "button", className: "gsx-btn p", onClick: save }, "Save card as a picture"),
              gsxH("button", { type: "button", className: "gsx-btn", onClick: function () { gsxOpenCw(); } }, gsxIcon("cw", 15), "Co-witness view")),
            msg ? gsxH("p", { className: "gsx-d", role: "status" }, msg) : null,
            gsxH("p", { className: "gsx-own-note" }, "An estimate from published data in standard air" + (z.alt || (z.temp != null && z.temp !== 59) ? " adjusted for your altitude and temperature" : "") + ". Your gun, ammunition lot and conditions will differ: confirm on paper at your zero distance and at the distances you shoot before relying on these holds. Zero your optic the way its manual describes."),
            gsxOwnSrcs([L.vSrc, L.bcSrc, est && est.src && est.src[1], "pbc"].concat(hOwn ? [] : sh.src || []).concat(pbSizes.length ? ["hawksTraj", "olPbr"] : []).filter(Boolean)))),
        gsxH("canvas", { ref: cvs, width: 1080, height: 1350, style: { display: "none" }, "aria-hidden": "true" }))));
}
// Point-blank zero card: circle sizes to pick from, the zero and how far it reaches, and a button that puts the
// card on that zero and keeps it there (props.on) until it is pressed again or the owner picks a zero distance.
function GsxPointBlank(props) {
  var pb = props.pb, r = props.size / 2, on = !!pb && !!props.on;
  return gsxH("section", { className: "gsx-card", style: { padding: "10px 12px" }, "aria-label": "Point-blank zero" },
    gsxH("p", { className: "gsx-k" }, "Point-blank zero"),
    gsxH("p", { className: "gsx-d", style: { marginTop: "2px" } }, "Pick a circle size. This is the farthest zero that keeps the bullet's path inside that circle while you aim at its centre, with no holdover."),
    gsxH("div", { className: "gsx-chips", style: { marginTop: "6px" }, role: "group", "aria-label": "Size of the circle" },
      props.sizes.map(function (s) { return gsxH("button", { key: s, type: "button", className: "gsx-chip", "aria-pressed": props.size === s, onClick: function () { props.setSize(s); } }, s + " in circle"); })),
    gsxH("div", { style: { marginTop: "8px" } },
      gsxH("label", { className: "gsx-k gsx-own-lbl", htmlFor: "gsx-pb-grp" }, "Your group size at 100 yd (in)"),
      gsxH(GsxNum, { id: "gsx-pb-grp", epoch: props.epoch, min: 0.1, max: 20, step: "any", range: "0.1 to 20 in", style: { maxWidth: "120px" }, describedby: "gsx-pb-grp-d", value: props.grp, own: props.grpOwn, onNum: props.setGrp }),
      gsxH("p", { id: "gsx-pb-grp-d", className: "gsx-own-note", style: { marginTop: "4px" } }, "Measure the two shots farthest apart, centre to centre. Shot at 50 yd? Double it. Until you type yours, the card uses 2 in.")),
    pb ? gsxH("div", { role: "status" },
      gsxH("p", { className: "gsx-v", style: { marginTop: "8px" } }, "Zero at ", gsxH("b", null, pb.z + " yd"), " and this load's path stays inside " + gsxAn(props.size) + " " + props.size + " in circle around your point of aim " + (pb.from > 0.5 ? "from about " + gsxN0(pb.from) + " yd " : "") + "out to about ", gsxH("b", null, gsxN0(pb.reach) + " yd"), "."),
      gsxH("p", { className: "gsx-d", style: { marginTop: "4px" } }, "It is never more than " + gsxN1(pb.apex.y) + " in high (at " + gsxN0(pb.apex.x) + " yd) and is " + gsxN1(r) + " in low at " + gsxN0(pb.reach) + " yd. Past that, hold over from the table." + (pb.ref ? " On a " + pb.ref.x + " yd range, this zero puts the group " + gsxN1(Math.abs(pb.ref.y)) + " in " + (pb.ref.y < 0 ? "below" : "above") + " the point of aim." : "")))
      : gsxH("p", { className: "gsx-d", style: { marginTop: "8px" }, role: "status" }, "A point-blank zero can't be worked out for this load and circle size."),
    // The path is not the group: the same spread is wider the farther the target is, and at the far end of the
    // circle the path is already r low, so the lowest shots land r plus half the group from the point of aim.
    // It sits outside the live region above: it changes with every key typed into the group box.
    pb ? gsxH("p", { className: "gsx-own-note", style: { marginTop: "6px" } }, "The circle covers the bullet's path only. Shots also spread around that path: a group " + gsxGrpTxt(props.grp) + " in wide at 100 yd is about " + gsxN1(gsxSpreadAt(props.grp, pb.reach)) + " in wide at " + gsxN0(pb.reach) + " yd, so shots there can land up to about " + gsxN1(gsxPbFar(pb, props.grp)) + " in from where you aim (" + gsxN1(r) + " in of path plus half the group). Pick a circle size that keeps that inside what you need to hit.") : null,
    pb && props.fits ? gsxH("div", { className: "gsx-own-btns", style: { marginTop: "8px" } }, gsxH("button", { type: "button", className: "gsx-btn gsx-own-tog", "aria-pressed": on, onClick: function () { props.use(!on); } }, "Use a " + pb.z + " yd zero")) : null,
    pb && !props.fits ? gsxH("p", { className: "gsx-own-note", style: { marginTop: "6px" } }, "This zero is past the " + gsxN0(props.max) + " yd this card runs to, so the table can't be put on it.") : null,
    pb && on ? gsxH("p", { className: "gsx-own-note", style: { marginTop: "6px" } }, "The table and chart above are on this zero, and follow it if you change the speed, sight height or circle size. " + (props.back !== pb.z ? "Press again to go back to " + props.back + " yd." : "Press again to stop following it.")) : null);
}
// Width in inches at d yards of a group that is g inches wide at 100 yd: the same angle, so it grows with distance.
function gsxSpreadAt(g, d) { return g * d / 100; }
// How far from the point of aim shots can land at the far end of a point-blank zero's reach: the path is r low
// there, and half of the group's width (g inches at 100 yd, scaled to that distance) lies below the path.
function gsxPbFar(pb, g) { return pb.r + gsxSpreadAt(g, pb.reach) / 2; }
function gsxGrpTxt(g) { return String(Math.round(g * 100) / 100); }
function gsxClicksTxt(n) { return n < 1 ? "less than 1 click" : n + (n === 1 ? " click" : " clicks"); }
// Sighting-in card: where a group should land at the distance shot for this zero, and the move (and clicks) from
// where it did land. The owner picks the click value: it is printed on the turret or in the optic's manual.
function GsxSightIn(props) {
  var si = props.si, zc = props.zc, dists = props.dists, d = props.d;
  var num = function (t) { var n = parseFloat(t); return isFinite(n) && n >= 0 ? n : null; };
  var v = num(si.v), h = num(si.hz), vd = si.vd === "high" ? "high" : "low", hd = si.hd === "right" ? "right" : "left";
  var r = gsxSightIn(props.sol, d, (v || 0) * (vd === "high" ? 1 : -1), (h || 0) * (hd === "right" ? 1 : -1), si.click);
  if (!r) return null;
  var ck = gsxClick(si.click), mv = [], cl = [];
  if (Math.abs(r.up) >= 0.05) { mv.push(gsxN1(Math.abs(r.up)) + " in " + (r.up > 0 ? "up" : "down")); if (ck) cl.push(gsxClicksTxt(r.cu) + " " + (r.up > 0 ? "up" : "down")); }
  if (Math.abs(r.right) >= 0.05) { mv.push(gsxN1(Math.abs(r.right)) + " in " + (r.right > 0 ? "right" : "left")); if (ck) cl.push(gsxClicksTxt(r.cr) + " " + (r.right > 0 ? "right" : "left")); }
  var want = d === zc ? "At your " + zc + " yd zero distance, the group should land on the point of aim."
    : "For a " + zc + " yd zero, a group shot at " + d + " yd should land " + (Math.abs(r.want) < 0.05 ? "on the point of aim" : gsxN1(Math.abs(r.want)) + " in " + (r.want < 0 ? "below" : "above") + " the point of aim") + ".";
  var res = v == null && h == null ? null
    : !mv.length ? "Your group is where it should be for this zero."
    : "Move the group " + mv.join(" and ") + "." + (ck ? " That is about " + cl.join(" and ") + ": one " + ck[1] + " click moves the impact " + gsxN2(r.per) + " in at " + d + " yd." : (props.irons ? " If your sights adjust in clicks, pick their click value to turn that into clicks." : " Pick your optic's click value to turn that into clicks."));
  var field = function (id, label, val, key, dirId, dirLabel, dir, dirKey, a, b) {
    return gsxH("div", null, gsxH("label", { className: "gsx-k gsx-own-lbl", htmlFor: id }, label),
      gsxH("div", { className: "gsx-own-row2" },
        gsxH("input", { id: id, className: "gsx-own-in gsx-num", type: "number", inputMode: "decimal", min: 0, max: 60, step: "any", placeholder: "0", value: val == null ? "" : val, onChange: function (e) { var p = {}; p[key] = e.target.value; props.set(p); } }),
        gsxH("select", { id: dirId, className: "gsx-sel", "aria-label": dirLabel, value: dir, onChange: function (e) { var p = {}; p[dirKey] = e.target.value; props.set(p); } }, gsxH("option", { value: a }, a), gsxH("option", { value: b }, b))));
  };
  return gsxH("section", { className: "gsx-card", style: { padding: "10px 12px", gridColumn: props.wide ? "1 / -1" : undefined }, "aria-label": "Sighting in" },
    gsxH("p", { className: "gsx-k" }, "Sighting in"),
    gsxH("p", { className: "gsx-d", style: { marginTop: "2px" } }, "Shoot a group, then measure from your point of aim to the middle of it."),
    gsxH("div", { className: "gsx-chips", style: { marginTop: "6px" }, role: "group", "aria-label": "Distance you are shooting at" },
      dists.map(function (x) { return gsxH("button", { key: x, type: "button", className: "gsx-chip", "aria-pressed": d === x, onClick: function () { props.set({ d: x }); } }, x + " yd"); })),
    gsxH("p", { className: "gsx-v", style: { marginTop: "8px" } }, want),
    d !== zc && props.h ? gsxH("p", { className: "gsx-own-note", style: { marginTop: "4px" } }, props.hOwn ? "This is for the " + gsxN2(props.h) + " in sight height you typed above: the figure changes with it." : "This is for the " + gsxN2(props.h) + " in sight height above. Measure yours and type it there first, because this figure changes with it.") : null,
    gsxH("div", { style: { display: "flex", flexDirection: "column", gap: "8px", marginTop: "8px" } },
      field("gsx-si-v", "Group is high or low by (in)", si.v, "v", "gsx-si-vd", "High or low", vd, "vd", "low", "high"),
      field("gsx-si-h", "Group is left or right by (in)", si.hz, "hz", "gsx-si-hd", "Left or right", hd, "hd", "left", "right"),
      gsxH("div", null, gsxH("label", { className: "gsx-k gsx-own-lbl", htmlFor: "gsx-si-click" }, props.irons ? "One click on your sights" : "One click on your optic"),
        gsxH("select", { id: "gsx-si-click", className: "gsx-sel", value: si.click || "", onChange: function (e) { props.set({ click: e.target.value }); } },
          gsxH("option", { value: "" }, "Pick a click value"),
          GSX_CLICKS.map(function (k) { return gsxH("option", { key: k[0], value: k[0] }, k[1]); })))),
    gsxH("p", { className: "gsx-v", style: { marginTop: res ? "8px" : 0 }, role: "status" }, res),
    gsxH("p", { className: "gsx-own-note", style: { marginTop: "6px" } }, (props.irons ? "Move the sights the way the sight maker's instructions say moves the impact, then shoot another group to check. How far one click moves the impact depends on the sight and on how far apart the sights are, so use the sight maker's figure." : "The click value is printed on the turret or in the optic's manual. Turn each turret the way its marking says moves the impact, then shoot another group to check.")));
}
// "Zeroed at 50 yd, the bullet crosses the line of sight again at 226 yd ..." (or the near crossing for a far zero).
function GsxZeroLine(props) {
  var sol = props.sol, zd = props.zd, other = null, upWay = false;
  if (sol.near != null && Math.abs(sol.near - zd) < 0.5) other = sol.far;
  else if (sol.far != null && Math.abs(sol.far - zd) < 0.5) { other = sol.near; upWay = true; }
  var hi = sol.apex && sol.apex.y > 0.05 && sol.apex.x > 0.5;
  return gsxH("p", { className: "gsx-v" }, "Zeroed at " + zd + " yd. ",
    other != null && other > 0.5 ? gsxH(GsxFrag, null, upWay ? "On the way up the bullet also crosses the line of sight at " : "It crosses the line of sight again at ", gsxH("b", null, gsxN0(other) + " yd"), ". ") : null,
    hi ? gsxH(GsxFrag, null, "Highest point: ", gsxH("b", null, gsxSgn1(sol.apex.y) + " in"), " above the line of sight at " + gsxN0(sol.apex.x) + " yd.") : null);
}
function GsxFrag(props) { return gsxH(gsxR().Fragment, null, props.children); }
// Spacing of the chart's horizontal lines, in inches: the smallest round step that needs no more than eight of them.
function gsxZeroTick(span) {
  var nice = [1, 2, 4, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 2500, 5000], i;
  for (i = 0; i < nice.length; i++) if (span / nice[i] <= 8) return nice[i];
  return 10000;
}
function GsxZeroChart(props) {
  var sol = props.sol, set = props.set, W = 640, H = 232, pl = 40, pr = 12, pt = 26, pb = 26, maxX = set.d[set.d.length - 1];
  var pts = [], lo = 0, hi = 0, x, r;
  for (x = 0; x <= maxX; x += Math.max(1, maxX / 160)) { r = gsxBalAt(sol, x); if (r) { pts.push([x, r.y]); if (r.y < lo) lo = r.y; if (r.y > hi) hi = r.y; } }
  lo = Math.min(lo, -1); hi = Math.max(hi, 1);
  var sx = function (v) { return pl + (v / maxX) * (W - pl - pr); }, sy = function (v) { return pt + ((hi - v) / (hi - lo)) * (H - pt - pb); };
  var path = pts.map(function (p, i) { return (i ? "L" : "M") + sx(p[0]).toFixed(1) + " " + sy(p[1]).toFixed(1); }).join(" ");
  // At most eight labelled lines whatever the drop is: a fixed 20 in step put 60 labels on top of each other
  // for a slow, heavy bullet at long range.
  var ticksY = [], step = gsxZeroTick(hi - lo), t;
  for (t = Math.ceil(lo / step) * step; t <= hi; t += step) ticksY.push(t);
  var ticksX = [], sxStep = maxX <= 30 ? 5 : maxX <= 60 ? 10 : maxX <= 150 ? 25 : maxX <= 300 ? 50 : 100;
  for (t = 0; t <= maxX + 1e-9; t += sxStep) ticksX.push(t);
  return gsxH("svg", { className: "gsx-own-chart", viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": "Bullet path compared with the line of sight" },
    ticksY.map(function (v) { return gsxH("g", { key: "y" + v }, gsxH("line", { x1: pl, x2: W - pr, y1: sy(v), y2: sy(v), stroke: v === 0 ? "#6a7687" : "#1a212a", strokeWidth: v === 0 ? 1.2 : 1, strokeDasharray: v === 0 ? "5 4" : null }), gsxH("text", { x: pl - 6, y: sy(v) + 3, fontSize: 10, fill: "#8a97a8", textAnchor: "end" }, (v > 0 ? "+" : "") + v)); }),
    ticksX.map(function (d) { return gsxH("g", { key: "x" + d }, d ? gsxH("line", { x1: sx(d), x2: sx(d), y1: pt, y2: H - pb, stroke: "#141a21", strokeWidth: 1 }) : null, gsxH("text", { x: sx(d), y: H - 8, fontSize: 10, fill: "#8a97a8", textAnchor: "middle" }, d)); }),
    gsxH("text", { x: W - pr, y: 12, fontSize: 10, fill: "#6a7687", textAnchor: "end" }, "inches vs line of sight · yards"),
    gsxH("path", { d: path, fill: "none", stroke: "var(--gs-accent,#2e9bff)", strokeWidth: 2.2 }),
    [sol.near, sol.far].filter(function (v) { return v != null && v > 0.5 && v <= maxX; }).map(function (v, i) { return gsxH("circle", { key: "z" + i, cx: sx(v), cy: sy(0), r: 4, fill: "#3ddc97" }); }));
}
// Draws the zero card on a 1080 x 1350 canvas (phone-friendly picture) and returns the canvas.
function gsxZeroPng(c, o) {
  if (!c) return null;
  var g = c.getContext("2d"), W = c.width, H = c.height, y = 70, unitLbl = o.unit === "moa" ? "MOA" : o.unit === "mil" ? "mil" : "in";
  g.fillStyle = "#0a0d11"; g.fillRect(0, 0, W, H);
  g.fillStyle = "#2e9bff"; g.fillRect(0, 0, W, 10);
  g.fillStyle = "#f4f7fb"; g.font = "600 46px sans-serif"; g.fillText("Zero card", 60, y + 20);
  g.font = "400 30px sans-serif"; g.fillStyle = "#b4bfcd"; g.fillText((o.title || "").slice(0, 52), 60, y + 70);
  var line2 = o.cart.n + (o.bbl != null ? " · " + gsxN1(o.bbl).replace(/\.0$/, "") + " in barrel" : "") + " · " + o.optic;
  g.font = "400 24px sans-serif"; g.fillText(line2.slice(0, 70), 60, y + 110);
  var line3 = o.L.l + " · " + gsxN0(o.v0) + " fps · zero " + o.z + " yd · sight height " + gsxN2(o.h) + " in";
  g.fillText(line3.slice(0, 74), 60, y + 148);
  g.fillText(("Air: " + (o.alt ? o.alt.toLocaleString("en-US") + " ft" : "sea level") + ", " + o.temp + "\u00b0F · wind column: " + o.wind + " mph full value").slice(0, 74), 60, y + 184);
  y += 240;
  var cols = [["Yards", 60], ["Path in", 230], ["Hold " + unitLbl, 420], ["fps", 620], ["ft-lb", 770], ["Wind in", 920]];
  g.fillStyle = "#12171e"; g.fillRect(40, y - 40, W - 80, 58);
  g.font = "600 24px sans-serif"; g.fillStyle = "#8a97a8"; cols.forEach(function (k) { g.fillText(k[0], k[1], y); });
  y += 56;
  g.font = "500 30px monospace";
  o.rows.forEach(function (r, i) {
    if (Math.abs(r.x - o.z) < 0.01) { g.fillStyle = "rgba(61,220,151,.12)"; g.fillRect(40, y - 36, W - 80, 52); }
    var hold = o.unit === "moa" ? gsxSgn1(r.moa) : o.unit === "mil" ? gsxSgn1(r.mil) : gsxSgn1(-r.y);
    var vals = [gsxN0(r.x), gsxSgn1(r.y), r.x ? hold : "-", gsxN0(r.v), gsxN0(r.e), gsxN1(r.w)];
    g.fillStyle = "#f4f7fb"; vals.forEach(function (v, j) { g.fillText(v.replace("\u2212", "-"), cols[j][1], y); });
    y += 64;
  });
  // Lines the owner asked for on the card come first, in a lighter colour: the point-blank reach when the card is
  // on that zero, and where a group should land at the sighting-in distance when it is not the zero distance.
  var extra = [];
  if (o.pbOn) extra.push("Point-blank zero (" + o.pbOn.size + " in circle): path within " + gsxN1(o.pbOn.r).replace(/\.0$/, "") + " in of the point of aim " + (o.pbOn.from > 0.5 ? "from " + gsxN0(o.pbOn.from) + " to" : "out to") + " about " + gsxN0(o.pbOn.reach) + " yd.");
  if (o.pbOn && o.grp > 0) extra.push("With " + gsxGrpTxt(o.grp) + " in groups at 100 yd, shots can land up to about " + gsxN1(gsxPbFar(o.pbOn, o.grp)) + " in from the aim point at " + gsxN0(o.pbOn.reach) + " yd.");
  if (o.si) extra.push("Sighting in at " + o.si.d + " yd: the group should land " + (Math.abs(o.si.y) < 0.05 ? "on" : gsxN1(Math.abs(o.si.y)) + " in " + (o.si.y < 0 ? "below" : "above")) + " the point of aim.");
  var notes = extra.concat(["Estimate from published data in the stated air. Confirm it by shooting before relying on it.", "Hold: + aim over, - aim under (or dial the same amount). Path: - is below the line of sight.", "Made with Gunsemble \u00b7 " + gsxToday() + (o.zdAt ? " \u00b7 owner's record: zeroed " + gsxDateNice(o.zdAt) : "")]);
  y = Math.max(y + 10, H - 190 - 36 * extra.length);
  g.font = "400 22px sans-serif";
  notes.forEach(function (t, i) { g.fillStyle = i < extra.length ? "#d5dde8" : "#8a97a8"; g.fillText(t, 60, y); y += 36; });
  return c;
}
function gsxSave(name, blob, done) {
  try {
    var p = typeof rj === "function" ? rj(name, blob) : null;
    if (p && p.then) p.then(function (r) { if (done) done(r); }, function () { if (done) done("unavailable"); });
    else if (done) done("unavailable");
  } catch (e) { if (done) done("unavailable"); }
}

// ---------- 4) owner file
var GSX_OWN_KEY = "gunsemble:owner-records";
// sent on window when records are put back from a backup file in this tab, so an open Owner file reads them again
var GSX_OWN_EV = "gsx-own-records";
function gsxOwnRecords() { try { var t = window.localStorage.getItem(GSX_OWN_KEY); var o = t ? JSON.parse(t) : {}; return o && typeof o === "object" ? o : {}; } catch (e) { return {}; } }
function gsxOwnSaveRec(key, rec) { try { var all = gsxOwnRecords(); all[key] = rec; window.localStorage.setItem(GSX_OWN_KEY, JSON.stringify(all)); return true; } catch (e) { return false; } }
// Records are kept with the saved build on screen, for the gun it is now ("b:<id>@<gun>"), or for a build that is not
// saved, with the gun ("f:" and the listing or platform), shared by all its unsaved builds: the same place as the
// zero record. null while the build is the same as two or more saved builds and none has been picked.
function gsxOwnRecKey(def, build) {
  var sv = null, gun = build.firearmId || def.id; try { sv = gsxSavedOnScreen(); } catch (e) {}
  return sv && sv.amb ? null : sv ? "b:" + sv.id + "@" + gun : "f:" + gun;
}
var GSX_OWN_FIELDS = [["serial", "serial number"], ["date", "bought on"], ["from", "bought from"], ["paid", "price paid"], ["notes", "notes"]];
// the fields of a set of records that hold something, by name ("serial number", ...)
function gsxOwnFilled(r) { return r && typeof r === "object" ? GSX_OWN_FIELDS.filter(function (f) { return String(r[f[0]] == null ? "" : r[f[0]]).trim(); }).map(function (f) { return f[1]; }) : []; }
// Moves the records shared by the gun's unsaved builds (from) to the saved build on screen (to), when it has none.
// Returns { rec, left } (left: the browser would not remove the shared ones), "has" when the saved build has records
// already, or "store" when the browser would not keep them. The shared ones are removed only once the move reads
// back; what did not read back as written is taken out again.
function gsxOwnMove(from, to) {
  var all = gsxOwnRecords(), r = gsxHas(all, from) ? all[from] : null;
  if (!to || !gsxObj(r) || !gsxOwnFilled(r).length) return "store";
  if (gsxHas(all, to) && gsxOwnFilled(all[to]).length) return "has";
  var had = gsxHas(all, to), prev = all[to];
  if (!gsxOwnSaveRec(to, r)) return "store";
  var a1 = gsxOwnRecords(), back = gsxHas(a1, to) ? a1[to] : null;
  if (!back || JSON.stringify(back) !== JSON.stringify(r)) {
    try { if (had) a1[to] = prev; else delete a1[to]; window.localStorage.setItem(GSX_OWN_KEY, JSON.stringify(a1)); } catch (e) {}
    return "store";
  }
  var left = true;
  try { var a2 = gsxOwnRecords(); delete a2[from]; window.localStorage.setItem(GSX_OWN_KEY, JSON.stringify(a2)); left = gsxHas(gsxOwnRecords(), from); } catch (e) {}
  return { rec: r, left: left };
}
// "serial number ending in 4471" and the other fields that hold something: enough for the owner to tell whose they are
function gsxOwnSays(r) {
  return gsxOwnFilled(r).map(function (f) {
    var t = f === "serial number" ? String(r.serial).trim() : "";
    return t.length > 4 ? f + " ending in " + t.slice(-4) : f;
  });
}
// Price of a part the way the app's own totals price it: the maker's MSRP when on file, else the catalog's sample price.
function gsxPrice(o) { try { var d = Da(o); return d ? { amount: d.amount, kind: d.kind } : null; } catch (e) { return o && o.price != null ? { amount: o.price, kind: "sample" } : null; } }
// Parts, value and batteries of the current build.
function gsxOwnParts(def, build) {
  var info = gsxStock(def, build), fa = info.fa, rows = [], bats = [], missing = 0;
  var gunMsrp = fa ? fa.msrpUsd || fa.msrp || null : null;
  var base = !fa && def.base && def.base.price != null ? def.base.price : null;
  var value = (gunMsrp || 0) + (base || 0), sampled = !fa && base != null;
  def.slots.forEach(function (s) {
    var o = gsxOpt(def, build, s.id);
    if (!o) return;
    var isStock = !!fa && (build.picks[s.id] || null) === (info.stock.picks[s.id] || null);
    var counted = !isStock, pr = gsxPrice(o);
    if (counted) { if (pr && pr.amount != null) { value += pr.amount; if (pr.kind !== "msrp") sampled = true; } else missing++; }
    var standIn = isStock && !!info.standIn[s.id];
    rows.push({ slot: s.label || s.id, name: standIn ? fa.brand + " factory part" : (o.brand ? o.brand + " " : "") + o.name, price: pr ? pr.amount : null, kind: pr ? pr.kind : null, stock: isStock, standIn: standIn, counted: counted });
    var bat = null, spec = (o.specs || []).find(function (x) { return x && /battery/i.test(x[0] || x.label || ""); });
    if (spec) bat = spec[1] || spec.value;
    var od = s.id === "optic" || s.id === "magnifier" ? gsxOpticFor(o) : null;
    if (od && od.batt) bats.push({ part: od.b + " " + od.n, batt: od.batt, life: od.life || null });
    else if (bat) bats.push({ part: (o.brand ? o.brand + " " : "") + o.name, batt: bat, life: (function () { var r = (o.specs || []).find(function (x) { return x && /run ?time|runtime/i.test(x[0] || ""); }); return r ? r[1] : null; })() });
  });
  return { fa: fa, rows: rows, value: value, missing: missing, bats: bats, gunMsrp: gunMsrp, base: base, sampled: sampled, noGunPrice: !!fa && !gunMsrp };
}
function gsxPriceTxt(r) { return !r.counted ? "with the gun" : r.price != null ? "$" + gsxN0(r.price) + (r.kind === "msrp" ? " MSRP" : " sample") : "not listed"; }
function gsxValueNote(p) {
  return (p.gunMsrp ? "The gun's MSRP plus prices of the parts you changed or added. " : p.noGunPrice ? "The gun's price is not on file, so this counts only the parts you changed or added. " : "No firearm listing, so this adds a sample price for the base receiver or frame and every part. ") +
    (p.sampled ? "Some prices are samples, not the maker's MSRP. " : "") + (p.missing ? p.missing + " part price" + (p.missing > 1 ? "s are" : " is") + " not listed. " : "") +
    "Check your home or renter's insurance for a limit on firearm theft and compare it with this total.";
}
function gsxIcs(bats, months, title) {
  var esc = function (t) { return String(t).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n"); };
  // Start on day 28 or earlier: a monthly repeat that starts on the 29th to 31st skips the months without that day
  // (RFC 5545 drops repeats that land on dates such as 30 February).
  var d = new Date(); d.setDate(Math.min(d.getDate(), 28)); d.setMonth(d.getMonth() + months);
  var ymd = function (x) { return x.getFullYear() + String(x.getMonth() + 1).padStart(2, "0") + String(x.getDate()).padStart(2, "0"); };
  var stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
  var L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Gunsemble//Owner file//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH"];
  bats.forEach(function (b, i) {
    L.push("BEGIN:VEVENT", "UID:gsx-" + Date.now().toString(36) + "-" + i + "@gunsemble", "DTSTAMP:" + stamp, "DTSTART;VALUE=DATE:" + ymd(d), "RRULE:FREQ=MONTHLY;INTERVAL=" + months,
      "SUMMARY:" + esc("Battery check: " + b.part + " (" + b.batt + ")"),
      "DESCRIPTION:" + esc((title ? title + ": " : "") + "check or replace the " + b.batt + " in the " + b.part + (b.life ? ". Maker's battery life: " + b.life : "") + ". Reminder made with Gunsemble."),
      "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + esc("Battery check: " + b.part), "TRIGGER:-PT9H", "END:VALARM", "END:VEVENT");
  });
  L.push("END:VCALENDAR");
  return L.join("\r\n") + "\r\n";
}
function gsxOwnHtml(o) {
  var e = function (t) { return String(t == null ? "" : t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); };
  var rec = o.rec || {}, p = o.parts;
  var rows = p.rows.map(function (r) { return "<tr><td>" + e(r.slot) + "</td><td>" + e(r.name) + "</td><td>" + (r.stock ? "Factory" : p.fa ? "Aftermarket" : "Part") + "</td><td class=n>" + e(gsxPriceTxt(r)) + "</td></tr>"; }).join("");
  var bats = p.bats.length ? p.bats.map(function (b) { return "<li>" + e(b.part) + ": " + e(b.batt) + (b.life ? " (" + e(b.life) + ")" : "") + "</li>"; }).join("") : "<li>No battery-powered parts on this build.</li>";
  var recs = o.recalls.length ? o.recalls.map(function (n) { return "<li><b>" + e(n.t) + "</b> (" + e(n.mk) + (n.d ? ", " + e(gsxDateNice(n.d)) : "") + "). " + e(n.p) + " " + e(n.a) + (n.r ? " Covers: " + e(n.r) + "." : "") + " <a href=\"" + e(n.u) + "\">" + e(n.u) + "</a></li>"; }).join("") : "<li>" + e(o.recallLine ? o.recallLine.t : "No firearm listing on this build.") + "</li>";
  // no "about 3 months ago" here: the file is read long after it was made, and it prints the day it was made
  // (written as HTML, each part escaped, so that the owner's own words sit in bdi elements: see gsxZdAmNodes)
  var zr = o.zero ? [["Zero on record", e(gsxZdWhen(o.zero.zd, true) + ".") + (gsxZdAmTxt(o.zero.zd) ? " Ammunition the owner zeroed with, as typed: " + gsxZdAmHtml(o.zero.zd, e) + (o.zero.zd.lot ? " Gunsemble did not check the lot against recalls." : "") : "")
    + e(" Recorded with: " + gsxZdSetup(o.zero.zd) + "." + (o.zero.diff && o.zero.diff.length ? " The build in this file is not that setup (" + o.zero.diff.map(function (x) { return String(x.l).toLowerCase(); }).join(", ") + ")." : "") + (o.zeroNote ? " " + o.zeroNote : "")), true]] : [];
  var recRows = [["Serial number", o.withSerial ? rec.serial : (rec.serial ? "(left out of this copy)" : "")], ["Bought on", rec.date], ["Bought from", rec.from], ["Price paid", rec.paid], ["Notes", rec.notes]].concat(zr).map(function (x) { return "<tr><th>" + e(x[0]) + "</th><td>" + (x[2] ? x[1] : e(x[1] || "\u00a0")) + "</td></tr>"; }).join("");
  return "<!DOCTYPE html><html lang=en><head><meta charset=utf-8><meta name=viewport content=\"width=device-width,initial-scale=1\"><title>Owner file: " + e(o.title) + "</title><style>" +
    "body{font:15px/1.5 -apple-system,Segoe UI,Roboto,sans-serif;color:#111;max-width:820px;margin:24px auto;padding:0 18px}h1{font-size:24px;margin:0}h2{font-size:15px;text-transform:uppercase;letter-spacing:.06em;border-bottom:2px solid #111;padding-bottom:4px;margin-top:26px}" +
    "table{width:100%;border-collapse:collapse}td,th{border-bottom:1px solid #ccc;padding:6px 8px;text-align:left;vertical-align:top}th{width:28%;font-weight:600}.n{text-align:right;white-space:nowrap}.m{color:#555;font-size:13px}.tot td{font-weight:700;border-top:2px solid #111}" +
    "@media print{body{margin:0}a{color:#111}}</style></head><body>" +
    "<h1>" + e(o.title) + "</h1><p class=m>" + e(o.sub) + (o.saved ? "<br>Saved build in Gunsemble: " + e(o.saved) : "") + "<br>Owner file made with Gunsemble on " + e(gsxToday()) + ". Build code: " + e(o.code || "") + "</p>" +
    "<h2>My records</h2><table>" + recRows + "</table><p class=m>Keep this file somewhere safe. ATF publishes a personal firearms record form for the same purpose: <a href=\"" + GSX_OWN_SRC.atfRecord.u + "\">ATF P 3312.8</a>.</p>" +
    "<h2>Parts and value</h2><table><tr><th>Part</th><th>Item</th><th>Type</th><th class=n>Price</th></tr>" + (p.fa ? "<tr><td>Firearm</td><td>" + e(o.title) + "</td><td>As shipped</td><td class=n>" + (p.gunMsrp ? "$" + gsxN0(p.gunMsrp) + " MSRP" : "not on file") + "</td></tr>" : p.base != null ? "<tr><td>Base</td><td>Receiver or frame and small parts</td><td></td><td class=n>$" + gsxN0(p.base) + " sample</td></tr>" : "") + rows +
    "<tr class=tot><td colspan=3>" + (p.noGunPrice ? "Added parts (the gun's price is not on file)" : "Estimated value") + "</td><td class=n>$" + gsxN0(p.value) + "</td></tr></table>" +
    "<p class=m>" + e(gsxValueNote(p)) + " Prices are what makers and sellers listed when Gunsemble last checked.</p>" +
    "<h2>Batteries</h2><ul>" + bats + "</ul>" +
    "<h2>Maker safety notices</h2><ul>" + recs + "</ul>" +
    (o.makerUrl ? "<h2>Maker's page</h2><p><a href=\"" + e(o.makerUrl) + "\">" + e(o.makerUrl) + "</a> (owner's manual, warranty and service)</p>" : "") +
    "<p class=m>Gunsemble is a planning tool. Prices, notices and specifications come from the sources it cites and can change. Your dealer and the maker have the final word.</p></body></html>";
}
function GsxOwner() {
  var R = gsxR(); gsxOwnStyle();
  var st = gsxStore();
  var def = ue(function (s) { return s.def; }), build = ue(function (s) { return s.build; });
  var dlgRef = R.useRef(null); gsxUseDialog(dlgRef, function () { st.getState().close(); });
  // read again when a zero is recorded or removed, here or in another tab, and when the saved build on screen changes
  var zrev = st(function (s) { return s.zeroRev; }); gsxZdWatch(); gsxUseFocusAfter();
  var key = R.useMemo(function () { return def && build ? gsxOwnRecKey(def, build) : null; }, [def, build, zrev]);
  var _r = R.useState(function () { return key ? gsxOwnRecords()[key] || {} : {}; }), rec = _r[0], setRec = _r[1];
  // moving the records shared by unsaved builds to the saved build on screen: its message ({ t, w: a warning }), and
  // focus afterwards
  var _mv = R.useState({ t: "", w: false }), mvMsg = _mv[0], setMvMsg = _mv[1], mvFocus = R.useRef(false);
  R.useEffect(function () { if (!mvFocus.current) return; mvFocus.current = false; try { var el = document.getElementById("gsx-o-serial"); if (el) el.focus(); } catch (e) {} });
  // the records on show are the ones kept for the place in use: read again when it changes
  var _rk = R.useState(key), recKey = _rk[0], setRecKey = _rk[1];
  if (recKey !== key) { setRecKey(key); setRec(key ? gsxOwnRecords()[key] || {} : {}); if (mvMsg.t) setMvMsg({ t: "", w: false }); }
  // Records changed in another tab, or put back from a backup file, are read again: a file left open would otherwise
  // show the old ones and write them back over the new ones at the next key pressed.
  R.useEffect(function () {
    var f = function (e) { if (e && e.type === "storage" && e.key && e.key !== GSX_OWN_KEY) return; if (!key) return; var cur = gsxOwnRecords()[key]; setRec(gsxObj(cur) ? cur : {}); };
    try { window.addEventListener("storage", f); window.addEventListener(GSX_OWN_EV, f); } catch (e) {}
    return function () { try { window.removeEventListener("storage", f); window.removeEventListener(GSX_OWN_EV, f); } catch (e) {} };
  }, [key]);
  var _w = R.useState(true), withSerial = _w[0], setWithSerial = _w[1];
  var _mo = R.useState(12), months = _mo[0], setMonths = _mo[1];
  var _s = R.useState(""), msg = _s[0], setMsg = _s[1];
  var _ok = R.useState(true), stored = _ok[0], setStored = _ok[1];
  var parts = R.useMemo(function () { try { return def && build ? gsxOwnParts(def, build) : null; } catch (e) { return null; } }, [def, build]);
  var zero = R.useMemo(function () { return def && build ? gsxZdFor(def, build) : null; }, [def, build, zrev]);
  if (!def || !build || !parts) return null;
  var fa = parts.fa, title = fa ? gsxFaName(fa) : (def.name || def.id) + " build";
  var sv = gsxSavedOnScreen(), svOne = sv && sv.id ? sv : null, shared = gsxZdShared(fa ? gsxFaName(fa) : null, gsxMidName(def.name || def.id));
  // the saved file names the saved build in its header; a record shared by unsaved builds says so beside it
  var zeroNote = zero && zero.where && zero.where.bid ? "" : "Gunsemble had not tied this zero record to one gun when this file was made, so it may be for another " + (fa ? gsxFaName(fa) : "gun of this kind") + ".";
  // the records shared by unsaved builds of this gun, while the saved build on screen has none of its own
  var looseKey = svOne && key ? "f:" + (build.firearmId || def.id) : null, looseRec = looseKey && !gsxOwnFilled(rec).length ? gsxOwnRecords()[looseKey] : null;
  var looseList = gsxObj(looseRec) ? gsxOwnSays(looseRec) : [];
  var moveRecs = function () {
    var r = looseKey ? gsxOwnMove(looseKey, key) : "store", got = !!r && typeof r === "object";
    if (got) { setRec(r.rec); setStored(true); mvFocus.current = true; }
    setMvMsg(got ? (r.left ? { t: "Records copied to “" + svOne.name + "”. This browser would not let Gunsemble remove the shared ones, so unsaved builds still show them.", w: true } : { t: "Records moved to “" + svOne.name + "”.", w: false })
      : r === "has" ? { t: "Nothing was moved: “" + svOne.name + "” already has records.", w: true } : { t: "Nothing was moved. This browser is not letting Gunsemble save the change.", w: true });
  };
  // files are named after the saved build on screen, else the gun
  var slug = function (t) { return String(t || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60).replace(/-$/, ""); };
  var fileBase = (svOne ? slug(svOne.name) : "") || slug(title) || "gun";
  var ch = gsxChamber(def, build), cart = ch && ch.key ? gsxCart(ch.key) : null;
  var bbl = gsxBarrelIn(def, build, fa);
  var sub = [cart ? cart.n : null, bbl != null ? gsxN1(bbl).replace(/\.0$/, "") + " in barrel" : null, fa && fa.type ? null : null].filter(Boolean).join(" · ");
  var recalls = gsxRecallsFor(fa), rl = gsxRecallLine(fa);
  // only the field typed is written, onto the record as it is stored now (another tab may have changed the others)
  var upd = function (k, v) { if (!key) return; var cur = gsxOwnRecords()[key], n = Object.assign({}, gsxObj(cur) ? cur : {}); n[k] = v; setRec(n); setStored(gsxOwnSaveRec(key, n)); };
  var code = (function () { try { return ue.getState().code(); } catch (e) { return ""; } })();
  var dl = function () {
    var html = gsxOwnHtml({ title: title, sub: sub, rec: rec, withSerial: withSerial, parts: parts, recalls: recalls, recallLine: rl, code: code, makerUrl: fa && fa.url, zero: zero, zeroNote: zeroNote, saved: svOne ? svOne.name : null });
    gsxSave("owner-file-" + fileBase + ".html", new Blob([html], { type: "text/html" }), function (r) { setMsg(r === "saved" ? "Owner file saved. Open it in a browser to print it or save it as a PDF." : r === "declined" ? "Saving was cancelled." : r === "busy" ? "Too many saves at once; try again in a moment." : "This browser would not save the file."); });
  };
  var ics = function () {
    if (!parts.bats.length) return;
    gsxSave("battery-reminders-" + fileBase + ".ics", new Blob([gsxIcs(parts.bats, months, title)], { type: "text/calendar" }), function (r) { setMsg(r === "saved" ? "Reminder file saved. Open it to add the reminders to your calendar." : r === "declined" ? "Saving was cancelled." : r === "busy" ? "Too many saves at once; try again in a moment." : "This browser would not save the file."); });
  };
  var field = function (k, label, type, ph) { return gsxH("div", null, gsxH("label", { className: "gsx-k gsx-own-lbl", htmlFor: "gsx-o-" + k }, label), gsxH("input", { id: "gsx-o-" + k, className: "gsx-own-in", type: type || "text", placeholder: ph || "", autoComplete: "off", disabled: !key, value: rec[k] || "", onChange: function (e) { upd(k, e.target.value.slice(0, 200)); } })); };
  return gsxH("div", { ref: dlgRef, className: "gsx-modal", role: "dialog", "aria-modal": "true", "aria-label": "Owner file" },
    gsxH("div", { className: "gsx-dlg", style: { maxWidth: "1060px" } },
      gsxH("div", { className: "gsx-hd" }, gsxH("h2", null, "Owner file"), gsxH("button", { type: "button", className: "gsx-btn ghost", "aria-label": "Close", onClick: function () { st.getState().close(); } }, gsxIcon("x", 18))),
      gsxH("div", { className: "gsx-own-body" },
        gsxH("div", { className: "gsx-own-side" },
          gsxH("div", null, gsxH("p", { className: "gsx-k" }, "Gun"), gsxH("p", { className: "gsx-v", style: { fontSize: "15px", fontWeight: 600 } }, title), sub ? gsxH("p", { className: "gsx-d" }, sub) : null),
          gsxH("div", { className: "gsx-card", style: { padding: "10px 12px", display: "flex", flexDirection: "column", gap: "8px" } },
            gsxH("p", { className: "gsx-k" }, "My records"),
            sv && sv.amb ? gsxH(GsxLinkPick, { id: "gsx-o-pick", amb: sv.amb, style: { margin: 0 }, text: "This build is the same as your saved builds " + gsxAmbNames(sv.amb) + ". Pick the one it is to see and fill in its records:", focus: ["gsx-o-whose", "gsx-o-serial"] })
              : gsxH("p", { id: "gsx-o-whose", tabIndex: -1, className: "gsx-own-note" }, svOne ? (svOne.pin ? "For your saved build “" + svOne.name + "”." + (svOne.exact ? "" : " The parts listed are from the build on screen, which has changes you have not saved.")
                : "This build is the same as your saved build “" + svOne.name + "”, so these are that build's records. If it is another gun, save it as a build of its own.")
                : "This build is not one of your saved builds, so it shares these records with " + shared + ". To give each gun its own records, save each gun as a build (Save build, at the top of the screen or under More)."),
            looseList.length ? gsxH("div", { id: "gsx-o-loose", className: "gsx-item", style: { margin: 0 } }, gsxH("span", { className: "gsx-lvl-note" }, gsxIcon("info", 15)), gsxH("div", { style: { minWidth: 0 } },
              gsxH("p", { className: "gsx-d" }, gsxCap1(shared) + " share these records: " + gsxAndList(looseList) + ". If they are for this gun, move them to “" + svOne.name + "”. They then stop showing on unsaved builds."),
              gsxH("div", { className: "gsx-own-btns", style: { marginTop: "6px" } }, gsxH("button", { type: "button", id: "gsx-o-move", className: "gsx-btn", onClick: moveRecs }, "Move the records to this saved build")))) : null,
            svOne ? gsxH("p", { id: "gsx-o-move-msg", className: "gsx-own-note" + (mvMsg.w ? " gsx-lvl-warn" : ""), role: "status", style: mvMsg.t ? null : { margin: 0 } }, mvMsg.t) : null,
            field("serial", "Serial number", "text", "As stamped on the frame"),
            gsxH("div", { className: "gsx-own-row2" }, field("date", "Bought on", "date"), field("paid", "Price paid", "text", "$")),
            field("from", "Bought from", "text", "Store or seller"),
            field("notes", "Notes", "text", "Anything else worth keeping"),
            zero ? gsxH("div", { id: "gsx-o-zero" }, gsxH("p", { className: "gsx-k" }, "Zero on record"),
              gsxH("p", { className: "gsx-d", style: { marginTop: "2px" } }, gsxZdWhen(zero.zd) + ". ",
                gsxZdAmTxt(zero.zd) ? gsxH(R.Fragment, null, "Ammunition you zeroed with, as you typed it: ", gsxZdAmNodes(zero.zd), zero.zd.lot ? " Gunsemble does not check your lot against recalls." : null) : "Ammunition you zeroed with: not added (you can add it on the zero card).",
                " Load picked on the zero card: " + gsxStop(zero.zd.ln) + (zero.diff && zero.diff.length ? " This build is not the setup you zeroed with." : "") + " It goes into the owner file when you save it.")) : null,
            gsxH("p", { className: "gsx-own-note" }, stored ? "Kept only in this browser on this device. It is never added to share links, saved-build codes or profile exports." : "This browser is not letting Gunsemble keep these records, so they will be lost when you close this. Save the file below instead."),
            gsxH("p", { className: "gsx-own-note" }, "A list of serial numbers helps police if a gun is stolen. ATF publishes a form for this: ", gsxH("a", { className: "gsx-link", href: GSX_OWN_SRC.atfRecord.u, target: "_blank", rel: "noopener noreferrer" }, "ATF P 3312.8"), ".")),
          gsxH("div", { className: "gsx-card", style: { padding: "10px 12px" } },
            gsxH("p", { className: "gsx-k" }, "Save a copy"),
            gsxH("label", { className: "gsx-d", style: { display: "flex", gap: "8px", alignItems: "center", marginTop: "6px" } }, gsxH("input", { type: "checkbox", checked: withSerial, onChange: function (e) { setWithSerial(e.target.checked); } }), "Include my serial number in the file"),
            gsxH("button", { type: "button", className: "gsx-btn p", style: { width: "100%", marginTop: "8px" }, onClick: dl }, "Save owner file"),
            gsxH("p", { className: "gsx-own-note", style: { marginTop: "6px" } }, "A web page you can open on any device, print, or save as a PDF."),
            msg ? gsxH("p", { className: "gsx-d", role: "status", style: { marginTop: "6px" } }, msg) : null),
          // round 14: every gun's records in one file Gunsemble can load back
          gsxH("div", { className: "gsx-card", style: { padding: "10px 12px" } },
            gsxH("p", { className: "gsx-k" }, "Back up all your records"),
            gsxH("p", { id: "gsx-o-bak-d", className: "gsx-d", style: { marginTop: "4px" } }, "Every gun's records in one file Gunsemble can load back. " + gsxBakLastTxt()),
            gsxH("button", { type: "button", id: "gsx-o-bak", className: "gsx-btn", style: { width: "100%", marginTop: "8px" }, "aria-describedby": "gsx-o-bak-d", onClick: function () { st.getState().open("backup", { bakFrom: "owner" }); } }, "Back up or restore"))),
        gsxH("div", { className: "gsx-own-main" },
          gsxH("div", { className: "gsx-card" },
            gsxH("div", { style: { padding: "10px 12px", display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "10px", flexWrap: "wrap" } },
              gsxH("p", { className: "gsx-k" }, "Parts and value"),
              parts.value > 0 ? gsxH("p", null, gsxH("span", { className: "gsx-num", style: { fontSize: "20px", fontWeight: 600, color: "var(--gs-accent,#2e9bff)" } }, "$" + gsxN0(parts.value)), gsxH("span", { className: "gsx-d" }, parts.noGunPrice ? " in added parts" : " estimated")) : gsxH("p", { className: "gsx-d" }, "No price on file")),
            gsxH("div", { className: "gsx-own-tw", tabIndex: 0, role: "region", "aria-label": "Parts and value table", style: { border: 0, borderTop: "1px solid #1a212a", borderRadius: 0 } },
              gsxH("table", { className: "gsx-tbl" },
                gsxH("thead", null, gsxH("tr", null, ["Part", "Item", "", "Price"].map(function (h, i) { return gsxH("th", { key: i }, h); }))),
                gsxH("tbody", null,
                  fa ? gsxH("tr", null, gsxH("td", null, "Firearm"), gsxH("td", { style: { whiteSpace: "normal" } }, title), gsxH("td", null, gsxH("span", { className: "gsx-tag f" }, "As shipped")), gsxH("td", { className: "gsx-num" }, parts.gunMsrp ? "$" + gsxN0(parts.gunMsrp) + " MSRP" : "not on file")) : null,
                  !fa && parts.base != null ? gsxH("tr", null, gsxH("td", null, "Base"), gsxH("td", { style: { whiteSpace: "normal" } }, "Receiver or frame and small parts"), gsxH("td", null, ""), gsxH("td", { className: "gsx-num" }, "$" + gsxN0(parts.base) + " sample")) : null,
                  parts.rows.map(function (r, i) { return gsxH("tr", { key: i }, gsxH("td", null, r.slot), gsxH("td", { style: { whiteSpace: "normal" } }, r.name), gsxH("td", null, gsxH("span", { className: "gsx-tag " + (r.stock ? "f" : "a") }, r.stock ? "Factory" : fa ? "Aftermarket" : "Part")), gsxH("td", { className: "gsx-num" }, gsxPriceTxt(r))); })))),
            gsxH("p", { className: "gsx-own-note", style: { padding: "8px 12px" } }, gsxValueNote(parts))),
          gsxH("div", { className: "gsx-card", style: { padding: "10px 12px" } },
            gsxH("p", { className: "gsx-k" }, "Batteries"),
            parts.bats.length ? gsxH(R.Fragment, null,
              parts.bats.map(function (b, i) { return gsxH("div", { key: i, className: "gsx-row", style: { padding: "8px 0" } }, gsxH("div", { style: { flex: 1 } }, gsxH("p", { className: "gsx-v" }, b.part), gsxH("p", { className: "gsx-d" }, b.batt + (b.life ? " · " + b.life : "")))); }),
              gsxH("div", { style: { display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap", marginTop: "6px" } },
                gsxH("span", { className: "gsx-d" }, "Remind me to check them every"),
                gsxH("div", { className: "gsx-chips" }, [6, 12].map(function (m) { return gsxH("button", { key: m, type: "button", className: "gsx-chip", "aria-pressed": months === m, onClick: function () { setMonths(m); } }, m + " months"); })),
                gsxH("button", { type: "button", className: "gsx-btn", onClick: ics }, "Add reminders to my calendar")),
              gsxH("p", { className: "gsx-own-note", style: { marginTop: "6px" } }, "Saves a calendar file (.ics) that works with Apple, Google and Outlook calendars. Battery types and life are the makers' published figures.")) :
              gsxH("p", { className: "gsx-d" }, "No battery-powered parts on this build. Add an optic or a light and they show up here.")),
          gsxH("div", { className: "gsx-card", style: { padding: "10px 12px" } },
            gsxH("p", { className: "gsx-k" }, "Maker safety notices"),
            recalls.length ? recalls.map(function (n) { return gsxH(GsxRecallCard, { key: n.id, n: n, fa: fa }); }) : gsxH("p", { className: "gsx-d", style: { marginTop: "4px" } }, rl ? rl.t : "This build has no firearm listing, so there is no model to check."),
            gsxH("p", { className: "gsx-own-note", style: { marginTop: "6px" } }, "Guns are outside the Consumer Product Safety Commission's reach, so there is no federal recall list for them: makers post their own notices."),
            gsxOwnSrcs(["cpsa"])),
          fa && fa.url ? gsxH("div", { className: "gsx-card", style: { padding: "10px 12px" } },
            gsxH("p", { className: "gsx-k" }, "Manual, warranty and service"),
            gsxH("p", { className: "gsx-d", style: { marginTop: "4px" } }, "The maker's page for this model: ", gsxH("a", { className: "gsx-link", href: fa.url, target: "_blank", rel: "noopener noreferrer" }, gsxFaName(fa)))) : null))));
}

// ---------- for the tests
// Functions the browser tests call directly (tools/owner2_unit.js reads them from the debug build as o2.t). New
// ones are added here, so the debug export line in tools/build.py does not change with every round.
var GSX_T = { zdHold: gsxZdHold, zdOneSeat: gsxZdOneSeat, zdSeat: GSX_ZD_SEAT, zdNow: gsxZdNow, zdClean: gsxZdClean, zdOf: gsxZdOf, zdDiff: gsxZdDiff, zdState: gsxZdState, zdPut: gsxZdPut, zdDrop: gsxZdDrop,
  zdLine: gsxZdLine, midName: gsxMidName, zdFollows: gsxZdFollows, zdSameKinds: gsxZdSameKinds, zdSig: gsxZdSig, zdHeld: gsxZdHeld, zdPccFwd: gsxZdPccFwd, chamber: gsxChamber,
  opticSpan: function (model) { try { var q = Qr(model); return q && q.span ? [q.span[0], q.span[1]] : null; } catch (e) { return null; } }, zdOff: gsxZdOff, zdDayOk: gsxZdDayOk, zdDay: gsxZdDay, zdSrcs: gsxZdSrcs, ago: gsxAgo, cart: gsxCart, zdFor: gsxZdFor, zdWhen: gsxZdWhen, zdSetup: gsxZdSetup, loadInUse: gsxLoadInUse, andList: gsxAndList, setEmpty: gsxZeroSetEmpty, opticSeat: gsxOpticSeat,
  ownHtml: gsxOwnHtml, ownParts: gsxOwnParts,
  savedOnScreen: gsxSavedOnScreen, linkStep: gsxLinkStep, linkBoot: gsxLinkBoot, linkTo: gsxLinkTo, linkPick: gsxLinkPick, linkChoose: gsxLinkChoose, savedGun: gsxSavedGun,
  link: function () { return gsxLink; }, zdWhere: gsxZdWhere, zdAt: gsxZdAt, zdbOf: gsxZdbOf, zdbPut: gsxZdbPut, zdbRaw: gsxZdbRaw, zdbHeld: gsxZdbHeld, zdbId: gsxZdbId, zdMove: gsxZdMove,
  zdWhose: gsxZdWhose, zdTop: gsxZdTop, zdWith: gsxZdWith, zdShared: gsxZdShared, ownRecKey: gsxOwnRecKey, ownMove: gsxOwnMove, ownFilled: gsxOwnFilled, ownSays: gsxOwnSays, ownBid: gsxOwnBid,
  recLive: gsxRecLive, recDrop: gsxRecDrop, recGone: gsxRecGone, recSweep: gsxRecSweep, recMissKey: GSX_REC_MISS_KEY, recGrace: GSX_REC_GRACE, delNote: gsxDelNote, linkKey: GSX_LINK_KEY, zdbKey: GSX_ZDB_KEY,
  zdTyped: gsxZdTyped, zdAmTxt: gsxZdAmTxt, zdAmParts: gsxZdAmParts, zdAmHtml: gsxZdAmHtml, zdTypedPut: gsxZdTypedPut, stop: gsxStop, zdAmMax: GSX_ZD_AM, zdLotMax: GSX_ZD_LOT };
