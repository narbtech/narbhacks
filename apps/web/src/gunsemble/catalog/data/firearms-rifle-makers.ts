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

type FirearmType = z.input<typeof Firearm>["type"];

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

/** A model known to exist but not yet researched. */
function listed(
  brand: string,
  model: string,
  family: string,
  type: FirearmType,
  extra: { generation?: string; variant?: string; id?: string } = {}
): z.input<typeof Firearm> {
  return {
    id: extra.id ?? slug(`${brand} ${model}`),
    brand,
    model,
    family,
    ...(extra.generation ? { generation: extra.generation } : {}),
    ...(extra.variant ? { variant: extra.variant } : {}),
    type,
    status: "listed",
    regulatory: ["firearm.rifle"],
    lastVerified: TODAY,
  };
}

const RIFLE = ["firearm.rifle"] as const;
const SEMI = ["firearm.rifle", "firearm.semi-auto-rifle"] as const;

const RESEARCHED: z.input<typeof Firearm>[] = [
  /* ------------------------- Daniel Defense ------------------------- */
  {
    id: "daniel-defense-ddm4-v7-pro",
    brand: "Daniel Defense",
    model: "DDM4 V7 Pro",
    family: "Daniel Defense DDM4",
    generation: "V7",
    variant: "Pro, 18-inch barrel",
    type: "rifle.ar",
    caliber: "5.56x45mm NATO",
    action: "Gas-operated semi-automatic",
    barrelLengthIn: 18,
    summary:
      "A DDM4 V7 with a longer 18-inch heavy-profile barrel, aimed at shooters who want more reach from the AR-15 layout.",
    regulatory: [...SEMI],
    ...mfr(
      "Daniel Defense",
      "daniel-defense",
      "https://danieldefense.com/ddm4-v7pro.html",
      "Daniel Defense DDM4 V7 PRO"
    ),
    lastVerified: TODAY,
  },
  {
    id: "daniel-defense-mk18-riii",
    brand: "Daniel Defense",
    model: "MK18 RIII",
    family: "Daniel Defense MK18",
    variant: "10.3-inch barrel (SBR)",
    type: "rifle.ar",
    caliber: "5.56x45mm NATO",
    action: "Gas-operated semi-automatic",
    barrelLengthIn: 10.3,
    summary:
      "A short-barreled AR carbine with a 10.3-inch barrel and ambidextrous controls. Because of the barrel length it is a registered NFA item.",
    regulatory: [
      "firearm.rifle",
      "firearm.semi-auto-rifle",
      "nfa.short-barrel",
    ],
    ...mfr(
      "Daniel Defense",
      "daniel-defense",
      "https://danieldefense.com/mk18-riii.html",
      "Daniel Defense MK18 RIII"
    ),
    lastVerified: TODAY,
  },

  /* ------------------------- Aero Precision ------------------------- */
  {
    id: "aero-precision-m4e1-spartan-worn-16",
    brand: "Aero Precision",
    model: "M4E1 Spartan Worn Complete Rifle",
    family: "Aero Precision M4E1",
    variant: "16-inch, KeyMod handguard, Spartan Worn finish",
    type: "rifle.ar",
    caliber: "5.56x45mm NATO",
    action: "Gas-operated semi-automatic",
    barrelLengthIn: 16,
    summary:
      "A complete M4E1 AR-15 with a 16-inch mid-length barrel and a 15-inch KeyMod handguard in a worn-look Cerakote.",
    regulatory: [...SEMI],
    ...mfr(
      "Aero Precision",
      "aero-precision",
      "https://www.aeroprecisionusa.com/m4e1-spartan-worn-complete-rifle-16-5-56-w-15-keymod-handguard",
      "M4E1 Spartan Worn Complete Rifle, 16 inch 5.56"
    ),
    lastVerified: TODAY,
  },

  /* ------------------------- Palmetto State Armory ------------------------- */
  {
    id: "psa-sabre-ar10-forged-16-308",
    brand: "Palmetto State Armory",
    model: "Sabre AR-10 Rifle Forged 16-inch",
    family: "PSA Sabre AR-10",
    variant: "16-inch, .308",
    type: "rifle.ar10",
    caliber: ".308 Winchester",
    action: "Gas-operated semi-automatic",
    barrelLengthIn: 16,
    summary:
      "A large-frame AR-10 from the maker's premium Sabre line with a forged receiver set and a 16-inch barrel.",
    regulatory: [...SEMI],
    ...mfr(
      "Palmetto State Armory",
      "palmetto-state-armory",
      "https://palmettostatearmory.com/sabre/ar.html",
      "PSA Sabre AR Platform"
    ),
    lastVerified: TODAY,
  },
  {
    id: "psa-ar-v-16-9mm",
    brand: "Palmetto State Armory",
    model: "AR-V 16-inch 9mm Lightweight M-LOK",
    family: "PSA AR-V",
    variant: "16-inch, 9mm",
    type: "rifle.pcc",
    caliber: "9mm Luger",
    action: "Blowback semi-automatic",
    barrelLengthIn: 16,
    summary:
      "An AR-pattern 9mm carbine with a 16-inch barrel and an M-LOK handguard, built as a lightweight pistol-caliber rifle.",
    regulatory: [...SEMI],
    ...mfr(
      "Palmetto State Armory",
      "palmetto-state-armory",
      "https://palmettostatearmory.com/ar-v/rifles.html",
      "PSA AR-V rifles"
    ),
    lastVerified: TODAY,
  },

  /* ------------------------- Barrett ------------------------- */
  {
    id: "barrett-rec10-308",
    brand: "Barrett",
    model: "REC10",
    family: "Barrett REC10",
    variant: "16-inch, .308",
    type: "rifle.ar10",
    caliber: ".308 Winchester",
    action: "Direct-impingement semi-automatic",
    capacity: "20",
    barrelLengthIn: 16,
    summary:
      "A large-frame direct-impingement AR in .308 with a 16-inch barrel. Barrett also lists a 6.5 Creedmoor version with a 20-inch barrel.",
    regulatory: [...SEMI, "magazine.over-10"],
    ...mfr(
      "Barrett",
      "barrett",
      "https://barrett.net/products/firearms/rec10/",
      "Barrett REC10"
    ),
    lastVerified: TODAY,
  },
  {
    id: "barrett-m107a1-29",
    brand: "Barrett",
    model: "M107A1",
    family: "Barrett M107A1",
    variant: "29-inch barrel",
    type: "rifle.modern",
    caliber: ".50 BMG",
    action: "Recoil-operated semi-automatic",
    capacity: "10",
    barrelLengthIn: 29,
    weightOz: 459.2,
    summary:
      "A recoil-operated .50 BMG semi-automatic rifle with a 10-round magazine, offered with a 29-inch barrel.",
    regulatory: [...SEMI],
    ...mfr(
      "Barrett",
      "barrett",
      "https://barrett.net/products/firearms/m107a1/",
      "Barrett M107A1"
    ),
    lastVerified: TODAY,
  },
  {
    id: "barrett-m107a1-20-6",
    brand: "Barrett",
    model: "M107A1",
    family: "Barrett M107A1",
    variant: "20.6-inch barrel",
    type: "rifle.modern",
    caliber: ".50 BMG",
    action: "Recoil-operated semi-automatic",
    capacity: "10",
    barrelLengthIn: 20.6,
    weightOz: 438.4,
    summary:
      "The shorter-barreled M107A1 in .50 BMG, with a 20.6-inch barrel and a 10-round magazine.",
    regulatory: [...SEMI],
    ...mfr(
      "Barrett",
      "barrett",
      "https://barrett.net/products/firearms/m107a1/",
      "Barrett M107A1"
    ),
    lastVerified: TODAY,
  },
  {
    id: "barrett-model-82a1-50-bmg",
    brand: "Barrett",
    model: "Model 82A1",
    family: "Barrett Model 82A1",
    variant: ".50 BMG, 29-inch barrel",
    type: "rifle.modern",
    caliber: ".50 BMG",
    action: "Recoil-operated semi-automatic",
    barrelLengthIn: 29,
    weightOz: 523.2,
    summary:
      "The classic recoil-operated Barrett semi-automatic in .50 BMG with a 29-inch barrel. A .416 Barrett chambering is also offered.",
    regulatory: [...SEMI],
    ...mfr(
      "Barrett",
      "barrett",
      "https://barrett.net/products/firearms/model-82a1/",
      "Barrett Model 82A1"
    ),
    lastVerified: TODAY,
  },

  /* ------------------------- IWI and Steyr ------------------------- */
  {
    id: "iwi-tavor-x95-16-5",
    brand: "IWI",
    model: "Tavor X95",
    family: "IWI Tavor X95",
    variant: "5.56, 16.5-inch barrel",
    type: "rifle.bullpup",
    caliber: "5.56x45mm NATO",
    action: "Gas-operated semi-automatic",
    capacity: "30",
    barrelLengthIn: 16.5,
    summary:
      "A bullpup rifle that keeps a full-length barrel in a compact overall length by placing the magazine behind the grip.",
    regulatory: [...SEMI, "magazine.over-10"],
    ...mfr(
      "IWI US",
      "iwi",
      "https://iwi.us/firearms/tavor-x95/",
      "IWI Tavor X95"
    ),
    lastVerified: TODAY,
  },
  {
    id: "iwi-tavor-x95-13-sbr",
    brand: "IWI",
    model: "Tavor X95",
    family: "IWI Tavor X95",
    variant: "5.56, 13-inch barrel (SBR)",
    type: "rifle.bullpup",
    caliber: "5.56x45mm NATO",
    action: "Gas-operated semi-automatic",
    capacity: "30",
    barrelLengthIn: 13,
    summary:
      "The shortest Tavor X95 configuration, with a 13-inch barrel that makes it a short-barreled rifle under the NFA.",
    regulatory: [
      "firearm.rifle",
      "firearm.semi-auto-rifle",
      "magazine.over-10",
      "nfa.short-barrel",
    ],
    ...mfr(
      "IWI US",
      "iwi",
      "https://iwi.us/firearms/tavor-x95/",
      "IWI Tavor X95"
    ),
    lastVerified: TODAY,
  },
  {
    id: "iwi-tavor-x95-18-5-restricted",
    brand: "IWI",
    model: "Tavor X95",
    family: "IWI Tavor X95",
    variant: "5.56, 18.5-inch barrel, restricted-state version",
    type: "rifle.bullpup",
    caliber: "5.56x45mm NATO",
    action: "Gas-operated semi-automatic",
    capacity: "10",
    barrelLengthIn: 18.5,
    summary:
      "A Tavor X95 version made for states with feature and magazine restrictions, with an 18.5-inch barrel and a 10-round magazine.",
    regulatory: [...SEMI],
    ...mfr(
      "IWI US",
      "iwi",
      "https://iwi.us/firearms/tavor-x95/5-56-nato-18-5in-barrel-restricted-state/",
      "IWI Tavor X95 18.5 inch restricted-state"
    ),
    lastVerified: TODAY,
  },
  {
    id: "iwi-tavor-7-16-5",
    brand: "IWI",
    model: "Tavor 7",
    family: "IWI Tavor 7",
    variant: "7.62 NATO, 16.5-inch barrel",
    type: "rifle.bullpup",
    caliber: "7.62x51mm NATO",
    action: "Gas-operated semi-automatic",
    capacity: "20",
    barrelLengthIn: 16.5,
    summary:
      "A full-power bullpup rifle with a 16.5-inch barrel, fed from a 20-round magazine.",
    regulatory: [...SEMI, "magazine.over-10"],
    ...mfr(
      "IWI US",
      "iwi",
      "https://iwi.us/firearms/tavor-7/7-62-nato-16-5in-barrel/",
      "IWI Tavor 7 16.5 inch"
    ),
    lastVerified: TODAY,
  },
  {
    id: "steyr-aug-a3-m1-16",
    brand: "Steyr Arms",
    model: "AUG A3 M1",
    family: "Steyr AUG",
    generation: "A3 M1",
    variant: "16-inch barrel, 5.56",
    type: "rifle.bullpup",
    caliber: "5.56x45mm NATO",
    action: "Gas-operated semi-automatic",
    capacity: "30",
    barrelLengthIn: 16,
    summary:
      "The current US-market version of the Austrian bullpup, with a 16-inch cold hammer-forged barrel and a 30-round magazine.",
    regulatory: [...SEMI, "magazine.over-10"],
    sources: [
      {
        url: "https://www.primaryarms.com/steyr-arms-aug-a3-m1-5-56-nato-bullpup-rifle-extended-rail-16-od-green",
        publisher: "Primary Arms",
        kind: "retailer",
        title: "Steyr Arms AUG A3 M1 5.56 NATO Bullpup Rifle, 16 inch",
        retrievedAt: TODAY,
      },
    ],
    listings: [
      {
        retailerId: "primary-arms",
        kind: "product-page",
        url: "https://www.primaryarms.com/steyr-arms-aug-a3-m1-5-56-nato-bullpup-rifle-extended-rail-16-od-green",
        title: "Steyr Arms AUG A3 M1 5.56 NATO Bullpup Rifle, 16 inch",
        foundBy: "firearms",
        checkedAt: TODAY,
      },
    ],
    lastVerified: TODAY,
  },

  /* ------------------------- Ruger ------------------------- */
  {
    id: "ruger-1022-compact-31114",
    brand: "Ruger",
    model: "10/22 Compact (31114)",
    family: "Ruger 10/22",
    variant: "Compact",
    type: "rifle.rimfire",
    caliber: ".22 LR",
    action: "Blowback semi-automatic",
    capacity: "10",
    barrelLengthIn: 16.12,
    msrpUsd: 379,
    summary:
      "A shorter 10/22 with a 16.12-inch barrel, fed from the usual 10-round rotary magazine.",
    regulatory: [...SEMI],
    ...mfr(
      "Ruger",
      "ruger",
      "https://ruger.com/products/1022Compact/models.html",
      "Ruger 10/22 Compact models"
    ),
    lastVerified: TODAY,
  },
  {
    id: "ruger-mini-14-ranch-5802",
    brand: "Ruger",
    model: "Mini-14 Ranch Rifle (5802)",
    family: "Ruger Mini-14",
    variant: "Ranch, hardwood stock",
    type: "rifle.classic",
    caliber: "5.56x45mm NATO",
    action: "Gas-operated semi-automatic",
    capacity: "5",
    barrelLengthIn: 18.5,
    msrpUsd: 1389,
    summary:
      "The long-running ranch-style carbine in a hardwood stock with an 18.5-inch barrel and a 5-round magazine.",
    regulatory: [...SEMI],
    ...mfr(
      "Ruger",
      "ruger",
      "https://www.ruger.com/products/mini14RanchRifle/specSheets/5802.html",
      "Ruger Mini-14 Ranch Rifle model 5802"
    ),
    lastVerified: TODAY,
  },
  {
    id: "ruger-mini-14-ranch-5817",
    brand: "Ruger",
    model: "Mini-14 Ranch Rifle (5817)",
    family: "Ruger Mini-14",
    variant: "Ranch, stainless, 20-round",
    type: "rifle.classic",
    caliber: "5.56x45mm NATO",
    action: "Gas-operated semi-automatic",
    capacity: "20",
    msrpUsd: 1489,
    summary:
      "A stainless Mini-14 Ranch Rifle supplied with a 20-round magazine.",
    regulatory: [...SEMI, "magazine.over-10"],
    ...mfr(
      "Ruger",
      "ruger",
      "https://ruger.com/products/mini14RanchRifle/specSheets/5817.html",
      "Ruger Mini-14 Ranch Rifle model 5817"
    ),
    lastVerified: TODAY,
  },
  {
    id: "ruger-mini-thirty-5853",
    brand: "Ruger",
    model: "Mini Thirty (5853)",
    family: "Ruger Mini-14",
    variant: "Mini Thirty, 7.62x39, stainless, synthetic stock",
    type: "rifle.classic",
    caliber: "7.62x39mm",
    action: "Gas-operated semi-automatic",
    capacity: "20",
    barrelLengthIn: 18.5,
    weightOz: 107.2,
    summary:
      "The Mini-14 action chambered in 7.62x39 with an 18.5-inch barrel, a matte stainless finish and a black synthetic stock.",
    regulatory: [...SEMI, "magazine.over-10"],
    ...mfr(
      "Ruger",
      "ruger",
      "https://ruger.com/products/miniThirty/specSheets/5853.html",
      "Ruger Mini Thirty model 5853"
    ),
    lastVerified: TODAY,
  },
  {
    id: "ruger-mini-thirty-5854",
    brand: "Ruger",
    model: "Mini Thirty (5854)",
    family: "Ruger Mini-14",
    variant: "Mini Thirty, 7.62x39, 16.12-inch threaded barrel",
    type: "rifle.classic",
    caliber: "7.62x39mm",
    action: "Gas-operated semi-automatic",
    capacity: "20",
    barrelLengthIn: 16.12,
    weightOz: 107.2,
    summary:
      "A shorter Mini Thirty with a 16.12-inch barrel threaded 5/8x24 and a blued alloy steel receiver.",
    regulatory: [...SEMI, "magazine.over-10", "barrel.threaded"],
    ...mfr(
      "Ruger",
      "ruger",
      "https://ruger.com/products/miniThirty/specSheets/5854.html",
      "Ruger Mini Thirty model 5854"
    ),
    lastVerified: TODAY,
  },

  /* ------------------------- Tikka ------------------------- */
  {
    id: "tikka-t3x-lite-223",
    brand: "Tikka",
    model: "T3x Lite (.223 Remington)",
    family: "Tikka T3x",
    variant: "Lite, .223 Remington",
    type: "rifle.bolt",
    caliber: ".223 Remington",
    action: "Bolt-action repeater",
    capacity: "4+1",
    barrelLengthIn: 22.4,
    summary:
      "The lightweight synthetic-stocked T3x in .223 Remington with a 22.4-inch barrel. The line also covers calibers from .22-250 up to .300 Win Mag.",
    regulatory: [...RIFLE],
    ...mfr(
      "Tikka",
      "tikka",
      "https://choose.tikka.fi/usa/group/tikka/t3x-lite",
      "Tikka T3x Lite"
    ),
    lastVerified: TODAY,
  },

  /* ------------------------- Savage ------------------------- */
  {
    id: "savage-110-elite-precision-65cm",
    brand: "Savage Arms",
    model: "110 Elite Precision (6.5 Creedmoor)",
    family: "Savage 110",
    variant: "Elite Precision, 6.5 Creedmoor",
    type: "rifle.bolt",
    caliber: "6.5 Creedmoor",
    action: "Bolt-action repeater",
    summary:
      "A precision-oriented 110 with a stainless receiver, adjustable MDT chassis with an ARCA rail, and a Modified Palma barrel contour.",
    regulatory: [...RIFLE],
    ...mfr(
      "Savage Arms",
      "savage-arms",
      "https://savagearms.com/firearms/model/110-elite-precision",
      "Savage 110 Elite Precision"
    ),
    lastVerified: TODAY,
  },

  /* ------------------------- Winchester ------------------------- */
  {
    id: "winchester-model-1886-short-rifle",
    brand: "Winchester",
    model: "Model 1886 Short Rifle",
    family: "Winchester Model 1886",
    variant: "Short Rifle, 24-inch barrel",
    type: "rifle.lever",
    caliber: ".45-70 Government",
    action: "Lever-action",
    barrelLengthIn: 24,
    summary:
      "A reproduction of the 1886 lever gun with a 24-inch round barrel. It is also offered in .45-90 Winchester.",
    regulatory: [...RIFLE],
    ...mfr(
      "Winchester Repeating Arms",
      "winchester",
      "https://www.winchesterguns.com/products/rifles/model-1886/model-1886-short-rifle.html",
      "Winchester Model 1886 Short Rifle"
    ),
    lastVerified: TODAY,
  },
  {
    id: "winchester-model-1873-short-rifle",
    brand: "Winchester",
    model: "Model 1873 Short Rifle",
    family: "Winchester Model 1873",
    variant: "Short Rifle, 20-inch barrel",
    type: "rifle.lever",
    caliber: ".45 Colt",
    action: "Lever-action",
    capacity: "10",
    barrelLengthIn: 20,
    summary:
      "A reproduction of the 1873 with a 20-inch round barrel and a 10-round tube. It is also offered in .357/.38 and .44-40.",
    regulatory: [...RIFLE],
    ...mfr(
      "Winchester Repeating Arms",
      "winchester",
      "https://www.winchesterguns.com/products/rifles/model-1873/model-1873-short-rifle.html",
      "Winchester Model 1873 Short Rifle"
    ),
    lastVerified: TODAY,
  },

  /* ------------------------- Marlin ------------------------- */
  {
    id: "marlin-1895-guide-gun-70456",
    brand: "Marlin",
    model: "Model 1895 Guide Gun (70456)",
    family: "Marlin 1895",
    variant: "Guide Gun",
    type: "rifle.lever",
    caliber: ".45-70 Government",
    action: "Lever-action",
    capacity: "6",
    barrelLengthIn: 19.1,
    weightOz: 118.4,
    summary:
      "A short-barreled .45-70 lever gun with a brown laminate stock and a six-round tubular magazine.",
    regulatory: [...RIFLE],
    ...mfr(
      "Marlin",
      "marlin",
      "https://www.marlinfirearms.com/s/model_70456/",
      "Marlin Guide Gun Series Model 1895"
    ),
    lastVerified: TODAY,
  },
  {
    id: "marlin-1894-classic-70401",
    brand: "Marlin",
    model: "Model 1894 Classic (70401)",
    family: "Marlin 1894",
    variant: "Classic, .44 Magnum",
    type: "rifle.lever",
    caliber: ".44 Magnum",
    action: "Lever-action",
    capacity: "10",
    barrelLengthIn: 20.25,
    weightOz: 102.4,
    summary:
      "A traditional 1894 with an American black walnut stock, satin blued finish and a 20.25-inch barrel.",
    regulatory: [...RIFLE],
    ...mfr(
      "Marlin",
      "marlin",
      "https://www.marlinfirearms.com/s/model_70401/",
      "Marlin Classic Series Model 1894"
    ),
    lastVerified: TODAY,
  },
  {
    id: "marlin-1894-dark-44mag",
    brand: "Marlin",
    model: "Model 1894 Dark Series",
    family: "Marlin 1894",
    variant: "Dark Series, .44 Magnum, threaded barrel",
    type: "rifle.lever",
    caliber: ".44 Magnum",
    action: "Lever-action",
    capacity: "8",
    barrelLengthIn: 16.17,
    summary:
      "A tactical-styled 1894 with a polymer stock, Picatinny rail and a 16.17-inch threaded barrel that ships with a muzzle brake.",
    regulatory: [...RIFLE, "barrel.threaded"],
    ...mfr(
      "Marlin",
      "marlin",
      "https://www.marlinfirearms.com/s/leverAction-DarkSeries/",
      "Marlin Dark Series lever-action rifles"
    ),
    lastVerified: TODAY,
  },
  {
    id: "marlin-1894-guide-gun-70917",
    brand: "Marlin",
    model: "Model 1894 Guide Gun (70917)",
    family: "Marlin 1894",
    variant: "Guide Gun, .44 Magnum",
    type: "rifle.lever",
    caliber: ".44 Magnum",
    action: "Lever-action",
    summary: "The Guide Gun configuration of the 1894 in .44 Magnum.",
    regulatory: [...RIFLE],
    ...mfr(
      "Marlin",
      "marlin",
      "https://www.marlinfirearms.com/s/model_70917/",
      "Marlin Guide Gun Series Model 1894 in .44 Rem. Mag."
    ),
    lastVerified: TODAY,
  },

  /* ------------------------- Henry ------------------------- */
  {
    id: "henry-big-boy-h9-3030",
    brand: "Henry",
    model: "H009BG Big Boy Side Gate",
    family: "Henry Big Boy",
    variant: "Brass receiver, .30-30",
    type: "rifle.lever",
    caliber: ".30-30 Winchester",
    action: "Lever-action",
    barrelLengthIn: 20,
    weightOz: 132.8,
    summary:
      "A brass-receiver Big Boy with a 20-inch octagonal blued barrel and a side loading gate, chambered in .30-30.",
    regulatory: [...RIFLE],
    ...mfr(
      "Henry",
      "henry",
      "https://www.henryusa.com/media-kit/firearm-specifications/big-boy-lever-action-rifles/",
      "Henry Big Boy lever action rifles"
    ),
    lastVerified: TODAY,
  },
  {
    id: "henry-big-boy-h10-4570",
    brand: "Henry",
    model: "H010BG Big Boy Side Gate",
    family: "Henry Big Boy",
    variant: "Brass receiver, .45-70",
    type: "rifle.lever",
    caliber: ".45-70 Government",
    action: "Lever-action",
    capacity: "6",
    barrelLengthIn: 22,
    weightOz: 129.6,
    summary:
      "A Big Boy in .45-70 with a 22-inch octagonal blued barrel, a brass receiver and a side loading gate.",
    regulatory: [...RIFLE],
    ...mfr(
      "Henry",
      "henry",
      "https://www.henryusa.com/media-kit/firearm-specifications/big-boy-lever-action-rifles/",
      "Henry Big Boy lever action rifles"
    ),
    lastVerified: TODAY,
  },
  {
    id: "henry-big-boy-h6-44mag",
    brand: "Henry",
    model: "H006G Big Boy Side Gate",
    family: "Henry Big Boy",
    variant: "Brass receiver, .44 Magnum",
    type: "rifle.lever",
    caliber: ".44 Magnum",
    action: "Lever-action",
    capacity: "10",
    barrelLengthIn: 20,
    weightOz: 138.9,
    summary:
      "A pistol-caliber Big Boy in .44 Magnum/.44 Special with a 20-inch octagonal barrel, a side gate and a 10-round tube. A .357 Magnum version also exists.",
    regulatory: [...RIFLE],
    ...mfr(
      "Henry",
      "henry",
      "https://www.henryusa.com/media-kit/firearm-specifications/big-boy-lever-action-rifles/",
      "Henry Big Boy lever action rifles"
    ),
    lastVerified: TODAY,
  },
  {
    id: "henry-golden-boy-h4-22",
    brand: "Henry",
    model: "H004 Golden Boy",
    family: "Henry Golden Boy",
    variant: ".22 S/L/LR",
    type: "rifle.rimfire",
    caliber: ".22 LR",
    action: "Lever-action",
    capacity: "16",
    barrelLengthIn: 20,
    weightOz: 108,
    summary:
      "A brass-receiver rimfire lever gun with a 20-inch octagonal barrel and a walnut stock. The tube holds 16 Long Rifle rounds.",
    regulatory: [...RIFLE],
    ...mfr(
      "Henry",
      "henry",
      "https://www.henryusa.com/media-kit/firearm-specifications/golden-boy-rifles/",
      "Henry Golden Boy rifles"
    ),
    lastVerified: TODAY,
  },

  {
    id: "colt-m4-carbine-cr6920",
    brand: "Colt",
    model: "M4 Carbine CR6920",
    family: "Colt M4 Carbine",
    variant: "CR6920",
    type: "rifle.ar",
    caliber: "5.56x45mm NATO",
    action: "Gas-operated semi-automatic",
    capacity: "30+1",
    barrelLengthIn: 16.1,
    summary:
      "Colt's civilian M4-pattern carbine with a 16.1-inch chrome-lined barrel and 30-round magazine.",
    regulatory: [...SEMI],
    sources: [
      {
        url: "https://www.sportsmans.com/shooting-gear-gun-supplies/modern-sporting-rifles/colt-6920-m4-carbine-556mm-nato-161in-matte-black-semi-automatic-modern-sporting-rifle-301-rounds/p/1663887",
        publisher: "Sportsman's Warehouse",
        kind: "retailer",
        title: "Colt 6920 M4 Carbine 5.56mm 16.1in",
        retrievedAt: TODAY,
      },
    ],
    listings: [],
    lastVerified: TODAY,
  },
  {
    id: "daniel-defense-ddm4-v7",
    brand: "Daniel Defense",
    model: "DDM4 V7",
    family: "Daniel Defense DDM4",
    variant: "V7",
    type: "rifle.ar",
    caliber: "5.56x45mm NATO",
    action: "Gas-operated semi-automatic",
    barrelLengthIn: 16,
    summary:
      "The core DDM4 V7 carbine with a 16-inch barrel and mid-length gas system; also sold in .300 Blackout and with longer or shorter barrels.",
    regulatory: [...SEMI],
    sources: [
      {
        url: "https://www.sportsmans.com/daniel-defense-ddm4-v7-semi-automatic-rifle",
        publisher: "Sportsman's Warehouse",
        kind: "retailer",
        title: "Daniel Defense DDM4 V7",
        retrievedAt: TODAY,
      },
    ],
    listings: [],
    lastVerified: TODAY,
  },
  {
    id: "springfield-armory-m1a-socom-16",
    brand: "Springfield Armory",
    model: "M1A SOCOM 16",
    family: "Springfield M1A",
    variant: "SOCOM 16",
    type: "rifle.classic",
    caliber: ".308 Winchester",
    action: "Gas-operated semi-automatic",
    barrelLengthIn: 16.25,
    summary:
      "Short-barrel M1A with a 16.25-inch barrel, 1:11 twist and 37.25-inch overall length.",
    regulatory: [...SEMI],
    ...mfr(
      "Springfield Armory",
      "springfield-armory",
      "https://www.springfield-armory.com/m1a-series-rifles/socom-16-rifles/",
      "M1A SOCOM 16 Rifles"
    ),
    lastVerified: TODAY,
  },
  {
    id: "tikka-t3x-ctr",
    brand: "Tikka",
    model: "T3x CTR",
    family: "Tikka T3x",
    variant: "CTR",
    type: "rifle.bolt",
    caliber: "6.5 Creedmoor",
    action: "Bolt-action repeater",
    capacity: "10",
    barrelLengthIn: 24,
    summary:
      "Compact tactical-style T3x with a 24-inch barrel, a detachable 10-round magazine and a Picatinny optics rail, shown in 6.5 Creedmoor.",
    regulatory: [...RIFLE],
    sources: [
      {
        url: "https://www.gun-tests.com/rifles/tikka-t3x-ctr-jrtxc382cas-6-5-creedmoor/",
        publisher: "Gun Tests",
        kind: "other",
        title: "Tikka T3X CTR JRTXC382CAS 6.5 Creedmoor",
        retrievedAt: TODAY,
      },
    ],
    listings: [],
    lastVerified: TODAY,
  },
  {
    id: "bergara-b-14-hunter",
    brand: "Bergara",
    model: "B-14 Hunter",
    family: "Bergara B-14",
    variant: "Hunter",
    type: "rifle.bolt",
    caliber: "6.5 Creedmoor",
    action: "Bolt-action repeater",
    summary:
      "Hunting rifle in the B-14 line, sold in 6.5 Creedmoor and .308 among other chamberings.",
    regulatory: [...RIFLE],
    sources: [
      {
        url: "https://www.sportsmans.com/bergara-b-14-hunter-bolt-action-rifle",
        publisher: "Sportsman's Warehouse",
        kind: "retailer",
        title: "Bergara B14 Hunter",
        retrievedAt: TODAY,
      },
    ],
    listings: [],
    lastVerified: TODAY,
  },
  {
    id: "savage-arms-axis-ii-xp",
    brand: "Savage Arms",
    model: "Axis II XP",
    family: "Savage Axis",
    variant: "Axis II XP",
    type: "rifle.bolt",
    caliber: "6.5 Creedmoor",
    action: "Bolt-action repeater",
    summary:
      "Entry-level scoped-package Axis II, with listed chamberings including .223 Remington and 6.5 Creedmoor on 20 or 22-inch barrels.",
    regulatory: [...RIFLE],
    ...mfr(
      "Savage Arms",
      "savage-arms",
      "https://savagearms.com/firearms/productsheet/axis-ii-xp",
      "Axis II XP product sheet"
    ),
    lastVerified: TODAY,
  },
  {
    id: "ruger-american-rifle-gen-ii-predator",
    brand: "Ruger",
    model: "American Rifle Gen II Predator",
    family: "Ruger American Gen II",
    variant: "Predator",
    type: "rifle.bolt",
    caliber: ".308 Winchester",
    action: "Bolt-action repeater",
    capacity: "3",
    barrelLengthIn: 22,
    summary:
      "Predator version of the Gen II American with a 22-inch barrel and Burnt Bronze Cerakote finish.",
    regulatory: [...RIFLE],
    sources: [
      {
        url: "https://www.cabelas.com/shop/en/ruger-american-gen-ii-predator-bolt-action-rifle-with-ai-style-magwell-308-win-4018577",
        publisher: "Cabela's",
        kind: "retailer",
        title: "Ruger American Gen II Predator .308 Win",
        retrievedAt: TODAY,
      },
    ],
    listings: [],
    lastVerified: TODAY,
  },
  {
    id: "winchester-model-70-featherweight",
    brand: "Winchester",
    model: "Model 70 Featherweight",
    family: "Winchester Model 70",
    variant: "Featherweight",
    type: "rifle.bolt",
    caliber: ".308 Winchester",
    action: "Bolt-action repeater",
    barrelLengthIn: 22,
    weightOz: 108,
    summary:
      "Light-handling Model 70 sporter with a 22-inch barrel, 42.25-inch overall length and a stated weight of 6 lb 12 oz.",
    regulatory: [...RIFLE],
    ...mfr(
      "Winchester Repeating Arms",
      "winchester",
      "https://www.winchesterguns.com/products/rifles/model-70/model-70-featherweight.html",
      "Model 70 Featherweight"
    ),
    lastVerified: TODAY,
  },
  {
    id: "winchester-model-70-super-grade",
    brand: "Winchester",
    model: "Model 70 Super Grade",
    family: "Winchester Model 70",
    variant: "Super Grade",
    type: "rifle.bolt",
    caliber: ".300 Winchester Magnum",
    action: "Bolt-action repeater",
    capacity: "3",
    barrelLengthIn: 26,
    summary:
      "Upgraded Model 70 with fancy-grade walnut, shown here in .300 Winchester Magnum with a 26-inch barrel.",
    regulatory: [...RIFLE],
    sources: [
      {
        url: "https://www.cheaperthandirt.com/winchester-model-70-super-grade-bolt-action-rifle-.300-winchester-magnum-26-barrel-3-rounds-fancy-grade-walnut-stock-blued-steel-bolt-and-barrel/FC-048702116599.html",
        publisher: "Cheaper Than Dirt",
        kind: "retailer",
        title: "Winchester Model 70 Super Grade .300 Win Mag",
        retrievedAt: TODAY,
      },
    ],
    listings: [],
    lastVerified: TODAY,
  },
  {
    id: "browning-x-bolt-2-hunter",
    brand: "Browning",
    model: "X-Bolt 2 Hunter",
    family: "Browning X-Bolt 2",
    variant: "Hunter",
    type: "rifle.bolt",
    caliber: "6.5 Creedmoor",
    action: "Bolt-action repeater",
    barrelLengthIn: 22,
    summary:
      "Walnut-stocked X-Bolt 2 hunting rifle offered in many chamberings, with 22-inch barrels on the short-action calibers like 6.5 Creedmoor.",
    regulatory: [...RIFLE],
    ...mfr(
      "Browning",
      "browning",
      "https://www.browning.com/products/firearms/rifles/x-bolt/x-bolt-hunter.html",
      "X-Bolt 2 Hunter"
    ),
    lastVerified: TODAY,
  },
  {
    id: "marlin-model-336-classic",
    brand: "Marlin",
    model: "Model 336 Classic",
    family: "Marlin 336",
    variant: "Classic",
    type: "rifle.lever",
    caliber: ".30-30 Winchester",
    action: "Lever-action",
    capacity: "6",
    barrelLengthIn: 20.25,
    summary:
      "Classic-series 336 carbine-style lever gun with a 20.25-inch barrel and six-round tube.",
    regulatory: [...RIFLE],
    ...mfr(
      "Marlin",
      "marlin",
      "https://marlinfirearms.com/s/leverAction-ClassicSeries/",
      "Classic Series Lever-Action Rifles"
    ),
    lastVerified: TODAY,
  },
  {
    id: "marlin-1895-sbl",
    brand: "Marlin",
    model: "Model 1895 SBL",
    family: "Marlin 1895",
    variant: "SBL",
    type: "rifle.lever",
    caliber: ".45-70 Government",
    action: "Lever-action",
    capacity: "6",
    barrelLengthIn: 19.1,
    summary:
      "Stainless, laminate-stocked 1895 with a 19.1-inch barrel, six-round capacity and 37.25-inch overall length.",
    regulatory: [...RIFLE],
    ...mfr(
      "Marlin",
      "marlin",
      "https://www.marlinfirearms.com/s/model_1895sbl",
      "Model 1895 SBL"
    ),
    lastVerified: TODAY,
  },
  {
    id: "marlin-1894-sbl",
    brand: "Marlin",
    model: "Model 1894 SBL",
    family: "Marlin 1894",
    variant: "SBL",
    type: "rifle.lever",
    caliber: ".44 Magnum",
    action: "Lever-action",
    capacity: "8",
    barrelLengthIn: 16.1,
    summary:
      "Stainless 1894 in .44 Magnum with a 16.1-inch barrel and eight-round capacity.",
    regulatory: [...RIFLE],
    ...mfr(
      "Marlin",
      "marlin",
      "https://marlinfirearms.com/s/leverAction-SBLSeries/",
      "SBL Series Lever-Action Rifles"
    ),
    lastVerified: TODAY,
  },
  {
    id: "henry-side-gate-30-30",
    brand: "Henry",
    model: "Side Gate",
    family: "Henry Side Gate",
    variant: "Side Gate, .30-30",
    type: "rifle.lever",
    caliber: ".30-30 Winchester",
    action: "Lever-action",
    summary:
      "Henry's side-loading-gate lever rifle in .30-30, with a round blued steel barrel; the line is also sold in other chamberings.",
    regulatory: [...RIFLE],
    sources: [
      {
        url: "https://www.scheels.com/p/henry-side-gate-30-30-winchester-rifle/619835-H009G/",
        publisher: "Scheels",
        kind: "retailer",
        title: "Henry Side Gate .30-30 Winchester",
        retrievedAt: TODAY,
      },
    ],
    listings: [],
    lastVerified: TODAY,
  },
  {
    id: "weatherby-vanguard-compact-243",
    brand: "Weatherby",
    model: "Vanguard Compact",
    family: "Weatherby Vanguard",
    variant: "Compact, .243 Winchester",
    type: "rifle.bolt",
    caliber: ".243 Winchester",
    action: "Bolt-action repeater",
    barrelLengthIn: 20,
    weightOz: 104,
    summary:
      "Youth-size Vanguard with a 20-inch barrel, listed at about 6.5 lb.",
    regulatory: [...RIFLE],
    sources: [
      {
        url: "https://www.sportsmans.com/shooting-gear-gun-supplies/rifles/weatherby-vanguard-compact-matte-blued-bolt-action-rifle-243-winchester-20in/p/1761245",
        publisher: "Sportsman's Warehouse",
        kind: "retailer",
        title: "Weatherby Vanguard Compact .243 Winchester",
        retrievedAt: TODAY,
      },
    ],
    listings: [],
    lastVerified: TODAY,
  },
  {
    id: "remington-700-sps-65-creedmoor",
    brand: "Remington",
    model: "Model 700 SPS (6.5 Creedmoor)",
    family: "Remington 700",
    variant: "SPS, 6.5 Creedmoor",
    type: "rifle.bolt",
    caliber: "6.5 Creedmoor",
    action: "Bolt-action repeater",
    capacity: "4",
    barrelLengthIn: 24,
    summary:
      "Synthetic-stocked SPS with a 24-inch carbon steel barrel and four-round magazine.",
    regulatory: [...RIFLE],
    sources: [
      {
        url: "https://www.sportsmans.com/shooting-gear-gun-supplies/rifles/remington-700-sps-65-creedmoor-bolt-action-rifle/p/p58784",
        publisher: "Sportsman's Warehouse",
        kind: "retailer",
        title: "Remington 700 SPS 6.5 Creedmoor",
        retrievedAt: TODAY,
      },
    ],
    listings: [],
    lastVerified: TODAY,
  },
  {
    id: "remington-700-sps-compact-65-creedmoor",
    brand: "Remington",
    model: "Model 700 SPS Compact (6.5 Creedmoor)",
    family: "Remington 700",
    variant: "SPS Compact, 6.5 Creedmoor",
    type: "rifle.bolt",
    caliber: "6.5 Creedmoor",
    action: "Bolt-action repeater",
    capacity: "4",
    barrelLengthIn: 20,
    weightOz: 112,
    summary:
      "Shorter SPS with a 20-inch barrel and four-round magazine, listed at about 7 lb.",
    regulatory: [...RIFLE],
    sources: [
      {
        url: "https://grabagun.com/remington-700-sps-compact-6-5-creedmoor-20-barrel-4-rounds.html",
        publisher: "GrabAGun",
        kind: "retailer",
        title: "Remington 700 SPS Compact 6.5 Creedmoor",
        retrievedAt: TODAY,
      },
    ],
    listings: [],
    lastVerified: TODAY,
  },
];

