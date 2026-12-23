// ==========================================================================
// Where to buy: a page for exactly this part or firearm (Dominic, 2026-12-20: "when i click on some of the links it
// doesnt work. i want it to take you to a direct link to actually buy that specific part").
// What was wrong: "Shop this build" sent most parts to a seller's site search of the part's long display name (often
// no results), and many card links were makers' pages that have no buy button, a category page or a review.
// Now every part and firearm on the featured builds carries the pages below, each opened and read on GSX_BUY_DAY.
// The build cards and "Shop this build" put the first one on a button, "Buy at <seller> · <price>", and the price a
// card shows is that page's price, so a build's total is what its buttons add up to.
//
// A row is one page: [seller, url, usd, kind, what]
//   usd   the price that page listed on GSX_BUY_DAY. Where the seller was running a dated sale, its regular price.
//         A seller's everyday price under the maker's list price is that seller's price. null: the page showed none.
//   kind  ""       a page that sells the item: a licensed seller, or the maker's own store
//         "maker"  the maker's own page for it, which sends you to dealers instead of selling it there
//   what  on a card made of two items (a suppressor and its mount, a front and a rear sight): which item this page is
// A string instead of rows means "the same product as that id" (one sling listed on three platforms).
// Keys are part ids ("<id>@<platform>" where the package differs by platform, see gsxPriceKeyOf) and, for firearms,
// "fa:<firearm id>". Sellers ship firearms and suppressors to a licensed dealer, never to a door.
// Stock is not recorded: it changes by the hour and the seller's page says it better than this file can.
// Every name starts gsx/GSX_/Gsx.
// ==========================================================================

