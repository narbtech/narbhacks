import { accessory } from "../geometry/accessories";
import { type MatKey, memo, type PartGeo, type Vec3 } from "../geometry/kit";
import * as rf from "../geometry/rimfire";
import type {
  Assembly,
  Build,
  BuildNote,
  PartInstance,
  PlatformDef,
  Product,
  SlotDef,
} from "../types";
import { BIPODS, RIFLE_OPTICS, tag } from "./shared";

/* ------------------------------------------------------------------ */
/* catalog                                                             */
/* ------------------------------------------------------------------ */

/** Barrel parameters the geometry reads, for barrels built by specification. */
function spec(
  profile: rf.BarrelProfile,
  lengthIn: number,
  o: Partial<{
    threaded: boolean;
    fluted: boolean;
    sleeve: rf.BarrelSleeve;
    mat: MatKey;
    sleeveMat: MatKey;
  }> = {}
): Record<string, string | number | boolean> {
  return {
    style: "spec",
    profile,
    lengthIn,
    len: lengthIn,
    threaded: o.threaded ?? false,
    fluted: o.fluted ?? false,
    sleeve: o.sleeve ?? "none",
    mat: o.mat ?? "metal",
    sleeveMat: o.sleeveMat ?? "black",
  };
}

const actions: Product[] = tag(
  [
    {
      id: "rf-act-semi",
      brand: "Factory",
      name: "Semi-automatic blowback receiver",
      price: 0,
      blurb:
        "The 10/22 layout: a blowback bolt worked by a charging handle under the ejection port.",
      p: { action: "semi" },
    },
    {
      id: "rf-act-takedown",
      brand: "Factory",
      name: "Takedown semi-automatic receiver",
      price: 60,
      blurb:
        "Same action, but the barrel and forend twist off the receiver at a locking ring so the rifle packs in two halves.",
      p: { action: "takedown" },
    },
    {
      id: "rf-act-bolt",
      brand: "Factory",
      name: "Bolt-action receiver",
      price: 120,
      blurb:
        "Manually operated bolt with the handle and shroud at the back, in the manner of a rimfire target or hunting rifle.",
      p: { action: "bolt" },
    },
  ],
  { category: "action.part" }
);

const stocks: Product[] = tag(
  [
    {
      id: "rf-st-hardwood",
      brand: "Ruger",
      name: "10/22 Carbine hardwood stock",
      price: 90,
      blurb:
        "The classic: a one-piece hardwood stock with a curved butt plate and a barrel band at the forend.",
      tags: ["band", "wood", "semi"],
      p: { style: "carbine", size: "full" },
    },
    {
      id: "rf-st-synthetic",
      brand: "Ruger",
      name: "10/22 Carbine black synthetic stock",
      price: 60,
      blurb:
        "Weatherproof black polymer in the carbine shape, with moulded grip panels and the barrel band.",
      tags: ["band", "semi"],
      p: { style: "synthetic", size: "full" },
    },
    {
      id: "rf-st-hunterx22",
      brand: "Magpul",
      name: "Hunter X-22 stock",
      price: 160,
      blurb:
        "Reinforced polymer stock with a removable cheek riser, length-of-pull spacers and M-LOK slots on the forend.",
      tags: ["mlok", "bull", "semi"],
      p: { style: "hunter", size: "full" },
    },
    {
      id: "rf-st-thumbhole",
      brand: "Boyds",
      name: "Rimfire Thumbhole laminate stock",
      price: 200,
      blurb:
        "Laminated hardwood target stock with a thumbhole grip, raised comb and a wide forend channelled for a bull barrel.",
      tags: ["bull", "laminate", "semi"],
      p: { style: "thumbhole", size: "full" },
    },
    {
      id: "rf-st-youth",
      brand: "Factory",
      name: "Youth / compact hardwood stock, short length of pull",
      price: 90,
      blurb:
        "The carbine stock with a shorter butt for smaller shooters, barrel band and all.",
      tags: ["band", "wood", "semi"],
      p: { style: "youth", size: "compact" },
    },
    {
      id: "rf-st-takedown",
      brand: "Factory",
      name: "Takedown two-piece synthetic stock",
      price: 90,
      blurb:
        "Split stock for the takedown receiver: the forend stays on the barrel when the rifle comes apart.",
      tags: ["band", "takedown"],
      p: { style: "synthetic", size: "full" },
    },
    {
      id: "rx-magpul-x22-backpacker",
      brand: "Magpul",
      name: "Magpul X-22 Backpacker stock for Ruger 10/22 Takedown",
      price: 150,
      blurb:
        "Two-piece polymer stock for the takedown receiver, with a carry slot in the butt and room to stow the barrel.",
      tags: ["takedown", "bull"],
      p: { style: "backpacker", size: "full" },
    },
    {
      id: "rf-st-montecarlo",
      brand: "Factory",
      name: "Monte Carlo walnut sporter stock",
      price: 220,
      blurb:
        "Walnut sporter with a raised Monte Carlo comb for scope use, cut checkering and a rubber recoil pad.",
      tags: ["wood", "semi", "bolt", "bull"],
      p: { style: "montecarlo", size: "full" },
    },
    {
      id: "rf-st-varmint",
      brand: "Factory",
      name: "Varmint laminate stock",
      price: 210,
      blurb:
        "Laminated target stock with a high straight comb, near-vertical grip and a wide flat forend that sits steady on a bag.",
      tags: ["laminate", "semi", "bolt", "bull"],
      p: { style: "varmint", size: "full" },
    },
    {
      id: "rf-st-chassis",
      regulatory: ["stock.folding-or-telescoping"],
      brand: "Factory",
      name: "Precision chassis with pistol grip and adjustable butt",
      price: 400,
      blurb:
        "Aluminium chassis with a free-float M-LOK forend, an AR-style grip and a butt that adjusts for length and cheek height.",
      tags: ["mlok", "bull", "semi", "bolt", "chassis"],
      p: { style: "chassis", size: "full" },
    },
  ],
  { category: "stock", requires: ["ruger.1022"] }
);

