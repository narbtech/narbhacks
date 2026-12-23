// ---------- optic fit on the revolver platform (2026-12-20, Dominic: every firearm gets only the optics that fit it,
// with the mounts or plates each one needs, researched maker by maker).
// The base revolver lets any of the 26 pistol optics sit on any revolver with an adjustable rear sight, on three
// generic stand-ins (rv-om-strap, rv-om-plate, rv-om-barrel). A revolver in the table below instead gets the mounts its
// maker or a mount maker lists for it (S&W's direct mounts, Colt's plates, EGW's mounts, Taurus's T.O.R.O. plate, and
// the rail mounts optic makers sell for revolvers with a factory rail), and only the optics one of those carries.
// Revolvers with no documented way to carry an optic get a note on why (GSX_RV_NONE).
// Hooks in src/hooks.py ("revolver optic fit"): the mounts join the Optic mount slot (rep on v0t), the base rule die()
// asks gsxRvBlocked first, the assembler draws the mount the table gives (gsxRvAnyRear / gsxRvStyle), the mount
// follows the optic (gsxRvReconcile, hookpost on E0t), the drawn mount is named (gsxRvAssemble, hookpost on P0t),
// and the fit verdicts, hidden options, notes and the mounting panel come from real_fit.js's hooks, which call the
// gsxRv* functions here for the revolver.

// ---- sources (read 12-20)
(function () {
  var D = "2026-12-20";
  var M = function (u, pub, t) { return gsxFitS(u, pub, "manufacturer", t, D); };
  var R = function (u, pub, t) { return gsxFitS(u, pub, "retailer", t, D); };
  var O = function (u, pub, t) { return gsxFitS(u, pub, "other", t, D); };
  Object.assign(GSX_FIT_SRC, {
    rvSswMounts: O("https://www.ssusa.org/content/new-smith-wesson-revolver-red-dot-direct-mounts/", "Shooting Sports USA", "New: Smith & Wesson Revolver Red Dot Direct Mounts (June 2026): for K, L, N and X-frame revolvers built after 1993 with an adjustable rear sight; three mounts, cut for the Aimpoint ACRO, the Leupold DeltaPoint Pro and the Trijicon RMR, $70 each; each takes the rear sight's place"),
    rvSw10: M("https://shop.smith-wesson.com/model-10-classic-no-internal-lock", "Smith & Wesson", "Model 10 Classic No Internal Lock: K-frame, 4-inch barrel, fixed blade front sight, rear sight an integral slot in the frame"),
    rvRvgMtn: O("https://revolverguy.com/lipseys-sw-686-mountain-gun/", "RevolverGuy", "Lipsey's S&W 686 Plus Mountain Gun: S&W's standard adjustable rear sight; the top strap is drilled and tapped"),
    rvEgwSwRmr: M("https://egwguns.com/trijicon-rmr-sro-holosun-407c-507c-mount-for-s-w-revolver", "EGW", "Red dot mount for S&W revolvers, RMR footprint (49519, $49.99): Trijicon RMR and SRO, Holosun 407C, 507C and 508T, Swampfox Kingslayer and others; K, L, N and X frames (the 686, 586, 66, 19, 27, 29, 629 and 500 among the models listed) that are factory drilled and tapped; takes the rear sight's place; 7075 aluminium"),
    rvEgwSwK: M("https://egwguns.com/deltapoint-pro-fits-shield-rms-rmsc-sms-jpoint-redfield-accelerator-and-optima-for-s-w-revolver-sight-mount", "EGW", "Holosun K series mount for S&W revolvers (49417, $49.99): Holosun 407K, 507K, EPS and EPS Carry, the Vortex Defender series, Shield RMSc, Leupold DeltaPoint Pro, SIG Romeo Zero, Olight OSight SE and others; K, L, N and X frames, factory drilled and tapped; takes the rear sight's place; 7075 aluminium"),
    rvEgwSwDoc: M("https://egwguns.com/vortex-viper-venom-s-w-revolver-sight-mount-fits-burris-fastfire-and-docter", "EGW", "Docter footprint mount for S&W revolvers (49319, $49.99): Vortex Venom (open emitter) and Viper, Burris FastFire 1 to 4, Docter and others; K, L, N and X frames, drilled and tapped; takes the rear sight's place; 7075 aluminium"),
    rvEgwRgRmr: M("https://egwguns.com/trijicon-rmr-sro-holosun-407c-507c-mount-for-ruger-revolver", "EGW", "RMR footprint mount for Ruger revolvers (49520, $49.99): Trijicon RMR and SRO, Holosun 407C, 507C and 508T, Swampfox Kingslayer and others; fits the Blackhawk, Super Blackhawk, Super Wrangler, Redhawk, GP100 with an adjustable rear sight, GP100 Match Champion, Security Six and Single Six; not Flattops or the Super Redhawk; takes the rear sight's place"),
    rvEgwRgK: M("https://egwguns.com/deltapoint-pro-fits-shield-rms-rmsc-sms-jpoint-redfield-accelerator-and-optima-for-ruger-revolver", "EGW", "Holosun K series mount for Ruger revolvers (49418, $49.99): the same optics as EGW's S&W K series mount; the same Ruger models (not Flattops or the Super Redhawk); takes the rear sight's place"),
    rvEgwRgDoc: M("https://egwguns.com/vortex-viper-venom-ruger-revolver-sight-mount-fits-burris-fastfire-and-docter", "EGW", "Docter footprint mount for Ruger revolvers (49320, $49.99): Vortex Venom (open emitter) and Viper, Burris FastFire 1 to 4, Docter and others; the same Ruger models (not Flattops or the Super Redhawk)"),
    rvRugerSrh: M("https://ruger.com/products/superRedhawkStandard/specSheets/5505.html", "Ruger", "Super Redhawk 5505 (.454 Casull, 7.5 in): integral mounts machined on the barrel rib for the included scope rings; adjustable rear sight"),
    rvColtPlate: M("https://www.colt.com/?p=6912", "Colt", "PYTHON / ANACONDA RMSc PLATE (SP301699, $79): for the Shield RMSc and Holosun 507K footprints; attaches with the rear sight hole and screws"),
    rvColtKcPlate: M("https://www.colt.com/detail-page/king-cobra-rmsc-plate/", "Colt", "KING COBRA RMSc PLATE (SP301149, $79): for the King Cobra Target; Shield RMSc and Holosun 507K footprints; attaches with the rear sight hole and screws"),
    rvGunsColt: O("https://www.guns.com/news/2025/01/28/colt-intros-new-optics-mounting-options-at-shot", "Guns.com", "Colt intros new optics mounting options at SHOT (January 2025): plates for post-2020 Pythons and Anacondas (the Kodiak and Grizzly too) and for the King Cobra; the rear sight comes out and the plate takes its place"),
    rvEgwColtRmr: M("https://egwguns.com/trijicon-rmr-sro-holosun-407c-507c-mount-for-colt-gold-cup-python-anaconda-post-2020", "EGW", "RMR footprint mount for the Colt Anaconda 2020 and newer (49555, $49.99): Trijicon RMR and SRO, Holosun 407C, 507C and 508T, Swampfox Kingslayer and others; for Colts with the Elliason-style adjustable rear sight; fits a 2020-or-newer Python only if a second screw hole is drilled and tapped in the top strap"),
    rvEgwColtDoc: M("https://egwguns.com/red-dot-sight-mount-for-colt-python-colt-anaconda-post-2020-vortex-viper-venom-burris-fastfire-and-docter", "EGW", "Docter footprint mount for the Colt Anaconda 2020 and newer (49276, $49.99): Vortex Venom (open emitter) and Viper, Burris FastFire 1 to 4, Docter and others; the same Python caveat"),
    rvSiKingCobra: O("https://www.shootingillustrated.com/articles/2019/10/27/review-colt-king-cobra/", "Shooting Illustrated", "Review: Colt King Cobra (2019): the rear sight is a fixed trough machined into the top strap; brass-bead front blade"),
    rvToro: M("https://www.taurususa.com/toro-revolvers", "Taurus", "T.O.R.O. revolvers (the 856 and 605 T.O.R.O.): optics ready from the factory, compatible with the Holosun K footprint"),
    rvArToro: O("https://www.americanrifleman.org/content/new-for-2023-taurus-usa-856-605-t-o-r-o-revolvers", "American Rifleman", "New for 2023: Taurus USA 856 & 605 T.O.R.O. revolvers: a milled top strap for Holosun K footprint optics"),
    rvHgToro: O("https://www.handgunsmag.com/editorial/taurus-defender-856-toro-revolver/490555", "Handguns", "Taurus Defender 856 T.O.R.O. review: a gutter in the top strap serves as the rear sight, with a pinned-in black blade front; two holes in the gutter are drilled and tapped for the optics plate, on the Holosun K footprint (a modified Shield RMSc footprint); the irons will not co-witness with the dot; 3-inch barrel"),
    rvLgToro: O("https://www.luckygunner.com/lounge/taurus-856-toro-an-optics-ready-carry-revolver/amp/", "Lucky Gunner", "Taurus 856 TORO: an optic plate screwed to the top strap, compatible with the Holosun K and Shield RMSc footprints and easy to take off to use the iron sights; a trench-style fixed rear sight; a Holosun ran out of elevation adjustment before it zeroed"),
    rvArRh: O("https://www.americanrifleman.org/content/review-taurus-raging-hunter", "American Rifleman", "Review: Taurus Raging Hunter: the barrel's Picatinny-rail-clad shroud takes a red dot or a pistol scope; fully adjustable rear sight, fixed front post"),
    rvGaRhino: O("https://gunsamerica.com/digest/chiappa-rhino-60-ds-10mm-review/", "GunsAmerica", "Chiappa Rhino 60DS review: a Picatinny rail integrated into the top of the barrel, and an accessory rail; adjustable fibre-optic rear sight"),
    rvAhRhino: O("https://www.americanhunter.org/content/sundaygunday-chiappa-usa-rhino-60ds/", "American Hunter", "#SundayGunday: Chiappa USA Rhino 60DS: a short stretch of vented top rail for a red dot or reflex sight, and a bottom rail for lights or lasers"),
    rvSiRhino200: O("https://www.shootingillustrated.com/content/chiappa-rhino-200ds/", "Shooting Illustrated", "Chiappa Rhino 200DS: 2-inch barrel; fixed sights, a front ramp and a rear notch"),
    rvGunsBfr: R("https://www.guns.com/firearms/p/magnum-research-bfr?i=86089", "Guns.com", "Magnum Research BFR .45-70, 7.5 in: low-profile adjustable rear sight; MRI scope mount (Weaver style) included"),
    rvPaBfr: R("https://www.primaryarms.com/magnum-research-bfr-360-buckhammer-single-action-revolver-10-stainless", "Primary Arms", "Magnum Research BFR .360 Buckhammer, 10 in: adjustable rear sight; ships with a Weaver scope mount"),
    rvArBfr: O("https://www.americanrifleman.org/content/review-magnum-research-bfr-350-legend/", "American Rifleman", "Review: Magnum Research BFR 350 Legend: the rear sight was traded for the 5.5-inch one-piece aluminium base that ships with the revolver; fully adjustable rear sight, fixed-blade front"),
    rvVenom: M("https://vortexoptics.com/vortex-venom-red-dot.html", "Vortex Optics", "Venom red dot: a Weaver / Picatinny mount comes in the box"),
    rvDppXs: M("https://www.leupold.com/deltapoint-pro-cross-slot-mount", "Leupold", "DeltaPoint Pro Cross Slot Mount (120056, $69.99): fits any Picatinny, Weaver, cantilever rail or base that does not need a riser; aluminium, 1.3 oz"),
    rvAcroMt: M("https://aimpoint.us/acro-mount-for-weaver-picatinny-rail-22-mm", "Aimpoint", "Acro Fixed Mount 22 mm (200666, $72): mount for Acro sights; fits Weaver and Picatinny rails"),
    rvRm33: R("https://www.bhphotovideo.com/c/product/637822-REG/Trijicon_RM33_RMR_Low_Mount_for.html/specs", "B&H", "Trijicon RM33 low-profile Picatinny rail mount adapter for the RMR ($84.29): aluminium"),
    rvFf3Pic: R("https://www.bhphotovideo.com/c/product/1048408-REG/burris_optics_300236_fastfire_iii_8_moa_red_dot.html", "B&H", "Burris FastFire III 8 MOA (300236): a Picatinny / Weaver rail mount is included")
  });
})();

