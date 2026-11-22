import { accessory } from "../geometry/accessories";
import { type MatKey, memo, type PartGeo, type Vec3 } from "../geometry/kit";
import * as ps from "../geometry/pistol";
import type {
  Assembly,
  Build,
  BuildNote,
  PartInstance,
  PlatformDef,
  Product,
  SlotDef,
} from "../types";

/* ------------------------------------------------------------------ */
/* catalog                                                             */
/* ------------------------------------------------------------------ */

const slides: Product[] = [
  {
    id: "sl-oem",
    brand: "Glock",
    name: "G19 Gen5 MOS slide",
    price: 420,
    blurb:
      "Factory slide with front and rear serrations and an optic cut under a cover plate.",
    specs: [
      ["Optic cut", "MOS plate system"],
      ["Finish", "nDLC"],
    ],
    p: { style: "standard" },
  },
  {
    id: "sl-zev",
    brand: "ZEV",
    name: "Z19 Dragonfly slide",
    price: 480,
    blurb:
      "Angled serrations and lightening windows that show off the barrel and take weight out of the slide.",
    specs: [
      ["Optic cut", "RMR footprint"],
      ["Windows", "Top and both sides"],
    ],
    p: { style: "window" },
  },
];

const barrels: Product[] = [
  {
    id: "bb-flush",
    brand: "Faxon",
    name: "Match Series flush barrel",
    price: 150,
    blurb: "Drop-in match barrel that ends flush with the slide.",
    specs: [
      ["Length", '4.02"'],
      ["Twist", "1:10"],
      ["Rifling", "Conventional, lead-safe"],
    ],
    p: { threaded: false },
  },
  {
    id: "bb-threaded",
    brand: "ZEV",
    name: "PRO Match threaded barrel",
    price: 220,
    blurb:
      "Extended barrel threaded 1/2x28 for a compensator or suppressor. Ships with a thread protector.",
    specs: [
      ["Length", '4.5"'],
      ["Thread", "1/2x28"],
      ["Twist", "1:10"],
    ],
    tags: ["threaded"],
    p: { threaded: true },
  },
];

const muzzles: Product[] = [
  {
    id: "pm-comp",
    brand: "ZEV",
    name: "PRO Compensator V2",
    price: 90,
    blurb:
      "Two-port compensator profiled to match the slide. Vents gas upward to keep the muzzle flat.",
    specs: [
      ["Ports", "2, top"],
      ["Thread", "1/2x28"],
    ],
    p: { style: "comp" },
  },
  {
    id: "pm-can",
    brand: "SilencerCo",
    name: "Omega 9K suppressor",
    price: 700,
    blurb:
      "Short, light 9 mm suppressor. Needs a booster piston on a tilting-barrel pistol.",
    specs: [
      ["Length", '4.7"'],
      ["Diameter", '1.48"'],
      ["Weight", "7.2 oz"],
    ],
    tags: ["nfa"],
    p: { style: "suppressor" },
  },
];

const optics: Product[] = [
  {
    id: "po-507c",
    brand: "Holosun",
    name: "HS507C X2",
    price: 310,
    blurb:
      "Open-emitter dot with a switchable 2 MOA dot / 32 MOA ring, solar backup and a side battery tray.",
    specs: [
      ["Type", "Open reflex"],
      ["Reticle", "2 MOA dot + 32 MOA ring"],
      ["Footprint", "RMR"],
    ],
    p: { model: "holosun-507c" },
  },
  {
    id: "po-rmr",
    brand: "Trijicon",
    name: "RMR Type 2",
    price: 500,
    blurb:
      "The duty-pistol standard: forged housing shaped to shrug off drops.",
    specs: [
      ["Type", "Open reflex"],
      ["Reticle", "3.25 MOA dot"],
      ["Footprint", "RMR"],
    ],
    p: { model: "trijicon-rmr" },
  },
  {
    id: "po-rcr",
    brand: "Trijicon",
    name: "RCR",
    price: 700,
    blurb:
      "Enclosed emitter on the RMR footprint: mud, rain and lint cannot block the dot.",
    specs: [
      ["Type", "Enclosed reflex"],
      ["Reticle", "3.25 MOA dot"],
      ["Footprint", "RMR"],
    ],
    p: { model: "trijicon-rcr" },
  },
  {
    id: "po-eps",
    brand: "Holosun",
    name: "EPS",
    price: 390,
    blurb:
      "Enclosed emitter that sits low enough to use standard-height sights.",
    specs: [
      ["Type", "Enclosed reflex"],
      ["Reticle", "2 MOA dot"],
      ["Footprint", "K, with RMR adapter plate"],
    ],
    p: { model: "holosun-eps" },
  },
  {
    id: "po-acro",
    brand: "Aimpoint",
    name: "ACRO P-2",
    price: 600,
    blurb: "Fully enclosed dot with a five-year battery life.",
    specs: [
      ["Type", "Enclosed reflex"],
      ["Reticle", "3.5 MOA dot"],
      ["Footprint", "ACRO, with adapter plate"],
    ],
    p: { model: "aimpoint-acro" },
  },
];

