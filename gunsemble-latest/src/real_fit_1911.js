// ---------- optic fit on the 1911 platform (2026-12-19, Dominic: every firearm gets only the optics that fit it).
// The base 1911 treats every optic-cut slide as an RMR cut and fits a generic plate (m19-op-*) for any other
// footprint (its reconcile, Ygt). A 1911 or 2011 in the fit table instead gets its maker's own cut, plates and
// direct-mount optics from the tables in real_fit.js (systems with m1911: 1; ds: 1 for double-stack frames). The
// plates below join the 1911's Optic plate slot (a rep on Wgt in hooks.py); gsxFitReconcile1911 (hookpost on Ygt)
// undoes the generic plate rule on those guns, and gsxFitAssemble1911 (hookpost on Qgt) drops the rear sight where it
// sits on the cut's cover plate and the plate fitted has none.

// ---- sources (read 12-19)
(function () {
  var D = "2026-12-19";
  var ST = function (u, t) { return gsxFitS(u, "Staccato", "manufacturer", t, D); };
  var CH = function (u, t) { return gsxFitS(u, "C&H Precision Weapons", "manufacturer", t, D); };
  var R = function (u, pub, t) { return gsxFitS(u, pub, "retailer", t, D); };
  var O = function (u, pub, t) { return gsxFitS(u, pub, "other", t, D); };
  Object.assign(GSX_FIT_SRC, {
    stcP: ST("https://staccato2011.com/products/staccato-p", "Staccato P: 4.4-inch bull barrel, 17+1, 4140 steel frame; optic ready with standard sights"),
    stcC2: ST("https://staccato2011.com/products/staccato-c2", "Staccato C2: 3.9-inch bull barrel, 16+1, 7075 aluminium frame; free mounting with a red dot and the required optic plate"),
    stcCs: ST("https://staccato2011.com/products/staccato-cs", "Staccato CS: 3.5-inch bull barrel, 15+1, 7075 aluminium frame; free optic mounting (Staccato discontinues the CS from Nov 21, 2025)"),
    stcXc: ST("https://staccato2011.com/products/staccato-xc", "Staccato XC: 5-inch Island Comp barrel, 17+1, 4140 steel frame; optic ready, with cover plates, co-witness height sights for the DeltaPoint Pro and RMR and optic-specific mounting plates included"),
    stcC: ST("https://staccato2011.com/products/staccato-c", "Staccato C: 4-inch bull barrel, 15 or 17 rounds, 7075 aluminium frame; free optic mounting"),
    stcKitRmr: ST("https://staccato2011.com/products/dawson-precision-patented-dpo-trijicon-rmr-rmrhd-sro-eco-mounting-kit", "Dawson Precision DPO Trijicon RMR / RMR HD / SRO Eco mounting kit ($129.95): adapter plate with a .400-inch black rear sight, screws; fits the CS, C, C2, P, XC and XL (V2 and V3 pistols), not the HD line"),
    stcKitHolo: ST("https://staccato2011.com/products/dawson-precision-holosun-507c-508t-507comp-eco-mounting-kit", "Dawson Precision Holosun 507C / 508T / 507Comp Eco mounting kit ($129.95): adapter plate with a .400-inch rear sight, screws; CS, C, C2, P, XC, XL"),
    stcKitAcro: ST("https://staccato2011.com/products/dawson-precision-patented-dpo-aimpoint-acro-eco-mounting-kit", "Dawson Precision DPO Aimpoint ACRO Eco mounting kit ($129.95): adapter plate with a .335-inch co-witness rear sight; CS, C, C2, P, XC, XL"),
    stcKit509: ST("https://staccato2011.com/products/dawson-precision-holosun-509t-eco-mounting-kit", "Dawson Precision Holosun 509T Eco mounting kit ($129.95): adapter plate with a .315-inch co-witness rear sight; CS, C, C2, P, XC, XL; not the 509 ACSS Vulcan"),
    stcKitSig: ST("https://staccato2011.com/products/dawson-precision-patented-dpo-sig-romeo-zero-jpoint-shield-mounting-kit", "Dawson Precision DPO SIG Romeo Zero / JPoint / Shield mounting kit ($159.95): adapter plate with a .240-inch rear sight; for the CS and C2 with carry-height sights"),
    stcKitDpp: ST("https://staccato2011.com/products/dawson-precision-patented-dpo-leupold-deltapoint-pro-mounting-kit", "Dawson Precision DPO Leupold DeltaPoint Pro mounting kit ($49.95): a .555-inch rear sight, DeltaPoint Pro re-zero position pins and hardware, no plate; CS, C, C2, P, XC, XL"),
    stcHdFam: ST("https://staccato2011.com/blog/the-staccato-hd-family", "The Staccato HD family: HD P4 (4-inch bull barrel) and HD P4.5 (4.5-inch sight-block barrel), GLOCK-pattern 18-round magazines, rear sight in front of the optic, HOST optic mounting with model-specific spacers"),
    stcHdC36: ST("https://staccato2011.com/products/staccato-hd-c3-6", "Staccato HD C3.6: 3.6-inch bull barrel, 15-round GLOCK-pattern magazines (most GLOCK 19-size magazines), 7075 aluminium frame; optics attach to the slide with HOST spacer plates"),
    stcHost: ST("https://staccato2011.com/products/staccato-hd-host-mounting-kit", "Staccato HD HOST mounting kit ($74.99): RMR footprint, SRO / RMR HD and DPP plates in 4140 steel (DLC), ACRO P-2 plate in 7075-T6 aluminium; only for the HD C3.6, C4X, P4 and P4.5"),
    mgwHostRmr: R("https://www.midwestgunworks.com/page/mgwi/prod/275-30300-00", "Midwest Gun Works", "Staccato HD HOST RMR footprint optic plate 275-30300-00 ($74.99): Trijicon RMR, Holosun 507C, 507Comp, 508T; 4140 steel, DLC"),
    mgwHostRcr: R("https://www.midwestgunworks.com/page/mgwi/prod/275-30600-00", "Midwest Gun Works", "Staccato HD RCR footprint optic plate 275-30600-00 ($74.99): the Trijicon RCR and RMR share the footprint; 4140 steel, DLC"),
    arStcP: O("https://www.americanrifleman.org/content/review-staccato-2011-p-optic-ready/", "American Rifleman", "Review: Staccato 2011 P Optic Ready"),
    gaStcP4: O("https://gunsamerica.com/digest/staccato-hd-p4-and-p4-5-models-unveiled-shot-show-2025", "GunsAmerica", "New Staccato P4 takes GLOCK mags (SHOT Show 2025): the HD P4 and HD P4.5"),
    recoilC2Duo: O("https://www.recoilweb.com/staccato-c2-duo-three-ways-to-win-172434.html?nonamp=1", "Recoil", "Staccato C2 DUO: three ways to win"),
    chStidRh: CH("https://chpws.com/?p=26188", "STACCATO DUO to Trijicon RMR / RMR HD / SRO / Holosun 407C / 507C / 508C / 508T (STID-RH, $142.95): C, C2, CS, DUO, P, XC, XL"),
    chStidHolok: CH("https://chpws.com/product/staccato-duo-holosun-407k-507k-optics-adapter-plate/", "STACCATO DUO to Holosun 407k / 507k / Vortex Defender CCW (STID-HOLOk, $142.95): C, C2, CS, DUO, P, XC, XL"),
    chStidEps: CH("https://chpws.com/?p=146453", "STACCATO DUO to Holosun EPS / EPS CARRY / SCS CARRY (STID-EPS, $142.95): C, C2, CS, DUO, P, XC, XL"),
    chStid509: CH("https://chpws.com/?p=177520", "STACCATO DUO to Holosun 509T, steel (STID-509T-ST, $129.95): C, C2, CS, DUO, P, XC, XL"),
    chStidAcro: CH("https://chpws.com/?p=220248", "STACCATO DUO to Aimpoint ACRO, steel (STID-ACRO-XL-ST, $129.95): C, C2, CS, DUO, P, XC, XL")
  });
})();

// Springfield (read 12-19)
(function () {
  var D = "2026-12-19";
  var SA = function (u, t) { return gsxFitS(u, "Springfield Armory", "manufacturer", t, D); };
  var O = function (u, pub, t) { return gsxFitS(u, pub, "other", t, D); };
  Object.assign(GSX_FIT_SRC, {
    sprAosPlate: SA("https://store.springfield-armory.com/agency-optic-system-aos-mounting-plate-1911-ds-1911", "Agency Optic System (AOS) mounting plate, 1911 DS / 1911 (PH5077N, $129): plates A12B, A13B, A14B, A15B, A18B and A19B and the optics Springfield lists for each; billet steel, integral rear sight, screws for the 1911 DS"),
    sprAos: SA("https://springfield-armory.com/aos", "Agency Optic System: the 1911 DS Prodigy and the TRP, Operator, Emissary and Ronin AOS models; billet-steel plates with an integral rear sight, sold separately; AOS pistols ship with a cover plate that carries a rear sight"),
    sprProd425: SA("https://www.springfield-armory.com/1911-ds-series-handguns/1911-ds-prodigy-handguns/1911-ds-prodigy-4-25-aos-9mm-handgun", "1911 DS Prodigy 4.25\" AOS 9mm (PH9117AOS): 4.25-inch bull barrel, fibre-optic front, black serrated rear, AOS plates, one 17 and one 20-round magazine"),
    sprProd5: SA("https://www.springfield-armory.com/?p=67714", "1911 DS Prodigy AOS 9mm (PH9119AOS): 5-inch bull barrel, fibre-optic front, black serrated rear, AOS plates, one 17 and one 20-round magazine"),
    egwAos: O("https://egwguns.com/guide-to-aos-optics-cut-plates", "EGW", "AOS optics cut explained: the 1911 DS Prodigy, TRP AOS and Operator AOS share the cut; look for AOS in the Springfield model name"),
    arAos1911: O("https://www.americanrifleman.org/content/springfield-adds-agency-optic-system-to-m1911s", "American Rifleman", "Springfield adds Agency Optic System to M1911s (August 2024): Operator, Emissary and Ronin AOS models"),
    sprDyl: SA("https://www.springfield-armory.com/1911-series-handguns/1911-mil-spec-handguns/defend-your-legacy-series-1911-mil-spec-45-acp-handgun/", "Defend Your Legacy Series 1911 Mil-Spec .45 ACP (PBD9108L): 5-inch barrel, fixed combat 3-dot sights, one 7-round magazine"),
    sprGarr45: SA("https://www.springfield-armory.com/1911-series-handguns/1911-garrison-handguns/1911-garrison-45-acp-handgun/", "1911 Garrison .45 ACP (PX9420): 5-inch barrel, low-profile combat 3-dot sights, one 7-round magazine"),
    sprGarr9: SA("https://www.springfield-armory.com/1911-series-handguns/1911-garrison-handguns/1911-garrison-9mm-handgun/", "1911 Garrison 9mm (PX9419): 5-inch barrel, low-profile combat 3-dot sights, one 9-round magazine"),
    sprEmis: SA("https://www.springfield-armory.com/1911-series-handguns/1911-emissary-handguns/1911-emissary-45-acp-handgun", "1911 Emissary .45 ACP (PX9220L, discontinued): 5-inch bull barrel, square trigger guard, tritium / luminescent front, Tactical Rack U-notch rear, two 8-round magazines"),
    sprRonin: SA("https://www.springfield-armory.com/1911-series-handguns/1911-ronin-handguns/1911-ronin-425-45-acp-handgun/", "1911 Ronin 4.25\" .45 ACP (PX9118L): fibre-optic front, Tactical Rack white-dot rear, barrel bushing, 8-round magazine; the page also lists the Ronin AOS models PX9117LAOS, PX9118LAOS, PX9119LAOS and PX9120LAOS"),
    sprRoninOp: SA("https://www.springfield-armory.com/?p=22767", "Springfield Armory introduces the Ronin Operator 1911 (January 2020): full-size 5-inch, fibre-optic front, tactical rack white-dot rear, 8+1 in .45 ACP"),
    sprTrp: SA("https://www.springfield-armory.com/?p=71900", "1911 TRP Classic .45 ACP (PC9125-FL): 5-inch barrel, two-piece magwell, Tactical Rack 3-dot tritium sights, three 8-round magazines"),
    sprOper: SA("https://www.springfield-armory.com/1911-series-handguns/1911-operator-handguns/", "1911 Operator handguns: AOS models in 4.25-inch and full size, 9mm and .45 ACP, and the PO9230COA; Picatinny rail, tritium front, Tactical Rack rear")
  });
})();
// Kimber (read 12-19)
(function () {
  var D = "2026-12-19";
  var K = function (u, t) { return gsxFitS(u, "Kimber", "manufacturer", t, D); };
  var CH = function (u, t) { return gsxFitS(u, "C&H Precision Weapons", "manufacturer", t, D); };
  var R = function (u, pub, t) { return gsxFitS(u, pub, "retailer", t, D); };
  var O = function (u, pub, t) { return gsxFitS(u, pub, "other", t, D); };
  Object.assign(GSX_FIT_SRC, {
    kimKds9c: K("https://www.kimberamerica.com/kds9c-black-9mm", "KDS9c (Black), item 3100010: 4.09-inch barrel, 15 rounds (two magazines), green fibre-optic front, serrated adjustable rear; optic ready with a removable cover plate; micro optic (RMSc / Holosun K) mounting plates available"),
    siKds9c: O("https://www.shootingillustrated.com/content/review-kimber-kds9c", "Shooting Illustrated", "Review: Kimber KDS9c: the top rear of the slide is a removable optics plate; adjustable rear and fibre-optic front; two 15-round magazines"),
    arKds9c: O("https://www.americanrifleman.org/content/rifleman-review-kimber-kds9c/", "American Rifleman", "Rifleman Review: Kimber KDS9c: slide milled for Shield RMSc-footprint red dots; 4.06-inch barrel whose hood locks into the ejection port, no bushing; 15-round magazines"),
    mgwKimA: R("https://midwestgunworks.com/page/mgwi/prod/4200421", "Midwest Gun Works", "Kimber KDS9c optic plate, fixed rear sight A, RMSc / Holosun K (4200421): steel, serrated black fixed rear sight, mounting parts included, $97"),
    mgwKimB: R("https://www.midwestgunworks.com/page/mgwi/prod/4200422", "Midwest Gun Works", "Kimber KDS9c optic plate, fixed rear sight B, RMR (4200422): steel, serrated black fixed rear sight, for RMR-series red dots, $97"),
    cabKimDoc: R("https://www.cabelas.com/shop/en/kimber-kds9c-dovetail-rear-sight-optic-plate-kit-4341507", "Cabela's", "Kimber KDS9c dovetail rear-sight optic plate kit (Kimber 4200423): Docter footprint, steel, windage-adjustable dovetailed blackout rear sight, $99.99"),
    fgKds9c: R("https://freedomgorilla.com/blogs/news/top-kimber-kds9c-holosun-red-green-dot-sights-how-to-mount-them", "Freedom Gorilla", "Top Kimber KDS9c Holosun sights: a proprietary slide cut and plate system; Kimber's RMR plate for the 407C, 507C and 508T, its modified RMSc plate for the 407K, 507K, EPS and EPS Carry"),
    eoChKdsRmr: R("https://www.eurooptic.com/candh-precision-kimber-kds9c-plate-for-rmr-rmrhd-sro-holosun-407c-507c-508t-507c", "EuroOptic", "C&H Precision Kimber KDS9c plate KMBR-KDS9-RMR-RSR, $142.95: Trijicon RMR, RMR HD, SRO; Holosun 407C, 507C, 508T, 507Comp; 6061-T6 aluminium with a built-in rear sight, a backup once the factory rear sight plate is removed"),
    chKdsK: CH("https://chpws.com/?p=293848", "Kimber KDS9c to Holosun 407K / 507K / EPS / Vortex Defender CCW with built-in rear sight (KMBR-KDS9-RMSc-RSR, $142.95, 6061 aluminium)"),
    chKdsAcro: CH("https://chpws.com/?p=293890", "Kimber KDS9c to Aimpoint ACRO with built-in rear sight, steel (KMBR-KDS9-ACRO-XL-RSR-ST, $129.95)"),
    chKdsDpp: CH("https://chpws.com/?p=339497", "Kimber KDS9c to DeltaPoint Pro / EOTech EFLX / Vortex Defender ST / Defender-XL with no rear sight (KMBR-KDS9-DPP-NRS, $79.99, 6061 aluminium)"),
    abChKds509: R("https://www.ar15.build/products/rear-sight/305110/c-h-precision-kimber-kds9c-steel-plate-for-holosun-509t-w-built-in-rear-sight-kmbr-kds9-509t-788128", "AR15.build", "C&H Precision Kimber KDS9c steel plate for the Holosun 509T with built-in rear sight (KMBR-KDS9-509T-RSR-ST), $129.95"),
    kimCat18: K("https://blog.scopelist.com/wp-content/uploads/2019/01/Kimber-Product-Catalog-2018.pdf", "Kimber product catalog 2018: Custom II 5-inch, Pro Carry II 4-inch, Ultra Carry II 3-inch with a short grip, Custom TLE II with low-profile 3-dot tritium night sights, Micro 9 3.15-inch with white-dot sights, Micro .380 2.75-inch; no model optics-ready"),
    athPro: O("https://athlonoutdoors.com/article/kimber-pro-carry-ii-9mm/", "Athlon Outdoors", "Kimber Pro Carry II 9mm review: 4-inch barrel coned to fit the slide with no bushing, guide rod, 7075-T7 aluminium frame, Kimber's low-profile fixed combat sights"),
    siScp: O("https://www.shootingillustrated.com/content/kimber-super-carry-pro", "Shooting Illustrated", "Kimber Super Carry Pro: 4-inch barrel, aluminium round-heel frame, Meprolight tritium night sights, one 8-round magazine"),
    arM9Rap: O("https://www.americanrifleman.org/content/preview-kimber-micro-9-rapide-black-ice", "American Rifleman", "Preview: Kimber Micro 9 Rapide Black Ice: 3.15-inch barrel, TruGlo TFX Pro day/night sights, lightening cuts in the slide"),
    arM9Oi: O("https://www.americanrifleman.org/content/new-for-2022-kimber-micro-9-black-oi/", "American Rifleman", "New for 2022: Kimber Micro 9 Black OI (optic included): a Swampfox Sentinel red dot on the slide")
  });
})();
// Colt (read 12-19)
(function () {
  var D = "2026-12-19";
  var C = function (u, t) { return gsxFitS(u, "Colt", "manufacturer", t, D); };
  var R = function (u, pub, t) { return gsxFitS(u, pub, "retailer", t, D); };
  var O = function (u, pub, t) { return gsxFitS(u, pub, "other", t, D); };
  Object.assign(GSX_FIT_SRC, {
    coltClassic: C("https://www.colt.com/detail-page/1911-classic-royal-blue/", "1911 Classic Royal Blue: 5-inch barrel, .45 ACP, 7 rounds, checkered rosewood grips"),
    arColtOr: O("https://www.americanrifleman.org/content/new-for-2025-colt-optics-ready-competition-1911s", "American Rifleman", "New for 2025: Colt optics-ready Competition 1911s: optics-cut slide with a cover plate carrying a notched rear sight; plates for RMR, RMSc / 507K and DeltaPoint Pro sights, $99 each"),
    paColtGovOr: R("https://www.primaryarms.com/colt-government-optic-ready-45-acp-1911-5-1x-8rd", "Primary Arms", "Colt Government Optic Ready .45 ACP 1911, 5-inch (O1080CCU-OR): night sights, optics-ready slide, one 8-round magazine"),
    paColtCmdrOr: R("https://www.primaryarms.com/colt-combat-commander-optic-ready-45-acp-1911-4-25-1x-8rd", "Primary Arms", "Colt Combat Commander Optic Ready .45 ACP 1911, 4.25-inch, one 8-round magazine"),
    brColtRail: R("https://www.brownells.com/guns/handguns/semi-auto-handguns/combat-unit-ccu-rail-gun-45-acp-handgun/", "Brownells", "Colt Combat Unit Rail Gun .45 ACP (O1080RGCCU): 5-inch barrel, Picatinny rail, Novak night sights, one 8-round magazine"),
    brColtGcl: R("https://www.brownells.com/guns/handguns/semi-auto-handguns/gold-cup-lite-45-acp-handgun/", "Brownells", "Colt Gold Cup Lite .45 ACP (O5070GCL): 5-inch barrel, fibre-optic front and Bomar-style rear, one 8-round magazine")
  });
})();

