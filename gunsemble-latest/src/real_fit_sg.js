// ---------- optic fit on the shotgun platform (2026-12-20, Dominic: every firearm gets only the optics that fit it,
// with the mounts each one needs, researched maker by maker; all 97 catalogued shotguns, in two passes).
// The shotgun's optics are 17 Picatinny red dots and holographic sights. How one goes on depends on the gun:
// - a rail from the factory (Benelli M4, SuperNova 3 Tactical, Beretta 1301 Tactical and A300 Ultima Patrol, Kel-Tec
//   KSG and KSG-25, S&W M&P12, the 870 ghost ring's XS sight rail): the optic clamps on with the mount in its box;
//   the MRO here comes without one, so Trijicon's MRO mount is fitted (the low one first);
// - a receiver its maker drills and taps (Mossberg 590A1, 590S, Retrograde, 930 and 940 Pro; Remington 870s; Benelli
//   M2 Tactical, SuperNova Tactical, SBE3; Beretta A400 Xtreme Plus and 1301 Competition; Winchester SXP Defender):
//   the maker's or EGW's rail for those holes is fitted before any optic (sys.rails), and only optics that come with
//   their own Picatinny mount are listed;
// - a receiver its maker lists as not drilled and tapped (Benelli's field guns and the original Nova Tactical): no
//   optic is listed (sys.none);
// second pass: Stoeger's M3000s (EGW's rail for the Weaver 93 holes), the 940 JM Pro, the CZ 1012 G2's Weaver-style
// rail, the Rock Island VR80 and VR60 rails; "check" guns, whose maker's page does not say the receiver is drilled and
// tapped while a rail is made for the family's drilled receivers (Mossberg 500s, 590 Cruiser and 835; 870s; V3 and
// Versa Max; SXP Field and Black Shadow; Maxus II and Silver; M3500; Renegauge; Affinity 3; Vinci; Nova 3): the rail
// is listed and fitted, and the fit is "not verified" with the reason (sys.check); no optic, with the reason, where
// the receiver needs drilling first (Winchester SX4, Remington 1100 and 11-87) or no rail or base for the gun was
// found (Browning A5, Gold and BPS, Maverick 88s, Benelli M3 and Nova Compact, and others).
// The base shotgun (no catalogued gun) keeps the base app's list and its generic rails. The rules and verdicts are real_fit_lg.js's; this file
// holds the shotgun's data, and hooks.py ("shotgun optic fit") adds the mounts here to the shotgun's Optic mount slot,
// hookposts its reconcile Agt and its assembler Rgt (the factory rail is named as the gun's own).

