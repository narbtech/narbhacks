import type { z } from "zod";
import type { Firearm } from "../../contracts";

const TODAY = "2026-11-22";

type F = z.input<typeof Firearm>;
type Type = F["type"];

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

type Tag =
  | "firearm.handgun"
  | "firearm.rifle"
  | "firearm.semi-auto-rifle"
  | "nfa.short-barrel"
  | "magazine.over-10"
  | "magazine.over-15"
  | "barrel.threaded";

interface Researched {
  id: string;
  model: string;
  family: string;
  generation?: string;
  variant?: string;
  type: Type;
  caliber: string;
  action: string;
  capacity?: string;
  barrelLengthIn?: number;
  weightOz?: number;
  msrpUsd?: number;
  summary: string;
  tags: Tag[];
}

function make(
  brand: string,
  publisher: string,
  retailerId: string,
  url: string,
  title: string,
  r: Researched
): F {
  const { tags, ...rest } = r;
  return {
    brand,
    ...rest,
    loadout: {},
    finishes: {},
    regulatory: tags,
    ...mfr(publisher, retailerId, url, title),
    lastVerified: TODAY,
  } as F;
}

const cz = (url: string, title: string, r: Researched) =>
  make("CZ", "CZ-USA", "cz-usa", url, title, r);
const dw = (url: string, title: string, r: Researched) =>
  make("Dan Wesson", "Dan Wesson Firearms", "dan-wesson", url, title, r);
const bz = (url: string, title: string, r: Researched) =>
  make("Beretta", "Beretta", "beretta", url, title, r);
const fn = (url: string, title: string, r: Researched) =>
  make("FN", "FN America", "fn-america", url, title, r);
const ck = (url: string, title: string, r: Researched) =>
  make("Canik", "Canik USA", "canik", url, title, r);

function listed(
  brand: string,
  id: string,
  model: string,
  family: string,
  type: Type,
  extra: { generation?: string; variant?: string } = {}
): F {
  const long = type.startsWith("rifle") || type === "handgun.large";
  return {
    id,
    brand,
    model,
    family,
    ...extra,
    type,
    status: "listed",
    regulatory: [
      long && type.startsWith("rifle") ? "firearm.rifle" : "firearm.handgun",
    ],
    lastVerified: TODAY,
  } as F;
}

const HG = "firearm.handgun" as const;
const RIFLE = "firearm.rifle" as const;
const SAR = "firearm.semi-auto-rifle" as const;
const O15 = "magazine.over-15" as const;
const THR = "barrel.threaded" as const;

const L = listed;

