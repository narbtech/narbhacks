import type { z } from "zod";
import type { ProductResearch } from "../../contracts";

type R = z.input<typeof ProductResearch>;
type Ref = NonNullable<R["sources"]>[number];

const D = "2026-11-22";
const ref = (url: string, publisher: string, title: string): Ref => ({
  url,
  publisher,
  kind: "manufacturer",
  title,
  retrievedAt: D,
});
const mfr = (retailerId: string, url: string, title: string) => ({
  retailerId,
  kind: "manufacturer-page" as const,
  url,
  title,
  foundBy: "lighting",
  checkedAt: D,
});

const m600df = ref(
  "https://www.surefire.com/m600df-scout-light-weaponlight/",
  "SureFire",
  "M600DF Scout Light WeaponLight"
);
const x300 = ref(
  "https://www.surefire.com/x300u-b-weaponlight/",
  "SureFire",
  "X300U-B WeaponLight"
);
const protac = ref(
  "https://www.streamlight.com/products/detail/protac-rail-mount-hl-x",
  "Streamlight",
  "ProTac Rail Mount HL-X"
);
const dbal = ref(
  "https://fr.steiner-defense.com/laser-devices/dbal-series/dbal-a3",
  "Steiner",
  "DBAL-A3"
);
const ls117 = ref(
  "https://www.holosun.com/products/laser-weaponlights/le-laser-series/ls117g.html",
  "Holosun",
  "Holosun Lasers (LS117G)"
);
const ls117Sheet = ref(
  "https://www.us.holosun.com/uploads/20210604/32b808d527d075b70403296bb36bb9de.pdf",
  "Holosun",
  "Holosun Classic series spec sheet"
);
const tlr7 = ref(
  "https://www.streamlight.com/products/detail/tlr-7a",
  "Streamlight",
  "Streamlight TLR-7A"
);
const tlr7Compat = ref(
  "https://www.streamlight.com/docs/default-source/compatibility-list/tlr-7ortlr-8_compatibilitylist.pdf",
  "Streamlight",
  "TLR-7 / TLR-8 compatibility list"
);
const tlr1 = ref(
  "https://www.streamlight.com/products/detail/tlr-1-hl",
  "Streamlight",
  "TLR-1 HL"
);

