/**
 * State firearm laws for all 50 states and DC, checked 2026-11-30 against the
 * sources listed in LAW_SOURCES. Facts only, each with its source: where a
 * source did not state something, it is left out. Courts block and reinstate
 * these laws often, so every entry carries the status it had when checked.
 *
 * Used by the build summary (catalog/laws.ts) to flag what in a build a
 * state's rules cover. It is a guide, not legal advice, and the app never
 * says a build is legal: the dealer who transfers the firearm decides.
 */

/** A page a fact was read from: t is the title shown, u the address. */
export interface LawSource {
  t: string;
  u: string;
}

/**
 * Build features the rule engine recognises.
 * Rifles: pistolGrip, thumbhole, foldTele (folding or telescoping stock),
 * folding (folding only), flashHider, muzzleDevice (flash hider, brake or
 * compensator), threaded, forwardGrip, shroud, bayonet, grenade, brace (arm
 * brace or buffer tube on a pistol). Pistols: p_threaded, p_secondGrip,
 * p_shroud, p_magOutside. Shotguns: s_foldTele, s_pistolGrip,
 * s_protrudingGrip, s_detachable.
 */
export type LawFeature =
  | "pistolGrip"
  | "thumbhole"
  | "foldTele"
  | "folding"
  | "flashHider"
  | "muzzleDevice"
  | "threaded"
  | "forwardGrip"
  | "shroud"
  | "bayonet"
  | "grenade"
  | "brace"
  | "p_threaded"
  | "p_secondGrip"
  | "p_shroud"
  | "p_magOutside"
  | "s_foldTele"
  | "s_pistolGrip"
  | "s_protrudingGrip"
  | "s_detachable";

/** Magazine capacity limit. */
export interface MagazineLaw {
  /** most rounds allowed */
  max: number;
  /** a higher limit for long guns, where the state has one */
  longMax?: number;
  handgunOnly?: boolean;
  /** what the limit covers (sale, possession ...) */
  acts: string;
  /** what it means for magazines already owned */
  own: string;
  note?: string;
  /** court status when checked, e.g. "enjoined" */
  status?: string;
  src: string[];
}

/** Assault-weapon definition or purchase rule. */
export interface AssaultWeaponLaw {
  /** ban: possession and sale; sale: sale only; pistols: pistols only; regulates: an extra purchase step, no ban */
  kind: "ban" | "sale" | "pistols" | "regulates";
  /** how many listed rifle features make a rifle an assault weapon */
  test?: number;
  /** rimfire guns are not covered */
  centerfire?: boolean;
  rifle?: LawFeature[];
  /** a fixed magazine over this many rounds also counts */
  rifleFixedMax?: number;
  /** a semiautomatic rifle shorter than this overall (inches) also counts */
  rifleOalMin?: number;
  pistol?: LawFeature[];
  pistolTest?: number;
  shotgun?: LawFeature[];
  shotgunFixedMax?: number;
  /** what the law names by model */
  named?: string;
  note?: string;
  status?: string;
  src: string[];
}

export type NfaRule = "legal" | "restricted" | "banned";

/** Suppressors, short-barreled rifles and shotguns under state law. */
export interface NfaLaw {
  supp?: NfaRule;
  sbr?: NfaRule;
  sbs?: NfaRule;
  /** state law points to federal registration */
  reg?: boolean;
  note?: string;
}

export interface StateLaw {
  /** state name */
  n: string;
  /** for colour only */
  tier: "strict" | "moderate" | "permissive";
  mag?: MagazineLaw;
  aw?: AssaultWeaponLaw;
  nfa?: NfaLaw;
  /** handgun roster */
  hg?: { roster: boolean; note: string; src?: string[] };
  /** Glock-pattern ("convertible") pistol rule */
  conv?: {
    status: "in force" | "enjoined" | "upcoming" | "passed";
    from?: string;
    note: string;
    src: string[];
  };
  /** other buying rules, in plain words */
  buy?: string[];
  src: string[];
}

/**
 * Carry, background checks on private sales, waiting periods, permits to buy
 * and red flag orders for every state.
 */
export interface StateGeneralRules {
  /** "free": permitless carry for eligible adults; "permit": carry needs a permit */
  c: "free" | "permit";
  /** carry detail */
  cd: string;
  /** sources for the carry detail, where they differ from the general ones */
  cs?: string[];
  /** background check on private (unlicensed) sales */
  u: string;
  /** waiting period */
  w: string;
  /** extra sources for the waiting period */
  ws?: string[];
  /** permit or licence to buy */
  p: string;
  /** red flag (extreme risk) law */
  r: string;
}

