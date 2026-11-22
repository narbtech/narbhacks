import { accessory } from "../geometry/accessories";
import * as ba from "../geometry/bolt";
import { memo, type PartGeo, type Vec3 } from "../geometry/kit";
import type {
  Assembly,
  Build,
  BuildNote,
  PartInstance,
  PlatformDef,
  Product,
  SlotDef,
} from "../types";
import { BIPODS, tag } from "./shared";

/* ------------------------------------------------------------------ */
/* catalog                                                             */
/* ------------------------------------------------------------------ */

const stocks: Product[] = tag(
  [
    {
      id: "ba-st-hogue",
      brand: "Hogue",
      name: "OverMolded stock, pillar bed",
      price: 120,
      blurb:
        "Rubber-skinned synthetic sporter stock with aluminium pillars; grippy in the wet and quiet against brush.",
      p: { style: "hogue" },
    },
    {
      id: "ba-st-boyds",
      brand: "Boyds",
      name: "Classic walnut stock",
      price: 210,
      blurb:
        "Traditional straight-comb hunting stock in walnut, with a raised cheekpiece on the left.",
      tags: ["wood"],
      p: { style: "classic" },
    },
    {
      id: "ba-st-hunter",
      brand: "Magpul",
      name: "Hunter 700 stock",
      price: 330,
      blurb:
        "Reinforced polymer stock with a near-vertical grip, spacer-adjustable length of pull and M-LOK slots under the forend.",
      tags: ["aics"],
      p: { style: "hunter" },
    },
    {
      id: "ba-st-krg",
      brand: "KRG",
      name: "Bravo chassis",
      price: 480,
      blurb:
        "Precision chassis with an adjustable cheek riser, a vertical grip, length-of-pull spacers and an M-LOK forend.",
      tags: ["aics", "chassis"],
      p: { style: "chassis" },
    },
  ],
  { category: "stock", requires: ["rem700.sa"] }
);

const barrels: Product[] = tag(
  [
    {
      id: "ba-bbl-22",
      brand: "Criterion",
      name: '22" sporter-contour prefit',
      price: 330,
      blurb:
        "Light hunting contour that tapers to a slim muzzle. The everyday carry barrel.",
      p: { contour: "sporter", len: 22 },
    },
    {
      id: "ba-bbl-24hv",
      brand: "Shilen",
      regulatory: ["barrel.threaded"],
      name: '24" Select Match heavy varmint, threaded 5/8x24',
      price: 480,
      blurb:
        "Thick, stiff barrel that stays accurate as it heats up through long strings on the bench or a bipod. Threaded for a brake or suppressor.",
      tags: ["threaded"],
      p: { contour: "heavy", len: 24 },
    },
    {
      id: "ba-bbl-20t",
      regulatory: ["barrel.threaded"],
      brand: "Criterion",
      name: '20" medium contour prefit, threaded 5/8x24',
      price: 380,
      blurb:
        "Shorter, handier barrel threaded at the muzzle for a brake or a suppressor. Ships with a thread protector.",
      tags: ["threaded"],
      p: { contour: "medium", len: 20 },
    },
  ],
  { category: "barrel", requires: ["rem700.sa"] }
);

const muzzles: Product[] = tag(
  [
    {
      id: "ba-mz-hellfire",
      brand: "Area 419",
      name: "Hellfire Match muzzle brake",
      price: 200,
      blurb:
        "Rows of radial ports cut felt recoil and keep the muzzle flat so you can watch your hits.",
      p: { style: "hellfire" },
    },
    {
      id: "ba-mz-m11",
      brand: "Precision Armament",
      name: "M11 Severe-Duty muzzle brake",
      price: 110,
      blurb:
        "Big side baffles for the strongest recoil reduction; loud for anyone beside you.",
      p: { style: "m11" },
    },
    {
      id: "ba-mz-omega",
      category: "muzzle.suppressor",
      regulatory: ["nfa.suppressor"],
      brand: "SilencerCo",
      name: "Omega 300 suppressor",
      price: 1000,
      blurb:
        "Rifle suppressor rated for magnum calibres, shown threaded straight onto the barrel.",
      tags: ["nfa"],
      p: { style: "omega" },
    },
  ],
  { category: "muzzle.device", requires: ["thread.5/8x24"] }
);