// ---- which optics each mount carries (option ids), as its maker names them
// EGW's RMR footprint mounts name the Trijicon RMR and SRO, Holosun 407C, 507C and 508T and the Swampfox Kingslayer
var GSX_RV_EGW_RMR = ["po-rmr", "gx-trij-sro", "gx-holo-407c", "po-507c", "gx-holo-508t", "gx-swampfox-kingslayer"];
// EGW's K series mounts: Holosun 407K, 507K, EPS, EPS Carry, the Vortex Defender series, Shield RMSc, DeltaPoint Pro,
// SIG Romeo Zero (the ROMEOZero Elite here) and Olight OSight SE
var GSX_RV_EGW_K = ["gx-holo-407k", "gx-holo-507k", "gx-holo-eps", "po-eps", "gx-vortex-def-ccw", "gx-vortex-def-st", "gx-shield-rmsc", "gx-leu-dpp", "gx-sig-r0-elite", "gx-olight-osight-se"];
// EGW's Docter footprint mounts: Vortex Venom (open emitter) and Burris FastFire 3
var GSX_RV_EGW_DOC = ["gx-vortex-venom", "gx-burris-ff3"];
// Shield RMSc and Holosun K footprint optics (their makers' pages, as on the GLOCK slimline cut): Colt's plates and
// Taurus's T.O.R.O. plate name the footprints, not the optics
var GSX_RV_RMSC_K = ["gx-shield-rmsc", "gx-sig-r0-elite", "gx-olight-osight-se", "gx-vortex-def-ccw", "gx-holo-407k", "gx-holo-507k", "po-eps", "gx-holo-scs-carry"];
// the footprint each of those optics uses, with its maker's (or a retailer's) page
var GSX_RV_FP_SRC = { "gx-sig-r0-elite": ["Shield RMSc", "sigR0e"], "gx-olight-osight-se": ["Shield RMSc", "olightSe"], "gx-vortex-def-ccw": ["Shield RMSc", "at3Dccw"],
  "gx-holo-507k": ["Holosun K", "holo507k"], "po-eps": ["Holosun K", "holoEpsCarry"], "gx-holo-scs-carry": ["Holosun K", "holoScsCarry"] };

