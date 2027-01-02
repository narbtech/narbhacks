// ---------- optic fit on the bolt-action platform (2026-12-20, Dominic: every firearm gets only the optics that fit it,
// with the mounts each one needs, researched maker by maker).
// A bolt-action rifle carries its scope on what sits on top of the receiver, and that differs by maker:
// - many come with their own Picatinny rail, screwed on or machined into the receiver (Ruger's American Gen II and
//   RPR, Tikka's CTR, UPR, TAC A1 and Super Varmint, the precision rifles);
// - many more ship drilled and tapped with no base at all, for bases made to their maker's own hole pattern
//   (Remington 700 pattern, Tikka, Winchester Model 70, XPR, Browning's X-Lock, Howa/Vanguard, Weatherby 307...),
//   often in a short- and a long-action length;
// - a few come with factory two-piece bases (Savage Axis II XP, Mossberg Patriot, Remington 783), and Ruger's No. 1
//   has integral mounts on its quarter rib for Ruger's own rings.
// The base app's Scope base slot (a generic flat base, a Seekins and an EGW 20 MOA base, all Remington 700 short
// action) stays for the base bolt rifle (no catalogued gun). On a catalogued rifle the slot lists what is real for it:
// its own rail (comes with it, adds nothing), or the bases made for its receiver (priced, maker named, what each
// fits; a drilled rifle starts with no base, and the first one listed is fitted for you when you pick an optic), and
// "check" verdicts where the maker doesn't say enough (action length, lug count, receiver type).
// Rings must match the scope's tube: Vortex's 34 mm rings, and the 30 mm and 1-inch rings real_home_builds.js adds
// (p.gsxTube), are blocked on a scope with another tube on every bolt build.
// Optics: scopes and low-power scopes ride in rings; red dots and holographic sights clamp on with the mount in their
// box; the MRO and the ACOG TA31 here come without a mount for a flat rail, so they are not listed on a catalogued
// rifle. Hooks in src/hooks.py ("bolt-action optic fit"): the parts join the Scope base slot, gsxBoltReconcile follows
// the base reconcile ngt, gsxBoltAssemble names the base drawn (agt), gsxBoltBlocked adds the ring tube check (N2),
// and real_fit.js routes the bolt rifle's verdicts, lists and notes here.

