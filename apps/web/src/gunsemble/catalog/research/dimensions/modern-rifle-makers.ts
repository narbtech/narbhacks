import type { FirearmDimensionsInput } from "../../../contracts";

/**
 * Outside dimensions read from each maker's own page (or, where that page
 * could not be read, a source marked "retailer"). One entry per catalog
 * firearm; nothing estimated, converted figures noted in `asStated`.
 */
export const DIMENSIONS_MODERN_RIFLE_MAKERS: FirearmDimensionsInput[] = [
  {
    id: "barrett-rec10-308",
    overallLengthIn: 34.5,
    barrelLengthIn: 16,
    weightOz: 144,
    conditions:
      "Weight as listed on the page; the page does not say whether it includes a magazine. Row for .308 Win.",
    asStated:
      'Caliber 308 WIN; Barrel Length 16" (406 mm); Overall Length 34.5" (876 mm); Weight 9.0 lbs (4.1 kg)',
    source: {
      url: "https://barrett.net/products/firearms/rec10/",
      publisher: "Barrett",
      kind: "manufacturer",
      title: "REC10",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "barrett-m107a1-29",
    overallLengthIn: 57,
    barrelLengthIn: 29,
    weightOz: 459.2,
    conditions:
      "Weight as listed (28.7 lbs; the page gives 29.8 lbs for the M107A1-S). Row for the 29-inch barrel.",
    asStated:
      'Barrel Length 29" (737 mm); Overall Length 57" (1448 mm); Weight 28.7 lbs (13 kg); M107A1-S: 29.8 lbs',
    source: {
      url: "https://barrett.net/products/firearms/m107a1/",
      publisher: "Barrett",
      kind: "manufacturer",
      title: "M107A1",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "barrett-m107a1-20-6",
    overallLengthIn: 48,
    barrelLengthIn: 20.6,
    weightOz: 438.4,
    conditions:
      "Weight as listed (27.4 lbs; the page gives 28.6 lbs for the M107A1-S). Row for the 20.6-inch barrel.",
    asStated:
      'Barrel Length 20.6" (523 mm); Overall Length 48" (1219 mm); Weight 27.4 lbs (12.4 kg); M107A1-S: 28.6 lbs',
    source: {
      url: "https://barrett.net/products/firearms/m107a1/",
      publisher: "Barrett",
      kind: "manufacturer",
      title: "M107A1",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "barrett-model-82a1-50-bmg",
    overallLengthIn: 57,
    barrelLengthIn: 29,
    weightOz: 523.2,
    conditions:
      "Weight as listed for the 29-inch fluted configuration in .50 BMG.",
    asStated:
      'Configurations 29" Fluted; Caliber 50 BMG; Barrel Length 29" (737 mm); Overall Length 57" (1448 mm); Weight 32.7 lbs (14.8 kg)',
    source: {
      url: "https://barrett.net/products/firearms/model-82a1/",
      publisher: "Barrett",
      kind: "manufacturer",
      title: "Model 82A1",
      retrievedAt: "2026-11-23",
    },
  },
];
