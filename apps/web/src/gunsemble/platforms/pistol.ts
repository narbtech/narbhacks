import { accessory } from "../geometry/accessories";
import {
  type MatKey,
  memo,
  movedPart,
  type PartGeo,
  THREE,
  type Vec3,
} from "../geometry/kit";
import * as ps from "../geometry/pistol";
import type {
  Assembly,
  Build,
  BuildNote,
  PartInstance,
  PlatformDef,
  Product,
  SlotDef,
} from "../types";
import { slotAnchors } from "./anchors";
import { PISTOL_LIGHTS, PISTOL_OPTICS, tag } from "./shared";

/* ------------------------------------------------------------------ */
/* catalog                                                             */
/* ------------------------------------------------------------------ */

/**
 * Barrel classes the factory options come in. `p.lengthIn` on slides and
 * barrels is the class's barrel length; threaded barrels of a class run
 * half an inch past the slide.
 */
const CLASSES: { L: number; size: string; label: string }[] = [
  { L: 3.1, size: "subcompact", label: "Micro-compact" },
  { L: 3.4, size: "subcompact", label: "Subcompact" },
  { L: 3.7, size: "compact", label: "Compact carry" },
  { L: 4.0, size: "compact", label: "Compact" },
  { L: 4.5, size: "full", label: "Full-size" },
  { L: 5.0, size: "full", label: "Five-inch" },
  { L: 5.3, size: "long", label: "Long" },
];
const code = (L: number) => String(Math.round(L * 10));
const sizeOf = (L: number) => CLASSES.find((c) => c.L === L)?.size ?? "compact";

const slides: Product[] = [
  ...tag(
    [
      {
        id: "sl-oem",
        brand: "Glock",
        name: "G19 Gen5 MOS slide",
        price: 420,
        blurb:
          "Factory slide with front and rear serrations and an optic cut under a cover plate.",
        specs: [
          ["Optic cut", "MOS plate system"],
          ["Finish", "nDLC"],
        ],
        p: {
          style: "standard",
          lengthIn: 4,
          size: "compact",
          optic: true,
          front: true,
        },
      },
      {
        id: "sl-zev",
        brand: "ZEV",
        name: "Z19 Dragonfly slide",
        price: 480,
        blurb:
          "Angled serrations and lightening windows that show off the barrel and take weight out of the slide.",
        specs: [
          ["Optic cut", "RMR footprint"],
          ["Windows", "Top and both sides"],
        ],
        p: { style: "window", lengthIn: 4, size: "compact", optic: true },
      },
      ...(
        [
          [
            "px-sl-zev-z19-duty-stripped",
            "ZEV Technologies",
            "Z19 Duty stripped slide for Glock 19 (RMR or ACRO cut)",
            "duty",
            "Plain-sided duty slide with angled serrations and deep chamfers along the nose.",
          ],
          [
            "px-sl-zev-combat-hypercomp-kit",
            "ZEV Technologies",
            "Combat Hypercomp slide kit for Gen 3 Glock 19 / OZ9c",
            "hypercomp",
            "Complete slide with a compensator machined into its nose and a big top window over a ported barrel.",
          ],
          [
            "px-sl-zaffiri-zps4-g19",
            "Zaffiri Precision",
            "ZPS.4 stripped slide for Glock 19 Gen 3/4/5",
            "zps4",
            "Optic-cut slide with a dished scallop down each side of the nose.",
          ],
          [
            "px-sl-zaffiri-zps1-g19-fde",
            "Zaffiri Precision",
            "ZPS.1 optic-ready slide for Glock 19 Gen 3, FDE",
            "zps1",
            "Scalloped flanks front and rear in place of serrations; sold in FDE, so pick the FDE slide finish to match.",
          ],
          [
            "px-sl-zaffiri-zps5-g19-od",
            "Zaffiri Precision",
            "ZPS.5 optic-ready slide for Glock 19 Gen 3, OD green",
            "zps5",
            "Scalloped nose with two angled side windows; sold in OD green, so pick the OD slide finish to match.",
          ],
          [
            "px-sl-norsso-n19-piranha-gen34",
            "Norsso",
            "N19 Piranha TP stripped slide for Glock 19 Gen 3/4, RMR cut",
            "piranha",
            "Teeth bitten out of both top edges, front and rear, for a sure grip on the slide.",
          ],
          [
            "px-sl-norsso-n19-reptile-gen5",
            "Norsso",
            "N19 Reptile C stripped slide for Glock 19 Gen 5, RMR cut",
            "reptile",
            "Scale-pattern texture milled into the flanks where serrations would go.",
          ],
          [
            "px-sl-greyghost-v5-g19-gen5",
            "Grey Ghost Precision",
            "Optic Ready V5 stripped slide for Glock 19 Gen 5",
            "ggp5",
            "Billet stainless slide with a flat-topped nose, a top window and angled serrations.",
          ],
          [
            "px-sl-greyghost-v3-g19-gen4",
            "Grey Ghost Precision",
            "V3 stripped slide for Glock 19 Gen 4, DeltaPoint Pro / RMR dual cut",
            "ggp3",
            "Long lightening slot down each flank and angled serrations; the dual cut takes two optic footprints.",
          ],
        ] as const
      ).map(
        ([id, brand, name, style, blurb]): Product => ({
          id,
          brand,
          name,
          price: style === "hypercomp" ? 900 : 450,
          blurb,
          tags: style === "hypercomp" ? ["comp"] : undefined,
          p: { style, lengthIn: 4, size: "compact", optic: true },
        })
      ),
      {
        id: "px-sl-norsso-n19-special-order",
        brand: "Norsso",
        name: "N19 special order slide for Glock 19 Gen 3-5",
        price: 550,
        blurb:
          "Bare stainless slide with serrations front and rear and a top window over the barrel.",
        p: {
          style: "special",
          lengthIn: 4,
          size: "compact",
          optic: true,
          mat: "stainless",
        },
      },
    ],
    { category: "action.part", requires: ["glock.g19"] }
  ),
  ...tag(
    CLASSES.flatMap(({ L, label }): Product[] => {
      const base = { style: "standard", lengthIn: L, size: sizeOf(L) };
      const out: Product[] = [];
      if (L !== 4)
        out.push({
          id: `pf-sl-${code(L)}`,
          brand: "Factory",
          name: `${label} slide, ${L.toFixed(1)}"`,
          price: 350,
          blurb: `Factory ${L.toFixed(1)}-inch slide with front and rear serrations and an optic cut under a cover plate.`,
          p: { ...base, optic: true, front: true },
        });
      if (L === 4 || L === 4.5)
        out.push({
          id: `pf-sl-${code(L)}-rear`,
          brand: "Factory",
          name: `${label} slide, ${L.toFixed(1)}", optic cut, rear serrations only`,
          price: 330,
          blurb:
            "Optic-cut factory slide from the generation before front serrations.",
          p: { ...base, optic: true, front: false },
        });
      out.push({
        id: `pf-sl-${code(L)}-plain`,
        brand: "Factory",
        name: `${label} slide, ${L.toFixed(1)}", no optic cut`,
        price: 300,
        blurb:
          "Plain-topped factory slide with rear serrations only, as on the models without an optic cut.",
        p: { ...base, optic: false, front: false },
      });
      return out;
    }),
    { category: "action.part" }
  ),
];

/** Factory barrels are black nitride, so they read apart from the zone-coloured aftermarket ones. */
const factoryBarrels: Product[] = CLASSES.flatMap(({ L, label }): Product[] => {
  const out: Product[] = [
    {
      id: `pf-bbl-${code(L)}`,
      brand: "Factory",
      name: `${label} barrel, ${L.toFixed(1)}"`,
      price: 120,
      blurb: `Factory ${L.toFixed(1)}-inch barrel that ends flush with its slide.`,
      p: { threaded: false, lengthIn: L, mat: "steel" },
    },
  ];
  if (L === 4 || L === 4.5 || L === 5.3)
    out.push({
      id: `pf-bbl-${code(L)}t`,
      brand: "Factory",
      name: `${label} threaded barrel, ${L.toFixed(1)}"`,
      price: 170,
      blurb:
        "Factory barrel extended half an inch and threaded 1/2x28, with a thread protector.",
      regulatory: ["barrel.threaded"],
      tags: ["threaded"],
      p: { threaded: true, lengthIn: L, mat: "steel" },
    });
  return out;
});

type BarrelRow = readonly [
  id: string,
  brand: string,
  name: string,
  lengthIn: number,
  threaded: boolean,
  flute: ps.BarrelFlute,
  mat: MatKey,
  blurb: string,
];