// ---- sources (read 12-20)
(function () {
  var D = "2026-12-20";
  var M = function (u, pub, t) { return gsxFitS(u, pub, "manufacturer", t, D); };
  var R = function (u, pub, t) { return gsxFitS(u, pub, "retailer", t, D); };
  var O = function (u, pub, t) { return gsxFitS(u, pub, "other", t, D); };
  Object.assign(GSX_FIT_SRC, {
    // Benelli
    sgM4: M("https://www.benelliusa.com/node/74", "Benelli USA", "M4 Tactical (11703, and 11707 with a pistol grip; $2,299): a Picatinny rail is included; receiver drilled and tapped; ghost-ring sights"),
    sgM4h2o: O("https://athlonoutdoors.com/article/benelli-m4-h2o-tactical/", "Athlon Outdoors", "Benelli M4 H2O Tactical (MSRP $2,299): receiver drilled and tapped, Picatinny rail, ghost-ring sights"),
    sgSn3t: M("https://www.benelliusa.com/shotguns/supernova-3-tactical-pump-action-shotgun", "Benelli USA", "SuperNova 3 Tactical (21551 $979, 21552 $1,029, 21557 $1,149): factory-installed ghost ring sights and an integrated Picatinny rail for a red dot; drilled and tapped"),
    sgM2t: M("https://www.benelliusa.com/node/72", "Benelli USA", "M2 Tactical: drilled and tapped on the ghost-ring models 11052 ($1,699), 11053 ($1,599) and 11029 ($1,699); not on 11054, with open rifle sights ($1,599)"),
    sgSnt: M("https://www.benelliusa.com/node/78", "Benelli USA", "SuperNova Tactical (20145 open rifle sights $579; 20155 and 20160 ghost ring $629): drilled and tapped"),
    sgSbe3: M("https://www.benelliusa.com/shotguns/super-black-eagle-3-shotguns-3-1-2", "Benelli USA", "Super Black Eagle 3, 3.5 in ($2,399 to $2,599): drilled and tapped on 10316, 10380, 10311, 10360, 10361, 10385, 10350, 10351, 10371 and 10376; not on 11230 or 11233"),
    sgSbe3b: M("https://www.benelliusa.com/node/321", "Benelli USA", "Super Black Eagle 3, 3 in ($2,149 to $2,399): drilled and tapped only on 11252 and 11253 (20 and 28 gauge, 24 in)"),
    sgM2f: M("https://www.benelliusa.com/node/54", "Benelli USA", "M2 Field ($1,699 to $1,829): drilled and tapped, no (every item); red-bar front sight"),
    sgMonte: M("https://www.benelliusa.com/node/60", "Benelli USA", "Montefeltro (10881 to 10886, $1,699): drilled and tapped, no; red-bar front sight"),
    sgEthos: M("https://www.benelliusa.com/shotguns/ethos-shotguns", "Benelli USA", "Ethos (10461, 10462, 10471, 10472 and 10480; $2,599): drilled and tapped, no; fiber-optic front sight"),
    sgEthosC: M("https://www.benelliusa.com/node/163", "Benelli USA", "Ethos Cordoba BE.S.T. ($2,549): drilled and tapped, no; red fiber-optic front sight"),
    sgNovaT: M("https://www.benelliusa.com/shotguns/nova-tactical-pump-action-shotguns", "Benelli USA", "Nova Tactical (20051 ghost ring $499, 20050 open rifle sights $479, 20090 $689): drilled and tapped, no"),
    sgSnF: M("https://www.benelliusa.com/shotguns/supernova-pump-action-shotguns", "Benelli USA", "SuperNova (20100 $749, 20117 $849): drilled and tapped, no; red-bar front sight"),
    sgBen61193: R("https://www.midwestgunworks.com/page/mgwi/prod/61193", "Midwest Gun Works", "Benelli Vinci / M2 / Ethos tactical top rail, 61193 ($63): steel, for drilled and tapped receivers; the screws (61192) are not included"),
    sgBen80264: R("https://www.midwestgunworks.com/page/mgwi/prod/80264", "Midwest Gun Works", "Benelli SBE3 Picatinny rail kit, 80264 ($89, sold out): aluminium"),
    sgEgw46000: M("https://egwguns.com/benelli-supernova-pump-picatinny-rail", "EGW (Evolution Gun Works)", "Benelli SuperNova pump Picatinny rail, 46000 ($29.99): 6061-T6 aluminium, screws included; for the SuperNova Tactical, not the field SuperNovas 20100 to 20120"),
    // Beretta
    sgA300ar: O("https://www.americanrifleman.org/content/new-for-2023-beretta-a300-ultima-patrol", "American Rifleman", "New for 2023: Beretta A300 Ultima Patrol (MSRP $1,099): a Picatinny rail with wing-protected, adjustable sights"),
    sgA300ch: M("https://www.beretta.com/en-us/product/a300-ultima-patrol-chisel-FA0206", "Beretta", "A300 Ultima Patrol Chisel (from $1,599): includes an installed 7-slot Picatinny rail and 3 M-LOK mounting points"),
    sgBerE01985: M("https://www.beretta.com/en-us/product/beretta-aluminum-picatinny-for-1301-tactical-and-a300-patrol-E01985", "Beretta", "Aluminum Picatinny for 1301 Tactical and A300 Patrol, E01985 ($79): for Beretta's 3 in semi-autos with drilled and tapped receivers (1301 Tactical, A300 Patrol, A300 Ultima Patrol, A300 Turkey, TX4 and others); replaces the polymer rail as a direct-fit upgrade for the factory rail"),
    sgB1301: M("https://www.beretta.com/en-us/beretta-1301-tactical/", "Beretta", "1301 Tactical (from $1,720): the receiver offers an aircraft-grade aluminium MIL-STD 1913 Picatinny rail; protected ghost-ring sights"),
    sgB1301m2: R("https://palmettostatearmory.com/beretta-1301-tactical-mod-2-12ga-shotgun-7rd-18-5-black-j131m2ctt187le.html", "Palmetto State Armory", "Beretta 1301 Tactical Mod 2, J131M2CTT187LE ($1,704.99): ships optic-ready on an aircraft-grade aluminium MIL-STD 1913 Picatinny rail; ghost-ring sights"),
    sgBerE5d864: R("https://www.midwestgunworks.com/page/mgwi/prod/e5d864", "Midwest Gun Works", "Beretta 1301 Competition / TX4 / A400 Xtreme Plus scope mount base, E5D864 ($78.95): aluminium; a buyer reports a perfect fit on an A400 Xtreme Plus once the receiver's rubber plugs were out, another that it does not fit the 1301 Mod 2"),
    // Mossberg
    sgMossRail: M("https://www.mossberg.com/picatinny-rail-scope-mount-blued-95207.html", "Mossberg", "Picatinny rail scope mount, blued, 95207 ($50.00, shown out of stock): fits drilled and tapped shotguns: 500, 505, 510, 590, 590A1, 535, 835, 930, 935 and 940"),
    sgEgw45310: M("https://egwguns.com/mossberg-500-590-835-930-935-all-years-shotgun-picatinny-rail", "EGW (Evolution Gun Works)", "Mossberg 500, 590, 835 (all years) shotgun Picatinny rail, 45310 ($29.99): 6061-T6 aluminium; also the 930 and 935; four screws (included) in the receiver's factory holes, once their plugs are out"),
    sg590a1: M("https://www.mossberg.com/firearms/shotguns/590-a1.html", "Mossberg", "590A1 family (7-shot $770 to $826, 9-shot $861 to $1,086): drilled and tapped receiver; most models have ghost ring sights, standard or XS rail-mounted"),
    sg590a1ml: M("https://www.mossberg.com/590a1-m-lok-50769.html", "Mossberg", "590A1 9-Shot, 50769 ($1,086): drilled and tapped receiver; ghost ring sights"),
    sgRetro: M("https://www.mossberg.com/590-retrograde-52150.html", "Mossberg", "590 Retrograde, 52150 ($721): drilled and tapped receiver; bead sight"),
    sg590s: M("https://resources.mossberg.com/journal/introducing-the-590s-pump-action-series", "Mossberg", "Introducing the 590S pump-action series (51602 and 51603, $623 to $731): receivers drilled and tapped on all models; a bead (18.5 in) or ghost ring (20 in) sight"),
    sg930: M("https://resources.mossberg.com/journal/series-overview-930-tactical", "Mossberg", "Series overview: 930 Tactical: drilled and tapped receiver; select models have LPA ghost ring sights and Picatinny rails"),
    sg940f: M("https://www.mossberg.com/940-pro-field-85155.html", "Mossberg", "940 Pro Field, 85155 ($987): drilled and tapped receiver; HIVIZ fiber-optic front sight"),
    sg940w: M("https://www.mossberg.com/940-pro-waterfowl-85186.html", "Mossberg", "940 Pro Waterfowl, 85186 ($1,141): drilled and tapped; a cut receiver for direct mounting of Shield RMSc-pattern micro dots, with adapter plates included for RMR, Docter and Leupold footprints"),
    sg940t: M("https://www.mossberg.com/firearms/shotguns/940-pro/940-pro-tactical.html", "Mossberg", "940 Pro Tactical: optic-ready receiver cuts for direct mounting of Shield RMSc-pattern micro dots; drilled and tapped receiver"),
    sg940spx: M("https://www.mossberg.com/940-pro-tactical-spx-85162.html", "Mossberg", "940 Pro Tactical SPX, 85162 ($1,190): drilled and tapped receiver; optic-ready (Shield RMSc footprint), with adapter plates for RMR, Docter and Leupold footprints included; a removable ghost ring sight plate"),
    // Remington
    sgEgw40800: M("https://egwguns.com/remington-870-shotgun-picatinny-rail-0-moa", "EGW (Evolution Gun Works)", "Remington 870 scope mount Picatinny rail 0 MOA, 40800 ($29.99): 6061-T6 aluminium; for the 12 gauge 870 and 870 Fieldmaster with 3 or 4 holes drilled and tapped on top; usually not 20 gauge; screws included"),
    sg870st: M("https://www.remarms.com/shotguns/tactical/model-870-synthetic-tactical-7-round", "Remington", "Model 870 Synthetic Tactical 7-Round, R25077: drilled and tapped for optics; single bead"),
    sg870mag: M("https://www.remarms.com/shotguns/tactical/model-870-tactical-magpul", "Remington", "Model 870 Tactical Magpul, R81192: drilled and tapped for optics; bead sight"),
    sg870fm: M("https://www.remarms.com/shotguns/pump-action/model-870/model-870-fieldmaster", "Remington", "Model 870 Fieldmaster (R68864 and others): the receiver is drilled and tapped for a scope mount; bead sight"),
    sg870ss: M("https://www.remarms.com/shotguns/pump-action/model-870/model-870-sps-superslug", "Remington", "Model 870 SPS Superslug, R82102: drilled and tapped, with a Weaver-style rail included; no iron sights"),
    sg870gr: M("https://www.remarms.com/shotguns/tactical/model-870-synthetic-tactical-ghost-ring", "Remington", "Model 870 Synthetic Tactical Ghost Ring, R81198: receivers drilled and tapped; XS ghost ring sights on a Picatinny sight rail mounted to the receiver, which accepts optics and sight systems as well"),
    // Winchester
    sgSxpDef: M("https://www.winchesterguns.com/products/shotguns/sxp/sxp-defender.html", "Winchester", "SXP Defender (512252395, 12 gauge, $389.99; 512252695, 20 gauge, $419.99): the alloy receiver is drilled and tapped for scope bases; brass bead front sight"),
    sgWinBases: M("https://winchesterguns.com/products/accessories/scope-mounts/shotgun-picatinny-style-bases.html", "Winchester", "Shotgun Picatinny-style bases 62500 and 62501 ($34.99 MSRP each): one-piece aluminium alloy, mounting screws included, for the SXP pump and the SX2, SX3 and SX4 autoloaders"),
    sgWin62500: R("https://www.midwestgunworks.com/page/mgwi/prod/62500", "Midwest Gun Works", "Winchester SXP shotgun alloy matte scope base, 62500 ($24.00): fits the Winchester SXP; mounting screws included"),
    sgEgw42500: R("https://www.midwestgunworks.com/page/mgwi/prod/egw-42500", "Midwest Gun Works", "EGW Picatinny rail scope mount for the Winchester SXP and 1300, 42500 ($26.99): aluminium, black anodised; screws included"),
    // Kel-Tec, Smith & Wesson
    sgKsg: O("https://www.americanrifleman.org/articles/2020/9/2/kel-tec-ksg-a-top-selling-pump-action-shotgun", "American Rifleman", "Kel-Tec KSG: a top-selling pump-action shotgun (September 2020; MSRP $770): 12 in of Picatinny rail on top for an optic; the KSG does not come with sights"),
    sgKsg25: O("https://americanrifleman.org/articles/2018/5/22/tested-kel-tec-ksg-25-shotgun", "American Rifleman", "Tested: Kel-Tec KSG-25 shotgun (May 2018): a 30-slot aluminium Picatinny rail on top, with a Magpul MBUS rear sight and an elevation-adjustable post front"),
    sgMp12: O("https://www.shootingillustrated.com/content/first-look-smith-wesson-m-p12-shotgun", "Shooting Illustrated", "First look: Smith & Wesson M&P12 shotgun (August 2021; MSRP $1,165): a length of Picatinny rail on top for iron sights, red dots or magnified optics; no sights among what comes in the case"),
    // the MRO's low mount
    sgMroLow: R("https://palmettostatearmory.com/trijicon-low-mount-adapter-matte-black-ac32067.html", "Palmetto State Armory", "Trijicon low mount adapter for the MRO, AC32067 ($46.59): 0.985 in from the top of the rail to the optical axis; Picatinny and Weaver"),
    // ---- second pass (read 12-20)
    // Browning
    sgBrowMx2Man: M("https://www.browning.com/support/owners-manuals/maxus-2.html", "Browning", "Maxus II owner's manual, installing a scope or optics: some Maxus II shotguns accept a scope, usually turkey and deer models; on some the receiver is drilled and tapped (three filler screws on top), others have a cantilever base"),
    sgBrowSilMan: M("https://www.browning.com/support/owners-manuals/silver-shotgun.html", "Browning", "Silver owner's manual, mounting a scope: some Silver shotguns accept a scope, usually turkey and deer models; drilled and tapped receivers have three filler screws on top, others a cantilever base"),
    sgBrowBpsMan: M("https://www.browning.com/support/owners-manuals/bps-shotgun.html", "Browning", "BPS owner's manual, installing a scope or optics: some BPS shotguns accept a scope, usually turkey and deer models; some receivers are drilled and tapped, others have a cantilever base"),
    sgBrowAph: M("https://www.browning.com/products/firearms/shotguns/maxus-2/maxus-2-all-purpose-hunter-mossy-oak-bottomland.html", "Browning", "Maxus II All-Purpose Hunter, Mossy Oak Bottomland (011748205, $2,239.99): the receiver is drilled and tapped for a Picatinny-style scope base, and a removable Picatinny rail is included"),
    sgBrowStalker: M("https://www.browning.com/products/firearms/shotguns/maxus-2/maxus-2-stalker.html", "Browning", "Maxus II Stalker ($1,839.99 to $2,059.99): fiber-optic front sight and ivory mid-bead; no drilled and tapped receiver, scope base or rail listed"),
    sgBrowHunter: M("https://www.browning.com/products/firearms/shotguns/maxus-2/maxus-2-hunter.html", "Browning", "Maxus II Hunter (011735305 and 011735304, $1,859.99): fiber-optic front sight and ivory mid-bead; no drilled and tapped receiver, scope base or rail listed"),
    sgBrowWw: M("https://www.browning.com/products/firearms/shotguns/maxus-2/maxus-2-wicked-wing.html", "Browning", "Maxus II Wicked Wing ($2,099.99 to $2,399.99): fiber-optic front sight and ivory mid-bead; no drilled and tapped receiver, scope base or rail listed"),
    sgBrowUlt: M("https://www.browning.com/products/firearms/shotguns/maxus-2/maxus-2-ultimate.html", "Browning", "Maxus II Ultimate (011744305 and 011744304, $2,299.99): fiber-optic front sight and ivory mid-bead; no drilled and tapped receiver, scope base or rail listed"),
    sgBrowCamo: M("https://www.browning.com/products/firearms/shotguns/maxus-2/maxus-2-camo.html", "Browning", "Maxus II Camo ($1,949.99 to $2,189.99): fiber-optic front sight and ivory mid-bead; no drilled and tapped receiver, scope base or rail listed"),
    sgBrowA5: M("https://www.browning.com/products/firearms/shotguns/a5/a5-hunter.html", "Browning", "A5 Hunter ($1,669.99 to $2,099.99): fiber-optic front sight and ivory mid-bead; no drilled and tapped receiver, scope base or rail listed"),
    sgBrow12308: M("https://browning.com/products/shooting-accessories/scope-rings-bases/maxus-silver-weaver-base-1-piece-gloss.html", "Browning", "Picatinny one-piece base for the Maxus, Maxus II and Silver, 12308 ($59.99 MSRP): matte blued alloy, 4.75 in long; fits drilled and tapped Maxus, Maxus II and Silver shotguns only; takes Weaver-style rings"),
    // Stoeger, Franchi, and EGW's rail for their Weaver 93 holes
    sgStoeM3000: M("https://stoegerindustries.com/shotguns/m3000-series", "Stoeger", "M3000 series (from $649): drilled and tapped to accommodate Weaver-style scope bases; fiber-optic front sight"),
    sgStoeM3kT: M("https://stoegerindustries.com/shotguns/m3000-tactical-shotgun", "Stoeger", "M3000 Tactical, 36072 ($749 MSRP): drilled and tapped, yes; an optic cut for quick red-dot installation (no footprint named); ghost-ring sights"),
    sgStoeM3500: M("https://stoegerindustries.com/shotguns/m3500-series", "Stoeger", "M3500 series (from $769): fiber-optic front sight; nothing on the receiver being drilled and tapped"),
    sgStoeP3000: M("https://stoegerindustries.com/shotguns/p3000-series", "Stoeger", "P3000 series (from $379): nothing on sights, rails or the receiver being drilled and tapped"),
    sgEgw40600: M("https://egwguns.com/remington-4-6-7400-750-7600-7615-benelli-auto-super-black-eagle-vinchi-m2-weaver-93-stoeger-m3000-m3500-picatinny-rail-0-moa", "EGW (Evolution Gun Works)", "Picatinny rail 0 MOA, 40600 ($29.99): 6061-T6 aluminium, for the Weaver 93 hole pattern: Benelli Auto, Super Black Eagle I to III, M2, Vinci and Super Vinci; Stoeger M3000 and M3500; Franchi Affinity 3.5; factory drilled and tapped Savage Renegauges; Remington 7400 and 7600; screws included"),
    sgEgw40600b: R("https://www.midwestgunworks.com/page/mgwi/prod/egw-40600-2", "Midwest Gun Works", "EGW Picatinny rail for the Stoeger M3500 with serial numbers below 1368845, EGW-40600-2 ($26.99): the same rail with #6-48 screws for those guns"),
    sgFranA3: M("https://www.franchiusa.com/semi-auto-shotguns/affinity-3", "Franchi", "Affinity 3: a drilled and tapped receiver comes standard for mounting optics and accessories; fiber-optic front sight"),
    // Savage, Tristar, Rock Island, CZ, Ithaca
    sgSavRene: M("https://savagearms.com/firearms/model/renegauge", "Savage Arms", "Renegauge ($1,339 to $1,409 MSRP): red fiber-optic sight on a carbon steel ventilated rib; nothing on the receiver being drilled and tapped"),
    sgSav320: M("https://savagearms.com/firearms/sku/22436", "Savage Arms", "Stevens 320 Field Grade, 22436 ($289): bead front sight; scope mounted and sighted, no"),
    sgTriG2: O("https://americanhunter.org/content/review-tristar-viper-g2-camo", "American Hunter", "Review: TriStar Viper G2 Camo (June 2022; MSRP $730): a Picatinny rail can be mounted on the drilled and tapped receiver, and the reviewer used one for a Leupold DeltaPoint Pro; green fiber-optic bead"),
    sgRiaVr80: O("https://www.americanhunter.org/content/sundaygunday-rock-island-armory-vr80", "American Hunter", "#SundayGunday: Rock Island Armory VR80 (April 2021; MSRP $699): a Picatinny rail atop the receiver eases mounting a red dot"),
    sgRiaVr60: O("https://athlonoutdoors.com/article/rock-island-armory-vr60/", "Athlon Outdoors", "Rock Island Armory VR60 (September 2021; MSRP $529): the fore-end cover curves up to the top of the receiver to give a full-length accessory rail; a peep sight is built into the carry handle; the reviewer had no red dot that would co-witness with the factory sights"),
    sgCz1012: R("https://www.budsgunshop.com/products/shotguns-hunting/cz-1012-g2-12-gauge-4-1-28-inch-3-inch-shotgun-159102", "Bud's Gun Shop", "CZ 1012 G2, 06378: the receiver is drilled and tapped, and a Weaver-style rail is included; optic ready; bead sight"),
    sgIth37: M("https://ithacagun.com/product/model-37-featherlight/", "Ithaca Gun Company", "Model 37 Featherlight, FL1228VRAA ($1,999): 28 in vent rib barrel with a TruGlo front sight; nothing on the receiver being drilled and tapped"),
    // Mossberg
    sg940jm: O("https://www.americanrifleman.org/content/review-mossberg-940-jm-pro-shotgun/", "American Rifleman", "Review: Mossberg 940 JM Pro (March 2021; MSRP $1,078): hard-anodised aluminium receiver with a grooved top, drilled and tapped for optics"),
    sg940jmOr: O("https://athlonoutdoors.com/article/jm-pro-adjustable-match-trigger/", "Athlon Outdoors", "Mossberg 940 JM Pro, updated optics-ready (2024): optic-ready models fitted for direct mounting of Shield RMSc-footprint micro red dots ($1,240); the original model $1,015"),
    sgSa20: M("https://resources.mossberg.com/journal/series-overview-sa-20", "Mossberg", "Series overview: SA-20: select models include a Picatinny-compatible accessory rail; select models have a top rail-mounted ghost ring rear sight"),
    sgMoss500: M("https://www.mossberg.com/500-hunting-all-purpose-field-50120.html", "Mossberg", "500 Hunting All-Purpose Field, 50120 ($556): dual bead sights; nothing on the receiver being drilled and tapped"),
    sg500jic: M("https://www.mossberg.com/500-tactical-jic-51340.html", "Mossberg", "500 Tactical JIC, 51340 ($636): bead sight; nothing on the receiver being drilled and tapped"),
    sg590cru: M("https://www.mossberg.com/590-cruiser-50697.html", "Mossberg", "590 Cruiser, 50697 ($592): white dot sights; nothing on the receiver being drilled and tapped"),
    sg835: M("https://www.mossberg.com/835-ulti-mag-waterfowl-63521.html", "Mossberg", "835 Ulti-Mag Waterfowl, 63521 ($661): fiber-optic front sight; nothing on the receiver being drilled and tapped"),
    sgMav88: M("https://www.mossberg.com/maverick-88-all-purpose-31010.html", "Mossberg", "Maverick 88 All-Purpose, 31010 ($290): dual bead sights; nothing on the receiver"),
    sgMav88s: M("https://www.mossberg.com/maverick-88-security-31023.html", "Mossberg", "Maverick 88 Security, 31023 ($290): bead sight; nothing on the receiver"),
    sgHavlin: R("https://www.brownells.com/optics/rings-mounts/scope-bases/mossberg-500590835-scope-rail/", "Brownells", "Havlin Mossberg scope rail, M500R8 ($26.49): matches the top of all Mossberg 500, 590 and 835 models; installing it needs drilling and tapping on early model 500s"),
    // Remington
    sgEgw40801: M("https://egwguns.com/remington-1100-1187-v3-versa-max-picatinny-rail-0-moa", "EGW (Evolution Gun Works)", "Remington 1100, 11-87, V3 and Versa Max Picatinny rail 0 MOA, 40801 ($29.99): 6061-T6 aluminium, 12 gauge only, on 4 drilled and tapped holes: most V3 and Versa Max models come drilled from the factory, most older 1100 and 11-87 models don't and need a gunsmith; screws included"),
    sg870t6: M("https://www.remarms.com/shotguns/tactical/model-870-tactical-6-position-stock", "Remington", "Model 870 Tactical 6-Position Stock, R81212: nothing on the receiver being drilled and tapped"),
    sg870mm: M("https://www.remarms.com/shotguns/pump-action/model-870/model-870-sps-marine-magnum", "Remington", "Model 870 SPS Marine Magnum, R25012: nothing on the receiver being drilled and tapped"),
    sg870tk: M("https://www.remarms.com/shotguns/pump-action/model-870/model-870-sps-turkey", "Remington", "Model 870 SPS Turkey, R81116: bead sight with a HiViz kit; nothing on the receiver being drilled and tapped"),
    sg870wf: M("https://www.remarms.com/shotguns/pump-action/model-870/model-870-sps-super-magnum-waterfowl", "Remington", "Model 870 SPS Super Magnum Waterfowl, R81075: nothing on the receiver being drilled and tapped"),
    // Winchester
    sgWin62501: R("https://www.midwestgunworks.com/page/mgwi/prod/62501", "Midwest Gun Works", "Winchester Super X4 / Super X3 / Super X2 alloy matte scope base, 62501 ($28.00): aluminium; the receiver will have to be drilled and tapped for it"),
    sgWinSx4: M("https://www.winchesterguns.com/products/shotguns/super-x4/sx4.html", "Winchester", "SX4: nothing on the receiver being drilled and tapped or a rail"),
    sgWinSxpF: M("https://www.winchesterguns.com/products/shotguns/sxp/sxp-field.html", "Winchester", "SXP Field: nothing on the receiver being drilled and tapped"),
    sgWinSxpB: M("https://www.winchesterguns.com/products/shotguns/sxp/sxp-black-shadow.html", "Winchester", "SXP Black Shadow: nothing on the receiver being drilled and tapped"),
    // Benelli, Beretta
    sgBenWb23: M("https://www.benelliusa.com/sites/default/files/2023-01/2023-BUSA-DlrWrkbk_Benelli_Section_CONSUMER%20VERSION.pdf", "Benelli USA", "2023 product workbook: drilled and tapped receivers are marked model by model (the M4, the ghost-ring M2 Tacticals, the SuperNova Tactical, most 3.5 in SBE3s); no such mark for the M3 Convertible (11606, $1,599) or the Nova Pump Compact 20 gauge (20036, $499)"),
    sgBenNova3: M("https://www.benelliusa.com/family-series/nova-3-series", "Benelli USA", "Nova 3 series (from $649): nothing on the receiver being drilled and tapped"),
    sgBenNova3T: M("https://www.benelliusa.com/node/380", "Benelli USA", "Nova 3 Tactical ($649 to $979): all models drilled and tapped; a Picatinny rail mounted on the 922R models only; ghost ring sights"),
    sgBen61988: R("https://www.midwestgunworks.com/page/mgwi/prod/61988", "Midwest Gun Works", "Benelli Nova 3 rail kit, 61988 ($89, sold out): aluminium, 4-7/16 in long; fits the Benelli Nova 3"),
    sgBerA300u: O("https://www.fieldandstream.com/guns/beretta-a300-ultima-shotgun-review/", "Field & Stream", "Beretta A300 Ultima review (January 2026): the receiver is grooved for an optics base; stepped rib with a fiber-optic bead; under $1,000"),
    sgBerXcel: M("https://beretta.com/en-us/product/a400-xcel-sporting-FA0016", "Beretta", "A400 Xcel Sporting (from $2,499): nothing on the receiver being drilled and tapped, a rail or a scope base")
  });
})();