export const RESEARCH_LIGHTS: z.input<typeof ProductResearch>[] = [
  {
    productId: "li-m600",
    requires: [
      {
        standard: "picatinny",
        source: m600df,
        note: "Thumbscrew clamp (M75) fits MIL-STD-1913 rails.",
      },
    ],
    specs: [
      {
        label: "Output",
        value: "Up to 1,500 lumens (SF18650B) / 1,200 lumens (two 123A)",
        source: m600df,
      },
      {
        label: "Peak intensity",
        value: "16,000 candela on SF18650B",
        source: m600df,
      },
      { label: "Weight", value: "5.15 oz with batteries", source: m600df },
    ],
    sources: [m600df],
    listings: [mfr("surefire", m600df.url, "SureFire M600DF Scout Light")],
    lastVerified: D,
    inferred:
      "SureFire lists it On-Demand only and out of stock; the successor is the Scout Light Pro Dual Fuel. Lead may want to rename the model. No SKU seen beyond the name.",
  },
  {
    productId: "li-protac",
    requires: [
      {
        standard: "picatinny",
        source: protac,
        note: "Fixed mount for MIL-STD-1913 rails.",
      },
      {
        standard: "mlok",
        source: protac,
        note: "Included M-LOK mount for M-LOK systems.",
      },
    ],
    specs: [
      {
        label: "Output",
        value: "1,000 lumens, 50,000 candela",
        source: protac,
      },
      {
        label: "Power",
        value: "One SL-B26 rechargeable or two CR123A",
        source: protac,
      },
      {
        label: "Weight",
        value: "6.4 to 6.9 oz depending on battery",
        source: protac,
      },
    ],
    sources: [protac],
    listings: [
      mfr("streamlight", protac.url, "Streamlight ProTac Rail Mount HL-X"),
    ],
    lastVerified: D,
    inferred:
      "No part number seen in the text; the page covers multiple kit variants.",
  },
  {
    productId: "la-dbal",
    requires: [
      {
        standard: "picatinny",
        source: dbal,
        note: "Attaches to a Picatinny rail with a quick-release lever mount.",
      },
    ],
    specs: [
      {
        label: "Lasers",
        value: "Visible (red or green) pointer, IR pointer and IR illuminator",
        source: dbal,
      },
      { label: "Battery", value: "1x CR123", source: dbal },
      { label: "Weight", value: "8.3 oz (235 g)", source: dbal },
    ],
    sources: [dbal],
    listings: [mfr("steiner", dbal.url, "Steiner DBAL-A3")],
    lastVerified: D,
    inferred:
      "Source is Steiner's French-language site; the page lists a commercial Class 3R green version. Steiner markets DBAL for military and law enforcement, so civilian retail availability is unconfirmed; lead should verify before keeping it. 'steiner' used as manufacturer id (not in guide list).",
  },
  {
    productId: "la-ls117",
    requires: [],
    specs: [
      { label: "Wavelength", value: "520 nm green", source: ls117Sheet },
      {
        label: "Output / class",
        value: "About 0.7 mW, Class 2M (LS117 series sheet)",
        source: ls117Sheet,
      },
    ],
    sources: [ls117, ls117Sheet],
    listings: [mfr("holosun", ls117.url, "Holosun LS117G")],
    lastVerified: D,
    inferred:
      "Holosun appears to have replaced the LS117 with the LE117-GR; confirm the LS117G is still sold. Mount interface not read, not claimed. Specs come from an older 2021 series sheet.",
  },
  {
    productId: "pl-tlr7",
    requires: [
      {
        standard: "picatinny",
        source: tlr7Compat,
        note: "Compatibility list says other firearms with universal or 1913 rails may fit.",
      },
      {
        standard: "rail.glock",
        source: tlr7Compat,
        note: "Same sentence names universal rails; 'universal' is treated as the Glock-style accessory rail.",
      },
    ],
    specs: [
      {
        label: "Output (launch FLEX package)",
        value: "500 lumens, 5,000 candela",
        source: tlr7,
      },
      { label: "Battery", value: "One CR123A", source: tlr7 },
    ],
    sources: [tlr7, tlr7Compat],
    listings: [mfr("streamlight", tlr7.url, "Streamlight TLR-7A")],
    lastVerified: D,
    inferred:
      "The 'Flex' package was a 2019 launch (MSRP then $225.75 per the launch blog, not recorded since stale). Streamlight's current page covers TLR-7 X at 725 lumens. Configurator name probably should be 'TLR-7A' or 'TLR-7 X'.",
  },
  {
    productId: "pl-tlr1",
    requires: [
      {
        standard: "rail.glock",
        source: tlr1,
        note: "Kit includes a rail key for Glock-style rails.",
      },
      {
        standard: "picatinny",
        source: tlr1,
        note: "Kit includes a rail key for Picatinny rails.",
      },
    ],
    specs: [
      { label: "Output", value: "1,000 lumens, 20,000 candela", source: tlr1 },
      { label: "Battery", value: "Two CR123A", source: tlr1 },
      { label: "Weight", value: "About 4.3 oz", source: tlr1 },
    ],
    sources: [tlr1],
    listings: [mfr("streamlight", tlr1.url, "Streamlight TLR-1 HL")],
    lastVerified: D,
    inferred:
      "Older datasheets show 800 lumens; Streamlight raised it to 1,000 in January 2020.",
  },
  {
    productId: "pl-x300",
    requires: [
      {
        standard: "picatinny",
        source: x300,
        note: "T-slot thumbscrew clamp for Universal and Picatinny rails.",
      },
      {
        standard: "rail.glock",
        source: x300,
        note: "Page names the Universal rail; treated as the Glock-style accessory rail.",
      },
    ],
    specs: [
      { label: "Output", value: "1,000 lumens, 11,300 candela", source: x300 },
      { label: "Battery", value: "Two 123A", source: x300 },
      { label: "Weight", value: "4.1 oz with batteries", source: x300 },
    ],
    sources: [x300],
    listings: [mfr("surefire", x300.url, "SureFire X300U-B")],
    lastVerified: D,
    inferred:
      "Page showed a price range ($379 to $399) and conflicting stock status; no MSRP recorded.",
  },
];