const aftermarketBarrels = (
  [
    [
      "px-bbl-faxon-g19-match-threaded-nitride",
      "Faxon Firearms",
      "Match Series Flame Fluted threaded barrel for Glock 19, black nitride",
      4,
      true,
      "flame",
      "steel",
      "Match barrel with tapered flutes along its length, threaded for a muzzle device.",
    ],
    [
      "px-bbl-faxon-g19-match-threaded-tin",
      "Faxon Firearms",
      "Match Series Flame Fluted threaded barrel for Glock 19, gold TiN",
      4,
      true,
      "flame",
      "gold",
      "The flame-fluted threaded match barrel in a gold titanium nitride coat.",
    ],
    [
      "px-bbl-faxon-g19-duty-threaded",
      "Faxon Firearms",
      "Duty Series threaded barrel for Glock 19",
      4,
      true,
      "none",
      "parkerized",
      "Plain-profile threaded barrel built for hard use rather than looks.",
    ],
    [
      "px-bbl-faxon-g34-match-threaded-nitride",
      "Faxon Firearms",
      "Match Series Flame Fluted threaded barrel for Glock 34 Gen 2-4, black nitride",
      5.3,
      true,
      "flame",
      "steel",
      "Long-slide flame-fluted match barrel, threaded at the muzzle.",
    ],
    [
      "px-bbl-faxon-g34-duty-threaded",
      "Faxon Firearms",
      "Duty Series threaded 4150 nitride barrel for Glock 34",
      5.3,
      true,
      "none",
      "parkerized",
      "Plain long-slide barrel, threaded for a suppressor or compensator.",
    ],
    [
      "px-bbl-zev-pro-g19-flush",
      "ZEV Technologies",
      "PRO Match barrel for Glock 19 Gen 1-5",
      4,
      false,
      "none",
      "brass",
      "Drop-in match barrel ending flush with the slide, here in PVD bronze.",
    ],
    [
      "px-bbl-zev-pro-g17-threaded",
      "ZEV Technologies",
      "PRO Match threaded barrel for Glock 17 Gen 1-4",
      4.5,
      true,
      "none",
      "brass",
      "Full-size threaded match barrel, here in PVD bronze.",
    ],
    [
      "px-bbl-zev-pro-g17-flush",
      "ZEV Technologies",
      "PRO Match barrel for Glock 17 Gen 1-4",
      4.5,
      false,
      "none",
      "brass",
      "Full-size match barrel that ends flush with the slide.",
    ],
    [
      "px-bbl-zev-optimized-g17-threaded-gen5",
      "ZEV Technologies",
      "Optimized Match threaded barrel for Glock 17 Gen 5",
      4.5,
      true,
      "none",
      "black",
      "Threaded match barrel for the Gen 5 full-size slide, shown in black DLC.",
    ],
    [
      "px-bbl-zev-optimized-g19-threaded",
      "ZEV Technologies",
      "Optimized Match threaded barrel for Glock 19, DLC",
      4,
      true,
      "none",
      "black",
      "Threaded compact match barrel in a black DLC coat.",
    ],
    [
      "px-bbl-zev-optimized-g19-flush",
      "ZEV Technologies",
      "Optimized Match barrel for Glock 19 Gen 1-5",
      4,
      false,
      "none",
      "black",
      "Flush compact match barrel, shown in black DLC.",
    ],
    [
      "px-bbl-trueprecision-g19-threaded",
      "True Precision",
      "Threaded barrel for Glock 19, 19X and 45 Gen 1-5",
      4,
      true,
      "none",
      "stainless",
      "Threaded compact barrel offered in many coatings; shown in bare stainless.",
    ],
    [
      "px-bbl-trueprecision-g19-threaded-copper",
      "True Precision",
      "Threaded barrel for Glock 19, copper TiCN",
      4,
      true,
      "none",
      "copper",
      "Threaded compact barrel in a copper-coloured TiCN coat.",
    ],
    [
      "px-bbl-agency-arms-g19-midline-tin",
      "Agency Arms",
      "Mid Line fluted threaded barrel for Glock 19, titanium nitride",
      4,
      true,
      "straight",
      "gold",
      "Gold threaded barrel with six straight flutes.",
    ],
    [
      "px-bbl-strike-g19-spiral-tin",
      "Strike Industries",
      "Threaded spiral-fluted barrel for Glock 19, TiN",
      4,
      true,
      "spiral",
      "gold",
      "Gold threaded barrel with flutes twisting round it.",
    ],
    [
      "px-bbl-lantac-g19-fluted-bronze",
      "LANTAC",
      "9ine threaded fluted barrel for Glock 19, bronze",
      4,
      true,
      "straight",
      "brass",
      "Bronze threaded barrel with straight flutes.",
    ],
    [
      "px-bbl-l2d-g19-match-bronze",
      "L2D Combat",
      "Precision Match threaded barrel for Glock 19, bronze",
      4,
      true,
      "none",
      "brass",
      "Plain bronze threaded match barrel.",
    ],
    [
      "px-bbl-shadow-g19-threaded-fluted",
      "Shadow Systems",
      "Threaded and fluted match barrel for Glock 19 Gen 1-5",
      4,
      true,
      "wide",
      "gold",
      "Threaded match barrel with three broad flutes; shown in gold.",
    ],
  ] satisfies BarrelRow[]
).map(
  ([id, brand, name, lengthIn, threaded, flute, mat, blurb]): Product => ({
    id,
    brand,
    name,
    price: threaded ? 230 : 190,
    blurb,
    regulatory: threaded ? ["barrel.threaded"] : undefined,
    tags: threaded ? ["threaded"] : undefined,
    // only the G19-length barrels claim the G19 interface; G17 / G34 have none of their own yet
    requires: lengthIn === 4 ? ["glock.g19"] : [],
    p: { threaded, lengthIn, flute, mat },
  })
);

const barrels: Product[] = [
  ...tag(
    [
      {
        id: "bb-flush",
        brand: "Faxon",
        name: "Match Series flush barrel",
        price: 150,
        blurb: "Drop-in match barrel that ends flush with the slide.",
        specs: [
          ["Length", '4.02"'],
          ["Twist", "1:10"],
          ["Rifling", "Conventional, lead-safe"],
        ],
        p: { threaded: false, lengthIn: 4 },
      },
      {
        id: "bb-threaded",
        regulatory: ["barrel.threaded"],
        brand: "ZEV",
        name: "PRO Match threaded barrel",
        price: 220,
        blurb:
          "Extended barrel threaded 1/2x28 for a compensator or suppressor. Ships with a thread protector.",
        specs: [
          ["Length", '4.5"'],
          ["Thread", "1/2x28"],
          ["Twist", "1:10"],
        ],
        tags: ["threaded"],
        p: { threaded: true, lengthIn: 4 },
      },
      ...aftermarketBarrels,
    ],
    { category: "barrel", requires: ["glock.g19"] }
  ),
  ...tag(factoryBarrels, { category: "barrel" }),
];

const muzzles: Product[] = tag(
  [
    {
      id: "pm-comp",
      brand: "ZEV",
      name: "PRO Compensator V2",
      price: 90,
      blurb:
        "Two-port compensator profiled to match the slide. Vents gas upward to keep the muzzle flat.",
      specs: [
        ["Ports", "2, top"],
        ["Thread", "1/2x28"],
      ],
      tags: ["slideProfile"],
      p: { style: "comp" },
    },
    {
      id: "pm-can",
      category: "muzzle.suppressor",
      regulatory: ["nfa.suppressor"],
      brand: "SilencerCo",
      name: "Omega 9K suppressor",
      price: 700,
      blurb:
        "Short, light 9 mm suppressor. Needs a booster piston on a tilting-barrel pistol.",
      specs: [
        ["Length", '4.7"'],
        ["Diameter", '1.48"'],
        ["Weight", "7.2 oz"],
      ],
      tags: ["nfa"],
      p: { style: "suppressor" },
    },
    ...(
      [
        [
          "px-mz-zev-v2-pro-gen5",
          "ZEV Technologies",
          "V2 PRO compensator, Gen 5",
          "comp5",
          100,
          "Three-port slide-profile compensator with the rounder nose of the Gen 5 slide.",
        ],
        [
          "px-mz-killer-velocity",
          "Killer Innovations",
          "Velocity compensator for Glock",
          "velocity",
          120,
          "Slide-mounted compensator with one long top port and vents in both flanks.",
        ],
        [
          "px-mz-killer-velocity-gen5",
          "Killer Innovations",
          "Velocity compensator for Glock 17/19 Gen 5",
          "velocity5",
          120,
          "The Velocity compensator shaped for the rounder Gen 5 slide.",
        ],
        [
          "px-mz-radian-afterburner-ramjet",
          "Radian Weapons",
          "Afterburner + Ramjet barrel and compensator for Glock",
          "ramjet",
          250,
          "Barrel-sized micro compensator with two top ports; it brings a compact slide out to about full-size length.",
        ],
        [
          "px-mz-strike-mass-driver-gen5",
          "Strike Industries",
          "G5 Mass Driver slide-mounted compensator for Glock Gen 5",
          "massdriver5",
          110,
          "Deep three-port compensator that hangs below the slide, adding weight up front.",
        ],
        [
          "px-mz-strike-mass-driver-gen4",
          "Strike Industries",
          "Glock Gen 4 Mass Driver compensator",
          "massdriver",
          110,
          "Deep three-port compensator shaped for the squarer Gen 4 slide.",
        ],
        [
          "px-mz-tyrant-tcomp-gen4",
          "Tyrant Designs",
          "T-Comp compensator for Gen 4 Glock 19",
          "tcomp",
          150,
          "Two-piece compensator: a black shell with side windows over a steel inner core.",
        ],
        [
          "px-mz-tyrant-comp-gen5-gold",
          "Tyrant Designs",
          "Compensator for Glock Gen 5, black and gold",
          "tyrant5",
          160,
          "Black outer body with a gold inner core showing through the ports and side windows.",
        ],
      ] as const
    ).map(
      ([id, brand, name, style, price, blurb]): Product => ({
        id,
        brand,
        name,
        price,
        blurb,
        tags: style === "ramjet" ? undefined : ["slideProfile"],
        p: { style },
      })
    ),
  ],
  { category: "muzzle.device", requires: ["thread.1/2x28"] }
);

