// ==========================================================================
// Gunsemble: state gun laws on the home page (Dominic, 2026-12-20)
// "Gun laws near you" in the layout of his reference: the visitor's state with five rows (assault weapons,
// magazines, suppressors, forced reset triggers, carry), the states around it and all 50 states; forced reset and
// binary trigger laws for every state; the two triggers in the AR-15 parts; and a flag on each part of the build
// that is banned or restricted in the chosen state. The rules come from the app's state data (GSX_STATES and
// GSX_STATE_GEN, checked 2026-11-30) and the trigger research below (read 2026-12-20), each with its source.
// The state is kept on this device only (localStorage); nothing looks up where the visitor is.
// Every name starts gsx/GSX_/Gsx.
// ==========================================================================

var GSX_RF_DAY = "2026-12-20";
var GSX_LAW_KEY = "gunsemble:law-state";
var GSX_RF_SRC = {
  rfCovered: { t: "New Jersey v. Blanche, notice of dismissal naming the states ATF will not return forced reset triggers to (D. Md., April 23, 2026)", u: "https://attorneygeneral.delaware.gov/wp-content/uploads/sites/50/2026/04/2026-0423.-NJ-v-Blanche-Voluntary-Dismissal-file-stamped.pdf" },
  rfRareBreed: { t: "Rare Breed Triggers, FRT-15L3 (MIL): the states it does not ship to (read Dec 20, 2026)", u: "https://rarebreedtriggers.com/product/frt-15l3-mil/" },
  rfRareBreedFaq: { t: "Rare Breed Triggers FAQ: federal status after the 2025 settlement", u: "https://rarebreedtriggers.com/?p=201418" },
  rfFranklin: { t: "Franklin Armory, Binary AR-Essential: the states it is not sold to civilians in", u: "https://franklinarmory.com/shop/binary-triggers/binary-ar-essential/" },
  rfBump: { t: "Giffords Law Center, bump stocks and rapid-fire devices by state (updated March 9, 2026)", u: "https://giffords.org/lawcenter/gun-laws/policy-areas/hardware-ammunition/bump-stocks/" },
  rfCaAg: { t: "California Attorney General on forced reset triggers (April 23, 2026)", u: "https://oag.ca.gov/news/press-releases/attorney-general-bonta-secures-protections-against-forced-reset-trigger-returns" },
  rfCaG: { t: "Giffords, machine guns and multiburst trigger activators in California", u: "https://giffords.org/lawcenter/state-laws/machine-guns-automatic-firearms-in-california/" },
  rfCo: { t: "Colorado SB25-003 (rapid-fire devices)", u: "https://leg.colorado.gov/bills/SB25-003" },
  coSb3: { t: "Colorado SB25-003 as signed, C.R.S. 18-12-116(1)(d)(II)(A): a firearm designed to accept, and capable of operating only with, .22 or lower caliber rimfire ammunition is not a specified semiautomatic firearm, unless it has a separate upper and lower receiver (read Dec 21, 2026)", u: "https://leg.colorado.gov/bills/SB25-003" },
  rfCt: { t: "Connecticut Public Act 26-41, section 2 (rate of fire enhancements, from Oct 1, 2026)", u: "https://prdext2.cga.ct.gov/2026/act/Pa/pdf/2026PA-00041-R00HB-05043-PA.PDF" },
  rfDe: { t: "Giffords, rapid fire devices in Delaware (11 Del. C. 1444)", u: "https://giffords.org/lawcenter/state-laws/machine-guns-automatic-firearms-in-delaware/" },
  rfDc: { t: "Giffords, machine guns and conversion parts in Washington, DC", u: "https://giffords.org/lawcenter/state-laws/machine-guns-automatic-firearms-in-washington-dc/" },
  rfFl: { t: "NRA-ILA on Florida's bump-fire stock law and the Attorney General's opinion (Nov 23, 2026)", u: "https://www.nraila.org/articles/20261123/a-significant-victory-in-florida-but-unfinished-business-remains-with-bump-stocks" },
  rfHi: { t: "Giffords, multiburst trigger activators in Hawaii (HRS 134-8.5)", u: "https://giffords.org/lawcenter/state-laws/machine-guns-automatic-firearms-in-hawaii/" },
  rfIa: { t: "Iowa Code 724.29 (selling trigger activating devices)", u: "https://www.legis.iowa.gov/docs/code/2025/724.29.pdf" },
  rfIl: { t: "Illinois Attorney General: forced reset triggers are banned in Illinois", u: "https://illinoisattorneygeneral.gov/news/story/attorney-general-raoul-files-lawsuit-against-trump-administration-reminds-illinoisans-forced-reset-triggers-are-banned-in-illinois" },
  rfMa: { t: "Massachusetts General Laws ch. 140 s. 121 (rapid-fire trigger activators, trigger modifiers)", u: "https://malegislature.gov/Laws/GeneralLaws/PartI/TitleXX/Chapter140/Section121" },
  rfMd: { t: "Giffords, rapid fire trigger activators in Maryland (Crim. Law 4-305.1)", u: "https://giffords.org/lawcenter/state-laws/machine-guns-automatic-firearms-in-maryland/" },
  rfMi: { t: "Michigan Attorney General on forced reset triggers (June 9, 2025)", u: "https://www.michigan.gov/ag/news/press-releases/2025/06/09/attorney-general-nessel-sues-trump-administration-to-prevent-efforts" },
  rfMn: { t: "Minnesota Statutes 609.67 (trigger activators)", u: "https://www.revisor.mn.gov/statutes/cite/609.67" },
  rfMnMpr: { t: "MPR News: the appeals court keeps Minnesota's binary trigger ban blocked (May 26, 2026)", u: "https://www.mprnews.org/story/2026/05/26/state-appeals-court-wont-reverse-decision-to-stop-binary-trigger-gun-devices-in-minnesota" },
  rfNj: { t: "New Jersey P.L.2025 c.363 (machine gun conversion devices)", u: "https://pub.njleg.state.nj.us/Bills/2024/PL25/363_.HTM" },
  rfNv: { t: "Nevada NRS 202.274", u: "https://nevada.public.law/statutes/nrs_202.274" },
  rfNy: { t: "Giffords, rapid-fire modification devices in New York (Penal Law 265.00(26))", u: "https://giffords.org/lawcenter/state-laws/machine-guns-automatic-firearms-in-new-york/" },
  rfOr: { t: "Oregon ORS 166.352 (rapid fire activators)", u: "https://oregon.public.law/statutes/ors_166.352" },
  rfRi: { t: "Rhode Island General Laws 11-47-8", u: "https://webserver.rilegislature.gov/Statutes/TITLE11/11-47/11-47-8.htm" },
  rfVa: { t: "Virginia Code 18.2-308.5:1 (trigger activators, auto sears)", u: "https://codes.findlaw.com/va/title-18-2-crimes-and-offenses-generally/va-code-sect-18-2-308-5-1/" },
  // semi-automatic shotguns: each state's own definition (read Dec 21, 2026)
  sgCa: { t: "California Penal Code 30515(a)(6)-(8) (semi-automatic shotguns)", u: "https://california.public.law/codes/penal_code_section_30515" },
  sgCt: { t: "Connecticut General Statutes 53-202a(1)(E) (semi-automatic shotguns)", u: "https://www.cga.ct.gov/2025/pub/chap_943.htm#sec_53-202a" },
  sgDe: { t: "Delaware Code title 11, section 1465(2) and (6) (named shotguns, copycat weapons; 2024 edition)", u: "https://law.justia.com/codes/delaware/title-11/chapter-5/subchapter-vii/section-1465" },
  sgDc: { t: "D.C. Code 7-2501.01(3A) (assault weapon: shotguns)", u: "https://code.dccouncil.gov/us/dc/council/code/sections/7-2501.01" },
  sgIl: { t: "Illinois 720 ILCS 5/24-1.9(a)(1)(E)-(F) (semi-automatic and revolving-cylinder shotguns)", u: "https://www.ilga.gov/Documents/legislation/ilcs/documents/072000050K24-1.9.htm" },
  sgMa: { t: "Massachusetts General Laws ch. 140 s. 121, 'assault-style firearm' (c) and (g)(v)", u: "https://malegislature.gov/Laws/GeneralLaws/PartI/TitleXX/Chapter140/Section121" },
  sgMd: { t: "Maryland Criminal Law 4-301(h) (copycat weapon: shotguns)", u: "https://mgaleg.maryland.gov/2025RS/Statute_Web/gcr/4-301.pdf" },
  njAgSi: { t: "New Jersey Attorney General, Guidelines Regarding the 'Substantially Identical' Provision in the State's Assault Firearms Laws (Aug 19, 1996): a semi-automatic rifle that takes a detachable magazine and has at least 2 of five features (read Dec 21, 2026)", u: "https://www.nj.gov/lps/dcj/agguide/assltf.htm" },
  njPl18: { t: "New Jersey P.L.2018, c.39: 2C:39-1 w.(4), a semi-automatic rifle with a fixed magazine over 10 rounds (read Dec 21, 2026)", u: "https://pub.njleg.gov/Bills/2018/PL18/39_.HTM" },
  sgNj: { t: "New Jersey Statutes 2C:39-1(w) (assault firearm: shotguns)", u: "https://www.casemine.com/act/us/6413fcbdda92266a425d6a45" },
  sgNy: { t: "New York Penal Law 265.00(22)(b) (assault weapon: semi-automatic shotguns)", u: "https://www.nysenate.gov/legislation/laws/PEN/265.00" },
  sgRi: { t: "Rhode Island General Laws 11-47.2-1(9) (prohibited firearm, from July 1, 2026)", u: "https://webserver.rilegislature.gov/Statutes/TITLE11/11-47.2/11-47.2-1.htm" },
  sgRiSale: { t: "Rhode Island General Laws 11-47.2-2 (making, selling, transferring or buying a prohibited firearm)", u: "https://webserver.rilegislature.gov/Statutes/TITLE11/11-47.2/11-47.2-2.htm" },
  caSa: { t: "California Penal Code 32100(a): the roster articles do not apply to a single-action revolver that holds at least five cartridges, has a barrel of not less than three inches and is at least 7.5 inches long overall (read Dec 21, 2026)", u: "https://california.public.law/codes/penal_code_section_32100" },
  sgRiGov: { t: "Rhode Island Governor's office: the law bans sale, not possession (June 26, 2025)", u: "https://governor.ri.gov/press-releases/governor-mckee-signs-bill-banning-sale-assault-weapons" },
  sgVa: { t: "Virginia SB 749 (2026, Chapter 1107): Code 18.2-308.2:2, 'assault firearm' (chaptered text)", u: "https://legiscan.com/VA/text/SB749/2026" },
  sgWa: { t: "Washington RCW 9.41.010(2)(a)(vii) (assault weapon: semi-automatic shotguns)", u: "https://app.leg.wa.gov/RCW/default.aspx?cite=9.41.010" },
  bruen:{ t: "New York State Rifle & Pistol Assn. v. Bruen (U.S. Supreme Court, 2022)", u: "https://www.supremecourt.gov/opinions/21pdf/20-843_7j80.pdf" }
};

