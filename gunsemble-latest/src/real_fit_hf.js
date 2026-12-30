// ---------- optic fit on the hammer-fired platform (2026-12-20, Dominic: every firearm gets only the optics that fit
// it, with the plates each one needs, researched maker by maker).
// The base hammer-fired pistol has one optics-ready slide (hf-sl-optic, a generic RMR cut) that takes any of the 26
// pistol optics. A gun in this table opens on that slide when its maker cuts it for optics, gets an Optic plate slot
// (rep on j8e in hooks.py) with the plates its maker lists, and lists only the optics one of them carries; the other
// hammer-fired pistols open on a slide with no cut and a note on why (GSX_FIT_NONE).
// The tables use real_fit.js's machinery (GSX_FIT_SRC, gsxFitPlate, GSX_FIT_SYS with hammer: 1, GSX_FIT_GUNS,
// GSX_FIT_LO); the plate follows the optic (gsxFitReconcileHf, hookpost on ybt) and is drawn under it
// (gsxFitAssembleHf, hookpost on wbt).

// ---- sources (read 12-20)
(function () {
  var D = "2026-12-20";
  var M = function (u, pub, t) { return gsxFitS(u, pub, "manufacturer", t, D); };
  var O = function (u, pub, t) { return gsxFitS(u, pub, "other", t, D); };
  var b90 = "for the 92X Centurion, 92GTS, 92X Compact, M9A4 Centurion, 92X RDO Full Size, M9A4, M9A4 Compact, 92X Performance and 92XI; two plate-to-slide screws";
  Object.assign(GSX_FIT_SRC, {
    berP90Trij: M("https://www.beretta.com/en-us/product/beretta-90-series-rdo-plate--trijicon-pattern-EUS03052", "Beretta", "90 Series Red Dot Optic Plate Kit, Trijicon footprint (EUS03052, $69.00): " + b90),
    berP90Leu: M("https://www.beretta.com/en-us/product/beretta-90-series-red-dot-optic-plate-kit--leupold-footprint-EUS03051", "Beretta", "90 Series Red Dot Optic Plate Kit, Leupold footprint (EUS03051, $69.00): " + b90),
    berP90Doc: M("https://www.beretta.com/en-us/product/beretta-90-series-red-dot-optic-plate-kit--burris-docter-vortex-footprint-EUS03050", "Beretta", "90 Series Red Dot Optic Plate Kit, Burris / Docter / Vortex footprint (EUS03050, $69.00): one plate for the 90 Series RDO pistols, " + b90),
    berP90Aim: M("https://www.beretta.com/en-us/product/beretta-90-series-red-dot-optic-plate-kit--acro-footprint-EUS03054", "Beretta", "90 Series Red Dot Optic Plate Kit, Acro footprint (EUS03054, $69.00): " + b90),
    gd92xRdo: O("https://gundigest.com/handguns/personal-defense/beretta-usa-releases-92x-rdo-pistol", "Gun Digest", "Beretta USA Releases 92X RDO Pistol (September 2021): the optics-cut slide comes with blanking covers that can be replaced with one of five mounting plates; Beretta's footprints: Aimpoint, Trijicon, Burris / Vortex / Docter, Leupold and C-More"),
    ber92xRdoC: M("https://beretta.com/en-us/beretta-92x-compact", "Beretta", "92X RDO Compact: a red-dot optic ready slide, with Vertec-configuration dovetail sights"),
    // CZ
    czS2Ser: M("https://www.czfirearms.com/en-us/products/pistols/cz-shadow-2-series", "CZ", "Shadow 2 series (US): Target 5\" and 6\", Shadow 2, Compact (\"Compact, Lightweight, Optics-Ready\"), Orange OR, OR (\"for the IPSC Production Optics Division\"), Carry (\"Optics-Ready\")"),
    czS2Or: M("https://www.czfirearms.com/en-us/products/pistols/cz-shadow-2-series/cz-shadow-2-or", "CZ", "CZ Shadow 2 OR: the Optics-Ready model mounts a red dot with a low, secure and precise fit"),
    czS2Oor: M("https://www.czfirearms.com/en-us/products/pistols/cz-shadow-2-series/cz-shadow-2-orange-or", "CZ", "CZ Shadow 2 Orange OR: an extremely low, durable interface for mounting compact red dot sights"),
    czS2C: M("https://www.czfirearms.com/en-us/products/pistols/cz-shadow-2-series/cz-shadow-2-compact", "CZ", "CZ Shadow 2 Compact: optics-ready, with a mounting interface compatible with the Shadow 2 OR models; 7075 aluminum frame, 30.7 oz"),
    czS2T5: M("https://www.czfirearms.com/en-us/products/pistols/cz-shadow-2-series/cz-shadow-2-target-5", "CZ", "CZ Shadow 2 Target 5\": a longer sight radius with a fully adjustable rear sight; no optic cut named"),
    arS2Or: O("https://www.americanrifleman.org/articles/2020/5/16/new-for-2020-cz-usa-shadow-2-or", "American Rifleman", "New for 2020: CZ-USA Shadow 2 OR (May 2020): a removable plate at the rear of the slide for red dots, with the serrated HAJO rear sight attached to it; removable fibre-optic front; 4.89\" barrel, 19 rounds, $1,549"),
    gaS2Or: O("https://www.gunsandammo.com/editorial/cz-shadow-2-or-review/378655", "Guns & Ammo", "CZ Shadow 2 OR review (July 2020): the rear slide cut takes optic-specific plates; the rear sight is fixed to the removable cover and comes off with it, so the irons cannot co-witness; plates for specific sights through CZ-USA's webstore; the review sample came with an RMR plate"),
    czpS2Rmr: gsxFitS("https://cz-parts.com/products/cz-shadow-2-optics-ready-plate-trijicon-rmr-footprint", "cz-parts.com", "retailer", "CZ Shadow 2 OR plate, Trijicon RMR footprint: original CZ part, steel, screws included, $70.00; for the Shadow 2 OR, Orange OR and Compact; names the Trijicon RMR and SRO, Holosun 407C, 507C and 508T, Swampfox Kingslayer", D),
    czpS2Dpp: gsxFitS("https://cz-parts.com/products/cz-shadow-2-optics-ready-plate-leupold-dpp-footprint", "cz-parts.com", "retailer", "CZ Shadow 2 OR plate, Leupold DPP footprint: original CZ part, steel, $70.00; for the Shadow 2 OR, Orange OR and Compact; names the Leupold DeltaPoint Pro, SIG ROMEO-X PRO, Vortex Defender-ST (not the ROMEO1PRO)", D),
    czpS2K: gsxFitS("https://cz-parts.com/products/cz-shadow-2-optics-ready-plate-shield-rmsc-footprint", "cz-parts.com", "retailer", "CZ Shadow 2 OR plate, Shield RMSc and Holosun K footprint: original CZ part, steel, $70.00; for the Shadow 2 OR, Orange OR and Compact; names the Shield RMSc, SIG Romeo Zero and Romeo-X, Osight SE, Vortex Defender-CCW, Holosun 407K, 507K, EPS, EPS Carry and SCS Carry", D),
    czpS2Acro: gsxFitS("https://cz-parts.com/products/cz-shadow-2-optics-ready-plate-aimpoint-acro-footprint", "cz-parts.com", "retailer", "CZ Shadow 2 OR plate, Aimpoint Acro footprint: original CZ part, steel, $70.00; for the Shadow 2 OR, Orange OR and Compact; names the Aimpoint ACRO C-1, C-2, P-1 and P-2 and the Steiner MPS", D),
    czpS2Doc: gsxFitS("https://cz-parts.com/products/cz-shadow-2-optics-ready-plate-vortex-venom-footprint", "cz-parts.com", "retailer", "CZ Shadow 2 OR plate, Docter footprint: original CZ part, steel, $70.00; for the Shadow 2 OR, Orange OR and Compact; names the Burris FastFire 2, 3 and 4 and the Vortex Venom (before 2024)", D),
    czpS2509: gsxFitS("https://cz-parts.com/products/cz-shadow-2-or-plate-holosun-509t-footprint", "cz-parts.com", "retailer", "CZ Shadow 2 OR plate, Holosun 509T footprint: original CZ part, steel, $105.00; for the Shadow 2 OR, Orange OR and Compact; names the Holosun 509T X2", D),
    czpS2Cov: gsxFitS("https://cz-parts.com/products/cz-shadow-2-or-cover-plate-with-rear-sight", "cz-parts.com", "retailer", "CZ Shadow 2 OR cover plate with rear sight: the original CZ cover for the optics-ready cut, with the factory height-adjustable rear sight; for the Shadow 2 OR, Orange OR and Compact; steel", D),
    eoCzS2: gsxFitS("https://www.eurooptic.com/cz-usa-shadow-2-optic-plate-rmr-1091142001", "EuroOptic", "retailer", "CZ-USA Shadow 2 Optic Plate RMR (1091142001) and DPP / Shield (1091142005): 7075 aluminum plates for the Shadow 2 Optics-Ready and Compact; both listed as no longer available", D),
    egwS2: M("https://egwguns.com/cz-shadow-2/", "EGW", "CZ Shadow 2 mounts and plates: OR plates 49267 (Docter, Venom, Viper, FastFire), 49375 (Holosun K and EPS, Shield RMSc, DeltaPoint Pro) and 49562 (RMR, SRO, 407C, 507C), $49.99, 7075 aluminum, factory OR cut only, no rear sight; rear-dovetail mounts for the standard Shadow 2 (49298, 49397, 49458, 49532) that take the rear sight's place, gunsmith installation recommended"),
    chS2Gdt: gsxFitS("https://www.midwestgunworks.com/page/mgwi/prod/cz-sdw2-rsh-gdt", "Midwest Gun Works", "retailer", "C&H Precision CZ Shadow 2 / Compact to RMR / Holosun 407C / 507C plate (CZ-SDW2-RSH-GDT): RMR footprint, a dovetail for GLOCK-compatible rear sights (no sight in the box), 6061 aluminum, $107.99", D),
    chS2Rsr: gsxFitS("https://freedomgorilla.com/products/cz-shadow-2-optics-ready-rmr-plate-w-zev-posts-and-built-in-rear-sight-cz-sdw2-rh-zev-rsr-st", "Freedom Gorilla", "retailer", "C&H Precision CZ Shadow 2 Optics Ready RMR plate with ZEV posts and a built-in rear sight (CZ-SDW2-RH-ZEV-RSR-ST): co-witnesses; Shadow 2 OR and Compact; Holosun 407C, 507C, 508T, Trijicon RMR; steel, $147.45", D),
    czNoct: M("https://www.czfirearms.com/news/cz-presents-the-new-cz-p-09-nocturne-series", "CZ", "CZ presents the new CZ P-09 Nocturne series (8/15/2024): an Optics-Ready interface compatible with Shield RMS and Holosun K-type red dot footprints, to mount optics directly on the slide"),
    gunsNoct: O("https://www.guns.com/news/2024/08/15/cz-goes-optics-ready-with-new-p-09-nocturne", "Guns.com", "CZ goes optics ready with new P-09 Nocturne (August 2024): a factory cut to a modified Shield RMSc (J-Point) footprint that takes Holosun K-series dots; the review's 507K co-witnessed with the dovetailed, suppressor-height sights; the P-09 series before it is not optics ready"),
    cz75Ser: M("https://www.czfirearms.com/en-us/products/pistols/cz-75-series", "CZ", "CZ 75 series (US): 17 models; the only one marked optics-ready is the CZ Custom A01-SD Optics-Ready"),
    czTs2: M("https://www.czfirearms.com/en-us/products/pistols/cz-ts-2-series/ts-2", "CZ", "CZ TS 2: durable fixed metal sights; no optic cut named"),
    czTs2o: M("https://www.czfirearms.com/en-us/products/pistols/cz-ts-2-series/ts-2-orange", "CZ", "CZ TS 2 Orange: an adjustable rear sight; no optic cut named"),
    // SIG SAUER (each model's spec table: Optic Ready, RX Footprint)
    sigP226L: M("https://www.sigsauer.com/p226-legion-full-size.html", "SIG SAUER", "P226 LEGION (226RM-9-LEGION and -SAO): Optic Ready: No; X-RAY day/night sights; 4.4\" barrel"),
    sigP226Mk25: M("https://www.sigsauer.com/p226-mk25-full-size.html", "SIG SAUER", "P226 MK25: Optic Ready: No; SIGLITE night sights; 4.4\" barrel"),
    sigP226N: M("https://www.sigsauer.com/p226-nitron-full-1.html", "SIG SAUER", "P226 NITRON (226RM-9-BSS, 226R-9-BSS, E26R-9-B): Optic Ready: No"),
    sigP226X5: M("https://www.sigsauer.com/p226-xfive-classic.html", "SIG SAUER", "P226-XFIVE (226X5-9-CL2-SAO and -10): Optic Ready: Yes, RX Footprint: PRO; X-Series SIG-LOC optic-ready slide, 5\" bull barrel; fibre-optic front, removable fully adjustable rear sight"),
    ssusaX5: O("https://www.ssusa.org/content/review-sig-sauer-p226-xfive", "Shooting Sports USA", "Review: SIG Sauer P226 XFive (May 2023): the adjustable Dawson-style rear sight plate can be removed for direct mounting of a ROMEO1PRO, ROMEO2 or any optic with the standard PRO footprint"),
    athX5L: O("https://athlonoutdoors.com/article/sig-sauer-p226-xfive-legion/", "Athlon Outdoors", "SIG Sauer P226 XFIVE Legion (October 2023): an optic cut for ROMEO1 PRO-footprint optics; the rear sight is on the cut's cover plate, so installing an optic removes it; SIG's suppressor-height XRAY3 rear backup sight ($79.99) restores a co-witness"),
    sigP229L: M("https://www.sigsauer.com/p229-legion-compact.html", "SIG SAUER", "P229 LEGION: 8 of 9 versions Optic Ready: Yes, RX Footprint: PRO (R2 with X-Ray sights; RXP with a ROMEO1PRO and XRAY3 suppressor-height sights); 229RM-9-LEGION-SAO: No; 3.9\" barrel"),
    sigP220L: M("https://www.sigsauer.com/p220-legion-45.html", "SIG SAUER", "P220 LEGION .45 (220RM-45-LEGION-R2, 220R-45-LEGION-SAO-R2): Optic Ready: Yes, RX Footprint: PRO; XRAY3 day/night sights; 4.4\" barrel"),
    sigP220N: M("https://www.sigsauer.com/p220-nitron-full-size.html", "SIG SAUER", "P220 NITRON (220R-45-BSS, -CA): Optic Ready: No; SIGLITE night sights"),
    sigP210T: M("https://www.sigsauer.com/p210-target.html", "SIG SAUER", "P210 TARGET (210A-9-TGT): Optic Ready: No; adjustable sights; 5\" barrel"),
    sigOrList: M("https://www.sigsauer.com/shop/9mm-pistols-with-optic-ready-feature", "SIG SAUER", "9mm pistols with the optic ready feature: the P226 and P229 among them are the P226 Legion (state compliant), P226 Elite, P229 Legion and P229 Elite"),
    // HK
    hkP30: M("https://hk-usa.com/product/p30/", "Heckler & Koch", "P30 (V1 LEM, V3 DA/SA, P30S): no optics-ready version listed; fixed open square notch rear sight with contrast points"),
    hkP30L: M("https://hk-usa.com/product/p30l/", "Heckler & Koch", "P30L (81001089 to 81001099): no optics-ready version listed; fixed open square notch rear sight with contrast points"),
    hkP30sk: M("https://hk-usa.com/product/p30sk/", "Heckler & Koch", "P30SK (81001105 to 81001110): no optics-ready version listed"),
    hkHk45: M("https://hk-usa.com/product/hk45/", "Heckler & Koch", "HK45 (81001113, 81001114): no optics-ready version listed; low-profile drift-adjustable 3-dot sights"),
    hkHk45c: M("https://hk-usa.com/product/hk45-compact/", "Heckler & Koch", "HK45 Compact (81001111, 81001112): no optics-ready version listed"),
    hkUspT: M("https://hk-usa.com/product/usp-tactical/", "Heckler & Koch", "USP Tactical: high-profile target sights with micrometer adjustment; no optic cut named"),
    hkUspC: M("https://hk-usa.com/product/usp-compact/", "Heckler & Koch", "USP Compact: no optic cut named"),
    hkP2000m: M("https://hk-usa.com/wp-content/uploads/2026/05/P2000-P2000SK-Operators-Manual-5.12.2026-FINAL.pdf", "Heckler & Koch", "P2000 / P2000SK operator's manual"),
    hkMk23m: M("https://hk-usa.com/wp-content/uploads/2023/09/Mark-23-Operators-Manual-5-26-21.pdf", "Heckler & Koch", "Mark 23 operator's manual"),
    // FN
    fnFnx45t: M("https://fnamerica.com/products/pistols/fnx-45-tactical/", "FN", "FNX-45 Tactical: slide cut and threaded for an optional red dot (not included); a sight mounting kit with plates and screws in the box, two mounting bases for several styles of red dot; raised 3-dot Trijicon night sights for suppressor use; 5.3\" barrel; one version (66-102271) with a Holosun 407C fitted"),
    tfbFnx: O("https://www.thefirearmblog.com/blog/tfb-review-red-dot-ready-fn-america-pistols-44820175", "The Firearm Blog", "TFB Review: Red Dot Ready FN America Pistols (April 2025): FN includes two red dot plates with the FNX-45 Tactical, one for the RMR footprint and one for the old Docter cut; a standard RMR or 507 lines up with the iron sights"),
    mgwFnxT: gsxFitS("https://midwestgunworks.com/page/mgwi/prod/67446-4", "Midwest Gun Works", "retailer", "FN FNX-45T Trijicon Mounting Kit (67446-4, FN America): Trijicon-footprint plate, two screws, Torx wrench; $56.00", "2026-12-20"),
    mgwFnxD: gsxFitS("https://midwestgunworks.com/page/mgwi/prod/67446-5", "Midwest Gun Works", "retailer", "FN FNX-45T Docter Mounting Kit (67446-5, FN America): Docter-footprint plate, two screws, Torx wrench; for the FNX-45 Tactical; $56.00", "2026-12-20"),
    aimFnx: M("https://www.aimpoint.com/products/acro-mount-plate-for-fnx-45-tactical/", "Aimpoint", "Acro Mount plate for FNX-45 Tactical (#200579): for Acro series sights on Optic Ready FNX-45 Tactical handguns; plate and screws; installation by a certified gunsmith recommended"),
    hsFnx: M("https://www.holosun.com/products/509plt-fnx45", "Holosun", "509PLT-FNX45: for the Holosun 509 series on FNX-45 Tactical optic-ready slides; steel; $47.05"),
    fnFnx45: M("https://fnamerica.com/products/pistols/fnx-45/", "FN", "FNX-45: fixed 3-dot sights (green tritium night sights available); no optic cut named"),
    fnHp: M("https://fnamerica.com/products/fn-high-power-series/fn-high-power/", "FN", "FN High Power: adjustable all-black iron sights; no optic cut named"),
    // Ruger Mark IV
    rgMk40107: M("https://ruger.com/products/markIV2245/specSheets/40107.html", "Ruger", "Mark IV 22/45 40107: receiver drilled and tapped for a Weaver- or Picatinny-style rail; fixed front, adjustable rear; 5.5\" bull barrel"),
    rgMk40179: M("https://www.ruger.com/products/markIV2245Tactical/specSheets/40179.html", "Ruger", "Mark IV 22/45 Tactical 40179: factory-installed Picatinny rail for optics; no iron sights; 3\" barrel threaded 1/2-28"),
    rgMkT: M("https://ruger.com/products/markIVTarget/models.html", "Ruger", "Mark IV Target: receiver drilled and tapped for Weaver- or Picatinny-style rails (standard models); scope bases sold separately"),
    rgMkH: M("https://www.ruger.com/products/markIVHunter/models.html", "Ruger", "Mark IV Hunter: receiver drilled and tapped for a Weaver- or Picatinny-style rail"),
    rgMkL: M("https://www.ruger.com/products/markIV2245Lite/specSheets/43956.html", "Ruger", "Mark IV 22/45 Lite 43956: factory-installed Picatinny rail for optics; fixed front, adjustable rear"),
    // the rest
    saSa35: M("https://www.springfield-armory.com/sa-35-series-handguns/sa-35-handguns/sa-35-9mm-handgun/", "Springfield Armory", "SA-35 9mm: white dot front, serrated tactical rack rear; none of the SA-35 versions listed is optics ready"),
    taPt92: M("https://www.taurususa.com/product/pistols/taurus-92/taurus-r-92-matte-black-9mm-luger-full-size-17-rds/", "Taurus", "Taurus 92 (1-920151-17): integrated front, drift-adjustable rear; no optic cut named"),
    arMustang: O("https://www.americanrifleman.org/content/colt-mustang-380-acp-the-pocket-size-1911", "American Rifleman", "Colt Mustang .380 ACP: The Pocket-Size 1911 (September 2021)"),
    bersa380: M("https://bersausa.com/product/thunder-380/", "Bersa", "Thunder 380: dovetail front sight, notched-bar dovetail rear; no optic cut named"),
    bersaThunder: M("https://bersausa.com/thunder/", "Bersa", "Thunder series: Thunder 22, 22 X, 380, 380 Plus, 380 X, 380 CC, 380 Combat Plus and Thunder Combat; none listed as optics ready"),
    gunsMcp35: O("https://www.guns.com/news/2022/09/29/want-an-optics-ready-hi-power-eaa-has-you-covered", "Guns.com", "Want an optics ready Hi-Power? EAA has you covered (September 2022): the Girsan MC P35 OPS slide is cut for the RMS / RMSc footprint, no plate needed"),
    iwiJer: M("https://iwi.us/firearms/jericho-941/", "IWI US", "Jericho 941: the optics-ready models are the F9 ORP (adjustable sights, RMR / DPP plates) and FS9 ORP (co-witness height sights, RMR / DPP plates); the line is succeeded by the Jericho Enhanced"),
    walPpks: M("https://waltherarms.com/legacy/ppk-s", "Walther", "PPK/S: nine versions (.380 ACP, .32 ACP, .22 LR), none optics ready"),
    walPpk: M("https://waltherarms.com/legacy/ppk/ppk-3-3-in-black-6rd-380-acp", "Walther", "PPK 3.3\" black, 6 rd .380 ACP: standard sights; Optic Plate Included: No")
  });
})();