const barrels: Product[] = tag(
  [
    {
      id: "rf-bbl-185",
      brand: "Ruger",
      name: '18.5" carbine barrel with sights',
      price: 120,
      blurb:
        "Factory tapered carbine barrel with a gold-bead front sight and a folding-leaf rear in dovetails.",
      specs: [["Length", '18.5"']],
      tags: ["sights"],
      p: { style: "carbine", len: 18.5, lengthIn: 18.5 },
    },
    {
      id: "rf-bbl-16t",
      regulatory: ["barrel.threaded"],
      brand: "Ruger",
      name: '16.12" threaded carbine barrel',
      price: 150,
      blurb:
        "Shorter tapered barrel threaded 1/2x28 for a compensator or suppressor; keeps the factory sight dovetails.",
      specs: [
        ["Length", '16.12"'],
        ["Thread", "1/2x28"],
      ],
      tags: ["sights", "threaded"],
      p: { style: "threaded", len: 16.12, lengthIn: 16.12 },
    },
    {
      id: "rf-bbl-bull",
      brand: "Volquartsen",
      name: '16.5" fluted stainless bull barrel',
      price: 330,
      blurb:
        "Heavy 0.920 inch match barrel, fluted to save weight. No sight cuts: it is meant for a scope.",
      specs: [
        ["Length", '16.5"'],
        ["Diameter", '0.920"'],
      ],
      tags: ["bull"],
      p: { style: "bull", len: 16.5, lengthIn: 16.5 },
    },
    ...[
      [16.12, "16.1", false],
      [18.5, "18.5", false],
      [20, "20", false],
      [22, "22", false],
      [16.12, "16.1", true],
    ].map(
      ([len, label, threaded]): Product => ({
        id: `rf-bbl-f${String(label).replace(".", "")}${threaded ? "t" : ""}`,
        ...(threaded ? { regulatory: ["barrel.threaded" as const] } : {}),
        brand: "Factory",
        name: `${label}" tapered ${Number(len) >= 20 ? "sporter" : "carbine"} barrel${threaded ? ", threaded," : ""} with sights`,
        price: threaded ? 150 : 120,
        blurb: `Tapered ${label} inch barrel with dovetailed open sights${threaded ? " and a 1/2x28 threaded muzzle" : ""}.`,
        tags: threaded ? ["sights", "threaded"] : ["sights"],
        p: spec("taper", Number(len), { threaded: Boolean(threaded) }),
      })
    ),
    {
      id: "rf-bbl-f24",
      brand: "Factory",
      name: '24" sporter barrel, no sights',
      price: 140,
      blurb:
        "Long tapered barrel for a bolt-action target or hunting rifle, drilled for no sights: it is meant for a scope.",
      p: spec("taper", 24),
    },
    {
      id: "rf-bbl-f165bull",
      brand: "Factory",
      name: '16.5" plain bull barrel',
      price: 160,
      blurb: "Straight 0.920 inch heavy barrel without flutes or sights.",
      tags: ["bull"],
      p: spec("bull", 16.5),
    },
    {
      id: "rf-bbl-f18bullt",
      regulatory: ["barrel.threaded"],
      brand: "Factory",
      name: '18" bull barrel, threaded',
      price: 190,
      blurb:
        "Heavy 0.920 inch barrel with a 1/2x28 threaded muzzle for a suppressor.",
      tags: ["bull", "threaded"],
      p: spec("bull", 18, { threaded: true }),
    },
    {
      id: "rf-bbl-ftension",
      regulatory: ["barrel.threaded"],
      brand: "Factory",
      name: '16.13" tensioned target barrel in alloy sleeve, threaded',
      price: 280,
      blurb:
        "Thin steel barrel held under tension inside an aluminium sleeve: light, stiff and threaded at the muzzle.",
      tags: ["bull", "threaded"],
      p: spec("bull", 16.13, {
        threaded: true,
        sleeve: "alloy",
        sleeveMat: "black",
      }),
    },
    {
      id: "rf-bbl-vqcarbon",
      regulatory: ["barrel.threaded"],
      brand: "Volquartsen",
      name: '16.5" carbon-fibre barrel, threaded',
      price: 450,
      blurb:
        "Steel liner wrapped in carbon fibre to bull-barrel size at a fraction of the weight.",
      tags: ["bull", "threaded"],
      p: spec("bull", 16.5, {
        threaded: true,
        sleeve: "carbon",
        sleeveMat: "black",
      }),
    },
    {
      id: "rx-tacsol-xring-165-bull-sights",
      brand: "Tactical Solutions",
      name: "Tactical Solutions X-Ring .22 LR 16.5 in bull barrel with sights, Ruger 10/22",
      price: 290,
      blurb:
        "Light aluminium-sleeved bull barrel that still carries open sights, so it works without a scope.",
      tags: ["bull", "sights"],
      p: spec("bull", 16.5, { sleeve: "alloy", sleeveMat: "black" }),
    },
    {
      id: "rx-tacsol-xring-165-threaded-fluted",
      regulatory: ["barrel.threaded"],
      brand: "Tactical Solutions",
      name: "Tactical Solutions X-Ring 16.5 in threaded fluted barrel, Ruger 10/22, OD green",
      price: 300,
      blurb: "Fluted, threaded lightweight bull barrel in a green finish.",
      tags: ["bull", "threaded"],
      p: spec("bull", 16.5, {
        threaded: true,
        fluted: true,
        mat: "parkerized",
      }),
    },
    {
      id: "rx-tacsol-xring-165-takedown",
      brand: "Tactical Solutions",
      name: "Tactical Solutions X-Ring 16.5 in .22 LR tapered barrel for 10/22 Takedown",
      price: 290,
      blurb:
        "Tapered lightweight barrel made to lock into the takedown receiver.",
      tags: ["takedown-only"],
      p: spec("taper", 16.5, { mat: "black" }),
    },
  ],
  { category: "barrel", requires: ["ruger.1022"] }
);

const magazines: Product[] = tag(
  [
    {
      id: "rf-mag-bx1",
      brand: "Ruger",
      name: "BX-1 10-round rotary magazine",
      price: 20,
      blurb:
        "The flush rotary magazine the 10/22 is known for, with a clear rear plate that shows the rotor.",
      specs: [["Capacity", "10"]],
      tags: ["cap-10", "semi"],
      p: { style: "bx1", rounds: 10 },
    },
    {
      id: "rf-mag-bx15",
      regulatory: ["magazine.over-10"],
      brand: "Ruger",
      name: "BX-15 15-round magazine",
      price: 25,
      blurb: "Straight extended magazine that stands just below the stock.",
      specs: [["Capacity", "15"]],
      tags: ["cap-15", "hicap", "semi"],
      p: { style: "bx15", rounds: 15 },
    },
    {
      id: "rf-mag-bx25",
      regulatory: ["magazine.over-10", "magazine.over-15"],
      brand: "Ruger",
      name: "BX-25 25-round magazine",
      price: 30,
      blurb: "Long curved magazine for a day of plinking between reloads.",
      specs: [["Capacity", "25"]],
      tags: ["cap-25", "hicap", "semi"],
      p: { style: "bx25", rounds: 25 },
    },
    {
      id: "rf-mag-bx1clear",
      brand: "Ruger",
      name: "BX-1 10-round rotary magazine, clear",
      price: 25,
      blurb:
        "The flush rotary in a clear body, so the rounds left are visible at a glance.",
      tags: ["cap-10", "semi"],
      p: { style: "bx1clear", rounds: 10 },
    },
    {
      id: "rx-butler-creek-steel-lips-25",
      regulatory: ["magazine.over-10", "magazine.over-15"],
      brand: "Butler Creek",
      name: "Butler Creek Steel Lips 25-round 10/22 magazine",
      price: 25,
      blurb:
        "Curved smoke-polymer magazine with stainless feed lips that hold their shape.",
      tags: ["cap-25", "hicap", "semi"],
      p: { style: "bc25", rounds: 25 },
    },
    {
      id: "rx-ruger-bx-25x2",
      regulatory: ["magazine.over-10", "magazine.over-15"],
      brand: "Ruger",
      name: "Ruger BX-25x2 50-round magazine",
      price: 45,
      blurb:
        "Two 25-round magazines coupled side by side: drop one, flip, and the second is ready.",
      tags: ["cap-50", "hicap", "semi"],
      p: { style: "bx25x2", rounds: 50 },
    },
    {
      id: "rf-mag-cz5",
      brand: "CZ",
      name: "457 5-round .22 LR magazine",
      price: 30,
      blurb: "Short single-stack box magazine for the bolt-action receiver.",
      tags: ["cap-5", "bolt"],
      p: { style: "cz5", rounds: 5 },
    },
    {
      id: "rf-mag-cz10",
      brand: "CZ",
      name: "457 10-round .22 LR magazine",
      price: 35,
      blurb: "Longer single-stack box magazine for the bolt-action receiver.",
      tags: ["cap-10", "bolt"],
      p: { style: "cz10", rounds: 10 },
    },
  ],
  { category: "magazine", requires: ["ruger.1022"] }
);

