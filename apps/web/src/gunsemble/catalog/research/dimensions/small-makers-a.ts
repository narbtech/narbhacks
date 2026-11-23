import type { FirearmDimensionsInput } from "../../../contracts";

/**
 * Outside dimensions read from each maker's own page (or, where that page
 * could not be read, a source marked "retailer"). One entry per catalog
 * firearm; nothing estimated, converted figures noted in `asStated`.
 */
export const DIMENSIONS_SMALL_MAKERS_A: FirearmDimensionsInput[] = [
  {
    id: "hi-point-c9",
    overallLengthIn: 6.75,
    barrelLengthIn: 3.5,
    weightOz: 29,
    conditions:
      "Series specification block on the 9mm C9 Black page; weight not further defined.",
    asStated: 'Barrel length: 3.5" | Weight: 29 oz. | Overall length: 6.75"',
    source: {
      url: "https://www.hi-pointfirearms.com/hi-point-handguns/9mm-handguns/c9-black-handguns/",
      publisher: "Hi-Point Firearms",
      kind: "manufacturer",
      title: "9mm Black Handguns (C9)",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "hi-point-jcp",
    overallLengthIn: 7.75,
    barrelLengthIn: 4.5,
    weightOz: 43.2,
    conditions:
      "Series specification block on the .40 S&W JCP 40 Gen2 Black page; weight not further defined.",
    asStated: 'Barrel length: 4.5" | Weight: 43.2 oz. | Overall length: 7.75"',
    source: {
      url: "https://www.hi-pointfirearms.com/hi-point-handguns/40-sw-handguns/jcp-40-gen2-black-handguns/",
      publisher: "Hi-Point Firearms",
      kind: "manufacturer",
      title: "40S&W Black Handguns (JCP 40 Gen2)",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "hi-point-cf380",
    overallLengthIn: 6.75,
    barrelLengthIn: 3.5,
    weightOz: 29,
    conditions:
      "Series specification block on the CF380 Black page; weight not further defined.",
    asStated: 'Barrel length: 3.5" | Weight: 29 oz. | Overall length: 6.75"',
    source: {
      url: "https://www.hi-pointfirearms.com/hi-point-handguns/380-acp-handguns/cf-380-black-handguns/",
      publisher: "Hi-Point Firearms",
      kind: "manufacturer",
      title: "380ACP Black Handguns (CF380)",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "hi-point-yc9",
    overallLengthIn: 7.6,
    barrelLengthIn: 4.12,
    weightOz: 34.2,
    conditions:
      "Specification block on the YEET Cannon 9 Black page; weight not further defined.",
    asStated: 'Barrel length: 4.12" | Weight: 34.2 oz. | Overall length: 7.6"',
    source: {
      url: "https://www.hi-pointfirearms.com/hi-point-handguns/9mm-handguns/yeet-cannon-9-black-handguns/",
      publisher: "Hi-Point Firearms",
      kind: "manufacturer",
      title: "YEET Cannon 9mm Black Handguns (YC9)",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "hi-point-995ts-carbine",
    overallLengthIn: 31,
    barrelLengthIn: 16.5,
    weightOz: 100,
    conditions:
      "Series specification block for the 9mm Black carbines (models 995 and variants); weight stated as 6.25 lbs, multiplied by 16.",
    asStated: 'Barrel length: 16.5" | Weight: 6.25 lbs. | Overall length: 31"',
    source: {
      url: "https://www.hi-pointfirearms.com/hi-point-carbines/9mm-carbines/995-black-carbines/",
      publisher: "Hi-Point Firearms",
      kind: "manufacturer",
      title: "9mm Black Carbines (995)",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "hi-point-4595ts-carbine",
    overallLengthIn: 32,
    barrelLengthIn: 17.5,
    weightOz: 112,
    conditions:
      "Series specification block for the .45 ACP Black carbines (models 4595 and variants); weight stated as 7 lbs, multiplied by 16.",
    asStated: 'Barrel length: 17.5" | Weight: 7 lbs. | Overall length: 32"',
    source: {
      url: "https://www.hi-pointfirearms.com/hi-point-carbines/45-acp-carbines/4595-black-carbines/",
      publisher: "Hi-Point Firearms",
      kind: "manufacturer",
      title: "45ACP Black Carbines (4595)",
      retrievedAt: "2026-11-23",
    },
  },
];
