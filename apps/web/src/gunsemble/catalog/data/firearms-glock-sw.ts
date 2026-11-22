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

type FirearmInput = z.input<typeof Firearm>;
type Type = FirearmInput["type"];

const HG = "firearm.handgun" as const;
const RIFLE = ["firearm.rifle", "firearm.semi-auto-rifle"] as const;
const B = "https://us.glock.com/en/products/";
const SW = "https://www.smith-wesson.com/product/";

const STRIKER_ACTION = "Striker-fired semi-automatic";

interface GlockArgs {
  id: string;
  model: string;
  family: string;
  generation?: string;
  variant?: string;
  path: string;
  caliber: string;
  capacity?: string;
  barrel?: number;
  weight?: number;
  summary: string;
  over10?: boolean;
}

function glock(a: GlockArgs): FirearmInput {
  return {
    id: a.id,
    brand: "Glock",
    model: a.model,
    family: a.family,
    ...(a.generation ? { generation: a.generation } : {}),
    ...(a.variant ? { variant: a.variant } : {}),
    type: "handgun.striker",
    caliber: a.caliber,
    action: STRIKER_ACTION,
    ...(a.capacity ? { capacity: a.capacity } : {}),
    ...(a.barrel ? { barrelLengthIn: a.barrel } : {}),
    ...(a.weight ? { weightOz: a.weight } : {}),
    summary: a.summary,
    loadout: {},
    finishes: {},
    regulatory: a.over10 ? [HG, "magazine.over-10"] : [HG],
    ...mfr("Glock", "glock", B + a.path, a.model),
    lastVerified: TODAY,
  };
}

function listed(
  id: string,
  brand: string,
  model: string,
  family: string,
  type: Type,
  extra: { generation?: string; variant?: string } = {}
): FirearmInput {
  const tag = type.startsWith("handgun")
    ? "firearm.handgun"
    : type.startsWith("shotgun")
      ? "firearm.shotgun"
      : "firearm.rifle";
  return {
    id,
    brand,
    model,
    family,
    ...extra,
    type,
    status: "listed",
    regulatory: [tag],
    lastVerified: TODAY,
  } as FirearmInput;
}

const gl = (
  id: string,
  model: string,
  family: string,
  generation?: string,
  variant?: string
) =>
  listed(id, "Glock", model, family, "handgun.striker", {
    ...(generation ? { generation } : {}),
    ...(variant ? { variant } : {}),
  });

const sw = (
  id: string,
  model: string,
  family: string,
  type: Type,
  generation?: string,
  variant?: string
) =>
  listed(id, "Smith & Wesson", model, family, type, {
    ...(generation ? { generation } : {}),
    ...(variant ? { variant } : {}),
  });

interface SwArgs {
  id: string;
  model: string;
  family: string;
  generation?: string;
  variant?: string;
  type: Type;
  url: string;
  caliber: string;
  action: string;
  capacity?: string;
  barrel?: number;
  weight?: number;
  msrp?: number;
  summary: string;
  regulatory: FirearmInput["regulatory"];
}

function swRec(a: SwArgs): FirearmInput {
  return {
    id: a.id,
    brand: "Smith & Wesson",
    model: a.model,
    family: a.family,
    ...(a.generation ? { generation: a.generation } : {}),
    ...(a.variant ? { variant: a.variant } : {}),
    type: a.type,
    caliber: a.caliber,
    action: a.action,
    ...(a.capacity ? { capacity: a.capacity } : {}),
    ...(a.barrel ? { barrelLengthIn: a.barrel } : {}),
    ...(a.weight ? { weightOz: a.weight } : {}),
    ...(a.msrp ? { msrpUsd: a.msrp } : {}),
    summary: a.summary,
    loadout: {},
    finishes: {},
    regulatory: a.regulatory,
    ...mfr("Smith & Wesson", "smith-wesson", a.url, a.model),
    lastVerified: TODAY,
  };
}

const REVOLVER = "Double-action revolver";
const MM9 = "9mm Luger";