// ---- factory parts the base 1911 lacks (12-19), added to its Sights, Magazine and Barrel lists (reps in hooks.py).
// Drawn with the base app's sight shapes; styles added 12-19 (hooks.py, real_m1911.js): "ff" a fibre front over a
// fixed plain rear, "ffw" the same with a white dot either side of the notch, "tf" a tritium front over a plain rear,
// "wf" a gold (brass) bead front over a plain rear, "adj" a plain front blade under an adjustable rear.
var GSX_FIT_M19_SIGHTS = [
  { id: "m19-ps-f-3dot", brand: "Factory", name: "Combat three-dot sights, white dots", price: 50, blurb: "Low-profile fixed sights with a white dot on the front blade and one either side of the rear notch, as many makers fit them at the factory.", p: { style: "novak" } },
  { id: "m19-ps-f-fud", brand: "Factory", name: "Fibre-optic front, black U-notch rear", price: 90, blurb: "A light pipe in the front blade and a plain, serrated black U-notch rear: the bright front sits in the dark notch.", p: { style: "ff" } },
  { id: "m19-ps-f-fwd", brand: "Factory", name: "Fibre-optic front, two white-dot rear", price: 90, blurb: "A light pipe in the front blade and a serrated rear with a white dot either side of the notch, its face squared so the slide can be racked off a belt.", p: { style: "ffw" } },
  { id: "m19-ps-f-tud", brand: "Factory", name: "Tritium front, U-notch rear", price: 110, blurb: "A tritium lamp in the front blade for low light and a plain black U-notch rear with a ledge for racking the slide one-handed.", p: { style: "tf" } },
  { id: "m19-ps-f-fadj", brand: "Factory", name: "Fibre-optic front, adjustable rear", price: 110, blurb: "A light-pipe front blade and a serrated rear sight that adjusts for elevation (some for windage too).", p: { style: "fiber" } },
  // Ruger SR1911 Target ("Adjustable Target"), Wilson Combat Classic (ramp front, Lo-Mount adjustable rear), Rock Island
  // A2 Tac Ultra (Novak front, LPA rear): a plain front blade under an adjustable rear
  { id: "m19-ps-f-adjt", brand: "Factory", name: "Adjustable target sights", price: 120, blurb: "A target rear sight that adjusts to move the point of impact, over a plain black front blade.", p: { style: "adj" } },
  // Dan Wesson Specialist and Vigil: a tritium front over a plain black rear with a ledge
  { id: "m19-ps-f-ttr", brand: "Factory", name: "Tritium front, black tactical rear", price: 100, blurb: "A tritium lamp in the front blade over a plain black rear sight with a flat face (a ledge) for racking the slide one-handed.", p: { style: "tf" } },
  // Wilson Combat SFX9 and CQB, SIG P211-GTO: a fibre front over a plain black fixed rear
  { id: "m19-ps-f-fbr", brand: "Factory", name: "Fibre-optic front, plain black rear", price: 80, blurb: "A light pipe in the front blade over a plain black fixed rear sight: the bright front sits in the dark notch.", p: { style: "ff" } },
  // Nighthawk President: a gold bead front over a Heinie black ledge rear
  { id: "m19-ps-f-gbr", brand: "Factory", name: "Gold bead front, black ledge rear", price: 120, blurb: "A gold bead in the front blade over a plain black ledge rear. The bead is drawn as a light dot.", p: { style: "wf" } }
];
var GSX_FIT_M19_MAGS = [
  { id: "m19-mag-f-7", brand: "Factory", name: "Government 7-round magazine", price: 30, blurb: "Blued seven-round .45 ACP magazine with a flat floorplate, flush with a full-size grip.", p: { rounds: 7, fit: "full", body: "blued", base: "plate", ext: 0, holes: false } },
  { id: "m19-mag-f-9mm9", brand: "Factory", name: "9mm 9-round magazine", price: 35, blurb: "Stainless single-stack 9mm magazine: nine rounds in a full-size 1911 grip.", p: { rounds: 9, fit: "full", body: "stainless", base: "pad", ext: 0, holes: false } },
  { id: "m19-mag-f-7ss", brand: "Factory", name: "Government 7-round magazine, stainless", price: 35, blurb: "Stainless seven-round .45 ACP magazine, flush with a full-size grip.", p: { rounds: 7, fit: "full", body: "stainless", base: "plate", ext: 0, holes: false } },
  { id: "m19-mag-f-8ss", brand: "Factory", name: "Government 8-round magazine, stainless", price: 35, blurb: "Stainless eight-round .45 ACP magazine for a full-size grip, with a slim base pad.", p: { rounds: 8, fit: "full", body: "stainless", base: "pad", ext: 0, holes: false } },
  { id: "m19-mag-f-9mm10", brand: "Factory", name: "9mm 10-round magazine", price: 35, blurb: "Blued single-stack 9mm magazine: ten rounds in a full-size 1911 grip.", p: { rounds: 10, fit: "full", body: "blued", base: "pad", ext: 0, holes: false } },
  { id: "m19-mag-f-ds13", brand: "Factory", name: "Double-stack .45 13-round magazine", price: 55, tags: ["hicap"], regulatory: ["magazine.over-10"], blurb: "Double-stack .45 ACP tube for a wide-frame 1911: thirteen rounds, flush with the grip.", p: { rounds: 13, fit: "ds", body: "black", base: "bigpad", ext: 0, holes: false } },
  { id: "m19-mag-f-ds19", brand: "Factory", name: "Double-stack 19-round magazine (CZ P-10 F pattern)", price: 35, tags: ["hicap"], regulatory: ["magazine.over-10"], blurb: "Steel double-stack 9mm magazine of the CZ P-10 F pattern, which Dan Wesson's DWX takes: nineteen rounds.", p: { rounds: 19, fit: "ds", body: "black", base: "bigpad", ext: 4, holes: false } },
  { id: "m19-mag-f-ds21", brand: "Factory", name: "Double-stack 21-round magazine (P320 pattern)", price: 50, tags: ["hicap"], regulatory: ["magazine.over-10"], blurb: "Steel double-stack 9mm magazine of the SIG P320 pattern, which the P211 takes: twenty-one rounds, flush fit.", p: { rounds: 21, fit: "ds", body: "black", base: "bigpad", ext: 4, holes: false } },
  { id: "m19-mag-f-ds15", brand: "Factory", name: "Double-stack 15-round magazine", price: 55, tags: ["hicap"], regulatory: ["magazine.over-10"], blurb: "Shorter double-stack tube for compact double-stack grips: fifteen rounds of 9mm, flush with the grip.", p: { rounds: 15, fit: "ds", body: "black", base: "bigpad", ext: 0, holes: false } }
];
var GSX_FIT_M19_BARRELS = [
  { id: "m19-bb-f-cmdr-bull", brand: "Factory", name: "Commander bull barrel, 4.25\", bushingless", price: 240, blurb: "Heavy stainless barrel for a Commander-length slide that flares at the muzzle to fit the slide directly; it needs a full-length guide rod.", p: { threaded: false, mat: "stainless", bull: true, lengthIn: 4.25 } }
];

