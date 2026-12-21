// ---------- which furniture fits which catalogued gun (2026-12-21)
// The base app judges a stock, handguard, barrel, forend or muzzle device against the firearm's interfaces, and the
// catalogued AKs and shotguns have none on file, so every one of those parts got "Fit not verified" on every gun, and
// the home page's quick buttons offered them all: AKM stocks and hand guards on a Zastava (Yugo pattern) or on
// Arsenal's milled SAM7SF, 14x1 left-hand muzzle devices on the 24x1.5 right-hand AK-74 thread, Mossberg pump
// forends and barrels on a Benelli M4. Here a part that its maker (or the gun's maker) says does not fit gets "Does
// not fit" with the reason, and the quick buttons leave it out (gsxQuickHidden, real_home_quick.js). Anything not
// covered keeps the base app's verdict. Never judged here: the firearm's own factory parts (gsxIsFacPick, real_home.js)
// and a part copied for one firearm (p.gsxOnlyFa: it is listed only on the guns it was made for).
// Routed from gsxFitGu (real_fit.js) for the AK's stock, handguard and muzzle slots and the shotgun's barrel, stock and
// forend slots.

// ---- sources (read 12-21; the Zhukov-S page is a copy stored 10-20)
(function () {
  var D = "2026-12-21";
  var M = function (u, pub, t, d) { return gsxFitS(u, pub, "manufacturer", t, d || D); };
  var R = function (u, pub, t) { return gsxFitS(u, pub, "retailer", t, D); };
  var O = function (u, pub, t) { return gsxFitS(u, pub, "other", t, D); };
  Object.assign(GSX_FIT_SRC, {
    ptMgMoeStock: M("https://magpul.com/moeakstock-ak47-ak74.html", "Magpul", "MOE AK Stock, MAG616: stamped receiver AK-47/AKM/AK-74 pattern rifles with fixed stock, single tang trunnion; not compatible with Yugo pattern AKs or the Norinco Type 56S / MAK-90, nor with traditional milled-receiver rifles"),
    ptMgZhukov: M("https://magpul.com/zhukov-sfoldingstock-ak47-ak74.html", "Magpul", "Zhukov-S Stock, MAG585: most stamped receiver AK-47/AKM/AK-74 pattern rifles with fixed stock, single tang trunnion; not compatible with Yugo pattern AKs, the Type 56S / MAK-90 or traditional milled-receiver rifles", "2026-10-20"),
    ptMgMoeHg: M("https://magpul.com/moeakhandguard-ak47-ak74.html", "Magpul", "MOE AK Hand Guard, MAG619: stamped receiver AK-47/AKM/AK-74; not compatible with Yugo pattern rifles, RPK style receivers or milled receivers"),
    ptMiChart: M("https://midwestindustriesinc.com/content/FAQ/27747_Product%20Compatibility%20Charts%20-%20AK%20Combined.pdf", "Midwest Industries", "AK product compatibility chart: rifles listed in three columns, AKM style, AKM style Yugo (with the ZPAP M70) and AKS milled receivers (with the SAM7SF); the PSAK-74 is AKM style"),
    ptZpapThread: O("https://www.americanrifleman.org/articles/2020/12/10/zastava-zpap-m70-an-authentic-ak-for-the-us-market/", "American Rifleman", "Zastava ZPAP M70, an authentic AK for the US market: M14x1 left-hand muzzle threads"),
    ptPsa74Thread: R("https://palmettostatearmory.com/psak-74-classic-polymer-rifle-with-toolcraft-trunnion-bolt-and-carrier.html", "Palmetto State Armory", "PSAK-74 Classic Polymer rifle: thread pitch M24x1.5 RH, traditional AK-74 muzzle brake, polymer AKM classic buttstock and handguard"),
    ptSam7Thread: R("https://kygunco.com/product/arsenal-sam7sf-84e-7.62x39-16.33-10rd-black-steel-tb", "KYGUNCO", "Arsenal SAM7SF-84E: one-piece muzzle brake on 24x1.5 right-hand threads, right-side folding tubular stock, milled receiver"),
    ptMgMoeSg: M("https://magpul.com/moem-lokforend-mossberg590-590a1.html", "Magpul", "MOE M-LOK Forend, Mossberg 590/590A1, MAG494: fits 12 gauge Mossberg 590 and 590A1; not compatible with the 14\" 590 Shockwave, the 500, the 535, the Maverick 88 or AOW models"),
    ptMossManual: M("https://resources.mossberg.com/hubfs/manuals/12173-Owners-Manual-Pumps-English.pdf", "Mossberg", "Owner's manual, pump-action shotguns (500, 505, 510, 535, 590, 835), Barrel Assembly: \"Barrels are not interchangeable between model numbers, gauge, or capacity.\""),
    ptMav88: M("https://resources.mossberg.com/journal/series-overview-maverick-88", "Mossberg", "Series overview, Maverick 88: fully interchangeable with Mossberg 500 barrels (within gauge and capacity)")
  });
})();

