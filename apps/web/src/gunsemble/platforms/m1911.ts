import { accessory } from "../geometry/accessories";
import type { MatKey, PartGeo, Vec3 } from "../geometry/kit";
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

const inch = (n: number) => `${n}"`;

const factorySlide = (
  id: string,
  label: string,
  lengthIn: number,
  optic: boolean
): Product => ({
  id,
  brand: "Factory",
  name: `${label} slide, ${inch(lengthIn)}${optic ? ", optic cut" : ""}`,
  price: optic ? 420 : 340,
  blurb: optic
    ? `${label}-length slide with front and rear serrations and a pocket for a red dot on the RMR footprint.`
    : `${label}-length slide with rear serrations and fixed sights.`,
  tags: optic ? ["optic-ready"] : undefined,
  p: { style: optic ? "optic" : "gi", lengthIn },
});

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
      p: { style: "gi", lengthIn: 5 },
    },
    {
      id: "m19-sl-mod",
      brand: "Fusion Firearms",
      name: "Government slide, front and rear serrations",
      price: 380,
      blurb:
        "Deep cocking serrations at both ends and a lowered, flared ejection port that throws brass clear.",
      p: { style: "modern", lengthIn: 5 },
    },
    {
      id: "m19-sl-optic",
      brand: "Caspian Arms",
      name: "Government slide, RMR cut",
      price: 460,
      blurb:
        "Modern serrations with a pocket milled ahead of the rear sight for a red dot on the RMR footprint.",
      tags: ["optic-ready"],
      p: { style: "optic", lengthIn: 5 },
    },
    factorySlide("m19-sl-f-govt", "Government", 5, false),
    factorySlide("m19-sl-f-govt-oc", "Government", 5, true),
    factorySlide("m19-sl-f-cmdr", "Commander", 4.25, false),
    factorySlide("m19-sl-f-cmdr-oc", "Commander", 4.25, true),
    factorySlide("m19-sl-f-off", "Officer", 3.5, false),
    factorySlide("m19-sl-f-off-oc", "Officer", 3.5, true),
    factorySlide("m19-sl-f-long", "Long", 6, false),
    factorySlide("m19-sl-f-long-oc", "Long", 6, true),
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
      p: { railed: false, size: "full" },
    },
    {
      id: "m19-fr-rail",
      brand: "Caspian Arms",
      name: "Government rail frame",
      price: 450,
      blurb:
        "Same frame with a Picatinny rail machined under the dust cover for a weapon light. Ships to a licensed dealer.",
      tags: ["railed"],
      p: { railed: true, size: "full" },
    },
    {
      id: "m19-fr-off",
      brand: "Factory",
      name: "Officer frame",
      price: 420,
      blurb:
        "Compact frame with a grip about half an inch shorter; it takes the short Officer magazines. Ships to a licensed dealer.",
      p: { railed: false, size: "compact" },
    },
    {
      id: "m19-fr-ds",
      brand: "Factory",
      name: "Double-stack frame",
      price: 900,
      blurb:
        "Steel frame with a railed dust cover on a wide polymer grip module, with the trigger guard and a flared magwell moulded in. Takes double-stack magazines only.",
      tags: ["railed", "double-stack"],
      p: { railed: true, ds: true },
    },
  ],
  { category: "action.part", requires: ["1911.govt"] }
);

const factoryBarrel = (
  id: string,
  name: string,
  lengthIn: number,
  blurb: string,
  p: Record<string, string | number | boolean> = {}
): Product => ({
  id,
  brand: "Factory",
  name,
  price: p.threaded ? 260 : p.bull ? 240 : 200,
  blurb,
  tags: p.threaded ? ["threaded"] : undefined,
  regulatory: p.threaded ? ["barrel.threaded"] : undefined,
  p: { threaded: false, mat: "blued", ...p, lengthIn },
});