// ---- sources (read 12-20)
(function () {
  var D = "2026-12-20";
  var M = function (u, pub, t) { return gsxFitS(u, pub, "manufacturer", t, D); };
  var R = function (u, pub, t) { return gsxFitS(u, pub, "retailer", t, D); };
  var O = function (u, pub, t) { return gsxFitS(u, pub, "other", t, D); };
  Object.assign(GSX_FIT_SRC, {
    // bases
    boEgwR700: M("https://egwguns.com/remington-700-picatinny-rails-all-egw-options/", "EGW", "Remington 700 Picatinny rails, all EGW options: Standard Duty (6061 aluminium) short action 0 MOA 40000 and 20 MOA 40002, long action 0 MOA 40100 and 20 MOA 40102, $39.99 each; for 700-footprint rifles, many Bergara B14 models among them"),
    boEgwLa20: M("https://egwguns.com/remington-700-721-725-sauer-100-101-bergara-b14-long-action-picatinny-rail-20-moa", "EGW", "Remington 700/721/725, Sauer 100/101, Bergara B14 long action Picatinny rail, 20 MOA (40102, $39.99): 6061-T6 aluminium, #6-48 x 1/4 screws; Bergara B14 long action models with #6 screws"),
    boEgwLen: M("https://egwguns.com/short-or-long-action/", "EGW", "Short or long action?: Remington 700 short action .223, .22-250, .243, .260, 6.5 Creedmoor, 7mm-08 and .308; long action .25-06, .270, .280, .30-06, 7mm Rem Mag, .300 Win Mag, .338 and .375; Winchester 70 short action (post-1964) .223, .22-250, .243 and .308"),
    boEgwTikka: M("https://egwguns.com/tikka-t3-t3x-picatinny-rails/", "EGW", "Tikka T3/T3x Picatinny rails: Standard Duty 0 MOA 44000 and 20 MOA 44002, $39.99 each; for the TAC A1 only, 20 MOA 80512 and 30 MOA 80513, $69.99 each, which do not fit standard T3 or T3x receivers"),
    boEgwTikka0: M("https://egwguns.com/tikka-t3-t3x-picatinny-rail-0-moa", "EGW", "Tikka T3/T3x Picatinny rail, 0 MOA (44000, $39.99): 6061-T6 aluminium, #6-48 x 1/4 screws (rifles made after 2004); fits the T3x Lite, Superlite, Compact Tactical Rifle, Varmint and Super Varmint; the TAC A1 needs its own"),
    boEgwSavRb: M("https://egwguns.com/savage-round-back-short-action-picatinny-rail-0-moa", "EGW", "Savage round back short action Picatinny rail, 0 MOA (41000, $39.99): 6061-T6, #6-48 and #8-40 screws included; Savage 10, 11, 12, 14, 16 and 110 short actions with a round rear receiver, not flat-back receivers or the Axis/Edge; 20 MOA 41002, $39.99"),
    boEgwAxis: M("https://egwguns.com/savage-edge-axis-axis-ii-axis-xp-picatinny-rail-0-moa", "EGW", "Savage Edge/Axis/Axis II/Axis XP Picatinny rail, 0 MOA (41800, $39.99): 6061-T6, #6-48 and #8-40 screws included; every Axis and Edge has the same receiver length; it replaces the flimsy two-piece bases that came with the package rifle"),
    boEgwW70Sa: M("https://egwguns.com/winchester-70-short-action-picatinny-rail-0-moa", "EGW", "Winchester 70 short action Picatinny rail, 0 MOA (42000, $39.99): 6061-T6, #6-48 x 1/4 screws; not WSM actions (the Winchester Coyote in .243 and some Featherweight Compacts in 6.5 Creedmoor need EGW's WSM rail); 20 MOA 42002, $39.99"),
    boEgwW70La: R("https://www.midwestgunworks.com/page/mgwi/prod/egw-42100", "Midwest Gun Works", "EGW Picatinny rail scope mount, Winchester Model 70 long action, 0 MOA (42100, $35.99, sold out when read): black anodized aluminium, #6-48 x 1/4 screws; Model 70 post-1964 long actions and all pre-1964 rifles"),
    boEgwXpr: M("https://egwguns.com/winchester-xpr-short-action-picatinny-rail-0-moa", "EGW", "Winchester XPR short action Picatinny rail, 0 MOA (42603, $39.99): 6061-T6, #8-40 x 1/4 screws; will not fit any Model 70; 20 MOA 42604, $39.99"),
    boBrnRail: M("https://www.browning.com/products/shooting-accessories/scope-rings-bases/xbolt-picatinny-rail-20-moa.html", "Browning", "X-Bolt Picatinny rail, 20 MOA: short action 12521 and long action 12522, $99.99 each, aluminium alloy; for Browning X-Bolt and X-Bolt 2 rifles only"),
    boEgwHowaSa: M("https://egwguns.com/howa-1500-weatherby-vanguard-short-action-picatinny-rail-0-moa/", "EGW", "Howa 1500 / Weatherby Vanguard short action Picatinny rail, 0 MOA (48110, $39.99): #6-48 x 1/4 screws; Howa 1500 and Weatherby Vanguard short actions, not the Howa Superlite"),
    boEgwHowaLa: M("https://egwguns.com/howa-1500-weatherby-vanguard-long-action-picatinny-rail-0-moa/", "EGW", "Howa 1500 / Weatherby Vanguard long action Picatinny rail, 0 MOA (48120, $39.99): #6-48 screws"),
    boWby307Rail: R("https://www.cheaperthandirt.com/weatherby-peak-44-picatinny-jrail-mod.-307-sa-20-moa/fc-747115451982.html", "Cheaper Than Dirt", "Weatherby Peak 44 Picatinny Jrail, Model 307 short action, 20 MOA (J010004, $54.89): aerospace aluminium, #8-40 screws; fits the Weatherby Model 307 with a short action"),
    boEgwPatriot: M("https://egwguns.com/mossberg-patriot-short-action-mvp-7-62-100-atr-short-action-picatinny-0-moa", "EGW", "Mossberg Patriot short action / MVP 7.62 / 100 ATR short action Picatinny rail, 0 MOA (45700, $39.99, out of stock when read): 6061-T6, #6-48 screws; 20 MOA 45702, $39.99"),
    boEgw783: M("https://egwguns.com/remington-783-short-action-picatinny-rail-0-moa", "EGW", "Remington 783 short action Picatinny rail, 0 MOA (40910, $39.99): #6-48 screws; the 783 short action (.243, .308, 6.5 Creedmoor), not the 783 long action or the 700; factory two-piece bases can limit your optic choices; 20 MOA 40912, $39.99"),
    boTalleyM21Sa: R("https://www.eurooptic.com/talley-picatinny-base-for-nosler-m21-short-action-ps0252771", "EuroOptic", "Talley Picatinny base for the Nosler M21 short action (PS0252771, $69.95)"),
    boTalleyM21La: R("https://www.eurooptic.com/talley-picatinny-base-for-nosler-m21-long-action-20-moa-plm252771", "EuroOptic", "Talley Picatinny base for the Nosler M21 long action, 20 MOA (PLM252771, $69.95)"),
    boTalley84m: R("https://gritrsports.com/talley-kimber-84m-picatinny-base-ps0258749", "Gritr Sports", "Talley Kimber 84M Picatinny base (PS0258749, $44.99): 0 MOA, aluminium; Kimber 84M, current production (#8-40 screws)"),
    boWarneMkv6: R("https://www.brownells.com/optics/rings-mounts/scope-bases/weatherby-mark-v-standard-6-lug-mountain-tech-tactical-rail", "Brownells", "Warne Weatherby Mark V Standard 6 Lug Picatinny Base, 20 MOA (7653-20MOA, $67.99): aluminium"),
    boEgwMkv9: M("https://egwguns.com/hd-weatherby-mark-v-9-lug-bolt-only-long-action-picatinny-rail-0-moa", "EGW", "HD Weatherby Mark V (9 lug bolt only) long action Picatinny rail, 0 MOA (80700, $69.99): solid 7075-T6 aluminium, Torx screws and wrench provided; 20 MOA 80702, $69.99"),
    boWarneWby: O("https://warnescopemounts.com/blog/scope-mounts-for-weatherby-rifles/", "Warne", "Scope mounts for Weatherby rifles (September 2025): the Mark V has a 6-lug action for standard cartridges such as the .270 and .30-06 and a 9-lug action for the magnums, and the two take different bases"),
    boWarneBerg: O("https://warnescopemounts.com/blog/scope-mounts-for-bergara-rifles/", "Warne", "Scope mounts for Bergara rifles (May 2024): the B-14 takes the same style of scope base as a Remington 700; the Premier's early actions take Savage round-receiver bases, its current ones Remington 700-style bases with #8-40 screws"),
    boWeaverAr: O("https://www.americanrifleman.org/content/why-doesn-t-my-ring-fit-my-rail", "American Rifleman", "Why doesn't my ring fit my rail? (Brian C. Sheetz, March 2014): Picatinny cross slots are typically 0.206 in wide, commercial Weaver-style ones 0.180 in; a Picatinny ring's recoil lug will likely be too wide for a Weaver rail's cross slot, while Weaver rings usually fit a Picatinny rail"),
    // Remington
    boRemSps: M("https://www.remarms.com/rifles/bolt-action/model-700/model-700-sps", "Remington", "Model 700 SPS: drilled and tapped for optics mount; no base listed"),
    boRemSpsSs: M("https://www.remarms.com/rifles/bolt-action/model-700/model-700-sps-stainless", "Remington", "Model 700 SPS Stainless: barreled action drilled and tapped for scope mounts (.223 Rem, R27133)"),
    boRemAdl: M("https://www.remarms.com/rifles/bolt-action/model-700/model-700-adl", "Remington", "Model 700 ADL: drilled and tapped for scope mount (.22-250 Rem, R84601)"),
    boRemBdl: M("https://www.remarms.com/rifles/bolt-action/model-700/model-700-bdl", "Remington", "Model 700 BDL: drilled and tapped for scope mount; hooded ramp front and adjustable rear sights; .243, .308, 6.5 Creedmoor, .270, .30-06, 7mm Rem Mag and .300 Win Mag"),
    boRemCdl: M("https://www.remarms.com/rifles/bolt-action/model-700/model-700-cdl-sf", "Remington", "Model 700 CDL SF: drilled and tapped for scope mount"),
    boRemCdlR: R("https://www.sportsmans.com/shooting-gear-gun-supplies/rifles/remington-700-cdl-stainless-bolt-action-rifle-308-winchester-24in/p/1793965", "Sportsman's Warehouse", "Remington 700 CDL Stainless, .308 Win (R84018, $1,229.99): drilled and tapped"),
    boRem5r: R("https://www.sportsmans.com/shooting-gear-gun-supplies/rifles/remington-700-5-r-black-sandblack-bolt-action-rifle-65-creedmoor-24in/p/1707597", "Sportsman's Warehouse", "Remington 700 5-R, 6.5 Creedmoor (R85198, $1,179.99, out of stock when read): drilled and tapped for scope base"),
    boRemMag: M("https://www.remarms.com/rifles/bolt-action/model-700/model-700-magpul-enhanced", "Remington", "Model 700 Magpul Enhanced: Picatinny rail"),
    boRemAlpha: M("https://www.remarms.com/rifles/bolt-action/model-700/model-700-alpha-1-hunter", "Remington", "Model 700 Alpha 1 Hunter: Picatinny rail mount, 8-40 scope thread screws"),
    // Bergara
    boBergBmp: M("https://www.bergara.online/us/?p=2139", "Bergara", "B-14 BMP (Bergara Match Precision, MSRP $1,265): factory drilled and tapped to fit Remington 700 style rings and bases; scope mount: fits Remington 700 bases with 6-48 screws; 6.5 Creedmoor and .308 Win"),
    boBergHmr: O("https://www.ssusa.org/articles/2018/4/25/review-bergara-b-14-hmr-65-creedmoor", "SSUSA", "Review: Bergara B-14 HMR, 6.5 Creedmoor (Dick Jones, April 2018): it uses standard Remington 700 scope bases; tested with a Talley 20 MOA base"),
    // Tikka
    boTikUpr: O("https://www.outdoorlife.com/guns/tikka-t3x-upr-review/", "Outdoor Life", "Tikka T3x UPR review (John B. Snow, June 2023, $1,299): a full-length Picatinny rail on top of the action that attaches with four fasteners, flat or with 20 MOA depending on the model"),
    boTikTac: O("https://athlonoutdoors.com/article/tikka-t3x-tac-a1-precision-rifle/", "Athlon Outdoors", "Tikka T3x TAC A1 (Dave Bahde, September 2019, MSRP $1,899): mounted on top is a 0-MOA rail for optics"),
    boTikSv: R("https://www.eurooptic.com/tikka-t3x-super-varmint-rifle", "EuroOptic", "Tikka T3x Super Varmint rifles ($1,699 to $1,799.99): every rifle comes with a Picatinny rail, so you'll just need rings"),
    boTikCtr: R("https://www.eurooptic.com/jrtxc316-tikka-tikka-t3x-ctr-308-win-200--barrel-mpn-jrtxc31", "EuroOptic", "Tikka T3x CTR, .308 Win (JRTXC316, $1,061.10, list $1,279): an integrated Picatinny rail across the top of the action; comes standard with a 1913 Picatinny optics rail"),
    // Savage
    boSav110: M("https://savagearms.com/firearms/model/110-hunter", "Savage Arms", "110 Hunter: drilled and tapped for scope mounts; out of production"),
    boSavAxis: M("https://savagearms.com/firearms/productsheet/axis-ii-xp", "Savage Arms", "Axis II XP: a factory-mounted, bore-sighted 3-9x40 mm scope; 6.5 Creedmoor, $549"),
    boSavEp: M("https://savagearms.com/firearms/model/110-elite-precision", "Savage Arms", "110 Elite Precision: 1-piece 20 MOA rail; MSRP $2,459 to $2,639"),
    boSavImp: M("https://savagearms.com/firearms/model/impulse-elite-precision", "Savage Arms", "Impulse Elite Precision: matte black aluminium receiver with integral 20 MOA rail (.308 Win, 57887); out of production"),
    // Ruger
    boRugAm: M("https://ruger.com/products/americanRifleGenII/specSheets/46902.html", "Ruger", "American Rifle Generation II Standard, .308 Win (46902, $769): factory-installed, one-piece Picatinny scope base"),
    boRugGen2: M("https://ruger.com/news/2023-12-18.html", "Ruger", "Introducing the Ruger American Rifle Generation II (December 2023): the Standard and Ranch models come with a one-piece Picatinny scope base installed"),
    boRugRanch: M("https://www.ruger.com/products/americanRifleRanchGenII/models.html", "Ruger", "American Rifle Ranch Generation II models: 5.56 NATO 46919, 46958 and 56908, $769"),
    boRugPred: R("https://www.cabelas.com/shop/en/ruger-american-gen-ii-predator-bolt-action-rifle-with-ai-style-magwell-308-win-4018577", "Cabela's", "Ruger American Gen II Predator, .308 Win ($649.99): factory-installed, 1-piece Picatinny scope base"),
    boRugRpr: M("https://ruger.com/products/precisionRifle/specSheets/18109.html", "Ruger", "Ruger Precision Rifle, 6mm GT (18109, $3,449): 20 MOA Picatinny rail secured with #8-40 screws"),
    boRugHawkH: M("https://ruger.com/products/HawkeyeHunter/specSheets/57109.html", "Ruger", "Hawkeye Hunter, .300 Win Mag (57109, $1,499): a 20 MOA Picatinny rail secured with four #8-40 screws, over the integral scope mounts"),
    boRugHawkA: M("https://ruger.com/products/HawkeyeAlaskan/specSheets/57101.html", "Ruger", "Hawkeye Alaskan, .338 Win Mag (57101, $1,699): integral scope mounts machined directly on the solid steel receiver, for the included scope rings"),
    boRugNo1: M("https://ruger.com/products/no1/specSheets/11399.html", "Ruger", "No. 1, .275 Rigby (11399): integral scope mounts machined directly on the solid steel quarter rib, a mounting surface for the included scope rings (their size is not given); express sights"),
    // Winchester and Browning
    boW70Fw: M("https://www.winchesterguns.com/products/rifles/model-70/model-70-featherweight.html", "Winchester", "Model 70 Featherweight: drilled and tapped for scope; short action in .22-250, .243, 6.5 Creedmoor, 6.8 Western, 7mm-08, .308 and 6.5 PRC; long action in .25-06, .270, .30-06, .264 Win Mag and .300 Win Mag"),
    boXpr: M("https://www.winchesterguns.com/products/rifles/xpr/xpr.html", "Winchester", "XPR: drilled and tapped for scope, scope not included; .223 Rem in the short action ($659.99)"),
    boXbolt: M("https://www.browning.com/products/firearms/rifles/x-bolt/x-bolt-hunter.html", "Browning", "X-Bolt 2 Hunter: the X-Lock scope mounting system uses four screws per base; drilled and tapped; rings, bases and rails not included; short action in .243, .308, 6.5 Creedmoor, 6.5 PRC and 6.8 Western"),
    // Weatherby
    boWby307Ar: O("https://www.americanrifleman.org/content/new-for-2023-weatherby-307-series", "American Rifleman", "New for 2023: Weatherby 307 series (August 2023): a 700-compatible footprint action; Alpine MDT $2,999, Range XP $1,199"),
    boWby307Gd: O("https://gundigest.com/gun-reviews/rifles-reviews/weatherby-model-307-alpine-ct-adventure-sd-reviews", "Gun Digest", "Weatherby Model 307 review, Alpine CT vs. Adventure SD (Richard A. Mann, April 2025): the top of the receiver is drilled for scope base installation and uses 8x40 screws"),
    boWby307Ath: O("https://athlonoutdoors.com/article/weatherby-model-307/", "Athlon Outdoors", "Weatherby Model 307 (June 2023): the Alpine MDT comes standard with a Peak 44 Picatinny rail"),
    // CZ, Sako, Beretta, Benelli, SIG
    boCzAr: O("https://www.americanrifleman.org/content/review-cz-600-alpha/", "American Rifleman", "Review: CZ 600 Alpha (Matt Robertson, October 2025): the Alpha has integral machined rails for scope mounting; the Lux has threaded holes for a scope base; the Range is threaded for scope mounting; the Trail has an integral scope mount"),
    boCzGa: O("https://www.gunsandammo.com/editorial/cz-usa-600-bolt-action-rifle-series/454132", "Guns & Ammo", "CZ-USA 600 bolt-action rifle series (November 2021): Alpha, integrated Picatinny scope bases ($749); Lux, drilled and tapped for Remington 700 pattern bases ($849); Range, Remington 700 scope bases ($1,199); Trail, Picatinny rail ($1,155)"),
    boSakoS20: O("https://www.americanrifleman.org/content/review-sako-s-modular-s20/", "American Rifleman", "Review: Sako's modular S20 (Matt Robertson, January 2023, MSRP $1,699): Picatinny rails machined at the front and rear of the action, with no built-in elevation"),
    boSako90: M("https://www.sako.global/article/sako-90-flexible-mounting-solutions", "Sako", "Sako 90 flexible mounting solutions: two receivers, one with a machined-in Picatinny interface (models for high-magnification optics), the other an Optilock receiver with a straight 17 mm dovetail and recoil slots"),
    boBrx1: O("https://www.americanrifleman.org/content/review-beretta-brx1-6-5-mm-creedmoor-straight-pull-rifle/", "American Rifleman", "Review: Beretta BRX1 (November 2025): an uncanted steel Picatinny rail on the barrel extension, held by four Torx screws; the barrel comes off with the scope on and returns within 1 MOA"),
    boLupo: O("https://www.americanrifleman.org/content/review-benelli-lupo", "American Rifleman", "Review: Benelli Lupo (John Zent, August 2020): drilled and tapped for six No. 8-40 screws; ships with two short, pre-installed Picatinny rails"),
    boCrossAr: O("https://www.americanrifleman.org/content/sig-sauer-introduces-cross-precision-bolt-action-hunting-rifle", "American Rifleman", "SIG Sauer introduces the CROSS (December 2019, MSRP $1,779): a full-length replaceable Picatinny rail, 20 MOA or 0 MOA"),
    boCrossGt: O("https://www.gun-tests.com/rifles/sig-sauer-cross-65-18b-flc-6-5-creedmoor/", "Gun Tests", "SIG Sauer CROSS 65-18B-FLC (Joe Woolley, July 2023, $1,840): a 20 MOA Picatinny rail comes mounted"),
    // Mossberg, Christensen, Springfield
    boPatriot: M("https://www.mossberg.com/mossberg-patriot-synthetic-27864.html", "Mossberg", "Patriot Synthetic, .308 Win (27864, $497): sights, Weaver-style bases"),
    boMvp: M("https://www.mossberg.com/mvp-patrol-rifle-27716.html", "Mossberg", "MVP Patrol (27716, $721): Picatinny rail and fibre-optic rifle sights"),
    boChrMesa: M("https://christensenarms.com/product/mesa/", "Christensen Arms", "Mesa: optic compatibility, standard Remington 700 optic base ($1,149.99)"),
    boChrFft: M("https://christensenarms.com/ridgeline-fft", "Christensen Arms", "Ridgeline FFT: standard Remington 700 optics base compatible ($2,049.99 to $2,149.99)"),
    boChrMpr: M("https://christensenarms.com/wp-content/uploads/2023/11/MPROneSheet-2.pdf", "Christensen Arms", "MPR one-sheet: 20-MOA rail; from $2,499.99"),
    boSprAr: O("https://www.americanrifleman.org/content/review-springfield-armory-model-2020-waypoint", "American Rifleman", "Review: Springfield Armory Model 2020 Waypoint (Brian C. Sheetz, November 2020): a 15-slot Picatinny rail held by four No. 6x48 screws and two dowel pins; the receiver is in the Remington 700 pattern"),
    boSprOl: O("https://www.outdoorlife.com/guns/springfield-armory-2020-waypoint-long-action-review", "Outdoor Life", "Springfield Armory 2020 Waypoint long action review (Tyler Freel, May 2024, $2,670): a one-piece Picatinny rail with 20 MOA built in; accepts any Remington 700 pattern optics base"),
    // precision rifles
    boDd: O("https://www.americanrifleman.org/content/review-daniel-defense-delta-5/", "American Rifleman", "Review: Daniel Defense Delta 5 (March 2020): the Picatinny rail comes mounted with four No. 10-32 cap screws and gives 20 MOA (5.9 mil) of elevation"),
    boAero: M("https://www.aeroprecisionusa.com/learn/solus/complete-rifles", "Aero Precision", "Solus complete rifles (6mm Creedmoor, 6.5 Creedmoor, .308 Win): an integral 20 MOA biased top rail for the scope rings"),
    boMrad: M("https://barrett.net/products/firearms/mrad-standard", "Barrett", "MRAD: a monolithic 7000-series aluminium upper receiver with a full-length M1913 Picatinny top rail with a built-in taper: 22 in with 20 MOA, or 21.75 in with 10 mil, by configuration"),
    boSrs: O("https://www.gunsandammo.com/editorial/desert-tech-srs-a2-review/380507", "Guns & Ammo", "Desert Tech SRS A2 review (Tom Beckstrand, July 2020, MSRP $4,295): plenty of Picatinny rail on its integral scope base, so the scope can go as far back as needed"),
    boAtx: M("https://www.accuracyinternational.com/at-x", "Accuracy International", "AT-X: a 20 MOA low action rail; the standard AT/AX short action, bolted to the chassis; 6.5 Creedmoor"),
    boHavak: O("https://www.gun-tests.com/rifles/seekins-precision-havak-pro-hunter/", "Gun Tests", "Seekins Precision Havak Pro Hunter (Joe Woolley, December 2020, $1,895): ships with a 20 MOA Picatinny rail held by five 8-32 screws")
  });
})();