// ---- AKs: receiver pattern (Midwest Industries' chart) and barrel thread, from the makers' and sellers' pages
var GSX_PARTS_AK = (function () {
  var g = {};
  ["zastava-zpap-m70", "zastava-arms-zpap-m70-zr7762qr", "zastava-arms-zpap-m70-zr7762mlb"].forEach(function (id) { g[id] = { pat: "yugo", thread: "14x1lh", tsrc: "ptZpapThread" }; });
  g["palmetto-state-armory-ak-74"] = { pat: "akm", thread: "24x1.5rh", tsrc: "ptPsa74Thread" };
  g["arsenal-sam7sf"] = { pat: "milled", thread: "24x1.5rh", tsrc: "ptSam7Thread" };
  return g;
})();
var GSX_PARTS_THREAD = { "14x1lh": "14x1 left-hand", "24x1.5rh": "M24x1.5 right-hand" };
var GSX_PARTS_THREAD_STD = { "thread.14x1lh": "14x1lh", "thread.m24x1.5": "24x1.5rh" }; // the base app's names

// ---- shotguns: the model family each catalogued shotgun belongs to, by catalog id
function gsxPartsSgFam(fa) {
  var id = fa && fa.id || "";
  if (/^(mossberg-500|mossberg-maverick-88|maverick-88)/.test(id)) return "m500";
  if (/^mossberg-590/.test(id)) return "m590";
  if (/^remington-870/.test(id)) return "r870";
  if (/^mossberg-/.test(id)) return "moss"; // 835, 930, 940, SA-20: not judged on stocks
  return "other";
}

// a loaded platform's definition (the base app's f4 throws for one not loaded yet)
function gsxPlatDef(id) { try { return typeof f4 === "function" ? f4(id) : null; } catch (e) { return null; } }
function gsxPartsReq(o) { return (o && o.requires || []).map(function (x) { return typeof x === "string" ? x : x && x.standard; }); }
function gsxPartsGunName(fa) { return fa ? fa.brand + " " + fa.model : "this firearm"; }