// ---- how each optic goes on a shotgun's rail: the AR-15 table's optics with their own mount, without the AR-15
// mounts sold in their place; the low-mounted dots ride on their own low mounts (no riser: a shotgun's receiver rail
// is not an AR-15 flat-top); the MRO, sold without a mount, takes Trijicon's low mount first
var GSX_SG_LOW = ["gx-bushnell-trs25", "gx-cvlife-1x22", "gx-feyachi-rs30"];
var GSX_SG_BOXED = GSX_LG_BOXED.concat(GSX_SG_LOW);
var GSX_SG_OPT = (function () {
  var o = {};
  GSX_LG_BOXED.forEach(function (id) { var r = GSX_LG_OPT[id]; if (r) o[id] = { box: r.box, src: r.src, src2: r.src2 }; });
  o["gx-bushnell-trs25"] = { box: "its own low rail mount (Bushnell's Hi-Rise riser block, for AR-15 height, comes only with the AR versions)", src: "lgTrs25" };
  o["gx-cvlife-1x22"] = { box: "a 20 mm rail mount with no riser, which keeps it low over the receiver", src: "lgCvlife" };
  o["gx-feyachi-rs30"] = { box: "an integrated low Picatinny mount, no riser", src: "lgFey" };
  o["op-mro"] = { why: "This MRO is the version sold without a mount, so it needs one of Trijicon's MRO mounts for the rail.", src: "lgMroNm", mounts: ["sg-trij-mro-low", "sg-trij-mro-low13", "sg-trij-mro-full"] };
  return o;
})();

