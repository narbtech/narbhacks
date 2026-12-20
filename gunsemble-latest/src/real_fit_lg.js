// ---------- optic fit on the AR-15 platform (2026-12-20, Dominic: every firearm gets only the optics that fit it,
// with the mounts each one needs, researched maker by maker).
// The AR-15 platform draws 80 catalog rifles: AR-15 and AR-10 pattern flat-tops, and rifles of other designs with a
// Picatinny top rail (Barrett, PTR, IWI, CZ, Kel-Tec, FN SCAR, SIG MCX and others). Its 23 optics all clamp to a
// Picatinny rail, but not all of them at a height you can see through over an AR-15's stock: most red dots and
// holographic sights come with a mount made for that height (absolute or lower 1/3 co-witness with the iron
// sights), while the MRO and the ACOG TA31 come without a flat-top mount, the low-mounted dots need a riser, and
// the magnified scopes ride in a one-piece mount sized for their tube. A new Optic mount slot holds the mount an
// optic needs (fitted for you, priced, with its maker and height); an optic whose own mount comes in its box needs
// none, and a few can take a better mount in its place. The 3D model already draws each optic on a riser or
// cantilever, so the mount is not drawn separately (price and parts list only).
// The FB Radom Beryl needs FB Radom's own optics rail before any optic goes on, and lists only the optics that
// come with their own Picatinny mount.
// Hooks in src/hooks.py ("AR-15 optic fit"): the Optic mount slot joins the AR-15's slots before the magnifier, the
// mount follows the optic (gsxLgReconcile, hookpost on the AR-15's reconcile mpt), the mounting panel shows the
// rifle's rail and the mounts that carry the optic (gsxLgSysFor / gsxLgPlates), and the verdicts, hidden options,
// notes and slot listing come from real_fit.js's hooks, which call the gsxLg* functions here for the AR-15.
// Bullpups (12-20): the same optics, mounts and rules on the bullpup platform (an Optic mount slot before its
// magnifier, hookpost on its reconcile Zbt), with each bullpup's own rail, sights and, on the FN PS90, the
// low-profile mounts HB Industries makes in place of its rail (GSX_LG_GUNS extra).
// Pistol-calibre carbines (12-20): the same on the pcc platform (an Optic mount slot before its magnifier, hookpost on
// its reconcile V1t). AR-pattern 9 mm carbines and pistols are AR flat-tops; the others carry a Picatinny rail on the
// receiver or on the fore-end (the folding SUB2000s and the FPC). Three need a rail before any optic, as the Beryl
// does: the HK SP5 and SP5K-PDW (HK's clamp-on rail), the Henry Homesteader (Talley's rail) and the HK USC (HK's
// receiver rail). The AK-pattern pistols (the AK step): Zastava's ZPAP92 and ZPAP85 need TWS's railed top cover
// for the M85/M92 first, Century's Dracos TWS's standard one (each fit to check: TWS doesn't name them), and the KP-9
// and AK-V carry a Picatinny rail on their hinged top cover.
// The two handguns catalogued here are pistols held at arm's length (sys.pistol): no rifle scope or magnifier (their
// few inches of eye relief), only optics with their own mount (a low dot on its own low mount). The Desert Eagles'
// rail is on the barrel and takes single-slot mounts only (Magnum Research), so each optic there is to check; the
// Kel-Tec P50 has a full-length top rail.
// Shotguns (12-20, data in real_fit_sg.js): the same rules on the shotgun platform's own Optic mount slot (hookpost on
// its reconcile Agt), with a shotgun table of optics (low-mounted dots ride on their own low mounts; the MRO takes
// Trijicon's low mount first). A gun with a factory rail takes optics as they come; a drilled and tapped receiver gets
// its maker's or EGW's rail fitted (sys.rails: one or more rails, the first fitted for you); a receiver its maker
// lists as not drilled and tapped takes no optic (sys.none). A shotgun not researched yet, the base shotgun, and any
// shotgun whose barrel or sights carry the optic (cantilever barrel, XS ShotRail) keep the base app's list and mounts.