// ---- the mounts (the revolver's Optic mount slot; rep on v0t in hooks.py)
// box: "gun" comes with the revolver, "optic" comes in the optic's box (both add nothing to the total)
function gsxRvMount(o) {
  var specs = [["Made by", o.brand], ["Carries", o.what], ["Made for", o.made]];
  if (o.box === "gun") specs.push(["Comes with", "The revolver"]); else if (o.box === "optic") specs.push(["Comes with", "The optic, in its box"]);
  if (o.mat) specs.push(["Material", o.mat]);
  return { id: o.id, brand: o.brand, name: o.name, short: o.short, price: o.usd || 0, blurb: o.blurb, specs: specs,
    p: { gsxRv: 1, gsxPlate: 1, gsxInBox: o.box === "optic" ? 1 : 0, gsxGunBox: o.box === "gun" ? 1 : 0, fits: o.fits, what: o.what, made: o.made,
      usd: o.usd != null ? o.usd : null, src: o.src, srcT: o.srcT || null, mat: o.mat || null } };
}
var GSX_RV_MOUNTS = (function () {
  var SW = "Smith & Wesson", EGW = "EGW";
  var swMade = "S&W K, L, N and X-frame revolvers built after 1993 with an adjustable rear sight";
  var egwSw = "factory drilled and tapped S&W K, L, N and X frames, in place of the rear sight";
  var egwRg = "the Ruger Blackhawk, Super Blackhawk, Super Wrangler, Redhawk, GP100 with an adjustable rear sight, GP100 Match Champion, Security Six and Single Six (not Flattops or the Super Redhawk)";
  var egwColt = "the Colt Anaconda, 2020 and newer, with its adjustable rear sight (a Python only with a second screw hole in the top strap)";
  var rmrW = "Trijicon RMR and SRO, Holosun 407C, 507C and 508T, Swampfox Kingslayer";
  var kW = "Holosun 407K, 507K, EPS and EPS Carry, Vortex Defender-CCW and Defender-ST, Shield RMSc, Leupold DeltaPoint Pro, SIG ROMEOZero Elite, Olight Osight SE";
  var rmscW = "Shield RMSc and Holosun K footprint optics: Shield RMSc, SIG ROMEOZero Elite, Olight Osight SE, Vortex Defender-CCW, Holosun 407K, 507K, EPS Carry and SCS Carry";
  var rail = "Picatinny and Weaver rails";
  return [
    // S&W's own direct mounts (Shooting Sports USA's report of S&W's announcement)
    { id: "rv-sw-acro", brand: SW, name: "Revolver Red Dot Direct Mount, Aimpoint ACRO", short: "S&W ACRO direct mount", usd: 70, fits: ["po-acro"], what: "Aimpoint ACRO", made: swMade, src: ["rvSswMounts"],
      blurb: "S&W's own mount, cut for the Aimpoint ACRO. It takes the adjustable rear sight's place on the top strap, so the dot sits low over the frame." },
    { id: "rv-sw-dpp", brand: SW, name: "Revolver Red Dot Direct Mount, Leupold DeltaPoint Pro", short: "S&W DeltaPoint Pro direct mount", usd: 70, fits: ["gx-leu-dpp"], what: "Leupold DeltaPoint Pro", made: swMade, src: ["rvSswMounts"],
      blurb: "S&W's own mount, cut for the Leupold DeltaPoint Pro. It takes the adjustable rear sight's place on the top strap." },
    { id: "rv-sw-rmr", brand: SW, name: "Revolver Red Dot Direct Mount, Trijicon RMR", short: "S&W RMR direct mount", usd: 70, fits: ["po-rmr"], what: "Trijicon RMR", made: swMade, src: ["rvSswMounts"],
      blurb: "S&W's own mount, cut for the Trijicon RMR. It takes the adjustable rear sight's place on the top strap." },
    // EGW's S&W mounts
    { id: "rv-egw-sw-rmr", brand: EGW, name: "S&W revolver red dot mount, RMR footprint (49519)", short: "EGW S&W RMR mount", usd: 49.99, fits: GSX_RV_EGW_RMR, what: rmrW, made: egwSw, mat: "7075 aluminium, hard-coat black", src: ["rvEgwSwRmr"],
      blurb: "Aluminium mount that takes the rear sight's place, for RMR-footprint dots. EGW says the revolver must be factory drilled and tapped." },
    { id: "rv-egw-sw-k", brand: EGW, name: "S&W revolver red dot mount, Holosun K / Shield RMSc / DeltaPoint Pro (49417)", short: "EGW S&W K-series mount", usd: 49.99, fits: GSX_RV_EGW_K, what: kW, made: egwSw, mat: "7075 aluminium, hard-coat black", src: ["rvEgwSwK"],
      blurb: "Aluminium mount that takes the rear sight's place, for the small Holosun K and Shield RMSc dots and the DeltaPoint Pro." },
    { id: "rv-egw-sw-doc", brand: EGW, name: "S&W revolver red dot mount, Docter footprint (49319)", short: "EGW S&W Docter mount", usd: 49.99, fits: GSX_RV_EGW_DOC, what: "Vortex Venom, Burris FastFire 3", made: egwSw, mat: "7075 aluminium, hard-coat black", src: ["rvEgwSwDoc"],
      blurb: "Aluminium mount that takes the rear sight's place, for Docter-footprint dots such as the Venom and the FastFire." },
    // Colt's own plates
    { id: "rv-colt-pa", brand: "Colt", name: "Python / Anaconda RMSc plate (SP301699)", short: "Colt Python / Anaconda plate", usd: 79, fits: GSX_RV_RMSC_K, what: rmscW, made: "the Colt Python and Anaconda (2020 and newer)", src: ["rvColtPlate", "rvGunsColt"],
      blurb: "Colt's plate for the Shield RMSc and Holosun 507K footprints. The rear sight comes out and the plate takes its place, held by the rear sight's screw hole." },
    { id: "rv-colt-kc", brand: "Colt", name: "King Cobra RMSc plate (SP301149)", short: "Colt King Cobra plate", usd: 79, fits: GSX_RV_RMSC_K, what: rmscW, made: "the Colt King Cobra Target", src: ["rvColtKcPlate", "rvGunsColt"],
      blurb: "Colt's plate for the King Cobra Target, for the Shield RMSc and Holosun 507K footprints. It takes the adjustable rear sight's place." },
    // EGW's Colt mounts
    { id: "rv-egw-colt-rmr", brand: EGW, name: "Colt Anaconda red dot mount, RMR footprint (49555)", short: "EGW Anaconda RMR mount", usd: 49.99, fits: GSX_RV_EGW_RMR, what: rmrW, made: egwColt, mat: "7075 aluminium, hard-coat black", src: ["rvEgwColtRmr"],
      blurb: "Aluminium mount that takes the Anaconda's rear sight's place, for RMR-footprint dots." },
    { id: "rv-egw-colt-doc", brand: EGW, name: "Colt Anaconda red dot mount, Docter footprint (49276)", short: "EGW Anaconda Docter mount", usd: 49.99, fits: GSX_RV_EGW_DOC, what: "Vortex Venom, Burris FastFire 3", made: egwColt, mat: "7075 aluminium, hard-coat black", src: ["rvEgwColtDoc"],
      blurb: "Aluminium mount that takes the Anaconda's rear sight's place, for Docter-footprint dots." },
    // EGW's Ruger mounts
    { id: "rv-egw-rg-rmr", brand: EGW, name: "Ruger revolver red dot mount, RMR footprint (49520)", short: "EGW Ruger RMR mount", usd: 49.99, fits: GSX_RV_EGW_RMR, what: rmrW, made: egwRg, mat: "7075 aluminium, hard-coat black", src: ["rvEgwRgRmr"],
      blurb: "Aluminium mount that takes the adjustable rear sight's place, for RMR-footprint dots." },
    { id: "rv-egw-rg-k", brand: EGW, name: "Ruger revolver red dot mount, Holosun K / Shield RMSc / DeltaPoint Pro (49418)", short: "EGW Ruger K-series mount", usd: 49.99, fits: GSX_RV_EGW_K, what: kW, made: egwRg, mat: "7075 aluminium, hard-coat black", src: ["rvEgwRgK"],
      blurb: "Aluminium mount that takes the adjustable rear sight's place, for Holosun K and Shield RMSc dots and the DeltaPoint Pro." },
    { id: "rv-egw-rg-doc", brand: EGW, name: "Ruger revolver red dot mount, Docter footprint (49320)", short: "EGW Ruger Docter mount", usd: 49.99, fits: GSX_RV_EGW_DOC, what: "Vortex Venom, Burris FastFire 3", made: egwRg, mat: "7075 aluminium, hard-coat black", src: ["rvEgwRgDoc"],
      blurb: "Aluminium mount that takes the adjustable rear sight's place, for Docter-footprint dots." },
    // Taurus's T.O.R.O. plate, on the revolver from the factory
    { id: "rv-tau-toro", brand: "Taurus", name: "T.O.R.O. optic plate", short: "Taurus T.O.R.O. plate", box: "gun", fits: GSX_RV_RMSC_K, what: "Holosun K footprint optics (Taurus) and Shield RMSc footprint optics (Lucky Gunner): " + rmscW.split(": ")[1], made: "Taurus's T.O.R.O. revolvers", src: ["rvToro", "rvHgToro", "rvLgToro"],
      blurb: "The optic plate Taurus fits at the factory, screwed into the gutter in the top strap that serves as the rear sight. It comes off to use the iron sights." },
    // rail mounts for revolvers with a factory rail or scope base
    { id: "rv-rail-venom", brand: "Vortex Optics", name: "Weaver / Picatinny mount, in the Venom's box", short: "Vortex Venom rail mount", box: "optic", fits: ["gx-vortex-venom"], what: "Vortex Venom", made: rail, src: ["rvVenom"],
      blurb: "The rail mount Vortex packs with the Venom: it clamps the dot to a Picatinny or Weaver rail." },
    { id: "rv-rail-ff3", brand: "Burris", name: "Picatinny / Weaver mount, with the FastFire 3 (item 300236)", short: "Burris FastFire rail mount", box: "optic", fits: ["gx-burris-ff3"], what: "Burris FastFire 3", made: rail, src: ["rvFf3Pic"],
      blurb: "Burris sells the FastFire 3 with this rail mount (item 300236) or without one; it clamps the dot to a Picatinny or Weaver rail." },
    { id: "rv-rail-dpp", brand: "Leupold", name: "DeltaPoint Pro Cross Slot Mount (120056)", short: "Leupold DeltaPoint Pro cross-slot mount", usd: 69.99, fits: ["gx-leu-dpp"], what: "Leupold DeltaPoint Pro", made: rail, mat: "Aluminium", src: ["rvDppXs"],
      blurb: "Leupold's one-piece mount that puts the DeltaPoint Pro on a Picatinny or Weaver rail." },
    { id: "rv-rail-acro", brand: "Aimpoint", name: "Acro Fixed Mount 22 mm (200666)", short: "Aimpoint Acro 22 mm mount", usd: 72, fits: ["po-acro"], what: "Aimpoint ACRO", made: rail, src: ["rvAcroMt"],
      blurb: "Aimpoint's fixed mount for the ACRO on a Picatinny or Weaver rail; it puts the optical axis 22 mm above the rail." },
    { id: "rv-rail-rm33", brand: "Trijicon", name: "RM33 low-profile Picatinny mount for the RMR", short: "Trijicon RM33 RMR rail mount", usd: 84.29, fits: ["po-rmr"], what: "Trijicon RMR", made: "Picatinny rails", mat: "Aluminium", src: ["rvRm33"],
      blurb: "Trijicon's low mount that puts an RMR on a Picatinny rail." }
  ].map(gsxRvMount);
})();
function gsxRvMounts() { return GSX_RV_MOUNTS; }
var GSX_RV_MOUNT_BY_ID = {};
GSX_RV_MOUNTS.forEach(function (m) { GSX_RV_MOUNT_BY_ID[m.id] = m; });