// ---- the mounts added to the shotgun's Optic mount slot: Trijicon's MRO mounts and the rails for drilled and tapped
// receivers (drawn as the base app's short receiver rail)
function gsxSgMount(o) {
  var m = gsxLgMount(o);
  m.requires = ["moss500"];
  m.p.kind = "short";
  return m;
}
var GSX_SG_MOUNTS = (function () {
  var lg = function (id) { return GSX_LG_MOUNT_BY_ID[id]; };
  var copy = function (id, nid) { var a = lg(id); return { id: nid, brand: a.brand, name: a.name, short: a.short, usd: a.p.usd, fits: a.p.fits, what: a.p.what, h: a.p.h, made: a.p.made, mat: a.p.mat, src: a.p.src, cw: a.p.cw, blurb: a.blurb }; };
  var opt = "Optics with their own Picatinny mount";
  var moss = ["mossberg-590a1-9-shot", "mossberg-590a1-7-shot", "mossberg-590a1-m-lok", "mossberg-590-retrograde", "mossberg-590s", "mossberg-930"];
  var moss940 = ["mossberg-940-pro-field", "mossberg-940-pro-waterfowl", "mossberg-940-pro-tactical", "mossberg-940-pro-tactical-spx", "mossberg-940-jm-pro"];
  var r870 = ["remington-870-synthetic-tactical", "remington-870-synthetic-tactical-7-round", "remington-870-tactical-magpul", "remington-870-fieldmaster", "remington-870-sps-superslug", "remington-870-fieldmaster-synthetic"];
  // second pass: guns whose maker's page does not say the receiver is drilled and tapped ("check" guns), and the
  // guns that share the Weaver 93 hole pattern of Benelli's inertia semi-autos
  var mossChk = ["mossberg-500-all-purpose-field", "mossberg-500-persuader", "mossberg-500-tactical", "mossberg-500-cruiser", "mossberg-590-cruiser", "mossberg-835-ulti-mag"];
  var r870chk = ["remington-870-express", "remington-870-wingmaster", "remington-870-sps-turkey", "remington-870-sps-marine-magnum", "remington-870-sps-super-magnum-waterfowl", "remington-870-tactical-6-position-stock"];
  var w93 = ["benelli-m2-tactical", "benelli-super-black-eagle-3", "benelli-vinci", "stoeger-m3000", "stoeger-m3000-tactical", "stoeger-m3500", "savage-renegauge", "franchi-affinity-3"];
  var sxp = ["winchester-sxp-defender", "winchester-sxp-field", "winchester-sxp-black-shadow"];
  var brow = ["browning-maxus-ii-wicked-wing", "browning-maxus-ii-stalker", "browning-maxus-ii-hunter", "browning-maxus-ii-camo", "browning-maxus-ii-ultimate", "browning-silver"];
  return [
    { id: "sg-trij-mro-low", brand: "Trijicon", name: "MRO low mount (AC32067)", short: "Trijicon MRO low mount", usd: 46.59, fits: ["op-mro"], cw: "low",
      what: "Trijicon MRO", h: "Low: 0.985 in from the rail top to the optical axis", made: "Picatinny and Weaver rails", src: ["sgMroLow"],
      blurb: "Trijicon's lowest mount for the MRO: it puts the optical axis 0.985 in over the rail, below the two co-witness heights it also makes mounts for." },
    copy("lg-trij-mro-low13", "sg-trij-mro-low13"),
    copy("lg-trij-mro-full", "sg-trij-mro-full"),
    { id: "sg-moss-95207", brand: "Mossberg", name: "Picatinny rail scope mount, blued (95207)", short: "Mossberg Picatinny rail (95207)", usd: 50, fits: GSX_SG_BOXED, guns: moss.concat(moss940, mossChk),
      what: opt, h: "On top of the receiver", made: "Mossberg's drilled and tapped 500, 505, 510, 590, 590A1, 535, 835, 930, 935 and 940 shotguns", mat: "Blued", src: ["sgMossRail"],
      blurb: "Mossberg's own Picatinny rail for its drilled and tapped receivers: the 500 and 590 families, the 835, 930, 935 and 940. An optic clamps to it with its own mount." },
    { id: "sg-egw-45310", brand: "EGW (Evolution Gun Works)", name: "Mossberg 500, 590, 835 (all years) Picatinny rail (45310)", short: "EGW Mossberg Picatinny rail (45310)", usd: 29.99, fits: GSX_SG_BOXED, guns: moss.concat(mossChk),
      what: opt, h: "On top of the receiver", made: "the Mossberg 500, 590 and 835 of all years and the 930 and 935, in the receiver's factory holes", mat: "6061-T6 aluminium, black anodised", src: ["sgEgw45310"],
      blurb: "EGW's aluminium Picatinny rail for the Mossberg receiver's factory holes (the plugs come out, four screws go in, all included). An optic clamps to it with its own mount." },
    { id: "sg-egw-40800", brand: "EGW (Evolution Gun Works)", name: "Remington 870 Picatinny rail, 0 MOA (40800)", short: "EGW Remington 870 Picatinny rail (40800)", usd: 29.99, fits: GSX_SG_BOXED, guns: r870.concat(r870chk),
      what: opt, h: "On top of the receiver", made: "the 12 gauge Remington 870 and 870 Fieldmaster, on a receiver drilled and tapped with 3 or 4 holes on top", mat: "6061-T6 aluminium, black anodised", src: ["sgEgw40800"],
      blurb: "EGW's aluminium Picatinny rail machined for the curve of the 12 gauge 870's receiver, with its screws. An optic clamps to it with its own mount." },
    { id: "sg-ben-61193", brand: "Benelli", name: "Tactical top rail for the Vinci, M2 and Ethos (61193)", short: "Benelli tactical top rail (61193)", usd: 63, fits: GSX_SG_BOXED, guns: ["benelli-m2-tactical", "benelli-vinci"],
      what: opt, h: "On top of the receiver", made: "Benelli's drilled and tapped Vinci, M2 and Ethos receivers; its screws (61192) are sold separately", mat: "Steel", src: ["sgBen61193"],
      blurb: "Benelli's own steel top rail for a drilled and tapped M2, Vinci or Ethos receiver. Its screws are a separate part (61192). An optic clamps to it with its own mount." },
    { id: "sg-egw-46000", brand: "EGW (Evolution Gun Works)", name: "Benelli SuperNova pump Picatinny rail (46000)", short: "EGW SuperNova Picatinny rail (46000)", usd: 29.99, fits: GSX_SG_BOXED, guns: ["benelli-supernova-tactical"],
      what: opt, h: "On top of the receiver", made: "the Benelli SuperNova Tactical (not the field SuperNovas, 20100 to 20120)", mat: "6061-T6 aluminium", src: ["sgEgw46000"],
      blurb: "EGW's aluminium Picatinny rail for the SuperNova Tactical's drilled and tapped receiver, with its screws. An optic clamps to it with its own mount." },
    { id: "sg-ben-80264", brand: "Benelli", name: "SBE3 Picatinny rail kit (80264)", short: "Benelli SBE3 Picatinny rail kit (80264)", usd: 89, fits: GSX_SG_BOXED, guns: ["benelli-super-black-eagle-3"],
      what: opt, h: "On top of the receiver", made: "the Benelli Super Black Eagle 3", mat: "Aluminium", src: ["sgBen80264"],
      blurb: "Benelli's own Picatinny rail kit for the Super Black Eagle 3's receiver. An optic clamps to it with its own mount." },
    { id: "sg-ber-e5d864", brand: "Beretta", name: "Scope mount base for the 1301 Competition, TX4 and A400 Xtreme Plus (E5D864)", short: "Beretta scope mount base (E5D864)", usd: 78.95, fits: GSX_SG_BOXED, guns: ["beretta-a400-xtreme-plus", "beretta-1301-competition"],
      what: opt, h: "On top of the receiver", made: "the Beretta 1301 Competition, TX4 and A400 Xtreme Plus, 12 gauge", mat: "Aluminium", src: ["sgBerE5d864"],
      blurb: "Beretta's own Picatinny base for these receivers, which come with their screw holes plugged. An optic clamps to it with its own mount." },
    { id: "sg-win-62500", brand: "Winchester", name: "SXP Picatinny-style base (62500)", short: "Winchester SXP base (62500)", usd: 34.99, fits: GSX_SG_BOXED, guns: sxp,
      what: opt, h: "On top of the receiver", made: "Winchester's SXP pump shotguns", mat: "Aluminium alloy, matte black", src: ["sgWinBases", "sgWin62500"],
      blurb: "Winchester's own one-piece Picatinny-style base for the SXP, with its mounting screws. An optic clamps to it with its own mount." },
    { id: "sg-egw-42500", brand: "EGW (Evolution Gun Works)", name: "Winchester SXP and 1300 Picatinny rail (42500)", short: "EGW Winchester SXP Picatinny rail (42500)", usd: 26.99, fits: GSX_SG_BOXED, guns: sxp,
      what: opt, h: "On top of the receiver", made: "the Winchester SXP and 1300", mat: "Aluminium, black anodised", src: ["sgEgw42500"],
      blurb: "EGW's Picatinny rail for the SXP and 1300 receiver, with its screws. An optic clamps to it with its own mount." },
    // second pass
    { id: "sg-egw-40600", brand: "EGW (Evolution Gun Works)", name: "Picatinny rail for the Weaver 93 hole pattern: Benelli semi-autos, Stoeger M3000 and M3500 (40600)", short: "EGW Weaver 93 pattern Picatinny rail (40600)", usd: 29.99, fits: GSX_SG_BOXED, guns: w93,
      what: opt, h: "On top of the receiver", made: "the Weaver 93 holes of Benelli's semi-autos (Super Black Eagle I to III, M2, Vinci, Super Vinci), the Stoeger M3000 and M3500, the Franchi Affinity 3.5 and factory drilled and tapped Savage Renegauges", mat: "6061-T6 aluminium, matte black", src: ["sgEgw40600"],
      blurb: "EGW's aluminium Picatinny rail for the Weaver 93 screw-hole pattern that Benelli's inertia semi-autos share with Stoeger's M3000 and M3500, with its screws. An optic clamps to it with its own mount." },
    { id: "sg-egw-40801", brand: "EGW (Evolution Gun Works)", name: "Remington 1100, 11-87, V3 and Versa Max Picatinny rail, 0 MOA (40801)", short: "EGW Remington V3 / Versa Max Picatinny rail (40801)", usd: 29.99, fits: GSX_SG_BOXED, guns: ["remington-v3-field-sport", "remington-versa-max"],
      what: opt, h: "On top of the receiver", made: "the 12 gauge Remington 1100, 11-87, V3 and Versa Max, on a receiver drilled and tapped with 4 holes", mat: "6061-T6 aluminium", src: ["sgEgw40801"],
      blurb: "EGW's aluminium Picatinny rail for Remington's 12 gauge autoloaders, on four drilled and tapped holes, with its screws. An optic clamps to it with its own mount." },
    { id: "sg-brow-12308", brand: "Browning", name: "One-piece base for the Maxus, Maxus II and Silver (12308)", short: "Browning one-piece base (12308)", usd: 59.99, fits: GSX_SG_BOXED, guns: brow,
      what: opt, h: "On top of the receiver, 0.375 in tall", made: "drilled and tapped Browning Maxus, Maxus II and Silver shotguns only", mat: "Aluminium alloy, matte blued", src: ["sgBrow12308"],
      blurb: "Browning's own one-piece base for the drilled and tapped Maxus, Maxus II and Silver: Browning calls it a Picatinny base and says it takes Weaver-style rings. An optic clamps to it with its own mount." },
    { id: "sg-ben-61988", brand: "Benelli", name: "Nova 3 rail kit (61988)", short: "Benelli Nova 3 rail kit (61988)", usd: 89, fits: GSX_SG_BOXED, guns: ["benelli-nova-3"],
      what: opt, h: "On top of the receiver, 4-7/16 in long", made: "the Benelli Nova 3", mat: "Aluminium", src: ["sgBen61988"],
      blurb: "Benelli's own rail kit for the Nova 3's receiver. An optic clamps to it with its own mount." }
  ].map(gsxSgMount);
})();
GSX_SG_MOUNTS.forEach(function (m) { GSX_LG_MOUNT_BY_ID[m.id] = m; });