export const LAW_SOURCES: Record<string, LawSource> = {
  wikiCarry: {
    t: "Wikipedia: Constitutional carry (state table)",
    u: "https://en.wikipedia.org/wiki/Constitutional_carry",
  },
  boiseCarry: {
    t: "Boise Gun Club: constitutional carry states in 2026 (Apr 2026)",
    u: "https://boisegunclub.com/handbook/laws/2026-constitutional-carry-expansion-new-states",
  },
  gPriv: {
    t: "Giffords Law Center: private sales and universal background checks (Aug 2026)",
    u: "https://giffords.org/private-sales-policy-summary/",
  },
  gunveraUbc: {
    t: "Gunvera: universal background check states 2026 (updated July 2026)",
    u: "https://gunvera.com/articles/universal-background-check-states-2026",
  },
  umichErpo: {
    t: "University of Michigan Institute for Firearm Injury Prevention: ERPO laws by state",
    u: "https://firearminjury.umich.edu/erpo-by-state",
  },
  bpErpo: {
    t: "Ballotpedia: extreme risk protection order laws by state",
    u: "https://ballotpedia.org/Extreme_risk_protection_order_laws_by_state",
  },
  ncNra: {
    t: "NRA-ILA: North Carolina legislature called back to Raleigh (Nov 16, 2026)",
    u: "https://www.nraila.org/articles/20261116/north-carolina-legislature-called-back-to-raleigh-to-consider-unfinished-business",
  },
  ncCarry: {
    t: "Carolina Journal: NC concealed carry override remains stalled in House",
    u: "https://www.carolinajournal.com/nc-concealed-carry-override-remains-stalled-in-house/",
  },
  gLcm: {
    t: "Giffords Law Center: large capacity magazines (state table, updated Sept 2026)",
    u: "https://giffords.org/lawcenter/gun-laws/policy-areas/hardware-ammunition/large-capacity-magazines/",
  },
  gAw: {
    t: "Giffords Law Center: assault weapons (state table, updated Nov 2026)",
    u: "https://giffords.org/lawcenter/gun-laws/policy-areas/hardware-ammunition/assault-weapons/",
  },
  gWait: {
    t: "Giffords Law Center: waiting periods (updated Oct 2026)",
    u: "https://giffords.org/lawcenter/gun-laws/policy-areas/gun-sales/waiting-periods/",
  },
  gLic: {
    t: "Giffords Law Center: licensing",
    u: "https://giffords.org/lawcenter/gun-laws/policy-areas/who-can-have-a-gun/licensing/",
  },
  rcSupp: {
    t: "Rifle Configurator: suppressor legality matrix (verified Oct 2026)",
    u: "https://www.rifleconfigurator.com/tools/state-legality/suppressors",
  },
  rcSbr: {
    t: "Rifle Configurator: SBR legality matrix (verified Oct 2026)",
    u: "https://www.rifleconfigurator.com/tools/state-legality/sbrs",
  },
  trend26: {
    t: "Giffords: Gun law trendwatch 2026 (Aug 2026)",
    u: "https://giffords.org/analysis/gun-law-trendwatch-states-are-moving-forward-in-2026/",
  },
  scotus: {
    t: "GOAL: Supreme Court takes AR-15 cases (argument Dec 2, 2026)",
    u: "https://www.goal.org/scotus-asf",
  },
  scotus2: {
    t: "AmmoLand: Seventh Circuit upholds Illinois ban days after Supreme Court grant (July 2026)",
    u: "https://www.ammoland.com/2026/07/seventh-circuit-illinois-ar-15-ban-supreme-court/",
  },
  nfaTx: {
    t: "Outdoor Life: Silencer Shop Foundation v. ATF ruling (Aug 2026)",
    u: "https://www.outdoorlife.com/guns/suppressor-deregulation-ruling.md",
  },
  caGlock: {
    t: "CRPA: California Glock ban goes live July 1 (May 2026)",
    u: "https://crpa.org/news/crpa-tv/glock-ban-goes-live-july-1/",
  },
  caGlock2: {
    t: "NRA America's 1st Freedom: Glock retools (Nov 2025)",
    u: "https://www.americas1stfreedom.org/content/glock-retools/",
  },
  caMag: {
    t: "Giffords: large capacity magazines in California",
    u: "https://giffords.org/lawcenter/state-laws/large-capacity-magazines-in-california/",
  },
  duncan: {
    t: "NRA-ILA: Duncan v. Bonta supplemental brief (Aug 2026)",
    u: "https://www.nraila.org/articles/20260807/supplemental-brief-filed-in-nra-supported-duncan-v-bonta-highlights-circuit-split-created-by-nra-s-victory-in-anjrpc-v-attorney-general-of-new-jersey",
  },
  coCpw: {
    t: "Colorado Parks and Wildlife: specified semiautomatic firearms",
    u: "https://cpw.state.co.us/specified-semiautomatic-firearms",
  },
  coTfb: {
    t: "The Firearm Blog: Colorado's new semiautomatic purchase rules in effect (Aug 2026)",
    u: "https://www.thefirearmblog.com/blog/colorado-s-new-semiautomatic-firearm-purchase-rules-are-now-in-effect-44829841",
  },
  ctConv: {
    t: "U.S. District Court (D. Conn.) order enjoining HB 5043, Sept 30 2026",
    u: "https://www.courthousenews.com/wp-content/uploads/2026/10/glock-injunction-connecticut-ban.pdf",
  },
  ctConv2: {
    t: "Target Sports USA: Connecticut convertible pistol law explained",
    u: "https://blog.targetsportsusa.com/connecticut-convertible-pistol-ban/",
  },
  ctMag: {
    t: "Giffords: large capacity magazines in Connecticut",
    u: "https://giffords.org/lawcenter/state-laws/large-capacity-magazines-in-connecticut",
  },
  dcMag: {
    t: "Bearing Arms: DC Court of Appeals strikes DC magazine ban (Mar 2026)",
    u: "https://bearingarms.com/camedwards/2026/03/06/dc-court-strikes-a-blow-for-freedom-by-striking-down-magazine-ban-n1231788",
  },
  ilPica: {
    t: "Illinois Attorney General: statement on appellate ruling upholding PICA",
    u: "https://illinoisattorneygeneral.gov/news/story/attorney-general-raoul-statement-on-appellate-court-upholding-state-ban-on-assault-weapons-large-capacity-magazines",
  },
  ilMag: {
    t: "Giffords: large capacity magazines in Illinois",
    u: "https://giffords.org/lawcenter/state-laws/large-capacity-magazines-in-illinois",
  },
  ilSafe: {
    t: "NBC Chicago: new Illinois laws for 2026 (safe storage, SB 8)",
    u: "https://www.nbcchicago.com/news/local/chicago-politics/new-illinois-laws-will-impact-gun-owners-public-safety-in-2026/3867616/?amp=1",
  },
  maAsf: {
    t: "GOAL: Chapter 135 assault-style firearms",
    u: "https://www.goal.org/ASF",
  },
  maSum: {
    t: "Mass.gov: summary of Chapter 135 of the Acts of 2024",
    u: "https://www.mass.gov/doc/summary-of-ch-135-of-the-acts-of-2024/download",
  },
  maRoster: {
    t: "Mass.gov: Approved Handgun Roster (Oct 2026)",
    u: "https://www.mass.gov/doc/approved-handgun-roster-october-2026/download",
  },
  mdConv: {
    t: "TheBayNet: new Maryland gun laws 2026 (SB 334)",
    u: "https://thebaynet.com/?p=1222925",
  },
  mdRoster: {
    t: "Maryland State Police: Handgun Roster Board",
    u: "https://mdsp.maryland.gov/about-us/handgun-roster-board",
  },
  mnBinary: {
    t: "CBS Minnesota: judge strikes binary trigger ban (Aug 2025)",
    u: "https://www.cbsnews.com/minnesota/news/binary-trigger-amendment-firearms-overturned-minnesota-ruling/",
  },
  mnBinary2: {
    t: "KSTP: judge denies stay of binary trigger ruling (Nov 2025)",
    u: "https://kstp.com/kstp-news/local-news/judge-denies-states-request-to-stay-order-halting-enforcement-of-binary-trigger-ban/",
  },
  njStay: {
    t: "NRA-ILA: Third Circuit grants stay in New Jersey case (Aug 4, 2026)",
    u: "https://www.nraila.org/articles/20260804/new-jersey-third-circuit-grants-stay-in-awbmag-ban-case",
  },
  njDuke: {
    t: "Duke Center for Firearms Law: Third Circuit strikes NJ restrictions (July 2026)",
    u: "https://firearmslaw.duke.edu/2026/07/third-circuit-strikes-down-new-jerseys-restrictions-on-semi-automatic-rifles-and-large-capacity-magazines",
  },
  nmAg: {
    t: "New Mexico DOJ guidance on Ortega v. Grisham (Jan 13, 2026)",
    u: "https://www.dps.nm.gov/wp-content/uploads/2026/01/AG-Guidance-on-Ortega-outcome_Jan-13-2026.pdf",
  },
  nmAug: {
    t: "AmmoLand: New Mexico loses waiting period case, still enforces it against most buyers (Aug 2026)",
    u: "https://www.ammoland.com/2026/08/new-mexico-loses-gun-waiting-period-case/",
  },
  nyMag: {
    t: "Giffords: large capacity magazines in New York",
    u: "https://giffords.org/lawcenter/state-laws/large-capacity-magazines-in-new-york/",
  },
  orOlis: {
    t: "Oregon Legislature: HB 4145 measure analysis (Mar 2026)",
    u: "https://olis.oregonlegislature.gov/liz/2026R1/Downloads/MeasureAnalysisDocument/95517",
  },
  orOpb: {
    t: "OPB: Oregon lawmakers and Measure 114 (Feb 2026)",
    u: "https://www.opb.org/article/2026/02/25/oregon-conentious-gun-control-law/",
  },
  riLaw: {
    t: "Rhode Island H 5436 Sub A (2025), Assault Weapons Ban Act",
    u: "https://webserver.rilegislature.gov/BillText25/HouseText25/H5436A.htm",
  },
  riGov: {
    t: "Governor McKee signs bill banning sale of assault weapons",
    u: "https://governor.ri.gov/press-releases/governor-mckee-signs-bill-banning-sale-assault-weapons",
  },
  vaWtvr: {
    t: "WTVR: Virginia assault weapons law (May 2026)",
    u: "https://www.wtvr.com/news/virginia-politics/assault-weapons-ban-may-14-2026",
  },
  vaInj: {
    t: "NRA-ILA: statewide preliminary injunction against Virginia bans (June 29, 2026)",
    u: "https://www.nraila.org/articles/20260629/nra-secures-statewide-preliminary-injunction-against-virginia-assault-firearm-and-magazine-bans/",
  },
  vaNov: {
    t: "RedState: injunction extended to the Commonwealth (Nov 5, 2026)",
    u: "https://redstate.com/ben-smith/2026/11/05/another-setback-for-spanbergers-gun-ban-as-judge-brings-virginia-itself-under-the-injunction-n2209048",
  },
  vaWt: {
    t: "Washington Times: Spanberger signs Virginia gun bills (Apr 2026)",
    u: "https://m.washingtontimes.com/news/2026/apr/14/spanberger-approves-amends-several-virginia-gun-control-laws/",
  },
  waPtp: {
    t: "OPB / Washington State Standard: permit to purchase (HB 1163)",
    u: "https://www.opb.org/article/2025/05/21/washington-gun-law-permit-safety-course-house-bill-1163-firearms",
  },
  sdSupp: {
    t: "Giffords trendwatch 2026: South Dakota SB 2",
    u: "https://giffords.org/analysis/gun-law-trendwatch-states-are-moving-forward-in-2026/",
  },
};