// ---- factory sights a revolver in the table ships with where the base app has none that match (the Sights slot,
// rep on XCe in hooks.py; listed on those revolvers only). The T.O.R.O.'s rear sight is the gutter its plate screws into.
var GSX_RV_SIGHTS = [
  { id: "rv-sight-toro", brand: "Taurus", name: "Factory blade front, top-strap gutter rear", price: 40,
    blurb: "The sights the Defender 856 T.O.R.O. ships with: a pinned black blade up front and a gutter down the top strap for the rear. The optic plate screws into the gutter, so the irons do not line up with the dot.",
    specs: [["Front", "Pinned black blade"], ["Rear", "Gutter in the top strap (fixed)"]],
    p: { front: "ramp", rear: "fixed", outline: !1, gsxRvOnly: ["taurus-856-defender"], src: ["rvHgToro"] } }
];
function gsxRvSights() { return GSX_RV_SIGHTS; }
GSX_FIT_LO["taurus-856-defender"] = Object.assign({}, GSX_FIT_LO["taurus-856-defender"] || {}, { sights: "rv-sight-toro" });

// ---- mounting systems. style: how the assembler draws the mount (plate on the top strap, rail along the barrel, rail
// on the top strap); anyRear: the mount does not stand in for the rear sight, so a fixed rear sight does not stop it
var GSX_RV_RAILS = ["rv-rail-venom", "rv-rail-ff3", "rv-rail-dpp", "rv-rail-acro", "rv-rail-rm33"];
var GSX_RV_WEAVER = ["rv-rail-venom", "rv-rail-ff3", "rv-rail-dpp", "rv-rail-acro"]; // makers say Weaver and Picatinny (the RM33: Picatinny)
var GSX_RV_SYS = {
  sw: { label: "S&W and EGW rear-sight mounts", style: "plate", src: "rvSswMounts", srcs: ["rvSswMounts", "rvEgwSwRmr"],
    mounts: ["rv-sw-acro", "rv-sw-dpp", "rv-sw-rmr", "rv-egw-sw-rmr", "rv-egw-sw-k", "rv-egw-sw-doc"],
    noteL: "S&W's Revolver Red Dot Direct Mounts (cut for the ACRO, DeltaPoint Pro or RMR) and EGW's S&W mounts (RMR, Holosun K / Shield RMSc / DeltaPoint Pro, and Docter footprints) each take the adjustable rear sight's place on K, L, N and X frames. Only optics one of them carries are listed.",
    noteS: "Only optics an S&W or EGW mount carries are listed. The mount takes the rear sight's place.",
    needs: "On the {g} (an S&W {f}-frame), an optic sits on a mount that takes the adjustable rear sight's place.",
    mountL: "Each mount names its maker and the optics it carries, and takes the adjustable rear sight's place. EGW says its mounts need an S&W that is factory drilled and tapped." },
  "colt-py": { label: "Colt's Python optics plate", style: "plate", src: "rvColtPlate", srcs: ["rvColtPlate", "rvGunsColt", "rvEgwColtRmr"],
    mounts: ["rv-colt-pa"],
    noteL: "Colt's Python / Anaconda RMSc plate (Shield RMSc and Holosun 507K footprints) takes the rear sight's place, held by its screw hole. EGW's Colt mounts fit a Python only if a second screw hole is drilled and tapped in the top strap, so they are not listed. Only optics Colt's plate carries are listed.",
    noteS: "Only optics Colt's plate carries are listed. The plate takes the rear sight's place.",
    needs: "On the {g}, an optic sits on Colt's plate in place of the rear sight.",
    mountL: "Colt's plate takes the rear sight's place, held by the rear sight's screw hole." },
  "colt-ana": { label: "Colt's plate and EGW's Anaconda mounts", style: "plate", src: "rvColtPlate", srcs: ["rvColtPlate", "rvGunsColt", "rvEgwColtRmr"],
    mounts: ["rv-colt-pa", "rv-egw-colt-rmr", "rv-egw-colt-doc"],
    noteL: "Colt's Python / Anaconda RMSc plate (Shield RMSc and Holosun 507K footprints) and EGW's mounts for the 2020-and-newer Anaconda (RMR and Docter footprints) each take the adjustable rear sight's place. Only optics one of them carries are listed.",
    noteS: "Only optics a Colt or EGW mount carries are listed. The mount takes the rear sight's place.",
    needs: "On the {g}, an optic sits on a plate or mount that takes the adjustable rear sight's place.",
    mountL: "Each plate or mount names its maker and the optics it carries, and takes the adjustable rear sight's place." },
  "colt-kct": { label: "Colt's King Cobra optics plate", style: "plate", src: "rvColtKcPlate", srcs: ["rvColtKcPlate", "rvGunsColt"],
    mounts: ["rv-colt-kc"],
    noteL: "Colt's King Cobra RMSc plate (Shield RMSc and Holosun 507K footprints) is made for the King Cobra Target and takes its adjustable rear sight's place. Only optics it carries are listed.",
    noteS: "Only optics Colt's plate carries are listed. The plate takes the rear sight's place.",
    needs: "On the {g}, an optic sits on Colt's plate in place of the adjustable rear sight.",
    mountL: "Colt's plate takes the adjustable rear sight's place, held by its screw hole." },
  rg: { label: "EGW's Ruger rear-sight mounts", style: "plate", src: "rvEgwRgRmr", srcs: ["rvEgwRgRmr", "rvEgwRgK", "rvEgwRgDoc"],
    mounts: ["rv-egw-rg-rmr", "rv-egw-rg-k", "rv-egw-rg-doc"],
    noteL: "EGW's Ruger revolver mounts (RMR, Holosun K / Shield RMSc / DeltaPoint Pro, and Docter footprints) take the adjustable rear sight's place on the Blackhawk, Super Blackhawk, Super Wrangler, Redhawk, GP100 with an adjustable rear sight, GP100 Match Champion, Security Six and Single Six. Only optics one of them carries are listed.",
    noteS: "Only optics an EGW mount carries are listed. The mount takes the rear sight's place.",
    needs: "On the {g}, an optic sits on an EGW mount that takes the adjustable rear sight's place.",
    mountL: "Each mount names the optics it carries and takes the adjustable rear sight's place." },
  toro: { label: "Taurus T.O.R.O. optic plate (comes with the revolver)", style: "plate", anyRear: 1, src: "rvToro", srcs: ["rvToro", "rvHgToro", "rvLgToro", "rvArToro"],
    mounts: ["rv-tau-toro"],
    noteL: "Taurus's T.O.R.O. (Taurus Optic Ready Option) revolvers come with an optic plate on the Holosun K footprint, screwed into the gutter in the top strap that serves as the rear sight; Lucky Gunner adds the Shield RMSc footprint. The plate comes off to use the iron sights, which do not line up with the dot. Only optics that fit it are listed.",
    noteS: "Only optics that fit Taurus's T.O.R.O. plate are listed. The plate comes with the revolver.",
    needs: "The {g} comes with Taurus's T.O.R.O. optic plate screwed into its top-strap gutter, and the {o} mounts on it.",
    mountL: "The plate comes with the revolver, screwed to the top strap.",
    caveat: { ids: ["gx-holo-407k", "gx-holo-507k", "po-eps", "gx-holo-scs-carry"], txt: "Lucky Gunner found a Holosun ran out of elevation adjustment before it zeroed on this revolver, and Taurus was working on a fix.", src: "rvLgToro" } },
  rail: { label: "Factory Picatinny rail on the barrel", style: "barrel", anyRear: 1, keepRear: 1, src: "rvArRh", railOn: "the factory Picatinny rail on top of the barrel",
    mounts: GSX_RV_RAILS,
    noteL: "The {g} has a Picatinny rail on top of its barrel. An optic clamps on with a rail mount made for it: the Vortex Venom's comes in its box, Burris sells the FastFire 3 with one, and Leupold, Aimpoint and Trijicon sell mounts for the DeltaPoint Pro, ACRO and RMR. Only optics with such a mount are listed.",
    noteS: "Only optics with a rail mount from their maker are listed. The rail comes with the revolver.",
    needs: "The {g}'s Picatinny rail takes the {o} on a rail mount made for it.",
    mountL: "Each mount clamps to the revolver's rail and names the optic it carries." },
  bfr: { label: "Magnum Research's one-piece scope base (in the box)", style: "strap", src: "rvArBfr", srcs: ["rvArBfr", "rvGunsBfr", "rvPaBfr"], railOn: "Magnum Research's scope base, which takes the rear sight's place",
    mounts: GSX_RV_WEAVER,
    noteL: "The BFR ships with Magnum Research's one-piece aluminium scope base, Weaver style, which takes the rear sight's place (American Rifleman; retailers' listings). An optic clamps on with a mount made for Weaver rails: the Vortex Venom's comes in its box, Burris sells the FastFire 3 with one, and Leupold and Aimpoint sell mounts for the DeltaPoint Pro and ACRO. Only optics with such a mount are listed.",
    noteS: "Only optics with a Weaver rail mount from their maker are listed. The scope base comes with the revolver.",
    needs: "The {g}'s scope base, which comes with it, takes the rear sight's place and carries the {o} on a rail mount made for it.",
    mountL: "Each mount clamps to the BFR's scope base and names the optic it carries." }
};