const triggers: Product[] = tag(
  [
    {
      id: "rf-tr-factory",
      brand: "Ruger",
      name: "Factory trigger group",
      price: 60,
      blurb:
        "Polymer housing with a curved trigger, cross-bolt safety and the standard magazine release.",
      tags: ["semi"],
      p: { style: "factory" },
    },
    {
      id: "rf-tr-bx",
      brand: "Ruger",
      name: "BX-Trigger",
      price: 90,
      blurb:
        "Drop-in group with a lighter, crisper pull and an extended magazine release.",
      tags: ["semi"],
      p: { style: "bx" },
    },
    {
      id: "rf-tr-tg2000",
      brand: "Volquartsen",
      name: "TG2000 trigger group",
      price: 330,
      blurb:
        "Machined aluminium housing with a straight, flat-faced blade and adjustable pull for match shooting.",
      tags: ["semi"],
      p: { style: "tg2000" },
    },
    {
      id: "rf-tr-match",
      brand: "Factory",
      name: "Two-stage match trigger group",
      price: 250,
      blurb:
        "Bare-aluminium housing and a straight blade with a take-up stage before a light, clean break.",
      tags: ["semi"],
      p: { style: "match" },
    },
    {
      id: "rf-tr-bolt",
      brand: "Factory",
      name: "Adjustable bolt-action trigger",
      price: 0,
      blurb:
        "Single-stage trigger whose weight and over-travel can be set by screws.",
      tags: ["bolt"],
      p: { style: "bolt" },
    },
  ],
  { category: "trigger", requires: ["ruger.1022"] }
);

const sights: Product[] = tag(
  [
    {
      id: "rf-si-factory",
      brand: "Ruger",
      name: "Gold bead front and folding-leaf rear",
      price: 30,
      blurb:
        "The factory open sights: a brass bead up front and a notch leaf that folds and adjusts for elevation.",
      p: { style: "bead" },
    },
    {
      id: "rf-si-tsr",
      brand: "Tech Sights",
      name: "TSR200 aperture sight set",
      price: 90,
      blurb:
        "Military-style rear aperture on the receiver with a protected front post: a longer sight radius and quicker aim.",
      tags: ["aperture"],
      p: { style: "tsr" },
    },
    {
      id: "rf-si-williams",
      brand: "Williams",
      name: "Fire Sight peep set",
      price: 70,
      blurb:
        "Receiver peep with a big, fast aperture and a red fibre-optic front that gathers daylight.",
      tags: ["aperture"],
      p: { style: "williams" },
    },
    {
      id: "rf-si-fiber",
      brand: "Factory",
      name: "Fibre-optic front and folding-leaf rear",
      price: 40,
      blurb: "Open sights with a red light-gathering rod in place of the bead.",
      p: { style: "fiber" },
    },
  ],
  { category: "sight.iron", requires: ["dovetail"] }
);

const scope: Product = {
  id: "rf-op-vxf39",
  category: "optic.scope",
  requires: ["picatinny"],
  brand: "Leupold",
  name: "VX-Freedom Rimfire 3-9x40",
  price: 300,
  blurb:
    "One-inch hunting scope parallax-set for rimfire distances, shown in low Picatinny rings.",
  specs: [
    ["Magnification", "3-9x"],
    ["Objective", "40 mm"],
    ["Tube", '1"'],
  ],
  tags: ["magnified", "scope"],
  p: { model: "rimfire-scope" },
};

const compactScope: Product = {
  id: "rf-op-cf27",
  category: "optic.scope",
  requires: ["picatinny"],
  brand: "Vortex",
  name: "Crossfire II 2-7x32 Rimfire",
  price: 170,
  blurb:
    "Short, light one-inch scope with a rimfire reticle, in low Picatinny rings.",
  tags: ["magnified", "scope"],
  p: { model: "rimfire-scope-compact" },
};

const prism: Product = {
  id: "rf-op-slx1x",
  category: "optic.prism",
  requires: ["picatinny"],
  brand: "Primary Arms",
  name: "SLx 1X MicroPrism",
  price: 250,
  blurb:
    "Etched-reticle prism sight: the reticle is still there with the battery dead, and it suits astigmatic eyes.",
  tags: ["prism"],
  p: { model: "rimfire-prism" },
};

const optics: Product[] = [
  ...RIFLE_OPTICS.filter((o) => o.tags?.includes("dot")),
  scope,
  compactScope,
  prism,
];

const muzzles: Product[] = tag(
  [
    {
      id: "rf-mz-comp",
      brand: "Volquartsen",
      name: "1/2x28 compensator",
      price: 80,
      blurb:
        "Short ported compensator that vents gas upward to keep the muzzle steady between shots.",
      p: { style: "comp" },
    },
    {
      id: "rf-mz-sparrow",
      category: "muzzle.suppressor",
      regulatory: ["nfa.suppressor"],
      brand: "SilencerCo",
      name: "Sparrow 22 suppressor",
      price: 350,
      blurb:
        "Stainless rimfire suppressor that comes apart for cleaning; takes the crack out of a .22.",
      tags: ["nfa"],
      p: { style: "suppressor" },
    },
    {
      id: "rf-mz-brake",
      brand: "Factory",
      name: "Ported muzzle brake, 1/2x28",
      price: 50,
      blurb:
        "Side-ported brake with a flat top; mostly cosmetic on a .22, and loud for the shooter beside you.",
      p: { style: "brake" },
    },
    {
      id: "rf-mz-mustang",
      category: "muzzle.suppressor",
      regulatory: ["nfa.suppressor"],
      brand: "Rugged Suppressors",
      name: "Mustang 22 suppressor",
      price: 300,
      blurb:
        "Light rimfire suppressor with a serviceable core for easy cleaning.",
      tags: ["nfa"],
      p: { style: "mustang" },
    },
    {
      id: "rf-mz-maskhd",
      category: "muzzle.suppressor",
      regulatory: ["nfa.suppressor"],
      brand: "Dead Air",
      name: "Mask HD suppressor",
      price: 400,
      blurb:
        "Modular rimfire suppressor that can run long for quiet or short for handling.",
      tags: ["nfa"],
      p: { style: "mask" },
    },
  ],
  { category: "muzzle.device", requires: ["thread.1/2x28"] }
);

