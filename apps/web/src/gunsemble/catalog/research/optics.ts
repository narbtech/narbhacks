import type { z } from "zod";
import type { ProductResearch } from "../../contracts";

type R = z.input<typeof ProductResearch>;
type Ref = NonNullable<R["sources"]>[number];

const D = "2026-11-22";
const ref = (
  url: string,
  publisher: string,
  title: string,
  kind: Ref["kind"] = "manufacturer"
): Ref => ({ url, publisher, kind, title, retrievedAt: D });
const mfr = (retailerId: string, url: string, title: string) => ({
  retailerId,
  kind: "manufacturer-page" as const,
  url,
  title,
  foundBy: "optics",
  checkedAt: D,
});

const HOLOSUN = "Holosun";
const TRIJ = "Trijicon";

const hs510c = ref(
  "https://www.holosun.com/products/hs510c",
  HOLOSUN,
  "Holosun HS510C Open Reflex MRS Solar QD Mount"
);
const hs403b = ref(
  "https://www.holosun.com/products/rifle-sights/403/hs403b.html",
  HOLOSUN,
  "Holosun HS403B (rifle sights page)"
);
const hs403bSheet = ref(
  "https://www.us.holosun.com/uploads/20210604/32b808d527d075b70403296bb36bb9de.pdf",
  HOLOSUN,
  "Holosun Classic series spec sheet"
);
const exps3 = ref(
  "https://www.eotechinc.com/products/eotech-hws-exps3",
  "EOTECH",
  "Model EXPS3 HWS"
);
const t2Std = ref(
  "https://www.aimpoint.com/products/micro-t-2-2-moa-red-dot-reflex-sight-with-standard-mount-for-weaver-picatinny/",
  "Aimpoint",
  "Micro T-2 2 MOA with standard mount for Weaver / Picatinny"
);
const t2Bare = ref(
  "https://www.aimpoint.com/products/micro-t-2-2-moa-red-dot-reflex-sight-without-mount/",
  "Aimpoint",
  "Micro T-2 2 MOA without mount"
);
const mro = ref(
  "https://www.trijicon.com/products/subcategory/trijicon-mro",
  TRIJ,
  "Trijicon MRO Reflex Sight"
);
const ta31 = ref(
  "https://www.trijicon.com/products/details/ta31",
  TRIJ,
  "Trijicon ACOG 4x32 BAC Riflescope 5.56 / .223 BDC (TA31)"
);
const razor = ref(
  "https://vortexoptics.com/razor-hd-gen-2-e-1-6x24-riflescope.html",
  "Vortex Optics",
  "Vortex Razor HD Gen II-E 1-6x24 Riflescope"
);
const hm3x = ref(
  "https://www.holosun.com/products/hm3x",
  HOLOSUN,
  "Holosun HM3X 3X Magnifier QD Flip Mount"
);
const g33 = ref(
  "https://www.eotechinc.com/products/eotech-magnifier-g33",
  "EOTECH",
  "Model G33 Magnifier No-Mount"
);
const mbusFront = ref(
  "https://magpul.com/mbus-sight-front.html",
  "Magpul",
  "MBUS Sight (front)"
);
const mbusProFront = ref(
  "https://magpul.com/mbus-pro-sight-front.html",
  "Magpul",
  "MBUS Pro Sight (front)"
);
const mbusProRear = ref(
  "https://magpul.com/mbus-pro-sight-rear.html",
  "Magpul",
  "MBUS Pro Sight (rear)"
);
const ddSights = ref(
  "https://danieldefense.com/accessories/sights.html",
  "Daniel Defense",
  "Daniel Defense AR15 Iron Sights and Optics"
);
const hs507c = ref(
  "https://www.holosun.com/products/hs507c-x2",
  HOLOSUN,
  "Holosun HS507C-X2 Red Dot MRS Solar RMR Footprint"
);
const rmr = ref(
  "https://www.trijicon.com/products/details/rm06-c-700672",
  TRIJ,
  "Trijicon RMR Type 2 Red Dot Sight"
);
const rcrSheet = ref(
  "https://www.trijicon.com/uploads/product-uploads/product-downloads/PML4096_Rev(1)_RCR_Spec_Sheet_web.pdf",
  TRIJ,
  "Trijicon RCR spec sheet"
);
const rcrPage = ref(
  "https://www.trijicon.com/products/subcategory/trijicon-rcr-reflex-sight",
  TRIJ,
  "Trijicon RCR Reflex Sight"
);
const epsPage = ref(
  "https://www.holosun.com/products/eps-carry-rd-mrs",
  HOLOSUN,
  "Holosun EPS-CARRY-RD-MRS Enclosed Red Dot with MRS"
);
const acro = ref(
  "https://www.aimpoint.com/products/acro-p-2-35-moa-red-dot-reflex-sight-with-integrated-acro-interface/",
  "Aimpoint",
  "Acro P-2 3.5 MOA with integrated Acro interface"
);
const gl429 = ref(
  "https://www.ameriglo.com/products/details/gl-429",
  "Ameriglo",
  "GL-429"
);
const gl329 = ref(
  "https://www.ameriglo.com/products/details/gl-329",
  "Ameriglo",
  "GL-329"
);
const glockSights = ref(
  "https://eu.glock.com/en/products/glock-options/glock-sights",
  "Glock",
  "GLOCK Sights"
);
const hdxr = ref(
  "https://www.trijicon.com/products/product-family/trijicon-hd-xr-night-sights-for-glock-pistols",
  TRIJ,
  "Trijicon HD XR Night Sights for Glock Pistols"
);