// ---- the revolvers: system, the frame each opens on (a different frame is no longer this gun), S&W frame letter,
// and the page for the gun's own rail where it differs from the system's
var GSX_RV_GUNS = {};
(function () {
  var add = function (sys, fr, ids, extra) { ids.forEach(function (id) { GSX_RV_GUNS[id] = Object.assign({ sys: sys, fr: "rv-frame-" + fr }, extra || {}); }); };
  ["686-plus-4", "686-6-inch", "686-plus-3-inch", "586-4-inch", "586-6-inch", "model-686-4-inch", "686-plus-4-inch", "686-deluxe"].forEach(function (k) { add("sw", "medium", ["smith-wesson-" + k], { f: "L" }); });
  add("sw", "medium", ["smith-wesson-686-plus-mountain-gun"], { f: "L", src: "rvRvgMtn" });
  add("sw", "medium", ["smith-wesson-model-66", "smith-wesson-model-19-classic"], { f: "K" });
  add("sw", "large", ["smith-wesson-model-29-classic-6-5-blue"], { f: "N" });
  add("sw", "medium", ["smith-wesson-model-27", "smith-wesson-model-29-classic-4-inch", "smith-wesson-model-629-5-inch"], { f: "N" });
  add("sw", "small", ["smith-wesson-model-500"], { f: "X" });
  add("colt-py", "medium", ["colt-python-4-25", "colt-python-6-inch"]);
  add("colt-ana", "large", ["colt-anaconda-44-magnum", "colt-anaconda-45-colt-6"]);
  add("colt-kct", "medium", ["colt-king-cobra-target"]);
  add("rg", "medium", ["ruger-gp100-1705", "ruger-gp100-357-magnum-6-inch"]);
  add("rg", "large", ["ruger-redhawk-5060-357", "ruger-redhawk-5050-45", "ruger-redhawk"]);
  add("rg", "sa", ["ruger-super-wrangler", "ruger-blackhawk", "ruger-super-blackhawk", "ruger-single-six"]);
  add("toro", "medium", ["taurus-856-defender"]);
  add("rail", "medium", ["taurus-raging-hunter-357"], { src: "rvArRh" });
  add("rail", "large", ["taurus-raging-hunter-44-magnum"], { src: "rvArRh" });
  add("rail", "medium", ["chiappa-rhino-60ds"], { src: "rvGaRhino", srcs: ["rvGaRhino", "rvAhRhino"] });
  add("bfr", "sa", ["magnum-research-bfr"]);
})();
// ---- revolvers with no documented way to carry an optic: why, with the pages it rests on
var GSX_RV_NONE_TXT = {
  swFrame: { txt: "S&W's Revolver Red Dot Direct Mounts fit K, L, N and X-frame revolvers built after 1993 with an adjustable rear sight, and EGW lists its S&W mounts for the same frames; neither lists the {g}.", src: ["rvSswMounts", "rvEgwSwRmr"] },
  sw10: { txt: "The Model 10 Classic's rear sight is a slot in the frame, and S&W's and EGW's revolver mounts take the place of an adjustable rear sight, so none is listed for it.", src: ["rvSw10", "rvSswMounts"] },
  rgEgw: { txt: "EGW's Ruger revolver mounts list the Blackhawk, Super Blackhawk, Super Wrangler, Redhawk, GP100 with an adjustable rear sight, GP100 Match Champion, Security Six and Single Six, not the {g}.", src: ["rvEgwRgRmr"] },
  rgSrh: { label: "Integral scope mounts (scope rings in the box)", txt: "Ruger machines integral mounts into the Super Redhawk's barrel rib for the scope rings that come with it, so it is made to carry a scope. EGW's revolver mounts do not fit the Super Redhawk, and none of the pistol red dots listed here has a mount for Ruger's rings.", src: ["rvRugerSrh", "rvEgwRgRmr"] },
  rgSrhA: { txt: "EGW's Ruger revolver mounts do not fit the Super Redhawk, so none is listed for the {g}.", src: ["rvEgwRgRmr"] },
  coltKc3: { txt: "Colt's King Cobra plate is made for the King Cobra Target. This King Cobra's rear sight is a fixed trough machined into the top strap, so there is no rear sight for a plate to take the place of.", src: ["rvColtKcPlate", "rvSiKingCobra"] },
  colt: { txt: "Colt's optics plates are made for the Python, Anaconda and King Cobra Target; none is listed for the {g}.", src: ["rvGunsColt"] },
  tauToro: { txt: "Taurus's T.O.R.O. versions of the 856 and 605 come with an optic plate on the top strap for Holosun K footprint optics; this version has none.", src: ["rvToro"] },
  rhino200: { txt: "The 2-inch Rhino 200DS has fixed sights and no rail. Chiappa's 6-inch Rhino 60DS carries a Picatinny rail on top of its barrel.", src: ["rvSiRhino200", "rvGaRhino"] },
  none: { txt: "No factory optic mount, and no mount whose maker lists the {g}, was found.", src: [] }
};
var GSX_RV_NONE = {};
(function () {
  var add = function (k, fr, ids) { ids.forEach(function (id) { GSX_RV_NONE[id] = { k: k, fr: "rv-frame-" + fr }; }); };
  // the 642 opens on the enclosed-hammer frame, as it ships (its factory parts are in real_home_builds.js)
  add("swFrame", "small-enc", ["smith-wesson-642-no-lock"]);
  add("swFrame", "small", ["smith-wesson-model-442"]);
  add("swFrame", "medium", ["smith-wesson-bodyguard-38-2-0", "smith-wesson-model-60", "smith-wesson-model-637"]);
  add("swFrame", "large", ["smith-wesson-governor"]);
  add("sw10", "medium", ["smith-wesson-model-10-classic"]);
  add("rgEgw", "small", ["ruger-sp101-5771", "ruger-lcr-5401"]);
  add("rgEgw", "medium", ["ruger-sp101-357-magnum", "ruger-lcrx"]);
  add("rgEgw", "sa", ["ruger-wrangler", "ruger-new-vaquero"]);
  add("rgSrh", "large", ["ruger-super-redhawk-5501", "ruger-super-redhawk-5505-454-casull"]);
  add("rgSrhA", "large", ["ruger-super-redhawk-alaskan"]);
  add("coltKc3", "medium", ["colt-king-cobra-3"]);
  add("colt", "medium", ["colt-cobra", "colt-detective-special"]);
  add("colt", "sa", ["colt-single-action-army-45-colt", "colt-cowboy-single-action-army"]);
  add("tauToro", "small", ["taurus-856", "taurus-856-ultra-lite", "taurus-605"]);
  add("none", "small", ["taurus-judge-3-stainless", "taurus-judge-public-defender-2", "taurus-judge-magnum-6-5", "kimber-k6s-stainless"]);
  add("none", "medium", ["taurus-raging-bull", "kimber-k6s-2-inch", "charter-arms-undercover", "charter-arms-bulldog", "charter-arms-pathfinder", "charter-arms-mag-pug"]);
  add("none", "large", ["taurus-tracker-992"]);
  add("none", "sa", ["north-american-arms-black-widow", "north-american-arms-mini-revolver", "north-american-arms-sidewinder", "heritage-rough-rider"]);
  add("rhino200", "medium", ["chiappa-rhino-200ds"]);
})();
var GSX_RV_NONE_LABEL = "No optic mount is listed for this model";

