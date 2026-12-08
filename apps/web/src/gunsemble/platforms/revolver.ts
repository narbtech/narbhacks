import { accessory } from "../geometry/accessories";
import {
  memo,
  movedPart,
  type PartGeo,
  THREE,
  type Vec3,
} from "../geometry/kit";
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

/**
 * Frame classes. Every frame-sized part is drawn for the medium frame and
 * scaled with the frame, so a small frame is visibly smaller all round.
 */
type FrameCls = "small" | "medium" | "large" | "sa";

const frames: Product[] = tag(
  [
    {
      id: "rv-frame-medium",
      brand: "Factory",
      name: "Medium frame (K/L size)",
      price: 0,
      blurb:
        "The service-size double-action frame: six or seven .357 Magnum rounds and a full-size grip.",
      p: { size: "compact", cls: "medium", scale: 1 },
    },
    {
      id: "rv-frame-small",
      brand: "Factory",
      name: "Small frame (J size), exposed hammer",
      price: 0,
      blurb:
        "Pocket-size five-shot frame, about a seventh smaller in every direction than the medium frame.",
      p: { size: "subcompact", cls: "small", scale: 0.86 },
    },
    {
      id: "rv-frame-small-enc",
      brand: "Factory",
      name: "Small frame (J size), enclosed hammer",
      price: 0,
      blurb:
        'The "hammerless" carry frame: a shroud covers the hammer so nothing snags, and it fires double-action only.',
      p: { size: "subcompact", cls: "small", scale: 0.86, enclosed: true },
    },
    {
      id: "rv-frame-large",
      brand: "Factory",
      name: "Large frame (N size)",
      price: 0,
      blurb:
        "Magnum-class frame with a bigger cylinder window and grip frame, built for .44 Magnum-size cartridges or eight .357s.",
      p: { size: "full", cls: "large", scale: 1.12 },
    },
    {
      id: "rv-frame-sa",
      brand: "Factory",
      name: "Single-action frame",
      price: 0,
      blurb:
        "Solid frame in the Colt Single Action Army pattern: the cylinder stays put, loads through a gate on the right and turns on a base pin.",
      p: { size: "full", cls: "sa", scale: 1 },
    },
  ],
  { category: "action.part" }
);

const barrels: Product[] = tag(
  [
    {
      id: "rv-bbl-3",
      brand: "Smith & Wesson",
      name: "686 3-inch full-lug barrel",
      price: 190,
      blurb:
        "Carry length: still a full underlug for weight up front, but it clears a belt holster and a jacket.",
      p: { inches: 3, lengthIn: 3, rib: false, profile: "full" },
    },
    {
      id: "rv-bbl-4",
      brand: "Smith & Wesson",
      name: "686 4-inch full-lug barrel",
      price: 190,
      blurb:
        "The service-revolver length: balanced, quick to point and long enough to tame Magnum loads.",
      p: { inches: 4, lengthIn: 4, rib: false, profile: "full" },
    },
    {
      id: "rv-bbl-6",
      brand: "Smith & Wesson",
      name: "6-inch full-lug barrel with ventilated rib",
      price: 240,
      blurb:
        "Target and hunting length. The windowed rib along the top keeps heat shimmer out of the sight picture.",
      p: { inches: 6, lengthIn: 6, rib: true, profile: "rib" },
    },
    {
      id: "rv-bbl-1875",
      brand: "Factory",
      name: 'Snub barrel with shrouded ejector rod, 1.875"',
      price: 150,
      blurb:
        "Pocket-revolver barrel: barely longer than the cylinder, with a short shroud over the ejector rod.",
      p: { inches: 1.875, lengthIn: 1.875, profile: "half" },
    },
    {
      id: "rv-bbl-25",
      brand: "Factory",
      name: 'Half-lug barrel, 2.5"',
      price: 160,
      blurb:
        "Round barrel with a lug that only shrouds the ejector rod: lighter than a full lug for carry.",
      p: { inches: 2.5, lengthIn: 2.5, profile: "half" },
    },
    {
      id: "rv-bbl-4-taper",
      brand: "Factory",
      name: 'Tapered barrel with exposed ejector rod, 4"',
      price: 170,
      blurb:
        "Classic slim police-revolver barrel. The ejector rod hangs in the open and locks into a small lug.",
      p: { inches: 4, lengthIn: 4, profile: "taper" },
    },
    {
      id: "rv-bbl-5",
      brand: "Factory",
      name: 'Full-lug barrel, 5"',
      price: 200,
      blurb:
        "Between service and target length: a longer sight radius that still rides in a belt holster.",
      p: { inches: 5, lengthIn: 5, profile: "full" },
    },
    {
      id: "rv-bbl-6-slab",
      brand: "Factory",
      name: 'Heavy slab-sided barrel, 6"',
      price: 230,
      blurb:
        "Thick, flat-sided barrel that keeps the muzzle down under heavy Magnum recoil.",
      p: { inches: 6, lengthIn: 6, profile: "slab" },
    },
    {
      id: "rv-bbl-65",
      brand: "Factory",
      name: 'Tapered barrel, 6.5"',
      price: 210,
      blurb:
        "Long, slim hunting barrel with the ejector rod exposed underneath, light for its length.",
      p: { inches: 6.5, lengthIn: 6.5, profile: "taper" },
    },
    {
      id: "rv-bbl-8375",
      brand: "Factory",
      name: 'Full-lug vent-rib barrel, 8.375"',
      price: 280,
      blurb:
        "Hunting and silhouette length, with a ventilated rib the full way to the muzzle.",
      p: { inches: 8.375, lengthIn: 8.375, profile: "rib" },
    },
    {
      id: "rv-bbl-sa-4625",
      brand: "Factory",
      name: 'Single-action barrel, 4.625"',
      price: 180,
      blurb:
        'The "civilian" single-action length: round barrel, ejector housing alongside.',
      p: { inches: 4.625, lengthIn: 4.625, profile: "sa" },
    },
    {
      id: "rv-bbl-sa-55",
      brand: "Factory",
      name: 'Single-action barrel, 5.5"',
      price: 180,
      blurb:
        'The "artillery" single-action length, a balance of carry and reach.',
      p: { inches: 5.5, lengthIn: 5.5, profile: "sa" },
    },
    {
      id: "rv-bbl-sa-75",
      brand: "Factory",
      name: 'Single-action barrel, 7.5"',
      price: 190,
      blurb: 'The long "cavalry" single-action barrel.',
      p: { inches: 7.5, lengthIn: 7.5, profile: "sa" },
    },
  ],
  { category: "barrel", requires: ["sw.kl-frame"] }
);

