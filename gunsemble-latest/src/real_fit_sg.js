// ---------- optic fit on the shotgun platform (2026-12-20, Dominic: every firearm gets only the optics that fit it,
// with the mounts each one needs, researched maker by maker; first pass, 47 of the 97 catalogued shotguns).
// The shotgun's optics are 17 Picatinny red dots and holographic sights. How one goes on depends on the gun:
// - a rail from the factory (Benelli M4, SuperNova 3 Tactical, Beretta 1301 Tactical and A300 Ultima Patrol, Kel-Tec
//   KSG and KSG-25, S&W M&P12, the 870 ghost ring's XS sight rail): the optic clamps on with the mount in its box;
//   the MRO here comes without one, so Trijicon's MRO mount is fitted (the low one first);
// - a receiver its maker drills and taps (Mossberg 590A1, 590S, Retrograde, 930 and 940 Pro; Remington 870s; Benelli
//   M2 Tactical, SuperNova Tactical, SBE3; Beretta A400 Xtreme Plus and 1301 Competition; Winchester SXP Defender):
//   the maker's or EGW's rail for those holes is fitted before any optic (sys.rails), and only optics that come with
//   their own Picatinny mount are listed;
// - a receiver its maker lists as not drilled and tapped (Benelli's field guns and the original Nova Tactical): no
//   optic is listed (sys.none).
// The rest (Browning, Stoeger, Franchi and others, and models whose makers' pages say nothing either way) keep the base
// app's list and its generic rails until they are researched. The rules and verdicts are real_fit_lg.js's; this file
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
    sgMroLow: R("https://palmettostatearmory.com/trijicon-low-mount-adapter-matte-black-ac32067.html", "Palmetto State Armory", "Trijicon low mount adapter for the MRO, AC32067 ($46.59): 0.985 in from the top of the rail to the optical axis; Picatinny and Weaver")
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
  var moss940 = ["mossberg-940-pro-field", "mossberg-940-pro-waterfowl", "mossberg-940-pro-tactical", "mossberg-940-pro-tactical-spx"];
  var r870 = ["remington-870-synthetic-tactical", "remington-870-synthetic-tactical-7-round", "remington-870-tactical-magpul", "remington-870-fieldmaster", "remington-870-sps-superslug"];
  return [
    { id: "sg-trij-mro-low", brand: "Trijicon", name: "MRO low mount (AC32067)", short: "Trijicon MRO low mount", usd: 46.59, fits: ["op-mro"], cw: "low",
      what: "Trijicon MRO", h: "Low: 0.985 in from the rail top to the optical axis", made: "Picatinny and Weaver rails", src: ["sgMroLow"],
      blurb: "Trijicon's lowest mount for the MRO: it puts the optical axis 0.985 in over the rail, below the two co-witness heights it also makes mounts for." },
    copy("lg-trij-mro-low13", "sg-trij-mro-low13"),
    copy("lg-trij-mro-full", "sg-trij-mro-full"),
    { id: "sg-moss-95207", brand: "Mossberg", name: "Picatinny rail scope mount, blued (95207)", short: "Mossberg Picatinny rail (95207)", usd: 50, fits: GSX_SG_BOXED, guns: moss.concat(moss940),
      what: opt, h: "On top of the receiver", made: "Mossberg's drilled and tapped 500, 505, 510, 590, 590A1, 535, 835, 930, 935 and 940 shotguns", mat: "Blued", src: ["sgMossRail"],
      blurb: "Mossberg's own Picatinny rail for its drilled and tapped receivers: the 500 and 590 families, the 835, 930, 935 and 940. An optic clamps to it with its own mount." },
    { id: "sg-egw-45310", brand: "EGW (Evolution Gun Works)", name: "Mossberg 500, 590, 835 (all years) Picatinny rail (45310)", short: "EGW Mossberg Picatinny rail (45310)", usd: 29.99, fits: GSX_SG_BOXED, guns: moss,
      what: opt, h: "On top of the receiver", made: "the Mossberg 500, 590 and 835 of all years and the 930 and 935, in the receiver's factory holes", mat: "6061-T6 aluminium, black anodised", src: ["sgEgw45310"],
      blurb: "EGW's aluminium Picatinny rail for the Mossberg receiver's factory holes (the plugs come out, four screws go in, all included). An optic clamps to it with its own mount." },
    { id: "sg-egw-40800", brand: "EGW (Evolution Gun Works)", name: "Remington 870 Picatinny rail, 0 MOA (40800)", short: "EGW Remington 870 Picatinny rail (40800)", usd: 29.99, fits: GSX_SG_BOXED, guns: r870,
      what: opt, h: "On top of the receiver", made: "the 12 gauge Remington 870 and 870 Fieldmaster, on a receiver drilled and tapped with 3 or 4 holes on top", mat: "6061-T6 aluminium, black anodised", src: ["sgEgw40800"],
      blurb: "EGW's aluminium Picatinny rail machined for the curve of the 12 gauge 870's receiver, with its screws. An optic clamps to it with its own mount." },
    { id: "sg-ben-61193", brand: "Benelli", name: "Tactical top rail for the Vinci, M2 and Ethos (61193)", short: "Benelli tactical top rail (61193)", usd: 63, fits: GSX_SG_BOXED, guns: ["benelli-m2-tactical"],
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
    { id: "sg-win-62500", brand: "Winchester", name: "SXP Picatinny-style base (62500)", short: "Winchester SXP base (62500)", usd: 34.99, fits: GSX_SG_BOXED, guns: ["winchester-sxp-defender"],
      what: opt, h: "On top of the receiver", made: "Winchester's SXP pump shotguns", mat: "Aluminium alloy, matte black", src: ["sgWinBases", "sgWin62500"],
      blurb: "Winchester's own one-piece Picatinny-style base for the SXP, with its mounting screws. An optic clamps to it with its own mount." },
    { id: "sg-egw-42500", brand: "EGW (Evolution Gun Works)", name: "Winchester SXP and 1300 Picatinny rail (42500)", short: "EGW Winchester SXP Picatinny rail (42500)", usd: 26.99, fits: GSX_SG_BOXED, guns: ["winchester-sxp-defender"],
      what: opt, h: "On top of the receiver", made: "the Winchester SXP and 1300", mat: "Aluminium, black anodised", src: ["sgEgw42500"],
      blurb: "EGW's Picatinny rail for the SXP and 1300 receiver, with its screws. An optic clamps to it with its own mount." }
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
    sgbm2: drilled("Drilled and tapped receiver: Benelli's tactical top rail screws on (sold separately)", ["sg-ben-61193"], "Benelli's tactical top rail",
      "On the {g}, the {o} clamps with its own mount to Benelli's tactical top rail, screwed to the drilled and tapped receiver.",
      "Benelli drills and taps the {g}'s receiver on its ghost-ring models. Benelli's own top rail for the M2, Vinci and Ethos is fitted for you; its screws are a separate part."),
    sgsn: drilled("Drilled and tapped receiver: EGW's SuperNova Picatinny rail screws on (sold separately)", ["sg-egw-46000"], "EGW's SuperNova Picatinny rail",
      "On the {g}, the {o} clamps with its own mount to EGW's Picatinny rail, made for the SuperNova Tactical's drilled and tapped receiver.",
      "Benelli drills and taps the {g}'s receiver, and EGW's Picatinny rail made for it is fitted for you."),
    sgsbe3: drilled("Drilled and tapped receiver: Benelli's SBE3 rail kit screws on (sold separately)", ["sg-ben-80264"], "Benelli's SBE3 Picatinny rail",
      "On the {g}, the {o} clamps with its own mount to Benelli's SBE3 Picatinny rail, on the drilled and tapped receiver.",
      "Benelli drills and taps most 3.5 in Super Black Eagle 3 receivers, and Benelli's own Picatinny rail kit for the SBE3 is fitted for you."),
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
    "benelli-m2-tactical": { kind: "sgbm2", src: "sgM2t", srcs: ["sgM2t", "sgBen61193"],
      note: n("Benelli drills and taps the ghost-ring M2 Tactical models (11052, 11053 and 11029), not 11054 with open rifle sights.", "sgM2t") },
    "benelli-supernova-tactical": { kind: "sgsn", src: "sgSnt", srcs: ["sgSnt", "sgEgw46000"] },
    "benelli-super-black-eagle-3": { kind: "sgsbe3", src: "sgSbe3", srcs: ["sgSbe3", "sgSbe3b", "sgBen80264"],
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
    "benelli-supernova": { kind: "sgnoneben", src: "sgSnF", note: n("The SuperNova Tactical, which Benelli does drill and tap, takes EGW's rail.", "sgSnt") }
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
    var fit = gsxLgFitFor(build); if (!fit || !fit.sys.ownRail) return null;
    res.parts.forEach(function (p) {
      if (p && p.key === "optic-rail") {
        p.name = fit.sys.label.indexOf("XS") >= 0 ? "XS ghost ring sight rail" : "Factory Picatinny rail";
        p.blurb = fit.sys.label.indexOf("XS") >= 0 ? "XS's Picatinny sight rail that comes on the " + fit.gun.name + ": it carries the ghost ring rear sight, and optics clamp to it too." : "The " + fit.gun.name + "'s own Picatinny rail, on top of the receiver as it comes from the factory.";
      }
    });
  } catch (e) {}
  return null;
}
