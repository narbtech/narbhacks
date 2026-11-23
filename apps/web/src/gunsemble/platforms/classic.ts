import { accessory } from "../geometry/accessories";
import * as cl from "../geometry/classic";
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
import { BIPODS, RIFLE_OPTICS, tag } from "./shared";

/* ------------------------------------------------------------------ */
/* catalog                                                             */
/* ------------------------------------------------------------------ */

const stocks: Product[] = tag(
  [
    {
      id: "cl-st-walnut",
      brand: "Factory",
      name: "Walnut one-piece stock",
      price: 300,
      blurb:
        "The traditional oiled walnut stock with a semi-pistol grip and a steel butt plate, running forward to the front band.",
      tags: ["wood"],
      p: { style: "walnut" },
    },
    {
      id: "cl-st-synthetic",
      brand: "Factory",
      name: "Fibreglass one-piece stock",
      price: 220,
      blurb:
        "The same military shape moulded in fibreglass: it will not swell, crack or shift zero in the rain.",
      tags: ["synthetic"],
      p: { style: "synthetic" },
    },
    {
      id: "cl-st-target",
      brand: "Factory",
      name: "Laminated target stock",
      price: 380,
      blurb:
        "Stable laminated hardwood with a raised comb for a cheek weld behind a scope and a wide, flat forend for the bags.",
      tags: ["laminate"],
      p: { style: "target" },
    },
    {
      id: "cl-st-archangel",
      brand: "Archangel",
      name: "M1A Precision Stock",
      price: 330,
      blurb:
        "Polymer stock with a near-vertical grip, a cheek riser that adjusts for height and a butt that adjusts for length of pull with spacers.",
      tags: ["adjustable"],
      p: { style: "precision" },
    },
    {
      id: "cl-st-chassis",
      brand: "Factory",
      name: "Aluminium chassis with M-LOK forend and collapsible stock",
      price: 900,
      regulatory: ["stock.folding-or-telescoping"],
      blurb:
        "Machined chassis the barrelled action drops into: an M-LOK forend with a full-length top rail, an AR-style pistol grip and a telescoping stock.",
      tags: ["chassis", "mlok", "adjustable"],
      p: { style: "chassis" },
    },
  ],
  { category: "stock" }
);

const barrels: Product[] = tag(
  [
    {
      id: "cl-bbl-22",
      brand: "Factory",
      name: '22" standard-contour barrel',
      price: 350,
      blurb:
        "The full-length rifle barrel: the longest sight radius and the most velocity from the cartridge.",
      p: { len: 22, lengthIn: 22, contour: "standard", threaded: false },
    },
    {
      id: "cl-bbl-18",
      brand: "Factory",
      name: '18" scout barrel',
      price: 380,
      blurb:
        "Four inches shorter for a handier rifle in the woods; the stock, handguard and gas system move back with it.",
      p: { len: 18, lengthIn: 18, contour: "standard", threaded: false },
    },
    {
      id: "cl-bbl-16",
      brand: "Factory",
      name: '16.25" short barrel, threaded 5/8x24',
      price: 400,
      regulatory: ["barrel.threaded"],
      blurb:
        "The shortest barrel that keeps the rifle a rifle, threaded at the muzzle for a modern brake or a suppressor.",
      tags: ["threaded"],
      p: { len: 16.25, lengthIn: 16.25, contour: "standard", threaded: true },
    },
    {
      id: "cl-bbl-22hv",
      brand: "Factory",
      name: '22" heavy match barrel, stainless',
      price: 550,
      blurb:
        "A thicker stainless barrel that stays put as it heats up through a long string; turned down at the muzzle to take the factory devices.",
      tags: ["heavy"],
      p: { len: 22, lengthIn: 22, contour: "heavy", threaded: false },
    },
  ],
  { category: "barrel" }
);

const muzzles: Product[] = tag(
  [
    {
      id: "cl-mz-fs",
      brand: "Factory",
      name: "Long slotted flash suppressor with front sight",
      price: 60,
      blurb:
        "The classic five-slot flash suppressor with the winged front sight and bayonet lug built on, locked by a castle nut.",
      tags: ["castle", "carries-sight"],
      p: { style: "fs" },
    },
    {
      id: "cl-mz-goodiron",
      brand: "Smith Enterprise",
      name: "Good Iron muzzle brake",
      price: 120,
      blurb:
        "Open-sided brake that throws gas left and right to tame recoil; the front sight moves back to the gas cylinder lock.",
      tags: ["castle"],
      p: { style: "brake" },
    },
    {
      id: "cl-mz-vortex",
      brand: "Smith Enterprise",
      name: "Vortex flash eliminator",
      price: 110,
      blurb:
        "Short four-prong flash hider that all but erases muzzle flash; the front sight moves back to the gas cylinder lock.",
      tags: ["castle"],
      p: { style: "short" },
    },
    {
      id: "cl-mz-brake58",
      brand: "Factory",
      name: "5/8x24 ported muzzle brake",
      price: 90,
      requires: ["thread.5/8x24"],
      blurb:
        "Compact brake for the threaded short barrel, with side ports for recoil and top ports to hold the muzzle down.",
      tags: ["threaded"],
      p: { style: "tbrake" },
    },
    {
      id: "cl-mz-omega",
      category: "muzzle.suppressor",
      regulatory: ["nfa.suppressor"],
      requires: ["thread.5/8x24"],
      brand: "SilencerCo",
      name: "Omega 300 suppressor",
      price: 1000,
      blurb:
        "Rifle suppressor rated for .30 calibre, shown threaded straight onto the 5/8x24 short barrel.",
      tags: ["threaded", "nfa"],
      p: { style: "omega" },
    },
  ],
  { category: "muzzle.device" }
);

const handguards: Product[] = tag(
  [
    {
      id: "cl-hg-vent",
      brand: "Factory",
      name: "Ventilated top handguard",
      price: 45,
      blurb:
        "Covers the top of the barrel so the support hand never touches hot steel; the vents let the heat out. Takes the stock's finish.",
      p: { style: "vent" },
    },
    {
      id: "cl-hg-solid",
      brand: "Factory",
      name: "Solid top handguard",
      price: 60,
      blurb:
        "A thicker unvented guard with a raised spine, for the older military look. Takes the stock's finish.",
      p: { style: "solid" },
    },
    {
      id: "cl-hg-ultimak",
      brand: "Ultimak",
      name: "Forward optic rail for M1A / M14",
      price: 130,
      blurb:
        "Aluminium rail that replaces the top handguard and clamps to the barrel, putting a red dot out in front in the scout position.",
      tags: ["scout"],
      p: { style: "scout" },
    },
  ],
  { category: "handguard" }
);