const optics = PISTOL_OPTICS;

type SightRow = readonly [
  id: string,
  brand: string,
  name: string,
  price: number,
  tall: boolean,
  front: ps.SightDot,
  rear: ps.SightDot,
  blurb: string,
];

const sights: Product[] = tag(
  [
    {
      id: "ps-supp",
      brand: "Ameriglo",
      name: "GL-429 suppressor-height set",
      price: 55,
      blurb:
        "Tall blacked-out sights that stay visible through a dot or over a suppressor.",
      specs: [
        ["Height", "Suppressor / optic"],
        ["Dots", "None"],
      ],
      p: { tall: true, dot: "none" },
    },
    {
      id: "ps-supp-trit",
      brand: "Ameriglo",
      name: "GL-329 tritium suppressor-height set",
      price: 105,
      blurb: "Tall sights with three green tritium dots for low light.",
      specs: [
        ["Height", "Suppressor / optic"],
        ["Dots", "Tritium, front and rear"],
      ],
      p: { tall: true, dot: "tritium" },
    },
    {
      id: "ps-oem",
      brand: "Glock",
      name: "Steel white-dot sights",
      price: 40,
      blurb: "Standard-height steel sights with white dots.",
      specs: [
        ["Height", "Standard"],
        ["Dots", "White"],
      ],
      p: { tall: false, dot: "white" },
    },
    {
      id: "ps-hd",
      brand: "Trijicon",
      name: "HD XR night sights",
      price: 150,
      blurb:
        "Standard-height night sights: a bright painted ring round the front lamp, plain lamps at the rear.",
      specs: [
        ["Height", "Standard"],
        ["Dots", "Tritium, front and rear"],
      ],
      p: { tall: false, dot: "tritium", front: "ringAmber", rear: "plainTrit" },
    },
    ...(
      [
        [
          "px-si-trijicon-bt-glock",
          "Trijicon",
          "Bright & Tough night sight set for Glock",
          110,
          false,
          "tritiumBig",
          "tritiumBig",
          "Three-dot tritium night sights with wide white rings for daylight.",
        ],
        [
          "px-si-trijicon-bt-supp-glock",
          "Trijicon",
          "Bright & Tough suppressor-height night sight set for Glock",
          130,
          true,
          "tritiumBig",
          "tritiumBig",
          "The three-dot night sights made tall enough to see over a suppressor or through a dot.",
        ],
        [
          "px-si-xs-r3d-glock",
          "XS Sights",
          "R3D night sights for Glock",
          120,
          false,
          "ringGreen",
          "plainTrit",
          "Notch-and-post night sights: a green-ringed front lamp over two plain rear lamps.",
        ],
        [
          "px-si-xs-r3d2-glock",
          "XS Sights",
          "R3D 2.0 tritium night sights for Glock",
          130,
          false,
          "ringAmber",
          "bigTrit",
          "Second-generation R3D with an orange front ring and bigger rear lamps.",
        ],
        [
          "px-si-nightfision-perfectdot-glock",
          "Night Fision",
          "Perfect Dot tritium night sights for Glock",
          110,
          false,
          "dome",
          "plainTrit",
          "Tritium lamps under domed lenses, with a white front ring that stands out in daylight.",
        ],
        [
          "px-si-nightfision-supp-glock",
          "Night Fision",
          "Perfect Dot suppressor-height tritium night sights for Glock",
          130,
          true,
          "dome",
          "plainTrit",
          "Tall Perfect Dot night sights with a square-notch rear for use over a suppressor.",
        ],
        [
          "pf-si-polymer",
          "Factory",
          "Polymer U-notch sights",
          10,
          false,
          "white",
          "u",
          "The plastic sights many guns ship with: white dot front, white outlined U rear.",
        ],
        [
          "pf-si-fiber-red",
          "Factory",
          "Blacked-out rear, red fibre-optic front",
          60,
          false,
          "fiberRed",
          "serrated",
          "Serrated black rear and a red light pipe up front: fast to pick up in daylight.",
        ],
        [
          "pf-si-fiber-green",
          "Factory",
          "Blacked-out rear, green fibre-optic front",
          60,
          false,
          "fiberGreen",
          "serrated",
          "Serrated black rear and a green light pipe up front.",
        ],
        [
          "pf-si-supp-fiber",
          "Factory",
          "Suppressor-height co-witness set, fibre-optic front",
          75,
          true,
          "fiberRed",
          "serrated",
          "Tall serrated rear and red fibre front that line up in the lower part of a red dot window.",
        ],
      ] satisfies SightRow[]
    ).map(
      ([id, brand, name, price, tall, front, rear, blurb]): Product => ({
        id,
        brand,
        name,
        price,
        blurb,
        p: {
          tall,
          dot: front,
          front,
          rear,
          ...(id === "pf-si-polymer" ? { body: "polymer" } : {}),
        },
      })
    ),
  ],
  { category: "sight.iron", requires: ["dovetail"] }
);

const lights = PISTOL_LIGHTS;

const capTags = (rounds: number): Pick<Product, "regulatory" | "tags"> =>
  rounds > 10
    ? {
        regulatory:
          rounds > 15
            ? ["magazine.over-10", "magazine.over-15"]
            : ["magazine.over-10"],
        tags: ["hicap"],
      }
    : {};

const magazines: Product[] = [
  ...tag(
    [
      {
        id: "pmag-15",
        regulatory: ["magazine.over-10"],
        brand: "Glock",
        name: "G19 15-round magazine",
        price: 25,
        blurb: "Standard magazine, flush with the grip.",
        specs: [["Capacity", "15"]],
        tags: ["hicap"],
        p: { rounds: 15, end: 78 },
      },
      {
        id: "pmag-17",
        regulatory: ["magazine.over-10", "magazine.over-15"],
        brand: "Glock",
        name: "G17 17-round magazine with sleeve",
        price: 40,
        blurb:
          "Full-size magazine: flush in a full-size grip, with a sleeve that extends a compact one.",
        specs: [["Capacity", "17"]],
        tags: ["hicap"],
        p: { rounds: 17, end: 94 },
      },
      {
        id: "pmag-33",
        regulatory: ["magazine.over-10", "magazine.over-15"],
        brand: "Glock",
        name: "33-round magazine",
        price: 40,
        blurb: "Extended stick magazine for the range.",
        specs: [["Capacity", "33"]],
        tags: ["hicap"],
        p: { rounds: 33, end: 176 },
      },
      {
        id: "pmag-10",
        brand: "Glock",
        name: "G19 10-round magazine",
        price: 25,
        blurb: "Ten-round magazine for restricted states.",
        specs: [["Capacity", "10"]],
        p: { rounds: 10, end: 78 },
      },
      ...(
        [
          ["px-mag-magpul-gl9-10", 10, 78],
          ["px-mag-magpul-gl9-15", 15, 78],
          ["px-mag-magpul-gl9-17", 17, 94],
          ["px-mag-magpul-gl9-21", 21, 112],
          ["px-mag-magpul-gl9-27", 27, 140],
        ] as const
      ).map(
        ([id, rounds, end]): Product => ({
          id,
          brand: "Magpul",
          name: `PMAG ${rounds} GL9 9mm magazine for Glock`,
          price: rounds > 17 ? 30 : 20,
          blurb:
            end > 94
              ? `Polymer ${rounds}-round extended magazine that runs well below the grip.`
              : `Polymer ${rounds}-round magazine with Magpul's flared floor plate.`,
          ...capTags(rounds),
          p: { rounds, end, style: "magpul" },
        })
      ),
      {
        id: "pf-mag-sub10",
        brand: "Factory",
        name: "Subcompact 10-round magazine",
        price: 25,
        blurb: "Short double-stack magazine, flush with a subcompact grip.",
        p: { rounds: 10, end: 58 },
      },
    ],
    { category: "magazine", requires: ["glock.mag.9mm"] }
  ),
  ...tag(
    [
      {
        id: "pf-mag-slim10",
        brand: "Factory",
        name: "Slimline 10-round magazine",
        price: 30,
        blurb: "Single-stack-width magazine, flush with the slimline grip.",
        p: { rounds: 10, end: 78, style: "slim" },
      },
      {
        id: "pf-mag-slim12",
        brand: "Factory",
        name: "Slimline 12-round extended magazine",
        price: 35,
        blurb:
          "Longer slimline magazine with a sleeve that gives the little finger somewhere to go.",
        ...capTags(12),
        p: { rounds: 12, end: 90, style: "slim" },
      },
    ],
    { category: "magazine" }
  ),
];

