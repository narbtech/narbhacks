import { accessory } from "../geometry/accessories";
import { memo, type PartGeo, type Vec3 } from "../geometry/kit";
import * as lv from "../geometry/lever";
import type {
  Assembly,
  Build,
  BuildNote,
  PartInstance,
  PlatformDef,
  Product,
  SlotDef,
} from "../types";
import { RIFLE_LIGHTS, RIFLE_OPTICS, tag } from "./shared";

/* ------------------------------------------------------------------ */
/* catalog                                                             */
/* ------------------------------------------------------------------ */

const barrels: Product[] = tag(
  [
    {
      id: "lv-bbl-165",
      regulatory: ["barrel.threaded"],
      brand: "Marlin",
      name: '1895 Trapper-style 16.5" threaded barrel',
      price: 380,
      blurb:
        "Short, handy barrel threaded 11/16-24 at the muzzle for a brake or suppressor; ships with a thread protector.",
      tags: ["threaded"],
      p: { len: 16.5, threaded: true },
    },
    {
      id: "lv-bbl-185",
      brand: "Marlin",
      name: '1895 Guide Gun 18.5" barrel',
      price: 340,
      blurb:
        "The classic brush-gun length: quick to the shoulder with enough tube under it for six rounds.",
      p: { len: 18.5, threaded: false },
    },
    {
      id: "lv-bbl-22",
      brand: "Marlin",
      name: '1895 Classic 22" barrel',
      price: 360,
      blurb:
        "Longer barrel for a longer sight radius, a little more velocity and a full-length magazine tube.",
      p: { len: 22, threaded: false },
    },
  ],
  { category: "barrel", requires: ["marlin.1895"] }
);

const forends: Product[] = tag(
  [
    {
      id: "lv-fe-wood",
      brand: "Marlin",
      name: "Walnut forend with steel cap",
      price: 120,
      blurb:
        "Traditional wood forend wrapped around the barrel and magazine tube, held by a steel forend cap.",
      p: { style: "wood" },
    },
    {
      id: "lv-fe-mi",
      brand: "Midwest Industries",
      name: "Marlin 1895 M-LOK handguard",
      price: 190,
      blurb:
        "Octagonal aluminium handguard with M-LOK slots at 3, 6 and 9 o'clock and a short top rail at the front.",
      p: { style: "mlok", shape: "oct", len: 300 },
    },
    {
      id: "lv-fe-rpp",
      brand: "Ranger Point Precision",
      name: "Marlin M-LOK handguard",
      price: 180,
      blurb:
        "Slim, rounded aluminium handguard that keeps the lever gun's lines and adds M-LOK slots for a light.",
      p: { style: "mlok", shape: "round", len: 250 },
    },
  ],
  { category: "handguard", requires: ["marlin.1895"] }
);

const stocks: Product[] = tag(
  [
    {
      id: "lv-st-pistol",
      brand: "Marlin",
      name: "1895 pistol-grip walnut stock",
      price: 260,
      blurb:
        "Walnut buttstock with a capped pistol grip that puts the firing hand at a natural angle.",
      p: { style: "pistol" },
    },
    {
      id: "lv-st-straight",
      brand: "Marlin",
      name: "1895 Classic straight-grip walnut stock",
      price: 250,
      blurb:
        "Slim straight wrist in the old cowboy style; fastest to work the lever from the shoulder.",
      p: { style: "straight" },
    },
    {
      id: "lv-st-adj",
      regulatory: ["stock.folding-or-telescoping"],
      brand: "Midwest Industries",
      name: "Lever Action Stock Adapter with collapsible stock",
      price: 230,
      blurb:
        "Adapter that fits an AR-pattern buffer tube and grip, with a collapsible polymer stock carrying M-LOK slots.",
      p: { style: "adjustable" },
    },
  ],
  { category: "stock", requires: ["marlin.1895"] }
);

