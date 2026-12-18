import type { FirearmDimensionsInput } from "../../../contracts";

/**
 * Outside dimensions read from each maker's own page (or, where that page
 * could not be read, a source marked "retailer"). One entry per catalog
 * firearm; nothing estimated, converted figures noted in `asStated`.
 */
export const DIMENSIONS_CZ_COLT: FirearmDimensionsInput[] = [
  {
    id: "cz-p-10-c",
    overallLengthIn: 7.4,
    barrelLengthIn: 4,
    heightIn: 5.2,
    widthIn: 1.3,
    weightOz: 26.1,
    conditions: "Weight is with an empty magazine (the page's wording).",
    asStated:
      "Weight with empty magazine 740 g | 26.1 oz; Length 187 mm | 7.4 in; Width 32 mm | 1.3 in; Height 132 mm | 5.2 in; Barrel length 102 mm | 4 in",
    source: {
      url: "https://www.czfirearms.com/en-us/products/pistols/cz-p-10-series/cz-p-10-c",
      publisher: "CZ",
      kind: "manufacturer",
      title: "CZ P-10 C",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "cz-p-10-c-optics-ready",
    overallLengthIn: 7.4,
    barrelLengthIn: 4,
    heightIn: 5.3,
    widthIn: 1.3,
    weightOz: 26.1,
    conditions: "Weight is with an empty magazine (the page's wording).",
    asStated:
      "Weight with empty magazine 740 g | 26.1 oz; Length 187 mm | 7.4 in; Width 32 mm | 1.3 in; Height 135 mm | 5.3 in; Barrel length 102 mm | 4 in",
    source: {
      url: "https://www.czfirearms.com/en-us/products/pistols/cz-p-10-series/cz-p-10-c-or",
      publisher: "CZ",
      kind: "manufacturer",
      title: "CZ P-10 C OR",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "cz-p-10-f-optics-ready",
    overallLengthIn: 8,
    barrelLengthIn: 4.5,
    heightIn: 6,
    widthIn: 1.3,
    weightOz: 28.6,
    conditions: "Weight is with an empty magazine (the page's wording).",
    asStated:
      "Weight with empty magazine 810 g | 28.6 oz; Length 203 mm | 8.0 in; Width 32 mm | 1.3 in; Height 153 mm | 6.0 in; Barrel length 114 mm | 4.5 in",
    source: {
      url: "https://www.czfirearms.com/en-us/products/pistols/cz-p-10-series/cz-p-10-f-or",
      publisher: "CZ",
      kind: "manufacturer",
      title: "CZ P-10 F OR",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "cz-p-10-s-optics-ready",
    overallLengthIn: 6.7,
    barrelLengthIn: 3.5,
    heightIn: 4.7,
    widthIn: 1.3,
    weightOz: 25,
    conditions: "Weight is with an empty magazine (the page's wording).",
    asStated:
      "Weight with empty magazine 710 g | 25 oz; Length 170 mm | 6.7 in; Width 32 mm | 1.3 in; Height 119 mm | 4.7 in; Barrel length 89,5 mm | 3.5 in",
    source: {
      url: "https://www.czfirearms.com/en-us/products/pistols/cz-p-10-series/cz-p-10-s-or",
      publisher: "CZ",
      kind: "manufacturer",
      title: "CZ P-10 S OR",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "cz-p-10-f",
    overallLengthIn: 8,
    barrelLengthIn: 4.5,
    heightIn: 6,
    widthIn: 1.3,
    weightOz: 28.6,
    conditions: "Weight is with an empty magazine (the page's wording).",
    asStated:
      "Weight with empty magazine 810 g | 28.6 oz; Length 203 mm | 8.0 in; Width 32 mm | 1.3 in; Height 153 mm | 6.0 in; Barrel length 114 mm | 4.5 in",
    source: {
      url: "https://www.czfirearms.com/en-us/products/pistols/cz-p-10-series/cz-p-10-f",
      publisher: "CZ",
      kind: "manufacturer",
      title: "CZ P-10 F",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "cz-p-10-s",
    overallLengthIn: 6.7,
    barrelLengthIn: 3.5,
    heightIn: 4.7,
    widthIn: 1.3,
    weightOz: 25,
    conditions: "Weight is with an empty magazine (the page's wording).",
    asStated:
      "Weight with empty magazine 710 g | 25 oz; Length 170 mm | 6.7 in; Width 32 mm | 1.3 in; Height 119 mm | 4.7 in; Barrel length 89,5 mm | 3.5 in",
    source: {
      url: "https://www.czfirearms.com/en-us/products/pistols/cz-p-10-series/cz-p-10-s",
      publisher: "CZ",
      kind: "manufacturer",
      title: "CZ P-10 S",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "cz-p-10-f-competition-ready",
    overallLengthIn: 8.5,
    barrelLengthIn: 5,
    heightIn: 6,
    widthIn: 1.3,
    weightOz: 30,
    conditions: "Weight is with an empty magazine (the page's wording).",
    asStated:
      "Weight with empty magazine 30 oz; Length 8.5 in; Width 1.3 in; Height 6.0 in; Barrel length 5 in",
    source: {
      url: "https://www.czfirearms.com/en-us/products/pistols/cz-p-10-series/cz-p-10-f-competition",
      publisher: "CZ",
      kind: "manufacturer",
      title: "CZ P-10 F Competition Ready",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "cz-shadow-2-compact",
    overallLengthIn: 7.5,
    barrelLengthIn: 4,
    heightIn: 5.4,
    widthIn: 1.4,
    weightOz: 31.7,
    conditions: "Weight is with an empty magazine (the page's wording).",
    asStated:
      "Weight with empty magazine 900 g | 31.7 oz; Length 191 mm | 7.5 in; Width 35 mm | 1.4 in; Height 138 mm | 5.4 in; Barrel length 102 mm | 4 in",
    source: {
      url: "https://www.czfirearms.com/en-us/products/pistols/cz-shadow-2-series/cz-shadow-2-compact",
      publisher: "CZ",
      kind: "manufacturer",
      title: "CZ Shadow 2 Compact",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "cz-shadow-2-optics-ready",
    overallLengthIn: 8.5,
    barrelLengthIn: 4.7,
    heightIn: 6.2,
    widthIn: 1.3,
    weightOz: 46.5,
    conditions: "Weight is with an empty magazine (the page's wording).",
    asStated:
      "Weight with empty magazine 1330 g | 46.5 oz; Length 217 mm | 8.5 in; Width 34 mm | 1.3 in; Height 157 mm | 6.2 in; Barrel length 120 mm | 4.7 in",
    source: {
      url: "https://www.czfirearms.com/en-us/products/pistols/cz-shadow-2-series/cz-shadow-2-or",
      publisher: "CZ",
      kind: "manufacturer",
      title: "CZ Shadow 2 OR",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "cz-shadow-2",
    overallLengthIn: 8.5,
    barrelLengthIn: 4.7,
    heightIn: 6.2,
    widthIn: 1.3,
    weightOz: 46.5,
    conditions: "Weight is with an empty magazine (the page's wording).",
    asStated:
      "Weight with empty magazine 1330 g | 46.5 oz; Length 217 mm | 8.5 in; Width 34 mm | 1.3 in; Height 157 mm | 6.2 in; Barrel length 120 mm | 4.7 in",
    source: {
      url: "https://www.czfirearms.com/en-us/products/pistols/cz-shadow-2-series/cz-shadow-2",
      publisher: "CZ",
      kind: "manufacturer",
      title: "CZ Shadow 2",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "cz-75-sp-01-tactical",
    overallLengthIn: 8.2,
    barrelLengthIn: 4.6,
    heightIn: 5.8,
    widthIn: 1.5,
    weightOz: 41.3,
    conditions: "Weight is with an empty magazine (the page's wording).",
    asStated:
      "Weight with empty magazine 41.3 oz; Length 8.2 in; Width 1.5 in; Height 5.8 in; Barrel length 4.6 in",
    source: {
      url: "https://www.czfirearms.com/en-us/products/pistols/cz-75-series/cz-75-sp-01-tactical",
      publisher: "CZ",
      kind: "manufacturer",
      title: "CZ 75 SP-01 Tactical",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "cz-75-sp-01",
    overallLengthIn: 8.2,
    barrelLengthIn: 4.6,
    heightIn: 5.8,
    widthIn: 1.5,
    weightOz: 41.3,
    conditions: "Weight is with an empty magazine (the page's wording).",
    asStated:
      "Weight with empty magazine 41.3 oz; Length 8.2 in; Width 1.5 in; Height 157 mm | 5.8 in; Barrel length 4.6 in",
    source: {
      url: "https://www.czfirearms.com/en-us/products/pistols/cz-75-series/cz-75-sp-01",
      publisher: "CZ",
      kind: "manufacturer",
      title: "CZ 75 SP-01",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "cz-75-b",
    overallLengthIn: 8.1,
    barrelLengthIn: 4.6,
    heightIn: 5.4,
    widthIn: 1.4,
    weightOz: 35.2,
    conditions: "Weight is with an empty magazine (the page's wording).",
    asStated:
      "Weight with empty magazine 35.2 oz; Length 8.1 in; Width 1.4 in; Height 157 mm | 5.4 in; Barrel length 4.6 in",
    source: {
      url: "https://www.czfirearms.com/en-us/products/pistols/cz-75-series/cz-75-b",
      publisher: "CZ",
      kind: "manufacturer",
      title: "CZ 75 B",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "cz-75-bd",
    overallLengthIn: 8.1,
    barrelLengthIn: 4.6,
    heightIn: 5.4,
    widthIn: 1.4,
    weightOz: 35.3,
    conditions: "Weight is with an empty magazine (the page's wording).",
    asStated:
      "Weight with empty magazine 35.3 oz; Length 8.1 in; Width 1.4 in; Height 5.4 in; Barrel length 4.6 in",
    source: {
      url: "https://www.czfirearms.com/en-us/products/pistols/cz-75-series/cz-75-bd",
      publisher: "CZ",
      kind: "manufacturer",
      title: "CZ 75 BD",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "cz-75-p-01",
    overallLengthIn: 7.25,
    barrelLengthIn: 3.75,
    heightIn: 5,
    widthIn: 1.4,
    weightOz: 28.1,
    conditions: "Weight is with an empty magazine (the page's wording).",
    asStated:
      "Weight with empty magazine 28.1 oz; Length 7.25 in; Width 1.4 in; Height 5.0 in; Barrel length 3.75 in",
    source: {
      url: "https://www.czfirearms.com/en-us/products/pistols/cz-75-series/cz-75-p-01",
      publisher: "CZ",
      kind: "manufacturer",
      title: "CZ 75 P-01",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "cz-75-d-pcr-compact",
    overallLengthIn: 7.25,
    barrelLengthIn: 3.75,
    heightIn: 5,
    widthIn: 1.4,
    weightOz: 27.5,
    conditions: "Weight is with an empty magazine (the page's wording).",
    asStated:
      "Weight with empty magazine 27.5 oz; Length 7.25 in; Width 1.4 in; Height 5.0 in; Barrel length 3.75 in",
    source: {
      url: "https://www.czfirearms.com/en-us/products/pistols/cz-75-series/cz-75-d-pcr-compact",
      publisher: "CZ",
      kind: "manufacturer",
      title: "CZ 75 D PCR Compact",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "cz-p-09-c-nocturne",
    overallLengthIn: 7.3,
    barrelLengthIn: 3.7,
    heightIn: 5.4,
    widthIn: 1.5,
    weightOz: 26.1,
    conditions: "Weight is with an empty magazine (the page's wording).",
    asStated:
      "Weight with empty magazine 740 g | 26.1 oz; Length 185 mm | 7.3 in; Width 37 mm | 1.5 in; Height 137 mm | 5.4 in; Barrel length 95 mm | 3.7 in",
    source: {
      url: "https://www.czfirearms.com/en-us/products/pistols/cz-p-09-nocturne-series/cz-p-09-c-nocturne",
      publisher: "CZ",
      kind: "manufacturer",
      title: "CZ P-09 C Nocturne",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "cz-ts-2",
    overallLengthIn: 8.9,
    barrelLengthIn: 5.3,
    heightIn: 5.9,
    widthIn: 1.6,
    conditions:
      "Weight omitted: the page's metric and imperial weight figures disagree.",
    asStated:
      "Length 225 mm | 8.9 in; Width 42 mm | 1.6 in; Height 149 mm | 5.9 in; Barrel length 130 mm | 5.3 in",
    source: {
      url: "https://www.czfirearms.com/en-us/products/pistols/cz-ts-2-series/ts-2",
      publisher: "CZ",
      kind: "manufacturer",
      title: "CZ TS 2 USA",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "cz-ts-2-orange",
    overallLengthIn: 8.9,
    barrelLengthIn: 5.2,
    heightIn: 6,
    widthIn: 1.8,
    conditions:
      "Weight omitted: the page's metric and imperial weight figures disagree.",
    asStated:
      "Length 225 mm | 8.9 in; Width 45 mm | 1.8 in; Height 149 mm | 6 in; Barrel length 130 mm | 5.2 in",
    source: {
      url: "https://www.czfirearms.com/en-us/products/pistols/cz-ts-2-series/ts-2-orange",
      publisher: "CZ",
      kind: "manufacturer",
      title: "CZ TS 2 Orange",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "cz-scorpion-3-plus-carbine",
    overallLengthIn: 24.7,
    overallLengthMaxIn: 35,
    weightOz: 108.8,
    conditions:
      "Weight without magazine (6.8 lbs x 16). Length is stock folded / fully extended. Barrel omitted: the page prints 196 mm beside 16.3 in.",
    asStated:
      "Weight without magazine 3.08 \u00b1 0,05 kg | 6.8 lbs; Overall length with stock folded / unfolded-fully extended 627 / 889 \u00b1 10 mm | 24.7/35 in",
    source: {
      url: "https://www.czfirearms.com/en-us/products/scorpion-bren/cz-scorpion-3-plus-carbine",
      publisher: "CZ",
      kind: "manufacturer",
      title: "CZ Scorpion 3 Plus Carbine",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "cz-bren-2-ms-carbine",
    overallLengthIn: 28.3,
    overallLengthMaxIn: 38.5,
    barrelLengthIn: 16.5,
    heightIn: 7.95,
    weightOz: 101.92,
    conditions:
      "Weight without magazine (6.37 lbs x 16). Length is stock folded to fully extended. Height is with folded iron sights, no magazine.",
    asStated:
      "Barrel length 419 mm | 16.5 in; Weight without magazine 2.89 \u00b1 0,05 kg | 6.37 \u00b1 0,1 lbs; Overall length with stock folded / unfolded-fully extended 719 / 909 - 980 \u00b1 10 mm | 28.3 / 35.7 - 38.5 \u00b1 0.4 in; Height with folded iron sights, no magazine 202 \u00b1 5 mm | 7.95 \u00b1 0.2 in",
    source: {
      url: "https://www.czfirearms.com/en-us/products/scorpion-bren/cz-bren-2-ms-carbine",
      publisher: "CZ",
      kind: "manufacturer",
      title: "CZ Bren 2 Ms Carbine",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "cz-bren-2-ms-pistol",
    barrelLengthIn: 8,
    weightOz: 86.4,
    conditions: "Weight without magazine (5.4 lbs x 16).",
    asStated:
      "Barrel length 207 \u00b1 1 mm | 8 in; Weight without magazine 2.45 \u00b1 0,05 kg | 5.4 lbs",
    source: {
      url: "https://www.czfirearms.com/en-us/products/pistols/cz-bren-2-ms-pistol",
      publisher: "CZ",
      kind: "manufacturer",
      title: "CZ Bren 2 Ms Pistol 5.56x45",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "cz-scorpion-3-plus-pistol",
    overallLengthIn: 15.2,
    barrelLengthIn: 7.8,
    conditions:
      "Weight omitted: the page prints 2.61 kg beside 5.3 lbs, which disagree.",
    asStated: "Barrel length 198 mm | 7.8 in; Overall length 15.2 in",
    source: {
      url: "https://www.czfirearms.com/en-us/products/pistols/cz-scorpion-3-plus-pistol",
      publisher: "CZ",
      kind: "manufacturer",
      title: "CZ Scorpion 3 Plus Pistol",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "cz-457-american-22lr",
    overallLengthIn: 42.79,
    barrelLengthIn: 24,
    weightOz: 105.76,
    conditions:
      'Weight is the page\'s plain "Weight", with no statement of what it includes. 6.61 lbs x 16.',
    asStated:
      "Weight 3 kg | 6.61 lbs; Overall length 1087 mm | 42.79 in; Barrel length 630 mm | 24 in",
    source: {
      url: "https://www.czfirearms.com/en-us/products/rimfire-rifles/cz-457-series/cz-457-american",
      publisher: "CZ",
      kind: "manufacturer",
      title: "CZ 457 American",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "cz-457-varmint",
    overallLengthIn: 38.62,
    barrelLengthIn: 20,
    weightOz: 116.32,
    conditions:
      'Weight is the page\'s plain "Weight", with no statement of what it includes. 7.27 lbs x 16.',
    asStated:
      "Weight 3.3 kg | 7.27 lbs; Overall length 981 mm | 38.62 in; Barrel length 525 mm | 20 in",
    source: {
      url: "https://www.czfirearms.com/en-us/products/rimfire-rifles/cz-457-series/cz-457-varmint",
      publisher: "CZ",
      kind: "manufacturer",
      title: "CZ 457 Varmint",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "cz-457-varmint-mtr",
    overallLengthIn: 34,
    conditions:
      "Weight and barrel omitted: the page prints 406 mm beside 20 in and 3.4 kg beside 7.7 lbs, which disagree.",
    asStated: "Overall length 863 mm | 34 in",
    source: {
      url: "https://www.czfirearms.com/en-us/products/rimfire-rifles/cz-457-series-457-varmint-mtr",
      publisher: "CZ",
      kind: "manufacturer",
      title: "CZ 457 Varmint MTR",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "cz-457-scout",
    overallLengthIn: 32.76,
    barrelLengthIn: 16,
    weightOz: 80,
    conditions:
      'Weight is the page\'s plain "Weight", with no statement of what it includes. 5 lbs x 16. Page prints the metric length as 83.2 mm, an evident typo; the inch figure is used.',
    asStated:
      "Weight 2.2 kg | 5 lbs; Overall length 83.2 mm | 32.76 in; Barrel length 16 in",
    source: {
      url: "https://www.czfirearms.com/en-us/products/rimfire-rifles/cz-457-series/cz-457-scout",
      publisher: "CZ",
      kind: "manufacturer",
      title: "CZ 457 Scout",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "cz-457-lux",
    overallLengthIn: 42.83,
    barrelLengthIn: 24,
    weightOz: 102.24,
    conditions:
      'Weight is the page\'s plain "Weight", with no statement of what it includes. 6.39 lbs x 16.',
    asStated:
      "Weight 2.9 kg | 6.39 lbs; Overall length 1088 mm | 42.83 in; Barrel length 630 mm | 24 in",
    source: {
      url: "https://www.czfirearms.com/en-us/products/rimfire-rifles/cz-457-series/cz-457-lux",
      publisher: "CZ",
      kind: "manufacturer",
      title: "CZ 457 Lux",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "cz-600-alpha",
    overallLengthIn: 43.15,
    barrelLengthIn: 24,
    weightOz: 105.28,
    lengthOfPullIn: 14,
    conditions:
      'Weight is the page\'s plain "Weight", with no statement of what it includes. 6.58 lbs x 16. Page title is CZ 600+ Alpha.',
    asStated:
      "Weight 2,99 kg | 6.58 lbs; Overall length 1096 mm | 43.15 in; Barrel length 610 mm | 24 in; LOP 355 mm | 14 in",
    source: {
      url: "https://www.czfirearms.com/en-us/products/centerfire-rifles/cz-600-plus-series/cz-600-plus-alpha",
      publisher: "CZ",
      kind: "manufacturer",
      title: "CZ 600+ Alpha",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "cz-600-range",
    overallLengthIn: 43.54,
    barrelLengthIn: 24,
    weightOz: 155.2,
    lengthOfPullIn: 14.37,
    conditions:
      'Weight is the page\'s plain "Weight", with no statement of what it includes. 9.7 lbs x 16. Page title is CZ 600+ Range.',
    asStated:
      "Weight 4.4 kg | 9.7 lbs; Overall length 1106 mm | 43.54 in; Barrel length 610 mm | 24 in; LOP 365 mm | 14.37 in",
    source: {
      url: "https://www.czfirearms.com/en-us/products/centerfire-rifles/cz-600-plus-series/cz-600-plus-range",
      publisher: "CZ",
      kind: "manufacturer",
      title: "CZ 600+ Range",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "cz-600-trail",
    overallLengthIn: 27.16,
    overallLengthMaxIn: 35.03,
    barrelLengthIn: 16,
    weightOz: 98.08,
    conditions:
      'Weight is the page\'s plain "Weight", with no statement of what it includes. 6.13 lbs x 16. Length is a range for the adjustable stock. Page title is CZ 600+ Trail.',
    asStated:
      "Weight 2.78 kg | 6.13 lbs; Overall length 690-890 mm | 27.16-35.03 in; Barrel length 412 mm | 16 in",
    source: {
      url: "https://www.czfirearms.com/en-us/products/centerfire-rifles/cz-600-plus-series/cz-600-plus-trail",
      publisher: "CZ",
      kind: "manufacturer",
      title: "CZ 600+ Trail",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "cz-600-lux",
    overallLengthIn: 40.94,
    barrelLengthIn: 20,
    weightOz: 133.92,
    lengthOfPullIn: 14.5,
    conditions:
      'Weight is the page\'s plain "Weight", with no statement of what it includes. 8.37 lbs x 16. Page title is CZ 600+ Lux.',
    asStated:
      "Weight 3.8 kg | 8.37 lbs; Overall length 1040 mm | 40.94 in; Barrel length 508 mm | 20 in; LOP 355 mm | 14.5 in",
    source: {
      url: "https://www.czfirearms.com/en-us/products/centerfire-rifles/cz-600-plus-series/cz-600-plus-lux",
      publisher: "CZ",
      kind: "manufacturer",
      title: "CZ 600+ Lux",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "cz-usa-drake",
    overallLengthIn: 45.75,
    barrelLengthIn: 28,
    weightOz: 112,
    lengthOfPullIn: 14.5,
    conditions:
      'Page gives one set of figures and does not name a gauge. Weight is the plain "Weight" (lbs x 16).',
    asStated:
      "Weight 3.17 kg | 7 lbs; Overall length 1160 mm | 45.75 in; Barrel length 710 mm | 28 in; LOP 355 mm | 14 1/2 in",
    source: {
      url: "https://www.czfirearms.com/en-us/products/shotguns/cz-drake",
      publisher: "CZ",
      kind: "manufacturer",
      title: "CZ Drake",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "cz-usa-redhead-premier",
    overallLengthIn: 45.75,
    barrelLengthIn: 28,
    weightOz: 126.4,
    lengthOfPullIn: 14.5,
    conditions:
      'Page gives one set of figures and does not name a gauge. Weight is the plain "Weight" (lbs x 16).',
    asStated:
      "Weight 3.5 kg | 7.9 lbs; Overall length 1160 mm | 45.75 in; Barrel length 710 mm | 28 in; LOP 355 mm | 14 1/2 in",
    source: {
      url: "https://www.czfirearms.com/en-us/products/shotguns/cz-redhead-premier",
      publisher: "CZ",
      kind: "manufacturer",
      title: "CZ Redhead Premier",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "cz-usa-bobwhite-g2",
    overallLengthIn: 44.8,
    barrelLengthIn: 28,
    weightOz: 116.8,
    lengthOfPullIn: 14.5,
    conditions:
      'Page gives one set of figures and does not name a gauge. Weight is the plain "Weight" (lbs x 16).',
    asStated:
      "Weight 3.3 kg | 7.3 lbs; Overall length 1140 mm | 44.8 in; Barrel length 710 mm | 28 in; LOP 355 mm | 14 1/2 in",
    source: {
      url: "https://www.czfirearms.com/en-us/products/shotguns/cz-bobwhite",
      publisher: "CZ",
      kind: "manufacturer",
      title: "CZ Bobwhite G2",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "colt-m4-carbine-cr6920",
    overallLengthIn: 32,
    overallLengthMaxIn: 35.5,
    conditions:
      'Catalog block "Carbine" listing SKU LE6920 (CR6920); length runs from stock collapsed to extended.',
    asStated: 'CARBINE: 32" - 35.5" Overall Length; SKU: LE6920 (CR6920)',
    source: {
      url: "https://www.colt.com/wp-content/uploads/2026/02/26-COLT-0200-COLLATERAL-Commercial_Catalog-RND2-FINAL-Flipbook.pdf",
      publisher: "Colt",
      kind: "manufacturer",
      title: "Colt Commercial Catalog 2026",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "colt-m4-carbine-cr6960",
    overallLengthIn: 32,
    overallLengthMaxIn: 35.5,
    barrelLengthIn: 16.1,
    conditions:
      'Catalog block "Mid Length Carbine" SKU CR6960; length runs from stock collapsed to extended.',
    asStated:
      'MID LENGTH CARBINE: 32" - 35.5" Overall Length; 16.1" Lightweight Profile Barrel; SKU: CR6960',
    source: {
      url: "https://www.colt.com/wp-content/uploads/2026/02/26-COLT-0200-COLLATERAL-Commercial_Catalog-RND2-FINAL-Flipbook.pdf",
      publisher: "Colt",
      kind: "manufacturer",
      title: "Colt Commercial Catalog 2026",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "colt-ar15a4-rifle",
    overallLengthIn: 39.5,
    barrelLengthIn: 20,
    conditions: 'Catalog block "AR-15 A4 Rifle", SKU AR15A4.',
    asStated:
      'AR-15 A4 RIFLE: 39.5" Overall Length; 20" Govt Profile Barrel; SKU: AR15A4',
    source: {
      url: "https://www.colt.com/wp-content/uploads/2026/02/26-COLT-0200-COLLATERAL-Commercial_Catalog-RND2-FINAL-Flipbook.pdf",
      publisher: "Colt",
      kind: "manufacturer",
      title: "Colt Commercial Catalog 2026",
      retrievedAt: "2026-11-23",
    },
  },
];
