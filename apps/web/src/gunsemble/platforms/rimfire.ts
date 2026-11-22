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

const stocks: Product[] = tag(
  [
    {
      id: "rf-st-hardwood",
      brand: "Ruger",
      name: "10/22 Carbine hardwood stock",
      price: 90,
      blurb:
        "The classic: a one-piece hardwood stock with a curved butt plate and a barrel band at the forend.",
      tags: ["band", "wood"],
      p: { style: "carbine" },
    },
    {
      id: "rf-st-synthetic",
      brand: "Ruger",
      name: "10/22 Carbine black synthetic stock",
      price: 60,
      blurb:
        "Weatherproof black polymer in the carbine shape, with moulded grip panels and the barrel band.",
      tags: ["band"],
      p: { style: "synthetic" },
    },
    {
      id: "rf-st-hunterx22",
      brand: "Magpul",
      name: "Hunter X-22 stock",
      price: 160,
      blurb:
        "Reinforced polymer stock with a removable cheek riser, length-of-pull spacers and M-LOK slots on the forend.",
      tags: ["mlok", "bull"],
      p: { style: "hunter" },
    },
    {
      id: "rf-st-thumbhole",
      brand: "Boyds",
      name: "Rimfire Thumbhole laminate stock",
      price: 200,
      blurb:
        "Laminated hardwood target stock with a thumbhole grip, raised comb and a wide forend channelled for a bull barrel.",
      tags: ["bull", "laminate"],
      p: { style: "thumbhole" },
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
      p: { style: "carbine", len: 18.5 },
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
      p: { style: "threaded", len: 16.12 },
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
      p: { style: "bull", len: 16.5 },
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
      tags: ["cap-10"],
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
      tags: ["cap-15", "hicap"],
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
      tags: ["cap-25", "hicap"],
      p: { style: "bx25", rounds: 25 },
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
      p: { style: "factory" },
    },
    {
      id: "rf-tr-bx",
      brand: "Ruger",
      name: "BX-Trigger",
      price: 90,
      blurb:
        "Drop-in group with a lighter, crisper pull and an extended magazine release.",
      p: { style: "bx" },
    },
    {
      id: "rf-tr-tg2000",
      brand: "Volquartsen",
      name: "TG2000 trigger group",
      price: 330,
      blurb:
        "Machined aluminium housing with a straight, flat-faced blade and adjustable pull for match shooting.",
      p: { style: "tg2000" },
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

const optics: Product[] = [
  ...RIFLE_OPTICS.filter((o) => o.tags?.includes("dot")),
  scope,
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
      p: { extended: false },
    },
    {
      id: "rf-bh-extended",
      brand: "Volquartsen",
      name: "Extended charging handle",
      price: 40,
      blurb:
        "Longer handle with a grooved knob that is easier to grab, especially under a scope.",
      p: { extended: true },
    },
  ],
  { category: "action.part", requires: ["ruger.1022"] }
);

const CORE = "Core parts";
const SIGHTS = "Optics & sights";
const SUPPORT = "Grips & support";

const slots: SlotDef[] = [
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

const isBull = (b?: Product) => b?.p?.style === "bull";
const isThreaded = (b?: Product) => b?.p?.style === "threaded";
const takesBull = (s?: Product) => !!s?.tags?.includes("bull");

function blocked(
  build: Build,
  slotId: string,
  product: Product
): string | null {
  const barrel = pick(build, "barrel");
  const stock = pick(build, "stock");
  if (slotId === "barrel" && isBull(product) && stock && !takesBull(stock)) {
    return `The ${stock.name} is channelled for the slim carbine barrel, not a 0.920" bull barrel`;
  }
  if (slotId === "stock" && isBull(barrel) && !takesBull(product)) {
    return "Its barrel channel is too narrow for the bull barrel";
  }
  if (slotId === "muzzle" && !isThreaded(barrel)) {
    return "Needs the threaded barrel";
  }
  if (slotId === "sights") {
    if (isBull(barrel)) return "The bull barrel has no sight dovetails";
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
  hunter: ["black", "fde", "odg"],
  thumbhole: ["greylam", "laminate"],
};

function reconcile(build: Build): { build: Build; changes: string[] } {
  const changes: string[] = [];
  const picks = { ...build.picks };
  const finishes = { ...build.finishes };
  const next = { ...build, picks, finishes };

  const stock = pick(next, "stock");
  const barrel = pick(next, "barrel");
  if (isBull(barrel) && stock && !takesBull(stock)) {
    picks.barrel = barrels[0].id;
    changes.push(
      `Barrel changed to the ${barrels[0].name}: the ${stock.name} does not take a bull barrel.`
    );
  }
  const muzzle = pick(next, "muzzle");
  if (muzzle && !isThreaded(pick(next, "barrel"))) {
    picks.muzzle = null;
    changes.push(`${muzzle.name} removed: this barrel is not threaded.`);
  }
  const irons = pick(next, "sights");
  if (irons && isBull(pick(next, "barrel"))) {
    picks.sights = null;
    changes.push(
      `${irons.name} removed: the bull barrel has no sight dovetails.`
    );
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

  const stock = pick(build, "stock") ?? stocks[0];
  const barrel = pick(build, "barrel") ?? barrels[0];
  const mag = pick(build, "magazine");
  const trig = pick(build, "trigger") ?? triggers[0];
  const handle = pick(build, "boltHandle") ?? boltHandles[0];
  const optic = pick(build, "optic");
  const bStyle = barrel.p?.style as rf.BarrelStyle;
  const len = barrel.p?.len as number;
  const threaded = bStyle === "threaded";
  const muzzle = threaded ? pick(build, "muzzle") : undefined;
  const irons = bStyle === "bull" ? undefined : pick(build, "sights");
  const sStyle = stock.p?.style as rf.StockStyle;
  const bipod = stock.tags?.includes("mlok") ? pick(build, "bipod") : undefined;
  const tStyle = trig.p?.style as rf.TriggerStyle;
  const mStyle = (mag?.p?.style as rf.MagStyle | undefined) ?? "bx1";

  const mx = rf.muzzleX(len);
  /** The receiver group lifts out of the stock. */
  const UP = 70;
  /** The stock drops clear of whatever magazine hangs below it. */
  const DROP = Math.max(230, -rf.MAG_BOTTOM[mStyle] + 125);
  const BBL: Vec3 = [190, UP, 0];

  /* receiver & action ------------------------------------------------ */
  add(
    "receiver",
    "Receiver",
    ACTION,
    "Aluminium housing for the bolt. The barrel plugs into the front, the trigger group pins in underneath, and it is the serialised part.",
    memo("rimfire/receiver", rf.receiver),
    [0, UP, 0]
  );
  add(
    "scope-base",
    "Scope base rail",
    ACTION,
    "Picatinny rail screwed to the top of the receiver; optics and the rear aperture clamp to it.",
    memo("rimfire/scopebase", rf.scopeBase),
    [0, UP + 55, 0]
  );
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
    memo(`rimfire/handle/${ext}`, () => rf.boltHandle(ext)),
    [-215, UP, 62],
    fromSlot("boltHandle", handle)
  );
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
  add(
    "cross-pins",
    "Receiver cross pins",
    ACTION,
    "Two pins through the receiver that hold the trigger group in and double as the hammer and trigger pivots.",
    memo("rimfire/crosspins", rf.crossPins),
    [0, 15, 70]
  );
  add(
    "v-block",
    "V-block barrel retainer",
    ACTION,
    "Wedge that bolts to the receiver under the barrel and clamps it in place with two screws.",
    memo("rimfire/vblock", rf.vBlock),
    [70, 36, 0]
  );
  add(
    "takedown-screw",
    "Takedown screw",
    ACTION,
    "The one screw that holds the barrelled action into the stock, just ahead of the magazine.",
    memo("rimfire/takedown", rf.takedownScrew),
    [0, -125, 0]
  );

  /* barrel & sights ---------------------------------------------------- */
  const metalMat: MatKey = bStyle === "bull" ? "stainless" : "metal";
  add(
    "barrel",
    "Barrel",
    BARREL,
    bStyle === "bull"
      ? "Heavy fluted barrel: stiffer and slower to heat up than the carbine taper, for tighter groups."
      : `Rifled tube the bullet travels down.${threaded ? " Threaded at the muzzle for a muzzle device." : ""}`,
    memo(`rimfire/barrel/${bStyle}/${len}/${metalMat}`, () =>
      rf.barrel(bStyle, len, metalMat)
    ),
    BBL,
    fromSlot("barrel", barrel)
  );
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
  };
  if (irons) {
    const style = irons.p?.style as rf.SightStyle;
    const fx = rf.frontSightX(bStyle, len);
    const fr = rf.barrelRadius(bStyle, fx);
    add(
      "front-sight",
      "Front sight",
      BARREL,
      sightBlurbFront[style],
      memo(`rimfire/front/${style}/${fr.toFixed(2)}`, () =>
        rf.frontSight(style, fr)
      ),
      [BBL[0], UP + 38, 0],
      { ...fromSlot("sights", irons), at: [fx, 0, 0] }
    );
    if (style === "bead") {
      const rr = rf.barrelRadius(bStyle, R.REAR_SIGHT_X);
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
        { at: [APERTURE_X, R.RAIL_TOP, 0] }
      );
      anchors.sights = [APERTURE_X, R.RAIL_TOP + R.APERTURE_Y + 12, 0];
    }
  } else {
    anchors.sights = [
      R.REAR_SIGHT_X,
      rf.barrelRadius(bStyle, R.REAR_SIGHT_X) + 8,
      0,
    ];
  }

  /* trigger group ---------------------------------------------------- */
  const FCG_DOWN = -45;
  add(
    "trigger-housing",
    "Trigger group housing",
    FCG,
    tStyle === "tg2000"
      ? "Machined aluminium housing that holds the hammer, trigger, safety and magazine release, with the trigger guard formed in."
      : "Moulded housing that holds the hammer, trigger, safety and magazine release, with the trigger guard formed in.",
    memo(`rimfire/housing/${tStyle}`, () => rf.triggerHousing(tStyle)),
    [0, FCG_DOWN, 0],
    fromSlot("trigger", trig)
  );
  add(
    "trigger",
    "Trigger",
    FCG,
    tStyle === "tg2000"
      ? "Straight, flat-faced blade: the finger lands in the same place every time."
      : "Pressing it lets the sear release the hammer.",
    memo(`rimfire/trigger/${tStyle}`, () => rf.trigger(tStyle)),
    [0, FCG_DOWN, 62]
  );
  add(
    "hammer",
    "Hammer",
    FCG,
    "Spring-driven; the bolt cocks it on the way back, and it swings up to hit the firing pin when released.",
    memo("rimfire/hammer", rf.hammer),
    [0, -2, 0]
  );
  add(
    "safety",
    "Safety",
    FCG,
    "Cross-bolt button at the front of the trigger guard. Push it through to block the trigger; red shows when it can fire.",
    memo("rimfire/safety", rf.safety),
    [0, FCG_DOWN, -62]
  );
  const extRelease = tStyle !== "factory";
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
    add(
      "magazine",
      "Magazine",
      MAG,
      mStyle === "bx1"
        ? "Ten rounds wound round a spring-loaded rotor, sitting flush with the stock."
        : `Extended ${rounds}-round box magazine that fits the same well as the rotary.`,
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
  };
  add(
    "stock",
    "Stock",
    STOCK,
    stockBlurb[sStyle],
    memo(`rimfire/stock/${sStyle}`, () => rf.stock(sStyle)),
    [0, -DROP, 0],
    fromSlot("stock", stock)
  );
  add(
    "butt-plate",
    sStyle === "carbine" || sStyle === "synthetic"
      ? "Butt plate"
      : "Recoil pad",
    STOCK,
    sStyle === "carbine" || sStyle === "synthetic"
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
      [80, -DROP, 0]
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

  /* optic ---------------------------------------------------------------- */
  const aperture = !!irons?.tags?.includes("aperture");
  if (optic) {
    const isScope = optic.tags?.includes("scope");
    const m = isScope ? rf.rimfireScope() : accessory(optic.p?.model as string);
    const x0 = aperture ? APERTURE_X + 14 : R.RAIL_X0;
    const x1 = R.RAIL_X1;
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
        at: [x, R.RAIL_TOP, 0],
        travel: { min, max },
        emitters: m.emitters,
      }
    );
    anchors.optic = [x, R.RAIL_TOP + (isScope ? 46 : 64), 0];
  } else {
    anchors.optic = [-95, R.RAIL_TOP + 6, 0];
  }
  anchors.barrel = [200, rf.barrelRadius(bStyle, 200) + 6, 0];
  anchors.boltHandle = [R.BOLT_HANDLE_X, -4, ext ? 48 : 31];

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
  return { parts, notes, anchors };
}

/** Rear aperture clamps to the back of the scope base. */
const APERTURE_X = -165;

function memoAperture(style: Exclude<rf.SightStyle, "bead">) {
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