export const LAW_FEATURE_LABELS: Record<LawFeature, string> = {
  pistolGrip: "pistol grip",
  thumbhole: "thumbhole stock",
  foldTele: "folding or telescoping stock",
  folding: "folding stock",
  flashHider: "flash suppressor",
  muzzleDevice: "muzzle brake, compensator or flash hider",
  threaded: "threaded barrel",
  forwardGrip: "forward grip",
  shroud: "barrel shroud (handguard around the barrel)",
  bayonet: "bayonet mount",
  grenade: "grenade or flare launcher",
  brace: "arm brace or buffer tube behind the grip",
  p_threaded: "threaded barrel",
  p_secondGrip: "second handgrip",
  p_shroud: "barrel shroud",
  p_magOutside: "magazine outside the pistol grip",
  s_foldTele: "folding or telescoping stock",
  s_pistolGrip: "pistol grip or thumbhole",
  s_protrudingGrip: "protruding forward grip",
  s_detachable: "detachable magazine",
};

/** Federal rules that apply in every state. */
export const FEDERAL_RULES: {
  title: string;
  points: { t: string; d: string; src: string[] }[];
} = {
  title: "Federal law (applies in every state)",
  points: [
    {
      t: "NFA tax is $0",
      d: "Since January 1, 2026 the federal tax on making or transferring a suppressor, short-barreled rifle, short-barreled shotgun or AOW is $0. The item is still an NFA firearm.",
      src: ["nfaTx"],
    },
    {
      t: "Registration is in flux",
      d: "On Aug 5, 2026 a federal court in Texas (Silencer Shop Foundation v. ATF) held that registering untaxed NFA items exceeds Congress's taxing power, for the plaintiffs and their members. Rifle Configurator reports an ATF enforcement-discretion notice dated Oct 9, 2026 covering Form 1 and Form 4 for suppressors and SBRs. Many states still require federal registration under their own law, so ask the dealer what paperwork applies.",
      src: ["nfaTx", "rcSupp"],
    },
    {
      t: "Supreme Court AR-15 cases",
      d: "The Supreme Court agreed on June 30, 2026 to decide whether bans on semiautomatic rifles such as the AR-15 are constitutional (Viramontes v. Cook County and Grant v. Lamont). Argument is set for Dec 2, 2026; a decision is expected by June 2027 and could change the rifle bans listed here.",
      src: ["scotus", "scotus2"],
    },
    {
      t: "Rifles and shotguns under minimum length",
      d: "A rifle with a barrel under 16 inches, or a shotgun under 18 inches, or either under 26 inches overall, is an NFA item. A muzzle device that is permanently attached counts toward barrel length.",
      src: ["rcSbr"],
    },
  ],
};