// Forced reset triggers (FRT) and binary triggers, per state: [frt, note, sources, binary, note, sources].
// banned: a statute names them or covers any device that raises a semi-automatic's rate of fire.
// restricted: no statute names them, but the state treats them as illegal, selling them is a crime, a statute on the
// books covers them while the state will not defend it, or the maker will not sell them there.
// none: no state ban found. States not listed here: none for both.
var GSX_RF = {
  CA: ["banned", "Penal Code 16930 and 32900 ban multiburst trigger activators (making, selling and owning them). In April 2026 the Attorney General said forced reset triggers remain illegal in California.", ["rfCaG", "rfCaAg", "rfRareBreed"],
    "banned", "Covered by the same multiburst trigger activator ban.", ["rfCaG", "rfFranklin"]],
  CO: ["banned", "Owning a rapid-fire device (any device that raises a semi-automatic's rate of fire) is a crime (C.R.S. 18-12-102, as amended by SB25-003).", ["rfCo", "rfBump", "rfRareBreed"],
    "banned", "Covered by the same rapid-fire device ban.", ["rfCo", "rfBump", "rfFranklin"]],
  CT: ["banned", "Since October 1, 2026, Connecticut's ban on rate of fire enhancements names forced reset triggers (Public Act 26-41).", ["rfCt", "rfRareBreed"],
    "banned", "The same act names binary trigger systems.", ["rfCt", "rfFranklin"]],
  DE: ["banned", "11 Del. C. 1444 bans rapid fire devices: any part that raises a semi-automatic's rate of fire to mimic a machine gun (making, selling, buying and owning).", ["rfDe", "rfCovered", "rfRareBreed"],
    "banned", "Covered by the same rapid fire device ban.", ["rfDe", "rfFranklin"]],
  HI: ["banned", "HRS 134-8.5 bans multiburst trigger activators and other trigger activators that simulate automatic fire.", ["rfHi", "rfCovered", "rfRareBreed"],
    "banned", "Devices that fire on both the pull and the release are covered.", ["rfHi", "rfFranklin"]],
  IL: ["banned", "720 ILCS 5/24-1(a)(14) bans devices that raise the rate of fire, and the Attorney General says forced reset triggers are banned in Illinois.", ["rfIl", "rfBump", "rfRareBreed"],
    "banned", "Covered by the same rate-of-fire ban.", ["rfBump", "rfFranklin"]],
  MD: ["banned", "Rapid fire trigger activators, including binary and burst triggers or a similar device, are banned: bringing one in, making, owning, selling, buying (Crim. Law 4-305.1).", ["rfMd", "rfCovered", "rfRareBreed"],
    "banned", "Binary trigger systems are named in the ban.", ["rfMd", "rfFranklin"]],
  MA: ["banned", "Ch. 140 s. 121 covers any device that raises a semi-automatic's rate of fire. Voters kept the 2024 law on November 3, 2026.", ["rfMa", "rfCovered", "rfRareBreed"],
    "banned", "Binary triggers are named as trigger modifiers.", ["rfMa", "rfFranklin"]],
  NY: ["banned", "Rapid-fire modification devices, including any device that speeds up the rate of fire, are banned (Penal Law 265.00(26)).", ["rfNy", "rfRareBreed"],
    "banned", "Binary and burst trigger systems are named.", ["rfNy", "rfFranklin"]],
  OR: ["banned", "ORS 166.352 names forced reset triggers as rapid fire activators (since September 26, 2025): making or selling one is a felony, owning one a misdemeanor.", ["rfOr", "rfRareBreed"],
    "banned", "Binary trigger systems are named in the same law.", ["rfOr", "rfFranklin"]],
  MI: ["restricted", "No Michigan statute names them, but the Attorney General says state law prohibits them, and ATF agreed in April 2026 not to send them back into Michigan.", ["rfMi", "rfCovered"],
    "none", "", []],
  MN: ["restricted", "609.67 bans devices that harness recoil so the trigger resets and keeps firing. Minnesota is one of the states ATF agreed in April 2026 not to send them back into.", ["rfMn", "rfCovered"],
    "none", "The binary trigger part of 609.67 was struck down, and the Court of Appeals kept it blocked on May 26, 2026, so it is not in force.", ["rfMnMpr", "rfMn"]],
  NV: ["restricted", "NRS 202.274 bans devices that remove the need for a separate movement for each trigger function and raise the rate of fire. It does not name forced reset triggers; Nevada is one of the states ATF agreed in April 2026 not to send them back into.", ["rfNv", "rfCovered"],
    "none", "", []],
  NJ: ["restricted", "New Jersey bans machine gun conversion devices (P.L.2025 c.363). Forced reset triggers are not named, but ATF agreed in April 2026 not to send them back into New Jersey, and the maker does not ship there.", ["rfNj", "rfCovered", "rfRareBreed"],
    "restricted", "Not named in a statute, and the maker does not sell them to civilians in New Jersey.", ["rfNj", "rfFranklin"]],
  RI: ["restricted", "11-47-8 bans binary triggers, trigger cranks and any device that lets a semi-automatic fire fully automatically. Forced reset triggers are not named; Rhode Island is one of the states ATF agreed in April 2026 not to send them back into, and the maker does not ship there.", ["rfRi", "rfCovered", "rfRareBreed"],
    "banned", "Named in 11-47-8: owning one carries 1 to 10 years in prison.", ["rfRi", "rfFranklin"]],
  WA: ["restricted", "No Washington statute names them (bump-fire stocks are banned). ATF agreed in April 2026 not to send them back into Washington, and the maker does not ship there.", ["rfCovered", "rfRareBreed", "rfBump"],
    "restricted", "Not named in a statute, and the maker does not sell them to civilians in Washington.", ["rfFranklin", "rfBump"]],
  DC: ["restricted", "DC bans machine guns, parts designed to convert a firearm into one, and bump stocks. Forced reset triggers are not named; ATF agreed in April 2026 not to send them back into DC, and the maker does not ship there.", ["rfDc", "rfCovered", "rfRareBreed"],
    "restricted", "Not named, and the maker does not sell them to civilians in DC.", ["rfDc", "rfFranklin"]],
  FL: ["restricted", "Statute 790.222 bans any device that lets a semi-automatic fire faster than a person can unassisted. In November 2026 the Attorney General called it unconstitutional and said his office will not defend convictions, but it is still law.", ["rfFl", "rfBump"],
    "restricted", "Covered by the same statute, which is still law, and the maker does not sell them to civilians in Florida.", ["rfFl", "rfFranklin"]],
  IA: ["restricted", "Selling, or offering to sell, a trigger activating device that raises the rate of fire is a crime in Iowa (724.29). Owning one is not.", ["rfIa"],
    "restricted", "Selling one is a crime under the same law; owning one is not.", ["rfIa"]],
  ME: ["none", "No Maine statute names them. Maine joined the 2025 lawsuit but is not one of the states ATF agreed not to send them back into.", ["rfCovered"],
    "none", "", []],
  VT: ["none", "Vermont's law covers bump-fire stocks only (13 V.S.A. 4022); no statute names these triggers.", ["rfBump"],
    "restricted", "No statute names them, but the maker does not sell them to civilians in Vermont.", ["rfFranklin", "rfBump"]],
  VA: ["none", "Virginia bans bump-stock style trigger activators and auto sears (18.2-308.5:1). Forced reset triggers are not named.", ["rfVa"],
    "none", "Not named in Virginia's trigger activator law.", ["rfVa"]]
};

// Bordering states (no neighbours for Alaska and Hawaii)
var GSX_NEIGHBORS = {
  AL: "FL GA MS TN", AK: "", AZ: "CA NV UT NM", AR: "LA MS MO OK TN TX", CA: "AZ NV OR", CO: "KS NE NM OK UT WY", CT: "MA NY RI",
  DE: "MD NJ PA", DC: "MD VA", FL: "AL GA", GA: "AL FL NC SC TN", HI: "", ID: "MT NV OR UT WA WY", IL: "IN IA KY MO WI",
  IN: "IL KY MI OH", IA: "IL MN MO NE SD WI", KS: "CO MO NE OK", KY: "IL IN MO OH TN VA WV", LA: "AR MS TX", ME: "NH",
  MD: "DE PA VA WV DC", MA: "CT NH NY RI VT", MI: "IN OH WI", MN: "IA ND SD WI", MS: "AL AR LA TN", MO: "AR IL IA KS KY NE OK TN",
  MT: "ID ND SD WY", NE: "CO IA KS MO SD WY", NV: "AZ CA ID OR UT", NH: "ME MA VT", NJ: "DE NY PA", NM: "AZ CO OK TX",
  NY: "CT MA NJ PA VT", NC: "GA SC TN VA", ND: "MN MT SD", OH: "IN KY MI PA WV", OK: "AR CO KS MO NM TX", OR: "CA ID NV WA",
  PA: "DE MD NJ NY OH WV", RI: "CT MA", SC: "GA NC", SD: "IA MN MT NE ND WY", TN: "AL AR GA KY MS MO NC VA", TX: "AR LA NM OK",
  UT: "AZ CO ID NV WY", VT: "MA NH NY", VA: "KY MD NC TN WV DC", WA: "ID OR", WV: "KY MD OH PA VA", WI: "IL IA MI MN", WY: "CO ID MT NE SD UT"
};

