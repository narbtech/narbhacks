import type { z } from "zod";
import type { Firearm } from "../../contracts";

const D = "2026-11-22";
const src = (publisher: string, url: string, title?: string) => ({
  url,
  publisher,
  kind: "manufacturer" as const,
  title,
  retrievedAt: D,
});
const mfr = (retailerId: string, url: string, title?: string) => ({
  retailerId,
  kind: "manufacturer-page" as const,
  url,
  title,
  foundBy: "firearms",
  checkedAt: D,
});

const RUGER_AM = src(
  "Ruger",
  "https://ruger.com/products/americanRifleGenII/specSheets/46902.html",
  "Ruger American Rifle Generation II Standard, Model 46902"
);
const BERGARA_HMR = src(
  "Bergara USA",
  "https://www.bergara.online/us/rifles/b14/hmr-rifle/",
  "B-14 HMR"
);
const REM_SPS = src(
  "Remington",
  "https://www.remarms.com/rifles/bolt-action/model-700/model-700-sps",
  "Model 700 SPS"
);
const WIN_70 = src(
  "Winchester Repeating Arms",
  "https://www.winchesterguns.com/products/rifles/model-70/model-70-featherweight.html",
  "Model 70 Featherweight"
);
const MOSS_PAT = src(
  "Mossberg",
  "https://www.mossberg.com/mossberg-patriot-synthetic-27864.html",
  "Mossberg Patriot Synthetic"
);
const CHRIS_MESA = src(
  "Christensen Arms",
  "https://christensenarms.com/product/mesa/",
  "Mesa"
);
const SAV_110 = src(
  "Savage Arms",
  "https://savagearms.com/firearms/model/110-hunter",
  "110 Hunter"
);
const MAR_SBL = src(
  "Marlin",
  "https://www.marlinfirearms.com/s/model_70478/",
  "SBL Series Model 1895"
);
const MAR_TRAP = src(
  "Marlin",
  "https://www.marlinfirearms.com/s/model_70450/",
  "Trapper Series Model 1895"
);
const HENRY_BB = src(
  "Henry Repeating Arms",
  "https://www.henryusa.com/rifles/big-boy-x-model/",
  "H12 X Model"
);
const WIN_94 = src(
  "Winchester Repeating Arms",
  "https://www.winchesterguns.com/products/rifles/model-94/model-94-sporter.html",
  "Model 94 Sporter"
);
const ROSSI_R92 = src(
  "Rossi USA",
  "https://rossiusa.com/product/rifles/lever-action/372-r92-hardwood-357-mag-38-special-p-polished-black-oxide-16-in/",
  'Rossi R92 Lever Action 357Mag / 38Spl 16"'
);
const R1022_CARB = src(
  "Ruger",
  "https://www.ruger.com/products/1022Carbine/specSheets/31210.html",
  "Ruger 10/22 Carbine, Model 31210"
);
const R1022_TD = src(
  "Ruger",
  "https://ruger.com/products/1022Takedown/specSheets/21133.html",
  "Ruger 10/22 Takedown, Model 21133"
);
const R1022_TGT = src(
  "Ruger",
  "https://ruger.com/products/1022Target/specSheets/21186.html?buy=1",
  "Ruger 10/22 Target, Model 21186"
);
const CZ_457 = src(
  "CZ-USA",
  "https://cz-usa.com/product/cz-457-american/",
  "CZ 457 American"
);

