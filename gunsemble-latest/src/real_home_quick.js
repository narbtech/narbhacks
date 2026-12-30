// ---------- The home page made simple (Dominic, 2026-12-20): "i want it to be able to choose which firearms the type
// and then once you click on it you can then choose barrel length etc. ... i dont want the user to have to click around
// a lot and look for stuff ... most of the users wont be tech savvy."
// Step 1 is a picture tile for each firearm type. Step 2 is a short list of the choices that matter most (barrel
// length, stock, optic, muzzle, light, colors), each a row of plain-language buttons beside the 3D model; everything
// else is one button away in the full builder. The pictures are renders of each type's default build
// (tools/thumbs.js, tools/thumbs.py -> app/thumbs/<platform>.jpg).

// [platform, group, name, one line]
var GSX_HOME_TYPES = [
  ["ar15", "rifle", "AR-15", "The most popular rifle in the US. Nearly every part swaps."],
  ["ak", "rifle", "AK", "Simple and rugged. Known for running in any weather."],
  ["bolt", "rifle", "Bolt action", "Hunting and long range. You work the bolt by hand."],
  ["lever", "rifle", "Lever action", "The classic cowboy rifle, now with rails and suppressors."],
  ["classic", "rifle", "Classic semi-auto", "M1A, Mini-14 and M1 Carbine style rifles."],
  ["pcc", "rifle", "9mm carbine", "A rifle that fires pistol ammo: soft recoil, cheap to shoot."],
  ["bullpup", "rifle", "Bullpup", "The action sits behind the grip: a full barrel in a short rifle."],
  ["rimfire", "rifle", ".22 rifle", "Cheap ammo and almost no recoil. Many people's first rifle."],
  ["pistol", "handgun", "Striker pistol", "Glock-style: light, simple, the most common handgun."],
  ["hammer", "handgun", "Hammer-fired pistol", "SIG P226, HK USP and CZ Shadow style, with a visible hammer."],
  ["m1911", "handgun", "1911", "The all-steel classic with a crisp single-action trigger."],
  ["revolver", "handgun", "Revolver", "A turning cylinder and no magazine: simple to load and use."],
  ["shotgun", "shotgun", "Pump or semi-auto", "12 gauge for home defense, birds and clays."],
  ["breakaction", "shotgun", "Over/under", "Two barrels that hinge open, for clays and bird hunting."],
];
var GSX_HOME_GROUPS = [["rifle", "Rifles"], ["handgun", "Handguns"], ["shotgun", "Shotguns"]];
function gsxHomeType(id) {
  var t = GSX_HOME_TYPES.find(function (x) { return x[0] === id; });
  return t ? { id: t[0], group: t[1], name: t[2], line: t[3] } : { id: id, group: "rifle", name: id, line: "" };
}