// ---------- semi-automatic shotguns: each state's own test (statutes read 2026-12-21)
// The base engine counted any one listed feature on a semi-automatic shotgun. The statutes differ: in California,
// Connecticut and Delaware a pistol grip counts only together with a folding or telescoping stock; Massachusetts needs
// two features and leaves out a shotgun that holds 5 rounds or fewer; New York does not list a pistol grip; Maryland
// lists only a folding stock; Rhode Island counts only the tube; New Jersey, Illinois, New York, Washington and Virginia
// also count what the tube holds. Washington, DC, Delaware, Maryland and Virginia had no shotgun test in the app.
// any: one of these is enough; cap: a fixed magazine (the tube) holding more than this many rounds; pair: one from each
// list; two: features from two of the groups; upTo: not covered when it cannot hold more than this many.
// Feature keys (set in gsxSgFeat): sg_pg pistol grip, sg_th thumbhole stock, sg_fold folding stock, sg_tele telescoping
// stock, sg_vg grip for the other hand, sg_det detachable magazine, sg_cap<n> tube holding more than n.
var GSX_SG_DAY = "2026-12-21";
var GSX_SG_AW = {
  CA: { pair: [["sg_fold", "sg_tele"], ["sg_pg", "sg_th", "sg_vg"]], any: ["sg_det"], src: ["sgCa"],
    v: "A folding or telescoping stock together with a pistol grip, thumbhole stock or vertical handgrip, or a detachable magazine",
    d: "Penal Code 30515: a semi-automatic shotgun is an assault weapon if it has both a folding or telescoping stock and a pistol grip that protrudes conspicuously beneath the action, a thumbhole stock or a vertical handgrip, or if it does not have a fixed magazine. Any shotgun with a revolving cylinder is one too. A pistol grip on a fixed stock is not enough." },
  CT: { pair: [["sg_fold", "sg_tele"], ["sg_pg", "sg_th"]], any: ["sg_det"], src: ["sgCt"],
    v: "A folding or telescoping stock together with a pistol grip or thumbhole stock, or a detachable magazine",
    d: "53-202a(1)(E): a semi-automatic shotgun is an assault weapon if it has both a folding or telescoping stock and a grip (such as a pistol grip or thumbhole stock) that puts trigger-hand fingers below the action, or if it can accept a detachable magazine. Revolving-cylinder shotguns are covered too." },
  DE: { pair: [["sg_fold", "sg_tele"], ["sg_pg", "sg_th"]], any: ["sg_det"], src: ["sgDe"],
    v: "A folding or telescoping stock together with a pistol grip or thumbhole stock, or a detachable magazine",
    d: "Title 11, section 1465: a semi-automatic shotgun is a copycat weapon if it has both a folding or telescoping stock and a grip such as a pistol grip or thumbhole stock, or if it can accept a detachable magazine. Revolving-cylinder shotguns are covered, and the Franchi SPAS 12 and LAW 12, Striker 12, Street Sweeper and Daewoo USAS 12 are named." },
  DC: { any: ["sg_fold", "sg_tele", "sg_pg", "sg_th", "sg_vg", "sg_det"], src: ["sgDc"],
    v: "Any one listed feature",
    d: "D.C. Code 7-2501.01(3A): a semi-automatic shotgun with a folding or telescoping stock, a pistol grip that protrudes conspicuously beneath the action, a thumbhole stock or a vertical handgrip, or one that can accept a detachable magazine. The Franchi SPAS 12 and LAW 12, Striker 12, Street Sweeper and revolving-cylinder shotguns are covered too." },
  IL: { any: ["sg_pg", "sg_th", "sg_vg", "sg_fold", "sg_det"], cap: 5, src: ["sgIl"],
    v: "Any one listed feature, or a tube holding more than 5 rounds",
    d: "720 ILCS 5/24-1.9(a)(1)(F): a semi-automatic shotgun with a pistol grip or thumbhole stock, a protruding grip for the other hand, a folding or thumbhole stock, a grenade launcher, a fixed magazine holding more than 5 rounds, or the capacity to accept a detachable magazine. Revolving-cylinder shotguns are covered too." },
  MA: { two: [["sg_fold", "sg_tele"], ["sg_pg", "sg_th"], ["sg_vg"], ["sg_det"]], upTo: 5, src: ["sgMa"],
    v: "Any two listed features (not when it holds 5 rounds or fewer)",
    d: "Ch. 140 s. 121, assault-style firearm (c): a semi-automatic shotgun with at least 2 of: a folding or telescopic stock; a thumbhole stock or pistol grip; a protruding grip for the other hand; the capacity to accept a detachable magazine. Clause (g)(v) leaves out a semi-automatic shotgun that cannot hold more than 5 rounds." },
  MD: { any: ["sg_fold"], src: ["sgMd"],
    v: "A folding stock",
    d: "Criminal Law 4-301(h): a semi-automatic shotgun with a folding stock is a copycat weapon, and so is any shotgun with a revolving cylinder. A telescoping stock or a pistol grip is not on the list." },
  NJ: { any: ["sg_pg", "sg_fold"], cap: 6, src: ["sgNj"],
    v: "A pistol grip, a folding stock, or a tube holding more than 6 rounds",
    d: "2C:39-1(w): a semi-automatic shotgun with a magazine capacity over six rounds, a pistol grip or a folding stock is an assault firearm. Revolving-cylinder shotguns such as the Street Sweeper and Striker 12, and the SPAS 12, LAW 12 and USAS 12, are named." },
  NY: { any: ["sg_fold", "sg_tele", "sg_th", "sg_vg", "sg_det"], cap: 7, src: ["sgNy"],
    v: "Any one listed feature, or a tube holding more than 7 rounds",
    d: "Penal Law 265.00(22)(b): a semi-automatic shotgun with a folding or telescoping stock, a thumbhole stock, a second handgrip or protruding grip for the other hand, a fixed magazine holding more than seven rounds, or the ability to accept a detachable magazine. A pistol grip is not on the shotgun list." },
  RI: { cap: 6, src: ["sgRi", "sgRiSale", "sgRiGov"],
    v: "A tube holding more than 6 rounds (sale ban)",
    d: "11-47.2-1(9) and 11-47.2-2, from July 1, 2026: making, selling, transferring or buying a semi-automatic shotgun with a fixed magazine holding more than six rounds, or any revolving-cylinder shotgun, is banned. Owning one is not. Stock and grip features do not count for shotguns." },
  VA: { any: ["sg_fold", "sg_tele", "sg_pg", "sg_th", "sg_det"], cap: 15, src: ["sgVa"],
    v: "Any one listed feature, or a tube holding more than 15 rounds",
    d: "Code 18.2-308.2:2 as amended in 2026 (SB 749): a semi-automatic shotgun with a folding, telescoping or collapsible stock, a thumbhole stock or pistol grip that protrudes conspicuously beneath the action, the ability to accept a detachable magazine, or a fixed magazine holding more than 15 rounds. The sale ban is blocked by court injunctions for now." },
  WA: { any: ["sg_fold", "sg_tele", "sg_pg", "sg_th", "sg_vg"], cap: 7, src: ["sgWa"],
    v: "Any one listed feature, or a tube holding more than 7 rounds (sale ban)",
    d: "RCW 9.41.010(2)(a)(vii): a semi-automatic shotgun with a folding or telescoping stock, a grip that protrudes beneath the action (a fin to the stock does not change that), a thumbhole stock, a forward, vertical or angled grip for the other hand, or a fixed magazine holding more than seven rounds. Revolving-cylinder shotguns too. Making, selling and importing them is banned; owning one is not." }
};
var GSX_SG_LABEL = { sg_pg: "pistol grip", sg_th: "thumbhole stock", sg_fold: "folding stock", sg_tele: "telescoping stock", sg_vg: "forward or vertical grip", sg_det: "detachable magazine",
  sg_cap5: "fixed magazine over 5 rounds", sg_cap6: "fixed magazine over 6 rounds", sg_cap7: "fixed magazine over 7 rounds", sg_cap15: "fixed magazine over 15 rounds" };
// gsxFeatures post-step for shotguns. The base engine sets s_pistolGrip and s_foldTele only for a stock it counts (not
// a stand-in on an unchanged factory build); a thumbhole stock comes in as a pistol grip there, so it is split out here.
function gsxSgFeat(def, build, X) {
  var f = X.f;
  if (f.s_pistolGrip || f.s_foldTele) {
    var so = gsxOpt(def, build, "stock"), ss = so && so.p ? so.p.style : "";
    if (ss === "thumbhole") f.sg_th = true; else if (f.s_pistolGrip) f.sg_pg = true;
    if (f.s_foldTele) { if (typeof GSX_FOLD_STYLE !== "undefined" && GSX_FOLD_STYLE[ss]) f.sg_fold = true; else f.sg_tele = true; }
  }
  if (f.s_protrudingGrip) f.sg_vg = true;
  if (f.s_detachable || X.detachable) f.sg_det = true;
  var n = X.tubeRounds;
  if (n) [5, 6, 7, 15].forEach(function (c) { if (n > c) f["sg_cap" + c] = true; });
}
function gsxSgOut(R, X) { return !!(R.upTo && X.tubeRounds && X.tubeRounds <= R.upTo && !X.f.sg_det); }
// what a semi-automatic shotgun meets in a state: { R, found: [keys], half: { have, need }, one: [keys], out }
function gsxSgCheck(code, X) {
  var R = GSX_SG_AW[code], f = X && X.f;
  if (!R || !f || X.type !== "shotgun.semi" || !X.semi) return null;
  var has = function (k) { return !!f[k]; }, r = { R: R, found: [], half: null, one: null, out: gsxSgOut(R, X) };
  (R.any || []).forEach(function (k) { if (has(k)) r.found.push(k); });
  if (R.cap && has("sg_cap" + R.cap)) r.found.push("sg_cap" + R.cap);
  if (R.pair) {
    var a = R.pair[0].filter(has), b = R.pair[1].filter(has);
    if (a.length && b.length) r.found = r.found.concat(a, b);
    else if (a.length || b.length) r.half = a.length ? { have: a, need: R.pair[1] } : { have: b, need: R.pair[0] };
  }
  if (R.two) {
    var g = R.two.map(function (grp) { return grp.filter(has); }).filter(function (x) { return x.length; });
    if (g.length >= 2) g.forEach(function (x) { r.found = r.found.concat(x); }); else if (g.length === 1) r.one = g[0];
  }
  return r;
}
// the features a state counts on this shotgun (for the flags on the home page's buttons)
function gsxSgKeys(code, X) {
  var R = GSX_SG_AW[code];
  if (!R || !X || !X.f || gsxSgOut(R, X)) return [];
  var ks = (R.any || []).slice();
  if (R.cap) ks.push("sg_cap" + R.cap);
  (R.pair || []).concat(R.two || []).forEach(function (g) { ks = ks.concat(g); });
  return ks;
}
function gsxSgWords(ks, X) {
  var w = ks.map(function (k) { var t = "a " + (GSX_SG_LABEL[k] || k); return /^sg_cap/.test(k) && X.tubeRounds ? t + " (its tube holds " + X.tubeRounds + ")" : t; });
  return w.length > 1 ? w.slice(0, -1).join(", ") + " and " + w[w.length - 1] : w[0] || "";
}
// The base engine's assault-weapon line read "This build has threaded barrel." (hooks.py): each listed feature now
// gets its article, "This build has a threaded barrel and a pistol grip."; a semicolon parts labels with commas inside.
function gsxLawWords(labels) {
  var w = (labels || []).map(function (l) { return (/^[aeiou]/i.test(l) ? "an " : "a ") + l; });
  var sep = (labels || []).some(function (l) { return l.indexOf(",") >= 0; }) ? "; " : ", ";
  return w.length > 1 ? w.slice(0, -1).join(sep) + (sep === "; " ? "; and " : " and ") + w[w.length - 1] : w[0] || "";
}
// gsxEvalState post-step for semi-automatic shotguns: the state's own test in place of the base engine's
function gsxSgEval(code, X, ev) {
  var r = gsxSgCheck(code, X); if (!r) return false;
  var L = GSX_STATES[code], aw = L.aw || {}, R = r.R, soft = gsxLawSoft(aw.status);
  // a verdict the base engine made from its own list (on a first call, before gsxRfInit took that list out)
  ev.items = ev.items.filter(function (it) { return !/^Matches the assault-weapon (definition|sale ban)|^Has \d+ listed feature/.test(it.t || ""); });
  var law = R.d + " (Statute read " + gsxLawDate(GSX_SG_DAY) + ".)";
  var or = function (ks) { var w = ks.map(function (k) { return "a " + (GSX_SG_LABEL[k] || k); }); return w.length > 1 ? w.slice(0, -1).join(", ") + " or " + w[w.length - 1] : w[0]; };
  if (r.out) {
    if (r.found.length || r.one || r.half) ev.items.push({ level: "info", t: "Assault-weapon test does not apply (holds " + R.upTo + " rounds or fewer)", d: law, src: R.src, k: "awo" });
    return true;
  }
  if (r.found.length) {
    ev.items.push({ level: soft ? "info" : "bad", t: (aw.kind === "sale" ? "Matches the assault-weapon sale ban" : "Matches the assault-weapon definition") + (soft ? " (law currently " + aw.status + ")" : ""),
      d: "This build has " + gsxSgWords(r.found, X) + ". " + law, src: R.src });
  } else if (r.half) {
    ev.items.push({ level: soft ? "info" : "warn", t: "Has 1 listed feature (test needs 2 together)", d: "This build has " + gsxSgWords(r.half.have, X) + ". Adding " + or(r.half.need) + " would meet the definition. " + law, src: R.src });
  } else if (r.one) {
    ev.items.push({ level: soft ? "info" : "warn", t: "Has 1 listed feature (test needs 2)", d: "This build has " + gsxSgWords(r.one, X) + ". Adding one more listed feature would meet the definition. " + law, src: R.src });
  }
  return true;
}