// Why a part does not fit the build's firearm: { text, src: [source keys] }, or null when nothing here says so. def is
// the platform the build is on (its factory picks are never judged).
function gsxPartsNo(build, slotId, o, def) {
  try {
    if (!build || !build.firearmId || !o || !slotId) return null;
    var plat = build.platform;
    if (plat !== "ak" && plat !== "shotgun") return null;
    if (o.p && o.p.gsxOnlyFa) return null; // made for the guns it lists (gsxFeatOnlyHide)
    if (!def || def.id !== plat) def = typeof gsxPlatDef === "function" ? gsxPlatDef(plat) : null;
    if (!def || typeof gsxIsFacPick !== "function" || gsxIsFacPick(def, build, slotId, o.id)) return null; // without the factory picks, nothing is judged
    var fa = typeof cr === "function" ? cr(build.firearmId) : null; if (!fa) return null;
    var rq = gsxPartsReq(o), gun = gsxPartsGunName(fa);
    if (plat === "ak") {
      var A = GSX_PARTS_AK[fa.id]; if (!A) return null;
      if ((slotId === "stock" || slotId === "handguard") && rq.indexOf("ak.akm") >= 0 && A.pat !== "akm") {
        var mk = slotId === "stock" ? "stocks" : "hand guards", msrc = slotId === "stock" ? ["ptMgMoeStock", "ptMgZhukov"] : ["ptMgMoeHg"];
        if (A.pat === "yugo") return { text: "Made for stamped AKM-pattern receivers. The " + gun + " is the Yugo pattern: Magpul lists Yugo pattern AKs as not compatible with its AK " + mk + ", and Midwest Industries' AK chart puts the ZPAP M70 with the Yugo rifles.", src: msrc.concat(["ptMiChart"]) };
        if (A.pat === "milled") return { text: "Made for stamped AKM-pattern receivers. The " + gun + "'s receiver is milled: Magpul lists milled-receiver rifles as not compatible with its AK " + mk + ", and Midwest Industries' AK chart lists the SAM7SF with the milled rifles.", src: msrc.concat(["ptMiChart"]) };
      }
      if (slotId === "muzzle" && A.thread) {
        var need = rq.filter(function (x) { return /^thread\./.test(x); }).map(function (x) { return GSX_PARTS_THREAD_STD[x] || x.replace(/^thread\./, ""); });
        if (need.length && need.indexOf(A.thread) < 0) return { text: "Threaded " + need.map(function (t) { return GSX_PARTS_THREAD[t] || t; }).join(" or ") + (need.length === 1 && need[0] === "14x1lh" ? ", the AKM's thread" : "") + ". The " + gun + "'s barrel is threaded " + GSX_PARTS_THREAD[A.thread] + ".", src: [A.tsrc] };
      }
      return null;
    }
    // shotguns
    if (slotId !== "barrel" && slotId !== "stock" && slotId !== "forend") return null;
    var fam = gsxPartsSgFam(fa), semi = fa.type === "shotgun.semi", act = o.p && o.p.action;
    if (rq.indexOf("rem870") >= 0 && fam !== "r870") return { text: "Made for the Remington 870. The " + gun + " takes parts made for it.", src: [] };
    if (rq.indexOf("moss500") < 0) return null;
    var mossFam = fam === "m500" || fam === "m590" || fam === "moss";
    if (slotId === "forend") {
      if (act === "pump" && semi) return { text: "A pump-action forend: it slides on the action bars of a Mossberg 500 or 590. The " + gun + " is a semi-automatic.", src: [] };
      if (act === "semi" && !semi) return { text: "A semi-automatic's forend. The " + gun + " is a pump action.", src: [] };
      if (act === "semi") return o.brand === "Mossberg" && fam !== "moss" ? { text: "Made for the Mossberg " + (/940/.test(o.name || "") ? "940" : "930") + ". The " + gun + " takes forends made for it.", src: [] } : null;
      if (o.id === "sg-fe-moe" && fam === "m500") return { text: "Magpul makes it for the Mossberg 590 and 590A1, and lists the 500, the 535 and the Maverick 88 as not compatible.", src: ["ptMgMoeSg"] };
      return mossFam ? null : { text: "Made for the Mossberg 500 and 590. The " + gun + " takes forends made for it.", src: [] };
    }
    if (slotId === "barrel") {
      if (fam === "m500") return null; // Mossberg: the Maverick 88 takes Mossberg 500 barrels of its gauge and capacity
      return { text: "A Mossberg 500 barrel. " + (fam === "other" || fam === "r870" ? "The " + gun + " takes barrels made for it." : "Mossberg: barrels are not interchangeable between model numbers, gauge or capacity."), src: fam === "other" || fam === "r870" ? [] : ["ptMossManual"] };
    }
    return mossFam ? null : { text: "Made for the Mossberg 500 and 590. The " + gun + " takes stocks made for it.", src: [] };
  } catch (e) { return null; }
}

// The verdict (from gsxFitGu): "Does not fit" with the reason, or null for the base app's own.
function gsxPartsGu(def, build, slot, opt) {
  if (!def || !slot || !opt || !build) return null;
  if (def.id === "ak" ? !/^(stock|handguard|muzzle)$/.test(slot.id) : def.id === "shotgun" ? !/^(barrel|stock|forend)$/.test(slot.id) : true) return null;
  var no = gsxPartsNo(build, slot.id, opt, def); if (!no) return null;
  var reasons = [{ code: "gsx.fit.incompatible", text: no.text, source: no.src.length ? gsxFitSrcOf(no.src[0]) : undefined }];
  no.src.slice(1).forEach(function (k) { reasons.push({ code: "gsx.fit.src", text: GSX_FIT_SRC[k] ? GSX_FIT_SRC[k].title : "", source: gsxFitSrcOf(k) }); });
  return gsxFitV("INCOMPATIBLE", reasons);
}

try { if (typeof navigator !== "undefined" && navigator.webdriver) window.__gsxParts = { no: gsxPartsNo, ak: GSX_PARTS_AK, fam: gsxPartsSgFam }; } catch (e) {}