// Per firearm type: the slot whose length is the first choice (a barrel, or a pistol's slide), and the rows after it.
// A row is [slot, label, [[option id or null, button text, caliber it goes with], ...]]. lenNames name the lengths;
// lenFrame is the frame that goes with each pistol size; keep are slots a fix (gsxQuickFix) may not change.
var GSX_QUICK = {
  ar15: { len: "barrel", cal: true, rows: [
    ["stock", "Stock", [["st-ctr", "Adjustable"], ["st-m4", "Basic adjustable"], ["af-st-a2", "Fixed"], ["st-prs", "Precision"]]],
    ["optic", "Optic", [[null, "Iron sights"], ["op-510c", "Red dot"], ["op-exps3", "Holographic"], ["op-acog", "4x prism"], ["op-razor", "1-6x scope"]]],
    // a .300 Blackout bore needs .30 caliber muzzle devices: a 5.56 flash hider or suppressor is too tight for its bullet
    ["muzzle", "Muzzle", [["mz-a2", "Flash hider", "556"], ["mz-brake", "Muzzle brake", "556"], ["mz-can", "Suppressor", "556"],
      ["fx-mz-asr-fh-30", "Flash hider", "300blk"], ["fx-mz-omega-asr", "Suppressor", "300blk"]]],
    ["light", "Light", [[null, "None"], ["fx-li-m640df", "SureFire"], ["li-protac", "Streamlight"]]],
    // the parts several states rule on (Dominic, 2026-12-20: "frt trigger ... vertical foregrip")
    ["foregrip", "Foregrip", [[null, "None"], ["fg-afg", "Angled"], ["fg-vert", "Vertical"], ["fg-stop", "Hand stop"]]],
    ["trigger", "Trigger", [["tr-milspec", "Mil-spec"], ["tr-ssae", "Two-stage"], ["tr-flat", "Flat"], ["fx-tr-binary-ess", "Binary"], ["fx-tr-frt15l3", "Forced reset"]]],
    ["magazine", "Magazine", [["mag-pmag10", "10 rounds"], ["mag-pmag20", "20 rounds"], ["mag-pmag30", "30 rounds"], ["mag-pmag40", "40 rounds"]]],
  ] },
  ak: { len: "barrel", rows: [
    // no underfolder here: it hinges on a rear trunnion of its own, so it comes on a rifle built as an underfolder
    ["stock", "Stock", [["ak-st-wood", "Wood"], ["ak-st-moe", "Polymer"], ["ak-st-zhukov", "Folding"]]],
    ["handguard", "Handguard", [["ak-hg-wood", "Wood"], ["ak-hg-moe", "Polymer"], ["ak-hg-mlok", "M-LOK rail"], ["ak-hg-quad", "Quad rail"]]],
    ["optic", "Optic", [[null, "Iron sights"], ["op-510c", "Red dot"], ["op-exps3", "Holographic"]]],
    ["muzzle", "Muzzle", [["ak-mz-slant", "Slant brake"], ["ak-mz-74", "AK-74 brake"], ["ak-mz-flash", "Flash hider"], ["ak-mz-can", "Suppressor"]]],
    ["light", "Light", [[null, "None"], ["fx-li-m640df", "SureFire"], ["li-protac", "Streamlight"]]],
  ] },
  bolt: { len: "barrel", rows: [
    ["stock", "Stock", [["ba-st-hogue", "Synthetic"], ["ba-st-boyds", "Walnut"], ["ba-st-hunter", "Hunter"], ["ba-st-krg", "Chassis"], ["ba-st-thumbhole", "Thumbhole"]]],
    ["optic", "Scope", [["ba-op-vxf27", "2-7x"], ["ba-op-vxf", "3-9x"], ["ba-op-dbt", "4-16x"], ["ba-op-pst", "5-25x"], ["ba-op-razor56", "6-36x"]]],
    ["muzzle", "Muzzle", [[null, "None"], ["ba-mz-m11", "Muzzle brake"], ["ba-mz-omega", "Suppressor"]]],
  ] },
  lever: { len: "barrel", rows: [
    ["stock", "Stock", [["lv-st-pistol", "Pistol grip"], ["lv-st-straight", "Straight grip"], ["lv-st-synth", "Synthetic"], ["lv-st-lam", "Laminated"]]],
    ["forend", "Forend", [["lv-fe-wood", "Walnut"], ["lv-fe-synth", "Synthetic"], ["lv-fe-mi", "M-LOK rail"]]],
    ["optic", "Optic", [[null, "Iron sights"], ["op-510c", "Red dot"], ["gx-pa-slx-16", "1-6x scope"]]],
    ["muzzle", "Muzzle", [[null, "None"], ["lv-mz-brake", "Muzzle brake"], ["lv-mz-can", "Suppressor"]]],
    ["light", "Light", [[null, "None"], ["li-protac", "Streamlight"]]],
  ] },
  classic: { len: "barrel", rows: [
    ["stock", "Stock", [["cl-st-walnut", "Walnut"], ["cl-st-synthetic", "Fiberglass"], ["cl-st-target", "Target"], ["cl-st-chassis", "Chassis"]]],
    ["optic", "Optic", [[null, "Iron sights"], ["op-510c", "Red dot"], ["gx-pa-slx-16", "1-6x scope"]]],
    ["muzzle", "Muzzle", [["cl-mz-fs", "Flash hider"], ["cl-mz-goodiron", "Muzzle brake"], ["cl-mz-omega", "Suppressor"]]],
  ] },
  pcc: { len: "barrel", rows: [
    ["stock", "Stock", [["pc-st-fold", "Folding"], ["pc-st-rod", "Telescoping"], ["pc-st-fixed", "Fixed"], ["pc-st-brace-fold", "Pistol brace"], ["pc-st-none", "No stock"]]],
    ["optic", "Optic", [[null, "Iron sights"], ["op-510c", "Red dot"], ["op-exps3", "Holographic"]]],
    // most carbines ship with a thread protector and nothing on the muzzle (the Ruger PC Carbine, the M&P FPC)
    ["muzzle", "Muzzle", [[null, "None"], ["pc-mz-prong", "Flash hider"], ["pc-mz-comp", "Compensator"], ["pc-mz-can", "Suppressor"]]],
    ["light", "Light", [[null, "None"], ["fx-li-m640df", "SureFire"], ["li-protac", "Streamlight"]]],
  ] },
  bullpup: { len: "barrel", rows: [
    ["optic", "Optic", [[null, "Iron sights"], ["op-510c", "Red dot"], ["op-exps3", "Holographic"], ["op-acog", "4x prism"], ["op-razor", "1-6x scope"]]],
    ["muzzle", "Muzzle", [["bu-mz-cage", "Flash hider"], ["bu-mz-brake", "Muzzle brake"], ["bu-mz-can", "Suppressor"]]],
    ["forend", "Forend", [["bu-fe-std", "Polymer"], ["bu-fe-mlok", "M-LOK rail"]]],
    ["light", "Light", [[null, "None"], ["fx-li-m640df", "SureFire"], ["li-protac", "Streamlight"]]],
  ] },
  rimfire: { len: "barrel", rows: [
    ["stock", "Stock", [["rf-st-hardwood", "Hardwood"], ["rf-st-synthetic", "Synthetic"], ["rf-st-hunterx22", "Hunter X-22"], ["rf-st-thumbhole", "Thumbhole"], ["rf-st-chassis", "Chassis"]]],
    ["optic", "Optic", [[null, "Iron sights"], ["gx-sig-romeo5", "Red dot"], ["rf-op-cf27", "2-7x scope"], ["rf-op-vxf39", "3-9x scope"]]],
    ["muzzle", "Muzzle", [[null, "None"], ["rf-mz-sparrow", "Suppressor"]]],
  ] },
  pistol: { len: "slide", keep: ["frame"],
    lenNames: { "3.1": "Micro", "3.4": "Subcompact", "3.7": "Carry", "4": "Compact", "4.5": "Full size", "5": "5 inch", "5.3": "Long slide" },
    // the frame that goes with each size (the magazine follows the frame)
    lenFrame: { "3.1": "gx-fr-slim-sub-rail", "3.4": "pf-fr-sub-rail", "3.7": "pf-fr-slim-rail", "4": "pf-fr-compact", "4.5": "pf-fr-full", "5": "pf-fr-full", "5.3": "pf-fr-full" },
    rows: [
      ["optic", "Optic", [[null, "Iron sights"], ["po-507c", "Open red dot"], ["po-eps", "Enclosed red dot"], ["po-rmr", "Trijicon RMR"], ["po-acro", "Aimpoint ACRO"]]],
      ["light", "Light", [[null, "None"], ["pl-tlr7", "Compact light"], ["pl-x300", "Full-size light"]]],
      ["muzzle", "Muzzle", [[null, "None"], ["pm-comp", "Compensator"], ["pm-can", "Suppressor"]]],
    ] },
  // keep: a quick button never changes the frame (a light button would put a compact on the full-size railed frame)
  hammer: { len: "slide", keep: ["frame"], lenNames: { "4.4": "Service", "5": "Competition" }, rows: [
    ["grips", "Grips", [["hf-gr-poly", "Polymer"], ["hf-gr-g10", "G10"], ["hf-gr-walnut", "Walnut"], ["hf-gr-alu", "Aluminum"]]],
    ["optic", "Optic", [[null, "Iron sights"], ["po-507c", "Red dot"], ["po-rmr", "Trijicon RMR"]]],
    ["light", "Light", [[null, "None"], ["pl-tlr7", "Compact light"], ["pl-x300", "Full-size light"]]],
    ["muzzle", "Muzzle", [[null, "None"], ["hf-mz-omega", "Suppressor"]]],
  ] },
  m1911: { len: "slide", keep: ["frame"], lenNames: { "3.5": "Officer", "4.25": "Commander", "5": "Government", "6": "Long slide" },
    // the Officer slide goes on the short Officer frame; the others on a full-size frame
    lenFrame: { "3.5": "m19-fr-off" }, lenFrameElse: "m19-fr-std",
    rows: [
      ["grips", "Grips", [["m19-gr-wood", "Walnut"], ["m19-gr-g10", "G10"], ["m19-gr-wrap", "Rubber"], ["m19-gr-ivory", "Ivory look"], ["m19-gr-pearl", "Pearl look"]]],
      ["optic", "Optic", [[null, "Iron sights"], ["po-507c", "Red dot"], ["po-rmr", "Trijicon RMR"]]],
      ["light", "Light", [[null, "None"], ["pl-tlr7", "Compact light"]]],
      ["muzzle", "Muzzle", [[null, "None"], ["m19-mz-comp", "Compensator"], ["m19-mz-osprey", "Suppressor"]]],
    ] },
  // keep: a quick button never changes the frame (a grip or cylinder made for another frame size would turn a J-frame
  // into an L-frame, or a single-action into a double-action, under the button)
  revolver: { len: "barrel", keep: ["frame"], rows: [
    ["grips", "Grips", [["rv-grip-mono", "Rubber"], ["rv-grip-target", "Wood"], ["rv-grip-g10", "G10"], ["rv-grip-boot", "Small (boot)"]]],
    ["cylinder", "Cylinder", [["rv-cyl-6f", "6 shots"], ["rv-cyl-7f", "7 shots"], ["rv-cyl-6u", "6 shots, smooth"]]],
    ["optic", "Optic", [[null, "Iron sights"], ["po-507c", "Red dot"]]],
  ] },
  shotgun: { len: "barrel", rows: [
    ["stock", "Stock", [["sg-st-field", "Synthetic"], ["sg-st-walnut", "Walnut"], ["sg-st-sga", "Magpul SGA"], ["sg-st-leo", "Adjustable"], ["sg-st-cruiser", "Pistol grip only"]]],
    ["forend", "Forend", [["sg-fe-corncob", "Corncob"], ["sg-fe-moe", "M-LOK"], ["sg-fe-wood", "Walnut"], ["sg-fe-dsf", "With a light"]]],
    ["optic", "Optic", [[null, "Bead only"], ["op-510c", "Red dot"], ["op-t2", "Micro red dot"]]],
  ] },
  breakaction: { len: "barrels", rows: [
    ["stock", "Stock", [["ou-st-pistol", "Pistol grip"], ["ou-st-english", "Straight grip"], ["ou-st-adj", "Adjustable comb"], ["ou-st-synth", "Synthetic"]]],
    ["forend", "Forend", [["ou-fe-schnabel", "Schnabel"], ["ou-fe-round", "Rounded"], ["ou-fe-beaver", "Beavertail"]]],
    ["chokes", "Chokes", [["ou-ck-flush", "Flush"], ["ou-ck-carlson", "Sporting"], ["ou-ck-ported", "Ported"]]],
  ] },
};
var GSX_QUICK_CAL = [["556", "5.56 NATO"], ["300blk", ".300 Blackout"]];
// the flash hider that goes on a barrel of each caliber when the caliber changes
var GSX_QUICK_CAL_MUZZLE = { "556": "mz-a2", "300blk": "fx-mz-asr-fh-30" };