// ---------- the two triggers, in the AR-15's trigger slot (prices and shipping rules read on the makers' own pages)
gsxBuildCopy("ar15", "trigger", "tr-milspec", "fx-tr-frt15l3", { brand: "Rare Breed Triggers", name: "FRT-15L3 (MIL) forced reset trigger", price: 450,
  blurb: "Forced reset trigger: after each shot the bolt carrier pushes the trigger forward to reset it, for much faster follow-up shots, still one shot per pull. Rare Breed says it needs a full-auto-compatible bolt carrier group, and it does not ship to 13 states and DC.",
  p: { gsxTrig: "frt" } });
gsxBuildPrice("fx-tr-frt15l3", 450, "msrp", "Rare Breed Triggers", "https://rarebreedtriggers.com/product/frt-15l3-mil/", "Rare Breed Triggers FRT-15L3 (MIL), FRT-15L3-MIL: trigger, two hammer and trigger pins, 3-position selector");
gsxBuildCopy("ar15", "trigger", "tr-milspec", "fx-tr-binary-ess", { brand: "Franklin Armory", name: "Binary AR-Essential trigger", price: 299.99,
  blurb: "Binary trigger: in its third selector position it fires one shot when pulled and one when released. Franklin Armory does not sell it to civilians in 15 states and DC.",
  p: { gsxTrig: "binary" } });
gsxBuildPrice("fx-tr-binary-ess", 299.99, "msrp", "Franklin Armory", "https://franklinarmory.com/shop/binary-triggers/binary-ar-essential/", "Franklin Armory BINARY AR-ESSENTIAL (00-50633-BLK)", "2026-10-18");
GSX_BUY["fx-tr-frt15l3"] = [["Rare Breed Triggers", "https://rarebreedtriggers.com/product/frt-15l3-mil/", 450]];
GSX_BUY["fx-tr-binary-ess"] = [["Franklin Armory", "https://franklinarmory.com/shop/binary-triggers/binary-ar-essential/", 299.99]];

// ---------- the law engine's additions (base app: gsxFeatures, gsxEvalState, GsxStateFacts; wired in hooks.py)
var gsxRfReady = false;
function gsxRfInit() {
  if (gsxRfReady) return;
  try {
    if (typeof GSX_LAW_SRC === "undefined" || !GSX_LAW_SRC) return;
    Object.keys(GSX_RF_SRC).forEach(function (k) { if (!GSX_LAW_SRC[k]) GSX_LAW_SRC[k] = GSX_RF_SRC[k]; });
    if (typeof GSX_FEATURE_LABEL !== "undefined" && GSX_FEATURE_LABEL) {
      GSX_FEATURE_LABEL.frt = GSX_FEATURE_LABEL.frt || "Forced reset trigger"; GSX_FEATURE_LABEL.binary = GSX_FEATURE_LABEL.binary || "Binary trigger";
      GSX_FEATURE_LABEL.fhThr = "flash suppressor, or a barrel threaded for one";
      Object.keys(GSX_SG_LABEL).forEach(function (k) { GSX_FEATURE_LABEL[k] = GSX_SG_LABEL[k]; });
    }
    if (typeof GSX_STATES !== "undefined" && GSX_STATES) {
      // shotguns follow each state's own test (gsxSgEval), so the base engine's one-feature lists come out
      Object.keys(GSX_SG_AW).forEach(function (c) { var a = GSX_STATES[c] && GSX_STATES[c].aw; if (a) { delete a.shotgun; delete a.shotgunFixedMax; } });
      // Rhode Island's 2025 law bans making, selling, transferring and buying assault weapons from July 1, 2026, not owning
      // them (11-47.2-2; read 2026-12-21)
      // New Jersey's rifle test is the Attorney General's: 2 features, where a flash suppressor and a barrel threaded
      // for one are the same feature; and a fixed magazine over 10 rounds since P.L.2018 c.39 (read 2026-12-21)
      var nj = GSX_STATES.NJ && GSX_STATES.NJ.aw;
      if (nj && nj.test === 1) {
        nj.test = 2; nj.rifle = ["foldTele", "pistolGrip", "bayonet", "fhThr", "grenade"]; nj.rifleFixedMax = 10;
        nj.named = "Named models, and rifles 'substantially identical' to them: under the Attorney General's guidelines, a semi-automatic rifle that takes a detachable magazine and has 2 of these: a folding or telescoping stock, a pistol grip that protrudes conspicuously beneath the action, a bayonet mount, a flash suppressor or a barrel threaded for one, a grenade launcher. A semi-automatic rifle with a fixed magazine over 10 rounds is one too. The Third Circuit's July 2026 ruling against the rifle ban is stayed, so the ban is still enforced.";
        nj.src = (nj.src || []).concat(["njAgSi", "njPl18"]);
      }
      var ri = GSX_STATES.RI && GSX_STATES.RI.aw;
      if (ri && ri.kind === "ban") {
        ri.kind = "sale";
        ri.named = "From July 1, 2026 no one may make, sell, offer to sell, transfer or buy an assault weapon ('prohibited firearm' in 11-47.2). Owning one is not banned: an owner may keep it, and sell it only to a licensed dealer or to someone out of state who may lawfully own it. .22 rimfire tubular-magazine rifles are excluded.";
        ri.src = (ri.src || []).concat(["sgRiSale", "sgRiGov"]);
      }
    }
    gsxRfReady = true;
  } catch (e) {}
}
function gsxRfRow(code) {
  var r = GSX_RF[code] || ["none", "", [], "none", "", []];
  return { frt: r[0], fn: r[1], fs: r[2], bin: r[3], bn: r[4], bs: r[5] };
}
function gsxRfWord(st) { return st === "banned" ? "Banned" : st === "restricted" ? "Restricted" : "No state ban"; }
function gsxRfLvl(st) { return st === "banned" ? "bad" : st === "restricted" ? "warn" : "ok"; }
// gsxFeatures post-step: a semi-automatic rimfire rifle's threaded barrel, then a forced reset or binary trigger on the build
function gsxRfFeat(def, build, X) {
  if (!X || !X.f || !def || !build) return X;
  gsxRfInit();
  if (X.shotgun) gsxSgFeat(def, build, X);
  gsxRimThr(def, build, X);
  gsxRvSa(def, build, X);
  if (X.isRifle && (X.f.flashHider || X.f.threaded)) X.f.fhThr = true; // one feature in New Jersey's rifle test
  var t = gsxOpt(def, build, "trigger"), k = t && t.p && t.p.gsxTrig;
  if (!k && t) { var n = ((t.name || "") + " " + t.id).toLowerCase(); k = /forced[- ]reset|\bfrt\b/.test(n) ? "frt" : /\bbinary\b/.test(n) ? "binary" : null; }
  if (k === "frt") X.f.frt = true;
  if (k === "binary") X.f.binary = true;
  return X;
}
// gsxEvalState post-step: the state's own test for semi-automatic shotguns, then the trigger rules
// The base engine's suppressor and short-barreled rifle lines cite the state's whole source list, Giffords' magazine and
// assault-weapon tables first. Each now cites the legality matrix its status comes from (rcSupp, rcSbr).
function gsxNfaSrc(code, ev) {
  var all = (GSX_STATES[code] && GSX_STATES[code].src) || [];
  (ev.items || []).forEach(function (it) {
    var k = /^Suppressor:/.test(it.t || "") ? "rcSupp" : /^Short-barreled rifle/.test(it.t || "") ? "rcSbr" : null;
    var same = Array.isArray(it.src) && it.src.length === all.length && it.src.every(function (x, i) { return x === all[i]; });
    if (k && same && all.indexOf(k) >= 0) it.src = [k];
  });
}
function gsxRfEval(code, X, ev) {
  gsxRfInit();
  if (!ev || !X || !X.f || typeof GSX_STATES === "undefined" || !GSX_STATES[code]) return ev;
  gsxNfaSrc(code, ev);
  var sg = gsxSgEval(code, X, ev);
  if (gsxCoRim(code, X, ev)) sg = true;
  if (gsxCaSa(code, X, ev)) sg = true;
  if (!(X.f.frt || X.f.binary)) {
    if (sg) ev.level = ev.items.some(function (i) { return i.level === "bad"; }) ? "bad" : ev.items.some(function (i) { return i.level === "warn"; }) ? "warn" : "ok";
    return ev;
  }
  var R = gsxRfRow(code);
  var add = function (st, note, src, name, k) {
    if (st === "none") { ev.items.push({ level: "info", t: name + ": no state ban found", d: note || "No law on file in this state names it. Federal law treats it as a lawful trigger.", src: src || [], k: k }); return; }
    ev.items.push({ level: st === "banned" ? "bad" : "warn", t: name + (st === "banned" ? ": banned in this state" : ": restricted in this state"), d: note, src: src, k: k });
  };
  if (X.f.frt) add(R.frt, R.fn, R.fs, "Forced reset trigger", "frt");
  if (X.f.binary) add(R.bin, R.bn, R.bs, "Binary trigger", "bin");
  ev.level = ev.items.some(function (i) { return i.level === "bad"; }) ? "bad" : ev.items.some(function (i) { return i.level === "warn"; }) ? "warn" : "ok";
  return ev;
}
// The base test counts a threaded barrel only on AR, AK, carbine and bullpup types. New York (Penal Law 265.00(22)(a)(vi):
// "threaded barrel designed to accommodate a flash suppressor, muzzle break, or muzzle compensator"), Rhode Island (H 5436
// Sub A, (iv): "A threaded barrel", read 2026-12-21) and New Jersey's two-feature guideline name it for any semi-automatic
// rifle that takes a detachable magazine, and the only rimfire guns they leave out are tube-fed .22s. So a semi-automatic
// rimfire rifle's threaded barrel counts too, and so does a classic semi-automatic's (the M1A's 16.25" barrel threaded
// 5/8x24, a threaded Mini Thirty). States whose feature test says centerfire (California, Washington: RCW
// 9.41.010(2)(a)(iv) "semiautomatic, center fire rifle", read 2026-12-21) still skip rimfire guns. A stand-in barrel on an
// unchanged factory build counts only when the maker's listing says the barrel is threaded, as in the base test.
// p.gsxLawThreaded: a barrel threaded at the muzzle for its own device but not to a common pitch, which the fit rules and
// the drawing treat as unthreaded (the SOCOM 16: Springfield's blog says its muzzle threads are not 5/8x24).
function gsxRimThr(def, build, X) {
  if ((X.type !== "rifle.rimfire" && X.type !== "rifle.classic") || !X.semi || X.f.threaded) return;
  var b = gsxOpt(def, build, "barrel"), p = (b && b.p) || {};
  if (!b || (!p.gsxLawThreaded && (p.threaded === false || !(p.threaded === true || (b.tags || []).indexOf("threaded") >= 0)))) return;
  var si = null;
  try { si = gsxStock(def, build); } catch (e) {}
  var stand = !!(si && si.standIn.barrel && build.picks && build.picks.barrel === si.stock.picks.barrel);
  if (stand && ((X.fa && X.fa.regulatory) || []).indexOf("barrel.threaded") < 0) return;
  X.f.threaded = true;
}
// Colorado's purchase step for semi-automatics (SB25-003; the base engine's "Extra purchase step") leaves out "a firearm
// designed to accept, and capable of operating only with, .22 or lower caliber rimfire ammunition, unless the firearm
// has a separate upper and lower receiver" (C.R.S. 18-12-116(1)(d)(II)(A), the signed act, read 2026-12-21). An
// AR-pattern .22 (the S&W M&P15-22) has a separate upper and lower receiver, so it keeps the step. true when changed.
function gsxCoRim(code, X, ev) {
  if (code !== "CO" || !X || !X.rimfire || !ev || !ev.items) return false;
  var fa = X.fa || {}, nm = ((fa.brand || "") + " " + (fa.model || "") + " " + (fa.family || "")).toLowerCase();
  if (X.platform === "ar15" || /15-22|\bar-?(15|22)\b|\bm4-?22\b/.test(nm)) return false;
  var i = -1;
  ev.items.forEach(function (it, j) { if (i < 0 && /^Extra purchase step/.test(it.t || "")) i = j; });
  if (i < 0) return false;
  ev.items.splice(i, 1, { level: "info", t: "No extra purchase step for this .22", k: "co22",
    d: "Colorado's eligibility card and safety course (SB25-003) cover semi-automatic rifles that take a detachable magazine, but the act leaves out a firearm made to fire only .22 or smaller rimfire ammunition, unless it has a separate upper and lower receiver.", src: ["coSb3"] });
  return true;
}
// California's handgun roster (Penal Code 32000 and on) does not apply to "a single-action revolver that has at least a
// five-cartridge capacity with a barrel length of not less than three inches" that is also at least 7.5 inches long
// overall (Penal Code 32100(a), read 2026-12-21). gsxRvSa notes a revolver's action (the frame's class), shots, barrel
// and overall length (p.gsxOal on a factory barrel copy, from the maker's spec sheet). gsxCaSa then changes California's
// roster check for a single-action revolver: no check when all three tests pass, the check with the exemption named when
// the length is not on file, and the check with the reason when the barrel or the cylinder falls short. Double-action
// revolvers keep the check. true when changed.
function gsxRvSa(def, build, X) {
  if (!def || def.id !== "revolver") return;
  var fr = gsxOpt(def, build, "frame"), cy = gsxOpt(def, build, "cylinder"), b = gsxOpt(def, build, "barrel");
  var cp = (cy && cy.p) || {};
  X.rv = { sa: !!(fr && fr.p && fr.p.cls === "sa"), shots: cp.shots || cp.rounds || 0, bl: gsxLen(b), oal: (b && b.p && b.p.gsxOal) || null };
}
function gsxCaSa(code, X, ev) {
  if (code !== "CA" || !X || !X.rv || !X.rv.sa || !ev || !ev.items) return false;
  var i = -1;
  ev.items.forEach(function (it, j) { if (i < 0 && /^Handgun roster state/.test(it.t || "")) i = j; });
  if (i < 0) return false;
  var R = X.rv, ok5 = R.shots >= 5, ok3 = R.bl != null && R.bl >= 3, it = ev.items[i];
  var n = function (v) { return String(Math.round(v * 100) / 100); };
  var rule = "California's roster rules leave out a single-action revolver that holds at least five rounds, has a barrel of at least 3 inches and is at least 7.5 inches long overall (Penal Code 32100(a)).";
  var src = (it.src || []).concat(["caSa"]);
  if (ok5 && ok3 && R.oal != null && R.oal >= 7.5)
    ev.items.splice(i, 1, { level: "info", t: "The handgun roster does not apply to this single-action revolver", k: "casa", src: ["caSa"],
      d: rule + " This one holds " + R.shots + ", has a " + n(R.bl) + "\" barrel and is " + n(R.oal) + "\" long. Only the roster is left out; the state's other purchase rules still apply." });
  else if (ok5 && ok3)
    ev.items[i] = Object.assign({}, it, { src: src, d: (it.d || "") + " " + rule + " This one holds " + R.shots + " and has a " + n(R.bl) + "\" barrel; check its overall length." });
  else
    ev.items[i] = Object.assign({}, it, { src: src, d: (it.d || "") + " " + rule + " This one " + (ok3 ? "holds fewer than five rounds" : "has a barrel under 3 inches") + ", so it must be on the roster." });
  return true;
}
// two rows in a state's facts (GsxStateFacts' add(label, value, detail, sources))
function gsxRfFacts(code, add) {
  gsxRfInit();
  var R = gsxRfRow(code);
  add("Forced reset triggers (FRT)", gsxRfWord(R.frt), R.fn || "No state law on file names them.", R.fs.length ? R.fs : null);
  add("Binary triggers", gsxRfWord(R.bin), R.bn || "No state law on file names them.", R.bs.length ? R.bs : null);
  var S = GSX_SG_AW[code];
  if (S) add("Semi-automatic shotguns", S.v, S.d + " Statute read " + gsxLawDate(GSX_SG_DAY) + ".", S.src);
}
function gsxRfSrcKeys() { gsxRfInit(); return ["rfCovered", "rfRareBreed", "rfFranklin", "rfBump"]; }

