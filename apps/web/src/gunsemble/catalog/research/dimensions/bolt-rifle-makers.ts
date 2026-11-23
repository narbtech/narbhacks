import type { FirearmDimensionsInput } from "../../../contracts";

/**
 * Outside dimensions read from each maker's own page (or, where that page
 * could not be read, a source marked "retailer"). One entry per catalog
 * firearm; nothing estimated, converted figures noted in `asStated`.
 */
export const DIMENSIONS_BOLT_RIFLE_MAKERS: FirearmDimensionsInput[] = [
  {
    id: "henry-homesteader-9mm",
    overallLengthIn: 35.75,
    barrelLengthIn: 16.37,
    weightOz: 105.6,
    lengthOfPullIn: 14,
    conditions:
      "Page lists several H27 9mm models; the blued H027-H9 figures shown, same as the other 16.37 inch models. Weight as printed, no loading stated.",
    asStated:
      'H027-H9: Caliber 9mm | Barrel Length 16.37" | Overall Length 35.75" | Weight 6.6 lbs. | Length of Pull 14"',
    source: {
      url: "https://www.henryusa.com/firearm/h27-homesteader-carbine/",
      publisher: "Henry Repeating Arms",
      kind: "manufacturer",
      title: "H27 Homesteader Carbine",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "henry-big-boy-x-model-45colt",
    overallLengthIn: 36.3,
    barrelLengthIn: 17.4,
    weightOz: 116.8,
    lengthOfPullIn: 14,
    conditions: "H012CX in .45 Colt. Weight as printed, no loading stated.",
    asStated:
      'H012CX: Caliber .45 Colt | Barrel Length 17.4" | Overall Length 36.3" | Weight 7.3 lbs. | Length of Pull 14"',
    source: {
      url: "https://www.henryusa.com/firearm/h12-x-model/",
      publisher: "Henry Repeating Arms",
      kind: "manufacturer",
      title: "H12 X Model",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "henry-big-boy-h9-3030",
    overallLengthIn: 39,
    barrelLengthIn: 20,
    weightOz: 132.8,
    conditions:
      "Model H009BG, .30-30, hardened brass receiver as listed. Weight as printed, no loading stated.",
    asStated:
      'H009BG: Caliber .30-30 | Barrel Length 20" | Overall Length 39" | Weight 8.30 lbs.',
    source: {
      url: "https://www.henryusa.com/media-kit/firearm-specifications/lever-action-rifles/",
      publisher: "Henry Repeating Arms",
      kind: "manufacturer",
      title: "Lever Action Rifles Specifications",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "henry-big-boy-h10-4570",
    overallLengthIn: 41.1,
    barrelLengthIn: 22,
    weightOz: 129.6,
    conditions:
      "Model H010BG, .45-70 Gov't, hardened brass receiver as listed. Weight as printed, no loading stated.",
    asStated:
      'H010BG: Caliber .45-70 Gov\'t | Barrel Length 22" | Overall Length 41.1" | Weight 8.10 lbs.',
    source: {
      url: "https://www.henryusa.com/media-kit/firearm-specifications/lever-action-rifles/",
      publisher: "Henry Repeating Arms",
      kind: "manufacturer",
      title: "Lever Action Rifles Specifications",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "henry-big-boy-h6-44mag",
    overallLengthIn: 38.5,
    barrelLengthIn: 20,
    weightOz: 138.88,
    lengthOfPullIn: 14,
    conditions:
      "Model H006G, .44 Magnum/.44 Spl, hardened brass receiver as listed. Weight as printed, no loading stated.",
    asStated:
      'H006G: Caliber .44 Magnum/.44 Spl | Barrel Length 20" | Overall Length 38.5" | Weight 8.68 lbs. | Length of Pull 14"',
    source: {
      url: "https://www.henryusa.com/media-kit/firearm-specifications/lever-action-rifles/",
      publisher: "Henry Repeating Arms",
      kind: "manufacturer",
      title: "Lever Action Rifles Specifications",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "henry-golden-boy-h4-22",
    overallLengthIn: 38.5,
    barrelLengthIn: 20,
    weightOz: 108,
    lengthOfPullIn: 14,
    conditions:
      "Model H004, .22 S/L/LR, hardened brass receiver as listed. Weight as printed, no loading stated.",
    asStated:
      'H004: Caliber .22 S/L/LR | Barrel Length 20" | Overall Length 38.5" | Weight 6.75 lbs. | Length of Pull 14"',
    source: {
      url: "https://www.henryusa.com/media-kit/firearm-specifications/lever-action-rifles/",
      publisher: "Henry Repeating Arms",
      kind: "manufacturer",
      title: "Lever Action Rifles Specifications",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "henry-side-gate-30-30",
    overallLengthIn: 39,
    barrelLengthIn: 20,
    weightOz: 112,
    conditions:
      "Model H009G (the SKU in the catalog's cited listing), .30-30, hardened brass receiver as listed. Weight as printed, no loading stated.",
    asStated:
      'H009G (the SKU in the catalog\'s cited listing): Caliber .30-30 | Barrel Length 20" | Overall Length 39" | Weight 7.00 lbs.',
    source: {
      url: "https://www.henryusa.com/media-kit/firearm-specifications/lever-action-rifles/",
      publisher: "Henry Repeating Arms",
      kind: "manufacturer",
      title: "Lever Action Rifles Specifications",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "savage-110-hunter-65cm",
    barrelLengthIn: 24,
    weightOz: 120.8,
    conditions:
      "6.5 Creedmoor SKU 57173 on the product sheet. No overall length given.",
    asStated:
      'SKU 57173 6.5 Creedmoor Right | Barrel Length 24" (61 cm) | Weight 7.55 lbs (3.4 kg)',
    source: {
      url: "https://savagearms.com/firearms/productsheet/110-hunter",
      publisher: "Savage Arms",
      kind: "manufacturer",
      title: "110 Hunter product sheet",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "savage-110-elite-precision-65cm",
    barrelLengthIn: 26,
    weightOz: 201.6,
    conditions:
      "6.5 Creedmoor, right and left hand SKUs list the same figures. No overall length given.",
    asStated:
      'SKU 57557 6.5 Creedmoor Right | Barrel Length 26" (66 cm) | Weight 12.6 lbs (5.7 kg)',
    source: {
      url: "https://savagearms.com/firearms/productsheet/110-elite-precision",
      publisher: "Savage Arms",
      kind: "manufacturer",
      title: "110 Elite Precision product sheet",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "savage-arms-a22",
    barrelLengthIn: 22,
    weightOz: 89.6,
    conditions:
      "Single .22 LR SKU on the product sheet. No overall length given.",
    asStated:
      'SKU 47200 22 LR Right | Barrel Length 22" (55.9 cm) | Weight 5.6 lbs (2.5 kg)',
    source: {
      url: "https://savagearms.com/firearms/productsheet/a22",
      publisher: "Savage Arms",
      kind: "manufacturer",
      title: "A22 product sheet",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "savage-arms-stance",
    barrelLengthIn: 3.2,
    conditions:
      "Product sheet marks the Stance as discontinued; gives barrel length only.",
    asStated: 'Barrel Length 3.2" (8.1 cm)',
    source: {
      url: "https://savagearms.com/firearms/productsheet/stance",
      publisher: "Savage Arms",
      kind: "manufacturer",
      title: "Stance product sheet",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "bergara-b14-hmr-65cm",
    overallLengthIn: 42,
    barrelLengthIn: 22,
    weightOz: 153.6,
    conditions:
      "6.5 Creedmoor configuration; two SKUs list identical figures. Weight as listed in the configuration table.",
    asStated: '6.5 Creedmoor | 9.6 lbs | OA Length 42" | Barrel Length 22"',
    source: {
      url: "https://www.bergara.online/us/rifles/b14/hmr-rifle/",
      publisher: "Bergara",
      kind: "manufacturer",
      title: "B-14 HMR",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "bergara-b-14-hunter",
    overallLengthIn: 41.5,
    barrelLengthIn: 22,
    weightOz: 113.6,
    conditions:
      "6.5 Creedmoor configuration (SKU B14S102C). Weight as listed in the configuration table.",
    asStated: '6.5 Creedmoor | 7.1 lbs | OA Length 41.5" | Barrel Length 22"',
    source: {
      url: "https://www.bergara.online/us/rifles/b14/hunter-rifle/",
      publisher: "Bergara",
      kind: "manufacturer",
      title: "B-14 Hunter",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "browning-x-bolt-2-hunter",
    overallLengthIn: 42,
    barrelLengthIn: 22,
    weightOz: 110,
    lengthOfPullIn: 13.625,
    conditions:
      "6.5 Creedmoor row of the specification table. Weight as printed, no loading stated.",
    asStated:
      'Caliber 6.5 CREEDMOOR | Barrel Length 22" | Overall Length 42" | Length of Pull 13 5/8" | Weight 6 lbs 14 oz',
    source: {
      url: "https://www.browning.com/products/firearms/rifles/x-bolt-2/xbolt-2-hunter.html",
      publisher: "Browning",
      kind: "manufacturer",
      title: "X-Bolt 2 Hunter",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "browning-maxus-ii-stalker",
    overallLengthIn: 47.25,
    barrelLengthIn: 26,
    weightOz: 110,
    lengthOfPullIn: 14.44,
    conditions:
      "12 gauge, 26 inch barrel; the 3 inch and 3.5 inch chamber rows list the same figures. Weight as printed.",
    asStated:
      'Gauge 12 | Barrel Length 26" | Overall Length 47 1/4" | Length of Pull 14 7/16" | Weight 6 lbs 14 oz',
    source: {
      url: "https://www.browning.com/products/firearms/shotguns/maxus-2/maxus-2-stalker.html",
      publisher: "Browning",
      kind: "manufacturer",
      title: "Maxus II Stalker",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "weatherby-vanguard-compact-243",
    overallLengthIn: 39,
    overallLengthMaxIn: 40,
    barrelLengthIn: 20,
    weightOz: 104,
    conditions:
      "Vanguard Synthetic Compact, .243 Win row. Length varies with the length-of-pull setting (page gives 12.5-13.625 inch). Weight as printed, 6.5 lbs.",
    asStated:
      '.243 WIN | Weight 6.5lbs. | Overall Length 39-40" | Barrel 20" | LOP 12.5-13.625"',
    source: {
      url: "https://weatherby.com/store/vanguard-synthetic-compact/",
      publisher: "Weatherby",
      kind: "manufacturer",
      title: "Vanguard Synthetic Compact",
      retrievedAt: "2026-11-23",
    },
  },
];
