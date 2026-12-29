// ==========================================================================
// Landing page (Dominic, 2026-12-19): the app opens on five popular custom builds (a suppressed 5.56
// carbine, a 300 Blackout with an 8.5" barrel, a long-range precision rifle, the Beretta Ultima Patrol
// shotgun and a Glock 45 MOS). Each build loads in the live 3D viewer; every attachment has a card with
// what it does, a real situation where it helps, its price (maker's MSRP or a retailer's listed
// price, checked 2026-12-19) and where to buy it. Turning a part off changes the 3D model and the total.
// The firearm's own factory parts are part of its price, so the build total is firearm + what you add
// (gsxQ1Post, also used by the builder's summary and shop).
// Beretta has no "A400 Ultima Patrol": the Ultima Patrol is an A300, so that is the shotgun shown.
// Nothing here is legal advice: the legal notes cite ATF and point to the app's state-law checker.
// 2026-12-20 (Dominic): the five are the pattern for many more. Builds are browsed by firearm type, then caliber
// (GSX_FEAT_TYPES, gsxFeatList); the builds added after the first five are in real_home_builds.js.
// Every name starts gsx/GSX_/Gsx.
// ==========================================================================

var GSX_HOME_CHECKED = "2026-12-19";

// ---------- sources (title, url) for prices, factory parts and the legal notes
var GSX_HOME_SRC = {
  atfNfa: { t: "ATF: guidance on NFA transfers of short-barreled rifles, short-barreled shotguns, suppressors and certain other firearms (Oct 9, 2026)", u: "https://atf.gov/news/press-releases/atf-issues-guidance-national-firearms-act-transfers-short-barreled-rifles-short-barreled-shotguns-suppressors-and-certain-other-firearms" },
  nfaTax: { t: "Outdoor Life: Silencer Shop Foundation v. ATF ruling (Aug 2026)", u: "https://www.outdoorlife.com/guns/suppressor-deregulation-ruling.md" },
  rnrRecce: { t: "Rainier Arms: BCM RECCE-16 MCMR rifle ($1,560; factory parts listed; ships to an FFL)", u: "https://www.rainierarms.com/bcm-recce-16-mcmr-rifle/" },
  brnRecce: { t: "Brownells: BCM RECCE-16 MCMR 5.56 16\" ($1,660)", u: "https://www.brownells.com/guns/rifles/semi-auto-rifles/recce-16-mcmr-5.56/" },
  bcmRecce: { t: "BCM: RECCE-16 MCMR carbine", u: "https://shop.bravocompanymfg.com/bcm-recce-16-mcmr-carbine/" },
  kyG45: { t: "KYGUNCO: GLOCK G45 MOS 9mm, item 141511 ($620; three magazines and MOS adapter plates; ships to an FFL)", u: "https://kygunco.com/product/glock-pa455s203mos-g45-4.02-9mm-171-mos-black" },
  glkG45: { t: "GLOCK: G45 MOS", u: "https://us.glock.com/en/products/law-enforcement/pistols/g45-mos" },
  arA300: { t: "American Rifleman: New for 2023, Beretta A300 Ultima Patrol (MSRP $1,099)", u: "https://www.americanrifleman.org/content/new-for-2023-beretta-a300-ultima-patrol" },
  kyA300: { t: "KYGUNCO: Beretta A300 Ultima Patrol 12 ga, J32CG11 ($1,099)", u: "https://www.kygunco.com/product/beretta-j32cg11-a300-ultima-patrol-12ga-19-3-gray" },
  berA300: { t: "Beretta: A300 Ultima Patrol", u: "https://www.beretta.com/en-us/product/a300-ultima-patrol-FA0007" },
  rugRpr: { t: "Ruger: Ruger Precision Rifle, model 18095 (6.5 Creedmoor, 24\" barrel)", u: "https://www.ruger.com/products/precisionRifle/specSheets/18095.html" },
};

// ---------- prices the catalog had no maker price for, and featured-only parts
// kind "msrp": the maker's own listed price; "retail": a retailer's listed price. Checked 2026-12-19, or on the
// entry's own date (d) for the prices added later (real_home_builds.js).
var GSX_PRICE = {
  "mg-g33": { usd: 645, kind: "retail", pub: "Primary Arms", u: "https://www.primaryarms.com/eotech-g33-gen-iii-magnifier-w-sts-mount-black-g33-sts", t: "EOTech G33.STS magnifier with switch-to-side mount" },
  "si-mbuspro": { usd: 229.9, kind: "msrp", pub: "Magpul", u: "https://www.magpul.com/mbus-pro-sight-front.html", t: "MBUS Pro front sight $104.95 + rear sight $124.95" },
  "tr-ssae": { usd: 245, kind: "retail", pub: "Brownells", u: "https://www.brownells.com/gun-parts/rifle-parts/rifle-triggers-parts/ssa-e-super-sem-automatic-enhanced-2-stage-trigger-for-ar-15/", t: "Geissele SSA-E, MFR 05-160" },
  "fg-vert": { usd: 21, kind: "msrp", pub: "BCM", u: "https://bravocompanyusa.com/bcm-vertical-grip-mod-3-m-lok-compatible-black/", t: "BCM Vertical Grip Mod 3 (M-LOK)" },
  "af-sl-vcas": { usd: 49.95, kind: "msrp", pub: "Blue Force Gear", u: "https://www.blueforcegear.com/vickers-sling", t: "Vickers Sling (VCAS-125)" },
  "sg-sl-vickers": { usd: 49.95, kind: "msrp", pub: "Blue Force Gear", u: "https://www.blueforcegear.com/vickers-sling", t: "Vickers Sling (VCAS-125)" },
  "ba-sl-vickers": { usd: 49.95, kind: "msrp", pub: "Blue Force Gear", u: "https://www.blueforcegear.com/vickers-sling", t: "Vickers Sling (VCAS-125)" },
  "af-ch-bcm-mod4": { usd: 80, kind: "msrp", pub: "BCM", u: "https://bravocompanyusa.com/bcm-charging-handle-5-56mm-223-w-mod-4b-medium-latch", t: "BCM charging handle with Mod 4B latch (MSRP $80)" },
  "af-mz-omega-36m": { usd: 1169, kind: "msrp", pub: "SilencerCo", u: "https://silencerco.com/shop/omega-36m/", t: "SilencerCo Omega 36M" },
  "fx-mz-omega-asr": { usd: 1263, kind: "msrp", pub: "SilencerCo", u: "https://silencerco.com/shop/omega-36m/", t: "Omega 36M $1,169 + ASR flash hider $94 (SilencerCo)" },
  "fx-mz-asr-fh-30": { usd: 94, kind: "msrp", pub: "SilencerCo", u: "https://silencerco.com/shop/asr-flash-hider/", t: "SilencerCo ASR flash hider" },
  "fx-mz-rc2-warcomp": { usd: 1498, kind: "msrp", pub: "SureFire", u: "https://www.surefire.com/socom556-rc2/", t: "SOCOM556-RC2 $1,329 + WARCOMP $169 (SureFire)" },
  "op-t2@ar15": { usd: 1108, kind: "retail", pub: "KYGUNCO", u: "https://www.kygunco.com/product/aimpoint-200198-micro-t-2-ar-15-ready-2-moa-lrp-mount39mm-spacer", t: "Aimpoint Micro T-2 2 MOA, LRP mount with 39 mm spacer (200198)" },
  "op-t2": { usd: 986, kind: "retail", pub: "KYGUNCO", u: "https://www.kygunco.com/product/aimpoint-200170-micro-t-2-red-dot-reflex-sight-standard-mount", t: "Aimpoint Micro T-2 2 MOA, standard mount (200170)" },
  "fx-st-b5-bravo": { usd: 62, kind: "msrp", pub: "BCM", u: "https://bravocompanyusa.com/b5-systems-sopmod-bravo-milspec-stock-black/", t: "B5 Systems SOPMOD BRAVO mil-spec stock (MSRP $62)" },
  "ax-tr-geissele-sd3g": { usd: 250, kind: "retail", pub: "Brownells", u: "https://www.brownells.com/gun-parts/rifle-parts/rifle-triggers-parts/super-dynamic-triggers-for-ar-15/", t: "Geissele SD-3G, MFR 05-166" },
  "ch-raptor": { usd: 104.95, kind: "retail", pub: "Brownells", u: "https://www.brownells.com/gun-parts/rifle-parts/rifle-charging-handle-parts/ar-15-raptor-charging-handle-5.56", t: "Radian Raptor 5.56 ($104.95 to $139.95 by finish)" },
  "fx-bbl-faxon-300blk-8-5": { usd: 189, kind: "retail", pub: "Rainier Arms", u: "https://www.rainierarms.com/faxon-firearms-300blk-chrome-lined-4150-5r-barrel-8-5/", t: "Faxon Firearms 300BLK chrome-lined 4150 5R barrel, 8.5\"" },
  "fx-hg-mi-crm7": { usd: 157.95, kind: "retail", pub: "Primary Arms", u: "https://www.primaryarms.com/midwest-industries-7in-m-lok-combat-rail-ar-15-handguard-black", t: "Midwest Industries Combat Rail M-LOK 7\" (MI-CRM7)" },
  "bx-tbac-ultra-9": { usd: 1290, kind: "msrp", pub: "Thunder Beast Arms", u: "https://thunderbeastarms.com/products/ultra-9", t: "Thunder Beast Ultra 9 with CB mount and one brake" },
  "bx-atlas-bt46-lw17": { usd: 354.95, kind: "msrp", pub: "Accu-Shot (B&T Industries)", u: "https://accu-shot.com/?p=854", t: "Atlas BT46-LW17 PSR bipod with ADM-170-S lever" },
  "fx-rg-vortex-pmr34": { usd: 158.49, kind: "retail", pub: "B&H Photo", u: "https://www.bhphotovideo.com/c/product/999147-REG/vortex_pmr_34_126_precision_matched_rings_34mm.html", t: "Vortex Precision Matched Rings 34 mm, 1.26\" (PMR-34-126)" },
  "sg-sc-card": { usd: 15.5, kind: "retail", pub: "Atomic Defense", u: "https://www.atomicdefense.com/products/esstac-6rd-shotgun-card-12gauge", t: "Esstac 6-round 12 gauge shotgun card" },
  "px-si-trijicon-bt-supp-glock": { usd: 101.99, kind: "retail", pub: "EuroOptic", u: "https://www.eurooptic.com/trijicon-bright-tough-3-dot-blk-outline-grn-front-org-rear-night-sight-suppresso", t: "Trijicon suppressor/optic height night sights, Glock standard frames, green front and orange rear (600662; list $160)", d: "2026-12-20" },
  "pl-x300": { usd: 379, kind: "msrp", pub: "SureFire", u: "https://surefire.com/x300u-b", t: "SureFire X300U-B" },
};
// firearm prices where the catalog has no MSRP
var GSX_FA_PRICE = {
  "bcm-recce-16-mcmr": { usd: 1560, kind: "retail", pub: "Rainier Arms", u: "https://www.rainierarms.com/bcm-recce-16-mcmr-rifle/", t: "BCM RECCE-16 MCMR rifle" },
  "glock-45-mos": { usd: 620, kind: "retail", pub: "KYGUNCO", u: "https://kygunco.com/product/glock-pa455s203mos-g45-4.02-9mm-171-mos-black", t: "GLOCK G45 MOS 9mm" },
  "beretta-a300-ultima-patrol": { usd: 1099, kind: "msrp", pub: "American Rifleman (Beretta's MSRP)", u: "https://www.americanrifleman.org/content/new-for-2023-beretta-a300-ultima-patrol", t: "Beretta A300 Ultima Patrol" },
};
function gsxHomeSrcOf(r) { return r ? { publisher: r.pub, url: r.u, title: r.t, kind: r.kind === "msrp" ? "manufacturer" : "retailer", retrievedAt: r.d || GSX_HOME_CHECKED } : null; }
// A part sold as a different package on one platform has a price key "<id>@<platform>" on that platform's own copy of
// the option (the Micro T-2 on an AR comes with its tall mount: gsxFeatAugment).
// The Micro T-2 is one option object on every long gun (the AR-15, lever, carbine and bullpup even share one optic
// list), but it is sold two ways: at AR-15 height as the package with Aimpoint's LRP mount and 39 mm spacer (price key
// "op-t2@ar15"; the AR-15, and the carbine and bullpup, whose rails take the AR-15's optic notes in real_fit_lg.js),
// on a shotgun's, lever gun's or bolt rifle's rail on the standard low mount ("op-t2"). So the key follows the
// platform being priced: the def that q1 or T4 was handed while they run (a list of builds is totalled while another
// build is on screen), else the one on screen. The option objects and lists themselves are left alone.
var GSX_PLAT_PRICE_KEY = { "op-t2": { ar15: "op-t2@ar15", pcc: "op-t2@ar15", bullpup: "op-t2@ar15" } };
var gsxPricePlat = [], gsxQ1In = 0, gsxT4In = 0;
function gsxPricePlatNow() {
  if (gsxPricePlat.length) return gsxPricePlat[gsxPricePlat.length - 1];
  try { var d = ue.getState().def; return d ? d.id : null; } catch (e) { return null; }
}
function gsxPriceKeyOf(t) {
  if (!t) return "";
  if (t.p && t.p.gsxPriceKey) return t.p.gsxPriceKey;
  var m = GSX_PLAT_PRICE_KEY[t.id], k = m ? m[gsxPricePlatNow()] : null;
  return k || t.id;
}
// q1 / T4 pre-hooks: run the original inside its def's pricing context. A throw falls back to the original, which
// throws again to the caller as before.
function gsxQ1Ctx(def, build) {
  if (gsxQ1In) return null;
  gsxQ1In++; gsxPricePlat.push(def && def.id ? def.id : null);
  try { return q1(def, build); } catch (e) { return null; } finally { gsxPricePlat.pop(); gsxQ1In--; }
}
function gsxT4Ctx(def, build) {
  if (gsxT4In) return null;
  gsxT4In++; gsxPricePlat.push(def && def.id ? def.id : null);
  try { return T4(def, build); } catch (e) { return null; } finally { gsxPricePlat.pop(); gsxT4In--; }
}
function gsxHomeDa(t) {
  if (!t || !t.id) return null;
  var r = GSX_PRICE[gsxPriceKeyOf(t)] || GSX_PRICE[t.id];
  return r ? { amount: r.usd, kind: r.kind, source: gsxHomeSrcOf(r) } : null;
}
// Da hook: optic plates first (real_fit.js), then these prices, else the catalog's own. Where a page that sells the
// part is on file (real_buy.js), the price is that page's price, so a card's price and its Buy button agree.
var gsxDaRaw = 0, gsxDaBuyC = {};
function gsxPriceDa(t) {
  if (gsxDaRaw) return null;
  var a = null; try { a = gsxFitDa(t); } catch (e) {}
  a = a || gsxHomeDa(t);
  var key = t && t.id ? gsxBuyKey(t) : "";
  if (!key || !GSX_BUY[key]) return a;
  var ck = key + "|" + t.id, c = gsxDaBuyC[ck];
  if (c === undefined) {
    var cur = a;
    if (!cur) { gsxDaRaw++; try { cur = Da(t); } catch (e) { cur = null; } finally { gsxDaRaw--; } }
    c = gsxDaBuyC[ck] = gsxBuyPriced(key, cur) || null;
  }
  return c || a;
}
var gsxFaBuyC = {};
function gsxFaPrice(fa) {
  if (!fa) return null;
  var r = GSX_FA_PRICE[fa.id];
  var cur = fa.msrpUsd ? { amount: fa.msrpUsd, kind: "msrp", source: (fa.sources && fa.sources[0]) || null } : r ? { amount: r.usd, kind: r.kind, source: gsxHomeSrcOf(r) } : null;
  var c = gsxFaBuyC[fa.id];
  if (c === undefined) c = gsxFaBuyC[fa.id] = gsxBuyPriced("fa:" + fa.id, cur) || null;
  return c || cur;
}