// ---- sources (read 12-20)
(function () {
  var D = "2026-12-20";
  var M = function (u, pub, t) { return gsxFitS(u, pub, "manufacturer", t, D); };
  var R = function (u, pub, t) { return gsxFitS(u, pub, "retailer", t, D); };
  var O = function (u, pub, t) { return gsxFitS(u, pub, "other", t, D); };
  Object.assign(GSX_FIT_SRC, {
    // optics whose own mount sets them at AR-15 height
    lgHolo510: M("https://www.holosun.com/products/hs510c", "Holosun", "HS510C ($364.69): a built-in quick-detach Picatinny mount; 1.41 inch dot height"),
    lgHolo403: M("https://holosun.com/index/product/detail/id/130", "Holosun", "HS403B: in the box, a lower 1/3 co-witness mount (1.63 in) and a low mount (0.75 in)"),
    lgExps3: M("https://www.eotechinc.com/products/eotech-hws-exps3", "EOTech", "EXPS3 ($859): a 7 mm raised quick-detach base for a lower 1/3 iron sight co-witness"),
    lgT2Ar: R("https://www.kygunco.com/product/aimpoint-200198-micro-t-2-ar-15-ready-2-moa-lrp-mount39mm-spacer", "KYGUNCO", "Aimpoint Micro T-2 AR-15 Ready, 2 MOA (200198): an LRP mount with a 39 mm spacer"),
    lgT2: M("https://www.aimpoint.com/products/red-dot-sights/micro-t-2-2-moa-red-dot-reflex-sight-with-standard-mount-for-weaver-picatinny", "Aimpoint", "Micro T-2 2 MOA with standard mount for Weaver / Picatinny (200170): height of optical axis 20 mm (0.8 in)"),
    lgRomeo5: M("https://www.sigsauer.com/romeo5-1x20-mm.html", "SIG Sauer", "ROMEO5 1x20 mm (SOR52001, $139.99): includes an M1913 Picatinny low mount riser and a co-witness 1.41 in riser mount"),
    lgAems: M("https://holosun.com/index/product/detail/id/202", "Holosun", "AEMS (MSRP $470.58, marked discontinued): a lower 1/3 co-witness mount, 1.63 in dot height"),
    lgAimPro: M("https://aimpoint.com/products/pro-patrol-rifle-optic-2-moa-red-dot-reflex-sight-with-standard-spacer-and-qrp2-mount/", "Aimpoint", "PRO Patrol Rifle Optic (12841): the QRP2 mount with the AR-15 spacer; optical axis 39 mm"),
    lgAimDuty: M("https://aimpoint.com/products/duty-rds-2-moa-red-dot-reflex-sight-with-39-mm-one-piece-torsion-nut-mount/", "Aimpoint", "Duty RDS (200759): a 39 mm one-piece torsion nut mount, AR-15 ready"),
    lgXps2: R("https://trex-arms.com/store/eotech-hws-xps2-series/", "T.REX ARMS", "EOTech HWS XPS2: absolute co-witness height"),
    lg512: R("https://www.bhphotovideo.com/c/product/1179443-REG/eotech_512_a65_512_holographic_sight_2015.html", "B&H", "EOTech Model 512 ($473.99): an integrated mount for Picatinny and Weaver rails"),
    lg512Gm: O("https://gunmagwarehouse.com/blog/eotech-hws-512-a65-a-review/", "GunMag Warehouse", "EOTech HWS 512.A65: a review: set up to co-witness with iron sights; a cross-bolt mount for 1913 rails"),
    lgSf2: M("https://vortexoptics.com/vortex-strikefire-2-red-dot.html", "Vortex Optics", "StrikeFire II (MSRP $274.99): a lower 1/3 co-witness cantilever mount, 40 mm"),
    lgSparc: M("https://vortexoptics.com/vortex-sparc-ar-red-dot.html", "Vortex Optics", "SPARC AR ($259.99, page marked inactive): a multi-height mount, 37 mm for an absolute and 40 mm for a lower 1/3 co-witness"),
    lgMidten: R("https://reach.dog/shop/midten/products/midten-2moa-red-dot-sight-1x25mm-dot-sight-red-dot-scope", "MidTen store", "MidTen 2 MOA 1x25 red dot ($50.59): a riser mount in the box, with low and lower 1/3 co-witness options"),
    // optics that need a mount on a flat-top
    lgMroNm: R("https://www.primaryarms.com/trijicon-mro-red-dot-sight-2-moa", "Primary Arms", "Trijicon MRO 1x25 2 MOA red dot sight, no mount (MRO-C-2200003)"),
    lgTa31: M("https://www.trijicon.com/products/details/ta31", "Trijicon", "ACOG 4x32 TA31 ($1,637): for the M16 / AR-15 carry handle base, with the TA30 screw kit"),
    lgRazor16: M("https://vortexoptics.com/razor-hd-gen-2-e-1-6x24-riflescope.html", "Vortex Optics", "Razor HD Gen II-E 1-6x24 riflescope ($2,399.99): a 30 mm tube"),
    lgSlx: O("https://www.pewpewtactical.com/primary-arms-slx-1-6x24-gen-iv-review.md", "Pew Pew Tactical", "Primary Arms SLx 1-6x24 Gen IV review: a 30 mm tube"),
    lgPlxc: M("https://www.primaryarms.com/primary-arms-compact-plx-1-8x24mm-ffp-rifle-scope-illuminated-acss-griffin-mil-m8-556-308-reticle", "Primary Arms", "Compact PLxC 1-8x24 FFP: tube diameter 30 mm"),
    lgRzr110: M("https://vortexoptics.com/vortex-razor-hd-gen-iii-1-10x24-riflescope.html", "Vortex Optics", "Razor HD Gen III 1-10x24 FFP (MSRP $3,999.99): a 34 mm tube"),
    lgAtacr: R("https://www.silencershop.com/nightforce-atacr-1-8x24mm-f1-fc-dmx-reticle.html", "Silencer Shop", "Nightforce ATACR 1-8x24 F1: a 34 mm tube"),
    lgTrs25: M("https://www.bushnell.com/content/non_product/support/customer_service/Product%20Manuals%20PDF%27s/Red%20Dots/731303/Bushnell%20TRS-25%20%28731303_731309_AK731303_AR731306_AR731306C%29%20Red%20Dot%20Sight%20Instruction%20Manual.pdf", "Bushnell", "TRS-25 instruction manual (731303, 731309, AR731306, AR731306C): the Hi-Rise riser block, included only with the AR731306 and AR731306C, raises the sight to the right height on AR-15 flat-top receivers"),
    lgCvlife: R("https://www.walmart.com/ip/2433155705", "Walmart", "CVLIFE 1x22x33 reflex sight ($22.99, out of stock): a 20 mm rail mount, no riser"),
    lgFey: M("https://feyachi.com/products/reflex-sight-picatinny-mount-rs-30", "Feyachi", "RS-30 reflex sight ($39.99): an integrated low Picatinny mount, no riser"),
    // the mounts
    lgLeap01: M("https://scalarworks.com/shop/quick-detach-mounts/leap-01/", "Scalarworks", "LEAP/01 ($159): 1.42 in (absolute co-witness, 43 g), 1.57 in (lower third, 45 g) or 1.93 in (51 g); for the Aimpoint Micro T-2, H-2, T-1, H-1 and CompM5, Holosun 403, 503, 515 and 530, SIG ROMEO4 and ROMEO5 and others; MIL-STD-1913 Picatinny rails"),
    lgFastMicro: R("https://www.primaryarms.com/unity-tactical-fast-ap-micro-mount-black", "Primary Arms", "Unity Tactical FAST Micro mount ($157.99 on sale, regular $186.00): a 2.26 in optical centreline; for the Aimpoint T1 and T2 and other micro dots with the same footprint"),
    lgMro68: R("https://palmettostatearmory.com/trijicon-mro-aluminum-full-co-witness-mount-matte-black-ac32068.html", "Palmetto State Armory", "Trijicon MRO aluminium full co-witness mount, matte black, AC32068 ($51.09)"),
    lgMro69: R("https://www.eurooptic.com/ac32069-trijicon-mro-lower-13-co-witness-mount-ac32069", "EuroOptic", "Trijicon MRO lower 1/3 co-witness Picatinny mount, AC32069 ($48.99, was $67)"),
    lgTa51: R("https://palmettostatearmory.com/trijicon-acog-flattop-mount-for-mil-std-rails-black-ta51.html", "Palmetto State Armory", "Trijicon ACOG flattop mount for MIL-STD rails, TA51 ($68.99): for the 3.5x35, 4x32 and 5.5x50 ACOG and the 1-6 VCOG"),
    lgGsp: R("https://www.brownells.com/optics/rings-mounts/scope-mounts/super-precision-ar-15-mounts/", "Brownells", "Geissele Super Precision AR-15 mounts ($335 to $360): 30 mm and 34 mm, 1.54 in high, 0 MOA; optimised for use with an AR-15/M4 upper"),
    lgGsp30: R("https://palmettostatearmory.com/geissele-super-precision-30mm-05-404b-optic-mount-black.html", "Palmetto State Armory", "Geissele Super Precision 30 mm optic mount, 05-404B ($335.99, out of stock): 7075-T6 aluminium, 0 MOA, for an AR-15/M4 upper"),
    lgGsp34: R("https://palmettostatearmory.com/geissele-super-precision-34mm-optic-mount-black-05-417b.html", "Palmetto State Armory", "Geissele Super Precision 34 mm optic mount, 05-417B ($335.99): 7075-T6 aluminium, for an AR-15/M4"),
    lgCm202: R("https://palmettostatearmory.com/vortex-sport-cantilever-30mm-ring-mount-2-inch-offset-cm-202.html", "Palmetto State Armory", "Vortex Sport Cantilever 30 mm mount with a 2 in offset, CM-202 ($119.99 special, regular $179.99): 1.59 in, for flat-top AR-15s"),
    lgCm534: R("https://www.bhphotovideo.com/c/product/1224871-REG/vortex_cm_534_precision_extended_cantilever_mount.html", "B&H", "Vortex Precision Extended Cantilever mount, 34 mm, CM-534 ($199.49): 1.57 in"),
    lgUtg: R("https://www.adorama.com/utmtrsx1l.html", "Adorama", "UTG Super Slim Picatinny riser mount, 1 in high, 13 slots, MT-RSX1L ($28.97, list $32.97): 5.5 in long"),
    lgBerylRail: R("https://armsofamerica.com/fb-radom-poland-1913-picatinny-beryl-optics-rail", "Arms of America", "FB Radom Poland 1913 Picatinny Beryl optics rail ($175.41, regular $194.99, out of stock): for Beryl rear trunnion and rear sight setups; it places the optic above the iron sight picture"),
    // the rifles
    lgDdV7: M("https://danieldefense.com/ddm4-v7.html", "Daniel Defense", "DDM4 V7: an uninterrupted 1913 Picatinny rail on top; sights sold separately"),
    lgB82: M("https://barrett.net/products/firearms/model-82a1/", "Barrett", "Model 82A1: a 23 in M1913 rail with 27 MOA of cant; flip-up iron sights"),
    lgB107: M("https://barrett.net/products/firearms/m107a1/", "Barrett", "M107A1: a 23 in rail with 27 MOA of cant"),
    lgPtr: M("https://ptr-us.com/product/gir/", "PTR Industries", "PTR 91 GIR: a welded 7.5 in steel Picatinny rail"),
    lgWarne: M("https://warnescopemounts.com/blog/scope-mounts-for-a-ptr91-hk91-g3-style-or-cetme-rifle/", "Warne", "Scope mounts for a PTR91, HK91, G3-style or CETME rifle: claw-style mounts; the QDXSKEL and XSKEL raise a scope over the tall rear sight"),
    lgAce: M("https://iwi.us/?p=90332", "IWI US", "Galil ACE Gen II: a full-length two-piece Picatinny style top rail"),
    lgCarmel: M("https://iwi.us/product/csr16/", "IWI US", "Carmel: a monolithic aluminium MIL-STD 1913 rail"),
    lgBren: O("https://www.shootingillustrated.com/content/review-cz-bren-2-ms-carbine", "Shooting Illustrated", "Review: CZ Bren 2 Ms Carbine: the top rail has plenty of room for optics"),
    lgSu16: O("https://www.americanrifleman.org/content/kel-tec-su-16c-rifle", "American Rifleman", "Kel-Tec SU-16C rifle (March 2010): a Picatinny rail moulded into the top of the upper receiver, which also carries the aperture rear sight"),
    // the bullpups
    lgX95: O("https://www.shootingillustrated.com/articles/2016/7/25/iwi-us-tavor-x95-rifle/", "Shooting Illustrated", "IWI US Tavor X95 rifle (2016): a rail runs the length of the top; the iron sights fold into it"),
    lgX95Iwi: M("https://iwi.us/firearms/tavor-x95/", "IWI US", "Tavor X95 (13, 16.5 and 18.5 in, $1,999 to $2,049): folding front sight (blade) with a tritium insert and an aperture rear sight"),
    lgTavor7: O("https://www.americanrifleman.org/articles/2020/8/27/review-iwi-tavor-7-bullpup/", "American Rifleman", "Review: IWI Tavor 7 (2020): a full-length Picatinny rail on the upper receiver; no back-up iron sights"),
    lgAug: O("https://www.americanrifleman.org/articles/2020/7/1/review-steyr-aug-a3-m1", "American Rifleman", "Review: Steyr AUG A3 M1 (2020): Short-Rail, 11 slots, 0.435 in above the stock comb; High-Rail, 16 slots, 0.82 in above it; or an integral Meopta optic"),
    lgHellion: M("https://www.springfield-armory.com/hellion-series/hellion-rifles/hellion-556-rifle/", "Springfield Armory", "Hellion 5.56 rifle, HL916556B ($2,040): integrated flip-up front and rear sights"),
    lgHellionAl: O("https://www.thearmorylife.com/springfield-hellion-review/", "The Armory Life (Springfield Armory)", "Springfield Hellion review: a full-length Picatinny rail on top, with the pop-up sights at its two ends"),
    lgPs90: M("https://fnamerica.com/products/rifles/fn-ps90-standard", "FN America", "PS90 Standard ($2,330): MIL-STD 1913 accessory rail and back-up iron sight"),
    lgHbi: R("https://www.bauer-precision.com/hb-industries-fn-p90-ps90-low-profile-optic-mounts", "Bauer Precision", "HB Industries FN P90/PS90 low profile optic mount ($104): billet 6061-T6 aluminium, one per footprint (Aimpoint Micro, Trijicon MRO, Holosun AEMS and others)"),
    lgHbiAr: O("https://www.americanrifleman.org/content/preview-hb-industries-fn-p90-ps90-low-profile-optic-mount", "American Rifleman", "Preview: HB Industries FN P90/PS90 low profile optic mount ($104 MSRP): replaces the top M1913 rail and lowers the optic over the bore"),
    lgRdb: O("https://www.gunsamerica.com/blog/kel-tec-rdb-review", "GunsAmerica", "Kel-Tec RDB review: ships without sights, with ample rail for an optic"),
    lgRdbC: O("https://www.gunsandammo.com/editorial/review-kel-tec-rdb-c-5-56-nato/247559", "Guns & Ammo", "Review: Kel-Tec RDB-C 5.56 NATO: sights, none"),
    lgMdrx: O("https://www.americanrifleman.org/articles/2021/3/12/nra-gun-of-the-week-desert-tech-mdrx", "American Rifleman", "NRA Gun of the Week: Desert Tech MDRX: sights, none; a Picatinny rail covers its top"),
    // the pistol-calibre carbines
    lgRugerPc: M("https://ruger.com/products/pcCarbine/specSheets/19102.html", "Ruger", "PC Carbine 19102 ($799 suggested retail): optics and optic mounts that extend more than .275 in below the top of the rail may not fit; adjustable ghost ring rear sight, protected blade front"),
    lgSaintV9: M("https://www.springfield-armory.com/ar-series/saint-victor-ar-15-rifles/saint-victor-9mm-carbine/", "Springfield Armory", "SAINT Victor 9mm Carbine, STV91609B ($1,327): low-profile spring-loaded adjustable flip-up sights come standard"),
    lgCx4: O("https://www.americanrifleman.org/content/beretta-cx4-storm-a-space-age-pistol-caliber-carbine", "American Rifleman", "Beretta Cx4 Storm: a space-age pistol caliber carbine (December 2021; $899 in 9 mm): a full-length aluminium rail on top for an optic; post front and aperture rear sights protected by polymer wings"),
    lgHiPt: O("https://www.pewpewtactical.com/hi-point-model-995ts-review/", "Pew Pew Tactical", "Hi-Point 995TS review: multiple Picatinny rails; the rear peep sight sits a bit low; a red dot recommended"),
    lgSub2g2: O("https://www.gunsamerica.com/blog/folding-9mm-carbine-kel-tecs-new-sub-2000-gen-ii-9mm", "GunsAmerica", "Folding 9mm carbine: Kel-Tec's new SUB-2000 Gen II (July 2016): an optic on the top rail without an offset mount keeps the carbine from folding all the way"),
    lgSub2g3: O("https://www.americanrifleman.org/content/wringing-out-the-keltec-sub2000-gen3-folding-pcc", "American Rifleman", "Wringing out the KelTec SUB2000 Gen3 folding PCC (November 2024; $499 suggested retail): a 12.75 in Picatinny rail moulded into the rotating fore-end, so it folds with an optic installed; no iron sights"),
    lgFpc: O("https://www.americanrifleman.org/content/the-smith-wesson-m-p-fpc-a-low-profile-pcc", "American Rifleman", "The Smith & Wesson M&P FPC: a low-profile PCC (October 2023): an M1913 rail on top of the handguard, which folds to the side with the barrel, so the optic stays on and kept a repeatable zero; not supplied with sights"),
    lgPtr9: R("https://www.classicfirearms.com/ptr-601-9ct-9mm-blowback-pistol/", "Classic Firearms", "PTR 601 9CT 9mm blowback pistol ($1,899.99): a precision-welded top rail for an optic, or the traditional iron sights"),
    lgAp5: O("https://www.thefirearmblog.com/blog/2022/02/24/tfb-review-century-arms-ap5/", "TFB (The Firearm Blog)", "TFB review: the Century Arms AP5 (February 2022; $1,999.99 MSRP): comes with a Picatinny rail mount for optics, which held zero for seven months"),
    lgSp5Hk: M("https://hk-usa.com/product/sp5/", "Heckler & Koch USA", "SP5 ($3,679): HK lists the SP5/SP5K Picatinny rail, 50226207, as an accessory at $369 MSRP"),
    lgSp5Ar: O("https://www.americanrifleman.org/articles/2021/1/18/still-rollin-heckler-kochs-sp5-pistol", "American Rifleman", "Still rollin': Heckler & Koch's SP5 pistol (January 2021): no built-in optics mounting; a clamp-on Picatinny rail or HK's claw mount; HK does not supply the SP5 with a rail; drum rear sight, hooded post front"),
    lgSp5kSi: O("https://www.shootingillustrated.com/articles/2020/12/14/review-heckler-koch-sp5k-pdw", "Shooting Illustrated", "Review: Heckler & Koch SP5K-PDW (December 2020; $2,799): clamp-on rails that engage four small tabs on the receiver; with the HK or MFI rail on, the iron sights can still be used"),
    lgSp5Rail: R("https://www.eurooptic.com/hk-sp5-sp5k-picatinny-rail-50226207", "EuroOptic", "HK SP5/SP5K Picatinny rail, 50226207 ($293.99, was $354.99)"),
    lgHenryH27: M("https://www.henryusa.com/firearm/h27-homesteader-carbine/", "Henry Repeating Arms", "Homesteader 9mm carbine (H027-H9 $928; H027-H9G, H027-H9S and H027N-H9G $959): the receiver is drilled and tapped for a Weaver 63B base; adjustable aperture rear sight, screw-on post front"),
    lgTalleyH27: R("https://www.eurooptic.com/talley-picatinny-rail-for-henry-homesteader-h024-h023-model-x-hush-crusr-marlin-p00252336", "EuroOptic", "Talley Picatinny rail for the Henry Homesteader (also listed for other Henry and Marlin models), P00252336 ($69.95)"),
    lgUscTfb: O("https://cdn-fastly.thefirearmblog.com/blog/tfb-review-the-hk-usc-carbine-44816548", "TFB (The Firearm Blog)", "TFB review: the HK USC carbine: HK drills and taps the USC for Picatinny rails on the top and the handguard, and does not include them"),
    lgUscRail: R("https://midwestgunworks.com/page/mgwi/prod/702393", "Midwest Gun Works", "Heckler & Koch SL8/USC Picatinny receiver rail, 702393 ($69.00): fits the HK USC, SL8 and UMP; aluminium; mounting screws included"),
    // the two pistols on this platform (12-20)
    lgDeMr: M("https://www.magnumresearch.com/desert-eagle/", "Magnum Research", "Desert Eagle Mark XIX (.50 AE, .44 Magnum, .357 Magnum; 6 in barrel): the top rail is a Picatinny-style optics rail on the barrel, compatible with single-slot mounts only; dual-slot mounts will not fit due to the slot spacing"),
    lgDeMan: M("https://www.magnumresearch.com/wp-content/uploads/2023/01/DE-Manual.pdf", "Magnum Research", "Desert Eagle operating instructions (2019), section 8: a 7/8 in Picatinny-style rail rib on top of the barrel, its cross slots for Weaver-style rings or a red dot; dovetail slots for the front and rear sights"),
    lgDeEgw: M("https://egwguns.com/trijicon-rmr-sro-holosun-407c-507c-mount-for-desert-eagle-post-2017", "EGW (Evolution Gun Works)", "Trijicon RMR / SRO, Holosun 407C / 507C mount for the Desert Eagle post 2017, 49534 ($49.99): 7075 aluminium, matte black hardcoat; replaces the rear sight in its dovetail; also takes the Swampfox Kingslayer and Holosun 508T; the pre-2017 version is 49503"),
    lgP50Si: O("https://www.shootingillustrated.com/articles/2021/7/17/review-kel-tec-p50-57x28-mm-pistol", "Shooting Illustrated", "Review: Kel-Tec P50 5.7x28 mm pistol (July 2021): a full-length Picatinny rail on top, the post front and notch rear sights in the groove down its centre; the reviewer mounted an Aimpoint Micro T-1"),
    lgEyeRel: O("https://www.americanrifleman.org/content/rifleman-q-a-eye-relief-explanation-application", "American Rifleman", "Rifleman Q&A: eye relief (March 2024): conventional rifle scopes give about 3 in of eye relief; long eye relief scopes, 15 to 21 in, are for handguns held at arm's length"),
    // the AK-pattern pistols on this platform (12-20, the AK step)
    lgZp92Gd: O("https://gundigest.com/gun-reviews/military-firearms-reviews/zastava-zpap92-the-serbian-krinkov/amp", "Gun Digest", "Zastava ZPAP92: the Serbian Krinkov (May 2021): unlike the M70, no scope rail on the side of the receiver; the Krinkov-style rear sight is on the hinged dust cover, whose hinge can take aftermarket Yugo-pattern dust covers with Picatinny rails"),
    lgZpapMan: M("https://zastavaarmsusa.com/wp-content/uploads/2019/06/ZPAP92-ZPAP85-manuals-ZA-USA.pdf", "Zastava Arms USA", "ZPAP92 and ZPAP85 owner's manual: no optics rail described on either pistol"),
    lgTwsM92: R("https://www.primaryarms.com/tws-dog-leg-scope-rail-gen-3-m85-m92-no-sight-tws33316", "Primary Arms", "TWS Dog Leg Scope Rail Gen 3, M85/M92, No Sight (TWS33316, $165.25): for the Yugo M85 and M92"),
    lgTwsStd: R("https://www.brownells.com/optics/rings-mounts/scope-bases/standard-gen-3-dog-leg-rail-for-akm-ak-47-ak-74-rifle", "Brownells", "Texas Weapon Systems AKM, AK-47/74 Gen 3 Dog Leg Rail, 33310 ($175.75): fits most AK-pattern rifles, stamped and milled receivers; replaces the dust cover and the rear sight leaf; the Draco pistols are not named"),
    lgDraco: O("https://www.pewpewtactical.com/century-arms-draco-review/", "Pew Pew Tactical", "Century Arms Draco review: no optics rail, and Century doesn't include a side optic mount"),
    lgKp9: M("https://kalashnikov-usa.com/product/kp-9-9x19mm-pistol-kalashnikov-usa/", "Kalashnikov USA", "KP-9 9x19mm pistol ($1,072): a hinged top cover with a Picatinny rail"),
    lgAkv: O("https://gunmagwarehouse.com/blog/the-psa-ak-v-the-pp-19-we-have-at-home/", "GunMag Warehouse", "The PSA AK-V: the PP-19 we have at home: the hinged top cover folds up and is railed for optics; with a Holosun HS510C on it, the cover held zero")
  });
})();