const magazines: Product[] = tag(
  [
    {
      id: "cl-mag-5",
      brand: "Springfield Armory",
      name: "M1A 5-round magazine",
      price: 45,
      blurb:
        "Short steel magazine for hunting seasons with a round limit; it barely clears the stock.",
      p: { rounds: 5 },
    },
    {
      id: "cl-mag-10",
      brand: "Springfield Armory",
      name: "M1A 10-round magazine",
      price: 45,
      blurb: "Ten rounds in a steel box that fits capacity-limited states.",
      p: { rounds: 10 },
    },
    {
      id: "cl-mag-20",
      brand: "Check-Mate Industries",
      name: "M1A / M14 20-round magazine",
      price: 40,
      regulatory: ["magazine.over-10", "magazine.over-15"],
      blurb: "The full-length military-pattern steel magazine.",
      tags: ["hicap"],
      p: { rounds: 20 },
    },
    {
      id: "cl-mag-25",
      brand: "Factory",
      name: "25-round steel magazine",
      price: 60,
      regulatory: ["magazine.over-10", "magazine.over-15"],
      blurb:
        "Extended steel magazine for long strings between reloads; it hangs well below the stock.",
      tags: ["hicap"],
      p: { rounds: 25 },
    },
  ],
  { category: "magazine" }
);

const sights: Product[] = tag(
  [
    {
      id: "cl-si-std",
      brand: "Factory",
      name: "Standard aperture rear, winged front post",
      price: 70,
      blurb:
        "Click-adjustable peep on the receiver heel with a protected post up front: look through the hole and put the post on the target.",
      p: { style: "std" },
    },
    {
      id: "cl-si-match",
      brand: "Factory",
      name: "Hooded match aperture, narrow front blade",
      price: 140,
      blurb:
        "A smaller peep inside a hood that cuts glare, with a thinner front blade for a finer hold at long range.",
      p: { style: "match" },
    },
    {
      id: "cl-si-ghost",
      brand: "Factory",
      name: "Tritium front post, ghost-ring rear",
      price: 160,
      blurb:
        "A big thin rear ring that the eye looks straight through, and a front post with a tritium dot that glows in the dark.",
      p: { style: "ghost" },
    },
  ],
  { category: "sight.iron" }
);

const mounts: Product[] = tag(
  [
    {
      id: "cl-om-sa",
      brand: "Springfield Armory",
      name: "4th Gen aluminium scope mount",
      price: 230,
      blurb:
        "Long aluminium side mount: bolts to the left of the receiver and arches over the rear sight to a full-length Picatinny rail.",
      tags: ["long"],
      p: { style: "sa" },
    },
    {
      id: "cl-om-sadlak",
      brand: "Sadlak Industries",
      name: "M14 / M1A steel scope mount",
      price: 300,
      blurb:
        "Heavy steel side mount that clamps with a big hex screw; it starts ahead of the rear sight so the irons stay usable.",
      p: { style: "sadlak" },
    },
    {
      id: "cl-om-bassett",
      brand: "Bassett Machine",
      name: "M14 / M1A low-profile scope mount",
      price: 260,
      blurb:
        "Short, low side mount that keeps the scope close to the bore for a better cheek weld; suits compact scopes.",
      p: { style: "bassett" },
    },
  ],
  { category: "optic.mount" }
);

const scopes: Product[] = [
  {
    id: "cl-op-vxf",
    category: "optic.scope",
    requires: ["picatinny", "scope.ring.1in"],
    brand: "Leupold",
    name: "VX-Freedom 3-9x40",
    price: 300,
    blurb:
      "One-inch hunting scope with capped turrets, shown in medium Picatinny rings on the receiver mount.",
    tags: ["magnified", "scope"],
    p: { kind: "vxf" },
  },
  {
    id: "cl-op-dbt",
    category: "optic.scope",
    requires: ["picatinny", "scope.ring.30mm"],
    brand: "Vortex",
    name: "Diamondback Tactical 4-16x44 FFP",
    price: 450,
    blurb:
      "30 mm first-focal-plane scope with exposed turrets and side focus for ringing steel at distance, shown in high rings.",
    tags: ["magnified", "scope"],
    p: { kind: "dbt" },
  },
  {
    id: "cl-op-strike",
    category: "optic.lpvo",
    requires: ["picatinny", "scope.ring.30mm"],
    brand: "Vortex",
    name: "Strike Eagle 1-6x24",
    price: 400,
    blurb:
      "Low-power variable with an illuminated reticle: 1x for moving game, 6x to reach out. Short enough for any mount.",
    tags: ["magnified", "scope"],
    p: { kind: "lpvo" },
  },
];

const optics: Product[] = [...scopes, ...RIFLE_OPTICS];

const triggers: Product[] = tag(
  [
    {
      id: "cl-tr-std",
      brand: "Factory",
      name: "Standard two-stage trigger group",
      price: 180,
      blurb:
        "Parkerized housing with the hammer, a curved trigger and the safety in the front of the guard. Take-up, then a clean break.",
      p: { style: "std" },
    },
    {
      id: "cl-tr-match",
      brand: "Factory",
      name: "Match-tuned two-stage trigger group",
      price: 320,
      blurb:
        "Hand-fitted group with a polished blued housing and a straight, wide blade; a lighter, crisper second stage.",
      p: { style: "match" },
    },
  ],
  { category: "trigger" }
);

const slings: Product[] = tag(
  [
    {
      id: "cl-sl-leather",
      brand: "Turner Saddlery",
      name: "M1907 leather sling",
      price: 90,
      blurb:
        "The two-piece leather military sling with brass hooks and keepers; it doubles as a shooting aid wrapped round the arm.",
      p: { style: "leather" },
    },
    {
      id: "cl-sl-nylon",
      brand: "Factory",
      name: "Nylon two-point sling",
      price: 25,
      blurb:
        "Light black webbing with a quick-adjust buckle, between the front and rear swivels.",
      p: { style: "nylon" },
    },
  ],
  { category: "sling" }
);

const cheekPads: Product[] = tag(
  [
    {
      id: "cl-cp-leather",
      brand: "Factory",
      name: "Lace-on leather cheek pad",
      price: 50,
      blurb:
        "Leather sleeve laced over the comb that raises the cheek to the line of the sights or a scope.",
      p: { style: "leather" },
    },
    {
      id: "cl-cp-riser",
      brand: "Factory",
      name: "Strap-on cheek riser with cartridge pouch",
      price: 35,
      blurb:
        "A firm nylon riser strapped to the butt, with a pouch of five spare rounds on the right side.",
      p: { style: "riser" },
    },
  ],
  { category: "other" }
);

const ACTION = "Barrel & action";
const STOCKS = "Stock";
const SIGHTS = "Sights & optics";
const SUPPORT = "Accessories";

