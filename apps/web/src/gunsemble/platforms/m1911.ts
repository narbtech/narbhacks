import { accessory } from "../geometry/accessories";
import type { PartGeo, Vec3 } from "../geometry/kit";
import { memo } from "../geometry/kit";
import * as g from "../geometry/m1911";
import type {
  Assembly,
  Build,
  BuildNote,
  PartInstance,
  PlatformDef,
  Product,
  SlotDef,
} from "../types";
import { PISTOL_LIGHTS, PISTOL_OPTICS, tag } from "./shared";

/* ------------------------------------------------------------------ */
/* catalog                                                             */
/* ------------------------------------------------------------------ */

const slides: Product[] = tag(
  [
    {
      id: "m19-sl-gi",
      brand: "Caspian Arms",
      name: "Government slide, GI pattern",
      price: 330,
      blurb:
        "The classic profile: fine rear grooves, a small ejection port and staked-style sights.",
      tags: ["gi"],
      p: { style: "gi" },
    },
    {
      id: "m19-sl-mod",
      brand: "Fusion Firearms",
      name: "Government slide, front and rear serrations",
      price: 380,
      blurb:
        "Deep cocking serrations at both ends and a lowered, flared ejection port that throws brass clear.",
      p: { style: "modern" },
    },
    {
      id: "m19-sl-optic",
      brand: "Caspian Arms",
      name: "Government slide, RMR cut",
      price: 460,
      blurb:
        "Modern serrations with a pocket milled ahead of the rear sight for a red dot on the RMR footprint.",
      tags: ["optic-ready"],
      p: { style: "optic" },
    },
  ],
  { category: "action.part", requires: ["1911.govt"] }
);

const frames: Product[] = tag(
  [
    {
      id: "m19-fr-std",
      brand: "Caspian Arms",
      name: "Government frame",
      price: 400,
      blurb:
        "Steel Government frame with the traditional smooth dust cover. It is the serialised part, so it ships to a licensed dealer.",
      p: { railed: false },
    },
    {
      id: "m19-fr-rail",
      brand: "Caspian Arms",
      name: "Government rail frame",
      price: 450,
      blurb:
        "Same frame with a Picatinny rail machined under the dust cover for a weapon light. Ships to a licensed dealer.",
      tags: ["railed"],
      p: { railed: true },
    },
  ],
  { category: "action.part", requires: ["1911.govt"] }
);

const barrels: Product[] = tag(
  [
    {
      id: "m19-bb-std",
      brand: "Kart",
      name: 'Easy-Fit Government barrel, 5"',
      price: 220,
      blurb:
        "Match-grade .45 ACP barrel that ends flush with the bushing, made to fit with a little hand work.",
      p: { threaded: false },
    },
    {
      id: "m19-bb-thr",
      regulatory: ["barrel.threaded"],
      brand: "Storm Lake",
      name: "Government threaded barrel, .45 ACP",
      price: 260,
      blurb:
        "Stainless barrel that runs past the slide with .578x28 threads for a compensator or suppressor. Ships with a thread protector.",
      tags: ["threaded"],
      p: { threaded: true },
    },
  ],
  { category: "barrel", requires: ["1911.govt"] }
);

const grips: Product[] = tag(
  [
    {
      id: "m19-gr-wood",
      brand: "Altamont",
      name: "Double diamond checkered walnut",
      price: 60,
      blurb:
        "The traditional look: hand-feel checkering with smooth diamonds around each screw.",
      p: { style: "diamond" },
    },
    {
      id: "m19-gr-g10",
      brand: "VZ Grips",
      name: "Operator II G10",
      price: 95,
      blurb:
        "Machined G10 with an aggressive milled texture that stays put in a sweaty hand.",
      p: { style: "g10" },
    },
    {
      id: "m19-gr-wrap",
      brand: "Hogue",
      name: "Wraparound rubber grip with finger grooves",
      price: 30,
      blurb:
        "One-piece rubber sleeve that covers the front strap and soaks up recoil.",
      p: { style: "wrap" },
    },
    {
      id: "m19-gr-ivory",
      brand: "Ajax",
      name: "Smooth imitation ivory",
      price: 75,
      blurb:
        "Smooth, softly domed polymer panels in an ivory tone, for a dressed-up classic.",
      p: { style: "smooth" },
    },
  ],
  { category: "grip.rear", requires: ["1911.govt"] }
);

