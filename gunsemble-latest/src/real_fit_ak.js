// ---------- optic fit on the AK platform (2026-12-20, Dominic: every firearm gets only the optics that fit it, with
// the mounts each one needs, researched maker by maker).
// An AK takes an optic in one of three places, each a part of its own:
// - a side mount, clamped to the dovetail rail on the left of the receiver, that arches over the top cover to a
//   Picatinny rail. The rail differs by maker: PSA, Century's WASR-10, Kalashnikov USA and Arsenal fit the standard
//   AKM pattern; Zastava's ZPAPs have a rail of their own design ("Yugo" pattern) that AKM mounts don't fit
//   (Shooting Illustrated), so they take Zastava's own mount or Midwest Industries' Yugo version; Century's BFT47 and
//   Riley's RAK-47s have a side rail whose pattern their makers don't give (each side mount there is to check);
//   Century's VSKA has none;
// - a railed top cover in place of the stamped dust cover (Texas Weapon Systems' Dog Leg Gen 3, which hinges on the
//   rear sight block: a standard version and a Yugo one for Zastava's M70s);
// - a Picatinny rail on the gas tube, forward of the receiver (UltiMAK: the M1-B for standard AKs, the M9 for
//   Zastava's M70s).
// The base app's three slots stay (Optic mount holds the side mount or the gas-tube rail; Top cover; Optic), with
// its own rules: a railed cover is in the way of a side mount's bridge, the gas-tube rail replaces a plain upper
// handguard, and the 3D model puts the optic where the parts on the build say. Here, on a catalogued AK, those slots
// list the real side mounts, covers and gas-tube rails made for its pattern (the base app's generic ones are left
// out, and give way to the real ones on a build that has them); every optic listed clamps on with the mount in its
// box (the MRO, sold without one, is not listed: no source gives the height a separate MRO mount would put it at on
// these rails); and an optic with nowhere to go gets the side mount for its rifle's rail fitted for you (on the VSKA,
// TWS's railed top cover).
// The base AK (no catalogued rifle) keeps the base app's lists and rules. The AK-pattern pistols are catalogued on the
// carbine platform (real_fit_lg.js).
// Hooks in src/hooks.py ("AK optic fit"): the parts here join the AK's Optic mount and Top cover slots,
// gsxAkReconcile follows the base reconcile Smt, gsxAkAssemble names the parts drawn for them (Mmt), and real_fit.js
// routes the AK's verdicts, lists and notes here.