// ---- plates for 1911s and 2011s (the 1911's Optic plate slot)
// Staccato (12-19). The CS, C, C2, P, XC and XL share one optic cut: Staccato's kit pages list exactly these
// ("Only for V2 & V3 line of handguns", not the HD line) and C&H's Staccato DUO plates list them too, with the DUO.
// The optics-ready P's rear sight sits on a removable plate over the cut (American Rifleman), so each Dawson
// Precision kit brings its own rear sight; C&H's plates carry none. The XC comes with its RMR plate and rear sights
// (Staccato's XC page). The HD line (HD C3.6, C4X, P4, P4.5) has HOST: a spacer plate per optic family, the rear
// sight fixed on the slide in front of the optic.
var GSX_FIT_STC_DPO = ["staccato-p", "staccato-c2", "staccato-cs", "staccato-xc", "staccato-c", "staccato-xl"];
var GSX_FIT_STC_HD = ["staccato-p4", "staccato-hd-p4-5", "staccato-hd-c3-6"];
function gsxFitStaccatoPlates() {
  var SD = "Staccato optics-ready slide (CS, C, C2, P, XC, XL)", SU = "Staccato DUO optic cut (C, C2, CS, DUO, P, XC, XL)", SH = "Staccato HD slide (HD C3.6, C4X, P4, P4.5)";
  var kitT = function (t) { return "Staccato's page for this kit: " + t + " Fits the CS, C, C2, P, XC and XL (\"Only for V2 & V3 line of handguns\"), not the HD C3.6, C4X, P4 or P4.5; it will not co-witness with Staccato's older carry-height front sights."; };
  var tP = "American Rifleman: on the optics-ready P, the fixed rear sight is mounted in its own plate on the slide, and the plate and rear sight come off so that slide-mounted optics can be used; adapter plates from Dawson Precision and CHPWS are sold through Staccato's website.";
  var dw = function (o) { return gsxFitPlate(Object.assign({ brand: "Dawson Precision", at: "Staccato", sys: ["stc-dpo"], guns: GSX_FIT_STC_DPO, slide: SD }, o)); };
  var ch = function (o) { return gsxFitPlate(Object.assign({ brand: "C&H Precision Weapons", sys: ["stc-dpo", "stc-duo"], guns: GSX_FIT_STC_DPO.concat(["staccato-c2-duo"]), slide: SU }, o)); };
  var hd = function (o) { return gsxFitPlate(Object.assign({ brand: "Staccato", sys: ["stc-host"], guns: GSX_FIT_STC_HD, slide: SH, usd: 74.99 }, o)); };
  var tCh = "C&H's page for this plate; it lists the Staccato C, C2, CS, DUO, P, XC and XL. No rear sight is listed with it.";
  var tHost = "Staccato's HD HOST mounting kit page: plates for the RMR footprint, the SRO / RMR HD and the DeltaPoint Pro (4140 steel, DLC) and the ACRO P-2 (7075-T6 aluminium), $74.99, only for the HD C3.6, C4X, P4 and P4.5. The RMR and SRO / RMR HD kits use the optic's own screws.";
  return [
    dw({ id: "fit-stc-xc-rmr", name: "XC optic plate for the Trijicon RMR, with rear sight", short: "Staccato XC RMR plate", box: "gun", guns: ["staccato-xc"], fp: "rmr", fits: ["po-rmr"],
      what: "Trijicon RMR", keepRear: "Co-witness height rear sight on the plate",
      blurb: "Staccato packs the XC with cover plates, co-witness height rear sights for the Leupold DeltaPoint Pro and the Trijicon RMR, and optic-specific mounting plates: this is the RMR's plate, with its rear sight.",
      src: ["stcXc", "arStcP"], srcT: ["Staccato's XC page: cover plates and co-witness height sights for the Leupold DeltaPoint Pro and Trijicon RMR are included, along with optic-specific mounting plates.", tP] }),
    dw({ id: "fit-stc-dpo-rmr", name: "DPO Eco mounting kit, for Trijicon RMR, RMR HD, SRO (plate with rear sight)", short: "Dawson Precision RMR / SRO kit", usd: 129.95, fp: "rmr", fits: ["po-rmr", "gx-trij-sro"],
      what: "Trijicon RMR, RMR HD and SRO", keepRear: ".400-inch black rear sight on the plate",
      blurb: "Dawson Precision's kit for the Staccato optic cut, sold by Staccato: an adapter plate for the Trijicon RMR, RMR HD and SRO with its own .400-inch rear sight, and screws.",
      src: ["stcKitRmr", "arStcP"], srcT: [kitT("Trijicon RMR / RMR HD / SRO Eco mounting kit, $129.95: adapter plate with a .400\" tall black rear sight, screws included."), tP] }),
    dw({ id: "fit-stc-dpo-holo", name: "Eco mounting kit, for Holosun 507C, 508T, 507 Comp (plate with rear sight)", short: "Dawson Precision Holosun 507C / 508T kit", usd: 129.95, fp: "rmr", fits: ["po-507c", "gx-holo-508t"],
      what: "Holosun 507C, 508T and 507 Comp", keepRear: ".400-inch rear sight on the plate",
      blurb: "Dawson Precision's kit for Holosun's RMR-pattern 507C, 508T and 507 Comp on the Staccato optic cut, sold by Staccato: a plate with its own .400-inch rear sight, and screws.",
      src: ["stcKitHolo", "arStcP"], srcT: [kitT("Holosun 507C / 508T / 507Comp Eco mounting kit, $129.95: adapter plate with a .400\" rear sight, screws."), tP] }),
    dw({ id: "fit-stc-dpo-acro", name: "DPO Eco mounting kit, for Aimpoint ACRO (plate with rear sight)", short: "Dawson Precision ACRO kit", usd: 129.95, fp: "acro", fits: ["po-acro"],
      what: "Aimpoint ACRO", keepRear: ".335-inch co-witness rear sight on the plate",
      blurb: "Dawson Precision's kit for the Aimpoint ACRO on the Staccato optic cut, sold by Staccato: a plate with the ACRO's clamp and its own .335-inch co-witness rear sight.",
      src: ["stcKitAcro", "arStcP"], srcT: [kitT("Aimpoint ACRO Eco mounting kit, $129.95: adapter plate with a .335\" co-witness rear sight installed."), tP] }),
    dw({ id: "fit-stc-dpo-509", name: "Eco mounting kit, for Holosun 509T (plate with rear sight)", short: "Dawson Precision 509T kit", usd: 129.95, fp: "509t", fits: ["gx-holo-509t"],
      what: "Holosun 509T (not the 509 ACSS Vulcan)", keepRear: ".315-inch co-witness rear sight on the plate",
      blurb: "Dawson Precision's kit for Holosun's enclosed 509T on the Staccato optic cut, sold by Staccato: a plate with its own .315-inch co-witness rear sight.",
      src: ["stcKit509", "arStcP"], srcT: [kitT("Holosun 509T Eco mounting kit, $129.95: adapter plate with a .315\" co-witness rear sight installed; not for the HE509 ACSS Vulcan."), tP] }),
    dw({ id: "fit-stc-dpo-sig", name: "DPO mounting kit, for SIG ROMEO Zero, JPoint, Shield (plate with rear sight)", short: "Dawson Precision ROMEO Zero / Shield kit", usd: 159.95, guns: ["staccato-cs", "staccato-c2"], fp: "rmsc",
      fits: ["gx-sig-r0-elite", "gx-shield-rmsc"], what: "SIG ROMEO Zero pattern (the ROMEOZero Elite here) and Shield RMSc sights", keepRear: ".240-inch rear sight on the plate",
      blurb: "Dawson Precision's kit for small carry sights on the Staccato CS and C2, sold by Staccato: a plate for the SIG ROMEO Zero, JPoint and Shield with its own low .240-inch rear sight. Staccato lists it for the CS and C2 with carry-height sights only.",
      src: ["stcKitSig", "sigR0e"], srcT: ["Staccato's page for this kit: SIG Romeo Zero / JPoint / Shield mounting kit, $159.95: adapter plate with a .240\" rear sight installed and re-zero pins; for the Staccato CS and C2 with the shorter carry-height sights, not the HD line.",
        "SIG lists the ROMEOZero Elite on the Shield RMSc footprint, the ROMEO Zero's."] }),
    ch({ id: "fit-ch-stid-rh", name: "STACCATO DUO plate STID-RH, for Trijicon RMR, SRO; Holosun 407C, 507C, 508T", short: "C&H STID-RH plate", usd: 142.95, mat: "6061 aluminum, hard anodized", fp: "rmr",
      fits: ["po-rmr", "gx-trij-sro", "gx-holo-407c", "po-507c", "gx-holo-508t"], what: "Trijicon RMR, RMR HD and SRO, Holosun 407C, 507C and 508T",
      blurb: "C&H's aluminium plate for RMR-pattern sights on the Staccato optic cut (C&H calls it Staccato DUO). C&H also lists its own COMP and EDC XL sights and the Olight Osight X, not in this catalog.",
      src: ["chStidRh"], srcT: [tCh] }),
    ch({ id: "fit-ch-stid-holok", name: "STACCATO DUO plate STID-HOLOk, for Holosun 407K, 507K; Vortex Defender-CCW", short: "C&H STID-HOLOk plate", usd: 142.95, mat: "6061 aluminum, hard anodized", fp: "k",
      fits: ["gx-holo-407k", "gx-holo-507k", "gx-vortex-def-ccw"], what: "Holosun 407K and 507K, Vortex Defender-CCW",
      blurb: "C&H's aluminium plate for Holosun's K-footprint 407K and 507K and the Vortex Defender-CCW on the Staccato optic cut. C&H: it has no rear sight.",
      src: ["chStidHolok"], srcT: ["C&H's page for this plate: STACCATO DUO to Holosun 407k / 507k / Vortex Defender CCW / C&H EDC / EDC Enclosed / Olight Osight S, $142.95; Staccato C, C2, CS, DUO, P, XC, XL. C&H: the plate has no rear sight."] }),
    ch({ id: "fit-ch-stid-eps", name: "STACCATO DUO plate STID-EPS, for Holosun EPS, EPS Carry, SCS Carry", short: "C&H STID-EPS plate", usd: 142.95, mat: "6061 aluminum, hard anodized", fp: "eps",
      fits: ["gx-holo-eps", "po-eps", "gx-holo-scs-carry"], what: "Holosun EPS, EPS Carry and SCS Carry",
      blurb: "C&H's aluminium plate for Holosun's enclosed EPS, EPS Carry and SCS Carry on the Staccato optic cut.",
      src: ["chStidEps"], srcT: [tCh] }),
    ch({ id: "fit-ch-stid-509", name: "STACCATO DUO steel plate STID-509T-ST, for Holosun 509T", short: "C&H STID-509T plate", usd: 129.95, mat: "Mild steel, black electro-deposition paint", fp: "509t",
      fits: ["gx-holo-509t"], what: "Holosun 509T (not the 509 ACSS Vulcan)",
      blurb: "C&H's steel plate for Holosun's enclosed 509T on the Staccato optic cut. C&H: it does not take the HE509-RD ACSS Vulcan.",
      src: ["chStid509"], srcT: [tCh] }),
    ch({ id: "fit-ch-stid-acro", name: "STACCATO DUO steel plate STID-ACRO-XL-ST, for Aimpoint ACRO", short: "C&H STID-ACRO plate", usd: 129.95, mat: "Mild steel, black electro-deposition paint", fp: "acro",
      fits: ["po-acro"], what: "Aimpoint ACRO P-1 and P-2",
      blurb: "C&H's steel plate with the clamp rail the Aimpoint ACRO locks onto, for the Staccato optic cut (C&H also lists its Duty sights and the Colt MRS-1, not in this catalog).",
      src: ["chStidAcro"], srcT: [tCh] }),
    hd({ id: "fit-stc-hd-rmr", name: "HD HOST plate, RMR footprint: Trijicon RMR; Holosun 507C, 508T, 507 Comp", short: "Staccato HOST RMR plate", mat: "4140 steel, DLC", fp: "rmr",
      fits: ["po-rmr", "po-507c", "gx-holo-508t"], what: "Trijicon RMR, Holosun 507C, 507 Comp and 508T",
      blurb: "Staccato's HOST spacer plate for RMR-footprint sights on the HD pistols; the optic's own screws hold it to the slide.",
      src: ["stcHost", "mgwHostRmr"], srcT: [tHost, "Midwest Gun Works (a retailer) lists Staccato's part 275-30300-00 for the Trijicon RMR, Holosun 507C, 507Comp and 508T."] }),
    hd({ id: "fit-stc-hd-sro", name: "HD HOST plate, for Trijicon SRO and RMR HD", short: "Staccato HOST SRO plate", mat: "4140 steel, DLC", fp: "rmr",
      fits: ["gx-trij-sro"], what: "Trijicon SRO and RMR HD",
      blurb: "Staccato's HOST spacer plate for Trijicon's forward-set SRO and RMR HD on the HD pistols.",
      src: ["stcHost"], srcT: [tHost] }),
    hd({ id: "fit-stc-hd-rcr", name: "HD HOST plate, for Trijicon RCR", short: "Staccato HOST RCR plate", mat: "4140 steel, DLC", fp: "rmr",
      fits: ["po-rcr"], what: "Trijicon RCR",
      blurb: "Staccato's HOST spacer plate for Trijicon's enclosed RCR on the HD pistols (part 275-30600-00).",
      src: ["mgwHostRcr", "stcHdFam"], srcT: ["Midwest Gun Works (a retailer) lists Staccato's HD RCR footprint plate 275-30600-00, $74.99, 4140 steel with a DLC finish; the RCR and RMR share the footprint.", "Staccato: HOST uses model-specific optic spacers."] }),
    hd({ id: "fit-stc-hd-dpp", name: "HD HOST plate, DeltaPoint Pro footprint", short: "Staccato HOST DPP plate", mat: "4140 steel, DLC", fp: "dpp",
      fits: ["gx-leu-dpp", "gx-vortex-def-st", "gx-sig-romeox-pro"], what: "Leupold DeltaPoint Pro, Vortex Defender-ST, SIG ROMEO-X PRO",
      blurb: "Staccato's HOST spacer plate for the Leupold DeltaPoint Pro on the HD pistols. The Defender-ST and ROMEO-X PRO share the DeltaPoint Pro footprint; SIG's ROMEO1PRO is left off (SIG: it does not fit every DeltaPoint Pro cut).",
      src: ["stcHost", "swFit", "sigRxp"], srcT: [tHost, "S&W's fitment guide puts the Vortex Defender-ST on the DeltaPoint Pro footprint.", "SIG: the ROMEO-X PRO is designed for optic-ready pistols with the DeltaPoint Pro footprint."] }),
    hd({ id: "fit-stc-hd-acro", name: "HD HOST plate, for Aimpoint ACRO", short: "Staccato HOST ACRO plate", mat: "7075-T6 aluminum, Type II anodized", fp: "acro",
      fits: ["po-acro"], what: "Aimpoint ACRO P-2",
      blurb: "Staccato's aluminium HOST plate with the clamp rail the Aimpoint ACRO locks onto, for the HD pistols.",
      src: ["stcHost"], srcT: [tHost] })
  ];
}
// Springfield (12-19). The Agency Optic System (AOS) is one cut on the 1911 DS Prodigy and on the AOS versions of the
// TRP, Operator, Emissary and Ronin (Springfield's AOS page; EGW). The pistol ships with a cover plate carrying the
// rear sight; each of Springfield's billet-steel plates has its own rear sight. Springfield's store sells one plate per
// footprint (PH5077N, $129) and lists the optics it tested on each; an optic it does not name is listed only where its
// footprint is documented as that of a named one.
var GSX_FIT_SPR_AOS = ["springfield-armory-prodigy-4-25-9mm", "springfield-armory-prodigy-5-9mm"];
function gsxFitSpringfield1911Plates() {
  var SA = "Springfield Armory", SL = "Springfield AOS slide (1911 DS Prodigy; TRP, Operator, Emissary and Ronin AOS models)";
  var t = "Springfield's store: Agency Optic System (AOS) mounting plate, 1911 DS / 1911, PH5077N, $129, machined from billet steel with an integral rear sight; screws to mount it on the 1911 DS come with it. ";
  var tAos = "Springfield's AOS page: each plate has an integral rear sight for a co-witness, AOS pistols ship with a cover plate carrying a rear sight, and plates are sold separately.";
  var a = function (o) { return gsxFitPlate(Object.assign({ brand: SA, usd: 129, at: SA, sys: ["spr-aos"], guns: GSX_FIT_SPR_AOS, slide: SL, mat: "Billet steel", keepRear: "Integral rear sight on the plate" }, o)); };
  var rmsc = ["gx-shield-rmsc", "gx-sig-r0-elite", "gx-sig-romeox-compact", "gx-olight-osight-se", "gx-vortex-def-ccw"];
  var tR = ["SIG lists the ROMEOZero Elite on the Shield RMSc footprint.", "SIG: the ROMEO-X COMPACT is designed for all pistols using the Shield RMSc footprint.",
    "Olight lists the Osight SE with the RMSc footprint.", "AT3 Tactical (a retailer) lists the Defender-CCW with the RMSc footprint; Vortex's own page names none."];
  return [
    a({ id: "fit-spr-aos-a12b", name: "AOS plate A12B, for Holosun 407K, 507K and Shield RMSc-footprint sights", short: "Springfield AOS plate A12B", fp: "rmsc",
      fits: ["gx-holo-407k", "gx-holo-507k"].concat(rmsc), what: "Holosun 407K and 507K; Shield RMSc, SIG ROMEOZero Elite and ROMEO-X COMPACT, Olight Osight SE, Vortex Defender-CCW",
      blurb: "Springfield's AOS plate for small carry sights. Springfield lists the HEX Wasp, Holosun 407K and 507K (their screws may need modifying) and the Shield RMSc, SMSc and RMS2 on it; the SIG, Olight and Vortex sights here share the Shield RMSc footprint. Springfield does not list Holosun's EPS Carry or SCS Carry, so they are left off.",
      src: ["sprAosPlate", "sprAos", "sigR0e", "sigRxc", "olightSe", "at3Dccw"], srcT: [t + "A12B: HEX Wasp, Holosun 507K-X2 and 407K-X2, Shield RMSc, SMSc and RMS2, Swampfox Sentinel, Bushnell RXC-200 / RXU-200.", tAos].concat(tR) }),
    a({ id: "fit-spr-aos-a13b", name: "AOS plate A13B, for Docter-footprint sights (Burris FastFire, Vortex Venom)", short: "Springfield AOS plate A13B", fp: "docter",
      fits: ["gx-burris-ff3", "gx-vortex-venom"], what: "Docter-footprint sights: Burris FastFire 3, Vortex Venom (the open one)",
      blurb: "Springfield's AOS plate for the Docter footprint. Springfield lists the HEX Dragonfly, Vortex Viper and Burris FastFire 2 and 4 on it; the FastFire 3 and the open Vortex Venom have the same footprint.",
      src: ["sprAosPlate", "sprAos", "sprXdPlate", "egwVenom"], srcT: [t + "A13B: HEX Dragonfly, Vortex Viper (zero lock not reachable), Burris FastFire 2 and 4, Crimson Trace CT RAD Pro (its screws do not fit).", "Springfield's AOS page: the plates cover the RMR, Shield, DeltaPoint Pro and Docter footprints.", "Springfield's XD OSP plate page puts the Burris FastFire 2, 3 and 4 on the Docter footprint.", "EGW: the open Vortex Venom has the Docter / Noblex footprint (the 2025 Venom Enclosed has another)."] }),
    a({ id: "fit-spr-aos-a14b", name: "AOS plate A14B, for Trijicon RMR, SRO; Holosun 407C, 507C, 508T", short: "Springfield AOS plate A14B", fp: "rmr",
      fits: ["po-rmr", "gx-trij-sro", "gx-holo-407c", "po-507c", "gx-holo-508t", "gx-swampfox-kingslayer"], what: "RMR-footprint sights: Trijicon RMR and SRO, Holosun 407C, 507C and 508T, Swampfox Kingslayer",
      blurb: "Springfield's AOS plate for the RMR footprint. Springfield lists the Trijicon RMR and SRO and Holosun's 407C, 507C and 508T on it (some screws may need modifying), and tested the Swampfox Kingslayer on its XD plate for the same footprint. It does not list Trijicon's enclosed RCR, so the RCR is left off.",
      src: ["sprAosPlate", "sprAos", "sprXdPlate"], srcT: [t + "A14B: Trijicon RMR and SRO, Holosun 407C-X2, 507C-X2 and 508T, Riton X3 Tactix, Swampfox Justice, Bushnell RXM-300.", tAos, "Springfield's XD OSP plate page: Plate 3, the Trijicon / Holosun footprint, takes the Swampfox Kingslayer among others."] }),
    a({ id: "fit-spr-aos-a15b", name: "AOS plate A15B, for Leupold DeltaPoint Pro", short: "Springfield AOS plate A15B", fp: "dpp",
      fits: ["gx-leu-dpp", "gx-vortex-def-st", "gx-sig-romeox-pro"], what: "DeltaPoint Pro-footprint sights: Leupold DeltaPoint Pro, Vortex Defender-ST, SIG ROMEO-X PRO",
      blurb: "Springfield's AOS plate for the DeltaPoint Pro footprint. Springfield notes the irons are not visible through a DeltaPoint Pro on it. The Vortex Defender-ST and SIG's ROMEO-X PRO share the footprint; SIG's ROMEO1PRO is left off (SIG: it does not fit every DeltaPoint Pro cut).",
      src: ["sprAosPlate", "sigRxp", "swFit"], srcT: [t + "A15B: Leupold DeltaPoint Pro (irons not visible), EOTech EFLX, Bushnell RXS-250 / RXS-100.", "SIG: the ROMEO-X PRO is designed for optic-ready pistols with the DeltaPoint Pro footprint.", "S&W's fitment guide puts the Vortex Defender-ST on the DeltaPoint Pro footprint."] }),
    a({ id: "fit-spr-aos-a18b", name: "AOS plate A18B, for Aimpoint ACRO", short: "Springfield AOS plate A18B", fp: "acro",
      fits: ["po-acro", "gx-steiner-mps"], what: "Aimpoint ACRO and Steiner MPS",
      blurb: "Springfield's AOS plate with the clamp rail the Aimpoint ACRO locks onto. Springfield's own Echelon chart puts the Steiner MPS on its ACRO-footprint plate too.",
      src: ["sprAosPlate", "sprVisChart"], srcT: [t + "A18B: Aimpoint ACRO.", "Springfield's Echelon fitment chart puts the Aimpoint ACRO and Steiner MPS on the VIS ACRO plate."] }),
    a({ id: "fit-spr-aos-a19b", name: "AOS plate A19B, for Holosun 509T", short: "Springfield AOS plate A19B", fp: "509t",
      fits: ["gx-holo-509t"], what: "Holosun 509T",
      blurb: "Springfield's AOS plate for Holosun's enclosed 509T.",
      src: ["sprAosPlate"], srcT: [t + "A19B: Holosun 509T."] })
  ];
}
// Kimber (12-19). The KDS9c's slide is optics-ready: the top rear of the slide is a removable plate (Shooting
// Illustrated) carrying the rear sight (EuroOptic: C&H's plate is a backup once the factory rear sight plate is
// removed). Kimber sells steel plates with a fixed rear sight (A: RMSc / Holosun K; B: RMR) and a Docter plate with a
// dovetailed rear sight; C&H makes KDS9c plates, all with a rear sight but its DeltaPoint Pro one. Kimber's other
// 1911s in the catalog have no optic cut.
var GSX_FIT_KIM_KDS = ["kimber-kds9c-black", "kimber-kds9c-silver"];
function gsxFitKimber1911Plates() {
  var SL = "Kimber KDS9c optics-ready slide", CH = "C&H Precision Weapons";
  var rmsc = ["gx-shield-rmsc", "gx-sig-r0-elite", "gx-sig-romeox-compact", "gx-olight-osight-se", "gx-vortex-def-ccw"];
  var tR = ["SIG lists the ROMEOZero Elite on the Shield RMSc footprint.", "SIG: the ROMEO-X COMPACT is designed for all pistols using the Shield RMSc footprint.",
    "Olight lists the Osight SE with the RMSc footprint.", "AT3 Tactical (a retailer) lists the Defender-CCW with the RMSc footprint; Vortex's own page names none."];
  var k = function (o) { return gsxFitPlate(Object.assign({ brand: "Kimber", sys: ["kim-kds9c"], guns: GSX_FIT_KIM_KDS, slide: SL }, o)); };
  var c = function (o) { return gsxFitPlate(Object.assign({ brand: CH, sys: ["kim-kds9c"], guns: GSX_FIT_KIM_KDS, slide: SL }, o)); };
  var tK = "Kimber's KDS9c page: optic ready with a removable cover plate; micro optic (RMSc / Holosun K) mounting plates available.";
  return [
    k({ id: "fit-kim-kds-a", name: "KDS9c optic plate A with fixed rear sight, for RMSc and Holosun K sights (4200421)", short: "Kimber KDS9c plate A (RMSc / K)", usd: 97, at: "Midwest Gun Works", mat: "Steel", fp: "rmsc",
      fits: ["gx-holo-407k", "gx-holo-507k", "gx-holo-eps", "po-eps"].concat(rmsc), keepRear: "Fixed serrated black rear sight on the plate",
      what: "Shield RMSc-footprint and Holosun K sights: Holosun 407K, 507K, EPS and EPS Carry; Shield RMSc, SIG ROMEOZero Elite and ROMEO-X COMPACT, Olight Osight SE, Vortex Defender-CCW",
      blurb: "Kimber's own steel plate for small carry sights on the KDS9c, with a fixed rear sight in place of the one on the cover plate. Freedom Gorilla (a retailer) lists Holosun's 407K, 507K, EPS and EPS Carry for it; the SIG, Olight and Vortex sights share the Shield RMSc footprint. Kimber's price is not listed; this is a retailer's.",
      src: ["mgwKimA", "kimKds9c", "fgKds9c", "sigR0e", "sigRxc", "olightSe", "at3Dccw"], srcT: ["Midwest Gun Works (a retailer): Kimber KDS9c Optic Plate Fixed Rear Sight A, RMSc / Holosun K (4200421), $97, steel, serrated black fixed rear sight; a mounting surface for RMSc and Holosun K-series red dots; Kimber KDS9c only.", tK, "Freedom Gorilla (a retailer): Kimber's modified RMSc plate for the KDS9c takes the Holosun 407K, 507K, EPS and EPS Carry."].concat(tR) }),
    k({ id: "fit-kim-kds-b", name: "KDS9c optic plate B with fixed rear sight, for RMR sights (4200422)", short: "Kimber KDS9c plate B (RMR)", usd: 97, at: "Midwest Gun Works", mat: "Steel", fp: "rmr",
      fits: ["po-rmr", "gx-trij-sro", "gx-holo-407c", "po-507c", "gx-holo-508t", "gx-swampfox-kingslayer"], keepRear: "Fixed serrated black rear sight on the plate",
      what: "RMR-footprint sights: Trijicon RMR and SRO, Holosun 407C, 507C and 508T, Swampfox Kingslayer",
      blurb: "Kimber's own steel plate for RMR-pattern sights on the KDS9c, with a fixed rear sight. Freedom Gorilla lists Holosun's 407C, 507C and 508T for it; the SRO and Kingslayer share the RMR footprint (the enclosed RCR is left off). Kimber's price is not listed; this is a retailer's.",
      src: ["mgwKimB", "fgKds9c", "sprXdPlate"], srcT: ["Midwest Gun Works (a retailer): Kimber KDS9c Optic Plate Fixed Rear Sight B, RMR (4200422), $97, steel, serrated black fixed rear sight, for RMR-series red dots; Kimber KDS9c only.", "Freedom Gorilla (a retailer): Kimber's KDS9c RMR plate takes the Holosun 407C, 507C and 508T.", "Springfield's XD OSP plate page lists the Swampfox Kingslayer on the Trijicon / Holosun (RMR) footprint."] }),
    k({ id: "fit-kim-kds-doc", name: "KDS9c dovetail rear-sight optic plate kit, Docter footprint (4200423)", short: "Kimber KDS9c Docter plate kit", usd: 99.99, at: "Cabela's", mat: "Steel", fp: "docter",
      fits: ["gx-vortex-venom"], keepRear: "Windage-adjustable dovetailed blackout rear sight on the plate",
      what: "Docter-footprint sights: Vortex Venom (the open one)",
      blurb: "Kimber's plate kit for Docter-footprint sights on the KDS9c, with a dovetail and a windage-adjustable blackout rear sight, screws and a hex key. Kimber names no optic models for it; the open Vortex Venom has the Docter footprint. Burris's FastFire is not named, so it is left off. The price is a retailer's.",
      src: ["cabKimDoc", "egwVenom"], srcT: ["Cabela's (a retailer): Kimber KDS9c Dovetail Rear-Sight Optic Plate Kit (Kimber 4200423), $99.99, steel, Docter footprint; plate, windage-adjustable dovetailed blackout rear sight, four screws, hex key and thread locker.", "EGW: the open Vortex Venom has the Docter / Noblex footprint (the 2025 Venom Enclosed has another)."] }),
    c({ id: "fit-ch-kds-rmr", name: "KDS9c plate KMBR-KDS9-RMR-RSR, for Trijicon RMR, SRO; Holosun 407C, 507C, 508T (rear sight)", short: "C&H KDS9c RMR plate", usd: 142.95, mat: "6061-T6 aluminum, hard anodized", fp: "rmr",
      fits: ["po-rmr", "gx-trij-sro", "gx-holo-407c", "po-507c", "gx-holo-508t"], keepRear: "Built-in rear sight",
      what: "Trijicon RMR, RMR HD and SRO, Holosun 407C, 507C, 508T and 507 Comp",
      blurb: "C&H's aluminium plate for RMR-pattern sights on the KDS9c, with a rear sight built in to replace the one on Kimber's cover plate.",
      src: ["eoChKdsRmr"], srcT: ["EuroOptic (a retailer): C&H Precision Kimber KDS9c plate KMBR-KDS9-RMR-RSR, $142.95, 6061-T6 aluminium, for the RMR, RMR HD, SRO and Holosun 407C, 507C, 508T and 507Comp, with an integrated rear sight that gives a backup iron sight after the factory rear sight plate is removed."] }),
    c({ id: "fit-ch-kds-k", name: "KDS9c plate KMBR-KDS9-RMSc-RSR, for Holosun 407K, 507K, EPS; Vortex Defender-CCW (rear sight)", short: "C&H KDS9c K plate", usd: 142.95, mat: "6061 aluminum, hard anodized", fp: "k",
      fits: ["gx-holo-407k", "gx-holo-507k", "gx-holo-eps", "gx-vortex-def-ccw"], keepRear: "Built-in rear sight",
      what: "Holosun 407K, 507K and EPS, Vortex Defender-CCW",
      blurb: "C&H's aluminium plate for Holosun's K sights, the full-size EPS and the Vortex Defender-CCW on the KDS9c, with a built-in rear sight. C&H names the EPS, not the EPS Carry.",
      src: ["chKdsK"], srcT: ["C&H's page: Kimber KDS9c to Holosun 407K / 507K / EPS / Vortex Defender CCW / C&H EDC / EDC Enclosed / C&H Max / HNT-R MAX with built-in rear sight (KMBR-KDS9-RMSc-RSR), $142.95, 6061 aluminium; screws for each optic included."] }),
    c({ id: "fit-ch-kds-acro", name: "KDS9c steel plate KMBR-KDS9-ACRO-XL-RSR-ST, for Aimpoint ACRO (rear sight)", short: "C&H KDS9c ACRO plate", usd: 129.95, mat: "Mild steel", fp: "acro",
      fits: ["po-acro"], keepRear: "Built-in rear sight", what: "Aimpoint ACRO",
      blurb: "C&H's steel plate with the clamp rail the Aimpoint ACRO locks onto, for the KDS9c, with a built-in rear sight (C&H also lists its DUTY-XL and the Colt MRS-1, not in this catalog).",
      src: ["chKdsAcro"], srcT: ["C&H's page: Kimber KDS9c to Aimpoint ACRO / C&H DUTY / DUTY-XL with built-in rear sight, steel (KMBR-KDS9-ACRO-XL-RSR-ST), $129.95; Kimber KDS9c only."] }),
    c({ id: "fit-ch-kds-509", name: "KDS9c steel plate KMBR-KDS9-509T-RSR-ST, for Holosun 509T (rear sight)", short: "C&H KDS9c 509T plate", usd: 129.95, mat: "Steel", fp: "509t",
      fits: ["gx-holo-509t"], keepRear: "Built-in rear sight", what: "Holosun 509T",
      blurb: "C&H's steel plate for Holosun's enclosed 509T on the KDS9c, with a built-in rear sight.",
      src: ["abChKds509"], srcT: ["AR15.build (a retailer): C&H Precision Kimber KDS9c steel plate for the Holosun 509T with built-in rear sight (KMBR-KDS9-509T-RSR-ST), $129.95."] }),
    c({ id: "fit-ch-kds-dpp", name: "KDS9c plate KMBR-KDS9-DPP-NRS, for DeltaPoint Pro footprint (no rear sight)", short: "C&H KDS9c DPP plate", usd: 79.99, mat: "6061 aluminum, hard anodized", fp: "dpp",
      fits: ["gx-leu-dpp", "gx-vortex-def-st", "gx-sig-romeox-pro"], what: "DeltaPoint Pro-footprint sights: Leupold DeltaPoint Pro, Vortex Defender-ST, SIG ROMEO-X PRO",
      blurb: "C&H's aluminium plate for the DeltaPoint Pro footprint on the KDS9c. This version has no rear sight, so the pistol has none with it. SIG's ROMEO-X PRO shares the footprint; its ROMEO1PRO is left off (SIG: it does not fit every DeltaPoint Pro cut).",
      src: ["chKdsDpp", "sigRxp"], srcT: ["C&H's page: Kimber KDS9c to Delta Point Pro / EOTech EFLX / Vortex Defender ST / Defender-XL with no rear sight (KMBR-KDS9-DPP-NRS), $79.99, 6061 aluminium; Kimber KDS9c only.", "SIG: the ROMEO-X PRO is designed for optic-ready pistols with the DeltaPoint Pro footprint."] })
  ];
}
// Dan Wesson (12-19). Dan Wesson's optics-ready slides (its optics-ready 1911s such as the Kodiak, and the DWX and
// DWX Compact) share one plate system: CZ-USA sells Dan Wesson plates 1 (RMR / SRO, item 19271), 2 (DeltaPoint Pro /
// Shield RMS, 19272) and 3 (Vortex Viper / Docter, 19273), each titled for the 1911, DWX and DWX C. The rear sight
// sits in the cover plate over the cut (Field & Stream on the Kodiak); TFB: the plates take the standard rear sight
// from the cover. C&H and Impact Machine make plates for the DWX only, without a rear sight.
var GSX_FIT_DW_OR = ["dan-wesson-kodiak", "dan-wesson-dwx"];
function gsxFitDanWesson1911Plates() {
  var DW = "Dan Wesson", SL = "Dan Wesson optics-ready slide (its optics-ready 1911s, DWX and DWX Compact)", SX = "Dan Wesson DWX optics-ready slide";
  var tSi = "Shooting Illustrated on Dan Wesson's optics-ready Specialist: the factory cut takes mounting plates for the Trijicon RMR / SRO / Holosun, Leupold DeltaPoint Pro / Shield RMS and Viper / Docter footprints.";
  var tTfb = "TFB's review of the Specialist Optics-Ready: the plates let you use the standard Novak-style rear sight from the standard cover, or a rear sight of your choice.";
  var d = function (o) { return gsxFitPlate(Object.assign({ brand: DW, at: "retailers", sys: ["dw-or", "dw-dwx"], guns: GSX_FIT_DW_OR, slide: SL, keepRear: "Takes the rear sight from the cover plate" }, o)); };
  return [
    d({ id: "fit-dw-p1", name: "Dan Wesson optic plate 1, for Trijicon RMR, SRO; Holosun 407C, 507C, 508T (19271)", short: "Dan Wesson plate 1 (RMR / SRO)", usd: 75.52, fp: "rmr",
      fits: ["po-rmr", "gx-trij-sro", "gx-holo-407c", "po-507c", "gx-holo-508t", "gx-swampfox-kingslayer"], what: "RMR-footprint sights: Trijicon RMR and SRO, Holosun 407C, 507C and 508T, Swampfox Kingslayer",
      blurb: "Dan Wesson's plate for the RMR footprint, titled for its optics-ready 1911s and the DWX. Shooting Illustrated names the Trijicon RMR and SRO and Holosun's RMR-footprint sights for it; the Kingslayer shares the footprint. Trijicon's enclosed RCR is not named, so it is left off.",
      src: ["bcDwP1", "siDwOr", "tfbDwOr", "sprXdPlate"], srcT: ["Big Country Sporting Goods (a retailer): Dan Wesson Optic Plate Adapter Plate 1, 1911, DWX, DWX C, RMR, SRO (19271), $75.52.", tSi, tTfb, "Springfield's XD OSP plate page lists the Swampfox Kingslayer on the Trijicon / Holosun (RMR) footprint."] }),
    d({ id: "fit-dw-p2", name: "Dan Wesson optic plate 2, for Leupold DeltaPoint Pro (19272)", short: "Dan Wesson plate 2 (DeltaPoint Pro)", usd: 74.95, fp: "dpp",
      fits: ["gx-leu-dpp", "gx-vortex-def-st", "gx-sig-romeox-pro"], what: "DeltaPoint Pro-footprint sights: Leupold DeltaPoint Pro, Vortex Defender-ST, SIG ROMEO-X PRO",
      blurb: "Dan Wesson's plate for the DeltaPoint Pro and Shield RMS footprints. The Vortex Defender-ST and SIG's ROMEO-X PRO share the DeltaPoint Pro footprint; SIG's ROMEO1PRO is left off (SIG: it does not fit every DeltaPoint Pro cut). Shield's full-size RMS is not in this catalog.",
      src: ["eoDwP2", "siDwOr", "tfbDwOr", "sigRxp", "swFit"], srcT: ["EuroOptic (a retailer): CZ-USA Dan Wesson Optic Plate Adapter, Plate 2, DPP, RMS (19272), for DPP and RMS footprint optics, listed at $74.95.", tSi, tTfb, "SIG: the ROMEO-X PRO is designed for optic-ready pistols with the DeltaPoint Pro footprint.", "S&W's fitment guide puts the Vortex Defender-ST on the DeltaPoint Pro footprint."] }),
    d({ id: "fit-dw-p3", name: "Dan Wesson optic plate 3, for Vortex Viper and Docter-footprint sights (19273)", short: "Dan Wesson plate 3 (Viper / Docter)", usd: 74, fp: "docter",
      fits: ["gx-vortex-venom"], what: "Docter-footprint sights: Vortex Venom (the open one)",
      blurb: "Dan Wesson's plate for the Vortex Viper / Docter footprint; the open Vortex Venom has that footprint. Dan Wesson does not name the Burris FastFire, so it is left off.",
      src: ["gdDwP3", "siDwOr", "tfbDwOr", "egwVenom"], srcT: ["The Gun Dock (a retailer): Dan Wesson Optic Plate Adapter Plate 3, 1911, DWX, DWX C, Vortex Viper / DRS footprint (MPN 19273), $74.", tSi, tTfb, "EGW: the open Vortex Venom has the Docter / Noblex footprint (the 2025 Venom Enclosed has another)."] }),
    gsxFitPlate({ id: "fit-ch-dwx-rsh", brand: "C&H Precision", name: "C&H DWX plate, for Trijicon RMR, SRO; Holosun 407C, 507C, 508T (DW-DWX-RSH)", short: "C&H DWX RMR plate", usd: 143.49, at: "C&H Precision", sys: ["dw-dwx"], guns: ["dan-wesson-dwx"], slide: SX, mat: "6061 aluminium", fp: "rmr",
      fits: ["po-rmr", "gx-trij-sro", "gx-holo-407c", "po-507c", "gx-holo-508t"], what: "RMR-footprint sights: Trijicon RMR and SRO, Holosun 407C, 507C and 508T",
      blurb: "C&H's aluminium plate for the DWX's optic cut, for RMR-footprint sights. It carries no rear sight.",
      src: ["chDwx"], srcT: ["C&H's page: Dan Wesson DWX to Trijicon RMR / RMR HD / SRO / Holosun 407C / 507C / 507Comp / 508T / C&H EDC-XL / COMP / Olight Osight X (DW-DWX-RSH), $143.49, 6061 aluminium, for the Dan Wesson DWX."] }),
    gsxFitPlate({ id: "fit-im-dwx-k", brand: "Impact Machine", name: "Impact Machine DWX plate, for Holosun K and Shield RMSc-footprint sights", short: "Impact Machine DWX K / RMSc plate", usd: 119, at: "Optics Spot", sys: ["dw-dwx"], guns: ["dan-wesson-dwx"], slide: SX, mat: "Steel", fp: "rmsc",
      fits: ["gx-holo-407k", "gx-holo-507k", "po-eps", "gx-holo-scs-carry", "gx-shield-rmsc", "gx-sig-r0-elite", "gx-sig-romeox-compact", "gx-olight-osight-se", "gx-vortex-def-ccw"],
      what: "Holosun 407K, 507K, EPS Carry and SCS Carry; Shield RMSc, SIG ROMEOZero Elite and ROMEO-X COMPACT, Olight Osight SE, Vortex Defender-CCW",
      blurb: "A steel plate Impact Machine makes for the DWX optics-ready slide, sold by Optics Spot, for Holosun's K-footprint sights and Shield RMSc-footprint ones. It carries no rear sight.",
      src: ["osDwxK", "sigR0e", "sigRxc"], srcT: ["Optics Spot (a retailer): Dan Wesson DWX Optics Ready plate, Shield RMSc and Holosun K-series footprint, $119, steel, machined by Impact Machine; its list includes the Holosun 407K, 507K, EPS Carry and SCS Carry, Shield RMSc, SIG Romeo Zero and Romeo-X, Olight Osight SE and Vortex Defender CCW.", "SIG lists the ROMEOZero Elite on the Shield RMSc footprint.", "SIG: the ROMEO-X COMPACT is designed for all pistols using the Shield RMSc footprint."] }),
    gsxFitPlate({ id: "fit-im-dwx-acro", brand: "Impact Machine", name: "Impact Machine DWX plate, for Aimpoint ACRO", short: "Impact Machine DWX ACRO plate", usd: 134, at: "Optics Spot", sys: ["dw-dwx"], guns: ["dan-wesson-dwx"], slide: SX, mat: "Steel", fp: "acro",
      fits: ["po-acro"], what: "Aimpoint ACRO",
      blurb: "A steel plate Impact Machine makes for the DWX optics-ready slide, sold by Optics Spot, with the clamp rail the Aimpoint ACRO locks onto. It carries no rear sight.",
      src: ["osDwx"], srcT: ["Optics Spot (a retailer): plates for the Dan Wesson DWX Optics Ready, machined from steel by Impact Machine; the Aimpoint ACRO-footprint plate is $134."] })
  ];
}
var GSX_FIT_PLATES_1911 = [].concat(gsxFitStaccatoPlates(), gsxFitSpringfield1911Plates(), gsxFitKimber1911Plates(), gsxFitDanWesson1911Plates()).map(function (o) { o.category = "optic.mount"; o.requires = []; o.tags = ["gsx", "gsx-plate"]; return o; });
GSX_FIT_PLATES_1911.forEach(function (o) { gsxFitPlateById[o.id] = o; });