const sights: Product[] = [
  ...tag(
    [
      {
        id: "m19-ps-gi",
        brand: "Brownells",
        name: "GI-style 1911 sight set",
        price: 40,
        blurb:
          "Small blade and notch as issued on service pistols: authentic, but hard to see quickly.",
        p: { style: "gi" },
      },
    ],
    { category: "sight.iron", requires: ["dovetail"] }
  ),
  ...tag(
    [
      {
        id: "m19-ps-novak",
        brand: "Novak",
        name: "LoMount Carry, white dot",
        price: 70,
        blurb:
          "The low, sloped rear that defined the modern carry 1911, with three white dots.",
        p: { style: "novak" },
      },
      {
        id: "m19-ps-fiber",
        brand: "Dawson Precision",
        name: "Fibre-optic front, adjustable rear",
        price: 140,
        blurb:
          "Red light-pipe front for a fast pickup, with a target rear you can click for windage and elevation.",
        p: { style: "fiber" },
      },
      {
        id: "m19-ps-supp",
        brand: "Ameriglo",
        name: "Suppressor-height tritium set",
        price: 120,
        blurb:
          "Tall night sights that stay visible over a suppressor or through a red dot's window.",
        tags: ["tall"],
        p: { style: "supp" },
      },
    ],
    { category: "sight.iron", requires: ["novak.dovetail"] }
  ),
];

const hammers: Product[] = tag(
  [
    {
      id: "m19-hm-spur",
      brand: "Brownells",
      name: "GI-style spur hammer",
      price: 45,
      blurb: "Long solid spur, as on the original service pistol.",
      p: { style: "spur" },
    },
    {
      id: "m19-hm-ring",
      brand: "Wilson Combat",
      name: "Bullet Proof skeletonised hammer",
      price: 90,
      blurb:
        "Commander-style ring hammer: lighter, so it falls faster and sits clear of a beavertail.",
      p: { style: "ring" },
    },
  ],
  { category: "action.part", requires: ["1911.govt"] }
);

const triggers: Product[] = tag(
  [
    {
      id: "m19-tr-short",
      brand: "Ed Brown",
      name: "Short solid trigger",
      price: 60,
      blurb:
        "Short steel bow that suits smaller hands, as on the original pistol.",
      p: { style: "short" },
    },
    {
      id: "m19-tr-long",
      brand: "Wilson Combat",
      name: "Ultralight Match trigger, long",
      price: 75,
      blurb:
        "Long aluminium bow with three lightening holes and an overtravel stop screw.",
      p: { style: "long" },
    },
  ],
  { category: "trigger", requires: ["1911.govt"] }
);

const magazines: Product[] = tag(
  [
    {
      id: "m19-mag-7",
      brand: "Colt",
      name: "7-round .45 ACP magazine",
      price: 35,
      blurb:
        "Blued factory magazine with a flat floorplate, flush with the grip.",
      p: { rounds: 7 },
    },
    {
      id: "m19-mag-8",
      brand: "Wilson Combat",
      name: "47D 8-round magazine",
      price: 45,
      blurb:
        "Stainless tube with a polymer base pad; the reference 1911 magazine for reliability.",
      p: { rounds: 8 },
    },
    {
      id: "m19-mag-10",
      brand: "Mec-Gar",
      name: "10-round extended .45 ACP magazine",
      price: 40,
      blurb: "Longer tube that stands proud of the grip, with a base pad.",
      p: { rounds: 10 },
    },
  ],
  { category: "magazine", requires: ["1911.mag.45"] }
);

const muzzles: Product[] = [
  ...tag(
    [
      {
        id: "m19-mz-comp",
        brand: "Parker Mountain Machine",
        name: "Three-port compensator, .45",
        price: 140,
        blurb:
          "Round comp for the .578x28 thread of a .45 barrel. Three top ports vent gas up to keep the muzzle flat.",
        p: { style: "comp" },
      },
    ],
    { category: "muzzle.device", requires: [] }
  ),
  ...tag(
    [
      {
        id: "m19-mz-osprey",
        brand: "SilencerCo",
        name: "Osprey 45",
        price: 800,
        blurb:
          "Eccentric suppressor that hangs below the bore so the sights stay usable. Mounts to .578x28 through a booster piston.",
        tags: ["nfa"],
        p: { style: "osprey" },
      },
      {
        id: "m19-mz-obsidian",
        brand: "Rugged Suppressors",
        name: "Obsidian 45",
        price: 850,
        blurb:
          "Modular round-tube .45 suppressor. On a 1911 it mounts through a booster piston threaded .578x28.",
        tags: ["nfa"],
        p: { style: "obsidian" },
      },
    ],
    {
      category: "muzzle.suppressor",
      requires: [],
      regulatory: ["nfa.suppressor"],
    }
  ),
];

