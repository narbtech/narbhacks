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
// muzzle, forend, magazine, grip, charging handle and trigger slots, and the lever-action's barrel, receiver, lever,
// forend, stock, rail, muzzle, optic and cuff slots, and the rimfire rifle's action, stock, barrel, magazine, rail and
// optic slots, and the classic semi-automatic's stock, barrel, muzzle, handguard, magazine, trigger, sights and optic
// mount slots, and the break-action shotgun's barrels, chokes, stock, forend and optic slots, and the revolver's barrel
// and cylinder slots, and the hammer-fired pistol's slide and barrel slots, and the bolt-action rifle's stock, bottom
// metal, trigger, barrel and magazine slots.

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
    ptSabra: R("https://www.brownells.com/gun-parts/rifle-parts/rifle-triggers-parts/tavor-super-sabra-trigger/", "Brownells", "Geissele Automatics Super Sabra 2-stage trigger pack for the IWI Tavor SAR and X95 (05-267, $360): fits the Tavor SAR and X95"),
    ptM1895Sbl: M("https://www.marlinfirearms.com/s/model_70478/", "Marlin", "1895 SBL, model 70478: .45-70 Govt; 19.1\" cold-hammer-forged stainless barrel threaded 11/16\"-24 with a factory-installed thread protector; 6-round tube magazine with a receiver loading gate; Picatinny rail for scope rings and optics; gray laminate stock and forend"),
    ptM336Dark: M("https://www.marlinfirearms.com/s/model_70902/", "Marlin", "Dark Series Model 336, model 70902: .30-30 Win; 16.17\" cold-hammer-forged barrel threaded 5/8\"-24 with a factory-installed radial muzzle brake; 5-round tube magazine with a receiver loading gate; Picatinny rail for scope rings and optics; polymer stock and anodized aluminum handguard with M-LOK slots"),
    ptHenryX: M("https://www.henryusa.com/firearm/h12-x-model/", "Henry", "Big Boy X Model, H012CX in .45 Colt: 17.4\" round blued steel barrel threaded 5/8x24 with a screw-on thread protector; 7-round removable tube and a side loading gate; fiber-optic sights; receiver drilled and tapped, scope mount BB-RSM; black synthetic stock and forend with Picatinny and M-LOK accessory slots"),
    ptXsRail: M("https://xssights.com/products/marlin-optic-mounts-no-sights-included.html", "XS Sights", "Marlin Optic Mounts: one mount for the Marlin 1895 (.45-70, .450 and .444), another for the Marlin 336 and 308MX, another for the Marlin 1894; each matches the existing screw holes of the models it is listed for"),
    ptMiHg: M("https://midwestindustriesinc.com/marlin-m-lok-handguard/", "Midwest Industries", "Marlin M-LOK Handguard, MI-MARMR: designed for Marlin 1895/1894 rifles with a handguard cap; fits the Marlin 1895 and 1894 (not the CB models) and the Marlin 336 with a forward handguard cap; not rifles with a forward barrel band"),
    ptMiSight: M("https://midwestindustriesinc.com/marlin-1895-extended-m-lok-sight-system/", "Midwest Industries", "Marlin 1895 Extended M-LOK Sight System, MARLIN1895EX: fits Marlin 1895 variants with a forward handguard cap (not the CB model); not compatible with barrel band rifles, the XS Lever Scout Mount or 336Y models"),
    ptRppGuide: M("https://rangerpointstore.com/marlin-parts-guide/", "Ranger Point Precision", "Marlin Lever Action Parts guide: Marlin parts are not universal across models; fit depends on receiver size, caliber, grip style, barrel band configuration and production era (JM, Remington-era and Ruger-made Marlins differ)"),
    ptMarlinCuff: M("https://shopruger.com/Marlin-Buttstock-Cartridge-Cuff-45-Cal/productinfo/88827/", "ShopRuger (Marlin)", "Marlin Buttstock Cartridge Cuff, .45 Cal., item 88827: five loops; fits .45-70 Govt rifle rounds only; fits straight-comb, standard adult-sized buttstocks on Marlin rifles (no big cheek swells)"),
    ptOmega300: M("https://silencerco.com/silencers/omega/", "SilencerCo", "Omega 300 DT: rated from .223 Rem / 5.56 NATO to .300 Win Mag; ships with a 5/8x24 Bravo direct-thread mount"),
    ptHenryRsmp: R("https://www.kygunco.com/product/henry-bb-rsmp-receiver-scope-mount-big-boy-picatinny-2nd-gen", "KYGUNCO", "Henry Big Boy 1-piece receiver Picatinny scope mount, BB-RSMP: fits second-generation brass Big Boys and all steel Big Boy rifles"),
    ptHenryRsmpOp: R("https://www.opticsplanet.com/henry-repeating-arms-co-receiver-scope-mount-for-big-boy-rifles-bb-rsmp.html", "OpticsPlanet", "Henry receiver Picatinny-style scope mount for Big Boy 2nd Gen rifles, BB-RSMP: all H012 series guns are second generation"),
    ptR32034: M("https://ruger.com/products/1022CarbonFiber/specSheets/32034.html", "Ruger", "10/22 Carbon Fiber, Takedown, model 32034: BX-1 10-round rotary magazines (four in the box); 16.10\" barrel tensioned in a carbon fiber sleeve, threaded 1/2\"-28; Magpul Hunter X-22 Backpacker stock"),
    ptRpr: M("https://www.ruger.com/products/precisionRimfire/specSheets/8400.html", "Ruger", "Ruger Precision Rimfire, model 8400: accepts all 10/22 magazines (one BX-15 included); molded one-piece glass-filled nylon chassis with the Quick-Fit buttstock and a 15\" free-float M-LOK handguard; 18\" barrel cold hammer-forged from 1137 alloy steel, threaded 1/2\"-28"),
    ptCzMtr: M("https://www.czfirearms.com/en-us/products/rimfire-rifles/cz-457-series-457-varmint-mtr", "CZ", "CZ 457 MTR: heavy, cold-hammer-forged match-grade barrel; user-swappable barrels and calibers; premium walnut stock"),
    ptCzChart: M("https://czubpimstorage.blob.core.windows.net/strapi-pim/assets/Barrels_and_stocks_compatibily_CZ_457_ed2f283c04.pdf", "CZ", "CZ 457 barrels and stocks compatibility chart: which of CZ's 457 barrels fit which of its 457 stocks"),
    ptStMtr: O("https://www.shootingtimes.com/editorial/cz-457-varmint-mtr-rifle-review/500174", "Shooting Times", "CZ 457 Varmint MTR review (June 24, 2024): 11 mm integral dovetail; 5-round detachable magazine, which also works with CZ 455 magazines"),
    ptMgwMtr: R("https://www.midwestgunworks.com/page/mgwi/prod/02409", "Midwest Gun Works", "CZ 457 Varmint MTR 22LR 20.5\", 5rd, walnut, threaded, 02409: 11 mm dovetail groove for a scope mount, no sights; threaded 1/2x28"),
    ptEgw457: M("https://egwguns.com/hd-cz-457-picatinny-rail-mount-20-moa", "EGW", "HD CZ 457 Picatinny rail mount, 20 MOA (80932): fits the CZ 457, all models; screws to the factory drilled and tapped receiver of the CZ 457"),
    ptSaMount: M("https://store.springfield-armory.com/Shop/pc/M1A-4th-Generation-Aluminum-Scope-Mount-p140.htm", "Springfield Armory", "M1A 4th Generation Aluminum Scope Mount, MA4GENAM ($163.99, in stock when read): listed for the M1A, \"Not recommended for SOCOM & TANKER models\"; includes all mounting hardware"),
    ptSaSocom: M("https://www.springfield-armory.com/m1a-series-rifles/m1a-socom-16-rifles/m1a-socom-16-308-rifle/", "Springfield Armory", "M1A SOCOM 16, AA9626 ($2,129 MSRP): 16.25\" carbon steel barrel, 1:11; proprietary muzzle brake; forward scout-style Picatinny rail for an optic; XS tritium front post, ghost ring rear; black composite stock; one 10-round magazine"),
    ptMini5817: M("https://ruger.com/products/mini14RanchRifle/specSheets/5817.html", "Ruger", "Mini-14 Ranch Rifle, model 5817: 18.50\" cold hammer-forged barrel, 1:9\", no muzzle thread listed; two 20-round magazines; protected blade front sight and adjustable ghost ring rear; integral scope mounts on the receiver for the scope rings in the box, and drilled and tapped for the Picatinny rail in the box; black synthetic stock"),
    ptSaGuide: O("https://www.thearmorylife.com/m1a-scope-mounting-guide/", "The Armory Life (Springfield Armory)", "M1A Scope Mounting Guide, Steve Horsman: the aluminum mount replaces the receiver's stripper clip guide and is screwed and hammered against the side of the receiver; the irons stay usable with the scope off; the author uses the aluminum mount on his SOCOM 16 and Scout M1As"),
    ptSaCqbSup: O("https://www.thearmorylife.com/suppressing-the-m1a-socom-16-cqb/", "The Armory Life (Springfield Armory)", "Suppressing the M1A SOCOM 16 CQB, Jeremy Tremp, Aug 24, 2025: the muzzle threads are not standard 5/8x24; a muzzle adapter made for the rifle registers on the barrel's threads and shoulder and is held by a set screw, and an adjustable gas plug replaces the factory one"),
    // break-action shotguns
    ptBrCkFaq: M("https://www.browning.com/support/faq/shotgun-choke-tubes.html", "Browning", "Shotgun choke tubes FAQ: none of the choke tube systems produced by Browning are interchangeable; Invector-DS tubes only fit Browning shotguns with Invector-DS marked on the barrel(s)"),
    ptBrMidas: M("https://www.browning.com/products/shooting-accessories/choke-tubes/invector-plus/12-gauge-midas-grade-extended-invector-plus-choke-tubes.html", "Browning", "12 Gauge Midas Grade Extended Invector-Plus choke tubes: \"Fits 12 gauge Invector-Plus choke system ONLY\", not for shotguns marked Standard Invector or Invector-DS; the flat choke tube wrench does not fit them"),
    ptBrDsx: M("https://browning.com/products/shooting-accessories/choke-tubes/invector-ds/12-gauge-extended-invector-ds-choke-tubes.html", "Browning", "12 Gauge Extended Invector-DS choke tubes: for Browning shotguns with Invector-DS barrels only, not for barrels marked Invector-Plus or Standard Invector"),
    ptBrCxs: M("https://www.browning.com/products/firearms/shotguns/citori/citori-cxs-white.html", "Browning", "Citori CXS White: 12 ga with 28\", 30\" or 32\" barrels (018148304, 018148303, 018148302), 20 ga with 28\" or 30\"; Total Barrel Dynamics (Vector Pro forcing cones, back-boring, Invector-Plus chokes); three extended Midas Grade tubes (Full, Modified, Improved Cylinder) in the box"),
    ptBr725: M("https://www.browning.com/products/firearms/shotguns/citori-725/citori-725-feather.html", "Browning", "Citori 725 Feather: 12 ga with 26\" or 28\" barrels (0182093005, 0182093004), 20 ga with 26\" or 28\"; Invector-DS flush tubes (Full, Modified, Improved Cylinder) and a T-wrench in the box"),
    ptStDd: M("https://stoegerindustries.com/node/195", "Stoeger", "Double Defense over/under, item 31089: 20\" barrels, fixed IC and IC chokes; two Picatinny rails for sighting aids and optics; optic ready, drilled and tapped (optic not included); black synthetic stock"),
    ptBrFf3: M("https://burrisoptics.com/node/153", "Burris", "FastFire 3 (300234, 300236): comes with a detachable Picatinny mount")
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
// ---- lever-actions (12-21): each lever gun read so far, by catalog id: its maker and model, the thread its barrel is
// cut with, its cartridge and bullet diameter, and whether it ships with a rail for an optic. The base app lists every
// lever part for the Marlin 1895 and every muzzle device for 11/16-24 threads (its muzzle slot: "Screws onto the
// 11/16-24 thread of a threaded barrel"), so on a 336 or a Henry those are judged here, from the makers' pages:
// XS Sights' mounts and Midwest Industries' handguards by the models they list, parts named for one Marlin model on
// another (Ranger Point Precision: Marlin parts are not universal across models), Marlin parts on a Henry. own: the
// barrel each maker builds the model with (a lever gun's barrel length comes with the model).
var GSX_PARTS_LEVER = {
  "marlin-1895-sbl-4570": { make: "Marlin", model: "1895", thread: "11/16x24", cal: ".45-70 Government", bore: 0.458, rail: true, src: "ptM1895Sbl",
    own: { barrel: "Marlin builds the 1895 SBL only with its 19.1-inch cold-hammer-forged stainless barrel, threaded 11/16-24, so the barrel's length comes with the model." } },
  "marlin-model-336-dark-series": { make: "Marlin", model: "336", thread: "5/8x24", cal: ".30-30 Winchester", bore: 0.308, rail: true, src: "ptM336Dark",
    own: { barrel: "Marlin builds the 336 Dark Series only with its 16.17-inch cold-hammer-forged barrel, threaded 5/8-24, so the barrel's length comes with the model." } },
  "henry-big-boy-x-model-45colt": { make: "Henry", model: "Big Boy", thread: "5/8x24", cal: ".45 Colt", bore: 0.452, rail: false, src: "ptHenryX",
    own: { barrel: "Henry builds the Big Boy X Model only with its 17.4-inch round blued barrel, threaded 5/8x24, so the barrel's length comes with the model." } }
};
var GSX_PARTS_LV_THREAD = { "11/16x24": "11/16-24", "5/8x24": "5/8-24" };
// why a part does not fit a lever gun read so far, or null (gsxPartsNo)
function gsxPartsLever(build, slotId, o, fa, rq, gun) {
  var L = GSX_PARTS_LEVER[fa.id]; if (!L) return null;
  var p = o.p || {}, nm = o.name || "";
  if (slotId === "muzzle") {
    var can = gsxPartsIsCan(o);
    if (can && p.gsxMaxBore && L.bore > p.gsxMaxBore + 0.001) return { text: (p.gsxRated || "Made for smaller calibers.") + " The " + gun + " fires " + L.cal + ", a wider bullet than its bore is made for.", src: [p.gsxRatedSrc || L.src, L.src] };
    var th = p.gsxThread || (rq.indexOf("thread.11/16x24") >= 0 ? "11/16x24" : null);
    if (th && L.thread && th !== L.thread) return { text: (can ? "Ships with a mount for " : "Threaded ") + GSX_PARTS_LV_THREAD[th] + ". The " + gun + "'s barrel is threaded " + GSX_PARTS_LV_THREAD[L.thread] + ".", src: [L.src] };
    return null;
  }
  if (slotId === "cuff") return p.gsxCal && p.gsxCal !== L.cal ? { text: (p.gsxCalText || "Made for " + p.gsxCal + ".") + " The " + gun + " fires " + L.cal + ".", src: [p.gsxCalSrc || L.src] } : null;
  if (slotId === "optic") {
    if (build.picks && build.picks.rail) return null;
    return { text: L.rail ? "Sits on the Picatinny rail " + L.make + " ships on the " + gun + ": put the rail back first." : "The " + gun + "'s receiver is drilled and tapped for a scope mount, so an optic needs a mount there first.", src: [L.src] };
  }
  if (p.gsxMake && (p.gsxMake !== L.make || (p.gsxModel && p.gsxModel !== L.model))) return { text: (p.gsxMakeText || "Made for " + p.gsxMake + " rifles.") + " The " + gun + " is not one of them.", src: p.gsxMakeSrc ? [p.gsxMakeSrc, "ptHenryRsmpOp"] : [L.src] };
  if (/^lx-xs-lever-rail-(1895|336)$/.test(o.id)) {
    var xs = /1895$/.test(o.id) ? "1895" : "336";
    if (L.make === "Marlin" && L.model === xs) return null;
    return { text: "XS Sights lists this mount for the Marlin " + (xs === "1895" ? "1895 (.45-70, .450 and .444)" : "336 and 308MX") + (L.make === "Marlin" ? " and sells a different one for the " + L.model : ", not for " + L.make + " rifles") + ".", src: ["ptXsRail"] };
  }
  if (o.id === "lv-fe-mi") return L.make === "Marlin" ? null : { text: "Midwest Industries lists this handguard for Marlin's 1895, 1894 and 336 with a forward handguard cap, not for " + L.make + " rifles.", src: ["ptMiHg"] };
  if (o.id === "lx-midwest-1895-sight-system") return L.make === "Marlin" && L.model === "1895" ? null : { text: "Midwest Industries makes it for Marlin 1895 rifles with a forward handguard cap" + (L.make === "Marlin" ? ", not the " + L.model : ", not for " + L.make + " rifles") + ".", src: ["ptMiSight"] };
  if (/^(barrel|receiver|lever|forend|stock|rail)$/.test(slotId)) {
    var named = /\b1895\b/.test(nm) ? "1895" : /\b336\b/.test(nm) ? "336" : /\b1894\b/.test(nm) ? "1894" : null;
    if ((o.brand === "Marlin" || /\bMarlin\b/.test(nm) || named) && L.make !== "Marlin") return { text: "A part made for Marlin's rifles" + (named ? " (the " + named + ")" : "") + ". Ranger Point Precision, which makes Marlin parts, says they are not universal even across Marlin's own models; the " + gun + " is a " + L.make + ".", src: ["ptRppGuide", L.src] };
    if (named && L.make === "Marlin" && named !== L.model) return { text: "Made for the Marlin " + named + ". Ranger Point Precision, which makes Marlin parts, says they are not universal across models: fit depends on receiver size, caliber, grip style and production era.", src: ["ptRppGuide"] };
  }
  var w = L.own && L.own[slotId];
  return w ? { text: w, src: [L.src] } : null;
}
// ---- rimfire (12-21): the three featured rimfire rifles, by catalog id. The base app lists every rimfire part for the
// Ruger 10/22 (each "requires" ruger.1022) and sorts stocks, magazines, triggers and bolt handles by receiver with tags
// ("semi", "takedown", "bolt"), so on a bolt-action it offered CZ's magazines to Ruger's Precision Rimfire, which takes
// 10/22 magazines (Ruger: it "Accepts all 10/22 magazines"), and refused the 10/22 magazines. Here: the magazines each
// rifle takes (mag), the CZ's 11 mm dovetail (an optic needs a rail or dovetail rings first), and what each maker
// builds into the rifle (own: a part listed for the 10/22 has nothing to attach to there); the receiver (action) is
// never swapped on these rifles, as it is the serialized firearm. A part made for one maker's
// model (p.gsxMake / gsxModel: EGW's CZ 457 rail) is judged on every rimfire rifle.
var GSX_PARTS_RIMFIRE = {
  "ruger-1022-cf-takedown-32034": { make: "Ruger", model: "10/22", mag: "1022", src: "ptR32034" },
  "ruger-precision-rimfire": { make: "Ruger", model: "Precision Rimfire", mag: "1022", src: "ptRpr", own: {
    stock: "The Precision Rimfire is built on Ruger's own molded glass-filled nylon chassis, with its Quick-Fit buttstock and a 15-inch free-float M-LOK handguard, so a stock listed for the Ruger 10/22 has nothing to attach to.",
    barrel: "Ruger builds the Precision Rimfire with its own 18-inch barrel, cold hammer-forged from 1137 alloy steel and threaded 1/2-28; the barrels listed here are made for the Ruger 10/22." } },
  "cz-457-varmint-mtr": { make: "CZ", model: "457", mag: "cz", dovetail: true, src: "ptCzMtr", own: {
    stock: { text: "The 457's action sits in stocks made for it: CZ's compatibility chart lists its own 457 stocks and the barrels each one takes. The stocks listed here are made for the Ruger 10/22.", src: ["ptCzChart", "ptCzMtr"] },
    barrel: { text: "CZ makes the 457's barrels so the owner can swap them, between CZ 457 barrels and calibers (CZ's compatibility chart lists them). The barrels listed here are made for the Ruger 10/22.", src: ["ptCzMtr", "ptCzChart"] } } }
};
// a CZ rimfire magazine (the base app's CZ 457 magazines), against the 10/22's rotary and BX magazines
function gsxRfCzMag(o) { return !!o && (o.brand === "CZ" || /^cz/.test(o.p && o.p.style || "")); }
// Ruger's Precision Rimfire is a bolt action that takes 10/22 magazines: the base app's receiver check (its blocked and
// reconcile functions, hooked in owner2_hooks.py) lets a 10/22 magazine stay on it.
function gsxRfMagOk(build, slotId, o) {
  try {
    if (slotId !== "magazine" || !build || !o || !(o.tags || []).includes("semi") || gsxRfCzMag(o)) return false;
    var L = GSX_PARTS_RIMFIRE[build.firearmId];
    return !!L && L.mag === "1022";
  } catch (e) { return false; }
}
// why a part does not fit a rimfire rifle, or null (gsxPartsNo)
function gsxPartsRimfire(build, slotId, o, fa, gun, def) {
  var p = o.p || {}, L = GSX_PARTS_RIMFIRE[fa.id];
  if (p.gsxMake) {
    var make = L ? L.make : fa.brand, model = L ? L.model : (fa.family || fa.model || "");
    if (make !== p.gsxMake || (p.gsxModel && String(model).indexOf(p.gsxModel) < 0))
      return { text: (p.gsxMakeText || "Made for " + p.gsxMake + " rifles.") + " The " + gun + " is not one of them.", src: [p.gsxMakeSrc || (L ? L.src : "")].filter(Boolean) };
  }
  if (!L) return null;
  // the receiver carries the serial number: it is the firearm, so another receiver makes it another rifle
  if (slotId === "action") return { text: "The receiver is the part that carries the serial number, the firearm itself, so the " + gun + " keeps its own.", src: [L.src] };
  if (slotId === "magazine") {
    var cz = gsxRfCzMag(o);
    if (L.mag === "1022" && cz) return { text: "A CZ 457 magazine. The " + gun + " takes Ruger 10/22 magazines" + (fa.id === "ruger-precision-rimfire" ? ": Ruger says it accepts all of them." : "."), src: [L.src] };
    if (L.mag === "cz" && !cz) return { text: "A magazine for the Ruger 10/22. The " + gun + " takes CZ's own 457 magazines (a reviewer found CZ 455 magazines work too).", src: ["ptStMtr"] };
    return null;
  }
  if (slotId === "optic" && L.dovetail) {
    var ro = null, pick = build.picks && build.picks.rail;
    try { var rs = def && def.slots.find(function (x) { return x.id === "rail"; }); ro = rs && pick ? rs.options.find(function (x) { return x.id === pick; }) : null; } catch (e) {}
    if (ro && ro.p && ro.p.gsxDovetail && gsxPartsReq(o).indexOf("picatinny") >= 0)
      return { text: "Mounts on a Picatinny rail. The " + gun + "'s receiver has an 11 mm dovetail and is drilled and tapped, so it needs a rail made for the 457 (or 11 mm dovetail rings) first.", src: ["ptStMtr", "ptEgw457"] };
    return null;
  }
  var w = L.own && L.own[slotId];
  return w ? (typeof w === "string" ? { text: w, src: [L.src] } : { text: w.text, src: w.src }) : null;
}
// ---- break-action shotguns (12-21). Only the featured over/unders, and the choke tubes and dot copied for them, are
// judged. ck: the choke system in the gun's barrels ("plus" Browning Invector-Plus, "ds" Invector-DS, "fixed" chokes
// bored into the barrels). Browning: none of its choke tube systems are interchangeable, Invector-DS tubes fit only
// barrels marked Invector-DS, and its Midas Grade extended tubes fit 12 gauge Invector-Plus only. A tube copied for
// the builds names its system (p.gsxCk); the base list's tubes name none, so on a featured Browning they get a "check"
// verdict. rail: Stoeger fits Picatinny rails for an optic, so a dot sits on one on its own Picatinny mount (p.gsxPic).
// lens: the barrel lengths the maker lists for the model (12 gauge); a side-by-side set never goes on an over/under.
// own: what a featured gun keeps (slot: text).
var GSX_PARTS_BREAK = {
  "browning-citori-cxs": { ck: "plus", src: "ptBrCxs", lens: [28, 30, 32], short: "Citori CXS White", lensTxt: "Browning lists the Citori CXS White in 12 gauge with 28-, 30- and 32-inch barrels." },
  "browning-citori-725-feather": { ck: "ds", src: "ptBr725", lens: [26, 28], short: "725 Feather", lensTxt: "Browning lists the Citori 725 Feather in 12 gauge with 26- and 28-inch barrels." },
  "stoeger-double-defense-over-under": { ck: "fixed", src: "ptStDd", rail: true, own: {
    barrels: "Stoeger makes the Double Defense over/under with 20-inch barrels only, with fixed Improved Cylinder chokes; a barrel set is fitted to its receiver at the factory.",
    stock: "Stoeger lists the Double Defense with its black synthetic stock (a 14 1/2-inch length of pull); the stocks on this list are other over/unders' stocks.",
    forend: "The Double Defense keeps Stoeger's black synthetic forend; the forends on this list are other over/unders' forends." } }
};
var GSX_PARTS_CK = { plus: "Invector-Plus", ds: "Invector-DS" };
// why a part does not fit a break-action shotgun, or null (gsxPartsNo); check: true asks the owner to check it
function gsxPartsBreak(build, slotId, o, fa, gun) {
  var L = GSX_PARTS_BREAK[fa.id], p = o.p || {};
  if (slotId === "chokes") {
    if (L && L.ck === "fixed") return { text: "Stoeger lists fixed Improved Cylinder chokes in both barrels of the " + gun + ": they are bored into the barrels, so there is no thread for a tube.", src: [L.src] };
    var sys = p.gsxCk;
    if (sys) {
      var nm = GSX_PARTS_CK[sys], tsrc = sys === "plus" ? "ptBrMidas" : "ptBrDsx";
      // the system the gun's barrels take: a documented fit (Browning's page for the tubes, and the gun's own page)
      if (L && L.ck) return L.ck === sys ? { ok: true, head: "Fits: the gun's choke system", text: "A Browning " + nm + " tube: the " + gun + "'s barrels take " + nm + " tubes.", src: [tsrc, L.src] } : { text: "A Browning " + nm + " tube. The " + gun + "'s barrels take " + GSX_PARTS_CK[L.ck] + " tubes, and Browning says none of its choke tube systems are interchangeable.", src: [tsrc, "ptBrCkFaq", L.src] };
      if (fa.brand === "Browning") return { check: true, head: "Check fit: Browning's choke systems don't swap", tag: "Check the barrel marking",
        text: "A Browning " + nm + " tube. Browning makes barrels for Invector-Plus, Invector-DS and Standard Invector tubes, and says none of its choke tube systems are interchangeable: the system is marked on the barrels.", src: ["ptBrCkFaq", tsrc] };
      return { text: "Browning makes this tube for its own " + nm + " barrels only. The " + gun + " is a " + fa.brand + ".", src: [tsrc] };
    }
    if (L && L.ck) return { check: true, head: "Check fit: no choke system named", tag: "Choke system not named",
      text: "This listing names no choke system. The " + gun + " takes Browning " + GSX_PARTS_CK[L.ck] + " tubes, and Browning says none of its choke tube systems are interchangeable.", src: ["ptBrCkFaq", L.src] };
    return null;
  }
  if (slotId === "optic") {
    if (L && L.rail) return p.gsxPic ? { ok: true, head: "Fits: on the gun's Picatinny rail", text: "This dot comes on its own Picatinny mount, and Stoeger fits the " + gun + " with Picatinny rails for an optic.", src: ["ptBrFf3", L.src] } : { check: true, head: "Check fit: needs a Picatinny mount", tag: "Needs a Picatinny mount",
      text: "Stoeger fits the " + gun + " with Picatinny rails for an optic. A dot made for a pistol slide needs a Picatinny mount first, and this listing doesn't include one.", src: [L.src] };
    if (p.gsxPic) return { check: true, head: "Check fit: needs a Picatinny rail", tag: "Needs a Picatinny rail",
      text: "This dot comes on a Picatinny mount: check that the " + gun + " has a Picatinny rail, or needs a rib mount with one first (not part of this listing).", src: ["ptBrFf3"] };
    return null;
  }
  if (slotId === "barrels" && L && !(L.own && L.own.barrels)) {
    if (p.layout === "sxs") return { text: "A side-by-side barrel set, which comes on its own receiver. The " + gun + " is an over/under.", src: [L.src] };
    if (L.lens && p.len && L.lens.indexOf(p.len) < 0) return { text: L.lensTxt + " There is no " + p.len + "-inch " + L.short + ".", src: [L.src] };
  }
  var w = L && L.own && L.own[slotId];
  return w ? { text: w, src: [L.src] } : null;
}
// The drawn parts of a break-action shotgun named for what the build carries (hookpost on the base assemble, zbt, in
// hooks.py): a tube's constrictions (p.gsxCkNames, under or right barrel first), fixed chokes bored into the barrels
// (p.gsxFixed), a trigger that describes itself (p.gsxTrig), and on a gun with Picatinny rails (GSX_PARTS_BREAK rail)
// the rail under the dot instead of a plate clamped to the rib.
function gsxBaAssemble(res, build) {
  try { gsxC7Post(res, build); } catch (e) { gsxRErr("gsxC7Post", e); }
  try {
    if (!res || !res.parts || !build || !build.picks) return null;
    var def = gsxPlatDef("breakaction"); if (!def) return null;
    var opt = function (sid) { var s = def.slots.find(function (x) { return x.id === sid; }), id = build.picks[sid]; return s && id ? s.options.find(function (x) { return x.id === id; }) || null : null; };
    var ck = opt("chokes"), cp = ck && ck.p || {}, tr = opt("trigger"), tp = tr && tr.p || {};
    var fa = build.firearmId && typeof cr === "function" ? cr(build.firearmId) : null, L = fa ? GSX_PARTS_BREAK[fa.id] : null;
    res.parts.forEach(function (p) {
      var m = /^choke-(under|over|right|left)$/.exec(p.key || "");
      if (m && (cp.gsxCkNames || cp.gsxFixed)) {
        var k = m[1] === "under" || m[1] === "right" ? 0 : 1, nm = cp.gsxCkNames ? cp.gsxCkNames[k] : "Improved Cylinder";
        if (cp.gsxFixed) { p.name = "Fixed choke (" + m[1] + ")"; p.blurb = nm + " choke bored into the " + m[1] + " barrel itself: there is no tube to unscrew or change."; }
        else p.blurb = nm + " tube in the " + m[1] + " barrel: the constriction that sets how tight the pattern holds.";
      }
      if (p.key === "trigger" && tp.gsxTrig) p.blurb = tp.gsxTrig;
      if (p.key === "optic-plate" && L && L.rail) { p.name = "Top Picatinny rail"; p.blurb = "Stoeger's Picatinny rail on top of the " + fa.model + ", where an optic goes: the dot clamps to it on a Picatinny mount."; }
    });
  } catch (e) {}
  return null;
}
// ---- classic semi-automatics (12-21): the M1A, Ruger's Mini-14 and Mini Thirty, the M1 Carbine and others share one
// platform "in the M1A tradition", whose parts are M1A / M14 parts. Only the featured rifles are judged. own: what a
// featured rifle keeps (slot: text). thread: the barrel's muzzle thread is not 5/8x24 (Springfield's own blog), so the
// list's 5/8x24 devices do not fit. saMount: Springfield's store says its 4th Gen aluminum mount is "Not recommended
// for SOCOM & TANKER models", while the author of Springfield's own mounting guide uses its aluminum mount on his
// SOCOM 16: a "check" verdict (UNVERIFIED with the reason), not "Does not fit", and the quick rows keep it.
var GSX_PARTS_CLASSIC = {
  "springfield-armory-m1a-socom-16": { src: "ptSaSocom", saMount: true, thread: true },
  "ruger-mini-14-ranch-5817": { src: "ptMini5817", own: {
    stock: "Ruger fits the Mini-14 Ranch with its own black synthetic stock; the stocks on this list are M1A-pattern stocks.",
    barrel: "Ruger's 18.5-inch cold-hammer-forged barrel with a 1:9 twist is part of the Mini-14; the barrels on this list are M1A barrels.",
    muzzle: "Ruger's spec sheet for the 5817 lists no muzzle thread, so a muzzle device or suppressor has nothing to attach to.",
    handguard: "The Mini-14 keeps Ruger's own handguard; the handguards and forward rail on this list are made for the M1A.",
    magazine: "The Mini-14 takes Ruger's Mini-14 magazines (two 20-round magazines come with this one); the magazines on this list are M1A / M14 magazines.",
    trigger: "The Mini-14 keeps Ruger's own trigger group; the trigger groups on this list are M1A ones.",
    sights: "Ruger's protected blade front and adjustable ghost ring rear are part of the Mini-14; the sights on this list are M1A sights.",
    opticMount: "The Mini-14's receiver has Ruger's integral scope mounts, for the rings in the box, and is drilled and tapped for the Picatinny rail in the box; the mounts on this list clamp to an M1A / M14 receiver." } }
};
// why a part does not fit a classic semi-automatic, or null (gsxPartsNo); check: true asks the owner to check it
function gsxPartsClassic(build, slotId, o, fa, gun, rq) {
  var L = GSX_PARTS_CLASSIC[fa.id]; if (!L) return null;
  if (slotId === "opticMount" && L.saMount && o.id === "cl-om-sa")
    return { check: true, head: "Check fit: Springfield doesn't recommend it for the SOCOM 16", tag: "Sources disagree",
      text: "Springfield's store lists its 4th Gen aluminum scope mount as \"Not recommended for SOCOM & TANKER models\", though the author of Springfield's own M1A mounting guide uses its aluminum mount on his SOCOM 16. The " + gun + " already has a forward scout-style Picatinny rail for an optic.", src: ["ptSaMount", "ptSaGuide", "ptSaSocom"] };
  if (slotId === "muzzle" && L.thread && rq.indexOf("thread.5/8x24") >= 0)
    return { text: (gsxPartsIsCan(o) ? "A suppressor for 5/8x24 threads. " : "Threaded 5/8x24. ") + "Springfield's own blog, fitting a suppressor to the SOCOM 16 CQB (the same 16.25-inch barrel and short gas system), found its muzzle threads are not standard 5/8x24 and used an adapter made for the rifle, held by a set screw, with an adjustable gas plug.", src: ["ptSaCqbSup", "ptSaSocom"] };
  var w = L.own && L.own[slotId];
  return w ? { text: w, src: [L.src] } : null;
}
function gsxPartsIsCan(o) { return !!o && ((o.regulatory || []).indexOf("nfa.suppressor") >= 0 || /^(suppressor|can)/.test(o.p && o.p.style || "")); }