// ---- the parts (Scope base slot). place: own (comes with the rifle: its rail, two-piece bases or integral mounts),
// none (a drilled receiver with no base), base (sold separately, made for one receiver pattern). style: the base app's
// drawing (factory: flat one-piece; egw: one-piece with 20 MOA)
function gsxBoltPart(o) {
  var box = o.place !== "base", specs = [["Made by", o.brand], ["Made for", o.made]];
  if (o.moa != null) specs.push(["Built-in elevation", o.moa + " MOA"]);
  if (o.screws) specs.push(["Screws", o.screws]);
  if (o.mat) specs.push(["Material", o.mat]);
  return { id: o.id, brand: o.brand, name: o.name, short: o.short, price: box ? 0 : o.usd, blurb: o.blurb, specs: specs, category: "optic.mount", requires: ["rem700.sa"], tags: o.tags || [],
    p: { style: o.moa ? "egw" : "factory", gsxBolt: 1, gsxPlate: 1, gsxInBox: 0, gsxGunBox: box ? 1 : 0, place: o.place, act: o.act || null, moa: o.moa != null ? o.moa : null, lug: o.lug || null,
      made: o.made, mat: o.mat || null, screws: o.screws || null, usd: box ? null : o.usd, src: o.src || [] } };
}
var GSX_BOLT_PARTS = [
  // what the rifle comes with: it adds nothing to the total (the gun's own rail is named in its verdict and callout)
  { id: "bo-own-rail", place: "own", brand: "Factory", name: "Factory Picatinny rail", short: "Factory Picatinny rail", made: "the rifle it comes on",
    blurb: "The Picatinny rail the rifle comes with, screwed to or machined into the top of the receiver. Scope rings and optic mounts clamp straight to it." },
  { id: "bo-own-rail-20", place: "own", brand: "Factory", name: "Factory 20 MOA Picatinny rail", short: "Factory 20 MOA Picatinny rail", made: "the rifle it comes on", moa: 20,
    blurb: "The Picatinny rail the rifle comes with, tilted 20 MOA nose-down so a long-range scope keeps more of its elevation travel. Scope rings and optic mounts clamp straight to it." },
  { id: "bo-own-bases", place: "own", brand: "Factory", name: "Factory two-piece scope bases", short: "Factory two-piece scope bases", made: "the rifle it comes on",
    blurb: "A pair of short bases, one over the front of the receiver and one over the rear, that the rifle comes with." },
  { id: "bo-own-integral", place: "own", brand: "Factory", name: "Factory integral scope mounts, for the maker's rings", short: "Factory integral scope mounts", made: "the rifle it comes on",
    blurb: "Mounts machined into the rifle's own steel. They take the maker's own scope rings instead of a separate base." },
  { id: "bo-nobase", place: "none", brand: "Factory", name: "Factory drilled and tapped receiver, no base", short: "No scope base (drilled and tapped)", made: "a receiver drilled and tapped for a base",
    blurb: "The receiver has threaded holes for a scope base, but the rifle ships without one: the base is bought separately, made for its receiver." },
  // Remington 700 pattern
  { id: "bo-egw-r700-sa-0", place: "base", act: "sa", brand: "EGW", name: "Remington 700 Short Action Picatinny Rail, 0 MOA (40000)", short: "EGW Remington 700 short action rail, 0 MOA", usd: 39.99, moa: 0,
    made: "Remington 700 short actions and other 700-pattern receivers", mat: "6061 aluminium", screws: "#6-48", src: ["boEgwR700", "boEgwLen"],
    blurb: "EGW's flat one-piece Picatinny rail for the Remington 700 short-action hole pattern, the footprint many other makers copy." },
  { id: "bo-egw-r700-sa-20", place: "base", act: "sa", brand: "EGW", name: "Remington 700 Short Action Picatinny Rail, 20 MOA (40002)", short: "EGW Remington 700 short action rail, 20 MOA", usd: 39.99, moa: 20,
    made: "Remington 700 short actions and other 700-pattern receivers", mat: "6061 aluminium", screws: "#6-48", src: ["boEgwR700", "boEgwLen"],
    blurb: "The same EGW rail with 20 MOA built in, so a long-range scope keeps more of its elevation travel for far targets." },
  { id: "bo-egw-r700-la-0", place: "base", act: "la", brand: "EGW", name: "Remington 700 Long Action Picatinny Rail, 0 MOA (40100)", short: "EGW Remington 700 long action rail, 0 MOA", usd: 39.99, moa: 0,
    made: "Remington 700 long actions and other 700-pattern receivers", mat: "6061 aluminium", screws: "#6-48", src: ["boEgwR700", "boEgwLen"],
    blurb: "EGW's flat one-piece Picatinny rail for the Remington 700 long-action hole pattern." },
  { id: "bo-egw-r700-la-20", place: "base", act: "la", brand: "EGW", name: "Remington 700 Long Action Picatinny Rail, 20 MOA (40102)", short: "EGW Remington 700 long action rail, 20 MOA", usd: 39.99, moa: 20,
    made: "Remington 700 long actions and other 700-pattern receivers", mat: "6061-T6 aluminium", screws: "#6-48", src: ["boEgwLa20", "boEgwR700", "boEgwLen"],
    blurb: "EGW's long-action Remington 700 rail with 20 MOA built in." },
  // Tikka
  { id: "bo-egw-tikka-0", place: "base", brand: "EGW", name: "Tikka T3/T3x Picatinny Rail, 0 MOA (44000)", short: "EGW Tikka T3/T3x rail, 0 MOA", usd: 39.99, moa: 0,
    made: "Tikka T3 and T3x receivers (not the TAC A1)", mat: "6061-T6 aluminium", screws: "#6-48 (rifles made after 2004)", src: ["boEgwTikka0", "boEgwTikka"],
    blurb: "A flat one-piece Picatinny rail for the Tikka T3 and T3x, which have one receiver length for every caliber." },
  { id: "bo-egw-tikka-20", place: "base", brand: "EGW", name: "Tikka T3/T3x Picatinny Rail, 20 MOA (44002)", short: "EGW Tikka T3/T3x rail, 20 MOA", usd: 39.99, moa: 20,
    made: "Tikka T3 and T3x receivers (not the TAC A1)", src: ["boEgwTikka"],
    blurb: "EGW's Tikka rail with 20 MOA built in, for long-range shooting." },
  { id: "bo-egw-taca1-20", place: "base", brand: "EGW", name: "HD Tikka TAC A1 Picatinny Rail, 20 MOA (80512)", short: "EGW Tikka TAC A1 rail, 20 MOA", usd: 69.99, moa: 20,
    made: "the Tikka T3x TAC A1 only (it doesn't fit standard T3 or T3x receivers)", src: ["boEgwTikka"],
    blurb: "Takes the place of the TAC A1's factory 0 MOA rail, adding 20 MOA for long range." },
  { id: "bo-egw-taca1-30", place: "base", brand: "EGW", name: "HD Tikka TAC A1 Picatinny Rail, 30 MOA (80513)", short: "EGW Tikka TAC A1 rail, 30 MOA", usd: 69.99, moa: 30,
    made: "the Tikka T3x TAC A1 only (it doesn't fit standard T3 or T3x receivers)", src: ["boEgwTikka"],
    blurb: "Takes the place of the TAC A1's factory 0 MOA rail, with 30 MOA for extreme range." },
  // Savage
  { id: "bo-egw-sav-rb-0", place: "base", act: "sa", brand: "EGW", name: "Savage Round Back Short Action Picatinny Rail, 0 MOA (41000)", short: "EGW Savage round-back short action rail, 0 MOA", usd: 39.99, moa: 0,
    made: "Savage short actions with a round rear receiver (10, 11, 12, 14, 16, 110), not flat-back receivers or the Axis", mat: "6061-T6 aluminium", screws: "#6-48 and #8-40 included", src: ["boEgwSavRb"],
    blurb: "A flat one-piece Picatinny rail for Savage's round-back short actions; both screw sizes Savage has used come with it." },
  { id: "bo-egw-sav-rb-20", place: "base", act: "sa", brand: "EGW", name: "Savage Round Back Short Action Picatinny Rail, 20 MOA (41002)", short: "EGW Savage round-back short action rail, 20 MOA", usd: 39.99, moa: 20,
    made: "Savage short actions with a round rear receiver, not flat-back receivers or the Axis", src: ["boEgwSavRb"],
    blurb: "EGW's Savage round-back rail with 20 MOA built in." },
  { id: "bo-egw-axis", place: "base", brand: "EGW", name: "Savage Edge/Axis/Axis II/Axis XP Picatinny Rail, 0 MOA (41800)", short: "EGW Savage Axis rail, 0 MOA", usd: 39.99, moa: 0,
    made: "the Savage Axis, Axis II, Axis II XP and Edge (one receiver length)", mat: "6061-T6 aluminium", screws: "#6-48 and #8-40 included", src: ["boEgwAxis"],
    blurb: "A one-piece Picatinny rail in place of the two-piece bases an Axis comes with." },
  // Winchester
  { id: "bo-egw-w70-sa-0", place: "base", act: "sa", brand: "EGW", name: "Winchester 70 Short Action Picatinny Rail, 0 MOA (42000)", short: "EGW Winchester 70 short action rail, 0 MOA", usd: 39.99, moa: 0,
    made: "Winchester Model 70 short actions (not WSM)", mat: "6061-T6 aluminium", screws: "#6-48", src: ["boEgwW70Sa", "boEgwLen"],
    blurb: "A flat one-piece Picatinny rail for the Model 70 short action's hole pattern." },
  { id: "bo-egw-w70-sa-20", place: "base", act: "sa", brand: "EGW", name: "Winchester 70 Short Action Picatinny Rail, 20 MOA (42002)", short: "EGW Winchester 70 short action rail, 20 MOA", usd: 39.99, moa: 20,
    made: "Winchester Model 70 short actions (not WSM)", src: ["boEgwW70Sa", "boEgwLen"],
    blurb: "EGW's Model 70 short-action rail with 20 MOA built in." },
  { id: "bo-egw-w70-la-0", place: "base", act: "la", brand: "EGW", name: "Winchester Model 70 Long Action Picatinny Rail, 0 MOA (42100)", short: "EGW Winchester 70 long action rail, 0 MOA", usd: 35.99, moa: 0,
    made: "Winchester Model 70 long actions (post-1964) and every pre-1964 Model 70", mat: "Aluminium, black anodized", screws: "#6-48", src: ["boEgwW70La"],
    blurb: "A flat one-piece Picatinny rail for the Model 70 long action." },
  { id: "bo-egw-xpr-0", place: "base", act: "sa", brand: "EGW", name: "Winchester XPR Short Action Picatinny Rail, 0 MOA (42603)", short: "EGW Winchester XPR short action rail, 0 MOA", usd: 39.99, moa: 0,
    made: "the Winchester XPR short action (it fits no Model 70)", mat: "6061-T6 aluminium", screws: "#8-40", src: ["boEgwXpr"],
    blurb: "A flat one-piece Picatinny rail for the XPR, whose receiver takes #8-40 screws." },
  { id: "bo-egw-xpr-20", place: "base", act: "sa", brand: "EGW", name: "Winchester XPR Short Action Picatinny Rail, 20 MOA (42604)", short: "EGW Winchester XPR short action rail, 20 MOA", usd: 39.99, moa: 20,
    made: "the Winchester XPR short action (it fits no Model 70)", screws: "#8-40", src: ["boEgwXpr"],
    blurb: "EGW's XPR rail with 20 MOA built in." },
  // Browning
  { id: "bo-brn-xbolt-sa-20", place: "base", act: "sa", brand: "Browning", name: "X-Bolt Picatinny Rail, 20 MOA, Short Action (12521)", short: "Browning X-Bolt short action rail, 20 MOA", usd: 99.99, moa: 20,
    made: "Browning X-Bolt and X-Bolt 2 short actions only", mat: "Aluminium alloy", screws: "Browning's X-Lock, four per base", src: ["boBrnRail"],
    blurb: "Browning's own rail for the X-Bolt's X-Lock mounting holes, with 20 MOA built in." },
  // Howa and Weatherby Vanguard
  { id: "bo-egw-howa-sa-0", place: "base", act: "sa", brand: "EGW", name: "Howa 1500 / Weatherby Vanguard Short Action Picatinny Rail, 0 MOA (48110)", short: "EGW Howa 1500 / Vanguard short action rail, 0 MOA", usd: 39.99, moa: 0,
    made: "Howa 1500 and Weatherby Vanguard short actions (not the Howa Superlite)", screws: "#6-48", src: ["boEgwHowaSa"],
    blurb: "A flat one-piece Picatinny rail for the Howa 1500 action, which the Weatherby Vanguard shares." },
  { id: "bo-egw-howa-la-0", place: "base", act: "la", brand: "EGW", name: "Howa 1500 / Weatherby Vanguard Long Action Picatinny Rail, 0 MOA (48120)", short: "EGW Howa 1500 / Vanguard long action rail, 0 MOA", usd: 39.99, moa: 0,
    made: "Howa 1500 and Weatherby Vanguard long actions", screws: "#6-48", src: ["boEgwHowaLa"],
    blurb: "EGW's flat one-piece rail for the long Howa 1500 and Vanguard actions." },
  // Weatherby 307 and Mark V
  { id: "bo-wby-307-sa-20", place: "base", act: "sa", brand: "Weatherby", name: "Peak 44 Picatinny Jrail, Model 307 Short Action, 20 MOA (J010004)", short: "Weatherby Model 307 short action rail, 20 MOA", usd: 54.89, moa: 20,
    made: "the Weatherby Model 307 short action", mat: "Aerospace aluminium", screws: "#8-40", src: ["boWby307Rail"],
    blurb: "Weatherby's own one-piece rail for the 307, whose receiver takes #8-40 screws." },
  { id: "bo-warne-mkv6-20", place: "base", lug: 6, brand: "Warne", name: "Weatherby Mark V Standard 6 Lug Picatinny Base, 20 MOA (7653-20MOA)", short: "Warne Mark V 6-lug base, 20 MOA", usd: 67.99, moa: 20,
    made: "the Weatherby Mark V 6-lug action (standard cartridges)", mat: "Aluminium", src: ["boWarneMkv6", "boWarneWby"],
    blurb: "Warne's one-piece Picatinny base for the 6-lug Mark V, with 20 MOA built in." },
  { id: "bo-egw-mkv9-0", place: "base", lug: 9, brand: "EGW", name: "HD Weatherby Mark V 9 Lug Long Action Picatinny Rail, 0 MOA (80700)", short: "EGW Mark V 9-lug rail, 0 MOA", usd: 69.99, moa: 0,
    made: "the Weatherby Mark V 9-lug action (magnums) only", mat: "7075-T6 aluminium", screws: "Torx, with the wrench", src: ["boEgwMkv9", "boWarneWby"],
    blurb: "EGW's heavy-duty flat rail for the 9-lug magnum Mark V." },
  { id: "bo-egw-mkv9-20", place: "base", lug: 9, brand: "EGW", name: "HD Weatherby Mark V 9 Lug Long Action Picatinny Rail, 20 MOA (80702)", short: "EGW Mark V 9-lug rail, 20 MOA", usd: 69.99, moa: 20,
    made: "the Weatherby Mark V 9-lug action (magnums) only", mat: "7075-T6 aluminium", src: ["boEgwMkv9", "boWarneWby"],
    blurb: "The same EGW rail for the 9-lug Mark V with 20 MOA built in." },
  // Mossberg Patriot and Remington 783 one-piece rails
  { id: "bo-egw-patriot-0", place: "base", act: "sa", brand: "EGW", name: "Mossberg Patriot Short Action / MVP Picatinny Rail, 0 MOA (45700)", short: "EGW Mossberg Patriot rail, 0 MOA", usd: 39.99, moa: 0,
    made: "the Mossberg Patriot short action, MVP 7.62 and MVP 6.5 Creedmoor, and 100 ATR short action", mat: "6061-T6 aluminium", screws: "#6-48", src: ["boEgwPatriot"],
    blurb: "A one-piece Picatinny rail in place of the Patriot's Weaver-style bases." },
  { id: "bo-egw-patriot-20", place: "base", act: "sa", brand: "EGW", name: "Mossberg Patriot Short Action / MVP Picatinny Rail, 20 MOA (45702)", short: "EGW Mossberg Patriot rail, 20 MOA", usd: 39.99, moa: 20,
    made: "the Mossberg Patriot short action, MVP and 100 ATR short action", src: ["boEgwPatriot"],
    blurb: "EGW's Patriot rail with 20 MOA built in." },
  { id: "bo-egw-783-0", place: "base", act: "sa", brand: "EGW", name: "Remington 783 Short Action Picatinny Rail, 0 MOA (40910)", short: "EGW Remington 783 short action rail, 0 MOA", usd: 39.99, moa: 0,
    made: "the Remington 783 short action (.243, .308, 6.5 Creedmoor), not the 783 long action or the 700", screws: "#6-48", src: ["boEgw783"],
    blurb: "A one-piece Picatinny rail in place of the 783's two-piece bases." },
  { id: "bo-egw-783-20", place: "base", act: "sa", brand: "EGW", name: "Remington 783 Short Action Picatinny Rail, 20 MOA (40912)", short: "EGW Remington 783 short action rail, 20 MOA", usd: 39.99, moa: 20,
    made: "the Remington 783 short action, not the 783 long action or the 700", src: ["boEgw783"],
    blurb: "EGW's 783 rail with 20 MOA built in." },
  // Talley: Nosler M21 and Kimber 84M
  { id: "bo-talley-m21-sa", place: "base", act: "sa", brand: "Talley", name: "Picatinny Base, Nosler M21 Short Action (PS0252771)", short: "Talley Nosler M21 short action base", usd: 69.95,
    made: "the Nosler M21 short action", src: ["boTalleyM21Sa"],
    blurb: "Talley's one-piece Picatinny base for the Nosler M21 short action." },
  { id: "bo-talley-m21-la-20", place: "base", act: "la", brand: "Talley", name: "Picatinny Base, Nosler M21 Long Action, 20 MOA (PLM252771)", short: "Talley Nosler M21 long action base, 20 MOA", usd: 69.95, moa: 20,
    made: "the Nosler M21 long action", src: ["boTalleyM21La"],
    blurb: "Talley's one-piece Picatinny base for the Nosler M21 long action, with 20 MOA built in." },
  { id: "bo-talley-84m", place: "base", brand: "Talley", name: "Kimber 84M Picatinny Base (PS0258749)", short: "Talley Kimber 84M base", usd: 44.99, moa: 0,
    made: "the Kimber 84M, current production (#8-40 screws)", mat: "Aluminium", screws: "#8-40", src: ["boTalley84m"],
    blurb: "Talley's flat one-piece Picatinny base for the Kimber 84M." }
].map(gsxBoltPart);
var GSX_BOLT_BASES = GSX_BOLT_PARTS;
var GSX_BOLT_PART_BY_ID = {};
GSX_BOLT_PARTS.forEach(function (o) { GSX_BOLT_PART_BY_ID[o.id] = o; });
var GSX_BOLT_RING34 = "fx-rg-vortex-pmr34";
// the tube a pair of rings is made for (25.4, 30 or 34 mm), or 0 for rings shown at the scope's own size (ba-rg-auto)
function gsxBoltRingTube(opt) {
  if (!opt) return 0;
  if (opt.id === GSX_BOLT_RING34) return 34;
  return (opt.p && opt.p.gsxTube) || 0;
}