// ---- lookups
function gsxRvOpt(id) { try { return aie && aie.optic ? aie.optic[id] || null : null; } catch (e) { return null; } }
function gsxRvKo(b, slot) { try { return typeof Tc === "function" ? Tc(b, slot) || null : null; } catch (e) { return null; } }
function gsxRvName(id) {
  try { var f = typeof cr === "function" ? cr(id) : null; if (f) return String(f.model || f.name || id).replace(/^Model (\d)/, "Model $1"); } catch (e) {}
  return id;
}
// The fit record for a build: a catalog revolver in the table, still on the frame it opens with.
function gsxRvFitFor(b) {
  try {
    if (!b || b.platform !== "revolver" || !b.firearmId) return null;
    var id = b.firearmId, g = GSX_RV_GUNS[id], n = GSX_RV_NONE[id], fr = b.picks && b.picks.frame;
    if (g) {
      if (fr && g.fr && fr !== g.fr) return null;
      var sys = GSX_RV_SYS[g.sys]; if (!sys) return null;
      return { gun: { name: gsxRvName(id), sys: g.sys, f: g.f || "", src: g.src || sys.src, srcs: g.srcs || (g.src ? [g.src].concat(sys.srcs || []) : sys.srcs || [sys.src]) }, sys: sys, id: id };
    }
    if (n) {
      if (fr && n.fr && fr !== n.fr) return null;
      var t = GSX_RV_NONE_TXT[n.k] || GSX_RV_NONE_TXT.none;
      return { gun: { name: gsxRvName(id) }, none: { label: t.label || GSX_RV_NONE_LABEL, txt: t.txt, src: t.src || [] }, id: id };
    }
  } catch (e) {}
  return null;
}
function gsxRvT(t, fit, o) { return gsxFitT(t, fit, o).replace(/\{f\}/g, fit && fit.gun.f ? fit.gun.f : ""); }
// How an optic goes on this revolver: the mounts in its system that carry it (the one that comes with the revolver
// first, then the one in the optic's box, then the rest in the table's order)
function gsxRvOptic(fit, opt) {
  if (!fit || fit.none || !opt) return { how: "none", mounts: [] };
  var ms = fit.sys.mounts.map(function (id) { return GSX_RV_MOUNT_BY_ID[id]; }).filter(function (m) { return m && m.p.fits.indexOf(opt.id) >= 0; });
  ms.sort(function (a, b) { return gsxFitBoxRank(a) - gsxFitBoxRank(b); });
  if (!ms.length) return { how: "none", mounts: [] };
  return { how: ms[0].p.gsxGunBox ? "direct" : ms[0].p.gsxInBox ? "inbox" : "mount", mounts: ms };
}
function gsxRvSrcLinks(keys) {
  var ks = (keys || []).filter(function (k) { return GSX_FIT_SRC[k]; });
  if (!ks.length) return null;
  var kids = [" ("];
  ks.forEach(function (k, i) { var s = GSX_FIT_SRC[k]; if (i) kids.push(", "); kids.push(gsxH("a", { key: k, href: s.url, target: "_blank", rel: "noopener noreferrer", className: "underline underline-offset-2" }, s.publisher)); });
  kids.push(")");
  return gsxH.apply(null, ["span", null].concat(kids));
}