// ---------- price labels: MSRP, retail (a retailer's listed price) or sample
function gsxKindLbl(k, long) { return k === "msrp" ? "MSRP" : k === "retail" ? (long ? "retail price" : "retail") : (long ? "sample price" : "sample"); }
function gsxKindTitle(n) {
  if (!n) return "";
  var pub = n.source && n.source.publisher ? n.source.publisher : "";
  if (n.kind === "msrp") return "Manufacturer's suggested retail price" + (pub ? ", from " + pub : "");
  if (n.kind === "retail") return "Listed price at " + (pub || "a retailer") + ", checked " + ((n.source && n.source.retrievedAt) || GSX_HOME_CHECKED) + "; prices change";
  return "Sample price for this demo, not a real quote";
}

// ---------- factory parts are part of the firearm's price
var gsxFacCache = new Map();
function gsxFacPicks(def, faId) {
  if (!def || !faId) return null;
  var k = def.id + "|" + faId, c = gsxFacCache.get(k);
  if (c && c.def === def) return c.picks;
  var picks = null;
  try { var fa = cr(faId); if (fa && fa.platform === def.id) picks = Om(def, faId).picks; } catch (e) { picks = null; }
  gsxFacCache.set(k, { def: def, picks: picks });
  return picks;
}
// an adapter plate that comes in the pistol's box or the optic's box (real_fit.js): it adds nothing to the total
function gsxBoxed(o) { return !!(o && o.p && (o.p.gsxGunBox || o.p.gsxInBox)); }
function gsxIsFacPick(def, build, slotId, optId) {
  var f = build && build.firearmId ? gsxFacPicks(def, build.firearmId) : null;
  return !!(f && optId && f[slotId] === optId);
}
// q1 hookpost: on a firearm build the total is the firearm's price plus only the parts that differ from how it ships
function gsxQ1Post(res, def, build) {
  if (!res || !def || !build || !build.firearmId) return null;
  var fa = cr(build.firearmId); if (!fa) return null;
  var fac = gsxFacPicks(def, fa.id); if (!fac) return null;
  var base = res.base && res.base.source ? res.base : gsxFaPrice(fa) || res.base; // the catalog's own MSRP comes without its source
  var parts = 0, all = !base || base.kind === "msrp" || base.kind === "retail";
  def.slots.forEach(function (sl) {
    var id = build.picks[sl.id]; if (!id || fac[sl.id] === id) return;
    var o = sl.options.find(function (x) { return x.id === id; }); if (!o) return;
    if (gsxBoxed(o)) return;
    var d = Da(o); parts += d.amount || 0;
    if (d.kind !== "msrp" && d.kind !== "retail") all = false;
  });
  return { base: base, partsTotal: parts, total: (base ? base.amount : 0) + parts, allSourced: all, gsxFac: true };
}
// T4 hookpost: mark the lines that come with the firearm; say "listed prices" when a retailer's price is in the total
function gsxT4Post(res, def, build) {
  if (!res || !res.lines) return null;
  var fac = build && build.firearmId ? gsxFacPicks(def, build.firearmId) : null, retail = !!(res.base && res.base.kind === "retail");
  res.lines.forEach(function (l) {
    l.gsxFac = !!(fac && fac[l.slot.id] === l.product.id);
    if (!l.gsxFac && Da(l.product).kind === "retail") retail = true;
  });
  if (retail && res.allSourced && res.totalLabel) res.totalLabel = res.totalLabel.replace(" at MSRP", " at listed prices");
  return res;
}
// the phone's header chip, after the total: "listed" where a retailer's listed price is in it
function gsxTotalWord(def, build) { try { return /listed prices/.test(T4(def, build).totalLabel || "") ? "listed" : "MSRP"; } catch (e) { return "MSRP"; } }
function gsxSrcNote(lines, base, fa) {
  var retail = !!(base && base.kind === "retail");
  (lines || []).forEach(function (l) { if (!l.gsxFac && Da(l.product).kind === "retail") retail = true; });
  return (retail ? "Every price is a maker's suggested price or a retailer's listed price." : "Every line is a manufacturer's suggested price.") + (fa ? " Parts the firearm ships with are included in its price." : "");
}
function gsxFacTag(stacked, className) {
  return gsxH("span", { className: (className ? className + " " : "") + "whitespace-nowrap font-display text-[11px] font-medium text-fog-400", title: "Part of the firearm as it ships, so it is in the firearm's price" }, stacked ? "Included" : "Comes with the firearm");
}
// lNe hookpost (shop dialog): parts the firearm ships with are not listed to buy, and neither are parts that come in
// another part's box (an adapter plate) or only as a set with one (a barrel sold with its compensator)
function gsxShopSplit(res, lines) {
  try {
    var st = ue.getState(), def = st.def, b = st.build;
    if (!res || !def || !b) return null;
    var fac = b.firearmId ? gsxFacPicks(def, b.firearmId) : null;
    var own = function (l) { return !!(fac && fac[l.slot.id] === l.product.id) || gsxBoxed(l.product); };
    var keep = res.toBuy.filter(function (l) { return !own(l); }), rest = res.notListed.filter(function (l) { return !own(l); });
    return keep.length === res.toBuy.length && rest.length === res.notListed.length ? null : { toBuy: keep, notListed: rest };
  } catch (e) { return null; }
}
function gsxShopWithGun(def, build) {
  try {
    if (!def || !build) return null;
    var fac = build.firearmId ? gsxFacPicks(def, build.firearmId) : null;
    var names = [], boxed = [];
    def.slots.forEach(function (sl) {
      var id = build.picks[sl.id]; if (!id) return;
      var o = sl.options.find(function (x) { return x.id === id; }); if (!o) return;
      if (fac && fac[sl.id] === id) names.push(sl.label.toLowerCase() + " (" + o.name + ")");
      else if (gsxBoxed(o)) boxed.push(o.name + " (" + (o.p.gsxBoxOf ? "sold as a set with the " + o.p.gsxBoxOf : o.p.gsxGunBox ? "in the firearm's box" : "in the optic's box") + ")");
    });
    if (!names.length && !boxed.length) return null;
    return gsxH("p", { key: "gsx-with-gun", "data-testid": "shop-with-gun", className: "mt-2 text-xs text-fog-500" },
      (names.length ? "Comes with the firearm, so not listed: " + names.join(", ") + "." : "") + (names.length && boxed.length ? " " : "") +
      (boxed.length ? "Comes with another part, so not listed: " + boxed.join(", ") + "." : ""));
  } catch (e) { return null; }
}

// ---------- featured-only parts and factory parts the catalog had wrong (added when a platform loads)
// Data for the builds added after the first five (real_home_builds.js fills these):
// GSX_FEAT_ADD[platform] = [[slot, baseId, id, patch, sameCan], ...]: a copy of a catalog part under a new id (sameCan:
//   true where the copy is the same suppressor as its base, or the id of a catalog part that is, for the suppressor
//   planner);
// GSX_FEAT_FAC[platform][firearmId] = { slot: optionId or null }: the part the firearm ships with in that slot;
// GSX_FEAT_SUM[firearmId] = the catalog summary, corrected from the maker's or a seller's page;
// GSX_FEAT_TXT[optionId] = { what, when }: a part's card text, used where a build does not write its own;
// GSX_FEAT_FIN[firearmId] = { finish zone: finish id }: the colors the firearm ships in (the base starts every rifle of
//   a platform in the platform's default colors, e.g. every AK in brown laminate).
// GSX_FEAT_ZONES[platform] = { finish zone: [finish ids] }: colors a platform's zone lacks that a featured firearm
//   ships in (the hammer-fired platform had no flat dark earth for the Beretta M9A4's slide and frame).
// GSX_FEAT_LEN[firearmId] = [inches, name]: a firearm drawn on the platform's nearest slide (the hammer-fired pistol's
//   4.4 and 5 inch slides, the 1911's four) shows its own barrel length and slide on its size button (gsxQuickModel).
// GSX_FEAT_REN[platform] = { slot: { optionId: patch } }: a catalog part's name or brand corrected where it stands for
//   every firearm's factory part (the bolt rifle's trigger was "Remington X-Mark Pro" on every maker's rifle).
var GSX_FEAT_ADD = {}, GSX_FEAT_SUM = {}, GSX_FEAT_TXT = {}, GSX_FEAT_FIN = {}, GSX_FEAT_ZONES = {}, GSX_FEAT_LEN = {}, GSX_FEAT_REN = {};
// BCM's RECCE-16 MCMR ships with BCM's Mod 0 compensator, Mod 3 grip and Gunfighter charging handle (Rainier Arms);
// the RPR has a folding, adjustable stock and a threaded heavy-contour barrel (Ruger, model 18095; real_home_builds.js
// names Ruger's own parts with gsxBuildFactory "rpr"). The A300 Ultima Patrol's factory Picatinny rail (American
// Rifleman) is in the shotgun optic fit (real_fit_sg.js).
var GSX_FEAT_FAC = {
  ar15: { "bcm-recce-16-mcmr": { muzzle: "af-mz-bcm-comp", grip: "gr-mod3", chargingHandle: "af-ch-bcm-mod4" } },
  bolt: { "ruger-precision-rifle": { stock: "ba-st-folding", barrel: "ba-bbl-he-24t" } },
};
// A part made for one firearm (p.gsxOnlyFa: its id, or a list of ids) is listed only there, and a part sold only as a
// set with another (p.gsxWith: [slot, id], such as a compensator's own barrel) only while that one is on (gsxFitHide,
// real_fit.js).
function gsxFeatOnlyHide(build, opt) {
  var p = opt && opt.p; if (!p) return false;
  var only = p.gsxOnlyFa, w = p.gsxWith;
  if (only && (!build || (Array.isArray(only) ? only.indexOf(build.firearmId) < 0 : build.firearmId !== only))) return true;
  return !!(w && (!build || !build.picks || build.picks[w[0]] !== w[1]));
}
// Nor, when it carries its maker's name, is it another firearm's factory part: the base app's gsxFactoryCandidate
// (hooks.py) swaps a stand-in for a part of the firearm's own brand, and without this every Ruger bolt rifle would
// take the Ruger American's trigger, every Springfield 1911 the Prodigy's polymer grip module, every S&W revolver the
// 686's grip. The plain "Factory" stand-ins (a 30-round magazine, a bolt carrier group) stay open to all, as before.
function gsxFacOnlyOther(fa, o) {
  var only = o && o.p && o.p.gsxOnlyFa; if (!only || !fa) return false;
  if (o.brand === "Factory" || o.brand === "Mil-spec" || o.brand === "Gunsemble") return false;
  return Array.isArray(only) ? only.indexOf(fa.id) < 0 : only !== fa.id;
}
// how a featured firearm ships, where a build's data says so (it wins over the optic-fit tables' factory parts)
function gsxFeatFac(def, faId) { var P = def && GSX_FEAT_FAC[def.id]; return (P && faId && P[faId]) || null; }
// Sets: GSX_FEAT_SETS["muzzle:<compensator id>"] = [{ slot, id, only, name }]: the part (a barrel) that is sold only
// as a set with that one, the firearms the set is made for, and the short name the rules use for the first part
// (p.gsxSetName on the copy). Filled by gsxFeatAugment from each copy's p.gsxWith.
var GSX_FEAT_SETS = {};
function gsxFeatSetOf(build, slot, opt) {
  var L = opt && build ? GSX_FEAT_SETS[slot + ":" + opt.id] : null; if (!L) return null;
  for (var i = 0; i < L.length; i++) {
    var o = L[i].only;
    if (!o || (Array.isArray(o) ? o.indexOf(build.firearmId) >= 0 : o === build.firearmId)) return L[i];
  }
  return null;
}
// pistol fit rules (hooks.py): the set's muzzle device needs no threaded barrel where its own barrel fits the slide...
function gsxFeatSetFits(build, slot, opt, ko) {
  try {
    var set = gsxFeatSetOf(build, slot, opt); if (!set) return false;
    var o = ko({ picks: (function () { var q = {}; q[set.slot] = set.id; return q; })() }, set.slot), sl = ko(build, "slide");
    return !!o && (set.slot !== "barrel" || !sl || hf(o) === hf(sl));
  } catch (e) { return false; }
}
// ...and while it is on, the other parts for its partner's slot do not fit
function gsxFeatSetBlock(build, slot, opt) {
  try {
    if (!build || !build.picks || !opt) return null;
    for (var s in build.picks) {
      var id = build.picks[s]; if (!id || s === slot) continue;
      var set = gsxFeatSetOf(build, s, { id: id });
      if (set && set.slot === slot && set.id !== opt.id) return "The " + set.name + " on this build fits only the " + slot + " it is sold with";
    }
  } catch (e) {}
  return null;
}
// The landing page puts a part and its companion on one after the other (GsxHome's toggle); until both are on, the
// pair is left alone.
var gsxFeatPairing = 0;
// Pistol reconcile (gsxFitReconcile, real_fit.js): a muzzle device sold only as a set with its own barrel brings that
// barrel (or leaves, where the barrel does not fit the slide), and the barrel leaves the build when the device does.
// It gives way to the pistol's factory barrel, or to a threaded factory barrel while another muzzle device is on.
function gsxFeatUnpair(res, ko) {
  try {
    var b = res && res.build; if (gsxFeatPairing || !b || !b.picks || !res.changes) return;
    var bar = b.picks.barrel ? ko(b, "barrel") : null;
    var mz = b.picks.muzzle ? ko(b, "muzzle") : null, set = mz ? gsxFeatSetOf(b, "muzzle", mz) : null;
    if (set && set.slot === "barrel" && !(bar && bar.id === set.id)) {
      var sb = ko({ picks: { barrel: set.id } }, "barrel"), sl = ko(b, "slide");
      if (sb && (!sl || hf(sb) === hf(sl))) {
        b.picks.barrel = sb.id;
        res.changes.push((bar ? bar.name + " swapped for the " + sb.name : sb.name + " fitted") + ": the " + set.name + " is sold only as a set with it.");
      } else {
        b.picks.muzzle = null;
        res.changes.push(mz.name + " removed: it fits only the barrel it is sold with, and this slide does not take that barrel.");
      }
      return;
    }
    var w = bar && bar.p && bar.p.gsxWith;
    if (!w || b.picks[w[0]] === w[1]) return;
    var fa = b.firearmId ? cr(b.firearmId) : null, fid = fa && fa.loadout && fa.loadout.barrel;
    var back = !b.picks.muzzle && fid && fid !== bar.id ? ko({ picks: { barrel: fid } }, "barrel") : null;
    if (!back) back = eke(hf(ko(b, "slide") || bar), !!b.picks.muzzle);
    if (!back || back.id === bar.id) return;
    b.picks.barrel = back.id;
    res.changes.push(bar.name + " swapped for the " + back.name + ": it is sold only as a set with its " + (bar.p.gsxBoxOf || "companion part") + ".");
  } catch (e) {}
}
function gsxFeatAugment(def) {
  try {
    if (!def || def.__gsxFeat) return;
    def.__gsxFeat = true;
    // The fit rules and the 3D assemblers look a picked part up in their platform's option index (slot id -> option
    // id -> option), not in def.slots, so each copy also goes into every index that holds its base part: Maps on the
    // long-gun platforms, plain objects on the four handgun platforms.
    var indexes = typeof gsxOpticIndexes === "function" ? gsxOpticIndexes() : [];
    var plain = [typeof Fx !== "undefined" ? Fx : null, typeof EV !== "undefined" ? EV : null, typeof aie !== "undefined" ? aie : null, typeof ooe !== "undefined" ? ooe : null];
    var add = function (slotId, baseId, id, patch) {
      var s = def.slots.find(function (x) { return x.id === slotId; });
      if (!s || s.options.some(function (o) { return o.id === id; })) return;
      var b = s.options.find(function (o) { return o.id === baseId; }); if (!b) return;
      var o = Object.assign({}, b, patch, { id: id, p: Object.assign({}, b.p || {}, patch.p || {}) });
      s.options.push(o);
      indexes.forEach(function (M) {
        try { var ix = M.get(slotId); if (ix && ix.get(baseId) === b) ix.set(id, o); } catch (e) {}
      });
      plain.forEach(function (M) {
        try { if (M && M[slotId] && M[slotId][baseId] === b) M[slotId][id] = o; } catch (e) {}
      });
      var w = o.p.gsxWith; // sold only as a set with another part (GSX_FEAT_SETS)
      if (w) (GSX_FEAT_SETS[w[0] + ":" + w[1]] = GSX_FEAT_SETS[w[0] + ":" + w[1]] || []).push({ slot: slotId, id: id, only: o.p.gsxOnlyFa || null, name: o.p.gsxSetName || "part" });
    };
    if (def.id === "ar15") {
      add("muzzle", "mz-can", "fx-mz-rc2-warcomp", { name: "SOCOM556-RC2 suppressor on a WARCOMP mount", price: 1498,
        blurb: "SureFire's duty 5.56 suppressor locked onto a WARCOMP flash hider, its fast-attach mount (both included)." });
      add("muzzle", "mz-prong", "fx-mz-asr-fh-30", { brand: "SilencerCo", name: "ASR flash hider, .30 caliber 5/8x24", price: 94,
        blurb: "Three-prong flash hider that doubles as the mount for SilencerCo's ASR suppressors." });
      add("muzzle", "af-mz-omega-36m", "fx-mz-omega-asr", { name: "Omega 36M on an ASR flash hider (.30 cal, 5/8x24)", price: 1263,
        blurb: "SilencerCo's multi-caliber suppressor on its ASR quick mount, with the ASR flash hider it locks onto." });
      add("barrel", "ax-bbl-faxon-300blk-7-5-gunner", "fx-bbl-faxon-300blk-8-5", { name: "Faxon 8.5\" .300 BLK barrel, chrome-lined, pistol gas", price: 189,
        blurb: "Short .300 Blackout barrel, 1:8 twist, 5/8x24 muzzle thread; sold by Rainier Arms.", p: { len: 8.5, lengthIn: 8.5 } });
      add("handguard", "hg-mlok-9", "fx-hg-mi-crm7", { name: "Combat Rail M-LOK 7\"", price: 157.95,
        specs: [["Length", "7\""], ["Mounting", "M-LOK"], ["Weight", "6.8 oz installed"]], blurb: "Short free-float rail for 7 to 8.5 inch barrels.", p: { len: 7 } });
      add("stock", "st-sopmod", "fx-st-b5-bravo", { name: "SOPMOD BRAVO stock, mil-spec", price: 62,
        blurb: "Lighter, slimmer SOPMOD: the same wide cheek weld and QD sling socket, without the storage tubes." });
      // the suppressor planner (owner2_data.js): the copies are the same cans and the same ASR flash hider
      try {
        if (typeof GSX_CANS !== "undefined") [["mz-can", "fx-mz-rc2-warcomp"], ["af-mz-omega-36m", "fx-mz-omega-asr"]].forEach(function (x) {
          var c = GSX_CANS.find(function (k) { return k.ids.indexOf(x[0]) >= 0; });
          if (c && c.ids.indexOf(x[1]) < 0) c.ids.push(x[1]);
        });
        if (typeof GSX_CAN_QD !== "undefined" && GSX_CAN_QD.ASR && GSX_CAN_QD.ASR.ids.indexOf("fx-mz-asr-fh-30") < 0) GSX_CAN_QD.ASR.ids.push("fx-mz-asr-fh-30");
      } catch (e) {}
    }
    if (def.id === "bolt")
      add("rings", "ba-rg-auto", "fx-rg-vortex-pmr34", { brand: "Vortex", name: "Precision Matched Rings, 34 mm, 1.26\" high", price: 158.49,
        blurb: "Matched pair of 34 mm rings, tall enough for a 56 mm objective." });
    var R = GSX_FEAT_REN[def.id]; // in place, so every index holding the part sees it
    if (R) Object.keys(R).forEach(function (slotId) {
      var s = def.slots.find(function (x) { return x.id === slotId; }); if (!s) return;
      Object.keys(R[slotId]).forEach(function (id) { var o = s.options.find(function (x) { return x.id === id; }); if (o) Object.assign(o, R[slotId][id]); });
    });
    var Z = GSX_FEAT_ZONES[def.id];
    if (Z) (def.finishZones || []).forEach(function (z) { (Z[z.id] || []).forEach(function (f) { if (z.options.indexOf(f) < 0) z.options.push(f); }); });
    (GSX_FEAT_ADD[def.id] || []).forEach(function (a) {
      add(a[0], a[1], a[2], a[3] || {});
      if (a[4] && typeof GSX_CANS !== "undefined") try {
        // the suppressor planner's record: the can's own (an object, from its maker's page), its base's, or the named part's
        if (typeof a[4] === "object") {
          if (!GSX_CANS.some(function (k) { return k.ids.indexOf(a[2]) >= 0; })) GSX_CANS.push(Object.assign({}, a[4], { ids: [a[2]] }));
        } else {
          var like = a[4] === true ? a[1] : a[4];
          var c = GSX_CANS.find(function (k) { return k.ids.indexOf(like) >= 0; });
          if (c && c.ids.indexOf(a[2]) < 0) c.ids.push(a[2]);
        }
      } catch (e) {}
    });
    gsxFeatLoadouts(def);
  } catch (e) { gsxRErr("gsxFeatAugment", e); }
}
// factory parts and summaries, from the makers' and sellers' pages (GSX_FEAT_FAC, GSX_FEAT_SUM)
function gsxFeatLoadouts(def) {
  var P = GSX_FEAT_FAC[def.id];
  if (!P) return;
  Object.keys(P).forEach(function (id) {
    try {
      var fa = cr(id); if (!fa || fa.__gsxFeatLo) return;
      fa.loadout = Object.assign({}, fa.loadout || {}, P[id]); fa.__gsxFeatLo = 1;
      if (GSX_FEAT_SUM[id]) fa.summary = GSX_FEAT_SUM[id];
      if (GSX_FEAT_FIN[id]) fa.finishes = Object.assign({}, fa.finishes || {}, GSX_FEAT_FIN[id]);
    } catch (e) {}
  });
  gsxFacCache.clear();
}