// ---- the shotguns' systems. ownRail: the rail comes on the gun; rails: needed before any optic, the first fitted for
// you; none: no rail and no holes for one
(function () {
  var opt = "only optics that come with their own Picatinny mount are listed";
  var nw = "The {g} needs a rail on its receiver before any optic, so " + opt + " for it; the {o} here is sold without one.";
  var nm = "{o} removed: the {g} needs a rail on its receiver first, so " + opt + ".";
  var own = function (label, needs, what) {
    return { label: label, ar: 0, ownRail: 1, needs: needs,
      noteS: "Every optic here goes on the {g}'s own " + what + ". Mount in box: its own mount clamps it on. Needs mount: the mount it needs is fitted for you.",
      noteL: "The {g} comes with " + (what === "rail" ? "a Picatinny rail on top of its receiver" : "XS's Picatinny sight rail on its receiver, which also carries the ghost ring rear sight") + ". Optics clamp to it with the mount in their box; the MRO here comes without one, so one of Trijicon's MRO mounts is fitted for you (the low one first), with its price. The heights the optics' makers give are for AR-15 iron sights." };
  };
  var drilled = function (label, rails, railOf, needs, noteL) {
    return { label: label, ar: 0, rails: rails, rail: rails[0], railOf: railOf, needs: needs, noneWhy: nw, noneMsg: nm,
      noteS: "The {g} takes an optic on a rail screwed to its receiver. Needs rail: " + (rails.length > 1 ? "a rail made for it is fitted for you (you can pick the other)" : "the rail made for it is fitted for you") + ", and the optic clamps to it with the mount in its box. Only optics with their own Picatinny mount are listed.",
      noteL: noteL + " The optic clamps to it with the mount in its box, and " + opt + "." };
  };
  Object.assign(GSX_LG_SYS, {
    sgrail: own("Picatinny rail on the receiver, from the factory", "The {g} carries the {o} on the Picatinny rail on top of its receiver, which comes on the gun.", "rail"),
    sgxs: own("XS ghost ring sight rail (Picatinny) on the receiver, from the factory", "The {g} carries the {o} on XS's Picatinny sight rail on its receiver, which also carries the ghost ring rear sight.", "sight rail"),
    sgmoss: drilled("Drilled and tapped receiver: Mossberg's or EGW's Picatinny rail screws on (sold separately)", ["sg-moss-95207", "sg-egw-45310"], "a Picatinny rail screwed to the receiver",
      "On the {g}, the {o} clamps with its own mount to a Picatinny rail screwed to the receiver, which Mossberg drills and taps.",
      "Mossberg drills and taps the {g}'s receiver. Mossberg's own Picatinny rail for its drilled receivers is fitted for you; EGW makes an aluminium one for the same holes."),
    sgmoss940: drilled("Drilled and tapped receiver: Mossberg's Picatinny rail screws on (sold separately)", ["sg-moss-95207"], "Mossberg's Picatinny rail",
      "On the {g}, the {o} clamps with its own mount to Mossberg's Picatinny rail, screwed to the drilled and tapped receiver.",
      "Mossberg drills and taps the {g}'s receiver, and its own Picatinny rail, made for the 940 among others, is fitted for you."),
    sg870: drilled("Drilled and tapped receiver: EGW's Picatinny rail for the 870 screws on (sold separately)", ["sg-egw-40800"], "EGW's Picatinny rail for the 870",
      "On the {g}, the {o} clamps with its own mount to EGW's Picatinny rail, made for the 870's drilled and tapped 12 gauge receiver.",
      "Remington drills and taps the {g}'s receiver. EGW's Picatinny rail made for the 12 gauge 870 is fitted for you."),
    sgbm2: drilled("Drilled and tapped receiver: Benelli's top rail or EGW's rail screws on (sold separately)", ["sg-ben-61193", "sg-egw-40600"], "a rail screwed to the receiver",
      "On the {g}, the {o} clamps with its own mount to a rail screwed to the drilled and tapped receiver.",
      "Benelli drills and taps the {g}'s receiver on its ghost-ring models, for a 93A Weaver base. Benelli's own top rail for the M2, Vinci and Ethos is fitted for you (its screws are a separate part); EGW makes an aluminium Picatinny rail for the same Weaver 93 holes."),
    sgsn: drilled("Drilled and tapped receiver: EGW's SuperNova Picatinny rail screws on (sold separately)", ["sg-egw-46000"], "EGW's SuperNova Picatinny rail",
      "On the {g}, the {o} clamps with its own mount to EGW's Picatinny rail, made for the SuperNova Tactical's drilled and tapped receiver.",
      "Benelli drills and taps the {g}'s receiver, and EGW's Picatinny rail made for it is fitted for you."),
    sgsbe3: drilled("Drilled and tapped receiver: Benelli's SBE3 rail kit or EGW's rail screws on (sold separately)", ["sg-ben-80264", "sg-egw-40600"], "a Picatinny rail on the receiver",
      "On the {g}, the {o} clamps with its own mount to a Picatinny rail on the drilled and tapped receiver.",
      "Benelli drills and taps most 3.5 in Super Black Eagle 3 receivers, for a 93A Weaver base. Benelli's own Picatinny rail kit for the SBE3 is fitted for you; EGW makes an aluminium rail for the same Weaver 93 holes."),
    sgber: drilled("Drilled and tapped receiver: Beretta's scope mount base screws on (sold separately)", ["sg-ber-e5d864"], "Beretta's scope mount base",
      "On the {g}, the {o} clamps with its own mount to Beretta's Picatinny base, made for this receiver.",
      "Beretta makes a Picatinny scope base for the {g}'s receiver, whose screw holes come plugged; it is fitted for you."),
    sgwsxp: drilled("Drilled and tapped receiver: Winchester's or EGW's Picatinny base screws on (sold separately)", ["sg-win-62500", "sg-egw-42500"], "a Picatinny base screwed to the receiver",
      "On the {g}, the {o} clamps with its own mount to a Picatinny base screwed to the receiver, which Winchester drills and taps.",
      "Winchester drills and taps the {g}'s receiver for scope bases. Winchester's own Picatinny-style base for the SXP is fitted for you; EGW makes one for the same receiver."),
    sgnoneben: { label: "Not drilled and tapped: no rail or base goes on the receiver", ar: 0, none: 1, railOf: "its receiver",
      needs: "Benelli lists the {g}'s receiver as not drilled and tapped.",
      noneWhy: "Benelli lists the {g}'s receiver as not drilled and tapped: it has no holes for a rail or scope base, so no optic is listed for it.",
      noneMsg: "{o} removed: Benelli lists the {g}'s receiver as not drilled and tapped, so no rail or base goes on it.",
      noteS: "Benelli lists the {g}'s receiver as not drilled and tapped, so no optic is listed for it.",
      noteL: "Benelli lists the {g}'s receiver as not drilled and tapped: there are no holes on top for a rail or scope base, so no optic is listed for it. It is aimed with its front sight along the rib." }
  });
  // ---- second pass. chk: a "check" gun, whose maker's page does not say that its receiver is drilled and tapped while
  // a rail is made for its family's drilled receivers (sys.check: why, head, tag; real_fit_lg.js makes the fit "not
  // verified" with that reason first); nope: no rail or base is listed for the gun, with the reason (noneSrc: the page
  // that gives it, where it is not the gun's own)
  var chk = function (label, rails, railOf, needs, noteL, check) {
    var s = drilled(label, rails, railOf, needs, noteL);
    s.check = check;
    s.noteS = "The {g} takes an optic on a rail screwed to its receiver, if the receiver is drilled and tapped for it. Needs rail: " + (rails.length > 1 ? "a rail made for it is fitted for you (you can pick the other)" : "the rail made for it is fitted for you") + ", and the optic clamps to it with the mount in its box. Only optics with their own Picatinny mount are listed.";
    return s;
  };
  var nope = function (label, why, noteL, src) {
    return { label: label, ar: 0, none: 1, railOf: "its receiver", needs: why + ".", noneWhy: why + ", so no optic is listed for it.",
      noneMsg: "{o} removed: " + (/^No /.test(why) ? "n" + why.slice(1) : why) + ".", noteS: why + ", so no optic is listed for it.", noteL: noteL, noneSrc: src || null };
  };
  Object.assign(GSX_LG_SYS, {
    sgweaver: { label: "Weaver-style rail on the drilled and tapped receiver, in the box", ar: 0, ownRail: 1, partName: "Weaver-style rail (comes with the gun)",
      partBlurb: "The Weaver-style rail that comes with the {g}, screwed to its drilled and tapped receiver.",
      needs: "The {g} carries the {o} on the Weaver-style rail that comes with it, on its drilled and tapped receiver.",
      noteS: "Every optic here goes on the Weaver-style rail that comes with the {g}. Mount in box: its own mount clamps it on. Needs mount: the mount it needs is fitted for you.",
      noteL: "CZ-USA drills and taps the 1012 G2's receiver and includes a Weaver-style rail for it, as a licensed retailer lists it. Optics clamp to it with the mount in their box; the MRO here comes without one, so one of Trijicon's MRO mounts is fitted for you (the low one first), with its price. The heights the optics' makers give are for AR-15 iron sights." },
    sgstoe: drilled("Drilled and tapped receiver: EGW's Picatinny rail for the Weaver 93 holes screws on (sold separately)", ["sg-egw-40600"], "EGW's Picatinny rail",
      "On the {g}, the {o} clamps with its own mount to EGW's Picatinny rail, in the receiver's Weaver 93 holes, which Stoeger drills and taps.",
      "Stoeger drills and taps the {g}'s receiver for Weaver-style scope bases. EGW's Picatinny rail for that hole pattern, which EGW lists for the M3000, is fitted for you."),
    sgmosschk: chk("Mossberg receiver, if drilled and tapped: Mossberg's or EGW's Picatinny rail screws on (sold separately)", ["sg-moss-95207", "sg-egw-45310"], "a Picatinny rail screwed to the receiver",
      "On the {g}, the {o} clamps with its own mount to a Picatinny rail screwed to the receiver, if the receiver is drilled and tapped for it.",
      "Mossberg's page for the {g} doesn't say whether its receiver is drilled and tapped, as it does for the 590A1, 590S and 940 Pro. Mossberg's own Picatinny rail for its drilled and tapped 500, 590 and 835 shotguns is fitted for you; EGW makes an aluminium one for the same holes, and Brownells notes that a rail like these needs drilling and tapping first only on early 500s.",
      { why: "Mossberg's page for the {g} doesn't say whether its receiver is drilled and tapped. These rails fit Mossberg's drilled and tapped 500, 590 and 835 shotguns, and Brownells notes that only early 500s need drilling and tapping first.", src: "sgHavlin" }),
    sg870chk: chk("Remington 870 receiver, if drilled and tapped: EGW's 870 rail screws on (sold separately)", ["sg-egw-40800"], "EGW's Picatinny rail for the 870",
      "On the {g}, the {o} clamps with its own mount to EGW's Picatinny rail for the 870, if the receiver is drilled and tapped for it.",
      "No Remington page found here lists the {g}'s receiver as drilled and tapped, as Remington does for the 870 Fieldmaster and its tactical 870s. EGW's Picatinny rail for the 12 gauge 870 is fitted for you; it needs 3 or 4 drilled and tapped holes on top of the receiver.",
      { why: "No Remington page found here lists the {g}'s receiver as drilled and tapped, and EGW's 870 rail needs 3 or 4 drilled and tapped holes on top of it.", src: "sgEgw40800" }),
    sgremvchk: chk("Remington V3 / Versa Max receiver, if drilled and tapped: EGW's Picatinny rail screws on (sold separately)", ["sg-egw-40801"], "EGW's Picatinny rail for the V3 and Versa Max",
      "On the {g}, the {o} clamps with its own mount to EGW's Picatinny rail, if the receiver is drilled and tapped for it.",
      "EGW, which makes a Picatinny rail for the {g}, says most V3 and Versa Max shotguns come drilled and tapped from the factory, though not all. Its rail is fitted for you.",
      { why: "EGW says most V3 and Versa Max shotguns come drilled and tapped from the factory, not all, so the {g}'s receiver may not have the holes for its rail.", src: "sgEgw40801" }),
    sgwsxpchk: chk("Winchester SXP receiver, if drilled and tapped: Winchester's or EGW's base screws on (sold separately)", ["sg-win-62500", "sg-egw-42500"], "a Picatinny base screwed to the receiver",
      "On the {g}, the {o} clamps with its own mount to a Picatinny base screwed to the receiver, if the receiver is drilled and tapped for it.",
      "Winchester lists the SXP Defender's receiver as drilled and tapped for scope bases, but its page for the {g} doesn't say so. Winchester's own base for the SXP is fitted for you; EGW makes one for the same receiver.",
      { why: "Winchester lists the SXP Defender's receiver as drilled and tapped, but its page for the {g} doesn't say so.", src: "sgSxpDef" }),
    sgbrowchk: chk("Browning receiver, if drilled and tapped: Browning's one-piece base screws on (sold separately)", ["sg-brow-12308"], "Browning's one-piece base",
      "On the {g}, the {o} clamps with its own mount to Browning's one-piece base, if the receiver is drilled and tapped for it.",
      "No Browning page found here lists the {g}'s receiver as drilled and tapped (Browning does on models that are, like the Maxus II All-Purpose Hunter), and Browning's manual says only some of these shotguns take a scope, usually turkey and deer models. Browning's one-piece base, made for drilled and tapped Maxus, Maxus II and Silver receivers only, is fitted for you.",
      { why: "No Browning page found here lists the {g}'s receiver as drilled and tapped, and Browning's manual says only some of these shotguns take a scope, usually turkey and deer models.", src: "sgBrowMx2Man" }),
    sgstoechk: chk("Stoeger M3500 receiver, if drilled and tapped: EGW's Picatinny rail screws on (sold separately)", ["sg-egw-40600"], "EGW's Picatinny rail",
      "On the {g}, the {o} clamps with its own mount to EGW's Picatinny rail, if the receiver is drilled and tapped for it.",
      "Stoeger drills and taps its M3000s for Weaver-style bases, but its M3500 page doesn't say. EGW lists the M3500 for its Picatinny rail, made for that Weaver 93 hole pattern, and it is fitted for you.",
      { why: "Stoeger's M3500 page doesn't say whether the receiver is drilled and tapped, though EGW lists the M3500 for this rail.", src: "sgEgw40600" }),
    sgrenechk: chk("Savage Renegauge receiver, if drilled and tapped: EGW's Picatinny rail screws on (sold separately)", ["sg-egw-40600"], "EGW's Picatinny rail",
      "On the {g}, the {o} clamps with its own mount to EGW's Picatinny rail, if the receiver is drilled and tapped for it.",
      "Savage's Renegauge page doesn't say whether the receiver is drilled and tapped. EGW lists its Picatinny rail for factory drilled and tapped Renegauges, and it is fitted for you.",
      { why: "EGW lists this rail for factory drilled and tapped Renegauges only, and Savage's page doesn't say which those are.", src: "sgEgw40600" }),
    sgfranchk: chk("Drilled and tapped receiver: EGW's rail, listed for the Affinity 3.5, screws on (sold separately)", ["sg-egw-40600"], "EGW's Picatinny rail",
      "On the {g}, the {o} clamps with its own mount to EGW's Picatinny rail on the drilled and tapped receiver.",
      "Franchi drills and taps the {g}'s receiver as standard. No rail made for the Affinity 3 by name was found; EGW's Picatinny rail for the Weaver 93 holes of Benelli's semi-autos is listed for the Affinity 3.5 and is fitted for you.",
      { why: "Franchi drills and taps the {g}'s receiver, but EGW lists this rail for the Affinity 3.5, not the Affinity 3.", head: "Drilled and tapped; the rail is listed for the Affinity 3.5", tag: "Rail listed for the 3.5", fit: "EGW lists it for the Affinity 3.5", src: "sgEgw40600" }),
    sgvincichk: chk("Benelli Vinci receiver, if drilled and tapped: Benelli's or EGW's rail screws on (sold separately)", ["sg-ben-61193", "sg-egw-40600"], "a rail screwed to the receiver",
      "On the {g}, the {o} clamps with its own mount to a rail screwed to the receiver, if the receiver is drilled and tapped for it.",
      "Benelli's own top rail and EGW's Picatinny rail are both made for drilled and tapped Vincis, and no Benelli page found here says which Vincis are. Benelli's rail is fitted for you; its screws are a separate part.",
      { why: "Benelli's and EGW's rails are made for drilled and tapped Vincis, and no Benelli page found here says whether the {g}'s receiver is.", src: "sgBen61193" }),
    sgnova3chk: chk("Benelli Nova 3 receiver, if drilled and tapped: Benelli's Nova 3 rail kit screws on (sold separately)", ["sg-ben-61988"], "Benelli's Nova 3 rail",
      "On the {g}, the {o} clamps with its own mount to Benelli's Nova 3 rail, if the receiver is drilled and tapped for it.",
      "Benelli's Nova 3 page doesn't say whether the receiver is drilled and tapped, while its Nova 3 Tactical page says all of those are. Benelli's own rail kit for the Nova 3 is fitted for you.",
      { why: "Benelli's Nova 3 page doesn't say whether the {g}'s receiver is drilled and tapped, though Benelli makes a rail kit for the Nova 3.", src: "sgBenNova3" }),
    sgnosx4: nope("Needs drilling and tapping first: Winchester's base for the SX4 goes on a receiver drilled and tapped for it",
      "Winchester makes a Picatinny-style base for the SX2, SX3 and SX4, but the {g}'s receiver has to be drilled and tapped for it first",
      "Winchester makes a one-piece Picatinny-style base for the SX2, SX3 and SX4 (62501, $34.99 MSRP), but Midwest Gun Works notes the receiver has to be drilled and tapped for it first, a gunsmith's job, and Winchester's page for the {g} doesn't list a drilled receiver. So no optic is listed for it; it is aimed with its front sight along the rib.", "sgWin62501"),
    sgnorem1100: nope("Most are not drilled and tapped: EGW's rail needs a gunsmith first",
      "EGW, which makes a rail for the 1100 and 11-87, says most older ones aren't drilled and tapped and need a gunsmith first",
      "EGW makes a Picatinny rail for the Remington 1100 and 11-87 (40801, $29.99), but says most older 1100s and 11-87s aren't drilled and tapped and need a gunsmith before it fits. So no optic is listed for the {g}; it is aimed with its front sight along the rib.", "sgEgw40801"),
    sgnobrow: nope("Not listed as drilled and tapped, and no base made for it was found",
      "No Browning page found here lists the {g}'s receiver as drilled and tapped, and no base made for it was found",
      "No Browning page found here lists the {g}'s receiver as drilled and tapped, and no rail or base made for it was found. So no optic is listed for it; it is aimed with its front sight along the rib."),
    sgnomav: nope("Not listed as drilled and tapped, and no rail names it",
      "Mossberg doesn't list the {g}'s receiver as drilled and tapped, and neither Mossberg's own rail nor EGW's names the Maverick 88",
      "Mossberg's page for the {g} says nothing about its receiver, and neither Mossberg's own Picatinny rail (for its drilled and tapped 500, 505, 510, 590, 590A1, 535, 835, 930, 935 and 940 shotguns) nor EGW's names the Maverick 88. So no optic is listed for it; it is aimed with its bead sight.", "sgMossRail"),
    sgnoben2: nope("Not marked as drilled and tapped in Benelli's catalog",
      "Benelli's 2023 catalog doesn't mark the {g}'s receiver as drilled and tapped, as it does for the models that are",
      "Benelli's 2023 catalog marks each model whose receiver is drilled and tapped (the M4, the ghost-ring M2 Tacticals, the SuperNova Tactical, most 3.5 in SBE3s), and the {g} is not one of them. So no optic is listed for it.", "sgBenWb23"),
    sgnolist: nope("No drilled and tapped receiver or rail found for it",
      "No source found here says the {g}'s receiver is drilled and tapped or comes with a rail, and no rail or base made for it was found",
      "No source found here says the {g}'s receiver is drilled and tapped or comes with a rail, and no rail or base made for it was found. So no optic is listed for it; it is aimed with its front sight along the rib.")
  });
})();