export const FIREARMS_CZ_BERETTA_FN: F[] = [
  /* ---- upgraded from listed ---- */
  {
    id: "fn-509-midsize",
    brand: "FN",
    model: "509 Midsize",
    family: "FN 509",
    variant: "Midsize",
    type: "handgun.striker",
    caliber: "9mm Luger",
    action: "Striker-fired semi-automatic",
    capacity: "15",
    barrelLengthIn: 4.0,
    summary:
      "Midsize FN 509 with a 4.0-inch barrel and 10- or 15-round magazines.",
    loadout: {},
    finishes: {},
    interfaces: {},
    regulatory: [HG],
    ...mfr(
      "FN America",
      "fn-america",
      "https://fnamerica.com/products/pistols/fn-509-midsize/",
      "FN 509 Midsize"
    ),
    lastVerified: TODAY,
  },
  {
    id: "fn-509-tactical",
    brand: "FN",
    model: "509 Tactical",
    family: "FN 509",
    variant: "Tactical",
    type: "handgun.striker",
    caliber: "9mm Luger",
    action: "Striker-fired semi-automatic",
    capacity: "17",
    barrelLengthIn: 4.5,
    summary:
      "Full-size FN 509 Tactical with a 4.5-inch barrel; FN lists 10- or 17-round magazines.",
    loadout: {},
    finishes: {},
    interfaces: {},
    regulatory: [HG, O15],
    ...mfr(
      "FN America",
      "fn-america",
      "https://fnamerica.com/products/pistols/fn-509-tactical/",
      "FN 509 Tactical"
    ),
    lastVerified: TODAY,
  },
  {
    id: "fn-509-compact",
    brand: "FN",
    model: "509 Compact",
    family: "FN 509",
    variant: "Compact",
    type: "handgun.striker",
    caliber: "9mm Luger",
    action: "Striker-fired semi-automatic",
    barrelLengthIn: 3.7,
    summary:
      "Compact FN 509 with a 3.7-inch barrel, sold with 10-, 12- or 15-round magazines.",
    loadout: {},
    finishes: {},
    interfaces: {},
    regulatory: [HG],
    ...mfr(
      "FN America",
      "fn-america",
      "https://fnamerica.com/products/pistols/fn-509-compact/",
      "FN 509 Compact"
    ),
    lastVerified: TODAY,
  },
  /* ---------------- CZ ---------------- */
  cz(
    "https://le.cz-usa.com/product/cz-p-10-f-optics-ready/",
    "CZ P-10 F Optics-Ready",
    {
      id: "cz-p-10-f-optics-ready",
      model: "P-10 F Optics-Ready",
      family: "CZ P-10",
      variant: "F, Optics-Ready",
      type: "handgun.striker",
      caliber: "9mm Luger",
      action: "Striker-fired semi-automatic",
      capacity: "19",
      barrelLengthIn: 4.5,
      weightOz: 28.2,
      summary:
        "Full-size P-10 with a slide cut for a red dot and a blank plate fitted at the factory. It is the largest of the polymer P-10 frames.",
      tags: [HG, O15],
    }
  ),
  cz(
    "https://le.cz-usa.com/product/cz-p-10-c-optics-ready/",
    "CZ P-10 C Optics-Ready",
    {
      id: "cz-p-10-c-optics-ready",
      model: "P-10 C Optics-Ready",
      family: "CZ P-10",
      variant: "C, Optics-Ready",
      type: "handgun.striker",
      caliber: "9mm Luger",
      action: "Striker-fired semi-automatic",
      capacity: "15",
      barrelLengthIn: 4,
      weightOz: 26.3,
      summary:
        "Compact P-10 with an optic-ready slide, the size most buyers pick for carry and home use.",
      tags: [HG],
    }
  ),
  cz(
    "https://le.cz-usa.com/product/cz-p-10-s-optics-ready/",
    "CZ P-10 S Optics-Ready",
    {
      id: "cz-p-10-s-optics-ready",
      model: "P-10 S Optics-Ready",
      family: "CZ P-10",
      variant: "S, Optics-Ready",
      type: "handgun.striker",
      caliber: "9mm Luger",
      action: "Striker-fired semi-automatic",
      capacity: "12",
      barrelLengthIn: 3.5,
      weightOz: 24.4,
      summary:
        "Subcompact P-10 sharing the full-size slimness, with an optic-ready slide and a short grip for concealment.",
      tags: [HG],
    }
  ),
  L("CZ", "cz-p-10-f", "P-10 F", "CZ P-10", "handgun.striker", {
    variant: "F",
  }),
  L("CZ", "cz-p-10-s", "P-10 S", "CZ P-10", "handgun.striker", {
    variant: "S",
  }),
  L("CZ", "cz-p-10-m", "P-10 M", "CZ P-10", "handgun.striker", {
    variant: "M",
  }),
  L(
    "CZ",
    "cz-p-10-f-competition-ready",
    "P-10 F Competition Ready",
    "CZ P-10",
    "handgun.striker",
    { variant: "F, Competition Ready" }
  ),
  cz("https://cz-usa.com/product/cz-shadow-2-compact/", "CZ Shadow 2 Compact", {
    id: "cz-shadow-2-compact",
    model: "Shadow 2 Compact",
    family: "CZ Shadow 2",
    variant: "Compact",
    type: "handgun.hammer",
    caliber: "9mm Luger",
    action: "DA/SA hammer-fired semi-automatic",
    weightOz: 30.7,
    summary:
      "A lighter, carry-sized take on the Shadow 2 competition pistol with an aluminum frame and an optic interface shared with the Shadow 2 OR.",
    tags: [HG],
  }),
  cz("https://cz-usa.com/product/cz-shadow-2-orange/", "CZ Shadow 2 Orange", {
    id: "cz-shadow-2-orange",
    model: "Shadow 2 Orange",
    family: "CZ Shadow 2",
    variant: "Orange",
    type: "handgun.hammer",
    caliber: "9mm Luger",
    action: "DA/SA hammer-fired semi-automatic",
    summary:
      "Competition-focused Shadow 2 with a low-profile mount for compact red dot sights.",
    tags: [HG],
  }),
  cz(
    "https://cz-usa.com/product/cz-shadow-2-optics-ready/",
    "CZ Shadow 2 Optics Ready",
    {
      id: "cz-shadow-2-optics-ready",
      model: "Shadow 2 Optics Ready",
      family: "CZ Shadow 2",
      variant: "Optics Ready",
      type: "handgun.hammer",
      caliber: "9mm Luger",
      action: "DA/SA hammer-fired semi-automatic",
      summary:
        "Shadow 2 competition pistol with a slide machined to accept a red dot sight.",
      tags: [HG],
    }
  ),
  L("CZ", "cz-shadow-2", "Shadow 2", "CZ Shadow 2", "handgun.hammer"),
  L(
    "CZ",
    "cz-shadow-2-target",
    "Shadow 2 Target",
    "CZ Shadow 2",
    "handgun.hammer",
    { variant: "Target" }
  ),
  cz(
    "https://cz-usa.com/product/cz-75-sp-01-tactical/",
    "CZ 75 SP-01 Tactical",
    {
      id: "cz-75-sp-01-tactical",
      model: "75 SP-01 Tactical",
      family: "CZ 75",
      variant: "SP-01 Tactical",
      type: "handgun.hammer",
      caliber: "9mm Luger",
      action: "DA/SA hammer-fired semi-automatic",
      summary:
        "Duty-style CZ 75 variant with an ambidextrous decocker in place of the manual safety and an integrated accessory rail.",
      tags: [HG],
    }
  ),
  cz("https://cz-usa.com/product/cz-75-sp-01/", "CZ 75 SP-01", {
    id: "cz-75-sp-01",
    model: "75 SP-01",
    family: "CZ 75",
    variant: "SP-01",
    type: "handgun.hammer",
    caliber: "9mm Luger",
    action: "DA/SA hammer-fired semi-automatic",
    summary:
      "Full-size steel CZ 75 derivative with a rail on the frame and rubber grips.",
    tags: [HG],
  }),
  cz("https://cz-usa.com/product/cz-75-b", "CZ 75 B", {
    id: "cz-75-b",
    model: "75 B",
    family: "CZ 75",
    variant: "B",
    type: "handgun.hammer",
    caliber: "9mm Luger",
    action: "DA/SA hammer-fired semi-automatic",
    summary:
      "The classic all-steel CZ 75 with a polycoat finish, 3-dot sights and a firing pin block safety.",
    tags: [HG],
  }),
  L("CZ", "cz-75-bd", "75 BD", "CZ 75", "handgun.hammer", { variant: "BD" }),
  L("CZ", "cz-75-compact", "75 Compact", "CZ 75", "handgun.hammer", {
    variant: "Compact",
  }),
  L("CZ", "cz-75-p-01", "75 P-01", "CZ 75", "handgun.hammer", {
    variant: "P-01",
  }),
  L(
    "CZ",
    "cz-75-d-pcr-compact",
    "75 D PCR Compact",
    "CZ 75",
    "handgun.hammer",
    { variant: "D PCR Compact" }
  ),
  L("CZ", "cz-p-07", "P-07", "CZ P-07", "handgun.hammer"),
  L("CZ", "cz-p-09", "P-09", "CZ P-09", "handgun.hammer"),
  L(
    "CZ",
    "cz-p-09-c-nocturne",
    "P-09 C Nocturne",
    "CZ P-09",
    "handgun.hammer",
    { variant: "C Nocturne" }
  ),
  L("CZ", "cz-ts-2", "TS 2", "CZ TS 2", "handgun.hammer"),
  L("CZ", "cz-ts-2-orange", "TS 2 Orange", "CZ TS 2", "handgun.hammer", {
    variant: "Orange",
  }),
  L("CZ", "cz-97", "97", "CZ 97", "handgun.hammer"),
  L("CZ", "cz-2075-rami", "2075 RAMI", "CZ 2075 RAMI", "handgun.hammer"),
  cz(
    "https://cz-usa.com/product/cz-scorpion-3-micro/",
    "CZ Scorpion 3+ Micro",
    {
      id: "cz-scorpion-3-plus-micro-sbr",
      model: "Scorpion 3+ Micro SBR",
      family: "CZ Scorpion 3+",
      variant: "Micro, short-barreled",
      type: "rifle.pcc",
      caliber: "9mm Luger",
      action: "Semi-automatic, blowback",
      barrelLengthIn: 7.8,
      summary:
        "Very short 9mm Scorpion 3+ configuration with a polymer frame and AR-style magazine release. Sold as a short-barreled rifle, so it needs NFA registration.",
      tags: [RIFLE, "nfa.short-barrel"],
    }
  ),
  L(
    "CZ",
    "cz-scorpion-3-plus-pistol",
    "Scorpion 3+ Pistol",
    "CZ Scorpion 3+",
    "handgun.large",
    { variant: "Pistol" }
  ),
  L(
    "CZ",
    "cz-scorpion-evo-3-s1-pistol",
    "Scorpion EVO 3 S1 Pistol",
    "CZ Scorpion EVO 3",
    "handgun.large",
    { variant: "S1 Pistol" }
  ),
  L(
    "CZ",
    "cz-scorpion-evo-3-s1-carbine",
    "Scorpion EVO 3 S1 Carbine",
    "CZ Scorpion EVO 3",
    "rifle.pcc",
    { variant: "S1 Carbine" }
  ),
  cz("https://cz-usa.com/product/cz-bren-2-ms", "CZ Bren 2 Ms", {
    id: "cz-bren-2-ms-pistol",
    model: "Bren 2 Ms Pistol",
    family: "CZ Bren 2 Ms",
    variant: "Pistol",
    type: "handgun.large",
    caliber: "5.56x45mm NATO",
    action: "Semi-automatic, short-stroke gas piston",
    summary:
      "Pistol version of the Bren 2 Ms with an aluminum receiver, adjustable gas regulator and AR-style controls.",
    tags: [HG],
  }),
  L(
    "CZ",
    "cz-bren-2-ms-carbine",
    "Bren 2 Ms Carbine",
    "CZ Bren 2 Ms",
    "rifle.modern",
    { variant: "Carbine" }
  ),
  cz("https://cz-usa.com/product/cz-457-varmint-mtr/", "CZ 457 Varmint MTR", {
    id: "cz-457-varmint-mtr",
    model: "457 Varmint MTR",
    family: "CZ 457",
    variant: "Varmint MTR",
    type: "rifle.rimfire",
    caliber: ".22 LR",
    action: "Bolt-action",
    summary:
      "Heavy-barrel 457 target and training rifle with a match chamber and an adjustable trigger.",
    tags: [RIFLE],
  }),
  L("CZ", "cz-457-varmint", "457 Varmint", "CZ 457", "rifle.rimfire", {
    variant: "Varmint",
  }),
  L("CZ", "cz-457-scout", "457 Scout", "CZ 457", "rifle.rimfire", {
    variant: "Scout",
  }),
  L("CZ", "cz-457-lux", "457 Lux", "CZ 457", "rifle.rimfire", {
    variant: "Lux",
  }),
  L("CZ", "cz-457-mtr", "457 MTR", "CZ 457", "rifle.rimfire", {
    variant: "MTR",
  }),
  L("CZ", "cz-600-alpha", "600 Alpha", "CZ 600", "rifle.bolt", {
    variant: "Alpha",
  }),
  L("CZ", "cz-600-range", "600 Range", "CZ 600", "rifle.bolt", {
    variant: "Range",
  }),
  L("CZ", "cz-600-trail", "600 Trail", "CZ 600", "rifle.bolt", {
    variant: "Trail",
  }),
  L("CZ", "cz-600-lux", "600 Lux", "CZ 600", "rifle.bolt", { variant: "Lux" }),

  /* ---------------- Dan Wesson ---------------- */
  dw("https://danwessonfirearms.com/product/valor/", "Dan Wesson Valor", {
    id: "dan-wesson-valor",
    model: "Valor",
    family: "Dan Wesson 1911",
    variant: "Valor",
    type: "handgun.1911",
    caliber: ".45 ACP",
    action: "Single-action semi-automatic",
    capacity: "8",
    barrelLengthIn: 5,
    weightOz: 39.7,
    summary:
      "Full-size stainless 1911 with G10 grips and night sights, not cut for an optic.",
    tags: [HG],
  }),
  dw("https://danwessonfirearms.com/product/kodiak/", "Dan Wesson Kodiak", {
    id: "dan-wesson-kodiak",
    model: "Kodiak",
    family: "Dan Wesson 1911",
    variant: "Kodiak",
    type: "handgun.1911",
    caliber: "10mm Auto",
    action: "Single-action semi-automatic",
    capacity: "8",
    barrelLengthIn: 6,
    weightOz: 47.1,
    summary:
      "Long-slide 10mm 1911 with a bushingless 6-inch barrel and an optics-ready slide.",
    tags: [HG],
  }),
  dw("https://danwessonfirearms.com/product/dwx/", "Dan Wesson DWX", {
    id: "dan-wesson-dwx",
    model: "DWX",
    family: "Dan Wesson DWX",
    type: "handgun.1911",
    caliber: "9mm Luger",
    action: "Single-action semi-automatic",
    capacity: "19",
    barrelLengthIn: 5,
    weightOz: 45,
    summary:
      "Double-stack 9mm competition pistol using a 1911-style fire control group on a stainless frame with a DLC finish.",
    tags: [HG, O15],
  }),
  L(
    "Dan Wesson",
    "dan-wesson-vigil",
    "Vigil",
    "Dan Wesson 1911",
    "handgun.1911",
    { variant: "Vigil" }
  ),

  /* ---------------- Beretta ---------------- */
  bz("https://www.beretta.com/en-us/92x-centurion/", "Beretta 92X Centurion", {
    id: "beretta-92x-centurion",
    model: "92X Centurion",
    family: "Beretta 92X",
    variant: "Centurion",
    type: "handgun.hammer",
    caliber: "9mm Luger",
    action: "DA/SA hammer-fired semi-automatic",
    barrelLengthIn: 4.25,
    summary:
      "Shortened-slide 92X on the full-size frame, from Beretta's current 92X line.",
    tags: [HG],
  }),
  bz(
    "https://www.beretta.com/en-se/product/92x-performance-production-P0010",
    "Beretta 92X Performance Production",
    {
      id: "beretta-92x-performance",
      model: "92X Performance",
      family: "Beretta 92X",
      variant: "Performance",
      type: "handgun.hammer",
      caliber: "9mm Luger",
      action: "DA/SA hammer-fired semi-automatic",
      capacity: "15",
      barrelLengthIn: 4.9,
      weightOz: 47.6,
      summary:
        "Heavy competition-oriented 92X with a long barrel, shipped with two 15-round magazines.",
      tags: [HG],
    }
  ),
  bz(
    "https://www.beretta.com/en-us/product/m9a4-full-size-FA0060",
    "Beretta M9A4 Full Size",
    {
      id: "beretta-m9a4-full-size",
      model: "M9A4 Full Size",
      family: "Beretta M9",
      generation: "M9A4",
      variant: "Full Size",
      type: "handgun.hammer",
      caliber: "9mm Luger",
      action: "DA/SA hammer-fired semi-automatic",
      capacity: "15",
      summary:
        "Latest M9-lineage 92 with an optics-ready slide and modernized controls.",
      tags: [HG],
    }
  ),
  bz(
    "https://www.beretta.com/en-us/product/apx-a1-full-size-FA0055",
    "Beretta APX A1 Full Size",
    {
      id: "beretta-apx-a1-full-size",
      model: "APX A1 Full Size",
      family: "Beretta APX A1",
      generation: "A1",
      variant: "Full Size",
      type: "handgun.striker",
      caliber: "9mm Luger",
      action: "Striker-fired semi-automatic",
      capacity: "17",
      barrelLengthIn: 4.25,
      summary:
        "Full-size striker-fired APX A1 with standard sights, supplied with two 17-round magazines.",
      tags: [HG, O15],
    }
  ),
  bz(
    "https://www.beretta.com/en-us/product/apx-a1-compact-FA0053",
    "Beretta APX A1 Compact",
    {
      id: "beretta-apx-a1-compact",
      model: "APX A1 Compact",
      family: "Beretta APX A1",
      generation: "A1",
      variant: "Compact",
      type: "handgun.striker",
      caliber: "9mm Luger",
      action: "Striker-fired semi-automatic",
      capacity: "15",
      barrelLengthIn: 3.7,
      summary: "Compact APX A1 for carry, the newest size in the APX family.",
      tags: [HG],
    }
  ),
  bz(
    "https://www.beretta.com/en-us/product/apx-a1-compact-tactical-FA0054",
    "Beretta APX A1 Compact Tactical",
    {
      id: "beretta-apx-a1-compact-tactical",
      model: "APX A1 Compact Tactical",
      family: "Beretta APX A1",
      generation: "A1",
      variant: "Compact Tactical",
      type: "handgun.striker",
      caliber: "9mm Luger",
      action: "Striker-fired semi-automatic",
      capacity: "15",
      barrelLengthIn: 4.33,
      summary:
        "Compact APX A1 with a 1/2x28 threaded muzzle and sights tall enough to clear a suppressor.",
      tags: [HG, THR],
    }
  ),
  bz(
    "https://www.beretta.com/en-us/product/apx-a1-full-size-tactical-FA0056",
    "Beretta APX A1 Full Size Tactical",
    {
      id: "beretta-apx-a1-full-size-tactical",
      model: "APX A1 Full Size Tactical",
      family: "Beretta APX A1",
      generation: "A1",
      variant: "Full Size Tactical",
      type: "handgun.striker",
      caliber: "9mm Luger",
      action: "Striker-fired semi-automatic",
      barrelLengthIn: 4.76,
      summary:
        "Full-size APX A1 with a 1/2x28 threaded barrel and extended magazines.",
      tags: [HG, THR, O15],
    }
  ),
  bz(
    "https://www.beretta.com/en-us/product/px4-storm-full-FA0063",
    "Beretta PX4 Storm Full",
    {
      id: "beretta-px4-storm-full",
      model: "PX4 Storm Full",
      family: "Beretta PX4 Storm",
      variant: "Full",
      type: "handgun.hammer",
      caliber: "9mm Luger",
      action: "DA/SA hammer-fired semi-automatic",
      capacity: "17",
      barrelLengthIn: 4.02,
      weightOz: 27.7,
      summary:
        "Polymer-framed rotating-barrel pistol in full size, with a decocking lever.",
      tags: [HG, O15],
    }
  ),
  L(
    "Beretta",
    "beretta-px4-storm-compact",
    "PX4 Storm Compact",
    "Beretta PX4 Storm",
    "handgun.hammer",
    { variant: "Compact" }
  ),
  L(
    "Beretta",
    "beretta-px4-storm-subcompact",
    "PX4 Storm Subcompact",
    "Beretta PX4 Storm",
    "handgun.hammer",
    { variant: "Subcompact" }
  ),
  bz(
    "https://www.beretta.com/en-us/product/80x-cheetah-FA0042",
    "Beretta 80X Cheetah",
    {
      id: "beretta-80x-cheetah",
      model: "80X Cheetah",
      family: "Beretta 80X Cheetah",
      type: "handgun.hammer",
      caliber: ".380 ACP",
      action: "DA/SA hammer-fired semi-automatic",
      capacity: "13",
      summary:
        "Small .380 with a slide cut for a red dot and an adjustable-reset trigger.",
      tags: [HG],
    }
  ),
  bz(
    "https://www.beretta.com/en-us/product/30x-tomcat-just-in-case-FA0138",
    "Beretta 30X Tomcat Just in Case",
    {
      id: "beretta-30x-tomcat-just-in-case",
      model: "30X Tomcat Just in Case",
      family: "Beretta 30X Tomcat",
      variant: "Just in Case",
      type: "handgun.hammer",
      caliber: ".32 ACP",
      action: "Tip-up barrel semi-automatic",
      capacity: "8",
      barrelLengthIn: 2.4,
      summary:
        "Pocket-size tip-up .32 that can be loaded without racking the slide.",
      tags: [HG],
    }
  ),
  bz(
    "https://www.beretta.com/en-us/product/30x-tomcat-do-it-yourself-FA0172",
    "Beretta 30X Tomcat Do It Yourself",
    {
      id: "beretta-30x-tomcat-do-it-yourself",
      model: "30X Tomcat Do It Yourself",
      family: "Beretta 30X Tomcat",
      variant: "Do It Yourself",
      type: "handgun.hammer",
      caliber: ".32 ACP",
      action: "Tip-up barrel semi-automatic",
      capacity: "8",
      barrelLengthIn: 2.8,
      summary: "Tomcat with a longer barrel threaded 1/2x28 for a suppressor.",
      tags: [HG, THR],
    }
  ),
  bz(
    "https://www.beretta.com/en-us/product/21a-bobcat-FA0028",
    "Beretta 21A Bobcat",
    {
      id: "beretta-21a-bobcat",
      model: "21A Bobcat",
      family: "Beretta 21A Bobcat",
      type: "handgun.hammer",
      caliber: ".22 LR",
      action: "Tip-up barrel semi-automatic",
      weightOz: 11.5,
      summary:
        "Small tip-up pocket pistol offered in .22 LR and .25 ACP, aimed at backup and concealed carry.",
      tags: [HG],
    }
  ),
  L("Beretta", "beretta-92fs", "92FS", "Beretta 92", "handgun.hammer"),
  L("Beretta", "beretta-m9", "M9", "Beretta M9", "handgun.hammer"),
  L("Beretta", "beretta-m9a3", "M9A3", "Beretta M9", "handgun.hammer", {
    generation: "M9A3",
  }),
  L(
    "Beretta",
    "beretta-m9a4-centurion",
    "M9A4 Centurion",
    "Beretta M9",
    "handgun.hammer",
    { generation: "M9A4", variant: "Centurion" }
  ),
  L(
    "Beretta",
    "beretta-92x-full-size",
    "92X Full Size",
    "Beretta 92X",
    "handgun.hammer",
    { variant: "Full Size" }
  ),
  L(
    "Beretta",
    "beretta-92x-compact",
    "92X Compact",
    "Beretta 92X",
    "handgun.hammer",
    { variant: "Compact" }
  ),
  L("Beretta", "beretta-92xi", "92XI", "Beretta 92X", "handgun.hammer", {
    variant: "92XI",
  }),
  L(
    "Beretta",
    "beretta-apx-a1-carry",
    "APX A1 Carry",
    "Beretta APX A1",
    "handgun.striker",
    { generation: "A1", variant: "Carry" }
  ),
  L(
    "Beretta",
    "beretta-cx4-storm",
    "Cx4 Storm",
    "Beretta Cx4 Storm",
    "rifle.pcc"
  ),
  L("Beretta", "beretta-brx1", "BRX1", "Beretta BRX1", "rifle.bolt"),

  /* ---------------- FN ---------------- */
  fn(
    "https://fnamerica.com/products/pistols/fn-509-midsize-tactical/",
    "FN 509 Midsize Tactical",
    {
      id: "fn-509-midsize-tactical",
      model: "509 Midsize Tactical",
      family: "FN 509",
      variant: "Midsize Tactical",
      type: "handgun.striker",
      caliber: "9mm Luger",
      action: "Striker-fired semi-automatic",
      capacity: "15",
      barrelLengthIn: 4.5,
      weightOz: 27.9,
      msrpUsd: 949,
      summary:
        "Midsize 509 with a threaded barrel and a red dot mount, intended for suppressor and optic use.",
      tags: [HG, THR],
    }
  ),
  fn(
    "https://fnamerica.com/products/pistols/fn-509-midsize-mrd/",
    "FN 509 Midsize MRD",
    {
      id: "fn-509-midsize-mrd",
      model: "509 Midsize MRD",
      family: "FN 509",
      variant: "Midsize MRD",
      type: "handgun.striker",
      caliber: "9mm Luger",
      action: "Striker-fired semi-automatic",
      capacity: "15",
      barrelLengthIn: 4,
      weightOz: 26.5,
      msrpUsd: 839,
      summary: "Midsize 509 with a slide cut for a miniature red dot.",
      tags: [HG],
    }
  ),
  fn(
    "https://fnamerica.com/products/pistols/fn-509-ls-edge/",
    "FN 509 LS Edge",
    {
      id: "fn-509-ls-edge",
      model: "509 LS Edge",
      family: "FN 509",
      variant: "LS Edge",
      type: "handgun.striker",
      caliber: "9mm Luger",
      action: "Striker-fired semi-automatic",
      capacity: "17",
      barrelLengthIn: 5,
      weightOz: 31,
      msrpUsd: 1294,
      summary: "Long-slide 509 aimed at competition and range use.",
      tags: [HG, O15],
    }
  ),
  fn(
    "https://fnamerica.com/products/fn-509-series/fn-509-compact-tactical-blk/",
    "FN 509 Compact Tactical",
    {
      id: "fn-509-compact-tactical",
      model: "509 Compact Tactical",
      family: "FN 509",
      variant: "Compact Tactical",
      type: "handgun.striker",
      caliber: "9mm Luger",
      action: "Striker-fired semi-automatic",
      barrelLengthIn: 4.32,
      weightOz: 26.2,
      summary: "Compact 509 with a threaded barrel and optic-ready slide.",
      tags: [HG, THR],
    }
  ),
  fn(
    "https://fnamerica.com/products/fn-509-series/fn-509-compact-mrd/",
    "FN 509 Compact MRD",
    {
      id: "fn-509-compact-mrd",
      model: "509 Compact MRD",
      family: "FN 509",
      variant: "Compact MRD",
      type: "handgun.striker",
      caliber: "9mm Luger",
      action: "Striker-fired semi-automatic",
      barrelLengthIn: 3.7,
      weightOz: 25.5,
      summary: "Compact 509 with a slide cut for a miniature red dot.",
      tags: [HG],
    }
  ),
  L("FN", "fn-509", "509", "FN 509", "handgun.striker"),
  L(
    "FN",
    "fn-509-compact-mrd-comp",
    "509 Compact MRD with Compensator",
    "FN 509",
    "handgun.striker",
    { variant: "Compact MRD with Compensator" }
  ),
  fn(
    "https://fnamerica.com/products/pistols/fn-five-seven-mrd/",
    "FN Five-seveN MRD",
    {
      id: "fn-five-seven-mrd",
      model: "Five-seveN MRD",
      family: "FN Five-seveN",
      variant: "MRD",
      type: "handgun.striker",
      caliber: "5.7x28mm",
      action: "Delayed blowback, single-action",
      capacity: "20",
      barrelLengthIn: 4.8,
      weightOz: 25.2,
      summary:
        "Five-seveN with a slide cut for a red dot sight, shipped with 20-round magazines.",
      tags: [HG, O15],
    }
  ),
  fn(
    "https://fnamerica.com/products/pistols/fnx-45-tactical/",
    "FNX-45 Tactical",
    {
      id: "fnx-45-tactical",
      model: "FNX-45 Tactical",
      family: "FNX-45",
      variant: "Tactical",
      type: "handgun.hammer",
      caliber: ".45 ACP",
      action: "DA/SA hammer-fired semi-automatic",
      capacity: "15",
      barrelLengthIn: 5.3,
      weightOz: 33.3,
      summary:
        "Full-size .45 with a threaded barrel and a red dot mounting provision.",
      tags: [HG, THR],
    }
  ),
  fn("https://fnamerica.com/products/pistols/fnx-45/", "FNX-45", {
    id: "fnx-45",
    model: "FNX-45",
    family: "FNX-45",
    type: "handgun.hammer",
    caliber: ".45 ACP",
    action: "DA/SA hammer-fired semi-automatic",
    capacity: "15",
    barrelLengthIn: 4.5,
    weightOz: 33.2,
    summary: "Polymer-framed .45 ACP duty and home-defense pistol.",
    tags: [HG],
  }),
  fn(
    "https://fnamerica.com/products/pistols/fn-510-tactical/",
    "FN 510 Tactical",
    {
      id: "fn-510-tactical",
      model: "510 Tactical",
      family: "FN 510",
      variant: "Tactical",
      type: "handgun.striker",
      caliber: "10mm Auto",
      action: "Striker-fired semi-automatic",
      capacity: "22",
      barrelLengthIn: 4.71,
      weightOz: 32,
      summary:
        "10mm striker-fired pistol with an optics-ready slide and an extended magazine option.",
      tags: [HG, O15],
    }
  ),
  fn(
    "https://fnamerica.com/products/pistols/fn-545-tactical/",
    "FN 545 Tactical",
    {
      id: "fn-545-tactical",
      model: "545 Tactical",
      family: "FN 545",
      variant: "Tactical",
      type: "handgun.striker",
      caliber: ".45 ACP",
      action: "Striker-fired semi-automatic",
      capacity: "18",
      barrelLengthIn: 4.71,
      weightOz: 31,
      summary:
        "High-capacity .45 ACP striker-fired pistol with an optics-ready slide.",
      tags: [HG, O15],
    }
  ),
  fn("https://fnamerica.com/products/pistols/fn-510-mrd/", "FN 510 MRD", {
    id: "fn-510-mrd",
    model: "510 MRD",
    family: "FN 510",
    variant: "MRD",
    type: "handgun.striker",
    caliber: "10mm Auto",
    action: "Striker-fired semi-automatic",
    barrelLengthIn: 4.1,
    weightOz: 31,
    summary: "Shorter-barrel 10mm 510 with a red-dot-cut slide.",
    tags: [HG],
  }),
  fn("https://fnamerica.com/products/pistols/fn-545-mrd/", "FN 545 MRD", {
    id: "fn-545-mrd",
    model: "545 MRD",
    family: "FN 545",
    variant: "MRD",
    type: "handgun.striker",
    caliber: ".45 ACP",
    action: "Striker-fired semi-automatic",
    barrelLengthIn: 4.1,
    weightOz: 30,
    summary: "Shorter-barrel .45 ACP 545 with a red-dot-cut slide.",
    tags: [HG],
  }),
  L("FN", "fn-510", "510", "FN 510", "handgun.striker"),
  L("FN", "fn-545", "545", "FN 545", "handgun.striker"),
  fn(
    "https://fnamerica.com/products/fn-high-power-series/fn-high-power/",
    "FN High Power",
    {
      id: "fn-high-power",
      model: "High Power",
      family: "FN High Power",
      type: "handgun.hammer",
      caliber: "9mm Luger",
      action: "Single-action hammer-fired semi-automatic",
      capacity: "17",
      barrelLengthIn: 4.7,
      weightOz: 40,
      summary:
        "Modern revival of the classic steel High Power, shipped with two 17-round magazines.",
      tags: [HG, O15],
    }
  ),
  fn("https://fnamerica.com/products/pistols/fn-reflex/", "FN Reflex", {
    id: "fn-reflex",
    model: "Reflex",
    family: "FN Reflex",
    type: "handgun.striker",
    caliber: "9mm Luger",
    action: "Hammer-fired, single-action only",
    barrelLengthIn: 3.3,
    weightOz: 18.4,
    summary:
      "Micro-compact single-action 9mm designed for concealed carry with an optic.",
    tags: [HG],
  }),
  fn(
    "https://fnamerica.com/products/pistols/fn-reflex-xl-mrd/",
    "FN Reflex XL MRD",
    {
      id: "fn-reflex-xl-mrd",
      model: "Reflex XL MRD",
      family: "FN Reflex",
      variant: "XL MRD",
      type: "handgun.striker",
      caliber: "9mm Luger",
      action: "Hammer-fired, single-action only",
      barrelLengthIn: 3.8,
      weightOz: 20,
      summary: "Longer-barrel Reflex with a slide cut for a red dot.",
      tags: [HG],
    }
  ),
  L("FN", "fn-reflex-mrd", "Reflex MRD", "FN Reflex", "handgun.striker", {
    variant: "MRD",
  }),
  fn(
    "https://fnamerica.com/products/rifles/fn-15-guardian/",
    "FN 15 Guardian",
    {
      id: "fn-15-guardian",
      model: "15 Guardian",
      family: "FN 15",
      variant: "Guardian",
      type: "rifle.ar",
      caliber: "5.56x45mm NATO",
      action: "Semi-automatic, direct impingement",
      barrelLengthIn: 16,
      summary:
        "16-inch FN 15 with a hybrid-profile broached barrel and 1:7 twist.",
      tags: [RIFLE, SAR],
    }
  ),
  fn("https://fnamerica.com/products/rifles/fn-15-dmr3/", "FN 15 DMR3", {
    id: "fn-15-dmr3",
    model: "15 DMR3",
    family: "FN 15",
    variant: "DMR3",
    type: "rifle.ar",
    caliber: "5.56x45mm NATO",
    action: "Semi-automatic gas-operated",
    barrelLengthIn: 18,
    summary:
      "Designated-marksman FN 15 with an 18-inch hammer-forged chrome-lined barrel and rifle-length gas system.",
    tags: [RIFLE, SAR],
  }),
  fn(
    "https://fnamerica.com/products/law-enforcement/fn-15-patrol/",
    "FN 15 Patrol",
    {
      id: "fn-15-patrol",
      model: "15 Patrol",
      family: "FN 15",
      variant: "Patrol",
      type: "rifle.ar",
      caliber: "5.56x45mm NATO",
      action: "Semi-automatic gas-operated",
      barrelLengthIn: 16,
      summary: "Duty-oriented 16-inch FN 15 carbine.",
      tags: [RIFLE, SAR],
    }
  ),
  fn(
    "https://fnamerica.com/products/discontinued-products/fn-15-srp/",
    "FN 15 SRP",
    {
      id: "fn-15-srp",
      model: "15 SRP",
      family: "FN 15",
      variant: "SRP",
      type: "rifle.ar",
      caliber: "5.56x45mm NATO",
      action: "Semi-automatic gas-operated",
      barrelLengthIn: 16.25,
      summary: "Earlier FN 15 configuration, now on FN's discontinued list.",
      tags: [RIFLE, SAR],
    }
  ),
  fn("https://fnamerica.com/products/rifles/fn-scar-16s/", "FN SCAR 16S", {
    id: "fn-scar-16s",
    model: "SCAR 16S",
    family: "FN SCAR",
    variant: "16S",
    type: "rifle.modern",
    caliber: "5.56x45mm NATO",
    action: "Semi-automatic, short-stroke gas piston",
    barrelLengthIn: 16.25,
    summary: "Civilian version of the SCAR light rifle in 5.56mm.",
    tags: [RIFLE, SAR],
  }),
  fn("https://fnamerica.com/products/rifles/fn-scar-17s/", "FN SCAR 17S", {
    id: "fn-scar-17s",
    model: "SCAR 17S",
    family: "FN SCAR",
    variant: "17S",
    type: "rifle.modern",
    caliber: "7.62x51mm NATO",
    action: "Semi-automatic, short-stroke gas piston",
    barrelLengthIn: 16.25,
    weightOz: 142.4,
    summary:
      "Civilian SCAR heavy rifle in 7.62 NATO with a user-changeable barrel.",
    tags: [RIFLE, SAR],
  }),
  fn("https://fnamerica.com/products/rifles/fn-scar-20s/", "FN SCAR 20S", {
    id: "fn-scar-20s",
    model: "SCAR 20S",
    family: "FN SCAR",
    variant: "20S",
    type: "rifle.modern",
    caliber: "7.62x51mm NATO",
    action: "Semi-automatic, short-stroke gas piston",
    barrelLengthIn: 20,
    weightOz: 171.2,
    summary:
      "Long-barrel SCAR for precision work, listed with twist rates for both 7.62 NATO and 6.5 Creedmoor.",
    tags: [RIFLE, SAR],
  }),
  L("FN", "fn-ps90", "PS90", "FN PS90", "rifle.bullpup"),
  L("FN", "fn-15-patrol-sbr", "15 Patrol SBR", "FN 15", "rifle.ar", {
    variant: "Patrol SBR",
  }),
  L("FN", "fn-scar-16s-nrch", "SCAR 16S NRCH", "FN SCAR", "rifle.modern", {
    variant: "16S NRCH",
  }),

  /* ---------------- Canik ---------------- */
  ck("https://www.canikusa.com/tp9sfx", "Canik TP9 SFx", {
    id: "canik-tp9-sfx",
    model: "TP9 SFx",
    family: "Canik TP9",
    variant: "SFx",
    type: "handgun.striker",
    caliber: "9mm Luger",
    action: "Striker-fired semi-automatic",
    capacity: "18",
    barrelLengthIn: 5.2,
    summary:
      "Long-slide full-size TP9 with an optics-ready slide, an adapter plate and a short-reset trigger.",
    tags: [HG, O15],
  }),
  ck("https://www.canikusa.com/mete-sfx", "Canik METE SFx", {
    id: "canik-mete-sfx",
    model: "METE SFx",
    family: "Canik METE",
    variant: "SFx",
    type: "handgun.striker",
    caliber: "9mm Luger",
    action: "Striker-fired semi-automatic",
    capacity: "18",
    barrelLengthIn: 5.2,
    summary:
      "Long-slide METE with an optics-ready slide cut and a co-witness sight setup.",
    tags: [HG, O15],
  }),
  ck("https://www.canikusa.com/rival", "Canik SFx Rival", {
    id: "canik-sfx-rival",
    model: "SFx Rival",
    family: "Canik Rival",
    variant: "SFx Rival",
    type: "handgun.striker",
    caliber: "9mm Luger",
    action: "Striker-fired semi-automatic",
    capacity: "18",
    barrelLengthIn: 5,
    weightOz: 29.5,
    summary:
      "Competition-leaning 5-inch striker pistol with a flat aluminum trigger and a fiber-optic front sight.",
    tags: [HG, O15],
  }),
  ck("https://www.canikusa.com/sfx-rival-s", "Canik SFx Rival-S", {
    id: "canik-sfx-rival-s",
    model: "SFx Rival-S",
    family: "Canik Rival",
    variant: "SFx Rival-S",
    type: "handgun.striker",
    caliber: "9mm Luger",
    action: "Striker-fired semi-automatic",
    capacity: "18",
    barrelLengthIn: 5,
    weightOz: 42.72,
    summary:
      "Stainless-steel-frame version of the Rival, with the same trigger and optic plate system.",
    tags: [HG, O15],
  }),
  ck("https://www.canikusa.com/tp9-elite-sub-compact", "Canik TP9 Elite SC", {
    id: "canik-tp9-elite-sc",
    model: "TP9 Elite SC",
    family: "Canik TP9",
    variant: "Elite SC",
    type: "handgun.striker",
    caliber: "9mm Luger",
    action: "Striker-fired semi-automatic",
    barrelLengthIn: 3.6,
    summary: "Subcompact TP9 sold with 12- and 15-round magazines.",
    tags: [HG],
  }),
  L("Canik", "canik-tp9-sf", "TP9 SF", "Canik TP9", "handgun.striker", {
    variant: "SF",
  }),
  L(
    "Canik",
    "canik-tp9-elite-combat",
    "TP9 Elite Combat",
    "Canik TP9",
    "handgun.striker",
    { variant: "Elite Combat" }
  ),
  L("Canik", "canik-mete-mc9", "METE MC9", "Canik METE", "handgun.striker", {
    variant: "MC9",
  }),
  L("Canik", "canik-rival", "Rival", "Canik Rival", "handgun.striker"),
  L("Canik", "canik-rival-s", "Rival-S", "Canik Rival", "handgun.striker", {
    variant: "Rival-S",
  }),
];