// ---- the base rule (die, asked first for the optic and Optic mount slots): undefined keeps the base app's own rule
function gsxRvBlocked(t, e, r) {
  try {
    var fit = gsxRvFitFor(t);
    if (!fit) {
      if (e === "opticMount" && r && r.p && r.p.gsxRv) return "Made for " + r.p.made;
      return void 0;
    }
    if (fit.none) return fit.none.label;
    if (e === "opticMount") {
      if (!r || !r.p || !r.p.gsxRv) return "A generic stand-in: this revolver takes the mounts its makers list for it";
      if (fit.sys.mounts.indexOf(r.id) < 0) return "Made for " + r.p.made;
      return fit.sys.anyRear ? null : void 0;
    }
    if (gsxRvOptic(fit, r).how === "none") return "None of the mounts listed for this revolver carries it";
    return fit.sys.anyRear ? null : void 0;
  } catch (x) { return void 0; }
}
// the assembler: an optic and mount are drawn on a fixed-sight revolver whose mount does not stand in for the rear
// sight (the T.O.R.O. plate, a factory rail), and a table mount is drawn in its system's style
function gsxRvAnyRear(t) { var f = gsxRvFitFor(t); return !!(f && f.sys && f.sys.anyRear && t.picks && (t.picks.optic || t.picks.opticMount)); }
// a mount on a barrel rail leaves the rear sight on the frame (the Raging Hunter's and Rhino's own sights)
function gsxRvKeepRear(t, T) { if (!T || !T.p || !T.p.gsxRv) return false; var f = gsxRvFitFor(t); return !!(f && f.sys && f.sys.keepRear); }
function gsxRvStyle(t, T) { if (!T || !T.p || !T.p.gsxRv) return ""; var f = gsxRvFitFor(t); return f && f.sys ? f.sys.style : ""; }

// ---- verdicts (from gsxFitGu, the hook on the base app's gu)
function gsxRvGu(def, build, slot, opt) {
  if (!slot || !opt || !build || (slot.id !== "optic" && slot.id !== "opticMount")) return null;
  var fit = gsxRvFitFor(build);
  if (!fit || fit.none) return null; // the base app's verdicts; gsxRvBlocked gives a gun with no mount its reason
  var cur = build.picks && build.picks[slot.id] === opt.id;
  if (slot.id === "opticMount") {
    var pp = opt.p || {};
    if (!pp.gsxRv) return null;
    var srcR = pp.src.map(function (k, i) { return { code: "gsx.fit.src", text: (pp.srcT && pp.srcT[i]) || (gsxFitKind(k) === "retailer" ? "A retailer's page for this mount (the maker's own page was not checked)." : gsxFitKind(k) === "other" ? "A published report on this mount." : "The maker's page for this mount."), source: gsxFitSrcOf(k) }; });
    if (fit.sys.mounts.indexOf(opt.id) < 0) return gsxFitV("INCOMPATIBLE", [{ code: "gsx.fit.incompatible", text: "Made for " + pp.made + "." }].concat(srcR));
    var o = build.picks.optic ? gsxRvKo(build, "optic") : null;
    var fitsNames = pp.fits.map(function (id) { var x = gsxRvOpt(id); return x ? gsxFitName(x) : null; }).filter(Boolean);
    if (!o) return gsxFitV("INCOMPATIBLE", [{ code: "gsx.fit.incompatible", text: "Carries the " + gsxFitList(fitsNames) + ". This build has no optic yet: pick one of them first." }].concat(srcR));
    if (pp.fits.indexOf(o.id) < 0) return gsxFitV("INCOMPATIBLE", [{ code: "gsx.fit.incompatible", text: "Made for the " + gsxFitList(fitsNames) + ", not the " + gsxFitName(o) + "." }].concat(srcR));
    return gsxFitV("CONFIRMED", [{ code: "gsx.fit.plate", text: (pp.gsxGunBox ? "Comes with the revolver. " : pp.gsxInBox ? "Comes in the box with the " + gsxFitName(o) + ". " : "") + "Made for the " + fit.gun.name + " and the " + gsxFitName(o) + "." }].concat(srcR), "Documented fit: made for this revolver and this optic", { how: "plate-ok" });
  }
  var blocked = cur ? null : def.blocked(build, "optic", opt);
  if (blocked) return null;
  var rr = gsxRvOptic(fit, opt);
  if (rr.how === "none") return gsxFitV("INCOMPATIBLE", [{ code: "gsx.fit.incompatible", text: "None of the mounts listed for the " + fit.gun.name + " carries the " + gsxFitName(opt) + ".", source: gsxFitSrcOf(fit.gun.src) }]);
  var reasons = [{ code: "gsx.fit.needs", text: gsxRvT(fit.sys.needs, fit, opt), source: gsxFitSrcOf(fit.gun.src) }];
  rr.mounts.forEach(function (m) { reasons.push({ code: "gsx.fit.plate", text: m.short + (m.p.gsxGunBox ? " (comes with the revolver)" : m.p.gsxInBox ? " (in the optic's box)" : m.p.usd ? " ($" + m.p.usd.toFixed(2) + ")" : "") + ": carries the " + m.p.what + ".", source: gsxFitSrcOf(m.p.src[0]) }); });
  var fpS = GSX_RV_FP_SRC[opt.id];
  if (fpS && rr.mounts.some(function (m) { return m.p.fits === GSX_RV_RMSC_K; })) reasons.push({ code: "gsx.fit.fp", text: "The " + gsxFitName(opt) + " uses the " + fpS[0] + " footprint.", source: gsxFitSrcOf(fpS[1]) });
  var cv = fit.sys.caveat;
  if (cv && cv.ids.indexOf(opt.id) >= 0) reasons.push({ code: "gsx.fit.note", text: cv.txt, source: gsxFitSrcOf(cv.src) });
  return gsxFitV("CONFIRMED", reasons, rr.how === "direct" ? "Documented fit: on the revolver's own optic plate" : rr.how === "inbox" ? "Documented fit: the mount comes in the optic's box" : "Documented fit with a mount",
    { how: rr.how === "direct" ? "gunplate" : rr.how === "inbox" ? "inbox" : "mount", plates: rr.mounts.map(function (m) { return m.id; }) });
}