const barrels: Product[] = tag(
  [
    {
      id: "m19-bb-std",
      brand: "Kart",
      name: 'Easy-Fit Government barrel, 5"',
      price: 220,
      blurb:
        "Match-grade .45 ACP barrel that ends flush with the bushing, made to fit with a little hand work.",
      p: { threaded: false, lengthIn: 5, mat: "blued" },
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
      p: { threaded: true, lengthIn: 5, mat: "stainless" },
    },
    {
      id: "mx-bb-wc-5",
      brand: "Wilson Combat",
      name: 'Drop-In Barrel, .45 ACP Government 5", stainless',
      price: 200,
      blurb:
        "Stainless match barrel for a Government slide, cut to drop into most pistols with little fitting.",
      p: { threaded: false, lengthIn: 5, mat: "stainless" },
    },
    {
      id: "mx-bb-wc-4",
      brand: "Wilson Combat",
      name: 'Tactical Drop-In Barrel, .45 ACP Compact 4", stainless',
      price: 200,
      blurb:
        "Stainless four-inch barrel for Commander-length slides, with a bushing at the muzzle.",
      p: { threaded: false, lengthIn: 4, mat: "stainless" },
    },
    factoryBarrel(
      "m19-bb-f-govt",
      'Government barrel, 5", bushing',
      5,
      "Blued five-inch barrel centred by a bushing at the muzzle."
    ),
    factoryBarrel(
      "m19-bb-f-govt-bull",
      'Government bull barrel, 5", bushingless',
      5,
      "Heavy stainless barrel that flares at the muzzle to fit the slide directly; it needs a full-length guide rod.",
      { bull: true, mat: "stainless" }
    ),
    factoryBarrel(
      "m19-bb-f-govt-thr",
      'Government threaded barrel, 5"',
      5,
      "Stainless five-inch barrel threaded past the slide, with a thread protector.",
      { threaded: true, mat: "stainless" }
    ),
    factoryBarrel(
      "m19-bb-f-cmdr",
      'Commander barrel, 4.25", bushing',
      4.25,
      "Blued barrel for a Commander-length slide, with a bushing."
    ),
    factoryBarrel(
      "m19-bb-f-cmdr-thr",
      'Commander threaded barrel, 4.25"',
      4.25,
      "Stainless Commander-length barrel threaded past the slide, with a thread protector.",
      { threaded: true, mat: "stainless" }
    ),
    factoryBarrel(
      "m19-bb-f-off",
      'Officer bull barrel, 3.5", bushingless',
      3.5,
      "Short coned barrel that locks straight into the slide; short guns use a full-length guide rod.",
      { bull: true, mat: "stainless" }
    ),
    factoryBarrel(
      "m19-bb-f-long",
      'Long slide barrel, 6", bushing',
      6,
      "Six-inch barrel for a long slide: more sight radius and velocity."
    ),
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
    {
      id: "mx-gr-vz-op2-compact",
      brand: "VZ Grips",
      name: "Operator II Compact 1911 Grips",
      price: 95,
      blurb:
        "The Operator II texture on shorter panels made for Officer-size frames.",
      tags: ["compact"],
      p: { style: "g10" },
    },
    {
      id: "mx-gr-vz-op2-poly",
      brand: "VZ Grips",
      name: "1911 Operator II Polymer Grip",
      price: 45,
      blurb:
        "The same aggressive Operator II pattern moulded in black polymer at a lower price.",
      p: { style: "g10", mat: "polymer" },
    },
    {
      id: "m19-gr-alien",
      brand: "VZ Grips",
      name: "Alien G10",
      price: 95,
      blurb: "G10 panels covered in large raised scales for a locked-in grip.",
      p: { style: "scales" },
    },
    {
      id: "m19-gr-piranha",
      brand: "Hogue",
      name: "Piranha G10",
      price: 70,
      blurb:
        "Coarse, deep pyramid texture cut into G10: the grippiest of the lot.",
      p: { style: "coarse" },
    },
    {
      id: "m19-gr-legend",
      brand: "Pachmayr",
      name: "American Legend grip panels",
      price: 30,
      blurb:
        "Pebble-textured rubber panels that cushion recoil without covering the front strap.",
      p: { style: "pebble" },
    },
    {
      id: "m19-gr-extreme",
      brand: "Hogue",
      name: "Extreme Series aluminum grips",
      price: 60,
      blurb: "Machined aluminium panels with ribs across the grip.",
      p: { style: "ribbed", mat: "aluminum" },
    },
    {
      id: "m19-gr-pearl",
      brand: "Factory",
      name: "Imitation pearl grip panels",
      price: 70,
      blurb:
        "Thin, smooth panels with a pearly white sheen for a presentation pistol.",
      p: { style: "pearl", mat: "white" },
    },
    {
      id: "m19-gr-hardwood",
      brand: "Factory",
      name: "Smooth hardwood grip panels",
      price: 45,
      blurb:
        "Plain flat wood panels with no checkering; pick the wood under Finish.",
      p: { style: "flat" },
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
      {
        id: "m19-ps-eight",
        brand: "Heinie",
        name: "Straight Eight night sights",
        price: 130,
        blurb:
          "One tritium dot in the front and one under the rear notch: stack them into an 8 to aim.",
        p: { style: "eight" },
      },
      {
        id: "m19-ps-night3",
        brand: "Factory",
        name: "Three-dot tritium night sights",
        price: 110,
        blurb: "Low-mount sights with three green tritium lamps for low light.",
        p: { style: "night3" },
      },
      {
        id: "m19-ps-plain",
        brand: "Factory",
        name: "Plain black low-mount sights",
        price: 50,
        blurb:
          "Serrated black blade and notch with no dots, for a crisp target picture.",
        p: { style: "plain" },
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
    {
      id: "m19-hm-round",
      brand: "Factory",
      name: "Rounded spur hammer",
      price: 50,
      blurb:
        "A short, rounded spur that still gives the thumb something to cock.",
      p: { style: "round" },
    },
    {
      id: "m19-hm-bobbed",
      brand: "Factory",
      name: "Bobbed hammer",
      price: 50,
      blurb:
        "No spur at all, so nothing snags on a cover garment; the slide cocks it.",
      p: { style: "bobbed" },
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
      p: { style: "long", mat: "aluminum" },
    },
    {
      id: "m19-tr-flat",
      brand: "Factory",
      name: "Medium flat-face trigger",
      price: 80,
      blurb:
        "Black aluminium bow with a straight, flat face and two slots cut through it.",
      p: { style: "medium", mat: "black" },
    },
    {
      id: "m19-tr-longsolid",
      brand: "Factory",
      name: "Long solid trigger",
      price: 55,
      blurb: "The long steel bow of the A1 pattern, for bigger hands.",
      p: { style: "longsolid" },
    },
  ],
  { category: "trigger", requires: ["1911.govt"] }
);

type MagFit = "full" | "compact" | "ds";

const mag = (
  id: string,
  brand: string,
  name: string,
  blurb: string,
  rounds: number,
  fit: MagFit,
  spec: { body: string; base: string; ext?: number; holes?: boolean },
  price = 40
): Product => ({
  id,
  brand,
  name,
  price,
  blurb,
  tags: rounds > 10 ? ["hicap"] : undefined,
  regulatory:
    rounds > 15
      ? ["magazine.over-10", "magazine.over-15"]
      : rounds > 10
        ? ["magazine.over-10"]
        : undefined,
  p: {
    rounds,
    fit,
    body: spec.body,
    base: spec.base,
    ext: spec.ext ?? 0,
    holes: !!spec.holes,
  },
});

const magazines: Product[] = tag(
  [
    mag(
      "m19-mag-7",
      "Colt",
      "7-round .45 ACP magazine",
      "Blued factory magazine with a flat floorplate, flush with the grip.",
      7,
      "full",
      { body: "blued", base: "plate" },
      35
    ),
    mag(
      "m19-mag-8",
      "Wilson Combat",
      "47D 8-round magazine",
      "Stainless tube with a polymer base pad; the reference 1911 magazine for reliability.",
      8,
      "full",
      { body: "stainless", base: "pad" },
      45
    ),
    mag(
      "m19-mag-10",
      "Mec-Gar",
      "10-round extended .45 ACP magazine",
      "Longer tube that stands proud of the grip, with a base pad.",
      10,
      "full",
      { body: "blued", base: "pad", ext: 16 }
    ),
    mag(
      "mx-mag-cmc-pm-ss",
      "Wilson Combat (CM Products)",
      "Power Mag 8-round, stainless",
      "Stainless tube with numbered witness holes and a base pad.",
      8,
      "full",
      { body: "stainless", base: "pad", holes: true }
    ),
    mag(
      "mx-mag-cmc-pm-blk",
      "Wilson Combat (CM Products)",
      "Power Mag 8-round, stainless with black finish",
      "The same Power Mag tube in a black finish, with witness holes.",
      8,
      "full",
      { body: "black", base: "pad", holes: true }
    ),
    mag(
      "mx-mag-cmc-rangepro",
      "Chip McCormick",
      "Range Pro 8-round, black",
      "Black eight-round range magazine with a base pad.",
      8,
      "full",
      { body: "black", base: "pad" },
      30
    ),
    mag(
      "mx-mag-cmc-matchgrade",
      "Chip McCormick",
      "Match Grade 8-round, stainless",
      "Stainless eight-round tube with a flat floorplate.",
      8,
      "full",
      { body: "stainless", base: "plate" },
      35
    ),
    mag(
      "mx-mag-tripp-cobra",
      "Tripp Research",
      "CobraMag Gen II 8-round (8R-45-RG)",
      "Eight-round magazine with machined feed lips and a deep base pad.",
      8,
      "full",
      { body: "stainless", base: "bigpad" },
      45
    ),
    mag(
      "m19-mag-f-8",
      "Factory",
      "Government 8-round magazine",
      "Blued eight-round magazine with a slim base pad.",
      8,
      "full",
      { body: "blued", base: "pad" },
      30
    ),
    mag(
      "m19-mag-f-off6",
      "Factory",
      "Officer 6-round magazine",
      "Short blued magazine, flush with an Officer grip.",
      6,
      "compact",
      { body: "blued", base: "plate" },
      30
    ),
    mag(
      "m19-mag-f-off7",
      "Factory",
      "Officer 7-round magazine with base pad",
      "Short stainless magazine; the base pad adds a round and a little finger room.",
      7,
      "compact",
      { body: "stainless", base: "pad" },
      35
    ),
    mag(
      "m19-mag-f-ds17",
      "Factory",
      "Double-stack 17-round magazine",
      "Wide double-stack tube that tapers to single-feed lips, with a deep base pad.",
      17,
      "ds",
      { body: "black", base: "bigpad", ext: 4 },
      60
    ),
    mag(
      "m19-mag-f-ds20",
      "Factory",
      "Double-stack 20-round magazine",
      "Extended double-stack tube that stands well below the magwell.",
      20,
      "ds",
      { body: "black", base: "bigpad", ext: 18 },
      65
    ),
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
      {
        id: "m19-mz-comp2",
        brand: "Factory",
        name: "Two-port slide-profile compensator",
        price: 150,
        blurb:
          "Compensator machined to the slide's profile so it reads as part of the gun, with two large top ports.",
        p: { style: "comp2" },
      },
      {
        id: "m19-mz-linear",
        brand: "Factory",
        name: "Linear compensator",
        price: 90,
        blurb:
          "Short can that pushes blast and noise forward, away from the shooter and the people beside them.",
        p: { style: "linear" },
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
    {
      id: "mx-mw-eb-hardcore",
      brand: "Ed Brown",
      name: "Hardcore Magwell",
      price: 110,
      blurb:
        "One-piece steel funnel finished to match the frame, with a generous flare.",
      p: { style: "hardcore" },
    },
  ],
  { category: "other", requires: ["1911.govt"] }
);

const gs = (
  id: string,
  brand: string,
  name: string,
  blurb: string,
  style: g.GripSafetyStyle,
  mat: MatKey,
  price = 90
): Product => ({ id, brand, name, blurb, price, p: { style, mat } });

const gripSafeties: Product[] = tag(
  [
    gs(
      "m19-gs-f-std",
      "Factory",
      "Beavertail grip safety",
      "Beavertail with a memory bump: spreads recoil and keeps the hammer off the web of the hand.",
      "std",
      "metal",
      60
    ),
    gs(
      "m19-gs-f-gi",
      "Factory",
      "GI grip safety, short tang",
      "The original short spur, as on service pistols; it can let a spur hammer bite.",
      "gi",
      "metal",
      40
    ),
    gs(
      "mx-gs-wc-conc-blue",
      "Wilson Combat",
      "Bullet Proof Concealment Beavertail Grip Safety, blue",
      "Shortened beavertail that is less likely to print under a shirt.",
      "conceal",
      "blued"
    ),
    gs(
      "mx-gs-wc-conc-ss",
      "Wilson Combat",
      "Bullet Proof Concealment Beavertail Grip Safety, stainless",
      "Shortened stainless beavertail for carry guns.",
      "conceal",
      "stainless"
    ),
    gs(
      "mx-gs-wc-hr-ss",
      "Wilson Combat",
      "Bullet Proof High Ride Beavertail Grip Safety, stainless",
      "Lets the hand ride higher, with a raised pad that makes sure the safety is pressed.",
      "highride",
      "stainless"
    ),
    gs(
      "mx-gs-wc-hr-blue",
      "Wilson Combat",
      "Bullet Proof High Ride Beavertail Grip Safety, blue",
      "Blued high-ride beavertail with a raised release pad.",
      "highride",
      "blued"
    ),
    gs(
      "mx-gs-wc-hg-ss",
      "Wilson Combat",
      "Bullet Proof High Grip Beavertail Grip Safety, stainless",
      "Deeply undercut so the hand sits as close to the bore as it can.",
      "highgrip",
      "stainless"
    ),
    gs(
      "mx-gs-eb-s70",
      "Ed Brown",
      "Series 70 Gunsmith Grip Safety, blue",
      "Classic smooth beavertail without a bump, fitted by a gunsmith.",
      "s70",
      "blued",
      80
    ),
  ],
  { category: "action.part", requires: ["1911.govt"] }
);

const thumbSafeties: Product[] = tag(
  [
    {
      id: "m19-ts-f-ext",
      brand: "Factory",
      name: "Extended thumb safety",
      price: 45,
      blurb: "A wide shelf for the thumb to ride on, on the left side only.",
      p: { style: "ext" },
    },
    {
      id: "m19-ts-f-gi",
      brand: "Factory",
      name: "GI thumb safety",
      price: 30,
      blurb: "The small original lever with a little tab for the thumb.",
      p: { style: "gi" },
    },
    {
      id: "m19-ts-f-ambi",
      brand: "Factory",
      name: "Ambidextrous thumb safety",
      price: 80,
      blurb:
        "Extended lever on the left with a slim twin on the right for left-handed shooters.",
      p: { style: "ambi" },
    },
  ],
  { category: "action.part", requires: ["1911.govt"] }
);

const slideStops: Product[] = tag(
  [
    {
      id: "m19-ss-f-std",
      brand: "Factory",
      name: "Slide stop",
      price: 35,
      blurb: "Standard lever with a grooved thumb pad.",
      p: { style: "std" },
    },
    {
      id: "m19-ss-f-ext",
      brand: "Factory",
      name: "Extended slide stop",
      price: 50,
      blurb:
        "A longer, wider thumb pad that is easier to reach without shifting the grip.",
      p: { style: "ext" },
    },
  ],
  { category: "action.part", requires: ["1911.govt"] }
);

const housings: Product[] = tag(
  [
    {
      id: "m19-msh-f-flat",
      brand: "Factory",
      name: "Flat serrated mainspring housing",
      price: 40,
      blurb:
        "Flat backstrap with grooves across it, as on the Government Model.",
      p: { style: "flat" },
    },
    {
      id: "m19-msh-f-arched",
      brand: "Factory",
      name: "Arched mainspring housing",
      price: 45,
      blurb:
        "Swells out at the bottom to fill the palm, which points the muzzle lower.",
      p: { style: "arched" },
    },
    {
      id: "m19-msh-f-lanyard",
      brand: "Factory",
      name: "Mainspring housing with lanyard loop",
      price: 45,
      blurb: "The service pattern with a loop at the bottom for a lanyard.",
      p: { style: "lanyard" },
    },
    {
      id: "m19-msh-f-magwell",
      brand: "Factory",
      name: "Mainspring housing with integral magwell",
      price: 90,
      blurb: "Housing and a small flared magwell in one piece.",
      tags: ["magwell"],
      p: { style: "magwell" },
    },
  ],
  { category: "action.part", requires: ["1911.govt"] }
);

const guides: Product[] = tag(
  [
    {
      id: "m19-gd-f-gi",
      brand: "Factory",
      name: "GI recoil spring guide and plug",
      price: 20,
      blurb: "Short guide the spring seats on, capped by a plug at the muzzle.",
      p: { style: "gi" },
    },
    {
      id: "m19-gd-f-full",
      brand: "Factory",
      name: "Full-length guide rod",
      price: 45,
      blurb:
        "Rod that runs the whole length of the spring; short and bushingless guns need one.",
      p: { style: "full" },
    },
  ],
  { category: "spring", requires: ["1911.govt"] }
);

const springs: Product[] = tag(
  [
    {
      id: "m19-rs-f-std",
      brand: "Factory",
      name: "Round-wire recoil spring",
      price: 10,
      blurb: "The standard coil spring, rated for the slide length.",
      p: { style: "round" },
    },
    {
      id: "mx-sp-wc-flat-614",
      brand: "Wilson Combat",
      name: "Flat Wire Recoil Spring Kit, Full Size, #614",
      price: 35,
      blurb:
        "Flat-wire spring for five-inch guns: more coils in the same space and a longer life.",
      p: { style: "flat", forIn: 5 },
    },
    {
      id: "mx-sp-wc-flat-651",
      brand: "Wilson Combat",
      name: 'Flat Wire Recoil Spring Kit, 4" Compact, #651',
      price: 50,
      blurb: "Flat-wire spring kit for Commander-length guns.",
      p: { style: "flat", forIn: 4.25 },
    },
    {
      id: "mx-sp-wc-shokbuff",
      brand: "Wilson Combat",
      name: "Shok-Buff Recoil System, Full Size",
      price: 15,
      blurb:
        "Polymer buffer on the guide that softens the slide's stop against the frame.",
      p: { style: "buffer", forIn: 5 },
    },
  ],
  { category: "spring", requires: ["1911.govt"] }
);

const plates: Product[] = tag(
  [
    {
      id: "m19-op-rmr",
      brand: "Factory",
      name: "Optic plate, RMR footprint",
      price: 40,
      blurb: "Adapter plate for dots on the RMR footprint.",
      p: { fp: "rmr" },
    },
    {
      id: "m19-op-acro",
      brand: "Factory",
      name: "Optic plate, ACRO footprint",
      price: 50,
      blurb: "Plate with the dovetail clamp rail the Aimpoint ACRO locks onto.",
      requires: ["footprint.acro"],
      p: { fp: "acro" },
    },
    {
      id: "m19-op-k",
      brand: "Factory",
      name: "Optic plate, Holosun K footprint",
      price: 40,
      blurb: "Plate for the narrower Holosun K-series footprint.",
      requires: ["footprint.k"],
      p: { fp: "k" },
    },
  ],
  { category: "optic.mount", requires: ["footprint.rmr"] }
);

const CORE = "Core parts";
const CONTROLS = "Trigger & controls";
const GRIP = "Grip & magazine";
const SIGHTS = "Optics & sights";
const RECOIL = "Recoil system";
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
    hint: 'Sets the gun\'s length: Government 5", Commander 4.25", Officer 3.5" or long slide 6".',
  },
  {
    id: "frame",
    offers: ["1911.govt"],
    label: "Frame",
    section: CORE,
    options: frames,
    defaultId: "m19-fr-std",
    optional: false,
    hint: "The serialised part: it sets the grip size and, on a rail frame, carries a light.",
  },
  {
    id: "barrel",
    offers: ["1911.govt"],
    label: "Barrel",
    section: CORE,
    options: barrels,
    defaultId: "m19-bb-std",
    optional: false,
    hint: "Must match the slide length.",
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
    id: "guideRod",
    offers: ["1911.govt"],
    label: "Guide rod",
    section: RECOIL,
    options: guides,
    defaultId: "m19-gd-f-gi",
    optional: false,
  },
  {
    id: "recoilSpring",
    offers: ["1911.govt"],
    label: "Recoil spring",
    section: RECOIL,
    options: springs,
    defaultId: "m19-rs-f-std",
    optional: false,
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
    id: "gripSafety",
    offers: ["1911.govt"],
    label: "Grip safety",
    section: CONTROLS,
    options: gripSafeties,
    defaultId: "m19-gs-f-std",
    optional: false,
  },
  {
    id: "thumbSafety",
    offers: ["1911.govt"],
    label: "Thumb safety",
    section: CONTROLS,
    options: thumbSafeties,
    defaultId: "m19-ts-f-ext",
    optional: false,
  },
  {
    id: "slideStop",
    offers: ["1911.govt"],
    label: "Slide stop",
    section: CONTROLS,
    options: slideStops,
    defaultId: "m19-ss-f-std",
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
    id: "mainspringHousing",
    offers: ["1911.govt"],
    label: "Mainspring housing",
    section: GRIP,
    options: housings,
    defaultId: "m19-msh-f-flat",
    optional: false,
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
    hint: "Needs an optic-cut slide.",
  },
  {
    id: "opticPlate",
    offers: ["footprint.rmr"],
    label: "Optic plate",
    section: SIGHTS,
    options: plates,
    defaultId: null,
    optional: true,
    hint: "Adapts the slide's RMR cut to other footprints.",
  },
  {
    id: "light",
    offers: ["picatinny"],
    label: "Weapon light",
    section: ACC_SECTION,
    options: PISTOL_LIGHTS,
    defaultId: null,
    optional: true,
    hint: "Needs a rail frame.",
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
const slotDefault = (slotId: string): Product | undefined => {
  const s = slots.find((x) => x.id === slotId);
  return s?.defaultId ? bySlot[slotId][s.defaultId] : undefined;
};
const picked = (b: Build, slotId: string) =>
  pick(b, slotId) ?? slotDefault(slotId);

/* ------------------------------------------------------------------ */
/* fit rules                                                           */
/* ------------------------------------------------------------------ */

const lengthOf = (p?: Product) => (p?.p?.lengthIn as number | undefined) ?? 5;
const slideIn = (b: Build) => lengthOf(picked(b, "slide"));
const matchesLength = (a: number, b: number) => Math.abs(a - b) <= 0.3;
const opticReady = (b: Build) =>
  !!picked(b, "slide")?.tags?.includes("optic-ready");
const isDS = (b: Build) => !!picked(b, "frame")?.p?.ds;
const frameFit = (b: Build): MagFit =>
  isDS(b)
    ? "ds"
    : picked(b, "frame")?.p?.size === "compact"
      ? "compact"
      : "full";
const railed = (b: Build) => !!picked(b, "frame")?.p?.railed;
const threaded = (b: Build) => !!picked(b, "barrel")?.p?.threaded;
const bull = (b: Build) => !!picked(b, "barrel")?.p?.bull;
const integralWell = (b: Build) =>
  picked(b, "mainspringHousing")?.p?.style === "magwell";
const fpOf = (optic: Product) =>
  optic.requires?.includes("footprint.acro")
    ? "acro"
    : optic.requires?.includes("footprint.k")
      ? "k"
      : "rmr";

const FIT_LABEL: Record<MagFit, string> = {
  full: "a full-size single-stack frame",
  compact: "the Officer frame",
  ds: "the double-stack frame",
};

function blocked(
  build: Build,
  slotId: string,
  product: Product
): string | null {
  const p = product.p ?? {};
  switch (slotId) {
    case "barrel":
      if (!matchesLength(lengthOf(product), slideIn(build)))
        return `Needs a ${inch(lengthOf(product))} slide`;
      return null;
    case "optic":
      return opticReady(build) ? null : "Needs an optic-cut slide";
    case "opticPlate":
      return opticReady(build) ? null : "Needs an optic-cut slide";
    case "light":
      if (!railed(build)) return "Needs a rail frame";
      return lightX(product, g.slideLen(slideIn(build))) === null
        ? "Too little rail on this short dust cover"
        : null;
    case "muzzle":
      return threaded(build) ? null : "Needs a threaded barrel";
    case "guideRod":
      return p.style === "gi" && bull(build)
        ? "A bushingless barrel needs a full-length guide rod"
        : null;
    case "recoilSpring":
      if (
        typeof p.forIn === "number" &&
        !matchesLength(p.forIn, slideIn(build))
      )
        return p.forIn >= 5
          ? 'Sized for a 5" Government'
          : 'Sized for a 4" Commander-length gun';
      return null;
    case "magazine": {
      const fit = p.fit as MagFit;
      return fit === frameFit(build) ? null : `Fits ${FIT_LABEL[fit]} only`;
    }
    case "grips":
      if (isDS(build)) return "The double-stack frame has a moulded grip";
      if (product.tags?.includes("compact") && frameFit(build) !== "compact")
        return "Sized for the Officer frame";
      return null;
    case "mainspringHousing":
      if (isDS(build)) return "Moulded into the double-stack grip module";
      if (p.style === "magwell" && pick(build, "magwell"))
        return "Remove the magwell first";
      return null;
    case "magwell":
      if (isDS(build)) return "Built into the double-stack grip module";
      if (integralWell(build))
        return "The mainspring housing already has a magwell";
      return null;
  }
  return null;
}

function reconcile(build: Build): { build: Build; changes: string[] } {
  const changes: string[] = [];
  const picks = { ...build.picks };
  const next = { ...build, picks };

  // the barrel follows the slide
  const slideLength = slideIn(next);
  const bb = picked(next, "barrel");
  if (bb && !matchesLength(lengthOf(bb), slideLength)) {
    const fits = barrels.filter((o) => matchesLength(lengthOf(o), slideLength));
    const score = (o: Product) =>
      (!!o.p?.threaded === !!bb.p?.threaded ? 4 : 0) +
      (!!o.p?.bull === !!bb.p?.bull ? 2 : 0) +
      (o.brand === "Factory" ? 1 : 0);
    const best = fits.sort((a, b) => score(b) - score(a))[0];
    if (best) {
      picks.barrel = best.id;
      changes.push(
        `Barrel changed to the ${best.name} to match the ${inch(slideLength)} slide.`
      );
    }
  }
  if (bull(next) && picked(next, "guideRod")?.p?.style === "gi") {
    picks.guideRod = "m19-gd-f-full";
    changes.push(
      "Full-length guide rod fitted: a bushingless barrel has no plug to seat the short guide."
    );
  }
  const spring = picked(next, "recoilSpring");
  if (spring && blocked(next, "recoilSpring", spring)) {
    picks.recoilSpring = "m19-rs-f-std";
    changes.push(
      `${spring.name} swapped for a standard spring sized for the ${inch(slideLength)} slide.`
    );
  }

  const optic = pick(next, "optic");
  if (optic && !opticReady(next)) {
    picks.optic = null;
    changes.push(`${optic.name} removed: this slide has no optic cut.`);
  }
  const plate = pick(next, "opticPlate");
  if (plate && !opticReady(next)) {
    picks.opticPlate = null;
    changes.push(`${plate.name} removed: this slide has no optic cut.`);
  }
  const dot = pick(next, "optic");
  if (dot) {
    const fp = fpOf(dot);
    const have = pick(next, "opticPlate")?.p?.fp;
    if (fp !== "rmr" && have !== fp) {
      picks.opticPlate = `m19-op-${fp}`;
      changes.push(
        `Optic plate for the ${dot.name} fitted: the slide is cut for the RMR footprint.`
      );
    } else if (fp === "rmr" && have && have !== "rmr") {
      picks.opticPlate = null;
      changes.push(
        `Adapter plate removed: the ${dot.name} mounts straight into the RMR cut.`
      );
    }
  }
  const light = pick(next, "light");
  if (light && blocked(next, "light", light)) {
    picks.light = null;
    changes.push(
      `${light.name} removed: this frame has no rail long enough to mount it on.`
    );
  }
  const muzzle = pick(next, "muzzle");
  if (muzzle && !threaded(next)) {
    picks.muzzle = null;
    changes.push(`${muzzle.name} removed: this barrel has no threads.`);
  }

  // magazines follow the frame
  const m = pick(next, "magazine");
  const fit = frameFit(next);
  if (m && m.p?.fit !== fit) {
    const rounds = m.p?.rounds as number;
    const best = magazines
      .filter((o) => o.p?.fit === fit)
      .sort(
        (a, b) =>
          Math.abs((a.p?.rounds as number) - rounds) -
            Math.abs((b.p?.rounds as number) - rounds) ||
          (a.brand === "Factory" ? -1 : 0) - (b.brand === "Factory" ? -1 : 0)
      )[0];
    picks.magazine = best?.id ?? null;
    if (best)
      changes.push(
        `Magazine changed to the ${best.name}: it is the one that fits ${FIT_LABEL[fit]}.`
      );
  }
  const grip = pick(next, "grips");
  if (grip?.tags?.includes("compact") && fit === "full") {
    picks.grips = "m19-gr-g10";
    changes.push(
      "Grips changed to the full-size Operator II: the compact panels are too short for this frame."
    );
  }
  const well = pick(next, "magwell");
  if (well && (isDS(next) || integralWell(next))) {
    picks.magwell = null;
    changes.push(
      `${well.name} removed: ${isDS(next) ? "the double-stack grip module has its own" : "the mainspring housing has one built in"}.`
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

/**
 * Where a light's mount centre goes on the rail: switches tucked against the
 * trigger guard, clamp on the rail. Null when the clamp cannot sit on the
 * rail without the light running into the guard.
 */
function lightX(light: Product, L: number): number | null {
  const m = accessory(light.p?.model as string);
  const [rear] = extentX(m.geo);
  const want = G.GUARD_FRONT + 1.5 - rear;
  const lo = G.RAIL_X0 - m.span[0];
  const x = Math.max(lo, want);
  // the clamp may overhang the end of the rail a little, not more
  return x + m.span[1] <= g.frameFront(L) - 2 + 8 ? x : null;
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
  const need = (slot: string, list: Product[]) =>
    picked(build, slot) ?? list[0];

  const slide = need("slide", slides);
  const frame = need("frame", frames);
  const barrel = need("barrel", barrels);
  const grip = need("grips", grips);
  const irons = need("sights", sights);
  const ham = need("hammer", hammers);
  const trig = need("trigger", triggers);
  const gsafe = need("gripSafety", gripSafeties);
  const tsafe = need("thumbSafety", thumbSafeties);
  const stop = need("slideStop", slideStops);
  const msh = need("mainspringHousing", housings);
  const guide = need("guideRod", guides);
  const spring = need("recoilSpring", springs);
  const mag = pick(build, "magazine");

  const lengthIn = lengthOf(slide);
  const L = g.slideLen(lengthIn);
  const front = g.frameFront(L);
  const ds = !!frame.p?.ds;
  const compact = frame.p?.size === "compact";
  const end = compact ? G.GRIP_END_COMPACT : G.GRIP_END;
  const isThreaded = !!barrel.p?.threaded;
  const isBull = !!barrel.p?.bull;
  const isRailed = !!frame.p?.railed;
  const slideStyle = slide.p?.style as g.SlideStyle;
  const muzzle = isThreaded ? pick(build, "muzzle") : undefined;
  const optic = slideStyle === "optic" ? pick(build, "optic") : undefined;
  const plate = slideStyle === "optic" ? pick(build, "opticPlate") : undefined;
  const light = isRailed ? pick(build, "light") : undefined;
  const integral = msh.p?.style === "magwell";
  const magwell = ds || integral ? undefined : pick(build, "magwell");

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
    `${inch(lengthIn)} slide. It rides on the frame rails and cycles with every shot: it extracts the empty case, cocks the hammer and strips the next round from the magazine.`,
    memo(`m1911/slide/${slideStyle}/${L}`, () => g.slide(slideStyle, L)),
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
    memo(`m1911/front/${sightStyle}/${L}`, () => g.frontSight(sightStyle, L)),
    up(10, 36),
    fromSlot("sights", irons)
  );
  const fp = plate?.p?.fp as g.PlateFootprint | undefined;
  if (fp && plate) {
    add(
      "optic-plate",
      "Optic plate",
      SLIDE,
      plate.blurb,
      memo(`m1911/plate/${fp}`, () => g.opticPlate(fp)),
      up(0, 46),
      fromSlot("opticPlate", plate)
    );
  }
  if (optic) {
    const m = accessory(optic.p?.model as string);
    add("optic", "Optic", ACC, optic.blurb, m.geo, up(0, 66), {
      ...fromSlot("optic", optic),
      at: [(G.DECK_X0 + G.DECK_X1) / 2, G.DECK_Y + (fp ? G.PLATE_T : 0), 0],
      emitters: m.emitters,
    });
  } else if (slideStyle === "optic" && !fp) {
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
  const bmat =
    (barrel.p?.mat as MatKey | undefined) ??
    (isThreaded ? "stainless" : "blued");
  add(
    "barrel",
    "Barrel",
    BARREL,
    `${inch(lengthOf(barrel))} barrel. ${isThreaded ? "It runs past the slide with threads for a muzzle device. " : ""}${isBull ? "Its coned muzzle locks straight into the slide, with no bushing. " : ""}Locking lugs on top engage the slide; on firing, the link under the chamber swings it down to unlock.`,
    memo(`m1911/barrel/${isThreaded}/${!muzzle}/${bmat}/${L}/${isBull}`, () =>
      g.barrel(isThreaded, !muzzle, bmat, L, isBull)
    ),
    [55, 26, 0],
    fromSlot("barrel", barrel)
  );
  if (!isBull) {
    add(
      "bushing",
      "Barrel bushing",
      BARREL,
      "Collar at the front of the slide that centres the muzzle. Turn it to field-strip the pistol.",
      memo(`m1911/bushing/${L}`, () => g.bushing(L)),
      [92, 48, 0]
    );
  }
  const springStyle = spring.p?.style as g.SpringStyle;
  add(
    "recoil-spring",
    "Recoil spring",
    BARREL,
    `${spring.name}. It slows the slide on the way back and drives it forward again to chamber the next round.`,
    memo(`m1911/spring/${springStyle}/${L}`, () =>
      g.recoilSpring(springStyle, L)
    ),
    [82, 10, 0],
    fromSlot("recoilSpring", spring)
  );
  if (springStyle === "buffer") {
    add(
      "shok-buff",
      "Shok-Buff",
      BARREL,
      "Polymer buffer on the guide that cushions the slide at the end of its travel.",
      memo("m1911/buffer", g.shokBuff),
      [62, 10, 0],
      fromSlot("recoilSpring", spring)
    );
  }
  const guideStyle = guide.p?.style as g.GuideStyle;
  add(
    "spring-guide",
    guideStyle === "full" ? "Full-length guide rod" : "Recoil spring guide",
    BARREL,
    guideStyle === "full"
      ? `Rod that keeps the spring straight along its whole length${isBull ? "; its cap closes the spring tunnel at the muzzle" : ""}.`
      : "Short guide the spring seats on, held against the frame by the barrel's lower lug.",
    memo(`m1911/guide/${guideStyle}/${L}/${isBull}`, () =>
      g.springGuide(guideStyle, L, isBull)
    ),
    guideStyle === "full" ? [40, -4, 0] : [48, 10, 0],
    fromSlot("guideRod", guide)
  );
  if (!isBull) {
    add(
      "spring-plug",
      "Recoil spring plug",
      BARREL,
      "Cup at the muzzle end that caps the spring; the bushing's finger holds it in.",
      memo(`m1911/plug/${L}`, () => g.springPlug(L)),
      [96, 10, 0]
    );
  }
  if (muzzle) {
    const style = muzzle.p?.style as g.M1911Muzzle;
    add(
      "muzzle",
      "Muzzle device",
      BARREL,
      muzzle.blurb,
      memo(`m1911/muzzle/${style}/${L}`, () => g.muzzleDevice(style, L)),
      [112, 26, 0],
      fromSlot("muzzle", muzzle)
    );
  }

  /* frame and controls */
  add(
    "frame",
    "Frame",
    FRAME,
    ds
      ? "Steel upper with a railed dust cover on a polymer grip module: the serialised part. The wide grip takes double-stack magazines."
      : `Steel receiver: the serialised part, and legally the firearm. It carries the ${compact ? "short Officer " : ""}grip, trigger guard and fire control parts${isRailed ? ", and a Picatinny rail under the dust cover" : ""}.`,
    ds
      ? memo(`m1911/frameds/${front}`, () => g.frameDS(front))
      : memo(`m1911/frame/${isRailed}/${compact}/${front}`, () =>
          g.frame(isRailed, compact ? "compact" : "full", front)
        ),
    [0, 0, 0],
    fromSlot("frame", frame)
  );
  const stopStyle = stop.p?.style as g.StopStyle;
  add(
    "slide-stop",
    stopStyle === "ext" ? "Extended slide stop" : "Slide stop",
    FRAME,
    "Holds the slide open after the last round. Its pin runs through the barrel link, so it is also the first part out when you field-strip.",
    memo(`m1911/slidestop/${stopStyle}`, () => g.slideStop(stopStyle)),
    [16, 0, -44],
    fromSlot("slideStop", stop)
  );
  add(
    "plunger-tube",
    "Plunger tube",
    FRAME,
    "Staked to the frame, it holds the spring-loaded plungers that give the slide stop and thumb safety their click.",
    memo("m1911/plunger", g.plungerTube),
    [0, 6, -30]
  );
  const tsStyle = tsafe.p?.style as g.SafetyStyle;
  add(
    "thumb-safety",
    "Thumb safety",
    FRAME,
    `${tsafe.name}. Pushed up, it locks the sear and the slide; sweep it down to fire.`,
    memo(`m1911/thumbsafety/${tsStyle}`, () => g.thumbSafety(tsStyle)),
    [-16, 4, -44],
    fromSlot("thumbSafety", tsafe)
  );
  const gsStyle = gsafe.p?.style as g.GripSafetyStyle;
  const gsMat = gsafe.p?.mat as MatKey;
  add(
    "grip-safety",
    "Grip safety",
    FRAME,
    `${gsafe.blurb} The trigger stays blocked until your hand presses it in.`,
    memo(`m1911/gripsafety/${gsStyle}/${gsMat}`, () =>
      g.gripSafety(gsStyle, gsMat)
    ),
    [-46, -4, 0],
    fromSlot("gripSafety", gsafe)
  );
  if (!ds) {
    const mshStyle = msh.p?.style as g.MshStyle;
    add(
      "msh",
      "Mainspring housing",
      FRAME,
      "Lower backstrap. It holds the mainspring that drives the hammer, and slides off downward once its pin is out.",
      memo(`m1911/msh/${mshStyle}/${end}`, () =>
        g.mainspringHousing(mshStyle, end)
      ),
      [-46, -26, 0],
      fromSlot("mainspringHousing", msh)
    );
  }
  add(
    "mag-catch",
    "Magazine catch",
    FRAME,
    "Checkered button behind the trigger. Press it to drop the magazine.",
    memo(`m1911/magcatch/${ds}`, () => g.magCatch(ds ? 14.2 : 11)),
    [0, 4, -56]
  );

  /* fire control */
  const hamStyle = ham.p?.style as g.HammerStyle;
  add(
    "hammer",
    "Hammer",
    FCG,
    `${ham.name}, shown cocked. When the sear lets go it swings forward and hits the firing pin.`,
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
  const trigMat = (trig.p?.mat as MatKey | undefined) ?? "metal";
  add(
    "trigger",
    "Trigger",
    FCG,
    "A stirrup that slides straight back around the magazine well; the straight pull is why the 1911 trigger is so crisp.",
    memo(`m1911/trigger/${trigStyle}/${trigMat}`, () =>
      g.trigger(trigStyle, trigMat)
    ),
    [60, -38, 0],
    fromSlot("trigger", trig)
  );

  /* grips and magazine */
  const gStyle = grip.p?.style as g.GripStyle;
  const gMat = (grip.p?.mat as MatKey | undefined) ?? "grips";
  if (!ds) {
    if (gStyle === "wrap") {
      add(
        "grip-wrap",
        "Wrap-around grip",
        GRIPS,
        grip.blurb,
        memo(`m1911/grip/wrap/${end}`, () => g.gripPanel("wrap", "right", end)),
        drop(0, 0, -4),
        fromSlot("grips", grip)
      );
    } else {
      add(
        "grip-left",
        "Left grip panel",
        GRIPS,
        grip.blurb,
        memo(`m1911/grip/${gStyle}/left/${end}/${gMat}`, () =>
          g.gripPanel(gStyle, "left", end, gMat)
        ),
        [0, -6, -40],
        fromSlot("grips", grip)
      );
      add(
        "grip-right",
        "Right grip panel",
        GRIPS,
        grip.blurb,
        memo(`m1911/grip/${gStyle}/right/${end}/${gMat}`, () =>
          g.gripPanel(gStyle, "right", end, gMat)
        ),
        [0, -6, 40],
        fromSlot("grips", grip)
      );
    }
    const sp = gStyle === "wrap" ? 40 : 66;
    add(
      "grip-screws-left",
      "Grip screws (left)",
      GRIPS,
      "Two screws per side hold the panels to bushings threaded into the frame.",
      memo(`m1911/screws/${gStyle}/left/${end}`, () =>
        g.gripScrews(gStyle, "left", end)
      ),
      [0, -6, -sp]
    );
    add(
      "grip-screws-right",
      "Grip screws (right)",
      GRIPS,
      "Two screws per side hold the panels to bushings threaded into the frame.",
      memo(`m1911/screws/${gStyle}/right/${end}`, () =>
        g.gripScrews(gStyle, "right", end)
      ),
      [0, -6, sp]
    );
  }
  if (mag) {
    const rounds = mag.p?.rounds as number;
    const spec: g.MagSpec = {
      end: end + ((mag.p?.ext as number) ?? 0),
      body: mag.p?.body as MatKey,
      base: mag.p?.base as g.MagSpec["base"],
      wide: mag.p?.fit === "ds",
      holes: !!mag.p?.holes,
    };
    add(
      "magazine",
      "Magazine",
      GRIPS,
      `${spec.wide ? "Double-stack" : "Single-stack"} magazine, ${rounds} rounds.${magwell && spec.base === "plate" ? " The flush floorplate sits up inside the magwell; a base pad makes it easier to seat." : ""}`,
      memo(`m1911/mag/${JSON.stringify(spec)}`, () => g.magazine(spec)),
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
      memo(`m1911/magwell/${style}/${end}`, () => g.magwell(style, end)),
      drop(36, -10),
      fromSlot("magwell", magwell)
    );
  }

  /* weapon light */
  if (light) {
    const m = accessory(light.p?.model as string);
    const x = lightX(light, L) ?? G.RAIL_X0 - m.span[0];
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
  const muzzleX = isThreaded ? L + 14 : L + 0.4;
  const magExt = (mag?.p?.ext as number | undefined) ?? 0;
  const anchors: Record<string, Vec3> = {
    slide: [L * 0.68, G.SLIDE_TOP + 2, 0],
    frame: [front - 34, -33, 12],
    barrel: [98, 10.5, 8],
    muzzle: [
      muzzle
        ? g.muzzleEnd(muzzle.p?.style as g.M1911Muzzle, L) + 3
        : muzzleX + 3,
      0,
      0,
    ],
    guideRod: [L + 3, G.SPRING_Y, 0],
    recoilSpring: [front - 8, -22, 13],
    hammer: [-12, -8, 0],
    trigger: [82, -46, 5],
    gripSafety: [-17, -24, 0],
    thumbSafety: [30, -21, -17],
    slideStop: [70, -24, -16],
    grips: at(48, 22, ds ? 17 : 17),
    mainspringHousing: at(64, 52),
    magazine: at(end + magExt + 8, 12),
    magwell: at(end + 6, 50),
    sights: [10, 20, 0],
    optic: optic ? [42, 34, 0] : [42, 13, 0],
    opticPlate: [42, 10, 13],
    light: [Math.min(150, front - 34), light ? -64 : -44, 0],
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
  if (mag?.tags?.includes("hicap")) {
    notes.push({
      level: "info",
      text: `Some states cap magazine capacity at 10 or 15 rounds. Check local law before ordering the ${mag.name}.`,
    });
  }

  return { parts, notes, anchors };
}

export const M1911: PlatformDef = {
  id: "m1911",
  name: "1911 pistol",
  short: "1911",
  blurb:
    "The 1911 family: Government, Commander, Officer and long-slide sizes, single-stack steel frames and a double-stack frame, exposed hammer.",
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
