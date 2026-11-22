import { accessory } from "../geometry/accessories";
import * as ak from "../geometry/ak";
import { type MatKey, memo, type PartGeo, type Vec3 } from "../geometry/kit";
import type {
  Assembly,
  Build,
  BuildNote,
  PartInstance,
  PlatformDef,
  Product,
  SlotDef,
} from "../types";
import { FOREGRIPS, RIFLE_LIGHTS, RIFLE_OPTICS, tag } from "./shared";

/* ------------------------------------------------------------------ */
/* catalog                                                             */
/* ------------------------------------------------------------------ */

const handguards: Product[] = tag(
  [
    {
      id: "ak-hg-wood",
      brand: "Mil-spec",
      name: "AKM wood handguard set",
      price: 60,
      blurb:
        "The classic upper and lower in laminated wood, with the palm swells of the AKM lower.",
      p: { style: "wood" },
    },
    {
      id: "ak-hg-moe",
      brand: "Magpul",
      name: "MOE AK Hand Guard",
      price: 40,
      blurb:
        "Polymer upper and lower that drop into the factory retainers, with a hand stop at the front and ribbed sides.",
      p: { style: "moe" },
    },
    {
      id: "ak-hg-mlok",
      brand: "Midwest Industries",
      name: "AK Handguard, M-LOK",
      price: 190,
      blurb:
        "Aluminium lower with M-LOK slots on three sides and an upper with a full-length Picatinny rail over the gas tube.",
      tags: ["mlok"],
      p: { style: "mlok" },
    },
  ],
  { category: "handguard", requires: ["ak.akm"] }
);

const stocks: Product[] = tag(
  [
    {
      id: "ak-st-wood",
      brand: "Mil-spec",
      name: "AKM fixed wood stock",
      price: 70,
      blurb:
        "The original fixed buttstock with a steel butt plate and cleaning kit trap door.",
      p: { style: "wood" },
    },
    {
      id: "ak-st-moe",
      brand: "Magpul",
      name: "MOE AK Stock",
      price: 90,
      blurb:
        "Polymer drop-in for fixed-stock receivers with a slightly longer pull, rubber butt pad and storage inside.",
      p: { style: "moe" },
    },
    {
      id: "ak-st-zhukov",
      brand: "Magpul",
      name: "Zhukov-S Stock",
      price: 120,
      blurb:
        "Side-folding stock that fits a fixed-stock receiver, with a straighter comb that suits a raised optic.",
      tags: ["folding"],
      p: { style: "zhukov" },
    },
    {
      id: "ak-st-triangle",
      brand: "Mil-spec",
      name: "Triangle side-folding stock",
      price: 110,
      blurb:
        "Welded steel frame that folds to the side, the Eastern Bloc paratrooper look.",
      tags: ["folding", "trunnion"],
      p: { style: "triangle" },
    },
  ],
  { category: "stock", requires: ["ak.akm"] }
);

const grips: Product[] = tag(
  [
    {
      id: "ak-gr-wood",
      brand: "Mil-spec",
      name: "AKM wood pistol grip",
      price: 25,
      blurb: "Slim hardwood grip, finished to match the stock.",
      p: { style: "wood" },
    },
    {
      id: "ak-gr-bakelite",
      brand: "Mil-spec",
      name: "Bakelite-style pistol grip",
      price: 20,
      blurb: "Grooved grip in the red-brown phenolic colour of Soviet rifles.",
      p: { style: "bakelite" },
    },
    {
      id: "ak-gr-moe",
      brand: "Magpul",
      name: "MOE AK Grip",
      price: 25,
      blurb:
        "Fuller polymer grip with a gentler angle and a textured front strap.",
      p: { style: "moe" },
    },
    {
      id: "ak-gr-uspalm",
      brand: "US Palm",
      name: "AK Pistol Grip",
      price: 25,
      blurb: "Chunky grip with a palm swell and textured side panels.",
      p: { style: "uspalm" },
    },
  ],
  { category: "grip.rear", requires: ["ak.akm"] }
);