const optics: Product[] = tag(
  [
    {
      id: "ba-op-vxf",
      brand: "Leupold",
      name: "VX-Freedom 3-9x40",
      price: 300,
      blurb:
        "Classic one-inch hunting scope with capped turrets, shown in medium Picatinny rings.",
      tags: ["magnified"],
      p: { kind: "vxf" },
    },
    {
      id: "ba-op-pst",
      brand: "Vortex",
      name: "Viper PST Gen II 5-25x50 FFP",
      price: 1000,
      blurb:
        "Long-range scope with a 30 mm tube, tall exposed turrets and side focus, shown in high rings.",
      tags: ["magnified"],
      p: { kind: "pst" },
    },
    {
      id: "ba-op-strike",
      category: "optic.lpvo",
      brand: "Vortex",
      name: "Strike Eagle 1-6x24",
      price: 400,
      blurb:
        "Low-power variable for close cover and moving game, with an illuminated reticle; shown in low rings.",
      tags: ["magnified"],
      p: { kind: "lpvo" },
    },
  ],
  { category: "optic.scope", requires: ["picatinny"] }
);

const magazines: Product[] = [
  {
    id: "ba-mag-flush",
    category: "magazine",
    requires: ["rem700.sa"],
    brand: "Remington",
    name: "BDL internal magazine, hinged floorplate",
    price: 90,
    blurb:
      "Four rounds held inside the stock; the floorplate swings open to unload.",
    p: { kind: "flush" },
  },
  {
    id: "ba-mag-aics5",
    category: "magazine",
    requires: ["aics.sa"],
    brand: "Magpul",
    name: "PMAG 5 AC",
    price: 25,
    blurb:
      "Five-round detachable polymer magazine that sits almost flush with the stock.",
    tags: ["aics"],
    p: { kind: "aics5" },
  },
  {
    id: "ba-mag-aics10",
    category: "magazine",
    requires: ["aics.sa"],
    brand: "Magpul",
    name: "PMAG 10 AC",
    price: 30,
    blurb:
      "Ten-round detachable magazine for long strings from the bench or prone.",
    tags: ["aics"],
    p: { kind: "aics10" },
  },
];

const triggers: Product[] = tag(
  [
    {
      id: "ba-tr-factory",
      brand: "Remington",
      name: "X-Mark Pro trigger",
      price: 90,
      blurb: "The factory trigger: curved blade, user-adjustable pull.",
      p: { kind: "factory" },
    },
    {
      id: "ba-tr-tt",
      brand: "TriggerTech",
      name: "Primary, flat blade",
      price: 190,
      blurb:
        "Drop-in replacement with a crisp, zero-creep break and a flat blade.",
      p: { kind: "triggertech" },
    },
    {
      id: "ba-tr-timney",
      brand: "Timney",
      name: "Calvin Elite",
      price: 250,
      blurb: "Match trigger with a wide shoe and a light, clean pull.",
      p: { kind: "timney" },
    },
  ],
  { category: "trigger", requires: ["rem700.sa"] }
);

const knobs: Product[] = tag(
  [
    {
      id: "ba-bk-std",
      brand: "Remington",
      name: "Factory round knob",
      price: 0,
      blurb: "The standard ball knob that comes on the bolt handle.",
      p: { style: "round" },
    },
    {
      id: "ba-bk-badger",
      brand: "Badger Ordnance",
      name: "Oversized tactical bolt knob",
      price: 55,
      blurb:
        "Bigger, ribbed knob that is easier to run fast, with gloves or from prone.",
      tags: ["aftermarket"],
      p: { style: "tactical" },
    },
  ],
  { category: "action.part", requires: ["rem700.sa"] }
);

const ACTION = "Action";
const SIGHTS = "Optics";
const SUPPORT = "Support";