const basePads: Product[] = tag(
  (
    [
      [
        "px-bp-taran-firepower-g19-23",
        "Taran Tactical",
        "Firepower magazine base pad extension +2/+3 for Glock 19/23",
        "taran",
        3,
        45,
        "Machined aluminium pad with a forward toe; adds three rounds of 9 mm.",
      ],
      [
        "px-bp-warne-g19-plus5",
        "Warne",
        "Extended base pad +5/+4 for Glock 19/23",
        "warne5",
        5,
        40,
        "Long ribbed extension that adds five rounds of 9 mm.",
      ],
      [
        "px-bp-warne-g19-plus3",
        "Warne",
        "Extended base pad +3/+2 for Glock 19/23",
        "warne3",
        3,
        35,
        "Short ribbed extension that adds three rounds of 9 mm.",
      ],
      [
        "px-bp-springer-g19-plus3",
        "Springer Precision",
        "9mm +3 magazine extension for Glock 19, black",
        "springer",
        3,
        45,
        "Extension with a bottom that slopes up at the front, adding three rounds.",
      ],
      [
        "px-bp-tyrant-g19-plus45-red",
        "Tyrant Designs",
        "Magazine extension +4/5 for Glock 19, red",
        "tyrant",
        5,
        60,
        "Red anodised extension with pocketed sides; adds five rounds of 9 mm.",
      ],
      [
        "px-bp-hogue-g19-overmolded",
        "Hogue",
        "Overmolded rubber extension base pad for Glock 19 10/15-round magazines",
        "hogue",
        0,
        15,
        "Rubber pad with a finger rest that lengthens the grip without adding rounds.",
      ],
    ] as const
  ).map(
    ([id, brand, name, style, add, price, blurb]): Product => ({
      id,
      brand,
      name,
      price,
      blurb,
      regulatory: add ? ["magazine.over-10", "magazine.over-15"] : undefined,
      p: { style, add },
    })
  ),
  { category: "magazine.accessory", requires: ["glock.mag.9mm"] }
);

const magwells: Product[] = tag(
  [
    {
      id: "mw-zev",
      brand: "ZEV",
      name: "PRO Magwell",
      price: 70,
      blurb: "Aluminum funnel that guides the magazine in on a fast reload.",
      p: { style: "pro" },
    },
    ...(
      [
        [
          "px-mw-zev-pro-gen5-compact",
          "ZEV Technologies",
          "PRO compact one-piece magwell, Gen 5",
          "pro5",
          80,
          "One-piece flared magwell with a tail that runs up the backstrap.",
        ],
        [
          "px-mw-agency-duty-gen5",
          "Agency Arms",
          "Duty magwell for Glock Gen 5",
          "duty",
          90,
          "Modest flare for duty holsters, with a plug that fills the hollow backstrap.",
        ],
        [
          "px-mw-agency-edc-gen3",
          "Agency Arms",
          "EDC magwell for Glock Gen 3",
          "edc",
          80,
          "Small carry flare that barely lengthens the grip.",
        ],
        [
          "px-mw-strike-gen5",
          "Strike Industries",
          "Gen 5 magwell for Glock",
          "strike5",
          40,
          "Low-profile flare with ribbed sides.",
        ],
        [
          "px-mw-strike-gen3-g17",
          "Strike Industries",
          "Gen 3 magwell for Glock 17, 22, 31, 34",
          "strike3",
          40,
          "Low-profile flare for the older full-size frames, with a fuller front lip.",
        ],
        [
          "px-mw-slr-glock",
          "SLR Rifleworks",
          "Glock magwell adapter",
          "slr",
          90,
          "Big competition funnel with pocketed sides.",
        ],
        [
          "px-mw-taran-carry-gen5",
          "Taran Tactical",
          "Carry magwell for Gen 5 Glock 17/22/34/35/45, titanium gray",
          "taran",
          85,
          "Short titanium-gray carry flare.",
        ],
      ] as const
    ).map(
      ([id, brand, name, style, price, blurb]): Product => ({
        id,
        brand,
        name,
        price,
        blurb,
        p: { style },
      })
    ),
  ],
  { category: "other", requires: ["glock.g19"] }
);

const triggers: Product[] = tag(
  [
    {
      id: "pt-zev",
      brand: "ZEV",
      name: "PRO flat-face trigger",
      price: 150,
      blurb:
        "Flat aluminum shoe with a red safety tab; shorter pre-travel and a cleaner break.",
      p: { flat: true, tab: "redAnodized", shape: "flat" },
    },
    {
      id: "pt-apex",
      brand: "Apex",
      name: "Action Enhancement trigger",
      price: 110,
      blurb:
        "Flat-faced drop-in that keeps the factory safeties and smooths the pull.",
      p: { flat: true, tab: "steel", shape: "flat" },
    },
    {
      id: "pt-oem",
      brand: "Glock",
      name: "Factory trigger",
      price: 25,
      blurb: "Curved polymer trigger with the Safe Action tab, about 5.5 lb.",
      p: { flat: false, tab: "polymer", shape: "curved" },
    },
    {
      id: "px-tr-timney-alpha-gen34",
      brand: "Timney",
      name: "Alpha Competition trigger for Glock Gen 3-4",
      price: 230,
      blurb:
        "Straight, wide competition shoe that breaks at the same point every time.",
      p: { flat: true, tab: "steel", shape: "straight", shoe: "black" },
    },
    {
      id: "px-tr-timney-alpha-gen5",
      brand: "Timney",
      name: "Alpha Competition Series trigger for Glock Gen 5",
      price: 230,
      blurb: "The straight Alpha competition shoe for Gen 5 pistols.",
      p: { flat: true, tab: "steel", shape: "straight", shoe: "black" },
    },
    {
      id: "px-tr-overwatch-tac-gen14",
      brand: "Overwatch Precision",
      name: "TAC trigger for Glock Gen 1-4, black and gold",
      price: 170,
      blurb: "Flat black shoe with a hooked toe and a gold safety blade.",
      p: { flat: true, tab: "gold", shape: "hook", shoe: "black" },
    },
    {
      id: "px-tr-overwatch-tac-gen5",
      brand: "Overwatch Precision",
      name: "TAC trigger for Glock Gen 5 9mm, gun metal gray and black",
      price: 170,
      blurb: "Gray hooked flat shoe with a black safety blade, for Gen 5 guns.",
      p: { flat: true, tab: "black", shape: "hook", shoe: "aluminum" },
    },
    {
      id: "pf-tr-curved-red",
      brand: "Factory",
      name: "Curved aluminium trigger, red safety",
      price: 90,
      blurb:
        "Curved machined shoe for those who prefer the factory feel, with a red safety tab.",
      p: { flat: false, tab: "redAnodized", shape: "curved", shoe: "aluminum" },
    },
    {
      id: "pf-tr-flat-gold",
      brand: "Factory",
      name: "Flat-face trigger, gold safety",
      price: 90,
      blurb: "Flat black shoe with a gold safety tab.",
      p: { flat: true, tab: "gold", shape: "flat", shoe: "black" },
    },
  ],
  { category: "trigger", requires: ["glock.g19"] }
);

type FrameRow = readonly [
  id: string,
  name: string,
  size: string,
  end: number,
  rail: "full" | "short" | "none",
  extra: { fingers?: boolean; comp?: boolean; slim?: boolean },
  blurb: string,
];

