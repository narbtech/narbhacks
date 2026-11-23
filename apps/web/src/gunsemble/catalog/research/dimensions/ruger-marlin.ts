import type { FirearmDimensionsInput } from "../../../contracts";

/**
 * Outside dimensions read from each maker's own page (or, where that page
 * could not be read, a source marked "retailer"). One entry per catalog
 * firearm; nothing estimated, converted figures noted in `asStated`.
 */
export const DIMENSIONS_RUGER_MARLIN: FirearmDimensionsInput[] = [
  {
    id: "ruger-sr1911-target",
    overallLengthIn: 8.67,
    barrelLengthIn: 5,
    heightIn: 5.45,
    widthIn: 1.34,
    weightOz: 39,
    conditions:
      "Specification sheet for the .45 Auto Target model 6736; weight as stated, not defined further.",
    asStated:
      'Barrel Length 5" 12.7 cm; Overall Length 8.67" 22 cm; Width 1.34" 34 mm; Weight 39 oz. 1.10 kg; Height 5.45" 13.8 cm',
    source: {
      url: "https://www.ruger.com/products/sr1911Target/specSheets/6736.html",
      publisher: "Ruger",
      kind: "manufacturer",
      title: "SR1911 Target Model 6736",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "ruger-sr1911-commander-style",
    overallLengthIn: 7.75,
    barrelLengthIn: 4.25,
    heightIn: 5.45,
    widthIn: 1.34,
    weightOz: 36.4,
    conditions:
      "Only model on Ruger's Commander-Style page (6702, .45 Auto). Weight as stated, not defined further.",
    asStated:
      'Barrel Length 4.25" 10.7 cm; Overall Length 7.75" 19.6 cm; Width 1.34" 34 mm; Weight 36.4 oz. 1.03 kg; Height 5.45" 13.8 cm',
    source: {
      url: "https://www.ruger.com/products/sr1911CommanderStyle/specSheets/6702.html",
      publisher: "Ruger",
      kind: "manufacturer",
      title: "SR1911 Commander-Style Model 6702",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "ruger-pc-carbine-19102",
    overallLengthIn: 34.37,
    barrelLengthIn: 16.12,
    weightOz: 108.8,
    lengthOfPullIn: 12.62,
    conditions:
      "Weight stated as 6.8 lb (x16 = 108.8 oz). Length of pull is the shortest of a stated 12.62-14.12 in range (adjustable).",
    asStated:
      'Barrel Length 16.12" 40.9 cm; Overall Length 34.37" 87.2 cm; Weight 6.8 lb. 3.08 kg; Length of Pull 12.62" 32 cm - 14.12" 35.8 cm',
    source: {
      url: "https://www.ruger.com/products/pcCarbine/specSheets/19102.html",
      publisher: "Ruger",
      kind: "manufacturer",
      title: "PC Carbine Model 19102",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "ruger-american-gen2-308",
    overallLengthIn: 41.25,
    barrelLengthIn: 20,
    weightOz: 102.4,
    lengthOfPullIn: 12,
    conditions:
      "Weight stated as 6.4 lb (x16 = 102.4 oz). Length of pull is the shortest of a stated 12-13.75 in range (adjustable).",
    asStated:
      'Barrel Length 20" 50.8 cm; Weight 6.4 lb. 2.90 kg; Overall Length 41.25" 104.7 cm; Length of Pull 12" 30.4 cm - 13.75" 34.9 cm',
    source: {
      url: "https://www.ruger.com/products/americanRifleGenII/specSheets/46902.html",
      publisher: "Ruger",
      kind: "manufacturer",
      title: "American Rifle Generation II Standard Model 46902",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "ruger-american-rifle-gen-ii-predator",
    overallLengthIn: 43.25,
    barrelLengthIn: 22,
    weightOz: 104,
    lengthOfPullIn: 12,
    conditions:
      "Model 46931 (.308 Win) on Ruger's Predator page. Weight stated as 6.5 lb (x16 = 104 oz). Length of pull is the shortest of a stated 12-13.75 in range.",
    asStated:
      'Barrel Length 22" 55.8 cm; Weight 6.5 lb. 2.94 kg; Overall Length 43.25" 109.8 cm; Length of Pull 12" 30.4 cm - 13.75" 34.9 cm',
    source: {
      url: "https://www.ruger.com/products/americanRiflePredatorGenII/specSheets/46931.html",
      publisher: "Ruger",
      kind: "manufacturer",
      title: "American Rifle Generation II Predator Model 46931 (.308 Win)",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "ruger-lcp-max-23702",
    overallLengthIn: 5.35,
    barrelLengthIn: 2.8,
    heightIn: 4.78,
    weightOz: 11.2,
    conditions:
      "Spec sheet gives slide width (0.75 in) but no overall width, so none is recorded. Weight as stated, not defined further.",
    asStated:
      'Slide Width 0.75" 19 mm; Barrel Length 2.80" 71 mm; Overall Length 5.35" 13.5 cm; Weight 11.2 oz. 317 g; Height 4.78"',
    source: {
      url: "https://www.ruger.com/products/lcpMax/specSheets/23702.html",
      publisher: "Ruger",
      kind: "manufacturer",
      title: "LCP MAX Model 23702",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "ruger-mark-iv-22-45-40107",
    overallLengthIn: 9.75,
    barrelLengthIn: 5.5,
    heightIn: 5.5,
    widthIn: 1.22,
    weightOz: 34.4,
    conditions:
      "Model 40107, 5.5-inch bull barrel. Weight as stated, not defined further.",
    asStated:
      'Barrel Length 5.50" 13.9 cm; Width 1.22" 30 mm; Weight 34.4 oz. 975 g; Overall Length 9.75" 24.7 cm; Height 5.50" 13.9 cm',
    source: {
      url: "https://www.ruger.com/products/markIV2245/specSheets/40107.html",
      publisher: "Ruger",
      kind: "manufacturer",
      title: "Mark IV 22/45 Model 40107",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "ruger-mark-iv-22-45-tactical-40179",
    overallLengthIn: 7,
    barrelLengthIn: 3,
    heightIn: 5.5,
    widthIn: 1.22,
    weightOz: 29,
    conditions:
      "Model 40179, 3-inch threaded barrel. Weight as stated, not defined further.",
    asStated:
      'Barrel Length 3" 76 mm; Width 1.22" 30 mm; Weight 29 oz. 822 g; Overall Length 7" 17.7 cm; Height 5.50" 13.9 cm',
    source: {
      url: "https://www.ruger.com/products/markIV2245Tactical/specSheets/40179.html",
      publisher: "Ruger",
      kind: "manufacturer",
      title: "Mark IV 22/45 Tactical Model 40179",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "ruger-mark-iv-22-45-lite",
    overallLengthIn: 8.4,
    barrelLengthIn: 4.4,
    heightIn: 5.5,
    conditions:
      "Read on model 43942; the 4.40 in barrel, 8.40 in length and 5.50 in height are the same on the Lite models checked. Width and weight differ on one model, so left out.",
    asStated:
      'Barrel Length 4.40" 11.1 cm; Overall Length 8.40" 21.3 cm; Height 5.50" 13.9 cm',
    source: {
      url: "https://www.ruger.com/products/markIV2245Lite/specSheets/43942.html",
      publisher: "Ruger",
      kind: "manufacturer",
      title: "Mark IV 22/45 Lite Model 43942",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "ruger-super-redhawk-5501",
    overallLengthIn: 13,
    barrelLengthIn: 7.5,
    weightOz: 53,
    conditions:
      "Model 5501 (.44 Rem Mag, 7.5-inch barrel). Weight as stated, not defined further.",
    asStated:
      'Overall Length 13" 33 cm; Barrel Length 7.50" 19 cm; Weight 53 oz. 1.50 kg',
    source: {
      url: "https://www.ruger.com/products/superRedhawkStandard/specSheets/5501.html",
      publisher: "Ruger",
      kind: "manufacturer",
      title: "Super Redhawk Standard Model 5501",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "ruger-super-redhawk-5505-454-casull",
    overallLengthIn: 13,
    barrelLengthIn: 7.5,
    weightOz: 52,
    conditions:
      "Model 5505 (.454 Casull, 7.5-inch barrel). Weight as stated, not defined further.",
    asStated:
      'Overall Length 13" 33 cm; Barrel Length 7.50" 19 cm; Weight 52 oz. 1.47 kg',
    source: {
      url: "https://www.ruger.com/products/superRedhawkStandard/specSheets/5505.html",
      publisher: "Ruger",
      kind: "manufacturer",
      title: "Super Redhawk Standard Model 5505",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "ruger-super-redhawk-alaskan",
    overallLengthIn: 7.62,
    barrelLengthIn: 2.5,
    conditions:
      "Length and barrel are the same on all three Alaskan models (.454 Casull, .480 Ruger, .44 Mag); weight differs between them, so it is left out.",
    asStated: 'Overall Length 7.62" 19.3 cm; Barrel Length 2.50" 63 mm',
    source: {
      url: "https://www.ruger.com/products/superRedhawkAlaskan/specSheets/5301.html",
      publisher: "Ruger",
      kind: "manufacturer",
      title: "Super Redhawk Alaskan Model 5301",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "ruger-redhawk-5060-357",
    overallLengthIn: 11,
    barrelLengthIn: 5.5,
    weightOz: 52,
    conditions:
      "Model 5060 (.357 Mag, 5.5-inch barrel). Weight as stated, not defined further.",
    asStated:
      'Overall Length 11" 27.9 cm; Barrel Length 5.50" 13.9 cm; Weight 52 oz. 1.47 kg',
    source: {
      url: "https://www.ruger.com/products/redhawk/specSheets/5060.html",
      publisher: "Ruger",
      kind: "manufacturer",
      title: "Redhawk Model 5060",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "ruger-redhawk-5050-45",
    overallLengthIn: 9.5,
    barrelLengthIn: 4.2,
    weightOz: 44,
    conditions:
      "Model 5050, 4.2-inch barrel; the page's caliber line reads 45 Auto. Weight as stated, not defined further.",
    asStated:
      'Overall Length 9.50" 24.1 cm; Barrel Length 4.20" 10.6 cm; Weight 44 oz. 1.24 kg',
    source: {
      url: "https://www.ruger.com/products/redhawk/specSheets/5050.html",
      publisher: "Ruger",
      kind: "manufacturer",
      title: "Redhawk Model 5050",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "ruger-mini-14-ranch-5802",
    overallLengthIn: 38,
    barrelLengthIn: 18.5,
    weightOz: 112,
    lengthOfPullIn: 13.5,
    conditions: "Weight stated as 7 lb (x16 = 112 oz).",
    asStated:
      'Overall Length 38" 96.5 cm; Barrel Length 18.50" 46.9 cm; Weight 7 lb. 3.17 kg; Length of Pull 13.50" 34.2 cm',
    source: {
      url: "https://www.ruger.com/products/mini14RanchRifle/specSheets/5802.html",
      publisher: "Ruger",
      kind: "manufacturer",
      title: "Mini-14 Ranch Rifle Model 5802",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "ruger-mini-14-ranch-5817",
    overallLengthIn: 37.5,
    barrelLengthIn: 18.5,
    weightOz: 107.2,
    lengthOfPullIn: 13,
    conditions: "Weight stated as 6.7 lb (x16 = 107.2 oz).",
    asStated:
      'Overall Length 37.50" 95.2 cm; Barrel Length 18.50" 46.9 cm; Weight 6.7 lb. 3.06 kg; Length of Pull 13" 33 cm',
    source: {
      url: "https://www.ruger.com/products/mini14RanchRifle/specSheets/5817.html",
      publisher: "Ruger",
      kind: "manufacturer",
      title: "Mini-14 Ranch Rifle Model 5817",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "ruger-mini-thirty-5853",
    overallLengthIn: 37.5,
    barrelLengthIn: 18.5,
    weightOz: 107.2,
    lengthOfPullIn: 13,
    conditions: "Weight stated as 6.7 lb (x16 = 107.2 oz).",
    asStated:
      'Barrel Length 18.50" 46.9 cm; Overall Length 37.50" 95.2 cm; Length of Pull 13" 33 cm; Weight 6.7 lb. 3.06 kg',
    source: {
      url: "https://www.ruger.com/products/miniThirty/specSheets/5853.html",
      publisher: "Ruger",
      kind: "manufacturer",
      title: "Mini Thirty Model 5853",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "ruger-mini-thirty-5854",
    overallLengthIn: 36.75,
    barrelLengthIn: 16.12,
    weightOz: 107.2,
    lengthOfPullIn: 13,
    conditions: "Weight stated as 6.7 lb (x16 = 107.2 oz).",
    asStated:
      'Barrel Length 16.12" 40.9 cm; Overall Length 36.75" 93.3 cm; Length of Pull 13" 33 cm; Weight 6.7 lb. 3.06 kg',
    source: {
      url: "https://www.ruger.com/products/miniThirty/specSheets/5854.html",
      publisher: "Ruger",
      kind: "manufacturer",
      title: "Mini Thirty Model 5854",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "ruger-security-9",
    overallLengthIn: 7.24,
    barrelLengthIn: 4,
    heightIn: 5,
    conditions:
      "Read on model 3810; length, barrel and height match the other 4-inch Security-9 models, weights vary by model so weight is left out. Slide width only (1.02 in) is given.",
    asStated:
      'Barrel Length 4" 10.1 cm; Overall Length 7.24" 18.3 cm; Slide Width 1.02" 25 mm; Height 5" 12.7 cm',
    source: {
      url: "https://www.ruger.com/products/security9/specSheets/3810.html",
      publisher: "Ruger",
      kind: "manufacturer",
      title: "Security-9 Model 3810",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "ruger-security-9-compact",
    overallLengthIn: 6.52,
    barrelLengthIn: 3.42,
    heightIn: 4.35,
    conditions:
      "Read on model 3818; length, barrel and height match the other 3.42-inch models, weights vary so weight is left out. Slide width only (1.02 in) is given.",
    asStated:
      'Barrel Length 3.42" 86 mm; Overall Length 6.52" 16.5 cm; Slide Width 1.02" 25 mm; Height 4.35" 11 cm',
    source: {
      url: "https://www.ruger.com/products/security9/specSheets/3818.html",
      publisher: "Ruger",
      kind: "manufacturer",
      title: "Security-9 Compact Model 3818",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "ruger-max-9",
    overallLengthIn: 6,
    barrelLengthIn: 3.2,
    conditions:
      "Read on model 3514; length and barrel match the other MAX-9 models. Height and weight vary between models, so they are left out.",
    asStated:
      'Slide Width 0.95" 24 mm; Barrel Length 3.20" 81 mm; Overall Length 6" 15.2 cm',
    source: {
      url: "https://www.ruger.com/products/max-9/specSheets/3514.html",
      publisher: "Ruger",
      kind: "manufacturer",
      title: "MAX-9 Model 3514",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "ruger-ruger-57",
    overallLengthIn: 8.65,
    barrelLengthIn: 4.94,
    heightIn: 5.6,
    weightOz: 24.5,
    conditions:
      "Read on model 16401; the five Ruger-5.7 models listed show identical figures. Slide width only (1.20 in) is given. Weight as stated.",
    asStated:
      'Barrel Length 4.94" 12.5 cm; Overall Length 8.65" 21.9 cm; Weight 24.5 oz. 694 g; Slide Width 1.20" 30 mm; Height 5.60" 14.2 cm',
    source: {
      url: "https://www.ruger.com/products/ruger57/specSheets/16401.html",
      publisher: "Ruger",
      kind: "manufacturer",
      title: "Ruger-5.7 Model 16401",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "marlin-1895-sbl-4570",
    overallLengthIn: 37.25,
    barrelLengthIn: 19.1,
    weightOz: 116.8,
    lengthOfPullIn: 13.38,
    conditions: "Weight stated as 7.3 lb (x16 = 116.8 oz).",
    asStated:
      'Weight 7.3 lb. 3.33 kg; Overall Length 37.25"; Length of Pull 13.38"; Barrel Length 19.1" 48.51 cm',
    source: {
      url: "https://www.marlinfirearms.com/s/model_70478/",
      publisher: "Marlin",
      kind: "manufacturer",
      title: "SBL Series Model 1895 (70478)",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "marlin-1895-sbl",
    overallLengthIn: 37.25,
    barrelLengthIn: 19.1,
    weightOz: 116.8,
    lengthOfPullIn: 13.38,
    conditions: "Weight stated as 7.3 lb (x16 = 116.8 oz).",
    asStated:
      'Weight 7.3 lb. 3.33 kg; Overall Length 37.25"; Length of Pull 13.38"; Barrel Length 19.1" 48.51 cm',
    source: {
      url: "https://www.marlinfirearms.com/s/model_70478/",
      publisher: "Marlin",
      kind: "manufacturer",
      title: "SBL Series Model 1895 (70478)",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "marlin-1895-trapper-4570",
    overallLengthIn: 34.25,
    barrelLengthIn: 16.17,
    weightOz: 113.6,
    lengthOfPullIn: 13.38,
    conditions: "Weight stated as 7.1 lb (x16 = 113.6 oz).",
    asStated:
      'Weight 7.1 lb. 3.22 kg; Overall Length 34.25"; Length of Pull 13.38"; Barrel Length 16.17" 41.07 cm',
    source: {
      url: "https://www.marlinfirearms.com/s/model_70450/",
      publisher: "Marlin",
      kind: "manufacturer",
      title: "Trapper Series Model 1895 (70450)",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "marlin-1895-guide-gun-70456",
    overallLengthIn: 37.25,
    barrelLengthIn: 19.1,
    weightOz: 118.4,
    lengthOfPullIn: 13.38,
    conditions: "Weight stated as 7.4 lb (x16 = 118.4 oz).",
    asStated:
      'Weight 7.4 lb. 3.36 kg; Overall Length 37.25" 94.62 cm; Length of Pull 13.38" 33.99 cm; Barrel Length 19.10" 48.51 cm',
    source: {
      url: "https://www.marlinfirearms.com/s/model_70456/",
      publisher: "Marlin",
      kind: "manufacturer",
      title: "Guide Gun Series Model 1895 (70456)",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "marlin-1894-classic-70401",
    overallLengthIn: 37.75,
    barrelLengthIn: 20.25,
    weightOz: 102.4,
    lengthOfPullIn: 13.63,
    conditions: "Weight stated as 6.4 lb (x16 = 102.4 oz).",
    asStated:
      'Weight 6.4 lb. 2.90 kg; Overall Length 37.75" 95.89 cm; Length of Pull 13.63" 34.62 cm; Barrel Length 20.25" 51.44 cm',
    source: {
      url: "https://www.marlinfirearms.com/s/model_70401/",
      publisher: "Marlin",
      kind: "manufacturer",
      title: "Classic Series Model 1894 (70401)",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "marlin-1894-dark-44mag",
    overallLengthIn: 34.63,
    barrelLengthIn: 16.17,
    weightOz: 102.4,
    lengthOfPullIn: 13.5,
    conditions: "Weight stated as 6.4 lb (x16 = 102.4 oz).",
    asStated:
      'Weight 6.4 lb. 2.90 kg; Overall Length 34.63" 87.95 cm; Length of Pull 13.50" 34.29 cm; Barrel Length 16.17" 41.07 cm',
    source: {
      url: "https://www.marlinfirearms.com/s/model_70903/",
      publisher: "Marlin",
      kind: "manufacturer",
      title: "Dark Series Model 1894 (70903, .44 Rem Mag)",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "marlin-1894-guide-gun-70917",
    overallLengthIn: 37.75,
    barrelLengthIn: 20.25,
    weightOz: 102.4,
    lengthOfPullIn: 13.63,
    conditions: "Weight stated as 6.4 lb (x16 = 102.4 oz).",
    asStated:
      'Weight 6.4 lb. 2.90 kg; Overall Length 37.75" 95.89 cm; Length of Pull 13.63" 34.62 cm; Barrel Length 20.25" 51.44 cm',
    source: {
      url: "https://www.marlinfirearms.com/s/model_70917/",
      publisher: "Marlin",
      kind: "manufacturer",
      title: "Guide Gun Series Model 1894 (70917)",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "marlin-model-336-classic",
    overallLengthIn: 38.625,
    barrelLengthIn: 20.25,
    weightOz: 120,
    lengthOfPullIn: 13.38,
    conditions: "Weight stated as 7.5 lb (x16 = 120 oz).",
    asStated:
      'Weight 7.5 lb. 3.40 kg; Overall Length 38.625" 98.11 cm; Length of Pull 13.38" 33.99 cm; Barrel Length 20.25" 51.44 cm',
    source: {
      url: "https://www.marlinfirearms.com/s/model_70504/",
      publisher: "Marlin",
      kind: "manufacturer",
      title: "Classic Series Model 336 (70504)",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "marlin-1894-sbl",
    overallLengthIn: 33.25,
    barrelLengthIn: 16.1,
    weightOz: 100.8,
    lengthOfPullIn: 13.38,
    conditions: "Weight stated as 6.3 lb (x16 = 100.8 oz).",
    asStated:
      'Weight 6.3 lb. 2.86 kg; Overall Length 33.25"; Length of Pull 13.38"; Barrel Length 16.1" 40.89 cm',
    source: {
      url: "https://www.marlinfirearms.com/s/model_70432/",
      publisher: "Marlin",
      kind: "manufacturer",
      title: "SBL Series Model 1894 (70432, .44 Rem Mag)",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "marlin-model-336-dark-series",
    overallLengthIn: 35.5,
    barrelLengthIn: 16.17,
    weightOz: 110.4,
    lengthOfPullIn: 13.5,
    conditions: "Weight stated as 6.9 lb (x16 = 110.4 oz).",
    asStated:
      'Weight 6.9 lb. 3.13 kg; Overall Length 35.50" 90.17 cm; Length of Pull 13.50" 34.29 cm; Barrel Length 16.17" 41.07 cm',
    source: {
      url: "https://www.marlinfirearms.com/s/model_70902/",
      publisher: "Marlin",
      kind: "manufacturer",
      title: "Dark Series Model 336 (70902)",
      retrievedAt: "2026-11-23",
    },
  },
];