// ---- slide systems of 1911s and 2011s (m1911: on the 1911 platform; ds: a double-stack frame)
(function () {
  Object.assign(GSX_FIT_SYS, {
    "stc-dpo": {
      name: "Staccato optic cut (CS, C, C2, P, XC, XL)", maker: "Staccato", mSrc: "stcKitRmr", std: "footprint.stc-dpo", cut: "dpp", cutSrc: "arStcP", m1911: 1, ds: 1, slim: 0, cutName: "optic cut",
      label: "Staccato optic cut: Dawson Precision kits with their own rear sight, or C&H plates",
      cutTxt: "Staccato's optics-ready 2011s (the CS, C, C2, P, XC and XL) share one optic cut. Its fixed rear sight sits on a removable plate over the cut that comes off for an optic (American Rifleman). Staccato sells Dawson Precision kits for it, each a plate with its own rear sight, and a DeltaPoint Pro kit that is only a rear sight and re-zero pins: the DeltaPoint Pro sits in the cut itself. C&H makes plates for the same cut (C&H calls it Staccato DUO) without a rear sight. The kits do not co-witness with Staccato's older carry-height front sights.",
      noteL: " sells Dawson Precision kits for the {g}'s optic cut, each with its own rear sight, and C&H makes plates for it. The DeltaPoint Pro sits in the cut itself; every other optic listed sits on a plate, fitted for you under Optic plate.",
      noteS: "Only optics with a documented fit for the {g} are listed. The DeltaPoint Pro mounts straight on; the rest sit on a plate, fitted for you (Optic plate).",
      plateL: "Staccato sells Dawson Precision kits, each a plate with its own rear sight (the XC comes with its RMR plate); C&H's plates are sold separately and carry no rear sight. The one your optic needs is fitted for you.",
      needs: "The {g}'s optic cut takes the {o} on a plate made for its {fp} footprint (see Optic plate).",
      fitted: "This plate is made for the {o} on the {g}'s optic cut.",
      dNote: "Staccato's DeltaPoint Pro kit for this cut is a rear sight and re-zero pins, with no plate: the DeltaPoint Pro sits in the cut itself.",
      direct: { "gx-leu-dpp": "stcKitDpp" },
      directWhy: { "gx-leu-dpp": "Staccato sells a DeltaPoint Pro kit for the {g}'s cut that is only a .555-inch rear sight and re-zero pins ($49.95), with no plate: the DeltaPoint Pro sits in the cut itself." },
      rearOnCover: 1,
      plates: ["fit-stc-xc-rmr", "fit-stc-dpo-rmr", "fit-stc-dpo-holo", "fit-stc-dpo-acro", "fit-stc-dpo-509", "fit-stc-dpo-sig", "fit-ch-stid-rh", "fit-ch-stid-holok", "fit-ch-stid-eps", "fit-ch-stid-509", "fit-ch-stid-acro"]
    },
    "stc-duo": {
      name: "Staccato DUO optic cut (C2 DUO)", maker: "C&H Precision Weapons", mSrc: "chStidRh", std: "footprint.stc-duo", cut: null, cutSrc: "recoilC2Duo", m1911: 1, ds: 1, slim: 0, cutName: "DUO optic cut",
      label: "Staccato DUO optic cut: C&H plates",
      cutTxt: "The C2 DUO is the C2 with Staccato's DUO optic system, which takes the Leupold DeltaPoint or RMR-footprint sights (Recoil). C&H lists the DUO among the Staccatos its plates fit. Staccato's own Dawson Precision kits are sold for its V2 and V3 pistols, and its pages do not say whether the C2 DUO is one, so they are left off, and so is the DeltaPoint Pro. C&H's plates carry no rear sight.",
      noteL: " makes plates for the {g}'s optic cut (C&H lists the DUO among the Staccatos they fit). Only optics with such a plate are listed; the plate is fitted for you under Optic plate.",
      noteS: "Only optics with a C&H plate for the {g} are listed. Every optic sits on a plate, fitted for you (Optic plate).",
      plateL: "C&H's plates are sold separately. Staccato's own kits are listed for its V2 and V3 pistols only, so they are not shown here. The one your optic needs is fitted for you.",
      needs: "The {g}'s DUO cut takes the {o} on a C&H plate made for its {fp} footprint (see Optic plate).",
      fitted: "This C&H plate is made for the {o} on the {g}'s DUO cut.",
      direct: {}, directWhy: {},
      plates: ["fit-ch-stid-rh", "fit-ch-stid-holok", "fit-ch-stid-eps", "fit-ch-stid-509", "fit-ch-stid-acro"]
    },
    "stc-host": {
      name: "Staccato HD HOST optic system", maker: "Staccato", mSrc: "stcHost", std: "footprint.stc-host", cut: null, cutSrc: "stcHdFam", m1911: 1, ds: 1, slim: 0, cutName: "HOST optic cut",
      label: "Staccato HD HOST: Staccato's spacer plate for each optic family",
      cutTxt: "Staccato's HD pistols (HD C3.6, C4X, P4 and P4.5) use HOST: the optic screws through a spacer plate made for it straight into the slide, with longer, stronger screws. The rear sight is fixed on the slide in front of the optic, so the irons stay with any optic. Staccato sells the plates separately ($74.99): RMR footprint, SRO / RMR HD and DeltaPoint Pro plates in 4140 steel, an ACRO plate in 7075-T6 aluminium, and an RCR plate; they do not fit the CS, C, C2, P, XC or XL.",
      noteL: " makes a HOST plate for each optic family the {g} takes, sold separately. Only optics with such a plate are listed; the plate is fitted for you under Optic plate.",
      noteS: "Only optics with a Staccato HOST plate are listed. Each sits on its plate, fitted for you (Optic plate).",
      plateL: "No plate is listed in the box; Staccato sells each HOST plate separately ($74.99). The rear sight stays on the slide, in front of the optic. The one your optic needs is fitted for you.",
      needs: "The {g}'s HOST cut takes the {o} on Staccato's plate for its {fp} footprint (see Optic plate).",
      fitted: "This Staccato HOST plate is made for the {o} on the {g}.",
      direct: {}, directWhy: {},
      plates: ["fit-stc-hd-rmr", "fit-stc-hd-sro", "fit-stc-hd-rcr", "fit-stc-hd-dpp", "fit-stc-hd-acro"]
    }
  });
  Object.assign(GSX_FIT_GUNS, {
    "staccato-p": { sys: "stc-dpo", name: "Staccato P", src: "arStcP" },
    "staccato-c2": { sys: "stc-dpo", name: "Staccato C2", src: "stcC2" },
    "staccato-cs": { sys: "stc-dpo", name: "Staccato CS", src: "stcKitRmr" },
    "staccato-xc": { sys: "stc-dpo", name: "Staccato XC", src: "stcXc" },
    "staccato-c": { sys: "stc-dpo", name: "Staccato C", src: "stcKitRmr" },
    "staccato-xl": { sys: "stc-dpo", name: "Staccato XL", src: "stcKitRmr" },
    "staccato-c2-duo": { sys: "stc-duo", name: "Staccato C2 DUO", src: "recoilC2Duo" },
    "staccato-p4": { sys: "stc-host", name: "Staccato HD P4", src: "gaStcP4" },
    "staccato-hd-p4-5": { sys: "stc-host", name: "Staccato HD P4.5", src: "stcHdFam" },
    "staccato-hd-c3-6": { sys: "stc-host", name: "Staccato HD C3.6", src: "stcHdC36" }
  });
  // Factory parts on the 1911 platform's own options: the nearest slide length (Government 5", Commander 4.25",
  // Officer 3.5") with the optic cut, the double-stack frame and its 17-round magazine (the platform has no
  // GLOCK-pattern magazine for the HD line yet), a barrel for that slide (a bull barrel, with the full-length guide
  // rod it needs, where Staccato says bull) and plain black sights (Staccato's pages give no sight style). Barrel lengths from Staccato's pages: P 4.4", C2 3.9", CS 3.5", XC 5" (Island Comp),
  // C 4", HD P4 4", HD P4.5 4.5", HD C3.6 3.6"; the XL from its name in Staccato's line (5.4", not checked).
  var L = function (slide, barrel, mag) { var o = { slide: slide, frame: "m19-fr-ds", barrel: barrel, magazine: mag || "m19-mag-f-ds17", sights: "m19-ps-plain" }; if (/bull$|-off$/.test(barrel)) o.guideRod = "m19-gd-f-full"; return o; };
  var G = "m19-sl-f-govt-oc", Cm = "m19-sl-f-cmdr-oc", Of = "m19-sl-f-off-oc";
  Object.assign(GSX_FIT_LO, {
    "staccato-p": L(Cm, "m19-bb-f-cmdr-bull"), "staccato-c2": L(Cm, "m19-bb-f-cmdr-bull"), "staccato-cs": L(Of, "m19-bb-f-off", "m19-mag-f-ds15"),
    "staccato-xc": L(G, "m19-bb-f-govt-bull"), "staccato-c": L(Cm, "m19-bb-f-cmdr-bull"), "staccato-xl": L(G, "m19-bb-f-govt-bull"),
    "staccato-c2-duo": L(Cm, "m19-bb-f-cmdr-bull"), "staccato-p4": L(Cm, "m19-bb-f-cmdr-bull"), "staccato-hd-p4-5": L(Cm, "m19-bb-f-cmdr"),
    "staccato-hd-c3-6": L(Of, "m19-bb-f-off", "m19-mag-f-ds15")
  });
})();

