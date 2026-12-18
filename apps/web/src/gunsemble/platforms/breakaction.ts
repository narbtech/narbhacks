import { accessory } from "../geometry/accessories";
import * as ba from "../geometry/breakaction";
import {
  type MatKey,
  memo,
  movedPart,
  type PartGeo,
  THREE,
  type Vec3,
} from "../geometry/kit";
import type {
  Assembly,
  Build,
  BuildNote,
  PartInstance,
  PlatformDef,
  Product,
  SlotDef,
} from "../types";
import { PISTOL_OPTICS, tag } from "./shared";

/* ------------------------------------------------------------------ */
/* catalog                                                             */
/* ------------------------------------------------------------------ */

const actions: Product[] = tag(
  [
    {
      id: "ou-act-closed",
      brand: "Gunsemble",
      name: "Action closed",
      price: 0,
      blurb:
        "Barrels locked up against the standing breech, as the gun is carried and fired.",
      p: { open: false },
    },
    {
      id: "ou-act-open",
      brand: "Gunsemble",
      name: "Action open",
      price: 0,
      blurb:
        "Top lever pushed across and the barrels hinged down on the pin, showing two shells lifted by the ejectors.",
      p: { open: true },
    },
  ],
  { category: "other", requires: [] }
);

const barrelSets: Product[] = tag(
  [
    {
      id: "ou-bbl-26",
      brand: "Factory",
      name: '26" over/under field barrels',
      price: 1100,
      blurb:
        "The short, lively over/under set for upland birds in thick cover.",
      p: { len: 26, lengthIn: 26, layout: "ou", sport: false },
    },
    {
      id: "ou-bbl-28",
      brand: "Factory",
      name: '28" over/under field barrels',
      price: 1100,
      blurb:
        "The all-round length: steady enough for clays, light enough to carry all day.",
      p: { len: 28, lengthIn: 28, layout: "ou", sport: false },
    },
    {
      id: "ou-bbl-30",
      brand: "Factory",
      name: '30" ported sporting barrels',
      price: 1450,
      blurb:
        "Longer sporting set with muzzle ports, ventilated side ribs and a wide, raised rib with a mid bead.",
      tags: ["sporting", "ported"],
      p: { len: 30, lengthIn: 30, layout: "ou", sport: true },
    },
    {
      id: "ou-bbl-32",
      brand: "Factory",
      name: '32" ported sporting barrels',
      price: 1500,
      blurb:
        "The longest sporting set: a smooth, deliberate swing for long crossing targets, ported and with a mid bead.",
      tags: ["sporting", "ported"],
      p: { len: 32, lengthIn: 32, layout: "ou", sport: true },
    },
    {
      id: "ou-bbl-sxs28",
      brand: "Factory",
      name: '28" side-by-side barrels',
      price: 1300,
      blurb:
        "Barrels laid side by side under a narrow concave rib, on the wider, shallower side-by-side receiver.",
      tags: ["sxs"],
      p: { len: 28, lengthIn: 28, layout: "sxs", sport: false },
    },
    {
      id: "ou-bbl-sxs20",
      brand: "Factory",
      name: '20" side-by-side coach barrels',
      price: 1000,
      blurb:
        "Short side-by-side set in the old stagecoach style: quick and handy at close range.",
      tags: ["sxs"],
      p: { len: 20, lengthIn: 20, layout: "sxs", sport: false },
    },
  ],
  { category: "barrel", requires: [] }
);

const chokes: Product[] = tag(
  [
    {
      id: "ou-ck-flush",
      brand: "Factory",
      name: "Flush choke tubes (improved cylinder and modified)",
      price: 60,
      blurb: "Screw-in tubes that sit flush inside the muzzles, out of sight.",
      p: { style: "flush" },
    },
    {
      id: "ou-ck-briley",
      brand: "Briley",
      name: "Extended choke tubes",
      price: 130,
      blurb:
        "Extended tubes with knurled, colour-banded collars that show the constriction at a glance and change by hand.",
      p: { style: "briley" },
    },
    {
      id: "ou-ck-carlson",
      brand: "Carlson's",
      name: "Sporting Clays choke tubes",
      price: 90,
      blurb:
        "Black extended tubes with a short knurled collar, made for swapping between stations.",
      p: { style: "carlson" },
    },
    {
      id: "ou-ck-ported",
      brand: "Factory",
      name: "Extended ported choke tubes",
      price: 150,
      blurb:
        "Long extended tubes with rows of ports that bleed off gas just before the shot leaves.",
      p: { style: "ported" },
    },
  ],
  { category: "muzzle.device", requires: [] }
);