function gsxQuickSlot(def, id) { return def && def.slots.find(function (s) { return s.id === id; }) || null; }
// The optic row's empty button says "Iron sights". Where the sights are a part of their own that a gun may not have
// (AR-15, carbine, bolt-action, rimfire and bullpup platforms) and this build has none (the Ruger Precision Rimfire and
// CZ's 457 MTR ship with no sights at all), it says "No optic" instead.
function gsxQuickNoIrons(def, build) {
  var s = gsxQuickSlot(def, "sights");
  return !!s && !!s.optional && !(build && build.picks && build.picks.sights);
}
function gsxQuickOpt(def, slotId, id) { var s = gsxQuickSlot(def, slotId); return s && id ? s.options.find(function (o) { return o.id === id; }) || null : null; }
function gsxQuickLen(o) { var p = o && o.p; var v = p ? (p.len != null ? p.len : p.lengthIn != null ? p.lengthIn : null) : null; return v == null ? null : Number(v); }
function gsxQuickCal(o) { return o && o.p && o.p.cal === "300blk" ? "300blk" : "556"; }
function gsxQuickLenText(v) { return (Math.round(v * 100) / 100) + '"'; }
// A part made for one factory gun shows only on that gun (gsxFeatOnlyHide in real_home.js), and a part that does not fit
// the firearm on the build (gsxPartsNo, real_fit_parts.js) is not offered at all; a "check" verdict keeps its button.
// The builder's own lists leave out what the fit rules find no way to mount (gsxFitHide, real_fit.js: a red dot whose
// footprint the slide's cut and its makers' plates don't take, as on the P-09 C Nocturne's RMS/K cut), so the buttons do
// too; the part already on the build keeps its button, as it keeps its line in the builder.
function gsxQuickHidden(build, o, slotId, def) {
  try {
    if (gsxFeatOnlyHide(build, o)) return true;
    var no = slotId && gsxPartsNo(build, slotId, o, def);
    if (no && !no.check && !no.ok) return true;
    var s = slotId && def ? gsxQuickSlot(def, slotId) : null;
    return !!(s && o && build.picks[slotId] !== o.id && gsxFitHide(build, s, o));
  } catch (e) { return false; }
}
function gsxQuickBlocked(def, build, slotId, o) {
  if (!o || build.picks[slotId] === o.id) return null;
  try { return def.blocked(build, slotId, o) || null; } catch (e) { return null; }
}
function gsxQuickWith(build, slotId, id) { var p = Object.assign({}, build.picks); if (id == null) delete p[slotId]; else p[slotId] = id; return Object.assign({}, build, { picks: p }); }
// how alike two options are: the same maker and the same name apart from its numbers (a 22" sporter barrel and a
// 24" sporter barrel), threaded or not
function gsxQuickLike(a, b) {
  if (!a || !b) return 0;
  var strip = function (o) { return ((o.brand || "") + " " + (o.name || "")).toLowerCase().replace(/[\d.]+\s*("|-inch| inch|in\b)?/g, "").replace(/\s+/g, " ").trim(); };
  var thr = function (o) { return /thread/i.test(o.name || "") || !!(o.p && o.p.threaded); };
  // the same barrel contour breaks a tie (a maker's own heavy barrel is most like the platform's heavy ones)
  var con = a.p && b.p && a.p.contour && a.p.contour === b.p.contour ? 0.5 : 0;
  return (a.brand === b.brand ? 2 : 0) + (strip(a) === strip(b) ? 3 : 0) + (thr(a) === thr(b) ? 1 : 0) + con;
}
// One more part change that lets an option go on: a threaded barrel of the same length for a suppressor, the
// optic-cut slide for a red dot, the rail frame for a light, a scope mount. Returns null when the option fits as it
// is, [slot, id] for the change, or false.
function gsxQuickFix(def, build, slotId, o, Q) {
  if (!gsxQuickBlocked(def, build, slotId, o)) return null;
  var best = null, bestScore = -1, keep = (Q && Q.keep) || [];
  def.slots.forEach(function (s) {
    if (s.id === slotId || keep.indexOf(s.id) >= 0) return;
    var curId = build.picks[s.id], cur = gsxQuickOpt(def, s.id, curId), curLen = gsxQuickLen(cur);
    s.options.forEach(function (c, i) {
      if (c.id === curId || gsxQuickHidden(build, c, s.id, def)) return;
      if (Q && s.id === Q.len && curLen != null && gsxQuickLen(c) !== curLen) return; // the size stays
      if (Q && Q.cal && s.id === Q.len && gsxQuickCal(c) !== gsxQuickCal(cur)) return; // and the caliber
      if (gsxQuickBlocked(def, build, s.id, c)) return;
      var b2 = gsxQuickWith(build, s.id, c.id);
      if (gsxQuickBlocked(def, b2, slotId, o)) return;
      var score = 100 + gsxQuickLike(cur, c) * 10 - i * 0.01;
      if (score > bestScore) { bestScore = score; best = [s.id, c.id]; }
    });
  });
  return best || false;
}

// The rows for the build on screen: [{ key, slot, label, kind: "len" | "cal" | "pick" | "finish", chips, note }].
// A chip: { id, label, sub, on, fix, why }.
function gsxQuickModel(def, build) {
  var Q = def && GSX_QUICK[def.id];
  if (!Q || !build) return [];
  var rows = [], lenSlot = gsxQuickSlot(def, Q.len), curLenOpt = lenSlot ? gsxQuickOpt(def, Q.len, build.picks[Q.len]) : null;
  var cal = Q.cal ? gsxQuickCal(curLenOpt) : null;
  // the maker's name in front, unless the part's name starts with it ("Thunder Beast Arms Ultra 9 suppressor")
  var name = function (o) {
    if (!o) return "";
    var b = o.brand && o.brand !== "Factory" && o.brand !== "Gunsemble" ? o.brand : "";
    return (b && String(o.name || "").toLowerCase().indexOf(b.toLowerCase()) !== 0 ? b + " " : "") + o.name;
  };
  // a part the firearm ships with is in the firearm's price, so its button says so rather than showing a price the
  // total does not add (gsxQ1Post)
  var priced = function (o, slotId) {
    if (o && slotId && gsxIsFacPick(def, build, slotId, o.id)) return "comes with the firearm";
    var d = o ? Da(o) : null; return d && d.amount ? gsxMoney(d.amount) : "";
  };
  // caliber (the AR-15): the barrel decides it
  if (Q.cal && lenSlot) {
    rows.push({ key: "cal", slot: Q.len, label: "Caliber", kind: "cal", chips: GSX_QUICK_CAL.map(function (c) {
      return { id: c[0], label: c[1], on: cal === c[0], sub: "" };
    }) });
  }
  // length: one button per length the build can take, each standing for the option most like the one on it
  if (lenSlot) {
    var byLen = {};
    lenSlot.options.forEach(function (o, i) {
      var L = gsxQuickLen(o); if (L == null) return;
      if (o.id !== build.picks[Q.len] && (gsxQuickHidden(build, o, Q.len, def) || gsxQuickBlocked(def, build, Q.len, o))) return;
      if (Q.cal && gsxQuickCal(o) !== cal) return;
      var k = String(L), sc = (o.id === build.picks[Q.len] ? 1000 : 0) + gsxQuickLike(curLenOpt, o) * 10 - i * 0.01;
      if (!byLen[k] || sc > byLen[k].sc) byLen[k] = { o: o, sc: sc, L: L };
    });
    var lens = Object.keys(byLen).map(function (k) { return byLen[k]; }).sort(function (a, b) { return a.L - b.L; });
    var lenLabel = /^(slide)$/.test(Q.len) ? "Size" : "Barrel length";
    var X0 = null; try { X0 = gsxFeatures(def, build); } catch (e) {}
    rows.push({ key: "len", slot: Q.len, label: lenLabel, kind: "len", chips: lens.map(function (x) {
      var nm = Q.lenNames && Q.lenNames[String(x.L)], nfa = false;
      try { var Xc = gsxFeatures(def, gsxQuickWith(build, Q.len, x.o.id)); nfa = !!(Xc.sbr || Xc.sbs); } catch (e) {}
      // the firearm's own slide, drawn at the platform's nearest length: its button gives the real one (GSX_FEAT_LEN)
      var own = gsxIsFacPick(def, build, Q.len, x.o.id) ? GSX_FEAT_LEN[build.firearmId] : null;
      if (own) return { id: x.o.id, label: gsxQuickLenText(own[0]), small: "As built", nfa: nfa, on: x.o.id === build.picks[Q.len], sub: own[1] + (priced(x.o, Q.len) ? " · " + priced(x.o, Q.len) : "") };
      return { id: x.o.id, label: gsxQuickLenText(x.L), small: nm || (nfa ? "NFA" : ""), nfa: nfa, on: x.o.id === build.picks[Q.len], sub: name(x.o) + (priced(x.o, Q.len) ? " · " + priced(x.o, Q.len) : "") };
    }), note: X0 && X0.sbr ? "A barrel under 16\" on a rifle with a stock makes a short-barreled rifle: a federal NFA item, and banned or limited in some states."
      : X0 && X0.sbs ? "A barrel under 18\" makes a short-barreled shotgun: a federal NFA item, banned in many states." : "" });
  }
  (Q.rows || []).forEach(function (r) {
    var s = gsxQuickSlot(def, r[0]); if (!s) return;
    var cur = build.picks[r[0]] || null, chips = [];
    r[2].forEach(function (c) {
      if (c[2] && cal && c[2] !== cal) return;
      if (c[0] === null) { if (s.optional) chips.push({ id: null, label: r[0] === "optic" && gsxQuickNoIrons(def, build) ? "No optic" : c[1], on: !cur, sub: "" }); return; }
      var o = gsxQuickOpt(def, r[0], c[0]); if (!o || gsxQuickHidden(build, o, r[0], def)) return;
      var why = gsxQuickBlocked(def, build, r[0], o), fix = why ? gsxQuickFix(def, build, r[0], o, Q) : null;
      chips.push({ id: o.id, label: c[1], on: cur === o.id, sub: name(o) + (priced(o, r[0]) ? " · " + priced(o, r[0]) : ""), why: fix === false ? why : null, fix: fix || null });
    });
    // the part on the build when it is none of the buttons (a popular build's own part): shown first, as it is
    var facId = build.firearmId && typeof gsxFacPicks === "function" ? (gsxFacPicks(def, build.firearmId) || {})[r[0]] || null : null;
    if (cur && !chips.some(function (c) { return c.id === cur; })) {
      var co = gsxQuickOpt(def, r[0], cur);
      if (co) chips.unshift({ id: cur, label: cur === facId ? "Factory" : "As built", on: true, sub: name(co) + (priced(co, r[0]) ? " · " + priced(co, r[0]) : "") });
    }
    // and the firearm's own part, to go back to how it ships
    if (facId && !chips.some(function (c) { return c.id === facId; })) {
      var fo = gsxQuickOpt(def, r[0], facId);
      if (fo) chips.splice(cur ? 1 : 0, 0, { id: facId, label: "Factory", on: false, sub: name(fo) + " · comes with the firearm" });
    }
    // a row with nothing else to choose (every other button blocked, as lights on an AK with no rail that fits) is left out
    if (chips.filter(function (c) { return !c.why; }).length > 1) rows.push({ key: r[0], slot: r[0], label: r[1], kind: "pick", chips: chips });
  });
  // colors: one row per finish zone
  var zones = (def.finishZones || []).filter(function (z) { return (z.options || []).length > 1; });
  if (zones.length) rows.push({ key: "finish", label: zones.length > 1 ? "Colors" : "Color", kind: "finish", zones: zones.map(function (z) {
    var curF = (build.finishes && build.finishes[z.id]) || z.defaultId;
    return { id: z.id, label: z.label, chips: z.options.map(function (f) { var F = Nm[f]; return F ? { id: f, label: F.label, color: F.color, on: curF === f } : null; }).filter(Boolean) };
  }) });
  return rows;
}

// What a button does, without doing it: { steps: [[slot, id], ...] in order, build: the build they make, said: a
// sentence for anything else that changes with it, or "" }. Each step is what the store's setPick does (the pick, the
// slot's offset cleared, then the platform's reconcile), so the build is the one the button makes (the part info
// panel in real_perf.js shows what a button would change before it is pressed).
function gsxQuickSim(def, b, slotId, id) {
  var offs = Object.assign({}, b.offsets || {}); delete offs[slotId];
  var nb = Object.assign({}, b, { picks: Object.assign({}, b.picks), offsets: offs }); nb.picks[slotId] = id;
  try { var r = def.reconcile(nb); return (r && r.build) || nb; } catch (e) { return nb; }
}
function gsxQuickPlan(def, build, row, chip) {
  var Q = GSX_QUICK[def.id] || {}, steps = [], said = [], b = build;
  var put = function (slotId, id) { steps.push([slotId, id]); b = gsxQuickSim(def, b, slotId, id); };
  var nm = function (slotId, id) { var o = gsxQuickOpt(def, slotId, id); return o ? (o.brand && o.brand !== "Factory" ? o.brand + " " : "") + o.name : ""; };
  var done = function (text) { return { steps: steps, build: b, said: text }; };
  if (row.kind === "cal") {
    // the barrel of the new caliber nearest in length to the one on the build, and a flash hider made for it
    var curO = gsxQuickOpt(def, Q.len, build.picks[Q.len]), L = gsxQuickLen(curO) || 16, best = null, bd = 1e9;
    gsxQuickSlot(def, Q.len).options.forEach(function (o) {
      if (gsxQuickCal(o) !== chip.id || gsxQuickHidden(build, o, Q.len, def) || gsxQuickBlocked(def, build, Q.len, o)) return;
      var d = Math.abs((gsxQuickLen(o) || 0) - L) - gsxQuickLike(curO, o) * 0.01;
      if (d < bd) { bd = d; best = o; }
    });
    if (!best) return done("");
    put(Q.len, best.id);
    var mz = GSX_QUICK_CAL_MUZZLE[chip.id], cm = b.picks.muzzle;
    if (mz && gsxQuickOpt(def, "muzzle", mz) && cm !== mz) { put("muzzle", mz); said.push("the muzzle device changed to one made for " + (chip.id === "300blk" ? ".30 caliber" : "5.56") + " (" + nm("muzzle", mz) + ")"); }
    return done("Barrel: " + nm(Q.len, best.id) + (said.length ? "; " + said.join("; ") : "") + ".");
  }
  if (row.kind === "len") {
    var to = gsxQuickOpt(def, Q.len, chip.id), toL = String(gsxQuickLen(to));
    put(Q.len, chip.id);
    var fr = null;
    if (Q.lenFrame) {
      if (Q.lenFrame[toL]) fr = Q.lenFrame[toL];
      else if (Q.lenFrameElse && Object.keys(Q.lenFrame).some(function (k) { return Q.lenFrame[k] === build.picks.frame; })) fr = Q.lenFrameElse;
    }
    if (fr && gsxQuickOpt(def, "frame", fr) && b.picks.frame !== fr) { put("frame", fr); said.push("the frame to match (" + nm("frame", fr) + ")"); }
    return done(said.length ? "Changed " + said.join(" and ") + "." : "");
  }
  if (row.kind === "pick") {
    if (chip.fix) { put(chip.fix[0], chip.fix[1]); said.push(nm(chip.fix[0], chip.fix[1])); }
    put(row.slot, chip.id);
    return done(said.length ? "To fit, this also changed: " + said.join(", ") + "." : "");
  }
  return done("");
}
// Puts a choice on the build. Returns a sentence for anything else that changed with it, or "".
function gsxQuickApply(def, build, row, chip) {
  var P = gsxQuickPlan(def, build, row, chip), st = ue.getState();
  P.steps.forEach(function (x) { st.setPick(x[0], x[1]); });
  return P.said;
}

// One row of buttons
function GsxQuickRow(props) {
  var R = gsxR(), r = props.row, law = props.law || {};
  if (r.kind === "finish") {
    return gsxH("div", { className: "gsxq-row", "data-row": "finish" },
      gsxH("p", { className: "gsxq-lbl" }, r.label),
      r.zones.map(function (z) {
        var on = z.chips.find(function (c) { return c.on; });
        return gsxH("div", { key: z.id, className: "gsxq-zone" },
          gsxH("span", { className: "gsxq-zl" }, z.label, on ? gsxH("b", null, on.label) : null),
          gsxH("div", { className: "gsxq-sw", role: "group", "aria-label": z.label + " color" }, z.chips.map(function (c) {
            return gsxH("button", { key: c.id, type: "button", className: "gsxq-dot", title: c.label, "aria-label": c.label, "aria-pressed": c.on, onClick: function () { props.onFinish(z.id, c.id); } },
              gsxH("span", { style: { background: c.color } }));
          })));
      }));
  }
  var on = r.chips.find(function (c) { return c.on; });
  return gsxH("div", { className: "gsxq-row", "data-row": r.key },
    gsxH("p", { className: "gsxq-lbl" }, r.label),
    gsxH("div", { className: "gsxq-chips", role: "group", "aria-label": r.label }, r.chips.map(function (c) {
      var L = law[r.key + ":" + c.id];
      return gsxH("button", { key: String(c.id), type: "button", className: "gsxq-chip" + (c.small ? " two" : "") + (L ? " law-" + L.level : ""), "aria-pressed": c.on, disabled: !!c.why,
        title: c.why ? c.why : L ? L.t : c.sub || c.label, "data-id": c.id == null ? "none" : c.id, onClick: function () { if (!c.on) props.onPick(r, c); },
        // pointing at a button (or tabbing to it) shows what it would change in the part info panel (real_perf.js)
        onPointerEnter: function (e) { if (e.pointerType === "mouse" && typeof gsxPfChip === "function") gsxPfChip(r, c); },
        onPointerLeave: function (e) { if (e.pointerType === "mouse" && typeof gsxPfChip === "function") gsxPfChip(null); },
        onFocus: function (e) { try { if (typeof gsxPfChip === "function" && e.target.matches(":focus-visible")) gsxPfChip(r, c); } catch (x) {} },
        onBlur: function () { if (typeof gsxPfChip === "function") gsxPfChip(null, null, true); } },
        gsxH("span", { className: "gsxq-cl" }, c.label),
        c.small ? gsxH("small", { className: c.nfa ? "nfa" : "" }, c.small) : null,
        L ? gsxH("i", { className: "gsxq-flag", "aria-label": L.t }) : null);
    })),
    on && on.sub ? gsxH("p", { className: "gsxq-sub" }, on.sub) : null,
    on && law[r.key + ":" + on.id] ? gsxH("p", { className: "gsxq-law gsx-lvl-" + law[r.key + ":" + on.id].level, "data-testid": "home-lawflag" }, gsxIcon(law[r.key + ":" + on.id].level === "bad" ? "bad" : "warn", 13), law[r.key + ":" + on.id].t) : null,
    r.note ? gsxH("p", { className: "gsxq-note" }, gsxIcon("warn", 12), r.note) : null);
}

// ---------- the top bar on the home page: Build, Popular builds, Gun laws, the account menu and the full builder
function gsxHomeScroll(id) {
  try {
    var el = document.getElementById(id); if (!el) return false;
    var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" });
    return true;
  } catch (e) { return false; }
}
function GsxHomeHeader() {
  var phone = wj();
  var link = function (id, label) {
    return gsxH("li", { key: id }, gsxH("a", { href: "#" + id, className: "gsxq-nav", onClick: function (e) { if (gsxHomeScroll(id)) e.preventDefault(); } }, label));
  };
  return gsxH("header", { className: "sticky top-0 z-40 border-b border-ink-700/80 bg-ink-950" },
    gsxH(Au, { className: "flex h-16 items-center justify-between gap-3" },
      gsxH(Hs, { to: "home", "aria-label": "Home", className: "inline-flex min-h-11 shrink-0 items-center rounded" }, gsxH(Fw, null)),
      gsxH("nav", { "aria-label": "On this page", className: "hidden md:block" },
        gsxH("ul", { className: "flex items-center gap-1" }, link("build", "Build"), link("popular", "Popular builds"), link("laws", "Gun laws"))),
      gsxH("div", { className: "flex items-center gap-2" },
        gsxH($e, { asChild: true, variant: "primary", className: "h-11" },
          gsxH(Hs, { to: "configurator" },
            gsxH("span", { className: "sm:hidden" }, "Builder"), gsxH("span", { className: "hidden sm:inline" }, "Open the full builder"), gsxH(zh, { size: 16, "aria-hidden": "true" }))),
        gsxH(Sv, { compact: phone }))));
}

// ---------- the page: the builder, then the store-owner sections folded away under one heading
function GsxHomeMore() {
  return gsxH("section", { className: "gsxq-more", "aria-label": "For gun stores and brands" },
    gsxH("details", null,
      gsxH("summary", null, gsxH(Au, { className: "gsxq-more-s" }, gsxH("span", null, "For gun stores and brands"), gsxH("small", null, "How Gunsemble works inside a store's website, and how to ask for a demo"))),
      gsxH(vje, null), gsxH(gje, null), gsxH(aje, null), gsxH(lje, null), gsxH(cje, null), gsxH(oje, null)));
}
function gsxHomePage() {
  var t = Uw();
  return gsxH("div", { className: "gs-site min-h-dvh overflow-x-clip bg-ink-950 pb-20", style: t },
    gsxH(wje, null), gsxH(GsxHomeHeader, null),
    gsxH("main", null, gsxH(hje, null), gsxH(GsxHomeMore, null)),
    gsxH(xje, null));
}

// ---------- look (added to the home page's style by gsxHomeCss)
var GSX_QUICK_CSS = [
  ".gsxq-head{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,380px);gap:28px;align-items:end;padding-top:28px}",
  ".gsxq-h1{font-family:var(--font-display);font-weight:600;font-size:clamp(2rem,3.3vw,3rem);line-height:1.02;letter-spacing:-.01em;color:var(--color-fog-50)}",
  ".gsxq-h1 em{font-style:normal;color:var(--color-accent)}",
  ".gsxq-lead{margin-top:12px;max-width:44rem;font-size:16px;line-height:1.55;color:var(--color-fog-300)}",
  ".gsxq-search{min-width:0}.gsxq-search .gsxh-lbl{margin-bottom:6px}",
  ".gsxq-step{margin-top:28px;scroll-margin-top:84px}",
  ".gsxq-step-t{display:flex;align-items:center;gap:10px;margin-bottom:12px;font:600 21px/1.2 var(--font-display);color:var(--color-fog-50)}",
  ".gsxq-num{display:grid;place-items:center;flex:0 0 auto;width:30px;height:30px;border-radius:50%;background:var(--color-accent);color:#03111e;font:700 15px/1 var(--font-display)}",
  ".gsxq-groups{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr);gap:16px 18px}",
  ".gsxq-group:first-child{grid-column:1/-1}",
  ".gsxq-gl{margin-bottom:8px;font:500 11px/1.2 var(--font-mono);letter-spacing:.14em;text-transform:uppercase;color:var(--color-fog-400)}",
  ".gsxq-tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(138px,1fr));gap:8px}",
  ".gsxq-tile{display:flex;flex-direction:column;align-items:stretch;min-width:0;padding:7px 7px 10px;border:1px solid var(--color-ink-600);border-radius:10px;background:var(--color-ink-900);color:inherit;text-align:left;cursor:pointer;transition:border-color .15s,background .15s,transform .15s}",
  ".gsxq-tile:hover{border-color:var(--color-fog-500);transform:translateY(-1px)}",
  ".gsxq-tile[aria-pressed=true]{border-color:var(--color-accent);background:rgba(46,155,255,.1);box-shadow:inset 0 0 0 1px var(--color-accent)}",
  ".gsxq-img{display:block;aspect-ratio:480/218;border-radius:6px;overflow:hidden;background:#06080b}",
  ".gsxq-img img{display:block;width:100%;height:100%;object-fit:cover}",
  ".gsxq-tn{margin:8px 3px 0;font:600 14.5px/1.2 var(--font-display);color:var(--color-fog-50)}",
  ".gsxq-tp{margin:3px 3px 0;font-size:11.5px;line-height:1.3;color:var(--color-fog-400)}",
  ".gsxq-tile[aria-pressed=true] .gsxq-tp{color:var(--color-accent)}",
  ".gsxq-stage{align-items:start}",
  "@media (min-width:1024px){.gsxq-stage .gsxh-viewsec{position:sticky;top:80px}.gsxq-stage .gsxh-view{height:min(640px,calc(100dvh - 100px));min-height:440px}}",
  ".gsxq-title{font-size:25px}",
  ".gsxq-rows{margin-top:12px}",
  ".gsxq-row{display:grid;grid-template-columns:88px minmax(0,1fr);column-gap:12px;align-items:start;padding:10px 0;border-top:1px solid var(--color-ink-700)}",
  ".gsxq-row:first-child{border-top:0}",
  ".gsxq-row>*:not(.gsxq-lbl){grid-column:2}",
  ".gsxq-lbl{grid-column:1;grid-row:1/span 4;padding-top:11px;font:600 10.5px/1.25 var(--font-display);letter-spacing:.12em;text-transform:uppercase;color:var(--color-fog-400)}",
  ".gsxq-chips{display:flex;flex-wrap:wrap;gap:6px}",
  ".gsxq-chip{position:relative;display:inline-flex;flex-direction:column;align-items:flex-start;justify-content:center;min-height:38px;padding:6px 12px;border:1px solid var(--color-ink-500);border-radius:8px;background:var(--color-ink-850);color:var(--color-fog-100);font:500 13.5px/1.15 var(--font-sans);cursor:pointer;transition:border-color .15s,background .15s}",
  ".gsxq-chip:hover:not(:disabled){border-color:var(--color-fog-500)}",
  ".gsxq-chip[aria-pressed=true]{border-color:var(--color-accent);background:rgba(46,155,255,.16);color:#fff;box-shadow:inset 0 0 0 1px var(--color-accent)}",
  ".gsxq-chip:disabled{opacity:.42;cursor:not-allowed}",
  ".gsxq-chip small{margin-top:2px;font:500 10.5px/1 var(--font-mono);color:var(--color-fog-400)}",
  ".gsxq-chip small.nfa{color:var(--color-warn)}",
  ".gsxq-sub{margin-top:6px;font:500 12px/1.4 var(--font-mono);color:var(--color-fog-400)}",
  ".gsxq-note{margin-top:6px;display:flex;gap:6px;align-items:flex-start;font-size:12px;line-height:1.4;color:var(--color-warn)}",
  ".gsxq-note svg{margin-top:2px}",
  ".gsxq-zone{padding:3px 0 5px}",
  ".gsxq-zl{display:block;font-size:13px;color:var(--color-fog-300)}",
  ".gsxq-zl b{margin-left:6px;font-weight:500;color:var(--color-fog-50)}",
  ".gsxq-sw{margin-top:5px;display:flex;flex-wrap:wrap;gap:6px}",
  ".gsxq-dot{display:grid;place-items:center;width:32px;height:32px;padding:0;border:1px solid var(--color-ink-500);border-radius:50%;background:var(--color-ink-950);cursor:pointer}",
  ".gsxq-dot span{width:22px;height:22px;border-radius:50%;box-shadow:inset 0 1px 2px rgba(255,255,255,.25),inset 0 -2px 3px rgba(0,0,0,.35)}",
  ".gsxq-dot:hover{border-color:var(--color-fog-500)}",
  ".gsxq-dot[aria-pressed=true]{border-color:var(--color-accent);box-shadow:0 0 0 2px rgba(46,155,255,.4)}",
  ".gsxq-said{margin-top:10px;padding:8px 10px;border:1px solid rgba(46,155,255,.3);border-radius:8px;background:rgba(46,155,255,.08);font-size:12.5px;line-height:1.45;color:var(--color-fog-100)}",
  ".gsxq-total{margin-top:12px;padding-top:14px}",
  ".gsxq-total .gsxh-total-n{font-size:44px}",
  ".gsxq-pop{scroll-margin-top:84px}",
  ".gsxq-pcards{margin-top:14px;display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px}",
  ".gsxq-pcard{display:flex;flex-direction:column;align-items:flex-start;gap:4px;min-height:124px;padding:14px;border:1px solid var(--color-ink-600);border-radius:10px;background:var(--color-ink-900);color:inherit;text-align:left;cursor:pointer;transition:border-color .15s,transform .15s}",
  ".gsxq-pcard:hover{border-color:var(--color-fog-500);transform:translateY(-1px)}",
  ".gsxq-pcard[aria-pressed=true]{border-color:var(--color-accent);background:rgba(46,155,255,.08);box-shadow:inset 0 0 0 1px var(--color-accent)}",
  ".gsxq-pk{font:500 10.5px/1.2 var(--font-mono);letter-spacing:.12em;text-transform:uppercase;color:var(--color-accent)}",
  ".gsxq-pn{font:600 16px/1.2 var(--font-display);color:var(--color-fog-50)}",
  ".gsxq-pr{font-size:12.5px;line-height:1.4;color:var(--color-fog-400)}",
  ".gsxq-pp{margin-top:auto;padding-top:8px;display:flex;width:100%;align-items:baseline;justify-content:space-between;gap:8px;font:600 17px/1 var(--font-display);color:var(--color-fog-50)}",
  ".gsxq-pp em{font:500 12px/1 var(--font-sans);font-style:normal;color:var(--color-accent)}",
  ".gsxq-pmore{margin-top:14px;display:flex;flex-wrap:wrap;align-items:center;gap:8px;font-size:13px;color:var(--color-fog-400)}",
  ".gsxq-plink{display:inline-flex;align-items:center;gap:7px;min-height:38px;padding:0 13px;border:1px solid var(--color-ink-500);border-radius:999px;background:none;color:var(--color-fog-100);font-size:13px;cursor:pointer}",
  ".gsxq-plink:hover{border-color:var(--color-fog-500)}",
  ".gsxq-plink b{font:600 11px/1 var(--font-mono);color:var(--color-fog-400)}",
  ".gsxq-nav{display:inline-flex;align-items:center;min-height:44px;padding:0 12px;border-radius:8px;font-size:14px;color:var(--color-fog-300)}",
  ".gsxq-nav:hover{color:var(--color-fog-50);background:var(--color-ink-850)}",
  ".gsxq-more{margin-top:56px;border-top:1px solid var(--color-ink-700)}",
  ".gsxq-more summary{list-style:none;cursor:pointer}",
  ".gsxq-more summary::-webkit-details-marker{display:none}",
  ".gsxq-more-s{display:flex;flex-direction:column;gap:4px;padding-top:18px;padding-bottom:18px}",
  ".gsxq-more-s span{font:600 16px/1.2 var(--font-display);color:var(--color-fog-100)}",
  ".gsxq-more-s span::after{content:' \\25BE';color:var(--color-fog-500)}",
  ".gsxq-more details[open] .gsxq-more-s span::after{content:' \\25B4'}",
  ".gsxq-more-s small{font-size:13px;color:var(--color-fog-500)}",
  "@media (max-width:767px){.gsxq-head{grid-template-columns:minmax(0,1fr);gap:16px;padding-top:18px}.gsxq-h1{font-size:2rem}.gsxq-lead{font-size:15px}" +
    ".gsxq-step-t{font-size:19px}.gsxq-groups{grid-template-columns:minmax(0,1fr);gap:12px}.gsxq-tiles{grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}" +
    ".gsxq-tile{padding:5px 5px 8px}.gsxq-tn{font-size:13px;margin:6px 2px 0}.gsxq-tp{display:none}" +
    ".gsxq-row{grid-template-columns:minmax(0,1fr)}.gsxq-row>*:not(.gsxq-lbl){grid-column:1}.gsxq-lbl{grid-row:auto;padding-top:0;margin-bottom:7px}" +
    ".gsxq-chip{min-height:42px}.gsxq-pcards{grid-template-columns:minmax(0,1fr)}.gsxq-pcard{min-height:0}}"
].join("\n");