// ---- the shotguns (a shotgun not listed keeps the base app's list: kind "skip", the platform default)
(function () {
  var n = function (txt, src) { return { txt: txt, src: src }; };
  var cut = "The receiver is also cut for Shield RMSc-pattern micro dots, which mount straight on it";
  Object.assign(GSX_LG_GUNS, {
    // a rail from the factory
    "benelli-m4-tactical": { kind: "sgrail", src: "sgM4" },
    "benelli-m4-tactical-pistol-grip": { kind: "sgrail", src: "sgM4" },
    "benelli-m4-h2o-tactical": { kind: "sgrail", src: "sgM4h2o" },
    "benelli-supernova-3-tactical": { kind: "sgrail", src: "sgSn3t" },
    "beretta-a300-ultima-patrol": { kind: "sgrail", src: "sgA300ar", srcs: ["sgA300ar", "sgA300ch", "sgBerE01985"],
      note: n("Beretta sells an aluminium Picatinny rail (E01985, $79) as a direct-fit upgrade for the factory rail of its 3 in semi-autos, the A300 Ultima Patrol among them.", "sgBerE01985") },
    "beretta-1301-tactical": { kind: "sgrail", src: "sgB1301" },
    "beretta-1301-tactical-mod-2": { kind: "sgrail", src: "sgB1301m2" },
    "keltec-ksg": { kind: "sgrail", src: "sgKsg", note: n("The KSG comes without sights, so an optic on its 12 in top rail is how it is aimed unless sights are added.", "sgKsg") },
    "kel-tec-ksg-25": { kind: "sgrail", src: "sgKsg25", note: n("Its 30-slot top rail also carries the Magpul MBUS rear sight that comes on the gun, with a post front sight.", "sgKsg25") },
    "smith-wesson-mp12": { kind: "sgrail", src: "sgMp12", note: n("No sights are listed among what comes with the M&P12, so the top rail carries whatever it is aimed with.", "sgMp12") },
    "remington-870-synthetic-tactical-ghost-ring": { kind: "sgxs", src: "sg870gr" },
    // drilled and tapped: the maker's or EGW's rail
    "mossberg-590a1-9-shot": { kind: "sgmoss", src: "sg590a1", srcs: ["sg590a1", "sgMossRail", "sgEgw45310"] },
    "mossberg-590a1-7-shot": { kind: "sgmoss", src: "sg590a1", srcs: ["sg590a1", "sgMossRail", "sgEgw45310"] },
    "mossberg-590a1-m-lok": { kind: "sgmoss", src: "sg590a1ml", srcs: ["sg590a1ml", "sgMossRail", "sgEgw45310"] },
    "mossberg-590-retrograde": { kind: "sgmoss", src: "sgRetro", srcs: ["sgRetro", "sgMossRail", "sgEgw45310"] },
    "mossberg-590s": { kind: "sgmoss", src: "sg590s", srcs: ["sg590s", "sgMossRail", "sgEgw45310"] },
    "mossberg-930": { kind: "sgmoss", src: "sg930", srcs: ["sg930", "sgMossRail", "sgEgw45310"] },
    "mossberg-940-pro-field": { kind: "sgmoss940", src: "sg940f", srcs: ["sg940f", "sgMossRail"] },
    "mossberg-940-pro-waterfowl": { kind: "sgmoss940", src: "sg940w", srcs: ["sg940w", "sgMossRail"], note: n(cut + ", and Mossberg includes adapter plates for RMR, Docter and Leupold footprints.", "sg940w") },
    "mossberg-940-pro-tactical": { kind: "sgmoss940", src: "sg940t", srcs: ["sg940t", "sgMossRail"], note: n(cut + ".", "sg940t") },
    "mossberg-940-pro-tactical-spx": { kind: "sgmoss940", src: "sg940spx", srcs: ["sg940spx", "sgMossRail"], note: n(cut + " once the ghost ring sight plate is off, and Mossberg includes adapter plates for RMR, Docter and Leupold footprints.", "sg940spx") },
    "remington-870-synthetic-tactical": { kind: "sg870", src: "sg870st", srcs: ["sg870st", "sgEgw40800"] },
    "remington-870-synthetic-tactical-7-round": { kind: "sg870", src: "sg870st", srcs: ["sg870st", "sgEgw40800"] },
    "remington-870-tactical-magpul": { kind: "sg870", src: "sg870mag", srcs: ["sg870mag", "sgEgw40800"] },
    "remington-870-fieldmaster": { kind: "sg870", src: "sg870fm", srcs: ["sg870fm", "sgEgw40800"] },
    "remington-870-sps-superslug": { kind: "sg870", src: "sg870ss", srcs: ["sg870ss", "sgEgw40800"],
      note: n("Remington includes a Weaver-style rail; EGW's Picatinny rail fits the same 870 holes, and the optics here are listed on it.", "sg870ss") },
    "benelli-m2-tactical": { kind: "sgbm2", src: "sgM2t", srcs: ["sgM2t", "sgBen61193", "sgEgw40600"],
      note: n("Benelli drills and taps the ghost-ring M2 Tactical models (11052, 11053 and 11029), not 11054 with open rifle sights.", "sgM2t") },
    "benelli-supernova-tactical": { kind: "sgsn", src: "sgSnt", srcs: ["sgSnt", "sgEgw46000"] },
    "benelli-super-black-eagle-3": { kind: "sgsbe3", src: "sgSbe3", srcs: ["sgSbe3", "sgSbe3b", "sgBen80264", "sgEgw40600"],
      note: n("Benelli lists most 3.5 in SBE3s as drilled and tapped, but not 11230 or 11233; of the 3 in models only 11252 and 11253 are.", "sgSbe3") },
    "beretta-a400-xtreme-plus": { kind: "sgber", src: "sgBerE5d864", note: n("A buyer on the base's page reports a perfect fit on an A400 Xtreme Plus once the receiver's rubber plugs were out.", "sgBerE5d864") },
    "beretta-1301-competition": { kind: "sgber", src: "sgBerE5d864" },
    "winchester-sxp-defender": { kind: "sgwsxp", src: "sgSxpDef", srcs: ["sgSxpDef", "sgWinBases", "sgEgw42500"] },
    // not drilled and tapped
    "benelli-m2-field": { kind: "sgnoneben", src: "sgM2f" },
    "benelli-montefeltro": { kind: "sgnoneben", src: "sgMonte" },
    "benelli-ethos": { kind: "sgnoneben", src: "sgEthos" },
    "benelli-ethos-cordoba": { kind: "sgnoneben", src: "sgEthosC" },
    "benelli-nova-tactical": { kind: "sgnoneben", src: "sgNovaT", note: n("Benelli's later Nova 3 Tactical is drilled and tapped.", "sgNovaT") },
    "benelli-supernova": { kind: "sgnoneben", src: "sgSnF", note: n("The SuperNova Tactical, which Benelli does drill and tap, takes EGW's rail.", "sgSnt") },
    // ---- second pass
    // a rail from the factory
    "rock-island-armory-vr80": { kind: "sgrail", src: "sgRiaVr80" },
    "rock-island-armory-vr60": { kind: "sgrail", src: "sgRiaVr60",
      sysx: { label: "Full-length accessory rail on top, from the factory", partName: "Factory accessory rail", partBlurb: "The {g}'s own full-length accessory rail, formed by the fore-end cover where it curves up over the receiver.",
        needs: "The {g} carries the {o} on the full-length accessory rail along its top, which comes on the gun." },
      note: n("Athlon's reviewer had no red dot that would co-witness with the peep sight in the carry handle and the front blade.", "sgRiaVr60") },
    "cz-usa-1012": { kind: "sgweaver", src: "sgCz1012" },
    // drilled and tapped, documented
    "stoeger-m3000": { kind: "sgstoe", src: "sgStoeM3000", srcs: ["sgStoeM3000", "sgEgw40600", "sgEgw40600b"],
      note: n("M3000s numbered below 1368845 take a version of EGW's rail with #6-48 screws.", "sgEgw40600b") },
    "stoeger-m3000-tactical": { kind: "sgstoe", src: "sgStoeM3kT", srcs: ["sgStoeM3kT", "sgStoeM3000", "sgEgw40600"],
      note: n("Stoeger also cuts the M3000 Tactical for a red dot without naming the footprint, so no optic is listed for that cut.", "sgStoeM3kT") },
    "mossberg-940-jm-pro": { kind: "sgmoss940", src: "sg940jm", srcs: ["sg940jm", "sgMossRail", "sg940jmOr"],
      note: n("Mossberg later made optics-ready 940 JM Pros, cut for Shield RMSc-pattern micro dots; this is the original model.", "sg940jmOr") },
    "remington-870-fieldmaster-synthetic": { kind: "sg870", src: "sg870fm", srcs: ["sg870fm", "sgEgw40800"],
      note: n("Remington says this of its 870 Fieldmaster line, which the Fieldmaster Synthetic belongs to.", "sg870fm") },
    // the maker's page does not say: the family's rail, "if drilled and tapped"
    "mossberg-500-all-purpose-field": { kind: "sgmosschk", src: "sgMoss500", srcs: ["sgMoss500", "sgMossRail", "sgEgw45310", "sgHavlin"] },
    "mossberg-500-persuader": { kind: "sgmosschk", srcs: ["sgMossRail", "sgEgw45310", "sgHavlin"] },
    "mossberg-500-tactical": { kind: "sgmosschk", src: "sg500jic", srcs: ["sg500jic", "sgMossRail", "sgEgw45310", "sgHavlin"] },
    "mossberg-500-cruiser": { kind: "sgmosschk", srcs: ["sgMossRail", "sgEgw45310", "sgHavlin"] },
    "mossberg-590-cruiser": { kind: "sgmosschk", src: "sg590cru", srcs: ["sg590cru", "sgMossRail", "sgEgw45310", "sgHavlin"] },
    "mossberg-835-ulti-mag": { kind: "sgmosschk", src: "sg835", srcs: ["sg835", "sgMossRail", "sgEgw45310", "sgHavlin"] },
    "remington-870-express": { kind: "sg870chk", srcs: ["sg870fm", "sgEgw40800"] },
    "remington-870-wingmaster": { kind: "sg870chk", srcs: ["sg870fm", "sgEgw40800"] },
    "remington-870-sps-turkey": { kind: "sg870chk", src: "sg870tk", srcs: ["sg870tk", "sgEgw40800"] },
    "remington-870-sps-marine-magnum": { kind: "sg870chk", src: "sg870mm", srcs: ["sg870mm", "sgEgw40800"] },
    "remington-870-sps-super-magnum-waterfowl": { kind: "sg870chk", src: "sg870wf", srcs: ["sg870wf", "sgEgw40800"] },
    "remington-870-tactical-6-position-stock": { kind: "sg870chk", src: "sg870t6", srcs: ["sg870t6", "sgEgw40800"] },
    "remington-v3-field-sport": { kind: "sgremvchk", srcs: ["sgEgw40801"] },
    "remington-versa-max": { kind: "sgremvchk", srcs: ["sgEgw40801"] },
    "winchester-sxp-field": { kind: "sgwsxpchk", src: "sgWinSxpF", srcs: ["sgWinSxpF", "sgSxpDef", "sgWinBases", "sgEgw42500"] },
    "winchester-sxp-black-shadow": { kind: "sgwsxpchk", src: "sgWinSxpB", srcs: ["sgWinSxpB", "sgSxpDef", "sgWinBases", "sgEgw42500"] },
    "browning-maxus-ii-wicked-wing": { kind: "sgbrowchk", src: "sgBrowWw", srcs: ["sgBrowWw", "sgBrowMx2Man", "sgBrowAph", "sgBrow12308"] },
    "browning-maxus-ii-stalker": { kind: "sgbrowchk", src: "sgBrowStalker", srcs: ["sgBrowStalker", "sgBrowMx2Man", "sgBrowAph", "sgBrow12308"] },
    "browning-maxus-ii-hunter": { kind: "sgbrowchk", src: "sgBrowHunter", srcs: ["sgBrowHunter", "sgBrowMx2Man", "sgBrowAph", "sgBrow12308"] },
    "browning-maxus-ii-camo": { kind: "sgbrowchk", src: "sgBrowCamo", srcs: ["sgBrowCamo", "sgBrowMx2Man", "sgBrowAph", "sgBrow12308"] },
    "browning-maxus-ii-ultimate": { kind: "sgbrowchk", src: "sgBrowUlt", srcs: ["sgBrowUlt", "sgBrowMx2Man", "sgBrowAph", "sgBrow12308"] },
    "browning-silver": { kind: "sgbrowchk", src: "sgBrowSilMan", srcs: ["sgBrowSilMan", "sgBrow12308"] },
    "stoeger-m3500": { kind: "sgstoechk", src: "sgStoeM3500", srcs: ["sgStoeM3500", "sgStoeM3000", "sgEgw40600", "sgEgw40600b"],
      note: n("M3500s numbered below 1368845 take a version of EGW's rail with #6-48 screws.", "sgEgw40600b") },
    "savage-renegauge": { kind: "sgrenechk", src: "sgSavRene", srcs: ["sgSavRene", "sgEgw40600"] },
    "franchi-affinity-3": { kind: "sgfranchk", src: "sgFranA3", srcs: ["sgFranA3", "sgEgw40600"] },
    "benelli-vinci": { kind: "sgvincichk", srcs: ["sgBen61193", "sgEgw40600"] },
    "benelli-nova-3": { kind: "sgnova3chk", src: "sgBenNova3", srcs: ["sgBenNova3", "sgBenNova3T", "sgBen61988"] },
    // no rail or base listed, with the reason
    "winchester-sx4": { kind: "sgnosx4", src: "sgWinSx4", srcs: ["sgWinSx4", "sgWinBases", "sgWin62501"] },
    "winchester-sx4-field": { kind: "sgnosx4", srcs: ["sgWinBases", "sgWin62501"] },
    "winchester-sx4-compact": { kind: "sgnosx4", srcs: ["sgWinBases", "sgWin62501"] },
    "winchester-sx4-field-compact": { kind: "sgnosx4", srcs: ["sgWinBases", "sgWin62501"] },
    "remington-1100": { kind: "sgnorem1100", srcs: ["sgEgw40801"] },
    "remington-11-87": { kind: "sgnorem1100", srcs: ["sgEgw40801"] },
    "browning-a5": { kind: "sgnobrow", src: "sgBrowA5", srcs: ["sgBrowA5"] },
    "browning-gold": { kind: "sgnobrow" },
    "browning-bps": { kind: "sgnobrow", src: "sgBrowBpsMan", srcs: ["sgBrowBpsMan"],
      sysx: { needs: "Browning's manual says only some BPS models are drilled and tapped, usually turkey and deer guns, and no base made for the BPS was found.",
        noneWhy: "Browning's manual says only some BPS models are drilled and tapped, usually turkey and deer guns, and no base made for the BPS was found, so no optic is listed for it.",
        noneMsg: "{o} removed: Browning's manual says only some BPS models are drilled and tapped, and no base made for the BPS was found.",
        noteS: "Browning drills and taps only some BPS models, usually turkey and deer guns, and no base made for the BPS was found, so no optic is listed for it.",
        noteL: "Browning's BPS manual says some BPS models, usually turkey and deer guns, are drilled and tapped for a scope base (three holes with filler screws on top), and others have a cantilever barrel. No base made for the BPS was found, so no optic is listed for it; it is aimed with its front sight along the rib." } },
    "mossberg-maverick-88": { kind: "sgnomav", src: "sgMav88", srcs: ["sgMav88", "sgMossRail", "sgEgw45310"] },
    "maverick-88-security-18-5": { kind: "sgnomav", src: "sgMav88s", srcs: ["sgMav88s", "sgMossRail", "sgEgw45310"] },
    "benelli-m3": { kind: "sgnoben2", src: "sgBenWb23", note: n("Benelli's 2023 catalog lists it as the M3 Convertible (11606, $1,599).", "sgBenWb23") },
    "benelli-nova-pump-compact-20": { kind: "sgnoben2", src: "sgBenWb23" },
    "mossberg-sa-20": { kind: "sgnolist", src: "sgSa20", srcs: ["sgSa20"],
      sysx: { needs: "Mossberg gives only select SA-20 models a Picatinny-compatible rail, without naming them.",
        noneWhy: "Mossberg gives only select SA-20 models a Picatinny-compatible rail, without naming them, and no rail made for the others was found, so no optic is listed for it.",
        noneMsg: "{o} removed: Mossberg gives only select SA-20 models a rail, and no rail made for the others was found.",
        noteS: "Mossberg gives only select SA-20 models a rail, and no rail made for the others was found, so no optic is listed for it.",
        noteL: "Mossberg gives select SA-20 models a Picatinny-compatible rail, some with a rail-mounted ghost ring rear sight, without naming them, and no rail made for the others was found. So no optic is listed for it; it is aimed with its front sight along the rib." } },
    "tristar-viper-g2": { kind: "sgnolist", src: "sgTriG2", srcs: ["sgTriG2"],
      sysx: { needs: "American Hunter's reviewer fitted a Picatinny rail to the {g}'s drilled and tapped receiver, but didn't name it.",
        noneWhy: "American Hunter's reviewer fitted a Picatinny rail to the {g}'s drilled and tapped receiver but didn't name it, and no rail made for the Viper G2 was found, so no optic is listed for it.",
        noneMsg: "{o} removed: no rail made for the {g}'s drilled and tapped receiver was found.",
        noteS: "The {g}'s receiver is drilled and tapped, but no rail made for it was found, so no optic is listed for it.",
        noteL: "American Hunter's reviewer found the {g}'s receiver drilled and tapped, fitted a Picatinny rail and topped it with a Leupold DeltaPoint Pro, but didn't name the rail, and no rail made for the Viper G2 was found. So no optic is listed for it; it is aimed with its fiber-optic bead." } },
    "stoeger-p3000": { kind: "sgnolist", src: "sgStoeP3000", srcs: ["sgStoeP3000"] },
    "savage-stevens-320": { kind: "sgnolist", src: "sgSav320", srcs: ["sgSav320"], note: n("Savage lists the 320 Field Grade with a bead front sight and no scope.", "sgSav320") },
    "ithaca-model-37": { kind: "sgnolist", src: "sgIth37", srcs: ["sgIth37"] },
    "beretta-a300-ultima": { kind: "sgnolist", src: "sgBerA300u", srcs: ["sgBerA300u"], note: n("Field & Stream says its receiver is grooved for an optics base, but names no base.", "sgBerA300u") },
    "beretta-a400-xcel": { kind: "sgnolist", src: "sgBerXcel", srcs: ["sgBerXcel"] },
    "beretta-a400-upland": { kind: "sgnolist" },
    "tristar-raptor": { kind: "sgnolist" },
    "cz-usa-712": { kind: "sgnolist" },
    "weatherby-sa-08": { kind: "sgnolist" },
    "fabarm-l4s": { kind: "sgnolist" }
  });
})();