const levers: Product[] = tag(
  [
    {
      id: "lv-lev-std",
      brand: "Marlin",
      name: "Standard loop lever",
      price: 90,
      blurb: "Factory lever with a snug loop sized for a bare hand.",
      p: { loop: "standard" },
    },
    {
      id: "lv-lev-big",
      brand: "Ranger Point Precision",
      name: "Big Loop lever",
      price: 160,
      blurb:
        "Oversized loop with room for a gloved hand, so the action can be run fast without catching knuckles.",
      p: { loop: "large" },
    },
  ],
  { category: "action.part", requires: ["marlin.1895"] }
);

const sights: Product[] = tag(
  [
    {
      id: "lv-si-buck",
      brand: "Marlin",
      name: "Semi-buckhorn rear and hooded ramp front",
      price: 60,
      blurb:
        "Factory open sights: a notched buckhorn leaf on the barrel and a brass bead under a hood.",
      p: { rear: "buckhorn", front: "hooded" },
    },
    {
      id: "lv-si-xs",
      brand: "XS Sights",
      name: "Ghost Ring sight set for Marlin lever actions",
      price: 110,
      blurb:
        "Thick-rimmed aperture on the rear of the receiver with a white-stripe front post: fast and bright.",
      p: { rear: "xs", front: "xs" },
    },
    {
      id: "lv-si-skinner",
      brand: "Skinner Sights",
      name: "Marlin peep sight with brass blade front",
      price: 100,
      blurb:
        "Slim receiver peep with a brass aperture insert and a matching brass front blade.",
      p: { rear: "skinner", front: "skinner" },
    },
  ],
  { category: "sight.iron", requires: ["dovetail"] }
);

const optics: Product[] = RIFLE_OPTICS.filter(
  (o) => o.tags?.includes("dot") || o.category === "optic.lpvo"
);

const muzzles: Product[] = tag(
  [
    {
      id: "lv-mz-brake",
      brand: "Ranger Point Precision",
      name: "Marlin muzzle brake",
      price: 110,
      blurb:
        "Side-ported brake that takes a good share of the .45-70's kick out of each shot.",
      p: { style: "brake" },
    },
    {
      id: "lv-mz-can",
      category: "muzzle.suppressor",
      regulatory: ["nfa.suppressor"],
      brand: "SilencerCo",
      name: "Harvester Big Bore suppressor",
      price: 900,
      blurb:
        "Big-bore suppressor rated for heavy straight-wall cartridges; subsonic .45-70 loads become very quiet.",
      tags: ["nfa"],
      p: { style: "suppressor" },
    },
  ],
  // 11/16-24 is not in the interface list, so the thread fit is left to the rules
  { category: "muzzle.device", requires: [] }
);

const lights = RIFLE_LIGHTS;

const cuffs: Product[] = tag(
  [
    {
      id: "lv-cuff-hunter",
      brand: "Hunter Company",
      name: "Leather buttstock cartridge holder",
      price: 45,
      blurb:
        "Laced leather sleeve that slips over the butt and carries six spare rounds on the right side.",
      p: { mat: "bakelite" },
    },
    {
      id: "lv-cuff-tourbon",
      brand: "Tourbon",
      name: "Black leather buttstock shell holder",
      price: 35,
      blurb:
        "Black leather version with an elastic loop strip for six rifle cartridges.",
      p: { mat: "polymer" },
    },
  ],
  { category: "shell.carrier", requires: [] }
);

const CORE = "Core parts";
const FURN = "Furniture";
const SIGHTS = "Optics & sights";
const ACCS = "Accessories";

