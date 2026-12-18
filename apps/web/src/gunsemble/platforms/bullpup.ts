import { accessory } from "../geometry/accessories";
import * as bp from "../geometry/bullpup";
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
import { slotAnchors } from "./anchors";
import {
  FOREGRIPS,
  IRON_SIGHTS,
  LASERS,
  MAGNIFIERS,
  RIFLE_LIGHTS,
  RIFLE_OPTICS,
  tag,
} from "./shared";

/* ------------------------------------------------------------------ */
/* catalog                                                             */
/* ------------------------------------------------------------------ */

const barrels: Product[] = tag(
  [
    {
      id: "bu-bbl-13",
      regulatory: ["barrel.threaded", "nfa.short-barrel"],
      brand: "Factory",
      name: '13" 5.56 barrel',
      price: 380,
      blurb:
        "Short barrel that shrinks an already short rifle to carbine-of-a-carbine size. Under 16 inches, so it changes the legal category of the build.",
      tags: ["threaded", "short"],
      p: { len: 13, lengthIn: 13 },
    },
    {
      id: "bu-bbl-165",
      brand: "Factory",
      name: '16.5" 5.56 barrel',
      price: 380,
      blurb:
        "The standard barrel: full rifle velocity in a gun barely longer than a carbine with its stock collapsed.",
      tags: ["threaded"],
      p: { len: 16.5, lengthIn: 16.5 },
    },
    {
      id: "bu-bbl-18",
      brand: "Factory",
      name: '18" 5.56 barrel',
      price: 420,
      blurb:
        "A little more velocity and sight radius for longer shots, and room for the extended forend.",
      tags: ["threaded"],
      p: { len: 18, lengthIn: 18 },
    },
    {
      id: "bu-bbl-20",
      brand: "Factory",
      name: '20" 5.56 barrel',
      price: 450,
      blurb:
        "Full rifle-length barrel that still makes a rifle shorter than most 16 inch carbines.",
      tags: ["threaded"],
      p: { len: 20, lengthIn: 20 },
    },
  ],
  { category: "barrel", regulatory: ["barrel.threaded"] }
);

const muzzles: Product[] = tag(
  [
    {
      id: "bu-mz-cage",
      brand: "Factory",
      name: "A2-style birdcage flash hider",
      price: 15,
      blurb:
        "Slotted cage with a closed bottom, so it does not kick up dust when shooting prone.",
      p: { style: "birdcage" },
    },
    {
      id: "bu-mz-prong",
      brand: "SureFire",
      name: "SF3P flash hider",
      price: 150,
      blurb:
        "Three open prongs that kill almost all visible flash; also a mount for a SureFire suppressor.",
      p: { style: "prong" },
    },
    {
      id: "bu-mz-brake",
      brand: "SureFire",
      name: "ProComp 556 muzzle brake",
      price: 120,
      blurb:
        "Side and top ports that cut recoil and muzzle rise, at the cost of more blast to the sides.",
      p: { style: "brake" },
    },
    {
      id: "bu-mz-can",
      category: "muzzle.suppressor",
      regulatory: ["nfa.suppressor"],
      brand: "SureFire",
      name: "SOCOM556-RC2 suppressor",
      price: 1100,
      blurb:
        "Duty-grade 5.56 suppressor. On a bullpup it adds length without moving the balance far forward.",
      tags: ["nfa"],
      p: { style: "suppressor" },
    },
  ],
  { category: "muzzle.device", requires: ["thread.1/2x28"] }
);

const forends: Product[] = tag(
  [
    {
      id: "bu-fe-std",
      brand: "Factory",
      name: "Standard polymer forend",
      price: 60,
      blurb:
        "Moulded forend with a built-in hand stop and short side rails under ribbed covers.",
      p: { style: "std" },
    },
    {
      id: "bu-fe-mlok",
      brand: "Factory",
      name: "Aluminium M-LOK forend",
      price: 180,
      blurb:
        "Slim octagonal tube with M-LOK slots on seven faces for lights, grips and stops.",
      tags: ["mlok"],
      p: { style: "mlok" },
    },
    {
      id: "bu-fe-ext",
      brand: "Factory",
      name: "Extended aluminium M-LOK forend",
      price: 220,
      blurb:
        "Long M-LOK tube that runs most of the way to the muzzle for a longer support-hand reach.",
      tags: ["mlok", "extended"],
      p: { style: "ext" },
    },
  ],
  { category: "handguard" }
);

