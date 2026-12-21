// ---------- which furniture fits which catalogued gun (2026-12-21)
// The base app judges a stock, handguard, barrel, forend or muzzle device against the firearm's interfaces, and the
// catalogued AKs and shotguns have none on file, so every one of those parts got "Fit not verified" on every gun, and
// the home page's quick buttons offered them all: AKM stocks and hand guards on a Zastava (Yugo pattern) or on
// Arsenal's milled SAM7SF, 14x1 left-hand muzzle devices on the 24x1.5 right-hand AK-74 thread, Mossberg pump
// forends and barrels on a Benelli M4. Here a part that its maker (or the gun's maker) says does not fit gets "Does
// not fit" with the reason, and the quick buttons leave it out (gsxQuickHidden, real_home_quick.js). Anything not
// covered keeps the base app's verdict. Never judged here: the firearm's own factory parts (gsxIsFacPick, real_home.js)
// and a part copied for one firearm (p.gsxOnlyFa: it is listed only on the guns it was made for).
// Routed from gsxFitGu (real_fit.js) for the AK's stock, handguard and muzzle slots, the shotgun's barrel, stock and
// forend slots, the pistol-caliber carbine's stock, handguard, magazine and muzzle slots, and the bullpup's barrel,
// muzzle, forend, magazine, grip, charging handle and trigger slots.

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
    ptMav88: M("https://resources.mossberg.com/journal/series-overview-maverick-88", "Mossberg", "Series overview, Maverick 88: fully interchangeable with Mossberg 500 barrels (within gauge and capacity)"),
    ptRugerPc: M("https://www.ruger.com/products/pcCarbine/", "Ruger", "PC Carbine: interchangeable magazine wells for Ruger and GLOCK magazines (an SR-Series/Security-9 well installed, a GLOCK well in the box); models with a black synthetic stock, with an aluminum free-float handguard, with a chassis, or with Magpul's PC Backpacker stock; easy takedown separates the barrel/forend assembly from the action"),
    ptMpxThread: R("https://www.primaryarms.com/sig-sauer-mpx-9mm-pcc-with-timney-trigger-folding-stock-35-round-16", "Primary Arms", "SIG Sauer MPX 9mm PCC (RMPX-16B-9-35): thread pattern M13.5 x 1 LH, 3-chamber compensator, one 35-round polymer MPX magazine"),
    ptFpcAr: O("https://www.americanrifleman.org/content/the-smith-wesson-m-p-fpc-a-low-profile-pcc", "American Rifleman", "The Smith & Wesson M&P FPC, a low-profile PCC: barrel threaded 1/2x28 with a thread protector; polymer handguard with M-LOK slots at 3, 6 and 9 o'clock and a Picatinny rail on top; barrel and handguard fold to the left; the buttstock holds two spare magazines; takes M&P pistol magazines (one 17-round and two 23-round in the box); no sights supplied"),
    ptPs90: M("https://fnamerica.com/products/rifles/fn-ps90-standard", "FN America", "PS90 Standard: 5.7x28mm; hammer-forged, chrome-lined 16\" barrel with an integrated ported muzzle brake; translucent polymer magazine, 10 or 30 rounds; ambidextrous charging handles, safety and magazine release; synthetic thumbhole bullpup stock with a forward handstop"),
    ptPs90Sco: O("https://silencerco.com/blog/arsenal-blog-007-ps90/", "SilencerCo", "Arsenal Blog 007, the PS90 (2017): the flash hider is pinned and welded, so threading the barrel for a suppressor is a gunsmith's job"),
    ptSabra: R("https://www.brownells.com/gun-parts/rifle-parts/rifle-triggers-parts/tavor-super-sabra-trigger/", "Brownells", "Geissele Automatics Super Sabra 2-stage trigger pack for the IWI Tavor SAR and X95 (05-267, $360): fits the Tavor SAR and X95")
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