// ---- revolvers (12-21): the featured Colt Python, S&W 642 and Ruger Super Blackhawk, by catalog id. The platform
// offered every revolver's barrel and cylinder on each, so the Python's barrel-length buttons were Smith & Wesson 686
// barrels and its cylinder buttons S&W's six and seven-shot cylinders. A revolver's barrel length comes with the model
// (the makers sell each length as its own model) and its cylinder is the maker's own (Ruger fits replacement cylinders
// at the factory), so own: the factory barrel and cylinder are the only ones offered there.
(function () {
  var D = "2026-12-21";
  var M = function (u, pub, t) { return gsxFitS(u, pub, "manufacturer", t, D); };
  Object.assign(GSX_FIT_SRC, {
    ptColtPy: M("https://www.colt.com/detail-page/colt-python-425", "Colt", "Python: offered with 3, 4.25, 5, 6 and 8-inch barrels and as the 2.5-inch Classic Python; a vented barrel with a full-length lug; a polished stainless steel frame"),
    ptSw642: M("https://shop.smith-wesson.com/j-frame-103810/", "Smith & Wesson", "Model 642 No Internal Lock, 103810: 1.88-inch barrel, five shots, small (J) frame, aluminum frame, stainless steel barrel and cylinder, rated for continuous +P use"),
    ptRgSbh: M("https://www.ruger.com/products/newModelSuperBlackhawkStandard/models.html", "Ruger", "New Model Super Blackhawk models: 0802 and 0804 with 7.50-inch barrels, 0806 and 0807 with 10.50-inch, 0810 and 0811 with 5.50-inch, 0813 and 0814 with 4.62-inch; all .44 Rem Mag, six shots"),
    ptRgFit: M("https://ruger.com/service/partsService.html", "Ruger", "Parts and service: Ruger fits new cylinders to single and double-action revolvers, $50 per cylinder; parts restricted to factory installation are not sold"),
    // hammer-fired pistols (read 2026-12-21)
    ptBerM9a4: M("https://www.beretta.com/en-us/m9a4-full-size/", "Beretta", "M9A4 Full Size (FA0060): universal decock-only (G) slide with integral optic cuts and blanking covers, five optic plate styles sold separately; Vertec frame; 3-slot Picatinny rail; 15 or 18-round magazines"),
    ptMgwM9a4: M("https://www.midwestgunworks.com/page/mgwi/prod/js92m9a4gm", "Midwest Gun Works", "Beretta M9A4 G (JS92M9A4GM): 5.1-inch barrel threaded 1/2x28, 18 rounds, three magazines, proprietary slide cut with a blank plate"),
    ptBer90Models: M("https://www.beretta.com/en-us/product/beretta-90-series-rdo-plate--trijicon-pattern-EUS03052", "Beretta", "90 Series optic plate kit (EUS03052): names the 92X Centurion, 92GTS, 92X Compact, M9A4 Centurion, 92X RDO Full Size, M9A4, M9A4 Compact, 92X Performance and 92XI, each its own model"),
    ptCzS2Series: M("https://www.czfirearms.com/en-us/products/pistols/cz-shadow-2-series", "CZ", "CZ Shadow 2 series: the Shadow 2 OR, Shadow 2 Compact, Shadow 2 Carry and Shadow 2 Orange OR are separate models"),
    ptBrS2or: M("https://www.brownells.com/guns/handguns/semi-auto-handguns/shadow-2-optic-ready-9mm-191-4.89/", "Brownells", "CZ Shadow 2 Optic Ready (91251): 4.89-inch cold-hammer-forged barrel, blued, not threaded"),
    ptCzP09c: M("https://www.czfirearms.com/en-us/products/pistols/cz-p-09-nocturne-series/cz-p-09-c-nocturne", "CZ", "CZ P-09 C Nocturne: hammer-fired, DA/SA, optics-ready compact; the SR models are the series' suppressor-ready versions"),
    ptBrP09c: M("https://www.brownells.com/guns/handguns/semi-auto-handguns/p-09-c-nocturne-9mm-luger-semi-auto-handgun/", "Brownells", "CZ P-09 C Nocturne (91660): 3.74-inch cold-hammer-forged barrel; optics-ready interface for Shield RMS and Holosun K footprints without a plate")
  });
})();
// ---- bolt-action rifles (read 2026-12-21; MDT's ACC Elite page is a copy stored 12-20)
(function () {
  var M = function (u, pub, t, d) { return gsxFitS(u, pub, "manufacturer", t, d || "2026-12-21"); };
  Object.assign(GSX_FIT_SRC, {
    ptRugRpr: M("https://www.ruger.com/products/precisionRifle/specSheets/18095.html", "Ruger", "Ruger Precision Rifle, 6.5 Creedmoor (18095, $2,209): folding, adjustable stock; aluminium lower holding the magazine well, with a multi-magazine interface for AICS and M110/SR-25/DPMS/Magpul-style magazines (two 10-round Magpul PMAGs included); Ruger Marksman Adjustable trigger, 2.25 to 5 lb; 24-inch heavy-contour barrel, .850 inch at the muzzle, 5/8-24, 1:8, with a Ruger Precision Rifle muzzle brake; oversized bolt handle threaded 5/16-24"),
    ptMgHunter700: M("https://magpul.com/hunter-700-stock-remington-700-short-action.html", "Magpul", "Hunter 700 stock, MAG495 ($269.95): compatible with standard Remington 700 pattern short actions with stock Remington hinged floorplates, right-hand receivers only; detachable AICS magazines need Magpul's Bolt Action Magazine Well 700, sold separately"),
    ptMgWell700: M("https://magpul.com/bolt-action-magazine-well-hunter-700-stock.html", "Magpul", "Bolt Action Magazine Well for the Hunter 700 stock (MAG497, $69.95), with one PMAG 5 7.62 AC", "2026-12-20"),
    ptMdtAcc: M("https://mdttac.com/products/acc-elite-chassis-system", "MDT", "ACC Elite chassis system: separate versions for the Remington 700 short action (Remington, Bergara and Weatherby 307 models, \"All Remington 700 SA Clones\"), the Remington 700 long action, the Tikka T3x, Savage short actions and the Ruger American", "2026-12-20"),
    ptMdtXrs: M("https://mdttac.com/products/xrs-chassis-system", "MDT", "XRS chassis system ($599.99 short action): separate versions for the Remington 700 short and long actions, Savage short and long actions, the Savage Axis, the Tikka T3x, the Tikka T1x, the CZ 455 and 457, the Ruger American short and long actions, and the Howa 1500 / Weatherby Vanguard short and long actions"),
    ptTimHit700: M("https://timneytriggers.com/remington-700-hit-trigger/", "Timney", "HIT trigger ($249.99): \"a dedicated Remington Model 700 trigger\"; Timney sells its triggers for Tikka, Savage, Howa, Browning, Sako, Ruger and Winchester rifles under each maker's name"),
    ptTimRuger: M("https://timneytriggers.com/brands/ruger/", "Timney", "Triggers for Ruger rifles: separate ones for the Ruger American Gen I and Gen II centerfire, the centerfire Ruger Precision Rifle ($274.99) and the M77 MKII"),
    ptTimW70: M("https://timneytriggers.com/winchester/", "Timney", "Triggers for Winchester rifles: two made for the Winchester Model 70"),
    ptTimXbolt: M("https://timneytriggers.com/browning/", "Timney", "Triggers for Browning rifles: one made for the Browning X-Bolt ($174.99)"),
    ptTimTikka: M("https://timneytriggers.com/tikka/", "Timney", "Triggers for Tikka rifles: one made for the Tikka T3 ($199.99)")
  });
})();
var GSX_PARTS_RV = {
  "colt-python-4-25": { own: {
    barrel: { text: "Colt makes the Python with a 3, 4.25, 5, 6 or 8-inch barrel, each its own model, so the barrel's length comes with the model.", src: ["ptColtPy"] },
    cylinder: { text: "Colt builds the Python with its own six-shot stainless cylinder, so a cylinder made for another revolver does not fit it.", src: ["ptColtPy"] } } },
  "smith-wesson-642-no-lock": { own: {
    barrel: { text: "Smith & Wesson builds this 642 with a 1.88-inch barrel, so the barrel's length comes with the model.", src: ["ptSw642"] },
    cylinder: { text: "Smith & Wesson builds the 642 with its own five-shot stainless steel cylinder, rated for continuous +P use, so a cylinder made for another revolver does not fit it.", src: ["ptSw642"] } } },
  "ruger-super-blackhawk": { own: {
    barrel: { text: "Ruger sells the Super Blackhawk with a 4.62, 5.5, 7.5 or 10.5-inch barrel, each its own model (this is the 7.5-inch 0802), so the barrel's length comes with the model.", src: ["ptRgSbh"] },
    cylinder: { text: "The Super Blackhawk's unfluted six-shot cylinder is Ruger's own, and Ruger fits replacement cylinders at the factory, so a cylinder made for another revolver does not fit it.", src: ["ptRgSbh", "ptRgFit"] } } }
};
// Hammer-fired pistols with a featured build keep the slide and barrel they are sold with: the maker sells each length
// as its own model. The slides stay the platform's own (hf-sl-optic, hf-sl-long-optic: the optic fit in real_fit_hf.js
// reads them); the barrels are factory copies (real_home_builds.js).
var GSX_PARTS_HF = {
  "beretta-m9a4-full-size": { own: {
    slide: { text: "Beretta builds the M9A4 Full Size around this optics-ready slide. A 92 with another slide is another model (the M9A4 Centurion and Compact, the 92X Performance), so the slide comes with the model.", src: ["ptBerM9a4", "ptBer90Models"] },
    barrel: { text: "The M9A4 Full Size comes with a 5.1-inch barrel threaded 1/2x28. Beretta's other barrel lengths come on other models, so the barrel comes with the model.", src: ["ptMgwM9a4", "ptBer90Models"] } } },
  "cz-shadow-2-optics-ready": { own: {
    slide: { text: "CZ builds the Shadow 2 OR with this optics-ready slide. The Shadow 2 Compact and Carry are other models, so the slide comes with the model.", src: ["ptCzS2Series"] },
    barrel: { text: "The Shadow 2 OR comes with a 4.89-inch cold-hammer-forged barrel, not threaded. CZ's other Shadow 2 lengths are other models, so the barrel comes with the model.", src: ["ptBrS2or", "ptCzS2Series"] } } },
  "cz-p-09-c-nocturne": { own: {
    slide: { text: "CZ builds the P-09 C Nocturne with this slide, cut for Shield RMS and Holosun K red dots with no plate. A longer slide belongs to another model, so the slide comes with the model.", src: ["ptBrP09c", "ptCzP09c"] },
    barrel: { text: "The P-09 C Nocturne comes with a 3.74-inch barrel, not threaded. CZ's threaded barrels come on the SR models, so the barrel comes with the model.", src: ["ptBrP09c", "ptCzP09c"] } } }
};
function gsxPartsHf(build, slotId, o, fa, gun) {
  var V = GSX_PARTS_HF[fa.id], w = V && V.own ? V.own[slotId] : null;
  return w ? { text: w.text, src: w.src } : null;
}
function gsxPartsRv(build, slotId, o, fa, gun) {
  var V = GSX_PARTS_RV[fa.id], w = V && V.own ? V.own[slotId] : null;
  return w ? { text: w.text, src: w.src } : null;
}