const grips: Product[] = tag(
  [
    {
      id: "bu-gr-full",
      brand: "Factory",
      name: "Standard grip with full hand guard",
      price: 40,
      blurb:
        "The bullpup look: a large loop runs from the trigger guard to the base of the grip and shields the whole hand.",
      p: { style: "full" },
    },
    {
      id: "bu-gr-conv",
      brand: "Factory",
      name: "Conventional grip and trigger guard",
      price: 45,
      blurb:
        "Swaps the big loop for an ordinary trigger guard and a grip with a finger rest, like an AR.",
      p: { style: "conventional" },
    },
    {
      id: "bu-gr-slim",
      brand: "Factory",
      name: "Slim grip and trigger guard",
      price: 45,
      blurb: "Thinner, more upright grip for smaller hands.",
      p: { style: "slim" },
    },
  ],
  { category: "grip.rear" }
);

const magazines: Product[] = tag(
  [
    {
      id: "bu-mag-p30",
      regulatory: ["magazine.over-10", "magazine.over-15"],
      brand: "Magpul",
      name: "PMAG 30 Gen M3",
      price: 15,
      blurb: "The standard polymer 30-round magazine.",
      tags: ["hicap"],
      p: { style: "pmag", rounds: 30 },
    },
    {
      id: "bu-mag-p30w",
      regulatory: ["magazine.over-10", "magazine.over-15"],
      brand: "Magpul",
      name: "PMAG 30 Gen M3 Window",
      price: 17,
      blurb:
        "The same magazine with clear windows down both sides, so you can see the rounds left.",
      tags: ["hicap"],
      p: { style: "window", rounds: 30 },
    },
    {
      id: "bu-mag-p40",
      regulatory: ["magazine.over-10", "magazine.over-15"],
      brand: "Magpul",
      name: "PMAG 40 Gen M3",
      price: 20,
      blurb: "Ten more rounds in a longer body.",
      tags: ["hicap"],
      p: { style: "pmag", rounds: 40 },
    },
    {
      id: "bu-mag-p20",
      regulatory: ["magazine.over-10", "magazine.over-15"],
      brand: "Magpul",
      name: "PMAG 20 Gen M3",
      price: 14,
      blurb: "Short magazine that keeps the rifle low on a bench or rest.",
      tags: ["hicap"],
      p: { style: "pmag", rounds: 20 },
    },
    {
      id: "bu-mag-p10",
      brand: "Magpul",
      name: "PMAG 10 Gen M3",
      price: 14,
      blurb: "Ten-round magazine for restricted states and hunting.",
      p: { style: "pmag", rounds: 10 },
    },
    {
      id: "bu-mag-l5",
      regulatory: ["magazine.over-10", "magazine.over-15"],
      brand: "Lancer",
      name: "L5AWM 30-round, translucent",
      price: 20,
      blurb:
        "Translucent polymer body with steel feed lips: the whole stack shows through it.",
      tags: ["hicap"],
      p: { style: "clear", rounds: 30 },
    },
  ],
  { category: "magazine", requires: ["ar15.magwell"] }
);

const triggers: Product[] = tag(
  [
    {
      id: "bu-tr-factory",
      brand: "Factory",
      name: "Factory trigger pack",
      price: 0,
      blurb:
        "Polymer hammer pack with a curved trigger. The long linkage makes the pull heavier than an AR's.",
      p: { style: "factory" },
    },
    {
      id: "bu-tr-sabra",
      brand: "Geissele",
      name: "Super Sabra trigger pack",
      price: 300,
      blurb:
        "Drop-in match pack in a machined housing with a flat blade: a lighter, crisper break that fixes the classic bullpup complaint.",
      p: { style: "match" },
    },
  ],
  { category: "trigger" }
);

const chargingHandles: Product[] = tag(
  [
    {
      id: "bu-ch-std",
      brand: "Factory",
      name: "Standard charging handle",
      price: 0,
      blurb:
        "Round knob forward on the left, worked by the support hand. It does not move when the rifle fires.",
      p: { style: "std" },
    },
    {
      id: "bu-ch-big",
      brand: "Factory",
      name: "Enlarged charging knob",
      price: 30,
      blurb: "Oversized paddle that is easy to sweep with a glove on.",
      p: { style: "big" },
    },
    {
      id: "bu-ch-ambi",
      brand: "Factory",
      name: "Ambidextrous charging handle",
      price: 45,
      blurb: "Knobs on both sides, for left-handed shooters or either hand.",
      p: { style: "ambi" },
    },
  ],
  { category: "action.part" }
);

const cheekPieces: Product[] = tag(
  [
    {
      id: "bu-ck-riser",
      brand: "Factory",
      name: "Clip-on cheek riser",
      price: 35,
      blurb:
        "Raises the cheek rest so your eye lines up behind a tall optic without lifting your head.",
      p: { style: "riser" },
    },
    {
      id: "bu-ck-deflector",
      brand: "Factory",
      name: "Brass deflector",
      price: 25,
      blurb:
        "Ramp behind the ejection port that turns empty cases forward, away from the shooter's face.",
      p: { style: "deflector" },
    },
  ],
  { category: "other" }
);