// ---- the mounts (the AR-15's Optic mount slot; added before the magnifier by a rep in hooks.py)
function gsxLgMount(o) {
  var specs = [["Made by", o.brand], ["Carries", o.what], ["Height", o.h], ["Made for", o.made]];
  if (o.mat) specs.push(["Material", o.mat]);
  return { id: o.id, brand: o.brand, name: o.name, short: o.short, price: o.usd || 0, blurb: o.blurb, specs: specs, category: "optic.mount", requires: ["picatinny"],
    p: { gsxLg: 1, gsxPlate: 1, gsxInBox: 0, gsxGunBox: 0, fits: o.fits, what: o.what, made: o.made, h: o.h, usd: o.usd != null ? o.usd : null, src: o.src, mat: o.mat || null, guns: o.guns || null, tall: o.tall || 0, cw: o.cw || null } };
}
var GSX_LG_T30 = ["op-razor", "gx-pa-slx-16", "gx-pa-plxc-18"];
var GSX_LG_T34 = ["gx-vortex-razor-110", "gx-nf-atacr-18"];
var GSX_LG_LOW = ["gx-bushnell-trs25", "gx-cvlife-1x22", "gx-feyachi-rs30"];
// the optics whose own Picatinny mount comes in the box (the ones listed on the Beryl's rail)
var GSX_LG_BOXED = ["op-510c", "op-403b", "op-exps3", "op-t2", "gx-sig-romeo5", "gx-holo-aems", "gx-aim-pro", "gx-aim-duty-rds", "gx-eotech-xps2", "gx-eotech-512", "gx-vortex-strikefire2", "gx-vortex-sparc", "gx-midten-1x25"];
var GSX_LG_MOUNTS = (function () {
  var flat = "Picatinny rails, made for AR-15 flat-tops";
  return [
    { id: "lg-scalar-leap01", brand: "Scalarworks", name: "LEAP/01 quick-detach mount, Aimpoint Micro footprint", short: "Scalarworks LEAP/01", usd: 159, fits: ["op-t2", "op-403b", "gx-sig-romeo5"],
      what: "Aimpoint Micro T-2, Holosun HS403B, SIG ROMEO5", h: "1.42 in (absolute co-witness), 1.57 in (lower third) or 1.93 in", made: "MIL-STD-1913 Picatinny rails", mat: "Aluminium, 43 to 51 g", src: ["lgLeap01"],
      blurb: "A light quick-detach mount for Micro-footprint dots, made in three heights: 1.42 in for an absolute co-witness, 1.57 in for a lower-third co-witness, and 1.93 in." },
    { id: "lg-unity-fast-micro", brand: "Unity Tactical", name: "FAST Micro mount, 2.26 in", short: "Unity FAST Micro", usd: 186, fits: ["op-t2"], tall: 1,
      what: "Aimpoint Micro T-2", h: "2.26 in optical centreline, above either co-witness height", made: "Picatinny rails", src: ["lgFastMicro"],
      blurb: "Unity's tall mount for the Aimpoint Micro: it puts the dot 2.26 in over the rail, higher than either co-witness height, so the head sits more upright behind it." },
    { id: "lg-trij-mro-low13", brand: "Trijicon", name: "MRO lower 1/3 co-witness mount (AC32069)", short: "Trijicon MRO lower 1/3 mount", usd: 48.99, fits: ["op-mro"], cw: "lower",
      what: "Trijicon MRO", h: "Lower 1/3 co-witness", made: "Picatinny rails", src: ["lgMro69"],
      blurb: "Trijicon's Picatinny mount for the MRO a little higher, so the iron sights sit in the lower third of the window (lower 1/3 co-witness)." },
    { id: "lg-trij-mro-full", brand: "Trijicon", name: "MRO full co-witness mount (AC32068)", short: "Trijicon MRO full co-witness mount", usd: 51.09, fits: ["op-mro"], cw: "abs",
      what: "Trijicon MRO", h: "Full (absolute) co-witness", made: "Picatinny rails", mat: "Aluminium, black anodised", src: ["lgMro68"],
      blurb: "Trijicon's Picatinny mount for the MRO at the height where the dot sits on top of an AR-15's iron sights (full co-witness)." },
    { id: "lg-trij-ta51", brand: "Trijicon", name: "ACOG flattop mount for MIL-STD rails (TA51)", short: "Trijicon TA51 flattop mount", usd: 68.99, fits: ["op-acog"],
      what: "Trijicon ACOG TA31 4x32", h: "Flat-top height for the ACOG", made: "MIL-STD-1913 (Picatinny) rails", src: ["lgTa51"],
      blurb: "Trijicon's mount that puts a 4x32 ACOG (and the 3.5x35, 5.5x50 and 1-6 VCOG) on a flat-top rail, in place of the base for a carry handle that the TA31 is made for." },
    { id: "lg-geissele-sp30", brand: "Geissele", name: "Super Precision AR-15 scope mount, 30 mm (05-404B)", short: "Geissele Super Precision 30 mm", usd: 335.99, fits: GSX_LG_T30,
      what: "30 mm scopes: Vortex Razor HD Gen II-E 1-6x24, Primary Arms SLx 1-6x24 and PLxC 1-8x24", h: "1.54 in", made: "AR-15/M4 uppers", mat: "7075-T6 aluminium", src: ["lgGsp30", "lgGsp"],
      blurb: "A one-piece mount machined for an AR-15 upper: it spans seven rail slots and holds a 30 mm scope forward at 1.54 in, where the eye sits over the stock." },
    { id: "lg-geissele-sp34", brand: "Geissele", name: "Super Precision AR-15 scope mount, 34 mm (05-417B)", short: "Geissele Super Precision 34 mm", usd: 335.99, fits: GSX_LG_T34,
      what: "34 mm scopes: Vortex Razor HD Gen III 1-10x24, Nightforce ATACR 1-8x24", h: "1.54 in", made: "AR-15/M4 uppers", mat: "7075-T6 aluminium", src: ["lgGsp34", "lgGsp"],
      blurb: "The same one-piece Geissele mount with 34 mm rings, for the larger-tube scopes." },
    { id: "lg-vortex-cm202", brand: "Vortex Optics", name: "Sport Cantilever 30 mm mount, 2 in offset (CM-202)", short: "Vortex Sport Cantilever 30 mm", usd: 179.99, fits: GSX_LG_T30,
      what: "30 mm scopes: Vortex Razor HD Gen II-E 1-6x24, Primary Arms SLx 1-6x24 and PLxC 1-8x24", h: "1.59 in", made: flat, src: ["lgCm202"],
      blurb: "A one-piece cantilever mount for flat-top AR-15s: its 30 mm rings sit 2 in forward of the clamp, which brings the scope's eye relief to where the head is." },
    { id: "lg-vortex-cm534", brand: "Vortex Optics", name: "Precision Extended Cantilever 34 mm mount (CM-534)", short: "Vortex Precision Cantilever 34 mm", usd: 199.49, fits: GSX_LG_T34,
      what: "34 mm scopes: Vortex Razor HD Gen III 1-10x24, Nightforce ATACR 1-8x24", h: "1.57 in", made: "Picatinny rails", src: ["lgCm534"],
      blurb: "Vortex's extended cantilever mount with 34 mm rings, for the larger-tube scopes." },
    { id: "lg-utg-riser", brand: "UTG (Leapers)", name: "Super Slim Picatinny riser, 1 in, 13 slots (MT-RSX1L)", short: "UTG 1 in Picatinny riser", usd: 28.97, fits: GSX_LG_LOW,
      what: "Low-mounted dots: Bushnell TRS-25, CVLIFE 1x22x33, Feyachi RS-30", h: "Raises the rail 1 in", made: "Picatinny rails", src: ["lgUtg"],
      blurb: "A 1 in Picatinny riser, 5.5 in long, that lifts a low-mounted dot up to where the eye sits over an AR-15's stock." },
    { id: "lg-fbr-beryl", brand: "FB Radom", name: "1913 Picatinny Beryl optics rail", short: "FB Radom Beryl optics rail", usd: 194.99, fits: GSX_LG_BOXED, guns: ["fb-radom-beryl"],
      what: "Optics with their own Picatinny mount", h: "Above the iron sight picture", made: "the FB Radom Beryl, on its rear trunnion and rear sight", src: ["lgBerylRail"],
      blurb: "FB Radom's Picatinny rail for the Beryl, made for its rear trunnion and rear sight. It places the optic above the iron sight picture, and the optic clamps on with its own mount." },
    // FN PS90 only: low-profile mounts that take the PS90's top rail's place and carry the optic on its own footprint
    { id: "lg-hbi-ps90-micro", brand: "HB Industries", name: "FN P90/PS90 low profile optic mount, Aimpoint Micro footprint", short: "HB Industries PS90 low mount, Aimpoint Micro", usd: 104, fits: ["op-t2", "op-403b", "gx-sig-romeo5", "gx-vortex-sparc"], guns: ["fn-ps90"],
      what: "Aimpoint Micro-footprint dots: the Micro T-2, Holosun 403B, SIG ROMEO5 and Vortex SPARC", h: "lower over the bore than on the factory rail", made: "the FN PS90, in place of its top rail", mat: "6061-T6 aluminium", src: ["lgHbi", "lgHbiAr"],
      blurb: "A billet mount that replaces the PS90's top rail and holds the dot straight on its Aimpoint Micro footprint, so it sits lower over the bore for a more natural cheek weld." },
    { id: "lg-hbi-ps90-mro", brand: "HB Industries", name: "FN P90/PS90 low profile optic mount, Trijicon MRO footprint", short: "HB Industries PS90 low mount, MRO", usd: 104, fits: ["op-mro"], guns: ["fn-ps90"],
      what: "Trijicon MRO", h: "lower over the bore than on the factory rail", made: "the FN PS90, in place of its top rail", mat: "6061-T6 aluminium", src: ["lgHbi", "lgHbiAr"],
      blurb: "The same HB Industries mount cut for the Trijicon MRO, which then needs no Picatinny mount of its own." },
    { id: "lg-hbi-ps90-aems", brand: "HB Industries", name: "FN P90/PS90 low profile optic mount, Holosun AEMS footprint", short: "HB Industries PS90 low mount, AEMS", usd: 104, fits: ["gx-holo-aems"], guns: ["fn-ps90"],
      what: "Holosun AEMS", h: "lower over the bore than on the factory rail", made: "the FN PS90, in place of its top rail", mat: "6061-T6 aluminium", src: ["lgHbi", "lgHbiAr"],
      blurb: "The same HB Industries mount cut for the Holosun AEMS, in place of the mount in its box." },
    // rails three carbines need before any optic goes on (as the Beryl's does): they carry the optics that come with
    // their own Picatinny mount
    { id: "lg-hk-sp5-rail", brand: "Heckler & Koch", name: "SP5/SP5K Picatinny rail (50226207)", short: "HK SP5/SP5K Picatinny rail", usd: 369, fits: GSX_LG_BOXED, guns: ["hk-sp5", "hk-sp5k-pdw"],
      what: "Optics with their own Picatinny mount", h: "Above the receiver; the iron sights stay usable", made: "the HK SP5 and SP5K, clamped to the tabs on top of the receiver", mat: "Aluminium", src: ["lgSp5Hk", "lgSp5Rail", "lgSp5kSi"],
      blurb: "HK's own Picatinny rail for the SP5 and SP5K. It clamps to four small tabs on top of the receiver, and the iron sights can still be used with it on." },
    { id: "lg-talley-homesteader", brand: "Talley", name: "Picatinny rail for the Henry Homesteader (P00252336)", short: "Talley Homesteader Picatinny rail", usd: 69.95, fits: GSX_LG_BOXED, guns: ["henry-homesteader-9mm"],
      what: "Optics with their own Picatinny mount", h: "On top of the receiver", made: "the Henry Homesteader, on its receiver", src: ["lgTalleyH27", "lgHenryH27"],
      blurb: "Talley's Picatinny rail made for the Henry Homesteader, whose receiver Henry drills and taps for a scope base. An optic clamps to it with its own mount." },
    { id: "lg-hk-usc-rail", brand: "Heckler & Koch", name: "SL8/USC Picatinny receiver rail (702393)", short: "HK USC Picatinny receiver rail", usd: 69, fits: GSX_LG_BOXED, guns: ["hk-usc"],
      what: "Optics with their own Picatinny mount", h: "On top of the receiver", made: "the HK USC (and the SL8 and UMP), with its mounting screws", mat: "Aluminium", src: ["lgUscRail", "lgUscTfb"],
      blurb: "HK's own Picatinny rail for the top of the USC's receiver, sold with its mounting screws. TFB's review says HK drills and taps the USC for it but does not include one." },
    // railed top covers two kinds of AK-pattern pistol need before any optic (12-20)
    { id: "lg-tws-m85m92", brand: "Texas Weapon Systems", name: "Dog Leg Scope Rail Gen 3, M85/M92, no sight (33316)", short: "TWS Dog Leg Rail Gen 3, M85/M92", usd: 165.25, fits: GSX_LG_BOXED, guns: ["zastava-zpap-m92", "zastava-arms-zpap85"],
      what: "Optics with their own Picatinny mount", h: "On the top cover, over the receiver", made: "Zastava's M85 and M92, in place of the factory top cover", mat: "Aluminium", src: ["lgTwsM92", "lgZp92Gd"],
      blurb: "TWS's railed top cover in the version for Zastava's M85 and M92. It takes the place of the factory cover, which carries the rear sight, and is sold without a sight." },
    { id: "lg-tws-draco", brand: "Texas Weapon Systems", name: "Dog Leg Rail Gen 3, AKM / AK-47 / AK-74 (33310)", short: "TWS Dog Leg Rail Gen 3", usd: 175.75, fits: GSX_LG_BOXED, guns: ["century-arms-mini-draco", "century-arms-micro-draco"],
      what: "Optics with their own Picatinny mount", h: "On the top cover, over the receiver", made: "most AK-pattern rifles, stamped or milled (TWS does not name the Draco pistols)", mat: "Aluminium", src: ["lgTwsStd", "lgDraco"],
      blurb: "TWS's standard railed top cover. It takes the place of the dust cover and the rear sight leaf, hinging on the rear sight block and locking at the back." }
  ].map(gsxLgMount);
})();
function gsxLgMounts() { return GSX_LG_MOUNTS; }
var GSX_LG_MOUNT_BY_ID = {};
GSX_LG_MOUNTS.forEach(function (m) { GSX_LG_MOUNT_BY_ID[m.id] = m; });