// ---------- the featured builds (the first five; the rest are pushed by real_home_builds.js)
// Each build: id, type (GSX_FEAT_TYPES), cal (GSX_FEAT_CALS), tab (short name), role (one line), plat, fa (catalog
// firearm, or null for a parts build with gunName and baseName), title, gun, blurb, gunWhat, gunWhen, gunBox, gunLinks.
// Each part: slot, id, what (what it does), when (a real situation where it helps), core (the build needs it, so no switch),
// off (what the slot takes when the part is switched off; default: the firearm's factory part, else the platform's
// default for a required slot, else nothing), tie (switches with the part in that slot, e.g. rings with the scope),
// links ([label, url]; the price's own page is added first). Facts from the makers' and sellers' pages in GSX_PRICE,
// GSX_FA_PRICE and GSX_HOME_SRC (checked 2026-12-19).
var GSX_FEAT = [
  { id: "556", type: "ar", tab: "BCM RECCE-16", role: "Do-everything carbine", cal: "5.56", plat: "ar15", fa: "bcm-recce-16-mcmr",
    title: "BCM RECCE-16, fully kitted", gun: "BCM RECCE-16 MCMR · 5.56 NATO · 16\" barrel",
    blurb: "A do-everything carbine: holographic sight with a flip-to-side magnifier, a SureFire suppressor, a 1,500-lumen light and steel backup sights.",
    gunWhat: "Bravo Company's 16-inch 5.56 carbine with a 15-inch free-float MCMR rail, BCM's Mod 0 compensator, Mod 3 grip and Gunfighter charging handle.",
    gunWhen: "One rifle for a carbine class, a 3-gun match, coyotes on a farm or defending your home.",
    gunBox: ["BCM MCMR-15 M-LOK rail, Mod 0 compensator, Gunfighter charging handle, Mod 3 grip, BCM stock and PNT trigger", "rnrRecce"],
    gunLinks: [["Rainier Arms", "rnrRecce"], ["Brownells", "brnRecce", "$1,660"], ["BCM", "bcmRecce"]],
    parts: [
      { slot: "optic", id: "op-exps3", what: "Holographic sight: a 68 MOA ring around a 1 MOA dot, used with both eyes open. It keeps working through a scratched or partly blocked window.",
        when: "A carbine class or 3-gun stage with targets from 5 to 100 yards: drop the ring on the close ones fast, use the dot for the far ones." },
      { slot: "magnifier", id: "mg-g33", tie: "optic", what: "3x magnifier behind the holographic sight. It flips to the side when you want 1x again.",
        when: "Checking a steel plate at 200 yards for your hit, or making sure of a coyote at the edge of a field before you shoot." },
      { slot: "muzzle", id: "fx-mz-rc2-warcomp", off: "ax-mz-surefire-warcomp-556", what: "SureFire's duty suppressor, locked onto a WARCOMP flash hider so it comes off in seconds. It cuts blast and flash; it does not make a rifle silent.",
        when: "A rifle fired indoors can damage your hearing for good. If you ever have to defend your home, a suppressor takes the worst of that blast and flash away.",
        links: [["SureFire WARCOMP", "https://www.surefire.com/warcomp-flash-hider/"]] },
      { slot: "light", id: "fx-li-m640df", what: "1,500-lumen weapon light on the rail, switched by the support hand without letting go of the rifle.",
        when: "A noise in the house at 2 a.m.: you have to see and identify who or what it is before anything else." },
      { slot: "sights", id: "si-mbuspro", what: "All-steel front and rear sights that fold flat under the optic and flip up when you need them.",
        when: "The optic's battery dies on the second day of a hunt or a training class: flip the backup sights up and keep going." },
      { slot: "trigger", id: "tr-ssae", what: "Two-stage trigger: a light take-up, then a clean break, about 3.5 lb in all.",
        when: "A small target far away, such as a prairie dog or a 300-yard steel plate: a clean break keeps you from pulling the shot." },
      { slot: "foregrip", id: "fg-vert", what: "Short vertical grip, used mostly as an index point so the support hand lands in the same place every time.",
        when: "Swinging between targets at a match, or bracing the rifle against a barricade or a door frame." },
      { slot: "sling", id: "af-sl-vcas", what: "Two-point sling with a pull tab that tightens or loosens it in one motion.",
        when: "Carrying the rifle all day at a class or on a hunt, or letting it hang while you use both hands to open a gate or climb a stand." },
    ] },
  { id: "300", type: "ar", tab: "300 Blackout 8.5\"", role: "Short and suppressed", cal: ".300 BLK", plat: "ar15", fa: null, clear: ["sights"],
    gunName: "AR-15 · .300 Blackout", baseName: "AR-15 receiver set, bolt carrier and small parts",
    title: "Suppressed 300 Blackout", gun: "AR-15 build · .300 AAC Blackout · 8.5\" Faxon barrel",
    blurb: ".300 Blackout was made to run quietly from a short barrel. This one pairs an 8.5-inch Faxon barrel with a SilencerCo Omega, an Aimpoint Micro T-2 and a 7-inch rail.",
    gunWhat: "Built on an AR-15: the receiver set, bolt carrier group and magazine are the same as on a 5.56 rifle. Only the barrel changes the caliber.",
    gunWhen: "A short, quiet rifle for hunting hogs, for a truck or a blind, or for home defense, where a 16-inch barrel catches on door frames.",
    parts: [
      { slot: "barrel", id: "fx-bbl-faxon-300blk-8-5", core: true, what: "8.5-inch .300 Blackout barrel: chrome-lined, 1:8 twist, pistol-length gas, threaded 5/8x24 for the suppressor mount.",
        when: ".300 Blackout keeps most of its power from a short barrel, so the rifle stays handy in a truck, a hunting blind or a hallway." },
      { slot: "handguard", id: "fx-hg-mi-crm7", core: true, what: "Midwest Industries 7-inch free-float M-LOK rail, short enough that the muzzle and the suppressor mount stay clear.",
        when: "Room for the light and a hand stop on a short gun, and nothing touching the barrel to shift your zero." },
      { slot: "muzzle", id: "fx-mz-omega-asr", off: "fx-mz-asr-fh-30", what: "SilencerCo Omega 36M on its ASR mount. With subsonic .300 Blackout ammunition there is no supersonic crack, so the rifle is far quieter.",
        when: "Hunting hogs at night on a farm where suppressors are legal: less noise for the neighbors and the livestock, and less flash in your eyes.",
        links: [["SilencerCo ASR flash hider", "https://silencerco.com/shop/asr-flash-hider/"]] },
      { slot: "optic", id: "op-t2", what: "Aimpoint Micro T-2: a 2 MOA red dot that runs for about five years left switched on.",
        when: "Grab the rifle in the dark and the dot is already on: no button to find, no warm-up.",
        links: [["Aimpoint", "https://aimpoint.com/products/red-dot-sights/micro-t-2-2-moa-red-dot-reflex-sight"]] },
      { slot: "light", id: "fx-li-m640df", what: "1,500-lumen weapon light on the rail, switched by the support hand.",
        when: "Seeing what is moving at the edge of a field at night where hunting with a light is legal, or who is in a dark room at home." },
      { slot: "stock", id: "fx-st-b5-bravo", what: "B5 Systems SOPMOD BRAVO: a wide, comfortable cheek weld and a QD sling socket, lighter than the version with storage tubes.",
        when: "A short rifle is shot with the stock pulled in close; a solid cheek weld keeps your eye behind the dot shot after shot." },
      { slot: "grip", id: "ax-gr-magpul-moe-k2-plus", what: "Magpul MOE-K2+: a steeper grip angle with soft rubber on the sides.",
        when: "With the stock collapsed and your elbows tucked, a more upright grip keeps your wrist straight." },
      { slot: "trigger", id: "ax-tr-geissele-sd3g", what: "Geissele Super Dynamic 3-Gun: a light single-stage trigger with a short, positive reset and a flat bow.",
        when: "Fast, accurate follow-up shots on a 3-gun stage, where every split second counts." },
      { slot: "chargingHandle", id: "ch-raptor", what: "Radian Raptor: ambidextrous charging handle with large latches on both sides.",
        when: "Clearing a malfunction with either hand, with gloves on, or with a low optic in the way." },
      { slot: "foregrip", id: "fg-stop", what: "Magpul M-LOK hand stop: a low ridge that keeps the support hand from sliding forward.",
        when: "On a short barrel the muzzle is close to your hand: the stop keeps your fingers behind it and your grip the same every time." },
      { slot: "sling", id: "af-sl-ms1-padded", what: "Magpul MS1 Padded: a two-point sling with a wide shoulder pad that adjusts quickly.",
        when: "Carrying the rifle across a ranch for hours, or keeping it slung while you climb into a stand." },
    ] },
  { id: "prs", type: "sniper", tab: "Ruger Precision Rifle", role: "Long-range match rifle", cal: "6.5 CM", plat: "bolt", fa: "ruger-precision-rifle",
    title: "Ruger Precision Rifle, match-ready", gun: "Ruger Precision Rifle · 6.5 Creedmoor · 24\" threaded barrel",
    blurb: "A bolt-action rifle for long-range steel: a Vortex Razor 6-36x scope, a Thunder Beast suppressor and an Atlas bipod.",
    gunWhat: "Ruger's chassis rifle in 6.5 Creedmoor, a cartridge that drifts little in the wind: a heavy-contour 24-inch barrel threaded 5/8-24 with Ruger's muzzle brake, a Marksman Adjustable trigger (2.25 to 5 lb), a 15-inch M-LOK handguard and a folding stock that adjusts for length of pull and comb height. It weighs 12.5 pounds bare.",
    gunWhen: "Steel targets at 1,000 yards, a precision rifle match, or a long-range hunt.",
    gunBox: ["Two 10-round Magpul PMAG magazines, Ruger's muzzle brake on the barrel and a 20 MOA Picatinny rail, already fitted", "rugRpr"],
    gunLinks: [["Primary Arms", "paRpr", "$1,649.99"], ["Ruger", "rugRpr"]],
    parts: [
      { slot: "optic", id: "ba-op-razor56", what: "Vortex Razor HD Gen III 6-36x56, first focal plane: the reticle's holdover marks stay correct at every zoom.",
        when: "A precision rifle match with steel from 300 to 1,000 yards: dial or hold for each distance and watch your hits." },
      { slot: "rings", id: "fx-rg-vortex-pmr34", tie: "optic", what: "Vortex Precision Matched Rings, 34 mm and 1.26 inches high, so the 56 mm objective clears the barrel.",
        when: "Keeping a big scope locked in place through recoil and a bumpy drive to the range, so the zero holds." },
      { slot: "muzzle", id: "bx-tbac-ultra-9", what: "Thunder Beast Ultra 9: a long precision-rifle suppressor that cuts blast and some recoil.",
        when: "Shooting prone: less blast kicks up less dust, and the rifle moves less, so you can watch your own bullet hit through the scope." },
      { slot: "bipod", id: "bx-atlas-bt46-lw17", what: "Atlas BT46 PSR bipod on a quick-detach lever; each leg folds and adjusts on its own, and the head pans and tilts.",
        when: "Prone on uneven ground at a match or on a hunt: set each leg so the rifle sits level and steady." },
      { slot: "sling", id: "ba-sl-vickers", what: "Two-point sling that cinches tight or loosens with one pull of its tab.",
        when: "Walking a mile out to a hunting spot, or carrying the rifle between stages with both hands free." },
    ] },
  { id: "a300", type: "shotgun", tab: "Beretta A300 Ultima Patrol", role: "Home-defense semi-auto", cal: "12 GA", plat: "shotgun", fa: "beretta-a300-ultima-patrol",
    title: "Beretta A300 Ultima Patrol", gun: "Beretta A300 Ultima Patrol · 12 gauge · 19.1\" barrel · 7+1",
    blurb: "Beretta's gas-operated 12 gauge set up for the home: a red dot on the factory rail, a weapon light, six spare shells on the receiver and a sling.",
    gunWhat: "A semi-automatic 12 gauge with a 19.1-inch barrel, 7+1 shells, a Picatinny rail on the receiver, M-LOK slots in the forend and enlarged controls and loading port.",
    gunWhen: "Home defense, where a shotgun's short range is a plus, or a slug-only deer season.",
    gunBox: ["A Picatinny rail with wing-protected, adjustable sights; M-LOK slots and three QD sling points on the forend; a 13-inch length of pull", "arA300"],
    gunLinks: [["KYGUNCO", "kyA300"], ["Beretta", "berA300"]],
    parts: [
      { slot: "optic", id: "op-t2", what: "Aimpoint Micro T-2 on the receiver rail: faster than the bead, and it shows where a slug will hit.",
        when: "Deer season where only slugs are allowed: zero the dot at 50 yards and aim the shotgun like a rifle.",
        links: [["Aimpoint", "https://aimpoint.com/products/red-dot-sights/micro-t-2-2-moa-red-dot-reflex-sight"]] },
      { slot: "light", id: "fx-li-m640df", what: "1,500-lumen weapon light on the forend, switched without letting go of the gun.",
        when: "A noise in the house at night: you have to identify who or what it is before anything else." },
      { slot: "shellCarrier", id: "sg-sc-card", what: "Esstac card: six spare shells on a hook-and-loop card on the side of the receiver.",
        when: "The tube holds seven; the card keeps six more on the gun, or a slug ready to load for a longer shot." },
      { slot: "sling", id: "sg-sl-vickers", what: "Two-point sling that cinches tight or loosens with one pull of its tab.",
        when: "Keeping the shotgun on you while you open doors, carry other gear or climb into a blind." },
    ] },
  { id: "g45", type: "handgun", tab: "GLOCK 45 MOS", role: "Duty setup with a red dot", cal: "9MM", plat: "pistol", fa: "glock-45-mos",
    title: "GLOCK G45 MOS, duty setup", gun: "GLOCK G45 MOS · 9mm · 4.02\" barrel · 17+1",
    blurb: "GLOCK's compact slide on a full-size frame, with a Trijicon RMR, night sights tall enough to see through the dot, and a SureFire X300 light.",
    gunWhat: "GLOCK's crossover: a compact slide on a full-size frame, 17 rounds of 9mm, and a slide cut for an optic (MOS). The seller lists three magazines and the MOS adapter plates in the box.",
    gunWhen: "A full-size grip that is easy to shoot well, for the home, the range or duty use.",
    gunBox: ["Three 17-round magazines and GLOCK's MOS adapter plates", "kyG45"],
    gunLinks: [["KYGUNCO", "kyG45"], ["GLOCK", "glkG45"]],
    parts: [
      { slot: "optic", id: "po-rmr", what: "Trijicon RMR Type 2 red dot on the slide. GLOCK's MOS adapter plate for it comes in the pistol's box.",
        when: "You keep your eyes on the target instead of the front sight: easier for eyes that struggle with irons, and faster at a match." },
      { slot: "sights", id: "px-si-trijicon-bt-supp-glock", what: "Trijicon Bright & Tough night sights, tall enough to show through the dot's window. The tritium glows without a battery.",
        when: "Rain or mud on the window, or a dead battery: you still have sights, and they glow at night." },
      { slot: "light", id: "pl-x300", what: "SureFire X300U-B: 1,000 lumens on the frame rail.",
        when: "A dark parking lot or a power cut at home: see and identify before anything else. It needs a holster made for a pistol with a light." },
    ] },
];
// ---------- browsing: firearm type first, then caliber (Dominic, 2026-12-20). A type with no builds is not shown.
var GSX_FEAT_TYPES = [["ar", "AR rifles", "AR rifle"], ["handgun", "Handguns", "Handgun"], ["sniper", "Sniper rifles", "Sniper rifle"], ["shotgun", "Shotguns", "Shotgun"],
  ["ou", "Over/unders", "Over/under"], ["ak", "AK rifles", "AK rifle"], ["pcc", "Pistol-caliber carbines", "Pistol-caliber carbine"], ["bullpup", "Bullpups", "Bullpup"], ["lever", "Lever-actions", "Lever-action"], ["rimfire", "Rimfire", "Rimfire"],
  ["classic", "Classic semi-autos", "Classic semi-auto"]];
