import { accessory } from "../geometry/accessories";
import * as g from "../geometry/hammer";
import type { PartGeo, Vec3 } from "../geometry/kit";
import { memo } from "../geometry/kit";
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
      id: "hf-sl-std",
      brand: "Factory",
      name: "Full-size service slide",
      price: 360,
      blurb:
        "Carbon-steel service slide with rear cocking serrations and dovetailed sights, for the 4.4 inch barrel.",
      p: { style: "std", lengthIn: 4.4 },
    },
    {
      id: "hf-sl-optic",
      brand: "Factory",
      name: "Optics-ready service slide, RMR cut",
      price: 430,
      blurb:
        "The service slide with a pocket milled ahead of the rear sight for a red dot on the RMR footprint, closed by a cover plate.",
      tags: ["optic-ready"],
      p: { style: "optic", lengthIn: 4.4 },
    },
    {
      id: "hf-sl-long",
      brand: "Factory",
      name: "Long competition slide, 5 inch class",
      price: 520,
      blurb:
        "Longer slide for a 5 inch class barrel, with front serrations and lightening windows so it still cycles briskly.",
      tags: ["long"],
      p: { style: "long", lengthIn: 5 },
    },
  ],
  { category: "action.part", requires: [] }
);

const frames: Product[] = tag(
  [
    {
      id: "hf-fr-alloy",
      brand: "Factory",
      name: "Alloy service frame with accessory rail",
      price: 420,
      blurb:
        "Anodised aluminium frame with a full-size grip and a Picatinny rail under the dust cover. The serialised part, so it ships to a licensed dealer.",
      tags: ["railed"],
      p: { style: "alloy", size: "full" },
    },
    {
      id: "hf-fr-compact",
      brand: "Factory",
      name: "Compact alloy frame",
      price: 420,
      blurb:
        "Shorter grip and a shorter, smooth dust cover with no rail, for concealed carry. Ships to a licensed dealer.",
      p: { style: "compact", size: "compact" },
    },
    {
      id: "hf-fr-steel",
      brand: "Factory",
      name: "Steel competition frame",
      price: 650,
      blurb:
        "Heavy steel frame with a full-length railed dust cover, an extended beavertail, a checkered front strap and an undercut, squared guard. Ships to a licensed dealer.",
      tags: ["railed"],
      p: { style: "steel", size: "full" },
    },
  ],
  { category: "action.part", requires: [] }
);

const barrels: Product[] = tag(
  [
    {
      id: "hf-bb-std",
      brand: "Factory",
      name: "Service barrel, 9 mm",
      price: 190,
      blurb:
        "Nitrided 9 mm barrel that ends just inside the slide. Its length follows the slide: 4.4 inches on the service slide, 5 inch class on the long one.",
      p: { threaded: false, lengthIn: 4.4 },
    },
    {
      id: "hf-bb-thr",
      regulatory: ["barrel.threaded"],
      brand: "Factory",
      name: "Threaded barrel, 1/2x28",
      price: 260,
      blurb:
        "Titanium-nitride barrel that runs past the slide with 1/2x28 threads for a compensator or suppressor. Ships with a knurled thread protector.",
      tags: ["threaded"],
      p: { threaded: true, lengthIn: 4.4 },
    },
  ],
  { category: "barrel", requires: [] }
);