var GSX_BUY_DAY = "2026-12-20";
var GSX_BUY = {
  // ---------- AR parts
  "op-exps3": [["EOTECH", "https://www.eotechinc.com/products/eotech-hws-exps3", 859]],
  "mg-g33": [["Primary Arms", "https://www.primaryarms.com/eotech-g33-gen-iii-magnifier-w-sts-mount-black-g33-sts", 645]],
  "fx-mz-rc2-warcomp": [
    ["Silencer Shop", "https://www.silencershop.com/surefire-socom556-rc2-1.html", 1196, "", "suppressor"],
    ["SureFire", "https://www.surefire.com/warcomp-flash-hider/", 169, "", "WARCOMP mount"],
    ["Primary Arms", "https://www.primaryarms.com/surefire-socom-2-qd-sound-suppressor-socom556-rc2-bk", 1196, "", "suppressor"],
    ["SureFire", "https://www.surefire.com/socom556-rc2/", 1329, "maker", "suppressor"]],
  "fx-li-m640df": [
    ["Primary Arms", "https://www.primaryarms.com/surefire-m640df-scout-light-pro-dual-fuel-weapon-light-1500-lumens-black", 341],
    ["SureFire", "https://www.surefire.com/scout-light-pro-dual-fuel/", 379]],
  "si-mbuspro": [
    ["Magpul", "https://www.magpul.com/mbus-pro-sight-front.html", 104.95, "", "front sight"],
    ["Magpul", "https://magpul.com/mbus-pro-sight-rear.html", 124.95, "", "rear sight"]],
  "si-mbus": [
    ["Magpul", "https://magpul.com/mbus-sight-front.html", 39.95, "", "front sight"],
    ["Magpul", "https://magpul.com/mbus-sight-rear.html", 57.95, "", "rear sight"]],
  "tr-ssae": [["Brownells", "https://www.brownells.com/gun-parts/rifle-parts/rifle-triggers-parts/ssa-e-super-sem-automatic-enhanced-2-stage-trigger-for-ar-15/", 245]],
  "fg-vert": [["BCM", "https://bravocompanyusa.com/bcm-vertical-grip-mod-3-m-lok-compatible-black/", 18.95]],
  "af-sl-vcas": [["Blue Force Gear", "https://www.blueforcegear.com/vickers-sling", 49.95]],
  "sg-sl-vickers": "af-sl-vcas",
  "ba-sl-vickers": "af-sl-vcas",
  "op-acog": [["Trijicon", "https://www.trijicon.com/products/details/ta31", 1637]],
  "lg-trij-ta51": [["Palmetto State Armory", "https://palmettostatearmory.com/trijicon-acog-flattop-mount-for-mil-std-rails-black-ta51.html", 68.99]],
  "af-hg-moe-carbine": [["Magpul", "https://magpul.com/moem-lokhandguard-carbine-length-ar15-m4.html", 36.95]],
  "gx-sig-romeo5": [["SIG SAUER", "https://www.sigsauer.com/romeo5-1x20-mm.html", 139.99]],
  "li-protac": [["Primary Arms", "https://www.primaryarms.com/streamlight-protac-rail-mount-hl-x-1000-lumen-weapon-light-tapeswitch", 149.99]],
  "op-razor": [
    ["Primary Arms", "https://www.primaryarms.com/vortex-optics-razor-gen-ii-hd-e-1-6x24-riflescope-vmr-2-mrad-rzr-16009", 1499.99],
    ["Vortex", "https://vortexoptics.com/razor-hd-gen-2-e-1-6x24-riflescope.html", 2399.99, "maker"]],
  "lg-geissele-sp30": [["Palmetto State Armory", "https://palmettostatearmory.com/geissele-super-precision-30mm-05-404b-optic-mount-black.html", 335.99]],
  "ax-mz-huxwrx-flow-556k": [
    ["Silencer Shop", "https://www.silencershop.com/huxwrx-flow-556k.html", 1099],
    ["Primary Arms", "https://www.primaryarms.com/huxwrx-flow-556k-suppressor-with-qd-556-1-2x28-flash-hider-black", 1099]],
  "mag-pmag30": [["Magpul", "https://magpul.com/pmag-30-ar-m4-gen-m3.html", 15.95]],
  "fx-bbl-faxon-300blk-8-5": [["Rainier Arms", "https://www.rainierarms.com/faxon-firearms-300blk-chrome-lined-4150-5r-barrel-8-5/", 189]],
  "fx-hg-mi-crm7": [["Primary Arms", "https://www.primaryarms.com/midwest-industries-7in-m-lok-combat-rail-ar-15-handguard-black", 157.95]],
  "fx-mz-omega-asr": [
    ["Silencer Shop", "https://www.silencershop.com/silencerco-omega-36m.html", 993, "", "suppressor"],
    ["SilencerCo", "https://silencerco.com/shop/asr-flash-hider/", 94, "", "ASR flash hider"],
    ["SilencerCo", "https://silencerco.com/shop/omega-36m/", 1169, "maker", "suppressor"]],
  // the Micro T-2 as AR rifles take it: with Aimpoint's LRP mount and 39 mm spacer (200198)...
  "op-t2@ar15": [
    ["Aimpoint", "https://aimpoint.us/micro-t-2-2-moa-ar15-ready-39mm-spacer-w-lrp-mount/", 1108],
    ["KYGUNCO", "https://www.kygunco.com/product/aimpoint-200198-micro-t-2-ar-15-ready-2-moa-lrp-mount39mm-spacer", 1108]],
  // ...and on its standard low mount (200170), as it sits on a shotgun's receiver rail
  "op-t2": [
    ["KYGUNCO", "https://www.kygunco.com/product/aimpoint-200170-micro-t-2-red-dot-reflex-sight-standard-mount", 986],
    ["Primary Arms", "https://www.primaryarms.com/aimpoint-micro-t-2-red-dot-sight-with-standard-mount-2-moa-200170", 986]],
  "fx-st-b5-bravo": [["BCM", "https://bravocompanyusa.com/b5-systems-sopmod-bravo-milspec-stock-black/", 58]],
  "ax-gr-magpul-moe-k2-plus": [["Magpul", "https://magpul.com/moe-k2-plus-grip-ar15-m4.html", 24.95]],
  "ax-tr-geissele-sd3g": [["Brownells", "https://www.brownells.com/gun-parts/rifle-parts/rifle-triggers-parts/super-dynamic-triggers-for-ar-15/", 250]],
  "ch-raptor": [["Brownells", "https://www.brownells.com/gun-parts/rifle-parts/rifle-charging-handle-parts/ar-15-raptor-charging-handle-5.56", 104.95]],
  "fg-stop": [["Magpul", "https://magpul.com/m-lok-handstop-kit.html", 24.95]],
  "af-sl-ms1-padded": [["Magpul", "https://magpul.com/ms1-padded-sling.html", 79.95]],
  "gx-vortex-razor-110": [
    ["Primary Arms", "https://www.primaryarms.com/vortex-optics-razor-gen-3-1-10x24-riflescope-ebr-9-bdc-reticle", 2499.99],
    ["Vortex", "https://vortexoptics.com/vortex-razor-hd-gen-iii-1-10x24-riflescope.html", 3999.99, "maker"]],
  "lg-vortex-cm534": [["B&H Photo", "https://www.bhphotovideo.com/c/product/1224871-REG/vortex_cm_534_precision_extended_cantilever_mount.html", 199.49]],
  "bp-magpul": [["Magpul", "https://magpul.com/magpul-bipod-m-lok.html", 119.95]],
  // ---------- handgun parts
  "po-rmr": [["Trijicon", "https://www.trijicon.com/products/details/rm06-c-700672", 779]],
  "px-si-trijicon-bt-supp-glock": [["EuroOptic", "https://www.eurooptic.com/trijicon-bright-tough-3-dot-blk-outline-grn-front-org-rear-night-sight-suppresso", 101.99]],
  "pl-x300": [["SureFire", "https://surefire.com/x300u-b", 379]],
  "po-507c": [
    ["Primary Arms", "https://www.primaryarms.com/holosun-hs507c-x2-pistol-red-dot-sight-2-moa", 232.99],
    ["Holosun", "https://www.holosun.com/products/hs507c-x2", 364.69, "maker"]],
  "px-mz-radian-afterburner-ramjet": [
    ["Radian Weapons", "https://radianweapons.com/product/afterburner-ramjet-for-glock", 389.95],
    ["Primary Arms", "https://www.primaryarms.com/radian-afterburner-ramjet-intra-lok-combo-for-glock-19-gen-5-muzzle-compensator-and-fluted-barrel", 389.95]],
  "ps-supp": [["Ameriglo", "https://www.ameriglo.com/products/details/gl-429", 62]],
  "fx-pl-tlr7x": [["Primary Arms", "https://www.primaryarms.com/streamlight-tlr-7-x-usb-rechargeable-multi-fuel-weapon-light-500-lumens-black", 174.99]],
  "po-eps": [
    ["Primary Arms", "https://www.primaryarms.com/holosun-eps-carry-mrs-enclosed-pistol-sight-multiple-reticle-red-reticle", 399.99],
    ["Holosun", "https://www.holosun.com/products/eps-carry-rd-mrs", 470.58, "maker"]],
  "fx-pl-tlr7sub": [["Primary Arms", "https://www.primaryarms.com/streamlight-sub-ultra-compact-pistol-light-glock-43x-48-mos-500-lumens", 159.99]],
  "fx-pm-omega9k": [
    ["Silencer Shop", "https://www.silencershop.com/silencerco-omega-9k.html", 636, "", "suppressor"],
    ["SilencerCo", "https://silencerco.com/shop/piston/", 89, "", "piston"],
    ["SilencerCo", "https://silencerco.com/silencers/omega-k/", 749, "maker", "suppressor"]],
  "pl-tlr1": [["Primary Arms", "https://www.primaryarms.com/streamlight-tlr1-hl-weapon-light-1000-lumens", 179.99]],
  "po-acro": [["Aimpoint", "https://aimpoint.us/product/acro-p-2/", 617]],
  "fit-spr-aos-a18b": [["Springfield Armory", "https://store.springfield-armory.com/agency-optic-system-aos-mounting-plate-1911-ds-1911", 129]],
  "m19-mag-8": [["Wilson Combat", "https://wilsoncombat.com/magazine-1911-45-acp-full-size-8-round-standard-base-pad", 41.95]],
  "m19-gr-g10": [
    ["Palmetto State Armory", "https://palmettostatearmory.com/vz-grips-operator-ii-full-size-grip-fits-1911-commander-1911-government-black2.html", 71.99],
    ["VZ Grips", "https://vzgrips.com/products/vz-operator-ii-full-size-1911-grips.html", 65, "maker"]],
  "fx-hf-obsidian45": [
    ["Silencer Shop", "https://www.silencershop.com/rugged-obsidian-45.html", 727],
    ["Rugged Suppressors", "https://www.ruggedsuppressors.com/obsidian45", 930, "maker"]],
  "po-rcr": [["Trijicon", "https://www.trijicon.com/products/details/rcr1-c-3300001", 1019]],
  "rv-egw-sw-rmr": [
    ["EGW", "https://egwguns.com/trijicon-rmr-sro-holosun-407c-507c-mount-for-s-w-revolver", 49.99],
    ["Brownells", "https://www.brownells.com/optics/rings-mounts/scope-bases/sw-revolver-trijicon-rmr-sight-mount/", 44.99]],
  "vx-gr-hogue-tamer": [["Hogue", "https://www.hogueinc.com/overmolded-rubber-tamer-conversion-monogrip-black-s-w-k-l-n-x-z-frame-revolvers-round-butt", 39.95]],
  "fx-sl-hks-587a": [["GunMag Warehouse", "https://gunmagwarehouse.com/hks-357-magnum-7-shot-speedloader-fits-s-w-686-plus-taurus-617.html", 11.99]],
  // ---------- bolt rifle and shotgun parts
  "ba-op-razor56": [
    ["EuroOptic", "https://www.eurooptic.com/Vortex-Razor-HD-Gen-III-6-36x56-FFP-EBR-7D-MOA-Riflescope-RZR-63601.aspx", 2999.99],
    ["Vortex", "https://vortexoptics.com/razor-hd-gen-iii-6-36x56+reticle-EBR-7D~MOA", 4799.99, "maker"]],
  "fx-rg-vortex-pmr34": [["B&H Photo", "https://www.bhphotovideo.com/c/product/999147-REG/vortex_pmr_34_126_precision_matched_rings_34mm.html", 158.49]],
  "bx-tbac-ultra-9": [
    ["Silencer Shop", "https://www.silencershop.com/thunder-beast-gen2-ultra-9cb.html", 1290],
    ["Thunder Beast Arms", "https://thunderbeastarms.com/products/ultra-9", 1290, "maker"]],
  "bx-atlas-bt46-lw17": [["Accu-Shot (B&T Industries)", "https://accu-shot.com/?p=854", 354.95]],
  "sg-sc-card": [["Atomic Defense", "https://www.atomicdefense.com/products/esstac-6rd-shotgun-card-12gauge", 15.5]],
  // ---------- firearms
  "fa:bcm-recce-16-mcmr": [
    ["Rainier Arms", "https://www.rainierarms.com/bcm-recce-16-mcmr-rifle/", 1560],
    ["Brownells", "https://www.brownells.com/guns/rifles/semi-auto-rifles/recce-16-mcmr-5.56/", 1660],
    ["BCM", "https://shop.bravocompanymfg.com/bcm-recce-16-mcmr-carbine/", null, "maker"]],
  "fa:colt-m4-carbine-cr6920": [
    ["Rainier Arms", "https://www.rainierarms.com/colt-m4-carbine-5-56-nato-rifle-16-1/", 1099],
    ["Midwest Gun Works", "https://www.midwestgunworks.com/page/mgwi/prod/ctcr6920", 1299],
    ["Colt", "https://www.colt.com/detail-page/msr/?attribute_pa_variant=carbine-cr6920", 1099, "maker"]],
  "fa:smith-wesson-mp15-sport-iii": [
    ["Primary Arms", "https://www.primaryarms.com/smith-wesson-m-p15-sport-iii-5-56-nato-ar-15-rifle-black-30rd-16", 699],
    ["Smith & Wesson", "https://www.smith-wesson.com/product/mp-15-sport-iii", 799, "maker"]],
  "fa:geissele-super-duty-mod1-16": [["Geissele Automatics", "https://geissele.com/super-duty-mod1-rifle-16-5-56mm-black.html", 2125]],
  "fa:daniel-defense-mk18-riii": [["Daniel Defense", "https://danieldefense.com/mk18-riii.html", 2682]],
  "fa:daniel-defense-dd5-v4": [["Daniel Defense", "https://danieldefense.com/dd5-v4-762x51mm.html", 3175]],
  "fa:glock-45-mos": [
    ["KYGUNCO", "https://kygunco.com/product/glock-pa455s203mos-g45-4.02-9mm-171-mos-black", 620],
    ["GLOCK", "https://us.glock.com/en/products/law-enforcement/pistols/g45-mos", null, "maker"]],
  "fa:glock-19-gen5-mos": [
    ["KYGUNCO", "https://www.kygunco.com/product/glock-pa195s203mos-g19-g5-mos-fixed-glock-sights-9mm-4.02-ndlc-151", 620],
    ["GLOCK", "https://us.glock.com/en/products/law-enforcement/pistols/g19-gen5-mos", null, "maker"]],
  "fa:glock-43x-mos": [
    ["KYGUNCO", "https://www.kygunco.com/product/155799", 485],
    ["GLOCK", "https://us.glock.com/en/products/commercial-firearms/pistols/g43x-mos", null, "maker"]],
  // FN's black model with one 15-round and one 24-round magazine is product 66-100837
  "fa:fn-509-midsize-tactical": [
    ["Palmetto State Armory", "https://palmettostatearmory.com/fn-fn509m-9mm-pistol-4-5-barrel-suppressor-sights-black-66100837.html", 784.99],
    ["FN America", "https://fnamerica.com/products/pistols/fn-509-midsize-tactical/", 949, "maker"]],
  "fa:springfield-armory-prodigy-5-9mm": [
    ["KYGUNCO", "https://www.kygunco.com/product/springfield-armory-ph9119aos-prodigy-1911-ds-9mm-5-20rd", 1326.08],
    ["Springfield Armory", "https://www.springfield-armory.com/1911-ds-series-handguns/1911-ds-prodigy-handguns/1911-ds-prodigy-aos-9mm-handgun/", 1530, "maker"]],
  "fa:springfield-1911-garrison-45-acp": [
    ["KYGUNCO", "https://www.kygunco.com/product/springfield-armory-px9420-1911-garrison-45-acp-5-blued-7rd", 759.99],
    ["Springfield Armory", "https://www.springfield-armory.com/1911-series-handguns/1911-garrison-handguns/1911-garrison-45-acp-handgun/", 878, "maker"]],
  "fa:fnx-45-tactical": [
    ["Primary Arms", "https://www.primaryarms.com/fn-fnx-45-tactical-15-round-.45-acp-handgun-black", 1199],
    ["FN America", "https://fnamerica.com/products/pistols/fnx-45-tactical/", 1394, "maker"]],
  "fa:glock-20-v-mos": [
    ["Sportsman's Warehouse", "https://www.sportsmans.com/shooting-gear-gun-supplies/handguns/glock-g20-v-mos-10mm-auto-461in-black-ndlc-pistol-151-rounds/p/1968094", 620.99],
    ["Palmetto State Armory", "https://palmettostatearmory.com/glock-20-v-mos-4-61-10mm-or-fs-rail-3-15rd-pistol-black-uv2050203mos.html", 620.99],
    ["GLOCK", "https://us.glock.com/en/products/commercial-pistols/pistols/g20-v-mos", null, "maker"]],
  "fa:smith-wesson-686-plus-4": [
    ["Palmetto State Armory", "https://palmettostatearmory.com/smith-wesson-686-plus-357-magnum-7-shot-4-barrel-164194.html", 1031.99],
    ["Sportsman's Outdoor Superstore", "https://www.sportsmansoutdoorsuperstore.com/products2.cfm/ID/48884", 949],
    ["Smith & Wesson", "https://www.smith-wesson.com/product/l-frame-164194", 1039, "maker"]],
  // Ruger's model 18095: 6.5 Creedmoor, 24-inch barrel, smoked bronze
  "fa:ruger-precision-rifle": [
    ["Primary Arms", "https://www.primaryarms.com/ruger-precision-rifle-6-5-creedmoor-bolt-action-rifle-24in-10", 1649.99],
    ["Ruger", "https://www.ruger.com/products/precisionRifle/specSheets/18095.html", 2209, "maker"]],
  "fa:beretta-a300-ultima-patrol": [
    ["KYGUNCO", "https://www.kygunco.com/product/beretta-j32cg11-a300-ultima-patrol-12ga-19-3-gray", 1099],
    ["Beretta", "https://www.beretta.com/en-us/product/a300-ultima-patrol-FA0007", null, "maker"]],
};