// ---- how each optic goes on an AR-15 flat-top. box: the mount in its box sets it at AR-15 height (alt: mounts
// sold separately that take that mount's place); mounts: the mounts it needs, the first one fitted for you
var GSX_LG_OPT = {
  "op-510c": { box: "its built-in quick-detach Picatinny mount, 1.41 in dot height (absolute co-witness)", src: "lgHolo510" },
  "op-403b": { box: "a lower 1/3 co-witness mount (1.63 in), with a 0.75 in low mount also in the box", src: "lgHolo403", alt: ["lg-scalar-leap01"] },
  "op-exps3": { box: "its quick-detach base, raised 7 mm for a lower 1/3 co-witness", src: "lgExps3" },
  "op-t2": { box: "an LRP mount with a 39 mm spacer (Aimpoint's AR-15 Ready kit, 200198, as priced here)", src: "lgT2Ar", alt: ["lg-scalar-leap01", "lg-unity-fast-micro"],
    also: { txt: "Aimpoint also sells the T-2 on its standard mount (200170), which puts the optical axis 20 mm (0.8 in) over the rail: too low on an AR-15 without a spacer or a taller mount.", src: "lgT2" } },
  "gx-sig-romeo5": { box: "a 1.41 in co-witness riser mount, with a low Picatinny mount also in the box", src: "lgRomeo5", alt: ["lg-scalar-leap01"] },
  "gx-holo-aems": { box: "a lower 1/3 co-witness mount, 1.63 in dot height", src: "lgAems" },
  "gx-aim-pro": { box: "the QRP2 mount with its AR-15 spacer, 39 mm optical axis", src: "lgAimPro" },
  "gx-aim-duty-rds": { box: "a 39 mm one-piece torsion nut mount, AR-15 ready", src: "lgAimDuty" },
  "gx-eotech-xps2": { box: "its built-in cross-bolt mount, at absolute co-witness height", src: "lgXps2" },
  "gx-eotech-512": { box: "its built-in cross-bolt mount for Picatinny and Weaver rails, set up to co-witness with iron sights", src: "lg512", src2: "lg512Gm" },
  "gx-vortex-strikefire2": { box: "a lower 1/3 co-witness cantilever mount, 40 mm", src: "lgSf2" },
  "gx-vortex-sparc": { box: "a multi-height mount: 37 mm for an absolute or 40 mm for a lower 1/3 co-witness", src: "lgSparc" },
  "gx-midten-1x25": { box: "a riser mount, for a low or lower 1/3 co-witness", src: "lgMidten" },
  "op-mro": { why: "This MRO is the version sold without a mount, so it needs one of Trijicon's MRO mounts for the rail.", src: "lgMroNm", mounts: ["lg-trij-mro-low13", "lg-trij-mro-full"] },
  "op-acog": { why: "The TA31 is made for Trijicon's base for an M16 / AR-15 carry handle (with the TA30 screw kit), so a flat-top needs the TA51 flattop mount.", src: "lgTa31", mounts: ["lg-trij-ta51"] },
  "op-razor": { why: "A 1-6x scope with a 30 mm tube: on the {g} it rides in a one-piece mount with 30 mm rings.", src: "lgRazor16", mounts: ["lg-vortex-cm202", "lg-geissele-sp30"] },
  "gx-pa-slx-16": { why: "A 1-6x scope with a 30 mm tube: on the {g} it rides in a one-piece mount with 30 mm rings.", src: "lgSlx", mounts: ["lg-vortex-cm202", "lg-geissele-sp30"] },
  "gx-pa-plxc-18": { why: "A 1-8x scope with a 30 mm tube: on the {g} it rides in a one-piece mount with 30 mm rings.", src: "lgPlxc", mounts: ["lg-vortex-cm202", "lg-geissele-sp30"] },
  "gx-vortex-razor-110": { why: "A 1-10x scope with a 34 mm tube: on the {g} it rides in a one-piece mount with 34 mm rings.", src: "lgRzr110", mounts: ["lg-vortex-cm534", "lg-geissele-sp34"] },
  "gx-nf-atacr-18": { why: "A 1-8x scope with a 34 mm tube: on the {g} it rides in a one-piece mount with 34 mm rings.", src: "lgAtacr", mounts: ["lg-geissele-sp34", "lg-vortex-cm534"] },
  "gx-bushnell-trs25": { low: "its own low rail mount (Bushnell's Hi-Rise riser block comes only with the AR731306 versions)", why: "Bushnell says the TRS-25 needs a riser to sit at the right height on an AR-15 flat-top; its own Hi-Rise riser block comes only with the AR731306 versions.", src: "lgTrs25", mounts: ["lg-utg-riser"] },
  "gx-cvlife-1x22": { low: "its own low 20 mm rail clamp, with no riser", why: "Its own mount is a low 20 mm rail clamp with no riser, so on the {g}'s top rail it sits below where the eye is over the stock: a riser lifts it.", src: "lgCvlife", mounts: ["lg-utg-riser"] },
  "gx-feyachi-rs30": { low: "its own low Picatinny clamp, with no riser", why: "Its own mount is a low Picatinny clamp with no riser, so on the {g}'s top rail it sits below where the eye is over the stock: a riser lifts it.", src: "lgFey", mounts: ["lg-utg-riser"] }
};