// ---------- the chosen state: shared with the builder's "State laws" (gsxStore lawState) and kept on this device
var gsxLawSub = false;
function gsxLawSaved() { try { var c = window.localStorage.getItem(GSX_LAW_KEY); return c && GSX_STATES[c] ? c : null; } catch (e) { return null; } }
function gsxLawSet(c) {
  c = c && typeof GSX_STATES !== "undefined" && GSX_STATES[c] ? c : null;
  try { if (c) window.localStorage.setItem(GSX_LAW_KEY, c); else window.localStorage.removeItem(GSX_LAW_KEY); } catch (e) {}
  gsxStore().getState().setLawState(c);
}
function gsxLawUse() {
  var R = gsxR(), st = gsxStore(), code = st(function (s) { return s.lawState; });
  R.useEffect(function () {
    gsxRfInit();
    if (!st.getState().lawState) { var c = gsxLawSaved(); if (c) st.getState().setLawState(c); }
    // a state chosen anywhere (the builder's State laws, the all-states table) is kept too
    if (!gsxLawSub && typeof st.subscribe === "function") {
      gsxLawSub = true;
      st.subscribe(function (s, prev) {
        if (!prev || s.lawState === prev.lawState) return;
        try { if (s.lawState) window.localStorage.setItem(GSX_LAW_KEY, s.lawState); else window.localStorage.removeItem(GSX_LAW_KEY); } catch (e) {}
      });
    }
  }, []);
  return code && GSX_STATES[code] ? code : null;
}