// Springfield 1911s (12-19): the two Prodigys are AOS; the rest are sold without an optic cut, or (Emissary, Ronin,
// TRP, Operator) with and without one, and their catalog entries do not say AOS, so no optic is listed on them.
(function () {
  Object.assign(GSX_FIT_SYS, {
    "spr-aos": {
      name: "Springfield Agency Optic System (AOS)", maker: "Springfield Armory", mSrc: "sprAosPlate", std: "footprint.spr-aos", cut: null, cutSrc: "sprAos", m1911: 1, ds: 1, slim: 0, cutName: "AOS cut",
      label: "Springfield AOS: Springfield's steel plates, each with its own rear sight",
      cutTxt: "Springfield's Agency Optic System (AOS) is the optic cut on the 1911 DS Prodigy and on the AOS versions of its TRP, Operator, Emissary and Ronin 1911s. The pistol ships with a cover plate that carries the rear sight. For an optic, the cover plate comes off and one of Springfield's billet-steel AOS plates goes on: each is made for one footprint and has its own rear sight, so the irons stay in use (with the DeltaPoint Pro, Springfield says they are not visible). Plates are sold separately.",
      noteL: " sells an AOS plate for each footprint the {g} takes, each with its own rear sight. Only optics with such a plate are listed; the plate is fitted for you under Optic plate.",
      noteS: "Only optics Springfield lists for an AOS plate, or that share a listed footprint, are listed. Each sits on its plate, fitted for you (Optic plate).",
      plateL: "No plate is listed in the box: AOS pistols ship with a cover plate carrying the rear sight, and Springfield sells each AOS plate separately ($129), each with its own rear sight. The one your optic needs is fitted for you.",
      needs: "The {g}'s AOS cut takes the {o} on Springfield's AOS plate for its {fp} footprint (see Optic plate).",
      fitted: "This Springfield AOS plate is made for the {o} on the {g}.",
      direct: {}, directWhy: {},
      rearOnCover: 1,
      plates: ["fit-spr-aos-a12b", "fit-spr-aos-a13b", "fit-spr-aos-a14b", "fit-spr-aos-a15b", "fit-spr-aos-a18b", "fit-spr-aos-a19b"]
    }
  });
  Object.assign(GSX_FIT_GUNS, {
    "springfield-armory-prodigy-4-25-9mm": { sys: "spr-aos", name: "1911 DS Prodigy 4.25\"", src: "sprProd425" },
    "springfield-armory-prodigy-5-9mm": { sys: "spr-aos", name: "1911 DS Prodigy", src: "sprProd5" }
  });
  // Factory parts from Springfield's pages. The generic entries (Emissary, Ronin, Ronin Operator, TRP, Operator) get
  // the full-size .45 ACP model's parts: Emissary PX9220L, Ronin Operator press release, TRP Classic PC9125, Operator
  // family page. Bull barrels get the full-length guide rod they need.
  var lo = function (slide, frame, barrel, mag, sights, more) { return Object.assign({ slide: slide, frame: frame, barrel: barrel, magazine: mag, sights: sights }, more || {}); };
  var FL = { guideRod: "m19-gd-f-full" };
  Object.assign(GSX_FIT_LO, {
    "springfield-armory-prodigy-4-25-9mm": lo("m19-sl-f-cmdr-oc", "m19-fr-ds", "m19-bb-f-cmdr-bull", "m19-mag-f-ds17", "m19-ps-f-fud", FL),
    "springfield-armory-prodigy-5-9mm": lo("m19-sl-f-govt-oc", "m19-fr-ds", "m19-bb-f-govt-bull", "m19-mag-f-ds17", "m19-ps-f-fud", FL),
    "springfield-1911-mil-spec-defend-your-legacy": lo("m19-sl-f-govt", "m19-fr-std", "m19-bb-f-govt", "m19-mag-f-7", "m19-ps-f-3dot"),
    "springfield-1911-garrison-45-acp": lo("m19-sl-f-govt", "m19-fr-std", "m19-bb-f-govt", "m19-mag-f-7", "m19-ps-f-3dot"),
    "springfield-1911-garrison-9mm": lo("m19-sl-f-govt", "m19-fr-std", "m19-bb-f-govt", "m19-mag-f-9mm9", "m19-ps-f-3dot"),
    "springfield-armory-1911-emissary": lo("m19-sl-f-govt", "m19-fr-std", "m19-bb-f-govt-bull", "m19-mag-f-8", "m19-ps-f-tud", FL),
    "springfield-armory-1911-ronin": lo("m19-sl-f-govt", "m19-fr-std", "m19-bb-f-govt", "m19-mag-f-8", "m19-ps-f-fwd"),
    "springfield-armory-1911-ronin-operator": lo("m19-sl-f-govt", "m19-fr-std", "m19-bb-f-govt", "m19-mag-f-8", "m19-ps-f-fwd"),
    "springfield-armory-1911-trp": lo("m19-sl-f-govt", "m19-fr-std", "m19-bb-f-govt", "m19-mag-f-8", "m19-ps-night3"),
    "springfield-armory-1911-operator": lo("m19-sl-f-govt", "m19-fr-rail", "m19-bb-f-govt", "m19-mag-f-8", "m19-ps-f-tud")
  });
  var V = "No optic cut on this version";
  var aos = function (what, src) { return { label: V, txt: "Springfield also sells " + what + " with its Agency Optic System (AOS) cut; the item number ends in AOS. This catalog entry does not say it is an AOS model, so no optic is listed.", src: src }; };
  Object.assign(GSX_FIT_NONE, {
    "springfield-armory-1911-emissary": aos("1911 Emissary models (4.25-inch and full size, 9mm and .45 ACP)", "sprAos"),
    "springfield-armory-1911-ronin": aos("1911 Ronin models (4.25-inch and full size, 9mm and .45 ACP)", "sprRonin"),
    "springfield-armory-1911-ronin-operator": aos("1911 Ronin models (4.25-inch and full size, 9mm and .45 ACP)", "sprRonin"),
    "springfield-armory-1911-trp": aos("1911 TRP models (5-inch Rail and 4.25-inch Carry Contour)", "egwAos"),
    "springfield-armory-1911-operator": aos("1911 Operator models (most of the current line, 4.25-inch and full size)", "sprOper")
  });
})();