const DA = "small,medium,large";
const cylinders: Product[] = tag(
  [
    {
      id: "rv-cyl-6f",
      brand: "Smith & Wesson",
      name: "Six-shot fluted cylinder",
      price: 260,
      blurb:
        "The classic: six chambers with flutes cut between them to take weight out of the part that has to spin.",
      p: { shots: 6, rounds: 6, fluted: true, frames: "medium,large" },
    },
    {
      id: "rv-cyl-7f",
      brand: "Smith & Wesson",
      name: "686 Plus seven-shot fluted cylinder",
      price: 290,
      blurb:
        "Squeezes a seventh chamber into the same diameter by moving the chambers outward.",
      p: { shots: 7, rounds: 7, fluted: true, frames: "medium,large" },
    },
    {
      id: "rv-cyl-6u",
      brand: "Smith & Wesson",
      name: "Six-shot unfluted cylinder",
      price: 280,
      blurb:
        "Smooth-sided cylinder: a little more weight to soak up recoil and a slab-sided, old-school look.",
      p: { shots: 6, rounds: 6, fluted: false, frames: "medium,large" },
    },
    {
      id: "rv-cyl-5f",
      brand: "Factory",
      name: "Five-shot fluted cylinder",
      price: 220,
      blurb: "Five chambers: what fits in a small-frame cylinder.",
      p: { shots: 5, rounds: 5, fluted: true, frames: "small" },
    },
    {
      id: "rv-cyl-5u",
      brand: "Factory",
      name: "Five-shot unfluted cylinder",
      price: 230,
      blurb:
        "Smooth five-shot cylinder for a small frame; the extra steel takes a little sting out of recoil.",
      p: { shots: 5, rounds: 5, fluted: false, frames: "small" },
    },
    {
      id: "rv-cyl-8f",
      brand: "Factory",
      name: "Eight-shot fluted cylinder",
      price: 320,
      blurb:
        "Eight .357 chambers bored into a large-frame cylinder, with narrow flutes between them.",
      p: { shots: 8, rounds: 8, fluted: true, frames: "large" },
    },
    {
      id: "rv-cyl-6mc",
      brand: "Factory",
      name: "Six-shot cylinder cut for moon clips",
      price: 290,
      blurb:
        "Rear face recessed for a full moon clip, so all six rounds load and eject together.",
      tags: ["moonclip"],
      p: {
        shots: 6,
        rounds: 6,
        fluted: true,
        moon: true,
        frames: "medium,large",
      },
    },
    {
      id: "rv-cyl-sa-f",
      brand: "Factory",
      name: "Single-action six-shot fluted cylinder",
      price: 240,
      blurb:
        "No extractor star: cases come out one at a time through the loading gate.",
      p: { shots: 6, rounds: 6, fluted: true, sa: true, frames: "sa" },
    },
    {
      id: "rv-cyl-sa-u",
      brand: "Factory",
      name: "Single-action six-shot unfluted cylinder",
      price: 250,
      blurb:
        "Smooth, heavy single-action cylinder in the old black-powder style.",
      p: { shots: 6, rounds: 6, fluted: false, sa: true, frames: "sa" },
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
      p: { style: "target", finishes: WOOD.join(","), frames: DA },
    },
    {
      id: "rv-grip-mono",
      brand: "Hogue",
      name: "Monogrip rubber finger-groove grip",
      price: 35,
      blurb:
        "One-piece rubber grip that wraps the backstrap, where Magnum recoil lands, with finger grooves up front.",
      p: { style: "monogrip", finishes: "rubber", frames: DA },
    },
    {
      id: "rv-grip-boot",
      brand: "Pachmayr",
      name: "Compac Professional boot grip",
      price: 35,
      blurb:
        "Short, smooth rubber grip that hides under a shirt and does not print. Room for two fingers.",
      p: { style: "boot", finishes: "rubber", frames: DA },
    },
    {
      id: "rv-grip-g10",
      brand: "VZ Grips",
      name: "G10 revolver grips",
      price: 130,
      blurb:
        "Machined G10 with an aggressive raised texture that bites into the hand without a glove.",
      p: { style: "g10", finishes: "g10", frames: DA },
    },
    {
      id: "vx-gr-hogue-tamer",
      brand: "Hogue",
      name: "OverMolded Rubber Tamer Conversion Monogrip, round butt",
      price: 40,
      blurb:
        "Finger-groove Monogrip with a soft insert over the backstrap to cushion heavy loads.",
      p: { style: "tamer", finishes: "rubber", frames: DA },
    },
    {
      id: "vx-gr-hogue-sq",
      brand: "Hogue",
      name: "Rubber Monogrip, K/L frame square butt",
      price: 35,
      blurb:
        "Finger-groove rubber grip with a squared-off butt that fills the hand lower down.",
      p: { style: "squarebutt", finishes: "rubber", frames: DA },
    },
    {
      id: "vx-gr-hogue-bantam",
      brand: "Hogue",
      name: "Rubber Bantam Style Grip, K/L frame round butt",
      price: 30,
      blurb:
        "Compact round-butt rubber grip with a single shallow finger groove, between a boot grip and a full Monogrip.",
      p: { style: "bantam", finishes: "rubber", frames: DA },
    },
    {
      id: "vx-gr-ct-lg307",
      brand: "Crimson Trace",
      name: "Lasergrips LG-307, K/L frame square butt",
      price: 270,
      blurb:
        "Square-butt grip with a red laser at the top of the right panel that switches on as you grip it.",
      tags: ["laser"],
      p: { style: "laserSq", finishes: "rubber", frames: DA },
    },
    {
      id: "vx-gr-ct-lg308",
      brand: "Crimson Trace",
      name: "Lasergrips LG-308, K/L frame round butt",
      price: 270,
      blurb:
        "Round-butt laser grip: press the front-strap pad and a red dot lands where the bullet will.",
      tags: ["laser"],
      p: { style: "laserRb", finishes: "rubber", frames: DA },
    },
    {
      id: "rv-grip-combat",
      brand: "Factory",
      name: "Smooth wood combat grips, round butt",
      price: 90,
      blurb:
        "Slim, smooth wooden stocks without finger grooves, so any hand size finds its own hold.",
      p: { style: "combat", finishes: WOOD.join(","), frames: DA },
    },
    {
      id: "rv-grip-service",
      brand: "Factory",
      name: "Smooth wood service stocks, square butt",
      price: 90,
      blurb:
        "Traditional square-butt walnut stocks of the kind police revolvers wore for decades.",
      p: { style: "service", finishes: WOOD.join(","), frames: DA },
    },
    {
      id: "rv-grip-stag",
      brand: "Factory",
      name: "Stag-look polymer grips, round butt",
      price: 80,
      blurb:
        "Pale horn colour with dark bark-like ridges, moulded to look like stag antler.",
      p: { style: "stag", finishes: "ivory", frames: DA },
    },
    {
      id: "rv-grip-sa-walnut",
      brand: "Factory",
      name: "Walnut plow-handle grip panels",
      price: 90,
      blurb:
        "Two-piece wooden panels on the rounded plow-handle grip frame that rolls back in the hand under recoil.",
      p: { style: "plow", finishes: WOOD.join(","), frames: "sa" },
    },
    {
      id: "rv-grip-sa-rubber",
      brand: "Factory",
      name: "Checkered black plow-handle grip panels",
      price: 60,
      blurb: "Hard black panels in the original single-action style.",
      p: { style: "plow", finishes: "rubber", frames: "sa" },
    },
    {
      id: "rv-grip-sa-ivory",
      brand: "Factory",
      name: "Ivory-look plow-handle grip panels",
      price: 90,
      blurb: "Ivory-coloured polymer panels for a dress single-action.",
      p: { style: "plow", finishes: "ivory", frames: "sa" },
    },
    {
      id: "rv-grip-sa-bird",
      brand: "Factory",
      name: "Bird's head grip frame and panels",
      price: 160,
      blurb:
        "Shorter grip frame that curls down into a rounded beak at the butt: easier to carry and conceal.",
      p: { style: "birdshead", finishes: WOOD.join(","), frames: "sa" },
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
    {
      id: "vx-si-xs-fo",
      brand: "XS Sights",
      name: "Fiber Optic Revolver Sights for Smith & Wesson",
      price: 90,
      blurb:
        "Wide front blade with a bright light pipe across its face, quick to pick up against a dark target.",
      p: { front: "xsfo", rear: "adjustable", outline: false },
    },
    {
      id: "vx-si-xs-minimalist",
      brand: "XS Sights",
      name: "Minimalist Tritium Night Sights, K/L frame",
      price: 110,
      blurb:
        "Slim front blade with a small tritium lamp that glows in the dark without covering the target.",
      p: { front: "minimal", rear: "adjustable", outline: false },
    },
    {
      id: "rv-sight-bead",
      brand: "Factory",
      name: "Gold-bead front, adjustable rear",
      price: 60,
      blurb:
        "A brass bead on a post: easy to see against dark game and timber.",
      p: { front: "bead", rear: "adjustable", outline: false },
    },
    {
      id: "rv-sight-patridge",
      brand: "Factory",
      name: "Patridge target front, adjustable rear",
      price: 60,
      blurb:
        "Square-faced target blade that sits crisply in a square rear notch for precise bullseye work.",
      p: { front: "patridge", rear: "adjustable", outline: false },
    },
    {
      id: "rv-sight-sa",
      brand: "Factory",
      name: "Single-action blade front, top-strap groove rear",
      price: 30,
      blurb:
        "Thin half-moon blade at the muzzle and a groove down the top strap, as on the old cavalry revolvers.",
      p: { front: "sablade", rear: "fixed", outline: false },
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
    {
      id: "rv-ham-target",
      brand: "Factory",
      name: "Wide-spur target hammer",
      price: 95,
      blurb:
        "Broad checkered spur that the thumb cannot slip off when cocking for slow, aimed fire.",
      p: { style: "target" },
    },
    {
      id: "rv-ham-enc",
      brand: "Factory",
      name: "Internal hammer for the enclosed frame",
      price: 70,
      blurb:
        "Spurless hammer that lives under the frame's shroud; it can only be worked by the trigger.",
      p: { style: "enclosed" },
    },
    {
      id: "rv-ham-sa",
      brand: "Factory",
      name: "Single-action spur hammer",
      price: 90,
      blurb:
        "Tall spur that sweeps up and back: thumb it to full cock before every shot.",
      p: { style: "sa" },
    },
  ],
  { category: "action.part", requires: ["sw.kl-frame"] }
);

const triggers: Product[] = tag(
  [
    {
      id: "rv-trig-smooth",
      brand: "Factory",
      name: "Smooth combat trigger",
      price: 70,
      blurb:
        "Smooth, rounded face that lets the finger roll through a long double-action pull.",
      p: { style: "smooth" },
    },
    {
      id: "rv-trig-serrated",
      brand: "Factory",
      name: "Serrated target trigger",
      price: 70,
      blurb:
        "Grooved face that holds the finger in place for a careful single-action press.",
      p: { style: "serrated" },
    },
    {
      id: "rv-trig-wide",
      brand: "Factory",
      name: "Wide target trigger shoe",
      price: 45,
      blurb:
        "Clamp-on shoe that spreads the pull across more of the finger, so it feels lighter.",
      p: { style: "wide" },
    },
    {
      id: "rv-trig-sa",
      brand: "Factory",
      name: "Single-action trigger",
      price: 60,
      blurb:
        "Thin, short-travel blade: it only releases a hammer you have already cocked.",
      p: { style: "sa" },
    },
  ],
  { category: "trigger", requires: ["sw.kl-frame"] }
);

const releases: Product[] = tag(
  [
    {
      id: "rv-rel-std",
      brand: "Factory",
      name: "Thumbpiece cylinder release",
      price: 30,
      blurb:
        "Checkered thumbpiece on the left: push it forward to swing the cylinder out.",
      p: { style: "std" },
    },
    {
      id: "rv-rel-ext",
      brand: "Factory",
      name: "Extended cylinder release",
      price: 45,
      blurb:
        "Taller, longer thumbpiece that is easier to find in a hurry, especially with a speedloader in the other hand.",
      p: { style: "ext" },
    },
    {
      id: "rv-rel-button",
      brand: "Factory",
      name: "Push-button cylinder release",
      price: 35,
      blurb:
        "Round button set into the left of the frame: push it in to free the crane.",
      p: { style: "button" },
    },
  ],
  { category: "action.part", requires: ["sw.kl-frame"] }
);

const mounts: Product[] = tag(
  [
    {
      id: "rv-om-strap",
      brand: "Factory",
      name: "Top-strap Picatinny rail with RMR plate",
      price: 60,
      blurb:
        "Short rail screwed into the rear sight holes over the cylinder, with a plate for a pistol red dot.",
      p: { mount: "strap" },
    },
    {
      id: "rv-om-plate",
      brand: "Factory",
      name: "Low-profile RMR plate for the top strap",
      price: 50,
      blurb:
        "Plate that puts a red dot straight on the top strap, as low as it can sit over the bore.",
      p: { mount: "plate" },
    },
    {
      id: "rv-om-barrel",
      brand: "Factory",
      name: "Barrel-top Picatinny rail",
      price: 80,
      blurb:
        "Long rail clamped along the barrel, the way hunting revolvers carry a dot or a long-eye-relief scope.",
      p: { mount: "barrel" },
    },
  ],
  { category: "optic.mount", requires: ["sw.kl-frame"] }
);

const loaders: Product[] = tag(
  [
    {
      id: "vx-sl-safariland-comp2",
      brand: "Safariland",
      name: "Comp II Speedloader, K and L frame",
      price: 15,
      blurb:
        "Six rounds held in a round body: line it up, push the knob and the whole load drops into the chambers.",
      p: { style: "comp2", rounds: 6 },
    },
    {
      id: "vx-sl-safariland-comp3",
      brand: "Safariland",
      name: "Comp III Speedloader, six-shot",
      price: 15,
      blurb:
        "Six-shot speedloader released by pushing the body against the cylinder.",
      p: { style: "comp3", rounds: 6 },
    },
    {
      id: "vx-sl-hks-586a",
      brand: "HKS",
      name: "586-A 6-Shot Speedloader, .38/.357",
      price: 13,
      blurb:
        "Six rounds on a tapered body; twist the ribbed knob and they drop together.",
      p: { style: "hks", rounds: 6 },
    },
    {
      id: "rv-sl-hks-36a",
      brand: "HKS",
      name: "36-A Speedloader",
      price: 13,
      blurb:
        "Five-shot twist-release speedloader for small-frame .38 revolvers.",
      p: { style: "hks", rounds: 5 },
    },
  ],
  { category: "magazine.accessory", requires: ["sw.kl-frame"] }
);

const optics = PISTOL_OPTICS;

const CORE = "Core parts";
const SIGHTS = "Optics & sights";
const GRIP = "Grips";
const GEAR = "Loading";

const KL: SlotDef["offers"] = ["sw.kl-frame", "ruger.gp100"];

const slots: SlotDef[] = [
  {
    id: "barrel",
    offers: KL,
    label: "Barrel",
    section: CORE,
    options: barrels,
    defaultId: "rv-bbl-4",
    optional: false,
    hint: "Measured from the cylinder face to the muzzle.",
  },
  {
    id: "cylinder",
    offers: KL,
    label: "Cylinder",
    section: CORE,
    options: cylinders,
    defaultId: "rv-cyl-6f",
    optional: false,
  },
  {
    id: "hammer",
    offers: KL,
    label: "Hammer",
    section: CORE,
    options: hammers,
    defaultId: "rv-ham-spur",
    optional: false,
  },
  {
    id: "sights",
    offers: KL,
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
    offers: KL,
    label: "Grips",
    section: GRIP,
    options: grips,
    defaultId: "rv-grip-mono",
    optional: false,
  },
  {
    id: "frame",
    offers: KL,
    label: "Frame",
    section: CORE,
    options: frames,
    defaultId: "rv-frame-medium",
    optional: false,
    hint: "Sets the size of the whole gun; cylinder, grips and hammer follow it.",
  },
  {
    id: "trigger",
    offers: KL,
    label: "Trigger",
    section: CORE,
    options: triggers,
    defaultId: "rv-trig-smooth",
    optional: false,
  },
  {
    id: "cylinderRelease",
    offers: KL,
    label: "Cylinder release",
    section: CORE,
    options: releases,
    defaultId: "rv-rel-std",
    optional: true,
    hint: "Swing-out frames only. Left empty, the factory thumbpiece stays.",
  },
  {
    id: "opticMount",
    offers: KL,
    label: "Optic mount",
    section: SIGHTS,
    options: mounts,
    defaultId: null,
    optional: true,
    hint: "Takes the place of the rear sight. With none chosen, an optic gets the top-strap rail.",
  },
  {
    id: "speedloader",
    offers: KL,
    label: "Speedloader",
    section: GEAR,
    options: loaders,
    defaultId: null,
    optional: true,
    hint: "A spare load, shown parked beside the gun.",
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

const str = (p: Product | undefined, key: string) => String(p?.p?.[key] ?? "");
const gripFinishes = (g: Product) => str(g, "finishes").split(",");
const frameOf = (build: Build) => pick(build, "frame") ?? frames[0];
const clsOf = (build: Build) => str(frameOf(build), "cls") as FrameCls;
const enclosedOf = (build: Build) => !!frameOf(build).p?.enclosed;
const CLS_NAME: Record<FrameCls, string> = {
  small: "small frame",
  medium: "medium frame",
  large: "large frame",
  sa: "single-action frame",
};
const rear = (build: Build) => pick(build, "sights")?.p?.rear;
const shotsOf = (build: Build) =>
  ((pick(build, "cylinder") ?? cylinders[0]).p?.rounds as number) ?? 6;

/* ------------------------------------------------------------------ */
/* fit rules                                                           */
/* ------------------------------------------------------------------ */

function blocked(
  build: Build,
  slotId: string,
  product: Product
): string | null {
  const cls = clsOf(build);
  const sa = cls === "sa";
  switch (slotId) {
    case "barrel": {
      const isSa = str(product, "profile") === "sa";
      if (isSa && !sa) return "Fits the single-action frame only";
      if (!isSa && sa)
        return "The single-action frame takes a single-action barrel";
      return null;
    }
    case "cylinder":
    case "grips": {
      const fits = str(product, "frames").split(",").includes(cls);
      return fits ? null : `Not made for the ${CLS_NAME[cls]}`;
    }
    case "hammer": {
      const style = str(product, "style");
      if (enclosedOf(build))
        return style === "enclosed"
          ? null
          : "The enclosed frame hides its hammer: only the internal hammer fits";
      if (style === "enclosed") return "Needs the enclosed-hammer frame";
      if (style === "sa" && !sa) return "Fits the single-action frame only";
      if (style !== "sa" && sa)
        return "The single-action frame takes a single-action hammer";
      return null;
    }
    case "trigger": {
      const isSa = str(product, "style") === "sa";
      if (isSa && !sa) return "Fits the single-action frame only";
      if (!isSa && sa)
        return "The single-action frame takes a single-action trigger";
      return null;
    }
    case "cylinderRelease":
      return sa ? "A single-action cylinder does not swing out" : null;
    case "speedloader": {
      if (sa)
        return "A single-action revolver loads one chamber at a time through the gate";
      const cyl = pick(build, "cylinder");
      if (cyl?.p?.moon)
        return "A moon-clip cylinder loads from the clip instead";
      const n = product.p?.rounds as number;
      return n === shotsOf(build)
        ? null
        : `Holds ${n} rounds; this cylinder takes ${shotsOf(build)}`;
    }
    case "optic":
    case "opticMount": {
      if (pick(build, "sights")?.p?.rear === "fixed")
        return "Needs adjustable sights: the rail bolts into the rear sight's screw holes";
      const mount =
        slotId === "opticMount" ? product : pick(build, "opticMount");
      if (mount?.p?.mount === "barrel") {
        const len = (pick(build, "barrel") ?? barrels[1]).p?.lengthIn as number;
        if (len < 4) return "A barrel rail needs at least a 4-inch barrel";
      }
      return null;
    }
    default:
      return null;
  }
}

/** Replacement when a pick stops fitting: the closest option that fits. */
function fittingReplacement(
  build: Build,
  slotId: string,
  current: Product
): Product | null {
  const slot = slots.find((s) => s.id === slotId);
  if (!slot) return null;
  const ok = slot.options.filter((o) => !blocked(build, slotId, o));
  if (!ok.length) return null;
  if (slotId === "barrel") {
    const want = current.p?.lengthIn as number;
    return ok.reduce((a, b) =>
      Math.abs((b.p?.lengthIn as number) - want) <
      Math.abs((a.p?.lengthIn as number) - want)
        ? b
        : a
    );
  }
  if (slotId === "cylinder") {
    const same = ok.filter((o) => o.p?.fluted === current.p?.fluted);
    return (same.length ? same : ok)[0];
  }
  if (slotId === "grips") {
    const mono = ok.find((o) => o.id === "rv-grip-mono");
    return mono ?? ok[0];
  }
  if (slot.optional) return null;
  return ok[0];
}

function reconcile(build: Build): { build: Build; changes: string[] } {
  const changes: string[] = [];
  const picks = { ...build.picks };
  const finishes = { ...build.finishes };
  const next = { ...build, picks, finishes };
  const order = [
    "barrel",
    "cylinder",
    "grips",
    "hammer",
    "trigger",
    "cylinderRelease",
    "speedloader",
    "opticMount",
    "optic",
  ];
  const frameName = frameOf(next).name;
  for (const slotId of order) {
    const cur = pick(next, slotId);
    if (!cur) continue;
    const why = blocked(next, slotId, cur);
    if (!why) continue;
    const rep = fittingReplacement(next, slotId, cur);
    picks[slotId] = rep?.id ?? null;
    if (slotId === "optic" || slotId === "opticMount") {
      changes.push(
        rear(next) === "fixed"
          ? `${cur.name} removed: a fixed-sight top strap has no screw holes for the rail.`
          : `${cur.name} removed: ${why.charAt(0).toLowerCase()}${why.slice(1)}.`
      );
    } else if (rep) {
      changes.push(
        `${cur.name} swapped for the ${rep.name}: ${why.charAt(0).toLowerCase()}${why.slice(1)} (${frameName}).`
      );
    } else {
      changes.push(
        `${cur.name} removed: ${why.charAt(0).toLowerCase()}${why.slice(1)}.`
      );
    }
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
/** Single-action cylinder: it comes out of the frame to the right. */
const SA_OUT: Vec3 = [70, -95, 60];
/** Where a speedloader is parked beside the assembled gun, in the cylinder's frame. */
const PARK: Vec3 = [-8, -78, -42];

function assemble(build: Build): Assembly {
  const parts: PartInstance[] = [];
  const notes: BuildNote[] = [];

  const frameP = frameOf(build);
  const cls = str(frameP, "cls") as FrameCls;
  const sa = cls === "sa";
  const enclosed = !!frameP.p?.enclosed;
  const s = (frameP.p?.scale as number) ?? 1;
  /** Scale a medium-frame part to this frame (the bore stays on the origin). */
  const sc = (key: string, geo: PartGeo): PartGeo =>
    s === 1
      ? geo
      : memo(`${key}@${s}`, () =>
          movedPart(geo, new THREE.Matrix4().makeScale(s, s, s))
        );
  const P = (v: Vec3): Vec3 => [v[0] * s, v[1] * s, v[2] * s];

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
  const out = sa ? SA_OUT : SWING;
  const swing = (dx: number): Vec3 => [out[0] + dx, out[1], out[2]];

  const barrel = pick(build, "barrel") ?? barrels[1];
  const cyl = pick(build, "cylinder") ?? cylinders[0];
  const ham = pick(build, "hammer") ?? hammers[0];
  const irons = pick(build, "sights") ?? sights[1];
  const g = pick(build, "grips") ?? grips[1];
  const trig = pick(build, "trigger") ?? triggers[0];
  const rel = pick(build, "cylinderRelease");
  const loader = pick(build, "speedloader");
  const rear = irons.p?.rear as rv.RearStyle;
  const mountP = rear === "adjustable" ? pick(build, "opticMount") : undefined;
  const optic = rear === "adjustable" ? pick(build, "optic") : undefined;
  const mount = str(mountP, "mount") || (optic ? "strap" : "");

  const inches = (barrel.p?.lengthIn as number) ?? (barrel.p?.inches as number);
  const profile = (str(barrel, "profile") || "full") as rv.BarrelProfile;
  /** The barrel is drawn for the medium frame then scaled, so draw it this long. */
  const ie = inches / s;
  const shots = cyl.p?.rounds as number;
  const fluted = !!cyl.p?.fluted;
  const moon = !!cyl.p?.moon;
  const rearKind: rv.CylRear = sa ? "sa" : moon ? "moon" : "star";
  const muzzle = s * rv.muzzleX(ie);

  /* frame */
  if (sa) {
    add(
      "frame",
      "Frame",
      FRAME,
      "Solid single-action frame: the serialised part. The cylinder never leaves it except to clean; you load and unload through the gate on the right.",
      memo("revolver/saframe", rv.saFrame),
      [0, 0, 0],
      fromSlot("frame", frameP)
    );
    add(
      "loading-gate",
      "Loading gate",
      FRAME,
      "Hinged gate on the right of the recoil shield. Open it and one chamber at a time lines up for loading or ejecting.",
      memo("revolver/gate", rv.loadingGate),
      [-14, 0, 44]
    );
  } else {
    add(
      "frame",
      "Frame",
      FRAME,
      enclosed
        ? "Small solid frame with a shroud that hides the hammer, so it draws from a pocket without snagging. The serialised part."
        : "Solid steel frame: the serialised part. The top strap over the cylinder ties the barrel to the recoil shield, which is what makes a solid-frame revolver strong.",
      sc(
        `revolver/frame/${enclosed}`,
        memo(`revolver/frame/${enclosed}`, () => rv.frame(enclosed))
      ),
      [0, 0, 0],
      fromSlot("frame", frameP)
    );
    add(
      "side-plate",
      "Side plate",
      FRAME,
      "Cover on the right of the frame. Three screws and it lifts off to show the hammer, trigger and hand.",
      sc("revolver/sideplate", memo("revolver/sideplate", rv.sidePlate)),
      [0, 0, 44]
    );
    const rs = (str(rel, "style") || "std") as rv.ReleaseStyle;
    add(
      "cylinder-release",
      "Cylinder release",
      FRAME,
      rel?.blurb ??
        "Thumbpiece on the left. Push it forward to unlock the cylinder so it can swing out.",
      sc(
        `revolver/release/${rs}`,
        memo(`revolver/release/${rs}`, () => rv.cylinderRelease(rs))
      ),
      [-22, 0, -34],
      rel ? fromSlot("cylinderRelease", rel) : {}
    );
  }

  /* cylinder */
  add(
    "cylinder",
    "Cylinder",
    CYL,
    `${shots} chambers bored through, ${fluted ? "with flutes between them to save weight" : "smooth-sided for extra mass"}. ${sa ? "Each cock of the hammer turns the next chamber under the firing pin." : "It turns one chamber in line with the barrel each time the trigger is pulled."}`,
    sc(
      `revolver/cylinder/${shots}/${fluted}/${rearKind}`,
      memo(`revolver/cylinder/${shots}/${fluted}/${rearKind}`, () =>
        rv.cylinder(shots, fluted, rearKind)
      )
    ),
    swing(0),
    fromSlot("cylinder", cyl)
  );
  if (sa) {
    add(
      "base-pin",
      "Base pin",
      CYL,
      "The axle the cylinder turns on. Press the latch and draw it out forward, and the cylinder drops out to the right.",
      memo("revolver/basepin", rv.basePin),
      [104, 0, 0]
    );
    add(
      "ejector-housing",
      "Ejector rod housing",
      BARREL,
      "Spring-loaded rod in a tube along the barrel: thumb its head back to punch an empty case out through the gate.",
      memo(`revolver/ejhousing/${ie}`, () => rv.ejectorHousing(ie)),
      [72, -34, 26]
    );
  } else {
    add(
      "crane",
      "Crane (yoke)",
      CYL,
      "Hinged arm the cylinder spins on. It swings the cylinder out to the left for loading.",
      sc("revolver/crane", memo("revolver/crane", rv.crane)),
      swing(58)
    );
    add(
      "ejector",
      "Ejector rod and extractor star",
      CYL,
      "Push the rod and the star lifts every case out of the cylinder at once. The ratchet on its back is what the hand turns.",
      sc(
        `revolver/ejector/${shots}/${ie}`,
        memo(`revolver/ejector/${shots}/${ie}`, () => rv.ejector(shots, ie))
      ),
      [SWING[0] + 62, SWING[1] - 36, SWING[2]]
    );
  }
  for (let k = 0; k < shots; k++) {
    add(
      `round-${k + 1}`,
      `Cartridge ${k + 1}`,
      AMMO,
      moon
        ? "Round held by its head in the moon clip, so the whole load goes in and comes out together."
        : sa
          ? "Rimmed round, loaded through the gate one at a time."
          : ".357 Magnum round: rimmed brass case, so it headspaces on the rim against the cylinder face. The cylinder also fires .38 Special.",
      sc(
        `revolver/round/${shots}/${k}`,
        memo(`revolver/round/${shots}/${k}`, () => rv.cartridge(shots, k))
      ),
      swing(-70)
    );
  }
  if (moon) {
    add(
      "moon-clip",
      "Moon clip",
      AMMO,
      "Spring-steel star that holds every round by its head: load six at once, and the extractor throws out all six empties with the clip.",
      sc(
        `revolver/moon/${shots}`,
        memo(`revolver/moon/${shots}`, () => rv.moonClip(shots))
      ),
      swing(-70)
    );
  }
  if (loader) {
    const style = str(loader, "style") as rv.LoaderStyle;
    const n = loader.p?.rounds as number;
    const at = P(PARK);
    const target: Vec3 = [SWING[0] * s - 118, SWING[1] * s, SWING[2] * s];
    add(
      "speedloader",
      "Speedloader",
      ACC,
      loader.blurb,
      sc(
        `revolver/loader/${style}/${n}`,
        memo(`revolver/loader/${style}/${n}`, () => rv.speedloader(style, n))
      ),
      [target[0] - at[0], target[1] - at[1], target[2] - at[2]],
      { ...fromSlot("speedloader", loader), at }
    );
  }

  /* barrel and sights */
  const shape: Record<rv.BarrelProfile, string> = {
    full: "with a full underlug that shrouds the ejector rod and puts weight at the muzzle",
    rib: "with a full underlug and a ventilated rib that keeps heat shimmer out of the sight line",
    slab: "with heavy flat sides that hold the muzzle down under recoil",
    half: "with a shroud over the ejector rod only",
    taper: "tapering to the muzzle, with the ejector rod out in the open",
    sa: "round and plain, with the ejector housing riding alongside",
  };
  add(
    "barrel",
    "Barrel",
    BARREL,
    `${inches}-inch barrel ${shape[profile]}.`,
    sc(
      `revolver/barrel/${ie}/${profile}`,
      memo(`revolver/barrel/${ie}/${profile}`, () => rv.barrel(ie, profile))
    ),
    [72, 0, 0],
    fromSlot("barrel", barrel)
  );
  const front = irons.p?.front as rv.FrontStyle;
  add(
    "front-sight",
    "Front sight",
    BARREL,
    `Front blade of the ${irons.name}. Pinned into the barrel so it can be swapped.`,
    sc(
      `revolver/front/${front}/${rear}/${ie}/${profile}`,
      memo(`revolver/front/${front}/${rear}/${ie}/${profile}`, () =>
        rv.frontSight(front, rear, ie, profile)
      )
    ),
    [72, 34, 0],
    fromSlot("sights", irons)
  );
  let opticAt: Vec3 | null = null;
  if (mount) {
    const mountSlot = mountP
      ? fromSlot("opticMount", mountP)
      : optic
        ? fromSlot("optic", optic)
        : {};
    if (mount === "barrel") {
      const [x0, , top] = rv.barrelRailSpan(ie, profile);
      add(
        "optic-rail",
        "Barrel rail and plate",
        ACC,
        mountP?.blurb ??
          "Rail along the barrel with a plate for a pistol red dot.",
        sc(
          `revolver/brail/${ie}/${profile}`,
          memo(`revolver/brail/${ie}/${profile}`, () =>
            rv.barrelRail(ie, profile)
          )
        ),
        [30, 30, 0],
        mountSlot
      );
      opticAt = P([x0 + 24, top + R.PLATE_H, 0]);
    } else if (mount === "plate") {
      add(
        "optic-rail",
        "Optic plate",
        ACC,
        mountP?.blurb ?? "Plate for a red dot on the top strap.",
        sc("revolver/plate", memo("revolver/plate", rv.opticPlate)),
        [0, 30, 0],
        mountSlot
      );
      opticAt = P([21, rv.PLATE_TOP, 0]);
    } else {
      add(
        "optic-rail",
        "Optic rail and plate",
        ACC,
        "Short Picatinny rail that bolts into the rear sight's holes in the top strap, with an RMR-pattern plate for a pistol red dot.",
        sc("revolver/rail", memo("revolver/rail", rv.opticRail)),
        [0, 30, 0],
        mountSlot
      );
      opticAt = P([(R.RAIL_X0 + R.RAIL_X1) / 2, R.RAIL_TOP + R.PLATE_H, 0]);
    }
  } else {
    const outline = !!irons.p?.outline;
    add(
      "rear-sight",
      "Rear sight",
      BARREL,
      rear === "fixed"
        ? "Notch in the top strap. It cannot drift or break, and it cannot be adjusted either."
        : "Adjustable rear blade: one screw moves it up and down, the other side to side.",
      sc(
        `revolver/rear/${rear}/${outline}`,
        memo(`revolver/rear/${rear}/${outline}`, () =>
          rv.rearSight(rear, outline)
        )
      ),
      [0, 34, 0],
      fromSlot("sights", irons)
    );
  }
  if (optic && opticAt) {
    const m = accessory(optic.p?.model as string);
    add("optic", "Optic", ACC, optic.blurb, m.geo, [0, 66, 0], {
      ...fromSlot("optic", optic),
      at: opticAt,
      emitters: m.emitters,
    });
  }

  /* lockwork */
  const hs = ham.p?.style as rv.HammerStyle;
  const hammerBlurb: Record<rv.HammerStyle, string> = {
    spur: "Exposed hammer with a checkered spur: cock it with the thumb for a light single-action pull, or let the trigger do it.",
    target: "Exposed hammer with a broad target spur for sure, easy cocking.",
    bobbed:
      "Spurless hammer that will not snag a pocket or holster. The trigger cocks and drops it on every shot.",
    enclosed:
      "Internal hammer under the frame's shroud: only the trigger can cock and release it.",
    sa: "Tall single-action hammer: thumb it to full cock, which also turns the cylinder, then the trigger lets it fall.",
  };
  add(
    "hammer",
    "Hammer",
    LOCK,
    hammerBlurb[hs],
    sc(
      `revolver/hammer/${hs}`,
      memo(`revolver/hammer/${hs}`, () => rv.hammer(hs))
    ),
    [-26, 42, 10],
    fromSlot("hammer", ham)
  );
  const ts = trig.p?.style as rv.TriggerStyle;
  add(
    "trigger",
    "Trigger",
    LOCK,
    ts === "sa"
      ? "Short single-action trigger: it only releases a hammer that is already cocked."
      : "Double-action trigger. One long pull turns the cylinder, cocks the hammer and fires.",
    sc(
      `revolver/trigger/${ts}`,
      memo(`revolver/trigger/${ts}`, () => rv.trigger(ts))
    ),
    [6, -36, 30],
    fromSlot("trigger", trig)
  );
  add(
    "hand",
    "Hand",
    LOCK,
    "Pawl driven up by the trigger. It pushes the ratchet on the extractor star round to the next chamber.",
    sc("revolver/hand", memo("revolver/hand", rv.hand)),
    [10, 48, 10]
  );
  add(
    "cylinder-stop",
    "Cylinder stop",
    LOCK,
    "Spring bolt that pops up into a notch in the cylinder to hold each chamber exactly in line with the bore.",
    sc("revolver/stop", memo("revolver/stop", rv.cylinderStop)),
    [-2, -42, 10]
  );
  const springL = sa ? 34 : 44;
  add(
    "mainspring",
    "Mainspring",
    LOCK,
    "Coil spring on a strut inside the grip frame. It drives the hammer forward and resets the trigger.",
    sc(
      `revolver/mainspring/${springL}`,
      memo(`revolver/mainspring/${springL}`, () => rv.mainspring(springL))
    ),
    [-50, 30, 22]
  );

  /* grips */
  const gs = g.p?.style as rv.GripStyle;
  const off = 62;
  const gripOut: Vec3 = sa
    ? [-24, -64, 0]
    : loader
      ? [-20, -126, 0]
      : [rv.GRIP_AXIS[0] * off, rv.GRIP_AXIS[1] * off, 0];
  const laser = gs === "laserSq" || gs === "laserRb";
  add(
    "grip",
    rv.isSaGrip(gs) ? "Grip frame and panels" : "Grip",
    STOCKS,
    g.blurb,
    sc(
      `revolver/grip/${gs}`,
      memo(`revolver/grip/${gs}`, () => rv.grip(gs))
    ),
    gripOut,
    {
      ...fromSlot("grips", g),
      ...(laser
        ? {
            emitters: [
              { kind: "laser" as const, color: "#ff2a1a", at: P(rv.LASER_AT) },
            ],
          }
        : {}),
    }
  );
  add(
    "grip-screw",
    "Grip screw",
    STOCKS,
    rv.isSaGrip(gs)
      ? "Screw through both panels into the grip frame."
      : "Single screw through the grip that holds it on the frame's grip peg.",
    sc(
      `revolver/gripscrew/${gs}`,
      memo(`revolver/gripscrew/${gs}`, () => rv.gripScrew(gs))
    ),
    [gripOut[0], gripOut[1], -42]
  );

  /* anchors ---------------------------------------------------------- */
  const [gx, gy] = rv.gripPt(40, 18);
  const anchors: Record<string, Vec3> = {
    barrel: P([(R.NOSE_X + rv.muzzleX(ie)) / 2, -6, 12]),
    cylinder: P([21, R.CYL_Y, R.CYL_R + 3]),
    hammer: P([-36, 16, 0]),
    sights: [muzzle - 9 * s, s * (rv.sightBase(profile) + 13), 0],
    optic: P([(R.RAIL_X0 + R.RAIL_X1) / 2, R.TOP + 14, 0]),
    opticMount: P([30, R.TOP + 9, 8]),
    grips: sa ? P([-30, -70, 16]) : P([gx, gy, rv.gripHalf(gs) + 3]),
    frame: P([-20, -20, R.HALF_W + 3]),
    trigger: P([24, -60, 6]),
    cylinderRelease: P([-16, -5, -R.HALF_W - 6]),
    speedloader: [PARK[0] * s - 10, PARK[1] * s, PARK[2] * s - 20],
  };

  /* notes ------------------------------------------------------------ */
  notes.push({
    level: "info",
    text: "Handguns transfer through a licensed dealer, and some states only allow models on an approved roster. Check local law before ordering.",
  });
  if (shots === 7 || shots === 8) {
    notes.push({
      level: "info",
      text: `A ${shots === 7 ? "seven" : "eight"}-shot cylinder is a frame-fitted part: a gunsmith has to fit and time it to this frame.`,
    });
  }

  return { parts, notes, anchors };
}

export const REVOLVER: PlatformDef = {
  id: "revolver",
  name: "Double-action revolver",
  short: "Revolver",
  blurb:
    "Medium-frame .357 Magnum in the pattern of the S&W 686 and Ruger GP100: solid frame, swing-out cylinder, full-lug barrel. Also sizes down to a five-shot snub, up to a large magnum frame, or over to a single-action.",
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
      options: ["walnut", "rosewood", "darkwalnut", "rubber", "g10", "ivory"],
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