const slots: SlotDef[] = [
  {
    id: "stock",
    offers: ["rem700.sa"],
    label: "Stock or chassis",
    section: ACTION,
    options: stocks,
    defaultId: "ba-st-hogue",
    optional: false,
  },
  {
    id: "barrel",
    offers: ["rem700.sa"],
    label: "Barrel",
    section: ACTION,
    options: barrels,
    defaultId: "ba-bbl-22",
    optional: false,
  },
  {
    id: "muzzle",
    offers: ["thread.5/8x24"],
    label: "Muzzle device",
    section: ACTION,
    options: muzzles,
    defaultId: null,
    optional: true,
    hint: "Needs a threaded barrel.",
  },
  {
    id: "magazine",
    offers: ["rem700.sa", "aics.sa"],
    label: "Magazine",
    section: ACTION,
    options: magazines,
    defaultId: "ba-mag-flush",
    optional: false,
  },
  {
    id: "trigger",
    offers: ["rem700.sa"],
    label: "Trigger",
    section: ACTION,
    options: triggers,
    defaultId: "ba-tr-factory",
    optional: false,
  },
  {
    id: "boltKnob",
    offers: ["rem700.sa"],
    label: "Bolt knob",
    section: ACTION,
    options: knobs,
    defaultId: "ba-bk-std",
    optional: false,
  },
  {
    id: "optic",
    offers: ["picatinny"],
    label: "Scope",
    section: SIGHTS,
    options: optics,
    defaultId: "ba-op-vxf",
    optional: true,
    hint: "Scopes come in a pair of rings on the one-piece Picatinny base.",
  },
  {
    id: "bipod",
    offers: ["picatinny", "mlok"],
    label: "Bipod",
    section: SUPPORT,
    options: BIPODS,
    defaultId: null,
    optional: true,
    hint: "Mounts under the forend, on the front sling stud or in the M-LOK slots.",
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

const WOOD = new Set(["walnut", "darkwalnut", "greylam"]);

function blocked(
  build: Build,
  slotId: string,
  product: Product
): string | null {
  if (slotId === "muzzle") {
    const barrel = pick(build, "barrel");
    if (barrel && !barrel.tags?.includes("threaded"))
      return "Needs a threaded barrel";
  }
  if (slotId === "magazine") {
    const stock = pick(build, "stock");
    if (!stock) return null;
    const aicsStock = !!stock.tags?.includes("aics");
    if (product.tags?.includes("aics") && !aicsStock) {
      return `The ${stock.brand} ${stock.name.split(",")[0]} has no AICS magazine well`;
    }
    if (!product.tags?.includes("aics") && stock.tags?.includes("chassis")) {
      return "The chassis only takes detachable magazines";
    }
  }
  return null;
}

function reconcile(build: Build): { build: Build; changes: string[] } {
  const changes: string[] = [];
  const picks = { ...build.picks };
  const finishes = { ...build.finishes };
  const next: Build = { ...build, picks, finishes };

  const muzzle = pick(next, "muzzle");
  const barrel = pick(next, "barrel");
  if (muzzle && barrel && !barrel.tags?.includes("threaded")) {
    picks.muzzle = null;
    changes.push(`${muzzle.name} removed: the ${barrel.name} is not threaded.`);
  }

  const stock = pick(next, "stock");
  const mag = pick(next, "magazine");
  if (stock && mag && blocked(next, "magazine", mag)) {
    const fit = magazines.find((m) => !blocked(next, "magazine", m));
    if (fit) {
      picks.magazine = fit.id;
      changes.push(
        `Magazine changed to the ${fit.brand} ${fit.name} to suit the ${stock.name}.`
      );
    }
  }

  // wood finishes belong to the wood stock, and the wood stock is always wood
  if (stock) {
    const fin = finishes.furniture ?? "black";
    const wood = !!stock.tags?.includes("wood");
    if (wood && !WOOD.has(fin)) {
      finishes.furniture = "walnut";
      changes.push("The walnut stock is shown in its walnut finish.");
    } else if (!wood && WOOD.has(fin)) {
      finishes.furniture = "black";
      changes.push(
        `Wood finishes are for the walnut stock; the ${stock.name} is shown in black.`
      );
    }
  }
  return { build: next, changes };
}

/* ------------------------------------------------------------------ */
/* assembly                                                            */
/* ------------------------------------------------------------------ */

const BARRELED = "Barreled action";
const BOLT_GROUP = "Bolt";
const FCG = "Trigger & bottom metal";
const STOCK = "Stock";
const OPTIC = "Optic";
const ACC = "Accessories";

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

  const stock = pick(build, "stock") ?? stocks[0];
  const barrel = pick(build, "barrel") ?? barrels[0];
  const muzzle = pick(build, "muzzle");
  const mag = pick(build, "magazine") ?? magazines[0];
  const trig = pick(build, "trigger") ?? triggers[0];
  const knob = pick(build, "boltKnob") ?? knobs[0];
  const optic = pick(build, "optic");
  const bipod = pick(build, "bipod");

  const style = stock.p?.style as ba.StockStyle;
  const contour = barrel.p?.contour as ba.Contour;
  const len = barrel.p?.len as number;
  const threaded = !!barrel.tags?.includes("threaded");
  const magKind = mag.p?.kind as ba.MagKind;
  const pts = ba.STOCK_POINTS[style];

  /* barreled action */
  add(
    "receiver",
    "Receiver",
    BARRELED,
    "The serialised core of the rifle: a round steel tube that the barrel screws into and the bolt locks inside. The port on the right is where empty cases leave.",
    memo("bolt/receiver", ba.receiver),
    [0, 40, 0]
  );
  add(
    "recoil-lug",
    "Recoil lug",
    BARRELED,
    "Steel plate trapped between barrel and receiver. Its tab bears against the stock so the action cannot slam backwards under recoil.",
    memo("bolt/lug", ba.recoilLug),
    [48, 40, 0]
  );
  add(
    "barrel",
    "Barrel",
    BARRELED,
    `Free-floated ${len}-inch barrel: it touches nothing ahead of the action, so the stock cannot push it off zero. The contour sets weight and how fast it heats up.`,
    memo(`bolt/barrel/${contour}/${len}/${threaded}`, () =>
      ba.barrel(contour, len, threaded)
    ),
    [110, 40, 0],
    fromSlot("barrel", barrel)
  );
  const mzX = threaded ? ba.threadShoulderX(len) : ba.muzzleX(len);
  if (muzzle) {
    const s = muzzle.p?.style as ba.MuzzleStyle;
    add(
      "muzzle",
      "Muzzle device",
      BARRELED,
      muzzle.tags?.includes("nfa")
        ? "Threads onto the muzzle and traps the expanding gas so the shot is far quieter."
        : "Threads onto the muzzle and turns escaping gas sideways to cut recoil and muzzle rise.",
      memo(`bolt/mz/${s}`, () => ba.muzzleDevice(s)),
      [200, 40, 0],
      { ...fromSlot("muzzle", muzzle), at: [mzX, 0, 0] }
    );
  } else if (threaded) {
    add(
      "thread-protector",
      "Thread protector",
      BARRELED,
      "Cap that keeps the muzzle threads from being dinged when no brake or suppressor is fitted.",
      memo("bolt/protector", ba.threadProtector),
      [180, 40, 0],
      { at: [mzX, 0, 0] }
    );
  }
  add(
    "scope-base",
    "Picatinny scope base",
    BARRELED,
    "One-piece rail screwed to the top of the receiver. It gives the scope rings a solid, standard place to clamp.",
    memo("bolt/base", ba.scopeBase),
    [0, 110, 0]
  );

  /* bolt */
  add(
    "bolt-body",
    "Bolt body",
    BOLT_GROUP,
    "Slides forward to chamber a round, then turns so its two lugs lock into the receiver. The extractor claw pulls the empty case back out.",
    memo("bolt/bolt", ba.boltBody),
    [-290, 40, 0]
  );
  add(
    "bolt-handle",
    "Bolt handle",
    BOLT_GROUP,
    "Swept-back handle brazed to the rear of the bolt. Lift and pull to open, push and turn down to lock.",
    memo("bolt/handle", ba.boltHandle),
    [-290, 40, 40]
  );
  const knobStyle = knob.p?.style as ba.KnobStyle;
  const kd = ba.KNOB_DIR;
  add(
    "bolt-knob",
    "Bolt knob",
    BOLT_GROUP,
    "The grip at the end of the handle. A bigger knob is easier to find and run quickly.",
    memo(`bolt/knob/${knobStyle}`, () => ba.boltKnob(knobStyle)),
    [-290 + kd[0] * 45, 40 + kd[1] * 45, 40 + kd[2] * 45],
    fromSlot("boltKnob", knob)
  );
  add(
    "bolt-shroud",
    "Bolt shroud",
    BOLT_GROUP,
    "Screws into the back of the bolt and covers the firing mechanism, shielding the shooter's face from escaping gas.",
    memo("bolt/shroud", ba.boltShroud),
    [-390, 40, 0]
  );
  add(
    "firing-pin",
    "Firing pin and cocking piece",
    BOLT_GROUP,
    "Held back by the trigger sear until the shot. The cocking piece under the shroud shows a red mark when the rifle is cocked.",
    memo("bolt/fp", ba.firingPin),
    [-290, 92, 0]
  );
  add(
    "firing-pin-spring",
    "Firing pin spring",
    BOLT_GROUP,
    "Powerful coil that drives the firing pin forward when the sear lets go.",
    memo("bolt/fpspring", ba.firingPinSpring),
    [-290, 122, 0]
  );

  /* trigger and bottom metal */
  const trigKind = trig.p?.kind as ba.TriggerKind;
  add(
    "trigger",
    "Trigger assembly",
    FCG,
    "Self-contained trigger unit pinned under the receiver, with the safety lever on the right and the bolt release in front of the blade.",
    memo(`bolt/trigger/${trigKind}`, () => ba.trigger(trigKind)),
    [0, -75, 0],
    fromSlot("trigger", trig)
  );
  const bm: ba.BottomMetal = magKind === "flush" ? "bdl" : "dbm";
  add(
    "bottom-metal",
    bm === "bdl"
      ? "Trigger guard and floorplate"
      : "Detachable-magazine bottom metal",
    FCG,
    bm === "bdl"
      ? "Steel trigger guard with a hinged floorplate under the internal magazine. The action screws pass through it."
      : "Trigger guard with a magazine well and paddle release for AICS-pattern magazines. The action screws pass through it.",
    memo(`bolt/bm/${bm}`, () => ba.bottomMetal(bm)),
    [0, -285, 0]
  );
  add(
    "magazine",
    magKind === "flush" ? "Internal magazine box" : "Magazine",
    FCG,
    magKind === "flush"
      ? "Sheet-steel box, follower and spring that hold the rounds inside the stock."
      : "Detachable box that holds the rounds and pushes them up into the bolt's path.",
    memo(`bolt/mag/${magKind}`, () => ba.magazine(magKind)),
    [0, -350, 0],
    fromSlot("magazine", mag)
  );
  add(
    "front-action-screw",
    "Front action screw",
    FCG,
    "Pulls the receiver down into the stock just behind the recoil lug. Torqued to spec, it is what keeps the rifle holding zero.",
    memo("bolt/screw/front", () => ba.actionScrew(-22)),
    [0, -235, 0]
  );
  add(
    "rear-action-screw",
    "Rear action screw",
    FCG,
    "Clamps the receiver tang to the stock through the rear of the trigger guard.",
    memo("bolt/screw/rear", () => ba.actionScrew(-226)),
    [0, -235, 0]
  );

  /* stock */
  add(
    "stock",
    style === "chassis" ? "Chassis" : "Stock",
    STOCK,
    style === "chassis"
      ? "Rigid chassis the action beds into, with a forend that never touches the barrel and a butt that adjusts to the shooter."
      : "Holds the barreled action and fits the rifle to the shooter. The barrel channel leaves a gap so the barrel floats free.",
    memo(`bolt/stock/${style}`, () => ba.stock(style)),
    [0, -170, 0],
    fromSlot("stock", stock)
  );
  add(
    "recoil-pad",
    "Recoil pad",
    STOCK,
    "Soft rubber pad that spreads the kick over the shoulder and keeps the butt from slipping.",
    memo(`bolt/pad/${style}`, () => ba.recoilPad(style)),
    [-70, -170, 0]
  );
  const stud = memo("bolt/stud", ba.slingStud);
  add(
    "front-stud",
    "Front sling stud",
    STOCK,
    "Anchor for the front of the sling. A Harris-style bipod can clamp straight onto it.",
    stud,
    [0, -215, 0],
    { at: [pts.frontStud, ba.stockBottom(style, pts.frontStud) + 0.4, 0] }
  );
  add(
    "rear-stud",
    "Rear sling stud",
    STOCK,
    "Anchor for the rear of the sling, under the butt.",
    stud,
    [-30, -215, 0],
    { at: [pts.rearStud, ba.stockBottom(style, pts.rearStud) + 0.4, 0] }
  );

  /* optic */
  const anchors: Record<string, Vec3> = {};
  if (optic) {
    const kind = optic.p?.kind as ba.ScopeKind;
    const spec = ba.SCOPES[kind];
    const rr = Math.round((spec.ocular + spec.rings[0]) / 10) * 10;
    const gap = spec.rings[1] - spec.rings[0];
    const min = Math.min(0, Math.ceil((ba.BA.RAIL_X0 + 11 - rr) / 10));
    const max = Math.max(0, Math.floor((ba.BA.RAIL_X1 - 11 - (rr + gap)) / 10));
    const steps = Math.max(min, Math.min(max, build.offsets.optic ?? 0));
    const rear = rr + steps * 10;
    const xo = rear - spec.rings[0];
    const cy = ba.BA.RAIL_TOP + spec.h;
    add(
      "scope",
      "Scope",
      OPTIC,
      optic.blurb,
      memo(`bolt/scope/${kind}`, () => ba.scope(kind)),
      [0, 260, 0],
      { ...fromSlot("optic", optic), at: [xo, cy, 0], travel: { min, max } }
    );
    const ring = memo(`bolt/ring/${spec.tubeR}/${spec.h}`, () =>
      ba.scopeRing(spec.tubeR, spec.h)
    );
    const ringBlurb = `Clamps the ${spec.tubeR > 13 ? "30 mm" : "one-inch"} scope tube to the base; the cross bolt sits in a rail slot so the scope cannot shift under recoil.`;
    add("rear-ring", "Rear scope ring", OPTIC, ringBlurb, ring, [0, 180, 0], {
      at: [rear, ba.BA.RAIL_TOP, 0],
    });
    add("front-ring", "Front scope ring", OPTIC, ringBlurb, ring, [0, 180, 0], {
      at: [rear + gap, ba.BA.RAIL_TOP, 0],
    });
    anchors.optic = [xo + spec.rings[0] + gap / 2, cy + spec.tubeR + 26, 0];
  } else {
    anchors.optic = [-110, ba.BA.RAIL_TOP + 14, 0];
  }

  /* bipod */
  const bx = pts.bipod;
  const by = ba.stockBottom(style, bx);
  if (bipod) {
    const depth = ba.bipodRailDepth(pts.mlok);
    add(
      "bipod-rail",
      pts.mlok ? "M-LOK rail section" : "Sling stud rail adapter",
      ACC,
      pts.mlok
        ? "Short Picatinny section bolted into the forend's M-LOK slots for the bipod to clamp to."
        : "Picatinny adapter that clamps onto the front sling stud so a rail-mount bipod can fit a sporter stock.",
      memo(`bolt/biprail/${pts.mlok}`, () => ba.bipodRail(pts.mlok)),
      [0, -265, 0],
      { at: [bx, by, 0] }
    );
    const m = accessory(bipod.p?.model as string);
    add("bipod", "Bipod", ACC, bipod.blurb, m.geo, [0, -330, 0], {
      ...fromSlot("bipod", bipod),
      at: [bx, by - depth, 0],
      roll: 180,
    });
  }

  /* slot markers */
  const mzEnd =
    mzX +
    (muzzle
      ? ba.MUZZLE_LEN[muzzle.p?.style as ba.MuzzleStyle]
      : threaded
        ? 18
        : 0);
  anchors.stock = [-390, -45, 24];
  anchors.barrel = [260, 0, 18];
  anchors.muzzle = [mzEnd + 10, 0, 0];
  anchors.magazine = [-76, magKind === "aics10" ? -95 : -58, 16];
  anchors.trigger = [-170, -80, 8];
  anchors.boltKnob = [
    ba.KNOB_AT[0] + kd[0] * 30,
    ba.KNOB_AT[1] + kd[1] * 30,
    ba.KNOB_AT[2] + kd[2] * 30,
  ];
  anchors.bipod = [bx, by - (bipod ? 60 : 14), 0];

  /* notes */
  if (muzzle?.tags?.includes("nfa")) {
    notes.push({
      level: "warn",
      text: "Suppressors are NFA items: they transfer through a licensed dealer with ATF approval, and are not legal in every state.",
    });
  }
  if (threaded) {
    notes.push({
      level: "info",
      text: "A few states and countries restrict threaded barrels or muzzle brakes on hunting rifles. Check local law.",
    });
  }
  if (knob.tags?.includes("aftermarket")) {
    notes.push({
      level: "info",
      text: "Screw-on bolt knobs need the factory knob cut off and the handle threaded, usually by a gunsmith.",
    });
  }

  return { parts, notes, anchors };
}

export const BOLT: PlatformDef = {
  id: "bolt",
  name: "Bolt-action rifle",
  short: "Bolt action",
  blurb:
    "Remington 700-pattern short action: the push-feed bolt gun with the biggest aftermarket of stocks, triggers and barrels.",
  slots,
  finishZones: [
    {
      id: "metal",
      label: "Barreled action",
      options: [
        "matteblue",
        "blued",
        "stainless",
        "black",
        "bronze",
        "tungsten",
      ],
      defaultId: "matteblue",
    },
    {
      id: "furniture",
      label: "Stock",
      options: [
        "black",
        "fde",
        "odg",
        "wolf",
        "walnut",
        "darkwalnut",
        "greylam",
      ],
      defaultId: "black",
    },
  ],
  groups: [BARRELED, BOLT_GROUP, FCG, STOCK, OPTIC, ACC],
  base: {
    label: "Barreled action and small parts",
    detail:
      "Short-action receiver, recoil lug, bolt and shroud, scope base, action screws, sling studs",
    price: 650,
  },
  blocked,
  reconcile,
  assemble,
};
