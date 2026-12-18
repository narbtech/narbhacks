import type { FirearmDimensionsInput } from "../../../contracts";

/**
 * Outside dimensions read from each maker's own page (or, where that page
 * could not be read, a source marked "retailer"). One entry per catalog
 * firearm; nothing estimated, converted figures noted in `asStated`.
 */
export const DIMENSIONS_REMINGTON_MOSSBERG_WINCHESTER: FirearmDimensionsInput[] =
  [
    {
      id: "winchester-model-94-sporter-3030",
      overallLengthIn: 42.5,
      barrelLengthIn: 24,
      weightOz: 120,
      lengthOfPullIn: 13.5,
      conditions:
        "Figures from the page specification table row for 30-30 WIN. Weight as listed; the page does not say whether it is loaded.",
      asStated:
        '30-30 WIN: Barrel Length 24"; Overall Length 42 1/2"; Length of Pull 13 1/2"; Weight 7 lbs 8 oz',
      source: {
        url: "https://www.winchesterguns.com/products/rifles/model-94/model-94-sporter.html",
        publisher: "Winchester Repeating Arms",
        kind: "manufacturer",
        title: "Model 94 Sporter",
        retrievedAt: "2026-11-23",
      },
    },
    {
      id: "winchester-model-1886-short-rifle",
      overallLengthIn: 43,
      barrelLengthIn: 24,
      weightOz: 134,
      lengthOfPullIn: 13.25,
      conditions:
        "Figures from the page specification table row for 45-70 Govt. Weight as listed; the page does not say whether it is loaded.",
      asStated:
        '45-70 Govt: Barrel Length 24"; Overall Length 43"; Length of Pull 13 1/4"; Weight 8 lbs 6 oz',
      source: {
        url: "https://www.winchesterguns.com/products/rifles/model-1886/model-1886-short-rifle.html",
        publisher: "Winchester Repeating Arms",
        kind: "manufacturer",
        title: "Model 1886 Short Rifle",
        retrievedAt: "2026-11-23",
      },
    },
    {
      id: "winchester-model-1873-short-rifle",
      overallLengthIn: 39,
      barrelLengthIn: 20,
      weightOz: 116,
      lengthOfPullIn: 13,
      conditions:
        "Figures from the page specification table row for 45 Colt. Weight as listed; the page does not say whether it is loaded.",
      asStated:
        '45 Colt: Barrel Length 20"; Overall Length 39"; Length of Pull 13"; Weight 7 lbs 4 oz',
      source: {
        url: "https://www.winchesterguns.com/products/rifles/model-1873/model-1873-short-rifle.html",
        publisher: "Winchester Repeating Arms",
        kind: "manufacturer",
        title: "Model 1873 Short Rifle",
        retrievedAt: "2026-11-23",
      },
    },
    {
      id: "winchester-model-70-featherweight",
      overallLengthIn: 42.25,
      barrelLengthIn: 22,
      weightOz: 108,
      lengthOfPullIn: 13.75,
      conditions:
        "Figures from the page specification table row for 308 Win. Weight as listed; the page does not say whether it is loaded.",
      asStated:
        '308 Win: Barrel Length 22"; Overall Length 42 1/4"; Length of Pull 13 3/4"; Weight 6 lbs 12 oz',
      source: {
        url: "https://www.winchesterguns.com/products/rifles/model-70/model-70-featherweight.html",
        publisher: "Winchester Repeating Arms",
        kind: "manufacturer",
        title: "Model 70 Featherweight",
        retrievedAt: "2026-11-23",
      },
    },
    {
      id: "winchester-model-70-super-grade",
      overallLengthIn: 46.75,
      barrelLengthIn: 26,
      weightOz: 136,
      lengthOfPullIn: 13.75,
      conditions:
        "Figures from the page specification table row for 300 WIN MAG. Weight as listed; the page does not say whether it is loaded.",
      asStated:
        '300 WIN MAG: Barrel Length 26"; Overall Length 46 3/4"; Length of Pull 13 3/4"; Weight 8 lbs 8 oz',
      source: {
        url: "https://www.winchesterguns.com/products/rifles/model-70/model-70-super-grade.html",
        publisher: "Winchester Repeating Arms",
        kind: "manufacturer",
        title: "Model 70 Super Grade",
        retrievedAt: "2026-11-23",
      },
    },
    {
      id: "winchester-sxp-defender",
      overallLengthIn: 38.5,
      barrelLengthIn: 18,
      weightOz: 104,
      lengthOfPullIn: 13.75,
      conditions:
        "Figures from the page specification table row for Gauge 12. Weight as listed; the page does not say whether it is loaded.",
      asStated:
        'Gauge 12: Barrel Length 18"; Overall Length 38 1/2"; Length of Pull 13 3/4"; Weight 6 lbs 8 oz',
      source: {
        url: "https://www.winchesterguns.com/products/shotguns/sxp/sxp-defender.html",
        publisher: "Winchester Repeating Arms",
        kind: "manufacturer",
        title: "SXP Defender",
        retrievedAt: "2026-11-23",
      },
    },
    {
      id: "winchester-sx4",
      overallLengthIn: 47,
      barrelLengthIn: 26,
      lengthOfPullIn: 14.25,
      conditions:
        "Both 26-inch 12 gauge rows (3.5-inch and 3-inch chamber) give the same length figures; the catalog entry does not say which, so weight is omitted.",
      asStated:
        'Gauge 12, Barrel Length 26": Overall Length 47"; Length of Pull 14 1/4" (page lists weights 7 lbs 0 oz and 6 lbs 14 oz for the two chamber lengths; omitted)',
      source: {
        url: "https://www.winchesterguns.com/products/shotguns/super-x4/sx4.html",
        publisher: "Winchester Repeating Arms",
        kind: "manufacturer",
        title: "SX4",
        retrievedAt: "2026-11-23",
      },
    },
    {
      id: "winchester-model-1873-carbine",
      overallLengthIn: 39,
      barrelLengthIn: 20,
      weightOz: 116,
      lengthOfPullIn: 13,
      conditions:
        "All caliber rows on the page give identical figures, so the entry's caliber does not change them. Weight as listed; the page does not say whether it is loaded.",
      asStated:
        'Every caliber row (357-38 / 44-40 Win / 45 Colt): Barrel Length 20"; Overall Length 39"; Length of Pull 13"; Weight 7 lbs 4 oz',
      source: {
        url: "https://www.winchesterguns.com/products/rifles/model-1873/model-1873-carbine.html",
        publisher: "Winchester Repeating Arms",
        kind: "manufacturer",
        title: "Model 1873 Carbine",
        retrievedAt: "2026-11-23",
      },
    },
    {
      id: "winchester-model-1892-short-rifle",
      overallLengthIn: 37.5,
      barrelLengthIn: 20,
      weightOz: 96,
      lengthOfPullIn: 12.75,
      conditions:
        "All caliber rows on the page give identical figures, so the entry's caliber does not change them. Weight as listed; the page does not say whether it is loaded.",
      asStated:
        'Every caliber row (357 Mag / 44 Rem Mag / 45 Colt): Barrel Length 20"; Overall Length 37 1/2"; Length of Pull 12 3/4"; Weight 6 lbs 0 oz',
      source: {
        url: "https://www.winchesterguns.com/products/rifles/model-1892/model-1892-short-rifle.html",
        publisher: "Winchester Repeating Arms",
        kind: "manufacturer",
        title: "Model 1892 Short Rifle",
        retrievedAt: "2026-11-23",
      },
    },
    {
      id: "winchester-model-1892-carbine",
      overallLengthIn: 37.5,
      barrelLengthIn: 20,
      weightOz: 96,
      lengthOfPullIn: 12.75,
      conditions:
        "All caliber rows on the page give identical figures, so the entry's caliber does not change them. Weight as listed; the page does not say whether it is loaded.",
      asStated:
        'Every caliber row (357 Mag / 44 Rem Mag / 44-40 Win / 45 Colt): Barrel Length 20"; Overall Length 37 1/2"; Length of Pull 12 3/4"; Weight 6 lbs 0 oz',
      source: {
        url: "https://www.winchesterguns.com/products/rifles/model-1892/model-1892-carbine.html",
        publisher: "Winchester Repeating Arms",
        kind: "manufacturer",
        title: "Model 1892 Carbine",
        retrievedAt: "2026-11-23",
      },
    },
    {
      id: "winchester-model-1886-saddle-ring-carbine",
      overallLengthIn: 41,
      barrelLengthIn: 22,
      weightOz: 128,
      lengthOfPullIn: 13.25,
      conditions:
        "All caliber rows on the page give identical figures, so the entry's caliber does not change them. Weight as listed; the page does not say whether it is loaded.",
      asStated:
        'Every caliber row (45-70 Govt / 45-90 Win): Barrel Length 22"; Overall Length 41"; Length of Pull 13 1/4"; Weight 8 lbs 0 oz',
      source: {
        url: "https://www.winchesterguns.com/products/rifles/model-1886/model-1886-saddle-ring-carbine.html",
        publisher: "Winchester Repeating Arms",
        kind: "manufacturer",
        title: "Model 1886 Saddle Ring Carbine",
        retrievedAt: "2026-11-23",
      },
    },
  ];