const boltHandles: Product[] = tag(
  [
    {
      id: "rf-bh-factory",
      brand: "Ruger",
      name: "Factory bolt handle",
      price: 15,
      blurb: "Short flat tab on the right side.",
      tags: ["semi"],
      p: { extended: false, kind: "factory" },
    },
    {
      id: "rf-bh-extended",
      brand: "Volquartsen",
      name: "Extended charging handle",
      price: 40,
      blurb:
        "Longer handle with a grooved knob that is easier to grab, especially under a scope.",
      tags: ["semi"],
      p: { extended: true, kind: "extended" },
    },
    {
      id: "rf-bh-ball",
      brand: "Factory",
      name: "Round-knob charging handle",
      price: 30,
      blurb:
        "Charging handle with a round aluminium knob that is easy to find by feel.",
      tags: ["semi"],
      p: { extended: false, kind: "ball" },
    },
    {
      id: "rf-bh-bolt",
      brand: "Factory",
      name: "Bolt handle with round knob",
      price: 0,
      blurb: "The bolt-action's own handle: lift, pull, push, lower.",
      tags: ["bolt"],
      p: { extended: false, kind: "boltRound" },
    },
    {
      id: "rf-bh-tacknob",
      brand: "Factory",
      name: "Oversized tactical bolt knob",
      price: 35,
      blurb:
        "Large grooved knob threaded onto the bolt handle for a faster, surer grip.",
      tags: ["bolt"],
      p: { extended: false, kind: "boltTactical" },
    },
  ],
  { category: "action.part", requires: ["ruger.1022"] }
);

const rails: Product[] = tag(
  [
    {
      id: "rf-rl-factory",
      brand: "Factory",
      name: "Picatinny scope base",
      price: 0,
      blurb:
        "The short rail the rifle ships with, screwed to the receiver top.",
      p: { kind: "factory" },
    },
    {
      id: "rf-rl-20moa",
      brand: "Factory",
      name: "20 MOA one-piece extended rail",
      price: 60,
      blurb:
        "Longer rail canted 20 MOA nose-down, so a scope has more elevation left for long shots.",
      p: { kind: "moa20" },
    },
    {
      id: "rf-rl-30moa",
      brand: "Factory",
      name: "30 MOA tall one-piece rail",
      price: 80,
      blurb:
        "Taller, lightened rail with a 30 MOA cant for long-range rimfire.",
      p: { kind: "moa30" },
    },
  ],
  { category: "optic.mount", requires: ["ruger.1022"] }
);

const slings: Product[] = tag(
  [
    {
      id: "rf-sl-ms1",
      brand: "Magpul",
      name: "MS1 Padded sling",
      price: 50,
      blurb:
        "Two-point nylon sling with a sliding shoulder pad; adjusts with a pull tab.",
      p: { style: "ms1" },
    },
    {
      id: "rf-sl-comfort",
      brand: "Butler Creek",
      name: "Comfort Stretch rifle sling",
      price: 30,
      blurb:
        "Wide neoprene sling with a little stretch that soaks up the bounce on a long walk.",
      p: { style: "comfort" },
    },
    {
      id: "rf-sl-leather",
      brand: "Factory",
      name: "Leather carry sling with swivels",
      price: 40,
      blurb:
        "Plain oiled-leather strap with a brass buckle, the classic look on a wood stock.",
      p: { style: "leather" },
    },
  ],
  { category: "sling" }
);

const CORE = "Core parts";
const SIGHTS = "Optics & sights";
const SUPPORT = "Grips & support";

const slots: SlotDef[] = [
  {
    id: "action",
    label: "Action",
    section: CORE,
    options: actions,
    defaultId: "rf-act-semi",
    optional: false,
    hint: "Sets the receiver: semi-automatic, takedown or bolt-action.",
  },
  {
    id: "stock",
    offers: ["ruger.1022"],
    label: "Stock",
    section: CORE,
    options: stocks,
    defaultId: "rf-st-hardwood",
    optional: false,
  },
  {
    id: "barrel",
    offers: ["ruger.1022"],
    label: "Barrel",
    section: CORE,
    options: barrels,
    defaultId: "rf-bbl-185",
    optional: false,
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
    id: "magazine",
    offers: ["ruger.1022"],
    label: "Magazine",
    section: CORE,
    options: magazines,
    defaultId: "rf-mag-bx1",
    optional: true,
  },
  {
    id: "trigger",
    offers: ["ruger.1022"],
    label: "Trigger group",
    section: CORE,
    options: triggers,
    defaultId: "rf-tr-factory",
    optional: false,
  },
  {
    id: "boltHandle",
    offers: ["ruger.1022"],
    label: "Bolt handle",
    section: CORE,
    options: boltHandles,
    defaultId: "rf-bh-factory",
    optional: false,
  },
  {
    id: "optic",
    offers: ["picatinny"],
    label: "Optic",
    section: SIGHTS,
    options: optics,
    defaultId: null,
    optional: true,
    hint: "Clamps to the Picatinny scope base on top of the receiver.",
  },
  {
    id: "rail",
    offers: ["ruger.1022"],
    label: "Scope base",
    section: SIGHTS,
    options: rails,
    defaultId: "rf-rl-factory",
    optional: false,
  },
  {
    id: "sights",
    offers: ["dovetail"],
    label: "Iron sights",
    section: SIGHTS,
    options: sights,
    defaultId: "rf-si-factory",
    optional: true,
    hint: "Sit in dovetails cut into the barrel.",
  },
  {
    id: "bipod",
    offers: ["mlok"],
    label: "Bipod",
    section: SUPPORT,
    options: BIPODS,
    defaultId: null,
    optional: true,
    hint: "Mounts to M-LOK slots under the forend.",
  },
  {
    id: "sling",
    label: "Sling",
    section: SUPPORT,
    options: slings,
    defaultId: null,
    optional: true,
    hint: "Hangs from studs under the forend and butt.",
  },
];

const bySlot = new Map(
  slots.map((s) => [s.id, new Map(s.options.map((o) => [o.id, o]))])
);

function pick(build: Build, slotId: string): Product | undefined {
  const id = build.picks[slotId];
  return id ? bySlot.get(slotId)?.get(id) : undefined;
}

/* ------------------------------------------------------------------ */
/* fit rules                                                           */
/* ------------------------------------------------------------------ */

type Action = "semi" | "takedown" | "bolt";

const actionOf = (build: Build): Action =>
  (pick(build, "action")?.p?.action as Action | undefined) ?? "semi";
const has = (p: Product | undefined, t: string) => !!p?.tags?.includes(t);
const isBull = (b?: Product) =>
  b?.p?.style === "bull" || b?.p?.profile === "bull";
const threadedBarrel = (b?: Product) => has(b, "threaded");
const takesBull = (s?: Product) => has(s, "bull");
const hasSights = (b?: Product) => has(b, "sights");

/** Which receivers a stock, magazine, trigger or handle is made for. */
function fitsAction(slotId: string, product: Product, action: Action): boolean {
  if (slotId === "stock")
    return action === "takedown"
      ? has(product, "takedown")
      : has(product, action === "bolt" ? "bolt" : "semi");
  if (slotId === "barrel")
    return !has(product, "takedown-only") || action === "takedown";
  if (["magazine", "trigger", "boltHandle"].includes(slotId))
    return has(product, action === "bolt" ? "bolt" : "semi");
  return true;
}

const ACTION_LABEL: Record<Action, string> = {
  semi: "semi-automatic receiver",
  takedown: "takedown receiver",
  bolt: "bolt-action receiver",
};

