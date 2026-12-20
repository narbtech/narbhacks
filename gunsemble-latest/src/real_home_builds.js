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
function gsxBuildPrice(id, usd, kind, pub, u, t) { GSX_PRICE[id] = { usd: usd, kind: kind, pub: pub, u: u, t: t, d: GSX_BUILDS_CHECKED }; }
function gsxBuildFaPrice(id, usd, kind, pub, u, t) { GSX_FA_PRICE[id] = { usd: usd, kind: kind, pub: pub, u: u, t: t, d: GSX_BUILDS_CHECKED }; }
function gsxBuildSrc(k, t, u) { GSX_HOME_SRC[k] = { t: t, u: u }; }
function gsxBuildCopy(plat, slot, baseId, id, patch, sameCan) { (GSX_FEAT_ADD[plat] = GSX_FEAT_ADD[plat] || []).push([slot, baseId, id, patch, !!sameCan]); }
// How one firearm ships. parts: { slot: a catalog part's id | null (nothing in that slot) | [baseId, brand, name, blurb] },
// where the array is a copy of a catalog part under the maker's own name, listed only on this firearm (id ff-<key>-<slot>).
function gsxBuildFactory(plat, faId, key, parts, summary) {
  var fac = {};
  Object.keys(parts).forEach(function (slot) {
    var v = parts[slot];
    if (v && typeof v === "object") {
      var id = "ff-" + key + "-" + slot.toLowerCase(), patch = { brand: v[1], name: v[2], p: Object.assign({}, v[4] || {}, { gsxOnlyFa: faId }) };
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
GSX_FEAT_TXT["li-m600"] = { what: "SureFire M600DF Scout Light: 1,500 lumens on the rail, switched by the support hand without letting go of the rifle.",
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
gsxBuildCopy("ar15", "bcg", "bcg-phos", "ff-ar-bcg", { brand: "Factory", name: "Bolt carrier group", blurb: "The bolt carrier group the rifle ships with." });
gsxBuildCopy("ar15", "magazine", "mag-pmag30", "ff-ar-mag30", { brand: "Factory", name: "30-round magazine", blurb: "The magazine the rifle ships with." });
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
      { slot: "light", id: "li-m600", tie: "handguard" },
      { slot: "foregrip", id: "fg-vert", tie: "handguard", what: "BCM's short vertical grip on the handguard's bottom M-LOK slot, an index point for the support hand.",
        when: "Holding the rifle steady on a target for a long time, or bracing it against a barricade or a door frame." },
      { slot: "sling", id: "af-sl-vcas" },
    ] },
  { id: "sport3", type: "ar", tab: "S&W M&P15 Sport III", role: "First AR on a budget", cal: "5.56", plat: "ar15", fa: "smith-wesson-mp15-sport-iii",
    title: "A first AR, done right", gun: "Smith & Wesson M&P15 Sport III · 5.56 NATO · 16\" barrel",
    blurb: "An $799 rifle and about $440 of add-ons: a red dot that comes with its mount, backup sights, a light and a sling. Everything a first rifle needs and nothing it does not.",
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
      { slot: "light", id: "li-m600" },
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
      { slot: "light", id: "li-m600", when: "Clearing your own house in the dark: a short rifle is easier to move with, and the light lets you identify before anything else." },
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