// ---- sources (read 12-20)
(function () {
  var D = "2026-12-20";
  var M = function (u, pub, t) { return gsxFitS(u, pub, "manufacturer", t, D); };
  var R = function (u, pub, t) { return gsxFitS(u, pub, "retailer", t, D); };
  var O = function (u, pub, t) { return gsxFitS(u, pub, "other", t, D); };
  Object.assign(GSX_FIT_SRC, {
    // side mounts
    akMiStd: R("https://www.primaryarms.com/midwest-industries-ak-side-railed-scope-mount-mi-aksm", "Primary Arms", "Midwest Industries AK Side Railed Scope Mount, MI-AKSM ($125.95): standard AKs (AK-47/74) with the built-in AK receiver rail; 6061-T6 aluminium, 6.75 in rail, 7.3 oz"),
    akMiYugo: M("https://midwestindustriesinc.com/mi-ak-47-ak-74-side-railed-scope-mount-most-yugo-pattern-guns/", "Midwest Industries", "MI AK-47/AK-74 Side Railed Scope Mount, Most Yugo Pattern Guns, MI-AKSM-Y ($129.95): 6061 aluminium and melonite-coated steel, 6.75 in rail, 7.3 oz"),
    akZasMount: M("https://zastavaarmsusa.com/product/zastava-m70-scope-mount/", "Zastava Arms USA", "Zastava M70 Scope Mount, ZSRM70 ($109.99): compatible with ZPAPM70 and PAP M90 rifles, made for their side rails; 6061-T6 aluminium; quick-detach lever; Picatinny rail with an angled accessory rail"),
    akM90Tfb: O("https://cdn-fastly.thefirearmblog.com/blog/2021/03/26/tfb-review-zastava-arms-m90", "TFB (The Firearm Blog)", "TFB review: Zastava M90 rifle (2021): Zastava's scope mount, 6061-T6 aluminium, with a low V cut in the centre that keeps the factory iron sights usable"),
    akSm23: M("https://www.arsenalinc.com/usa/sm-23", "Arsenal", "Scope Mount for AK Variant Rifles Including VEPR, SM-23 ($171.69): all AK variants with a side rail, Vepr rifles included; does not fit Yugo pattern rifles (SAM7K pistols and SAM7SFK rifles take the SM-22); 19 Picatinny slots over 7.5 in; a relief cut keeps the iron sights usable"),
    akKusaMount: M("https://kalashnikov-usa.com/?p=126022", "Kalashnikov USA", "AK Optics Mount, Rear Bias, AKM version ($145): fits the KR-103, KR-104 and KS-12; the standard AK pattern side rail, not a Yugo pattern or Century Arms proprietary side rail (it fits Century's standard AK side rail); 6061 aluminium, 3 in rail; hugs the receiver and the dust cover, low over the bore"),
    // railed top covers
    akTwsStd: R("https://www.brownells.com/optics/rings-mounts/scope-bases/standard-gen-3-dog-leg-rail-for-akm-ak-47-ak-74-rifle", "Brownells", "Texas Weapon Systems AKM, AK-47/74 Gen 3 Dog Leg Rail, 33310 ($175.75): fits most AK-pattern rifles, stamped and milled receivers, fixed, under-folding and side-folding stocks; replaces the dust cover and the rear sight leaf; forward hinge, rear cam lock"),
    akTwsYugo: R("https://ar15discounts.com/products/texas-weapon-systems-dog-leg-rail-gen-3-yugo-models/", "AR15Discounts", "Texas Weapon Systems Dog Leg Rail Gen 3, Yugo models, 33312 ($175.75): compatible with Yugo AK variants including the Zastava M70 series"),
    // gas-tube rails
    akUmM1b: M("https://ultimak.com/product/m1-b", "UltiMAK", "AK-47 Optic Mount (without side gas ports), M1-B ($141.90): standard-length, standard-weight AK-type rifles with original gas tubes without side gas port holes; 16 slots, 6.875 in, 6061-T6; co-witnesses with most low-mounted tubular reflex sights"),
    akUmFit: M("https://ultimak.com/?p=2355", "UltiMAK", "Will the UltiMAK M1-B/M2-B optic mount fit my rifle?: 7.62x39 AKs with a standard-weight barrel and standard removable gas tube; Romanian 7.62x39 AKs (SAR-1, WASR-10) need no shims, Romanian 5.45 and 5.56 do; Yugo/Zastava M70-series rifles take the M9"),
    akUmM9: M("https://ultimak.com/product/m9/", "UltiMAK", "Optic Mount for Yugo (Zastava) M70 Series AK, M9 ($145.20): fits M70, M70A, M70AB, M70AB2, NPAP, OPAP and similar rifles, not the M72 or AK pistols; 16 slots, 7.515 in; co-witnesses with most low-mounted tubular reflex sights"),
    // the rifles
    akPsaGf3: M("https://palmettostatearmory.com/psak-47-gf3-forged-classic-red-wood-rifle-5165450297.html", "Palmetto State Armory", "PSA AK-47 GF3 Forged Classic Rifle, Redwood (5165450298, $969.99): side scope mount, a traditional side rail for an optic mount (Midwest or RS Regulate recommended); side rails vary greatly between countries, so mounts can be finicky"),
    akPsaGf5: M("https://palmettostatearmory.com/psak-47-gf5-forged-classic-alg-rifle-black.html", "Palmetto State Armory", "PSAK-47 GF5 Forged Classic ALG Rifle, Black ($1,079.99): side scope mount, a traditional side rail for an optic mount (Midwest or RS Regulate recommended)"),
    akPsa103: M("https://palmettostatearmory.com/psa-ak-103-premium-forged-classic-rifle-with-cleaning-rod-black-satin.html", "Palmetto State Armory", "PSA AK-103 Premium Forged Classic Rifle, Black Satin ($999.99): side scope mount, yes; AK-103 smooth dust cover"),
    akPsa74: M("https://palmettostatearmory.com/psak-74-classic-black-polymer-rifle-with-toolcraft-trunnion-bolt-and-carrier.html", "Palmetto State Armory", "PSAK-74 Classic Black Polymer Rifle ($999.99): side scope mount, yes"),
    akWasr: M("https://www.centuryarms.com/wasr.html", "Century Arms", "WASR-10 (RI1805-N, MSRP $1,069.99): furnished with a standard AKM side optic mount rail; stamped receiver"),
    akBft: M("https://www.centuryarms.com/bft47-series", "Century Arms", "BFT47 (RI4317-N, MSRP $829.99): an optics rail, its pattern not given"),
    akBftAr: O("https://www.americanrifleman.org/content/review-century-arms-bft47", "American Rifleman", "Review: Century Arms BFT47 (July 2023, MSRP $830): the left side of the receiver has an optics-mounting rail secured by three rivets"),
    akVska: O("https://www.guns.com/news/reviews/century-arms-vska-ak-47-review", "Guns.com", "Century Arms VSKA AK-47 review: no optics rail; the reviewer tested with the notch rear and post front sights"),
    akSam7r: M("https://www.arsenalinc.com/usa/product/sam7r-62/", "Arsenal", "SAM7R 7.62x39mm with muzzle brake and enhanced FCG ($1,929.99): milled receiver; side-attached scope rail"),
    akSam7sf: R("https://grabagun.com/arsenal-sam7sf-7-62-x-39-16-3-barrel-10-rounds.html", "GrabAGun", "Arsenal SAM7SF: Bulgarian hot-die hammer-forged receiver; side-mounted scope rail"),
    akSam5: R("https://www.midwestgunworks.com/page/mgwi/prod/sam5-67", "Midwest Gun Works", "Arsenal SAM5-67 5.56x45 ($1,899.99): milled receiver; scope rail"),
    akSlr107: M("https://www.arsenalinc.com/usa/product/slr-107r-ak47-rifle-nato-length-buttstock/", "Arsenal", "SLR107R-12 7.62x39mm ($1,274.99, no longer available): 1 mm stamped receiver; a side rail for attaching optics"),
    akRiley: M("https://rileydefense.com/product/model-rak-47-p-black-polymer/", "Riley Defense", "RAK47-P, black polymer (RAK102, $869): machined scope mount side rail"),
    akZpapSi: O("https://shootingillustrated.com/content/review-zastava-zpap-m70-rifle", "Shooting Illustrated", "Review: Zastava ZPAP M70 rifle (November 2023, MSRP $992.99): an optic mount rail on the left of the receiver, of a different design: AKM mounts will not fit a ZPAP; Zastava makes one for its rifles, as do Midwest Industries, UTG and AK Master")
  });
})();