// ---- the platform: a shotgun not listed (and the base shotgun) keeps the base app's list; a cantilever barrel or
// the XS ShotRail sights carry the optic themselves, so then the base app's rules apply too
GSX_LG_PLAT.shotgun = { kind: "skip", name: "shotgun", opt: GSX_SG_OPT,
  bypass: function (b) {
    try { var bar = Ha(b, "barrel"), si = Ha(b, "sights"); return b9(bar) === "cantilever" || !!(si && si.p && si.p.kind === "shotrail"); } catch (e) { return false; }
  } };

// ---- the 3D parts list (hookpost on the shotgun's assembler Rgt): on a gun with its own rail, the rail drawn under
// the optic is that gun's rail, not one added to it
function gsxSgAssemble(res, build) {
  try {
    if (!res || !res.parts || !build) return null;
    try { gsxM5Post(res, build); } catch (e) { gsxRErr("gsxM5Post", e); }   // the 590A1 after Mossberg's photo (real_shotgun_m590.js)
    try { gsxMvPost(res, build); } catch (e) { gsxRErr("gsxMvPost", e); }   // the Maverick 88 after a Commons photo (real_shotgun_mav.js)
    try { gsxBm4Post(res, build); } catch (e) { gsxRErr("gsxBm4Post", e); }   // the Benelli M4 after Benelli's photo (real_shotgun_m4.js)
    try { gsxB13Post(res, build); } catch (e) { gsxRErr("gsxB13Post", e); }   // the Beretta 1301 Tactical Mod. 2 after Beretta's photos (real_shotgun_b1301.js)
    try { gsxA3Post(res, build); } catch (e) { gsxRErr("gsxA3Post", e); }   // the Beretta A300 Ultima Patrol after the photo in Beretta's manual (real_shotgun_a300.js)
    var fit = gsxLgFitFor(build); if (!fit || !fit.sys.ownRail) return null;
    res.parts.forEach(function (p) {
      if (p && p.key === "optic-rail") {
        p.name = fit.sys.partName || (fit.sys.label.indexOf("XS") >= 0 ? "XS ghost ring sight rail" : "Factory Picatinny rail");
        p.blurb = fit.sys.partBlurb ? gsxLgT(fit.sys.partBlurb, fit) : fit.sys.label.indexOf("XS") >= 0 ? "XS's Picatinny sight rail that comes on the " + fit.gun.name + ": it carries the ghost ring rear sight, and optics clamp to it too." : "The " + fit.gun.name + "'s own Picatinny rail, on top of the receiver as it comes from the factory.";
      }
    });
  } catch (e) {}
  return null;
}
