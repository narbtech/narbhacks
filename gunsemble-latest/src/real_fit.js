// ====================================================================================================
// Optic fit, gun by gun (Dominic, 2026-12-18): a handgun lists only the optics that really fit its slide, and the
// adapter plates it needs, each with its maker and what it is for ("have the mindset of a gun connoisseur"). Each
// maker cuts its slides its own way ("some of them will be different than other firearms because of build and stuff
// with the other companies"), so every gun is looked up on its own maker's pages; nothing is copied across.
// Done: GLOCK. Slimline MOS (43X, 48: Shield RMSc cut), double-stack MOS (every optic on a plate; GLOCK plates 01-04
// for 25.5 mm slides, 05-08 for 27.5/28.5 mm), Gen6 Optic Ready System (three GLOCK plates in the box). Plates by
// GLOCK, by the optic's maker (Holosun, Aimpoint, Shield) and by C&H Precision, each limited to the guns its maker
// names. Pages read on 2026-12-18; a retailer page only where the maker's own gives no figure, named as a retailer.
// Done next: Smith & Wesson (12-18), SIG SAUER, Ruger, CZ, Taurus, Springfield Armory, Heckler & Koch, FN, Walther, Beretta, Canik, Shadow Systems, Kimber (R7 Mako) and Kel-Tec (12-19), each
// from its own guides and model pages (see their blocks).
// Hooks in src/hooks.py ("optic fit"): the catalog gun's interfaces and parts (gsxFitPrep on Om), a pistol "Optic
// plate" slot, the fit verdicts, the hidden optics, tags and notes on the option lists, the plate fitted by reconcile
// and drawn by assemble, plate prices, and the mounting panel's plate list (GSX_MOUNTS) made from the same table.

var GSX_FIT_DAY = "2026-12-18";
function gsxFitS(url, publisher, kind, title, day) { return { url: url, publisher: publisher, kind: kind, title: title, retrievedAt: day || GSX_FIT_DAY }; }
var GSX_FIT_SRC = {
  glockMos: gsxFitS("https://us.glock.com/en/about/technology/MOS", "GLOCK", "manufacturer", "MOS: Modular Optic System"),
  glockMosEu: gsxFitS("https://eu.glock.com/en/Products/GLOCK-Options/mos-adapter-plates", "GLOCK", "manufacturer", "GLOCK MOS adapter plates"),
  glockOrs: gsxFitS("https://eu.glock.com/en/Technology/GLOCK-Optic-Ready-System", "GLOCK", "manufacturer", "GLOCK Optic Ready System (Gen6)"),
  glock43x: gsxFitS("https://us.glock.com/en/products/commercial-firearms/pistols/g43x-mos", "GLOCK", "manufacturer", "G43X MOS"),
  glock48: gsxFitS("https://us.glock.com/en/pistols/g48-mos", "GLOCK", "manufacturer", "G48 MOS"),
  glock20v: gsxFitS("https://us.glock.com/en/products/commercial-firearms/pistols/G20-V-MOS", "GLOCK", "manufacturer", "G20 V MOS"),
  holoEpsCarry: gsxFitS("https://www.holosun.com/products/eps-carry-rd-mrs", "Holosun", "manufacturer", "EPS Carry"),
  holoScsCarry: gsxFitS("https://www.holosun.com/products/scs-carry-gr", "Holosun", "manufacturer", "SCS Carry"),
  holo507k: gsxFitS("https://www.holosun.com/products/he507k-x2-gr", "Holosun", "manufacturer", "HE507K-GR X2"),
  holo509Mos: gsxFitS("https://www.holosun.com/products/509plt-mos9mm", "Holosun", "manufacturer", "509PLT-MOS9MM: 509 adapter plate to GLOCK MOS"),
  holoKMos: gsxFitS("https://www.holosun.com/products/kplt-mos9mm", "Holosun", "manufacturer", "KPLT-MOS9MM: K footprint MOS plate"),
  aimAcroMos: gsxFitS("https://www.aimpoint.com/products/acro-mount-plate-for-glock-mos/", "Aimpoint", "manufacturer", "Acro mount plate for Glock MOS (#200520)"),
  shieldMos: gsxFitS("https://www.at3tactical.com/products/shield-sights-low-pro-handgun-slide-mount-for-shield-rms-rmsc-glock-mos", "AT3 Tactical", "retailer", "Shield Sights low-pro slide mount for Shield RMS / RMSc, GLOCK MOS"),
  sigR0e: gsxFitS("https://www.sigsauer.com/romeozero-elite-1x24mm.html", "SIG SAUER", "manufacturer", "ROMEOZero Elite 1x24mm"),
  olightSe: gsxFitS("https://www.olight.com/store/osight-se-enclosed-optic", "Olight", "manufacturer", "Osight SE enclosed optic"),
  at3Dccw: gsxFitS("https://www.at3tactical.com/products/vortex-defender-ccw-3-moa-red-dot-sight", "AT3 Tactical", "retailer", "Vortex Defender-CCW red dot (RMSc footprint)"),
  chEps: gsxFitS("https://chpws.com/product/v4-mil-leo-adapter-holosun-eps-eps-carry-scs-carry-fits-glock-43x-48-mos/", "C&H Precision Weapons", "manufacturer", "V4 MIL/LEO adapter, Holosun EPS / EPS Carry / SCS Carry, fits GLOCK 43X / 48 MOS"),
  chHolok: gsxFitS("https://chpws.com/product/glock-43x-48-mos-to-holosun-407k-507k-adapter-plate/", "C&H Precision Weapons", "manufacturer", "V4 MIL/LEO adapter, Holosun 407K / 507K, fits GLOCK 43X / 48 MOS"),
  chRsh: gsxFitS("https://chpws.com/product/glx-rsh/", "C&H Precision Weapons", "manufacturer", "GLX-RSH V4 MIL/LEO adapter: Trijicon RMR / SRO, Holosun 407C / 507C / 508T"),
  chGlRsh: gsxFitS("https://chpws.com/product/glock-mos-v4-mil-leo-to-trijicon-rmr-sro-holosun-407c-507c-508c-508t/", "C&H Precision Weapons", "manufacturer", "GL-RSH V4 MIL/LEO adapter, fits GLOCK MOS"),
  chGlHolok: gsxFitS("https://chpws.com/product/v4-mil-leo-glock-mos-to-holosun-407k-507k/", "C&H Precision Weapons", "manufacturer", "GL-HOLOk V4 MIL/LEO adapter, Holosun 407K / 507K, fits GLOCK MOS"),
  chGlHolokSt: gsxFitS("https://chpws.com/?p=336281", "C&H Precision Weapons", "manufacturer", "GL-HOLOK-ST V4 MIL/LEO adapter, Holosun 407K / 507K / Vortex CCW, fits GLOCK MOS (steel)"),
  chGlEps: gsxFitS("https://chpws.com/product/v4-mil-leo-adapter-holosun-eps-eps-carry-scs-carry-fits-glock-mos/", "C&H Precision Weapons", "manufacturer", "GL-EPS V4 MIL/LEO adapter, Holosun EPS / EPS Carry / SCS Carry, fits GLOCK MOS"),
  chGl509: gsxFitS("https://chpws.com/product/v4-mil-leo-adapter-holosun-509t-fits-glock-mos/", "C&H Precision Weapons", "manufacturer", "GL-509T-ST V4 MIL/LEO adapter, Holosun 509T, fits GLOCK MOS (steel)"),
  chGlVrtx: gsxFitS("https://chpws.com/product/v4-mil-leo-adapter-vortex-venom-enclosed-defender-st-defender-st-enclosed-defender-xl-fits-glock-mos/", "C&H Precision Weapons", "manufacturer", "GL-VRTX V4 MIL/LEO adapter, Vortex Defender ST / XL / Venom Enclosed, fits GLOCK MOS"),
  chG6Holok: gsxFitS("https://chpws.com/?p=336107", "C&H Precision Weapons", "manufacturer", "G6-HOLOK adapter, Holosun 407K / 507K, SIG ROMEO Zero, Olight Osight, Vortex Defender-CCW, fits GLOCK Gen6"),
  chG6Eps: gsxFitS("https://chpws.com/product/v4-mil-leo-adapter-holosun-eps-eps-carry-scs-carry-fits-gen-6-glock-mos/", "C&H Precision Weapons", "manufacturer", "G6-EPS Gen 6 MIL/LEO adapter, Holosun EPS / EPS Carry / SCS Carry"),
  chG6509: gsxFitS("https://chpws.com/?p=336123", "C&H Precision Weapons", "manufacturer", "G6-509T-ST Gen 6 MIL/LEO adapter, Holosun 509T (steel)"),
  chG6Acro: gsxFitS("https://chpws.com/?p=336130", "C&H Precision Weapons", "manufacturer", "G6-ACRO-XL-ST Gen 6 MIL/LEO adapter, Aimpoint ACRO (steel)"),
  fcdRmr: gsxFitS("https://www.primaryarms.com/forward-controls-design-mounting-plate-for-glock-43x-48-mos-rmr", "Primary Arms", "retailer", "Forward Controls Design mounting plate for Glock 43X/48 MOS, RMR"),
  fcdAcro: gsxFitS("https://www.primaryarms.com/forward-controls-design-adapter-plate-for-glock-43x-48-mos-acro", "Primary Arms", "retailer", "Forward Controls Design adapter plate for Glock 43X/48 MOS, ACRO")
};
// Smith & Wesson (read 12-18): S&W's three optic fitment guides (2025, linked from its optic-mounts page) and each
// model's own page on S&W's site or store; C&H's pages for the plates S&W's guide leaves to a plate made for the optic.
Object.assign(GSX_FIT_SRC, {
  swFit: gsxFitS("https://www.smith-wesson.com/swopticmounts", "Smith & Wesson", "manufacturer", "Optic mounting: fitment guides for the M&P M2.0 C.O.R.E. plates, the Shield Plus and the direct-cut models (2025)"),
  swOrFs: gsxFitS("https://www.smith-wesson.com/product/m-p-9-m2.0-optics-ready-full-size-series", "Smith & Wesson", "manufacturer", "M&P9 M2.0 Optics Ready Full Size"),
  swOrC: gsxFitS("https://www.smith-wesson.com/product/m-p-9-m2.0-3.6-inch-no-thumb-safety-optics-ready-compact-series", "Smith & Wesson", "manufacturer", "M&P9 M2.0 3.6\" Optics Ready Compact"),
  swThrOr: gsxFitS("https://shop.smith-wesson.com/m-p-9-m2.0-threaded-barrel-optics-ready-full-size", "Smith & Wesson", "manufacturer", "M&P9 M2.0 Threaded Barrel Optics Ready Full Size"),
  swMetal: gsxFitS("https://www.smith-wesson.com/product/m-p-9-m2.0-metal", "Smith & Wesson", "manufacturer", "M&P9 M2.0 Metal"),
  sw10mm: gsxFitS("https://shop.smith-wesson.com/m-p-10mm-m2.0-optics-ready-slide", "Smith & Wesson", "manufacturer", "M&P10mm M2.0 4.6\" (item 13387)"),
  swMetalT: gsxFitS("https://shop.smith-wesson.com/mp-9-metal-with-threaded-barrel", "Smith & Wesson", "manufacturer", "M&P9 M2.0 Metal with Threaded Barrel"),
  swMetalC: gsxFitS("https://shop.smith-wesson.com/m-p-9-m2-0-4-inch-metal-compact-no-thumb-safety", "Smith & Wesson", "manufacturer", "M&P9 M2.0 4\" Metal Compact"),
  swSpec: gsxFitS("https://shop.smith-wesson.com/2023-spec-series", "Smith & Wesson", "manufacturer", "2023 Spec Series M&P9 Metal M2.0"),
  swCc: gsxFitS("https://shop.smith-wesson.com/performance-center-mp9-compact-carry-comp", "Smith & Wesson", "manufacturer", "Performance Center M&P9 M2.0 Compact Carry Comp"),
  swChd: gsxFitS("https://shop.smith-wesson.com/performance-center-m-p-9-m2-0-competitor-hd-no-thumb-safety", "Smith & Wesson", "manufacturer", "Performance Center M&P9 M2.0 Competitor HD (item 14068)"),
  ppCc: gsxFitS("https://www.pewpewtactical.com/smith-wesson-mp-carry-comp-review/", "Pew Pew Tactical", "other", "Review: Smith & Wesson M&P Carry Comp"),
  swAcro: gsxFitS("https://shop.smith-wesson.com/m-p-9-m2-0-metal-with-aimpoint-acro-cut", "Smith & Wesson", "manufacturer", "M&P9 M2.0 Metal with Aimpoint ACRO cut"),
  swSpOr: gsxFitS("https://shop.smith-wesson.com/m-p-9-shield-plus-optics-ready", "Smith & Wesson", "manufacturer", "M&P9 Shield Plus Optics Ready"),
  swSpThr: gsxFitS("https://shop.smith-wesson.com/mp9-shield-plus-with-threaded-barrel", "Smith & Wesson", "manufacturer", "M&P9 Shield Plus with Threaded Barrel"),
  swCsx31: gsxFitS("https://shop.smith-wesson.com/s-w-csx-e-series-3-1-inch", "Smith & Wesson", "manufacturer", "CSX E-Series 3.1\""),
  swCsx36: gsxFitS("https://shop.smith-wesson.com/s-w-csx-e-series-3-6-inch", "Smith & Wesson", "manufacturer", "CSX E-Series 3.6\""),
  chSw509: gsxFitS("https://chpws.com/?p=177477", "C&H Precision Weapons", "manufacturer", "S&W M2.0 C.O.R.E. to Holosun 509T (steel), SWMP-509T-ST"),
  chSw508: gsxFitS("https://chpws.com/product/sw-m2-0-c-o-r-e-to-holosun-508t/", "C&H Precision Weapons", "manufacturer", "S&W M&P 2.0 C.O.R.E. to Holosun 508T, SWMP-508T"),
  chSwAcro: gsxFitS("https://chpws.com/?p=155499", "C&H Precision Weapons", "manufacturer", "S&W M2.0 C.O.R.E. to Aimpoint ACRO (steel), SWMP-ACRO-975-ST"),
  chSwMps: gsxFitS("https://chpws.com/?p=158004", "C&H Precision Weapons", "manufacturer", "S&W M2.0 C.O.R.E. to Steiner MPS (steel), SWMP-MPS-975-ST"),
  egwVenom: gsxFitS("https://egwguns.com/blog/vortex-venom-new-vs-old-footprint", "EGW", "other", "Old Venom vs. new Venom: the footprint changed")
});
// SIG SAUER (read 12-19): SIG's footprint guide (April 2026), each model's own page on sigsauer.com, SIG's optic pages
// and the ROMEO-X manual, SIG's sealing plate; EGW's measurements of the M17 / P320 cut; C&H's pages for its P320 plates.
(function () {
  var D = "2026-12-19";
  var S = function (u, t) { return gsxFitS(u, "SIG SAUER", "manufacturer", t, D); }, C = function (u, t) { return gsxFitS(u, "C&H Precision Weapons", "manufacturer", t, D); };
  Object.assign(GSX_FIT_SRC, {
    sigGuide: S("https://www.sigsauer.com/blog/the-definitive-guide-to-sig-sauer-pistol-red-dot-sights", "The definitive guide to SIG SAUER pistol red dot sights (April 2, 2026)"),
    sigFs: S("https://www.sigsauer.com/p320-full-size.html", "P320 Full-Size"),
    sigC: S("https://www.sigsauer.com/p320-compact.html", "P320 Compact"),
    sigXc: S("https://www.sigsauer.com/p320-xcompact.html", "P320 XCompact"),
    sigXca: S("https://www.sigsauer.com/p320-xcarry.html", "P320 XCarry"),
    sigXcaL: S("https://www.sigsauer.com/p320-xcarry-legion.html", "P320 XCarry Legion"),
    sigX5L: S("https://www.sigsauer.com/p320-xfive-legion.html", "P320 XFive Legion"),
    sigM17: S("https://www.sigsauer.com/p320-m17.html", "P320 M17"),
    sigM18: S("https://www.sigsauer.com/p320-m18.html", "P320 M18"),
    sigAxgL: S("https://www.sigsauer.com/p320-axg-legion.html", "P320 AXG Legion"),
    sigAxgP: S("https://www.sigsauer.com/p320-axg-pro.html", "P320 AXG Pro"),
    sigXten: S("https://www.sigsauer.com/p320-xten.html", "P320-XTEN"),
    sigSpec: S("https://www.sigsauer.com/p320-spectre-comp.html", "P320 Spectre Comp"),
    sigSeal: S("https://www.sigsauer.com/sealing-plate-kit-trijicon-rmr-sro.html", "Sealing plate kit, Trijicon RMR / SRO (1303084-R)"),
    sig365: S("https://www.sigsauer.com/p365-nitron-micro-compact.html", "P365 micro-compact"),
    sig365x: S("https://www.sigsauer.com/p365x.html", "P365X"),
    sig365xl: S("https://www.sigsauer.com/p365-xl.html", "P365-XL"),
    sig365xm: S("https://www.sigsauer.com/p365-xmacro-1.html", "P365-XMACRO"),
    sig365xmc: S("https://www.sigsauer.com/p365-xmacro-stainless-comp.html", "P365-XMACRO Comp"),
    sig365axg: S("https://www.sigsauer.com/p365-axg-legion.html", "P365 AXG Legion"),
    sig365f: S("https://www.sigsauer.com/p365-fuse.html", "P365-FUSE"),
    sig365380: S("https://www.sigsauer.com/p365-380.html", "P365-380"),
    sigP322: S("https://www.sigsauer.com/p322-22-1.html", "P322"),
    sigXlSpec: S("https://www.sigsauer.com/blog/sig-sauer-custom-works-expands-spectre-series-with-p365xl-spectre-comp", "SIG SAUER Custom Works expands the Spectre series with the P365XL Spectre Comp (February 1, 2022)"),
    sigXlSpecSl: S("https://www.sigsauer.com/p365-xl-9mm-spectre-3-1-integrated-compensator-slide-assembly-optic-ready-black.html", "P365-XL 9mm Spectre 3.1\" integrated compensator slide assembly, optic ready"),
    sigR1p: S("https://www.sigsauer.com/romeo1pro-1x30-mm.html", "ROMEO1PRO 1x30mm"),
    sigRxp: S("https://www.sigsauer.com/romeo-x-pro.html", "ROMEO-X PRO"),
    sigRxc: S("https://www.sigsauer.com/romeo-x-compact.html", "ROMEO-X COMPACT"),
    sigRxMan: S("https://www.sigsauer.com/media/sigsauer/resources/OPERATORS-MANUAL-ROMEO-X-PRO-7403919-01-REV10_WEB-FILE.pdf", "ROMEO-X COMPACT and PRO operator's manual"),
    egwM17: gsxFitS("https://egwguns.com/blog/2021/10/28/sig-m17-p320-cut-dimensions", "EGW", "other", "SIG M17 / P320 optic cut dimensions", D),
    chSigFs: C("https://chpws.com/firearm-compatibility/sig-p320-rxp-full-size/", "Firearm compatibility: SIG P320 RXP Full Size"),
    chSigAxgP: C("https://chpws.com/firearm-compatibility/sig-p320-axg-pro/", "Firearm compatibility: SIG P320 AXG Pro"),
    chSigXcaL: C("https://chpws.com/firearm-compatibility/sig-p320-xcarry-legion/", "Firearm compatibility: SIG P320 XCarry Legion"),
    chSigXAcro: C("https://chpws.com/product/sig-p320-x-series-legion-w-romeo1pro-dpp-cut-to-aimpoint-acro-steel/", "SIG P320 X-Series / Legion w/ Romeo1Pro / DPP cut to Aimpoint ACRO (steel)"),
    chSigXMps: C("https://chpws.com/product/sig-p320-x-series-legion-w-romeo1pro-dpp-cut-to-steiner-mps-steel/", "SIG P320 X-Series / Legion w/ Romeo1Pro / DPP cut to Steiner MPS (steel)"),
    chSigX509: C("https://chpws.com/product/sig-p320-x-five-m17-m18-romeo1pro-dpp-cut-to-holosun-509t-steel/", "SIG P320 X-Five / M17 / M18 Romeo1Pro / DPP cut to Holosun 509T (steel)"),
    chSigXEps: C("https://chpws.com/product/sig-p320-x-five-m17-m18-romeo1pro-dpp-cut-to-holosun-eps-eps-carry-scs-carry/", "SIG P320 X-Five / M17 / M18 Romeo1Pro / DPP cut to Holosun EPS / EPS Carry / SCS Carry"),
    chSigXRmr: C("https://chpws.com/product/sig-p320-legion-x-five-m17-m18-w-r1p-dpp-cut-to-rmr-sro-holosun-adapter-plate-w-10-8-rear-sight/", "SIG P320 Legion / X-Five / M17 / M18 w/ R1P / DPP cut to RMR / SRO / Holosun, with 10-8 rear sight")
  });
})();
// Ruger (read 12-19): each model's spec sheet or models page on ruger.com, Ruger's RXM announcement, ShopRuger's pages
// for Ruger's three Ruger-5.7 plates, and C&H's page for its RXM plate for Holosun K sights.
(function () {
  var D = "2026-12-19";
  var R = function (u, t) { return gsxFitS(u, "Ruger", "manufacturer", t, D); };
  Object.assign(GSX_FIT_SRC, {
    rugerRxm: R("https://ruger.com/products/rxm/models.html", "RXM models (Optic Pattern: RMR, DPP, RMSc)"),
    rugerRxmNews: R("https://ruger.com/news/2024-12-11.html", "Ruger and Magpul announce 9mm pistol collaboration (December 11, 2024)"),
    rugerMax9: R("https://ruger.com/products/max-9/specSheets/3514.html", "MAX-9 Model 3514"),
    ruger57: R("https://www.ruger.com/products/ruger57/specSheets/16412.html", "Ruger-5.7 Model 16412"),
    rug90720: gsxFitS("https://shopruger.com/Ruger-57-Optic-Adapter-Plate-Burris-Vortex/productinfo/90720/", "Ruger (ShopRuger)", "manufacturer", "Ruger-5.7 optic adapter plate, Burris / Vortex (90720)", D),
    rug90722: gsxFitS("https://shopruger.com/Ruger-57-Optic-Adapter-Plate-Docter-Meopta-EOTech-Insight-Sights/productinfo/90722/", "Ruger (ShopRuger)", "manufacturer", "Ruger-5.7 optic adapter plate, Docter / Meopta / EOTech / Insight (90722)", D),
    rug90723: gsxFitS("https://shopruger.com/Ruger-57-Optic-Adapter-Plate-JPoint-Sig-Sauer-Shield-Sights/productinfo/90723/", "Ruger (ShopRuger)", "manufacturer", "Ruger-5.7 optic adapter plate, JPoint / SIG SAUER / Shield (90723)", D),
    chRxmK: gsxFitS("https://chpws.com/product/ruger-rxm-to-holosun-407k-507k-ch-edc-edc-enclosed-olight-osight-s-ch-max-hnt-r-max/", "C&H Precision Weapons", "manufacturer", "Ruger RXM to Holosun 407K / 507K (RUG-RXM-RMSc-FIL)", D)
  });
})();
// CZ (read 12-19): CZ's own pages (czfirearms.com: the P-10 series list, the P-10 C OR, P-10 F OR, P-10 S, P-10 F
// Competition Ready, and CZ's 2020 news post on the P-10 M), CZ-USA's shop for its P-10 parts, a retailer (EuroOptic) for
// what CZ-USA's three P-10 plates fit and cost, the plate makers' own pages (EGW, Holosun, Aimpoint, C&H; SIG sells C&H's
// ROMEO-X PRO plate), and two reports on the P-10 F Competition Ready (AmmoLand carries CZ-USA's release; Guns.com).
(function () {
  var D = "2026-12-19";
  var C = function (u, t) { return gsxFitS(u, "CZ (Česká zbrojovka)", "manufacturer", t, D); };
  var CH = function (u, t) { return gsxFitS(u, "C&H Precision Weapons", "manufacturer", t, D); };
  Object.assign(GSX_FIT_SRC, {
    czP10: C("https://www.czfirearms.com/en-us/products/pistols/series-cz-p-10", "CZ P-10 series"),
    czP10cOr: C("https://www.czfirearms.com/en-us/products/pistols/cz-p-10-series/cz-p-10-c-or", "CZ P-10 C OR"),
    czP10fOr: C("https://www.czfirearms.com/en-us/products/pistols/cz-p-10-series/cz-p-10-f-or", "CZ P-10 F OR"),
    czP10s: C("https://www.czfirearms.com/en-us/products/pistols/cz-p-10-series/cz-p-10-s", "CZ P-10 S"),
    czP10fc: C("https://www.czfirearms.com/en-us/products/pistols/cz-p-10-series/cz-p-10-f-competition", "CZ P-10 F Competition Ready"),
    czP10m: C("https://www.czfirearms.com/en-us/news/cz-p-10-micro-new-level-edc-pistol", "CZ P-10 M: a new level of EDC pistol (March 12, 2020)"),
    czusaMag19: gsxFitS("https://shop.cz-usa.com/11440.html", "CZ-USA (shop)", "manufacturer", "Magazine CZ P-10 F, P-09, DWX Full 9mm 19 rd (11440)", D),
    czusaVnm: gsxFitS("https://shop.cz-usa.com/product/czusa-optic-plate-p10-vnm-3/", "CZ-USA (shop)", "manufacturer", "CZUSA Optic Plate P10 VNM 3 (19232)", D),
    eoCzRmr: gsxFitS("https://www.eurooptic.com/cz-usa-optic-plate-p10-rmr-1-19230", "EuroOptic", "retailer", "CZ-USA Optic Plate P10 RMR 1 (19230)", D),
    eoCzVnm: gsxFitS("https://www.eurooptic.com/cz-usa-optic-plate-p10-vnm-3-19232", "EuroOptic", "retailer", "CZ-USA Optic Plate P10 VNM 3 (19232), listed with the DDP 2 (19231) and RMR 1 (19230)", D),
    egwP10: gsxFitS("https://egwguns.com/cz-p-10c-optic-mounts-rmr-407k-507k-eps-carry-509t/", "EGW", "manufacturer", "CZ P-10C optic mounts", D),
    egwP10k: gsxFitS("https://egwguns.com/holosun-k-series-fits-vortex-defender-series-shield-rmsc-rms-sms-leupold-deltapoint-pro-mount-for-cz-shadow-2-compact-shadow-2-p10c-p10f-p10s-optics-ready/", "EGW", "manufacturer", "CZ Shadow 2 & P-10 Optics Ready Holosun K, EPS, RMSc & DPP mount (49375)", D),
    hsP10s509: gsxFitS("https://www.holosun.com/products/509plt-czp10", "Holosun", "manufacturer", "509PLT-CZP10 adapter plate", D),
    hsP10k: gsxFitS("https://www.holosun.com/products/kplt-czp10c", "Holosun", "manufacturer", "KPLT-CZP10C K footprint adapter plate", D),
    aimP10: gsxFitS("https://aimpoint.us/cz-p10-acro-mount-plate/", "Aimpoint (US store)", "manufacturer", "CZ P10 ACRO mount plate (200522)", D),
    chCzC: CH("https://chpws.com/firearm-compatibility/cz-p-10-c/", "Plates for the CZ P-10 C"),
    chCzS: CH("https://chpws.com/firearm-compatibility/cz-p-10-s/", "Plates for the CZ P-10 S"),
    chCzRsh: CH("https://chpws.com/product/v4-mil-leo-cz-p-10-trijicon-rmr-holosun-407c-407c-v2-507c-507c-v2-508t-and-508t-v2/", "CZ P-10 to Trijicon RMR / SRO / Holosun 407C / 507C / 508T (CZ-RSH)"),
    chCzRshSt: CH("https://chpws.com/product/cz-p-10-v4-mil-leo-to-trijicon-rmr-sro-rcr-holosun-407c-507c-508c-508t-steel/", "CZ P-10 to Trijicon RMR / SRO / RCR / Holosun 407C / 507C / 508T (steel)"),
    chCzRxp: CH("https://chpws.com/product/cz-p-10-v4-mil-leo-to-romeo-x-pro/", "CZ P-10 to ROMEO-X PRO (CZ-RXP)"),
    sigChCz: gsxFitS("https://www.sigsauer.com/c-h-precision-mounting-plate-for-the-romeo-x-pro-fits-cz-p-10-pistols.html", "SIG SAUER", "manufacturer", "C&H Precision mounting plate for the ROMEO-X PRO, fits CZ P-10 pistols (8301432)", D),
    chCzAcro: CH("https://chpws.com/product/cz-p-10-v4-mil-leo-to-aimpoint-acro-steel/", "CZ P-10 to Aimpoint ACRO (steel)"),
    chCz509: CH("https://chpws.com/product/cz-p-10-v4-mil-leo-to-holosun-509t-steel/", "CZ P-10 to Holosun 509T (steel)"),
    chCzMps: CH("https://chpws.com/product/cz-p-10-v4-mil-leo-to-steiner-mps-steel/", "CZ P-10 to Steiner MPS (steel)"),
    chCzEps: CH("https://chpws.com/product/cz-p-10-v4-mil-leo-to-holosun-eps-eps-carry-scs-carry/", "CZ P-10 to Holosun EPS / EPS Carry / SCS Carry (CZ-EPS)"),
    chCzK: CH("https://chpws.com/product/cz_507k/", "CZ P-10 to Holosun 407K / 507K (CZ-HOLOk)"),
    chCzDpp: CH("https://chpws.com/product/cz-v4-mil-leo-leupold-delta-point-pro/", "CZ P-10 to Leupold DeltaPoint Pro and EOTech EFLX"),
    ammoP10fc: gsxFitS("https://www.ammoland.com/2021/09/cz-expands-striker-pistol-line-with-new-p-10-f-competition-ready", "AmmoLand (CZ-USA's release)", "other", "CZ expands striker pistol line with new P-10 F Competition Ready (September 2021)", D),
    gunsP10fc: gsxFitS("https://www.guns.com/news/reviews/cz-goes-gold-p-10-f-competition-ready-pistol", "Guns.com", "other", "CZ goes gold: P-10 F Competition Ready pistol (review)", D)
  });
})();
// Taurus (read 12-19): each model's product page on taurususa.com (item numbers: the T.O.R.O. versions carry a P, as in
// 1-GX4MP931 against the standard GX4's 1-GX4M931), Taurus's GX4 T.O.R.O. announcement and GX4 manual (its optic list),
// Taurus's 2021 release for the TX22 Competition (its plates), and the G2c manual for the G2c and G2s.
(function () {
  var D = "2026-12-19";
  var T = function (u, t) { return gsxFitS(u, "Taurus", "manufacturer", t, D); }, P = "https://www.taurususa.com/product/pistols/";
  Object.assign(GSX_FIT_SRC, {
    tauGx4Toro: T(P + "taurus-gx4/taurus-gx4-tm-t-o-r-o-black-9mm-luger", "GX4 T.O.R.O. 9mm micro-compact (1-GX4MP931-10)"),
    tauGx4ToroNews: T("https://www.taurususa.com/new-taurus-gx4-t-o-r-o/", "New Taurus GX4 T.O.R.O. (April 28, 2025)"),
    tauGx4Man: T("https://www.taurususa.com/wp-content/uploads/2025/06/Taurus_Manual_Taurus-GX4.pdf", "GX4 T.O.R.O. instruction manual (compatible red dot sights)"),
    tauGx4: T(P + "taurus-gx4/taurus-gx4-tm-black-9mm-luger-micro-c", "GX4 9mm micro-compact (1-GX4M931-10)"),
    tauGx4xl: T(P + "taurus-gx4/taurus-gx4xl-black-9mm-luger-3-7-in-1", "GX4XL standard (1-GX4XL941-10)"),
    tauGx4xlToro: T(P + "taurus-gx4/taurus-gx4xl-t-o-r-o-riton-sight-black-9mm-luger-3-7-in-11-13-rds/", "GX4XL T.O.R.O. Riton (1-GX4XLP941-R)"),
    tauGx4c: T(P + "taurus-gx4/taurus-gx4-carry-9mm/", "GX4 Carry 9mm compact 15 rds (1-GX4CR941)"),
    tauG3: T(P + "taurus-g3/taurus-r-g3-matte-stainless-9mm-luger-", "G3 matte stainless 9mm full size 10 rds (1-G3B949-10)"),
    tauG3c: T(P + "taurus-g3/taurus-r-g3c-stainless-steel-9mm-luger", "G3C stainless 9mm compact 12 rds (1-G3C939)"),
    tauG3x: T(P + "taurus-g3/taurus-r-g3x-tenifer-matte-black-9mm-l", "G3X Tenifer matte black 9mm 10 rds (1-G3XSR9031-10)"),
    tauG3Tac: T(P + "taurus-g3/taurus-g3-tactical/", "G3 Tactical T.O.R.O. 9mm full size 17 rds (1-G3P941-TAC)"),
    tauTx22: T(P + "taurustx-22/taurustx22/", "TaurusTX 22 Black 22 rds (1-2TX22141)"),
    tauTx22c: T(P + "taurustx-22/taurustx-tm-22-competition-hard-anodized-black-22-lr-black-polymer-frame-16-rounds/", "TaurusTX 22 Competition, 16 rds (1-TX22C151)"),
    tauTx22cNews: T("https://www.taurususa.com/taurus-introduces-optic-ready-competition-22-pistol/", "Taurus introduces optic-ready Competition .22 pistol (January 2021)"),
    tauTx22Cpt: T(P + "taurustx-22/taurustx-22-compact-hard-anodized-black-22-lr-black-polymer-frame-13-rounds/", "TaurusTX 22 Compact, 13 rds (1-TX22131)"),
    tauTh9: T(P + "taurus-th/taurus-r-th-matte-black-brown-9mm-luge", "TH 9mm full size 17 rds (1-TH9041B)"),
    tauThc: T(P + "taurus-th/taurus-r-thc-matte-black-od-green-9mm-luger-compact-17-rds/", "THc 9mm compact 17 rds (1-TH9C031O)"),
    tauTh: T("https://www.taurususa.com/firearms/pistols/taurus-th/", "Taurus TH pistols (TH 40 S&W full size, 15 rds)"),
    tauG2Man: T("https://www.taurususa.com/wp-content/uploads/2025/06/Taurus_Manual_G2c.pdf", "G2c / G2s instruction manual (specifications)")
  });
})();
// Springfield Armory (read 12-19): each model's page on springfield-armory.com (item numbers: the OSP versions end in OSP,
// as in HC9319BOSP against the standard Hellcat's HC9319B), Springfield's Echelon fitment chart and VIS plate page, its
// XD OSP plate page (Plates 1 to 4 with the sights Springfield tested on each), Springfield's releases (Hellcat Pro 2022,
// HEX optics 2021, XD Mod.2 Service 2015), the XD-S Mod.2 OSP page (what the Springfield Micro footprint is), The Armory
// Life's VIS article, American Rifleman's report on the 3" XD Mod.2 (2014) and C&H's Hellcat plate.
(function () {
  var D = "2026-12-19";
  var S = function (u, t) { return gsxFitS(u, "Springfield Armory", "manufacturer", t, D); };
  var W = "https://www.springfield-armory.com/", R = W + "intel/press-releases/", X = W + "xd-series-handguns/", E = W + "echelon-series-handguns/echelon-handguns/";
  Object.assign(GSX_FIT_SRC, {
    sprVisChart: S(W + "wp-content/uploads/vis-fitment-chart-2023-08-03.pdf", "Echelon Variable Interface System fitment chart: direct mount optics, VIS ACRO and Docter plates"),
    sprVisPlate: S("https://store.springfield-armory.com/echelon-variable-interface-system-plate-for-acro-docter-footprint/", "Echelon Variable Interface System plate for ACRO & Docter footprint (EC5077)"),
    sprVisArt: gsxFitS("https://www.thearmorylife.com/how-does-the-echelon-vis-optic-mount-work/", "The Armory Life (Springfield Armory)", "other", "How does the Echelon Variable Interface System optic mount work? (September 29, 2023)", D),
    sprEch45: S(E + "echelon-45-9mm-handgun/", "Echelon 4.5F 9mm (EC9459B-U)"),
    sprEch40: S(E + "echelon-4-compact-9mm-handgun/", "Echelon 4.0C 9mm (EC9409B-U)"),
    sprEch40c: S(E + "echelon-4-compact-comp-9mm-handgun/", "Echelon 4.0C Comp 9mm (EC9409B-U-COMP)"),
    sprHcProOsp: S(W + "hellcat-series-handguns/hellcat-pro-handguns/hellcat-pro-osp-9mm-handgun/", "Hellcat Pro OSP 9mm (HCP9379BOSP)"),
    sprHcProNews: S(R + "springfield-armory-announces-release-of-the-hellcat-pro/", "Springfield Armory announces release of the Hellcat Pro (March 4, 2022)"),
    sprHcOsp: S(W + "hellcat-series-handguns/hellcat-3-micro-compact-handguns/hellcat-3-micro-compact-osp-9mm-handgun/", "Hellcat 3\" Micro-Compact OSP 9mm (HC9319BOSP)"),
    sprHc: S(W + "hellcat-series-handguns/hellcat-3-micro-compact-handguns/hellcat-3-micro-compact-9mm-handgun/", "Hellcat 3\" Micro-Compact 9mm (HC9319B, discontinued)"),
    sprHex: S(R + "announcing-hex-optics-by-springfield-armory/", "Announcing HEX Optics by Springfield Armory (February 23, 2021)"),
    sprXdsOsp: S(X + "xd-s-mod-2-osp-handguns/", "XD-S Mod.2 OSP handguns (Springfield Micro footprint)"),
    sprXdPlate: S("https://store.springfield-armory.com/xd-osp-optic-mounting-plate/", "XD OSP optic mounting plate (XD507), Plates 1 to 4"),
    sprXdmeOsp10: S(X + "xd-m-elite-handguns/xd-m-elite-45-osp-10mm-handgun/", "XD-M Elite 4.5\" OSP 10mm (XDME94510BHCOSP)"),
    sprXdmeOspT: S(X + "xd-m-elite-handguns/xd-m-elite-45-osp-threaded-9mm-handgun/", "XD-M Elite 4.5\" OSP Threaded 9mm (XDMET9459BHCOSP, discontinued)"),
    sprXdme38: S(X + "xd-m-elite-handguns/xd-m-elite-38-compact-9mm-handgun/", "XD-M Elite 3.8\" Compact 9mm (XDME9389CBHC, discontinued)"),
    sprXdme45: S(X + "xd-m-elite-handguns/xd-m-elite-45-9mm-handgun/", "XD-M Elite 4.5\" 9mm (XDME9459BHC, discontinued)"),
    sprXdme525: S(X + "xd-m-elite-handguns/xd-m-elite-525-precision-9mm-handgun/", "XD-M Elite 5.25\" Precision 9mm (XDME95259BHC, discontinued)"),
    sprXds33: S(X + "xd-s-mod-2-handguns/xd-s-mod-2-33-single-stack-9mm-handgun-tritium-sight/", "XD-S Mod.2 3.3\" single stack 9mm, tritium sight (XDSG9339BT, discontinued)"),
    sprXdm2Svc: S(R + "springfield-armory-unveils-latest-xd-mod-2-service-model/", "Springfield Armory unveils latest XD Mod.2 Service Model (September 8, 2015)"),
    arXdm2Sub: gsxFitS("https://americanrifleman.org/content/springfield-introduces-3-subcompact-xd-mod-2", "American Rifleman", "other", "Springfield introduces 3\" subcompact XD Mod.2 (November 14, 2014)", D),
    chSaHolok: gsxFitS("https://chpws.com/product/springfield-hellcat-to-holosun-407k-507k-adapter-plate/", "C&H Precision Weapons", "manufacturer", "Springfield Hellcat w/ RMSc footprint to Holosun 407K / 507K (SAHC-HOLOk)", D)
  });
})();
// Heckler & Koch (read 12-19): HK USA's model pages (VP9A1 F and K: every model Optics Ready or Optics Equipped, with HK's
// plate list; VP9 Match; VP9L OR; VP9SK, discontinued; the CC9 and its spec table), HK's VP series operator's manual (2021:
// the models before the VP9A1, with and without the optics cut), HK's VP9SK release (2017), HK's webshop pages for the VP9
// OR plates (plates 06 and 07 only at a retailer, Midwest Gun Works), Holosun's full-size EPS page and American
// Rifleman's VP9 Match review.
(function () {
  var D = "2026-12-19";
  var H = function (u, t) { return gsxFitS(u, "Heckler & Koch USA", "manufacturer", t, D); };
  var P = "https://hk-usa.com/product/", WS = "https://us.hkwebshop.com/hkstorefront/hk/", A = "Handgun-Parts/Handgun-Accessories/";
  var M = function (n, t) { return gsxFitS("https://www.midwestgunworks.com/page/mgwi/prod/" + n, "Midwest Gun Works", "retailer", t, D); };
  Object.assign(GSX_FIT_SRC, {
    hkVp9a1F: H(P + "vp9a1-f/", "VP9A1 F: Optics Ready and Optics Equipped models; optic plate options 01 to 07, EPS plate, 509T plate"),
    hkVp9a1K: H(P + "vp9a1-k/", "VP9A1 K: Optics Ready and Optics Equipped models"),
    hkMatch: H(P + "vp9-match/", "VP9 Match: Optics Ready models, mounting plates sold separately"),
    hkVp9lOr: H(P + "vp9l-or-leo/", "VP9L OR"),
    hkVp9sk: H(P + "vp9sk/", "VP9SK - Discontinued"),
    hkVp9skNews: H("https://hk-usa.com/2017/04/24/hks-striker-fired-vp9sk-introduced/", "HK's striker fired VP9SK introduced (April 24, 2017)"),
    hkVpMan: H("https://hk-usa.com/wp-content/uploads/2023/09/VP-Series-Operator-Manual-3_2021.pdf", "VP series operator's manual, 2021 (VP9, VP9 Optic Ready, VP9 Tactical and Tactical OR, VP9L and VP9L OR, VP9SK)"),
    hkCc9: H(P + "cc9/", "CC9: Optics Ready and Optics Equipped (Vortex Defender CCW, VTX CCW) models"),
    hkCc9Spec: H("https://hk-usa.com/?p=6705", "CC9 specifications: \"RMSc / 407k footprint\""),
    hkWsP2: H(WS + "en/" + A + "VP9-Optics-Plate-%232/p/50254262", "HK webshop: Optics Plate #2 for VP9 Optic Ready Models (50254262)"),
    hkWsP4: H(WS + "en/" + A + "Optics-Plate-%234-for-VP-Optics-Ready-Models/p/50254264", "HK webshop: Optics Plate #4 for VP Optics Ready Models (50254264)"),
    hkWsP5: H(WS + "de/" + A + "Optics-Plate-%235-for-VP9-Optic-Ready-Models/p/50254265", "HK webshop: Optics Plate #5 for VP9 Optic Ready Models (50254265)"),
    hkWsK: H(WS + "de/" + A + "Holosun-K-Optics-plate-for-VP9-OR-Models/p/51000381", "HK webshop: Holosun K Optics plate for VP9 OR Models (51000381)"),
    hkWs509: H(WS + "en/" + A + "509T-Optics-plate-for-VP9-OR-Models/p/51000792", "HK webshop: 509T Optics plate for VP9 OR Models (51000792)"),
    hkWsMatch: H(WS + "en/Handgun-Parts/c/400?q=:relevance:model:VP9+Match+OR+", "HK webshop: parts for the VP9 Match OR"),
    mgwHk6: M("50257961", "Heckler and Koch VP9 Optics Ready Mounting Plate #6, Aimpoint ACRO"),
    mgwHk7: M("50236732", "Heckler and Koch VP9 Optics Ready Mounting Plate #7, Shield RMSc"),
    holoEpsFull: gsxFitS("https://www.holosun.com/products/pistol-sights/eps/eps-red-2.html", "Holosun", "manufacturer", "EPS (full size), red 2 MOA: direct mount, K footprint", D),
    arMatch: gsxFitS("https://americanrifleman.org/content/review-heckler-koch-vp9-match", "American Rifleman", "other", "Review: Heckler & Koch VP9 Match (January 2, 2024)", D)
  });
})();
// FN (read 12-19): FN America's model pages and releases (509, 509 Compact and 509 Midsize, with no optics cut named;
// the 509 MRD and Tactical models, 510 and 545 MRD and Tactical, Five-seveN MRD, Reflex, Reflex MRD and Reflex XL MRD),
// FN's Optics Mounting Quick Setup Reference Guide (MRD plates 501 to 504, inserts, screw sets; a copy at Midwest Gun
// Works, the seller FN's parts page links), FN's parts there, Holosun's and C&H's FN plates, and the reviews that list
// what comes in the box where FN's own page does not (509 Tactical, 509 Compact MRD, 509 Midsize MRD, Five-seveN MRD).
(function () {
  var D = "2026-12-19";
  var F = function (u, t) { return gsxFitS(u, "FN America", "manufacturer", t, D); };
  var P = "https://fnamerica.com/products/pistols/", S = "https://fnamerica.com/products/fn-509-series/", R = "https://fnamerica.com/press-releases/";
  var C = function (slug, t) { return gsxFitS("https://chpws.com/product/" + slug + "/", "C&H Precision Weapons", "manufacturer", t, D); };
  var O = function (u, pub, t) { return gsxFitS(u, pub, "other", t, D); };
  var M = function (u, t) { return gsxFitS("https://www.midwestgunworks.com/" + u, "Midwest Gun Works", "retailer", t, D); };
  Object.assign(GSX_FIT_SRC, {
    fn509: F(P + "fn-509/", "FN 509: fixed 3-dot luminescent sights (no optics cut named)"),
    fn509c: F(P + "fn-509-compact/", "FN 509 Compact: low-profile sights with a high-visibility front dot (no optics cut named)"),
    fn509cNews: F(R + "fn-509-family-expands-with-concealed-carry-compact-model/", "FN 509 family expands with concealed carry Compact model (January 18, 2021)"),
    fn509m: F(P + "fn-509-midsize/", "FN 509 Midsize: fixed 3-dot luminescent sights (no optics cut named)"),
    fn509cMrd: F(S + "fn-509-compact-mrd/", "FN 509 Compact MRD: Low Profile Optics Mounting System with plate adapters"),
    fn509cMrdC: F(P + "fn-509-compact-mrd-comp/", "FN 509 Compact MRD with compensator: Low Profile Optics Mounting System with plate adapters"),
    fn509ct: F(S + "fn-509-compact-tactical-blk/", "FN 509 Compact Tactical: suppressor-height Trijicon night sights, 4.32\" threaded barrel"),
    fn509ctNews: F(R + "fn-releases-fn-509-compact-tactical/", "FN releases FN 509 Compact Tactical (May 19, 2020): ships with the optics-mounting kit"),
    fn509mMrd: F(P + "fn-509-midsize-mrd/", "FN 509 Midsize MRD: plate adapters, all-black co-witness sights, flatter-face trigger"),
    fn509mt: F(P + "fn-509-midsize-tactical/", "FN 509 Midsize Tactical: suppressor-height 3-dot night sights, 4.5\" threaded barrel"),
    fn509mtLp: F("https://fnamerica.com/509-midsize-tactical/", "FN 509 Midsize Tactical: \"Included adapter plates\""),
    fn509t: F(P + "fn-509-tactical/", "FN 509 Tactical: suppressor-height Trijicon night sights, 4.5\" threaded barrel"),
    fn509e: F(S + "fn-509-ls-edge/", "FN 509 LS Edge: four MRD mounting plates in the box"),
    fn510: F("https://fnamerica.com/pistols/fn-510-series/", "FN 510 series: the 510 MRD and 510 Tactical, optics-ready slides"),
    fn510Mrd: F(P + "fn-510-mrd/", "FN 510 MRD: four MRD mounting plates in the box"),
    fn510t: F(P + "fn-510-tactical/", "FN 510 Tactical: four MRD mounting plates in the box"),
    fn545Mrd: F(P + "fn-545-mrd/", "FN 545 MRD: four MRD mounting plates in the box"),
    fn545t: F(P + "fn-545-tactical/", "FN 545 Tactical: four MRD mounting plates in the box"),
    fnMrdNews: F(R + "fn-extends-line-of-big-bore-pistols-with-new-mrd-models/", "FN extends line of big bore pistols with new MRD models (August 8, 2023)"),
    fnTacNews: F(R + "fn-unveils-the-fn-510-tactical-and-fn-545-tactical/", "FN unveils the FN 510 Tactical and FN 545 Tactical (January 10, 2023)"),
    fn57: F(P + "fn-five-seven-mrd/", "FN Five-seveN MRD: slide cut for most optics on a series of plates"),
    fn57News: F(R + "fns-five-seven-pistol-receives-major-upgrade/", "FN's Five-seveN pistol receives major upgrade (June 13, 2022): plates and screws included"),
    fnRefl: F(P + "fn-reflex/", "FN Reflex (no optics cut)"),
    fnReflMrd: F(P + "fn-reflex-mrd/", "FN Reflex MRD: optics-ready slide for Shield RMSc or Holosun 507K footprint sights"),
    fnReflXl: F(P + "fn-reflex-xl-mrd/", "FN Reflex XL MRD: optics-ready slide for Shield RMSc or Holosun 507K footprint sights"),
    fnGuide: gsxFitS("https://www.midwestgunworks.com/mm5/graphics/00000001/FN_Optics_Mounting_Quick_Setup_Reference_Guide.pdf", "FN America", "manufacturer", "FN Optics Mounting Quick Setup Reference Guide: MRD plates 501 to 504, inserts and screw sets (a copy at Midwest Gun Works)", D),
    fnParts: F("https://fnamerica.com/fn-accessories-lp/", "FN Parts & Accessories: FN OEM replacement parts through Midwest Gun Works"),
    mgwFnPl: M("fn-509-mrd-plates.html", "FN MRD plates 501 to 504 (FN's own parts)"),
    mgwFn520: M("page/mgwi/prod/20-100399", "FN 509 Aimpoint Acro MRD Kit (520)"),
    si509t: O("https://shootingillustrated.com/content/review-fn-america-fn-509-tactical", "Shooting Illustrated", "Review: FN America FN 509 Tactical"),
    ath509c: O("https://athlonoutdoors.com/article/fn-509-compact-mrd/", "Athlon Outdoors", "FN 509 Compact MRD"),
    guns509m: O("https://www.guns.com/news/2019/10/10/fn-509-midsize-mrd-review", "Guns.com", "FN 509 Midsize MRD review"),
    ar57: O("https://www.americanrifleman.org/content/preview-fn-five-seven-mrd", "American Rifleman", "Preview: FN Five-seveN MRD"),
    tfbAcroP2: O("https://www.thefirearmblog.com/blog/2021/09/29/tfb-review-the-new-aimpoint-acro-p-2/", "The Firearm Blog", "TFB review: the new Aimpoint ACRO P-2 (the P-1's footprint and interface)"),
    hsFn509k: gsxFitS("https://holosun.com/products/kplt-fn509", "Holosun", "manufacturer", "KPLT-FN509 K footprint adapter plate: FN 509 optics-ready slides, 407K / 507K", D),
    hsFn509t: gsxFitS("https://holosun.com/products/509plt-fn509t", "Holosun", "manufacturer", "509PLT-FN509T adapter plate: FN 509 Tactical, Holosun 509 series", D),
    chFn: gsxFitS("https://chpws.com/supported-firearm-brand/fn/", "C&H Precision Weapons", "manufacturer", "C&H plates for FN pistols", D),
    chFnMps: C("fn-509-fn-510-and-fn-545-v4-mil-leo-to-steiner-mps-steel", "FN 509, 510 and 545 V4 MIL/LEO to Steiner MPS (steel)"),
    chFnAcro: C("fn-509-fn-510-and-fn-545-v4-mil-leo-to-aimpoint-acro-steel", "FN 509, 510 and 545 V4 MIL/LEO to Aimpoint ACRO, C&H DUTY / DUTY-XL (steel)"),
    chFn509: C("fn-509-fn-510-and-fn-545-v4-mil-leo-to-holosun-509t-steel", "FN 509, 510 and 545 V4 MIL/LEO to Holosun 509T (steel)"),
    chFnEps: C("fn-509-fn-510-and-fn-545-v4-mil-leo-to-holosun-eps-eps-carry-scs-carry", "FN 509, 510 and 545 V4 MIL/LEO to Holosun EPS / EPS Carry / SCS Carry"),
    chFnDpp: C("fn509t-dpp", "FN 509, 510 and 545 V4 MIL/LEO to Leupold Delta Point Pro and EOTech EFLX"),
    chFnK: C("fn509t-holok", "FN 509, 510 and 545 V4 MIL/LEO to Holosun 407K / 507K / Vortex Defender CCW / C&H EDC / Olight Osight S"),
    chFnRsh: C("fn509t-rsh", "FN 509, 510 and 545 V4 MIL/LEO to Trijicon RMR / SRO / RCR, Holosun 407C / 507C / 507Comp / 508T"),
    ch57K: C("fn-5-7-to-holosun-holosun-407k-507k-vortex-ccw-ch-edc-edc-enclosed", "FN 5-7 to Holosun 407K / 507K / Vortex CCW / C&H EDC / Olight Osight S"),
    ch57Eps: C("fn-5-7-to-holosun-eps-eps-carry-scs-carry", "FN 5-7 to Holosun EPS / EPS Carry / SCS Carry"),
    ch57Dpp: C("fn-5-7-to-leupold-dpp-eotech-eflx", "FN 5-7 to Leupold DPP / EOTech EFLX"),
    ch57Acro: C("fn-5-7-to-aimpoint-acro-steel", "FN 5-7 to Aimpoint ACRO (steel)"),
    ch57509: C("fn-5-7-to-holosun-509t-steel", "FN 5-7 to Holosun 509T (steel)")
  });
})();
// Walther (read 12-19). waltherarms.com turns automated readers away, so Walther's model pages could not be read;
// stored copies of Walther's own shop pages (the PDP's second-generation plates, ZR Tactical's K-Series plate), blog
// posts (the second-generation plate system; red dots on the PPQ and PPS), plate request page and Steel Frame 4.5" page
// could. What each model ships with comes from reviews (American Rifleman, Shooting Illustrated, Outdoor Life,
// Guns.com, Hook & Barrel, GunMag Warehouse, The Firearm Blog), with C&H's list of Walther plates and SIG's C&H plate
// for its ROMEO-X PRO on the PDP 2.0.
(function () {
  var D = "2026-12-19";
  var W = function (u, t) { return gsxFitS(u, "Walther Arms", "manufacturer", t, D); };
  var C = function (slug, t) { return gsxFitS("https://chpws.com/product/" + slug + "/", "C&H Precision Weapons", "manufacturer", t, D); };
  var O = function (u, pub, t) { return gsxFitS(u, pub, "other", t, D); };
  Object.assign(GSX_FIT_SRC, {
    walGen2: W("https://waltherarms.com/?p=34702", "Walther PDP optic plate mounting system (second generation): on all new PDP models from 2022"),
    walReq: W("https://waltherarms.com/optic-plate-request", "Walther optic plate request (a promotion to 12/31/2026; Q-Series, PDP G1 and PDP G2 cuts)"),
    walPpq: W("https://waltherarms.com/?p=31924", "Add a red dot to your PPQ or PPS: standard PPQ and PPS slides are not cut for optics"),
    walSf: W("https://waltherarms.com/?p=58760", "PDP Full Size Steel Frame 4.5\" (2872285): three 18-round magazines, Performance Duty Trigger"),
    walRmr: W("https://mail.waltherarms.com/shop/optic-plates/pdp-gen2-aluminum-optic-mounting-plate-footprint-rmr", "PDP Gen2 aluminum optic mounting plate, RMR footprint (5136196)"),
    walDpp: W("https://mail.waltherarms.com/shop/optic-plates/walther-pdp-gen-2-optic-mounting-plate-footprint-leupold-dpp", "PDP Gen 2 optic mounting plate, Leupold DPP footprint (5136195)"),
    walAcro: W("https://waltherarms.com/shop/walther-pdp-gen-2-optic-mounting-plate-footprint-aimpoint-acro", "PDP Gen 2 optic mounting plate, Aimpoint ACRO footprint (2870037)"),
    wal509: W("https://mail.waltherarms.com/shop/optic-plates/walther-pdp-gen-2-optic-mounting-plate-footprint-509t", "PDP Gen 2 optic mounting plate, 509T footprint (2870045)"),
    walDoc: W("https://waltherarms.com/shop/walther-pdp-gen2-optic-plate-footprint-doctor", "PDP Gen2 optic plate, Docter footprint (5136213)"),
    walK: W("https://waltherarms.com/shop/k-series-pdp-2-0-plate", "K-Series PDP 2.0 plate (5136849, made by ZR Tactical Solutions)"),
    arPdpC: O("https://www.americanrifleman.org/content/rifleman-review-walther-arms-pdp-compact", "American Rifleman", "Rifleman Review: Walther Arms PDP Compact"),
    siPdp: O("https://www.shootingillustrated.com/articles/2021/3/5/review-walther-pdp-handgun-in-9-mm", "Shooting Illustrated", "Review: Walther PDP handgun in 9 mm"),
    olPdpF: O("https://www.outdoorlife.com/guns/walther-pdp-f-review/", "Outdoor Life", "Walther PDP F review"),
    siPdpFPro: O("https://www.shootingillustrated.com/content/review-walther-pdp-f-pro-series/", "Shooting Illustrated", "Review: Walther PDP-F Pro Series"),
    gunsProSd: O("https://www.guns.com/news/reviews/walther-pdp-pro-sd-compact-handgun", "Guns.com", "Walther PDP Pro SD Compact review"),
    gunsMatch: O("https://www.guns.com/news/reviews/walther-polymer-framed-pdp-match", "Guns.com", "Walther polymer-framed PDP Match review"),
    hbMatch: O("https://www.hookandbarrel.com/news/walther-pdp-match-pistol-review", "Hook & Barrel", "Walther PDP Match pistol review"),
    gmwSf: O("https://gunmagwarehouse.com/blog/walther-releases-pdp-steel-frame-pistols/", "GunMag Warehouse", "Walther releases PDP Steel Frame pistols"),
    siSfm: O("https://www.shootingillustrated.com/content/review-walther-pdp-match-steel-frame-pistol/", "Shooting Illustrated", "Review: Walther PDP Match Steel Frame pistol"),
    osPdp: gsxFitS("https://www.optics-spot.com/blogs/base/walther-pdp-optics-ready-plates-versions-explained", "Optics Spot", "retailer", "Walther PDP optics ready plates: 1.0 and 2.0 versions explained", D),
    arWmp: O("https://americanrifleman.org/content/review-walther-wmp", "American Rifleman", "Review: Walther WMP"),
    tfbWmp: O("https://www.thefirearmblog.com/blog/2022/06/27/rimfire-report-walther-wmp-review/", "The Firearm Blog", "The Rimfire Report: Walther WMP 22WMR pistol review"),
    siPps: O("https://www.shootingillustrated.com/articles/2018/2/20/new-for-2018-walther-arms-pps-m2-rmsc", "Shooting Illustrated", "New for 2018: Walther Arms PPS M2 RMSc (its slide milled for the Shield RMSc)"),
    sigRxpPdp: gsxFitS("https://www.sigsauer.com/walther-defense-pdp-2-0-romeo-x-pro-aluminum-sight-plate-assembly-c-h-precision.html", "SIG SAUER", "manufacturer", "C&H Precision mounting plate for the ROMEO-X PRO, Walther PDP 2.0 (8301434)", D),
    chWal: gsxFitS("https://chpws.com/supported-firearm-brand/walther/", "C&H Precision Weapons", "manufacturer", "C&H plates for Walther pistols", D),
    chPdpRsh: C("walther-defense-pdp-2-0-to-trijicon-rmr-sro-holosun-407c-507c-508c-508t-steel", "Walther DEFENSE PDP 2.0 to Trijicon RMR / RMR HD / SRO / RCR, Holosun 407C / 507C / 508T (steel)"),
    chPdpK: C("walther-defense-pdp-2-0-to-holosun-407k-507k-eps-eps-carry-preorder", "Walther DEFENSE PDP 2.0 to Holosun 407K / 507K, C&H EDC, Olight Osight S"),
    chPdpEps: C("walther-defense-pdp-2-0-to-holosun-eps-eps-carry-scs-carry", "Walther DEFENSE PDP 2.0 to Holosun EPS / EPS Carry / SCS Carry"),
    chPdpDpp: C("walther-defense-pdp-2-0-to-leupold-dpp-preorder", "Walther DEFENSE PDP 2.0 to Leupold DeltaPoint Pro and EOTech EFLX"),
    chPdpVen: C("walther-defense-pdp-2-0-to-vortex-viper-venom-preorder", "Walther DEFENSE PDP 2.0 to Vortex Viper / Venom"),
    chPdpDst: C("walther-defense-pdp-2-0-to-vortex-venom-enclosed-defender-st-defender-st-enclosed-defender-xl", "Walther DEFENSE PDP 2.0 to Vortex Venom Enclosed, Defender-ST, Defender-ST Enclosed, Defender-XL"),
    chPdpAcro: C("walther-defense-pdp-2-0-to-aimpoint-acro-ch-duty-duty-xl-steel", "Walther DEFENSE PDP 2.0 to Aimpoint ACRO, C&H DUTY / DUTY-XL (steel)"),
    chPdpMps: C("walther-defense-pdp-2-0-to-steiner-mps-steel", "Walther DEFENSE PDP 2.0 to Steiner MPS (steel)"),
    chPdp509: C("walther-defense-pdp-2-0-to-holosun-509t-steel", "Walther DEFENSE PDP 2.0 to Holosun 509T (steel)"),
    chWmpK: C("walther-wmp-to-holosun-407k-507k-vortex-ccw-ch-edc-edc-enclosed", "Walther WMP to Holosun 407K / 507K, Vortex CCW, C&H EDC / EDC Enclosed, Olight Osight S"),
    chWmpRsh: C("walther-wmp-to-trijicon-rmr-sro-rcr-holosun-407c-507c-507comp-508t-ch-edc-xl-comp", "Walther WMP to Trijicon RMR / SRO / RCR, Holosun 407C / 507C / 507Comp / 508T"),
    chWmpAcro: C("walther-wmp-aimpoint-acro-ch-duty-duty-xl-steel", "Walther WMP to Aimpoint ACRO, C&H DUTY / DUTY-XL (steel)")
  });
})();
// Beretta (read 12-19): beretta.com's model pages (APX A1 Full Size, Compact, Compact Tactical, Full Size Tactical,
// Carry), its optic plates page and the plate kit pages; Midwest Gun Works (a Beretta parts seller) for materials and
// the Leupold kit Beretta no longer lists; reviews for what ships with each model. C&H's Beretta page could not be read.
(function () {
  var D = "2026-12-19";
  var B = function (u, t) { return gsxFitS(u, "Beretta", "manufacturer", t, D); };
  var M = function (code, t) { return gsxFitS("https://www.midwestgunworks.com/page/mgwi/prod/" + code, "Midwest Gun Works", "retailer", t, D); };
  var O = function (u, pub, t) { return gsxFitS(u, pub, "other", t, D); };
  Object.assign(GSX_FIT_SRC, {
    berFs: B("https://www.beretta.com/en-us/apx-a1-full-size/", "APX A1 Full Size (FA0055): red dot optic-ready slide; plate kits for Leupold, C-More, Aimpoint, Burris & Docter, Trijicon and a blank cover"),
    berC: B("https://beretta.com/en-us/apx-a1-compact", "APX A1 Compact (FA0053): optic-ready slide, red fibre-optic front and fully serrated rear sight"),
    berCt: B("https://www.beretta.com/en-us/product/apx-a1-compact-tactical-FA0054", "APX A1 Compact Tactical (FA0054): red dot optic-ready, 1/2x28 threaded barrel, suppressor-height sights"),
    berFst: B("https://www.beretta.com/en-us/apx-a1-full-size-tactical/", "APX A1 Full Size Tactical (FA0056): red dot optic-ready, 1/2x28 threaded barrel, three 21-round magazines, blacked-out suppressor-height sights"),
    berCarry: B("https://www.beretta.com/en-us/beretta-apx-a1-carry", "APX A1 Carry (FA0052): red dot optic-ready slide for Burris, C-More, Shield and Holosun plates, sold separately"),
    berPlates: B("https://www.beretta.com/en-us/gun-accessories/pistol-accessories/optic-plates", "Beretta optic plates: APX A1 kits (Trijicon, Burris & Docter, Aimpoint, blank cover) and APX A1 Carry kits (Holosun K Series, Burris / Vortex / Docter, Shield, C-More)"),
    berTrij: B("https://beretta.com/en-us/product/beretta-apx-a1-red-dot-optic-plate-kit--trijicon-footprint-E03057", "APX A1 red dot optic plate kit, Trijicon footprint (E03057)"),
    berAim: B("https://www.beretta.com/en-us/product/beretta-apx-a1-red-dot-optic-plate-kit--aimpoint-footprint-E03059", "APX A1 red dot optic plate kit, Aimpoint footprint (E03059)"),
    berDoc: B("https://beretta.com/en-us/product/beretta-apx-a1-red-dot-optic-plate-kit--burris-amp-docter-footprint-E03055", "APX A1 red dot optic plate kit, Burris & Docter footprint (E03055)"),
    berCK: B("https://www.beretta.com/en-us/product/beretta-apx-a1-carry-red-dot-optic-plate-kit--holosun-k-series-footprint-EUS03063", "APX A1 Carry red dot optic plate kit, Holosun K Series footprint (EUS03063)"),
    berCS: B("https://www.beretta.com/en-us/product/beretta-apx-a1-carry-red-dot-optic-plate-kit--shield-footprint-EUS03062", "APX A1 Carry red dot optic plate kit, Shield footprint (EUS03062)"),
    mgwTrij: M("e03057", "Beretta APX A1 / APX A1 Compact RDO plate kit, Trijicon (E03057)"),
    mgwAim: M("e03059", "Beretta APX A1 / APX A1 Compact RDO plate kit, Aimpoint (E03059)"),
    mgwLeu: M("e03056", "Beretta APX A1 / APX A1 Compact RDO plate kit, Leupold (E03056)"),
    mgwCK: M("eus03063", "Beretta APX Carry A1 RDO plate kit, Holosun K Series (EUS03063)"),
    mgwCS: M("eus03062", "Beretta APX Carry A1 RDO plate kit, Shield RMS-C (EUS03062)"),
    mgwCD: M("eus03061", "Beretta APX Carry A1 RDO plate kit, Burris & Docter (EUS03061)"),
    eoLeu: gsxFitS("https://www.eurooptic.com/beretta-apx-a1-red-dot-optic-plate-kit-w-leupold-footprint-e03056", "Euro Optic", "retailer", "Beretta APX A1 red dot optic plate kit with Leupold footprint (E03056)", D),
    osApx: gsxFitS("https://www.optics-spot.com/collections/red-dot-plates-for-beretta-apx-a1", "Optics Spot", "retailer", "Optics ready plates for the Beretta APX A1", D),
    siFs: O("https://www.shootingillustrated.com/content/beretta-apx-a1-full-size-review-a-new-italian-classic/", "Shooting Illustrated", "Beretta APX A1 Full Size review: a new Italian classic?"),
    athCt: O("https://athlonoutdoors.com/article/beretta-apx-a1-compact-tactical/", "Athlon Outdoors", "Beretta APX A1 Compact Tactical"),
    arFst: O("https://www.americanrifleman.org/content/review-beretta-apx-a1-full-size-tactical/", "American Rifleman", "Review: Beretta APX A1 Full Size Tactical"),
    siFst: O("https://www.shootingillustrated.com/content/first-look-beretta-apx-a1-tactical-pistol", "Shooting Illustrated", "First Look: Beretta APX A1 Tactical pistol"),
    siCarry: O("https://www.shootingillustrated.com/content/beretta-apx-a1-carry-review", "Shooting Illustrated", "Beretta APX A1 Carry review"),
    hgCarry: O("https://handgunsmag.com/editorial/beretta-apx-a1-carry-full-review/461592", "Handguns", "Beretta APX A1 Carry: full review"),
    gunsCarry: O("https://www.guns.com/news/2021/10/05/new-beretta-apx-a1-carry-optics-ready", "Guns.com", "New: Beretta APX A1 Carry, optics ready")
  });
})();
// Canik (read 12-19): canik.com's model pages (METE SFx, METE SFT, METE MC9, TP9 SFx, TP9 Elite SC, SFx Rival, SFx
// Rival-S), its optic interface plates page and its Elite Combat news; Midwest Gun Works (Canik's parts seller) for the
// numbered plates' footprints, which Canik's plate page does not name; reviews for what ships with each model and where
// the rear sight sits.
(function () {
  var D = "2026-12-19";
  var K = function (u, t) { return gsxFitS(u, "Canik", "manufacturer", t, D); };
  var M = function (code, t) { return gsxFitS("https://www.midwestgunworks.com/page/mgwi/prod/" + code, "Midwest Gun Works", "retailer", t, D); };
  var O = function (u, pub, t) { return gsxFitS(u, pub, "other", t, D); };
  Object.assign(GSX_FIT_SRC, {
    cnkMeteSfx: K("https://canik.com/products/mete-sfx", "METE SFx: co-witness optics-ready slide cut for the Shield RMSc and Trijicon RMR; an RMR and RMS/RMSc footprint after serial 26BY00001 (RMRcc and RMS/RMSc before); 3 optic interfaces in the case"),
    cnkMeteSft: K("https://canik.com/products/mete-sft", "METE SFT: co-witness optics-ready cut; an RMR and RMS/RMSc footprint after serial 25CC08376 (RMRcc and RMS/RMSc before); 3 optics bases in the case"),
    cnkMc9: K("https://canik.com/products/mete-mc9", "METE MC9: optic-ready interface, 3.18-inch barrel, 12 and 15-round magazines"),
    cnkTp9Sfx: K("https://canik.com/products/tp9-sfx", "TP9 SFx: optics-ready slide with one adapter plate; optic footprint updated to the RMR after serial 26BC00001"),
    cnkEliteSc: K("https://canik.com/products/tp9-elite-sc", "TP9 Elite SC: optic-ready interface, compatible with the Shield RMSc and Canik's ONYXc and PHANTOMc"),
    cnkRival: K("https://canik.com/products/sfx-rival", "SFx Rival: optic plate system (Shield RMSc, Trijicon RMR, DeltaPoint Pro, Vortex Venom named); 3 optic interfaces in the case"),
    cnkRivalS: K("https://canik.com/global/products/sfx-rival-s", "SFx Rival-S: steel frame, 5-inch barrel, 18+1"),
    cnkEcNews: K("https://canik.com/global/news/canik-elite-combat-setting-a-high-bar", "Canik Elite Combat: setting a high bar (four optics bases in the box; the rear sight on the removable red dot plate)"),
    cnkPlates: K("https://www.canik.com/products/canik-optic-interface-r4-pacn0713", "Canik optic interface plates for the TP9, SFx Rival and Rival-S: #02 and #04 (TP9 SFx, Elite Combat); #R02, #R03, #R04, #R06 and #R04C (SFx Rival, Rival-S)"),
    cnkR4c: K("https://www.canik.com/products/canik-optic-interface-r4c-black-pacn0716", "Canik optic interface R04C, black (PACN0716): SFx Rival and Rival-S, blacked-out rear sight"),
    mgwI1: M("pacn0700", "Canik SFX, Elite Combat optic plate #1, Vortex Viper/Venom, Docter, Burris FastFire, Meopta, Insight (PACN0700)"),
    mgwI2: M("pacn0701", "Canik SFX, Elite Combat optic plate #2, Trijicon RMR (PACN0701)"),
    mgwI4: M("pacn0703", "Canik SFX, Elite Combat optic plate #4, Leupold Delta Point Pro, RMS Shield, JP Jpoint (PACN0703)"),
    mgwI5: M("pacn0706", "Canik SFX, Elite Combat optic plate #5, Aimpoint ACRO-C1 (PACN0706)"),
    mgwR1: M("pacn0710", "Canik SFX Rival optic plate #1, Vortex Viper/Venom, Docter, Burris FastFire, Meopta, Insight (PACN0710)"),
    mgwRival: gsxFitS("https://www.midwestgunworks.com/canik-rival/parts.html", "Midwest Gun Works", "retailer", "Canik SFX Rival parts: optic plates #2 Trijicon RMR, #3 C-More, #4 Leupold Delta Point Pro / RMS Shield / JP Jpoint, #5 Aimpoint ACRO-C1", D),
    aimC1: gsxFitS("https://www.aimpoint.com/products/acro-c-1-35-moa-red-dot-reflex-sight-with-integrated-acro-interface/", "Aimpoint", "manufacturer", "ACRO C-1 3.5 MOA red dot reflex sight with integrated ACRO interface", D),
    egwFp: O("https://egwguns.com/pistol-and-red-dot-mounts/mounts-by-red-dot/leupold-deltapoint-jpoint-shield-rms/", "EGW", "Leupold DeltaPoint Pro & Shield RMSc mounts (the footprints are not identical)"),
    gaSfx: O("https://gunsamerica.com/digest/canik-tp9-sfx-full-review/", "GunsAmerica", "Built for speed: Canik TP9 SFx full review"),
    siEc: O("https://www.shootingillustrated.com/articles/2019/7/30/review-canik-tp9-elite-combat", "Shooting Illustrated", "Review: Canik TP9 Elite Combat"),
    arEliteSc: O("https://www.americanrifleman.org/articles/2020/2/13/review-canik-tp9-elite-sc/", "American Rifleman", "Review: Canik TP9 Elite SC"),
    arMc9: O("https://americanrifleman.org/content/review-canik-mete-mc9", "American Rifleman", "Review: Canik Mete MC9"),
    recMc9: O("https://www.recoilweb.com/canik-mete-mc9-review-179358.html", "Recoil", "Canik METE MC9 review"),
    recMete: O("https://www.recoilweb.com/review-canik-sfx-mete-sft-173432.html", "Recoil", "Review: Canik SFx METE and METE SFT"),
    athMete: O("https://athlonoutdoors.com/article/canik-mete-sfx/", "Athlon Outdoors", "Canik METE SFx"),
    siMeteSf: O("https://www.shootingillustrated.com/content/review-canik-mete-sf-pistol", "Shooting Illustrated", "Review: Canik METE SF pistol"),
    guTp9sf: O("https://gununiversity.com/?p=2836", "Gun University", "Canik TP9SF review"),
    arRivalS: O("https://www.americanrifleman.org/content/review-century-arms-canik-sfx-rival-s", "American Rifleman", "Review: Century Arms Canik SFx Rival-S")
  });
})();
// Shadow Systems, Kimber (R7 Mako) and Kel-Tec (read 12-19): Shadow Systems' optic cut pages, its DR920 and XR920
// pages, its EPS / K spacer kit and its Magpul G17 magazine page; reviews of the Kimber R7 Mako (Kimber's own documents
// disagree on its barrel and magazines) and C&H's R7 Mako plate; Kel-Tec's P17 page and, its PMR30 page being closed to
// readers, a retailer's pages for Kel-Tec's PMR30 red dot mounts and American Rifleman's PMR30 review.
(function () {
  var D = "2026-12-19";
  var SS = function (u, t) { return gsxFitS(u, "Shadow Systems", "manufacturer", t, D); };
  var O = function (u, pub, t) { return gsxFitS(u, pub, "other", t, D); };
  Object.assign(GSX_FIT_SRC, {
    ssCut: SS("https://shadowsystemscorp.com/opticcut", "Shadow Systems optic cut: fits multiple, duty-rated optics without adapters"),
    ssTested: SS("https://shadowsystemscorp.com/?p=49699", "No plates, ultra-low position, multi-footprint, giant screws: the 920 series optic cut and the optic models Shadow Systems tested on it"),
    ssMount: SS("https://shadowsystemscorp.com/mr920-how-to-mount-your-optic-optic-ready-slides-only/", "MR920: how to mount your optic (optic-ready slides only); spacers for the Trijicon RMR, RMR-style Holosuns, DeltaPoint Pro and Vortex Viper"),
    ssSpacer: SS("https://shadowsystemscorp.com/product/mr-dr-xr-eps-k-spacer-kit/", "MR/DR/XR EPS/K spacer kit (Spacer D, SGK-EPS): Holosun EPS, EPS Carry and K-Series optics, two screws included"),
    ssDr: SS("https://shadowsystemscorp.com/dr920", "DR920: optic ready, 4.5-inch barrel, 17+1; the patented Shadow MIPS optic mount handles most optics with no plates"),
    ssXr: SS("https://shadowsystemscorp.com/xr920", "XR920: optic ready, 4-inch barrel, 17+1; multi-footprint optic cut for direct mounting of most major optics"),
    ssMag: SS("https://shadowsystemscorp.com/product/magpul-g17-magazine/", "Magpul G17 magazine (17-round): for the DR920 and XR920 and the GLOCK 17 (Gen 3-5)"),
    pptDr: O("https://www.pewpewtactical.com/shadow-systems-dr920-elite-review/", "Pew Pew Tactical", "Shadow Systems DR920 Elite review"),
    fgSs509: gsxFitS("https://freedomgorilla.com/products/chpws-shadow-systems-mr-xr-dr920-holosun-509t-adapter-plate-steel", "Freedom Gorilla", "retailer", "C&H Shadow Systems MR/XR/DR920 to Holosun 509T adapter plate, steel (CPSHDWSYS-509T-ST)", D),
    gdMako: O("https://gundigest.com/?p=281458", "Gun Digest", "The R7 Mako: Kimber's first polymer micro-compact 9mm"),
    siMako: O("https://shootingillustrated.com/content/first-shots-kimber-r7-mako", "Shooting Illustrated", "First Shots: Kimber R7 Mako"),
    olMako: O("https://www.outdoorlife.com/guns/kimber-r7-mako-review/", "Outdoor Life", "Kimber R7 Mako review"),
    chMako: gsxFitS("https://chpws.com/product/kimber-r7-mako-to-holosun-407k-507k/", "C&H Precision Weapons", "manufacturer", "Kimber R7 Mako to Holosun 407K / 507K / Olight Osight S (KMBR-HOLOk)", D),
    ktP17: gsxFitS("https://www.keltecweapons.com/firearm/pistols/p17/", "Kel-Tec", "manufacturer", "P17: three 16-round magazines, fibre-optic front sight, adjustable rear sight", D),
    tfbP17: O("https://www.thefirearmblog.com/blog/2023/05/22/rimfire-report-keltec-p17-optics/", "The Firearm Blog", "The Rimfire Report: the KelTec P17 gets the red dot treatment"),
    arPmr: O("https://www.americanrifleman.org/content/revisiting-the-keltec-pmr30-22-wmr-pistol", "American Rifleman", "Revisiting the KelTec PMR30 .22 WMR pistol"),
    siPmr: O("https://www.shootingillustrated.com/content/review-kel-tec-pmr-30-pistol/", "Shooting Illustrated", "Review: Kel-Tec PMR-30 pistol"),
    opPmrDr: gsxFitS("https://www.opticsplanet.com/kel-tec-pmr30-docter-sight-red-dot-scope-mount-pmr-450dr.html", "OpticsPlanet", "retailer", "Kel-Tec PMR30 Docter Sight red dot scope mount (PMR-450DR)", D),
    opPmrBur: gsxFitS("https://www.opticsplanet.com/kel-tec-pmr30-burris-fastfire-ii-red-dot-scope-mount-pmr-450bur.html", "OpticsPlanet", "retailer", "Kel-Tec PMR30 Burris FastFire II red dot scope mount (PMR-450BUR)", D)
  });
})();
// The last striker pistols (read 12-19): Shadow Systems' MR920 and CR920 pages, its CR920 spacers and Magpul G19
// magazine page, a retailer's CR920 mounting guide; IWI's Masada plate kits, C&H's Masada plates and two Masada
// reviews; and the pages behind the notes for models sold with and without an optic cut (Mossberg, Stoeger, Tisas) or
// that take optics another way (Kel-Tec P15 and CP33, Hi-Point YC9).
(function () {
  var D = "2026-12-19";
  var SS = function (u, t) { return gsxFitS(u, "Shadow Systems", "manufacturer", t, D); };
  var CH = function (u, t) { return gsxFitS(u, "C&H Precision Weapons", "manufacturer", t, D); };
  var O = function (u, pub, t) { return gsxFitS(u, pub, "other", t, D); };
  Object.assign(GSX_FIT_SRC, {
    ssMr: SS("https://shadowsystemscorp.com/mr920/", "MR920: 4-inch barrel, 15+1, optic ready, accessory rail; front tritium sight, blacked-out steel rear, flat-face trigger"),
    ssMagG19: SS("https://shadowsystemscorp.com/product/magpul-g19-magazine/", "Magpul G19 magazine (15-round): for the Shadow Systems MR918 and MR920 and the GLOCK 19 and 26 (Gen 3-5)"),
    ssCr: SS("https://shadowsystemscorp.com/cr920/", "CR920: 3.41-inch barrel, 10-round flush and 13-round extended magazines; the optic-ready design supports direct mounting of compatible micro red dots"),
    ssCrSp: SS("https://shadowsystemscorp.com/product/cr920-optic-mount-spacers", "CR920 optic mount spacers ($1.99): designed to fit Holosun, Shield and Swampfox optics; check the fit of others"),
    fgCr: gsxFitS("https://freedomgorilla.com/blogs/news/top-4-shadow-systems-cr920-holosun-optics-red-green-dots-how-to-mount", "Freedom Gorilla", "retailer", "Top 4 Shadow Systems CR920 Holosun optics, and how to mount them (10-3-2024)", D),
    iwiPlates: gsxFitS("https://iwi.us/product/masada-adapter-plate-kits/", "IWI US", "manufacturer", "Masada adapter plate kits: RMR, Delta Point, Romeo and Venom plates, for the standard and Tactical Masada 9mm", D),
    siMasada: O("https://shootingillustrated.com/content/review-iwi-us-masada-pistol", "Shooting Illustrated", "Review: IWI US Masada pistol"),
    arMasada: O("https://www.americanrifleman.org/content/iwi-us-launches-masada-optics-ready-pistol", "American Rifleman", "IWI US launches Masada optics-ready pistol"),
    chIwi: CH("https://chpws.com/supported-firearm-brand/iwi/", "C&H's list of IWI Masada plates"),
    chMasAcro: CH("https://chpws.com/product/iwi-masada-to-aimpoint-acro-adapter-plate-steel/", "IWI Masada to Aimpoint ACRO adapter plate (steel)"),
    chMas509: CH("https://chpws.com/product/iwi-masada-holosun-509t-plate-steel/", "IWI Masada Holosun 509T plate (steel)"),
    chMasRsh: CH("https://chpws.com/product/iwi-masada-to-rmr-sro-holosun-407c-507c-508c-508t/", "IWI Masada to Trijicon RMR / SRO / Holosun 407C / 507C / 507Comp / 508T"),
    chMasK: CH("https://chpws.com/product/iwi-masada-to-holosun-407k-507k-adapter-plate/", "IWI Masada to Holosun 407K / 507K / C&H EDC / Olight Osight S"),
    chMasDpp: CH("https://chpws.com/product/iwi-masada-to-leupold-delta-point-pro-dpp-adapter-plate/", "IWI Masada to Leupold DeltaPoint Pro (DPP) and EOTech EFLX"),
    mossMc2c: gsxFitS("https://resources.mossberg.com/journal/mossberg-adds-optic-ready-mc2c-compact-to-pistol-line", "Mossberg", "manufacturer", "Mossberg adds optic-ready MC2c compact to pistol line", D),
    arMc2sc: O("https://www.americanrifleman.org/content/review-mossberg-optics-ready-mc2sc-9-mm-pistol", "American Rifleman", "Review: Mossberg optics-ready MC2sc 9 mm pistol"),
    gaStr9Or: O("https://www.gunsandammo.com/editorial/stoeger-str9-optic-ready-9mm/392959", "Guns & Ammo", "Stoeger STR-9 Optic Ready 9mm (5-28-2021)"),
    siPx9Or: O("https://shootingillustrated.com/content/review-tisas-px9-gen3-o-r-carry", "Shooting Illustrated", "Review: Tisas PX9 Gen3 O-R Carry"),
    siP15: O("https://www.shootingillustrated.com/content/review-keltec-p15", "Shooting Illustrated", "Review: KelTec P15 pistol"),
    siCp33: O("https://www.shootingillustrated.com/content/review-kel-tec-cp33", "Shooting Illustrated", "Review: Kel-Tec CP33"),
    arYc9: O("https://americanrifleman.org/content/review-hi-point-yc9-yeet-cannon", "American Rifleman", "Review: Hi-Point YC9 YEET Cannon"),
    hpYc9: gsxFitS("https://www.hi-pointfirearms.com/hi-point-handguns/9mm-handguns/yeet-cannon-9-black-handguns/", "Hi-Point Firearms", "manufacturer", "YEET Cannon 9mm (YC9): rear sight fully adjustable and red dot ready, 1913 accessory rail, threaded barrel", D)
  });
})();
var GSX_FIT_FP = { rmsc: "Shield RMSc", k: "Holosun K", eps: "Holosun EPS", rmr: "Trijicon RMR", acro: "Aimpoint ACRO", dpp: "Leupold DeltaPoint Pro", docter: "Docter", "509t": "Holosun 509T" };

// ---------- adapter plates (pistol slot "opticPlate"). p.fits: the optic options each maker names for the plate.
// Thickness: no maker publishes one, so every plate is drawn GSX_FIT_PLATE_T thick and says so.
var GSX_FIT_PLATE_T = 2.2;
var GSX_FIT_THICK = ["Thickness", "Not published by the maker (drawn 2.2 mm)"];
// A plate record from its facts: o.box "gun" (comes with the pistol) or "optic" (in the optic's box); o.guns limits it
// to the catalog guns its maker names; o.sys the slide systems it sits in; o.keepRear a rear sight on the plate itself
// (on a slide whose rear sight sits on the cover the plate replaces, the irons stay).
function gsxFitPlate(o) {
  var price = o.box === "gun" ? "Comes with the pistol" : o.box === "optic" ? "Comes with the optic" : o.usd != null ? "$" + o.usd.toFixed(2) + " (" + (o.at || o.brand) + ")" : o.sold || "Not listed by the maker";
  var specs = [["Made by", o.brand], ["For", o.forT || o.what], ["Slide", o.slide]];
  if (o.mat) specs.push(["Material", o.mat]);
  if (o.oz != null) specs.push(["Weight", o.oz + " oz"]);
  if (o.keepRear) specs.push(["Rear sight", o.keepRear]);
  specs.push(["Price", price], GSX_FIT_THICK);
  return { id: o.id, brand: o.brand, name: o.name, short: o.short, price: o.usd || 0, blurb: o.blurb, specs: specs,
    p: { gsxPlate: 1, gsxInBox: o.box === "optic" ? 1 : 0, gsxGunBox: o.box === "gun" ? 1 : 0, slide: o.slide, sys: o.sys, guns: o.guns || null, fp: o.fp, fits: o.fits,
      mat: o.mat || null, oz: o.oz != null ? o.oz : null, usd: o.usd != null ? o.usd : null, src: o.src, srcT: o.srcT || null, what: o.what, keepRear: o.keepRear ? 1 : 0 } };
}
// catalog guns each plate maker names (C&H lists G17/19/26/34/35/40/45 MOS among others; Holosun says "GLOCK MOS 9mm")
var GSX_FIT_CH_MOS = ["glock-17-gen4-mos", "glock-17-gen5-mos", "glock-17l-gen5-mos", "glock-19-gen4-mos", "glock-19-gen5-mos", "glock-26-gen5-mos", "glock-34-gen4-mos", "glock-34-gen5-mos", "glock-35-gen4-mos", "glock-40-gen4-mos", "glock-45-mos"];
var GSX_FIT_MOS9 = ["glock-17-gen4-mos", "glock-17-gen5-mos", "glock-17l-gen5-mos", "glock-19-gen4-mos", "glock-19-gen5-mos", "glock-26-gen5-mos", "glock-34-gen4-mos", "glock-34-gen5-mos", "glock-45-mos"];
var GSX_FIT_CH_VRTX = ["glock-17-gen4-mos", "glock-17-gen5-mos", "glock-17l-gen5-mos", "glock-19-gen4-mos", "glock-19-gen5-mos", "glock-26-gen5-mos"];
var GSX_FIT_RMRS = ["po-rmr", "gx-trij-sro", "po-rcr", "po-507c", "gx-holo-407c", "gx-holo-508t"];
function gsxFitGlockPlates() {
  var M = "GLOCK MOS slide, 25.5 mm (9mm and .40)", W = "GLOCK MOS slide, 27.5 or 28.5 mm (10mm and .45)", G6 = "GLOCK Gen6 slide (Optic Ready System)";
  var CH = "C&H Precision Weapons", chM = "GLOCK MOS: G17, G17L, G19, G26, G34, G35, G40, G45 and others (not Gen6, not 43X / 48)";
  return [
    // ---- GLOCK's own MOS plates (GLOCK EU plate list; GLOCK US MOS page: MOS pistols now come with one plate)
    gsxFitPlate({ id: "fit-glk-mos-02", brand: "GLOCK", name: "MOS plate 02, for Trijicon, Holosun (not the 509), Ameriglo", short: "GLOCK MOS plate 02", box: "gun", sys: ["mos"], fp: "rmr", fits: GSX_FIT_RMRS,
      blurb: "GLOCK's own plate for RMR-pattern sights on the MOS cut. MOS pistols now come with this one plate in the box.", slide: M,
      what: "Trijicon RMR, SRO and RCR, Holosun 407C, 507C and 508T", forT: "Trijicon, Holosun (not the 509), Ameriglo: here the RMR, SRO, RCR, 407C, 507C, 508T",
      src: ["glockMos", "glockMosEu"], srcT: ["GLOCK: MOS pistols now come with a single adapter plate, for Trijicon, Ameriglo and Holosun sights (not the 509).", "GLOCK's plate list: 02 is for Trijicon, Holosun (except 509) and Ameriglo on 25.5 mm slides; two M3 screws hold it."] }),
    gsxFitPlate({ id: "fit-glk-mos-01", brand: "GLOCK", name: "MOS plate 01, for Docter, Meopta, Insight, Vortex, Burris", short: "GLOCK MOS plate 01", sys: ["mos"], fp: "docter", fits: ["gx-vortex-venom", "gx-burris-ff3"],
      blurb: "GLOCK's own plate for Docter-pattern sights on the MOS cut. Sold separately by GLOCK.", slide: M, sold: "Sold separately by GLOCK (no price on its page)",
      what: "Docter-pattern sights: Vortex Venom, Burris FastFire 3", forT: "Docter, Meopta, Insight, Vortex, Burris: here the Venom and FastFire 3", src: ["glockMosEu"], srcT: ["GLOCK's plate list: 01 is for Docter, Meopta, Insight, Vortex and Burris on 25.5 mm slides."] }),
    gsxFitPlate({ id: "fit-glk-mos-04", brand: "GLOCK", name: "MOS plate 04, for Leupold, EOTech", short: "GLOCK MOS plate 04", sys: ["mos"], fp: "dpp", fits: ["gx-leu-dpp"],
      blurb: "GLOCK's own plate for the Leupold DeltaPoint Pro pattern on the MOS cut. Sold separately by GLOCK.", slide: M, sold: "Sold separately by GLOCK (no price on its page)",
      what: "Leupold DeltaPoint Pro (and EOTech)", forT: "Leupold, EOTech: here the DeltaPoint Pro", src: ["glockMosEu"], srcT: ["GLOCK's plate list: 04 is for Leupold and EOTech on 25.5 mm slides."] }),
    gsxFitPlate({ id: "fit-glk-mos-06", brand: "GLOCK", name: "MOS plate 06, for Trijicon, Holosun (not the 509), Ameriglo", short: "GLOCK MOS plate 06", box: "gun", sys: ["mos-wide"], fp: "rmr", fits: GSX_FIT_RMRS,
      blurb: "The wide-slide version of plate 02, for RMR-pattern sights on 10mm and .45 MOS slides. MOS pistols now come with one plate for these sights.", slide: W,
      what: "Trijicon RMR, SRO and RCR, Holosun 407C, 507C and 508T", forT: "Trijicon, Holosun (not the 509), Ameriglo: here the RMR, SRO, RCR, 407C, 507C, 508T",
      src: ["glockMos", "glockMosEu"], srcT: ["GLOCK: MOS pistols now come with a single adapter plate, for Trijicon, Ameriglo and Holosun sights (not the 509).", "GLOCK's plate list: 06 is for Trijicon, Holosun (except 509) and Ameriglo on 27.5 and 28.5 mm slides."] }),
    gsxFitPlate({ id: "fit-glk-mos-05", brand: "GLOCK", name: "MOS plate 05, for Docter, Meopta, Insight, Vortex, Burris", short: "GLOCK MOS plate 05", sys: ["mos-wide"], fp: "docter", fits: ["gx-vortex-venom", "gx-burris-ff3"],
      blurb: "The wide-slide version of plate 01, for Docter-pattern sights. Sold separately by GLOCK.", slide: W, sold: "Sold separately by GLOCK (no price on its page)",
      what: "Docter-pattern sights: Vortex Venom, Burris FastFire 3", forT: "Docter, Meopta, Insight, Vortex, Burris: here the Venom and FastFire 3", src: ["glockMosEu"], srcT: ["GLOCK's plate list: 05 is for Docter, Meopta, Insight, Vortex and Burris on 27.5 and 28.5 mm slides."] }),
    gsxFitPlate({ id: "fit-glk-mos-08", brand: "GLOCK", name: "MOS plate 08, for Leupold, EOTech", short: "GLOCK MOS plate 08", sys: ["mos-wide"], fp: "dpp", fits: ["gx-leu-dpp"],
      blurb: "The wide-slide version of plate 04, for the Leupold DeltaPoint Pro pattern. Sold separately by GLOCK.", slide: W, sold: "Sold separately by GLOCK (no price on its page)",
      what: "Leupold DeltaPoint Pro (and EOTech)", forT: "Leupold, EOTech: here the DeltaPoint Pro", src: ["glockMosEu"], srcT: ["GLOCK's plate list: 08 is for Leupold and EOTech on 27.5 and 28.5 mm slides."] }),
    // ---- the optic makers' own MOS plates
    gsxFitPlate({ id: "fit-hs-k-mos", brand: "Holosun", name: "KPLT-MOS9MM plate, for Holosun 407K, 507K", short: "Holosun KPLT-MOS9MM plate", usd: 47.05, sys: ["mos"], guns: GSX_FIT_MOS9, fp: "k", fits: ["gx-holo-407k", "gx-holo-507k"], mat: "7075-T6 aluminum, hard anodized",
      blurb: "Holosun's own plate for its K-footprint sights on 9mm GLOCK MOS slides.", slide: "GLOCK MOS 9mm slides", what: "Holosun 407K and 507K", src: ["holoKMos"] }),
    gsxFitPlate({ id: "fit-hs-509-mos", brand: "Holosun", name: "509PLT-MOS9MM plate, for Holosun 509T", short: "Holosun 509PLT-MOS9MM plate", usd: 47.05, sys: ["mos"], guns: GSX_FIT_MOS9, fp: "509t", fits: ["gx-holo-509t"], mat: "Aluminum, hard anodized",
      blurb: "Holosun's own plate for the enclosed 509 series on 9mm GLOCK MOS slides. GLOCK's own plates leave the 509 out.", slide: "GLOCK MOS 9mm slides", what: "Holosun 509T", src: ["holo509Mos"] }),
    gsxFitPlate({ id: "fit-aim-acro-mos", brand: "Aimpoint", name: "ACRO mount plate for GLOCK MOS (#200520)", short: "Aimpoint ACRO MOS plate", sys: ["mos"], fp: "acro", fits: ["po-acro"], sold: "Not shown on Aimpoint's page",
      blurb: "Aimpoint's own plate with the clamp rail the ACRO locks onto, for optic-ready GLOCK MOS pistols. Aimpoint says it does not fit Gen6 or slimline MOS.", slide: "GLOCK MOS (not Gen6, not slimline)", what: "Aimpoint ACRO", src: ["aimAcroMos"] }),
    gsxFitPlate({ id: "fit-shield-mos", brand: "Shield Sights", name: "Low-profile GLOCK MOS plate, for Shield RMSc, RMS, SMS, JPoint", short: "Shield MOS plate", usd: 71.25, at: "AT3 Tactical, retailer", sys: ["mos"], fp: "rmsc", fits: ["gx-shield-rmsc"], mat: "Aluminum, black anodized",
      blurb: "Shield's own thin plate for its sights on double-stack GLOCK MOS slides; it sits low for a better view of the iron sights.", slide: "Double-stack GLOCK MOS slides", what: "Shield RMSc (and RMS, SMS, JPoint)", src: ["shieldMos"] }),
    // ---- C&H Precision MOS plates (each lists the GLOCK models it fits)
    gsxFitPlate({ id: "fit-ch-gl-rsh", brand: CH, name: "GL-RSH plate, for Trijicon RMR, SRO; Holosun 407C, 507C, 508T", short: "C&H GL-RSH plate", usd: 79.99, sys: ["mos", "mos-wide"], guns: GSX_FIT_CH_MOS, fp: "rmr", fits: ["po-rmr", "gx-trij-sro", "po-507c", "gx-holo-407c", "gx-holo-508t"], mat: "6061 aluminum, hard anodized",
      blurb: "Machined plate for GLOCK MOS slides that carries RMR-pattern sights. C&H says it does not fit the RCR (it has a steel plate for that) or the Gen6 cut.", slide: chM, what: "Trijicon RMR, RMR HD and SRO, Holosun 407C, 507C and 508T (not the RCR)", src: ["chGlRsh"] }),
    gsxFitPlate({ id: "fit-ch-gl-holok", brand: CH, name: "GL-HOLOk plate, for Holosun 407K, 507K", short: "C&H GL-HOLOk plate", usd: 79.99, sys: ["mos", "mos-wide"], guns: GSX_FIT_CH_MOS, fp: "k", fits: ["gx-holo-407k", "gx-holo-507k"], mat: "6061 aluminum, hard anodized",
      blurb: "Machined plate for GLOCK MOS slides that carries Holosun's K-footprint sights.", slide: chM, what: "Holosun 407K and 507K", src: ["chGlHolok"] }),
    gsxFitPlate({ id: "fit-ch-gl-holok-st", brand: CH, name: "GL-HOLOK-ST plate, for Holosun 407K, 507K, Vortex Defender-CCW", short: "C&H GL-HOLOK-ST plate", usd: 69.99, sys: ["mos", "mos-wide"], guns: GSX_FIT_CH_MOS, fp: "k", fits: ["gx-holo-407k", "gx-holo-507k", "gx-vortex-def-ccw"],
      blurb: "C&H's plate for K-footprint sights on GLOCK MOS slides; its name also lists the Vortex Defender-CCW.", slide: chM, what: "Holosun 407K and 507K, Vortex Defender-CCW", src: ["chGlHolokSt"],
      srcT: ["C&H's product name lists the Vortex Defender-CCW with the Holosun 407K and 507K; the page's fit list names the 407K and 507K."] }),
    gsxFitPlate({ id: "fit-ch-gl-eps", brand: CH, name: "GL-EPS plate, for Holosun EPS, EPS Carry, SCS Carry", short: "C&H GL-EPS plate", usd: 79.99, sys: ["mos", "mos-wide"], guns: GSX_FIT_CH_MOS, fp: "k", fits: ["gx-holo-eps", "po-eps", "gx-holo-scs-carry"], mat: "6061 aluminum, hard anodized",
      blurb: "Machined plate for GLOCK MOS slides that carries Holosun's enclosed EPS sights.", slide: chM, what: "Holosun EPS, EPS Carry and SCS Carry", src: ["chGlEps"] }),
    gsxFitPlate({ id: "fit-ch-gl-509", brand: CH, name: "GL-509T-ST steel plate, for Holosun 509T", short: "C&H GL-509T-ST plate", usd: 67.95, sys: ["mos", "mos-wide"], guns: GSX_FIT_CH_MOS, fp: "509t", fits: ["gx-holo-509t"], mat: "Mild steel",
      blurb: "Steel plate for GLOCK MOS slides that carries the Holosun 509T.", slide: chM, what: "Holosun 509T", src: ["chGl509"] }),
    gsxFitPlate({ id: "fit-ch-gl-vrtx", brand: CH, name: "GL-VRTX plate, for Vortex Defender-ST, Defender-XL, Venom Enclosed", short: "C&H GL-VRTX plate", usd: 79.99, sys: ["mos"], guns: GSX_FIT_CH_VRTX, fp: "dpp", fits: ["gx-vortex-def-st"], mat: "6061 aluminum, hard anodized",
      blurb: "Machined plate for GLOCK MOS slides that carries Vortex's enclosed Defender-ST and XL.", slide: "GLOCK MOS: G17, G17L, G19, G26 and others (not Gen6)", what: "Vortex Defender-ST, Defender-XL, Venom Enclosed", src: ["chGlVrtx"] }),
    // ---- Gen6 Optic Ready System: GLOCK's three plates come with the pistol (02, 03 C-More, 04); C&H Gen6 plates
    gsxFitPlate({ id: "fit-glk-g6-02", brand: "GLOCK", name: "Gen6 plate 02, for Trijicon, Holosun (not the 509), Ameriglo", short: "GLOCK Gen6 plate 02", box: "gun", sys: ["gen6"], fp: "rmr", fits: GSX_FIT_RMRS,
      blurb: "One of the three GLOCK plates that come with a Gen6 pistol: the one for RMR-pattern sights. The optic screws into the slide through it.", slide: G6,
      what: "Trijicon RMR, RCR and SRO, Holosun 407C, 507C and 508T", forT: "Trijicon RMR, RCR, RMR HD, SRO; Holosun 407C, 507C, 508T",
      src: ["glockMos", "glockOrs"], srcT: ["GLOCK's Gen6 table: plate 02 for the Trijicon RMR, RCR, RMR HD and SRO and the Holosun 508T, 407C and 507C.", "GLOCK: Gen6 pistols come optic-ready with three numbered plates."] }),
    gsxFitPlate({ id: "fit-glk-g6-04", brand: "GLOCK", name: "Gen6 plate 04, for Leupold, EOTech, Vortex Defender", short: "GLOCK Gen6 plate 04", box: "gun", sys: ["gen6"], fp: "dpp", fits: ["gx-leu-dpp", "gx-vortex-def-st"],
      blurb: "One of the three GLOCK plates that come with a Gen6 pistol: the one for the Leupold DeltaPoint Pro pattern.", slide: G6,
      what: "Leupold DeltaPoint Pro, Vortex Defender-ST (and XL), EOTech EFLX", src: ["glockMos", "glockOrs"],
      srcT: ["GLOCK's Gen6 table: plate 04 for the Vortex Defender ST/XL, EOTech EFLX and Leupold DPP.", "GLOCK: Gen6 pistols come optic-ready with three numbered plates."] }),
    gsxFitPlate({ id: "fit-ch-g6-holok", brand: CH, name: "G6-HOLOK plate, for Holosun 407K, 507K; SIG ROMEO Zero; Olight Osight SE; Vortex Defender-CCW", short: "C&H G6-HOLOK plate", usd: 79.99, sys: ["gen6"], fp: "k",
      fits: ["gx-holo-407k", "gx-holo-507k", "gx-sig-r0-elite", "gx-olight-osight-se", "gx-vortex-def-ccw"], mat: "6061 aluminum, hard anodized",
      blurb: "Machined plate for the Gen6 cut that carries K-footprint and RMSc-style compact sights.", slide: "GLOCK Gen6 (not the Gen5 MOS cut)", what: "Holosun 407K and 507K, SIG ROMEO Zero, Olight Osight SE, Vortex Defender-CCW",
      src: ["chG6Holok", "sigR0e"], srcT: ["C&H lists the Holosun 407K and 507K, SIG ROMEO Zero, Olight Osight SE and Vortex Defender-CCW for this Gen6 plate.", "C&H names the ROMEO Zero; SIG puts the ROMEO Zero Elite on the same Shield RMSc footprint."] }),
    gsxFitPlate({ id: "fit-ch-g6-eps", brand: CH, name: "G6-EPS plate, for Holosun EPS, EPS Carry, SCS Carry", short: "C&H G6-EPS plate", usd: 79.99, sys: ["gen6"], fp: "k", fits: ["gx-holo-eps", "po-eps", "gx-holo-scs-carry"], mat: "6061 aluminum, hard anodized",
      blurb: "Machined plate for the Gen6 cut that carries Holosun's enclosed EPS sights.", slide: "GLOCK Gen6 (not the Gen5 MOS cut)", what: "Holosun EPS, EPS Carry and SCS Carry", src: ["chG6Eps"] }),
    gsxFitPlate({ id: "fit-ch-g6-509", brand: CH, name: "G6-509T-ST steel plate, for Holosun 509T", short: "C&H G6-509T-ST plate", usd: 69.99, sys: ["gen6"], fp: "509t", fits: ["gx-holo-509t"], mat: "Mild steel",
      blurb: "Steel plate for the Gen6 cut that carries the Holosun 509T.", slide: "GLOCK Gen6 (not the Gen5 MOS cut)", what: "Holosun 509T", src: ["chG6509"] }),
    gsxFitPlate({ id: "fit-ch-g6-acro", brand: CH, name: "G6-ACRO-XL-ST steel plate, for Aimpoint ACRO", short: "C&H G6-ACRO-XL-ST plate", usd: 69.99, sys: ["gen6"], fp: "acro", fits: ["po-acro"], mat: "Mild steel",
      blurb: "Steel plate with the ACRO clamp rail for the Gen6 cut.", slide: "GLOCK Gen6 (not the Gen5 MOS cut)", what: "Aimpoint ACRO", src: ["chG6Acro"] })
  ];
}
// ---- Smith & Wesson's C.O.R.E. cut (M&P M2.0 optics-ready slides). S&W's fitment guide names a numbered C.O.R.E. plate
// for each optic, or a plate made for the optic (509T, 508T, ACRO, MPS). Whether the plates come in the box differs by
// model: S&W's pages for the polymer Optics Ready models say "Seven mounting plates included" (and a review says the
// Carry Comp comes with them); the Metal, Metal Compact and Spec Series pages name no plates, nor does the M&P10mm M2.0's
// (item 13387: "OPTIC READY: YES", "Slide cut for optics", read 01-01). So each S&W plate has two
// records, limited by guns: one that comes with the pistol, one that does not.
var GSX_FIT_SW_BOX = ["smith-wesson-mp9-m2-full-size-optics-ready", "smith-wesson-mp9-m2-compact-optics-ready", "smith-wesson-mp9-m2-3-6-compact-optics-ready", "smith-wesson-mp9-m2-threaded-full-size", "smith-wesson-mp9-m2-compact-carry-comp"];
var GSX_FIT_SW_OWN = ["smith-wesson-pc-mp9-m2-competitor-hd", "smith-wesson-mp9-m2-metal", "smith-wesson-mp9-m2-metal-threaded", "smith-wesson-mp9-m2-compact-metal", "smith-wesson-mp9-m2-spec-series-metal", "smith-wesson-mp10mm-m2"];
function gsxFitSwPlates() {
  var SW = "Smith & Wesson", CH = "C&H Precision Weapons", S = "S&W M&P M2.0 C.O.R.E. slide", all = GSX_FIT_SW_BOX.concat(GSX_FIT_SW_OWN);
  var core = [
    { n: 1, fp: "rmr", fits: ["po-rmr", "gx-trij-sro", "po-rcr", "gx-holo-407c", "po-507c", "gx-swampfox-kingslayer", "gx-holo-eps"],
      name: "for RMR-footprint sights (RMR, SRO, 407C, 507C)",
      what: "Trijicon RMR, SRO and RCR, Holosun 407C and 507C, Swamp Fox Kingslayer, and the full-size Holosun EPS (with Holosun's adapter plate on top)",
      t: "S&W's fitment guide names Plate 1 for the Trijicon RMR, RMR HD, RCR and SRO, the Holosun 407C and 507C and the Swamp Fox Kingslayer; the full-size Holosun EPS goes on Plate 1 with Holosun's adapter plate." },
    { n: 2, fp: "k", fits: ["gx-holo-407k", "gx-holo-507k", "po-eps", "gx-shield-rmsc", "gx-sig-r0-elite", "gx-vortex-def-ccw"],
      name: "for RMSc and Holosun K sights (507K, EPS Carry)",
      what: "Holosun 407K, 507K and EPS Carry, Shield RMSc, SIG ROMEO Zero Elite, Vortex Defender-CCW",
      t: "S&W's fitment guide names Plate 2 for the Holosun 407K, 507K and EPS Carry, the Shield RMSc family, the SIG ROMEOZero and ROMEOZero Elite and the Vortex Defender-CCW." },
    { n: 3, fp: "docter", fits: ["gx-burris-ff3", "gx-vortex-venom"], name: "for Docter-footprint sights (FastFire, Venom)",
      what: "Docter-pattern sights: Burris FastFire 3, Vortex Venom (the open one)",
      t: "S&W's fitment guide names Plate 3 for Docter / Noblex sights and the Burris FastFire 2, 3 and 4.",
      s2: "egwVenom", t2: "EGW: the open Vortex Venom has the Docter / Noblex footprint; the Venom Enclosed (2025) has the DeltaPoint Pro one, and S&W's guide puts the Venom on Plate 6." },
    { n: 6, fp: "dpp", fits: ["gx-leu-dpp", "gx-vortex-def-st"], name: "for DeltaPoint Pro-footprint sights (DPP, Defender-ST)",
      what: "Leupold DeltaPoint Pro, Vortex Defender-ST (and Defender-XL)",
      t: "S&W's fitment guide names Plate 6 for the Leupold DeltaPoint Pro, the Vortex Defender-ST, Defender-XL and Venom (Enclosed), the SIG ROMEO2 and the EOTech EFLX." }
  ];
  var out = [];
  core.forEach(function (c) {
    [1, 0].forEach(function (box) {
      var src = ["swFit"], srcT = [c.t];
      if (c.s2) { src.push(c.s2); srcT.push(c.t2); }
      if (box) { src.push("swOrFs", "ppCc"); srcT.push("S&W's pages for the M&P9 M2.0 Optics Ready models list seven mounting plates in the box.", "Pew Pew Tactical's review of the M&P9 M2.0 Carry Comp: optic adapter plates come with it."); }
      out.push(gsxFitPlate({ id: "fit-sw-core" + c.n + (box ? "-box" : ""), brand: SW, name: "C.O.R.E. Plate " + c.n + ", " + c.name, short: "S&W C.O.R.E. Plate " + c.n,
        box: box ? "gun" : null, sold: "No price on S&W's pages", sys: ["sw-core"], guns: box ? GSX_FIT_SW_BOX : GSX_FIT_SW_OWN, fp: c.fp, fits: c.fits,
        blurb: "S&W's own plate for its C.O.R.E. optic cut: the one its fitment guide names for these sights." + (box ? " The Optics Ready models come with seven plates." : " S&W's page for this model names no plates in the box."),
        slide: S, what: c.what, src: src, srcT: srcT }));
    });
  });
  var chS = "S&W M&P M2.0 optics-ready (C.O.R.E.) slides, all calibers", chT = "C&H: fits all calibers of S&W M&P M2.0 optics-ready slides.";
  var their = function (o) { return "S&W's fitment guide: the " + o + " mounts with a plate and screws made for it, not a C.O.R.E. plate."; };
  out.push(gsxFitPlate({ id: "fit-ch-sw-509", brand: CH, name: "SWMP-509T-ST steel plate, for Holosun 509T", short: "C&H SWMP-509T-ST plate", usd: 67.99, sys: ["sw-core"], guns: all, fp: "509t", fits: ["gx-holo-509t"], mat: "Mild steel",
    blurb: "Steel plate for the C.O.R.E. cut that carries the enclosed Holosun 509T (not the 509 ACSS Vulcan).", slide: chS, what: "Holosun 509T", src: ["chSw509", "swFit"], srcT: [chT + " Not for the Holosun 509 ACSS Vulcan.", their("Holosun 509T")] }));
  out.push(gsxFitPlate({ id: "fit-ch-sw-508", brand: CH, name: "SWMP-508T plate, for Holosun 508T", short: "C&H SWMP-508T plate", usd: 62.99, sys: ["sw-core"], guns: all, fp: "rmr", fits: ["gx-holo-508t"], mat: "6061 aluminum, hard anodized",
    blurb: "Machined plate for the C.O.R.E. cut that carries the Holosun 508T.", slide: chS, what: "Holosun 508T", src: ["chSw508", "swFit"], srcT: [chT, their("Holosun 508T")] }));
  out.push(gsxFitPlate({ id: "fit-ch-sw-acro", brand: CH, name: "SWMP-ACRO-975-ST steel plate, for Aimpoint ACRO", short: "C&H SWMP-ACRO-975-ST plate", usd: 67.49, sys: ["sw-core"], guns: all, fp: "acro", fits: ["po-acro"], mat: "Mild steel",
    blurb: "Steel plate with the clamp rail the ACRO locks onto, for the C.O.R.E. cut.", slide: chS, what: "Aimpoint ACRO P-1 and P-2", src: ["chSwAcro", "swFit"], srcT: [chT + " It carries the Aimpoint ACRO, ACRO P-1 and P-2.", their("Aimpoint ACRO")] }));
  out.push(gsxFitPlate({ id: "fit-ch-sw-mps", brand: CH, name: "SWMP-MPS-975-ST steel plate, for Steiner MPS", short: "C&H SWMP-MPS-975-ST plate", usd: 67.49, sys: ["sw-core"], guns: all, fp: "acro", fits: ["gx-steiner-mps"], mat: "Mild steel",
    blurb: "Steel plate for the C.O.R.E. cut that carries the Steiner MPS.", slide: chS, what: "Steiner MPS", src: ["chSwMps", "swFit"], srcT: [chT + " It carries the Steiner MPS.", their("Steiner MPS")] }));
  return out;
}
// SIG SAUER P320 plates (read 12-19). SIG's own sealing plate adapts the Trijicon RMR and SRO to the X slides whose
// pages name the RMR. C&H makes two families of P320 plates: one for the RX / Pro-series / AXG slides, whose rear sight
// stays on the slide (listed on C&H's pages for the P320 RXP Full Size and the AXG Pro), and one for the X-Series,
// Legion, M17 and M18 slides with the ROMEO1PRO / DPP cut, whose rear sight sits on the cover plate (each product page
// lists its guns: the ACRO and MPS plates name the X-Series and Legion slides; the 509T, EPS and RMR plates the X-Five,
// M17 and M18). The XCarry Legion's C&H page lists the second family and the 508T plate of the first.
var GSX_FIT_SIG_RMR = ["sig-sauer-p320-xcarry-legion", "sig-sauer-p320-axg-legion", "sig-sauer-p320-xten", "sig-sauer-p320-spectre-comp"];
var GSX_FIT_SIG_A = ["sig-sauer-p320-full-size", "sig-sauer-p320-axg-pro"];
var GSX_FIT_SIG_B = ["sig-sauer-p320-m17", "sig-sauer-p320-m18", "sig-sauer-p320-xcarry-legion", "sig-sauer-p320-xfive-legion"];
var GSX_FIT_SIG_BX = GSX_FIT_SIG_B.concat(["sig-sauer-p320-xcarry", "sig-sauer-p320-xcompact"]);
function gsxFitSigPlates() {
  var CH = "C&H Precision Weapons";
  var sA = "SIG P320 RX, Pro-series and AXG Pro slides (the rear sight stays on the slide)", sB = "SIG P320 X-Series, Legion, M17 and M18 slides with the ROMEO1PRO / DPP cut";
  var tA = "C&H lists this plate for the P320 RX / Pro Series / AXG slides, which keep their rear sight (its page for the P320 RXP Full Size).", tA2 = "C&H's page for the P320 AXG Pro lists the same plate.";
  var tBX = "C&H's page for this plate lists the M17, M18, XCarry Legion and XFive Legion, and the X-Series and Legion slides with the ROMEO1PRO / DPP cut.";
  var tB = "C&H's page for this plate lists the X-Five, M17 and M18 slides with the ROMEO1PRO / DPP cut, the XCarry Legion and the XFive Legion.";
  var a = function (o) { return gsxFitPlate(Object.assign({ brand: CH, sys: ["sig-pro"], guns: GSX_FIT_SIG_A, slide: sA, src: ["chSigFs", "chSigAxgP"], srcT: [tA, tA2] }, o)); };
  var b = function (o) { return gsxFitPlate(Object.assign({ brand: CH, sys: ["sig-pro"], guns: GSX_FIT_SIG_B, slide: sB }, o)); };
  var keep = " for P320 slides whose rear sight stays on the slide.", off = " for P320 slides whose rear sight sits on the optic cover plate (X-Series, Legion, M17, M18).";
  return [
    gsxFitPlate({ id: "fit-sig-seal-rmr", brand: "SIG SAUER", name: "Sealing plate kit, for Trijicon RMR and SRO", short: "SIG sealing plate (RMR / SRO)", usd: 39.99, sys: ["sig-pro"], guns: GSX_FIT_SIG_RMR,
      fp: "rmr", fits: ["po-rmr", "gx-trij-sro"], blurb: "SIG's own plate (1303084-R) that adapts the Trijicon RMR and SRO to the P320 X slides drilled for the RMR as well as cut for the PRO footprint.",
      slide: "SIG P320 X slides drilled for the RMR (XCarry Legion, AXG Legion, XTEN, Spectre Comp)", what: "Trijicon RMR and SRO",
      src: ["sigSeal", "sigXten", "sigXcaL", "sigAxgL", "sigSpec"],
      srcT: ["SIG: a sealing plate that adapts the Trijicon RMR / SRO to P320 X slides; $39.99.", "SIG's P320-XTEN page: the slide takes the Trijicon RMR with a sealing plate.",
        "SIG's P320 XCarry Legion page: the slide fits the ROMEO1PRO, ROMEO2, PRO-footprint sights and the RMR.", "SIG's P320 AXG Legion page: the slide is ready for the ROMEO1PRO, ROMEO2, DeltaPoint Pro and Trijicon RMR.",
        "SIG's P320 Spectre Comp page: the optic plate cover fits the ROMEO1PRO, PRO-footprint sights and the RMR."] }),
    a({ id: "fit-ch-sig-acro", name: "P320 RX / Pro / AXG plate, for Aimpoint ACRO", short: "C&H P320 Pro-slide ACRO plate", usd: 67.99, fp: "acro", fits: ["po-acro"], mat: "Steel", what: "Aimpoint ACRO",
      blurb: "Steel plate with the clamp rail the Aimpoint ACRO locks onto," + keep }),
    a({ id: "fit-ch-sig-mps", name: "P320 RX / Pro / AXG plate, for Steiner MPS", short: "C&H P320 Pro-slide MPS plate", usd: 67.49, fp: "acro", fits: ["gx-steiner-mps"], mat: "Steel", what: "Steiner MPS",
      blurb: "Steel plate for the enclosed Steiner MPS," + keep }),
    a({ id: "fit-ch-sig-509", name: "P320 RX / Pro / AXG plate, for Holosun 509T", short: "C&H P320 Pro-slide 509T plate", usd: 67.99, fp: "509t", fits: ["gx-holo-509t"], mat: "Steel", what: "Holosun 509T",
      blurb: "Steel plate for the enclosed Holosun 509T," + keep }),
    a({ id: "fit-ch-sig-eps", name: "P320 RX / Pro / AXG plate, for Holosun EPS, EPS Carry, SCS Carry", short: "C&H P320 Pro-slide EPS plate", usd: 79.99, fp: "k", fits: ["gx-holo-eps", "po-eps", "gx-holo-scs-carry"],
      what: "Holosun EPS, EPS Carry and SCS Carry", blurb: "Plate for Holosun's enclosed EPS, EPS Carry and SCS Carry," + keep }),
    a({ id: "fit-ch-sig-k", name: "P320 RX / Pro / AXG plate, for Holosun 407K, 507K; Vortex Defender-CCW", short: "C&H P320 Pro-slide K plate", usd: 79.99, fp: "k", fits: ["gx-holo-407k", "gx-holo-507k", "gx-vortex-def-ccw"],
      what: "Holosun 407K and 507K, Vortex Defender-CCW", blurb: "Plate for compact K-footprint sights (Holosun 407K and 507K) and the Vortex Defender-CCW," + keep }),
    a({ id: "fit-ch-sig-508", name: "P320 RX / Pro / AXG plate, for Holosun 508T", short: "C&H P320 Pro-slide 508T plate", usd: 62.99, fp: "rmr", fits: ["gx-holo-508t"], what: "Holosun 508T",
      guns: GSX_FIT_SIG_A.concat(["sig-sauer-p320-xcarry-legion"]), slide: "SIG P320 RX, Pro-series and AXG Pro slides, and the XCarry Legion (C&H's lists)", blurb: "Plate for the Holosun 508T," + keep + " C&H lists it for the XCarry Legion too.",
      src: ["chSigFs", "chSigAxgP", "chSigXcaL"], srcT: [tA, tA2, "C&H's page for the P320 XCarry Legion lists this plate too."] }),
    b({ id: "fit-ch-sigx-acro", name: "P320 X-Series / Legion plate, for Aimpoint ACRO", short: "C&H P320 X / Legion ACRO plate", usd: 129.99, fp: "acro", fits: ["po-acro"], mat: "Mild steel", what: "Aimpoint ACRO",
      guns: GSX_FIT_SIG_BX, blurb: "Steel plate with the clamp rail the Aimpoint ACRO locks onto," + off, src: ["chSigXAcro"], srcT: [tBX] }),
    b({ id: "fit-ch-sigx-mps", name: "P320 X-Series / Legion plate, for Steiner MPS", short: "C&H P320 X / Legion MPS plate", usd: 129.99, fp: "acro", fits: ["gx-steiner-mps"], mat: "Mild steel", what: "Steiner MPS",
      guns: GSX_FIT_SIG_BX, blurb: "Steel plate for the enclosed Steiner MPS," + off, src: ["chSigXMps"], srcT: [tBX] }),
    b({ id: "fit-ch-sigx-509", name: "P320 X-Five / M17 / M18 plate, for Holosun 509T", short: "C&H P320 X / Legion 509T plate", usd: 129.95, fp: "509t", fits: ["gx-holo-509t"], mat: "Steel", what: "Holosun 509T",
      blurb: "Steel plate for the enclosed Holosun 509T (not the 509 ACSS Vulcan)," + off, src: ["chSigX509"], srcT: [tB] }),
    b({ id: "fit-ch-sigx-eps", name: "P320 X-Five / M17 / M18 plate, for Holosun EPS, EPS Carry, SCS Carry", short: "C&H P320 X / Legion EPS plate", usd: 143.49, fp: "k", fits: ["gx-holo-eps", "po-eps", "gx-holo-scs-carry"],
      mat: "6061 aluminum", what: "Holosun EPS, EPS Carry and SCS Carry", blurb: "Aluminium plate for Holosun's enclosed EPS, EPS Carry and SCS Carry," + off,
      src: ["chSigXEps"], srcT: [tB + " Its optic list names the EPS and EPS Carry; its title adds the SCS Carry."] }),
    b({ id: "fit-ch-sigx-rmr", name: "P320 Legion / X-Five / M17 / M18 plate with 10-8 rear sight, for RMR, SRO, 407C, 507C, 508T", short: "C&H P320 X / Legion RMR plate", usd: 142.99, fp: "rmr",
      fits: ["po-rmr", "gx-trij-sro", "gx-holo-407c", "po-507c", "gx-holo-508t"], mat: "6061 aluminum", what: "Trijicon RMR and SRO, Holosun 407C, 507C and 508T",
      blurb: "Aluminium plate for RMR-pattern sights with a 10-8 rear sight on it: on the X-Series, Legion, M17 and M18 slides the rear sight comes off with the optic cover plate.",
      src: ["chSigXRmr"], srcT: [tB + " The plate carries a 10-8 rear sight and needs the ROMEO1PRO / DPP cut."] })
  ];
}
// Ruger (12-19). The Ruger-5.7's slide is drilled and tapped for an optic adapter plate sold separately: ShopRuger lists
// three, each $42.95, 6061-T6 aluminium, two #6-32 screws, each naming the sights it takes. The RXM's cut takes RMR, DPP
// and RMSc sights directly; C&H makes an aluminium filler plate for Holosun's K sights (RUG-RXM-RMSc-FIL). C&H also
// sells an RMR-pattern filler plate for the RXM, left out here: Ruger says those sights mount directly.
function gsxFitRugerPlates() {
  var s57 = "Ruger-5.7 slide (drilled and tapped for a plate)";
  var r57 = function (o) { return gsxFitPlate(Object.assign({ brand: "Ruger", usd: 42.95, at: "ShopRuger", sys: ["ruger-57"], guns: ["ruger-ruger-57"], slide: s57, mat: "6061-T6 aluminum" }, o)); };
  return [
    r57({ id: "fit-rug-57-ff", name: "Ruger-5.7 optic adapter plate, for Burris FastFire and Vortex Viper", short: "Ruger-5.7 FastFire / Viper plate", fp: "docter", fits: ["gx-burris-ff3"],
      what: "Burris FastFire and Vortex Viper", blurb: "Ruger's own plate (90720) for the Ruger-5.7: it screws to the drilled and tapped slide with two #6-32 screws and carries the Burris FastFire and the Vortex Viper.",
      src: ["rug90720"], srcT: ["ShopRuger's page for plate 90720: for the Ruger-5.7 pistol; fits Burris FastFire and Vortex Viper sights; 6061-T6 aluminum; $42.95."] }),
    r57({ id: "fit-rug-57-docter", name: "Ruger-5.7 optic adapter plate, for Docter, Meopta, EOTech, Insight and Noblex sights", short: "Ruger-5.7 Docter-pattern plate", fp: "docter", fits: ["gx-vortex-venom"],
      what: "Docter-pattern sights (Ruger names Docter, Meopta, EOTech, Insight and Noblex)", blurb: "Ruger's own plate (90722) for the Ruger-5.7, for Docter-pattern sights: Ruger names Docter, Meopta, EOTech, Insight and Noblex. The open Vortex Venom has the Docter footprint.",
      src: ["rug90722", "egwVenom"], srcT: ["ShopRuger's page for plate 90722: for the Ruger-5.7 pistol; fits Docter, Meopta, EOTech, Insight and Noblex sights; 6061-T6 aluminum; $42.95.", "EGW: the open Vortex Venom has the Docter / Noblex footprint (the 2025 Venom Enclosed has another)."] }),
    r57({ id: "fit-rug-57-jp", name: "Ruger-5.7 optic adapter plate, for JPoint, Shield RMS and SIG ROMEOZero", short: "Ruger-5.7 JPoint / Shield plate", fp: "rmsc", fits: ["gx-shield-rmsc", "gx-sig-r0-elite"],
      what: "JPoint, Shield and SIG ROMEOZero sights (not the Holosun 407K or 507K)", blurb: "Ruger's own plate (90723) for the Ruger-5.7, for the JPoint, Shield RMS and SIG ROMEOZero. Ruger notes that it does not fit the Holosun 407K or 507K.",
      src: ["rug90723", "rugerMax9", "sigR0e"], srcT: ["ShopRuger's page for plate 90723: for the Ruger-5.7 pistol; fits the JPoint MRD, Shield RMS and SIG SAUER ROMEOZero, not the Holosun 407K or 507K; 6061-T6 aluminum; $42.95 (listed out of stock on 12-19).",
        "Ruger's MAX-9 page gives JPoint and Shield RMSc as one optic pattern, so the Shield RMSc sits on this plate too.", "SIG puts the ROMEOZero Elite on the same Shield RMSc footprint as the ROMEOZero."] }),
    gsxFitPlate({ id: "fit-ch-rxm-k", brand: "C&H Precision Weapons", name: "Ruger RXM plate, for Holosun 407K, 507K", short: "C&H RXM K plate", usd: 79.95, sys: ["ruger-rxm"], guns: ["ruger-rxm"], slide: "Ruger RXM slide",
      fp: "k", fits: ["gx-holo-407k", "gx-holo-507k"], mat: "6061 aluminum", what: "Holosun 407K and 507K",
      blurb: "Aluminium filler plate (RUG-RXM-RMSc-FIL) that sits in the RXM's optic cut and carries Holosun's K-footprint 407K and 507K, which the cut does not take directly.",
      src: ["chRxmK"], srcT: ["C&H's page for this plate (RUG-RXM-RMSc-FIL): for the Ruger RXM; its title names the Holosun 407K and 507K and the box has screws for both (its fit list shows the 407K); 6061 aluminum; $79.95."] })
  ];
}
// CZ (12-19). CZ's optics-ready P-10 slides (CZ: the P-10 C OR "comes with a modified slide for easy attachment of a red
// dot sight") have a factory cut with a removable cover plate near the rear sight (EGW); every optic sits on an adapter
// plate in the cover plate's place. Plates, each limited to the P-10s its maker names: CZ-USA's own three (RMR 1, DPP 2,
// VNM 3; CZ-USA's shop gives names and prices only, EuroOptic's page for the RMR 1 names the P-10 S, C and F and the RMR
// footprint), Holosun's for its 509 series and K sights, Aimpoint's ACRO plate (the P-10 C OR only), EGW's three
// ($49.99, 7075 aluminium) and C&H's (C&H's lists: P-10 C, F, F 45, S and V4; SIG sells C&H's ROMEO-X PRO plate). The
// P-10 F Competition Ready's optics-cut slide takes CZ-USA's and Holosun's plates (made for P-10 optics-ready slides) and
// EGW's (Guns.com's review names EGW for it); C&H and Aimpoint do not name it. Left out: CZUB's own P-10 plates on
// CZ-USA's shop (names only: "RMR Holosun", "RTS Razor", "Docter M3 thread", "Shield"), and C&H's plates for sights not
// in this catalog (509 ACSS, RMRcc, C&H's own).
var GSX_FIT_CZ_OR = ["cz-p-10-c-optics-ready", "cz-p-10-f-optics-ready", "cz-p-10-s-optics-ready"];
var GSX_FIT_CZ_ALL = GSX_FIT_CZ_OR.concat(["cz-p-10-f-competition-ready"]);
function gsxFitCzPlates() {
  var sl = "CZ P-10 optics-ready slide (C OR, F OR, S OR, F Competition Ready)", slC = "CZ P-10 optics-ready slide (C OR, F OR, S OR; C&H's list)";
  var P = function (d) { return function (o) { return gsxFitPlate(Object.assign({ sys: ["cz-p10-or"] }, d, o)); }; };
  var cz = P({ brand: "CZ-USA", guns: GSX_FIT_CZ_ALL, slide: sl, usd: 43.95 }), hs = P({ brand: "Holosun", guns: GSX_FIT_CZ_ALL, slide: sl, usd: 47.05, at: "Holosun" });
  var egw = P({ brand: "EGW", guns: GSX_FIT_CZ_ALL, slide: sl, usd: 49.99, mat: "7075 aluminum" }), ch = P({ brand: "C&H Precision Weapons", guns: GSX_FIT_CZ_OR, slide: slC });
  var tEo = "EuroOptic (a retailer) lists CZ-USA's three P-10 plates, RMR 1 (19230), DDP 2 (19231) and VNM 3 (19232), each at $43.95 list.";
  var tE = "EGW's P-10 page: the C, F and S Optics Ready have a factory cut with a removable cover plate near the rear sight; EGW's P-10 OR plate ($49.99, 7075 aluminum) comes in three versions, for RMR-pattern sights, for Holosun K / EPS Carry / Shield RMS / RMSc sights, and for the Venom, Viper and FastFire 3 / 4.";
  var tG = "Guns.com's review of the P-10 F Competition Ready: its optics-cut slide takes almost any red dot on the appropriate adapter plate from companies like EGW.";
  var tCl = "C&H's list of plates for the CZ P-10 C includes this one.", tSl = "C&H's list of plates for the CZ P-10 S includes this one.";
  var keep = " It takes the place of the factory cover plate on the P-10's optics-ready cut.";
  var rmr = ["po-rmr", "gx-trij-sro", "po-rcr", "po-507c", "gx-holo-407c", "gx-holo-508t"];
  return [
    // ---- CZ-USA's own plates
    cz({ id: "fit-cz-p10-rmr", name: "P10 RMR 1 optic plate, for Trijicon RMR-pattern sights", short: "CZ-USA P10 RMR 1 plate", at: "list price, EuroOptic", mat: "Steel", fp: "rmr",
      fits: rmr.concat(["gx-swampfox-kingslayer"]), what: "RMR-footprint sights: Trijicon RMR, SRO and RCR, Holosun 407C, 507C and 508T, Swampfox Kingslayer",
      blurb: "CZ-USA's own steel plate (19230) for RMR-footprint sights, made for the P-10's optics-ready slides; the plate screws come with it. EuroOptic's page for it read \"no longer available\" on 12-19.",
      src: ["eoCzRmr", "eoCzVnm"], srcT: ["EuroOptic's page for 19230: a factory steel mounting plate designed for CZ P-10 Optics Ready pistols (P-10 S, P-10 C and P-10 F), for red dots with the Trijicon RMR footprint, including models from Holosun, ADE, Riton and Swampfox; slide-to-plate screws included; listed as no longer available.", tEo] }),
    cz({ id: "fit-cz-p10-dpp", name: "P10 DPP 2 optic plate, for Leupold DeltaPoint Pro-pattern sights", short: "CZ-USA P10 DPP 2 plate", at: "list price, EuroOptic", fp: "dpp",
      fits: ["gx-leu-dpp", "gx-vortex-def-st"], what: "DeltaPoint Pro-pattern sights: Leupold DeltaPoint Pro, Vortex Defender-ST",
      blurb: "CZ-USA's own plate (19231) for DeltaPoint Pro (DPP) pattern sights on the P-10's optics-ready slides. Only its name and price are published; the footprint is in its name.",
      src: ["eoCzVnm"], srcT: [tEo + " The DPP 2's page gives no fit list beyond its name."] }),
    cz({ id: "fit-cz-p10-vnm", name: "P10 VNM 3 optic plate, for the Vortex Venom", short: "CZ-USA P10 VNM 3 plate", at: "CZ-USA", fp: "docter",
      fits: ["gx-vortex-venom"], what: "Vortex Venom (the open Venom, Docter footprint)",
      blurb: "CZ-USA's own plate (19232) for the Vortex Venom on the P-10's optics-ready slides. CZ-USA's shop gives only its name and price; the open Venom has the Docter footprint.",
      src: ["czusaVnm", "eoCzVnm", "egwVenom"], srcT: ["CZ-USA's shop: CZUSA Optic Plate P10 VNM 3, item 19232, $43.95 (no fit list).", tEo, "EGW: the open Vortex Venom has the Docter / Noblex footprint (the 2025 Venom Enclosed has another)."] }),
    // ---- by the optic's maker
    hs({ id: "fit-hs-p10-509", name: "509PLT-CZP10 plate, for the Holosun 509 series", short: "Holosun 509PLT-CZP10 plate", mat: "Aluminum", fp: "509t", fits: ["gx-holo-509t"], what: "Holosun 509 series (here the 509T)",
      blurb: "Holosun's own plate for its enclosed 509 series on factory optics-ready CZ P-10 slides.",
      src: ["hsP10s509"], srcT: ["Holosun's page: the 509PLT-CZP10 is for factory optics ready CZ P-10 pistol slides and the Holosun 509 series; aluminum; $47.05."] }),
    hs({ id: "fit-hs-p10-k", name: "KPLT-CZP10C plate, for Holosun 407K, 507K", short: "Holosun KPLT-CZP10C plate", mat: "6061 aluminum", fp: "k", fits: ["gx-holo-407k", "gx-holo-507k"], what: "Holosun 407K and 507K (K footprint)",
      blurb: "Holosun's own plate for its K-footprint 407K and 507K on CZ P-10 optics-ready slides.",
      src: ["hsP10k"], srcT: ["Holosun's page: the KPLT-CZP10C K footprint adapter plate is for CZ P10 optics-ready pistol slides and the 407K / 507K; 6061 aluminum; $47.05."] }),
    gsxFitPlate({ id: "fit-aim-p10c-acro", brand: "Aimpoint", name: "CZ P10 ACRO mount plate, for Aimpoint ACRO", short: "Aimpoint CZ P10 ACRO plate", usd: 66, at: "Aimpoint US store", sys: ["cz-p10-or"],
      guns: ["cz-p-10-c-optics-ready"], slide: "CZ P-10 C OR slide (the only P-10 Aimpoint names)", fp: "acro", fits: ["po-acro"], what: "Aimpoint ACRO P-1 and P-2",
      blurb: "Aimpoint's own plate (200522) for its ACRO on the P-10 C OR, the only P-10 Aimpoint names for it. Aimpoint recommends installation by a certified gunsmith.",
      src: ["aimP10"], srcT: ["Aimpoint's US store, item 200522: for mounting ACRO sights on optic ready CZ P-10 C OR handguns; $66.00 online; installation by a certified gunsmith recommended."] }),
    // ---- EGW
    egw({ id: "fit-egw-p10-rmr", name: "P-10 OR plate, for Trijicon RMR, SRO, RCR; Holosun 407C, 507C, 508T", short: "EGW P-10 OR RMR plate", fp: "rmr", fits: rmr,
      what: "Trijicon RMR, SRO and RCR, Holosun 407C, 507C and 508T", blurb: "EGW's aluminium plate for RMR-pattern sights." + keep,
      src: ["egwP10", "gunsP10fc"], srcT: [tE, tG] }),
    egw({ id: "fit-egw-p10-k", name: "P-10 OR plate, for Holosun K and EPS sights, Shield RMSc and DeltaPoint Pro patterns", short: "EGW P-10 OR K / RMSc / DPP plate", fp: "k",
      fits: ["gx-holo-407k", "gx-holo-507k", "gx-holo-eps", "po-eps", "gx-holo-scs-carry", "gx-vortex-def-ccw", "gx-vortex-def-st", "gx-leu-dpp", "gx-shield-rmsc", "gx-sig-r0-elite", "gx-olight-osight-se", "gx-sig-romeox-compact"],
      what: "Holosun 407K, 507K, EPS, EPS Carry and SCS Carry; Vortex Defender-CCW and -ST; Leupold DeltaPoint Pro; Shield RMSc; SIG ROMEOZero; Olight Osight SE",
      blurb: "EGW's aluminium plate (49375) for factory optics-ready CZ slides that takes Holosun's K and EPS sights, Shield RMSc-pattern sights and DeltaPoint Pro-pattern sights. EGW notes that this plate has no rear iron sight, that the open Vortex Venom does not fit it, and that it should be installed and checked by a qualified gunsmith.",
      src: ["egwP10k", "egwP10", "sigR0e", "sigRxc", "gunsP10fc"],
      srcT: ["EGW's page for 49375 ($49.99, 7075 aluminum): fits factory Optics Ready CZ slides only (Shadow 2 OR, Shadow 2 Compact OR, P-10 C, F and S Optics Ready); names the Holosun 407K, 507K, EPS, EPS Carry and SCS Carry, Vortex Defender CCW and ST, Leupold DeltaPoint Pro, Shield RMS / RMSc, SIG Romeo Zero, OSight SE and other RMSc or DeltaPoint Pro-pattern sights; not the original Vortex Venom; no rear iron sight on the plate.",
        tE, "SIG lists the ROMEOZero Elite on the Shield RMSc footprint, the ROMEOZero's.", "SIG: the ROMEO-X COMPACT is designed for all pistols using the Shield RMSc footprint.", tG] }),
    egw({ id: "fit-egw-p10-venom", name: "P-10 OR plate, for Vortex Venom, Viper; Burris FastFire 3, 4", short: "EGW P-10 OR Venom / FastFire plate", fp: "docter", fits: ["gx-vortex-venom", "gx-burris-ff3"],
      what: "Vortex Venom and Viper, Burris FastFire 3 and 4", blurb: "EGW's aluminium plate for the Vortex Venom and Viper and the Burris FastFire 3 and 4." + keep,
      src: ["egwP10", "gunsP10fc"], srcT: [tE, tG] }),
    // ---- C&H Precision (each sold as "CZ P-10 V4 MIL / LEO to ...")
    ch({ id: "fit-ch-cz-rxp", name: "CZ P-10 plate, for SIG ROMEO-X PRO", short: "C&H P-10 ROMEO-X PRO plate", usd: 79.99, mat: "6061 aluminum", fp: "dpp", fits: ["gx-sig-romeox-pro"], what: "SIG ROMEO-X PRO",
      blurb: "Aluminium plate with stainless T-nuts that mounts SIG's ROMEO-X PRO on an optics-ready P-10 slide. SIG sells it too.",
      src: ["sigChCz", "chCzRxp", "chCzC", "chCzS"], srcT: ["SIG's page for this C&H plate (8301432): fits the CZ P-10 C, P-10 F, P-10 F 45, P-10 S and P-10 V4; 6061 aluminum, 416 stainless steel T-nuts; plate and optic screws included; $79.99.", "C&H's page for CZ-RXP: fits the CZ P-10 C, P-10 F, P-10 F 45, P-10 S and P-10 V4; the SIG ROMEO-X PRO; 6061 aluminum; $79.99.", tCl, tSl] }),
    ch({ id: "fit-ch-cz-rsh", name: "CZ P-10 plate, for Trijicon RMR, SRO; Holosun 407C, 507C, 508T", short: "C&H P-10 RMR plate", usd: 79.99, mat: "6061 aluminum", fp: "rmr",
      fits: ["po-rmr", "gx-trij-sro", "gx-holo-407c", "po-507c", "gx-holo-508t"], what: "Trijicon RMR and SRO, Holosun 407C, 507C and 508T",
      blurb: "Aluminium plate (CZ-RSH) for RMR-pattern sights on an optics-ready P-10 slide; the hardware is stainless steel.",
      src: ["chCzRsh", "chCzC", "chCzS"], srcT: ["C&H's page for CZ-RSH: fits the CZ P-10 C, P-10 F, P-10 F 45, P-10 S and P-10 V4; Trijicon RMR and SRO, Holosun 407C, 507C, 507Comp and 508T; 6061 aluminum; $79.99.", tCl, tSl] }),
    ch({ id: "fit-ch-cz-rsh-st", name: "CZ P-10 steel plate, for Trijicon RMR, SRO, RCR; Holosun 407C, 507C, 508T", short: "C&H P-10 RMR steel plate", usd: 79.99, mat: "Steel", fp: "rmr", fits: rmr,
      what: "Trijicon RMR, SRO and RCR, Holosun 407C, 507C and 508T", blurb: "Steel version of C&H's RMR-pattern plate for the P-10; this one also names the Trijicon RCR.",
      src: ["chCzRshSt", "chCzC", "chCzS"], srcT: ["C&H's product page: CZ P-10 V4 MIL / LEO to Trijicon RMR / SRO / RCR / Holosun 407C / 507C / 507Comp / 508T (and C&H's own sights), steel; $79.99.", tCl, tSl] }),
    ch({ id: "fit-ch-cz-dpp", name: "CZ P-10 plate, for Leupold DeltaPoint Pro and EOTech EFLX", short: "C&H P-10 DPP plate", usd: 79.99, fp: "dpp", fits: ["gx-leu-dpp"], what: "Leupold DeltaPoint Pro (and EOTech EFLX)",
      blurb: "C&H's plate for the Leupold DeltaPoint Pro (and EOTech's EFLX) on an optics-ready P-10 slide.",
      src: ["chCzDpp", "chCzC", "chCzS"], srcT: ["C&H's product page: CZ P-10 V4 MIL / LEO, Leupold DeltaPoint Pro and EOTech EFLX; $79.99.", tCl, tSl] }),
    ch({ id: "fit-ch-cz-509", name: "CZ P-10 steel plate, for Holosun 509T", short: "C&H P-10 509T plate", usd: 67.99, mat: "Steel", fp: "509t", fits: ["gx-holo-509t"], what: "Holosun 509T",
      blurb: "Steel plate for the enclosed Holosun 509T on an optics-ready P-10 slide.",
      src: ["chCz509", "chCzC", "chCzS"], srcT: ["C&H's product page: CZ P-10 V4 MIL / LEO to Holosun 509T, steel; $67.99.", tCl, tSl] }),
    ch({ id: "fit-ch-cz-eps", name: "CZ P-10 plate, for Holosun EPS, EPS Carry, SCS Carry", short: "C&H P-10 EPS plate", usd: 79.99, mat: "6061 aluminum", fp: "k", fits: ["gx-holo-eps", "po-eps", "gx-holo-scs-carry"],
      what: "Holosun EPS, EPS Carry and SCS Carry", blurb: "Aluminium plate (CZ-EPS) for Holosun's enclosed EPS, EPS Carry and SCS Carry on an optics-ready P-10 slide.",
      src: ["chCzEps", "chCzC", "chCzS"], srcT: ["C&H's page for CZ-EPS: fits the CZ P-10 C, P-10 F, P-10 F 45, P-10 S and P-10 V4; its optic list names the EPS and EPS Carry, its title adds the SCS Carry; 6061 aluminum; $79.99.", tCl, tSl] }),
    ch({ id: "fit-ch-cz-k", name: "CZ P-10 plate, for Holosun 407K, 507K", short: "C&H P-10 K plate", usd: 79.99, mat: "6061 aluminum", fp: "k", fits: ["gx-holo-407k", "gx-holo-507k"], what: "Holosun 407K and 507K",
      blurb: "Aluminium plate (CZ-HOLOk) for Holosun's K-footprint 407K and 507K on an optics-ready P-10 slide.",
      src: ["chCzK", "chCzC", "chCzS"], srcT: ["C&H's page for CZ-HOLOk: fits the CZ P-10 C, P-10 F, P-10 F 45, P-10 S and P-10 V4; Holosun 407K and 507K; 6061 aluminum; $79.99.", tCl, tSl] }),
    ch({ id: "fit-ch-cz-acro", name: "CZ P-10 steel plate, for Aimpoint ACRO", short: "C&H P-10 ACRO plate", usd: 67.99, mat: "Mild steel", fp: "acro", fits: ["po-acro"], what: "Aimpoint ACRO",
      blurb: "Steel plate (CZ-ACRO-XL-ST) with the clamp rail the Aimpoint ACRO locks onto, for an optics-ready P-10 slide.",
      src: ["chCzAcro", "chCzC", "chCzS"], srcT: ["C&H's page for CZ-ACRO-XL-ST: fits the CZ P-10 C, P-10 F, P-10 F 45, P-10 S and P-10 V4; Aimpoint ACRO P-1 and P-2; mild steel; $67.99.", tCl, tSl] }),
    ch({ id: "fit-ch-cz-mps", name: "CZ P-10 steel plate, for Steiner MPS", short: "C&H P-10 MPS plate", usd: 67.49, mat: "Mild steel", fp: "acro", fits: ["gx-steiner-mps"], what: "Steiner MPS",
      blurb: "Steel plate (CZ-MPS-ST) for the enclosed Steiner MPS on an optics-ready P-10 slide.",
      src: ["chCzMps", "chCzC", "chCzS"], srcT: ["C&H's page for CZ-MPS-ST: fits the CZ P-10 C, P-10 F, P-10 F 45, P-10 S and P-10 V4; Steiner MPS; mild steel; $67.49.", tCl, tSl] })
  ];
}
// Taurus (12-19). The plates Taurus packs with two optic-ready pistols. G3 Tactical: "T.O.R.O. slide with four
// interchangeable red dot mounting plates", each with its own pattern (1: Docter, Venom, FastFire; 2: Trijicon RMR,
// Holosun 407C / 507C; 3: C-More STS2, not shown here as no C-More sight is in this catalog; 4: Leupold DeltaPoint Pro).
// TX22 Competition: "2 small adapter plates are provided to provide 4 different mounting patterns" for the sights Taurus
// names; Taurus does not say which plate takes which, so the pair is one card. A plate's pattern takes the other sights
// of the same footprint (RMR: SRO, RCR, 508T, Kingslayer; DeltaPoint Pro: Defender-ST, ROMEO-X PRO; not the ROMEO1PRO,
// which SIG says does not fit every DPP cut).
function gsxFitTaurusPlates() {
  var rmr = ["po-rmr", "gx-trij-sro", "po-rcr", "po-507c", "gx-holo-407c", "gx-holo-508t", "gx-swampfox-kingslayer"], dpp = ["gx-leu-dpp", "gx-vortex-def-st", "gx-sig-romeox-pro"];
  var g3 = function (o) { return gsxFitPlate(Object.assign({ brand: "Taurus", box: "gun", sys: ["taurus-g3-toro"], guns: ["taurus-g3-tactical"], slide: "Taurus G3 T.O.R.O. slide (G3 Tactical)", src: ["tauG3Tac"] }, o)); };
  var tG3 = "Taurus's G3 Tactical page: \"T.O.R.O. (Taurus Optic Ready Option) slide with four interchangeable red dot mounting plates\"; each plate has a mounting pattern specific to: ";
  return [
    g3({ id: "fit-tau-g3-p1", name: "T.O.R.O. plate 1, for Docter, Venom, FastFire", short: "Taurus T.O.R.O. plate 1", fp: "docter", fits: ["gx-vortex-venom", "gx-burris-ff3"],
      what: "Docter, Vortex Venom and Burris FastFire", blurb: "One of the four plates that come with the G3 Tactical: Taurus's pattern for Docter-type sights, the Vortex Venom and the Burris FastFire.",
      srcT: [tG3 + "plate 1, \"Docter, Venom, FastFire\"."] }),
    g3({ id: "fit-tau-g3-p2", name: "T.O.R.O. plate 2, for Trijicon RMR, Holosun 407C, 507C", short: "Taurus T.O.R.O. plate 2", fp: "rmr", fits: rmr,
      what: "RMR-pattern sights: Trijicon RMR (and SRO, RCR), Holosun 407C, 507C (and 508T), Swampfox Kingslayer",
      blurb: "One of the four plates that come with the G3 Tactical: Taurus's pattern for the Trijicon RMR and Holosun 407C / 507C, the RMR footprint.",
      srcT: [tG3 + "plate 2, \"Trijicon RMR, Holosun 407c/507c\"."] }),
    g3({ id: "fit-tau-g3-p4", name: "T.O.R.O. plate 4, for Leupold DeltaPoint Pro", short: "Taurus T.O.R.O. plate 4", fp: "dpp", fits: dpp,
      what: "DeltaPoint Pro-pattern sights: Leupold DeltaPoint Pro, Vortex Defender-ST, SIG ROMEO-X PRO",
      blurb: "One of the four plates that come with the G3 Tactical: Taurus's pattern for the Leupold DeltaPoint Pro. SIG makes the ROMEO-X PRO for the DeltaPoint Pro footprint.",
      src: ["tauG3Tac", "sigRxp"], srcT: [tG3 + "plate 4, \"Leupold Deltapoint Pro\".", "SIG: the ROMEO-X PRO is designed for optic-ready pistols with the DPP footprint."] }),
    gsxFitPlate({ id: "fit-tau-tx22c", brand: "Taurus", name: "TX22 Competition adapter plates (two plates, four patterns)", short: "Taurus TX22 Competition plates", box: "gun",
      sys: ["taurus-tx22-comp"], guns: ["taurus-tx22-competition"], slide: "TaurusTX 22 Competition slide", fp: "rmr",
      fits: rmr.concat(["gx-vortex-venom", "gx-burris-ff3"], dpp), what: "RMR, Docter / Venom / FastFire, C-More STS2 and DeltaPoint Pro patterns",
      forT: "Four patterns between them; Taurus names the Trijicon RMR, C-More STS2, Vortex Venom, Docter Noblex, Burris FastFire, Sightmark Mini, Holosun 507C, Leupold DeltaPoint Pro and Bushnell RXS-250",
      blurb: "Taurus provides two small adapter plates with the TX22 Competition, giving four mounting patterns between them. Taurus does not say which plate takes which sight.",
      src: ["tauTx22cNews", "tauTx22c"], srcT: ["Taurus's release (January 2021): the slide is engineered for optic compatibility; 2 small adapter plates are provided to provide 4 different mounting patterns; it names the Trijicon RMR, C-More STS2, Vortex Venom, Docter Noblex, Burris FastFire, Sightmark Mini, Holosun HS507C, Leupold DeltaPoint Pro and Bushnell RXS-250, \"but not limited to\" these.",
        "Taurus's TX22 Competition page (1-TX22C151): \"the upgraded, red dot optics-ready slide\"."] })
  ];
}
// Springfield Armory (12-19). Echelon: Springfield's VIS plate (EC5077, $29.99, nitrided steel), sold in an ACRO or a
// Docter footprint, for the sights the Variable Interface System's pins do not take ("require a larger footprint area",
// The Armory Life). XD-M Elite OSP: Springfield's XD OSP plates (XD507, $25), Plates 1 to 4, each for a footprint, with
// the sights Springfield tested on it; Springfield's page says to go by a sight's footprint for the rest, so a sight is
// listed on a plate when its own maker gives it that footprint (the optics guide's sources; the open Vortex Venom's from
// EGW). The OSP pages do not say which plates come in the box (Springfield's 2019 XD-M OSP 10mm shipped with three), so
// each is priced as Springfield sells it. Hellcat OSP family: C&H's plate for Holosun's 407K and 507K, which C&H says
// do not fit the Springfield Micro (RMSc) cut directly; the EPS Carry and SCS Carry sit on Holosun's RMSc-to-K plate.
function gsxFitSpringfieldPlates() {
  var SA = "Springfield Armory";
  var ech = ["springfield-echelon-4-0c-9mm", "springfield-echelon-4-0c-comp-9mm", "springfield-armory-echelon-4-5f"];
  var xdm = ["springfield-xd-m-elite-4-5-osp-threaded-9mm", "springfield-xd-m-elite-4-5-osp-10mm"];
  var vis = function (o) { return gsxFitPlate(Object.assign({ brand: SA, usd: 29.99, at: SA, sys: ["spr-echelon-vis"], guns: ech, slide: "Springfield Echelon slide (Variable Interface System)", mat: "Steel, nitride finish" }, o)); };
  var xd = function (o) { return gsxFitPlate(Object.assign({ brand: SA, usd: 25, at: SA, sys: ["spr-xd-osp"], guns: xdm, slide: "Springfield XD-M Elite OSP slide" }, o)); };
  var tVis = "Springfield's store: EC5077, the Echelon Variable Interface System plate for ACRO & DOCTER footprint, $29.99, steel with a nitride finish, sold in an ACRO or a Docter footprint (pick one). ";
  var tXd = "Springfield's store: the XD OSP optic mounting plate (XD507), $25, for the XD-M, XD-M Elite, XD Mod.2 and XD Mod.3 OSP; the chart covers some popular red dots, and for the rest Springfield says to go by the sight's footprint. ";
  var tVen = "EGW: the open Vortex Venom has the Docter / Noblex footprint (the 2025 Venom Enclosed has another).";
  return [
    vis({ id: "fit-spr-vis-acro", name: "Echelon VIS plate, ACRO footprint (EC5077)", short: "Springfield VIS ACRO plate", fp: "acro", fits: ["po-acro", "gx-steiner-mps"],
      what: "Aimpoint ACRO and Steiner MPS", blurb: "Springfield's own steel plate for the Echelon in the ACRO footprint: ACRO-size sights need a larger footprint area than the slide's pins locate, so they sit on this plate.",
      src: ["sprVisPlate", "sprVisChart"], srcT: [tVis + "ACRO plate: Aimpoint ACRO, Steiner MPS, Viridian RFX45.", "Springfield's Echelon fitment chart puts the Aimpoint ACRO and Steiner MPS on the VIS ACRO plate."] }),
    vis({ id: "fit-spr-vis-docter", name: "Echelon VIS plate, Docter footprint (EC5077)", short: "Springfield VIS Docter plate", fp: "docter", fits: ["gx-burris-ff3", "gx-vortex-venom"],
      what: "Docter-footprint sights: Burris FastFire 3, Vortex Venom", blurb: "Springfield's own steel plate for the Echelon in the Docter footprint. Springfield lists the Burris FastFire 2 and 4 and the Vortex Viper for it; the FastFire 3 and the open Vortex Venom have the same footprint.",
      src: ["sprVisPlate", "sprXdPlate", "egwVenom"], srcT: [tVis + "Docter plate: Burris FastFire 2 and 4, Vortex Viper, HEX Dragonfly and others.", "Springfield's XD OSP plate page puts the Burris FastFire 2, 3 and 4 on the Docter footprint.", tVen] }),
    xd({ id: "fit-spr-xd-p1", name: "XD OSP Plate 1, Docter footprint", short: "Springfield XD OSP Plate 1", fp: "docter", fits: ["gx-burris-ff3", "gx-vortex-venom"],
      what: "Docter-footprint sights: Burris FastFire 3, Vortex Venom", blurb: "Springfield's XD OSP plate for the Docter footprint. Springfield tested the Burris FastFire 2, 3 and 4 and the Vortex Viper on it; the open Vortex Venom has the same footprint.",
      src: ["sprXdPlate", "egwVenom"], srcT: [tXd + "Plate 1 (Docter footprint): Burris FastFire 2, 3 and 4, Vortex Viper, Crimson Trace CT RAD and others.", tVen] }),
    xd({ id: "fit-spr-xd-p2", name: "XD OSP Plate 2, Shield / DeltaPoint Pro footprint", short: "Springfield XD OSP Plate 2", fp: "rmsc",
      fits: ["gx-shield-rmsc", "gx-vortex-def-ccw", "gx-vortex-def-st", "gx-leu-dpp", "gx-sig-r0-elite", "gx-sig-romeox-compact", "gx-olight-osight-se", "gx-sig-romeox-pro"],
      what: "Shield and DeltaPoint Pro-footprint sights: Shield RMSc, Vortex Defender-CCW and Defender-ST, Leupold DeltaPoint Pro, SIG ROMEOZero Elite, ROMEO-X COMPACT and ROMEO-X PRO, Olight Osight SE",
      blurb: "Springfield's XD OSP plate for the Shield and DeltaPoint Pro footprints. Springfield tested Shield's RMSc family and Vortex's Defender-CCW and Defender-ST on it; sights with the same footprints, by their makers, are listed too.",
      src: ["sprXdPlate", "sigR0e", "sigRxc", "sigRxp", "olightSe"], srcT: [tXd + "Plate 2 (Shield / DPP footprint): Shield RMSc, SMSc, SMS2 and RMSX, Vortex Defender ST, Defender XL and Defender CCW, EOTech EFLX and others.",
        "SIG lists the ROMEOZero Elite on the Shield RMSc footprint.", "SIG: the ROMEO-X COMPACT is designed for all pistols using the Shield RMSc footprint.", "SIG: the ROMEO-X PRO is designed for optic-ready pistols with the DeltaPoint Pro footprint.", "Olight lists the Osight SE with the RMSc footprint."] }),
    xd({ id: "fit-spr-xd-p3", name: "XD OSP Plate 3, Trijicon / Holosun footprint", short: "Springfield XD OSP Plate 3", fp: "rmr",
      fits: ["po-rmr", "gx-trij-sro", "po-rcr", "po-507c", "gx-holo-407c", "gx-holo-508t", "gx-holo-509t", "gx-swampfox-kingslayer"],
      what: "Trijicon and Holosun sights: Trijicon RMR, SRO and RCR, Holosun 407C, 507C, 508T and 509T, Swampfox Kingslayer",
      blurb: "Springfield's XD OSP plate for the Trijicon / Holosun footprint. Springfield tested the Trijicon RMR and SRO, Holosun's 407C, 507C, 508T and 509T and the Swampfox Kingslayer on it; the Trijicon RCR has the RMR footprint.",
      src: ["sprXdPlate"], srcT: [tXd + "Plate 3 (Trijicon / Holosun footprint): Holosun 407C-X2, 507C-X2, 508T and 509T, Swampfox Kingslayer, Liberty, Justice and Kraken, Trijicon RMR and SRO and others."] }),
    xd({ id: "fit-spr-xd-p4", name: "XD OSP Plate 4, Holosun K series footprint", short: "Springfield XD OSP Plate 4", fp: "k",
      fits: ["gx-holo-407k", "gx-holo-507k", "po-eps", "gx-holo-eps", "gx-holo-scs-carry"],
      what: "Holosun K-series sights: 407K, 507K, EPS Carry, EPS and SCS Carry",
      blurb: "Springfield's XD OSP plate for Holosun's K series footprint. Springfield tested the 407K, 507K, EPS Carry and EPS on it; Holosun gives the SCS Carry the K footprint too.",
      src: ["sprXdPlate", "holoScsCarry"], srcT: [tXd + "Plate 4 (Holosun K series footprint): Holosun 407K, 507K, EPS Carry and EPS.", "Holosun gives the SCS Carry the K footprint."] }),
    gsxFitPlate({ id: "fit-ch-sa-holok", brand: "C&H Precision Weapons", name: "Springfield Hellcat plate, RMSc cut to Holosun 407K, 507K", short: "C&H Hellcat K plate", usd: 51.49,
      sys: ["spr-micro"], guns: ["springfield-hellcat-pro", "springfield-armory-hellcat-pro-osp", "springfield-armory-hellcat-osp"], slide: "Springfield Hellcat / Hellcat Pro OSP slide (RMSc cut)",
      fp: "k", fits: ["gx-holo-407k", "gx-holo-507k"], mat: "6061 aluminum, hard anodized black", what: "Holosun 407K and 507K",
      blurb: "C&H's aluminium plate (SAHC-HOLOk) for the Hellcat's RMSc optic cut: it carries Holosun's 407K and 507K, which the cut's recoil posts do not take as they are.",
      src: ["chSaHolok"], srcT: ["C&H's page: SAHC-HOLOk, $51.49, 6061 aluminum, MIL-SPEC Type III hard anodized black; for the Springfield Hellcat Pro, Hellcat RDP and Hellcat with the RMSc footprint; Holosun 407K and 507K; mounts them without modifying the slide's recoil posts."] })
  ];
}
// Heckler & Koch (12-19). VP9 optics-ready slides (VP9A1 F and K, VP9 Match): HK's own steel plates, each for a
// footprint, sold separately (HK's VP manual: "Not included with VP Optic Ready"); HK's webshop says each "works with all
// VP9OR models". Plates 01 (Meopta MeoSight III, EOTech MRDS, Noblex Sight III, Meprolight microRDS) and 03 (C-More STS2)
// carry no sight in this catalog, so they are left out. HK's VP9A1 manual puts the FastFire 2 / 3 on plate 1, against
// HK's model pages and webshop (plate 05); those two are followed. Plates 06 and 07 are on HK's model pages but not in
// its webshop, so they are priced at a retailer. A sight HK does not name is listed when its own maker gives it a named
// one's footprint; not the Steiner MPS (HK names only the ACRO for plate 06, and C&H makes separate MPS plates for
// other pistols) or SIG's ROMEO1PRO (SIG: it does not fit every DeltaPoint Pro cut).
function gsxFitHkPlates() {
  var G = ["hk-vp9a1-f", "hk-vp9a1-k", "hk-vp9-match"], WS = "HK's webshop", MG = "Midwest Gun Works, a retailer";
  var pl = function (o) { return gsxFitPlate(Object.assign({ brand: "Heckler & Koch", sys: ["hk-vp9-or"], guns: G, slide: "HK VP9 optics-ready slide (VP9A1 F, VP9A1 K, VP9 Match)", mat: "Steel" }, o)); };
  var tWs = function (n, pn, what) { return "HK's webshop: " + n + " (" + pn + "), $50.99, steel; \"Plate works with all VP9OR models\"; " + what + "."; };
  var tA1 = function (t) { return "HK's VP9A1 F page, optic plate options: " + t + "."; };
  var tMa = "HK's webshop lists this plate among the parts for the VP9 Match OR.";
  var rmsc = ["gx-shield-rmsc", "gx-sig-r0-elite", "gx-sig-romeox-compact", "gx-olight-osight-se", "gx-vortex-def-ccw"], sR = ["sigR0e", "sigRxc", "olightSe", "at3Dccw"];
  var tR = ["SIG lists the ROMEOZero Elite on the Shield RMSc footprint.", "SIG: the ROMEO-X COMPACT is designed for all pistols using the Shield RMSc footprint.",
    "Olight lists the Osight SE with the RMSc footprint.", "AT3 Tactical (a retailer) lists the Defender-CCW with the RMSc footprint; Vortex's own page names none."];
  return [
    pl({ id: "fit-hk-vp9-p2", name: "VP9 OR optics plate 02, for Trijicon RMR, Holosun", short: "HK VP9 plate 02", usd: 50.99, at: WS, fp: "rmr",
      fits: ["po-rmr", "gx-trij-sro", "po-rcr", "po-507c", "gx-holo-407c", "gx-holo-508t", "gx-swampfox-kingslayer"],
      what: "RMR-footprint sights: Trijicon RMR (and SRO, RCR), Holosun 407C, 507C and 508T, Swampfox Kingslayer",
      blurb: "HK's own steel plate 02 (50254262) for the Trijicon RMR and Holosun's RMR-footprint sights on an optics-ready VP9 slide; the SRO, RCR and Kingslayer share the RMR footprint. HK says it does not take the Holosun 507K or the Trijicon RMRcc.",
      src: ["hkWsP2", "hkVp9a1F"], srcT: [tWs("Optics Plate #2 for VP9 Optic Ready Models", "50254262", "compatible with the Trijicon RMR and Holosun, not the Holosun 507K or the Trijicon RMRcc"), tA1("Plate 02, Trijicon RMR, Holosun (part no. 50254262)")] }),
    pl({ id: "fit-hk-vp9-p4", name: "VP9 OR optics plate 04, for Leupold DeltaPoint", short: "HK VP9 plate 04", usd: 50.99, at: WS, fp: "dpp",
      fits: ["gx-leu-dpp", "gx-vortex-def-st", "gx-sig-romeox-pro"], what: "DeltaPoint Pro-footprint sights: Leupold DeltaPoint Pro, Vortex Defender-ST, SIG ROMEO-X PRO",
      blurb: "HK's own steel plate 04 (50254264) for the Leupold DeltaPoint on an optics-ready VP9 slide. The Vortex Defender-ST and SIG's ROMEO-X PRO have the DeltaPoint Pro footprint; SIG's ROMEO1PRO is left off (SIG: it does not fit every DeltaPoint Pro cut).",
      src: ["hkWsP4", "hkVp9a1F", "sigRxp", "swFit"], srcT: [tWs("Optics Plate #4 for VP Optics Ready Models", "50254264", "compatible with the Leupold DeltaPoint"), tA1("Plate 04, Leupold DeltaPoint (part no. 50254264)"),
        "SIG: the ROMEO-X PRO is designed for optic-ready pistols with the DeltaPoint Pro footprint.", "S&W's fitment guide puts the Vortex Defender-ST on the DeltaPoint Pro footprint."] }),
    pl({ id: "fit-hk-vp9-p5", name: "VP9 OR optics plate 05, for Burris FastFire, Vortex Viper, Venom", short: "HK VP9 plate 05", usd: 50.99, at: WS, fp: "docter",
      fits: ["gx-burris-ff3", "gx-vortex-venom"], what: "Burris FastFire 2 and 3, Vortex Viper and Venom",
      blurb: "HK's own steel plate 05 (50254265) for the Burris FastFire 2 and 3 and the Vortex Viper and Venom on an optics-ready VP9 slide.",
      src: ["hkWsP5", "hkVp9a1F"], srcT: [tWs("Optics Plate #5 for VP9 Optic Ready Models", "50254265", "compatible with the Burris FastFire 2 & 3 and the Vortex Viper & Venom"), tA1("Plate 05, Burris Fastfire 2 & 3, Vortex Viper & Venom (part no. 50254265)")] }),
    pl({ id: "fit-hk-vp9-p6", name: "VP9 OR optics plate 06, for Aimpoint ACRO", short: "HK VP9 plate 06", usd: 49, at: MG, fp: "acro",
      fits: ["po-acro"], what: "Aimpoint ACRO",
      blurb: "HK's own steel plate 06 (50257961) with the Aimpoint ACRO's footprint, for an optics-ready VP9 slide. HK's webshop does not list it; the price is a retailer's.",
      src: ["mgwHk6", "hkVp9a1F"], srcT: ["Midwest Gun Works (a retailer): Heckler and Koch VP9 Optics Ready Mounting Plate #6, Aimpoint ACRO (50257961), $49.00, steel; it provides an Aimpoint ACRO mounting footprint.", tA1("Plate 06, ACRO (part no. 50257961)")] }),
    pl({ id: "fit-hk-vp9-p7", name: "VP9 OR optics plate 07, for Shield RMSc", short: "HK VP9 plate 07", usd: 49, at: MG, fp: "rmsc",
      fits: rmsc, what: "Shield RMSc-footprint sights: Shield RMSc, SIG ROMEOZero Elite and ROMEO-X COMPACT, Olight Osight SE, Vortex Defender-CCW",
      blurb: "HK's own steel plate 07 (50236732) with the Shield RMSc's footprint, for an optics-ready VP9 slide; the other sights here have the same footprint, by their makers. HK's webshop does not list it; the price is a retailer's.",
      src: ["mgwHk7", "hkVp9a1F"].concat(sR), srcT: ["Midwest Gun Works (a retailer): Heckler and Koch VP9 Optics Ready Mounting Plate #7, Shield RMSc (50236732), $49.00, steel; it provides a Shield RMSc mounting footprint; sold out on 12-19.", tA1("Plate 07, Shield (part no. 50236732)")].concat(tR) }),
    pl({ id: "fit-hk-vp9-k", name: "VP9 OR Holosun K plate (EPS plate), for Holosun K sights, Shield RMSc", short: "HK VP9 Holosun K plate", usd: 50.99, at: WS, fp: "k",
      fits: ["gx-holo-407k", "gx-holo-507k", "po-eps", "gx-holo-eps", "gx-holo-scs-carry"].concat(rmsc),
      what: "Holosun K-footprint sights (407K, 507K, EPS Carry, EPS, SCS Carry) and Shield RMSc-footprint sights",
      blurb: "HK's own steel plate (51000381) for Holosun's K-footprint sights on an optics-ready VP9 slide; HK's VP9A1 pages call it the EPS plate. HK says it takes the Shield RMSc too, so the RMSc-footprint sights are listed on it as well.",
      src: ["hkWsK", "hkVp9a1F", "hkWsMatch", "holoEpsFull", "holoScsCarry"].concat(sR), srcT: [tWs("Holosun K Optics plate for VP9 OR Models", "51000381", "compatible with Holosun K optics and the Shield RMSc"), tA1("EPS Plate, Holosun EPS Carry (part no. 51000381)"), tMa,
        "Holosun: the full-size EPS mounts directly on the K footprint.", "Holosun gives the SCS Carry the K footprint."].concat(tR) }),
    pl({ id: "fit-hk-vp9-509", name: "VP9 OR 509T plate, for Holosun 509T", short: "HK VP9 509T plate", usd: 50.99, at: WS, fp: "509t",
      fits: ["gx-holo-509t"], what: "Holosun 509T",
      blurb: "HK's own steel plate (51000792) for Holosun's enclosed 509T on an optics-ready VP9 slide.",
      src: ["hkWs509", "hkVp9a1F", "hkWsMatch"], srcT: [tWs("509T Optics plate for VP9 OR Models", "51000792", "compatible with the Holosun 509T"), tA1("509T Plate, Holosun 509T (part no. 51000792)"), tMa] })
  ];
}
// ---- FN (12-19). The 509 MRD and Tactical models, the 510s and the 545s have FN's Low-Profile Optics Mounting System:
// a cut that takes the optic on a plate. FN's own MRD plates (FN's quick setup guide): 501 (with insert 505, the
// DeltaPoint Pro; on its own, the slide cap), 502 (insert 506, the RMR), 503 (insert 507, Docter, Venom, Viper, Burris)
// and 504 (the Vortex Razor and C-More STS2: left out, neither sight is in the catalog), each with its screw set. FN's
// pages list "Four MRD mounting plates" in the box of the 510 and 545 MRD and Tactical and the 509 LS Edge; FN says the
// 509 Compact Tactical ships with the optics-mounting kit and the 509 Midsize Tactical with adapter plates, its 509
// Compact MRD pages name the system "with plate adapters", and reviewers found the plates in the 509 Tactical's, 509
// Compact MRD's and 509 Midsize MRD's boxes. FN's ACRO mount (520) sits on plate 501 and is sold separately (Midwest
// Gun Works lists it for FN 509 pistols). Holosun's plates name the FN 509 (K plate) and the FN 509 Tactical (509
// plate); C&H's name the FN 509, 510 and 545. Five-seveN MRD: FN packs a set of plates with it and names the sights
// they take but not which plate takes which, so the set is one card; C&H makes Five-seveN plates for others. A plate's
// pattern takes the other sights of the same footprint (RMR: SRO, RCR, 407C, 507C, 508T, Kingslayer; DeltaPoint Pro:
// Defender-ST, ROMEO-X PRO; not the ROMEO1PRO, which SIG says does not fit every DPP cut).
var GSX_FIT_FN_LP = ["fn-509-compact-mrd", "fn-509-compact-mrd-comp", "fn-509-compact-tactical", "fn-509-midsize-mrd", "fn-509-midsize-tactical",
  "fn-509-tactical", "fn-509-ls-edge", "fn-510", "fn-510-mrd", "fn-510-tactical", "fn-545", "fn-545-mrd", "fn-545-tactical"];
var GSX_FIT_FN_509 = GSX_FIT_FN_LP.filter(function (id) { return id.indexOf("fn-509-") === 0; });
function gsxFitFnPlates() {
  var rmr = ["po-rmr", "gx-trij-sro", "po-rcr", "po-507c", "gx-holo-407c", "gx-holo-508t", "gx-swampfox-kingslayer"], dpp = ["gx-leu-dpp", "gx-vortex-def-st", "gx-sig-romeox-pro"];
  var MG = "Midwest Gun Works, FN's parts seller", sl = "FN MRD slides: 509 MRD and Tactical models, 510, 545";
  var fn = function (o) { return gsxFitPlate(Object.assign({ brand: "FN", box: "gun", sys: ["fn-lpoms"], guns: GSX_FIT_FN_LP, slide: sl }, o)); };
  var hs = function (o) { return gsxFitPlate(Object.assign({ brand: "Holosun", sys: ["fn-lpoms"], usd: 47.05, at: "Holosun", mat: "Aluminum" }, o)); };
  var ch = function (o) { return gsxFitPlate(Object.assign({ brand: "C&H Precision Weapons", sys: ["fn-lpoms"], guns: GSX_FIT_FN_LP, slide: "FN 509, FN 510 and FN 545 MRD slides (C&H's list)" }, o)); };
  var c57 = function (o) { return gsxFitPlate(Object.assign({ brand: "C&H Precision Weapons", sys: ["fn-57-mrd"], guns: ["fn-five-seven-mrd"], slide: "FN Five-seveN MRD slide (C&H: \"FN 5-7 and MRD\")" }, o)); };
  var tG = function (t) { return "FN's Optics Mounting Quick Setup Reference Guide: " + t + "."; };
  var tM = function (t) { return "Midwest Gun Works (the seller FN's parts page links): " + t + "."; };
  var boxS = ["fn510Mrd", "fn509e", "fn509ctNews", "fn509mtLp", "fn509cMrd", "si509t", "ath509c", "guns509m"];
  var boxT = ["FN's 510 MRD page lists \"Four MRD mounting plates\" under Ships With, as its 545 MRD, 510 Tactical and 545 Tactical pages do.",
    "FN's 509 LS Edge page lists \"Four MRD mounting plates\" under Ships With.",
    "FN's release for the 509 Compact Tactical (May 19, 2020): it ships with the optics-mounting kit.",
    "FN's 509 Midsize Tactical page: \"Included adapter plates\".",
    "FN's 509 Compact MRD page, and its Comp model's: the Low Profile Optics Mounting System \"with plate adapters for direct mounting of more than 10 optics\".",
    "Shooting Illustrated's 509 Tactical review: the MRD plates, MRD inserts and screws are included.",
    "Athlon Outdoors on the 509 Compact MRD: the box holds multiple sets of screws, adapter plates and inserts.",
    "Guns.com's 509 Midsize MRD review: it ships with all the tools to mount the most popular red dots."];
  var tCh = "C&H's list of plates for FN pistols includes this one.";
  var tChP = function (t, usd) { return "C&H's page: for the FN 509, FN 510 and FN 545; " + t + "; $" + usd.toFixed(2) + "."; };
  var t57 = function (t, usd) { return "C&H's page: for the FN 5-7 MRD; " + t + "; $" + usd.toFixed(2) + "."; };
  var tLst = function (t) { return "C&H's list of FN plates: " + t + "."; }, tPg = "C&H's page for this plate (its title and price as C&H's FN list gives them).";
  return [
    // ---- FN's own: three of the four MRD plates in the box, and the ACRO mount sold separately
    fn({ id: "fit-fn-501", name: "MRD plate 501 with insert 505, for Leupold DeltaPoint Pro", short: "FN MRD plate 501", usd: 24, fp: "dpp", fits: dpp,
      what: "DeltaPoint Pro-footprint sights: Leupold DeltaPoint Pro, Vortex Defender-ST, SIG ROMEO-X PRO",
      blurb: "FN's own plate 501, one of the four MRD plates that come with the pistol: with FN's DeltaPoint Pro insert (505) and screws it takes the Leupold DeltaPoint Pro, and with no optic it is the slide cap. The Vortex Defender-ST and SIG's ROMEO-X PRO have the DeltaPoint Pro footprint; SIG's ROMEO1PRO is left off (SIG: it does not fit every DeltaPoint Pro cut). A replacement is $24.00 at Midwest Gun Works.",
      src: ["fnGuide"].concat(boxS, ["mgwFnPl", "sigRxp", "swFit"]), srcT: [tG("plate 501 (marked 1) is the slide cap; with insert 505 and screw set 510 it takes the Leupold DeltaPoint Pro")].concat(boxT,
        [tM("FN 509T/510T/545T MRD Plate, DP Pro, Black (501), 66-100148-1, $24.00"), "SIG: the ROMEO-X PRO is designed for optic-ready pistols with the DeltaPoint Pro footprint.", "S&W's fitment guide puts the Vortex Defender-ST on the DeltaPoint Pro footprint."]) }),
    fn({ id: "fit-fn-502", name: "MRD plate 502 with insert 506, for Trijicon RMR", short: "FN MRD plate 502", usd: 16, fp: "rmr", fits: rmr,
      what: "RMR-footprint sights: Trijicon RMR (and SRO, RCR), Holosun 407C, 507C and 508T, Swampfox Kingslayer",
      blurb: "FN's own plate 502, one of the four MRD plates that come with the pistol: with FN's RMR insert (506) and screws it takes the Trijicon RMR, and the sights here share its footprint. A replacement is $16.00 at Midwest Gun Works.",
      src: ["fnGuide"].concat(boxS, ["mgwFnPl"]), srcT: [tG("plate 502 (marked 2) with insert 506 and screw set 511 takes the Trijicon RMR")].concat(boxT, [tM("FN 509 Tactical MRD Plate, Trijicon RMR (502), 66-100149-1, $16.00")]) }),
    fn({ id: "fit-fn-503", name: "MRD plate 503 with insert 507, for Docter, Vortex Venom and Viper, Burris", short: "FN MRD plate 503", usd: 16, fp: "docter", fits: ["gx-burris-ff3", "gx-vortex-venom"],
      what: "Docter-footprint sights: Burris FastFire 3, Vortex Venom (and Viper, Docter)",
      blurb: "FN's own plate 503, one of the four MRD plates that come with the pistol: with FN's Docter insert (507) and screws it takes Docter sights, the Vortex Venom and Viper and Burris FastFire sights. A replacement is $16.00 at Midwest Gun Works.",
      src: ["fnGuide"].concat(boxS, ["mgwFnPl"]), srcT: [tG("plate 503 (marked 3) with insert 507 takes Docter sights, the Vortex Venom and Burris (screw set 512) and the Vortex Viper (screw set 513)")].concat(boxT,
        [tM("FN 509 Tactical MRD Plate, Docter / Burris / Vortex Venom & Viper (503), 66-100150-1, $16.00")]) }),
    fn({ id: "fit-fn-520", name: "Aimpoint ACRO MRD mount 520, on plate 501", short: "FN ACRO mount 520", box: null, usd: 37.99, at: MG, mat: "Aluminum", guns: GSX_FIT_FN_509,
      slide: "FN 509 MRD and Tactical slides, on plate 501", fp: "acro", fits: ["po-acro"], what: "Aimpoint ACRO P-1 (and the P-2, which has the P-1's interface)",
      blurb: "FN's own aluminium mount (520) for the Aimpoint ACRO P-1, sold separately; the ACRO P-2 has the same footprint and interface. It sits on plate 501, which comes with the pistol, with FN's screw set 515, which the mount does not include. Midwest Gun Works lists it for FN 509 pistols (made for the 509 Tactical); it was sold out there on 12-19.",
      src: ["mgwFn520", "fnGuide", "tfbAcroP2"], srcT: [tM("FN 509 Aimpoint Acro MRD Kit (520), 20-100399, $37.99, sold out on 12-19: a black aluminium mount for the ACRO P-1, an FN original part designed for the 509 Tactical; plate 501 and screws 515 are needed and do not come with it"),
        tG("the Aimpoint ACRO goes on plate 501 with mount 520, sold separately, and screw set 515"), "The Firearm Blog's ACRO P-2 review: the P-2 has the P-1's footprint and interface, so the P-1's mounts take it."] }),
    // ---- by the optic's maker
    hs({ id: "fit-hs-fn509-k", name: "KPLT-FN509 plate, for Holosun 407K, 507K", short: "Holosun KPLT-FN509 plate", guns: GSX_FIT_FN_509, slide: "FN 509 optics-ready slides (Holosun's list)",
      fp: "k", fits: ["gx-holo-407k", "gx-holo-507k"], what: "Holosun 407K and 507K (K footprint)",
      blurb: "Holosun's own plate for its K-footprint 407K and 507K on FN 509 pistols with the factory optic interface.",
      src: ["hsFn509k"], srcT: ["Holosun's page: the KPLT-FN509 K footprint adapter plate is for FN 509 optics-ready pistol slides and the 407K / 507K micro pistol optics; aircraft-grade aluminium; $47.05."] }),
    hs({ id: "fit-hs-fn509t-509", name: "509PLT-FN509T plate, for the Holosun 509 series", short: "Holosun 509PLT-FN509T plate", guns: ["fn-509-tactical"], slide: "FN 509 Tactical slide (the FN Holosun names)",
      fp: "509t", fits: ["gx-holo-509t"], what: "Holosun 509 series (here the 509T)",
      blurb: "Holosun's own plate for its enclosed 509 series, designed for the FN 509 Tactical; Holosun names no other FN for it.",
      src: ["hsFn509t"], srcT: ["Holosun's page: the 509PLT-FN509T is designed for FN 509 Tactical optics ready pistol platforms and the Holosun 509 series; aluminium; $47.05."] }),
    // ---- C&H Precision Weapons, for the FN 509, 510 and 545
    ch({ id: "fit-ch-fn-rsh", name: "FN 509 / 510 / 545 plate, for Trijicon RMR, SRO, RCR; Holosun 407C, 507C, 508T", short: "C&H FN RMR plate", usd: 79.99, mat: "6061 aluminum", fp: "rmr",
      fits: ["po-rmr", "gx-trij-sro", "po-rcr", "po-507c", "gx-holo-407c", "gx-holo-508t"], what: "Trijicon RMR, SRO and RCR, Holosun 407C, 507C and 508T",
      blurb: "C&H's aluminium plate for RMR-pattern sights on the FN 509, 510 and 545.",
      src: ["chFnRsh", "chFn"], srcT: [tChP("Trijicon RMR, SRO and RCR, Holosun 407C, 507C, 507Comp and 508T (and C&H's own sights); 6061 aluminium", 79.99), tCh] }),
    ch({ id: "fit-ch-fn-dpp", name: "FN 509 / 510 / 545 plate, for Leupold DeltaPoint Pro and EOTech EFLX", short: "C&H FN DPP plate", usd: 79.99, mat: "6061 aluminum", fp: "dpp",
      fits: ["gx-leu-dpp"], what: "Leupold DeltaPoint Pro (and EOTech EFLX)",
      blurb: "C&H's aluminium plate for the Leupold DeltaPoint Pro (and EOTech's EFLX) on the FN 509, 510 and 545.",
      src: ["chFnDpp", "chFn"], srcT: [tChP("EOTech EFLX and Leupold DeltaPoint Pro; 6061 aluminium", 79.99), tCh] }),
    ch({ id: "fit-ch-fn-k", name: "FN 509 / 510 / 545 plate, for Holosun 407K, 507K, Vortex Defender-CCW", short: "C&H FN K plate", usd: 75.49, mat: "6061 aluminum", fp: "k",
      fits: ["gx-holo-407k", "gx-holo-507k", "gx-vortex-def-ccw"], what: "Holosun 407K and 507K, Vortex Defender-CCW",
      blurb: "C&H's aluminium plate for Holosun's K-footprint 407K and 507K and the Vortex Defender-CCW on the FN 509, 510 and 545.",
      src: ["chFnK", "chFn"], srcT: [tChP("Holosun 407K and 507K, Olight Osight S and C&H's own sights, with the Vortex Defender CCW in its title and screw list; 6061 aluminium", 75.49), tCh] }),
    ch({ id: "fit-ch-fn-eps", name: "FN 509 / 510 / 545 plate, for Holosun EPS, EPS Carry, SCS Carry", short: "C&H FN EPS plate", usd: 74.49, mat: "6061 aluminum", fp: "k",
      fits: ["gx-holo-eps", "po-eps", "gx-holo-scs-carry"], what: "Holosun EPS, EPS Carry and SCS Carry",
      blurb: "C&H's aluminium plate for Holosun's EPS, EPS Carry and SCS Carry on the FN 509, 510 and 545.",
      src: ["chFnEps", "chFn"], srcT: [tChP("Holosun EPS and EPS Carry, with the SCS Carry in its title; 6061 aluminium", 74.49), tCh] }),
    ch({ id: "fit-ch-fn-509", name: "FN 509 / 510 / 545 steel plate, for Holosun 509T", short: "C&H FN 509T plate", usd: 67.99, mat: "Steel", fp: "509t",
      fits: ["gx-holo-509t"], what: "Holosun 509T",
      blurb: "C&H's steel plate for Holosun's enclosed 509T on the FN 509, 510 and 545.",
      src: ["chFn509", "chFn"], srcT: [tPg, tLst("FN 509, FN 510 and FN 545 V4 MIL / LEO to Holosun 509T (STEEL), $67.99")] }),
    ch({ id: "fit-ch-fn-acro", name: "FN 509 / 510 / 545 steel plate, for Aimpoint ACRO", short: "C&H FN ACRO plate", usd: 67.49, mat: "Steel", fp: "acro",
      fits: ["po-acro"], what: "Aimpoint ACRO (and C&H's DUTY sights)",
      blurb: "C&H's steel plate for the Aimpoint ACRO on the FN 509, 510 and 545.",
      src: ["chFnAcro", "chFn"], srcT: [tPg, tLst("FN 509, FN 510 and FN 545 V4 MIL/ LEO to Aimpoint ACRO, C&H DUTY / DUTY-XL (STEEL), $67.49")] }),
    ch({ id: "fit-ch-fn-mps", name: "FN 509 / 510 / 545 steel plate, for Steiner MPS", short: "C&H FN MPS plate", usd: 67.49, mat: "Mild steel", fp: "acro",
      fits: ["gx-steiner-mps"], what: "Steiner MPS",
      blurb: "C&H's steel plate for the Steiner MPS on the FN 509, 510 and 545.",
      src: ["chFnMps", "chFn"], srcT: [tChP("the Steiner MPS only; mild steel", 67.49), tCh] }),
    // ---- Five-seveN MRD: FN's plate set (in the box) and C&H's Five-seveN plates
    gsxFitPlate({ id: "fit-fn-57-set", brand: "FN", name: "Five-seveN MRD mounting plates (the set in the box)", short: "FN Five-seveN MRD plates", box: "gun",
      sys: ["fn-57-mrd"], guns: ["fn-five-seven-mrd"], slide: "FN Five-seveN MRD slide", fp: "rmr", fits: rmr.concat(dpp, ["gx-burris-ff3", "gx-vortex-venom"]),
      what: "RMR, DeltaPoint Pro and Docter / FastFire patterns",
      forT: "FN names the Leupold DeltaPoint Pro, Trijicon RMR, Vortex, Burris FastFire series and Docter sights, and others; it does not say which plate takes which",
      blurb: "FN packs a set of mounting plates, their screws and a cover with the Five-seveN MRD. FN names the sights they take but not which plate takes which, so the set is one card; sights that share a named one's footprint are listed with it.",
      src: ["fn57News", "ar57", "fn57", "sigRxp", "swFit", "egwVenom"], srcT: ["FN's release (June 13, 2022): the slide is factory-milled to accept most micro red dots, on a series of plates; it names the Leupold DeltaPoint Pro, Trijicon RMR, Vortex Optics, Burris FastFire series and Docter Optics; the plates and screws are included.",
        "American Rifleman's preview: each pistol comes with a set of plates and mounting screws, along with a cover, should no optic be desired.", "FN's Five-seveN MRD page: the system is a series of plates that match the optic to the slide.",
        "SIG: the ROMEO-X PRO is designed for optic-ready pistols with the DeltaPoint Pro footprint.", "S&W's fitment guide puts the Vortex Defender-ST on the DeltaPoint Pro footprint.", "EGW: the open Vortex Venom has the Docter / Noblex footprint."] }),
    c57({ id: "fit-ch-57-k", name: "FN 5-7 plate, for Holosun 407K, 507K, Vortex Defender-CCW", short: "C&H Five-seveN K plate", usd: 79.99, mat: "6061 aluminum", fp: "k",
      fits: ["gx-holo-407k", "gx-holo-507k", "gx-vortex-def-ccw"], what: "Holosun 407K and 507K, Vortex Defender-CCW",
      blurb: "C&H's aluminium plate for Holosun's K-footprint 407K and 507K and the Vortex Defender-CCW on the Five-seveN MRD.",
      src: ["ch57K", "chFn"], srcT: [t57("Holosun 407K and 507K, Olight Osight S and C&H's own sights, with the Vortex CCW in its title; 6061 aluminium", 79.99), tCh] }),
    c57({ id: "fit-ch-57-eps", name: "FN 5-7 plate, for Holosun EPS, EPS Carry, SCS Carry", short: "C&H Five-seveN EPS plate", usd: 79.99, mat: "6061 aluminum", fp: "k",
      fits: ["gx-holo-eps", "po-eps", "gx-holo-scs-carry"], what: "Holosun EPS, EPS Carry and SCS Carry",
      blurb: "C&H's aluminium plate for Holosun's EPS, EPS Carry and SCS Carry on the Five-seveN MRD.",
      src: ["ch57Eps", "chFn"], srcT: [t57("Holosun EPS and EPS Carry, with the SCS Carry in its title; 6061 aluminium", 79.99), tCh] }),
    c57({ id: "fit-ch-57-dpp", name: "FN 5-7 plate, for Leupold DeltaPoint Pro and EOTech EFLX", short: "C&H Five-seveN DPP plate", usd: 79.99, mat: "6061 aluminum", fp: "dpp",
      fits: ["gx-leu-dpp"], what: "Leupold DeltaPoint Pro (and EOTech EFLX)",
      blurb: "C&H's aluminium plate for the Leupold DeltaPoint Pro (and EOTech's EFLX) on the Five-seveN MRD.",
      src: ["ch57Dpp", "chFn"], srcT: [t57("EOTech EFLX and Leupold DeltaPoint Pro; 6061 aluminium", 79.99), tCh] }),
    c57({ id: "fit-ch-57-acro", name: "FN 5-7 steel plate, for Aimpoint ACRO", short: "C&H Five-seveN ACRO plate", usd: 67.49, mat: "Steel", fp: "acro",
      fits: ["po-acro"], what: "Aimpoint ACRO", blurb: "C&H's steel plate for the Aimpoint ACRO on the Five-seveN MRD.",
      src: ["ch57Acro", "chFn"], srcT: [tPg, tLst("FN 5-7 To Aimpoint Acro (STEEL), $67.49")] }),
    c57({ id: "fit-ch-57-509", name: "FN 5-7 steel plate, for Holosun 509T", short: "C&H Five-seveN 509T plate", usd: 67.49, mat: "Steel", fp: "509t",
      fits: ["gx-holo-509t"], what: "Holosun 509T", blurb: "C&H's steel plate for Holosun's enclosed 509T on the Five-seveN MRD.",
      src: ["ch57509", "chFn"], srcT: [tPg, tLst("FN 5-7 To Holosun 509T (STEEL), $67.49")] })
  ];
}
// ---- Walther (12-19). PDP: Walther's second-generation optic cut (Walther: on all new PDPs from 2022, with a longer
// channel and a lug; plates for the first-generation cut of 2021 and 2022 do not fit it and are left out). Walther's own
// aluminium plates for the RMR, DeltaPoint Pro, ACRO and 509T footprints and its Docter plate; ZR Tactical's K-Series
// plate, which Walther sells (it names the PDP 2.0 Full Size, Compact and Pro; the F-Series, Steel Frame and Match have
// the same second-generation cut, by Walther's own plate pages); C&H's PDP 2.0 plates; SIG's C&H plate for its ROMEO-X
// PRO. No plate in the box: reviewers found a card for one free Walther plate (Walther's plate request runs to the end of
// 2026). WMP: Walther packs polymer plates for the RMR, Shield and Docter footprints with the pistol (American
// Rifleman; The Firearm Blog also found a Venom plate); C&H makes WMP plates for others. A plate's pattern takes the
// other sights of the same footprint, as their makers state (RMR: SRO, RCR, 407C, 507C, 508T, Kingslayer; Shield RMSc:
// SIG ROMEOZero Elite and ROMEO-X COMPACT, Olight Osight SE, Vortex Defender-CCW). Not the ROMEO1PRO (SIG: it does not
// fit every DeltaPoint Pro cut; C&H's ROMEO1PRO plate is for the PDP 1.0 cut only).
var GSX_FIT_WAL_PDP = ["walther-pdp-full-size-4", "walther-pdp-full-size-4-5", "walther-pdp-full-size-5", "walther-pdp-compact-3-5",
  "walther-pdp-compact-4", "walther-pdp-f-series-pro-3-5", "walther-pdp-f-series-pro-4", "walther-pdp-pro", "walther-pdp-steel-frame",
  "walther-pdp-match", "walther-pdp-steel-frame-match-full-size-5"];
function gsxFitWaltherPlates() {
  var rmr = ["po-rmr", "gx-trij-sro", "po-rcr", "po-507c", "gx-holo-407c", "gx-holo-508t", "gx-swampfox-kingslayer"];
  var rmsc = ["gx-shield-rmsc", "gx-sig-r0-elite", "gx-sig-romeox-compact", "gx-olight-osight-se", "gx-vortex-def-ccw"], sR = ["sigR0e", "sigRxc", "olightSe", "at3Dccw"];
  var tR = ["SIG lists the ROMEOZero Elite on the Shield RMSc footprint.", "SIG: the ROMEO-X COMPACT is designed for all pistols using the Shield RMSc footprint.",
    "Olight lists the Osight SE with the RMSc footprint.", "AT3 Tactical (a retailer) lists the Defender-CCW with the RMSc footprint; Vortex's own page names none."];
  var S2 = "Walther PDP second-generation optic cut (PDPs made from 2022: PDP, F-Series, Pro, Steel Frame, Match)";
  var wa = function (o) { return gsxFitPlate(Object.assign({ brand: "Walther", sys: ["wal-pdp2"], guns: GSX_FIT_WAL_PDP, slide: S2, at: "Walther" }, o)); };
  var ch = function (o) { return gsxFitPlate(Object.assign({ brand: "C&H Precision Weapons", sys: ["wal-pdp2"], guns: GSX_FIT_WAL_PDP, usd: 79.99,
    slide: "Walther PDP 2.0 cut (C&H: the PDP 2.0, F-Series, Pro and Steel Frame; not the PDP 1.0)" }, o)); };
  var wm = function (o) { return gsxFitPlate(Object.assign({ brand: "Walther", box: "gun", sys: ["wal-wmp"], guns: ["walther-wmp"], mat: "Polymer", slide: "Walther WMP optics-ready slide" }, o)); };
  var cw = function (o) { return gsxFitPlate(Object.assign({ brand: "C&H Precision Weapons", sys: ["wal-wmp"], guns: ["walther-wmp"], slide: "Walther WMP optics-ready slide (C&H's list)" }, o)); };
  var tW = function (t) { return "Walther's shop: " + t + "; for the PDP, F-Series and Steel Frame with the Gen 2 optic cut."; };
  var gen2 = "Walther: the second-generation optic plate system is on all new PDP models from 2022, with a longer optic channel and a lug.";
  var freeS = ["arPdpC", "siPdpFPro", "walReq"];
  var freeT = ["American Rifleman's PDP Compact review: Walther includes a free adapter plate of the buyer's choice with purchase.",
    "Shooting Illustrated's PDP-F Pro review: the box holds a card for one free optic plate from Walther.",
    "Walther's optic plate request: a promotion to 12/31/2026, by the pistol's serial number, for the Q-Series, PDP G1 or PDP G2 cut."];
  var free = " No plate comes in the box, but Walther has offered one free plate of the owner's choice with a new PDP.";
  var tCh = function (t, usd) { return "C&H's list of Walther plates: " + t + ", $" + usd.toFixed(2) + "."; };
  var tPg = "C&H's page for this plate (its title and price as C&H's Walther list gives them).";
  var tAr = "American Rifleman's WMP review: the slide has a 2.20\" optic slot with a steel cover plate; three polymer mounting plates come with the pistol, for the Docter, RMR and Shield footprints, with their hardware.";
  var tTfb = "The Firearm Blog's WMP review: a foam-lined case in the box holds mounting plates for the RMR, Shield, Docter and Vortex Venom footprints, with hardware for different heights.";
  return [
    // ---- Walther's own plates for the PDP's second-generation cut
    wa({ id: "fit-wal-pdp-rmr", name: "PDP Gen 2 optic plate, for Trijicon RMR footprint", short: "Walther PDP RMR plate", usd: 29.99, mat: "Aluminum", fp: "rmr", fits: rmr,
      what: "RMR-footprint sights: Trijicon RMR (and SRO, RCR), Holosun 407C, 507C and 508T, Swampfox Kingslayer",
      blurb: "Walther's own aluminium plate (5136196) with the Trijicon RMR's footprint, for the PDP's second-generation cut; the sights here share that footprint." + free,
      src: ["walRmr", "walGen2"].concat(freeS), srcT: [tW("PDP Gen2 aluminum optic mounting plate, footprint RMR (5136196), $29.99"), gen2].concat(freeT) }),
    wa({ id: "fit-wal-pdp-dpp", name: "PDP Gen 2 optic plate, for Leupold DeltaPoint Pro footprint", short: "Walther PDP DPP plate", usd: 29.99, mat: "Aluminum", fp: "dpp",
      fits: ["gx-leu-dpp", "gx-vortex-def-st"], what: "DeltaPoint Pro-footprint sights: Leupold DeltaPoint Pro, Vortex Defender-ST",
      blurb: "Walther's own aluminium plate (5136195) with the Leupold DeltaPoint Pro's footprint, for the PDP's second-generation cut; the Vortex Defender-ST has the same footprint. SIG's ROMEO-X PRO goes on SIG's own plate for this cut, and the ROMEO1PRO is left off (SIG: it does not fit every DeltaPoint Pro cut)." + free,
      src: ["walDpp", "walGen2", "swFit"].concat(freeS), srcT: [tW("PDP Gen 2 optic mounting plate, footprint Leupold DPP (5136195), $29.99, machined aluminium"), gen2,
        "S&W's fitment guide puts the Vortex Defender-ST on the DeltaPoint Pro footprint."].concat(freeT) }),
    wa({ id: "fit-wal-pdp-acro", name: "PDP Gen 2 optic plate, for Aimpoint ACRO footprint", short: "Walther PDP ACRO plate", usd: 29.99, mat: "Aluminum", fp: "acro",
      fits: ["po-acro"], what: "Aimpoint ACRO (P-1 and P-2, one footprint)",
      blurb: "Walther's own aluminium plate (2870037) with the Aimpoint ACRO's footprint, for the PDP's second-generation cut. The ACRO P-2 has the P-1's footprint." + free,
      src: ["walAcro", "walGen2", "tfbAcroP2"].concat(freeS), srcT: [tW("PDP Gen 2 optic mounting plate, footprint Aimpoint ACRO (2870037), $29.99, aluminium"), gen2,
        "The Firearm Blog's ACRO P-2 review: the P-2 has the P-1's footprint and interface."].concat(freeT) }),
    wa({ id: "fit-wal-pdp-509", name: "PDP Gen 2 optic plate, for Holosun 509T footprint", short: "Walther PDP 509T plate", usd: 29.99, mat: "Aluminum", fp: "509t",
      fits: ["gx-holo-509t"], what: "Holosun 509T",
      blurb: "Walther's own aluminium plate (2870045) for Holosun's enclosed 509T, for the PDP's second-generation cut." + free,
      src: ["wal509", "walGen2"].concat(freeS), srcT: [tW("PDP Gen 2 optic mounting plate, footprint 509T (2870045), $29.99, aluminium"), gen2].concat(freeT) }),
    wa({ id: "fit-wal-pdp-docter", name: "PDP Gen 2 optic plate, for Docter footprint", short: "Walther PDP Docter plate", usd: 69.99, fp: "docter",
      fits: ["gx-burris-ff3", "gx-vortex-venom"], what: "Docter-footprint sights: Burris FastFire 3, Vortex Venom (the open one)",
      blurb: "Walther's own plate (5136213) with the Docter footprint, for the PDP's second-generation cut: the open Vortex Venom and the Burris FastFire 3 have that footprint." + free,
      src: ["walDoc", "walGen2", "egwVenom", "swFit"].concat(freeS), srcT: ["Walther's shop: PDP Gen2 optic plate, footprint Docter (5136213), MSRP $69.99; for the PDP with the Generation 2 optic cut.", gen2,
        "EGW: the open Vortex Venom has the Docter / Noblex footprint.", "S&W's fitment guide puts the Burris FastFire 2, 3 and 4 on its Docter / Noblex plate."].concat(freeT) }),
    wa({ id: "fit-wal-pdp-k", brand: "ZR Tactical Solutions", name: "K-Series PDP 2.0 plate, for Holosun K sights, Shield RMSc, SIG ROMEO Zero", short: "ZR Tactical K-Series PDP plate", usd: 49.99,
      mat: "7075-T6 aluminum", fp: "k", fits: ["gx-holo-407k", "gx-holo-507k", "gx-holo-eps", "po-eps", "gx-holo-scs-carry"].concat(rmsc),
      what: "Holosun K-footprint sights (407K, 507K, EPS, EPS Carry, SCS Carry) and Shield RMSc-footprint sights",
      blurb: "ZR Tactical's hard-anodised 7075 aluminium plate (5136849) that Walther sells for the PDP 2.0 cut: Walther names the Holosun 507K, 407K, EPS and EPS Carry, the Shield RMS and RMSc and SIG's ROMEO Zero. The SCS Carry has the K footprint, and the other sights here share the Shield RMSc's. Out of stock at Walther on 12-19.",
      src: ["walK", "walGen2", "holoScsCarry"].concat(sR), srcT: ["Walther's shop: K-Series PDP 2.0 plate (5136849), $49.99 MSRP, out of stock on 12-19; by ZR Tactical Solutions, hard-anodised 7075-T6 aluminium; for the Holosun 507K, 407K, EPS and EPS Carry, the Shield RMS and RMSc and the SIG ROMEO Zero; PDP 2.0 Full Size, Compact and Pro with the new-style cut, not the PDP 1.0.",
        gen2, "Holosun gives the SCS Carry the K footprint."].concat(tR) }),
    // ---- C&H Precision Weapons, for the PDP 2.0 cut
    ch({ id: "fit-ch-wal-rsh", name: "PDP 2.0 steel plate, for Trijicon RMR, SRO, RCR; Holosun 407C, 507C, 508T", short: "C&H PDP RMR plate", mat: "Steel", fp: "rmr",
      fits: ["po-rmr", "gx-trij-sro", "po-rcr", "po-507c", "gx-holo-407c", "gx-holo-508t"], what: "Trijicon RMR, SRO and RCR, Holosun 407C, 507C and 508T",
      blurb: "C&H's steel plate for RMR-pattern sights on the PDP 2.0 cut.",
      src: ["chPdpRsh", "chWal"], srcT: [tPg, tCh("Walther DEFENSE PDP 2.0 to Trijicon RMR, RMR HD, SRO, RCR and Holosun's RMR-pattern sights (steel)", 79.99)] }),
    ch({ id: "fit-ch-wal-k", name: "PDP 2.0 plate, for Holosun 407K, 507K", short: "C&H PDP K plate", fp: "k",
      fits: ["gx-holo-407k", "gx-holo-507k"], what: "Holosun 407K and 507K",
      blurb: "C&H's plate for Holosun's K-footprint 407K and 507K on the PDP 2.0 cut.",
      src: ["chPdpK", "chWal"], srcT: [tPg, tCh("Walther DEFENSE PDP 2.0 to Holosun 407K / 507K, C&H EDC / EDC Enclosed, Olight Osight S", 79.99)] }),
    ch({ id: "fit-ch-wal-eps", name: "PDP 2.0 plate, for Holosun EPS, EPS Carry, SCS Carry", short: "C&H PDP EPS plate", mat: "6061 aluminum", fp: "k",
      fits: ["gx-holo-eps", "po-eps", "gx-holo-scs-carry"], what: "Holosun EPS, EPS Carry and SCS Carry",
      blurb: "C&H's aluminium plate for Holosun's EPS, EPS Carry and SCS Carry on the PDP 2.0 cut.",
      src: ["chPdpEps", "chWal"], srcT: ["C&H's page: for the Walther DEFENSE PDP 2.0, PDP F Series, PDP Pro and PDP Steel Frame, not the 1.0; Holosun EPS and EPS Carry, with the SCS Carry in its title; 6061 aluminium; $79.99.", tCh("Walther DEFENSE PDP 2.0 to Holosun EPS / EPS Carry / SCS Carry", 79.99)] }),
    ch({ id: "fit-ch-wal-dpp", name: "PDP 2.0 plate, for Leupold DeltaPoint Pro and EOTech EFLX", short: "C&H PDP DPP plate", fp: "dpp",
      fits: ["gx-leu-dpp"], what: "Leupold DeltaPoint Pro (and EOTech EFLX)",
      blurb: "C&H's plate for the Leupold DeltaPoint Pro (and EOTech's EFLX) on the PDP 2.0 cut.",
      src: ["chPdpDpp", "chWal"], srcT: [tPg, tCh("Walther DEFENSE PDP 2.0 to Leupold Delta Point Pro and EOTech EFLX", 79.99)] }),
    ch({ id: "fit-ch-wal-venom", name: "PDP 2.0 plate, for Vortex Viper and Venom", short: "C&H PDP Venom plate", fp: "docter",
      fits: ["gx-vortex-venom"], what: "Vortex Venom (the open one) and Viper",
      blurb: "C&H's plate for the open Vortex Venom and the Viper on the PDP 2.0 cut.",
      src: ["chPdpVen", "chWal"], srcT: [tPg, tCh("Walther DEFENSE PDP 2.0 to Vortex Viper / Venom", 79.99)] }),
    ch({ id: "fit-ch-wal-dst", name: "PDP 2.0 plate, for Vortex Defender-ST (and Defender-XL, Venom Enclosed)", short: "C&H PDP Defender-ST plate", fp: "dpp",
      fits: ["gx-vortex-def-st"], what: "Vortex Defender-ST (and Defender-ST Enclosed, Defender-XL, Venom Enclosed)",
      blurb: "C&H's plate for Vortex's Defender-ST family on the PDP 2.0 cut.",
      src: ["chPdpDst", "chWal"], srcT: [tPg, tCh("Walther DEFENSE PDP 2.0 to Vortex Venom Enclosed, Defender ST, Defender ST Enclosed and Defender XL", 79.99)] }),
    ch({ id: "fit-ch-wal-acro", name: "PDP 2.0 steel plate, for Aimpoint ACRO", short: "C&H PDP ACRO plate", usd: 67.49, mat: "Steel", fp: "acro",
      fits: ["po-acro"], what: "Aimpoint ACRO (and C&H's DUTY sights)",
      blurb: "C&H's steel plate for the Aimpoint ACRO on the PDP 2.0 cut.",
      src: ["chPdpAcro", "chWal"], srcT: [tPg, tCh("Walther DEFENSE PDP 2.0 to Aimpoint ACRO, C&H DUTY / DUTY-XL (steel)", 67.49)] }),
    ch({ id: "fit-ch-wal-mps", name: "PDP 2.0 steel plate, for Steiner MPS", short: "C&H PDP MPS plate", usd: 67.49, mat: "Steel", fp: "acro",
      fits: ["gx-steiner-mps"], what: "Steiner MPS",
      blurb: "C&H's steel plate for the Steiner MPS on the PDP 2.0 cut.",
      src: ["chPdpMps", "chWal"], srcT: [tPg, tCh("Walther DEFENSE PDP 2.0 to Steiner MPS (steel)", 67.49)] }),
    ch({ id: "fit-ch-wal-509", name: "PDP 2.0 steel plate, for Holosun 509T", short: "C&H PDP 509T plate", usd: 67.99, mat: "Steel", fp: "509t",
      fits: ["gx-holo-509t"], what: "Holosun 509T",
      blurb: "C&H's steel plate for Holosun's enclosed 509T on the PDP 2.0 cut.",
      src: ["chPdp509", "chWal"], srcT: [tPg, tCh("Walther DEFENSE PDP 2.0 to Holosun 509T (steel)", 67.99)] }),
    // ---- SIG's plate for its ROMEO-X PRO (made by C&H)
    gsxFitPlate({ id: "fit-sig-wal-rxp", brand: "C&H Precision Weapons", name: "PDP 2.0 plate for the SIG ROMEO-X PRO (SIG 8301434)", short: "SIG / C&H PDP ROMEO-X PRO plate", sys: ["wal-pdp2"], guns: GSX_FIT_WAL_PDP,
      slide: "Walther PDP 2.0 cut (SIG: not the PDP 1.0)", usd: 79.99, at: "SIG SAUER", mat: "6061 aluminum", fp: "dpp", fits: ["gx-sig-romeox-pro"], what: "SIG ROMEO-X PRO",
      blurb: "C&H's aluminium plate that SIG sells (8301434) for its ROMEO-X PRO on Walther's PDP 2.0 cut.",
      src: ["sigRxpPdp", "sigRxp"], srcT: ["SIG's page: C&H Precision mounting plate for the ROMEO-X PRO (8301434), $79.99, 6061 aluminium with stainless T-nuts; for Walther Defense PDP 2.0 optic-ready pistols, not the PDP 1.0.",
        "SIG: the ROMEO-X PRO is designed for optic-ready pistols with the DeltaPoint Pro footprint."] }),
    // ---- WMP: Walther's polymer plates (in the box) and C&H's WMP plates
    wm({ id: "fit-wal-wmp-rmr", name: "WMP mounting plate, for Trijicon RMR footprint", short: "Walther WMP RMR plate", fp: "rmr", fits: rmr,
      what: "RMR-footprint sights: Trijicon RMR (and SRO, RCR), Holosun 407C, 507C and 508T, Swampfox Kingslayer",
      blurb: "One of the polymer mounting plates Walther packs with the WMP, for the Trijicon RMR's footprint; the sights here share it.",
      src: ["arWmp", "tfbWmp"], srcT: [tAr, tTfb] }),
    wm({ id: "fit-wal-wmp-shield", name: "WMP mounting plate, for Shield RMSc footprint", short: "Walther WMP Shield plate", fp: "rmsc", fits: rmsc,
      what: "Shield RMSc-footprint sights: Shield RMSc, SIG ROMEOZero Elite and ROMEO-X COMPACT, Olight Osight SE, Vortex Defender-CCW",
      blurb: "One of the polymer mounting plates Walther packs with the WMP, for the Shield footprint; the other sights here share the Shield RMSc's footprint, by their makers.",
      src: ["arWmp", "tfbWmp"].concat(sR), srcT: [tAr, tTfb].concat(tR) }),
    wm({ id: "fit-wal-wmp-docter", name: "WMP mounting plate, for Docter footprint (Vortex Venom)", short: "Walther WMP Docter plate", fp: "docter", fits: ["gx-burris-ff3", "gx-vortex-venom"],
      what: "Docter-footprint sights: Burris FastFire 3, Vortex Venom (the open one)",
      blurb: "The polymer mounting plates Walther packs with the WMP include the Docter footprint (and, The Firearm Blog found, one for the Vortex Venom); the Burris FastFire 3 has the Docter footprint.",
      src: ["arWmp", "tfbWmp", "egwVenom", "swFit"], srcT: [tAr, tTfb, "EGW: the open Vortex Venom has the Docter / Noblex footprint.", "S&W's fitment guide puts the Burris FastFire 2, 3 and 4 on its Docter / Noblex plate."] }),
    cw({ id: "fit-ch-wmp-k", name: "WMP plate, for Holosun 407K, 507K, Vortex Defender-CCW", short: "C&H WMP K plate", usd: 74.49, fp: "k",
      fits: ["gx-holo-407k", "gx-holo-507k", "gx-vortex-def-ccw"], what: "Holosun 407K and 507K, Vortex Defender-CCW",
      blurb: "C&H's plate for Holosun's K-footprint 407K and 507K and the Vortex Defender-CCW on the WMP.",
      src: ["chWmpK", "chWal"], srcT: [tPg, tCh("Walther WMP to Holosun 407K / 507K, Vortex CCW, C&H EDC / EDC Enclosed and Olight Osight S", 74.49)] }),
    cw({ id: "fit-ch-wmp-rsh", name: "WMP plate, for Trijicon RMR, SRO, RCR; Holosun 407C, 507C, 508T", short: "C&H WMP RMR plate", usd: 79.99, fp: "rmr",
      fits: ["po-rmr", "gx-trij-sro", "po-rcr", "po-507c", "gx-holo-407c", "gx-holo-508t"], what: "Trijicon RMR, SRO and RCR, Holosun 407C, 507C and 508T",
      blurb: "C&H's plate for RMR-pattern sights on the WMP.",
      src: ["chWmpRsh", "chWal"], srcT: [tPg, tCh("Walther WMP to Trijicon RMR, SRO, RCR, Holosun 407C, 507C, 507Comp and 508T", 79.99)] }),
    cw({ id: "fit-ch-wmp-acro", name: "WMP steel plate, for Aimpoint ACRO", short: "C&H WMP ACRO plate", usd: 67.99, mat: "Steel", fp: "acro",
      fits: ["po-acro"], what: "Aimpoint ACRO (and C&H's DUTY sights)",
      blurb: "C&H's steel plate for the Aimpoint ACRO on the WMP.",
      src: ["chWmpAcro", "chWal"], srcT: [tPg, tCh("Walther WMP to Aimpoint ACRO, C&H DUTY / DUTY-XL (steel)", 67.99)] })
  ];
}
// ---- Beretta (12-19). APX A1 (Full Size, Compact and the two Tactical models): a milled optic cut closed by a blank
// cover; Beretta's plate kits, each a base and its optic screws, go on with the cover's screws. Beretta's kit pages name
// the APX A1 Full Size and Compact; the Tactical models take the same plates (Athlon on the Compact Tactical: the slide
// is milled for Trijicon, Leupold, C-More, Aimpoint, Burris and Docter plates; American Rifleman on the Full Size
// Tactical: Beretta sells adapter plates for the four most common footprints). The Leupold kit (E03056) is still named
// on Beretta's Full Size page but no longer in its shop. The C-More kit is left out (no C-More sight in the catalog).
// APX A1 Carry: Beretta's own steel plates for Holosun K, Shield and Burris / Vortex / Docter sights (and C-More, left
// out); a filler plate that carries the rear sight closes the cut. No plate comes in the box with any APX A1; Beretta
// has offered one free plate at warranty registration for the Carry. A plate's pattern takes the other sights of the
// same footprint, as their makers state. Not the ROMEO1PRO (SIG: it does not fit every DeltaPoint Pro cut).
var GSX_FIT_BER_APX = ["beretta-apx-a1-full-size", "beretta-apx-a1-compact", "beretta-apx-a1-compact-tactical", "beretta-apx-a1-full-size-tactical"];
function gsxFitBerettaPlates() {
  var rmr = ["po-rmr", "gx-trij-sro", "po-rcr", "po-507c", "gx-holo-407c", "gx-holo-508t", "gx-swampfox-kingslayer"];
  var rmsc = ["gx-shield-rmsc", "gx-sig-r0-elite", "gx-sig-romeox-compact", "gx-olight-osight-se", "gx-vortex-def-ccw"], sR = ["sigR0e", "sigRxc", "olightSe", "at3Dccw"];
  var tR = ["SIG lists the ROMEOZero Elite on the Shield RMSc footprint.", "SIG: the ROMEO-X COMPACT is designed for all pistols using the Shield RMSc footprint.",
    "Olight lists the Osight SE with the RMSc footprint.", "AT3 Tactical (a retailer) lists the Defender-CCW with the RMSc footprint; Vortex's own page names none."];
  var S = "Beretta APX A1 optic-ready cut (Beretta: the APX A1 Full Size and Compact; the Compact Tactical and Full Size Tactical take the same plates)";
  var SC = "Beretta APX A1 Carry optic-ready cut (Carry only)";
  var ap = function (o) { return gsxFitPlate(Object.assign({ brand: "Beretta", sys: ["ber-apx-a1"], guns: GSX_FIT_BER_APX, slide: S, at: "Beretta" }, o)); };
  var cp = function (o) { return gsxFitPlate(Object.assign({ brand: "Beretta", sys: ["ber-apx-carry"], guns: ["beretta-apx-a1-carry"], slide: SC, at: "Beretta", usd: 49, mat: "Steel" }, o)); };
  var noBox = " Sold separately: no plate comes with the pistol.";
  var tFs = "Shooting Illustrated's APX A1 Full Size review: the slide is cut for red dots at the factory; adapter plates for several footprints are sold separately.";
  var tFst = "American Rifleman's APX A1 Full Size Tactical review: a cover plate comes off to fit a mounting plate; Beretta sells adapter plates for the four most common footprints.";
  var tCt = "Athlon's APX A1 Compact Tactical article: the slide is milled for adapter plates for Trijicon, Leupold, C-More, Aimpoint, Burris and Docter sights.";
  var carryBox = " No plate comes with the pistol; Beretta has offered one free plate when the warranty is registered. With an optic on, the Carry's rear sight comes off with the filler plate it sits in.";
  var tCarry = ["Guns.com at the Carry's launch: the slide takes Burris, C-More, Shield RMS-C and Holosun K Series sights; owners can pick one plate free when they register the warranty online.",
    "Handguns' APX A1 Carry review: the rear sight is dovetailed into the cover plate and comes off with it, so the iron sights do not co-witness with an optic."];
  return [
    // ---- APX A1: Beretta's plate kits
    ap({ id: "fit-ber-apx-trij", name: "APX A1 red dot optic plate kit, Trijicon footprint (E03057)", short: "Beretta APX A1 Trijicon plate", usd: 79, mat: "Aluminum", fp: "rmr", fits: rmr,
      what: "RMR-footprint sights: Trijicon RMR (and SRO, RCR), Holosun 407C, 507C and 508T, Swampfox Kingslayer",
      blurb: "Beretta's own kit (E03057): a base with the Trijicon RMR's footprint (C5H023) and two optic screws (C9A104), for the APX A1's optic cut; the base goes on with the screws of the slide's blank cover. The sights here share the RMR's footprint." + noBox,
      src: ["berTrij", "berPlates", "mgwTrij", "siFs", "arFst", "athCt"], srcT: ["Beretta's page: APX A1 red dot optic plate kit, Trijicon footprint (E03057), $79.00; a Trijicon red dot base (C5H023) and two screws (C9A104), for the APX A1 Full Size and Compact (APX pistols with a milled slide); the base is fixed with the blank cover's original screws.",
        "Beretta's optic plates page lists the kit at $79.00.", "Midwest Gun Works: solid aluminium; buyers report the Holosun 407C, 507C and 508T on it, and the APX A1 Tactical models.", tFs, tFst, tCt] }),
    ap({ id: "fit-ber-apx-aim", name: "APX A1 red dot optic plate kit, Aimpoint footprint (E03059)", short: "Beretta APX A1 Aimpoint plate", usd: 79, mat: "Aluminum", fp: "acro", fits: ["po-acro"],
      what: "Aimpoint ACRO (P-1 and P-2, one footprint)",
      blurb: "Beretta's own kit (E03059): a base for Aimpoint-pattern sights (C5K118) and two optic screws (C9A108), for the APX A1's optic cut. Beretta's page names no model; Optics Spot lists Beretta's APX A1 plate for the Aimpoint ACRO footprint, and the ACRO P-2 has the P-1's footprint." + noBox,
      src: ["berAim", "berPlates", "mgwAim", "osApx", "tfbAcroP2", "siFs"], srcT: ["Beretta's page: APX A1 red dot optic plate kit, Aimpoint footprint (E03059), $79.00; an Aimpoint-pattern red dot base (C5K118) and two screws (C9A108), for the APX A1 Compact and Full Size; the base is fixed with the blank cover's original screws.",
        "Beretta's optic plates page lists the kit at $79.00.", "Midwest Gun Works: solid aluminium, for the APX A1 and APX A1 Compact.", "Optics Spot (a retailer) lists Beretta's APX A1 plate line with an Aimpoint ACRO footprint plate.",
        "The Firearm Blog's ACRO P-2 review: the P-2 has the P-1's footprint and interface.", tFs] }),
    ap({ id: "fit-ber-apx-doc", name: "APX A1 red dot optic plate kit, Burris & Docter footprint (E03055)", short: "Beretta APX A1 Burris & Docter plate", usd: 79, fp: "docter",
      fits: ["gx-burris-ff3", "gx-vortex-venom"], what: "Burris and Docter-footprint sights: Burris FastFire 3, Vortex Venom (the open one)",
      blurb: "Beretta's own kit (E03055): one base for the Burris and Docter patterns (C5H021) with two Burris screws (C9A104) and two Docter screws (C9A105), for the APX A1's optic cut. The open Vortex Venom has the Docter footprint." + noBox,
      src: ["berDoc", "berPlates", "egwVenom", "siFs"], srcT: ["Beretta's page: APX A1 red dot optic plate kit, Burris & Docter footprint (E03055), $79.00; a Burris & Docter red dot base (C5H021), two screws for Burris (C9A104) and two for Docter (C9A105), for the APX A1 Full Size and Compact; the base is fixed with the blank cover's original screws.",
        "Beretta's optic plates page lists the kit at $79.00.", "EGW: the open Vortex Venom has the Docter / Noblex footprint.", tFs] }),
    ap({ id: "fit-ber-apx-leu", name: "APX A1 red dot optic plate kit, Leupold footprint (E03056)", short: "Beretta APX A1 Leupold plate", usd: 35, at: "Midwest Gun Works, sold out", mat: "Aluminum", fp: "dpp",
      fits: ["gx-leu-dpp", "gx-vortex-def-st", "gx-sig-romeox-pro"], what: "DeltaPoint Pro-footprint sights: Leupold DeltaPoint Pro, Vortex Defender-ST, SIG ROMEO-X PRO",
      blurb: "Beretta's own kit (E03056) for Leupold-pattern sights on the APX A1's optic cut. Beretta's Full Size page still names a Leupold kit, but Beretta's plate shop no longer lists it: on 12-19 Midwest Gun Works showed it sold out and Euro Optic as no longer available. The Vortex Defender-ST and SIG's ROMEO-X PRO have the DeltaPoint Pro footprint; SIG's ROMEO1PRO is left off (SIG: it does not fit every DeltaPoint Pro cut).",
      src: ["mgwLeu", "berFs", "eoLeu", "sigRxp", "swFit"], srcT: ["Midwest Gun Works: Beretta APX A1 / APX A1 Compact RDO plate kit, Leupold (E03056), $35.00, solid aluminium, for Leupold-pattern sights; sold out on 12-19 (a buyer reports a DeltaPoint Pro on it).",
        "Beretta's APX A1 Full Size page lists a Leupold plate kit; Beretta's optic plates page no longer does (12-19).", "Euro Optic: E03056, for Leupold-footprint red dots on APX pistols with a milled slide; no longer available.",
        "SIG: the ROMEO-X PRO is designed for optic-ready pistols with the DeltaPoint Pro footprint.", "S&W's fitment guide puts the Vortex Defender-ST on the DeltaPoint Pro footprint."] }),
    // ---- APX A1 Carry: Beretta's steel plates
    cp({ id: "fit-ber-carry-k", name: "APX A1 Carry red dot optic plate kit, Holosun K Series footprint (EUS03063)", short: "Beretta APX A1 Carry K plate", fp: "k",
      fits: ["gx-holo-407k", "gx-holo-507k", "po-eps", "gx-holo-scs-carry"], what: "Holosun K-footprint sights: 407K, 507K, EPS Carry, SCS Carry",
      blurb: "Beretta's own steel plate (EUS03063) with the Holosun K Series footprint, for the APX A1 Carry's cut, with two plate-to-slide screws. Holosun gives the EPS Carry and SCS Carry the K footprint." + carryBox,
      src: ["berCK", "berPlates", "mgwCK", "holoEpsCarry", "holoScsCarry", "gunsCarry", "hgCarry"], srcT: ["Beretta's page: APX A1 Carry red dot optic plate kit, Holosun K Series footprint (EUS03063), $49.00, with two plate-to-slide screws; for the APX A1 Carry only.",
        "Beretta's optic plates page lists the kit at $49.00.", "Midwest Gun Works: machined from solid steel, for the APX Carry A1; a buyer reports a Holosun EPS Carry on it.", "Holosun gives the EPS Carry the K footprint.", "Holosun gives the SCS Carry the K footprint."].concat(tCarry) }),
    cp({ id: "fit-ber-carry-shield", name: "APX A1 Carry red dot optic plate kit, Shield footprint (EUS03062)", short: "Beretta APX A1 Carry Shield plate", fp: "rmsc", fits: rmsc,
      what: "Shield RMSc-footprint sights: Shield RMSc, SIG ROMEOZero Elite and ROMEO-X COMPACT, Olight Osight SE, Vortex Defender-CCW",
      blurb: "Beretta's own steel plate (EUS03062) with the Shield RMSc footprint, for the APX A1 Carry's cut, with two plate-to-slide screws. The other sights here share the Shield RMSc's footprint, by their makers." + carryBox,
      src: ["berCS", "berPlates", "mgwCS", "gunsCarry", "hgCarry"].concat(sR), srcT: ["Beretta's page: APX A1 Carry red dot optic plate kit, Shield footprint (EUS03062), $49.00; for the Shield RMS-C footprint, with two plate-to-slide screws; APX A1 Carry.",
        "Beretta's optic plates page lists the kit at $49.00.", "Midwest Gun Works: solid steel, for the APX Carry A1 series."].concat(tCarry, tR) }),
    cp({ id: "fit-ber-carry-doc", name: "APX A1 Carry red dot optic plate kit, Burris / Vortex / Docter footprint (EUS03061)", short: "Beretta APX A1 Carry Docter plate", fp: "docter",
      fits: ["gx-burris-ff3", "gx-vortex-venom"], what: "Burris, Vortex and Docter-footprint sights: Burris FastFire 3, Vortex Venom (the open one)",
      blurb: "Beretta's own steel plate (EUS03061) for Burris, Vortex and Docter-pattern sights, for the APX A1 Carry's cut. The open Vortex Venom has the Docter footprint." + carryBox,
      src: ["berPlates", "mgwCD", "egwVenom", "gunsCarry", "hgCarry"], srcT: ["Beretta's optic plates page: APX A1 Carry red dot optic plate kit, Burris / Vortex / Docter footprint (EUS03061), $49.00.",
        "Midwest Gun Works: solid steel, for Burris and Docter-pattern sights on the APX Carry A1 series.", "EGW: the open Vortex Venom has the Docter / Noblex footprint."].concat(tCarry) })
  ];
}
// ---- Canik (12-19). TP9 SFx and TP9 Elite Combat: Canik's numbered optic interface plates, each in place of the
// slide's filler plate, which carries the rear sight. SFx Rival and Rival-S: Canik's Rival plates, the same way. METE SFx
// and SFT: Canik's optic interfaces in the case (one card). TP9 Elite SC: one Canik plate in the box (American Rifleman).
// Canik's plate page (12-19) lists the plates by number and pistol but names no footprints; those are from Midwest Gun
// Works (Canik's parts seller), whose titles name them. Plate #4 and R4: the titles also name the Leupold DeltaPoint
// Pro, a different footprint from the Shield's (EGW), which Canik's own R4 listing does not name (Shield, Leupold, J
// Point, M01), so it is left off. Left out: #3 and R3 (C-More, no such sight in the catalog), R6 (Canik does not say
// what it takes). #1, #5, R1 and R5 are no longer on Canik's page (Midwest Gun Works: sold out).
var GSX_FIT_CNK_TP9 = ["canik-tp9-sfx", "canik-tp9-elite-combat"];
var GSX_FIT_CNK_RIVAL = ["canik-sfx-rival", "canik-sfx-rival-s", "canik-rival", "canik-rival-s"];
var GSX_FIT_CNK_RIVAL_NS = ["canik-sfx-rival", "canik-rival"];
function gsxFitCanikPlates() {
  var rmr = ["po-rmr", "gx-trij-sro", "po-rcr", "po-507c", "gx-holo-407c", "gx-holo-508t", "gx-swampfox-kingslayer"];
  var rmsc = ["gx-shield-rmsc", "gx-sig-r0-elite", "gx-sig-romeox-compact", "gx-olight-osight-se", "gx-vortex-def-ccw"], sR = ["sigR0e", "sigRxc", "olightSe", "at3Dccw"];
  var tR = ["SIG lists the ROMEOZero Elite on the Shield RMSc footprint.", "SIG: the ROMEO-X COMPACT is designed for all pistols using the Shield RMSc footprint.",
    "Olight lists the Osight SE with the RMSc footprint.", "AT3 Tactical (a retailer) lists the Defender-CCW with the RMSc footprint; Vortex's own page names none."];
  var doc = ["gx-burris-ff3", "gx-vortex-venom"], tDoc = ["EGW: the open Vortex Venom has the Docter / Noblex footprint.", "S&W's fitment guide puts the Burris FastFire 2, 3 and 4 on its Docter / Noblex plate."];
  var rmrW = "RMR-footprint sights: Trijicon RMR (and SRO, RCR), Holosun 407C, 507C and 508T, Swampfox Kingslayer";
  var rmscW = "Shield RMSc-footprint sights: Shield RMSc, SIG ROMEOZero Elite and ROMEO-X COMPACT, Olight Osight SE, Vortex Defender-CCW";
  var docW = "Docter-pattern sights: Burris FastFire 3, Vortex Venom (the open one)", acroW = "Aimpoint ACRO (the C-1 and P-2 share the ACRO interface)";
  var S = "Canik TP9 SFx and TP9 Elite Combat optics-ready slide", SR = "Canik SFx Rival and Rival-S optic plate system";
  var tp = function (o) { return gsxFitPlate(Object.assign({ brand: "Canik", sys: ["cnk-tp9"], guns: GSX_FIT_CNK_TP9, slide: S, at: "Canik" }, o)); };
  var rp = function (o) { return gsxFitPlate(Object.assign({ brand: "Canik", sys: ["cnk-rival"], guns: GSX_FIT_CNK_RIVAL, slide: SR, at: "Canik" }, o)); };
  var tpBox = " Canik does not say which plates come in the box (one adapter plate with the TP9 SFx, four bases with the Elite Combat). With an optic on, the rear sight comes off with the slide's filler plate.";
  var rBox = " Canik packs three optic interfaces with the Rival without naming them. With an optic on, the rear sight comes off with the filler plate.";
  var tPl = "Canik's optic interface page lists plates #02 and #04 (PACN0701, PACN0703) for the TP9 SFx and TP9 Elite Combat, $19.99 each.";
  var tSfx = "Canik's TP9 SFx page: optics-ready slide with one adapter plate; the optic footprint was updated to the RMR after serial 26BC00001.";
  var tEc = "Canik's Elite Combat news: four optics bases in the box; the rear sight sits on the removable red dot plate, so it is a red dot or the iron sights, not both.";
  var tGa = "GunsAmerica's TP9 SFx review: the rear sight sits on a slide filler plate that comes off for the red dot plate; four numbered plates came with the 2018 pistol, the manual listing the optics for each.";
  var tRpl = "Canik's optic interface page lists plates #R02, #R03, #R04, #R06 and #R04C (with a blacked-out rear sight) for the SFx Rival and Rival-S.";
  var tRiv = "Canik's SFx Rival page: an optic plate system (Shield RMSc, Trijicon RMR, DeltaPoint Pro and Vortex Venom named); three optic interfaces in the case.";
  var tRs = "American Rifleman's Rival-S review: the rear sight is in the filler plate and comes off when an optic goes on; five plates came with the test pistol.";
  var tRms = "Canik's METE pages give the Shield RMS and RMSc one footprint (\"RMS/RMSc\").";
  var tEgw = "EGW: the Shield RMSc, Holosun K and DeltaPoint Pro footprints are not identical.";
  var tAim = "Aimpoint: the ACRO C-1 has the integrated ACRO interface.", tP2 = "The Firearm Blog's ACRO P-2 review: the P-2 has the P-1's footprint and interface.";
  return [
    // ---- TP9 SFx and Elite Combat
    tp({ id: "fit-cnk-tp9-1", name: "Canik optic interface #1 (PACN0700), Docter / Vortex Venom pattern", short: "Canik TP9 plate #1", usd: 19.99, at: "Midwest Gun Works, sold out", mat: "Aluminum", fp: "docter", fits: doc, what: docW,
      blurb: "Canik's interface plate #1 (PACN0700) for Vortex Viper and Venom, Docter, Burris FastFire, Meopta and Insight sights on the TP9 SFx and Elite Combat. Canik's own page no longer lists it; Midwest Gun Works (Canik's parts seller) showed it sold out on 12-19." + tpBox,
      src: ["mgwI1", "egwVenom", "swFit", "cnkTp9Sfx", "cnkEcNews", "gaSfx"], srcT: ["Midwest Gun Works: Canik SFX, Elite Combat optic plate #1 (PACN0700), $19.99, high-strength aluminium; for Vortex, Truglo, Docter, Meopta and Insight sights (its title adds the Burris FastFire); models: TP9 SFx, TP9 Elite Combat; sold out on 12-19."].concat(tDoc, [tSfx, tEc, tGa]) }),
    tp({ id: "fit-cnk-tp9-2", name: "Canik optic interface #2 (PACN0701), Trijicon RMR pattern", short: "Canik TP9 plate #2", usd: 19.99, mat: "Aluminum", fp: "rmr", fits: rmr, what: rmrW,
      blurb: "Canik's interface plate #2 (PACN0701) for the Trijicon RMR, on the TP9 SFx and Elite Combat. The other sights here share the RMR's footprint." + tpBox,
      src: ["cnkPlates", "mgwI2", "cnkTp9Sfx", "cnkEcNews", "gaSfx"], srcT: [tPl, "Midwest Gun Works: Canik SFX, Elite Combat optic plate #2, Trijicon RMR (PACN0701), $19.99, high-strength aluminium; to mount a Trijicon optic on the TP9 SFx or TP9 Elite Combat.", tSfx, tEc, tGa] }),
    tp({ id: "fit-cnk-tp9-4", name: "Canik optic interface #4 (PACN0703), Shield pattern", short: "Canik TP9 plate #4", usd: 19.99, fp: "rmsc", fits: rmsc, what: rmscW,
      blurb: "Canik's interface plate #4 (PACN0703) for Shield-pattern sights on the TP9 SFx and Elite Combat. Midwest Gun Works' title names the Shield RMS and JPoint, and also the Leupold DeltaPoint Pro, whose footprint differs from the Shield's (EGW); Canik does not name it, so the DeltaPoint Pro is left off. The other sights here share the Shield RMSc's footprint, by their makers." + tpBox,
      src: ["cnkPlates", "mgwI4", "egwFp", "cnkMeteSfx", "cnkEcNews", "gaSfx"].concat(sR), srcT: [tPl, "Midwest Gun Works: Canik SFX, Elite Combat optic plate #4, Leupold Delta Point Pro, RMS Shield, JP Jpoint (PACN0703); models: TP9 SFx, TP9 Elite Combat.", tEgw, tRms, tEc, tGa].concat(tR) }),
    tp({ id: "fit-cnk-tp9-5", name: "Canik optic interface #5 (PACN0706), Aimpoint ACRO, with rear sight", short: "Canik TP9 plate #5 (ACRO)", usd: 19.99, at: "Midwest Gun Works, sold out", mat: "Aluminum", fp: "acro", fits: ["po-acro"], what: acroW,
      keepRear: "Built into the plate (co-witness)",
      blurb: "Canik's interface plate #5 (PACN0706) for the Aimpoint ACRO-C1 on the TP9 SFx and Elite Combat, with a rear iron sight built into the plate to co-witness with the optic, so the irons stay. The ACRO P-2 has the ACRO interface too. Canik's own page no longer lists it; Midwest Gun Works showed it sold out on 12-19. Canik does not say which plates come in the box.",
      src: ["mgwI5", "aimC1", "tfbAcroP2", "cnkEcNews", "gaSfx"], srcT: ["Midwest Gun Works: Canik SFX, Elite Combat optic plate #5, Aimpoint ACRO-C1 (PACN0706), $19.99, high-strength aluminium; for the TP9 SFx and TP9 Elite Combat; an integrated rear iron sight co-witnesses with the optic; sold out on 12-19.", tAim, tP2, tEc, tGa] }),
    // ---- SFx Rival and Rival-S
    rp({ id: "fit-cnk-r1", name: "Canik Rival optic interface R1 (PACN0710), Docter / Vortex Venom pattern", short: "Canik Rival plate R1", usd: 23.99, at: "Midwest Gun Works, sold out", mat: "Aluminum", fp: "docter", fits: doc, what: docW,
      guns: GSX_FIT_CNK_RIVAL_NS,
      blurb: "Canik's Rival plate #1 (PACN0710) for Vortex Viper and Venom, Docter, Burris FastFire, Meopta and Insight sights (and Canik's Mecanik M02). Midwest Gun Works lists it for the SFx Rival only and showed it sold out on 12-19." + rBox,
      src: ["mgwR1", "egwVenom", "swFit", "cnkRival", "arRivalS"], srcT: ["Midwest Gun Works: Canik SFX Rival optic plate #1 (PACN0710), $23.99, high-strength aluminium; for Vortex, Truglo, Docter, Meopta, Mecanik M02 and Insight sights (its title adds the Burris FastFire); models: SFx Rival; sold out on 12-19."].concat(tDoc, [tRiv, tRs]) }),
    rp({ id: "fit-cnk-r2", name: "Canik Rival optic interface R2 (PACN0711), Trijicon RMR pattern", short: "Canik Rival plate R2", usd: 23.99, fp: "rmr", fits: rmr, what: rmrW,
      blurb: "Canik's Rival plate #2 (PACN0711) for the Trijicon RMR, on the SFx Rival and Rival-S. The other sights here share the RMR's footprint." + rBox,
      src: ["cnkPlates", "mgwRival", "cnkRival", "arRivalS"], srcT: [tRpl, "Midwest Gun Works: Canik SFX Rival optic plate #2, Trijicon RMR (PACN0711), $23.99; sold out on 12-19.", tRiv, tRs] }),
    rp({ id: "fit-cnk-r4", name: "Canik Rival optic interface R4 (PACN0713), Shield pattern", short: "Canik Rival plate R4", usd: 23.99, fp: "rmsc", fits: rmsc, what: rmscW,
      blurb: "Canik's Rival plate #4 (PACN0713) for Shield-pattern sights on the SFx Rival and Rival-S; Canik's listing names Shield, Leupold and J Point sights and its own Mecanik M01. Midwest Gun Works' title calls the Leupold the DeltaPoint Pro, whose footprint differs from the Shield's (EGW), so the DeltaPoint Pro is left off. The other sights here share the Shield RMSc's footprint, by their makers." + rBox,
      src: ["cnkPlates", "mgwRival", "egwFp", "cnkMeteSfx", "cnkRival", "arRivalS"].concat(sR), srcT: [tRpl + " Its R4 listing (read 12-19): Shield, Leupold, J Point and M01 sights.", "Midwest Gun Works: Canik SFX Rival optic plate #4, Leupold Delta Point Pro, RMS Shield, JP Jpoint (PACN0713), $23.99; sold out on 12-19.", tEgw, tRms, tRiv, tRs].concat(tR) }),
    rp({ id: "fit-cnk-r4c", name: "Canik Rival optic interface R4C (PACN0716), Shield pattern, with rear sight", short: "Canik Rival plate R4C (rear sight)", usd: 29.99, fp: "rmsc", fits: rmsc,
      what: "Shield RMSc-footprint sights, with a rear sight on the plate: Shield RMSc, SIG ROMEOZero Elite and ROMEO-X COMPACT, Olight Osight SE, Vortex Defender-CCW",
      keepRear: "Blacked-out rear sight on the plate",
      blurb: "Canik's Rival plate R4C (PACN0716): the R4's Shield pattern with a blacked-out rear sight on the plate, for the SFx Rival and Rival-S, so the iron sights stay with an optic on. The other sights here share the Shield RMSc's footprint, by their makers.",
      src: ["cnkR4c", "cnkPlates", "cnkMeteSfx", "arRivalS"].concat(sR), srcT: ["Canik's optic interface page: #R04C (PACN0716), $29.99, for the SFx Rival and Rival-S, with a blacked-out rear sight.", tRpl, tRms, tRs].concat(tR) }),
    rp({ id: "fit-cnk-r5", name: "Canik Rival optic interface R5 (PACN0714), Aimpoint ACRO", short: "Canik Rival plate R5 (ACRO)", usd: 23.99, at: "Midwest Gun Works, sold out", fp: "acro", fits: ["po-acro"], what: acroW,
      guns: GSX_FIT_CNK_RIVAL_NS,
      blurb: "Canik's Rival plate #5 (PACN0714) for the Aimpoint ACRO-C1; Midwest Gun Works lists it for the SFx Rival and showed it sold out on 12-19. The ACRO P-2 has the ACRO interface too." + rBox,
      src: ["mgwRival", "aimC1", "tfbAcroP2", "cnkRival", "arRivalS"], srcT: ["Midwest Gun Works: Canik SFX Rival optic plate #5, Aimpoint ACRO-C1 (PACN0714), $23.99; sold out on 12-19.", tAim, tP2, tRiv, tRs] }),
    // ---- METE SFx and SFT: the interfaces in the case, one card
    gsxFitPlate({ id: "fit-cnk-mete-set", brand: "Canik", name: "METE optic interfaces (in the case)", short: "Canik METE interfaces", box: "gun",
      sys: ["cnk-mete"], guns: ["canik-mete-sfx", "canik-mete-sft"], slide: "Canik METE SFx and SFT optics-ready cut", fp: "rmsc", fits: rmsc.concat(rmr),
      what: "Shield RMSc-pattern sights, and RMR-pattern sights on pistols after serial 26BY00001 (SFx) or 25CC08376 (SFT)",
      forT: "Canik names the Shield RMSc and Trijicon RMR (and its own ONYXc, PHANTOMc and ONYX XL); it does not say which interface takes which",
      blurb: "Canik packs optic interfaces (three, by its pages) with the METE SFx and SFT for their co-witness optics cut. Pistols after serial 26BY00001 (SFx) or 25CC08376 (SFT) have an RMR and RMS/RMSc footprint; earlier ones an RMRcc and RMS/RMSc footprint, so they take the smaller RMRcc rather than the RMR. Canik does not say which interface takes which, or whether the RMR goes straight on, so they are one card. The rear sight stays on the slide. Holosun K-pattern sights need an adapter that is not in the case (Shooting Illustrated) and are not listed.",
      src: ["cnkMeteSfx", "cnkMeteSft", "athMete", "recMete", "siMeteSf"].concat(sR), srcT: [
        "Canik's METE SFx page: co-witness optics-ready slide cut, compatible with the Shield RMSc, Trijicon RMR and Canik's ONYXc, PHANTOMc and ONYX XL; serial numbers after 26BY00001 have an RMR and RMS/RMSc footprint, earlier ones an RMRcc and RMS/RMSc footprint; 3 optic interfaces in the case.",
        "Canik's METE SFT page: serial numbers after 25CC08376 have an RMR and RMS/RMSc footprint, earlier ones an RMRcc and RMS/RMSc footprint; 3 optics bases in the case.",
        "Athlon's METE SFx review: the slide is cut for the RMRcc, with two more plates in the box.",
        "Recoil's METE SFx and SFT review: the cut takes RMRcc and Shield-footprint sights.",
        "Shooting Illustrated's METE SF review: the RMRcc mounts straight on; two polymer plates for the RMSc pattern come in the box; Holosun K sights need an adapter."].concat(tR) }),
    // ---- TP9 Elite SC: the plate in the box
    gsxFitPlate({ id: "fit-cnk-elite-sc", brand: "Canik", name: "TP9 Elite SC optic plate, Shield pattern (in the box)", short: "Canik Elite SC plate", box: "gun",
      sys: ["cnk-elite-sc"], guns: ["canik-tp9-elite-sc"], slide: "Canik TP9 Elite SC optic-ready slide", fp: "rmsc", fits: rmsc, what: rmscW,
      blurb: "Canik makes the TP9 Elite SC optic ready for the Shield RMSc (and its own ONYXc and PHANTOMc); American Rifleman found one plate in the box, for the Shield RMS. The rear sight stays on the slide. The other sights here share the Shield RMSc's footprint, by their makers.",
      src: ["cnkEliteSc", "arEliteSc", "cnkMeteSfx"].concat(sR), srcT: ["Canik's TP9 Elite SC page: optic-ready interface, compatible with the Shield RMSc and Canik's ONYXc and PHANTOMc; sights that co-witness with micro red dots.",
        "American Rifleman's TP9 Elite SC review: one optic plate comes in the box, for the Shield RMS; the rear sight stays on the slide.", tRms].concat(tR) })
  ];
}
// ---- Shadow Systems, Kimber, Kel-Tec (12-19). Shadow Systems' DR920 and XR920 cut takes most optics straight on, held
// by its spacers (direct, below); C&H's steel plate adds the Holosun 509T. Kimber R7 Mako: a Shield RMSc cut; C&H's plate
// takes Holosun's 407K and 507K, and Holosun's own RMSc-to-K plate (in their box) the EPS Carry and SCS Carry. Kel-Tec
// PMR30: Kel-Tec's own aluminium red dot mounts, one for Docter-pattern sights (M3 screws), one for Burris FastFire-pattern
// sights (#6-48 screws); its PMR30 page could not be read, so they are from a retailer's pages.
function gsxFitSsKimKtPlates() {
  var kt = function (o) { return gsxFitPlate(Object.assign({ brand: "Kel-Tec", sys: ["kt-pmr30"], guns: ["keltec-pmr-30"], slide: "Kel-Tec PMR30 slide", mat: "Aluminum (anodized)" }, o)); };
  var ktW = " Kel-Tec's mount adds weight to the slide, which the listing says may keep it from cycling fully with some ammunition (the PMR30 runs best with high-power loads).";
  return [
    gsxFitPlate({ id: "fit-ch-ss-509t", brand: "C&H Precision Weapons", name: "Shadow Systems MR/XR/DR920 to Holosun 509T plate, steel (CPSHDWSYS-509T-ST)", short: "C&H Shadow Systems 509T plate", usd: 74.95, at: "Freedom Gorilla, sold out", mat: "Steel",
      sys: ["ss-mips"], guns: ["shadow-systems-mr920", "shadow-systems-dr920", "shadow-systems-xr920-elite"], slide: "Shadow Systems MR920, XR920 and DR920 optic cut", fp: "509t", fits: ["gx-holo-509t"],
      what: "Holosun 509T",
      blurb: "C&H's steel plate for the Holosun 509T on Shadow Systems' MR920, XR920 and DR920 optic cut, which takes most other sights straight on. The listing says it does not fit the 509T's ACSS Vulcan version; Freedom Gorilla (a C&H dealer) showed it sold out on 12-19.",
      src: ["fgSs509", "ssTested"], srcT: ["Freedom Gorilla (a C&H dealer): Shadow Systems MR/XR/DR920 to Holosun 509T adapter plate (steel), CPSHDWSYS-509T-ST, $74.95, mild steel with black e-coat and stainless hardware; one plate and two screws; not for the HE509-RD ACSS Vulcan; sold out on 12-19.",
        "Shadow Systems' list of optics tested on its plate-free cut does not include the 509T."] }),
    gsxFitPlate({ id: "fit-ch-mako-k", brand: "C&H Precision Weapons", name: "Kimber R7 Mako to Holosun 407K / 507K plate (KMBR-HOLOk)", short: "C&H R7 Mako K plate", usd: 51.99, mat: "6061 aluminum",
      sys: ["kim-r7"], guns: ["kimber-r7-mako"], slide: "Kimber R7 Mako RMSc cut", fp: "k", fits: ["gx-holo-407k", "gx-holo-507k"],
      what: "Holosun 407K and 507K",
      blurb: "C&H's aluminium plate for Holosun's K-footprint 407K and 507K in the R7 Mako's RMSc-style cut (C&H also lists its own sights and the Olight Osight S, which are not in this catalog).",
      src: ["chMako", "gdMako"], srcT: ["C&H: Kimber R7 Mako to Holosun 407K / 507K / Olight Osight S (KMBR-HOLOk), $51.99, 6061 aluminium with stainless hardware; one plate and three screws; for the Kimber R7 Mako only.",
        "Gun Digest: the R7 Mako's slide is cut for a Shield-pattern RMSc footprint."] }),
    kt({ id: "fit-kt-pmr-dr", name: "PMR30 red dot mount, Docter pattern (PMR-450DR)", short: "Kel-Tec PMR30 Docter mount", usd: 53.99, at: "OpticsPlanet list price", fp: "docter", fits: ["gx-vortex-venom"],
      what: "Docter-pattern sights with M3 screws: Vortex Venom (the open one)",
      blurb: "Kel-Tec's anodized aluminium mount for Docter Sight series and other micro red dots that mount with M3 screws, on the PMR30's slide. The open Vortex Venom has the Docter footprint; SIG's ROMEO1 does not fit it (its own footprint)." + ktW,
      src: ["opPmrDr", "egwVenom", "arPmr"], srcT: ["OpticsPlanet (a retailer): Kel-Tec PMR30 Docter Sight red dot scope mount, PMR-450DR, list about $53.99 ($45.49 on 12-19); anodized aluminium, for Docter Sight series and other micro red dots with M3 threads; the assembly adds weight to the slide and may affect cycling with some ammunition.",
        "EGW: the open Vortex Venom has the Docter / Noblex footprint.", "American Rifleman's PMR30 review: the slide is optics ready; the rear slide cover is polymer, held by four screws."] }),
    kt({ id: "fit-kt-pmr-bur", name: "PMR30 red dot mount, Burris FastFire pattern (PMR-450BUR)", short: "Kel-Tec PMR30 FastFire mount", usd: 51.57, at: "OpticsPlanet list price", fp: "docter", fits: ["gx-burris-ff3"],
      what: "Burris FastFire-pattern sights with #6-48 screws: Burris FastFire 3",
      blurb: "Kel-Tec's anodized aluminium mount for Burris FastFire series sights and other micro red dots that mount with #6-48 screws, on the PMR30's slide. The Burris FastFire 3 is a FastFire; the Trijicon RMR's footprint differs and does not fit it." + ktW,
      src: ["opPmrBur", "swFit", "arPmr"], srcT: ["OpticsPlanet (a retailer): Kel-Tec PMR30 Burris FastFire II red dot scope mount, PMR-450BUR, list $51.57 ($39.49 on 12-19); anodized aluminium, for Burris FastFire series sights and other micro red dots with #6-48 threads; the Burris FastFire and Trijicon RMR footprints differ.",
        "S&W's fitment guide puts the Burris FastFire 2, 3 and 4 on one Docter / Noblex plate.", "American Rifleman's PMR30 review: the slide is optics ready; the rear slide cover is polymer, held by four screws."] })
  ];
}
// IWI Masada (12-19): every Masada sold in the US has an optic cut (Shooting Illustrated), and IWI packs four plates
// with it, for the Trijicon RMR, Leupold DeltaPoint Pro, Vortex Venom (the old, open one) and SIG ROMEO1 (not in this
// catalog, so its plate is left out); IWI sells each again for the standard and Tactical Masada 9mm, with Holosun screws
// for Holosun's RMR-footprint sights. C&H makes Masada plates for the ACRO and 509T (steel), the 407K and 507K, and RMR
// and DeltaPoint Pro-pattern sights. A plate's pattern takes the other sights of the same footprint, as their makers
// state; not the ROMEO1PRO (SIG: it does not fit every DeltaPoint Pro cut) and not the Burris FastFire on IWI's Venom
// plate (IWI names only the Venom, and FastFire sights use other screws).
function gsxFitRestPlates() {
  var rmr = ["po-rmr", "gx-trij-sro", "po-rcr", "po-507c", "gx-holo-407c", "gx-holo-508t", "gx-swampfox-kingslayer"], dpp = ["gx-leu-dpp", "gx-vortex-def-st", "gx-sig-romeox-pro"];
  var G = ["iwi-masada"], S = "IWI Masada optics-ready slide (standard and Tactical 9mm)";
  var iw = function (o) { return gsxFitPlate(Object.assign({ brand: "IWI", box: "gun", sys: ["iwi-masada"], guns: G, slide: S }, o)); };
  var ch = function (o) { return gsxFitPlate(Object.assign({ brand: "C&H Precision Weapons", sys: ["iwi-masada"], guns: G, slide: S }, o)); };
  var tKit = "IWI's plate kits page: RMR, Delta Point, Romeo and Venom plate kits (each one plate, two screws and a Torx key; $1.99 to $19.99), only for the standard and Tactical Masada 9mm.";
  var tBox = ["American Rifleman: the optics-ready Masada includes interchangeable mounting plates for the Trijicon RMR, Leupold DeltaPoint, SIG ROMEO1 and Vortex Venom.",
    "Shooting Illustrated: every Masada sold in the US has a slide cut for red dots, closed by a cover plate; plates for the RMR, DeltaPoint, Venom and ROMEO come in the box."];
  var tPg = "C&H's page for this plate (its title and price as C&H's IWI list gives them).";
  var tCh = function (t, usd) { return "C&H's list of IWI plates: " + t + ", $" + usd.toFixed(2) + "."; };
  return [
    iw({ id: "fit-iwi-mas-rmr", name: "Masada adapter plate, for Trijicon RMR footprint", short: "IWI Masada RMR plate", fp: "rmr", fits: rmr,
      what: "RMR-footprint sights: Trijicon RMR (and SRO, RCR), Holosun 407C, 507C and 508T, Swampfox Kingslayer",
      blurb: "One of the four plates IWI packs with the Masada, for the Trijicon RMR's footprint; the other sights here share it, by their makers. IWI sells separate screws for Holosun's RMR-footprint sights.",
      src: ["iwiPlates", "arMasada", "siMasada"], srcT: [tKit + " IWI's Holosun screws (sold separately) work only with Holosun's RMR-footprint optics."].concat(tBox) }),
    iw({ id: "fit-iwi-mas-dpp", name: "Masada adapter plate, for Leupold DeltaPoint Pro footprint", short: "IWI Masada DeltaPoint plate", fp: "dpp", fits: dpp,
      what: "DeltaPoint Pro-footprint sights: Leupold DeltaPoint Pro, Vortex Defender-ST, SIG ROMEO-X PRO",
      blurb: "One of the four plates IWI packs with the Masada, for the Leupold DeltaPoint Pro (IWI: it also takes Vortex's new enclosed Venom). The Defender-ST and ROMEO-X PRO share the DeltaPoint Pro footprint; SIG's ROMEO1PRO is left off (SIG: it does not fit every DeltaPoint Pro cut).",
      src: ["iwiPlates", "arMasada", "siMasada", "swFit", "sigRxp"], srcT: [tKit + " The Delta Point Pro plate also works with Vortex's new enclosed Venom."].concat(tBox,
        ["S&W's fitment guide puts the Vortex Defender-ST on the DeltaPoint Pro footprint.", "SIG: the ROMEO-X PRO is designed for optic-ready pistols with the DeltaPoint Pro footprint."]) }),
    iw({ id: "fit-iwi-mas-venom", name: "Masada adapter plate, for the Vortex Venom (open)", short: "IWI Masada Venom plate", fp: "docter", fits: ["gx-vortex-venom"],
      what: "Vortex Venom (the open one, not Vortex's new enclosed Venom)",
      blurb: "One of the four plates IWI packs with the Masada. IWI: it takes only the old, open Vortex Venom, not Vortex's new enclosed Venom (that one goes on the Delta Point plate).",
      src: ["iwiPlates", "arMasada", "siMasada"], srcT: [tKit + " The Venom plate is only for the old-style Vortex Venom and does not work with the new enclosed Venom."].concat(tBox) }),
    ch({ id: "fit-ch-mas-acro", name: "Masada steel plate, for Aimpoint ACRO", short: "C&H Masada ACRO plate", usd: 67.49, mat: "Steel", fp: "acro", fits: ["po-acro"], what: "Aimpoint ACRO",
      blurb: "C&H's steel plate for the Aimpoint ACRO on the Masada's cut.", src: ["chMasAcro", "chIwi"], srcT: [tPg, tCh("IWI Masada to Aimpoint ACRO adapter plate (steel)", 67.49)] }),
    ch({ id: "fit-ch-mas-509", name: "Masada steel plate, for Holosun 509T", short: "C&H Masada 509T plate", usd: 67.49, mat: "Steel", fp: "509t", fits: ["gx-holo-509t"], what: "Holosun 509T",
      blurb: "C&H's steel plate for Holosun's enclosed 509T on the Masada's cut.", src: ["chMas509", "chIwi"], srcT: [tPg, tCh("IWI Masada Holosun 509T plate (steel)", 67.49)] }),
    ch({ id: "fit-ch-mas-k", name: "Masada plate, for Holosun 407K, 507K", short: "C&H Masada K plate", usd: 79.99, fp: "k", fits: ["gx-holo-407k", "gx-holo-507k"], what: "Holosun 407K and 507K",
      blurb: "C&H's plate for Holosun's K-footprint 407K and 507K on the Masada (C&H also lists its own EDC sights and the Olight Osight S, which are not in this catalog).",
      src: ["chMasK", "chIwi"], srcT: [tPg, tCh("IWI Masada to Holosun 407K / 507K / C&H EDC / EDC Enclosed / Olight Osight S", 79.99)] }),
    ch({ id: "fit-ch-mas-rsh", name: "Masada plate, for Trijicon RMR, SRO; Holosun 407C, 507C, 508T", short: "C&H Masada RMR plate", usd: 79.99, fp: "rmr",
      fits: ["po-rmr", "gx-trij-sro", "po-507c", "gx-holo-407c", "gx-holo-508t"], what: "Trijicon RMR and SRO, Holosun 407C, 507C and 508T",
      blurb: "C&H's plate for RMR-pattern sights on the Masada, sold separately (IWI's own RMR plate comes in the box).",
      src: ["chMasRsh", "chIwi"], srcT: [tPg, tCh("IWI Masada to Trijicon RMR / SRO / Holosun 407C / 507C / 507Comp / 508T / C&H EDC-XL / COMP / COMP MAX / Olight Osight X", 79.99)] }),
    ch({ id: "fit-ch-mas-dpp", name: "Masada plate, for Leupold DeltaPoint Pro", short: "C&H Masada DPP plate", usd: 79.99, fp: "dpp", fits: ["gx-leu-dpp"], what: "Leupold DeltaPoint Pro (and EOTech EFLX)",
      blurb: "C&H's plate for the Leupold DeltaPoint Pro on the Masada, sold separately (IWI's own DeltaPoint plate comes in the box).",
      src: ["chMasDpp", "chIwi"], srcT: [tPg, tCh("IWI Masada to Leupold Delta Point Pro (DPP) and EOTech EFLX adapter plate", 79.99)] })
  ];
}
var GSX_FIT_PLATES = [
  { id: "fit-hs-rmsc-k", brand: "Holosun", name: "RMSc-to-K plate, for EPS Carry and SCS Carry", short: "Holosun RMSc-to-K plate", price: 0,
    blurb: "Holosun packs this plate with the EPS Carry and the SCS Carry. It sits in an RMSc-cut slide, like the G43X MOS's, the Ruger MAX-9's, a Springfield Hellcat OSP's, the Canik METE MC9's or the Kimber R7 Mako's, and carries those K-footprint sights.",
    specs: [["Made by", "Holosun"], ["For", "Holosun EPS Carry, SCS Carry"], ["Slide cut", "Shield RMSc (GLOCK 43X / 48 MOS, Ruger MAX-9, Springfield Hellcat OSP, Canik METE MC9, Kimber R7 Mako)"], ["Comes with", "The EPS Carry and the SCS Carry, in the box"], GSX_FIT_THICK],
    // Ruger step (12-19): Holosun's page calls it an "RMSc to K Footprint" plate for subcompact carry pistols; the MAX-9's
    // cut is Ruger's JPoint / Shield RMSc pattern, so it sits there too. Not on the RXM: its cut is shared with the RMR and
    // DeltaPoint Pro patterns, and C&H makes a filler plate for K sights there. Springfield step (12-19): Springfield gives
    // its Springfield Micro cut (Hellcat OSP, Hellcat Pro) as the Shield RMSc / SMSc footprint, and C&H's plate for K
    // sights on that cut says they do not fit it directly, so this plate sits there too. Canik and Kimber steps (12-19): the
    // METE MC9's slot is sized for Shield RMSc sights, with no plate (American Rifleman), and the R7 Mako's slide is cut
    // for the Shield RMSc pattern (Gun Digest, Outdoor Life; C&H makes a plate for K sights there), so it sits there too.
    p: { gsxPlate: 1, slide: "Shield RMSc-cut slides (GLOCK 43X / 48 MOS, Ruger MAX-9, Springfield Hellcat OSP, Canik METE MC9, Kimber R7 Mako)", gsxInBox: 1, sys: ["mos-slim", "ruger-max9", "spr-micro", "cnk-mc9", "kim-r7"], fp: "k", fits: ["po-eps", "gx-holo-scs-carry"], mat: null, usd: null, src: ["holoEpsCarry", "holoScsCarry"], srcT: ["Holosun's EPS Carry page lists this plate in the box: \"RMSc to K Footprint\".", "Holosun's SCS Carry page lists the same plate in its box."], what: "Holosun EPS Carry and SCS Carry" } },
  { id: "fit-ch-glx-eps", brand: "C&H Precision Weapons", name: "GLX-EPS plate, for Holosun EPS, EPS Carry, SCS Carry", short: "C&H GLX-EPS plate", price: 51.99,
    blurb: "Machined plate for the GLOCK 43X and 48 MOS that carries Holosun's EPS, EPS Carry and SCS Carry. C&H sells it as the V4 MIL/LEO adapter.",
    specs: [["Made by", "C&H Precision Weapons"], ["For", "Holosun EPS, EPS Carry, SCS Carry"], ["Slide", "GLOCK 43X, 43X MOS, 48 MOS"], ["Material", "6061 aluminum"], ["Price", "$51.99 (C&H)"], GSX_FIT_THICK],
    p: { gsxPlate: 1, slide: "GLOCK 43X / 48 MOS slide", sys: ["mos-slim"], fp: "k", fits: ["po-eps", "gx-holo-scs-carry", "gx-holo-eps"], mat: "6061 aluminum", usd: 51.99, src: ["chEps"], what: "Holosun EPS, EPS Carry and SCS Carry" } },
  { id: "fit-ch-glx-holok", brand: "C&H Precision Weapons", name: "GLX-HOLOk plate, for Holosun 407K, 507K", short: "C&H GLX-HOLOk plate", price: 51.99,
    blurb: "Machined plate for the GLOCK 43X and 48 MOS that carries Holosun's 407K and 507K. C&H sells it as the V4 MIL/LEO adapter and says it does not fit the Davidson's Coyote Brown 43X MOS.",
    specs: [["Made by", "C&H Precision Weapons"], ["For", "Holosun 407K, 507K"], ["Slide", "GLOCK 43X / 48 MOS (not the Davidson's Coyote Brown 43X MOS)"], ["Material", "6061 aluminum"], ["Price", "$51.99 (C&H)"], GSX_FIT_THICK],
    p: { gsxPlate: 1, slide: "GLOCK 43X / 48 MOS slide", sys: ["mos-slim"], fp: "k", fits: ["gx-holo-407k", "gx-holo-507k"], mat: "6061 aluminum", usd: 51.99, src: ["chHolok"], what: "Holosun 407K and 507K" } },
  { id: "fit-ch-glx-rsh", brand: "C&H Precision Weapons", name: "GLX-RSH plate, for Trijicon RMR, SRO; Holosun 407C, 507C, 508T", short: "C&H GLX-RSH plate", price: 79.99,
    blurb: "Machined plate for the GLOCK 43X and 48 MOS that carries RMR-pattern sights: Trijicon RMR and SRO, Holosun 407C, 507C and 508T. C&H sells it as the V4 MIL/LEO adapter.",
    specs: [["Made by", "C&H Precision Weapons"], ["For", "Trijicon RMR, SRO; Holosun 407C, 507C, 508T"], ["Slide", "GLOCK 43X, 43X MOS, 48 MOS"], ["Material", "6061 aluminum"], ["Price", "$79.99 (C&H)"], GSX_FIT_THICK],
    p: { gsxPlate: 1, slide: "GLOCK 43X / 48 MOS slide", sys: ["mos-slim"], fp: "rmr", fits: ["po-rmr", "gx-trij-sro", "po-507c", "gx-holo-407c", "gx-holo-508t"], mat: "6061 aluminum", usd: 79.99, src: ["chRsh"], what: "Trijicon RMR and SRO, Holosun 407C, 507C and 508T" } },
  { id: "fit-fcd-43-rmr", brand: "Forward Controls Design", name: "43X/48 RMR plate, for Trijicon RMR, RMR HD, SRO, RCR", short: "FCD 43X/48 RMR plate", price: 0,
    blurb: "Steel plate for the GLOCK 43X and 48 MOS that carries Trijicon's RMR, RMR HD, SRO and RCR only.",
    specs: [["Made by", "Forward Controls Design"], ["For", "Trijicon RMR, RMR HD, SRO, RCR (only these)"], ["Slide", "GLOCK 43X and 48 MOS only"], ["Material", "4140 steel, black nitride"], ["Price", "Not shown on the retailer's page"], GSX_FIT_THICK],
    p: { gsxPlate: 1, slide: "GLOCK 43X / 48 MOS slide", sys: ["mos-slim"], fp: "rmr", fits: ["po-rmr", "gx-trij-sro", "po-rcr"], mat: "4140 steel, black nitride", usd: null, src: ["fcdRmr"], what: "Trijicon RMR, RMR HD, SRO and RCR only" } },
  { id: "fit-fcd-43-acro", brand: "Forward Controls Design", name: "43X/48 ACRO plate, for Aimpoint ACRO P-1, P-2; Steiner MPS", short: "FCD 43X/48 ACRO plate", price: 0,
    blurb: "Steel plate for the GLOCK 43X and 48 MOS with the clamp rail that the Aimpoint ACRO P-1 and P-2 and the Steiner MPS lock onto.",
    specs: [["Made by", "Forward Controls Design"], ["For", "Aimpoint ACRO P-1, P-2; Steiner MPS"], ["Slide", "GLOCK 43X / 48 MOS"], ["Material", "Heat-treated 4140 steel, black nitride"], ["Weight", "1.64 oz"], ["Price", "$80.75 at Primary Arms"], GSX_FIT_THICK],
    p: { gsxPlate: 1, slide: "GLOCK 43X / 48 MOS slide", sys: ["mos-slim"], fp: "acro", fits: ["po-acro", "gx-steiner-mps"], mat: "4140 steel, black nitride", oz: 1.64, usd: null, src: ["fcdAcro"], what: "Aimpoint ACRO P-1 and P-2, Steiner MPS" } }
].concat(gsxFitGlockPlates(), gsxFitSwPlates(), gsxFitSigPlates(), gsxFitRugerPlates(), gsxFitCzPlates(), gsxFitTaurusPlates(), gsxFitSpringfieldPlates(), gsxFitHkPlates(), gsxFitFnPlates(), gsxFitWaltherPlates(), gsxFitBerettaPlates(), gsxFitCanikPlates(), gsxFitSsKimKtPlates(), gsxFitRestPlates()).map(function (o) { o.category = "optic.mount"; o.requires = []; o.tags = ["gsx", "gsx-plate"]; return o; });

// ---------- slide cuts. direct: optics that sit straight on the cut, with the page that gives their footprint.
// Texts: {g} the gun's name, {o} the optic, {fp} its footprint. slim: the system needs GLOCK's slim frame.
var GSX_FIT_SYS = {
  "mos-slim": {
    name: "GLOCK slimline MOS", maker: "GLOCK", mSrc: "glockMos", std: "footprint.rmsc", cut: "rmsc", cutSrc: "glockMos", slim: 1, cutName: "RMSc cut",
    label: "Glock 43X / 48 MOS (slimline): cut for the Shield RMSc footprint",
    cutTxt: "GLOCK cuts the {g} slide for the Shield RMSc footprint; slimline MOS models need no adapter plate for it.",
    noteL: " cuts the {g} slide for the Shield RMSc footprint. Only optics with a documented fit are listed: RMSc sights mount straight on; Holosun K, RMR and ACRO sights need an adapter plate, fitted for you under Optic plate.",
    noteS: "Only optics that fit the {g} are listed. RMSc sights mount direct; K, RMR and ACRO sights need a plate (Optic plate).",
    plateL: "A plate sits in the slide's RMSc cut and carries an optic with another footprint. Each card names the plate's maker and the optics it is made for; the one your optic needs is fitted for you.",
    needs: "The {o} has the {fp} footprint, not the RMSc the slide is cut for, so it sits on an adapter plate (see Optic plate).",
    fitted: "The {o} has the {fp} footprint and the {g} slide is cut for the Shield RMSc.",
    direct: { "gx-shield-rmsc": "glockMos", "gx-sig-r0-elite": "sigR0e", "gx-olight-osight-se": "olightSe", "gx-vortex-def-ccw": "at3Dccw" },
    directWhy: {
      "gx-shield-rmsc": "GLOCK: the slimline MOS cut fits the Shield RMSc footprint itself.",
      "gx-sig-r0-elite": "SIG lists the ROMEOZero Elite on the Shield RMSc footprint and packs screws for the GLOCK 43X MOS.",
      "gx-olight-osight-se": "Olight lists the Osight SE with the RMSc footprint.",
      "gx-vortex-def-ccw": "AT3 Tactical (a retailer) lists the Defender-CCW with the RMSc footprint; Vortex's own page names none."
    },
    plates: ["fit-hs-rmsc-k", "fit-ch-glx-eps", "fit-ch-glx-holok", "fit-ch-glx-rsh", "fit-fcd-43-rmr", "fit-fcd-43-acro"],
    mosk: "Slides with GLOCK's newer MOS-K cut (item numbers with MOSK, from late 2025) take Holosun K sights straight on; the standard cut, marked MOS, needs the plate."
  },
  "mos": {
    name: "GLOCK MOS", maker: "GLOCK", mSrc: "glockMos", std: "footprint.mos", cut: null, cutSrc: "glockMosEu", slim: 0, cutName: "MOS cut",
    label: "Glock MOS (double-stack, 25.5 mm slide): every optic sits on an adapter plate",
    cutTxt: "GLOCK's MOS cut takes the optic on an adapter plate: MOS pistols now come with one plate, for Trijicon, Holosun (not the 509) and Ameriglo sights, and GLOCK sells plates 01 and 04 for Docter-pattern sights and for Leupold and EOTech.",
    noteL: "'s MOS slide takes every optic on an adapter plate. Only optics with a documented plate for the {g} are listed; the plate is fitted for you under Optic plate, starting with GLOCK's plate 02 from the box.",
    noteS: "Only optics with a documented plate for the {g} are listed. Every optic sits on a plate, fitted for you (Optic plate).",
    plateL: "Every optic sits on a plate in the MOS cut. The pistol comes with GLOCK's plate 02 for Trijicon and Holosun sights; each card names the plate's maker and the optics it is made for, and the one your optic needs is fitted for you.",
    needs: "The {g}'s MOS cut takes an optic on an adapter plate made for its footprint; the {o} has the {fp} footprint (see Optic plate).",
    fitted: "The {g}'s MOS cut takes the {o} on a plate made for its {fp} footprint.",
    direct: {}, directWhy: {},
    plates: ["fit-glk-mos-02", "fit-glk-mos-01", "fit-glk-mos-04", "fit-hs-k-mos", "fit-hs-509-mos", "fit-aim-acro-mos", "fit-shield-mos", "fit-ch-gl-rsh", "fit-ch-gl-holok", "fit-ch-gl-holok-st", "fit-ch-gl-eps", "fit-ch-gl-509", "fit-ch-gl-vrtx"]
  },
  "mos-wide": {
    name: "GLOCK MOS, wide slide", maker: "GLOCK", mSrc: "glockMos", std: "footprint.mos", cut: null, cutSrc: "glockMosEu", slim: 0, cutName: "MOS cut",
    label: "Glock MOS, 27.5 / 28.5 mm slide (10mm and .45): optics on plates 05 to 08",
    cutTxt: "The {g}'s wider MOS slide takes the optic on GLOCK's plates 05 to 08 (the 25.5 mm plates 01 to 04 do not fit it); MOS pistols now come with the one for Trijicon, Holosun (not the 509) and Ameriglo sights.",
    noteL: "'s MOS slide on the {g} is wider (10mm / .45), so it takes optics on plates 05 to 08. Only optics with a documented plate for it are listed; the plate is fitted for you under Optic plate.",
    noteS: "Only optics with a documented plate for the {g}'s wide MOS slide are listed. The plate is fitted for you (Optic plate).",
    plateL: "Every optic sits on a plate in the MOS cut, made for this wider slide. The pistol comes with GLOCK's plate 06; each card names the plate's maker and the optics it is made for, and the one your optic needs is fitted for you.",
    needs: "The {g}'s MOS cut takes an optic on an adapter plate made for its footprint and this slide width; the {o} has the {fp} footprint (see Optic plate).",
    fitted: "The {g}'s wide MOS cut takes the {o} on a plate made for its {fp} footprint.",
    direct: {}, directWhy: {},
    plates: ["fit-glk-mos-06", "fit-glk-mos-05", "fit-glk-mos-08", "fit-ch-gl-rsh", "fit-ch-gl-holok", "fit-ch-gl-holok-st", "fit-ch-gl-eps", "fit-ch-gl-509"]
  },
  "gen6": {
    name: "GLOCK Gen6 Optic Ready System", maker: "GLOCK", mSrc: "glockOrs", std: "footprint.glock-ors", cut: null, cutSrc: "glockOrs", slim: 0, cutName: "Gen6 optic cut",
    label: "Glock Gen6 Optic Ready System: three GLOCK plates come with the pistol",
    cutTxt: "GLOCK's Gen6 Optic Ready System: the optic screws into the slide through one of three plates that come with the pistol (02 for Trijicon and Holosun except the 509, 03 for C-More, 04 for Leupold, EOTech and Vortex). MOS plates do not fit it.",
    noteL: "'s Gen6 slide takes the optic through a plate; three come with the pistol (02 for Trijicon and Holosun, 03 for C-More, 04 for Leupold, EOTech and Vortex). Only optics with a documented plate for the {g} are listed; the plate is fitted for you under Optic plate.",
    noteS: "Only optics with a documented Gen6 plate are listed. Three GLOCK plates come with the {g}; the one your optic needs is fitted for you (Optic plate).",
    plateL: "The optic sits on a plate in the Gen6 cut. GLOCK's plates 02 and 04 come with the pistol (03, for C-More, too); each card names the plate's maker and the optics it is made for, and the one your optic needs is fitted for you.",
    needs: "The {g}'s Gen6 cut takes an optic through a plate made for its footprint; the {o} has the {fp} footprint (see Optic plate).",
    fitted: "The {g}'s Gen6 cut takes the {o} through a plate made for its {fp} footprint.",
    direct: {}, directWhy: {},
    plates: ["fit-glk-g6-02", "fit-glk-g6-04", "fit-ch-g6-holok", "fit-ch-g6-eps", "fit-ch-g6-509", "fit-ch-g6-acro"]
  },
  // ---- Smith & Wesson (S&W's fitment guides, 2025; each model's own page for its cut)
  "sw-core": {
    name: "S&W M&P M2.0 C.O.R.E.", maker: "Smith & Wesson", mSrc: "swFit", std: "footprint.sw-core", cut: null, cutSrc: "swFit", slim: 0, cutName: "C.O.R.E. cut",
    label: "S&W M&P M2.0 C.O.R.E.: every optic sits on a plate",
    cutTxt: "S&W's C.O.R.E. cut takes the optic on a plate: S&W's fitment guide names the plate for each optic (Plates 1, 2, 3 and 6 here), and the Holosun 509T and 508T, Aimpoint ACRO and Steiner MPS need a plate made for them.",
    noteL: "'s C.O.R.E. cut on the {g} takes every optic on a plate. Only optics in S&W's fitment guide are listed; the plate is fitted for you under Optic plate.",
    noteS: "Only optics in S&W's fitment guide are listed. Every optic sits on a plate, fitted for you (Optic plate).",
    plateL: "Every optic sits on a plate in the C.O.R.E. cut. S&W's fitment guide names the plate for each optic; each card names the plate's maker and the optics it is made for, and the one your optic needs is fitted for you.",
    needs: "The {g}'s C.O.R.E. cut takes an optic on the plate S&W's fitment guide names for it; the {o} has the {fp} footprint (see Optic plate).",
    fitted: "S&W's fitment guide names this plate for the {o} on the {g}'s C.O.R.E. cut.",
    direct: {}, directWhy: {},
    plates: ["fit-sw-core1-box", "fit-sw-core1", "fit-sw-core2-box", "fit-sw-core2", "fit-sw-core3-box", "fit-sw-core3", "fit-sw-core6-box", "fit-sw-core6", "fit-ch-sw-509", "fit-ch-sw-508", "fit-ch-sw-acro", "fit-ch-sw-mps"]
  },
  "sw-shield-plus": gsxFitSwDirect({
    name: "S&W Shield Plus optic cut", slim: 1, cut: "rmsc", cutName: "optic cut",
    label: "S&W M&P9 Shield Plus Optics Ready: cut for compact RMSc and Holosun K sights",
    cutTxt: "S&W's fitment guide for the Shield Plus lists the optics that mount straight on its slide cut: compact sights of the Shield RMSc and Holosun K size. No plate is used."
  }, ["po-eps", "gx-holo-407k", "gx-holo-507k", "gx-vortex-def-ccw", "gx-sig-r0-elite", "gx-shield-rmsc"], "the Shield Plus"),
  "sw-micro": gsxFitSwDirect({
    name: "S&W CSX E-Series optic cut", slim: 0, cut: "rmsc", cutName: "RMSc / 507K cut",
    label: "S&W CSX E-Series: cut for a modified RMSc / 507K footprint",
    cutTxt: "S&W cuts the {g} slide for a modified Shield RMSc / Holosun 507K footprint; its fitment guide lists the optics that mount straight on. No plate is used."
  }, ["po-eps", "gx-holo-eps", "gx-holo-scs-carry", "gx-holo-407k", "gx-holo-507k", "gx-vortex-def-ccw", "gx-sig-r0-elite", "gx-shield-rmsc"], "the CSX E-Series"),
  "sw-acro": {
    name: "S&W M&P9 M2.0 Metal, ACRO cut", maker: "Smith & Wesson", mSrc: "swAcro", std: "footprint.acro", cut: "acro", cutSrc: "swAcro", slim: 0, cutName: "ACRO cut",
    label: "S&W M&P9 M2.0 Metal: slide cut for the Aimpoint ACRO",
    cutTxt: "S&W cuts the {g} slide for the Aimpoint ACRO (sold separately) and ships it with a cover for the cut.",
    noteL: " cuts the {g} slide for the Aimpoint ACRO, so it is the one optic listed; it mounts straight on, with no plate.",
    noteS: "The {g} slide is cut for the Aimpoint ACRO only. It mounts straight on, no plate.",
    plateL: "", needs: "", fitted: "", dNote: "Mounts straight on this slide's Aimpoint ACRO cut: no plate needed.",
    direct: { "po-acro": "swAcro" }, directWhy: { "po-acro": "S&W's page: the slide is cut for the Aimpoint ACRO sight." },
    plates: []
  },
  // ---- SIG SAUER (SIG's footprint guide, April 2026: PRO is the DeltaPoint Pro footprint, on the P320; COMPACT is the
  // Shield RMSc footprint, on the P365; SIG-LOC cuts are deeper and also take standard PRO and COMPACT sights)
  "sig-pro": {
    name: "SIG P320 PRO cut", maker: "SIG SAUER", mSrc: "sigGuide", std: "footprint.sig-pro", cut: "dpp", cutSrc: "sigGuide", slim: 0, cutName: "PRO cut",
    label: "SIG P320 optic ready: PRO cut (DeltaPoint Pro footprint)",
    cutTxt: "SIG cuts the {g} slide for its PRO footprint, the Leupold DeltaPoint Pro's: SIG's PRO sights and the DeltaPoint Pro sit straight on it; other optics need a plate made for this slide.",
    noteL: "'s footprint guide puts the {g} on its PRO cut, the DeltaPoint Pro footprint. Only optics with a documented fit are listed: PRO sights mount straight on; others need a plate made for this slide, fitted for you under Optic plate.",
    noteS: "Only optics that fit the {g} are listed. PRO (DeltaPoint Pro) sights mount direct; others need a plate (Optic plate).",
    plateL: "A plate sits in the slide's PRO cut and carries an optic with another footprint. Each card names the plate's maker and the optics it is made for; the one your optic needs is fitted for you.",
    needs: "The {o} has the {fp} footprint, not the PRO (DeltaPoint Pro) one the {g} slide is cut for, so it sits on a plate made for this slide (see Optic plate).",
    fitted: "The {o} has the {fp} footprint and the {g} slide is cut for SIG's PRO (DeltaPoint Pro) footprint.",
    dNote: "SIG cuts this slide for its PRO footprint, the DeltaPoint Pro's: this optic mounts straight on, no plate needed.",
    direct: { "gx-sig-romeo1pro": "sigR1p", "gx-sig-romeox-pro": "sigRxp", "gx-leu-dpp": "egwM17" },
    directWhy: {
      "gx-sig-romeo1pro": "SIG: the ROMEO1PRO fits every SIG pistol with the PRO footprint.",
      "gx-sig-romeox-pro": "SIG: the ROMEO-X PRO is made for the PRO (DeltaPoint Pro) footprint and suits the optic-ready P320.",
      "gx-leu-dpp": "EGW measured the P320's PRO cut: it is milled to take the SIG ROMEO1PRO and the Leupold DeltaPoint Pro directly."
    },
    plates: ["fit-sig-seal-rmr", "fit-ch-sig-508", "fit-ch-sig-acro", "fit-ch-sig-mps", "fit-ch-sig-509", "fit-ch-sig-eps", "fit-ch-sig-k", "fit-ch-sigx-acro", "fit-ch-sigx-mps", "fit-ch-sigx-509", "fit-ch-sigx-eps", "fit-ch-sigx-rmr"]
  },
  "sig-compact": gsxFitSigDirect({
    name: "SIG P365 COMPACT cut", label: "SIG P365 optic ready: COMPACT cut (Shield RMSc footprint)",
    cutTxt: "SIG cuts the {g} slide for its COMPACT footprint, the Shield RMSc's: RMSc sights sit straight on it, and Holosun says its K-footprint sights do too. No plate is used."
  }, "rmsc k"),
  "sig-loc-compact": gsxFitSigDirect({
    name: "SIG P365 SIG-LOC COMPACT cut", std: "footprint.sig-loc-compact", cutName: "SIG-LOC COMPACT cut",
    label: "SIG P365 SIG-LOC COMPACT cut: also takes standard COMPACT (Shield RMSc) sights",
    cutTxt: "SIG cuts the {g} slide for SIG-LOC COMPACT, a deeper cut for its SIG-LOC sights that, SIG says, also takes standard COMPACT (Shield RMSc) sights. No plate is used.",
    noteL: "'s footprint guide: the {g}'s SIG-LOC COMPACT cut also takes standard COMPACT (Shield RMSc) sights. Only optics with a documented fit are listed; they mount straight on, no plate.",
    dNote: "SIG says its SIG-LOC COMPACT cut also takes standard COMPACT (Shield RMSc) sights: this optic mounts straight on, no plate needed."
  }, "rmsc k"),
  "sig-compact-rmsc": gsxFitSigDirect({
    name: "SIG P365-380 optic cut", label: "SIG P365-380: optic cut for the ROMEO-X COMPACT (Shield RMSc footprint)", mSrc: "sig365380", cutSrc: "sig365380",
    noteL: "'s page: the {g}'s optic cut takes the ROMEO-X COMPACT or any optic with the same footprint, the Shield RMSc's. Only optics with a documented fit are listed; they mount straight on, no plate.",
    cutTxt: "SIG's page: the {g} slide's optic cut takes the ROMEO-X COMPACT or any optic with the same footprint, the Shield RMSc's (SIG's COMPACT). No plate is used."
  }, "rmsc", { "gx-sig-romeox-compact": ["sig365380", "SIG's P365-380 page: the slide's optic cut takes the ROMEO-X COMPACT."] }),
  "sig-p322": gsxFitSigDirect({
    name: "SIG P322 optic plate cut", slim: 0, cutName: "optic cut", mSrc: "sigP322", cutSrc: "sigP322",
    noteL: "'s page gives the {g}'s optic cut as COMPACT, the Shield RMSc footprint. Only optics with a documented fit are listed; they mount straight on, no plate.",
    label: "SIG P322: optic-ready rear sight plate, COMPACT (Shield RMSc) footprint",
    cutTxt: "SIG's page: take off the {g}'s rear sight plate and a ROMEOZero mounts with no adapter plate; SIG gives the cut as COMPACT, the Shield RMSc footprint."
  }, "rmsc", {
    "gx-sig-r0-elite": ["sigP322", "SIG's P322 page: a ROMEOZero mounts in place of the rear sight plate with no adapter plate; the ROMEOZero Elite has the same Shield RMSc footprint."],
    "gx-sig-romeox-compact": ["sigRxMan", "SIG's ROMEO-X manual gives the screws and torque for mounting the ROMEO-X COMPACT on the P322."]
  })
};
// The ROMEO-X COMPACT on other makers' slides: SIG's page lists the GLOCK G43X and G48 and the S&W M&P Shield Plus among
// the non-SIG pistols it mounts on directly, with no adapter.
GSX_FIT_SYS["mos-slim"].direct["gx-sig-romeox-compact"] = "sigRxc";
GSX_FIT_SYS["mos-slim"].directWhy["gx-sig-romeox-compact"] = "SIG: the ROMEO-X COMPACT mounts directly on the GLOCK G43X and G48, with no adapter.";
GSX_FIT_SYS["sw-shield-plus"].direct["gx-sig-romeox-compact"] = "sigRxc";
GSX_FIT_SYS["sw-shield-plus"].directWhy["gx-sig-romeox-compact"] = "SIG: the ROMEO-X COMPACT mounts directly on the S&W M&P Shield Plus, with no adapter.";
// ---- Ruger (12-19): each slide from its own Ruger page. The RXM's one cut takes three patterns directly (Ruger: "allows
// for direct optic mounting of RMR, Delta Point Pro (DPP), and RMSc pattern optics"); the MAX-9's is the JPoint / Shield
// RMSc pattern; the Ruger-5.7's slide is drilled and tapped for Ruger's own plates. An optic is listed as direct when its
// own maker gives it one of those footprints (the optics guide's sources) and nothing says otherwise: SIG warns that
// the ROMEO1PRO does not fit every DeltaPoint Pro cut, so it is left off the RXM; Holosun K sights are not RMSc, so they
// need a plate (C&H's on the RXM, Holosun's own RMSc-to-K plate from the EPS Carry and SCS Carry box on the MAX-9).
(function () {
  var rmsc = function (g) {
    return {
      d: { "gx-shield-rmsc": g.src, "gx-sig-r0-elite": "sigR0e", "gx-sig-romeox-compact": "sigRxc", "gx-olight-osight-se": "olightSe", "gx-vortex-def-ccw": "at3Dccw" },
      w: {
        "gx-shield-rmsc": "Ruger: the {g} slide takes Shield RMSc pattern sights directly; this is the Shield RMSc itself.",
        "gx-sig-r0-elite": "SIG lists the ROMEOZero Elite on the Shield RMSc footprint, which the {g} slide takes directly (Ruger).",
        "gx-sig-romeox-compact": "SIG: the ROMEO-X COMPACT is designed for all pistols using the Shield RMSc footprint, which the {g} slide takes directly (Ruger).",
        "gx-olight-osight-se": "Olight lists the Osight SE with the RMSc footprint, which the {g} slide takes directly (Ruger).",
        "gx-vortex-def-ccw": "AT3 Tactical (a retailer) lists the Defender-CCW with the RMSc footprint, which the {g} slide takes directly (Ruger); Vortex's own page names none."
      }
    };
  };
  var mx = rmsc({ src: "rugerMax9" }), rx = rmsc({ src: "rugerRxmNews" });
  var rmrW = "Ruger: the {g} slide takes RMR-pattern optics directly, and the {o} has the RMR footprint.";
  ["po-rmr", "gx-trij-sro", "po-rcr", "po-507c", "gx-holo-407c", "gx-holo-508t", "gx-swampfox-kingslayer"].forEach(function (id) { rx.d[id] = "rugerRxmNews"; rx.w[id] = rmrW; });
  rx.w["po-rmr"] = "Ruger: the {g} slide takes RMR-pattern optics directly; this is Trijicon's RMR itself.";
  Object.assign(rx.d, { "gx-leu-dpp": "rugerRxmNews", "gx-vortex-def-st": "rugerRxmNews", "gx-sig-romeox-pro": "sigRxp" });
  Object.assign(rx.w, {
    "gx-leu-dpp": "Ruger: the {g} slide takes DeltaPoint Pro (DPP) pattern optics directly; this is Leupold's DeltaPoint Pro itself.",
    "gx-vortex-def-st": "Ruger: the {g} slide takes DeltaPoint Pro (DPP) pattern optics directly, and the Defender-ST has the DPP footprint.",
    "gx-sig-romeox-pro": "SIG: the ROMEO-X PRO is designed for optic-ready pistols with the DeltaPoint Pro (DPP) footprint, which the {g} slide takes directly (Ruger)."
  });
  Object.assign(GSX_FIT_SYS, {
    "ruger-rxm": {
      name: "Ruger RXM optic cut", maker: "Ruger", mSrc: "rugerRxm", std: "footprint.ruger-rxm", cut: "rmr", cutSrc: "rugerRxmNews", slim: 0, cutName: "optic cut",
      label: "Ruger RXM: one cut takes RMR, DeltaPoint Pro and RMSc pattern optics directly",
      cutTxt: "Ruger: the {g} slide allows direct optic mounting of RMR, DeltaPoint Pro (DPP) and RMSc pattern optics. Holosun's K-footprint sights need C&H's plate made for the RXM.",
      noteL: " cuts the {g} slide to take RMR, DeltaPoint Pro and RMSc pattern optics directly. Only optics with a documented fit are listed: those mount straight on; Holosun's 407K and 507K need C&H's plate, fitted for you under Optic plate.",
      noteS: "Only optics that fit the {g} are listed. RMR, DPP and RMSc sights mount direct; Holosun K sights need a plate (Optic plate).",
      plateL: "A plate sits in the slide's cut and carries an optic with another footprint. Each card names the plate's maker and the optics it is made for; the one your optic needs is fitted for you.",
      needs: "The {o} has the {fp} footprint, none of the three the {g} slide takes directly (RMR, DeltaPoint Pro, RMSc), so it sits on a plate made for this slide (see Optic plate).",
      fitted: "The {o} has the {fp} footprint; the {g} slide takes RMR, DeltaPoint Pro and RMSc sights directly.",
      dNote: "Ruger cuts this slide for RMR, DeltaPoint Pro and RMSc pattern optics: this one mounts straight on, no plate needed.",
      direct: rx.d, directWhy: rx.w, plates: ["fit-ch-rxm-k"]
    },
    "ruger-max9": {
      name: "Ruger MAX-9 optic cut", maker: "Ruger", mSrc: "rugerMax9", std: "footprint.rmsc", cut: "rmsc", cutSrc: "rugerMax9", slim: 1, cutName: "optic cut",
      label: "Ruger MAX-9: optic ready for JPoint and Shield RMSc pattern sights",
      cutTxt: "Ruger: the {g} slide is optic ready for direct mounting of co-witnessed JPoint and Shield-pattern micro red dots (optic pattern: JPoint and Shield RMSc).",
      noteL: " cuts the {g} slide for JPoint and Shield RMSc pattern sights. Only optics with a documented fit are listed: those mount straight on; Holosun's EPS Carry and SCS Carry sit on the RMSc-to-K plate from their box, fitted for you under Optic plate.",
      noteS: "Only optics that fit the {g} are listed. RMSc sights mount direct; the EPS Carry and SCS Carry use the plate from their box (Optic plate).",
      plateL: "Holosun packs an RMSc-to-K plate with the EPS Carry and SCS Carry: it sits in this RMSc-pattern cut and carries those K-footprint sights. It is fitted for you.",
      needs: "The {o} has the {fp} footprint, not the Shield RMSc pattern the {g} slide is cut for, so it sits on the plate from its box (see Optic plate).",
      fitted: "The {o} has the {fp} footprint and the {g} slide is cut for the JPoint / Shield RMSc pattern.",
      dNote: "Ruger cuts this slide for JPoint and Shield RMSc pattern sights: this one mounts straight on, no plate needed.",
      direct: mx.d, directWhy: mx.w, plates: ["fit-hs-rmsc-k"]
    },
    "ruger-57": {
      name: "Ruger-5.7 optic plates", maker: "Ruger", mSrc: "ruger57", std: "footprint.ruger-57", cut: null, cutSrc: "ruger57", slim: 0, cutName: "drilled and tapped slide",
      label: "Ruger-5.7: drilled and tapped for Ruger's optic adapter plates",
      cutTxt: "Ruger: the {g} slide is drilled and tapped for mounting optics with an optic adapter plate, sold separately. Ruger makes three, each for its own group of sights.",
      noteL: " drills and taps the {g} slide for its own optic adapter plates. Only optics one of those plates is made for are listed; the plate is fitted for you under Optic plate.",
      noteS: "Only optics with a Ruger plate for the {g} are listed. Every optic sits on a plate, fitted for you (Optic plate).",
      plateL: "Every optic sits on one of Ruger's three plates for the 5.7. Each card names the sights it is made for; the one your optic needs is fitted for you.",
      needs: "The {g} takes every optic on one of Ruger's adapter plates, each made for the sights Ruger names (see Optic plate).",
      fitted: "Ruger makes this plate for the {g} and names the {o}'s footprint for it.",
      direct: {}, directWhy: {}, plates: ["fit-rug-57-ff", "fit-rug-57-docter", "fit-rug-57-jp"]
    }
  });
})();
// ---- CZ (12-19): the P-10's optics-ready cut (C OR, F OR, S OR and the F Competition Ready) has a removable cover
// plate and takes no sight directly: every optic sits on an adapter plate made for its footprint (see gsxFitCzPlates).
GSX_FIT_SYS["cz-p10-or"] = {
  name: "CZ P-10 optics-ready cut", maker: "CZ", mSrc: "czP10cOr", std: "footprint.cz-p10-or", cut: null, cutSrc: "egwP10", slim: 0, cutName: "optics-ready cut",
  label: "CZ P-10 Optics Ready: a cut with a cover plate; every optic sits on an adapter plate",
  cutTxt: "CZ's optics-ready P-10 slides have a factory cut with a removable cover plate near the rear sight (EGW). The optic sits on an adapter plate in its place: CZ-USA sells plates for RMR, DeltaPoint Pro and Venom sights, and Holosun, Aimpoint, EGW and C&H make others.",
  noteL: "'s optics-ready slide on the {g} takes every optic on an adapter plate, in place of the cover plate. Only optics with a documented plate for the {g} are listed; the plate is fitted for you under Optic plate, starting with CZ-USA's own.",
  noteS: "Only optics with a documented plate for the {g} are listed. Every optic sits on a plate, fitted for you (Optic plate).",
  plateL: "Every optic sits on a plate in the P-10's optics-ready cut, in place of the cover plate. Each card names the plate's maker and the optics it is made for; the one your optic needs is fitted for you.",
  needs: "The {g}'s optics-ready cut takes an optic on an adapter plate made for its footprint; the {o} has the {fp} footprint (see Optic plate).",
  fitted: "The {g}'s optics-ready cut takes the {o} on a plate made for its {fp} footprint.",
  direct: {}, directWhy: {},
  plates: ["fit-cz-p10-rmr", "fit-cz-p10-dpp", "fit-cz-p10-vnm", "fit-hs-p10-509", "fit-hs-p10-k", "fit-aim-p10c-acro", "fit-egw-p10-rmr", "fit-egw-p10-k", "fit-egw-p10-venom",
    "fit-ch-cz-rxp", "fit-ch-cz-rsh", "fit-ch-cz-rsh-st", "fit-ch-cz-dpp", "fit-ch-cz-509", "fit-ch-cz-eps", "fit-ch-cz-k", "fit-ch-cz-acro", "fit-ch-cz-mps"]
};
// ---- Taurus (12-19): each optic-ready model read on its own Taurus page. GX4 T.O.R.O. and TaurusTX 22 Compact: a cut
// that takes Shield RMSc and Holosun K pattern sights directly (gsxFitTaurusDirect). G3 Tactical and TX22 Competition:
// every optic on one of the plates Taurus packs with the pistol (gsxFitTaurusPlates).
function gsxFitTaurusDirect(o, s, own) {
  var d = {}, w = {};
  var fp = {
    "gx-shield-rmsc": [s, own], "gx-holo-407k": [s, own], "gx-holo-507k": [s, own],
    "gx-sig-r0-elite": ["sigR0e", "SIG lists the ROMEOZero Elite on the Shield RMSc footprint, which the {g}'s cut takes directly (Taurus)."],
    "gx-sig-romeox-compact": ["sigRxc", "SIG: the ROMEO-X COMPACT is designed for all pistols using the Shield RMSc footprint, which the {g}'s cut takes directly (Taurus)."],
    "gx-olight-osight-se": ["olightSe", "Olight lists the Osight SE with the RMSc footprint, which the {g}'s cut takes directly (Taurus)."],
    "gx-vortex-def-ccw": ["at3Dccw", "AT3 Tactical (a retailer) lists the Defender-CCW with the RMSc footprint, which the {g}'s cut takes directly (Taurus); Vortex's own page names none."],
    "po-eps": ["holoEpsCarry", "Holosun gives the EPS Carry the K footprint, which the {g}'s cut takes directly (Taurus)."],
    "gx-holo-scs-carry": ["holoScsCarry", "Holosun gives the SCS Carry the K footprint, which the {g}'s cut takes directly (Taurus)."]
  };
  Object.keys(fp).forEach(function (id) { d[id] = fp[id][0]; w[id] = fp[id][1]; });
  return Object.assign({ maker: "Taurus", std: "footprint.rmsc", cut: "rmsc", cutSrc: s, plateL: "", needs: "", fitted: "",
    noteL: " cuts the {g} slide for Shield RMSc and Holosun K pattern sights. Only optics with a documented fit are listed; they mount straight on, no plate.",
    noteS: "Only optics with a documented fit for the {g}'s cut are listed. They mount straight on, no plate.",
    dNote: "Taurus cuts this slide for Shield RMSc and Holosun K pattern sights: this one mounts straight on, no plate needed.",
    direct: d, directWhy: w, plates: [] }, o);
}
Object.assign(GSX_FIT_SYS, {
  "taurus-gx4-toro": gsxFitTaurusDirect({ name: "Taurus GX4 T.O.R.O. cut", mSrc: "tauGx4Toro", slim: 1, cutName: "T.O.R.O. cut",
    label: "Taurus GX4 T.O.R.O.: Shield RMSc and Holosun K pattern sights mount directly",
    cutTxt: "Taurus: the GX4 T.O.R.O. is built around a factory optic-cut slide whose mounting pattern takes the Shield RMSc, Holosun 407K and 507K, SIG RomeoZero and other micro red dots directly; a flush cover plate comes with it for use without an optic. The Trijicon RMRcc needs Taurus's adapter plate, sold separately." },
    "tauGx4ToroNews", "Taurus names the {o} among the sights the {g}'s mounting pattern takes."),
  "taurus-tx22-compact": gsxFitTaurusDirect({ name: "TaurusTX 22 Compact optic cut", mSrc: "tauTx22Cpt", slim: 0, cutName: "optics-ready cut",
    label: "TaurusTX 22 Compact: optics ready for Shield RMSc and Holosun K pattern sights",
    cutTxt: "Taurus: all TaurusTX 22 Compact pistols are optics ready from the factory, with a footprint that matches the Shield RMSc and Holosun K optics." },
    "tauTx22Cpt", "Taurus: the {g}'s footprint matches the Shield RMSc and Holosun K optics; the {o} is one of them."),
  "taurus-g3-toro": {
    name: "Taurus G3 T.O.R.O. plates", maker: "Taurus", mSrc: "tauG3Tac", std: "footprint.taurus-g3-toro", cut: null, cutSrc: "tauG3Tac", slim: 0, cutName: "T.O.R.O. cut",
    label: "Taurus G3 T.O.R.O.: four Taurus mounting plates come with the pistol",
    cutTxt: "Taurus: the {g}'s T.O.R.O. slide comes with four interchangeable red dot mounting plates, each with its own pattern: 1 for Docter, Venom and FastFire, 2 for the Trijicon RMR and Holosun 407C / 507C, 3 for the C-More STS2, 4 for the Leupold DeltaPoint Pro.",
    noteL: "'s T.O.R.O. slide on the {g} takes every optic on one of the four plates that come with it. Only optics one of those plates takes are listed; the plate is fitted for you under Optic plate.",
    noteS: "Only optics one of the {g}'s own four plates takes are listed. The plate is fitted for you (Optic plate).",
    plateL: "The pistol comes with four Taurus plates, each with its own pattern (plate 3, for the C-More STS2, is not shown: no C-More sight is in this catalog). The one your optic needs is fitted for you.",
    needs: "The {g}'s T.O.R.O. cut takes an optic on one of the Taurus plates that come with it; the {o} has the {fp} footprint (see Optic plate).",
    fitted: "One of the plates that come with the {g} has the {o}'s {fp} pattern.",
    direct: {}, directWhy: {}, plates: ["fit-tau-g3-p1", "fit-tau-g3-p2", "fit-tau-g3-p4"]
  },
  "taurus-tx22-comp": {
    name: "TaurusTX 22 Competition plates", maker: "Taurus", mSrc: "tauTx22c", std: "footprint.taurus-tx22c", cut: null, cutSrc: "tauTx22cNews", slim: 0, cutName: "optic-ready slide",
    label: "TaurusTX 22 Competition: two Taurus adapter plates in the box, four patterns",
    cutTxt: "Taurus: the TX22 Competition's slide is engineered for optic compatibility, and two small adapter plates are provided to give four mounting patterns, for sights such as the Trijicon RMR, Vortex Venom, Burris FastFire, Holosun 507C and Leupold DeltaPoint Pro.",
    noteL: "'s optic-ready slide on the {g} takes the optic on one of the two adapter plates that come with it. Only optics with one of those patterns are listed; the plates are fitted for you under Optic plate.",
    noteS: "Only optics with one of the {g}'s four plate patterns are listed. The plates are fitted for you (Optic plate).",
    plateL: "The pistol comes with two small Taurus adapter plates that give four mounting patterns between them. Taurus does not say which plate takes which sight, so the pair is one card.",
    needs: "The {g}'s slide takes an optic on one of the two Taurus plates that come with it; the {o} has the {fp} footprint, one of their four patterns (see Optic plate).",
    fitted: "The plates that come with the {g} give the {o}'s {fp} pattern.",
    direct: {}, directWhy: {}, plates: ["fit-tau-tx22c"]
  }
});
// ---- Springfield Armory (12-19), each model read on its own Springfield page. Echelon: the Variable Interface System,
// pins that locate the optic on the slide. The Armory Life (Springfield's): "designed to work directly with the Trijicon
// RMR, Leupold DeltaPoint Pro and Shield footprints"; Springfield's chart names the optics it fits directly (adding the
// Holosun 507K and EPS) and puts ACRO and Docter sights on its VIS plate. An optic the chart does not name is listed
// when it has the footprint of one it does (by the optic's own maker); not the ROMEO1PRO (SIG warns it does not fit
// every DeltaPoint Pro cut) or the Holosun 509T (its own footprint, on neither list). Hellcat OSP and Hellcat Pro: the
// Springfield Micro cut, which Springfield gives as the HEX Wasp's and the Shield RMSc / SMSc's. XD-M Elite OSP: every
// optic on one of Springfield's XD OSP plates (gsxFitSpringfieldPlates).
(function () {
  var C = "sprVisChart", A = "sprVisArt";
  var ch = function (n) { return "Springfield's Echelon fitment chart lists the " + n + " for direct mounting on the Variable Interface System."; };
  var vd = {
    "po-rmr": [C, ch("Trijicon RMR (and RMR HD)")], "gx-trij-sro": [C, ch("Trijicon SRO")], "po-507c": [C, ch("Holosun 507C X2")], "gx-holo-508t": [C, ch("Holosun 508T")],
    "gx-swampfox-kingslayer": [C, ch("Swampfox Kingslayer")], "gx-leu-dpp": [C, ch("Leupold DeltaPoint Pro")], "gx-shield-rmsc": [C, ch("Shield RMSc")],
    "gx-holo-507k": [C, ch("Holosun 507K")], "gx-holo-eps": [C, ch("Holosun EPS")],
    "gx-vortex-def-ccw": [C, "Springfield's Echelon fitment chart lists the Vortex Defender (no version named) and the Shield RMSc for direct mounting; the Defender-CCW has the Shield RMSc footprint (AT3 Tactical, a retailer)."],
    "gx-vortex-def-st": [C, "Springfield's Echelon fitment chart lists the Vortex Defender (no version named) and the Leupold DeltaPoint Pro for direct mounting; S&W's fitment guide puts the Defender-ST on the DeltaPoint Pro footprint."],
    "gx-holo-407c": [C, "Springfield's Echelon fitment chart lists the Holosun 507C X2 for direct mounting; the 407C X2 has the same RMR footprint."],
    "po-rcr": [A, "The Armory Life (Springfield's): the Variable Interface System is designed to work directly with the Trijicon RMR footprint, and the chart lists the RMR and SRO; the RCR has the RMR footprint."],
    "gx-holo-407k": [C, "Springfield's Echelon fitment chart lists the Holosun 507K for direct mounting; the 407K has the same K footprint."],
    "po-eps": [C, "Springfield's Echelon fitment chart lists the Holosun 507K for direct mounting; Holosun gives the EPS Carry the same K footprint."],
    "gx-holo-scs-carry": [C, "Springfield's Echelon fitment chart lists the Holosun 507K for direct mounting; Holosun gives the SCS Carry the same K footprint."],
    "gx-sig-r0-elite": [A, "The Armory Life (Springfield's): the Variable Interface System is designed to work directly with the Shield footprints, and the chart lists the Shield RMSc; SIG lists the ROMEOZero Elite on the Shield RMSc footprint."],
    "gx-sig-romeox-compact": [A, "The Armory Life (Springfield's): the Variable Interface System is designed to work directly with the Shield footprints; SIG makes the ROMEO-X COMPACT for all pistols using the Shield RMSc footprint."],
    "gx-olight-osight-se": [A, "The Armory Life (Springfield's): the Variable Interface System is designed to work directly with the Shield footprints; Olight lists the Osight SE with the RMSc footprint."],
    "gx-sig-romeox-pro": [A, "The Armory Life (Springfield's): the Variable Interface System is designed to work directly with the Leupold DeltaPoint Pro footprint; SIG makes the ROMEO-X PRO for the DeltaPoint Pro footprint."]
  };
  var md = {
    "gx-shield-rmsc": ["sprXdsOsp", "Springfield: its Springfield Micro footprint is the Shield RMSc / SMSc's (and its HEX Wasp's); this is the Shield RMSc itself."],
    "gx-sig-r0-elite": ["sigR0e", "SIG lists the ROMEOZero Elite on the Shield RMSc footprint, which Springfield gives as its Springfield Micro."],
    "gx-sig-romeox-compact": ["sigRxc", "SIG: the ROMEO-X COMPACT is designed for all pistols using the Shield RMSc footprint, which Springfield gives as its Springfield Micro."],
    "gx-olight-osight-se": ["olightSe", "Olight lists the Osight SE with the RMSc footprint, which Springfield gives as its Springfield Micro."],
    "gx-vortex-def-ccw": ["at3Dccw", "AT3 Tactical (a retailer) lists the Defender-CCW with the RMSc footprint, which Springfield gives as its Springfield Micro; Vortex's own page names none."]
  };
  var sp = function (m) { var d = {}, w = {}; Object.keys(m).forEach(function (id) { d[id] = m[id][0]; w[id] = m[id][1]; }); return { d: d, w: w }; };
  var v = sp(vd), m = sp(md);
  Object.assign(GSX_FIT_SYS, {
    "spr-echelon-vis": {
      name: "Springfield Echelon Variable Interface System", maker: "Springfield Armory", mSrc: C, std: "footprint.spr-vis", cut: "rmr", cutSrc: C, slim: 0, cutName: "Variable Interface System",
      label: "Springfield Echelon: Variable Interface System; most optics mount directly, ACRO and Docter sights on Springfield's plate",
      cutTxt: "Springfield's Echelon slide has the Variable Interface System: movable pins in the slide locate the optic for a low, direct mount. Springfield's fitment chart lists the sights it takes directly (Trijicon's RMR and SRO, the Leupold DeltaPoint Pro, Shield's RMSc family, Holosun's 507C, 508T, 507K and EPS and others) and puts ACRO and Docter-footprint sights on Springfield's VIS plate ($29.99).",
      noteL: "'s Variable Interface System on the {g} locates most optics on its pins, straight on the slide. Only optics on Springfield's fitment chart, or with the footprint of one on it, are listed: ACRO and Docter sights sit on Springfield's VIS plate, fitted for you under Optic plate.",
      noteS: "Only optics on Springfield's fitment chart, or with the same footprint, are listed. Most mount direct; ACRO and Docter sights need Springfield's plate (Optic plate).",
      plateL: "ACRO and Docter-footprint sights need a larger footprint area than the slide's pins locate, so they sit on Springfield's VIS plate, sold in an ACRO or a Docter version. The one your optic needs is fitted for you.",
      needs: "The {o} has the {fp} footprint, which the {g}'s Variable Interface System takes only on Springfield's VIS plate made for it (see Optic plate).",
      fitted: "Springfield makes this VIS plate for the {o}'s {fp} footprint on the {g}.",
      dNote: "Springfield's Variable Interface System locates this optic on its pins: it mounts straight on, no plate needed.",
      direct: v.d, directWhy: v.w, plates: ["fit-spr-vis-acro", "fit-spr-vis-docter"]
    },
    "spr-micro": {
      name: "Springfield Micro optic cut", maker: "Springfield Armory", mSrc: "sprXdsOsp", std: "footprint.rmsc", cut: "rmsc", cutSrc: "sprXdsOsp", slim: 1, cutName: "Springfield Micro cut",
      label: "Springfield Hellcat OSP: Springfield Micro cut (HEX Wasp and Shield RMSc footprint)",
      cutTxt: "Springfield mills the {g} slide for its Springfield Micro footprint, the HEX Wasp's, which Springfield gives as the Shield RMSc / SMSc footprint: those sights mount straight on, with no plate. Holosun's K-footprint sights need an adapter plate on this cut.",
      noteL: " mills the {g} slide for the Springfield Micro footprint (HEX Wasp, Shield RMSc). Only optics with a documented fit are listed: RMSc sights mount straight on; Holosun K sights need an adapter plate, fitted for you under Optic plate.",
      noteS: "Only optics that fit the {g} are listed. RMSc sights mount direct; Holosun K sights need a plate (Optic plate).",
      plateL: "A plate sits in the slide's Springfield Micro cut and carries a Holosun K-footprint sight. Each card names the plate's maker and the optics it is made for; the one your optic needs is fitted for you.",
      needs: "The {o} has the {fp} footprint, not the Springfield Micro (Shield RMSc) one the {g} slide is cut for, so it sits on an adapter plate (see Optic plate).",
      fitted: "The {o} has the {fp} footprint and the {g} slide is cut for the Springfield Micro (Shield RMSc) footprint.",
      dNote: "Springfield mills this slide for its Springfield Micro footprint (HEX Wasp, Shield RMSc): this optic mounts straight on, no plate needed.",
      direct: m.d, directWhy: m.w, plates: ["fit-ch-sa-holok", "fit-hs-rmsc-k"]
    },
    "spr-xd-osp": {
      name: "Springfield XD OSP plates", maker: "Springfield Armory", mSrc: "sprXdPlate", std: "footprint.spr-xd-osp", cut: null, cutSrc: "sprXdPlate", slim: 0, cutName: "OSP cut",
      label: "Springfield XD-M Elite OSP: every optic sits on one of Springfield's four XD OSP plates",
      cutTxt: "Springfield's OSP slides (XD-M, XD-M Elite, XD Mod.2 and XD Mod.3) take the optic on an XD OSP mounting plate in place of the cover plate: Plate 1 for the Docter footprint, Plate 2 for Shield and DeltaPoint Pro sights, Plate 3 for Trijicon and Holosun, Plate 4 for Holosun's K series. Springfield names the sights it tested on each and says to go by a sight's footprint for the rest.",
      noteL: "'s OSP slide on the {g} takes every optic on one of its four XD OSP plates. Only optics one of those plates is made for are listed; the plate is fitted for you under Optic plate.",
      noteS: "Only optics with a Springfield XD OSP plate are listed. Every optic sits on a plate, fitted for you (Optic plate).",
      plateL: "Every optic sits on one of Springfield's four XD OSP plates, each for its own footprint; each card names the sights Springfield tested on it. The one your optic needs is fitted for you.",
      needs: "The {g}'s OSP cut takes an optic on the XD OSP plate made for its footprint; the {o} has the {fp} footprint (see Optic plate).",
      fitted: "Springfield makes this XD OSP plate for the {o}'s {fp} footprint.",
      direct: {}, directWhy: {}, plates: ["fit-spr-xd-p1", "fit-spr-xd-p2", "fit-spr-xd-p3", "fit-spr-xd-p4"]
    }
  });
})();
// ---- Heckler & Koch (12-19), each model read on its own HK page. VP9A1 F and K, VP9 Match: HK's optics-ready cut with a
// cover plate, in place of which the optic sits on one of HK's own plates (gsxFitHkPlates). CC9: HK's spec table gives
// its optics-ready slide the "RMSc / 407k footprint" and HK sells CC9s with the Vortex Defender-CCW fitted, so Shield
// RMSc and Holosun K-footprint sights mount directly (not the full-size EPS, Holosun's sight for larger slides).
(function () {
  var S = "hkCc9Spec", fp = " which HK lists for the {g}'s optics-ready slide.";
  var cd = {
    "gx-shield-rmsc": [S, "HK lists the {g}'s optics-ready footprint as RMSc / 407K; this is the Shield RMSc itself."],
    "gx-holo-407k": [S, "HK lists the {g}'s optics-ready footprint as RMSc / 407K, and a CC9 sold with the 407K fitted."],
    "gx-holo-507k": [S, "HK lists the {g}'s optics-ready footprint as RMSc / 407K; the 507K has the 407K's K footprint."],
    "po-eps": ["holoEpsCarry", "Holosun gives the EPS Carry the K footprint, the 407K's," + fp],
    "gx-holo-scs-carry": ["holoScsCarry", "Holosun gives the SCS Carry the K footprint, the 407K's," + fp],
    "gx-sig-r0-elite": ["sigR0e", "SIG lists the ROMEOZero Elite on the Shield RMSc footprint," + fp],
    "gx-sig-romeox-compact": ["sigRxc", "SIG: the ROMEO-X COMPACT is designed for all pistols using the Shield RMSc footprint," + fp],
    "gx-olight-osight-se": ["olightSe", "Olight lists the Osight SE with the RMSc footprint," + fp],
    "gx-vortex-def-ccw": ["hkCc9", "HK sells the {g} optics equipped, with the Vortex Defender-CCW fitted."]
  };
  var d = {}, w = {};
  Object.keys(cd).forEach(function (id) { d[id] = cd[id][0]; w[id] = cd[id][1]; });
  Object.assign(GSX_FIT_SYS, {
    "hk-vp9-or": {
      name: "HK VP9 optics-ready plates", maker: "Heckler & Koch", mSrc: "hkVp9a1F", std: "footprint.hk-vp9-or", cut: null, cutSrc: "hkVp9a1F", slim: 0, cutName: "optics-ready cut",
      label: "HK VP9 optics ready: every optic sits on one of HK's own plates",
      cutTxt: "HK's optics-ready VP9 slides (the VP9A1, the VP9 Match and the other OR models) have a machined optics cut with a cover plate. The optic sits on one of HK's steel plates in its place, each for a footprint: 02 for the Trijicon RMR and Holosun, 04 for the Leupold DeltaPoint, 05 for the Burris FastFire and Vortex Viper / Venom, 06 for the Aimpoint ACRO, 07 for the Shield RMSc, and plates for Holosun's K sights and its 509T. HK sells them separately.",
      noteL: "'s optics-ready slide on the {g} takes every optic on one of HK's own plates, in place of the cover plate. Only optics one of those plates is made for are listed; the plate is fitted for you under Optic plate.",
      noteS: "Only optics with an HK plate for the {g} are listed. Every optic sits on a plate, fitted for you (Optic plate).",
      plateL: "Every optic sits on one of HK's steel plates, each for its own footprint, sold separately. Plates 01 (Meopta, EOTech MRDS, Noblex) and 03 (C-More STS2) are not shown: none of their sights is in this catalog. The one your optic needs is fitted for you.",
      needs: "The {g}'s optics-ready cut takes an optic on the HK plate made for its footprint; the {o} has the {fp} footprint (see Optic plate).",
      fitted: "HK makes this plate for the {o}'s {fp} footprint on the {g}.",
      direct: {}, directWhy: {}, plates: ["fit-hk-vp9-p2", "fit-hk-vp9-p4", "fit-hk-vp9-p5", "fit-hk-vp9-p6", "fit-hk-vp9-p7", "fit-hk-vp9-k", "fit-hk-vp9-509"]
    },
    "hk-cc9": {
      name: "HK CC9 optic cut", maker: "Heckler & Koch", mSrc: S, std: "footprint.rmsc", cut: "rmsc", cutSrc: S, slim: 1, cutName: "optics-ready cut",
      label: "HK CC9: optics ready for Shield RMSc and Holosun K (407K) pattern sights",
      cutTxt: "HK's spec table gives the CC9's optics-ready slide the RMSc / 407K footprint: Shield RMSc and Holosun K-pattern sights mount straight on, with no plate. HK also sells the CC9 optics equipped, with a Vortex Defender-CCW fitted.",
      noteL: " cuts the {g} slide for the RMSc / 407K footprint. Only optics with a documented fit are listed; they mount straight on, no plate.",
      noteS: "Only optics with a documented fit for the {g}'s cut are listed. They mount straight on, no plate.",
      plateL: "", needs: "", fitted: "",
      dNote: "HK cuts this slide for the RMSc / 407K footprint: this optic mounts straight on, no plate needed.",
      direct: d, directWhy: w, plates: []
    }
  });
})();
// ---- FN (12-19), each model read on its own FN page. 509 MRD and Tactical models, 510 and 545: FN's Low-Profile Optics
// Mounting System, every optic on a plate (gsxFitFnPlates). Five-seveN MRD: FN's plate set (one card) and C&H's
// Five-seveN plates. Reflex MRD and Reflex XL MRD: FN's pages give the slide the Shield RMSc and Holosun 507K
// footprints, so those sights mount directly (not the full-size EPS, Holosun's sight for larger slides).
(function () {
  var R = "fnReflMrd", fp = ", a footprint FN names for the {g}'s optics-ready slide.";
  var own = function (t) { return "FN's Reflex MRD and Reflex XL MRD pages: the optics-ready slide takes micro red dots with the Shield RMSc or Holosun 507K footprint" + t; };
  var cd = {
    "gx-shield-rmsc": [R, own("; this is the Shield RMSc itself.")],
    "gx-holo-507k": [R, own("; this is the 507K itself.")],
    "gx-holo-407k": [R, own("; the 407K has the 507K's K footprint.")],
    "po-eps": ["holoEpsCarry", "Holosun gives the EPS Carry the K footprint, the 507K's" + fp],
    "gx-holo-scs-carry": ["holoScsCarry", "Holosun gives the SCS Carry the K footprint, the 507K's" + fp],
    "gx-sig-r0-elite": ["sigR0e", "SIG lists the ROMEOZero Elite on the Shield RMSc footprint" + fp],
    "gx-sig-romeox-compact": ["sigRxc", "SIG: the ROMEO-X COMPACT is designed for all pistols using the Shield RMSc footprint" + fp],
    "gx-olight-osight-se": ["olightSe", "Olight lists the Osight SE with the RMSc footprint" + fp],
    "gx-vortex-def-ccw": ["at3Dccw", "AT3 Tactical (a retailer) lists the Defender-CCW with the RMSc footprint" + fp + " Vortex's own page names none."]
  };
  var d = {}, w = {};
  Object.keys(cd).forEach(function (id) { d[id] = cd[id][0]; w[id] = cd[id][1]; });
  var needs = "The {g}'s MRD cut takes an optic on a plate made for its footprint; the {o} has the {fp} footprint (see Optic plate).";
  var noteS = "Only optics with a plate for the {g} are listed. Every optic sits on a plate, fitted for you (Optic plate).";
  Object.assign(GSX_FIT_SYS, {
    "fn-lpoms": {
      name: "FN Low-Profile Optics Mounting System", maker: "FN", mSrc: "fnGuide", std: "footprint.fn-lpoms", cut: null, cutSrc: "fnGuide", slim: 0, cutName: "MRD cut",
      label: "FN Low-Profile Optics Mounting System: every optic on an FN plate or one made for it",
      cutTxt: "FN's MRD and Tactical slides (509, 510 and 545) have FN's Low-Profile Optics Mounting System: a cut that takes the optic on a plate. FN's four MRD plates come with the pistol, each with its insert and screws: 501 for the Leupold DeltaPoint Pro (501 is also the slide cap), 502 for the Trijicon RMR, 503 for Docter, Vortex Venom and Viper and Burris sights, and 504 for the Vortex Razor and C-More STS2. FN's ACRO mount (520) sits on plate 501 and is sold separately; Holosun and C&H make plates for the sights FN's plates do not take.",
      noteL: "'s Low-Profile Optics Mounting System on the {g} takes every optic on a plate: one of FN's own, which come with the pistol, or one made for the optic's footprint. Only optics with such a plate are listed; the plate is fitted for you under Optic plate.",
      noteS: noteS,
      plateL: "FN's plates 501, 502 and 503 come with the pistol; plate 504 (Vortex Razor, C-More STS2) is not shown, since neither sight is in this catalog. FN's ACRO mount (520) and Holosun's and C&H's plates are sold separately. The one your optic needs is fitted for you.",
      needs: needs,
      fitted: "This plate is made for the {o}'s {fp} footprint on the {g}.",
      direct: {}, directWhy: {},
      plates: ["fit-fn-501", "fit-fn-502", "fit-fn-503", "fit-fn-520", "fit-hs-fn509-k", "fit-hs-fn509t-509", "fit-ch-fn-rsh", "fit-ch-fn-dpp", "fit-ch-fn-k", "fit-ch-fn-eps",
        "fit-ch-fn-509", "fit-ch-fn-acro", "fit-ch-fn-mps"]
    },
    "fn-57-mrd": {
      name: "FN Five-seveN MRD plates", maker: "FN", mSrc: "fn57News", std: "footprint.fn-57-mrd", cut: null, cutSrc: "fn57News", slim: 0, cutName: "MRD cut",
      label: "FN Five-seveN MRD: every optic on one of FN's plates (in the box) or one made for it",
      cutTxt: "FN mills the Five-seveN MRD's slide to take most micro red dots on a series of plates that match the optic to the slide; the plates, their screws and a cover come with the pistol. FN names the Leupold DeltaPoint Pro, Trijicon RMR, Vortex, Burris FastFire series and Docter sights, without saying which plate takes which. C&H makes Five-seveN plates for other sights.",
      noteL: " packs a set of plates with the {g}, and every optic sits on one of them or on a plate made for it. Only optics with such a plate are listed; the plate is fitted for you under Optic plate.",
      noteS: noteS,
      plateL: "FN's own plates come with the pistol; FN names the sights they take but not which plate takes which, so they are one card. C&H's plates are sold separately. The one your optic needs is fitted for you.",
      needs: needs,
      fitted: "This plate is made for the {o}'s {fp} footprint on the {g}.",
      direct: {}, directWhy: {},
      plates: ["fit-fn-57-set", "fit-ch-57-k", "fit-ch-57-eps", "fit-ch-57-dpp", "fit-ch-57-acro", "fit-ch-57-509"]
    },
    "fn-reflex": {
      name: "FN Reflex MRD optic cut", maker: "FN", mSrc: R, std: "footprint.rmsc", cut: "rmsc", cutSrc: R, slim: 1, cutName: "optics-ready cut",
      label: "FN Reflex MRD: optics ready for Shield RMSc and Holosun 507K pattern sights",
      cutTxt: "FN's Reflex MRD and Reflex XL MRD slides take micro red dots with the Shield RMSc or Holosun 507K footprint: they mount straight on, with no plate.",
      noteL: " cuts the {g} slide for Shield RMSc and Holosun 507K pattern sights. Only optics with a documented fit are listed; they mount straight on, no plate.",
      noteS: "Only optics with a documented fit for the {g}'s cut are listed. They mount straight on, no plate.",
      plateL: "", needs: "", fitted: "",
      dNote: "FN cuts this slide for Shield RMSc and Holosun 507K pattern sights: this optic mounts straight on, no plate needed.",
      direct: d, directWhy: w, plates: []
    }
  });
})();
// ---- Walther (12-19). PDP: every optic on a plate for Walther's second-generation cut (gsxFitWaltherPlates). WMP:
// Walther's polymer plates in the box (RMR, Shield, Docter) and C&H's WMP plates.
(function () {
  var needs = "The {g}'s optics-ready cut takes an optic on a plate made for its footprint; the {o} has the {fp} footprint (see Optic plate).";
  var noteS = "Only optics with a plate for the {g} are listed. Every optic sits on a plate, fitted for you (Optic plate).";
  Object.assign(GSX_FIT_SYS, {
    "wal-pdp2": {
      name: "Walther PDP optic plate system (second generation)", maker: "Walther", mSrc: "walGen2", std: "footprint.wal-pdp2", cut: null, cutSrc: "walGen2", slim: 0, cutName: "optics-ready cut",
      label: "Walther PDP optics ready: every optic on a plate made for the second-generation cut",
      cutTxt: "Walther's PDP slides are optics ready: the optic sits on a plate in the slide's cut. PDPs made from 2022 on have Walther's second-generation cut, with a longer channel and a lug; plates for the first-generation cut (2021 and 2022) do not fit it and are not shown. Walther sells aluminium plates for the Trijicon RMR, Leupold DeltaPoint Pro, Aimpoint ACRO and Holosun 509T footprints, a Docter plate and ZR Tactical's K-Series plate; C&H and SIG make plates for other sights. No plate comes in the box, but reviewers found a card for one free Walther plate of the owner's choice.",
      noteL: "'s optics-ready slide on the {g} takes every optic on a plate made for its second-generation cut. Only optics with such a plate are listed; the plate is fitted for you under Optic plate.",
      noteS: noteS,
      plateL: "No plate comes in the box; Walther has offered one free plate of the owner's choice with a new PDP. Walther's own plates come first, then ZR Tactical's K-Series plate (sold by Walther), C&H's and SIG's. Plates for the first-generation cut are not shown. The one your optic needs is fitted for you.",
      needs: needs,
      fitted: "This plate is made for the {o}'s {fp} footprint on the {g}.",
      direct: {}, directWhy: {},
      plates: ["fit-wal-pdp-rmr", "fit-wal-pdp-dpp", "fit-wal-pdp-acro", "fit-wal-pdp-509", "fit-wal-pdp-docter", "fit-wal-pdp-k", "fit-ch-wal-rsh", "fit-ch-wal-k",
        "fit-ch-wal-eps", "fit-ch-wal-dpp", "fit-ch-wal-venom", "fit-ch-wal-dst", "fit-ch-wal-acro", "fit-ch-wal-mps", "fit-ch-wal-509", "fit-sig-wal-rxp"]
    },
    "wal-wmp": {
      name: "Walther WMP optic cut", maker: "Walther", mSrc: "arWmp", std: "footprint.wal-wmp", cut: null, cutSrc: "arWmp", slim: 0, cutName: "optics-ready cut",
      label: "Walther WMP optics ready: Walther's plates in the box, or one made for the optic",
      cutTxt: "The WMP's slide has an optics cut, closed by a steel cover plate. Walther packs polymer mounting plates with it for the Trijicon RMR, Shield RMSc and Docter footprints, with their screws (The Firearm Blog found a Vortex Venom plate in the case too). C&H makes WMP plates for other sights, sold separately.",
      noteL: " packs plates with the {g}, and every optic sits on one of them or on a plate made for it. Only optics with such a plate are listed; the plate is fitted for you under Optic plate.",
      noteS: noteS,
      plateL: "Walther's polymer plates for the RMR, Shield and Docter footprints come with the pistol; C&H's plates are sold separately. The one your optic needs is fitted for you.",
      needs: needs,
      fitted: "This plate is made for the {o}'s {fp} footprint on the {g}.",
      direct: {}, directWhy: {},
      plates: ["fit-wal-wmp-rmr", "fit-wal-wmp-shield", "fit-wal-wmp-docter", "fit-ch-wmp-k", "fit-ch-wmp-rsh", "fit-ch-wmp-acro"]
    }
  });
})();
// ---- Beretta (12-19). APX A1: every optic on one of Beretta's plate kits (gsxFitBerettaPlates). APX A1 Carry: a slim
// slide with its own cut and Beretta's steel plates.
(function () {
  var needs = "The {g}'s optic-ready cut takes an optic on one of Beretta's plates; the {o} has the {fp} footprint (see Optic plate).";
  var noteS = "Only optics with a Beretta plate for the {g} are listed. Every optic sits on a plate, fitted for you (Optic plate).";
  Object.assign(GSX_FIT_SYS, {
    "ber-apx-a1": {
      name: "Beretta APX A1 optic plate kits", maker: "Beretta", mSrc: "berFs", std: "footprint.ber-apx-a1", cut: null, cutSrc: "berFs", slim: 0, cutName: "optic-ready cut",
      label: "Beretta APX A1 optic ready: every optic on one of Beretta's plate kits",
      cutTxt: "Beretta mills the APX A1's slide for red dots, closed by a blank cover. Beretta sells plate kits for the Trijicon, Aimpoint, Burris & Docter and C-More patterns, each a base and its optic screws; the base goes on with the cover's screws. Its Leupold kit is no longer in Beretta's shop. Plates are sold separately. The Compact Tactical and Full Size Tactical take the same plates.",
      noteL: "'s optic-ready slide on the {g} takes every optic on one of Beretta's plate kits. Only optics with such a plate are listed; the plate is fitted for you under Optic plate.",
      noteS: noteS,
      plateL: "No plate comes in the box; Beretta's kits are sold separately. The C-More kit is not shown (no C-More sight is in this catalog), and the Leupold kit is no longer sold by Beretta. The one your optic needs is fitted for you.",
      needs: needs,
      fitted: "This Beretta kit is made for the {o}'s {fp} pattern on the {g}.",
      direct: {}, directWhy: {},
      plates: ["fit-ber-apx-trij", "fit-ber-apx-aim", "fit-ber-apx-doc", "fit-ber-apx-leu"]
    },
    "ber-apx-carry": {
      name: "Beretta APX A1 Carry optic cut", maker: "Beretta", mSrc: "berCarry", std: "footprint.ber-apx-carry", cut: null, cutSrc: "berCarry", slim: 1, cutName: "optic-ready cut",
      label: "Beretta APX A1 Carry optic ready: Holosun K, Shield and Burris / Docter sights on Beretta's plates",
      cutTxt: "Beretta: the APX A1 Carry's slide is red dot optic ready and takes Beretta's plates for Burris, C-More, Shield and Holosun K Series sights, sold separately. A filler plate closes the cut, and the rear sight sits in it: with an optic on, the rear sight comes off with the filler, so the iron sights do not co-witness. Beretta has offered one free plate when the warranty is registered.",
      noteL: "'s optic-ready slide on the {g} takes every optic on one of Beretta's Carry plates. Only optics with such a plate are listed; the plate is fitted for you under Optic plate.",
      noteS: noteS,
      plateL: "No plate comes in the box (a filler plate carrying the rear sight closes the cut); Beretta's steel plates are sold separately, one free at warranty registration. The C-More plate is not shown (no C-More sight is in this catalog). The one your optic needs is fitted for you.",
      needs: needs,
      fitted: "This Beretta plate is made for the {o}'s {fp} pattern on the {g}.",
      direct: {}, directWhy: {}, rearOnCover: 1,
      plates: ["fit-ber-carry-k", "fit-ber-carry-shield", "fit-ber-carry-doc"]
    }
  });
})();
// ---- Canik (12-19). TP9 SFx and Elite Combat: Canik's numbered plates; SFx Rival and Rival-S: Canik's Rival plates
// (on both, the rear sight sits on the filler plate an optic plate replaces); METE SFx and SFT: the interfaces in the
// case; METE MC9: a direct Shield RMSc cut (American Rifleman); TP9 Elite SC: Canik's plate in the box.
(function () {
  var A = "arMc9", fpM = ", the footprint American Rifleman gives the {g}'s optic slot.";
  var cd = {
    "gx-shield-rmsc": [A, "American Rifleman: the METE MC9's optic slot is sized for Shield RMSc-footprint micro red dots; this is the Shield RMSc itself."],
    "gx-sig-r0-elite": ["sigR0e", "SIG lists the ROMEOZero Elite on the Shield RMSc footprint" + fpM],
    "gx-sig-romeox-compact": ["sigRxc", "SIG: the ROMEO-X COMPACT is designed for all pistols using the Shield RMSc footprint" + fpM],
    "gx-olight-osight-se": ["olightSe", "Olight lists the Osight SE with the RMSc footprint" + fpM],
    "gx-vortex-def-ccw": ["at3Dccw", "AT3 Tactical (a retailer) lists the Defender-CCW with the RMSc footprint" + fpM + " Vortex's own page names none."]
  };
  var d = {}, w = {};
  Object.keys(cd).forEach(function (id) { d[id] = cd[id][0]; w[id] = cd[id][1]; });
  var needs = "The {g}'s optics-ready slide takes an optic on one of Canik's plates; the {o} has the {fp} footprint (see Optic plate).";
  var noteS = "Only optics with a Canik plate for the {g} are listed. Every optic sits on a plate, fitted for you (Optic plate).";
  Object.assign(GSX_FIT_SYS, {
    "cnk-tp9": {
      name: "Canik TP9 optic interface plates", maker: "Canik", mSrc: "cnkTp9Sfx", std: "footprint.cnk-tp9", cut: null, cutSrc: "cnkTp9Sfx", slim: 0, cutName: "optics-ready slide",
      label: "Canik TP9 SFx and Elite Combat optics ready: every optic on one of Canik's numbered interface plates",
      cutTxt: "Canik's TP9 SFx and TP9 Elite Combat take an optic on one of Canik's numbered interface plates, in place of the slide's filler plate. The rear sight sits on that filler plate (Canik: a red dot or the iron sights, not both), so it comes off with it; plate #5 has a rear sight of its own. Canik's TP9 SFx page says the pistol comes with one adapter plate and that its optic footprint changed to the RMR after serial 26BC00001; reviewers of earlier pistols found four numbered plates in the box, and Canik says four bases come with the Elite Combat.",
      noteL: "'s optics-ready slide on the {g} takes every optic on one of Canik's numbered interface plates. Only optics with such a plate are listed; the plate is fitted for you under Optic plate.",
      noteS: noteS,
      plateL: "Canik does not say which plates come in the box (one with the TP9 SFx, four with the Elite Combat), so each shows its price. Plate #3 (C-More) is not shown, since no C-More sight is in this catalog. With an optic on, the rear sight leaves with the filler plate unless the plate has its own (#5). The one your optic needs is fitted for you.",
      needs: needs,
      fitted: "This Canik plate is made for the {o}'s {fp} pattern on the {g}.",
      direct: {}, directWhy: {}, rearOnCover: 1,
      plates: ["fit-cnk-tp9-1", "fit-cnk-tp9-2", "fit-cnk-tp9-4", "fit-cnk-tp9-5"]
    },
    "cnk-rival": {
      name: "Canik Rival optic plate system", maker: "Canik", mSrc: "cnkRival", std: "footprint.cnk-rival", cut: null, cutSrc: "cnkRival", slim: 0, cutName: "optic plate system",
      label: "Canik SFx Rival and Rival-S optic plate system: every optic on one of Canik's Rival plates",
      cutTxt: "Canik's SFx Rival and Rival-S have an optic plate system: the optic goes on one of Canik's Rival plates, in place of the filler plate that carries the rear sight, so with an optic on the rear sight comes off unless the plate has its own (R4C). Canik packs three optic interfaces in the case without naming them (American Rifleman found five with a Rival-S). Canik's Rival page names the Shield RMSc, Trijicon RMR, DeltaPoint Pro and Vortex Venom.",
      noteL: "'s optic plate system on the {g} takes every optic on one of Canik's Rival plates. Only optics with such a plate are listed; the plate is fitted for you under Optic plate.",
      noteS: noteS,
      plateL: "Canik packs three interfaces in the case without naming them, so each plate shows its price. R1 (Docter) and R5 (ACRO) are listed for the SFx Rival only. Not shown: R3 (C-More, no such sight in this catalog), R6 (Canik does not say what it takes), and a DeltaPoint Pro plate: Canik's Rival page names the DeltaPoint Pro, but no Canik Rival plate on file is made for it. The one your optic needs is fitted for you.",
      needs: needs,
      fitted: "This Canik plate is made for the {o}'s {fp} pattern on the {g}.",
      direct: {}, directWhy: {}, rearOnCover: 1,
      plates: ["fit-cnk-r1", "fit-cnk-r2", "fit-cnk-r4", "fit-cnk-r4c", "fit-cnk-r5"]
    },
    "cnk-mete": {
      name: "Canik METE optics-ready cut", maker: "Canik", mSrc: "cnkMeteSfx", std: "footprint.cnk-mete", cut: null, cutSrc: "cnkMeteSfx", slim: 0, cutName: "optics-ready cut",
      label: "Canik METE SFx and SFT optics ready: Shield RMSc and (on newer pistols) Trijicon RMR pattern sights",
      cutTxt: "Canik cuts the METE SFx and SFT slides for co-witnessing optics, with optic interfaces in the case (three, unnamed). Pistols after serial 26BY00001 (SFx) or 25CC08376 (SFT) have an RMR and RMS/RMSc footprint; earlier ones an RMRcc and RMS/RMSc footprint, so they take the smaller RMRcc rather than the RMR. Reviewers of earlier pistols found the RMRcc going straight on and the Shield pattern on plates from the box. The rear sight stays on the slide.",
      noteL: "'s {g} slide is cut for Shield RMSc and (on newer pistols) Trijicon RMR pattern sights, with optic interfaces in the case. Only optics with a documented fit are listed; the interfaces are fitted for you under Optic plate.",
      noteS: "Only optics with a documented fit for the {g}'s cut are listed. Each goes on with the interfaces in the case (Optic plate).",
      plateL: "Canik packs three optic interfaces in the case without saying which takes which, so they are one card. Holosun K-pattern sights need an adapter that does not come with the pistol and are not listed. The card is fitted for you.",
      needs: "The {g}'s optics-ready cut takes the {o} ({fp} footprint) with Canik's interfaces from the case (see Optic plate).",
      fitted: "Canik's METE interfaces take the {o}'s {fp} pattern on the {g}.",
      direct: {}, directWhy: {},
      plates: ["fit-cnk-mete-set"]
    },
    "cnk-mc9": {
      name: "Canik METE MC9 optic cut", maker: "Canik", mSrc: "cnkMc9", std: "footprint.rmsc", cut: "rmsc", cutSrc: A, slim: 0, cutName: "optic-ready cut",
      label: "Canik METE MC9 optic ready: Shield RMSc pattern sights mount straight on",
      cutTxt: "Canik calls the METE MC9's slide optic ready. American Rifleman: the slot is sized for Shield RMSc-footprint micro red dots, no mounting plate is needed, and the filler plate's screws hold the optic; Recoil gives the footprint as the RMS-C (the SIG ROMEOZero's). The rear sight sits behind the optic slot, so the irons co-witness.",
      noteL: "'s {g} slide is optic ready, and American Rifleman found its slot sized for the Shield RMSc footprint. Only optics with a documented fit are listed: RMSc sights mount straight on, and the EPS Carry and SCS Carry sit on the plate Holosun packs with them (Optic plate).",
      noteS: "Only optics that fit the {g} are listed. RMSc sights mount direct; the EPS Carry and SCS Carry sit on their own plate (Optic plate).",
      plateL: "Holosun packs an RMSc-to-K plate with the EPS Carry and SCS Carry, so they sit in the MC9's RMSc slot; it is fitted for you. Other Holosun K sights (407K, 507K) come without one and are not listed.",
      needs: "The {o} has the {fp} footprint, not the Shield RMSc the slot is cut for, so it sits on the plate Holosun packs with it (see Optic plate).",
      fitted: "The {o} has the {fp} footprint and the {g} slot is cut for the Shield RMSc.",
      dNote: "The METE MC9's slot is cut for the Shield RMSc footprint: this optic mounts straight on, no plate needed.",
      direct: d, directWhy: w, plates: ["fit-hs-rmsc-k"]
    },
    "cnk-elite-sc": {
      name: "Canik TP9 Elite SC optic plate", maker: "Canik", mSrc: "cnkEliteSc", std: "footprint.cnk-elite-sc", cut: null, cutSrc: "cnkEliteSc", slim: 0, cutName: "optic-ready slide",
      label: "Canik TP9 Elite SC optic ready: Shield RMSc pattern sights on Canik's plate (in the box)",
      cutTxt: "Canik makes the TP9 Elite SC optic ready for the Shield RMSc and its own ONYXc and PHANTOMc. American Rifleman found one plate in the box, for the Shield RMS; the rear sight stays on the slide.",
      noteL: "'s optic-ready slide on the {g} takes Shield RMSc-pattern sights on the plate that comes with the pistol. Only optics with a documented fit are listed; the plate is fitted for you under Optic plate.",
      noteS: noteS,
      plateL: "Canik's plate comes with the pistol. It is fitted for you.",
      needs: needs,
      fitted: "Canik's plate is made for the {o}'s {fp} pattern on the {g}.",
      direct: {}, directWhy: {},
      plates: ["fit-cnk-elite-sc"]
    }
  });
})();
// ---- Shadow Systems (12-19): the MR920, DR920 and XR920's multi-footprint cut takes most optics straight on, held by the
// spacers and screws in the box (Shadow Systems lists the optics it tested; footprint mates by their makers); its EPS / K
// spacer kit, sold separately, takes Holosun's EPS, EPS Carry and K-Series sights; C&H's plate takes the 509T. Kimber
// R7 Mako: a Shield RMSc cut. Kel-Tec PMR30: Kel-Tec's own mounts on the slide (the P17 has no optic cut).
(function () {
  var T = "ssTested", tested = function (n) { return "Shadow Systems lists the " + n + " among the optics tested on its plate-free 920 cut."; };
  var rmscT = ", which Shadow Systems' cut takes (Shield RMSc tested).", dppT = ", which Shadow Systems' cut takes (DeltaPoint Pro tested).";
  var spacer = "Shadow Systems' EPS / K spacer kit (Spacer D, SGK-EPS, $7.99, sold separately, two screws included) is made for Holosun EPS, EPS Carry and K-Series sights on any MR, DR or XR";
  var cs = {
    "po-rmr": [T, tested("Trijicon RMR")],
    "gx-trij-sro": [T, tested("Trijicon SRO")],
    "po-507c": [T, tested("Holosun 507C")],
    "gx-holo-407c": [T, tested("Holosun 407C")],
    "gx-holo-508t": [T, tested("Holosun 508T")],
    "gx-swampfox-kingslayer": [T, tested("Swampfox Kingslayer")],
    "po-rcr": ["chCzRshSt", "C&H's RMR-pattern plates carry the RCR with the RMR and SRO, and Shadow Systems' cut takes the RMR straight on (its spacers are made for it)."],
    "gx-leu-dpp": [T, tested("Leupold DeltaPoint Pro")],
    "gx-sig-romeo1pro": [T, "Shadow Systems lists SIG's ROMEO1PRO among the optics tested on its plate-free 920 cut, noting a change to one of its spacers where hard use is expected."],
    "gx-vortex-def-st": ["swFit", "S&W's fitment guide puts the Vortex Defender-ST on the DeltaPoint Pro footprint" + dppT],
    "gx-sig-romeox-pro": ["sigRxp", "SIG: the ROMEO-X PRO is designed for optic-ready pistols with the DeltaPoint Pro footprint" + dppT],
    "gx-shield-rmsc": [T, tested("Shield RMSc")],
    "gx-sig-r0-elite": ["sigR0e", "SIG lists the ROMEOZero Elite on the Shield RMSc footprint" + rmscT],
    "gx-sig-romeox-compact": ["sigRxc", "SIG: the ROMEO-X COMPACT is designed for all pistols using the Shield RMSc footprint" + rmscT],
    "gx-olight-osight-se": ["olightSe", "Olight lists the Osight SE with the RMSc footprint" + rmscT],
    "gx-vortex-def-ccw": ["at3Dccw", "AT3 Tactical (a retailer) lists the Defender-CCW with the RMSc footprint" + rmscT + " Vortex's own page names none."],
    "gx-vortex-venom": ["chPdpVen", "Shadow Systems tested the Vortex Viper on its cut and packs a spacer for it; C&H makes one plate for the Viper and the open Venom, which share a footprint."],
    "gx-holo-407k": ["ssSpacer", spacer + "; the 407K is a K-Series sight."],
    "gx-holo-507k": ["ssSpacer", spacer + "; the 507K is a K-Series sight."],
    "po-eps": ["ssSpacer", spacer + "; this is the EPS Carry."],
    "gx-holo-eps": ["ssSpacer", spacer + "; this is the full-size EPS."],
    "gx-holo-scs-carry": ["holoScsCarry", "Holosun gives the SCS Carry the K footprint, and " + spacer + "."]
  };
  var sd = {}, sw = {};
  Object.keys(cs).forEach(function (id) { sd[id] = cs[id][0]; sw[id] = cs[id][1]; });
  var M = "olMako", mk = ", the pattern the R7 Mako's slide is cut for (Gun Digest, Outdoor Life).";
  var cm = {
    "gx-shield-rmsc": [M, "Outdoor Life: any sight with a Shield-pattern RMSc footprint fits the R7 Mako; this is the Shield RMSc itself."],
    "gx-sig-r0-elite": ["sigR0e", "SIG lists the ROMEOZero Elite on the Shield RMSc footprint" + mk],
    "gx-sig-romeox-compact": ["sigRxc", "SIG: the ROMEO-X COMPACT is designed for all pistols using the Shield RMSc footprint" + mk],
    "gx-olight-osight-se": ["olightSe", "Olight lists the Osight SE with the RMSc footprint" + mk],
    "gx-vortex-def-ccw": ["at3Dccw", "AT3 Tactical (a retailer) lists the Defender-CCW with the RMSc footprint" + mk + " Vortex's own page names none."]
  };
  var md = {}, mw = {};
  Object.keys(cm).forEach(function (id) { md[id] = cm[id][0]; mw[id] = cm[id][1]; });
  Object.assign(GSX_FIT_SYS, {
    "ss-mips": {
      name: "Shadow Systems multi-footprint optic cut", maker: "Shadow Systems", mSrc: T, std: "footprint.ss-mips", cut: null, cutSrc: T, slim: 0, cutName: "optic cut",
      label: "Shadow Systems optic ready: most optics mount straight on the multi-footprint cut, no plates",
      cutTxt: "Shadow Systems' MR920, DR920 and XR920 slides have its patented multi-footprint optic cut: most optics mount straight on, with no plate, held by the spacers and screws in the box. Shadow Systems lists the optics it tested (Holosun 407C, 507C and 508T, Leupold DeltaPoint Pro, Shield RMSc, SIG ROMEO1PRO, Swampfox Kingslayer, Trijicon RMR and SRO, Vortex Viper and others) and sells a spacer kit for Holosun EPS, EPS Carry and K-Series sights. C&H makes a steel plate for the Holosun 509T.",
      noteL: "'s multi-footprint optic cut on the {g} takes most optics straight on, with no plate. Only optics with a documented fit are listed; the Holosun 509T sits on C&H's plate, fitted for you under Optic plate.",
      noteS: "Only optics with a documented fit for the {g}'s cut are listed. Most mount straight on; the 509T needs a plate (Optic plate).",
      plateL: "Shadow Systems' cut needs no plate for the other optics listed; C&H's steel plate carries the Holosun 509T and is fitted for you.",
      needs: "The {g}'s cut takes the {o} ({fp} footprint) on C&H's plate (see Optic plate).",
      fitted: "C&H's plate is made for the {o}'s {fp} pattern on the {g}.",
      dNote: "Shadow Systems' multi-footprint cut takes this optic straight on: no plate needed.",
      direct: sd, directWhy: sw,
      plates: ["fit-ch-ss-509t"]
    },
    "kim-r7": {
      name: "Kimber R7 Mako optic cut", maker: "Kimber", mSrc: "gdMako", std: "footprint.rmsc", cut: "rmsc", cutSrc: "gdMako", slim: 1, cutName: "RMSc cut",
      label: "Kimber R7 Mako optics ready: cut for the Shield RMSc footprint",
      cutTxt: "Kimber sells the R7 Mako optics ready (OR, with a cover plate) or with a Crimson Trace CTS-1500 fitted (OI). Reviewers give the slide cut the Shield RMSc pattern, low enough for the night sights to co-witness. Kimber's own documents disagree on the barrel and magazines, so reviews are used.",
      noteL: " sells the {g} optics ready, cut for the Shield RMSc pattern (Gun Digest, Outdoor Life). Only optics with a documented fit are listed: RMSc sights mount straight on; Holosun K sights sit on a plate, fitted for you under Optic plate.",
      noteS: "Only optics that fit the {g} are listed. RMSc sights mount direct; K sights need a plate (Optic plate).",
      plateL: "A plate sits in the R7 Mako's RMSc cut and carries a Holosun K sight: C&H's (sold separately) for the 407K and 507K, or Holosun's own, in the EPS Carry and SCS Carry box. The one your optic needs is fitted for you.",
      needs: "The {o} has the {fp} footprint, not the Shield RMSc the slide is cut for, so it sits on an adapter plate (see Optic plate).",
      fitted: "The {o} has the {fp} footprint and the {g} slide is cut for the Shield RMSc.",
      dNote: "The R7 Mako's slide is cut for the Shield RMSc pattern: this optic mounts straight on, no plate needed.",
      direct: md, directWhy: mw,
      plates: ["fit-hs-rmsc-k", "fit-ch-mako-k"]
    },
    "kt-pmr30": {
      name: "Kel-Tec PMR30 red dot mounts", maker: "Kel-Tec", mSrc: "arPmr", std: "footprint.kt-pmr30", cut: null, cutSrc: "arPmr", slim: 0, cutName: "optics-ready slide",
      label: "Kel-Tec PMR30: Docter and Burris FastFire sights on Kel-Tec's own mounts",
      cutTxt: "American Rifleman calls the PMR30's slide optics ready. Kel-Tec makes two anodized aluminium red dot mounts for it: one for Docter-pattern sights (M3 screws), one for Burris FastFire-pattern sights (#6-48 screws). The added weight can keep the slide from cycling fully with lighter ammunition. Shooting Illustrated: the slide is drilled and tapped for a small red dot just forward of the rear sight, which is moulded into the polymer cover. Kel-Tec's PMR30 page could not be read, so the mounts are from a retailer's pages.",
      noteL: " makes two red dot mounts for the {g}'s slide. Only optics with a documented fit are listed; the mount is fitted for you under Optic plate.",
      noteS: "Only optics with a Kel-Tec mount for the {g} are listed. Every optic sits on a mount, fitted for you (Optic plate).",
      plateL: "Kel-Tec's two mounts are sold separately. The one your optic needs is fitted for you.",
      needs: "The {g}'s slide takes the {o} on Kel-Tec's mount for its pattern (see Optic plate).",
      fitted: "Kel-Tec's mount is made for the {o}'s pattern on the {g}.",
      direct: {}, directWhy: {},
      plates: ["fit-kt-pmr-dr", "fit-kt-pmr-bur"]
    }
  });
})();
// ---- The last striker pistols (12-19). Shadow Systems CR920: an optic-ready cut that takes compatible micro red dots
// straight on, with a spacer from the box. Shadow Systems makes its CR920 spacers for Holosun, Shield and Swampfox optics
// and says to check the fit of others; a retailer's guide gives the cut as a modified RMSc footprint and mounts the
// 407K, 507K and EPS Carry straight on with the spacer. So: those three, the SCS Carry (Holosun packs it with the EPS
// Carry's plate) and the Shield RMSc; other RMSc-footprint sights are left off. C&H's CR920 plates are left out (C&H
// does not say why a plate is needed on a cut that takes those sights straight on). IWI Masada: every optic on one of
// IWI's plates from the box or a C&H plate (gsxFitRestPlates).
(function () {
  var crT = "Freedom Gorilla (a retailer): the CR920's modified RMSc-footprint cut takes the 407K, 507K and EPS Carry straight on, with the spacer that comes with the pistol";
  var hs = "; Shadow Systems makes its CR920 spacers for Holosun optics.";
  var cc = {
    "gx-holo-407k": ["fgCr", crT + hs],
    "gx-holo-507k": ["fgCr", crT + hs],
    "po-eps": ["fgCr", crT + "; this is the EPS Carry."],
    "gx-holo-scs-carry": ["holoScsCarry", "Holosun packs the SCS Carry with the same RMSc-to-K plate as the EPS Carry, which the CR920's cut takes straight on (Freedom Gorilla), and Shadow Systems makes its CR920 spacers for Holosun optics."],
    "gx-shield-rmsc": ["ssCrSp", "Shadow Systems makes its CR920 spacers for Holosun, Shield and Swampfox optics, and the cut is a modified RMSc footprint (Freedom Gorilla); this is the Shield RMSc."]
  };
  var cd = {}, cw = {};
  Object.keys(cc).forEach(function (id) { cd[id] = cc[id][0]; cw[id] = cc[id][1]; });
  Object.assign(GSX_FIT_SYS, {
    "ss-cr920": {
      name: "Shadow Systems CR920 optic cut", maker: "Shadow Systems", mSrc: "ssCr", std: "footprint.ss-cr920", cut: null, cutSrc: "ssCr", slim: 1, cutName: "optic cut",
      label: "Shadow Systems CR920 optic ready: Holosun K, EPS Carry and Shield sights mount straight on, no plates",
      cutTxt: "Shadow Systems' CR920 is optic ready: compatible micro red dots mount straight on the slide, with no plate, on a spacer from the box. Shadow Systems makes its CR920 spacers for Holosun, Shield and Swampfox optics and says to check the fit of any other; Freedom Gorilla (a retailer) gives the cut as a modified RMSc footprint that takes the Holosun 407K, 507K and EPS Carry straight on. Sights Shadow Systems does not name are left off. The CR920X, not in this catalog, has the larger 920 multi-footprint cut.",
      noteL: "'s optic-ready {g} takes Holosun's 407K, 507K, EPS Carry and SCS Carry and the Shield RMSc straight on, with no plate. Only optics with a documented fit are listed.",
      noteS: "Only optics with a documented fit for the {g}'s cut are listed. Each mounts straight on, no plate.",
      plateL: "The CR920's cut needs no plate for the optics listed.", needs: "", fitted: "",
      dNote: "The CR920's optic cut takes this optic straight on, on a Shadow Systems spacer: no plate needed.",
      direct: cd, directWhy: cw, plates: []
    },
    "iwi-masada": {
      name: "IWI Masada optics-ready cut", maker: "IWI", mSrc: "iwiPlates", std: "footprint.iwi-masada", cut: null, cutSrc: "siMasada", slim: 0, cutName: "optics-ready cut",
      label: "IWI Masada optics ready: IWI's plates in the box, or one made for the optic",
      cutTxt: "Every Masada sold in the US has a slide cut for red dots, closed by a cover plate (Shooting Illustrated). IWI packs four plates with it, for the Trijicon RMR, Leupold DeltaPoint Pro, the open Vortex Venom and SIG's ROMEO1 (not in this catalog), and sells each again for the standard and Tactical Masada 9mm. C&H makes Masada plates for the Aimpoint ACRO and Holosun 509T (steel), Holosun's 407K and 507K, and RMR and DeltaPoint Pro-pattern sights. The iron sights stay on the slide; Shooting Illustrated's test optic sat high enough to hide them.",
      noteL: " packs four plates with the {g}, and every optic sits on one of them or on a plate made for it. Only optics with such a plate are listed; the plate is fitted for you under Optic plate.",
      noteS: "Only optics with a plate for the {g} are listed. Every optic sits on a plate, fitted for you (Optic plate).",
      plateL: "IWI's RMR, DeltaPoint Pro and Venom plates come with the pistol (its ROMEO1 plate too, for a sight not in this catalog); C&H's plates are sold separately. The one your optic needs is fitted for you.",
      needs: "The {g}'s optics-ready cut takes an optic on a plate made for its footprint; the {o} has the {fp} footprint (see Optic plate).",
      fitted: "This plate is made for the {o}'s {fp} footprint on the {g}.",
      direct: {}, directWhy: {},
      plates: ["fit-iwi-mas-rmr", "fit-iwi-mas-dpp", "fit-iwi-mas-venom", "fit-ch-mas-acro", "fit-ch-mas-509", "fit-ch-mas-k", "fit-ch-mas-rsh", "fit-ch-mas-dpp"]
    }
  });
})();
// A SIG slide cut that takes its optics straight on, with no plate. kinds "rmsc": Shield RMSc-footprint sights (SIG's
// COMPACT); "rmsc k": also Holosun's K-footprint sights, which Holosun's 507K page says mount directly on SIG's P365
// series. own: reasons for one gun that replace the general ones ({ optic id: [source, text] }).
function gsxFitSigDirect(o, kinds, own) {
  var d = { "gx-sig-romeox-compact": "sigRxc", "gx-sig-r0-elite": "sigR0e", "gx-shield-rmsc": "sigGuide", "gx-vortex-def-ccw": "at3Dccw", "gx-olight-osight-se": "olightSe" };
  var w = {
    "gx-sig-romeox-compact": "SIG: the ROMEO-X COMPACT is made for the P365 family and every pistol with the Shield RMSc footprint.",
    "gx-sig-r0-elite": "SIG lists the ROMEOZero Elite on the Shield RMSc footprint, SIG's COMPACT.",
    "gx-shield-rmsc": "SIG's footprint guide: COMPACT is the Shield RMSc footprint itself.",
    "gx-vortex-def-ccw": "AT3 Tactical (a retailer) lists the Defender-CCW with the RMSc footprint, SIG's COMPACT; Vortex's own page names none.",
    "gx-olight-osight-se": "Olight lists the Osight SE with the RMSc footprint, SIG's COMPACT."
  };
  if (/\bk\b/.test(kinds)) {
    var k = "Holosun's 507K page: its K-footprint sights mount directly on SIG's P365 series";
    Object.assign(d, { "gx-holo-407k": "holo507k", "gx-holo-507k": "holo507k", "po-eps": "holo507k", "gx-holo-scs-carry": "holo507k" });
    Object.assign(w, { "gx-holo-407k": k + "; the 407K has the same K footprint.", "gx-holo-507k": k + ".", "po-eps": k + "; the EPS Carry has the K footprint.", "gx-holo-scs-carry": k + "; the SCS Carry has the K footprint." });
  }
  Object.keys(own || {}).forEach(function (id) { d[id] = own[id][0]; w[id] = own[id][1]; });
  return Object.assign({ maker: "SIG SAUER", mSrc: "sigGuide", std: "footprint.rmsc", cut: "rmsc", cutSrc: "sigGuide", slim: 1, cutName: "COMPACT cut",
    noteL: "'s footprint guide puts the {g} on its COMPACT cut, the Shield RMSc footprint. Only optics with a documented fit are listed; they mount straight on, no plate.",
    noteS: "Only optics with a documented fit for the {g}'s cut are listed. They mount straight on, no plate.",
    plateL: "", needs: "", fitted: "", dNote: "SIG cuts this slide for its COMPACT footprint, the Shield RMSc's: this optic mounts straight on, no plate needed.",
    direct: d, directWhy: w, plates: [] }, o);
}
// An S&W slide cut that takes its optics straight on, with no plate: the optics S&W's fitment guide marks as fitting.
function gsxFitSwDirect(o, ids, model) {
  var d = {}, w = {};
  ids.forEach(function (id) { d[id] = "swFit"; w[id] = "S&W's fitment guide lists the {o} as fitting " + model + "'s cut."; });
  return Object.assign({ maker: "Smith & Wesson", mSrc: "swFit", std: "footprint.rmsc", cutSrc: "swFit",
    noteL: "'s fitment guide lists the optics that mount straight on the {g}'s slide cut. Only those are listed; none needs a plate.",
    noteS: "Only optics in S&W's fitment guide for the {g} are listed. They mount straight on, no plate.",
    plateL: "", needs: "", fitted: "", direct: d, directWhy: w, plates: [] }, o);
}
// guns: the slide system, the catalog gun's own name for the notes and the maker's page for its cut. Every MOS gun
// here is a GLOCK MOS model; the slide widths are GLOCK's (25.5 mm for 9mm and .40, 28.5 mm on the G20 V MOS page).
var GSX_FIT_GUNS = {
  "glock-43x-mos": { sys: "mos-slim", name: "G43X MOS", src: "glock43x" },
  "glock-48-mos": { sys: "mos-slim", name: "G48 MOS", src: "glock48" },
  "glock-17-gen4-mos": { sys: "mos", name: "G17 Gen4 MOS" }, "glock-17-gen5-mos": { sys: "mos", name: "G17 Gen5 MOS" },
  "glock-17l-gen5-mos": { sys: "mos", name: "G17L Gen5 MOS" }, "glock-19-gen4-mos": { sys: "mos", name: "G19 Gen4 MOS" },
  "glock-19-gen5-mos": { sys: "mos", name: "G19 Gen5 MOS" }, "glock-26-gen5-mos": { sys: "mos", name: "G26 Gen5 MOS" },
  "glock-34-gen4-mos": { sys: "mos", name: "G34 Gen4 MOS" }, "glock-34-gen5-mos": { sys: "mos", name: "G34 Gen5 MOS" },
  "glock-35-gen4-mos": { sys: "mos", name: "G35 Gen4 MOS" }, "glock-45-mos": { sys: "mos", name: "G45 MOS" },
  "glock-40-gen4-mos": { sys: "mos-wide", name: "G40 Gen4 MOS" }, "glock-20-v-mos": { sys: "mos-wide", name: "G20 V MOS", src: "glock20v" },
  "glock-45-gen6": { sys: "gen6", name: "G45 Gen6", src: "glockOrs" }
};
// S&W's optic-ready models, each read on S&W's own page (12-18). C.O.R.E.: the M2.0 Optics Ready polymer models ("Slide
// cut for optics", "Seven mounting plates included"), the Metal and Metal threaded ("Slide cut for optics"), the Metal
// Compact ("Slide cut to fit a variety of optical sights using C.O.R.E. system plates"), the 2023 Spec Series ("C.O.R.E.
// system for mounting red dots") and the Carry Comp ("Optic ready"; its "ClearSight cut" is the porting that keeps gas
// off the optic; a review mounts its optic on the C.O.R.E. plate from the box) and the Performance Center Competitor HD
// (item 14068: "Optic Ready: Yes", no plates named; its top photo shows the C.O.R.E. cover plate, 17.9 to 68.3 mm). Direct cuts: the Shield Plus Optics Ready, the Shield Plus with Threaded Barrel (12-30)
// and the CSX E-Series ("Optic ready modified RMS-C/507K footprint"), with the optics S&W's guide lists for them; the
// M2.0 Metal ACRO cut ("Slide is cut for AIMPOINT ACRO sight").
Object.assign(GSX_FIT_GUNS, {
  "smith-wesson-mp9-m2-full-size-optics-ready": { sys: "sw-core", name: "M&P9 M2.0 Optics Ready", src: "swOrFs" },
  "smith-wesson-mp9-m2-compact-optics-ready": { sys: "sw-core", name: "M&P9 M2.0 Compact Optics Ready", src: "swOrC" },
  "smith-wesson-mp9-m2-3-6-compact-optics-ready": { sys: "sw-core", name: "M&P9 M2.0 Compact Optics Ready", src: "swOrC" },
  "smith-wesson-mp9-m2-threaded-full-size": { sys: "sw-core", name: "M&P9 M2.0 Optics Ready (threaded)", src: "swThrOr" },
  "smith-wesson-mp9-m2-compact-carry-comp": { sys: "sw-core", name: "M&P9 M2.0 Compact Carry Comp", src: "swCc" },
  "smith-wesson-pc-mp9-m2-competitor-hd": { sys: "sw-core", name: "Performance Center M&P9 M2.0 Competitor HD", src: "swChd" },
  "smith-wesson-mp9-m2-metal": { sys: "sw-core", name: "M&P9 M2.0 Metal", src: "swMetal" },
  "smith-wesson-mp9-m2-metal-threaded": { sys: "sw-core", name: "M&P9 M2.0 Metal (threaded)", src: "swMetalT" },
  "smith-wesson-mp9-m2-compact-metal": { sys: "sw-core", name: "M&P9 M2.0 Metal Compact", src: "swMetalC" },
  "smith-wesson-mp9-m2-spec-series-metal": { sys: "sw-core", name: "M&P9 Metal M2.0 Spec Series", src: "swSpec" },
  // (the M&P10mm M2.0, item 13387: "Slide cut for optics"; its six photos show the C.O.R.E. cut under a cover plate,
  // read 01-01; it had been listed with no cut)
  "smith-wesson-mp10mm-m2": { sys: "sw-core", name: "M&P10mm M2.0", src: "sw10mm" },
  "smith-wesson-mp9-m2-metal-acro": { sys: "sw-acro", name: "M&P9 M2.0 Metal ACRO", src: "swAcro" },
  "smith-wesson-mp9-shield-plus-optics-ready": { sys: "sw-shield-plus", name: "M&P9 Shield Plus Optics Ready", src: "swSpOr" },
  // S&W's page for item 14095 (read 12-30): "OPTIC READY: YES", "SIGHTS: NIGHT SIGHTS", barrel 3.7, three magazines
  // (10, 13 and 15 rounds): the same direct cut as the Shield Plus Optics Ready
  "smith-wesson-mp9-shield-plus-threaded": { sys: "sw-shield-plus", name: "M&P9 Shield Plus with Threaded Barrel", src: "swSpThr" },
  "smith-wesson-csx-e-series-3-1": { sys: "sw-micro", name: "CSX E-Series 3.1", src: "swCsx31" },
  "smith-wesson-csx-e-series-3-6": { sys: "sw-micro", name: "CSX E-Series 3.6", src: "swCsx36" }
});
// SIG SAUER's optic-ready models, each read on SIG's own page (12-19). PRO cut ("RX Footprint: PRO"): every optic-ready
// P320 here. COMPACT ("COMPACT (Shield RMSc)"): the P365X, P365-XL, P365-XMACRO and P365 AXG Legion, and the P365XL
// Spectre Comp (SIG's 2022 post: "an optics-ready slide ... featuring an optic plate"; SIG's page for the Spectre comp slide
// that fits the P365-XL Comp gives COMPACT (Shield RMSc)). SIG-LOC COMPACT: the P365-FUSE and the P365-XMACRO Comp. The
// P365-380's page names the ROMEO-X COMPACT "or any optic with the same footprint"; the P322's rear sight plate comes off
// for a ROMEOZero "without the use of adapter plates" (COMPACT). Not here: the P365 and the .45 P320 Compact in the catalog
// (their pages say "Optic Ready: No"), and the P320 Carry, XFive, Legion and RXP XCarry (no SIG page found for them).
Object.assign(GSX_FIT_GUNS, {
  "sig-sauer-p320-full-size": { sys: "sig-pro", name: "P320 Full-Size", src: "sigFs" },
  "sig-sauer-p320-xcompact": { sys: "sig-pro", name: "P320 XCompact", src: "sigXc" },
  "sig-sauer-p320-xcarry": { sys: "sig-pro", name: "P320 XCarry", src: "sigXca" },
  "sig-sauer-p320-xcarry-legion": { sys: "sig-pro", name: "P320 XCarry Legion", src: "sigXcaL" },
  "sig-sauer-p320-xfive-legion": { sys: "sig-pro", name: "P320 XFive Legion", src: "sigX5L" },
  "sig-sauer-p320-m17": { sys: "sig-pro", name: "P320 M17", src: "sigM17" },
  "sig-sauer-p320-m18": { sys: "sig-pro", name: "P320 M18", src: "sigM18" },
  "sig-sauer-p320-axg-legion": { sys: "sig-pro", name: "P320 AXG Legion", src: "sigAxgL" },
  "sig-sauer-p320-axg-pro": { sys: "sig-pro", name: "P320 AXG Pro", src: "sigAxgP" },
  "sig-sauer-p320-xten": { sys: "sig-pro", name: "P320-XTEN", src: "sigXten" },
  "sig-sauer-p320-spectre-comp": { sys: "sig-pro", name: "P320 Spectre Comp", src: "sigSpec" },
  "sig-sauer-p365x": { sys: "sig-compact", name: "P365X", src: "sig365x" },
  "sig-sauer-p365-xl": { sys: "sig-compact", name: "P365-XL", src: "sig365xl" },
  "sig-sauer-p365-xmacro": { sys: "sig-compact", name: "P365-XMACRO", src: "sig365xm" },
  "sig-sauer-p365-axg-legion": { sys: "sig-compact", name: "P365 AXG Legion", src: "sig365axg" },
  "sig-sauer-p365-xl-spectre-comp": { sys: "sig-compact", name: "P365XL Spectre Comp", src: "sigXlSpecSl" },
  "sig-sauer-p365-fuse": { sys: "sig-loc-compact", name: "P365-FUSE", src: "sig365f" },
  "sig-sauer-p365-xmacro-comp": { sys: "sig-loc-compact", name: "P365-XMACRO Comp", src: "sig365xmc" },
  "sig-sauer-p365-380": { sys: "sig-compact-rmsc", name: "P365-380", src: "sig365380" },
  "sig-sauer-p322": { sys: "sig-p322", name: "P322", src: "sigP322" }
});
// Ruger's optic-ready pistols (12-19): the RXM (models page: "Optic Pattern: RMR, DPP, RMSc"; the Lipsey's A-CUT models
// are not this catalog entry), the MAX-9 ("Optic Pattern: JPoint and Shield RMSc") and the Ruger-5.7 (model 16412: "drilled
// and tapped for easy mounting of optics with separately available optic adapter plate"). The other Rugers here have no
// optic cut (see GSX_FIT_LO).
Object.assign(GSX_FIT_GUNS, {
  "ruger-rxm": { sys: "ruger-rxm", name: "RXM", src: "rugerRxm" },
  "ruger-max-9": { sys: "ruger-max9", name: "MAX-9", src: "rugerMax9" },
  "ruger-ruger-57": { sys: "ruger-57", name: "Ruger-5.7", src: "ruger57" }
});
// CZ's optics-ready P-10s (12-19): CZ's series page lists the P-10 C OR ("Universal, red dot ready pistol"), F OR and
// S OR; the P-10 C OR's page: "comes with a modified slide for easy attachment of a red dot sight"; the F OR's names "an
// innovative CZ interface for mounting a red dot sight". The F Competition Ready "comes from the factory with an
// optics-cut slide" (Guns.com; CZ-USA's release: "milled to accept mounting plates"). Not here: the P-10 C, F and M,
// which CZ sells without the cut, and the plain P-10 S: its own page names no optic cut (CZ's series list gives it the
// same "Red dot ready subcompact for EDC" line as the S OR, so it is left plain until CZ's page says otherwise).
Object.assign(GSX_FIT_GUNS, {
  "cz-p-10-c-optics-ready": { sys: "cz-p10-or", name: "P-10 C OR", src: "czP10cOr" },
  "cz-p-10-f-optics-ready": { sys: "cz-p10-or", name: "P-10 F OR", src: "czP10fOr" },
  "cz-p-10-s-optics-ready": { sys: "cz-p10-or", name: "P-10 S OR", src: "czP10" },
  "cz-p-10-f-competition-ready": { sys: "cz-p10-or", name: "P-10 F Competition Ready", src: "gunsP10fc" }
});
// Taurus's optic-ready pistols (12-19). Not here, each read on its own page: the G3, G3C and G3X (no optic text; their
// T.O.R.O. versions are other models), the GX4, GX4XL and GX4 Carry in this catalog (standard models: 1-GX4M931,
// 1-GX4XL941, 1-GX4CR941; the T.O.R.O. versions are 1-GX4MP931, 1-GX4XLP941 and 1-GX4CRP941; the GX4 and GX4XL pages
// list "Taurus Optic Ready Option T.O.R.O." among features shared by the family, but name no cut), the TX22 (1-2TX22141,
// no optic text), the TH, THc and TH 40 (DA/SA, no optic text) and the G2c and G2s (manual: no optic mount).
Object.assign(GSX_FIT_GUNS, {
  "taurus-gx4-t-o-r-o": { sys: "taurus-gx4-toro", name: "GX4 T.O.R.O.", src: "tauGx4Toro" },
  "taurus-tx22-compact": { sys: "taurus-tx22-compact", name: "TX22 Compact", src: "tauTx22Cpt" },
  "taurus-g3-tactical": { sys: "taurus-g3-toro", name: "G3 Tactical", src: "tauG3Tac" },
  "taurus-tx22-competition": { sys: "taurus-tx22-comp", name: "TX22 Competition", src: "tauTx22c" }
});
// Springfield Armory's optic-ready pistols (12-19). The Hellcat Pro launched as an OSP only (HCP9379BOSP, "milled with the
// Springfield Micro footprint"), so the catalog's plain Hellcat Pro is one. Not here, each read on its own page: the
// Hellcat 3" (HC9319B, the standard model; its OSP is the Hellcat OSP), the XD-M Elite 3.8" Compact (XDME9389CBHC),
// 4.5" 9mm (XDME9459BHC) and 5.25" Precision (XDME95259BHC), the XD-S Mod.2 3.3" tritium (XDSG9339BT), all with no
// optic text and OSP versions under other item numbers; the XD Mod.2 Service 4" (2015) and 3" Sub-Compact (2014) came
// before Springfield's OSP models.
Object.assign(GSX_FIT_GUNS, {
  "springfield-echelon-4-0c-9mm": { sys: "spr-echelon-vis", name: "Echelon 4.0C", src: "sprEch40" },
  "springfield-echelon-4-0c-comp-9mm": { sys: "spr-echelon-vis", name: "Echelon 4.0C Comp", src: "sprEch40c" },
  "springfield-armory-echelon-4-5f": { sys: "spr-echelon-vis", name: "Echelon 4.5F", src: "sprEch45" },
  "springfield-hellcat-pro": { sys: "spr-micro", name: "Hellcat Pro", src: "sprHcProNews" },
  "springfield-armory-hellcat-pro-osp": { sys: "spr-micro", name: "Hellcat Pro OSP", src: "sprHcProOsp" },
  "springfield-armory-hellcat-osp": { sys: "spr-micro", name: "Hellcat OSP", src: "sprHcOsp" },
  "springfield-xd-m-elite-4-5-osp-threaded-9mm": { sys: "spr-xd-osp", name: "XD-M Elite 4.5\" OSP Threaded", src: "sprXdmeOspT" },
  "springfield-xd-m-elite-4-5-osp-10mm": { sys: "spr-xd-osp", name: "XD-M Elite 4.5\" OSP 10mm", src: "sprXdmeOsp10" }
});
// Heckler & Koch's optic-ready pistols (12-19). Every VP9A1 F and VP9A1 K on HK's pages is Optics Ready or Optics
// Equipped and every VP9 Match is Optics Ready, so the catalog's are too; so is every CC9 (filed until now as an HK SP5
// pistol-caliber carbine: fixed in hooks.py). Not here: the VP9, VP9 Tactical and VP9L, which HK's VP manual lists both
// with and without the optics cut (the catalog's names have no OR), and the VP9SK, which never had one.
Object.assign(GSX_FIT_GUNS, {
  "hk-vp9a1-f": { sys: "hk-vp9-or", name: "VP9A1 F", src: "hkVp9a1F" },
  "hk-vp9a1-k": { sys: "hk-vp9-or", name: "VP9A1 K", src: "hkVp9a1K" },
  "hk-vp9-match": { sys: "hk-vp9-or", name: "VP9 Match", src: "hkMatch" },
  "hk-cc9": { sys: "hk-cc9", name: "CC9", src: "hkCc9Spec" }
});
// FN's optic-ready pistols (12-19). The MRD and Tactical models carry FN's Low-Profile Optics Mounting System; FN's only
// 510s and 545s are MRD and Tactical models (FN's 510 series page; its January and August 2023 releases), so the
// catalog's bare FN 510 and FN 545 are cut too and open as the MRD. Not here: the 509, 509 Compact, 509 Midsize and
// Reflex, whose FN pages name no cut (FN sells an MRD version of each under its own name).
Object.assign(GSX_FIT_GUNS, {
  "fn-509-compact-mrd": { sys: "fn-lpoms", name: "509 Compact MRD", src: "fn509cMrd" },
  "fn-509-compact-mrd-comp": { sys: "fn-lpoms", name: "509 Compact MRD with Compensator", src: "fn509cMrdC" },
  "fn-509-compact-tactical": { sys: "fn-lpoms", name: "509 Compact Tactical", src: "fn509ct" },
  "fn-509-midsize-mrd": { sys: "fn-lpoms", name: "509 Midsize MRD", src: "fn509mMrd" },
  "fn-509-midsize-tactical": { sys: "fn-lpoms", name: "509 Midsize Tactical", src: "fn509mt" },
  "fn-509-tactical": { sys: "fn-lpoms", name: "509 Tactical", src: "fn509t" },
  "fn-509-ls-edge": { sys: "fn-lpoms", name: "509 LS Edge", src: "fn509e" },
  "fn-510": { sys: "fn-lpoms", name: "FN 510", src: "fn510" },
  "fn-510-mrd": { sys: "fn-lpoms", name: "510 MRD", src: "fn510Mrd" },
  "fn-510-tactical": { sys: "fn-lpoms", name: "510 Tactical", src: "fn510t" },
  "fn-545": { sys: "fn-lpoms", name: "FN 545", src: "fnMrdNews" },
  "fn-545-mrd": { sys: "fn-lpoms", name: "545 MRD", src: "fn545Mrd" },
  "fn-545-tactical": { sys: "fn-lpoms", name: "545 Tactical", src: "fn545t" },
  "fn-five-seven-mrd": { sys: "fn-57-mrd", name: "Five-seveN MRD", src: "fn57" },
  "fn-reflex-mrd": { sys: "fn-reflex", name: "Reflex MRD", src: "fnReflMrd" },
  "fn-reflex-xl-mrd": { sys: "fn-reflex", name: "Reflex XL MRD", src: "fnReflXl" }
});
// Walther's optic-ready pistols (12-19). Every PDP in the catalog is current production with the second-generation cut
// (Walther: on all new PDPs from 2022). The catalog's PDP Pro, PDP Steel Frame and PDP Match, which name no one model,
// open as the PDP Pro SD Compact, the PDP Full Size Steel Frame 4.5" and the polymer PDP Match 5" (see GSX_FIT_LO). The
// WMP is cut and comes with Walther's plates. Not here: the PPS M2 and PPQ M1 and M2 (Walther: standard PPQ and PPS
// slides are not cut for optics; the PPS M2 RMSc, not in the catalog, is), the P99, CCP M2 and P22, which have no cut.
Object.assign(GSX_FIT_GUNS, {
  "walther-pdp-full-size-4": { sys: "wal-pdp2", name: "PDP Full Size 4-inch", src: "siPdp" },
  "walther-pdp-full-size-4-5": { sys: "wal-pdp2", name: "PDP Full Size 4.5-inch", src: "siPdp" },
  "walther-pdp-full-size-5": { sys: "wal-pdp2", name: "PDP Full Size 5-inch", src: "siPdp" },
  "walther-pdp-compact-3-5": { sys: "wal-pdp2", name: "PDP Compact 3.5-inch", src: "arPdpC" },
  "walther-pdp-compact-4": { sys: "wal-pdp2", name: "PDP Compact 4-inch", src: "arPdpC" },
  "walther-pdp-f-series-pro-3-5": { sys: "wal-pdp2", name: "PDP F-Series Pro 3.5-inch", src: "siPdpFPro" },
  "walther-pdp-f-series-pro-4": { sys: "wal-pdp2", name: "PDP F-Series Pro 4-inch", src: "siPdpFPro" },
  "walther-pdp-pro": { sys: "wal-pdp2", name: "PDP Pro", src: "gunsProSd" },
  "walther-pdp-steel-frame": { sys: "wal-pdp2", name: "PDP Steel Frame", src: "walSf" },
  "walther-pdp-match": { sys: "wal-pdp2", name: "PDP Match", src: "gunsMatch" },
  "walther-pdp-steel-frame-match-full-size-5": { sys: "wal-pdp2", name: "PDP Steel Frame Match 5-inch", src: "siSfm" },
  "walther-wmp": { sys: "wal-wmp", name: "WMP", src: "arWmp" }
});
// Beretta's optic-ready pistols (12-19): the four APX A1 models on Beretta's plate kits and the APX A1 Carry on its own
// cut. Every other Beretta in the catalog is hammer-fired (92, M9, PX4, 80X and others), a shotgun or a rifle.
Object.assign(GSX_FIT_GUNS, {
  "beretta-apx-a1-full-size": { sys: "ber-apx-a1", name: "APX A1 Full Size", src: "berFs" },
  "beretta-apx-a1-compact": { sys: "ber-apx-a1", name: "APX A1 Compact", src: "berC" },
  "beretta-apx-a1-compact-tactical": { sys: "ber-apx-a1", name: "APX A1 Compact Tactical", src: "berCt" },
  "beretta-apx-a1-full-size-tactical": { sys: "ber-apx-a1", name: "APX A1 Full Size Tactical", src: "berFst" },
  "beretta-apx-a1-carry": { sys: "ber-apx-carry", name: "APX A1 Carry", src: "berCarry" }
});
// Canik's optics-ready pistols (12-19). The catalog's "Rival" and "Rival-S" are the SFx Rival and SFx Rival-S. The TP9
// SF has no optic cut (factory parts only, below).
Object.assign(GSX_FIT_GUNS, {
  "canik-tp9-sfx": { sys: "cnk-tp9", name: "TP9 SFx", src: "cnkTp9Sfx" },
  "canik-tp9-elite-combat": { sys: "cnk-tp9", name: "TP9 Elite Combat", src: "cnkEcNews" },
  "canik-sfx-rival": { sys: "cnk-rival", name: "SFx Rival", src: "cnkRival" },
  "canik-rival": { sys: "cnk-rival", name: "SFx Rival", src: "cnkRival" },
  "canik-sfx-rival-s": { sys: "cnk-rival", name: "SFx Rival-S", src: "cnkRivalS" },
  "canik-rival-s": { sys: "cnk-rival", name: "SFx Rival-S", src: "cnkRivalS" },
  "canik-mete-sfx": { sys: "cnk-mete", name: "METE SFx", src: "cnkMeteSfx" },
  "canik-mete-sft": { sys: "cnk-mete", name: "METE SFT", src: "cnkMeteSft" },
  "canik-mete-mc9": { sys: "cnk-mc9", name: "METE MC9", src: "cnkMc9" },
  "canik-tp9-elite-sc": { sys: "cnk-elite-sc", name: "TP9 Elite SC", src: "cnkEliteSc" }
});
// Shadow Systems, Kimber R7 Mako and Kel-Tec PMR30 (12-19). The Kel-Tec P17 has no optic cut (Kel-Tec sells a separate
// slide with a Crimson Trace CTS-1500 fitted, which it says takes only that sight).
Object.assign(GSX_FIT_GUNS, {
  "shadow-systems-dr920": { sys: "ss-mips", name: "DR920", src: "ssDr" },
  "shadow-systems-xr920-elite": { sys: "ss-mips", name: "XR920 Elite", src: "ssXr" },
  "kimber-r7-mako": { sys: "kim-r7", name: "R7 Mako", src: "gdMako" },
  "keltec-pmr-30": { sys: "kt-pmr30", name: "PMR30", src: "arPmr" }
});
// The last striker pistols (12-19): Shadow Systems' MR920 (the same multi-footprint cut as the DR920 and XR920) and
// CR920, and IWI's Masada. The rest have no optic cut: GSX_FIT_LO gives them a slide without one, and GSX_FIT_NONE says
// more where the maker sells an optics-ready version or the gun takes optics another way.
Object.assign(GSX_FIT_GUNS, {
  "shadow-systems-mr920": { sys: "ss-mips", name: "MR920", src: "ssMr" },
  "shadow-systems-cr920": { sys: "ss-cr920", name: "CR920", src: "ssCr" },
  "iwi-masada": { sys: "iwi-masada", name: "Masada", src: "siMasada" }
});
// The factory parts a catalog gun opens with, where the base app's guess (from barrel length alone) is wrong. Checked
// 12-18 on GLOCK's US product pages (the catalog entries' sources): without a barrel length on file the G27, G29 Gen5,
// G34 Gen5, G20 and G21 Gen3 opened on the G19 Gen5 MOS slide, so an optic could go on guns with no cut; the G48
// (106 mm barrel, "GLOCK Mounting rail slim", 10-round slim magazine) opened as a double-stack G19; the G42 (82.5 mm,
// .380, 6 rounds) and G43 (86.5 mm, 6 rounds) are single-stack subcompacts; the G19X ("full-size GLOCK 17 frame and the
// compact GLOCK 19 slide") and the G45 family ("a compact slide with a full size frame", 139 mm tall) have full-size
// grips; Gen3 and Gen4 frames have finger grooves (GLOCK's Gen5 pages list "the removal of the finger grooves"); Gen4 MOS
// slides have rear serrations only (front serrations came with Gen5). Nearest made part where no exact one exists:
// the 5.3" optic-cut slide (front serrations) for the Gen4 MOS long slides and the 6.02" G17L and G40.
var GSX_FIT_LO = {
  "glock-42": { frame: "gx-fr-slim-sub", slide: "pf-sl-31-plain", magazine: "gx-mag-slim6" },
  "glock-43": { frame: "gx-fr-slim-sub", slide: "pf-sl-34-plain", magazine: "gx-mag-slim6" },
  "glock-48": { frame: "pf-fr-slim-rail", slide: "pf-sl-40-plain", magazine: "pf-mag-slim10" },
  "glock-48-mos": { frame: "pf-fr-slim-rail", slide: "pf-sl-40-rear", magazine: "pf-mag-slim10" },
  "glock-19x": { frame: "pf-fr-full" }, "glock-45": { frame: "pf-fr-full" }, "glock-45-mos": { frame: "pf-fr-full" },
  "glock-45-v": { frame: "pf-fr-full" }, "glock-45-gen6": { frame: "pf-fr-full" },
  "glock-27": { frame: "pf-fr-sub", slide: "pf-sl-34-plain", magazine: "pf-mag-sub10" },
  "glock-29-gen5": { frame: "pf-fr-compact", slide: "pf-sl-37-plain", magazine: "pmag-15" },
  "glock-34-gen5": { frame: "pf-fr-full", slide: "pf-sl-53-plain", magazine: "pmag-17" },
  "glock-20-gen3": { frame: "pf-fr-full-fg", slide: "pf-sl-45-plain", magazine: "pmag-17" },
  "glock-21-gen3": { frame: "pf-fr-full-fg", slide: "pf-sl-45-plain", magazine: "pmag-17" },
  "glock-17-gen4-mos": { frame: "pf-fr-full-fg", slide: "pf-sl-45-rear" },
  "glock-19-gen4-mos": { frame: "pf-fr-compact-fg", slide: "pf-sl-40-rear" },
  "glock-34-gen4-mos": { frame: "pf-fr-full-fg" }, "glock-35-gen4-mos": { frame: "pf-fr-full-fg" }, "glock-40-gen4-mos": { frame: "pf-fr-full-fg" }
};
["glock-17-gen3", "glock-17-gen4", "glock-22-gen3", "glock-22-gen4", "glock-34-gen3", "glock-35-gen3", "glock-41-gen4", "glock-20-gen4",
  "glock-21-gen4", "glock-20-sf", "glock-21-sf"].forEach(function (id) { GSX_FIT_LO[id] = { frame: "pf-fr-full-fg" }; });
["glock-19-gen3", "glock-19-gen4", "glock-23-gen3", "glock-23-gen4", "glock-29-gen4", "glock-30-gen4", "glock-29-sf"].forEach(function (id) { GSX_FIT_LO[id] = { frame: "pf-fr-compact-fg" }; });
// Smith & Wesson: the base app guessed every S&W from barrel length alone, and most S&W entries have none, so 23 of the
// 35 opened on a 4" optic-cut slide (an optic could go on guns with no cut), with GLOCK's trigger, sights and
// magazines. Now each opens with the frame size, slide, barrel, magazine, trigger and sights its S&W page gives
// (read 12-18; the generic catalog names without "Optics Ready" are the models without a cut). Nearest made part where
// no exact one exists: the 4" slide for S&W's 4.25" (the M&P9's 7.4" length is a GLOCK 19's), the 5" slide for the Spec
// Series' 4.8", a half-inch-longer threaded barrel on the 4" and 3.1" slides for the threaded models.
(function () {
  var F = "gx-tr-factory-flat", N = "gx-si-factory-night", T = "gx-si-factory-tall";
  var lo = function (frame, slide, barrel, magazine, x) { return Object.assign({ frame: frame, slide: slide, barrel: barrel, magazine: magazine }, x || {}); };
  var sw = {
    // C.O.R.E. (optic cut)
    "mp9-m2-full-size-optics-ready": lo("pf-fr-full", "pf-sl-40", "pf-bbl-40", "gx-mag-f17"),
    "mp9-m2-compact-optics-ready": lo("pf-fr-compact", "pf-sl-37", "pf-bbl-37", "gx-mag-c15"),
    "mp9-m2-3-6-compact-optics-ready": lo("pf-fr-compact", "pf-sl-37", "pf-bbl-37", "gx-mag-c15"),
    "mp9-m2-threaded-full-size": lo("pf-fr-full", "pf-sl-40", "pf-bbl-40t", "gx-mag-f17"),
    "mp9-m2-compact-carry-comp": lo("pf-fr-compact", "pf-sl-40", "pf-bbl-40", "gx-mag-c15", { trigger: F, sights: N }),
    "mp9-m2-metal": lo("pf-fr-full", "pf-sl-40", "pf-bbl-40", "gx-mag-f17", { trigger: F }),
    "mp9-m2-metal-threaded": lo("pf-fr-full", "pf-sl-40", "pf-bbl-40t", "gx-mag-f17", { trigger: F }),
    "mp9-m2-compact-metal": lo("pf-fr-compact", "pf-sl-40", "pf-bbl-40", "gx-mag-c15", { trigger: F }),
    // (the Spec Series with its 17-round magazine, as both of S&W's photos of item 13974 show it; two 23-round ones come
    // in its case)
    "mp9-m2-spec-series-metal": lo("pf-fr-full", "pf-sl-50", "pf-bbl-50", "gx-mag-f17", { sights: T }),
    // (the M&P10mm M2.0, item 13387: S&W's page says "OPTIC READY: YES", "SIGHTS: WHITE DOT", "SAFETY: NONE", 15 rounds;
    // its photos show front and rear serrations, read 01-01)
    "mp10mm-m2": lo("pf-fr-full", "pf-sl-45", "pf-bbl-45", "gx-mag-f15"),
    // direct cuts
    "mp9-m2-metal-acro": lo("pf-fr-full", "pf-sl-40", "pf-bbl-40", "gx-mag-f17", { trigger: F, sights: T }),
    "mp9-shield-plus-optics-ready": lo("pf-fr-slim", "pf-sl-31", "pf-bbl-31", "pf-mag-slim10", { trigger: F, sights: N }),
    "mp9-shield-plus-threaded": lo("pf-fr-slim", "pf-sl-31", "pf-bbl-31t", "pf-mag-slim10", { trigger: F, sights: N }),
    "csx-e-series-3-1": lo("pf-fr-sub", "pf-sl-31", "pf-bbl-31", "gx-mag-s12"),
    "csx-e-series-3-6": lo("pf-fr-sub", "pf-sl-37", "pf-bbl-37", "gx-mag-s12"),
    // (the Performance Center Competitor HD, item 14068: S&W's page says "Optic Ready: Yes", a flat-face trigger; it had
    // been listed with no cut)
    "pc-mp9-m2-competitor-hd": lo("pf-fr-full", "pf-sl-50", "pf-bbl-50", "gx-mag-f17", { trigger: F, sights: "gx-si-factory-tgfb" }),
    // no optic cut
    "mp9-m2-full-size-5-inch": lo("pf-fr-full", "pf-sl-50-plain", "pf-bbl-50", "gx-mag-f17"),
    "mp9-m2-compact-3-6": lo("pf-fr-sub-rail", "pf-sl-37-plain", "pf-bbl-37", "gx-mag-s12"),
    "mp40-m2-compact": lo("pf-fr-compact", "pf-sl-40-plain", "pf-bbl-40", "gx-mag-c13"),
    "mp45-m2": lo("pf-fr-full", "pf-sl-45-plain", "pf-bbl-45", "gx-mag-f10"),
    "mp9-shield-plus": lo("pf-fr-slim", "pf-sl-31-plain", "pf-bbl-31", "pf-mag-slim10", { trigger: F }),
    "mp9-shield-plus-thumb-safety": lo("pf-fr-slim", "pf-sl-31-plain", "pf-bbl-31", "pf-mag-slim10", { trigger: F }),
    // Performance Center with Carry Kit (item 13255): S&W's page says "SIGHTS: FIBER-OPTIC", "OPTIC READY: NO", "SAFETY:
    // THUMB", "Ported barrel & slide" (read 12-30); the sight colours are from its distributor and seller listings
    "pc-mp9-shield-plus-carry-kit": lo("pf-fr-slim", "pf-sl-31-plain", "pf-bbl-31", "pf-mag-slim10", { trigger: F, sights: "gx-si-factory-fgr" }),
    "mp-shield-9": lo("pf-fr-slim", "pf-sl-31-plain", "pf-bbl-31", "gx-mag-slim8"),
    "mp40-shield": lo("pf-fr-slim", "pf-sl-31-plain", "pf-bbl-31", "gx-mag-slim7"),
    "mp9-shield-ez-no-thumb-safety": lo("pf-fr-slim", "pf-sl-37-plain", "pf-bbl-37", "gx-mag-slim8"),
    "mp380-shield-ez": lo("pf-fr-slim", "pf-sl-37-plain", "pf-bbl-37", "gx-mag-slim8"),
    "bodyguard-2-0": lo("gx-fr-slim-sub", "pf-sl-31-plain", "pf-bbl-31", "gx-mag-slim10s"),
    "bodyguard-2-0-thumb-safety": lo("gx-fr-slim-sub", "pf-sl-31-plain", "pf-bbl-31", "gx-mag-slim10s"),
    "pc-bodyguard-2-0-carry-comp": lo("gx-fr-slim-sub", "pf-sl-31-plain", "pf-bbl-31", "gx-mag-slim10s", { trigger: F, sights: N }),
    "bodyguard-380": lo("gx-fr-slim-sub", "pf-sl-31-plain", "pf-bbl-31", "gx-mag-slim6"),
    "csx-9mm": lo("gx-fr-slim-sub", "pf-sl-31-plain", "pf-bbl-31", "gx-mag-slim10s"),
    "sd9-ve": lo("pf-fr-full", "pf-sl-40-plain", "pf-bbl-40", "gx-mag-f16"),
    "sd40-ve": lo("pf-fr-full", "pf-sl-40-plain", "pf-bbl-40", "gx-mag-f14")
  };
  Object.keys(sw).forEach(function (k) { GSX_FIT_LO["smith-wesson-" + k] = sw[k]; });
})();
// SIG SAUER: every SIG in the catalog opened on the base app's guess from barrel length alone (and capacity for the
// magazine), so P365s sat on double-stack frames, optic-ready P320s and P365s on slides with no cut, and four SIGs got a
// GLOCK magazine (Magpul GL9 21). Now each opens with the frame, slide, barrel, magazine, trigger and sights its SIG page
// gives (read 12-19). Frames: the P320's full-size grip for the 17-round guns (M17, M18 and XCarry use SIG's carry-length
// grip, still 17 rounds), the slim railed grip for the 12-round P365X and P365-XL, a new slim grip for the 17-round
// XMACRO family and the FUSE (LXG grip, 5.1 in tall), a new slim railed micro grip for the P365 and P365-380 (SIG's
// P365-380 page: "SIG Rail"; 10 rounds flush). Nearest made part where no exact one exists: the 4" slide and barrel
// for SIG's 3.9", 4.5" for the FUSE's 4.3" and the P320 Spectre Comp's 4.6"; the threaded barrel for the XCarry Legion's
// threaded 4.6". The P320 AXG Legion, XMACRO Comp, P365 AXG Legion and the Spectre Comps have compensated slides: the
// comp is not drawn. Sights: XRAY3 day/night and SIGLITE night sights as the factory night-sight stand-in, the XFive
// Legion's, FUSE's and P322's fibre-optic fronts as the fibre stand-in (no colour on SIG's pages; drawn red).
(function () {
  var F = "gx-tr-factory-flat", C = "gx-tr-factory", N = "gx-si-factory-night", Fb = "gx-si-factory-fiber";
  var lo = function (frame, slide, barrel, magazine, trigger, sights) { return { frame: frame, slide: slide, barrel: barrel, magazine: magazine, trigger: trigger, sights: sights }; };
  var sig = {
    // P320, PRO cut
    "p320-full-size": lo("pf-fr-full", "pf-sl-45", "pf-bbl-45", "gx-mag-f17", C, N),
    "p320-xcompact": lo("pf-fr-compact", "pf-sl-37", "pf-bbl-37", "gx-mag-c15", F, N),
    "p320-xcarry": lo("pf-fr-full", "pf-sl-40", "pf-bbl-40", "gx-mag-f17", F, N),
    "p320-xcarry-legion": lo("pf-fr-full", "pf-sl-40", "pf-bbl-40t", "gx-mag-f17", F, N),
    "p320-xfive-legion": lo("pf-fr-full", "pf-sl-50", "pf-bbl-50", "gx-mag-f17", F, Fb),
    "p320-m17": lo("pf-fr-full", "pf-sl-45", "pf-bbl-45", "gx-mag-f17", C, N),
    "p320-m18": lo("pf-fr-full", "pf-sl-40", "pf-bbl-40", "gx-mag-f17", C, N),
    "p320-axg-legion": lo("pf-fr-full", "pf-sl-40", "pf-bbl-40", "gx-mag-f21", F, N),
    "p320-axg-pro": lo("pf-fr-full", "pf-sl-45", "pf-bbl-45", "gx-mag-f17", F, N),
    "p320-xten": lo("pf-fr-full", "pf-sl-50", "pf-bbl-50", "gx-mag-f15", F, N),
    "p320-spectre-comp": lo("pf-fr-full", "pf-sl-45", "pf-bbl-45t", "gx-mag-f21", F, N),
    // P365 family (COMPACT and SIG-LOC COMPACT cuts) and the P322
    "p365x": lo("pf-fr-slim-rail", "pf-sl-31", "pf-bbl-31", "gx-mag-slim12", F, N),
    "p365-xl": lo("pf-fr-slim-rail", "pf-sl-37", "pf-bbl-37", "gx-mag-slim12", F, N),
    "p365-xl-spectre-comp": lo("pf-fr-slim-rail", "pf-sl-31", "pf-bbl-31", "gx-mag-slim12", F, N),
    "p365-xmacro": lo("gx-fr-slim-macro", "pf-sl-37", "pf-bbl-37", "gx-mag-slim17", F, N),
    "p365-xmacro-comp": lo("gx-fr-slim-macro", "pf-sl-31", "pf-bbl-31", "gx-mag-slim17", F, N),
    "p365-axg-legion": lo("gx-fr-slim-macro", "pf-sl-31", "pf-bbl-31", "gx-mag-slim17", F, N),
    "p365-fuse": lo("gx-fr-slim-macro", "pf-sl-45", "pf-bbl-45", "gx-mag-slim21", F, Fb),
    "p365-380": lo("gx-fr-slim-sub-rail", "pf-sl-31", "pf-bbl-31", "gx-mag-slim10s", C, N),
    "p322": lo("pf-fr-full", "pf-sl-40", "pf-bbl-40", "gx-mag-f20", F, Fb),
    // no optic cut
    "p320-compact": lo("pf-fr-compact", "pf-sl-40-plain", "pf-bbl-40", "gx-mag-c9", C, N),
    "p365": lo("gx-fr-slim-sub-rail", "pf-sl-31-plain", "pf-bbl-31", "gx-mag-slim10s", C, N)
  };
  Object.keys(sig).forEach(function (k) { GSX_FIT_LO["sig-sauer-" + k] = sig[k]; });
})();
// Ruger: the base app opened the RXM, Security-9, LCP II .380, American Pistols, SR22 and LC9s on a G19-size slide with
// an optic cut (so any optic went on), the MAX-9 on a slide with none, and the LCP family on a double-stack frame. Now each
// opens with what its Ruger page gives (read 12-19): spec sheets for the RXM 19400 (4", 15+1, two Magpul PMAG 15 GL9,
// flat-faced trigger, co-witness steel sights with a tritium front), MAX-9 3514 (3.2", one 12-round magazine, 4.42 in
// tall), Ruger-5.7 16412 (4.94", 20+1, fibre-optic front with no colour given, drawn red), Security-9 3840 (4", 15+1) and
// Compact 3818 (3.42", 10+1), LCP MAX 23702 and Manual Safety 13766 (2.8", 10-round, tritium front) and LCP II .22 LR
// 13714 (2.8", 10+1); Ruger's announcements for the models no longer on its site: LCP II .380 (2016: 6+1, 3.71 in tall),
// LC9s (2014: 3.12", 7 rounds), American Pistol (2015: 4.2", 17 rounds) and Compact (2016: 3.55", 12- and 17-round
// magazines), SR22 (2012: .22 LR, two 10-round magazines; no barrel length given, drawn at 3.4"). None of those pages
// names an optic cut. Nearest made part where no exact one exists: 3.1" slide for 2.8" and 3.2" barrels, 4" for 4.2",
// 3.7" for 3.55". The SR22 has an external hammer that this striker-pistol drawing does not show; the Ruger-5.7's
// drilled and tapped slide is drawn with the optic-cut slide (the base app allows an optic only on a cut slide).
(function () {
  var F = "gx-tr-factory-flat", C = "gx-tr-factory", S = "gx-si-factory", Fb = "gx-si-factory-fiber", TF = "gx-si-factory-tf";
  var lo = function (frame, slide, barrel, magazine, trigger, sights) { return { frame: frame, slide: slide, barrel: barrel, magazine: magazine, trigger: trigger, sights: sights }; };
  var rg = {
    // optic ready
    "rxm": lo("pf-fr-compact", "pf-sl-40", "pf-bbl-40", "px-mag-magpul-gl9-15", F, "gx-si-factory-cw"),
    "max-9": lo("pf-fr-slim", "pf-sl-31", "pf-bbl-31", "gx-mag-slim12", C, S),
    "ruger-57": lo("pf-fr-full", "pf-sl-50", "pf-bbl-50", "gx-mag-f20", C, Fb),
    // no optic cut
    "security-9": lo("pf-fr-compact", "pf-sl-40-plain", "pf-bbl-40", "gx-mag-c15", C, S),
    "security-9-compact": lo("pf-fr-sub", "pf-sl-34-plain", "pf-bbl-34", "pf-mag-sub10", C, S),
    "lcp-max-23702": lo("gx-fr-slim-sub", "pf-sl-31-plain", "pf-bbl-31", "gx-mag-slim10s", C, TF),
    "lcp-max-manual-safety": lo("gx-fr-slim-sub", "pf-sl-31-plain", "pf-bbl-31", "gx-mag-slim10s", C, TF),
    "lcp-ii-22-lr": lo("gx-fr-slim-sub", "pf-sl-31-plain", "pf-bbl-31", "gx-mag-slim10s", C, S),
    "lcp-ii-380": lo("gx-fr-slim-sub", "pf-sl-31-plain", "pf-bbl-31", "gx-mag-slim6", C, S),
    "lc9s": lo("pf-fr-slim", "pf-sl-31-plain", "pf-bbl-31", "gx-mag-slim7", C, S),
    "american-pistol-9mm": lo("pf-fr-full", "pf-sl-40-plain", "pf-bbl-40", "gx-mag-f17", C, S),
    "american-pistol-compact": lo("pf-fr-sub-rail", "pf-sl-37-plain", "pf-bbl-37", "gx-mag-s12", C, S),
    "sr22": lo("pf-fr-sub-rail", "pf-sl-34-plain", "pf-bbl-34", "pf-mag-sub10", C, S)
  };
  Object.keys(rg).forEach(function (k) { GSX_FIT_LO["ruger-" + k] = rg[k]; });
})();
// CZ P-10s (12-19): CZ's pages and CZ-USA's shop. P-10 C and C OR: 4" barrel, 15 rounds; F and F OR: full-size frame,
// 4.5" barrel (the Competition Ready's is "about half an inch longer", 5" per Guns.com), 19-round magazines (CZ-USA:
// "Mag CZ P-10 F, P-09, DWX Full 9mm 19rd"); S and S OR: 3.5" barrel, "the S holds 12+1 in 9mm", an accessory rail on the frame (Recoil's review; it
// also calls the optics-ready version an option, not standard); P-10 M (CZ, 2020): 85 mm
// barrel, 112 mm tall, a 7-round "one and half column" magazine, no backstraps; F Competition Ready: fibre-optic front
// and fixed serrated rear sight, an HB Industries trigger, gold-coloured trim (not drawn). Nearest made part where no
// exact one exists: the 3.4" slide and barrel for the 3.5" S and the M's 85 mm barrel, the slim micro grip for the M.
(function () {
  var C = "gx-tr-factory", S = "gx-si-factory", Fb = "gx-si-factory-fiber";
  var lo = function (frame, slide, barrel, magazine, sights) { return { frame: frame, slide: slide, barrel: barrel, magazine: magazine, trigger: C, sights: sights || S }; };
  var cz = {
    // optics ready
    "c-optics-ready": lo("pf-fr-compact", "pf-sl-40", "pf-bbl-40", "gx-mag-c15"),
    "f-optics-ready": lo("pf-fr-full", "pf-sl-45", "pf-bbl-45", "gx-mag-f19"),
    "s-optics-ready": lo("pf-fr-sub-rail", "pf-sl-34", "pf-bbl-34", "gx-mag-s12"),
    "f-competition-ready": lo("pf-fr-full", "pf-sl-50", "pf-bbl-50", "gx-mag-f19", Fb),
    // no optic cut
    "c": lo("pf-fr-compact", "pf-sl-40-plain", "pf-bbl-40", "gx-mag-c15"),
    "f": lo("pf-fr-full", "pf-sl-45-plain", "pf-bbl-45", "gx-mag-f19"),
    "s": lo("pf-fr-sub-rail", "pf-sl-34-plain", "pf-bbl-34", "gx-mag-s12"),
    "m": lo("gx-fr-slim-sub", "pf-sl-34-plain", "pf-bbl-34", "gx-mag-slim7s")
  };
  Object.keys(cz).forEach(function (k) { GSX_FIT_LO["cz-p-10-" + k] = cz[k]; });
})();
// Taurus pistols (12-19), from each model's Taurus page or manual: GX4 (1-GX4M931-10) and GX4 T.O.R.O. 3.06" barrel,
// 10 rounds, 4.40" tall; GX4XL standard 3.71", 10 rounds, flat-face trigger, white-dot front and serrated black rear;
// GX4 Carry 3.70", 15 rounds, 5.16" tall; G3 4.00", 10 rounds (this item), 5.20" tall, rail; G3C 3.20", 12 rounds, 5.10";
// G3X 3.20", 10 rounds (this item), 5.20"; G3 Tactical 4.50" threaded barrel, 17 rounds, tall co-witness sights (no dot
// colour given), two-stage flat-faced trigger; TaurusTX 22 4.60", 22 rounds; TX22 Competition 5.25" threaded barrel,
// 16 rounds, white-dot front and adjustable white-dot rear; TX22 Compact 3.60", 13 rounds, 4.90"; TH 9mm 4.27", 17
// rounds, 5.98" tall, Novak sights; THc 3.54", 17 rounds, 5.16"; TH 40 S&W full size, 15 rounds (barrel as the TH 9mm);
// G2c 3.2", 12 rounds, 5.0"; G2s single stack 3.2", 7 rounds, 4.8". Nearest made part where no exact one exists:
// 3.1" slide for 3.06" and 3.2" barrels, 3.7" for 3.6", 4.5" for 4.27" and 4.6", 3.4" for 3.54", 5.3" (threaded) for
// the TX22 Competition's 5.25". The GX4 family has no accessory rail (none drawn); the TH series' exposed hammer is not
// drawn (striker-pistol drawing).
(function () {
  var F = "gx-tr-factory-flat", C = "gx-tr-factory", S = "gx-si-factory";
  var lo = function (frame, slide, barrel, magazine, trigger, sights) { return { frame: frame, slide: slide, barrel: barrel, magazine: magazine, trigger: trigger || C, sights: sights || S }; };
  var t = {
    // optic ready
    "gx4-t-o-r-o": lo("gx-fr-slim-sub", "pf-sl-31", "pf-bbl-31", "gx-mag-slim10s"),
    "tx22-compact": lo("pf-fr-compact", "pf-sl-37", "pf-bbl-37", "gx-mag-c13"),
    "g3-tactical": lo("pf-fr-compact", "pf-sl-45", "pf-bbl-45t", "gx-mag-c17", F, "gx-si-factory-cwh"),
    "tx22-competition": lo("pf-fr-full", "pf-sl-53", "pf-bbl-53t", "gx-mag-f16"),
    // no optic cut
    "gx4": lo("gx-fr-slim-sub", "pf-sl-31-plain", "pf-bbl-31", "gx-mag-slim10s"),
    "gx4-xl": lo("gx-fr-slim-sub", "pf-sl-37-plain", "pf-bbl-37", "gx-mag-slim10s", F),
    "gx4-carry": lo("pf-fr-slim", "pf-sl-37-plain", "pf-bbl-37", "gx-mag-slim15"),
    "g3-matte-stainless-9mm": lo("pf-fr-compact", "pf-sl-40-plain", "pf-bbl-40", "gx-mag-c10"),
    "g3c-stainless-12rd": lo("pf-fr-compact", "pf-sl-31-plain", "pf-bbl-31", "gx-mag-c12"),
    "g3x": lo("pf-fr-compact", "pf-sl-31-plain", "pf-bbl-31", "gx-mag-c10"),
    "tx22": lo("pf-fr-full", "pf-sl-45-plain", "pf-bbl-45", "gx-mag-f22"),
    "th9": lo("pf-fr-full", "pf-sl-45-plain", "pf-bbl-45", "gx-mag-f17"),
    "th9c": lo("pf-fr-compact", "pf-sl-34-plain", "pf-bbl-34", "gx-mag-c17"),
    "th40": lo("pf-fr-full", "pf-sl-45-plain", "pf-bbl-45", "gx-mag-f15"),
    "g2c": lo("pf-fr-compact", "pf-sl-31-plain", "pf-bbl-31", "gx-mag-c12"),
    "g2s": lo("pf-fr-slim", "pf-sl-31-plain", "pf-bbl-31", "gx-mag-slim7")
  };
  Object.keys(t).forEach(function (k) { GSX_FIT_LO["taurus-" + k] = t[k]; });
})();
// Springfield Armory pistols (12-19), from each model's Springfield page, release or report: Echelon 4.0C and 4.0C Comp
// 4" barrel, 15-round flush and 18-round magazines, small grip module, 5.125" tall; Echelon 4.5F 4.5", 17 and 20 rounds,
// medium grip module, 5.5" tall (both: tritium / luminescent front, Tactical Rack U-Dot rear, a white U outline);
// Hellcat 3" and Hellcat OSP 3", 11 and 13 rounds, 4" tall; Hellcat Pro and Pro OSP 3.7", 15 (and 17) rounds, 4.8" tall
// (tritium / luminescent front, Tactical Rack U-Notch rear); XD-M Elite 4.5" OSP Threaded 5.28" threaded barrel, 22
// rounds, suppressor-height co-witness sights; 4.5" OSP 10mm 16 rounds; 3.8" Compact 14 rounds, 4.58" tall; 4.5" 9mm 20
// rounds; 5.25" Precision 22 rounds, fully adjustable target rear (all XD-M Elite: META flat-face trigger, fibre-optic
// front, no colour given, and Tactical Rack U-Dot rear unless noted); XD-S Mod.2 3.3" 7 and 9 rounds, 4.4" tall, Pro-Glo
// tritium front and serrated rear; XD Mod.2 Service 4" 16 rounds, red fibre-optic front; XD Mod.2 3" Sub-Compact 13
// rounds flush, fibre-optic front and low-profile combat rear, 4.75" tall. Nearest made part where no exact one exists:
// 3.1" slide for 3", 3.4" for 3.3", 3.7" for 3.8", 5.3" for 5.25"; the 4.5" threaded barrel for the 5.28" one. Not drawn:
// the Echelon Comp's and Hellcat Pro Comp's ports, the XD-M Elite Precision's lightening cut, the XD series' grip safety.
(function () {
  var F = "gx-tr-factory-flat", C = "gx-tr-factory";
  var TF = "gx-si-factory-tf", TU = "gx-si-factory-tud", FU = "gx-si-factory-fud", FB = "gx-si-factory-fiber", TS = "gx-si-factory-tfs";
  var lo = function (frame, slide, barrel, magazine, trigger, sights) { return { frame: frame, slide: slide, barrel: barrel, magazine: magazine, trigger: trigger, sights: sights }; };
  Object.assign(GSX_FIT_LO, {
    // optic ready
    "springfield-echelon-4-0c-9mm": lo("pf-fr-compact", "pf-sl-40", "pf-bbl-40", "gx-mag-c15", C, TU),
    "springfield-echelon-4-0c-comp-9mm": lo("pf-fr-compact", "pf-sl-40", "pf-bbl-40", "gx-mag-c15", C, TU),
    "springfield-armory-echelon-4-5f": lo("pf-fr-full", "pf-sl-45", "pf-bbl-45", "gx-mag-f17", C, TU),
    "springfield-hellcat-pro": lo("pf-fr-slim-rail", "pf-sl-37", "pf-bbl-37", "gx-mag-slim15", C, TF),
    "springfield-armory-hellcat-pro-osp": lo("pf-fr-slim-rail", "pf-sl-37", "pf-bbl-37", "gx-mag-slim15", C, TF),
    "springfield-armory-hellcat-osp": lo("gx-fr-slim-sub-rail", "pf-sl-31", "pf-bbl-31", "gx-mag-slim11s", C, TF),
    "springfield-xd-m-elite-4-5-osp-threaded-9mm": lo("pf-fr-full", "pf-sl-45", "pf-bbl-45t", "gx-mag-f22", F, "gx-si-factory-cwh"),
    "springfield-xd-m-elite-4-5-osp-10mm": lo("pf-fr-full", "pf-sl-45", "pf-bbl-45", "gx-mag-f16", F, FU),
    // no optic cut
    "springfield-hellcat-3-micro-compact": lo("gx-fr-slim-sub-rail", "pf-sl-31-plain", "pf-bbl-31", "gx-mag-slim11s", C, TF),
    "springfield-xd-m-elite-3-8-compact-9mm": lo("pf-fr-compact", "pf-sl-37-plain", "pf-bbl-37", "gx-mag-c14", F, FU),
    "springfield-armory-xd-m-elite-4-5-9mm": lo("pf-fr-full", "pf-sl-45-plain", "pf-bbl-45", "gx-mag-f20", F, FU),
    "springfield-xd-m-elite-5-25-precision-9mm": lo("pf-fr-full", "pf-sl-53-plain", "pf-bbl-53", "gx-mag-f22", F, FB),
    "springfield-armory-xd-s-mod-2-3-3": lo("gx-fr-slim-sub", "pf-sl-34-plain", "pf-bbl-34", "gx-mag-slim7s", C, TS),
    "springfield-armory-xd-mod-2-service-4": lo("pf-fr-full", "pf-sl-40-plain", "pf-bbl-40", "gx-mag-f16", C, "pf-si-fiber-red"),
    "springfield-armory-xd-mod-2-sub-compact-3": lo("pf-fr-sub-rail", "pf-sl-31-plain", "pf-bbl-31", "gx-mag-s13", C, FB)
  });
})();
// Heckler & Koch (12-19), from HK's pages: VP9A1 F (4.53", 17 rounds; OR models: tritium front, blacked-out serrated
// rear), VP9A1 K (4.09", 15), VP9 Match (5.51", four 20-round magazines; drift-adjustable three-dot sights, American
// Rifleman), CC9 (3.32", 10 and 12 rounds, rail; tritium front, serrated rear). With no cut, from HK's VP manual: the VP9
// (4.09", luminous three-dot sights), VP9 Tactical (4.70" threaded; "either tritium or various high profile sights",
// drawn tall with white dots), VP9L (about 5": HK's VP9L OR page; fibre-optic front, adjustable rear) and VP9SK (3.39",
// 10-round compact magazines, rail). Drawn on the nearest slides: 4.5" for 4.53" and 4.70", 5.3" for 5.51", 3.4" for
// 3.32" and 3.39". Not drawn: HK's own slide and frame shapes, the VP9's paddle magazine release.
(function () {
  var C = "gx-tr-factory", W = "gx-si-factory", TS = "gx-si-factory-tfs";
  var lo = function (frame, slide, barrel, magazine, trigger, sights) { return { frame: frame, slide: slide, barrel: barrel, magazine: magazine, trigger: trigger, sights: sights }; };
  Object.assign(GSX_FIT_LO, {
    // optic ready
    "hk-vp9a1-f": lo("pf-fr-full", "pf-sl-45", "pf-bbl-45", "gx-mag-f17", C, TS),
    "hk-vp9a1-k": lo("pf-fr-compact", "pf-sl-40", "pf-bbl-40", "gx-mag-c15", C, TS),
    "hk-vp9-match": lo("pf-fr-full", "pf-sl-53", "pf-bbl-53", "gx-mag-f20", C, W),
    "hk-cc9": lo("gx-fr-slim-sub-rail", "pf-sl-34", "pf-bbl-34", "gx-mag-slim10s", C, TS),
    // no optic cut
    "hk-vp9": lo("pf-fr-full", "pf-sl-40-plain", "pf-bbl-40", "gx-mag-f17", C, W),
    "hk-vp9-tactical": lo("pf-fr-full", "pf-sl-45-plain", "pf-bbl-45t", "gx-mag-f17", C, "gx-si-factory-cwh"),
    "hk-vp9l": lo("pf-fr-full", "pf-sl-50-plain", "pf-bbl-50", "gx-mag-f17", C, "gx-si-factory-fiber"),
    "hk-vp9sk": lo("pf-fr-sub-rail", "pf-sl-34-plain", "pf-bbl-34", "gx-mag-s10", C, W)
  });
})();
// FN (12-19), from FN's pages and releases: 509 (4", 17 rounds, 5.56" tall; fixed 3-dot luminescent sights), 509
// Midsize (4", 15, 5.2"; the same sights), 509 Compact (3.7", 12 and 15; a low-profile blacked-out rear and a
// high-visibility front, FN's 2021 release), 509 Compact MRD and its Comp model (all-black co-witness sights), 509
// Midsize MRD (flatter-face trigger, all-black co-witness sights), 509 Tactical (4.5" threaded, 17 and 24 rounds), 509
// Midsize Tactical (4.5" threaded, 15 and 24) and 509 Compact Tactical (4.32" threaded, 12 and 24), the three with
// suppressor-height Trijicon 3-dot tritium sights; 509 LS Edge (5", 17, flat-face trigger, fibre-optic front with no
// colour given, blacked-out rear notch); 510 and 545 MRD (4.1", 15, blacked-out co-witness sights) and Tactical (4.71"
// threaded, 15 flush, tritium co-witness sights); Five-seveN MRD (4.8", 20, photoluminescent 3-dot sights at co-witness
// height, adjustable rear); Reflex and Reflex MRD (3.3", 11 and 15, a slim frame with a rail; 3-dot sights, a tritium
// front with an orange ring) and Reflex XL MRD (3.8", 15 and 18; the same front over an all-black U-notch rear). Drawn
// on the nearest parts: the 4" slide for the 4.1" ones; the Tactical models' slides are their standard ones, with the
// threaded barrel standing out ahead, drawn on the 4" slide and threaded barrel (the 509 Compact Tactical's 3.7" slide
// too: no shorter threaded barrel is made here); 5" for the Five-seveN's 4.8"; 3.7" for the Reflex XL's 3.8". Not
// drawn: FN's own slide and frame shapes, the 509 Compact MRD Comp's compensator, the LS Edge's lightening cuts and grey
// finish, the Five-seveN's long grip, the Reflex's internal hammer.
(function () {
  var C = "gx-tr-factory", F = "gx-tr-factory-flat", TL = "gx-si-factory-tall", CB = "gx-si-factory-cwb", LU = "gx-si-factory-lum";
  var lo = function (frame, slide, barrel, magazine, trigger, sights) { return { frame: frame, slide: slide, barrel: barrel, magazine: magazine, trigger: trigger, sights: sights }; };
  Object.assign(GSX_FIT_LO, {
    // optic ready
    "fn-509-compact-mrd": lo("pf-fr-sub-rail", "pf-sl-37", "pf-bbl-37", "gx-mag-s12", C, CB),
    "fn-509-compact-mrd-comp": lo("pf-fr-sub-rail", "pf-sl-37", "pf-bbl-37", "gx-mag-s12", C, CB),
    "fn-509-compact-tactical": lo("pf-fr-sub-rail", "pf-sl-40", "pf-bbl-40t", "gx-mag-s12", C, TL),
    "fn-509-midsize-mrd": lo("pf-fr-compact", "pf-sl-40", "pf-bbl-40", "gx-mag-c15", F, CB),
    "fn-509-midsize-tactical": lo("pf-fr-compact", "pf-sl-40", "pf-bbl-40t", "gx-mag-c15", C, TL),
    "fn-509-tactical": lo("pf-fr-full", "pf-sl-40", "pf-bbl-40t", "gx-mag-f17", C, TL),
    "fn-509-ls-edge": lo("pf-fr-full", "pf-sl-50", "pf-bbl-50", "gx-mag-f17", F, "gx-si-factory-fcw"),
    "fn-510": lo("pf-fr-full", "pf-sl-40", "pf-bbl-40", "gx-mag-f15", C, CB),
    "fn-510-mrd": lo("pf-fr-full", "pf-sl-40", "pf-bbl-40", "gx-mag-f15", C, CB),
    "fn-510-tactical": lo("pf-fr-full", "pf-sl-40", "pf-bbl-40t", "gx-mag-f15", C, TL),
    "fn-545": lo("pf-fr-full", "pf-sl-40", "pf-bbl-40", "gx-mag-f15", C, CB),
    "fn-545-mrd": lo("pf-fr-full", "pf-sl-40", "pf-bbl-40", "gx-mag-f15", C, CB),
    "fn-545-tactical": lo("pf-fr-full", "pf-sl-40", "pf-bbl-40t", "gx-mag-f15", C, TL),
    "fn-five-seven-mrd": lo("pf-fr-full", "pf-sl-50", "pf-bbl-50", "gx-mag-f20", C, "gx-si-factory-lumcw"),
    "fn-reflex-mrd": lo("gx-fr-slim-sub-rail", "pf-sl-34", "pf-bbl-34", "gx-mag-slim11s", C, "gx-si-factory-tor3"),
    "fn-reflex-xl-mrd": lo("pf-fr-slim-rail", "pf-sl-37", "pf-bbl-37", "gx-mag-slim15", C, "gx-si-factory-torb"),
    // no optic cut
    "fn-509": lo("pf-fr-full", "pf-sl-40-plain", "pf-bbl-40", "gx-mag-f17", C, LU),
    "fn-509-midsize": lo("pf-fr-compact", "pf-sl-40-plain", "pf-bbl-40", "gx-mag-c15", C, LU),
    "fn-509-compact": lo("pf-fr-sub-rail", "pf-sl-37-plain", "pf-bbl-37", "gx-mag-s12", C, "gx-si-factory-hvb"),
    "fn-reflex": lo("gx-fr-slim-sub-rail", "pf-sl-34-plain", "pf-bbl-34", "gx-mag-slim11s", C, "gx-si-factory-tor3")
  });
})();
// Walther (12-19): factory parts, from reviews where Walther's own pages could not be read: the PDP Compact's 15-round
// and the full size's 18-round magazines, and polymer three-dot sights with an adjustable rear (American Rifleman,
// Shooting Illustrated; Outdoor Life on the F-Series: a curved trigger shoe); the Pro SD Compact's threaded 4.6" barrel,
// 18-round magazines and flat Dynamic Performance Trigger (Guns.com); the F-Series Pro's 18-round magazines with
// extended base pads and flat trigger (Shooting Illustrated); the Steel Frame Full Size 4.5" (Walther: three 18-round
// magazines, Performance Duty Trigger; GunMag Warehouse: three-dot sights); the polymer PDP Match's 5" slide, 18-round
// magazines, three-dot sights and flat trigger (Guns.com, Hook & Barrel); the Steel Frame Match's 20-round magazines,
// flat trigger and GLOCK-style sights (Shooting Illustrated); the WMP's 15-round magazines, fibre-optic front and
// serrated rear (American Rifleman, The Firearm Blog). Nearest made part where no exact one exists: the 3.4" slide
// for 3.5" barrels, the 4.5" for the Pro SD's 4.6" and the 3.1" for the PPS M2's 3.2". Not drawn: the PDP's slide
// serrations and the Match's lightening cuts, the steel frames, the WMP's and P22's hammers.
(function () {
  var C = "gx-tr-factory", F = "gx-tr-factory-flat", W = "gx-si-factory";
  var lo = function (frame, slide, barrel, magazine, trigger, sights) { return { frame: frame, slide: slide, barrel: barrel, magazine: magazine, trigger: trigger, sights: sights }; };
  Object.assign(GSX_FIT_LO, {
    // optic ready (the PDP's second-generation cut; the WMP's own cut)
    "walther-pdp-full-size-4": lo("pf-fr-full", "pf-sl-40", "pf-bbl-40", "gx-mag-f18", C, W),
    "walther-pdp-full-size-4-5": lo("pf-fr-full", "pf-sl-45", "pf-bbl-45", "gx-mag-f18", C, W),
    "walther-pdp-full-size-5": lo("pf-fr-full", "pf-sl-50", "pf-bbl-50", "gx-mag-f18", C, W),
    "walther-pdp-compact-3-5": lo("pf-fr-compact", "pf-sl-34", "pf-bbl-34", "gx-mag-c15", C, W),
    "walther-pdp-compact-4": lo("pf-fr-compact", "pf-sl-40", "pf-bbl-40", "gx-mag-c15", C, W),
    "walther-pdp-f-series-pro-3-5": lo("pf-fr-compact", "pf-sl-34", "pf-bbl-34", "gx-mag-c18", F, W),
    "walther-pdp-f-series-pro-4": lo("pf-fr-compact", "pf-sl-40", "pf-bbl-40", "gx-mag-c18", F, W),
    "walther-pdp-pro": lo("pf-fr-compact", "pf-sl-45", "pf-bbl-45t", "gx-mag-c18", F, W),
    "walther-pdp-steel-frame": lo("pf-fr-full", "pf-sl-45", "pf-bbl-45", "gx-mag-f18", C, W),
    "walther-pdp-match": lo("pf-fr-full", "pf-sl-50", "pf-bbl-50", "gx-mag-f18", F, W),
    "walther-pdp-steel-frame-match-full-size-5": lo("pf-fr-full", "pf-sl-50", "pf-bbl-50", "gx-mag-f20", F, "gx-si-factory-wud"),
    "walther-wmp": lo("pf-fr-full", "pf-sl-45", "pf-bbl-45", "gx-mag-f15", C, "gx-si-factory-fiber"),
    // no optic cut
    "walther-pps-m2-3-2": lo("pf-fr-slim", "pf-sl-31-plain", "pf-bbl-31", "gx-mag-slim7", C, W),
    "walther-pps-m2-8rd": lo("pf-fr-slim", "pf-sl-31-plain", "pf-bbl-31", "gx-mag-slim8", C, W),
    "walther-ppq-m1": lo("pf-fr-compact", "pf-sl-40-plain", "pf-bbl-40", "gx-mag-c15", C, W),
    "walther-ppq-m2": lo("pf-fr-compact", "pf-sl-40-plain", "pf-bbl-40", "gx-mag-c15", C, W),
    "walther-p99": lo("pf-fr-compact", "pf-sl-40-plain", "pf-bbl-40", "gx-mag-c15", C, W),
    "walther-ccp-m2": lo("pf-fr-slim", "pf-sl-34-plain", "pf-bbl-34", "gx-mag-slim8", C, W),
    "walther-p22": lo("gx-fr-slim-sub", "pf-sl-34-plain", "pf-bbl-34", "gx-mag-slim10s", C, W)
  });
})();
// Beretta (12-19): factory parts from Beretta's pages and reviews: APX A1 Full Size 4.25", two 17-round magazines, a
// tritium front over a black serrated rear (Beretta, Shooting Illustrated); Compact 3.7", 15 rounds, a red fibre-optic
// front over a fully serrated rear (Beretta); Compact Tactical 4.2" threaded, three 15-round magazines, blacked-out
// serrated suppressor-height sights (Athlon, Beretta); Full Size Tactical 4.8" threaded, three 21-round magazines,
// blacked-out suppressor-height sights (Beretta, Shooting Illustrated); Carry 3", 0.9" wide, one 6 and one 8-round
// single-stack magazine, a white-dot front over a square-notch rear (Handguns, Shooting Illustrated). Nearest made part:
// the 4" slide for 4.25", the 4" slide and threaded barrel for the Compact Tactical's 4.2", the 4.5" for the Full Size
// Tactical's 4.8", the 3.1" for the Carry's 3". Not drawn: Beretta's slide and frame shapes, the Carry's rear sight
// leaving with its filler plate when an optic goes on.
(function () {
  var C = "gx-tr-factory", CB = "gx-si-factory-cwb";
  var lo = function (frame, slide, barrel, magazine, trigger, sights) { return { frame: frame, slide: slide, barrel: barrel, magazine: magazine, trigger: trigger, sights: sights }; };
  Object.assign(GSX_FIT_LO, {
    "beretta-apx-a1-full-size": lo("pf-fr-full", "pf-sl-40", "pf-bbl-40", "gx-mag-f17", C, "gx-si-factory-tfs"),
    "beretta-apx-a1-compact": lo("pf-fr-compact", "pf-sl-37", "pf-bbl-37", "gx-mag-c15", C, "gx-si-factory-fiber"),
    "beretta-apx-a1-compact-tactical": lo("pf-fr-compact", "pf-sl-40", "pf-bbl-40t", "gx-mag-c15", C, CB),
    "beretta-apx-a1-full-size-tactical": lo("pf-fr-full", "pf-sl-45", "pf-bbl-45t", "gx-mag-f21", C, CB),
    "beretta-apx-a1-carry": lo("gx-fr-slim-sub", "pf-sl-31", "pf-bbl-31", "gx-mag-slim6", C, "gx-si-factory-wdn")
  });
})();
// Canik (12-19): factory parts from Canik's pages and reviews. METE SFx 5.2", one 18 and one 20-round magazine, a
// white-dot front over a white two-dot rear; METE SFT 4.46", the same magazines, white three-dot; METE MC9 3.18", 12
// and 15-round magazines, a white-dot front over a square-notch rear (Canik: blacked out; American Rifleman); TP9 SFx
// 5.2", two 18+2 magazines, a red / green fibre front over a blacked-out serrated rear; TP9 Elite Combat 4.73" threaded,
// 15-round magazines, a fibre front over a black square-notch rear, a flat trigger (Shooting Illustrated); TP9 Elite SC
// 3.6", 12 and 15-round magazines, a luminescent dot front over a blacked-out serrated rear; TP9 SF 4.46", no optic
// cut, Warren Tactical sights with a front dot (Gun University); SFx Rival and Rival-S 5", two 18-round magazines, a
// fibre front, a flat aluminium trigger (Canik gives no Rival-S sights: drawn as the Rival's). Nearest made part: the
// 5.3" slide for 5.2", 4.5" for 4.46" and for the Elite Combat's 4.73" (threaded), 3.1" for 3.18", 3.7" for 3.6".
// Not drawn: Canik's slide and frame shapes, the Rival-S's steel frame, the rear sight on the TP9 and Rival filler plate.
(function () {
  var C = "gx-tr-factory", F = "gx-tr-factory-flat", W = "gx-si-factory", FB = "gx-si-factory-fiber", HB = "gx-si-factory-hvb";
  var lo = function (frame, slide, barrel, magazine, trigger, sights) { return { frame: frame, slide: slide, barrel: barrel, magazine: magazine, trigger: trigger, sights: sights }; };
  Object.assign(GSX_FIT_LO, {
    "canik-mete-sfx": lo("pf-fr-full", "pf-sl-53", "pf-bbl-53", "gx-mag-f18", C, W),
    "canik-mete-sft": lo("pf-fr-full", "pf-sl-45", "pf-bbl-45", "gx-mag-f18", C, W),
    "canik-mete-mc9": lo("pf-fr-sub", "pf-sl-31", "pf-bbl-31", "gx-mag-s12", C, "gx-si-factory-wdn"),
    "canik-tp9-sfx": lo("pf-fr-full", "pf-sl-53", "pf-bbl-53", "gx-mag-f20", C, FB),
    "canik-tp9-elite-combat": lo("pf-fr-compact", "pf-sl-45", "pf-bbl-45t", "gx-mag-c15", F, FB),
    "canik-tp9-elite-sc": lo("pf-fr-sub", "pf-sl-37", "pf-bbl-37", "gx-mag-s12", C, HB),
    "canik-tp9-sf": lo("pf-fr-full", "pf-sl-45-plain", "pf-bbl-45", "gx-mag-f18", C, HB),
    "canik-sfx-rival": lo("pf-fr-full", "pf-sl-50", "pf-bbl-50", "gx-mag-f18", F, FB),
    "canik-rival": lo("pf-fr-full", "pf-sl-50", "pf-bbl-50", "gx-mag-f18", F, FB),
    "canik-sfx-rival-s": lo("pf-fr-full", "pf-sl-50", "pf-bbl-50", "gx-mag-f18", F, FB),
    "canik-rival-s": lo("pf-fr-full", "pf-sl-50", "pf-bbl-50", "gx-mag-f18", F, FB)
  });
})();
// Shadow Systems, Kimber, Kel-Tec (12-19): factory parts from the makers' pages and reviews. DR920 4.5" and XR920 Elite
// 4" (a full-size grip under a compact slide), both 17+1 with Magpul's 17-round GLOCK-pattern magazine (two in the box,
// Pew Pew Tactical), a tritium front over a blacked-out steel rear, a flat-faced trigger. Kimber R7 Mako 3.37", an 11-round
// flush and a 13-round extended magazine, tritium night sights with an orange front ring and two white rear dots, a
// flat-faced trigger (Outdoor Life, Shooting Illustrated). Kel-Tec P17 3.8" (.22 LR), three 16-round magazines, a fibre
// front and an adjustable rear, no optic cut (Kel-Tec). Kel-Tec PMR30 4.3" (.22 WMR), two 30-round magazines, a green
// fibre front over a notch with two red light pipes, hammer-fired (American Rifleman). Nearest made part: 3.4" for 3.37",
// 3.7" for 3.8", 4.5" for 4.3". Not drawn: the makers' slide and frame shapes, the PMR30's hammer and polymer rear cover.
(function () {
  var C = "gx-tr-factory", F = "gx-tr-factory-flat", TF = "gx-si-factory-tf", FB = "gx-si-factory-fiber";
  var lo = function (frame, slide, barrel, magazine, trigger, sights) { return { frame: frame, slide: slide, barrel: barrel, magazine: magazine, trigger: trigger, sights: sights }; };
  Object.assign(GSX_FIT_LO, {
    "shadow-systems-dr920": lo("pf-fr-full", "pf-sl-45", "pf-bbl-45", "px-mag-magpul-gl9-17", F, TF),
    "shadow-systems-xr920-elite": lo("pf-fr-full", "pf-sl-40", "pf-bbl-40", "px-mag-magpul-gl9-17", F, TF),
    "kimber-r7-mako": lo("gx-fr-slim-sub-rail", "pf-sl-34", "pf-bbl-34", "gx-mag-slim11s", F, "gx-si-factory-tor3"),
    "keltec-p17": lo("pf-fr-full", "pf-sl-37-plain", "pf-bbl-37", "gx-mag-f16", C, FB),
    "keltec-pmr-30": lo("pf-fr-full", "pf-sl-45", "pf-bbl-45", "gx-mag-f30", C, FB)
  });
})();
// The last striker pistols (12-19): factory parts from the makers' pages and reviews. Shadow Systems MR920 4" with a
// compact (GLOCK 19-size) grip, 15+1 on Magpul's G19 magazine; CR920 3.41", slim, a 10-round flush magazine; both a
// front tritium sight over a blacked-out steel rear and a flat-face trigger (Shadow Systems). IWI Masada 4.1", 17+1,
// white three-dot sights (Shooting Illustrated). Kel-Tec P15 4", 12 flush (15 extended), a one-slot rail, a tritium and
// fibre front over an adjustable tritium rear (Kel-Tec, Shooting Illustrated); P32 (2.7", .32 ACP, 7), P3AT (.380, 6)
// and PF9 (9mm, 7) pocket pistols; CP33 5.5" threaded, .22 LR, 33 rounds, fibre sights, no slide. Bersa BP9CC 3.3",
// 8+1, a Picatinny rail, three-dot sights (American Rifleman). Stoeger STR-9 4.17" (15, three-slot rail, three white
// dots: Shooting Illustrated), STR-9C 3.8" (13), STR-9SC 3.54" (10). Hi-Point C9 and CF380 3.5" (8), JCP 4.5" (.40,
// 10), YC9 4.12" threaded (10, a 1913 rail), each with three-dot sights and a fully adjustable rear (Hi-Point). Mossberg
// MC2c 3.9" (13 flush) and MC2sc 3.4" (11 flush, a rail), flat-profile triggers, white three-dot sights (Mossberg,
// American Rifleman). Savage Stance 3.2", 7 flush (8 extended), an orange-dot front over a white-dot U-notch rear
// (American Rifleman). Tisas PX-9 Gen3 (Duty) 4.11", 18, a fibre front over a black rear. Arex Rex Zero 1S 4.25" (17)
// and 1CP 3.85" (15), hammer-fired double/single action, drawn as this striker pistol until the hammer step. Steyr
// M9-A2 MF 4", L9-A2 MF 4.5", C9-A2 MF 3.8", 17 rounds, triangle-and-trapezoid sights (Steyr). Diamondback DB9 Gen4
// 3.1", 6, three-dot sights (Safariland's review). Nearest made part where no exact one exists (3.1" slide for 2.7" to
// 3.2", 3.4" for 3.5", 3.7" for 3.85", 4" for 4.17", 4.5" for 4.25"); sights not given by a page are the generic white
// dots. Not drawn: the makers' slide and frame shapes, the Arex and Steyr details, the CP33's receiver and top rail.
(function () {
  var C = "gx-tr-factory", F = "gx-tr-factory-flat", S = "gx-si-factory", TF = "gx-si-factory-tf", FB = "gx-si-factory-fiber", A = "gx-si-factory-adj", T = "gx-si-factory-tri";
  var lo = function (frame, slide, barrel, magazine, trigger, sights) { return { frame: frame, slide: slide, barrel: barrel, magazine: magazine, trigger: trigger, sights: sights }; };
  Object.assign(GSX_FIT_LO, {
    "shadow-systems-mr920": lo("pf-fr-compact", "pf-sl-40", "pf-bbl-40", "px-mag-magpul-gl9-15", F, TF),
    "shadow-systems-cr920": lo("gx-fr-slim-sub-rail", "pf-sl-34", "pf-bbl-34", "gx-mag-slim10s", F, TF),
    "iwi-masada": lo("pf-fr-full", "pf-sl-40", "pf-bbl-40", "gx-mag-f17", C, S),
    "kel-tec-p15": lo("pf-fr-slim-rail", "pf-sl-40-plain", "pf-bbl-40", "gx-mag-slim12", C, "gx-si-factory-tfa"),
    "kel-tec-p32": lo("gx-fr-slim-sub", "pf-sl-31-plain", "pf-bbl-31", "gx-mag-slim7s", C, S),
    "kel-tec-p3at": lo("gx-fr-slim-sub", "pf-sl-31-plain", "pf-bbl-31", "gx-mag-slim6", C, S),
    "kel-tec-pf9": lo("gx-fr-slim-sub-rail", "pf-sl-31-plain", "pf-bbl-31", "gx-mag-slim7s", C, S),
    "kel-tec-cp33": lo("pf-fr-full", "pf-sl-53-plain", "pf-bbl-53t", "gx-mag-f33", C, FB),
    "bersa-bp9cc": lo("pf-fr-slim-rail", "pf-sl-34-plain", "pf-bbl-34", "gx-mag-slim8", C, S),
    "stoeger-str-9": lo("pf-fr-full", "pf-sl-40-plain", "pf-bbl-40", "gx-mag-f15", C, S),
    "stoeger-str-9c": lo("pf-fr-compact", "pf-sl-37-plain", "pf-bbl-37", "gx-mag-c13", C, S),
    "stoeger-str-9sc": lo("pf-fr-sub-rail", "pf-sl-34-plain", "pf-bbl-34", "gx-mag-s10", C, S),
    "hi-point-c9": lo("pf-fr-slim", "pf-sl-34-plain", "pf-bbl-34", "gx-mag-slim8", C, A),
    "hi-point-cf380": lo("pf-fr-slim", "pf-sl-34-plain", "pf-bbl-34", "gx-mag-slim8", C, A),
    "hi-point-jcp": lo("pf-fr-slim", "pf-sl-45-plain", "pf-bbl-45", "pf-mag-slim10", C, A),
    "hi-point-yc9": lo("pf-fr-slim-rail", "pf-sl-40-plain", "pf-bbl-40t", "pf-mag-slim10", C, A),
    "mossberg-mc2c": lo("pf-fr-compact", "pf-sl-40-plain", "pf-bbl-40", "gx-mag-c13", F, S),
    "mossberg-mc2sc": lo("gx-fr-slim-sub-rail", "pf-sl-34-plain", "pf-bbl-34", "gx-mag-slim11s", F, S),
    "savage-arms-stance": lo("gx-fr-slim-sub", "pf-sl-31-plain", "pf-bbl-31", "gx-mag-slim7s", C, "gx-si-factory-oud"),
    "tisas-px-9-gen3": lo("pf-fr-full", "pf-sl-40-plain", "pf-bbl-40", "gx-mag-f18", C, FB),
    "arex-rex-zero-1s": lo("pf-fr-full", "pf-sl-45-plain", "pf-bbl-45", "gx-mag-f17", C, S),
    "arex-rex-zero-1cp": lo("pf-fr-compact", "pf-sl-37-plain", "pf-bbl-37", "gx-mag-c15", C, S),
    "steyr-m9-a2-mf": lo("pf-fr-full", "pf-sl-40-plain", "pf-bbl-40", "gx-mag-f17", C, T),
    "steyr-l9-a2-mf": lo("pf-fr-full", "pf-sl-45-plain", "pf-bbl-45", "gx-mag-f17", C, T),
    "steyr-c9-a2-mf": lo("pf-fr-compact", "pf-sl-37-plain", "pf-bbl-37", "gx-mag-c17", C, T),
    "diamondback-db9-gen4": lo("gx-fr-slim-sub", "pf-sl-31-plain", "pf-bbl-31", "gx-mag-slim6", C, S)
  });
})();
// Models with no optic cut where the panel says more than "No optic cut on this model": the maker sells the same
// pistol with and without a cut, and the catalog entry does not say which (so no optic is listed), or the gun takes
// optics another way that the app does not draw yet. src: the page the note rests on (linked after the note).
var GSX_FIT_NONE = (function () {
  var V = "No optic cut on this version";
  var s9 = "Stoeger sells STR-9 pistols with and without an optics-ready slide (the optics-ready ones come with four steel mounting plates and a cover plate). This catalog entry does not say it is an optics-ready model, so no optic is listed.";
  return {
    "mossberg-mc2c": { label: V, txt: "Mossberg also sells an optic-ready MC2c, whose slide takes Shield RMS-footprint sights straight on, under a removable plate. This catalog entry does not say it is that version, so no optic is listed.", src: "mossMc2c" },
    "mossberg-mc2sc": { label: V, txt: "Mossberg also sells an optics-ready MC2sc, whose slide takes JPoint and Shield RMSc-footprint sights straight on, just ahead of the rear sight. This catalog entry does not say it is that version, so no optic is listed.", src: "arMc2sc" },
    "stoeger-str-9": { label: V, txt: s9, src: "gaStr9Or" },
    "stoeger-str-9c": { label: V, txt: s9, src: "gaStr9Or" },
    "stoeger-str-9sc": { label: V, txt: s9, src: "gaStr9Or" },
    "tisas-px-9-gen3": { label: V, txt: "Tisas sells the PX-9 Gen3 with and without an optics-ready (O-R) slide. This catalog entry does not say it is an O-R model, so no optic is listed.", src: "siPx9Or" },
    "kel-tec-p15": { txt: "Kel-Tec's P15 page names no optic cut. Shooting Illustrated describes rear slide covers drilled for micro red dots (the rear sight comes off with the cover), but no footprint is named, so no optic is listed.", src: "siP15" },
    "kel-tec-cp33": { label: "No slide to cut: optics go on the top rail", txt: "The CP33 has no slide: a 7.5-inch Picatinny rail on top of the receiver takes red dots and pistol scopes (Shooting Illustrated). Optics on that rail are not drawn on this pistol yet, so none is listed.", src: "siCp33" },
    "hi-point-yc9": { label: "Red dot ready on Hi-Point's own mounts", txt: "Hi-Point calls the YC9's rear sight red dot ready: American Rifleman found the slide drilled and tapped for Hi-Point's plate for the Crimson Trace CTS-1500, or for a six-slot Picatinny rail, either one in place of the rear sight. The CTS-1500 and rail-mounted sights are not in this catalog yet, so none is listed.", src: "arYc9" }
  };
})();
function gsxFitNoneSrc(sys) {
  var s = sys && sys.noneSrc; if (!s) return null;
  return gsxH("span", null, " (", gsxH("a", { href: s.url, target: "_blank", rel: "noopener noreferrer", className: "underline underline-offset-2" }, s.publisher), ")");
}
// Guns that take GLOCK-pattern magazines, so the magazine and base-pad lists stay as on a GLOCK (GLOCK's and others'
// GLOCK-pattern magazines, no stand-ins): Ruger's RXM announcement, "the RXM is designed to use 9mm magazines compatible
// with compact or larger double-stack Glock pistols". Ruger also says "most major components" are designed for Gen 3
// GLOCK parts, without saying which, so other GLOCK parts stay off the RXM until each part's maker lists it. Shadow
// Systems (12-19): its Magpul G17 magazine page says the magazine is "designed for use with Shadow Systems DR920 and
// XR920 pistols, as well as Glock 17 handguns (Gen 3-5)"; its Magpul G19 magazine page (12-19): "Compatible with Shadow
// Systems MR918 and MR920 pistols, as well as Glock 19 and Glock 26 handguns (Gen 3-5)".
var GSX_FIT_GLOCK_MAGS = ["ruger-rxm", "shadow-systems-dr920", "shadow-systems-xr920-elite", "shadow-systems-mr920"];
var GSX_FIT_GLOCK_MAG_SLOTS = ["magazine", "baseplate"];
function gsxFitGlockMags(build) { return !!(build && build.firearmId && GSX_FIT_GLOCK_MAGS.indexOf(build.firearmId) >= 0); }
function gsxFitT(t, fit, o, fp) { return String(t || "").replace(/\{g\}/g, fit ? fit.gun.name : "").replace(/\{o\}/g, o ? gsxFitName(o) : "").replace(/\{fp\}/g, gsxFitFpName(fp)); }

var gsxFitPlateById = {};
GSX_FIT_PLATES.forEach(function (o) { gsxFitPlateById[o.id] = o; });
// an option of a slot, looked up on the build's own platform (the 1911 keeps its own option index)
function gsxFitKo(b, slot) {
  if (b && b.platform === "m1911") { try { return typeof ju === "function" ? ju(b, slot) || null : null; } catch (e) { return null; } }
  // the hammer-fired platform has its own option table (Bs): the striker pistol's (Ko) is not loaded with it, so a plate's
  // "carries the ..." list on the Beretta 92X Performance threw
  if (b && b.platform === "hammer") { try { return typeof Bs === "function" ? Bs(b, slot) || null : null; } catch (e) { return null; } }
  return Ko(b, slot);
}
function gsxFitName(o) { return o ? (o.short ? o.short : typeof _r === "function" ? _r(o) : o.brand + " " + o.name) : ""; }
function gsxFitList(a) { return a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1]; }
function gsxFitOpticFp(opt) {
  var od = typeof gsxOpticFor === "function" ? gsxOpticFor(opt) : null;
  if (od && od.fp && od.fp.length) return od.fp[0];
  var r = (opt && opt.requires) || [], f = r.map(function (x) { return typeof x === "string" ? x : x && x.standard; }).filter(function (x) { return x && x.indexOf("footprint.") === 0; })[0];
  return f ? f.slice(10) : null;
}
function gsxFitFpName(fp) { return GSX_FIT_FP[fp] || (fp ? fp.toUpperCase() : "its own"); }

// The fit record for a build: its catalog gun is in the table, the build is still on that gun's own kind of frame
// (a 43X frame swapped for a double-stack one is no longer a slimline MOS gun, and the other way round), its slide is
// a factory one (an aftermarket slide brings its own cut), and the platform is the pistol. A 1911 or 2011 in the table
// (its system has m1911: 1, real_fit_1911.js) keeps a factory 1911 slide and its own kind of frame (ds: double-stack).
function gsxFitFor(build) {
  try {
    if (!build || !build.firearmId) return null;
    // the hammer-fired pistol (real_fit_hf.js): a gun in the table on one of the platform's own slides
    if (build.platform === "hammer") {
      var gH = GSX_FIT_GUNS[build.firearmId], sH = gH && GSX_FIT_SYS[gH.sys];
      if (!sH || !sH.hammer) return null;
      var slH = build.picks && build.picks.slide;
      if (slH && !/^(hf-sl-|gx-hf-sl-)/.test(slH)) return null;
      return { gun: gH, sys: sH, id: build.firearmId };
    }
    var m19 = build.platform === "m1911";
    if (build.platform !== "pistol" && !m19) return null;
    var gun = GSX_FIT_GUNS[build.firearmId]; if (!gun) return null;
    var sys = GSX_FIT_SYS[gun.sys]; if (!sys) return null;
    if (!!sys.m1911 !== m19) return null;
    if (m19) {
      var sl19 = build.picks && build.picks.slide;
      if (sl19 && !/^m19-sl-f-/.test(sl19)) return null;
      if (!!sys.ds !== !!(typeof LT === "function" && LT(build))) return null;
      return { gun: gun, sys: sys, id: build.firearmId };
    }
    var slim = typeof t9 === "function" && !!t9(build);
    if (!!sys.slim !== slim) return null;
    var sl = build.picks && build.picks.slide;
    if (sl && !/^(pf-sl-|sl-oem$)/.test(sl)) return null;
    return { gun: gun, sys: sys, id: build.firearmId };
  } catch (e) { return null; }
}
// A plate belongs on this gun: it is in the gun's system and, if its maker lists models, this gun is one of them.
function gsxFitPlateOn(fit, p) { var pp = p && p.p; return !!(fit && pp && pp.gsxPlate && fit.sys.plates.indexOf(p.id) >= 0 && (!pp.guns || pp.guns.indexOf(fit.id) >= 0)); }
function gsxFitBoxRank(p) { return p.p.gsxGunBox ? 0 : p.p.gsxInBox ? 1 : 2; }
// How an optic goes on: "direct", "plate" (with the plates its makers name: the pistol's own first, then the one in
// the optic's box, then the rest in the table's order), or "none" (no documented way)
function gsxFitOptic(fit, opt) {
  if (!fit || !opt) return null;
  var sys = fit.sys;
  if (sys.direct[opt.id]) return { how: "direct", src: sys.direct[opt.id], why: sys.directWhy[opt.id], plates: [] };
  var plates = sys.plates.map(function (id) { return gsxFitPlateById[id]; }).filter(function (p) { return gsxFitPlateOn(fit, p) && p.p.fits.indexOf(opt.id) >= 0; });
  plates.sort(function (a, b) { return gsxFitBoxRank(a) - gsxFitBoxRank(b); });
  return plates.length ? { how: "plate", plates: plates } : { how: "none", plates: [] };
}
function gsxFitSrcOf(k) { return GSX_FIT_SRC[k] || undefined; }

// ---------- verdicts (hook on the base app's gu): the optic and plate slots of a gun in the table
function gsxFitV(state, reasons, headline, extra) {
  var v = zm(state, reasons);
  if (headline) v.headline = headline;
  if (extra) v.gsxFit = extra;
  return v;
}
// The part a firearm ships with fits that firearm: the base app has no fit record for most factory parts, so it said
// "Fit not verified" (and "Check fit") on a gun's own barrel, stock and magazine. Dominic (12-28): the app should tell
// you whether something fits. A clash with another part on the build is still the base app's to report.
function gsxFitFactoryGu(def, build, slot, opt) {
  try {
    if (!def || !build || !build.firearmId || !slot || !opt || typeof gsxIsFacPick !== "function") return null;
    var fac = gsxIsFacPick(def, build, slot.id, opt.id), made = !fac && gsxFitMadeFor(opt, build.firearmId);
    if (!fac && !made) return null;
    if (!(build.picks && build.picks[slot.id] === opt.id) && def.blocked(build, slot.id, opt)) return null;
    var fa = cr(build.firearmId); if (!fa) return null;
    var gun = fa.brand + " " + fa.model;
    if (fac) return gsxFitV("CONFIRMED", [{ code: "gsx.fit.factory", text: "The " + gun + " comes with this part from the factory.", source: (fa.sources && fa.sources[0]) || undefined }], "Fits: comes with the firearm");
    // p.gsxOnlyFa: the part is made for the guns it lists, and is listed only on them (real_home.js); the page it is
    // priced from names the gun it is made for
    var pr = typeof GSX_PRICE !== "undefined" ? GSX_PRICE[opt.id] : null;
    var src = pr && pr.u ? { url: pr.u, publisher: pr.pub || "Seller", kind: "retailer", title: pr.t || (opt.brand + " " + opt.name), retrievedAt: (pr.d || "2026-12-20") + "T12:00:00Z" } : undefined;
    return gsxFitV("CONFIRMED", [{ code: "gsx.fit.madefor", text: (opt.brand && opt.brand !== "Factory" ? opt.brand + " makes" : "This part is made") + (opt.brand && opt.brand !== "Factory" ? " this part" : "") + " for the " + gun + ".", source: src }], "Fits: made for this firearm");
  } catch (e) { return null; }
}
function gsxFitMadeFor(opt, faId) {
  var only = opt && opt.p && opt.p.gsxOnlyFa; if (!only || !faId) return false;
  return Array.isArray(only) ? only.indexOf(faId) >= 0 : only === faId;
}
function gsxFitGu(def, build, slot, opt) {
  var pv = gsxPartsGu(def, build, slot, opt); if (pv) return pv; // real_fit_parts.js: AK furniture and threads, shotgun families
  var fv = gsxFitFactoryGu(def, build, slot, opt); if (fv) return fv;
  if (def && def.id === "revolver") return gsxRvGu(def, build, slot, opt); // real_fit_rv.js
  if (def && gsxLgIs(def.id)) return gsxLgGu(def, build, slot, opt); // real_fit_lg.js (AR-15, bullpup, carbine, shotgun)
  if (def && def.id === "ak") return gsxAkGu(def, build, slot, opt); // real_fit_ak.js
  if (def && def.id === "bolt") return gsxBoltGu(def, build, slot, opt); // real_fit_bolt.js
  if (!def || (def.id !== "pistol" && def.id !== "m1911" && def.id !== "hammer") || !slot || !opt || !build) return null;
  if (slot.id !== "optic" && slot.id !== "opticPlate") return null;
  var fit = gsxFitFor(build);
  var cur = build.picks && build.picks[slot.id] === opt.id;
  if (slot.id === "opticPlate") {
    var pp = opt.p || {};
    // the base 1911's generic plates (made for its RMR-cut slides): its own rules on other 1911s, not on a gun in the table
    if (def.id === "m1911" && !pp.gsxPlate) {
      if (!fit) return null;
      return gsxFitV("INCOMPATIBLE", [{ code: "gsx.fit.incompatible", text: "A generic plate for an RMR-cut 1911 slide. The " + fit.gun.name + "'s " + fit.sys.cutName + " takes the plates its makers name for it.", source: gsxFitSrcOf(fit.sys.cutSrc) }]);
    }
    if (!fit || !gsxFitPlateOn(fit, opt))
      return gsxFitV("INCOMPATIBLE", [{ code: "gsx.fit.incompatible", text: "Made for the " + (pp.slide || "slide its maker names") + (fit && (pp.sys || []).indexOf(fit.gun.sys) >= 0 ? "; its maker does not list the " + fit.gun.name + "." : " only."), source: gsxFitSrcOf((pp.src || [])[0]) }]);
    // the slide's own cut first, in the base app's words (VH: "This slide has no optic cut")
    var noCut = def.blocked(build, "optic", opt);
    if (noCut) return gsxFitV("INCOMPATIBLE", [{ code: "rule.blocked", text: "With the parts in this build: " + noCut + "." }]);
    var o = build.picks.optic ? gsxFitKo(build, "optic") : null, fitsNames = pp.fits.map(function (id) { var x = gsxFitKo({ platform: build.platform, picks: { optic: id } }, "optic"); return x ? gsxFitName(x) : null; }).filter(Boolean);
    var srcR = pp.src.map(function (k, i) { return { code: "gsx.fit.src", text: (pp.srcT && pp.srcT[i]) || (gsxFitKind(k) === "retailer" ? "A retailer's page for this plate (the maker's own page was not checked)." : "The maker's page for this plate."), source: gsxFitSrcOf(k) }; });
    if (!o) return gsxFitV("INCOMPATIBLE", [{ code: "gsx.fit.incompatible", text: "Carries the " + gsxFitList(fitsNames) + ". This build has no optic yet: pick one of them first." }].concat(srcR));
    var r = gsxFitOptic(fit, o);
    if (r && r.how === "direct") return gsxFitV("INCOMPATIBLE", [{ code: "gsx.fit.incompatible", text: "The " + gsxFitName(o) + " mounts straight on the " + fit.gun.name + "'s " + fit.sys.cutName + ": no plate needed." }].concat(srcR));
    if (pp.fits.indexOf(o.id) < 0) return gsxFitV("INCOMPATIBLE", [{ code: "gsx.fit.incompatible", text: "Made for the " + gsxFitList(fitsNames) + ", not the " + gsxFitName(o) + "." }].concat(srcR));
    return gsxFitV("CONFIRMED", [{ code: "gsx.fit.plate", text: (pp.gsxGunBox ? "Comes with the pistol. " : pp.gsxInBox ? "Comes in the box with the " + gsxFitName(o) + ". " : "") + "Made for the " + fit.gun.name + "'s " + fit.sys.cutName + " and the " + gsxFitName(o) + "." }].concat(srcR), "Documented fit: made for this slide and this optic", { how: "plate-ok" });
  }
  // the optic slot
  if (!fit) return null;
  var blocked = cur ? null : def.blocked(build, "optic", opt);
  if (blocked) return null; // the base app's own rule ("This slide has no optic cut") and wording
  var rr = gsxFitOptic(fit, opt), fp = gsxFitOpticFp(opt);
  var cutR = { code: "gsx.fit.cut", text: gsxFitT(fit.sys.cutTxt, fit), source: gsxFitSrcOf(fit.sys.cutSrc) };
  if (rr.how === "direct")
    return gsxFitV("CONFIRMED", [{ code: "gsx.fit.direct", text: gsxFitT(rr.why, fit, opt, fp) + " It mounts straight on, no plate.", source: gsxFitSrcOf(rr.src) }, cutR], "Documented fit: mounts straight on the slide", { how: "direct" });
  if (rr.how === "plate") {
    var reasons = [{ code: "gsx.fit.needs", text: gsxFitT(fit.sys.needs, fit, opt, fp), source: gsxFitSrcOf(fit.sys.cutSrc) }];
    rr.plates.forEach(function (p) { reasons.push({ code: "gsx.fit.plate", text: p.short + (p.p.gsxGunBox ? " (comes with the pistol)" : p.p.gsxInBox ? " (in the optic's box)" : p.p.usd ? " ($" + p.p.usd.toFixed(2) + ")" : "") + ": made for the " + p.p.slide + "; carries the " + p.p.what + ".", source: gsxFitSrcOf(p.p.src[0]) }); });
    if (fp === "k" && fit.sys.mosk) reasons.push({ code: "gsx.fit.mosk", text: fit.sys.mosk, source: gsxFitSrcOf("glockMos") });
    return gsxFitV("CONFIRMED", reasons, "Documented fit with an adapter plate", { how: "plate", plates: rr.plates.map(function (p) { return p.id; }) });
  }
  return gsxFitV("INCOMPATIBLE", [{ code: "gsx.fit.incompatible", text: "None of the adapter plates documented for the " + fit.gun.name + "'s " + fit.sys.cutName + " is made for the " + gsxFitName(opt) + " (" + gsxFitFpName(fp) + " footprint).", source: gsxFitSrcOf(fit.sys.cutSrc) }]);
}
function gsxFitKind(k) { var s = GSX_FIT_SRC[k]; return s ? s.kind : null; }

// Options left out of the lists: optics with no documented way onto this gun's slide (the one on the build stays,
// marked "Does not fit"), and plates made for another gun's slide.
function gsxFitHide(build, slot, opt) {
  try {
    if (!slot || !opt || !build) return false;
    if (typeof gsxFeatOnlyHide === "function" && gsxFeatOnlyHide(build, opt)) return true; // one firearm's own factory part (real_home.js)
    if (build.platform === "revolver") return gsxRvHide(build, slot, opt); // real_fit_rv.js
    if (gsxLgIs(build.platform)) return gsxLgHide(build, slot, opt); // real_fit_lg.js (AR-15, bullpup, carbine, shotgun)
    if (build.platform === "ak") return gsxAkHide(build, slot, opt); // real_fit_ak.js
    if (build.platform === "bolt") return gsxBoltHide(build, slot, opt); // real_fit_bolt.js
    // the hammer-fired pistol: a gun in the table lists its makers' plates and the optics they carry; no plates otherwise
    if (build.platform === "hammer") {
      if (slot.id !== "optic" && slot.id !== "opticPlate") return false;
      var fH = gsxFitFor(build);
      if (slot.id === "opticPlate") return !fH || !gsxFitPlateOn(fH, opt);
      if (!fH) return false;
      var rH = gsxFitOptic(fH, opt);
      return !!rH && rH.how === "none";
    }
    // the 1911: a gun in the table lists its own plates and optics; any other keeps the base app's generic plates
    if (build.platform === "m1911") {
      if (slot.id !== "optic" && slot.id !== "opticPlate") return false;
      var f19 = gsxFitFor(build);
      if (slot.id === "opticPlate") return f19 ? !gsxFitPlateOn(f19, opt) : !!(opt.p && opt.p.gsxPlate);
      if (!f19) return false;
      var r19 = gsxFitOptic(f19, opt);
      return !!r19 && r19.how === "none";
    }
    if (build.platform !== "pistol") return false;
    if (slot.id === "opticPlate") { var fitP = gsxFitFor(build); return !fitP || !gsxFitPlateOn(fitP, opt); }
    // another maker's pistol: no GLOCK-only parts; a GLOCK (or the base GLOCK 19): no stand-ins for other makers
    if (slot.id !== "optic") {
      var ng = gsxFitNonGlock(build);
      // a gun made for GLOCK-pattern magazines (the RXM) lists magazines and base pads as a GLOCK does
      if (ng && GSX_FIT_GLOCK_MAG_SLOTS.indexOf(slot.id) >= 0 && gsxFitGlockMags(build)) ng = false;
      if (ng ? gsxFitGlockOnly(opt) : GSX_FIT_STANDIN.test(opt.id)) return true;
    }
    if (slot.id !== "optic") return false;
    var fit = gsxFitFor(build); if (!fit) return false;
    var r = gsxFitOptic(fit, opt);
    return !!r && r.how === "none";
  } catch (e) { return false; }
}
// The default order of a fit gun's optic list: optics that mount straight on first, then those that need a plate
// (each group keeps the catalog's order). The list's own Sort menu still re-sorts by name, maker or price.
function gsxFitOrder(build, slot, list) {
  try {
    if (!slot || slot.id !== "optic" || !list || list.length < 2) return list;
    if (build && build.platform === "revolver") return gsxRvOrder(build, slot, list); // real_fit_rv.js
    var fit = gsxFitFor(build); if (!fit) return list;
    var rank = function (o) { var r = gsxFitOptic(fit, o); return !r ? 3 : r.how === "direct" ? 0 : r.how === "plate" ? 1 : 2; };
    return list.map(function (o, i) { return { o: o, i: i, r: rank(o) }; }).sort(function (a, b) { return a.r - b.r || a.i - b.i; }).map(function (x) { return x.o; });
  } catch (e) { return list; }
}
// Whether a slot is listed (mode "list") or gets a pin on the 3D model (mode "pin"): the pistol's plate slot only
// on a gun in the table, and its pin only while a plate is on the build. Other platforms are left as they were.
function gsxFitShown(def, slot, mode) {
  try {
    if (def && def.id === "revolver") return gsxRvShown(def, slot, mode); // real_fit_rv.js
    if (def && gsxLgIs(def.id)) return gsxLgShown(def, slot, mode); // real_fit_lg.js (AR-15, bullpup, carbine, shotgun)
    if (def && def.id === "hammer" && slot && slot.id === "opticPlate") {
      var bH = ue.getState().build, fH = gsxFitFor(bH);
      if (!fH || !fH.sys.plates.length) return false;
      return mode === "pin" ? !!(bH.picks && bH.picks.opticPlate) : true;
    }
    if (def && def.id === "m1911" && slot && slot.id === "opticPlate") {
      var b19 = ue.getState().build, f19 = gsxFitFor(b19);
      if (!f19) return true;
      if (!f19.sys.plates.length) return false;
      return mode === "pin" ? !!(b19.picks && b19.picks.opticPlate) : true;
    }
    if (!def || def.id !== "pistol" || !slot) return true;
    var b = ue.getState().build;
    if (slot.id !== "opticPlate") {
      // a slot left with nothing to offer on another maker's pistol (magwells, base pads, controls made for GLOCKs only)
      if (slot.id === "optic" || !b || !b.picks || b.picks[slot.id] || !gsxFitNonGlock(b)) return true;
      return slot.options.some(function (o) { return !gsxFitHide(b, slot, o); });
    }
    var fit = gsxFitFor(b);
    if (!fit || !fit.sys.plates.length) return false;
    return mode === "pin" ? !!(b.picks && b.picks.opticPlate) : true;
  } catch (e) { return true; }
}

// ---------- tags and notes on the option lists
function gsxFitTagEl(text, c, bd) {
  return gsxH("span", { style: { display: "inline-flex", alignItems: "center", fontSize: "11px", lineHeight: "16px", padding: "0 6px", borderRadius: "999px", border: "1px solid " + bd, color: c, whiteSpace: "nowrap" } }, text);
}
function gsxFitTag(v) {
  var f = v && v.gsxFit; if (!f) return null;
  // the long-gun fit's "check" guns (real_fit_lg.js): a rail made for drilled and tapped receivers of the gun's family
  if (f.check && v.state === "UNVERIFIED") return gsxFitTagEl(f.tag || "If drilled and tapped", "#e8c46a", "rgba(232,196,106,.45)");
  if (v.state !== "CONFIRMED") return null;
  if (f.how === "direct") return gsxFitTagEl("Mounts direct", "#3ddc97", "rgba(61,220,151,.45)");
  if (f.how === "plate") return gsxFitTagEl("Needs plate", "#c9d3df", "rgba(180,191,205,.45)");
  // revolvers (real_fit_rv.js): the mount comes in the optic's box, or is sold separately
  if (f.how === "gunplate") return gsxFitTagEl("On factory plate", "#3ddc97", "rgba(61,220,151,.45)");
  if (f.how === "inbox") return gsxFitTagEl("Mount in box", "#3ddc97", "rgba(61,220,151,.45)");
  if (f.how === "mount") return gsxFitTagEl(f.rail ? "Needs rail" : "Needs mount", "#c9d3df", "rgba(180,191,205,.45)");
  // bolt-action rifles (real_fit_bolt.js): on the rifle's own rail, or on a base made for its receiver
  if (f.how === "ownrail") return gsxFitTagEl("On factory rail", "#3ddc97", "rgba(61,220,151,.45)");
  if (f.how === "base") return gsxFitTagEl("Needs base", "#c9d3df", "rgba(180,191,205,.45)");
  return null;
}
// the phone carousel's card: the badge with the tag under it
function gsxFitSw(Sw, v) {
  var t = gsxFitTag(v), b = gsxH(Sw, { state: v.state, v: v });
  return t ? gsxH("span", { style: { display: "inline-flex", flexDirection: "column", alignItems: "flex-start", gap: "3px" } }, b, t) : b;
}
// kind 0: desktop accordion, 1: phone sheet, 2: slot page
function gsxFitNote(slot, kind) {
  try {
    var stR = ue.getState(); if (stR.def && stR.def.id === "revolver") return gsxRvNote(slot, kind, stR); // real_fit_rv.js
    if (stR.def && gsxLgIs(stR.def.id)) return gsxLgNote(slot, kind, stR); // real_fit_lg.js (AR-15, bullpup, carbine, shotgun)
    if (stR.def && stR.def.id === "ak") return gsxAkNote(slot, kind, stR); // real_fit_ak.js
    if (stR.def && stR.def.id === "bolt") return gsxBoltNote(slot, kind, stR); // real_fit_bolt.js
    if (!slot || (slot.id !== "optic" && slot.id !== "opticPlate")) return null;
    var st = ue.getState(); if (!st.def || (st.def.id !== "pistol" && st.def.id !== "m1911" && st.def.id !== "hammer")) return null;
    var fit = gsxFitFor(st.build); if (!fit) return null;
    var cls = kind === 1 ? "px-4 pt-2 text-xs leading-relaxed text-fog-500" : kind === 2 ? "mt-0.5 text-xs leading-relaxed text-fog-400" : "px-1 pb-1 text-xs leading-relaxed text-fog-500";
    var a = gsxH("a", { href: GSX_FIT_SRC[fit.sys.mSrc].url, target: "_blank", rel: "noopener noreferrer", className: "underline underline-offset-2" }, fit.sys.maker);
    if (slot.id === "opticPlate")
      return gsxH("p", { className: cls }, kind === 1 ? "Each plate names its maker and the optics it carries. The one your optic needs is fitted for you." : fit.sys.plateL);
    if (kind === 1) return gsxH("p", { className: cls }, gsxFitT(fit.sys.noteS, fit));
    return gsxH("p", { className: cls }, a, gsxFitT(fit.sys.noteL, fit));
  } catch (e) { return null; }
}

// ---------- prices: C&H's own list price as the maker's price; "In the box" for Holosun's plate
function gsxFitDa(t) {
  var p = t && t.p;
  if (!p || !p.gsxPlate || p.usd == null) return null;
  var s = GSX_FIT_SRC[p.src[0]];
  // a licensed retailer's listed price is a real price (labelled "retail", with the day it was read), not a sample
  return { amount: p.usd, kind: s && s.kind === "retailer" ? "retail" : "msrp", source: s };
}
function gsxFitInBox(stacked, className, t) {
  var gun = !!(t && t.p && t.p.gsxGunBox), kind = t && t.p && t.p.gsxRv ? "revolver" : t && t.p && t.p.gsxBolt ? "rifle" : "pistol";
  var of = t && t.p && t.p.gsxBoxOf; // a part sold as a set with another one (real_home_builds.js): "compensator"
  return gsxH("span", { className: (className ? className + " " : "") + "whitespace-nowrap font-display text-[11px] font-medium text-fog-400",
    title: of ? "Sold as a set with the " + of + ", so it adds nothing to the total" : gun ? "Comes in the box with the " + kind + ", so it adds nothing to the total" : "Comes in the box with the optic, so it adds nothing to the total" },
    of ? (stacked ? "With the " + of : "Sold with the " + of) : gun ? (stacked ? "With the " + kind : "Comes with the " + kind) : (stacked ? "In the box" : "In the optic's box"));
}

// ---------- reconcile (hookpost on the pistol's emt): the plate follows the optic
function gsxFitReconcile(res, before) {
  var b = res && res.build; if (!b || !b.picks || !res.changes) return null;
  if (typeof gsxFeatUnpair === "function") gsxFeatUnpair(res, Ko); // a barrel sold only with its compensator (real_home.js)
  // another maker's pistol: a magazine the base app swapped in to fit the grip is a GLOCK one; use the factory one
  var mg = b.picks.magazine, mgTo = GSX_FIT_MAG_FOR[mg];
  if (mgTo && !(before && before.picks && before.picks.magazine === mg) && gsxFitNonGlock(b) && !gsxFitGlockMags(b)) {
    var mgO = Ko(b, "magazine"), mgN = Ko({ picks: { magazine: mgTo } }, "magazine");
    if (mgO && mgN) {
      b.picks.magazine = mgTo;
      for (var ci = 0; ci < res.changes.length; ci++) res.changes[ci] = String(res.changes[ci]).split(mgO.name).join(mgN.name);
    }
  }
  var picks = b.picks, plate = picks.opticPlate ? Ko(b, "opticPlate") : null, fit = gsxFitFor(b);
  if (!fit) {
    if (picks.opticPlate) { picks.opticPlate = null; if (plate) res.changes.push(gsxFitName(plate) + " removed: it is made for the " + ((plate.p && plate.p.slide) || "slide its maker names") + "."); }
    return null;
  }
  return gsxFitFollow(res, b, fit, Ko);
}
// the plate follows the optic on a gun in the table (pistol and 1911; ko looks options up on the build's platform)
function gsxFitFollow(res, b, fit, ko) {
  var picks = b.picks, plate = picks.opticPlate ? ko(b, "opticPlate") : null;
  var opt = picks.optic ? ko(b, "optic") : null;
  if (!opt) { if (picks.opticPlate) { picks.opticPlate = null; if (plate) res.changes.push("Adapter plate removed: there is no optic on the slide for it to carry."); } return null; }
  var r = gsxFitOptic(fit, opt);
  if (r.how === "none") {
    picks.optic = null; picks.opticPlate = null;
    // a cut with no plates at all (it takes its optics straight on) says so instead of naming plates it does not have
    res.changes.push(gsxFitName(opt) + (fit.sys.plates.length ? " removed: none of the adapter plates documented for the " + fit.gun.name + "'s " + fit.sys.cutName + " is made for it."
      : " removed: the " + fit.gun.name + "'s " + fit.sys.cutName + " takes only the optics documented for it, straight on, and no plate is documented for it."));
    return null;
  }
  if (r.how === "direct") {
    if (picks.opticPlate) { picks.opticPlate = null; res.changes.push("Adapter plate removed: the " + gsxFitName(opt) + " mounts straight on the " + fit.gun.name + "'s " + fit.sys.cutName + "."); }
    return null;
  }
  if (plate && r.plates.some(function (p) { return p.id === plate.id; })) return null;
  var np = r.plates[0];
  picks.opticPlate = np.id;
  res.changes.push(plate
    ? gsxFitName(plate) + " swapped for the " + gsxFitName(np) + ": the " + gsxFitName(opt) + " needs a plate made for it."
    : "Optic plate fitted: the " + gsxFitName(np) + (np.p.gsxGunBox ? ", which comes with the pistol" : np.p.gsxInBox ? ", which comes in the optic's box" : "") + ". " + gsxFitT(fit.sys.fitted, fit, opt, gsxFitOpticFp(opt)));
  return null;
}

// ---------- assemble (hookpost on the pistol's amt): the plate in the cut, the optic on top of it
function gsxFitPlateGeo(fp, slim, Dd) {
  var D = Dd || Ds, T = GSX_FIT_PLATE_T, y0 = D.DECK_Y + 0.02, y1 = D.DECK_Y + T, x0 = D.DECK_X0 + 0.4, x1 = D.DECK_X1 - 0.4, cx = (D.DECK_X0 + D.DECK_X1) / 2;
  // cross-section inside the slide's top corners (the cut is open at the sides)
  var b = new U().add("black", Pe(N([[-12.3, y0, 0], [12.3, y0, 0], [12.3, y0 + 0.45, 0.2], [10.45, y1, 0.7], [-10.45, y1, 0.7], [-12.3, y0 + 0.45, 0.2]]), x0, x1, 0.3));
  // the two screws that hold the plate to the slide, under the optic
  b.add("steel", de(1.5, y1 - 0.2, y1 + 0.12, x0 + 3.2, 0, 12), de(1.5, y1 - 0.2, y1 + 0.12, x1 - 3.2, 0, 12));
  if (fp === "acro") {
    b.add("black", Pe(N([[-8.6, y1 - 0.1], [8.6, y1 - 0.1], [9.6, y1 + 1.6], [-9.6, y1 + 1.6]]), cx - 15, cx + 15, 0.2));
    b.add("steel", Q(1.6, 9.4, 11.4, cx - 9, y1 + 0.8, 10));
  } else {
    var o = fp === "rmr" ? 11.5 : 9, s = fp === "rmr" ? 6.5 : 5;
    b.add("steel", de(1.9, y1 - 0.1, y1 + 1.2, cx - o, s, 12), de(1.9, y1 - 0.1, y1 + 1.2, cx - o, -s, 12), de(1.5, y1 - 0.1, y1 + 0.4, cx + o, 0, 10));
  }
  var g = b.build();
  return slim ? Yg(g, rmt) : g;
}
function gsxFitAssemble(res, build) {
  // a GLOCK's own slide and parts (real_pistol_glock.js)
  try { if (typeof gsxGkPost === "function") gsxGkPost(res, build); } catch (e) { gsxRErr("gsxGkPost", e); }
  // an S&W M&P M2.0's own slide and parts (real_pistol_mp.js)
  try { if (typeof gsxMpPost === "function") gsxMpPost(res, build); } catch (e) { gsxRErr("gsxMpPost", e); }
  // another maker's pistol: the trigger's note describes GLOCK's tab safety; say what holds for any striker pistol
  if (res && res.parts && gsxFitNonGlock(build)) { var tr = res.parts.find(function (p) { return p.key === "trigger"; }); if (tr && !tr.gsxOwnBlurb) tr.blurb = gsxFitTrigBlurb(build); }
  if (!res || !res.parts || !build || !build.picks || !build.picks.opticPlate) return null;
  var plate = Ko(build, "opticPlate");
  if (!plate || !plate.p || !plate.p.gsxPlate || !gsxFitFor(build)) return null;
  var optic = res.parts.find(function (p) { return p.key === "optic"; });
  if (!optic) return null;
  var slim = !!(pT(build).p && pT(build).p.slim), T = GSX_FIT_PLATE_T, fp = plate.p.fp;
  var geo = H("gsx/pistol/plate/" + fp + "/" + slim, function () { return gsxFitPlateGeo(fp, slim); });
  optic.at = [optic.at[0], optic.at[1] + T, optic.at[2]];
  res.parts.push({ key: "optic-plate", name: "Optic plate", group: Pne, blurb: plate.blurb, geo: geo, explode: [30, 128, 0], at: [0, 0, 0], slot: "opticPlate", product: plate });
  // a rear sight that sits in the slide's filler plate (Beretta APX A1 Carry) comes off with it when a plate goes on
  if (gsxFitNoRear(build)) res.parts = res.parts.filter(function (p) { return p.key !== "rear-sight"; });
  if (res.anchors) res.anchors.opticPlate = [(Ds.DECK_X0 + Ds.DECK_X1) / 2 - 14, Ds.DECK_Y + T * 0.5, Ds.HALF_W * (slim ? GH : 1) + 6];
  // an S&W M&P M2.0's own slide (real_pistol_mp.js): the plate drawn to S&W's cut, the optic centred on it
  if (res.gsxMpDeck && typeof gsxMpPlatePost === "function") gsxMpPlatePost(res, optic, fp);
  return null;
}

// A slide whose rear sight sits in the cover (filler) plate of its optic cut (sys.rearOnCover: the Beretta APX A1 Carry,
// Handguns' review; the CZ Shadow 2 OR on the hammer-fired pistol, American Rifleman): with an optic plate on there is no rear sight, so the irons cannot co-witness. The slide is drawn
// without it (gsxFitAssemble) and the co-witness view starts with no iron sights (hook on the base app's
// gsxIronFromBuild).
function gsxFitNoRear(build) {
  // sys.rearOnCoverDirect: optics go straight in that cut, so any optic takes the rear sight's place (SIG P226 XFive)
  if (build && build.picks && build.picks.optic && !build.picks.opticPlate) { var fD = gsxFitFor(build); return !!(fD && fD.sys && fD.sys.rearOnCoverDirect); }
  var fit = build && build.picks && build.picks.opticPlate ? gsxFitFor(build) : null;
  if (!(fit && fit.sys && fit.sys.rearOnCover)) return false;
  // a plate with a rear sight of its own (Canik's #5 and R4C) keeps the irons
  var pl = gsxFitPlateById[build.picks.opticPlate];
  return !(pl && pl.p && pl.p.keepRear);
}
function gsxFitIronFromBuild(plat) {
  try { if ((plat === "pistol" || plat === "m1911" || plat === "hammer") && gsxFitNoRear(ue.getState().build)) return "none"; } catch (e) {}
  return null;
}

// ---------- the mounting panel and the optics guide: GSX_MOUNTS' plates for the systems above come from the table
// (the earlier rows for these systems, gathered from retail guides, are replaced by the checked ones)
var gsxFitInited = false;
function gsxFitInit() {
  if (gsxFitInited) return;
  try {
    if (typeof GSX_MOUNTS === "undefined" || !GSX_MOUNTS || typeof GSX_MOUNT_SRC === "undefined") return;
    gsxFitInited = true;
    var sysIds = Object.keys(GSX_FIT_SYS);
    Object.keys(GSX_FIT_SRC).forEach(function (k) { var s = GSX_FIT_SRC[k]; GSX_MOUNT_SRC["fit:" + k] = { t: s.publisher + ": " + s.title + (s.kind === "retailer" ? " (retailer)" : ""), u: s.url }; });
    if (typeof GSX_SYS_LABEL !== "undefined") sysIds.forEach(function (k) { if (!GSX_SYS_LABEL[k]) GSX_SYS_LABEL[k] = GSX_FIT_SYS[k].label; });
    // "mp-core": the earlier S&W rows, gathered from a retail guide, give way to S&W's own guide (sw-core)
    for (var i = GSX_MOUNTS.length - 1; i >= 0; i--) if (sysIds.indexOf(GSX_MOUNTS[i].sys) >= 0 || GSX_MOUNTS[i].sys === "mp-core") GSX_MOUNTS.splice(i, 1);
    GSX_FIT_PLATES.concat(typeof GSX_FIT_PLATES_1911 !== "undefined" ? GSX_FIT_PLATES_1911 : [], typeof GSX_FIT_PLATES_HF !== "undefined" ? GSX_FIT_PLATES_HF : []).forEach(function (o) {
      var fitsG = [], fps = [];
      o.p.fits.forEach(function (id) { var od = gsxOpticFor({ id: id }); if (od) { fitsG.push(od.id); od.fp.forEach(function (f) { if (fps.indexOf(f) < 0) fps.push(f); }); } });
      o.p.sys.forEach(function (sy) {
        GSX_MOUNTS.push({ id: o.id + (o.p.sys.length > 1 ? ":" + sy : ""), m: o.brand, n: o.name, sys: sy, fp: fps, fitsG: fitsG, guns: o.p.guns, mat: o.p.mat || "Not stated", oz: o.p.oz != null ? o.p.oz : null, usd: o.p.usd, s: "fit:" + o.p.src[0],
          note: "For " + o.p.what + "." + (o.p.gsxGunBox ? " Comes with the pistol." : o.p.gsxInBox ? " Not sold on its own here: it comes in the optic's box." : "") });
      });
    });
  } catch (e) { gsxFitInited = true; }
}
// a plate row is listed for this optic, and (if its maker lists models) for the gun on screen
function gsxFitPlateOk(m, o) {
  if (m.fitsG && o && m.fitsG.indexOf(o.id) < 0) return false;
  if (m.guns) { try { var id = ue.getState().build.firearmId; if (id && m.guns.indexOf(id) < 0) return false; } catch (e) {} }
  return true;
}
// the mounting system shown for a gun in the table (gsxSystemFor)
// the slide on screen, when the gun on screen is this catalog gun
function gsxFitSlideNow(fa) {
  try { var b = ue.getState().build; return b && fa && b.firearmId === fa.id && b.picks ? b.picks.slide || null : null; } catch (e) { return null; }
}
function gsxFitSysFor(fa) {
  var gun = fa && GSX_FIT_GUNS[fa.id], lo = fa && GSX_FIT_LO[fa.id];
  // another maker's model that S&W's (or its maker's) page shows with no optic cut
  if (!gun) {
    if (!lo || /^glock/.test(fa.id) || !(/-plain$/.test(lo.slide || "") || /^m19-sl-f-(govt|cmdr|off|long)$/.test(lo.slide || "") || /^hf-sl-(std|long)$/.test(lo.slide || ""))) return null;
    // a hammer-fired pistol on the base app's optics-ready slide (the owner swapped it in): the base app's own panel
    if (/^hf-sl-optic$/.test(gsxFitSlideNow(fa) || "")) return null;
    // a 1911 on one of the base app's optic-cut slides (the owner swapped it in): the base app's own plate panel
    if (/^m19-sl-f-.*-oc$/.test(gsxFitSlideNow(fa) || "")) return null;
    var nn = GSX_FIT_NONE[fa.id] || {};
    return { sys: null, label: nn.label || "No optic cut on this model", none: true, noneTxt: nn.txt || null, noneSrc: nn.src ? GSX_FIT_SRC[nn.src] || null : null };
  }
  var sys = GSX_FIT_SYS[gun.sys]; if (!sys) return null;
  // the optics that mount straight on, by their optics-guide ids (the panel says so for those only)
  var directG = Object.keys(sys.direct).map(function (id) { var od = typeof gsxOpticFor === "function" ? gsxOpticFor({ id: id }) : null; return od ? od.id : null; }).filter(Boolean);
  var dNote = sys.dNote || (sys.maker === "GLOCK" ? "Mounts straight on this slide's " + gsxFitFpName(sys.cut) + " cut: no plate needed." : sys.maker + "'s fitment guide lists this optic as fitting this slide's cut straight on: no plate needed.");
  return { sys: gun.sys, direct: [], directG: directG, dNote: dNote, label: sys.label };
}
// Before a catalog gun opens (hook on the base app's Om), once per gun: a gun in the fit table gets its optic
// interface, with the maker's page, so the app picks a slide with the optic cut, and no optic on it, as sold; any gun
// in GSX_FIT_LO gets its own factory frame, slide and magazine.
var gsxFitPrepped = {};
function gsxFitPrep(def, faId) {
  try {
    var gun = GSX_FIT_GUNS[faId], lo = GSX_FIT_LO[faId];
    if ((!gun && !lo) || gsxFitPrepped[faId]) return null;
    var fa = typeof cr === "function" ? cr(faId) : null; if (!fa) return null;
    gsxFitPrepped[faId] = 1;
    var add = Object.assign({}, lo || {});
    if (gun) {
      var sys = GSX_FIT_SYS[gun.sys];
      fa.interfaces = fa.interfaces || {};
      if (!(fa.interfaces.optic || []).length) fa.interfaces.optic = [{ standard: sys.std, source: GSX_FIT_SRC[gun.src || sys.cutSrc] }];
      add.optic = null; add.opticPlate = null;
    }
    // a featured build's own factory parts (real_home.js) win over this table's
    fa.loadout = Object.assign({}, fa.loadout || {}, add, (typeof gsxFeatFac === "function" && gsxFeatFac(def, faId)) || {});
  } catch (e) {}
  return null;
}
function gsxFitDirectNote(o, sys) {
  if (!o || !sys || !sys.directG || sys.directG.indexOf(o.id) < 0) return null;
  return gsxH("p", { className: "gsx-d", style: { marginBottom: "6px", color: "#3ddc97" } }, sys.dNote);
}

// ---------- other makers' pistols on the base app's pistol, which is built on the GLOCK 19 (2026-12-18, S&W step)
// Factory stand-ins with no GLOCK name, for the parts a non-GLOCK catalog pistol ships with: a trigger (curved, or
// flat-faced where the maker's page says so), sights (white dot, night, optic height) and magazines by grip size and
// the gun's own capacity. Drawn with the base app's generic shapes.
function gsxFitTriggers() {
  return [
    { id: "gx-tr-factory", brand: "Factory", name: "Factory trigger", price: 25, blurb: "The trigger the pistol ships with, drawn as a generic curved trigger. Each maker builds its trigger safety its own way.", p: { flat: !1, tab: "polymer", shape: "curved" } },
    { id: "gx-tr-factory-flat", brand: "Factory", name: "Factory flat-face trigger", price: 25, blurb: "The flat-faced trigger the pistol ships with (the maker's page says flat face), drawn as a generic flat trigger.", p: { flat: !0, tab: "black", shape: "flat", shoe: "black" } }
  ];
}
function gsxFitSights() {
  return [
    { id: "gx-si-factory", brand: "Factory", name: "Factory white-dot sights", price: 40, blurb: "The standard-height white-dot sights the pistol ships with.", specs: [["Height", "Standard"], ["Dots", "White"]], p: { tall: !1, dot: "white" } },
    { id: "gx-si-factory-night", brand: "Factory", name: "Factory night sights", price: 100, blurb: "The tritium night sights the pistol ships with, at standard height.", specs: [["Height", "Standard"], ["Dots", "Tritium"]], p: { tall: !1, dot: "tritium" } },
    { id: "gx-si-factory-tall", brand: "Factory", name: "Factory optic-height night sights", price: 120, blurb: "Tall tritium night sights the pistol ships with, high enough to see through or past an optic.", specs: [["Height", "Optic / suppressor height"], ["Dots", "Tritium"]], p: { tall: !0, dot: "tritium" } },
    { id: "gx-si-factory-fiber", brand: "Factory", name: "Factory fibre-optic front sight", price: 60, blurb: "The sights the pistol ships with: a fibre-optic front over a black rear. The maker's page gives no fibre colour, so it is drawn red.", specs: [["Height", "Standard"], ["Front", "Fibre optic (colour not given by the maker; drawn red)"]], p: { tall: !1, dot: "fiberRed", front: "fiberRed", rear: "serrated" } },
    // Ruger step (12-19): a tritium front over a plain rear (LCP MAX), and co-witness-height steel sights with a tritium
    // front and a serrated, notched rear (RXM: Ruger's announcement; the serrated rear face from American Rifleman's report)
    { id: "gx-si-factory-tf", brand: "Factory", name: "Factory sights, tritium front", price: 60, blurb: "The sights the pistol ships with: a tritium front sight over a plain black rear.", specs: [["Height", "Standard"], ["Front", "Tritium"], ["Rear", "Plain black"]], p: { tall: !1, dot: "tritium", front: "tritium", rear: "plain" } },
    { id: "gx-si-factory-cw", brand: "Factory", name: "Factory co-witness sights, tritium front", price: 90, blurb: "Steel sights the pistol ships with, tall enough to line up in the lower part of a red dot's window: a tritium front over a serrated, notched black rear.", specs: [["Height", "Co-witness (optic height)"], ["Front", "Tritium"], ["Rear", "Serrated black"]], p: { tall: !0, dot: "tritium", front: "tritium", rear: "serrated" } },
    // Taurus step (12-19): the G3 Tactical's "tall co-witness sights" (Taurus gives no dot colours)
    { id: "gx-si-factory-cwh", brand: "Factory", name: "Factory tall co-witness sights", price: 70, blurb: "Tall steel sights the pistol ships with, high enough to use with a red dot or over a suppressor. The maker's page gives no dot colours, so they are drawn with white dots.", specs: [["Height", "Co-witness (optic / suppressor height)"], ["Dots", "Not given by the maker (drawn white)"]], p: { tall: !0, dot: "white" } },
    // Springfield step (12-19): a tritium front over a rear with a white U outline (Echelon: "Tactical Rack U-Dot"), a
    // fibre-optic front over the same rear (XD-M Elite; no fibre colour on Springfield's pages) and a tritium front over
    // a serrated rear (XD-S Mod.2 3.3" tritium)
    { id: "gx-si-factory-tud", brand: "Factory", name: "Factory sights, tritium front, U-dot rear", price: 60, blurb: "The sights the pistol ships with: a tritium front sight over a rear with a white U outline.", specs: [["Height", "Standard"], ["Front", "Tritium"], ["Rear", "White U outline"]], p: { tall: !1, dot: "tritium", front: "tritium", rear: "u" } },
    { id: "gx-si-factory-fud", brand: "Factory", name: "Factory sights, fibre-optic front, U-dot rear", price: 60, blurb: "The sights the pistol ships with: a fibre-optic front over a rear with a white U outline. The maker's page gives no fibre colour, so it is drawn red.", specs: [["Height", "Standard"], ["Front", "Fibre optic (colour not given by the maker; drawn red)"], ["Rear", "White U outline"]], p: { tall: !1, dot: "fiberRed", front: "fiberRed", rear: "u" } },
    { id: "gx-si-factory-tfs", brand: "Factory", name: "Factory sights, tritium front, serrated rear", price: 60, blurb: "The sights the pistol ships with: a tritium front sight over a serrated black rear.", specs: [["Height", "Standard"], ["Front", "Tritium"], ["Rear", "Serrated black"]], p: { tall: !1, dot: "tritium", front: "tritium", rear: "serrated" } },
    // FN step (12-19): luminescent three-dot sights (509, 509 Midsize), a high-visibility front over a blacked-out rear
    // (509 Compact), all-black co-witness sights (509 Compact and Midsize MRD, 510 and 545 MRD), a fibre-optic front over
    // a blacked-out rear at co-witness height (509 LS Edge; no fibre colour given), raised luminescent sights with an
    // adjustable rear (Five-seveN MRD), and a tritium front in an orange ring over a two-dot rear (Reflex, Reflex MRD) or
    // an all-black U-notch rear (Reflex XL MRD)
    { id: "gx-si-factory-lum", brand: "Factory", name: "Factory luminescent three-dot sights", price: 40, blurb: "The fixed three-dot sights the pistol ships with, their dots in luminescent (glow) paint, drawn white.", specs: [["Height", "Standard"], ["Dots", "Luminescent (drawn white)"]], p: { tall: !1, dot: "white" } },
    { id: "gx-si-factory-hvb", brand: "Factory", name: "Factory sights, high-visibility front, blacked-out rear", price: 40, blurb: "The low-profile sights the pistol ships with: a high-visibility front dot over a blacked-out rear. The maker gives no dot colour, so it is drawn white.", specs: [["Height", "Standard"], ["Front", "High-visibility dot (colour not given by the maker; drawn white)"], ["Rear", "Blacked out"]], p: { tall: !1, dot: "white", front: "white", rear: "plain" } },
    { id: "gx-si-factory-cwb", brand: "Factory", name: "Factory all-black co-witness sights", price: 60, blurb: "Steel sights the pistol ships with, all black and tall enough to line up with a red dot.", specs: [["Height", "Co-witness (optic height)"], ["Front", "Plain black"], ["Rear", "Plain black"]], p: { tall: !0, dot: "none", front: "plain", rear: "plain" } },
    { id: "gx-si-factory-fcw", brand: "Factory", name: "Factory co-witness sights, fibre-optic front", price: 75, blurb: "Sights the pistol ships with, tall enough to line up with a red dot: a fibre-optic front over a blacked-out rear notch. The maker gives no fibre colour, so it is drawn red.", specs: [["Height", "Co-witness (optic height)"], ["Front", "Fibre optic (colour not given by the maker; drawn red)"], ["Rear", "Blacked-out notch"]], p: { tall: !0, dot: "fiberRed", front: "fiberRed", rear: "serrated" } },
    { id: "gx-si-factory-lumcw", brand: "Factory", name: "Factory co-witness sights, luminescent, adjustable rear", price: 70, blurb: "Raised three-dot sights the pistol ships with, high enough to use through some red dots' windows: luminescent (glow) dots, drawn white, and a rear adjustable for windage and elevation.", specs: [["Height", "Co-witness (optic height)"], ["Dots", "Luminescent (drawn white)"], ["Rear", "Adjustable"]], p: { tall: !0, dot: "white" } },
    { id: "gx-si-factory-tor3", brand: "Factory", name: "Factory sights, tritium front with orange ring", price: 70, blurb: "The three-dot sights the pistol ships with: a tritium front insert in an orange painted ring, over a rear with two dots.", specs: [["Height", "Standard"], ["Front", "Tritium, orange ring"], ["Rear", "Two dots"]], p: { tall: !1, dot: "white", front: "ringAmber", rear: "white" } },
    { id: "gx-si-factory-torb", brand: "Factory", name: "Factory sights, tritium front with orange ring, black U-notch rear", price: 70, blurb: "The sights the pistol ships with: a tritium front insert in an orange painted ring, over an all-black, squared U-notch rear.", specs: [["Height", "Standard"], ["Front", "Tritium, orange ring"], ["Rear", "All-black U-notch"]], p: { tall: !1, dot: "tritium", front: "ringAmber", rear: "plain" } },
    // Walther step (12-19): GLOCK-pattern sights like GLOCK's factory ones, a white-dot front over a white U-outline rear
    // (PDP Steel Frame Match: Shooting Illustrated, "similar to factory Glock G34 sights")
    { id: "gx-si-factory-wud", brand: "Factory", name: "Factory sights, white-dot front, U-dot rear", price: 40, blurb: "The GLOCK-pattern sights the pistol ships with: a white-dot front over a rear with a white U outline.", specs: [["Height", "Standard"], ["Front", "White dot"], ["Rear", "White U outline"]], p: { tall: !1, dot: "white", front: "white", rear: "u" } },
    // Beretta step (12-19): the APX A1 Carry's white-dot front post over a plain square-notch rear (Handguns)
    { id: "gx-si-factory-wdn", brand: "Factory", name: "Factory sights, white-dot front, square-notch rear", price: 40, blurb: "The sights the pistol ships with: a white-dot front post over a plain, square-notch rear.", specs: [["Height", "Standard"], ["Front", "White dot"], ["Rear", "Plain square notch"]], p: { tall: !1, dot: "white", front: "white", rear: "plain" } },
    // the last striker pistols (12-19): Steyr's triangle-and-trapezoid sights (Steyr's A2 MF page), the Kel-Tec P15's
    // tritium and fibre front over an adjustable tritium rear (Kel-Tec, Shooting Illustrated), Hi-Point's three-dot
    // sights with a fully adjustable rear (its C9, CF380, JCP and YC9 pages) and the Savage Stance's orange-dot front
    // over a white-dot U-notch rear (American Rifleman)
    { id: "gx-si-factory-tri", brand: "Factory", name: "Factory triangle-and-trapezoid sights", price: 40, blurb: "Steyr's sights: a triangular front that sits in a trapezoid-shaped rear notch, for a quick sight picture. Drawn here as white-dot sights.", specs: [["Height", "Standard"], ["Front", "Triangle"], ["Rear", "Trapezoid notch"]], p: { tall: !1, dot: "white" } },
    { id: "gx-si-factory-tfa", brand: "Factory", name: "Factory sights, tritium and fibre front, adjustable tritium rear", price: 90, blurb: "The sights the pistol ships with: a front that combines a fibre-optic light pipe with tritium, over a rear with tritium that adjusts for windage. Drawn as tritium dots.", specs: [["Height", "Standard"], ["Front", "Tritium and fibre optic"], ["Rear", "Tritium, adjustable"]], p: { tall: !1, dot: "tritium" } },
    { id: "gx-si-factory-adj", brand: "Factory", name: "Factory three-dot sights, adjustable rear", price: 40, blurb: "The three-dot sights the pistol ships with, the rear fully adjustable.", specs: [["Height", "Standard"], ["Dots", "White"], ["Rear", "Fully adjustable"]], p: { tall: !1, dot: "white" } },
    { id: "gx-si-factory-oud", brand: "Factory", name: "Factory sights, orange-dot front, white-dot U-notch rear", price: 40, blurb: "The sights the pistol ships with: an orange-dot front over a U-notch rear with white dots.", specs: [["Height", "Standard"], ["Front", "Orange dot"], ["Rear", "U notch, white dots"]], p: { tall: !1, dot: "white", front: "ringAmber", rear: "u" } },
    // S&W step (12-30): the Performance Center M&P9 Shield Plus with Carry Kit (item 13255). S&W's page says "Fiber optic
    // sights" with no colours; "Front Sight: Fiber Optic Green" and "Rear Sight: Fiber Optic Red" are from the item's
    // listings at the distributor Chattanooga Shooting Supply (SW13255) and at GunBuyer (read 12-30). The base drawing
    // has no rear fibre, so there the rear is drawn plain black.
    { id: "gx-si-factory-fgr", brand: "Factory", name: "Factory fibre-optic sights, green front, red rear", price: 60, blurb: "The sights the pistol ships with: a green fibre-optic front over a red fibre-optic rear.", specs: [["Height", "Standard"], ["Front", "Green fibre optic"], ["Rear", "Red fibre optic"]], p: { tall: !1, dot: "fiberGreen", front: "fiberGreen", rear: "fiberRed" } },
    // S&W step (01-02): the Performance Center M&P9 M2.0 Competitor HD's "tritium/fiber optic" front over a "blacked out
    // serrated U-notch" rear (S&W's page for item 14068; its photos show the fibre green)
    { id: "gx-si-factory-tgfb", brand: "Factory", name: "Factory sights, tritium and green fibre front, blacked-out rear", price: 100, blurb: "The sights the pistol ships with: a front with a green fibre-optic rod and a tritium lamp, over a blacked-out serrated U-notch rear.", specs: [["Height", "Standard"], ["Front", "Tritium and green fibre optic"], ["Rear", "Blacked-out serrated U-notch"]], p: { tall: !1, dot: "fiberGreen", front: "fiberGreen", rear: "serrated" } }
  ];
}
// [id, grip, rounds, end (mm below the grip's top, as the base app's), single-stack width]
var GSX_FIT_MAGS = [["gx-mag-s12", "Subcompact", 12, 58], ["gx-mag-c13", "Compact", 13, 78], ["gx-mag-c15", "Compact", 15, 78], ["gx-mag-f10", "Full-size", 10, 94],
  ["gx-mag-f14", "Full-size", 14, 94], ["gx-mag-f15", "Full-size", 15, 94], ["gx-mag-f16", "Full-size", 16, 94], ["gx-mag-f17", "Full-size", 17, 94], ["gx-mag-f23", "Full-size", 23, 120],
  ["gx-mag-slim7", "Single-stack", 7, 78, 1], ["gx-mag-slim8", "Single-stack", 8, 78, 1], ["gx-mag-slim10s", "Slim micro", 10, 58, 1],
  // SIG step (12-19): the P320's 21-round extended and the .45 Compact's 9; the P322's 20 (.22 LR); the P365 family's
  // slim magazines (12 for the X and XL grip, 17 flush in the XMACRO-size grip, 21 extended)
  ["gx-mag-c9", "Compact", 9, 78], ["gx-mag-f20", "Full-size", 20, 94], ["gx-mag-f21", "Full-size", 21, 110],
  ["gx-mag-slim12", "Slim compact", 12, 78, 1], ["gx-mag-slim17", "Slim full-length", 17, 90, 1], ["gx-mag-slim21", "Slim full-length", 21, 110, 1],
  // CZ step (12-19): the P-10 F's 19-round magazine and the P-10 M's flush 7 (a slim micro grip)
  ["gx-mag-f19", "Full-size", 19, 94], ["gx-mag-slim7s", "Slim micro", 7, 58, 1],
  // Taurus step (12-19): 10, 12 and 17 rounds in a compact grip (G3 and G3X 10-round items, G2c / G3C, THc and G3
  // Tactical), the TaurusTX 22's 22 and the GX4 Carry's slim 15
  ["gx-mag-c10", "Compact", 10, 78], ["gx-mag-c12", "Compact", 12, 78], ["gx-mag-c17", "Compact", 17, 78], ["gx-mag-f22", "Full-size", 22, 94], ["gx-mag-slim15", "Slim compact", 15, 78, 1],
  // Springfield step (12-19): the Hellcat's 11-round flush magazine (slim micro grip), the XD-M Elite 3.8" Compact's 14
  // and the 3" XD Mod.2 Sub-Compact's 13
  ["gx-mag-slim11s", "Slim micro", 11, 58, 1], ["gx-mag-c14", "Compact", 14, 78], ["gx-mag-s13", "Subcompact", 13, 58],
  // HK step (12-19): the VP9SK's 10-round flush magazine (a double-stack subcompact grip)
  ["gx-mag-s10", "Subcompact", 10, 58],
  // Walther step (12-19): the PDP full size's 18 and the 18 with extended base pads in a compact-length grip (PDP Pro SD
  // Compact, F-Series Pro)
  ["gx-mag-f18", "Full-size", 18, 94], ["gx-mag-c18", "Compact", 18, 90],
  // Kel-Tec step (12-19): the PMR30's 30-round .22 WMR magazine, flush in its full-length grip
  ["gx-mag-f30", "Full-size", 30, 94],
  // the last striker pistols (12-19): the Kel-Tec CP33's 33-round .22 LR magazine
  ["gx-mag-f33", "Full-size", 33, 94]];
function gsxFitMags() {
  return GSX_FIT_MAGS.map(function (m) {
    var ext = m[3] > 94, r = { id: m[0], brand: "Factory", name: m[1] + " " + m[2] + "-round " + (ext ? "extended " : "") + "magazine", price: 30,
      blurb: ext ? "Extended magazine that runs below a full-size grip, with the pistol's own capacity." : "Factory magazine for a " + m[1].toLowerCase() + " grip, with the pistol's own capacity.",
      specs: [["Capacity", String(m[2])]], p: { rounds: m[2], end: m[3] } };
    if (m[4]) r.p.style = "slim";
    if (m[2] > 10) { r.regulatory = m[2] > 15 ? ["magazine.over-10", "magazine.over-15"] : ["magazine.over-10"]; r.tags = ["hicap"]; }
    return r;
  });
}
var GSX_FIT_STANDIN = /^gx-(tr-factory|si-factory)|^gx-mag-(s10|s12|s13|c9|c10|c12|c13|c14|c15|c17|c18|f1[0-9]|f2[0-3]|f30|f33|slim7|slim7s|slim8|slim10s|slim11s|slim12|slim15|slim17|slim21)$/;
// Parts made for GLOCK pistols only: by maker, by name, or the base list's GLOCK-pattern parts that say so in their
// blurbs (ZEV's and Faxon's G19 parts, Ameriglo GL sights, Vickers controls, the triggers with a GLOCK-style safety tab).
var GSX_FIT_GLOCK_IDS = ["sl-zev", "bb-flush", "bb-threaded", "pt-zev", "pt-apex", "mw-zev", "pm-comp", "ps-supp", "ps-supp-trit", "pf-ctl-vickers-stop", "pf-ctl-vickers-catch", "pf-ctl-ext-both", "pf-tr-curved-red", "pf-tr-flat-gold"];
var GSX_FIT_GLOCK_RE = /glock|\bG(17|19|19X|22|23|26|34|43|45|48)\b|\bGen ?\d\b|\bGL9\b|\bZ19\b|\bOZ9c\b/i;
function gsxFitGlockOnly(o) { return !!o && (gsxBrandEq(o.brand, "Glock") || GSX_FIT_GLOCK_IDS.indexOf(o.id) >= 0 || GSX_FIT_GLOCK_RE.test(o.name || "")); }
// a catalog pistol by another maker than GLOCK (the base pistol with no catalog gun is the GLOCK 19 it is built on)
function gsxFitNonGlock(build) {
  try { var fa = build && build.firearmId ? cr(build.firearmId) : null; return !!fa && !gsxBrandEq(fa.brand, "Glock"); } catch (e) { return false; }
}
// what a non-GLOCK magazine swap gives instead of a GLOCK magazine (the base app's pick by grip, Jpt)
var GSX_FIT_MAG_FOR = { "pmag-15": "gx-mag-c15", "pmag-17": "gx-mag-f17" };
// the base app's magazine pick for a catalog gun (z2t): a GLOCK picks among GLOCK's own and the base list, not the
// stand-ins; any other maker's gun never gets a GLOCK magazine (SIG step: four SIGs opened with a Magpul GL9 21), except
// one made for GLOCK-pattern magazines (GSX_FIT_GLOCK_MAGS: the Ruger RXM)
function gsxFitMagOnly(fa) {
  if (!fa || typeof gsxBrandEq !== "function") return void 0;
  return gsxBrandEq(fa.brand, "Glock") || GSX_FIT_GLOCK_MAGS.indexOf(fa.id) >= 0 ? function (o) { return !GSX_FIT_STANDIN.test(o.id); } : function (o) { return !gsxFitGlockOnly(o); };
}
// ---------- SIG's own pistol optics (12-19), added to the optics table (GSX_OPTICS, by a rep in hooks.py) so the app
// makes them pistol options like the rest. From SIG's pages, its ROMEO-X manual (circle dot 2 MOA dot + 32 MOA circle;
// COMPACT 1.0 oz, PRO 1.15 oz; up to 20,000 h) and SIG's shop (green versions listed by name). Not in the 2026 top 50.
function gsxFitSigOptics() {
  var ret = function () { return [{ id: "d3", n: "3 MOA dot", k: "dot", s: 3 }, { id: "d6", n: "6 MOA dot", k: "dot", s: 6 }, { id: "cd", n: "2 MOA dot + 32 MOA circle", k: "cdot", s: 2, c: 32 }]; };
  return [
    { id: "sig-romeo1pro", b: "SIG Sauer", n: "ROMEO1PRO", cat: "pistol", fp: ["dpp"], oz: null, em: "open", batt: "CR1632", life: "20,000+ h", cw: "abs", pop: null,
      ret: [{ id: "d3", n: "3 MOA dot", k: "dot", s: 3 }, { id: "d6", n: "6 MOA dot", k: "dot", s: 6 }], col: ["red"], tiers: [["Red 3 or 6 MOA dot", "MSRP $349.99 (SIG SAUER)"]], why: [], src: ["sigR1p"],
      note: "SIG's open red dot for its PRO-cut pistols, with a steel shroud over the aluminium body and a 30 mm lens. SIG: it fits every SIG pistol with the PRO footprint, but not every DeltaPoint Pro cut, because recoil bosses vary." },
    { id: "sig-romeox-pro", b: "SIG Sauer", n: "ROMEO-X PRO", cat: "pistol", fp: ["dpp"], oz: 1.15, em: "open", batt: "CR1632, side-load", life: "Up to 20,000 h (medium setting, dot only)", cw: "abs", pop: null,
      ret: ret(), col: ["red", "green"], tiers: [["3 MOA, 6 MOA or circle dot; red or green", "$429.99 to $489.99 (SIG SAUER)"]], why: ["green"], src: ["sigRxp", "sigRxMan", "sigGreen"],
      note: "SIG's open red dot for the PRO footprint (the DeltaPoint Pro's), in a 7075 aluminium body with a side-loading battery. SIG: suited to the optic-ready P320, P226 and P229." },
    { id: "sig-romeox-compact", b: "SIG Sauer", n: "ROMEO-X COMPACT", cat: "pistol", fp: ["rmsc"], oz: 1.0, em: "open", batt: "CR1632, side-load", life: "Up to 20,000 h (medium setting, dot only)", cw: "abs", pop: null,
      ret: ret(), col: ["red", "green"], tiers: [["3 MOA, 6 MOA or circle dot; red or green", "$379.99 to $439.99 (SIG SAUER)"]], why: ["green"], src: ["sigRxc", "sigRxMan", "sigGreen"],
      note: "SIG's open red dot for the COMPACT footprint (the Shield RMSc's), made for the P365 family. SIG lists it as mounting directly, with no adapter, on the GLOCK G43X and G48, S&W Shield Plus and Equalizer, Springfield Hellcat and Hellcat Pro, Taurus TX22, Canik METE MC9 models and FN Reflex." }
  ];
}
function gsxFitSigOptSrc() {
  return {
    sigR1p: { t: "SIG SAUER: ROMEO1PRO 1x30mm", u: "https://www.sigsauer.com/romeo1pro-1x30-mm.html" },
    sigRxp: { t: "SIG SAUER: ROMEO-X PRO", u: "https://www.sigsauer.com/romeo-x-pro.html" },
    sigRxc: { t: "SIG SAUER: ROMEO-X COMPACT", u: "https://www.sigsauer.com/romeo-x-compact.html" },
    sigRxMan: { t: "SIG SAUER: ROMEO-X COMPACT and PRO operator's manual (reticle sizes, weights, screws)", u: "https://www.sigsauer.com/media/sigsauer/resources/OPERATORS-MANUAL-ROMEO-X-PRO-7403919-01-REV10_WEB-FILE.pdf" },
    sigGreen: { t: "SIG SAUER shop: green-dot ROMEO-X sights", u: "https://www.sigsauer.com/shop/green-circle-dot-reflex-sights" }
  };
}
var GSX_FIT_TRIG_BLURB = "Releases the striker. Most striker pistols build a safety into the trigger itself; its form differs by maker, and this drawing is a generic shoe.";
// What the trigger releases follows the firing system the walkthrough reads from the catalog (real_how.js gsxHwAct and
// gsxHwFm, 12-30): the internal-hammer pistols drawn on this platform (both Shield EZs, whose S&W pages say "ACTION:
// INTERNAL HAMMER FIRED", the LCP MAX, FN Reflex, Security-9 and others) release a hammer. A trigger part whose drawing
// describes it (gsxOwnBlurb, set by the realism drawings) keeps its own note.
var GSX_FIT_TRIG_BLURB_H = "Releases the hammer, which strikes the firing pin. Its safety and pull differ by maker, and this drawing is a generic shoe.";
var GSX_FIT_TRIG_BLURB_N = "Releases the firing mechanism. Its safety and pull differ by maker, and this drawing is a generic shoe.";
function gsxFitTrigBlurb(build) {
  try {
    if (typeof gsxHwAct !== "function" || typeof gsxHwFm !== "function" || typeof gsxHwFaOf !== "function") return GSX_FIT_TRIG_BLURB;
    var fa = gsxHwFaOf(build), fm = gsxHwFm(gsxHwAct("pistol", fa), (fa && fa.id) || "");
    return fm === "hammer" ? GSX_FIT_TRIG_BLURB_H : fm === "striker" ? GSX_FIT_TRIG_BLURB : GSX_FIT_TRIG_BLURB_N;
  } catch (e) { return GSX_FIT_TRIG_BLURB; }
}

try { if (typeof navigator !== "undefined" && navigator.webdriver) window.__gsxFit = { forB: gsxFitFor, optic: function (b, id) { var f = gsxFitFor(b), o = gsxFitKo({ platform: b && b.platform, picks: { optic: id } }, "optic"); var r = gsxFitOptic(f, o); return r ? { how: r.how, plates: r.plates.map(function (p) { return p.id; }) } : null; }, guns: GSX_FIT_GUNS, gu: gsxFitGu, hide: gsxFitHide, shown: gsxFitShown, plates: GSX_FIT_PLATES, plates19: function () { return GSX_FIT_PLATES_1911; }, sys: GSX_FIT_SYS, init: gsxFitInit, iron: function () { return gsxIronFromBuild("pistol"); }, noRear: gsxFitNoRear, sysFor: function () { var S = ue.getState(); return gsxSystemFor(S.def, cr(S.build.firearmId)); }, mounts: function (id) { return gsxMountsFor(gsxOptic(id)).map(function (m) { return m.m + " | " + m.n + " | " + m.sys + " | " + (m.usd == null ? "-" : m.usd) + " | " + m.note; }); } }; } catch (e) {}