const stocks: Product[] = tag(
  [
    {
      id: "ou-st-pistol",
      brand: "Factory",
      name: "Walnut field stock, round-knob pistol grip",
      price: 480,
      blurb:
        "The classic over/under stock: a relaxed pistol grip with a capped knob.",
      p: { style: "pistol" },
    },
    {
      id: "ou-st-english",
      brand: "Factory",
      name: "Walnut English straight-grip stock",
      price: 480,
      blurb:
        "Slim, straight wrist in the traditional game-gun style; lets the hand slide back for a second trigger.",
      p: { style: "english" },
    },
    {
      id: "ou-st-adj",
      brand: "Graco",
      name: "Adjustable comb hardware, on a walnut sporting stock",
      price: 690,
      blurb:
        "A raised comb section on two posts, so the cheek height can be set to the shooter; the grip is tighter for target work.",
      tags: ["adjcomb"],
      p: { style: "adjcomb" },
    },
    {
      id: "ou-st-monte",
      brand: "Factory",
      name: "Walnut Monte Carlo stock with cheekpiece",
      price: 520,
      blurb:
        "A comb held high and level to the heel with a cheekpiece on the left side, for trap-style high shooting.",
      p: { style: "monte" },
    },
    {
      id: "ou-st-synth",
      brand: "Factory",
      name: "Black synthetic stock and forend",
      price: 300,
      blurb:
        "Weatherproof polymer furniture with rubber grip panels; the forend is moulded to match.",
      tags: ["synthetic"],
      p: { style: "synthetic" },
    },
  ],
  { category: "stock", requires: [] }
);

const forends: Product[] = tag(
  [
    {
      id: "ou-fe-schnabel",
      brand: "Factory",
      name: "Schnabel forend",
      price: 260,
      blurb:
        "Slim over/under forend finished with a small downturned lip at the tip.",
      p: { style: "schnabel" },
    },
    {
      id: "ou-fe-round",
      brand: "Factory",
      name: "Rounded field forend",
      price: 240,
      blurb:
        "Plain forend with a rounded tip that rises to meet the barrels; fits either barrel set.",
      p: { style: "round" },
    },
    {
      id: "ou-fe-beaver",
      brand: "Factory",
      name: "Beavertail sporting forend",
      price: 290,
      blurb:
        "Wide, deep forend that fills the hand and keeps fingers away from hot barrels on a busy day.",
      p: { style: "beaver" },
    },
    {
      id: "ou-fe-splinter",
      brand: "Factory",
      name: "Splinter forend",
      price: 240,
      blurb:
        "The slim, traditional side-by-side forend: just enough wood to hold the forend iron.",
      p: { style: "splinter" },
    },
  ],
  { category: "handguard", requires: [] }
);

const pads: Product[] = tag(
  [
    {
      id: "ou-pad-thin",
      brand: "Factory",
      name: "Thin rubber butt pad",
      price: 35,
      blurb:
        "A slim black pad that keeps the butt from slipping without adding length.",
      p: { style: "thin" },
    },
    {
      id: "ou-pad-vent",
      brand: "Factory",
      name: "Thick ventilated recoil pad",
      price: 50,
      blurb:
        "Deep pad with open vents through its sides that collapse a little on each shot.",
      p: { style: "vent" },
    },
    {
      id: "ou-pad-decel",
      brand: "Pachmayr",
      name: "Decelerator recoil pad",
      price: 60,
      blurb:
        "Thick, soft solid pad with a white line spacer; soaks up a long day of heavy loads.",
      p: { style: "decel" },
    },
    {
      id: "ou-pad-leather",
      brand: "Factory",
      name: "Leather-covered pad",
      price: 140,
      blurb:
        "A stitched leather cover over the pad: smooth, so it never snags clothing on the way up.",
      p: { style: "leather" },
    },
    {
      id: "ou-pad-adj",
      brand: "Graco",
      name: "Adjustable butt plate",
      price: 160,
      blurb:
        "Pad on slide bars that move it up, down and sideways to suit the shooter's shoulder.",
      p: { style: "adjustable" },
    },
  ],
  { category: "stock", requires: [] }
);