function gsxBuyHost(u) { try { return new URL(u).hostname.replace(/^www\./, ""); } catch (e) { return ""; } }
function gsxBuyCap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
function gsxBuySame(a, b) { var n = function (x) { return String(x || "").toLowerCase().replace(/[^a-z0-9]+/g, ""); }; return n(a) === n(b); }
// the rows on file for a key
function gsxBuyRows(key) {
  var v = GSX_BUY[key], hop = 0;
  while (typeof v === "string" && hop++ < 3) v = GSX_BUY[v];
  return (Array.isArray(v) ? v : []).map(function (r) { return { seller: r[0], url: r[1], usd: r[2] || null, maker: r[3] === "maker", what: r[4] || "", host: gsxBuyHost(r[1]) }; });
}
function gsxBuyHas(key) { return gsxBuyRows(key).length > 0; }
// a part's key: its price key where rows are on file under it, else its id
function gsxBuyKey(o) { if (!o || !o.id) return ""; var k = gsxPriceKeyOf(o); return GSX_BUY[k] ? k : o.id; }
function gsxBuyOptOfId(id) {
  try {
    var def = ue.getState().def, slots = (def && def.slots) || [];
    for (var i = 0; i < slots.length; i++) for (var j = 0; j < slots[i].options.length; j++) if (slots[i].options[j].id === id) return slots[i].options[j];
  } catch (e) {}
  return null;
}
function gsxBuyKeyOfId(id) { var o = gsxBuyOptOfId(id); return o ? gsxBuyKey(o) : id; }
// Rows as the screens use them. main: per item ("what"), the first page that sells it, or the maker's page where no
// seller is on file. more: the other pages.
var gsxBuyPlanC = {};
function gsxBuyPlan(key) {
  var c = gsxBuyPlanC[key]; if (c) return c;
  var rows = gsxBuyRows(key), main = [], more = [], seen = {};
  rows.filter(function (r) { return !r.maker; }).concat(rows.filter(function (r) { return r.maker; })).forEach(function (r) {
    if (!seen[r.what]) { seen[r.what] = 1; main.push(r); } else more.push(r);
  });
  return (gsxBuyPlanC[key] = { main: main, more: more });
}
// The price a card shows is the price at the page its Buy button opens: the sum over its items' first selling pages.
// cur: the price the app would show without these rows (the maker's MSRP, a retailer's price read earlier, a sample).
// Where cur is that same seller's same price it stays as it is, with the page's address; null where a row has no price.
function gsxBuyPriced(key, cur) {
  var main = gsxBuyPlan(key).main;
  if (!main.length || main.some(function (r) { return r.maker || !r.usd; })) return null;
  var sum = Math.round(main.reduce(function (a, r) { return a + r.usd; }, 0) * 100) / 100, sellers = [];
  main.forEach(function (r) { if (sellers.indexOf(r.seller) < 0) sellers.push(r.seller); });
  var pub = sellers.join(" and ");
  if (cur && cur.kind !== "sample" && cur.source && Math.abs(cur.amount - sum) < 0.005 && gsxBuySame(cur.source.publisher, pub))
    return { amount: cur.amount, kind: cur.kind, source: Object.assign({}, cur.source, { url: main[0].url }) };
  return { amount: sum, kind: "retail", source: { publisher: pub, url: main[0].url, kind: "retailer", retrievedAt: GSX_BUY_DAY,
    title: main.map(function (r) { return (r.what ? r.what + " " : "") + gsxMoney(r.usd) + " at " + r.seller; }).join(" + ") } };
}
function gsxBuyLabel(r) { return r.maker ? "See it at " + r.seller : (r.what ? gsxBuyCap(r.what) + " at " : "Buy at ") + r.seller; }