// a build's cal is the short code (also the watermark behind the total); this is the name on the caliber chips
var GSX_FEAT_CALS = { "5.56": "5.56 NATO", ".300 BLK": ".300 Blackout", ".308": ".308 Winchester", "6.5 CM": "6.5 Creedmoor", "12 GA": "12 gauge", "9MM": "9mm", ".45": ".45 ACP",
  "10MM": "10mm Auto", ".357": ".357 Magnum", "7.62x39": "7.62x39mm", ".22 LR": ".22 LR" };
function gsxFeatCal(c) { return GSX_FEAT_CALS[c] || c; }
function gsxNo(n) { return (n < 10 ? "0" : "") + n; }
// builds in browsing order: by type (GSX_FEAT_TYPES), then by caliber in the order each first appears, numbered 1..n
var gsxFeatListC = null;
function gsxFeatList() {
  if (gsxFeatListC && gsxFeatListC.n === GSX_FEAT.length) return gsxFeatListC;
  var all = [], types = [], by = {}, ids = {};
  GSX_FEAT_TYPES.forEach(function (t) {
    var mine = GSX_FEAT.filter(function (f) { return f.type === t[0]; });
    if (!mine.length) return;
    var cals = [], list = [];
    mine.forEach(function (f) { if (cals.indexOf(f.cal) < 0) cals.push(f.cal); });
    cals.forEach(function (c) { mine.forEach(function (f) { if (f.cal === c) list.push(f); }); });
    var T = { id: t[0], label: t[1], one: t[2], list: list,
      cals: cals.map(function (c) { return { cal: c, label: gsxFeatCal(c), n: list.filter(function (f) { return f.cal === c; }).length }; }) };
    types.push(T); by[t[0]] = T;
    list.forEach(function (f) { all.push(f); });
  });
  all.forEach(function (f, i) { f.n = i + 1; ids[f.id] = f; });
  return (gsxFeatListC = { n: GSX_FEAT.length, all: all, types: types, by: by, ids: ids });
}
// also: [[slot, id], ...] are picks that go on and off with a part and have no card of their own (a compensator's
// own barrel, say)
function gsxFeatCode(f) {
  var a = [f.plat];
  if (f.fa) a.push("fa=" + f.fa);
  (f.clear || []).forEach(function (s) { a.push(s + "=-"); });
  f.parts.forEach(function (p) { (p.also || []).forEach(function (x) { a.push(x[0] + "=" + x[1]); }); });
  f.parts.forEach(function (p) { a.push(p.slot + "=" + p.id); });
  return a.join(";");
}
function gsxFeatIsCan(def, id) { var o = gsxFeatOpt(def, "muzzle", id); return !!(o && (o.regulatory || []).indexOf("nfa.suppressor") >= 0); }
// when the prices were read: one day, or the first and last day
function gsxHomeWhen() {
  var lo = GSX_HOME_CHECKED, hi = GSX_HOME_CHECKED;
  [GSX_PRICE, GSX_FA_PRICE].forEach(function (M) { Object.keys(M).forEach(function (k) { var d = M[k].d; if (d) { if (d < lo) lo = d; if (d > hi) hi = d; } }); });
  if (GSX_BUY_DAY > hi) hi = GSX_BUY_DAY; // the pages behind the Buy buttons (real_buy.js)
  var D = function (x) { return new Date(x + "T12:00:00Z"); }, fmt = function (x, o) { return D(x).toLocaleDateString("en-US", o); };
  if (lo === hi) return fmt(lo, { month: "short", day: "numeric", year: "numeric" });
  if (lo.slice(0, 7) === hi.slice(0, 7)) return fmt(lo, { month: "short", day: "numeric" }) + " to " + D(hi).getUTCDate() + ", " + hi.slice(0, 4);
  return fmt(lo, { month: "short", day: "numeric", year: "numeric" }) + " to " + fmt(hi, { month: "short", day: "numeric", year: "numeric" });
}
function gsxFeatMatch(f, def, build) { return !!(f && def && build && def.id === f.plat && (build.firearmId || null) === (f.fa || null)); }
function gsxFeatOpt(def, slotId, id) {
  var s = def && def.slots.find(function (x) { return x.id === slotId; });
  return s && id ? s.options.find(function (o) { return o.id === id; }) || null : null;
}
function gsxFeatOff(f, p, def) {
  if (p.off !== undefined) return p.off;
  var s = def.slots.find(function (x) { return x.id === p.slot; });
  var fac = f.fa ? gsxFacPicks(def, f.fa) : null;
  if (fac && fac[p.slot] != null) return fac[p.slot];
  if (s && !s.optional) return s.defaultId;
  return null;
}
function gsxMoney(n, cents) {
  if (n == null || !isFinite(n)) return "—";
  var c = cents === undefined ? Math.round(n * 100) % 100 !== 0 : cents;
  return "$" + (c ? n.toFixed(2) : String(Math.round(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}
// the links a card falls back to where no page that sells the part is on file (real_buy.js): the price's own page
// first, then the part's other links (makers and licensed sellers)
function gsxFeatLinks(o, extra) {
  var out = [], seen = {}, add = function (label, url, note) { if (!url || seen[url]) return; seen[url] = 1; out.push({ label: label, url: url, note: note || "" }); };
  var d = o ? Da(o) : null;
  if (d && d.source && d.source.url) add(d.source.publisher || o.brand, d.source.url, d.kind === "sample" ? "" : gsxMoney(d.amount));
  (extra || []).forEach(function (l) { var s = GSX_HOME_SRC[l[1]]; add(l[0], s ? s.u : l[1]); });
  return out;
}
// legal tags a part carries in the catalog, in plain words
var GSX_FEAT_RULE = {
  "nfa.suppressor": "Suppressor: a federal NFA item, banned in some states",
  "nfa.short-barrel": "With a stock, a barrel under 16\" makes a short-barreled rifle (NFA)",
  "magazine.over-10": "Holds more than 10 rounds: limited in some states",
  "stock.folding-or-telescoping": "Folding stock: restricted in a few states",
};

// ---------- the landing screen
// While it is on screen, the builds it opens are not saved as the user's own build (avt hook). When it closes, the
// configurator gets this build if the user asked for it (Open in 3D, Shop), opened another gun from here (search,
// chat), or had no build of their own yet; otherwise their own last build is still the one saved.
var gsxHomeHold = false;
// The home page spins the model (spin: true in the viewer's store). A refit after a build change used the angle the
// spin had reached, so a long rifle fitted end-on overflowed the view once it turned side-on. While spinning, the
// camera distance is the largest the model needs at any of 12 angles around it. st: the distance the base fit found;
// P: the parts' boxes; O: the target; F, B: the polar and azimuth angles; Ne, Te: half-width and half-height slopes.
function gsxSpinFit(st, P, O, F, B, Ne, Te) {
  try {
    if (!ue.getState().spin || !P || !P.length) return st;
    var V = new pt.Vector3(), W = new pt.Vector3(), J = new pt.Vector3(), g = new pt.Vector3();
    for (var k = 1; k < 12; k++) {
      var b = B + k * Math.PI / 6;
      V.set(Math.sin(F) * Math.sin(b), Math.cos(F), Math.sin(F) * Math.cos(b));
      W.set(Math.cos(b), 0, -Math.sin(b));
      J.crossVectors(V, W);
      for (var i = 0; i < P.length; i++) {
        var h = P[i];
        for (var a = 0; a < 8; a++) {
          g.set(a & 1 ? h.max.x : h.min.x, a & 2 ? h.max.y : h.min.y, a & 4 ? h.max.z : h.min.z).sub(O);
          var Y = g.dot(V);
          st = Math.max(st, Y + Math.abs(g.dot(W)) / Ne, Y + Math.abs(g.dot(J)) / Te);
        }
      }
    }
  } catch (e) {}
  return st;
}
function gsxAvtHold() { return gsxHomeHold ? true : null; }
// The account page's "Open in 3D" (owner2_hooks.py) keeps the saved build it opens as the one the configurator's
// start-up puts back. On the landing page, where the builds only looked at are not kept (gsxAvtHold), that write
// still goes through, and the landing page then leaves it alone as it closes (gsxHomeOpened).
var gsxHomeOpened = null;
function gsxAvtOpen(code) {
  gsxHomeOpened = code || null;
  var was = gsxHomeHold; gsxHomeHold = false;
  try { avt(code); } finally { gsxHomeHold = was; }
}
function gsxUseCount(v) {
  var R = gsxR(), _s = R.useState(v), shown = _s[0], set = _s[1], last = R.useRef(v);
  R.useEffect(function () {
    var from = last.current, to = v; last.current = v;
    var still = typeof window === "undefined" || !window.requestAnimationFrame || (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    if (from === to || from == null || to == null || still) { set(to); return; }
    var t0 = 0, raf = 0;
    var step = function (t) { if (!t0) t0 = t; var k = Math.min(1, (t - t0) / 520), e = 1 - Math.pow(1 - k, 3); set(from + (to - from) * e); if (k < 1) raf = window.requestAnimationFrame(step); };
    raf = window.requestAnimationFrame(step);
    return function () { window.cancelAnimationFrame(raf); };
  }, [v]);
  return shown;
}
function gsxExtIcon() {
  return gsxH("svg", { width: 11, height: 11, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.4, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true" },
    gsxH("path", { d: "M7 17L17 7M9 7h8v8" }));
}
var GSX_FEAT_GROUPS = [
  ["gun", "Firearm", "#8a97a8"], ["optics", "Optics and sights", "#2e9bff"], ["muzzle", "Suppressor", "#8b7dff"],
  ["light", "Light", "#f2c46d"], ["other", "Other add-ons", "#3ddc97"],
];
function gsxFeatSplit(f, T) {
  var G = { gun: 0, optics: 0, muzzle: 0, light: 0, other: 0 }, core = {}, mine = {};
  f.parts.forEach(function (p) { mine[p.slot] = 1; if (p.core) core[p.slot] = 1; });
  if (!T) return G;
  G.gun += T.base ? T.base.amount || 0 : 0;
  T.lines.forEach(function (l) {
    if (l.gsxFac || gsxBoxed(l.product)) return;
    var a = Da(l.product).amount || 0, s = l.slot.id;
    if (!f.fa && (!mine[s] || core[s])) { G.gun += a; return; }
    G[/^(optic|magnifier|sights|rings|opticPlate|opticMount|scopeBase)$/.test(s) ? "optics" : s === "muzzle" ? "muzzle" : /^(light|laser)$/.test(s) ? "light" : "other"] += a;
  });
  return G;
}
function gsxFeatNote(T) {
  if (!T) return "";
  var sample = T.lines.filter(function (l) { return !l.gsxFac && !gsxBoxed(l.product) && Da(l.product).kind === "sample"; }).length + (T.base && T.base.kind === "sample" ? 1 : 0);
  var when = gsxHomeWhen();
  return (sample ? "Makers' suggested prices and retailers' listed prices, checked " + when + ", plus " + sample + (sample === 1 ? " sample price" : " sample prices") + " where no seller lists one."
    : "Makers' suggested prices and retailers' listed prices, checked " + when + ".") + " Parts the firearm ships with are in its price. Sellers change prices often.";
}

// a state-law flag on a card (gsxPartFlags): red when banned, amber when restricted or to check
function gsxLawChip(F, on) {
  if (!F) return null;
  return gsxH("span", { key: "law", className: "gsxh-chip law-" + F.level, "data-testid": "home-lawflag", "data-level": F.level }, gsxIcon(F.level === "bad" ? "bad" : "warn", 12), (on ? "" : "If added: ") + F.t);
}
// a part's maker and name, the maker left out where the name already starts with it ("Thunder Beast Arms Ultra 9
// suppressor (Gen2)", not "Thunder Beast Arms Thunder Beast Arms ..."), and where it is "Factory" unless keepFactory
function gsxFeatPartName(o, keepFactory) {
  if (!o) return "";
  var b = o.brand && (keepFactory || o.brand !== "Factory") ? String(o.brand) : "";
  return (b && String(o.name || "").toLowerCase().indexOf(b.toLowerCase()) !== 0 ? b + " " : "") + (o.name || "");
}
function GsxFeatCard(props) {
  var R = gsxR(), p = props.p, o = props.o, on = props.on, txt = GSX_FEAT_TXT[p.id] || {};
  var d = o ? Da(o) : null, links = gsxFeatLinks(o, p.links || txt.links);
  var rules = ((o && o.regulatory) || []).map(function (r) { return GSX_FEAT_RULE[r]; }).filter(function (r, i, a) { return r && a.indexOf(r) === i; });
  var nm = o ? gsxFeatPartName(o, true) : p.id, can = !!(o && (o.regulatory || []).indexOf("nfa.suppressor") >= 0);
  return gsxH("article", { className: "gsxh-card" + (on ? "" : " off"), style: { "--d": props.i * 40 + "ms" }, "data-testid": "home-part", "data-part": p.id, "data-on": on ? "true" : "false" },
    gsxH("div", { className: "gsxh-ch" },
      gsxH("div", { style: { minWidth: 0 } },
        gsxH("p", { className: "gsxh-slot" }, props.slotLabel),
        gsxH("h3", { className: "gsxh-name" }, o ? gsxH(R.Fragment, null, gsxH("span", { className: "gsxh-brand" }, o.brand, " "), o.name) : p.id)),
      p.core ? gsxH("span", { className: "gsxh-core", title: "This build needs this part, so it has no switch" }, "Core part")
        : gsxH("button", { type: "button", role: "switch", "aria-checked": on, "aria-label": nm + (on ? " is on the build" : " is off the build"), className: "gsxh-sw", onClick: function () { props.onToggle(p, !on); } })),
    d ? gsxH("p", { className: "gsxh-price" }, gsxH("b", null, gsxMoney(d.amount)), gsxH("span", { className: "gsxh-kind " + d.kind, title: gsxKindTitle(d) }, gsxKindLbl(d.kind)),
      d.source && d.source.publisher ? gsxH("span", null, (d.kind === "msrp" ? "from " : "at ") + d.source.publisher) : null) : null,
    gsxH("div", null, gsxH("p", { className: "gsxh-lbl" }, "What it does"), gsxH("p", { className: "gsxh-txt" }, p.what || txt.what)),
    gsxH("div", { className: "gsxh-when" }, gsxH("p", { className: "gsxh-lbl" }, "When it helps"), gsxH("p", { className: "gsxh-txt" }, p.when || txt.when)),
    rules.length || can || props.flag ? gsxH("div", { className: "gsxh-chips" }, gsxLawChip(props.flag, on), rules.map(function (r) { return gsxH("span", { key: r, className: "gsxh-chip" }, gsxIcon("warn", 12), r); }),
      can ? gsxH("span", { className: "gsxh-chip info" }, gsxIcon("maker", 12), "Ships to a licensed dealer (FFL) near you, not to your door") : null) : null,
    gsxBuyBlock(o ? gsxBuyKey(o) : p.id, links));
}

function GsxFeatGun(props) {
  var R = gsxR(), f = props.f, def = props.def, build = props.build, T = props.T;
  var fa = f.fa ? cr(f.fa) : null, mine = {};
  f.parts.forEach(function (p) { mine[p.slot] = !p.core; });
  var amount = 0, sample = false, names = [];
  if (fa) {
    var b = T && T.base; amount = b ? b.amount : 0; sample = !b || b.kind === "sample";
  } else {
    amount = T && T.base ? T.base.amount : 0; sample = !T || !T.base || T.base.kind === "sample";
    names.push(def.base.label);
    def.slots.forEach(function (sl) {
      var id = build.picks[sl.id]; if (!id || mine[sl.id]) return;
      var o = gsxFeatOpt(def, sl.id, id); if (!o) return;
      var d = Da(o); amount += d.amount || 0; if (d.kind === "sample") sample = true;
      names.push(gsxFeatPartName(o));
    });
  }
  var price = fa ? T && T.base : null, links = [];
  var seen = {}, add = function (label, url, note) { if (url && !seen[url]) { seen[url] = 1; links.push({ label: label, url: url, note: note }); } };
  if (price && price.source && price.source.url) add(price.source.publisher, price.source.url, gsxMoney(price.amount));
  (f.gunLinks || []).forEach(function (l) { var s = GSX_HOME_SRC[l[1]]; if (s) add(l[0], s.u, l[2] || ""); });
  return gsxH("article", { className: "gsxh-card gun", "data-testid": "home-gun" },
    gsxH("div", { className: "gsxh-ch" },
      gsxH("div", { style: { minWidth: 0 } },
        gsxH("p", { className: "gsxh-slot" }, fa ? "The firearm" : "The base firearm"),
        gsxH("h3", { className: "gsxh-name" }, fa ? gsxH(R.Fragment, null, gsxH("span", { className: "gsxh-brand" }, fa.brand, " "), fa.model) : f.baseName || def.base.label))),
    gsxH("p", { className: "gsxh-price" }, gsxH("b", null, gsxMoney(amount)),
      price ? gsxH("span", { className: "gsxh-kind " + price.kind, title: gsxKindTitle(price) }, gsxKindLbl(price.kind)) : gsxH("span", { className: "gsxh-kind " + (sample ? "sample" : "msrp") }, sample ? "sample" : "MSRP"),
      price && price.source && price.source.publisher ? gsxH("span", null, (price.kind === "msrp" ? "from " : "at ") + price.source.publisher) : !fa ? gsxH("span", null, "typical prices; no single seller lists this set") : null),
    gsxH("div", null, gsxH("p", { className: "gsxh-lbl" }, "What it is"), gsxH("p", { className: "gsxh-txt" }, f.gunWhat)),
    gsxH("div", { className: "gsxh-when" }, gsxH("p", { className: "gsxh-lbl" }, "When it fits"), gsxH("p", { className: "gsxh-txt" }, f.gunWhen)),
    fa && f.gunBox ? gsxH("div", null, gsxH("p", { className: "gsxh-lbl" }, "Comes with"), gsxH("p", { className: "gsxh-txt" }, f.gunBox[0] + ". These are in its price."), gsxHomeSrc([].concat(f.gunBox[1])))
      : names.length ? gsxH("div", null, gsxH("p", { className: "gsxh-lbl" }, "Includes"), gsxH("p", { className: "gsxh-txt" }, names.join(" · "))) : null,
    gsxH("div", { className: "gsxh-chips" }, gsxLawChip(props.flag, true), (f.gunRules || []).map(function (r) { return gsxH("span", { key: r, className: "gsxh-chip" }, gsxIcon("warn", 12), r); }),
      gsxH("span", { className: "gsxh-chip info" }, gsxIcon("maker", 12),
      fa ? "Ships to a licensed dealer (FFL) near you, not to your door" : f.ffl || "The lower receiver is the firearm: it ships to a licensed dealer (FFL)")),
    gsxBuyBlock(fa ? "fa:" + fa.id : "", links));
}

function gsxHomeSrc(keys) {
  return gsxH("p", { className: "gsxh-src" }, "Source: ", keys.map(function (k, i) {
    var s = GSX_HOME_SRC[k]; return s ? gsxH(gsxR().Fragment, { key: k }, i ? " · " : "", gsxH("a", { href: s.u, target: "_blank", rel: "noopener noreferrer" }, s.t)) : null;
  }));
}
function GsxFeatLegal() {
  gsxStyle();
  var pt = function (icon, t, d, src) { return gsxH("div", { className: "gsxh-pt" }, gsxH("span", { className: "gsxh-pt-i" }, gsxIcon(icon, 15)), gsxH("div", null, gsxH("h4", null, t), gsxH("p", null, d), src ? gsxHomeSrc(src) : null)); };
  return gsxH("section", { className: "gsxh-legal one", "aria-labelledby": "gsxh-legal-h", "data-testid": "home-legal" },
    gsxH("div", { className: "gsxh-lbox" },
      gsxH("p", { className: "gsxh-kick" }, "Buying it legally"),
      gsxH("h2", { id: "gsxh-legal-h", className: "gsxh-sec-t", style: { marginTop: "8px" } }, "How these builds are bought and owned"),
      gsxH("div", { className: "gsxh-pts" },
        pt("maker", "Every firearm goes through a licensed dealer", "Sellers ship a firearm (a suppressor counts as one), or the lower receiver of a rifle you build, only to a federally licensed dealer (FFL) near you. You fill out ATF Form 4473 there, and the dealer runs a background check (NICS, or your state's own system) before you take it home.", ["atfNfa"]),
        pt("warn", "Suppressors and short barrels are NFA items", "Federal law treats suppressors, and rifles with a barrel under 16 inches, as NFA items. The federal tax on them has been $0 since January 1, 2026. On October 9, 2026 ATF said it will not enforce the NFA's approval, registration and tax-stamp rules for them; dealers still run Form 4473 and the background check, and taking a short-barreled rifle to another state still needs ATF approval on Form 20.", ["atfNfa", "nfaTax"]),
        pt("ban", "Your state's law still applies", "Suppressors are banned in some states, and some states limit short-barreled rifles, magazines over 10 rounds, certain rifle features or rapid-fire triggers. Choose your state under Gun laws near you: the parts on your build that are banned or restricted there get a red or amber flag."),
        pt("sale", "Attachments ship to your door", "Optics, lights, sights, slings and other parts that are not firearms come straight from the makers and retailers linked on each part. Nothing is sold in Gunsemble; each link opens the seller's own site.")),
      gsxH("p", { className: "gsxh-note" }, "This is a guide, not legal advice. Laws change and courts block and reinstate them often; the dealer who transfers the firearm makes the final call.")));
}

// The first time the landing shows in a session, the build starts broken down and puts itself together once the
// intro has finished (unless the visitor prefers reduced motion or moves the slider first).
var GSX_HOME_ASM = "gunsemble:home-assembled";
function gsxHomeAsmWanted() {
  try {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
    if (window.sessionStorage.getItem(GSX_HOME_ASM) === "1") return false;
    window.sessionStorage.setItem(GSX_HOME_ASM, "1");
    return true;
  } catch (e) { return false; }
}
function gsxHomeAsmPlay() {
  var go = function () {
    setTimeout(function () { if (gsxHomeHold && ue.getState().explode > 0.98 && !ue.getState().gsxPlay) gsxPlayExplode(ue); }, 650);
  };
  try { (typeof ZHe === "function" ? ZHe() : Promise.resolve()).then(go, go); } catch (e) { go(); }
}
// the base app's play button (gsxPlayButton) is written for the JSX runtime; this hands it createElement
var gsxHomeJsx = { jsx: function (t, p) { var q = {}, k; for (k in p) if (k !== "children") q[k] = p[k]; return gsxH(t, q, p.children); } };
// Where the visitor was in this session: the key on screen ("f:<build id>" for a popular build, "p:<platform>" for
// their own build of a type) and, per key, the build as they left it
var GSX_HOME_KEY = "gunsemble:home-key", GSX_HOME_CODES = "gunsemble:home-codes";
function gsxHomeGet(k) { try { return window.sessionStorage.getItem(k); } catch (e) { return null; } }
function gsxHomePut(k, v) { try { if (v == null) window.sessionStorage.removeItem(k); else window.sessionStorage.setItem(k, v); } catch (e) {} }
function gsxHomeCodes() { try { return JSON.parse(gsxHomeGet(GSX_HOME_CODES) || "{}") || {}; } catch (e) { return {}; } }
function gsxHomeStart(L) {
  var k = gsxHomeGet(GSX_HOME_KEY);
  if (k && /^f:/.test(k) && L.ids[k.slice(2)]) return k;
  if (k && /^p:/.test(k) && GSX_QUICK[k.slice(2)]) return k;
  return "f:" + L.all[0].id; // first visit: the 5.56 rifle, kitted out (Dominic, 2026-12-19)
}

// Step 1: a picture tile for each firearm type, in three groups
function GsxTypeTiles(props) {
  var pop = {};
  gsxFeatList().all.forEach(function (x) { pop[x.plat] = (pop[x.plat] || 0) + 1; });
  return gsxH("div", { className: "gsxq-groups" }, GSX_HOME_GROUPS.map(function (g) {
    return gsxH("div", { key: g[0], className: "gsxq-group", role: "group", "aria-label": g[1] },
      gsxH("p", { className: "gsxq-gl" }, g[1]),
      gsxH("div", { className: "gsxq-tiles" }, GSX_HOME_TYPES.filter(function (t) { return t[1] === g[0]; }).map(function (t) {
        var on = t[0] === props.plat;
        return gsxH("button", { key: t[0], type: "button", className: "gsxq-tile", "aria-pressed": on, "data-type": t[0], title: t[3], onClick: function () { props.onPick(t[0]); } },
          gsxH("span", { className: "gsxq-img" }, gsxH("img", { src: "thumbs/" + t[0] + ".jpg", alt: "", loading: "lazy", decoding: "async", width: 240, height: 109 })),
          gsxH("span", { className: "gsxq-tn" }, t[2]),
          pop[t[0]] ? gsxH("span", { className: "gsxq-tp" }, pop[t[0]] + (pop[t[0]] > 1 ? " popular builds" : " popular build")) : null);
      })));
  }));
}

// Popular builds of the type on screen, and the types that have others
function GsxPopular(props) {
  var L = props.L, mine = L.all.filter(function (x) { return x.plat === props.plat; }), totals = props.totals;
  var others = {};
  L.all.forEach(function (x) { if (x.plat !== props.plat) others[x.plat] = (others[x.plat] || 0) + 1; });
  var T = gsxHomeType(props.plat);
  return gsxH("section", { id: "popular", className: "gsxh-sec gsxq-pop", "aria-labelledby": "gsxq-pop-h", "data-testid": "home-popular" },
    gsxH("div", { className: "gsxh-sec-h" }, gsxH("div", null,
      gsxH("h2", { id: "gsxq-pop-h", className: "gsxh-sec-t" }, mine.length ? "Popular " + T.name + " builds" : "Popular builds"),
      gsxH("p", { className: "gsxh-sec-s" }, mine.length ? "Fully kitted builds to start from. Pick one and it loads above, with what every part does and where to buy it." : "No popular " + T.name + " builds yet. These types have some:"))),
    mine.length ? gsxH("div", { className: "gsxq-pcards" }, mine.map(function (x) {
      var on = x.id === props.active, q = totals[x.id];
      return gsxH("button", { key: x.id, type: "button", className: "gsxq-pcard", "aria-pressed": on, "data-build": x.id, onClick: function () { props.onPick(x.id); } },
        gsxH("span", { className: "gsxq-pk" }, gsxFeatCal(x.cal)),
        gsxH("span", { className: "gsxq-pn" }, x.tab),
        gsxH("span", { className: "gsxq-pr" }, x.role),
        gsxH("span", { className: "gsxq-pp" }, q ? gsxMoney(q.total, false) : "…", gsxH("em", null, on ? "On screen" : "View build")));
    })) : null,
    Object.keys(others).length ? gsxH("div", { className: "gsxq-pmore" }, gsxH("span", null, mine.length ? "More popular builds:" : ""),
      GSX_HOME_TYPES.filter(function (t) { return others[t[0]]; }).map(function (t) {
        return gsxH("button", { key: t[0], type: "button", className: "gsxq-plink", onClick: function () { props.onType(t[0], true); } }, t[2], gsxH("b", null, others[t[0]]));
      })) : null);
}

function GsxHome() {
  var R = gsxR(), phone = wj(), nav = Nl(), L = gsxFeatList();
  var _k = R.useState(function () { return gsxHomeStart(L); }), key = _k[0], setKey = _k[1];
  var _l = R.useState(null), loaded = _l[0], setLoaded = _l[1];
  var _t = R.useState({}), totals = _t[0], setTotals = _t[1];
  var _m = R.useState(false), mounted = _m[0], setMounted = _m[1];
  var _b = R.useState(false), busy = _b[0], setBusy = _b[1];
  var _n = R.useState(""), note = _n[0], setNote = _n[1];
  var _d = R.useState(function () { return !!gsxHomeCodes()[gsxHomeStart(L)]; }), dirty = _d[0], setDirty = _d[1];
  var keep = R.useRef(false), touched = R.useRef(false), mine = R.useRef(null), hadOwn = R.useRef(true), viewRef = R.useRef(null), stageRef = R.useRef(null);
  var seq = R.useRef(0), chain = R.useRef(Promise.resolve());
  var visible = iIt(viewRef);
  var def = ue(function (s) { return s.def; }), build = ue(function (s) { return s.build; }), assembly = ue(function (s) { return s.assembly; });
  var status = ue(function (s) { return s.status; }), explode = ue(function (s) { return s.explode; }), playing = ue(function (s) { return !!s.gsxPlay; });
  var f = /^f:/.test(key) ? L.ids[key.slice(2)] || null : null, plat = f ? f.plat : key.slice(2), TYP = gsxHomeType(plat);
  // the store holds this key's build once its own open() has finished (two builds can share a platform and a firearm)
  var match = loaded === key && !!def && !!build && (f ? gsxFeatMatch(f, def, build) : def.id === plat);
  var asm = R.useRef(null);
  R.useLayoutEffect(function () {
    if (asm.current !== null || !mounted || !match || status !== "ready") return;
    asm.current = gsxHomeAsmWanted();
    if (asm.current) { ue.getState().setExplode(1); gsxHomeAsmPlay(); }
  }, [mounted, match, status]);
  // builds open one after another, and only the last one asked for is loaded
  var open = function (k, code) {
    var my = ++seq.current;
    setBusy(true);
    var run = function () {
      if (my !== seq.current) return null;
      var st = ue.getState(), x = /^f:/.test(k) ? L.ids[k.slice(2)] : null;
      var p = code ? st.openCode(code) : x ? st.openCode(gsxFeatCode(x)) : st.openPlatform(k.slice(2));
      return Promise.resolve(p).then(function () {
        if (my !== seq.current) return;
        mine.current = ue.getState().code(); setLoaded(k); setBusy(false);
      });
    };
    return (chain.current = chain.current.then(run).then(null, function () { if (my === seq.current) setBusy(false); }));
  };
  // the visitor's build for the key on screen is kept for this session (a popular build only once it was changed)
  var keepCode = function () {
    var st = ue.getState(); if (loaded !== key || !st.def || !st.build) return;
    if (f ? !gsxFeatMatch(f, st.def, st.build) : st.def.id !== plat) return;
    var C = gsxHomeCodes(), c = st.code();
    if (dirty && c) C[key] = c; else delete C[key];
    gsxHomePut(GSX_HOME_CODES, JSON.stringify(C));
  };
  R.useEffect(function () {
    setMounted(true);
    gsxHomeHold = true;
    gsxHomeOpened = null;
    try { hadOwn.current = !!window.localStorage.getItem(dDe()); } catch (e) { hadOwn.current = true; }
    var ins = tr.insets; tr.setInsets({ top: 0, right: 0, bottom: 0, left: 0 });
    ue.setState({ spin: true, markers: false, labels: false });
    try { gsxGlbCredHost = viewRef.current; gsxGlbCredits(); } catch (e) {}
    var alive = true, plats = {};
    open(key, gsxHomeCodes()[key]);
    // every popular build's total, one platform at a time
    L.all.forEach(function (x) { (plats[x.plat] = plats[x.plat] || []).push(x); });
    Object.keys(plats).forEach(function (pl) {
      hw(pl).then(function (d) {
        if (!alive) return;
        var add = {};
        plats[pl].forEach(function (x) { try { var b = X1(gsxFeatCode(x), d); if (b) add[x.id] = q1(d, b); } catch (e) {} });
        setTotals(function (o) { return Object.assign({}, o, add); });
      }, function () {});
    });
    return function () {
      alive = false; gsxHomeHold = false; seq.current++;
      try { gsxStopExplode(ue); } catch (e) {}
      try { gsxGlbCredHost = null; gsxGlbCredits(); } catch (e) {}
      tr.setInsets(ins); ue.setState({ spin: false, markers: true, explode: 0 });
      if (gsxHomeOpened) gsxHomeOpened = null; // a saved build opened from the account page: it is already kept
      // the configurator gets this build when the visitor asked for it, did something here, or had no build yet;
      // otherwise their own last build is still the one it opens
      else try { var code = ue.getState().code(); if (code && (keep.current || touched.current || code !== mine.current || !hadOwn.current)) avt(code); } catch (e) {}
    };
  }, []);
  R.useEffect(function () { if (match) keepCode(); }, [build]);
  var T = R.useMemo(function () { try { return match ? T4(def, build) : null; } catch (e) { gsxRErr("GsxHome.T4", e); return null; } }, [match, def, build]);
  var rows = R.useMemo(function () { try { return match ? gsxQuickModel(def, build) : []; } catch (e) { gsxRErr("GsxHome.quick", e); return []; } }, [match, def, build]);
  var lawState = gsxStore()(function (s) { return s.lawState; });
  var law = R.useMemo(function () { try { return match && lawState && typeof gsxQuickLaw === "function" ? gsxQuickLaw(lawState, def, build, rows) : {}; } catch (e) { gsxRErr("GsxHome.law", e); return {}; } }, [match, def, build, rows, lawState]);
  var flags = R.useMemo(function () { try { return match && lawState && f && typeof gsxPartFlags === "function" ? gsxPartFlags(lawState, def, build, f) : {}; } catch (e) { gsxRErr("GsxHome.flags", e); return {}; } }, [match, def, build, lawState, f]);
  var total = T ? T.total : f && totals[f.id] ? totals[f.id].total : null;
  var shown = gsxUseCount(total);
  var G = f ? gsxFeatSplit(f, T) : null;
  var scrollStage = function () {
    try {
      var el = stageRef.current; if (!el) return;
      var r = el.getBoundingClientRect(), still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (r.top < 70 || r.top > window.innerHeight * 0.45) el.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" });
    } catch (e) {}
  };
  var go = function (k, scroll) {
    if (k === key) { if (scroll) scrollStage(); return; }
    keepCode();
    var st = ue.getState();
    if (st.gsxPlay) { gsxStopExplode(ue); st.setExplode(0); }
    touched.current = true;
    var code = gsxHomeCodes()[k];
    setKey(k); gsxHomePut(GSX_HOME_KEY, k); setNote(""); setDirty(!!code);
    open(k, code);
    if (scroll) scrollStage();
  };
  var pickType = function (t, scroll) { go("p:" + t, scroll !== false); };
  var pickFeat = function (id) { go("f:" + id, true); };
  var quick = function (row, chip) {
    var st = ue.getState(); if (!match || !st.def || !st.build) return;
    var said = "", before = st.build;
    try { said = gsxQuickApply(st.def, st.build, row, chip); } catch (e) { gsxRErr("GsxHome.apply", e); }
    // the part info panel under the model shows what the press changed (real_perf.js)
    try { if (typeof gsxPfDid === "function") gsxPfDid(st.def, before, ue.getState().build, row, chip, said); } catch (e) {}
    setNote(said || ""); setDirty(true);
    touched.current = true; mine.current = ue.getState().code();
  };
  var finish = function (zone, id) { var st = ue.getState(); if (!match) return; st.setFinish(zone, id); setDirty(true); touched.current = true; mine.current = ue.getState().code(); };
  var toggle = function (p, on) {
    var st = ue.getState(), d = st.def; if (!f || !d || loaded !== key || !gsxFeatMatch(f, d, st.build)) return;
    var set = function (q, v) {
      st.setPick(q.slot, v ? q.id : gsxFeatOff(f, q, d));
      (q.also || []).forEach(function (a) { st.setPick(a[0], v ? a[1] : gsxFeatOff(f, { slot: a[0] }, d)); });
    };
    gsxFeatPairing++; // a part and what it needs go on one after the other (gsxFeatUnpair)
    try {
      if (on && p.also) (p.also || []).forEach(function (a) { st.setPick(a[0], a[1]); }); // what the part needs goes on first
      // so does the part it rides on: a mount switched on brings its optic back, and the optic goes on before it (the
      // platform fits its own first mount to an optic, and this build's mount then takes that one's place)
      if (on && p.tie) f.parts.forEach(function (q) { if (q.slot === p.tie && ue.getState().build.picks[q.slot] !== q.id) set(q, true); });
      set(p, on);
      // A mount or plate its optic cannot do without: the platform keeps one on (this one, or its own first choice)
      // while the optic is there, so the two leave together.
      if (!on && p.tie && (ue.getState().build.picks[p.slot] || null) !== (gsxFeatOff(f, p, d) || null)) {
        f.parts.forEach(function (q) { if (q.slot === p.tie) set(q, false); });
        set(p, false);
      }
      f.parts.forEach(function (q) { if (q !== p && q.tie === p.slot) set(q, on); }); // rings and magnifier follow their optic
    } finally { gsxFeatPairing--; }
    setDirty(true); touched.current = true; mine.current = ue.getState().code();
  };
  var reset = function () {
    var C = gsxHomeCodes(); delete C[key]; gsxHomePut(GSX_HOME_CODES, JSON.stringify(C));
    setDirty(false); setNote(""); open(key);
  };
  var toBuilder = function (shop) {
    keep.current = true;
    // "Customize every part" lands on the accessory picker (real_pick.js): every slot as a picture, then its parts
    if (!shop && typeof gsxPkSet === "function") gsxPkSet({ open: true, slot: null });
    nav.go("configurator");
    if (shop) window.setTimeout(function () { try { Ze.getState().openShop(null); } catch (e) {} }, 0);
  };
  var fa = f && f.fa ? cr(f.fa) : null, name = f ? (fa ? fa.brand + " " + fa.model : f.gunName || f.tab) : "Your " + TYP.name;
  var who = f ? (fa ? "Firearm " : "Base firearm ") + gsxMoney(G.gun) + " + add-ons " + gsxMoney(Math.max(0, (total || 0) - G.gun)) : "The " + TYP.name + " and every part on it";
  var panel = gsxH("div", { className: "gsxh-panel gsxq-panel", "data-testid": "home-panel", "data-key": key, "data-build": f ? f.id : "" },
    gsxH("div", { key: key, className: "gsxh-swap" },
      gsxH("p", { className: "gsxh-kick" }, f ? "Popular build · " + gsxFeatCal(f.cal) : "Your build"),
      gsxH("h3", { className: "gsxh-title gsxq-title" }, f ? f.title : TYP.name),
      gsxH("p", { className: "gsxh-gun" }, f ? f.gun : TYP.line)),
    match ? gsxH("div", { className: "gsxq-rows", "data-testid": "home-quick" }, rows.map(function (r) {
      return gsxH(GsxQuickRow, { key: r.key, row: r, law: law, onPick: quick, onFinish: finish });
    })) : gsxH("p", { className: "gsxh-sec-s", style: { margin: "14px 0" } }, status === "error" ? "This model could not be loaded here." : "Loading the choices…"),
    note ? gsxH("p", { className: "gsxq-said", role: "status" }, note) : null,
    gsxH("div", { className: "gsxh-total gsxq-total" },
      gsxH("div", { className: "gsxh-total-l" }, gsxH("span", null, "Build total"), f ? gsxH("span", null, f.parts.filter(function (p) { return !p.core && match && build.picks[p.slot] === p.id; }).length + " of " + f.parts.filter(function (p) { return !p.core; }).length + " add-ons on") : null),
      gsxH("p", { className: "gsxh-total-n", "aria-hidden": "true", "data-testid": "home-total" }, shown == null ? "…" : gsxMoney(Math.round(shown), false)),
      gsxH("span", { className: "sr-only", "aria-live": "polite" }, total == null ? "" : "Build total " + gsxMoney(total)),
      gsxH("p", { className: "gsxh-total-d" }, who),
      gsxH("p", { className: "gsxh-note" }, gsxFeatNote(T))),
    match && typeof GsxLawCheck === "function" ? gsxH(GsxLawCheck, { def: def, build: build, assembly: assembly }) : null,
    gsxH("div", { className: "gsxh-acts" },
      gsxH("button", { type: "button", className: "gsxh-btn pri", onClick: function () { toBuilder(false); }, "data-testid": "home-open" }, "Customize every part", gsxH("span", { "aria-hidden": "true" }, "→")),
      gsxH("div", { className: "gsxh-row2" },
        gsxH("button", { type: "button", className: "gsxh-btn", onClick: function () { toBuilder(true); } }, "Shop this build"),
        gsxH("button", { type: "button", className: "gsxh-btn", onClick: reset, disabled: !dirty, title: dirty ? "Put every part back" : "Nothing changed yet" }, "Start over"))));
  return gsxH("section", { className: "gsxh", "aria-labelledby": "hero-title" },
    gsxH(Au, { className: "gsxh-wrap" },
      gsxH("div", { className: "gsxq-head" },
        gsxH("div", { style: { minWidth: 0 } },
          gsxH("h1", { id: "hero-title", className: "gsxq-h1 gs-rise" }, "Build a firearm in 3D, ", gsxH("em", null, "one choice at a time.")),
          gsxH("p", { className: "gsxq-lead gs-rise", style: { "--d": "80ms" } }, "Pick a type, then the barrel, stock, sights and color. The price updates as you go, and every part links to a store that sells it.")),
        gsxH("div", { className: "gsxq-search gs-rise", style: { "--d": "120ms" } },
          gsxH("p", { className: "gsxh-lbl" }, "Know the model? Search it"),
          gsxH("div", { style: { position: "relative", zIndex: 20 } }, gsxH(Hfe, phone ? { phone: true } : {})))),
      gsxH("section", { id: "build", className: "gsxq-step", "aria-labelledby": "gsxq-s1", "data-testid": "home-types" },
        gsxH("h2", { id: "gsxq-s1", className: "gsxq-step-t" }, gsxH("span", { className: "gsxq-num" }, "1"), "Choose a firearm type"),
        gsxH(GsxTypeTiles, { plat: plat, onPick: pickType })),
      gsxH("section", { ref: stageRef, className: "gsxq-step gsxq-s2", "aria-labelledby": "gsxq-s2" },
        gsxH("h2", { id: "gsxq-s2", className: "gsxq-step-t" }, gsxH("span", { className: "gsxq-num" }, "2"), "Make it yours"),
        gsxH("div", { className: "gsxh-stage gsxq-stage" },
          gsxH("section", { className: "gsxh-viewsec", "aria-label": "Interactive 3D model" },
            gsxH("div", { ref: viewRef, "data-tour": "home-model", className: "gsxh-view gs-grid" },
              gsxH(rje, null),
              gsxH("div", { className: "gsxh-canvas" }, mounted && visible ? gsxH(R.Suspense, { fallback: gsxH(fje, { text: "Loading the 3D viewer" }) }, gsxH(eIt, null)) : null),
              // what the part under the pointer is, why it matters and what it adds (real_perf.js)
              typeof GsxPfHover === "function" ? gsxH(GsxPfHover, { def: def, build: build, assembly: assembly, match: match, phone: phone }) : null,
              status === "loading" || (busy && !match) ? gsxH(fje, { text: "Loading " + (f ? f.tab : TYP.name) }) : null,
              status === "error" ? gsxH("div", { className: "gsxh-err" }, gsxH("p", null, "This model could not be loaded here. The full builder has the whole catalog.")) : null,
              gsxH("div", { className: "gsxh-vtop" },
                gsxH("span", { className: "gsxh-fig" }, f ? gsxH("span", { style: { color: "var(--color-fog-500)" } }, "Fig. " + gsxNo(f.n) + " ") : null, name),
                gsxH(Na, { className: "shrink-0 bg-ink-900/70" }, "Illustrative model")),
              gsxH("div", { className: "gsxh-vbot" },
                gsxH("label", { htmlFor: "gsxh-explode", className: "gsxh-lbl", style: { whiteSpace: "nowrap" } }, "Break it down"),
                gsxPlayButton(gsxHomeJsx, ue, explode || 0, playing, true),
                gsxH("input", { id: "gsxh-explode", type: "range", min: 0, max: 100, step: 1, value: Math.round((explode || 0) * 100), className: "gsxh-range",
                  onChange: function (e) { try { if (typeof gsxStopExplode === "function") gsxStopExplode(ue); } catch (x) {} ue.getState().setExplode(Number(e.target.value) / 100); }, "aria-valuetext": Math.round((explode || 0) * 100) + "% exploded" }),
                gsxH("span", { className: "gsxh-pct" }, Math.round((explode || 0) * 100) + "%")),
              gsxH("p", { className: "gsxh-drag" }, phone ? "Drag to turn" : "Drag the model to turn it")),
            // what the build does, and what a choice on the right would change (real_perf.js)
            typeof GsxPfPanel === "function" ? gsxH(GsxPfPanel, { def: def, build: build, assembly: assembly, match: match, law: law, phone: phone }) : null),
          panel)),
      gsxH(GsxPopular, { L: L, plat: plat, totals: totals, active: f ? f.id : null, onPick: pickFeat, onType: pickType }),
      f ? gsxH("section", { className: "gsxh-sec", "aria-labelledby": "gsxh-parts-h" },
        gsxH("div", { className: "gsxh-sec-h" },
          gsxH("div", null,
            gsxH("h2", { id: "gsxh-parts-h", className: "gsxh-sec-t" }, "What is on it, and why"),
            gsxH("p", { className: "gsxh-sec-s" }, f.blurb + " Switch a part off to see the build without it."))),
        match ? gsxH("div", { key: f.id, className: "gsxh-grid" },
          gsxH(GsxFeatGun, { f: f, def: def, build: build, T: T, flag: flags.gun || null }),
          f.parts.map(function (p, i) {
            var o = gsxFeatOpt(def, p.slot, p.id), sl = def.slots.find(function (s) { return s.id === p.slot; });
            return gsxH(GsxFeatCard, { key: p.slot + p.id, p: p, o: o, i: i + 1, on: build.picks[p.slot] === p.id, slotLabel: p.label || (sl ? sl.label : p.slot), onToggle: toggle, flag: flags[p.slot + ":" + p.id] || null });
          }))
          : gsxH("p", { className: "gsxh-sec-s", style: { marginTop: "16px" } }, "Loading the parts…")) : null,
      typeof GsxLawsNear === "function" ? gsxH(GsxLawsNear, { onPlan: scrollStage }) : null,
      gsxH(GsxFeatLegal, null)));
}
function GsxHomeOld() { return wj() ? gsxH(nIt, null) : gsxH(aIt, null); }
var GsxHomeBoundaryC = null;
function gsxHomeBoundary() {
  if (GsxHomeBoundaryC) return GsxHomeBoundaryC;
  var R = gsxR();
  function B(props) { R.Component.call(this, props); this.state = { err: null }; }
  B.prototype = Object.create(R.Component.prototype);
  B.prototype.constructor = B;
  B.getDerivedStateFromError = function (e) { return { err: e }; };
  B.prototype.componentDidCatch = function (e) { gsxHomeHold = false; gsxRErr("GsxHome", e); };
  B.prototype.render = function () { return this.state.err ? this.props.fallback : this.props.children; };
  return (GsxHomeBoundaryC = B);
}
// hje (the home page's hero) hook: the landing screen, with the old hero as the fallback if it ever fails
function gsxHomeHero() { gsxHomeCss(); return gsxH(gsxHomeBoundary(), { fallback: gsxH(GsxHomeOld, null) }, gsxH(GsxHome, null)); }

// ---------- landing screen styles (own classes: the page's utility CSS only has the classes the base app uses)
var GSX_HOME_CSS = [
  ".gsxh{position:relative;background:radial-gradient(1200px 520px at 72% -80px,rgba(46,155,255,.13),transparent 70%)}",
  ".gsxh-wrap{padding-bottom:8px}",
  ".gsxh-head{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,400px);gap:32px;align-items:end;padding-top:30px}",
  ".gsxh-eyebrow{display:flex;align-items:center;gap:9px;font:500 11px/1.3 var(--font-mono);letter-spacing:.16em;text-transform:uppercase;color:var(--color-fog-400)}",
  ".gsxh-live{width:7px;height:7px;border-radius:50%;background:var(--color-ok);animation:gsxh-pulse 2.4s infinite}",
  ".gsxh-h1{margin-top:12px;font-family:var(--font-display);font-weight:600;font-size:clamp(2.3rem,3.9vw,3.5rem);line-height:1;letter-spacing:-.012em;color:var(--color-fog-50)}",
  ".gsxh-h1 em{font-style:normal;color:var(--color-accent)}",
  ".gsxh-sub{margin-top:14px;max-width:44rem;font-size:16px;line-height:1.55;color:var(--color-fog-300)}",
  ".gsxh-cta{display:flex;flex-direction:column;gap:10px;min-width:0}",
  ".gsxh-browse{margin-top:28px;scroll-margin-top:84px}",
  ".gsxh-types{display:flex;flex-wrap:wrap;gap:8px}",
  ".gsxh-type{display:inline-flex;align-items:center;gap:10px;min-height:46px;padding:0 18px;border:1px solid var(--color-ink-600);border-radius:999px;background:var(--color-ink-900);color:var(--color-fog-100);font:600 15.5px/1 var(--font-display);letter-spacing:.02em;cursor:pointer;white-space:nowrap;transition:border-color .2s,background .2s,color .2s}",
  ".gsxh-type span{min-width:24px;padding:4px 7px;border-radius:999px;background:var(--color-ink-700);font:500 11.5px/1 var(--font-mono);color:var(--color-fog-300);text-align:center}",
  ".gsxh-type:hover{border-color:var(--color-fog-500)}",
  ".gsxh-type[aria-pressed=true]{background:var(--color-accent);border-color:var(--color-accent);color:#03111e}",
  ".gsxh-type[aria-pressed=true] span{background:rgba(3,17,30,.16);color:#03111e}",
  ".gsxh-cals{margin-top:12px;display:flex;flex-wrap:wrap;align-items:center;gap:6px 8px}",
  ".gsxh-cals .gsxh-lbl{margin-right:4px}",
  ".gsxh-cal{display:inline-flex;align-items:center;gap:8px;min-height:34px;padding:0 12px;border:1px solid var(--color-ink-600);border-radius:7px;background:transparent;color:var(--color-fog-300);font:500 12.5px/1 var(--font-mono);letter-spacing:.03em;cursor:pointer;white-space:nowrap;transition:border-color .2s,background .2s,color .2s}",
  ".gsxh-cal span{color:var(--color-fog-500)}",
  ".gsxh-cal:hover{border-color:var(--color-fog-500);color:var(--color-fog-100)}",
  ".gsxh-cal[aria-pressed=true]{border-color:var(--color-accent);background:rgba(46,155,255,.12);color:var(--color-fog-50)}",
  ".gsxh-cal[aria-pressed=true] span{color:var(--color-accent)}",
  ".gsxh-type:focus-visible,.gsxh-cal:focus-visible,.gsxh-ix-b:focus-visible{outline:2px solid var(--color-accent);outline-offset:2px}",
  ".gsxh-tabs{margin-top:12px;display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:8px}",
  ".gsxh-tab{position:relative;display:flex;flex-direction:column;min-width:0;text-align:left;border:1px solid var(--color-ink-600);border-radius:10px;background:var(--color-ink-900);padding:12px 14px 13px;cursor:pointer;overflow:hidden;transition:border-color .2s,background .2s,transform .2s}",
  ".gsxh-tab:hover{border-color:var(--color-fog-500);transform:translateY(-1px)}",
  ".gsxh-tab:focus-visible{outline:2px solid var(--color-accent);outline-offset:2px}",
  ".gsxh-tab[aria-selected=true]{border-color:var(--color-accent);background:linear-gradient(180deg,rgba(46,155,255,.16),rgba(46,155,255,.03) 75%)}",
  ".gsxh-tab[aria-selected=true]::after{content:'';position:absolute;left:0;right:0;bottom:0;height:2px;background:var(--color-accent)}",
  ".gsxh-tab-k{display:flex;justify-content:space-between;gap:8px;font:500 10.5px/1 var(--font-mono);letter-spacing:.12em;text-transform:uppercase;color:var(--color-fog-400)}",
  ".gsxh-tab-n{margin-top:9px;font:600 16.5px/1.15 var(--font-display);color:var(--color-fog-50);display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}",
  ".gsxh-tab-r{margin-top:4px;font-size:12px;line-height:1.3;color:var(--color-fog-400);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
  ".gsxh-tab-p{margin-top:auto;padding-top:9px;font:500 13.5px/1 var(--font-mono);color:var(--color-accent);font-variant-numeric:tabular-nums}",
  ".gsxh-stage{margin-top:12px;display:grid;grid-template-columns:minmax(0,7fr) minmax(0,5fr);gap:12px;align-items:stretch}",
  ".gsxh-viewsec{min-width:0}",
  ".gsxh-view{position:relative;height:100%;min-height:560px;border:1px solid var(--color-ink-600);border-radius:10px;overflow:hidden;background-color:var(--color-ink-950)}",
  ".gsxh-view::before{content:'';position:absolute;inset:0;background:radial-gradient(60% 55% at 50% 48%,rgba(46,155,255,.12),transparent 70%);pointer-events:none}",
  ".gsxh-panel{position:relative;overflow:hidden;isolation:isolate}.gsxh-panel>:not(.gsxh-wm){position:relative;z-index:1}" +
  ".gsxh-wm{position:absolute;right:-4px;top:-14px;z-index:0;text-align:right;font:700 clamp(84px,7.5vw,124px)/1 var(--font-display);letter-spacing:-.02em;color:transparent;-webkit-text-stroke:1.2px rgba(180,191,205,.075);white-space:nowrap;pointer-events:none;user-select:none;animation:gsxh-fade .6s cubic-bezier(.3,0,.2,1) both}",
  ".gsxh-canvas{position:absolute;inset:46px 18px 64px;border-radius:6px;overflow:hidden}",
  ".gsxh-vtop{position:absolute;left:0;right:0;top:0;display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding:14px 16px;pointer-events:none}",
  ".gsxh-fig{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font:500 11px/1.4 var(--font-mono);letter-spacing:.1em;text-transform:uppercase;color:var(--color-fog-300)}",
  ".gsxh-vbot{position:absolute;left:0;right:0;bottom:0;display:flex;align-items:center;gap:12px;padding:12px 16px 14px;background:linear-gradient(0deg,rgba(6,8,11,.86),rgba(6,8,11,0))}",
  ".gsxh-range{flex:1;min-width:0;height:28px;accent-color:var(--color-accent);cursor:pointer}",
  ".gsxh-pct{width:40px;text-align:right;font:500 13px/1 var(--font-mono);color:var(--color-fog-100);font-variant-numeric:tabular-nums}",
  ".gsxh-drag{position:absolute;right:16px;bottom:52px;font:500 10.5px/1 var(--font-mono);letter-spacing:.1em;text-transform:uppercase;color:var(--color-fog-500);pointer-events:none}",
  ".gsxh-view .gsx-credit{position:absolute;top:auto;bottom:52px;left:16px;right:auto;transform:none;max-width:60%;text-align:left;font-size:10.5px;z-index:3}",
  ".gsxh-err{position:absolute;inset:0;display:grid;place-items:center;padding:32px;text-align:center;font-size:14px;color:var(--color-fog-300)}",
  ".gsxh-panel{min-width:0;display:flex;flex-direction:column;border:1px solid var(--color-ink-600);border-radius:10px;background:linear-gradient(180deg,var(--color-ink-900),var(--color-ink-950));padding:22px}",
  ".gsxh-swap{animation:gsxh-fade .42s cubic-bezier(.3,0,.2,1) both}",
  ".gsxh-kick{font:500 11px/1.2 var(--font-mono);letter-spacing:.14em;text-transform:uppercase;color:var(--color-accent)}",
  ".gsxh-title{margin-top:10px;font:600 27px/1.08 var(--font-display);color:var(--color-fog-50)}",
  ".gsxh-gun{margin-top:7px;font:500 12px/1.45 var(--font-mono);color:var(--color-fog-400)}",
  ".gsxh-blurb{margin-top:12px;font-size:14.5px;line-height:1.55;color:var(--color-fog-300)}",
  ".gsxh-total{margin-top:18px;padding-top:16px;border-top:1px solid var(--color-ink-700)}",
  ".gsxh-total-l{display:flex;justify-content:space-between;align-items:baseline;gap:8px;font:500 11px/1.2 var(--font-mono);letter-spacing:.12em;text-transform:uppercase;color:var(--color-fog-400)}",
  ".gsxh-total-n{margin-top:8px;font:600 52px/1 var(--font-display);letter-spacing:-.01em;color:var(--color-fog-50);font-variant-numeric:tabular-nums}",
  ".gsxh-total-d{margin-top:7px;font:500 13px/1.4 var(--font-mono);color:var(--color-fog-300);font-variant-numeric:tabular-nums}",
  ".gsxh-bar{margin-top:14px;display:flex;gap:2px;height:10px;border-radius:5px;overflow:hidden;background:var(--color-ink-700)}",
  ".gsxh-bar span{display:block;height:100%;flex-basis:0;transition:flex-grow .5s cubic-bezier(.3,0,.2,1)}",
  ".gsxh-leg{margin-top:10px;display:flex;flex-wrap:wrap;gap:6px 14px;font-size:12px;line-height:1.3;color:var(--color-fog-300)}",
  ".gsxh-leg i{display:inline-block;width:8px;height:8px;margin-right:6px;border-radius:2px}",
  ".gsxh-leg b{font:500 12px/1 var(--font-mono);color:var(--color-fog-100)}",
  ".gsxh-note{margin-top:12px;font-size:12px;line-height:1.5;color:var(--color-fog-500)}",
  ".gsxh-acts{margin-top:auto;padding-top:18px;display:grid;gap:8px}",
  ".gsxh-row2{display:grid;grid-template-columns:1fr 1fr;gap:8px}",
  ".gsxh-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:0 16px;border-radius:8px;border:1px solid var(--color-ink-500);background:var(--color-ink-850);color:var(--color-fog-50);font:600 14.5px/1 var(--font-display);letter-spacing:.02em;cursor:pointer;transition:border-color .15s,background .15s,filter .15s}",
  ".gsxh-btn:hover{border-color:var(--color-fog-400)}",
  ".gsxh-btn:disabled{opacity:.45;cursor:default}",
  ".gsxh-btn:focus-visible,.gsxh-sw:focus-visible,.gsxh-buy a:focus-visible{outline:2px solid var(--color-accent);outline-offset:2px}",
  ".gsxh-btn.pri{min-height:50px;background:var(--color-accent);border-color:var(--color-accent);color:#03111e;font-size:16px}",
  ".gsxh-btn.pri:hover{filter:brightness(1.1)}",
  ".gsxh-sec{margin-top:40px}",
  ".gsxh-sec-h{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap}",
  ".gsxh-sec-t{font:600 30px/1.08 var(--font-display);letter-spacing:-.005em;color:var(--color-fog-50)}",
  ".gsxh-sec-s{margin-top:6px;font-size:14.5px;line-height:1.5;color:var(--color-fog-400)}",
  ".gsxh-grid{margin-top:16px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}",
  ".gsxh-card{position:relative;display:flex;flex-direction:column;gap:11px;min-width:0;border:1px solid var(--color-ink-600);border-radius:10px;background:var(--color-ink-900);padding:16px;transition:opacity .2s,border-color .2s;animation:gsxh-in .45s cubic-bezier(.3,0,.2,1) both;animation-delay:var(--d,0ms)}",
  ".gsxh-card.off{opacity:.6}",
  ".gsxh-card.off .gsxh-name{color:var(--color-fog-300)}",
  ".gsxh-card.gun{border-color:rgba(46,155,255,.45);background:linear-gradient(180deg,rgba(46,155,255,.09),var(--color-ink-900) 55%)}",
  ".gsxh-ch{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}",
  ".gsxh-slot{font:500 10.5px/1.2 var(--font-mono);letter-spacing:.12em;text-transform:uppercase;color:var(--color-fog-400)}",
  ".gsxh-name{margin-top:6px;font:600 17px/1.22 var(--font-display);color:var(--color-fog-50)}",
  ".gsxh-brand{font-weight:500;color:var(--color-fog-300)}",
  ".gsxh-sw{position:relative;flex-shrink:0;width:48px;height:28px;border-radius:14px;border:1px solid var(--color-ink-500);background:var(--color-ink-700);cursor:pointer;transition:background .2s,border-color .2s}",
  ".gsxh-sw::after{content:'';position:absolute;top:4px;left:4px;width:18px;height:18px;border-radius:50%;background:var(--color-fog-400);transition:transform .2s,background .2s}",
  ".gsxh-sw[aria-checked=true]{background:var(--color-accent);border-color:var(--color-accent)}",
  ".gsxh-sw[aria-checked=true]::after{transform:translateX(20px);background:#fff}",
  ".gsxh-core{flex-shrink:0;border:1px solid var(--color-ink-500);border-radius:4px;padding:5px 7px;font:500 10px/1 var(--font-mono);letter-spacing:.1em;text-transform:uppercase;color:var(--color-fog-400)}",
  ".gsxh-price{display:flex;flex-wrap:wrap;align-items:center;gap:6px 8px;font-size:12.5px;color:var(--color-fog-400)}",
  ".gsxh-price b{font:600 17px/1 var(--font-mono);color:var(--color-fog-50);font-variant-numeric:tabular-nums}",
  ".gsxh-kind{border:1px solid var(--color-ink-500);border-radius:3px;padding:3px 5px;font:600 10px/1 var(--font-display);letter-spacing:.1em;text-transform:uppercase;color:var(--color-fog-300)}",
  ".gsxh-kind.msrp{border-color:rgba(61,220,151,.5);color:var(--color-ok)}",
  ".gsxh-kind.retail{border-color:rgba(46,155,255,.55);color:var(--color-accent)}",
  ".gsxh-kind.sample{border-color:rgba(245,185,66,.5);color:var(--color-warn)}",
  ".gsxh-lbl{font:600 10.5px/1.2 var(--font-display);letter-spacing:.12em;text-transform:uppercase;color:var(--color-fog-400)}",
  ".gsxh-txt{margin-top:5px;font-size:13.5px;line-height:1.55;color:var(--color-fog-300)}",
  ".gsxh-when{border-left:2px solid var(--color-accent);border-radius:0 6px 6px 0;background:rgba(46,155,255,.07);padding:9px 11px}",
  ".gsxh-when .gsxh-txt{color:var(--color-fog-100)}",
  ".gsxh-chips{display:flex;flex-wrap:wrap;gap:6px}",
  ".gsxh-chip{display:inline-flex;align-items:center;gap:6px;border:1px solid rgba(245,185,66,.4);border-radius:5px;padding:4px 8px;font-size:11.5px;line-height:1.35;color:var(--color-warn)}",
  ".gsxh-chip.info{border-color:var(--color-ink-500);color:var(--color-fog-300)}",
  // where to buy (real_buy.js): one button per item, straight to the page that sells it; the other pages under it
  ".gsxh-buy{margin-top:auto;padding-top:4px;display:grid;gap:7px}",
  ".gsxh-buybtn{display:flex;align-items:center;gap:9px;min-height:46px;padding:8px 14px;border:1px solid var(--color-accent);border-radius:8px;background:var(--color-accent);color:#03111e;font:600 14.5px/1.25 var(--font-display);letter-spacing:.01em;text-decoration:none;transition:filter .15s,border-color .15s}",
  ".gsxh-buybtn>span{flex:1;min-width:0}",
  ".gsxh-buybtn b{font:600 14.5px/1 var(--font-mono);font-variant-numeric:tabular-nums;white-space:nowrap}",
  ".gsxh-buybtn svg{flex-shrink:0}",
  ".gsxh-buybtn:hover{filter:brightness(1.1)}",
  ".gsxh-buybtn.maker{background:transparent;border-color:var(--color-ink-500);color:var(--color-fog-50)}",
  ".gsxh-buybtn.maker:hover{filter:none;border-color:var(--color-accent)}",
  ".gsxh-also{display:flex;flex-wrap:wrap;align-items:center;gap:2px 12px;font-size:12px;line-height:1.4;color:var(--color-fog-400)}",
  ".gsxh-also a{display:inline-flex;align-items:center;gap:5px;min-height:32px;color:var(--color-fog-100);text-decoration:underline;text-decoration-color:var(--color-ink-500);text-underline-offset:3px;transition:color .15s}",
  ".gsxh-also a:hover{color:#fff;text-decoration-color:var(--color-accent)}",
  ".gsxh-also a small{font:500 11px/1 var(--font-mono);color:var(--color-fog-400)}",
  ".gsxh-ix{margin-top:16px;display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:10px;align-items:start}",
  ".gsxh-ix-col{min-width:0;border:1px solid var(--color-ink-600);border-radius:10px;background:var(--color-ink-900);padding:16px 16px 10px}",
  ".gsxh-ix-t{display:flex;justify-content:space-between;align-items:baseline;gap:8px;font:600 18px/1.2 var(--font-display);color:var(--color-fog-50)}",
  ".gsxh-ix-t span{font:500 11.5px/1 var(--font-mono);color:var(--color-fog-400)}",
  ".gsxh-ix-g{margin-top:12px;padding-top:10px;border-top:1px solid var(--color-ink-700)}",
  ".gsxh-ix-c{margin-bottom:4px;font:500 10.5px/1.2 var(--font-mono);letter-spacing:.12em;text-transform:uppercase;color:var(--color-accent)}",
  ".gsxh-ix-b{display:grid;grid-template-columns:22px minmax(0,1fr) auto;gap:10px;align-items:center;width:calc(100% + 16px);min-height:46px;margin:0 -8px;padding:6px 8px;border:0;border-radius:7px;background:transparent;color:inherit;text-align:left;cursor:pointer;transition:background .15s}",
  ".gsxh-ix-b:hover{background:var(--color-ink-850)}",
  ".gsxh-ix-b[aria-current=true]{background:rgba(46,155,255,.13)}",
  ".gsxh-ix-n{font:500 11px/1 var(--font-mono);color:var(--color-fog-500)}",
  ".gsxh-ix-m{min-width:0;display:flex;flex-direction:column;gap:3px}",
  ".gsxh-ix-m b{font:600 14.5px/1.2 var(--font-display);color:var(--color-fog-50);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
  ".gsxh-ix-m small{font-size:11.5px;line-height:1.3;color:var(--color-fog-400);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
  ".gsxh-ix-p{font:500 12.5px/1 var(--font-mono);color:var(--color-accent);font-variant-numeric:tabular-nums}",
  ".gsxh-diff{margin-top:16px;display:flex;flex-wrap:wrap;align-items:center;gap:12px;font-size:14px;color:var(--color-fog-300)}",
  ".gsxh-legal{margin-top:40px;display:grid;grid-template-columns:minmax(0,7fr) minmax(0,5fr);gap:12px;padding-bottom:64px}",
  ".gsxh-legal.one{grid-template-columns:minmax(0,1fr)}",
  ".gsxh-pts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:28px}",
  "@media (max-width:767px){.gsxh-pts{grid-template-columns:minmax(0,1fr)}}",
  ".gsxh-lbox{min-width:0;border:1px solid var(--color-ink-600);border-radius:10px;background:var(--color-ink-900);padding:22px}",
  ".gsxh-pt{display:grid;grid-template-columns:30px minmax(0,1fr);gap:12px;margin-top:16px;padding-top:16px;border-top:1px solid var(--color-ink-700)}",
  ".gsxh-pt-i{display:grid;place-items:center;width:30px;height:30px;border-radius:8px;background:rgba(46,155,255,.1);color:var(--color-accent)}",
  ".gsxh-pt h4{font:600 15.5px/1.25 var(--font-display);color:var(--color-fog-50)}",
  ".gsxh-pt p{margin-top:5px;font-size:13.5px;line-height:1.55;color:var(--color-fog-300)}",
  ".gsxh-src{margin-top:6px!important;font-size:11.5px!important;color:var(--color-fog-500)!important}",
  ".gsxh-src a{color:var(--color-fog-400);text-decoration:underline;text-underline-offset:2px}",
  "@keyframes gsxh-in{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}",
  "@keyframes gsxh-fade{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}",
  "@keyframes gsxh-pulse{0%{box-shadow:0 0 0 0 rgba(61,220,151,.55)}70%{box-shadow:0 0 0 7px rgba(61,220,151,0)}100%{box-shadow:0 0 0 0 rgba(61,220,151,0)}}",
  "@media (max-width:1180px){.gsxh-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}",
  "@media (max-width:1023px){.gsxh-stage,.gsxh-legal{grid-template-columns:minmax(0,1fr)}.gsxh-view{min-height:460px}.gsxh-head{grid-template-columns:minmax(0,1fr) minmax(0,340px)}}",
  "@media (max-width:767px){.gsxh-head{grid-template-columns:minmax(0,1fr);gap:18px;padding-top:18px}.gsxh-h1{font-size:2.3rem}.gsxh-sub{font-size:15px}" +
    ".gsxh-browse{margin-top:22px}.gsxh-types,.gsxh-cals{flex-wrap:nowrap;overflow-x:auto;margin-left:-16px;margin-right:-16px;padding:2px 16px;scrollbar-width:none}.gsxh-types::-webkit-scrollbar,.gsxh-cals::-webkit-scrollbar{display:none}" +
    ".gsxh-type,.gsxh-cal{flex:0 0 auto}.gsxh-cal{min-height:40px}" +
    ".gsxh-tabs{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scroll-padding:0 16px;margin:10px -16px 0;padding:2px 16px 6px;scrollbar-width:none}.gsxh-tabs::-webkit-scrollbar{display:none}" +
    ".gsxh-tab{flex:0 0 auto;min-width:172px;max-width:240px;scroll-snap-align:start}.gsxh-tab:hover{transform:none}.gsxh-view{min-height:330px}.gsxh-canvas{inset:40px 6px 58px}.gsxh-wm{font-size:84px}" +
    ".gsxh-panel{padding:18px}.gsxh-total-n{font-size:42px}.gsxh-grid{grid-template-columns:minmax(0,1fr)}.gsxh-sec{margin-top:30px}.gsxh-sec-t{font-size:24px}.gsxh-legal{margin-top:30px}.gsxh-lbox{padding:18px}.gsxh-drag{display:none}}",
  "@media (prefers-reduced-motion:reduce){.gsxh *,.gsxh *::after,.gsxh *::before{animation:none!important;transition:none!important}}",
].join("\n");
function gsxHomeCss() {
  if (typeof document === "undefined" || document.getElementById("gsxh-style")) return;
  var s = document.createElement("style"); s.id = "gsxh-style"; s.textContent = GSX_HOME_CSS + (typeof GSX_QUICK_CSS === "string" ? "\n" + GSX_QUICK_CSS : ""); document.head.appendChild(s);
}