const muzzles: Product[] = tag(
  [
    {
      id: "ak-mz-slant",
      brand: "Mil-spec",
      name: "AKM slant brake",
      price: 15,
      blurb:
        "Short brake cut at an angle so muzzle gas pushes the barrel down against climb.",
      p: { style: "slant" },
    },
    {
      id: "ak-mz-74",
      brand: "Mil-spec",
      name: "AK-74 style muzzle brake",
      price: 40,
      blurb:
        "Long two-chamber brake with big side windows; noticeably flatter recoil, louder to the side.",
      p: { style: "ak74" },
    },
    {
      id: "ak-mz-flash",
      brand: "Mil-spec",
      name: "AK-104 style flash hider",
      price: 35,
      blurb: "Slotted flash hider that keeps the shooter's view clear at night.",
      p: { style: "flash" },
    },
    {
      id: "ak-mz-can",
      category: "muzzle.suppressor",
      regulatory: ["nfa.suppressor"],
      brand: "Dead Air",
      name: "Sandman-S suppressor",
      price: 1000,
      blurb:
        "Rugged .30 calibre suppressor, shown on a 14x1 left-hand thread adapter.",
      tags: ["nfa"],
      p: { style: "suppressor" },
    },
  ],
  { category: "muzzle.device", requires: ["thread.14x1lh"] }
);

const HICAP = ["magazine.over-10", "magazine.over-15"] as Product["regulatory"];

const magazines: Product[] = tag(
  [
    {
      id: "ak-mag-steel30",
      regulatory: HICAP,
      brand: "Mil-spec",
      name: "Steel 30-round magazine",
      price: 30,
      blurb:
        "Ribbed stamped-steel magazine with the unmistakable AK curve.",
      specs: [["Capacity", "30"]],
      tags: ["hicap"],
      p: { style: "steel", rounds: 30, mat: "metal" },
    },
    {
      id: "ak-mag-pmag30",
      regulatory: HICAP,
      brand: "Magpul",
      name: "PMAG 30 AK/AKM MOE",
      price: 18,
      blurb: "Light polymer 30-round magazine with a textured lower body.",
      specs: [["Capacity", "30"]],
      tags: ["hicap"],
      p: { style: "pmag", rounds: 30, mat: "polymer" },
    },
    {
      id: "ak-mag-plum30",
      regulatory: HICAP,
      brand: "Magpul",
      name: "PMAG 30 AK/AKM MOE, Plum",
      price: 18,
      blurb:
        "The same PMAG moulded in a red-brown that matches a bakelite-era rifle.",
      specs: [["Capacity", "30"]],
      tags: ["hicap"],
      p: { style: "pmag", rounds: 30, mat: "bakelite" },
    },
    {
      id: "ak-mag-steel10",
      brand: "Mil-spec",
      name: "Steel 10-round magazine",
      price: 25,
      blurb: "Short steel magazine for restricted states, hunting and the bench.",
      specs: [["Capacity", "10"]],
      p: { style: "steel", rounds: 10, mat: "metal" },
    },
  ],
  { category: "magazine", requires: ["ak.mag.762"] }
);

const triggers: Product[] = tag(
  [
    {
      id: "ak-tr-std",
      brand: "Mil-spec",
      name: "Standard AKM trigger",
      price: 30,
      blurb: "Curved single-hook trigger with the long, gritty AK pull.",
      p: { enhanced: false, mat: "steel" },
    },
    {
      id: "ak-tr-alg",
      brand: "ALG Defense",
      name: "AKT Enhanced Trigger",
      price: 75,
      blurb:
        "Drop-in replacement with a smoother, lighter pull and a straighter blade.",
      p: { enhanced: true, mat: "steelBright" },
    },
  ],
  { category: "trigger", requires: ["ak.akm"] }
);

// red dots and holographic sights only: they sit on the side mount at any eye relief
const optics = RIFLE_OPTICS.filter((o) => o.tags?.includes("dot"));

const CORE = "Core parts";
const SIGHTS = "Optics";
const ACCS = "Lights & grips";