const AR = "rifle.ar" as const;
const AR10 = "rifle.ar10" as const;
const MOD = "rifle.modern" as const;
const BULL = "rifle.bullpup" as const;
const CLS = "rifle.classic" as const;
const BOLT = "rifle.bolt" as const;
const LEVER = "rifle.lever" as const;
const RIM = "rifle.rimfire" as const;
const PCC = "rifle.pcc" as const;

const LISTED: z.input<typeof Firearm>[] = [
  /* ---- Daniel Defense ---- */
  listed("Daniel Defense", "M4A1 RIII", "Daniel Defense M4A1", AR),
  listed("Daniel Defense", "DD5 V4", "Daniel Defense DD5", AR10, {
    generation: "V4",
  }),
  listed("Daniel Defense", "Delta 5", "Daniel Defense Delta 5", BOLT),

  /* ---- Aero Precision ---- */
  listed(
    "Aero Precision",
    "M4E1 Pro Rifle 16-inch",
    "Aero Precision M4E1",
    AR,
    { variant: "Pro, 16-inch" }
  ),
  listed("Aero Precision", "M5 .308 Complete Rifle", "Aero Precision M5", AR10),
  listed("Aero Precision", "Solus", "Aero Precision Solus", BOLT),

  /* ---- Palmetto State Armory ---- */
  listed("Palmetto State Armory", "PA-10 16-inch .308", "PSA PA-10", AR10, {
    variant: "16-inch",
  }),
  listed("Palmetto State Armory", "Sabre AR-15 Rifle", "PSA Sabre AR-15", AR),
  listed("Palmetto State Armory", "JAKL-15", "PSA JAKL", AR),
  listed("Palmetto State Armory", "JAKL-10", "PSA JAKL", AR10),

  /* ---- Premium and boutique ARs ---- */
  listed("LWRC", "IC-DI", "LWRC IC", AR, {
    variant: "Direct impingement, 16.1-inch",
  }),
  listed("Knight's Armament", "SR-15", "Knight's Armament SR-15", AR),
  listed("Knight's Armament", "SR-25", "Knight's Armament SR-25", AR10),
  listed("Noveske", "N4", "Noveske N4", AR),
  listed("Radian Weapons", "Model 1", "Radian Model 1", AR),
  listed("Sons of Liberty Gun Works", "M4-76", "SOLGW M4", AR),
  listed("Colt", "M4 Carbine CR6960", "Colt M4 Carbine", AR),
  listed("Colt", "AR15A4 Rifle", "Colt AR-15 A4", AR),
  listed("Ruger", "SFAR", "Ruger SFAR", AR10),
  listed("Ruger", "LC Carbine", "Ruger LC Carbine", PCC),
  listed("Ruger", "Mini-14 Tactical", "Ruger Mini-14", CLS, {
    variant: "Tactical",
  }),
  listed("Ruger", "Mini-14 Target", "Ruger Mini-14", CLS, {
    variant: "Target",
  }),
  listed("Stag Arms", "Stag 15 Tactical", "Stag 15", AR),
  listed("Windham Weaponry", "SRC", "Windham Weaponry SRC", AR),
  listed("Rock River Arms", "LAR-15", "Rock River LAR-15", AR),
  listed("Diamondback Firearms", "DB15", "Diamondback DB15", AR),
  listed("Anderson Manufacturing", "AM-15", "Anderson AM-15", AR),
  listed("Del-Ton", "Echo 316", "Del-Ton Echo", AR),
  listed("ArmaLite", "M15", "ArmaLite M15", AR),
  listed("ArmaLite", "AR-10", "ArmaLite AR-10", AR10),
  listed("POF-USA", "Rogue", "POF Rogue", AR),
  listed("POF-USA", "Revolution", "POF Revolution", AR),
  listed("Barrett", "REC7", "Barrett REC7", AR),
  listed("Barrett", "MRAD", "Barrett MRAD", BOLT),
  listed("Desert Tech", "MDRX", "Desert Tech MDR", BULL),
  listed("Desert Tech", "SRS", "Desert Tech SRS", BOLT),
  listed("IWI", "Galil ACE Gen II", "IWI Galil ACE", MOD, {
    generation: "Gen II",
  }),
  listed("IWI", "Carmel", "IWI Carmel", AR),
  listed("Steyr Arms", "AUG A3 M1 Scout", "Steyr AUG", BULL, {
    variant: "Scout",
  }),
  listed("Auto-Ordnance", "M1 Carbine", "M1 Carbine", CLS),
  listed("Inland", "M1 Carbine", "M1 Carbine", CLS),

  /* ---- Bolt action ---- */
  listed("Tikka", "T3x Superlite", "Tikka T3x", BOLT, { variant: "Superlite" }),
  listed("Tikka", "T3x UPR", "Tikka T3x", BOLT, { variant: "UPR" }),
  listed("Tikka", "T3x TACT A1", "Tikka T3x", BOLT, { variant: "TACT A1" }),
  listed("Tikka", "T3x Super Varmint", "Tikka T3x", BOLT, {
    variant: "Super Varmint",
  }),
  listed("Tikka", "T1x", "Tikka T1x", RIM),
  listed("Sako", "S20", "Sako S20", BOLT),
  listed("Sako", "90", "Sako 90", BOLT),
  listed("Bergara", "B-14 Ridge", "Bergara B-14", BOLT, { variant: "Ridge" }),
  listed("Bergara", "B-14 Timber", "Bergara B-14", BOLT, { variant: "Timber" }),
  listed("Bergara", "B-14 BMP", "Bergara B-14", BOLT, { variant: "BMP" }),
  listed("Bergara", "Premier Series LRP", "Bergara Premier", BOLT, {
    variant: "LRP",
  }),
  listed("Savage Arms", "110 Hunter", "Savage 110", BOLT, {
    variant: "Hunter",
  }),
  listed("Savage Arms", "Impulse Elite Precision", "Savage Impulse", BOLT, {
    variant: "Elite Precision",
  }),
  listed("Savage Arms", "A22", "Savage A22", RIM),
  listed("Savage Arms", "Mark II", "Savage Mark II", RIM),
  listed("Savage Arms", "Model 64", "Savage 64", RIM),
  listed("Remington", "Model 700 CDL", "Remington 700", BOLT, {
    variant: "CDL",
  }),
  listed("Remington", "Model 700 SPS Stainless", "Remington 700", BOLT, {
    variant: "SPS Stainless",
  }),
  listed("Remington", "Model 700 ADL", "Remington 700", BOLT, {
    variant: "ADL",
  }),
  listed("Remington", "Model 700 Magpul Enhanced", "Remington 700", BOLT, {
    variant: "Magpul Enhanced",
  }),
  listed("Remington", "Model 700 Alpha 1 Hunter", "Remington 700", BOLT, {
    variant: "Alpha 1 Hunter",
  }),
  listed("Remington", "Model 700 5-R", "Remington 700", BOLT, {
    variant: "5-R",
  }),
  listed("Remington", "Model 700 BDL", "Remington 700", BOLT, {
    variant: "BDL",
  }),
  listed("Remington", "Model 783", "Remington 783", BOLT),
  listed(
    "Winchester",
    "Model 70 Extreme Weather SS",
    "Winchester Model 70",
    BOLT,
    { variant: "Extreme Weather SS" }
  ),
  listed(
    "Winchester",
    "Model 70 Extreme Weather MB",
    "Winchester Model 70",
    BOLT,
    { variant: "Extreme Weather MB" }
  ),
  listed("Winchester", "XPR", "Winchester XPR", BOLT),
  listed("Browning", "X-Bolt 2 Speed", "Browning X-Bolt 2", BOLT, {
    variant: "Speed",
  }),
  listed("Browning", "X-Bolt 2 Medallion", "Browning X-Bolt 2", BOLT, {
    variant: "Medallion",
  }),
  listed("Browning", "T-Bolt Sporter", "Browning T-Bolt", RIM, {
    variant: "Sporter",
  }),
  listed("Browning", "BAR Mk 3", "Browning BAR", CLS, { generation: "Mk 3" }),
  listed("Browning", "BLR Lightweight", "Browning BLR", LEVER, {
    variant: "Lightweight",
  }),
  listed(
    "Ruger",
    "American Rifle Gen II Ranch",
    "Ruger American Gen II",
    BOLT,
    { variant: "Ranch" }
  ),
  listed("Ruger", "Hawkeye", "Ruger Hawkeye", BOLT),
  listed("Ruger", "Precision Rifle", "Ruger Precision Rifle", BOLT),
  listed("Ruger", "Precision Rimfire", "Ruger Precision Rimfire", RIM),
  listed("Ruger", "No. 1", "Ruger No. 1", BOLT),
  listed("Weatherby", "Vanguard", "Weatherby Vanguard", BOLT),
  listed("Weatherby", "Mark V", "Weatherby Mark V", BOLT),
  listed("Weatherby", "Model 307 Alpine CT", "Weatherby 307", BOLT, {
    variant: "Alpine CT",
  }),
  listed("Weatherby", "Model 307 Range XP", "Weatherby 307", BOLT, {
    variant: "Range XP",
  }),
  listed("Weatherby", "Model 307 Adventure SD", "Weatherby 307", BOLT, {
    variant: "Adventure SD",
  }),
  listed("Weatherby", "Model 307 Alpine MDT", "Weatherby 307", BOLT, {
    variant: "Alpine MDT",
  }),
  listed(
    "Christensen Arms",
    "Ridgeline FFT",
    "Christensen Arms Ridgeline",
    BOLT,
    { variant: "FFT" }
  ),
  listed("Christensen Arms", "MPR", "Christensen Arms MPR", BOLT),
  listed("Howa", "1500", "Howa 1500", BOLT),
  listed("Mossberg", "MVP Patrol", "Mossberg MVP", BOLT, { variant: "Patrol" }),
  listed("Kimber", "84M Hunter", "Kimber 84M", BOLT, { variant: "Hunter" }),
  listed("Seekins Precision", "Havak", "Seekins Havak", BOLT),
  listed("Nosler", "M21", "Nosler M21", BOLT),
  listed("Accuracy International", "AT-X", "Accuracy International AT-X", BOLT),

  /* ---- Lever action ---- */
  listed("Henry", "Lever Action Supreme", "Henry Lever Action Supreme", LEVER),
  listed("Henry", "Golden Boy Silver", "Henry Golden Boy", RIM, {
    variant: "Silver",
  }),
  listed("Henry", "Classic Lever Action .22", "Henry Classic", RIM, {
    variant: "H001 Classic",
  }),
  listed("Henry", "Long Ranger", "Henry Long Ranger", LEVER),
  listed("Marlin", "Model 336 Dark Series", "Marlin 336", LEVER, {
    variant: "Dark Series",
  }),
  listed("Winchester", "Model 1873 Carbine", "Winchester Model 1873", LEVER, {
    variant: "Carbine",
  }),
  listed(
    "Winchester",
    "Model 1873 Deluxe Sporting",
    "Winchester Model 1873",
    LEVER,
    { variant: "Deluxe Sporting" }
  ),
  listed(
    "Winchester",
    "Model 1892 Short Rifle",
    "Winchester Model 1892",
    LEVER,
    { variant: "Short Rifle" }
  ),
  listed("Winchester", "Model 1892 Carbine", "Winchester Model 1892", LEVER, {
    variant: "Carbine",
  }),
  listed(
    "Winchester",
    "Model 1886 Saddle Ring Carbine",
    "Winchester Model 1886",
    LEVER,
    { variant: "Saddle Ring Carbine" }
  ),
  listed("Rossi", "R95", "Rossi R95", LEVER),
  listed("Rossi", "Rio Bravo", "Rossi Rio Bravo", LEVER),
];

/** Rifle makers: AR builders, bolt-action, lever-action, bullpup and classic semi-automatic rifles. */
export const FIREARMS_RIFLE_MAKERS: z.input<typeof Firearm>[] = [
  ...RESEARCHED,
  ...LISTED,
];
