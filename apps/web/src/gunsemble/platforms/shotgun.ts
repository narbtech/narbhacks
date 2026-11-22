import { accessory } from "../geometry/accessories";
import type { MatKey, PartGeo, Vec3 } from "../geometry/kit";
import { memo } from "../geometry/kit";
import * as sg from "../geometry/shotgun";
import { SG } from "../geometry/shotgun";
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
      id: "sg-bbl-185",
      brand: "Mossberg",
      name: '18.5" Cylinder Bore barrel',
      price: 190,
      blurb:
        "Short, open-choked defensive barrel with a bead at the muzzle; the classic 500 security length.",
      p: { len: 18.5, style: "plain" },
    },
    {
      id: "sg-bbl-20hs",
      brand: "Mossberg",
      name: '20" Cylinder Bore barrel with heat shield',
      price: 240,
      blurb:
        "Longer defensive barrel under a perforated shield that keeps the support hand off hot steel; long enough for an extended tube.",
      p: { len: 20, style: "shield" },
    },
    {
      id: "sg-bbl-28vr",
      requires: ["moss500", "choke.accu"],
      brand: "Mossberg",
      name: '28" Vent Rib Accu-Choke barrel',
      price: 270,
      blurb:
        "Field barrel for birds and clays: a ventilated sighting rib and interchangeable choke tubes.",
      p: { len: 28, style: "vent" },
    },
  ],
  { category: "barrel", requires: ["moss500"] }
);

const tubes: Product[] = tag(
  [
    {
      id: "sg-tube-5",
      brand: "Mossberg",
      name: "Standard 5-shot magazine tube",
      price: 40,
      blurb:
        "Factory-length tube holding five 2¾-inch shells, ending a few inches short of an 18.5-inch muzzle.",
      p: { rounds: 5, ext: false },
    },
    {
      id: "sg-tube-8",
      brand: "Mossberg",
      name: "590 extended 8-shot magazine tube",
      price: 75,
      blurb:
        "Full-length tube that runs out level with a 20-inch muzzle and is clamped to the barrel.",
      p: { rounds: 8, ext: true },
    },
  ],
  { category: "magazine", requires: ["moss500"] }
);

const forends: Product[] = tag(
  [
    {
      id: "sg-fe-corncob",
      brand: "Mossberg",
      name: "590 corncob forend",
      price: 45,
      blurb:
        "Deeply ribbed pump forend that stays put in a wet or gloved hand while it slides on the action bars.",
      p: { action: "pump", style: "corncob" },
    },
    {
      id: "sg-fe-moe",
      brand: "Magpul",
      name: "MOE M-LOK forend for Mossberg 590/590A1",
      price: 40,
      blurb:
        "Pump forend with a front hand stop and M-LOK slots for a weapon light.",
      tags: ["mlok"],
      p: { action: "pump", style: "moe" },
    },
    {
      id: "sg-fe-wood",
      brand: "Mossberg",
      name: "Walnut field forend",
      price: 70,
      blurb: "Smooth, hand-filling walnut pump forend for a field gun.",
      tags: ["wood"],
      p: { action: "pump", style: "wood" },
    },
    {
      id: "sg-fe-930",
      brand: "Mossberg",
      name: "930 synthetic forend",
      price: 55,
      blurb:
        "Fixed forend for the gas-operated semi-automatic action; it wraps the gas piston on the magazine tube.",
      p: { action: "semi", style: "slim" },
    },
    {
      id: "sg-fe-940mlok",
      brand: "Mossberg",
      name: "940 Pro aluminium M-LOK forend",
      price: 150,
      blurb:
        "Fixed, vented aluminium forend for the semi-automatic, with M-LOK slots on every side but the top.",
      tags: ["mlok"],
      p: { action: "semi", style: "alu" },
    },
  ],
  { category: "handguard", requires: ["moss500"] }
);

