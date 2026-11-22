import { accessory } from "../geometry/accessories";
import { memo, type PartGeo, type Vec3 } from "../geometry/kit";
import * as rv from "../geometry/revolver";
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

const barrels: Product[] = tag(
  [
    {
      id: "rv-bbl-3",
      brand: "Smith & Wesson",
      name: "686 3-inch full-lug barrel",
      price: 190,
      blurb:
        "Carry length: still a full underlug for weight up front, but it clears a belt holster and a jacket.",
      p: { inches: 3, rib: false },
    },
    {
      id: "rv-bbl-4",
      brand: "Smith & Wesson",
      name: "686 4-inch full-lug barrel",
      price: 190,
      blurb:
        "The service-revolver length: balanced, quick to point and long enough to tame Magnum loads.",
      p: { inches: 4, rib: false },
    },
    {
      id: "rv-bbl-6",
      brand: "Smith & Wesson",
      name: "6-inch full-lug barrel with ventilated rib",
      price: 240,
      blurb:
        "Target and hunting length. The windowed rib along the top keeps heat shimmer out of the sight picture.",
      p: { inches: 6, rib: true },
    },
  ],
  { category: "barrel", requires: ["sw.kl-frame"] }
);

const cylinders: Product[] = tag(
  [
    {
      id: "rv-cyl-6f",
      brand: "Smith & Wesson",
      name: "Six-shot fluted cylinder",
      price: 260,
      blurb:
        "The classic: six chambers with flutes cut between them to take weight out of the part that has to spin.",
      p: { shots: 6, fluted: true },
    },
    {
      id: "rv-cyl-7f",
      brand: "Smith & Wesson",
      name: "686 Plus seven-shot fluted cylinder",
      price: 290,
      blurb:
        "Squeezes a seventh chamber into the same diameter by moving the chambers outward.",
      p: { shots: 7, fluted: true },
    },
    {
      id: "rv-cyl-6u",
      brand: "Smith & Wesson",
      name: "Six-shot unfluted cylinder",
      price: 280,
      blurb:
        "Smooth-sided cylinder: a little more weight to soak up recoil and a slab-sided, old-school look.",
      p: { shots: 6, fluted: false },
    },
  ],
  { category: "action.part", requires: ["sw.kl-frame"] }
);

/** Finishes each grip is actually made in, in the `grips` zone. */
const WOOD = ["walnut", "rosewood", "darkwalnut"];

const grips: Product[] = tag(
  [
    {
      id: "rv-grip-target",
      brand: "Altamont",
      name: "Target finger-groove wood grips",
      price: 110,
      blurb:
        "Full hardwood target stocks that fill the gap behind the trigger guard and flare at the butt.",
      p: { style: "target", finishes: WOOD.join(",") },
    },
    {
      id: "rv-grip-mono",
      brand: "Hogue",
      name: "Monogrip rubber finger-groove grip",
      price: 35,
      blurb:
        "One-piece rubber grip that wraps the backstrap, where Magnum recoil lands, with finger grooves up front.",
      p: { style: "monogrip", finishes: "rubber" },
    },
    {
      id: "rv-grip-boot",
      brand: "Pachmayr",
      name: "Compac Professional boot grip",
      price: 35,
      blurb:
        "Short, smooth rubber grip that hides under a shirt and does not print. Room for two fingers.",
      p: { style: "boot", finishes: "rubber" },
    },
    {
      id: "rv-grip-g10",
      brand: "VZ Grips",
      name: "G10 revolver grips",
      price: 130,
      blurb:
        "Machined G10 with an aggressive raised texture that bites into the hand without a glove.",
      p: { style: "g10", finishes: "g10" },
    },
  ],
  { category: "grip.rear", requires: ["sw.kl-frame"] }
);

const sights: Product[] = tag(
  [
    {
      id: "rv-sight-fixed",
      brand: "Ruger",
      name: "Ramp front, fixed rear notch",
      price: 40,
      blurb:
        "Plain serrated ramp and a notch milled into the top strap: nothing to knock out of zero.",
      p: { front: "ramp", rear: "fixed", outline: false },
    },
    {
      id: "rv-sight-red",
      brand: "Smith & Wesson",
      name: "Red-ramp front, white-outline adjustable rear",
      price: 75,
      blurb:
        "The factory target set: a red insert in the front ramp framed by a white outline in the adjustable rear blade.",
      p: { front: "redramp", rear: "adjustable", outline: true },
    },
    {
      id: "rv-sight-fo",
      brand: "Ruger",
      name: "Fibre-optic front, adjustable rear",
      price: 70,
      blurb:
        "A green light pipe in the front blade gathers daylight and glows; the black rear adjusts for windage and elevation.",
      p: { front: "fibre", rear: "adjustable", outline: false },
    },
    {
      id: "rv-sight-trit",
      brand: "XS Sights",
      name: "Big Dot tritium front sight",
      price: 95,
      blurb:
        "Oversized white bead with a tritium lamp in the middle: fast in daylight and visible in the dark.",
      p: { front: "bigdot", rear: "adjustable", outline: false },
    },
  ],
  { category: "sight.iron", requires: ["sw.kl-frame"] }
);