// ---------- the build cards on the landing page
function gsxBuyCartIcon() {
  return gsxH("svg", { width: 15, height: 15, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true" },
    gsxH("circle", { cx: 9, cy: 20, r: 1.4 }), gsxH("circle", { cx: 18, cy: 20, r: 1.4 }), gsxH("path", { d: "M2.5 3.5h3l2.4 11.2a1.5 1.5 0 0 0 1.5 1.2h8.3a1.5 1.5 0 0 0 1.5-1.2L20.5 8H6.6" }));
}
// key: a part's buy key or "fa:<firearm id>". fallback: the links a card had before ([{label, url, note}]), used only
// where no page is on file for the key.
function gsxBuyBlock(key, fallback) {
  var plan = gsxBuyPlan(key), main = plan.main, also = plan.more.map(function (r) { return { label: r.seller + (r.maker ? " (maker's page)" : r.what ? ", " + r.what : ""), url: r.url, note: r.usd ? gsxMoney(r.usd) : "" }; });
  if (!main.length) {
    var fb = (fallback || []).filter(function (l) { return l && l.url; });
    if (!fb.length) return null;
    return gsxH("div", { className: "gsxh-buy", "data-testid": "home-buy", "data-direct": "false" },
      gsxH("p", { className: "gsxh-also" }, gsxH("span", null, "Find it at"),
        fb.map(function (l) { return gsxH("a", { key: l.url, href: l.url, target: "_blank", rel: "noopener noreferrer", title: "Opens " + gsxBuyHost(l.url) + " in a new tab" }, l.label, l.note ? gsxH("small", null, l.note) : null, gsxExtIcon()); })));
  }
  var day = gsxBuyDayText();
  return gsxH("div", { className: "gsxh-buy", "data-testid": "home-buy", "data-direct": "true" },
    main.map(function (r) {
      return gsxH("a", { key: r.url, className: "gsxh-buybtn" + (r.maker ? " maker" : ""), href: r.url, target: "_blank", rel: "noopener noreferrer", "data-kind": r.maker ? "maker" : "shop",
        title: (r.maker ? "Opens its page at " + r.host + ". The maker sends you to its dealers." : "Opens its own page at " + r.host + ", where it is sold." + (r.usd ? " Listed there at " + gsxMoney(r.usd) + " on " + day + "." : "")) + " Opens in a new tab." },
        r.maker ? null : gsxBuyCartIcon(), gsxH("span", null, gsxBuyLabel(r)), r.usd ? gsxH("b", null, gsxMoney(r.usd)) : null, gsxExtIcon());
    }),
    also.length ? gsxH("p", { className: "gsxh-also" }, gsxH("span", null, "Also at"),
      also.map(function (l) { return gsxH("a", { key: l.url, href: l.url, target: "_blank", rel: "noopener noreferrer", title: "Opens " + gsxBuyHost(l.url) + " in a new tab" }, l.label, l.note ? gsxH("small", null, l.note) : null, gsxExtIcon()); })) : null);
}
function gsxBuyDayText() { var d = new Date(GSX_BUY_DAY + "T12:00:00Z"); return isNaN(d.getTime()) ? GSX_BUY_DAY : d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }); }