const frames: Product[] = tag(
  (
    [
      [
        "pf-fr-compact",
        "Factory compact frame",
        "compact",
        ps.GRIP_END,
        "full",
        {},
        "Compact grip for a full three-finger hold, with a full-length accessory rail.",
      ],
      [
        "pf-fr-compact-fg",
        "Compact frame with finger grooves",
        "compact",
        ps.GRIP_END,
        "full",
        { fingers: true },
        "The older-generation compact frame, with humps between the fingers on the front strap.",
      ],
      [
        "pf-fr-sub",
        "Subcompact frame, no rail",
        "subcompact",
        58,
        "none",
        {},
        "Short two-finger grip for deep concealment; the dust cover has no accessory rail.",
      ],
      [
        "pf-fr-sub-rail",
        "Subcompact frame with one-slot rail",
        "subcompact",
        58,
        "short",
        {},
        "Short two-finger grip with a single-slot rail under the dust cover.",
      ],
      [
        "pf-fr-full",
        "Full-size frame",
        "full",
        94,
        "full",
        {},
        "Longer grip that takes 17-round magazines flush.",
      ],
      [
        "pf-fr-full-fg",
        "Full-size frame with finger grooves",
        "full",
        94,
        "full",
        { fingers: true },
        "The older-generation full-size frame with finger grooves on the front strap.",
      ],
      [
        "pf-fr-comp",
        "Full-size competition frame, flared magwell and extended beavertail",
        "full",
        94,
        "full",
        { comp: true },
        "Full-size grip with a magwell funnel moulded in and a longer beavertail for a high hold.",
      ],
      [
        "pf-fr-slim",
        "Slimline compact frame",
        "compact",
        ps.GRIP_END,
        "none",
        { slim: true },
        "Single-stack-width compact: noticeably thinner in the hand, no rail.",
      ],
      [
        "pf-fr-slim-rail",
        "Slimline compact frame with rail",
        "compact",
        ps.GRIP_END,
        "short",
        { slim: true },
        "The slimline frame with a short rail for the small lights made for it.",
      ],
    ] satisfies FrameRow[]
  ).map(
    ([id, name, size, end, rail, extra, blurb]): Product => ({
      id,
      brand: "Factory",
      name,
      price: 0,
      blurb,
      p: { size, end, rail, ...extra },
    })
  ),
  { category: "action.part" }
);

const backPlates: Product[] = tag(
  (
    [
      ["pf-bp-red", "Aluminium slide back plate, red", "red"],
      ["pf-bp-gold", "Aluminium slide back plate, gold", "gold"],
      ["pf-bp-alu", "Aluminium slide back plate, bare", "aluminum"],
      ["pf-bp-black", "Aluminium slide back plate, black", "black"],
      [
        "pf-bp-engraved",
        "Stainless slide back plate, engraved border",
        "engraved",
      ],
    ] as const
  ).map(
    ([id, name, style]): Product => ({
      id,
      brand: "Factory",
      name,
      price: style === "engraved" ? 35 : 20,
      blurb:
        style === "engraved"
          ? "Stainless cover for the back of the slide with an engraved-look border and centre diamond."
          : "Machined cover for the back of the slide: a small splash of colour where the polymer plate was.",
      p: { style },
    })
  ),
  { category: "other", requires: ["glock.g19"] }
);

const controls: Product[] = tag(
  [
    {
      id: "pf-ctl-glock-stop",
      brand: "Glock",
      name: "Extended slide stop lever",
      price: 20,
      blurb: "Factory lever with a longer, prouder thumb pad.",
      p: { stop: "ext", catch: "std" },
    },
    {
      id: "pf-ctl-glock-catch",
      brand: "Glock",
      name: "Extended magazine catch",
      price: 15,
      blurb: "Factory catch that stands further out of the frame.",
      p: { stop: "std", catch: "ext" },
    },
    {
      id: "pf-ctl-ext-both",
      brand: "Factory",
      name: "Extended slide stop and magazine catch",
      price: 35,
      blurb: "Both factory extended controls together.",
      p: { stop: "ext", catch: "ext" },
    },
    {
      id: "pf-ctl-vickers-stop",
      brand: "Tango Down",
      name: "Vickers Tactical slide stop",
      price: 25,
      blurb: "Large serrated paddle that is easy to find with a gloved thumb.",
      p: { stop: "large", catch: "std" },
    },
    {
      id: "pf-ctl-vickers-catch",
      brand: "Tango Down",
      name: "Vickers Tactical magazine release",
      price: 25,
      blurb: "Oversized textured release button for fast reloads.",
      p: { stop: "std", catch: "large" },
    },
  ],
  { category: "action.part", requires: ["glock.g19"] }
);

const guideRods: Product[] = tag(
  [
    {
      id: "pf-gr-steel",
      brand: "Factory",
      name: "Captive steel guide rod assembly",
      price: 30,
      blurb: "Factory steel rod with the spring held captive on it.",
      p: { rod: "steel" },
    },
    {
      id: "pf-gr-polymer",
      brand: "Factory",
      name: "Captive polymer guide rod assembly",
      price: 15,
      blurb: "The older polymer-rod factory assembly.",
      p: { rod: "polymer" },
    },
    {
      id: "pf-gr-stainless",
      brand: "Factory",
      name: "Stainless steel guide rod, non-captive",
      price: 40,
      blurb:
        "Solid stainless rod whose rounded tip shows under the barrel at the muzzle.",
      p: { rod: "stainless" },
    },
    {
      id: "pf-gr-tungsten",
      brand: "Factory",
      name: "Tungsten guide rod, non-captive",
      price: 90,
      blurb:
        "Heavy rod that adds weight under the muzzle to soak up recoil; its screw cap shows at the front.",
      p: { rod: "tungsten" },
    },
  ],
  { category: "spring" }
);

const CORE = "Core parts";
const SIGHTS = "Optics & sights";
const LIGHTS = "Lights & lasers";
const GRIP = "Grips & support";

const slots: SlotDef[] = [
  {
    id: "slide",
    offers: ["glock.g19"],
    label: "Slide",
    section: CORE,
    options: slides,
    defaultId: "sl-zev",
    optional: false,
  },
  {
    id: "barrel",
    offers: ["glock.g19"],
    label: "Barrel",
    section: CORE,
    options: barrels,
    defaultId: "bb-flush",
    optional: false,
    hint: "Must match the slide's length class.",
  },
  {
    id: "muzzle",
    offers: ["thread.1/2x28"],
    label: "Muzzle device",
    section: CORE,
    options: muzzles,
    defaultId: null,
    optional: true,
    hint: "Screws onto a threaded barrel.",
  },
  {
    id: "frame",
    offers: ["glock.g19"],
    label: "Frame",
    section: CORE,
    options: frames,
    defaultId: "pf-fr-compact",
    optional: false,
    hint: "Grip size, rail and generation details of the frame.",
  },
  {
    id: "trigger",
    offers: ["glock.g19"],
    label: "Trigger",
    section: CORE,
    options: triggers,
    defaultId: "pt-zev",
    optional: false,
  },
  {
    id: "guideRod",
    offers: ["glock.g19"],
    label: "Guide rod",
    section: CORE,
    options: guideRods,
    defaultId: "pf-gr-steel",
    optional: false,
    hint: "Rod the recoil spring rides on, under the barrel.",
  },
  {
    id: "controls",
    offers: ["glock.g19"],
    label: "Extended controls",
    section: CORE,
    options: controls,
    defaultId: null,
    optional: true,
    hint: "Slide stop and magazine catch; empty keeps the factory parts.",
  },
  {
    id: "backplate",
    offers: ["glock.g19"],
    label: "Slide back plate",
    section: CORE,
    options: backPlates,
    defaultId: null,
    optional: true,
    hint: "Replaces the polymer cover at the back of the slide.",
  },
  {
    id: "magazine",
    offers: ["glock.mag.9mm"],
    label: "Magazine",
    section: CORE,
    options: magazines,
    defaultId: "pmag-15",
    optional: true,
  },
  {
    id: "baseplate",
    offers: ["glock.mag.9mm"],
    label: "Magazine base pad",
    section: CORE,
    options: basePads,
    defaultId: null,
    optional: true,
    hint: "Replaces the floor plate of a Glock 19-length magazine.",
  },
  {
    id: "optic",
    offers: ["footprint.rmr"],
    label: "Optic",
    section: SIGHTS,
    options: optics,
    defaultId: "po-507c",
    optional: true,
  },
  {
    id: "sights",
    offers: ["dovetail"],
    label: "Iron sights",
    section: SIGHTS,
    options: sights,
    defaultId: "ps-supp",
    optional: false,
  },
  {
    id: "light",
    offers: ["rail.glock"],
    label: "Weapon light",
    section: LIGHTS,
    options: lights,
    defaultId: "pl-tlr7",
    optional: true,
  },
  {
    id: "magwell",
    offers: ["glock.g19"],
    label: "Magwell",
    section: GRIP,
    options: magwells,
    defaultId: "mw-zev",
    optional: true,
  },
];

const bySlot: Record<string, Record<string, Product>> = {};
for (const s of slots) {
  bySlot[s.id] = {};
  for (const o of s.options) bySlot[s.id][o.id] = o;
}