// ---- plates for hammer-fired pistols (the platform's Optic plate slot)
var GSX_FIT_BER_90 = ["beretta-92x-centurion", "beretta-92x-compact", "beretta-92x-full-size", "beretta-92x-performance", "beretta-92xi", "beretta-m9a4-full-size", "beretta-m9a4-centurion"];
function gsxFitHfBerettaPlates() {
  var rmr = ["po-rmr", "gx-trij-sro", "po-rcr", "po-507c", "gx-holo-407c", "gx-holo-508t", "gx-swampfox-kingslayer"];
  var S = "Beretta 90 series optic-ready slide (92X RDO, 92X Performance, 92XI, 92GTS and M9A4 models)";
  var bp = function (o) { return gsxFitPlate(Object.assign({ brand: "Beretta", sys: ["ber-90"], guns: GSX_FIT_BER_90, slide: S, at: "Beretta", usd: 69 }, o)); };
  var noBox = " Sold separately: no plate comes with the pistol.";
  var tGd = "Gun Digest on the 92X RDO: the optics-cut slide comes with blanking covers, replaced by one of Beretta's five mounting plates.";
  return [
    bp({ id: "fit-ber90-trij", name: "90 Series red dot optic plate kit, Trijicon footprint (EUS03052)", short: "Beretta 90 Series Trijicon plate", fp: "rmr", fits: rmr,
      what: "RMR-footprint sights: Trijicon RMR (and SRO, RCR), Holosun 407C, 507C and 508T, Swampfox Kingslayer",
      blurb: "Beretta's own kit (EUS03052) for Trijicon-footprint sights on the optic-ready 92 and M9A4 slides, with two plate-to-slide screws. The sights here share the RMR's footprint." + noBox,
      src: ["berP90Trij", "gd92xRdo"], srcT: ["Beretta's page: EUS03052, $69.00, Trijicon footprint; it names the 92X Centurion, 92GTS, 92X Compact, M9A4 Centurion, 92X RDO Full Size, M9A4, M9A4 Compact, 92X Performance and 92XI.", tGd] }),
    bp({ id: "fit-ber90-leu", name: "90 Series red dot optic plate kit, Leupold footprint (EUS03051)", short: "Beretta 90 Series Leupold plate", fp: "dpp", fits: ["gx-leu-dpp", "gx-vortex-def-st", "gx-sig-romeox-pro"],
      what: "DeltaPoint Pro-footprint sights: Leupold DeltaPoint Pro, Vortex Defender-ST, SIG ROMEO-X PRO",
      blurb: "Beretta's own kit (EUS03051) for Leupold-footprint sights on the optic-ready 92 and M9A4 slides, with two plate-to-slide screws. The Vortex Defender-ST and SIG's ROMEO-X PRO have the DeltaPoint Pro footprint; SIG's ROMEO1PRO is left off (SIG: it does not fit every DeltaPoint Pro cut)." + noBox,
      src: ["berP90Leu", "sigRxp", "swFit"], srcT: ["Beretta's page: EUS03051, $69.00, Leupold footprint, for the same 92 and M9A4 models.", "SIG: the ROMEO-X PRO uses the DeltaPoint Pro footprint.", "S&W's optic fitment guide lists the Vortex Defender-ST with the DeltaPoint Pro footprint."] }),
    bp({ id: "fit-ber90-doc", name: "90 Series red dot optic plate kit, Burris / Docter / Vortex footprint (EUS03050)", short: "Beretta 90 Series Docter plate", fp: "docter", fits: ["gx-burris-ff3", "gx-vortex-venom"],
      what: "Docter-footprint sights: Burris FastFire 3, Vortex Venom",
      blurb: "Beretta's own kit (EUS03050) for Burris, Docter and Vortex Venom-footprint sights on the optic-ready 92 and M9A4 slides, with two plate-to-slide screws." + noBox,
      src: ["berP90Doc", "gd92xRdo"], srcT: ["Beretta's page: EUS03050, $69.00, Burris / Docter / Vortex footprint, for the same 92 and M9A4 models.", tGd] }),
    bp({ id: "fit-ber90-aim", name: "90 Series red dot optic plate kit, Acro footprint (EUS03054)", short: "Beretta 90 Series ACRO plate", fp: "acro", fits: ["po-acro"],
      what: "Aimpoint ACRO (P-1 and P-2, one footprint)",
      blurb: "Beretta's own kit (EUS03054) for the Aimpoint ACRO's footprint on the optic-ready 92 and M9A4 slides, with two plate-to-slide screws." + noBox,
      src: ["berP90Aim", "gd92xRdo"], srcT: ["Beretta's page: EUS03054, $69.00, Acro footprint, for the same 92 and M9A4 models.", tGd] })
  ];
}
// CZ (12-20). The Shadow 2 OR, Shadow 2 Orange OR and Shadow 2 Compact share one optics-ready interface (CZ: the
// Compact's is compatible with the OR models); its cover plate carries the rear sight (American Rifleman), so a plate
// without one leaves no iron sights (rearOnCover). CZ's own steel plates (CZUB, listed by cz-parts.com with each one's
// optics; CZ-USA's earlier aluminum RMR and DPP / Shield plates are listed as no longer available), EGW's three OR
// plates and C&H's two plates with a rear sight. Left out: CZ's C-More RTS plate (no C-More sight in this catalog),
// and the many other makers' plates cz-parts.com lists (Evo Arms, Eemann Tech, 2BME, Impact Machine, Toni System).
var GSX_FIT_CZ_S2 = ["cz-shadow-2-optics-ready", "cz-shadow-2-orange", "cz-shadow-2-compact"];
function gsxFitHfCzPlates() {
  var S = "CZ Shadow 2 optics-ready slide (Shadow 2 OR, Orange OR and Compact)";
  var P = function (d) { return function (o) { return gsxFitPlate(Object.assign({ sys: ["cz-s2-or"], guns: GSX_FIT_CZ_S2, slide: S }, d, o)); }; };
  var cz = P({ brand: "CZ", usd: 70, at: "cz-parts.com, a Czech retailer", mat: "Steel" }), egw = P({ brand: "EGW", usd: 49.99, at: "EGW", mat: "7075 aluminum" }), ch = P({ brand: "C&H Precision Weapons" });
  var tSh = "CZ: the Shadow 2 Compact's optics-ready interface is compatible with the Shadow 2 OR models.";
  var tCov = " It takes the place of the cover plate, and the rear sight on that cover comes off with it: no iron sights with this plate.";
  var tCz = function (t) { return "cz-parts.com (a Czech retailer): " + t + "; an original CZ part, made of steel, for the Shadow 2 OR, Orange OR and Compact, screws included."; };
  var egwT = "EGW's Shadow 2 page: three plates for the factory optics-ready cut of the Shadow 2 OR and Shadow 2 Compact OR ($49.99, 7075 aluminum); they do not fit a dovetail slide and carry no rear sight.";
  var rmr = ["po-rmr", "gx-trij-sro", "po-507c", "gx-holo-407c", "gx-holo-508t"];
  return [
    // ---- CZ's own
    cz({ id: "fit-cz-s2-rmr", name: "Shadow 2 OR plate, Trijicon RMR footprint", short: "CZ Shadow 2 OR RMR plate", fp: "rmr", fits: rmr.concat(["gx-swampfox-kingslayer"]),
      what: "RMR-footprint sights: Trijicon RMR and SRO, Holosun 407C, 507C and 508T, Swampfox Kingslayer",
      blurb: "CZ's own steel plate for RMR-footprint sights on the Shadow 2's optics-ready cut, with its screws." + tCov,
      src: ["czpS2Rmr", "gaS2Or", "czS2C"], srcT: [tCz("its RMR-footprint plate names the Trijicon RMR and SRO, Holosun 407C, 507C and 508T and Swampfox Kingslayer, $70.00"), "Guns & Ammo's review: the rear sight comes off with the factory cover; its test gun took a Trijicon SRO on the RMR plate.", tSh] }),
    cz({ id: "fit-cz-s2-dpp", name: "Shadow 2 OR plate, Leupold DeltaPoint Pro footprint", short: "CZ Shadow 2 OR DPP plate", fp: "dpp", fits: ["gx-leu-dpp", "gx-sig-romeox-pro", "gx-vortex-def-st"],
      what: "DeltaPoint Pro-footprint sights: Leupold DeltaPoint Pro, SIG ROMEO-X PRO, Vortex Defender-ST",
      blurb: "CZ's own steel plate for DeltaPoint Pro-footprint sights on the Shadow 2's optics-ready cut. Its list names SIG's ROMEO-X PRO but not the ROMEO1PRO." + tCov,
      src: ["czpS2Dpp", "eoCzS2"], srcT: [tCz("its DPP-footprint plate names the Leupold DeltaPoint Pro, SIG ROMEO-X PRO and Vortex Defender-ST, $70.00"), "EuroOptic: CZ-USA's earlier aluminum DPP / Shield plate (1091142005) is no longer available."] }),
    cz({ id: "fit-cz-s2-k", name: "Shadow 2 OR plate, Shield RMSc and Holosun K footprint", short: "CZ Shadow 2 OR RMSc / K plate", fp: "k",
      fits: ["gx-holo-407k", "gx-holo-507k", "gx-holo-eps", "po-eps", "gx-holo-scs-carry", "gx-shield-rmsc", "gx-sig-r0-elite", "gx-sig-romeox-compact", "gx-olight-osight-se", "gx-vortex-def-ccw"],
      what: "Holosun 407K, 507K, EPS, EPS Carry and SCS Carry; Shield RMSc, SIG ROMEOZero Elite and ROMEO-X COMPACT, Olight Osight SE, Vortex Defender-CCW",
      blurb: "CZ's own steel plate drilled for both the Shield RMSc and the Holosun K footprints on the Shadow 2's optics-ready cut." + tCov,
      src: ["czpS2K", "sigR0e", "sigRxc"], srcT: [tCz("its plate for the Shield RMSc and Holosun K footprints names the Shield RMSc, SIG Romeo Zero and Romeo-X, Osight SE, Vortex Defender-CCW and Holosun 407K, 507K, EPS, EPS Carry and SCS Carry, $70.00"), "SIG lists the ROMEOZero Elite on the Shield RMSc footprint, the ROMEOZero's.", "SIG: the ROMEO-X COMPACT is designed for all pistols using the Shield RMSc footprint."] }),
    cz({ id: "fit-cz-s2-acro", name: "Shadow 2 OR plate, Aimpoint ACRO footprint", short: "CZ Shadow 2 OR ACRO plate", fp: "acro", fits: ["po-acro", "gx-steiner-mps"],
      what: "Aimpoint ACRO (P-1 and P-2) and Steiner MPS",
      blurb: "CZ's own steel plate with the clamp rail the Aimpoint ACRO and Steiner MPS lock onto, for the Shadow 2's optics-ready cut." + tCov,
      src: ["czpS2Acro"], srcT: [tCz("its Acro-footprint plate names the Aimpoint ACRO C-1, C-2, P-1 and P-2 and the Steiner MPS, $70.00")] }),
    cz({ id: "fit-cz-s2-doc", name: "Shadow 2 OR plate, Docter footprint", short: "CZ Shadow 2 OR Docter plate", fp: "docter", fits: ["gx-burris-ff3", "gx-vortex-venom"],
      what: "Docter-footprint sights: Burris FastFire 3, Vortex Venom (the open one)",
      blurb: "CZ's own steel plate for Docter-footprint sights on the Shadow 2's optics-ready cut." + tCov,
      src: ["czpS2Doc"], srcT: [tCz("its Docter-footprint plate names the Burris FastFire 2, 3 and 4 and the Vortex Venom made before 2024, $70.00")] }),
    cz({ id: "fit-cz-s2-509", name: "Shadow 2 OR plate, Holosun 509T footprint", short: "CZ Shadow 2 OR 509T plate", usd: 105, fp: "509t", fits: ["gx-holo-509t"], what: "Holosun 509T",
      blurb: "CZ's own steel plate for the enclosed Holosun 509T on the Shadow 2's optics-ready cut." + tCov,
      src: ["czpS2509"], srcT: [tCz("its 509T-footprint plate names the Holosun 509T X2, $105.00")] }),
    // ---- EGW
    egw({ id: "fit-egw-s2-rmr", name: "Shadow 2 OR plate, for Trijicon RMR, SRO; Holosun 407C, 507C (49562)", short: "EGW Shadow 2 OR RMR plate", fp: "rmr", fits: ["po-rmr", "gx-trij-sro", "po-507c", "gx-holo-407c"],
      what: "Trijicon RMR and SRO, Holosun 407C and 507C", blurb: "EGW's aluminium plate (49562) for RMR-pattern sights on the Shadow 2's factory optics-ready cut." + tCov,
      src: ["egwS2"], srcT: [egwT + " 49562 names the Trijicon RMR and SRO and Holosun 407C and 507C."] }),
    egw({ id: "fit-egw-s2-k", name: "Shadow 2 OR plate, for Holosun K and EPS sights, Shield RMSc and DeltaPoint Pro patterns (49375)", short: "EGW Shadow 2 OR K / RMSc / DPP plate", fp: "k",
      fits: ["gx-holo-407k", "gx-holo-507k", "gx-holo-eps", "po-eps", "gx-holo-scs-carry", "gx-vortex-def-ccw", "gx-vortex-def-st", "gx-leu-dpp", "gx-shield-rmsc", "gx-sig-r0-elite", "gx-olight-osight-se", "gx-sig-romeox-compact"],
      what: "Holosun 407K, 507K, EPS, EPS Carry and SCS Carry; Vortex Defender-CCW and -ST; Leupold DeltaPoint Pro; Shield RMSc; SIG ROMEOZero; Olight Osight SE",
      blurb: "EGW's aluminium plate (49375), the same one it makes for CZ's other optics-ready slides, drilled for Holosun's K and EPS sights, Shield RMSc-pattern sights and DeltaPoint Pro-pattern sights. EGW notes the open Vortex Venom does not fit it." + tCov,
      src: ["egwP10k", "egwS2", "sigR0e", "sigRxc"],
      srcT: ["EGW's page for 49375 ($49.99, 7075 aluminum): fits factory Optics Ready CZ slides only (Shadow 2 OR, Shadow 2 Compact OR, P-10 C, F and S Optics Ready); names the Holosun 407K, 507K, EPS, EPS Carry and SCS Carry, Vortex Defender CCW and ST, Leupold DeltaPoint Pro, Shield RMS / RMSc, SIG Romeo Zero, OSight SE and other RMSc or DeltaPoint Pro-pattern sights; no rear iron sight on the plate.", egwT, "SIG lists the ROMEOZero Elite on the Shield RMSc footprint, the ROMEOZero's.", "SIG: the ROMEO-X COMPACT is designed for all pistols using the Shield RMSc footprint."] }),
    egw({ id: "fit-egw-s2-venom", name: "Shadow 2 OR plate, for Vortex Venom, Viper; Burris FastFire (49267)", short: "EGW Shadow 2 OR Venom / FastFire plate", fp: "docter", fits: ["gx-vortex-venom", "gx-burris-ff3"],
      what: "Vortex Venom and Viper, Burris FastFire", blurb: "EGW's aluminium plate (49267) for Docter-pattern sights (the open Vortex Venom and Viper, Burris FastFire) on the Shadow 2's factory optics-ready cut." + tCov,
      src: ["egwS2"], srcT: [egwT + " 49267 names the Vortex Venom and Viper, Burris FastFire, Docter and Viridian RFX25."] }),
    // ---- C&H Precision: two plates with a rear sight of their own
    ch({ id: "fit-ch-s2-rsr", name: "Shadow 2 OR steel plate with built-in rear sight, for Trijicon RMR; Holosun 407C, 507C, 508T", short: "C&H Shadow 2 OR RMR plate, rear sight", usd: 147.45, at: "Freedom Gorilla, a retailer", mat: "Steel", fp: "rmr",
      fits: ["po-rmr", "po-507c", "gx-holo-407c", "gx-holo-508t"], what: "Trijicon RMR, Holosun 407C, 507C and 508T", keepRear: "Built into the plate (co-witness)",
      blurb: "C&H's steel plate (CZ-SDW2-RH-ZEV-RSR-ST) for RMR-footprint sights, with ZEV posts and a rear sight of its own behind the optic, so the irons still co-witness with the dot.",
      src: ["chS2Rsr"], srcT: ["Freedom Gorilla (a retailer): C&H's CZ Shadow 2 Optics Ready RMR plate with ZEV posts and a built-in rear sight fits the Shadow 2 OR and Shadow 2 Compact and the Holosun 407C, 507C, 508T and Trijicon RMR; it co-witnesses; steel; $147.45."] }),
    ch({ id: "fit-ch-s2-gdt", name: "Shadow 2 OR plate with a GLOCK rear sight dovetail, for Trijicon RMR, SRO; Holosun 407C, 507C, 508T", short: "C&H Shadow 2 OR RMR plate, GLOCK dovetail", usd: 107.99, at: "Midwest Gun Works, a retailer", mat: "6061 aluminum", fp: "rmr",
      fits: ["po-rmr", "gx-trij-sro", "po-507c", "gx-holo-407c", "gx-holo-508t"], what: "Trijicon RMR and SRO, Holosun 407C, 507C and 508T",
      blurb: "C&H's aluminium plate (CZ-SDW2-RSH-GDT) for RMR-footprint sights, with a dovetail behind the optic for a GLOCK-pattern rear sight. No sight comes with it, so it is drawn without one.",
      src: ["chS2Gdt"], srcT: ["Midwest Gun Works (a retailer): C&H's CZ Shadow 2 / Compact plate for the RMR, SRO, Holosun 407C, 507C, 507Comp and 508T; a dovetail cut for GLOCK-compatible rear sights; in the box: the plate, screws and T-nuts; 6061 aluminum; $107.99."] })
  ];
}
// FN FNX-45 Tactical (12-20): FN packs its two plates with the pistol (RMR and Docter footprints, The Firearm Blog; sold
// again as FN's mounting kits 67446-4 and -5); Aimpoint and Holosun make plates for the same cut.
function gsxFitHfFnPlates() {
  var S = "FN FNX-45 Tactical optic cut", G = ["fnx-45-tactical"];
  var P = function (o) { return gsxFitPlate(Object.assign({ sys: ["fn-fnx45t"], guns: G, slide: S }, o)); };
  var tT = "The Firearm Blog: FN includes two red dot plates with the FNX-45 Tactical, one for the RMR footprint and one for the old Docter cut.";
  var tF = "FN's FNX-45 Tactical page: a sight mounting kit with plates and screws comes in the box, with two mounting bases for several styles of red dot.";
  return [
    P({ id: "fit-fn-fnx-rmr", brand: "FN", box: "gun", name: "FNX-45 Tactical plate, Trijicon RMR footprint (in the box)", short: "FN FNX-45T RMR plate", mat: null, fp: "rmr",
      fits: ["po-rmr", "gx-trij-sro", "po-rcr", "po-507c", "gx-holo-407c", "gx-holo-508t", "gx-swampfox-kingslayer"],
      what: "RMR-footprint sights: Trijicon RMR (and SRO, RCR), Holosun 407C, 507C and 508T, Swampfox Kingslayer",
      blurb: "FN's own plate for Trijicon-footprint sights, one of the two that come with the FNX-45 Tactical (FN sells it again as kit 67446-4, $56 at Midwest Gun Works). The sights here share the RMR's footprint; the night sights stay on the slide.",
      src: ["tfbFnx", "fnFnx45t", "mgwFnxT"], srcT: [tT, tF, "Midwest Gun Works (a retailer): FN's FNX-45T Trijicon Mounting Kit, 67446-4: the plate, two screws and a Torx wrench, $56.00."] }),
    P({ id: "fit-fn-fnx-doc", brand: "FN", box: "gun", name: "FNX-45 Tactical plate, Docter footprint (in the box)", short: "FN FNX-45T Docter plate", fp: "docter", fits: ["gx-burris-ff3", "gx-vortex-venom"],
      what: "Docter-footprint sights: Burris FastFire 3, Vortex Venom (the open one)",
      blurb: "FN's own plate for Docter-footprint sights, the second plate that comes with the FNX-45 Tactical (FN's kit 67446-5).",
      src: ["tfbFnx", "fnFnx45t", "mgwFnxD"], srcT: [tT, tF, "Midwest Gun Works (a retailer): FN's FNX-45T Docter Mounting Kit, 67446-5, for the FNX-45 Tactical: the plate, two screws and a Torx wrench, $56.00 (sold out on 12-20)."] }),
    P({ id: "fit-aim-fnx-acro", brand: "Aimpoint", name: "Acro mount plate for FNX-45 Tactical (#200579)", short: "Aimpoint FNX-45T ACRO plate", sold: "Not priced on Aimpoint's page", fp: "acro", fits: ["po-acro"],
      what: "Aimpoint ACRO", blurb: "Aimpoint's own plate (200579) for its ACRO on the FNX-45 Tactical's optic cut, with its screws. Aimpoint recommends installation by a certified gunsmith.",
      src: ["aimFnx"], srcT: ["Aimpoint's page for 200579: for mounting Acro series sights on Optic Ready FNX-45 Tactical handguns; mount plate and screws; installation by a certified gunsmith recommended."] }),
    P({ id: "fit-hs-fnx-509", brand: "Holosun", name: "509PLT-FNX45 plate, for the Holosun 509 series", short: "Holosun 509PLT-FNX45 plate", usd: 47.05, at: "Holosun", mat: "Steel", fp: "509t", fits: ["gx-holo-509t"],
      what: "Holosun 509 series (here the 509T)", blurb: "Holosun's steel plate for its enclosed 509 series on FNX-45 Tactical optic-ready slides, with its hardware.",
      src: ["hsFnx"], srcT: ["Holosun's page: the 509PLT-FNX45 is designed for FNX-45 Tactical optic-ready slides and the Holosun 509 series; steel; $47.05."] })
  ];
}
var GSX_FIT_PLATES_HF = [].concat(gsxFitHfBerettaPlates(), gsxFitHfCzPlates(), gsxFitHfFnPlates()).map(function (o) { o.category = "optic.mount"; o.requires = []; o.tags = ["gsx", "gsx-plate"]; return o; });
GSX_FIT_PLATES_HF.forEach(function (o) { gsxFitPlateById[o.id] = o; });