// ---- the rifles. kind ar: an AR-15 or AR-10 pattern flat-top (every gun on the platform not listed here, and the
// base build); rail: another design with a Picatinny top rail; beryl: needs FB Radom's optics rail first
var GSX_LG_SYS = {
  ar: { label: "AR-15 flat-top: Picatinny rail on the upper receiver", ar: 1,
    needs: "On an AR-pattern flat-top, the {o} clamps to the Picatinny rail on top of the upper receiver.",
    noteS: "Every optic here goes on an AR-15 flat-top. Mount in box: its own mount sets the height. Needs mount: the mount it needs is fitted for you.",
    noteL: "Optics clamp to the Picatinny rail on top of the upper receiver. Most red dots and holographic sights come with a mount that sets them at the height of the iron sights (an absolute or lower 1/3 co-witness). The MRO and the ACOG TA31 here come without a flat-top mount, the low-mounted dots need a riser, and the magnified scopes ride in a one-piece mount sized for their tube: the mount each one needs is fitted for you, with its price." },
  rail: { label: "Picatinny rail on top of the receiver", ar: 0,
    needs: "The {g} carries the {o} on the Picatinny rail along the top of its receiver.",
    noteS: "Every optic here goes on the {g}'s top rail. Mount in box: its own mount sets the height. Needs mount: the mount it needs is fitted for you.",
    noteL: "The {g} carries optics on the Picatinny rail along the top of its receiver. The optics and mounts are the ones an AR-15 takes, and the mount each one needs is fitted for you; the co-witness heights their makers give are for AR-15 iron sights." },
  railfore: { label: "Picatinny rail on top of the fore-end", ar: 0,
    needs: "The {g} carries the {o} on the Picatinny rail along the top of its fore-end.",
    noteS: "Every optic here goes on the {g}'s fore-end rail. Mount in box: its own mount sets the height. Needs mount: the mount it needs is fitted for you.",
    noteL: "The {g} carries optics on the Picatinny rail along the top of its fore-end. The optics and mounts are the ones an AR-15 takes, and the mount each one needs is fitted for you; the co-witness heights their makers give are for AR-15 iron sights." },
  // needs a rail first: rail = the mount id fitted for every optic, railOf = the rail as the sentences name it
  hksp5: { label: "HK's SP5/SP5K Picatinny rail, clamped to the receiver (sold separately)", ar: 0, rail: "lg-hk-sp5-rail", railOf: "HK's SP5/SP5K Picatinny rail",
    needs: "On the {g}, the {o} clamps with its own mount to HK's Picatinny rail, which grips the top of the receiver.",
    noteS: "The {g} takes an optic on HK's clamp-on Picatinny rail. Needs rail: the rail is fitted for you, and the optic clamps to it with the mount in its box. Only optics with their own Picatinny mount are listed.",
    noteL: "The {g} has no optics mount of its own: an optic goes on a clamp-on Picatinny rail such as HK's, which grips the top of the receiver (HK's claw mount is the other way). HK's rail is fitted for you, and the optic clamps to it with the mount in its box. Only optics that come with their own Picatinny mount are listed: on the raised rail, no source gives the height a riser or cantilever mount would put an optic at." },
  homesteader: { label: "Talley's Picatinny rail on the receiver (sold separately)", ar: 0, rail: "lg-talley-homesteader", railOf: "Talley's Picatinny rail",
    needs: "On the {g}, the {o} clamps with its own mount to Talley's Picatinny rail on top of the receiver.",
    noteS: "The {g} takes an optic on a rail on its receiver. Needs rail: Talley's Picatinny rail is fitted for you, and the optic clamps to it with the mount in its box. Only optics with their own Picatinny mount are listed.",
    noteL: "Henry drills and taps the {g}'s receiver for a Weaver 63B base. Talley makes a Picatinny rail for the Homesteader, fitted for you, and the optic clamps to it with the mount in its box. Only optics that come with their own Picatinny mount are listed: no source gives the height a riser or cantilever mount would put an optic at on this carbine." },
  usc: { label: "HK's Picatinny receiver rail (sold separately)", ar: 0, rail: "lg-hk-usc-rail", railOf: "HK's receiver rail",
    needs: "On the {g}, the {o} clamps with its own mount to HK's Picatinny rail on top of the receiver.",
    noteS: "The {g} takes an optic on a rail screwed to its receiver. Needs rail: HK's receiver rail is fitted for you, and the optic clamps to it with the mount in its box. Only optics with their own Picatinny mount are listed.",
    noteL: "The {g} takes a Picatinny rail screwed to the top of its receiver; HK's own receiver rail is fitted for you, and the optic clamps to it with the mount in its box. Only optics that come with their own Picatinny mount are listed: no source gives the height a riser or cantilever mount would put an optic at on this carbine." },
  beryl: { label: "FB Radom's Picatinny optics rail for the Beryl (sold separately)", ar: 0, rail: "lg-fbr-beryl", railOf: "FB Radom's optics rail",
    needs: "On the Beryl, the {o} clamps with its own mount to FB Radom's Picatinny optics rail, which places it above the iron sight picture.",
    noteS: "The Beryl takes an optic on FB Radom's optics rail. Needs rail: the rail is fitted for you, and the optic clamps to it with the mount in its box. Only optics with their own Picatinny mount are listed.",
    noteL: "The Beryl takes an optic on FB Radom's Picatinny optics rail, made for its rear trunnion and rear sight, which places the optic above the iron sight picture; the rail is fitted for you. Only optics that come with their own Picatinny mount are listed: the rail already raises the optic, and no source gives the height a riser or cantilever mount would put it at." },
  // the two pistols on the carbine platform (12-20), held at arm's length (sys.pistol): no rifle scope or magnifier,
  // whose few inches of eye relief are for a shoulder-fired gun (GSX_LG_EYE)
  // desert: the Desert Eagle's Picatinny-style rail on its barrel takes single-slot mounts only (Magnum Research), so
  // each optic with its own mount is "not verified" (sys.check) and one that needs a separate mount is not listed
  desert: { label: "Picatinny-style rail on top of the barrel (single-slot mounts only)", ar: 0, pistol: 1, boxOnly: 1, low: 1, railOf: "the Picatinny-style rail on its barrel",
    needs: "On the {g}, the {o} clamps with its own mount to the Picatinny-style rail on top of the barrel.",
    check: { head: "Fits only if its mount takes a single rail slot", tag: "Single-slot mount only", src: "lgDeMr",
      why: "Magnum Research says the {g}'s barrel rail takes single-slot mounts only: dual-slot mounts will not fit because of the slot spacing. Check that this optic's own mount clamps a single slot." },
    noneWhy: "Only optics that come with their own Picatinny mount are listed for the {g}: Magnum Research says its barrel rail takes single-slot mounts only, and no source lists a separate mount for the {o} as one that fits it.",
    noneMsg: "{o} removed: on the {g}'s barrel rail only optics with their own single-slot Picatinny mount are listed.", noneSrc: "lgDeMr",
    noteS: "Optics clamp to the rail on the {g}'s barrel. Magnum Research says it takes single-slot mounts only, so every optic here says Check fit.",
    noteL: "The {g} carries an optic on the Picatinny-style rail on top of its barrel. Magnum Research says that rail takes single-slot mounts only (dual-slot mounts will not fit the slot spacing), so only optics with their own mount are listed, each one to check. Rifle scopes and magnifiers are not listed: the {g} is held at arm's length." },
  // railpistol: a pistol with a full-length Picatinny top rail (the Kel-Tec P50)
  railpistol: { label: "Full-length Picatinny rail on top", ar: 0, pistol: 1, boxOnly: 1, low: 1, railOf: "its full-length top rail",
    noneWhy: "Only optics that come with their own Picatinny mount are listed for the {g}: the {o} needs a separate mount, and the ones made for it set it at an AR-15's sight height, not this pistol's.",
    noneMsg: "{o} removed: on the {g}'s top rail only optics with their own Picatinny mount are listed.",
    needs: "The {g} carries the {o} on the full-length Picatinny rail along its top.",
    noteS: "Every optic here clamps to the {g}'s top rail with its own mount. Rifle scopes and magnifiers are not listed: it is a pistol.",
    noteL: "The {g} carries optics on the full-length Picatinny rail along its top, each with the mount it comes with. Rifle scopes and magnifiers are not listed: it is a pistol, held at arm's length, and their eye relief is a few inches. The co-witness heights the optics' makers give are for AR-15 iron sights." },
  // the AK-pattern pistols (12-20, the AK step). akyugop: Zastava's ZPAP92 and ZPAP85 have no optics rail; TWS's railed
  // top cover for the M85/M92 is fitted before any optic (as the SP5's rail is)
  akyugop: { label: "TWS's Dog Leg railed top cover for the M85/M92 (sold separately)", ar: 0, rail: "lg-tws-m85m92", railOf: "TWS's Dog Leg railed top cover",
    needs: "On the {g}, the {o} clamps with its own mount to the rail of TWS's Dog Leg top cover, which takes the place of the factory cover.",
    noteS: "The {g} takes an optic on a railed top cover. Needs rail: TWS's Dog Leg cover for the M85/M92 is fitted for you, and the optic clamps to it with the mount in its box. Only optics with their own Picatinny mount are listed.",
    noteL: "The {g} has no optics rail of its own, so an optic goes on a railed top cover in place of the factory one. Texas Weapon Systems makes its Dog Leg cover for Zastava's M85 and M92; it is fitted for you, and the optic clamps to it with the mount in its box. Only optics that come with their own Picatinny mount are listed: no source gives the height a riser or cantilever mount would put an optic at on this cover." },
  // akdraco: Century's Draco pistols come without an optics rail; TWS's standard railed top cover is fitted, and every
  // fit on it is to check, since TWS lists most AK-pattern rifles but not the Dracos by name
  akdraco: { label: "TWS's Dog Leg railed top cover (sold separately; the Dracos are not named by TWS)", ar: 0, rail: "lg-tws-draco", railOf: "TWS's Dog Leg railed top cover",
    needs: "On the {g}, the {o} clamps with its own mount to the rail of TWS's Dog Leg top cover, which takes the place of the dust cover and the rear sight leaf.",
    check: { head: "Fits only if TWS's cover fits the {g}", tag: "Draco not listed by TWS", src: "lgTwsStd", row: "Sold separately; check that it fits",
      fit: "TWS lists it for most AK-pattern rifles, not the Draco pistols by name: check that it fits",
      why: "TWS says its standard Dog Leg cover fits most AK-pattern rifles with stamped or milled receivers, but it doesn't name the Draco pistols, so check that it fits the {g}." },
    noteS: "The {g} has no optics rail. Needs rail: TWS's Dog Leg railed top cover is fitted for you, to check on this pistol, and the optic clamps to it with the mount in its box.",
    noteL: "Century's Draco pistols come without an optics rail or a side optic mount (Pew Pew Tactical's review of the Draco). An optic goes on a railed top cover instead: Texas Weapon Systems' standard Dog Leg, which fits most AK-pattern rifles, stamped or milled, is fitted for you, but TWS doesn't name the Dracos, so each optic says Check fit. Only optics that come with their own Picatinny mount are listed: no source gives the height a riser or cantilever mount would put an optic at on this cover." },
  // railcover: a Picatinny rail on the gun's own hinged top cover (Kalashnikov USA's KP-9, PSA's AK-V)
  railcover: { label: "Picatinny rail on the hinged top cover", ar: 0,
    needs: "The {g} carries the {o} on the Picatinny rail of its hinged top cover.",
    noteS: "Every optic here goes on the rail of the {g}'s hinged top cover. Mount in box: its own mount sets the height. Needs mount: the mount it needs is fitted for you.",
    noteL: "The {g}'s hinged top cover carries a Picatinny rail for optics. The optics and mounts are the ones an AR-15 takes, and the mount each one needs is fitted for you; the co-witness heights their makers give are for AR-15 iron sights." }
};
var GSX_LG_GUNS = {
  "daniel-defense-ddm4-v7": { kind: "ar", src: "lgDdV7" },
  "barrett-model-82a1-50-bmg": { kind: "rail", src: "lgB82", cant: 27 },
  "barrett-m107a1-29": { kind: "rail", src: "lgB107", cant: 27 },
  "barrett-m107a1-20-6": { kind: "rail", src: "lgB107", cant: 27 },
  "ptr-industries-ptr-91": { kind: "rail", src: "lgPtr", srcs: ["lgPtr", "lgWarne"],
    note: { txt: "PTR's current PTR 91 GIR has a welded Picatinny rail. Older PTR 91s and HK91-type rifles without one take a claw-style mount on the receiver instead (Warne).", src: "lgWarne" } },
  "iwi-galil-ace-gen-ii": { kind: "rail", src: "lgAce" },
  "iwi-carmel": { kind: "rail", src: "lgCarmel" },
  "cz-bren-2-ms-carbine": { kind: "rail", src: "lgBren" },
  "kel-tec-su-16c": { kind: "rail", src: "lgSu16", note: { txt: "The rail also carries the SU-16C's aperture rear sight, so the optic shares it.", src: "lgSu16" } },
  "fb-radom-beryl": { kind: "beryl", src: "lgBerylRail" },
  // bullpups (the bullpup platform; every one has a Picatinny rail along its top)
  "iwi-tavor-x95-16-5": { kind: "rail", src: "lgX95", srcs: ["lgX95", "lgX95Iwi"], note: { txt: "Its iron sights fold into the top rail, a tritium front blade and an aperture rear, so an optic shares the rail with them.", src: "lgX95Iwi" } },
  "iwi-tavor-x95-13-sbr": { kind: "rail", src: "lgX95", srcs: ["lgX95", "lgX95Iwi"], note: { txt: "Its iron sights fold into the top rail, a tritium front blade and an aperture rear, so an optic shares the rail with them.", src: "lgX95Iwi" } },
  "iwi-tavor-x95-18-5-restricted": { kind: "rail", src: "lgX95", srcs: ["lgX95", "lgX95Iwi"], note: { txt: "Its iron sights fold into the top rail, a tritium front blade and an aperture rear, so an optic shares the rail with them.", src: "lgX95Iwi" } },
  "iwi-tavor-7-16-5": { kind: "rail", src: "lgTavor7", note: { txt: "It comes with no backup iron sights, so the rail is for the optic or sights you add.", src: "lgTavor7" } },
  "steyr-aug-a3-m1-16": { kind: "rail", src: "lgAug", note: { txt: "Steyr sells the A3 M1 with a short or a high Picatinny rail, or with an optic built in; on the rifles American Rifleman tested, the high rail sat 0.82 in above the stock comb and the short rail 0.435 in.", src: "lgAug" } },
  "springfield-armory-hellion": { kind: "rail", src: "lgHellionAl", srcs: ["lgHellionAl", "lgHellion"], note: { txt: "Its flip-up iron sights sit at the two ends of the top rail, so an optic goes on between them.", src: "lgHellionAl" } },
  "fn-ps90": { kind: "rail", src: "lgPs90", srcs: ["lgPs90", "lgHbiAr"], extra: ["lg-hbi-ps90-micro", "lg-hbi-ps90-mro", "lg-hbi-ps90-aems"],
    note: { txt: "FN fits a MIL-STD 1913 rail with a backup iron sight. HB Industries makes low-profile mounts that take that rail's place and hold an Aimpoint Micro-footprint dot, an MRO or an AEMS lower over the bore.", src: "lgHbiAr" } },
  "keltec-rdb-223": { kind: "rail", src: "lgRdb", note: { txt: "It ships without sights, so the rail is for the optic or sights you add.", src: "lgRdb" } },
  "kel-tec-rdb-c": { kind: "rail", src: "lgRdbC", note: { txt: "It ships without sights, so the rail is for the optic or sights you add.", src: "lgRdbC" } },
  "desert-tech-mdrx": { kind: "rail", src: "lgMdrx", note: { txt: "No sights come with it: a Picatinny rail covers its top for the optic or sights you add.", src: "lgMdrx" } },
  // pistol-calibre carbines (the pcc platform): a gun not listed gets the platform's rail on top of the receiver
  "springfield-saint-victor-9mm": { kind: "ar", src: "lgSaintV9", note: { txt: "Springfield fits it with low-profile, spring-loaded flip-up sights as standard.", src: "lgSaintV9" } },
  "ruger-pc-carbine-19102": { kind: "rail", src: "lgRugerPc", note: { txt: "Ruger notes that optics and optic mounts that reach more than 0.275 in below the top of the rail may not fit the PC Carbine. Its own sights are an adjustable ghost-ring rear and a protected blade front.", src: "lgRugerPc" } },
  "beretta-cx4-storm": { kind: "rail", src: "lgCx4", note: { txt: "Its iron sights, a post front and an aperture rear, adjust for windage and elevation and are protected by polymer wings.", src: "lgCx4" } },
  "hi-point-995ts-carbine": { kind: "rail", src: "lgHiPt", note: { txt: "Pew Pew Tactical's reviewer found the rear peep sight a bit low and had to crunch down on the stock; with a red dot, which they recommend, that no longer matters.", src: "lgHiPt" } },
  "kel-tec-sub2000-gen2": { kind: "railfore", src: "lgSub2g2", note: { txt: "An optic on its top rail keeps it from folding all the way unless the optic sits on an offset mount.", src: "lgSub2g2" } },
  "keltec-sub2000-gen3": { kind: "railfore", src: "lgSub2g3", note: { txt: "Its 12.75 in rail is moulded into the fore-end, which turns as the carbine folds, so it folds in half with the optic still on. This version has no iron sights.", src: "lgSub2g3" } },
  "smith-wesson-mp-fpc": { kind: "railfore", src: "lgFpc", note: { txt: "The rail is on top of the handguard, which folds to the side with the barrel, so the optic stays on when it folds; in American Rifleman's test it kept a repeatable zero. It comes without sights.", src: "lgFpc" } },
  "ptr-industries-ptr-9ct": { kind: "rail", src: "lgPtr9", note: { txt: "Its precision-welded top rail takes an optic, and it keeps the traditional iron sights.", src: "lgPtr9" } },
  "century-arms-ap5": { kind: "rail", src: "lgAp5", note: { txt: "Century includes a Picatinny rail mount for optics; TFB's reviewer kept an optic on it for seven months and it held zero.", src: "lgAp5" } },
  "hk-sp5": { kind: "hksp5", src: "lgSp5Ar", srcs: ["lgSp5Ar", "lgSp5Hk"], note: { txt: "HK does not supply the SP5 with a rail: an optic goes on a clamp-on Picatinny rail such as HK's, or on HK's quick-detach claw mount. Its own sights are a drum rear and a hooded post front.", src: "lgSp5Ar" } },
  "hk-sp5k-pdw": { kind: "hksp5", src: "lgSp5kSi", srcs: ["lgSp5kSi", "lgSp5Hk"], note: { txt: "Its only optics mounts are clamp-on rails that grip four small tabs on the receiver; with HK's rail on, the iron sights can still be used.", src: "lgSp5kSi" } },
  "henry-homesteader-9mm": { kind: "homesteader", src: "lgHenryH27", srcs: ["lgHenryH27", "lgTalleyH27"], note: { txt: "Henry fits an adjustable aperture rear sight and a screw-on post front.", src: "lgHenryH27" } },
  "hk-usc": { kind: "usc", src: "lgUscTfb", srcs: ["lgUscTfb", "lgUscRail"], note: { txt: "TFB's review says HK drills and taps the USC for Picatinny rails on the top and the handguard but does not include them.", src: "lgUscTfb" } }
};
// other designs with a Picatinny top rail (no page of theirs was read for it: the generic rail text)
["fn-scar-16s", "fn-scar-17s", "fn-scar-20s", "fn-scar-16s-nrch", "sig-sauer-mcx-spear", "sig-sauer-mcx-spear-lt", "sig-sauer-mcx-spear-lt-762x39-16", "sig-sauer-mcx-regulator"].forEach(function (id) { GSX_LG_GUNS[id] = GSX_LG_GUNS[id] || { kind: "rail" }; });
// AR-pattern carbines and pistols on the pcc platform, no page of theirs read for the rail (the AR flat-top text)
["psa-ar-v-16-9mm", "smith-wesson-mp15-pistol", "hk-mr556-a4-pistol-11", "cmmg-banshee"].forEach(function (id) { GSX_LG_GUNS[id] = GSX_LG_GUNS[id] || { kind: "ar" }; });
// the pistols catalogued on the carbine platform (12-20): the Desert Eagles (rail on the barrel, single-slot mounts
// only; EGW's mount for a pistol red dot in the rear sight dovetail named in a note) and the Kel-Tec P50
["magnum-research-desert-eagle-mark-xix-50ae", "magnum-research-desert-eagle-mark-xix-44mag", "magnum-research-desert-eagle-mark-xix-357"].forEach(function (id) {
  GSX_LG_GUNS[id] = { kind: "desert", src: "lgDeMr", srcs: ["lgDeMr", "lgDeMan", "lgDeEgw"],
    note: { txt: "For a small pistol red dot instead, EGW makes a mount that takes the rear sight's place in its dovetail: 49534 ($49.99, 7075 aluminium) carries a Trijicon RMR or SRO, a Holosun 407C, 507C or 508T, or a Swampfox Kingslayer on a Desert Eagle made since 2017 (49503 is the pre-2017 version).", src: "lgDeEgw" } };
});
GSX_LG_GUNS["kel-tec-p50"] = { kind: "railpistol", src: "lgP50Si",
  note: { txt: "Its post front and notch rear sights sit in the groove down the centre of the rail. Shooting Illustrated's reviewer mounted an Aimpoint Micro T-1 on it.", src: "lgP50Si" } };
