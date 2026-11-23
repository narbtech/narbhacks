import type { FirearmDimensionsInput } from "../../../contracts";

/**
 * Outside dimensions read from each maker's own page (or, where that page
 * could not be read, a source marked "retailer"). One entry per catalog
 * firearm; nothing estimated, converted figures noted in `asStated`.
 */
export const DIMENSIONS_SIG_STACCATO: FirearmDimensionsInput[] = [
  {
    id: "staccato-p",
    barrelLengthIn: 4.4,
    widthIn: 1.3,
    weightOz: 33,
    conditions:
      "Weight is for the steel frame; the page does not say whether it includes a magazine or optic.",
    asStated:
      "Barrel 4.4” Bull Barrel; Weight 33 oz, For Steel; Width at grip is 1.3”",
    source: {
      url: "https://staccato2011.com/products/staccato-p",
      publisher: "Staccato",
      kind: "manufacturer",
      title: "Staccato P",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "staccato-c2",
    barrelLengthIn: 3.9,
    widthIn: 1.3,
    weightOz: 25,
    conditions:
      "Weight is without optic and with no magazine. Width is measured at the grip.",
    asStated:
      "Barrel 3.9” Bull Barrel; Weight 25 oz, Without optic & no magazine; Width at grip is 1.3”",
    source: {
      url: "https://staccato2011.com/products/staccato-c2",
      publisher: "Staccato",
      kind: "manufacturer",
      title: "Staccato C2",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "staccato-cs",
    barrelLengthIn: 3.5,
    widthIn: 1.2,
    weightOz: 23,
    conditions:
      "Weight is without optic and with no magazine. Width is measured at the grip.",
    asStated:
      'Barrel 3.5" Bull Barrel; Weight 23 oz, Without optic & no magazine; Width at grip is 1.2”',
    source: {
      url: "https://staccato2011.com/products/staccato-cs",
      publisher: "Staccato",
      kind: "manufacturer",
      title: "Staccato CS",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "staccato-xc",
    barrelLengthIn: 5.0,
    widthIn: 1.3,
    weightOz: 37.56,
    conditions:
      "Weight is without optic and with no magazine. Width is measured at the grip.",
    asStated:
      "Barrel 5.0” Island Comp; Weight 37.56 oz, Without optic & no magazine; Width at grip is 1.3”",
    source: {
      url: "https://staccato2011.com/products/staccato-xc",
      publisher: "Staccato",
      kind: "manufacturer",
      title: "Staccato XC",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "staccato-c",
    barrelLengthIn: 4.0,
    widthIn: 1.2,
    weightOz: 26,
    conditions:
      "Weight is without optic and with no magazine. Width is measured at the grip.",
    asStated:
      'Barrel 4.0" Bull Barrel; Weight 26 oz, Without optic & no magazine; Width at grip is 1.2"',
    source: {
      url: "https://staccato2011.com/products/staccato-c",
      publisher: "Staccato",
      kind: "manufacturer",
      title: "Staccato C",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "staccato-xl",
    barrelLengthIn: 5.4,
    widthIn: 1.3,
    weightOz: 38,
    conditions:
      "Weight is without optic and with no magazine. Width is measured at the grip.",
    asStated:
      "Barrel 5.4” Bull Barrel; Weight 38 oz, Without optic & no magazine; Width at grip is 1.3”",
    source: {
      url: "https://staccato2011.com/products/staccato-xl",
      publisher: "Staccato",
      kind: "manufacturer",
      title: "Staccato XL",
      retrievedAt: "2026-11-23",
    },
  },
];