export const STATE_LAWS: Record<string, StateLaw> = {
  AL: {
    n: "Alabama",
    tier: "permissive",
    nfa: {
      supp: "legal",
      sbr: "legal",
      note: "Hunting with a suppressor is legal.",
    },
    src: ["rcSupp", "rcSbr", "gLcm", "gAw"],
  },
  AK: {
    n: "Alaska",
    tier: "permissive",
    nfa: {
      supp: "legal",
      sbr: "legal",
      reg: true,
      note: "State law makes an unregistered NFA item a felony, so federal registration still matters here.",
    },
    src: ["rcSupp", "rcSbr"],
  },
  AZ: {
    n: "Arizona",
    tier: "permissive",
    nfa: {
      supp: "legal",
      sbr: "legal",
      reg: true,
      note: "Legal only when federally compliant.",
    },
    src: ["rcSupp", "rcSbr"],
  },
  AR: {
    n: "Arkansas",
    tier: "permissive",
    nfa: {
      supp: "legal",
      sbr: "legal",
      note: "Short rifles and shotguns came off the state's prohibited list in 2019.",
    },
    src: ["rcSupp", "rcSbr"],
  },
  CA: {
    n: "California",
    tier: "strict",
    mag: {
      max: 10,
      acts: "Manufacture, import, sale, gift, loan, purchase, receipt and possession",
      own: "Possession of magazines over 10 rounds is banned (Penal Code 32310, Prop 63).",
      note: "Upheld by the en banc Ninth Circuit in Duncan v. Bonta; a Supreme Court petition is pending.",
      src: ["gLcm", "caMag", "duncan"],
    },
    aw: {
      kind: "ban",
      test: 1,
      centerfire: true,
      rifle: [
        "pistolGrip",
        "thumbhole",
        "foldTele",
        "grenade",
        "flashHider",
        "forwardGrip",
      ],
      rifleFixedMax: 10,
      rifleOalMin: 30,
      pistol: ["p_threaded", "p_secondGrip", "p_shroud", "p_magOutside"],
      pistolTest: 1,
      shotgun: ["s_foldTele", "s_pistolGrip", "s_detachable"],
      named: "AR-15 and AK series are also named by statute and regulation.",
      note: "AR-pattern rifles are sold here 'featureless' (none of the listed features: a fin grip or compliance grip instead of a pistol grip, a fixed stock, a muzzle brake rather than a flash hider) or with a fixed magazine of 10 rounds or fewer that cannot be removed without disassembling the action.",
      src: ["gAw"],
    },
    nfa: {
      supp: "banned",
      sbr: "banned",
      sbs: "banned",
      note: "A felony even with federal paperwork.",
    },
    hg: {
      roster: true,
      note: "New handguns must be on the California Roster of Certified Handguns. Only Gen 3 Glocks are on it; the new Glock V models were not yet listed as of May 2026.",
      src: ["caGlock", "caGlock2"],
    },
    conv: {
      status: "in force",
      from: "2026-07-01",
      note: "AB 1127: from July 1, 2026 dealers may not sell semiautomatic pistols with a cruciform trigger bar that can be converted with a 'switch' (Glock-pattern). Possession is not affected; guns delivered to dealers before Jan 1, 2026 are exempt. A lawsuit (Jaymes v. Bonta) is pending.",
      src: ["caGlock", "caGlock2"],
    },
    buy: [
      "Firearm Safety Certificate for every purchase",
      "10-day waiting period on all firearms",
      "All sales through a dealer, including private sales",
      "Ammunition purchases go through a background check",
    ],
    src: ["gLcm", "gAw", "gWait", "gLic", "rcSupp", "rcSbr"],
  },
  CO: {
    n: "Colorado",
    tier: "moderate",
    mag: {
      max: 15,
      acts: "Sale, transfer and possession",
      own: "Magazines owned before July 1, 2013 and kept in continuous possession are exempt.",
      src: ["gLcm"],
    },
    aw: {
      kind: "regulates",
      note: "No feature ban. From Aug 1, 2026 (SB25-003), buying a 'specified semiautomatic firearm' needs a sheriff-issued eligibility card and a completed firearms safety course (4 hours with hunter education, otherwise 12 hours over two days); the card lasts 5 years. Covered: semiautomatic rifles and shotguns that take a detachable magazine, and gas-operated semiautomatic handguns with one. Recoil-operated handguns and guns with a fixed magazine of 15 or fewer are excluded. Guns already owned are not affected.",
      src: ["coCpw", "coTfb"],
    },
    nfa: {
      supp: "legal",
      sbr: "legal",
      reg: true,
      note: "State law points to federal registration as the lawful route.",
    },
    buy: [
      "3-day waiting period on dealer sales",
      "Must be 21 to buy a firearm; from July 1, 2026 retail ammunition sales under 21 are also restricted (HB25-1133)",
    ],
    src: ["gLcm", "gWait", "coCpw", "rcSupp", "rcSbr"],
  },
  CT: {
    n: "Connecticut",
    tier: "strict",
    mag: {
      max: 10,
      acts: "Distribution, import, sale, purchase and possession",
      own: "Only magazines declared to the state before Jan 1, 2014 may be kept.",
      src: ["gLcm", "ctMag"],
    },
    aw: {
      kind: "ban",
      test: 1,
      centerfire: true,
      rifle: [
        "pistolGrip",
        "thumbhole",
        "foldTele",
        "forwardGrip",
        "flashHider",
        "grenade",
      ],
      rifleFixedMax: 10,
      rifleOalMin: 30,
      pistol: ["p_threaded", "p_secondGrip", "p_shroud", "p_magOutside"],
      pistolTest: 1,
      shotgun: [
        "s_foldTele",
        "s_pistolGrip",
        "s_protrudingGrip",
        "s_detachable",
      ],
      named:
        "Named models plus a one-feature test; registered pre-ban rifles may be kept only at limited places.",
      src: ["gAw"],
    },
    nfa: {
      supp: "restricted",
      sbr: "restricted",
      note: "Suppressors may be owned but not used for hunting. A semiautomatic rifle under 30 inches overall is an assault weapon.",
    },
    conv: {
      status: "enjoined",
      from: "2026-10-01",
      note: "HB 5043 (Public Act 26-41) would bar dealers from selling or importing Glock-pattern 'convertible pistols' from Oct 1, 2026. A federal judge enjoined it on Sept 30, 2026 (Glock v. Griffin; NSSF v. Griffin).",
      src: ["ctConv", "ctConv2"],
    },
    buy: [
      "Pistol permit or eligibility certificate for every firearm purchase",
      "No more than 3 handguns a month from dealers",
    ],
    src: ["gLcm", "gAw", "gLic", "rcSupp", "rcSbr"],
  },
  DE: {
    n: "Delaware",
    tier: "strict",
    mag: {
      max: 17,
      acts: "Manufacture, sale, purchase, receipt, transfer and possession",
      own: "No grandfathering; concealed carry permit holders are exempt.",
      src: ["gLcm"],
    },
    aw: {
      kind: "ban",
      test: 1,
      centerfire: true,
      rifle: [
        "foldTele",
        "pistolGrip",
        "thumbhole",
        "forwardGrip",
        "flashHider",
        "grenade",
      ],
      rifleOalMin: 30,
      pistol: ["p_threaded", "p_secondGrip", "p_shroud", "p_magOutside"],
      pistolTest: 1,
      named:
        "Named models (including AR-15 and AK types) plus copycat features. Weapons owned before June 30, 2022 may be kept at limited places.",
      src: ["gAw"],
    },
    nfa: {
      supp: "banned",
      sbr: "restricted",
      note: "A semiautomatic rifle under 30 inches overall is banned unless owned before June 30, 2022.",
    },
    buy: ["Handgun permit to purchase (started November 2025)"],
    src: ["gLcm", "gAw", "gLic", "rcSupp", "rcSbr"],
  },
  DC: {
    n: "District of Columbia",
    tier: "strict",
    mag: {
      max: 10,
      acts: "Possession, sale and transfer",
      own: "The DC Court of Appeals held this ban unconstitutional in Benson v. United States (2026), and the Justice Department declined to defend it. Confirm current enforcement before buying.",
      status: "ruled unconstitutional",
      src: ["gLcm", "dcMag"],
    },
    aw: {
      kind: "ban",
      test: 1,
      rifle: [
        "pistolGrip",
        "thumbhole",
        "foldTele",
        "forwardGrip",
        "flashHider",
        "grenade",
        "shroud",
      ],
      pistol: ["p_threaded", "p_secondGrip", "p_shroud", "p_magOutside"],
      pistolTest: 1,
      named:
        "Assault weapons cannot be registered, so they cannot be possessed.",
      src: ["gAw"],
    },
    nfa: { supp: "banned", sbr: "banned", sbs: "banned" },
    hg: {
      roster: true,
      note: "A handgun must be on the California, Maryland or Massachusetts roster to be registered.",
    },
    buy: ["Every firearm must be registered", "10-day waiting period"],
    src: ["gLcm", "gAw", "gWait", "gLic", "rcSupp", "rcSbr"],
  },
  FL: {
    n: "Florida",
    tier: "moderate",
    nfa: {
      supp: "legal",
      sbr: "legal",
      reg: true,
      note: "A short-barreled rifle is a felony unless federally lawful.",
    },
    buy: [
      "3-day waiting period on dealer sales (weekends and holidays excluded; carry license holders exempt)",
      "Must be 21 to buy any firearm from a dealer",
    ],
    src: ["gWait", "rcSupp", "rcSbr"],
  },
  GA: {
    n: "Georgia",
    tier: "permissive",
    nfa: {
      supp: "legal",
      sbr: "legal",
      reg: true,
      note: "State law requires NFA registration; the Attorney General reads the Texas ruling as covering only its plaintiffs.",
    },
    src: ["rcSupp", "rcSbr"],
  },
  HI: {
    n: "Hawaii",
    tier: "strict",
    mag: {
      max: 10,
      handgunOnly: true,
      acts: "Manufacture, possession, sale and transfer of handgun magazines",
      own: "No grandfathering.",
      src: ["gLcm"],
    },
    aw: {
      kind: "pistols",
      pistol: ["p_threaded", "p_secondGrip", "p_shroud", "p_magOutside"],
      pistolTest: 2,
      note: "Only assault pistols are banned (two-feature test). Rifles are not covered.",
      src: ["gAw"],
    },
    nfa: { supp: "banned", sbr: "banned", sbs: "banned" },
    buy: [
      "Permit to acquire from county police for every firearm",
      "14-day waiting period",
      "Every firearm must be registered",
    ],
    src: ["gLcm", "gAw", "gWait", "gLic", "rcSupp", "rcSbr"],
  },
  ID: {
    n: "Idaho",
    tier: "permissive",
    nfa: { supp: "legal", sbr: "legal" },
    src: ["rcSupp", "rcSbr"],
  },
  IL: {
    n: "Illinois",
    tier: "strict",
    mag: {
      max: 15,
      longMax: 10,
      acts: "Manufacture, sale, delivery and purchase",
      own: "Magazines owned before Jan 10, 2023 may be kept, but only at home, on private property, at ranges and similar places.",
      src: ["gLcm", "ilMag"],
    },
    aw: {
      kind: "ban",
      test: 1,
      rifle: [
        "pistolGrip",
        "thumbhole",
        "forwardGrip",
        "foldTele",
        "flashHider",
        "grenade",
        "shroud",
      ],
      rifleFixedMax: 10,
      pistol: [
        "p_threaded",
        "p_secondGrip",
        "p_shroud",
        "p_magOutside",
        "brace",
      ],
      pistolTest: 1,
      shotgun: [
        "s_foldTele",
        "s_pistolGrip",
        "s_protrudingGrip",
        "s_detachable",
      ],
      named:
        "Protect Illinois Communities Act: named AR- and AK-type rifles plus a one-feature test. Pre-ban guns needed an endorsement affidavit filed by Jan 1, 2024. Upheld by the Seventh Circuit in July 2026, so it is enforced.",
      src: ["gAw", "scotus2", "ilPica"],
    },
    nfa: {
      supp: "banned",
      sbr: "restricted",
      sbs: "banned",
      note: "Short-barreled rifles only for curio-and-relic licensees and re-enactors.",
    },
    buy: [
      "FOID card to buy or possess any firearm or ammunition",
      "72-hour waiting period",
      "Safe-storage rules expanded in 2026 (SB 8)",
    ],
    src: ["gLcm", "gAw", "gWait", "gLic", "rcSupp", "rcSbr", "ilSafe"],
  },
  IN: {
    n: "Indiana",
    tier: "permissive",
    nfa: { supp: "legal", sbr: "legal" },
    src: ["rcSupp", "rcSbr"],
  },
  IA: {
    n: "Iowa",
    tier: "permissive",
    nfa: {
      supp: "legal",
      sbr: "legal",
      reg: true,
      note: "Legal only when federally compliant.",
    },
    src: ["rcSupp", "rcSbr"],
  },
  KS: {
    n: "Kansas",
    tier: "permissive",
    nfa: {
      supp: "legal",
      sbr: "legal",
      note: "The state suppressor offence was repealed from July 1, 2026 (HB 2501).",
    },
    src: ["rcSupp", "rcSbr"],
  },
  KY: {
    n: "Kentucky",
    tier: "permissive",
    nfa: { supp: "legal", sbr: "legal" },
    src: ["rcSupp", "rcSbr"],
  },
  LA: {
    n: "Louisiana",
    tier: "permissive",
    nfa: {
      supp: "legal",
      sbr: "legal",
      reg: true,
      note: "State law requires federal registration.",
    },
    src: ["rcSupp", "rcSbr"],
  },
  ME: {
    n: "Maine",
    tier: "moderate",
    nfa: { supp: "legal", sbr: "legal" },
    buy: [
      "72-hour waiting period after the background check (upheld; a 2026 repeal failed)",
      "All firearms must be serialized (2026)",
    ],
    src: ["gWait", "trend26", "rcSupp", "rcSbr"],
  },
  MD: {
    n: "Maryland",
    tier: "strict",
    mag: {
      max: 10,
      acts: "Manufacture, sale, offer for sale, purchase, receipt and transfer",
      own: "Owning one is not illegal. Buying, receiving or transferring one is, and the statute does not limit 'receive' to in-state, so bringing new ones in is risky.",
      src: ["gLcm"],
    },
    aw: {
      kind: "ban",
      test: 2,
      centerfire: true,
      rifle: ["folding", "grenade", "flashHider"],
      rifleFixedMax: 10,
      rifleOalMin: 29,
      pistol: ["p_threaded", "p_secondGrip", "p_shroud", "p_magOutside"],
      pistolTest: 1,
      named:
        "AR-15 and AK rifles and copies are banned by name (the Colt AR-15 Sporter H-BAR is excepted in the statute). Copycat rifles need two of: folding stock, grenade or flare launcher, flash suppressor. Note that a telescoping stock is not on that list.",
      src: ["gAw"],
    },
    nfa: {
      supp: "legal",
      sbr: "restricted",
      note: "Short-barreled rifles must be federally registered; a semiautomatic centerfire rifle under 29 inches overall is a copycat weapon.",
    },
    hg: {
      roster: true,
      note: "New handguns must be on the Maryland Handgun Roster.",
      src: ["mdRoster"],
    },
    conv: {
      status: "upcoming",
      from: "2027-01-01",
      note: "SB 334: from Jan 1, 2027 no one may make, sell, buy, receive or transfer a Glock-pattern 'machine gun convertible pistol' (cruciform trigger bar). Hammer-fired pistols and strikers without that trigger bar are excluded; owners may transfer to immediate family.",
      src: ["mdConv"],
    },
    buy: [
      "Handgun Qualification License to buy a handgun",
      "7-day waiting period on handguns",
      "Rapid-fire trigger activators (bump stocks, binary triggers, trigger cranks) are banned",
    ],
    src: ["gLcm", "gAw", "gWait", "gLic", "rcSupp", "rcSbr"],
  },
  MA: {
    n: "Massachusetts",
    tier: "strict",
    mag: {
      max: 10,
      acts: "Sale, transfer and possession (shotguns: more than 5 shells)",
      own: "Only devices lawfully owned before Sept 13, 1994 are exempt.",
      src: ["gLcm"],
    },
    aw: {
      kind: "ban",
      test: 2,
      centerfire: true,
      rifle: [
        "foldTele",
        "thumbhole",
        "pistolGrip",
        "forwardGrip",
        "threaded",
        "shroud",
      ],
      pistol: ["p_magOutside", "p_secondGrip", "p_threaded", "p_shroud"],
      pistolTest: 2,
      shotgun: [
        "s_foldTele",
        "s_pistolGrip",
        "s_protrudingGrip",
        "s_detachable",
      ],
      named:
        "Chapter 135 (2024): AK models, the Colt AR-15 and their copies are banned by name, plus a two-feature test. Guns lawfully owned, registered and serialized by Aug 1, 2024 may be kept. A federal challenge (Lawson v. Campbell) is paused for the Supreme Court cases.",
      src: ["maAsf", "maSum", "gAw"],
    },
    nfa: {
      supp: "banned",
      sbr: "restricted",
      note: "Short-barreled rifles need a state license.",
    },
    hg: {
      roster: true,
      note: "Handguns sold by dealers must be on the Approved Firearms Roster.",
      src: ["maRoster"],
    },
    buy: [
      "License to Carry or FID card",
      "Must be 21 to own a semiautomatic rifle or shotgun (Chapter 135)",
      "All firearms, frames and receivers must be serialized",
    ],
    src: ["gLcm", "gAw", "gLic", "maSum", "rcSupp", "rcSbr"],
  },
  MI: {
    n: "Michigan",
    tier: "moderate",
    nfa: {
      supp: "legal",
      sbr: "legal",
      reg: true,
      note: "Suppressors must be federally approved or it is a felony.",
    },
    buy: [
      "License to purchase (pistols) and background checks on all firearm sales",
    ],
    src: ["gLic", "rcSupp", "rcSbr"],
  },
  MN: {
    n: "Minnesota",
    tier: "moderate",
    nfa: {
      supp: "legal",
      sbr: "legal",
      reg: true,
      note: "Suppressors only if lawfully possessed under federal law.",
    },
    buy: [
      "Permit to purchase or carry permit to buy a handgun or semiautomatic military-style assault weapon from a dealer; otherwise a waiting period applies",
      "The 2024 binary trigger ban was struck down by a Ramsey County judge in Aug 2025 and is not being enforced while the state appeals",
    ],
    src: ["gLic", "gWait", "mnBinary", "mnBinary2", "rcSupp", "rcSbr"],
  },
  MS: {
    n: "Mississippi",
    tier: "permissive",
    nfa: { supp: "legal", sbr: "legal", reg: true },
    src: ["rcSupp", "rcSbr"],
  },
  MO: {
    n: "Missouri",
    tier: "permissive",
    nfa: { supp: "legal", sbr: "legal" },
    src: ["rcSupp", "rcSbr"],
  },
  MT: {
    n: "Montana",
    tier: "permissive",
    nfa: {
      supp: "legal",
      sbr: "legal",
      reg: true,
      note: "The Attorney General said in Aug 2026 that an unregistered suppressor is still a state felony.",
    },
    src: ["rcSupp", "rcSbr"],
  },
  NE: {
    n: "Nebraska",
    tier: "permissive",
    nfa: { supp: "legal", sbr: "legal", reg: true },
    buy: ["Handgun certificate for some handgun purchases"],
    src: ["gLic", "rcSupp", "rcSbr"],
  },
  NV: {
    n: "Nevada",
    tier: "permissive",
    nfa: {
      supp: "legal",
      sbr: "legal",
      reg: true,
      note: "The owner must show federal authorization.",
    },
    src: ["rcSupp", "rcSbr"],
  },
  NH: {
    n: "New Hampshire",
    tier: "permissive",
    nfa: { supp: "legal", sbr: "legal" },
    src: ["rcSupp", "rcSbr"],
  },
  NJ: {
    n: "New Jersey",
    tier: "strict",
    mag: {
      max: 10,
      acts: "Manufacture, transport, sale and possession",
      own: "No grandfathering.",
      note: "The en banc Third Circuit struck this down on July 17, 2026, then stayed its own ruling on Aug 4, 2026 while New Jersey asks the Supreme Court to review it. The ban is still enforced.",
      src: ["gLcm", "njDuke", "njStay"],
    },
    aw: {
      kind: "ban",
      test: 1,
      rifle: [
        "foldTele",
        "pistolGrip",
        "bayonet",
        "flashHider",
        "threaded",
        "grenade",
      ],
      rifleFixedMax: 15,
      shotgun: ["s_foldTele", "s_pistolGrip", "s_detachable"],
      named:
        "Named models and 'substantially identical' copies plus a feature test. The Third Circuit's July 2026 ruling against the rifle ban is stayed, so the ban is still enforced.",
      src: ["gAw", "njDuke", "njStay"],
    },
    nfa: { supp: "banned", sbr: "banned", sbs: "banned" },
    buy: [
      "Firearms Purchaser ID card for rifles and shotguns",
      "Permit to purchase for each handgun (about 7 days)",
      "One handgun per 30 days",
    ],
    src: ["gLcm", "gAw", "gLic", "gWait", "rcSupp", "rcSbr"],
  },
  NM: {
    n: "New Mexico",
    tier: "moderate",
    nfa: { supp: "legal", sbr: "legal" },
    buy: [
      "7-day waiting period (concealed carry license holders exempt). Federal courts ruled against it in Ortega v. Grisham, but reporting in Aug 2026 says the state still applies it to most buyers; ask the dealer.",
    ],
    src: ["gWait", "nmAg", "nmAug", "rcSupp", "rcSbr"],
  },
  NY: {
    n: "New York",
    tier: "strict",
    mag: {
      max: 10,
      acts: "Manufacture, transport, sale and possession",
      own: "No grandfathering.",
      src: ["gLcm", "nyMag"],
    },
    aw: {
      kind: "ban",
      test: 1,
      rifle: [
        "foldTele",
        "pistolGrip",
        "thumbhole",
        "forwardGrip",
        "bayonet",
        "muzzleDevice",
        "threaded",
        "grenade",
      ],
      pistol: ["p_threaded", "p_secondGrip", "p_shroud", "p_magOutside"],
      pistolTest: 1,
      shotgun: [
        "s_foldTele",
        "s_pistolGrip",
        "s_protrudingGrip",
        "s_detachable",
      ],
      named:
        "SAFE Act one-feature test. Note that a muzzle brake or compensator counts, not just a flash hider, and so does a threaded barrel. Pre-2013 rifles had to be registered.",
      src: ["gAw"],
    },
    nfa: {
      supp: "banned",
      sbr: "banned",
      sbs: "banned",
      note: "Banned even with an approved federal form.",
    },
    conv: {
      status: "passed",
      note: "S.9005 (2026) targets Glock-pattern convertible pistols; check the effective date with your dealer.",
      src: ["trend26"],
    },
    buy: [
      "Pistol license for handguns; a semiautomatic rifle license (age 21) for semiautomatic rifles",
      "Background check for ammunition purchases",
    ],
    src: ["gLcm", "gAw", "gLic", "rcSupp", "rcSbr"],
  },
  NC: {
    n: "North Carolina",
    tier: "permissive",
    nfa: { supp: "legal", sbr: "legal", reg: true },
    src: ["rcSupp", "rcSbr"],
  },
  ND: {
    n: "North Dakota",
    tier: "permissive",
    nfa: { supp: "legal", sbr: "legal", reg: true },
    src: ["rcSupp", "rcSbr"],
  },
  OH: {
    n: "Ohio",
    tier: "permissive",
    nfa: {
      supp: "legal",
      sbr: "legal",
      reg: true,
      note: "SB 214 was signed Nov 24, 2026 and takes effect 90 days after filing; until then the current registration rule applies.",
    },
    src: ["rcSupp", "rcSbr"],
  },
  OK: {
    n: "Oklahoma",
    tier: "permissive",
    nfa: { supp: "legal", sbr: "legal" },
    src: ["rcSupp", "rcSbr"],
  },
  OR: {
    n: "Oregon",
    tier: "moderate",
    mag: {
      max: 10,
      acts: "Manufacture, import, sale, transfer, purchase, use and possession (Measure 114)",
      own: "Would allow pre-existing magazines only at limited places.",
      status: "not in effect",
      note: "Measure 114 has never taken effect: it is blocked while the Oregon Supreme Court decides the case (argued Nov 2025). HB 4145 (2026) pushes the start dates to 2027–2028.",
      src: ["gLcm", "orOlis", "orOpb"],
    },
    nfa: { supp: "legal", sbr: "legal", reg: true },
    buy: [
      "Permit to purchase under Measure 114 is not in effect yet",
      "Rapid-fire activators are banned (SB 243, 2025)",
    ],
    src: ["orOlis", "orOpb", "rcSupp", "rcSbr"],
  },
  PA: {
    n: "Pennsylvania",
    tier: "permissive",
    nfa: {
      supp: "legal",
      sbr: "legal",
      note: "Suppressor owners must be able to show NFA compliance.",
    },
    src: ["rcSupp", "rcSbr"],
  },
  RI: {
    n: "Rhode Island",
    tier: "strict",
    mag: {
      max: 10,
      acts: "Manufacture, sale, transfer, purchase and possession",
      own: "Possession has been banned since Dec 18, 2023.",
      src: ["gLcm"],
    },
    aw: {
      kind: "ban",
      test: 1,
      rifle: [
        "foldTele",
        "grenade",
        "shroud",
        "pistolGrip",
        "thumbhole",
        "flashHider",
        "threaded",
      ],
      rifleFixedMax: 10,
      pistol: ["p_magOutside", "p_threaded", "p_shroud", "brace"],
      pistolTest: 1,
      shotgun: ["s_foldTele", "s_pistolGrip", "s_protrudingGrip"],
      shotgunFixedMax: 6,
      named:
        "From July 1, 2026 no one may make, sell, buy, transfer or possess an assault weapon unless they owned it before that date; .22 rimfire tubular-magazine rifles are excluded. Grandfathered guns are limited to home, business, ranges and transport.",
      src: ["riLaw", "riGov"],
    },
    nfa: { supp: "banned", sbr: "banned", sbs: "banned" },
    buy: [
      "Pistol/revolver safety certificate (blue card) for handguns",
      "7-day waiting period on all firearms",
    ],
    src: ["gLcm", "gWait", "gLic", "riLaw", "rcSupp", "rcSbr"],
  },
  SC: {
    n: "South Carolina",
    tier: "permissive",
    nfa: { supp: "legal", sbr: "legal", reg: true },
    src: ["rcSupp", "rcSbr"],
  },
  SD: {
    n: "South Dakota",
    tier: "permissive",
    nfa: {
      supp: "legal",
      sbr: "legal",
      note: "A 2026 law (SB 2) dropped the state's own suppressor registration requirement.",
    },
    src: ["rcSupp", "rcSbr", "sdSupp"],
  },
  TN: {
    n: "Tennessee",
    tier: "permissive",
    nfa: { supp: "legal", sbr: "legal" },
    src: ["rcSupp", "rcSbr"],
  },
  TX: {
    n: "Texas",
    tier: "permissive",
    nfa: {
      supp: "legal",
      sbr: "legal",
      note: "Short-barrel firearms came off the state prohibited list on Sept 1, 2025.",
    },
    src: ["rcSupp", "rcSbr"],
  },
  UT: {
    n: "Utah",
    tier: "permissive",
    nfa: { supp: "legal", sbr: "legal" },
    src: ["rcSupp", "rcSbr"],
  },
  VT: {
    n: "Vermont",
    tier: "moderate",
    mag: {
      max: 15,
      longMax: 10,
      acts: "Manufacture, sale, purchase, receipt, transfer and possession",
      own: "Magazines owned before April 11, 2018 are exempt.",
      src: ["gLcm"],
    },
    nfa: {
      supp: "restricted",
      sbr: "legal",
      note: "Suppressors may be owned, but use is limited to hunting, ranges and similar settings.",
    },
    buy: ["72-hour waiting period on dealer sales"],
    src: ["gLcm", "gWait", "rcSupp", "rcSbr"],
  },
  VA: {
    n: "Virginia",
    tier: "moderate",
    mag: {
      max: 15,
      acts: "Import, sale, manufacture, purchase and transfer (2026 law)",
      own: "Possession is not banned.",
      status: "enjoined",
      note: "SB 749 / HB 217 was due to start July 1, 2026, but state judges blocked it (Santolla v. Katz, statewide; Crump v. Katz, extended to state agencies on Nov 2, 2026). Gun shops resumed sales. The injunctions run while the cases continue.",
      src: ["gLcm", "vaWtvr", "vaInj", "vaNov"],
    },
    aw: {
      kind: "ban",
      status: "enjoined",
      test: 1,
      rifle: [
        "foldTele",
        "pistolGrip",
        "thumbhole",
        "grenade",
        "flashHider",
        "forwardGrip",
      ],
      pistol: ["p_threaded", "p_secondGrip", "p_shroud", "p_magOutside"],
      pistolTest: 2,
      note: "The 2026 'assault firearm' sale ban (one-feature test for rifles and shotguns, two features for pistols) is currently blocked by court injunctions; existing owners were never required to give anything up.",
      src: ["gAw", "vaWtvr", "vaInj", "vaNov"],
    },
    nfa: { supp: "legal", sbr: "legal", reg: true },
    buy: [
      "Must be 21 to buy a handgun or assault firearm (HB 1525, 2026)",
      "Background checks on private sales",
    ],
    src: ["vaWtvr", "vaWt", "vaInj", "vaNov", "rcSupp", "rcSbr"],
  },
  WA: {
    n: "Washington",
    tier: "strict",
    mag: {
      max: 10,
      acts: "Manufacture, import, distribution and sale",
      own: "Possession is not banned.",
      src: ["gLcm"],
    },
    aw: {
      kind: "sale",
      test: 1,
      centerfire: true,
      rifle: [
        "pistolGrip",
        "thumbhole",
        "foldTele",
        "grenade",
        "muzzleDevice",
        "threaded",
        "forwardGrip",
        "shroud",
      ],
      rifleFixedMax: 10,
      rifleOalMin: 30,
      pistol: ["p_threaded", "p_secondGrip", "p_shroud", "p_magOutside"],
      pistolTest: 1,
      named:
        "Manufacture, import, distribution and sale are banned (HB 1240, 2023); possession is not.",
      src: ["gAw"],
    },
    nfa: {
      supp: "legal",
      sbr: "legal",
      sbs: "banned",
      reg: true,
      note: "AR-pattern rifles under 30 inches cannot be made or sold; short-barreled shotguns remain banned.",
    },
    buy: [
      "10 business-day waiting period on all firearms",
      "Permit to purchase starts May 1, 2027 (HB 1163)",
      "Firearm safety training and age 21 for semiautomatic rifles",
    ],
    src: ["gLcm", "gAw", "gWait", "waPtp", "rcSupp", "rcSbr"],
  },
  WV: {
    n: "West Virginia",
    tier: "permissive",
    nfa: { supp: "legal", sbr: "legal" },
    src: ["rcSupp", "rcSbr"],
  },
  WI: {
    n: "Wisconsin",
    tier: "permissive",
    nfa: { supp: "legal", sbr: "legal", reg: true },
    src: ["rcSupp", "rcSbr"],
  },
  WY: {
    n: "Wyoming",
    tier: "permissive",
    nfa: { supp: "legal", sbr: "legal" },
    src: ["rcSupp", "rcSbr"],
  },
};