// ---- the receivers' patterns: the bases made for each, by action length (sa, la) or for every length (all)
var GSX_BOLT_PAT = {
  r700: { label: "Drilled and tapped for Remington 700-pattern bases", of: "Remington 700-pattern bases",
    sa: ["bo-egw-r700-sa-0", "bo-egw-r700-sa-20"], la: ["bo-egw-r700-la-0", "bo-egw-r700-la-20"], lenSrc: "boEgwLen",
    len: "EGW lists the Remington 700's short-action calibers as .223, .22-250, .243, .260, 6.5 Creedmoor, 7mm-08 and .308, and its long-action ones as .25-06, .270, .280, .30-06, 7mm Rem Mag, .300 Win Mag, .338 and .375." },
  tikka: { label: "Drilled and tapped for Tikka T3/T3x bases (one receiver length)", of: "Tikka T3/T3x bases", all: ["bo-egw-tikka-0", "bo-egw-tikka-20"] },
  savrb: { label: "Drilled and tapped for Savage round-back short-action bases", of: "Savage round-back bases", sa: ["bo-egw-sav-rb-0", "bo-egw-sav-rb-20"] },
  w70: { label: "Drilled and tapped for Winchester Model 70 bases", of: "Winchester Model 70 bases", sa: ["bo-egw-w70-sa-0", "bo-egw-w70-sa-20"], la: ["bo-egw-w70-la-0"], lenSrc: "boW70Fw",
    len: "Winchester's Model 70 short action takes the .22-250, .243, 6.5 Creedmoor, 7mm-08 and .308, the long action the .25-06, .270, .30-06 and .300 Win Mag." },
  xpr: { label: "Drilled and tapped for Winchester XPR bases (#8-40)", of: "Winchester XPR bases", sa: ["bo-egw-xpr-0", "bo-egw-xpr-20"] },
  xbolt: { label: "Browning X-Lock: drilled and tapped, four screws per base", of: "Browning X-Bolt rails", sa: ["bo-brn-xbolt-sa-20"] },
  howa: { label: "Drilled and tapped for Howa 1500 / Weatherby Vanguard bases", of: "Howa 1500 / Vanguard bases", sa: ["bo-egw-howa-sa-0"], la: ["bo-egw-howa-la-0"] },
  w307: { label: "Drilled for Weatherby Model 307 bases (#8-40 screws)", of: "Model 307 bases", sa: ["bo-wby-307-sa-20"] },
  markv: { label: "Drilled and tapped for Weatherby Mark V bases (6-lug or 9-lug)", of: "Mark V bases", all: ["bo-warne-mkv6-20", "bo-egw-mkv9-0", "bo-egw-mkv9-20"] },
  nosler: { label: "Drilled and tapped for Nosler M21 bases", of: "Nosler M21 bases", sa: ["bo-talley-m21-sa"], la: ["bo-talley-m21-la-20"] },
  kimber: { label: "Drilled and tapped for Kimber 84M bases (#8-40)", of: "Kimber 84M bases", all: ["bo-talley-84m"] },
  // one-piece rails for the rifles that come with two-piece bases
  patriot: { label: "Mossberg's Weaver-style bases, or a one-piece Patriot rail", of: "Patriot rails", sa: ["bo-egw-patriot-0", "bo-egw-patriot-20"] },
  r783: { label: "Remington's two-piece bases, or a one-piece 783 rail", of: "783 rails", sa: ["bo-egw-783-0", "bo-egw-783-20"] },
  axis: { label: "Savage's two-piece bases, or a one-piece Axis rail", of: "Axis rails", all: ["bo-egw-axis"] }
};