const sights: Product[] = [
  {
    id: "ps-supp",
    brand: "Ameriglo",
    name: "GL-429 suppressor-height set",
    price: 55,
    blurb:
      "Tall blacked-out sights that stay visible through a dot or over a suppressor.",
    specs: [
      ["Height", "Suppressor / optic"],
      ["Dots", "None"],
    ],
    p: { tall: true, dot: "none" },
  },
  {
    id: "ps-supp-trit",
    brand: "Ameriglo",
    name: "GL-329 tritium suppressor-height set",
    price: 105,
    blurb: "Tall sights with three green tritium dots for low light.",
    specs: [
      ["Height", "Suppressor / optic"],
      ["Dots", "Tritium, front and rear"],
    ],
    p: { tall: true, dot: "tritium" },
  },
  {
    id: "ps-oem",
    brand: "Glock",
    name: "Steel white-dot sights",
    price: 40,
    blurb: "Standard-height steel sights with white dots.",
    specs: [
      ["Height", "Standard"],
      ["Dots", "White"],
    ],
    p: { tall: false, dot: "white" },
  },
  {
    id: "ps-hd",
    brand: "Trijicon",
    name: "HD XR night sights",
    price: 150,
    blurb:
      "Standard-height night sights: tritium lamps you can see in the dark.",
    specs: [
      ["Height", "Standard"],
      ["Dots", "Tritium, front and rear"],
    ],
    p: { tall: false, dot: "tritium" },
  },
];

const lights: Product[] = [
  {
    id: "pl-tlr7",
    brand: "Streamlight",
    name: "TLR-7A Flex",
    price: 135,
    blurb: "Compact 500-lumen light that ends flush with the muzzle.",
    specs: [
      ["Output", "500 lm"],
      ["Battery", "1x CR123A"],
    ],
    p: { model: "streamlight-tlr7" },
  },
  {
    id: "pl-tlr1",
    brand: "Streamlight",
    name: "TLR-1 HL",
    price: 150,
    blurb: "Full-size 1,000-lumen light with an ambidextrous paddle switch.",
    specs: [
      ["Output", "1,000 lm"],
      ["Battery", "2x CR123A"],
    ],
    p: { model: "streamlight-tlr1" },
  },
  {
    id: "pl-x300",
    brand: "SureFire",
    name: "X300U-B",
    price: 330,
    blurb:
      "1,000 lumens with a tight hotspot; the light most duty holsters are built around.",
    specs: [
      ["Output", "1,000 lm"],
      ["Battery", "2x CR123A"],
    ],
    p: { model: "surefire-x300" },
  },
];

const magazines: Product[] = [
  {
    id: "pmag-15",
    brand: "Glock",
    name: "G19 15-round magazine",
    price: 25,
    blurb: "Standard magazine, flush with the grip.",
    specs: [["Capacity", "15"]],
    tags: ["hicap"],
    p: { rounds: 15 },
  },
  {
    id: "pmag-17",
    brand: "Glock",
    name: "G17 17-round magazine with sleeve",
    price: 40,
    blurb: "Full-size magazine with a sleeve that extends the grip.",
    specs: [["Capacity", "17"]],
    tags: ["hicap"],
    p: { rounds: 17 },
  },
  {
    id: "pmag-33",
    brand: "Glock",
    name: "33-round magazine",
    price: 40,
    blurb: "Extended stick magazine for the range.",
    specs: [["Capacity", "33"]],
    tags: ["hicap"],
    p: { rounds: 33 },
  },
  {
    id: "pmag-10",
    brand: "Glock",
    name: "G19 10-round magazine",
    price: 25,
    blurb: "Ten-round magazine for restricted states.",
    specs: [["Capacity", "10"]],
    p: { rounds: 10 },
  },
];

const magwells: Product[] = [
  {
    id: "mw-zev",
    brand: "ZEV",
    name: "PRO Magwell",
    price: 70,
    blurb: "Aluminum funnel that guides the magazine in on a fast reload.",
    p: {},
  },
];