// ---- the parts (Optic mount slot: side mounts and gas-tube rails; Top cover slot: railed covers). place: side, tube or
// cover; pat: the rail pattern they are made for; style: the base app's drawing and rules (side, ultimak, tws)
function gsxAkPart(o) {
  var specs = [["Made by", o.brand], ["Made for", o.made], ["Rail", o.rail]];
  if (o.mat) specs.push(["Material", o.mat]);
  if (o.oz != null) specs.push(["Weight", o.oz + " oz"]);
  return { id: o.id, brand: o.brand, name: o.name, short: o.short, price: o.usd, blurb: o.blurb, specs: specs, category: "optic.mount", requires: o.place === "side" ? ["ak.side-rail"] : ["ak.akm"], tags: o.tags || [],
    p: { style: o.style, gsxAk: 1, gsxPlate: 1, gsxInBox: 0, gsxGunBox: 0, place: o.place, pat: o.pat, made: o.made, rail: o.rail, mat: o.mat || null, oz: o.oz != null ? o.oz : null, usd: o.usd, src: o.src } };
}
var GSX_AK_PARTS = [
  // side mounts for the standard AKM-pattern rail
  { id: "ak-mi-sm", place: "side", pat: "akm", style: "side", brand: "Midwest Industries", name: "AK Side Railed Scope Mount (MI-AKSM)", short: "Midwest Industries AK side mount", usd: 125.95,
    made: "standard AKs with the AKM-pattern side rail", rail: "6.75 in Picatinny", mat: "6061-T6 aluminium", oz: 7.3, src: ["akMiStd"],
    blurb: "A quick-detach side mount for standard AKs: it clamps to the rail on the left of the receiver and carries a 6.75 in Picatinny rail over the top cover, which still comes off." },
  { id: "ak-ars-sm23", place: "side", pat: "akm", style: "side", brand: "Arsenal", name: "Scope Mount for AK Variant Rifles (SM-23)", short: "Arsenal SM-23 side mount", usd: 171.69,
    made: "AK variants with a side rail, Yugo pattern excepted", rail: "19 Picatinny slots, over 7.5 in", mat: "Aircraft-grade aluminium, steel lock", src: ["akSm23"],
    blurb: "Arsenal's one-piece side mount for side-railed AKs (not the Yugo pattern). A relief cut along its rail keeps the iron sights usable with it on." },
  { id: "ak-kusa-rear", place: "side", pat: "akm", style: "side", brand: "Kalashnikov USA", name: "AK Optics Mount, Rear Bias (AKM version)", short: "Kalashnikov USA rear-bias side mount", usd: 145,
    made: "the standard AK-pattern side rail (not the Yugo pattern or Century's own)", rail: "3 in Picatinny", mat: "6061 aluminium", src: ["akKusaMount"],
    blurb: "A low side mount that hugs the receiver and the top cover, putting the optic low over the bore and toward the rear." },
  // side mounts for Zastava's rail
  { id: "ak-zas-zsrm70", place: "side", pat: "yugo", style: "side", brand: "Zastava Arms", name: "M70 Scope Mount (ZSRM70)", short: "Zastava M70 scope mount", usd: 109.99,
    made: "Zastava's ZPAP M70 and PAP M90 side rails", rail: "Picatinny, with an angled accessory rail", mat: "6061-T6 aluminium", src: ["akZasMount", "akM90Tfb"],
    blurb: "Zastava's own quick-detach mount for its side rail. A low V cut down its middle keeps the factory iron sights usable under it." },
  { id: "ak-mi-sm-yugo", place: "side", pat: "yugo", style: "side", brand: "Midwest Industries", name: "AK-47/AK-74 Side Railed Scope Mount, Yugo (MI-AKSM-Y)", short: "Midwest Industries Yugo side mount", usd: 129.95,
    made: "most Yugo-pattern AKs", rail: "6.75 in Picatinny", mat: "6061 aluminium and melonite-coated steel", oz: 7.3, src: ["akMiYugo"],
    blurb: "Midwest Industries' quick-detach side mount in the version for the Yugo-pattern side rail." },
  // railed top covers
  { id: "ak-tws-std", place: "cover", pat: "akm", style: "tws", tags: ["rail"], brand: "Texas Weapon Systems", name: "Dog Leg Rail Gen 3, AKM / AK-47 / AK-74 (33310)", short: "TWS Dog Leg Rail Gen 3", usd: 175.75,
    made: "most AK-pattern rifles, stamped or milled", rail: "Picatinny, along the top cover", mat: "Aluminium", src: ["akTwsStd"],
    blurb: "Takes the place of the dust cover and the rear sight leaf: it hinges on the rear sight block and locks at the back with a cam, so an optic rides on it over the receiver." },
  { id: "ak-tws-yugo", place: "cover", pat: "yugo", style: "tws", tags: ["rail"], brand: "Texas Weapon Systems", name: "Dog Leg Rail Gen 3, Yugo models (33312)", short: "TWS Dog Leg Rail Gen 3, Yugo", usd: 175.75,
    made: "Yugo AK variants, the Zastava M70 series among them", rail: "Picatinny, along the top cover", mat: "Aluminium", src: ["akTwsYugo"],
    blurb: "The Dog Leg railed top cover in the version for Zastava's M70-series rifles." },
  // gas-tube rails
  { id: "ak-um-m1b", place: "tube", pat: "akm", style: "ultimak", brand: "UltiMAK", name: "AK-47 Optic Mount (M1-B)", short: "UltiMAK M1-B gas-tube rail", usd: 141.9,
    made: "standard-length AK-type rifles with original gas tubes without side gas ports", rail: "16 Picatinny slots, 6.875 in", mat: "6061-T6 aluminium", src: ["akUmM1b", "akUmFit"],
    blurb: "A gas tube with a Picatinny rail on top, in place of the upper handguard: it carries the optic forward in the scout position and co-witnesses with most low-mounted tube dots." },
  { id: "ak-um-m9", place: "tube", pat: "yugo", style: "ultimak", brand: "UltiMAK", name: "Optic Mount for Yugo (Zastava) M70 Series AK (M9)", short: "UltiMAK M9 gas-tube rail", usd: 145.2,
    made: "Zastava's M70-series rifles (not the M72 or AK pistols)", rail: "16 Picatinny slots, 7.515 in", mat: "6061-T6 aluminium", src: ["akUmM9", "akUmFit"],
    blurb: "UltiMAK's gas-tube rail made for Zastava's M70s, which take it in place of the standard M1-B." }
].map(gsxAkPart);
var GSX_AK_MOUNTS = GSX_AK_PARTS.filter(function (o) { return o.p.place !== "cover"; });
var GSX_AK_COVERS = GSX_AK_PARTS.filter(function (o) { return o.p.place === "cover"; });
var GSX_AK_PART_BY_ID = {};
GSX_AK_PARTS.forEach(function (o) { GSX_AK_PART_BY_ID[o.id] = o; });
// the base app's generic parts and the kind of real part that takes each one's place
var GSX_AK_GENERIC = { "ak-om-side": "side", "ak-om-ultimak": "tube", "ak-dc-rail": "cover", "ak-dc-tws": "cover" };