// ---- the catalogued rifles. kind own: comes with its own rail (own.part, own.name, own.txt, own.src; extra: bases
// listed in its place); pat: drilled and tapped, ships with no base (pat, act: sa, la or null when the catalog entry
// gives no caliber); two: comes with two-piece bases (own) and takes a one-piece rail (pat); no1: integral mounts.
// check: what to check on every base (or, on an own-rail gun, on every optic); note: a line added to the verdicts
var GSX_BOLT_GUNS = (function () {
  var g = {};
  var own = function (id, part, name, txt, src, more) { g[id] = Object.assign({ kind: "own", own: { part: part, name: name, txt: txt, src: src }, src: src }, more || {}); };
  var pat = function (id, p, act, src, more) { g[id] = Object.assign({ kind: "pat", pat: p, act: act, src: Array.isArray(src) ? src[0] : src, srcs: Array.isArray(src) ? src : [src] }, more || {}); };
  // own rails
  own("ruger-american-gen2-308", "bo-own-rail", "Ruger one-piece Picatinny scope base", "Ruger installs a one-piece Picatinny scope base on the American Rifle Generation II at the factory.", "boRugAm");
  own("ruger-american-rifle-gen-ii-predator", "bo-own-rail", "Ruger one-piece Picatinny scope base", "The Predator comes with a factory-installed, one-piece Picatinny scope base.", "boRugPred", { srcs: ["boRugPred", "boRugGen2"] });
  own("ruger-american-rifle-gen-ii-ranch", "bo-own-rail", "Ruger one-piece Picatinny scope base", "Ruger installs a one-piece Picatinny scope base on the Ranch, as on every American Rifle Generation II.", "boRugGen2", { srcs: ["boRugGen2", "boRugRanch"] });
  own("ruger-precision-rifle", "bo-own-rail-20", "Ruger 20 MOA Picatinny rail", "Ruger fits the RPR with a 20 MOA Picatinny rail, secured with #8-40 screws.", "boRugRpr");
  own("ruger-hawkeye", "bo-own-rail-20", "Ruger 20 MOA Picatinny rail (Hawkeye Hunter)", "The Hawkeye Hunter comes with a 20 MOA Picatinny rail on four #8-40 screws, over the receiver's integral scope mounts.", "boRugHawkH", {
    srcs: ["boRugHawkH", "boRugHawkA"],
    check: { head: "Fits the Hawkeye models that come with Ruger's rail", tag: "Check model", src: "boRugHawkA",
      why: "Ruger makes the Hawkeye two ways: the Hunter comes with a 20 MOA Picatinny rail over the receiver's integral scope mounts, while the Alaskan has only the integral mounts, for the Ruger rings in its box. This catalog entry doesn't say which model, so check yours." } });
  own("tikka-t3x-ctr", "bo-own-rail", "Tikka Picatinny rail", "The T3x CTR comes with a Picatinny rail across the top of its action.", "boTikCtr");
  own("tikka-t3x-upr", "bo-own-rail", "Tikka full-length Picatinny rail", "The T3x UPR comes with a full-length Picatinny rail on four fasteners, flat or with 20 MOA depending on the model.", "boTikUpr");
  own("tikka-t3x-tact-a1", "bo-own-rail", "Tikka 0 MOA Picatinny rail", "The TAC A1 comes with a 0 MOA Picatinny rail on its receiver.", "boTikTac", { extra: ["bo-egw-taca1-20", "bo-egw-taca1-30"], srcs: ["boTikTac", "boEgwTikka"] });
  own("tikka-t3x-super-varmint", "bo-own-rail", "Tikka Picatinny rail", "Every T3x Super Varmint comes with a Picatinny rail, so it needs only rings.", "boTikSv");
  own("savage-110-elite-precision-65cm", "bo-own-rail-20", "Savage one-piece 20 MOA rail", "Savage fits the 110 Elite Precision with a one-piece 20 MOA rail.", "boSavEp");
  own("savage-arms-impulse-elite-precision", "bo-own-rail-20", "Savage integral 20 MOA rail", "The Impulse Elite Precision's aluminium receiver has an integral 20 MOA rail.", "boSavImp");
  own("remington-model-700-magpul-enhanced", "bo-own-rail", "Remington Picatinny rail", "Remington lists a Picatinny rail on the Model 700 Magpul Enhanced.", "boRemMag");
  own("remington-model-700-alpha-1-hunter", "bo-own-rail", "Remington Picatinny rail", "The Alpha 1 Hunter comes with a Picatinny rail on #8-40 scope screws.", "boRemAlpha");
  ["springfield-model-2020-waypoint-308", "springfield-model-2020-waypoint-65-creedmoor", "springfield-model-2020-waypoint-65-prc"].forEach(function (id) {
    own(id, "bo-own-rail", "Springfield 15-slot Picatinny rail", "The Waypoint comes with a 15-slot Picatinny rail, held by four #6-48 screws and two dowel pins on its Remington 700-pattern receiver.", "boSprAr");
  });
  ["springfield-model-2020-waypoint-300-win-mag", "springfield-model-2020-waypoint-7mm-prc"].forEach(function (id) {
    own(id, "bo-own-rail-20", "Springfield one-piece 20 MOA Picatinny rail", "The long-action Waypoint comes with a one-piece Picatinny rail with 20 MOA built in, and takes any Remington 700-pattern base in its place.", "boSprOl", { srcs: ["boSprOl", "boSprAr"] });
  });
  own("christensen-arms-mpr", "bo-own-rail-20", "Christensen Arms 20 MOA rail", "The MPR comes with a 20 MOA rail.", "boChrMpr");
  own("weatherby-model-307-alpine-mdt", "bo-own-rail", "Weatherby Peak 44 Picatinny rail", "The Alpine MDT comes standard with a Peak 44 Picatinny rail.", "boWby307Ath", { srcs: ["boWby307Ath", "boWby307Ar"] });
  own("cz-600-alpha", "bo-own-rail", "CZ integral Picatinny rail", "The CZ 600 Alpha has an integral Picatinny rail machined for scope mounting.", "boCzAr", { srcs: ["boCzAr", "boCzGa"] });
  own("cz-600-trail", "bo-own-rail", "CZ Picatinny rail", "The CZ 600 Trail has a Picatinny rail as its integral scope mount.", "boCzGa", { srcs: ["boCzGa", "boCzAr"] });
  own("sako-s20", "bo-own-rail", "Sako machined Picatinny rails", "The S20 has Picatinny rails machined at the front and rear of its action, with no built-in elevation.", "boSakoS20");
  own("sako-90", "bo-own-rail", "Sako Picatinny receiver", "Sako makes the 90 with a Picatinny receiver, its interface machined in, for models meant for high-magnification optics.", "boSako90", {
    check: { head: "Fits the Sako 90 models with the Picatinny receiver", tag: "Check receiver", src: "boSako90",
      why: "Sako makes the 90 with two receivers: one with a machined-in Picatinny interface, the other an Optilock receiver with a straight 17 mm dovetail. This catalog entry doesn't say which, so check yours: Picatinny rings and mounts fit only the first." } });
  own("beretta-brx1", "bo-own-rail", "Beretta steel Picatinny rail", "The BRX1's uncanted steel Picatinny rail is held to the barrel extension by four Torx screws, so the barrel comes off with the scope on it.", "boBrx1");
  own("benelli-lupo", "bo-own-rail", "Benelli Picatinny rails", "The Lupo ships with two short Picatinny rails pre-installed on its receiver, which is drilled and tapped for six No. 8-40 screws.", "boLupo");
  own("sig-sauer-cross", "bo-own-rail-20", "SIG 20 MOA Picatinny rail", "The CROSS comes with a full-length, replaceable Picatinny rail; the 20 MOA one comes mounted.", "boCrossGt", { srcs: ["boCrossGt", "boCrossAr"] });
  own("mossberg-mvp-patrol", "bo-own-rail", "Mossberg Picatinny rail", "The MVP Patrol comes with a Picatinny rail and fibre-optic rifle sights.", "boMvp");
  own("daniel-defense-delta-5", "bo-own-rail-20", "Daniel Defense 20 MOA Picatinny rail", "The Delta 5's Picatinny rail comes mounted with four No. 10-32 cap screws and gives 20 MOA of elevation.", "boDd");
  own("aero-precision-solus", "bo-own-rail-20", "Aero Precision integral 20 MOA rail", "The Solus has an integral 20 MOA top rail for the scope rings.", "boAero");
  own("barrett-mrad", "bo-own-rail-20", "Barrett full-length M1913 rail", "The MRAD's monolithic upper receiver has a full-length M1913 Picatinny top rail with a built-in taper: 20 MOA or 10 mil, by configuration.", "boMrad");
  own("desert-tech-srs", "bo-own-rail", "Desert Tech integral scope base", "The SRS has a Picatinny rail on its integral scope base, with room to put the scope as far back as needed.", "boSrs");
  own("accuracy-international-at-x", "bo-own-rail-20", "Accuracy International 20 MOA action rail", "The AT-X has a 20 MOA low action rail.", "boAtx");
  own("seekins-precision-havak", "bo-own-rail-20", "Seekins 20 MOA Picatinny rail", "Gun Tests' review of the Havak Pro Hunter: it ships with a 20 MOA Picatinny rail held by five 8-32 screws.", "boHavak");
  // two-piece bases in the box
  g["savage-arms-axis-ii-xp"] = { kind: "two", pat: "axis", act: null, src: "boSavAxis", srcs: ["boSavAxis", "boEgwAxis"],
    own: { part: "bo-own-bases", name: "Savage two-piece scope bases", txt: "Savage sells the Axis II XP with a factory-mounted, bore-sighted 3-9x40 mm scope, which sits on two-piece bases (EGW).", src: "boSavAxis" } };
  g["mossberg-patriot-synthetic-308"] = { kind: "two", pat: "patriot", act: "sa", weaver: 1, src: "boPatriot", srcs: ["boPatriot", "boEgwPatriot", "boWeaverAr"],
    own: { part: "bo-own-bases", name: "Mossberg Weaver-style bases", txt: "Mossberg lists Weaver-style bases on the Patriot Synthetic.", src: "boPatriot" } };
  g["remington-model-783"] = { kind: "two", pat: "r783", act: null, src: "boEgw783", srcs: ["boEgw783"],
    own: { part: "bo-own-bases", name: "Remington two-piece scope bases", txt: "EGW says the 783 comes with two-piece bases, which can limit the choice of optics.", src: "boEgw783" },
    check: { head: "Fits the 783 short action", tag: "Short action only", src: "boEgw783",
      why: "EGW makes this rail for the 783 short action (.243, .308, 6.5 Creedmoor), not the long action. This catalog entry doesn't give a caliber, so check yours." } };
  // the Ruger No. 1: integral mounts on the quarter rib, for Ruger's rings
  g["ruger-no-1"] = { kind: "no1", src: "boRugNo1", srcs: ["boRugNo1"],
    own: { part: "bo-own-integral", name: "Ruger integral scope mounts and rings", txt: "The No. 1's quarter rib has integral scope mounts machined into its steel, for the scope rings Ruger includes; Ruger doesn't give the rings' size.", src: "boRugNo1" } };
  // drilled and tapped, no base: Remington 700 pattern
  var bergNote = { txt: "Bergara lists the B-14 BMP's receiver as fitting Remington 700 bases with 6-48 screws; EGW's Remington 700 rails come with #6-48 screws.", src: "boBergBmp" };
  pat("remington-700-sps-308", "r700", "sa", "boRemSps");
  pat("remington-700-sps-65-creedmoor", "r700", "sa", "boRemSps");
  pat("remington-700-sps-compact-65-creedmoor", "r700", "sa", "boRemSps");
  pat("remington-model-700-sps-stainless", "r700", "sa", "boRemSpsSs");
  pat("remington-model-700-adl", "r700", "sa", "boRemAdl");
  pat("remington-model-700-cdl", "r700", null, ["boRemCdl", "boRemCdlR"]);
  pat("remington-model-700-bdl", "r700", null, "boRemBdl");
  pat("remington-model-700-5-r", "r700", null, "boRem5r");
  pat("christensen-arms-mesa-65cm", "r700", "sa", "boChrMesa");
  pat("christensen-arms-ridgeline-fft", "r700", null, "boChrFft");
  pat("bergara-b14-hmr-65cm", "r700", "sa", ["boBergHmr", "boWarneBerg", "boBergBmp"], { note: bergNote });
  pat("bergara-b-14-hunter", "r700", "sa", ["boWarneBerg", "boBergBmp"], { note: bergNote });
  pat("bergara-b-14-ridge", "r700", null, ["boWarneBerg", "boBergBmp"], { note: bergNote });
  pat("bergara-b-14-timber", "r700", null, ["boWarneBerg", "boBergBmp"], { note: bergNote });
  pat("bergara-b-14-bmp", "r700", "sa", ["boBergBmp", "boWarneBerg"]);
  pat("bergara-premier-series-lrp", "r700", null, ["boWarneBerg"], {
    check: { head: "Fits the Premier's current action, with #8-40 screws", tag: "Check screws", src: "boWarneBerg",
      why: "Warne says the Premier's current actions take Remington 700-style bases with #8-40 screws (EGW's come with #6-48 screws), and its early ones Savage round-receiver bases. This catalog entry doesn't give a caliber or year, so check the action length and screws of yours." } });
  ["cz-600-lux", "cz-600-range"].forEach(function (id) {
    pat(id, "r700", null, ["boCzGa", "boCzAr"], {
      check: { head: "Fits if the base's action length matches the {g}'s", tag: "Check action length", src: "boCzGa",
        why: "Guns & Ammo says the {g} takes Remington 700-pattern bases, without saying which action length; check that the base's length matches the receiver." } });
  });
  // other makers' patterns
  pat("tikka-t3x-lite-223", "tikka", null, ["boEgwTikka0", "boEgwTikka"]);
  pat("tikka-t3x-superlite", "tikka", null, ["boEgwTikka0", "boEgwTikka"]);
  pat("savage-110-hunter-65cm", "savrb", "sa", ["boSav110", "boEgwSavRb"], {
    check: { head: "Fits if the 110 Hunter's receiver has a round back", tag: "Check receiver back", src: "boEgwSavRb",
      why: "EGW makes this rail for Savage short actions with a round rear receiver, not flat-back ones, and Savage's page doesn't say which the 110 Hunter has, so check yours." } });
  pat("winchester-model-70-featherweight", "w70", "sa", ["boW70Fw", "boEgwW70Sa"]);
  pat("winchester-model-70-super-grade", "w70", "la", ["boW70Fw", "boEgwW70La"]);
  pat("winchester-model-70-extreme-weather-mb", "w70", "sa", ["boW70Fw", "boEgwW70Sa"]);
  pat("winchester-model-70-extreme-weather-ss", "w70", "sa", ["boW70Fw", "boEgwW70Sa"], {
    check: { head: "Fits the Model 70 short action", tag: "Check action", src: "boEgwW70Sa",
      why: "EGW says some Model 70s in 6.5 Creedmoor (Featherweight Compacts) need its WSM rail instead of the short-action one, so check yours." } });
  pat("winchester-xpr", "xpr", "sa", ["boXpr", "boEgwXpr"]);
  ["browning-x-bolt-2-hunter", "browning-x-bolt-2-speed", "browning-x-bolt-2-medallion"].forEach(function (id) { pat(id, "xbolt", "sa", ["boXbolt", "boBrnRail"]); });
  pat("weatherby-vanguard-compact-243", "howa", "sa", ["boEgwHowaSa"]);
  pat("weatherby-vanguard", "howa", null, ["boEgwHowaSa", "boEgwHowaLa"]);
  pat("howa-1500", "howa", null, ["boEgwHowaSa", "boEgwHowaLa"]);
  ["weatherby-model-307-alpine-ct", "weatherby-model-307-range-xp", "weatherby-model-307-adventure-sd"].forEach(function (id) {
    pat(id, "w307", "sa", ["boWby307Gd", "boWby307Rail", "boWby307Ar"], {
      note: { txt: "American Rifleman calls the 307 a 700-compatible footprint action, but its receiver takes #8-40 screws (Gun Digest), so Weatherby's own 307 rail is listed.", src: "boWby307Gd" } });
  });
  pat("weatherby-mark-v", "markv", null, ["boWarneWby"], {
    check: { head: "Fits if the {g} has a {l}-lug action", tag: "Check 6 or 9 lugs", src: "boWarneWby",
      why: "Warne says the Mark V has a 6-lug action for standard cartridges such as the .270 and .30-06 and a 9-lug action for the magnums, and the two take different bases. This one is made for {m}; this catalog entry doesn't give a caliber, so check yours." } });
  pat("nosler-m21", "nosler", null, ["boTalleyM21Sa", "boTalleyM21La"]);
  pat("kimber-84m-hunter", "kimber", null, ["boTalley84m"]);
  return g;
})();
var GSX_BOLT_TUBE = { 25.4: "1-inch", 30: "30 mm", 34: "34 mm" };
var GSX_BOLT_NONE = {
  why: "The {o} comes without a mount of its own for a flat Picatinny rail, and none is listed for the {g}, so it is not listed here.",
  msg: "{o} removed: it comes without a mount for a flat Picatinny rail, and none is listed for the {g}." };

