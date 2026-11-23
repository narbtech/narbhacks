import type { FirearmDimensionsInput } from "../../../contracts";

/**
 * Outside dimensions read from each maker's own page (or, where that page
 * could not be read, a source marked "retailer"). One entry per catalog
 * firearm; nothing estimated, converted figures noted in `asStated`.
 */
export const DIMENSIONS_IMPORT_RIFLE_MAKERS: FirearmDimensionsInput[] = [
  {
    id: "iwi-zion-15-16",
    overallLengthIn: 33,
    overallLengthMaxIn: 36.25,
    barrelLengthIn: 16,
    weightOz: 110.4,
    conditions:
      "Length shortest with stock collapsed, longest with stock extended. Weight without magazine (first weight cell in the model's column).",
    asStated:
      'Barrel Length 16"; Overall Length 33" Stock Collapsed, 36.25" Stock Extended; Weight 6.9 lbs w/out Magazine',
    source: {
      url: "https://iwi.us/firearms/zion-15/rifle-5-56-nato/",
      publisher: "IWI US",
      kind: "manufacturer",
      title: '16" Zion-15 Rifle - 5.56 NATO',
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "iwi-tavor-x95-16-5",
    overallLengthIn: 26.125,
    barrelLengthIn: 16.5,
    weightOz: 126.4,
    conditions: "Page does not say whether weight includes a magazine.",
    asStated: 'Barrel Length 16.5"; Overall Length 26.125"; Weight 7.9 lbs.',
    source: {
      url: "https://iwi.us/firearms/tavor-x95/",
      publisher: "IWI US",
      kind: "manufacturer",
      title: "Tavor X95 5.56 NATO 16.5 Barrel",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "iwi-tavor-x95-13-sbr",
    overallLengthIn: 22.8,
    barrelLengthIn: 13,
    weightOz: 120,
    conditions: "Weight without magazine.",
    asStated:
      'Barrel Length 13"; Overall Length 22.8"; Weight 7.5 lbs w/out Magazine',
    source: {
      url: "https://iwi.us/firearms/tavor-x95/sbr-5-56-nato-13in-barrel/",
      publisher: "IWI US",
      kind: "manufacturer",
      title: "5.56 NATO Tavor X95 SBR - 13 Barrel",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "iwi-tavor-x95-18-5-restricted",
    overallLengthIn: 30.5,
    barrelLengthIn: 18.5,
    weightOz: 128,
    conditions: "Page does not say whether weight includes a magazine.",
    asStated: 'Barrel Length 18.5"; Overall Length 30.5"; Weight 8 lbs.',
    source: {
      url: "https://iwi.us/firearms/tavor-x95/5-56-nato-18-5in-barrel-restricted-state/",
      publisher: "IWI US",
      kind: "manufacturer",
      title: "CA Compliant Tavor X95",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "iwi-tavor-7-16-5",
    overallLengthIn: 26.75,
    barrelLengthIn: 16.5,
    weightOz: 144,
    conditions: "Page does not say whether weight includes a magazine.",
    asStated: 'Barrel Length 16.5"; Overall Length 26.75"; Weight 9 lbs.',
    source: {
      url: "https://iwi.us/firearms/tavor-7/7-62-nato-16-5in-barrel/",
      publisher: "IWI US",
      kind: "manufacturer",
      title: "Tavor 7 - Bullpup Rifle In 7.62 NATO",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "zastava-zpap-m70",
    overallLengthIn: 35,
    barrelLengthIn: 16.3,
    weightOz: 126.4,
    conditions:
      "Figures are for the ZR7762CSB model page; weight condition not stated.",
    asStated: '7.9 Lbs; 35" overall length; 16.3" barrel length',
    source: {
      url: "https://zastavaarmsusa.com/product/zpapm70-zr7762csb-semi-automatic-sporting-rifle/",
      publisher: "Zastava Arms USA",
      kind: "manufacturer",
      title: "ZPAPM70 ZR7762CSB",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "zastava-zpap-m90-zr90556qr",
    overallLengthIn: 35,
    overallLengthMaxIn: 37,
    barrelLengthIn: 18.25,
    weightOz: 126.4,
    conditions:
      "Shortest length is with the folding stock collapsed; weight condition not stated.",
    asStated:
      '7.9 Lbs; 37" overall length ( 35" collapsed stock); 18.25" barrel length',
    source: {
      url: "https://zastavaarmsusa.com/product/zpapm90-zr90556qr-semi-automatic-rifle/",
      publisher: "Zastava Arms USA",
      kind: "manufacturer",
      title: "ZPAPM90 ZR90556QR",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "zastava-zpap-m90-zr90556sr",
    barrelLengthIn: 18.25,
    weightOz: 136,
    conditions:
      "Weight condition not stated. Page also prints an unlabeled 37 inch figure after the overall length, so overall length is left out.",
    asStated: '8.5 Lbs; 39" overall length 37"; 18.25" barrel length',
    source: {
      url: "https://zastavaarmsusa.com/product/zpapm90-zr90556sr-semi-automatic-rifle/",
      publisher: "Zastava Arms USA",
      kind: "manufacturer",
      title: "ZPAPM90 ZR90556SR",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "zastava-zpap-m92",
    overallLengthIn: 19.3,
    weightOz: 105.6,
    conditions:
      "Figures for the ZP92762M model page; weight condition not stated.",
    asStated: '7.62x39mm caliber; 19.3" overall length; Weight is 6.6 lbs.',
    source: {
      url: "https://zastavaarmsusa.com/product/zpap92/",
      publisher: "Zastava Arms USA",
      kind: "manufacturer",
      title: "ZPAP92 ZP92762M",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "zastava-arms-zpap-m70-zr7762qr",
    overallLengthIn: 35,
    overallLengthMaxIn: 37,
    barrelLengthIn: 16.3,
    weightOz: 126.4,
    conditions:
      "Shortest length is with the folding stock collapsed; weight condition not stated.",
    asStated:
      '7.9 Lbs; 37" overall length ( 35" collapsed stock); 16.3" barrel length',
    source: {
      url: "https://zastavaarmsusa.com/product/zpapm70-zr7762qr/",
      publisher: "Zastava Arms USA",
      kind: "manufacturer",
      title: "ZPAPM70 ZR7762QR",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "zastava-arms-zpap-m70-zr7762mlb",
    overallLengthIn: 35,
    barrelLengthIn: 16.3,
    weightOz: 126.4,
    conditions: "Weight condition not stated.",
    asStated: '7.9 Lbs; 35" overall length; 16.3" barrel length',
    source: {
      url: "https://zastavaarmsusa.com/product/zpapm70-zr7762mlb-semi-automatic-sporting-rifle/",
      publisher: "Zastava Arms USA",
      kind: "manufacturer",
      title: "ZPAPM70 ZR7762MLB",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "zastava-arms-zpap85",
    overallLengthIn: 19.3,
    weightOz: 105.6,
    conditions:
      "Figures for the base ZP85556 model page; weight condition not stated.",
    asStated:
      '5.56x45mm/.223 caliber; 19.3" overall length; Weight is 6.6 lbs.',
    source: {
      url: "https://zastavaarmsusa.com/product/zpap85/",
      publisher: "Zastava Arms USA",
      kind: "manufacturer",
      title: "ZPAP85 ZP85556",
      retrievedAt: "2026-11-23",
    },
  },
];