const magwells: Product[] = tag(
  [
    {
      id: "m19-mw-sa",
      brand: "Smith & Alexander",
      name: "Original magwell",
      price: 80,
      blurb:
        "Slim flared funnel at the bottom of the grip: faster reloads without much extra bulk.",
      p: { style: "sa" },
    },
    {
      id: "m19-mw-ice",
      brand: "Dawson Precision",
      name: "Ice magwell",
      price: 120,
      blurb:
        "Big competition funnel for the fastest reloads; a range gun, not a carry part.",
      p: { style: "ice" },
    },
  ],
  { category: "other", requires: ["1911.govt"] }
);

const CORE = "Core parts";
const CONTROLS = "Trigger & hammer";
const GRIP = "Grip & magazine";
const SIGHTS = "Optics & sights";
const ACC_SECTION = "Accessories";

const slots: SlotDef[] = [
  {
    id: "slide",
    offers: ["1911.govt"],
    label: "Slide",
    section: CORE,
    options: slides,
    defaultId: "m19-sl-gi",
    optional: false,
  },
  {
    id: "frame",
    offers: ["1911.govt"],
    label: "Frame",
    section: CORE,
    options: frames,
    defaultId: "m19-fr-std",
    optional: false,
    hint: "The serialised part: it carries the grip, the fire control parts and, on a rail frame, a light.",
  },
  {
    id: "barrel",
    offers: ["1911.govt"],
    label: "Barrel",
    section: CORE,
    options: barrels,
    defaultId: "m19-bb-std",
    optional: false,
  },
  {
    id: "muzzle",
    label: "Muzzle device",
    section: CORE,
    options: muzzles,
    defaultId: null,
    optional: true,
    hint: "Screws onto a threaded barrel.",
  },
  {
    id: "hammer",
    offers: ["1911.govt"],
    label: "Hammer",
    section: CONTROLS,
    options: hammers,
    defaultId: "m19-hm-spur",
    optional: false,
  },
  {
    id: "trigger",
    offers: ["1911.govt"],
    label: "Trigger",
    section: CONTROLS,
    options: triggers,
    defaultId: "m19-tr-short",
    optional: false,
  },
  {
    id: "grips",
    offers: ["1911.govt"],
    label: "Grips",
    section: GRIP,
    options: grips,
    defaultId: "m19-gr-wood",
    optional: false,
    hint: "Grip panels screw to the frame; pick the colour under Finish.",
  },
  {
    id: "magazine",
    offers: ["1911.mag.45"],
    label: "Magazine",
    section: GRIP,
    options: magazines,
    defaultId: "m19-mag-7",
    optional: true,
  },
  {
    id: "magwell",
    offers: ["1911.govt"],
    label: "Magwell",
    section: GRIP,
    options: magwells,
    defaultId: null,
    optional: true,
  },
  {
    id: "sights",
    offers: ["dovetail", "novak.dovetail"],
    label: "Iron sights",
    section: SIGHTS,
    options: sights,
    defaultId: "m19-ps-gi",
    optional: false,
  },
  {
    id: "optic",
    offers: ["footprint.rmr"],
    label: "Optic",
    section: SIGHTS,
    options: PISTOL_OPTICS,
    defaultId: null,
    optional: true,
    hint: "Needs the optics-ready slide.",
  },
  {
    id: "light",
    offers: ["picatinny"],
    label: "Weapon light",
    section: ACC_SECTION,
    options: PISTOL_LIGHTS,
    defaultId: null,
    optional: true,
    hint: "Needs the rail frame.",
  },
];

const bySlot: Record<string, Record<string, Product>> = {};
for (const s of slots) {
  bySlot[s.id] = {};
  for (const o of s.options) bySlot[s.id][o.id] = o;
}

function pick(build: Build, slotId: string): Product | undefined {
  const id = build.picks[slotId];
  return id ? bySlot[slotId]?.[id] : undefined;
}