// ---- lookups
function gsxBoltName(id) {
  try { var f = id && typeof cr === "function" ? cr(id) : null; if (f) return String(f.model || f.name || id); } catch (e) {}
  return "rifle";
}
function gsxBoltBrand(id) { try { var f = id && typeof cr === "function" ? cr(id) : null; return f && f.brand ? String(f.brand) : ""; } catch (e) { return ""; } }
// the rifle's own part without its maker's name in front ("20 MOA Picatinny rail"), for "the {g}'s own ..."
function gsxBoltOwnWhat(gun) {
  var n = gun.own ? gun.own.name : "", b = gun.brand;
  return b && n.indexOf(b + " ") === 0 ? n.slice(b.length + 1) : n.replace(/^\S+ /, "");
}
function gsxBoltFitFor(b) {
  try {
    if (!b || b.platform !== "bolt" || !b.firearmId) return null;
    var g = GSX_BOLT_GUNS[b.firearmId]; if (!g) return null;
    var pat = g.pat ? GSX_BOLT_PAT[g.pat] || null : null;
    var gun = Object.assign({}, g, { name: gsxBoltName(b.firearmId), brand: gsxBoltBrand(b.firearmId), srcs: g.srcs || (g.src ? [g.src] : []) });
    return { id: b.firearmId, plat: "bolt", gun: gun, pat: pat };
  } catch (e) { return null; }
}
function gsxBoltKo(b, slot) { try { return typeof Xi === "function" && b && b.picks ? Xi(b, slot) || null : null; } catch (e) { return null; } }
// the bases made for this rifle's receiver (or listed in place of its own rail), the first one fitted for you
function gsxBoltBases(fit) {
  if (!fit) return [];
  if (fit.gun.kind === "own") return (fit.gun.extra || []).slice();
  var p = fit.pat; if (!p) return [];
  if (p.all) return p.all.slice();
  var act = fit.gun.act;
  if (act === "sa") return (p.sa || []).slice();
  if (act === "la") return (p.la || []).slice();
  return (p.sa || []).concat(p.la || []);
}
function gsxBoltFirst(fit) { var l = gsxBoltBases(fit); return l.length ? GSX_BOLT_PART_BY_ID[l[0]] || null : null; }
// what to check before a base is bought: the gun's own check, or the action length when the catalog gives no caliber
function gsxBoltCheck(fit, base) {
  if (!fit || !base || !base.p || base.p.place !== "base") return null;
  var t = function (s) { return String(s || "").replace(/\{g\}/g, fit.gun.name).replace(/\{m\}/g, base.p.made).replace(/\{l\}/g, base.p.lug || ""); };
  var c = fit.gun.check;
  if (c && fit.gun.kind !== "own") return { head: t(c.head), tag: c.tag, why: t(c.why), src: c.src };
  var p = fit.pat;
  if (p && !fit.gun.act && p.sa && p.la && base.p.act)
    return { head: "Fits if the " + fit.gun.name + " has a " + (base.p.act === "sa" ? "short" : "long") + " action", tag: "Check action length", src: p.lenSrc || fit.gun.src,
      why: "The " + fit.gun.name + " is made in short and long actions, and this base is made for the " + (base.p.act === "sa" ? "short" : "long") + " one. This catalog entry doesn't give a caliber, so check yours." + (p.len ? " " + p.len : "") };
  return null;
}
// how an optic goes on a bolt rifle: rings (a scope's tube: 25.4, 30 or 34 mm, 0 if unknown), box (a red dot or
// holographic sight on the mount in its box), none (no mount for a flat rail here), or unknown (base app's verdict)
function gsxBoltOptic(opt) {
  if (!opt) return { how: "unknown" };
  var od = null; try { od = typeof gsxOpticFor === "function" ? gsxOpticFor(opt) : null; } catch (e) {}
  var fp = (od && od.fp) || [];
  var tube = fp.indexOf("t34") >= 0 ? 34 : fp.indexOf("t30") >= 0 ? 30 : fp.indexOf("t1in") >= 0 ? 25.4 : 0;
  if (tube || (opt.tags && opt.tags.indexOf("scope") >= 0)) return { how: "rings", tube: tube, od: od };
  var r = typeof GSX_LG_OPT !== "undefined" ? GSX_LG_OPT[opt.id] || null : null;
  if (r && (r.box || r.low)) return { how: "box", box: r.box || r.low, r: r };
  if (r) return { how: "none", r: r };
  return { how: "unknown" };
}
function gsxBoltT(t, fit, o) { return gsxFitT(t, fit, o); }
// where the optic sits on this build, in words: the rifle's own rail or the base on it
function gsxBoltWhere(fit, base) {
  if (base && base.p && base.p.gsxBolt && base.p.place === "own" && fit.gun.own && fit.gun.own.part === base.id) return "the " + fit.gun.name + "'s own " + gsxBoltOwnWhat(fit.gun);
  if (base && base.p && base.p.gsxBolt && base.p.place === "base") return "the " + gsxFitName(base);
  return null;
}
function gsxBoltSrcR(pp) {
  return (pp.src || []).map(function (k, i) { var kd = gsxFitKind(k); return { code: "gsx.fit.src", text: kd === "retailer" ? "A licensed retailer's page for this part, with its price." : kd === "other" ? "A published source on it." : i ? "More from the maker." : "The maker's page for this part.", source: gsxFitSrcOf(k) }; });
}
// a scope the base app seats in rings (its p.kind); anything else (a red dot, a holographic sight) takes no rings
function gsxBoltScoped(o) { return !!(o && o.p && o.p.kind); }