// ---- the rifles' rail patterns. side: the side mounts made for the rail (the first fitted for you, unless the gun
// names its own first); cover: the railed top cover made for the pattern; tube: the gas-tube rail made for it
var GSX_AK_SYS = {
  akm: { label: "AKM-pattern side rail on the left of the receiver", railOf: "the standard AKM-pattern side rail on the left of its receiver",
    side: ["ak-mi-sm", "ak-ars-sm23", "ak-kusa-rear"], cover: "ak-tws-std", tube: "ak-um-m1b",
    noteS: "On the {g}, an optic goes on a side mount (fitted for you), a railed top cover or a gas-tube rail, and clamps on with the mount in its box.",
    noteL: "The {g} has the standard AKM-pattern side rail on the left of its receiver. A side mount clamps to it and arches over the top cover to a Picatinny rail; the first one listed is fitted for you when an optic has nowhere else to go. The other places are a railed top cover (Texas Weapon Systems' Dog Leg) and a rail on the gas tube (UltiMAK's M1-B). Every optic listed clamps on with the mount in its box; the co-witness heights its maker gives are for AR-15 iron sights." },
  // a side rail whose pattern the maker doesn't give: each side mount is "not verified" (sys.checkSide)
  akmchk: { label: "Side rail on the left of the receiver (pattern not given by its maker)", railOf: "the side rail on the left of its receiver",
    side: ["ak-mi-sm", "ak-ars-sm23", "ak-kusa-rear"], cover: "ak-tws-std", tube: "ak-um-m1b",
    checkSide: { head: "Fits if the side rail on the {g} is the standard AKM pattern", tag: "Check rail pattern", fit: "check that it fits: the maker doesn't say which pattern the side rail is",
      why: "The maker of the {g} lists a side rail without saying which pattern it is. Side mounts are made for one pattern (the standard AKM one, Zastava's, or Century's own), so check that this one fits." },
    noteS: "On the {g}, an optic goes on a side mount (fitted for you, to check), a railed top cover or a gas-tube rail, and clamps on with the mount in its box.",
    noteL: "The {g} has a side rail on the left of its receiver, but its maker doesn't say which pattern: the side mounts listed are made for the standard AKM one, and each says Check fit. The first is fitted for you when an optic has nowhere else to go. The other places are a railed top cover (Texas Weapon Systems' Dog Leg) and a rail on the gas tube (UltiMAK's M1-B). Every optic listed clamps on with the mount in its box; the co-witness heights its maker gives are for AR-15 iron sights." },
  yugo: { label: "Zastava's side rail on the left of the receiver (Yugo pattern)", railOf: "Zastava's own side rail (Yugo pattern)",
    side: ["ak-zas-zsrm70", "ak-mi-sm-yugo"], cover: "ak-tws-yugo", tube: "ak-um-m9",
    noteS: "On the {g}, an optic goes on a side mount made for Zastava's rail (fitted for you), a railed top cover or a gas-tube rail, and clamps on with the mount in its box.",
    noteL: "The {g} has Zastava's own side rail on the left of its receiver, a different design that AKM-pattern side mounts don't fit. Zastava's own mount and Midwest Industries' Yugo version do; the first is fitted for you when an optic has nowhere else to go. Texas Weapon Systems makes its Dog Leg railed top cover in a Yugo version, and UltiMAK its M9 gas-tube rail for the M70 series. Every optic listed clamps on with the mount in its box; the co-witness heights its maker gives are for AR-15 iron sights." },
  yugo90: { label: "Zastava's side rail on the left of the receiver (Yugo pattern)", railOf: "Zastava's own side rail (Yugo pattern)",
    side: ["ak-zas-zsrm70", "ak-mi-sm-yugo"], cover: null, tube: null,
    noteS: "On the {g}, an optic goes on a side mount made for Zastava's rail (fitted for you) and clamps on with the mount in its box.",
    noteL: "The {g} has Zastava's own side rail on the left of its receiver, which AKM-pattern side mounts don't fit. Zastava makes its mount for the ZPAP M70 and the M90, and Midwest Industries makes a version for Yugo-pattern rails; the first is fitted for you when an optic has nowhere else to go. TWS's Yugo railed cover and UltiMAK's M9 gas-tube rail are made for the M70 series, not the M90, so they are not listed here. Every optic listed clamps on with the mount in its box; the co-witness heights its maker gives are for AR-15 iron sights." },
  bare: { label: "No side rail: a railed top cover or a gas-tube rail carries the optic", railOf: null,
    side: [], cover: "ak-tws-std", tube: "ak-um-m1b",
    noteS: "The {g} has no side rail: an optic goes on a railed top cover (fitted for you) or a gas-tube rail, and clamps on with the mount in its box.",
    noteL: "The {g} has no optics rail on its receiver, so a side mount has nothing to clamp to. An optic goes on a railed top cover instead (Texas Weapon Systems' Dog Leg, which fits most AK-pattern rifles and is fitted for you when an optic is picked), or on a rail on the gas tube (UltiMAK's M1-B). Every optic listed clamps on with the mount in its box; the co-witness heights its maker gives are for AR-15 iron sights." }
};
// the catalogued AK rifles. first: the side mount fitted first (its maker's own where it makes one); note.on: the parts
// whose verdict also shows the note (side, cover, tube), besides the optic's
var GSX_AK_GUNS = (function () {
  var psaNote = function (k) { return { txt: "PSA recommends Midwest Industries or RS Regulate side mounts, and warns that side rails vary greatly between countries, so mounts can be finicky.", src: k, on: "side" }; };
  var kusaNote = { txt: "Kalashnikov USA makes its own rear-bias side mount for the KR-103 and KR-104.", src: "akKusaMount", on: "side" };
  var arsNote = { txt: "Arsenal makes its SM-23 side mount for its side-railed rifles (the short SAM7K and SAM7SFK take the SM-22).", src: "akSm23", on: "side" };
  var zasNote = { txt: "Shooting Illustrated's reviewer notes that AKM mounts will not fit a ZPAP's side rail; Zastava makes its own mount, and Midwest Industries, UTG and AK Master make others for it.", src: "akZpapSi", on: "side" };
  var g = {
    "psa-psak-47-gf3-classic": { kind: "akm", src: "akPsaGf3", first: "ak-mi-sm", note: psaNote("akPsaGf3") },
    "palmetto-state-armory-psak-47-gf5": { kind: "akm", src: "akPsaGf5", first: "ak-mi-sm", note: psaNote("akPsaGf5") },
    "palmetto-state-armory-ak-103": { kind: "akm", src: "akPsa103", first: "ak-mi-sm" },
    "palmetto-state-armory-ak-74": { kind: "akm", src: "akPsa74", first: "ak-mi-sm" },
    "century-arms-wasr-10": { kind: "akm", src: "akWasr", srcs: ["akWasr", "akUmFit"], first: "ak-mi-sm",
      note: { txt: "UltiMAK says Romanian 7.62x39 AKs such as the WASR-10 take its M1-B gas-tube rail with no shims.", src: "akUmFit", on: "tube" } },
    "kalashnikov-usa-kr-103": { kind: "akm", src: "akKusaMount", first: "ak-kusa-rear", note: kusaNote },
    "kalashnikov-usa-kr-104": { kind: "akm", src: "akKusaMount", first: "ak-kusa-rear", note: kusaNote },
    "arsenal-sam7r": { kind: "akm", src: "akSam7r", srcs: ["akSam7r", "akSm23"], first: "ak-ars-sm23", note: arsNote },
    "arsenal-sam7sf": { kind: "akm", src: "akSam7sf", srcs: ["akSam7sf", "akSm23"], first: "ak-ars-sm23", note: arsNote },
    "arsenal-sam5": { kind: "akm", src: "akSam5", srcs: ["akSam5", "akSm23"], first: "ak-ars-sm23", note: arsNote },
    "arsenal-slr-107": { kind: "akm", src: "akSlr107", srcs: ["akSlr107", "akSm23"], first: "ak-ars-sm23", note: arsNote },
    "riley-defense-rak-47-p": { kind: "akmchk", src: "akRiley", first: "ak-mi-sm", sysx: { checkSide: { head: "Fits if the side rail on the {g} is the standard AKM pattern", tag: "Check rail pattern", fit: "check that it fits: Riley doesn't say which pattern its side rail is",
      why: "Riley Defense lists a machined scope-mount side rail on the RAK47-P without saying which pattern it is. Side mounts are made for one pattern (the standard AKM one, Zastava's, or Century's own), so check that this one fits." } } },
    "riley-defense-rak-47": { kind: "akmchk", src: "akRiley", first: "ak-mi-sm", sysx: { checkSide: { head: "Fits if the side rail on the {g} is the standard AKM pattern", tag: "Check rail pattern", fit: "check that it fits: Riley doesn't say which pattern its side rail is",
      why: "Riley Defense lists a machined scope-mount side rail on the RAK-47 (its RAK47-P page) without saying which pattern it is. Side mounts are made for one pattern (the standard AKM one, Zastava's, or Century's own), so check that this one fits." } } },
    "century-arms-bft47": { kind: "akmchk", src: "akBft", srcs: ["akBft", "akBftAr", "akKusaMount"], first: "ak-mi-sm",
      note: { txt: "American Rifleman's review shows the BFT47's optics rail on the left of the receiver, secured by three rivets.", src: "akBftAr", on: "side" },
      sysx: { checkSide: { head: "Fits if the side rail on the {g} is the standard AKM pattern", tag: "Check rail pattern", fit: "check that it fits: Century doesn't say which pattern the BFT47's rail is",
        why: "Century lists an optics rail on the BFT47 without saying which pattern it is, and Century fits both the standard AK side rail and a pattern of its own that standard mounts don't fit (Kalashnikov USA), so check that this one fits.", src: "akKusaMount" } } },
    "century-arms-vska": { kind: "bare", src: "akVska" }
  };
  ["zastava-zpap-m70", "zastava-arms-zpap-m70-zr7762qr", "zastava-arms-zpap-m70-zr7762mlb"].forEach(function (id) { g[id] = { kind: "yugo", src: "akZpapSi", srcs: ["akZpapSi", "akZasMount"], first: "ak-zas-zsrm70", note: zasNote }; });
  ["zastava-zpap-m90-zr90556qr", "zastava-zpap-m90-zr90556sr"].forEach(function (id) { g[id] = { kind: "yugo90", src: "akZasMount", srcs: ["akZasMount", "akM90Tfb", "akZpapSi"], first: "ak-zas-zsrm70",
    note: { txt: "TFB's reviewer used Zastava's mount on the M90: its low V cut keeps the factory iron sights usable under the optic.", src: "akM90Tfb", on: "side" } }; });
  return g;
})();
// an optic that comes without a mount of its own (the MRO): not listed on a catalogued AK
var GSX_AK_NONE = {
  why: "The {o} comes without a mount of its own. On the {g} an optic clamps with the mount in its box to a side mount, a railed top cover or a gas-tube rail, and no source gives the height a separate mount would put the {o} at there, so only optics that come with their own Picatinny mount are listed.",
  msg: "{o} removed: on the {g} only optics that come with their own Picatinny mount are listed." };