const slots: SlotDef[] = [
  {
    id: "stock",
    label: "Stock or chassis",
    section: STOCKS,
    options: stocks,
    defaultId: "cl-st-walnut",
    optional: false,
    hint: "The barrelled action drops into it from the top; the trigger group locks it in from below.",
  },
  {
    id: "barrel",
    label: "Barrel",
    section: ACTION,
    options: barrels,
    defaultId: "cl-bbl-22",
    optional: false,
    hint: "The stock forend, handguard, gas cylinder and front band all follow the barrel length.",
  },
  {
    id: "muzzle",
    offers: ["thread.5/8x24"],
    label: "Muzzle device",
    section: ACTION,
    options: muzzles,
    defaultId: "cl-mz-fs",
    optional: true,
    hint: "Factory devices are castle-nut mounted on the standard muzzle; the short barrel is threaded 5/8x24.",
  },
  {
    id: "handguard",
    label: "Top handguard",
    section: ACTION,
    options: handguards,
    defaultId: "cl-hg-vent",
    optional: true,
    hint: "Covers the barrel between the receiver and the front band. The chassis forend replaces it.",
  },
  {
    id: "magazine",
    label: "Magazine",
    section: ACTION,
    options: magazines,
    defaultId: "cl-mag-10",
    optional: false,
  },
  {
    id: "trigger",
    label: "Trigger group",
    section: ACTION,
    options: triggers,
    defaultId: "cl-tr-std",
    optional: false,
  },
  {
    id: "cheekPad",
    label: "Cheek pad",
    section: STOCKS,
    options: cheekPads,
    defaultId: null,
    optional: true,
    hint: "Raises a low military comb to the line of the sights or a scope.",
  },
  {
    id: "sights",
    label: "Iron sights",
    section: SIGHTS,
    options: sights,
    defaultId: "cl-si-std",
    optional: false,
    hint: "Aperture on the receiver heel, front sight on the flash suppressor or the gas cylinder lock.",
  },
  {
    id: "opticMount",
    label: "Receiver scope mount",
    section: SIGHTS,
    options: mounts,
    defaultId: null,
    optional: true,
    hint: "Side mounts bolt to the left of the receiver and arch over the action to a Picatinny rail.",
  },
  {
    id: "optic",
    offers: ["picatinny"],
    label: "Optic",
    section: SIGHTS,
    options: optics,
    defaultId: null,
    optional: true,
    hint: "Scopes ride in rings on the receiver mount. Red dots go on the forward scout rail when one is fitted, else on the mount.",
  },
  {
    id: "bipod",
    offers: ["picatinny", "mlok"],
    label: "Bipod",
    section: SUPPORT,
    options: BIPODS,
    defaultId: null,
    optional: true,
    hint: "In the chassis M-LOK slots, or on a stud adapter under the forend of the other stocks.",
  },
  {
    id: "sling",
    label: "Sling",
    section: SUPPORT,
    options: slings,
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
/* fit helpers                                                         */
/* ------------------------------------------------------------------ */

const styleOf = (s?: Product) =>
  (s?.p?.style as cl.StockStyle | undefined) ?? "walnut";
const isChassis = (s?: Product) => styleOf(s) === "chassis";
const isThreaded = (b?: Product) => !!b?.p?.threaded;
const isDot = (o?: Product) => !!o?.tags?.includes("dot");
const isScope = (o?: Product) => !!o?.tags?.includes("scope");
/** The forward rail a red dot can sit on: the Ultimak-style handguard or the chassis forend. */
const hasScoutRail = (build: Build) =>
  isChassis(pick(build, "stock")) ||
  pick(build, "handguard")?.p?.style === "scout";

/** Allowed rear-ring positions (slot centres) for a scope on a mount, or null if the rings cannot both clamp. */
function ringRange(
  kind: cl.ScopeKind,
  mStyle: cl.MountStyle
): [number, number] | null {
  const spec = cl.SCOPES[kind];
  const gap = spec.rings[1] - spec.rings[0];
  const [r0, r1] = cl.mountRail(cl.MOUNTS[mStyle]);
  const lo = Math.ceil((r0 + 11) / 10) * 10;
  const hi = Math.floor((r1 - 11 - gap) / 10) * 10;
  return lo <= hi ? [lo, hi] : null;
}

/** Placement of an accessory footprint on a rail: default seat, clamped, with travel in slots. */
function seatOn(
  offset: number,
  span: [number, number],
  seat: number,
  x0: number,
  x1: number
): { x: number; travel: { min: number; max: number } } {
  const lo = Math.ceil((x0 - span[0] - seat) / 10);
  const hi = Math.floor((x1 - span[1] - seat) / 10);
  const min = Math.min(lo, 0);
  const max = Math.max(hi, 0);
  const steps = Math.max(min, Math.min(max, offset));
  return { x: seat + steps * 10, travel: { min, max } };
}

/** Rail extent of the forward scout rail for this build. */
function scoutRailSpan(build: Build): [number, number] {
  const len = (pick(build, "barrel")?.p?.len as number | undefined) ?? 22;
  if (isChassis(pick(build, "stock")))
    return [cl.CL.SCOUT_X0, cl.stockTip(len) - 6];
  const [a, b] = cl.scoutRailX(len);
  return [a + 3, b - 3];
}

/**
 * Lowest point and front end of whatever optic sits on the receiver mount,
 * so it can be checked against the forward scout rail.
 */
function receiverOpticBox(build: Build): { front: number; low: number } | null {
  const optic = pick(build, "optic");
  const mt = pick(build, "opticMount");
  if (!optic || !mt || (isDot(optic) && hasScoutRail(build))) return null;
  const m = cl.MOUNTS[mt.p?.style as cl.MountStyle];
  if (isScope(optic)) {
    const kind = optic.p?.kind as cl.ScopeKind;
    const spec = cl.SCOPES[kind];
    const rr = ringRange(kind, mt.p?.style as cl.MountStyle);
    if (!rr) return null;
    const rear = rr[1] + 10 * Math.max(0, build.offsets.optic ?? 0);
    const front = rear - spec.rings[0] + spec.len;
    return { front, low: m.top + spec.h - spec.bell };
  }
  const acc = accessory(optic.p?.model as string);
  return { front: m.x1 + acc.span[1], low: m.top };
}

function scoutCollision(build: Build): boolean {
  if (!hasScoutRail(build)) return false;
  const box = receiverOpticBox(build);
  if (!box) return false;
  const [x0] = scoutRailSpan(build);
  return box.front > x0 && box.low < cl.CL.SCOUT_TOP + 2;
}

/* ------------------------------------------------------------------ */
/* fit rules                                                           */
/* ------------------------------------------------------------------ */

function blocked(
  build: Build,
  slotId: string,
  product: Product
): string | null {
  const stock = pick(build, "stock");
  const barrel = pick(build, "barrel");
  const trial: Build = {
    ...build,
    picks: { ...build.picks, [slotId]: product.id },
  };
  if (slotId === "muzzle") {
    if (product.tags?.includes("castle") && isThreaded(barrel)) {
      return "Castle-nut mounted on the standard muzzle; the short barrel is threaded 5/8x24";
    }
    if (product.tags?.includes("threaded") && !isThreaded(barrel)) {
      return 'Needs the 16.25" barrel threaded 5/8x24';
    }
  }
  if (slotId === "handguard" && isChassis(stock)) {
    return "The chassis forend replaces the top handguard";
  }
  if (slotId === "cheekPad") {
    const st = styleOf(stock);
    if (st === "precision" || st === "chassis") {
      return `The ${stock?.name} has its own adjustable cheek piece`;
    }
  }
  if (slotId === "sights" && product.p?.style === "ghost") {
    if (pick(build, "opticMount")?.p?.style === "sa") {
      return "The ghost ring's tall ears hit the Springfield mount's rail over the rear sight";
    }
  }
  if (slotId === "opticMount") {
    if (
      product.p?.style === "sa" &&
      pick(build, "sights")?.p?.style === "ghost"
    ) {
      return "Its rail runs over the rear sight, too low for the ghost ring's ears";
    }
    const optic = pick(build, "optic");
    if (
      isScope(optic) &&
      !ringRange(
        optic?.p?.kind as cl.ScopeKind,
        product.p?.style as cl.MountStyle
      )
    ) {
      return `The rail is too short for the ${optic?.name}'s ring spacing`;
    }
    if (scoutCollision(trial))
      return "The scope would hit the forward scout rail";
  }
  if (slotId === "optic") {
    const mt = pick(build, "opticMount");
    if (isDot(product)) {
      if (!mt && !hasScoutRail(build))
        return "Needs a receiver scope mount or the forward scout rail";
    } else {
      if (!mt) return "Needs a receiver scope mount first";
      if (
        isScope(product) &&
        !ringRange(
          product.p?.kind as cl.ScopeKind,
          mt.p?.style as cl.MountStyle
        )
      ) {
        return `Its rings are too far apart for the ${mt.brand} mount's rail`;
      }
    }
    if (scoutCollision(trial))
      return "Its objective would hit the forward scout rail";
  }
  if (
    slotId === "handguard" &&
    product.p?.style === "scout" &&
    scoutCollision(trial)
  ) {
    return "The receiver scope's objective sits where this rail starts";
  }
  return null;
}

/** Each stock comes in its own materials. */
const STOCK_FINISH: Record<cl.StockStyle, string[]> = {
  walnut: ["walnut", "darkwalnut", "birch"],
  synthetic: ["black", "fde", "odg"],
  target: ["laminate", "greylam"],
  precision: ["black", "fde", "odg"],
  chassis: ["black", "fde", "odg"],
};
const FINISH_LABEL: Record<string, string> = {
  walnut: "walnut",
  darkwalnut: "dark walnut",
  birch: "birch",
  laminate: "laminate",
  greylam: "grey laminate",
  black: "black",
  fde: "flat dark earth",
  odg: "OD green",
};

function reconcile(build: Build): { build: Build; changes: string[] } {
  const changes: string[] = [];
  const picks = { ...build.picks };
  const finishes = { ...build.finishes };
  const next: Build = { ...build, picks, finishes };

  const stock = pick(next, "stock");
  const barrel = pick(next, "barrel");
  const muzzle = pick(next, "muzzle");
  if (muzzle) {
    if (muzzle.tags?.includes("castle") && isThreaded(barrel)) {
      const swap = muzzles.find((m) => m.id === "cl-mz-brake58");
      picks.muzzle = swap?.id ?? null;
      changes.push(
        `${muzzle.name} swapped for the ${swap?.name}: castle-nut devices do not fit the threaded short barrel.`
      );
    } else if (muzzle.tags?.includes("threaded") && !isThreaded(barrel)) {
      const swap = muzzles[0];
      picks.muzzle = swap.id;
      changes.push(
        `${muzzle.name} swapped for the ${swap.name}: the ${barrel?.name} has the standard castle-nut muzzle.`
      );
    }
  }

  if (isChassis(stock) && picks.handguard) {
    picks.handguard = null;
    changes.push(
      "Top handguard removed: the chassis forend covers the barrel."
    );
  } else if (!isChassis(stock) && !picks.handguard) {
    picks.handguard = handguards[0].id;
    changes.push(
      `${handguards[0].name} refitted: the ${stock?.name} needs one over the barrel.`
    );
  }

  const cheek = pick(next, "cheekPad");
  if (cheek && blocked(next, "cheekPad", cheek)) {
    picks.cheekPad = null;
    changes.push(
      `${cheek.name} removed: the ${stock?.name} has an adjustable cheek piece.`
    );
  }

  const irons = pick(next, "sights");
  if (
    irons?.p?.style === "ghost" &&
    pick(next, "opticMount")?.p?.style === "sa"
  ) {
    picks.sights = sights[0].id;
    changes.push(
      `Sights changed to the ${sights[0].name}: the ghost-ring ears hit the mount's rail.`
    );
  }

  const optic = pick(next, "optic");
  if (optic && blocked(next, "optic", optic)) {
    picks.optic = null;
    const why = blocked(next, "optic", optic) ?? "";
    changes.push(
      `${optic.name} removed: ${why.charAt(0).toLowerCase()}${why.slice(1)}.`
    );
  }

  const style = styleOf(stock);
  const allowed = STOCK_FINISH[style];
  const current = finishes.furniture ?? allowed[0];
  if (!allowed.includes(current)) {
    finishes.furniture = allowed[0];
    changes.push(
      `Stock finish set to ${FINISH_LABEL[allowed[0]]}: the ${stock?.name} comes in ${allowed.map((f) => FINISH_LABEL[f]).join(", ")}.`
    );
  }
  return { build: next, changes };
}

/* ------------------------------------------------------------------ */
/* assembly                                                            */
/* ------------------------------------------------------------------ */

const BARRELLED = "Barrelled receiver";
const GAS = "Gas system";
const OPERATING = "Operating rod & bolt";
const SIGHT_GROUP = "Sights";
const FCG = "Trigger group";
const MAG = "Magazine";
const STOCK = "Stock";
const OPTIC = "Optics";
const ACC = "Accessories";

const C = cl.CL;
/** The classic field strip: barrelled receiver up, stock below it, trigger group further down. */
const UP = 130;
const STOCK_DROP = -50;
const FCG_DROP = -170;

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
  const mag = pick(build, "magazine") ?? magazines[1];
  const trig = pick(build, "trigger") ?? triggers[0];
  const irons = pick(build, "sights") ?? sights[0];
  const sStyle = styleOf(stock);
  const chassis = sStyle === "chassis";
  const threaded = isThreaded(barrel);
  const rawMuzzle = pick(build, "muzzle");
  const muzzle =
    rawMuzzle && (rawMuzzle.tags?.includes("threaded") ?? false) === threaded
      ? rawMuzzle
      : undefined;
  const hg = chassis ? undefined : pick(build, "handguard");
  const mount = pick(build, "opticMount");
  const optic = pick(build, "optic");
  const bipod = pick(build, "bipod");
  const slingP = pick(build, "sling");
  const cheek =
    sStyle === "precision" || chassis ? undefined : pick(build, "cheekPad");

  const len = barrel.p?.len as number;
  const contour = barrel.p?.contour as cl.Contour;
  const mx = cl.muzzleX(len);
  const [g0, g1] = cl.gasX(len);
  const tip = cl.stockTip(len);
  const barrelMat: MatKey = contour === "heavy" ? "stainless" : "metal";
  const sightStyle = irons.p?.style as cl.SightStyle;

  /* barrelled receiver ------------------------------------------------ */
  add(
    "receiver",
    "Receiver",
    BARRELLED,
    "Forged steel housing the bolt locks into. The barrel screws into its ring; the rear sight sits on its heel. It is the serialised part.",
    memo("classic/receiver", cl.receiver),
    [0, UP, 0]
  );
  add(
    "barrel",
    "Barrel",
    BARRELLED,
    `${len}-inch ${contour === "heavy" ? "heavy stainless match " : ""}barrel screwed into the receiver ring. A port near the muzzle taps gas into the cylinder underneath to work the action.${threaded ? " Threaded 5/8x24 at the muzzle." : ""}`,
    memo(`classic/barrel/${contour}/${len}/${threaded}/${barrelMat}`, () =>
      cl.barrel(contour, len, threaded, barrelMat)
    ),
    [0, UP, 0],
    fromSlot("barrel", barrel)
  );
  add(
    "clip-guide",
    "Stripper clip guide",
    BARRELLED,
    "Slotted guide on the receiver bridge: drop in a five-round stripper clip and thumb the rounds straight down into the magazine without removing it.",
    memo("classic/clipguide", cl.clipGuide),
    [0, UP + 40, 0]
  );

  /* gas system --------------------------------------------------------- */
  add(
    "gas-cylinder",
    "Gas cylinder",
    GAS,
    "Clamps under the barrel near the muzzle. Gas bled from the bore drives the piston inside it backwards, which shoves the operating rod.",
    memo(`classic/gascyl/${contour}/${len}`, () =>
      cl.gasCylinder(contour, len)
    ),
    [0, UP, 0]
  );
  add(
    "gas-piston",
    "Gas piston",
    GAS,
    "Short steel piston in the cylinder: gas kicks it back a few millimetres against the operating rod.",
    memo(`classic/piston/${g0}`, () => cl.gasPiston(g0)),
    [0, UP - 50, 0]
  );
  const sightOnFs = muzzle?.tags?.includes("carries-sight") ?? false;
  const rLock = cl.barrelR(contour, g1);
  add(
    "gas-lock",
    "Gas cylinder lock",
    GAS,
    sightOnFs
      ? "Threaded ring that screws onto the barrel in front of the cylinder and holds it in place."
      : "Threaded ring that screws onto the barrel in front of the cylinder and holds it in place. Here it carries the front sight on a dovetail.",
    memo(`classic/lock/${rLock.toFixed(2)}/${g1}/${!sightOnFs}`, () =>
      cl.gasLock(rLock, g1, !sightOnFs)
    ),
    [40, UP, 0]
  );
  add(
    "gas-plug",
    "Gas plug",
    GAS,
    "Screws into the front of the gas cylinder and closes it; unscrew it to clean the carbon out.",
    memo(`classic/plug/${g1}`, () => cl.gasPlug(g1)),
    [80, UP, 0]
  );
  add(
    "front-swivel",
    "Front sling swivel",
    GAS,
    "Swivel on the gas cylinder lug: the front anchor for a sling.",
    memo("classic/fswivel", cl.frontSwivel),
    [0, UP - 70, 0],
    { at: [g0 + 49, -33, 0] }
  );

  /* operating rod and bolt --------------------------------------------- */
  add(
    "op-rod",
    "Operating rod",
    OPERATING,
    "The long rod on the right. The piston throws it back, its cam turns the bolt open by the roller, then the spring drives it home. Its handle is how you charge the rifle.",
    memo(`classic/oprod/${g0}`, () => cl.opRod(g0)),
    [-60, 60, 90]
  );
  add(
    "op-rod-spring",
    "Operating rod spring",
    OPERATING,
    "Long coil spring between the op rod and the rear of the receiver; it returns the rod and bolt and strips the next round off the magazine.",
    memo("classic/spring", cl.opRodSpring),
    [-150, 40, 120]
  );
  add(
    "op-rod-guide",
    "Spring guide",
    OPERATING,
    "Rod inside the rear of the spring that keeps it straight; its hook latches to the connector at the back of the receiver.",
    memo("classic/guide", cl.opRodGuide),
    [-150, 22, 120]
  );
  add(
    "bolt",
    "Bolt",
    OPERATING,
    "Rotating bolt with two locking lugs at the front. The roller on the right lug rides in the op rod's cam, which turns it to lock and unlock.",
    memo("classic/bolt", cl.bolt),
    [-250, UP, 60]
  );
  add(
    "firing-pin",
    "Firing pin",
    OPERATING,
    "Floats inside the bolt; the hammer strikes its tail to fire the primer. A cam on the receiver holds it back until the bolt is locked.",
    memo("classic/fp", cl.firingPin),
    [-380, UP, 60]
  );

  /* sights ---------------------------------------------------------------- */
  add(
    "rear-sight-base",
    "Rear sight base",
    SIGHT_GROUP,
    "Seat on the receiver heel with ears that protect the aperture from knocks.",
    memo(`classic/rsbase/${sightStyle}`, () => cl.rearSightBase(sightStyle)),
    [0, UP + 40, 0]
  );
  add(
    "rear-aperture",
    "Rear aperture",
    SIGHT_GROUP,
    sightStyle === "ghost"
      ? "Big thin ghost ring: the eye centres the front post in it without thinking."
      : sightStyle === "match"
        ? "Small peep in a hood that blocks stray light, for a crisp front blade."
        : "The peep you look through. The eye centres the front post in the hole on its own.",
    memo(`classic/aperture/${sightStyle}`, () => cl.rearAperture(sightStyle)),
    [0, UP + 80, 0],
    fromSlot("sights", irons)
  );
  add(
    "elevation-knob",
    "Elevation knob",
    SIGHT_GROUP,
    "Left-side knob: each click raises or lowers the aperture to move the point of impact up or down.",
    memo("classic/elev", cl.elevationKnob),
    [0, UP + 40, -45]
  );
  add(
    "windage-knob",
    "Windage knob",
    SIGHT_GROUP,
    "Right-side knob: each click slides the aperture left or right.",
    memo("classic/wind", cl.windageKnob),
    [0, UP + 40, 45]
  );

  /* muzzle and front sight -------------------------------------------------- */
  const castle = cl.castleX(len);
  const seat = threaded ? cl.threadShoulderX(len) : castle;
  let mzEnd = mx;
  if (muzzle) {
    const st = muzzle.p?.style as cl.MuzzleStyle;
    const nfa = muzzle.tags?.includes("nfa");
    add(
      "muzzle",
      nfa ? "Suppressor" : "Muzzle device",
      BARRELLED,
      nfa
        ? "Threads onto the muzzle and traps the expanding gas in its baffles so the shot is far quieter."
        : st === "fs"
          ? "Slotted flash suppressor slipped over the muzzle: it breaks up the flash and carries the front sight and the bayonet lug."
          : st === "short"
            ? "Short prongs that ring the gas apart and kill the flash."
            : "Ports that turn the escaping gas sideways to cut recoil and muzzle rise.",
      memo(`classic/mz/${st}`, () => cl.muzzleDevice(st)),
      [90, UP, 0],
      { ...fromSlot("muzzle", muzzle), at: [seat, 0, 0] }
    );
    mzEnd = seat + cl.MUZZLE_LEN[st];
    if (muzzle.tags?.includes("castle")) {
      add(
        "castle-nut",
        "Castle nut",
        BARRELLED,
        "Slotted nut behind the muzzle device: tightened against it, it locks the device in place and timed upright.",
        memo("classic/castle", cl.castleNut),
        [50, UP, 0],
        { at: [castle - 9, 0, 0] }
      );
    }
  } else if (threaded) {
    add(
      "thread-protector",
      "Thread protector",
      BARRELLED,
      "Knurled cap that keeps the muzzle threads from being dinged when no device is fitted.",
      memo("classic/protector", cl.threadProtector),
      [40, UP, 0],
      { at: [seat, 0, 0] }
    );
    mzEnd = seat + 16;
  }
  const fsBase = sightOnFs ? cl.FS_SIGHT_TOP : cl.gasLockTop(rLock);
  const fsX = sightOnFs ? castle + cl.FS_SIGHT_X : g1 + 4;
  add(
    "front-sight",
    "Front sight",
    SIGHT_GROUP,
    sightStyle === "ghost"
      ? "Front post with a tritium vial that glows for low light, between two protective wings."
      : sightStyle === "match"
        ? "Narrow match blade between protective wings: it covers less of the target at long range."
        : "Winged front post in a dovetail. It drifts sideways to zero windage.",
    memo(`classic/front/${sightStyle}/${fsBase.toFixed(2)}`, () =>
      cl.frontSight(sightStyle, fsBase)
    ),
    sightOnFs ? [90, UP + 40, 0] : [40, UP + 40, 0],
    { at: [fsX, 0, 0] }
  );

  /* handguard / scout rail -------------------------------------------------- */
  const scout = chassis || hg?.p?.style === "scout";
  if (hg) {
    const st = hg.p?.style as string;
    if (st === "scout") {
      add(
        "handguard",
        "Forward scout rail",
        BARRELLED,
        "Replaces the top handguard and clamps to the barrel; its Picatinny top puts a red dot well forward for both-eyes-open shooting.",
        memo(`classic/scout/${contour}/${len}`, () =>
          cl.scoutRail(contour, len)
        ),
        [0, UP + 70, 0],
        fromSlot("handguard", hg)
      );
    } else {
      const hs = st as cl.HandguardStyle;
      add(
        "handguard",
        "Top handguard",
        BARRELLED,
        "Covers the top of the barrel so the support hand never touches hot steel. Clips to the receiver ring at the back and sits under the front band.",
        memo(`classic/hg/${hs}/${contour}/${len}`, () =>
          cl.handguard(hs, contour, len, "furniture")
        ),
        [0, UP + 70, 0],
        fromSlot("handguard", hg)
      );
    }
  }
  if (!chassis) {
    add(
      "front-band",
      "Front band",
      BARRELLED,
      "Steel band at the front of the stock that holds the handguard's front end down over the barrel.",
      memo(`classic/band/${contour}/${len}`, () => cl.frontBand(contour, len)),
      [40, UP + 70, 0]
    );
  }
  const hgR = cl.handguardR(contour, len);
  anchors.handguard =
    scout && !chassis
      ? [100, C.SCOUT_TOP + 10, 0]
      : chassis
        ? [100, C.SCOUT_TOP + 10, 0]
        : [140, (hgR[0] + hgR[1]) / 2 + 10, 0];

  /* trigger group ------------------------------------------------------------ */
  const ts = trig.p?.style as cl.TriggerStyle;
  add(
    "trigger-housing",
    "Trigger housing and guard",
    FCG,
    ts === "match"
      ? "Polished, hand-fitted housing that holds the hammer, trigger and safety. Pull the guard down and the whole group drops out of the stock."
      : "Parkerized housing that holds the hammer, trigger and safety. Pull the guard down and the whole group drops out of the stock.",
    memo(`classic/housing/${ts}`, () => cl.triggerHousing(ts)),
    [0, FCG_DROP, 0],
    fromSlot("trigger", trig)
  );
  add(
    "trigger",
    "Trigger",
    FCG,
    ts === "match"
      ? "Straight, wide blade: a light first stage of take-up, then a short, crisp break."
      : "Two-stage trigger: a light take-up, then a firm wall and a clean break.",
    memo(`classic/trigger/${ts}`, () => cl.trigger(ts)),
    [0, FCG_DROP - 100, 0]
  );
  add(
    "hammer",
    "Hammer",
    FCG,
    "Spring-loaded hammer the bolt cocks on its way back; released, it swings up and strikes the firing pin.",
    memo("classic/hammer", cl.hammer),
    [0, FCG_DROP - 100, 0]
  );
  add(
    "safety",
    "Safety",
    FCG,
    "Tab inside the front of the trigger guard: push it back to block the trigger, forward to fire.",
    memo("classic/safety", cl.safety),
    [0, FCG_DROP - 100, 0]
  );
  add(
    "mag-catch",
    "Magazine catch",
    FCG,
    "Paddle just ahead of the trigger guard: push it forward and rock the magazine out.",
    memo("classic/magcatch", cl.magCatch),
    [20, FCG_DROP, 0]
  );

  /* magazine ------------------------------------------------------------------ */
  const rounds = mag.p?.rounds as number;
  add(
    "magazine",
    "Magazine",
    MAG,
    `Steel box magazine holding ${rounds} rounds in a double stack. It rocks into the well front lug first.`,
    memo(`classic/mag/${rounds}`, () => cl.magazine(rounds)),
    [40, -240, 0],
    fromSlot("magazine", mag)
  );
  add(
    "follower",
    "Magazine follower",
    MAG,
    "Spring-driven plate that pushes the rounds up; when the magazine is empty its lug holds the bolt open.",
    memo("classic/follower", cl.follower),
    [40, -195, 0]
  );
  const magBottom = cl.MAG_BOTTOM[rounds];
  anchors.magazine = [
    (C.MAG_X0 + C.MAG_X1) / 2 + (C.MAG_TOP - magBottom) * 0.05,
    magBottom - 12,
    0,
  ];

  /* stock -------------------------------------------------------------------------- */
  const stockBlurb: Record<cl.StockStyle, string> = {
    walnut:
      "One-piece walnut stock from butt to front band. The barrelled action drops in from the top and the trigger group locks it in from below.",
    synthetic:
      "One-piece fibreglass stock in the military shape. The barrelled action drops in from the top and the trigger group locks it in from below.",
    target:
      "Laminated target stock with a raised comb and a wide forend; the action beds into it the same way as the factory stock.",
    precision:
      "Polymer precision stock with a vertical grip, a height-adjustable cheek riser and a length-of-pull adjustable butt.",
    chassis:
      "Aluminium chassis: the receiver drops into its centre section, the forend surrounds the barrel and op rod, and the stock telescopes on a buffer tube.",
  };
  add(
    "stock",
    chassis ? "Chassis" : "Stock",
    STOCK,
    stockBlurb[sStyle],
    memo(`classic/stock/${sStyle}/${tip}`, () => cl.stock(sStyle, tip)),
    [0, STOCK_DROP, 0],
    fromSlot("stock", stock)
  );
  const plateSteel = sStyle === "walnut" || sStyle === "synthetic";
  add(
    "butt-plate",
    plateSteel ? "Butt plate" : "Recoil pad",
    STOCK,
    plateSteel
      ? "Steel butt plate with a hinged trap door over a cleaning-kit compartment in the butt."
      : sStyle === "precision"
        ? "Rubber pad on spacers: add or remove spacers to set length of pull."
        : "Rubber pad that spreads the recoil and keeps the butt from slipping.",
    memo(`classic/butt/${sStyle}/${tip}`, () => cl.buttPlate(sStyle, tip)),
    [-50, STOCK_DROP, 0]
  );
  if (!chassis) {
    add(
      "ferrule",
      "Stock ferrule",
      STOCK,
      "Steel cap on the forend tip; the operating rod slides through it and it keeps the wood from splitting.",
      memo(`classic/ferrule/${sStyle}/${tip}`, () =>
        cl.ferrule(sStyle as Exclude<cl.StockStyle, "chassis">, tip)
      ),
      [40, STOCK_DROP, 0]
    );
  }
  const rsx = cl.REAR_SWIVEL_X[sStyle];
  const rsy = cl.stockBottom(sStyle, tip, rsx);
  add(
    "rear-swivel",
    "Rear sling swivel",
    STOCK,
    "Swivel under the butt: the rear anchor for a sling.",
    memo("classic/rswivel", cl.rearSwivel),
    [0, STOCK_DROP - 40, 0],
    { at: [rsx, rsy + 0.6, 0] }
  );
  if (sStyle === "chassis") anchors.stock = [-470, -40, 26];
  else {
    const s = cl.stockSection(sStyle, tip, -400);
    anchors.stock = [-400, (s.top + s.bot) / 2, s.hw + 10];
  }

  /* cheek pad -------------------------------------------------------------------------- */
  {
    const s = cl.stockSection(
      sStyle === "chassis" ? "walnut" : sStyle,
      tip,
      cl.COMB_X
    );
    if (cheek) {
      const cs = cheek.p?.style as cl.CheekStyle;
      add(
        "cheek-pad",
        cs === "leather" ? "Cheek pad" : "Cheek riser",
        STOCK,
        cheek.blurb,
        memo(`classic/cheek/${cs}/${sStyle}/${tip}`, () =>
          cl.cheekPad(cs, sStyle as Exclude<cl.StockStyle, "chassis">, tip)
        ),
        cs === "leather" ? [0, STOCK_DROP, -80] : [0, 10, 0],
        fromSlot("cheekPad", cheek)
      );
      anchors.cheekPad = [
        cl.COMB_X,
        s.top + (cs === "riser" ? 32 : 14),
        -(s.hw + 8),
      ];
    } else {
      anchors.cheekPad = chassis
        ? [-480, 20, -24]
        : [cl.COMB_X, s.top + 6, -(s.hw + 6)];
    }
  }

  /* receiver mount and optic -------------------------------------------------------------- */
  if (mount) {
    const ms = mount.p?.style as cl.MountStyle;
    const m = cl.MOUNTS[ms];
    add(
      "scope-mount",
      "Receiver scope mount",
      OPTIC,
      mount.blurb,
      memo(`classic/mount/${ms}`, () => cl.mount(ms)),
      [0, UP + 170, 0],
      fromSlot("opticMount", mount)
    );
    anchors.opticMount = [(m.x0 + m.x1) / 2, m.top - 22, -32];
  } else {
    anchors.opticMount = [-150, 20, -30];
  }

  const offset = build.offsets.optic ?? 0;
  if (optic) {
    const dotForward = isDot(optic) && scout;
    if (dotForward) {
      const [x0, x1] = scoutRailSpan(build);
      const m = accessory(optic.p?.model as string);
      const s = seatOn(offset, m.span, Math.round((x0 + 60) / 10) * 10, x0, x1);
      add("optic", "Optic", OPTIC, optic.blurb, m.geo, [0, UP + 160, 0], {
        ...fromSlot("optic", optic),
        at: [s.x, C.SCOUT_TOP, 0],
        travel: s.travel,
        emitters: m.emitters,
      });
      anchors.optic = [s.x, C.SCOUT_TOP + 64, 0];
    } else if (mount) {
      const ms = mount.p?.style as cl.MountStyle;
      const M = cl.MOUNTS[ms];
      if (isScope(optic)) {
        const kind = optic.p?.kind as cl.ScopeKind;
        const spec = cl.SCOPES[kind];
        const rr = ringRange(kind, ms);
        if (rr) {
          const want = Math.round((cl.OCULAR_X + spec.rings[0]) / 10) * 10;
          const def = Math.max(rr[0], Math.min(rr[1], want));
          const min = (rr[0] - def) / 10;
          const max = (rr[1] - def) / 10;
          const steps = Math.max(min, Math.min(max, offset));
          const rear = def + steps * 10;
          const gap = spec.rings[1] - spec.rings[0];
          const xo = rear - spec.rings[0];
          const cy = M.top + spec.h;
          add(
            "optic",
            "Scope",
            OPTIC,
            optic.blurb,
            memo(`classic/scope/${kind}`, () => cl.scope(kind)),
            [0, UP + 270, 0],
            {
              ...fromSlot("optic", optic),
              at: [xo, cy, 0],
              travel: { min, max },
            }
          );
          const ring = memo(`classic/ring/${spec.tubeR}/${spec.h}`, () =>
            cl.scopeRing(spec.tubeR, spec.h)
          );
          const ringBlurb = `Clamps the ${spec.tubeR > 13 ? "30 mm" : "one-inch"} scope tube to the mount; the cross bolt sits in a rail slot so the scope cannot shift under recoil.`;
          add(
            "rear-ring",
            "Rear scope ring",
            OPTIC,
            ringBlurb,
            ring,
            [0, UP + 220, 0],
            {
              at: [rear, M.top, 0],
            }
          );
          add(
            "front-ring",
            "Front scope ring",
            OPTIC,
            ringBlurb,
            ring,
            [0, UP + 220, 0],
            {
              at: [rear + gap, M.top, 0],
            }
          );
          anchors.optic = [
            xo + spec.rings[0] + gap / 2,
            cy + spec.tubeR + 24,
            0,
          ];
        }
      } else {
        const [r0, r1] = cl.mountRail(M);
        const m = accessory(optic.p?.model as string);
        const s = seatOn(
          offset,
          m.span,
          Math.round((r0 + r1) / 20) * 10,
          r0,
          r1
        );
        add("optic", "Optic", OPTIC, optic.blurb, m.geo, [0, UP + 270, 0], {
          ...fromSlot("optic", optic),
          at: [s.x, M.top, 0],
          travel: s.travel,
          emitters: m.emitters,
        });
        anchors.optic = [s.x, M.top + 70, 0];
      }
    }
  }
  if (!anchors.optic) {
    anchors.optic = mount
      ? [-120, cl.MOUNTS[mount.p?.style as cl.MountStyle].top + 16, 0]
      : scout
        ? [90, C.SCOUT_TOP + 16, 0]
        : [-120, 52, 0];
  }

  /* bipod ------------------------------------------------------------------------------- */
  const bx = Math.round(tip - 70);
  const by = cl.stockBottom(sStyle, tip, bx);
  if (bipod) {
    const depth = cl.bipodRailDepth(chassis);
    if (!chassis) {
      add(
        "forend-stud",
        "Forend sling stud",
        ACC,
        "Stud set into the forend for the bipod adapter to clamp to; it also takes a sling.",
        memo("classic/stud", cl.forendStud),
        [0, STOCK_DROP - 60, 0],
        { at: [bx, by + 0.4, 0] }
      );
    }
    add(
      "bipod-rail",
      chassis ? "M-LOK rail section" : "Sling-stud rail adapter",
      ACC,
      chassis
        ? "Short Picatinny section bolted into the forend's M-LOK slots for the bipod to clamp to."
        : "Picatinny adapter that clamps onto the forend stud, so a rail-mount bipod fits a traditional stock.",
      memo(`classic/biprail/${chassis}`, () => cl.bipodRail(chassis)),
      [0, STOCK_DROP - 110, 0],
      { at: [bx, by, 0] }
    );
    const m = accessory(bipod.p?.model as string);
    add("bipod", "Bipod", ACC, bipod.blurb, m.geo, [0, STOCK_DROP - 190, 0], {
      ...fromSlot("bipod", bipod),
      at: [bx, by - depth, 0],
      roll: 180,
    });
    anchors.bipod = [bx, by - depth - 50, 0];
  } else {
    anchors.bipod = [bx, by - 12, 0];
  }

  /* sling -------------------------------------------------------------------------------------- */
  const rear: [number, number] = [rsx, rsy + 0.6 - 16];
  const front: [number, number] = bipod
    ? [bx - 40, by - 14]
    : [g0 + 49, -33 - 12];
  if (slingP) {
    const ss = slingP.p?.style as cl.SlingStyle;
    add(
      "sling",
      "Sling",
      ACC,
      slingP.blurb,
      memo(`classic/sling/${ss}/${rear.join(",")}/${front.join(",")}`, () =>
        cl.sling(ss, rear, front)
      ),
      [-40, -470, 0],
      fromSlot("sling", slingP)
    );
  }
  {
    const mid = (rear[0] + front[0]) / 2;
    anchors.sling = [mid, (rear[1] + front[1]) / 2 - (slingP ? 56 : 30), 0];
  }

  /* remaining anchors -------------------------------------------------------------------------- */
  anchors.barrel = [g1 + 40, cl.barrelR(contour, g1 + 40) + 8, 0];
  anchors.muzzle = [mzEnd + 12, 0, 0];
  anchors.trigger = [C.TRIGGER_X, -88, 8];
  anchors.sights = [C.REAR_SIGHT_X, C.SIGHT_Y, 26];

  /* notes ----------------------------------------------------------------------------------------- */
  notes.push({
    level: "info",
    text: "Feature rules for semi-automatic rifles vary by state and country: some restrict flash suppressors, threaded barrels, telescoping stocks, pistol grips or detachable magazines. Check local law before ordering.",
  });
  if (muzzle?.tags?.includes("nfa")) {
    notes.push({
      level: "warn",
      text: "Suppressors are NFA items: they transfer through a licensed dealer with ATF approval, and are not legal in every state.",
    });
  }
  if (mag.tags?.includes("hicap")) {
    notes.push({
      level: "info",
      text: `Some states cap magazine capacity at 10 or 15 rounds. Check local law before ordering the ${mag.name}.`,
    });
  }
  if (chassis) {
    notes.push({
      level: "info",
      text: "A telescoping stock on a semi-automatic rifle with a detachable magazine is a restricted feature in some states.",
    });
  }
  if (threaded) {
    notes.push({
      level: "info",
      text: "Threaded barrels count as a restricted feature in some states.",
    });
  }
  if (muzzle?.tags?.includes("castle")) {
    notes.push({
      level: "info",
      text: "The factory-pattern muzzle device slips over the barrel and is locked by a castle nut; fitting or swapping one is usually a job for a gunsmith, who times it upright.",
    });
  }
  if (!sightOnFs) {
    notes.push({
      level: "info",
      text: muzzle
        ? `The ${muzzle.name} has no front sight, so the front sight sits on the gas cylinder lock instead.`
        : "With no flash suppressor fitted, the front sight sits on the gas cylinder lock.",
    });
  }
  if (optic && isDot(optic) && scout && mount) {
    notes.push({
      level: "info",
      text: `The ${optic.name} goes on the forward scout rail; the receiver mount is left free.`,
    });
  }

  return { parts, notes, anchors };
}

export const CLASSIC: PlatformDef = {
  id: "classic",
  name: "Classic semi-automatic rifle",
  short: "Classic semi-auto",
  blurb:
    "A wood-stocked, box-magazine .308 in the M1A tradition: rotating bolt, operating rod on the right and a gas cylinder under the barrel.",
  slots,
  finishZones: [
    {
      id: "metal",
      label: "Receiver & metalwork",
      options: ["parkerized", "blued", "matteblue", "stainless", "black"],
      defaultId: "parkerized",
    },
    {
      id: "furniture",
      label: "Stock & handguard",
      options: [
        "walnut",
        "darkwalnut",
        "birch",
        "laminate",
        "greylam",
        "black",
        "fde",
        "odg",
      ],
      defaultId: "walnut",
    },
  ],
  groups: [BARRELLED, GAS, OPERATING, SIGHT_GROUP, FCG, MAG, STOCK, OPTIC, ACC],
  base: {
    label: "Receiver, bolt and operating system",
    detail:
      "Receiver, bolt and firing pin, operating rod, spring and guide, gas cylinder, piston, plug and lock, front band, stripper clip guide and sling swivels",
    price: 1100,
  },
  blocked,
  reconcile,
  assemble,
};