const buttPads: Product[] = tag(
  [
    {
      id: "bu-bp-slim",
      brand: "Factory",
      name: "Slim butt pad",
      price: 20,
      blurb: "Thin grooved pad that keeps length of pull as short as it goes.",
      p: { style: "slim" },
    },
    {
      id: "bu-bp-thick",
      brand: "Factory",
      name: "Thick recoil pad",
      price: 35,
      blurb:
        "Vented soft pad, twice as thick: softer on the shoulder and adds length of pull for tall shooters.",
      p: { style: "thick" },
    },
  ],
  { category: "stock" }
);

const CORE = "Core parts";
const CONTROLS = "Controls & furniture";
const SIGHTS = "Optics & sights";
const LIGHTS = "Lights & lasers";
const SUPPORT = "Grips & support";

const slots: SlotDef[] = [
  {
    id: "barrel",
    offers: ["thread.1/2x28"],
    label: "Barrel",
    section: CORE,
    options: barrels,
    defaultId: "bu-bbl-165",
    optional: false,
    hint: "Every barrel is threaded 1/2x28 at the muzzle.",
  },
  {
    id: "muzzle",
    offers: ["thread.1/2x28"],
    label: "Muzzle device",
    section: CORE,
    options: muzzles,
    defaultId: "bu-mz-cage",
    optional: true,
    hint: "Screws onto the 1/2x28 muzzle thread, which every barrel here has.",
  },
  {
    id: "forend",
    offers: ["mlok", "picatinny"],
    label: "Forend",
    section: CORE,
    options: forends,
    defaultId: "bu-fe-std",
    optional: false,
  },
  {
    id: "magazine",
    offers: ["ar15.magwell"],
    label: "Magazine",
    section: CORE,
    options: magazines,
    defaultId: "bu-mag-p30",
    optional: true,
    hint: "Takes AR-15 pattern magazines, behind the grip.",
  },
  {
    id: "trigger",
    offers: [],
    label: "Trigger pack",
    section: CONTROLS,
    options: triggers,
    defaultId: "bu-tr-factory",
    optional: false,
  },
  {
    id: "grip",
    label: "Grip",
    section: CONTROLS,
    options: grips,
    defaultId: "bu-gr-full",
    optional: false,
  },
  {
    id: "chargingHandle",
    label: "Charging handle",
    section: CONTROLS,
    options: chargingHandles,
    defaultId: "bu-ch-std",
    optional: false,
  },
  {
    id: "cheekRiser",
    label: "Cheek riser / deflector",
    section: CONTROLS,
    options: cheekPieces,
    defaultId: null,
    optional: true,
  },
  {
    id: "buttPad",
    label: "Butt pad",
    section: CONTROLS,
    options: buttPads,
    defaultId: "bu-bp-slim",
    optional: false,
  },
  {
    id: "optic",
    offers: ["picatinny"],
    label: "Optic",
    section: SIGHTS,
    options: RIFLE_OPTICS,
    defaultId: "op-510c",
    optional: true,
  },
  {
    id: "magnifier",
    offers: ["picatinny"],
    label: "Magnifier",
    section: SIGHTS,
    options: MAGNIFIERS,
    defaultId: null,
    optional: true,
    hint: "Flips in behind a red dot or holographic sight.",
  },
  {
    id: "sights",
    offers: ["picatinny"],
    label: "Iron sights",
    section: SIGHTS,
    options: IRON_SIGHTS,
    defaultId: null,
    optional: true,
    hint: "Flip-up sets fold flat under a magnified optic.",
  },
  {
    id: "light",
    offers: ["picatinny", "mlok"],
    label: "Weapon light",
    section: LIGHTS,
    options: RIFLE_LIGHTS,
    defaultId: null,
    optional: true,
    hint: "Clamps to the standard forend's right-hand rail, or to an M-LOK rail section on an aluminium forend.",
  },
  {
    id: "laser",
    offers: ["picatinny"],
    label: "Laser",
    section: LIGHTS,
    options: LASERS,
    defaultId: null,
    optional: true,
  },
  {
    id: "foregrip",
    offers: ["mlok"],
    label: "Foregrip",
    section: SUPPORT,
    options: FOREGRIPS,
    defaultId: null,
    optional: true,
    hint: "Needs an M-LOK forend.",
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

const barrelLen = (build: Build) =>
  (pick(build, "barrel")?.p?.len as number | undefined) ?? 16.5;
const forendStyle = (build: Build) =>
  ((pick(build, "forend")?.p?.style as bp.ForendStyle | undefined) ??
    "std") as bp.ForendStyle;
/** The forend must end short of the muzzle shoulder, with a little clearance. */
const forendFits = (style: bp.ForendStyle, len: number) =>
  bp.FOREND_END[style] + 8 <= bp.muzzleShoulderX(len);

function blocked(
  build: Build,
  slotId: string,
  product: Product
): string | null {
  if (slotId === "muzzle" && !pick(build, "barrel")?.tags?.includes("threaded"))
    return "Needs a threaded barrel";
  if (slotId === "forend") {
    const style = product.p?.style as bp.ForendStyle;
    if (!forendFits(style, barrelLen(build)))
      return `Too long for the ${barrelLen(build)}" barrel; needs the 18" or 20" barrel`;
  }
  if (slotId === "foregrip" && forendStyle(build) === "std")
    return "The standard forend has a moulded hand stop and no slots underneath; fit an M-LOK forend";
  if (slotId === "magnifier") {
    const optic = pick(build, "optic");
    if (!optic) return "Needs a red dot in front of it";
    if (!optic.tags?.includes("dot")) return `Not used with the ${optic.name}`;
  }
  return null;
}

function reconcile(build: Build): { build: Build; changes: string[] } {
  const changes: string[] = [];
  const picks = { ...build.picks };
  const next = { ...build, picks };

  const fe = pick(next, "forend");
  if (fe && blocked(next, "forend", fe)) {
    const fit =
      forends.find(
        (f) => f.tags?.includes("mlok") && !blocked(next, "forend", f)
      ) ?? forends[0];
    picks.forend = fit.id;
    changes.push(
      `Forend changed to the ${fit.name}: the ${fe.name} is too long for a ${barrelLen(next)}" barrel.`
    );
  }
  const fg = pick(next, "foregrip");
  if (fg && blocked(next, "foregrip", fg)) {
    picks.foregrip = null;
    changes.push(
      `${fg.name} removed: the standard forend has no M-LOK slots for it.`
    );
  }
  const mz = pick(next, "muzzle");
  if (mz && blocked(next, "muzzle", mz)) {
    picks.muzzle = null;
    changes.push(`${mz.name} removed: the barrel is not threaded.`);
  }
  const mag = pick(next, "magnifier");
  if (mag && blocked(next, "magnifier", mag)) {
    picks.magnifier = null;
    changes.push("Magnifier removed: it only works behind a red dot.");
  }
  return { build: next, changes };
}

/* ------------------------------------------------------------------ */
/* assembly                                                            */
/* ------------------------------------------------------------------ */

const BODY = "Body & stock";
const ACTION = "Bolt & recoil";
const BARREL = "Barrel & forend";
const FCG = "Fire control";
const CTRL = "Controls & magazine";
const ACC = "Accessories";

const P = bp.BP;
/** Where the forend goes in the exploded view; things mounted on it follow. */
const FE_EXPLODE: Vec3 = [60, -110, 0];
/** Barrel assembly slides out forward. */
const BBL_EXPLODE: Vec3 = [200, 0, 0];
/** Bolt carrier group slides out the back, above the butt pad. */
const BCG_EXPLODE: Vec3 = [-330, 60, 0];
/** Receiver x the shared catalog's optic `seat` values are measured from. */
const SEAT_ORIGIN = 130;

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
  const grip = pick(build, "grip") ?? grips[0];
  const trig = pick(build, "trigger") ?? triggers[0];
  const ch = pick(build, "chargingHandle") ?? chargingHandles[0];
  const pad = pick(build, "buttPad") ?? buttPads[0];
  const cheek = pick(build, "cheekRiser");
  const mag = pick(build, "magazine");
  const muzzle = pick(build, "muzzle");
  const light = pick(build, "light");
  const foregrip = pick(build, "foregrip");

  const len = barrel.p?.len as number;
  const feStyle = fe.p?.style as bp.ForendStyle;
  const feEnd = bp.FOREND_END[feStyle];
  const shoulder = bp.muzzleShoulderX(len);
  const mlok = feStyle !== "std";

  /* body and stock */
  add(
    "body",
    "Polymer body",
    BODY,
    "One-piece polymer chassis that wraps the action. The magazine well and hammer pack sit behind the grip, which is what makes the rifle so short for its barrel.",
    memo("bullpup/body", bp.body),
    [0, 0, 0]
  );
  add(
    "rear-hatch",
    "Rear hatch",
    BODY,
    "Butt plate that closes the back of the body. Pop the latch and it comes off backwards, opening the way for the bolt carrier and recoil spring.",
    memo("bullpup/hatch", bp.rearHatch),
    [-70, 0, 0]
  );
  const padStyle = pad.p?.style as bp.PadStyle;
  add(
    "butt-pad",
    "Butt pad",
    BODY,
    padStyle === "thick"
      ? "Thick vented recoil pad: softer on the shoulder and a little more length of pull."
      : "Slim rubber pad that keeps the rifle as short as it goes.",
    memo(`bullpup/pad/${padStyle}`, () => bp.buttPad(padStyle)),
    [-120, 0, 0],
    fromSlot("buttPad", pad)
  );
  add(
    "ejection-port-cover",
    "Ejection port cover",
    BODY,
    "Plugs the spare port on the left. Swap it and the bolt to the other side and the rifle ejects to the left for a left-handed shooter.",
    memo("bullpup/portcover", bp.ejectionPortCover),
    [0, 0, -70]
  );
  if (cheek) {
    const style = cheek.p?.style as bp.CheekStyle;
    add(
      "cheek-piece",
      style === "riser" ? "Cheek riser" : "Brass deflector",
      BODY,
      cheek.blurb,
      memo(`bullpup/cheek/${style}`, () => bp.cheekPiece(style)),
      style === "riser" ? [-30, 80, 0] : [0, 0, 70],
      fromSlot("cheekRiser", cheek)
    );
  }
  add(
    "top-rail",
    "Top rail",
    BODY,
    "Steel-screwed aluminium Picatinny rail along the top of the body for optics and sights. The forend carries it on to the front.",
    memo("bullpup/rail", bp.topRail),
    [0, 55, 0]
  );
  add(
    "takedown-pins",
    "Takedown pins",
    BODY,
    "Two cross pins. The rear one holds the hammer pack in the butt, the front one holds the barrel. Push them out to the right to strip the rifle.",
    memo("bullpup/pins", bp.takedownPins),
    [0, 0, 80]
  );
  add(
    "sling-swivels",
    "Sling swivels",
    BODY,
    "Quick-detach sockets under the butt and on the left above the grip, with push-button swivels.",
    memo("bullpup/swivels", bp.slingSwivels),
    [0, -30, -40]
  );

  /* bolt carrier group, out the back */
  const bcg = (dx: number, dy: number): Vec3 => [
    BCG_EXPLODE[0] + dx,
    BCG_EXPLODE[1] + dy,
    BCG_EXPLODE[2],
  ];
  add(
    "bolt-carrier",
    "Bolt carrier",
    ACTION,
    "Heavy steel carrier that the gas piston drives back. Its cam slot turns the bolt to unlock it.",
    memo("bullpup/carrier", bp.boltCarrier),
    bcg(0, 0)
  );
  add(
    "bolt",
    "Bolt",
    ACTION,
    "Rotating bolt with seven locking lugs; it strips a round from the magazine and locks into the barrel.",
    memo("bullpup/bolt", bp.bolt),
    bcg(70, 0)
  );
  add(
    "firing-pin",
    "Firing pin",
    ACTION,
    "Long pin that runs through the carrier; the hammer hits its back end.",
    memo("bullpup/firingpin", bp.firingPin),
    bcg(0, 35)
  );
  add(
    "recoil-spring",
    "Recoil spring and guide rod",
    ACTION,
    "Sits behind the carrier in the butt and returns it forward after each shot.",
    memo("bullpup/spring", bp.recoilSpring),
    [-250, 0, 0]
  );
  const chStyle = ch.p?.style as bp.ChStyle;
  add(
    "charging-handle",
    "Charging handle",
    ACTION,
    chStyle === "ambi"
      ? "Knobs on both sides of the body above the grip. Pull either one back to cock the rifle; neither moves when it fires."
      : "Knob forward on the left, where the support hand reaches it without leaving the gun. It does not move when the rifle fires.",
    memo(`bullpup/ch/${chStyle}`, () => bp.chargingHandle(chStyle)),
    [0, 0, -110],
    fromSlot("chargingHandle", ch)
  );
  add(
    "charging-rod",
    "Charging rod",
    ACTION,
    "Steel rod from the handle back to the carrier. It only pulls, so the carrier runs free of it when firing.",
    memo("bullpup/chrod", bp.chargingRod),
    [40, 30, -80]
  );

  /* barrel and forend */
  const bbl = (dx: number, dy: number, dz = 0): Vec3 => [
    BBL_EXPLODE[0] + dx,
    BBL_EXPLODE[1] + dy,
    BBL_EXPLODE[2] + dz,
  ];
  add(
    "barrel",
    "Barrel",
    BARREL,
    `${len}-inch 5.56 barrel with its trunnion, threaded 1/2x28 at the muzzle.${len < 16 ? " Under 16 inches: a short-barreled rifle in US law." : ""}`,
    memo(`bullpup/barrel/${len}`, () => bp.barrel(len)),
    bbl(0, 0),
    fromSlot("barrel", barrel)
  );
  add(
    "gas-block",
    "Gas block and regulator",
    BARREL,
    "Taps gas from the barrel into a short cylinder. The regulator on the front has a setting for suppressed fire.",
    memo("bullpup/gasblock", bp.gasBlock),
    bbl(0, 45)
  );
  add(
    "op-rod",
    "Gas piston and operating rod",
    BARREL,
    "Gas pushes the piston, and the rod behind it shoves the bolt carrier back. No gas reaches the action, so it stays clean.",
    memo("bullpup/oprod", bp.opRod),
    bbl(10, 70)
  );
  add(
    "forend",
    "Forend",
    BARREL,
    feStyle === "std"
      ? "Polymer forend with a moulded hand stop and short side rails under ribbed covers."
      : "Aluminium M-LOK tube with the top rail carried on from the body.",
    memo(`bullpup/forend/${feStyle}/${!light}`, () =>
      feStyle === "std" ? bp.forendStd(!light) : bp.forendMlok(feStyle)
    ),
    FE_EXPLODE,
    fromSlot("forend", fe)
  );
  if (muzzle) {
    const style = muzzle.p?.style as bp.MuzzleStyle;
    add(
      "muzzle",
      "Muzzle device",
      BARREL,
      muzzle.blurb,
      memo(`bullpup/mz/${style}`, () => bp.muzzleDevice(style)),
      bbl(60, 0),
      { ...fromSlot("muzzle", muzzle), at: [shoulder, 0, 0] }
    );
  }

  /* fire control */
  const trigStyle = trig.p?.style as bp.TriggerStyle;
  const match = trigStyle === "match";
  add(
    "trigger",
    "Trigger",
    FCG,
    match
      ? "Flat-faced match blade. Its pull runs back along the trigger bar to the pack in the butt."
      : "Curved polymer blade ahead of the magazine. Pressing it pulls the trigger bar back to the pack in the butt.",
    memo(`bullpup/trigger/${trigStyle}`, () => bp.trigger(trigStyle)),
    [0, -80, 0],
    fromSlot("trigger", trig)
  );
  add(
    "trigger-bar",
    "Trigger bar",
    FCG,
    "The long linkage of a bullpup: it carries the trigger pull back past the magazine to the sear in the hammer pack.",
    memo("bullpup/triggerbar", bp.triggerBar),
    [0, -70, 60]
  );
  add(
    "trigger-pack",
    match ? "Match trigger pack housing" : "Trigger pack housing",
    FCG,
    match
      ? "Machined aluminium housing of the match pack, with windows that show the hammer. Drops in where the factory pack was."
      : "Polymer housing in the butt that holds the hammer, sear and springs. It slides out once the rear pin is pushed.",
    memo(`bullpup/pack/${trigStyle}`, () => bp.triggerPack(trigStyle)),
    [0, -150, 0]
  );
  add(
    "hammer",
    "Hammer and sear",
    FCG,
    "Spring-driven hammer that swings up to hit the firing pin when the trigger bar trips the sear.",
    memo("bullpup/hammer", bp.hammer),
    [0, -215, 0]
  );
  add(
    "safety-selector",
    "Safety selector",
    FCG,
    "Cross lever above the grip, worked by the thumb. On safe it blocks the trigger.",
    memo("bullpup/safety", bp.safetySelector),
    [0, 0, 80]
  );

  /* controls and magazine */
  const gripStyle = grip.p?.style as bp.GripStyle;
  add(
    "grip",
    gripStyle === "full" ? "Grip and hand guard" : "Grip and trigger guard",
    CTRL,
    gripStyle === "full"
      ? "Pistol grip with the full-length guard loop that shields the whole hand."
      : gripStyle === "slim"
        ? "Slim, upright grip with an ordinary trigger guard."
        : "Conventional pistol grip with a finger rest and an ordinary trigger guard.",
    memo(`bullpup/grip/${gripStyle}`, () => bp.grip(gripStyle)),
    [0, -150, 0],
    fromSlot("grip", grip)
  );
  add(
    "mag-release",
    "Magazine release",
    CTRL,
    "Bullpup-style paddle right behind the magazine. Push it forward with the support hand and the magazine drops.",
    memo("bullpup/magrel", bp.magRelease),
    [-30, -60, 0]
  );
  add(
    "bolt-release",
    "Bolt release",
    CTRL,
    "Button under the butt behind the magazine. Holds the bolt open on an empty magazine; press it to send the bolt home.",
    memo("bullpup/boltrel", bp.boltRelease),
    [-45, -45, 0]
  );
  if (mag) {
    const style = mag.p?.style as bp.MagStyle;
    const rounds = mag.p?.rounds as number;
    add(
      "magazine",
      "Magazine",
      CTRL,
      `${rounds}-round AR-pattern magazine, seated behind the grip.${style === "clear" ? " The translucent body shows every round." : style === "window" ? " The side windows show the rounds left." : ""}`,
      memo(`bullpup/mag/${style}/${rounds}`, () => bp.magazine(style, rounds)),
      [0, -150, 0],
      fromSlot("magazine", mag)
    );
  }

  /* accessories ------------------------------------------------------ */
  const snapDown = (x: number) => Math.floor((x - 5) / 10) * 10 + 5;
  const snapUp = (x: number) => Math.ceil((x - 5) / 10) * 10 + 5;
  const snap = (x: number) => Math.round((x - 5) / 10) * 10 + 5;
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
  const TOP = P.RAIL_TOP;
  const RAIL_REAR = P.RAIL_REAR;
  const RAIL_END = feEnd - 2;

  const optic = pick(build, "optic");
  if (optic) {
    const m = accessory(optic.p?.model as string);
    const s = seatOn(
      "optic",
      snap(SEAT_ORIGIN + (optic.p?.seat as number)),
      m.span,
      RAIL_REAR,
      P.BODY_FRONT + 40
    );
    add("optic", "Optic", ACC, optic.blurb, m.geo, [0, 190, 0], {
      ...fromSlot("optic", optic),
      at: [s.x, TOP, 0],
      travel: s.travel,
      emitters: m.emitters,
    });
  }
  const magnifier = pick(build, "magnifier");
  if (magnifier && optic?.tags?.includes("dot")) {
    const m = accessory(magnifier.p?.model as string);
    const s = seatOn(
      "magnifier",
      snap(SEAT_ORIGIN + (magnifier.p?.seat as number)),
      m.span,
      RAIL_REAR,
      P.BODY_FRONT
    );
    add("magnifier", "Magnifier", ACC, magnifier.blurb, m.geo, [0, 190, 0], {
      ...fromSlot("magnifier", magnifier),
      at: [s.x, TOP, 0],
      travel: s.travel,
    });
  }

  const irons = pick(build, "sights");
  let frontSightRear = RAIL_END;
  let frontSightReach = 2;
  if (irons) {
    const fold =
      !!irons.tags?.includes("flip") &&
      (!!optic?.tags?.includes("magnified") || !!magnifier);
    const base = irons.p?.model as string;
    const suffix = fold ? "-folded" : "";
    const rear = accessory(`${base}-rear${suffix}`);
    const front = accessory(`${base}-front${suffix}`);
    const rearX = snapUp(RAIL_REAR - rear.span[0]);
    const frontX = snapDown(RAIL_END - 1 - front.span[1]);
    frontSightRear = frontX + front.span[0];
    if (fold) frontSightReach = 9;
    add(
      "rear-sight",
      "Rear sight",
      ACC,
      `Rear aperture of the ${irons.name}, at the back of the rail where the eye sits.${fold ? " Folded flat under the optic." : ""}`,
      rear.geo,
      [-20, 190, 0],
      { ...fromSlot("sights", irons), at: [rearX, TOP, 0] }
    );
    add(
      "front-sight",
      "Front sight",
      ACC,
      `Front post of the ${irons.name}, at the front of the forend rail for the longest sight radius.`,
      front.geo,
      [FE_EXPLODE[0], 165, 0],
      { at: [frontX, TOP, 0] }
    );
  }

  const laser = pick(build, "laser");
  let laserX = snapDown(frontSightRear - 40);
  if (laser) {
    const m = accessory(laser.p?.model as string);
    const seat = snapDown(frontSightRear - m.span[1] - frontSightReach - 4);
    const s = seatOn(
      "laser",
      seat,
      m.span,
      P.BODY_FRONT,
      frontSightRear - frontSightReach
    );
    laserX = s.x;
    add("laser", "Laser", ACC, laser.blurb, m.geo, [FE_EXPLODE[0], 165, 0], {
      ...fromSlot("laser", laser),
      at: [s.x, TOP, 0],
      travel: s.travel,
      emitters: m.emitters,
    });
  }

  const place = (x: number, r: number, roll: number): Vec3 => {
    const rad = (roll * Math.PI) / 180;
    return [x, r * Math.cos(rad), r * Math.sin(rad)];
  };
  /** Side and bottom accessories: on an M-LOK forend they need a rail section first. */
  const mountOnForend = (
    slot: string,
    product: Product,
    name: string,
    roll: number,
    seat: number,
    explode: Vec3,
    railSlots: number,
    railExplode: Vec3
  ) => {
    const m = accessory(product.p?.model as string);
    if (!mlok) {
      // the standard forend's own short side rail
      const s = seatOn(slot, seat, m.span, 236, 292);
      add(slot, name, ACC, product.blurb, m.geo, explode, {
        ...fromSlot(slot, product),
        at: place(s.x, P.FE_SIDE_TOP, roll),
        roll,
        travel: s.travel,
        emitters: m.emitters,
      });
      return s.x;
    }
    const s = seatOn(slot, seat, m.span, P.BODY_FRONT + 30, feEnd - 8);
    add(
      `${slot}-rail`,
      "M-LOK rail section",
      ACC,
      `Short Picatinny section bolted into the M-LOK slots so the ${name.toLowerCase()} has something to clamp to.`,
      memo(`bullpup/mlokrail/${railSlots}`, () => bp.mlokRail(railSlots)),
      railExplode,
      { at: place(s.x, P.MLOK_FACE, roll), roll }
    );
    add(slot, name, ACC, product.blurb, m.geo, explode, {
      ...fromSlot(slot, product),
      at: place(s.x, P.MLOK_FACE + bp.MLOK_RAIL_H, roll),
      roll,
      travel: s.travel,
      emitters: m.emitters,
    });
    return s.x;
  };

  const lightSeat = mlok ? snap(feEnd - 62) : 265;
  const lx = light
    ? mountOnForend(
        "light",
        light,
        "Weapon light",
        90,
        mlok ? snap(feEnd + (light.p?.seat as number)) : 265,
        [130, -55, 140],
        5,
        [130, -55, 75]
      )
    : lightSeat;

  const fgSeat = snap(P.BODY_FRONT + (feEnd - P.BODY_FRONT) * 0.5);
  const fx =
    foregrip && mlok
      ? mountOnForend(
          "foregrip",
          foregrip,
          "Foregrip",
          180,
          fgSeat,
          [FE_EXPLODE[0], -230, 0],
          7,
          [FE_EXPLODE[0], -160, 0]
        )
      : fgSeat;

  /* notes ------------------------------------------------------------ */
  if (len < 16) {
    notes.push({
      level: "warn",
      text: `A ${len}" barrel is under the 16" federal minimum for a rifle: this build is a short-barreled rifle under the National Firearms Act and needs an approved ATF registration before it is assembled.`,
    });
  }
  if (muzzle?.tags?.includes("nfa")) {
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
  notes.push({
    level: "info",
    text: "State rules on features vary: some states restrict threaded barrels, flash hiders or pistol grips on semi-automatic rifles, and a few name bullpup rifles specifically. Check before you buy.",
  });

  const sideR = mlok ? P.MLOK_FACE : P.FE_SIDE_TOP;
  const anchors = slotAnchors(slots, parts, {
    sides: {
      grip: "bottom",
      magazine: "bottom",
      muzzle: "top",
      buttPad: "rear",
      light: "right",
      foregrip: "bottom",
      chargingHandle: "left",
      cheekRiser: "top",
    },
    fixed: {
      barrel: [Math.min(feEnd + (shoulder - feEnd) * 0.5, shoulder - 6), 16, 0],
      forend: [P.BODY_FRONT + (feEnd - P.BODY_FRONT) * 0.45, -10, -32],
      trigger: [P.TRIGGER_X - 3, -50, 10],
      chargingHandle: [P.CH_X, P.CH_Y, chStyle === "big" ? -52 : -46],
      ...(cheek?.p?.style === "deflector"
        ? { cheekRiser: [-98, 10, P.HALF_REAR + 20] as Vec3 }
        : {}),
      ...(light ? {} : { light: place(lx, sideR + 6, 90) }),
      ...(foregrip && mlok ? {} : { foregrip: place(fx, sideR + 6, 180) }),
    },
    empty: {
      muzzle: [shoulder + 8, 14, 0],
      magazine: [P.MAG_X, -80, 0],
      cheekRiser: [-170, P.BODY_TOP + 8, 0],
      optic: [snap(SEAT_ORIGIN - 65), TOP + 6, 0],
      magnifier: [snap(SEAT_ORIGIN - 135), TOP + 6, 0],
      sights: [RAIL_REAR + 14, TOP + 6, 0],
      laser: [laserX, TOP + 6, 0],
    },
  });

  return { parts, notes, anchors };
}

export const BULLPUP: PlatformDef = {
  id: "bullpup",
  name: "Bullpup rifle",
  short: "Bullpup",
  blurb:
    "Gas-piston 5.56 bullpup: the action sits behind the grip, so a 16.5 inch barrel fits in a rifle under 28 inches long.",
  slots,
  finishZones: [
    {
      id: "furniture",
      label: "Polymer body and furniture",
      options: ["black", "fde", "odg", "wolf"],
      defaultId: "black",
    },
    {
      id: "metal",
      label: "Barrel, rail and aluminium forend",
      options: ["black", "matteblue", "tungsten", "nitride"],
      defaultId: "black",
    },
  ],
  groups: [BODY, ACTION, BARREL, FCG, CTRL, ACC],
  base: {
    label: "Chassis and small parts",
    detail:
      "Polymer body, rear hatch, top rail, bolt carrier group, gas system, trigger bar, controls, pins and swivels",
    price: 1450,
  },
  blocked,
  reconcile,
  assemble,
};