function blocked(
  build: Build,
  slotId: string,
  product: Product
): string | null {
  const barrel = pick(build, "barrel");
  const stock = pick(build, "stock");
  const action = actionOf(build);
  if (!fitsAction(slotId, product, action)) {
    if (slotId === "stock" && action === "takedown")
      return "The takedown receiver needs a two-piece takedown stock";
    if (has(product, "takedown") || has(product, "takedown-only"))
      return "Made for the takedown receiver";
    return `Not made for the ${ACTION_LABEL[action]}`;
  }
  if (slotId === "barrel" && isBull(product) && stock && !takesBull(stock)) {
    return `The ${stock.name} is channelled for the slim carbine barrel, not a 0.920" bull barrel`;
  }
  if (slotId === "stock" && isBull(barrel) && !takesBull(product)) {
    return "Its barrel channel is too narrow for the bull barrel";
  }
  if (slotId === "muzzle" && !threadedBarrel(barrel)) {
    return "Needs a threaded barrel";
  }
  if (slotId === "sights") {
    if (barrel && !hasSights(barrel))
      return "This barrel has no sight dovetails";
    if (
      product.tags?.includes("aperture") &&
      pick(build, "optic")?.tags?.includes("scope")
    ) {
      return "The scope's eyepiece sits where the rear aperture mounts";
    }
  }
  if (slotId === "optic" && product.tags?.includes("scope")) {
    const irons = pick(build, "sights");
    if (irons?.tags?.includes("aperture")) {
      return `Remove the ${irons.name} first: its rear aperture sits under the eyepiece`;
    }
  }
  if (slotId === "bipod" && !stock?.tags?.includes("mlok")) {
    return stock
      ? `The ${stock.name} has no M-LOK slots to mount it on`
      : "Needs a stock with M-LOK slots";
  }
  return null;
}

const WOOD_FINISH: Record<string, string[]> = {
  carbine: ["birch", "walnut"],
  youth: ["birch", "walnut"],
  montecarlo: ["walnut", "birch"],
  hunter: ["black", "fde", "odg"],
  backpacker: ["black", "fde", "odg"],
  thumbhole: ["greylam", "laminate"],
  varmint: ["greylam", "laminate"],
};

/** What each receiver falls back to when a fitted part does not suit it. */
const FALLBACK: Record<Action, Record<string, string>> = {
  semi: {
    stock: "rf-st-hardwood",
    magazine: "rf-mag-bx1",
    trigger: "rf-tr-factory",
    boltHandle: "rf-bh-factory",
    barrel: "rf-bbl-185",
  },
  takedown: {
    stock: "rf-st-takedown",
    magazine: "rf-mag-bx1",
    trigger: "rf-tr-factory",
    boltHandle: "rf-bh-factory",
    barrel: "rf-bbl-185",
  },
  bolt: {
    stock: "rf-st-montecarlo",
    magazine: "rf-mag-cz10",
    trigger: "rf-tr-bolt",
    boltHandle: "rf-bh-bolt",
    barrel: "rf-bbl-185",
  },
};

function reconcile(build: Build): { build: Build; changes: string[] } {
  const changes: string[] = [];
  const picks = { ...build.picks };
  const finishes = { ...build.finishes };
  const next = { ...build, picks, finishes };

  // parts follow the receiver: the receiver is the bigger choice
  const action = actionOf(next);
  for (const slotId of [
    "stock",
    "barrel",
    "magazine",
    "trigger",
    "boltHandle",
  ]) {
    const current = pick(next, slotId);
    if (!current || fitsAction(slotId, current, action)) continue;
    const id = FALLBACK[action][slotId];
    const repl = bySlot.get(slotId)?.get(id);
    if (slotId === "magazine" && !repl) {
      picks.magazine = null;
      continue;
    }
    picks[slotId] = id;
    changes.push(
      `${current.name} swapped for the ${repl?.name}: it does not fit the ${ACTION_LABEL[action]}.`
    );
  }

  const stock = pick(next, "stock");
  const barrel = pick(next, "barrel");
  if (isBull(barrel) && stock && !takesBull(stock)) {
    picks.barrel = barrels[0].id;
    changes.push(
      `Barrel changed to the ${barrels[0].name}: the ${stock.name} does not take a bull barrel.`
    );
  }
  const muzzle = pick(next, "muzzle");
  if (muzzle && !threadedBarrel(pick(next, "barrel"))) {
    picks.muzzle = null;
    changes.push(`${muzzle.name} removed: this barrel is not threaded.`);
  }
  const irons = pick(next, "sights");
  if (irons && !hasSights(pick(next, "barrel"))) {
    picks.sights = null;
    changes.push(`${irons.name} removed: this barrel has no sight dovetails.`);
  } else if (
    irons?.tags?.includes("aperture") &&
    pick(next, "optic")?.tags?.includes("scope")
  ) {
    picks.sights = sights[0].id;
    changes.push(
      `Sights changed to the ${sights[0].name}: the scope covers the rear aperture.`
    );
  }
  const bipod = pick(next, "bipod");
  if (bipod && !stock?.tags?.includes("mlok")) {
    picks.bipod = null;
    changes.push(`${bipod.name} removed: this stock has no M-LOK slots.`);
  }
  // each stock comes in its own materials: wood, laminate or moulded colours
  const style = stock?.p?.style as string | undefined;
  const allowed = style ? WOOD_FINISH[style] : undefined;
  const current = finishes.furniture ?? "birch";
  if (allowed && !allowed.includes(current)) {
    finishes.furniture = allowed[0];
    changes.push(
      `Stock finish set to ${allowed[0] === "greylam" ? "grey laminate" : allowed[0]}: the ${stock?.name} comes in ${allowed.join(", ")}.`
    );
  }
  return { build: next, changes };
}

/* ------------------------------------------------------------------ */
/* assembly                                                            */
/* ------------------------------------------------------------------ */

const ACTION = "Receiver & action";
const BARREL = "Barrel & sights";
const FCG = "Trigger group";
const STOCK = "Stock";
const MAG = "Magazine";
const ACC = "Accessories";

const R = rf.RF;

/** Rail slot centres sit on 5 mod 10. */
const snap = (x: number) => Math.round((x - 5) / 10) * 10 + 5;