// the AK-pattern pistols (12-20, the AK step; the AK rifles are in real_fit_ak.js)
GSX_LG_GUNS["zastava-zpap-m92"] = { kind: "akyugop", src: "lgTwsM92", srcs: ["lgZp92Gd", "lgTwsM92"],
  note: { txt: "Gun Digest notes that unlike the M70 rifle, the ZPAP92 has no scope rail on the side of its receiver; its rear sight is on the hinged top cover. TWS sells this cover without a sight, so the factory rear sight goes with the cover it replaces.", src: "lgZp92Gd" } };
GSX_LG_GUNS["zastava-arms-zpap85"] = { kind: "akyugop", src: "lgTwsM92", srcs: ["lgZpapMan", "lgTwsM92"],
  note: { txt: "The ZPAP85 is Zastava's 5.56 mm pistol on the M85, and TWS lists this cover for the M85. Zastava's manual for the ZPAP92 and ZPAP85 describes no optics rail on either.", src: "lgZpapMan" } };
["century-arms-mini-draco", "century-arms-micro-draco"].forEach(function (id) {
  GSX_LG_GUNS[id] = { kind: "akdraco", src: "lgTwsStd", srcs: ["lgDraco", "lgTwsStd"],
    note: { txt: "Pew Pew Tactical's review of Century's Draco found no optics rail, and Century doesn't include a side optic mount; the Mini and Micro Draco are its shorter versions.", src: "lgDraco" } };
});
GSX_LG_GUNS["kalashnikov-usa-kp-9"] = { kind: "railcover", src: "lgKp9" };
GSX_LG_GUNS["palmetto-state-armory-ak-v"] = { kind: "railcover", src: "lgAkv", note: { txt: "GunMag Warehouse's reviewer put a Holosun HS510C on the railed cover, and the cover held zero.", src: "lgAkv" } };
var GSX_LG_CANT = "Barrett cants this rail 27 MOA for long range, so at 100 yards an optic on it starts out shooting about 27 MOA (some 28 in) high and needs that much downward adjustment to zero there.";

// ---- the platforms this file handles, each with the kind a gun not in the table (and the base build) gets, and
// the name the base build goes by
var GSX_LG_PLAT = { ar15: { kind: "ar", name: "AR-15" }, bullpup: { kind: "rail", name: "bullpup" }, pcc: { kind: "rail", name: "carbine" } };
function gsxLgIs(id) { return !!(id && GSX_LG_PLAT[id]); }