function pick(build: Build, slotId: string): Product | undefined {
  const id = build.picks[slotId];
  if (!id) return undefined;
  // options added after this index was built (catalog/topOptics.ts) are looked up in their slot
  return (
    bySlot[slotId]?.[id] ??
    slots.find((s) => s.id === slotId)?.options.find((o) => o.id === id)
  );
}

/* ------------------------------------------------------------------ */
/* fit rules                                                           */
/* ------------------------------------------------------------------ */

const num = (p: Product | undefined, key: string, fallback: number) => {
  const v = p?.p?.[key];
  return typeof v === "number" ? v : fallback;
};
const lengthOf = (p: Product | undefined) => num(p, "lengthIn", 4);
const inch = (L: number) => `${L.toFixed(1)}"`;
const isFactory = (p: Product) => p.brand === "Factory" || p.brand === "Glock";

const frameOf = (build: Build) =>
  pick(build, "frame") ?? bySlot.frame["pf-fr-compact"];
const slideOf = (build: Build) => pick(build, "slide") ?? slides[1];
const isSlim = (build: Build) => !!frameOf(build).p?.slim;
const gripEnd = (build: Build) => num(frameOf(build), "end", ps.GRIP_END);
const railOf = (build: Build) =>
  (frameOf(build).p?.rail as "full" | "short" | "none" | undefined) ?? "full";

function magProblem(build: Build, mag: Product): string | null {
  const slimMag = mag.p?.style === "slim";
  if (isSlim(build) && !slimMag)
    return "Double-stack magazine: too wide for the slimline grip";
  if (!isSlim(build) && slimMag)
    return "Single-stack magazine for the slimline frame only";
  if (num(mag, "end", 78) < gripEnd(build))
    return "Shorter than this grip: it would sit up inside the frame";
  return null;
}

function padProblem(build: Build): string | null {
  const mag = pick(build, "magazine");
  if (!mag) return "Fit a magazine first";
  if (mag.brand !== "Glock" || num(mag, "end", 0) !== ps.GRIP_END)
    return "Fits Glock 19-length factory magazines only";
  return null;
}

function blocked(
  build: Build,
  slotId: string,
  product: Product
): string | null {
  const slide = slideOf(build);
  const slim = isSlim(build);
  switch (slotId) {
    case "muzzle":
      if (slide.p?.style === "hypercomp")
        return "The Hypercomp slide already has a compensator";
      if (!pick(build, "barrel")?.p?.threaded) return "Needs a threaded barrel";
      if (slim && product.tags?.includes("slideProfile"))
        return "Shaped for a double-stack slide; it would overhang the slimline slide";
      return null;
    case "slide":
      if (slim && !isFactory(product))
        return "Made for the double-stack Glock 19, not the slimline frame";
      return null;
    case "barrel": {
      const want = lengthOf(slide);
      if (lengthOf(product) !== want)
        return `A ${inch(lengthOf(product))} class barrel; this slide takes ${inch(want)}`;
      if (slim && !isFactory(product))
        return "Made for double-stack Glock slides, not the slimline";
      if (slide.p?.style === "hypercomp" && product.p?.threaded)
        return "The Hypercomp kit runs a flush, ported barrel";
      return null;
    }
    case "optic":
      if (!slide.p?.optic) return "This slide has no optic cut";
      return null;
    case "light": {
      const rail = railOf(build);
      if (rail === "none") return "This frame has no accessory rail";
      if (rail === "short")
        return "The one-slot rail takes small lights made for it, not this one";
      return null;
    }
    case "magazine":
      return magProblem(build, product);
    case "baseplate":
      return padProblem(build);
    case "magwell":
      if (frameOf(build).p?.comp) return "This frame has a magwell moulded in";
      if (slim) return "Made for double-stack frames";
      if (gripEnd(build) < ps.GRIP_END)
        return "Made for compact and full-size grips";
      return null;
    case "backplate":
    case "controls":
      if (slim) return "Made for double-stack Glock pistols";
      return null;
    default:
      return null;
  }
}

/** Factory slide of a class, keeping the optic cut and serration choice where one exists. */
function factorySlide(L: number, optic: boolean): Product {
  const fits = slides.filter((s) => isFactory(s) && lengthOf(s) === L);
  return (
    fits.find((s) => !!s.p?.optic === optic && s.p?.front !== false) ??
    fits.find((s) => !!s.p?.optic === optic) ??
    fits[0]
  );
}

function factoryBarrel(L: number, threaded: boolean): Product {
  return (
    factoryBarrels.find(
      (b) => lengthOf(b) === L && !!b.p?.threaded === threaded
    ) ??
    factoryBarrels.find((b) => lengthOf(b) === L && !b.p?.threaded) ??
    factoryBarrels[0]
  );
}

/** Flush factory magazine for a frame. */
function flushMag(build: Build): Product {
  if (isSlim(build)) return bySlot.magazine["pf-mag-slim10"];
  const E = gripEnd(build);
  if (E < ps.GRIP_END) return bySlot.magazine["pf-mag-sub10"];
  if (E > ps.GRIP_END) return bySlot.magazine["pmag-17"];
  return bySlot.magazine["pmag-15"];
}

function reconcile(build: Build): { build: Build; changes: string[] } {
  const changes: string[] = [];
  const picks = { ...build.picks };
  const next = { ...build, picks };
  const drop = (slotId: string, why: string) => {
    const p = pick(next, slotId);
    if (!p) return;
    picks[slotId] = null;
    changes.push(`${p.name} removed: ${why}`);
  };

  if (!pick(next, "frame")) picks.frame = "pf-fr-compact";
  const slim = isSlim(next);

  let slide = slideOf(next);
  if (slim && !isFactory(slide)) {
    const s = factorySlide(lengthOf(slide), !!slide.p?.optic);
    picks.slide = s.id;
    changes.push(
      `${slide.name} swapped for the ${s.name}: aftermarket double-stack slides do not fit the slimline frame.`
    );
    slide = s;
  }

  let barrel = pick(next, "barrel") ?? barrels[0];
  if (lengthOf(barrel) !== lengthOf(slide)) {
    const slideIsDefault = (build.picks.slide ?? "sl-zev") === "sl-zev";
    const barrelIsDefault = barrel.id === "bb-flush";
    if (slideIsDefault && !barrelIsDefault && !slim) {
      // a barrel chosen on the default slide sets the size: the slide follows it
      const s = factorySlide(lengthOf(barrel), !!slide.p?.optic);
      picks.slide = s.id;
      changes.push(
        `${slide.name} swapped for the ${s.name} to fit the ${inch(lengthOf(barrel))} barrel.`
      );
      slide = s;
    } else {
      const b = factoryBarrel(lengthOf(slide), !!barrel.p?.threaded);
      picks.barrel = b.id;
      changes.push(
        `${barrel.name} swapped for the ${b.name} to fit the ${inch(lengthOf(slide))} slide.`
      );
      barrel = b;
    }
  }
  if (slim && !isFactory(barrel)) {
    const b = factoryBarrel(lengthOf(slide), !!barrel.p?.threaded);
    picks.barrel = b.id;
    changes.push(
      `${barrel.name} swapped for the ${b.name}: it is made for double-stack slides.`
    );
    barrel = b;
  }
  if (slide.p?.style === "hypercomp" && barrel.p?.threaded) {
    const b = barrels[0];
    picks.barrel = b.id;
    changes.push(
      `${barrel.name} swapped for the ${b.name}: the Hypercomp kit runs a flush barrel.`
    );
    barrel = b;
  }

  const muzzle = pick(next, "muzzle");
  if (muzzle) {
    const why = blocked(next, "muzzle", muzzle);
    if (why)
      drop(
        "muzzle",
        why === "Needs a threaded barrel"
          ? "a flush barrel has no threads to mount it on."
          : `${why.toLowerCase()}.`
      );
  }
  if (pick(next, "optic") && !slide.p?.optic)
    drop("optic", "this slide has no optic cut.");
  const light = pick(next, "light");
  if (light && blocked(next, "light", light))
    drop("light", "the frame has no rail it fits.");

  const mag = pick(next, "magazine");
  if (mag && magProblem(next, mag)) {
    const m = flushMag(next);
    picks.magazine = m.id;
    changes.push(
      `${mag.name} swapped for the ${m.name} to fit the ${frameOf(next).name.toLowerCase()}.`
    );
  }
  if (pick(next, "baseplate") && padProblem(next))
    drop("baseplate", "it fits Glock 19-length factory magazines only.");
  for (const slotId of ["magwell", "backplate", "controls"]) {
    const p = pick(next, slotId);
    const why = p && blocked(next, slotId, p);
    if (why) drop(slotId, `${why.toLowerCase()}.`);
  }
  return { build: next, changes };
}

/* ------------------------------------------------------------------ */
/* assembly                                                            */
/* ------------------------------------------------------------------ */