// ---- lookups
function gsxAkFitFor(b) {
  try {
    if (!b || b.platform !== "ak" || !b.firearmId) return null;
    var g = GSX_AK_GUNS[b.firearmId]; if (!g) return null;
    var sys = GSX_AK_SYS[g.kind]; if (!sys) return null;
    if (g.sysx) sys = Object.assign({}, sys, g.sysx);
    return { id: b.firearmId, plat: "ak", gun: { name: gsxLgName(b.firearmId, "ak"), kind: g.kind, src: g.src || null, srcs: g.srcs || (g.src ? [g.src] : []), note: g.note || null, first: g.first || null }, sys: sys };
  } catch (e) { return null; }
}
// an option of the AK's slots (the base app's own index, Bo)
function gsxAkKo(b, slot) { try { return typeof Bo === "function" && b ? Bo(b, slot) || null : null; } catch (e) { return null; } }
function gsxAkOpt(id) { return gsxAkKo({ picks: { optic: id } }, "optic"); }
// how an optic goes on: with the mount in its box (a low dot on its own low mount), or not at all here
function gsxAkOptic(opt) {
  var r = opt ? GSX_LG_OPT[opt.id] || null : null;
  if (!r) return { how: "none", r: null };
  if (r.box) return { how: "box", r: r, box: r.box };
  if (r.low) return { how: "box", r: r, box: r.low };
  return { how: "none", r: r };
}
// where the optic sits on the build, as the 3D model puts it: on the gas-tube rail, on a railed top cover (unless a
// side mount is on), on a side mount, or nowhere yet
function gsxAkPlace(b) {
  var m = b && b.picks && b.picks.opticMount ? gsxAkKo(b, "opticMount") : null, c = b && b.picks && b.picks.dustCover ? gsxAkKo(b, "dustCover") : null;
  var st = m && m.p ? m.p.style : null;
  if (st === "ultimak") return { at: "tube", part: m };
  if (c && c.tags && c.tags.indexOf("rail") >= 0 && st !== "side") return { at: "cover", part: c };
  if (st === "side") return { at: "side", part: m };
  return { at: null, part: null };
}
function gsxAkFirst(fit) { return fit.gun.first && fit.sys.side.indexOf(fit.gun.first) >= 0 ? fit.gun.first : fit.sys.side[0] || null; }
// the real part made for this rifle that takes a generic or another pattern's part's place
function gsxAkRealFor(fit, opt) {
  var place = opt && opt.p && opt.p.gsxAk ? opt.p.place : GSX_AK_GENERIC[opt && opt.id];
  var id = place === "side" ? gsxAkFirst(fit) : place === "cover" ? fit.sys.cover : place === "tube" ? fit.sys.tube : null;
  return id ? GSX_AK_PART_BY_ID[id] || null : null;
}
function gsxAkSrcR(pp) {
  return (pp.src || []).map(function (k) { var kd = gsxFitKind(k); return { code: "gsx.fit.src", text: kd === "retailer" ? "A licensed retailer's page for this part, with its price." : kd === "other" ? "A published review of it." : "The maker's page for this part.", source: gsxFitSrcOf(k) }; });
}