const muzzles: Product[] = [
  ...tag(
    [
      {
        id: "hf-mz-comp",
        brand: "Parker Mountain Machine",
        name: "Two-port compensator, 1/2x28",
        price: 120,
        blurb:
          "Round 9 mm comp for a 1/2x28 barrel. Two top ports vent gas upward to keep the muzzle flat between shots.",
        p: { style: "comp" },
      },
    ],
    { category: "muzzle.device", requires: ["thread.1/2x28"] }
  ),
  ...tag(
    [
      {
        id: "hf-mz-omega",
        brand: "SilencerCo",
        name: "Omega 9K",
        price: 650,
        blurb:
          "Short, light 9 mm suppressor that keeps a service pistol holsterable-ish. Mounts through a booster piston on a pistol.",
        tags: ["nfa"],
        p: { style: "omega" },
      },
      {
        id: "hf-mz-obsidian",
        brand: "Rugged Suppressors",
        name: "Obsidian 9",
        price: 750,
        blurb:
          "Modular 9 mm suppressor shown in its full length for the quietest setting. Mounts through a booster piston on a pistol.",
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

const hammers: Product[] = tag(
  [
    {
      id: "hf-hm-spur",
      brand: "Factory",
      name: "Rounded service hammer",
      price: 55,
      blurb:
        "Full spur with a serrated top: easy to thumb-cock for a single-action first shot.",
      p: { style: "spur" },
    },
    {
      id: "hf-hm-skel",
      brand: "Factory",
      name: "Skeletonised competition hammer",
      price: 85,
      blurb:
        "Lightened with a hole through the spur and a slot in the body, so it falls faster and shortens lock time.",
      p: { style: "skeleton" },
    },
    {
      id: "hf-hm-bob",
      brand: "Factory",
      name: "Bobbed snag-free hammer",
      price: 55,
      blurb:
        "Spur ground off so it cannot catch on clothing on the draw. Best with a decocker and double-action carry.",
      p: { style: "bobbed" },
    },
  ],
  { category: "action.part", requires: [] }
);

const triggers: Product[] = tag(
  [
    {
      id: "hf-tr-da",
      brand: "Factory",
      name: "Curved double-action trigger",
      price: 45,
      blurb:
        "The service trigger: a long curved blade sitting forward in the guard for the long first double-action pull.",
      p: { style: "da" },
    },
    {
      id: "hf-tr-flat",
      brand: "Factory",
      name: "Flat-faced competition trigger",
      price: 110,
      blurb:
        "Straight aluminium blade with an overtravel stop screw, so the finger lands at the same height for every shot.",
      p: { style: "flat" },
    },
    {
      id: "hf-tr-srt",
      brand: "Factory",
      name: "Short-reset trigger kit",
      price: 90,
      blurb:
        "Polished blade with a slightly shorter reach and a trigger bar that resets in about half the usual travel.",
      p: { style: "srt" },
    },
  ],
  { category: "trigger", requires: [] }
);

const controlOptions: Product[] = tag(
  [
    {
      id: "hf-ct-decock",
      brand: "Factory",
      name: "Decocking lever",
      price: 40,
      blurb:
        "Frame-mounted lever that lowers the cocked hammer safely, so the pistol carries in double action with no manual safety.",
      p: { style: "decocker" },
    },
    {
      id: "hf-ct-ambi",
      brand: "Factory",
      name: "Ambidextrous manual safety",
      price: 70,
      blurb:
        "Thumb safety with a shelf on both sides: carry cocked and locked, and sweep it down with either hand.",
      tags: ["ambi"],
      p: { style: "ambi" },
    },
    {
      id: "hf-ct-slim",
      brand: "Factory",
      name: "Low-profile control set",
      price: 60,
      blurb:
        "Short decocker paddle and a slim slide stop without the extended pad, for a smoother draw from a tight holster.",
      tags: ["slim"],
      p: { style: "slim" },
    },
  ],
  { category: "action.part", requires: [] }
);

const grips: Product[] = tag(
  [
    {
      id: "hf-gr-poly",
      brand: "Factory",
      name: "Polymer service grip panels",
      price: 30,
      blurb:
        "Moulded panels with a fine stippled field: durable, cheap and comfortable in any weather.",
      p: { style: "polymer" },
    },
    {
      id: "hf-gr-g10",
      brand: "VZ Grips",
      name: "G10 grips, aggressive texture",
      price: 90,
      blurb:
        "Machined G10 with deep herringbone milling that locks into a sweaty hand.",
      p: { style: "g10" },
    },
    {
      id: "hf-gr-walnut",
      brand: "Factory",
      name: "Checkered walnut grip panels",
      price: 85,
      blurb:
        "Oiled walnut with a hand-feel checkered field inside a smooth border.",
      p: { style: "walnut" },
    },
    {
      id: "hf-gr-alu",
      brand: "LOK Grips",
      name: "Thin aluminium grips",
      price: 110,
      blurb:
        "Slim machined aluminium panels with angled grooves: they take a few millimetres off a fat double-stack grip.",
      p: { style: "alu" },
    },
    {
      id: "hf-gr-wrap",
      brand: "Hogue",
      name: "Rubber grip with finger grooves",
      price: 30,
      blurb:
        "One-piece wrap-around rubber sleeve with finger grooves on the front strap; it soaks up recoil.",
      p: { style: "wrap" },
    },
  ],
  { category: "grip.rear", requires: [] }
);

const magazines: Product[] = [
  ...tag(
    [
      {
        id: "hf-mag-10",
        brand: "Factory",
        name: "10-round 9 mm magazine",
        price: 40,
        blurb:
          "Full-size body limited to ten rounds, with a flat steel floorplate flush with the grip. For states that cap capacity.",
        p: { rounds: 10 },
      },
    ],
    { category: "magazine", requires: [] }
  ),
  ...tag(
    [
      {
        id: "hf-mag-15",
        brand: "Mec-Gar",
        name: "15-round 9 mm magazine",
        price: 40,
        blurb: "Blued steel double-stack tube with a flush polymer base pad.",
        regulatory: ["magazine.over-10"],
        p: { rounds: 15 },
      },
      {
        id: "hf-mag-17",
        brand: "Factory",
        name: "17-round 9 mm magazine",
        price: 45,
        blurb:
          "The standard service magazine: slightly deeper base pad with a lip you can strip it out by.",
        regulatory: ["magazine.over-10", "magazine.over-15"],
        p: { rounds: 17 },
      },
      {
        id: "hf-mag-20",
        brand: "Mec-Gar",
        name: "20-round extended 9 mm magazine",
        price: 50,
        blurb:
          "Longer tube with a tall extended base pad that stands well below the grip.",
        regulatory: ["magazine.over-10", "magazine.over-15"],
        p: { rounds: 20 },
      },
    ],
    { category: "magazine", requires: [] }
  ),
];

const magwells: Product[] = tag(
  [
    {
      id: "hf-mw-slim",
      brand: "Factory",
      name: "Slim flared magwell",
      price: 70,
      blurb:
        "Low-profile funnel round the bottom of the grip: faster reloads without much extra bulk.",
      p: { style: "slim" },
    },
    {
      id: "hf-mw-comp",
      brand: "Factory",
      name: "Competition magwell",
      price: 130,
      blurb:
        "Big red anodised funnel for the fastest reloads; a range part, not a carry part.",
      p: { style: "comp" },
    },
  ],
  { category: "other", requires: [] }
);

const sights: Product[] = tag(
  [
    {
      id: "hf-ps-3dot",
      brand: "Factory",
      name: "Three-dot sights",
      price: 50,
      blurb: "Steel blade and notch with three white dots to line up.",
      p: { style: "3dot" },
    },
    {
      id: "hf-ps-night",
      brand: "Trijicon",
      name: "HD XR night sights",
      price: 150,
      blurb:
        "Tritium lamps for the dark and a big painted ring round the front lamp that the eye finds first in daylight.",
      p: { style: "night" },
    },
    {
      id: "hf-ps-fiber",
      brand: "Dawson Precision",
      name: "Fibre-optic front, adjustable rear",
      price: 140,
      blurb:
        "Red light-pipe front for a fast pickup, with a target rear you can click for windage and elevation.",
      p: { style: "fiber" },
    },
    {
      id: "hf-ps-supp",
      brand: "Trijicon",
      name: "Suppressor-height night sights",
      price: 150,
      blurb:
        "Tall tritium sights that stay visible over a suppressor or through a red dot's window.",
      tags: ["tall"],
      p: { style: "supp" },
    },
  ],
  { category: "sight.iron", requires: ["dovetail"] }
);

const guideRods: Product[] = tag(
  [
    {
      id: "hf-gr-rod-poly",
      brand: "Factory",
      name: "Standard polymer guide rod",
      price: 15,
      blurb: "Light polymer rod the recoil spring rides on, as shipped.",
      p: { style: "poly" },
    },
    {
      id: "hf-gr-rod-ss",
      brand: "Factory",
      name: "Stainless full-length guide rod",
      price: 45,
      blurb:
        "Machined stainless rod that runs out through the nose; a little extra weight up front.",
      p: { style: "stainless" },
    },
    {
      id: "hf-gr-rod-tung",
      brand: "Armory Craft",
      name: "Tungsten guide rod",
      price: 120,
      blurb:
        "Thick, very dense rod: the extra weight under the muzzle visibly calms the dot during recoil.",
      p: { style: "tungsten" },
    },
  ],
  { category: "spring", requires: [] }
);

const CORE = "Core parts";
const CONTROLS = "Trigger & controls";
const GRIP = "Grip & magazine";
const SIGHTS = "Optics & sights";
const ACC_SECTION = "Accessories";

const slots: SlotDef[] = [
  {
    id: "slide",
    label: "Slide",
    section: CORE,
    options: slides,
    defaultId: "hf-sl-std",
    optional: false,
  },
  {
    id: "frame",
    label: "Frame",
    section: CORE,
    options: frames,
    defaultId: "hf-fr-alloy",
    optional: false,
    hint: "The serialised part: it carries the grip, the lockwork and, on railed frames, a light.",
  },
  {
    id: "barrel",
    label: "Barrel",
    section: CORE,
    options: barrels,
    defaultId: "hf-bb-std",
    optional: false,
    hint: "Its length follows the slide.",
  },
  {
    id: "muzzle",
    offers: ["thread.1/2x28"],
    label: "Muzzle device",
    section: CORE,
    options: muzzles,
    defaultId: null,
    optional: true,
    hint: "Screws onto the threaded barrel.",
  },
  {
    id: "guideRod",
    label: "Guide rod",
    section: CORE,
    options: guideRods,
    defaultId: "hf-gr-rod-poly",
    optional: false,
  },
  {
    id: "hammer",
    label: "Hammer",
    section: CONTROLS,
    options: hammers,
    defaultId: "hf-hm-spur",
    optional: false,
  },
  {
    id: "trigger",
    label: "Trigger",
    section: CONTROLS,
    options: triggers,
    defaultId: "hf-tr-da",
    optional: false,
  },
  {
    id: "controls",
    label: "Decocker / safety",
    section: CONTROLS,
    options: controlOptions,
    defaultId: "hf-ct-decock",
    optional: false,
    hint: "The lever behind the slide stop: a decocker, or a manual safety.",
  },
  {
    id: "grips",
    label: "Grips",
    section: GRIP,
    options: grips,
    defaultId: "hf-gr-poly",
    optional: false,
    hint: "Polymer, G10 and rubber take their colour from Finish; walnut and aluminium are what they are.",
  },
  {
    id: "magazine",
    label: "Magazine",
    section: GRIP,
    options: magazines,
    defaultId: "hf-mag-17",
    optional: true,
  },
  {
    id: "magwell",
    label: "Magwell",
    section: GRIP,
    options: magwells,
    defaultId: null,
    optional: true,
  },
  {
    id: "sights",
    offers: ["dovetail"],
    label: "Iron sights",
    section: SIGHTS,
    options: sights,
    defaultId: "hf-ps-3dot",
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
    hint: "Needs a railed frame.",
  },
];

const bySlot: Record<string, Record<string, Product>> = {};
for (const s of slots) {
  bySlot[s.id] = {};
  for (const o of s.options) bySlot[s.id][o.id] = o;
}

function pick(build: Build, slotId: string): Product | undefined {
  const id = build.picks[slotId];
  if (!id) return undefined;
  // options added after this index was built (catalog/topOptics.ts) are looked up in their slot
  return (
    bySlot[slotId]?.[id] ??
    slots.find((s) => s.id === slotId)?.options.find((o) => o.id === id)
  );
}

/* ------------------------------------------------------------------ */
/* fit rules                                                           */
/* ------------------------------------------------------------------ */

const opticReady = (b: Build) =>
  !!pick(b, "slide")?.tags?.includes("optic-ready");
const railed = (b: Build) => !!pick(b, "frame")?.tags?.includes("railed");
const threaded = (b: Build) => !!pick(b, "barrel")?.p?.threaded;
const wrapped = (b: Build) => pick(b, "grips")?.p?.style === "wrap";

function blocked(
  build: Build,
  slotId: string,
  product: Product
): string | null {
  if (slotId === "optic" && !opticReady(build))
    return "Needs the optics-ready slide";
  if (slotId === "light" && !railed(build)) return "Needs a railed frame";
  if (slotId === "muzzle" && !threaded(build))
    return "Needs the threaded barrel";
  if (slotId === "magwell" && wrapped(build))
    return "The wrap-around grip covers the frame bottom it clamps to";
  if (
    slotId === "grips" &&
    product.p?.style === "wrap" &&
    pick(build, "magwell")
  )
    return "Remove the magwell first: the wrap-around grip covers its mount";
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
      `${light.name} removed: the compact frame has no rail to mount it on.`
    );
  }
  const muzzle = pick(next, "muzzle");
  if (muzzle && !threaded(next)) {
    picks.muzzle = null;
    changes.push(`${muzzle.name} removed: the service barrel has no threads.`);
  }
  const well = pick(next, "magwell");
  if (well && wrapped(next)) {
    picks.magwell = null;
    changes.push(
      `${well.name} removed: the wrap-around grip covers the bottom of the frame.`
    );
  }
  return { build: next, changes };
}

/* ------------------------------------------------------------------ */
/* assembly                                                            */
/* ------------------------------------------------------------------ */

const SLIDE = "Slide assembly";
const BARREL = "Barrel & recoil";
const FRAME = "Frame & controls";
const FCG = "Lockwork";
const GRIPS = "Grip & magazine";
const ACC = "Accessories";

const H = g.HF;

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
const drop = (mm: number, dx = 0, dy = 0, dz = 0): Vec3 => [
  g.GRIP_AXIS[0] * mm + dx,
  g.GRIP_AXIS[1] * mm + dy,
  dz,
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
  const ctrl = pick(build, "controls") ?? controlOptions[0];
  const rod = pick(build, "guideRod") ?? guideRods[0];
  const mag = pick(build, "magazine");
  const slideStyle = slide.p?.style as g.SlideStyle;
  const long = slideStyle === "long";
  const frameStyle = frame.p?.style as g.FrameStyle;
  const F = g.FRAME_SPEC[frameStyle];
  const end = F.gripEnd;
  const isThreaded = !!barrel.p?.threaded;
  const muzzle = isThreaded ? pick(build, "muzzle") : undefined;
  const optic = slideStyle === "optic" ? pick(build, "optic") : undefined;
  const light = F.railed ? pick(build, "light") : undefined;
  const gs = grip.p?.style as g.GripStyle;
  const magwell = gs === "wrap" ? undefined : pick(build, "magwell");
  const ctrlStyle = ctrl.p?.style as g.ControlStyle;
  const L = g.slideLen(long);

  /* slide assembly */
  const S: Vec3 = [30, 62, 0];
  const up = (dx: number, dy: number, dz = 0): Vec3 => [
    S[0] + dx,
    S[1] + dy,
    S[2] + dz,
  ];
  add(
    "slide",
    "Slide",
    SLIDE,
    "Rides on the frame rails and cycles with every shot: it extracts the empty case, re-cocks the hammer and strips the next round from the magazine.",
    memo(`hammer/slide/${slideStyle}`, () => g.slide(slideStyle)),
    S,
    fromSlot("slide", slide)
  );
  add(
    "firing-pin",
    "Firing pin and spring",
    SLIDE,
    "The hammer drives it forward to strike the primer; its spring pulls it back, and a block in the slide holds it until the trigger is pulled.",
    memo("hammer/firingpin", g.firingPin),
    up(-120, 0)
  );
  add(
    "extractor",
    "Extractor",
    SLIDE,
    "Spring-loaded claw on the right of the slide that hooks the case rim and pulls the fired case out of the chamber.",
    memo("hammer/extractor", g.extractor),
    up(-6, 0, 30)
  );
  const sightStyle = irons.p?.style as g.SightStyle;
  add(
    "rear-sight",
    "Rear sight",
    SLIDE,
    `Rear notch of the ${irons.name}, drifted into a dovetail.${sightStyle === "supp" && optic ? " Tall enough to line up through the optic window." : ""}`,
    memo(`hammer/rear/${sightStyle}`, () => g.rearSight(sightStyle)),
    up(-10, 34),
    fromSlot("sights", irons)
  );
  add(
    "front-sight",
    "Front sight",
    SLIDE,
    `Front blade of the ${irons.name}. Centre it in the rear notch, level across the top.`,
    memo(`hammer/front/${sightStyle}/${long}`, () =>
      g.frontSight(sightStyle, long)
    ),
    up(10, 34),
    fromSlot("sights", irons)
  );
  if (optic) {
    const m = accessory(optic.p?.model as string);
    add("optic", "Optic", ACC, optic.blurb, m.geo, up(0, 60), {
      ...fromSlot("optic", optic),
      at: [(H.DECK_X0 + H.DECK_X1) / 2, H.DECK_Y, 0],
      emitters: m.emitters,
    });
  } else if (slideStyle === "optic") {
    add(
      "optic-cover",
      "Optic cover plate",
      SLIDE,
      "Fills the optic cut when no red dot is mounted. Two screws and it comes off.",
      memo("hammer/opticcover", g.opticCoverPlate),
      up(0, 34)
    );
  }

  /* barrel and recoil */
  add(
    "barrel",
    "Barrel",
    BARREL,
    `${long ? "5 inch class" : "4.4 inch"} 9 mm barrel${isThreaded ? " threaded 1/2x28 past the slide" : ""}. Its squared chamber block locks into the ejection port; the cam lug underneath drops the breech to unlock.`,
    memo(`hammer/barrel/${long}/${isThreaded}/${!muzzle}`, () =>
      g.barrel(long, isThreaded, !muzzle, isThreaded ? "gold" : "steel")
    ),
    [50, 28, 0],
    fromSlot("barrel", barrel)
  );
  add(
    "recoil-spring",
    "Recoil spring",
    BARREL,
    "Slows the slide on the way back and drives it forward again to chamber the next round.",
    memo(`hammer/spring/${long}`, () => g.recoilSpring(long)),
    [56, 0, 0]
  );
  const rodStyle = rod.p?.style as g.GuideRodStyle;
  add(
    "guide-rod",
    "Guide rod",
    BARREL,
    `${rod.name}: keeps the recoil spring straight; its head seats against the barrel's lug.`,
    memo(`hammer/guiderod/${rodStyle}/${long}`, () =>
      g.guideRod(rodStyle, long)
    ),
    [72, 12, 0],
    fromSlot("guideRod", rod)
  );
  if (muzzle) {
    const style = muzzle.p?.style as g.HfMuzzle;
    add(
      "muzzle",
      "Muzzle device",
      BARREL,
      muzzle.blurb,
      memo(`hammer/muzzle/${style}/${long}`, () => g.muzzleDevice(style, long)),
      [110, 28, 0],
      fromSlot("muzzle", muzzle)
    );
  }

  /* frame and controls */
  add(
    "frame",
    "Frame",
    FRAME,
    `${frameStyle === "steel" ? "Steel" : "Aluminium"} frame: the serialised part, and legally the firearm. It carries the grip, the trigger guard and the lockwork${F.railed ? ", and a Picatinny rail under the dust cover" : ""}.`,
    memo(`hammer/frame/${frameStyle}`, () => g.frame(frameStyle)),
    [0, 0, 0],
    fromSlot("frame", frame)
  );
  add(
    "locking-insert",
    "Locking insert",
    FRAME,
    "Hardened steel block in the frame. The barrel's cam lug rides on it to unlock, and the slide stop and takedown pins pass through it.",
    memo("hammer/insert", g.lockingInsert),
    [0, 14, 0]
  );
  const slim = ctrlStyle === "slim";
  add(
    "slide-stop",
    "Slide stop",
    FRAME,
    `Holds the slide open after the last round; press it down to send the slide home.${slim ? " Low-profile version without the extended pad." : ""}`,
    memo(`hammer/slidestop/${slim}`, () => g.slideStop(slim)),
    [-4, 0, -40],
    fromSlot("controls", ctrl)
  );
  add(
    "takedown",
    "Takedown lever",
    FRAME,
    "Lock the slide back, turn this lever down, and the slide and barrel come forward off the frame. No tools, no trigger pull.",
    memo("hammer/takedown", g.takedownLever),
    [12, 0, -40]
  );
  add(
    "controls",
    ctrlStyle === "ambi" ? "Manual safety" : "Decocking lever",
    FRAME,
    ctrlStyle === "ambi"
      ? "Ambidextrous thumb safety. Pushed up it blocks the hammer and trigger, so the pistol can be carried cocked and locked."
      : "Press it down and the hammer drops safely onto a blocked firing pin; the next shot is a long double-action pull.",
    memo(`hammer/controls/${ctrlStyle}`, () => g.controls(ctrlStyle)),
    [-10, 8, -42],
    fromSlot("controls", ctrl)
  );
  add(
    "mag-catch",
    "Magazine catch",
    FRAME,
    "Checkered button behind the trigger guard. Press it to drop the magazine.",
    memo("hammer/magcatch", g.magCatch),
    [0, -4, -56]
  );

  /* lockwork */
  const hamStyle = ham.p?.style as g.HammerStyle;
  add(
    "hammer",
    "Hammer",
    FCG,
    `${hamStyle === "skeleton" ? "Skeletonised hammer" : hamStyle === "bobbed" ? "Bobbed hammer" : "Rounded spur hammer"}, shown cocked. A double-action pull cocks and drops it in one stroke; after the first shot the slide leaves it cocked for light single-action shots.`,
    memo(`hammer/hammer/${hamStyle}`, () => g.hammer(hamStyle)),
    [-40, 32, 0],
    fromSlot("hammer", ham)
  );
  add(
    "strut",
    "Hammer strut and mainspring",
    FCG,
    "The mainspring in the backstrap pushes up through this strut to drive the hammer forward.",
    memo("hammer/strut", g.hammerStrut),
    [-48, -14, 0]
  );
  add(
    "sear",
    "Sear",
    FCG,
    "Holds the hammer at full cock until the trigger bar trips it.",
    memo("hammer/sear", g.sear),
    [-46, 2, 0]
  );
  const trigStyle = trig.p?.style as g.TriggerStyle;
  add(
    "trigger",
    "Trigger",
    FCG,
    trigStyle === "flat"
      ? "Flat-faced blade on a pivot pin; the overtravel screw stops it the moment the hammer falls."
      : "Pivoting double-action trigger: a long first pull both cocks and releases the hammer, the following shots are short and light.",
    memo(`hammer/trigger/${trigStyle}`, () => g.trigger(trigStyle)),
    [0, -46, 0],
    fromSlot("trigger", trig)
  );
  add(
    "trigger-bar",
    "Trigger bar",
    FCG,
    "Steel link on the right of the frame that carries the trigger's pull back to the hammer and sear.",
    memo("hammer/triggerbar", g.triggerBar),
    [0, 18, 32]
  );

  /* grips and magazine */
  if (gs === "wrap") {
    add(
      "grip-wrap",
      "Wrap-around grip",
      GRIPS,
      grip.blurb,
      memo(`hammer/grip/wrap/${end}`, () => g.gripPanel("wrap", "right", end)),
      drop(0, 0, -6, -34),
      fromSlot("grips", grip)
    );
  } else {
    add(
      "grip-left",
      "Left grip panel",
      GRIPS,
      grip.blurb,
      memo(`hammer/grip/${gs}/left/${end}`, () => g.gripPanel(gs, "left", end)),
      [0, -6, -38],
      fromSlot("grips", grip)
    );
    add(
      "grip-right",
      "Right grip panel",
      GRIPS,
      grip.blurb,
      memo(`hammer/grip/${gs}/right/${end}`, () =>
        g.gripPanel(gs, "right", end)
      ),
      [0, -6, 38],
      fromSlot("grips", grip)
    );
  }
  add(
    "grip-screw-left",
    "Grip screw (left)",
    GRIPS,
    "One screw per side holds each panel to a bushing threaded into the frame.",
    memo(`hammer/screw/${gs}/left/${end}`, () =>
      g.gripScrew3d(gs, "left", end)
    ),
    [0, -6, gs === "wrap" ? -58 : -60]
  );
  add(
    "grip-screw-right",
    "Grip screw (right)",
    GRIPS,
    "One screw per side holds each panel to a bushing threaded into the frame.",
    memo(`hammer/screw/${gs}/right/${end}`, () =>
      g.gripScrew3d(gs, "right", end)
    ),
    [0, -6, gs === "wrap" ? 36 : 60]
  );
  if (mag) {
    const rounds = mag.p?.rounds as number;
    add(
      "magazine",
      "Magazine",
      GRIPS,
      `Double-stack 9 mm magazine, ${rounds} rounds: the column of cartridges staggers side to side, then necks to a single feed at the lips.`,
      memo(`hammer/mag/${rounds}`, () => g.magazine(rounds)),
      drop(140),
      fromSlot("magazine", mag)
    );
    add(
      "mag-pad",
      rounds === 10 ? "Magazine floorplate" : "Magazine base pad",
      GRIPS,
      rounds === 10
        ? "Flat steel floorplate, flush with the grip."
        : rounds === 20
          ? "Tall extension pad: it holds the extra rounds and gives the palm something to seat the magazine with."
          : "Polymer base pad. It slides off the tube to strip the spring and follower for cleaning.",
      memo(`hammer/magpad/${rounds}`, () => g.magBasePad(rounds)),
      drop(176),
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
      memo(`hammer/magwell/${style}/${end}`, () => g.magwell(style, end)),
      drop(36, -64),
      fromSlot("magwell", magwell)
    );
  }

  /* weapon light */
  if (light) {
    const m = accessory(light.p?.model as string);
    const [rear] = extentX(m.geo);
    // tuck the switches against the trigger guard, as far as the rail allows
    const want = H.GUARD_FRONT + 2.5 - rear;
    const lo = H.RAIL_X0 - m.span[0];
    const hi = F.railX1 - m.span[1];
    const x = lo > hi ? (lo + hi) / 2 : Math.max(lo, Math.min(hi, want));
    add("light", "Weapon light", ACC, light.blurb, m.geo, [40, -64, 0], {
      ...fromSlot("light", light),
      at: [x, H.RAIL_Y, 0],
      roll: 180,
      emitters: m.emitters,
    });
  }

  /* anchors */
  const at = (s: number, d: number, z = 0): Vec3 => {
    const [x, y] = g.gripPt(s, d);
    return [x, y, z];
  };
  const muzzleX = isThreaded ? g.threadEnd(long) : g.muzzleX(long);
  const magEnd = mag ? g.magBottom(mag.p?.rounds as number) : end;
  const anchors: Record<string, Vec3> = {
    slide: [140, H.SLIDE_TOP + 3, 0],
    frame: [Math.min(F.front, 160) - 10, -24, 13.5],
    barrel: [96, 15, 4],
    muzzle: [
      muzzle
        ? g.muzzleEnd(muzzle.p?.style as g.HfMuzzle, long) + 3
        : muzzleX + 3,
      0,
      0,
    ],
    guideRod: [L + 4, H.SPRING_Y, 0],
    hammer: [-20, -2, 0],
    trigger: [100, -50, 5],
    controls: [40, -25, -17],
    grips: at(end * 0.45, 26, 17),
    magazine: at(Math.max(magEnd, end) + 6, 22),
    magwell: at(end + (magwell ? 16 : 6), 50),
    sights: [9, H.SLIDE_TOP + 9, 0],
    optic: optic ? [39, 36, 0] : [39, H.SLIDE_TOP + 2, 0],
    light: [150, light ? -64 : -40, 0],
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
  if (mag && (mag.p?.rounds as number) > 10) {
    notes.push({
      level: "info",
      text: `This ${mag.p?.rounds}-round magazine is over the 10-round limit some states set${(mag.p?.rounds as number) > 15 ? ", and over the 15-round limit in others" : ""}. The 10-round magazine fits the same pistol.`,
    });
  }
  if (optic && sightStyle !== "supp") {
    notes.push({
      level: "info",
      text: "These sights sit below the optic window. Pick the suppressor-height set if you want backup irons you can see through the dot.",
    });
  }
  if (frameStyle === "compact" && mag) {
    notes.push({
      level: "info",
      text: "Full-size magazines stand a little below the compact grip; that is normal, and gives the little finger somewhere to go.",
    });
  }
  if (magwell && mag?.p?.rounds === 10) {
    notes.push({
      level: "info",
      text: "The flush floorplate sits up inside the magwell; a base pad makes it easier to seat with the palm.",
    });
  }

  return { parts, notes, anchors };
}

export const HAMMER: PlatformDef = {
  id: "hammer",
  name: "Hammer-fired service pistol",
  short: "DA/SA",
  blurb:
    "Full-size metal-framed 9 mm service pistol: exposed hammer, decocker, double-action first shot, double-stack magazine and a railed dust cover.",
  slots,
  finishZones: [
    {
      id: "slide",
      label: "Slide",
      options: [
        "nitride",
        "black",
        "blued",
        "matteblue",
        "stainless",
        "nickel",
        "bronze",
        "tungsten",
      ],
      defaultId: "nitride",
    },
    {
      // "metal" rather than "frame": the frame zone renders as matte polymer,
      // and this frame is aluminium or steel
      id: "metal",
      label: "Frame",
      options: [
        "black",
        "matteblue",
        "nitride",
        "blued",
        "stainless",
        "nickel",
        "bronze",
        "tungsten",
      ],
      defaultId: "black",
    },
    {
      id: "grips",
      label: "Grips (polymer, G10, rubber)",
      options: ["g10", "rubber", "fde", "odg", "wolf", "ivory"],
      defaultId: "g10",
    },
  ],
  groups: [SLIDE, BARREL, FRAME, FCG, GRIPS, ACC],
  base: {
    label: "Small parts and springs",
    detail:
      "Firing pin block and spring, extractor spring, trigger return spring, sear spring, pins, grip bushings and the magazine follower and spring",
    price: 160,
  },
  blocked,
  reconcile,
  assemble,
};