const SLIDE = "Slide assembly";
const BARREL = "Barrel & recoil";
const FRAME = "Frame";
const FCG = "Fire control";
const ACC = "Accessories";

const P = ps.PISTOL;

/** Extent of an accessory model along X, in its own frame. */
function extentX(geo: PartGeo): [number, number] {
  let lo = Number.POSITIVE_INFINITY;
  let hi = Number.NEGATIVE_INFINITY;
  for (const piece of geo) {
    if (!piece.geo.boundingBox) piece.geo.computeBoundingBox();
    const b = piece.geo.boundingBox;
    if (!b) continue;
    lo = Math.min(lo, b.min.x);
    hi = Math.max(hi, b.max.x);
  }
  return [lo, hi];
}

const SLIM_M = new THREE.Matrix4().makeScale(1, 1, ps.SLIM);

/** A memoised part, squeezed to slimline width when the frame is single-stack. */
function part(key: string, slim: boolean, build: () => PartGeo): PartGeo {
  const geo = memo(key, build);
  return slim ? memo(`${key}/slim`, () => movedPart(geo, SLIM_M)) : geo;
}

/** The same shape in another fixed material. */
function recolor(key: string, geo: PartGeo, from: MatKey, to: MatKey): PartGeo {
  return memo(`${key}/as-${to}`, () =>
    geo.map((p) => (p.mat === from ? { ...p, mat: to } : p))
  );
}