// ---- verdicts (from gsxFitGu, the hook on the base app's gu): the bolt rifle's Scope, Scope rings and Scope base
function gsxBoltGu(def, build, slot, opt) {
  if (!slot || !opt || !build || (slot.id !== "optic" && slot.id !== "rings" && slot.id !== "scopeBase")) return null;
  var fit = gsxBoltFitFor(build); if (!fit) return null;
  var cur = !!(build.picks && build.picks[slot.id] === opt.id);
  // a part the base app's rules block with the parts on the build keeps the base app's verdict, which says why
  try { if (!cur && def && typeof def.blocked === "function" && def.blocked(build, slot.id, opt)) return null; } catch (e) {}
  if (slot.id === "scopeBase") return gsxBoltGuBase(fit, build, opt);
  if (slot.id === "rings") return gsxBoltGuRings(fit, build, opt);
  return gsxBoltGuOptic(fit, build, opt);
}
function gsxBoltNoteR(fit) { var n = fit.gun.note; return n ? [{ code: "gsx.fit.note", text: n.txt, source: gsxFitSrcOf(n.src) }] : []; }
function gsxBoltGuBase(fit, build, opt) {
  var gun = fit.gun, pp = opt.p || {}, o = gsxBoltKo(build, "optic"), first = gsxBoltFirst(fit), listed = gsxBoltBases(fit);
  if (!pp.gsxBolt) {
    var lead = opt.id === "bx-seekins-20moa-base-sa" ? "Seekins makes this base for Remington 700 short actions tapped for #8-40 screws. " : "A generic base. ";
    return gsxFitV("INCOMPATIBLE", [{ code: "gsx.fit.incompatible", text: lead + (gun.own ? "The " + gun.name + " comes with its own: the " + gun.own.name + "." : "For the " + gun.name + ", the bases made for its receiver are listed instead.") }]);
  }
  if (pp.place === "own") {
    if (!gun.own || gun.own.part !== opt.id)
      return gsxFitV("INCOMPATIBLE", [{ code: "gsx.fit.incompatible", text: gun.own ? "Not what the " + gun.name + " comes with: it comes with the " + gun.own.name + "." : "The " + gun.name + " comes with no base of its own: its receiver is drilled and tapped for one." }]);
    var rs = [{ code: "gsx.fit.plate", text: "Comes with the " + gun.name + ". " + gun.own.txt, source: gsxFitSrcOf(gun.own.src) }];
    if (gun.kind === "two" && o) {
      var wv = gun.weaver ? "Mossberg's bases are Weaver-style, and a Picatinny ring's recoil lug is likely too wide for a Weaver cross slot (0.206 in against 0.180 in)." : "The maker doesn't say which ring pattern its two-piece bases take.";
      return gsxFitV("UNVERIFIED", [{ code: "gsx.fit.check", text: wv + " The rings and mounts here are Picatinny ones" + (first ? "; the " + gsxFitName(first) + " is made to replace these bases." : "."), source: gsxFitSrcOf(gun.weaver ? "boWeaverAr" : gun.own.src) }].concat(rs),
        "Fits only if the optic's rings or mount fit these bases", { check: 1, tag: "Check rings" });
    }
    if (gun.check && gun.kind === "own") return gsxFitV("UNVERIFIED", [{ code: "gsx.fit.check", text: gun.check.why, source: gsxFitSrcOf(gun.check.src) }].concat(rs), gun.check.head, { check: 1, tag: gun.check.tag });
    return gsxFitV("CONFIRMED", rs, gun.kind === "two" ? "Comes with the rifle: its two-piece bases" : gun.kind === "no1" ? "Comes with the rifle: its integral mounts" : "Comes with the rifle: its own rail", { how: "plate-ok" });
  }
  if (pp.place === "none") {
    if (gun.kind !== "pat") return gsxFitV("INCOMPATIBLE", [{ code: "gsx.fit.incompatible", text: gun.own ? "The " + gun.name + " comes with the " + gun.own.name + "." : "Not for the " + gun.name + "." }]);
    var src0 = { code: "gsx.fit.needs", text: "The " + gun.name + " ships drilled and tapped for " + (fit.pat ? fit.pat.of : "a scope base") + ", with no base.", source: gsxFitSrcOf(gun.src) };
    if (o) return gsxFitV("INCOMPATIBLE", [{ code: "gsx.fit.incompatible", text: "A scope or sight needs a base on the " + gun.name + "'s receiver" + (first ? ": the " + gsxFitName(first) + " is fitted for you." : ".") }, src0]);
    return gsxFitV("CONFIRMED", [src0], "How it ships: no base", { how: "plate-ok" });
  }
  // a base sold separately
  var srcR = gsxBoltSrcR(pp);
  if (listed.indexOf(opt.id) < 0) {
    var what = gun.own ? "The " + gun.name + " comes with the " + gun.own.name + "." : first ? "For the " + gun.name + ", the " + gsxFitName(first) + (listed.length > 1 ? " and the other bases made for its receiver are" : " is") + " listed." : "";
    return gsxFitV("INCOMPATIBLE", [{ code: "gsx.fit.incompatible", text: "Made for " + pp.made + ". " + what }].concat(srcR));
  }
  var how = gun.kind === "own" ? "In place of the " + gun.name + "'s factory rail: made for " + pp.made + "." : gun.kind === "two" ? "In place of the " + gun.own.name + " the " + gun.name + " comes with: made for " + pp.made + "." : "Made for " + pp.made + ". The " + gun.name + " ships drilled and tapped for it, with no base.";
  var rs2 = [{ code: "gsx.fit.plate", text: how + (pp.moa ? " Built-in elevation: " + pp.moa + " MOA." : " Flat: no built-in elevation.") }, { code: "gsx.fit.needs", text: "", source: gsxFitSrcOf(gun.src) }].concat(srcR, gsxBoltNoteR(fit));
  var gk = gsxFitKind(gun.src);
  rs2[1].text = gun.kind === "own" || gun.kind === "two" ? gun.own.txt : (gk === "retailer" ? "A licensed retailer's page for the " : gk === "other" ? "A published review of the " : "The maker's page for the ") + gun.name + ": drilled and tapped, no base.";
  var c = gsxBoltCheck(fit, opt);
  if (c) return gsxFitV("UNVERIFIED", [{ code: "gsx.fit.check", text: c.why, source: gsxFitSrcOf(c.src) }].concat(rs2), c.head, { check: 1, tag: c.tag });
  return gsxFitV("CONFIRMED", rs2, "Documented fit: made for this receiver", { how: "plate-ok" });
}
function gsxBoltGuRings(fit, build, opt) {
  var gun = fit.gun, base = gsxBoltKo(build, "scopeBase"), o = gsxBoltKo(build, "optic"), oo = gsxBoltOptic(o), where = gsxBoltWhere(fit, base);
  if (gun.kind === "no1") {
    if (opt.id === "ba-rg-auto" && !o) return gsxFitV("CONFIRMED", [{ code: "gsx.fit.plate", text: "The No. 1 comes with Ruger's scope rings for its integral mounts. Ruger doesn't give their size.", source: gsxFitSrcOf("boRugNo1") }], "Ruger's rings come with the rifle", { how: "plate-ok" });
    if (opt.id === "ba-rg-auto") return gsxFitV("UNVERIFIED", [{ code: "gsx.fit.check", text: "The No. 1's integral mounts take the scope rings Ruger includes, and Ruger doesn't give their size: check them against the scope's tube.", source: gsxFitSrcOf("boRugNo1") }],
      "Ruger's own rings, size to check", { check: 1, tag: "Check ring size" });
    return gsxFitV("INCOMPATIBLE", [{ code: "gsx.fit.incompatible", text: "Picatinny rings don't fit the No. 1: its quarter rib has integral mounts for Ruger's own rings.", source: gsxFitSrcOf("boRugNo1") }]);
  }
  if (!o) return opt.id === "ba-rg-auto" ? gsxFitV("CONFIRMED", [{ code: "gsx.fit.plate", text: "With no scope on the build, no rings go on. Pick a scope and its rings are shown at the height it comes at." }], "No rings: no scope on the build", { how: "plate-ok" }) : null;
  var on = where || (gun.kind === "own" ? "the " + gun.name + "'s own rail" : "the base fitted with a scope");
  if (!gsxBoltScoped(o)) {
    if (opt.id !== "ba-rg-auto") return null;
    return gsxFitV("CONFIRMED", [{ code: "gsx.fit.plate", text: "No rings go on: the " + gsxFitName(o) + " clamps to " + on + " with its own mount." }], "No rings: the optic has its own mount", { how: "plate-ok" });
  }
  var rt = gsxBoltRingTube(opt), rtN = rt ? GSX_BOLT_TUBE[rt] : "";
  var tubeTxt = rt ? (oo.how === "rings" && oo.tube === rt ? " Made for " + rtN + " tubes, like the " + gsxFitName(o) + "'s." : " Made for " + rtN + " scope tubes.") : opt.id === "ba-rg-auto" ? " Shown at the height each scope comes at." : "";
  var rs = [{ code: "gsx.fit.plate", text: "Picatinny rings: they clamp to " + on + "." + tubeTxt }];
  if (gun.check && gun.kind === "own") return gsxFitV("UNVERIFIED", [{ code: "gsx.fit.check", text: gun.check.why, source: gsxFitSrcOf(gun.check.src) }].concat(rs), gun.check.head, { check: 1, tag: gun.check.tag });
  if (gun.kind === "two" && gun.weaver && base && base.id === "bo-own-bases")
    return gsxFitV("UNVERIFIED", [{ code: "gsx.fit.check", text: "The Patriot's own bases are Weaver-style, and a Picatinny ring's recoil lug is likely too wide for a Weaver cross slot.", source: gsxFitSrcOf("boWeaverAr") }].concat(rs), "Fits only if the rings take Weaver bases", { check: 1, tag: "Check rings" });
  return gsxFitV("CONFIRMED", rs, "Documented fit: Picatinny rings", { how: "plate-ok" });
}
function gsxBoltGuOptic(fit, build, opt) {
  var gun = fit.gun, oo = gsxBoltOptic(opt);
  if (oo.how === "unknown") return null;
  if (oo.how === "none") return gsxFitV("INCOMPATIBLE", [{ code: "gsx.fit.incompatible", text: gsxBoltT(GSX_BOLT_NONE.why, fit, opt), source: oo.r && oo.r.src ? gsxFitSrcOf(oo.r.src) : undefined }]);
  var tubeN = oo.tube ? GSX_BOLT_TUBE[oo.tube] : null;
  if (gun.kind === "no1") {
    if (oo.how === "box") return gsxFitV("INCOMPATIBLE", [{ code: "gsx.fit.incompatible", text: "The No. 1 has no Picatinny rail for the " + gsxFitName(opt) + "'s own mount: its quarter rib has integral mounts for Ruger's scope rings.", source: gsxFitSrcOf("boRugNo1") }]);
    return gsxFitV("UNVERIFIED", [{ code: "gsx.fit.check", text: "The " + gsxFitName(opt) + (tubeN ? ", with a " + tubeN + " tube," : "") + " rides in the rings Ruger includes, on the No. 1's integral mounts. Ruger doesn't give the rings' size, so check that they fit the tube.", source: gsxFitSrcOf("boRugNo1") }],
      "Fits if Ruger's rings match its tube", { check: 1, tag: "Check ring size" });
  }
  var base = gsxBoltKo(build, "scopeBase"), where = gsxBoltWhere(fit, base), first = gsxBoltFirst(fit), reasons = [], head, ex;
  var mountTxt = oo.how === "rings" ? "The " + gsxFitName(opt) + (tubeN ? " has a " + tubeN + " tube and" : "") + " rides in a pair of Picatinny rings" : "The " + gsxFitName(opt) + " clamps with its own mount";
  if (where && !(gun.kind === "two" && base && base.id === "bo-own-bases")) {
    var ownRail = base && base.p && base.p.place === "own";
    reasons.push({ code: "gsx.fit.needs", text: mountTxt + (oo.how === "rings" ? " on " : " to ") + where + ".", source: gsxFitSrcOf(ownRail ? gun.own.src : base.p.src[0]) });
    head = ownRail ? "Documented fit on the rifle's own rail" : "Documented fit on the base made for this rifle"; ex = { how: ownRail ? "ownrail" : "base" };
  } else if (first) {
    var ships = gun.kind === "two" ? "comes with " + gsxBoltOwnWhat(gun) + ", and the rings and mounts here are Picatinny ones" : "ships drilled and tapped, with no base";
    reasons.push({ code: "gsx.fit.needs", text: "The " + gun.name + " " + ships + ": the " + gsxFitName(first) + " (" + first.brand + ", made for " + first.p.made + ") is fitted for you. " + mountTxt + (oo.how === "rings" ? " on it." : " to it."), source: gsxFitSrcOf(gun.src) });
    head = "Documented fit with a base fitted for you"; ex = { how: "base" };
  } else return null;
  if (oo.how === "box" && oo.r && oo.r.src) {
    reasons.push({ code: "gsx.fit.direct", text: "In the box: " + oo.box + ".", source: gsxFitSrcOf(oo.r.src) });
    if (oo.r.src2) reasons.push({ code: "gsx.fit.src", text: "A published review of it.", source: gsxFitSrcOf(oo.r.src2) });
    reasons.push({ code: "gsx.fit.note", text: "The co-witness heights its maker gives are for AR-15 iron sights." });
  }
  if (gun.check && gun.kind === "own") return gsxFitV("UNVERIFIED", [{ code: "gsx.fit.check", text: gun.check.why, source: gsxFitSrcOf(gun.check.src) }].concat(reasons), gun.check.head, { check: 1, tag: gun.check.tag });
  return gsxFitV("CONFIRMED", reasons.concat(gsxBoltNoteR(fit)), head, ex);
}