/* ------------------------------------------------------------------ */
/* fit rules                                                           */
/* ------------------------------------------------------------------ */

const opticReady = (b: Build) =>
  !!pick(b, "slide")?.tags?.includes("optic-ready");
const railed = (b: Build) => !!pick(b, "frame")?.p?.railed;
const threaded = (b: Build) => !!pick(b, "barrel")?.p?.threaded;

function blocked(
  build: Build,
  slotId: string,
  _product: Product
): string | null {
  if (slotId === "optic" && !opticReady(build))
    return "Needs the optics-ready slide";
  if (slotId === "light" && !railed(build)) return "Needs the rail frame";
  if (slotId === "muzzle" && !threaded(build))
    return "Needs the threaded barrel";
  return null;
}

function reconcile(build: Build): { build: Build; changes: string[] } {
  const changes: string[] = [];
  const picks = { ...build.picks };
  const next = { ...build, picks };
  const optic = pick(next, "optic");
  if (optic && !opticReady(next)) {
    picks.optic = null;
    changes.push(`${optic.name} removed: this slide has no optic cut.`);
  }
  const light = pick(next, "light");
  if (light && !railed(next)) {
    picks.light = null;
    changes.push(
      `${light.name} removed: the standard frame has no rail to mount it on.`
    );
  }
  const muzzle = pick(next, "muzzle");
  if (muzzle && !threaded(next)) {
    picks.muzzle = null;
    changes.push(`${muzzle.name} removed: the standard barrel has no threads.`);
  }
  return { build: next, changes };
}

/* ------------------------------------------------------------------ */
/* assembly                                                            */
/* ------------------------------------------------------------------ */

const SLIDE = "Slide assembly";
const BARREL = "Barrel & recoil";
const FRAME = "Frame & controls";
const FCG = "Fire control";
const GRIPS = "Grip & magazine";
const ACC = "Accessories";

const G = g.GOVT;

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