const sights: Product[] = tag(
  [
    {
      id: "ou-si-brass",
      brand: "Factory",
      name: "Brass front bead",
      price: 10,
      blurb:
        "Small brass bead at the muzzle end of the rib: a reference, not a sight to aim with.",
      p: { front: "brass", mid: false },
    },
    {
      id: "ou-si-truglo",
      brand: "TruGlo",
      name: "Fat Bead (red)",
      price: 20,
      blurb:
        "Screws in place of the bead; a short red fibre-optic pipe gathers daylight into a bright dot.",
      p: { front: "red", mid: false },
    },
    {
      id: "ou-si-hiviz",
      brand: "HiViz",
      name: "CompSight (green)",
      price: 40,
      blurb:
        "Longer green fibre-optic pipe in a housing that clips over the rib's sides.",
      p: { front: "green", mid: false },
    },
    {
      id: "ou-si-mid",
      brand: "Factory",
      name: "White front bead with steel mid bead",
      price: 25,
      blurb:
        "Bright white front bead with a small steel bead halfway down the rib to check head position.",
      p: { front: "white", mid: true },
    },
  ],
  { category: "sight.iron", requires: [] }
);

const triggers: Product[] = tag(
  [
    {
      id: "ou-tr-sst",
      brand: "Factory",
      name: "Single selective trigger",
      price: 0,
      blurb:
        "One trigger fires both barrels in turn; the toggle in the tang safety picks which goes first.",
      p: { style: "sst", blade: "steel" },
    },
    {
      id: "ou-tr-adjgold",
      brand: "Factory",
      name: "Adjustable-blade trigger, gold blade",
      price: 180,
      blurb:
        "Wide gold-plated blade on a slotted carrier that slides fore and aft to set length of pull.",
      p: { style: "adj", blade: "gold" },
    },
    {
      id: "ou-tr-adjsteel",
      brand: "Factory",
      name: "Adjustable-blade trigger, steel blade",
      price: 160,
      blurb: "The same adjustable carrier with a bright steel blade.",
      p: { style: "adj", blade: "steel" },
    },
    {
      id: "ou-tr-double",
      brand: "Factory",
      name: "Double triggers",
      price: 120,
      blurb:
        "The front trigger fires the right barrel, the rear trigger the left: an instant choice of choke.",
      tags: ["double"],
      p: { style: "double", blade: "steel" },
    },
  ],
  { category: "trigger", requires: [] }
);

// PISTOL_OPTICS entries carry no "dot" tag yet; every one is a small reflex dot that suits a rib plate
const optics: Product[] = PISTOL_OPTICS.filter(
  (o) => !o.tags?.includes("magnified")
);

const carriers: Product[] = tag(
  [
    {
      id: "ou-sc-tan",
      brand: "Tourbon",
      name: "Leather shotgun buttstock shell holder",
      price: 40,
      blurb:
        "Brown leather sleeve laced over the butt with loops for six shells on the right side.",
      p: { mat: "bakelite", count: 6 },
    },
    {
      id: "ou-sc-black",
      brand: "Factory",
      name: "Black leather butt cuff, five loops",
      price: 35,
      blurb: "Shorter black leather cuff carrying five spare shells.",
      p: { mat: "polymer", count: 5 },
    },
  ],
  { category: "shell.carrier", requires: [] }
);

const CORE = "Action & barrels";
const FURN = "Furniture";
const SIGHTS = "Sights & optic";
const ACCS = "Accessories";

