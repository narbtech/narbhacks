import type { z } from "zod";
import type { Firearm } from "../../contracts";

const TODAY = "2026-11-22";

/** Manufacturer product page as both a source and a "take me there" listing. */
function mfr(
  publisher: string,
  retailerId: string,
  url: string,
  title: string
) {
  return {
    sources: [
      {
        url,
        publisher,
        kind: "manufacturer" as const,
        title,
        retrievedAt: TODAY,
      },
    ],
    listings: [
      {
        retailerId,
        kind: "manufacturer-page" as const,
        url,
        title,
        foundBy: "firearms",
        checkedAt: TODAY,
      },
    ],
  };
}

const sig = (url: string, title: string) =>
  mfr("SIG Sauer", "sig-sauer", url, title);
const hk = (url: string, title: string) =>
  mfr("Heckler & Koch USA", "heckler-koch", url, title);
const wal = (url: string, title: string) =>
  mfr("Walther Arms", "walther", url, title);

const HG = "firearm.handgun" as const;
const RIFLE = "firearm.rifle" as const;
const SAR = "firearm.semi-auto-rifle" as const;
const O10 = "magazine.over-10" as const;
const O15 = "magazine.over-15" as const;

type Rec = z.input<typeof Firearm>;
type ListedType = Rec["type"];

/** A model known to exist but not yet researched. */
function listed(
  id: string,
  brand: string,
  model: string,
  family: string,
  type: ListedType,
  extra: { generation?: string; variant?: string } = {}
): Rec {
  const regulatory = type.startsWith("shotgun")
    ? ["firearm.shotgun" as const]
    : type.startsWith("rifle")
      ? [RIFLE, SAR]
      : [HG];
  return {
    id,
    brand,
    model,
    family,
    ...extra,
    type,
    status: "listed",
    regulatory,
    lastVerified: TODAY,
  } as Rec;
}

const SS = "SIG Sauer";
const HKB = "Heckler & Koch";
const WB = "Walther";