/** Offset along the grip axis (the way a magazine drops out), plus extra. */
const drop = (mm: number, dx = 0, dy = 0): Vec3 => [
  g.GRIP_AXIS[0] * mm + dx,
  g.GRIP_AXIS[1] * mm + dy,
  0,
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

  const slide = pick(build, "slide") ?? slides[0];
  const frame = pick(build, "frame") ?? frames[0];
  const barrel = pick(build, "barrel") ?? barrels[0];
  const grip = pick(build, "grips") ?? grips[0];
  const irons = pick(build, "sights") ?? sights[0];
  const ham = pick(build, "hammer") ?? hammers[0];
  const trig = pick(build, "trigger") ?? triggers[0];
  const mag = pick(build, "magazine");
  const isThreaded = !!barrel.p?.threaded;
  const isRailed = !!frame.p?.railed;
  const slideStyle = slide.p?.style as g.SlideStyle;
  const muzzle = isThreaded ? pick(build, "muzzle") : undefined;
  const optic = slideStyle === "optic" ? pick(build, "optic") : undefined;
  const light = isRailed ? pick(build, "light") : undefined;
  const magwell = pick(build, "magwell");

  /* slide assembly */
  const S: Vec3 = [40, 70, 0];
  const up = (dx: number, dy: number, dz = 0): Vec3 => [
    S[0] + dx,
    S[1] + dy,
    S[2] + dz,
  ];
  add(
    "slide",
    "Slide",
    SLIDE,
    "Rides on the frame rails and cycles with every shot: it extracts the empty case, cocks the hammer and strips the next round from the magazine.",
    memo(`m1911/slide/${slideStyle}`, () => g.slide(slideStyle)),
    S,
    fromSlot("slide", slide)
  );
  add(
    "fp-stop",
    "Firing pin stop",
    SLIDE,
    "Plate at the back of the slide that keeps the firing pin and extractor in. Push the pin in and it slides out downward.",
    memo("m1911/fpstop", g.firingPinStop),
    up(-48, 0)
  );
  add(
    "firing-pin",
    "Firing pin and spring",
    SLIDE,
    "Inertia firing pin: the hammer drives it forward to strike the primer, and its spring pulls it back clear.",
    memo("m1911/firingpin", g.firingPin),
    up(-130, 0)
  );
  add(
    "extractor",
    "Extractor",
    SLIDE,
    "A long spring-steel claw inside the slide that hooks the case rim and pulls the fired case out of the chamber.",
    memo("m1911/extractor", g.extractor),
    up(-100, 0, 30)
  );
  const sightStyle = irons.p?.style as g.SightStyle;
  add(
    "rear-sight",
    "Rear sight",
    SLIDE,
    `Rear notch of the ${irons.name}.${sightStyle === "supp" && optic ? " Tall enough to line up through the optic window if the dot ever fails." : ""}`,
    memo(`m1911/rear/${sightStyle}`, () => g.rearSight(sightStyle)),
    up(-10, 36),
    fromSlot("sights", irons)
  );
  add(
    "front-sight",
    "Front sight",
    SLIDE,
    `Front blade of the ${irons.name}. Centre it in the rear notch, level across the top.`,
    memo(`m1911/front/${sightStyle}`, () => g.frontSight(sightStyle)),
    up(10, 36),
    fromSlot("sights", irons)
  );
  if (optic) {
    const m = accessory(optic.p?.model as string);
    add("optic", "Optic", ACC, optic.blurb, m.geo, up(0, 62), {
      ...fromSlot("optic", optic),
      at: [(G.DECK_X0 + G.DECK_X1) / 2, G.DECK_Y, 0],
      emitters: m.emitters,
    });
  } else if (slideStyle === "optic") {
    add(
      "optic-cover",
      "Optic cover plate",
      SLIDE,
      "Fills the optic cut when no red dot is mounted. Two screws and it comes off.",
      memo("m1911/opticcover", g.opticCoverPlate),
      up(0, 36)
    );
  }

  /* barrel and recoil */
  add(
    "barrel",
    "Barrel",
    BARREL,
    `${isThreaded ? "Runs past the slide with threads for a muzzle device. " : ""}Locking lugs on top engage the slide; on firing, the link under the chamber swings it down to unlock.`,
    memo(`m1911/barrel/${isThreaded}/${!muzzle}`, () =>
      g.barrel(isThreaded, !muzzle, isThreaded ? "stainless" : "blued")
    ),
    [55, 26, 0],
    fromSlot("barrel", barrel)
  );
  add(
    "bushing",
    "Barrel bushing",
    BARREL,
    "Collar at the front of the slide that centres the muzzle. Turn it to field-strip the pistol.",
    memo("m1911/bushing", g.bushing),
    [92, 48, 0]
  );
  add(
    "recoil-spring",
    "Recoil spring",
    BARREL,
    "Slows the slide on the way back and drives it forward again to chamber the next round.",
    memo("m1911/spring", g.recoilSpring),
    [82, 10, 0]
  );
  add(
    "spring-guide",
    "Recoil spring guide",
    BARREL,
    "Short guide the spring seats on, held against the frame by the barrel's lower lug.",
    memo("m1911/guide", g.springGuide),
    [48, 10, 0]
  );
  add(
    "spring-plug",
    "Recoil spring plug",
    BARREL,
    "Cup at the muzzle end that caps the spring; the bushing's finger holds it in.",
    memo("m1911/plug", g.springPlug),
    [96, 10, 0]
  );
  if (muzzle) {
    const style = muzzle.p?.style as g.M1911Muzzle;
    add(
      "muzzle",
      "Muzzle device",
      BARREL,
      muzzle.blurb,
      memo(`m1911/muzzle/${style}`, () => g.muzzleDevice(style)),
      [112, 26, 0],
      fromSlot("muzzle", muzzle)
    );
  }

  /* frame and controls */
  add(
    "frame",
    "Frame",
    FRAME,
    `Steel receiver: the serialised part, and legally the firearm. It carries the grip, trigger guard and fire control parts${isRailed ? ", and a Picatinny rail under the dust cover" : ""}.`,
    memo(`m1911/frame/${isRailed}`, () => g.frame(isRailed)),
    [0, 0, 0],
    fromSlot("frame", frame)
  );
  add(
    "slide-stop",
    "Slide stop",
    FRAME,
    "Holds the slide open after the last round. Its pin runs through the barrel link, so it is also the first part out when you field-strip.",
    memo("m1911/slidestop", g.slideStop),
    [16, 0, -44]
  );
  add(
    "plunger-tube",
    "Plunger tube",
    FRAME,
    "Staked to the frame, it holds the spring-loaded plungers that give the slide stop and thumb safety their click.",
    memo("m1911/plunger", g.plungerTube),
    [0, 6, -30]
  );
  add(
    "thumb-safety",
    "Thumb safety",
    FRAME,
    "Lever on the left of the frame. Pushed up, it locks the sear and the slide; sweep it down to fire.",
    memo("m1911/thumbsafety", g.thumbSafety),
    [-16, 4, -44]
  );
  add(
    "grip-safety",
    "Grip safety",
    FRAME,
    "Beavertail at the back of the grip: the trigger is blocked until your hand presses it in. The tail spreads recoil and keeps the hammer off your web.",
    memo("m1911/gripsafety", g.gripSafety),
    [-46, -4, 0]
  );
  add(
    "msh",
    "Mainspring housing",
    FRAME,
    "Lower backstrap. It holds the mainspring that drives the hammer, and slides off downward once its pin is out.",
    memo("m1911/msh", g.mainspringHousing),
    [-46, -26, 0]
  );
  add(
    "mag-catch",
    "Magazine catch",
    FRAME,
    "Checkered button behind the trigger. Press it to drop the magazine.",
    memo("m1911/magcatch", g.magCatch),
    [0, 4, -56]
  );

  /* fire control */
  const hamStyle = ham.p?.style as g.HammerStyle;
  add(
    "hammer",
    "Hammer",
    FCG,
    `${hamStyle === "ring" ? "Skeletonised ring hammer" : "Spur hammer"}, shown cocked. When the sear lets go it swings forward and hits the firing pin.`,
    memo(`m1911/hammer/${hamStyle}`, () => g.hammer(hamStyle)),
    [-40, 34, 0],
    fromSlot("hammer", ham)
  );
  add(
    "sear",
    "Sear and disconnector",
    FCG,
    "The sear holds the hammer cocked until the trigger trips it. The disconnector stops a second shot until you let the trigger out.",
    memo("m1911/sear", g.searDisconnector),
    [-36, 14, 0]
  );
  const trigStyle = trig.p?.style as g.TriggerStyle;
  add(
    "trigger",
    "Trigger",
    FCG,
    "A stirrup that slides straight back around the magazine well; the straight pull is why the 1911 trigger is so crisp.",
    memo(`m1911/trigger/${trigStyle}`, () => g.trigger(trigStyle)),
    [60, -38, 0],
    fromSlot("trigger", trig)
  );

  /* grips and magazine */
  const gs = grip.p?.style as g.GripStyle;
  if (gs === "wrap") {
    add(
      "grip-wrap",
      "Wrap-around grip",
      GRIPS,
      grip.blurb,
      memo("m1911/grip/wrap", () => g.gripPanel("wrap", "right")),
      drop(0, 0, -4),
      fromSlot("grips", grip)
    );
  } else {
    add(
      "grip-left",
      "Left grip panel",
      GRIPS,
      grip.blurb,
      memo(`m1911/grip/${gs}/left`, () => g.gripPanel(gs, "left")),
      [0, -6, -40],
      fromSlot("grips", grip)
    );
    add(
      "grip-right",
      "Right grip panel",
      GRIPS,
      grip.blurb,
      memo(`m1911/grip/${gs}/right`, () => g.gripPanel(gs, "right")),
      [0, -6, 40],
      fromSlot("grips", grip)
    );
  }
  add(
    "grip-screws-left",
    "Grip screws (left)",
    GRIPS,
    "Two screws per side hold the panels to bushings threaded into the frame.",
    memo(`m1911/screws/${gs}/left`, () => g.gripScrews(gs, "left")),
    [0, -6, gs === "wrap" ? -40 : -66]
  );
  add(
    "grip-screws-right",
    "Grip screws (right)",
    GRIPS,
    "Two screws per side hold the panels to bushings threaded into the frame.",
    memo(`m1911/screws/${gs}/right`, () => g.gripScrews(gs, "right")),
    [0, -6, gs === "wrap" ? 40 : 66]
  );
  if (mag) {
    const rounds = mag.p?.rounds as number;
    add(
      "magazine",
      "Magazine",
      GRIPS,
      `Single-stack .45 ACP magazine, ${rounds} rounds.${magwell && rounds === 7 ? " The flush floorplate sits up inside the magwell; a base pad makes it easier to seat." : ""}`,
      memo(`m1911/mag/${rounds}`, () => g.magazine(rounds)),
      drop(150),
      fromSlot("magazine", mag)
    );
  }
  if (magwell) {
    const style = magwell.p?.style as g.MagwellStyle;
    add(
      "magwell",
      "Magwell",
      GRIPS,
      magwell.blurb,
      memo(`m1911/magwell/${style}`, () => g.magwell(style)),
      drop(36, -10),
      fromSlot("magwell", magwell)
    );
  }

  /* weapon light */
  if (light) {
    const m = accessory(light.p?.model as string);
    const [rear] = extentX(m.geo);
    // tuck the switches against the trigger guard, as far as the rail allows
    const want = G.GUARD_FRONT + 1.5 - rear;
    const lo = G.RAIL_X0 - m.span[0];
    const hi = G.RAIL_X1 - m.span[1];
    const x = lo > hi ? (lo + hi) / 2 : Math.max(lo, Math.min(hi, want));
    add("light", "Weapon light", ACC, light.blurb, m.geo, [40, -70, 0], {
      ...fromSlot("light", light),
      at: [x, G.RAIL_Y, 0],
      roll: 180,
      emitters: m.emitters,
    });
  }

  /* anchors */
  const at = (s: number, d: number, z = 0): Vec3 => {
    const [x, y] = g.gripPt(s, d);
    return [x, y, z];
  };
  const muzzleX = isThreaded ? G.THREAD_X1 : G.MUZZLE_X;
  const anchors: Record<string, Vec3> = {
    slide: [140, G.SLIDE_TOP + 2, 0],
    frame: [150, -33, 12],
    barrel: [98, 10.5, 8],
    muzzle: [
      muzzle ? g.MUZZLE_END[muzzle.p?.style as g.M1911Muzzle] + 3 : muzzleX + 3,
      0,
      0,
    ],
    hammer: [-12, -8, 0],
    trigger: [82, -46, 5],
    grips: at(48, 22, 17),
    magazine: at(mag?.p?.rounds === 10 ? 114 : 94, 12),
    magwell: at(magwell ? 100 : 92, 48),
    sights: [10, 20, 0],
    optic: optic ? [42, 34, 0] : [42, 13, 0],
    light: [150, light ? -64 : -44, 0],
  };

  /* notes */
  if (muzzle?.tags?.includes("nfa")) {
    notes.push({
      level: "warn",
      text: "Suppressors are NFA items: they transfer through a licensed dealer with ATF approval, and are not legal in every state.",
    });
    if (sightStyle !== "supp" && !optic) {
      notes.push({
        level: "info",
        text: "Standard-height sights sit below the top of the suppressor. Suppressor-height sights or a red dot let you aim over it.",
      });
    }
  }
  if (isThreaded) {
    notes.push({
      level: "info",
      text: "Threaded pistol barrels are restricted in some states. Check local law before ordering.",
    });
  }
  if (optic && sightStyle !== "supp") {
    notes.push({
      level: "info",
      text: "These sights sit below the optic window. Pick the suppressor-height set if you want backup irons you can see through the dot.",
    });
  }

  return { parts, notes, anchors };
}