// ---- slide systems (hammer: on the hammer-fired platform)
(function () {
  Object.assign(GSX_FIT_SYS, {
    "ber-90": {
      name: "Beretta 90 series optic-ready slide", maker: "Beretta", mSrc: "berP90Trij", std: "footprint.ber-90", cut: null, cutSrc: "gd92xRdo", hammer: 1, slim: 0, cutName: "optic-ready cut",
      label: "Beretta 90 series optic ready: every optic on one of Beretta's plate kits",
      cutTxt: "Beretta's optic-ready 92 and M9A4 slides (the 92X RDO models, 92X Performance, 92XI, 92GTS and M9A4) come with blanking covers that come off for one of Beretta's mounting plates (Gun Digest). Beretta sells 90 Series kits for the Trijicon, Leupold, Burris / Docter / Vortex, Acro and C-More footprints at $69 each, each with two plate-to-slide screws. No plate comes with the pistol.",
      noteL: "'s 90 Series plate kits fit the {g}'s optic-ready slide, and every optic sits on one of them. Only optics with such a plate are listed; the plate is fitted for you under Optic plate.",
      noteS: "Only optics with a Beretta plate for the {g} are listed. Every optic sits on a plate, fitted for you (Optic plate).",
      plateL: "No plate comes in the box; Beretta sells each 90 Series kit separately ($69). The C-More kit is not shown (no C-More sight is in this catalog). The one your optic needs is fitted for you.",
      needs: "The {g}'s optic-ready cut takes an optic on one of Beretta's 90 Series plates; the {o} has the {fp} footprint (see Optic plate).",
      fitted: "This Beretta kit is made for the {o}'s {fp} pattern on the {g}.",
      direct: {}, directWhy: {},
      plates: ["fit-ber90-trij", "fit-ber90-leu", "fit-ber90-doc", "fit-ber90-aim"]
    },
    "cz-s2-or": {
      name: "CZ Shadow 2 optics-ready cut", maker: "CZ", mSrc: "czS2Or", std: "footprint.cz-s2-or", cut: null, cutSrc: "arS2Or", hammer: 1, slim: 0, cutName: "optics-ready cut", rearOnCover: 1,
      label: "CZ Shadow 2 optics ready: every optic on a plate, and the rear sight comes off with the cover",
      cutTxt: "CZ's Shadow 2 OR, Shadow 2 Orange OR and Shadow 2 Compact share one optics-ready interface (CZ: the Compact's is compatible with the OR models). The cut at the back of the slide is closed by a removable plate that carries the HAJO rear sight (American Rifleman), so the rear sight comes off with it and the irons cannot co-witness through the optic (Guns & Ammo), unless the optic plate has a rear sight of its own. CZ makes steel plates for the RMR, DeltaPoint Pro, Shield RMSc / Holosun K, Aimpoint ACRO, Docter, Holosun 509T and C-More footprints; EGW and C&H make plates for it too.",
      noteL: " makes plates for the {g}'s optics-ready cut, and every optic sits on one of them or on a plate made for it. Only optics with such a plate are listed; the plate is fitted for you under Optic plate. The rear sight sits on the cover the plate replaces, so it comes off unless the plate has one.",
      noteS: "Only optics with a plate for the {g} are listed. Every optic sits on a plate, fitted for you (Optic plate); the rear sight comes off with the cover.",
      plateL: "No plate is listed in the box (Guns & Ammo's review sample came with CZ's RMR plate); CZ's, EGW's and C&H's plates are sold separately. CZ's C-More plate is not shown (no C-More sight is in this catalog). Only C&H's plate with a built-in rear sight keeps iron sights. The one your optic needs is fitted for you.",
      needs: "The {g}'s optics-ready cut takes an optic on a plate made for its footprint; the {o} has the {fp} footprint (see Optic plate). The rear sight comes off with the cover the plate replaces.",
      fitted: "This plate is made for the {o}'s {fp} pattern on the {g}.",
      direct: {}, directWhy: {},
      plates: ["fit-cz-s2-rmr", "fit-cz-s2-dpp", "fit-cz-s2-k", "fit-cz-s2-acro", "fit-cz-s2-doc", "fit-cz-s2-509", "fit-egw-s2-rmr", "fit-egw-s2-k", "fit-egw-s2-venom", "fit-ch-s2-rsr", "fit-ch-s2-gdt"]
    }
  });
  // CZ P-09 Nocturne: CZ's optics-ready interface for Shield RMS and Holosun K-type footprints, optics straight on the slide
  (function () {
    var N = "czNoct", fp = ", a footprint CZ names for the {g}'s optics-ready interface.";
    var own = function (t) { return "CZ: the P-09 Nocturne's Optics-Ready interface is compatible with Shield RMS and Holosun K-type red dot footprints" + t; };
    var cd = {
      "gx-holo-507k": ["gunsNoct", own("; Guns.com's review mounted a 507K, which co-witnessed with the suppressor-height sights.")],
      "gx-holo-407k": [N, own("; the 407K has the 507K's K footprint.")],
      "po-eps": ["holoEpsCarry", "Holosun gives the EPS Carry the K footprint, the 507K's" + fp],
      "gx-holo-eps": ["holoEpsFull", "Holosun gives the full-size EPS the K footprint" + fp],
      "gx-holo-scs-carry": ["holoScsCarry", "Holosun gives the SCS Carry the K footprint, the 507K's" + fp],
      "gx-shield-rmsc": [N, own("; the RMSc shares the RMS's footprint.")],
      "gx-sig-r0-elite": ["sigR0e", "SIG lists the ROMEOZero Elite on the Shield RMSc footprint" + fp + " Guns.com names the Romeo Zero for this cut."],
      "gx-sig-romeox-compact": ["sigRxc", "SIG: the ROMEO-X COMPACT is designed for all pistols using the Shield RMSc footprint" + fp],
      "gx-olight-osight-se": ["olightSe", "Olight lists the Osight SE with the RMSc footprint" + fp],
      "gx-vortex-def-ccw": ["at3Dccw", "AT3 Tactical (a retailer) lists the Defender-CCW with the RMSc footprint" + fp + " Vortex's own page names none."]
    };
    var d = {}, w = {};
    Object.keys(cd).forEach(function (id) { d[id] = cd[id][0]; w[id] = cd[id][1]; });
    GSX_FIT_SYS["cz-p09-noct"] = {
      name: "CZ P-09 Nocturne optics-ready interface", maker: "CZ", mSrc: N, std: "footprint.rmsc", cut: "rmsc", cutSrc: N, hammer: 1, slim: 0, cutName: "optics-ready cut",
      label: "CZ P-09 Nocturne: optics ready for Shield RMS and Holosun K pattern sights, straight on",
      cutTxt: "CZ gives the P-09 Nocturne an optics-ready interface compatible with Shield RMS and Holosun K-type footprints, so those sights mount straight on the slide with no plate. Guns.com describes it as a modified Shield RMSc (J-Point) cut; its test gun's Holosun 507K co-witnessed with the dovetailed, suppressor-height sights, which stay on the slide.",
      noteL: " cuts the {g}'s slide for Shield RMS and Holosun K pattern sights. Only optics with a documented fit are listed; they mount straight on, no plate, and the iron sights stay.",
      noteS: "Only optics with a documented fit for the {g}'s cut are listed. They mount straight on, no plate.",
      plateL: "", needs: "", fitted: "",
      dNote: "CZ cuts this slide for Shield RMS and Holosun K pattern sights: this optic mounts straight on, no plate needed.",
      direct: d, directWhy: w, plates: []
    };
  })();
  // SIG's PRO cut on the P229 and P220 Legion, and the SIG-LOC cut on the P226 XFive (both "RX Footprint: PRO" in SIG's
  // tables): PRO-footprint sights straight on, no plate. On the XFive the rear sight is on the cut's cover (SSUSA).
  var sigD = { "gx-sig-romeo1pro": "sigR1p", "gx-sig-romeox-pro": "sigRxp", "gx-leu-dpp": "sigGuide" };
  var sigW = function (loc) {
    return {
      "gx-sig-romeo1pro": "SIG: the ROMEO1PRO fits every SIG pistol with the PRO footprint" + (loc ? ", and SIG-LOC cuts take standard PRO sights." : "; SIG's table gives the {g} the PRO footprint."),
      "gx-sig-romeox-pro": "SIG: the ROMEO-X PRO has the PRO footprint" + (loc ? ", which SIG-LOC PRO cuts also take." : ", the one SIG's table gives the {g}."),
      "gx-leu-dpp": "SIG's footprint guide: PRO is the Leupold DeltaPoint Pro footprint" + (loc ? ", and SIG-LOC cuts also take standard PRO sights." : ".")
    };
  };
  Object.assign(GSX_FIT_SYS, {
    "sig-p2-pro": {
      name: "SIG Legion PRO optic cut", maker: "SIG SAUER", mSrc: "sigGuide", std: "footprint.sig-p2-pro", cut: "dpp", cutSrc: "sigP229L", hammer: 1, slim: 0, cutName: "PRO optic cut",
      label: "SIG P229 and P220 Legion: optic ready for PRO (DeltaPoint Pro) sights, straight on",
      cutTxt: "SIG's tables give the optic-ready P229 Legion and P220 Legion the PRO footprint, which SIG's guide names as the Leupold DeltaPoint Pro's: PRO sights mount straight on the slide, with no plate. The RXP versions come with a ROMEO1PRO and suppressor-height XRAY3 sights that stay on the slide. One P229 Legion, the 229RM-9-LEGION-SAO, has no cut.",
      noteL: "'s tables give the {g} the PRO footprint. Only optics with a documented fit are listed; they mount straight on, no plate.",
      noteS: "Only optics that fit the {g}'s PRO cut are listed. They mount straight on, no plate.",
      plateL: "No plate is used: PRO-footprint sights sit straight in the cut.", needs: "", fitted: "",
      dNote: "SIG gives this slide the PRO (DeltaPoint Pro) footprint: this optic mounts straight on, no plate needed.",
      direct: sigD, directWhy: sigW(false), plates: []
    },
    "sig-p226x5": {
      name: "SIG P226 XFive SIG-LOC cut", maker: "SIG SAUER", mSrc: "sigP226X5", std: "footprint.sig-p226x5", cut: "dpp", cutSrc: "ssusaX5", hammer: 1, slim: 0, cutName: "SIG-LOC optic cut", rearOnCover: 1, rearOnCoverDirect: 1,
      label: "SIG P226 XFive: SIG-LOC cut for PRO sights, straight on; the rear sight comes off with its plate",
      cutTxt: "SIG's table gives the P226 XFive an X-Series SIG-LOC optic-ready slide with the PRO footprint. Its adjustable Dawson-style rear sight sits on a removable plate that comes off for a ROMEO1PRO or any other PRO-footprint optic mounted directly (Shooting Sports USA), so with an optic on there is no rear sight; for the XFive Legion SIG sells a suppressor-height rear backup sight to co-witness (Athlon Outdoors).",
      noteL: " cuts the {g}'s slide for SIG-LOC and standard PRO sights. Only optics with a documented fit are listed; they mount straight on, no plate. The rear sight is on the plate the optic replaces.",
      noteS: "Only optics that fit the {g}'s SIG-LOC cut are listed. They mount straight on; the rear sight comes off with its plate.",
      plateL: "No plate is used: PRO-footprint sights sit straight in the SIG-LOC cut, in place of the rear sight's plate.", needs: "", fitted: "",
      dNote: "SIG cuts this slide for SIG-LOC and standard PRO sights: this optic mounts straight on, in place of the rear sight's plate.",
      direct: sigD, directWhy: sigW(true), plates: []
    },
    "fn-fnx45t": {
      name: "FN FNX-45 Tactical optic cut", maker: "FN", mSrc: "fnFnx45t", std: "footprint.fn-fnx45t", cut: null, cutSrc: "tfbFnx", hammer: 1, slim: 0, cutName: "optic cut",
      label: "FN FNX-45 Tactical: FN's RMR and Docter plates in the box; Aimpoint and Holosun make plates too",
      cutTxt: "FN cuts and threads the FNX-45 Tactical's slide for an optional red dot and packs a sight mounting kit with plates and screws; The Firearm Blog names the two plates, one for the RMR footprint and one for the Docter footprint. The raised, suppressor-height night sights stay on the slide (a standard RMR or 507 lines up with them). Aimpoint makes an ACRO plate and Holosun a 509 plate for the same cut.",
      noteL: " packs two plates with the {g}, and every optic sits on one of them or on a plate made for the cut. Only optics with such a plate are listed; the plate is fitted for you under Optic plate.",
      noteS: "Only optics with a plate for the {g} are listed. Every optic sits on a plate, fitted for you (Optic plate).",
      plateL: "FN's RMR and Docter plates come with the pistol; Aimpoint's and Holosun's plates are sold separately. The one your optic needs is fitted for you.",
      needs: "The {g}'s optic cut takes an optic on a plate made for its footprint; the {o} has the {fp} footprint (see Optic plate).",
      fitted: "This plate is made for the {o}'s {fp} pattern on the {g}.",
      direct: {}, directWhy: {},
      plates: ["fit-fn-fnx-rmr", "fit-fn-fnx-doc", "fit-aim-fnx-acro", "fit-hs-fnx-509"]
    }
  });
  var g = function (id, name, src) { GSX_FIT_GUNS[id] = { sys: "ber-90", name: name, src: src }; GSX_FIT_LO[id] = Object.assign({}, GSX_FIT_LO[id] || {}, { slide: "hf-sl-optic" }); };
  g("beretta-92x-centurion", "Beretta 92X Centurion", "berP90Trij");
  g("beretta-92x-compact", "Beretta 92X Compact", "ber92xRdoC");
  g("beretta-92x-full-size", "Beretta 92X Full Size", "berP90Trij");
  g("beretta-92x-performance", "Beretta 92X Performance", "berP90Trij");
  g("beretta-92xi", "Beretta 92XI", "berP90Trij");
  g("beretta-m9a4-full-size", "Beretta M9A4 Full Size", "berP90Trij");
  // the M9A4 Full Size has a 5.1 inch threaded barrel (Midwest Gun Works, Primary Arms): it opens on the 5 inch class slide
  GSX_FIT_LO["beretta-m9a4-full-size"].slide = "hf-sl-long-optic";
  g("beretta-m9a4-centurion", "Beretta M9A4 Centurion", "berP90Trij");
  var gs = function (id, sys, name, src) { GSX_FIT_GUNS[id] = { sys: sys, name: name, src: src }; GSX_FIT_LO[id] = Object.assign({}, GSX_FIT_LO[id] || {}, { slide: "hf-sl-optic" }); };
  var gl = function (id, sys, name, src) { gs(id, sys, name, src); GSX_FIT_LO[id].slide = "hf-sl-long-optic"; }; // 5 inch class guns
  gl("cz-shadow-2-optics-ready", "cz-s2-or", "CZ Shadow 2 OR", "czS2Or");
  gl("cz-shadow-2-orange", "cz-s2-or", "CZ Shadow 2 Orange OR", "czS2Oor");
  gs("cz-shadow-2-compact", "cz-s2-or", "CZ Shadow 2 Compact", "czS2C");
  gs("cz-p-09-c-nocturne", "cz-p09-noct", "CZ P-09 C Nocturne", "czNoct");
  gs("sig-sauer-p229-legion", "sig-p2-pro", "SIG P229 Legion", "sigP229L");
  gs("sig-sauer-p220-legion", "sig-p2-pro", "SIG P220 Legion", "sigP220L");
  gl("sig-sauer-p226-x-five", "sig-p226x5", "SIG P226 XFive", "sigP226X5");
  gl("fnx-45-tactical", "fn-fnx45t", "FN FNX-45 Tactical", "fnFnx45t");
  // no optic cut: a note on why, and the slide each opens on
  // (each keeps the slide it opens on in the base app: the service slide, or the 5 inch one for the long models)
  var none = function (id, name, txt, src) { GSX_FIT_NONE[id] = { label: "No optic cut on this model", txt: txt.replace(/\{g\}/g, name), src: src }; };
  var b92 = "Beretta lists its 90 Series optic plates for the optic-ready 92X RDO, 92X Performance, 92XI, 92GTS and M9A4 slides only; the {g}'s slide has no optic cut.";
  none("beretta-92fs", "Beretta 92FS", b92, "berP90Trij");
  none("beretta-m9", "Beretta M9", b92, "berP90Trij");
  none("beretta-m9a3", "Beretta M9A3", b92, "berP90Trij");
  var bOther = "Beretta's optic plates are made for its 90 series and APX A1 pistols; none is listed for the {g}, which has no optic cut.";
  ["beretta-px4-storm-full:Beretta PX4 Storm Full", "beretta-px4-storm-compact:Beretta PX4 Storm Compact", "beretta-px4-storm-subcompact:Beretta PX4 Storm Subcompact", "beretta-80x-cheetah:Beretta 80X Cheetah",
    "beretta-30x-tomcat-just-in-case:Beretta 30X Tomcat", "beretta-30x-tomcat-do-it-yourself:Beretta 30X Tomcat", "beretta-21a-bobcat:Beretta 21A Bobcat"].forEach(function (x) { var p = x.split(":"); none(p[0], p[1], bOther, "berP90Trij"); });
  // CZ
  var czOr = " CZ's optics-ready Shadow 2s are the Shadow 2 OR, Orange OR, Compact and Carry.";
  none("cz-shadow-2", "CZ Shadow 2", "The standard {g}'s slide has no optic cut; its rear sight sits in a dovetail." + czOr + " EGW makes mounts for the standard Shadow 2's rear sight dovetail (Docter / Venom, Holosun K / RMSc / DeltaPoint Pro, C-More / Razor and RMR / SRO patterns, $49.99 each) that take the rear sight's place; EGW recommends gunsmith installation.", "egwS2");
  none("cz-shadow-2-target", "CZ Shadow 2 Target", "CZ's page for the {g} names a fully adjustable rear sight and no optic cut." + czOr, "czS2T5");
  var cz75 = "CZ's 75 series lists no optics-ready model except the CZ Custom A01-SD Optics-Ready; the {g}'s slide has no optic cut.";
  ["cz-75-b:CZ 75 B", "cz-75-bd:CZ 75 BD", "cz-75-compact:CZ 75 Compact", "cz-75-p-01:CZ 75 P-01", "cz-75-d-pcr-compact:CZ 75 D PCR Compact", "cz-75-sp-01:CZ 75 SP-01", "cz-75-sp-01-tactical:CZ 75 SP-01 Tactical"].forEach(function (x) { var p = x.split(":"); none(p[0], p[1], cz75, "cz75Ser"); });
  var czP = "CZ's optics-ready P-09s are the Nocturne models, cut for Shield RMS and Holosun K pattern sights; the {g}'s slide has no optic cut (Guns.com: the P-09 series before the Nocturne is not optics ready).";
  none("cz-p-09", "CZ P-09", czP, "gunsNoct");
  none("cz-p-07", "CZ P-07", "The {g}'s slide has no optic cut. " + czP.replace(/; the \{g\}'s slide has no optic cut/, ""), "gunsNoct");
  none("cz-ts-2", "CZ TS 2", "CZ's page for the {g} names durable fixed metal sights and no optic cut. CZ's optics-ready competition pistols are the Shadow 2 OR and Orange OR.", "czTs2");
  none("cz-ts-2-orange", "CZ TS 2 Orange", "CZ's page for the {g} names an adjustable rear sight and no optic cut. CZ's optics-ready competition pistols are the Shadow 2 OR and Orange OR.", "czTs2o");
  var czOld = "No optic cut or plate is listed for the {g}; its rear sight sits in a dovetail. CZ's optics-ready hammer-fired pistols include the Shadow 2 OR, Orange OR, Compact and Carry and the P-09 Nocturne models.";
  none("cz-97", "CZ 97", czOld, "czS2Ser");
  none("cz-2075-rami", "CZ 2075 RAMI", czOld, "czS2Ser");
  // SIG
  none("sig-sauer-p226-legion", "SIG P226 Legion", "SIG's page for the {g} (226RM-9-LEGION and -SAO) lists it as not optic ready. SIG's optic-ready P226s include the state-compliant P226 Legion, the P226 Elite and the P226-X and XFive models.", "sigP226L");
  none("sig-sauer-p226-mk25", "SIG P226 MK25", "SIG's page for the {g} lists it as not optic ready; its SIGLITE night sights sit in dovetails.", "sigP226Mk25");
  none("sig-sauer-p226", "SIG P226", "SIG's page for the {g} (Nitron) lists all three versions as not optic ready.", "sigP226N");
  none("sig-sauer-p229", "SIG P229", "SIG's list of optic-ready 9mm pistols names the P229 Legion and P229 Elite; the {g} (Nitron) has no optic cut.", "sigOrList");
  none("sig-sauer-p220", "SIG P220", "SIG's page for the {g} (Nitron) lists it as not optic ready; the P220 Legion is the optic-ready P220.", "sigP220N");
  none("sig-sauer-p210", "SIG P210", "SIG's P210 Target page lists it as not optic ready, with adjustable sights; the {g}'s slide has no optic cut.", "sigP210T");
  // HK: no hammer-fired HK is listed as optics ready
  var hk = "HK's page for the {g} lists no optics-ready version; its slide has no optic cut.";
  none("hk-p30", "HK P30", hk, "hkP30"); none("hk-p30l", "HK P30L", hk, "hkP30L"); none("hk-p30sk", "HK P30SK", hk, "hkP30sk");
  none("hk-hk45", "HK HK45", hk, "hkHk45"); none("hk-hk45-compact", "HK HK45 Compact", hk, "hkHk45c");
  var hkUsp = "HK lists no optics-ready USP: its USP Tactical and USP Compact pages name no optic cut. The {g}'s sights sit in dovetails on a slide with no cut.";
  ["hk-usp9:HK USP9", "hk-usp40:HK USP40", "hk-usp45:HK USP45", "hk-usp-expert:HK USP Expert"].forEach(function (x) { var p = x.split(":"); none(p[0], p[1], hkUsp, "hkUspT"); });
  none("hk-usp-compact", "HK USP Compact", hkUsp, "hkUspC"); none("hk-usp-tactical", "HK USP Tactical", "HK's page for the {g} gives it high-profile adjustable target sights and names no optic cut.", "hkUspT");
  var hkOld = "No optic cut or plate is listed for the {g}; HK's optics-ready pistols are its VP9 OR and CC9 models.";
  none("hk-p2000", "HK P2000", hkOld, "hkP2000m"); none("hk-p2000sk", "HK P2000SK", hkOld, "hkP2000m"); none("hk-mark-23", "HK Mark 23", hkOld, "hkMk23m");
  // FN, Springfield, Taurus, Colt, Bersa, Girsan, IWI, Walther
  none("fnx-45", "FN FNX-45", "FN's page for the {g} names fixed 3-dot sights and no optic cut; the FNX-45 Tactical is the optic-ready FNX.", "fnFnx45");
  none("fn-high-power", "FN High Power", "FN's page for the {g} names adjustable all-black iron sights and no optic cut.", "fnHp");
  none("springfield-armory-sa-35", "Springfield SA-35", "Springfield's SA-35 pages list no optics-ready version; the {g} has a white dot front and a serrated rear sight.", "saSa35");
  none("taurus-pt92", "Taurus 92", "Taurus's page for the {g} names an integrated front and a drift-adjustable rear sight and no optic cut.", "taPt92");
  none("colt-mustang", "Colt Mustang", "No optic cut or plate is listed for the {g}, a pocket .380 on the 1911 pattern.", "arMustang");
  none("bersa-thunder-380", "Bersa Thunder 380", "Bersa's page for the {g} names dovetailed front and rear sights and no optic cut.", "bersa380");
  none("bersa-thunder-9-pro", "Bersa Thunder 9 Pro", "Bersa's current Thunder line lists no optics-ready model, and the {g} is no longer in it; no optic cut or plate is listed for it.", "bersaThunder");
  none("girsan-mc-p35", "Girsan MC P35", "EAA's optics-ready version is the MC P35 OPS, cut for the Shield RMS / RMSc footprint (Guns.com); the {g} as listed here has no optic cut.", "gunsMcp35");
  none("iwi-jericho-941", "IWI Jericho 941", "IWI's optics-ready Jerichos are the 941 F9 ORP and FS9 ORP, with RMR and DeltaPoint Pro plates; the {g} as listed here has no optic cut.", "iwiJer");
  none("walther-ppk", "Walther PPK", "Walther's page for the {g} lists standard sights and no optic plate or cut.", "walPpk");
  none("walther-ppk-s-380", "Walther PPK/S", "Walther's PPK/S page lists nine versions, none optics ready.", "walPpks");
  none("walther-ppk-s-22lr", "Walther PPK/S .22", "Walther's PPK/S page lists nine versions, the .22 LR ones among them, none optics ready.", "walPpks");
  // Ruger Mark IV: the optic goes on a rail on the receiver, which this platform's model (a slide) does not have
  var rail = function (id, name, txt, src) { GSX_FIT_NONE[id] = { label: "Optic on a receiver rail (not drawn here)", txt: txt.replace(/\{g\}/g, name) + " This hammer-fired model has a slide in place of the Mark IV's fixed receiver, so the rail and a rail-mounted optic are not drawn on it.", src: src }; };
  rail("ruger-mark-iv-22-45-40107", "Ruger Mark IV 22/45", "Ruger drills and taps the {g}'s receiver for a Weaver- or Picatinny-style rail, which carries a red dot on a rail mount.", "rgMk40107");
  rail("ruger-mark-iv-22-45-tactical-40179", "Ruger Mark IV 22/45 Tactical", "Ruger fits the {g} with a Picatinny rail at the factory and no iron sights, for an optic on that rail.", "rgMk40179");
  rail("ruger-mark-iv-target", "Ruger Mark IV Target", "Ruger drills and taps the {g}'s receiver for Weaver- or Picatinny-style rails (scope bases sold separately).", "rgMkT");
  rail("ruger-mark-iv-hunter", "Ruger Mark IV Hunter", "Ruger drills and taps the {g}'s receiver for a Weaver- or Picatinny-style rail.", "rgMkH");
  rail("ruger-mark-iv-22-45-lite", "Ruger Mark IV 22/45 Lite", "Ruger fits the {g} with a Picatinny rail at the factory, for an optic on that rail.", "rgMkL");
})();

// ---- reconcile (hookpost on the hammer-fired pistol's ybt): the plate follows the optic
function gsxFitReconcileHf(res, before) {
  var b = res && res.build; if (!b || !b.picks || !res.changes) return null;
  var fit = gsxFitFor(b);
  if (!fit) {
    if (b.picks.opticPlate) { var pl = Bs(b, "opticPlate"); b.picks.opticPlate = null; if (pl) res.changes.push(gsxFitName(pl) + " removed: it is made for the " + ((pl.p && pl.p.slide) || "slide its maker names") + "."); }
    return null;
  }
  return gsxFitFollow(res, b, fit, Bs);
}
// ---- assemble (hookpost on the hammer-fired pistol's wbt): the plate is drawn in the cut, under the raised optic
function gsxFitAssembleHf(res, build) {
  try {
    if (!res || !res.parts || !build || !build.picks) return null;
    // a direct optic on a cut whose cover carries the rear sight (the SIG P226 XFive): the rear sight is gone
    if (!build.picks.opticPlate && build.picks.optic && gsxFitNoRear(build)) res.parts = res.parts.filter(function (p) { return p.key !== "rear-sight"; });
    if (!build.picks.opticPlate) return null;
    var plate = Bs(build, "opticPlate");
    if (!plate || !plate.p || !plate.p.gsxPlate || !gsxFitFor(build)) return null;
    var optic = res.parts.find(function (p) { return p.key === "optic"; });
    if (!optic) return null;
    var T = GSX_FIT_PLATE_T, fp = plate.p.fp;
    var geo = H("gsx/hammer/plate/" + fp, function () { return gsxFitPlateGeo(fp, false, U1); });
    optic.at = [optic.at[0], optic.at[1] + T, optic.at[2]];
    res.parts.push({ key: "optic-plate", name: "Optic plate", group: optic.group, blurb: plate.blurb, geo: geo, explode: [30, 100, 0], at: [0, 0, 0], slot: "opticPlate", product: plate });
    // a rear sight that sits on the cut's cover plate (the CZ Shadow 2 OR) comes off with it when a plate goes on
    if (gsxFitNoRear(build)) res.parts = res.parts.filter(function (p) { return p.key !== "rear-sight"; });
    if (res.anchors) res.anchors.opticPlate = [(U1.DECK_X0 + U1.DECK_X1) / 2 - 14, U1.DECK_Y + T * 0.5, U1.HALF_W + 6];
  } catch (e) {}
  return null;
}