const slots: SlotDef[] = [
  {
    id: "handguard",
    offers: ["ak.akm"],
    label: "Handguard",
    section: CORE,
    options: handguards,
    defaultId: "ak-hg-wood",
    optional: false,
  },
  {
    id: "stock",
    offers: ["ak.akm"],
    label: "Stock",
    section: CORE,
    options: stocks,
    defaultId: "ak-st-wood",
    optional: false,
  },
  {
    id: "grip",
    offers: ["ak.akm"],
    label: "Pistol grip",
    section: CORE,
    options: grips,
    defaultId: "ak-gr-wood",
    optional: false,
  },
  {
    id: "muzzle",
    offers: ["thread.14x1lh"],
    label: "Muzzle device",
    section: CORE,
    options: muzzles,
    defaultId: "ak-mz-slant",
    optional: false,
    hint: "Threads onto the M14x1 left-hand muzzle threads, held by the detent in the front sight block.",
  },
  {
    id: "magazine",
    offers: ["ak.mag.762"],
    label: "Magazine",
    section: CORE,
    options: magazines,
    defaultId: "ak-mag-steel30",
    optional: true,
  },
  {
    id: "trigger",
    offers: ["ak.akm"],
    label: "Trigger",
    section: CORE,
    options: triggers,
    defaultId: "ak-tr-std",
    optional: false,
  },
  {
    id: "optic",
    offers: ["ak.side-rail", "picatinny"],
    label: "Optic",
    section: SIGHTS,
    options: optics,
    defaultId: null,
    optional: true,
    hint: "Fitted on a side-rail mount that clamps to the left of the receiver, so the top cover still comes off.",
  },
  {
    id: "light",
    offers: ["mlok", "picatinny"],
    label: "Weapon light",
    section: ACCS,
    options: RIFLE_LIGHTS,
    defaultId: null,
    optional: true,
  },
  {
    id: "foregrip",
    offers: ["mlok", "picatinny"],
    label: "Foregrip",
    section: ACCS,
    options: FOREGRIPS,
    defaultId: null,
    optional: true,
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

const NEEDS_MLOK = new Set(["light", "foregrip"]);
const hasMlok = (build: Build) =>
  !!pick(build, "handguard")?.tags?.includes("mlok");

function blocked(
  build: Build,
  slotId: string,
  _product: Product
): string | null {
  if (NEEDS_MLOK.has(slotId) && !hasMlok(build)) {
    return "Needs the M-LOK handguard to mount on";
  }
  return null;
}

function reconcile(build: Build): { build: Build; changes: string[] } {
  const changes: string[] = [];
  const picks = { ...build.picks };
  const next = { ...build, picks };
  if (!hasMlok(next)) {
    for (const slotId of NEEDS_MLOK) {
      const p = pick(next, slotId);
      if (p) {
        picks[slotId] = null;
        changes.push(
          `${p.name} removed: it needs the M-LOK handguard to mount on.`
        );
      }
    }
  }
  return { build: next, changes };
}

/* ------------------------------------------------------------------ */
/* assembly                                                            */
/* ------------------------------------------------------------------ */

const RECEIVER = "Receiver group";
const BCG = "Bolt carrier group";
const BARREL = "Barrel & gas system";
const FURN = "Handguards";
const FCG = "Fire control group";
const STOCK = "Stock & grip";
const ACC = "Accessories";

/** Where the lower handguard goes in the exploded view; its accessories fan out from here. */
const LOWER_EXPLODE: Vec3 = [0, -150, 0];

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

  const hg = pick(build, "handguard") ?? handguards[0];
  const stock = pick(build, "stock") ?? stocks[0];
  const grip = pick(build, "grip") ?? grips[0];
  const muzzle = pick(build, "muzzle") ?? muzzles[0];
  const mag = pick(build, "magazine");
  const trig = pick(build, "trigger") ?? triggers[0];
  const hgStyle = hg.p?.style as ak.HandguardStyle;

  /* receiver group */
  add(
    "receiver",
    "Receiver",
    RECEIVER,
    "Stamped sheet-steel body riveted to the front and rear trunnions. Holds everything; legally it is the firearm.",
    memo("ak/receiver", ak.receiver),
    [0, 0, 0]
  );
  add(
    "top-cover",
    "Top cover",
    RECEIVER,
    "Stamped dust cover over the action. The recoil spring's rear button locks it on; press it to lift the cover off.",
    memo("ak/cover", ak.topCover),
    [0, 95, 0]
  );
  add(
    "mag-catch",
    "Magazine catch",
    RECEIVER,
    "Paddle just ahead of the trigger guard. Push it forward and rock the magazine out.",
    memo("ak/magcatch", ak.magCatch),
    [0, -40, 40]
  );
  if (mag) {
    const style = mag.p?.style as ak.MagStyle;
    const rounds = mag.p?.rounds as number;
    const mat = mag.p?.mat as MatKey;
    add(
      "magazine",
      "Magazine",
      RECEIVER,
      "Rocked in front-first: the front lug hooks the trunnion, then the rear snaps under the catch.",
      memo(`ak/mag/${style}/${rounds}/${mat}`, () =>
        ak.magazine(style, rounds, mat)
      ),
      [-30, -95, 0],
      fromSlot("magazine", mag)
    );
  }

  /* bolt carrier group */
  add(
    "bolt-carrier",
    "Bolt carrier and gas piston",
    BCG,
    "Gas from the barrel drives the long-stroke piston and carrier back; the charging handle on the right is part of it.",
    memo("ak/carrier", ak.boltCarrier),
    [-250, 52, 0]
  );
  add(
    "bolt",
    "Bolt",
    BCG,
    "Rotating bolt with two locking lugs. The cam lug riding in the carrier turns it to lock and unlock.",
    memo("ak/bolt", ak.bolt),
    [-185, 52, 0]
  );
  add(
    "recoil-spring",
    "Recoil spring assembly",
    BCG,
    "Spring and guide that return the carrier forward. Its rear block also latches the top cover.",
    memo("ak/spring", ak.recoilSpring),
    [-175, 88, 0]
  );

  /* barrel & gas system */
  add(
    "barrel",
    "Barrel",
    BARREL,
    "415 mm chrome-lined 7.62x39 barrel pressed and pinned into the front trunnion, threaded M14x1 left-hand at the muzzle.",
    memo("ak/barrel", ak.barrel),
    [24, -70, 0]
  );
  add(
    "rear-sight",
    "Rear sight block and leaf",
    BARREL,
    "Holds the tangent rear sight leaf and its range slider, the gas tube latch and the ferrule for the lower handguard.",
    memo("ak/rsb", ak.rearSightBlock),
    [0, 0, 0]
  );
  add(
    "gas-block",
    "Gas block",
    BARREL,
    "Pinned over the gas port. Turns the gas up and back into the piston's cylinder.",
    memo("ak/gasblock", ak.gasBlock),
    [12, 0, 0]
  );
  add(
    "front-sight",
    "Front sight block",
    BARREL,
    "The sight tower at the muzzle: a post between protective ears, the cleaning rod lug and the muzzle device detent.",
    memo("ak/fsb", ak.frontSightBlock),
    [24, 0, 0]
  );
  const mzStyle = muzzle.p?.style as ak.MuzzleStyle;
  add(
    "muzzle",
    "Muzzle device",
    BARREL,
    "Spins onto the left-hand threads and is held by the spring detent in the front sight block.",
    memo(`ak/mz/${mzStyle}`, () => ak.muzzleDevice(mzStyle)),
    [80, 0, 0],
    { ...fromSlot("muzzle", muzzle), at: [ak.AK.FSB_FRONT, 0, 0] }
  );
  add(
    "cleaning-rod",
    "Cleaning rod",
    BARREL,
    "Steel rod carried under the barrel through the gas block and front sight lugs.",
    memo("ak/rod", ak.cleaningRod),
    [80, -30, 0]
  );

  /* handguards */
  const upperName =
    hgStyle === "mlok"
      ? "Gas tube and railed upper handguard"
      : "Gas tube and upper handguard";
  add(
    "gas-tube",
    upperName,
    FURN,
    hgStyle === "mlok"
      ? "The gas tube the piston runs in, wrapped in an aluminium cover with a Picatinny rail on top."
      : "The gas tube the piston runs in, with the upper handguard fixed around it. A quarter turn of the latch frees it.",
    memo(`ak/gastube/${hgStyle}`, () => ak.gasTubeUpper(hgStyle)),
    [0, 62, 0],
    fromSlot("handguard", hg)
  );
  add(
    "lower-handguard",
    "Lower handguard",
    FURN,
    hgStyle === "mlok"
      ? "Aluminium lower with M-LOK slots at 3, 6 and 9 o'clock for lights, grips and sling mounts."
      : "Where the support hand goes. Its rear sits in the ferrule, its front under the retainer.",
    memo(`ak/lower/${hgStyle}`, () => ak.lowerHandguard(hgStyle)),
    LOWER_EXPLODE,
    fromSlot("handguard", hg)
  );
  add(
    "hg-retainer",
    "Handguard retainer",
    FURN,
    "Collar with a lever that clamps the front of the lower handguard. Swing the lever up to remove it.",
    memo("ak/retainer", ak.handguardRetainer),
    [0, -110, 0]
  );

  /* fire control group */
  const enhanced = !!trig.p?.enhanced;
  const trigMat = trig.p?.mat as MatKey;
  add(
    "trigger",
    "Trigger",
    FCG,
    "Pivots on its pin; its front hook holds the hammer back until the trigger is pressed.",
    memo(`ak/trigger/${enhanced}/${trigMat}`, () =>
      ak.trigger(enhanced, trigMat)
    ),
    [0, -26, 72],
    fromSlot("trigger", trig)
  );
  add(
    "hammer",
    "Hammer",
    FCG,
    "Spring-driven; swings up to strike the firing pin in the bolt when the trigger lets it go.",
    memo("ak/hammer", ak.hammer),
    [0, 22, 72]
  );
  add(
    "disconnector",
    "Disconnector",
    FCG,
    "Catches the hammer as the carrier cocks it, so the rifle fires one shot per press.",
    memo("ak/disco", ak.disconnector),
    [0, -2, 104]
  );
  add(
    "fcg-pins",
    "Trigger and hammer pins",
    FCG,
    "The two cross pins the trigger and hammer pivot on, held by the hammer spring.",
    memo("ak/pins", ak.firePins),
    [0, -10, -62]
  );
  add(
    "safety",
    "Safety lever",
    FCG,
    "Long lever on the right. Up is safe: it blocks the trigger and closes the charging handle slot.",
    memo("ak/safety", ak.safetyLever),
    [0, 0, 42]
  );

  /* stock & grip */
  const gripStyle = grip.p?.style as ak.GripStyle;
  add(
    "grip",
    "Pistol grip",
    STOCK,
    "Bolted up through the bottom of the receiver.",
    memo(`ak/grip/${gripStyle}`, () => ak.pistolGrip(gripStyle)),
    [-28, -85, 0],
    fromSlot("grip", grip)
  );
  const stockStyle = stock.p?.style as ak.StockStyle;
  add(
    "stock",
    "Stock",
    STOCK,
    stockStyle === "zhukov" || stockStyle === "triangle"
      ? "Side-folding stock on a hinge block at the rear trunnion; folds along the right side."
      : "Fixed buttstock, its tang screwed into the rear trunnion.",
    memo(`ak/stock/${stockStyle}`, () => ak.stock(stockStyle)),
    [-115, 0, 0],
    fromSlot("stock", stock)
  );

  /* accessories ------------------------------------------------------ */
  const snap = (x: number) => Math.round(x / 10) * 10;
  /** Clamp a seat position so the mount footprint stays inside [x0, x1]. */
  const seatOn = (
    slot: string,
    seat: number,
    span: [number, number],
    x0: number,
    x1: number
  ) => {
    const lo = Math.ceil((x0 - span[0] - seat) / 10);
    const hi = Math.floor((x1 - span[1] - seat) / 10);
    const min = Math.min(lo, 0);
    const max = Math.max(hi, 0);
    const steps = Math.max(min, Math.min(max, build.offsets[slot] ?? 0));
    return { x: seat + steps * 10, travel: { min, max } };
  };

  const optic = pick(build, "optic");
  if (optic) {
    add(
      "optic-mount",
      "Side-rail optic mount",
      ACC,
      "Clamps to the dovetail rail on the left of the receiver and bridges the top cover with a Picatinny rail.",
      memo("ak/mount", ak.opticMount),
      [0, 150, -40]
    );
    const m = accessory(optic.p?.model as string);
    const s = seatOn(
      "optic",
      snap(ak.AK.MOUNT_X),
      m.span,
      ak.AK.MOUNT_X0,
      ak.AK.MOUNT_X1
    );
    add("optic", "Optic", ACC, optic.blurb, m.geo, [0, 215, -40], {
      ...fromSlot("optic", optic),
      at: [s.x, ak.AK.MOUNT_TOP, 0],
      travel: s.travel,
      emitters: m.emitters,
    });
  }

  /** Side and bottom accessories ride on short Picatinny sections in the M-LOK slots. */
  const mountOnLower = (
    slot: string,
    product: Product,
    name: string,
    roll: number,
    seat: number,
    explode: Vec3
  ) => {
    const m = accessory(product.p?.model as string);
    const s = seatOn(
      slot,
      seat,
      m.span,
      ak.AK.MLOK_X0 + 24,
      ak.AK.MLOK_X1 - 4
    );
    const rad = (roll * Math.PI) / 180;
    const place = (r: number): Vec3 => [
      s.x,
      r * Math.cos(rad),
      r * Math.sin(rad),
    ];
    add(
      `${slot}-rail`,
      "M-LOK rail section",
      ACC,
      `Short Picatinny section bolted into the M-LOK slots so the ${name.toLowerCase()} has something to clamp to.`,
      memo("ak/mlokrail/5", () => ak.mlokRail(5)),
      [
        (LOWER_EXPLODE[0] + explode[0]) / 2,
        (LOWER_EXPLODE[1] + explode[1]) / 2,
        (LOWER_EXPLODE[2] + explode[2]) / 2,
      ],
      { at: place(ak.AK.MLOK_R), roll }
    );
    add(slot, name, ACC, product.blurb, m.geo, explode, {
      ...fromSlot(slot, product),
      at: place(ak.AK.MLOK_R + ak.MLOK_RAIL_H),
      roll,
      travel: s.travel,
      emitters: m.emitters,
    });
  };

  if (hgStyle === "mlok") {
    const light = pick(build, "light");
    if (light) {
      mountOnLower(
        "light",
        light,
        "Weapon light",
        90,
        snap(ak.AK.MLOK_X1 + (light.p?.seat as number) + 8),
        [70, -95, 110]
      );
    }
    const foregrip = pick(build, "foregrip");
    if (foregrip) {
      mountOnLower(
        "foregrip",
        foregrip,
        "Foregrip",
        180,
        snap(150),
        [0, -215, 0]
      );
    }
  }

  /* notes ------------------------------------------------------------ */
  if (muzzle.tags?.includes("nfa")) {
    notes.push({
      level: "warn",
      text: "Suppressors are NFA items: they transfer through a licensed dealer with ATF approval, and are not legal in every state.",
    });
  }
  if (mag?.tags?.includes("hicap")) {
    notes.push({
      level: "info",
      text: `Some states cap magazine capacity at 10 or 15 rounds. Check local law before ordering the ${mag.name}.`,
    });
  }
  if (stock.tags?.includes("folding") || mzStyle === "flash") {
    notes.push({
      level: "info",
      text: "Some states restrict semi-automatic rifles that combine a detachable magazine with features such as a folding stock or flash hider. Check local law for this configuration.",
    });
  }
  if (stock.tags?.includes("trunnion")) {
    notes.push({
      level: "info",
      text: "A triangle side folder needs a receiver built with a side-folding rear trunnion; it does not fit a fixed-stock receiver as is.",
    });
  }

  /* slot markers ----------------------------------------------------- */
  const anchors: Record<string, Vec3> = {
    handguard: [150, -4, 21],
    stock: [-370, -40, 18],
    grip: [-222, -85, 16],
    muzzle: [ak.AK.FSB_FRONT + 18, 0, 13],
    magazine: [-30, -150, 16],
    trigger: [-142, -58, 6],
    optic: [ak.AK.MOUNT_X, 48, 0],
    light: [180, 0, hgStyle === "mlok" ? 34 : 22],
    foregrip: [150, hgStyle === "mlok" ? -34 : -26, 0],
  };

  return { parts, notes, anchors };
}

export const AK: PlatformDef = {
  id: "ak",
  name: "AK-pattern rifle",
  short: "AKM",
  blurb:
    "Long-stroke piston 7.62x39 rifle on a stamped receiver: simple, rugged and endlessly upgraded.",
  slots,
  finishZones: [
    {
      id: "metal",
      label: "Metal finish",
      options: ["blued", "matteblue", "parkerized", "black"],
      defaultId: "matteblue",
    },
    {
      id: "furniture",
      label: "Furniture",
      options: [
        "walnut",
        "laminate",
        "birch",
        "darkwalnut",
        "black",
        "fde",
        "odg",
      ],
      defaultId: "laminate",
    },
  ],
  groups: [RECEIVER, BCG, BARREL, FURN, FCG, STOCK, ACC],
  base: {
    label: "Receiver, barrel and small parts",
    detail:
      "Stamped receiver with trunnions, 415 mm barrel, gas system, sights, bolt carrier group and small parts",
    price: 700,
  },
  blocked,
  reconcile,
  assemble,
};