const hammers: Product[] = tag(
  [
    {
      id: "rv-ham-spur",
      brand: "Smith & Wesson",
      name: "Semi-target spur hammer",
      price: 80,
      blurb:
        "Checkered spur you can thumb back for a light single-action shot.",
      p: { style: "spur" },
    },
    {
      id: "rv-ham-bob",
      brand: "Smith & Wesson",
      name: "Bobbed hammer",
      price: 80,
      blurb:
        "Spur removed so nothing snags on a draw from concealment; meant for double-action shooting.",
      p: { style: "bobbed" },
    },
  ],
  { category: "action.part", requires: ["sw.kl-frame"] }
);

const optics = PISTOL_OPTICS;

const CORE = "Core parts";
const SIGHTS = "Optics & sights";
const GRIP = "Grips";

const slots: SlotDef[] = [
  {
    id: "barrel",
    offers: ["sw.kl-frame", "ruger.gp100"],
    label: "Barrel",
    section: CORE,
    options: barrels,
    defaultId: "rv-bbl-4",
    optional: false,
    hint: "Measured from the cylinder face to the muzzle.",
  },
  {
    id: "cylinder",
    offers: ["sw.kl-frame", "ruger.gp100"],
    label: "Cylinder",
    section: CORE,
    options: cylinders,
    defaultId: "rv-cyl-6f",
    optional: false,
  },
  {
    id: "hammer",
    offers: ["sw.kl-frame", "ruger.gp100"],
    label: "Hammer",
    section: CORE,
    options: hammers,
    defaultId: "rv-ham-spur",
    optional: false,
  },
  {
    id: "sights",
    offers: ["sw.kl-frame", "ruger.gp100"],
    label: "Iron sights",
    section: SIGHTS,
    options: sights,
    defaultId: "rv-sight-red",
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
    hint: "Mounts on a short Picatinny rail with an RMR plate that replaces the rear sight.",
  },
  {
    id: "grips",
    offers: ["sw.kl-frame", "ruger.gp100"],
    label: "Grips",
    section: GRIP,
    options: grips,
    defaultId: "rv-grip-mono",
    optional: false,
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

const gripFinishes = (g: Product) => String(g.p?.finishes ?? "").split(",");

/* ------------------------------------------------------------------ */
/* fit rules                                                           */
/* ------------------------------------------------------------------ */

function blocked(
  build: Build,
  slotId: string,
  _product: Product
): string | null {
  if (slotId === "optic" && pick(build, "sights")?.p?.rear === "fixed") {
    return "Needs adjustable sights: the rail bolts into the rear sight's screw holes";
  }
  return null;
}

function reconcile(build: Build): { build: Build; changes: string[] } {
  const changes: string[] = [];
  const picks = { ...build.picks };
  const finishes = { ...build.finishes };
  const next = { ...build, picks, finishes };
  const optic = pick(next, "optic");
  if (optic && pick(next, "sights")?.p?.rear === "fixed") {
    picks.optic = null;
    changes.push(
      `${optic.name} removed: a fixed-sight top strap has no screw holes for the rail.`
    );
  }
  const g = pick(next, "grips") ?? grips[1];
  const allowed = gripFinishes(g);
  if (finishes.grips && !allowed.includes(finishes.grips)) {
    finishes.grips = allowed[0];
    changes.push(`Grip finish changed to suit the ${g.name}.`);
  } else if (!finishes.grips && !allowed.includes("rubber")) {
    finishes.grips = allowed[0];
  }
  return { build: next, changes };
}

/* ------------------------------------------------------------------ */
/* assembly                                                            */
/* ------------------------------------------------------------------ */

const FRAME = "Frame";
const CYL = "Cylinder & crane";
const BARREL = "Barrel & sights";
const LOCK = "Lockwork";
const STOCKS = "Grips";
const AMMO = "Ammunition";
const ACC = "Accessories";

const R = rv.REV;
/** Where the cylinder assembly lands when it swings out in the exploded view. */
const SWING: Vec3 = [40, -95, -55];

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
  const swing = (dx: number): Vec3 => [SWING[0] + dx, SWING[1], SWING[2]];

  const barrel = pick(build, "barrel") ?? barrels[1];
  const cyl = pick(build, "cylinder") ?? cylinders[0];
  const ham = pick(build, "hammer") ?? hammers[0];
  const irons = pick(build, "sights") ?? sights[1];
  const g = pick(build, "grips") ?? grips[1];
  const rear = irons.p?.rear as rv.RearStyle;
  const optic = rear === "adjustable" ? pick(build, "optic") : undefined;

  const inches = barrel.p?.inches as number;
  const rib = !!barrel.p?.rib;
  const shots = cyl.p?.shots as number;
  const fluted = !!cyl.p?.fluted;
  const muzzle = rv.muzzleX(inches);

  /* frame */
  add(
    "frame",
    "Frame",
    FRAME,
    "Solid steel frame: the serialised part. The top strap over the cylinder ties the barrel to the recoil shield, which is what makes a solid-frame revolver strong.",
    memo("revolver/frame", rv.frame),
    [0, 0, 0]
  );
  add(
    "side-plate",
    "Side plate",
    FRAME,
    "Cover on the right of the frame. Three screws and it lifts off to show the hammer, trigger and hand.",
    memo("revolver/sideplate", rv.sidePlate),
    [0, 0, 44]
  );
  add(
    "cylinder-release",
    "Cylinder release",
    FRAME,
    "Thumbpiece on the left. Push it forward to unlock the cylinder so it can swing out.",
    memo("revolver/release", rv.cylinderRelease),
    [-22, 0, -34]
  );

  /* cylinder and crane */
  add(
    "cylinder",
    "Cylinder",
    CYL,
    `${shots} chambers bored through, ${fluted ? "with flutes between them to save weight" : "smooth-sided for extra mass"}. It turns one chamber in line with the barrel each time the trigger is pulled.`,
    memo(`revolver/cylinder/${shots}/${fluted}`, () =>
      rv.cylinder(shots, fluted)
    ),
    swing(0),
    fromSlot("cylinder", cyl)
  );
  add(
    "crane",
    "Crane (yoke)",
    CYL,
    "Hinged arm the cylinder spins on. It swings the cylinder out to the left for loading.",
    memo("revolver/crane", rv.crane),
    swing(58)
  );
  add(
    "ejector",
    "Ejector rod and extractor star",
    CYL,
    "Push the rod and the star lifts every case out of the cylinder at once. The ratchet on its back is what the hand turns.",
    memo(`revolver/ejector/${shots}/${inches}`, () =>
      rv.ejector(shots, inches)
    ),
    [SWING[0] + 62, SWING[1] - 36, SWING[2]]
  );
  for (let k = 0; k < shots; k++) {
    add(
      `round-${k + 1}`,
      `Cartridge ${k + 1}`,
      AMMO,
      ".357 Magnum round: rimmed brass case, so it headspaces on the rim against the cylinder face. The cylinder also fires .38 Special.",
      memo(`revolver/round/${shots}/${k}`, () => rv.cartridge(shots, k)),
      swing(-70)
    );
  }

  /* barrel and sights */
  add(
    "barrel",
    "Barrel",
    BARREL,
    `${inches}-inch barrel with a full underlug that shrouds the ejector rod and puts weight at the muzzle.${rib ? " The ventilated rib keeps heat shimmer out of the sight line." : ""}`,
    memo(`revolver/barrel/${inches}/${rib}`, () => rv.barrel(inches, rib)),
    [72, 0, 0],
    fromSlot("barrel", barrel)
  );
  const front = irons.p?.front as rv.FrontStyle;
  add(
    "front-sight",
    "Front sight",
    BARREL,
    `Front blade of the ${irons.name}. Pinned into the barrel so it can be swapped.`,
    memo(`revolver/front/${front}/${rear}/${inches}/${rib}`, () =>
      rv.frontSight(front, rear, inches, rib)
    ),
    [72, 34, 0],
    fromSlot("sights", irons)
  );
  if (optic) {
    add(
      "optic-rail",
      "Optic rail and plate",
      ACC,
      "Short Picatinny rail that bolts into the rear sight's holes in the top strap, with an RMR-pattern plate for a pistol red dot.",
      memo("revolver/rail", rv.opticRail),
      [0, 30, 0],
      fromSlot("optic", optic)
    );
    const m = accessory(optic.p?.model as string);
    add("optic", "Optic", ACC, optic.blurb, m.geo, [0, 66, 0], {
      ...fromSlot("optic", optic),
      at: [(R.RAIL_X0 + R.RAIL_X1) / 2, R.RAIL_TOP + R.PLATE_H, 0],
      emitters: m.emitters,
    });
  } else {
    const outline = !!irons.p?.outline;
    add(
      "rear-sight",
      "Rear sight",
      BARREL,
      rear === "fixed"
        ? "Notch in the top strap. It cannot drift or break, and it cannot be adjusted either."
        : "Adjustable rear blade: one screw moves it up and down, the other side to side.",
      memo(`revolver/rear/${rear}/${outline}`, () =>
        rv.rearSight(rear, outline)
      ),
      [0, 34, 0],
      fromSlot("sights", irons)
    );
  }

  /* lockwork */
  const hs = ham.p?.style as rv.HammerStyle;
  add(
    "hammer",
    "Hammer",
    LOCK,
    hs === "spur"
      ? "Exposed hammer with a checkered spur: cock it with the thumb for a light single-action pull, or let the trigger do it."
      : "Spurless hammer that will not snag a pocket or holster. The trigger cocks and drops it on every shot.",
    memo(`revolver/hammer/${hs}`, () => rv.hammer(hs)),
    [-26, 42, 10],
    fromSlot("hammer", ham)
  );
  add(
    "trigger",
    "Trigger",
    LOCK,
    "Smooth, wide double-action trigger. One long pull turns the cylinder, cocks the hammer and fires.",
    memo("revolver/trigger", rv.trigger),
    [6, -36, 30]
  );
  add(
    "hand",
    "Hand",
    LOCK,
    "Pawl driven up by the trigger. It pushes the ratchet on the extractor star round to the next chamber.",
    memo("revolver/hand", rv.hand),
    [10, 48, 10]
  );
  add(
    "cylinder-stop",
    "Cylinder stop",
    LOCK,
    "Spring bolt that pops up into a notch in the cylinder to hold each chamber exactly in line with the bore.",
    memo("revolver/stop", rv.cylinderStop),
    [-2, -42, 10]
  );
  add(
    "mainspring",
    "Mainspring",
    LOCK,
    "Coil spring on a strut inside the grip frame. It drives the hammer forward and resets the trigger.",
    memo("revolver/mainspring", rv.mainspring),
    [-50, 30, 22]
  );

  /* grips */
  const gs = g.p?.style as rv.GripStyle;
  const off = 62;
  const gripOut: Vec3 = [rv.GRIP_AXIS[0] * off, rv.GRIP_AXIS[1] * off, 0];
  add(
    "grip",
    "Grip",
    STOCKS,
    g.blurb,
    memo(`revolver/grip/${gs}`, () => rv.grip(gs)),
    gripOut,
    fromSlot("grips", g)
  );
  add(
    "grip-screw",
    "Grip screw",
    STOCKS,
    "Single screw through the grip that holds it on the frame's grip peg.",
    memo(`revolver/gripscrew/${gs}`, () => rv.gripScrew(gs)),
    [gripOut[0], gripOut[1], -42]
  );

  /* anchors ---------------------------------------------------------- */
  const [gx, gy] = rv.gripPt(40, 18);
  const anchors: Record<string, Vec3> = {
    barrel: [(R.NOSE_X + muzzle) / 2, -6, 12],
    cylinder: [21, R.CYL_Y, R.CYL_R + 3],
    hammer: [-36, 16, 0],
    sights: [muzzle - 9, rv.sightBase(rib) + 13, 0],
    optic: [(R.RAIL_X0 + R.RAIL_X1) / 2, R.TOP + 14, 0],
    grips: [gx, gy, rv.gripHalf(gs) + 3],
  };

  /* notes ------------------------------------------------------------ */
  notes.push({
    level: "info",
    text: "Handguns transfer through a licensed dealer, and some states only allow models on an approved roster. Check local law before ordering.",
  });
  if (shots === 7) {
    notes.push({
      level: "info",
      text: "A seven-shot cylinder is a frame-fitted part: a gunsmith has to fit and time it to this frame.",
    });
  }

  return { parts, notes, anchors };
}

export const REVOLVER: PlatformDef = {
  id: "revolver",
  name: "Double-action revolver",
  short: "Revolver",
  blurb:
    "Medium-frame .357 Magnum in the pattern of the S&W 686 and Ruger GP100: solid frame, swing-out cylinder, full-lug barrel.",
  slots,
  finishZones: [
    {
      id: "metal",
      label: "Frame, barrel & cylinder",
      options: ["stainless", "blued", "matteblue", "nickel", "black"],
      defaultId: "stainless",
    },
    {
      id: "grips",
      label: "Grips",
      options: ["walnut", "rosewood", "darkwalnut", "rubber", "g10"],
      defaultId: "rubber",
    },
  ],
  groups: [FRAME, CYL, AMMO, BARREL, LOCK, STOCKS, ACC],
  base: {
    label: "Frame and lockwork",
    detail:
      "Frame, side plate, crane, ejector, hammer, trigger, hand, cylinder stop, springs and screws",
    price: 520,
  },
  blocked,
  reconcile,
  assemble,
};