function assemble(build: Build): Assembly {
  const parts: PartInstance[] = [];
  const notes: BuildNote[] = [];
  const anchors: Record<string, Vec3> = {};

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

  const actionP = pick(build, "action") ?? actions[0];
  const action = (actionP.p?.action as Action) ?? "semi";
  const stock = pick(build, "stock") ?? stocks[0];
  const barrel = pick(build, "barrel") ?? barrels[0];
  const mag = pick(build, "magazine");
  const trig = pick(build, "trigger") ?? triggers[0];
  const handle = pick(build, "boltHandle") ?? boltHandles[0];
  const optic = pick(build, "optic");
  const railP = pick(build, "rail") ?? rails[0];
  const railKind = railP.p?.kind as rf.RailKind;
  const rail = rf.RAIL_KINDS[railKind];
  const bp = barrel.p ?? {};
  const isSpec = bp.style === "spec";
  const len = (bp.lengthIn ?? bp.len) as number;
  const threaded = threadedBarrel(barrel);
  const profile: rf.BarrelProfile = isBull(barrel) ? "bull" : "taper";
  const radius = (x: number) => rf.specRadius(profile, x);
  const muzzle = threaded ? pick(build, "muzzle") : undefined;
  const irons = hasSights(barrel) ? pick(build, "sights") : undefined;
  const sStyle = stock.p?.style as rf.StockStyle;
  const bipod = stock.tags?.includes("mlok") ? pick(build, "bipod") : undefined;
  const tStyle = trig.p?.style as rf.TriggerStyle;
  const mStyle = (mag?.p?.style as rf.MagStyle | undefined) ?? "bx1";
  const slingP = pick(build, "sling");

  const mx = rf.muzzleX(len);
  /** The receiver group lifts out of the stock. */
  const UP = 70;
  /** The stock drops clear of whatever magazine hangs below it. */
  const DROP = Math.max(230, -rf.MAG_BOTTOM[mStyle] + 125);
  const BBL: Vec3 = [190, UP, 0];

  /* receiver & action ------------------------------------------------ */
  const bolt = action === "bolt";
  add(
    "receiver",
    "Receiver",
    ACTION,
    bolt
      ? "Receiver of the bolt-action: a loading port on the right and a notch the bolt handle drops into to lock. It is the serialised part."
      : "Aluminium housing for the bolt. The barrel plugs into the front, the trigger group pins in underneath, and it is the serialised part.",
    bolt
      ? memo("rimfire/boltreceiver", rf.boltReceiver)
      : memo("rimfire/receiver", rf.receiver),
    [0, UP, 0],
    fromSlot("action", actionP)
  );
  add(
    "scope-base",
    railKind === "factory" ? "Scope base rail" : "One-piece scope rail",
    ACTION,
    railKind === "factory"
      ? "Picatinny rail screwed to the top of the receiver; optics and the rear aperture clamp to it."
      : railP.blurb,
    railKind === "factory"
      ? memo("rimfire/scopebase", rf.scopeBase)
      : memo(`rimfire/rail/${railKind}`, () => rf.scopeRail(railKind)),
    [0, UP + 55, 0],
    fromSlot("rail", railP)
  );
  anchors.rail = [-150, rail.top + 3, 0];
  const hKind = handle.p?.kind as string;
  if (bolt) {
    add(
      "bolt",
      "Bolt",
      ACTION,
      "Turn-bolt with the extractor at the face and the shroud and cocking indicator at the back.",
      memo("rimfire/boltactionbolt", rf.boltActionBolt),
      [-230, UP, 0]
    );
    const knob = hKind === "boltTactical" ? "tactical" : "round";
    add(
      "bolt-handle",
      "Bolt handle",
      ACTION,
      handle.blurb,
      memo(`rimfire/bahandle/${knob}`, () => rf.boltActionHandle(knob)),
      [-230, UP, 62],
      fromSlot("boltHandle", handle)
    );
    anchors.boltHandle = [
      rf.BOLT_HANDLE_AX,
      -12,
      knob === "tactical" ? 50 : 42,
    ];
  } else {
    add(
      "bolt",
      "Bolt",
      ACTION,
      "Blowback bolt: held shut only by its mass and the recoil springs. Carries the firing pin and the extractor.",
      memo("rimfire/bolt", rf.bolt),
      [-215, UP, 0]
    );
    const ext = !!handle.p?.extended;
    add(
      "bolt-handle",
      "Bolt handle",
      ACTION,
      "Pulls the bolt back to load or clear the rifle. It rides in a slot under the ejection port.",
      hKind === "ball"
        ? memo("rimfire/handle/ball", rf.ballHandle)
        : memo(`rimfire/handle/${ext}`, () => rf.boltHandle(ext)),
      [-215, UP, 62],
      fromSlot("boltHandle", handle)
    );
    anchors.boltHandle = [
      R.BOLT_HANDLE_X,
      -4,
      ext ? 48 : hKind === "ball" ? 40 : 31,
    ];
    add(
      "recoil-spring",
      "Recoil springs and guide rods",
      ACTION,
      "Twin springs on guide rods that drive the bolt forward again after each shot.",
      memo("rimfire/springs", rf.recoilSprings),
      [-215, UP, 34]
    );
    add(
      "bolt-stop-pin",
      "Bolt stop pin",
      ACTION,
      "Cross pin at the back of the receiver that the bolt and springs bottom out against.",
      memo("rimfire/boltstop", rf.boltStopPin),
      [0, UP, 70]
    );
  }
  add(
    "cross-pins",
    bolt ? "Trigger group pins" : "Receiver cross pins",
    ACTION,
    bolt
      ? "Two pins through the receiver that hold the trigger group in place."
      : "Two pins through the receiver that hold the trigger group in and double as the hammer and trigger pivots.",
    memo("rimfire/crosspins", rf.crossPins),
    [0, 15, 70]
  );
  if (!bolt) {
    add(
      "v-block",
      "V-block barrel retainer",
      ACTION,
      "Wedge that bolts to the receiver under the barrel and clamps it in place with two screws.",
      memo("rimfire/vblock", rf.vBlock),
      [70, 36, 0]
    );
  }
  add(
    "takedown-screw",
    bolt ? "Action screw" : "Takedown screw",
    ACTION,
    "The screw that holds the barrelled action into the stock, just ahead of the magazine.",
    memo("rimfire/takedown", rf.takedownScrew),
    [0, -125, 0]
  );
  anchors.action = [-120, 24, 15];

  /* barrel & sights ---------------------------------------------------- */
  const bStyle = bp.style as rf.BarrelStyle | "spec";
  let barrelGeo: PartGeo;
  if (isSpec) {
    const sp: rf.BarrelSpec = {
      profile,
      lengthIn: len,
      threaded,
      fluted: !!bp.fluted,
      sleeve: bp.sleeve as rf.BarrelSleeve,
      mat: bp.mat as MatKey,
      sleeveMat: bp.sleeveMat as MatKey,
    };
    barrelGeo = memo(`rimfire/barrelspec/${Object.values(sp).join("/")}`, () =>
      rf.barrelSpec(sp)
    );
  } else {
    const st = bStyle as rf.BarrelStyle;
    const metalMat: MatKey = st === "bull" ? "stainless" : "metal";
    barrelGeo = memo(`rimfire/barrel/${st}/${len}/${metalMat}`, () =>
      rf.barrel(st, len, metalMat)
    );
  }
  const sleeve = bp.sleeve as string | undefined;
  add(
    "barrel",
    "Barrel",
    BARREL,
    sleeve === "carbon"
      ? "Steel liner wrapped in carbon fibre: bull-barrel stiffness without the weight."
      : sleeve === "alloy"
        ? "Thin steel barrel inside an aluminium sleeve: light and stiff."
        : profile === "bull"
          ? "Heavy barrel: stiffer and slower to heat up than the carbine taper, for tighter groups."
          : `Rifled tube the bullet travels down.${threaded ? " Threaded at the muzzle for a muzzle device." : ""}`,
    barrelGeo,
    BBL,
    fromSlot("barrel", barrel)
  );
  if (action === "takedown") {
    add(
      "takedown-ring",
      "Takedown locking ring",
      BARREL,
      "Knurled ring where the barrel twists into the receiver. Pull the lever under it, turn, and the barrel and forend come away together.",
      memo("rimfire/tdcollar", rf.takedownCollar),
      BBL
    );
  }
  if (threaded) {
    const sh = rf.threadShoulderX(len);
    if (muzzle) {
      const style = muzzle.p?.style as rf.MuzzleStyle;
      add(
        "muzzle",
        "Muzzle device",
        BARREL,
        muzzle.blurb,
        memo(`rimfire/muzzle/${style}`, () => rf.muzzleDevice(style)),
        [BBL[0] + 90, UP, 0],
        { ...fromSlot("muzzle", muzzle), at: [sh, 0, 0] }
      );
      anchors.muzzle = [sh + rf.MUZZLE_LEN[style] + 8, 0, 0];
    } else {
      add(
        "thread-protector",
        "Thread protector",
        BARREL,
        "Cap that covers the muzzle threads when nothing is fitted.",
        memo("rimfire/threadcap", rf.threadProtector),
        [BBL[0] + 60, UP, 0],
        { at: [sh, 0, 0] }
      );
      anchors.muzzle = [mx + 10, 0, 0];
    }
  } else {
    anchors.muzzle = [mx + 10, 0, 0];
  }

  const sightBlurbFront: Record<rf.SightStyle, string> = {
    bead: "Gold-bead front sight in a dovetail near the muzzle. Put the bead in the bottom of the rear notch.",
    tsr: "Protected front post, tall enough to line up with the rear aperture on the receiver.",
    williams:
      "Fibre-optic front: the red tube glows in daylight for a fast sight picture.",
    fiber:
      "Front blade with a red fibre-optic rod that gathers daylight into a bright dot.",
  };
  if (irons) {
    const style = irons.p?.style as rf.SightStyle;
    const fx = rf.specFrontSightX(len, threaded);
    const fr = radius(fx);
    const tip = rail.top + R.APERTURE_Y;
    add(
      "front-sight",
      "Front sight",
      BARREL,
      sightBlurbFront[style],
      memo(`rimfire/front/${style}/${fr.toFixed(2)}/${tip}`, () =>
        rf.frontSight(style, fr, tip)
      ),
      [BBL[0], UP + 38, 0],
      { ...fromSlot("sights", irons), at: [fx, 0, 0] }
    );
    if (style === "bead" || style === "fiber") {
      const rr = radius(R.REAR_SIGHT_X);
      add(
        "rear-sight",
        "Rear sight",
        BARREL,
        "Folding-leaf rear sight. The stepped ramp under the leaf raises it for longer shots.",
        memo(`rimfire/leaf/${rr.toFixed(2)}`, () => rf.rearLeaf(rr)),
        [BBL[0], UP + 38, 0],
        { at: [R.REAR_SIGHT_X, 0, 0] }
      );
      anchors.sights = [R.REAR_SIGHT_X, rr + 16, 0];
    } else {
      const m = memoAperture(style);
      add(
        "rear-sight",
        "Rear aperture",
        BARREL,
        "Peep sight on the back of the receiver. Look through the hole, put the front post on target.",
        m.geo,
        [0, UP + 110, 0],
        { at: [APERTURE_X, rail.top, 0] }
      );
      anchors.sights = [APERTURE_X, rail.top + R.APERTURE_Y + 12, 0];
    }
  } else {
    anchors.sights = [R.REAR_SIGHT_X, radius(R.REAR_SIGHT_X) + 8, 0];
  }

  /* trigger group ---------------------------------------------------- */
  const FCG_DOWN = -45;
  const machined = tStyle === "tg2000" || tStyle === "match";
  add(
    "trigger-housing",
    "Trigger group housing",
    FCG,
    machined
      ? "Machined aluminium housing that holds the hammer, trigger, safety and magazine release, with the trigger guard formed in."
      : bolt
        ? "Trigger unit with the guard, safety and magazine release."
        : "Moulded housing that holds the hammer, trigger, safety and magazine release, with the trigger guard formed in.",
    memo(`rimfire/housing/${tStyle}`, () => rf.triggerHousing(tStyle)),
    [0, FCG_DOWN, 0],
    fromSlot("trigger", trig)
  );
  add(
    "trigger",
    "Trigger",
    FCG,
    machined
      ? "Straight, flat-faced blade: the finger lands in the same place every time."
      : bolt
        ? "Pressing it releases the striker in the bolt."
        : "Pressing it lets the sear release the hammer.",
    memo(`rimfire/trigger/${tStyle}`, () => rf.trigger(tStyle)),
    [0, FCG_DOWN, 62]
  );
  if (!bolt) {
    add(
      "hammer",
      "Hammer",
      FCG,
      "Spring-driven; the bolt cocks it on the way back, and it swings up to hit the firing pin when released.",
      memo("rimfire/hammer", rf.hammer),
      [0, -2, 0]
    );
  }
  add(
    "safety",
    "Safety",
    FCG,
    "Cross-bolt button at the front of the trigger guard. Push it through to block the trigger; red shows when it can fire.",
    memo("rimfire/safety", rf.safety),
    [0, FCG_DOWN, -62]
  );
  const extRelease = tStyle !== "factory" && tStyle !== "bolt";
  add(
    "mag-release",
    "Magazine release",
    FCG,
    extRelease
      ? "Extended lever ahead of the trigger guard: push it forward and the magazine drops free."
      : "Lever ahead of the trigger guard: press it and the magazine drops free.",
    memo(`rimfire/release/${extRelease}`, () => rf.magRelease(extRelease)),
    [0, FCG_DOWN, 62]
  );
  anchors.trigger = [R.TRIGGER_X, -58, 10];

  /* magazine ------------------------------------------------------------ */
  if (mag) {
    const rounds = mag.p?.rounds as number;
    const magBlurb: Partial<Record<rf.MagStyle, string>> = {
      bx1: "Ten rounds wound round a spring-loaded rotor, sitting flush with the stock.",
      bx1clear:
        "Ten rounds wound round a rotor in a clear body, sitting flush with the stock.",
      bx25x2:
        "Two 25-round magazines coupled together; the spare rides beside the one in the well.",
      cz5: "Single-stack box magazine for the bolt-action receiver.",
      cz10: "Single-stack box magazine for the bolt-action receiver.",
    };
    add(
      "magazine",
      "Magazine",
      MAG,
      magBlurb[mStyle] ??
        `Extended ${rounds}-round box magazine that fits the same well as the rotary.`,
      memo(`rimfire/mag/${mStyle}`, () => rf.magazine(mStyle)),
      [0, -110, 0],
      fromSlot("magazine", mag)
    );
  }
  anchors.magazine = [(R.MAG_X0 + R.MAG_X1) / 2, rf.MAG_BOTTOM[mStyle] - 6, 0];

  /* stock ---------------------------------------------------------------- */
  const stockBlurb: Record<rf.StockStyle, string> = {
    carbine:
      "One-piece hardwood stock. The action drops into it and is held by one screw.",
    synthetic:
      "One-piece polymer stock in the carbine shape; shrugs off rain and knocks.",
    hunter:
      "Polymer stock with a removable cheek riser; spacers in the butt set the length of pull.",
    thumbhole:
      "Laminated target stock: the thumb goes through the hole for a straight wrist behind a scope.",
    youth:
      "Carbine stock with a shorter butt, sized for younger and smaller shooters.",
    montecarlo:
      "Walnut sporter: the raised comb lifts the cheek to scope height.",
    varmint: "Laminated stock with a wide flat forend for shooting off a rest.",
    backpacker:
      "Polymer stock for the takedown rifle, with a carry slot through the butt.",
    chassis:
      "Aluminium chassis with a free-float forend, separate pistol grip and an adjustable butt.",
  };
  const split = action === "takedown";
  const stockGeo = memo(`rimfire/stock/${sStyle}`, () => rf.stock(sStyle));
  const SPLIT_X = 14;
  add(
    "stock",
    split ? "Buttstock" : "Stock",
    STOCK,
    split
      ? "Rear half of the takedown stock, which stays with the receiver."
      : stockBlurb[sStyle],
    split
      ? memo(`rimfire/stock/${sStyle}/rear`, () =>
          rf.splitPart(stockGeo, SPLIT_X, "rear")
        )
      : stockGeo,
    [0, -DROP, 0],
    fromSlot("stock", stock)
  );
  if (split) {
    add(
      "forend",
      "Forend",
      STOCK,
      "Front half of the takedown stock. It stays on the barrel when the rifle comes apart.",
      memo(`rimfire/stock/${sStyle}/fore`, () =>
        rf.splitPart(stockGeo, SPLIT_X, "fore")
      ),
      [BBL[0], -DROP, 0]
    );
  }
  const plated =
    sStyle === "carbine" || sStyle === "synthetic" || sStyle === "youth";
  add(
    "butt-plate",
    plated ? "Butt plate" : "Recoil pad",
    STOCK,
    plated
      ? "Curved plate screwed to the end of the butt."
      : "Rubber pad that keeps the butt from slipping on the shoulder.",
    memo(`rimfire/butt/${sStyle}`, () => rf.buttPlate(sStyle)),
    [-60, -DROP, 0]
  );
  if (stock.tags?.includes("band")) {
    add(
      "barrel-band",
      "Barrel band",
      STOCK,
      "Metal band that ties the forend tip to the barrel, the carbine look.",
      memo("rimfire/band", rf.barrelBand),
      [split ? BBL[0] + 80 : 80, -DROP, 0]
    );
  }
  anchors.stock = [-380, -55, rf.stockWidth(sStyle, -380) + 4];

  const yb = rf.forendBottom(sStyle, R.BIPOD_X);
  if (bipod) {
    const m = accessory(bipod.p?.model as string);
    add(
      "bipod-rail",
      "M-LOK rail section",
      ACC,
      "Short Picatinny section bolted into the M-LOK slots so the bipod has something to clamp to.",
      memo("rimfire/mlokrail", rf.mlokRail),
      [0, -DROP - 30, 0],
      { at: [R.BIPOD_X, yb, 0], roll: 180 }
    );
    add("bipod", "Bipod", ACC, bipod.blurb, m.geo, [160, -DROP - 60, 0], {
      ...fromSlot("bipod", bipod),
      at: [R.BIPOD_X, yb - rf.MLOK_RAIL_H, 0],
      roll: 180,
    });
  }
  anchors.bipod = [R.BIPOD_X, yb - 6, 0];

  const [sf, sr] = rf.slingPoints(sStyle);
  if (slingP) {
    const st = slingP.p?.style as rf.SlingStyle;
    add(
      "sling",
      "Sling",
      ACC,
      slingP.blurb,
      memo(`rimfire/sling/${st}/${sStyle}`, () => rf.sling(st, sf, sr)),
      [0, -DROP - 20, 80],
      fromSlot("sling", slingP)
    );
  }
  anchors.sling = [
    (sf[0] + sr[0]) / 2,
    Math.min(sf[1], sr[1]) - (slingP ? 90 : 10),
    0,
  ];

  /* optic ---------------------------------------------------------------- */
  const aperture = !!irons?.tags?.includes("aperture");
  if (optic) {
    const model = optic.p?.model as string;
    const isScope = optic.tags?.includes("scope");
    const m =
      model === "rimfire-scope"
        ? rf.rimfireScope("vxf39")
        : model === "rimfire-scope-compact"
          ? rf.rimfireScope("cf27")
          : model === "rimfire-prism"
            ? rf.microPrism()
            : accessory(model);
    const x0 = aperture ? APERTURE_X + 14 : rail.x0;
    const x1 = rail.x1;
    const seat = snap(isScope ? -95 : aperture ? -85 : -95);
    const lo = Math.ceil((x0 - m.span[0] - seat) / 10);
    const hi = Math.floor((x1 - m.span[1] - seat) / 10);
    const min = Math.min(lo, 0);
    const max = Math.max(hi, 0);
    const steps = Math.max(min, Math.min(max, build.offsets.optic ?? 0));
    const x = seat + steps * 10;
    add(
      "optic",
      isScope ? "Scope" : "Optic",
      ACC,
      optic.blurb,
      m.geo,
      [0, UP + 165, 0],
      {
        ...fromSlot("optic", optic),
        at: [x, rail.top, 0],
        travel: { min, max },
        emitters: m.emitters,
      }
    );
    anchors.optic = [x, rail.top + (isScope ? 46 : 64), 0];
  } else {
    anchors.optic = [-80, rail.top + 6, 0];
  }
  anchors.barrel = [200, radius(200) + 6, 0];

  /* notes ------------------------------------------------------------------ */
  if (muzzle?.tags?.includes("nfa")) {
    notes.push({
      level: "warn",
      text: "Suppressors are NFA items: they transfer through a licensed dealer with ATF approval, and are not legal in every state.",
    });
  }
  if (threaded) {
    notes.push({
      level: "info",
      text: "Threaded rifle barrels are restricted in some states. Check local law before ordering.",
    });
  }
  if (mag?.tags?.includes("hicap")) {
    notes.push({
      level: "info",
      text: `Some states cap magazine capacity at 10 or 15 rounds. Check local law before ordering the ${mag.name}.`,
    });
  }
  if (stock.regulatory?.includes("stock.folding-or-telescoping")) {
    notes.push({
      level: "info",
      text: "Some states restrict adjustable stocks on semi-automatic rifles. Check local law before ordering.",
    });
  }
  return { parts, notes, anchors };
}