/** SIG Sauer, Heckler & Koch and Walther. */
export const FIREARMS_SIG_HK_WALTHER: Rec[] = [
  /* ---- upgraded from listed ---- */
  {
    id: "hk-vp9a1-k",
    brand: HKB,
    model: "VP9A1 K",
    family: "HK VP9",
    generation: "A1",
    variant: "K",
    type: "handgun.striker",
    caliber: "9mm Luger",
    action: "Striker-fired semi-automatic",
    barrelLengthIn: 4.09,
    summary:
      "Compact K-size version of the VP9A1 with a 4.09-inch barrel, listed on HK's own product page.",
    loadout: {},
    finishes: {},
    interfaces: {},
    regulatory: [HG],
    ...hk("https://hk-usa.com/product/vp9-a1-k/", "VP9A1 K"),
    lastVerified: TODAY,
  },
  {
    id: "hk-p30l",
    brand: HKB,
    model: "P30L",
    family: "HK P30",
    variant: "L",
    type: "handgun.hammer",
    caliber: "9mm Luger",
    action: "Double/single-action semi-automatic",
    barrelLengthIn: 4.45,
    summary:
      "Long-slide P30 with a 4.45-inch barrel; HK also lists it in .40 S&W.",
    loadout: {},
    finishes: {},
    interfaces: {},
    regulatory: [HG],
    ...hk("https://hk-usa.com/product/p30l/", "P30L"),
    lastVerified: TODAY,
  },
  {
    id: "hk-p2000",
    brand: HKB,
    model: "P2000",
    family: "HK P2000",
    type: "handgun.hammer",
    caliber: "9mm Luger",
    action: "Double/single-action semi-automatic",
    barrelLengthIn: 3.66,
    summary:
      "Discontinued duty-size HK pistol with a barrel of about 3.66 inches, per HK's operator manual.",
    loadout: {},
    finishes: {},
    interfaces: {},
    regulatory: [HG],
    ...hk(
      "https://hk-usa.com/wp-content/uploads/2026/05/P2000-P2000SK-Operators-Manual-5.12.2026-FINAL.pdf",
      "P2000 and P2000SK Operator's Manual"
    ),
    lastVerified: TODAY,
  },
  {
    id: "hk-mark-23",
    brand: HKB,
    model: "Mark 23",
    family: "HK Mark 23",
    type: "handgun.hammer",
    caliber: ".45 ACP",
    action: "Single-action semi-automatic",
    barrelLengthIn: 5.87,
    summary:
      "Large-frame .45 ACP HK pistol with a 5.87-inch barrel, covered by HK's Mark 23 operator manual.",
    loadout: {},
    finishes: {},
    interfaces: {},
    regulatory: [HG],
    ...hk(
      "https://hk-usa.com/wp-content/uploads/2023/09/Mark-23-Operators-Manual-5-26-21.pdf",
      "Mark 23 Operator's Manual"
    ),
    lastVerified: TODAY,
  },
  {
    id: "sig-sauer-p320-m17",
    brand: SS,
    model: "P320 M17",
    family: "SIG P320",
    variant: "M17",
    type: "handgun.striker",
    caliber: "9mm Luger",
    action: "Striker-fired semi-automatic",
    barrelLengthIn: 4.7,
    summary:
      "Full-size 9mm P320 in the M17 configuration, with a barrel of about 4.7 inches.",
    loadout: {},
    finishes: {},
    interfaces: {},
    regulatory: [HG],
    ...sig(
      "https://www.sigsauer.com/p320-m17.html",
      "P320-M17 9mm Luger Pistol"
    ),
    lastVerified: TODAY,
  },
  {
    id: "sig-sauer-p320-m18",
    brand: SS,
    model: "P320 M18",
    family: "SIG P320",
    variant: "M18",
    type: "handgun.striker",
    caliber: "9mm Luger",
    action: "Striker-fired semi-automatic",
    barrelLengthIn: 3.9,
    summary:
      "Compact 9mm P320 in the M18 configuration, with a barrel of about 3.9 inches.",
    loadout: {},
    finishes: {},
    interfaces: {},
    regulatory: [HG],
    ...sig(
      "https://www.sigsauer.com/p320-m18.html",
      "P320-M18 9mm Luger Pistol"
    ),
    lastVerified: TODAY,
  },
  {
    id: "sig-sauer-p226-legion",
    brand: SS,
    model: "P226 Legion",
    family: "SIG P226",
    variant: "Legion",
    type: "handgun.hammer",
    caliber: "9mm Luger",
    action: "Double/single-action semi-automatic",
    capacity: "15",
    barrelLengthIn: 4.4,
    summary:
      "Legion-grade full-size P226 in 9mm with a 4.4-inch barrel and a 15-round magazine.",
    loadout: {},
    finishes: {},
    interfaces: {},
    regulatory: [HG, O10],
    ...sig(
      "https://www.sigsauer.com/p226-legion-full-size.html",
      "SIG LEGION P226 Full Size 9mm Pistol"
    ),
    lastVerified: TODAY,
  },
  {
    id: "walther-pdp-full-size-4-5",
    brand: WB,
    model: 'PDP Full Size 4.5"',
    family: "Walther PDP",
    variant: "Full Size, 4.5-inch barrel",
    type: "handgun.striker",
    caliber: "9mm Luger",
    action: "Striker-fired semi-automatic",
    capacity: "18",
    barrelLengthIn: 4.5,
    weightOz: 22.3,
    summary:
      "Full-size PDP with a 4.5-inch barrel and an 18-round standard magazine.",
    loadout: {},
    finishes: {},
    interfaces: {},
    regulatory: [HG, O10],
    ...wal(
      "https://waltherarms.com/defense/pdp-standard-full-size-4-5-in",
      "PDP Full Size 4.5 in"
    ),
    lastVerified: TODAY,
  },
  /* ---------------- SIG Sauer: researched ---------------- */
  {
    id: "sig-sauer-p320-full-size",
    brand: SS,
    model: "P320 Full-Size",
    family: "SIG P320",
    variant: "Full-Size",
    type: "handgun.striker",
    caliber: "9mm Luger",
    action: "Striker-fired semi-automatic",
    capacity: "17",
    barrelLengthIn: 4.7,
    summary:
      "Full-size version of SIG's modular P320, where the fire control unit moves between different grip modules and slides. Offered with 17-round or 10-round magazines.",
    loadout: {},
    finishes: {},
    interfaces: {},
    regulatory: [HG, O10, O15],
    ...sig(
      "https://www.sigsauer.com/p320-full-size.html",
      "P320 FULL-SIZE 9mm Luger Pistol"
    ),
    lastVerified: TODAY,
  },
  {
    id: "sig-sauer-p320-xcarry",
    brand: SS,
    model: "P320 XCARRY",
    family: "SIG P320",
    variant: "XCarry",
    type: "handgun.striker",
    caliber: "9mm Luger",
    action: "Striker-fired semi-automatic",
    capacity: "17",
    barrelLengthIn: 3.9,
    summary:
      "Carry-size P320 with a full-length grip and a shorter slide, sold with 17-round steel magazines and a 10-round option.",
    loadout: {},
    finishes: {},
    interfaces: {},
    regulatory: [HG, O10, O15],
    ...sig(
      "https://www.sigsauer.com/p320-xcarry.html",
      "P320-XCARRY 9mm Luger Pistol"
    ),
    lastVerified: TODAY,
  },
  {
    id: "sig-sauer-p320-xcarry-legion",
    brand: SS,
    model: "P320 XCARRY Legion",
    family: "SIG P320",
    variant: "XCarry Legion",
    type: "handgun.striker",
    caliber: "9mm Luger",
    action: "Striker-fired semi-automatic",
    capacity: "17",
    barrelLengthIn: 4.6,
    summary:
      "Upgraded XCarry in SIG's Legion trim, shipping with a threaded barrel and three 17-round steel magazines.",
    loadout: {},
    finishes: {},
    interfaces: {},
    regulatory: [HG, O10, O15, "barrel.threaded"],
    ...sig(
      "https://www.sigsauer.com/p320-xcarry-legion.html",
      "P320-XCARRY LEGION Pistol"
    ),
    lastVerified: TODAY,
  },
  {
    id: "sig-sauer-p320-xfive-legion",
    brand: SS,
    model: "P320 XFIVE Legion",
    family: "SIG P320",
    variant: "XFive Legion",
    type: "handgun.striker",
    caliber: "9mm Luger",
    action: "Striker-fired semi-automatic",
    barrelLengthIn: 5,
    summary:
      "Competition-oriented P320 in the Legion line, with a 5-inch match-grade bull barrel.",
    loadout: {},
    finishes: {},
    interfaces: {},
    regulatory: [HG, O10],
    ...sig(
      "https://www.sigsauer.com/blog/sig-sauer-introduces-ground-breaking-innovation-with-the-sig-sauer-p320-xfive-legion",
      "SIG SAUER P320 XFIVE Legion announcement"
    ),
    lastVerified: TODAY,
  },
  {
    id: "sig-sauer-p365x",
    brand: SS,
    model: "P365X",
    family: "SIG P365",
    variant: "X",
    type: "handgun.striker",
    caliber: "9mm Luger",
    action: "Striker-fired semi-automatic",
    capacity: "12",
    barrelLengthIn: 3.1,
    summary:
      "Micro-compact P365 with a longer grip than the original and a slide cut for an optic on some versions. Shown with two 12-round steel magazines.",
    loadout: {},
    finishes: {},
    interfaces: {},
    regulatory: [HG, O10],
    ...sig("https://www.sigsauer.com/p365x.html", "P365X 9mm Luger Pistol"),
    lastVerified: TODAY,
  },
  {
    id: "sig-sauer-p365-xmacro",
    brand: SS,
    model: "P365-XMACRO",
    family: "SIG P365",
    variant: "XMacro",
    type: "handgun.striker",
    caliber: "9mm Luger",
    action: "Striker-fired semi-automatic",
    capacity: "17",
    barrelLengthIn: 3.7,
    summary:
      "Larger-capacity P365 sized between a micro-compact and a compact, sold with two 17-round magazines.",
    loadout: {},
    finishes: {},
    interfaces: {},
    regulatory: [HG, O10, O15],
    ...sig(
      "https://www.sigsauer.com/p365-xmacro-1.html",
      "P365-XMACRO 9mm Luger Pistol"
    ),
    lastVerified: TODAY,
  },
  {
    id: "sig-sauer-p365-fuse",
    brand: SS,
    model: "P365-FUSE",
    family: "SIG P365",
    variant: "Fuse",
    type: "handgun.striker",
    caliber: "9mm Luger",
    action: "Striker-fired semi-automatic",
    capacity: "21",
    barrelLengthIn: 4.3,
    summary:
      "P365 variant with a 4.3-inch barrel and an optic-ready slide, offered with 10-round or 21-round magazines.",
    loadout: {},
    finishes: {},
    interfaces: {},
    regulatory: [HG, O10, O15],
    ...sig("https://www.sigsauer.com/p365-fuse.html", "P365-FUSE"),
    lastVerified: TODAY,
  },
  {
    id: "sig-sauer-p365-380",
    brand: SS,
    model: "P365-380",
    family: "SIG P365",
    variant: ".380 ACP",
    type: "handgun.striker",
    caliber: ".380 ACP",
    action: "Striker-fired semi-automatic",
    capacity: "10",
    barrelLengthIn: 3.1,
    summary:
      "P365 chambered in .380 ACP that shares its grip module and fire control unit with the 9mm P365, so the same holsters fit.",
    loadout: {},
    finishes: {},
    interfaces: {},
    regulatory: [HG],
    ...sig(
      "https://www.sigsauer.com/p365-380.html",
      "P365-380 380 AUTO Pistol"
    ),
    lastVerified: TODAY,
  },
  {
    id: "sig-sauer-p322",
    brand: SS,
    model: "P322",
    family: "SIG P322",
    type: "handgun.striker",
    caliber: ".22 LR",
    action: "Striker-fired semi-automatic",
    capacity: "20",
    barrelLengthIn: 4,
    summary:
      "Rimfire pistol with a 4-inch barrel and a 20-round magazine, with a 10-round version also listed.",
    loadout: {},
    finishes: {},
    interfaces: {},
    regulatory: [HG, O10, O15],
    ...sig("https://www.sigsauer.com/p322-22-1.html", "P322 22LR Pistol"),
    lastVerified: TODAY,
  },
  {
    id: "sig-sauer-p226-mk25",
    brand: SS,
    model: "P226 MK25",
    family: "SIG P226",
    variant: "MK25",
    type: "handgun.hammer",
    caliber: "9mm Luger",
    action: "Double/single-action semi-automatic",
    capacity: "15",
    barrelLengthIn: 4.4,
    summary:
      "Full-size P226 in the MK25 configuration, supplied with 15-round steel magazines and a 10-round version for restricted states.",
    loadout: {},
    finishes: {},
    interfaces: {},
    regulatory: [HG, O10],
    ...sig(
      "https://www.sigsauer.com/p226-mk25-full-size.html",
      "P226 MK25 9mm Luger Pistol"
    ),
    lastVerified: TODAY,
  },
  {
    id: "sig-sauer-mcx-spear-lt-762x39-16",
    brand: SS,
    model: 'MCX-SPEAR LT 7.62x39 16"',
    family: "SIG MCX",
    variant: "Spear LT, 7.62x39, 16-inch barrel",
    type: "rifle.modern",
    caliber: "7.62x39mm",
    action: "Gas-operated semi-automatic",
    barrelLengthIn: 16,
    summary:
      "Lightweight MCX-family rifle chambered in 7.62x39 with a 16-inch carbon steel barrel; the line offers swappable barrels and other calibers.",
    loadout: {},
    finishes: {},
    interfaces: {},
    regulatory: [RIFLE, SAR],
    ...sig(
      "https://www.sigsauer.com/mcx-spear-lt-1.html",
      'MCX-SPEAR LT 762x39 16" RIFLE'
    ),
    lastVerified: TODAY,
  },

  /* ---------------- Heckler & Koch: researched ---------------- */
  {
    id: "hk-vp9-match",
    brand: HKB,
    model: "VP9 Match",
    family: "HK VP9",
    variant: "Match",
    type: "handgun.striker",
    caliber: "9mm Luger",
    action: "Striker-fired semi-automatic",
    capacity: "17",
    barrelLengthIn: 5.51,
    summary:
      "Long-slide competition version of the VP9, with a 5.51-inch barrel. Magazines of 10, 17 or 20 rounds are listed.",
    loadout: {},
    finishes: {},
    interfaces: {},
    regulatory: [HG, O10, O15],
    ...hk("https://hk-usa.com/product/vp9-match/", "VP9 Match"),
    lastVerified: TODAY,
  },
  {
    id: "hk-vp9sk",
    brand: HKB,
    model: "VP9SK",
    family: "HK VP9",
    variant: "SK",
    type: "handgun.striker",
    caliber: "9mm Luger",
    action: "Striker-fired semi-automatic",
    summary:
      "Subcompact member of the VP9 family. HK USA now lists it as discontinued, so it is mostly a used-market model.",
    loadout: {},
    finishes: {},
    interfaces: {},
    regulatory: [HG],
    ...hk("https://hk-usa.com/product/vp9sk/", "VP9SK - Discontinued"),
    lastVerified: TODAY,
  },
  {
    id: "hk-p30",
    brand: HKB,
    model: "P30",
    family: "HK P30",
    type: "handgun.hammer",
    caliber: "9mm Luger",
    action: "Double/single-action semi-automatic",
    barrelLengthIn: 3.85,
    summary:
      "Duty-size HK pistol with a 3.85-inch barrel, offered in 9mm and .40 S&W. Magazines of 10 to 20 rounds are listed for the 9mm.",
    loadout: {},
    finishes: {},
    interfaces: {},
    regulatory: [HG, O10],
    ...hk("https://hk-usa.com/product/p30/", "P30"),
    lastVerified: TODAY,
  },
  {
    id: "hk-p30sk",
    brand: HKB,
    model: "P30SK",
    family: "HK P30",
    variant: "SK",
    type: "handgun.hammer",
    caliber: "9mm Luger",
    action: "Double/single-action semi-automatic",
    barrelLengthIn: 3.27,
    summary:
      "Subcompact P30 with a 3.27-inch barrel, sold with 10-, 12- or 15-round magazines in 9mm.",
    loadout: {},
    finishes: {},
    interfaces: {},
    regulatory: [HG, O10],
    ...hk("https://hk-usa.com/product/p30sk/", "P30SK"),
    lastVerified: TODAY,
  },
  {
    id: "hk-hk45",
    brand: HKB,
    model: "HK45",
    family: "HK HK45",
    type: "handgun.hammer",
    caliber: ".45 ACP",
    action: "Double/single-action semi-automatic",
    barrelLengthIn: 4.46,
    summary: "Full-size .45 ACP pistol from HK with a 4.46-inch barrel.",
    loadout: {},
    finishes: {},
    interfaces: {},
    regulatory: [HG],
    ...hk("https://hk-usa.com/product/hk45/", "HK45"),
    lastVerified: TODAY,
  },
  {
    id: "hk-hk45-compact",
    brand: HKB,
    model: "HK45 Compact",
    family: "HK HK45",
    variant: "Compact",
    type: "handgun.hammer",
    caliber: ".45 ACP",
    action: "Double/single-action semi-automatic",
    capacity: "8",
    summary:
      "Smaller HK45 with a slimmer grip, shipped with an 8-round standard magazine.",
    loadout: {},
    finishes: {},
    interfaces: {},
    regulatory: [HG],
    ...hk("https://hk-usa.com/product/hk45-compact/", "HK45 COMPACT"),
    lastVerified: TODAY,
  },
  {
    id: "hk-sp5k-pdw",
    brand: HKB,
    model: "SP5K-PDW",
    family: "HK SP5",
    variant: "SP5K-PDW",
    type: "handgun.large",
    caliber: "9mm Luger",
    action: "Semi-automatic, roller-delayed blowback",
    capacity: "30",
    barrelLengthIn: 4.5,
    summary:
      "Civilian semi-automatic pistol version of the MP5K, with a 4.5-inch barrel and magazines of 10, 15 or 30 rounds.",
    loadout: {},
    finishes: {},
    interfaces: {},
    regulatory: [HG, O10, O15],
    ...hk("https://hk-usa.com/product/sp5k-pdw/", "SP5K-PDW"),
    lastVerified: TODAY,
  },
  {
    id: "hk-sp5",
    brand: HKB,
    model: "SP5",
    family: "HK SP5",
    type: "handgun.large",
    caliber: "9mm Luger",
    action: "Semi-automatic, roller-delayed blowback",
    summary:
      "Civilian pistol built on the MP5 layout, made at HK's Oberndorf factory in 9mm.",
    loadout: {},
    finishes: {},
    interfaces: {},
    regulatory: [HG],
    ...hk("https://hk-usa.com/product/sp5/", "SP5"),
    lastVerified: TODAY,
  },
  {
    id: "hk-mr556-a4-pistol-11",
    brand: HKB,
    model: 'MR556 A4 Pistol 11"',
    family: "HK MR556",
    generation: "A4",
    variant: "Pistol, 11-inch barrel",
    type: "handgun.large",
    caliber: "5.56x45mm NATO",
    action: "Gas-operated short-stroke piston semi-automatic",
    capacity: "30",
    barrelLengthIn: 11,
    msrpUsd: 4299,
    summary:
      "Pistol-configuration MR556 A4 with an 11-inch barrel and ambidextrous controls. Magazines of 10 or 30 rounds are listed.",
    loadout: {},
    finishes: {},
    interfaces: {},
    regulatory: [HG, O10, O15],
    ...hk(
      "https://hk-usa.com/product/mr556-a4-pistol-11/",
      'MR556 A4 Pistol 11"'
    ),
    lastVerified: TODAY,
  },

  /* ---------------- Walther: researched ---------------- */
  {
    id: "walther-pdp-f-series-pro-3-5",
    brand: WB,
    model: 'PDP F-Series Pro 3.5"',
    family: "Walther PDP",
    variant: "F-Series Pro, 3.5-inch barrel",
    type: "handgun.striker",
    caliber: "9mm Luger",
    action: "Striker-fired semi-automatic",
    capacity: "18",
    barrelLengthIn: 3.5,
    summary:
      "Smaller-frame PDP in the F-Series Pro trim with a 3.5-inch barrel, supplied with 10- or 18-round magazines.",
    loadout: {},
    finishes: {},
    interfaces: {},
    regulatory: [HG, O10, O15],
    ...wal(
      "https://waltherarms.com/defense/pdp/pdp-f-series-pro-3-5-in",
      'PDP F-Series Pro 3.5"'
    ),
    lastVerified: TODAY,
  },
  {
    id: "walther-pdp-steel-frame-match-full-size-5",
    brand: WB,
    model: 'PDP Steel Frame Match Full Size 5"',
    family: "Walther PDP",
    variant: "Steel Frame Match, Full Size, 5-inch barrel",
    type: "handgun.striker",
    caliber: "9mm Luger",
    action: "Striker-fired semi-automatic",
    capacity: "20",
    barrelLengthIn: 5,
    summary:
      "Competition-oriented PDP with a steel frame and a 5-inch barrel, with 10- or 20-round magazines.",
    loadout: {},
    finishes: {},
    interfaces: {},
    regulatory: [HG, O10, O15],
    ...wal(
      "https://waltherarms.com/defense/pdp/match/pdp-steel-frame-match-full-size-5-in",
      'PDP Steel Frame Match Full Size 5"'
    ),
    lastVerified: TODAY,
  },
  {
    id: "walther-pdp-pro",
    brand: WB,
    model: "PDP Pro",
    family: "Walther PDP",
    variant: "Pro",
    type: "handgun.striker",
    caliber: "9mm Luger",
    action: "Striker-fired semi-automatic",
    summary:
      "Pro trim of the PDP striker-fired 9mm pistol line, listed on Walther's own PDP pages.",
    loadout: {},
    finishes: {},
    interfaces: {},
    regulatory: [HG],
    ...wal("https://waltherarms.com/defense/pdp/pro", "PDP Pro"),
    lastVerified: TODAY,
  },
  {
    id: "walther-pdp-steel-frame",
    brand: WB,
    model: "PDP Steel Frame",
    family: "Walther PDP",
    variant: "Steel Frame",
    type: "handgun.striker",
    caliber: "9mm Luger",
    action: "Striker-fired semi-automatic",
    summary:
      "Steel-framed PDP. Walther's defense page shows the Steel Frame models at a higher price than standard PDPs.",
    loadout: {},
    finishes: {},
    interfaces: {},
    regulatory: [HG],
    ...wal(
      "https://waltherarms.com/defense/pdp/steel-frame",
      "PDP Steel Frame"
    ),
    lastVerified: TODAY,
  },
  {
    id: "walther-pps-m2-3-2",
    brand: WB,
    model: 'PPS M2 3.2" 7RD',
    family: "Walther PPS",
    generation: "M2",
    type: "handgun.striker",
    caliber: "9mm Luger",
    action: "Striker-fired semi-automatic",
    capacity: "7",
    barrelLengthIn: 3.2,
    summary:
      "Slim single-stack 9mm carry pistol with a 3.2-inch barrel and a 7-round magazine; an 8-round version is also listed.",
    loadout: {},
    finishes: {},
    interfaces: {},
    regulatory: [HG],
    ...wal("https://waltherarms.com/firearms/pps/pps-m2", 'PPS 3.2" 7RD 9MM'),
    lastVerified: TODAY,
  },
  {
    id: "walther-p22",
    brand: WB,
    model: "P22",
    family: "Walther P22",
    type: "handgun.striker",
    caliber: ".22 LR",
    action: "Semi-automatic",
    capacity: "10",
    barrelLengthIn: 3.42,
    summary:
      "Compact .22 LR plinking pistol with a 10-round magazine and a barrel threaded for suppressor use.",
    loadout: {},
    finishes: {},
    interfaces: {},
    regulatory: [HG],
    ...wal("https://waltherarms.com/defense/p22", "P22"),
    lastVerified: TODAY,
  },
  {
    id: "walther-wmp",
    brand: WB,
    model: "WMP",
    family: "Walther WMP",
    type: "handgun.striker",
    caliber: ".22 WMR",
    action: "Semi-automatic",
    capacity: "15",
    barrelLengthIn: 4.5,
    summary:
      "Rimfire pistol chambered in .22 Magnum with a 4.5-inch barrel and magazines of 10 or 15 rounds.",
    loadout: {},
    finishes: {},
    interfaces: {},
    regulatory: [HG, O10],
    ...wal("https://waltherarms.com/defense/wmp", "WMP"),
    lastVerified: TODAY,
  },
  {
    id: "walther-ppk-s-380",
    brand: WB,
    model: "PPK/S .380 ACP",
    family: "Walther PPK",
    variant: "PPK/S, .380 ACP",
    type: "handgun.hammer",
    caliber: ".380 ACP",
    action: "Double/single-action semi-automatic",
    capacity: "7",
    summary:
      "Classic Walther PPK/S in .380 ACP with a 7-round magazine; the same page lists .32 ACP and .22 LR versions.",
    loadout: {},
    finishes: {},
    interfaces: {},
    regulatory: [HG],
    ...wal("https://waltherarms.com/legacy/ppk-s", "PPK/S"),
    lastVerified: TODAY,
  },
  {
    id: "walther-ppq-m2",
    brand: WB,
    model: "PPQ M2",
    family: "Walther PPQ",
    generation: "M2",
    type: "handgun.striker",
    caliber: "9mm Luger",
    action: "Striker-fired semi-automatic",
    capacity: "15",
    summary:
      "Striker-fired Walther duty pistol with a push-button magazine release; the 15-round magazine is shared with the PDP Compact.",
    loadout: {},
    finishes: {},
    interfaces: {},
    regulatory: [HG, O10],
    ...wal("https://waltherarms.com/firearms/ppq", "PPQ"),
    lastVerified: TODAY,
  },

  /* ---------------- SIG Sauer: listed ---------------- */
  listed(
    "sig-sauer-p320-compact",
    SS,
    "P320 Compact",
    "SIG P320",
    "handgun.striker",
    { variant: "Compact" }
  ),
  listed(
    "sig-sauer-p320-carry",
    SS,
    "P320 Carry",
    "SIG P320",
    "handgun.striker",
    { variant: "Carry" }
  ),
  listed(
    "sig-sauer-p320-xfive",
    SS,
    "P320 XFIVE",
    "SIG P320",
    "handgun.striker",
    { variant: "XFive" }
  ),
  listed(
    "sig-sauer-p320-legion",
    SS,
    "P320 Legion",
    "SIG P320",
    "handgun.striker",
    { variant: "Legion" }
  ),
  listed(
    "sig-sauer-p320-axg-legion",
    SS,
    "P320 AXG Legion",
    "SIG P320",
    "handgun.striker",
    { variant: "AXG Legion" }
  ),
  listed(
    "sig-sauer-p320-axg-pro",
    SS,
    "P320 AXG Pro",
    "SIG P320",
    "handgun.striker",
    { variant: "AXG Pro" }
  ),
  listed(
    "sig-sauer-p320-xten",
    SS,
    "P320-XTEN",
    "SIG P320",
    "handgun.striker",
    { variant: "XTEN" }
  ),
  listed(
    "sig-sauer-p320-rxp-xcarry",
    SS,
    "P320 RXP XCarry",
    "SIG P320",
    "handgun.striker",
    { variant: "RXP XCarry" }
  ),
  listed(
    "sig-sauer-p320-spectre-comp",
    SS,
    "P320 Spectre Comp",
    "SIG P320",
    "handgun.striker",
    { variant: "Spectre Comp" }
  ),
  listed("sig-sauer-p365", SS, "P365", "SIG P365", "handgun.striker"),
  listed(
    "sig-sauer-p365-xl-spectre-comp",
    SS,
    "P365XL Spectre Comp",
    "SIG P365",
    "handgun.striker",
    { variant: "XL Spectre Comp" }
  ),
  listed(
    "sig-sauer-p365-axg-legion",
    SS,
    "P365 AXG Legion",
    "SIG P365",
    "handgun.striker",
    { variant: "AXG Legion" }
  ),
  listed(
    "sig-sauer-p365-xmacro-comp",
    SS,
    "P365-XMACRO Comp",
    "SIG P365",
    "handgun.striker",
    { variant: "XMacro Comp" }
  ),
  listed("sig-sauer-p226", SS, "P226", "SIG P226", "handgun.hammer"),
  listed(
    "sig-sauer-p226-x-five",
    SS,
    "P226 X-Five",
    "SIG P226",
    "handgun.hammer",
    { variant: "X-Five" }
  ),
  listed("sig-sauer-p229", SS, "P229", "SIG P229", "handgun.hammer"),
  listed(
    "sig-sauer-p229-legion",
    SS,
    "P229 Legion",
    "SIG P229",
    "handgun.hammer",
    { variant: "Legion" }
  ),
  listed("sig-sauer-p220", SS, "P220", "SIG P220", "handgun.hammer"),
  listed(
    "sig-sauer-p220-legion",
    SS,
    "P220 Legion",
    "SIG P220",
    "handgun.hammer",
    { variant: "Legion" }
  ),
  listed("sig-sauer-p210", SS, "P210", "SIG P210", "handgun.hammer"),
  listed("sig-sauer-p211-gto", SS, "P211-GTO", "SIG P211", "handgun.1911"),
  listed(
    "sig-sauer-1911-we-the-people",
    SS,
    "1911 We The People",
    "SIG 1911",
    "handgun.1911",
    { variant: "We The People" }
  ),
  listed("sig-sauer-1911-max", SS, "1911 Max", "SIG 1911", "handgun.1911", {
    variant: "Max",
  }),
  listed("sig-sauer-mcx-spear", SS, "MCX-SPEAR", "SIG MCX", "rifle.modern", {
    variant: "Spear",
  }),
  listed(
    "sig-sauer-mcx-spear-lt",
    SS,
    "MCX-SPEAR LT",
    "SIG MCX",
    "rifle.modern",
    { variant: "Spear LT" }
  ),
  listed(
    "sig-sauer-mcx-regulator",
    SS,
    "MCX-Regulator",
    "SIG MCX",
    "rifle.modern",
    { variant: "Regulator" }
  ),
  listed(
    "sig-sauer-mcx-rattler-lt",
    SS,
    "MCX-RATTLER LT",
    "SIG MCX",
    "handgun.large",
    { variant: "Rattler LT" }
  ),
  listed("sig-sauer-mpx-k", SS, "MPX K", "SIG MPX", "handgun.large", {
    variant: "K",
  }),
  listed("sig-sauer-mpx-carbine", SS, "MPX Carbine", "SIG MPX", "rifle.pcc", {
    variant: "Carbine",
  }),
  listed(
    "sig-sauer-m400-switchblade",
    SS,
    "M400 Switchblade",
    "SIG M400",
    "rifle.ar",
    { variant: "Switchblade" }
  ),
  listed("sig-sauer-716i-tread", SS, "716i Tread", "SIG 716i", "rifle.ar10", {
    variant: "Tread",
  }),
  listed("sig-sauer-cross", SS, "CROSS", "SIG CROSS", "rifle.bolt"),

  /* ---------------- Heckler & Koch: listed ---------------- */
  listed("hk-vp9", HKB, "VP9", "HK VP9", "handgun.striker"),
  listed("hk-vp9-tactical", HKB, "VP9 Tactical", "HK VP9", "handgun.striker", {
    variant: "Tactical",
  }),
  listed("hk-vp9l", HKB, "VP9L", "HK VP9", "handgun.striker", { variant: "L" }),
  listed("hk-usp9", HKB, "USP9", "HK USP", "handgun.hammer", {
    variant: "9mm",
  }),
  listed("hk-usp40", HKB, "USP40", "HK USP", "handgun.hammer", {
    variant: ".40 S&W",
  }),
  listed("hk-usp45", HKB, "USP45", "HK USP", "handgun.hammer", {
    variant: ".45 ACP",
  }),
  listed("hk-usp-compact", HKB, "USP Compact", "HK USP", "handgun.hammer", {
    variant: "Compact",
  }),
  listed("hk-usp-tactical", HKB, "USP Tactical", "HK USP", "handgun.hammer", {
    variant: "Tactical",
  }),
  listed("hk-usp-expert", HKB, "USP Expert", "HK USP", "handgun.hammer", {
    variant: "Expert",
  }),
  listed("hk-p2000sk", HKB, "P2000SK", "HK P2000", "handgun.hammer", {
    variant: "SK",
  }),
  listed("hk-cc9", HKB, "CC9", "HK SP5", "handgun.large", { variant: "CC9" }),
  listed("hk-mr556-a4", HKB, "MR556 A4", "HK MR556", "rifle.ar", {
    generation: "A4",
  }),
  listed("hk-mr762-a4", HKB, "MR762 A4", "HK MR762", "rifle.ar10", {
    generation: "A4",
  }),
  listed("hk-usc", HKB, "USC", "HK USC", "rifle.pcc"),

  /* ---------------- Walther: listed ---------------- */
  listed(
    "walther-pdp-full-size-4",
    WB,
    'PDP Full Size 4"',
    "Walther PDP",
    "handgun.striker",
    { variant: "Full Size, 4-inch barrel" }
  ),
  listed(
    "walther-pdp-full-size-5",
    WB,
    'PDP Full Size 5"',
    "Walther PDP",
    "handgun.striker",
    { variant: "Full Size, 5-inch barrel" }
  ),
  listed(
    "walther-pdp-compact-3-5",
    WB,
    'PDP Compact 3.5"',
    "Walther PDP",
    "handgun.striker",
    { variant: "Compact, 3.5-inch barrel" }
  ),
  listed(
    "walther-pdp-f-series-pro-4",
    WB,
    'PDP F-Series Pro 4"',
    "Walther PDP",
    "handgun.striker",
    { variant: "F-Series Pro, 4-inch barrel" }
  ),
  listed(
    "walther-pdp-match",
    WB,
    "PDP Match",
    "Walther PDP",
    "handgun.striker",
    { variant: "Match" }
  ),
  listed("walther-ppq-m1", WB, "PPQ M1", "Walther PPQ", "handgun.striker", {
    generation: "M1",
  }),
  listed("walther-p99", WB, "P99", "Walther P99", "handgun.striker"),
  listed("walther-ppk", WB, "PPK", "Walther PPK", "handgun.hammer"),
  listed(
    "walther-ppk-s-22lr",
    WB,
    "PPK/S .22 LR",
    "Walther PPK",
    "handgun.hammer",
    { variant: "PPK/S, .22 LR" }
  ),
  listed(
    "walther-pps-m2-8rd",
    WB,
    'PPS M2 3.2" 8RD',
    "Walther PPS",
    "handgun.striker",
    { generation: "M2", variant: "8-round" }
  ),
  listed("walther-ccp-m2", WB, "CCP M2", "Walther CCP", "handgun.striker", {
    generation: "M2",
  }),
];