const triggers: Product[] = [
  {
    id: "pt-zev",
    brand: "ZEV",
    name: "PRO flat-face trigger",
    price: 150,
    blurb:
      "Flat aluminum shoe with a red safety tab; shorter pre-travel and a cleaner break.",
    p: { flat: true, tab: "redAnodized" },
  },
  {
    id: "pt-apex",
    brand: "Apex",
    name: "Action Enhancement trigger",
    price: 110,
    blurb:
      "Flat-faced drop-in that keeps the factory safeties and smooths the pull.",
    p: { flat: true, tab: "steel" },
  },
  {
    id: "pt-oem",
    brand: "Glock",
    name: "Factory trigger",
    price: 25,
    blurb: "Curved polymer trigger with the Safe Action tab, about 5.5 lb.",
    p: { flat: false, tab: "polymer" },
  },
];

const CORE = "Core parts";
const SIGHTS = "Optics & sights";
const LIGHTS = "Lights & lasers";
const GRIP = "Grips & support";

const slots: SlotDef[] = [
  {
    id: "slide",
    label: "Slide",
    section: CORE,
    options: slides,
    defaultId: "sl-zev",
    optional: false,
  },
  {
    id: "barrel",
    label: "Barrel",
    section: CORE,
    options: barrels,
    defaultId: "bb-flush",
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
    id: "trigger",
    label: "Trigger",
    section: CORE,
    options: triggers,
    defaultId: "pt-zev",
    optional: false,
  },
  {
    id: "magazine",
    label: "Magazine",
    section: CORE,
    options: magazines,
    defaultId: "pmag-15",
    optional: true,
  },
  {
    id: "optic",
    label: "Optic",
    section: SIGHTS,
    options: optics,
    defaultId: "po-507c",
    optional: true,
  },
  {
    id: "sights",
    label: "Iron sights",
    section: SIGHTS,
    options: sights,
    defaultId: "ps-supp",
    optional: false,
  },
  {
    id: "light",
    label: "Weapon light",
    section: LIGHTS,
    options: lights,
    defaultId: "pl-tlr7",
    optional: true,
  },
  {
    id: "magwell",
    label: "Magwell",
    section: GRIP,
    options: magwells,
    defaultId: "mw-zev",
    optional: true,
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

function blocked(
  build: Build,
  slotId: string,
  _product: Product
): string | null {
  if (slotId === "muzzle" && !pick(build, "barrel")?.p?.threaded) {
    return "Needs the threaded barrel";
  }
  return null;
}

function reconcile(build: Build): { build: Build; changes: string[] } {
  const changes: string[] = [];
  const picks = { ...build.picks };
  const next = { ...build, picks };
  const muzzle = pick(next, "muzzle");
  if (muzzle && !pick(next, "barrel")?.p?.threaded) {
    picks.muzzle = null;
    changes.push(
      `${muzzle.name} removed: a flush barrel has no threads to mount it on.`
    );
  }
  return { build: next, changes };
}

/* ------------------------------------------------------------------ */
/* assembly                                                            */
/* ------------------------------------------------------------------ */

const SLIDE = "Slide assembly";
const BARREL = "Barrel & recoil";
const FRAME = "Frame";
const FCG = "Fire control";
const ACC = "Accessories";

const P = ps.PISTOL;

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
  const barrel = pick(build, "barrel") ?? barrels[0];
  const threaded = !!barrel.p?.threaded;
  const muzzle = threaded ? pick(build, "muzzle") : undefined;
  const trig = pick(build, "trigger") ?? triggers[0];
  const mag = pick(build, "magazine");
  const optic = pick(build, "optic");
  const irons = pick(build, "sights") ?? sights[0];
  const light = pick(build, "light");
  const magwell = pick(build, "magwell");

  /* slide assembly */
  const slideStyle = slide.p?.style as ps.SlideStyle;
  add(
    "slide",
    "Slide",
    SLIDE,
    "Rides on the frame rails and cycles with every shot: it extracts the empty case, cocks the striker and strips the next round from the magazine.",
    memo(`pistol/slide/${slideStyle}`, () => ps.slide(slideStyle)),
    [30, 82, 0],
    fromSlot("slide", slide)
  );
  add(
    "striker",
    "Striker assembly",
    SLIDE,
    "Spring-loaded firing pin. The trigger bar holds it partly cocked, then releases it to fire the cartridge.",
    memo("pistol/striker", ps.striker),
    [-62, 82, 0]
  );
  add(
    "slide-cover-plate",
    "Slide cover plate",
    SLIDE,
    "Slides off the back of the slide to get the striker and extractor parts out.",
    memo("pistol/coverplate", ps.slideCoverPlate),
    [-84, 82, 0]
  );
  add(
    "extractor",
    "Extractor",
    SLIDE,
    "Claw that hooks the case rim and pulls the fired case out of the chamber.",
    memo("pistol/extractor", ps.extractor),
    [30, 82, 46]
  );
  const tall = !!irons.p?.tall;
  const dot = irons.p?.dot as ps.SightDot;
  add(
    "rear-sight",
    "Rear sight",
    SLIDE,
    `Rear notch of the ${irons.name}.${tall && optic ? " Tall enough to line up through the optic window if the dot ever fails." : ""}`,
    memo(`pistol/rear/${tall}/${dot}`, () => ps.rearSight(tall, dot)),
    [14, 122, 0],
    fromSlot("sights", irons)
  );
  add(
    "front-sight",
    "Front sight",
    SLIDE,
    `Front blade of the ${irons.name}. Centre it in the rear notch, level across the top.`,
    memo(`pistol/front/${tall}/${dot}`, () => ps.frontSight(tall, dot)),
    [42, 122, 0]
  );
  if (optic) {
    const m = accessory(optic.p?.model as string);
    add("optic", "Optic", ACC, optic.blurb, m.geo, [30, 150, 0], {
      ...fromSlot("optic", optic),
      at: [(P.DECK_X0 + P.DECK_X1) / 2, P.DECK_Y, 0],
      emitters: m.emitters,
    });
  } else {
    add(
      "optic-cover",
      "Optic cover plate",
      SLIDE,
      "Fills the optic cut when no red dot is mounted. Two screws and it comes off.",
      memo("pistol/opticcover", ps.opticCoverPlate),
      [30, 128, 0]
    );
  }

  /* barrel and recoil */
  add(
    "barrel",
    "Barrel",
    BARREL,
    `${threaded ? "Extended and threaded for a muzzle device. " : ""}The squared chamber hood locks up into the ejection port; on firing the barrel tilts down to unlock from the slide.`,
    memo(`pistol/barrel/${threaded}/${!muzzle}`, () =>
      ps.barrel(threaded, !muzzle)
    ),
    [62, 38, 0],
    fromSlot("barrel", barrel)
  );
  add(
    "recoil-spring",
    "Recoil spring assembly",
    BARREL,
    "Captive spring on a guide rod under the barrel. It slows the slide on the way back and drives it forward again.",
    memo("pistol/recoil", ps.recoilSpring),
    [78, 8, 0]
  );
  if (muzzle) {
    const style = muzzle.p?.style as ps.PistolMuzzle;
    add(
      "muzzle",
      "Muzzle device",
      BARREL,
      muzzle.blurb,
      memo(`pistol/muzzle/${style}`, () => ps.muzzleDevice(style)),
      [112, 38, 0],
      fromSlot("muzzle", muzzle)
    );
  }

  /* frame */
  add(
    "frame",
    "Frame",
    FRAME,
    "Polymer receiver: the serialised part, and legally the firearm. Grip, trigger guard and accessory rail are moulded in one piece.",
    memo("pistol/frame", ps.frame),
    [0, -15, 0]
  );
  add(
    "locking-block",
    "Locking block",
    FRAME,
    "Steel insert the barrel lug cams against to drop the barrel out of lock-up.",
    memo("pistol/lockblock", ps.lockingBlock),
    [22, 4, 0]
  );
  add(
    "slide-stop",
    "Slide stop lever",
    FRAME,
    "Locks the slide open after the last round. Thumb it down, or pull the slide back, to release.",
    memo("pistol/slidestop", ps.slideStop),
    [0, -15, -48]
  );
  add(
    "slide-lock",
    "Slide lock",
    FRAME,
    "Takedown tabs. Pull both down and the slide runs forward off the frame.",
    memo("pistol/slidelock", ps.slideLock),
    [0, -15, 52]
  );
  add(
    "mag-catch",
    "Magazine catch",
    FRAME,
    "Button behind the trigger guard. Press to drop the magazine.",
    memo("pistol/magcatch", ps.magCatch),
    [0, -15, -48]
  );
  add(
    "frame-pins",
    "Frame pins",
    FRAME,
    "Trigger pin, locking block pin and trigger housing pin: the only fasteners in the frame.",
    memo("pistol/pins", ps.framePins),
    [0, -15, 78]
  );
  const drop = (mm: number): Vec3 => [
    ps.GRIP_AXIS[0] * mm,
    ps.GRIP_AXIS[1] * mm - 15,
    0,
  ];
  if (mag) {
    const rounds = mag.p?.rounds as number;
    const pad = !!magwell;
    add(
      "magazine",
      "Magazine",
      FRAME,
      `Double-stack magazine that feeds from inside the grip.${pad && rounds <= 15 ? " Shown with an extended base pad so it seats through the magwell." : ""}`,
      memo(`pistol/mag/${rounds}/${pad}`, () => ps.magazine(rounds, pad)),
      drop(165),
      fromSlot("magazine", mag)
    );
  }
  if (magwell) {
    add(
      "magwell",
      "Magwell",
      FRAME,
      magwell.blurb,
      memo("pistol/magwell", ps.magwell),
      drop(34),
      fromSlot("magwell", magwell)
    );
  }

  /* fire control */
  const flat = !!trig.p?.flat;
  const tab = trig.p?.tab as MatKey;
  add(
    "trigger",
    "Trigger",
    FCG,
    "The tab in the face is a safety: the trigger only moves when the tab is pressed first.",
    memo(`pistol/trigger/${flat}/${tab}`, () => ps.trigger(flat, tab)),
    [0, -15, 52],
    fromSlot("trigger", trig)
  );
  add(
    "trigger-bar",
    "Trigger bar",
    FCG,
    "Links the trigger to the striker. Its rear tab finishes cocking the striker, then drops away to release it.",
    memo("pistol/triggerbar", ps.triggerBar),
    [0, 14, 0]
  );
  add(
    "trigger-housing",
    "Trigger housing and ejector",
    FCG,
    "Holds the connector that sets the pull weight. The steel ejector kicks the empty case out through the port.",
    memo("pistol/housing", ps.triggerHousing),
    [-14, 8, 0]
  );

  /* weapon light */
  if (light) {
    const m = accessory(light.p?.model as string);
    const [rear] = extentX(m.geo);
    // tuck the switches against the trigger guard, as far as the rail allows
    const want = P.GUARD_FRONT + 1.5 - rear;
    const lo = P.RAIL_X0 - m.span[0];
    const hi = P.RAIL_X1 - m.span[1];
    const x = lo > hi ? (lo + hi) / 2 : Math.max(lo, Math.min(hi, want));
    add("light", "Weapon light", ACC, light.blurb, m.geo, [44, -84, 0], {
      ...fromSlot("light", light),
      at: [x, P.RAIL_Y, 0],
      roll: 180,
      emitters: m.emitters,
    });
  }

  /* notes ------------------------------------------------------------ */
  if (muzzle?.tags?.includes("nfa")) {
    notes.push({
      level: "warn",
      text: "Suppressors are NFA items: they transfer through a licensed dealer with ATF approval, and are not legal in every state.",
    });
  }
  if (threaded) {
    notes.push({
      level: "info",
      text: "Threaded pistol barrels are restricted in some states. Check local law before ordering.",
    });
  }
  if (mag?.tags?.includes("hicap")) {
    notes.push({
      level: "info",
      text: `Some states cap magazine capacity at 10 or 15 rounds. Check local law before ordering the ${mag.name}.`,
    });
  }
  if (optic && !tall) {
    notes.push({
      level: "info",
      text: "Standard-height sights sit below most optic windows. Pick a suppressor-height set if you want backup irons you can see through the dot.",
    });
  }

  return { parts, notes };
}

export const PISTOL: PlatformDef = {
  id: "pistol",
  name: "Striker-fired pistol",
  short: "Pistol",
  blurb:
    "Compact 9 mm in the Glock 19 pattern, the most accessorised handgun there is.",
  slots,
  finishZones: [
    {
      id: "slide",
      label: "Slide",
      options: ["nitride", "stainless", "bronze", "tungsten", "fde"],
      defaultId: "nitride",
    },
    {
      id: "frame",
      label: "Frame",
      options: ["black", "bronze", "fde", "odg", "wolf"],
      defaultId: "bronze",
    },
    {
      id: "barrel",
      label: "Barrel",
      options: ["nitride", "stainless", "tin", "copper"],
      defaultId: "tin",
    },
  ],
  groups: [SLIDE, BARREL, FRAME, FCG, ACC],
  base: {
    label: "Frame and small parts",
    detail:
      "Stripped frame, slide completion kit, lower parts kit, recoil spring assembly",
    price: 260,
  },
  blocked,
  reconcile,
  assemble,
};