// ---- verdicts (from gsxFitGu, the hook on the base app's gu): the AK's Optic, Optic mount and Top cover slots
function gsxAkGu(def, build, slot, opt) {
  if (!slot || !opt || !build || (slot.id !== "optic" && slot.id !== "opticMount" && slot.id !== "dustCover")) return null;
  var fit = gsxAkFitFor(build); if (!fit) return null;
  // a part the base app's rules block with the parts on the build keeps the base app's verdict, which says why
  var cur = !!(build.picks && build.picks[slot.id] === opt.id);
  try { if (!cur && def && typeof def.blocked === "function" && def.blocked(build, slot.id, opt)) return null; } catch (e) {}
  var note = fit.gun.note, noteR = note ? { code: "gsx.fit.note", text: note.txt, source: gsxFitSrcOf(note.src) } : null;
  if (slot.id === "optic") {
    var rr = gsxAkOptic(opt);
    if (!rr.r) return null; // an optic not in the table keeps the base app's verdict
    if (rr.how === "none") return gsxFitV("INCOMPATIBLE", [{ code: "gsx.fit.incompatible", text: gsxLgT(GSX_AK_NONE.why, fit, opt), source: gsxFitSrcOf(rr.r.src) }]);
    var pl = gsxAkPlace(build), on = pl.part ? gsxFitName(pl.part) : null, reasons = [], head, ex;
    if (pl.at) {
      var pSrc = pl.part.p && pl.part.p.src ? pl.part.p.src[0] : fit.gun.src;
      reasons.push({ code: "gsx.fit.needs", source: gsxFitSrcOf(pSrc), text: pl.at === "tube" ? "On the " + fit.gun.name + ", the " + gsxFitName(opt) + " clamps with its own mount to the " + on + ", forward of the receiver."
        : pl.at === "cover" ? "On the " + fit.gun.name + ", the " + gsxFitName(opt) + " clamps with its own mount to the rail of the " + on + ", over the receiver."
        : "On the " + fit.gun.name + ", the " + gsxFitName(opt) + " clamps with its own mount to the " + on + "'s Picatinny rail, which sits on " + (fit.sys.railOf || "its side rail") + "." });
      head = "Documented fit: " + (pl.at === "tube" ? "on the gas-tube rail" : pl.at === "cover" ? "on the railed top cover" : "on the side mount");
      ex = { how: "inbox" };
    } else if (fit.sys.side.length) {
      var fm = GSX_AK_PART_BY_ID[gsxAkFirst(fit)];
      reasons.push({ code: "gsx.fit.needs", source: gsxFitSrcOf(fit.gun.src), text: "The " + fit.gun.name + " has " + fit.sys.railOf + ". The " + gsxFitName(opt) + " goes on a side mount there: the " + gsxFitName(fm) + " is fitted for you, and the optic clamps to its Picatinny rail with its own mount." });
      head = "Documented fit with a side mount"; ex = { how: "mount", rail: 0 };
    } else {
      var cv = GSX_AK_PART_BY_ID[fit.sys.cover];
      reasons.push({ code: "gsx.fit.needs", source: gsxFitSrcOf(fit.gun.src), text: "The " + fit.gun.name + " has no side rail, so the " + gsxFitName(opt) + " goes on a railed top cover or a gas-tube rail: the " + gsxFitName(cv) + " is fitted for you, and the optic clamps to its rail with its own mount." });
      head = "Documented fit on a railed top cover"; ex = { how: "mount", rail: 1 };
    }
    reasons.push({ code: "gsx.fit.direct", text: "In the box: " + rr.box + ".", source: gsxFitSrcOf(rr.r.src) });
    if (rr.r.src2) reasons.push({ code: "gsx.fit.src", text: "A published review of it.", source: gsxFitSrcOf(rr.r.src2) });
    reasons.push({ code: "gsx.fit.note", text: "The co-witness heights its maker gives are for AR-15 iron sights." });
    if (noteR) reasons.push(noteR);
    return gsxFitV("CONFIRMED", reasons, head, ex);
  }
  var pp = opt.p || {};
  if (!pp.gsxAk) {
    // the base app's parts: the stamped cover keeps its verdict; its generic side mount, railed cover and gas-tube
    // rail give way to the real ones made for this rifle
    if (!GSX_AK_GENERIC[opt.id]) return null;
    var real = gsxAkRealFor(fit, opt);
    return gsxFitV("INCOMPATIBLE", [{ code: "gsx.fit.incompatible", text: real ? "A generic part: for the " + fit.gun.name + ", the " + gsxFitName(real) + " made for it is listed instead." : "A generic part: nothing of this kind is listed for the " + fit.gun.name + "." }]);
  }
  var srcR = gsxAkSrcR(pp), gunR = { code: "gsx.fit.needs", text: "", source: gsxFitSrcOf(fit.gun.src) };
  var tail = noteR && note.on === pp.place ? [noteR] : [];
  if (pp.place === "side") {
    if (!fit.sys.side.length) return gsxFitV("INCOMPATIBLE", [Object.assign({}, gunR, { code: "gsx.fit.incompatible", text: "The " + fit.gun.name + " has no side rail for a side mount to clamp to." })].concat(srcR));
    if (fit.sys.side.indexOf(opt.id) < 0) return gsxFitV("INCOMPATIBLE", [Object.assign({}, gunR, { code: "gsx.fit.incompatible", text: "Made for " + pp.made + ", while the " + fit.gun.name + " has " + fit.sys.railOf + "." })].concat(srcR));
    var reasons2 = [{ code: "gsx.fit.plate", text: "Made for " + pp.made + ". It clamps to the side rail and carries the optic on its own rail (" + pp.rail + ")." }, Object.assign({}, gunR, { text: "The " + fit.gun.name + " has " + fit.sys.railOf + "." })].concat(srcR, tail);
    var c = fit.sys.checkSide;
    if (c) return gsxFitV("UNVERIFIED", [{ code: "gsx.fit.check", text: gsxLgT(c.why, fit), source: gsxFitSrcOf(c.src || fit.gun.src) }].concat(reasons2), gsxLgT(c.head, fit), { check: 1, tag: c.tag });
    return gsxFitV("CONFIRMED", reasons2, "Documented fit: made for this side rail", { how: "plate-ok" });
  }
  if (pp.place === "cover") {
    if (fit.sys.cover !== opt.id) { var cw = GSX_AK_PART_BY_ID[fit.sys.cover]; return gsxFitV("INCOMPATIBLE", [{ code: "gsx.fit.incompatible", text: "Made for " + pp.made + "." + (cw ? " For the " + fit.gun.name + ", the " + gsxFitName(cw) + " is listed." : " No railed top cover is listed for the " + fit.gun.name + ".") }].concat(srcR)); }
    return gsxFitV("CONFIRMED", [{ code: "gsx.fit.plate", text: "Made for " + pp.made + ". It takes the place of the dust cover and the rear sight leaf, and the optic rides on its rail over the receiver." }].concat(srcR, tail), "Documented fit: made for this rifle's pattern", { how: "plate-ok" });
  }
  if (pp.place === "tube") {
    if (fit.sys.tube !== opt.id) { var tw = GSX_AK_PART_BY_ID[fit.sys.tube]; return gsxFitV("INCOMPATIBLE", [{ code: "gsx.fit.incompatible", text: "UltiMAK makes it for " + pp.made + "." + (tw ? " For the " + fit.gun.name + ", the " + gsxFitName(tw) + " is listed." : " No gas-tube rail is listed for the " + fit.gun.name + ".") }].concat(srcR)); }
    return gsxFitV("CONFIRMED", [{ code: "gsx.fit.plate", text: "UltiMAK makes it for " + pp.made + ". It takes the place of the gas tube and upper handguard, and carries the optic forward of the receiver." }].concat(srcR, tail), "Documented fit: made for this rifle's gas tube", { how: "plate-ok" });
  }
  return null;
}