// ---- lists: hidden options, order, whether the Optic mount slot is listed or pinned, notes
function gsxRvHide(build, slot, opt) {
  try {
    // factory sights made for one revolver (GSX_RV_SIGHTS) are listed on that revolver only
    if (slot && opt && slot.id === "sights") return !!(opt.p && opt.p.gsxRvOnly && opt.p.gsxRvOnly.indexOf(build && build.firearmId) < 0);
    if (!slot || !opt || (slot.id !== "optic" && slot.id !== "opticMount")) return false;
    var fit = gsxRvFitFor(build);
    if (slot.id === "opticMount") {
      if (!fit) return !!(opt.p && opt.p.gsxRv); // another build: the base app's generic mounts only
      if (fit.none) return true;
      return !(opt.p && opt.p.gsxRv && fit.sys.mounts.indexOf(opt.id) >= 0);
    }
    if (!fit || fit.none) return false; // a gun with no mount: every optic listed, each marked with the reason
    return gsxRvOptic(fit, opt).how === "none";
  } catch (e) { return false; }
}
function gsxRvOrder(build, slot, list) {
  try {
    if (!slot || slot.id !== "optic" || !list || list.length < 2) return list;
    var fit = gsxRvFitFor(build); if (!fit || fit.none) return list;
    var rank = function (o) { var h = gsxRvOptic(fit, o).how; return h === "direct" ? 0 : h === "inbox" ? 1 : h === "mount" ? 2 : 3; };
    return list.map(function (o, i) { return { o: o, i: i, r: rank(o) }; }).sort(function (a, b) { return a.r - b.r || a.i - b.i; }).map(function (x) { return x.o; });
  } catch (e) { return list; }
}
function gsxRvShown(def, slot, mode) {
  try {
    if (!slot || slot.id !== "opticMount") return true;
    var b = ue.getState().build, fit = gsxRvFitFor(b);
    if (!fit) return true;
    if (fit.none) return false;
    return mode === "pin" ? !!(b.picks && b.picks.opticMount) : true;
  } catch (e) { return true; }
}
function gsxRvNote(slot, kind, st) {
  try {
    if (!slot || (slot.id !== "optic" && slot.id !== "opticMount")) return null;
    var fit = gsxRvFitFor(st.build); if (!fit) return null;
    var cls = kind === 1 ? "px-4 pt-2 text-xs leading-relaxed text-fog-500" : kind === 2 ? "mt-0.5 text-xs leading-relaxed text-fog-400" : "px-1 pb-1 text-xs leading-relaxed text-fog-500";
    if (fit.none) return slot.id === "optic" ? gsxH("p", { className: cls }, gsxRvT(fit.none.txt, fit), kind === 1 ? null : gsxRvSrcLinks(fit.none.src)) : null;
    if (slot.id === "opticMount") return gsxH("p", { className: cls }, kind === 1 ? "Each mount names its maker and the optics it carries. The one your optic needs is fitted for you." : gsxRvT(fit.sys.mountL, fit));
    if (kind === 1) return gsxH("p", { className: cls }, gsxRvT(fit.sys.noteS, fit));
    return gsxH("p", { className: cls }, gsxRvT(fit.sys.noteL, fit), gsxRvSrcLinks(fit.gun.srcs));
  } catch (e) { return null; }
}
// the mounting panel (gsxSystemFor / GsxPlates): the revolver's own system and the mounts that carry the optic
function gsxRvSysFor(def, fa) {
  try {
    var b = ue.getState().build;
    if (!fa || !b || b.firearmId !== fa.id) return null;
    var fit = gsxRvFitFor(b); if (!fit) return null;
    if (fit.none) return { sys: null, label: fit.none.label, none: true, noneTxt: gsxRvT(fit.none.txt, fit), noneSrc: fit.none.src.length ? GSX_FIT_SRC[fit.none.src[0]] || null : null };
    return { sys: null, rv: 1, label: fit.sys.label };
  } catch (e) { return null; }
}
function gsxRvPlates(o, sys) {
  try {
    gsxFitInit();
    var b = ue.getState().build, fit = gsxRvFitFor(b), opt = b && b.picks && b.picks.optic ? gsxRvKo(b, "optic") : null;
    if (!fit || fit.none || !opt) return null;
    var rr = gsxRvOptic(fit, opt);
    var rows = rr.mounts.map(function (m) {
      return { id: m.id, m: m.brand, n: m.name, sys: m.p.gsxGunBox ? "Comes with the revolver" : m.p.gsxInBox ? "In the optic's box" : "Sold separately", mat: m.p.mat || null, oz: null, usd: m.p.usd, note: "For " + m.p.made + ". Carries the " + m.p.what + ".", s: "fit:" + m.p.src[0] };
    });
    return gsxH("div", null,
      gsxH("p", { className: "gsx-d", style: { marginBottom: "6px" } }, rows.length ? rows.length + (rows.length === 1 ? " mount carries" : " mounts carry") + " the " + gsxFitName(opt) + " on the " + fit.gun.name + "." : "No mount listed for the " + fit.gun.name + " carries the " + gsxFitName(opt) + "."),
      rows.length ? gsxH("div", { className: "gsx-grid2" }, rows.map(function (m, i) { return gsxH(GsxPlate, { key: m.id, m: m, cur: i === 0 }); })) : null);
  } catch (e) { return null; }
}

// ---- reconcile (hookpost on E0t): the mount follows the optic. The base rule (with gsxRvBlocked) has already taken
// off what does not fit this revolver.
function gsxRvReconcile(res, before) {
  try {
    var b = res && res.build; if (!b || !b.picks || !res.changes) return null;
    var picks = b.picks, fit = gsxRvFitFor(b), mount = picks.opticMount ? gsxRvKo(b, "opticMount") : null;
    if (!fit) {
      if (mount && mount.p && mount.p.gsxRv) { picks.opticMount = null; res.changes.push(gsxFitName(mount) + " removed: it is made for " + mount.p.made + "."); }
      return null;
    }
    if (fit.none) return null;
    var opt = picks.optic ? gsxRvKo(b, "optic") : null;
    if (!opt) {
      if (mount) { picks.opticMount = null; res.changes.push(gsxFitName(mount) + " removed: there is no optic for it to carry."); }
      return null;
    }
    var r = gsxRvOptic(fit, opt);
    if (r.how === "none") {
      picks.optic = null; picks.opticMount = null;
      res.changes.push(gsxFitName(opt) + " removed: none of the mounts listed for the " + fit.gun.name + " carries it.");
      return null;
    }
    if (mount && r.mounts.some(function (m) { return m.id === mount.id; })) return null;
    var nm = r.mounts[0];
    picks.opticMount = nm.id;
    res.changes.push(mount
      ? gsxFitName(mount) + " swapped for the " + gsxFitName(nm) + ": the " + gsxFitName(opt) + " needs a mount made for it."
      : "Optic mount fitted: the " + gsxFitName(nm) + (nm.p.gsxGunBox ? ", which comes with the revolver" : nm.p.gsxInBox ? ", which comes in the optic's box" : "") + ".");
  } catch (e) {}
  return null;
}
// ---- assemble (hookpost on P0t): the drawn mount is named after the one on the build (its text says which factory
// rail or base it clamps to), and a note where a reviewer found a zero problem
function gsxRvAssemble(res, t) {
  try {
    if (!res || !res.parts || !t || !t.picks || !t.picks.opticMount) return null;
    var m = gsxRvKo(t, "opticMount"); if (!m || !m.p || !m.p.gsxRv) return null;
    var fit = gsxRvFitFor(t); if (!fit || fit.none) return null;
    var part = res.parts.find(function (p) { return p.key === "optic-rail"; });
    if (part) { part.name = m.short || m.name; part.blurb = fit.sys.railOn ? m.blurb + " On this revolver it clamps to " + fit.sys.railOn + "." : m.blurb; }
    var o = t.picks.optic ? gsxRvKo(t, "optic") : null, cv = fit.sys.caveat;
    if (o && cv && cv.ids.indexOf(o.id) >= 0 && res.notes) res.notes.push({ level: "info", text: cv.txt });
  } catch (e) {}
  return null;
}

try { if (typeof navigator !== "undefined" && navigator.webdriver) window.__gsxRv = { guns: GSX_RV_GUNS, none: GSX_RV_NONE, sys: GSX_RV_SYS, mounts: GSX_RV_MOUNTS, fitFor: gsxRvFitFor, optic: function (b, id) { var f = gsxRvFitFor(b), r = gsxRvOptic(f, gsxRvOpt(id)); return { how: r.how, mounts: r.mounts.map(function (m) { return m.id; }) }; }, blocked: gsxRvBlocked, hide: gsxRvHide }; } catch (e) {}