// ---- lists: options left out, and notes
function gsxBoltHide(build, slot, opt) {
  try {
    if (!slot || !opt || !build || (slot.id !== "optic" && slot.id !== "rings" && slot.id !== "scopeBase")) return false;
    var cur = !!(build.picks && build.picks[slot.id] === opt.id), fit = gsxBoltFitFor(build);
    // the base bolt rifle keeps the base app's lists: the parts here are not listed on it
    if (!fit) return !cur && !!(opt.p && opt.p.gsxBolt);
    if (cur) return false;
    var gun = fit.gun;
    if (slot.id === "optic") { var oo = gsxBoltOptic(opt); return oo.how === "none" || (gun.kind === "no1" && oo.how === "box"); }
    if (slot.id === "rings") return gun.kind === "no1" && opt.id !== "ba-rg-auto";
    if (gun.own && gun.own.part === opt.id) return gun.kind === "two" && !!(build.picks && build.picks.optic);
    if (opt.id === "bo-nobase") return gun.kind !== "pat";
    return gsxBoltBases(fit).indexOf(opt.id) < 0;
  } catch (e) { return false; }
}
function gsxBoltNote(slot, kind, st) {
  try {
    if (!slot || (slot.id !== "optic" && slot.id !== "rings" && slot.id !== "scopeBase")) return null;
    var fit = gsxBoltFitFor(st.build); if (!fit) return null;
    var gun = fit.gun, cls = kind === 1 ? "px-4 pt-2 text-xs leading-relaxed text-fog-500" : kind === 2 ? "mt-0.5 text-xs leading-relaxed text-fog-400" : "px-1 pb-1 text-xs leading-relaxed text-fog-500";
    var p = function (t, links) { return gsxH("p", { className: cls }, t, links || null); };
    var none = " The MRO and the ACOG TA31 here come without a mount for a flat rail, so they are not listed.";
    if (slot.id === "optic") {
      var s, l;
      if (gun.kind === "own") {
        s = "The " + gun.name + " comes with its own rail: scopes ride in Picatinny rings on it, red dots clamp to it with the mount in their box.";
        l = gun.own.txt + " Scopes and low-power scopes ride in Picatinny rings on it; red dots and holographic sights clamp to it with the mount in their box." + (gun.check ? " " + gun.check.why : "") + none;
      } else if (gun.kind === "no1") {
        s = "The No. 1 takes a scope in Ruger's rings on its integral mounts, so only scopes are listed.";
        l = gun.own.txt + " So only scopes are listed, each to check against the rings' size; red dots and holographic sights, which clamp to a Picatinny rail, are not.";
      } else if (gun.kind === "two") {
        s = "The " + gun.name + " comes with two-piece bases; with an optic, a one-piece Picatinny rail made for it is fitted for you.";
        l = gun.own.txt + " The rings and mounts here are Picatinny ones, so with an optic, EGW's one-piece rail made for the " + gun.name + " is fitted for you in place of those bases" + (gun.weaver ? ": a Picatinny ring's recoil lug is likely too wide for a Weaver cross slot." : ".") + none;
      } else {
        s = "The " + gun.name + " ships drilled and tapped with no base: the base made for it is fitted for you when you pick an optic.";
        l = "The " + gun.name + "'s receiver is drilled and tapped for " + (fit.pat ? fit.pat.of : "a scope base") + ", and it ships without one. When you pick an optic, the first base listed for it is fitted for you, priced and named with its maker; scopes ride in Picatinny rings on it, red dots clamp to it with the mount in their box." + none;
      }
      return kind === 1 ? p(s) : p(l, gsxLgSrcLinks(gun.srcs));
    }
    if (slot.id === "rings") return p(gun.kind === "no1" ? "The No. 1 takes Ruger's own rings on its integral mounts. Ruger doesn't give their size: check them against the scope's tube." : "Rings must match the scope's tube: 1 inch, 30 mm or 34 mm. The ring height sets how far the scope sits above the base.");
    var b = gsxBoltBases(fit), lead;
    if (gun.kind === "own") lead = "The " + gun.name + " comes with its own: the " + gun.own.name + (b.length ? ". The rails listed after it are made to replace it." : ".");
    else if (gun.kind === "no1") lead = "The No. 1's quarter rib has integral mounts for Ruger's rings: no base goes on it.";
    else if (gun.kind === "two") lead = "The " + gun.name + " comes with two-piece bases. The one-piece rails listed are made for it, each with its maker and what it fits; with an optic on, the first is fitted for you, since the rings and mounts here are Picatinny ones.";
    else lead = "The bases made for the " + gun.name + "'s receiver, each with its maker and what it fits; it ships with none.";
    return p(lead + (b.length ? " A flat base keeps the scope level with the bore; 20 MOA tilts it for long range." : ""));
  } catch (e) { return null; }
}

// ---- the mounting panel (gsxSystemFor / GsxPlates): what the rifle comes with and the bases made for it
function gsxBoltSysFor(def, fa) {
  try {
    var b = ue.getState().build;
    if (!b || b.platform !== "bolt" || (fa && b.firearmId !== fa.id)) return null;
    var fit = gsxBoltFitFor(b); if (!fit) return null;
    var gun = fit.gun;
    var label = gun.kind === "own" ? "Its own rail: " + gun.own.name : gun.kind === "no1" ? "Integral scope mounts for Ruger's rings" : fit.pat ? fit.pat.label : "Scope base";
    return { sys: null, bolt: 1, label: label };
  } catch (e) { return null; }
}
function gsxBoltPlates(o, sys) {
  try {
    gsxFitInit();
    var b = ue.getState().build, fit = gsxBoltFitFor(b), opt = gsxBoltKo(b, "optic");
    if (!fit || !opt) return null;
    var gun = fit.gun, base = gsxBoltKo(b, "scopeBase"), rows = [];
    if (gun.own) rows.push({ id: "own-" + gun.id, m: gun.name + ":", n: gun.own.name, sys: "Comes with the rifle", mat: null, oz: null, usd: null, note: gun.own.txt, s: "fit:" + gun.own.src, cur: !!(base && base.id === gun.own.part) });
    gsxBoltBases(fit).forEach(function (id) {
      var m = GSX_BOLT_PART_BY_ID[id]; if (!m) return; var pp = m.p, c = gsxBoltCheck(fit, m);
      rows.push({ id: m.id, m: m.brand, n: m.name, sys: c ? "Sold separately; " + c.tag.toLowerCase() : "Sold separately", mat: pp.mat, h: null, oz: null, usd: pp.usd,
        note: "For " + pp.made + "." + (pp.moa ? " " + pp.moa + " MOA built in." : " Flat."), s: "fit:" + pp.src[0], cur: !!(base && base.id === m.id) });
    });
    var oo = gsxBoltOptic(opt), where = gsxBoltWhere(fit, base);
    var lead = (where ? "On the " + gun.name + ", the " + gsxFitName(opt) + (oo.how === "rings" ? " rides in Picatinny rings on " + where + "." : " clamps with its own mount to " + where + ".") : "The " + gun.name + "'s mounting:") + (gun.own ? " What it comes with" + (gsxBoltBases(fit).length ? " and the bases made for it:" : ":") : " The bases made for its receiver:");
    return gsxH("div", null,
      gsxH("p", { className: "gsx-d", style: { marginBottom: "6px" } }, lead),
      gsxH("div", { className: "gsx-grid2" }, rows.map(function (m) { return gsxH(GsxPlate, { key: m.id, m: m, cur: !!m.cur }); })));
  } catch (e) { return null; }
}

// ---- reconcile (hookpost on the bolt rifle's ngt, after the base app's rules): the base follows the rifle and the optic
function gsxBoltRingMsg(res, before) {
  try {
    var b = res.build, was = before && before.picks ? before.picks.rings : null;
    if (!was || was === "ba-rg-auto" || b.picks.rings !== "ba-rg-auto") return;
    var o = gsxBoltKo(b, "optic"), oo = gsxBoltOptic(o), txt = null;
    if (o && !gsxBoltScoped(o)) txt = gsxFitName(gsxBoltKo(before, "rings")) + " taken off: the " + gsxFitName(o) + " clamps to the rail with its own mount, not in rings.";
    else {
      var wo = gsxBoltKo(before, "rings"), wt = gsxBoltRingTube(wo);
      if (wt && oo.how === "rings" && oo.tube && oo.tube !== wt)
        txt = (was === GSX_BOLT_RING34 ? "Vortex's 34 mm rings" : gsxFitName(wo)) + " set back to the scope's own: the " + gsxFitName(o) + " has a " + GSX_BOLT_TUBE[oo.tube] + " tube.";
    }
    if (!txt) return;
    var i = res.changes.indexOf("Rings set back to the scope's own height.");
    if (i >= 0) res.changes[i] = txt; else res.changes.push(txt);
  } catch (e) {}
}
function gsxBoltReconcile(res, before) {
  try {
    var b = res && res.build; if (!b || !b.picks || !res.changes) return null;
    gsxBoltRingMsg(res, before);
    var fit = gsxBoltFitFor(b); if (!fit) return null;
    var picks = b.picks, gun = fit.gun, o = gsxBoltKo(b, "optic"), oo = gsxBoltOptic(o);
    var full = function (x) { return x ? (x.brand === "Factory" ? x.name : x.brand + " " + x.name) : ""; };
    // an optic with no way onto this rifle
    if (o && (oo.how === "none" || (gun.kind === "no1" && oo.how === "box"))) {
      picks.optic = null;
      res.changes.push(oo.how === "none" ? gsxBoltT(GSX_BOLT_NONE.msg, fit, o) : gsxFitName(o) + " removed: the No. 1 has no Picatinny rail for its mount; its integral mounts take Ruger's scope rings.");
      o = null;
    }
    var base = gsxBoltKo(b, "scopeBase"), listed = gsxBoltBases(fit), first = gsxBoltFirst(fit);
    var quiet = !base || base.id === "ba-base-factory";
    var set = function (id, msg) { if (picks.scopeBase === id) return; picks.scopeBase = id; if (msg) res.changes.push(msg); };
    var chk = function (x) { var c = gsxBoltCheck(fit, x); return c ? " " + c.head + "." : ""; };
    if (gun.kind === "own" || gun.kind === "no1") {
      if (!base || (base.id !== gun.own.part && listed.indexOf(base.id) < 0))
        set(gun.own.part, quiet ? null : gsxFitName(base) + " swapped for the " + gun.name + "'s own: the " + gun.own.name + ".");
      if (gun.kind === "no1" && picks.rings && picks.rings !== "ba-rg-auto") { picks.rings = "ba-rg-auto"; res.changes.push("Rings set to the ones Ruger includes: the No. 1's integral mounts take Ruger's own rings."); }
      return null;
    }
    var onList = base && listed.indexOf(base.id) >= 0;
    if (gun.kind === "two") {
      if (!o) { if (!onList && !(base && base.id === gun.own.part)) set(gun.own.part, quiet ? null : gsxFitName(base) + " swapped for the " + gun.own.name + " the " + gun.name + " comes with."); return null; }
      if (onList || !first) return null;
      set(first.id, "Scope base changed to the " + full(first) + ", made for the " + gun.name + ": " + (gun.weaver ? "its own bases are Weaver-style, and the Picatinny rings and mounts here are likely too wide for a Weaver cross slot." : "the rings and mounts here are Picatinny ones, and EGW makes this one-piece rail in place of its two-piece bases.") + chk(first));
      return null;
    }
    // drilled and tapped, no base: none until an optic needs one
    if (!o) { if (!onList && !(base && base.id === "bo-nobase")) set("bo-nobase", quiet ? null : gsxFitName(base) + " removed: it isn't made for the " + gun.name + "'s receiver."); return null; }
    if (onList || !first) return null;
    set(first.id, "Scope base fitted: the " + full(first) + ", made for " + first.p.made + ". The " + gun.name + " ships drilled and tapped, with no base." + chk(first));
  } catch (e) {}
  return null;
}
// the ring rules (hookpost on N2, the bolt rifle's blocked rules, every bolt build): rings made for one tube size
// (Vortex's 34 mm rings, the 30 mm and 1-inch copies) only on a scope with that tube
function gsxBoltBlocked(res, t, slotId, opt) {
  try {
    if (res || slotId !== "rings" || !opt) return null;
    var rt = gsxBoltRingTube(opt); if (!rt) return null;
    var o = gsxBoltKo(t, "optic"), oo = gsxBoltOptic(o);
    if (!gsxBoltScoped(o)) return "Fit a scope first"; // as the base app's other rings
    if (oo.how !== "rings" || !oo.tube || oo.tube === rt) return null;
    return "Made for " + GSX_BOLT_TUBE[rt] + " scope tubes; the " + gsxFitName(o) + " has a " + GSX_BOLT_TUBE[oo.tube] + " tube";
  } catch (e) { return null; }
}

// ---- the 3D parts list (hookpost on the bolt rifle's assembler agt): the base drawn is named as the rifle's own rail
// or the base on the build; a drilled receiver with no base shows none
function gsxBoltAssemble(res, build) {
  try { gsxRagPost(res, build); } catch (e) { gsxRErr("gsxRagPost", e); }
  try { gsxHmrPost(res, build); } catch (e) { gsxRErr("gsxHmrPost", e); }   // the Bergara B-14 HMR after Bergara's photo (real_bolt_hmr.js)
  try { gsxPrrPost(res, build); } catch (e) { gsxRErr("gsxPrrPost", e); }   // the Ruger Precision Rifle after Ruger's photo (real_bolt_rpr.js)
  try {
    if (!res || !res.parts || !build) return null;
    var fit = gsxBoltFitFor(build); if (!fit) return null;
    var base = gsxBoltKo(build, "scopeBase"); if (!base || !base.p || !base.p.gsxBolt) return null;
    for (var i = res.parts.length - 1; i >= 0; i--) {
      var p = res.parts[i]; if (!p || p.key !== "scope-base") continue;
      if (base.p.place === "none") { res.parts.splice(i, 1); continue; }
      if (base.p.place === "own" && fit.gun.own && fit.gun.own.part === base.id) { p.name = fit.gun.own.name; p.blurb = fit.gun.own.txt; }
      else { p.name = base.short || base.name; p.blurb = base.blurb; }
    }
  } catch (e) {}
  return null;
}

try { if (typeof navigator !== "undefined" && navigator.webdriver) window.__gsxBolt = { guns: GSX_BOLT_GUNS, pat: GSX_BOLT_PAT, parts: GSX_BOLT_PARTS, fitFor: gsxBoltFitFor, hide: gsxBoltHide, optic: gsxBoltOptic, bases: gsxBoltBases, gu: gsxFitGu, note: gsxBoltNote }; } catch (e) {}