// ---- lookups
// an option of a slot on the build's platform: the AR-15's index (ei) also holds the bullpup's and carbine's optics and
// mounts, which are the same objects; the shotgun has its own (Ha)
function gsxLgKo(b, slot) {
  try { var f = b && b.platform === "shotgun" ? (typeof Ha === "function" ? Ha : null) : typeof ei === "function" ? ei : null; return f ? f(b, slot) || null : null; } catch (e) { return null; }
}
function gsxLgName(id, plat) {
  try { var f = id && typeof cr === "function" ? cr(id) : null; if (f) return String(f.model || f.name || id); } catch (e) {}
  return (GSX_LG_PLAT[plat] && GSX_LG_PLAT[plat].name) || "rifle";
}
// The fit record for a build on the AR-15 platform: the rifle's rail and its sources
function gsxLgFitFor(b) {
  try {
    if (!b || !gsxLgIs(b.platform)) return null;
    var pl = GSX_LG_PLAT[b.platform], g = (b.firearmId && GSX_LG_GUNS[b.firearmId]) || null, kind = g ? g.kind : pl.kind, sys = GSX_LG_SYS[kind];
    if (!sys) return null; // kind "skip": not done here yet
    if (g && g.sysx) sys = Object.assign({}, sys, g.sysx); // a gun's own wording of its system's sentences
    if (pl.bypass && pl.bypass(b)) return null; // the shotgun: a cantilever barrel or the XS ShotRail carries the optic
    var srcs = g ? g.srcs || (g.src ? [g.src] : []) : [];
    return { id: b.firearmId || null, plat: b.platform, gun: { name: gsxLgName(b.firearmId, b.platform), kind: kind, src: g && g.src || null, srcs: srcs, cant: g && g.cant || 0, note: g && g.note || null, extra: g && g.extra || null }, sys: sys };
  } catch (e) { return null; }
}
// How an optic goes on: "box" (its own mount; mounts: the ones that can take that mount's place), "mount" (mounts:
// the ones it needs, the first fitted for you), or "none" (on the Beryl: an optic that needs its own riser or
// cantilever). r: the optic's entry (null for an optic not in the table, which keeps the base app's verdicts).
// The optics table is the platform's own where it has one (the shotgun's), else the AR-15's.
// A pistol held at arm's length (sys.pistol) lists no magnified optic and no magnifier: a rifle scope gives about 3 in
// of eye relief, and the long eye relief scopes made for handguns 15 to 21 in (American Rifleman)
var GSX_LG_EYE = {
  why: "A rifle scope gives about 3 in of eye relief; scopes made for handguns held at arm's length give 15 to 21 in. So the {o} is not listed for the {g}, a pistol.",
  msg: "{o} removed: a rifle scope's eye relief, about 3 in, is too short for a pistol held at arm's length.",
  magn: "Magnifier removed: its eye relief is too short for a pistol held at arm's length.", src: "lgEyeRel" };
function gsxLgMag(o) { return !!(o && o.tags && o.tags.indexOf("magnified") >= 0); }
function gsxLgOptTab(fit) { return (fit && GSX_LG_PLAT[fit.plat] && GSX_LG_PLAT[fit.plat].opt) || GSX_LG_OPT; }
// The rails a gun needs before any optic (sys.rails, or the one sys.rail), the first fitted for you; null if none
function gsxLgRails(fit) { return fit && fit.sys ? fit.sys.rails || (fit.sys.rail ? [fit.sys.rail] : null) : null; }
function gsxLgOptic(fit, opt) {
  var r = opt ? gsxLgOptTab(fit)[opt.id] || null : null;
  if (!fit || !r) return { how: "none", r: null, mounts: [] };
  if (fit.sys.none) return { how: "none", r: r, mounts: [] }; // a receiver with no rail and no holes for one
  if (fit.sys.pistol && gsxLgMag(opt)) return { how: "none", r: r, mounts: [], mag: 1 }; // a rifle scope on a pistol
  if (fit.sys.boxOnly) { // only optics with their own mount, as it comes (a low dot's own low mount on a pistol's rail);
    // the AR-15 height mounts that could take its place are not listed
    if (r.box) return { how: "box", r: r, mounts: [] };
    return fit.sys.low && r.low ? { how: "box", r: Object.assign({}, r, { box: r.low }), mounts: [] } : { how: "none", r: r, mounts: [] };
  }
  var by = function (id) { return GSX_LG_MOUNT_BY_ID[id]; };
  var rails = gsxLgRails(fit);
  if (rails) return r.box ? { how: "mount", r: r, mounts: rails.map(by).filter(Boolean), rail: 1 } : { how: "none", r: r, mounts: [] };
  var extra = (fit.gun.extra || []).map(by).filter(function (m) { return m && m.p.fits.indexOf(opt.id) >= 0; });
  if (r.box) return { how: "box", r: r, mounts: (r.alt || []).map(by).filter(Boolean).concat(extra) };
  return { how: "mount", r: r, mounts: (r.mounts || []).map(by).filter(Boolean).concat(extra) };
}
function gsxLgT(t, fit, o) { return gsxFitT(t, fit, o); }
function gsxLgUsd(n) { return n == null ? "" : " ($" + n.toFixed(2) + ")"; }
function gsxLgSrcLinks(keys) {
  var ks = (keys || []).filter(function (k, i, a) { return GSX_FIT_SRC[k] && a.indexOf(k) === i; });
  if (!ks.length) return null;
  var kids = [" ("];
  ks.forEach(function (k, i) { var s = GSX_FIT_SRC[k]; if (i) kids.push(", "); kids.push(gsxH("a", { key: k, href: s.url, target: "_blank", rel: "noopener noreferrer", className: "underline underline-offset-2" }, s.publisher)); });
  kids.push(")");
  return gsxH.apply(null, ["span", null].concat(kids));
}
// A mount is drawn in the 3D model as part of the optic's own shape on these platforms, so the owner tools read the
// optic's height from the rail top, not from a separate mount (not on the shotgun, which draws the rail it fits)
function gsxLgMountDrawn(def) { return !(def && gsxLgIs(def.id) && def.id !== "shotgun"); }

// ---- verdicts (from gsxFitGu, the hook on the base app's gu)
// A "check" gun (sys.check: the shotgun's second pass): its maker's page does not say that its receiver is drilled and
// tapped, while a rail is made for the drilled receivers of its family; a fit on that rail is "not verified", with
// the reason first and its own tag (gsxFitTag)
function gsxLgGu(def, build, slot, opt) {
  var v = gsxLgGu0(def, build, slot, opt);
  try {
    if (!v || v.state !== "CONFIRMED") return v;
    var fit = gsxLgFitFor(build), c = fit && fit.sys.check; if (!c) return v;
    return gsxFitV("UNVERIFIED", [{ code: "gsx.fit.check", text: gsxLgT(c.why, fit), source: gsxFitSrcOf(fit.gun.src || c.src) }].concat(v.reasons || []),
      gsxLgT(c.head || "Fits only if the {g}'s receiver is drilled and tapped", fit), Object.assign({}, v.gsxFit || {}, { check: 1, tag: c.tag || null }));
  } catch (e) { return v; }
}
function gsxLgGu0(def, build, slot, opt) {
  if (!slot || !opt || !build || (slot.id !== "optic" && slot.id !== "opticMount")) return null;
  var fit = gsxLgFitFor(build); if (!fit) return null;
  if (slot.id === "opticMount") {
    var pp = opt.p || {};
    if (!pp.gsxLg) return null;
    var srcR = pp.src.map(function (k) { return { code: "gsx.fit.src", text: gsxFitKind(k) === "retailer" ? "A licensed retailer's page for this mount, with its price." : gsxFitKind(k) === "other" ? "A published report on this mount." : "The maker's page for this mount.", source: gsxFitSrcOf(k) }; });
    if (pp.guns && pp.guns.indexOf(build.firearmId) < 0) return gsxFitV("INCOMPATIBLE", [{ code: "gsx.fit.incompatible", text: "Made for " + pp.made + "." }].concat(srcR));
    var rails = gsxLgRails(fit);
    if (rails && rails.indexOf(opt.id) < 0) return gsxFitV("INCOMPATIBLE", [{ code: "gsx.fit.incompatible", text: gsxLgT("The {g} takes an optic on " + fit.sys.railOf + "; no source gives the height this mount would put it at on that rail.", fit) }].concat(srcR));
    var o = build.picks.optic ? gsxLgKo(build, "optic") : null;
    var fitsNames = pp.fits.map(function (id) { var x = gsxLgKo({ platform: build.platform, picks: { optic: id } }, "optic"); return x ? gsxFitName(x) : null; }).filter(Boolean);
    if (!o) return gsxFitV("INCOMPATIBLE", [{ code: "gsx.fit.incompatible", text: "Carries " + (pp.guns ? pp.what.toLowerCase() : "the " + gsxFitList(fitsNames)) + ". This build has no optic yet: pick one first." }].concat(srcR));
    if (pp.fits.indexOf(o.id) < 0) return gsxFitV("INCOMPATIBLE", [{ code: "gsx.fit.incompatible", text: "Made for " + (pp.guns ? pp.what.toLowerCase() : "the " + gsxFitList(fitsNames)) + ", not the " + gsxFitName(o) + "." }].concat(srcR));
    var rr = gsxLgOptic(fit, o), box = rr.how === "box", railM = !!rails && rails.indexOf(opt.id) >= 0;
    if (railM) return gsxFitV("CONFIRMED", [{ code: "gsx.fit.plate", text: "Made for " + pp.made + ". The " + gsxFitName(o) + " clamps to it with its own mount." }].concat(srcR), rails.length > 1 ? "Documented fit: a rail made for the " + fit.gun.name : "Documented fit: the rail the " + fit.gun.name + " needs", { how: "plate-ok" });
    return gsxFitV("CONFIRMED", [{ code: "gsx.fit.plate", text: (box ? "Sold separately, in place of the mount in the " + gsxFitName(o) + "'s box. " : "") + "Made for the " + gsxFitName(o) + ": " + pp.h + "." }].concat(srcR),
      box ? "Documented fit: another mount made for this optic" : "Documented fit: made for this optic", { how: "plate-ok" });
  }
  var rr2 = gsxLgOptic(fit, opt);
  if (!rr2.r) return null; // an optic not in the table keeps the base app's verdict
  var gunR = { code: "gsx.fit.needs", text: gsxLgT(fit.sys.needs, fit, opt), source: gsxFitSrcOf(fit.gun.src) };
  var tail = [];
  if (fit.gun.note) tail.push({ code: "gsx.fit.note", text: fit.gun.note.txt, source: gsxFitSrcOf(fit.gun.note.src) });
  if (fit.gun.cant) tail.push({ code: "gsx.fit.note", text: GSX_LG_CANT, source: gsxFitSrcOf(fit.gun.src) });
  if (!fit.sys.ar && rr2.how !== "none") tail.push({ code: "gsx.fit.note", text: "The co-witness heights its maker gives are for AR-15 iron sights." });
  if (rr2.how === "none" && rr2.mag) return gsxFitV("INCOMPATIBLE", [{ code: "gsx.fit.incompatible", text: gsxLgT(GSX_LG_EYE.why, fit, opt), source: gsxFitSrcOf(GSX_LG_EYE.src) }]);
  if (rr2.how === "none" && fit.sys.noneWhy) {
    var rl = gsxLgRails(fit), rm = rl ? GSX_LG_MOUNT_BY_ID[rl[0]] : null;
    return gsxFitV("INCOMPATIBLE", [{ code: "gsx.fit.incompatible", text: gsxLgT(fit.sys.noneWhy, fit, opt), source: gsxFitSrcOf(fit.sys.noneSrc || (fit.sys.none ? fit.gun.src : rm ? rm.p.src[0] : null)) }].concat(tail.filter(function (x) { return fit.sys.none && x.code === "gsx.fit.note"; })));
  }
  if (rr2.how === "none")
    return gsxFitV("INCOMPATIBLE", [{ code: "gsx.fit.incompatible", text: gsxLgT("The {g} takes an optic on " + fit.sys.railOf + ", and only optics that come with their own Picatinny mount are listed for it. The {o} needs a riser or cantilever mount as well, and no source gives the height that would put it at.", fit, opt), source: gsxFitSrcOf(fit.sys.rail && GSX_LG_MOUNT_BY_ID[fit.sys.rail] ? GSX_LG_MOUNT_BY_ID[fit.sys.rail].p.src[0] : null) }]);
  var r = rr2.r, reasons = [gunR];
  if (rr2.how === "box") {
    reasons.push({ code: "gsx.fit.direct", text: "In the box: " + r.box + ".", source: gsxFitSrcOf(r.src) });
    if (r.src2) reasons.push({ code: "gsx.fit.src", text: "A published review of it.", source: gsxFitSrcOf(r.src2) });
    if (r.also) reasons.push({ code: "gsx.fit.note", text: r.also.txt, source: gsxFitSrcOf(r.also.src) });
    rr2.mounts.forEach(function (m) { reasons.push({ code: "gsx.fit.plate", text: "Also made for it, sold separately: " + m.short + gsxLgUsd(m.p.usd) + ", " + m.p.h + ".", source: gsxFitSrcOf(m.p.src[0]) }); });
    return gsxFitV("CONFIRMED", reasons.concat(tail), "Documented fit: the mount comes in the optic's box", { how: "inbox", plates: rr2.mounts.map(function (m) { return m.id; }) });
  }
  if (rr2.rail) reasons.push({ code: "gsx.fit.direct", text: "Its own mount, in the box: " + r.box + ".", source: gsxFitSrcOf(r.src) });
  else reasons.push({ code: "gsx.fit.why", text: gsxLgT(r.why, fit, opt), source: gsxFitSrcOf(r.src) });
  rr2.mounts.forEach(function (m) { reasons.push({ code: "gsx.fit.plate", text: m.short + gsxLgUsd(m.p.usd) + ": " + m.p.h + "; carries the " + m.p.what + ".", source: gsxFitSrcOf(m.p.src[0]) }); });
  return gsxFitV("CONFIRMED", reasons.concat(tail), rr2.rail ? "Documented fit on " + fit.sys.railOf : "Documented fit with a mount", { how: "mount", rail: rr2.rail ? 1 : 0, plates: rr2.mounts.map(function (m) { return m.id; }) });
}

