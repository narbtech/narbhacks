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
// suppressor as its base, or the id of the catalog part it is the same suppressor as (for the suppressor planner).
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
  gsxBuildCopy(plat, "light", "li-m600", "fx-li-m640df", { name: "M640DF Scout Light Pro Dual Fuel", price: 341,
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
  frame: ["hf-fr-alloy", "FN", "Polymer frame with a MIL-STD-1913 rail", "Polymer frame with replaceable steel frame rails and an accessory rail under the dust cover. It is the serialised part."],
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