// ---------- what a state's rules say about a build, and which part brings each rule in
function gsxLawKey(it) {
  if (it.k) return it.k;
  var t = it.t || "";
  if (/^Magazine over/.test(t)) return "mag";
  if (/assault-weapon (definition|sale ban)/.test(t)) return "aw";
  if (/listed feature/.test(t)) return "awf";
  if (/^Extra purchase step/.test(t)) return "awx";
  if (/^Suppressor/.test(t)) return "supp";
  if (/^Short-barreled rifle/.test(t)) return "sbr";
  if (/^Short-barreled shotgun/.test(t)) return "sbs";
  if (/Glock-pattern/.test(t)) return "conv";
  if (/roster/i.test(t)) return "roster";
  return null;
}
var GSX_LAW_RANK = { bad: 2, warn: 1 };
// info lines that say why a rule leaves this firearm out (Colorado's .22 rimfire carve-out, California's single-action
// revolver exemption): the home check lists them under its details
var GSX_LAW_WHY = { co22: 1, casa: 1 };
var GSX_LAW_ORDER = ["aw", "roster", "conv", "sbr", "sbs", "supp", "frt", "bin", "mag", "awf", "awx"];
// the rules a firearm brings with it (the rest belong to parts: suppressors, triggers)
var GSX_LAW_GUN = { aw: 1, roster: 1, conv: 1, sbr: 1, sbs: 1, mag: 1, awf: 1, awx: 1 };
function gsxLawIssues(code, def, build, oal) {
  var X = gsxFeatures(def, build), ev = gsxEvalState(code, X, oal == null ? null : oal), out = {};
  ev.items.forEach(function (it) {
    if (!GSX_LAW_RANK[it.level]) return;
    var k = gsxLawKey(it); if (!k) return;
    if (!out[k] || GSX_LAW_RANK[it.level] > GSX_LAW_RANK[out[k].level]) out[k] = it;
  });
  return { X: X, items: out, ev: ev };
}
// the state's assault-weapon features for this kind of firearm ([] when its test does not apply)
function gsxLawAwList(code, X) {
  var L = GSX_STATES[code], a = L && L.aw;
  if (!a || !X || !X.semi || (a.centerfire && X.rimfire)) return [];
  if (X.isRifle && a.rifle && a.kind !== "pistols") return a.rifle;
  if (X.handgun && a.pistol) return a.pistol;
  if (X.shotgun && X.type === "shotgun.semi") return GSX_SG_AW[code] ? gsxSgKeys(code, X) : a.shotgun || [];
  return [];
}
function gsxLawListed(list, f) {
  return list.filter(function (k) { return f[k] || (k === "foldTele" && f.folding); });
}
function gsxLawPhrase(code, k, it, X, part) {
  var n = GSX_STATES[code].n, bad = it.level === "bad";
  if (k === "supp") return "Suppressors are " + (bad ? "banned" : "restricted") + " in " + n;
  if (k === "sbr") return "Short-barreled rifles are " + (bad ? "banned" : "restricted") + " in " + n;
  if (k === "sbs") return "Short-barreled shotguns are " + (bad ? "banned" : "restricted") + " in " + n;
  if (k === "mag") { var m = /over (\d+)/.exec(it.t || ""); return "Over " + n + "'s " + (m ? m[1] + "-round " : "") + "magazine limit"; }
  if (k === "aw") {
    if (part) return "Makes it an assault weapon in " + n;
    if (/named in the state's list/.test(it.d || "")) return (X && X.platform === "ak" ? "AK" : "AR-15") + " rifles are banned by name in " + n;
    return "An assault weapon under " + n + " law";
  }
  if (k === "awf") return "Counts toward " + n + "'s assault-weapon test";
  if (k === "awx") return "Extra step to buy it in " + n;
  if (k === "conv") return n + "'s Glock-pattern pistol rule";
  if (k === "roster") return bad ? "Not on " + n + "'s handgun roster" : "Check " + n + "'s handgun roster";
  if (k === "frt") return "Forced reset triggers are " + (bad ? "banned" : "restricted") + " in " + n;
  if (k === "bin") return "Binary triggers are " + (bad ? "banned" : "restricted") + " in " + n;
  return it.t;
}
// One flag per choice among alternatives (the buttons of a row, or a part on and off): what this choice brings in
// that the others do not (a rule, or a listed assault-weapon feature). alts: [{ X, items }]; i: the choice.
function gsxLawFlag(code, alts, i) {
  var me = alts[i], found = [];
  var everywhere = function (k) { return alts.every(function (a) { return !!a.items[k]; }); };
  Object.keys(me.items).forEach(function (k) {
    if (everywhere(k)) return;
    var it = me.items[k];
    found.push({ level: it.level, t: gsxLawPhrase(code, k, it, me.X, true), k: k });
  });
  // a listed assault-weapon feature that this choice adds, even when the firearm already meets the definition
  var list = gsxLawAwList(code, me.X);
  if (list.length && !found.some(function (x) { return x.k === "aw"; })) {
    var mine = gsxLawListed(list, me.X.f).filter(function (k) { return !alts.every(function (a) { return gsxLawListed([k], a.X.f).length; }); });
    if (mine.length) {
      var label = (typeof GSX_FEATURE_LABEL !== "undefined" && GSX_FEATURE_LABEL[mine[0]]) || "feature";
      label = label.charAt(0).toUpperCase() + label.slice(1);
      // the named feature says what "counts toward the test" would, so that line goes
      found = found.filter(function (x) { return x.k !== "awf"; });
      found.push(me.items.aw ? { level: "bad", t: label + ": a listed assault-weapon feature in " + GSX_STATES[code].n, k: "awl" }
        : { level: "warn", t: label + ": counts toward " + GSX_STATES[code].n + "'s assault-weapon test", k: "awl" });
    }
  }
  if (!found.length) return null;
  found.sort(function (a, b) { return GSX_LAW_RANK[b.level] - GSX_LAW_RANK[a.level]; });
  return { level: found[0].level, t: found.map(function (x) { return x.t; }).slice(0, 2).join(". "), all: found };
}
// flags for the home page's quick buttons: { "<row key>:<chip id>": { level, t } }
function gsxQuickLaw(code, def, build, rows) {
  if (!code || !GSX_STATES[code] || !def || !build) return {};
  gsxRfInit();
  var out = {};
  (rows || []).forEach(function (r) {
    if (r.kind !== "pick" && r.kind !== "len") return;
    var alts = r.chips.map(function (c) {
      try { var b = c.on ? build : gsxQuickWith(build, r.slot, c.id); if (c.fix && !c.on) b = gsxQuickWith(b, c.fix[0], c.fix[1]); return gsxLawIssues(code, def, b); } catch (e) { return null; }
    });
    if (alts.some(function (a) { return !a; })) return;
    r.chips.forEach(function (c, i) { var F = gsxLawFlag(code, alts, i); if (F) out[r.key + ":" + c.id] = F; });
  });
  return out;
}
// flags for a popular build's cards: { "<slot>:<id>": flag, gun: flag } (a part against the build without it; the
// firearm by what is left with every add-on off)
function gsxPartFlags(code, def, build, f) {
  if (!code || !GSX_STATES[code] || !def || !build || !f) return {};
  gsxRfInit();
  var out = {}, now = gsxLawIssues(code, def, build), bare = build;
  f.parts.forEach(function (p) {
    if (p.core) return;
    try {
      var on = build.picks[p.slot] === p.id;
      var other = gsxLawIssues(code, def, gsxQuickWith(build, p.slot, on ? gsxFeatOff(f, p, def) : p.id));
      var F = on ? gsxLawFlag(code, [now, other], 0) : gsxLawFlag(code, [other, now], 0);
      if (F) out[p.slot + ":" + p.id] = F;
      if (on) bare = gsxQuickWith(bare, p.slot, gsxFeatOff(f, p, def));
    } catch (e) {}
  });
  try {
    // the firearm's own: the most serious first (an assault-weapon ban before a magazine limit), two at most
    var B = gsxLawIssues(code, def, bare), ks = Object.keys(B.items).filter(function (k) { return GSX_LAW_GUN[k]; }).sort(function (a, b) {
      return GSX_LAW_RANK[B.items[b].level] - GSX_LAW_RANK[B.items[a].level] || GSX_LAW_ORDER.indexOf(a) - GSX_LAW_ORDER.indexOf(b);
    });
    if (ks.length) out.gun = { level: B.items[ks[0]].level, t: ks.slice(0, 2).map(function (k) { return gsxLawPhrase(code, k, B.items[k], B.X, false); }).join(". ") };
  } catch (e) {}
  return out;
}

// ---------- the five rows of his layout, the tier and the five-step meter
function gsxLawSoft(st) { return !!st && /enjoin|not in effect|unconstitutional/.test(st); }
function gsxLawSoftWord(st) { return /enjoin/.test(st) ? "blocked" : /unconstitutional/.test(st) ? "struck down" : "not in effect"; }
function gsxLawRows(code) {
  gsxRfInit();
  var L = GSX_STATES[code], G = GSX_STATE_GEN[code] || {}, R = gsxRfRow(code), n = L.nfa || {}, rows = [];
  var a = L.aw, m = L.mag;
  rows.push(["Assault weapons", !a ? ["ok", "No ban"] : gsxLawSoft(a.status) ? ["warn", (a.kind === "sale" ? "Sale ban, " : "Ban, ") + gsxLawSoftWord(a.status)]
    : a.kind === "ban" ? ["bad", "Ban"] : a.kind === "sale" ? ["bad", "Sale ban"] : a.kind === "pistols" ? ["warn", "Pistols only"] : ["warn", "Extra step to buy"], gsxAwSummary(L)]);
  rows.push(["Magazines", !m ? ["ok", "No limit"] : gsxLawSoft(m.status) ? ["warn", m.max + " round limit, " + gsxLawSoftWord(m.status)]
    : ["bad", (m.longMax ? m.longMax + " round limit (" + m.max + " handguns)" : m.max + " round limit") + (m.handgunOnly ? " on handguns" : "")], gsxMagSummary(L)]);
  rows.push(["Suppressors", n.supp === "banned" ? ["bad", "Banned"] : n.supp === "restricted" ? ["warn", "Restricted"] : ["ok", "Legal"], n.note || ""]);
  rows.push(["FRTs", [gsxRfLvl(R.frt), gsxRfWord(R.frt)], R.fn]);
  rows.push(["Carry", G.c === "free" ? ["ok", "Permitless"] : G.c === "permit" ? ["warn", "Shall issue"] : ["info", "Check"], G.cd || ""]);
  return rows;
}
var GSX_LAW_TIER = { strict: ["Strict", "bad"], moderate: ["Moderate", "warn"], permissive: ["Permissive", "ok"] };
// how strict, 1 to 5: the state's tier sets the range (permissive 1, moderate 2-3, strict 4-5), its rules the step
function gsxLawScore(code) {
  var L = GSX_STATES[code], G = GSX_STATE_GEN[code] || {}, R = gsxRfRow(code), n = L.nfa || {}, s = 0;
  if (L.aw) s += gsxLawSoft(L.aw.status) ? 1 : L.aw.kind === "ban" || L.aw.kind === "sale" ? 3 : 1.5;
  if (L.mag) s += gsxLawSoft(L.mag.status) ? 0.5 : L.mag.max <= 10 || L.mag.longMax <= 10 ? 2 : 1.5;
  s += n.supp === "banned" ? 2 : n.supp === "restricted" ? 1 : 0;
  s += n.sbr === "banned" ? 1 : n.sbr === "restricted" ? 0.5 : 0;
  if (G.c === "permit") s += 1;
  if (G.p && !/^None/.test(G.p)) s += 1.5;
  if (G.u && !/^Not required/.test(G.u)) s += 1;
  if (G.w && !/^None/.test(G.w)) s += 0.5;
  if (G.r && /^Yes/.test(G.r)) s += 0.5;
  s += R.frt === "banned" ? 0.5 : R.frt === "restricted" ? 0.25 : 0;
  if (L.hg && L.hg.roster) s += 1;
  return s;
}
function gsxLawTier(code) {
  var L = GSX_STATES[code], T = GSX_LAW_TIER[L.tier] || GSX_LAW_TIER.moderate, s = gsxLawScore(code);
  var steps = L.tier === "strict" ? (s >= 13 ? 5 : 4) : L.tier === "moderate" ? (s >= 5.5 ? 3 : 2) : 1;
  return { word: T[0], lvl: T[1], steps: steps };
}
function gsxLawDate(iso) {
  var M = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  var p = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ""); return p ? M[+p[2] - 1] + " " + +p[3] + ", " + p[1] : iso;
}