// Kimber 1911s (12-19): the KDS9c's optic cut takes Kimber's and C&H's plates; the rest have no optic cut.
(function () {
  Object.assign(GSX_FIT_SYS, {
    "kim-kds9c": {
      name: "Kimber KDS9c optic cut", maker: "Kimber", mSrc: "kimKds9c", std: "footprint.kim-kds9c", cut: null, cutSrc: "siKds9c", m1911: 1, ds: 1, slim: 0, cutName: "optic cut",
      label: "Kimber KDS9c optic cut: Kimber's and C&H's plates, most with their own rear sight",
      cutTxt: "The KDS9c's slide is optics-ready: the top rear of the slide is a removable cover plate (Shooting Illustrated) that carries the rear sight. American Rifleman describes the cut as made for Shield RMSc-footprint red dots, and Kimber's page offers mounting plates for RMSc and Holosun K sights. For an optic, the cover plate comes off and a plate made for the optic's footprint goes on: Kimber's steel plates for RMSc / Holosun K and RMR sights each have a fixed rear sight, its Docter plate a dovetailed one; C&H's plates have a rear sight built in, except its DeltaPoint Pro plate.",
      noteL: " sells plates for the {g}'s optic cut, and C&H makes more. Only optics with such a plate are listed; the plate is fitted for you under Optic plate.",
      noteS: "Only optics with a documented KDS9c plate are listed. Each sits on its plate, fitted for you (Optic plate).",
      plateL: "No plate is listed in the box: Kimber's page says mounting plates are available, and C&H sells its own. Most carry a rear sight in place of the cover plate's; with C&H's DeltaPoint Pro plate the pistol has no rear sight. The one your optic needs is fitted for you.",
      needs: "The {g}'s optic cut takes the {o} on a plate made for its {fp} footprint (see Optic plate).",
      fitted: "This plate is made for the {o} on the {g}.",
      direct: {}, directWhy: {},
      rearOnCover: 1,
      plates: ["fit-kim-kds-a", "fit-kim-kds-b", "fit-kim-kds-doc", "fit-ch-kds-rmr", "fit-ch-kds-k", "fit-ch-kds-acro", "fit-ch-kds-509", "fit-ch-kds-dpp"]
    }
  });
  Object.assign(GSX_FIT_GUNS, {
    "kimber-kds9c-black": { sys: "kim-kds9c", name: "Kimber KDS9c", src: "kimKds9c" },
    "kimber-kds9c-silver": { sys: "kim-kds9c", name: "Kimber KDS9c", src: "siKds9c" }
  });
  // Factory parts: Kimber's 2018 catalog for barrel lengths and grip size (Custom 5", Pro 4", Ultra 3" with a short
  // grip, Micro 9 3.15", Micro .380 2.75": the Micros are much smaller than any 1911 here, so they get the Officer
  // parts), reviews for barrels and sights (Pro Carry II: bushingless coned barrel, low-profile fixed combat sights;
  // Super Carry Pro: tritium night sights, 8 rounds; Micro 9 Rapide: TruGlo TFX Pro tritium), the KDS9c's pages.
  var lo = function (slide, frame, barrel, mag, sights, more) { var o = Object.assign({ slide: slide, frame: frame, barrel: barrel, magazine: mag }, more || {}); if (sights) o.sights = sights; return o; };
  var FL = { guideRod: "m19-gd-f-full" };
  Object.assign(GSX_FIT_LO, {
    "kimber-kds9c-black": lo("m19-sl-f-cmdr-oc", "m19-fr-ds", "m19-bb-f-cmdr-bull", "m19-mag-f-ds15", "m19-ps-f-fadj", FL),
    "kimber-kds9c-silver": lo("m19-sl-f-cmdr-oc", "m19-fr-ds", "m19-bb-f-cmdr-bull", "m19-mag-f-ds15", "m19-ps-f-fadj", FL),
    "kimber-custom-ii": lo("m19-sl-f-govt", "m19-fr-std", "m19-bb-f-govt", "m19-mag-f-7", "m19-ps-plain"),
    "kimber-stainless-ii": lo("m19-sl-f-govt", "m19-fr-std", "m19-bb-f-govt", "m19-mag-f-7", "m19-ps-plain"),
    "kimber-custom-tle-ii": lo("m19-sl-f-govt", "m19-fr-std", "m19-bb-f-govt", "m19-mag-f-7", "m19-ps-night3"),
    "kimber-pro-carry-ii": lo("m19-sl-f-cmdr", "m19-fr-std", "m19-bb-f-cmdr-bull", "m19-mag-f-7", "m19-ps-plain", FL),
    "kimber-super-carry-pro": lo("m19-sl-f-cmdr", "m19-fr-std", "m19-bb-f-cmdr-bull", "m19-mag-f-8", "m19-ps-night3", FL),
    "kimber-ultra-carry-ii": lo("m19-sl-f-off", "m19-fr-off", "m19-bb-f-off", "m19-mag-f-off7", "m19-ps-plain", FL),
    "kimber-micro-9-stainless": lo("m19-sl-f-off", "m19-fr-off", "m19-bb-f-off", "m19-mag-f-off7", "m19-ps-f-3dot", FL),
    "kimber-micro-9-two-tone": lo("m19-sl-f-off", "m19-fr-off", "m19-bb-f-off", "m19-mag-f-off7", "m19-ps-f-3dot", FL),
    "kimber-micro-9-rapide": lo("m19-sl-f-off", "m19-fr-off", "m19-bb-f-off", "m19-mag-f-off7", "m19-ps-night3", FL),
    "kimber-micro-380": lo("m19-sl-f-off", "m19-fr-off", "m19-bb-f-off", "m19-mag-f-off7", null, FL)
  });
  var V = "No optic cut on this version";
  var m9 = { label: V, txt: "Kimber also sells Micro 9 models marked OI (optic included), with a Swampfox Sentinel red dot on the slide. This catalog entry is not one of them, so no optic is listed.", src: "arM9Oi" };
  Object.assign(GSX_FIT_NONE, { "kimber-micro-9-stainless": m9, "kimber-micro-9-two-tone": m9, "kimber-micro-9-rapide": m9 });
})();

// Colt 1911s (12-19): none of the catalog entries is an optics-ready model. Colt sells optics-ready Government,
// Commander and Competition 1911s whose rear sight sits on a cover plate that comes off for Colt's plates (American
// Rifleman); the generic Government Model and Commander entries say which they are not, so they get a note.
(function () {
  var lo = function (slide, frame, barrel, mag, sights) { var o = { slide: slide, frame: frame, barrel: barrel, magazine: mag }; if (sights) o.sights = sights; return o; };
  Object.assign(GSX_FIT_LO, {
    "colt-1911-classic-royal-blue": lo("m19-sl-f-govt", "m19-fr-std", "m19-bb-f-govt", "m19-mag-7"),
    "colt-1911-government-model": lo("m19-sl-f-govt", "m19-fr-std", "m19-bb-f-govt", "m19-mag-7"),
    "colt-1911-commander": lo("m19-sl-f-cmdr", "m19-fr-std", "m19-bb-f-cmdr", "m19-mag-7"),
    "colt-gold-cup-lite": lo("m19-sl-f-govt", "m19-fr-std", "m19-bb-f-govt", "m19-mag-f-8", "m19-ps-f-fadj"),
    "colt-combat-unit-rail-gun": lo("m19-sl-f-govt", "m19-fr-rail", "m19-bb-f-govt", "m19-mag-f-8", "m19-ps-night3")
  });
  var V = "No optic cut on this version";
  var t = function (what) { return "Colt also sells " + what + " with an optics-ready slide: a cover plate carrying the rear sight comes off for one of Colt's plates ($99 each, for RMR, RMSc / 507K and DeltaPoint Pro sights, per American Rifleman). This catalog entry does not say it is that version, so no optic is listed."; };
  Object.assign(GSX_FIT_NONE, {
    "colt-1911-government-model": { label: V, txt: t("a Government Optic Ready (Primary Arms lists one, O1080CCU-OR)"), src: "arColtOr" },
    "colt-1911-commander": { label: V, txt: t("a Combat Commander Optic Ready (Primary Arms lists one)"), src: "arColtOr" }
  });
})();