const stocks: Product[] = tag(
  [
    {
      id: "sg-st-field",
      brand: "Mossberg",
      name: "Synthetic field stock",
      price: 60,
      blurb:
        "Factory polymer stock with a gentle pistol grip and a thick vented pad.",
      p: { style: "field" },
    },
    {
      id: "sg-st-sga",
      brand: "Magpul",
      name: "SGA stock for Mossberg 500/590",
      price: 115,
      blurb:
        "Near-vertical grip, raised comb and spacers to set length of pull; a favourite on defensive pumps.",
      p: { style: "sga" },
    },
    {
      id: "sg-st-leo",
      brand: "Mesa Tactical",
      name: "LEO telescoping stock kit",
      price: 210,
      blurb:
        "Receiver adapter with an AR pistol grip and buffer tube, carrying a collapsible stock that adjusts to body armour or a short reach.",
      p: { style: "leo" },
    },
    {
      id: "sg-st-walnut",
      brand: "Mossberg",
      name: "Walnut field stock",
      price: 130,
      blurb:
        "Traditional oiled walnut stock with a capped pistol grip and a white-line pad.",
      tags: ["wood"],
      p: { style: "walnut" },
    },
  ],
  { category: "stock", requires: ["moss500"] }
);

const sights: Product[] = tag(
  [
    {
      id: "sg-si-bead",
      brand: "Mossberg",
      name: "Brass bead",
      price: 5,
      blurb:
        "A single bead at the muzzle: point the gun, do not aim it. Rides on the rib of a field barrel.",
      p: { kind: "bead" },
    },
    {
      id: "sg-si-ghost",
      brand: "Mossberg",
      name: "Ghost ring sight set",
      price: 110,
      blurb:
        "Large-aperture rear on the receiver with a protected, tritium-dotted front blade: fast and precise with slugs.",
      p: { kind: "ghost" },
    },
    {
      id: "sg-si-rifle",
      brand: "Mossberg",
      name: "Adjustable rifle sights",
      price: 65,
      blurb:
        "Notched rear leaf and a ramp front with a gold bead, for slug shooting from a plain barrel.",
      p: { kind: "rifle" },
    },
  ],
  { category: "sight.iron", requires: ["moss500"] }
);

const optics = RIFLE_OPTICS.filter((o) => o.tags?.includes("dot"));

const lights = RIFLE_LIGHTS;

const carriers: Product[] = tag(
  [
    {
      id: "sg-sc-sureshell",
      brand: "Mesa Tactical",
      name: "SureShell aluminium carrier, 6 shells",
      price: 75,
      blurb:
        "Side saddle that bolts to the left of the receiver through the trigger housing pins and holds six spare shells.",
      p: { kind: "sureshell" },
    },
    {
      id: "sg-sc-card",
      requires: [],
      brand: "Esstac",
      name: "Shotgun card, 6 shells",
      price: 30,
      blurb:
        "Elastic shell loops on a hook-and-loop card that presses onto a loop panel on the receiver; swap a loaded card in seconds.",
      p: { kind: "card" },
    },
  ],
  { category: "shell.carrier", requires: ["moss500"] }
);

const CORE = "Core parts";
const SIGHTS = "Optics & sights";
const ACCS = "Accessories";