/** Rear aperture clamps to the back of the scope base. */
const APERTURE_X = -165;

function memoAperture(style: "tsr" | "williams") {
  const geo = memo(
    `rimfire/aperture/${style}`,
    () => rf.rearAperture(style).geo
  );
  return { geo };
}

export const RIMFIRE: PlatformDef = {
  id: "rimfire",
  name: "Rimfire semi-auto rifle",
  short: "Rimfire",
  blurb:
    ".22 LR carbine in the Ruger 10/22 pattern: light, quiet, cheap to shoot and endlessly customised.",
  slots,
  finishZones: [
    {
      id: "metal",
      label: "Receiver & barrel",
      options: ["matteblue", "stainless", "black", "bronze"],
      defaultId: "matteblue",
    },
    {
      id: "furniture",
      label: "Stock",
      options: [
        "birch",
        "walnut",
        "greylam",
        "laminate",
        "black",
        "fde",
        "odg",
      ],
      defaultId: "birch",
    },
  ],
  groups: [ACTION, BARREL, FCG, MAG, STOCK, ACC],
  base: {
    label: "Receiver and small parts",
    detail:
      "Receiver, bolt, recoil springs, V-block, takedown screw, scope base and pins",
    price: 240,
  },
  blocked,
  reconcile,
  assemble,
};