// Ruger SR1911s (12-19): Ruger's model pages and spec sheets; none of the three has an optic cut.
(function () {
  var D = "2026-12-19";
  var C = function (u, t) { return gsxFitS(u, "Ruger", "manufacturer", t, D); };
  var O = function (u, pub, t) { return gsxFitS(u, pub, "other", t, D); };
  Object.assign(GSX_FIT_SRC, {
    rugerTgt: C("https://ruger.com/products/sr1911Target/models.html", "SR1911 Target models 6736 (.45 Auto) and 6739 (10mm Auto): 8+1, Adjustable Target sights; also includes two stainless steel magazines"),
    rugerTgt6736: C("https://www.ruger.com/products/sr1911Target/specSheets/6736.html", "SR1911 Target 6736: 5-inch barrel, stainless slide and grip frame, Adjustable Target sights, 8+1"),
    rugerCmdr6702: C("https://ruger.com/products/sr1911CommanderStyle/specSheets/6702.html", "SR1911 Commander-Style 6702: 4.25-inch barrel, 7+1, Drift Adjustable Novak 3-Dot sights; also includes two 7-round stainless steel magazines and a bushing wrench"),
    siRugerOff: O("https://www.shootingillustrated.com/articles/2018/7/10/new-for-2018-ruger-sr1911-officer-in-45-acp", "Shooting Illustrated", "New for 2018: Ruger SR1911 Officer in .45 ACP: 3.6-inch barrel with a bushing-free barrel-and-slide arrangement, full-length guide rod, drift-adjustable Novak three-dot sights, two stainless-steel magazines")
  });
  Object.assign(GSX_FIT_LO, {
    "ruger-sr1911-target": { slide: "m19-sl-f-govt", frame: "m19-fr-std", barrel: "m19-bb-f-govt", magazine: "m19-mag-f-8ss", sights: "m19-ps-f-adjt" },
    "ruger-sr1911-commander-style": { slide: "m19-sl-f-cmdr", frame: "m19-fr-std", barrel: "m19-bb-f-cmdr", magazine: "m19-mag-f-7ss", sights: "m19-ps-novak" },
    "ruger-sr1911-officer-style": { slide: "m19-sl-f-off", frame: "m19-fr-off", barrel: "m19-bb-f-off", magazine: "m19-mag-f-off7", sights: "m19-ps-novak", guideRod: "m19-gd-f-full" }
  });
})();

// Dan Wesson 1911s (12-19): Dan Wesson's model pages, CZ-USA's plates at retailers, reviews. The Kodiak and the DWX
// are optics ready; the stainless Specialist, the Valor and the Vigil are not (Dan Wesson also sells a Specialist
// Optics-Ready). Factory parts: Kodiak (10mm, 6" bushing-less, fibre front, adjustable rear on the cover plate, railed
// dust cover, 8+1); DWX (5" bushing-less, two 19-round CZ P-10 F magazines, full-length guide rod, fibre front,
// adjustable rear); Specialist (integral rail, green tritium front, tactical ledge rear); Valor (tritium front dot,
// serrated U-notch rear); Vigil (Government 5", front night sight, tactical rear; Shooting Illustrated).
(function () {
  var D = "2026-12-19";
  var C = function (u, t) { return gsxFitS(u, "Dan Wesson", "manufacturer", t, D); };
  var R = function (u, pub, t) { return gsxFitS(u, pub, "retailer", t, D); };
  var O = function (u, pub, t) { return gsxFitS(u, pub, "other", t, D); };
  Object.assign(GSX_FIT_SRC, {
    dwKodiak: C("https://danwessonfirearms.com/product/kodiak/", "Kodiak (SKU 01792): 10mm, 8+1, optics ready, 6-inch bushing-less barrel, fiber optic front sight, adjustable rear sight, railed dust cover"),
    fsKodiak: O("https://fieldandstream.com/outdoor-gear/guns-gear/handguns-gear/dan-wesson-kodiak-handgun-review", "Field & Stream", "Dan Wesson Kodiak review: the adjustable rear sight is dovetailed into the optic cut's cover plate, held by two screws; green fiber-optic front"),
    dwDwx: C("https://danwessonfirearms.com/product/dwx/", "DWX (SKU 92003): 9mm, optics ready, 19+1 or 10+1, 5-inch bushing-less barrel, fiber optic front sight, adjustable rear sight, DLC"),
    siDwOr: O("https://www.shootingillustrated.com/content/first-look-dan-wesson-specialist-optics-ready-1911", "Shooting Illustrated", "First Look: Dan Wesson Specialist Optics-Ready 1911: mounting plates for the Trijicon RMR / SRO / Holosun, Leupold DeltaPoint Pro / Shield RMS and Viper / Docter footprints"),
    arDwOr: O("https://www.americanrifleman.org/content/new-for-2023-dan-wesson-1911-specialist-optics-ready-pistol", "American Rifleman", "New for 2023: Dan Wesson 1911 Specialist Optics-Ready: a plate system; footprint-specific plates sold separately, $70 MSRP each"),
    tfbDwOr: O("https://www.thefirearmblog.com/blog/2023/07/21/tfb-review-dan-wesson-specialist-optics-ready-1911/", "The Firearm Blog", "TFB Review: Dan Wesson Specialist Optics Ready 1911: the plates take the standard Novak-style rear sight from the cover"),
    bcDwP1: R("https://www.bigcountrysportinggoods.com/dan-wesson-optic-plate-adapter-plate-1-1911-dwx-dwx-c-rmr-sro-19271", "Big Country Sporting Goods", "Dan Wesson Optic Plate Adapter Plate 1, 1911, DWX, DWX C, RMR, SRO (19271)"),
    eoDwP2: R("https://www.eurooptic.com/cz-usa-dan-wesson-optic-plate-adapter-plate-2-dpp-rms-19272", "EuroOptic", "CZ-USA Dan Wesson Optic Plate Adapter, Plate 2, DPP, RMS (19272)"),
    gdDwP3: R("https://www.thegundock.com/live/dan-wesson-optic-plate-adapter-plate-3-1911-dwx-dwx-c-viper-drs", "The Gun Dock", "Dan Wesson Optic Plate Adapter Plate 3, 1911, DWX, DWX C, Viper, DRS (19273)"),
    chDwx: gsxFitS("https://chpws.com/product/dan-wesson-dwx-to-trijicon-rmr-rmr-hd-sro-holosun-407c-507c-507comp-508t-ch-edc-xl-comp/", "C&H Precision", "manufacturer", "Dan Wesson DWX to Trijicon RMR / RMR HD / SRO / Holosun 407C / 507C / 507Comp / 508T (DW-DWX-RSH)", D),
    osDwxK: R("https://www.optics-spot.com/products/dan-wesson-dwx-optics-ready-plate-holosun-k-series-shield-rmsc-footprint", "Optics Spot", "Dan Wesson DWX Optics Ready plate, Shield RMSc and Holosun K-series footprint (Impact Machine)"),
    osDwx: R("https://www.optics-spot.com/collections/optics-ready-plates-for-dan-wesson-dwx-optics-ready", "Optics Spot", "Optics-ready plates for the Dan Wesson DWX Optics Ready (Impact Machine, steel)")
  });
  var cut = "Dan Wesson's optics-ready slides have a cut under a cover plate that carries the rear sight (Field & Stream on the Kodiak: the adjustable rear sight is dovetailed into the cover, held by two screws). For an optic, the cover comes off and a plate for the optic's footprint goes on. Dan Wesson's plates (1: RMR / SRO, 2: DeltaPoint Pro / Shield RMS, 3: Viper / Docter) are sold separately and take the rear sight from the cover (TFB).";
  var sys = function (o) {
    return Object.assign({ maker: "Dan Wesson", mSrc: "siDwOr", cut: null, m1911: 1, slim: 0, cutName: "optics-ready cut",
      noteS: "Only optics a plate for the {g}'s cut is made for, or that share its footprint, are listed. Each sits on its plate, fitted for you (Optic plate).",
      needs: "The {g}'s optics-ready cut takes the {o} on a plate made for its {fp} footprint (see Optic plate).",
      fitted: "This plate is made for the {o} on the {g}.",
      direct: {}, directWhy: {}, rearOnCover: 1 }, o);
  };
  Object.assign(GSX_FIT_SYS, {
    "dw-or": sys({ name: "Dan Wesson optics-ready 1911 cut", std: "footprint.dw-or", cutSrc: "fsKodiak", ds: 0,
      label: "Dan Wesson optics-ready cut: Dan Wesson's footprint plates, sold separately",
      cutTxt: cut,
      noteL: " sells a plate for each footprint the {g}'s cut takes (RMR / SRO, DeltaPoint Pro / Shield RMS, Viper / Docter), each taking the rear sight from the cover plate. Only optics with such a plate are listed; the plate is fitted for you under Optic plate.",
      plateL: "No plate is in the box: the pistol ships with a cover plate carrying the rear sight, and Dan Wesson's plates are sold separately (about $75 each at retailers; American Rifleman gave $70 in 2023). The one your optic needs is fitted for you.",
      plates: ["fit-dw-p1", "fit-dw-p2", "fit-dw-p3"] }),
    "dw-dwx": sys({ name: "Dan Wesson DWX optics-ready cut", std: "footprint.dw-dwx", cutSrc: "dwDwx", ds: 1,
      label: "Dan Wesson DWX optics-ready cut: Dan Wesson's, C&H's and Impact Machine's plates",
      cutTxt: cut + " CZ-USA titles Dan Wesson's plates for the 1911, DWX and DWX C alike, so the DWX's cut is shown the same way. C&H and Impact Machine make plates for the DWX too; they carry no rear sight.",
      noteL: "'s plates (RMR / SRO, DeltaPoint Pro / Shield RMS, Viper / Docter) fit the {g}, and C&H and Impact Machine make plates for it too. Only optics with such a plate are listed; the plate is fitted for you under Optic plate.",
      plateL: "No plate is in the box. Dan Wesson's plates (about $75 each) take the rear sight from the cover plate; C&H's and Impact Machine's carry none. The one your optic needs is fitted for you.",
      plates: ["fit-dw-p1", "fit-dw-p2", "fit-dw-p3", "fit-ch-dwx-rsh", "fit-im-dwx-k", "fit-im-dwx-acro"] })
  });
  Object.assign(GSX_FIT_GUNS, {
    "dan-wesson-kodiak": { sys: "dw-or", name: "Kodiak", src: "dwKodiak" },
    "dan-wesson-dwx": { sys: "dw-dwx", name: "DWX", src: "dwDwx" }
  });
  var lo = function (slide, frame, barrel, mag, sights, more) { return Object.assign({ slide: slide, frame: frame, barrel: barrel, magazine: mag, sights: sights }, more || {}); };
  var FL = { guideRod: "m19-gd-f-full" };
  Object.assign(GSX_FIT_LO, {
    "dan-wesson-kodiak": lo("m19-sl-f-long-oc", "m19-fr-rail", "m19-bb-f-long", "m19-mag-f-8", "m19-ps-f-fadj"),
    "dan-wesson-dwx": lo("m19-sl-f-govt-oc", "m19-fr-ds", "m19-bb-f-govt-bull", "m19-mag-f-ds19", "m19-ps-f-fadj", FL),
    "dan-wesson-specialist": lo("m19-sl-f-govt", "m19-fr-rail", "m19-bb-f-govt", "m19-mag-f-8", "m19-ps-f-ttr"),
    "dan-wesson-valor": lo("m19-sl-f-govt", "m19-fr-std", "m19-bb-f-govt", "m19-mag-f-8", "m19-ps-f-tud"),
    "dan-wesson-vigil": lo("m19-sl-f-govt", "m19-fr-std", "m19-bb-f-govt", "m19-mag-f-8", "m19-ps-f-ttr")
  });
  Object.assign(GSX_FIT_NONE, {
    "dan-wesson-specialist": { label: "No optic cut on this model", txt: "Dan Wesson's page lists this stainless Specialist as not optics ready. Dan Wesson also sells a Specialist Optics-Ready, whose cut takes Dan Wesson's plates for RMR / SRO / Holosun, DeltaPoint Pro / Shield RMS and Viper / Docter sights, sold separately (Shooting Illustrated).", src: "siDwOr" }
  });
})();

// Rock Island Armory (Armscor) 1911s (12-19), from Armscor's pages: GI Standard FS 51421 (GI-type sights, Parkerized);
// the "1911 Tactical" as the TAC Standard FS 51484 (dovetail front, fixed snag-free rear, full-length guide rod,
// accessory rail); the A2 FS as the M1911 A2 Tac Ultra FS HC .45 57171 (13+1, Novak front, LPA rear); Rock Ultra FS
// 51486 (fibre front, LPA MPS1 adjustable rear, full-length guide rod). None has an optic cut; Rock Island also sells
// the A2 Tac Ultra FS with one (item numbers ending AOS).
(function () {
  Object.assign(GSX_FIT_SRC, {
    psaRiaAos: gsxFitS("https://palmettostatearmory.com/rock-island-m1911-a2-tac-ultra-fs-5-05-45acp-13rd-pistol-aos-slide-cut-57171aos.html", "Palmetto State Armory", "retailer", "Rock Island M1911 A2 Tac Ultra FS 5.05\" .45 ACP 13-round pistol, AOS slide cut (57171AOS)", "2026-12-19")
  });
  var lo = function (slide, frame, barrel, mag, sights, more) { return Object.assign({ slide: slide, frame: frame, barrel: barrel, magazine: mag, sights: sights }, more || {}); };
  var FL = { guideRod: "m19-gd-f-full" };
  Object.assign(GSX_FIT_LO, {
    "rock-island-armory-gi-standard-fs": lo("m19-sl-f-govt", "m19-fr-std", "m19-bb-f-govt", "m19-mag-f-8", "m19-ps-gi"),
    "rock-island-armory-1911-tactical": lo("m19-sl-f-govt", "m19-fr-rail", "m19-bb-f-govt", "m19-mag-f-8", "m19-ps-plain", FL),
    "rock-island-armory-1911-a2-fs": lo("m19-sl-f-govt", "m19-fr-ds", "m19-bb-f-govt", "m19-mag-f-ds13", "m19-ps-f-adjt"),
    "rock-island-armory-rock-ultra-fs": lo("m19-sl-f-govt", "m19-fr-std", "m19-bb-f-govt", "m19-mag-f-8", "m19-ps-f-fadj", FL)
  });
  Object.assign(GSX_FIT_NONE, {
    "rock-island-armory-1911-a2-fs": { label: "No optic cut on this version", txt: "Rock Island also sells the M1911 A2 Tac Ultra FS with an optic cut: its item numbers end in AOS (Palmetto State Armory lists 57171AOS). This catalog entry does not say it is that version, so no optic is listed.", src: "psaRiaAos" }
  });
})();