// ---- lists: hidden options, whether the Optic mount slot is listed, notes
function gsxLgHide(build, slot, opt) {
  try {
    if (slot && opt && slot.id === "magnifier") { var fm = gsxLgFitFor(build); return !!(fm && fm.sys.pistol) && !(build.picks && build.picks.magnifier === opt.id); }
    if (!slot || !opt || (slot.id !== "optic" && slot.id !== "opticMount")) return false;
    var fit = gsxLgFitFor(build);
    // a gun not done yet (kind "skip") keeps the base app's optics and lists no mounts; on the shotgun, the base app's
    // own rails and plate stay listed and only the mounts added here are left out
    if (!fit) return slot.id === "opticMount" && !(build && build.picks && build.picks.opticMount === opt.id) && (build.platform !== "shotgun" || !!(opt.p && opt.p.gsxLg));
    if (slot.id === "opticMount") {
      // only the mounts that carry the optic on the build (and the one on it, marked)
      if (build.picks && build.picks.opticMount === opt.id) return false;
      var o = build.picks && build.picks.optic ? gsxLgKo(build, "optic") : null;
      if (!o) return true;
      var r = gsxLgOptic(fit, o);
      return !r.mounts.some(function (m) { return m.id === opt.id; });
    }
    var rr = gsxLgOptic(fit, opt);
    return !!rr.r && rr.how === "none" && !(build.picks && build.picks.optic === opt.id);
  } catch (e) { return false; }
}
// the Optic mount slot is listed while the optic on the build takes a mount; it has no pin on the 3D model, which
// draws the mount as part of the optic
// The shotgun draws its mount (the rail on the receiver) as a part of its own, so there it keeps the pin while a mount
// is on the build, and a shotgun not done here keeps the base app's slot as it was.
function gsxLgShown(def, slot, mode) {
  try {
    if (slot && slot.id === "magnifier") { var bm = ue.getState().build, fm = gsxLgFitFor(bm); return !(fm && fm.sys.pistol) || !!(bm.picks && bm.picks.magnifier); }
    if (!slot || slot.id !== "opticMount") return true;
    var b = ue.getState().build, sg = !!b && b.platform === "shotgun", fit = gsxLgFitFor(b);
    if (sg && !fit) return true;
    if (mode === "pin") return sg && !!(b.picks && b.picks.opticMount);
    if (!fit) return false;
    if (b.picks && b.picks.opticMount) return true;
    var o = b.picks && b.picks.optic ? gsxLgKo(b, "optic") : null;
    return !!o && gsxLgOptic(fit, o).mounts.length > 0;
  } catch (e) { return true; }
}
function gsxLgNote(slot, kind, st) {
  try {
    if (!slot || (slot.id !== "optic" && slot.id !== "opticMount")) return null;
    var fit = gsxLgFitFor(st.build); if (!fit) return null;
    var cls = kind === 1 ? "px-4 pt-2 text-xs leading-relaxed text-fog-500" : kind === 2 ? "mt-0.5 text-xs leading-relaxed text-fog-400" : "px-1 pb-1 text-xs leading-relaxed text-fog-500";
    if (slot.id === "opticMount") return gsxH("p", { className: cls }, kind === 1 ? "The mount your optic needs is fitted for you. Each names its maker and height." : "Each mount names its maker, its height and the optics it carries. The one your optic needs is fitted for you.");
    if (kind === 1) return gsxH("p", { className: cls }, gsxLgT(fit.sys.noteS, fit));
    return gsxH("p", { className: cls }, gsxLgT(fit.sys.noteL, fit), gsxLgSrcLinks(fit.gun.srcs));
  } catch (e) { return null; }
}
// the optics table row for the build's optic, with the co-witness its separate mount sets where that mount's maker
// names one (the MRO's full and lower 1/3 co-witness mounts); used by the mounting panel, the co-witness view and
// the zero card's sight height
function gsxLgCwRow(def, build, od) {
  try {
    if (!od || !def || !gsxLgIs(def.id) || !build || !build.picks || !build.picks.opticMount) return od;
    var m = gsxLgKo(build, "opticMount");
    // the shotgun's MRO low mount sets the dot under either co-witness height (its own label in the panel)
    if (m && m.p && m.p.cw === "low") try { if (typeof GSX_CW_LABEL === "object" && !GSX_CW_LABEL.low) GSX_CW_LABEL.low = "Low mount, below co-witness height"; } catch (e) {}
    return m && m.p && m.p.cw && m.p.cw !== od.cw ? Object.assign({}, od, { cw: m.p.cw }) : od;
  } catch (e) { return od; }
}
// the mounting panel (gsxSystemFor / GsxPlates): the rifle's rail, and the mount in the optic's box or the mounts
// that carry it
function gsxLgSysFor(def, fa) {
  try {
    var b = ue.getState().build;
    if (!b || !gsxLgIs(b.platform) || (fa && b.firearmId !== fa.id)) return null;
    var fit = gsxLgFitFor(b); if (!fit) return null;
    return { sys: null, lg: 1, label: fit.sys.label };
  } catch (e) { return null; }
}
function gsxLgPlates(o, sys) {
  try {
    gsxFitInit();
    var b = ue.getState().build, fit = gsxLgFitFor(b), opt = b && b.picks && b.picks.optic ? gsxLgKo(b, "optic") : null;
    if (!fit || !opt) return null;
    var rr = gsxLgOptic(fit, opt); if (!rr.r) return null;
    var cur = b.picks.opticMount || null, rows = [];
    if (rr.how === "box" || rr.rail) rows.push({ id: "box-" + opt.id, m: opt.brand, n: "Mount in the box", sys: "In the optic's box", mat: null, oz: null, usd: null, note: "Comes with the " + gsxFitName(opt) + ": " + rr.r.box + ".", s: "fit:" + rr.r.src, cur: rr.how === "box" && !cur });
    rr.mounts.forEach(function (m) {
      rows.push({ id: m.id, m: m.brand, n: m.name, sys: rr.rail ? (fit.sys.check ? fit.sys.check.row || "Sold separately, for a drilled and tapped receiver" : rr.mounts.length > 1 ? "Sold separately, one of these needed" : "Sold separately, needed") : rr.how === "box" ? "Sold separately, in its place" : "Sold separately", mat: m.p.mat || null, h: m.p.h, oz: null, usd: m.p.usd, note: "For " + m.p.made + ". Carries " + (rr.rail ? m.p.what.charAt(0).toLowerCase() + m.p.what.slice(1) : "the " + m.p.what) + ".", s: "fit:" + m.p.src[0], cur: cur === m.id });
    });
    var lead = rr.how === "box" ? "The " + gsxFitName(opt) + " comes with its own mount" + (rr.mounts.length ? "; " + rr.mounts.length + (rr.mounts.length === 1 ? " other mount is" : " other mounts are") + " made for it." : ".")
      : rr.how === "mount" && !rr.rail ? rr.mounts.length + (rr.mounts.length === 1 ? " mount carries" : " mounts carry") + " the " + gsxFitName(opt) + " on the " + fit.gun.name + "."
      : rr.rail ? "On the " + fit.gun.name + ", the " + gsxFitName(opt) + " clamps with its own mount to " + fit.sys.railOf + "." : "No mount listed for the " + fit.gun.name + " carries the " + gsxFitName(opt) + ".";
    return gsxH("div", null,
      gsxH("p", { className: "gsx-d", style: { marginBottom: "6px" } }, lead),
      rows.length ? gsxH("div", { className: "gsx-grid2" }, rows.map(function (m) { return gsxH(GsxPlate, { key: m.id, m: m, cur: !!m.cur }); })) : null);
  } catch (e) { return null; }
}

// ---- reconcile (hookpost on the AR-15's mpt, the bullpup's Zbt, the carbine's V1t and the shotgun's Agt): the mount
// follows the optic
function gsxLgReconcile(res, before) {
  try {
    var b = res && res.build; if (!b || !b.picks || !res.changes) return null;
    var fit = gsxLgFitFor(b); if (!fit) return null;
    var picks = b.picks, mount = picks.opticMount ? gsxLgKo(b, "opticMount") : null, opt = picks.optic ? gsxLgKo(b, "optic") : null;
    if (fit.sys.pistol && picks.magnifier) { picks.magnifier = null; res.changes.push(GSX_LG_EYE.magn); }
    if (picks.opticMount && !mount) picks.opticMount = null;
    if (!opt) {
      if (mount) { picks.opticMount = null; res.changes.push(gsxFitName(mount) + " removed: there is no optic for it to carry."); }
      return null;
    }
    var r = gsxLgOptic(fit, opt);
    if (!r.r) {
      if (mount) { picks.opticMount = null; res.changes.push(gsxFitName(mount) + " removed: it is not made for the " + gsxFitName(opt) + "."); }
      return null;
    }
    if (r.how === "none") {
      picks.optic = null; picks.opticMount = null;
      res.changes.push(r.mag ? gsxLgT(GSX_LG_EYE.msg, fit, opt) : fit.sys.noneMsg ? gsxLgT(fit.sys.noneMsg, fit, opt) : gsxFitName(opt) + " removed: on " + fit.sys.railOf + " only optics with their own Picatinny mount are listed.");
      if (picks.magnifier) { picks.magnifier = null; res.changes.push("Magnifier removed: it only works behind a red dot."); }
      return null;
    }
    if (r.how === "box") {
      if (mount && !r.mounts.some(function (m) { return m.id === mount.id; })) { picks.opticMount = null; res.changes.push(gsxFitName(mount) + " removed: " + (fit.sys.ownRail ? "the " + fit.gun.name + " comes with its own Picatinny rail, and the " + gsxFitName(opt) + " clamps to it with its own mount." : "the " + gsxFitName(opt) + " comes with its own mount.")); }
      return null;
    }
    if (mount && r.mounts.some(function (m) { return m.id === mount.id; })) return null;
    var nm = r.mounts[0]; if (!nm) return null;
    picks.opticMount = nm.id;
    res.changes.push(mount ? gsxFitName(mount) + " swapped for the " + gsxFitName(nm) + (r.rail ? ", a rail made for the " + fit.gun.name + "." : ": the " + gsxFitName(opt) + " needs a mount made for it.")
      : "Optic mount fitted: the " + gsxFitName(nm) + (r.rail ? ", which the " + fit.gun.name + " needs for any optic" + (fit.sys.check ? " (" + (fit.sys.check.fit || "it fits only a receiver drilled and tapped for it") + ")." : ".") : ", which the " + gsxFitName(opt) + " needs on the rail."));
  } catch (e) {}
  return null;
}

try { if (typeof navigator !== "undefined" && navigator.webdriver) window.__gsxLg = { guns: GSX_LG_GUNS, sys: GSX_LG_SYS, opt: GSX_LG_OPT, mounts: GSX_LG_MOUNTS, fitFor: gsxLgFitFor, optic: function (b, id) { var f = gsxLgFitFor(b), o = gsxLgKo({ platform: "ar15", picks: { optic: id } }, "optic"), r = gsxLgOptic(f, o); return { how: r.how, rail: !!r.rail, mounts: r.mounts.map(function (m) { return m.id; }) }; }, hide: gsxLgHide }; } catch (e) {}