// ---------- components
function GsxLawSelect(props) {
  var code = props.code;
  return gsxH("select", { className: "gsxl-select" + (props.big ? " big" : ""), "aria-label": props.label || "Your state", value: code || "", "data-testid": props.testid || null,
    onChange: function (e) { gsxLawSet(e.target.value || null); } },
    gsxH("option", { value: "" }, props.big ? "Choose your state" : "Your state"),
    GSX_STATE_ORDER.map(function (k) { return gsxH("option", { key: k, value: k }, GSX_STATES[k].n); }));
}
function GsxLawBadge(props) {
  var T = gsxLawTier(props.code);
  return gsxH("span", { className: "gsxl-badge " + T.lvl + (props.small ? " sm" : ""), "aria-hidden": "true" }, props.code);
}
function GsxLawMeter(props) {
  var T = gsxLawTier(props.code), dots = [];
  for (var i = 0; i < 5; i++) dots.push(gsxH("i", { key: i, className: i < T.steps ? "on" : "" }));
  return gsxH("span", { className: "gsxl-meter " + T.lvl, role: "img", "aria-label": T.word + ": " + T.steps + " of 5 for strictness" }, dots);
}
// the panel's line under the build total: the chosen state's verdict on this build, opened to show every rule
function GsxLawCheck(props) {
  var R = gsxR(), def = props.def, build = props.build, assembly = props.assembly, code = gsxLawUse();
  var _o = R.useState(false), open = _o[0], setOpen = _o[1];
  gsxLawsCss();
  var oal = R.useMemo(function () { try { var w = gsxWeights(def, build); return w ? gsxBalance(def, build, assembly, w).oal : null; } catch (e) { return null; } }, [def, build, assembly]);
  var ev = R.useMemo(function () { try { return code ? gsxEvalState(code, gsxFeatures(def, build), oal) : null; } catch (e) { gsxRErr("GsxLawCheck", e); return null; } }, [code, def, build, oal]);
  if (!code) return gsxH("div", { className: "gsxl-check none", "data-testid": "home-lawcheck" },
    gsxH("span", { className: "gsxl-ci" }, gsxIcon("info", 15)),
    gsxH("p", null, gsxH("b", null, "Check your state's laws."), " Parts that are banned or restricted there get a flag."),
    gsxH(GsxLawSelect, { code: null, label: "Your state, to check this build" }));
  var L = GSX_STATES[code], items = ev ? ev.items.filter(function (i) { return GSX_LAW_RANK[i.level]; }) : [];
  // a rule that would flag this kind of firearm but leaves this one out (GSX_LAW_WHY) is listed under the details too
  var why = ev ? ev.items.filter(function (i) { return i.level === "info" && GSX_LAW_WHY[i.k]; }) : [];
  var nb = items.filter(function (i) { return i.level === "bad"; }).length, lvl = nb ? "bad" : items.length ? "warn" : "ok";
  var head = !items.length ? "No flags for this build in " + L.n : (nb ? nb + (nb > 1 ? " rules" : " rule") + " this build breaks in " + L.n : items.length + (items.length > 1 ? " things" : " thing") + " to check in " + L.n);
  return gsxH("div", { className: "gsxl-check " + lvl, "data-testid": "home-lawcheck", "data-level": lvl },
    gsxH("div", { className: "gsxl-ch" },
      gsxH("span", { className: "gsxl-ci gsx-lvl-" + lvl }, gsxIcon(lvl === "ok" ? "ok" : lvl, 16)),
      gsxH("p", { className: "gsxl-cv" }, head),
      gsxH(GsxLawSelect, { code: code, label: "State to check this build in" })),
    items.length || why.length ? gsxH("button", { type: "button", className: "gsxl-more", "aria-expanded": open, onClick: function () { setOpen(!open); } }, open ? "Hide the details" : "Why, and the law behind it", gsxH("span", { "aria-hidden": "true" }, open ? "▴" : "▾")) : null,
    open && (items.length || why.length) ? gsxH("div", { className: "gsxl-items" }, gsxH(GsxLawItems, { items: items.concat(why) }),
      gsxH("p", { className: "gsxl-fine" }, "Checked " + gsxLawDate(GSX_LAW_VERIFIED) + " (trigger rules " + gsxLawDate(GSX_RF_DAY) + ", shotgun rules " + gsxLawDate(GSX_SG_DAY) + "). Not legal advice; the dealer makes the final call.")) : null);
}
// a state's whole summary, in a dialog
function GsxLawModal(props) {
  var R = gsxR(), code = props.code, L = GSX_STATES[code], closeRef = R.useRef(null);
  R.useEffect(function () {
    var f = function (e) { if (e.key === "Escape") props.onClose(); };
    window.addEventListener("keydown", f);
    try { closeRef.current && closeRef.current.focus(); } catch (e) {}
    return function () { window.removeEventListener("keydown", f); };
  }, [code]);
  gsxRfInit();
  return gsxH("div", { className: "gsx-modal gsxl-modal", role: "dialog", "aria-modal": "true", "aria-label": L.n + " gun laws", onClick: function (e) { if (e.target === e.currentTarget) props.onClose(); } },
    gsxH("div", { className: "gsx-dlg gsxl-dlg" },
      gsxH("div", { className: "gsx-hd" },
        gsxH(GsxLawBadge, { code: code, small: true }),
        gsxH("h2", null, L.n + " gun laws"),
        props.mine ? null : gsxH("button", { type: "button", className: "gsx-btn", onClick: function () { gsxLawSet(code); props.onClose(); } }, "Make this my state"),
        gsxH("button", { type: "button", ref: closeRef, className: "gsx-btn ghost", "aria-label": "Close", onClick: props.onClose }, gsxIcon("x", 18))),
      gsxH("div", { className: "gsx-body gsxl-mbody" },
        gsxH("p", { className: "gsx-d", style: { marginBottom: "10px" } }, "Every rule on file for " + L.n + ", with its source. State rules checked " + gsxLawDate(GSX_LAW_VERIFIED) + "; trigger rules " + gsxLawDate(GSX_RF_DAY) + "; shotgun rules " + gsxLawDate(GSX_SG_DAY) + "."),
        gsxH(GsxStateFacts, { L: L, code: code }),
        gsxH("div", { className: "gsx-card", style: { marginTop: "10px", padding: "10px 12px" } },
          gsxH("p", { className: "gsx-k" }, "Federal law"),
          gsxH("p", { className: "gsx-d" }, "Federally, forced reset triggers for the AR-15 are lawful to own since the 2025 settlement between the Justice Department and Rare Breed; binary triggers are too. Machine guns made after May 19, 1986 stay banned for civilians."),
          gsxSrcList(GSX_LAW_SRC, ["rfRareBreedFaq", "rfCovered"])),
        gsxH("p", { className: "gsxl-fine", style: { marginTop: "12px" } }, "A guide, not legal advice. Laws change and courts block and reinstate them often. Check your state statute before you buy; the dealer who transfers the firearm makes the final call."))));
}
// "Gun laws near you": the visitor's state, its five rows and its neighbours, in the layout of Dominic's reference
function GsxLawsNear(props) {
  var R = gsxR(), code = gsxLawUse();
  var _m = R.useState(null), modal = _m[0], setModal = _m[1];
  gsxLawsCss(); gsxRfInit();
  var L = code ? GSX_STATES[code] : null, T = code ? gsxLawTier(code) : null;
  var near = code ? (GSX_NEIGHBORS[code] || "").split(" ").filter(function (k) { return GSX_STATES[k]; }) : [];
  var reviewed = "What you can build and carry, state by state. Reviewed " + gsxLawDate(GSX_LAW_VERIFIED) + "; trigger rules " + gsxLawDate(GSX_RF_DAY) + "; shotgun rules " + gsxLawDate(GSX_SG_DAY) + ".";
  return gsxH("section", { id: "laws", className: "gsxh-sec gsxl", "aria-labelledby": "gsxl-h", "data-testid": "home-laws" },
    gsxH("div", { className: "gsxl-top" },
      gsxH("div", null, gsxH("h2", { id: "gsxl-h", className: "gsxh-sec-t" }, "Gun laws near you"), gsxH("p", { className: "gsxh-sec-s" }, reviewed)),
      gsxH("button", { type: "button", className: "gsxl-all", onClick: function () { gsxStore().getState().open("states"); } }, "All 50 states", gsxH("span", { "aria-hidden": "true" }, "→"))),
    gsxH("div", { className: "gsxl-card" + (L ? "" : " empty") },
      gsxH("div", { className: "gsxl-me" },
        L ? gsxH(GsxLawBadge, { code: code }) : gsxH("span", { className: "gsxl-badge none", "aria-hidden": "true" }, "?"),
        gsxH("div", { className: "gsxl-who" },
          gsxH("p", { className: "gsxl-k" }, "Your state"),
          gsxH(GsxLawSelect, { code: code, big: true, testid: "home-law-state" }),
          L ? gsxH("p", { className: "gsxl-tier gsx-lvl-" + T.lvl }, T.word) : gsxH("p", { className: "gsxl-hint" }, "Kept on this device only.")),
        L ? gsxH("div", { className: "gsxl-btns" },
          gsxH("button", { type: "button", className: "gsxh-btn pri", onClick: function () { setModal(code); } }, L.n + " gun laws"),
          gsxH("button", { type: "button", className: "gsxh-btn", onClick: function () { if (props.onPlan) props.onPlan(); } }, "Plan a legal build")) : null),
      L ? gsxH("ul", { className: "gsxl-rows" }, gsxLawRows(code).map(function (r) {
        return gsxH("li", { key: r[0], className: "gsxl-row", title: r[2] || "" },
          gsxH("span", { className: "gsxl-dot " + r[1][0], "aria-hidden": "true" }),
          gsxH("span", { className: "gsxl-rl" }, r[0]),
          gsxH("span", { className: "gsxl-rv gsx-lvl-" + r[1][0] }, r[1][1]));
      }))
        : gsxH("div", { className: "gsxl-pick" },
          gsxH("p", { className: "gsxl-pt" }, "Choose your state to see:"),
          gsxH("ul", null, ["Its rules on assault weapons, magazines, suppressors, forced reset triggers and carry", "Which parts of the build on screen are banned or restricted there, flagged on the parts", "The states around it, to compare"].map(function (t) { return gsxH("li", { key: t }, gsxIcon("ok", 13), t); })))),
    near.length ? gsxH("div", { className: "gsxl-near" },
      gsxH("h3", { className: "gsxl-nh" }, "States around you"),
      gsxH("div", { className: "gsxl-ncards" }, near.map(function (k) {
        var t = gsxLawTier(k);
        return gsxH("button", { key: k, type: "button", className: "gsxl-ncard", onClick: function () { setModal(k); }, "aria-label": GSX_STATES[k].n + ", " + t.word + ". Open its gun laws" },
          gsxH(GsxLawBadge, { code: k, small: true }),
          gsxH("span", { className: "gsxl-nn" }, GSX_STATES[k].n),
          gsxH("span", { className: "gsxl-nt gsx-lvl-" + t.lvl }, t.word),
          gsxH(GsxLawMeter, { code: k }));
      }))) : code ? gsxH("p", { className: "gsxh-sec-s", style: { marginTop: "14px" } }, L.n + " borders no other state.") : null,
    gsxH("p", { className: "gsxl-foot" }, gsxIcon("info", 13), "Not legal advice. Check your state statute before you buy; the dealer who transfers the firearm makes the final call."),
    modal ? gsxH(GsxLawModal, { code: modal, mine: modal === code, onClose: function () { setModal(null); } }) : null);
}