/** Glock and Smith & Wesson. */
export const FIREARMS_GLOCK_SW: FirearmInput[] = [
  /* ---- upgraded from listed ---- */
  {
    id: "glock-17-gen4",
    brand: "Glock",
    model: "G17 Gen4",
    family: "Glock 17",
    generation: "Gen4",
    type: "handgun.striker",
    caliber: "9mm Luger",
    action: "Striker-fired semi-automatic",
    capacity: "17",
    barrelLengthIn: 4.49,
    summary:
      "Fourth-generation Glock 17 with a 4.49-inch barrel and a standard 17-round magazine; other sizes are optional.",
    loadout: {},
    finishes: {},
    interfaces: {},
    regulatory: [HG, "magazine.over-10"],
    ...mfr(
      "Glock",
      "glock",
      "https://us.glock.com/Products/G17%20Gen4",
      "G17 Gen4"
    ),
    lastVerified: TODAY,
  },
  {
    id: "glock-23-gen3",
    brand: "Glock",
    model: "G23",
    family: "Glock 23",
    generation: "Gen3",
    type: "handgun.striker",
    caliber: ".40 S&W",
    action: "Striker-fired semi-automatic",
    capacity: "13",
    barrelLengthIn: 4.02,
    summary:
      "Compact .40 S&W Glock with a 4.02-inch barrel and a standard 13-round magazine.",
    loadout: {},
    finishes: {},
    interfaces: {},
    regulatory: [HG],
    ...mfr(
      "Glock",
      "glock",
      "https://us.glock.com/en/products/law-enforcement/pistols/g23",
      "G23"
    ),
    lastVerified: TODAY,
  },
  {
    id: "smith-wesson-governor",
    brand: "Smith & Wesson",
    model: "Governor",
    family: "S&W Governor",
    type: "handgun.revolver",
    caliber: ".45 Colt",
    action: "Double-action revolver",
    capacity: "6",
    barrelLengthIn: 2.75,
    summary:
      "Six-shot scandium-frame revolver with a 2.75-inch barrel that S&W lists for .410 shot shells, .45 Colt and .45 ACP.",
    loadout: {},
    finishes: {},
    interfaces: {},
    regulatory: [HG],
    ...mfr(
      "Smith & Wesson",
      "smith-wesson",
      "https://smith-wesson.com/firearms/model-governor-0",
      "Model Governor"
    ),
    lastVerified: TODAY,
  },
  /* ================= Glock: researched ================= */
  glock({
    id: "glock-19-gen3",
    model: "G19",
    family: "Glock 19",
    generation: "Gen3",
    path: "law-enforcement/pistols/g19",
    caliber: MM9,
    capacity: "15",
    barrel: 4.02,
    summary:
      "The original-generation compact Glock, sized between the full-size 17 and the subcompact 26. Glock lists it with a 15-round standard magazine.",
    over10: true,
  }),
  glock({
    id: "glock-19-gen4",
    model: "G19 Gen4",
    family: "Glock 19",
    generation: "Gen4",
    path: "law-enforcement/pistols/g19-gen4",
    caliber: MM9,
    barrel: 4.02,
    weight: 21.16,
    summary:
      "Gen4 compact Glock with the swappable back strap system for different hand sizes. Weight shown is without a magazine.",
  }),
  glock({
    id: "glock-19-gen5",
    model: "G19 Gen5",
    family: "Glock 19",
    generation: "Gen5",
    path: "law-enforcement/pistols/g19-gen5",
    caliber: MM9,
    capacity: "15",
    barrel: 4.02,
    summary:
      "Gen5 compact Glock with a plain slide that has no optic cut. Glock lists larger optional magazines up to 33 rounds.",
    over10: true,
  }),
  glock({
    id: "glock-19x",
    model: "G19X",
    family: "Glock 19",
    variant: "G19X crossover",
    path: "law-enforcement/pistols/g19x",
    caliber: MM9,
    capacity: "17",
    barrel: 4.02,
    summary:
      "Crossover model that pairs a compact slide with a full-size frame, so it holds more rounds than the standard 19.",
    over10: true,
  }),
  glock({
    id: "glock-45",
    model: "G45",
    family: "Glock 19",
    variant: "G45",
    path: "law-enforcement/pistols/g45",
    caliber: MM9,
    capacity: "17",
    barrel: 4.02,
    summary:
      "Compact-slide pistol on a full-size frame, in the same layout as the 19X but with a different finish and sights.",
    over10: true,
  }),
  glock({
    id: "glock-17-gen5-mos",
    model: "G17 Gen5 MOS",
    family: "Glock 17",
    generation: "Gen5",
    variant: "MOS",
    path: "law-enforcement/pistols/g17-gen5-mos",
    caliber: MM9,
    capacity: "17",
    barrel: 4.49,
    weight: 22.05,
    summary:
      "Full-size Gen5 Glock with a slide machined for mounting miniature red dot sights. Weight shown is without a magazine.",
    over10: true,
  }),
  glock({
    id: "glock-17-gen4-mos",
    model: "G17 Gen4 MOS",
    family: "Glock 17",
    generation: "Gen4",
    variant: "MOS",
    path: "law-enforcement/pistols/g17-gen4-mos",
    caliber: MM9,
    barrel: 4.49,
    weight: 22.05,
    summary:
      "Full-size Gen4 Glock with the Modular Optic System slide cut for mounting a miniature reflex sight.",
  }),
  glock({
    id: "glock-34-gen5-mos",
    model: "G34 Gen5 MOS",
    family: "Glock 34",
    generation: "Gen5",
    variant: "MOS",
    path: "law-enforcement/pistols/g34-gen5-mos",
    caliber: MM9,
    capacity: "17",
    barrel: 5.31,
    weight: 23.46,
    summary:
      "Long-slide competition-size Gen5 with an optic-ready slide. Weight shown is without a magazine.",
    over10: true,
  }),
  glock({
    id: "glock-34-gen4-mos",
    model: "G34 Gen4 MOS",
    family: "Glock 34",
    generation: "Gen4",
    variant: "MOS",
    path: "law-enforcement/pistols/g34-gen4-mos",
    caliber: MM9,
    barrel: 5.31,
    weight: 23.28,
    summary:
      "Long-slide Gen4 aimed at competition and range use, with the MOS slide cut for a miniature red dot.",
  }),
  glock({
    id: "glock-35-gen4-mos",
    model: "G35 Gen4 MOS",
    family: "Glock 35",
    generation: "Gen4",
    variant: "MOS",
    path: "law-enforcement/pistols/g35-gen4-mos",
    caliber: ".40 S&W",
    capacity: "15",
    barrel: 5.31,
    weight: 24.87,
    summary:
      "Long-slide .40 S&W Gen4 with an optic-ready slide, the .40 counterpart of the 34.",
    over10: true,
  }),
  glock({
    id: "glock-26",
    model: "G26",
    family: "Glock 26",
    generation: "Gen3",
    path: "law-enforcement/pistols/g26",
    caliber: MM9,
    capacity: "10",
    barrel: 3.43,
    summary:
      "Subcompact 9mm Glock with a short grip, widely used as a carry gun. Larger optional magazines are available.",
  }),
  glock({
    id: "glock-27",
    model: "G27",
    family: "Glock 27",
    generation: "Gen3",
    path: "law-enforcement/pistols/g27",
    caliber: ".40 S&W",
    capacity: "9",
    summary: "Subcompact .40 S&W Glock on the same compact frame as the 26.",
  }),
  glock({
    id: "glock-42",
    model: "G42",
    family: "Glock 42",
    path: "commercial-firearms/pistols/g42",
    caliber: ".380 ACP",
    barrel: 3.25,
    summary:
      "Slim, small-framed .380 Auto pistol, the smallest Glock in the range.",
  }),
  glock({
    id: "glock-43",
    model: "G43",
    family: "Glock 43",
    path: "commercial-firearms/pistols/g43",
    caliber: MM9,
    capacity: "6",
    barrel: 3.41,
    summary:
      "Single-stack subcompact 9mm built for concealed carry, with a six-round magazine.",
  }),
  glock({
    id: "glock-43x",
    model: "G43X",
    family: "Glock 43X",
    path: "commercial-firearms/pistols/g43x-us",
    caliber: MM9,
    capacity: "10",
    barrel: 3.41,
    weight: 16.4,
    summary:
      "Slimline 9mm with a longer grip than the 43, holding ten rounds. Weight shown is without a magazine.",
  }),
  glock({
    id: "glock-48",
    model: "G48",
    family: "Glock 48",
    path: "commercial-firearms/pistols/g48",
    caliber: MM9,
    capacity: "10",
    barrel: 4.17,
    summary:
      "Slimline 9mm with a slide close to the 19's length but a much narrower frame.",
  }),
  glock({
    id: "glock-44",
    model: "G44",
    family: "Glock 44",
    path: "law-enforcement/pistols/g44",
    caliber: ".22 LR",
    capacity: "10",
    barrel: 4.02,
    weight: 12.63,
    summary:
      "Rimfire pistol sized like the 19, useful for low-cost practice. Glock lists 10-round and 15-round magazines; weight is without a magazine.",
  }),
  glock({
    id: "glock-20-gen4",
    model: "G20 Gen4",
    family: "Glock 20",
    generation: "Gen4",
    path: "law-enforcement/pistols/g20-gen4",
    caliber: "10mm Auto",
    capacity: "15",
    barrel: 4.61,
    summary:
      "Full-size 10mm Auto Glock with the Gen4 back strap system; a 10-round magazine is also listed.",
    over10: true,
  }),
  glock({
    id: "glock-21-gen4",
    model: "G21 Gen4",
    family: "Glock 21",
    generation: "Gen4",
    path: "law-enforcement/pistols/g21-gen4",
    caliber: ".45 ACP",
    capacity: "13",
    barrel: 4.61,
    weight: 26.28,
    summary:
      "Full-size .45 Auto Glock in the Gen4 configuration. Weight shown is without a magazine.",
  }),
  glock({
    id: "glock-29-gen4",
    model: "G29 Gen4",
    family: "Glock 29",
    generation: "Gen4",
    path: "law-enforcement/pistols/g29-gen4",
    caliber: "10mm Auto",
    capacity: "10",
    barrel: 3.78,
    summary:
      "Subcompact 10mm Auto Glock; a 15-round magazine is listed as an option.",
    over10: true,
  }),
  glock({
    id: "glock-29-gen5",
    model: "G29 Gen5",
    family: "Glock 29",
    generation: "Gen5",
    path: "law-enforcement/pistols/g29-gen5",
    caliber: "10mm Auto",
    summary:
      "Gen5 version of the subcompact 10mm, with the Glock Marksman Barrel.",
  }),
  glock({
    id: "glock-30-gen4",
    model: "G30 Gen4",
    family: "Glock 30",
    generation: "Gen4",
    path: "law-enforcement/pistols/g30-gen4",
    caliber: ".45 ACP",
    capacity: "10",
    barrel: 3.78,
    summary:
      "Subcompact .45 Auto Glock; Glock also lists 9-round and 13-round magazines.",
  }),
  glock({
    id: "glock-30-gen5",
    model: "G30 Gen5",
    family: "Glock 30",
    generation: "Gen5",
    path: "law-enforcement/pistols/g30-gen5",
    caliber: ".45 ACP",
    barrel: 3.78,
    summary: "Gen5 subcompact .45 Auto Glock with the Marksman Barrel.",
  }),
  glock({
    id: "glock-40-gen4-mos",
    model: "G40 Gen4 MOS",
    family: "Glock 40",
    generation: "Gen4",
    variant: "MOS",
    path: "law-enforcement/pistols/g40-gen4-mos",
    caliber: "10mm Auto",
    capacity: "15",
    barrel: 6.02,
    summary:
      "Long-slide 10mm Auto Glock with an optic-ready slide, aimed at hunting and competition.",
    over10: true,
  }),
  glock({
    id: "glock-41-gen4",
    model: "G41 Gen4",
    family: "Glock 41",
    generation: "Gen4",
    path: "law-enforcement/pistols/g41-gen4",
    caliber: ".45 ACP",
    capacity: "13",
    barrel: 5.31,
    summary:
      "Long-slide .45 Auto Glock for range and competition use; a 10-round magazine is also listed.",
    over10: true,
  }),

  /* ================= Glock: listed ================= */
  gl("glock-17-gen3", "G17", "Glock 17", "Gen3"),
  gl(
    "glock-17l-gen5-mos",
    "G17L Gen5 MOS",
    "Glock 17",
    "Gen5",
    "L long slide MOS"
  ),
  gl("glock-19-gen4-mos", "G19 Gen4 MOS", "Glock 19", "Gen4", "MOS"),
  gl("glock-45-mos", "G45 MOS", "Glock 19", undefined, "G45 MOS"),
  gl("glock-34-gen3", "G34", "Glock 34", "Gen3"),
  gl("glock-34-gen5", "G34 Gen5", "Glock 34", "Gen5"),
  gl("glock-35-gen3", "G35", "Glock 35", "Gen3"),
  gl("glock-22-gen3", "G22", "Glock 22", "Gen3"),
  gl("glock-22-gen4", "G22 Gen4", "Glock 22", "Gen4"),
  gl("glock-23-gen4", "G23 Gen4", "Glock 23", "Gen4"),
  gl("glock-26-gen4", "G26 Gen4", "Glock 26", "Gen4"),
  gl("glock-26-gen5", "G26 Gen5", "Glock 26", "Gen5"),
  gl("glock-26-gen5-mos", "G26 Gen5 MOS", "Glock 26", "Gen5", "MOS"),
  gl("glock-27-gen4", "G27 Gen4", "Glock 27", "Gen4"),
  gl("glock-48-mos", "G48 MOS", "Glock 48", undefined, "MOS"),
  gl("glock-20-gen3", "G20", "Glock 20", "Gen3"),
  gl("glock-20-sf", "G20 SF", "Glock 20", undefined, "SF short frame"),
  gl("glock-20-v-mos", "G20 V MOS", "Glock 20", undefined, "V MOS"),
  gl("glock-21-gen3", "G21", "Glock 21", "Gen3"),
  gl("glock-21-sf", "G21 SF", "Glock 21", undefined, "SF short frame"),
  gl("glock-29-sf", "G29 SF", "Glock 29", undefined, "SF short frame"),
  gl("glock-45-gen6", "G45 Gen6", "Glock 19", "Gen6", "G45"),
  gl("glock-45-v", "G45 V", "Glock 19", undefined, "G45 V"),

  /* ================= Smith & Wesson: researched ================= */
  swRec({
    id: "smith-wesson-mp9-m2-full-size-optics-ready",
    model: "M&P9 M2.0 Optics Ready Full Size",
    family: "S&W M&P9",
    generation: "M2.0",
    variant: "Full size, 4.25-inch barrel, optics ready",
    type: "handgun.striker",
    url: SW + "m-p-9-m2.0-optics-ready-full-size-series",
    caliber: MM9,
    action: STRIKER_ACTION,
    capacity: "17",
    barrel: 4.25,
    msrp: 699,
    summary:
      "Full-size M&P9 M2.0 with a slide cut for mounting red dots and the M2.0 trigger with a tactile reset.",
    regulatory: [HG, "magazine.over-10"],
  }),
  swRec({
    id: "smith-wesson-mp9-m2-3-6-compact-optics-ready",
    model: "M&P9 M2.0 3.6 Inch Optics Ready Compact",
    family: "S&W M&P9",
    generation: "M2.0",
    variant: "Compact, 3.6-inch barrel, optics ready",
    type: "handgun.striker",
    url: SW + "m-p-9-m2.0-3.6-inch-no-thumb-safety-optics-ready-compact-series",
    caliber: MM9,
    action: STRIKER_ACTION,
    capacity: "15",
    barrel: 3.6,
    msrp: 699,
    summary:
      "Shorter-barrel Compact M&P9 M2.0 on a full-size grip with swappable back straps, listed with no thumb safety.",
    regulatory: [HG, "magazine.over-10"],
  }),
  swRec({
    id: "smith-wesson-mp9-m2-metal",
    model: "M&P9 M2.0 Metal",
    family: "S&W M&P9",
    generation: "M2.0",
    variant: "Metal",
    type: "handgun.striker",
    url: SW + "m-p-9-m2.0-metal",
    caliber: MM9,
    action: STRIKER_ACTION,
    capacity: "17",
    barrel: 4.25,
    weight: 30,
    summary:
      "M&P9 M2.0 built on an aluminum frame instead of polymer, giving it more weight than the standard polymer model.",
    regulatory: [HG, "magazine.over-10"],
  }),
  swRec({
    id: "smith-wesson-mp9-m2-metal-threaded",
    model: "M&P9 M2.0 Metal with Threaded Barrel",
    family: "S&W M&P9",
    generation: "M2.0",
    variant: "Metal, threaded barrel",
    type: "handgun.striker",
    url: SW + "mp-9-metal-with-threaded-barrel",
    caliber: MM9,
    action: STRIKER_ACTION,
    capacity: "17",
    barrel: 4.625,
    summary:
      "Metal-frame M&P9 M2.0 with a longer, threaded barrel for muzzle devices.",
    regulatory: [HG, "magazine.over-10", "barrel.threaded"],
  }),
  swRec({
    id: "smith-wesson-pc-mp9-m2-competitor-hd",
    model: "Performance Center M&P9 M2.0 Competitor HD No Thumb Safety",
    family: "S&W M&P9",
    generation: "M2.0",
    variant: "Performance Center Competitor HD",
    type: "handgun.striker",
    url: SW + "performance-center-m-p-9-m2-0-competitor-hd-no-thumb-safety",
    caliber: MM9,
    action: STRIKER_ACTION,
    barrel: 5,
    weight: 34.5,
    summary:
      "Competition-oriented Performance Center M&P9 with a stainless frame and a 5-inch spiral-fluted barrel.",
    regulatory: [HG],
  }),
  swRec({
    id: "smith-wesson-mp9-shield-plus",
    model: "M&P9 Shield Plus",
    family: "S&W M&P Shield Plus",
    type: "handgun.striker",
    url: SW + "m-p-9-shield-plus",
    caliber: MM9,
    action: STRIKER_ACTION,
    capacity: "10 or 13",
    barrel: 3.1,
    weight: 17.9,
    summary:
      "Slim micro-compact 9mm for concealed carry that offers 10 or 13 rounds from a two-handed-sized grip.",
    regulatory: [HG, "magazine.over-10"],
  }),
  swRec({
    id: "smith-wesson-mp9-shield-plus-threaded",
    model: "M&P9 Shield Plus with Threaded Barrel",
    family: "S&W M&P Shield Plus",
    variant: "Threaded barrel",
    type: "handgun.striker",
    url: SW + "mp9-shield-plus-with-threaded-barrel",
    caliber: MM9,
    action: STRIKER_ACTION,
    capacity: "10, 13 or 15",
    barrel: 3.7,
    summary:
      "Shield Plus with a longer threaded barrel and magazine options of 10, 13 and 15 rounds.",
    regulatory: [HG, "magazine.over-10", "barrel.threaded"],
  }),
  swRec({
    id: "smith-wesson-mp9-shield-ez-no-thumb-safety",
    model: "M&P9 Shield EZ No Thumb Safety",
    family: "S&W M&P Shield EZ",
    variant: "9mm, no thumb safety",
    type: "handgun.striker",
    url: SW + "m-p-9-shield-ez-no-thumb-safety",
    caliber: MM9,
    action: "Internal hammer-fired semi-automatic",
    capacity: "8",
    barrel: 3.675,
    weight: 23.68,
    summary:
      "Easy-to-rack 9mm with an internal hammer and grip safety, supplied with two 8-round magazines.",
    regulatory: [HG],
  }),
  swRec({
    id: "smith-wesson-bodyguard-2-0",
    model: "Bodyguard 2.0",
    family: "S&W Bodyguard",
    generation: "2.0",
    type: "handgun.striker",
    url: SW + "sw-bodyguard-2-nts",
    caliber: ".380 ACP",
    action: STRIKER_ACTION,
    capacity: "10 or 12",
    barrel: 2.75,
    msrp: 449,
    summary:
      "Pocket-size .380 Auto pistol sold with 10-round and 12-round magazine options.",
    regulatory: [HG, "magazine.over-10"],
  }),
  swRec({
    id: "smith-wesson-csx-e-series-3-6",
    model: "CSX E-Series 3.6 Inch",
    family: "S&W CSX",
    variant: "E-Series 3.6-inch",
    type: "handgun.striker",
    url: SW + "s-w-csx-e-series-3-6-inch",
    caliber: MM9,
    action: STRIKER_ACTION,
    capacity: "12, 15 or 17",
    barrel: 3.6,
    msrp: 699,
    summary:
      "Optic-ready 9mm from the CSX line with a modular grip adapter and several magazine sizes.",
    regulatory: [HG, "magazine.over-10"],
  }),
  swRec({
    id: "smith-wesson-csx-e-series-3-1",
    model: "CSX E-Series 3.1 Inch",
    family: "S&W CSX",
    variant: "E-Series 3.1-inch",
    type: "handgun.striker",
    url: SW + "s-w-csx-e-series-3-1-inch",
    caliber: MM9,
    action: STRIKER_ACTION,
    barrel: 3.1,
    msrp: 699,
    summary:
      "Micro-compact version of the CSX E-Series with a 3.1-inch barrel.",
    regulatory: [HG],
  }),
  swRec({
    id: "smith-wesson-686-6-inch",
    model: "Model 686 6-Inch Barrel",
    family: "S&W 686",
    variant: "6-inch barrel",
    type: "handgun.revolver",
    url: SW + "l-frame-164224",
    caliber: ".357 Magnum",
    action: REVOLVER,
    capacity: "6",
    barrel: 6,
    weight: 45.3,
    msrp: 979,
    summary:
      "Stainless L-frame six-shot .357 Magnum revolver with a long barrel, a common range and hunting-backup choice.",
    regulatory: [HG],
  }),
  swRec({
    id: "smith-wesson-686-plus-3-inch",
    model: "Model 686 Plus 3-Inch",
    family: "S&W 686",
    variant: "Plus, 3-inch barrel",
    type: "handgun.revolver",
    url: SW + "l-frame-164300",
    caliber: ".357 Magnum",
    action: REVOLVER,
    capacity: "7",
    barrel: 3,
    weight: 35.8,
    summary: "Compact seven-shot L-frame .357 Magnum with a short barrel.",
    regulatory: [HG],
  }),
  swRec({
    id: "smith-wesson-586-4-inch",
    model: "Model 586 4-Inch Barrel",
    family: "S&W 586",
    variant: "4-inch barrel",
    type: "handgun.revolver",
    url: SW + "l-frame-150909",
    caliber: ".357 Magnum",
    action: REVOLVER,
    capacity: "6",
    barrel: 4,
    weight: 42.1,
    summary:
      "Carbon-steel L-frame .357 Magnum revolver, the blued counterpart of the stainless 686.",
    regulatory: [HG],
  }),
  swRec({
    id: "smith-wesson-586-6-inch",
    model: "Model 586 6-Inch Barrel",
    family: "S&W 586",
    variant: "6-inch barrel",
    type: "handgun.revolver",
    url: SW + "l-frame-150908",
    caliber: ".357 Magnum",
    action: REVOLVER,
    capacity: "6",
    barrel: 6,
    weight: 47,
    summary: "Long-barrel carbon-steel L-frame six-shot .357 Magnum.",
    regulatory: [HG],
  }),
  swRec({
    id: "smith-wesson-model-66",
    model: "Model 66",
    family: "S&W Model 66",
    type: "handgun.revolver",
    url: SW + "model-66",
    caliber: ".357 Magnum",
    action: REVOLVER,
    capacity: "6",
    barrel: 4.25,
    weight: 36.9,
    msrp: 1039,
    summary:
      "Stainless K-frame six-shot .357 Magnum, a mid-size revolver once popular as a duty gun.",
    regulatory: [HG],
  }),
  swRec({
    id: "smith-wesson-model-19-classic",
    model: "Model 19 Classic No Internal Lock",
    family: "S&W Model 19",
    variant: "Classic, no internal lock",
    type: "handgun.revolver",
    url: SW + "model-19-classic-no-internal-lock",
    caliber: ".357 Magnum",
    action: REVOLVER,
    capacity: "6",
    barrel: 4.25,
    weight: 37.4,
    msrp: 1119,
    summary:
      "Blued carbon-steel K-frame .357 Magnum revival of the classic Model 19.",
    regulatory: [HG],
  }),
  swRec({
    id: "smith-wesson-model-29-classic-6-5-blue",
    model: "Model 29 S&W Classics 6.5-Inch Blue",
    family: "S&W Model 29",
    variant: "Classics, 6.5-inch blued",
    type: "handgun.revolver",
    url: SW + "model-29-s-w-classics-6-1-2-blue",
    caliber: ".44 Magnum",
    action: REVOLVER,
    capacity: "6",
    barrel: 6.5,
    weight: 48.3,
    msrp: 1429,
    summary:
      "Blued N-frame six-shot .44 Magnum with a long barrel, in the classic style.",
    regulatory: [HG],
  }),
  swRec({
    id: "smith-wesson-mp15-sport-iii-10rd",
    model: "M&P15 Sport III 10RD",
    family: "S&W M&P15",
    generation: "Sport III",
    variant: "10-round magazine",
    type: "rifle.ar",
    url: SW + "mp-15-sport-iii-10rd",
    caliber: "5.56x45mm NATO",
    action: "Semi-automatic",
    capacity: "10",
    msrp: 799,
    summary:
      "Sport III AR-15 supplied with a 10-round magazine for markets with capacity limits.",
    regulatory: [...RIFLE],
  }),
  swRec({
    id: "smith-wesson-mp15-pistol",
    model: "M&P15 Pistol",
    family: "S&W M&P15",
    variant: "Pistol, 7.5-inch barrel",
    type: "handgun.large",
    url: SW + "mp-15-pistol",
    caliber: "5.56x45mm NATO",
    action: "Semi-automatic",
    capacity: "30",
    barrel: 7.5,
    weight: 88,
    msrp: 929,
    summary:
      "Short-barrel AR-15 pistol with a 30-round magazine and no shoulder stock.",
    regulatory: [HG, "magazine.over-10"],
  }),
  swRec({
    id: "smith-wesson-volunteer-xv-optic-bundle",
    model: "Volunteer XV 5.56 with Optic Bundle",
    family: "S&W Volunteer XV",
    variant: "Optic bundle",
    type: "rifle.ar",
    url: "https://shop.smith-wesson.com/volunteer-xv-5-56-with-optic-bundle",
    caliber: "5.56x45mm NATO",
    action: "Semi-automatic",
    capacity: "30",
    barrel: 16,
    msrp: 1099,
    summary:
      "AR-15 rifle sold with a Crimson Trace red dot and two 30-round Magpul magazines.",
    regulatory: [...RIFLE, "magazine.over-10"],
  }),
  swRec({
    id: "smith-wesson-volunteer-xv-compliant-ca",
    model: "Volunteer XV Compliant CA",
    family: "S&W Volunteer XV",
    variant: "State-compliant, 10 rounds",
    type: "rifle.ar",
    url: SW + "mp-15-volunteer-13511",
    caliber: "5.56x45mm NATO",
    action: "Semi-automatic",
    capacity: "10",
    barrel: 16,
    weight: 144,
    msrp: 1079,
    summary:
      "Fixed-magazine-compliance configuration of the Volunteer XV with A2 sights and a 10-round capacity.",
    regulatory: [...RIFLE],
  }),
  swRec({
    id: "smith-wesson-mp-fpc",
    model: "M&P FPC",
    family: "S&W M&P FPC",
    type: "rifle.pcc",
    url: SW + "fpc",
    caliber: MM9,
    action: "Semi-automatic",
    capacity: "17 or 23",
    weight: 80.42,
    msrp: 719,
    summary:
      "Folding 9mm carbine that ships with one 17-round and two 23-round magazines.",
    regulatory: [...RIFLE, "magazine.over-10"],
  }),
  swRec({
    id: "smith-wesson-model-1854",
    model: "Model 1854 Lever-Action Rifle .45-70",
    family: "S&W Model 1854",
    type: "rifle.lever",
    url: SW + "s-w-model-1854-lever-action-rifle-45-70-govt",
    caliber: ".45-70 Government",
    action: "Lever action",
    capacity: "6+1",
    barrel: 20,
    weight: 113.6,
    msrp: 1399,
    summary:
      "Lever-action .45-70 rifle with a forged stainless receiver and a threaded muzzle.",
    regulatory: ["firearm.rifle", "barrel.threaded"],
  }),

  /* ================= Smith & Wesson: listed ================= */
  sw(
    "smith-wesson-mp9-m2-compact-3-6",
    "M&P9 M2.0 Subcompact",
    "S&W M&P9",
    "handgun.striker",
    "M2.0",
    "Subcompact"
  ),
  sw(
    "smith-wesson-mp9-m2-full-size-5-inch",
    "M&P9 M2.0 Full Size 5-Inch",
    "S&W M&P9",
    "handgun.striker",
    "M2.0",
    "Full size, 5-inch barrel"
  ),
  sw(
    "smith-wesson-mp9-m2-compact-metal",
    "M&P9 M2.0 Metal Compact",
    "S&W M&P9",
    "handgun.striker",
    "M2.0",
    "Metal Compact"
  ),
  sw(
    "smith-wesson-mp9-m2-metal-acro",
    "M&P9 M2.0 Metal with Aimpoint ACRO Cut",
    "S&W M&P9",
    "handgun.striker",
    "M2.0",
    "Metal, ACRO cut"
  ),
  sw(
    "smith-wesson-mp9-m2-spec-series-metal",
    "M&P9 Metal M2.0 2023 Spec Series",
    "S&W M&P9",
    "handgun.striker",
    "M2.0",
    "Metal, Spec Series"
  ),
  sw(
    "smith-wesson-mp9-m2-compact-carry-comp",
    "Performance Center M&P9 M2.0 Compact Carry Comp",
    "S&W M&P9",
    "handgun.striker",
    "M2.0",
    "Performance Center Compact Carry Comp"
  ),
  sw(
    "smith-wesson-mp9-m2-threaded-full-size",
    "M&P9 M2.0 Threaded Barrel Optics Ready Full Size",
    "S&W M&P9",
    "handgun.striker",
    "M2.0",
    "Threaded barrel, optics ready"
  ),
  sw(
    "smith-wesson-mp40-m2-compact",
    "M&P40 M2.0 Compact",
    "S&W M&P40",
    "handgun.striker",
    "M2.0",
    "Compact"
  ),
  sw(
    "smith-wesson-mp45-m2",
    "M&P45 M2.0",
    "S&W M&P45",
    "handgun.striker",
    "M2.0"
  ),
  sw(
    "smith-wesson-mp10mm-m2",
    "M&P10mm M2.0",
    "S&W M&P10mm",
    "handgun.striker",
    "M2.0"
  ),
  sw(
    "smith-wesson-mp9-shield-plus-optics-ready",
    "M&P9 Shield Plus Optics Ready",
    "S&W M&P Shield Plus",
    "handgun.striker",
    undefined,
    "Optics ready"
  ),
  sw(
    "smith-wesson-pc-mp9-shield-plus-carry-kit",
    "Performance Center M&P9 Shield Plus with Carry Kit",
    "S&W M&P Shield Plus",
    "handgun.striker",
    undefined,
    "Performance Center, carry kit"
  ),
  sw(
    "smith-wesson-mp9-shield-plus-thumb-safety",
    "M&P9 Shield Plus with Thumb Safety",
    "S&W M&P Shield Plus",
    "handgun.striker",
    undefined,
    "Thumb safety"
  ),
  sw(
    "smith-wesson-mp380-shield-ez",
    "M&P380 Shield EZ",
    "S&W M&P Shield EZ",
    "handgun.striker",
    undefined,
    ".380 ACP"
  ),
  sw(
    "smith-wesson-mp-shield-9",
    "M&P9 Shield",
    "S&W M&P Shield",
    "handgun.striker"
  ),
  sw(
    "smith-wesson-mp40-shield",
    "M&P40 Shield",
    "S&W M&P Shield",
    "handgun.striker"
  ),
  sw(
    "smith-wesson-bodyguard-380",
    "Bodyguard 380",
    "S&W Bodyguard",
    "handgun.striker",
    "1.0"
  ),
  sw(
    "smith-wesson-bodyguard-2-0-thumb-safety",
    "Bodyguard 2.0 Thumb Safety",
    "S&W Bodyguard",
    "handgun.striker",
    "2.0",
    "Thumb safety"
  ),
  sw(
    "smith-wesson-pc-bodyguard-2-0-carry-comp",
    "Performance Center Bodyguard 2.0 Carry Comp",
    "S&W Bodyguard",
    "handgun.striker",
    "2.0",
    "Performance Center Carry Comp"
  ),
  sw(
    "smith-wesson-bodyguard-38-2-0",
    "Bodyguard 38 2.0",
    "S&W Bodyguard 38",
    "handgun.revolver",
    "2.0"
  ),
  sw(
    "smith-wesson-csx-9mm",
    "CSX",
    "S&W CSX",
    "handgun.striker",
    undefined,
    "Original"
  ),
  sw("smith-wesson-sd9-ve", "SD9 VE", "S&W SD9", "handgun.striker"),
  sw("smith-wesson-sd40-ve", "SD40 VE", "S&W SD40", "handgun.striker"),
  sw("smith-wesson-response", "Response", "S&W Response", "handgun.striker"),
  sw(
    "smith-wesson-model-10-classic",
    "Model 10 Classic",
    "S&W Model 10",
    "handgun.revolver",
    undefined,
    "Classic"
  ),
  sw("smith-wesson-model-27", "Model 27", "S&W Model 27", "handgun.revolver"),
  sw(
    "smith-wesson-model-29-classic-4-inch",
    "Model 29 Classic 4-Inch",
    "S&W Model 29",
    "handgun.revolver",
    undefined,
    "Classic, 4-inch barrel"
  ),
  sw(
    "smith-wesson-model-629-5-inch",
    "Model 629 5-Inch Barrel",
    "S&W Model 629",
    "handgun.revolver",
    undefined,
    "5-inch barrel"
  ),
  sw(
    "smith-wesson-model-442",
    "Model 442",
    "S&W Model 442",
    "handgun.revolver"
  ),
  sw(
    "smith-wesson-model-686-4-inch",
    "Model 686 4-Inch Barrel",
    "S&W 686",
    "handgun.revolver",
    undefined,
    "4-inch barrel"
  ),
  sw(
    "smith-wesson-686-plus-4-inch",
    "Model 686 Plus 4-Inch",
    "S&W 686",
    "handgun.revolver",
    undefined,
    "Plus, 4-inch barrel"
  ),
  sw(
    "smith-wesson-686-plus-mountain-gun",
    "Model 686 Plus Mountain Gun",
    "S&W 686",
    "handgun.revolver",
    undefined,
    "Plus, Mountain Gun"
  ),
  sw(
    "smith-wesson-686-deluxe",
    "Model 686 Deluxe",
    "S&W 686",
    "handgun.revolver",
    undefined,
    "Deluxe"
  ),
  sw("smith-wesson-model-60", "Model 60", "S&W Model 60", "handgun.revolver"),
  sw(
    "smith-wesson-model-637",
    "Model 637",
    "S&W Model 637",
    "handgun.revolver"
  ),
  sw(
    "smith-wesson-model-500",
    "Model 500",
    "S&W Model 500",
    "handgun.revolver"
  ),
  sw(
    "smith-wesson-mp15-sport-iii-red-dot",
    "M&P15 Sport III with CT Red Dot",
    "S&W M&P15",
    "rifle.ar",
    "Sport III",
    "Crimson Trace red dot"
  ),
  sw(
    "smith-wesson-mp15-sport-ii",
    "M&P15 Sport II",
    "S&W M&P15",
    "rifle.ar",
    "Sport II"
  ),
  sw(
    "smith-wesson-volunteer-xv-pro",
    "Volunteer XV Pro",
    "S&W Volunteer XV",
    "rifle.ar",
    undefined,
    "Pro"
  ),
  sw(
    "smith-wesson-volunteer-xv-dmr",
    "Volunteer XV DMR",
    "S&W Volunteer XV",
    "rifle.ar",
    undefined,
    "DMR"
  ),
  sw(
    "smith-wesson-mp15-22-sport",
    "M&P15-22 Sport",
    "S&W M&P15-22",
    "rifle.rimfire"
  ),
  sw("smith-wesson-mp12", "M&P12", "S&W M&P12", "shotgun.pump"),
];