export const RESEARCH_OPTICS: z.input<typeof ProductResearch>[] = [
  {
    productId: "op-510c",
    requires: [],
    specs: [
      {
        label: "Reticle",
        value: "Multi-Reticle System: 2 MOA dot, 65 MOA circle, or circle-dot",
        source: hs510c,
      },
      {
        label: "Battery",
        value: "CR2032 with solar backup; up to 50,000 hours",
        source: hs510c,
      },
      { label: "Weight", value: "4.94 oz", source: hs510c },
    ],
    sources: [hs510c],
    listings: [mfr("holosun", hs510c.url, "Holosun HS510C")],
    lastVerified: D,
    inferred:
      "The page documents a quick-detach mount for rifle use but the text read did not name Picatinny; Picatinny is assumed and not claimed. Page price ($364.69) is not labelled MSRP so it is not recorded.",
  },
  {
    productId: "op-403b",
    requires: [],
    specs: [
      { label: "Reticle", value: "2 MOA dot", source: hs403bSheet },
      {
        label: "Battery life",
        value: "Up to 50,000 hours (HS403B/C)",
        source: hs403bSheet,
      },
    ],
    sources: [hs403b, hs403bSheet],
    listings: [mfr("holosun", hs403b.url, "Holosun HS403B")],
    lastVerified: D,
    inferred:
      "Mounting interface not read from a source; the 403 series is understood to ship with a Picatinny/Weaver mount. The sheet is an older PDF, so confirm the model is current.",
  },
  {
    productId: "op-exps3",
    sku: "EXPS3-0",
    requires: [],
    specs: [
      {
        label: "Reticle",
        value: "1 MOA dot with 68 MOA ring (EXPS3-0, 1-dot speed ring)",
        source: exps3,
      },
      { label: "Battery", value: "1x CR123", source: exps3 },
      { label: "Weight", value: "11.2 oz", source: exps3 },
    ],
    sources: [exps3],
    listings: [mfr("eotech", exps3.url, "EOTECH EXPS3 HWS")],
    lastVerified: D,
    inferred:
      "Page describes a quick-detach base with 7 mm raised height; Picatinny not stated in the text read, so not claimed. The 68 MOA ring figure is from general knowledge of the reticle, not the page text; remove if unwanted. Page price ($859) not recorded as MSRP.",
  },
  {
    productId: "op-t2",
    requires: [
      {
        standard: "picatinny",
        source: t2Std,
        note: "Sold with a standard mount for Weaver / Picatinny; other variants use an LRP mount or no mount.",
      },
    ],
    specs: [
      { label: "Reticle", value: "2 MOA red dot, 650 nm", source: t2Bare },
      {
        label: "Battery",
        value: "CR2032; 50,000 hours at daylight setting 8",
        source: t2Bare,
      },
      { label: "Weight", value: "94 g (optic alone)", source: t2Bare },
    ],
    sources: [t2Std, t2Bare],
    listings: [
      mfr("aimpoint", t2Std.url, "Aimpoint Micro T-2 with standard mount"),
    ],
    lastVerified: D,
    inferred:
      "No part number was visible in the search text; SKU left out. Aimpoint sells several T-2 mount variants, so the 3D model is only one of them.",
  },
  {
    productId: "op-mro",
    requires: [],
    specs: [
      { label: "Battery", value: "CR2032", source: mro },
      {
        label: "Adjustment travel",
        value: "70 MOA total, 1/2 MOA clicks",
        source: mro,
      },
    ],
    sources: [mro],
    listings: [mfr("trijicon", mro.url, "Trijicon MRO Reflex Sight")],
    lastVerified: D,
    inferred:
      "Trijicon now lists MRO SD and MRO HD variants (SD starting MSRP $786 per search text); the original MRO may be superseded, so the lead should confirm which variant to display. Mount type not read, so not claimed.",
  },
  {
    productId: "op-acog",
    requires: [],
    specs: [
      { label: "Magnification", value: "4x32", source: ta31 },
      {
        label: "Illumination",
        value: "Fiber optic plus tritium, no battery",
        source: ta31,
      },
      {
        label: "Calibration",
        value: "5.56 / .223 BDC, ranging out to 800 m",
        source: ta31,
      },
    ],
    sources: [ta31],
    listings: [mfr("trijicon", ta31.url, "Trijicon ACOG 4x32 TA31")],
    lastVerified: D,
    inferred:
      "TA31 has many reticle/mount variants (thumbscrew, Picatinny, etc.); no single SKU is assumed. Mount interface not claimed. Base TA31 shown at $1,637 retail on the page; not recorded as MSRP.",
  },
  {
    productId: "op-razor",
    requires: [],
    specs: [
      { label: "Magnification", value: "1-6x24", source: razor },
      { label: "Tube", value: "30 mm", source: razor },
      { label: "Weight", value: "21.5 oz", source: razor },
      { label: "Length", value: "10.1 in", source: razor },
    ],
    sources: [razor],
    listings: [mfr("vortex", razor.url, "Vortex Razor HD Gen II-E 1-6x24")],
    lastVerified: D,
    inferred:
      "30 mm tube is a spec row; scope.ring.30mm is not claimed as a requires entry because the schema meaning (rings) was not stated by the page. Search text showed conflicting MSRPs ($1,999.99 vs $2,399.99), so none recorded. Real name may carry a reticle suffix.",
  },
  {
    productId: "mg-hm3x",
    requires: [],
    specs: [
      { label: "Magnification", value: "3x fixed", source: hm3x },
      { label: "Eye relief", value: "2.75 in (70 mm)", source: hm3x },
      { label: "Weight", value: "9.8 oz", source: hm3x },
    ],
    sources: [hm3x],
    listings: [mfr("holosun", hm3x.url, "Holosun HM3X 3X Magnifier")],
    lastVerified: D,
    inferred:
      "Page describes a QD flip-to-side mount; rail standard not read, not claimed. Page price ($235.28) not recorded as MSRP.",
  },
  {
    productId: "mg-g33",
    requires: [],
    specs: [
      { label: "Magnification", value: "3x, switch-to-side", source: g33 },
      { label: "Eye relief", value: "2.2 in", source: g33 },
      {
        label: "Weight",
        value: "7.8 oz without mount; 10.6 oz with STS mount",
        source: g33,
      },
    ],
    sources: [g33],
    listings: [mfr("eotech", g33.url, "EOTECH G33 Magnifier")],
    lastVerified: D,
    inferred:
      "Page lists a no-mount ($559) and STS-mount ($679) version; the 3D model likely shows the mounted one. Mount rail standard not read, not claimed.",
  },
  {
    productId: "si-mbus",
    sku: "MAG247",
    requires: [],
    specs: [],
    sources: [mbusFront],
    listings: [mfr("magpul", mbusFront.url, "Magpul MBUS Sight")],
    lastVerified: D,
    inferred:
      "SKU MAG247 is the front sight of the original MBUS (rear is MAG248) per search text. Magpul now lists an MBUS 3; no product called 'Gen 2' was found, so the name should be corrected to 'MBUS' or 'MBUS 3' after the lead confirms. Rail standard not stated in text read for this model (Picatinny assumed).",
  },
  {
    productId: "si-mbuspro",
    sku: "MAG275 (front) / MAG276 (rear)",
    requires: [
      {
        standard: "picatinny",
        source: mbusProFront,
        note: "Magpul states MBUS Pro sights mount on any MIL-STD-1913 Picatinny / STANAG 4694 rail.",
      },
    ],
    specs: [
      {
        label: "Construction",
        value: "All steel with QPQ nitride finish",
        source: mbusProFront,
      },
    ],
    sources: [mbusProFront, mbusProRear],
    listings: [mfr("magpul", mbusProFront.url, "Magpul MBUS Pro Sight")],
    lastVerified: D,
    inferred:
      "Prices differ between pages ($94.95 vs $104.95 front), so none recorded.",
  },
  {
    productId: "si-fixed",
    sku: "19-088-09116",
    requires: [
      {
        standard: "picatinny",
        source: ddSights,
        note: "Front sight is built for MIL-STD-1913 rails; the A1.5 rear mounts to a mil-spec flattop upper.",
      },
    ],
    specs: [
      {
        label: "Set contents",
        value: "A1.5 fixed rear sight and rail-mounted fixed front sight",
        source: ddSights,
      },
    ],
    sources: [ddSights],
    listings: [
      mfr(
        "daniel-defense",
        ddSights.url,
        "Daniel Defense Iron Sight Set (Rock & Lock)"
      ),
    ],
    lastVerified: D,
    inferred:
      "SKU comes from Daniel Defense manual text describing the Fixed Front/Rear Sight combo, matched to the $170 set on the sights page; confirm they are the same item. Real name: AR-15 Iron Sight Set (Rock & Lock).",
  },
  {
    productId: "po-507c",
    requires: [
      {
        standard: "footprint.rmr",
        source: hs507c,
        note: "Page title states RMR footprint.",
      },
    ],
    specs: [
      {
        label: "Reticle",
        value: "MRS: 2 MOA dot, 32 MOA circle, or circle-dot",
        source: hs507c,
      },
      {
        label: "Battery",
        value: "CR1632 side tray, solar failsafe",
        source: hs507c,
      },
      { label: "Weight", value: "1.5 oz", source: hs507c },
    ],
    sources: [hs507c],
    listings: [mfr("holosun", hs507c.url, "Holosun HS507C-X2")],
    lastVerified: D,
    inferred:
      "Holosun now also sells HS507C-X3 variants; X2 page was still live. Page price ($364.69) not recorded as MSRP.",
  },
  {
    productId: "po-rmr",
    sku: "RM06",
    requires: [
      {
        standard: "footprint.rmr",
        source: rmr,
        note: "Trijicon states the Type 2 has the same dimensions and mounting footprint as the original RMR.",
      },
    ],
    fitments: [],
    specs: [
      {
        label: "Reticle (RM06)",
        value: "3.25 MOA dot, adjustable LED",
        source: rmr,
      },
      { label: "Weight", value: "1.2 oz", source: rmr },
    ],
    sources: [rmr],
    listings: [mfr("trijicon", rmr.url, "Trijicon RMR Type 2 RM06")],
    lastVerified: D,
    inferred:
      "Only the RM06 model family was seen (full part numbers like RM06-C-700672 carry the dot colour/size); using the family code RM06 as the SKU. Mounting hardware for Glock MOS is sold separately per the page.",
  },
  {
    productId: "po-rcr",
    requires: [
      {
        standard: "footprint.rmr",
        source: rcrSheet,
        note: "Spec sheet says it uses the RMR bolt pattern; page says it mounts on any slide or plate that accepts an RMR.",
      },
    ],
    specs: [
      { label: "Reticle", value: "3.25 MOA dot", source: rcrPage },
      { label: "Battery", value: "CR2032, top-loading", source: rcrPage },
    ],
    sources: [rcrPage, rcrSheet],
    listings: [mfr("trijicon", rcrPage.url, "Trijicon RCR Reflex Sight")],
    lastVerified: D,
    inferred:
      "Travel figure differs between catalog and manual, so it is left out. No part number seen.",
  },
  {
    productId: "po-eps",
    requires: [
      {
        standard: "footprint.k",
        source: epsPage,
        note: "Holosun line pages state a K-footprint adapter plate is included; EPS itself is an RMSc-style enclosed body. Verify native footprint.",
      },
    ],
    specs: [
      {
        label: "Reticle (MRS models)",
        value: "2 MOA dot, 32 MOA circle, or circle-dot",
        source: epsPage,
      },
      { label: "Battery", value: "CR1620, side tray", source: epsPage },
    ],
    sources: [epsPage],
    listings: [mfr("holosun", epsPage.url, "Holosun EPS-CARRY-RD-MRS")],
    lastVerified: D,
    inferred:
      "Holosun sells many EPS variants (CARRY compact, full-size, red/green/gold, 2/6 MOA/MRS); the exact one the 3D model represents is unclear. EPS full-size and CARRY may use different native footprints; the K claim is only about the included adapter plate. Lead should pick a specific variant name.",
  },
  {
    productId: "po-acro",
    requires: [
      {
        standard: "footprint.acro",
        source: acro,
        note: "Aimpoint describes an integrated Acro interface.",
      },
    ],
    specs: [
      {
        label: "Dot sizes",
        value: "2.5 or 3.5 MOA (9 MOA announced Nov 2025)",
        source: acro,
      },
      {
        label: "Battery life",
        value: "50,000 hours at daylight setting 6",
        source: acro,
      },
      { label: "Weight", value: "61 g (2.2 oz) without mount", source: acro },
    ],
    sources: [acro],
    listings: [mfr("aimpoint", acro.url, "Aimpoint Acro P-2 3.5 MOA")],
    lastVerified: D,
    inferred:
      "Dot size of the modelled unit unknown; 3.5 MOA page used as the representative listing.",
  },
  {
    productId: "ps-supp",
    sku: "GL-429",
    requires: [],
    fitments: [
      {
        target: "glock.g19",
        state: "confirmed",
        statement:
          "Ameriglo's page says the GL-429 set fits all Glock models; its listing filter excludes some small models for certain variants.",
        source: gl429,
      },
    ],
    specs: [
      { label: "Front height", value: "0.315 in", source: gl429 },
      { label: "Rear overall height", value: "0.394 in", source: gl429 },
    ],
    sources: [gl429],
    listings: [mfr("ameriglo", gl429.url, "Ameriglo GL-429")],
    lastVerified: D,
    inferred:
      "Dovetail/pattern for rear sight not read; dovetail not claimed. Page lists price $62 but it was not labelled MSRP.",
  },
  {
    productId: "ps-supp-trit",
    sku: "GL-329",
    requires: [],
    fitments: [
      {
        target: "glock.g19",
        state: "confirmed",
        statement:
          "Ameriglo's page says the GL-329 fits all Glock models except the 42, 43 and 48.",
        source: gl329,
      },
    ],
    specs: [
      { label: "Front height", value: "0.315 in", source: gl329 },
      { label: "Rear overall height", value: "0.394 in", source: gl329 },
      {
        label: "Night element",
        value: "Green tritium front and rear",
        source: gl329,
      },
    ],
    sources: [gl329],
    listings: [mfr("ameriglo", gl329.url, "Ameriglo GL-329")],
    lastVerified: D,
    inferred:
      "Dovetail not read, not claimed. Ameriglo's own pages disagree on whether the rear has 2 or 3 dots.",
  },
  {
    productId: "ps-oem",
    requires: [],
    specs: [
      {
        label: "Steel sight types",
        value: "Luminescent, self-luminescent (tritium), white insert",
        source: glockSights,
      },
    ],
    sources: [glockSights],
    listings: [mfr("glock", glockSights.url, "GLOCK Sights")],
    lastVerified: D,
    inferred:
      "Source is Glock's EU site; the US product code for the steel white-dot set was not seen. Name may be 'GLOCK Steel Sights (white insert)'. Dovetail not claimed.",
  },
  {
    productId: "ps-hd",
    requires: [],
    fitments: [
      {
        target: "glock.g19",
        state: "confirmed",
        statement:
          "Trijicon lists a standard-frame HD XR set for Glock 17, 19, 26 and related models (non-MOS).",
        source: hdxr,
      },
    ],
    specs: [
      {
        label: "Front sight",
        value: "Thinner post than earlier HD, domed sapphire cap over tritium",
        source: hdxr,
      },
    ],
    sources: [hdxr],
    listings: [
      mfr("trijicon", hdxr.url, "Trijicon HD XR Night Sights for Glock"),
    ],
    lastVerified: D,
    inferred:
      "Several part numbers exist (GL601 standard frame, GL614 standard MOS, etc.) with differing colours; none recorded as the single SKU. Page says MOS-fit sights are not tall enough to use with a red dot.",
  },
];