// ---------- Shop this build: the same pages on each row's own button, so nobody has to search for the part
// a seller's id in the app's registry (Zl), by the page's host; else a slug of its name
function gsxBuySeller(r) {
  try {
    var reg = Zl.find(function (x) { var d = (x.domain || "").replace(/^www\./, ""); return d && (r.host === d || r.host.slice(-d.length - 1) === "." + d); });
    if (reg) return reg;
  } catch (e) {}
  return null;
}
function gsxBuyOption(r, fallbackUsd) {
  var usd = r.usd || fallbackUsd; if (!usd) return null;
  var reg = gsxBuySeller(r);
  return { kind: r.maker ? "maker-page" : "shop-page", sellerId: reg ? reg.id : String(r.seller).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""),
    sellerName: r.seller, url: r.url, pageUrl: r.url, host: r.host, priceUsd: usd, asOf: GSX_BUY_DAY, gsxWhat: r.what };
}
// Sse (a row's buy option) post-hook: a page on file here wins over the catalog's stored one, which for these parts
// was the maker's page or nothing
function gsxShopBuyOpt(res, id) {
  var main = gsxBuyPlan(gsxBuyKeyOfId(id)).main; if (!main.length) return null;
  var o = gsxBuyOptOfId(id), d = o ? Da(o) : null;
  return gsxBuyOption(main[0], d && d.kind !== "sample" ? d.amount : null);
}
// one button per item on the row (a suppressor and its mount are two purchases)
function gsxShopBuyEl(id, k, title, bought) {
  var main = gsxBuyPlan(gsxBuyKeyOfId(id)).main, opts = [];
  if (main.length > 1) main.forEach(function (r) { var o = gsxBuyOption(r, null); if (o) opts.push(o); });
  if (opts.length > 1) return gsxH("div", { className: "flex flex-col gap-3", "data-testid": "buy-actions" }, opts.map(function (o) { return gsxH(HBe, { key: o.url, option: o, title: title + (o.gsxWhat ? ", " + o.gsxWhat : ""), bought: bought }); }));
  return k ? gsxH(HBe, { option: k, title: title, bought: bought }) : void 0;
}
function gsxShopFaBuyEl(fa, bought) {
  if (!fa) return void 0;
  var main = gsxBuyPlan("fa:" + fa.id).main, p = gsxFaPrice(fa);
  var o = main.length ? gsxBuyOption(main[0], p && p.kind !== "sample" ? p.amount : null) : null;
  return o ? gsxH(HBe, { option: o, title: fa.brand + " " + fa.model, bought: bought }) : void 0;
}
// lwt (the button's label and note) post-hook: name the item on a two-item row
function gsxShopBuyText(res, t) {
  if (!res || !t || !t.gsxWhat || t.kind !== "shop-page") return null;
  return { label: gsxBuyCap(t.gsxWhat) + " at " + t.sellerName + " \u00B7 " + va(t.priceUsd), note: res.note };
}
// "More sellers": the pages on file lead the list, ahead of the sellers' site searches. Only sellers and makers the
// app's registry knows are added there; the others are on the row's own button.
function gsxShopFound(found, req) {
  var out = [];
  try {
    var key = req && req.kind === "find-firearm" ? "fa:" + req.firearmId : req && req.productId ? gsxBuyKeyOfId(req.productId) : "";
    var plan = key ? gsxBuyPlan(key) : null;
    if (plan) plan.main.concat(plan.more).forEach(function (r) {
      var reg = gsxBuySeller(r); if (!reg || !/^https:\/\//.test(r.url)) return;
      if (reg.type !== "manufacturer" && (!reg.vetting || reg.vetting.status !== "vetted")) return;
      var L = { retailerId: reg.id, kind: r.maker ? "manufacturer-page" : "product-page", url: r.url, foundBy: "catalog", checkedAt: GSX_BUY_DAY };
      if (r.what) L.title = gsxBuyCap(r.what);
      if (r.usd) L.priceUsd = r.usd;
      out.push(L);
    });
  } catch (e) {}
  return out.concat(found || []);
}

// ---------- the site searches that remain for parts with no page on file
// The Shop searched sellers for a part's whole display name ("... suppressor on a WARCOMP mount"), which finds
// nothing. Search for the maker and model instead: no doubled brand, part numbers kept, and no "for ..." or
// "with ..." tail where the name before it already carries a model number.
function gsxBuyQuery(q) {
  var s = String(q || "").replace(/\s+/g, " ").trim(), nums = [];
  s = s.replace(/^((?:\S+ ){0,2}\S+) \1(?= |$)/i, "$1");
  s = s.replace(/\s*\(([^)]*)\)/g, function (m, inner) { if (/^[A-Za-z0-9][A-Za-z0-9.\/-]{2,}$/.test(inner) && /\d/.test(inner)) nums.push(inner); return ""; });
  var head = s.replace(/,?\s+(?:on an?|with an?|with|for|fits)\s.*$/i, "");
  if (head !== s && /\d/.test(head) && head.split(" ").length >= 2) s = head;
  s = (s + (nums.length ? " " + nums.join(" ") : "")).replace(/,/g, " ").replace(/\s+/g, " ").trim();
  return s || String(q || "");
}
// iC / oNe (what the Shop looks for) post-hook
function gsxShopTarget(res) { if (res && res.kind === "product" && res.query) res.query = gsxBuyQuery(res.query); return res; }