// Wilson Combat (12-19): Wilson's pages. Wilson cuts slides for red dots to order (TrueZero: plates for RMR, Holosun K /
// Shield RMSc, DeltaPoint Pro and ACRO, each with or without a rear-sight dovetail), so the catalog's generic entries
// get a note and no optic. Factory parts: EDC X9 2.0 4" (15-round, elevation-adjustable Battlesight, fibre front,
// aluminium X-Frame, cone barrel); SFX9 4" compact (two 15-round magazines, cone barrel, fibre front per retailers);
// CQB full-size .45 (two 8-round magazines; fibre front per Palmetto State Armory's listing); Classic (ramp front,
// Lo-Mount adjustable rear, bushing barrel; OpticsPlanet); eXperior single-stack 5" (fixed Wilson battle sights).
(function () {
  Object.assign(GSX_FIT_SRC, {
    wcTrueZero: gsxFitS("https://wilsoncombat.com/wc-true-zero", "Wilson Combat", "manufacturer", "TrueZero Optics: red-dot installations on new custom Wilson Combat 1911s and double stacks (EDC X9, eXperior, SFT9, SFX9); plates for RMR, Holosun K / Shield RMSc, DeltaPoint Pro and ACRO, each with or without a rear sight dovetail", "2026-12-19")
  });
  var lo = function (slide, frame, barrel, mag, sights, more) { return Object.assign({ slide: slide, frame: frame, barrel: barrel, magazine: mag, sights: sights }, more || {}); };
  var FL = { guideRod: "m19-gd-f-full" };
  Object.assign(GSX_FIT_LO, {
    "wilson-combat-edc-x9": lo("m19-sl-f-cmdr", "m19-fr-ds", "m19-bb-f-cmdr-bull", "m19-mag-f-ds15", "m19-ps-f-fadj", FL),
    "wilson-combat-sfx9": lo("m19-sl-f-cmdr", "m19-fr-ds", "m19-bb-f-cmdr-bull", "m19-mag-f-ds15", "m19-ps-f-fbr", FL),
    "wilson-combat-cqb": lo("m19-sl-f-govt", "m19-fr-std", "m19-bb-f-govt", "m19-mag-8", "m19-ps-f-fbr"),
    "wilson-combat-classic": lo("m19-sl-f-govt", "m19-fr-std", "m19-bb-f-govt", "m19-mag-8", "m19-ps-f-adjt"),
    "wilson-combat-experior": lo("m19-sl-f-govt", "m19-fr-std", "m19-bb-f-govt", "m19-mag-8", "m19-ps-plain")
  });
  var n = { label: "No optic cut on this version", txt: "Wilson Combat cuts slides for red dots to order (its TrueZero optics system, on new custom 1911s and its double stacks), with plates for RMR, Holosun K / Shield RMSc, DeltaPoint Pro and ACRO sights, each with or without a rear-sight dovetail. This catalog entry does not say it has the cut, so no optic is listed.", src: "wcTrueZero" };
  ["wilson-combat-edc-x9", "wilson-combat-sfx9", "wilson-combat-cqb", "wilson-combat-classic", "wilson-combat-experior"].forEach(function (id) { GSX_FIT_NONE[id] = n; });
})();

// Nighthawk Custom (12-19): Nighthawk's pages (Falcon: 5" .45, two 8-round magazines, tritium front, Heinie Straight
// Eight Ledge rear; Lady Hawk: Commander 4.25", two 10-round magazines, Straight Eight Slant Pro; Shadow Hawk: two
// 10-round magazines, Straight Eight Ledge, the Commander page calling it the carry version of the full-size model)
// and OpticsPlanet's listing for the President (5" .45, 8 rounds, gold bead front, Heinie black ledge rear). Nighthawk
// offers its IOS optic cut as an upgrade, so the catalog entries get a note and no optic.
(function () {
  var D = "2026-12-19";
  var C = function (u, t) { return gsxFitS(u, "Nighthawk Custom", "manufacturer", t, D); };
  Object.assign(GSX_FIT_SRC, {
    nhFalcon: C("https://www.nighthawkcustom.com/falcon", "Falcon: IOS Sight Upgrade (optic plate and RMR sold separately) +$350; IOS plate for Trijicon RMR +$150"),
    nhLadyHawk: C("https://www.nighthawkcustom.com/lady-hawk", "Lady Hawk: IOS (Interchangeable Optic System) upgrade +$350, plate for the Trijicon RMR +$150"),
    nhShadowHawk: C("https://www.nighthawkcustom.com/shadow-hawk-commander", "Shadow Hawk Commander: IOS Sight Upgrade +$350; IOS plate for Trijicon RMR +$150")
  });
  var lo = function (slide, frame, barrel, mag, sights) { return { slide: slide, frame: frame, barrel: barrel, magazine: mag, sights: sights }; };
  Object.assign(GSX_FIT_LO, {
    "nighthawk-custom-president": lo("m19-sl-f-govt", "m19-fr-std", "m19-bb-f-govt", "m19-mag-f-8", "m19-ps-f-gbr"),
    "nighthawk-custom-falcon": lo("m19-sl-f-govt", "m19-fr-std", "m19-bb-f-govt", "m19-mag-f-8", "m19-ps-eight"),
    "nighthawk-custom-shadow-hawk": lo("m19-sl-f-govt", "m19-fr-std", "m19-bb-f-govt", "m19-mag-f-9mm10", "m19-ps-eight"),
    "nighthawk-custom-lady-hawk": lo("m19-sl-f-cmdr", "m19-fr-std", "m19-bb-f-cmdr", "m19-mag-f-9mm10", "m19-ps-eight")
  });
  var t = "Nighthawk offers its IOS (Interchangeable Optic System) cut as a $350 upgrade, with a plate for the Trijicon RMR at $150 (optic and plate sold separately). This catalog entry does not say it has the cut, so no optic is listed.";
  Object.assign(GSX_FIT_NONE, {
    "nighthawk-custom-president": { label: "No optic cut on this version", txt: t, src: "nhFalcon" },
    "nighthawk-custom-falcon": { label: "No optic cut on this version", txt: t, src: "nhFalcon" },
    "nighthawk-custom-shadow-hawk": { label: "No optic cut on this version", txt: t, src: "nhShadowHawk" },
    "nighthawk-custom-lady-hawk": { label: "No optic cut on this version", txt: t, src: "nhLadyHawk" }
  });
})();

// SIG SAUER 1911s (12-19). The P211-GTO is cut for SIG-LOC PRO (SIG's page; American Rifleman: the RXSL models come
// with a ROMEO-X PRO SIG-LOC fitted); SIG's footprint guide says SIG-LOC cuts also take standard PRO (DeltaPoint Pro)
// sights, so those mount direct. Factory parts: P211-GTO (4.4" bull barrel with a MACH3D compensator, not drawn;
// fibre front, black fixed rear; one 23-round and two 21-round P320-compatible magazines; rail); 1911 We The People
// (5" .45, two 7-round magazines, low-profile night sights; SMGA's listing); 1911 MAX (5" .45, 8 rounds, fibre front,
// adjustable target rear; OpticsPlanet). Neither 1911 has an optic cut.
(function () {
  var D = "2026-12-19";
  Object.assign(GSX_FIT_SRC, {
    sigP211: gsxFitS("https://www.sigsauer.com/p211-gto.html", "SIG SAUER", "manufacturer", "P211-GTO (211F-9-GTO): optic ready, RX footprint SIG-LOC PRO; 4.4-inch bull barrel with MACH3D compensator; fiber optic front, black fixed rear; (1) 23-round and (2) 21-round P320-compatible steel magazines; 1913 rail", D),
    arP211: gsxFitS("https://www.americanrifleman.org/content/new-for-2025-sig-sauer-p211-gto/", "American Rifleman", "other", "New for 2025: SIG Sauer P211-GTO: SIG-LOC PRO footprint; a ROMEO-X SIG-LOC PRO fitted at the factory on optic models, with co-witnessing XRAY3 sights", D)
  });
  Object.assign(GSX_FIT_SYS, {
    "sig-p211": {
      name: "SIG P211 SIG-LOC PRO cut", maker: "SIG SAUER", mSrc: "sigGuide", std: "footprint.sig-p211", cut: "dpp", cutSrc: "sigP211", m1911: 1, ds: 1, slim: 0, cutName: "SIG-LOC PRO cut",
      label: "SIG P211-GTO: SIG-LOC PRO cut, also takes standard PRO (DeltaPoint Pro) sights",
      cutTxt: "SIG cuts the {g} slide for SIG-LOC PRO, the deeper cut for its SIG-LOC sights (the RXSL models come with a ROMEO-X PRO SIG-LOC fitted). SIG's footprint guide says SIG-LOC cuts also take standard PRO sights, the DeltaPoint Pro footprint. No plate is used.",
      noteL: "'s footprint guide: SIG-LOC PRO cuts also take standard PRO (DeltaPoint Pro) sights. Only optics with a documented fit are listed; they mount straight on the {g}, no plate.",
      noteS: "Only optics that fit the {g} are listed. PRO (DeltaPoint Pro) sights mount direct.",
      plateL: "No plate is used: PRO-footprint sights sit straight in the SIG-LOC PRO cut.",
      needs: "The {o} has the {fp} footprint, not the PRO (DeltaPoint Pro) one the {g}'s SIG-LOC PRO cut takes.",
      fitted: "The {o} sits straight in the {g}'s SIG-LOC PRO cut.",
      dNote: "SIG says its SIG-LOC PRO cut also takes standard PRO (DeltaPoint Pro) sights: this optic mounts straight on, no plate needed.",
      direct: { "gx-sig-romeo1pro": "sigR1p", "gx-sig-romeox-pro": "sigRxp", "gx-leu-dpp": "sigGuide" },
      directWhy: {
        "gx-sig-romeo1pro": "SIG: the ROMEO1PRO fits every SIG pistol with the PRO footprint, and SIG-LOC PRO cuts take standard PRO sights.",
        "gx-sig-romeox-pro": "SIG fits the ROMEO-X PRO SIG-LOC to the P211-GTO RXSL at the factory; the standard ROMEO-X PRO has the PRO footprint, which SIG-LOC PRO cuts also take.",
        "gx-leu-dpp": "SIG's footprint guide: PRO is the Leupold DeltaPoint Pro footprint, and SIG-LOC cuts also take standard PRO sights."
      },
      plates: []
    }
  });
  Object.assign(GSX_FIT_GUNS, { "sig-sauer-p211-gto": { sys: "sig-p211", name: "P211-GTO", src: "sigP211" } });
  Object.assign(GSX_FIT_LO, {
    "sig-sauer-p211-gto": { slide: "m19-sl-f-cmdr-oc", frame: "m19-fr-ds", barrel: "m19-bb-f-cmdr-bull", magazine: "m19-mag-f-ds21", sights: "m19-ps-f-fbr", guideRod: "m19-gd-f-full" },
    "sig-sauer-1911-we-the-people": { slide: "m19-sl-f-govt", frame: "m19-fr-std", barrel: "m19-bb-f-govt", magazine: "m19-mag-f-7", sights: "m19-ps-night3" },
    "sig-sauer-1911-max": { slide: "m19-sl-f-govt", frame: "m19-fr-std", barrel: "m19-bb-f-govt", magazine: "m19-mag-f-8", sights: "m19-ps-f-fadj" }
  });
})();

// Taurus, Girsan, Tisas (12-19). Taurus PT1911 1-191101-B1 (Primary Arms: 5" .45, two 8-round magazines, adjustable
// Novak sights, optics ready no); Girsan MC1911S Government 390059 (Palmetto State Armory: 5" .45, 8+1, Novak-style
// rear sight); Tisas 1911 Duty (.45, 5", rail, two 8-round stainless magazines with black base plates per Guns & Ammo,
// which describes an optics-ready Duty 45); Tisas Stingray (the Stingray Carry B9BA in American Rifleman's review:
// Commander slide on a full-size aluminium frame, 4.25", two 10-round 9mm magazines, Novak three-dot sights).
(function () {
  Object.assign(GSX_FIT_SRC, {
    gaTisasDuty: gsxFitS("https://www.gunsandammo.com/editorial/first-look-tisas-duty-45-1911/514920", "Guns & Ammo", "other", "First Look: Tisas Duty 45 1911: optic ready for 507K and RMSc optics, Novak front sight, rear sight for a 1/3 co-witness, Picatinny rail, two 8-round stainless magazines", "2026-12-19")
  });
  var lo = function (slide, frame, barrel, mag, sights) { return { slide: slide, frame: frame, barrel: barrel, magazine: mag, sights: sights }; };
  Object.assign(GSX_FIT_LO, {
    "taurus-pt1911": lo("m19-sl-f-govt", "m19-fr-std", "m19-bb-f-govt", "m19-mag-f-8", "m19-ps-novak"),
    "girsan-mc1911-s": lo("m19-sl-f-govt", "m19-fr-std", "m19-bb-f-govt", "m19-mag-f-8", "m19-ps-f-3dot"),
    "tisas-1911-duty": lo("m19-sl-f-govt", "m19-fr-rail", "m19-bb-f-govt", "m19-mag-f-8ss", "m19-ps-f-3dot"),
    "tisas-stingray-1911": lo("m19-sl-f-cmdr", "m19-fr-std", "m19-bb-f-cmdr", "m19-mag-f-9mm10", "m19-ps-novak")
  });
  Object.assign(GSX_FIT_NONE, {
    "tisas-1911-duty": { label: "No optic cut on this version", txt: "Tisas also sells Duty models with an optic cut: Guns & Ammo describes a Duty 45 that is optic ready for the Holosun 507K and Shield RMSc. This catalog entry does not say it is that version, so no optic is listed.", src: "gaTisasDuty" }
  });
})();

// ---- reconcile (hookpost on the 1911's Ygt): on a gun in the table, the base app's RMR-cut plate rule is undone and
// the table's plate follows the optic; on any other 1911 a plate from the table comes off for the base app's own.
var GSX_FIT_M19_BASE_MSG = [/^Optic plate for the .+ fitted: the slide is cut for the RMR footprint\.$/, /^Adapter plate removed: the .+ mounts straight into the RMR cut\.$/];
function gsxFitReconcile1911(res, before) {
  var b = res && res.build; if (!b || !b.picks || !res.changes) return null;
  var picks = b.picks, fit = gsxFitFor(b), cur = picks.opticPlate ? gsxFitKo(b, "opticPlate") : null;
  if (!fit) {
    if (cur && cur.p && cur.p.gsxPlate) {
      var o0 = picks.optic ? gsxFitKo(b, "optic") : null, w = o0 && typeof jgt === "function" ? jgt(o0) : "rmr";
      picks.opticPlate = o0 && w !== "rmr" ? "m19-op-" + w : null;
      res.changes.push(gsxFitName(cur) + " removed: it is made for the " + (cur.p.slide || "slide its maker names") + "." + (picks.opticPlate ? " Optic plate for the " + o0.name + " fitted: the slide is cut for the RMR footprint." : ""));
    }
    return null;
  }
  var bp = before && before.picks ? before.picks.opticPlate : null, undone = false;
  for (var i = res.changes.length - 1; i >= 0; i--) {
    var msg = String(res.changes[i]);
    if (GSX_FIT_M19_BASE_MSG.some(function (re) { return re.test(msg); })) { res.changes.splice(i, 1); undone = true; }
  }
  if (picks.opticPlate && !gsxFitPlateById[picks.opticPlate]) picks.opticPlate = null;
  if (undone && picks.optic && bp && gsxFitPlateById[bp]) picks.opticPlate = bp;
  return gsxFitFollow(res, b, fit, gsxFitKo);
}
// ---- assemble (hookpost on the 1911's Qgt): a rear sight on the cut's cover plate leaves with it, unless the plate
// fitted carries its own (Staccato's Dawson Precision kits); the base app draws the plate and lifts the optic.
function gsxFitAssemble1911(res, build) {
  if (!res || !res.parts || !build || !build.picks || !build.picks.opticPlate) return null;
  if (gsxFitNoRear(build)) res.parts = res.parts.filter(function (p) { return p.key !== "rear-sight"; });
  return null;
}

// Pistols whose dust-cover rail takes a full-size weapon light although the 1911 platform draws them on a
// Commander-length frame, where the base app finds too little rail for one (hooks.py, the light rule in Vae). Primary
// Arms lists Safariland's 6390RDS duty holster as "Compatible with STI International Staccato P with 4.4\" Barrel and
// SureFire X300U" (read 2026-12-21): https://www.primaryarms.com/safariland-6390rds-mid-ride-level-i-holster-fits-sti-staccato-p-4-4in-x300u-right-hand-multicam
var GSX_M19_RAIL_OK = { "staccato-p": 1 };
function gsxM19RailOk(build) { try { return !!(build && build.firearmId && GSX_M19_RAIL_OK[build.firearmId]); } catch (e) { return false; } }