/** The day every entry above was checked against its sources. */
export const LAWS_CHECKED = "2026-11-30";

export const GENERAL_LAW_SOURCES: string[] = [
  "wikiCarry",
  "boiseCarry",
  "gPriv",
  "gunveraUbc",
  "gWait",
  "gLic",
  "umichErpo",
  "bpErpo",
];

const NO_PRIVATE_CHECK =
  "Not required on private sales (dealer sales always use the federal check)";

export const STATE_GENERAL_RULES: Record<string, StateGeneralRules> = {
  AL: {
    c: "free",
    cd: "Permitless carry since Jan 1, 2023.",
    u: NO_PRIVATE_CHECK,
    w: "None",
    p: "None",
    r: "None",
  },
  AK: {
    c: "free",
    cd: "Permitless carry since 2003; concealed carry from age 21.",
    u: NO_PRIVATE_CHECK,
    w: "None",
    p: "None",
    r: "None",
  },
  AZ: {
    c: "free",
    cd: "Permitless carry since 2010; concealed carry from age 21.",
    u: NO_PRIVATE_CHECK,
    w: "None",
    p: "None",
    r: "None",
  },
  AR: {
    c: "free",
    cd: "Permitless carry confirmed in law in 2023 (SB 480).",
    u: NO_PRIVATE_CHECK,
    w: "None",
    p: "None",
    r: "None",
  },
  CA: {
    c: "permit",
    cd: "Carry needs a county-issued license.",
    u: "Required for all firearms (through a dealer)",
    w: "10 days, all firearms",
    p: "Firearm Safety Certificate for all firearms",
    r: "Yes (gun violence restraining order)",
  },
  CO: {
    c: "permit",
    cd: "Concealed carry needs a permit.",
    u: "Required for all firearms",
    w: "3 days on dealer sales (or until the check clears, if longer)",
    p: "None",
    r: "Yes",
  },
  CT: {
    c: "permit",
    cd: "Carry needs a state pistol permit.",
    u: "Required for all firearms",
    w: "No set period; the permit or eligibility certificate comes first",
    p: "Pistol permit or eligibility certificate for all firearms",
    r: "Yes (risk protection order)",
  },
  DE: {
    c: "permit",
    cd: "Concealed carry needs a license.",
    u: "Required for all firearms (through a dealer)",
    w: "None",
    p: "Handgun permit to purchase (from Nov 2025)",
    r: "Yes (lethal violence protective order)",
  },
  DC: {
    c: "permit",
    cd: "Carry needs a District license.",
    u: "Required for all firearms",
    w: "10 days",
    p: "Every firearm must be registered",
    r: "Yes",
  },
  FL: {
    c: "free",
    cd: "Permitless concealed carry since July 1, 2023 (age 21). An appeals court struck the open-carry ban in Sept 2025.",
    u: NO_PRIVATE_CHECK,
    w: "3 business days on dealer sales (carry license holders exempt)",
    p: "None",
    r: "Yes (risk protection order)",
  },
  GA: {
    c: "free",
    cd: "Permitless carry since Apr 2022 (age 21).",
    u: NO_PRIVATE_CHECK,
    w: "None",
    p: "None",
    r: "None",
  },
  HI: {
    c: "permit",
    cd: "Carry needs a county license.",
    u: "Required for all firearms (permit to acquire)",
    w: "Permit is issued no sooner than 14 days after applying",
    p: "Permit to acquire for all firearms",
    r: "Yes (gun violence protective order)",
  },
  ID: {
    c: "free",
    cd: "Permitless carry statewide since 2016 to 2020 changes; age 18.",
    u: NO_PRIVATE_CHECK,
    w: "None",
    p: "None",
    r: "None",
  },
  IL: {
    c: "permit",
    cd: "Carry needs a concealed carry license.",
    u: "Required for all firearms (FOID check)",
    w: "72 hours, all firearms",
    p: "FOID card for any firearm or ammunition",
    r: "Yes (firearms restraining order)",
  },
  IN: {
    c: "free",
    cd: "Permitless carry since July 1, 2022 (age 18).",
    u: NO_PRIVATE_CHECK,
    w: "None",
    p: "None",
    r: "Yes (seizure and retention law)",
  },
  IA: {
    c: "free",
    cd: "Permitless carry since July 1, 2021.",
    u: NO_PRIVATE_CHECK,
    w: "None (repealed in 2021)",
    p: "None",
    r: "None",
  },
  KS: {
    c: "free",
    cd: "Permitless carry since July 1, 2015; concealed carry from age 21.",
    u: NO_PRIVATE_CHECK,
    w: "None",
    p: "None",
    r: "None",
  },
  KY: {
    c: "free",
    cd: "Permitless carry since June 2019; concealed carry from age 21.",
    u: NO_PRIVATE_CHECK,
    w: "None",
    p: "None",
    r: "None",
  },
  LA: {
    c: "free",
    cd: "Permitless concealed carry since July 4, 2024 (age 18).",
    u: NO_PRIVATE_CHECK,
    w: "None",
    p: "None",
    r: "None",
  },
  ME: {
    c: "free",
    cd: "Permitless carry since Oct 2015; concealed carry from age 21.",
    u: "Required on advertised private sales and gun-show sales",
    w: "72 hours on sales that need a check (upheld in court; a 2026 repeal attempt failed)",
    p: "None",
    r: "Yes (approved by voters Nov 2025)",
  },
  MD: {
    c: "permit",
    cd: "Carry needs a state wear-and-carry permit.",
    u: "Required for handguns and other regulated firearms; ask the dealer about rifle and shotgun sales",
    w: "7 days on handguns and regulated firearms",
    p: "Handgun Qualification License for handguns",
    r: "Yes",
  },
  MA: {
    c: "permit",
    cd: "Carry needs a License to Carry.",
    u: "Required for all firearms (state portal)",
    w: "None",
    p: "License to Carry or FID card for all firearms",
    r: "Yes",
  },
  MI: {
    c: "permit",
    cd: "Concealed carry needs a license.",
    u: "Required for all firearms (since Feb 2024)",
    w: "None",
    p: "License to purchase for private sales",
    r: "Yes",
  },
  MN: {
    c: "permit",
    cd: "Carry needs a permit.",
    u: "Required for handguns and semiautomatic military-style rifles",
    w: "Up to 30 days on dealer sales of handguns and military-style semi-autos, unless the buyer has a permit",
    p: "Permit to purchase (or a carry permit) for handguns and military-style semi-autos",
    r: "Yes",
  },
  MS: {
    c: "free",
    cd: "Permitless concealed carry since 2016 (age 18).",
    u: NO_PRIVATE_CHECK,
    w: "None",
    p: "None",
    r: "None",
  },
  MO: {
    c: "free",
    cd: "Permitless carry since 2017 (age 19, or 18 for military).",
    u: NO_PRIVATE_CHECK,
    w: "None",
    p: "None",
    r: "None",
  },
  MT: {
    c: "free",
    cd: "Permitless carry since Feb 2021.",
    u: NO_PRIVATE_CHECK,
    w: "None",
    p: "None",
    r: "None. A 2025 law (HB 809) bars local governments from enforcing red flag orders",
  },
  NE: {
    c: "free",
    cd: "Permitless carry since Sept 2, 2023.",
    u: "Required for handguns (certificate or carry permit)",
    w: "None",
    p: "Handgun purchase certificate for some handgun purchases",
    r: "None",
  },
  NV: {
    c: "permit",
    cd: "Concealed carry needs a permit.",
    u: "Required for all firearms (through a dealer)",
    w: "None",
    p: "None",
    r: "Yes (high-risk behavior order)",
  },
  NH: {
    c: "free",
    cd: "Permitless carry since Feb 2017.",
    u: NO_PRIVATE_CHECK,
    w: "None",
    p: "None",
    r: "None",
  },
  NJ: {
    c: "permit",
    cd: "Carry needs a permit.",
    u: "Required for all firearms (through a dealer)",
    w: "About 7 days for each handgun permit",
    p: "Permit for each handgun; Firearms Purchaser ID card for rifles and shotguns",
    r: "Yes",
  },
  NM: {
    c: "permit",
    cd: "Concealed carry of a loaded handgun needs a license.",
    u: "Required on sales of all firearms",
    w: "7 days (concealed carry license holders exempt). Federal courts ruled against it in Ortega v. Grisham, but Aug 2026 reporting says the state still applies it to most buyers; ask the dealer",
    ws: ["nmAg", "nmAug"],
    p: "None",
    r: "Yes",
  },
  NY: {
    c: "permit",
    cd: "Carry needs a pistol license.",
    u: "Required for all firearms (through a dealer)",
    w: "No set period; licensing comes first",
    p: "Pistol license for handguns; semiautomatic rifle license",
    r: "Yes (a state trial court questioned the law; ask locally)",
  },
  NC: {
    c: "permit",
    cd: "Concealed carry still needs a permit. The Senate overrode the 2025 veto of a permitless-carry bill (SB 50); as of mid-Nov 2026 the House had not voted on the override.",
    u: `${NO_PRIVATE_CHECK}; the pistol purchase permit was repealed in 2023`,
    w: "None",
    p: "None",
    r: "None",
    cs: ["ncCarry", "ncNra"],
  },
  ND: {
    c: "free",
    cd: "Permitless concealed carry since Aug 2017; open carry still needs a license.",
    u: NO_PRIVATE_CHECK,
    w: "None",
    p: "None",
    r: "None",
  },
  OH: {
    c: "free",
    cd: "Permitless carry since June 13, 2022; concealed carry from age 21.",
    u: NO_PRIVATE_CHECK,
    w: "None",
    p: "None",
    r: "None",
  },
  OK: {
    c: "free",
    cd: "Permitless carry since Nov 1, 2019 (age 21, or 18 for military).",
    u: NO_PRIVATE_CHECK,
    w: "None",
    p: "None",
    r: "Banned: a 2020 law (SB 1081) prohibits red flag laws",
  },
  OR: {
    c: "permit",
    cd: "Concealed carry needs a license.",
    u: "Required for all firearms (through a dealer)",
    w: "None",
    p: "Measure 114 permit to purchase is not in effect yet",
    r: "Yes",
  },
  PA: {
    c: "permit",
    cd: "Concealed carry needs a license (and any carry in Philadelphia).",
    u: "Required for handguns",
    w: "None",
    p: "None",
    r: "None",
  },
  RI: {
    c: "permit",
    cd: "Carry needs a license.",
    u: "Required for all firearms",
    w: "7 days, all firearms",
    p: "Handgun safety certificate (blue card)",
    r: "Yes",
  },
  SC: {
    c: "free",
    cd: "Permitless carry since Mar 7, 2024 (age 18).",
    u: NO_PRIVATE_CHECK,
    w: "None",
    p: "None",
    r: "None",
  },
  SD: {
    c: "free",
    cd: "Permitless concealed carry since July 1, 2019.",
    u: NO_PRIVATE_CHECK,
    w: "None (repealed in 2009)",
    p: "None",
    r: "None",
  },
  TN: {
    c: "free",
    cd: "Permitless handgun carry since July 1, 2021 (age 18 after a 2023 settlement).",
    u: NO_PRIVATE_CHECK,
    w: "None",
    p: "None",
    r: "None. A 2024 law bars cities and counties from adopting red flag rules",
  },
  TX: {
    c: "free",
    cd: "Permitless carry since Sept 1, 2021; open carry needs a holster.",
    u: NO_PRIVATE_CHECK,
    w: "None",
    p: "None",
    r: "None. A 2025 law (SB 1362) bars local red flag rules",
  },
  UT: {
    c: "free",
    cd: "Permitless carry since May 5, 2021 (age 21).",
    u: NO_PRIVATE_CHECK,
    w: "None",
    p: "None",
    r: "None",
  },
  VT: {
    c: "free",
    cd: "Vermont has never required a carry permit.",
    u: "Required for all firearms (through a dealer)",
    w: "72 hours on dealer sales",
    p: "None",
    r: "Yes",
  },
  VA: {
    c: "permit",
    cd: "Concealed carry needs a permit.",
    u: "Required on sales of all firearms",
    w: "None",
    p: "None",
    r: "Yes (substantial risk order)",
  },
  WA: {
    c: "permit",
    cd: "Concealed carry needs a license.",
    u: "Required for all firearms (through a dealer)",
    w: "10 business days, all firearms",
    p: "Permit to purchase starts May 1, 2027",
    r: "Yes",
  },
  WV: {
    c: "free",
    cd: "Permitless carry since May 2016.",
    u: NO_PRIVATE_CHECK,
    w: "None",
    p: "None",
    r: "Banned: a 2021 law (HB 2694) bars state courts from issuing red flag orders",
  },
  WI: {
    c: "permit",
    cd: "Concealed carry needs a license.",
    u: NO_PRIVATE_CHECK,
    w: "None (repealed in 2015)",
    p: "None",
    r: "None",
  },
  WY: {
    c: "free",
    cd: "Permitless carry for residents since 2011 and for all eligible adults since 2021.",
    u: NO_PRIVATE_CHECK,
    w: "None",
    p: "None",
    r: "Banned: a 2024 law (SF 109) bars enforcing red flag orders",
  },
};
