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
type TypeId = FirearmInput["type"];

const CLASS_TAG: Record<string, string> = {
  handgun: "firearm.handgun",
  rifle: "firearm.rifle",
  shotgun: "firearm.shotgun",
};

function slug(s: string) {
  return s
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** A model we know exists but have not researched. */
function L(
  brand: string,
  model: string,
  family: string,
  type: TypeId,
  extra: { variant?: string; generation?: string } = {}
): FirearmInput {
  const cls = String(type).split(".")[0];
  return {
    id: slug(`${brand} ${model}`),
    brand,
    model,
    family,
    ...extra,
    type,
    status: "listed",
    regulatory: [CLASS_TAG[cls]] as FirearmInput["regulatory"],
    lastVerified: TODAY,
  } as FirearmInput;
}

interface R {
  id: string;
  brand: string;
  model: string;
  family: string;
  variant?: string;
  generation?: string;
  type: TypeId;
  caliber: string;
  action: string;
  capacity?: number;
  barrelLengthIn?: number;
  weightOz?: number;
  msrpUsd?: number;
  summary: string;
  publisher: string;
  retailerId: string;
  url: string;
  title: string;
}

/** A model whose own manufacturer page we saw. */
function S(r: R): FirearmInput {
  const cls = String(r.type).split(".")[0];
  const regulatory: string[] = [CLASS_TAG[cls]];
  if (r.capacity && r.capacity > 10 && cls === "handgun")
    regulatory.push("magazine.over-10");
  if (r.capacity && r.capacity > 15 && cls === "handgun")
    regulatory.push("magazine.over-15");
  const { publisher, retailerId, url, title, ...rest } = r;
  return {
    ...rest,
    capacity: r.capacity === undefined ? undefined : String(r.capacity),
    loadout: {},
    finishes: {},
    interfaces: {},
    regulatory,
    ...mfr(publisher, retailerId, url, title),
    lastVerified: TODAY,
  } as unknown as FirearmInput;
}

const SA = "Springfield Armory";
const SAH = "https://www.springfield-armory.com";
const RUG = "Ruger";
const TAU = "Taurus";
const STRIKER = "Striker-fired semi-automatic";

export const FIREARMS_US_MAKERS: FirearmInput[] = [
  /* ================= Springfield Armory: researched ================= */
  S({
    id: "springfield-hellcat-3-micro-compact",
    brand: SA,
    model: 'Hellcat 3" Micro-Compact',
    family: "Springfield Hellcat",
    variant: "3-inch barrel",
    type: "handgun.striker",
    caliber: "9mm Luger",
    action: STRIKER,
    barrelLengthIn: 3,
    summary:
      "The original Hellcat, a micro-compact 9mm carry pistol with a 3-inch barrel. Springfield sells it in several finishes and optic-ready versions.",
    publisher: SA,
    retailerId: "springfield-armory",
    url: `${SAH}/hellcat-series-handguns/`,
    title: "Hellcat Series Handguns",
  }),
  S({
    id: "springfield-xd-m-elite-3-8-compact-9mm",
    brand: SA,
    model: 'XD-M Elite 3.8" Compact 9mm',
    family: "Springfield XD-M Elite",
    variant: "3.8-inch Compact",
    type: "handgun.striker",
    caliber: "9mm Luger",
    action: STRIKER,
    capacity: 14,
    barrelLengthIn: 3.8,
    summary:
      "Compact member of the XD-M Elite family with a hammer-forged steel barrel and a 14-round magazine.",
    publisher: SA,
    retailerId: "springfield-armory",
    url: `${SAH}/xd-series-handguns/xd-m-elite-handguns/xd-m-elite-38-compact-9mm-handgun/`,
    title: 'XD-M Elite 3.8" Compact 9mm Handgun',
  }),
  S({
    id: "springfield-xd-m-elite-4-5-osp-threaded-9mm",
    brand: SA,
    model: 'XD-M Elite 4.5" OSP Threaded 9mm',
    family: "Springfield XD-M Elite",
    variant: "4.5-inch OSP, threaded",
    type: "handgun.striker",
    caliber: "9mm Luger",
    action: STRIKER,
    barrelLengthIn: 4.5,
    summary:
      "Duty-size XD-M Elite with a threaded 4.5-inch barrel and a slide cut for an optic.",
    publisher: SA,
    retailerId: "springfield-armory",
    url: `${SAH}/xd-series-handguns/xd-m-elite-handguns/xd-m-elite-45-osp-threaded-9mm-handgun/`,
    title: 'XD-M Elite 4.5" OSP Threaded 9mm Handgun',
  }),
  S({
    id: "springfield-xd-m-elite-4-5-osp-10mm",
    brand: SA,
    model: 'XD-M Elite 4.5" OSP 10mm',
    family: "Springfield XD-M Elite",
    variant: "4.5-inch OSP, 10mm",
    type: "handgun.striker",
    caliber: "10mm Auto",
    action: STRIKER,
    barrelLengthIn: 4.5,
    summary:
      "The XD-M Elite chambered in 10mm Auto, with a 4.5-inch barrel and an optic-ready slide.",
    publisher: SA,
    retailerId: "springfield-armory",
    url: `${SAH}/xd-series-handguns/xd-m-elite-handguns/xd-m-elite-45-osp-10mm-handgun/`,
    title: 'XD-M Elite 4.5" OSP 10mm Handgun',
  }),
  S({
    id: "springfield-xd-m-elite-5-25-precision-9mm",
    brand: SA,
    model: 'XD-M Elite 5.25" Precision 9mm',
    family: "Springfield XD-M Elite",
    variant: "5.25-inch Precision",
    type: "handgun.striker",
    caliber: "9mm Luger",
    action: STRIKER,
    barrelLengthIn: 5.25,
    summary:
      "Longest-barreled XD-M Elite in this listing, aimed at range and competition use.",
    publisher: SA,
    retailerId: "springfield-armory",
    url: "https://springfield-armory.com/products/xd-m-elite-5-25-precision-9mm",
    title: 'XD-M Elite 5.25" Precision 9mm Handgun',
  }),
  S({
    id: "springfield-echelon-4-0c-9mm",
    brand: SA,
    model: "Echelon 4.0C 9mm",
    family: "Springfield Echelon",
    variant: "4.0C Compact",
    type: "handgun.striker",
    caliber: "9mm Luger",
    action: STRIKER,
    capacity: 15,
    barrelLengthIn: 4,
    weightOz: 24,
    summary:
      "Compact version of Springfield's Echelon striker-fired pistol, with a 4-inch barrel and a 15-round flush magazine.",
    publisher: SA,
    retailerId: "springfield-armory",
    url: `${SAH}/echelon-series-handguns/echelon-handguns/echelon-4-compact-9mm-handgun/`,
    title: "Echelon 4.0C 9mm Handgun",
  }),
  S({
    id: "springfield-echelon-4-0c-comp-9mm",
    brand: SA,
    model: "Echelon 4.0C Comp 9mm",
    family: "Springfield Echelon",
    variant: "4.0C Comp",
    type: "handgun.striker",
    caliber: "9mm Luger",
    action: STRIKER,
    summary:
      "Echelon 4.0C compact variant fitted with a compensator from the factory.",
    publisher: SA,
    retailerId: "springfield-armory",
    url: `${SAH}/echelon-series-handguns/echelon-handguns/echelon-4-compact-comp-9mm-handgun/`,
    title: "Echelon 4.0C Comp 9mm Handgun",
  }),
  S({
    id: "springfield-1911-garrison-45-acp",
    brand: SA,
    model: "1911 Garrison .45 ACP",
    family: "Springfield 1911 Garrison",
    variant: ".45 ACP",
    type: "handgun.1911",
    caliber: ".45 ACP",
    action: "Single-action semi-automatic",
    barrelLengthIn: 5,
    weightOz: 37,
    msrpUsd: 878,
    summary:
      "Entry-priced full-size 1911 with a 5-inch match-grade stainless barrel, offered in blued carbon steel or stainless.",
    publisher: SA,
    retailerId: "springfield-armory",
    url: `${SAH}/1911-series-handguns/1911-garrison-handguns/1911-garrison-45-acp-handgun/`,
    title: "1911 Garrison .45 ACP Handgun",
  }),
  S({
    id: "springfield-1911-garrison-9mm",
    brand: SA,
    model: "1911 Garrison 9mm",
    family: "Springfield 1911 Garrison",
    variant: "9mm",
    type: "handgun.1911",
    caliber: "9mm Luger",
    action: "Single-action semi-automatic",
    capacity: 9,
    weightOz: 38,
    msrpUsd: 878,
    summary: "The Garrison 1911 in 9mm Luger, with a nine-round magazine.",
    publisher: SA,
    retailerId: "springfield-armory",
    url: `${SAH}/1911-series-handguns/1911-garrison-handguns/1911-garrison-9mm-handgun/`,
    title: "1911 Garrison 9mm Handgun",
  }),
  S({
    id: "springfield-model-2020-waypoint-308",
    brand: SA,
    model: "Model 2020 Waypoint .308",
    family: "Springfield Model 2020 Waypoint",
    variant: ".308 Winchester, 20-inch barrel",
    type: "rifle.bolt",
    caliber: ".308 Winchester",
    action: "Bolt-action",
    barrelLengthIn: 20,
    weightOz: 111,
    msrpUsd: 1995,
    summary:
      "Lightweight bolt-action hunting and precision rifle with a fluted stainless barrel, removable brake and adjustable trigger.",
    publisher: SA,
    retailerId: "springfield-armory",
    url: `${SAH}/model-2020-series-rifles/model-2020-waypoint-rifles/model-2020-waypoint-308-rifle-evergreen/`,
    title: "Model 2020 Waypoint .308 Rifle, Evergreen",
  }),
  S({
    id: "springfield-model-2020-waypoint-65-creedmoor",
    brand: SA,
    model: "Model 2020 Waypoint 6.5 Creedmoor",
    family: "Springfield Model 2020 Waypoint",
    variant: "6.5 Creedmoor, 22-inch barrel",
    type: "rifle.bolt",
    caliber: "6.5 Creedmoor",
    action: "Bolt-action",
    barrelLengthIn: 22,
    summary: "The Waypoint bolt rifle in 6.5 Creedmoor with a 22-inch barrel.",
    publisher: SA,
    retailerId: "springfield-armory",
    url: `${SAH}/model-2020-series-rifles/model-2020-waypoint-rifles/model-2020-waypoint-65-creedmoor-rifle-evergreen/`,
    title: "Model 2020 Waypoint 6.5 Creedmoor Rifle, Evergreen",
  }),
  S({
    id: "springfield-model-2020-waypoint-65-prc",
    brand: SA,
    model: "Model 2020 Waypoint 6.5 PRC",
    family: "Springfield Model 2020 Waypoint",
    variant: "6.5 PRC, 24-inch barrel",
    type: "rifle.bolt",
    caliber: "6.5 PRC",
    action: "Bolt-action",
    barrelLengthIn: 24,
    summary: "Long-action Waypoint chambered in 6.5 PRC with a 24-inch barrel.",
    publisher: SA,
    retailerId: "springfield-armory",
    url: `${SAH}/model-2020-series-rifles/model-2020-waypoint-rifles/model-2020-waypoint-65-prc-rifle-evergreen/`,
    title: "Model 2020 Waypoint 6.5 PRC Rifle, Evergreen",
  }),
  S({
    id: "springfield-model-2020-waypoint-300-win-mag",
    brand: SA,
    model: "Model 2020 Waypoint .300 Win Mag",
    family: "Springfield Model 2020 Waypoint",
    variant: ".300 Winchester Magnum, 24-inch barrel",
    type: "rifle.bolt",
    caliber: ".300 Winchester Magnum",
    action: "Bolt-action",
    barrelLengthIn: 24,
    summary:
      "Waypoint bolt rifle in .300 Winchester Magnum with a 24-inch barrel.",
    publisher: SA,
    retailerId: "springfield-armory",
    url: `${SAH}/model-2020-series-rifles/model-2020-waypoint-rifles/model-2020-waypoint-300-win-mag-rifle-evergreen/`,
    title: "Model 2020 Waypoint .300 Win Mag Rifle, Evergreen",
  }),
  S({
    id: "springfield-model-2020-waypoint-7mm-prc",
    brand: SA,
    model: "Model 2020 Waypoint 7mm PRC",
    family: "Springfield Model 2020 Waypoint",
    variant: "7mm PRC, 24-inch barrel",
    type: "rifle.bolt",
    caliber: "7mm PRC",
    action: "Bolt-action",
    barrelLengthIn: 24,
    summary: "Waypoint bolt rifle in 7mm PRC with a 24-inch barrel.",
    publisher: SA,
    retailerId: "springfield-armory",
    url: `${SAH}/model-2020-series-rifles/model-2020-waypoint-rifles/model-2020-waypoint-7mm-prc-rifle-evergreen/`,
    title: "Model 2020 Waypoint 7mm PRC Rifle, Evergreen",
  }),

  /* ================= Ruger: researched ================= */
  S({
    id: "ruger-lcp-max-23702",
    brand: RUG,
    model: "LCP MAX",
    family: "Ruger LCP MAX",
    variant: "Model 23702",
    type: "handgun.striker",
    caliber: ".380 ACP",
    action: "Hammer-fired semi-automatic",
    capacity: 10,
    barrelLengthIn: 2.8,
    summary:
      "Pocket-sized .380 with a 10-round magazine. Ruger sells several versions, including one with a manual safety and a larger magazine.",
    publisher: RUG,
    retailerId: "ruger",
    url: "https://ruger.com/products/lcpMax/specSheets/23702.html",
    title: "Ruger LCP MAX Model 23702",
  }),
  S({
    id: "ruger-mark-iv-22-45-40107",
    brand: RUG,
    model: "Mark IV 22/45",
    family: "Ruger Mark IV",
    generation: "Mark IV",
    variant: "22/45, 5.5-inch bull barrel (40107)",
    type: "handgun.hammer",
    caliber: ".22 LR",
    action: "Semi-automatic rimfire",
    capacity: 10,
    barrelLengthIn: 5.5,
    summary:
      "Rimfire target pistol with a 1911-style grip frame, a 5.5-inch bull barrel and a 10-round magazine.",
    publisher: RUG,
    retailerId: "ruger",
    url: "https://ruger.com/products/markIV2245/specSheets/40107.html",
    title: "Ruger Mark IV 22/45 Model 40107",
  }),
  S({
    id: "ruger-mark-iv-22-45-tactical-40179",
    brand: RUG,
    model: "Mark IV 22/45 Tactical",
    family: "Ruger Mark IV",
    generation: "Mark IV",
    variant: "22/45 Tactical, 3-inch threaded barrel (40179)",
    type: "handgun.hammer",
    caliber: ".22 LR",
    action: "Semi-automatic rimfire",
    barrelLengthIn: 3,
    weightOz: 29,
    summary:
      "Short threaded-barrel version of the 22/45 sold without sights, intended for use with an optic or suppressor.",
    publisher: RUG,
    retailerId: "ruger",
    url: "https://www.ruger.com/products/markIV2245Tactical/specSheets/40179.html",
    title: "Ruger Mark IV 22/45 Tactical Model 40179",
  }),
  S({
    id: "ruger-super-redhawk-5501",
    brand: RUG,
    model: "Super Redhawk .44 Magnum",
    family: "Ruger Super Redhawk",
    variant: ".44 Magnum, 7.5-inch barrel (5501)",
    type: "handgun.revolver",
    caliber: ".44 Magnum",
    action: "Double-action revolver",
    capacity: 6,
    barrelLengthIn: 7.5,
    summary:
      "Large-frame double-action hunting revolver in .44 Magnum with a 7.5-inch barrel and six-shot cylinder.",
    publisher: RUG,
    retailerId: "ruger",
    url: "https://ruger.com/products/superRedhawkStandard/specSheets/5501.html",
    title: "Ruger Super Redhawk Model 5501",
  }),
  S({
    id: "ruger-super-redhawk-5505-454-casull",
    brand: RUG,
    model: "Super Redhawk .454 Casull",
    family: "Ruger Super Redhawk",
    variant: ".454 Casull, 7.5-inch barrel (5505)",
    type: "handgun.revolver",
    caliber: ".454 Casull",
    action: "Double-action revolver",
    capacity: 6,
    barrelLengthIn: 7.5,
    summary: "Super Redhawk chambered for .454 Casull with a 7.5-inch barrel.",
    publisher: RUG,
    retailerId: "ruger",
    url: "https://ruger.com/products/superRedhawkStandard/specSheets/5505.html",
    title: "Ruger Super Redhawk .454 Casull Model 5505",
  }),
  S({
    id: "ruger-redhawk-5060-357",
    brand: RUG,
    model: "Redhawk .357 Magnum",
    family: "Ruger Redhawk",
    variant: ".357 Magnum, 5.5-inch barrel (5060)",
    type: "handgun.revolver",
    caliber: ".357 Magnum",
    action: "Double-action revolver",
    capacity: 8,
    barrelLengthIn: 5.5,
    weightOz: 52,
    summary:
      "Heavy-frame eight-shot .357 Magnum double-action revolver with a 5.5-inch barrel.",
    publisher: RUG,
    retailerId: "ruger",
    url: "https://www.ruger.com/products/redhawk/specSheets/5060.html",
    title: "Ruger Redhawk Model 5060",
  }),
  S({
    id: "ruger-redhawk-5050-45",
    brand: RUG,
    model: "Redhawk .45 Auto / .45 Colt",
    family: "Ruger Redhawk",
    variant: ".45 Auto and .45 Colt, 4.2-inch barrel (5050)",
    type: "handgun.revolver",
    caliber: ".45 Colt",
    action: "Double-action revolver",
    capacity: 6,
    barrelLengthIn: 4.2,
    summary:
      "Six-shot Redhawk with a 4.2-inch barrel that Ruger lists for both .45 Auto and .45 Colt.",
    publisher: RUG,
    retailerId: "ruger",
    url: "https://ruger.com/products/redhawk/specSheets/5050.html",
    title: "Ruger Redhawk Model 5050",
  }),

  /* ================= Taurus: researched ================= */
  S({
    id: "taurus-g3-matte-stainless-9mm",
    brand: TAU,
    model: "G3",
    family: "Taurus G3",
    variant: "Full-size, matte stainless",
    type: "handgun.striker",
    caliber: "9mm Luger",
    action: STRIKER,
    barrelLengthIn: 4,
    summary:
      "Full-size striker-fired 9mm from Taurus with a 4-inch barrel, offered here in a matte stainless slide.",
    publisher: "Taurus",
    retailerId: "taurus",
    url: "https://www.taurususa.com/product/pistols/taurus-g3/taurus-r-g3-matte-stainless-9mm-luger-full-size-10-rds-steel-sights/",
    title: "Taurus G3 matte stainless 9mm full-size",
  }),
  S({
    id: "taurus-g3c-stainless-12rd",
    brand: TAU,
    model: "G3c",
    family: "Taurus G3",
    variant: "G3c compact, stainless, 12-round",
    type: "handgun.striker",
    caliber: "9mm Luger",
    action: STRIKER,
    capacity: 12,
    barrelLengthIn: 3.2,
    summary:
      "Compact G3 variant with a 3.2-inch barrel and a 12-round magazine.",
    publisher: "Taurus",
    retailerId: "taurus",
    url: "https://www.taurususa.com/product/pistols/taurus-g3/taurus-r-g3c-stainless-steel-9mm-luger-compact-12-rds/",
    title: "Taurus G3c stainless steel 9mm compact 12 rds",
  }),
  S({
    id: "taurus-tx22-competition",
    brand: TAU,
    model: "TX22 Competition",
    family: "Taurus TX22",
    variant: "Competition, 5.25-inch barrel",
    type: "handgun.striker",
    caliber: ".22 LR",
    action: "Semi-automatic rimfire",
    capacity: 16,
    barrelLengthIn: 5.25,
    summary:
      "Full-size .22 LR pistol with a 16-round magazine, in the longer-barreled Competition version.",
    publisher: "Taurus",
    retailerId: "taurus",
    url: "https://taurususa.com/pistols/taurustx-22",
    title: "TaurusTX 22",
  }),
  S({
    id: "taurus-judge-3-stainless",
    brand: TAU,
    model: 'Judge 3" Stainless',
    family: "Taurus Judge",
    variant: "3-inch barrel",
    type: "handgun.revolver",
    caliber: ".45 Colt",
    action: "Double-action revolver",
    capacity: 5,
    barrelLengthIn: 3,
    summary:
      "Five-shot revolver that chambers both .45 Colt and .410 shotshells, here with a 3-inch barrel.",
    publisher: "Taurus",
    retailerId: "taurus",
    url: "https://www.taurususa.com/product/revolvers/taurus-judge/taurus-judge-r-45-colt-410-ga-stainless-steel-3-00-in/",
    title: "Taurus Judge .45 Colt / .410 stainless steel 3.00 in",
  }),
  S({
    id: "taurus-judge-public-defender-2",
    brand: TAU,
    model: "Judge Public Defender",
    family: "Taurus Judge",
    variant: "Public Defender, 2-inch barrel",
    type: "handgun.revolver",
    caliber: ".45 Colt",
    action: "Double-action revolver",
    capacity: 5,
    barrelLengthIn: 2,
    summary:
      "Short-barreled Judge with a 2-inch barrel, chambered for .45 Colt and .410 shotshells.",
    publisher: "Taurus",
    retailerId: "taurus",
    url: "https://www.taurususa.com/product/revolvers/taurus-judge/judge-public-defender-r-45-colt-410-ga-matte-black-oxide-2-in/",
    title: "Judge Public Defender .45 Colt / .410 matte black oxide 2 in",
  }),
  S({
    id: "taurus-judge-magnum-6-5",
    brand: TAU,
    model: "Judge Magnum",
    family: "Taurus Judge",
    variant: "Magnum, 6.5-inch barrel",
    type: "handgun.revolver",
    caliber: ".45 Colt",
    action: "Double-action revolver",
    capacity: 5,
    barrelLengthIn: 6.5,
    summary:
      "Long-barreled five-shot Judge listed for .45 Colt and .410 shotshells.",
    publisher: "Taurus",
    retailerId: "taurus",
    url: "https://www.taurususa.com/product/revolvers/taurus-judge/taurus-judge-r-magnum-45-colt-410-mag-matte-black-oxide-6-50-in/",
    title: "Taurus Judge Magnum .45 Colt / .410 matte black oxide 6.50 in",
  }),
  S({
    id: "taurus-raging-hunter-357",
    brand: TAU,
    model: "Raging Hunter .357 Magnum",
    family: "Taurus Raging Hunter",
    variant: ".357 Magnum",
    type: "handgun.revolver",
    caliber: ".357 Magnum",
    action: "Double-action revolver",
    capacity: 7,
    summary:
      "Large-frame hunting revolver; the .357 Magnum version holds seven rounds and is sold in several barrel lengths.",
    publisher: "Taurus",
    retailerId: "taurus",
    url: "https://www.taurususa.com/revolvers/raging-hunter",
    title: "Raging Hunter",
  }),
  S({
    id: "taurus-raging-hunter-44-magnum",
    brand: TAU,
    model: "Raging Hunter .44 Magnum",
    family: "Taurus Raging Hunter",
    variant: ".44 Magnum",
    type: "handgun.revolver",
    caliber: ".44 Magnum",
    action: "Double-action revolver",
    capacity: 6,
    summary: "The six-shot .44 Magnum version of the Raging Hunter revolver.",
    publisher: "Taurus",
    retailerId: "taurus",
    url: "https://www.taurususa.com/revolvers/raging-hunter",
    title: "Raging Hunter",
  }),

  /* ================= Kimber: researched ================= */
  S({
    id: "kimber-micro-9-stainless",
    brand: "Kimber",
    model: "Micro 9 Stainless",
    family: "Kimber Micro 9",
    variant: "Stainless",
    type: "handgun.1911",
    caliber: "9mm Luger",
    action: "Single-action semi-automatic",
    capacity: 7,
    barrelLengthIn: 3.15,
    weightOz: 15.6,
    summary:
      "Pocket-sized single-stack 9mm styled after the 1911, with a 3.15-inch stainless barrel.",
    publisher: "Kimber",
    retailerId: "kimber",
    url: "https://www.kimberamerica.com/micro-9",
    title: "Micro 9 Stainless",
  }),
  S({
    id: "kimber-kds9c-black",
    brand: "Kimber",
    model: "KDS9c Black",
    family: "Kimber KDS9c",
    variant: "Black",
    type: "handgun.1911",
    caliber: "9mm Luger",
    action: "Single-action semi-automatic",
    capacity: 15,
    barrelLengthIn: 4.09,
    weightOz: 25.3,
    summary:
      "All-metal compact 9mm with a 4.09-inch barrel and two 15-round magazines.",
    publisher: "Kimber",
    retailerId: "kimber",
    url: "https://www.kimberamerica.com/kds9c-black-9mm",
    title: "KDS9c (Black)",
  }),
  S({
    id: "kimber-r7-mako",
    brand: "Kimber",
    model: "R7 Mako",
    family: "Kimber R7 Mako",
    type: "handgun.striker",
    caliber: "9mm Luger",
    action: STRIKER,
    summary:
      "Kimber's polymer-framed compact 9mm carry pistol. Kimber's own documents disagree on barrel length and magazine size, so those are left out.",
    publisher: "Kimber",
    retailerId: "kimber",
    url: "https://store.kimberamerica.com/press/r7-mako",
    title: "R7 Mako",
  }),

  /* ================= Colt: researched ================= */
  S({
    id: "colt-anaconda-44-magnum",
    brand: "Colt",
    model: "Anaconda .44 Magnum",
    family: "Colt Anaconda",
    variant: ".44 Magnum",
    type: "handgun.revolver",
    caliber: ".44 Magnum",
    action: "Double-action revolver",
    capacity: 6,
    summary:
      "Revived large-frame six-shot Colt revolver; sold in 4.25, 6 and 8-inch barrel lengths, the 8-inch with a ventilated rib.",
    publisher: "Colt",
    retailerId: "colt",
    url: "https://www.colt.com/detail-page/anaconda/",
    title: "Anaconda",
  }),
  S({
    id: "colt-anaconda-45-colt-6",
    brand: "Colt",
    model: 'Anaconda .45 Colt 6"',
    family: "Colt Anaconda",
    variant: ".45 Colt, 6-inch barrel",
    type: "handgun.revolver",
    caliber: ".45 Colt",
    action: "Double-action revolver",
    capacity: 6,
    barrelLengthIn: 6,
    summary: "The Anaconda chambered in .45 Colt with a 6-inch barrel.",
    publisher: "Colt",
    retailerId: "colt",
    url: "https://www.colt.com/detail-page/anaconda-45-colt-6/",
    title: 'Anaconda (.45 Colt, 6")',
  }),
  S({
    id: "colt-single-action-army-45-colt",
    brand: "Colt",
    model: "Single Action Army",
    family: "Colt Single Action Army",
    variant: ".45 Colt",
    type: "handgun.sa-revolver",
    caliber: ".45 Colt",
    action: "Single-action revolver",
    summary:
      "Colt's classic single-action revolver, offered in 4.75, 5.5 and 7.5-inch barrel lengths.",
    publisher: "Colt",
    retailerId: "colt",
    url: "https://www.colt.com/detail-page/single-action-army/",
    title: "Single Action Army",
  }),

  /* ================= Staccato: researched ================= */
  S({
    id: "staccato-p",
    brand: "Staccato",
    model: "P",
    family: "Staccato P",
    type: "handgun.1911",
    caliber: "9mm Luger",
    action: "Single-action semi-automatic",
    capacity: 17,
    summary:
      "Full-size 2011-pattern duty and competition pistol that ships with two 17-round magazines. Staccato's own pages give slightly different barrel lengths, so none is stated here.",
    publisher: "Staccato",
    retailerId: "staccato",
    url: "https://staccato2011.com/products/staccato-p",
    title: "Staccato P",
  }),
  S({
    id: "staccato-c2",
    brand: "Staccato",
    model: "C2",
    family: "Staccato C2",
    type: "handgun.1911",
    caliber: "9mm Luger",
    action: "Single-action semi-automatic",
    capacity: 16,
    barrelLengthIn: 3.9,
    summary: "Compact 2011 with a 3.9-inch barrel and 16-round magazines.",
    publisher: "Staccato",
    retailerId: "staccato",
    url: "https://staccato2011.com/products/staccato-c2",
    title: "Staccato C2",
  }),
  S({
    id: "staccato-cs",
    brand: "Staccato",
    model: "CS",
    family: "Staccato CS",
    type: "handgun.1911",
    caliber: "9mm Luger",
    action: "Single-action semi-automatic",
    capacity: 15,
    barrelLengthIn: 3.5,
    summary:
      "Slimmer, shorter 2011 with a 3.5-inch barrel, aimed at concealed carry.",
    publisher: "Staccato",
    retailerId: "staccato",
    url: "https://staccato2011.com/products/staccato-cs",
    title: "Staccato CS Pistol",
  }),
  S({
    id: "staccato-xc",
    brand: "Staccato",
    model: "XC",
    family: "Staccato XC",
    type: "handgun.1911",
    caliber: "9mm Luger",
    action: "Single-action semi-automatic",
    capacity: 17,
    barrelLengthIn: 5,
    summary:
      "Competition-oriented 2011 with a 5-inch compensated barrel and two 17-round magazines.",
    publisher: "Staccato",
    retailerId: "staccato",
    url: "https://staccato2011.com/products/staccato-xc",
    title: "Staccato XC",
  }),
  S({
    id: "staccato-c",
    brand: "Staccato",
    model: "C",
    family: "Staccato C",
    type: "handgun.1911",
    caliber: "9mm Luger",
    action: "Single-action semi-automatic",
    summary:
      "Compact 2011-pattern pistol from Staccato, a predecessor in the line to the C2.",
    publisher: "Staccato",
    retailerId: "staccato",
    url: "https://staccato2011.com/products/staccato-c",
    title: "Staccato C",
  }),

  /* ================= Kel-Tec: researched ================= */
  S({
    id: "keltec-p17",
    brand: "Kel-Tec",
    model: "P17",
    family: "Kel-Tec P17",
    type: "handgun.striker",
    caliber: ".22 LR",
    action: "Semi-automatic rimfire",
    capacity: 16,
    barrelLengthIn: 3.8,
    summary:
      "Lightweight polymer .22 LR pistol with a 3.8-inch barrel and a 16-round single-stack magazine.",
    publisher: "Kel-Tec",
    retailerId: "kel-tec",
    url: "https://www.keltecweapons.com/firearm/pistols/p17/",
    title: "P17",
  }),
  S({
    id: "keltec-pmr-30",
    brand: "Kel-Tec",
    model: "PMR-30",
    family: "Kel-Tec PMR-30",
    type: "handgun.striker",
    caliber: ".22 WMR",
    action: "Semi-automatic",
    capacity: 30,
    summary:
      "Light .22 Magnum pistol with a 30-round magazine. The manufacturer's pages give two different barrel lengths, so none is stated.",
    publisher: "Kel-Tec",
    retailerId: "kel-tec",
    url: "https://www.keltecweapons.com/firearm/pistols/pmr30/",
    title: "PMR30",
  }),
  S({
    id: "keltec-rdb-223",
    brand: "Kel-Tec",
    model: "RDB",
    family: "Kel-Tec RDB",
    type: "rifle.bullpup",
    caliber: ".223 Remington",
    action: "Semi-automatic, gas-operated",
    capacity: 20,
    summary:
      "Bullpup rifle with downward ejection, chambered in .223 / 5.56 and fed from AR-15 magazines. Several barrel lengths and configurations are sold.",
    publisher: "Kel-Tec",
    retailerId: "kel-tec",
    url: "https://keltecweapons.com/firearm/rifles/rdb",
    title: "RDB",
  }),
  S({
    id: "keltec-ksg",
    brand: "Kel-Tec",
    model: "KSG",
    family: "Kel-Tec KSG",
    type: "shotgun.pump",
    caliber: "12 gauge",
    action: "Pump-action",
    capacity: 14,
    barrelLengthIn: 18.5,
    summary:
      "Compact bullpup pump shotgun with two tube magazines that together hold 14 shells, plus one in the chamber.",
    publisher: "Kel-Tec",
    retailerId: "kel-tec",
    url: "https://keltecweapons.com/firearm/shotguns/ksg",
    title: "KSG Bullpup Shotgun",
  }),

  /* ================= Magnum Research / Shadow Systems ================= */
  S({
    id: "magnum-research-desert-eagle-mark-xix-50ae",
    brand: "Magnum Research",
    model: "Desert Eagle Mark XIX .50 AE",
    family: "Desert Eagle Mark XIX",
    generation: "Mark XIX",
    variant: ".50 Action Express",
    type: "handgun.large",
    caliber: ".50 Action Express",
    action: "Gas-operated semi-automatic",
    capacity: 7,
    summary:
      "Large gas-operated semi-automatic pistol; the .50 AE version holds seven rounds.",
    publisher: "Magnum Research",
    retailerId: "magnum-research",
    url: "https://magnumresearch.com/desert-eagle",
    title: "Overview: Desert Eagle",
  }),
  S({
    id: "magnum-research-desert-eagle-mark-xix-44mag",
    brand: "Magnum Research",
    model: "Desert Eagle Mark XIX .44 Magnum",
    family: "Desert Eagle Mark XIX",
    generation: "Mark XIX",
    variant: ".44 Magnum",
    type: "handgun.large",
    caliber: ".44 Magnum",
    action: "Gas-operated semi-automatic",
    capacity: 8,
    summary:
      "Mark XIX Desert Eagle in .44 Magnum with an eight-round magazine.",
    publisher: "Magnum Research",
    retailerId: "magnum-research",
    url: "https://magnumresearch.com/desert-eagle",
    title: "Overview: Desert Eagle",
  }),
  S({
    id: "magnum-research-desert-eagle-mark-xix-357",
    brand: "Magnum Research",
    model: "Desert Eagle Mark XIX .357 Magnum",
    family: "Desert Eagle Mark XIX",
    generation: "Mark XIX",
    variant: ".357 Magnum",
    type: "handgun.large",
    caliber: ".357 Magnum",
    action: "Gas-operated semi-automatic",
    capacity: 9,
    summary: "Mark XIX Desert Eagle in .357 Magnum with a nine-round magazine.",
    publisher: "Magnum Research",
    retailerId: "magnum-research",
    url: "https://magnumresearch.com/desert-eagle",
    title: "Overview: Desert Eagle",
  }),
  S({
    id: "shadow-systems-xr920-elite",
    brand: "Shadow Systems",
    model: "XR920 Elite",
    family: "Shadow Systems XR920",
    variant: "Elite",
    type: "handgun.striker",
    caliber: "9mm Luger",
    action: STRIKER,
    barrelLengthIn: 4,
    summary:
      "Striker-fired 9mm with a full-size grip and a compact-length slide, with a 4-inch barrel.",
    publisher: "Shadow Systems",
    retailerId: "shadow-systems",
    url: "https://shadowsystemscorp.com/xr920",
    title: "XR920",
  }),
  S({
    id: "shadow-systems-dr920",
    brand: "Shadow Systems",
    model: "DR920",
    family: "Shadow Systems DR920",
    type: "handgun.striker",
    caliber: "9mm Luger",
    action: STRIKER,
    barrelLengthIn: 4.5,
    summary:
      "Full-size optic-ready 9mm from Shadow Systems with a 4.5-inch barrel.",
    publisher: "Shadow Systems",
    retailerId: "shadow-systems",
    url: "https://shadowsystemscorp.com/dr920",
    title: "DR920",
  }),

  /* ================= Listed: Springfield Armory ================= */
  L(SA, "Hellcat OSP", "Springfield Hellcat", "handgun.striker", {
    variant: "OSP",
  }),
  L(SA, "Hellcat Pro OSP", "Springfield Hellcat", "handgun.striker", {
    variant: "Pro OSP",
  }),
  L(SA, "Echelon 4.5F", "Springfield Echelon", "handgun.striker", {
    variant: "4.5F Full-size",
  }),
  L(SA, "XD-S Mod.2 3.3", "Springfield XD-S Mod.2", "handgun.striker", {
    variant: "3.3-inch",
  }),
  L(SA, "XD Mod.2 Service 4", "Springfield XD Mod.2", "handgun.striker", {
    variant: "Service, 4-inch",
  }),
  L(SA, "XD Mod.2 Sub-Compact 3", "Springfield XD Mod.2", "handgun.striker", {
    variant: "Sub-Compact, 3-inch",
  }),
  L(SA, "XD-M Elite 4.5 9mm", "Springfield XD-M Elite", "handgun.striker", {
    variant: "4.5-inch",
  }),
  L(SA, "Prodigy 4.25 9mm", "Springfield Prodigy", "handgun.1911", {
    variant: "4.25-inch, 9mm",
  }),
  L(SA, "Prodigy 5 9mm", "Springfield Prodigy", "handgun.1911", {
    variant: "5-inch, 9mm",
  }),
  L(SA, "1911 Emissary", "Springfield 1911 Emissary", "handgun.1911"),
  L(SA, "1911 Ronin", "Springfield 1911 Ronin", "handgun.1911"),
  L(SA, "1911 Ronin Operator", "Springfield 1911 Ronin", "handgun.1911", {
    variant: "Operator",
  }),
  L(SA, "1911 TRP", "Springfield 1911 TRP", "handgun.1911"),
  L(SA, "1911 Operator", "Springfield 1911 Operator", "handgun.1911"),
  L(SA, "SA-35", "Springfield SA-35", "handgun.hammer"),
  L(SA, "Saint Edge", "Springfield Saint Edge", "rifle.ar"),
  L(SA, "Hellion", "Springfield Hellion", "rifle.bullpup"),
  L(SA, "M1A Standard Issue", "Springfield M1A", "rifle.classic", {
    variant: "Standard Issue",
  }),
  L(SA, "M1A SOCOM 16", "Springfield M1A", "rifle.classic", {
    variant: "SOCOM 16",
  }),
  L(SA, "M1A Loaded", "Springfield M1A", "rifle.classic", {
    variant: "Loaded",
  }),

  /* ================= Listed: Ruger handguns ================= */
  L(RUG, "LCP II .380", "Ruger LCP II", "handgun.striker", {
    variant: ".380 ACP",
  }),
  L(RUG, "LCP II .22 LR", "Ruger LCP II", "handgun.striker", {
    variant: ".22 LR",
  }),
  L(RUG, "LCP MAX Manual Safety", "Ruger LCP MAX", "handgun.striker", {
    variant: "Manual safety",
  }),
  L(RUG, "Security-9", "Ruger Security-9", "handgun.striker"),
  L(RUG, "Security-9 Compact", "Ruger Security-9", "handgun.striker", {
    variant: "Compact",
  }),
  L(RUG, "MAX-9", "Ruger MAX-9", "handgun.striker"),
  L(RUG, "RXM", "Ruger RXM", "handgun.striker"),
  L(RUG, "American Pistol 9mm", "Ruger American Pistol", "handgun.striker", {
    variant: "9mm",
  }),
  L(
    RUG,
    "American Pistol Compact",
    "Ruger American Pistol",
    "handgun.striker",
    { variant: "Compact" }
  ),
  L(RUG, "Ruger-57", "Ruger-57", "handgun.striker"),
  L(RUG, "SR22", "Ruger SR22", "handgun.striker"),
  L(RUG, "LC9s", "Ruger LC9s", "handgun.striker"),
  L(RUG, "Mark IV Target", "Ruger Mark IV", "handgun.hammer", {
    generation: "Mark IV",
    variant: "Target",
  }),
  L(RUG, "Mark IV Hunter", "Ruger Mark IV", "handgun.hammer", {
    generation: "Mark IV",
    variant: "Hunter",
  }),
  L(RUG, "Mark IV 22/45 Lite", "Ruger Mark IV", "handgun.hammer", {
    generation: "Mark IV",
    variant: "22/45 Lite",
  }),
  L(RUG, "SR1911 Officer-Style", "Ruger SR1911", "handgun.1911", {
    variant: "Officer-style",
  }),
  L(RUG, "SR1911 Commander-Style", "Ruger SR1911", "handgun.1911", {
    variant: "Commander-style",
  }),
  L(RUG, "GP100 .357 Magnum 6-inch", "Ruger GP100", "handgun.revolver", {
    variant: "6-inch",
  }),
  L(RUG, "SP101 .357 Magnum", "Ruger SP101", "handgun.revolver"),
  L(RUG, "LCRx", "Ruger LCR", "handgun.revolver", { variant: "LCRx" }),
  L(RUG, "Wrangler", "Ruger Wrangler", "handgun.sa-revolver"),
  L(RUG, "Super Wrangler", "Ruger Super Wrangler", "handgun.sa-revolver"),
  L(RUG, "Blackhawk", "Ruger Blackhawk", "handgun.sa-revolver"),
  L(RUG, "Super Blackhawk", "Ruger Blackhawk", "handgun.sa-revolver", {
    variant: "Super Blackhawk",
  }),
  L(RUG, "New Vaquero", "Ruger Vaquero", "handgun.sa-revolver"),
  L(RUG, "Single-Six", "Ruger Single-Six", "handgun.sa-revolver"),
  L(RUG, "Redhawk", "Ruger Redhawk", "handgun.revolver", {
    variant: "Other chamberings",
  }),
  L(RUG, "Super Redhawk Alaskan", "Ruger Super Redhawk", "handgun.revolver", {
    variant: "Alaskan",
  }),

  /* ================= Listed: Taurus ================= */
  L(TAU, "G2c", "Taurus G2", "handgun.striker", { variant: "G2c" }),
  L(TAU, "G2s", "Taurus G2", "handgun.striker", { variant: "G2s" }),
  L(TAU, "G3 Tactical", "Taurus G3", "handgun.striker", {
    variant: "Tactical",
  }),
  L(TAU, "G3X", "Taurus G3", "handgun.striker", { variant: "G3X" }),
  L(TAU, "GX4", "Taurus GX4", "handgun.striker"),
  L(TAU, "GX4 XL", "Taurus GX4", "handgun.striker", { variant: "XL" }),
  L(TAU, "GX4 Carry", "Taurus GX4", "handgun.striker", { variant: "Carry" }),
  L(TAU, "GX4 T.O.R.O.", "Taurus GX4", "handgun.striker", {
    variant: "T.O.R.O.",
  }),
  L(TAU, "TX22", "Taurus TX22", "handgun.striker"),
  L(TAU, "TX22 Compact", "Taurus TX22", "handgun.striker", {
    variant: "Compact",
  }),
  L(TAU, "TH9", "Taurus TH", "handgun.striker", { variant: "TH9" }),
  L(TAU, "TH9c", "Taurus TH", "handgun.striker", { variant: "TH9c" }),
  L(TAU, "TH40", "Taurus TH", "handgun.striker", { variant: "TH40" }),
  L(TAU, "PT92", "Taurus PT92", "handgun.hammer"),
  L(TAU, "PT1911", "Taurus PT1911", "handgun.1911"),
  L(TAU, "605", "Taurus 605", "handgun.revolver"),
  L(TAU, "856 Ultra-Lite", "Taurus 856", "handgun.revolver", {
    variant: "Ultra-Lite",
  }),
  L(TAU, "856 Defender", "Taurus 856", "handgun.revolver", {
    variant: "Defender",
  }),
  L(TAU, "Raging Bull", "Taurus Raging Bull", "handgun.revolver"),
  L(TAU, "Tracker 992", "Taurus Tracker", "handgun.revolver", {
    variant: "992",
  }),

  /* ================= Listed: Kimber ================= */
  L("Kimber", "Micro 9 Two-Tone", "Kimber Micro 9", "handgun.1911", {
    variant: "Two-Tone",
  }),
  L("Kimber", "Micro 9 Rapide", "Kimber Micro 9", "handgun.1911", {
    variant: "Rapide",
  }),
  L("Kimber", "Micro .380", "Kimber Micro", "handgun.1911", {
    variant: ".380 ACP",
  }),
  L("Kimber", "KDS9c Silver", "Kimber KDS9c", "handgun.1911", {
    variant: "Silver",
  }),
  L("Kimber", "Stainless II", "Kimber Stainless II", "handgun.1911"),
  L("Kimber", "Pro Carry II", "Kimber Pro Carry II", "handgun.1911"),
  L("Kimber", "Ultra Carry II", "Kimber Ultra Carry II", "handgun.1911"),
  L("Kimber", "Custom TLE II", "Kimber Custom II", "handgun.1911", {
    variant: "TLE II",
  }),
  L("Kimber", "Super Carry Pro", "Kimber Super Carry", "handgun.1911", {
    variant: "Pro",
  }),
  L("Kimber", "K6s 2-inch", "Kimber K6s", "handgun.revolver", {
    variant: "2-inch",
  }),

  /* ================= Listed: Colt ================= */
  L("Colt", "1911 Government Model", "Colt 1911", "handgun.1911", {
    variant: "Government",
  }),
  L("Colt", "1911 Commander", "Colt 1911", "handgun.1911", {
    variant: "Commander",
  }),
  L("Colt", "Gold Cup Lite", "Colt Gold Cup", "handgun.1911"),
  L("Colt", "Combat Unit Rail Gun", "Colt 1911", "handgun.1911", {
    variant: "Combat Unit",
  }),
  L("Colt", "Mustang", "Colt Mustang", "handgun.hammer"),
  L("Colt", "Python 6-inch", "Colt Python", "handgun.revolver", {
    variant: "6-inch",
  }),
  L("Colt", "Cobra", "Colt Cobra", "handgun.revolver"),
  L("Colt", "Detective Special", "Colt Detective Special", "handgun.revolver"),
  L("Colt", "King Cobra Target", "Colt King Cobra", "handgun.revolver", {
    variant: "Target",
  }),
  L(
    "Colt",
    "Cowboy Single Action Army",
    "Colt Single Action Army",
    "handgun.sa-revolver",
    { variant: "Cowboy" }
  ),

  /* ================= Listed: Staccato ================= */
  L("Staccato", "XL", "Staccato XL", "handgun.1911"),
  L("Staccato", "P4", "Staccato P", "handgun.1911", { variant: "P4" }),
  L("Staccato", "HD P4.5", "Staccato HD", "handgun.1911", { variant: "P4.5" }),
  L("Staccato", "HD C3.6", "Staccato HD", "handgun.1911", { variant: "C3.6" }),
  L("Staccato", "C2 Duo", "Staccato C2", "handgun.1911", { variant: "Duo" }),

  /* ================= Listed: Kel-Tec ================= */
  L("Kel-Tec", "P15", "Kel-Tec P15", "handgun.striker"),
  L("Kel-Tec", "P32", "Kel-Tec P32", "handgun.striker"),
  L("Kel-Tec", "P3AT", "Kel-Tec P3AT", "handgun.striker"),
  L("Kel-Tec", "PF9", "Kel-Tec PF9", "handgun.striker"),
  L("Kel-Tec", "CP33", "Kel-Tec CP33", "handgun.striker"),
  L("Kel-Tec", "P50", "Kel-Tec P50", "handgun.large"),
  L("Kel-Tec", "SUB2000 Gen2", "Kel-Tec SUB2000", "rifle.pcc", {
    generation: "Gen2",
  }),
  L("Kel-Tec", "SU-16C", "Kel-Tec SU-16", "rifle.modern", {
    variant: "SU-16C",
  }),
  L("Kel-Tec", "RDB-C", "Kel-Tec RDB", "rifle.bullpup", { variant: "RDB-C" }),
  L("Kel-Tec", "KSG-25", "Kel-Tec KSG", "shotgun.pump", { variant: "KSG-25" }),

  /* ================= Listed: other makers ================= */
  L("Shadow Systems", "MR920", "Shadow Systems MR920", "handgun.striker"),
  L("Shadow Systems", "CR920", "Shadow Systems CR920", "handgun.striker"),
  L("Wilson Combat", "EDC X9", "Wilson Combat EDC X9", "handgun.1911"),
  L("Wilson Combat", "SFX9", "Wilson Combat SFX9", "handgun.1911"),
  L("Wilson Combat", "CQB", "Wilson Combat CQB", "handgun.1911"),
  L("Wilson Combat", "Classic", "Wilson Combat Classic", "handgun.1911"),
  L("Wilson Combat", "Experior", "Wilson Combat Experior", "handgun.1911"),
  L("Nighthawk Custom", "President", "Nighthawk President", "handgun.1911"),
  L("Nighthawk Custom", "Falcon", "Nighthawk Falcon", "handgun.1911"),
  L("Nighthawk Custom", "Shadow Hawk", "Nighthawk Shadow Hawk", "handgun.1911"),
  L("Nighthawk Custom", "Lady Hawk", "Nighthawk Lady Hawk", "handgun.1911"),
  L("Rock Island Armory", "1911 Tactical", "Rock Island 1911", "handgun.1911", {
    variant: "Tactical",
  }),
  L("Rock Island Armory", "1911 A2 FS", "Rock Island 1911", "handgun.1911", {
    variant: "A2 Full-size",
  }),
  L("Rock Island Armory", "Rock Ultra FS", "Rock Island 1911", "handgun.1911", {
    variant: "Rock Ultra Full-size",
  }),
  L("Bersa", "Thunder 380", "Bersa Thunder", "handgun.hammer", {
    variant: ".380 ACP",
  }),
  L("Bersa", "Thunder 9 Pro", "Bersa Thunder", "handgun.hammer", {
    variant: "9 Pro",
  }),
  L("Bersa", "BP9CC", "Bersa BP", "handgun.striker", { variant: "BP9CC" }),
  L("Stoeger", "STR-9", "Stoeger STR-9", "handgun.striker"),
  L("Stoeger", "STR-9C", "Stoeger STR-9", "handgun.striker", {
    variant: "Compact",
  }),
  L("Stoeger", "STR-9SC", "Stoeger STR-9", "handgun.striker", {
    variant: "Sub-Compact",
  }),
  L("Hi-Point", "C9", "Hi-Point C9", "handgun.striker"),
  L("Hi-Point", "JCP", "Hi-Point JCP", "handgun.striker"),
  L("Hi-Point", "CF380", "Hi-Point CF380", "handgun.striker"),
  L("Hi-Point", "YC9", "Hi-Point YC9", "handgun.striker"),
  L("Hi-Point", "995TS Carbine", "Hi-Point Carbine", "rifle.pcc", {
    variant: "995TS 9mm",
  }),
  L("Hi-Point", "4595TS Carbine", "Hi-Point Carbine", "rifle.pcc", {
    variant: "4595TS .45 ACP",
  }),
  L(
    "Charter Arms",
    "Undercover",
    "Charter Arms Undercover",
    "handgun.revolver"
  ),
  L("Charter Arms", "Bulldog", "Charter Arms Bulldog", "handgun.revolver"),
  L(
    "Charter Arms",
    "Pathfinder",
    "Charter Arms Pathfinder",
    "handgun.revolver"
  ),
  L("Charter Arms", "Mag Pug", "Charter Arms Mag Pug", "handgun.revolver"),
  L(
    "North American Arms",
    "Black Widow",
    "North American Arms Mini-Revolver",
    "handgun.sa-revolver",
    { variant: "Black Widow" }
  ),
  L(
    "North American Arms",
    "Mini-Revolver",
    "North American Arms Mini-Revolver",
    "handgun.sa-revolver"
  ),
  L(
    "North American Arms",
    "Sidewinder",
    "North American Arms Sidewinder",
    "handgun.sa-revolver"
  ),
  L("Magnum Research", "BFR", "Magnum Research BFR", "handgun.sa-revolver"),
  L("Mossberg", "MC2c", "Mossberg MC2", "handgun.striker", { variant: "MC2c" }),
  L("Mossberg", "MC2sc", "Mossberg MC2", "handgun.striker", {
    variant: "MC2sc",
  }),
  L("Savage Arms", "Stance", "Savage Stance", "handgun.striker"),
  L("Girsan", "MC1911 S", "Girsan MC1911", "handgun.1911", { variant: "S" }),
  L("Girsan", "MC P35", "Girsan MC P35", "handgun.hammer"),
  L("Tisas", "1911 Duty", "Tisas 1911", "handgun.1911", { variant: "Duty" }),
  L("Tisas", "Stingray 1911", "Tisas 1911", "handgun.1911", {
    variant: "Stingray",
  }),
  L("Tisas", "PX-9 Gen3", "Tisas PX-9", "handgun.striker", {
    generation: "Gen3",
  }),
  L("Arex", "Rex Zero 1S", "Arex Rex Zero 1", "handgun.striker", {
    variant: "1S",
  }),
  L("Arex", "Rex Zero 1CP", "Arex Rex Zero 1", "handgun.striker", {
    variant: "1CP",
  }),
  L("IWI", "Masada", "IWI Masada", "handgun.striker"),
  L("IWI", "Jericho 941", "IWI Jericho 941", "handgun.hammer"),
  L("Steyr", "M9-A2 MF", "Steyr M-A2", "handgun.striker", {
    variant: "M9-A2 MF",
  }),
  L("Steyr", "L9-A2 MF", "Steyr L-A2", "handgun.striker", {
    variant: "L9-A2 MF",
  }),
  L("Steyr", "C9-A2 MF", "Steyr C-A2", "handgun.striker", {
    variant: "C9-A2 MF",
  }),
  L("Chiappa", "Rhino 60DS", "Chiappa Rhino", "handgun.revolver", {
    variant: "60DS",
  }),
  L("Chiappa", "Rhino 200DS", "Chiappa Rhino", "handgun.revolver", {
    variant: "200DS",
  }),
  L("Heritage", "Rough Rider", "Heritage Rough Rider", "handgun.sa-revolver"),
  L("Diamondback", "DB9 Gen4", "Diamondback DB9", "handgun.striker", {
    generation: "Gen4",
  }),
  L("Diamondback", "DB15", "Diamondback DB15", "rifle.ar"),
];
