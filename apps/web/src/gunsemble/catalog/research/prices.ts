import type { z } from "zod";
import type { MakerPrice } from "../../contracts";

/**
 * The maker's own listed price for a part, read from the maker's product page
 * on 2026-11-23. Only the regular listed price for that exact item is
 * recorded: where a sale was running, the regular price; where variants at
 * different prices could not be told apart from the catalog's name, nothing.
 * A part with no entry here (and no MSRP in its research record) keeps its
 * placeholder price, which the interface labels SAMPLE.
 *
 * Makers that refused automated reading (Geissele, SilencerCo, Strike
 * Industries, ZEV) have no entries. See the README for the counts.
 */
export const MAKER_PRICES: z.input<typeof MakerPrice>[] = [
  // Faxon Firearms
  {
    id: "px-bbl-faxon-g19-duty-threaded",
    msrpUsd: 99.0,
    asStated: "$99.00",
    variant:
      "SKU GA910N19NGQ-T, Duty Series threaded barrel for G19/G45/G19X Gen 2-6, 9mm",
    source: {
      url: "https://faxonfirearms.com/GA910N19NGQ-T",
      publisher: "Faxon Firearms",
      kind: "manufacturer",
      title: "Glock 19 Threaded Barrel, G45 & G19X, Duty | Faxon",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "px-bbl-faxon-g19-match-threaded-nitride",
    msrpUsd: 125.0,
    asStated: "$125.00",
    variant:
      "SKU GB910N19LGQ-T, Match Series Flame Fluted threaded barrel for G19/G45/G19X, nitride (the category page lists it as 'Flame Fluted, Black nitride')",
    source: {
      url: "https://faxonfirearms.com/GB910N19LGQ-T",
      publisher: "Faxon Firearms",
      kind: "manufacturer",
      title: "Threaded Glock 19 Barrel, Flame Fluted | Faxon",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "px-bbl-faxon-g19-match-threaded-tin",
    msrpUsd: 130.0,
    asStated: "$130.00",
    variant:
      "SKU GB910N19LGQ-T-TiN, Match Series Flame Fluted threaded barrel for G19/G45/G19X in TiN PVD",
    source: {
      url: "https://faxonfirearms.com/GB910N19LGQ-T-TiN",
      publisher: "Faxon Firearms",
      kind: "manufacturer",
      title: "Threaded Glock 19 Barrel, Flame Fluted, TiN | Faxon",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "px-bbl-faxon-g34-duty-threaded",
    msrpUsd: 104.0,
    asStated: "$104.00",
    variant:
      "SKU GA910N34NGQ-T, Duty Series threaded barrel for Glock 34 Gen 2-4, 9mm",
    source: {
      url: "https://faxonfirearms.com/GA910N34NGQ-T",
      publisher: "Faxon Firearms",
      kind: "manufacturer",
      title: "Threaded Glock 34 Gen 2-4 Barrel, Duty Series | Faxon",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "px-bbl-faxon-g34-match-threaded-nitride",
    msrpUsd: 131.0,
    asStated: "$131.00",
    variant:
      "SKU GB910N34LGQ-T, Match Series Flame Fluted threaded barrel for G34 Gen 2-4, 9mm",
    note: "Product page meta description states nitride; page title does not name a finish.",
    source: {
      url: "https://faxonfirearms.com/GB910N34LGQ-T",
      publisher: "Faxon Firearms",
      kind: "manufacturer",
      title: "Threaded Glock 34 Gen 2-4 Barrel, Flame Fluted | Faxon",
      retrievedAt: "2026-11-23",
    },
  },
  // Hogue
  {
    id: "af-gr-hogue",
    msrpUsd: 29.95,
    asStated: "$29.95",
    variant:
      "OverMolded Rubber Grip - Black, AR-15/M16 style rifles, SKU 15000",
    note: "Black version taken; Hogue also lists other colours and a beavertail version as separate pages.",
    source: {
      url: "https://www.hogueinc.com/overmolded-rubber-grip-black-ar-15-m16",
      publisher: "Hogue",
      kind: "manufacturer",
      title: "OverMolded® Rubber Grip - Black | AR-15 / M16 style rifles",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "kx-sa-hogue-mak2",
    msrpUsd: 99.99,
    asStated: "$99.99",
    variant:
      "MAK2 Folding Stock Adapter (Includes Buffer Tube) - Black, SKU 74510",
    source: {
      url: "https://www.hogueinc.com/mak2-folding-stock-adapter-black-ak-47-ak-74-to-ar15-m16-imi-defense",
      publisher: "Hogue",
      kind: "manufacturer",
      title: "MAK2 Folding Stock Adapter (Includes Buffer Tube) - Black",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "m19-gr-piranha",
    msrpUsd: 49.95,
    asStated: "$49.95",
    variant: "1911 Govt. Model: Piranha G10 Grip - Solid Black, SKU 45139",
    note: "Only the Government-model solid black Piranha G10 page was found; other colours may exist.",
    source: {
      url: "https://www.hogueinc.com/1911-govt-model-piranha-grip-solid-black-g10",
      publisher: "Hogue",
      kind: "manufacturer",
      title: "1911 Govt. Model: Piranha G10 Grip - Solid Black",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "px-bp-hogue-g19-overmolded",
    msrpUsd: 18.95,
    asStated: "$18.95",
    variant:
      "OverMolded Rubber Grip Extension Base Pad - Black, converts Glock 19 10/15-round magazines to fit Glock 26, SKU 18610",
    source: {
      url: "https://www.hogueinc.com/overmolded-rubber-grip-extension-base-pad-black-convert-10-15-round-magazines-for-glock-19-to-fit-glock-26",
      publisher: "Hogue",
      kind: "manufacturer",
      title: "OverMolded® Rubber Grip Extension Base Pad - Black",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "sg-fe-hogue",
    msrpUsd: 34.95,
    asStated: "$34.95",
    variant:
      "OverMolded Shotgun Forend - Black, Mossberg 500 (12 gauge), SKU 05001",
    source: {
      url: "https://www.hogueinc.com/mossberg-500-12-gauge-overmolded-forend",
      publisher: "Hogue",
      kind: "manufacturer",
      title:
        "OverMolded Shotgun Forend - Black | Fits: Mossberg 500 (12 Gauge)",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "vx-gr-hogue-bantam",
    msrpUsd: 29.95,
    asStated: "$29.95",
    variant:
      "OverMolded Rubber Bantam, K/L-frame revolvers, round butt, Black, SKU 62000",
    source: {
      url: "https://www.hogueinc.com/overmolded-rubber-bantam-grip-black-s-w-k-l-frame-revolvers-round-butt",
      publisher: "Hogue",
      kind: "manufacturer",
      title:
        "OverMolded® Rubber Bantam® | K/L-Frame Revolvers (Round Butt; Round Butt; Black",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "vx-gr-hogue-sq",
    msrpUsd: 34.95,
    asStated: "$34.95",
    variant:
      "OverMolded Rubber Full Size Monogrip, K/L-frame revolvers, square butt, Black, SKU 10000",
    source: {
      url: "https://www.hogueinc.com/overmolded-rubber-full-size-monogrip-black-s-w-k-l-frame-revolvers-square-butt",
      publisher: "Hogue",
      kind: "manufacturer",
      title:
        "OverMolded® Rubber Full Size | K/L-Frame Revolvers (Square Butt; Square Butt; Black",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "vx-gr-hogue-tamer",
    msrpUsd: 39.95,
    asStated: "$39.95",
    variant:
      "OverMolded Rubber Tamer Conversion Monogrip - Black, S&W K/L/N/X/Z frame round butt, SKU 19022",
    source: {
      url: "https://www.hogueinc.com/overmolded-rubber-tamer-conversion-monogrip-black-s-w-k-l-n-x-z-frame-revolvers-round-butt",
      publisher: "Hogue",
      kind: "manufacturer",
      title: "OverMolded® Rubber Tamer™ Conversion Monogrip® - Black",
      retrievedAt: "2026-11-23",
    },
  },
  // Holosun
  {
    id: "mg-hm3x",
    msrpUsd: 235.28,
    asStated: "$235.28",
    variant: "SKU HM3X",
    source: {
      url: "https://www.holosun.com/products/hm3x",
      publisher: "Holosun",
      kind: "manufacturer",
      title: "Holosun HM3X 3X Magnifier QD Flip Mount",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "op-510c",
    msrpUsd: 364.69,
    asStated: "$364.69",
    variant: "SKU HS510C",
    source: {
      url: "https://www.holosun.com/products/hs510c",
      publisher: "Holosun",
      kind: "manufacturer",
      title: "Holosun HS510C Open Reflex MRS Solar QD Mount",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "po-507c",
    msrpUsd: 364.69,
    asStated: "$364.69",
    variant: "SKU HS507C-X2-RD",
    source: {
      url: "https://www.holosun.com/products/hs507c-x2",
      publisher: "Holosun",
      kind: "manufacturer",
      title: "Holosun HS507C-X2 Red Dot MRS Solar RMR Footprint",
      retrievedAt: "2026-11-23",
    },
  },
  // MDT
  {
    id: "bx-mdt-acc-elite-sa",
    msrpUsd: 1599.99,
    asStated: "$1,599.99",
    variant:
      "ACC Elite Chassis System, variant Remington 700 SA (SKUs 106557-BLK/-FDE/-TBL, all same price)",
    note: "Black, FDE and Titanium Blue are the same price. Long-action variants are $1,699.99.",
    source: {
      url: "https://mdttac.com/products/acc-elite-chassis-system",
      publisher: "MDT",
      kind: "manufacturer",
      title: "ACC Elite Chassis System | MDT – MDT USA",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "bx-mdt-xrs-sa",
    msrpUsd: 599.99,
    asStated: "$599.99",
    variant:
      "XRS Chassis System, variant Remington 700 SA (SKUs 104691-BLK/-FDE)",
    note: "Long-action variants are $699.99.",
    source: {
      url: "https://mdttac.com/products/xrs-chassis-system",
      publisher: "MDT",
      kind: "manufacturer",
      title: "XRS Chassis System | MDT – MDT USA",
      retrievedAt: "2026-11-23",
    },
  },
  // Magpul
  {
    id: "af-ep-asap",
    msrpUsd: 35.95,
    asStated: "$35.95",
    variant:
      "ASAP® - Ambidextrous Sling Attachment Point, SKU MAG500; all listed colours same price",
    source: {
      url: "https://magpul.com/asap-ambidextrous-sling-attachment-point.html",
      publisher: "Magpul",
      kind: "manufacturer",
      title: "Magpul ASAP® - Ambidextrous Sling Attachment Point, Model MAG500",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "af-ep-asap-qd",
    msrpUsd: 29.95,
    asStated: "$29.95",
    variant:
      "ASAP® QD - Ambidextrous Sling Attachment Point QD, SKU MAG529; all listed colours same price",
    source: {
      url: "https://magpul.com/asap-qd-ambidextrous-sling-attachment-point.html",
      publisher: "Magpul",
      kind: "manufacturer",
      title:
        "Magpul ASAP® QD - Ambidextrous Sling Attachment Point QD, Model MAG529",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "af-hg-moe-carbine",
    msrpUsd: 36.95,
    asStated: "$36.95",
    variant:
      "MOE® M-LOK® Hand Guard, Carbine-Length – AR15/M4, SKU MAG424; all listed colours same price",
    source: {
      url: "https://magpul.com/moem-lokhandguard-carbine-length-ar15-m4.html",
      publisher: "Magpul",
      kind: "manufacturer",
      title: "MOE® M-LOK® Hand Guard, Carbine-Length – AR15/M4, Model MAG424",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "af-hg-moe-mid",
    msrpUsd: 36.95,
    asStated: "$36.95",
    variant:
      "MOE® M-LOK® Hand Guard, Mid-Length – AR15/M4, SKU MAG426; all listed colours same price",
    source: {
      url: "https://magpul.com/moem-lokhandguard-mid-length-ar15-m4.html",
      publisher: "Magpul",
      kind: "manufacturer",
      title: "MOE® M-LOK® Hand Guard, Mid-Length – AR15/M4, Model MAG426",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "af-rc-magpul-t1",
    msrpUsd: 16.95,
    asStated: "$16.95",
    variant:
      "M-LOK® Rail Covers, Type 1, SKU MAG602; all listed colours same price",
    source: {
      url: "https://magpul.com/m-lok-rail-covers-type1.html",
      publisher: "Magpul",
      kind: "manufacturer",
      title: "M-LOK® Rail Covers, Type 1; Model MAG602",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "af-rc-magpul-t2",
    msrpUsd: 15.95,
    asStated: "$15.95",
    variant:
      "M-LOK® Rail Covers, Type 2, SKU MAG603; all listed colours same price",
    source: {
      url: "https://magpul.com/m-lok-rail-covers-type2.html",
      publisher: "Magpul",
      kind: "manufacturer",
      title: "M-LOK® Rail Covers, Type 2; Model MAG603",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "af-sl-ms1-padded",
    msrpUsd: 79.95,
    asStated: "$79.95",
    variant: "MS1® Padded Sling, SKU MAG545; all listed colours same price",
    source: {
      url: "https://magpul.com/ms1-padded-sling.html",
      publisher: "Magpul",
      kind: "manufacturer",
      title: "MS1® Padded Sling, Model MAG545",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "ak-gr-k2",
    msrpUsd: 21.95,
    asStated: "$21.95",
    variant:
      "MOE-K2® AK Grip – AK47/AK74, SKU MAG683; all listed colours same price",
    source: {
      url: "https://magpul.com/moek2akgrip-ak47-ak74.html",
      publisher: "Magpul",
      kind: "manufacturer",
      title: "MOE-K2® AK Grip – AK47/AK74, Model MAG683",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "ak-gr-moe",
    msrpUsd: 21.95,
    asStated: "$21.95",
    variant:
      "MOE® AK Grip – AK47/AK74, SKU MAG523; all listed colours same price",
    source: {
      url: "https://magpul.com/moeakgrip-ak-47-ak-74.html",
      publisher: "Magpul",
      kind: "manufacturer",
      title: "MOE® AK Grip – AK47/AK74, Model MAG523",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "ak-gr-moeplus",
    msrpUsd: 24.95,
    asStated: "$24.95",
    variant:
      "MOE® AK+ Grip – AK47/AK74, SKU MAG537; all listed colours same price",
    source: {
      url: "https://magpul.com/moeak-plus-grip-ak-47-ak-74.html",
      publisher: "Magpul",
      kind: "manufacturer",
      title: "Magpul MOE AK+ Grip: Enhance AK Performance",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "ak-hg-moe",
    msrpUsd: 39.95,
    asStated: "$39.95",
    variant:
      "MOE® AK Hand Guard – AK47/AK74, SKU MAG619; all listed colours same price",
    source: {
      url: "https://magpul.com/moeakhandguard-ak47-ak74.html",
      publisher: "Magpul",
      kind: "manufacturer",
      title: "MOE® AK Hand Guard – AK47/AK74, Model MAG619",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "ak-mag-pmag30",
    msrpUsd: 15.95,
    asStated: "$15.95",
    variant: "PMAG® 30 AK/AKM MOE®, SKU MAG572; all listed colours same price",
    source: {
      url: "https://magpul.com/pmag-30-ak-akm-moe.html",
      publisher: "Magpul",
      kind: "manufacturer",
      title: "PMAG® 30 AK/AKM MOE®, Model MAG572",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "ak-sl-ms1",
    msrpUsd: 42.95,
    asStated: "$42.95",
    variant: "MS1® Sling, SKU MAG513; all listed colours same price",
    source: {
      url: "https://magpul.com/ms1-sling.html",
      publisher: "Magpul",
      kind: "manufacturer",
      title: "MS1® Sling, Model MAG513",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "ak-st-moe",
    msrpUsd: 69.95,
    asStated: "$69.95",
    variant: "MOE® AK Stock, SKU MAG616; all listed colours same price",
    source: {
      url: "https://magpul.com/moeakstock-ak47-ak74.html",
      publisher: "Magpul",
      kind: "manufacturer",
      title: "MOE® AK Stock, Model MAG616",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "ak-st-zhukov",
    msrpUsd: 109.95,
    asStated: "$109.95",
    variant: "ZHUKOV-S® Stock, SKU MAG585; all listed colours same price",
    note: "Zhukov-S stock for standard AK pattern (MAG585); a Yugo-pattern version is a separate product.",
    source: {
      url: "https://magpul.com/zhukov-sfoldingstock-ak47-ak74.html",
      publisher: "Magpul",
      kind: "manufacturer",
      title: "ZHUKOV-S® Stock, Model MAG585",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "ax-gr-magpul-miad-gen1-1",
    msrpUsd: 39.95,
    asStated: "$39.95",
    variant:
      "MIAD® GEN 1.1 Grip Kit – TYPE 2, SKU MAG521; all listed colours same price",
    note: "Matched to the Type 2 kit, the page the catalog cites; a Type 1 kit page also exists and was not read.",
    source: {
      url: "https://magpul.com/miadgen1-1gripkit-type2.html",
      publisher: "Magpul",
      kind: "manufacturer",
      title: "MIAD® GEN 1.1 Grip Kit – TYPE 2, Model MAG521",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "ax-gr-magpul-moe-k",
    msrpUsd: 20.95,
    asStated: "$20.95",
    variant: "MOE-K® Grip – AR15/M4, SKU MAG438; all listed colours same price",
    source: {
      url: "https://magpul.com/moe-k-grip-ar15-m4.html",
      publisher: "Magpul",
      kind: "manufacturer",
      title: "MOE-K Grip – AR15/M4",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "ax-st-magpul-acs",
    msrpUsd: 94.95,
    asStated: "$94.95",
    variant:
      "ACS® Carbine Stock – Mil-Spec, SKU MAG370; all listed colours same price",
    source: {
      url: "https://magpul.com/acs-carbine-stock-mil-spec.html",
      publisher: "Magpul",
      kind: "manufacturer",
      title: "Magpul ACS® Carbine Stock – Mil-Spec, Model MAG370",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "ax-st-magpul-acs-l",
    msrpUsd: 89.95,
    asStated: "$89.95",
    variant:
      "ACS-L™ Carbine Stock – Mil-Spec, SKU MAG378; all listed colours same price",
    source: {
      url: "https://magpul.com/acs-l-carbine-stock-mil-spec.html",
      publisher: "Magpul",
      kind: "manufacturer",
      title: "Magpul ACS-L™ Carbine Stock – Mil-Spec, Model MAG378",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "ax-st-magpul-str",
    msrpUsd: 94.95,
    asStated: "$94.95",
    variant:
      "STR® Carbine Stock – Mil-Spec, SKU MAG470; all listed colours same price",
    source: {
      url: "https://magpul.com/str-carbine-stock-mil-spec.html",
      publisher: "Magpul",
      kind: "manufacturer",
      title: "STR® Carbine Stock – Mil-Spec, Model MAG470",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "ax-st-magpul-ubr-gen2",
    msrpUsd: 219.95,
    asStated: "$219.95",
    variant:
      "UBR® GEN2 Collapsible Stock, SKU MAG482; all listed colours same price",
    source: {
      url: "https://magpul.com/ubr-gen2-collapsible-stock.html",
      publisher: "Magpul",
      kind: "manufacturer",
      title: "Magpul UBR GEN2 Collapsible Stock",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "ba-mag-aics10",
    msrpUsd: 39.95,
    asStated: "$39.95",
    variant:
      "PMAG® 10 7.62 AC – AICS Short Action, SKU MAG579; all listed colours same price",
    note: "Magpul lists a 7.62 AC and a 5.56 AC 10-round AICS short action magazine, both $39.95; price is the same either way.",
    source: {
      url: "https://magpul.com/pmag-10-762-ac-aics.html",
      publisher: "Magpul",
      kind: "manufacturer",
      title: "PMAG 10 7.62 AC – AICS Short Action",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "ba-mag-aics5",
    msrpUsd: 34.95,
    asStated: "$34.95",
    variant:
      "PMAG® 5 7.62 AC – AICS Short Action, SKU MAG549; all listed colours same price",
    note: "Only the 7.62 AC 5-round version was found on the maker site; the catalog name does not give a cartridge.",
    source: {
      url: "https://magpul.com/pmag-5-762-ac-aics.html",
      publisher: "Magpul",
      kind: "manufacturer",
      title: "PMAG 5 7.62 AC – AICS Short Action",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "ba-sl-rls",
    msrpUsd: 32.95,
    asStated: "$32.95",
    variant: "RLS Sling, SKU MAG1004; all listed colours same price",
    source: {
      url: "https://magpul.com/rls-sling.html",
      publisher: "Magpul",
      kind: "manufacturer",
      title: "RLS Sling, Model MAG1004",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "ba-st-hunter",
    msrpUsd: 269.95,
    asStated: "$269.95",
    variant:
      "Hunter 700 Stock – Remington® 700 Short Action, SKU MAG495; all listed colours same price",
    source: {
      url: "https://magpul.com/hunter-700-stock-remington-700-short-action.html",
      publisher: "Magpul",
      kind: "manufacturer",
      title: "Hunter 700 Stock – Remington® 700 Short Action, Model MAG495",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "bu-mag-p10",
    msrpUsd: 15.95,
    asStated: "$15.95",
    variant:
      "PMAG® 10 AR/M4 GEN M3™, SKU MAG559; all listed colours same price",
    source: {
      url: "https://magpul.com/pmag-10-ar-m4-gen-m3.html",
      publisher: "Magpul",
      kind: "manufacturer",
      title: "Magpul® PMAG® 10 AR/M4 GEN M3™, Model MAG559",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "bu-mag-p20",
    msrpUsd: 15.95,
    asStated: "$15.95",
    variant:
      "PMAG® 20 AR/M4 GEN M3™, SKU MAG560; all listed colours same price",
    source: {
      url: "https://magpul.com/pmag-20-ar-m4-gen-m3.html",
      publisher: "Magpul",
      kind: "manufacturer",
      title: "Magpul® PMAG® 20 AR/M4 GEN M3™, Model MAG560",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "bu-mag-p30",
    msrpUsd: 15.95,
    asStated: "$15.95",
    variant:
      "PMAG® 30 AR/M4 GEN M3™, SKU MAG557; all listed colours same price",
    source: {
      url: "https://magpul.com/pmag-30-ar-m4-gen-m3.html",
      publisher: "Magpul",
      kind: "manufacturer",
      title: "PMAG 30 AR/M4 GEN M3",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "bu-mag-p30w",
    msrpUsd: 18.95,
    asStated: "$18.95",
    variant:
      "PMAG® 30 AR/M4 GEN M3™ Window, SKU MAG556; all listed colours same price",
    source: {
      url: "https://magpul.com/pmag-30-ar-m4-gen-m3-window.html",
      publisher: "Magpul",
      kind: "manufacturer",
      title: "Magpul PMAG 30 AR/M4 GEN M3 Window",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "bu-mag-p40",
    msrpUsd: 23.95,
    asStated: "$23.95",
    variant:
      "PMAG® 40 AR/M4 GEN M3™, SKU MAG233; all listed colours same price",
    source: {
      url: "https://magpul.com/pmag-40-ar-m4-gen-m3.html",
      publisher: "Magpul",
      kind: "manufacturer",
      title: "PMAG 40 AR/M4 GEN M3",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "cx-mag-d50-gl9",
    msrpUsd: 134.95,
    asStated: "$134.95",
    variant:
      "PMAG D-50® GL9® – PCC, SKU MAG1137; all listed colours same price",
    source: {
      url: "https://magpul.com/pmag-d-50-gl9-pcc.html",
      publisher: "Magpul",
      kind: "manufacturer",
      title: "Magpul PMAG D-50 GL9 – PCC",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "cx-mag-pmag27-gl9",
    msrpUsd: 19.95,
    asStated: "$19.95",
    variant:
      "PMAG® 27 GL9® – GLOCK®, SKU MAG662; all listed colours same price",
    source: {
      url: "https://magpul.com/pmag-27-gl9-glock.html",
      publisher: "Magpul",
      kind: "manufacturer",
      title: "Magpul PMAG 27 GL9 – GLOCK",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "fg-afg",
    msrpUsd: 34.95,
    asStated: "$34.95",
    variant:
      "AFG-2® - Angled Fore Grip, SKU MAG414; all listed colours same price",
    source: {
      url: "https://magpul.com/afg-2-angled-fore-grip.html",
      publisher: "Magpul",
      kind: "manufacturer",
      title: "Magpul AFG-2 - Angled Fore Grip",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "fg-stop",
    msrpUsd: 24.95,
    asStated: "$24.95",
    variant: "M-LOK® Hand Stop Kit, SKU MAG608; all listed colours same price",
    note: "Matched to the M-LOK Hand Stop Kit (MAG608), the page the catalog already cites; Magpul also sells a differently priced XTM Hand Stop Kit.",
    source: {
      url: "https://magpul.com/m-lok-handstop-kit.html",
      publisher: "Magpul",
      kind: "manufacturer",
      title: "M-LOK® Hand Stop Kit, Model MAG608",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "gr-moe",
    msrpUsd: 21.95,
    asStated: "$21.95",
    variant: "MOE® Grip – AR15/M4, SKU MAG415; all listed colours same price",
    source: {
      url: "https://magpul.com/moe-grip-ar15-m4.html",
      publisher: "Magpul",
      kind: "manufacturer",
      title: "Magpul MOE Grip: Optimize Your AR15/M4",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "mag-pmag10",
    msrpUsd: 15.95,
    asStated: "$15.95",
    variant:
      "PMAG® 10 AR/M4 GEN M3™, SKU MAG559; all listed colours same price",
    source: {
      url: "https://magpul.com/pmag-10-ar-m4-gen-m3.html",
      publisher: "Magpul",
      kind: "manufacturer",
      title: "Magpul® PMAG® 10 AR/M4 GEN M3™, Model MAG559",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "mag-pmag20",
    msrpUsd: 15.95,
    asStated: "$15.95",
    variant:
      "PMAG® 20 AR/M4 GEN M3™, SKU MAG560; all listed colours same price",
    source: {
      url: "https://magpul.com/pmag-20-ar-m4-gen-m3.html",
      publisher: "Magpul",
      kind: "manufacturer",
      title: "Magpul® PMAG® 20 AR/M4 GEN M3™, Model MAG560",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "mag-pmag30",
    msrpUsd: 15.95,
    asStated: "$15.95",
    variant:
      "PMAG® 30 AR/M4 GEN M3™, SKU MAG557; all listed colours same price",
    source: {
      url: "https://magpul.com/pmag-30-ar-m4-gen-m3.html",
      publisher: "Magpul",
      kind: "manufacturer",
      title: "PMAG 30 AR/M4 GEN M3",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "mag-pmag40",
    msrpUsd: 23.95,
    asStated: "$23.95",
    variant:
      "PMAG® 40 AR/M4 GEN M3™, SKU MAG233; all listed colours same price",
    source: {
      url: "https://magpul.com/pmag-40-ar-m4-gen-m3.html",
      publisher: "Magpul",
      kind: "manufacturer",
      title: "PMAG 40 AR/M4 GEN M3",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "pc-mag-21",
    msrpUsd: 19.95,
    asStated: "$19.95",
    variant:
      "PMAG® 21 GL9® – GLOCK®, SKU MAG661; all listed colours same price",
    source: {
      url: "https://magpul.com/pmag21gl9-9x19-glock.html",
      publisher: "Magpul",
      kind: "manufacturer",
      title: "PMAG® 21 GL9® – GLOCK®, Model MAG661",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "pc-sl-ms4",
    msrpUsd: 79.95,
    asStated: "$79.95",
    variant:
      "MS4® Dual QD Sling GEN2, SKU MAG518; all listed colours same price",
    source: {
      url: "https://magpul.com/ms4-dual-qd-sling-gen-2.html",
      publisher: "Magpul",
      kind: "manufacturer",
      title: "MS4® Dual QD Sling GEN2, Model MAG518",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "px-mag-magpul-gl9-10",
    msrpUsd: 14.95,
    asStated: "$14.95",
    variant:
      "PMAG® 10 GL9® – GLOCK® G17, SKU MAG801; all listed colours same price",
    note: "Page for Glock G17 fit, the one the catalog cites; a G19 10-round page also exists.",
    source: {
      url: "https://magpul.com/pmag-10-gl9-glock-g17.html",
      publisher: "Magpul",
      kind: "manufacturer",
      title: "Magpul PMAG 10 GL9 – GLOCK G17",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "px-mag-magpul-gl9-15",
    msrpUsd: 14.95,
    asStated: "$14.95",
    variant:
      "PMAG® 15 GL9® – GLOCK® G19, SKU MAG550; all listed colours same price",
    source: {
      url: "https://magpul.com/pmag-15-gl9-glock-g19.html",
      publisher: "Magpul",
      kind: "manufacturer",
      title: "PMAG 15 GL9 – GLOCK G19",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "px-mag-magpul-gl9-17",
    msrpUsd: 14.95,
    asStated: "$14.95",
    variant:
      "PMAG® 17 GL9® – GLOCK® G17, SKU MAG546; all listed colours same price",
    source: {
      url: "https://magpul.com/pmag-17-gl9-glock-17.html",
      publisher: "Magpul",
      kind: "manufacturer",
      title: "Magpul PMAG 17 GL9 – GLOCK G17",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "px-mag-magpul-gl9-21",
    msrpUsd: 19.95,
    asStated: "$19.95",
    variant:
      "PMAG® 21 GL9® – GLOCK®, SKU MAG661; all listed colours same price",
    source: {
      url: "https://magpul.com/pmag21gl9-9x19-glock.html",
      publisher: "Magpul",
      kind: "manufacturer",
      title: "PMAG® 21 GL9® – GLOCK®, Model MAG661",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "px-mag-magpul-gl9-27",
    msrpUsd: 19.95,
    asStated: "$19.95",
    variant:
      "PMAG® 27 GL9® – GLOCK®, SKU MAG662; all listed colours same price",
    source: {
      url: "https://magpul.com/pmag-27-gl9-glock.html",
      publisher: "Magpul",
      kind: "manufacturer",
      title: "Magpul PMAG 27 GL9 – GLOCK",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "rf-sl-ms1",
    msrpUsd: 79.95,
    asStated: "$79.95",
    variant: "MS1® Padded Sling, SKU MAG545; all listed colours same price",
    source: {
      url: "https://magpul.com/ms1-padded-sling.html",
      publisher: "Magpul",
      kind: "manufacturer",
      title: "MS1® Padded Sling, Model MAG545",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "rf-st-hunterx22",
    msrpUsd: 144.95,
    asStated: "$144.95",
    variant:
      "Hunter X-22 Stock – Ruger® 10/22®, SKU MAG548; all listed colours same price",
    note: "Matched to the Hunter X-22 Stock for the standard Ruger 10/22 (MAG548); the Takedown version is a separate product.",
    source: {
      url: "https://magpul.com/hunterx-22stock-ruger10-22.html",
      publisher: "Magpul",
      kind: "manufacturer",
      title: "Hunter X-22 Stock – Ruger® 10/22®, Model MAG548",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "rx-magpul-x22-backpacker",
    msrpUsd: 114.95,
    asStated: "$114.95",
    variant:
      "X-22 Backpacker Stock – Ruger® 10/22 Takedown®, SKU MAG808; all listed colours same price",
    source: {
      url: "https://magpul.com/firearms-accessories/x-22-backpacker-stock-ruger-10-22-takedown.html",
      publisher: "Magpul",
      kind: "manufacturer",
      title: "X-22 Backpacker Stock – Ruger® 10/22 Takedown®, Model MAG808",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "sg-fe-moe",
    msrpUsd: 29.95,
    asStated: "$29.95",
    variant:
      "MOE® M-LOK® Forend – Mossberg® 590/590A1, SKU MAG494; all listed colours same price",
    source: {
      url: "https://magpul.com/moem-lokforend-mossberg590-590a1.html",
      publisher: "Magpul",
      kind: "manufacturer",
      title: "MOE® M-LOK® Forend – Mossberg® 590/590A1, Model MAG494",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "sg-sl-ms1",
    msrpUsd: 42.95,
    asStated: "$42.95",
    variant: "MS1® Sling, SKU MAG513; all listed colours same price",
    source: {
      url: "https://magpul.com/ms1-sling.html",
      publisher: "Magpul",
      kind: "manufacturer",
      title: "MS1® Sling, Model MAG513",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "sg-st-sga",
    msrpUsd: 124.95,
    asStated: "$124.95",
    variant:
      "SGA® Stock – Mossberg® 500/590/590A1, SKU MAG490; all listed colours same price",
    source: {
      url: "https://magpul.com/sgastock-mossberg500-590-590a1.html",
      publisher: "Magpul",
      kind: "manufacturer",
      title: "SGA® Stock – Mossberg® 500/590/590A1, Model MAG490",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "st-ctr",
    msrpUsd: 69.95,
    asStated: "$69.95",
    variant:
      "CTR® Carbine Stock – Mil-Spec, SKU MAG310; all listed colours same price",
    source: {
      url: "https://magpul.com/ctr-carbine-stock-mil-spec.html",
      publisher: "Magpul",
      kind: "manufacturer",
      title: "Magpul CTR® Carbine Stock – Mil-Spec, Model MAG310",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "st-prs",
    msrpUsd: 259.95,
    asStated: "$259.95",
    variant:
      "PRS® GEN3 Precision-Adjustable Stock, SKU MAG672; all listed colours same price",
    source: {
      url: "https://magpul.com/prs-gen3-precision-adjustable-stock.html",
      publisher: "Magpul",
      kind: "manufacturer",
      title: "PRS® GEN3 Precision-Adjustable Stock, Model MAG672",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "sx-magpul-moe-forend-870",
    msrpUsd: 29.95,
    asStated: "$29.95",
    variant:
      "MOE® M-LOK® Forend – Remington® 870, SKU MAG496; all listed colours same price",
    source: {
      url: "https://magpul.com/moe-m-lok-forend-remington-870.html",
      publisher: "Magpul",
      kind: "manufacturer",
      title: "MOE® M-LOK® Forend – Remington® 870, Model MAG496",
      retrievedAt: "2026-11-23",
    },
  },
  // Midwest Industries
  {
    id: "kx-mz-mi-ak12",
    msrpUsd: 54.95,
    asStated: "$54.95",
    variant: "SKU AK12MUZZLEBR, AK12 Muzzle Brake, thread option M14X1LH",
    note: "Page shows one price with no range across thread options (M14X1LH, M24X1.5RH, 1/2X28).",
    source: {
      url: "https://midwestindustriesinc.com/ak12-muzzle-brake/",
      publisher: "Midwest Industries",
      kind: "manufacturer",
      title: "Upgrade your Rifle with an AK12 Muzzle Brake",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "lv-fe-mi",
    msrpUsd: 188.95,
    asStated: "$188.95",
    variant: "SKU MI-MARMR, Marlin M-LOK Handguard (fits 1895/1894)",
    note: "Page lists a single price, no range.",
    source: {
      url: "https://midwestindustriesinc.com/marlin-m-lok-handguard/",
      publisher: "Midwest Industries",
      kind: "manufacturer",
      title: "Upgrade your Rifle with the Marlin M-LOK Handguard",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "lx-midwest-1895-sight-system",
    msrpUsd: 339.95,
    asStated: "$339.95",
    variant:
      "SKU MARLIN1895EX, Marlin 1895 Extended M-LOK Sight System, Type options 45-70 / 30-30",
    note: "Page shows one price ($339.95) with no range for both calibre types; .30-30 is selectable.",
    source: {
      url: "https://midwestindustriesinc.com/marlin-1895-extended-m-lok-sight-system/",
      publisher: "Midwest Industries",
      kind: "manufacturer",
      title:
        "Upgrade Your Rifle with the Marlin 1895 Extended M-LOK Sight System",
      retrievedAt: "2026-11-23",
    },
  },
  // SureFire
  {
    id: "ax-mz-surefire-warcomp-556",
    msrpUsd: 169,
    asStated: "$169.00",
    variant:
      "WARCOMP Flash Hider, model option .223 Caliber (5.56mm) + 1/2-28 Thread Pitch (SKU WARCOMP-556-1/2-28)",
    note: "SureFire site shows a Black Friday banner (discount applied in cart); the price recorded is the regular listed price on the page. Page shows one price for the 5.56 1/2-28 and .308 5/8-24 options.",
    source: {
      url: "https://www.surefire.com/warcomp-flash-hider/",
      publisher: "SureFire",
      kind: "manufacturer",
      title: "WARCOMP Flash Hider - SureFire",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "bu-mz-can",
    msrpUsd: 1329,
    asStated: "$1,329.00",
    variant: "SOCOM556-RC2 (SKU SOCOM556-RC2-BK)",
    note: "SureFire site shows a Black Friday banner (discount applied in cart); the price recorded is the regular listed price on the page.",
    source: {
      url: "https://www.surefire.com/socom556-rc2/",
      publisher: "SureFire",
      kind: "manufacturer",
      title: "SOCOM556-RC2 - SureFire",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "bu-mz-prong",
    msrpUsd: 169,
    asStated: "$169.00",
    variant:
      "SOCOM 3-Prong Flash Hider (SF3P Flash Hider Suppressor Adapter); single price shown for all model options",
    note: "SureFire site shows a Black Friday banner (discount applied in cart); the price recorded is the regular listed price on the page. Catalog name 'SF3P flash hider' matched to the SF3P product on this page; page shows one price for all options.",
    source: {
      url: "https://www.surefire.com/socom-3-prong-flash-hider/",
      publisher: "SureFire",
      kind: "manufacturer",
      title: "SOCOM 3-Prong Flash Hider - SureFire",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "li-m600",
    msrpUsd: 399,
    asStated: "$399.00",
    variant:
      "M600DF Scout Light WeaponLight, single price on page (JSON-LD offer 399)",
    note: "SureFire site shows a Black Friday banner (discount applied in cart); the price recorded is the regular listed price on the page. Page showed Out of Stock.",
    source: {
      url: "https://www.surefire.com/m600df-scout-light-weaponlight/",
      publisher: "SureFire",
      kind: "manufacturer",
      title: "M600DF Scout Light WeaponLight - SureFire",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "mz-can",
    msrpUsd: 1329,
    asStated: "$1,329.00",
    variant: "SOCOM556-RC2 (SKU SOCOM556-RC2-BK)",
    note: "SureFire site shows a Black Friday banner (discount applied in cart); the price recorded is the regular listed price on the page.",
    source: {
      url: "https://www.surefire.com/socom556-rc2/",
      publisher: "SureFire",
      kind: "manufacturer",
      title: "SOCOM556-RC2 - SureFire",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "mz-prong",
    msrpUsd: 169,
    asStated: "$169.00",
    variant:
      "SOCOM 3-Prong Flash Hider (SF3P Flash Hider Suppressor Adapter); single price shown for the .223/5.56 1/2-28, .223 5/8-24 and .308 5/8-24 model options",
    note: "SureFire site shows a Black Friday banner (discount applied in cart); the price recorded is the regular listed price on the page. Catalog entry does not state a thread pitch; page shows one price for all options.",
    source: {
      url: "https://www.surefire.com/socom-3-prong-flash-hider/",
      publisher: "SureFire",
      kind: "manufacturer",
      title: "SOCOM 3-Prong Flash Hider - SureFire",
      retrievedAt: "2026-11-23",
    },
  },
  // Timney
  {
    id: "bx-timney-hit-700",
    msrpUsd: 249.99,
    asStated: "$249.99",
    variant:
      "Remington 700 HIT Trigger (base price; finish Black/Nickel-Plated, trigger type and handedness are options)",
    note: "Price shown is the page's current price; MSRP/Was fields were empty. Whether options change the price was not checked.",
    source: {
      url: "https://timneytriggers.com/remington-700-hit-trigger/",
      publisher: "Timney",
      kind: "manufacturer",
      title: "Remington 700 HIT Trigger - Timney Triggers",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "px-tr-timney-alpha-gen34",
    msrpUsd: 129.99,
    asStated: "$129.99",
    variant:
      "Alpha Competition Series for Glock Gen 3-4 (base price; trigger shoe option required)",
    note: "Price shown is the page's current price; MSRP/Was fields were empty. Large-frame versions are separate pages at $149.99.",
    source: {
      url: "https://timneytriggers.com/alpha-competition-series-for-glock-gen-3-4/",
      publisher: "Timney",
      kind: "manufacturer",
      title: "Alpha Competition Series for Glock Gen 3-4 - Timney Triggers",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "px-tr-timney-alpha-gen5",
    msrpUsd: 129.99,
    asStated: "$129.99",
    variant:
      "Alpha Competition Series for Glock Gen 5 (base price; trigger shoe option required)",
    note: "Price shown is the page's current price; MSRP/Was fields were empty. Option-specific price changes (trigger shoe) not checked.",
    source: {
      url: "https://timneytriggers.com/alpha-competition-series-for-glock-gen-5/",
      publisher: "Timney",
      kind: "manufacturer",
      title: "Alpha Competition Series for Glock Gen 5 - Timney Triggers",
      retrievedAt: "2026-11-23",
    },
  },
  // Trijicon
  {
    id: "op-acog",
    msrpUsd: 1637,
    asStated: "$1,637.00",
    variant: "SKU TA31, ACOG 4x32 BAC Riflescope .223/5.56 BDC, Retail",
    source: {
      url: "https://www.trijicon.com/products/details/ta31",
      publisher: "Trijicon",
      kind: "manufacturer",
      title: "Trijicon ACOG 4x32 BAC Riflescope - 5.56 / .223 BDC |  Trijicon®",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "po-rcr",
    msrpUsd: 1019,
    asStated: "$1,019.00",
    variant: "SKU RCR1-C-3300001, Trijicon RCR Red Dot Sight, 3.25 MOA, Retail",
    note: "Trijicon also lists the FDE version (RCR1-C-3300007) at $1,066.00; the plain, un-qualified RCR name was matched to the first.",
    source: {
      url: "https://www.trijicon.com/products/details/rcr1-c-3300001",
      publisher: "Trijicon",
      kind: "manufacturer",
      title: "RCR1-C-3300001 |  Trijicon®",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "po-rmr",
    msrpUsd: 779,
    asStated: "$779.00",
    variant:
      "SKU RM06-C-700672, RMR Type 2 Adjustable LED, 3.25 MOA red dot, Retail",
    note: "Catalog name 'RMR Type 2' has no SKU; this is the SKU the catalog already cites. Other RMR Type 2 SKUs may carry other prices.",
    source: {
      url: "https://www.trijicon.com/products/details/rm06-c-700672",
      publisher: "Trijicon",
      kind: "manufacturer",
      title: "Trijicon RMR® Type 2 Red Dot Sight |  Trijicon®",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "px-si-trijicon-bt-glock",
    msrpUsd: 138,
    asStated: "$138.00",
    variant:
      "Bright & Tough Night Sights for Glock, e.g. GL01Y Standard Frames; every tritium night-sight variant (standard, large, small frame) is listed at $138.00",
    note: "Non-tritium steel sights (GL05) are $48.00 and are not this item.",
    source: {
      url: "https://www.trijicon.com/products/product-family/trijicon-bright-tough-night-sights-for-glock-pistols",
      publisher: "Trijicon",
      kind: "manufacturer",
      title: "Trijicon Bright & Tough™ Night Sights for Glock® |  Trijicon®",
      retrievedAt: "2026-11-23",
    },
  },
  // VZ Grips
  {
    id: "mx-gr-vz-op2-poly",
    msrpUsd: 29.99,
    asStated: "$29.99",
    variant:
      "1911 VZ Operator II Polymer Grip, SKU 1911-POLY-O2 (3 colour options, one price)",
    source: {
      url: "https://vzgrips.com/products/1911-vz-operator-ii-polymer-grip.html",
      publisher: "VZ Grips",
      kind: "manufacturer",
      title: "VZ Operator II™ Polymer grips for full-size 1911s",
      retrievedAt: "2026-11-23",
    },
  },
  // Vortex
  {
    id: "ba-op-dbt",
    msrpUsd: 579.99,
    asStated: "$579.99",
    variant:
      "Diamondback Tactical 4-16x44 FFP, SKU DBK-TT-4-16X44-FFP, shown with MSRP label (reticle selectable on the page)",
    note: "Reticle options (EBR-2C MOA/MRAD) not individually checked; page shows one price.",
    source: {
      url: "https://vortexoptics.com/vortex-diamondback-tactical-4-16x44-ffp-riflescope.html",
      publisher: "Vortex",
      kind: "manufacturer",
      title: "Vortex Diamondback Tactical 4-16x44 FFP Riflescope",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "ba-op-pst",
    msrpUsd: 1499.99,
    asStated: "$1,499.99",
    variant:
      "Viper PST Gen II 5-25x50 FFP, SKU PST-GEN-II-5-25X50-FFP, shown with MSRP label (reticle selectable)",
    source: {
      url: "https://vortexoptics.com/viper-pst-gen-2-5-25x50-ffp.html",
      publisher: "Vortex",
      kind: "manufacturer",
      title: "Vortex Viper PST Gen II 5-25x50 FFP Riflescope",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "ba-op-razor56",
    msrpUsd: 4799.99,
    asStated: "$4,799.99",
    variant:
      "Razor HD Gen III 6-36x56 FFP, SKU RZR-63600, EBR-7D MOA reticle page, shown with MSRP label",
    note: "Vortex also lists a black limited-distribution version at a different price (not checked here); the price recorded is for this standard page.",
    source: {
      url: "https://vortexoptics.com/razor-hd-gen-iii-6-36x56+reticle-EBR-7D~MOA",
      publisher: "Vortex",
      kind: "manufacturer",
      title: "Vortex Razor HD Gen III 6-36x56 FFP Riflescope",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "cl-op-dbt",
    msrpUsd: 579.99,
    asStated: "$579.99",
    variant:
      "Diamondback Tactical 4-16x44 FFP, SKU DBK-TT-4-16X44-FFP, shown with MSRP label (reticle selectable on the page)",
    note: "Reticle options (EBR-2C MOA/MRAD) not individually checked; page shows one price.",
    source: {
      url: "https://vortexoptics.com/vortex-diamondback-tactical-4-16x44-ffp-riflescope.html",
      publisher: "Vortex",
      kind: "manufacturer",
      title: "Vortex Diamondback Tactical 4-16x44 FFP Riflescope",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "op-razor",
    msrpUsd: 2399.99,
    asStated: "$2,399.99",
    variant:
      "Razor HD Gen II-E 1-6x24, SKU RZR-HD-GEN-II-E-1-6x24, shown with MSRP label (reticle selectable)",
    note: "Page shows one price while reticle is unselected.",
    source: {
      url: "https://vortexoptics.com/razor-hd-gen-2-e-1-6x24-riflescope.html",
      publisher: "Vortex",
      kind: "manufacturer",
      title: "Vortex Razor HD Gen II-E 1-6x24 Riflescope",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "rf-op-cf27",
    msrpUsd: 169.99,
    asStated: "$169.99",
    variant:
      "Crossfire II 2-7x32 Rimfire, SKU CF2-31001R, V-Plex (MOA) reticle, 1 inch tube, shown with MSRP label",
    note: "Vortex files this page under 'Limited Distribution'.",
    source: {
      url: "https://vortexoptics.com/vortex-crossfire-ii-2-7x32-rimfire-vplex-moa-riflescope.html",
      publisher: "Vortex",
      kind: "manufacturer",
      title: "Vortex Crossfire II 2-7x32 Rimfire Riflescope",
      retrievedAt: "2026-11-23",
    },
  },
  // Wilson Combat
  {
    id: "m19-mag-8",
    msrpUsd: 41.95,
    asStated: "$41.95",
    variant:
      "SKU 47D: 1911 45 ACP Magazine - Full-Size, 8 Round, Standard Base Pad",
    note: "Page also shows a current sale price of $33.56 (about 20% below the regular price); regular price recorded.",
    source: {
      url: "https://wilsoncombat.com/magazine-1911-45-acp-full-size-8-round-standard-base-pad",
      publisher: "Wilson Combat",
      kind: "manufacturer",
      title: "1911 45 ACP Magazine - Full-Size, 8 Round, Standard Base Pad",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "m19-tr-long",
    msrpUsd: 35.95,
    asStated: "$35.95",
    variant: "SKU 190: TRIGGER, ULTRALIGHT MATCH, 1911, LONG PAD",
    note: "Page also shows a current sale price of $28.76 (about 20% below the regular price); regular price recorded. Wilson also lists long-pad variants (black $41.95, no holes, Gold Cup); the plain long pad (SKU 190) was taken as the match.",
    source: {
      url: "https://wilsoncombat.com/trigger-ultralight-match-1911-long-pad",
      publisher: "Wilson Combat",
      kind: "manufacturer",
      title: "TRIGGER, ULTRALIGHT MATCH, 1911, LONG PAD - Wilson Combat",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "mx-bb-wc-4",
    msrpUsd: 205.95,
    asStated: "$205.95",
    variant:
      'SKU 33WDTC: BARREL, DROP-IN, TACTICAL, .45 ACP, COMPACT, 4", STAINLESS',
    note: "Page also shows a current sale price of $164.76 (about 20% below the regular price); regular price recorded.",
    source: {
      url: "https://wilsoncombat.com/barrel-drop-in-tactical-45-acp-compact-4-stainless",
      publisher: "Wilson Combat",
      kind: "manufacturer",
      title:
        'BARREL, DROP-IN, TACTICAL, .45 ACP, COMPACT, 4", STAINLESS - Wilson Combat',
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "mx-gs-wc-conc-blue",
    msrpUsd: 82.95,
    asStated: "$82.95",
    variant:
      "SKU 563B: GRIP SAFETY, BEAVERTAIL, 1911, CONCEALMENT, BULLET PROOF, BLUE",
    note: "Page also shows a current sale price of $66.36 (about 20% below the regular price); regular price recorded.",
    source: {
      url: "https://wilsoncombat.com/grip-safety-beavertail-1911-concealment-bullet-proof-blue",
      publisher: "Wilson Combat",
      kind: "manufacturer",
      title:
        "GRIP SAFETY, BEAVERTAIL, 1911, CONCEALMENT, BULLET PROOF, BLUE - Wilson Combat",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "mx-gs-wc-conc-ss",
    msrpUsd: 92.95,
    asStated: "$92.95",
    variant:
      "SKU 563: GRIP SAFETY, BEAVERTAIL, 1911, CONCEALMENT, BULLET PROOF, STAINLESS",
    note: "Page also shows a current sale price of $74.36 (about 20% below the regular price); regular price recorded.",
    source: {
      url: "https://wilsoncombat.com/grip-safety-beavertail-1911-concealment-bullet-proof-stainless",
      publisher: "Wilson Combat",
      kind: "manufacturer",
      title:
        "GRIP SAFETY, BEAVERTAIL, 1911, CONCEALMENT, BULLET PROOF, STAINLESS - Wilson Combat",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "mx-gs-wc-hg-ss",
    msrpUsd: 97.95,
    asStated: "$97.95",
    variant:
      "SKU 704S: GRIP SAFETY, BEAVERTAIL, 1911, HIGH GRIP, BULLET PROOF, STAINLESS",
    note: "Page also shows a current sale price of $78.36 (about 20% below the regular price); regular price recorded.",
    source: {
      url: "https://wilsoncombat.com/grip-safety-beavertail-1911-high-grip-bullet-proof-stainless",
      publisher: "Wilson Combat",
      kind: "manufacturer",
      title:
        "GRIP SAFETY, BEAVERTAIL, 1911, HIGH GRIP, BULLET PROOF, STAINLESS - Wilson Combat",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "mx-gs-wc-hr-blue",
    msrpUsd: 82.95,
    asStated: "$82.95",
    variant:
      "SKU 298BBP: GRIP SAFETY, BEAVERTAIL, 1911, HIGH RIDE, BULLET PROOF, BLUE",
    note: "Page also shows a current sale price of $66.36 (about 20% below the regular price); regular price recorded.",
    source: {
      url: "https://wilsoncombat.com/grip-safety-beavertail-1911-high-ride-bullet-proof-blue",
      publisher: "Wilson Combat",
      kind: "manufacturer",
      title:
        "GRIP SAFETY, BEAVERTAIL, 1911, HIGH RIDE, BULLET PROOF, BLUE - Wilson Combat",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "mx-gs-wc-hr-ss",
    msrpUsd: 97.95,
    asStated: "$97.95",
    variant:
      "SKU 298SBP: GRIP SAFETY, BEAVERTAIL, 1911, HIGH RIDE, BULLET PROOF, STAINLESS",
    note: "Page also shows a current sale price of $78.36 (about 20% below the regular price); regular price recorded.",
    source: {
      url: "https://wilsoncombat.com/grip-safety-beavertail-1911-high-ride-bullet-proof-stainless",
      publisher: "Wilson Combat",
      kind: "manufacturer",
      title:
        "GRIP SAFETY, BEAVERTAIL, 1911, HIGH RIDE, BULLET PROOF, STAINLESS - Wilson Combat",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "mx-sp-wc-flat-614",
    msrpUsd: 20.95,
    asStated: "$20.95",
    variant: "SKU 614: RECOIL SPRING KIT, Flat Wire, .45 ACP, FULL-SIZE, 17LB",
    note: "Page also shows a current sale price of $16.76 (about 20% below the regular price); regular price recorded.",
    source: {
      url: "https://wilsoncombat.com/recoil-spring-kit-flat-wire-45-acp-full-size-17lb",
      publisher: "Wilson Combat",
      kind: "manufacturer",
      title:
        "RECOIL SPRING KIT, Flat Wire, .45 ACP, FULL-SIZE, 17LB - Wilson Combat",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "mx-sp-wc-flat-651",
    msrpUsd: 51.95,
    asStated: "$51.95",
    variant:
      'SKU 651: RECOIL SPRING KIT, Flat Wire, .45 ACP, 4" COMPACT/PROFESSIONAL, 22LB',
    note: "Page also shows a current sale price of $41.56 (about 20% below the regular price); regular price recorded.",
    source: {
      url: "https://wilsoncombat.com/recoil-spring-kit-flat-wire-45-acp-4-compact-professional-22lb",
      publisher: "Wilson Combat",
      kind: "manufacturer",
      title:
        'RECOIL SPRING KIT, Flat Wire, .45 ACP, 4" COMPACT/PROFESSIONAL, 22LB - Wilson Combat',
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "mx-sp-wc-shokbuff",
    msrpUsd: 40.95,
    asStated: "$40.95",
    variant: "SKU 64G: SHOK-BUFF RECOIL SYSTEM, FULL-SIZE",
    note: "Page also shows a current sale price of $32.76 (about 20% below the regular price); regular price recorded.",
    source: {
      url: "https://wilsoncombat.com/shok-buff-recoil-system-full-size",
      publisher: "Wilson Combat",
      kind: "manufacturer",
      title: "SHOK-BUFF RECOIL SYSTEM, FULL-SIZE - Wilson Combat",
      retrievedAt: "2026-11-23",
    },
  },
  // XS Sights
  {
    id: "lx-xs-lever-rail-1895",
    msrpUsd: 78.99,
    asStated: "$78.99",
    variant:
      "Marlin Optic Mounts - No Sights Included (Lever Rail), Marlin 1895 .45-70/.450/.444 option, SKUs ML-6003R-N, ML-6004R-N, ML-6005R-N",
    note: "One product page covers the Marlin 1895 and 336/308MX Lever Rail; every SKU on it is $78.99.",
    source: {
      url: "https://xssights.com/products/marlin-optic-mounts-no-sights-included.html",
      publisher: "XS Sights",
      kind: "manufacturer",
      title: "Marlin 336 Scope Mount | Marlin 1895 Scope Mount | Optics Mount",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "lx-xs-lever-rail-336",
    msrpUsd: 78.99,
    asStated: "$78.99",
    variant:
      "Marlin Optic Mounts - No Sights Included (Lever Rail), Marlin 336 & 308MX option, SKUs ML-6003R-N, ML-6004R-N, ML-6005R-N",
    note: "One product page covers the Marlin 1895 and 336/308MX Lever Rail; every SKU on it is $78.99.",
    source: {
      url: "https://xssights.com/products/marlin-optic-mounts-no-sights-included.html",
      publisher: "XS Sights",
      kind: "manufacturer",
      title: "Marlin 336 Scope Mount | Marlin 1895 Scope Mount | Optics Mount",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "sx-xs-bigdot-plain",
    msrpUsd: 73.99,
    asStated: "$73.99",
    variant:
      "Big Dot Shotgun Bead - Plain Barrel - Mossberg, tritium option SKU SG-2003-3",
    note: "Page lists tritium Big Dot options (SG-2003-3, SG-2005-3N/3Y) at $73.99 and non-tritium options at $46.99; tritium price recorded because the catalog name says tritium.",
    source: {
      url: "https://xssights.com/products/big-dot-shotgun-bead-plain-barrel-mossberg.html",
      publisher: "XS Sights",
      kind: "manufacturer",
      title:
        "Mossberg 500 Sights | Mossberg 590 Sights | Mossberg Shotgun Sights",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "sx-xs-bigdot-ventrib",
    msrpUsd: 73.99,
    asStated: "$73.99",
    variant:
      "Big Dot Shotgun Bead - Vent Rib, SKU SG-2006-3N (Mossberg) / SG-2002-3 (Remington)",
    note: "All variants listed on the page are $73.99.",
    source: {
      url: "https://xssights.com/products/big-dot-shotgun-bead-vent-rib.html",
      publisher: "XS Sights",
      kind: "manufacturer",
      title: "Big Dot Shotgun Bead | XS Sights Tritium Shotgun Bead",
      retrievedAt: "2026-11-23",
    },
  },
  {
    id: "sx-xs-shotrail-moss",
    msrpUsd: 169.99,
    asStated: "$169.99",
    variant: "Rail, Ghost Ring, & Big Dot Shotgun - Mossberg",
    source: {
      url: "https://xssights.com/products/rail-ghost-ring-big-dot-shotgun-mossberg.html",
      publisher: "XS Sights",
      kind: "manufacturer",
      title: "Rail, Ghost Ring, & Big Dot Shotgun - Mossberg",
      retrievedAt: "2026-11-23",
    },
  },
];