// ---- pistol-caliber carbines (12-21): the magazines each takes, its muzzle thread, and the parts made as part of the
// rifle (a barrel, stock or handguard made for another carbine has nothing to attach to). Only the carbines read so far.
var GSX_PARTS_PCC = {
  "ruger-pc-carbine-19102": { mag: "ruger", thread: "1/2x28", src: "ptRugerPc", own: {
    barrel: "The PC Carbine's barrel and forend come off the action as one takedown assembly made by Ruger, so a barrel made for another carbine does not fit it.",
    stock: "The PC Carbine's receiver sits in its own synthetic stock, so a stock made for another carbine has nothing to attach to. Ruger sells the PC Carbine with a chassis or with Magpul's PC Backpacker stock instead.",
    handguard: "On this model the forend is part of the synthetic stock, so a handguard made for another carbine has nothing to attach to. Ruger sells PC Carbine models with an aluminum free-float handguard instead." } },
  "sig-sauer-mpx-pcc": { mag: "mpx", thread: "m13.5x1lh", src: "ptMpxThread" },
  "smith-wesson-mp-fpc": { mag: "mp", thread: "1/2x28", src: "ptFpcAr", own: {
    barrel: "The FPC's barrel is part of the assembly that folds, so a barrel made for another carbine does not fit it.",
    stock: "The FPC's buttstock is part of the rifle (it holds two spare magazines), so a stock made for another carbine does not fit it.",
    handguard: "The FPC's polymer handguard is part of the barrel assembly that folds, so a handguard made for another carbine does not fit it." } }
};
var GSX_PARTS_PCC_MAG = { ruger: "Ruger SR-Series and Security-9 magazines, or GLOCK magazines in the GLOCK magazine well that comes with it", mpx: "SIG's own MPX magazines", mp: "M&P9 pistol magazines" };
// ---- bullpups (12-21): parts FN builds into the PS90, by slot (a string: the reason, sourced to the rifle's maker; an
// object: { text, src }). Only the bullpups read so far; Geissele's Super Sabra (made for the Tavor SAR and X95) is
// judged on every bullpup.
var GSX_PARTS_BULLPUP = {
  "fn-ps90": { src: "ptPs90", own: {
    barrel: { text: "The PS90 fires 5.7x28mm and its barrel is FN's own, with the muzzle brake pinned and welded on, so a 5.56 barrel does not fit it.", src: ["ptPs90", "ptPs90Sco"] },
    muzzle: { text: "FN's ported muzzle brake is pinned and welded to the PS90's barrel, so no other muzzle device or suppressor fits it as it ships.", src: ["ptPs90", "ptPs90Sco"] },
    magazine: "The PS90 feeds from FN's own translucent 5.7x28mm magazines, so a 5.56 magazine does not fit it.",
    forend: "The front of the PS90 is part of FN's synthetic thumbhole stock, with its forward handstop, so a forend made for another bullpup has nothing to attach to.",
    grip: "The PS90's thumbhole grip is part of FN's synthetic stock, so a grip made for another bullpup does not fit it.",
    chargingHandle: "FN builds the PS90 with a charging handle on each side, so a charging handle made for another bullpup does not fit it." } }
};
function gsxPartsIsCan(o) { return !!o && ((o.regulatory || []).indexOf("nfa.suppressor") >= 0 || /^(suppressor|can)/.test(o.p && o.p.style || "")); }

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
    if (plat !== "ak" && plat !== "shotgun" && plat !== "pcc" && plat !== "bullpup") return null;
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
    if (plat === "pcc") {
      var C = GSX_PARTS_PCC[fa.id]; if (!C) return null;
      if (slotId === "magazine" && C.mag) {
        var gl = rq.indexOf("glock.mag.9mm") >= 0;
        if (gl && C.mag === "ruger") return null; // the GLOCK magazine well comes with the rifle
        return { text: (gl ? "A GLOCK-pattern magazine. " : "A generic stick magazine. ") + "The " + gun + " takes " + GSX_PARTS_PCC_MAG[C.mag] + ".", src: [C.src] };
      }
      if (slotId === "muzzle" && C.thread === "m13.5x1lh" && rq.indexOf("thread.1/2x28") >= 0)
        return { text: gsxPartsIsCan(o) ? "Set up for 1/2x28 threads. The " + gun + "'s barrel is threaded M13.5x1 left-hand, so it needs the suppressor maker's M13.5x1 LH mount, sold separately." :
          "Threaded 1/2x28. The " + gun + "'s barrel is threaded M13.5x1 left-hand.", src: [C.src] };
      if (C.own && C.own[slotId]) return { text: C.own[slotId], src: [C.src] };
      return null;
    }
    if (plat === "bullpup") {
      if (slotId === "trigger" && /super sabra/i.test(o.name || "") && !/^iwi-tavor-x95/.test(fa.id))
        return { text: "Geissele makes the Super Sabra trigger pack for the IWI Tavor SAR and X95, so it does not fit the " + gun + ".", src: ["ptSabra"] };
      var B = GSX_PARTS_BULLPUP[fa.id], w = B && B.own ? B.own[slotId] : null; if (!w) return null;
      return typeof w === "string" ? { text: w, src: [B.src] } : { text: w.text, src: w.src };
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
  if (def.id === "ak" ? !/^(stock|handguard|muzzle)$/.test(slot.id) : def.id === "shotgun" ? !/^(barrel|stock|forend)$/.test(slot.id) :
    def.id === "pcc" ? !/^(barrel|stock|handguard|magazine|muzzle)$/.test(slot.id) :
    def.id === "bullpup" ? !/^(barrel|muzzle|forend|magazine|grip|chargingHandle|trigger)$/.test(slot.id) : true) return null;
  var no = gsxPartsNo(build, slot.id, opt, def); if (!no) return null;
  var reasons = [{ code: "gsx.fit.incompatible", text: no.text, source: no.src.length ? gsxFitSrcOf(no.src[0]) : undefined }];
  no.src.slice(1).forEach(function (k) { reasons.push({ code: "gsx.fit.src", text: GSX_FIT_SRC[k] ? GSX_FIT_SRC[k].title : "", source: gsxFitSrcOf(k) }); });
  return gsxFitV("INCOMPATIBLE", reasons);
}

try { if (typeof navigator !== "undefined" && navigator.webdriver) window.__gsxParts = { no: gsxPartsNo, ak: GSX_PARTS_AK, pcc: GSX_PARTS_PCC, bullpup: GSX_PARTS_BULLPUP, fam: gsxPartsSgFam }; } catch (e) {}