// ---- lists: hidden options and notes
function gsxAkHide(build, slot, opt) {
  try {
    if (!slot || !opt || !build || (slot.id !== "optic" && slot.id !== "opticMount" && slot.id !== "dustCover")) return false;
    var cur = !!(build.picks && build.picks[slot.id] === opt.id), fit = gsxAkFitFor(build);
    // the base AK keeps the base app's lists: the real parts here are not listed on it
    if (!fit) return !cur && !!(opt.p && opt.p.gsxAk);
    if (cur) return false;
    if (slot.id === "optic") { var rr = gsxAkOptic(opt); return !!rr.r && rr.how === "none"; }
    if (slot.id === "dustCover") return opt.id !== "ak-dc-std" && opt.id !== fit.sys.cover;
    return fit.sys.side.indexOf(opt.id) < 0 && opt.id !== fit.sys.tube;
  } catch (e) { return false; }
}
function gsxAkNote(slot, kind, st) {
  try {
    if (!slot || (slot.id !== "optic" && slot.id !== "opticMount" && slot.id !== "dustCover")) return null;
    var fit = gsxAkFitFor(st.build); if (!fit) return null;
    var cls = kind === 1 ? "px-4 pt-2 text-xs leading-relaxed text-fog-500" : kind === 2 ? "mt-0.5 text-xs leading-relaxed text-fog-400" : "px-1 pb-1 text-xs leading-relaxed text-fog-500";
    if (slot.id === "optic") return kind === 1 ? gsxH("p", { className: cls }, gsxLgT(fit.sys.noteS, fit)) : gsxH("p", { className: cls }, gsxLgT(fit.sys.noteL, fit), gsxLgSrcLinks(fit.gun.srcs));
    if (slot.id === "opticMount") return gsxH("p", { className: cls }, fit.sys.side.length
      ? "The side mounts made for the side rail on the " + fit.gun.name + (fit.sys.tube ? ", and the gas-tube rail made for it" : "") + ". Each names its maker and what it fits; the side mount an optic needs is fitted for you."
      : "The " + fit.gun.name + " has no side rail. The gas-tube rail made for it is listed; with no rail chosen, an optic goes on the railed top cover.");
    return gsxH("p", { className: cls }, fit.sys.cover ? "The railed top cover listed is the version made for the " + fit.gun.name + ". With it on, the optic rides on the cover and needs no side mount." : "No railed top cover is listed for the " + fit.gun.name + ": the side mount carries the optic.");
  } catch (e) { return null; }
}

// ---- the mounting panel (gsxSystemFor / GsxPlates): the rifle's rail, the mount in the optic's box, and the places made
// for this rifle (side mounts, railed top cover, gas-tube rail), the one carrying the optic marked
function gsxAkSysFor(def, fa) {
  try {
    var b = ue.getState().build;
    if (!b || b.platform !== "ak" || (fa && b.firearmId !== fa.id)) return null;
    var fit = gsxAkFitFor(b); if (!fit) return null;
    return { sys: null, ak: 1, label: fit.sys.label };
  } catch (e) { return null; }
}
function gsxAkPlates(o, sys) {
  try {
    gsxFitInit();
    var b = ue.getState().build, fit = gsxAkFitFor(b), opt = b && b.picks && b.picks.optic ? gsxAkKo(b, "optic") : null;
    if (!fit || !opt) return null;
    var rr = gsxAkOptic(opt); if (!rr.r || rr.how !== "box") return null;
    var pl = gsxAkPlace(b), rows = [{ id: "box-" + opt.id, m: opt.brand, n: "Mount in the box", sys: "In the optic's box", mat: null, oz: null, usd: null, note: "Comes with the " + gsxFitName(opt) + ": " + rr.box + ".", s: "fit:" + rr.r.src, cur: true }];
    fit.sys.side.concat(fit.sys.cover ? [fit.sys.cover] : [], fit.sys.tube ? [fit.sys.tube] : []).forEach(function (id) {
      var m = GSX_AK_PART_BY_ID[id]; if (!m) return; var pp = m.p;
      rows.push({ id: m.id, m: m.brand, n: m.name, sys: pp.place === "side" ? (fit.sys.checkSide ? "Side mount, sold separately; check the rail's pattern" : "Side mount, sold separately") : pp.place === "cover" ? "Railed top cover, in place of the stamped one" : "Gas-tube rail, in place of the upper handguard",
        mat: pp.mat, h: null, oz: pp.oz, usd: pp.usd, note: "For " + pp.made + ". Rail: " + pp.rail + ".", s: "fit:" + pp.src[0], cur: !!(pl.part && pl.part.id === m.id) });
    });
    var lead = pl.at ? "On the " + fit.gun.name + ", the " + gsxFitName(opt) + " clamps with its own mount to " + (pl.at === "tube" ? "the gas-tube rail, forward of the receiver" : pl.at === "cover" ? "the railed top cover, over the receiver" : "the side mount's rail, over the top cover") + ". The co-witness heights its maker gives are for AR-15 iron sights. The places made for this rifle:"
      : "The places made for the " + fit.gun.name + ":";
    return gsxH("div", null,
      gsxH("p", { className: "gsx-d", style: { marginBottom: "6px" } }, lead),
      gsxH("div", { className: "gsx-grid2" }, rows.map(function (m) { return gsxH(GsxPlate, { key: m.id, m: m, cur: !!m.cur }); })));
  } catch (e) { return null; }
}

