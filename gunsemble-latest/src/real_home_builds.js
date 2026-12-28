// ==========================================================================
// Landing page, the builds after the first five (Dominic, 2026-12-20: "it shouldnt just be those firearms it should be
// a lot of other firearms as well ... split them into different categories by the type of firearm and caliber").
// Same pattern as the five in real_home.js: a real firearm from the catalog, how it ships (from the maker's or a
// seller's page), and add-ons that the app's fit rules accept on it, each with what it does, when it helps, a price
// (maker's MSRP or a retailer's listed price, with the day it was read) and where to buy it.
// This file only adds data: prices (GSX_PRICE, GSX_FA_PRICE), sources (GSX_HOME_SRC), factory parts (GSX_FEAT_FAC,
// GSX_FEAT_ADD), card texts (GSX_FEAT_TXT) and the builds themselves (GSX_FEAT). Nothing here is legal advice.
// Every name starts gsx/GSX_/Gsx.
// ==========================================================================

var GSX_BUILDS_CHECKED = "2026-12-20";
// day: the day the price was read, where the seller's page was an older stored copy (default: GSX_BUILDS_CHECKED)
function gsxBuildPrice(id, usd, kind, pub, u, t, day) { GSX_PRICE[id] = { usd: usd, kind: kind, pub: pub, u: u, t: t, d: day || GSX_BUILDS_CHECKED }; }
function gsxBuildFaPrice(id, usd, kind, pub, u, t, day) { GSX_FA_PRICE[id] = { usd: usd, kind: kind, pub: pub, u: u, t: t, d: day || GSX_BUILDS_CHECKED }; }
function gsxBuildSrc(k, t, u) { GSX_HOME_SRC[k] = { t: t, u: u }; }
// A copy of a catalog part under a new id (drawn with the base part's shape). sameCan: true where the copy is the same
// suppressor as its base, or the id of the catalog part it is the same suppressor as (for the suppressor planner), or,
// for a suppressor the planner has no record for, its own record (fields as in owner2_data.js GSX_CANS, without ids).
function gsxBuildCopy(plat, slot, baseId, id, patch, sameCan) { (GSX_FEAT_ADD[plat] = GSX_FEAT_ADD[plat] || []).push([slot, baseId, id, patch, sameCan || false]); }
// How one firearm ships. parts: { slot: a catalog part's id | null (nothing in that slot) | [baseId, brand, name, blurb,
// p, more] }, where the array is a copy of a catalog part under the maker's own name, listed only on this firearm
// (id ff-<key>-<slot>); p and more patch the copy's p and its other fields (regulatory, specs).
function gsxBuildFactory(plat, faId, key, parts, summary) {
  var fac = {};
  Object.keys(parts).forEach(function (slot) {
    var v = parts[slot];
    if (v && typeof v === "object") {
      var id = "ff-" + key + "-" + slot.toLowerCase(), patch = Object.assign({}, v[5] || {}, { brand: v[1], name: v[2], p: Object.assign({}, v[4] || {}, { gsxOnlyFa: faId }) });
      if (v[3]) patch.blurb = v[3];
      gsxBuildCopy(plat, slot, v[0], id, patch);
      fac[slot] = id;
    } else fac[slot] = v;
  });
  var P = (GSX_FEAT_FAC[plat] = GSX_FEAT_FAC[plat] || {});
  P[faId] = Object.assign({}, P[faId] || {}, fac);
  if (summary) GSX_FEAT_SUM[faId] = summary;
}

// ---------- card texts used by more than one build (a build's own what/when wins)
// SureFire's current Scout Light. The catalog's M600DF (li-m600) is no longer in SureFire's Scout Light line-up and
// its page says "on demand, contact sales rep" (read 2026-12-20), so the builds carry the model sellers stock now.
// Facts from SureFire's page for it: 1,500 lumens and 16,000 candela on its rechargeable 18650 cell, 1,200 lumens on
// two 123A cells, 1.5 hours, 5.5 oz, and a Low-Profile Mount for MIL-STD-1913 or M-LOK rails.
["ar15", "shotgun"].forEach(function (plat) {
  gsxBuildCopy(plat, "light", "li-m600", "fx-li-m640df", { name: "M640DF Scout Light Pro Dual Fuel", price: 341, requires: ["picatinny", "mlok"],
    blurb: "SureFire's current 1,500-lumen Scout Light. Its Low-Profile Mount swings the light in close to the rail, on Picatinny or M-LOK.",
    specs: [["Output", "1,500 lm (1,200 lm on two 123A cells)"], ["Peak beam", "16,000 candela"], ["Runtime", "1.5 hours"], ["Battery", "18650 rechargeable or 2x 123A"], ["Weight", "5.5 oz"]] });
});
gsxBuildPrice("fx-li-m640df", 341, "retail", "Primary Arms", "https://www.primaryarms.com/surefire-m640df-scout-light-pro-dual-fuel-weapon-light-1500-lumens-black", "SureFire M640DF Scout Light Pro Dual Fuel, black (M640DF-BK-PRO)");
GSX_FEAT_TXT["fx-li-m640df"] = { what: "SureFire M640DF Scout Light Pro: 1,500 lumens on the rail, switched by the support hand without letting go of the rifle.",
  when: "A noise in the house at 2 a.m.: you have to see and identify who or what it is before anything else." };
GSX_FEAT_TXT["af-sl-vcas"] = { what: "Two-point sling with a pull tab that tightens or loosens it in one motion.",
  when: "Carrying the rifle all day at a class or on a hunt, or letting it hang while you use both hands to open a gate or climb a stand." };
GSX_FEAT_TXT["si-mbuspro"] = { what: "All-steel front and rear sights that fold flat under the optic and flip up when you need them.",
  when: "The optic's battery dies or its lens breaks on the second day of a class: flip the backup sights up and keep going." };
GSX_FEAT_TXT["fg-vert"] = { what: "Short vertical grip, used mostly as an index point so the support hand lands in the same place every time.",
  when: "Swinging between targets at a match, or bracing the rifle against a barricade or a door frame." };

// ==========================================================================
// AR rifles
// ==========================================================================

// ---------- prices read 2026-12-20
gsxBuildPrice("gx-sig-romeo5", 139.99, "msrp", "SIG SAUER", "https://www.sigsauer.com/romeo5-1x20-mm.html", "ROMEO5 1x20 mm (SOR52001), with a low mount and a 1.41\" co-witness riser");
gsxBuildPrice("si-mbus", 97.9, "msrp", "Magpul", "https://magpul.com/mbus-sight-front.html", "MBUS front sight $39.95 + rear sight $57.95");
gsxBuildPrice("li-protac", 149.99, "retail", "Primary Arms", "https://www.primaryarms.com/streamlight-protac-rail-mount-hl-x-1000-lumen-weapon-light-tapeswitch", "Streamlight ProTac Rail Mount HL-X (88066), with remote switch and M-LOK mount");
gsxBuildPrice("ax-mz-huxwrx-flow-556k", 1099, "retail", "Silencer Shop", "https://www.silencershop.com/huxwrx-flow-556k.html", "HUXWRX FLOW 556K with the Flash Hider-QD 556");
gsxBuildPrice("gx-vortex-razor-110", 3999.99, "msrp", "Vortex", "https://vortexoptics.com/vortex-razor-hd-gen-iii-1-10x24-riflescope.html", "Razor HD Gen III 1-10x24 FFP, 34 mm tube");
gsxBuildPrice("bp-magpul", 119.95, "msrp", "Magpul", "https://magpul.com/magpul-bipod-m-lok.html", "Magpul Bipod for M-LOK (MAG933)");
gsxBuildFaPrice("daniel-defense-mk18-riii", 2682, "msrp", "Daniel Defense", "https://danieldefense.com/mk18-riii.html", "Daniel Defense MK18 RIII");
gsxBuildFaPrice("daniel-defense-dd5-v4", 3175, "msrp", "Daniel Defense", "https://danieldefense.com/dd5-v4-762x51mm.html", "Daniel Defense DD5 V4, 7.62x51mm (starting price)");

// ---------- sources for how each rifle ships
gsxBuildSrc("rnrColt", "Rainier Arms: Colt M4 Carbine CR6920 ($1,099; A2 front sight and Magpul MBUS rear sight; ships to an FFL)", "https://www.rainierarms.com/colt-m4-carbine-5-56-nato-rifle-16-1/");
gsxBuildSrc("mgwColt", "Midwest Gun Works: Colt CR6920 M4 Carbine ($1,299; A2 grip, MBUS rear sight, one PMAG)", "https://www.midwestgunworks.com/page/mgwi/prod/ctcr6920");
gsxBuildSrc("coltMsr", "Colt: Modern Sporting Rifles", "https://www.colt.com/detail-page/msr/?attribute_pa_variant=carbine-cr6920");
gsxBuildSrc("swSp3", "Smith & Wesson: M&P15 Sport III, SKU 13807 ($799; no sights; one 30-round magazine)", "https://shop.smith-wesson.com/mp-15-sport-iii");
gsxBuildSrc("arSp3", "American Rifleman: New for 2024, Smith & Wesson M&P15 Sport III", "https://www.americanrifleman.org/content/new-for-2024-smith-wesson-m-p15-sport-iii/");
gsxBuildSrc("geiSd", "Geissele: Super Duty MOD1 rifle, 16\" 5.56 ($2,125; ships without a magazine, sights or optic)", "https://geissele.com/super-duty-mod1-rifle-16-5-56mm-black.html");
gsxBuildSrc("paFlow", "Primary Arms: HUXWRX FLOW 556K with flash hider ($1,099; ships to a licensed dealer)", "https://www.primaryarms.com/huxwrx-flow-556k-suppressor-with-qd-556-1-2x28-flash-hider-black");
gsxBuildSrc("ddMk18", "Daniel Defense: MK18 RIII ($2,682; an NFA item; sights sold separately)", "https://danieldefense.com/mk18-riii.html");
gsxBuildSrc("ddDd5", "Daniel Defense: DD5 V4, 7.62x51mm (from $3,175)", "https://danieldefense.com/dd5-v4-762x51mm.html");

// ---------- how each rifle ships (makers' and sellers' pages above, read 2026-12-20)
// a stand-in where the maker's page does not name the part, so no other brand's name is shown on its rifle
gsxBuildCopy("ar15", "bcg", "bcg-phos", "ff-ar-bcg", { brand: "Factory", name: "Bolt carrier group", blurb: "The bolt carrier group the rifle ships with.",
  p: { gsxOnlyFa: ["colt-m4-carbine-cr6920", "smith-wesson-mp15-sport-iii"] } });
gsxBuildCopy("ar15", "magazine", "mag-pmag30", "ff-ar-mag30", { brand: "Factory", name: "30-round magazine", blurb: "The magazine the rifle ships with.",
  p: { gsxOnlyFa: ["smith-wesson-mp15-sport-iii", "daniel-defense-mk18-riii"] } });
// BCM (Rainier Arms' listing): the barrel, rail and trigger are BCM's own
gsxBuildFactory("ar15", "bcm-recce-16-mcmr", "bcm", {
  barrel: ["bbl-16", "BCM", "16\" mid-length barrel"],
  handguard: ["hg-mlok-15", "BCM", "MCMR-15 M-LOK rail", "BCM's 15-inch free-float M-LOK rail."],
  trigger: ["tr-milspec", "BCM", "PNT trigger", "BCM's polished, nickel-Teflon-coated mil-spec trigger."],
  bcg: ["bcg-phos", "BCM", "Bolt carrier group"],
});
gsxBuildFactory("ar15", "colt-m4-carbine-cr6920", "c6920", {
  barrel: ["af-bbl-16-gov", "Colt", "16.1\" chrome-lined barrel, 1:7 twist", "Colt's M4-profile barrel with a carbine-length gas system and the fixed A2 front sight base.", { len: 16.1, lengthIn: 16.1 }],
  handguard: "af-hg-m4", muzzle: "mz-a2", stock: "st-m4", grip: "gr-a2", magazine: "mag-pmag30", bcg: "ff-ar-bcg",
  sights: ["si-mbus", "Magpul", "MBUS rear sight, with the rifle's fixed A2 front sight", "The folding polymer rear sight Colt ships on the CR6920; the front sight is part of the barrel's gas block."],
}, "Colt's commercial M4-pattern carbine with a chrome-lined 16.1 inch barrel, a collapsible stock, a birdcage flash hider, the fixed A2 front sight and a Magpul MBUS rear sight.");
gsxBuildFactory("ar15", "smith-wesson-mp15-sport-iii", "sp3", {
  barrel: ["bbl-16", "Smith & Wesson", "16\" barrel, 1:8 twist 5R rifling, Armornite finish", "4140 steel with a mid-length gas system."],
  handguard: ["hg-mlok-15", "Smith & Wesson", "15\" free-float M-LOK handguard", "Full-length top rail with M-LOK slots at 3, 6 and 9 o'clock."],
  muzzle: "mz-a2", stock: "st-m4", grip: "gr-a2", magazine: "ff-ar-mag30", bcg: "ff-ar-bcg", sights: null,
});
gsxBuildFactory("ar15", "geissele-super-duty-mod1-16", "gsd", {
  barrel: ["bbl-16", "Geissele", "16\" cold-hammer-forged barrel, chrome-lined, 1:7 twist"],
  handguard: "ax-hg-geissele-mk16-15",
  muzzle: ["mz-prong", "HUXWRX", "Flash Hider-QD 556, 1/2x28", "HUXWRX's quick-detach flash hider: the mount its FLOW suppressors lock onto."],
  stock: "st-sopmod",
  grip: ["gr-moe", "Geissele", "A17 grip"],
  trigger: ["tr-ssae", "Geissele", "SSA-E X with Lightning Bow", "Geissele's two-stage trigger with its flat-faced Lightning Bow."],
  chargingHandle: "af-ch-geissele-ach",
  bcg: ["bcg-phos", "Geissele", "Reliability Enhanced Bolt Carrier Group"],
  magazine: null, sights: null,
});
gsxBuildFactory("ar15", "daniel-defense-mk18-riii", "mk18", {
  barrel: ["af-bbl-103", "Daniel Defense", "10.3\" cold-hammer-forged barrel, government profile, 1:7 twist", "Chrome-lined, with a carbine-length gas system."],
  handguard: "ax-hg-dd-ris3-9-5",
  muzzle: ["mz-a2", "Daniel Defense", "Flash Suppressor, 1/2x28"],
  stock: ["st-ctr", "Daniel Defense", "Buttstock with soft-touch overmolding"],
  grip: ["gr-moe", "Daniel Defense", "Pistol Grip with soft-touch overmolding"],
  chargingHandle: ["ch-raptor", "Daniel Defense", "GRIP-N-RIP ambidextrous charging handle"],
  bcg: ["bcg-phos", "Daniel Defense", "Bolt carrier group"],
  magazine: "ff-ar-mag30", sights: null,
});
gsxBuildFactory("ar15", "daniel-defense-dd5-v4", "dd5", {
  barrel: ["bbl-18", "Daniel Defense", "18\" S2W heavy barrel, cold-hammer-forged, 1:10 twist", "Chrome-lined, with a rifle-length gas system and an adjustable gas block."],
  handguard: ["hg-mlok-15", "Daniel Defense", "DD5 Rail 15.0, M-LOK"],
  muzzle: ["mz-a2", "Daniel Defense", "Superior Suppression Device, 5/8x24"],
  stock: ["st-ctr", "Daniel Defense", "Buttstock with soft-touch overmolding"],
  grip: ["gr-moe", "Daniel Defense", "Pistol Grip with soft-touch overmolding"],
  chargingHandle: ["ch-raptor", "Daniel Defense", "GRIP-N-RIP ambidextrous charging handle"],
  bcg: ["bcg-phos", "Daniel Defense", "Bolt carrier group, 7.62"],
  magazine: ["mag-pmag20", "Magpul", "PMAG 20 LR/SR Gen M3, 7.62x51", "The 20-round SR-25-pattern magazine the rifle ships with."],
});

// ---------- the builds
GSX_FEAT.push(
  { id: "colt", type: "ar", tab: "Colt M4 Carbine", role: "The classic, with an ACOG", cal: "5.56", plat: "ar15", fa: "colt-m4-carbine-cr6920",
    title: "Colt M4 Carbine with an ACOG", gun: "Colt M4 Carbine CR6920 · 5.56 NATO · 16.1\" barrel",
    blurb: "The civilian version of the rifle the U.S. military carries, set up the classic way: a Trijicon ACOG 4x scope, a light, a vertical grip and a sling.",
    gunWhat: "Colt's 16.1-inch carbine: a chrome-lined 1:7 barrel, the fixed A2 front sight with a folding Magpul rear sight, M4 handguards and a collapsible stock.",
    gunWhen: "A first AR for someone who wants the rifle the others are measured against, or the start of a military-style build.",
    gunBox: ["A2 front sight and Magpul MBUS rear sight, A2 flash hider and grip, a collapsible stock and one 30-round PMAG", "mgwColt"],
    gunLinks: [["Rainier Arms", "rnrColt", "$1,099"], ["Midwest Gun Works", "mgwColt", "$1,299"]],
    parts: [
      { slot: "optic", id: "op-acog", what: "Trijicon ACOG 4x32: a fixed 4-power scope whose reticle is lit by a fibre optic in daylight and by tritium at night. It has no battery to go flat.",
        when: "Coyotes or steel plates from 100 to 400 yards: the marks in the reticle give you the hold for each distance without touching a dial." },
      { slot: "opticMount", id: "lg-trij-ta51", tie: "optic", what: "Trijicon's TA51 base. It bolts under the ACOG and clamps it to the flat-top rail with two thumbscrews.",
        when: "The ACOG was designed to sit in the M16's carry handle. On a flat-top rifle like this one, this base is what holds it." },
      { slot: "handguard", id: "af-hg-moe-carbine", what: "Magpul MOE handguard: a drop-in replacement for the M4 handguards, with M-LOK slots on the sides and bottom. The front sight stays where it is.",
        when: "The factory handguards have nowhere to put a light or a grip. This one adds the slots for both." },
      { slot: "light", id: "fx-li-m640df", tie: "handguard" },
      { slot: "foregrip", id: "fg-vert", tie: "handguard", what: "BCM's short vertical grip on the handguard's bottom M-LOK slot, an index point for the support hand.",
        when: "Holding the rifle steady on a target for a long time, or bracing it against a barricade or a door frame." },
      { slot: "sling", id: "af-sl-vcas" },
    ] },
  { id: "sport3", type: "ar", tab: "S&W M&P15 Sport III", role: "First AR on a budget", cal: "5.56", plat: "ar15", fa: "smith-wesson-mp15-sport-iii",
    title: "A first AR, done right", gun: "Smith & Wesson M&P15 Sport III · 5.56 NATO · 16\" barrel",
    blurb: "An entry-level rifle and about $440 of add-ons: a red dot that comes with its mount, backup sights, a light and a sling. Everything a first rifle needs and nothing it does not.",
    gunWhat: "Smith & Wesson's entry-level AR: a 16-inch barrel with a mid-length gas system and 1:8 twist, and a 15-inch free-float M-LOK handguard. It ships with no sights.",
    gunWhen: "Your first rifle: range days, a carbine class and home defense, without spending two thousand dollars to find out what you like.",
    gunBox: ["A 15-inch free-float M-LOK handguard, a six-position stock and one 30-round magazine. No sights are included", "swSp3"],
    gunLinks: [["American Rifleman's review", "arSp3"]],
    parts: [
      { slot: "optic", id: "gx-sig-romeo5", what: "SIG ROMEO5: a 2 MOA red dot that switches itself on when the rifle moves and off when it rests. Its mount is in the box.",
        when: "Learning to shoot with both eyes open: put the dot on the target and press. It is the usual first optic for a reason." },
      { slot: "sights", id: "si-mbus", what: "Magpul MBUS: polymer front and rear sights that fold flat and spring up at the press of a lever.",
        when: "The Sport III ships without sights. These teach you the basics, and they are still there if the dot's battery dies." },
      { slot: "light", id: "li-protac", what: "Streamlight ProTac Rail Mount HL-X: 1,000 lumens, with a pressure switch and an M-LOK mount in the box.",
        when: "A noise in the house at night: you have to see and identify who or what it is before anything else." },
      { slot: "sling", id: "af-sl-vcas", when: "A carbine class has you carrying the rifle for eight hours. A sling is to a rifle what a holster is to a pistol." },
    ] },
  { id: "superduty", type: "ar", tab: "Geissele Super Duty", role: "Duty rifle with an LPVO", cal: "5.56", plat: "ar15", fa: "geissele-super-duty-mod1-16",
    title: "Geissele Super Duty, suppressed", gun: "Geissele Super Duty MOD1 · 5.56 NATO · 16\" barrel",
    blurb: "A top-shelf duty rifle with a Vortex Razor 1-6x scope in Geissele's own mount and a HUXWRX FLOW suppressor that locks straight onto the flash hider the rifle ships with.",
    gunWhat: "Geissele's 16-inch duty rifle: a cold-hammer-forged, chrome-lined barrel, the 15-inch MK16 rail, an SSA-E X two-stage trigger and an Airborne charging handle.",
    gunWhen: "One rifle for patrol work, a two-day carbine class or a 3-gun match, where it has to run hot, dirty and suppressed.",
    gunBox: ["HUXWRX's Flash Hider-QD 556, a B5 Systems Enhanced SOPMOD stock, the SSA-E X trigger and the Airborne charging handle. It ships without a magazine or sights", "geiSd"],
    parts: [
      { slot: "optic", id: "op-razor", what: "Vortex Razor HD Gen II-E 1-6x24: a true 1x for close targets, and 6x at the turn of a lever.",
        when: "A 3-gun stage with paper at 10 yards and steel at 300: shoot the close ones at 1x with both eyes open, then turn it up for the far ones." },
      { slot: "opticMount", id: "lg-geissele-sp30", tie: "optic", what: "Geissele Super Precision 30 mm mount: a one-piece cantilever mount that holds the scope forward, at the right height for an AR.",
        when: "A scope is only as good as what holds it. A rigid one-piece mount keeps your zero through recoil, heat and a drop." },
      { slot: "muzzle", id: "ax-mz-huxwrx-flow-556k", what: "HUXWRX FLOW 556K: a short, flow-through suppressor that sends gas forward instead of back at your face. It locks onto the flash hider the rifle ships with.",
        when: "A long class or a night of hog hunting: less blast for your ears and the people beside you, and less gas in your eyes.",
        links: [["Primary Arms", "paFlow"]] },
      { slot: "light", id: "fx-li-m640df" },
      { slot: "sights", id: "si-mbuspro", when: "The Super Duty ships with no sights. If the scope ever fogs or breaks, these flip up and the rifle still works." },
      { slot: "magazine", id: "mag-pmag30", what: "Magpul PMAG 30 Gen M3: the 30-round polymer magazine most ARs are fed from.",
        when: "Geissele ships the rifle without a magazine, so this is the one part the build cannot do without." },
      { slot: "sling", id: "af-sl-vcas" },
    ] },
  { id: "mk18", type: "ar", tab: "Daniel Defense MK18", role: "Short-barreled, for close work", cal: "5.56", plat: "ar15", fa: "daniel-defense-mk18-riii",
    title: "Daniel Defense MK18, ready for close work", gun: "Daniel Defense MK18 RIII · 5.56 NATO · 10.3\" barrel · NFA item",
    blurb: "The 10.3-inch carbine made famous by U.S. special operations units, with an EOTech holographic sight, a SureFire light, steel backup sights and a vertical grip.",
    gunWhat: "A factory short-barreled rifle: a 10.3-inch cold-hammer-forged barrel, Daniel Defense's 9.5-inch RIS III M-LOK rail and fully ambidextrous controls.",
    gunWhen: "Tight spaces: hallways, vehicles and thick brush, where a 16-inch barrel gets in the way.",
    gunBox: ["The RIS III 9.5 rail, Daniel Defense's flash suppressor, stock and grip, and the GRIP-N-RIP charging handle. Sights are sold separately", "ddMk18"],
    gunRules: ["Short-barreled rifle: a federal NFA item, restricted in some states"],
    parts: [
      { slot: "optic", id: "op-exps3", what: "EOTech EXPS3: a holographic sight with a 68 MOA ring around a 1 MOA dot, made to be used with both eyes open.",
        when: "Targets inside 50 yards, shot fast: the big ring finds the target for you. No magnifier here, because this rifle is for short range." },
      { slot: "light", id: "fx-li-m640df", when: "Clearing your own house in the dark: a short rifle is easier to move with, and the light lets you identify before anything else." },
      { slot: "sights", id: "si-mbuspro", when: "The MK18 ships with no sights. If the optic goes down, these flip up and the rifle still works." },
      { slot: "foregrip", id: "fg-vert", when: "On a 9.5-inch rail there is little room for the support hand: the grip gives it one fixed place, away from the muzzle." },
      { slot: "sling", id: "af-sl-vcas", when: "Keeping a short rifle tight against your chest while you open a door, climb or drive." },
    ] },
  { id: "dd5", type: "ar", tab: "Daniel Defense DD5 V4", role: ".308 for long shots", cal: ".308", plat: "ar15", fa: "daniel-defense-dd5-v4",
    title: "Daniel Defense DD5, .308 for distance", gun: "Daniel Defense DD5 V4 · 7.62x51mm / .308 Winchester · 18\" barrel",
    blurb: "The AR's big brother in .308: a Vortex Razor 1-10x scope, a SilencerCo Omega suppressor, a bipod and a two-stage trigger for hits past 600 yards.",
    gunWhat: "A semi-automatic .308 with an 18-inch cold-hammer-forged heavy barrel, a 15-inch M-LOK rail and an adjustable gas block. It weighs 8.6 pounds bare.",
    gunWhen: "Elk and hogs, or steel at 600 to 800 yards, where 5.56 runs out of energy and .308 does not.",
    gunBox: ["The DD5 Rail 15.0, Daniel Defense's Superior Suppression Device, stock and grip, the GRIP-N-RIP charging handle and one 20-round PMAG", "ddDd5"],
    parts: [
      { slot: "optic", id: "gx-vortex-razor-110", what: "Vortex Razor HD Gen III 1-10x24, first focal plane: 1x for a close shot, 10x for a far one, and reticle marks that stay true at every power.",
        when: "A hog at 40 yards and another at 400 on the same evening: one scope covers both." },
      { slot: "opticMount", id: "lg-vortex-cm534", tie: "optic", what: "Vortex Precision Extended Cantilever mount for 34 mm tubes: one piece, with the scope held forward for the right eye relief.",
        when: "A 1-10x scope has a 34 mm tube, wider than most. It needs a mount made for it, and a .308 recoils hard enough to test one." },
      { slot: "muzzle", id: "fx-mz-omega-asr", what: "SilencerCo Omega 36M on its ASR quick mount, with the ASR flash hider it locks onto. It is rated for .308 and takes the worst of the blast away.",
        when: "A .308 with an 18-inch barrel is loud enough to make you flinch. Suppressed, you shoot it better and hunt without ringing ears.",
        links: [["SilencerCo ASR flash hider", "https://silencerco.com/shop/asr-flash-hider/"]] },
      { slot: "bipod", id: "bp-magpul", what: "Magpul Bipod for M-LOK: legs that extend from 6.8 to 10.3 inches, with 50 degrees of tilt and 40 of pan.",
        when: "Lying prone on a hillside waiting for a shot: the bipod holds the rifle so you do not have to." },
      { slot: "trigger", id: "tr-ssae", what: "Geissele SSA-E: a two-stage trigger with a light take-up and a clean break, about 3.5 lb in all.",
        when: "A 10-inch plate at 600 yards: a clean break is the difference between a hit and pulling the shot off the edge." },
      { slot: "sling", id: "af-sl-ms1-padded", what: "Magpul MS1 Padded: a two-point sling with a wide shoulder pad that adjusts quickly.",
        when: "Nine pounds of rifle, scope and suppressor on a walk into elk country: the padding earns its keep." },
    ] }
);

// ==========================================================================
// Handguns
// ==========================================================================

// ---------- prices read 2026-12-20 (an older day at the end: the seller's page was a copy stored that day)
gsxBuildPrice("po-eps", 470.58, "msrp", "Holosun", "https://www.holosun.com/products/eps-carry-rd-mrs", "EPS Carry Red MRS (EPS-CARRY-RD-MRS), with its RMSc-to-K adapter plate", "2026-12-19");
gsxBuildPrice("po-acro", 617, "msrp", "Aimpoint", "https://aimpoint.us/product/acro-p-2/", "Acro P-2 3.5 MOA (200691), Aimpoint's online price");
gsxBuildPrice("pl-tlr1", 179.99, "retail", "Primary Arms", "https://www.primaryarms.com/streamlight-tlr1-hl-weapon-light-1000-lumens", "Streamlight TLR-1 HL (69260), 1,000 lumens");
gsxBuildPrice("fx-pl-tlr7x", 174.99, "retail", "Primary Arms", "https://www.primaryarms.com/streamlight-tlr-7-x-usb-rechargeable-multi-fuel-weapon-light-500-lumens-black", "Streamlight TLR-7 X USB (69455), 500 lumens");
gsxBuildPrice("fx-pl-tlr7sub", 159.99, "retail", "Primary Arms", "https://www.primaryarms.com/streamlight-sub-ultra-compact-pistol-light-glock-43x-48-mos-500-lumens", "Streamlight TLR-7 X Sub for GLOCK 43X MOS / 48 MOS (69400), 500 lumens");
gsxBuildPrice("fx-pm-omega9k", 838, "msrp", "SilencerCo", "https://silencerco.com/silencers/omega-k/", "Omega 9K $749 + 1/2x28 piston $89");
gsxBuildPrice("fx-hf-obsidian45", 727, "retail", "Silencer Shop", "https://www.silencershop.com/rugged-obsidian-45.html", "Rugged Obsidian 45, with its .578x28 piston");
gsxBuildPrice("m19-gr-g10", 65, "msrp", "VZ Grips", "https://vzgrips.com/products/vz-operator-ii-full-size-1911-grips.html", "VZ Operator II full-size 1911 grips");
gsxBuildPrice("fx-sl-hks-587a", 11.99, "retail", "GunMag Warehouse", "https://gunmagwarehouse.com/hks-357-magnum-7-shot-speedloader-fits-s-w-686-plus-taurus-617.html", "HKS 587-A 7-shot speedloader (list $17.99)");
gsxBuildFaPrice("glock-19-gen5-mos", 620, "retail", "KYGUNCO", "https://www.kygunco.com/product/glock-pa195s203mos-g19-g5-mos-fixed-glock-sights-9mm-4.02-ndlc-151", "GLOCK G19 Gen5 MOS 9mm (PA195S203MOS)", "2026-12-14");
gsxBuildFaPrice("glock-43x-mos", 485, "retail", "KYGUNCO", "https://www.kygunco.com/product/155799", "GLOCK G43X MOS 9mm (PX4350201FRMOS)", "2026-12-19");
gsxBuildFaPrice("glock-20-v-mos", 620.99, "retail", "Sportsman's Warehouse", "https://www.sportsmans.com/shooting-gear-gun-supplies/handguns/glock-g20-v-mos-10mm-auto-461in-black-ndlc-pistol-151-rounds/p/1968094", "GLOCK G20 V MOS 10mm Auto (UV2050203MOS)");
gsxBuildFaPrice("fnx-45-tactical", 1394, "msrp", "FN America", "https://fnamerica.com/products/pistols/fnx-45-tactical/", "FN FNX-45 Tactical");

// ---------- sources for how each pistol ships
gsxBuildSrc("glkMos", "GLOCK: Modular Optic System (MOS pistols now come with one adapter plate, for Trijicon, Ameriglo and Holosun sights except the 509; slimline MOS pistols need no adapter plates)", "https://us.glock.com/en/learn/glock-pistols/mos");
gsxBuildSrc("kyG19", "KYGUNCO: GLOCK G19 Gen5 MOS, item 137228 ($620; three 15-round magazines, fixed GLOCK sights; ships to an FFL)", "https://www.kygunco.com/product/glock-pa195s203mos-g19-g5-mos-fixed-glock-sights-9mm-4.02-ndlc-151");
gsxBuildSrc("glkG19", "GLOCK: G19 Gen5 MOS", "https://us.glock.com/en/products/law-enforcement/pistols/g19-gen5-mos");
gsxBuildSrc("paRadian", "Primary Arms: Radian Afterburner + Ramjet Intra-Lok combo for GLOCK 19 Gen 5 ($389.95)", "https://www.primaryarms.com/radian-afterburner-ramjet-intra-lok-combo-for-glock-19-gen-5-muzzle-compensator-and-fluted-barrel");
gsxBuildSrc("kyG43x", "KYGUNCO: GLOCK G43X MOS, item 155799 ($485; two 10-round magazines, fixed GLOCK sights, front rail; ships to an FFL)", "https://www.kygunco.com/product/155799");
gsxBuildSrc("glkG43x", "GLOCK: G43X MOS", "https://us.glock.com/en/products/commercial-firearms/pistols/g43x-mos");
gsxBuildSrc("fn509mt", "FN America: FN 509 Midsize Tactical ($949; 4.5\" barrel threaded 1/2x28, suppressor-height night sights, one 15-round and one 24-round magazine)", "https://fnamerica.com/products/pistols/fn-509-midsize-tactical/");
gsxBuildSrc("fn509mtLp", "FN America: FN 509 Midsize Tactical (\"Included adapter plates\")", "https://fnamerica.com/509-midsize-tactical/");
gsxBuildSrc("scoPiston", "SilencerCo: pistons ($89; 1/2x28 and .578x28 among them)", "https://silencerco.com/shop/piston/");
gsxBuildSrc("sprProd", "Springfield Armory: 1911 DS Prodigy AOS 9mm, PH9119AOS ($1,530; one 17-round and one 20-round magazine)", "https://www.springfield-armory.com/1911-ds-series-handguns/1911-ds-prodigy-handguns/1911-ds-prodigy-aos-9mm-handgun/");
gsxBuildSrc("sprGar", "Springfield Armory: 1911 Garrison .45 ACP, PX9420 ($878 blued; one 7-round magazine)", "https://www.springfield-armory.com/1911-series-handguns/1911-garrison-handguns/1911-garrison-45-acp-handgun/");
gsxBuildSrc("fnFnx45", "FN America: FNX-45 Tactical ($1,394; 5.3\" barrel threaded .578x28, raised Trijicon night sights, two mounting bases for red dots, two 15-round magazines)", "https://fnamerica.com/products/pistols/fnx-45-tactical/");
gsxBuildSrc("rugObs45", "Rugged Suppressors: Obsidian45", "https://www.ruggedsuppressors.com/obsidian45");
gsxBuildSrc("swhG20", "Sportsman's Warehouse: GLOCK G20 V MOS ($620.99; one adapter plate and three magazines)", "https://www.sportsmans.com/shooting-gear-gun-supplies/handguns/glock-g20-v-mos-10mm-auto-461in-black-ndlc-pistol-151-rounds/p/1968094");
gsxBuildSrc("psaG20", "Palmetto State Armory: GLOCK 20 V MOS ($620.99, down from $689.99)", "https://palmettostatearmory.com/glock-20-v-mos-4-61-10mm-or-fs-rail-3-15rd-pistol-black-uv2050203mos.html");
gsxBuildSrc("glkG20", "GLOCK: G20 V MOS", "https://us.glock.com/en/products/commercial-pistols/pistols/g20-v-mos");
gsxBuildSrc("sos686", "Sportsman's Outdoor Superstore: S&W Model 686 Plus, 164194 (seven shots, red ramp front sight, adjustable white-outline rear, synthetic grip)", "https://www.sportsmansoutdoorsuperstore.com/products2.cfm/ID/48884");
gsxBuildSrc("brnEgwSwRmr", "Brownells: EGW S&W Revolver Trijicon RMR Sight Mount, 49519 ($44.99)", "https://www.brownells.com/optics/rings-mounts/scope-bases/sw-revolver-trijicon-rmr-sight-mount/");

// ---------- parts the catalog does not hold under these names (copies of a catalog part, drawn with its shape)
// Streamlight now sells the TLR-7A as the TLR-7 X; the USB model comes with a rechargeable SL-B9 battery pack
gsxBuildCopy("pistol", "light", "pl-tlr7", "fx-pl-tlr7x", { name: "TLR-7 X USB", price: 174.99,
  blurb: "Compact 500-lumen light with a switch on each side. It runs on its rechargeable SL-B9 pack or one CR123A.",
  specs: [["Output", "500 lm"], ["Battery", "SL-B9 rechargeable pack or 1x CR123A"]] });
// the TLR-7 X Sub, item 69400, is made for the one-slot rail of the GLOCK 43X MOS and 48 MOS (hooks.py: gsxShortRail)
gsxBuildCopy("pistol", "light", "pl-tlr7", "fx-pl-tlr7sub", { name: "TLR-7 X Sub for GLOCK 43X MOS / 48 MOS", price: 159.99,
  blurb: "500-lumen light made for the one-slot rail of GLOCK's slimline MOS pistols.",
  specs: [["Output", "500 lm"], ["Battery", "1x CR123A"], ["Weight", "2.39 oz"]],
  p: { gsxShortRail: 1, gsxOnlyFa: ["glock-43x-mos", "glock-48-mos"] } });
// SilencerCo sells the Omega 9K without the booster piston a tilting-barrel pistol needs: this is the two together
gsxBuildCopy("pistol", "muzzle", "pm-can", "fx-pm-omega9k", { name: "Omega 9K suppressor with a 1/2x28 piston", price: 838,
  blurb: "Short 9 mm suppressor with the booster piston that lets a tilting-barrel pistol cycle with it on.",
  specs: [["Length", "4.54\""], ["Diameter", "1.48\""], ["Weight", "7.3 oz"]] }, true);
// Radian sells the Afterburner compensator and its Ramjet barrel as one set. The barrel has no threads (the compensator
// slides over the muzzle and a taper pin locks it), and it goes on and off the build with the compensator (gsxWith).
// The base app's rule wants a threaded barrel under a muzzle device, so the copy keeps that flag; gsxNoThread tells the
// suppressor planner and the holster profile the truth.
gsxBuildCopy("pistol", "barrel", "px-bbl-faxon-g19-match-threaded-nitride", "fx-bbl-radian-ramjet", { brand: "Radian Weapons", name: "Ramjet barrel for GLOCK 19 Gen 5", price: 0,
  blurb: "Radian's fluted match barrel. It has no threads: the Afterburner compensator slides over its muzzle and a taper pin locks it. Sold as a set with the compensator.",
  regulatory: [], tags: [],
  p: { flute: "straight", mat: "black", gsxInBox: 1, gsxBoxOf: "compensator", gsxSetName: "Afterburner compensator", gsxWith: ["muzzle", "px-mz-radian-afterburner-ramjet"], gsxOnlyFa: ["glock-19-gen5-mos", "glock-19-gen5"],
    gsxNoThread: "The Ramjet barrel has no threads: its compensator slides over the muzzle and a taper pin locks it, so nothing screws on." } });
// the hammer-fired platform holds the 9 mm Obsidian; the .45 model is the same suppressor as the 1911's (m19-mz-obsidian)
gsxBuildCopy("hammer", "muzzle", "hf-mz-obsidian", "fx-hf-obsidian45", { name: "Obsidian 45", price: 727,
  blurb: "Modular .45 suppressor, shown at its full length. Its box holds the .578x28 booster piston.",
  specs: [["Length", "8.6\" (6.7\" short)"], ["Weight", "12.8 oz (10.7 oz short)"], ["Diameter", "1.37\""]] }, "m19-mz-obsidian");
// HKS's seven-shot model for the 686 Plus (the catalog's 586-A holds six)
gsxBuildCopy("revolver", "speedloader", "vx-sl-hks-586a", "fx-sl-hks-587a", { name: "587-A 7-Shot Speedloader, .38/.357", price: 11.99,
  blurb: "Seven rounds in a ring; twist the knob and they drop into the cylinder together.", p: { rounds: 7 } });

// ---------- how each pistol ships (makers' and sellers' pages above). Where a page does not name a part, the stand-in
// carries no other maker's name.
gsxBuildFactory("pistol", "glock-20-v-mos", "g20", {
  magazine: ["pmag-17", "Glock", "G20 15-round 10mm magazine", "The 15-round 10mm Auto magazine the pistol ships with.", { rounds: 15 }, { regulatory: ["magazine.over-10"], specs: [["Capacity", "15"]] }],
});
gsxBuildFactory("pistol", "fn-509-midsize-tactical", "fn509", {
  barrel: ["pf-bbl-40t", "FN", "4.5\" cold-hammer-forged barrel, threaded 1/2x28", "FN's barrel stands out ahead of the slide, threaded 1/2x28, with a thread cap."],
});
var GSX_BUILD_1911 = ["springfield-armory-prodigy-5-9mm", "springfield-1911-garrison-45-acp"];
gsxBuildCopy("m1911", "hammer", "m19-hm-ring", "ff-19-hammer", { brand: "Factory", name: "Hammer", blurb: "The hammer the pistol ships with.", p: { gsxOnlyFa: GSX_BUILD_1911 } });
gsxBuildCopy("m1911", "trigger", "m19-tr-long", "ff-19-trigger", { brand: "Factory", name: "Trigger", blurb: "The trigger the pistol ships with.", p: { gsxOnlyFa: GSX_BUILD_1911 } });
gsxBuildFactory("m1911", "springfield-armory-prodigy-5-9mm", "prodigy", {
  hammer: "ff-19-hammer", trigger: "ff-19-trigger", thumbSafety: "m19-ts-f-ambi",
  grips: ["m19-gr-wood", "Springfield Armory", "Polymer grip module", "The Prodigy's polymer grip module mounts to its forged steel frame."],
});
gsxBuildFactory("m1911", "springfield-1911-garrison-45-acp", "garrison", {
  frame: ["m19-fr-std", "Springfield Armory", "Forged carbon steel frame, blued", "Government-size frame, forged from carbon steel. It is the serialised part."],
  barrel: ["m19-bb-f-govt", "Springfield Armory", "5\" forged stainless steel match-grade barrel", "Forged stainless steel, match grade, 1:16 twist."],
  grips: ["m19-gr-wood", "Springfield Armory", "Thinline wood grips, double-diamond checkering", "Checkered thinline wood grips with a double-diamond pattern."],
  hammer: "ff-19-hammer", trigger: "ff-19-trigger",
});
gsxBuildFactory("hammer", "fnx-45-tactical", "fnx45", {
  // gsxFnx: drawn as FN's FNX-45 (polymer frame under the slide, integral grip; real_hammer_fnx.js)
  frame: ["hf-fr-alloy", "FN", "Polymer frame with a MIL-STD-1913 rail", "Polymer frame with replaceable steel frame rails and an accessory rail under the dust cover. It is the serialised part.", { gsxFnx: 1 }],
  barrel: ["hf-bb-thr", "FN", "5.3\" cold-hammer-forged stainless barrel, threaded .578x28", "Stands out ahead of the slide, threaded .578x28, with a thread protector."],
  controls: ["hf-ct-decock", "FN", "Ambidextrous decocking/safety levers", "Decocking and safety levers on both sides; the slide stop and magazine release are ambidextrous too."],
  grips: ["hf-gr-poly", "FN", "Grip with four interchangeable backstraps"],
  magazine: ["hf-mag-15", "FN", "15-round .45 ACP magazine, extended base pad", "The 15-round magazine the pistol ships with."],
  sights: ["hf-ps-supp", "Trijicon", "Raised 3-dot green tritium night sights", "The raised night sights FN fits for suppressor use."],
});
gsxBuildFactory("revolver", "smith-wesson-686-plus-4", "sw686", {
  grips: ["rv-grip-mono", "Smith & Wesson", "Synthetic grip", "The synthetic grip the revolver ships with."],
});

// ---------- the builds
GSX_FEAT.push(
  { id: "g19", type: "handgun", tab: "GLOCK 19 Gen5 MOS", role: "Compensated carry gun", cal: "9MM", plat: "pistol", fa: "glock-19-gen5-mos",
    title: "GLOCK 19 with a compensator", gun: "GLOCK G19 Gen5 MOS · 9mm · 4.02\" barrel · 15+1",
    blurb: "The compact 9mm the others are measured against, set up the way many are carried now: a Holosun red dot, Radian's Ramjet barrel and Afterburner compensator, taller sights and a rechargeable light.",
    gunWhat: "GLOCK's compact 9mm: a 4.02-inch barrel, 15 rounds and a slide cut for an optic (MOS). GLOCK says its MOS pistols now come with one adapter plate, for Trijicon, Ameriglo and Holosun sights.",
    gunWhen: "One pistol for concealed carry, the nightstand and the range: small enough to carry, big enough to shoot well.",
    gunBox: ["Three 15-round magazines, fixed GLOCK sights and one MOS adapter plate", ["kyG19", "glkMos"]],
    gunLinks: [["GLOCK", "glkG19"]],
    parts: [
      { slot: "optic", id: "po-507c", what: "Holosun HS507C X2: a red dot with a 2 MOA dot, a 32 MOA circle or both, a solar cell as backup and a battery tray on the side. It sits on the MOS adapter plate from the pistol's box.",
        when: "You look at the target, not the front sight: easier for eyes that can no longer focus up close, and faster when a stage has targets at 5 and at 25 yards." },
      { slot: "muzzle", id: "px-mz-radian-afterburner-ramjet", also: [["barrel", "fx-bbl-radian-ramjet"]],
        what: "Radian's Afterburner compensator and Ramjet barrel, sold as one set. The barrel has no threads: the compensator slides over its muzzle, a taper pin locks it, and its ports send gas upward to hold the muzzle down.",
        when: "Fast strings at a match or a class: the muzzle rises less, so the dot is back on the target sooner. With the set on, the pistol is as long as a GLOCK 17 and needs a holster of that length.",
        links: [["Primary Arms", "paRadian"]] },
      { slot: "sights", id: "ps-supp", what: "Ameriglo GL-429: plain black steel sights, tall enough to be seen through the dot's window.",
        when: "The dot's battery dies, or its lens fogs or cracks: the sights are already lined up behind the glass." },
      { slot: "light", id: "fx-pl-tlr7x", what: "Streamlight TLR-7 X USB: 500 lumens from a compact light with a switch on each side. It runs on its rechargeable pack or a CR123A battery.",
        when: "A dark parking lot or a power cut at home: see and identify before anything else. Carrying it takes a holster made for this pistol with this light." },
    ] },
  { id: "g43x", type: "handgun", tab: "GLOCK 43X MOS", role: "Slim everyday carry", cal: "9MM", plat: "pistol", fa: "glock-43x-mos",
    title: "GLOCK 43X MOS, slim carry", gun: "GLOCK G43X MOS · 9mm · 3.41\" barrel · 10+1",
    blurb: "A slim single-stack 9mm for carrying all day, with the two add-ons made to fit it: Holosun's enclosed EPS Carry dot and the Streamlight light built for its short rail.",
    gunWhat: "GLOCK's slimline 9mm: a slide 22 mm wide, a full-length grip, 10 rounds, a slide cut for small red dots and a one-slot rail on the frame.",
    gunWhen: "Carrying concealed every day, summer clothes included, where a double-stack pistol is too thick to hide.",
    gunBox: ["Two 10-round magazines and fixed GLOCK sights. GLOCK ships no adapter plates with its slimline MOS pistols", ["kyG43x", "glkMos"]],
    gunLinks: [["GLOCK", "glkG43x"]],
    parts: [
      { slot: "optic", id: "po-eps", what: "Holosun EPS Carry: a red dot sealed inside its own housing, with a 2 MOA dot, a 32 MOA circle or both. The adapter plate that fits it to the 43X's slide comes in the optic's box.",
        when: "A carry gun lives under a shirt, against your body. A sealed dot keeps working when an open one would have lint or a drop of sweat sitting on its emitter." },
      { slot: "light", id: "fx-pl-tlr7sub", what: "Streamlight TLR-7 X Sub: 500 lumens in the version made for the one-slot rail of the GLOCK 43X MOS and 48 MOS. One CR123A battery; 2.39 ounces.",
        when: "Walking the dog or crossing a parking garage at night: you can see and identify what is in front of you. It takes a holster made for the 43X with this light." },
    ] },
  { id: "fn509", type: "handgun", tab: "FN 509 Midsize Tactical", role: "Suppressor-ready 9mm", cal: "9MM", plat: "pistol", fa: "fn-509-midsize-tactical",
    title: "FN 509 Tactical, suppressed", gun: "FN 509 Midsize Tactical · 9mm · 4.5\" threaded barrel · 15+1",
    blurb: "FN set this pistol up for a suppressor and a red dot at the factory: a threaded barrel, tall night sights and an optic cut. Here it wears a Trijicon RMR, a SilencerCo Omega 9K and a 1,000-lumen light.",
    gunWhat: "A striker-fired 9mm with a 4.5-inch cold-hammer-forged barrel threaded 1/2x28, suppressor-height night sights, FN's Low-Profile Optics-Mounting System and an ambidextrous slide stop and magazine release.",
    gunWhen: "A home-defense or range pistol you mean to run suppressed: what a suppressor and a dot need is already on it.",
    gunBox: ["One 15-round and one 24-round magazine, suppressor-height night sights, a thread cap and FN's optic adapter plates", ["fn509mt", "fn509mtLp"]],
    parts: [
      { slot: "optic", id: "po-rmr", what: "Trijicon RMR Type 2: the open red dot that duty pistols are measured against. FN's adapter plate for it comes with the pistol.",
        when: "A suppressor's body blocks ordinary sights. The dot sits above it, and so do the tall night sights FN ships on this pistol." },
      { slot: "muzzle", id: "fx-pm-omega9k", what: "SilencerCo Omega 9K: a short 9mm suppressor, 4.54 inches and 7.3 ounces. On a pistol it needs a booster piston so the slide can cycle; this price is the suppressor and the 1/2x28 piston together.",
        when: "Home defense: a 9mm fired in a hallway with no ear protection can damage your hearing for good. A suppressor takes the worst of the blast and flash away. It does not make a pistol silent.",
        links: [["SilencerCo pistons", "scoPiston"]] },
      { slot: "light", id: "pl-tlr1", what: "Streamlight TLR-1 HL: 1,000 lumens and 20,000 candela from two CR123A batteries, with a paddle switch you can reach with either hand.",
        when: "A noise downstairs at 2 a.m.: enough light to fill a room and identify who is there before anything else." },
    ] },
  { id: "prodigy", type: "handgun", tab: "Springfield Prodigy", role: "Double-stack 1911", cal: "9MM", plat: "m1911", fa: "springfield-armory-prodigy-5-9mm",
    title: "Springfield Prodigy, duty-ready", gun: "Springfield Armory 1911 DS Prodigy · 9mm · 5\" bull barrel · 17+1",
    blurb: "A 1911 trigger with 17 rounds of 9mm in the grip. This one carries Aimpoint's sealed ACRO P-2 on Springfield's own optic plate and a SureFire X300 on the rail.",
    gunWhat: "A double-stack 1911: a forged steel frame with a polymer grip module, a 5-inch match-grade bull barrel, an ambidextrous safety, a Picatinny rail and a slide cut for Springfield's Agency Optic System (AOS) plates.",
    gunWhen: "Anyone who wants a 1911's short, straight trigger without stopping at eight rounds: matches, duty use or the nightstand.",
    gunBox: ["One 17-round and one 20-round magazine, a fibre-optic front sight and a black serrated rear sight", "sprProd"],
    parts: [
      { slot: "optic", id: "po-acro", what: "Aimpoint ACRO P-2: a 3.5 MOA red dot sealed in a closed housing. Aimpoint gives it 50,000 hours, over five years, left switched on with one CR2032 battery.",
        when: "A pistol kept ready for duty or the home: the dot is already on when you pick it up, and rain, dust and lint cannot reach the emitter." },
      { slot: "opticPlate", id: "fit-spr-aos-a18b", tie: "optic", what: "Springfield's AOS plate for the ACRO. Each AOS plate is machined from steel for one optic pattern and carries its own rear sight.",
        when: "The Prodigy ships with a cover plate where the optic goes, and the rear sight is on it. The plate for your optic replaces both." },
      { slot: "light", id: "pl-x300", what: "SureFire X300U-B: 1,000 lumens on the frame's Picatinny rail.",
        when: "A low-light stage at a match, or a noise in the house at night: see and identify before anything else." },
    ] },
  { id: "garrison", type: "handgun", tab: "Springfield 1911 Garrison", role: "The classic .45", cal: ".45", plat: "m1911", fa: "springfield-1911-garrison-45-acp",
    title: "A classic 1911 in .45", gun: "Springfield Armory 1911 Garrison · .45 ACP · 5\" barrel · 7+1",
    blurb: "John Browning's pistol much as it has been carried since 1911: all steel, single-stack, .45 ACP. Two small changes make it easier to live with: an eight-round Wilson magazine and G10 grips.",
    gunWhat: "A full-size 1911 with a forged carbon steel frame and slide, a 5-inch stainless match-grade barrel, low-profile three-dot sights and thin checkered wood grips. It weighs 37 ounces.",
    gunWhen: "The pistol to own if you want to know why people still love a design from 1911: a short, straight trigger, and enough steel to soak up the .45's recoil.",
    gunBox: ["One 7-round magazine, low-profile combat three-dot sights and thinline wood grips", "sprGar"],
    parts: [
      { slot: "magazine", id: "m19-mag-8", what: "Wilson Combat 47D: a stainless eight-round magazine with a polymer base pad, one of the best-known 1911 magazines made.",
        when: "The Garrison ships with one seven-round magazine. A match or a class takes several more, and each of these holds one more round." },
      { slot: "grips", id: "m19-gr-g10", what: "VZ Operator II: grips machined from G10, a fibreglass laminate, with a texture that bites harder than checkered wood.",
        when: "Sweaty hands at a summer match, or rain: the pistol stays put. VZ makes them in standard and Slim Line thickness, and the Garrison ships with thin grips, so check which your pistol's grip screws take before you order." },
    ] },
  { id: "fnx45", type: "handgun", tab: "FN FNX-45 Tactical", role: "Suppressed .45", cal: ".45", plat: "hammer", fa: "fnx-45-tactical",
    title: "FNX-45 Tactical, suppressed", gun: "FN FNX-45 Tactical · .45 ACP · 5.3\" threaded barrel · 15+1",
    blurb: "Fifteen rounds of .45 ACP, a hammer you can see and a barrel threaded for a suppressor. Here it wears a Trijicon RMR on the plate FN puts in the box, a Rugged Obsidian 45 and a SureFire X300.",
    gunWhat: "A hammer-fired, double-action/single-action .45 with a polymer frame, a 5.3-inch cold-hammer-forged stainless barrel threaded .578x28, raised Trijicon night sights, a slide cut for a red dot and fully ambidextrous controls.",
    gunWhen: "Standard .45 ACP is subsonic, so it suppresses well. This is the pistol for a full-size suppressed .45 at home or at the range.",
    gunBox: ["Two 15-round magazines, raised Trijicon night sights, two mounting bases for red dots, a thread protector and four backstraps", "fnFnx45"],
    parts: [
      { slot: "optic", id: "po-rmr", what: "Trijicon RMR Type 2 red dot on the slide. FN's mounting plate for it comes in the pistol's box.",
        when: "With a suppressor on, its body blocks ordinary sights. The dot sits above it, and so do the raised night sights FN fits for suppressor use." },
      { slot: "muzzle", id: "fx-hf-obsidian45", what: "Rugged Obsidian 45: a modular .45 suppressor, 8.6 inches and 12.8 ounces at full length, or 6.7 inches with its front module off. The piston in its box is threaded .578x28, the thread on this barrel.",
        when: "Standard .45 ACP ammunition is subsonic, so there is no supersonic crack; a suppressor takes away most of what is left. It does not make the pistol silent.",
        links: [["Rugged Suppressors", "rugObs45"]] },
      { slot: "light", id: "pl-x300", what: "SureFire X300U-B: 1,000 lumens on the frame's accessory rail.",
        when: "Home defense at night: identify who is in the room before anything else. With a light and a suppressor on, this is a nightstand and range pistol more than a carry gun." },
    ] },
  { id: "g20", type: "handgun", tab: "GLOCK 20 V MOS", role: "10mm for the backcountry", cal: "10MM", plat: "pistol", fa: "glock-20-v-mos",
    title: "GLOCK 20 in 10mm, for the backcountry", gun: "GLOCK G20 V MOS · 10mm Auto · 4.61\" barrel · 15+1",
    blurb: "Fifteen rounds of 10mm Auto for the woods, with a sealed Trijicon RCR dot that rain and mud cannot block and a 1,000-lumen light.",
    gunWhat: "GLOCK's full-size 10mm: a 4.61-inch barrel, 15 rounds and a slide cut for an optic (MOS). The seller lists one MOS adapter plate and three magazines in the box.",
    gunWhen: "A sidearm for hiking, fishing and hunting in bear and hog country, where 10mm Auto's extra power over 9mm is the point.",
    gunBox: ["Three 15-round magazines and one MOS adapter plate", "swhG20"],
    gunLinks: [["Palmetto State Armory", "psaG20", "$620.99"], ["GLOCK", "glkG20"]],
    parts: [
      { slot: "optic", id: "po-rcr", what: "Trijicon RCR: a 3.25 MOA red dot sealed in a closed housing, on the same footprint as the RMR. It sits on the MOS adapter plate from the pistol's box.",
        when: "Rain, snow, mud and pine needles: a sealed dot keeps its emitter clear where an open one can get blocked. Out here that matters more than at the range." },
      { slot: "light", id: "pl-tlr1", what: "Streamlight TLR-1 HL: 1,000 lumens and 20,000 candela from two CR123A batteries, with a paddle switch you can reach with either hand.",
        when: "Something is moving outside the tent at 3 a.m.: you need to see what it is, and how far away, before anything else." },
    ] },
  { id: "sw686", type: "handgun", tab: "S&W 686 Plus", role: "Seven-shot .357 revolver", cal: ".357", plat: "revolver", fa: "smith-wesson-686-plus-4",
    title: "S&W 686 Plus with a red dot", gun: "Smith & Wesson Model 686 Plus · .357 Magnum · 4.13\" barrel · 7 shots",
    blurb: "The stainless .357 revolver, with seven chambers where most have six. An EGW mount puts a Trijicon RMR where the rear sight was; a softer grip and a speedloader round it out.",
    gunWhat: "A stainless-steel L-frame revolver: seven shots of .357 Magnum, a red ramp front sight, an adjustable white-outline rear sight and a synthetic grip. It fires .38 Special too.",
    gunWhen: "The range, the woods and the nightstand: no slide to rack and no magazine to seat, and with .38 Special it is gentle enough to learn on.",
    gunBox: ["A red ramp front sight, an adjustable white-outline rear sight and a synthetic grip", "sos686"],
    gunLinks: [["Sportsman's Outdoor Superstore", "sos686"]],
    parts: [
      { slot: "optic", id: "po-rmr", what: "Trijicon RMR Type 2 red dot on top of the frame: one dot to put on the target, in place of lining up a front and a rear sight.",
        when: "Longer shots at the range or on a hunt, or eyes that can no longer keep a front sight sharp: a 4-inch .357 is accurate enough to make use of the help." },
      { slot: "opticMount", id: "rv-egw-sw-rmr", tie: "optic", what: "EGW's red dot mount for Smith & Wesson revolvers, cut for the RMR pattern: 7075 aluminium, for K, L, N and X frames that are drilled and tapped under the rear sight. It takes the rear sight's place.",
        when: "It is what lets an RMR sit on a 686, which has no rail above the frame. With it on, the dot is the rear sight.",
        links: [["Brownells", "brnEgwSwRmr", "$44.99"]] },
      { slot: "grips", id: "vx-gr-hogue-tamer", what: "Hogue Tamer Monogrip: a one-piece rubber grip with a cushioned insert over the backstrap, where a magnum's recoil lands. This model gives the round-butt frame a fuller, square-butt shape.",
        when: "A box of full-power .357 Magnum at the range: the same revolver, without the sting that makes you flinch by the twentieth shot." },
      { slot: "speedloader", id: "fx-sl-hks-587a", what: "HKS 587-A: holds seven cartridges in a ring. Line them up with the chambers, twist the knob and all seven drop in at once.",
        when: "Loading a revolver one round at a time is slow. A speedloader in a pocket is a second full cylinder, ready in a few seconds." },
    ] }
);

// ==========================================================================
// Sniper rifles (bolt-action), after the Ruger Precision Rifle in real_home.js
// ==========================================================================

// ---------- prices read 2026-12-20 (an older day at the end: the seller's page was a copy stored that day)
gsxBuildPrice("ba-op-pst", 999.99, "retail", "Primary Arms", "https://www.primaryarms.com/vortex-optics-viper-pst-gen-ii-5-25x50-ffp-ebr-7c-moa-riflescope_3", "Vortex Viper PST Gen II 5-25x50 FFP, EBR-7C MOA reticle (PST-5256)", "2026-12-14");
gsxBuildPrice("ba-op-dbt", 399.99, "retail", "Primary Arms", "https://www.primaryarms.com/vortex-optics-diamondback-tactical-4-16x44-ffp-rifle-scope-mrad", "Vortex Diamondback Tactical 4-16x44 FFP, EBR-2C MRAD reticle (DBK-10027)", "2026-12-18");
gsxBuildPrice("ba-op-vxf", 399.99, "retail", "Adorama", "https://www.adorama.com/leupold-vx-freedom-3-9-x-40-riflescope/p/ld174182", "Leupold VX-Freedom 3-9x40 CDS, Duplex reticle (174182)");
gsxBuildPrice("bp-harris", 124.99, "retail", "Primary Arms", "https://www.primaryarms.com/harris-bipod-6-9-inch-notched-legs-swivel", "Harris S-BRM 6-9\" bipod: notched legs, swivel head", "2026-12-19");
gsxBuildPrice("fx-rg-vortex-pmr30", 135.99, "retail", "Sportsman's Warehouse", "https://www.sportsmans.com/hunting-gear-supplies/optics-binoculars-scopes-rangefinders/scope-rings-bases/vortex-30mm-precision-matched-rings-126in-height/p/1623804", "Vortex Precision Matched Rings, 30 mm, 1.26\" (PMR-30-126; list $159.99)");
gsxBuildPrice("fx-rg-vortex-pro30m", 79, "retail", "EuroOptic", "https://www.eurooptic.com/vortex-pro-30mm-medium-100-scope-rings-pr30-m", "Vortex Pro Series rings, 30 mm, medium 1.00\" (PR30-M; list $119.99)");
gsxBuildPrice("fx-rg-leupold-or1l", 59.99, "retail", "Sportsman's Warehouse", "https://www.sportsmans.com/hunting-gear-supplies/optics-binoculars-scopes-rangefinders/scope-rings-bases/leupold-open-range-cross-slot-rings-1in-low-matte-black/p/1692437", "Leupold Open Range Cross-Slot rings, 1\", low, matte (180943)");
gsxBuildPrice("fx-mz-omega300-dt", 594.15, "retail", "Primary Arms", "https://www.primaryarms.com/silencerco-omega-300-dt-30-cal-suppressor", "SilencerCo Omega 300 DT (SU5400), with its direct-thread mount and Anchor brake", "2026-12-19");
gsxBuildPrice("fx-bm-magpul-well700", 69.95, "msrp", "Magpul", "https://magpul.com/bolt-action-magazine-well-hunter-700-stock.html", "Magpul Bolt Action Magazine Well for the Hunter 700 stock (MAG497), with one PMAG 5 7.62 AC");
gsxBuildFaPrice("bergara-b14-hmr-65cm", 1099.99, "retail", "Bass Pro Shops", "https://www.basspro.com/shop/en/bergara-b-14-hmr-bolt-action-rifle-3653081", "Bergara B-14 HMR, 6.5 Creedmoor, 22\", graphite black Cerakote (B14S352C)");
gsxBuildFaPrice("remington-700-sps-308", 799.99, "retail", "Kittery Trading Post", "https://www.kitterytradingpost.com/remarms-700-sps-308-win", "RemArms Model 700 SPS, .308 Winchester, 24\"");
gsxBuildFaPrice("ruger-american-gen2-308", 609.99, "retail", "KYGUNCO", "https://www.kygunco.com/product/ruger-46902-american-308-win-20-threaded-3rd-gun-metal-gray", "Ruger American Gen II, .308 Winchester, 20\" threaded (46902)");

// ---------- sources for how each rifle ships
gsxBuildSrc("bpHmr", "Bass Pro Shops: Bergara B-14 HMR, 6.5 Creedmoor, 22\", B14S352C ($1,099.99; #6-contour threaded barrel, curved trigger set at 3 lb, a 5-round AICS magazine, drilled and tapped for Remington 700-style bases; firearms ship to a store)", "https://www.basspro.com/shop/en/bergara-b-14-hmr-bolt-action-rifle-3653081");
gsxBuildSrc("hoHmr", "Hinterland Outfitters: Bergara B14S352C (22\" #6-contour barrel, 1:8 twist, threaded 5/8x24 with a thread protector; AICS-type magazine included, 5+1)", "https://www.hinterlandoutfitters.com/bergara-b14s352c-174127.html");
gsxBuildSrc("berHmr", "Bergara: B-14 HMR", "https://www.bergara.online/us/rifles/b14/hmr-rifle/");
gsxBuildSrc("ktpSps", "Kittery Trading Post: RemArms Model 700 SPS .308 Win 24\" ($799.99; hammer-forged matte blued barrel, 4-round magazine, X-Mark Pro trigger, synthetic stock with overmolded grip panels)", "https://www.kitterytradingpost.com/remarms-700-sps-308-win");
gsxBuildSrc("remSps", "RemArms: Model 700 SPS (4-round magazine with a hinged floorplate; receiver drilled and tapped, no base)", "https://www.remarms.com/rifles/bolt-action/model-700/model-700-sps");
gsxBuildSrc("kyRag2", "KYGUNCO: Ruger American Gen II .308, 46902 ($609.99; radial-port muzzle brake, one 3-round magazine, Picatinny scope base; ships to an FFL)", "https://www.kygunco.com/product/ruger-46902-american-308-win-20-threaded-3rd-gun-metal-gray");
gsxBuildSrc("paRpr", "Primary Arms: Ruger Precision Rifle, 6.5 Creedmoor, 24\", 18095 ($1,649.99, out of stock when read 2026-12-21; smoked bronze Cerakote, two 10-round Magpul PMAGs, hybrid muzzle brake, Magpul MOE-K2-XL grip)", "https://www.primaryarms.com/ruger-precision-rifle-6-5-creedmoor-bolt-action-rifle-24in-10");
gsxBuildSrc("rugRag2", "Ruger: American Rifle Generation II, 46902 (MSRP $769; 20\" spiral-fluted barrel threaded 5/8\"-24 with a factory radial-port brake, one AI-style 3-round magazine, Marksman Adjustable trigger 3 to 5 lb, one-piece Picatinny base, steel sling swivel studs, 6.4 lb)", "https://ruger.com/products/americanRifleGenII/specSheets/46902.html");

// ---------- parts the catalog does not hold under these names (copies of a catalog part, drawn with its shape)
// Rings for 30 mm and 1-inch tubes. p.gsxTube: the bolt fit rules block them on a scope with another tube
// (gsxBoltRingTube in real_fit_bolt.js), as they do Vortex's 34 mm rings.
gsxBuildCopy("bolt", "rings", "ba-rg-auto", "fx-rg-vortex-pmr30", { brand: "Vortex", name: "Precision Matched Rings, 30 mm, 1.26\" high", price: 135.99,
  blurb: "Matched pair of 30 mm rings, tall enough for a 50 mm objective.", p: { gsxTube: 30 } });
gsxBuildCopy("bolt", "rings", "ba-rg-auto", "fx-rg-vortex-pro30m", { brand: "Vortex", name: "Pro Series rings, 30 mm, medium (1.00\")", price: 79,
  blurb: "Aluminium 30 mm rings for Picatinny or Weaver bases, medium height.", p: { gsxTube: 30 } });
gsxBuildCopy("bolt", "rings", "ba-rg-auto", "fx-rg-leupold-or1l", { brand: "Leupold", name: "Open Range Cross-Slot rings, 1\", low (0.77\")", price: 59.99,
  blurb: "Aluminium 1-inch rings for Picatinny or Weaver bases, 0.77 inches high.", p: { gsxTube: 25.4 } });
// SilencerCo sells the Omega 300 today as the Omega 300 DT (SU5400), with a direct-thread mount; Silencer Shop lists the
// earlier Omega 300 package (ASR mount and brake) as discontinued. The suppressor planner's Omega 300 record applies.
gsxBuildCopy("bolt", "muzzle", "ba-mz-omega", "fx-mz-omega300-dt", { name: "Omega 300 DT suppressor", price: 594.15,
  blurb: "SilencerCo's .30-caliber suppressor, rated from 5.56 NATO to .300 Win Mag. Its box holds a 5/8x24 direct-thread mount and a .30-cal Anchor brake.",
  specs: [["Length", "6.98\""], ["Weight", "12.6 oz"], ["Rated", ".223 Rem / 5.56 NATO to .300 Win Mag"], ["In the box", "5/8x24 direct-thread mount, .30-cal Anchor brake, tools"]] }, true);
// Magpul's magazine well for the Hunter 700 stock takes the place of the factory bottom metal so the rifle feeds from
// AICS-pattern magazines (the stock alone keeps the hinged floorplate). Its box holds one PMAG 5 7.62 AC: on the build
// that magazine goes on and off with the well (also) and adds nothing to the total (gsxBoxOf).
gsxBuildCopy("bolt", "bottomMetal", "ba-bm-factory", "fx-bm-magpul-well700", { brand: "Magpul", name: "Bolt Action Magazine Well, Hunter 700 stock", price: 69.95,
  blurb: "Polymer magazine well and trigger guard for the Hunter 700 short-action stock. It takes AICS-pattern short-action magazines, and one PMAG 5 7.62 AC comes with it." });
gsxBuildCopy("bolt", "magazine", "ba-mag-aics5", "fx-mag-pmag5-well", { name: "PMAG 5 7.62 AC (comes with the magazine well)", price: 0,
  blurb: "Five-round AICS-pattern polymer magazine for .308 Winchester, in the box with Magpul's magazine well.",
  p: { gsxInBox: 1, gsxBoxOf: "magazine well", gsxSetName: "Bolt Action Magazine Well", gsxOnlyFa: ["remington-700-sps-308"] } });

// ---------- how each rifle ships (makers' and sellers' pages above). The base bolt rifle is a Remington 700, and three of
// its factory parts carried Remington's name on every maker's rifle: "Remington X-Mark Pro trigger", "Remington Factory
// round knob" and "Remington BDL internal magazine". They become generic factory parts like the platform's other
// stand-ins (GSX_FEAT_REN), and each featured rifle names its maker's own: the Model 700 SPS keeps the X-Mark Pro
// (Kittery Trading Post's listing), the Bergara and the Rugers get theirs.
GSX_FEAT_REN.bolt = {
  trigger: { "ba-tr-factory": { brand: "Factory", name: "Factory trigger", blurb: "The trigger the rifle ships with." } },
  boltKnob: { "ba-bk-std": { brand: "Factory", name: "Factory bolt knob", blurb: "The knob that comes on the bolt handle." } },
  magazine: { "ba-mag-flush": { brand: "Factory", name: "Internal magazine, hinged floorplate" } }
};
gsxBuildFactory("bolt", "bergara-b14-hmr-65cm", "hmr", {
  stock: ["ba-st-hunter", "Bergara", "HMR molded stock with mini-chassis", "Molded synthetic stock with an integrated mini-chassis, an adjustable cheekpiece, length-of-pull spacers, a near-vertical grip and QD flush cups for a sling."],
  barrel: ["ba-bbl-me-24t", "Bergara", "22\" #6-contour barrel, 1:8 twist, threaded 5/8x24", "4140 chromoly steel, free-floated, with a thread protector on the muzzle.", { len: 22, lengthIn: 22 }],
  magazine: ["ba-mag-fd5", "Bergara", "5-round AICS-pattern magazine", "The detachable magazine the rifle ships with."],
  trigger: ["ba-tr-factory", "Bergara", "Curved trigger, set at 3 lb", "The trigger the rifle ships with, set at 3 lb."],
  boltKnob: ["ba-bk-std", "Bergara", "Factory bolt knob", "The knob that comes on the bolt handle."],
}, "Bergara's Hunting & Match Rifle: a 22-inch #6-contour barrel threaded 5/8x24, a 5-round AICS-pattern detachable magazine, and a molded stock with an integrated mini-chassis, an adjustable cheekpiece and QD flush cups.");
gsxBuildFactory("bolt", "remington-700-sps-308", "sps", {
  stock: ["ba-st-hogue", "Remington", "SPS synthetic stock, overmolded grip panels", "Matte black synthetic stock with overmolded grip panels."],
  barrel: ["ba-bbl-sp-24", "Remington", "24\" hammer-forged barrel, matte blued", "Carbon steel, 1:10 twist. Not threaded."],
  trigger: ["ba-tr-factory", "Remington", "X-Mark Pro trigger", "Remington's factory trigger: a curved blade and a pull the owner can adjust."],
  boltKnob: ["ba-bk-std", "Remington", "Factory round knob", "The standard ball knob on the Model 700's bolt handle."],
}, "RemArms' Model 700 SPS: a 24-inch hammer-forged barrel, a 4-round internal magazine with a hinged floorplate and a black synthetic stock with overmolded grip panels. The receiver is drilled and tapped for a scope base.");
gsxBuildFactory("bolt", "ruger-american-gen2-308", "rag2", {
  stock: ["ba-st-hogue", "Ruger", "American Gen II stock, gray splatter", "Synthetic stock: a removable spacer sets the length of pull at 13.75 or 12 inches, and the low comb fitted at the factory comes off.", null, { tags: ["aics"] }],
  barrel: ["ba-bbl-me-20t", "Ruger", "20\" spiral-fluted barrel, threaded 5/8-24", "Cold hammer-forged, medium contour, Cerakote gun metal gray, with Ruger's radial-port brake fitted."],
  muzzle: ["ba-mz-lb", "Ruger", "Radial-port muzzle brake", "The brake Ruger fits at the factory, on the barrel's 5/8-24 thread."],
  magazine: ["ba-mag-fd5", "Ruger", "3-round AI-style magazine", "The detachable magazine the rifle ships with.", { rounds: 3 }],
  trigger: ["ba-tr-factory", "Ruger", "Marksman Adjustable trigger", "Ruger's factory trigger: the pull adjusts from 3 to 5 lb."],
  boltKnob: ["ba-bk-std", "Ruger", "Oversized bolt handle", "Ruger's oversized handle, threaded 5/16-24 so its knob can be replaced."],
}, "Ruger's second-generation American: a 20-inch spiral-fluted barrel with a radial-port brake, a 3-round AI-style magazine, a one-piece Picatinny base on the receiver, and a stock whose length of pull and comb height change with a spacer and a removable comb.");
// The Ruger Precision Rifle (one of the first five builds, real_home.js) as Ruger ships model 18095 (spec sheet read
// 2026-12-21): the Marksman Adjustable trigger (2.25 to 5 lb), two 10-round Magpul PMAGs, a 24-inch heavy-contour barrel
// (.850 inch at the muzzle, 5/8-24, 1:8) with Ruger's muzzle brake, and an oversized bolt handle threaded 5/16-24. The
// rifle had opened with the base's Remington trigger, a steel AICS magazine, a medium-contour barrel and no brake.
gsxBuildFactory("bolt", "ruger-precision-rifle", "rpr", {
  stock: ["ba-st-folding", "Ruger", "Ruger Precision Rifle folding, adjustable stock", "The stock folds on its hinge for a shorter rifle; length of pull (12 to 15.5 inches), comb height and buttpad height adjust. Magpul MOE-K2-XL grip."],
  barrel: ["ba-bbl-he-24t", "Ruger", "24\" heavy-contour barrel, 1:8 twist, threaded 5/8-24", "Cold hammer-forged chrome-moly steel with 5R rifling, .850 inch across at the muzzle, with Ruger's muzzle brake fitted."],
  muzzle: ["ba-mz-lb", "Ruger", "Ruger Precision Rifle muzzle brake", "The brake Ruger fits at the factory on the barrel's 5/8-24 thread: it takes out some of the recoil while keeping the blast to the sides down."],
  magazine: "ba-mag-aics10",
  trigger: ["ba-tr-factory", "Ruger", "Marksman Adjustable trigger", "Ruger's factory trigger: the pull adjusts from 2.25 to 5 lb from outside the rifle, with the wrench kept in the bolt shroud."],
  boltKnob: ["ba-bk-std", "Ruger", "Oversized bolt handle", "Ruger's oversized handle, threaded 5/16-24 so its knob can be replaced."],
}, "Ruger's chassis rifle in 6.5 Creedmoor: a 24-inch heavy-contour barrel with Ruger's muzzle brake, a Marksman Adjustable trigger, two 10-round Magpul PMAGs, a 15-inch M-LOK handguard and a folding, adjustable stock.");

// ---------- where to buy each part and rifle (src/real_buy.js), every page read 2026-12-20
Object.assign(GSX_BUY, {
  "fa:bergara-b14-hmr-65cm": [["Bass Pro Shops", "https://www.basspro.com/shop/en/bergara-b-14-hmr-bolt-action-rifle-3653081", 1099.99]],
  "fa:remington-700-sps-308": [["Kittery Trading Post", "https://www.kitterytradingpost.com/remarms-700-sps-308-win", 799.99]],
  "fa:ruger-american-gen2-308": [["KYGUNCO", "https://www.kygunco.com/product/ruger-46902-american-308-win-20-threaded-3rd-gun-metal-gray", 609.99]],
  "ba-op-pst": [["Primary Arms", "https://www.primaryarms.com/vortex-optics-viper-pst-gen-ii-5-25x50-ffp-ebr-7c-moa-riflescope_3", 999.99]],
  "ba-op-dbt": [["Primary Arms", "https://www.primaryarms.com/vortex-optics-diamondback-tactical-4-16x44-ffp-rifle-scope-mrad", 399.99]],
  "ba-op-vxf": [["Adorama", "https://www.adorama.com/leupold-vx-freedom-3-9-x-40-riflescope/p/ld174182", 399.99],
    ["Leupold", "https://www.leupold.com/vx-freedom-3-9x40-cds-duplex-riflescope", 399.99, "maker"]],
  "bo-egw-r700-sa-20": [["EGW", "https://egwguns.com/remington-700-picatinny-rails-all-egw-options/", 39.99]],
  "bo-egw-r700-sa-0": [["EGW", "https://egwguns.com/remington-700-picatinny-rails-all-egw-options/", 39.99]],
  "fx-rg-vortex-pmr30": [["Sportsman's Warehouse", "https://www.sportsmans.com/hunting-gear-supplies/optics-binoculars-scopes-rangefinders/scope-rings-bases/vortex-30mm-precision-matched-rings-126in-height/p/1623804", 135.99]],
  "fx-rg-vortex-pro30m": [["EuroOptic", "https://www.eurooptic.com/vortex-pro-30mm-medium-100-scope-rings-pr30-m", 79]],
  "fx-rg-leupold-or1l": [["Sportsman's Warehouse", "https://www.sportsmans.com/hunting-gear-supplies/optics-binoculars-scopes-rangefinders/scope-rings-bases/leupold-open-range-cross-slot-rings-1in-low-matte-black/p/1692437", 59.99],
    ["Leupold", "https://www.leupold.com/open-range-cross-slot-rings-1-low-matte", 49.99, "maker"]],
  "fx-mz-omega300-dt": [["Primary Arms", "https://www.primaryarms.com/silencerco-omega-300-dt-30-cal-suppressor", 594.15],
    ["SilencerCo", "https://silencerco.com/silencers/omega/", 699, "maker"]],
  "bp-harris": [["Primary Arms", "https://www.primaryarms.com/harris-bipod-6-9-inch-notched-legs-swivel", 124.99]],
  "ba-st-hunter": [["Magpul", "https://magpul.com/hunter-700-stock-remington-700-short-action.html", 269.95]],
  "fx-bm-magpul-well700": [["Magpul", "https://magpul.com/bolt-action-magazine-well-hunter-700-stock.html", 69.95]],
  "ba-sl-rls": [["Magpul", "https://magpul.com/rls-sling.html", 32.95]]
});

// ---------- the builds
GSX_FEAT.push(
  { id: "hmr", type: "sniper", tab: "Bergara B-14 HMR", role: "Hunting and match rifle", cal: "6.5 CM", plat: "bolt", fa: "bergara-b14-hmr-65cm",
    title: "Bergara B-14 HMR, set up for distance", gun: "Bergara B-14 HMR · 6.5 Creedmoor · 22\" threaded barrel",
    blurb: "One rifle for long shots at a match or on a hunt: a Vortex Viper PST Gen II 5-25x scope on a 20 MOA rail, a SilencerCo Omega 300 DT and a Harris bipod.",
    gunWhat: "Bergara's Hunting & Match Rifle: a 22-inch #6-contour barrel threaded 5/8x24, a detachable AICS-pattern magazine and a molded stock with an integrated mini-chassis, an adjustable cheekpiece and length-of-pull spacers. It weighs 9.6 pounds bare.",
    gunWhen: "Steel at a precision match, or elk and antelope across open country, with the same rifle.",
    gunBox: ["One 5-round AICS-pattern magazine, and a thread protector on the muzzle", "hoHmr"],
    gunLinks: [["Bass Pro Shops", "bpHmr", "$1,099.99"], ["Hinterland Outfitters", "hoHmr"], ["Bergara", "berHmr"]],
    parts: [
      { slot: "optic", id: "ba-op-pst", what: "Vortex Viper PST Gen II 5-25x50, first focal plane: the reticle's holdover marks stay true at every power, and the reticle lights up red for dawn and dusk.",
        when: "A 10-inch plate at 700 yards: dial the distance or hold on the reticle, then correct your second shot by what you saw through the scope." },
      { slot: "scopeBase", id: "bo-egw-r700-sa-20", tie: "optic", what: "EGW's one-piece Picatinny rail for Remington 700-pattern short actions, with 20 MOA of tilt built in. The B-14 takes Remington 700 bases.",
        when: "At long range the bullet drops so far that a scope can run short of elevation; the 20 MOA tilt leaves more of the turret for those shots." },
      { slot: "rings", id: "fx-rg-vortex-pmr30", tie: "optic", what: "Vortex Precision Matched Rings, 30 mm and 1.26 inches high, so the scope's 50 mm objective clears the barrel.",
        when: "Recoil and a rough truck ride to the range: rings that hold tight keep the scope, and your zero, where you left them." },
      { slot: "muzzle", id: "fx-mz-omega300-dt", what: "SilencerCo Omega 300 DT: a 7-inch suppressor rated up to .300 Win Mag, threaded straight onto the barrel with the mount in its box. It cuts blast and recoil; it does not make the rifle silent.",
        when: "Prone on the bipod: with less blast and recoil you stay on the scope and see your own hits, and the people next to you are spared the worst of the noise.",
        links: [["SilencerCo", "https://silencerco.com/silencers/omega/"]] },
      { slot: "bipod", id: "bp-harris", what: "Harris S-BRM: a bipod that clamps to the front sling swivel stud, with notched legs from 6 to 9 inches and a swivel head that lets the rifle tilt level.",
        when: "Lying on a slope above a valley: level the crosshair on uneven ground without moving the legs, then settle in for the shot." },
    ] },
  { id: "sps", type: "sniper", tab: "Remington 700 SPS", role: "Classic .308, upgraded", cal: ".308", plat: "bolt", fa: "remington-700-sps-308",
    title: "Remington 700 SPS in a Magpul stock", gun: "Remington 700 SPS · .308 Winchester · 24\" barrel",
    blurb: "The Model 700, made since 1962, set up for precision: a Magpul Hunter 700 stock with a detachable-magazine well, a Vortex Diamondback Tactical 4-16x scope and a Magpul bipod.",
    gunWhat: "RemArms' Model 700 SPS: a 24-inch hammer-forged barrel, a 4-round internal magazine with a hinged floorplate, an X-Mark Pro trigger and a black synthetic stock with overmolded grip panels. The receiver is drilled and tapped; no base comes with it.",
    gunWhen: "Deer and hogs out to a few hundred yards, then steel at the range. So many stocks, triggers and bases are made for the Model 700 that it can grow with you.",
    gunBox: ["A 4-round internal magazine with a hinged floorplate. No scope base", "remSps"],
    gunLinks: [["Kittery Trading Post", "ktpSps", "$799.99"], ["RemArms", "remSps"]],
    parts: [
      { slot: "optic", id: "ba-op-dbt", what: "Vortex Diamondback Tactical 4-16x44, first focal plane, with the EBR-2C MRAD reticle: marks for holdover and wind that stay true at every power.",
        when: "A buck at the far end of a bean field: hold the mark for the drop at that distance instead of guessing how high to aim." },
      { slot: "scopeBase", id: "bo-egw-r700-sa-0", tie: "optic", what: "EGW's one-piece Picatinny rail for Remington 700 short actions, flat (0 MOA). One piece keeps both rings in line.",
        when: "For hunting distances a flat rail is all you need, and its slots let you slide the scope to the right eye relief." },
      { slot: "rings", id: "fx-rg-vortex-pro30m", tie: "optic", what: "Vortex Pro Series rings, 30 mm, medium height (1.00 inch): aluminium rings that clamp to the Picatinny rail.",
        when: "Medium rings keep a 44 mm scope low over the barrel, so your cheek rests on the stock and the scope is in front of your eye when you shoulder the rifle." },
      { slot: "stock", id: "ba-st-hunter", what: "Magpul Hunter 700: reinforced polymer with an aluminium bedding block, a near-vertical grip, length-of-pull spacers and M-LOK slots in the forend. It drops in on the SPS's short action.",
        when: "A steadier hold from a bench or a blind: the grip keeps your wrist straight, and the bipod mounts straight to the forend." },
      { slot: "bottomMetal", id: "fx-bm-magpul-well700", tie: "stock", also: [["magazine", "fx-mag-pmag5-well"]],
        what: "Magpul's magazine well for the Hunter 700: it takes the place of the hinged floorplate, so the rifle feeds from AICS-pattern detachable magazines. One 5-round PMAG comes with it.",
        when: "Unloading at the truck: drop the magazine instead of emptying the floorplate into your hand, and carry a spare loaded." },
      { slot: "bipod", id: "bp-magpul", what: "Magpul Bipod for M-LOK: it mounts straight to the Hunter 700's M-LOK slots; the legs extend from 6.8 to 10.3 inches and the head tilts and pans.",
        when: "Prone at the range or over a pack on the ground: steady enough to see where each shot lands." },
    ] },
  { id: "rag2", type: "sniper", tab: "Ruger American Gen II", role: "First deer rifle on a budget", cal: ".308", plat: "bolt", fa: "ruger-american-gen2-308",
    title: "Ruger American Gen II, ready to hunt", gun: "Ruger American Gen II · .308 Winchester · 20\" threaded barrel",
    blurb: "An affordable rifle that is ready for deer season: a Leupold VX-Freedom 3-9x40 in Leupold rings on the factory rail, and a Magpul sling.",
    gunWhat: "Ruger's second-generation American: a 20-inch spiral-fluted barrel with a radial-port muzzle brake, a 3-round AI-style magazine, a Picatinny base already on the receiver and a stock that adjusts with a spacer and a removable comb. It weighs 6.4 pounds bare.",
    gunWhen: "Whitetail from a stand or a blind at 50 to 300 yards: light to carry all day, and the brake takes some of the .308's kick out for a new shooter.",
    gunBox: ["One 3-round magazine, the radial-port muzzle brake and a one-piece Picatinny scope base, already fitted", "rugRag2"],
    gunLinks: [["KYGUNCO", "kyRag2", "$609.99"], ["Ruger", "rugRag2"]],
    parts: [
      { slot: "optic", id: "ba-op-vxf", what: "Leupold VX-Freedom 3-9x40 with the plain Duplex crosshair, and Leupold's CDS elevation knob, which takes a dial made for your ammunition.",
        when: "Dawn at the edge of a food plot: on 3x the whole deer and what is around it fit in the scope; on 9x you can pick the spot behind the shoulder." },
      { slot: "rings", id: "fx-rg-leupold-or1l", tie: "optic", what: "Leupold Open Range Cross-Slot rings: 1-inch aluminium rings, 0.77 inches high, that clamp to the rifle's own Picatinny base.",
        when: "Low rings keep the scope close to the bore, so your cheek rests on the stock and the crosshair is there as soon as the rifle comes up." },
      { slot: "sling", id: "ba-sl-rls", what: "Magpul RLS: a plain two-point sling with an adjustable front loop. It connects to standard sling swivels (sold separately) on the rifle's studs.",
        when: "Walking to the stand before dawn with both hands free. When the deer steps out, wrap your arm in the loop to hold the rifle steadier sitting or kneeling." },
    ] }
);

// ==========================================================================
// Shotguns, after the Beretta A300 Ultima Patrol in real_home.js: two more semi-automatics and two pumps
// ==========================================================================
// prices from here on were read 2026-12-21
GSX_BUILDS_CHECKED = "2026-12-21";

// ---------- prices read 2026-12-21 (an older day at the end: the seller's page was a copy stored that day)
gsxBuildPrice("op-510c", 309.99, "retail", "Sportsman's Warehouse", "https://www.sportsmans.com/hunting-gear-supplies/optics-binoculars-scopes-rangefinders/red-dots/holosun-510-1x-open-reflex-sight/p/1507686", "Holosun HS510C open reflex sight, 2 MOA dot and 65 MOA circle, black");
gsxBuildPrice("fx-fe-mi-m4", 183.95, "retail", "Primary Arms", "https://www.primaryarms.com/midwest-industries-benelli-m4-m-lok-handguard", "Midwest Industries Benelli M4 M-LOK handguard (MI-BENM4-HG)");
gsxBuildPrice("fx-sc-mesa-m4", 119.99, "retail", "Primary Arms", "https://www.primaryarms.com/mesa-tactical-sureshell-carrier-and-rail-90880", "Mesa Tactical SureShell carrier and rail, Benelli M4, 6 shells (90880)", "2026-12-01");
gsxBuildPrice("fx-sc-mesa-moss", 87.99, "retail", "GunMag Warehouse", "https://gunmagwarehouse.com/mesa-tactical-sureshell-6-shot-side-saddle-for-mossberg-500-590a1-maverick-88.html", "Mesa Tactical SureShell 6-shell carrier for the Mossberg 500, 590A1 and Maverick 88 (90390)");
gsxBuildPrice("sg-st-sga", 118.70, "retail", "Primary Arms", "https://www.primaryarms.com/magpul-sga-stock-mossberg-500-590-590a1-black", "Magpul SGA stock, Mossberg 500/590/590A1, black (MAG490-BLK)");
gsxBuildFaPrice("benelli-m4-tactical-pistol-grip", 1999, "retail", "Bass Pro Shops", "https://www.basspro.com/shop/en/benelli-m4-tactical-semi-auto-shotgun-with-pistol-gripped-stock-1739490", "Benelli M4 Tactical with pistol-grip stock, 12 gauge, 18.5\" (11707)");
gsxBuildFaPrice("beretta-1301-tactical-mod-2", 1799, "retail", "KYGUNCO", "https://kygunco.com/product/beretta-j131m2tp18-1301-tactical-mod-2-black-pistol-grip-stock-12ga", "Beretta 1301 Tactical Mod. 2, 12 gauge, 18.5\", 7 rounds, black, pistol-grip stock (J131M2TP18)");
gsxBuildFaPrice("mossberg-590a1-m-lok", 919.99, "retail", "Sportsman's Warehouse", "https://www.sportsmans.com/shooting-gear-gun-supplies/shotguns/mossberg-590a1-m-lok-adjustable-stock-12-gauge-3in-parkerized-pump-action-shotgun-20in/p/1625188", "Mossberg 590A1 M-LOK, adjustable stock, 12 gauge, 20\", Parkerized (50769)");
gsxBuildFaPrice("maverick-88-security-18-5", 279.99, "retail", "Sportsman's Warehouse", "https://www.sportsmans.com/shooting-gear-gun-supplies/shotguns/mossberg-maverick-88-security-black-12-gauge-3in-pump-shotgun-185in/p/1382021", "Mossberg Maverick 88 Security, 12 gauge, 18.5\", black (31023)");

// ---------- sources for how each shotgun ships
gsxBuildSrc("bpM4", "Bass Pro Shops: Benelli M4 Tactical with pistol-gripped stock, 11707 ($1,999.00; 18.5\" barrel with one screw-in Modified choke tube, 5-round magazine tube, fully adjustable ghost-ring rear sight and white-dot front blade, 5.25\" Picatinny rail, 7.8 lb; firearms ship to a store)", "https://www.basspro.com/shop/en/benelli-m4-tactical-semi-auto-shotgun-with-pistol-gripped-stock-1739490");
gsxBuildSrc("benM4", "Benelli USA: M4 Tactical, 11703 and 11707 (MSRP $2,299; 18.5\", 5+1, ghost-ring sights, \"Picatinny rail is included\", receiver drilled and tapped, standard choke tube M, 14 3/8\" length of pull, 7.8 lb)", "https://www.benelliusa.com/node/74");
gsxBuildSrc("kyB1301", "KYGUNCO: Beretta 1301 Tactical Mod. 2, 12 ga, 18.5\", 7 rounds, black, J131M2TP18 ($1,799; ghost-ring rear and blade front sights, an M-LOK and QD barrel clamp, one OptimaBore HP choke (IC), 6.4 lb; ships to an FFL)", "https://kygunco.com/product/beretta-j131m2tp18-1301-tactical-mod-2-black-pistol-grip-stock-12ga");
gsxBuildSrc("berB1301", "Beretta: 1301 Tactical Mod. 2 (B-Link gas system, Pro-Lifter, semi-flat tactical trigger, \"three sections of M-Lok\" on a knurled forend; black, FDE, OD green or gray)", "https://beretta.com/en-us/product/1301-tactical-mod--2-fde-FA0116");
gsxBuildSrc("swM590", "Sportsman's Warehouse: Mossberg 590A1 M-LOK, adjustable stock, 12 ga, 20\", Parkerized, 50769 ($919.99; 8+1, ghost-ring sights, 6-position adjustable stock, M-LOK forend, 7.75 lb)", "https://www.sportsmans.com/shooting-gear-gun-supplies/shotguns/mossberg-590a1-m-lok-adjustable-stock-12-gauge-3in-parkerized-pump-action-shotgun-20in/p/1625188");
gsxBuildSrc("mosM590", "Mossberg: 590A1 9-Shot, 50769 (MSRP $1,086; 20\" heavy-walled cylinder-bore barrel, drilled and tapped receiver, ghost-ring sights, 6-position stock with a 10.5 to 14.25\" length of pull, M-LOK forend with slots on both sides and the bottom, bayonet lug)", "https://www.mossberg.com/590a1-m-lok-50769.html");
gsxBuildSrc("swMav", "Sportsman's Warehouse: Mossberg Maverick 88 Security, 12 ga, 18.5\", black, 31023 ($279.99; cylinder bore, 5+1, bead sight, synthetic stock, 14.5\" length of pull, 6.25 lb)", "https://www.sportsmans.com/shooting-gear-gun-supplies/shotguns/mossberg-maverick-88-security-black-12-gauge-3in-pump-shotgun-185in/p/1382021");
gsxBuildSrc("mosMav", "Mossberg: Maverick 88 Security, 31023 ($290; 18.5\" cylinder-bore barrel, 5+1, bead sight, black synthetic stock with a 14.5\" length of pull, cross-bolt safety, 6.25 lb)", "https://www.mossberg.com/maverick-88-security-31023.html");

// ---------- parts the catalog does not hold under these names (copies of a catalog part, drawn with its shape)
// Midwest Industries' aluminium handguard takes the place of the M4's factory forend; its M-LOK slots are what the
// shotgun fit rule needs before a light goes on ("Needs an M-LOK forend").
// Each is listed only on the guns its maker names (p.gsxOnlyFa): the M4 parts on the three catalogued M4s, Mesa's
// Mossberg carrier on the 500s, 590A1s and Maverick 88s.
var GSX_BUILD_M4S = ["benelli-m4-tactical", "benelli-m4-tactical-pistol-grip", "benelli-m4-h2o-tactical"];
var GSX_BUILD_MOSS_SC = ["mossberg-500-all-purpose-field", "mossberg-500-persuader", "mossberg-500-tactical", "mossberg-500-cruiser",
  "mossberg-590a1-9-shot", "mossberg-590a1-7-shot", "mossberg-590a1-m-lok", "maverick-88-security-18-5", "mossberg-maverick-88"];
gsxBuildCopy("shotgun", "forend", "sg-fe-940mlok", "fx-fe-mi-m4", { brand: "Midwest Industries", name: "Benelli M4 M-LOK handguard", price: 183.95, p: { gsxOnlyFa: GSX_BUILD_M4S },
  blurb: "A 12-inch aluminium handguard for the Benelli M4 with M-LOK slots; a 5-slot polymer M-LOK rail section comes with it.",
  specs: [["Length", "12\""], ["Weight", "8.7 oz"], ["Material", "6061 aluminium, hardcoat anodized"], ["In the box", "5-slot polymer M-LOK rail section"]] });
gsxBuildCopy("shotgun", "shellCarrier", "sg-sc-sureshell", "fx-sc-mesa-m4", { brand: "Mesa Tactical", name: "SureShell carrier and rail for the Benelli M4, 6 shells", price: 119.99, p: { gsxOnlyFa: GSX_BUILD_M4S },
  blurb: "Aluminium side carrier for six 12 gauge shells, with a 5.5-inch Picatinny rail across the top of the receiver." });
gsxBuildCopy("shotgun", "shellCarrier", "sg-sc-sureshell", "fx-sc-mesa-moss", { brand: "Mesa Tactical", name: "SureShell carrier for the Mossberg 500, 590A1 and Maverick 88, 6 shells", price: 87.99, p: { gsxOnlyFa: GSX_BUILD_MOSS_SC },
  blurb: "Aluminium side carrier for six 12 gauge shells, held to the receiver by a bracket made for these guns." });

// ---------- how each shotgun ships (makers' and sellers' pages above). The base shotgun's factory parts are a
// Mossberg's (18.5" barrel, bead, field stock): the Benelli and the Beretta get their own, the Mossbergs keep theirs
// where they match.
gsxBuildFactory("shotgun", "benelli-m4-tactical-pistol-grip", "m4", {
  barrel: ["sg-bbl-185", "Benelli", "18.5\" barrel, Modified choke tube", "18.5-inch barrel with a screw-in Modified choke tube."],
  tube: ["sg-tube-5", "Benelli", "5-round magazine tube", "Holds five shells, plus one in the chamber."],
  forend: ["sg-fe-m4", "Benelli", "M4 factory forend", "The synthetic forend the M4 ships with. It has no rail or M-LOK slots."],
  stock: ["sg-st-m4fixed", "Benelli", "Pistol-grip stock, black synthetic", "Fixed synthetic stock with a pistol grip and a recoil pad; 14 3/8-inch length of pull."],
  sights: ["sg-si-ghost", "Benelli", "Ghost-ring rear sight, white-dot front blade", "A fully adjustable ghost-ring rear sight and a white-dot front blade."],
}, "Benelli's M4 Tactical with a pistol-grip stock: the gas-operated 12 gauge the US military adopted as the M1014, with an 18.5-inch barrel, ghost-ring sights, a Picatinny rail on the receiver and a 5-round magazine tube.");
gsxBuildFactory("shotgun", "beretta-1301-tactical-mod-2", "b1301", {
  barrel: ["sg-bbl-185", "Beretta", "18.5\" barrel, OptimaBore HP choke (IC)", "18.5-inch barrel with a flush OptimaBore HP choke tube, improved cylinder."],
  tube: ["sg-tube-7", "Beretta", "7-round magazine tube", "Holds seven shells, plus one in the chamber."],
  forend: ["sg-fe-940mlok", "Beretta", "Knurled forend with three M-LOK sections", "Aggressively knurled forend with three sections of M-LOK slots for a light; the barrel clamp has an M-LOK slot and a QD socket."],
  stock: ["sg-st-m4fixed", "Beretta", "Pistol-grip stock", "Synthetic stock with a pistol grip and a 13-inch length of pull."],
  sights: ["sg-si-ghost", "Beretta", "Ghost-ring rear sight, blade front", "Ghost-ring rear and blade front sights, with a Picatinny rail on the receiver for an optic."],
}, "Beretta's 1301 Tactical Mod. 2: a gas-operated 12 gauge with the B-Link gas system, an 18.5-inch barrel, 7+1 shells, ghost-ring sights over a Picatinny rail, an M-LOK forend and a pistol-grip stock.");
// The A300 Ultima Patrol (one of the first five builds, real_home.js) shipped as the base shotgun's Mossberg stand-ins
// until the shotgun fit rule (real_fit_parts.js) showed them for what they are; its own parts, from its build's
// sources (American Rifleman, Beretta): a 19.1-inch barrel, 7+1, adjustable ghost-ring sights on a Picatinny rail, an
// M-LOK forend with QD sling points and a 13-inch length of pull.
gsxBuildFactory("shotgun", "beretta-a300-ultima-patrol", "a300", {
  barrel: ["sg-bbl-185", "Beretta", "19.1\" barrel", "19.1-inch barrel.", { len: 19.1, lengthIn: 19.1 }],
  tube: ["sg-tube-7", "Beretta", "7-round magazine tube", "Holds seven shells, plus one in the chamber."],
  forend: ["sg-fe-940mlok", "Beretta", "Forend with M-LOK slots and QD sling points", "Synthetic forend with M-LOK slots for a light and three QD sling points."],
  stock: ["sg-st-field", "Beretta", "Synthetic stock, 13\" length of pull", "Synthetic stock with a 13-inch length of pull."],
  sights: ["sg-si-ghost", "Beretta", "Adjustable ghost-ring sights", "Adjustable ghost-ring rear sight with protective wings, on the Picatinny rail on the receiver."]
}, "Beretta's A300 Ultima Patrol: a gas-operated 12 gauge with a 19.1-inch barrel, 7+1 shells, a Picatinny rail with adjustable ghost-ring sights, an M-LOK forend and enlarged controls and loading port.");
gsxBuildFactory("shotgun", "mossberg-590a1-m-lok", "m590", {
  barrel: ["sg-bbl-185", "Mossberg", "20\" heavy-walled barrel, cylinder bore", "Parkerized, heavy-walled, cylinder bore, with a bayonet lug.", { len: 20, lengthIn: 20 }],
  tube: "sg-tube-8",
  forend: ["sg-fe-moe", "Mossberg", "M-LOK forend", "Mossberg's polymer pump forend with M-LOK slots on both sides and the bottom."],
  stock: ["sg-st-leo", "Mossberg", "6-position adjustable stock", "Telescoping stock: the length of pull runs from 10.5 to 14.25 inches."],
  sights: "sg-si-ghost",
}, "Mossberg's 590A1 with an M-LOK forend and a 6-position stock: a 20-inch heavy-walled barrel, 8+1 shells, ghost-ring sights, a metal trigger guard and safety, and a receiver drilled and tapped for a rail.");
gsxBuildFactory("shotgun", "maverick-88-security-18-5", "mav88", {
  barrel: ["sg-bbl-185", "Maverick", "18.5\" barrel, cylinder bore, bead sight", "Blued 18.5-inch barrel, cylinder bore, with a bead front sight."],
  tube: ["sg-tube-5", "Maverick", "5-round magazine tube", "Holds five shells, plus one in the chamber."],
  forend: ["sg-fe-ribbed", "Maverick", "Synthetic ribbed forend", "The black synthetic pump forend the gun ships with."],
  stock: ["sg-st-field", "Maverick", "Black synthetic stock", "Fixed synthetic stock with a 14.5-inch length of pull."],
}, "Mossberg's Maverick 88 Security: an inexpensive pump 12 gauge with an 18.5-inch cylinder-bore barrel, 5+1 shells, a bead sight, a black synthetic stock and a cross-bolt safety.");

// ---------- where to buy each part and shotgun (src/real_buy.js), every page read 2026-12-21
Object.assign(GSX_BUY, {
  "fa:benelli-m4-tactical-pistol-grip": [["Bass Pro Shops", "https://www.basspro.com/shop/en/benelli-m4-tactical-semi-auto-shotgun-with-pistol-gripped-stock-1739490", 1999]],
  "fa:beretta-1301-tactical-mod-2": [["KYGUNCO", "https://kygunco.com/product/beretta-j131m2tp18-1301-tactical-mod-2-black-pistol-grip-stock-12ga", 1799]],
  "fa:mossberg-590a1-m-lok": [["Sportsman's Warehouse", "https://www.sportsmans.com/shooting-gear-gun-supplies/shotguns/mossberg-590a1-m-lok-adjustable-stock-12-gauge-3in-parkerized-pump-action-shotgun-20in/p/1625188", 919.99]],
  "fa:maverick-88-security-18-5": [["Sportsman's Warehouse", "https://www.sportsmans.com/shooting-gear-gun-supplies/shotguns/mossberg-maverick-88-security-black-12-gauge-3in-pump-shotgun-185in/p/1382021", 279.99]],
  "op-510c": [["Sportsman's Warehouse", "https://www.sportsmans.com/hunting-gear-supplies/optics-binoculars-scopes-rangefinders/red-dots/holosun-510-1x-open-reflex-sight/p/1507686", 309.99]],
  "fx-fe-mi-m4": [["Primary Arms", "https://www.primaryarms.com/midwest-industries-benelli-m4-m-lok-handguard", 183.95]],
  "fx-sc-mesa-m4": [["Primary Arms", "https://www.primaryarms.com/mesa-tactical-sureshell-carrier-and-rail-90880", 119.99]],
  "fx-sc-mesa-moss": [["GunMag Warehouse", "https://gunmagwarehouse.com/mesa-tactical-sureshell-6-shot-side-saddle-for-mossberg-500-590a1-maverick-88.html", 87.99]],
  "sg-st-sga": [
    ["Primary Arms", "https://www.primaryarms.com/magpul-sga-stock-mossberg-500-590-590a1-black", 118.70],
    ["Magpul", "https://magpul.com/sgastock-mossberg500-590-590a1.html", 124.95]]
});

// ---------- the builds
GSX_FEAT.push(
  { id: "m4", type: "shotgun", tab: "Benelli M4", role: "Duty semi-auto", cal: "12 GA", plat: "shotgun", fa: "benelli-m4-tactical-pistol-grip",
    title: "Benelli M4 Tactical, fully kitted", gun: "Benelli M4 Tactical · 12 gauge · 18.5\" barrel · 5+1",
    blurb: "The shotgun the US military adopted as the M1014, set up for the house and the match: an EOTech holographic sight, an M-LOK handguard with a SureFire light, and six spare shells on the receiver.",
    gunWhat: "Benelli's gas-operated 12 gauge with a pistol-grip stock: an 18.5-inch barrel, ghost-ring sights, a Picatinny rail on the receiver and a 5-round tube. Its two self-cleaning pistons run the action, and it cycles a wide range of loads.",
    gunWhen: "Home defense, a 3-gun stage, or anyone who wants the semi-auto shotgun militaries and police chose.",
    gunBox: ["A Picatinny rail on the receiver and one Modified choke tube", "bpM4"],
    gunLinks: [["Bass Pro Shops", "bpM4", "$1,999.00"], ["Benelli", "benM4"]],
    parts: [
      { slot: "optic", id: "op-exps3", what: "EOTech EXPS3-0 holographic sight: a 68 MOA ring around a 1 MOA dot, easy to find with both eyes open, on the receiver rail.",
        when: "Inside a house or on a 3-gun stage: put the ring on the target and fire; the dot in its center is for a slug at 50 yards." },
      { slot: "forend", id: "fx-fe-mi-m4", what: "Midwest Industries M-LOK handguard in place of the factory forend, which has nowhere to mount a light. A short M-LOK rail section comes with it.",
        when: "Anything you hang on the gun, a light first, goes on its M-LOK slots, and your support hand has a steady place to hold." },
      { slot: "light", id: "fx-li-m640df", tie: "forend", what: "SureFire M640DF Scout Light Pro on the handguard's M-LOK slots: 1,500 lumens, switched by the support hand.",
        when: "A noise in the house at night: you have to see and identify who or what it is before anything else." },
      { slot: "shellCarrier", id: "fx-sc-mesa-m4", what: "Mesa Tactical SureShell: six spare shells on the left side of the receiver, with a 5.5-inch Picatinny rail on top.",
        when: "The tube holds five. Six more on the receiver let you top off after a stage, or load a slug for a longer shot." },
    ] },
  { id: "b1301", type: "shotgun", tab: "Beretta 1301 Mod. 2", role: "Fast-cycling semi-auto", cal: "12 GA", plat: "shotgun", fa: "beretta-1301-tactical-mod-2",
    title: "Beretta 1301 Tactical Mod. 2, set up for the home", gun: "Beretta 1301 Tactical Mod. 2 · 12 gauge · 18.5\" barrel · 7+1",
    blurb: "Beretta's quick-cycling 12 gauge with a Holosun open reflex sight on its rail, a Streamlight on the M-LOK forend and six spare shells on a card.",
    gunWhat: "A gas-operated 12 gauge built on Beretta's B-Link system: an 18.5-inch barrel, seven shells in the tube, ghost-ring sights over a Picatinny rail, an M-LOK forend and a pistol-grip stock. It weighs about 6.5 pounds.",
    gunWhen: "Home defense for someone who wants a light, soft-shooting semi-auto that runs fast, or a defensive shotgun class.",
    gunBox: ["One OptimaBore HP choke tube (improved cylinder); a Picatinny rail on the receiver", "kyB1301"],
    gunLinks: [["KYGUNCO", "kyB1301", "$1,799.00"], ["Beretta", "berB1301"]],
    parts: [
      { slot: "optic", id: "op-510c", what: "Holosun HS510C: an open reflex sight with a 65 MOA circle around a 2 MOA dot, a solar panel that backs up the battery, and a quick-release mount for the receiver rail.",
        when: "Close range with buckshot, the circle is fast to find; for slugs at 50 yards, switch the reticle to the dot alone." },
      { slot: "light", id: "li-protac", what: "Streamlight ProTac Rail Mount HL-X: 1,000 lumens on the forend's M-LOK slots, with its M-LOK mount, a tail switch and a pressure switch in the box.",
        when: "Checking the yard or a dark garage: the light rides on the gun, so both hands stay on it." },
      { slot: "shellCarrier", id: "sg-sc-card", what: "Esstac card: six spare shells on a hook-and-loop card on the side of the receiver.",
        when: "Seven in the tube and one in the chamber, plus six on the card, or a slug ready to load for a longer shot." },
    ] },
  { id: "m590", type: "shotgun", tab: "Mossberg 590A1", role: "Duty pump-action", cal: "12 GA", plat: "shotgun", fa: "mossberg-590a1-m-lok",
    title: "Mossberg 590A1, light and spare shells", gun: "Mossberg 590A1 M-LOK · 12 gauge · 20\" barrel · 8+1",
    blurb: "Mossberg's heavy-duty pump, kept simple: its ghost-ring sights, a Streamlight on the M-LOK forend and six spare shells on the receiver.",
    gunWhat: "Mossberg's 590A1: a heavy-walled 20-inch barrel, 8+1 shells, a metal trigger guard and safety, ghost-ring sights, an M-LOK forend and a 6-position stock that fits a smaller shooter or one in body armor. The receiver is drilled and tapped for a rail.",
    gunWhen: "A shotgun for the house or the truck that runs every load you feed it, and a pump action that is easy to understand and keep running.",
    gunBox: ["Ghost-ring sights, a bayonet lug and a cleanout magazine cap", "mosM590"],
    gunLinks: [["Sportsman's Warehouse", "swM590", "$919.99"], ["Mossberg", "mosM590"]],
    parts: [
      { slot: "light", id: "li-protac", what: "Streamlight ProTac Rail Mount HL-X on the pump forend's M-LOK slots: 1,000 lumens. The light moves with the forend as you work the action.",
        when: "A power cut at night: see and identify before you do anything else, then work the pump without letting go of the light." },
      { slot: "shellCarrier", id: "fx-sc-mesa-moss", what: "Mesa Tactical SureShell: six spare shells in an aluminium carrier on the left of the receiver, held by a bracket made for the 590A1.",
        when: "Eight in the tube, one chambered, six on the side: load a slug from the carrier when a longer shot comes up." },
    ] },
  { id: "mav88", type: "shotgun", tab: "Maverick 88", role: "Home defense on a budget", cal: "12 GA", plat: "shotgun", fa: "maverick-88-security-18-5",
    title: "Maverick 88 Security, upgraded for under $500", gun: "Maverick 88 Security · 12 gauge · 18.5\" barrel · 5+1",
    blurb: "One of the least expensive new 12 gauges, made better where it counts: a Magpul SGA stock that fits more shooters, and six spare shells on the receiver.",
    gunWhat: "Mossberg's budget pump: an 18.5-inch cylinder-bore barrel, 5+1 shells, a bead sight and a cross-bolt safety. Its 14.5-inch length of pull is long for many shooters. This build has no weapon light: the gun's forend has no slots, and Magpul says its M-LOK forend for the 590 does not fit the Maverick 88, so keep a handheld light with it.",
    gunWhen: "A first shotgun for the house, or a gun to learn on before spending more.",
    gunBox: ["The gun with a black synthetic stock and forend, and a bead sight", "mosMav"],
    gunLinks: [["Sportsman's Warehouse", "swMav", "$279.99"], ["Mossberg", "mosMav"]],
    parts: [
      { slot: "stock", id: "sg-st-sga", what: "Magpul SGA: a drop-in stock with spacers that set the length of pull from about 12.3 to 14.3 inches, a grip angle that suits a pump, and sling loops on both sides. Magpul lists it for the Maverick 88.",
        when: "A shorter stock lets a smaller shooter, or anyone in a winter coat, mount the gun quickly and work the pump with the elbow tucked in." },
      { slot: "shellCarrier", id: "fx-sc-mesa-moss", what: "Mesa Tactical SureShell: six spare shells in an aluminium carrier on the receiver, made for the Maverick 88.",
        when: "The tube holds five: six more on the side, so a reload is always on the gun." },
    ] }
);

// ==========================================================================
// AK rifles: a classic Yugoslav AK, a 5.45x39 AK-74 and a milled Bulgarian side-folder
// ==========================================================================
GSX_FEAT_CALS["5.45x39"] = "5.45x39mm";

// ---------- prices read 2026-12-21 (an older day at the end: the seller's page was a copy stored that day)
gsxBuildPrice("fx-st-zhukov-yugo", 104.45, "retail", "Primary Arms", "https://www.primaryarms.com/magpul-zhukov-s-adjustable-ak-stock-yugo-black", "Magpul ZHUKOV-S stock, Yugo, black (MAG552-BLK)");
gsxBuildPrice("fx-st-zhukov-plum", 104.45, "retail", "Primary Arms", "https://www.primaryarms.com/magpul-zhukov-s-adjustable-ak-stock-plum-mag585-plm", "Magpul ZHUKOV-S AK stock, plum (MAG585-PLM)");
gsxBuildPrice("ak-zas-zsrm70", 109.99, "retail", "Primary Arms", "https://www.primaryarms.com/zastava-m70-scope-mount", "Zastava M70 scope mount (ZSRM70)");
gsxBuildPrice("ak-mi-sm", 125.95, "retail", "Primary Arms", "https://www.primaryarms.com/midwest-industries-ak-side-railed-scope-mount-mi-aksm", "Midwest Industries AK side railed scope mount (MI-AKSM)");
gsxBuildPrice("ak-ars-sm23", 171.69, "msrp", "Arsenal", "https://www.arsenalinc.com/usa/sm-23", "Arsenal SM-23 scope mount for AK variant rifles, black");
gsxBuildPrice("kx-mag-pmag30-genm3", 29.95, "msrp", "Magpul", "https://magpul.com/pmag-30-ak-akm-gen-m3.html", "Magpul PMAG 30 AK/AKM GEN M3, 7.62x39 (MAG573)", "2026-10-19");
gsxBuildFaPrice("zastava-zpap-m70", 1273.99, "retail", "KYGUNCO", "https://www.kygunco.com/product/zastava-zr7762sr-zpapm70-7.62x39-16.3-30rd-blued", "Zastava ZPAPM70, 7.62x39, 16.3\", Serbian red wood, black (ZR7762SR)");
gsxBuildFaPrice("palmetto-state-armory-ak-74", 999.99, "retail", "Palmetto State Armory", "https://palmettostatearmory.com/psak-74-classic-polymer-rifle-with-toolcraft-trunnion-bolt-and-carrier.html", "PSAK-74 Classic Polymer rifle with Toolcraft trunnion, bolt and carrier, plum (51655115783)");
gsxBuildFaPrice("arsenal-sam7sf", 2020.20, "retail", "KYGUNCO", "https://kygunco.com/product/arsenal-sam7sf-84e-7.62x39-16.33-10rd-black-steel-tb", "Arsenal SAM7SF-84E, 7.62x39, 16.3\", 10 rounds, black");

// ---------- sources for how each rifle ships
gsxBuildSrc("kyZpap", "KYGUNCO: Zastava ZPAPM70, Serbian red wood, ZR7762SR ($1,273.99; 16.3\" barrel, AK slant muzzle brake, fixed Serbian red wood stock, 30-round capacity; ships to an FFL)", "https://www.kygunco.com/product/zastava-zr7762sr-zpapm70-7.62x39-16.3-30rd-blued");
gsxBuildSrc("arZpap", "American Rifleman: Zastava ZPAP M70, an authentic AK for the US market (16.31\" chrome-lined barrel, 1.5 mm stamped receiver, the RPK's bulged front trunnion, a Yugo-pattern side mount base, M14x1 left-hand muzzle threads, one 30-round magazine; MSRP $929.99 in 2020)", "https://www.americanrifleman.org/articles/2020/12/10/zastava-zpap-m70-an-authentic-ak-for-the-us-market/");
gsxBuildSrc("psaAk74", "Palmetto State Armory: PSAK-74 Classic Polymer rifle, plum ($999.99; 16.3\" nitrided 4150 barrel, 1:6.5 twist, 24x1.5 right-hand threads with an AK-74 muzzle brake, Toolcraft hammer-forged trunnion, bolt and carrier, plum polymer stock, handguard and grip, single-hook trigger, one 30-round magazine)", "https://palmettostatearmory.com/psak-74-classic-polymer-rifle-with-toolcraft-trunnion-bolt-and-carrier.html");
gsxBuildSrc("kySam7", "KYGUNCO: Arsenal SAM7SF-84E, 7.62x39, 16.3\", 10 rounds, black ($2,020.20; one-piece muzzle brake on 24x1.5 right-hand threads, right-side folding tubular stock, black polymer handguards and grip, enhanced fire control group, side scope rail, one 10-round magazine, 8.5 lb; ships to an FFL)", "https://kygunco.com/product/arsenal-sam7sf-84e-7.62x39-16.33-10rd-black-steel-tb");
gsxBuildSrc("arsSam7", "Arsenal: SAM7SF-84E ($1,969.99; receiver milled from a hot-die hammer-forged blank, chrome-lined hammer-forged barrel, FIME FM-922EUS enhanced fire control group with a single-hook trigger, stainless heat shield, one 10-round magazine)", "https://www.arsenalinc.com/usa/sam7sf.html");

// ---------- parts the catalog does not hold under these names (copies of a catalog part, drawn with its shape)
// Listed only on the rifles they are made for (p.gsxOnlyFa): the Yugo stock on the three ZPAP M70s; the plum stock,
// for stamped fixed-stock AKMs and AK-74s, on the PSA AK-74 (the base Zhukov-S in black stays listed on the others).
gsxBuildCopy("ak", "stock", "ak-st-zhukov", "fx-st-zhukov-yugo", { brand: "Magpul", name: "ZHUKOV-S stock, Yugo (MAG552)", price: 104.45,
  p: { mat: "polymer", gsxOnlyFa: ["zastava-zpap-m70", "zastava-arms-zpap-m70-zr7762qr", "zastava-arms-zpap-m70-zr7762mlb"] },
  blurb: "Magpul's folding, collapsible stock made for stamped Zastava M70-pattern rifles with a fixed stock. Magpul says it does not fit standard AKM-pattern rifles or Yugo underfolders.",
  specs: [["Adjustment", "5 positions, 2.6\" of travel"], ["Folds", "To the right, clear of a left-side optic mount"], ["Weight", "15.0 oz"]] });
gsxBuildCopy("ak", "stock", "ak-st-zhukov", "fx-st-zhukov-plum", { brand: "Magpul", name: "ZHUKOV-S AK stock, plum (MAG585-PLM)", price: 104.45,
  blurb: "Magpul's folding, collapsible stock for stamped AK-47, AKM and AK-74 receivers with a fixed-stock, single-tang rear trunnion, in plum. Not for Yugo-pattern or milled receivers.",
  specs: [["Adjustment", "5 positions"], ["Folds", "To the right, clear of a left-side optic mount"]], p: { mat: "bakelite", gsxOnlyFa: ["palmetto-state-armory-ak-74"] } });

// ---------- how each rifle ships (makers' and sellers' pages above). The base AK's factory parts are generic: each
// rifle gets its own under the maker's name, except the top cover: real_fit_ak.js swaps any cover other than the
// stamped one (ak-dc-std) or the railed cover made for the rifle, so each keeps the stamped cover itself.
gsxBuildFactory("ak", "zastava-zpap-m70", "zpap", {
  handguard: ["ak-hg-wood", "Zastava", "Serbian red wood handguard", "Upper and lower handguards in Serbian red wood."],
  stock: ["ak-st-wood", "Zastava", "Serbian red wood fixed stock", "The M70's fixed stock in Serbian red wood."],
  grip: ["ak-gr-wood", "Zastava", "Serbian red wood pistol grip", "Pistol grip in Serbian red wood."],
  muzzle: ["ak-mz-slant", "Zastava", "Slant muzzle brake, M14x1 LH", "AKM-style slant brake on the barrel's M14x1 left-hand threads."],
  magazine: ["ak-mag-steel30", "Zastava", "30-round steel magazine", "One steel 30-round magazine comes with the rifle."],
  barrel: ["ak-bbl-163", "Zastava", "16.3\" chrome-lined barrel", "Cold-hammer-forged, chrome-lined 16.3-inch barrel."],
  dustCover: "ak-dc-std",
  trigger: ["ak-tr-std", "Zastava", "Factory trigger", "The trigger group the rifle ships with."],
  safety: ["ak-sf-std", "Zastava", "Safety lever", "The standard AK safety lever."]
}, "Zastava's ZPAP M70: a Serbian AK with a 1.5 mm stamped receiver, the RPK's bulged front trunnion, a chrome-lined 16.3-inch barrel, Yugo-pattern side rail and Serbian red wood furniture.");
gsxBuildFactory("ak", "palmetto-state-armory-ak-74", "psa74", {
  handguard: ["ak-hg-plum", "PSA", "Classic polymer handguard set, plum", "AKM-style upper and lower handguards in plum polymer."],
  stock: ["ak-st-wood", "PSA", "Classic polymer buttstock, plum", "Fixed AKM-style buttstock in plum polymer.", { mat: "bakelite" }],
  grip: ["ak-gr-bakelite", "PSA", "Classic polymer pistol grip, plum", "AKM-style pistol grip in plum polymer."],
  muzzle: ["ak-mz-74", "PSA", "AK-74 muzzle brake, 24x1.5 RH", "The traditional AK-74 muzzle brake on 24x1.5 mm right-hand threads."],
  magazine: ["ak-mag-545", "PSA", "30-round AK-74 magazine", "One 30-round 5.45x39 magazine comes with the rifle."],
  barrel: ["ak-bbl-163", "PSA", "16.3\" nitrided barrel, 1:6.5 twist", "4150 steel, nitrided, with a 1:6.5 twist for 5.45x39."],
  dustCover: "ak-dc-std",
  trigger: ["ak-tr-std", "PSA", "Single-hook trigger", "Single-stage, single-hook trigger."],
  safety: ["ak-sf-std", "PSA", "Safety lever", "The standard AK safety lever."]
}, "Palmetto State Armory's AK-74 in 5.45x39: a Toolcraft hammer-forged trunnion, bolt and carrier, a 16.3-inch nitrided barrel with the AK-74's muzzle brake, a side rail for an optic mount and classic plum polymer furniture.");
gsxBuildFactory("ak", "arsenal-sam7sf", "sam7", {
  handguard: ["ak-hg-wood", "Arsenal", "Black polymer handguards with heat shield", "Bulgarian black polymer handguards with a stainless steel heat shield.", { mat: "furniture" }],
  stock: ["ak-st-triangle", "Arsenal", "Right-side folding tubular buttstock", "Bulgarian tubular buttstock that folds to the right side of the receiver."],
  grip: ["ak-gr-wood", "Arsenal", "Black polymer pistol grip", "Black polymer pistol grip.", { mat: "furniture" }],
  muzzle: ["ak-mz-74", "Arsenal", "Muzzle brake, 24x1.5 RH", "Removable one-piece muzzle brake on 24x1.5 mm right-hand threads."],
  magazine: ["ak-mag-steel10", "Arsenal", "10-round magazine", "One 10-round magazine comes with the rifle."],
  barrel: ["ak-bbl-163", "Arsenal", "16.3\" chrome-lined, hammer-forged barrel", "Chrome-lined, hammer-forged 16.3-inch barrel."],
  dustCover: "ak-dc-std",
  trigger: ["ak-tr-std", "Arsenal", "FIME enhanced fire control group", "FIME FM-922EUS enhanced fire control group with a single-hook trigger."],
  safety: ["ak-sf-std", "Arsenal", "Safety lever", "The standard AK safety lever."]
}, "Arsenal's SAM7SF: a Bulgarian AK with a receiver milled from a hammer-forged blank, a chrome-lined 16.3-inch barrel, an enhanced trigger group, a side scope rail and a tubular stock that folds to the right.");
// The colors each rifle ships in (the base starts every AK in brown laminate): the ZPAP's Serbian red wood (a finish
// added for it in hooks.py) and the SAM7SF's black polymer furniture and black finish (KYGUNCO's listing). PSA's plum
// parts are drawn in their own plum material, so the AK-74 keeps the default.
GSX_FEAT_FIN["zastava-zpap-m70"] = { furniture: "serbred" };
GSX_FEAT_FIN["arsenal-sam7sf"] = { furniture: "black", metal: "black" };

// ---------- where to buy each part and rifle (src/real_buy.js), every page read 2026-12-21 (the PMAG's a copy of 10-19)
Object.assign(GSX_BUY, {
  "fa:zastava-zpap-m70": [["KYGUNCO", "https://www.kygunco.com/product/zastava-zr7762sr-zpapm70-7.62x39-16.3-30rd-blued", 1273.99]],
  "fa:palmetto-state-armory-ak-74": [["Palmetto State Armory", "https://palmettostatearmory.com/psak-74-classic-polymer-rifle-with-toolcraft-trunnion-bolt-and-carrier.html", 999.99]],
  "fa:arsenal-sam7sf": [["KYGUNCO", "https://kygunco.com/product/arsenal-sam7sf-84e-7.62x39-16.33-10rd-black-steel-tb", 2020.20], ["Arsenal", "https://www.arsenalinc.com/usa/sam7sf.html", 1969.99, "maker"]],
  "fx-st-zhukov-yugo": [["Primary Arms", "https://www.primaryarms.com/magpul-zhukov-s-adjustable-ak-stock-yugo-black", 104.45], ["Magpul", "https://magpul.com/zhukov-s-stock-yugo-m70.html", 109.95]],
  "fx-st-zhukov-plum": [["Primary Arms", "https://www.primaryarms.com/magpul-zhukov-s-adjustable-ak-stock-plum-mag585-plm", 104.45]],
  "ak-zas-zsrm70": [["Primary Arms", "https://www.primaryarms.com/zastava-m70-scope-mount", 109.99]],
  "ak-mi-sm": [["Primary Arms", "https://www.primaryarms.com/midwest-industries-ak-side-railed-scope-mount-mi-aksm", 125.95]],
  "ak-ars-sm23": [["Arsenal", "https://www.arsenalinc.com/usa/sm-23", 171.69]],
  "kx-mag-pmag30-genm3": [["Magpul", "https://magpul.com/pmag-30-ak-akm-gen-m3.html", 29.95]]
});

// ---------- the builds
GSX_FEAT.push(
  { id: "zpap", type: "ak", tab: "Zastava ZPAP M70", role: "Classic AK, modernized", cal: "7.62x39", plat: "ak", fa: "zastava-zpap-m70",
    title: "Zastava ZPAP M70 with a folding stock and a red dot", gun: "Zastava ZPAP M70 · 7.62x39 · 16.3\" barrel",
    blurb: "A Serbian AK built heavy where it matters, given a Magpul folding stock made for Yugo rifles and Zastava's own quick-release optic mount with a Holosun reflex sight.",
    gunWhat: "Zastava's ZPAP M70: a 1.5 mm stamped receiver (thicker than the usual 1 mm), the RPK's bulged front trunnion, a chrome-lined 16.3-inch barrel and Serbian red wood furniture. Its side rail is the Yugo pattern, so mounts and stocks for standard AKMs do not fit it.",
    gunWhen: "A first AK for someone who wants a sturdy, traditionally built rifle in 7.62x39, an inexpensive round that hits hard at the distances most rifles are shot.",
    gunBox: ["One 30-round steel magazine", "arZpap"],
    gunLinks: [["KYGUNCO", "kyZpap", "$1,273.99"], ["American Rifleman", "arZpap"]],
    parts: [
      { slot: "stock", id: "fx-st-zhukov-yugo", what: "Magpul ZHUKOV-S, made for Yugo M70-pattern rifles, in place of the wood stock: it collapses through five positions and folds to the right, away from the optic mount.",
        when: "Collapse it for a shooter in a coat or body armor; fold it to fit the rifle in a shorter case or behind a truck seat." },
      { slot: "opticMount", id: "ak-zas-zsrm70", what: "Zastava's own M70 scope mount: it clamps to the rifle's Yugo-pattern side rail with a quick-release lever and holds a Picatinny rail over the receiver. A V cut in the rail leaves the iron sights usable.",
        when: "An AK's top cover is not fixed tightly enough to hold a zero, so optics go on the side rail; this one comes off without tools." },
      { slot: "optic", id: "op-510c", tie: "opticMount", what: "Holosun HS510C open reflex sight on the mount: a 65 MOA circle around a 2 MOA dot, with a solar panel that backs up the battery.",
        when: "Both eyes open, from 25 to 200 yards: the circle is quick up close, the dot is precise farther out." }
    ] },
  { id: "psa74", type: "ak", tab: "PSA AK-74", role: "5.45x39, classic plum", cal: "5.45x39", plat: "ak", fa: "palmetto-state-armory-ak-74",
    title: "PSA AK-74 in plum, with a red dot and a folding stock", gun: "PSA AK-74 · 5.45x39 · 16.3\" barrel",
    blurb: "The AK-74's light, fast 5.45x39 round and famous muzzle brake, in plum furniture, with a matching Magpul folding stock and a SIG red dot on a Midwest Industries side mount.",
    gunWhat: "Palmetto State Armory's US-made AK-74: a Toolcraft hammer-forged front trunnion, bolt and carrier, a 16.3-inch nitrided barrel with a 1:6.5 twist, and the AK-74 muzzle brake that keeps the muzzle flat. 5.45x39 recoils less than 7.62x39 and shoots flatter.",
    gunWhen: "Fast strings on steel at the range, or anyone who wants an AK that is easy to keep on target shot after shot.",
    gunBox: ["One 30-round 5.45x39 magazine", "psaAk74"],
    gunLinks: [["Palmetto State Armory", "psaAk74", "$999.99"]],
    parts: [
      { slot: "stock", id: "fx-st-zhukov-plum", what: "Magpul ZHUKOV-S in plum to match the rifle: five length positions, and it folds to the right, clear of the optic mount.",
        when: "Set the length of pull for your arms and gear, and fold it to carry the rifle in a shorter case." },
      { slot: "opticMount", id: "ak-mi-sm", what: "Midwest Industries side mount: 6.75 inches of Picatinny rail over the receiver, clamped to the rifle's AK side rail.",
        when: "An AK's top cover is not fixed tightly enough to hold a zero, so the optic rides on the side rail instead." },
      { slot: "optic", id: "gx-sig-romeo5", tie: "opticMount", what: "SIG ROMEO5: a 2 MOA red dot that switches itself on when the rifle moves and off when it rests. Its low mount is in the box.",
        when: "Faster than the AK's rear-sight notch for any shot inside 200 yards, and the battery lasts because the dot sleeps in the safe." }
    ] },
  { id: "sam7", type: "ak", tab: "Arsenal SAM7SF", role: "Milled side-folder", cal: "7.62x39", plat: "ak", fa: "arsenal-sam7sf",
    title: "Arsenal SAM7SF milled side-folder with an EOTech", gun: "Arsenal SAM7SF-84E · 7.62x39 · 16.3\" barrel",
    blurb: "A Bulgarian AK with a milled receiver and an enhanced trigger, given Arsenal's own low side mount, an EOTech holographic sight and 30-round Magpul magazines.",
    gunWhat: "Arsenal's SAM7SF: the receiver is milled from a hammer-forged blank instead of stamped from sheet steel, the barrel is chrome-lined and hammer-forged, the FIME fire control group has what Arsenal calls a shorter, lighter pull, and the tubular stock folds to the right. It ships with a 10-round magazine.",
    gunWhen: "Someone who wants a top-tier AK: as a truck gun with the stock folded, or for carbine classes where a clean trigger helps.",
    gunBox: ["One 10-round magazine", "kySam7"],
    gunLinks: [["KYGUNCO", "kySam7", "$2,020.20"], ["Arsenal", "arsSam7", "$1,969.99"]],
    parts: [
      { slot: "opticMount", id: "ak-ars-sm23", what: "Arsenal's SM-23: a low-profile aluminium side mount with a 19-slot Picatinny rail, cut at the back to clear folding-stock rifles, made for AK-pattern rifles with a side scope rail.",
        when: "The maker's own mount for its own rail; a low mount keeps the optic close to the bore line." },
      { slot: "optic", id: "op-exps3", tie: "opticMount", what: "EOTech EXPS3-0 holographic sight: a 68 MOA ring around a 1 MOA dot, with a quick-release lever for the mount's rail.",
        when: "Close and fast with both eyes open: the ring for quick shots, the dot for steel at 100 yards and beyond." },
      { slot: "magazine", id: "kx-mag-pmag30-genm3", what: "Magpul PMAG 30 AK/AKM GEN M3: a 30-round polymer magazine in place of the 10-rounder the rifle ships with.",
        when: "Fewer reloads on a range day or in a class. Where a state limits magazines, the 10-round magazine stays." }
    ] }
);

// ==========================================================================
// Pistol-caliber carbines: a budget takedown, a premium gas-piston MPX and a folding carbine with a suppressor
// ==========================================================================

// ---------- prices read 2026-12-21 (an older day at the end: the seller's page was a copy stored that day)
gsxBuildFaPrice("ruger-pc-carbine-19102", 626.99, "retail", "KYGUNCO", "https://www.kygunco.com/product/ruger-19102-pc-carbine-9mm-16.12-tb-hard-coat-anodized-101", "Ruger PC Takedown 9mm Carbine, black, 10 rounds (19102)");
gsxBuildFaPrice("sig-sauer-mpx-pcc", 2199.99, "retail", "Primary Arms", "https://www.primaryarms.com/sig-sauer-mpx-9mm-pcc-with-timney-trigger-folding-stock-35-round-16", "SIG Sauer MPX 9mm PCC with Timney trigger, folding stock, 35 rounds, 16\" (RMPX-16B-9-35)");
gsxBuildFaPrice("smith-wesson-mp-fpc", 629.99, "retail", "Sportsman's Warehouse", "https://www.sportsmans.com/shooting-gear-gun-supplies/modern-sporting-rifles/smith-wesson-mp-fpc-9mm-luger-1625in-black-anodized-semi-automatic-modern-sporting-rifle-231-rounds/p/1805645", "Smith & Wesson M&P FPC, 9mm, 16.25\", black anodized, 23+1 rounds (12575)");
gsxBuildPrice("fx-pc-obsidian9", 700, "retail", "Silencer Shop", "https://www.silencershop.com/rugged-obsidian-9.html", "Rugged Obsidian9 $658 (Silencer Shop) + fixed barrel spacer $42 (Rugged Suppressors)");

// ---------- sources for how each carbine ships
gsxBuildSrc("rugPc19102", "Ruger: PC Carbine 19102 spec sheet ($799 MSRP; 16.12\" fluted barrel, 1/2\"-28 thread with a thread protector, 1:10 twist, 10-round capacity, adjustable ghost ring rear sight and protected blade front sight, black synthetic stock with three 1/2\" spacers, length of pull 12.62\" to 14.12\", integrated Picatinny rail on the receiver, dead-blow action with a tungsten weight, 6.8 lb; one SR-Series or Security-9 magazine, an SR/Security-9 magazine well installed and a GLOCK well in the box)", "https://ruger.com/products/pcCarbine/specSheets/19102.html");
gsxBuildSrc("kyPc19102", "KYGUNCO: Ruger PC Takedown 9mm Carbine, black, 10 rounds, RGR-19102 ($626.99; ships to an FFL)", "https://www.kygunco.com/product/ruger-19102-pc-carbine-9mm-16.12-tb-hard-coat-anodized-101");
gsxBuildSrc("tfbPc", "The Firearm Blog: Ruger PC Carbine review (2018): an accessory rail on the synthetic forend for a light or laser, sling swivel studs", "https://www.thefirearmblog.com/blog/2018/03/30/ruger-pc-carbine/");
gsxBuildSrc("paMpx", "Primary Arms: SIG Sauer MPX 9mm PCC, RMPX-16B-9-35 ($2,199.99; M13.5 x 1 LH thread, 3-chamber compensator, slim free-float M-LOK handguard with an interrupted Picatinny rail, 5-position telescoping folding stock, Timney single-stage trigger, one 35-round polymer MPX magazine; ships to an FFL)", "https://www.primaryarms.com/sig-sauer-mpx-9mm-pcc-with-timney-trigger-folding-stock-35-round-16");
gsxBuildSrc("mgwMpx", "Midwest Gun Works: SIG Sauer MPX PCC, RMPX-16B-9-35 ($2,199.99; gas piston, 16\" barrel with a 1:10 twist, M13.5 x 1 LH thread, 3-chamber compensator, stock folds to the left, 6.63 lb with magazine, 35.25\" long)", "https://www.midwestgunworks.com/page/mgwi/prod/rmpx-16b-9-35");
gsxBuildSrc("sigMpx", "SIG SAUER: MPX PCC (3-chamber recoil-reducing compensator, slim M-LOK handguard, folding telescoping stock, Timney MPX trigger, one 35-round MPX magazine)", "https://www.sigsauer.com/sig-mpx-pcc.html");
gsxBuildSrc("swFpc", "Sportsman's Warehouse: Smith & Wesson M&P FPC 9mm, 16.25\", black anodized, 12575 ($629.99; one 17-round and two 23-round M&P magazines, magazine storage in the stock, folds into the included sling bag)", "https://www.sportsmans.com/shooting-gear-gun-supplies/modern-sporting-rifles/smith-wesson-mp-fpc-9mm-luger-1625in-black-anodized-semi-automatic-modern-sporting-rifle-231-rounds/p/1805645");
gsxBuildSrc("arFpc", "American Rifleman: The Smith & Wesson M&P FPC, a low-profile PCC (barrel threaded 1/2x28 with a thread protector; polymer handguard with M-LOK slots at 3, 6 and 9 o'clock and a Picatinny rail on top; folds to the left with a top-mounted optic in place, not with a round chambered; buttstock holds two spare magazines; no sights supplied; 5 lb 4 oz; trigger breaks at 5 lb 10 oz)", "https://www.americanrifleman.org/content/the-smith-wesson-m-p-fpc-a-low-profile-pcc");
gsxBuildSrc("brFpc", "Brownells: Smith & Wesson M&P FPC 9mm (16.25\" barrel, 1/2-28 threaded muzzle with a thread protector; black and FDE models come with one 17-round and two 23-round magazines)", "https://www.brownells.com/guns/rifles/semi-auto-rifles/mp-fpc-9mm-luger-semi-auto-rifle/");
gsxBuildSrc("rugObs9", "Rugged Suppressors: Obsidian9 ($842 MSRP; 7.8\" and 12.7 oz with the ADAPT module, 4.85\" and 8.7 oz without it, 1.37\" diameter; a 1/2x28 piston in the box)", "https://www.ruggedsuppressors.com/obsidian9");
gsxBuildSrc("rugSpacer", "Rugged Suppressors: Fixed Barrel Spacer ($42): replaces the Obsidian's spring, used with the piston on fixed-barrel guns such as carbines and subguns", "https://www.ruggedsuppressors.com/fixed-barrel-spacer");

// ---------- the suppressor on a carbine: on a fixed barrel the Obsidian9 runs on its piston with Rugged's fixed barrel
// spacer in place of the spring (Rugged), so the copy is the two together
gsxBuildCopy("pcc", "muzzle", "pc-mz-obsidian9", "fx-pc-obsidian9", { name: "Obsidian9 with a fixed barrel spacer", price: 700,
  blurb: "Modular 9 mm suppressor on its 1/2x28 piston, with the fixed barrel spacer Rugged makes for carbines. 7.8 inches with its ADAPT module, 4.85 inches without.",
  specs: [["Length", "7.8\" (4.85\" short)"], ["Weight", "12.7 oz (8.7 oz short)"], ["Diameter", "1.37\""], ["Mount", "1/2x28 piston with the fixed barrel spacer"]] }, true);

// ---------- how each carbine ships (makers' and sellers' pages above). Every carbine is drawn on the app's one 3D
// carbine, so these copies carry the makers' names and facts on the base parts' shapes.
gsxBuildFactory("pcc", "ruger-pc-carbine-19102", "pcr", {
  barrel: ["pc-bbl-16", "Ruger", "16.12\" fluted barrel, 1/2x28 threads", "Fluted 16.12-inch barrel with a 1:10 twist, threaded 1/2x28 under a thread protector.", { len: 16.12, lengthIn: 16.12 }],
  handguard: ["pc-hg-long", "Ruger", "Synthetic forend with an accessory rail", "The front of the synthetic stock, with a short accessory rail underneath for a light."],
  stock: ["pc-st-fixed", "Ruger", "Synthetic stock with three spacers", "Glass-filled nylon stock; three 1/2-inch spacers set the length of pull from 12.62 to 14.12 inches."],
  magazine: ["pc-mag-10", "Ruger", "Security-9 10-round magazine", "One 10-round SR-Series or Security-9 magazine comes with the rifle; a GLOCK magazine well is in the box."],
  muzzle: null,
  chargingHandle: ["pc-ch-std", "Ruger", "Reversible charging handle", "Charging handle that can be moved to either side."],
  trigger: ["pc-tr-std", "Ruger", "Factory trigger", "Trigger group built with Ruger 10/22 parts."],
  sights: ["si-fixed", "Ruger", "Ghost ring rear and protected blade front sights", "Adjustable ghost ring rear aperture and a protected blade front sight."],
  optic: null, light: null
}, "Ruger's takedown PC Carbine in the 10-round version (19102): a 16.12-inch fluted barrel threaded 1/2x28, a hard-coat anodized aluminum receiver with a Picatinny rail, ghost ring sights, and magazine wells for Ruger or GLOCK magazines.");
gsxBuildFactory("pcc", "sig-sauer-mpx-pcc", "mpx", {
  barrel: ["pc-bbl-16", "SIG SAUER", "16\" barrel, M13.5x1 LH threads", "16-inch carbon steel barrel with a 1:10 twist, threaded M13.5x1 left-hand."],
  handguard: ["pc-hg-long", "SIG SAUER", "Slim free-float M-LOK handguard", "Slim free-floating aluminum handguard with M-LOK slots and a Picatinny rail on top."],
  stock: ["pc-st-fold", "SIG SAUER", "Telescoping folding stock", "Five-position telescoping stock that folds to the left."],
  magazine: ["pc-mag-st30", "SIG SAUER", "35-round MPX magazine", "One 35-round polymer MPX magazine comes with the rifle.", { rounds: 35 }],
  muzzle: ["pc-mz-comp", "SIG SAUER", "Three-chamber compensator", "Three-chamber recoil-reducing compensator on the M13.5x1 left-hand thread."],
  trigger: ["pc-tr-flat", "Timney", "Single-stage MPX trigger", "Timney single-stage trigger, installed by SIG."],
  sights: null, optic: null, light: null
}, "SIG's MPX PCC: a gas-piston 9mm carbine with a 16-inch barrel and a three-chamber compensator, a slim free-float M-LOK handguard, a Timney single-stage trigger and a telescoping stock that folds.");
gsxBuildFactory("pcc", "smith-wesson-mp-fpc", "fpc", {
  barrel: ["pc-bbl-16", "Smith & Wesson", "16.25\" barrel, 1/2x28 threads", "16.25-inch barrel threaded 1/2x28 under a thread protector.", { len: 16.25, lengthIn: 16.25 }],
  // len: the handguard ends 360.8 mm ahead of the breech on S&W's photo (real_pcc_fpc.js draws it)
  handguard: ["pc-hg-long", "Smith & Wesson", "Polymer M-LOK handguard with a top rail", "Polymer handguard with M-LOK slots at 3, 6 and 9 o'clock and a Picatinny rail on top. It folds with the barrel.", { len: 298.8 }],
  stock: ["pc-st-fixed", "Smith & Wesson", "Fixed stock with magazine storage", "Fixed buttstock that holds two spare magazines under a latch."],
  magazine: ["pc-mag-21", "Smith & Wesson", "M&P9 23-round magazine", "Two 23-round and one 17-round M&P9 magazines come with the rifle.", { rounds: 23 }],
  muzzle: null,
  chargingHandle: ["pc-ch-ext", "Smith & Wesson", "Ambidextrous charging handle", "Charging handle on both sides of the receiver."],
  trigger: ["pc-tr-std", "Smith & Wesson", "Factory trigger", "Trigger with a molded-in overtravel stop."],
  sights: null, optic: null, light: null
}, "Smith & Wesson's M&P FPC: a 9mm carbine whose barrel and handguard fold to the left, a 16.25-inch barrel threaded 1/2x28, M&P9 pistol magazines and storage for two spares in the stock.");

// ---------- where to buy each part and carbine (src/real_buy.js), every page read 2026-12-21
Object.assign(GSX_BUY, {
  "fa:ruger-pc-carbine-19102": [["KYGUNCO", "https://www.kygunco.com/product/ruger-19102-pc-carbine-9mm-16.12-tb-hard-coat-anodized-101", 626.99],
    ["Scheels", "https://www.scheels.com/p/ruger-pc-carbine-fixed-stock-9mm-rifle-with-threaded-barrel/736676-19102", 649.99],
    ["Ruger", "https://ruger.com/products/pcCarbine/specSheets/19102.html", 799, "maker"]],
  "fa:sig-sauer-mpx-pcc": [["Primary Arms", "https://www.primaryarms.com/sig-sauer-mpx-9mm-pcc-with-timney-trigger-folding-stock-35-round-16", 2199.99],
    ["Midwest Gun Works", "https://www.midwestgunworks.com/page/mgwi/prod/rmpx-16b-9-35", 2199.99]],
  "fa:smith-wesson-mp-fpc": [["Sportsman's Warehouse", "https://www.sportsmans.com/shooting-gear-gun-supplies/modern-sporting-rifles/smith-wesson-mp-fpc-9mm-luger-1625in-black-anodized-semi-automatic-modern-sporting-rifle-231-rounds/p/1805645", 629.99]],
  "fx-pc-obsidian9": [
    ["Silencer Shop", "https://www.silencershop.com/rugged-obsidian-9.html", 658, "", "suppressor"],
    ["Rugged Suppressors", "https://www.ruggedsuppressors.com/fixed-barrel-spacer", 42, "", "fixed barrel spacer"],
    ["Rugged Suppressors", "https://www.ruggedsuppressors.com/obsidian9", 842, "maker", "suppressor"]]
});

// ---------- the builds
GSX_FEAT.push(
  { id: "pcr", type: "pcc", tab: "Ruger PC Carbine", role: "Budget takedown", cal: "9MM", plat: "pcc", fa: "ruger-pc-carbine-19102",
    title: "Ruger PC Carbine with a red dot and a light", gun: "Ruger PC Carbine (19102) · 9mm · 16.12\" barrel",
    blurb: "The value pick: Ruger's takedown 9mm carbine with a SIG red dot on the receiver rail and a Streamlight on the forend, for well under a thousand dollars.",
    gunWhat: "Ruger's PC Carbine: the barrel and forend come off the action for carrying, the receiver is hard-coat anodized aluminum with a Picatinny rail, and the 16.12-inch fluted barrel is threaded 1/2x28. Its magazine well swaps between Ruger's own magazines and GLOCK's. This is the 10-round version (19102) for states that limit magazines; Ruger's 19100 is the same rifle with a 17-round magazine.",
    gunWhen: "A first carbine for the range or home defense: 9mm costs less than rifle ammunition, recoils softly, and the rifle takes down to fit a small case.",
    gunBox: ["One 10-round SR-Series or Security-9 magazine, a GLOCK magazine well, three stock spacers and hex wrenches", "rugPc19102"],
    gunLinks: [["KYGUNCO", "kyPc19102", "$626.99"], ["Ruger", "rugPc19102", "$799 MSRP"], ["The Firearm Blog", "tfbPc"]],
    parts: [
      { slot: "optic", id: "gx-sig-romeo5", what: "SIG ROMEO5 on the receiver's Picatinny rail, on the low mount from its box: a 2 MOA red dot that switches on when the rifle moves and off when it sits still.",
        when: "Faster than lining up the ghost ring: put the dot on the target with both eyes open, at the range or in a dark hallway." },
      { slot: "light", id: "li-protac", what: "Streamlight ProTac Rail Mount HL-X on the forend's accessory rail: 1,000 lumens, with a tail switch and a pressure switch in the box.",
        when: "A noise in the house at night: you have to see who is there before anything else, and the light stays on the rifle with both hands on it." }
    ] },
  { id: "mpx", type: "pcc", tab: "SIG MPX PCC", role: "Premium 9mm carbine", cal: "9MM", plat: "pcc", fa: "sig-sauer-mpx-pcc",
    title: "SIG MPX PCC with an Aimpoint and a SureFire", gun: "SIG SAUER MPX PCC (RMPX-16B-9-35) · 9mm · 16\" barrel",
    blurb: "SIG's gas-piston 9mm carbine with an AR's controls and feel, an Aimpoint Micro T-2 at AR height and a SureFire Scout Light on the M-LOK handguard.",
    gunWhat: "SIG's MPX PCC: a gas piston drives the action (most 9mm carbines are plain blowback), the 16-inch barrel wears a three-chamber compensator, the slim M-LOK handguard floats free of the barrel, the trigger is a Timney single-stage and the five-position stock telescopes and folds to the left. Its barrel is threaded M13.5x1 left-hand, so 1/2x28 muzzle devices do not fit it. It ships with one 35-round MPX magazine.",
    gunWhen: "Pistol-caliber carbine matches, or home defense for someone who wants an AR's controls with 9mm's soft recoil.",
    gunBox: ["One 35-round MPX magazine", ["paMpx", "sigMpx"]],
    gunLinks: [["Primary Arms", "paMpx", "$2,199.99"], ["Midwest Gun Works", "mgwMpx", "$2,199.99"], ["SIG SAUER", "sigMpx"]],
    parts: [
      { slot: "optic", id: "op-t2", what: "Aimpoint Micro T-2 on Aimpoint's LRP mount with the 39 mm spacer, the height for an AR-style stock: a 2 MOA dot that runs about five years left switched on.",
        when: "Leave it on in the safe: the dot is there the moment you pick the carbine up, and it holds zero through the hard use of matches and classes." },
      { slot: "light", id: "fx-li-m640df", what: "SureFire M640DF Scout Light Pro on the handguard's M-LOK slots: 1,500 lumens, switched by the support hand without letting go of the carbine.",
        when: "Clearing your own house in the dark: identify before anything else, with both hands on the gun." }
    ] },
  { id: "fpc", type: "pcc", tab: "S&W M&P FPC", role: "Folding, suppressed", cal: "9MM", plat: "pcc", fa: "smith-wesson-mp-fpc",
    title: "S&W M&P FPC with a red dot, a light and a suppressor", gun: "Smith & Wesson M&P FPC (12575) · 9mm · 16.25\" barrel",
    blurb: "A 9mm carbine that folds in half with the optic on, shares magazines with an M&P9 pistol and wears a Rugged Obsidian9 on its threaded barrel.",
    gunWhat: "Smith & Wesson's M&P FPC: press the latch and the barrel and handguard swing to the left beside the stock, with an optic left on top (not with a round in the chamber). It takes M&P9 pistol magazines and stores two spares in the buttstock. The 16.25-inch barrel is threaded 1/2x28 under a thread protector. There are no sights in the box, so it needs an optic.",
    gunWhen: "A carbine that folds into a small bag for the truck or a trip, for someone who already carries an M&P9 and wants one magazine for both.",
    gunBox: ["One 17-round and two 23-round M&P9 magazines, and a bag it folds into", ["swFpc", "brFpc"]],
    gunLinks: [["Sportsman's Warehouse", "swFpc", "$629.99"], ["American Rifleman", "arFpc"], ["Brownells", "brFpc"]],
    parts: [
      { slot: "optic", id: "op-510c", what: "Holosun HS510C on the top rail: a 65 MOA circle around a 2 MOA dot, a solar panel that backs up the battery, and a quick-release mount. It stays on when the carbine folds.",
        when: "The FPC comes with no sights: the circle is quick up close and the dot is precise at 50 yards and beyond." },
      { slot: "light", id: "fx-li-m640df", what: "SureFire M640DF Scout Light Pro on the handguard's M-LOK slots: 1,500 lumens, switched by the support hand.",
        when: "At night you have to see and identify before anything else; the light stays on when the carbine folds." },
      { slot: "muzzle", id: "fx-pc-obsidian9", what: "Rugged Obsidian9 on the 1/2x28 threads: a 9mm suppressor on its piston, with Rugged's fixed barrel spacer in place of the spring because a carbine's barrel does not move. 7.8 inches long, or 4.85 inches with its ADAPT module off.",
        when: "A 9mm fired indoors without ear protection can damage your hearing for good. A suppressor takes the worst of the blast away; with subsonic ammunition a carbine is far quieter. It does not make it silent.",
        links: [["Rugged fixed barrel spacer", "rugSpacer"], ["Rugged Obsidian9", "rugObs9"]] }
    ] }
);

// ==========================================================================
// Bullpups: a suppressed Tavor X95, a Springfield Hellion with a red dot and magnifier, and FN's 5.7x28 PS90
// ==========================================================================
GSX_FEAT_CALS["5.7x28"] = "5.7x28mm";

// ---------- prices read 2026-12-21 (KYGUNCO shows the PS90's price only in the cart, so its total is FN's MSRP)
gsxBuildFaPrice("iwi-tavor-x95-16-5", 1749.99, "retail", "KYGUNCO", "https://www.kygunco.com/product/iwi-israel-weapon-industries-xb16-tavor-x95-16.5-5.56-301-flattop-black", "IWI Tavor X95 XB16, 5.56 NATO, 16.5\", flat-top, black, 30 rounds");
gsxBuildFaPrice("springfield-armory-hellion", 1713.99, "retail", "KYGUNCO", "https://www.kygunco.com/product/springfield-armory-hl916556b-hellion-5.56-16-30rd", "Springfield Armory Hellion, 5.56, 16\", 30 rounds (HL916556B)");
gsxBuildFaPrice("fn-ps90", 2330, "msrp", "FN America", "https://fnamerica.com/products/rifles/fn-ps90-standard", "FN PS90 Standard, matte black, 30 rounds (3848950460)");
gsxBuildPrice("mg-hm3x", 209.99, "retail", "Sportsman's Warehouse", "https://www.sportsmans.com/hunting-gear-supplies/optics-binoculars-scopes-rangefinders/red-dots/holosun-3x-magnifier/p/1532006", "Holosun HM3X 3x magnifier (HM3X)");
gsxBuildPrice("lg-hbi-ps90-micro", 104, "retail", "Bauer Precision", "https://www.bauer-precision.com/hb-industries-fn-p90-ps90-low-profile-optic-mounts", "HB Industries FN P90 / PS90 low profile optic mount, Aimpoint Micro footprint");
gsxBuildPrice("fx-bu-rc2-warcomp", 1498, "msrp", "SureFire", "https://www.surefire.com/socom556-rc2/", "SOCOM556-RC2 $1,329 + WARCOMP $169 (SureFire)");

// ---------- sources for how each rifle ships
gsxBuildSrc("iwiX95", "IWI US: Tavor X95 ($1,999 MSRP for the 5.56 16.5\" models XB16, XFD16 and XG16; long-stroke gas piston and closed rotating bolt; cold-hammer-forged, chrome-lined CrMoV barrel with a 1:7 twist; A2-style flash hider on 1/2x28 threads; folding front blade sight with a tritium insert and an aperture rear sight; Picatinny rails at 3, 6 and 9 o'clock under removable covers; a pistol grip that swaps between the cutlass and traditional styles; one 30-round polymer NATO STANAG magazine; 7.9 lb, 26.125\")", "https://iwi.us/firearms/tavor-x95/");
gsxBuildSrc("kyX95", "KYGUNCO: IWI Tavor X95 XB16, 5.56 NATO, 16.5\", flat-top, black, 30 rounds (Item 116464; $1,749.99; ships to an FFL)", "https://www.kygunco.com/product/iwi-israel-weapon-industries-xb16-tavor-x95-16.5-5.56-301-flattop-black");
gsxBuildSrc("siX95", "Shooting Illustrated: IWI US Tavor X95 Rifle (2016): the iron sights fold into the top rail; the Tavor-style grip with its full trigger guard ships on the rifle, and IWI US sells a grip with a traditional trigger guard ($29.99); rail covers at 3, 6 and 9 o'clock", "https://www.shootingillustrated.com/articles/2016/7/25/iwi-us-tavor-x95-rifle/");
gsxBuildSrc("sfHellion", "Springfield Armory: Hellion 5.56 rifle, HL916556B ($2,040 MSRP; 16\" CMV barrel with a Melonite finish, 1:7 twist, four-prong flash hider; integrated flip-up front sight adjustable for elevation and rear sight with five apertures, adjustable for windage; polymer M-LOK handguard; two-position gas block; ambidextrous non-reciprocating charging handle and ambidextrous safety; BCMGUNFIGHTER Mod 3 grip; five-position stock with a cheek riser; one 30-round Magpul PMAG Gen M3; padded case; 8 lb; 28.25\" to 29.75\")", "https://www.springfield-armory.com/hellion-series/hellion-rifles/hellion-556-rifle/");
gsxBuildSrc("kyHellion", "KYGUNCO: Springfield Armory Hellion 5.56, 16\", 30 rounds, SPR-HL916556B (Item 203569; $1,713.99; one PMAG; ships to an FFL)", "https://www.kygunco.com/product/springfield-armory-hl916556b-hellion-5.56-16-30rd");
gsxBuildSrc("alHellion", "The Armory Life (Springfield Armory): Springfield Hellion review: a full-length Picatinny rail on top, with the pop-up sights at its two ends", "https://www.thearmorylife.com/springfield-hellion-review/");
gsxBuildSrc("fnPs90", "FN America: PS90 Standard ($2,330 MSRP; 5.7x28mm, closed bolt, blowback; hammer-forged, chrome-lined 16\" barrel (16.04\" in the description) with an integrated ported muzzle brake; bottom ejection port; MIL-STD 1913 accessory rail and back-up iron sight; translucent polymer magazine of 10 or 30 rounds; ambidextrous charging handles, safety and magazine release; synthetic thumbhole bullpup stock with a forward handstop; 6.28 lb, 26.23\"; 3848950460 is the black 30-round model)", "https://fnamerica.com/products/rifles/fn-ps90-standard");
gsxBuildSrc("kyPs90", "KYGUNCO: FN America PS90 Standard 16\" 5.7x28mm, 30 rounds, matte black, FNM-3848950460 (Item 50736; price shown in the cart; one 30-round translucent magazine; ships to an FFL)", "https://kygunco.com/product/fnh-usa-3848950460-ps90-standard-16-5.7x28mm-matte-black");
gsxBuildSrc("arPs90", "American Rifleman: FN PS90, the space-age bullpup carbine (2021): the magazine rides on top, its cartridges lie sideways and turn 90 degrees to feed; bottom ejection; the 16\" barrel ships with a muzzle brake; a rail on top and a back-up iron sight", "https://www.americanrifleman.org/content/fn-ps90-the-space-age-bullpup-carbine");
gsxBuildSrc("scoPs90", "SilencerCo: Arsenal Blog 007, the PS90 (2017): the flash hider is pinned and welded, so threading the barrel for a suppressor is a gunsmith's job", "https://silencerco.com/blog/arsenal-blog-007-ps90/");
gsxBuildSrc("bauerHbi", "Bauer Precision: HB Industries FN P90 / PS90 low profile optic mounts ($104; billet 6061-T6 aluminum; a direct fit on the PS90's factory top mounting interface; footprints include the Aimpoint Micro, Trijicon MRO and Holosun AEMS)", "https://www.bauer-precision.com/hb-industries-fn-p90-ps90-low-profile-optic-mounts");
gsxBuildSrc("arHbi", "American Rifleman: Preview: HB Industries FN P90/PS90 low profile optic mount ($104 MSRP): replaces the top M1913 rail and lowers the optic over the bore", "https://www.americanrifleman.org/content/preview-hb-industries-fn-p90-ps90-low-profile-optic-mount");
gsxBuildSrc("smHm3x", "Sportsman's Warehouse: Holosun HM3X 3x magnifier ($209.99; flip-to-side quick-detach mount with a spacer for absolute and lower 1/3 co-witness heights; 9.8 oz; 4.03\")", "https://www.sportsmans.com/hunting-gear-supplies/optics-binoculars-scopes-rangefinders/red-dots/holosun-3x-magnifier/p/1532006");

// ---------- the suppressor on the X95: the same SOCOM556-RC2 on a WARCOMP as the AR builds, on the bullpup
gsxBuildCopy("bullpup", "muzzle", "bu-mz-can", "fx-bu-rc2-warcomp", { name: "SOCOM556-RC2 suppressor on a WARCOMP mount", price: 1498,
  blurb: "SureFire's duty 5.56 suppressor locked onto a WARCOMP flash hider, its fast-attach mount (both included)." }, true);

// ---------- how each rifle ships (makers' and sellers' pages above). Every bullpup is drawn on the app's one 3D
// bullpup, so these copies carry the makers' names and facts on the base parts' shapes.
// The PS90's barrel is not threaded: its brake is pinned and welded on (SilencerCo), so threaded: false keeps the law
// checks from counting a threaded barrel.
gsxBuildFactory("bullpup", "iwi-tavor-x95-16-5", "x95", {
  barrel: ["bu-bbl-165", "IWI", "16.5\" chrome-lined barrel, 1/2x28 threads", "Cold-hammer-forged, chrome-lined 16.5-inch barrel with a 1:7 twist, threaded 1/2x28."],
  muzzle: "bu-mz-cage",
  forend: ["bu-fe-std", "IWI", "Polymer forend with three short rails", "Reinforced polymer forend with short Picatinny rails at 3, 6 and 9 o'clock under removable covers."],
  magazine: ["bu-mag-p30", "IWI", "30-round polymer STANAG magazine", "One 30-round polymer magazine of the NATO STANAG pattern comes with the rifle; it takes AR-15 magazines."],
  grip: ["bu-gr-full", "IWI", "Grip with a full trigger guard", "The Tavor-style grip whose guard covers the whole firing hand. IWI also sells a grip with a traditional trigger guard."],
  sights: ["si-mbus", "IWI", "Folding sights in the top rail", "A folding front blade with a tritium insert and an aperture rear sight, both folding into the top rail."],
  optic: null, opticMount: null, magnifier: null, light: null
}, "IWI's Tavor X95 in 5.56 with a 16.5-inch cold-hammer-forged, chrome-lined barrel: a long-stroke gas piston bullpup 26.125 inches long, with folding sights in the top rail, short Picatinny rails at 3, 6 and 9 o'clock under covers, and AR-15 (STANAG) magazines.");
gsxBuildFactory("bullpup", "springfield-armory-hellion", "hel", {
  barrel: ["bu-bbl-165", "Springfield Armory", "16\" CMV barrel, Melonite finish", "16-inch chrome-moly-vanadium barrel with a Melonite finish and a 1:7 twist.", { len: 16, lengthIn: 16 }],
  muzzle: ["bu-mz-prong", "Springfield Armory", "Four-prong flash hider", "The four-prong flash hider the Hellion ships with."],
  forend: ["bu-fe-mlok", "Springfield Armory", "Polymer M-LOK handguard", "Polymer handguard with M-LOK slots for a light, a grip or a hand stop."],
  magazine: "bu-mag-p30",
  grip: ["bu-gr-conv", "BCM", "BCMGUNFIGHTER Mod 3 grip", "Bravo Company's Mod 3 pistol grip, fitted by Springfield."],
  chargingHandle: ["bu-ch-ambi", "Springfield Armory", "Ambidextrous non-reciprocating charging handle", "A charging handle that works from either side and stays still while the rifle fires."],
  sights: ["si-mbus", "Springfield Armory", "Flip-up front and rear sights", "Flip-up sights at the two ends of the top rail: the front adjusts for elevation, the rear has five apertures and adjusts for windage."],
  optic: null, opticMount: null, magnifier: null, light: null
}, "Springfield's Hellion: a 5.56 bullpup with a 16-inch barrel and a four-prong flash hider, a two-position gas block, flip-up sights at both ends of the top rail, a polymer M-LOK handguard, ambidextrous controls, a five-position buttstock with a cheek riser, and AR-15 magazines (one Magpul PMAG Gen M3 in the box).");
gsxBuildFactory("bullpup", "fn-ps90", "ps90", {
  barrel: ["bu-bbl-165", "FN", "16\" barrel with a built-on muzzle brake", "Hammer-forged, chrome-lined 5.7x28mm barrel, 16.04 inches with the ported muzzle brake FN builds onto it.", { len: 16.04, lengthIn: 16.04, threaded: false }],
  muzzle: ["bu-mz-brake", "FN", "Integrated ported muzzle brake", "The ported muzzle brake on the PS90's barrel. It is pinned and welded on, so it does not come off."],
  // p.gsxPs90: the whole rifle is drawn as FN's PS90 (src/real_bullpup_ps90.js), not on the Tavor's body
  forend: ["bu-fe-std", "FN", "Thumbhole stock with a forward handstop", "The front of FN's synthetic thumbhole stock, with a handstop that keeps the support hand back from the muzzle.", { gsxPs90: 1 }],
  magazine: ["bu-mag-l5", "FN", "30-round translucent 5.7x28mm magazine", "One 30-round magazine with a translucent polymer body comes with the rifle. It rides on top of the receiver with the cartridges lying sideways.", { rounds: 30 }],
  grip: ["bu-gr-full", "FN", "Thumbhole grip with an enlarged trigger guard", "The grip is part of FN's synthetic thumbhole stock; the ambidextrous safety sits inside the enlarged trigger guard."],
  chargingHandle: ["bu-ch-ambi", "FN", "Ambidextrous charging handles", "A charging handle on each side of the receiver."],
  sights: null, optic: null, opticMount: null, magnifier: null, light: null
}, "FN's PS90: a 5.7x28mm bullpup carbine that fires from a closed bolt by blowback, with a 16-inch hammer-forged barrel and a muzzle brake built on, a translucent magazine on top of the receiver, a bottom ejection port, and ambidextrous controls in a synthetic thumbhole stock.");

// ---------- where to buy each part and rifle (src/real_buy.js), every page read 2026-12-21
Object.assign(GSX_BUY, {
  "fa:iwi-tavor-x95-16-5": [["KYGUNCO", "https://www.kygunco.com/product/iwi-israel-weapon-industries-xb16-tavor-x95-16.5-5.56-301-flattop-black", 1749.99],
    ["IWI US", "https://iwi.us/firearms/tavor-x95/", 1999, "maker"]],
  "fa:springfield-armory-hellion": [["KYGUNCO", "https://www.kygunco.com/product/springfield-armory-hl916556b-hellion-5.56-16-30rd", 1713.99],
    ["Springfield Armory", "https://www.springfield-armory.com/hellion-series/hellion-rifles/hellion-556-rifle/", 2040, "maker"]],
  "fa:fn-ps90": [["KYGUNCO", "https://kygunco.com/product/fnh-usa-3848950460-ps90-standard-16-5.7x28mm-matte-black"],
    ["FN America", "https://fnamerica.com/products/rifles/fn-ps90-standard", 2330, "maker"]],
  "fx-bu-rc2-warcomp": "fx-mz-rc2-warcomp",
  "mg-hm3x": [["Sportsman's Warehouse", "https://www.sportsmans.com/hunting-gear-supplies/optics-binoculars-scopes-rangefinders/red-dots/holosun-3x-magnifier/p/1532006", 209.99]],
  "lg-hbi-ps90-micro": [["Bauer Precision", "https://www.bauer-precision.com/hb-industries-fn-p90-ps90-low-profile-optic-mounts", 104]]
});

// ---------- the builds
GSX_FEAT.push(
  { id: "x95", type: "bullpup", tab: "IWI Tavor X95", role: "Suppressed, full-length barrel", cal: "5.56", plat: "bullpup", fa: "iwi-tavor-x95-16-5",
    title: "IWI Tavor X95 with an EOTech, a light and a suppressor", gun: "IWI Tavor X95 (XB16) · 5.56 NATO · 16.5\" barrel",
    blurb: "A 16.5-inch barrel in a rifle 26 inches long: IWI's X95 with an EOTech EXPS3, a Streamlight on its side rail and a SureFire suppressor on a quick-detach mount.",
    gunWhat: "IWI's Tavor X95 is a bullpup: the action and magazine sit behind the grip, so a 16.5-inch barrel fits in a rifle 26.125 inches long. A long-stroke gas piston drives a closed rotating bolt; the cold-hammer-forged, chrome-lined barrel has a 1:7 twist and an A2-style flash hider on 1/2x28 threads. The iron sights fold into the top rail, with a tritium front blade, and the forend has short Picatinny rails at 3, 6 and 9 o'clock under covers. It takes AR-15 (STANAG) magazines.",
    gunWhen: "Home defense or a truck rifle where length matters: the full-length barrel keeps 5.56's velocity in a rifle short enough to move through doorways.",
    gunBox: ["One 30-round polymer STANAG magazine", ["iwiX95", "kyX95"]],
    gunLinks: [["KYGUNCO", "kyX95", "$1,749.99"], ["IWI US", "iwiX95", "$1,999 MSRP"], ["Shooting Illustrated", "siX95"]],
    parts: [
      { slot: "optic", id: "op-exps3", what: "EOTech EXPS3-0 on the top rail: a holographic 68 MOA ring around a 1 MOA dot, with night-vision settings and a quick-detach lever. The X95's own folding sights stay on the rail as a backup.",
        when: "Both eyes open in a house or around a vehicle: drop the ring on a close target fast, use the dot for the far ones." },
      { slot: "light", id: "li-protac", what: "Streamlight ProTac Rail Mount HL-X on the forend's 3 o'clock rail, with that rail's cover off: 1,000 lumens, with a tail switch and a pressure switch in the box.",
        when: "A noise at night: you have to see and identify before anything else, with both hands on the rifle." },
      { slot: "muzzle", id: "fx-bu-rc2-warcomp", what: "SureFire SOCOM556-RC2 locked onto a WARCOMP flash hider, which takes the A2-style flash hider's place on the 1/2x28 threads. The suppressor comes off in seconds and the WARCOMP stays on as a flash hider.",
        when: "Shooting at home or on your own land: 5.56 is loud enough to damage hearing with every shot, and a suppressor takes the worst of the blast away. It does not make a rifle silent.",
        links: [["SureFire SOCOM556-RC2", "https://www.surefire.com/socom556-rc2/"], ["SureFire WARCOMP", "https://www.surefire.com/warcomp-flash-hider/"]] }
    ] },
  { id: "hellion", type: "bullpup", tab: "Springfield Hellion", role: "Red dot and 3x magnifier", cal: "5.56", plat: "bullpup", fa: "springfield-armory-hellion",
    title: "Springfield Hellion with a red dot, a magnifier and a light", gun: "Springfield Armory Hellion (HL916556B) · 5.56 NATO · 16\" barrel",
    blurb: "Springfield's 5.56 bullpup, the one whose stock still adjusts: a Holosun dot with a 3x magnifier behind it and a SureFire light on the M-LOK handguard.",
    gunWhat: "Springfield's Hellion: a 5.56 bullpup whose buttstock adjusts in five positions, with a cheek riser, so the length of pull fits different shooters or a shooter in body armor. It has a two-position gas block, a 16-inch barrel with a four-prong flash hider, flip-up sights at the two ends of the full-length top rail, a polymer M-LOK handguard and ambidextrous controls, including a charging handle that does not move while it fires. It takes AR-15 magazines, and the grip is BCM's Mod 3.",
    gunWhen: "A short 5.56 rifle shared by people of different sizes in one house, or worn over body armor: shorten the stock instead of buying a second rifle.",
    gunBox: ["One 30-round Magpul PMAG Gen M3 and a padded case", ["sfHellion", "kyHellion"]],
    gunLinks: [["KYGUNCO", "kyHellion", "$1,713.99"], ["Springfield Armory", "sfHellion", "$2,040 MSRP"], ["The Armory Life", "alHellion"]],
    parts: [
      { slot: "optic", id: "op-510c", what: "Holosun HS510C on the top rail between the flip-up sights: an open reflex sight with a 65 MOA circle around a 2 MOA dot, a solar panel that backs up the battery and a quick-release mount.",
        when: "Both eyes open from 5 to 200 yards: the circle for close targets, the dot for the far ones." },
      { slot: "magnifier", id: "mg-hm3x", tie: "optic", what: "Holosun HM3X behind the dot: 3x magnification on a quick-detach mount that flips it to the side when you want 1x again.",
        when: "Checking your hits on steel at 200 yards, or making sure of what is at the edge of a field before you shoot.",
        links: [["Sportsman's Warehouse: Holosun HM3X", "smHm3x"]] },
      { slot: "light", id: "fx-li-m640df", what: "SureFire M640DF Scout Light Pro on the handguard's M-LOK slots: 1,500 lumens, switched by the support hand without letting go of the rifle.",
        when: "A noise at night: you have to see and identify before anything else." }
    ] },
  { id: "ps90", type: "bullpup", tab: "FN PS90", role: "5.7x28, light and soft-shooting", cal: "5.7x28", plat: "bullpup", fa: "fn-ps90",
    title: "FN PS90 with a SIG red dot on a low mount", gun: "FN PS90 Standard (3848950460) · 5.7x28mm · 16.04\" barrel",
    blurb: "FN's space-age carbine: 5.7x28 from a magazine on top, empty cases out the bottom, and a SIG ROMEO5 on HB Industries' low mount in place of the factory rail.",
    gunWhat: "FN's PS90, the civilian carbine of the P90: a bullpup that fires 5.7x28mm from a closed bolt by blowback. Its translucent magazine rides on top of the receiver with the cartridges lying sideways; each one turns 90 degrees as it feeds. Empty cases drop out of the bottom, so it works the same for left- and right-handed shooters, and the charging handles, safety and magazine release are all ambidextrous. The 16-inch hammer-forged, chrome-lined barrel ships with a muzzle brake that is pinned and welded on, so it takes no other muzzle device as it ships.",
    gunWhen: "Plinking and home defense with very light recoil: a 6.28-pound carbine that smaller or recoil-shy shooters handle easily.",
    gunBox: ["One 30-round translucent magazine", ["fnPs90", "kyPs90"]],
    gunLinks: [["KYGUNCO", "kyPs90", "price in cart"], ["FN America", "fnPs90", "$2,330 MSRP"], ["American Rifleman", "arPs90"], ["SilencerCo", "scoPs90"]],
    parts: [
      { slot: "opticMount", id: "lg-hbi-ps90-micro", what: "HB Industries' low-profile mount in place of the PS90's factory top rail: billet aluminum, cut for an Aimpoint Micro footprint, so the dot sits lower over the bore.",
        when: "With the dot lower, your cheek stays down on the stock and the dot is there as soon as you shoulder the carbine.",
        links: [["Bauer Precision: HB Industries mount", "bauerHbi"], ["American Rifleman", "arHbi"]] },
      { slot: "optic", id: "gx-sig-romeo5", tie: "opticMount", what: "SIG ROMEO5 straight on the mount's Micro footprint: a 2 MOA red dot that switches on when the carbine moves and off when it sits still.",
        when: "Fast shots with both eyes open, at the range or at home: 5.7x28 barely moves the dot, so the next shot is quick." }
    ] }
);

// ==========================================================================
// Lever-actions: Marlin's 1895 SBL with a scout scope, Marlin's 336 Dark Series suppressed, and Henry's Big Boy X Model
// with a red dot and a light. Every lever gun is drawn on the app's one 3D lever-action (a Marlin 1895 pattern).
// ==========================================================================
GSX_FEAT_CALS[".45-70"] = ".45-70 Government";
GSX_FEAT_CALS[".30-30"] = ".30-30 Winchester";
GSX_FEAT_CALS[".45 Colt"] = ".45 Colt";

// ---------- prices read 2026-12-21. Most lever guns were out of stock at most sellers that day; stock is not recorded
// (real_buy.js), so each gun's price is the listed price of one licensed seller's page for exactly that model.
gsxBuildFaPrice("marlin-1895-sbl-4570", 1223.99, "retail", "KYGUNCO", "https://www.kygunco.com/product/marlin-70478-1895sbl-big-bore-18.5-.45-70-gov-6rd-ss-gray", "Marlin 1895 SBL, .45-70 Govt, 19\", 6 rounds, stainless / gray laminate (70478)");
gsxBuildFaPrice("marlin-model-336-dark-series", 1179.99, "retail", "Primary Arms", "https://www.primaryarms.com/marlin-336-dark-series-30-30-winchester-lever-action-rifle-16-inch", "Marlin 336 Dark Series, .30-30 Winchester, 16.17\" (70902)");
gsxBuildFaPrice("henry-big-boy-x-model-45colt", 949.99, "retail", "Sportsman's Warehouse", "https://www.sportsmans.com/shooting-gear-gun-supplies/rifles/henry-big-boy-x-model-45-long-colt-bluedblack-lever-action-rifle-174in/p/1638584", "Henry Big Boy X Model, .45 Colt, 17.4\", blued / black (H012CX)");
gsxBuildPrice("fx-lv-vxf-scout", 409.98, "retail", "Leupold", "https://www.leupold.com/scopes/rifle-scopes/vx-freedom-scout-1-5-4x28", "Leupold VX-Freedom 1.5-4x28 IER Scout Duplex (175074) $349.99 at Leupold + Leupold Open Range Cross-Slot rings, 1\", low (180943) $59.99 at Sportsman's Warehouse");
gsxBuildPrice("fx-lv-cuff-marlin45", 69.95, "msrp", "ShopRuger", "https://shopruger.com/Marlin-Buttstock-Cartridge-Cuff-45-Cal/productinfo/88827/", "Marlin Buttstock Cartridge Cuff, .45 Cal. (88827)");
gsxBuildPrice("fx-lv-omega300-dt", 594.15, "retail", "Primary Arms", "https://www.primaryarms.com/silencerco-omega-300-dt-30-cal-suppressor", "SilencerCo Omega 300 DT (SU5400), with its 5/8x24 direct-thread mount");
gsxBuildPrice("fx-lv-henry-rsmp", 36.99, "retail", "KYGUNCO", "https://www.kygunco.com/product/henry-bb-rsmp-receiver-scope-mount-big-boy-picatinny-2nd-gen", "Henry Big Boy 1-piece receiver Picatinny scope mount, black (BB-RSMP)");

// ---------- sources for how each rifle ships
gsxBuildSrc("mSbl", "Marlin: 1895 SBL, model 70478 ($1,619 MSRP; .45-70 Govt; 19.1\" cold-hammer-forged stainless barrel, 1:20 twist, six grooves, threaded 11/16\"-24 with a factory-installed thread protector; 6-round tube magazine with a loading gate on the receiver; Picatinny rail for scope rings and optics; adjustable ghost ring rear sight and fiber-optic front sight with a tritium ring; gray laminate stock and forend with a soft rubber butt pad; oversized lever loop for heavy gloves; push-button cross-bolt safety and half-cock hammer; sling swivel studs; 37.25\", 7.3 lb, 13.38\" length of pull)", "https://www.marlinfirearms.com/s/model_70478/");
gsxBuildSrc("kySbl", "KYGUNCO: Marlin 1895 SBL .45-70 Govt 19\" 6rd, stainless / gray laminate, MRL-70478 (Item 65824; $1,223.99; 11/16\" x 24 threads with a thread cap; ships to an FFL)", "https://www.kygunco.com/product/marlin-70478-1895sbl-big-bore-18.5-.45-70-gov-6rd-ss-gray");
gsxBuildSrc("arSbl", "American Rifleman: Review: Ruger's Marlin Model 1895 SBL (Jan. 20, 2022): an extended optics rail permits conventional or long-eye-relief scopes, or a red dot; 11/16x24 threads at the muzzle allow a suppressor; black-and-gray laminate, the fore-end slimmed down considerably; big-loop lever", "https://www.americanrifleman.org/content/review-ruger-s-marlin-model-1895-sbl/");
gsxBuildSrc("mDark", "Marlin: Dark Series Model 336, model 70902 ($1,519 MSRP; .30-30 Win; 16.17\" cold-hammer-forged barrel, 1:11 twist, threaded 5/8\"-24 with a factory-installed radial muzzle brake; 5-round tube magazine with a loading gate on the receiver; Picatinny rail for scope rings and optics; adjustable ghost ring rear sight and fiber-optic front sight with a tritium ring; nylon-reinforced polymer stock with a recoil pad and cheek riser; anodized aluminum handguard; M-LOK slots on the stock and the handguard; flush cups for QD sling swivels at the butt and the front of the handguard; Graphite Black Cerakote, nitrided bolt and lever; mid-size lever with a flared bottom; 35.5\", 6.9 lb)", "https://www.marlinfirearms.com/s/model_70902/");
gsxBuildSrc("paDark", "Primary Arms: Marlin 336 Dark Series .30-30 Winchester, 16.17\", 70902 ($1,179.99; factory-installed radial muzzle brake and a thread protector, Picatinny rail, removable cheek riser, M-LOK slots on the stock and the anodized aluminum handguard; ships to an FFL)", "https://www.primaryarms.com/marlin-336-dark-series-30-30-winchester-lever-action-rifle-16-inch");
gsxBuildSrc("hX", "Henry: Big Boy X Model, H012CX in .45 Colt ($1,129 MSRP; 17.4\" round blued steel barrel, 1:16 twist, threaded 5/8x24 with a screw-on thread protector; a 7-round removable tube magazine (the spec table says 8) and a side loading gate; fully adjustable fiber-optic rear and fiber-optic front sights; blued steel receiver drilled and tapped, scope mount BB-RSM; black synthetic pistol-grip stock with a solid rubber recoil pad and 14\" length of pull; Picatinny and M-LOK accessory slots on the forend; swivel studs; 36.3\", 7.3 lb)", "https://www.henryusa.com/firearm/h12-x-model/");
gsxBuildSrc("smX", "Sportsman's Warehouse: Henry Big Boy X Model .45 (Long) Colt, blued / black, 17.4\", H012CX ($949.99; 7+1; 5/8-24 muzzle threads; drilled and tapped for an optics rail; ships to a store or an FFL)", "https://www.sportsmans.com/shooting-gear-gun-supplies/rifles/henry-big-boy-x-model-45-long-colt-bluedblack-lever-action-rifle-174in/p/1638584");
gsxBuildSrc("arX", "American Rifleman: Review: Henry Big Boy X Model .357 Mag. (Oct. 7, 2021): the synthetic fore-end carries a 1.85\" four-slot Picatinny accessory rail for lights, lasers or a bipod, and two M-LOK slots; a sling swivel mount behind the rail and another on the stock; the receiver is drilled and tapped for Weaver or Picatinny mounts; 5/8x24 threads under a knurled thread protector; a right-side loading gate", "https://www.americanrifleman.org/content/review-henry-big-boy-x-model-357-mag/");
gsxBuildSrc("lpScout", "Leupold: VX-Freedom 1.5-4x28 IER Scout Duplex, 175074 ($349.99; 1\" main tube; eye relief 6.9\" at 1.5x and 6\" at 4x; 11.1\" long, 9.6 oz; 1/4 MOA clicks; built for Jeff Cooper's scout-rifle concept)", "https://www.leupold.com/scopes/rifle-scopes/vx-freedom-scout-1-5-4x28");
gsxBuildSrc("smRings1", "Sportsman's Warehouse: Leupold Open Range Cross-Slot rings, 1\", low, matte (180943; $59.99; for Picatinny or Weaver bases)", "https://www.sportsmans.com/hunting-gear-supplies/optics-binoculars-scopes-rangefinders/scope-rings-bases/leupold-open-range-cross-slot-rings-1in-low-matte-black/p/1692437");
gsxBuildSrc("srCuff", "ShopRuger: Marlin Buttstock Cartridge Cuff, .45 Cal., item 88827 ($69.95; top-grain leather in Havana brown with five loops; fits .45-70 Govt rifle rounds only; fits straight-comb, standard adult-sized buttstocks on Marlin rifles, no big cheek swells; laced on through six metal-reinforced eyelets, with a rear strap)", "https://shopruger.com/Marlin-Buttstock-Cartridge-Cuff-45-Cal/productinfo/88827/");
gsxBuildSrc("scoOmega", "SilencerCo: Omega 300 DT ($699 MSRP; rated from .223 Rem / 5.56 NATO to .300 Win Mag; ships with a 5/8x24 Bravo direct-thread mount; 6.98\", 12.6 oz)", "https://silencerco.com/silencers/omega/");
gsxBuildSrc("kyRsmp", "KYGUNCO: Henry Big Boy 1-piece receiver Picatinny scope mount, HNR-BB-RSMP (Item 60209; $36.99; fits second-generation brass Big Boys and all steel Big Boy rifles; takes 1\" Weaver-style rings)", "https://www.kygunco.com/product/henry-bb-rsmp-receiver-scope-mount-big-boy-picatinny-2nd-gen");
gsxBuildSrc("opRsmp", "OpticsPlanet: Henry receiver Picatinny-style scope mount for Big Boy 2nd Gen rifles, BB-RSMP: all H012 series guns are second generation; the store's gear expert answered that it should work with the Henry X Model", "https://www.opticsplanet.com/henry-repeating-arms-co-receiver-scope-mount-for-big-boy-rifles-bb-rsmp.html");

// ---------- parts the catalog does not hold under these names (copies of a catalog part, drawn with its shape)
// The scout scope comes as a card of two items, the scope and its rings, as the suppressors and their mounts do.
gsxBuildCopy("lever", "optic", "op-razor", "fx-lv-vxf-scout", { brand: "Leupold", name: "VX-Freedom 1.5-4x28 IER Scout in Open Range 1\" low rings", price: 409.98,
  blurb: "A long-eye-relief scout scope that sits out ahead of the receiver, in Leupold's low 1-inch rings for a Picatinny rail.",
  specs: [["Magnification", "1.5-4x"], ["Eye relief", "6.9\" at 1.5x, 6\" at 4x"], ["Tube", "1\""], ["Reticle", "Duplex, second focal plane"], ["Length", "11.1\""], ["Weight", "9.6 oz (scope)"]] });
// Marlin's own leather cuff. p.gsxCal: the fit rules (real_fit_parts.js) keep it off rifles of other cartridges.
gsxBuildCopy("lever", "cuff", "lv-cuff-hunter", "fx-lv-cuff-marlin45", { brand: "Marlin", name: "Buttstock Cartridge Cuff, .45 Cal.", price: 69.95,
  blurb: "Top-grain leather in Havana brown, laced onto the buttstock, with five loops for .45-70 Government rounds.",
  p: { rounds: 5, gsxCal: ".45-70 Government", gsxCalText: "Marlin's cuff holds .45-70 Government rounds only.", gsxCalSrc: "ptMarlinCuff" } });
// The bolt builds' Omega 300 DT, on the lever-actions: its thread and its bore for the fit rules.
gsxBuildCopy("lever", "muzzle", "lv-mz-can", "fx-lv-omega300-dt", { brand: "SilencerCo", name: "Omega 300 DT suppressor", price: 594.15,
  blurb: "SilencerCo's .30-caliber suppressor, rated from 5.56 NATO to .300 Win Mag. Its box holds a 5/8x24 direct-thread mount.",
  specs: [["Length", "6.98\""], ["Weight", "12.6 oz"], ["Rated", ".223 Rem / 5.56 NATO to .300 Win Mag"], ["In the box", "5/8x24 direct-thread mount"]],
  p: { gsxThread: "5/8x24", gsxMaxBore: 0.308, gsxRated: "SilencerCo rates the Omega 300 for cartridges from 5.56 NATO up to .300 Win Mag, through a .30-caliber bore.", gsxRatedSrc: "ptOmega300" } }, "ba-mz-omega");
// Henry's receiver mount: p.gsxMake / gsxModel keep it on Henry's Big Boy rifles (real_fit_parts.js).
gsxBuildCopy("lever", "rail", "lv-rail-std", "fx-lv-henry-rsmp", { brand: "Henry", name: "Big Boy one-piece receiver Picatinny scope mount (BB-RSMP)", price: 36.99,
  blurb: "Henry's steel one-piece Picatinny mount for the drilled and tapped receivers of second-generation and steel Big Boy rifles.",
  p: { gsxMake: "Henry", gsxModel: "Big Boy", gsxMakeText: "Henry makes this mount for its second-generation and steel Big Boy rifles.", gsxMakeSrc: "ptHenryRsmp" } });

// ---------- how each rifle ships (makers' and sellers' pages above), on the base parts' shapes
gsxBuildFactory("lever", "marlin-1895-sbl-4570", "sbl", {
  barrel: ["lv-bbl-185t", "Marlin", "19.1\" stainless barrel, 11/16-24 threads", "Cold-hammer-forged stainless steel with a 1:20 twist, threaded 11/16-24 under a thread protector fitted at the factory.", { len: 19.1, lengthIn: 19.1, threaded: true, rounds: 6 }],
  receiver: ["lv-rcv-large", "Marlin", "Stainless receiver with a side loading gate", "A CNC-machined stainless steel forging. The six-round tube loads through the gate on its right side."],
  lever: ["lv-lev-big", "Marlin", "Oversized stainless lever loop", "A lever loop big enough to work with heavy gloves on."],
  forend: ["lv-fe-wood", "Marlin", "Gray laminate forend", "Black-and-gray wood laminate, slimmer than the forend of earlier SBLs."],
  stock: ["lv-st-pistol", "Marlin", "Gray laminate pistol-grip stock", "Black-and-gray laminate with a soft rubber butt pad and sling swivel studs; 13.38-inch length of pull."],
  sights: ["lv-si-xs", "Marlin", "Ghost ring rear, tritium fiber-optic front", "An adjustable ghost-ring rear sight and a fiber-optic front sight with a tritium ring."],
  rail: ["lv-rail-std", "Marlin", "Extended Picatinny rail", "Marlin's Picatinny rail over the receiver, long enough for a scope in rings, a long-eye-relief scout scope or a red dot."],
  muzzle: null, optic: null, light: null, cuff: null, sling: null, saddleRing: null
}, "Marlin's 1895 SBL, built by Ruger: a stainless .45-70 lever-action with a 19.1-inch cold-hammer-forged barrel threaded 11/16-24 under a thread protector, a six-round tube magazine loaded through a side gate, gray laminate furniture, an oversized lever loop, and an extended Picatinny rail with an adjustable ghost-ring sight.");
gsxBuildFactory("lever", "marlin-model-336-dark-series", "dark336", {
  barrel: ["lv-bbl-161t", "Marlin", "16.17\" barrel, 5/8-24 threads", "Cold-hammer-forged alloy steel with a 1:11 twist, threaded 5/8-24, in Graphite Black Cerakote.", { len: 16.17, lengthIn: 16.17, threaded: true, rounds: 5 }],
  receiver: ["lv-rcv-large", "Marlin", "Black receiver with a side loading gate", "CNC-machined alloy steel in Graphite Black Cerakote. The five-round tube loads through the gate on its right side."],
  lever: ["lv-lev-med", "Marlin", "Mid-size lever with a flared bottom", "A nitrided lever loop sized between the standard and the big loop, flared at the bottom."],
  muzzle: ["lv-mz-brake", "Marlin", "Radial muzzle brake", "The match-polished radial brake Marlin installs on the 5/8-24 threads. A thread protector comes in the box."],
  forend: ["lv-fe-rpp", "Marlin", "Aluminum M-LOK handguard", "Anodized aluminum with M-LOK slots and a flush cup for a QD sling swivel at the front."],
  stock: ["lv-st-synth", "Marlin", "Polymer stock with a cheek riser", "Nylon-reinforced polymer with M-LOK slots, a removable cheek riser, a recoil pad and a flush cup for a QD sling swivel."],
  sights: ["lv-si-xs", "Marlin", "Ghost ring rear, tritium fiber-optic front", "An adjustable ghost-ring rear sight and a fiber-optic front sight with a tritium ring."],
  rail: ["lv-rail-std", "Marlin", "Picatinny rail", "Marlin's Picatinny rail over the receiver, for scope rings or an optic."],
  optic: null, light: null, cuff: null, sling: null, saddleRing: null
}, "Marlin's 336 Dark Series: the .30-30 Model 336 with a 16.17-inch barrel threaded 5/8-24 and a radial brake, a five-round tube, a polymer stock and an aluminum handguard with M-LOK slots, a Picatinny rail with a ghost-ring sight, and Graphite Black Cerakote with a nitrided bolt and lever.");
gsxBuildFactory("lever", "henry-big-boy-x-model-45colt", "henryx", {
  barrel: ["lv-bbl-185t", "Henry", "17.4\" round blued barrel, 5/8x24 threads", "Round blued steel with a 1:16 twist, threaded 5/8x24 under a knurled thread protector.", { len: 17.4, lengthIn: 17.4, threaded: true, rounds: 7 }],
  receiver: ["lv-rcv-large", "Henry", "Blued steel receiver with a side loading gate", "Drilled and tapped on top for a scope mount. It loads through the gate on the right side or through the removable tube."],
  lever: ["lv-lev-std", "Henry", "Standard lever loop", "Henry's blued lever with a standard loop."],
  forend: ["lv-fe-synth", "Henry", "Synthetic forend with Picatinny and M-LOK slots", "Black synthetic, longer than the walnut forend of other Big Boys, with a short four-slot Picatinny rail and two M-LOK slots."],
  stock: ["lv-st-synth", "Henry", "Black synthetic pistol-grip stock", "Black synthetic with a solid rubber recoil pad and a 14-inch length of pull."],
  sights: ["lv-si-fiber", "Henry", "Fiber-optic sights front and rear", "A fully adjustable fiber-optic rear sight and a fiber-optic front sight."],
  muzzle: null, rail: null, optic: null, light: null, cuff: null, sling: null, saddleRing: null
}, "Henry's Big Boy X Model in .45 Colt: a 17.4-inch round blued barrel threaded 5/8x24 under a thread protector, a seven-round removable tube and a side loading gate, fiber-optic sights, a receiver drilled and tapped for a scope mount, and black synthetic furniture with Picatinny and M-LOK slots on the forend.");
GSX_FEAT_FIN["marlin-1895-sbl-4570"] = { metal: "stainless", furniture: "greylam" };
GSX_FEAT_FIN["marlin-model-336-dark-series"] = { metal: "black", furniture: "black" };
GSX_FEAT_FIN["henry-big-boy-x-model-45colt"] = { metal: "blued", furniture: "black" };

// ---------- where to buy each part and rifle (src/real_buy.js), every page read 2026-12-21
Object.assign(GSX_BUY, {
  "fa:marlin-1895-sbl-4570": [["KYGUNCO", "https://www.kygunco.com/product/marlin-70478-1895sbl-big-bore-18.5-.45-70-gov-6rd-ss-gray", 1223.99],
    ["Marlin", "https://www.marlinfirearms.com/s/model_70478/", 1619, "maker"]],
  "fa:marlin-model-336-dark-series": [["Primary Arms", "https://www.primaryarms.com/marlin-336-dark-series-30-30-winchester-lever-action-rifle-16-inch", 1179.99],
    ["Marlin", "https://www.marlinfirearms.com/s/model_70902/", 1519, "maker"]],
  "fa:henry-big-boy-x-model-45colt": [["Sportsman's Warehouse", "https://www.sportsmans.com/shooting-gear-gun-supplies/rifles/henry-big-boy-x-model-45-long-colt-bluedblack-lever-action-rifle-174in/p/1638584", 949.99],
    ["Henry", "https://www.henryusa.com/firearm/h12-x-model/", 1129, "maker"]],
  "fx-lv-vxf-scout": [["Leupold", "https://www.leupold.com/scopes/rifle-scopes/vx-freedom-scout-1-5-4x28", 349.99, "", "scope"],
    ["Sportsman's Warehouse", "https://www.sportsmans.com/hunting-gear-supplies/optics-binoculars-scopes-rangefinders/scope-rings-bases/leupold-open-range-cross-slot-rings-1in-low-matte-black/p/1692437", 59.99, "", "rings"]],
  "fx-lv-cuff-marlin45": [["ShopRuger", "https://shopruger.com/Marlin-Buttstock-Cartridge-Cuff-45-Cal/productinfo/88827/", 69.95]],
  "fx-lv-omega300-dt": "fx-mz-omega300-dt",
  "fx-lv-henry-rsmp": [["KYGUNCO", "https://www.kygunco.com/product/henry-bb-rsmp-receiver-scope-mount-big-boy-picatinny-2nd-gen", 36.99]]
});

// ---------- the builds
GSX_FEAT.push(
  { id: "sbl", type: "lever", tab: "Marlin 1895 SBL", role: "Scout scope for big game", cal: ".45-70", plat: "lever", fa: "marlin-1895-sbl-4570",
    title: "Marlin 1895 SBL with a scout scope and a cartridge cuff", gun: "Marlin 1895 SBL (70478) · .45-70 Government · 19.1\" barrel",
    blurb: "Marlin's stainless big-bore lever gun, with a Leupold scout scope out on its extended rail and five spare .45-70 rounds in Marlin's own leather cuff.",
    gunWhat: "Marlin's 1895 SBL, built by Ruger: a stainless lever-action in .45-70 Government with a 19.1-inch cold-hammer-forged barrel (1:20 twist), threaded 11/16-24 for a suppressor or a brake and shipped under a thread protector. Six rounds go into the tube magazine through the loading gate on the right side of the receiver. It has gray laminate furniture with a slimmed-down forend, an oversized lever loop you can work with gloves on, and an extended Picatinny rail with an adjustable ghost-ring rear sight, ahead of a fiber-optic front sight with a tritium ring.",
    gunWhen: "Big game in thick timber, or a rifle to carry where there are bears: .45-70's heavy bullets at the short ranges of brush country, in a stainless rifle 37.25 inches long that shrugs off rain.",
    gunBox: ["A thread protector on the muzzle, and sling swivel studs", ["mSbl", "kySbl"]],
    gunLinks: [["KYGUNCO", "kySbl", "$1,223.99"], ["Marlin", "mSbl", "$1,619 MSRP"], ["American Rifleman", "arSbl"]],
    parts: [
      { slot: "optic", id: "fx-lv-vxf-scout", what: "Leupold VX-Freedom 1.5-4x28 IER Scout in Leupold's low 1-inch Open Range rings, out ahead of the receiver on the extended rail. Its 6 to 6.9 inches of eye relief are what let it sit that far forward, with both eyes open and the action clear for loading.",
        when: "Still-hunting or sitting a stand in the timber: 1.5x for an animal that steps out at 30 yards, 4x to be sure of a shot at 150.",
        links: [["Leupold: VX-Freedom Scout", "lpScout"], ["Sportsman's Warehouse: Leupold rings", "smRings1"], ["American Rifleman: the SBL's rail", "arSbl"]] },
      { slot: "cuff", id: "fx-lv-cuff-marlin45", what: "Marlin's own leather cartridge cuff, laced onto the buttstock: five loops of top-grain leather sized for .45-70 Government.",
        when: "The tube holds six. The cuff keeps five more where your hand finds them without looking, on a long walk or after a missed first shot.",
        links: [["ShopRuger: Marlin cartridge cuff", "srCuff"]] }
    ] },
  { id: "dark336", type: "lever", tab: "Marlin 336 Dark", role: "Suppressed, red dot and light", cal: ".30-30", plat: "lever", fa: "marlin-model-336-dark-series",
    title: "Marlin 336 Dark Series, suppressed, with a red dot and a light", gun: "Marlin Dark Series Model 336 (70902) · .30-30 Winchester · 16.17\" barrel",
    blurb: "The black lever gun: Marlin's 336 Dark Series in .30-30 with a Holosun red dot on its rail, a SureFire light on the M-LOK handguard and a SilencerCo suppressor in place of the factory brake.",
    gunWhat: "Marlin's 336 Dark Series is the classic .30-30 deer rifle in modern clothes. Its 16.17-inch cold-hammer-forged barrel (1:11 twist) is threaded 5/8-24 and ships with a radial muzzle brake on it and a thread protector in the box. The nylon-reinforced polymer stock has a removable cheek riser, and both the stock and the anodized aluminum handguard have M-LOK slots and flush cups for QD sling swivels. A Picatinny rail carries an adjustable ghost-ring rear sight, with a fiber-optic front sight with a tritium ring. Major parts are Graphite Black Cerakote, the bolt and lever nitrided, and five rounds go into the tube through the side gate.",
    gunWhen: "A short, quick rifle for deer in the woods, or for the truck and the ranch: 35.5 inches and 6.9 pounds.",
    gunBox: ["A thread protector (the radial brake comes installed) and a removable cheek riser", ["mDark", "paDark"]],
    gunLinks: [["Primary Arms", "paDark", "$1,179.99"], ["Marlin", "mDark", "$1,519 MSRP"]],
    parts: [
      { slot: "optic", id: "op-510c", what: "Holosun HS510C on the receiver's Picatinny rail: an open reflex sight with a 65 MOA circle around a 2 MOA dot, a solar panel that backs up the battery and a quick-release mount.",
        when: "A deer moving through the timber: both eyes open, the circle for a close and fast shot, the dot for a careful one." },
      { slot: "light", id: "fx-li-m640df", what: "SureFire M640DF Scout Light Pro on the handguard's M-LOK slots: 1,500 lumens, switched by the support hand without letting go of the rifle.",
        when: "Checking on livestock or a noise outside at night: you have to see and identify before anything else." },
      { slot: "muzzle", id: "fx-lv-omega300-dt", what: "SilencerCo Omega 300 DT threaded straight onto the barrel with the 5/8x24 mount in its box, in place of the factory radial brake. SilencerCo rates it from 5.56 NATO up to .300 Win Mag, which takes in .30-30.",
        when: "Shooting on your own land: every rifle shot is loud enough to damage hearing, and a suppressor takes the worst of the blast away. It does not make a rifle silent.",
        links: [["SilencerCo: Omega 300 DT", "scoOmega"]] }
    ] },
  { id: "henryx", type: "lever", tab: "Henry Big Boy X", role: "Red dot and light, .45 Colt", cal: ".45 Colt", plat: "lever", fa: "henry-big-boy-x-model-45colt",
    title: "Henry Big Boy X Model with a red dot and a light", gun: "Henry Big Boy X Model (H012CX) · .45 Colt · 17.4\" barrel",
    blurb: "Henry's black lever gun in .45 Colt, the cartridge of a revolver on your belt: Henry's own Picatinny mount on the receiver with a SIG ROMEO5, and a Streamlight on the forend's rail.",
    gunWhat: "Henry's X Model is its Big Boy lever-action in black. The 17.4-inch round blued barrel is threaded 5/8x24 under a knurled thread protector; the sights are fiber-optic, front and rear; the stock and forend are black synthetic, and the forend carries a short four-slot Picatinny rail and two M-LOK slots. It loads through a gate on the right side or through the removable tube, which holds seven rounds of .45 Colt, and the receiver is drilled and tapped for a scope mount.",
    gunWhen: "A carbine that shares its cartridge with a .45 Colt revolver: one box of ammunition for both, at the ranch, on a trail or at home.",
    gunBox: ["A thread protector on the muzzle", ["hX", "smX"]],
    gunLinks: [["Sportsman's Warehouse", "smX", "$949.99"], ["Henry", "hX", "$1,129 MSRP"], ["American Rifleman", "arX"]],
    parts: [
      { slot: "rail", id: "fx-lv-henry-rsmp", what: "Henry's own one-piece Picatinny mount, screwed into the receiver's drilled and tapped holes. Henry makes it for second-generation and steel Big Boys, and every H012 is second generation.",
        when: "The receiver is drilled for it at the factory, so an optic sits low over the action without changing the rifle.",
        links: [["KYGUNCO: Henry BB-RSMP", "kyRsmp"], ["OpticsPlanet: which Big Boys it fits", "opRsmp"]] },
      { slot: "optic", id: "gx-sig-romeo5", tie: "rail", what: "SIG ROMEO5 on Henry's mount, on its low mount: a 2 MOA red dot that switches on when the rifle moves and off when it sits still.",
        when: "Fast shots with both eyes open, from the porch or the truck: the dot is on before you need it." },
      { slot: "light", id: "li-protac", what: "Streamlight ProTac Rail Mount HL-X on the forend's short Picatinny rail: 1,000 lumens, with a tail switch and a pressure switch in the box.",
        when: "A noise at the barn or the back door at night: see what it is before anything else." }
    ] }
);

// ==========================================================================
// Rimfire: Ruger's 10/22 Carbon Fiber Takedown with a red dot and Ruger's RXD22Ti suppressor, the Ruger Precision
// Rimfire set up for NRL22's Base division, and CZ's walnut 457 Varmint MTR with a Leupold scope on EGW's rail. Every
// rimfire rifle is drawn on the app's one 3D rimfire (a 10/22 pattern, with a bolt-action receiver for bolt guns).
// ==========================================================================

// ---------- a rifle the catalog did not have: Ruger's 2026 10/22 Carbon Fiber Takedown, from Ruger's spec sheet. It
// joins the firearm list next to GSX_SPEC_RECS (owner2_hooks.py), so the base app's checks apply to it.
var GSX_FA_ADD = [(function () {
  var S = { url: "https://ruger.com/products/1022CarbonFiber/specSheets/32034.html", publisher: "Ruger", kind: "manufacturer", title: "Ruger 10/22 Carbon Fiber, Takedown, Model 32034", retrievedAt: "2026-12-21" };
  return { id: "ruger-1022-cf-takedown-32034", brand: "Ruger", model: "10/22 Carbon Fiber Takedown (32034)", family: "Ruger 10/22", variant: "Carbon Fiber, Takedown",
    type: "rifle.rimfire", platform: "rimfire", status: "researched", caliber: ".22 LR", action: "Blowback semi-automatic", capacity: "10",
    barrelLengthIn: 16.1, weightOz: 62.4, msrpUsd: 729,
    summary: "A 10/22 Takedown with a stainless barrel tensioned in a carbon fiber sleeve, threaded 1/2-28, in Magpul's X-22 Backpacker stock.",
    regulatory: ["firearm.rifle", "firearm.semi-auto-rifle", "barrel.threaded"],
    specs: [{ label: "Barrel", value: "16.10\", cold-hammer-forged stainless steel tensioned in a carbon fiber sleeve, clear satin, 1:16\" RH twist, 6 grooves", source: S },
      { label: "Muzzle", value: "Threaded 1/2\"-28, with a removable thread cap", source: S },
      { label: "Sights", value: "None; a one-piece aluminum scope rail, and a plate for RMR, RMSc and DPP-pattern red dots mounted on the barrel", source: S },
      { label: "Trigger", value: "BX-Trigger, 2.5-3 lb pull", source: S },
      { label: "Stock", value: "Magpul Hunter X-22 Backpacker, textured white speckle black", source: S },
      { label: "Magazines", value: "Four 10-round BX-1", source: S },
      { label: "Overall length", value: "34.10\"", source: S },
      { label: "Length of pull", value: "13.50\"", source: S }],
    sources: [S],
    listings: [{ retailerId: "ruger", kind: "manufacturer-page", url: S.url, title: S.title, foundBy: "firearms", checkedAt: "2026-12-21" }],
    lastVerified: "2026-12-21" };
})()];

// ---------- prices read 2026-12-21; stock is not recorded (real_buy.js)
gsxBuildFaPrice("ruger-1022-cf-takedown-32034", 599.99, "retail", "Sportsman's Warehouse", "https://www.sportsmans.com/shooting-gear-gun-supplies/rifles/ruger-1022-carbon-fiber-takedown-22-long-rifle-clear-satintextured-white-speckle-black-semi-auto-rifle-161in/p/1989874", "Ruger 10/22 Carbon Fiber Takedown, .22 LR, 16.1\", clear satin / textured white speckle black (32034)");
gsxBuildFaPrice("ruger-precision-rimfire", 498.99, "retail", "KYGUNCO", "https://kygunco.com/product/ruger-8400-precision-rimfire-22-lr-18-black-151", "Ruger Precision Rimfire, .22 LR, 18\", 15 rounds, black (8400)");
gsxBuildFaPrice("cz-457-varmint-mtr", 871.2, "retail", "Midwest Gun Works", "https://www.midwestgunworks.com/page/mgwi/prod/02409", "CZ 457 Varmint MTR, .22 LR, 20.5\", 5 rounds, walnut, threaded (02409)");
gsxBuildPrice("fx-rf-rxd22ti", 469, "retail", "Sportsman's Warehouse", "https://www.sportsmans.com/shooting-gear-gun-supplies/gun-parts-accessories/gun-parts-magazines/suppressor-accessories/dead-air-rxd22ti-22-cal-rimfire-suppressor-with-12-x-28-xeno-rimfire-muzzle-brake-black-cerakote/p/1985940", "RXD22Ti suppressor, black, with the 1/2\"-28 XRF muzzle brake (RXD22TiBLK)");
gsxBuildPrice("rf-mz-mustang", 392, "retail", "Primary Arms", "https://www.primaryarms.com/rugged-suppressors-mustang22-rimfire-suppressor", "Rugged Suppressors Mustang22 rimfire .22 LR suppressor, 1/2x28, titanium");
gsxBuildPrice("fx-rf-dbt416", 467.98, "retail", "Primary Arms", "https://www.primaryarms.com/vortex-optics-diamondback-tactical-4-16x44-ffp-rifle-scope-mrad", "Vortex Diamondback Tactical 4-16x44 FFP, EBR-2C MRAD (DBK-10027) $399.99 at Primary Arms + Vortex Pro Series 30 mm rings, medium (PR30-M) $67.99 at Sportsman's Warehouse");
gsxBuildPrice("fx-rf-egw457", 89.99, "msrp", "EGW", "https://egwguns.com/hd-cz-457-picatinny-rail-mount-20-moa", "EGW HD CZ 457 Picatinny rail, 20 MOA (80932)");
gsxBuildPrice("fx-rf-vxf39-or", 459.98, "retail", "Leupold", "https://www.leupold.com/vx-freedom-3-9x40-rimfire-moa-riflescope", "Leupold VX-Freedom 3-9x40 Rimfire MOA (174181) $399.99 at Leupold + Leupold Open Range Cross-Slot rings, 1\", low (180943) $59.99 at Sportsman's Warehouse");

// ---------- sources for how each rifle ships, and for the parts
gsxBuildSrc("rCf", "Ruger: 10/22 Carbon Fiber, Takedown, model 32034 ($729 suggested retail; .22 LR; 16.10\" cold-hammer-forged stainless steel barrel tensioned with a carbon fiber sleeve, clear satin, 1:16\" RH twist, 6 grooves, threaded 1/2\"-28 with a removable thread cap; no sights; factory-installed one-piece aluminum scope rail, and an optic plate for RMR, RMSc and DPP-pattern red dots mounted directly to the barrel to maintain zero when reassembled; BX-Trigger, 2.5-3 lb pull; match bolt release; extended magazine release; push-button cross-bolt safety; four 10-round BX-1 magazines; textured white speckle black Magpul Hunter X-22 Backpacker stock with a hinged compartment for up to three spare 10-round magazines, a grip storage compartment, and a locking interface that holds the barrel assembly to the receiver for transport; 3.9 lb, 34.10\", 13.50\" length of pull)", "https://ruger.com/products/1022CarbonFiber/specSheets/32034.html");
gsxBuildSrc("smCf", "Sportsman's Warehouse: Ruger 10/22 Carbon Fiber Takedown .22 Long Rifle, clear satin / textured white speckle black, 16.1\" ($599.99 when read; out of stock that day)", "https://www.sportsmans.com/shooting-gear-gun-supplies/rifles/ruger-1022-carbon-fiber-takedown-22-long-rifle-clear-satintextured-white-speckle-black-semi-auto-rifle-161in/p/1989874");
gsxBuildSrc("arTd", "American Rifleman: Ruger 10/22 Takedown (July 17, 2012): a spring-loaded locking plunger in the barrel and fore-end section locks into a stainless-steel clamp on the face of the receiver; a knob in the receiver adjusts the fit", "https://www.americanrifleman.org/articles/2012/7/17/ruger-1022-takedown/");
gsxBuildSrc("rRxd", "Ruger: RXD22Ti suppressor, RXD Series by Dead Air Silencers and Ruger ($499 MSRP; 6AL4V titanium; 5.6\" x 1.1\"; 5.6 oz with the XRF muzzle device, 4.6 oz without; RXD674 1/2\"-28 XRF muzzle brake; rated for .22 LR full-auto, and .17 HMR and .22 WSM semi-auto; for 10/22 rifles, Ruger American Rimfire rifles, Mark-Series pistols and the SR22 pistol; black: RXD22TiBLK)", "https://ruger.com/micros/RXD/rxd22ti.html");
gsxBuildSrc("smRxd", "Sportsman's Warehouse: Dead Air RXD22Ti .22 cal rimfire suppressor with 1/2 x 28 XENO rimfire muzzle brake, black Cerakote, RXD22TIBLK ($469.00 when read)", "https://www.sportsmans.com/shooting-gear-gun-supplies/gun-parts-accessories/gun-parts-magazines/suppressor-accessories/dead-air-rxd22ti-22-cal-rimfire-suppressor-with-12-x-28-xeno-rimfire-muzzle-brake-black-cerakote/p/1985940");
gsxBuildSrc("rRpr", "Ruger: Ruger Precision Rimfire, model 8400 ($629 suggested retail; .22 LR; 18\" target barrel cold hammer-forged from 1137 alloy steel, 1:16\" RH twist, threaded 1/2\"-28 with a factory-installed thread protector; no sights, rail installed: an anodized Picatinny base with 30 MOA elevation; molded one-piece glass-filled nylon chassis with a flat Picatinny bag rider and a QD sling pocket; Quick-Fit buttstock, length of pull 12\" to 15.50\", comb height adjustable; AR-pattern grip; 45-degree reversible safety selector; 15\" aluminum free-float handguard with M-LOK slots on all four sides; Ruger Marksman Adjustable trigger, 2.25 to 5 pounds, wrench stored in the buttstock; Big-Gun bolt throw adjustment from a 1-1/2\" rimfire throw to a 3\" short-action centerfire throw; oversized bolt handle, the same as the Ruger Precision Rifle's; accepts all 10/22 magazines, one 15-round BX-15 included; 6.8 lb, 38.63\")", "https://www.ruger.com/products/precisionRimfire/specSheets/8400.html");
gsxBuildSrc("kyRpr", "KYGUNCO: Ruger 8400 Precision Rimfire .22 LR 18\", black, RGR-08400 (Item 128678; $498.99 when read; out of stock that day)", "https://kygunco.com/product/ruger-8400-precision-rimfire-22-lr-18-black-151");
gsxBuildSrc("nrl22Rules", "NRL22: 2027 NRL22 Rules, section 5.B.3, the Base division: \"This $1650 USD combined MSRP price is the limit for the sum of the rifle's MSRP and the scope's MSRP\"; scope rings and bases, bipods, suppressors, magazines and bolt handles allowed (5.B.3.a); barrel tuners prohibited, thread protectors and suppressors allowed (5.B.3.c); aftermarket triggers prohibited (5.B.3.d); rifles stay in their factory stock or chassis (5.B.3.g). Read as a copy stored 2026-10-15", "https://nrl22.com/rules/nrl22/");
gsxBuildSrc("nrl22Price", "NRL22: Base division rifle and scope list, 2027 season, threshold $1,650.00 (rifle + scope MSRP; the page says it does not override the official rules)", "https://nrl22.com/rules");
gsxBuildSrc("vxDbt", "Vortex: Diamondback Tactical 4-16x44 FFP riflescope, DBK-TT-4-16X44-FFP ($579.99 MSRP; 30 mm tube; EBR-2C MOA or MRAD reticle). Read as a copy stored 2026-10-24", "https://vortexoptics.com/vortex-diamondback-tactical-4-16x44-ffp-riflescope.html");
gsxBuildSrc("paDbt", "Primary Arms: Vortex Diamondback Tactical 4-16x44 FFP, EBR-2C MRAD reticle, DBK-10027 ($399.99; in stock when read; 30 mm tube; first focal plane; 0.1 mil clicks; 25 mil of elevation and of windage; side parallax adjustment; 3.80\" eye relief; 14.1\" long; 23.1 oz)", "https://www.primaryarms.com/vortex-optics-diamondback-tactical-4-16x44-ffp-rifle-scope-mrad");
gsxBuildSrc("smPr30", "Sportsman's Warehouse: Vortex Optics 30mm Pro Series rings, medium, PR30-M ($67.99 on sale when read, regularly $79.99)", "https://www.sportsmans.com/hunting-gear-supplies/optics-binoculars-scopes-rangefinders/scope-rings-bases/vortex-optics-30mm-pro-series-ring-medium/p/1623811");
gsxBuildSrc("paMustang", "Primary Arms: Rugged Suppressors Mustang22 rimfire .22 LR suppressor, 1/2x28, titanium ($392.00; out of stock when read)", "https://www.primaryarms.com/rugged-suppressors-mustang22-rimfire-suppressor");
gsxBuildSrc("ssMustang", "Silencer Shop: Rugged Mustang22 (as low as $392.00; 5.3\" and 3.3 oz, or 3.4\" and 2.4 oz in its short setup; 1.06\" diameter; 1/2x28 direct thread; titanium and 7075 aluminum; rated for .22 LR full-auto)", "https://silencershop.com/rugged-mustang-22.html");
gsxBuildSrc("czMtr", "CZ: CZ 457 MTR (from $999 MSRP): heavy, cold-hammer-forged match-grade barrel with a match chamber; fully adjustable trigger, 1.8 to 3.4 lbf; 1 MOA guarantee, 15 mm groups at 50 m; user-swappable barrels and calibers; premium walnut stock", "https://www.czfirearms.com/en-us/products/rimfire-rifles/cz-457-series-457-varmint-mtr");
gsxBuildSrc("mgwMtr", "Midwest Gun Works: CZ 457 Varmint MTR 22LR 20.5\", 5rd, walnut, threaded, 02409 ($871.20; in stock when read; 1:16 twist; threaded 1/2x28; nitride finish; walnut stock with checkering, a recoil pad and swivel studs; 11 mm dovetail for a scope mount, no sights; detachable 5-round magazine; ships only to an FFL)", "https://www.midwestgunworks.com/page/mgwi/prod/02409");
gsxBuildSrc("stMtr", "Shooting Times: CZ 457 Varmint MTR review (June 24, 2024): oil-finished Turkish walnut target stock with a straight comb, a large, steep grip and a beavertail forend; 20.5\" heavy cold-hammer-forged barrel, 1:16; 11 mm integral dovetail; black nitride; 5-round detachable magazine; 7 lb 8 oz without a scope, 38\" long, 13.75\" length of pull (the rifle reviewed was not threaded)", "https://www.shootingtimes.com/editorial/cz-457-varmint-mtr-rifle-review/500174");
gsxBuildSrc("czChart", "CZ: barrels and stocks compatibility chart for the CZ 457 (which of CZ's 457 barrels fit which of its 457 stocks)", "https://czubpimstorage.blob.core.windows.net/strapi-pim/assets/Barrels_and_stocks_compatibily_CZ_457_ed2f283c04.pdf");
gsxBuildSrc("egw457", "EGW: HD CZ 457 Picatinny rail mount, 20 MOA, SKU 80932 ($89.99; in stock when read; fits the CZ 457, all models; one piece of 7075 aluminum; 6.276\" long, 0.540\" tall, 4.6 oz; screws to the factory drilled and tapped receiver of the CZ 457)", "https://egwguns.com/hd-cz-457-picatinny-rail-mount-20-moa");
gsxBuildSrc("lpVxf39", "Leupold: VX-Freedom 3-9x40 Rimfire MOA riflescope, 174181 ($399.99; 1\" tube; second focal plane; parallax set at 60 yd; 1/4 MOA clicks; 12.49\" long; 12.2 oz)", "https://www.leupold.com/vx-freedom-3-9x40-rimfire-moa-riflescope");

// ---------- parts the catalog does not hold under these names (copies of a catalog part, drawn with its shape)
gsxBuildCopy("rimfire", "muzzle", "rf-mz-maskhd", "fx-rf-rxd22ti", { brand: "Ruger and Dead Air", name: "RXD22Ti suppressor", price: 469,
  blurb: "A titanium .22 suppressor from the RXD Series that Dead Air and Ruger make together. It threads onto the 1/2-28 XRF muzzle brake in its box.",
  specs: [["Size", "5.6\" x 1.1\""], ["Weight", "5.6 oz with the brake, 4.6 oz without"], ["Material", "6AL4V titanium; nitrided 17-4 PH stainless brake"], ["Rated", ".22 LR full-auto; .17 HMR and .22 WSM semi-auto"], ["In the box", "RXD674 1/2\"-28 XRF muzzle brake"]] },
  // the suppressor planner's record, from Ruger's page (read 2026-12-21; its M10x1 thread is not a pitch the planner knows)
  { b: "Ruger and Dead Air", n: "RXD22Ti", rated: [".22 LR (full-auto)", ".22 Mag", ".17 HMR", ".22 WSM (semi-auto)", "5.7x28"],
    rate: { l: ["22lr", "22wmr", "17hmr", "57x28"], note: "Ruger's page adds that some platform and ammunition combinations may affect accuracy or damage the suppressor." },
    mounts: [{ k: "direct-thread", n: "1/2\"-28 XRF muzzle brake (RXD674, in the box)", needs: "", p: ["1/2x28"], qd: null }],
    len: 5.6, dia: 1.1, oz: 5.6, adds: null,
    said: "Caliber Rating .22 LR, .22 Mag, .17 HMR, .17 WMR, 5.7x28 (some platform and ammunition combinations may affect accuracy or damage the suppressor); Rated .22 LR (full-auto), .17 HMR, .22 WSM (semiauto); 1/2\"-28 and M10x1 muzzle threads; 5.6\" x 1.1\"; 5.6 oz with the XRF muzzle device, 4.6 oz without; 6AL4V titanium; $499 MSRP. No 'adds' figure and no minimum barrel length stated.",
    src: { t: "RXD22Ti", p: "Ruger", u: "https://ruger.com/micros/RXD/rxd22ti.html" }, alt: "with the XRF muzzle brake; 4.6 oz without it" });
// The scopes come as a card of two items, the scope and its rings, as on the lever-action builds.
gsxBuildCopy("rimfire", "optic", "rf-op-vxf39", "fx-rf-dbt416", { brand: "Vortex", name: "Diamondback Tactical 4-16x44 FFP in Pro Series 30 mm rings", price: 467.98,
  blurb: "A first-focal-plane scope with a mil reticle and 0.1-mil turrets, in Vortex's medium 30 mm Pro Series rings for a Picatinny rail. Drawn with the app's 3-9x40 scope's shape.",
  specs: [["Magnification", "4-16x"], ["Reticle", "EBR-2C MRAD, first focal plane"], ["Tube", "30 mm"], ["Clicks", "0.1 mil"], ["Travel", "25 mil elevation, 25 mil windage"], ["Parallax", "Side adjustment"], ["Eye relief", "3.80\""], ["Length", "14.1\""], ["Weight", "23.1 oz (scope)"]] });
gsxBuildCopy("rimfire", "optic", "rf-op-vxf39", "fx-rf-vxf39-or", { brand: "Leupold", name: "VX-Freedom 3-9x40 Rimfire in Open Range 1\" low rings", price: 459.98,
  blurb: "Leupold's rimfire hunting scope, its parallax set at 60 yards, in Leupold's low 1-inch rings for a Picatinny rail.",
  specs: [["Magnification", "3-9x"], ["Reticle", "Rimfire MOA, second focal plane"], ["Tube", "1\""], ["Parallax", "Set at 60 yd"], ["Clicks", "1/4 MOA"], ["Length", "12.49\""], ["Weight", "12.2 oz (scope)"]] });
// EGW's rail for the CZ 457: p.gsxMake / gsxModel keep it off other rifles (real_fit_parts.js).
gsxBuildCopy("rimfire", "rail", "rf-rl-20moa", "fx-rf-egw457", { brand: "EGW", name: "HD CZ 457 Picatinny rail, 20 MOA", price: 89.99,
  blurb: "One piece of 7075 aluminum made for the CZ 457, screwed to the receiver's factory drilled and tapped holes, canted 20 MOA nose-down.",
  specs: [["Cant", "20 MOA"], ["Length", "6.276\""], ["Height", "0.540\""], ["Weight", "4.6 oz"], ["Material", "7075 aluminum"]],
  p: { gsxMake: "CZ", gsxModel: "457", gsxMakeText: "EGW makes this rail for the CZ 457 (all models), screwed to the 457's factory drilled and tapped receiver.", gsxMakeSrc: "ptEgw457" } });

// ---------- how each rifle ships (makers' and sellers' pages above), on the base parts' shapes
gsxBuildFactory("rimfire", "ruger-1022-cf-takedown-32034", "cf1022td", {
  action: "rf-act-takedown",
  stock: ["rx-magpul-x22-backpacker", "Magpul", "Hunter X-22 Backpacker stock, textured white speckle black", "Magpul's stock for the 10/22 Takedown: a hinged compartment holds up to three spare 10-round magazines, the grip has a storage compartment, and a locking interface holds the barrel assembly to the receiver for transport."],
  barrel: ["rf-bbl-vqcarbon", "Ruger", "16.10\" carbon fiber tensioned barrel, 1/2-28 threads", "Cold-hammer-forged stainless steel tensioned in a carbon fiber sleeve with a clear satin finish, 1:16 twist, threaded 1/2-28 under a removable thread cap. A plate for RMR, RMSc and DPP-pattern red dots is mounted on the barrel.", { len: 16.1, lengthIn: 16.1 }, { tags: ["bull", "threaded", "takedown-only"] }],
  trigger: "rf-tr-bx", boltHandle: "rf-bh-factory", magazine: "rf-mag-bx1",
  rail: ["rf-rl-factory", "Ruger", "One-piece aluminum scope rail", "Ruger's factory-installed one-piece aluminum Picatinny rail on the receiver."],
  muzzle: null, optic: null, sights: null, bipod: null, sling: null
}, "Ruger's 10/22 Carbon Fiber Takedown (model 32034): a 16.10-inch stainless barrel tensioned in a carbon fiber sleeve and threaded 1/2-28 under a thread cap, which comes off the receiver with its forend; Magpul's X-22 Backpacker stock with room for three spare magazines; the BX-Trigger; no iron sights, but a one-piece scope rail on the receiver and a red-dot plate on the barrel.");
gsxBuildFactory("rimfire", "ruger-precision-rimfire", "rpr22", {
  action: ["rf-act-bolt", "Ruger", "Bolt action with Big-Gun bolt throw adjustment", "The bolt's travel adjusts from a 1-1/2-inch rimfire throw to the 3-inch throw of a short-action centerfire rifle."],
  stock: ["rf-st-chassis", "Ruger", "Glass-filled nylon chassis, Quick-Fit buttstock", "One molded glass-filled nylon chassis with an AR-pattern grip, a 45-degree reversible safety, a 15-inch free-float aluminum M-LOK handguard and a Picatinny bag rider; the buttstock adjusts for length of pull (12 to 15.5 inches) and comb height.", { gsxRpr: 1 }],
  // gsxRpr: drawn as Ruger's own chassis, butt, grip and handguard (real_rimfire_rpr.js)
  barrel: ["rf-bbl-f18bullt", "Ruger", "18\" cold-hammer-forged target barrel, 1/2-28 threads", "Cold-hammer-forged 1137 alloy steel, 1:16 twist, threaded 1/2-28 under a thread protector fitted at the factory."],
  trigger: ["rf-tr-bolt", "Ruger", "Marksman Adjustable trigger, 2.25-5 lb", "Ruger's Marksman Adjustable trigger: the pull adjusts from 2.25 to 5 pounds, with the wrench stored in the buttstock."],
  boltHandle: ["rf-bh-tacknob", "Ruger", "Oversized bolt handle", "The same oversized bolt handle as the centerfire Ruger Precision Rifle's.", { gsxRpr: 1 }],
  magazine: ["rf-mag-bx15", "Ruger", "BX-15 15-round magazine", "Ruger's 15-round 10/22 magazine. The Precision Rimfire accepts all 10/22 magazines."],
  rail: ["rf-rl-30moa", "Ruger", "30 MOA Picatinny scope base", "An anodized Picatinny base with 30 MOA of elevation built in."],
  muzzle: null, optic: null, sights: null, bipod: null, sling: null
}, "Ruger's Precision Rimfire (model 8400) in .22 LR: a bolt action in a glass-filled nylon chassis with a Quick-Fit buttstock and a 15-inch free-float M-LOK handguard, an 18-inch cold-hammer-forged barrel threaded 1/2-28, a 30 MOA Picatinny base, the Marksman Adjustable trigger, a bolt throw that adjusts from 1-1/2 to 3 inches, and it accepts all 10/22 magazines.");
gsxBuildFactory("rimfire", "cz-457-varmint-mtr", "cz457mtr", {
  action: ["rf-act-bolt", "CZ", "457 bolt action", "CZ's 457 action, made so the owner can swap barrels and calibers."],
  stock: ["rf-st-varmint", "CZ", "Turkish walnut target stock", "Oil-finished Turkish walnut with a straight comb, a large, steep grip and a beavertail forend; stippled panels on the grip and forend, a recoil pad and sling swivel studs.", { gsxFurn: ["turkwalnut"] }, { tags: ["wood", "bolt", "bull"] }],
  barrel: ["rf-bbl-f18bullt", "CZ", "20.5\" heavy match barrel, 1/2x28 threads", "Heavy-contour, cold-hammer-forged and match-grade, with a match chamber and a 1:16 twist; threaded 1/2x28 on this model.", { len: 20.5, lengthIn: 20.5 }],
  trigger: ["rf-tr-bolt", "CZ", "Fully adjustable trigger, 1.8-3.4 lb", "CZ's fully adjustable trigger, set between 1.8 and 3.4 pounds."],
  boltHandle: "rf-bh-bolt", magazine: "rf-mag-cz5",
  rail: ["rf-rl-factory", "CZ", "11 mm dovetail on the receiver", "The 457's receiver has an 11 mm dovetail for rimfire scope rings and is drilled and tapped for a rail; there are no iron sights.", { gsxDovetail: true }],
  muzzle: null, optic: null, sights: null, bipod: null, sling: null
}, "CZ's 457 Varmint MTR, threaded (02409): a 20.5-inch heavy, cold-hammer-forged match barrel with a match chamber, threaded 1/2x28; a Turkish walnut target stock; a fully adjustable trigger (1.8 to 3.4 pounds); an 11 mm dovetail and no iron sights; and a five-round magazine.");
GSX_FEAT_FIN["ruger-1022-cf-takedown-32034"] = { metal: "black", furniture: "black" };
GSX_FEAT_FIN["ruger-precision-rimfire"] = { metal: "black", furniture: "black" };
// the MTR's stock is oil-finished Turkish walnut (CZ's page; Shooting Times), lighter and warmer than the base walnut
GSX_FEAT_FIN["cz-457-varmint-mtr"] = { metal: "black", furniture: "turkwalnut" };
GSX_FEAT_FIN["mossberg-590a1-m-lok"] = { metal: "parkerized", furniture: "black" };   // Mossberg: "Barrel Finish: Parkerized"; black stock and forend
GSX_FEAT_FIN["maverick-88-security-18-5"] = { metal: "matteblue", furniture: "black" };   // Mossberg: "Finish: Blued", black synthetic stock and forend; the photo's metal is satin, not polished
GSX_FEAT_FIN["benelli-m4-tactical-pistol-grip"] = { metal: "black", furniture: "black" };   // Benelli: anodized receiver, black phosphate barrel, black synthetic stock; all black on the photo
GSX_FEAT_FIN["beretta-1301-tactical-mod-2"] = { metal: "black", furniture: "black" };   // Beretta: anodized receiver, black barrel, black synthetic stock and forend; all black on the photos
GSX_FEAT_FIN["beretta-a300-ultima-patrol"] = { metal: "black", furniture: "black" };   // the Patrol (FA0007): black receiver, barrel and furniture
GSX_FEAT_ZONES.rimfire = { furniture: ["turkwalnut"] };

// ---------- where to buy each part and rifle (src/real_buy.js), every page read 2026-12-21
Object.assign(GSX_BUY, {
  "fa:ruger-1022-cf-takedown-32034": [["Sportsman's Warehouse", "https://www.sportsmans.com/shooting-gear-gun-supplies/rifles/ruger-1022-carbon-fiber-takedown-22-long-rifle-clear-satintextured-white-speckle-black-semi-auto-rifle-161in/p/1989874", 599.99],
    ["Ruger", "https://ruger.com/products/1022CarbonFiber/specSheets/32034.html", 729, "maker"]],
  "fa:ruger-precision-rimfire": [["KYGUNCO", "https://kygunco.com/product/ruger-8400-precision-rimfire-22-lr-18-black-151", 498.99],
    ["Ruger", "https://www.ruger.com/products/precisionRimfire/specSheets/8400.html", 629, "maker"]],
  "fa:cz-457-varmint-mtr": [["Midwest Gun Works", "https://www.midwestgunworks.com/page/mgwi/prod/02409", 871.2],
    ["CZ", "https://www.czfirearms.com/en-us/products/rimfire-rifles/cz-457-series-457-varmint-mtr", 999, "maker"]],
  "fx-rf-rxd22ti": [["Sportsman's Warehouse", "https://www.sportsmans.com/shooting-gear-gun-supplies/gun-parts-accessories/gun-parts-magazines/suppressor-accessories/dead-air-rxd22ti-22-cal-rimfire-suppressor-with-12-x-28-xeno-rimfire-muzzle-brake-black-cerakote/p/1985940", 469],
    ["Ruger", "https://ruger.com/micros/RXD/rxd22ti.html", 499, "maker"]],
  "rf-mz-mustang": [["Primary Arms", "https://www.primaryarms.com/rugged-suppressors-mustang22-rimfire-suppressor", 392],
    ["Silencer Shop", "https://silencershop.com/rugged-mustang-22.html", 392]],
  "fx-rf-dbt416": [["Primary Arms", "https://www.primaryarms.com/vortex-optics-diamondback-tactical-4-16x44-ffp-rifle-scope-mrad", 399.99, "", "scope"],
    ["Sportsman's Warehouse", "https://www.sportsmans.com/hunting-gear-supplies/optics-binoculars-scopes-rangefinders/scope-rings-bases/vortex-optics-30mm-pro-series-ring-medium/p/1623811", 67.99, "", "rings"]],
  "fx-rf-egw457": [["EGW", "https://egwguns.com/hd-cz-457-picatinny-rail-mount-20-moa", 89.99]],
  "fx-rf-vxf39-or": [["Leupold", "https://www.leupold.com/vx-freedom-3-9x40-rimfire-moa-riflescope", 399.99, "", "scope"],
    ["Sportsman's Warehouse", "https://www.sportsmans.com/hunting-gear-supplies/optics-binoculars-scopes-rangefinders/scope-rings-bases/leupold-open-range-cross-slot-rings-1in-low-matte-black/p/1692437", 59.99, "", "rings"]]
});

// ---------- the builds
GSX_FEAT.push(
  { id: "cf1022td", type: "rimfire", tab: "Ruger 10/22 CF Takedown", role: "Packs in two halves, suppressed", cal: ".22 LR", plat: "rimfire", fa: "ruger-1022-cf-takedown-32034",
    title: "Ruger 10/22 Carbon Fiber Takedown, suppressed, with a red dot", gun: "Ruger 10/22 Carbon Fiber Takedown (32034) · .22 LR · 16.10\" barrel",
    blurb: "Ruger's newest 10/22 Takedown, light enough for a backpack: a SIG ROMEO5 on its rail and the titanium RXD22Ti suppressor that Ruger makes with Dead Air.",
    gunWhat: "Ruger's 10/22 Carbon Fiber Takedown weighs 3.9 pounds. Its 16.10-inch cold-hammer-forged stainless barrel is held under tension inside a carbon fiber sleeve and threaded 1/2-28 under a thread cap, and the barrel and forend come off the receiver as one piece, which the Magpul X-22 Backpacker stock holds against the receiver for transport. The stock's hinged compartment holds up to three spare 10-round magazines. It has no iron sights: a one-piece aluminum scope rail sits on the receiver, and a plate on the barrel takes RMR, RMSc and DeltaPoint Pro-pattern red dots, mounted there so they keep their zero when the rifle is put back together. The BX-Trigger breaks at 2.5 to 3 pounds, with a match bolt release and an extended magazine release.",
    gunWhen: "In a backpack on a hike or a canoe trip, behind a truck seat or at a cabin: small game, pests and plinking, with the rifle in two halves until you need it.",
    gunBox: ["Four 10-round BX-1 magazines and a thread cap on the muzzle", ["rCf", "smCf"]],
    gunLinks: [["Sportsman's Warehouse", "smCf", "$599.99"], ["Ruger", "rCf", "$729 MSRP"], ["American Rifleman: how the Takedown locks", "arTd"]],
    parts: [
      { slot: "optic", id: "gx-sig-romeo5", what: "SIG ROMEO5 on the factory rail over the receiver, on the low mount from its box: a 2 MOA red dot that switches on when the rifle moves and off when it sits still.",
        when: "A squirrel in the branches or cans on a log: a dot is faster than iron sights, and this rifle ships with none. The rail stays with the receiver when the rifle comes apart, so check zero after you put it back together; Ruger's barrel plate is for micro dots that stay on the barrel." },
      { slot: "muzzle", id: "fx-rf-rxd22ti", what: "RXD22Ti from the RXD Series that Dead Air and Ruger make together: titanium, 5.6 inches long and 5.6 ounces with the XRF muzzle brake from its box, which threads onto the barrel's 1/2-28 threads. Ruger lists it for the 10/22.",
        when: "Pests around the barn, or teaching a new shooter: it takes most of the crack out of a .22 for everyone nearby. It does not make the rifle silent, and it is an NFA item that transfers through a licensed dealer.",
        links: [["Ruger: RXD22Ti", "rRxd"]] }
    ] },
  { id: "rpr22", type: "rimfire", tab: "Ruger Precision Rimfire", role: "NRL22 Base-division match rifle", cal: ".22 LR", plat: "rimfire", fa: "ruger-precision-rimfire",
    title: "Ruger Precision Rimfire, set up for NRL22's Base division", gun: "Ruger Precision Rimfire (8400) · .22 LR · 18\" barrel",
    blurb: "A .22 bolt gun laid out like a centerfire precision rifle, with a first-focal-plane Vortex scope, a Magpul bipod and a Rugged suppressor. The rifle and scope together come in under NRL22's Base-division price cap.",
    gunWhat: "Ruger's Precision Rimfire is a .22 LR bolt action laid out like Ruger's centerfire Precision Rifle: a molded glass-filled nylon chassis with an AR-pattern grip, a 45-degree reversible safety, a 15-inch free-float aluminum handguard with M-LOK slots on all four sides, and a Quick-Fit buttstock that adjusts for length of pull (12 to 15.5 inches) and comb height. The 18-inch cold-hammer-forged 1137 alloy barrel (1:16 twist) is threaded 1/2-28 under a thread protector, a 30 MOA Picatinny base comes installed, and the Marksman Adjustable trigger sets from 2.25 to 5 pounds. Its bolt throw adjusts from a 1-1/2-inch rimfire stroke to the 3-inch stroke of a short-action centerfire rifle, and it accepts all 10/22 magazines.",
    gunWhen: "NRL22 matches, and practice for centerfire precision shooting at a fraction of the ammunition cost: the same chassis, positions and bolt stroke, with .22 LR.",
    gunBox: ["One BX-15 magazine, a thread protector, and the trigger wrench stored in the buttstock", ["rRpr", "kyRpr"]],
    gunLinks: [["KYGUNCO", "kyRpr", "$498.99"], ["Ruger", "rRpr", "$629 MSRP"], ["NRL22: 2027 rules", "nrl22Rules"]],
    parts: [
      { slot: "optic", id: "fx-rf-dbt416", what: "Vortex Diamondback Tactical 4-16x44 FFP in Vortex's medium 30 mm Pro Series rings on the 30 MOA base: the EBR-2C reticle sits in the first focal plane, so its mil marks measure the same at every magnification, and the turrets click in 0.1 mil.",
        when: "An NRL22 stage: several targets at different distances against the clock, held over in mils. Its $579.99 MSRP plus the rifle's $629 is $1,208.99, under the $1,650 limit NRL22's Base division sets on rifle and scope MSRP for 2027.",
        links: [["Vortex: Diamondback Tactical", "vxDbt"], ["Sportsman's Warehouse: Vortex rings", "smPr30"], ["NRL22: Base division", "nrl22Rules"], ["NRL22: 2027 price list", "nrl22Price"]] },
      { slot: "bipod", id: "bp-magpul", what: "Magpul Bipod for M-LOK, straight on the handguard's M-LOK slots: legs from 6.8 to 10.3 inches, with 50 degrees of tilt and 40 of pan.",
        when: "Prone stages: the rifle settles on its legs the same way every shot. NRL22's Base division allows bipods." },
      { slot: "muzzle", id: "rf-mz-mustang", what: "Rugged Mustang22 on the barrel's 1/2-28 threads: titanium and 7075 aluminum, 5.3 inches and 3.3 ounces, or 3.4 inches and 2.4 ounces in its short setup.",
        when: "A long range day: it saves the ears of everyone on the line, and NRL22's Base division allows suppressors. It is an NFA item that transfers through a licensed dealer.",
        links: [["Silencer Shop: Mustang22", "ssMustang"]] }
    ] },
  { id: "cz457mtr", type: "rimfire", tab: "CZ 457 Varmint MTR", role: "Walnut target rifle with a scope", cal: ".22 LR", plat: "rimfire", fa: "cz-457-varmint-mtr",
    title: "CZ 457 Varmint MTR with a Leupold scope on EGW's rail", gun: "CZ 457 Varmint MTR (02409) · .22 LR · 20.5\" barrel",
    blurb: "CZ's walnut match-training rifle, with EGW's 20 MOA rail made for the 457 and a Leupold rimfire scope with its parallax set for rimfire distances.",
    gunWhat: "CZ's 457 Varmint MTR is a target .22 in oil-finished Turkish walnut: a straight comb, a large, steep grip and a beavertail forend that sits flat on a bag. Its 20.5-inch heavy, cold-hammer-forged match-grade barrel has a match chamber and a 1:16 twist, and this model (02409) is threaded 1/2x28. The fully adjustable trigger sets from 1.8 to 3.4 pounds, CZ guarantees 1 MOA (15 mm groups at 50 m), and the owner can swap the barrel for another CZ 457 barrel or caliber. The receiver has an 11 mm dovetail and no iron sights, and the magazine holds five.",
    gunWhen: "Squirrels and rabbits, 50-meter target practice and club matches: a heavy rifle, about 7.5 pounds before the scope, that holds still on a bag.",
    gunBox: ["A five-round magazine", ["mgwMtr", "stMtr"]],
    gunLinks: [["Midwest Gun Works", "mgwMtr", "$871.20"], ["CZ", "czMtr", "from $999 MSRP"], ["Shooting Times review", "stMtr"]],
    parts: [
      { slot: "rail", id: "fx-rf-egw457", what: "EGW's HD rail made for the CZ 457: one piece of 7075 aluminum screwed to the receiver's factory drilled and tapped holes, canted 20 MOA nose-down.",
        when: "A .22 LR bullet drops steeply past 100 yards: the cant leaves more of the scope's elevation for those shots.",
        links: [["EGW: HD CZ 457 rail", "egw457"]] },
      { slot: "optic", id: "fx-rf-vxf39-or", tie: "rail", what: "Leupold VX-Freedom 3-9x40 Rimfire in Leupold's low 1-inch Open Range rings on the EGW rail: its parallax is set at 60 yards, where rimfire shots are taken, and it clicks in 1/4 MOA.",
        when: "A squirrel at 40 yards or a 50-meter target: 9x to see exactly where the shot will go.",
        links: [["Leupold: VX-Freedom 3-9x40 Rimfire", "lpVxf39"], ["Sportsman's Warehouse: Leupold rings", "smRings1"]] }
    ] }
);

// =====================================================================================================================
// Classic semi-automatic rifles (12-21): Springfield Armory's M1A SOCOM 16 and M1A Loaded, and Ruger's Mini-14 Ranch.
// The base app draws every classic semi-automatic on one rifle "in the M1A tradition", and its parts are M1A / M14
// parts, so the Mini-14 keeps Ruger's own parts (real_fit_parts.js, GSX_PARTS_CLASSIC).

// ---------- prices read 2026-12-21; stock is not recorded (real_buy.js)
gsxBuildFaPrice("springfield-armory-m1a-socom-16", 1786.99, "retail", "Ammunition Depot", "https://www.ammunitiondepot.com/springfield-m1a-socom-16-semi-auto-308-win-7-62-nato-16-25-10-1-black.html", "Springfield Armory M1A SOCOM 16, .308 Win / 7.62 NATO, 16.25\", 10 rounds, black (AA9626)");
gsxBuildFaPrice("springfield-armory-m1a-loaded", 1765.99, "retail", "KYGUNCO", "https://www.kygunco.com/product/springfield-armory-ma9222-m1a-walnut-stock", "Springfield Armory M1A Loaded, .308 Win, 22\", walnut stock (MA9222)");
gsxBuildFaPrice("ruger-mini-14-ranch-5817", 1099.99, "retail", "Primary Arms", "https://www.primaryarms.com/ruger-mini-14-5.56-nato-ranch-rifle-synthetic-stainless-20-round-18.5in", "Ruger Mini-14 Ranch Rifle, 5.56 NATO, 18.5\", synthetic stock, stainless, 20 rounds (5817)");
gsxBuildPrice("cl-om-sa", 163.99, "msrp", "Springfield Armory", "https://store.springfield-armory.com/Shop/pc/M1A-4th-Generation-Aluminum-Scope-Mount-p140.htm", "M1A 4th Generation Aluminum Scope Mount (MA4GENAM)");
gsxBuildPrice("fx-cl-dbt416", 467.98, "retail", "Primary Arms", "https://www.primaryarms.com/vortex-optics-diamondback-tactical-4-16x44-ffp-rifle-scope-mrad", "Vortex Diamondback Tactical 4-16x44 FFP, EBR-2C MRAD (DBK-10027) $399.99 at Primary Arms + Vortex Pro Series 30 mm rings, medium (PR30-M) $67.99 at Sportsman's Warehouse");

// ---------- sources for how each rifle ships, and for the parts
gsxBuildSrc("saSocom", "Springfield Armory: M1A SOCOM 16, AA9626 ($2,129 MSRP; .308 Win / 7.62x51mm NATO; 16.25\" six-groove carbon steel barrel, 1:11, with a shortened gas system; muzzle brake; forward scout-style Picatinny rail; XS post front sight with a tritium insert, .125 blade; ghost ring rear, .135 aperture, MOA adjustments for windage and elevation; two-stage NM-tuned trigger; black composite stock; one 10-round magazine; 8 lb 8 oz; 37.25\")", "https://www.springfield-armory.com/m1a-series-rifles/m1a-socom-16-rifles/m1a-socom-16-308-rifle/");
gsxBuildSrc("adSocom", "Ammunition Depot: Springfield M1A SOCOM 16, semi-auto, .308 Win / 7.62 NATO, 16.25\", 10+1, black ($1,786.99 when read; out of stock that day)", "https://www.ammunitiondepot.com/springfield-m1a-socom-16-semi-auto-308-win-7-62-nato-16-25-10-1-black.html");
gsxBuildSrc("cfSocom", "Classic Firearms: Springfield Armory AA9626 M1A SOCOM 16 semi-auto ($1,793.40 when read; out of stock that day)", "https://classicfirearms.com/springfield-armory-aa9626-m1a-socom-16-semi-auto");
gsxBuildSrc("saCqbSup", "The Armory Life (Springfield Armory's blog): Suppressing the M1A SOCOM 16 CQB, Jeremy Tremp, Aug 24, 2025: the muzzle threads are not standard 5/8x24; a muzzle adapter made for the rifle, held by a set screw, and an adjustable gas plug went on before the suppressor", "https://www.thearmorylife.com/suppressing-the-m1a-socom-16-cqb/");
gsxBuildSrc("saLoaded", "Springfield Armory: M1A Loaded .308, MA9222 walnut ($2,103 MSRP; MA9226 black $1,978; California- and New York-compliant versions listed; 22\" National Match medium-weight six-groove carbon steel barrel, 1:11; flash suppressor; National Match .062\" blade front sight; match-grade non-hooded .0520 rear aperture, 1/2 MOA adjustments for windage and MOA for elevation; two-stage NM-tuned trigger; one 10-round magazine; 9 lb 8 oz; 44.33\")", "https://www.springfield-armory.com/m1a-series-rifles/m1a-loaded-rifles/m1a-loaded-308-rifle/");
gsxBuildSrc("kyLoaded", "KYGUNCO: Springfield Armory MA9222 M1A, walnut stock ($1,765.99 when read; no stock status shown)", "https://www.kygunco.com/product/springfield-armory-ma9222-m1a-walnut-stock");
gsxBuildSrc("saMount", "Springfield Armory store: M1A 4th Generation Aluminum Scope Mount, MA4GENAM ($163.99; in stock when read): \"Not recommended for SOCOM & TANKER models\"; includes all mounting hardware", "https://store.springfield-armory.com/Shop/pc/M1A-4th-Generation-Aluminum-Scope-Mount-p140.htm");
gsxBuildSrc("saGuide", "The Armory Life (Springfield Armory's blog): M1A Scope Mounting Guide, Steve Horsman: the mount takes the place of the stripper clip guide and is screwed and tapped tight against the side of the receiver; with the scope off, the factory iron sights still work", "https://www.thearmorylife.com/m1a-scope-mounting-guide/");
gsxBuildSrc("rMini", "Ruger: Mini-14 Ranch Rifle, model 5817 ($1,489 suggested retail; 5.56 NATO; 18.50\" cold hammer-forged barrel, six grooves, 1:9\" RH twist, no muzzle thread listed; black synthetic stock, 13\" length of pull; matte stainless; protected blade front sight and adjustable ghost ring rear; integral scope mounts on the receiver, with scope rings in the box, and drilled and tapped for the Picatinny rail in the box; two 20-round magazines; 6.7 lb; 37.50\")", "https://ruger.com/products/mini14RanchRifle/specSheets/5817.html");
gsxBuildSrc("paMini", "Primary Arms: Ruger Mini-14 5.56 NATO Ranch Rifle, synthetic, stainless, 20 round, 18.5\" ($1,099.99 when read; out of stock that day)", "https://www.primaryarms.com/ruger-mini-14-5.56-nato-ranch-rifle-synthetic-stainless-20-round-18.5in");
gsxBuildSrc("kyMini", "KYGUNCO: Ruger 5817 Mini-14 Ranch .223/5.56 18.5\", stainless ($1,134.99 when read; \"Get Notified\": out of stock that day)", "https://www.kygunco.com/product/ruger-5817-mini-14-ranch-2235.56-18.5-stainless");

// ---------- parts the catalog does not hold under these names (copies of a catalog part, drawn with its shape)
gsxBuildCopy("classic", "optic", "cl-op-dbt", "fx-cl-dbt416", { brand: "Vortex", name: "Diamondback Tactical 4-16x44 FFP in Pro Series 30 mm rings", price: 467.98,
  blurb: "A first-focal-plane scope with a mil reticle and 0.1-mil turrets, in Vortex's medium 30 mm Pro Series rings for a Picatinny rail.",
  specs: [["Magnification", "4-16x"], ["Reticle", "EBR-2C MRAD, first focal plane"], ["Tube", "30 mm"], ["Clicks", "0.1 mil"], ["Travel", "25 mil elevation, 25 mil windage"], ["Parallax", "Side adjustment"], ["Eye relief", "3.80\""], ["Length", "14.1\""], ["Weight", "23.1 oz (scope)"]] });

// ---------- how each rifle ships (makers' and sellers' pages above), on the base parts' shapes
gsxBuildFactory("classic", "springfield-armory-m1a-socom-16", "socom16", {
  stock: ["cl-st-synthetic", "Springfield Armory", "Black composite stock", "Springfield's black composite stock for the SOCOM 16."],
  barrel: ["cl-bbl-18", "Springfield Armory", "16.25\" carbon steel barrel, 1:11", "Six-groove carbon steel with a 1:11 twist, and a shortened gas system to match the short barrel.", { len: 16.25, lengthIn: 16.25, threaded: false, gsxLawThreaded: true }],
  muzzle: ["cl-mz-goodiron", "Springfield Armory", "SOCOM 16 muzzle brake", "Springfield's own muzzle brake for the SOCOM 16. The muzzle thread under it is not the common 5/8x24."],
  handguard: ["cl-hg-ultimak", "Springfield Armory", "Forward scout-style Picatinny rail", "Springfield's rail over the barrel, ahead of the receiver: an optic there sits in the scout position."],
  magazine: "cl-mag-10",
  trigger: ["cl-tr-match", "Springfield Armory", "Two-stage trigger, NM tuned", "Springfield's two-stage trigger, tuned to National Match standards."],
  sights: ["cl-si-ghost", "Springfield Armory", "XS tritium post, .135 ghost ring rear", "An XS front post with a tritium insert (a .125-inch blade) and a .135-inch ghost ring rear aperture that adjusts in MOA for windage and elevation."],
  cheekPad: null, opticMount: null, optic: null, bipod: null, sling: null
}, "Springfield Armory's M1A SOCOM 16 (AA9626) in .308: a 16.25-inch carbon steel barrel with a 1:11 twist and a shortened gas system, Springfield's own muzzle brake, a forward scout-style Picatinny rail, an XS tritium front post with a ghost ring rear, a two-stage NM-tuned trigger, a black composite stock and one 10-round magazine.");
gsxBuildFactory("classic", "springfield-armory-m1a-loaded", "m1aloaded", {
  stock: "cl-st-walnut",
  barrel: ["cl-bbl-22", "Springfield Armory", "22\" National Match medium-weight barrel, 1:11", "Six-groove carbon steel, medium weight and National Match grade, with a 1:11 twist."],
  muzzle: "cl-mz-fs", handguard: "cl-hg-vent", magazine: "cl-mag-10",
  trigger: ["cl-tr-match", "Springfield Armory", "Two-stage trigger, NM tuned", "Springfield's two-stage trigger, tuned to National Match standards."],
  sights: ["cl-si-match", "Springfield Armory", "NM .062\" blade, non-hooded .0520 match aperture", "A National Match front blade .062 inch wide on the flash suppressor, and a match-grade, non-hooded .0520-inch rear aperture that adjusts in 1/2 MOA for windage and 1 MOA for elevation."],
  cheekPad: null, opticMount: null, optic: null, bipod: null, sling: null
}, "Springfield Armory's M1A Loaded (MA9222) in .308: a walnut stock, a 22-inch National Match medium-weight carbon steel barrel with a 1:11 twist, the flash suppressor with a National Match .062-inch front blade, a non-hooded .0520-inch match rear aperture, a two-stage NM-tuned trigger and one 10-round magazine.");
gsxBuildFactory("classic", "ruger-mini-14-ranch-5817", "mini14", {
  stock: ["cl-st-synthetic", "Ruger", "Black synthetic Ranch stock", "Ruger's black synthetic stock for the Mini-14 Ranch, with a 13-inch length of pull."],
  barrel: ["cl-bbl-18", "Ruger", "18.5\" cold-hammer-forged barrel, 1:9", "Cold hammer-forged with six grooves and a 1:9 twist. Ruger lists no muzzle thread on this model.", { len: 18.5, lengthIn: 18.5, threaded: false }],
  muzzle: null,
  handguard: ["cl-hg-vent", "Ruger", "Mini-14 handguard", "The Mini-14's own handguard over the barrel and gas block."],
  magazine: ["cl-mag-20", "Ruger", "Mini-14 20-round magazine", "Ruger's 20-round Mini-14 magazine; two come with the 5817."],
  trigger: ["cl-tr-std", "Ruger", "Mini-14 trigger group", "Ruger's own trigger group for the Mini-14."],
  sights: ["cl-si-ghost", "Ruger", "Protected blade front, adjustable ghost ring rear", "Ruger's protected blade front sight and an adjustable ghost ring rear aperture."],
  opticMount: ["cl-om-bassett", "Ruger", "Picatinny scope rail (in the box)", "Ruger's Picatinny rail, packed with the rifle, screws to the receiver's drilled and tapped holes. The receiver also has Ruger's integral scope mounts, for the rings in the box."],
  cheekPad: null, optic: null, bipod: null, sling: null
}, "Ruger's Mini-14 Ranch Rifle (model 5817) in 5.56 NATO: matte stainless with a black synthetic stock, an 18.5-inch cold-hammer-forged barrel with a 1:9 twist and no muzzle thread listed, a protected blade front sight and adjustable ghost ring rear, integral scope mounts with rings and a Picatinny rail in the box, and two 20-round magazines.");
GSX_FEAT_FIN["springfield-armory-m1a-socom-16"] = { furniture: "black" };
GSX_FEAT_FIN["springfield-armory-m1a-loaded"] = { furniture: "walnut" };
GSX_FEAT_FIN["ruger-mini-14-ranch-5817"] = { metal: "stainless", furniture: "black" };

// ---------- where to buy each part and rifle (src/real_buy.js), every page read 2026-12-21
Object.assign(GSX_BUY, {
  "fa:springfield-armory-m1a-socom-16": [["Ammunition Depot", "https://www.ammunitiondepot.com/springfield-m1a-socom-16-semi-auto-308-win-7-62-nato-16-25-10-1-black.html", 1786.99],
    ["Classic Firearms", "https://classicfirearms.com/springfield-armory-aa9626-m1a-socom-16-semi-auto", 1793.4],
    ["Springfield Armory", "https://www.springfield-armory.com/m1a-series-rifles/m1a-socom-16-rifles/m1a-socom-16-308-rifle/", 2129, "maker"]],
  "fa:springfield-armory-m1a-loaded": [["KYGUNCO", "https://www.kygunco.com/product/springfield-armory-ma9222-m1a-walnut-stock", 1765.99],
    ["Springfield Armory", "https://www.springfield-armory.com/m1a-series-rifles/m1a-loaded-rifles/m1a-loaded-308-rifle/", 2103, "maker"]],
  "fa:ruger-mini-14-ranch-5817": [["Primary Arms", "https://www.primaryarms.com/ruger-mini-14-5.56-nato-ranch-rifle-synthetic-stainless-20-round-18.5in", 1099.99],
    ["KYGUNCO", "https://www.kygunco.com/product/ruger-5817-mini-14-ranch-2235.56-18.5-stainless", 1134.99],
    ["Ruger", "https://ruger.com/products/mini14RanchRifle/specSheets/5817.html", 1489, "maker"]],
  "cl-om-sa": [["Springfield Armory", "https://store.springfield-armory.com/Shop/pc/M1A-4th-Generation-Aluminum-Scope-Mount-p140.htm", 163.99]],
  "fx-cl-dbt416": [["Primary Arms", "https://www.primaryarms.com/vortex-optics-diamondback-tactical-4-16x44-ffp-rifle-scope-mrad", 399.99, "", "scope"],
    ["Sportsman's Warehouse", "https://www.sportsmans.com/hunting-gear-supplies/optics-binoculars-scopes-rangefinders/scope-rings-bases/vortex-optics-30mm-pro-series-ring-medium/p/1623811", 67.99, "", "rings"]]
});

// ---------- the builds
GSX_FEAT.push(
  { id: "socom16", type: "classic", tab: "Springfield M1A SOCOM 16", role: "Short .308 with a dot up front", cal: ".308", plat: "classic", fa: "springfield-armory-m1a-socom-16",
    title: "Springfield M1A SOCOM 16 with a Holosun dot on its scout rail", gun: "Springfield Armory M1A SOCOM 16 (AA9626) · .308 Win · 16.25\" barrel",
    blurb: "The shortest M1A Springfield makes, with its own muzzle brake and forward Picatinny rail, and an open Holosun reflex sight out in the scout position.",
    gunWhat: "Springfield's SOCOM 16 is the M1A cut down to a 16.25-inch, six-groove carbon steel barrel with a 1:11 twist and a shortened gas system, finished with Springfield's own muzzle brake: 37.25 inches long and 8 pounds 8 ounces. A Picatinny rail sits over the barrel ahead of the receiver, in the scout position. The irons are an XS post with a tritium insert (a .125-inch blade) and a .135-inch ghost ring rear that adjusts in MOA, and the two-stage trigger is NM tuned. It wears a black composite stock and comes with one 10-round magazine. Its muzzle thread is not the common 5/8x24, so brakes and suppressor mounts made for that thread need an adapter made for this rifle.",
    gunWhen: "A truck or ranch rifle, or hogs and deer in thick cover: a full-power .308 that is short enough to carry through brush and quick to point.",
    gunBox: ["One 10-round magazine", ["saSocom", "adSocom"]],
    gunLinks: [["Ammunition Depot", "adSocom", "$1,786.99"], ["Classic Firearms", "cfSocom", "$1,793.40"], ["Springfield Armory", "saSocom", "$2,129 MSRP"], ["Springfield's blog: suppressing the SOCOM 16 CQB", "saCqbSup"]],
    parts: [
      { slot: "optic", id: "op-510c", what: "Holosun HS510C on the SOCOM 16's forward rail: an open reflex sight with a 65 MOA circle around a 2 MOA dot, a solar panel that backs up the battery and a quick-release mount.",
        when: "A hog breaking out of the brush at 40 yards: both eyes open, the dot out over the barrel and the whole field around it in view. A red dot has no fixed eye relief, so it works out on the forward rail, where a regular hunting scope would sit too far from the eye." }
    ] },
  { id: "m1aloaded", type: "classic", tab: "Springfield M1A Loaded", role: "Walnut M1A with a 4-16x scope", cal: ".308", plat: "classic", fa: "springfield-armory-m1a-loaded",
    title: "Springfield M1A Loaded in walnut, scoped on Springfield's own mount", gun: "Springfield Armory M1A Loaded (MA9222) · .308 Win · 22\" barrel",
    blurb: "The full-length walnut M1A with a National Match barrel and sights, carrying a first-focal-plane Vortex scope on Springfield's 4th Gen aluminum mount.",
    gunWhat: "Springfield's M1A Loaded is the full-size rifle in the M14's pattern: a walnut stock, a 22-inch National Match medium-weight carbon steel barrel with a 1:11 twist, and the flash suppressor with the front sight on it. The sights are match grade (a .062-inch National Match front blade and a non-hooded .0520-inch rear aperture that clicks in 1/2 MOA for windage and 1 MOA for elevation), and the two-stage trigger is NM tuned. It weighs 9 pounds 8 ounces, is 44.33 inches long, and comes with one 10-round magazine. Springfield also makes it with a black stock, and California- and New York-compliant versions.",
    gunWhen: "Long-range practice and matches with a scope, a deer or elk rifle for open country, or learning to read wind at 600 yards with a .308.",
    gunBox: ["One 10-round magazine", ["saLoaded", "kyLoaded"]],
    gunLinks: [["KYGUNCO", "kyLoaded", "$1,765.99"], ["Springfield Armory", "saLoaded", "$2,103 MSRP"]],
    parts: [
      { slot: "opticMount", id: "cl-om-sa", what: "Springfield's 4th Gen aluminum scope mount: it takes the place of the receiver's stripper clip guide, is screwed tight against the left side of the receiver, and arches over the rear sight to a Picatinny rail. All mounting hardware is in the box.",
        when: "Scoping an M1A without drilling it: the receiver has no rail, so the mount clamps to it, and with the scope off the factory iron sights still work.",
        links: [["Springfield: 4th Gen aluminum mount", "saMount"], ["Springfield's blog: M1A scope mounting guide", "saGuide"]] },
      { slot: "optic", id: "fx-cl-dbt416", tie: "opticMount", what: "Vortex Diamondback Tactical 4-16x44 FFP in Vortex's medium 30 mm Pro Series rings on the mount: the EBR-2C reticle sits in the first focal plane, so its mil marks measure the same at every magnification, and the turrets click in 0.1 mil.",
        when: "Steel at 300 to 600 yards or an elk across a canyon: dial or hold the drop in mils, and use the same marks to hold for wind.",
        links: [["Vortex: Diamondback Tactical", "vxDbt"], ["Sportsman's Warehouse: Vortex rings", "smPr30"]] }
    ] },
  { id: "mini14", type: "classic", tab: "Ruger Mini-14 Ranch", role: "Stainless ranch rifle with a dot", cal: "5.56", plat: "classic", fa: "ruger-mini-14-ranch-5817",
    title: "Ruger Mini-14 Ranch with a SIG ROMEO5 on its own rail", gun: "Ruger Mini-14 Ranch Rifle (5817) · 5.56 NATO · 18.5\" barrel",
    blurb: "Ruger's stainless ranch rifle in a black synthetic stock, with a SIG ROMEO5 red dot on the Picatinny rail that comes in its box.",
    gunWhat: "Ruger's Mini-14 Ranch Rifle is a 5.56 semi-automatic in matte stainless, with a black synthetic stock (13-inch length of pull), an 18.5-inch cold-hammer-forged barrel with six grooves and a 1:9 twist, and no muzzle thread listed. It has a protected blade front sight and an adjustable ghost ring rear, and the receiver has Ruger's integral scope mounts; scope rings and a Picatinny rail come in the box, and the receiver is drilled and tapped for the rail. It weighs 6.7 pounds, is 37.5 inches long, and comes with two 20-round magazines. Its parts are Ruger's own: M1A stocks, barrels, magazines and mounts do not fit it.",
    gunWhen: "Coyotes and other pests around livestock, a rifle behind the truck seat on a ranch, or a stainless rifle that shrugs off rain and dust.",
    gunBox: ["Two 20-round magazines, scope rings and a Picatinny rail", ["rMini", "paMini"]],
    gunLinks: [["Primary Arms", "paMini", "$1,099.99"], ["KYGUNCO", "kyMini", "$1,134.99"], ["Ruger", "rMini", "$1,489 suggested retail"]],
    parts: [
      { slot: "optic", id: "gx-sig-romeo5", what: "SIG ROMEO5 on Ruger's Picatinny rail from the box, on its own low mount: a 2 MOA red dot that switches on when the rifle moves and off when it sits still.",
        when: "A coyote trotting along a fence line at 100 yards: put the dot on it with both eyes open, quicker than lining up the ghost ring and front blade." }
    ] }
);

// =====================================================================================================================
// Over/under shotguns (12-21): Browning's Citori CXS White (sporting clays) and Citori 725 Feather (upland), and
// Stoeger's Double Defense (home defense). The base app draws every break-action gun on one boxlock over/under, and
// its parts are generic styles; the fit rules (real_fit_parts.js, GSX_PARTS_BREAK) keep Browning's two choke systems
// apart (Invector-Plus on the CXS, Invector-DS on the 725) and the Double Defense on its own barrels, fixed chokes and
// furniture. Extended tubes are drawn in their makers' finishes and the drawn parts take the build's names (hooks.py).

// ---------- prices read 2026-12-21; stock is not recorded (real_buy.js)
gsxBuildFaPrice("browning-citori-cxs", 2679.99, "retail", "Midwest Gun Works", "https://www.midwestgunworks.com/page/mgwi/prod/018148303", "Browning Citori CXS White, 12 ga, 3\", 30\" vent rib, blued / walnut (018148303)");
gsxBuildFaPrice("browning-citori-725-feather", 2649.99, "retail", "Midwest Gun Works", "https://www.midwestgunworks.com/page/mgwi/prod/0182093004", "Browning Citori 725 Feather, Grade II/III, 12 ga, 3\", 28\" barrels (0182093004)");
gsxBuildFaPrice("stoeger-double-defense-over-under", 599, "retail", "Bud's Gun Shop", "https://www.budsgunshop.com/product_info.php/products_id/411549357", "Stoeger Double Defense over/under, 12 ga, 20\", matte black (31089)");
gsxBuildPrice("fx-ba-midas-sklm", 80.5, "retail", "KYGUNCO", "https://kygunco.com/product/browning-1130193-invectorplus-midas-12ga-skeet-ext-ss-black", "Browning Midas Grade extended Invector-Plus 12 ga tubes: Skeet (1130193) $40.25 + Light Modified (1130133) $40.25 at KYGUNCO");
gsxBuildPrice("fx-ba-dsx-sklm", 92, "retail", "KYGUNCO", "https://kygunco.com/product/browning-1134293-invectords-12ga-skeet-extended-ss-chrome", "Browning extended Invector-DS 12 ga tubes, chrome: Skeet (1134293) $46 + Light Modified (1134233) $46 at KYGUNCO");
gsxBuildPrice("fx-ba-ff3-8", 240.99, "retail", "Palmetto State Armory", "https://palmettostatearmory.com/burris-fastfire-3-1x21x15mm-red-dot-sight-w-picatinny-mount-8-moa-dot-300236.html", "Burris FastFire 3, 8 MOA dot, with Picatinny mount (300236)");

// ---------- sources for how each gun ships, and for the parts
gsxBuildSrc("brCxs", "Browning: Citori CXS White, 12 ga, 30\" (018148303; $3,069.99 MSRP; current production): silver nitride steel receiver; Total Barrel Dynamics: back-bored barrels with lengthened Vector Pro forcing cones and Invector-Plus chokes; wide floating rib, 3/8\" to 1/2\", ivory front bead and mid-bead; gold-plated three-position trigger with one trigger shoe; Grade III/IV black walnut with a palm swell, gloss finish; Inflex 2 recoil pad, large; three extended Midas Grade tubes (Full, Modified, Improved Cylinder) and a wrench; 3\" chambers; 8 lb 2 oz; 47 1/2\"; 14 3/4\" length of pull; drop 1 1/2\" at comb, 2 1/4\" at heel", "https://www.browning.com/products/firearms/shotguns/citori/citori-cxs-white.html");
gsxBuildSrc("mgwCxs", "Midwest Gun Works: Browning Citori CXS White 12ga, 3\" 30\" VR, blued / walnut, 018148303 ($2,679.99 when read; sold out that day)", "https://www.midwestgunworks.com/page/mgwi/prod/018148303");
gsxBuildSrc("stgCxs", "Shooting Times: Review: Browning Citori CXS Over/Under, Steve Gash, Sept 10, 2018: a restrained Schnabel forearm with a Deeley-type latch; a slight palm swell on the right of the pistol grip; an inertia trigger; the rib is flat and ventilated, 0.502\" wide over the chambers and 0.392\" near the muzzles", "https://www.shootingtimes.com/editorial/review-browning-citori-cxs-over-under/172659");
gsxBuildSrc("br725", "Browning: Citori 725 Feather, 12 ga, 28\" (0182093004; $3,319.99 MSRP; current production): aluminum alloy receiver with a steel breech face and hinge pin, satin nickel, accented engraving; polished blued steel barrels with chrome-plated chambers, back-bored, Vector Pro lengthened forcing cones; 1/4\" rib, ivory bead front sight; Fire Lite mechanical trigger, gold plated; Grade II/III black walnut, gloss oil finish, cut 20 LPI checkering; Inflex 2 recoil pad, large; Invector-DS flush tubes (Full, Modified, Improved Cylinder) and a T-wrench; 3\" chambers; 6 lb 9 oz; 45 3/4\"; 14 1/4\" length of pull; drop 1 5/8\" at comb, 2 1/2\" at heel", "https://www.browning.com/products/firearms/shotguns/citori-725/citori-725-feather.html");
gsxBuildSrc("mgw725", "Midwest Gun Works: Browning Citori 725 Feather GRII/III 12ga. 3\", 28\" barrels, 0182093004 ($2,649.99 when read; in stock)", "https://www.midwestgunworks.com/page/mgwi/prod/0182093004");
gsxBuildSrc("psa725", "Palmetto State Armory: Browning Citori 725 Feather 28\" 12 gauge, 182093004 ($3,175.99 when read; in stock online)", "https://palmettostatearmory.com/browning-citori-725-feather-28-12-gauge-shotgun-3-over-under-182093004.html");
gsxBuildSrc("ah725", "American Hunter: Browning Citori 725 Feather, Phil Bourjaily, Dec 17, 2013: an alloy receiver with a steel hinge pin and a steel plate reinforcing the breech face; a pistol-gripped stock and a Schnabel fore-end; the Fire Lite trigger is mechanical, 4 lb pulls", "https://www.americanhunter.org/content/browning-citori-725-feather");
gsxBuildSrc("stDd", "Stoeger: Double Defense over/under, item 31089 ($649 MSRP): 12 ga; 20\" blued barrels; fixed IC and IC chokes; 2 3/4\" and 3\" chambers; two Picatinny rails for sighting aids and optics, the bottom rail factory-installed and also for accessories; optic ready, drilled and tapped (optic not included); fiber-optic front sight; black synthetic stock, 14 1/2\" length of pull; single trigger; tang-mounted automatic safety; 7.1 lb; 36.5\"", "https://stoegerindustries.com/node/195");
gsxBuildSrc("budsDd", "Bud's Gun Shop: Stoeger Double Defense Over Under 12 Gauge Matte Black, SKU 31089 ($599.00 when read; green fiber-optic front sight; its stores showed out of stock)", "https://www.budsgunshop.com/product_info.php/products_id/411549357");
gsxBuildSrc("schDd", "Scheels: Stoeger Double Defense 12 Gauge Over-Under, 37084-31089 ($599.99 when read; no stock status shown)", "https://scheels.com/p/03708431089/");
gsxBuildSrc("brCkFaq", "Browning: Shotgun choke tubes FAQ: none of the choke tube systems produced by Browning are interchangeable; Invector-DS tubes only fit Browning shotguns with Invector-DS marked on the barrel(s)", "https://www.browning.com/support/faq/shotgun-choke-tubes.html");
gsxBuildSrc("brMidas", "Browning: 12 Gauge Midas Grade Extended Invector-Plus choke tubes: \"Fits 12 gauge Invector-Plus choke system ONLY\", not for Standard Invector or Invector-DS barrels; stainless steel with a black oxide finish and a laser-etched gold band; the flat choke tube wrench does not fit them", "https://www.browning.com/products/shooting-accessories/choke-tubes/invector-plus/12-gauge-midas-grade-extended-invector-plus-choke-tubes.html");
gsxBuildSrc("kyMidSk", "KYGUNCO: Browning Invector-Plus Midas 12 ga Skeet, extended, black, 1130193 ($40.25 when read; \"Selling fast\")", "https://kygunco.com/product/browning-1130193-invectorplus-midas-12ga-skeet-ext-ss-black");
gsxBuildSrc("kyMidLm", "KYGUNCO: Browning Invector-Plus Midas 12 ga Light Modified, extended, black, 1130133 ($40.25 when read; \"Almost gone\")", "https://kygunco.com/product/browning-1130133-invectorplus-midas-12ga-light-modified-ext-ss-blk");
gsxBuildSrc("brDsx", "Browning: 12 Gauge Extended Invector-DS choke tubes ($79.99 MSRP each, Skeet to Full): for Browning shotguns with Invector-DS barrels only, not for barrels marked Invector-Plus or Standard Invector; each tube extends beyond the end of the barrel for easy removal", "https://browning.com/products/shooting-accessories/choke-tubes/invector-ds/12-gauge-extended-invector-ds-choke-tubes.html");
gsxBuildSrc("kyDsSk", "KYGUNCO: Browning Invector-DS 12 ga Skeet, extended, stainless chrome, 1134293 ($46 when read; in stock)", "https://kygunco.com/product/browning-1134293-invectords-12ga-skeet-extended-ss-chrome");
gsxBuildSrc("kyDsLm", "KYGUNCO: Browning Invector-DS 12 ga Light Modified, extended, 1134233 ($46 when read; \"Almost gone\")", "https://www.kygunco.com/product/browning-firearms-1134233-invector-ds-choke-12-lmod-ext");
gsxBuildSrc("brFf3", "Burris: FastFire 3 (300234 with a 3 MOA dot, 300236 with an 8 MOA dot; $288 MSRP each), with a detachable Picatinny mount in the box: automatic brightness and 3 manual settings; shuts off after 8 hours; CR1632 battery changed from the top; 1.5 oz; Burris says the 8 MOA dot suits close range and handguns and shotguns, the 3 MOA finer aiming", "https://burrisoptics.com/node/153");
gsxBuildSrc("psaFf3", "Palmetto State Armory: Burris FastFire 3 1x21x15mm red dot with Picatinny mount, 8 MOA dot, 300236 ($240.99 when read; in stock online)", "https://palmettostatearmory.com/burris-fastfire-3-1x21x15mm-red-dot-sight-w-picatinny-mount-8-moa-dot-300236.html");

// ---------- parts the catalog does not hold under these names (copies of a catalog part, drawn with its shape)
gsxBuildCopy("breakaction", "chokes", "ou-ck-carlson", "fx-ba-midas-sklm", { brand: "Browning", name: "Midas Grade extended Invector-Plus tubes, Skeet and Light Modified", price: 80.5,
  blurb: "Two extended Midas Grade tubes for Browning's Invector-Plus barrels: black-oxide stainless steel with a laser-etched gold band.",
  p: { style: "midas", gsxCk: "plus", gsxCkNames: ["Skeet", "Light Modified"] },
  specs: [["System", "Browning Invector-Plus, 12 gauge only"], ["Constrictions", "Skeet, Light Modified"], ["Finish", "Black oxide, gold band"], ["Wrench", "Not the flat choke tube wrench"]] });
gsxBuildCopy("breakaction", "chokes", "ou-ck-briley", "fx-ba-dsx-sklm", { brand: "Browning", name: "Extended Invector-DS tubes, Skeet and Light Modified", price: 92,
  blurb: "Two chrome extended tubes for Browning's Invector-DS barrels; they reach past the muzzles so they come out easily.",
  p: { style: "dsx", gsxCk: "ds", gsxCkNames: ["Skeet", "Light Modified"] },
  specs: [["System", "Browning Invector-DS, 12 gauge only"], ["Constrictions", "Skeet, Light Modified"], ["Finish", "Stainless steel, chrome"]] });
gsxBuildCopy("breakaction", "optic", "gx-burris-ff3", "fx-ba-ff3-8", { name: "FastFire 3, 8 MOA, with Picatinny mount", price: 240.99,
  blurb: "Burris's open reflex sight with an 8 MOA dot, on the detachable Picatinny mount that comes with it.",
  p: { gsxPic: true },
  specs: [["Dot", "8 MOA"], ["Mount", "Detachable Picatinny, in the box"], ["Brightness", "Automatic, or 3 manual settings"], ["Battery", "CR1632, changed from the top"], ["Shut-off", "After 8 hours"], ["Weight", "1.5 oz"]] });

// ---------- how each gun ships (makers' pages and reviews above), on the base parts' shapes
gsxBuildFactory("breakaction", "browning-citori-cxs", "cxs", {
  action: "ou-act-closed",
  barrels: ["ou-bbl-30", "Browning", "30\" back-bored barrels, wide floating rib", "Browning's Total Barrel Dynamics: back-bored barrels with lengthened Vector Pro forcing cones and Invector-Plus choke threads, under a wide floating rib (3/8 to 1/2 inch).", { sport: false }],
  chokes: ["ou-ck-carlson", "Browning", "Midas Grade extended tubes: Full, Modified, Improved Cylinder", "Three extended Midas Grade Invector-Plus tubes come with the gun, with a wrench.", { style: "midas", gsxCk: "plus" }],
  trigger: ["ou-tr-adjgold", "Browning", "Gold-plated three-position trigger", "One gold-plated trigger shoe that sets in three positions.", { gsxTrig: "Browning's gold-plated trigger: one shoe that sets in three positions for the reach to it, on an inertia trigger that shifts to the second barrel on the first shot's recoil." }],
  stock: ["ou-st-pistol", "Browning", "Grade III/IV black walnut stock, palm swell", "Browning's Grade III/IV black walnut stock with a gloss finish and a palm swell on the right of the pistol grip; a 14 3/4-inch length of pull."],
  forend: ["ou-fe-schnabel", "Browning", "Black walnut Schnabel forearm", "The CXS forearm, with a restrained Schnabel at its tip and the latch in its center."],
  recoilPad: ["ou-pad-decel", "Browning", "Inflex 2 recoil pad, large", "Browning's Inflex 2 recoil pad, in the large size.", { style: "solid" }],
  sights: ["ou-si-mid", "Browning", "Ivory front bead and mid-bead", "An ivory bead at the muzzle end of the rib and a mid-bead halfway along it."],
  optic: null, shellCarrier: null
}, "Browning's Citori CXS White (018148303), 12 gauge with 3-inch chambers: a silver nitride receiver, 30-inch back-bored barrels with Vector Pro forcing cones and Invector-Plus chokes, a wide floating rib with an ivory front bead and mid-bead, a gold-plated three-position trigger, Grade III/IV black walnut with a palm swell and an Inflex 2 pad, and three extended Midas Grade tubes (Full, Modified, Improved Cylinder).");
gsxBuildFactory("breakaction", "browning-citori-725-feather", "725f", {
  action: "ou-act-closed",
  barrels: ["ou-bbl-28", "Browning", "28\" polished blued barrels, chrome-plated chambers", "Back-bored steel barrels with chrome-plated chambers, Vector Pro lengthened forcing cones and Invector-DS choke threads, under a 1/4-inch rib."],
  chokes: ["ou-ck-flush", "Browning", "Invector-DS flush tubes: Full, Modified, Improved Cylinder", "Three flush Invector-DS tubes and a T-wrench come with the gun.", { gsxCk: "ds" }],
  trigger: ["ou-tr-sst", "Browning", "Fire Lite mechanical trigger, gold plated", "Browning's Fire Lite single trigger with a gold-plated blade.", { blade: "gold", gsxTrig: "Browning's Fire Lite trigger with a gold-plated blade: it is mechanical, so it shifts to the second barrel without needing the first shot's recoil." }],
  stock: ["ou-st-pistol", "Browning", "Grade II/III black walnut stock", "Browning's Grade II/III black walnut stock with a pistol grip, a gloss oil finish and cut checkering at 20 lines per inch; a 14 1/4-inch length of pull."],
  forend: ["ou-fe-schnabel", "Browning", "Black walnut Schnabel forearm", "The 725's checkered walnut forearm, with a Schnabel tip."],
  recoilPad: ["ou-pad-decel", "Browning", "Inflex 2 recoil pad, large", "Browning's Inflex 2 recoil pad, in the large size.", { style: "solid" }],
  sights: ["ou-si-mid", "Browning", "Ivory front bead", "An ivory bead at the muzzle end of the rib.", { mid: false }],
  optic: null, shellCarrier: null
}, "Browning's Citori 725 Feather (0182093004), 12 gauge with 3-inch chambers: an aluminum alloy receiver with a steel breech face and hinge pin, 28-inch polished blued barrels with chrome-plated chambers, Vector Pro forcing cones and Invector-DS chokes, a 1/4-inch rib with an ivory bead, the gold-plated Fire Lite mechanical trigger, Grade II/III black walnut with an Inflex 2 pad, and three flush Invector-DS tubes (Full, Modified, Improved Cylinder); 6 pounds 9 ounces.");
gsxBuildFactory("breakaction", "stoeger-double-defense-over-under", "ddou", {
  action: "ou-act-closed",
  barrels: ["ou-bbl-26", "Stoeger", "20\" blued barrels", "Stoeger's 20-inch blued barrels, chambered for 2 3/4- and 3-inch shells, with fixed Improved Cylinder chokes.", { len: 20, lengthIn: 20, sport: false }],
  chokes: ["ou-ck-flush", "Stoeger", "Fixed Improved Cylinder chokes, both barrels", "Bored into the barrels at the factory: there are no tubes to change.", { style: "fixed", gsxFixed: true, gsxCkNames: ["Improved Cylinder", "Improved Cylinder"] }, { price: 0 }],
  trigger: ["ou-tr-sst", "Stoeger", "Single trigger", "Stoeger's single trigger.", { gsxTrig: "Stoeger's single trigger: it fires one barrel, then the other." }],
  stock: ["ou-st-synth", "Stoeger", "Black synthetic stock", "Stoeger's black synthetic stock, with a 14 1/2-inch length of pull."],
  forend: ["ou-fe-round", "Stoeger", "Black synthetic forend", "Stoeger's black synthetic forend."],
  recoilPad: ["ou-pad-decel", "Stoeger", "Butt pad", "The pad on Stoeger's synthetic stock.", { style: "solid" }],
  sights: ["ou-si-hiviz", "Stoeger", "Green fiber-optic front sight", "A green fiber-optic front sight."],
  optic: null, shellCarrier: null
}, "Stoeger's Double Defense over/under (31089), 12 gauge with 3-inch chambers: 20-inch blued barrels with fixed Improved Cylinder chokes, two Picatinny rails for optics and accessories, a green fiber-optic front sight, a single trigger, a tang-mounted automatic safety and a black synthetic stock; optic ready, drilled and tapped (optic not included).");
GSX_FEAT_FIN["browning-citori-cxs"] = { receiver: "nickel", metal: "blued", furniture: "walnut" };
GSX_FEAT_FIN["browning-citori-725-feather"] = { receiver: "nickel", metal: "blued", furniture: "walnut" };
GSX_FEAT_FIN["stoeger-double-defense-over-under"] = { receiver: "matteblue", metal: "matteblue", furniture: "black" };

// ---------- where to buy each part and gun (src/real_buy.js), every page read 2026-12-21
Object.assign(GSX_BUY, {
  "fa:browning-citori-cxs": [["Midwest Gun Works", "https://www.midwestgunworks.com/page/mgwi/prod/018148303", 2679.99],
    ["Browning", "https://www.browning.com/products/firearms/shotguns/citori/citori-cxs-white.html", 3069.99, "maker"]],
  "fa:browning-citori-725-feather": [["Midwest Gun Works", "https://www.midwestgunworks.com/page/mgwi/prod/0182093004", 2649.99],
    ["Palmetto State Armory", "https://palmettostatearmory.com/browning-citori-725-feather-28-12-gauge-shotgun-3-over-under-182093004.html", 3175.99],
    ["Browning", "https://www.browning.com/products/firearms/shotguns/citori-725/citori-725-feather.html", 3319.99, "maker"]],
  "fa:stoeger-double-defense-over-under": [["Bud's Gun Shop", "https://www.budsgunshop.com/product_info.php/products_id/411549357", 599],
    ["Scheels", "https://scheels.com/p/03708431089/", 599.99],
    ["Stoeger", "https://stoegerindustries.com/node/195", 649, "maker"]],
  "fx-ba-midas-sklm": [["KYGUNCO", "https://kygunco.com/product/browning-1130193-invectorplus-midas-12ga-skeet-ext-ss-black", 40.25, "", "Skeet"],
    ["KYGUNCO", "https://kygunco.com/product/browning-1130133-invectorplus-midas-12ga-light-modified-ext-ss-blk", 40.25, "", "Light Modified"]],
  "fx-ba-dsx-sklm": [["KYGUNCO", "https://kygunco.com/product/browning-1134293-invectords-12ga-skeet-extended-ss-chrome", 46, "", "Skeet"],
    ["KYGUNCO", "https://www.kygunco.com/product/browning-firearms-1134233-invector-ds-choke-12-lmod-ext", 46, "", "Light Modified"]],
  "fx-ba-ff3-8": [["Palmetto State Armory", "https://palmettostatearmory.com/burris-fastfire-3-1x21x15mm-red-dot-sight-w-picatinny-mount-8-moa-dot-300236.html", 240.99],
    ["Burris", "https://burrisoptics.com/node/153", 288, "maker"]]
});

// ---------- the builds
GSX_FEAT.push(
  { id: "citoricxs", type: "ou", tab: "Browning Citori CXS", role: "Sporting clays gun with five chokes", cal: "12 GA", plat: "breakaction", fa: "browning-citori-cxs",
    title: "Browning Citori CXS White with five Midas Grade chokes", gun: "Browning Citori CXS White (018148303) · 12 gauge · 30\" barrels",
    blurb: "Browning's sporting clays Citori: back-bored 30-inch barrels under a wide floating rib, with two more Midas Grade tubes so it carries five chokes from Skeet to Full.",
    gunWhat: "Browning's Citori CXS White is a sporting clays over/under with a silver nitride steel receiver and 30-inch barrels built on Browning's Total Barrel Dynamics: back-bored, with lengthened Vector Pro forcing cones and Invector-Plus choke threads. A wide floating rib (3/8 to 1/2 inch) carries an ivory front bead and a mid-bead, and the gold-plated trigger shoe sets in three positions. The Grade III/IV black walnut stock has a palm swell on the grip, a gloss finish and an Inflex 2 recoil pad, with a 14 3/4-inch length of pull, and the forearm ends in a restrained Schnabel. It weighs 8 pounds 2 ounces, is 47 1/2 inches long, has 3-inch chambers, and comes with three extended Midas Grade tubes (Full, Modified, Improved Cylinder) and a wrench.",
    gunWhen: "A round of sporting clays, where every station throws something different: crossers, rabbits, springing teal and incomers, some close and some far. The long, heavier barrels keep the swing moving through the shot.",
    gunBox: ["Three extended Midas Grade tubes (Full, Modified, Improved Cylinder) and a wrench", ["brCxs", "mgwCxs"]],
    gunLinks: [["Midwest Gun Works", "mgwCxs", "$2,679.99"], ["Browning", "brCxs", "$3,069.99 MSRP"], ["Shooting Times: Citori CXS review", "stgCxs"], ["Browning: choke tube systems", "brCkFaq"]],
    parts: [
      { slot: "chokes", id: "fx-ba-midas-sklm", what: "Two more Browning Midas Grade extended tubes for Invector-Plus, Skeet and Light Modified, in black-oxide stainless steel with a laser-etched gold band. With the Full, Modified and Improved Cylinder from the box, the gun carries five constrictions from Skeet to Full. Browning's flat choke wrench doesn't fit them.",
        when: "A station with a close incomer and a longer crosser: Skeet in the barrel that fires first for the near target, Light Modified in the other for the far one. They fit only Invector-Plus barrels like the CXS's, not a 725's Invector-DS.",
        links: [["KYGUNCO: Midas Grade Skeet", "kyMidSk"], ["KYGUNCO: Midas Grade Light Modified", "kyMidLm"], ["Browning: Midas Grade extended tubes", "brMidas"]] }
    ] },
  { id: "citori725f", type: "ou", tab: "Browning Citori 725 Feather", role: "Light upland gun with open chokes", cal: "12 GA", plat: "breakaction", fa: "browning-citori-725-feather",
    title: "Browning Citori 725 Feather with extended Skeet and Light Modified tubes", gun: "Browning Citori 725 Feather (0182093004) · 12 gauge · 28\" barrels",
    blurb: "The light 725: an alloy receiver brings this 12 gauge down to 6 pounds 9 ounces for carrying all day, with extended Invector-DS tubes for close-flushing birds.",
    gunWhat: "The Citori 725 Feather is the light version of Browning's 725: its receiver is aluminum alloy, with a steel breech face and hinge pin, in satin nickel with accented engraving, which brings a 12 gauge with 28-inch barrels down to 6 pounds 9 ounces. The polished blued barrels have chrome-plated chambers, back-boring, Vector Pro lengthened forcing cones and Invector-DS choke threads, under a 1/4-inch rib with an ivory bead. The gold-plated Fire Lite trigger is mechanical, and the Grade II/III black walnut stock has a pistol grip, a gloss oil finish, cut checkering at 20 lines per inch and an Inflex 2 pad, with a 14 1/4-inch length of pull, and a Schnabel forearm. It is 45 3/4 inches long, has 3-inch chambers, and comes with three flush Invector-DS tubes (Full, Modified, Improved Cylinder) and a T-wrench.",
    gunWhen: "Walking up pheasants, grouse or quail all day: a light gun is easy to carry for miles and quick to the shoulder when a bird flushes.",
    gunBox: ["Three flush Invector-DS tubes (Full, Modified, Improved Cylinder) and a T-wrench", ["br725", "mgw725"]],
    gunLinks: [["Midwest Gun Works", "mgw725", "$2,649.99"], ["Palmetto State Armory", "psa725", "$3,175.99"], ["Browning", "br725", "$3,319.99 MSRP"], ["American Hunter: 725 Feather review", "ah725"]],
    parts: [
      { slot: "chokes", id: "fx-ba-dsx-sklm", what: "Browning's extended Invector-DS tubes in chrome, Skeet and Light Modified, in place of the flush tubes from the box. Each reaches past the muzzle, so it comes out easily, and they fit only Browning barrels made for Invector-DS.",
        when: "Grouse or quail flushing close in thick cover: Skeet in the barrel that fires first for the near bird, Light Modified for the second shot as it gets farther away. The CXS's Invector-Plus tubes don't fit the 725, and these don't fit the CXS.",
        links: [["KYGUNCO: Invector-DS Skeet, extended", "kyDsSk"], ["KYGUNCO: Invector-DS Light Modified, extended", "kyDsLm"], ["Browning: extended Invector-DS tubes", "brDsx"]] }
    ] },
  { id: "ddou", type: "ou", tab: "Stoeger Double Defense", role: "20-inch O/U for the house, with a dot", cal: "12 GA", plat: "breakaction", fa: "stoeger-double-defense-over-under",
    title: "Stoeger Double Defense with a Burris FastFire 3 on its rail", gun: "Stoeger Double Defense over/under (31089) · 12 gauge · 20\" barrels",
    blurb: "A short black over/under made for the house: fixed Improved Cylinder chokes, a green fiber-optic front sight, two Picatinny rails and an 8 MOA Burris dot on top.",
    gunWhat: "Stoeger's Double Defense is an over/under built for home defense rather than birds: 20-inch blued barrels with fixed Improved Cylinder chokes in both, chambered for 2 3/4- and 3-inch shells, a single trigger and a tang-mounted automatic safety, a green fiber-optic front sight and a black synthetic stock with a 14 1/2-inch length of pull. Stoeger fits two Picatinny rails for sighting aids and optics; the bottom one, under the barrels, also takes accessories such as a light. It weighs 7.1 pounds and is 36.5 inches long. Stoeger lists it as optic ready, drilled and tapped, with no optic included.",
    gunWhen: "The house, not the field: a short shotgun with two shots ready and nothing to work between them, open chokes for short distances, and a big dot that is quick to see in dim light.",
    gunBox: ["Two Picatinny rails; no optic", ["stDd", "budsDd"]],
    gunLinks: [["Bud's Gun Shop", "budsDd", "$599.00"], ["Scheels", "schDd", "$599.99"], ["Stoeger", "stDd", "$649 MSRP"]],
    parts: [
      { slot: "optic", id: "fx-ba-ff3-8", what: "Burris FastFire 3 with the 8 MOA dot, on its detachable Picatinny mount on Stoeger's top rail: an open reflex sight that sets its own brightness (or takes one of 3 manual settings), shuts itself off after 8 hours and takes a CR1632 battery from the top.",
        when: "A dark hallway at night: both eyes open, the big dot on the target and the room around it in view. Burris suggests the 8 MOA dot for close range and shotguns, and the 3 MOA one for finer aiming.",
        links: [["Palmetto State Armory: FastFire 3, 8 MOA", "psaFf3"], ["Burris: FastFire 3", "brFf3"]] }
    ] }
);

// ==========================================================================
// More 1911-pattern pistols (12-21): Staccato's P (a 2011 for duty and matches), Dan Wesson's Kodiak (a long-slide
// 10mm for the woods) and Kimber's KDS9c (a double-stack carry pistol). The 1911 platform's optic systems
// (real_fit_1911.js) already hold each slide's cut and the plates made for it; these builds use those plates.
// Prices on the 1911 slide optics below are retailers' prices for the same sights everywhere in the app.

// ---------- prices read 2026-12-21; stock is not recorded (real_buy.js)
gsxBuildFaPrice("staccato-p", 2499, "msrp", "Staccato", "https://staccato2011.com/products/staccato-p", "Staccato P, optic ready, standard sights (starting at $2,499.00 on Staccato's store)", "2026-12-21");
gsxBuildFaPrice("dan-wesson-kodiak", 3099, "retail", "Primary Arms", "https://www.primaryarms.com/cz-usa-dan-wesson-kodiak-black-10mm-optic-ready-1911-pistol-8rd-6-bull-barrel", "Dan Wesson Kodiak optic ready 10mm 1911, 6\", grey, 2x 8rd mags (01792)", "2026-12-21");
gsxBuildFaPrice("kimber-kds9c-black", 1093.99, "retail", "KYGUNCO", "https://www.kygunco.com/product/kimber-3100010-kds9c-9mm-4-15rd-or-black", "Kimber KDS9c 9mm 4\" 15rd optic ready, black (3100010)", "2026-12-21");
gsxBuildPrice("gx-trij-sro", 629.99, "retail", "Primary Arms", "https://www.primaryarms.com/trijicon-sro-sight-adjustable-led-2.5-moa-red-dot", "Trijicon SRO pistol red dot sight, 2.5 MOA (SRO2-C-2500002)", "2026-12-21");
gsxBuildPrice("gx-leu-dpp", 449.99, "retail", "Palmetto State Armory", "https://palmettostatearmory.com/leupold-deltapoint-pro-reflex-sight-119688.html", "Leupold DeltaPoint Pro reflex sight, 2.5 MOA dot (119688)", "2026-12-21");
gsxBuildPrice("gx-holo-507k", 260.47, "retail", "Primary Arms", "https://www.primaryarms.com/holosun-hs507k-x2-compact-pistol-red-dot-sight-2-moa", "Holosun 507K X2 compact pistol red dot sight, multi-reticle (HS507K-X2)", "2026-12-21");

// ---------- sources for how each pistol ships, and for the parts
gsxBuildSrc("stcPx", "Staccato: Staccato P, Optic Ready with standard sights (starting at $2,499.00 when read 12-21): 4.4\" bull barrel, stainless or DLC; 17+1 or 20+1, comes with 2 x 17-round magazines; 4140 steel frame; 33 oz (steel); 8.1\" long, 1.3\" wide at the grip; Tac Texture grip; 4 to 4.5 lb trigger; tool-less Dawson Precision recoil system; free optic mounting", "https://staccato2011.com/products/staccato-p");
gsxBuildSrc("arStcPx", "American Rifleman: Review: Staccato 2011 P Optic Ready, Andrew Butts, April 30, 2022: the fixed rear sight is mounted in its own plate on the slide, and the plate and rear sight come off for slide-mounted optics, with adapter plates from Dawson Precision and CHPWS sold through Staccato; a steel upper frame machined from billet with a 1913 accessory rail and a polymer grip section screwed to it; 4.4\" bull barrel, 1:16 twist, no removable bushing; ambidextrous safety with extended levers; 33 oz", "https://www.americanrifleman.org/content/review-staccato-2011-p-optic-ready/");
gsxBuildSrc("paSro", "Primary Arms: Trijicon SRO pistol red dot sight, 2.5 MOA (SRO2-C-2500002), $629.99 when read 12-21 (in stock): top-loading CR2032 battery, 3 years at setting 4; 1.6 oz; the RMR's mounting footprint; toolless windage and elevation, 1 MOA per click; forged 7075-T6 aluminum", "https://www.primaryarms.com/trijicon-sro-sight-adjustable-led-2.5-moa-red-dot");
gsxBuildSrc("stcKitRmrX", "Staccato: Dawson Precision Patented DPO Trijicon RMR / RMRHD / SRO Eco Mounting Kit, $129.95 (sold out when read 12-21): a Trijicon adapter plate with a black rear sight, .400\" tall with a .135\" notch, and screws; for the Staccato CS, C, C2, P, XC and XL (V2 and V3), not the HD C3.6, C4X, P4 or P4.5; it will not co-witness with Staccato's older Carry Height front sights", "https://staccato2011.com/products/dawson-precision-patented-dpo-trijicon-rmr-rmrhd-sro-eco-mounting-kit");
gsxBuildSrc("mgwStcKit", "Midwest Gun Works: Staccato 2011 Dawson Precision Trijicon RMR / SRO Mounting Kit, 225-03050032-SP, $129.95 (sold out when read 12-21): an aluminum plate with the RMR footprint and a .400\" x .135\" notch black rear sight; Staccato CS, C2, C, P, XL, XC", "https://www.midwestgunworks.com/page/mgwi/prod/225-03050032-sp");
gsxBuildSrc("pa6390Stc", "Primary Arms: Safariland 6390RDS ALS Mid-Ride Level I duty holster for the STI Staccato P 4.4\" with RDS / X300 ($211.40 when read 12-21): \"Compatible with STI International Staccato P with 4.4\" Barrel and SureFire X300U\"", "https://www.primaryarms.com/safariland-6390rds-mid-ride-level-i-holster-fits-sti-staccato-p-4-4in-x300u-right-hand-multicam");
gsxBuildSrc("dwKodX", "Dan Wesson: Kodiak, SKU 01792 ($3,699.00 when read 12-21): 10mm, 8+1; a 6\" bushing-less barrel; long slide, which Dan Wesson says reduces felt recoil and muzzle rise; optics ready; PVD slide; stainless frame with a nitride finish and a railed dust cover; fiber-optic front and fully adjustable rear sights; ambidextrous safety; G10 grips; tri-tone matte gray Duty finish; 47.1 oz; 9.7\"", "https://danwessonfirearms.com/product/kodiak/");
gsxBuildSrc("paKod", "Primary Arms: Dan Wesson Kodiak Optic Ready 10mm 1911 Pistol, 6.0\", grey, 2x 8rd mags (01792), $3,099.00 (out of stock when read 12-21): 6.0\" bull barrel, two 8-round magazines, fiber-optic front sight, 47.1 oz", "https://www.primaryarms.com/cz-usa-dan-wesson-kodiak-black-10mm-optic-ready-1911-pistol-8rd-6-bull-barrel");
gsxBuildSrc("mgwKod", "Midwest Gun Works: Dan Wesson Kodiak OR 10mm, 6\" 8rd tri-tone, 01792, $3,099.00 (sold out when read 12-21): 2 magazines, fiber-optic sights, stainless steel frame in black, grey slide, G10 grips, ambidextrous safety", "https://www.midwestgunworks.com/page/mgwi/prod/01792-145097");
gsxBuildSrc("psaKod", "Palmetto State Armory: Dan Wesson Kodiak 10mm 6\" 8rds pistol, 01792, $3,099.99 (out of stock online when read 12-21): stainless bull barrel, optics-ready serrated slide, rail on the dust cover, ambidextrous safety", "https://palmettostatearmory.com/dan-wesson-kodiak-10mm-6-8rds-pistol-black-01792.html");
gsxBuildSrc("fsKodX", "Field & Stream: Dan Wesson Kodiak review: the adjustable rear sight is dovetailed into the optic cut's cover plate, held by two screws; green fiber-optic front", "https://fieldandstream.com/outdoor-gear/guns-gear/handguns-gear/dan-wesson-kodiak-handgun-review");
gsxBuildSrc("psaDpp", "Palmetto State Armory: Leupold DeltaPoint Pro reflex sight, 2.5 MOA dot (119688), $449.99 when read 12-21 (in stock online): CR2032 battery in a compartment that needs no re-zero; 1,600, 1,000 and 300 hours on low, medium and high; 2 oz; aircraft-grade aluminum housing; tested to 33 feet under water", "https://palmettostatearmory.com/leupold-deltapoint-pro-reflex-sight-119688.html");
gsxBuildSrc("eoDwP2x", "EuroOptic: CZ-USA Dan Wesson Optic Plate Adapter, Plate 2, DPP, RMS (19272), $73.99 (list $74.95) when read 12-21: for DPP and RMS footprint optics on Dan Wesson's optics-ready slides", "https://www.eurooptic.com/cz-usa-dan-wesson-optic-plate-adapter-plate-2-dpp-rms-19272");
gsxBuildSrc("tfbDwOrX", "The Firearm Blog: TFB Review: Dan Wesson Specialist Optics Ready 1911 (2023): the plates take the standard Novak-style rear sight from the cover plate, or a rear sight of your choice", "https://www.thefirearmblog.com/blog/2023/07/21/tfb-review-dan-wesson-specialist-optics-ready-1911/");
gsxBuildSrc("kimKdsX", "Kimber: KDS9c (Black), item 3100010 ($1,345.00 MSRP when read 12-21): 9mm, 15 rounds, two magazines; 4.09\" stainless barrel with a 20° flush-cut deep crown; 7075 aluminum frame and stainless slide in KimPro Black; green fiber-optic front, proprietary serrated adjustable rear; optic ready with a removable cover plate, micro optic (RMSc / Holosun K) mounting plates available; gray and black G10 Crosshatch grips; 3.5 to 4.5 lb trigger; 25.3 oz; 7.75\"", "https://www.kimberamerica.com/kds9c-black-9mm");
gsxBuildSrc("kyKds", "KYGUNCO: Kimber KDS9c 9mm 4\" 15rd Optic Ready Pistol, Black (KMB-3100010), $1,093.99 when read 12-21 (\"Almost gone\"): two 15-round magazines; 4.09\" barrel, fully fluted, crowned and ramped; hi-viz green front, serrated adjustable rear; 7075 aluminum frame, stainless slide", "https://www.kygunco.com/product/kimber-3100010-kds9c-9mm-4-15rd-or-black");
gsxBuildSrc("arKdsX", "American Rifleman: Rifleman Review: Kimber KDS9c: the slide is milled for Shield RMSc-footprint red dots; a 4.06-inch barrel whose hood locks into the ejection port, with no bushing; 15-round magazines", "https://www.americanrifleman.org/content/rifleman-review-kimber-kds9c/");
gsxBuildSrc("siKdsRail", "Shooting Illustrated: First Look: Kimber KDS9c Rail, Jan 31, 2024: a version of the KDS9c with a short length of Picatinny rail on the dust cover and an ambidextrous safety; Kimber's Everett Deger: \"the most requested addition was for a rail and ambidextrous safety\"", "https://www.shootingillustrated.com/content/first-look-kimber-kds9c-rail");
gsxBuildSrc("paK507", "Primary Arms: Holosun 507K X2 compact pistol red dot sight, multi-reticle (HS507K-X2), $260.47 (list $295.99) when read 12-21 (in stock): 2 MOA dot and 32 MOA circle, red; CR1632 battery, 50,000 hours; 1 oz; modified RMSc footprint; 7075-T6 aluminum; Shake Awake", "https://www.primaryarms.com/holosun-hs507k-x2-compact-pistol-red-dot-sight-2-moa");
gsxBuildSrc("chKdsKx", "C&H Precision Weapons: Kimber KDS9c to Holosun 407K / 507K / EPS / Vortex Defender CCW, with built-in rear sight (KMBR-KDS9-RMSc-RSR), $142.95 (in stock when read 12-21): 6061 aluminum, Mil-Spec Type III hard anodized black, stainless hardware; four plate screws and optic screws for each sight", "https://chpws.com/?p=293848");

// ---------- how each pistol ships, on the 1911 platform's parts (real_fit_1911.js has each slide's cut). The drawn
// slides are the platform's own lengths (Commander 4.25" for the P's 4.4" and the KDS9c's 4.09", long slide 6").
GSX_BUILD_1911.push("staccato-p", "dan-wesson-kodiak", "kimber-kds9c-black");
gsxBuildFactory("m1911", "staccato-p", "stcp", {
  hammer: "ff-19-hammer", trigger: "ff-19-trigger", thumbSafety: "m19-ts-f-ambi",
  barrel: ["m19-bb-f-cmdr-bull", "Staccato", "4.4\" bull barrel", "Staccato's 4.4-inch bull barrel, 1:16 twist, with an integral feed ramp and no removable bushing.", null,
    { specs: [["Length", "4.4\""], ["Profile", "Bull, no bushing"], ["Twist", "1:16"]] }],
  magazine: ["m19-mag-f-ds17", "Staccato", "17-round magazine", "Two 17-round magazines come with the pistol; Staccato sells 20-round ones too.", null, { specs: [["Capacity", "17"]] }],
  sights: ["m19-ps-plain", "Staccato", "Standard sights", "Staccato's standard sights. The rear sits in its own plate on the slide, which comes off when an optic plate goes on."],
  grips: ["m19-gr-g10", "Staccato", "Tac Texture grip module", "Staccato's polymer grip section with its Tac Texture, screwed to the steel upper frame."],
}, "Staccato's P, optic ready with standard sights: a 2011 with a steel upper frame and a polymer grip section, a 4.4-inch bull barrel, two 17-round magazines, an ambidextrous safety, a rail on the dust cover and a slide whose rear sight sits in a removable plate for optic plates.");
gsxBuildFactory("m1911", "dan-wesson-kodiak", "kodiak", {
  hammer: "ff-19-hammer", trigger: "ff-19-trigger", thumbSafety: "m19-ts-f-ambi", guideRod: "m19-gd-f-full",
  barrel: ["m19-bb-f-long", "Dan Wesson", "6\" bushing-less bull barrel", "Dan Wesson's 6-inch bushing-less barrel, in a bull profile.", { bull: true, mat: "stainless" },
    { specs: [["Length", "6\""], ["Profile", "Bull, no bushing"]] }],
  magazine: ["m19-mag-f-8", "Dan Wesson", "8-round 10mm magazine", "Two 8-round 10mm magazines come with the pistol.", null, { specs: [["Capacity", "8"]] }],
  sights: ["m19-ps-f-fadj", "Dan Wesson", "Fiber-optic front, adjustable rear", "A green fiber-optic front sight and a fully adjustable rear sight, dovetailed into the plate over the optic cut."],
  grips: ["m19-gr-g10", "Dan Wesson", "G10 grips", "Dan Wesson's G10 grip panels."],
}, "Dan Wesson's Kodiak (01792), 10mm Auto, 8+1: a long slide over a 6-inch bushing-less barrel, an optics-ready slide, a stainless frame with a railed dust cover, an ambidextrous safety, G10 grips, a fiber-optic front and an adjustable rear sight, in a tri-tone matte gray Duty finish.");
// The KDS9c has no rail: Kimber added one (and an ambidextrous safety) in the later KDS9c Rail, "the most requested
// addition" (Shooting Illustrated), so its frame copy is drawn and judged without one.
// gsxKds: drawn as Kimber's one-piece aluminum frame with G10 panels (src/real_m1911_kds.js), not the 2011 module.
gsxBuildFactory("m1911", "kimber-kds9c-black", "kds9c", {
  hammer: "ff-19-hammer",
  // black in Kimber's photo of the KDS9c, as is the magazine's pad
  trigger: ["m19-tr-long", "Kimber", "Trigger", "The trigger the pistol ships with, in black.", { mat: "black" }],
  frame: ["m19-fr-ds", "Kimber", "7075 aluminum frame, KimPro Black", "Kimber's 7075 aluminum frame in KimPro Black, with no accessory rail on the dust cover. It is the serialised part.", { railed: false, gsxKds: 1 }],
  barrel: ["m19-bb-f-cmdr-bull", "Kimber", "4.09\" fluted stainless barrel", "Kimber's 4.09-inch stainless barrel, fully fluted, with a 20° flush-cut deep crown; it has no bushing.", null,
    { specs: [["Length", "4.09\""], ["Crown", "20° flush-cut, deep"]] }],
  magazine: ["m19-mag-f-ds15", "Kimber", "15-round magazine", "Two 15-round magazines come with the pistol.", { pad: "black" }, { specs: [["Capacity", "15"]] }],
  sights: ["m19-ps-f-fadj", "Kimber", "Green fiber-optic front, serrated adjustable rear", "A green fiber-optic front sight and Kimber's serrated adjustable rear sight, on the cover plate over the optic cut.", { fiber: "green" }],
  grips: ["m19-gr-g10", "Kimber", "Gray and black G10 Crosshatch grips", "Kimber's G10 grip panels in gray and black, with a crosshatch texture."],
}, "Kimber's KDS9c (3100010), 9mm, 15 rounds: a 7075 aluminum frame and stainless slide in KimPro Black, a 4.09-inch fluted barrel, gray and black G10 grips, a green fiber-optic front and a serrated adjustable rear sight, and an optics-ready slide under a removable cover plate; two 15-round magazines.");
GSX_FEAT_FIN["staccato-p"] = { slide: "nitride", metal: "nitride", grips: "rubber" };
GSX_FEAT_FIN["dan-wesson-kodiak"] = { slide: "tungsten", metal: "nitride", grips: "g10" };
GSX_FEAT_FIN["kimber-kds9c-black"] = { slide: "nitride", metal: "nitride", grips: "g10" };
// drawn on the Commander-length frame (4.25"): the size button gives each one's own barrel
GSX_FEAT_LEN["staccato-p"] = [4.4, "Staccato's optic-ready P slide, 4.4\" bull barrel"];
GSX_FEAT_LEN["kimber-kds9c-black"] = [4.09, "Kimber's optics-ready KDS9c slide, 4.09\" barrel"];

// ---------- where to buy each part and gun (src/real_buy.js), every page read 2026-12-21
Object.assign(GSX_BUY, {
  "fa:staccato-p": [["Staccato", "https://staccato2011.com/products/staccato-p", 2499]],
  "fa:dan-wesson-kodiak": [["Primary Arms", "https://www.primaryarms.com/cz-usa-dan-wesson-kodiak-black-10mm-optic-ready-1911-pistol-8rd-6-bull-barrel", 3099],
    ["Midwest Gun Works", "https://www.midwestgunworks.com/page/mgwi/prod/01792-145097", 3099],
    ["Palmetto State Armory", "https://palmettostatearmory.com/dan-wesson-kodiak-10mm-6-8rds-pistol-black-01792.html", 3099.99],
    ["Dan Wesson", "https://danwessonfirearms.com/product/kodiak/", 3699, "maker"]],
  "fa:kimber-kds9c-black": [["KYGUNCO", "https://www.kygunco.com/product/kimber-3100010-kds9c-9mm-4-15rd-or-black", 1093.99],
    ["Kimber", "https://www.kimberamerica.com/kds9c-black-9mm", 1345, "maker"]],
  "gx-trij-sro": [["Primary Arms", "https://www.primaryarms.com/trijicon-sro-sight-adjustable-led-2.5-moa-red-dot", 629.99]],
  "gx-leu-dpp": [["Palmetto State Armory", "https://palmettostatearmory.com/leupold-deltapoint-pro-reflex-sight-119688.html", 449.99]],
  "gx-holo-507k": [["Primary Arms", "https://www.primaryarms.com/holosun-hs507k-x2-compact-pistol-red-dot-sight-2-moa", 260.47]],
  "fit-stc-dpo-rmr": [["Staccato", "https://staccato2011.com/products/dawson-precision-patented-dpo-trijicon-rmr-rmrhd-sro-eco-mounting-kit", 129.95],
    ["Midwest Gun Works", "https://www.midwestgunworks.com/page/mgwi/prod/225-03050032-sp", 129.95]],
  "fit-dw-p2": [["EuroOptic", "https://www.eurooptic.com/cz-usa-dan-wesson-optic-plate-adapter-plate-2-dpp-rms-19272", 73.99]],
  "fit-ch-kds-k": [["C&H Precision Weapons", "https://chpws.com/?p=293848", 142.95]]
});

// ---------- the builds
GSX_FEAT.push(
  { id: "staccatop", type: "handgun", tab: "Staccato P", role: "2011 for duty and matches", cal: "9MM", plat: "m1911", fa: "staccato-p",
    title: "Staccato P with a Trijicon SRO and a SureFire X300", gun: "Staccato P, optic ready · 9mm · 4.4\" bull barrel · 17+1",
    blurb: "A 2011: a 1911-style single-action trigger over 17 rounds of 9mm. Trijicon's big-window SRO sits on Dawson Precision's plate, which keeps a rear sight behind it, and a SureFire X300 rides on the steel dust cover.",
    gunWhat: "Staccato's P is a 2011: a steel upper frame machined from billet, with a light rail on its dust cover, and a polymer grip section screwed to it that holds 17 rounds of 9mm (20 in Staccato's extended magazine). The 4.4-inch bull barrel has no bushing, the safety is ambidextrous and the single-action trigger breaks at 4 to 4.5 pounds. It weighs 33 ounces. The slide is optic ready: its rear sight sits in its own plate, which comes off for an optic plate.",
    gunWhen: "A duty holster, a USPSA Carry Optics match or the nightstand: the same short, light trigger every shot, with a dot to put on the target.",
    gunBox: ["Two 17-round magazines", ["stcPx", "arStcPx"]],
    gunLinks: [["Staccato", "stcPx", "$2,499.00"], ["American Rifleman: Staccato P review", "arStcPx"]],
    parts: [
      { slot: "optic", id: "gx-trij-sro", what: "Trijicon SRO with a 2.5 MOA red dot: a large round window, a CR2032 battery loaded from the top so the sight stays on the slide, and windage and elevation set by hand in 1 MOA clicks. Primary Arms lists 3 years of battery life at setting 4. It shares the RMR's footprint.",
        when: "A Carry Optics stage on a timer, or fast shots up close: the big window keeps the dot in view as the gun moves in recoil, so you find it again sooner.",
        links: [["Primary Arms: Trijicon SRO 2.5 MOA", "paSro"]] },
      { slot: "opticPlate", id: "fit-stc-dpo-rmr", tie: "optic", what: "Dawson Precision's DPO Eco kit for the Trijicon RMR, RMR HD and SRO, sold by Staccato: an aluminum plate with the RMR footprint, a black rear sight .400 inch tall with a .135-inch notch, and screws. Staccato's page says it won't co-witness with its older Carry Height front sights.",
        when: "The P ships with a plate that only holds its rear sight. This kit takes its place, so the SRO sits on the slide with a rear sight still behind it if the dot ever goes dark.",
        links: [["Staccato: DPO Eco kit for RMR / SRO", "stcKitRmrX"], ["Midwest Gun Works: the same kit", "mgwStcKit"]] },
      { slot: "light", id: "pl-x300", what: "SureFire X300U-B: 1,000 lumens on the rail machined into the P's steel dust cover. Safariland makes duty holsters for the P with an X300U on it.",
        when: "A noise in the house at night, or a dim stage at a match: see and identify who or what is there before anything else.",
        links: [["Primary Arms: Safariland 6390RDS for the Staccato P with an X300U", "pa6390Stc"]] },
    ] },
  { id: "kodiak", type: "handgun", tab: "Dan Wesson Kodiak", role: "Long-slide 10mm for the woods", cal: "10MM", plat: "m1911", fa: "dan-wesson-kodiak",
    title: "Dan Wesson Kodiak with a DeltaPoint Pro and a TLR-1 HL", gun: "Dan Wesson Kodiak (01792) · 10mm Auto · 6\" bushing-less barrel · 8+1",
    blurb: "A long-slide 10mm 1911 for hunting and bear country: Leupold's DeltaPoint Pro on Dan Wesson's own plate, and a 1,000-lumen Streamlight on the railed dust cover.",
    gunWhat: "Dan Wesson's Kodiak is a long-slide 1911 in 10mm Auto: a 6-inch bushing-less bull barrel under a long slide, which Dan Wesson says cuts felt recoil and muzzle rise, an optics-ready slide, a stainless frame with a railed dust cover, an ambidextrous safety, G10 grips, a green fiber-optic front sight and a fully adjustable rear. It holds 8+1, weighs 47.1 ounces and is 9.7 inches long, in Dan Wesson's tri-tone matte gray Duty finish: a gray PVD slide on a black nitrided frame.",
    gunWhen: "Hunting deer or hogs with a handgun, or carrying a sidearm in bear country, where 10mm Auto's power and the long slide's sight radius both count.",
    gunBox: ["Two 8-round magazines", ["dwKodX", "paKod", "mgwKod"]],
    gunLinks: [["Primary Arms", "paKod", "$3,099.00"], ["Midwest Gun Works", "mgwKod", "$3,099.00"], ["Palmetto State Armory", "psaKod", "$3,099.99"], ["Dan Wesson", "dwKodX", "$3,699.00"], ["Field & Stream: Kodiak review", "fsKodX"]],
    parts: [
      { slot: "optic", id: "gx-leu-dpp", what: "Leupold DeltaPoint Pro with a 2.5 MOA dot: a large window in a housing forged from aircraft-grade aluminum, tested to 33 feet under water, and a CR2032 battery that changes without losing zero. PSA lists 1,000 hours on the medium setting.",
        when: "A hog at last light, or a deer at 40 yards: a dot on a long-slide 10mm is quicker and more precise than iron sights when the light is going.",
        links: [["Palmetto State Armory: DeltaPoint Pro 2.5 MOA", "psaDpp"]] },
      { slot: "opticPlate", id: "fit-dw-p2", tie: "optic", what: "Dan Wesson's optic plate 2 (19272), made by CZ-USA for DeltaPoint Pro and Shield RMS-footprint sights on Dan Wesson's optics-ready slides.",
        when: "On the Kodiak, a plate over the optic cut carries the adjustable rear sight. For a dot that plate comes off and this one goes on; TFB found Dan Wesson's plates take the rear sight from the cover.",
        links: [["EuroOptic: Dan Wesson plate 2", "eoDwP2x"], ["TFB: Dan Wesson optics-ready plates", "tfbDwOrX"]] },
      { slot: "light", id: "pl-tlr1", what: "Streamlight TLR-1 HL: 1,000 lumens and 20,000 candela from two CR123A batteries, on the Kodiak's railed dust cover, with a paddle switch either hand can reach.",
        when: "Tracking a hog after dark, or something moving around camp at night: see what it is, and how far away, before anything else." },
    ] },
  { id: "kds9c", type: "handgun", tab: "Kimber KDS9c", role: "Double-stack carry 1911", cal: "9MM", plat: "m1911", fa: "kimber-kds9c-black",
    title: "Kimber KDS9c with a Holosun 507K on a C&H plate", gun: "Kimber KDS9c (3100010) · 9mm · 4.09\" barrel · 15+1",
    blurb: "Kimber's double-stack carry pistol: a 1911-style trigger and 15 rounds of 9mm in 25.3 ounces, with a Holosun 507K on C&H's plate, which has a rear sight built in.",
    gunWhat: "The KDS9c is Kimber's compact double-stack 9mm with a 1911-style single-action trigger: a 7075 aluminum frame and a stainless slide in KimPro Black, a 4.09-inch fluted stainless barrel with a 20° flush-cut deep crown and no bushing, gray and black G10 grips, a green fiber-optic front sight and a serrated adjustable rear. The trigger is set at 3.5 to 4.5 pounds; it weighs 25.3 ounces with an empty magazine and is 7.75 inches long. The slide is optic ready under a removable cover plate. It has no light rail; Kimber sells that as the KDS9c Rail.",
    gunWhen: "Carrying it every day: a short, crisp 1911-style trigger with 15 rounds, in a size and weight you can wear from morning to night.",
    gunBox: ["Two 15-round magazines", ["kimKdsX", "kyKds"]],
    gunLinks: [["KYGUNCO", "kyKds", "$1,093.99"], ["Kimber", "kimKdsX", "$1,345 MSRP"], ["American Rifleman: KDS9c review", "arKdsX"], ["Shooting Illustrated: the later KDS9c Rail", "siKdsRail"]],
    parts: [
      { slot: "optic", id: "gx-holo-507k", what: "Holosun 507K X2: a 2 MOA dot inside a 32 MOA circle, in a 7075-T6 aluminum housing that weighs about an ounce. Shake Awake turns it on when the pistol moves, and the CR1632 battery is rated for 50,000 hours.",
        when: "Carry: a small open dot that adds little height to the slide, and the circle is quick to find on a fast draw.",
        links: [["Primary Arms: Holosun 507K X2", "paK507"]] },
      { slot: "opticPlate", id: "fit-ch-kds-k", tie: "optic", what: "C&H Precision's plate for the KDS9c: 6061 aluminum, hard anodized black, made for Holosun's 407K, 507K and EPS and the Vortex Defender-CCW, with a rear sight built in and the screws for each sight.",
        when: "The KDS9c's rear sight is on the cover plate that comes off for a dot. C&H's plate brings its own, so you still have iron sights if the dot goes dark.",
        links: [["C&H Precision Weapons: KDS9c K plate", "chKdsKx"]] },
    ] }
);

// ==========================================================================
// More revolvers (12-21), after the S&W 686 Plus: Colt Python (.357), S&W 642 (.38 Special), Ruger Super Blackhawk
// (.44 Magnum). Every page below was read 2026-12-21.
GSX_FEAT_CALS[".38 SPL"] = ".38 Special";
GSX_FEAT_CALS[".44 MAG"] = ".44 Magnum";

gsxBuildFaPrice("colt-python-4-25", 1448.99, "retail", "Palmetto State Armory", "https://palmettostatearmory.com/colt-colt-python-4-25-357-mag-revolver-stainless-python-sp4wts.html", "Colt Python .357 Mag revolver 4.25\", stainless (PYTHON-SP4WTS)", "2026-12-21");
gsxBuildFaPrice("smith-wesson-642-no-lock", 469, "retail", "Midwest Gun Works", "https://www.midwestgunworks.com/page/mgwi/prod/103810", "Smith & Wesson 642 .38 Special +P revolver, no internal lock (103810)", "2026-12-21");
gsxBuildFaPrice("ruger-super-blackhawk", 819.99, "retail", "Primary Arms", "https://www.primaryarms.com/ruger-super-blackhawk-44-magnum-revolver-6-round-7-5in", "Ruger Super Blackhawk .44 Magnum / .44 Special revolver, 7.5\", blued, 6 round (0802)", "2026-12-21");
gsxBuildPrice("rv-colt-pa", 79, "retail", "Colt", "https://www.colt.com/?p=6912", "Python / Anaconda RMSc plate (SP301699)", "2026-12-21");
gsxBuildPrice("rv-sl-hks-36a", 11.29, "retail", "Palmetto State Armory", "https://palmettostatearmory.com/hks-revolver-speedloader-36a.html", "HKS revolver speedloader 36A", "2026-12-21");
gsxBuildPrice("fx-gr-ct-lg105", 186.99, "retail", "Palmetto State Armory", "https://palmettostatearmory.com/crimson-trace-s-w-j-frame-round-butt-defender-series-lasergrip-front-activation-lg-105.html", "Crimson Trace round butt red Lasergrip for S&W J-frame (LG-105)", "2026-12-21");
gsxBuildPrice("fx-sl-hks-pya", 11.29, "retail", "Palmetto State Armory", "https://palmettostatearmory.com/hks-a-series-colt-python-38-spl-357-mag-polymer-speedloader-smooth-black-pya.html", "HKS A-Series Colt Python .38 Spl / .357 Mag polymer speedloader (PYA)", "2026-12-21");

// ---------- sources
gsxBuildSrc("psaPy", "Palmetto State Armory: Colt Python .357 Mag revolver 4.25\", stainless (PYTHON-SP4WTS), $1,448.99 (in stock online when read 12-21): 6 rounds; stainless barrel and frame; blade front and adjustable rear sights; walnut target grips; 42 oz; 9-3/4\" long", "https://palmettostatearmory.com/colt-colt-python-4-25-357-mag-revolver-stainless-python-sp4wts.html");
gsxBuildSrc("coltPy", "Colt: Python ($1,699.00 MSRP when read 12-21; 3\", 4.25\", 6\", 5\" and 8\" barrels and the 2.5\" Classic Python): .357 Magnum; a polished stainless steel frame; double-diamond checkered walnut grips; a vented barrel with a full-length lug; a stainless spurred hammer with the Colt medallion; a transfer bar", "https://www.colt.com/detail-page/colt-python-425");
gsxBuildSrc("arPy", "American Rifleman: Colt Python Review, Wiley Clapp, March 23, 2020: built almost entirely from stainless steel; a replaceable front sight and a recessed crown; about 30 percent more steel at the top strap; the hammer spur is serrated, not checkered; single-action pull just under 3 lb with a clean break, double action smooth with no stacking", "https://www.americanrifleman.org/content/colt-python-review/");
gsxBuildSrc("pptPy", "Pew Pew Tactical: Colt Python blued revolver review, Wyatt Sloan, August 15, 2024: a red ramped front sight; walnut grips with the Colt medallion; HKS's PYA Python speedloader among the accessories it recommends", "https://www.pewpewtactical.com/colt-python-blued-revolver-review/");
gsxBuildSrc("coltPlateX", "Colt: PYTHON / ANACONDA RMSc PLATE, SP301699, $79.00 when read 12-21: for the Colt Python or Anaconda; Shield RMSc and Holosun 507K footprints; attaches with the rear sight hole and screws", "https://www.colt.com/?p=6912");
gsxBuildSrc("eoColtPlate", "EuroOptic: Colt Python/Anaconda RMSc black oxide revolver optics plate SP301699, $82.99 (out of stock, can be ordered, when read 12-21): Shield RMSc footprint, such as the Holosun 507K and 407K; installs in the factory rear sight channel with the screws included, without drilling or tapping the frame; matte black oxide", "https://www.eurooptic.com/colt-python-anaconda-rmsc-black-oxide-revolver-optics-plate-sp301699");
gsxBuildSrc("psaPya", "Palmetto State Armory: HKS A-Series Colt Python .38 Spl / .357 Mag polymer speedloader, smooth black (PYA), $11.29 (in stock online when read 12-21): for use with the Colt Python revolver", "https://palmettostatearmory.com/hks-a-series-colt-python-38-spl-357-mag-polymer-speedloader-smooth-black-pya.html");
gsxBuildSrc("sw642", "Smith & Wesson: Model 642 No Internal Lock, SKU 103810 ($569.00 when read 12-21; the page sends you to dealers): .38 S&W Special, 5 rounds, 1.88\" barrel, double action only, small (J) frame, aluminum frame, synthetic grip, integral sights, silver; stainless steel barrel and cylinder; rated for continuous +P use; \"our latest innovation of the historic Model 42 Centennial Airweight\"", "https://shop.smith-wesson.com/j-frame-103810/");
gsxBuildSrc("mgw642", "Midwest Gun Works: Smith & Wesson 642 .38 Special +P revolver, no internal lock (103810), $469.00 (in stock when read 12-21): aluminum alloy frame, matte silver; integral front sight, fixed rear sight; synthetic grip", "https://www.midwestgunworks.com/page/mgwi/prod/103810");
gsxBuildSrc("ky642", "KYGUNCO: Smith & Wesson Model 642 Airweight .38 Spl +P 1-7/8\" 5rd no lock (103810), $494.99 (\"only a few left\" when read 12-21): 14.6 oz; 6.3\" long; aluminum alloy frame, matte silver; stainless barrel and cylinder; integral front, fixed rear sight; synthetic grip", "https://www.kygunco.com/product/smith-wesson-103810-model-642-airweight-38-spl-p-1-7-8-5rd-no-lock");
gsxBuildSrc("psa642", "Palmetto State Armory: Smith & Wesson 642 .38 Special +P revolver hammerless (103810), $519.99 (in stock online when read 12-21): aluminum alloy frame, stainless cylinder, integral front and fixed rear sights, black synthetic grip, 14.6 oz", "https://palmettostatearmory.com/smith-wesson-642-38spl-no-lock-103810.html");
gsxBuildSrc("ctLg105", "Crimson Trace: LG-105 Lasergrips for Smith & Wesson J-Frame Round Butt (polymer grip), $219.99 (in stock when read 12-21): 5 mW peak, 633 nm, Class 3R red laser; about a 0.5\" dot at 50 ft; front \"Instinctive Activation\" button; replaces the grip; hard polymer; fits S&W Airlight, Airweight, Bodyguard (not the polymer-framed models), Chief's Special, Centennial, LadySmith and other J-frames, round butt only", "https://www.crimsontrace.com/products/laser-sights/lasergrips/lg-105-lasergrips-for-smith-wesson-j-frame-round-butt-polymer-grip/01-1870.html");
gsxBuildSrc("ctLg105Spec", "Crimson Trace: Smith & Wesson J-frame round butt product specifications (LG-105): two #2032 lithium batteries; over four hours of illumination; 5 mW peak, 633 nm, Class 3R laser", "https://www.crimsontrace.com/on/demandware.static/-/Sites-crimsontrace-master/default/dw36ca6b01/manuals/01-1870/LG-105-installation.pdf");
gsxBuildSrc("psaLg105", "Palmetto State Armory: Crimson Trace round butt red Lasergrip for S&W J-frame (LG-105), $186.99 (in stock online when read 12-21): two 2032 batteries, 5 mW, 0.5\" dot at 50 ft, pressure activated, more than 4 hours, adjustable, polymer", "https://palmettostatearmory.com/crimson-trace-s-w-j-frame-round-butt-defender-series-lasergrip-front-activation-lg-105.html");
gsxBuildSrc("psaHks36", "Palmetto State Armory: HKS revolver speedloader 36A, $11.29 (regular $12.99; in stock online when read 12-21): fits S&W 36, 37, 38, 40, 42, 49, 60, 340 and 360, Charter Arms, Taurus 85, 605, 651 and 851, Rossi 68 and Ruger SP101", "https://palmettostatearmory.com/hks-revolver-speedloader-36a.html");
gsxBuildSrc("rgSbh", "Ruger: New Model Super Blackhawk, model 0802 ($1,099.00 suggested retail when read 12-21): .44 Rem Mag, 6 rounds, 7.50\" barrel, alloy steel, blued, ramp front sight, adjustable rear sight, hardwood grips, 1:20\" RH twist, 6 grooves, 13.38\" long, 48 oz; a cold hammer-forged barrel; a transfer bar and loading gate interlock; accepts .44 Special", "https://www.ruger.com/products/newModelSuperBlackhawkStandard/specSheets/0802.html");
gsxBuildSrc("hgSbh", "Handguns: Handgun Beauties: Ruger Super Blackhawk, Stan Trzoniec, August 27, 2018: the cylinder is not fluted, which sets it apart from most Blackhawks; a Dragoon-style trigger guard; a steel grip frame; a wide, serrated target-style hammer", "https://www.handgunsmag.com/editorial/handgun-beauties-ruger-super-blackhawk/139155");
gsxBuildSrc("paSbh", "Primary Arms: Ruger Super Blackhawk .44 Magnum / .44 Special revolver, 7.5\", blued, 6 round (0802), $819.99 (out of stock when read 12-21): wood grips, adjustable rear sight, 3 lb", "https://www.primaryarms.com/ruger-super-blackhawk-44-magnum-revolver-6-round-7-5in");
gsxBuildSrc("kySbh", "KYGUNCO: Ruger Super Blackhawk 44 Rem Mag 7.5\" (0802), $843.99 when read 12-21: blued alloy steel, hardwood grips, ramp front and adjustable rear sights, 48 oz", "https://www.kygunco.com/product/ruger-0802-super-blackhawk-44-rem-mag-7.5");
gsxBuildSrc("egwRgX", "EGW: Trijicon RMR / SRO, Holosun 407C / 507C mount for Ruger revolvers, 49520, $49.99 (in stock when read 12-21): 7075 aluminum, matte black hard coat; takes the place of the factory rear sight, which can be put back; fits the Blackhawk, Super Blackhawk, Super Wrangler, Redhawk, GP100 with an adjustable rear sight, GP100 Match Champion, Security-Six and Single-Six, not Flattops or the Super Redhawk; for the Trijicon RMR and SRO, Holosun 407C and 507C (HS and HE) and Swampfox Kingslayer, Liberty and Justice", "https://egwguns.com/trijicon-rmr-sro-holosun-407c-507c-mount-for-ruger-revolver");

// ---------- parts the catalog lacks: Crimson Trace's J-frame Lasergrips (the catalog's LG-307 and LG-308 are for K and L
// frames) and HKS's speedloader for the Colt Python (the 586-A is for S&W L-frames and others). Each is listed only on
// the revolvers its maker or seller names that are in the catalog and open on a frame it fits.
gsxBuildCopy("revolver", "grips", "vx-gr-ct-lg308", "fx-gr-ct-lg105", { name: "LG-105 Lasergrips, J-frame round butt", price: 186.99,
  blurb: "Hard polymer grip with a red laser built in; a button on its front edge turns the laser on as you take hold.",
  specs: [["Laser", "5 mW peak, 633 nm, red"], ["Batteries", "Two 2032, over 4 hours"]],
  p: { frames: "small", gsxOnlyFa: ["smith-wesson-642-no-lock", "smith-wesson-model-442"] } });
gsxBuildCopy("revolver", "speedloader", "vx-sl-hks-586a", "fx-sl-hks-pya", { name: "PYA Speedloader, Colt Python .38/.357", price: 11.29,
  blurb: "Six rounds in a ring, made for the Colt Python; twist the knob and they drop into the cylinder together.",
  p: { rounds: 6, gsxOnlyFa: ["colt-python-4-25", "colt-python-6-inch"] } });

// ---------- how each revolver ships. The frames stay the platform's own (the optic fit in real_fit_rv.js knows a gun by
// the frame it opens with).
gsxBuildFactory("revolver", "colt-python-4-25", "python", {
  frame: "rv-frame-medium",
  barrel: ["rv-bbl-6", "Colt", "4.25\" barrel, full-length underlug and vented rib", "Stainless steel, with the full-length lug under it and the ventilated rib on top that mark a Python, and a recessed crown.", { inches: 4.25, lengthIn: 4.25 }],
  cylinder: ["rv-cyl-6f", "Colt", "Six-shot fluted cylinder", "Stainless steel; six chambers for .357 Magnum or .38 Special."],
  hammer: ["rv-ham-spur", "Colt", "Spur hammer", "Stainless, with the spur serrated rather than checkered."],
  sights: ["rv-sight-red", "Colt", "Red-ramp front sight, adjustable rear sight", "The front sight can be replaced; the rear adjusts for windage and elevation.", { outline: false }],
  grips: ["rv-grip-target", "Colt", "Checkered walnut grips, Colt medallions", "Walnut target grips with double-diamond checkering and the Colt medallion."],
});
gsxBuildFactory("revolver", "smith-wesson-642-no-lock", "sw642", {
  frame: "rv-frame-small-enc", hammer: "rv-ham-enc",
  barrel: ["rv-bbl-1875", "Smith & Wesson", "1.875\" stainless steel barrel", "Stainless steel, with the front sight formed on it."],
  cylinder: ["rv-cyl-5f", "Smith & Wesson", "Five-shot stainless steel cylinder", "Stainless steel, rated for continuous +P use."],
  sights: ["rv-sight-fixed", "Smith & Wesson", "Integral sights", "A front ramp on the barrel and a fixed rear notch on the frame; nothing to adjust."],
  grips: ["rv-grip-boot", "Smith & Wesson", "Synthetic grip", "The black synthetic grip the revolver ships with."],
});
gsxBuildFactory("revolver", "ruger-super-blackhawk", "sbh", {
  frame: ["rv-frame-sa", "Ruger", "Steel frame with a Dragoon-style trigger guard", "The serialised cylinder frame on a steel grip frame whose trigger guard has the square back of the Super Blackhawk.", { gsxGuard: "dragoon" }],
  trigger: ["rv-trig-sa", "Ruger", "Smooth polished trigger", "A smooth curved blade, polished bright: it only releases a hammer you have already cocked.", { gsxPol: 1 }],
  // gsxOal: the revolver's overall length with this barrel (Ruger's 0802 spec sheet), for California's single-action
  // roster exemption (gsxCaSa, real_laws_home.js)
  barrel: ["rv-bbl-sa-75", "Ruger", "7.5\" cold hammer-forged barrel", "Alloy steel, blued; 1:20 right-hand twist, six grooves.", { gsxOal: 13.38 }],
  cylinder: ["rv-cyl-sa-u", "Ruger", "Six-shot unfluted cylinder", "Not fluted, which sets the Super Blackhawk apart from most Blackhawks."],
  hammer: ["rv-ham-sa", "Ruger", "Wide target-style hammer", "A wide, low hammer with a serrated spur, polished bright.", { gsxHam: "sbh" }],
  sights: ["rv-sight-fo", "Ruger", "Ramp front sight, adjustable rear sight", "A fixed ramp front; the rear adjusts for windage and elevation.", { front: "ramp" }],
  grips: ["rv-grip-sa-walnut", "Ruger", "Hardwood grip panels", "Traditional western-style grip panels in hardwood."],
}, "Ruger's six-shot single-action .44 Magnum: the blued Standard model (0802) with a 7.5-inch cold hammer-forged barrel, an unfluted cylinder, hardwood grips and an adjustable rear sight.");
GSX_FEAT_FIN["colt-python-4-25"] = { metal: "stainless", grips: "walnut" };
GSX_FEAT_FIN["smith-wesson-642-no-lock"] = { metal: "stainless", grips: "rubber" };
GSX_FEAT_FIN["ruger-super-blackhawk"] = { metal: "blued", grips: "rosewood" };

// ---------- where to buy (src/real_buy.js), every page read 2026-12-21
Object.assign(GSX_BUY, {
  "fa:colt-python-4-25": [["Palmetto State Armory", "https://palmettostatearmory.com/colt-colt-python-4-25-357-mag-revolver-stainless-python-sp4wts.html", 1448.99],
    ["Colt", "https://www.colt.com/detail-page/colt-python-425", 1699, "maker"]],
  "fa:smith-wesson-642-no-lock": [["Midwest Gun Works", "https://www.midwestgunworks.com/page/mgwi/prod/103810", 469],
    ["KYGUNCO", "https://www.kygunco.com/product/smith-wesson-103810-model-642-airweight-38-spl-p-1-7-8-5rd-no-lock", 494.99],
    ["Palmetto State Armory", "https://palmettostatearmory.com/smith-wesson-642-38spl-no-lock-103810.html", 519.99],
    ["Smith & Wesson", "https://shop.smith-wesson.com/j-frame-103810/", 569, "maker"]],
  "fa:ruger-super-blackhawk": [["Primary Arms", "https://www.primaryarms.com/ruger-super-blackhawk-44-magnum-revolver-6-round-7-5in", 819.99],
    ["KYGUNCO", "https://www.kygunco.com/product/ruger-0802-super-blackhawk-44-rem-mag-7.5", 843.99],
    ["Ruger", "https://www.ruger.com/products/newModelSuperBlackhawkStandard/specSheets/0802.html", 1099, "maker"]],
  "rv-colt-pa": [["Colt", "https://www.colt.com/?p=6912", 79],
    ["KYGUNCO", "https://www.kygunco.com/product/colt-colt-python-anaconda-revolver-optics-plate-black", 79.99],
    ["EuroOptic", "https://www.eurooptic.com/colt-python-anaconda-rmsc-black-oxide-revolver-optics-plate-sp301699", 82.99]],
  "fx-sl-hks-pya": [["Palmetto State Armory", "https://palmettostatearmory.com/hks-a-series-colt-python-38-spl-357-mag-polymer-speedloader-smooth-black-pya.html", 11.29]],
  "fx-gr-ct-lg105": [["Palmetto State Armory", "https://palmettostatearmory.com/crimson-trace-s-w-j-frame-round-butt-defender-series-lasergrip-front-activation-lg-105.html", 186.99],
    ["Crimson Trace", "https://www.crimsontrace.com/products/laser-sights/lasergrips/lg-105-lasergrips-for-smith-wesson-j-frame-round-butt-polymer-grip/01-1870.html", 219.99]],
  "rv-sl-hks-36a": [["Palmetto State Armory", "https://palmettostatearmory.com/hks-revolver-speedloader-36a.html", 11.29]],
  "rv-egw-rg-rmr": [["EGW", "https://egwguns.com/trijicon-rmr-sro-holosun-407c-507c-mount-for-ruger-revolver", 49.99]]
});

// ---------- the builds
GSX_FEAT.push(
  { id: "python", type: "handgun", tab: "Colt Python", role: "Classic .357 with a dot", cal: ".357", plat: "revolver", fa: "colt-python-4-25",
    title: "Colt Python with Colt's own optic plate", gun: "Colt Python (PYTHON-SP4WTS) · .357 Magnum · 4.25\" barrel · 6 shots",
    blurb: "The Python Colt brought back in 2020, almost all polished stainless steel: Colt's own plate takes the rear sight's place under a Holosun 507K, and an HKS speedloader made for the Python carries six more rounds.",
    gunWhat: "A double-action .357 Magnum revolver built almost entirely from stainless steel, polished: six shots, a 4.25-inch barrel with a full-length underlug and a ventilated rib, a replaceable red-ramp front sight, an adjustable rear sight and checkered walnut grips with Colt medallions. Colt put about 30 percent more steel into the top strap than the original had. It fires .38 Special too.",
    gunWhen: "Long sessions at the range with .38 Special, a day after small game, or a revolver to keep for decades: American Rifleman found its single-action pull just under 3 pounds with a clean break, and the double-action pull smooth all the way through.",
    gunBox: ["A red-ramp front sight, an adjustable rear sight and walnut grips", ["coltPy", "psaPy"]],
    gunLinks: [["Palmetto State Armory", "psaPy", "$1,448.99"], ["Colt", "coltPy", "$1,699 MSRP"], ["American Rifleman: Colt Python review", "arPy"]],
    parts: [
      { slot: "optic", id: "gx-holo-507k", what: "Holosun 507K X2: a 2 MOA dot inside a 32 MOA circle, in a housing that weighs about an ounce. The 507K is one of the two footprints Colt names for its plate.",
        when: "Small targets at 25 yards, or eyes that no longer keep a front sight sharp: the dot sits on the target, so the Python's accuracy is easier to use.",
        links: [["Primary Arms: Holosun 507K X2", "paK507"]] },
      { slot: "opticMount", id: "rv-colt-pa", tie: "optic", what: "Colt's own optic plate for the Python and Anaconda (SP301699), cut for the Shield RMSc and Holosun 507K footprints. It takes the rear sight's place and fastens through the rear sight's hole.",
        when: "The Python has no optic cut. This plate puts a dot on the top strap without drilling the frame, and the rear sight can go back on later.",
        links: [["Colt: Python / Anaconda RMSc plate", "coltPlateX"], ["EuroOptic: the same plate", "eoColtPlate"]] },
      { slot: "speedloader", id: "fx-sl-hks-pya", what: "HKS PYA: six .38 Special or .357 Magnum cartridges in a ring, made for the Colt Python. Line it up with the chambers, twist the knob and all six drop in.",
        when: "Loading a revolver one round at a time is slow. With a speedloader in a pocket, the next six are in the cylinder in a few seconds.",
        links: [["Palmetto State Armory: HKS PYA", "psaPya"], ["Pew Pew Tactical: Python review", "pptPy"]] },
    ] },
  { id: "sw642", type: "handgun", tab: "S&W 642", role: "Pocket carry snub", cal: ".38 SPL", plat: "revolver", fa: "smith-wesson-642-no-lock",
    title: "S&W 642 with Crimson Trace Lasergrips", gun: "Smith & Wesson Model 642 No Internal Lock (103810) · .38 Special +P · 1.875\" barrel · 5 shots",
    blurb: "The classic pocket revolver: 14.6 ounces, five shots and a hammer enclosed in the frame, so nothing catches on the way out of a pocket. Crimson Trace's Lasergrips add a red laser, and an HKS speedloader carries five more rounds.",
    gunWhat: "A J-frame Centennial Airweight, S&W's current version of its Model 42: an aluminum-alloy frame in matte silver, a stainless steel barrel and cylinder, five rounds of .38 Special rated for continuous +P use, a double-action-only trigger and no internal lock. Its sights are integral: a ramp on the barrel and a fixed notch on the frame.",
    gunWhen: "Carried every day in a front pocket or an ankle holster, on days a larger pistol stays home: there is no slide to rack, no magazine to seat and no safety to find.",
    gunBox: ["Integral sights and a synthetic grip", ["sw642", "mgw642"]],
    gunLinks: [["Midwest Gun Works", "mgw642", "$469.00"], ["KYGUNCO", "ky642", "$494.99"], ["Palmetto State Armory", "psa642", "$519.99"], ["Smith & Wesson", "sw642", "$569.00"]],
    parts: [
      { slot: "grips", id: "fx-gr-ct-lg105", what: "Crimson Trace LG-105 Lasergrips: a hard polymer grip with a 5 mW red laser built in, for S&W's J-frame round-butt revolvers such as the Centennial and Airweight. The button on the grip's front edge, under your middle finger, turns the laser on as you take hold. It runs on two 2032 batteries.",
        when: "Shooting from an awkward position, or in dim light where the 642's small fixed sights are hard to see: the red dot shows where the barrel points.",
        links: [["Crimson Trace: LG-105", "ctLg105"], ["Crimson Trace: product specifications", "ctLg105Spec"], ["Palmetto State Armory: LG-105", "psaLg105"]] },
      { slot: "speedloader", id: "rv-sl-hks-36a", what: "HKS 36-A: five cartridges in a ring for small five-shot revolvers. HKS lists S&W's Model 42, and S&W calls the 642 the latest version of it. Line it up, twist the knob and all five drop in.",
        when: "Five shots go quickly. A speedloader in the other pocket is the fastest way back to a full cylinder.",
        links: [["Palmetto State Armory: HKS 36A", "psaHks36"]] },
    ] },
  { id: "sbh44", type: "handgun", tab: "Ruger Super Blackhawk", role: "Single-action .44 for hunting", cal: ".44 MAG", plat: "revolver", fa: "ruger-super-blackhawk",
    title: "Ruger Super Blackhawk with a red dot", gun: "Ruger New Model Super Blackhawk (0802) · .44 Magnum · 7.5\" barrel · 6 shots",
    blurb: "Ruger's big single-action .44 Magnum, set up for hunting: EGW's mount takes the rear sight's place and carries a Holosun 507C red dot.",
    gunWhat: "A blued steel single-action revolver: six shots of .44 Magnum (it fires .44 Special too), a 7.5-inch cold hammer-forged barrel, an unfluted cylinder, a Dragoon-style trigger guard, a wide target hammer, hardwood grips, a ramp front sight and an adjustable rear. You cock the hammer for each shot, and load and unload one chamber at a time through the loading gate. It weighs 48 ounces.",
    gunWhen: "Deer or hogs at handgun range, from a stand or a ground blind: 48 ounces of steel take up much of the .44 Magnum's recoil, and a single-action trigger breaks light and clean.",
    gunBox: ["Hardwood grips, a ramp front sight and an adjustable rear sight", ["rgSbh"]],
    gunLinks: [["Primary Arms", "paSbh", "$819.99"], ["KYGUNCO", "kySbh", "$843.99"], ["Ruger", "rgSbh", "$1,099 MSRP"], ["Handguns: Ruger Super Blackhawk", "hgSbh"]],
    parts: [
      { slot: "optic", id: "po-507c", what: "Holosun HS507C X2: a red dot with a 2 MOA dot, a 32 MOA circle or both, a solar cell as backup and a battery tray on the side. It sits on EGW's mount, where the rear sight was.",
        when: "Dawn and dusk, when deer move and iron sights fade to grey: a lit dot shows up on the animal, and the circle is quick to find." },
      { slot: "opticMount", id: "rv-egw-rg-rmr", tie: "optic", what: "EGW's mount for Ruger revolvers (49520), cut for the Trijicon RMR footprint the 507C shares: 7075 aluminum, hard-coat black. It takes the place of the adjustable rear sight on the Blackhawk, Super Blackhawk and other Rugers, and the rear sight can be put back.",
        when: "The Super Blackhawk has no rail and no optic cut. This mount is what puts a red dot on it.",
        links: [["EGW: Ruger revolver RMR mount", "egwRgX"]] },
    ] }
);

// More hammer-fired pistols (12-21), after the FNX-45 Tactical: Beretta M9A4, CZ Shadow 2 OR, CZ P-09 C Nocturne (all
// 9mm). Every page below was read 2026-12-21 unless its line says otherwise.
gsxBuildFaPrice("beretta-m9a4-full-size", 1149, "retail", "Midwest Gun Works", "https://www.midwestgunworks.com/page/mgwi/prod/js92m9a4gm", "Beretta M9A4 G 9mm 5.1\" 18rd, tan, optics ready, threaded (JS92M9A4GM)");
gsxBuildFaPrice("cz-shadow-2-optics-ready", 1439.99, "retail", "Brownells", "https://www.brownells.com/guns/handguns/semi-auto-handguns/shadow-2-optic-ready-9mm-191-4.89/", "CZ Shadow 2 Optic Ready 9mm 19+1 4.89\" (91251)");
gsxBuildFaPrice("cz-p-09-c-nocturne", 566.99, "retail", "Brownells", "https://www.brownells.com/guns/handguns/semi-auto-handguns/p-09-c-nocturne-9mm-luger-semi-auto-handgun/", "CZ P-09 C Nocturne 9mm 3.74\" with two 15-round magazines (91660)");
gsxBuildPrice("fit-egw-s2-rmr", 49.99, "msrp", "EGW", "https://egwguns.com/trijicon-rmr-sight-for-cz-shadow-2-compact-shadow-2-p10c-p10f-p10s-optics-ready/", "EGW plate 49562 for the CZ Shadow 2 OR cut: Trijicon RMR and SRO, Holosun 407C and 507C");
gsxBuildPrice("fit-ber90-trij", 69, "msrp", "Beretta", "https://www.beretta.com/en-us/product/beretta-90-series-rdo-plate--trijicon-pattern-EUS03052", "Beretta 90 Series Red Dot Optic Plate Kit, Trijicon footprint (EUS03052)", "2026-12-20");

gsxBuildSrc("mgwM9a4", "Midwest Gun Works: Beretta M9A4 G 9mm 5.1\" 18rd, tan, optics ready, threaded (JS92M9A4GM), $1,149.00, sold out when read 12-21: 5.1\" barrel threaded 1/2x28, 18 rounds, three sand-resistant magazines, aluminum frame, polymer grips and an extra wrap-around grip, removable night sights, a proprietary slide cut with a blank plate, decock-only levers, a 3-slot Picatinny rail, a beveled magazine well", "https://www.midwestgunworks.com/page/mgwi/prod/js92m9a4gm");
gsxBuildSrc("paM9a4", "Primary Arms: Beretta M9A4 Optic Ready 9mm with threaded barrel, 5.1\", FDE, 3x 18rd mags (JS92M9A4GM), $1,149.00, out of stock when read 12-21: 1/2x28 thread, Cerakote flat dark earth, Type G decocker, XTREME short-reset trigger, dovetailed tritium night sights; five optic plates sold separately", "https://www.primaryarms.com/beretta-m9a4-optic-ready-9mm-pistol-with-threaded-barrel-5-1-fde-3x-18rd-mags");
gsxBuildSrc("mgwM9a4Tg", "Midwest Gun Works: Beretta M9A4 Thin Grips (JGM9A4TG), $12.95, sold out when read 12-21: Beretta's factory grips for the M9A4 series in 9mm, molded from flat dark earth polymer with the Beretta logo", "https://midwestgunworks.com/page/mgwi/prod/jgm9a4tg");
gsxBuildSrc("berM9a4", "Beretta: M9A4 Full Size (FA0060), starting from $1,249.00 when read 12-21: universal decock-only (G) slide, enhanced short-reset Xtreme trigger, removable front sight and dovetailed tritium night sights, Vertec frame with thin grips, built-in 3-slot Picatinny rail, FDE finish, 15 or 18-round magazines; the slide's optic cut ships with blanking covers and five plate styles are sold separately (optic not included)", "https://www.beretta.com/en-us/m9a4-full-size/");
gsxBuildSrc("berPlTrij", "Beretta: 90 Series Red Dot Optic Plate Kit, Trijicon footprint (EUS03052), $69.00 when read 12-20: for the optic-ready 92X, 92GTS, M9A4 and 92XI slides", "https://www.beretta.com/en-us/product/beretta-90-series-rdo-plate--trijicon-pattern-EUS03052");
gsxBuildSrc("slTlr1Fit", "Streamlight: TLR-1 / TLR-2 series compatibility list (revised 02/11/2025): Vertec, 92A1, 96A1, M9A1, M9A3, M9A4 and 92X with the 1913 rail key", "https://www.streamlight.com/docs/default-source/compatibility-list/tlr_compatibility_list.pdf?sfvrsn=2");
gsxBuildSrc("brS2or", "Brownells: CZ Shadow 2 Optic Ready 9mm 19+1 4.89\" (91251), $1,439.99, in stock when read 12-21: cold-hammer-forged blued barrel, not threaded; 8.53\" long; 46.5 oz; fiber-optic front and a serrated black HAJO rear, click-adjustable for elevation and drift-adjustable for windage; steel frame in black Polycoat; nitride slide; thin checkered blue aluminum grips; ambidextrous manual safety", "https://www.brownells.com/guns/handguns/semi-auto-handguns/shadow-2-optic-ready-9mm-191-4.89/");
gsxBuildSrc("paS2or", "Primary Arms: CZ Shadow 2 Optic Ready 9mm, 4.89\", blue, 3x 19rd mags (91251), $1,459.99, in stock when read 12-21: red fiber-optic front, adjustable rear, blue aluminum grips, ambidextrous safety, a swappable three-position extended magazine release", "https://www.primaryarms.com/cz-75-shadow-2-9mm-pistol-blue-grips-19-round");
gsxBuildSrc("czS2orX", "CZ: Shadow 2 OR, from $1,649 MSRP (page copy of 12-18): DA 10.3 lbf, SA 3.3 lbf; the Optics-Ready model, made for the IPSC Production Optics division", "https://www.czfirearms.com/en-us/products/pistols/cz-shadow-2-series/cz-shadow-2-or");
gsxBuildSrc("egwS2Pl", "EGW: plate 49562 for the factory optics-ready cut of the CZ Shadow 2 OR, Shadow 2 Compact OR and P-10 C, F and S OR, $49.99, in stock when read 12-21: Trijicon RMR, RMR HD and SRO; Holosun 407C, 507C, 508T and 507Comp; 7075 aluminum, Type III hardcoat; two 6-32 screws; minor fitting may be needed and EGW recommends a qualified gunsmith install and check it", "https://egwguns.com/trijicon-rmr-sight-for-cz-shadow-2-compact-shadow-2-p10c-p10f-p10s-optics-ready/");
gsxBuildSrc("brP09c", "Brownells: CZ P-09 C Nocturne 9mm 3.74\" (91660, two 15-round magazines), $566.99, in stock when read 12-21: cold-hammer-forged barrel; 7.3\" long, 5.4\" high, 1.5\" wide; 26.1 oz; luminescent three-dot sights; an optics-ready interface for Shield RMS and Holosun K footprints, no plate; fiberglass-reinforced polymer frame with three backstraps; interchangeable ambidextrous safety levers and a decocker; MIL-STD-1913 rail; Omega trigger, SA 4.7 lb, DA 9.9 lb", "https://www.brownells.com/guns/handguns/semi-auto-handguns/p-09-c-nocturne-9mm-luger-semi-auto-handgun/");
gsxBuildSrc("czP09c", "CZ: P-09 C Nocturne, from $649 MSRP (page copy of 12-10): hammer-fired, DA/SA, SA 4.7 lbs, DA 9.9 lbs; user-swappable safety and decocking levers; fiberglass-reinforced polymer frame", "https://www.czfirearms.com/en-us/products/pistols/cz-p-09-nocturne-series/cz-p-09-c-nocturne");
gsxBuildSrc("czNoctX", "CZ: CZ presents the new CZ P-09 Nocturne series (Aug 15, 2024): an Optics-Ready interface compatible with Shield RMS and Holosun K footprints, to mount optics directly on the slide", "https://www.czfirearms.com/news/cz-presents-the-new-cz-p-09-nocturne-series");
gsxBuildSrc("sfX300", "SureFire: X300U-B, $379.00 to $399.00 when read 12-21: 1,000 lumens, 11,300 candela, two 123A batteries, 1.25 hours on high, 4.1 oz, 3.76 in long; attaches to Universal and Picatinny accessory rails", "https://surefire.com/x300u-b");

// ---------- how each pistol ships. The slides stay the platform's own (the optic fit in real_fit_hf.js reads them).
gsxBuildFactory("hammer", "beretta-m9a4-full-size", "m9a4", {
  // gsxBer: drawn as a Beretta 92 (open-top slide on top of the frame; real_hammer_ber.js)
  frame: ["hf-fr-alloy", "Beretta", "Vertec-style aluminum frame with a 3-slot Picatinny rail", "A straight Vertec backstrap, thin grips, a beveled magazine well and a three-slot Picatinny rail. It is the serialised part.", { gsxBer: 1 }],
  barrel: ["hf-bb-thr", "Beretta", "5.1\" barrel, threaded 1/2x28", "Stands out ahead of the slide, threaded 1/2x28 for a muzzle device or suppressor."],
  trigger: ["hf-tr-srt", "Beretta", "Xtreme short-reset trigger", "Beretta's short-reset trigger: a long double-action pull, then short single-action pulls."],
  controls: ["hf-ct-decock", "Beretta", "Decock-only (G) levers", "The levers on the slide only lower the hammer; there is no manual safety to switch off."],
  grips: ["hf-gr-poly", "Beretta", "Vertec-style thin grips", "Thin flat dark earth polymer panels, aggressively textured; an extra wrap-around grip comes in the box."],
  magazine: ["hf-mag-17", "Beretta", "18-round sand-resistant magazine", "One of the three 18-round magazines in the box.", { rounds: 18 }],
  sights: ["hf-ps-night", "Beretta", "Dovetailed tritium night sights", "Tritium front and rear in dovetails; the front sight is removable."],
  hammer: ["hf-hm-skel", "Beretta", "Rounded hammer with a hole through the spur", "As on Beretta's own photos of the M9A4: a round spur ringed round a hole, black like the levers."],
}, "Beretta's M9A4 Full Size: the M9's design with an optics-ready slide, a decock-only (G) slide, a short-reset trigger, a Vertec-style straight backstrap, a 5.1-inch barrel threaded 1/2x28 and 18-round magazines, in flat dark earth.");
gsxBuildFactory("hammer", "cz-shadow-2-optics-ready", "s2or", {
  // gsxS2: drawn as CZ's Shadow 2 OR (its long steel frame and slide, panels, pad, trigger and levers; real_hammer_s2.js)
  frame: ["hf-fr-steel", "CZ", "Steel frame, black Polycoat", "Much of the pistol's 46.5 ounces, which keeps it flat between shots. It is the serialised part.", { gsxS2: 1 }],
  barrel: ["hf-bb-std", "CZ", "4.89\" cold-hammer-forged barrel", "Blued and not threaded."],
  trigger: ["hf-tr-da", "CZ", "Double-action/single-action trigger, 10.3 lb and 3.3 lb", "CZ's figures: a 10.3-pound double-action pull for the first shot, then a 3.3-pound single action."],
  controls: ["hf-ct-ambi", "CZ", "Ambidextrous manual safety", "A thumb safety on each side of the frame."],
  // gsxAlu: the blue anodized look the realism work draws for these grips (it keeps the "alu" style; without that
  // work merged the field does nothing)
  grips: ["hf-gr-alu", "CZ", "Thin blue aluminum grips", "Checkered aluminum panels, thinner than polymer ones.", { gsxAlu: "czBlue" }],
  magazine: ["hf-mag-20", "CZ", "19-round magazine", "One of the three 19-round magazines Primary Arms lists in the box.", { rounds: 19 }],
  sights: ["hf-ps-fiber", "CZ", "Red fiber-optic front, adjustable HAJO rear", "The rear clicks for elevation and drifts for windage. It sits on the cover plate an optic plate replaces."],
}, "CZ's all-steel Shadow 2 in its optics-ready version: a 4.89-inch cold-hammer-forged barrel, a 3.3-pound single-action pull, ambidextrous thumb safeties, blue aluminum grips and 19-round magazines, made for IPSC's Production Optics division.");
gsxBuildFactory("hammer", "cz-p-09-c-nocturne", "p09c", {
  // gsxP09: drawn as CZ's P-09 C Nocturne (polymer frame up the slide's sides, Nocturne grip; real_hammer_p09.js)
  frame: ["hf-fr-alloy", "CZ", "Polymer frame with a MIL-STD-1913 rail", "Fiberglass-reinforced polymer with three interchangeable backstraps. It is the serialised part.", { gsxP09: 1 }],
  barrel: ["hf-bb-std", "CZ", "3.74\" cold-hammer-forged barrel", "Not threaded; CZ's suppressor-ready SR models have the threaded barrel."],
  trigger: ["hf-tr-da", "CZ", "Omega double-action/single-action trigger", "CZ's figures: single action 4.7 lb, double action 9.9 lb."],
  controls: ["hf-ct-decock", "CZ", "Ambidextrous decocking levers", "Decocking levers on both sides; CZ makes them swappable for manual safety levers."],
  grips: ["hf-gr-poly", "CZ", "Polymer grip with three backstraps"],
  magazine: ["hf-mag-15", "CZ", "15-round magazine", "One of the two 15-round magazines in the box."],
  sights: ["hf-ps-3dot", "CZ", "Luminescent three-dot sights", "Three dots that glow after they have been in the light."],
}, "CZ's compact hammer-fired 9mm: a fiberglass-reinforced polymer frame, a 3.74-inch barrel, 15-round magazines and a slide that takes Shield RMS and Holosun K-footprint red dots directly, with no plate.");
GSX_FEAT_ZONES.hammer = { slide: ["fde"], metal: ["fde"] };
// the Ruger American Gen II ships in Ruger's gun metal gray Cerakote with a gray splatter stock (spec sheet 46902)
GSX_FEAT_FIN["ruger-american-gen2-308"] = { metal: "gunmetal", furniture: "splatter" };
GSX_FEAT_ZONES.bolt = { metal: ["gunmetal"], furniture: ["splatter"] };
// the Bergara B-14 HMR (B14S352C) ships in graphite black Cerakote with the brown speckled stock (Bergara's photo; Sportsman's
// lists it as "Graphite Black Cerakote/Brown"); the speckle is drawn by the splatter shader in its spot mode (real_render.js)
GSX_FEAT_FIN["bergara-b14-hmr-65cm"] = { metal: "graphite", furniture: "speckle" };
GSX_FEAT_FIN["ruger-precision-rifle"] = { metal: "black", furniture: "smokedbronze" };   // the 18095: Smoked Bronze Cerakote chassis, black steel
GSX_FEAT_ZONES.bolt.metal.push("graphite"); GSX_FEAT_ZONES.bolt.furniture.push("speckle");
GSX_FEAT_ZONES.bolt.furniture.push("smokedbronze");   // the Ruger Precision Rifle 18095's chassis
// Beretta's own M9A4 thin grips (JGM9A4TG) are "molded from sturdy flat dark earth polymer" (Midwest Gun Works)
GSX_FEAT_FIN["beretta-m9a4-full-size"] = { slide: "fde", metal: "fde", grips: "fde" };
GSX_FEAT_FIN["cz-shadow-2-optics-ready"] = { slide: "nitride", metal: "black" };
GSX_FEAT_FIN["cz-p-09-c-nocturne"] = { slide: "black", metal: "black" };
// each is drawn on the platform's 4.4 or 5 inch slide; the size button gives its own barrel
GSX_FEAT_LEN["beretta-m9a4-full-size"] = [5.1, "Beretta's optics-ready M9A4 slide, 5.1\" threaded barrel"];
GSX_FEAT_LEN["cz-shadow-2-optics-ready"] = [4.89, "CZ's optics-ready Shadow 2 slide, 4.89\" barrel"];
GSX_FEAT_LEN["cz-p-09-c-nocturne"] = [3.74, "CZ's compact slide, cut for Shield RMS and Holosun K dots, 3.74\" barrel"];

// ---------- where to buy (src/real_buy.js), every page read 2026-12-21
Object.assign(GSX_BUY, {
  "fa:beretta-m9a4-full-size": [["Midwest Gun Works", "https://www.midwestgunworks.com/page/mgwi/prod/js92m9a4gm", 1149],
    ["Primary Arms", "https://www.primaryarms.com/beretta-m9a4-optic-ready-9mm-pistol-with-threaded-barrel-5-1-fde-3x-18rd-mags", 1149],
    ["Beretta", "https://www.beretta.com/en-us/m9a4-full-size/", 1249, "maker"]],
  "fa:cz-shadow-2-optics-ready": [["Brownells", "https://www.brownells.com/guns/handguns/semi-auto-handguns/shadow-2-optic-ready-9mm-191-4.89/", 1439.99],
    ["Primary Arms", "https://www.primaryarms.com/cz-75-shadow-2-9mm-pistol-blue-grips-19-round", 1459.99],
    ["CZ", "https://www.czfirearms.com/en-us/products/pistols/cz-shadow-2-series/cz-shadow-2-or", 1649, "maker"]],
  "fa:cz-p-09-c-nocturne": [["Brownells", "https://www.brownells.com/guns/handguns/semi-auto-handguns/p-09-c-nocturne-9mm-luger-semi-auto-handgun/", 566.99],
    ["CZ", "https://www.czfirearms.com/en-us/products/pistols/cz-p-09-nocturne-series/cz-p-09-c-nocturne", 649, "maker"]],
  "fit-ber90-trij": [["Beretta", "https://www.beretta.com/en-us/product/beretta-90-series-rdo-plate--trijicon-pattern-EUS03052", 69, "maker"]],
  "fit-egw-s2-rmr": [["EGW", "https://egwguns.com/trijicon-rmr-sight-for-cz-shadow-2-compact-shadow-2-p10c-p10f-p10s-optics-ready/", 49.99, "maker"]],
});
GSX_FEAT.push(
  { id: "m9a4", type: "handgun", tab: "Beretta M9A4", role: "Duty 9mm with a dot and a light", cal: "9MM", plat: "hammer", fa: "beretta-m9a4-full-size",
    title: "Beretta M9A4 with an RMR and a light", gun: "Beretta M9A4 (JS92M9A4GM) · 9mm · 5.1\" threaded barrel · 18+1",
    blurb: "The M9's newest descendant: an optics-ready 92 in flat dark earth with a decock-only slide, 18-round magazines and a threaded barrel. Here it carries a Trijicon RMR on Beretta's own plate and a Streamlight TLR-1 HL.",
    gunWhat: "A double-action/single-action 9mm on Beretta's 92 design: a slide cut for Beretta's red dot plates, decock-only (G) levers and no manual safety, a short-reset Xtreme trigger, a Vertec-style straight backstrap with thin flat dark earth polymer grips, dovetailed tritium night sights, a three-slot Picatinny rail and a 5.1-inch barrel threaded 1/2x28. The slide and frame are in flat dark earth Cerakote.",
    gunWhen: "For someone who wants the M9's feel with a red dot and a light, at home or in training: the first shot is a long double-action pull, the rest are short single-action pulls, and the decocker lowers the hammer with no safety lever to remember.",
    gunBox: ["Three 18-round magazines, tritium night sights, an extra wrap-around grip and a blanking cover on the optic cut", ["mgwM9a4", "berM9a4"]],
    gunLinks: [["Midwest Gun Works", "mgwM9a4", "$1,149"], ["Primary Arms", "paM9a4", "$1,149"], ["Beretta", "berM9a4", "from $1,249"]],
    parts: [
      { slot: "optic", id: "po-rmr", what: "Trijicon RMR Type 2: the open red dot that duty pistols are measured against, on the M9A4's slide through Beretta's Trijicon-footprint plate.",
        when: "In low light or in a hurry, one dot on the target is faster to use than lining up a front and a rear sight." },
      { slot: "opticPlate", id: "fit-ber90-trij", tie: "optic", what: "Beretta's own plate kit (EUS03052) for Trijicon-footprint sights, with its screws. It takes the blanking cover's place on the slide.",
        when: "The M9A4's cut takes one of Beretta's five plates; this is the one for the RMR, and for the SRO and Holosun's 507C too. No plate comes with the pistol.",
        links: [["Beretta: Trijicon-footprint plate", "berPlTrij"]] },
      { slot: "light", id: "pl-tlr1", what: "Streamlight TLR-1 HL: 1,000 lumens and 20,000 candela from two CR123A batteries, on the M9A4's Picatinny rail. Streamlight's fit list names the M9A4 with its 1913 rail key.",
        when: "Home defense at night: see who is in the room before anything else.",
        links: [["Streamlight: TLR-1 fit list", "slTlr1Fit"]] },
    ] },
  { id: "s2or", type: "handgun", tab: "CZ Shadow 2 OR", role: "Steel-frame match pistol", cal: "9MM", plat: "hammer", fa: "cz-shadow-2-optics-ready",
    title: "CZ Shadow 2 OR with a Trijicon SRO", gun: "CZ Shadow 2 OR (91251) · 9mm · 4.89\" barrel · 19+1",
    blurb: "CZ's all-steel competition pistol in its optics-ready version, made for IPSC's Production Optics division. Here it carries a Trijicon SRO, the big-window dot, on EGW's aluminum plate.",
    gunWhat: "A 46.5-ounce, steel-framed double-action/single-action 9mm: a 4.89-inch cold-hammer-forged barrel, a 10.3-pound double-action and 3.3-pound single-action pull (CZ's figures), thumb safeties on both sides, thin blue aluminum grips, a red fiber-optic front sight and an adjustable HAJO rear. The slide is cut for optic plates.",
    gunWhen: "Matches: the steel frame's weight soaks up recoil and the light single-action pull helps on fast, precise shots. At 46.5 ounces it is a range and match gun more than a carry gun.",
    gunBox: ["Three 19-round magazines, a red fiber-optic front sight and an adjustable rear sight", ["paS2or", "brS2or"]],
    gunLinks: [["Brownells", "brS2or", "$1,439.99"], ["Primary Arms", "paS2or", "$1,459.99"], ["CZ", "czS2orX", "from $1,649 MSRP"]],
    parts: [
      { slot: "optic", id: "gx-trij-sro", what: "Trijicon SRO with a 2.5 MOA red dot: a large round window, a CR2032 battery loaded from the top so the sight stays on the slide, and windage and elevation set by hand in 1 MOA clicks.",
        when: "A big window makes the dot easier to find when the pistol comes up fast between targets." },
      { slot: "opticPlate", id: "fit-egw-s2-rmr", tie: "optic", what: "EGW's 7075 aluminum plate (49562) for RMR-footprint sights on the Shadow 2 OR's factory cut, with two screws.",
        when: "It replaces CZ's cover plate, and the rear sight comes off with that cover, so the SRO becomes the sight. EGW says minor fitting may be needed and recommends a gunsmith install and check it.",
        links: [["EGW: plate 49562", "egwS2Pl"]] },
    ] },
  { id: "p09c", type: "handgun", tab: "CZ P-09 C Nocturne", role: "Compact 9mm with an enclosed dot", cal: "9MM", plat: "hammer", fa: "cz-p-09-c-nocturne",
    title: "CZ P-09 C Nocturne with an EPS Carry", gun: "CZ P-09 C Nocturne (91660) · 9mm · 3.74\" barrel · 15+1",
    blurb: "A compact hammer-fired 9mm whose slide takes a red dot directly, with no plate. Here it wears Holosun's enclosed EPS Carry and a SureFire X300U-B.",
    gunWhat: "A double-action/single-action compact with a fiberglass-reinforced polymer frame and a 3.74-inch cold-hammer-forged barrel: 26.1 ounces, a 4.7-pound single-action and 9.9-pound double-action pull (CZ). The slide is cut for Shield RMS and Holosun K-footprint dots, and the frame has a MIL-STD-1913 rail, three backstraps and decocking levers that swap for safety levers.",
    gunWhen: "A compact for the nightstand, the car or a duty-style holster: small enough to handle easily, with a rail for a full-size light.",
    gunBox: ["Two 15-round magazines and three backstraps", ["brP09c"]],
    gunLinks: [["Brownells", "brP09c", "$566.99"], ["CZ", "czP09c", "from $649 MSRP"], ["CZ: the Nocturne series", "czNoctX"]],
    parts: [
      { slot: "optic", id: "po-eps", what: "Holosun EPS Carry: a red dot sealed inside its own housing, screwed straight onto the slide's K-footprint cut with no plate.",
        when: "Enclosed, so rain, lint and dust cannot settle on the emitter and block the dot: a good match for a pistol that rides in a holster." },
      { slot: "light", id: "pl-x300", what: "SureFire X300U-B: 1,000 lumens and 11,300 candela from two 123A batteries, on the frame's MIL-STD-1913 rail. SureFire says it fits Picatinny and Universal rails.",
        when: "See and identify what is in a dark room before anything else.",
        links: [["SureFire: X300U-B", "sfX300"]] },
    ] }
);