function assemble(build: Build): Assembly {
  const parts: PartInstance[] = [];
  const notes: BuildNote[] = [];

  const add = (
    key: string,
    name: string,
    group: string,
    blurb: string,
    geo: PartGeo,
    explode: Vec3,
    extra: Partial<PartInstance> = {}
  ) => {
    parts.push({
      key,
      name,
      group,
      blurb,
      geo,
      explode,
      at: [0, 0, 0],
      ...extra,
    });
  };
  const fromSlot = (slot: string, product: Product) => ({ slot, product });

  const frameP = frameOf(build);
  const slim = !!frameP.p?.slim;
  const E = gripEnd(build);
  const rail = railOf(build);
  const fingers = !!frameP.p?.fingers;
  const compFrame = !!frameP.p?.comp;

  const slide = slideOf(build);
  const L = lengthOf(slide);
  const dL = ps.classShift(L);
  const barrel = pick(build, "barrel") ?? barrels[0];
  const threaded = !!barrel.p?.threaded;
  const muzzle = threaded ? pick(build, "muzzle") : undefined;
  const trig = pick(build, "trigger") ?? triggers[0];
  const mag = pick(build, "magazine");
  const pad = mag ? pick(build, "baseplate") : undefined;
  const optic = slide.p?.optic ? pick(build, "optic") : undefined;
  const irons = pick(build, "sights") ?? sights[0];
  const light = rail === "full" ? pick(build, "light") : undefined;
  const magwell = compFrame ? undefined : pick(build, "magwell");
  const rod = pick(build, "guideRod") ?? guideRods[0];
  const ctl = pick(build, "controls");
  const back = pick(build, "backplate");
  const w = slim ? "/slim" : "";

  /* slide assembly */
  const style = slide.p?.style as ps.SlideStyle;
  const hasCut = !!slide.p?.optic;
  const front = slide.p?.front !== false;
  const slideKey = `pistol/slide/${style}/${dL}/${hasCut}/${front}`;
  let slideGeo = part(slideKey, slim, () =>
    ps.slide(style, { dL, optic: hasCut, front })
  );
  if (slide.p?.mat === "stainless")
    slideGeo = recolor(slideKey + w, slideGeo, "slide", "stainless");
  add(
    "slide",
    "Slide",
    SLIDE,
    `Rides on the frame rails and cycles with every shot: it extracts the empty case, cocks the striker and strips the next round from the magazine.${style === "hypercomp" ? " This one carries its own compensator at the nose." : ""}`,
    slideGeo,
    [30, 82, 0],
    fromSlot("slide", slide)
  );
  add(
    "striker",
    "Striker assembly",
    SLIDE,
    "Spring-loaded firing pin. The trigger bar holds it partly cocked, then releases it to fire the cartridge.",
    memo("pistol/striker", ps.striker),
    [-62, 82, 0]
  );
  if (back) {
    const bs = back.p?.style as ps.BackPlateStyle;
    add(
      "slide-cover-plate",
      "Slide back plate",
      SLIDE,
      `${back.blurb} Slides off the back of the slide to get the striker and extractor parts out.`,
      memo(`pistol/backplate/${bs}`, () => ps.backPlate(bs)),
      [-84, 82, 0],
      fromSlot("backplate", back)
    );
  } else {
    add(
      "slide-cover-plate",
      "Slide cover plate",
      SLIDE,
      "Slides off the back of the slide to get the striker and extractor parts out.",
      part("pistol/coverplate", slim, ps.slideCoverPlate),
      [-84, 82, 0]
    );
  }
  add(
    "extractor",
    "Extractor",
    SLIDE,
    "Claw that hooks the case rim and pulls the fired case out of the chamber.",
    part("pistol/extractor", slim, ps.extractor),
    [30, 82, 46]
  );
  const tall = !!irons.p?.tall;
  const dot = irons.p?.dot as ps.SightDot;
  const frontDot = (irons.p?.front as ps.SightDot | undefined) ?? dot;
  const rearDot = (irons.p?.rear as ps.SightDot | undefined) ?? dot;
  const body = (irons.p?.body as MatKey | undefined) ?? "steel";
  add(
    "rear-sight",
    "Rear sight",
    SLIDE,
    `Rear notch of the ${irons.name}.${tall && optic ? " Tall enough to line up through the optic window if the dot ever fails." : ""}`,
    part(`pistol/rear/${tall}/${rearDot}/${body}`, slim, () =>
      ps.rearSight(tall, rearDot, body)
    ),
    [14, 122, 0],
    fromSlot("sights", irons)
  );
  add(
    "front-sight",
    "Front sight",
    SLIDE,
    `Front blade of the ${irons.name}. Centre it in the rear notch, level across the top.`,
    part(`pistol/front/${tall}/${frontDot}/${body}`, slim, () =>
      ps.frontSight(tall, frontDot, body)
    ),
    [42, 122, 0],
    { at: [dL, 0, 0] }
  );
  if (optic) {
    const m = accessory(optic.p?.model as string);
    add("optic", "Optic", ACC, optic.blurb, m.geo, [30, 150, 0], {
      ...fromSlot("optic", optic),
      at: [(P.DECK_X0 + P.DECK_X1) / 2, P.DECK_Y, 0],
      emitters: m.emitters,
    });
  } else if (hasCut) {
    add(
      "optic-cover",
      "Optic cover plate",
      SLIDE,
      "Fills the optic cut when no red dot is mounted. Two screws and it comes off.",
      part("pistol/opticcover", slim, ps.opticCoverPlate),
      [30, 128, 0]
    );
  }

  /* barrel and recoil */
  const flute = (barrel.p?.flute as ps.BarrelFlute | undefined) ?? "none";
  const bmat = (barrel.p?.mat as MatKey | undefined) ?? "barrel";
  add(
    "barrel",
    "Barrel",
    BARREL,
    `${threaded ? "Extended and threaded for a muzzle device. " : ""}The squared chamber hood locks up into the ejection port; on firing the barrel tilts down to unlock from the slide.`,
    memo(`pistol/barrel/${threaded}/${!muzzle}/${dL}/${flute}/${bmat}`, () =>
      ps.barrel(threaded, !muzzle, { dL, flute, mat: bmat })
    ),
    [62, 38, 0],
    fromSlot("barrel", barrel)
  );
  const rodKind = (rod.p?.rod as ps.GuideRod | undefined) ?? "steel";
  add(
    "recoil-spring",
    "Recoil spring assembly",
    BARREL,
    `${rodKind === "steel" || rodKind === "polymer" ? "Captive spring" : "Spring"} on a ${rodKind} guide rod under the barrel. It slows the slide on the way back and drives it forward again.`,
    memo(`pistol/recoil/${dL}/${rodKind}`, () => ps.recoilSpring(dL, rodKind)),
    [78, 8, 0],
    fromSlot("guideRod", rod)
  );
  if (muzzle) {
    const ms = muzzle.p?.style as ps.PistolMuzzle;
    add(
      "muzzle",
      "Muzzle device",
      BARREL,
      muzzle.blurb,
      memo(`pistol/muzzle/${ms}`, () => ps.muzzleDevice(ms)),
      [112, 38, 0],
      { ...fromSlot("muzzle", muzzle), at: [dL, 0, 0] }
    );
  }

  /* frame */
  add(
    "frame",
    "Frame",
    FRAME,
    "Polymer receiver: the serialised part, and legally the firearm. Grip, trigger guard and accessory rail are moulded in one piece.",
    memo(
      `pistol/frame/${E}/${dL}/${rail}/${fingers}/${compFrame}/${slim}`,
      () => ps.frame({ end: E, dL, rail, fingers, comp: compFrame, slim })
    ),
    [0, -15, 0],
    fromSlot("frame", frameP)
  );
  add(
    "locking-block",
    "Locking block",
    FRAME,
    "Steel insert the barrel lug cams against to drop the barrel out of lock-up.",
    part("pistol/lockblock", slim, ps.lockingBlock),
    [22, 4, 0]
  );
  const stop = (ctl?.p?.stop as ps.ControlSize | undefined) ?? "std";
  const katch = (ctl?.p?.catch as ps.ControlSize | undefined) ?? "std";
  add(
    "slide-stop",
    "Slide stop lever",
    FRAME,
    "Locks the slide open after the last round. Thumb it down, or pull the slide back, to release.",
    part(`pistol/slidestop/${stop}`, slim, () => ps.slideStop(stop)),
    [0, -15, -48],
    ctl && stop !== "std" ? fromSlot("controls", ctl) : {}
  );
  add(
    "slide-lock",
    "Slide lock",
    FRAME,
    "Takedown tabs. Pull both down and the slide runs forward off the frame.",
    part("pistol/slidelock", slim, ps.slideLock),
    [0, -15, 52]
  );
  add(
    "mag-catch",
    "Magazine catch",
    FRAME,
    "Button behind the trigger guard. Press to drop the magazine.",
    memo(`pistol/magcatch/${katch}/${slim}`, () =>
      ps.magCatch(katch, ps.catchFace(slim))
    ),
    [0, -15, -48],
    ctl && stop === "std" ? fromSlot("controls", ctl) : {}
  );
  add(
    "frame-pins",
    "Frame pins",
    FRAME,
    "Trigger pin, locking block pin and trigger housing pin: the only fasteners in the frame.",
    part("pistol/pins", slim, ps.framePins),
    [0, -15, 78]
  );
  const drop = (mm: number): Vec3 => [
    ps.GRIP_AXIS[0] * mm,
    ps.GRIP_AXIS[1] * mm - 15,
    0,
  ];
  if (mag) {
    const end = num(mag, "end", ps.GRIP_END);
    const ms = (mag.p?.style as ps.MagStyle | undefined) ?? "glock";
    const plate = pad
      ? "none"
      : (magwell || compFrame) && end === E
        ? "ext"
        : "std";
    add(
      "magazine",
      "Magazine",
      FRAME,
      `${ms === "slim" ? "Single-stack-width" : "Double-stack"} magazine that feeds from inside the grip.${plate === "ext" ? " Shown with a deeper floor plate so it seats through the magwell." : ""}`,
      memo(`pistol/mag/${end}/${E}/${ms}/${plate}`, () =>
        ps.magazine({ end, grip: E, style: ms, plate })
      ),
      drop(165),
      fromSlot("magazine", mag)
    );
    if (pad) {
      const bs = pad.p?.style as ps.BasePadStyle;
      add(
        "base-pad",
        "Base pad extension",
        FRAME,
        `${pad.blurb} It replaces the magazine's floor plate and lengthens the body.`,
        memo(`pistol/basepad/${end}/${bs}`, () => ps.basePad(end, bs)),
        drop(200),
        fromSlot("baseplate", pad)
      );
    }
  }
  if (magwell) {
    const ws = (magwell.p?.style as ps.MagwellStyle | undefined) ?? "pro";
    add(
      "magwell",
      "Magwell",
      FRAME,
      magwell.blurb,
      memo(`pistol/magwell/${ws}/${E}`, () => ps.magwell(ws, E)),
      drop(34),
      fromSlot("magwell", magwell)
    );
  }

  /* fire control */
  const shape =
    (trig.p?.shape as ps.TriggerShape | undefined) ??
    (trig.p?.flat ? "flat" : "curved");
  const tab = trig.p?.tab as MatKey;
  const shoe =
    (trig.p?.shoe as MatKey | undefined) ??
    (shape === "curved" ? "polymer" : "steel");
  add(
    "trigger",
    "Trigger",
    FCG,
    "The tab in the face is a safety: the trigger only moves when the tab is pressed first.",
    memo(`pistol/trigger/${shape}/${tab}/${shoe}`, () =>
      ps.trigger(shape, tab, shoe)
    ),
    [0, -15, 52],
    fromSlot("trigger", trig)
  );
  add(
    "trigger-bar",
    "Trigger bar",
    FCG,
    "Links the trigger to the striker. Its rear tab finishes cocking the striker, then drops away to release it.",
    part("pistol/triggerbar", slim, ps.triggerBar),
    [0, 14, 0]
  );
  add(
    "trigger-housing",
    "Trigger housing and ejector",
    FCG,
    "Holds the connector that sets the pull weight. The steel ejector kicks the empty case out through the port.",
    part("pistol/housing", slim, ps.triggerHousing),
    [-14, 8, 0]
  );

  /* weapon light */
  const span = ps.railSpan(dL, rail);
  if (light && span) {
    const m = accessory(light.p?.model as string);
    const [rear] = extentX(m.geo);
    // tuck the switches against the trigger guard, as far as the rail allows
    const want = P.GUARD_FRONT + 1.5 - rear;
    const lo = span[0] - m.span[0];
    const hi = span[1] - m.span[1];
    const x = lo > hi ? (lo + hi) / 2 : Math.max(lo, Math.min(hi, want));
    add("light", "Weapon light", ACC, light.blurb, m.geo, [44, -84, 0], {
      ...fromSlot("light", light),
      at: [x, P.RAIL_Y, 0],
      roll: 180,
      emitters: m.emitters,
    });
  }

  /* notes ------------------------------------------------------------ */
  if (muzzle?.tags?.includes("nfa")) {
    notes.push({
      level: "warn",
      text: "Suppressors are NFA items: they transfer through a licensed dealer with ATF approval, and are not legal in every state.",
    });
  }
  if (threaded) {
    notes.push({
      level: "info",
      text: "Threaded pistol barrels are restricted in some states. Check local law before ordering.",
    });
  }
  const added = num(pad, "add", 0);
  if (mag && (mag.tags?.includes("hicap") || added)) {
    const total = num(mag, "rounds", 0) + added;
    notes.push({
      level: "info",
      text: added
        ? `With the ${pad?.name} the magazine holds about ${total} rounds. Some states cap magazine capacity at 10 or 15 rounds, and some ban extensions that raise it. Check local law before ordering.`
        : `Some states cap magazine capacity at 10 or 15 rounds. Check local law before ordering the ${mag.name}.`,
    });
  }
  if (optic && !tall) {
    notes.push({
      level: "info",
      text: "Standard-height sights sit below most optic windows. Pick a suppressor-height set if you want backup irons you can see through the dot.",
    });
  }

  const magBottom = ps.gripPt(E + 14, 25);
  const anchors = slotAnchors(slots, parts, {
    sides: {
      slide: "right",
      barrel: "front",
      muzzle: "front",
      trigger: "bottom",
      magazine: "bottom",
      baseplate: "bottom",
      magwell: "rear",
      light: "top",
      backplate: "rear",
      controls: "left",
    },
    fixed: {
      frame: [...ps.gripPt(40, 25), -24] as Vec3,
      guideRod: [178 + dL, P.SPRING_Y - 9, 0],
    },
    empty: {
      muzzle: [182 + dL, 8, 0],
      optic: [38, 18, 0],
      light: [144 + dL, -44, 0],
      magazine: [22, -112, 0],
      baseplate: [magBottom[0], magBottom[1] - 6, 0],
      magwell: [10, -112, 0],
      backplate: [-12, -3, 0],
      controls: [62, -17, -26],
    },
  });

  return { parts, notes, anchors };
}

export const PISTOL: PlatformDef = {
  id: "pistol",
  name: "Striker-fired pistol",
  short: "Pistol",
  blurb:
    "Compact 9 mm in the Glock 19 pattern, the most accessorised handgun there is.",
  slots,
  finishZones: [
    {
      id: "slide",
      label: "Slide",
      options: ["nitride", "stainless", "bronze", "tungsten", "fde", "odg"],
      defaultId: "nitride",
    },
    {
      id: "frame",
      label: "Frame",
      options: ["black", "bronze", "fde", "odg", "wolf"],
      defaultId: "bronze",
    },
    {
      id: "barrel",
      label: "Barrel",
      options: ["nitride", "stainless", "tin", "copper"],
      defaultId: "tin",
    },
  ],
  groups: [SLIDE, BARREL, FRAME, FCG, ACC],
  base: {
    label: "Frame and small parts",
    detail:
      "Stripped frame, slide completion kit, lower parts kit, recoil spring assembly",
    price: 260,
  },
  blocked,
  reconcile,
  assemble,
};