// ---- reconcile (hookpost on the AK's Smt, after the base app's rules have run): a part not made for this rifle gives
// way to the one that is, and an optic with nowhere to go gets the side mount for its rail (or a railed top cover)
function gsxAkReconcile(res, before) {
  try {
    var b = res && res.build; if (!b || !b.picks || !res.changes) return null;
    var fit = gsxAkFitFor(b); if (!fit) return null;
    var picks = b.picks, sys = fit.sys, nm = function (id) { return gsxFitName(GSX_AK_PART_BY_ID[id]); };
    var full = function (id) { var x = GSX_AK_PART_BY_ID[id]; return x ? x.brand + " " + x.name : ""; };
    var m = picks.opticMount ? gsxAkKo(b, "opticMount") : null;
    if (picks.opticMount && !m) picks.opticMount = null;
    if (m) {
      var mp = m.p && m.p.gsxAk ? m.p.place : GSX_AK_GENERIC[m.id];
      var ok = mp === "side" ? sys.side.indexOf(m.id) >= 0 : mp === "tube" ? m.id === sys.tube : true;
      if (!ok) {
        var to = mp === "side" ? gsxAkFirst(fit) : sys.tube;
        picks.opticMount = to || null;
        res.changes.push(to ? gsxFitName(m) + " swapped for the " + full(to) + ", the one made for the " + fit.gun.name + "."
          : gsxFitName(m) + " removed: " + (mp === "side" ? "the " + fit.gun.name + " has no side rail for it." : "no gas-tube rail is listed for the " + fit.gun.name + "."));
      }
    }
    var c = picks.dustCover ? gsxAkKo(b, "dustCover") : null;
    if (c && c.id !== "ak-dc-std" && c.id !== sys.cover) {
      picks.dustCover = sys.cover || "ak-dc-std";
      res.changes.push(sys.cover ? gsxFitName(c) + " swapped for the " + full(sys.cover) + ", the one made for the " + fit.gun.name + "." : gsxFitName(c) + " removed: no railed top cover is listed for the " + fit.gun.name + ", so it keeps its stamped one.");
    }
    var o = picks.optic ? gsxAkKo(b, "optic") : null;
    if (!o) return null;
    var rr = gsxAkOptic(o);
    if (!rr.r) return null;
    if (rr.how === "none") { picks.optic = null; res.changes.push(gsxLgT(GSX_AK_NONE.msg, fit, o)); return null; }
    if (gsxAkPlace(b).at) return null;
    var fs = gsxAkFirst(fit);
    if (fs) {
      picks.opticMount = fs;
      res.changes.push("Optic mount fitted: the " + nm(fs) + ", which clamps to the side rail on the " + fit.gun.name + " and carries the " + gsxFitName(o) + (sys.checkSide ? " (" + sys.checkSide.fit + ")." : "."));
    } else if (sys.cover) {
      picks.dustCover = sys.cover;
      res.changes.push("Top cover changed to the " + nm(sys.cover) + ": the " + fit.gun.name + " has no side rail, so the " + gsxFitName(o) + " goes on a railed top cover.");
    }
  } catch (e) {}
  return null;
}

// ---- the 3D parts list (hookpost on the AK's assembler Mmt): the side mount, top cover and railed gas tube drawn for
// a part made for this rifle are named as that part
function gsxAkAssemble(res, build) {
  try {
    try { gsxAkfPost(res); } catch (e) { gsxRErr("gsxAkfPost", e); }   // the AKM's stock and grip after its photo (real_ak_furn.js)
    gsxAkStockMat(res);
    if (!res || !res.parts || !build || !gsxAkFitFor(build)) return null;
    res.parts.forEach(function (p) {
      var pr = p && p.product;
      if (pr && pr.p && pr.p.gsxAk && (p.key === "optic-mount" || p.key === "top-cover" || (p.key === "gas-tube" && pr.p.place === "tube"))) { p.name = pr.short || pr.name; p.blurb = pr.blurb; }
    });
  } catch (e) {}
  return null;
}

// A stock whose product names its material (p.mat: Magpul's black ZHUKOV-S for Yugo rifles, the plum ZHUKOV-S, PSA's
// plum buttstock) is drawn in that material. The base stock drawer paints every stock body in the furniture color, so
// a black polymer stock on a rifle with wood furniture came out as wood.
function gsxAkStockMat(res) {
  if (!res || !res.parts) return;
  res.parts.forEach(function (p) {
    var m = p && p.key === "stock" && p.product && p.product.p && p.product.p.mat;
    if (m && Array.isArray(p.geo)) p.geo = p.geo.map(function (g) { return g && g.mat === "furniture" ? { geo: g.geo, mat: m } : g; });
  });
}

try { if (typeof navigator !== "undefined" && navigator.webdriver) window.__gsxAk = { guns: GSX_AK_GUNS, sys: GSX_AK_SYS, parts: GSX_AK_PARTS, fitFor: gsxAkFitFor, place: gsxAkPlace, hide: gsxAkHide }; } catch (e) {}