const slots: SlotDef[] = [
  {
    id: "action",
    offers: [],
    label: "Action",
    section: CORE,
    options: actions,
    defaultId: "ou-act-closed",
    optional: false,
    hint: "Show the gun closed, or broken open on its hinge pin.",
  },
  {
    id: "barrels",
    offers: [],
    label: "Barrel set",
    section: CORE,
    options: barrelSets,
    defaultId: "ou-bbl-28",
    optional: false,
    hint: "Barrel sets are fitted to the receiver at the factory; the side-by-side sets bring their own receiver.",
  },
  {
    id: "chokes",
    offers: [],
    label: "Choke tubes",
    section: CORE,
    options: chokes,
    defaultId: "ou-ck-flush",
    optional: false,
    hint: "Screw into the muzzles and set how quickly the shot spreads.",
  },
  {
    id: "trigger",
    offers: [],
    label: "Trigger",
    section: CORE,
    options: triggers,
    defaultId: "ou-tr-sst",
    optional: false,
  },
  {
    id: "stock",
    offers: [],
    label: "Stock",
    section: FURN,
    options: stocks,
    defaultId: "ou-st-pistol",
    optional: false,
  },
  {
    id: "forend",
    offers: [],
    label: "Forend",
    section: FURN,
    options: forends,
    defaultId: "ou-fe-schnabel",
    optional: false,
    hint: "Holds the barrels to the receiver; comes off first when the gun is taken down.",
  },
  {
    id: "recoilPad",
    offers: [],
    label: "Recoil pad",
    section: FURN,
    options: pads,
    defaultId: "ou-pad-thin",
    optional: false,
  },
  {
    id: "sights",
    offers: [],
    label: "Beads",
    section: SIGHTS,
    options: sights,
    defaultId: "ou-si-brass",
    optional: false,
  },
  {
    id: "optic",
    offers: ["footprint.rmr", "footprint.k", "footprint.acro"],
    label: "Rib-mounted red dot",
    section: SIGHTS,
    options: optics,
    defaultId: null,
    optional: true,
    hint: "Sits on a short plate clamped to the rib just ahead of the receiver.",
  },
  {
    id: "shellCarrier",
    offers: [],
    label: "Butt cuff",
    section: ACCS,
    options: carriers,
    defaultId: null,
    optional: true,
    hint: "Spare shells carried on the right side of the buttstock.",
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

const layoutOf = (build: Build): ba.Layout =>
  (pick(build, "barrels")?.p?.layout as ba.Layout | undefined) ?? "ou";

function blocked(
  build: Build,
  slotId: string,
  product: Product
): string | null {
  const layout = layoutOf(build);
  if (slotId === "forend") {
    const style = product.p?.style;
    if (style === "splinter" && layout === "ou")
      return "Splinter forends are for the side-by-side barrels";
    if ((style === "schnabel" || style === "beaver") && layout === "sxs") {
      return "Shaped for over/under barrels; the side-by-side takes a splinter or rounded forend";
    }
  }
  if (
    slotId === "trigger" &&
    product.p?.style === "double" &&
    layout === "ou"
  ) {
    return "Double triggers are offered on the side-by-side barrel sets";
  }
  // a barrel change is never blocked: reconcile swaps the forend and trigger to suit
  if (
    slotId === "shellCarrier" &&
    pick(build, "stock")?.p?.style === "adjcomb"
  ) {
    return "The cuff would cover the adjustable comb's hardware";
  }
  return null;
}

function reconcile(build: Build): { build: Build; changes: string[] } {
  const changes: string[] = [];
  const picks = { ...build.picks };
  const next = { ...build, picks };
  const layout = layoutOf(next);

  const fe = pick(next, "forend");
  if (fe && blocked(next, "forend", fe)) {
    const to = layout === "sxs" ? "ou-fe-splinter" : "ou-fe-schnabel";
    picks.forend = to;
    changes.push(
      `${fe.name} swapped for the ${layout === "sxs" ? "splinter" : "schnabel"} forend to suit the ${layout === "sxs" ? "side-by-side" : "over/under"} barrels.`
    );
  }
  const tr = pick(next, "trigger");
  if (tr && blocked(next, "trigger", tr)) {
    picks.trigger = "ou-tr-sst";
    changes.push(
      "Double triggers swapped for the single selective trigger: they are offered on side-by-side barrels."
    );
  }
  const sc = pick(next, "shellCarrier");
  if (sc && blocked(next, "shellCarrier", sc)) {
    picks.shellCarrier = null;
    changes.push(
      `${sc.name} removed: it would cover the adjustable comb hardware.`
    );
  }
  return { build: next, changes };
}

/* ------------------------------------------------------------------ */
/* assembly                                                            */
/* ------------------------------------------------------------------ */

const ACTION = "Receiver & action";
const LOCK = "Lockwork & trigger";
const BARREL = "Barrels & chokes";
const FORE = "Forend";
const STOCK = "Stock & pad";
const SIGHT = "Sights & optic";
const ACC = "Accessories";

const add3 = (a: Vec3, b: Vec3): Vec3 => [
  a[0] + b[0],
  a[1] + b[1],
  a[2] + b[2],
];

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

  const act = pick(build, "action") ?? actions[0];
  const bar = pick(build, "barrels") ?? barrelSets[1];
  const ck = pick(build, "chokes") ?? chokes[0];
  const st = pick(build, "stock") ?? stocks[0];
  const layout = (bar.p?.layout as ba.Layout) ?? "ou";
  const sxs = layout === "sxs";
  let fe = pick(build, "forend") ?? forends[0];
  if (blocked(build, "forend", fe)) fe = sxs ? forends[3] : forends[0];
  let trg = pick(build, "trigger") ?? triggers[0];
  if (blocked(build, "trigger", trg)) trg = triggers[0];
  const pad = pick(build, "recoilPad") ?? pads[0];
  const si = pick(build, "sights") ?? sights[0];
  const optic = pick(build, "optic");
  const stockStyle = st.p?.style as ba.StockStyle;
  const sc = stockStyle === "adjcomb" ? undefined : pick(build, "shellCarrier");

  const open = !!act.p?.open;
  const len = bar.p?.len as number;
  const sport = !!bar.p?.sport;
  const ported = sport;
  const d = ba.DIMS[layout];
  const M = ba.muzzleX(len);
  const L = layout;
  const K = `breakaction/${L}`;

  const hingeM = ba.hingeMatrix(layout);
  /** Swing a barrel-borne part open about the hinge pin. */
  const hinged = (key: string, geo: PartGeo) =>
    open ? memo(`${key}/open`, () => movedPart(geo, hingeM)) : geo;
  const hp = (p: Vec3): Vec3 => (open ? ba.hingePoint(layout, p) : p);
  const hv = (v: Vec3): Vec3 => (open ? ba.hingeVector(v) : v);
  const wood: MatKey = stockStyle === "synthetic" ? "polymer" : "furniture";

  const names = sxs ? ["right", "left"] : ["under", "over"];

  /* receiver and action ---------------------------------------------- */
  add(
    "receiver",
    "Receiver",
    ACTION,
    `Low, rounded ${sxs ? "side-by-side" : "over/under"} boxlock receiver: the serialised part. It holds the lockwork, the standing breech the shells fire against, and the hinge the barrels swing on.`,
    memo(`${K}/receiver`, () => ba.receiver(layout)),
    [0, 0, 0]
  );
  add(
    "top-lever",
    "Top lever",
    ACTION,
    "Push it to the right and it draws the locking bolt back, freeing the barrels to hinge down.",
    memo(`${K}/toplever/${open}`, () => ba.topLever(layout, open)),
    [0, 70, 0]
  );
  add(
    "safety",
    "Safety and barrel selector",
    ACTION,
    "Thumb slide on the tang: forward to fire, back for safe. The small toggle chooses which barrel fires first.",
    memo(`${K}/safety`, () => ba.safety(layout)),
    [-14, 52, 0]
  );
  add(
    "locking-bolt",
    "Locking bolt",
    ACTION,
    "Spring-loaded bolt in the standing breech: its lugs slide into the barrels' monobloc to hold the action shut.",
    memo(`${K}/lockbolt/${open}`, () => ba.lockingBolt(layout, open)),
    sxs ? [-40, 62, 0] : [-12, 40, 0]
  );
  add(
    "hinge-pin",
    "Hinge pin",
    ACTION,
    "Hardened cross pin at the front of the receiver: the barrels hook over it and pivot on it to open.",
    memo(`${K}/hingepin`, () => ba.hingePin(layout)),
    [10, -50, 75]
  );
  for (const i of [0, 1]) {
    add(
      `firing-pin-${names[i]}`,
      `Firing pin (${names[i]})`,
      ACTION,
      `Runs through the standing breech: the hammer drives it into the primer of the ${names[i]} barrel's shell.`,
      memo(`${K}/firingpin/${i}`, () => ba.firingPin(layout, i)),
      [-16 + i * 14, 54 + i * 14, 0]
    );
  }

  /* lockwork ---------------------------------------------------------- */
  add(
    "trigger-plate",
    "Trigger plate",
    LOCK,
    "Steel plate closing the bottom of the receiver; the trigger, sears and hammers are built up on it.",
    memo(`${K}/plate`, () => ba.triggerPlate(layout)),
    [0, -30, 0]
  );
  const tStyle = trg.p?.style as ba.TriggerStyle;
  const blade = trg.p?.blade as "gold" | "steel";
  add(
    "trigger",
    tStyle === "double" ? "Triggers" : "Trigger",
    LOCK,
    tStyle === "double"
      ? "Two blades: the front fires the right barrel, the rear the left."
      : tStyle === "adj"
        ? "Adjustable blade on a slotted carrier; the mechanism shifts to the second barrel after the first shot."
        : "Single selective trigger: fires one barrel, then the recoil sets it up for the other.",
    memo(`${K}/trigger/${tStyle}/${blade}`, () =>
      ba.trigger(layout, tStyle, blade)
    ),
    [38, -62, 0],
    fromSlot("trigger", trg)
  );
  add(
    "trigger-guard",
    "Trigger guard",
    LOCK,
    "Bow around the trigger, screwed to the trigger plate; its tang runs back under the grip.",
    memo(`${K}/guard/${stockStyle}`, () => ba.triggerGuard(layout, stockStyle)),
    [0, -172, 0]
  );
  for (const i of [0, 1]) {
    add(
      `hammer-${names[i]}`,
      `Hammer (${names[i]})`,
      LOCK,
      `Spring-driven hammer inside the receiver that strikes the ${names[i]} firing pin when the sear lets it go.`,
      memo(`${K}/hammer/${i}`, () => ba.hammer(layout, i)),
      [-76 + i * 50, -96, 0]
    );
    add(
      `cocking-rod-${names[i]}`,
      `Cocking rod (${names[i]})`,
      LOCK,
      "Pushed back by the forend iron as the barrels open, it rocks the hammer back to cocked.",
      memo(`${K}/cockrod/${i}`, () => ba.cockingRod(layout, i)),
      [0, -128 - i * 14, 0]
    );
  }
  add(
    "hammer-springs",
    "Hammer springs",
    LOCK,
    "Coil springs on guide rods that power the hammers.",
    memo(`${K}/hsprings`, () => ba.hammerSprings(layout)),
    [-64, -150, 0]
  );

  /* barrels (all of these ride the hinge) ---------------------------- */
  const BE: Vec3 = [170, 110, 0];
  const bKey = `${K}/barrels/${len}/${sport}/${ported}`;
  add(
    "barrels",
    sxs ? "Barrels (side-by-side)" : "Barrels (over/under)",
    BARREL,
    `${len}" 12 gauge barrels joined at the breech in a monobloc${sxs ? ", laid side by side" : " with side ribs between the tubes"}.${ported ? " Ported near the muzzles to cut muzzle rise." : ""} The hook under the monobloc sits on the hinge pin.`,
    hinged(
      bKey,
      memo(bKey, () => ba.barrels(layout, len, sport, ported))
    ),
    BE,
    fromSlot("barrels", bar)
  );
  const rKey = `${K}/rib/${len}/${sport}`;
  add(
    "rib",
    sxs ? "Concave rib" : "Ventilated top rib",
    BARREL,
    sxs
      ? "Narrow rib filed concave between the barrels, so the eye runs straight down the middle."
      : `${sport ? "Wide, raised" : "Ventilated"} sighting rib on posts along the over barrel: a flat plane for the eye that sheds heat shimmer.`,
    hinged(
      rKey,
      memo(rKey, () => ba.rib(layout, len, sport))
    ),
    add3(BE, hv([0, 26, 0]))
  );
  const ckStyle = ck.p?.style as ba.ChokeStyle;
  for (const i of [0, 1]) {
    const key = `${K}/choke/${len}/${i}/${ckStyle}`;
    add(
      `choke-${names[i]}`,
      `Choke tube (${names[i]})`,
      BARREL,
      `${i === 0 ? "Improved cylinder" : "Modified"} tube in the ${names[i]} barrel: the constriction that sets how tight the pattern holds.`,
      hinged(
        key,
        memo(key, () => ba.choke(layout, len, i, ckStyle))
      ),
      add3(BE, hv([110, sxs ? 0 : i * 14 - 6, sxs ? (i === 0 ? 30 : -30) : 0])),
      i === 0 ? fromSlot("chokes", ck) : {}
    );
  }
  for (const i of [0, 1]) {
    const key = `${K}/ejector/${i}/${open}`;
    add(
      `ejector-${names[i]}`,
      `Ejector (${names[i]})`,
      BARREL,
      "Slides in a channel in the monobloc. Opening lifts the shell rim; a fired case is kicked clear, a live shell is only raised.",
      hinged(
        key,
        memo(key, () => ba.ejector(layout, i, open))
      ),
      add3(
        BE,
        hv([-72, i === 0 ? -8 : 20, (sxs ? i === 0 : i === 0) ? 46 : -46])
      )
    );
  }
  for (const i of [0, 1]) {
    const key = `${K}/shell/${i}/${open}`;
    add(
      `shell-${names[i]}`,
      `Shell (${names[i]} chamber)`,
      BARREL,
      `12 gauge 2¾" shell in the ${names[i]} chamber${open ? ", lifted by the ejector so it can be taken out by hand" : ""}.`,
      hinged(
        key,
        memo(key, () => ba.shell(layout, i, open))
      ),
      add3(
        BE,
        hv([-160, sxs ? 10 : 10 + i * 8, sxs ? (i === 0 ? 18 : -18) : 0])
      )
    );
  }

  /* sights ----------------------------------------------------------- */
  const front = si.p?.front as ba.FrontSight;
  const mid = !!si.p?.mid || sport;
  const fKey = `${K}/front/${len}/${sport}/${front}`;
  add(
    "front-bead",
    "Front sight",
    SIGHT,
    front === "brass"
      ? "Brass bead at the muzzle end of the rib."
      : front === "white"
        ? "White bead at the muzzle end of the rib."
        : `${front === "red" ? "Red" : "Green"} fibre-optic pipe that glows in daylight at the end of the rib.`,
    hinged(
      fKey,
      memo(fKey, () => ba.frontSight(layout, len, sport, front))
    ),
    add3(BE, hv([0, 54, 0])),
    fromSlot("sights", si)
  );
  if (mid) {
    const mKey = `${K}/mid/${len}/${sport}`;
    add(
      "mid-bead",
      "Mid bead",
      SIGHT,
      "Small steel bead halfway down the rib: stacked under the front bead it shows the head is down on the comb.",
      hinged(
        mKey,
        memo(mKey, () => ba.midBead(layout, len, sport))
      ),
      add3(BE, hv([0, 46, 0]))
    );
  }

  /* forend ----------------------------------------------------------- */
  const feStyle = fe.p?.style as ba.ForendStyle;
  const FE: Vec3 = [30, -120, 0];
  const feKey = `${K}/forend/${feStyle}/${wood}`;
  add(
    "forend",
    "Forend",
    FORE,
    `${fe.name}. Snapped onto the barrels under the ${sxs ? "tubes" : "under barrel"}, it holds them to the receiver; pull its latch and it lifts off for takedown.`,
    hinged(
      feKey,
      memo(feKey, () => ba.forend(layout, feStyle, wood))
    ),
    FE,
    fromSlot("forend", fe)
  );
  const ironKey = `${K}/iron`;
  add(
    "forend-iron",
    "Forend iron",
    FORE,
    "Steel insert in the forend whose curved knuckle bears on the receiver and works the ejectors and cocking rods.",
    hinged(
      ironKey,
      memo(ironKey, () => ba.forendIron(layout))
    ),
    add3(FE, [0, -60, 0])
  );
  const latchKey = `${K}/latch/${feStyle}`;
  add(
    "forend-latch",
    "Forend latch",
    FORE,
    "Lever in the belly of the forend: pull it down to release the forend from the barrels.",
    hinged(
      latchKey,
      memo(latchKey, () => ba.forendLatch(layout, feStyle))
    ),
    add3(FE, [40, -46, 0])
  );

  /* stock ------------------------------------------------------------ */
  const SE: Vec3 = [-90, 0, 0];
  add(
    "stock",
    "Stock",
    STOCK,
    `${st.name}. The head is fitted to the back of the receiver and the tangs, and held there by a long stock bolt.`,
    memo(`${K}/stock/${stockStyle}`, () => ba.stock(layout, stockStyle, wood)),
    SE,
    fromSlot("stock", st)
  );
  add(
    "stock-bolt",
    "Stock bolt",
    STOCK,
    "Long bolt from the butt through the stock into the receiver; it comes out through the butt once the pad is off.",
    memo(`${K}/stockbolt/${stockStyle}`, () =>
      ba.stockBolt(layout, stockStyle)
    ),
    [-110, -190, 0]
  );
  const padStyle = pad.p?.style as ba.PadStyle;
  add(
    "recoil-pad",
    "Recoil pad",
    STOCK,
    pad.blurb,
    memo(`${K}/pad/${padStyle}/${stockStyle}`, () =>
      ba.recoilPad(layout, padStyle, stockStyle)
    ),
    add3(SE, [-60, 0, 0]),
    fromSlot("recoilPad", pad)
  );

  /* optic ------------------------------------------------------------ */
  if (optic) {
    const pKey = `${K}/opticplate/${len}/${sport}`;
    add(
      "optic-plate",
      "Rib optic plate",
      SIGHT,
      "Short plate clamped to the rib by screws through its side jaws, drilled for the red dot's footprint.",
      hinged(
        pKey,
        memo(pKey, () => ba.opticPlate(layout, len, sport))
      ),
      add3(BE, hv([-40, 40, 0]))
    );
    const model = optic.p?.model as string;
    const m = accessory(model);
    const deck = ba.opticDeck(layout, sport, len);
    const oKey = `${K}/optic/${model}/${len}/${sport}`;
    const seat = new THREE.Matrix4().makeTranslation(ba.OPTIC_X, deck, 0);
    const placed = memo(oKey, () => movedPart(m.geo, seat));
    add(
      "optic",
      "Red dot",
      SIGHT,
      optic.blurb,
      hinged(oKey, placed),
      add3(BE, hv([-40, 80, 0])),
      {
        ...fromSlot("optic", optic),
      }
    );
  }

  /* butt cuff -------------------------------------------------------- */
  if (sc) {
    const mat = sc.p?.mat as MatKey;
    const count = sc.p?.count as number;
    add(
      "cuff",
      "Butt cuff",
      ACC,
      sc.blurb,
      memo(`${K}/cuff/${stockStyle}/${mat}/${count}`, () =>
        ba.cuff(layout, stockStyle, mat, count)
      ),
      add3(SE, [0, 0, 60]),
      fromSlot("shellCarrier", sc)
    );
    add(
      "cuff-shells",
      "Spare shells",
      ACC,
      `${count} spare 12 gauge shells riding in the cuff's loops.`,
      memo(`${K}/cuffshells/${stockStyle}/${count}`, () =>
        ba.cuffShells(layout, stockStyle, count)
      ),
      add3(SE, [0, 0, 110])
    );
  }

  /* anchors ---------------------------------------------------------- */
  const prof = ba.stockStation(layout, stockStyle, -300);
  const fsX = ba.frontSightX(len);
  const topY = sxs ? 14 : 24 + 14;
  const padX = ba.BUTT_X - ba.PAD_T[padStyle];
  const butt = ba.stockStation(layout, stockStyle, ba.BUTT_X);
  const feEnd = ba.forendEnd(layout, feStyle);
  const anchors: Record<string, Vec3> = {
    action: [-50, d.recTop + 14, 0],
    barrels: hp([M * 0.6, topY - (sxs ? 0 : 2), sxs ? 26 : 16]),
    chokes: hp([M + ba.CHOKE_EXT[ckStyle] + 12, sxs ? 0 : 12, 0]),
    trigger: [-46, d.plateBot - 48, 6],
    stock: [-300, (prof.top + prof.bot) / 2 + 10, prof.w + 10],
    forend: hp([
      (feEnd + 100) / 2,
      ba.forendBottom(layout, feStyle, (feEnd + 100) / 2) - 10,
      0,
    ]),
    recoilPad: [padX - 10, (butt.top + butt.bot) / 2, 0],
    sights: hp([fsX, ba.ribTop(layout, sport, len, fsX) + 12, 0]),
    optic: hp([ba.OPTIC_X, ba.opticDeck(layout, sport, len) + 34, 0]),
    shellCarrier: [-330, prof.bot + 14, prof.w + 30],
  };

  /* notes ------------------------------------------------------------ */
  if (len < 26) {
    notes.push({
      level: "info",
      text: `The ${len}" coach barrels are above the 18" federal minimum barrel length for shotguns, so this is an ordinary shotgun under federal law. Some places set their own rules; check before ordering.`,
    });
  }
  if (ported) {
    notes.push({
      level: "info",
      text: "Ported barrels throw some of the muzzle blast upward and sideways: it is louder for anyone standing beside the shooter.",
    });
  }

  return { parts, notes, anchors };
}

export const BREAKACTION: PlatformDef = {
  id: "breakaction",
  name: "Break-action shotgun",
  short: "Over/under",
  blurb:
    "12 gauge boxlock over/under in the field and sporting idiom, with a side-by-side barrel option. Open the action to see it broken on its hinge.",
  slots,
  finishZones: [
    {
      id: "receiver",
      label: "Receiver",
      options: ["nickel", "stainless", "marine", "blued", "matteblue"],
      defaultId: "nickel",
    },
    {
      id: "metal",
      label: "Barrels",
      options: ["blued", "matteblue", "black"],
      defaultId: "blued",
    },
    {
      id: "furniture",
      label: "Stock & forend",
      options: [
        "walnut",
        "darkwalnut",
        "rosewood",
        "laminate",
        "greylam",
        "black",
      ],
      defaultId: "walnut",
    },
  ],
  groups: [ACTION, LOCK, BARREL, FORE, STOCK, SIGHT, ACC],
  base: {
    label: "Receiver, lockwork and fittings",
    detail:
      "Receiver, top lever, locking bolt, hammers and springs, firing pins, cocking rods, hinge pin, trigger plate, trigger guard, forend iron and stock bolt",
    price: 1200,
  },
  blocked,
  reconcile,
  assemble,
};
