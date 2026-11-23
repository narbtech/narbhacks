import type { FirearmDimensionsInput } from "../../../contracts";

/**
 * Outside dimensions read from each maker's own page (or, where that page
 * could not be read, a source marked "retailer"). One entry per catalog
 * firearm; nothing estimated, converted figures noted in `asStated`.
 */
export const DIMENSIONS_SPRINGFIELD_KIMBER: FirearmDimensionsInput[] = [
  {
    id: "springfield-armory-hellcat-pro-osp",
    overallLengthIn: 6.6,
    barrelLengthIn: 3.7,
    heightIn: 4.8,
    weightOz: 21,
    conditions:
      "Weight and height given with the flush magazine; page also lists 21.4 oz and 5.3 in with the extended magazine.",
    asStated:
      'Barrel 3.7" Hammer Forged Steel; Weight 21 oz w/ Flush Mag, 21.4 oz w/ Extended Mag; Length 6.6"; Height 4.8" w/ Flush Mag, 5.3" w/ Extended Mag',
    source: {
      url: "https://www.springfield-armory.com/hellcat-series-handguns/hellcat-pro-handguns/hellcat-pro-osp-9mm-handgun/",
      publisher: "Springfield Armory",
      kind: "manufacturer",
      title: "Hellcat Pro OSP 9mm Handgun (HCP9379BOSP)",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "springfield-armory-hellcat-osp",
    overallLengthIn: 6,
    barrelLengthIn: 3,
    heightIn: 4,
    weightOz: 17.9,
    conditions:
      "Weight and height given with the flush magazine; page also lists 18.3 oz and 4.5 in with the extended magazine. Matched to the 9mm 3-inch OSP page.",
    asStated:
      'Barrel 3" Hammer Forged Steel; Weight 17.9 oz w/ Flush Mag, 18.3 oz w/ Extended Mag; Length 6"; Height 4" w/ Flush Mag, 4.5" w/ Extended Mag',
    source: {
      url: "https://www.springfield-armory.com/hellcat-series-handguns/hellcat-3-micro-compact-handguns/hellcat-3-micro-compact-osp-9mm-handgun/",
      publisher: "Springfield Armory",
      kind: "manufacturer",
      title: 'Hellcat 3" Micro-Compact OSP 9mm Handgun',
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "springfield-1911-mil-spec-defend-your-legacy",
    overallLengthIn: 8.6,
    barrelLengthIn: 5,
    heightIn: 5.5,
    weightOz: 39,
    conditions: "Page does not say whether the weight includes a magazine.",
    asStated:
      'Barrel 5" Forged Stainless Steel; Weight 39 oz; Length 8.6"; Height 5.5"',
    source: {
      url: "https://www.springfield-armory.com/1911-series-handguns/1911-mil-spec-handguns/defend-your-legacy-series-1911-mil-spec-45-acp-handgun/",
      publisher: "Springfield Armory",
      kind: "manufacturer",
      title:
        "Defend Your Legacy Series 1911 Mil-Spec .45 ACP Handgun (PBD9108L)",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "springfield-xd-m-elite-3-8-compact-9mm",
    overallLengthIn: 6.75,
    barrelLengthIn: 3.8,
    heightIn: 4.58,
    weightOz: 27,
    conditions: "Page does not say whether the weight includes a magazine.",
    asStated:
      'Barrel 3.8" Hammer Forged Steel; Weight 27 oz; Length 6.75"; Height 4.58"; Grip Width 1.2"',
    source: {
      url: "https://www.springfield-armory.com/xd-series-handguns/xd-m-elite-handguns/xd-m-elite-38-compact-9mm-handgun/",
      publisher: "Springfield Armory",
      kind: "manufacturer",
      title: 'XD-M Elite 3.8" Compact 9mm Handgun (XDME9389CBHC)',
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "springfield-xd-m-elite-4-5-osp-threaded-9mm",
    overallLengthIn: 8.6,
    barrelLengthIn: 5.28,
    heightIn: 5.875,
    weightOz: 30,
    conditions:
      "Page does not say whether the weight includes a magazine. Page prints 5.28 in for the threaded barrel although the model name says 4.5 in.",
    asStated:
      'Barrel 5.28" Hammer Forged Steel, Threaded (.5 x 28); Weight 30 oz; Length 8.6"; Height 5.875"; Grip Width 1.2"',
    source: {
      url: "https://www.springfield-armory.com/xd-series-handguns/xd-m-elite-handguns/xd-m-elite-45-osp-threaded-9mm-handgun/",
      publisher: "Springfield Armory",
      kind: "manufacturer",
      title: 'XD-M Elite 4.5" OSP Threaded 9mm Handgun (XDMET9459BHCOSP)',
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "springfield-xd-m-elite-4-5-osp-10mm",
    overallLengthIn: 7.6,
    barrelLengthIn: 4.5,
    heightIn: 5.75,
    weightOz: 31,
    conditions: "Page does not say whether the weight includes a magazine.",
    asStated:
      'Barrel 4.5" Hammer Forged Steel; Weight 31 oz; Length 7.6"; Height 5.75"; Grip Width 1.2"',
    source: {
      url: "https://www.springfield-armory.com/xd-series-handguns/xd-m-elite-handguns/xd-m-elite-45-osp-10mm-handgun/",
      publisher: "Springfield Armory",
      kind: "manufacturer",
      title: 'XD-M Elite 4.5" OSP 10mm Handgun (XDME94510BHCOSP)',
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "springfield-xd-m-elite-5-25-precision-9mm",
    overallLengthIn: 8.3,
    barrelLengthIn: 5.25,
    heightIn: 5.875,
    weightOz: 30,
    conditions: "Page does not say whether the weight includes a magazine.",
    asStated:
      'Barrel 5.25" Hammer Forged Steel; Weight 30 oz; Length 8.3"; Height 5.875"; Grip Width 1.2"',
    source: {
      url: "https://www.springfield-armory.com/xd-series-handguns/xd-m-elite-handguns/xd-m-elite-525-precision-9mm-handgun/",
      publisher: "Springfield Armory",
      kind: "manufacturer",
      title: 'XD-M Elite 5.25" Precision 9mm Handgun (XDME95259BHC)',
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "springfield-echelon-4-0c-9mm",
    overallLengthIn: 7.25,
    barrelLengthIn: 4,
    heightIn: 5.125,
    weightOz: 24,
    conditions:
      "Weight and height given with the flush magazine; page also lists 25 oz and 6.125 in with the extended magazine.",
    asStated:
      'Barrel 4" Hammer Forged Steel; Weight 24 oz w/ Flush Mag, 25 oz w/ Extended Mag; Length 7.25"; Height 5.125" w/ Flush Mag, 6.125" w/ Extended Mag; Grip Width 1.2"',
    source: {
      url: "https://www.springfield-armory.com/echelon-series-handguns/echelon-handguns/echelon-4-compact-9mm-handgun/",
      publisher: "Springfield Armory",
      kind: "manufacturer",
      title: "Echelon 4.0C 9mm Handgun (EC9409B-U)",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "springfield-echelon-4-0c-comp-9mm",
    overallLengthIn: 7.25,
    barrelLengthIn: 4,
    heightIn: 5.125,
    weightOz: 24,
    conditions:
      "Weight and height given with the flush magazine; page also lists 25 oz and 6.125 in with the extended magazine.",
    asStated:
      'Barrel 4" Hammer Forged Steel; Weight 24 oz w/ Flush Mag, 25 oz w/ Extended Mag; Length 7.25"; Height 5.125" w/ Flush Mag, 6.125" w/ Extended Mag; Grip Width 1.2"',
    source: {
      url: "https://www.springfield-armory.com/echelon-series-handguns/echelon-handguns/echelon-4-compact-comp-9mm-handgun/",
      publisher: "Springfield Armory",
      kind: "manufacturer",
      title: "Echelon 4.0C Comp 9mm Handgun (EC9409B-U-COMP)",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "springfield-armory-echelon-4-5f",
    overallLengthIn: 8,
    barrelLengthIn: 4.5,
    heightIn: 5.5,
    weightOz: 23.9,
    conditions:
      "Weight and height given with the flush magazine; page also lists 24.3 oz and 6.5 in with the extended magazine.",
    asStated:
      'Barrel 4.5" Hammer Forged Steel; Weight 23.9 oz w/ Flush Mag, 24.3 oz w/ Extended Mag; Length 8"; Height 5.5" w/ Flush Mag, 6.5" w/ Extended Mag; Grip Width 1.2"',
    source: {
      url: "https://www.springfield-armory.com/echelon-series-handguns/echelon-handguns/echelon-45-9mm-handgun/",
      publisher: "Springfield Armory",
      kind: "manufacturer",
      title: "Echelon 4.5F 9mm Handgun (EC9459B-U)",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "springfield-1911-garrison-45-acp",
    overallLengthIn: 8.6,
    barrelLengthIn: 5,
    heightIn: 5.5,
    weightOz: 37,
    conditions: "Page does not say whether the weight includes a magazine.",
    asStated:
      'Barrel 5" Forged Stainless Steel; Weight 37 oz; Length 8.6"; Height 5.5"',
    source: {
      url: "https://www.springfield-armory.com/1911-series-handguns/1911-garrison-handguns/1911-garrison-45-acp-handgun/",
      publisher: "Springfield Armory",
      kind: "manufacturer",
      title: "1911 Garrison .45 ACP Handgun (PX9420)",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "springfield-1911-garrison-9mm",
    overallLengthIn: 8.6,
    barrelLengthIn: 5,
    heightIn: 5.5,
    weightOz: 38,
    conditions: "Page does not say whether the weight includes a magazine.",
    asStated:
      'Barrel 5" Forged Stainless Steel; Weight 38 oz; Length 8.6"; Height 5.5"',
    source: {
      url: "https://www.springfield-armory.com/1911-series-handguns/1911-garrison-handguns/1911-garrison-9mm-handgun/",
      publisher: "Springfield Armory",
      kind: "manufacturer",
      title: "1911 Garrison 9mm Handgun (PX9419)",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "springfield-armory-prodigy-5-9mm",
    overallLengthIn: 8.5,
    barrelLengthIn: 5,
    heightIn: 5.5,
    weightOz: 33,
    conditions:
      "Page does not say whether the weight includes a magazine. Matched to the 5-inch AOS 9mm page.",
    asStated:
      'Barrel 5" Forged Stainless Steel; Weight 33 oz; Length 8.5"; Height 5.5"',
    source: {
      url: "https://www.springfield-armory.com/1911-ds-series-handguns/1911-ds-prodigy-handguns/1911-ds-prodigy-aos-9mm-handgun/",
      publisher: "Springfield Armory",
      kind: "manufacturer",
      title: "1911 DS Prodigy AOS 9mm Handgun (PH9119AOS)",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "springfield-armory-prodigy-4-25-9mm",
    overallLengthIn: 7.8,
    barrelLengthIn: 4.25,
    heightIn: 5.5,
    weightOz: 32.5,
    conditions:
      "Page does not say whether the weight includes a magazine. Matched to the 4.25-inch AOS 9mm page.",
    asStated:
      'Barrel 4.25" Forged Stainless Steel; Weight 32.5 oz; Length 7.8"; Height 5.5"',
    source: {
      url: "https://www.springfield-armory.com/1911-ds-series-handguns/1911-ds-prodigy-handguns/1911-ds-prodigy-4-25-aos-9mm-handgun/",
      publisher: "Springfield Armory",
      kind: "manufacturer",
      title: '1911 DS Prodigy 4.25" AOS 9mm Handgun (PH9117AOS)',
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "springfield-armory-sa-35",
    overallLengthIn: 7.8,
    barrelLengthIn: 4.7,
    heightIn: 4.8,
    weightOz: 31.5,
    conditions:
      "Page does not say whether the weight includes a magazine. Matched to the standard 4.7-inch SA-35 page.",
    asStated:
      'Barrel 4.7" Cold Hammer Forged; Weight 31.5 oz; Length 7.8"; Height 4.8"',
    source: {
      url: "https://www.springfield-armory.com/sa-35-series-handguns/sa-35-handguns/sa-35-9mm-handgun/",
      publisher: "Springfield Armory",
      kind: "manufacturer",
      title: "SA-35 9mm Handgun (HP9201)",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "springfield-saint-victor-556",
    overallLengthIn: 33.25,
    overallLengthMaxIn: 36.75,
    barrelLengthIn: 16,
    weightOz: 108,
    conditions:
      "Overall length range covers the adjustable stock. Page does not say whether the weight includes a magazine.",
    asStated: 'Barrel 16" CMV; Weight 6 lbs 12 oz; Length 33.25" - 36.75"',
    source: {
      url: "https://www.springfield-armory.com/ar-series/saint-victor-ar-15-rifles/saint-victor-556-ar-15-rifle-v2/",
      publisher: "Springfield Armory",
      kind: "manufacturer",
      title: "SAINT Victor 5.56 AR-15 Rifle (STV916556B-V2-B5)",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "springfield-saint-victor-9mm",
    overallLengthIn: 31.75,
    overallLengthMaxIn: 35,
    barrelLengthIn: 16,
    weightOz: 111,
    conditions:
      "Overall length range covers the adjustable stock. Page does not say whether the weight includes a magazine.",
    asStated: 'Barrel 16" CMV; Weight 6 lbs 15 oz; Length 31.75" - 35"',
    source: {
      url: "https://www.springfield-armory.com/ar-series/saint-victor-ar-15-rifles/saint-victor-9mm-carbine/",
      publisher: "Springfield Armory",
      kind: "manufacturer",
      title: "SAINT Victor 9mm Carbine (STV91609B)",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "springfield-model-2020-waypoint-308",
    overallLengthIn: 41.5,
    barrelLengthIn: 20,
    weightOz: 111,
    conditions:
      "Page does not say whether the weight includes a magazine or optic.",
    asStated:
      'Barrel 20" Fluted 416 Stainless Steel; Weight 6 lbs 15 oz; Length 41.5"',
    source: {
      url: "https://www.springfield-armory.com/model-2020-series-rifles/model-2020-waypoint-rifles/model-2020-waypoint-308-rifle-evergreen/",
      publisher: "Springfield Armory",
      kind: "manufacturer",
      title: "Model 2020 Waypoint .308 Rifle (BAW920308G)",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "springfield-model-2020-waypoint-65-creedmoor",
    overallLengthIn: 43.5,
    barrelLengthIn: 22,
    weightOz: 115,
    conditions:
      "Page does not say whether the weight includes a magazine or optic.",
    asStated:
      'Barrel 22" Fluted 416 Stainless Steel; Weight 7 lbs 3 oz; Length 43.5"',
    source: {
      url: "https://www.springfield-armory.com/model-2020-series-rifles/model-2020-waypoint-rifles/model-2020-waypoint-65-creedmoor-rifle-evergreen/",
      publisher: "Springfield Armory",
      kind: "manufacturer",
      title: "Model 2020 Waypoint 6.5 Creedmoor Rifle (BAW92265CMG)",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "springfield-model-2020-waypoint-65-prc",
    overallLengthIn: 45.5,
    barrelLengthIn: 24,
    weightOz: 118,
    conditions:
      "Page does not say whether the weight includes a magazine or optic.",
    asStated:
      'Barrel 24" Fluted 416 Stainless Steel; Weight 7 lbs 6 oz; Length 45.5"',
    source: {
      url: "https://www.springfield-armory.com/model-2020-series-rifles/model-2020-waypoint-rifles/model-2020-waypoint-65-prc-rifle-evergreen/",
      publisher: "Springfield Armory",
      kind: "manufacturer",
      title: "Model 2020 Waypoint 6.5 PRC Rifle (BAW92465PRCG)",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "springfield-model-2020-waypoint-300-win-mag",
    overallLengthIn: 46,
    barrelLengthIn: 24,
    weightOz: 123,
    conditions:
      "Page does not say whether the weight includes a magazine or optic.",
    asStated:
      'Barrel 24" Fluted 416 Stainless Steel; Weight 7 lbs 11 oz; Length 46"',
    source: {
      url: "https://www.springfield-armory.com/model-2020-series-rifles/model-2020-waypoint-rifles/model-2020-waypoint-300-win-mag-rifle-evergreen/",
      publisher: "Springfield Armory",
      kind: "manufacturer",
      title: "Model 2020 Waypoint .300 Win Mag Rifle (BAW924300WMG)",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "springfield-model-2020-waypoint-7mm-prc",
    overallLengthIn: 46,
    barrelLengthIn: 24,
    weightOz: 123,
    conditions:
      "Page does not say whether the weight includes a magazine or optic.",
    asStated:
      'Barrel 24" Fluted 416 Stainless Steel; Weight 7 lbs 11 oz; Length 46"',
    source: {
      url: "https://www.springfield-armory.com/model-2020-series-rifles/model-2020-waypoint-rifles/model-2020-waypoint-7mm-prc-rifle-evergreen/",
      publisher: "Springfield Armory",
      kind: "manufacturer",
      title: "Model 2020 Waypoint 7mm PRC Rifle (BAW9247PRCG)",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "springfield-armory-m1a-standard-issue",
    overallLengthIn: 44.33,
    barrelLengthIn: 22,
    weightOz: 147,
    conditions: "Page does not say whether the weight includes a magazine.",
    asStated:
      'Barrel 22" 6-Groove Carbon Steel; Weight 9 lbs 3 oz; Length 44.33"',
    source: {
      url: "https://www.springfield-armory.com/m1a-series-rifles/m1a-standard-issue-rifles/m1a-standard-issue-308-rifle/",
      publisher: "Springfield Armory",
      kind: "manufacturer",
      title: "M1A Standard Issue .308 Rifle (MA9102)",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "springfield-armory-m1a-loaded",
    overallLengthIn: 44.33,
    barrelLengthIn: 22,
    weightOz: 152,
    conditions: "Page does not say whether the weight includes a magazine.",
    asStated:
      'Barrel 22" NM Medium Weight, 6-Groove Carbon Steel; Weight 9 lbs 8 oz; Length 44.33"',
    source: {
      url: "https://www.springfield-armory.com/m1a-series-rifles/m1a-loaded-rifles/m1a-loaded-308-rifle/",
      publisher: "Springfield Armory",
      kind: "manufacturer",
      title: "M1A Loaded .308 Rifle (MA9222)",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "springfield-armory-m1a-socom-16",
    overallLengthIn: 37.25,
    barrelLengthIn: 16.25,
    weightOz: 136,
    conditions: "Page does not say whether the weight includes a magazine.",
    asStated:
      'Barrel 16.25" 6-Groove Carbon Steel; Weight 8 lbs 8 oz; Length 37.25"',
    source: {
      url: "https://www.springfield-armory.com/m1a-series-rifles/m1a-socom-16-rifles/m1a-socom-16-308-rifle/",
      publisher: "Springfield Armory",
      kind: "manufacturer",
      title: "M1A SOCOM 16 .308 Rifle (AA9626)",
      retrievedAt: "2026-11-23",
    },
  },
];