export const FIREARMS_RIFLES: z.input<typeof Firearm>[] = [
  /* ---------------------------- bolt-action ---------------------------- */
  {
    id: "ruger-american-gen2-308",
    brand: "Ruger",
    model: "American Rifle Generation II Standard",
    family: "Ruger American Rifle",
    generation: "Gen II",
    variant: "Standard",
    type: "rifle.bolt",
    platform: "bolt",
    caliber: ".308 Winchester",
    action: "Bolt-action",
    capacity: "3",
    barrelLengthIn: 20,
    weightOz: 102.4,
    msrpUsd: 769,
    summary:
      "An affordable synthetic-stocked hunting rifle with a spiral-fluted, threaded barrel and an adjustable-length stock. It ships with a scope base already installed.",
    interfaces: {
      optic: [
        {
          standard: "picatinny",
          source: RUGER_AM,
          note: "Ruger lists a factory-installed one-piece Picatinny scope base",
        },
      ],
      muzzle: [{ standard: "thread.5/8x24", source: RUGER_AM }],
    },
    regulatory: ["firearm.rifle", "barrel.threaded"],
    sources: [RUGER_AM],
    listings: [mfr("ruger", RUGER_AM.url, RUGER_AM.title)],
    lastVerified: D,
  },
  {
    id: "bergara-b14-hmr-65cm",
    brand: "Bergara",
    model: "B-14 HMR",
    family: "Bergara B-14",
    variant: "HMR",
    type: "rifle.bolt",
    platform: "bolt",
    caliber: "6.5 Creedmoor",
    action: "Bolt-action",
    capacity: "5",
    barrelLengthIn: 22,
    weightOz: 153.6,
    msrpUsd: 1169,
    summary:
      "A hunting-and-match rifle in a molded mini-chassis style stock with a threaded, Cerakote-finished barrel and a detachable box magazine.",
    interfaces: {
      magazine: [
        {
          standard: "aics.sa",
          source: BERGARA_HMR,
          note: "Bergara lists an AICS detachable magazine",
        },
      ],
    },
    regulatory: ["firearm.rifle", "barrel.threaded"],
    sources: [BERGARA_HMR],
    listings: [mfr("bergara", BERGARA_HMR.url, BERGARA_HMR.title)],
    lastVerified: D,
  },
  {
    id: "remington-700-sps-308",
    brand: "Remington",
    model: "Model 700 SPS",
    family: "Remington 700",
    variant: "SPS",
    type: "rifle.bolt",
    platform: "bolt",
    caliber: ".308 Winchester",
    action: "Bolt-action",
    capacity: "4",
    barrelLengthIn: 24,
    weightOz: 116,
    summary:
      "The long-running Model 700 in a black synthetic stock with a matte blued carbon-steel barrel and receiver, aimed at everyday hunting use.",
    regulatory: ["firearm.rifle"],
    sources: [REM_SPS],
    listings: [mfr("remington", REM_SPS.url, REM_SPS.title)],
    lastVerified: D,
  },
  {
    id: "winchester-model-70-featherweight-308",
    brand: "Winchester",
    model: "Model 70 Featherweight",
    family: "Winchester Model 70",
    variant: "Featherweight",
    type: "rifle.bolt",
    platform: "bolt",
    caliber: ".308 Winchester",
    action: "Bolt-action",
    weightOz: 108,
    summary:
      "A walnut-stocked lightweight hunting rifle with a free-floated barrel and alloy bottom metal, offered across many chamberings.",
    regulatory: ["firearm.rifle"],
    sources: [WIN_70],
    listings: [mfr("winchester", WIN_70.url, WIN_70.title)],
    lastVerified: D,
  },
  {
    id: "mossberg-patriot-synthetic-308",
    brand: "Mossberg",
    model: "Patriot Synthetic",
    family: "Mossberg Patriot",
    variant: "Synthetic",
    type: "rifle.bolt",
    platform: "bolt",
    caliber: ".308 Winchester",
    action: "Bolt-action",
    capacity: "5+1",
    barrelLengthIn: 22,
    msrpUsd: 497,
    summary:
      "A budget-friendly synthetic-stocked hunting rifle with a fluted 22-inch barrel and a five-round magazine.",
    regulatory: ["firearm.rifle"],
    sources: [MOSS_PAT],
    listings: [mfr("mossberg", MOSS_PAT.url, MOSS_PAT.title)],
    lastVerified: D,
  },
  {
    id: "christensen-arms-mesa-65cm",
    brand: "Christensen Arms",
    model: "Mesa",
    family: "Christensen Arms Mesa",
    type: "rifle.bolt",
    platform: "bolt",
    caliber: "6.5 Creedmoor",
    action: "Bolt-action",
    capacity: "4",
    barrelLengthIn: 22,
    summary:
      "A lightweight hunting rifle with a button-rifled stainless barrel that comes with a removable radial muzzle brake in a standard thread.",
    interfaces: {
      muzzle: [
        {
          standard: "thread.1/2x28",
          source: CHRIS_MESA,
          note: "Removable radial brake threaded 1/2x28",
        },
      ],
    },
    regulatory: ["firearm.rifle", "barrel.threaded"],
    sources: [CHRIS_MESA],
    listings: [mfr("christensen-arms", CHRIS_MESA.url, CHRIS_MESA.title)],
    lastVerified: D,
  },
  {
    id: "savage-110-hunter-65cm",
    brand: "Savage Arms",
    model: "110 Hunter",
    family: "Savage 110",
    variant: "Hunter",
    type: "rifle.bolt",
    platform: "bolt",
    caliber: "6.5 Creedmoor",
    action: "Bolt-action",
    summary:
      "A synthetic-stocked centerfire hunting rifle from Savage's 110 family; dimensions and price vary by chambering and year.",
    regulatory: ["firearm.rifle"],
    sources: [SAV_110],
    listings: [mfr("savage-arms", SAV_110.url, SAV_110.title)],
    lastVerified: D,
  },

  /* ---------------------------- lever-action --------------------------- */
  {
    id: "marlin-1895-sbl-4570",
    brand: "Marlin",
    model: "1895 SBL",
    family: "Marlin 1895",
    variant: "SBL",
    type: "rifle.lever",
    platform: "lever",
    caliber: ".45-70 Government",
    action: "Lever-action",
    capacity: "6",
    barrelLengthIn: 19.1,
    weightOz: 116.8,
    msrpUsd: 1619,
    summary:
      "A stainless, laminate-stocked big-bore lever gun with a threaded barrel, tubular magazine and ghost-ring rear sight.",
    regulatory: ["firearm.rifle", "barrel.threaded"],
    sources: [MAR_SBL],
    listings: [mfr("marlin", MAR_SBL.url, MAR_SBL.title)],
    lastVerified: D,
  },
  {
    id: "marlin-1895-trapper-4570",
    brand: "Marlin",
    model: "1895 Trapper",
    family: "Marlin 1895",
    variant: "Trapper",
    type: "rifle.lever",
    platform: "lever",
    caliber: ".45-70 Government",
    action: "Lever-action",
    capacity: "5",
    barrelLengthIn: 16.17,
    weightOz: 113.6,
    msrpUsd: 1599,
    summary:
      "A short, handy .45-70 lever carbine with a threaded stainless barrel and a receiver-mounted peep sight.",
    regulatory: ["firearm.rifle", "barrel.threaded"],
    sources: [MAR_TRAP],
    listings: [mfr("marlin", MAR_TRAP.url, MAR_TRAP.title)],
    lastVerified: D,
  },
  {
    id: "henry-big-boy-x-model-45colt",
    brand: "Henry",
    model: "Big Boy X Model",
    family: "Henry Big Boy",
    variant: "X Model",
    type: "rifle.lever",
    platform: "lever",
    caliber: ".45 Colt",
    action: "Lever-action",
    barrelLengthIn: 17.4,
    weightOz: 116.8,
    summary:
      "A side-gate, tube-fed lever-action carbine with a round blued barrel, chambered in a classic revolver cartridge.",
    regulatory: ["firearm.rifle"],
    sources: [HENRY_BB],
    listings: [mfr("henry", HENRY_BB.url, HENRY_BB.title)],
    lastVerified: D,
  },
  {
    id: "winchester-model-94-sporter-3030",
    brand: "Winchester",
    model: "Model 94 Sporter",
    family: "Winchester Model 94",
    variant: "Sporter",
    type: "rifle.lever",
    platform: "lever",
    caliber: ".30-30 Winchester",
    action: "Lever-action",
    capacity: "8",
    barrelLengthIn: 24,
    summary:
      "The classic Model 94 deer rifle in a full-length 24-inch barrel configuration, with an eight-round tube magazine.",
    regulatory: ["firearm.rifle"],
    sources: [WIN_94],
    listings: [mfr("winchester", WIN_94.url, WIN_94.title)],
    lastVerified: D,
  },
  {
    id: "rossi-r92-16-357",
    brand: "Rossi",
    model: 'R92 16" Polished Black',
    family: "Rossi R92",
    variant: "16-inch, polished black",
    type: "rifle.lever",
    platform: "lever",
    caliber: ".357 Magnum",
    action: "Lever-action",
    capacity: "8",
    barrelLengthIn: 16,
    weightOz: 93.9,
    summary:
      "A compact hardwood-stocked lever carbine in the Model 92 style that also runs .38 Special.",
    regulatory: ["firearm.rifle"],
    sources: [ROSSI_R92],
    listings: [mfr("rossi", ROSSI_R92.url, ROSSI_R92.title)],
    lastVerified: D,
  },

  /* ------------------------------ rimfire ------------------------------ */
  {
    id: "ruger-1022-carbine-31210",
    brand: "Ruger",
    model: "10/22 Carbine (Black Synthetic)",
    family: "Ruger 10/22",
    variant: "Carbine, black synthetic",
    type: "rifle.rimfire",
    platform: "rimfire",
    caliber: ".22 LR",
    action: "Blowback semi-automatic",
    capacity: "10",
    weightOz: 70.4,
    msrpUsd: 369,
    summary:
      "The everyday 10/22 carbine in a black synthetic stock, fed from a detachable rotary magazine.",
    regulatory: ["firearm.rifle", "firearm.semi-auto-rifle"],
    sources: [R1022_CARB],
    listings: [mfr("ruger", R1022_CARB.url, R1022_CARB.title)],
    lastVerified: D,
  },
  {
    id: "ruger-1022-takedown-21133",
    brand: "Ruger",
    model: "10/22 Takedown (Fluted, Threaded)",
    family: "Ruger 10/22",
    variant: "Takedown, fluted, threaded",
    type: "rifle.rimfire",
    platform: "rimfire",
    caliber: ".22 LR",
    action: "Blowback semi-automatic",
    capacity: "10",
    barrelLengthIn: 16.12,
    weightOz: 84.8,
    msrpUsd: 799,
    summary:
      "A 10/22 that separates into two pieces for carry, in a variant with a fluted, threaded barrel.",
    regulatory: ["firearm.rifle", "firearm.semi-auto-rifle", "barrel.threaded"],
    sources: [R1022_TD],
    listings: [mfr("ruger", R1022_TD.url, R1022_TD.title)],
    lastVerified: D,
  },
  {
    id: "ruger-1022-target-21186",
    brand: "Ruger",
    model: "10/22 Target (Laminate Thumbhole)",
    family: "Ruger 10/22",
    variant: "Target, laminate thumbhole",
    type: "rifle.rimfire",
    platform: "rimfire",
    caliber: ".22 LR",
    action: "Blowback semi-automatic",
    capacity: "10",
    barrelLengthIn: 16.13,
    weightOz: 80,
    msrpUsd: 799,
    summary:
      "A target-oriented 10/22 with a laminate thumbhole stock and a tensioned barrel in an aluminum sleeve with a threaded muzzle.",
    interfaces: {
      muzzle: [{ standard: "thread.1/2x28", source: R1022_TGT }],
    },
    regulatory: ["firearm.rifle", "firearm.semi-auto-rifle", "barrel.threaded"],
    sources: [R1022_TGT],
    listings: [mfr("ruger", R1022_TGT.url, R1022_TGT.title)],
    lastVerified: D,
  },
  {
    id: "cz-457-american-22lr",
    brand: "CZ",
    model: "457 American",
    family: "CZ 457",
    variant: "American",
    type: "rifle.rimfire",
    platform: "rimfire",
    caliber: ".22 LR",
    action: "Bolt-action",
    capacity: "5",
    barrelLengthIn: 24,
    summary:
      "A walnut-stocked bolt-action rimfire with a cold-hammer-forged barrel, no iron sights and a fully adjustable trigger.",
    regulatory: ["firearm.rifle"],
    sources: [CZ_457],
    listings: [mfr("cz", CZ_457.url, CZ_457.title)],
    lastVerified: D,
  },
];