const slots: SlotDef[] = [
  {
    id: "barrel",
    offers: ["marlin.1895"],
    label: "Barrel",
    section: CORE,
    options: barrels,
    defaultId: "lv-bbl-185",
    optional: false,
    hint: "The magazine tube is cut to match the barrel, so length also sets capacity.",
  },
  {
    id: "lever",
    offers: ["marlin.1895"],
    label: "Finger lever",
    section: CORE,
    options: levers,
    defaultId: "lv-lev-big",
    optional: false,
  },
  {
    id: "muzzle",
    offers: [],
    label: "Muzzle device",
    section: CORE,
    options: muzzles,
    defaultId: null,
    optional: true,
    hint: "Screws onto the 11/16-24 thread of the threaded barrel.",
  },
  {
    id: "forend",
    offers: ["marlin.1895"],
    label: "Forend",
    section: FURN,
    options: forends,
    defaultId: "lv-fe-wood",
    optional: false,
  },
  {
    id: "stock",
    offers: ["marlin.1895"],
    label: "Buttstock",
    section: FURN,
    options: stocks,
    defaultId: "lv-st-pistol",
    optional: false,
  },
  {
    id: "sights",
    offers: ["dovetail"],
    label: "Iron sights",
    section: SIGHTS,
    options: sights,
    defaultId: "lv-si-xs",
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
    hint: "Mounts on a Picatinny rail over the receiver and barrel, fitted with the optic.",
  },
  {
    id: "light",
    offers: ["picatinny", "mlok"],
    label: "Weapon light",
    section: ACCS,
    options: lights,
    defaultId: null,
    optional: true,
    hint: "Bolts to the M-LOK handguard on a short rail section.",
  },
  {
    id: "cuff",
    offers: [],
    label: "Cartridge cuff",
    section: ACCS,
    options: cuffs,
    defaultId: null,
    optional: true,
    hint: "Spare rounds carried on the buttstock.",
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

const hgEndX = (fe: Product) => 2 + (fe.p?.len as number);

function blocked(
  build: Build,
  slotId: string,
  product: Product
): string | null {
  if (slotId === "muzzle" && !pick(build, "barrel")?.p?.threaded) {
    return 'Needs the threaded 16.5" barrel';
  }
  if (slotId === "light" && pick(build, "forend")?.p?.style !== "mlok") {
    return "Needs an M-LOK handguard: the wood forend has nowhere to mount it";
  }
  if (slotId === "cuff" && pick(build, "stock")?.p?.style === "adjustable") {
    return "Fits a wood buttstock, not the collapsible stock";
  }
  if (slotId === "forend" && product.p?.style === "mlok") {
    const len = (pick(build, "barrel")?.p?.len as number) ?? 18.5;
    if (hgEndX(product) > lv.bandX(len) - 10) {
      return `Too long for the ${len}" barrel's magazine tube`;
    }
  }
  return null;
}

function reconcile(build: Build): { build: Build; changes: string[] } {
  const changes: string[] = [];
  const picks = { ...build.picks };
  const next = { ...build, picks };

  const fe = pick(next, "forend");
  if (fe && blocked(next, "forend", fe)) {
    picks.forend = "lv-fe-wood";
    changes.push(
      `${fe.name} swapped for the wood forend: it is too long for this barrel.`
    );
  }
  const muzzle = pick(next, "muzzle");
  if (muzzle && !pick(next, "barrel")?.p?.threaded) {
    picks.muzzle = null;
    changes.push(`${muzzle.name} removed: this barrel has no muzzle thread.`);
  }
  const light = pick(next, "light");
  if (light && pick(next, "forend")?.p?.style !== "mlok") {
    picks.light = null;
    changes.push(`${light.name} removed: the wood forend has no M-LOK slots.`);
  }
  const cuff = pick(next, "cuff");
  if (cuff && pick(next, "stock")?.p?.style === "adjustable") {
    picks.cuff = null;
    changes.push(`${cuff.name} removed: it only fits a wood buttstock.`);
  }
  return { build: next, changes };
}

/* ------------------------------------------------------------------ */
/* assembly                                                            */
/* ------------------------------------------------------------------ */

const ACTION = "Receiver & action";
const BARREL = "Barrel & magazine";
const LEVERS = "Lever & fire control";
const STOCK = "Forend & stock";
const SIGHT = "Sights";
const ACC = "Accessories";

const snap = (x: number) => Math.round((x - 5) / 10) * 10 + 5;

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

  const barrel = pick(build, "barrel") ?? barrels[1];
  const fe = pick(build, "forend") ?? forends[0];
  const stock = pick(build, "stock") ?? stocks[0];
  const lev = pick(build, "lever") ?? levers[0];
  const irons = pick(build, "sights") ?? sights[0];
  const optic = pick(build, "optic");
  const threaded = !!barrel.p?.threaded;
  const muzzle = threaded ? pick(build, "muzzle") : undefined;
  const mlok = fe.p?.style === "mlok";
  const light = mlok ? pick(build, "light") : undefined;
  const stockStyle = stock.p?.style as lv.StockStyle;
  const wood = stockStyle !== "adjustable";
  const cuff = wood ? pick(build, "cuff") : undefined;

  const len = barrel.p?.len as number;
  const mx = lv.muzzleX(len);
  const band = lv.bandX(len);

  /* receiver and action ---------------------------------------------- */
  add(
    "receiver",
    "Receiver",
    ACTION,
    "Flat-sided steel receiver: the serialised part. It houses the bolt and lifter, takes the barrel and magazine tube up front and the buttstock behind.",
    memo("lever/receiver", lv.receiver),
    [0, 0, 0]
  );
  add(
    "bolt",
    "Bolt",
    ACTION,
    "Slides back when the lever opens to extract and eject the case, then pushes a fresh round into the chamber. The knob on the right is for working it by hand.",
    memo("lever/bolt", lv.bolt),
    [-40, 50, 0]
  );
  add(
    "locking-block",
    "Locking block",
    ACTION,
    "Rises behind the bolt as the lever closes and wedges it shut against the pressure of the shot.",
    memo("lever/lockblock", lv.lockingBlock),
    [-40, -70, -45]
  );
  add(
    "ejector",
    "Ejector",
    ACTION,
    "Spring steel strip on the left wall that flicks the empty case out of the side port.",
    memo("lever/ejector", lv.ejector),
    [40, 52, -50]
  );
  add(
    "loading-gate",
    "Loading gate",
    ACTION,
    "Spring-loaded door on the right side: cartridges are pushed through it into the magazine tube.",
    memo("lever/gate", lv.loadingGate),
    [40, -52, 55]
  );
  add(
    "hammer",
    "Hammer",
    LEVERS,
    "Exposed hammer cocked by the bolt as the lever cycles. Ride it down by thumb, or draw it to half-cock for a safe carry position.",
    memo("lever/hammer", lv.hammer),
    [-60, 58, 0]
  );
  add(
    "trigger",
    "Trigger",
    LEVERS,
    "Releases the hammer. It only works with the lever fully closed against the stock.",
    memo("lever/trigger", lv.trigger),
    [0, -62, 0]
  );
  const loop = lev.p?.loop as lv.LoopStyle;
  add(
    "lever",
    "Finger lever",
    LEVERS,
    `Forms the trigger guard and works the action: swing it down and forward to open, back to load and lock.${loop === "large" ? " The big loop leaves room for a gloved hand." : ""}`,
    memo(`lever/lever/${loop}`, () => lv.lever(loop)),
    [0, -118, 0],
    fromSlot("lever", lev)
  );
  add(
    "lever-pivot-screw",
    "Lever pivot screw",
    LEVERS,
    "The one screw that holds the lever in. Remove it and the lever and bolt come out for cleaning.",
    memo("lever/pivot", lv.leverPivotScrew),
    [0, -62, 60]
  );

  /* barrel and magazine ---------------------------------------------- */
  add(
    "barrel",
    "Barrel",
    BARREL,
    `${len}" barrel in .45-70 Government.${threaded ? " Threaded 11/16-24 at the muzzle." : ""} Threads into the front of the receiver.`,
    memo(`lever/barrel/${len}/${threaded}/${!muzzle}`, () =>
      lv.barrel(len, threaded, !muzzle)
    ),
    [70, 82, 0],
    fromSlot("barrel", barrel)
  );
  const rounds = lv.tubeCapacity(len);
  add(
    "magazine-tube",
    "Magazine tube",
    BARREL,
    `Tubular magazine under the barrel, cut to suit the ${len}" barrel: holds about ${rounds} rounds. The plug at the front comes out to unload it.`,
    memo(`lever/tube/${len}`, () => lv.magazineTube(len)),
    [80, -64, 0]
  );
  add(
    "tube-spring",
    "Magazine spring and follower",
    BARREL,
    "Long coil spring that pushes the follower, and the cartridges in front of it, back into the action one at a time.",
    memo(`lever/spring/${len}`, () => lv.tubeSpring(len)),
    [150, 40, 0]
  );
  add(
    "tube-band",
    "Barrel band",
    BARREL,
    "Steel band near the muzzle that ties the front of the magazine tube to the barrel and carries the front sling stud.",
    memo(`lever/band/${len}`, () => lv.tubeBand(len)),
    [190, 0, 0]
  );
  if (muzzle) {
    const style = muzzle.p?.style as lv.MuzzleStyle;
    add(
      "muzzle",
      "Muzzle device",
      BARREL,
      muzzle.blurb,
      memo(`lever/muzzle/${style}`, () => lv.muzzleDevice(style)),
      [150, 82, 0],
      { ...fromSlot("muzzle", muzzle), at: [mx, 0, 0] }
    );
  }

  /* forend and stock ------------------------------------------------- */
  const FE_EX: Vec3 = [20, -150, 0];
  if (mlok) {
    const shape = fe.p?.shape as lv.HandguardShape;
    const hl = fe.p?.len as number;
    add(
      "forend",
      "Handguard",
      STOCK,
      "Aluminium handguard in place of the wood forend. It wraps the barrel and tube, and its M-LOK slots take lights and rail sections.",
      memo(`lever/hg/${shape}/${hl}`, () => lv.handguardMlok(shape, hl)),
      FE_EX,
      fromSlot("forend", fe)
    );
  } else {
    add(
      "forend",
      "Forend",
      STOCK,
      "Walnut forend around the barrel and magazine tube: where the support hand goes.",
      memo("lever/forend", lv.forendWood),
      FE_EX,
      fromSlot("forend", fe)
    );
    add(
      "forend-cap",
      "Forend cap",
      STOCK,
      "Steel cap over the front of the forend. A screw through it into the barrel holds the forend in place.",
      memo("lever/fecap", lv.forendCap),
      [90, -150, 0]
    );
  }

  const STOCK_EX: Vec3 = [-115, 0, 0];
  if (wood) {
    const ws = stockStyle as "pistol" | "straight";
    add(
      "stock",
      "Buttstock",
      STOCK,
      `${ws === "pistol" ? "Pistol-grip" : "Straight-grip"} walnut buttstock, held to the tangs by a long through-bolt.`,
      memo(`lever/stock/${ws}`, () => lv.woodStock(ws)),
      STOCK_EX,
      fromSlot("stock", stock)
    );
  } else {
    add(
      "stock-adapter",
      "Stock adapter and grip",
      STOCK,
      "Bolts to the tangs in place of the wood stock and carries an AR-pattern buffer tube and pistol grip.",
      memo("lever/stockadapter", lv.stockAdapter),
      [-60, 0, 0]
    );
    add(
      "stock",
      "Collapsible stock",
      STOCK,
      "Polymer stock that slides along the buffer tube to set length of pull, with M-LOK slots on both sides.",
      memo("lever/adjstock", lv.adjustableStock),
      [-150, 0, 0],
      fromSlot("stock", stock)
    );
  }
  add(
    "recoil-pad",
    "Recoil pad",
    STOCK,
    "Thick rubber pad that spreads the .45-70's recoil over the shoulder.",
    memo(`lever/pad/${stockStyle}`, () => lv.recoilPad(stockStyle)),
    [wood ? -170 : -190, 0, 0]
  );
  const rearStud: [number, number] = wood
    ? [-425, lv.stockBottom(stockStyle as "pistol" | "straight", -425) + 2]
    : [-462, -104.5];
  add(
    "sling-studs",
    "Sling studs",
    STOCK,
    "Front stud on the barrel band, rear stud in the buttstock: attachment points for a sling.",
    memo(`lever/studs/${len}/${stockStyle}`, () =>
      lv.slingStuds(
        [band, lv.LV.TUBE_Y - lv.LV.TUBE_R - 1.2],
        rearStud,
        wood ? 18 : 6
      )
    ),
    [0, -48, 0]
  );

  /* sights ----------------------------------------------------------- */
  const front = irons.p?.front as lv.FrontStyle;
  const rear = irons.p?.rear as string;
  add(
    "front-sight",
    "Front sight",
    SIGHT,
    `${front === "hooded" ? "Brass bead under a protective hood" : front === "xs" ? "Post with a white stripe" : "Brass blade"} on a banded ramp near the muzzle.`,
    memo(`lever/front/${len}/${front}`, () => lv.frontSight(len, front)),
    [70, 122, 0],
    fromSlot("sights", irons)
  );
  if (rear === "buckhorn") {
    add(
      "rear-sight",
      "Rear sight",
      SIGHT,
      "Semi-buckhorn leaf in the barrel dovetail. The stepped ladder behind it sets elevation.",
      memo("lever/buckhorn", lv.buckhornRear),
      [70, 122, 0]
    );
  } else {
    const rs = rear as lv.RearStyle;
    add(
      "rear-sight",
      "Rear sight",
      SIGHT,
      "Aperture on the rear of the receiver. Look through the ring, not at it: the eye centres the front sight by itself.",
      memo(`lever/ghost/${rs}`, () => lv.ghostRingRear(rs)),
      [-10, 66, 0]
    );
  }

  /* optic and rail --------------------------------------------------- */
  if (optic) {
    add(
      "top-rail",
      "Picatinny rail",
      ACC,
      "Picatinny rail screwed to the top of the receiver and running out over the barrel, so an optic can mount ahead of the hammer.",
      memo("lever/rail", lv.topRail),
      [0, 98, 0]
    );
    const m = accessory(optic.p?.model as string);
    // a magnified optic sits further back for eye relief
    const seat = snap(optic.tags?.includes("magnified") ? -75 : -40);
    const lo = Math.ceil((lv.LV.RAIL_X0 - m.span[0] - seat) / 10);
    const hi = Math.floor((lv.LV.RAIL_X1 - m.span[1] - seat) / 10);
    const min = Math.min(lo, 0);
    const max = Math.max(hi, 0);
    const steps = Math.max(min, Math.min(max, build.offsets.optic ?? 0));
    add("optic", "Optic", ACC, optic.blurb, m.geo, [0, 160, 0], {
      ...fromSlot("optic", optic),
      at: [seat + steps * 10, lv.LV.RAIL_TOP, 0],
      travel: { min, max },
      emitters: m.emitters,
    });
  }

  /* light ------------------------------------------------------------ */
  if (light) {
    const m = accessory(light.p?.model as string);
    const end = hgEndX(fe);
    const seat = snap(end - 72);
    const lo = Math.ceil((40 - m.span[0] - seat) / 10);
    const hi = Math.floor((end - 30 - m.span[1] - seat) / 10);
    const min = Math.min(lo, 0);
    const max = Math.max(hi, 0);
    const steps = Math.max(min, Math.min(max, build.offsets.light ?? 0));
    const x = seat + steps * 10;
    const S = lv.LV.HG_SIDE;
    add(
      "light-rail",
      "M-LOK rail section",
      ACC,
      "Short Picatinny section bolted into the handguard's M-LOK slots for the light to clamp to.",
      memo("lever/mlokrail/5", () => lv.mlokRail(5)),
      [FE_EX[0], FE_EX[1], 45],
      { at: [x, lv.LV.HG_Y, S], roll: 90 }
    );
    add(
      "light",
      "Weapon light",
      ACC,
      light.blurb,
      m.geo,
      [FE_EX[0], FE_EX[1], 100],
      {
        ...fromSlot("light", light),
        at: [x, lv.LV.HG_Y, S + lv.MLOK_RAIL_H],
        roll: 90,
        travel: { min, max },
        emitters: m.emitters,
      }
    );
  }

  /* cartridge cuff --------------------------------------------------- */
  if (cuff) {
    const ws = stockStyle as "pistol" | "straight";
    const mat = cuff.p?.mat as "bakelite" | "polymer";
    add(
      "cuff",
      "Cartridge cuff",
      ACC,
      cuff.blurb,
      memo(`lever/cuff/${ws}/${mat}`, () => lv.cuff(ws, mat)),
      [STOCK_EX[0], 0, 70],
      fromSlot("cuff", cuff)
    );
    add(
      "cuff-rounds",
      "Spare cartridges",
      ACC,
      "Six .45-70 Government rounds riding in the cuff's loops, ready to thumb through the loading gate.",
      memo(`lever/cuffrounds/${ws}`, () => lv.cuffCartridges(ws)),
      [STOCK_EX[0], 0, 120]
    );
  }

  /* anchors ---------------------------------------------------------- */
  const anchors: Record<string, Vec3> = {
    barrel: [mx - 120, 16, 0],
    lever: [-225, -110, 10],
    muzzle: [mx + 10, 0, 16],
    forend: [130, -38, 12],
    stock: [-390, 0, 22],
    sights: [lv.frontSightX(len), 26, 0],
    optic: [-40, 40, 0],
    light: [hgEndX(fe) - 70, lv.LV.HG_Y, 30],
    cuff: [-404, -60, 34],
  };

  /* notes ------------------------------------------------------------ */
  if (muzzle?.tags?.includes("nfa")) {
    notes.push({
      level: "warn",
      text: "Suppressors are NFA items: they transfer through a licensed dealer with ATF approval, and are not legal in every state.",
    });
    if (!optic) {
      notes.push({
        level: "info",
        text: "The suppressor stands taller than the front sight, so the irons are hard to use with it fitted. An optic on the rail clears it.",
      });
    }
  }
  if (threaded) {
    notes.push({
      level: "info",
      text: "Threaded barrels are restricted in some states. Check local law before ordering.",
    });
  }
  if (!wood) {
    notes.push({
      level: "info",
      text: "Some states restrict telescoping stocks on rifles. Check local law before ordering the collapsible stock.",
    });
  }
  notes.push({
    level: "info",
    text: `The ${len}" tube holds about ${rounds} rounds. Use flat-nose or soft polymer-tipped bullets: in a tube magazine each bullet rests against the primer of the round ahead.`,
  });

  return { parts, notes, anchors };
}

export const LEVER: PlatformDef = {
  id: "lever",
  name: "Lever-action rifle",
  short: "Lever action",
  blurb:
    "Big-bore .45-70 lever gun in the Marlin 1895 pattern: side ejection, tube magazine, and room for modern rails.",
  slots,
  finishZones: [
    {
      id: "metal",
      label: "Metalwork",
      options: ["blued", "matteblue", "stainless", "marine", "black"],
      defaultId: "blued",
    },
    {
      id: "furniture",
      label: "Stock & forend",
      options: ["walnut", "darkwalnut", "laminate", "greylam", "black"],
      defaultId: "walnut",
    },
  ],
  groups: [ACTION, BARREL, LEVERS, STOCK, SIGHT, ACC],
  base: {
    label: "Receiver and action parts",
    detail:
      "Receiver, bolt, locking block, carrier, ejector, hammer, trigger and springs",
    price: 650,
  },
  blocked,
  reconcile,
  assemble,
};