// ---------- bolt-action rifles (2026-12-21)
// The base app models every bolt rifle as a Remington 700 short action (all its bolt parts "require" one), so stocks,
// chassis, bottom metal, triggers and a barrel their makers name for the Remington 700 were offered on every bolt
// rifle. They don't fit a rifle built on another action: MDT makes its chassis in separate versions for the Remington
// 700, the Tikka T3x, Savage's actions, the Savage Axis, the Ruger American and the Howa 1500 / Weatherby Vanguard, and
// Timney sells "a dedicated Remington Model 700 trigger" next to triggers made for Tikka, Savage, Howa, Browning, Sako,
// Ruger and Winchester rifles. Rifles on Remington 700-pattern actions (Remington's, Bergara's B-14, Weatherby's 307,
// Springfield's Model 2020, Christensen's...) are not judged, except that short-action stocks and bottom metal don't
// fit the long-action Waypoints. Other makers' rifles that no list read here covers get a "check" verdict. The Ruger
// Precision Rifle's aluminium lower holds its magazine well and its folding stock: it keeps its own stock, takes no
// bottom metal and feeds only from detachable magazines. Magpul's magazine well goes only in Magpul's Hunter 700 stock.
// The part's own source, if one was read ("" when only its name says Remington 700)
var GSX_PARTS_R700 = {
  stock: { "ba-st-hunter": "ptMgHunter700", "bx-mdt-acc-elite-sa": "ptMdtAcc", "bx-mdt-xrs-sa": "ptMdtXrs", "bx-mdt-lss-gen3-tactical-sa": "", "bx-mdt-lss-gen3-competitor-sa": "",
    "bx-magpul-pro700-sa": "", "bx-grayboe-renegade-sa": "", "bx-grayboe-eagle-pro-sa": "", "bx-grayboe-outlander-sa": "", "bx-manners-mcs-t-sa": "" },
  bottomMetal: { "bx-hawkins-m5-sa": "", "bx-mdt-badger-m5-sa": "", "fx-bm-magpul-well700": "ptMgWell700" },
  trigger: { "bx-timney-hit-700": "ptTimHit700", "bx-geissele-super-700": "", "bx-jewell-hvr": "" },
  barrel: { "bx-eabco-accuracy-65cm": "" }
};
var GSX_PARTS_R700_KIND = { stock: "a stock or chassis inletted for the 700", bottomMetal: "bottom metal made for the 700", trigger: "a trigger made for the 700", barrel: "a barrel threaded for the 700's receiver" };
// rifles on other makers' actions: [firearm id, the action in words, sources for stocks and bottom metal, for triggers and barrels]
var GSX_PARTS_BOLT_FAM = [
  [/^tikka-t3x-/, "Tikka's T3x action", ["ptMdtXrs", "ptMdtAcc"], ["ptTimTikka", "ptTimHit700"]],
  [/^savage-110-/, "Savage's 110 action", ["ptMdtXrs", "ptMdtAcc"], ["ptMdtXrs", "ptTimHit700"]],
  [/^savage-arms-axis-/, "Savage's Axis action", ["ptMdtXrs"], ["ptMdtXrs", "ptTimHit700"]],
  [/^ruger-american-/, "Ruger's American action", ["ptMdtXrs", "ptMdtAcc"], ["ptTimRuger"]],
  [/^howa-1500$/, "the Howa 1500 action", ["ptMdtXrs"], ["ptMdtXrs", "ptTimHit700"]],
  [/^weatherby-vanguard/, "the Howa 1500's action", ["ptMdtXrs"], ["ptMdtXrs", "ptTimHit700"]],
  [/^winchester-model-70-/, "Winchester's Model 70 action", ["ptTimW70", "ptTimHit700"], ["ptTimW70", "ptTimHit700"]],
  [/^browning-x-bolt-/, "Browning's X-Bolt action", ["ptTimXbolt", "ptTimHit700"], ["ptTimXbolt", "ptTimHit700"]],
  [/^ruger-hawkeye$/, "Ruger's M77 action", ["ptTimRuger"], ["ptTimRuger"]],
  [/^ruger-precision-rifle$/, "Ruger's own action", ["ptRugRpr"], ["ptTimRuger"]]
];
// other makers' rifles no fit list read here covers: a Remington 700 part gets "check" there
var GSX_PARTS_BOLT_CHECK = /^(sako-|winchester-xpr|cz-600-|kimber-|remington-model-783|mossberg-|beretta-brx1|benelli-lupo|sig-sauer-cross|barrett-mrad|desert-tech-srs|accuracy-international-|savage-arms-impulse-|weatherby-mark-v|ruger-no-1)/;
// Remington 700-pattern long actions: short-action stocks and bottom metal don't fit them
var GSX_PARTS_BOLT_LA = { "springfield-model-2020-waypoint-300-win-mag": ["boSprOl"], "springfield-model-2020-waypoint-7mm-prc": ["boSprOl"] };
var GSX_PARTS_BOLT_OWN = {
  "ruger-precision-rifle": {
    stock: { text: "The Ruger Precision Rifle has no inletted stock to change: Ruger builds it on an aluminium lower that holds the magazine well, with the folding, adjustable stock on it, so stocks and chassis inletted for an action don't fit it.", src: ["ptRugRpr"] },
    bottomMetal: { text: "The Ruger Precision Rifle's magazine well is part of its aluminium lower, with Ruger's multi-magazine interface for AICS and M110/SR-25-pattern magazines, so it takes no bottom metal.", src: ["ptRugRpr"] },
    magazine: function (o) {
      return o.p && o.p.system === "bdl" ? { text: "An internal magazine. The Ruger Precision Rifle feeds only from detachable magazines in its multi-magazine interface: AICS-pattern and M110/SR-25-pattern ones.", src: ["ptRugRpr"] } : null;
    }
  }
};
function gsxPartsBolt(build, slotId, o, fa, gun) {
  var V = GSX_PARTS_BOLT_OWN[fa.id], w = V ? V[slotId] : null;
  if (typeof w === "function") w = w(o);
  if (w) return { text: w.text, src: w.src };
  var L = GSX_PARTS_R700[slotId];
  if (!L || !Object.prototype.hasOwnProperty.call(L, o.id)) return null;
  var k = L[o.id], sa = slotId === "stock" || slotId === "bottomMetal", head = "Made for the Remington 700" + (sa ? " short action" : "") + ".";
  var srcs = function (more) { var a = k ? [k] : []; (more || []).forEach(function (x) { if (a.indexOf(x) < 0) a.push(x); }); return a; };
  var F = GSX_PARTS_BOLT_FAM.find(function (f) { return f[0].test(fa.id); });
  if (F) return { text: head + " The " + gun + " is built on " + F[1] + ", not a Remington 700-pattern action, so " + GSX_PARTS_R700_KIND[slotId] + " does not fit it.", src: srcs(sa ? F[2] : F[3]) };
  if (GSX_PARTS_BOLT_CHECK.test(fa.id))
    return { check: true, head: "Check fit: made for the Remington 700", tag: "Check the action",
      text: "Made for Remington 700-pattern " + (sa ? "short actions" : "actions") + ". The " + gun + " is not on the fit lists of the makers checked here (Magpul, MDT and Timney), so check with both makers that it fits before buying.", src: srcs() };
  if (sa && GSX_PARTS_BOLT_LA[fa.id]) return { text: head + " The " + gun + " is a long action, so it takes long-action stocks and bottom metal.", src: srcs(GSX_PARTS_BOLT_LA[fa.id]) };
  if (o.id === "fx-bm-magpul-well700" && build.picks && build.picks.stock !== "ba-st-hunter")
    return { text: "Magpul makes this magazine well for its Hunter 700 stock, in place of the hinged floorplate. The build has another stock.", src: ["ptMgWell700", "ptMgHunter700"] };
  return null;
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
    if (plat !== "ak" && plat !== "shotgun" && plat !== "pcc" && plat !== "bullpup" && plat !== "lever" && plat !== "rimfire" && plat !== "classic" && plat !== "breakaction" && plat !== "revolver" && plat !== "hammer" && plat !== "bolt") return null;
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
    if (plat === "lever") return gsxPartsLever(build, slotId, o, fa, rq, gun);
    if (plat === "rimfire") return gsxPartsRimfire(build, slotId, o, fa, gun, def);
    if (plat === "classic") return gsxPartsClassic(build, slotId, o, fa, gun, rq);
    if (plat === "breakaction") return gsxPartsBreak(build, slotId, o, fa, gun);
    if (plat === "revolver") return gsxPartsRv(build, slotId, o, fa, gun);
    if (plat === "hammer") return gsxPartsHf(build, slotId, o, fa, gun);
    if (plat === "bolt") return gsxPartsBolt(build, slotId, o, fa, gun);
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
    def.id === "bullpup" ? !/^(barrel|muzzle|forend|magazine|grip|chargingHandle|trigger)$/.test(slot.id) :
    def.id === "lever" ? !/^(barrel|receiver|lever|forend|stock|rail|muzzle|optic|cuff)$/.test(slot.id) :
    def.id === "rimfire" ? !/^(action|stock|barrel|magazine|rail|optic)$/.test(slot.id) :
    def.id === "classic" ? !/^(stock|barrel|muzzle|handguard|magazine|trigger|sights|opticMount)$/.test(slot.id) :
    def.id === "breakaction" ? !/^(barrels|chokes|stock|forend|optic)$/.test(slot.id) :
    def.id === "revolver" ? !/^(barrel|cylinder)$/.test(slot.id) :
    def.id === "hammer" ? !/^(slide|barrel)$/.test(slot.id) :
    def.id === "bolt" ? !/^(stock|bottomMetal|trigger|barrel|magazine)$/.test(slot.id) : true) return null;
  var no = gsxPartsNo(build, slot.id, opt, def); if (!no) return null;
  var reasons = [{ code: no.ok ? "gsx.fit.ok" : no.check ? "gsx.fit.check" : "gsx.fit.incompatible", text: no.text, source: no.src.length ? gsxFitSrcOf(no.src[0]) : undefined }];
  no.src.slice(1).forEach(function (k) { reasons.push({ code: "gsx.fit.src", text: GSX_FIT_SRC[k] ? GSX_FIT_SRC[k].title : "", source: gsxFitSrcOf(k) }); });
  // a "check" carries its own tag: without one the list would show the long-gun rail tag "If drilled and tapped"
  // a rule can also say a part fits ({ ok: true }), with the sources that show it (12-28)
  if (no.ok) return gsxFitV("CONFIRMED", reasons, no.head || "Fits");
  return no.check ? gsxFitV("UNVERIFIED", reasons, no.head, { check: 1, tag: no.tag || "See the reason" }) : gsxFitV("INCOMPATIBLE", reasons);
}

try { if (typeof navigator !== "undefined" && navigator.webdriver) window.__gsxParts = { no: gsxPartsNo, ak: GSX_PARTS_AK, pcc: GSX_PARTS_PCC, bullpup: GSX_PARTS_BULLPUP, lever: GSX_PARTS_LEVER, rimfire: GSX_PARTS_RIMFIRE, classic: GSX_PARTS_CLASSIC, brk: GSX_PARTS_BREAK, rv: GSX_PARTS_RV, hf: GSX_PARTS_HF, bolt: GSX_PARTS_BOLT_OWN, r700: GSX_PARTS_R700, boltFam: GSX_PARTS_BOLT_FAM, magOk: gsxRfMagOk, fam: gsxPartsSgFam }; } catch (e) {}