// ---------- look
var GSX_LAWS_CSS = [
  ".gsxl{scroll-margin-top:84px}",
  ".gsxl-top{display:flex;align-items:flex-end;justify-content:space-between;gap:16px}",
  ".gsxl-all{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 4px;border:0;background:none;color:var(--color-accent);font:600 15px/1 var(--font-display);letter-spacing:.02em;cursor:pointer;white-space:nowrap}",
  ".gsxl-all:hover{text-decoration:underline}",
  ".gsxl-card{margin-top:16px;display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);border:1px solid var(--color-ink-600);border-radius:12px;background:linear-gradient(180deg,var(--color-ink-900),var(--color-ink-950));overflow:hidden}",
  ".gsxl-me{display:grid;grid-template-columns:auto minmax(0,1fr);gap:16px 18px;align-items:center;align-content:center;padding:24px;border-right:1px solid var(--color-ink-700)}",
  ".gsxl-badge{display:grid;place-items:center;width:86px;height:86px;border-radius:18px;font:700 30px/1 var(--font-display);letter-spacing:.04em;border:1px solid}",
  ".gsxl-badge.sm{width:38px;height:38px;border-radius:9px;font-size:14px}",
  ".gsxl-badge.bad{color:#ff8a8a;border-color:rgba(255,107,107,.55);background:rgba(255,107,107,.12)}",
  ".gsxl-badge.warn{color:#f7c766;border-color:rgba(245,185,66,.5);background:rgba(245,185,66,.1)}",
  ".gsxl-badge.ok{color:#5be3a7;border-color:rgba(61,220,151,.5);background:rgba(61,220,151,.1)}",
  ".gsxl-badge.none{color:var(--color-fog-400);border-color:var(--color-ink-500);background:var(--color-ink-850)}",
  ".gsxl-who{min-width:0}",
  ".gsxl-k{font:500 11px/1.2 var(--font-mono);letter-spacing:.14em;text-transform:uppercase;color:var(--color-fog-400)}",
  ".gsxl-select{max-width:100%;min-height:40px;margin-top:6px;padding:4px 30px 4px 10px;border:1px solid var(--color-ink-500);border-radius:8px;background:var(--color-ink-950) url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8'%3E%3Cpath d='M1 1l5 5 5-5' fill='none' stroke='%238a97a8' stroke-width='1.6'/%3E%3C/svg%3E\") no-repeat right 10px center;color:var(--color-fog-50);font:500 14px/1.2 var(--font-sans);-webkit-appearance:none;appearance:none;cursor:pointer}",
  ".gsxl-select:hover{border-color:var(--color-fog-500)}",
  ".gsxl-select.big{min-height:48px;font:600 26px/1.1 var(--font-display);padding:2px 36px 2px 10px;margin-left:-10px;border-color:transparent;background-color:transparent}",
  ".gsxl-select.big:hover,.gsxl-select.big:focus-visible{border-color:var(--color-ink-500);background-color:var(--color-ink-950)}",
  ".gsxl-select option{background:var(--color-ink-900);color:var(--color-fog-50);font:400 14px var(--font-sans)}",
  ".gsxl-tier{margin-top:4px;font:600 15px/1.2 var(--font-display);letter-spacing:.03em}",
  ".gsxl-hint{margin-top:4px;font-size:12.5px;color:var(--color-fog-500)}",
  ".gsxl-btns{grid-column:1/-1;display:grid;grid-template-columns:1fr 1fr;gap:10px}",
  ".gsxl-btns .gsxh-btn.pri{min-height:46px;font-size:15px}",
  ".gsxl-rows{display:flex;flex-direction:column;justify-content:center;padding:10px 24px}",
  ".gsxl-row{display:grid;grid-template-columns:14px minmax(0,1fr) auto;gap:12px;align-items:center;min-height:54px;border-bottom:1px solid var(--color-ink-700)}",
  ".gsxl-row:last-child{border-bottom:0}",
  ".gsxl-dot{width:9px;height:9px;border-radius:50%;background:var(--color-fog-500)}",
  ".gsxl-dot.bad{background:#ff6b6b;box-shadow:0 0 8px rgba(255,107,107,.6)}.gsxl-dot.warn{background:#f5b942;box-shadow:0 0 8px rgba(245,185,66,.5)}.gsxl-dot.ok{background:#3ddc97;box-shadow:0 0 8px rgba(61,220,151,.5)}",
  ".gsxl-rl{font-size:15.5px;color:var(--color-fog-100)}",
  ".gsxl-rv{font:600 15px/1.2 var(--font-display);letter-spacing:.02em;text-align:right}",
  ".gsxl-pick{padding:24px}",
  ".gsxl-pt{font:600 16px/1.3 var(--font-display);color:var(--color-fog-50)}",
  ".gsxl-pick ul{margin-top:10px;display:flex;flex-direction:column;gap:9px}",
  ".gsxl-pick li{display:flex;gap:9px;align-items:flex-start;font-size:14.5px;line-height:1.45;color:var(--color-fog-300)}",
  ".gsxl-pick li svg{margin-top:3px;color:var(--color-ok)}",
  ".gsxl-near{margin-top:22px}",
  ".gsxl-nh{font:600 18px/1.2 var(--font-display);color:var(--color-fog-50)}",
  ".gsxl-ncards{margin-top:10px;display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:10px}",
  ".gsxl-ncard{display:grid;grid-template-columns:auto minmax(0,1fr);grid-template-rows:auto auto auto;column-gap:12px;row-gap:3px;align-items:center;padding:14px;border:1px solid var(--color-ink-600);border-radius:10px;background:var(--color-ink-900);color:inherit;text-align:left;cursor:pointer;transition:border-color .15s,transform .15s}",
  ".gsxl-ncard:hover{border-color:var(--color-fog-500);transform:translateY(-1px)}",
  ".gsxl-ncard .gsxl-badge{grid-row:1/3}",
  ".gsxl-nn{font:600 15px/1.2 var(--font-display);color:var(--color-fog-50);min-width:0;overflow-wrap:anywhere}",
  ".gsxl-nt{font-size:13px;font-weight:600}",
  ".gsxl-meter{grid-column:1/-1;display:grid;grid-template-columns:repeat(5,1fr);gap:4px;margin-top:8px}",
  ".gsxl-meter i{height:4px;border-radius:2px;background:var(--color-ink-600)}",
  ".gsxl-meter.bad i.on{background:#ff6b6b}.gsxl-meter.warn i.on{background:#f5b942}.gsxl-meter.ok i.on{background:#3ddc97}",
  ".gsxl-foot{margin-top:16px;display:flex;gap:7px;align-items:center;font-size:13px;color:var(--color-fog-400)}",
  ".gsxl-check{margin-top:12px;border:1px solid var(--color-ink-600);border-radius:9px;background:var(--color-ink-950);padding:10px 12px}",
  ".gsxl-check.bad{border-color:rgba(255,107,107,.5);background:rgba(255,107,107,.06)}",
  ".gsxl-check.warn{border-color:rgba(245,185,66,.45);background:rgba(245,185,66,.05)}",
  ".gsxl-check.ok{border-color:rgba(61,220,151,.4)}",
  ".gsxl-check.none{display:grid;grid-template-columns:auto minmax(0,1fr);gap:4px 9px;align-items:start}",
  ".gsxl-check.none p{font-size:13px;line-height:1.45;color:var(--color-fog-300)}.gsxl-check.none p b{color:var(--color-fog-50)}",
  ".gsxl-check.none .gsxl-select{grid-column:2;margin-top:2px;width:100%}",
  ".gsxl-ch{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:9px;align-items:center}",
  ".gsxl-ci{display:grid;place-items:center;color:var(--color-fog-400)}",
  ".gsxl-cv{font:600 14px/1.3 var(--font-display);color:var(--color-fog-50)}",
  ".gsxl-ch .gsxl-select{margin-top:0;min-height:36px;max-width:150px;font-size:13px}",
  ".gsxl-more{margin-top:6px;display:flex;align-items:center;justify-content:space-between;width:100%;min-height:36px;padding:0 2px;border:0;background:none;color:var(--color-fog-300);font-size:13px;cursor:pointer}",
  ".gsxl-more:hover{color:var(--color-fog-50)}",
  ".gsxl-items{margin-top:4px}",
  ".gsxl-fine{margin-top:8px;font-size:11.5px;line-height:1.45;color:var(--color-fog-500)}",
  ".gsx-dlg.gsxl-dlg{width:min(760px,100vw);height:auto;max-height:min(880px,100dvh)}",
  ".gsx-dlg.gsxl-dlg .gsx-hd h2{text-transform:none;letter-spacing:.01em;font-size:18px}",
  ".gsxl-mbody{padding:14px}",
  // the law flags on the quick buttons and on the part cards
  ".gsxq-chip.law-bad{border-color:rgba(255,107,107,.6)}.gsxq-chip.law-warn{border-color:rgba(245,185,66,.55)}",
  ".gsxq-flag{position:absolute;top:-4px;right:-4px;width:12px;height:12px;border-radius:50%;border:2px solid var(--color-ink-900)}",
  ".gsxq-chip.law-bad .gsxq-flag{background:#ff6b6b}.gsxq-chip.law-warn .gsxq-flag{background:#f5b942}",
  ".gsxq-law{display:flex;gap:6px;align-items:flex-start;margin-top:6px;font-size:12.5px;line-height:1.4}",
  ".gsxq-law svg{margin-top:1px}",
  ".gsxh-chip.law-bad{border-color:rgba(255,107,107,.55);color:#ff8a8a;background:rgba(255,107,107,.07)}",
  ".gsxh-chip.law-warn{border-color:rgba(245,185,66,.5);color:var(--color-warn);background:rgba(245,185,66,.06)}",
  "@media (max-width:1023px){.gsxl-card{grid-template-columns:minmax(0,1fr)}.gsxl-me{border-right:0;border-bottom:1px solid var(--color-ink-700)}}",
  "@media (max-width:767px){.gsxl-top{flex-direction:column;align-items:flex-start;gap:4px}.gsxl-me{padding:18px;gap:14px}.gsxl-badge{width:64px;height:64px;font-size:22px;border-radius:14px}" +
    ".gsxl-select.big{font-size:22px}.gsxl-btns{grid-template-columns:minmax(0,1fr)}.gsxl-rows{padding:4px 18px}.gsxl-row{min-height:50px}.gsxl-rl{font-size:14.5px}.gsxl-rv{font-size:14px}" +
    ".gsxl-ncards{grid-template-columns:repeat(2,minmax(0,1fr))}.gsxl-ncard{padding:12px}.gsxl-ch{grid-template-columns:auto minmax(0,1fr)}.gsxl-ch .gsxl-select{grid-column:1/-1;max-width:none;width:100%}}"
].join("\n");
function gsxLawsCss() {
  if (typeof document === "undefined" || document.getElementById("gsxl-style")) return;
  var s = document.createElement("style"); s.id = "gsxl-style"; s.textContent = GSX_LAWS_CSS; document.head.appendChild(s);
}