export const M1911: PlatformDef = {
  id: "m1911",
  name: "1911 pistol",
  short: "1911",
  blurb:
    "Government-size 1911 in .45 ACP: single-stack steel frame, exposed hammer and a 5 inch barrel.",
  slots,
  finishZones: [
    {
      id: "slide",
      label: "Slide",
      options: [
        "blued",
        "matteblue",
        "parkerized",
        "stainless",
        "nickel",
        "nitride",
        "bronze",
        "tungsten",
      ],
      defaultId: "blued",
    },
    {
      // "metal" rather than "frame": the frame zone renders as matte polymer,
      // and this frame is steel
      id: "metal",
      label: "Frame",
      options: [
        "blued",
        "matteblue",
        "parkerized",
        "stainless",
        "nickel",
        "nitride",
        "bronze",
        "tungsten",
      ],
      defaultId: "blued",
    },
    {
      id: "grips",
      label: "Grips",
      options: ["walnut", "rosewood", "darkwalnut", "g10", "rubber", "ivory"],
      defaultId: "walnut",
    },
  ],
  groups: [SLIDE, BARREL, FRAME, FCG, GRIPS, ACC],
  base: {
    label: "Small parts and springs",
    detail:
      "Barrel link and pin, mainspring, sear spring, firing pin spring, pins, plungers and grip bushings",
    price: 180,
  },
  blocked,
  reconcile,
  assemble,
};