const slots: SlotDef[] = [
  {
    id: "barrel",
    offers: ["moss500"],
    label: "Barrel",
    section: CORE,
    options: barrels,
    defaultId: "sg-bbl-185",
    optional: false,
  },
  {
    id: "tube",
    offers: ["moss500"],
    label: "Magazine tube",
    section: CORE,
    options: tubes,
    defaultId: "sg-tube-5",
    optional: false,
    hint: "Holds the shells under the barrel; an extended tube needs a barrel at least as long.",
  },
  {
    id: "forend",
    offers: ["moss500"],
    label: "Forend and action",
    section: CORE,
    options: forends,
    defaultId: "sg-fe-corncob",
    optional: false,
    hint: "Decides the action: pump forends slide on the action bars, semi-automatic forends are fixed over the gas system.",
  },
  {
    id: "stock",
    offers: ["moss500"],
    label: "Stock",
    section: CORE,
    options: stocks,
    defaultId: "sg-st-field",
    optional: false,
  },
  {
    id: "sights",
    offers: ["moss500"],
    label: "Sights",
    section: SIGHTS,
    options: sights,
    defaultId: "sg-si-bead",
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
    hint: "Fitted on a short Picatinny rail screwed to the receiver top.",
  },
  {
    id: "light",
    offers: ["mlok", "picatinny"],
    label: "Weapon light",
    section: ACCS,
    options: lights,
    defaultId: null,
    optional: true,
    hint: "Mounts on an M-LOK forend through a short rail section.",
  },
  {
    id: "shellCarrier",
    offers: ["moss500"],
    label: "Shell carrier",
    section: ACCS,
    options: carriers,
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

const WOOD_FINISHES = new Set(["walnut", "darkwalnut"]);
const isWood = (p?: Product) => !!p?.tags?.includes("wood");
const barrelLen = (b?: Product) => (b?.p?.len as number | undefined) ?? 18.5;

function tubeFit(barrel: Product | undefined, tube: Product): string | null {
  if (tube.p?.ext && barrelLen(barrel) < 20) {
    return `Needs a barrel of at least 20"; the ${barrelLen(barrel)}" barrel is shorter than the tube`;
  }
  return null;
}

function sightFit(barrel: Product | undefined, s: Product): string | null {
  const style = barrel?.p?.style;
  if (s.p?.kind === "rifle" && style === "shield") {
    return "The heat shield covers the barrel where the rear leaf mounts";
  }
  if (s.p?.kind === "rifle" && style === "vent") {
    return "Rifle sights need a plain barrel; the vent rib takes a bead";
  }
  if (s.p?.kind === "ghost" && style === "vent") {
    return "The ghost ring front blade needs a plain barrel without a rib";
  }
  return null;
}

function blocked(
  build: Build,
  slotId: string,
  product: Product
): string | null {
  const barrel = pick(build, "barrel");
  if (slotId === "tube") return tubeFit(barrel, product);
  if (slotId === "barrel") {
    const tube = pick(build, "tube");
    if (tube?.p?.ext && barrelLen(product) < 20) {
      return "Too short for the extended magazine tube";
    }
  }
  if (slotId === "sights") return sightFit(barrel, product);
  if (slotId === "light" && !pick(build, "forend")?.tags?.includes("mlok")) {
    return "Needs an M-LOK forend to mount on";
  }
  return null;
}

function reconcile(build: Build): { build: Build; changes: string[] } {
  const changes: string[] = [];
  const picks = { ...build.picks };
  const finishes = { ...build.finishes };
  const next = { ...build, picks, finishes };

  const barrel = pick(next, "barrel");
  const tube = pick(next, "tube");
  if (tube && tubeFit(barrel, tube)) {
    picks.tube = tubes[0].id;
    changes.push(
      `Magazine tube changed to the ${tubes[0].name} to suit the ${barrelLen(barrel)}" barrel.`
    );
  }
  const s = pick(next, "sights");
  if (s && sightFit(barrel, s)) {
    picks.sights = sights[0].id;
    changes.push(
      `Sights changed to the ${sights[0].name}: ${sightFit(barrel, s)}.`
    );
  }
  const light = pick(next, "light");
  if (light && !pick(next, "forend")?.tags?.includes("mlok")) {
    picks.light = null;
    changes.push("Weapon light removed: it needs an M-LOK forend to mount on.");
  }

  // wood finishes belong to wood furniture, and wood is never painted
  const anyWood = isWood(pick(next, "stock")) || isWood(pick(next, "forend"));
  const woodFinish = WOOD_FINISHES.has(finishes.furniture ?? "black");
  if (anyWood && !woodFinish) {
    finishes.furniture = "walnut";
    changes.push(
      "Furniture finish set to walnut to match the wood stock or forend."
    );
  } else if (!anyWood && woodFinish) {
    finishes.furniture = "black";
    changes.push(
      "Furniture finish set to black: walnut finishes are for wood furniture."
    );
  }
  return { build: next, changes };
}

/* ------------------------------------------------------------------ */
/* assembly                                                            */
/* ------------------------------------------------------------------ */

const RECV = "Receiver & action";
const BBL = "Barrel & magazine";
const FORE = "Forend & operating system";
const FCG = "Trigger group";
const STOCK = "Stock";
const ACC = "Accessories";

const snap = (x: number) =>
  Math.round((x - SG.RAIL_PHASE) / 10) * 10 + SG.RAIL_PHASE;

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

  const barrel = pick(build, "barrel") ?? barrels[0];
  const tube = pick(build, "tube") ?? tubes[0];
  const fe = pick(build, "forend") ?? forends[0];
  const stock = pick(build, "stock") ?? stocks[0];
  const sight = pick(build, "sights") ?? sights[0];

  const len = barrel.p?.len as number;
  const bStyle = barrel.p?.style as sg.BarrelStyle;
  const ext = !!tube.p?.ext;
  const te = sg.tubeEnd(ext);
  const action = (fe.p?.action as sg.Action) ?? "pump";
  const semi = action === "semi";
  const feStyle = fe.p?.style as sg.ForendStyle;
  const [fx0, fx1] = sg.forendX(feStyle);
  const mx = sg.muzzleX(len);
  const woodFinish = WOOD_FINISHES.has(build.finishes.furniture ?? "black");
  // synthetic parts stay black polymer when the furniture zone is a wood finish
  const furn = (p: Product): MatKey =>
    isWood(p) || !woodFinish ? "furniture" : "polymer";

  /* receiver & action */
  add(
    "receiver",
    "Receiver",
    RECV,
    "Slab-sided frame that ties everything together: shells go in through the loading port underneath and come out of the ejection port on the right.",
    memo("sg/receiver", sg.receiver),
    [0, 0, 0]
  );
  add(
    "safety",
    "Tang safety",
    RECV,
    "Sliding button on top of the receiver, under the thumb for either hand. Back is safe, forward is fire.",
    memo("sg/safety", sg.safetyButton),
    [0, 45, 0]
  );
  add(
    "bolt",
    "Bolt",
    RECV,
    semi
      ? "Carries the twin extractors and the locking block that wedges into the barrel extension; the handle on the right cocks it by hand."
      : "Carries the twin extractors and the locking block that wedges into the barrel extension when the forend is pushed home.",
    memo(`sg/bolt/${action}`, () => sg.bolt(action)),
    [-200, 35, 0]
  );
  add(
    "bolt-slide",
    semi ? "Bolt carrier" : "Bolt slide",
    RECV,
    semi
      ? "Driven back by the action bars when the gas piston fires, unlocking and cycling the bolt."
      : "Links the action bars to the bolt: the first inch of forend travel cams the bolt unlocked.",
    memo(`sg/slide/${action}`, () => sg.boltSlide(action)),
    [-230, -15, 0]
  );
  add(
    "elevator",
    "Elevator",
    RECV,
    "Shell lifter: catches each shell as it leaves the magazine and raises it in line with the chamber.",
    memo("sg/elevator", sg.elevator),
    [-10, -80, 0]
  );
  add(
    "shell",
    "12 gauge shell",
    RECV,
    "A 2¾-inch shell resting on the elevator, brass head to the rear, ready to be lifted and chambered.",
    memo("sg/shell", sg.shell),
    [0, -42, 0],
    { at: [-105, SG.TUBE_Y, 0] }
  );

  /* barrel & magazine */
  add(
    "barrel",
    "Barrel",
    BBL,
    "Smooth-bored 12 gauge barrel. Its lug slips over the magazine tube and the magazine cap holds it on, so it comes off without tools.",
    memo(`sg/barrel/${len}/${bStyle}/${te}/${semi}`, () =>
      sg.barrel(len, bStyle, te, semi)
    ),
    [80, 75, 0],
    fromSlot("barrel", barrel)
  );
  add(
    "tube",
    "Magazine tube",
    BBL,
    `Tubular magazine under the barrel holding ${tube.p?.rounds} shells nose to tail.`,
    memo(`sg/tube/${te}`, () => sg.magazineTube(te)),
    [0, 0, 0],
    fromSlot("tube", tube)
  );
  add(
    "spring",
    "Magazine spring",
    BBL,
    "Pushes the follower and the shells rearward towards the receiver.",
    memo(`sg/spring/${te}`, () => sg.magazineSpring(te)),
    [30, -62, 0]
  );
  add(
    "follower",
    "Follower",
    BBL,
    "Smooth cup between the spring and the last shell, shaped so it cannot tip in the tube.",
    memo("sg/follower", sg.follower),
    [-25, -62, 0]
  );
  add(
    "mag-cap",
    "Magazine cap",
    BBL,
    "Knurled cap on the end of the tube. Unscrew it and the barrel slides off forward.",
    memo(`sg/cap/${te}`, () => sg.magazineCap(te)),
    [110, 0, 0]
  );
  if (ext) {
    add(
      "barrel-clamp",
      "Magazine extension clamp",
      BBL,
      "Clamps the long tube to the barrel so the muzzle end of the tube cannot flex or rattle.",
      memo(`sg/clamp/${te - 90}`, () => sg.barrelClamp(te - 90)),
      [60, 38, 0]
    );
  }

  /* forend & operating system */
  const feMat = furn(fe);
  add(
    "forend",
    semi ? "Forend (fixed)" : "Pump forend",
    FORE,
    semi
      ? "Fixed handguard over the gas system. On a semi-automatic it only gives the support hand a hold."
      : "Rack it back and forward to work the action: it drags the action bars, which unlock, extract and reload.",
    memo(`sg/forend/${feStyle}/${feMat}`, () => sg.forend(feStyle, feMat)),
    [40, -130, 0],
    fromSlot("forend", fe)
  );
  if (semi) {
    add(
      "gas-piston",
      "Gas piston assembly",
      FORE,
      "Sleeve and seal on the magazine tube. Gas tapped from the barrel drives it rearward to cycle the action.",
      memo("sg/piston", sg.gasPiston),
      [40, -185, 0]
    );
  }
  const barsEnd = semi ? SG.PISTON_X0 : fx0 + 70;
  add(
    "action-bars",
    "Action bars",
    FORE,
    semi
      ? "Twin bars from the gas piston back to the bolt carrier."
      : "Twin bars from the forend's slide tube back to the bolt slide, so the forend works the bolt.",
    memo(`sg/bars/${action}/${barsEnd}/${fx0}`, () =>
      sg.actionBars(action, barsEnd, semi ? undefined : [fx0 + 4, fx1 - 6])
    ),
    [20, semi ? -230 : -195, 0]
  );

  /* trigger group */
  add(
    "trigger-group",
    "Trigger group",
    FCG,
    semi
      ? "Trigger, hammer and guard in one housing held by a single pin, with the bolt release on the right."
      : "Trigger, hammer and guard in one housing held by a single pin; the action lock lever behind the guard frees the forend.",
    memo(`sg/fcg/${action}`, () => sg.triggerGroup(action)),
    [-10, -125, 0]
  );
  add(
    "trigger-pin",
    "Trigger housing pin",
    FCG,
    "One cross pin holds the whole trigger group in. Push it out and the group drops free.",
    memo("sg/tpin", sg.triggerPin),
    [0, -60, 70]
  );

  /* stock */
  const stStyle = stock.p?.style as sg.StockStyle;
  const stMat = furn(stock);
  add(
    "stock",
    "Stock",
    STOCK,
    "Shoulders the gun and sets where the eye sits over the sight line.",
    memo(`sg/stock/${stStyle}/${stMat}`, () => sg.stock(stStyle, stMat)),
    [-300, 0, 0],
    fromSlot("stock", stock)
  );
  add(
    "recoil-pad",
    "Recoil pad",
    STOCK,
    "Rubber pad that spreads a 12 gauge's kick over the shoulder.",
    memo(`sg/pad/${stStyle}`, () => sg.recoilPad(stStyle)),
    [-360, 0, 0]
  );
  add(
    "stock-bolt",
    "Stock bolt",
    STOCK,
    "Long bolt through the stock into the rear of the receiver.",
    memo("sg/stockbolt", sg.stockBolt),
    [-160, 0, 0]
  );

  /* sights */
  const kind = sight.p?.kind as "bead" | "ghost" | "rifle";
  const ribLift = bStyle === "vent" ? 6.5 : 0;
  const frontX = kind === "bead" ? mx - 6 : mx - 26;
  add(
    "front-sight",
    kind === "bead" ? "Front bead" : "Front sight",
    ACC,
    sight.blurb,
    memo(`sg/front/${kind}`, () => sg.frontSight(kind)),
    [80, 75, 0],
    { ...fromSlot("sights", sight), at: [frontX, ribLift, 0] }
  );
  if (kind === "ghost") {
    add(
      "rear-sight",
      "Ghost ring rear sight",
      ACC,
      "Large rear aperture: look through it, not at it, and put the front blade on target.",
      memo("sg/ghostrear", sg.ghostRear),
      [0, 55, 0]
    );
  } else if (kind === "rifle") {
    add(
      "rear-sight",
      "Rear sight",
      ACC,
      "Adjustable notched leaf on the barrel; screw up or down for slug distance.",
      memo("sg/riflerear", sg.rifleRear),
      [80, 75, 0],
      { at: [120, 1.5, 0] }
    );
  }

  /* accessories */
  const optic = pick(build, "optic");
  if (optic) {
    add(
      "optic-rail",
      "Receiver optic rail",
      ACC,
      "Short Picatinny rail screwed to the receiver top through the factory holes.",
      memo("sg/rail", sg.opticRail),
      [0, 55, 0]
    );
    const m = accessory(optic.p?.model as string);
    const mid = (SG.RAIL_X0 + SG.RAIL_X1) / 2;
    const seat = snap(mid - (m.span[0] + m.span[1]) / 2);
    const lo = Math.ceil((SG.RAIL_X0 - m.span[0] - seat) / 10);
    const hi = Math.floor((SG.RAIL_X1 - m.span[1] - seat) / 10);
    const travel = { min: Math.min(lo, 0), max: Math.max(hi, 0) };
    const steps = Math.max(
      travel.min,
      Math.min(travel.max, build.offsets.optic ?? 0)
    );
    add("optic", "Optic", ACC, optic.blurb, m.geo, [0, 120, 0], {
      ...fromSlot("optic", optic),
      at: [seat + steps * 10, SG.RAIL_TOP, 0],
      travel,
      emitters: m.emitters,
    });
  }

  const light = pick(build, "light");
  const [faceY, faceZ] = sg.mlokFace(feStyle);
  const lightX = fx1 + ((light?.p?.seat as number | undefined) ?? -62);
  if (light && fe.tags?.includes("mlok")) {
    const m = accessory(light.p?.model as string);
    add(
      "light-rail",
      "M-LOK rail section",
      ACC,
      "Short Picatinny section bolted into the forend's M-LOK slots for the light to clamp to.",
      memo("sg/mlokrail", sg.mlokRail),
      [40, -130, 75],
      { at: [lightX, faceY, faceZ], roll: 90 }
    );
    add("light", "Weapon light", ACC, light.blurb, m.geo, [40, -130, 140], {
      ...fromSlot("light", light),
      at: [lightX, faceY, faceZ + sg.MLOK_RAIL_H],
      roll: 90,
      emitters: m.emitters,
    });
  }

  const carrier = pick(build, "shellCarrier");
  if (carrier) {
    const ck = carrier.p?.kind as "sureshell" | "card";
    add(
      "shell-carrier",
      "Shell carrier",
      ACC,
      carrier.blurb,
      memo(`sg/carrier/${ck}`, () => sg.shellCarrier(ck)),
      [0, 0, -70],
      fromSlot("shellCarrier", carrier)
    );
    add(
      "carrier-shells",
      "Spare shells",
      ACC,
      "Six spare 12 gauge shells, brass down, ready to top up the tube or load a slug.",
      memo("sg/carriershells", sg.carrierShells),
      [0, 0, -160]
    );
  }

  /* notes */
  if (len < 20) {
    notes.push({
      level: "info",
      text: `The ${len}" barrel is above the 18" federal minimum for a shotgun; a shorter barrel would make it an NFA short-barreled shotgun.`,
    });
  }
  if (bStyle === "vent") {
    notes.push({
      level: "info",
      text: "US migratory bird hunting limits a shotgun to three shells in total, so a waterfowl gun needs a magazine plug.",
    });
  }
  if (semi) {
    notes.push({
      level: "info",
      text: "Shown on a shared 500/590-pattern model. On real guns, semi-automatic barrels, forends and bolts are model-specific and do not swap with pump-action parts.",
    });
  }

  const anchors: Record<string, Vec3> = {
    barrel: [(60 + mx) / 2, 17, 0],
    tube: [te - 20, SG.TUBE_Y, 17],
    forend: [(fx0 + fx1) / 2, SG.TUBE_Y, feStyle === "alu" ? 36 : 28],
    stock: [-380, -40, 24],
    sights: [frontX, 26 + ribLift, 0],
    optic: [(SG.RAIL_X0 + SG.RAIL_X1) / 2, SG.RAIL_TOP + 8, 0],
    light: [lightX, faceY, faceZ + 12],
    shellCarrier: [-110, -10, -SG.REC_HALF - 10],
  };

  return { parts, notes, anchors };
}

export const SHOTGUN: PlatformDef = {
  id: "shotgun",
  name: "12 gauge shotgun",
  short: "Shotgun",
  blurb:
    "Mossberg 500/590-pattern repeating 12 gauge with a tubular magazine, built as a pump or a gas-operated semi-automatic.",
  slots,
  finishZones: [
    {
      id: "metal",
      label: "Metalwork",
      options: [
        "matteblue",
        "blued",
        "parkerized",
        "marine",
        "nickel",
        "black",
      ],
      defaultId: "matteblue",
    },
    {
      id: "furniture",
      label: "Furniture",
      options: ["black", "fde", "odg", "wolf", "walnut", "darkwalnut"],
      defaultId: "black",
    },
  ],
  groups: [RECV, BBL, FORE, FCG, STOCK, ACC],
  base: {
    label: "Receiver, trigger group and action",
    detail:
      "Receiver, bolt and bolt slide, elevator, action bars, trigger group, safety and magazine cap",
    price: 320,
  },
  blocked,
  reconcile,
  assemble,
};
